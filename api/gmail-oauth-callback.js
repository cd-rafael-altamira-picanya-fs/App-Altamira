import { createHmac, timingSafeEqual } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

function validState(state, secret) {
  try {
    const [payload, signature] = String(state || '').split('.');
    if (!payload || !signature || !secret) return null;
    const expected = createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.profileId === 'directiva' && data.rol === 'Directiva' && data.uid && Number.isSafeInteger(data.exp) && data.exp > Math.floor(Date.now() / 1000) ? data : null;
  } catch { return null; }
}

function uidSesionDirectiva(req, secret) {
  try {
    const raw = String(req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('cdra_gestion_session='));
    if (!raw) return '';
    const token = decodeURIComponent(raw.slice('cdra_gestion_session='.length));
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return '';
    const expected = createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(signature), b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return '';
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.profileId === 'directiva' && data.rol === 'Directiva' && data.uid && Number.isSafeInteger(data.exp) && data.exp > Math.floor(Date.now() / 1000) ? data : null;
  } catch { return ''; }
}

function getDb() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.');
  const account = JSON.parse(raw);
  const app = getApps()[0] || initializeApp({ credential: cert(account) });
  return getFirestore(app);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).send('Método no permitido.');
  if (req.query?.error) return res.status(400).send('Google no ha autorizado el acceso: ' + String(req.query.error).slice(0, 120));
  const code = String(req.query?.code || '');
  const state = String(req.query?.state || '');
  const secret = process.env.GESTION_SESSION_SECRET;
  const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GMAIL_OAUTH_CLIENT_SECRET;
  const redirectUri = process.env.GMAIL_OAUTH_REDIRECT_URI;
  const estadoOAuth = validState(state, secret || '');
  const sesionOAuth = uidSesionDirectiva(req, secret || '');
  const uidSesion = String(sesionOAuth?.uid || '');
  if (!code || !estadoOAuth || !uidSesion || uidSesion !== String(estadoOAuth.uid) || sesionOAuth?.profileId !== estadoOAuth.profileId || (sesionOAuth?.sessionVersion || 0) !== (estadoOAuth.sessionVersion || 0) || !clientId || !clientSecret || !redirectUri) {
    return res.status(403).send('La autorización de Gmail no coincide con la sesión individual de Directiva.');
  }
  try {
    const db = getDb();
    const record = (await db.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[sesionOAuth.profileId];
    if (!record || record.mustChangePassword !== false || (record.sessionVersion || 0) !== (sesionOAuth.sessionVersion || 0)) return res.status(403).send('Sesión individual no vigente.');
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, client_id: clientId, client_secret: clientSecret,
        redirect_uri: redirectUri, grant_type: 'authorization_code'
      })
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.access_token) {
      const safeCode = String(tokens.error || 'oauth_exchange_failed').slice(0, 80);
      const safeDescription = String(tokens.error_description || 'Google rechazó el intercambio del código.').slice(0, 240);
      console.error('[gmail-oauth] token exchange failed:', safeCode, safeDescription);
      return res.status(502).send('Google rechazó el intercambio OAuth (' + safeCode + '): ' + safeDescription);
    }
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: 'Bearer ' + tokens.access_token }
    });
    const user = await userResponse.json();
    if (!userResponse.ok || String(user.email || '').toLowerCase() !== 'texterdgc@gmail.com' || user.verified_email !== true) {
      return res.status(403).send('La autorización debe realizarse con texterdgc@gmail.com.');
    }
    if (!tokens.refresh_token) throw new Error('Google no devolvió refresh token. Revoca el acceso de la app y vuelve a autorizar.');
    await db.collection('configuracion_privada').doc('gmail_oauth').set({
      refreshToken: tokens.refresh_token,
      email: user.email,
      conectado: true,
      actualizadoEn: FieldValue.serverTimestamp()
    }, { merge: true });
    await db.collection('auditoria_seguridad').add({ actorUid:uidSesion, actorProfileId:sesionOAuth.profileId, actorRole:sesionOAuth.profileId === 'directiva' ? 'Directiva' : 'Entrenador', action:'conectar_gmail_oauth', resource:'configuracion_privada', resourceId:'gmail_oauth', createdAt:FieldValue.serverTimestamp() });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send('Cuenta de Gmail conectada correctamente. Ya puedes cerrar esta ventana.');
  } catch (error) {
    console.error('[gmail-oauth] callback failed:', error?.message || 'unknown error');
    return res.status(500).send(error?.message || 'No se pudo completar la conexión con Gmail.');
  }
}
