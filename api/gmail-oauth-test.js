import { createHmac, timingSafeEqual } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function readDirectivaSession(req) {
  const secret = process.env.GESTION_SESSION_SECRET;
  const raw = String(req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('cdra_gestion_session='));
  if (!secret || !raw) return null;
  try {
    const token = decodeURIComponent(raw.slice('cdra_gestion_session='.length));
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return false;
    const expected = createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(signature), b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.profileId === 'directiva' && Boolean(data.uid) && data.exp > Math.floor(Date.now() / 1000) ? data : null;
  } catch { return false; }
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
  res.setHeader('Cache-Control', 'no-store');
  if (req.query?.confirm !== 'altamira-gmail-test') {
    return res.status(400).send('Para ejecutar la prueba abre el enlace de prueba completo.');
  }
  const session = readDirectivaSession(req);
  if (!session) {
    return res.status(403).send('Inicia sesión en la aplicación de pruebas como Directiva y vuelve a abrir este enlace.');
  }

  try {
    const db = getDb();
    const snap = await db.collection('configuracion_privada').doc('gmail_oauth').get();
    const connection = snap.exists ? snap.data() : null;
    if (!connection?.conectado || !connection?.refreshToken ||
        String(connection.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
      return res.status(409).send('Gmail aún no está conectado. Primero autoriza texterdgc@gmail.com desde Directiva.');
    }

    const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
    const clientSecret = process.env.GMAIL_OAUTH_CLIENT_SECRET;
    if (!clientId || !clientSecret) return res.status(500).send('Falta la configuración OAuth en Preview/pruebas.');

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId, client_secret: clientSecret,
        refresh_token: connection.refreshToken, grant_type: 'refresh_token'
      })
    });
    const tokenData = await tokenResponse.json().catch(() => ({}));
    if (!tokenResponse.ok || !tokenData.access_token) {
      return res.status(502).send('No se pudo renovar el acceso OAuth. Vuelve a conectar Gmail desde Directiva.');
    }

    const date = new Date().toISOString();
    const subject = 'Prueba de Gmail OAuth - C.D. Rafael Altamira Picanya';
    const body = 'Este es un correo de prueba real enviado desde la rama pruebas mediante Gmail API y OAuth. No se ha enviado a jugadores ni familias. Fecha: ' + date;
    const mime = [
      'From: C.D. Rafael Altamira Picanya <texterdgc@gmail.com>',
      'To: texterdgc@gmail.com',
      'Subject: ' + subject,
      'Date: ' + new Date().toUTCString(),
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      body,
      ''
    ].join('\\r\\n');
    const raw = Buffer.from(mime, 'utf8').toString('base64url');
    const sendResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + tokenData.access_token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ raw })
    });
    const sent = await sendResponse.json().catch(() => ({}));
    if (!sendResponse.ok || !sent.id) {
      return res.status(502).send('Gmail API rechazó el envío de prueba (HTTP ' + sendResponse.status + '). Comprueba que se concedió el permiso gmail.send.');
    }
    await db.collection('configuracion_privada').doc('gmail_oauth').set({
      ultimaPrueba: 'correcta',
      ultimaPruebaEn: new Date(),
      ultimoMessageIdPrueba: sent.id
    }, { merge: true });
    await db.collection('auditoria_seguridad').add({ actorUid:session.uid, actorProfileId:'directiva', actorRole:'Directiva', action:'prueba_envio_gmail_oauth', resource:'configuracion_privada', resourceId:'gmail_oauth', createdAt:FieldValue.serverTimestamp() });
    return res.status(200).send('PRUEBA CORRECTA: Gmail OAuth ha enviado un correo real únicamente a texterdgc@gmail.com. Revisa la bandeja de entrada y spam. ID: ' + sent.id);
  } catch {
    return res.status(500).send('No se pudo completar la prueba de Gmail OAuth. Revisa la configuración y los registros de Preview.');
  }
}
