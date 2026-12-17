import { protegerRespuestaApi } from '../server/proteccion-api.js';
import { leerSesionGmail, crearEstadoGmail, sesionGmailVigente } from '../server/gmail-sesion.js';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function readManagementSession(req) {
  return leerSesionGmail(req, process.env.GESTION_SESSION_SECRET);
}

export default async function handler(req, res) {
  protegerRespuestaApi(res);
  if (req.method !== 'GET') return res.status(405).send('Método no permitido.');
  const session = readManagementSession(req);
  if (!session) return res.status(403).send('Solo Directiva puede conectar la cuenta de correo.');
  try {
    const app = getApps()[0] || initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
    const record = (await getFirestore(app).collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
    if (!sesionGmailVigente(session,record)) return res.status(403).send('Sesión individual no vigente.');
  } catch { return res.status(503).send('No se pudo verificar la sesión individual.'); }
  const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
  const redirectUri = process.env.GMAIL_OAUTH_REDIRECT_URI;
  const secret = process.env.GESTION_SESSION_SECRET;
  if (!clientId || !redirectUri || !secret) return res.status(500).send('Falta configurar OAuth de Gmail en Preview.');
  const state = crearEstadoGmail(session,secret);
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

  return res.redirect(302, 'https://accounts.google.com/o/oauth2/v2/auth?' + params.toString());
}
