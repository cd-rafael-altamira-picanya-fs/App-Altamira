import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'cdra_gestion_session';
const ESTADOS = new Set(['pendiente', 'en_contacto', 'aceptada', 'descartada']);

function services() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Servicio de datos no configurado.');
  const app = getApps()[0] || initializeApp({ credential: cert(JSON.parse(raw)) });
  return { store:getFirestore(app), auth:getAuth(app) };
}

function verificarDirectiva(req) {
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!secret || secret.length < 32) return false;
  const cookie = String(req.headers.cookie || '').split(';').map(x => x.trim())
    .find(x => x.startsWith(COOKIE_NAME + '='));
  if (!cookie) return false;
  try {
    const token = decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1));
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return false;
    const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('base64url'));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return ['directiva','dani','sergio'].includes(session.profileId) &&
      session.rol === (session.profileId === 'directiva' ? 'Directiva' : 'Entrenador') &&
      typeof session.uid === 'string' && session.uid.length > 0 &&
      Number.isSafeInteger(session.sessionVersion) && session.sessionVersion >= 0 &&
      Number.isSafeInteger(session.exp) && session.exp > Math.floor(Date.now() / 1000) ? session : false;
  } catch {
    return false;
  }
}

function serializar(doc) {
  const data = doc.data();
  const fecha = data.creadoEn?.toDate ? data.creadoEn.toDate().toISOString() : null;
  const actualizado = data.actualizadoEn?.toDate ? data.actualizadoEn.toDate().toISOString() : null;
  return {
    id: doc.id,
    empresa: String(data.empresa || ''),
    contacto: String(data.contacto || ''),
    telefono: String(data.telefono || ''),
    email: String(data.email || ''),
    tipo: String(data.tipo || ''),
    mensaje: String(data.mensaje || ''),
    estado: ESTADOS.has(data.estado) ? data.estado : 'pendiente',
    observaciones: String(data.observaciones || ''),
    creadoEn: fecha,
    actualizadoEn: actualizado,
    notificacionEnviada: Boolean(data.notificacionEnviada)
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('Vary', 'Cookie');
  const bearer = String(req.headers.authorization || '');
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token) return res.status(401).json({ error:'Inicia sesión con la cuenta verificada de gestión.' });

  try {
    const { store, auth } = services();
    const decoded = await auth.verifyIdToken(token, true);
    const session = verificarDirectiva(req);
    if (decoded.email_verified !== true || String(decoded.email || '').trim().toLowerCase() !== 'texterdgc@gmail.com' ||
        !session || session.uid !== decoded.uid) {
      return res.status(403).json({ error:'Solo Directiva con su sesión individual vinculada a esta cuenta puede gestionar solicitudes.' });
    }
    const credGestion = (await store.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
    if (!credGestion || (credGestion.sessionVersion || 0) !== (session.sessionVersion || 0) || credGestion.mustChangePassword !== false) return res.status(403).json({error:'Sesión individual no vigente o contraseña pendiente de actualizar.'});
    if (req.method === 'GET') {
      const snap = await store.collection('solicitudes_colaboradores').orderBy('creadoEn', 'desc').limit(200).get();
      await store.collection('auditoria_seguridad').add({ actorUid:decoded.uid, actorProfileId:session.profileId, actorRole:session.rol, action:'consultar_solicitudes_colaboradores', resource:'solicitudes_colaboradores', resourceId:'ultimas_200', createdAt:FieldValue.serverTimestamp() });
      return res.status(200).json({ ok: true, solicitudes: snap.docs.map(serializar) });
    }

    if (req.method === 'PATCH') {
      const id = String(req.body?.id || '').trim();
      const estado = String(req.body?.estado || '').trim();
      const observaciones = String(req.body?.observaciones || '').trim().slice(0, 3000);
      if (!id || id.length > 150 || id.includes('/')) return res.status(400).json({ error: 'Solicitud no válida.' });
      if (!ESTADOS.has(estado)) return res.status(400).json({ error: 'Estado no válido.' });
      const ref = store.collection('solicitudes_colaboradores').doc(id);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ error: 'La solicitud ya no existe.' });
      await ref.update({
        estado,
        observaciones,
        actualizadoEn: FieldValue.serverTimestamp(),
        actualizadoPor: session.profileId
      });
      await store.collection('auditoria_seguridad').add({ actorUid:decoded.uid, actorProfileId:session.profileId, actorRole:session.rol, action:'actualizar_solicitud_colaborador', resource:'solicitudes_colaboradores', resourceId:id, createdAt:FieldValue.serverTimestamp() });
      const updated = await ref.get();
      return res.status(200).json({ ok: true, solicitud: serializar(updated) });
    }

    res.setHeader('Allow', 'GET, PATCH');
    return res.status(405).json({ error: 'Método no permitido.' });
  } catch (error) {
    console.error('solicitudes-colaboradores:', error);
    return res.status(500).json({ error: 'No se pudieron cargar o actualizar las solicitudes.' });
  }
}
