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

function session(req) {
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!secret) return null;
  const cookie = String(req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('cdra_gestion_session='));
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

async function authorizeAttendance(req, adminAuth, requireManagement = false) {
  const bearer = String(req.headers.authorization || '');
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token) return { error: 'Inicia sesión con tu cuenta verificada del club.' };
  const decoded = await adminAuth.verifyIdToken(token);
  if (decoded.email_verified !== true || !decoded.uid) {
    return { error: 'Necesitas una cuenta del club con el correo verificado.' };
  }
  const management = session(req);
  if (requireManagement && !management) {
    return { error: 'Solo Directiva y entrenadores pueden consultar el control de asistencia.' };
  }
  return {
    uid: decoded.uid,
    actorKey: management ? `gestion:${management.profileId}` : `uid:${decoded.uid}`,
    nombre: management?.nombre || String(req.body?.nombre || decoded.name || decoded.email || 'Jugador').trim().slice(0, 100),
    management
  };
}

function cleanPartidoId(value) {
  const id = String(value || '').trim();
  return /^[a-zA-Z0-9_-]{1,180}$/.test(id) ? id : '';
}

async function authorize(req, adminAuth) {
  const bearer = String(req.headers.authorization || '');
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token) return { error: 'Inicia sesión con la cuenta de gestión.' };
  const decoded = await adminAuth.verifyIdToken(token);
  if (decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
    return { error: 'Solo la cuenta verificada de gestión puede acceder al historial.' };
  }
  const profile = session(req);
  if (!profile) return { error: 'Valida tu contraseña individual de Directiva o Entrenador.' };
  return { profile };
}

