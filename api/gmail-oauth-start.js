import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual } from 'node:crypto';

function readManagementSession(req) {
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!secret) return null;
  const raw = String(req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('cdra_gestion_session='));
  if (!raw) return null;
  try {
    const token = decodeURIComponent(raw.slice('cdra_gestion_session='.length));
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;
    const expected = createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.profileId !== 'directiva' || data.rol !== 'Directiva' || !data.uid || !Number.isSafeInteger(data.exp) || data.exp <= Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).send('Método no permitido.');
  const session = readManagementSession(req);
  if (!session) return res.status(403).send('Solo Directiva puede conectar la cuenta de correo.');
  try {
    const app = getApps()[0] || initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
    const record = (await getFirestore(app).collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
    if (!record || record.mustChangePassword !== false || (record.sessionVersion || 0) !== (session.sessionVersion || 0)) return res.status(403).send('Sesión individual no vigente.');
  } catch { return res.status(503).send('No se pudo verificar la sesión individual.'); }
  const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
  const redirectUri = process.env.GMAIL_OAUTH_REDIRECT_URI;
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!clientId || !redirectUri || !secret) return res.status(500).send('Falta configurar OAuth de Gmail en Preview.');
  const payload = Buffer.from(JSON.stringify({ profileId: session.profileId, rol: 'Directiva', uid:session.uid, sessionVersion:session.sessionVersion || 0, exp: Math.floor(Date.now() / 1000) + 600 })).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  const state = payload + '.' + signature;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    scope: 'openid email https://www.googleapis.com/auth/gmail.send',
    state
  });
  res.setHeader('Cache-Control', 'no-store');
  return res.redirect(302, 'https://accounts.google.com/o/oauth2/v2/auth?' + params.toString());
}
