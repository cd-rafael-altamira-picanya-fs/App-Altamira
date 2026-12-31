import { avisoEconomicoRetirado } from '../server/modulos-administrativos-retirados.js';
import {normalizarCambioCompartido,firmaCambio} from '../src/cambios-partidos-compartidos.js';
import {createHash as hashCambioCompartido} from 'node:crypto';
import { solicitudMutacionPermitida, protegerRespuestaApi } from '../server/proteccion-api.js';
import { esGestionCompartida } from '../server/gestion-compartida.js';
import { resolverDestinatarioCuota, reservarRecordatorioCuota, entornoCuotasAislado, listarCandidatosRecordatorio, procesarPaginaRecordatorios, secretoProgramadorValido } from '../server/cuotas-recordatorios.js';
import { createHmac } from 'node:crypto';
import { readManagementCookie } from '../server/management-session.js';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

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
  const data = readManagementCookie(req, process.env.GESTION_SESSION_SECRET, Object.fromEntries(Object.entries(PERFILES_GESTION).map(([id,p]) => [id,p.rol])));
  return data ? {...data, ...PERFILES_GESTION[data.profileId]} : null;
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

async function enviarRecordatorioPrivado({adminDb,adminAuth,registroId,opciones,actorUid,autor}) {
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(registroId || '')) return {ok:false,motivo:'cuota_no_valida'};
  const previo = await adminDb.collection('cuotas_recordatorios_privados').doc(registroId).get();
  if (previo.exists) return {ok:false,motivo:'recordatorio_ya_reservado'};
  const destino = await resolverDestinatarioCuota(adminDb,adminAuth,registroId,opciones);
  if (!destino.ok) return destino;
  const {accessToken,usuario} = await obtenerTokenAcceso(adminDb);
  const reserva = await reservarRecordatorioCuota(adminDb,registroId,actorUid,FieldValue);
  if (!reserva.ok) return reserva;
  const ref = adminDb.collection('cuotas_recordatorios_privados').doc(registroId);
  let iniciado=false;
  try {
    const actual=await resolverDestinatarioCuota(adminDb,adminAuth,registroId,opciones);
    if (!actual.ok || actual.correo!==destino.correo) throw new Error('Destinatario cambiado');
    const raw=crearMensajeRaw({usuario,destinatarios:[actual.correo],titulo:'Comunicación privada del club',mensaje:'Por favor, contacta con la Directiva para revisar el estado de tus cuotas.',urgente:false,autor});
    iniciado=true;
    await enviarPorGmail(accessToken,raw);
    await ref.update({estado:'enviado',actualizadoEn:FieldValue.serverTimestamp()});
    return {ok:true};
  } catch {
    await ref.update({estado:iniciado?'revision_manual':'fallido',actualizadoEn:FieldValue.serverTimestamp()}).catch(()=>{});
    return {ok:false,error:'Envío no confirmado. Requiere revisión; no se repetirá automáticamente.'};
  }
}