function cleanEvent(raw, profile) {
  const tipo = String(raw?.tipo || '');
  if (!['alta', 'cambio_categoria', 'baja'].includes(tipo)) throw new Error('Tipo de movimiento no válido.');
  const jugadorId = String(raw?.jugadorId || '').trim().slice(0, 180);
  const nombre = String(raw?.nombre || '').trim().slice(0, 100);
  if (!jugadorId || !nombre) throw new Error('Faltan el identificador o el nombre del jugador.');
  const fecha = new Date(raw?.fechaEvento || Date.now());
  if (!Number.isFinite(fecha.getTime())) throw new Error('La fecha del movimiento no es válida.');
  return {
    jugadorId, nombre, tipo,
    categoriaAnterior: tipo === 'cambio_categoria' ? String(raw?.categoriaAnterior || '').trim().slice(0, 60) : '',
    categoria: String(raw?.categoria || '').trim().slice(0, 60),
    dorsal: String(raw?.dorsal || '').trim().slice(0, 8),
    goles: Number.isFinite(Number(raw?.goles)) ? Math.max(0, Math.min(9999, Number(raw.goles))) : 0,
    temporada: String(raw?.temporada || '').trim().slice(0, 12),
    fechaEvento: fecha.toISOString(),
    creadoPor: profile.nombre,
    creadoEn: FieldValue.serverTimestamp()
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { auth, db } = services();

    // Alta y cambio de categoría desde el propio perfil del jugador.
    // La identidad se obtiene del token verificado; nunca se confía en el nombre/categoría enviados por el cliente.
    if (req.method === 'POST' && req.body?.action === 'movimiento-jugador') {
      const bearer = String(req.headers.authorization || '');
      const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!token) return res.status(403).json({ error: 'Inicia sesión con tu cuenta verificada del club.' });
      const decoded = await auth.verifyIdToken(token);
      const email = String(decoded.email || '').trim().toLowerCase();
      if (decoded.email_verified !== true || !decoded.uid || !email || email === 'texterdgc@gmail.com') {
        return res.status(403).json({ error: 'Este movimiento requiere la cuenta verificada del propio jugador.' });
      }
      const perfilId = String(req.body?.perfilId || '').trim();
      if (!perfilId || perfilId.length > 180) return res.status(400).json({ error: 'No se ha indicado la ficha del jugador.' });
      const perfilDoc = await db.collection('perfiles').doc(perfilId).get();
      if (!perfilDoc.exists) return res.status(403).json({ error: 'No se encontró la ficha seleccionada.' });
      const perfilJugador = perfilDoc.data();
      const rolJugador = String(perfilJugador.rol || '').trim().toLowerCase();
      if (String(perfilJugador.correo || '').trim().toLowerCase() !== email ||
          String(perfilJugador.authUid || '') !== String(decoded.uid) ||
          ['directiva', 'entrenador', 'segundo entrenador'].includes(rolJugador) ||
          perfilJugador.esReservaDirectiva) {
        return res.status(403).json({ error: 'La ficha seleccionada no pertenece a esta cuenta.' });
      }
      const categoria = String(perfilJugador.categoria || '').trim().slice(0, 60);
      if (!categoria) return res.status(200).json({ ok: true, movimiento: null });
      const normalizarNombre = valor => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
      const plantillaSnap = await db.collection('plantilla').where('correo', '==', email).limit(100).get();
      const jugadorDoc = plantillaSnap.docs.find(d => normalizarNombre(d.data().nombre) === normalizarNombre(perfilJugador.nombre));
      const anterior = jugadorDoc ? String(jugadorDoc.data().categoria || '').trim() : '';
      const tipo = jugadorDoc ? (anterior !== categoria ? 'cambio_categoria' : '') : 'alta';
      if (!tipo) return res.status(200).json({ ok: true, movimiento: null });
      const actualizado = perfilJugador.actualizadoEn?.toDate ? perfilJugador.actualizadoEn.toDate().toISOString() :
        String(perfilJugador.actualizadoEn || decoded.auth_time || Date.now());
      const evento = cleanEvent({
        tipo,
        jugadorId: jugadorDoc?.id || perfilDoc.id,
        nombre: String(perfilJugador.nombre || 'Jugador'),
        categoriaAnterior: anterior,
        categoria,
        dorsal: String(perfilJugador.dorsal || ''),
        temporada: String(req.body?.temporada || '2026/27'),
        fechaEvento: actualizado
      }, { nombre: 'Autoregistro del jugador' });
      const eventKey = [decoded.uid, actualizado, tipo, anterior, categoria].join(':');
      const eventId = createHash('sha256').update(eventKey).digest('hex');
      const eventRef = db.collection('historial_jugadores').doc(eventId);
      await db.runTransaction(async tx => {
        const existing = await tx.get(eventRef);
        if (!existing.exists) tx.create(eventRef, evento);
      });
      return res.status(200).json({ ok: true, movimiento: tipo, duplicado: false });
    }

    // Agenda de eventos del club. Lectura para usuarios verificados;
    // escritura reservada a Directiva y entrenadores con sesión de gestión.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'eventos-club') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('eventos_club').orderBy('fecha', 'asc').limit(300).get();
      return res.status(200).json({ ok: true, eventos: snap.docs.map(item => ({ id: item.id, ...item.data() })) });
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'papelera-eventos-club') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('papelera_eventos_club').limit(300).get();
      const eventos = snap.docs.map(item => ({ id: item.id, ...item.data() })).sort((a, b) => {
        const fechaA = Date.parse(a.eliminadoEn || '') || 0;
        const fechaB = Date.parse(b.eliminadoEn || '') || 0;
        return fechaB - fechaA;
      });
      return res.status(200).json({ ok: true, eventos });
    }

    if (req.method === 'POST' && ['papelera-evento-club', 'restaurar-evento-club', 'eliminar-definitivo-evento-club'].includes(String(req.body?.action || ''))) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const eventId = String(req.body?.eventId || '').trim();
      if (!/^[a-zA-Z0-9_-]{1,180}$/.test(eventId)) return res.status(400).json({ error: 'El evento seleccionado no es válido.' });
      const activeRef = db.collection('eventos_club').doc(eventId);
      const trashRef = db.collection('papelera_eventos_club').doc(eventId);
      const action = String(req.body.action);
      if (action === 'papelera-evento-club') {
        await db.runTransaction(async tx => {
          const activeSnap = await tx.get(activeRef);
          if (!activeSnap.exists) throw new Error('El evento ya no está en el calendario.');
          const original = activeSnap.data();
          tx.set(trashRef, { ...original, eliminadoEn: new Date().toISOString(), eliminadoPor: user.management.nombre });
          tx.delete(activeRef);
        });
        return res.status(200).json({ ok: true, eventId, movedToTrash: true });
      }
      if (action === 'restaurar-evento-club') {
        await db.runTransaction(async tx => {
          const trashSnap = await tx.get(trashRef);
          if (!trashSnap.exists) throw new Error('El evento ya no está en la papelera.');
          const { eliminadoEn, eliminadoPor, ...original } = trashSnap.data();
          const activeSnap = await tx.get(activeRef);
          if (activeSnap.exists) throw new Error('Ya existe un evento con este identificador en el calendario.');
          tx.set(activeRef, original);
          tx.delete(trashRef);
        });
        return res.status(200).json({ ok: true, eventId, restored: true });
      }
      await trashRef.delete();
      return res.status(200).json({ ok: true, eventId, permanentlyDeleted: true });
    }

    if (req.method === 'POST' && req.body?.action === 'evento-club') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const raw = req.body?.evento || {};
      const titulo = String(raw.titulo || '').trim().slice(0, 90);
      const tipo = String(raw.tipo || 'otro').trim();
      const fecha = String(raw.fecha || '').trim();
      const hora = String(raw.hora || '').trim();
      const lugar = String(raw.lugar || '').trim().slice(0, 140);
      const descripcion = String(raw.descripcion || '').trim().slice(0, 600);
      if (!titulo || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !Number.isFinite(Date.parse(fecha + 'T00:00:00')) || (hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora))) {
        return res.status(400).json({ error: 'Indica un título, una fecha válida y una hora correcta.' });
      }
      if (!['reunion', 'torneo', 'convivencia', 'excursion', 'celebracion', 'otro'].includes(tipo)) {
        return res.status(400).json({ error: 'El tipo de evento no es válido.' });
      }
      const registro = {
        titulo, tipo, fecha, hora, lugar, descripcion,
        creadoPor: user.management.nombre,
        creadoEn: FieldValue.serverTimestamp()
      };
      const ref = await db.collection('eventos_club').add(registro);
      return res.status(201).json({ ok: true, evento: { id: ref.id, ...registro, creadoEn: new Date().toISOString() } });
    }

    // Control de asistencia compartido: usa esta función existente para no
    // superar el límite de funciones Serverless del plan gratuito.
    // Centro de notificaciones: lecturas privadas por usuario/perfil, compartidas entre dispositivos.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'avisos-leidos') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('avisos_lecturas').where('actorKey', '==', user.actorKey).limit(500).get();
      return res.status(200).json({ ok: true, leidos: snap.docs.map(item => String(item.data().avisoId || '')).filter(Boolean) });
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'asistencia') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('asistencias_partidos').limit(2000).get();
      const asistencias = {};
      for (const item of snap.docs) {
        const data = item.data();
        const partidoId = String(data.partidoId || '');
        const actorKey = String(data.actorKey || '');
        if (!partidoId || !actorKey) continue;
        if (!asistencias[partidoId]) asistencias[partidoId] = {};
        asistencias[partidoId][actorKey] = {
          actorKey,
          nombre: String(data.nombre || 'Jugador'),
          estado: data.estado === 'si' ? 'si' : 'no',
          actualizadoEn: data.actualizadoEn?.toDate ? data.actualizadoEn.toDate().toISOString() : ''
        };
      }
      return res.status(200).json({ ok: true, asistencias });
    }

    if (req.method === 'POST' && req.body?.action === 'avisos-leidos') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      const ids = Array.isArray(req.body?.avisoIds) ? [...new Set(req.body.avisoIds.map(value => String(value || '').trim()).filter(value => /^[a-zA-Z0-9_-]{1,180}$/.test(value)))].slice(0, 100) : [];
      if (!ids.length) return res.status(400).json({ error: 'No hay avisos válidos para marcar como leídos.' });
      const batch = db.batch();
      for (const avisoId of ids) {
        const id = createHash('sha256').update(user.actorKey + ':' + avisoId).digest('hex');
        batch.set(db.collection('avisos_lecturas').doc(id), {
          actorKey: user.actorKey,
          uid: user.uid,
          avisoId,
          leidoEn: FieldValue.serverTimestamp()
        }, { merge: true });
      }
      await batch.commit();
      return res.status(200).json({ ok: true, guardados: ids.length });
    }

    if (req.method === 'POST' && req.body?.action === 'eliminar-asistencia') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const partidoId = cleanPartidoId(req.body?.partidoId);
      const actorKey = String(req.body?.actorKey || '').trim();
      if (!partidoId || !/^(gestion:(directiva|dani|sergio)|uid:[a-zA-Z0-9_-]{1,180})$/.test(actorKey)) {
        return res.status(400).json({ error: 'El partido o la respuesta seleccionada no son válidos.' });
      }
      const id = createHash('sha256').update(`${partidoId}:${actorKey}`).digest('hex');
      await db.collection('asistencias_partidos').doc(id).delete();
      return res.status(200).json({ ok: true, partidoId, actorKey });
    }

    if (req.method === 'POST' && req.body?.action === 'asistencia') {
      const user = await authorizeAttendance(req, auth, false);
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
    }

    const access = await authorize(req, auth);
    if (access.error) return res.status(403).json({ error: access.error });
    const profile = access.profile;
    const ref = db.collection('historial_jugadores');
    if (req.method === 'GET') {
      // No usar orderBy(fechaEvento): Firestore excluye silenciosamente los
      // documentos antiguos que no tengan ese campo. Leemos el conjunto y
      // ordenamos aquí para que los movimientos heredados también aparezcan.
      const snap = await ref.limit(1000).get();
      const registros = snap.docs.map(d => {
        const data = d.data();
        const fechaAlternativa = data.creadoEn?.toDate ? data.creadoEn.toDate().toISOString() :
          data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '';
        return {
          id: d.id,
          ...data,
          fechaOrden: String(data.fechaEvento || fechaAlternativa || '')
        };
      }).sort((a, b) => {
        const fechaA = Date.parse(a.fechaOrden) || 0;
        const fechaB = Date.parse(b.fechaOrden) || 0;
        return fechaB - fechaA;
      }).map(({ fechaOrden, ...registro }) => registro);
      return res.status(200).json({ ok: true, registros });
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ error: 'Método no permitido.' });
    }
    if (profile.profileId !== 'directiva') return res.status(403).json({ error: 'Solo Directiva puede registrar movimientos o bajas.' });
    const evento = cleanEvent(req.body?.evento, profile);
    const eventKey = String(req.body?.evento?.eventKey || [evento.jugadorId, evento.tipo, evento.fechaEvento, evento.categoriaAnterior, evento.categoria].join(':'));
    const eventId = createHash('sha256').update(eventKey).digest('hex');
    const eventRef = ref.doc(eventId);
    await db.runTransaction(async tx => {
      const existing = await tx.get(eventRef);
      if (!existing.exists) tx.create(eventRef, evento);
      if (evento.tipo === 'baja') {
        const playerRef = db.collection('plantilla').doc(evento.jugadorId);
        tx.delete(playerRef);
      }
    });
    return res.status(200).json({ ok: true, id: eventId, duplicado: false });
  } catch (error) {
    console.error('historial-jugadores:', error);
    return res.status(500).json({ error: error?.message || 'No se pudo guardar el historial.' });
  }
}
