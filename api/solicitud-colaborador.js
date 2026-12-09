import { createHmac } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

const DESTINO = 'altamirafutbolsala@gmail.com';

function services() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Servicio de recepción no configurado.');
  const app = getApps()[0] || initializeApp({ credential: cert(JSON.parse(raw)) });
  return getFirestore(app);
}

function limpiar(value, max) {
  return String(value || '').trim().replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max);
}
function html(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function b64(value) {
  return Buffer.from(value, 'utf8').toString('base64').replace(/.{1,76}/g, '$&\r\n');
}

async function enviarNotificacion(db, solicitud) {
  const conexionSnap = await db.collection('configuracion_privada').doc('gmail_oauth').get();
  const conexion = conexionSnap.exists ? conexionSnap.data() : null;
  if (!conexion?.conectado || !conexion?.refreshToken || String(conexion.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
    throw new Error('Gmail no está conectado.');
  }
  const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GMAIL_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error('OAuth de Gmail no está configurado.');
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type':'application/x-www-form-urlencoded'},
    body: new URLSearchParams({client_id:clientId,client_secret:clientSecret,refresh_token:conexion.refreshToken,grant_type:'refresh_token'})
  });
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenData.access_token) throw new Error('No se pudo renovar Gmail.');
  const subject = 'Nueva propuesta de colaboración: ' + solicitud.empresa;
  const plain = [
    'Nueva solicitud de colaboración para el C.D. Rafael Altamira Picanya',
    '',
    'Empresa: ' + solicitud.empresa,
    'Persona de contacto: ' + solicitud.contacto,
    'Teléfono: ' + solicitud.telefono,
    'Correo: ' + solicitud.email,
    'Tipo de colaboración: ' + solicitud.tipo,
    'Mensaje: ' + (solicitud.mensaje || 'No indicado'),
    '',
    'Recibido desde el formulario público de Colaboradores.'
  ].join('\n');
  const bodyHtml = '<h2>Nueva propuesta de colaboración</h2>' +
    '<p><b>Empresa:</b> ' + html(solicitud.empresa) + '</p>' +
    '<p><b>Persona de contacto:</b> ' + html(solicitud.contacto) + '</p>' +
    '<p><b>Teléfono:</b> ' + html(solicitud.telefono) + '</p>' +
    '<p><b>Correo:</b> ' + html(solicitud.email) + '</p>' +
    '<p><b>Tipo de colaboración:</b> ' + html(solicitud.tipo) + '</p>' +
    '<p><b>Mensaje:</b><br>' + html(solicitud.mensaje || 'No indicado').replace(/\n/g,'<br>') + '</p>';
  const mime = [
    'From: C.D. Rafael Altamira Picanya <texterdgc@gmail.com>',
    'To: ' + DESTINO,
    'Reply-To: ' + solicitud.email,
    'Subject: =?UTF-8?B?' + Buffer.from(subject).toString('base64') + '?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="altamira-colaboracion"',
    '',
    '--altamira-colaboracion',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(plain),
    '--altamira-colaboracion',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(bodyHtml),
    '--altamira-colaboracion--',
    ''
  ].join('\r\n');
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {Authorization:'Bearer ' + tokenData.access_token,'Content-Type':'application/json'},
    body: JSON.stringify({raw:Buffer.from(mime,'utf8').toString('base64url')})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.id) throw new Error('Gmail no pudo enviar el aviso.');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return res.status(405).json({error:'Método no permitido.'}); }
  try {
    const body = req.body || {};
    if (limpiar(body.website, 200)) return res.status(200).json({ok:true});
    const empresa = limpiar(body.empresa, 120);
    const contacto = limpiar(body.contacto, 100);
    const telefono = limpiar(body.telefono, 30);
    const email = limpiar(body.email, 160).toLowerCase();
    const tipo = limpiar(body.tipo, 80);
    const mensaje = limpiar(body.mensaje, 2000);
    const consentimiento = body.consentimiento === true;
    if (!empresa || !contacto || !telefono || !email || !tipo || !consentimiento) {
      return res.status(400).json({error:'Completa los campos obligatorios y acepta el aviso de privacidad.'});
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Introduce un correo electrónico válido.'});
    if (telefono.replace(/\D/g,'').length < 6) return res.status(400).json({error:'Introduce un teléfono válido.'});
    const db = services();
    const secret = process.env.GESTION_SESSION_SECRET;
    if (!secret || secret.length < 32) throw new Error('Servicio de recepción no configurado.');
    const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown').split(',')[0].trim();
    const rateId = createHmac('sha256', secret).update(ip).digest('hex');
    const rateRef = db.collection('solicitudes_colaboradores_limites').doc(rateId);
    const ahora = Date.now();
    const permitido = await db.runTransaction(async tx => {
      const snap = await tx.get(rateRef);
      const anterior = snap.exists ? snap.data() : {};
      const inicio = Number(anterior.inicioVentana || 0);
      const cuenta = ahora - inicio < 60 * 60 * 1000 ? Number(anterior.cuenta || 0) : 0;
      if (cuenta >= 3) return false;
      tx.set(rateRef, {inicioVentana: cuenta ? inicio : ahora, cuenta: cuenta + 1, actualizadoEn: FieldValue.serverTimestamp()});
      return true;
    });
    if (!permitido) return res.status(429).json({error:'Has enviado varias propuestas en poco tiempo. Inténtalo más tarde.'});
    const solicitud = {empresa,contacto,telefono,email,tipo,mensaje,estado:'pendiente',origen:'formulario_publico',creadoEn:FieldValue.serverTimestamp()};
    const ref = await db.collection('solicitudes_colaboradores').add(solicitud);
    let notificacionEnviada = false;
    try {
      await enviarNotificacion(db, {empresa,contacto,telefono,email,tipo,mensaje});
      notificacionEnviada = true;
      await ref.set({notificacionEnviada:true}, {merge:true});
    } catch (error) {
      await ref.set({notificacionEnviada:false, errorNotificacion:String(error?.message || 'Error').slice(0,160)}, {merge:true});
    }
    return res.status(200).json({ok:true,notificacionEnviada});
  } catch (error) {
    return res.status(500).json({error:'No se pudo registrar la propuesta. Inténtalo de nuevo o contacta con el club por correo.'});
  }
}
