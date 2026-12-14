import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual } from 'node:crypto';

function getAdminServices() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta configurar FIREBASE_SERVICE_ACCOUNT en Vercel.');
  const serviceAccount = JSON.parse(raw);
  const app = getApps()[0] || initializeApp({ credential: cert(serviceAccount) });
  return { adminAuth: getAuth(app), adminDb: getFirestore(app) };
}

function normalizarCorreo(value) {
  return String(value || '').trim().toLowerCase();
}

const PERFILES_GESTION = {
  directiva: { nombre: 'José Lázaro López', rol: 'Directiva' },
  dani: { nombre: 'Dani Lázaro', rol: 'Entrenador' },
  sergio: { nombre: 'Sergio Lázaro', rol: 'Entrenador' }
};

function verificarSesionGestion(req) {
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!secret) return null;
  const cookie = String(req.headers.cookie || '').split(';').map(x => x.trim())
    .find(x => x.startsWith('cdra_gestion_session='));
  if (!cookie) return null;
  try {
    const token = decodeURIComponent(cookie.slice('cdra_gestion_session='.length));
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;
    const expected = createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!Object.hasOwn(PERFILES_GESTION, data.profileId) || typeof data.uid !== 'string' || !data.uid || data.rol !== PERFILES_GESTION[data.profileId].rol || !Number.isSafeInteger(data.sessionVersion) || data.sessionVersion < 0 || !Number.isSafeInteger(data.exp) || data.exp <= Math.floor(Date.now() / 1000)) return null;
    return { ...data, ...PERFILES_GESTION[data.profileId] };
  } catch {
    return null;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));
}

function base64Lines(value) {
  return Buffer.from(value, 'utf8').toString('base64').match(/.{1,76}/g)?.join('\r\n') || '';
}

function crearMensajeRaw({ usuario, destinatarios, titulo, mensaje, urgente, autor }) {
  const boundary = 'altamira_' + createHmac('sha256', process.env.GESTION_SESSION_SECRET)
    .update(String(Date.now()) + ':' + titulo).digest('hex').slice(0, 24);
  const asunto = Buffer.from((urgente ? 'AVISO URGENTE: ' : '') + titulo, 'utf8').toString('base64');
  const texto = titulo + '\n\n' + mensaje + '\n\nPublicado por: ' + autor + '\nC.D. Rafael Altamira Picanya';
  const html = '<h2>' + escapeHtml(titulo) + '</h2><p>' +
    escapeHtml(mensaje).replace(/\r?\n/g, '<br>') +
    '</p><p><small>Publicado por: ' + escapeHtml(autor) +
    '<br>C.D. Rafael Altamira Picanya</small></p>';
  const mime = [
    'From: C.D. Rafael Altamira Picanya <' + usuario + '>',
    'To: ' + usuario,
    'Bcc: ' + destinatarios.join(', '),
    'Subject: =?UTF-8?B?' + asunto + '?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' + boundary + '"',
    '',
    '--' + boundary,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(texto),
    '--' + boundary,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(html),
    '--' + boundary + '--',
    ''
  ].join('\r\n');
  return Buffer.from(mime, 'utf8').toString('base64url');
}

async function obtenerTokenAcceso(adminDb) {
  const [clientId, clientSecret] = [
    process.env.GMAIL_OAUTH_CLIENT_ID,
    process.env.GMAIL_OAUTH_CLIENT_SECRET
  ];
  if (!clientId || !clientSecret) {
    throw new Error('Falta configurar el cliente OAuth de Gmail en Vercel (Preview/pruebas).');
  }

  const conexionSnap = await adminDb.collection('configuracion_privada').doc('gmail_oauth').get();
  const conexion = conexionSnap.exists ? conexionSnap.data() : null;
  const refreshToken = conexion?.refreshToken;
  const usuario = normalizarCorreo(conexion?.email);
  if (!conexion?.conectado || !refreshToken || usuario !== 'texterdgc@gmail.com') {
    throw new Error('Gmail aún no está conectado. Entra como Directiva y conecta texterdgc@gmail.com.');
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token) {
    if (result.error === 'invalid_grant') {
      throw new Error('La autorización de Gmail ha caducado o se ha revocado. Vuelve a conectar la cuenta desde Directiva.');
    }
    throw new Error('No se pudo renovar el acceso OAuth de Gmail. Revisa la conexión de la cuenta.');
  }
  return { accessToken: result.access_token, usuario };
}

