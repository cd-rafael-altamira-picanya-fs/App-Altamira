import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual, createHash } from 'node:crypto';

const ROLES = {
  directiva: { nombre: 'José Lázaro López', rol: 'Directiva' },
  dani: { nombre: 'Dani Lázaro', rol: 'Entrenador' },
  sergio: { nombre: 'Sergio Lazaro', rol: 'Entrenador' }
};

function services() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.');
  const app = getApps()[0] || initializeApp({ credential: cert(JSON.parse(raw)) });
  return { auth: getAuth(app), db: getFirestore(app) };
}

function readManagementSession(req) {
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!secret) return null;
  const cookie = String(req.headers.cookie || '').split(';').map(v => v.trim())
    .find(v => v.startsWith('cdra_gestion_session='));
  if (!cookie) return null;
  try {
    const token = decodeURIComponent(cookie.slice('cdra_gestion_session='.length));
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;
    const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('base64url'));
    const actual = Buffer.from(signature);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!ROLES[data.profileId] || Number(data.exp) < Math.floor(Date.now() / 1000)) return null;
    return { ...data, ...ROLES[data.profileId] };
  } catch {
    return null;
  }
}

async function verifyUser(req, adminAuth) {
  const bearer = String(req.headers.authorization || '');
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token) return { error: 'Inicia sesión con tu cuenta verificada del club.' };
  const decoded = await adminAuth.verifyIdToken(token);
  if (decoded.email_verified !== true || !decoded.uid) {
    return { error: 'Necesitas una cuenta del club con el correo verificado.' };
  }
  const management = readManagementSession(req);
  return {
    uid: decoded.uid,
    actorKey: management ? `gestion:${management.profileId}` : `uid:${decoded.uid}`,
    nombre: management?.nombre || String(decoded.name || req.body?.nombre || decoded.email || 'Jugador').trim().slice(0, 100),
    management
  };
}

function cleanPartidoId(value) {
  const id = String(value || '').trim();
  return /^[a-zA-Z0-9_-]{1,180}$/.test(id) ? id : '';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { auth, db } = services();

    if (req.method === 'GET') {
      const management = readManagementSession(req);
      if (!management) return res.status(403).json({ error: 'Solo Directiva y entrenadores pueden consultar el control de asistencia.' });
      const snap = await db.collection('asistencias_partidos').limit(2000).get();
      const asistencias = {};
      for (const item of snap.docs) {
        const data = item.data();
        const partidoId = String(data.partidoId || '');
        const actorKey = String(data.actorKey || '');
        if (!partidoId || !actorKey) continue;
        if (!asistencias[partidoId]) asistencias[partidoId] = {};
        asistencias[partidoId][actorKey] = {
          nombre: String(data.nombre || 'Jugador'),
          estado: data.estado === 'si' ? 'si' : 'no',
          actualizadoEn: data.actualizadoEn?.toDate ? data.actualizadoEn.toDate().toISOString() : ''
        };
      }
      return res.status(200).json({ ok: true, asistencias });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ error: 'Método no permitido.' });
    }

    const user = await verifyUser(req, auth);
    if (user.error) return res.status(403).json({ error: user.error });
    const partidoId = cleanPartidoId(req.body?.partidoId);
    const estado = String(req.body?.estado || '');
    if (!partidoId || !['si', 'no'].includes(estado)) {
      return res.status(400).json({ error: 'El partido o la respuesta de asistencia no son válidos.' });
    }

    const nombre = String(user.nombre || req.body?.nombre || 'Jugador').trim().slice(0, 100) || 'Jugador';
    const id = createHash('sha256').update(`${partidoId}:${user.actorKey}`).digest('hex');
    await db.collection('asistencias_partidos').doc(id).set({
      partidoId,
      actorKey: user.actorKey,
      uid: user.uid,
      nombre,
      estado,
      actualizadoEn: FieldValue.serverTimestamp()
    }, { merge: true });

    return res.status(200).json({
      ok: true,
      partidoId,
      respuesta: { nombre, estado, actualizadoEn: new Date().toISOString() }
    });
  } catch (error) {
    console.error('asistencia-partidos:', error);
    return res.status(500).json({ error: 'No se pudo guardar o consultar la asistencia compartida.' });
  }
}
