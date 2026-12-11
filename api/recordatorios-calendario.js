import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual, createHash } from 'node:crypto';

const ROLES = {
  directiva: { nombre: 'José Lázaro López', rol: 'Directiva' },
  dani: { nombre: 'Dani Lázaro', rol: 'Entrenador' },
  sergio: { nombre: 'Sergio Lázaro', rol: 'Entrenador' }
};

function services() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.');
  const app = getApps()[0] || initializeApp({ credential: cert(JSON.parse(raw)) });
  return { auth: getAuth(app), db: getFirestore(app) };
}

function managementSession(req) {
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
  } catch { return null; }
}

function normalizar(value) {
  return String(value || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();
}

function fechaHoraMadrid(fecha, hora) {
  const m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(fecha || ''));
  const h = /^(\\d{2}):(\\d{2})$/.exec(String(hora || ''));
  if (!m || !h) return null;
  const objetivo = Date.UTC(+m[1], +m[2] - 1, +m[3], +h[1], +h[2]);
  let instante = objetivo;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  for (let i = 0; i < 2; i++) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(instante)).map(x => [x.type, x.value]));
    const representado = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    instante += objetivo - representado;
  }
  return new Date(instante);
}

function claveEnvio(activityId, anticipacion) {
  return createHash('sha256').update(String(activityId) + ':' + anticipacion).digest('hex');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método no permitido.' });
  }
  try {
    const { auth, db } = services();
    const bearer = String(req.headers.authorization || '');
    const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
    if (!token) return res.status(401).json({ ok: false, error: 'Inicia sesión con tu cuenta del club.' });
    const decoded = await auth.verifyIdToken(token);
    if (decoded.email_verified !== true || !decoded.uid) {
      return res.status(403).json({ ok: false, error: 'Se requiere una cuenta verificada del club.' });
    }
    const management = managementSession(req);
    if (!management) return res.status(403).json({ ok: false, error: 'Solo Directiva y entrenadores pueden gestionar los recordatorios.' });

    const action = String(req.body?.action || '');
    if (action === 'guardar-agenda') {
      const actividades = Array.isArray(req.body?.actividades) ? req.body.actividades.slice(0, 500) : [];
      let guardadas = 0;
      const batchSize = 400;
      for (let start = 0; start < actividades.length; start += batchSize) {
        const batch = db.batch();
        for (const raw of actividades.slice(start, start + batchSize)) {
          const idOriginal = String(raw?.id || '').trim().slice(0, 180);
          const tipo = String(raw?.tipo || '').trim();
          const titulo = String(raw?.titulo || '').trim().slice(0, 160);
          const fecha = String(raw?.fecha || '').trim();
          const hora = String(raw?.hora || '').trim();
          if (!idOriginal || !['partido', 'entrenamiento', 'evento'].includes(tipo) ||
              !titulo || !fechaHoraMadrid(fecha, hora)) continue;
          const id = createHash('sha256').update(tipo + ':' + idOriginal).digest('hex');
          const ref = db.collection('agenda_recordatorios').doc(id);
          batch.set(ref, {
            actividadId: idOriginal, tipo, titulo,
            categoria: String(raw?.categoria || '').trim().slice(0, 80),
            fecha, hora, lugar: String(raw?.lugar || '').trim().slice(0, 180),
            urlMapa: String(raw?.urlMapa || '').trim().slice(0, 1000),
            activa: true, sincronizadaEn: FieldValue.serverTimestamp(),
            sincronizadaPor: management.profileId
          }, { merge: true });
          guardadas++;
        }
        await batch.commit();
      }
      return res.status(200).json({ ok: true, guardadas, limite: 500 });
    }

    if (action === 'previsualizar') {
      const ahora = Date.now();
      const desde = new Date(ahora);
      const hasta = new Date(ahora + 48 * 60 * 60 * 1000);
      const snap = await db.collection('agenda_recordatorios').where('activa', '==', true).limit(500).get();
      const perfilesSnap = await db.collection('perfiles').limit(300).get();
      const perfiles = perfilesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const previstos = [];
      for (const doc of snap.docs) {
        const actividad = doc.data();
        const inicio = fechaHoraMadrid(actividad.fecha, actividad.hora);
        if (!inicio || inicio < desde || inicio > hasta) continue;
        for (const anticipacion of [24, 2]) {
          const envioEn = inicio.getTime() - anticipacion * 60 * 60 * 1000;
          if (envioEn < ahora || envioEn > ahora + 48 * 60 * 60 * 1000) continue;
          const envioId = claveEnvio(doc.id, anticipacion);
          const envioSnap = await db.collection('recordatorios_envios').doc(envioId).get();
          const categoriaActividad = normalizar(actividad.categoria);
          const destinatarios = perfiles.filter(perfil => {
            const correo = String(perfil.correo || '').trim();
            if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(correo)) return false;
            const rol = normalizar(perfil.rol);
            if (['directiva', 'entrenador', 'segundoentrenador'].includes(rol)) return true;
            if (actividad.tipo === 'evento') return true;
            return categoriaActividad && normalizar(perfil.categoria) === categoriaActividad;
          });
          previstos.push({
            actividadId: actividad.actividadId, tipo: actividad.tipo,
            titulo: actividad.titulo, categoria: actividad.categoria || 'Todo el club',
            fecha: actividad.fecha, hora: actividad.hora, lugar: actividad.lugar || '',
            anticipacionHoras: anticipacion, envioEn: new Date(envioEn).toISOString(),
            destinatarios: [...new Set(destinatarios.map(p => String(p.correo).trim().toLowerCase()))].length,
            estado: envioSnap.exists ? (envioSnap.data().estado || 'registrado') : 'pendiente',
            clave: envioId
          });
        }
      }
      previstos.sort((a, b) => Date.parse(a.envioEn) - Date.parse(b.envioEn));
      return res.status(200).json({ ok: true, modo: 'previsualizacion', enviosReales: false, previstos });
    }

    return res.status(400).json({ ok: false, error: 'Acción no válida.' });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error?.message || 'No se pudieron preparar los recordatorios.' });
  }
}
