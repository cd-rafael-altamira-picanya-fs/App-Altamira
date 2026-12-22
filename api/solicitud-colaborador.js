import { solicitudMutacionPermitida, protegerRespuestaApi } from '../server/proteccion-api.js';
import { createHmac, randomInt as cryptoRandomInt, timingSafeEqual } from 'node:crypto';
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


async function enviarAcuseRecibo(db, solicitud) {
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

  const asunto = 'Hemos recibido tu propuesta de colaboración';
  const nombre = html(solicitud.contacto);
  const empresa = html(solicitud.empresa);
  const plain = [
    'Hola ' + solicitud.contacto + ',',
    '',
    'Muchas gracias por ponerte en contacto con el C.D. Rafael Altamira Picanya y por considerar la posibilidad de colaborar con nuestro club.',
    '',
    'Te confirmamos que hemos recibido correctamente la propuesta de ' + solicitud.empresa + '. Para nosotros es muy valioso contar con el interés y la confianza de empresas y entidades que desean apoyar el deporte y nuestro proyecto.',
    '',
    'La Directiva revisará la información que nos has facilitado y nos pondremos en contacto contigo a la mayor brevedad posible para valorar la propuesta y conversar sobre los siguientes pasos.',
    '',
    'Gracias de nuevo por tu tiempo, tu iniciativa y tu compromiso con el deporte local.',
    '',
    'Un cordial saludo,',
    'C.D. Rafael Altamira Picanya',
    'PICANYA · FÚTBOL SALA'
  ].join('\n');
  const bodyHtml = '<div style="margin:0;padding:32px 12px;background:#f3f5f8;font-family:Arial,Helvetica,sans-serif;color:#17233b">' +
    '<div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e4e8ef;border-radius:14px;overflow:hidden">' +
    '<div style="padding:24px 30px;background:#102544;border-bottom:4px solid #caaa35;color:#ffffff">' +
    '<div style="font-size:12px;letter-spacing:2px;color:#f0d477;font-weight:bold">PICANYA · FÚTBOL SALA</div>' +
    '<div style="font-size:23px;font-weight:bold;margin-top:9px">C.D. Rafael Altamira Picanya</div>' +
    '</div>' +
    '<div style="padding:30px">' +
    '<div style="font-size:21px;font-weight:bold;color:#17233b;margin-bottom:18px">¡Muchas gracias por tu confianza!</div>' +
    '<p style="font-size:15px;line-height:1.7">Hola <strong>' + nombre + '</strong>,</p>' +
    '<p style="font-size:15px;line-height:1.7">Te confirmamos que hemos recibido correctamente la propuesta de colaboración de <strong>' + empresa + '</strong>.</p>' +
    '<p style="font-size:15px;line-height:1.7">Agradecemos sinceramente que hayas pensado en nuestro club. Para nosotros es muy valioso contar con el interés de empresas y entidades que desean apoyar el deporte y contribuir al crecimiento de nuestro proyecto.</p>' +
    '<p style="font-size:15px;line-height:1.7">La Directiva revisará tu propuesta y nos pondremos en contacto contigo a la mayor brevedad posible para valorarla y conversar sobre los siguientes pasos.</p>' +
    '<p style="font-size:15px;line-height:1.7">Gracias de nuevo por tu tiempo, tu iniciativa y tu compromiso con el deporte local.</p>' +
    '<div style="margin-top:26px;padding-top:20px;border-top:1px solid #e8ebf0;font-size:14px;line-height:1.7">Un cordial saludo,<br><strong style="color:#102544">C.D. Rafael Altamira Picanya</strong><br><span style="color:#9a7925;font-weight:bold;letter-spacing:1px">PICANYA · FÚTBOL SALA</span></div>' +
    '</div></div></div>';

  const mime = [
    'From: C.D. Rafael Altamira Picanya <texterdgc@gmail.com>',
    'To: ' + solicitud.email,
    'Reply-To: texterdgc@gmail.com',
    'Subject: =?UTF-8?B?' + Buffer.from(asunto).toString('base64') + '?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="altamira-acuse"',
    '',
    '--altamira-acuse',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(plain),
    '--altamira-acuse',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(bodyHtml),
    '--altamira-acuse--',
    ''
  ].join('\r\n');
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {Authorization:'Bearer ' + tokenData.access_token,'Content-Type':'application/json'},
    body: JSON.stringify({raw:Buffer.from(mime,'utf8').toString('base64url')})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.id) throw new Error('Gmail no pudo enviar el acuse de recibo.');
}