export default async function handler(req, res) {
  protegerRespuestaApi(res);
  if(!solicitudMutacionPermitida(req))return res.status(403).json({error:'Solicitud desde un origen no autorizado.'});
  if(avisoEconomicoRetirado(req))return res.status(410).json({error:'Este módulo administrativo se ha retirado. Los registros históricos se conservan.'});
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  // Entrada exclusiva de un programador externo; desactivada por defecto.
  if (req.body?.accion === 'programar_recordatorios_cuotas') {

    if (!secretoProgramadorValido(req.headers.authorization,process.env.ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET))
      return res.status(403).json({error:'Programador no autorizado.'});
    try {
      const proyecto = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
      if (!entornoCuotasAislado(process.env,proyecto) ||
          process.env.ALTAMIRA_CUOTAS_PROGRAMADOR_HABILITADO !== 'true' ||
          process.env.ALTAMIRA_CUOTAS_ENVIO_HABILITADO !== 'true')
        return res.status(403).json({error:'Programación no habilitada en pruebas aisladas.'});
      const cursor=req.body.cursor ?? null;
      if(cursor!==null && (typeof cursor!=='string'||!/^[A-Za-z0-9_-]{1,180}$/.test(cursor)))
        return res.status(400).json({error:'Cursor no válido.'});
      const {adminAuth,adminDb}=getAdminServices();
      const opciones={permitirFamiliares:process.env.ALTAMIRA_CUOTAS_FAMILIARES_HABILITADO==='true'};
      const resumen=await procesarPaginaRecordatorios({
        cursor,limite:5,
        listar:(c,l)=>listarCandidatosRecordatorio(adminDb,c,l),
        procesar:registroId=>enviarRecordatorioPrivado({adminDb,adminAuth,registroId,opciones,actorUid:'programador-cuotas',autor:'Directiva'})
      });
      return res.status(resumen.errores?503:200).json({ok:resumen.errores===0,...resumen});
    } catch { return res.status(503).json({error:'Ejecución no confirmada. No se repetirán reservas existentes.'}); }
  }

  let envioRef = null;
  let reservaPropia = false;
  let envioIniciado = false;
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

    // Ruta privada independiente del envío colectivo.
    if (req.body?.accion === 'recordatorio_cuota') {
      const proyecto = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
      if (!entornoCuotasAislado(process.env,proyecto) || process.env.ALTAMIRA_CUOTAS_ENVIO_HABILITADO !== 'true' || !esGestionCompartida(sesionGestion.profileId)) return res.status(403).json({error:'Envío privado todavía no habilitado en un entorno aislado.'});
      const opciones = {permitirFamiliares:process.env.ALTAMIRA_CUOTAS_FAMILIARES_HABILITADO === 'true'};
      const registroId = String(req.body?.registroId || '');
      const resultado = await enviarRecordatorioPrivado({adminDb,adminAuth,registroId,opciones,actorUid:decoded.uid,autor:sesionGestion.nombre});
      return res.status(resultado.ok?200:resultado.error?500:409).json(resultado.ok?{ok:true}:{error:resultado.error||'Recordatorio no disponible.',motivo:resultado.motivo});
    }

    if (req.body?.accion === 'publicar_cambio_partido') {
      const proyecto = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
      if (proyecto !== 'altamira-pruebas' || process.env.VERCEL_ENV !== 'preview' || process.env.VERCEL_GIT_COMMIT_REF !== 'pruebas' || !esGestionCompartida(sesionGestion.profileId)) return res.status(403).json({error:'Publicación limitada a gestión de pruebas.'});
      const id=req.body.id;
      if(typeof id!=='string'||!/^cambio_[a-f0-9]{64}$/.test(id))return res.status(400).json({error:'Identificador no válido.'});
      const pendiente=adminDb.collection('avisos_cambios_pendientes').doc(id);
      const aviso=adminDb.collection('avisos').doc(id);
      const resultado=await adminDb.runTransaction(async tx=>{
        const p=await tx.get(pendiente), existente=await tx.get(aviso);
        if(!p.exists)return 'no_existe';
        if(p.data().estado==='publicado'&&existente.exists)return 'duplicado';
        if(p.data().estado!=='pendiente_revision'||existente.exists)return 'conflicto';
        const {categoria,titulo,mensaje}=p.data();
        if(![categoria,titulo,mensaje].every(v=>typeof v==='string'&&v.trim()))return 'conflicto';
        tx.create(aviso,{categoria,titulo,mensaje,urgente:false,autor:sesionGestion.nombre,rolAutor:sesionGestion.rol,createdAt:FieldValue.serverTimestamp()});
        tx.update(pendiente,{estado:'publicado',publicadoPor:decoded.uid,publicadoEn:FieldValue.serverTimestamp()});
        return 'publicado';
      });
      if(!['publicado','duplicado'].includes(resultado))return res.status(409).json({error:'Aviso no disponible para publicar.'});
      // La publicación interna no autoriza el envío externo.
      return res.status(200).json({ok:true,publicado:true,correoEnviado:false});
    }

    if (req.body?.accion === 'listar_cambios_pendientes') {
      const proyecto = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
      if (proyecto !== 'altamira-pruebas' || process.env.VERCEL_ENV !== 'preview' || process.env.VERCEL_GIT_COMMIT_REF !== 'pruebas' || !esGestionCompartida(sesionGestion.profileId)) return res.status(403).json({error:'Consulta limitada a gestión de pruebas.'});
      const snap = await adminDb.collection('avisos_cambios_pendientes').where('estado','==','pendiente_revision').limit(50).get();
      return res.status(200).json({ok:true,avisos:snap.docs.map(d=>{
        const {categoria,titulo,mensaje,encuentroId}=d.data();
        return {id:d.id,categoria,titulo,mensaje,encuentroId};
      })});
    }

    if (req.body?.accion === 'registrar_cambio_partido') {
      const proyecto = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
      if (proyecto !== 'altamira-pruebas' || process.env.VERCEL_ENV !== 'preview' || process.env.VERCEL_GIT_COMMIT_REF !== 'pruebas' || !esGestionCompartida(sesionGestion.profileId)) return res.status(403).json({error:'Registro limitado a gestión de pruebas.'});
      const {id,categoria,encuentroId,rival,cambios} = req.body;
      const cambio=normalizarCambioCompartido({id:encuentroId,categoria,rival,cambios});
      if(!cambio||id!=='cambio_'+hashCambioCompartido('sha256').update(firmaCambio(cambio)).digest('hex'))return res.status(400).json({error:'Cambio no válido.'});
      const titulo='Cambio de encuentro: '+cambio.rival;
      const mensaje=cambio.cambios.map(c=>c.etiqueta+': '+c.antes+' → '+c.despues).join('\n');
      const ref = adminDb.collection('avisos_cambios_pendientes').doc(id);
      const creado = await adminDb.runTransaction(async tx=>{
        if ((await tx.get(ref)).exists) return false;
        tx.create(ref,{categoria,titulo,mensaje,encuentroId,cambios:cambio.cambios,estado:'pendiente_revision',autorUid:decoded.uid,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      return res.status(200).json({ok:true,duplicado:!creado});
    }

    const avisoId = String(req.body?.avisoId || '').trim();
    let titulo = String(req.body?.titulo || '').trim().slice(0, 180);
    let mensaje = String(req.body?.mensaje || '').trim().slice(0, 12000);
    let urgente = Boolean(req.body?.urgente);
    if (!/^[A-Za-z0-9_-]{1,180}$/.test(avisoId) || !titulo || !mensaje) {
      return res.status(400).json({ error: 'Faltan datos del aviso.' });
    }

    const categoria = req.body?.categoria;
    if (categoria !== undefined && (typeof categoria !== 'string' || !categoria.trim() || categoria.length > 100)) {
      return res.status(400).json({error:'Categoría no válida.'});
    }
    const avisoGuardado = await adminDb.collection('avisos').doc(avisoId).get();
    if (!avisoGuardado.exists) return res.status(404).json({error:'Aviso no registrado.'});
    const categoriaGuardada = avisoGuardado.data()?.categoria;
    if (categoria !== undefined && categoria !== categoriaGuardada) return res.status(400).json({error:'La categoría no coincide con el aviso registrado.'});
    if (categoriaGuardada != null && typeof categoriaGuardada !== 'string') return res.status(400).json({error:'Categoría registrada no válida.'});
    const categoriaDestino = categoriaGuardada?.trim() || '';
    const datosAviso=avisoGuardado.data();
    if(typeof datosAviso.titulo!=='string'||typeof datosAviso.mensaje!=='string'||!datosAviso.titulo.trim()||!datosAviso.mensaje.trim()) return res.status(409).json({error:'Contenido registrado no válido.'});
    titulo=datosAviso.titulo.trim().slice(0,180);
    mensaje=datosAviso.mensaje.trim().slice(0,12000);
    urgente=datosAviso.urgente===true;
    if(avisoId.startsWith('cambio_')&&!categoriaDestino) return res.status(409).json({error:'Un cambio de partido requiere categoría específica.'});
    envioRef = adminDb.collection('avisos_envios').doc(avisoId);
    const reserva = await adminDb.runTransaction(async (tx) => {
      const actual = await tx.get(envioRef);
      if (actual.exists && ['enviado', 'enviando', 'revision_manual'].includes(actual.data().estado)) return false;
      tx.set(envioRef, {
        estado: 'enviando',
        avisoId,
        autorUid: decoded.uid,
        destinatariosConfirmados: 0,
        actualizadoEn: FieldValue.serverTimestamp()
      }, { merge: true });
      return true;
    });
    if (!reserva) {
      const estado = (await envioRef.get()).data()?.estado;
      if (estado === 'enviado') return res.status(200).json({ ok: true, duplicado: true, destinatarios: 0 });
      return res.status(409).json({ error: estado === 'revision_manual' ? 'El envío requiere revisión manual. No se repetirá automáticamente.' : 'Ya existe un envío en curso. No se enviará de nuevo.', duplicado: true });
    }

    reservaPropia = true;
    const perfilesSnap = await adminDb.collection('perfiles').get();
    const perfilesDestino = perfilesSnap.docs.map(doc => doc.data()).filter(p => !categoriaDestino || (p.rol === 'Jugador' && p.categoria === categoriaDestino));
    // Los cambios deportivos solo se envían a identidades verificadas y vinculadas.
    const perfilesVerificados=[];
    if(categoriaDestino){
      for(const perfil of perfilesDestino){
        if(typeof perfil.authUid!=='string'||!perfil.authUid||perfil.baja===true||perfil.activo===false)continue;
        try{
          const cuenta=await adminAuth.getUser(perfil.authUid);
          if(!cuenta.disabled&&cuenta.emailVerified&&normalizarCorreo(cuenta.email)===normalizarCorreo(perfil.correo))perfilesVerificados.push(perfil);
        }catch(error){if(error?.code!=='auth/user-not-found')throw error;}
      }
    }else perfilesVerificados.push(...perfilesDestino);
    const destinatarios = [...new Set(perfilesVerificados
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
    let destinatariosConfirmados = 0;
    for (const lote of lotes) {
      const raw = crearMensajeRaw({
        usuario, destinatarios: lote, titulo, mensaje, urgente,
        autor: perfilAutor.nombre || 'Entrenador'
      });
      envioIniciado = true;
      await enviarPorGmail(accessToken, raw);
      destinatariosConfirmados += lote.length;
      await envioRef.set({ destinatariosConfirmados, actualizadoEn: FieldValue.serverTimestamp() }, { merge: true });
    }

    await envioRef.set({
      estado: 'enviado',
      destinatarios: destinatarios.length,
      actualizadoEn: FieldValue.serverTimestamp()
    }, { merge: true });
    await adminDb.collection('auditoria_seguridad').add({ actorUid:decoded.uid, actorProfileId:sesionGestion.profileId, actorRole:sesionGestion.rol, action:'enviar_aviso_email', resource:'avisos_envios', resourceId:avisoId, createdAt:FieldValue.serverTimestamp() });
    let push = null;
    // Solo avisos colectivos ya autorizados; nunca recordatorios privados.
    if(process.env.ALTAMIRA_PUSH_HABILITADO==='true' && process.env.VERCEL_ENV==='preview' && process.env.VERCEL_GIT_COMMIT_REF==='pruebas'){
      try{
        const cuenta=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT||'{}');
        if(cuenta.project_id==='altamira-pruebas'){
          const {getMessaging}=await import('firebase-admin/messaging');
          const {enviarPushPruebas}=await import('../server/envio-push-pruebas.js');
          const app=getApps().find(a=>a.name==='altamira-push-pruebas')||initializeApp({credential:cert(cuenta),projectId:'altamira-pruebas'},'altamira-push-pruebas');
          const uids=[...new Set(perfilesVerificados.filter(p=>p.rol==='Jugador'&&destinatarios.includes(normalizarCorreo(p.correo))&&typeof p.authUid==='string'&&p.authUid).map(p=>p.authUid))];
          push=await enviarPushPruebas({db:getFirestore(app),messaging:getMessaging(app),uidsAutorizados:uids,urgente});
        }
      }catch{push={error:'Envío push no confirmado; no se repetirá automáticamente.'};}
    }
    return res.status(200).json({ ok: true, avisoId, destinatarios: destinatarios.length, push });
  } catch (error) {
    if (envioRef && reservaPropia) {
      try {
        await envioRef.set({
          estado: envioIniciado ? 'revision_manual' : 'fallido',
          motivo: String(error?.message || 'Error de envío').slice(0, 300),
          actualizadoEn: FieldValue.serverTimestamp()
        }, { merge: true });
      } catch {}
    }
    return res.status(500).json({ error: 'No se pudo completar el envío de correos. Revisa la conexión con Gmail e inténtalo de nuevo.' });
  }
}
