import { protegerRespuestaApi, solicitudMutacionPermitida } from '../server/proteccion-api.js';
import { leerSesionGmail, sesionGmailVigente } from '../server/gmail-sesion.js';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

function readDirectivaSession(req) {
  return leerSesionGmail(req,process.env.GESTION_SESSION_SECRET);
}

function getDb() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.');
  const account = JSON.parse(raw);
  const app = getApps()[0] || initializeApp({ credential: cert(account) });
  return getFirestore(app);
}

export default async function handler(req, res) {
  protegerRespuestaApi(res);
  // Estado de conexión de solo lectura: nunca renueva tokens ni envía correo.
  if(req.method==='GET'&&req.query?.estado==='comunica'){
    if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='pruebas')return res.status(403).json({error:'Consulta reservada a pruebas.'});
    const session=readDirectivaSession(req);
    if(!session)return res.status(403).json({error:'Sesión de Directiva requerida.'});
    try{
      const db=getDb();
      const record=(await db.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
      if(!sesionGmailVigente(session,record))return res.status(403).json({error:'Sesión individual no vigente.'});
      const connection=(await db.collection('configuracion_privada').doc('gmail_oauth').get()).data();
      const conectado=Boolean(connection?.conectado&&connection?.refreshToken&&String(connection.email||'').toLowerCase()==='texterdgc@gmail.com');
      const configurado=Boolean(process.env.GMAIL_OAUTH_CLIENT_ID&&process.env.GMAIL_OAUTH_CLIENT_SECRET);
      return res.status(200).json({ok:true,conectado,configurado,pruebaRegistrada:conectado&&connection?.ultimaPrueba==='correcta',envioHabilitado:false});
    }catch{return res.status(503).json({error:'Estado de Gmail no disponible.'});}
  }
  if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='pruebas')return res.status(403).send('Prueba reservada a la rama pruebas.');
  if (!['GET','POST'].includes(req.method)) {res.setHeader('Allow','GET, POST');return res.status(405).send('Método no permitido.');}
  const session = readDirectivaSession(req);
  if (!session) {
    return res.status(403).send('Inicia sesión en la aplicación de pruebas como Directiva y vuelve a abrir este enlace.');
  }
  if(req.method==='GET'){
    if(req.query?.confirm!=='altamira-gmail-test')return res.status(400).send('Para ejecutar la prueba abre el enlace de prueba completo.');
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    // Un formulario POST con no-referrer puede emitir Origin: null en Chrome.
    // Conservamos el origen en navegación interna sin revelarlo a terceros.
    res.setHeader('Referrer-Policy','same-origin');
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return res.status(200).send('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Confirmar prueba Gmail</title><body style="font:16px Arial,sans-serif;background:#102b4e;color:white;padding:24px;line-height:1.6"><h1 style="color:#f4d36a">Prueba de Gmail</h1><p>Solo se enviará un correo de prueba a la cuenta de gestión. No se enviará a jugadores ni familias.</p><form method="post" action="/api/gmail-oauth-test?confirm=altamira-gmail-test"><button type="submit" name="confirmacion" value="enviar" style="padding:14px 20px;font-size:16px">Confirmar envío de prueba</button></form></body></html>');
  }
  if(!solicitudMutacionPermitida(req)||(!req.headers?.origin&&req.headers?.['sec-fetch-site']!=='same-origin'))return res.status(403).send('Solicitud desde un origen no autorizado.');
  const confirmacion=typeof req.body==='string'?new URLSearchParams(req.body).get('confirmacion'):req.body?.confirmacion;
  if(req.query?.confirm!=='altamira-gmail-test'||confirmacion!=='enviar')return res.status(400).send('Confirma expresamente el envío de prueba.');
  try {
    const db = getDb();
    const record=(await db.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
    if(!sesionGmailVigente(session,record))return res.status(403).send('Sesión individual no vigente.');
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
      signal: AbortSignal.timeout(10000),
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
    ].join('\r\n');
    const raw = Buffer.from(mime, 'utf8').toString('base64url');
    const sendResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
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
    await db.collection('auditoria_seguridad').add({ actorUid:session.uid, actorProfileId:session.profileId, actorRole:session.rol, action:'prueba_envio_gmail_oauth', resource:'configuracion_privada', resourceId:'gmail_oauth', createdAt:FieldValue.serverTimestamp() });
    return res.status(200).send('PRUEBA CORRECTA: Gmail OAuth ha enviado un correo real únicamente a texterdgc@gmail.com. Revisa la bandeja de entrada y spam. ID: ' + sent.id);
  } catch {
    return res.status(500).send('No se pudo completar la prueba de Gmail OAuth. Revisa la configuración y los registros de Preview.');
  }
}