async function enviarCodigoVerificacion(db, email, codigo) {
  const conexionSnap = await db.collection('configuracion_privada').doc('gmail_oauth').get();
  const conexion = conexionSnap.exists ? conexionSnap.data() : null;
  if (!conexion?.conectado || !conexion?.refreshToken || String(conexion.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
    throw new Error('El servicio de correo no está conectado.');
  }
  const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GMAIL_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error('El correo de verificación no está configurado.');
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type':'application/x-www-form-urlencoded'},
    body: new URLSearchParams({client_id:clientId,client_secret:clientSecret,refresh_token:conexion.refreshToken,grant_type:'refresh_token'})
  });
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenData.access_token) throw new Error('No se pudo conectar con el correo del club.');
  const plain = 'Tu código de verificación para enviar una propuesta al C.D. Rafael Altamira Picanya es: ' + codigo + '\n\nEl código caduca en 10 minutos. Si no has solicitado este código, puedes ignorar este mensaje.';
  const bodyHtml = '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#17233b"><h2>Verifica tu correo electrónico</h2><p>Introduce este código en el formulario de colaboración:</p><p style="font-size:30px;font-weight:bold;letter-spacing:8px;color:#b58b22">' + codigo + '</p><p>El código caduca en 10 minutos. Si no has solicitado este código, puedes ignorar este mensaje.</p><p>C.D. Rafael Altamira Picanya F.S.</p></div>';
  const mime = [
    'From: C.D. Rafael Altamira Picanya <texterdgc@gmail.com>',
    'To: ' + email,
    'Subject: =?UTF-8?B?' + Buffer.from('Código de verificación - C.D. Rafael Altamira Picanya').toString('base64') + '?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="altamira-verificacion"',
    '',
    '--altamira-verificacion',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(plain),
    '--altamira-verificacion',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(bodyHtml),
    '--altamira-verificacion--',
    ''
  ].join('\r\n');
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {Authorization:'Bearer ' + tokenData.access_token,'Content-Type':'application/json'},
    body: JSON.stringify({raw:Buffer.from(mime,'utf8').toString('base64url')})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.id) throw new Error('No se pudo enviar el código de verificación.');
}