async function enviarPorGmail(accessToken, raw) {
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + accessToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.id) {
    const reason = result?.error?.errors?.[0]?.reason;
    if (response.status === 401 || response.status === 403 || reason === 'insufficientPermissions') {
      throw new Error('Google ha rechazado el permiso de envío. Vuelve a conectar Gmail desde Directiva.');
    }
    throw new Error('Gmail no ha podido enviar uno de los lotes de avisos (HTTP ' + response.status + ').');
  }
  return result.id;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  let envioRef = null;
  try {
    const authorization = String(req.headers.authorization || '');
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Debes iniciar sesión para enviar avisos.' });

    const { adminAuth, adminDb } = getAdminServices();
    const decoded = await adminAuth.verifyIdToken(token, true);
    if (decoded.email_verified !== true || normalizarCorreo(decoded.email) !== 'texterdgc@gmail.com') {
      return res.status(403).json({ error: 'Solo la cuenta verificada de gestión del club puede enviar avisos.' });
    }
    const sesionGestion = verificarSesionGestion(req);
    if (!sesionGestion || sesionGestion.uid !== decoded.uid) return res.status(403).json({ error: 'Debes validar tu contraseña individual con esta misma cuenta para enviar avisos.' });
    const credGestion = (await adminDb.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[sesionGestion.profileId];
    if (!credGestion || (credGestion.sessionVersion || 0) !== (sesionGestion.sessionVersion || 0) || credGestion.mustChangePassword !== false) return res.status(403).json({error:'Sesión individual no vigente o contraseña pendiente de actualizar.'});
    const perfilAutor = { nombre: sesionGestion.nombre };

    const avisoId = String(req.body?.avisoId || '').trim();
    const titulo = String(req.body?.titulo || '').trim().slice(0, 180);
    const mensaje = String(req.body?.mensaje || '').trim().slice(0, 12000);
    const urgente = Boolean(req.body?.urgente);
    if (!avisoId || !titulo || !mensaje) {
      return res.status(400).json({ error: 'Faltan datos del aviso.' });
    }

    envioRef = adminDb.collection('avisos_envios').doc(avisoId);
    const reserva = await adminDb.runTransaction(async (tx) => {
      const actual = await tx.get(envioRef);
      if (actual.exists && ['enviado', 'enviando'].includes(actual.data().estado)) return false;
      tx.set(envioRef, {
        estado: 'enviando',
        avisoId,
        autorUid: decoded.uid,
        actualizadoEn: FieldValue.serverTimestamp()
      }, { merge: true });
      return true;
    });
    if (!reserva) return res.status(200).json({ ok: true, duplicado: true, destinatarios: 0 });

    const perfilesSnap = await adminDb.collection('perfiles').get();
    const destinatarios = [...new Set(perfilesSnap.docs
      .map(doc => doc.data())
      .map(perfil => normalizarCorreo(perfil.correo))
      .filter(email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))];

    if (!destinatarios.length) {
      await envioRef.set({
        estado: 'fallido', motivo: 'Sin destinatarios',
        actualizadoEn: FieldValue.serverTimestamp()
      }, { merge: true });
      await adminDb.collection('auditoria_seguridad').add({ actorUid:decoded.uid, actorProfileId:sesionGestion.profileId, actorRole:sesionGestion.rol, action:'fallo_envio_aviso_sin_destinatarios', resource:'avisos_envios', resourceId:avisoId, createdAt:FieldValue.serverTimestamp() });
      return res.status(200).json({ ok: true, destinatarios: 0 });
    }

    const { accessToken, usuario } = await obtenerTokenAcceso(adminDb);
    const lotes = [];
    for (let i = 0; i < destinatarios.length; i += 90) {
      lotes.push(destinatarios.slice(i, i + 90));
    }
    for (const lote of lotes) {
      const raw = crearMensajeRaw({
        usuario, destinatarios: lote, titulo, mensaje, urgente,
        autor: perfilAutor.nombre || 'Entrenador'
      });
      await enviarPorGmail(accessToken, raw);
    }

    await envioRef.set({
      estado: 'enviado',
      destinatarios: destinatarios.length,
      actualizadoEn: FieldValue.serverTimestamp()
    }, { merge: true });
    await adminDb.collection('auditoria_seguridad').add({ actorUid:decoded.uid, actorProfileId:sesionGestion.profileId, actorRole:sesionGestion.rol, action:'enviar_aviso_email', resource:'avisos_envios', resourceId:avisoId, createdAt:FieldValue.serverTimestamp() });
    return res.status(200).json({ ok: true, destinatarios: destinatarios.length });
  } catch (error) {
    if (envioRef) {
      try {
        await envioRef.set({
          estado: 'fallido',
          motivo: String(error?.message || 'Error de envío').slice(0, 300),
          actualizadoEn: FieldValue.serverTimestamp()
        }, { merge: true });
      } catch {}
    }
    return res.status(500).json({ error: error?.message || 'No se pudo completar el envío.' });
  }
}