export default async function handler(req, res) {
  protegerRespuestaApi(res);
  if(!solicitudMutacionPermitida(req))return res.status(403).json({error:'Solicitud desde un origen no autorizado.'});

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
    const accion = limpiar(body.accion, 30);
    if (!empresa || !contacto || !telefono || !email || !tipo || !consentimiento) {
      return res.status(400).json({error:'Completa los campos obligatorios y acepta el aviso de privacidad.'});
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Introduce un correo electrónico válido.'});
    if (telefono.replace(/\D/g,'').length < 6) return res.status(400).json({error:'Introduce un teléfono válido.'});
    if (!['solicitar_codigo','registrar_solicitud'].includes(accion)) return res.status(400).json({error:'Solicitud no válida.'});

    const db = services();
    const secret = process.env.GESTION_SESSION_SECRET;
    if (!secret || secret.length < 32) throw new Error('Servicio de recepción no configurado.');
    const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown').split(',')[0].trim();
    const ipHash = createHmac('sha256', secret).update(ip).digest('hex');
    const emailId = createHmac('sha256', secret).update('colaborador:' + email).digest('hex');
    const verificationRef = db.collection('solicitudes_colaboradores_verificaciones').doc(emailId);
    const ahora = Date.now();

    if (accion === 'solicitar_codigo') {
      const codigo = String(cryptoRandomInt(100000, 1000000));
      const codeHash = createHmac('sha256', secret).update(email + ':' + codigo).digest('hex');
      const permitido = await db.runTransaction(async tx => {
        const ipRef = db.collection('solicitudes_colaboradores_limites').doc('codigo_'+ipHash);
        const [snap, ipSnap] = await Promise.all([tx.get(verificationRef), tx.get(ipRef)]);
        const ipData = ipSnap.exists ? ipSnap.data() : {};
        const ipInicio = Number(ipData.inicioVentana || 0);
        const ipCuenta = ahora - ipInicio < 3600000 ? Number(ipData.cuenta || 0) : 0;
        if (ipCuenta >= 10) return false;
        const anterior = snap.exists ? snap.data() : {};
        const inicio = Number(anterior.inicioVentana || 0);
        const envios = ahora - inicio < 60 * 60 * 1000 ? Number(anterior.envios || 0) : 0;
        if (envios >= 5 || Number(anterior.proximoEnvio || 0) > ahora) return false;
        tx.set(ipRef, {inicioVentana: ipCuenta ? ipInicio : ahora, cuenta: ipCuenta + 1, actualizadoEn: FieldValue.serverTimestamp()});
        tx.set(verificationRef, {
          email, ipHash, codeHash, caducaEn: ahora + 10 * 60 * 1000,
          intentos: 0, inicioVentana: envios ? inicio : ahora, envios: envios + 1,
          proximoEnvio: ahora + 60 * 1000, actualizadoEn: FieldValue.serverTimestamp()
        });
        return true;
      });
      if (!permitido) return res.status(429).json({error:'Espera un minuto antes de pedir otro código. Se permiten hasta 5 códigos por hora y correo y 10 por conexión.'});
      try {
        await enviarCodigoVerificacion(db, email, codigo);
      } catch (error) {
        await db.runTransaction(async tx => {
          const snap = await tx.get(verificationRef);
          const actual = snap.exists ? snap.data() : null;
          if (actual?.codeHash === codeHash && actual.caducaEn === ahora + 10 * 60 * 1000) {
            tx.update(verificationRef, {codeHash:null, caducaEn:0, intentos:0, actualizadoEn:FieldValue.serverTimestamp()});
          }
        }).catch(() => {});
        throw error;
      }
      return res.status(200).json({ok:true,codigoEnviado:true});
    }

    const codigo = String(body.codigo ?? '').trim();
    if (!/^\d{6}$/.test(codigo)) return res.status(400).json({error:'Introduce el código de 6 cifras que hemos enviado a tu correo.'});

    const rateRef = db.collection('solicitudes_colaboradores_limites').doc(ipHash);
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

    const verificado = await db.runTransaction(async tx => {
      const snap = await tx.get(verificationRef);
      if (!snap.exists) return 'missing';
      const data = snap.data();
      if (!data.codeHash) return 'missing';
      if (data.email !== email || Number(data.caducaEn || 0) <= ahora) {
        tx.update(verificationRef, {codeHash:null, caducaEn:0});
        return 'expired';
      }
      if (Number(data.intentos || 0) >= 5) {
        tx.update(verificationRef, {codeHash:null, caducaEn:0});
        return 'locked';
      }
      const recibido = Buffer.from(createHmac('sha256', secret).update(email + ':' + codigo).digest('hex'), 'hex');
      const almacenado = typeof data.codeHash === 'string' && /^[a-f0-9]{64}$/i.test(data.codeHash)
        ? Buffer.from(data.codeHash, 'hex') : Buffer.alloc(0);
      const correcto = almacenado.length === recibido.length && timingSafeEqual(recibido, almacenado);
      if (!correcto) {
        const intentos = Number(data.intentos || 0) + 1;
        if (intentos >= 5) tx.update(verificationRef, {codeHash:null, caducaEn:0, intentos});
        else tx.update(verificationRef, {intentos});
        return 'wrong';
      }
      tx.update(verificationRef, {codeHash:null, caducaEn:0});
      return 'ok';
    });
    if (verificado !== 'ok') {
      const mensajes = {
        missing: 'Primero solicita un código de verificación para este correo.',
        expired: 'El código ha caducado. Solicita uno nuevo.',
        locked: 'Has agotado los intentos. Solicita un código nuevo.',
        wrong: 'El código no es correcto. Compruébalo e inténtalo de nuevo.'
      };
      return res.status(400).json({error:mensajes[verificado] || 'No se pudo verificar el correo.'});
    }

    const solicitud = {empresa,contacto,telefono,email,tipo,mensaje,estado:'pendiente',origen:'formulario_publico',correoVerificado:true,correoVerificadoEn:FieldValue.serverTimestamp(),creadoEn:FieldValue.serverTimestamp()};
    const ref = await db.collection('solicitudes_colaboradores').add(solicitud);
    await db.collection('auditoria_seguridad').add({ actorRole:'Publico', action:'nueva_solicitud_colaborador', resource:'solicitudes_colaboradores', resourceId:ref.id, createdAt:FieldValue.serverTimestamp() });
    let notificacionEnviada = false;
    try {
      await enviarNotificacion(db, {empresa,contacto,telefono,email,tipo,mensaje});
      notificacionEnviada = true;
      await ref.set({notificacionEnviada:true}, {merge:true});
    } catch (error) {
      await ref.set({notificacionEnviada:false, errorNotificacion:String(error?.message || 'Error').slice(0,160)}, {merge:true});
    }

    let acuseReciboEnviado = false;
    try {
      await enviarAcuseRecibo(db, {empresa,contacto,telefono,email,tipo,mensaje});
      acuseReciboEnviado = true;
      await ref.set({acuseReciboEnviado:true}, {merge:true});
    } catch (error) {
      await ref.set({acuseReciboEnviado:false, errorAcuseRecibo:String(error?.message || 'Error').slice(0,160)}, {merge:true});
    }
    return res.status(200).json({ok:true,notificacionEnviada,acuseReciboEnviado});
  } catch (error) {
    return res.status(500).json({error:'No se pudo procesar la solicitud. Comprueba los datos e inténtalo de nuevo.'});
  }
}
