import {destinoOperacionClub, registrarVisitaClub} from '../server/operaciones-club.js';
import {CATEGORIAS_TECNICAS} from '../src/trabajo-tecnico.js';
import {claveArchivoPruebas,leerPaginaArchivo,guardarActasVerificadas,combinarArchivoPremios} from '../server/archivo-actas-ffcv.js';
import { peticionAdministrativaRetirada } from '../server/modulos-administrativos-retirados.js';
import {fuenteExternaValida} from '../src/fuentes-escolares.js';
import {auditarMedallasEscolares} from '../server/auditoria-medallas-escolares.js';
import {esCompeticionFormativa,categoriaEscolar,fusionarResultadosInternos,validarResultadosInternos,validarCambioNormativa} from '../src/resultados-internos.js';
import {fotoCalendarioAutorizada} from '../server/calendario-cumpleanos.js';
import {fotoFichaVerificada} from '../server/foto-ficha-verificada.js';
import {puedeCompartirCalendario} from '../server/privacidad-cumpleanos.js';
import {edadEnCumpleanos} from '../src/utils/cumpleanosAltamira.js';
import {nacimientoValido,edadNacimiento} from '../src/fecha-altamira.js';
import {listarCalendarioCumpleanos,estadoCalendarioPropio} from '../server/calendario-cumpleanos.js';
import {leerAutorizacionCumpleanos} from '../server/leer-autorizacion-cumpleanos.js';
import {puedeCompartirCumpleanos} from '../server/privacidad-cumpleanos.js';
import {auditarContratosCelebra,registrarContratosCelebra,prepararContratoAlta,guardarContratoCelebra,consultarContratoAlta} from '../server/contratos-cumpleanos.js';
import {registrarAutorizacionCumpleanos} from '../server/autorizacion-cumpleanos.js';
import {buzonEnviadosCumpleanos} from '../server/avisos-cumpleanos.js';
import {agradecerCumpleanos} from '../server/agradecimientos-cumpleanos.js';
import {historialCumpleanos} from '../server/historial-cumpleanos-altamira.js';
import {listarCumpleanosVisibles} from '../server/listado-cumpleanos-altamira.js';
import {guardarFelicitacionCompanero} from '../server/cumpleanos-companeros.js';
import { esCumpleanosAltamira, fechaLocalAltamira } from '../src/utils/cumpleanosAltamira.js';
import {comprobarReconocimiento} from '../server/comprobar-reconocimiento.js';
import {CONMEMORACIONES} from '../src/conmemoraciones.js';
import {clavesPremiosActa,premiosUnicosDeFicha,esMedallaAutomatica,esMedallaDeTrayectoria,claveMedallaPeriodo,hitosAutomaticosActas,hitosAutomaticosAsistencia} from '../src/medallas-automaticas.js';
import {partidosParaPremios,candidatosActa,nombreUnicoActas,nombreCompletoActas,separarNombresDorsal,dorsalExactoEnActa,partidoDesdeActaFirmada} from '../server/actas-premios-ffcv.js';
import {resolverIdentidadJugador} from '../src/identidad-jugador.js';
import { proyectoAltaPruebas, destinoRegistroSeguro, serviciosRegistroSeguro, prepararAltaJugador, guardarAltaJugador } from '../server/alta-jugador.js';
import { COLECCION_TECNICA, claveArchivoTecnico, proyectarArchivoTecnico, actualizarArchivoTecnico, codificarArchivoTecnico } from '../server/trabajo-tecnico.js';
import { COLECCION_FOTOS, LOTE_VALENTA, prepararLoteValenta, esValenta, fotoUnicaValenta, registrosFotosValenta, grupoFotos, loteFotos, fotosGoleadoresPrivadas, fotosCatalogoPlantilla } from '../server/fotos-valenta.js';
import { fotoAlbumValida, MAX_FOTOS_ALBUM } from '../server/album-fotos.js';
import { consentimientoMentoriaVigente } from './_mentoria-consentimiento.mjs';
import { solicitudMutacionPermitida, protegerRespuestaApi, codigoErrorSeguro } from '../server/proteccion-api.js';
import { prepararEscrituraAviso, guardarAvisoSeguro } from '../server/escrituras-avisos-club.js';
import { leerFichasClub } from '../server/lecturas-fichas-club.js';
import { leerPerfilesRegistroPropios } from '../server/perfiles-registro-propios.js';
import { leerEspacioJugador } from '../server/espacio-jugador-confirmado.js';
import { permitirRutaClubEnPiloto } from '../server/acceso-registro-pendiente.js';
import { prevalidarInscripcionInterna, confirmarInscripcionInterna, emitirInvitacionAlta } from '../server/prevalidacion-plantilla.js';
import { esAltaPendiente } from '../src/registro-familiar.js';
import { leerEstadoAlta, listarAltasPendientes } from '../server/estado-alta-registro.js';
import { entornoPreparacionReal, verificarPreparacionReal } from '../server/preparacion-registro-real.js';
import { prepararEdicionFicha, guardarEdicionFicha } from '../server/edicion-ficha-personal.js';
import { prepararAltaDeportiva, guardarAltaDeportiva } from '../server/alta-deportiva-segura.js';
import { alcanceLecturaAvisos, proyectarAvisosClub } from '../server/lecturas-avisos-club.js';
import { esGestionCompartida } from '../server/gestion-compartida.js';
import { readManagementCookie } from '../server/management-session.js';
import { validarCambioEvento } from '../server/eventos-deportivos.js';
import { validarDuracionEntrenamiento } from '../server/planes-entrenamiento.js';
import { validarCambioSancion } from '../server/sanciones-federativas.js';
import { resolverDestinatarioFamiliar, prepararConfirmacionFamiliar, aceptarConfirmacionFamiliar, entornoCuotasAislado } from '../server/cuotas-recordatorios.js';
import { convocatoriaCompatible, categoriaConvocatoria } from '../server/convocatorias.js';
import { CATEGORIAS_RETOS, retoPorId, fechaReto, temporadaReto, temporadaValidaReto, estadoRetoPermitido } from '../server/retos-altamira.js';
import {codigoActaMeritos} from '../server/codigo-acta-meritos.js';
import {extraerEvidenciaRecord,resumirRecords} from '../server/records-altamira.js';
import {golesCoincidenMarcadorFfcv} from '../src/actas-ffcv.js';
import { calcularHitosActasVerificadas,nombreGoleadorNormalizado,nombreAbreviadoCompatible } from '../server/hitos-goleadores.js';
import {LEGENDARIOS,SORPRESAS,sorpresaVerificada} from '../server/distinciones-altamira.js';
import {SUEÑOS_ALTAMIRA,ETAPAS_ALTAMIRA,GRATITUD_ALTAMIRA,ARENGAS_ALTAMIRA,MENTORIA_ALTAMIRA,tieneOpcion,transicionVoluntaria} from '../server/vida-altamira.js';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, Timestamp, GeoPoint, DocumentReference } from 'firebase-admin/firestore';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

// Las sorpresas objetivas se contrastan con la secuencia completa del marcador.
function evidenciaParaMedallas(p,categoria,temporada,hoy,jugador,{dorsalVariable=false,soloExacto=false}={}){
  if(dorsalVariable){
    const encontrado=dorsalExactoEnActa(p,jugador.nombre);
    if(encontrado.estado==='ambiguo'||(soloExacto&&encontrado.estado!=='exacto'))return null;
    if(encontrado.estado==='exacto')jugador={...jugador,dorsal:encontrado.dorsal};
  }
  const e=extraerEvidenciaRecord(p,categoria,temporada,hoy,jugador,{contarConvocados:true,soloParticipacionEscolar:true});
  if(!e)return null;
  const sorpresas=e.soloParticipacion?[]:['sorpresa-relampago','sorpresa-decisivo'].filter(id=>sorpresaVerificada(id,p,e,jugador));
  const rival=e.rival||String(String(p.condicion||'').toLowerCase()==='local'?p.visitante||'':p.local||'').slice(0,100);
  return {...e,rival,sorpresas};
}
const ROLES = {
  directiva: { nombre: 'José Lázaro López', rol: 'Directiva' },
  dani: { nombre: 'Dani Lázaro', rol: 'Entrenador' },
  sergio: { nombre: 'Sergio Lazaro', rol: 'Entrenador' }
};

function services() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.');
  const app = getApps().find(a=>a.name==='[DEFAULT]') || initializeApp({ credential: cert(JSON.parse(raw)) });
  return { auth: getAuth(app), db: getFirestore(app) };
}

function session(req) {
  const data = readManagementCookie(req, process.env.GESTION_SESSION_SECRET, Object.fromEntries(Object.entries(ROLES).map(([id,p])=>[id,p.rol])));
  return data ? {...data,...ROLES[data.profileId]} : null;
}

import { codificarCopiaFirestore, decodificarDocumentoCopia, identificadoresCopiaValidos } from '../server/firestore-backup.js';

function firmaGestion(management) {
  const fecha = new Intl.DateTimeFormat('es-ES', {timeZone:'Europe/Madrid', day:'2-digit', month:'2-digit', year:'numeric'}).format(new Date());
  return { perfilId: management.profileId, nombre: management.nombre, fecha, texto: `Documento gestionado por ${management.nombre} con fecha ${fecha}` };
}

async function registrarAuditoriaSeguridad(db, { actorUid = '', actorProfileId = '', actorRole = '', action, resource, resourceId = '' }) {
  await db.collection('auditoria_seguridad').add({
    actorUid: String(actorUid).slice(0, 128),
    actorProfileId: String(actorProfileId).slice(0, 80),
    actorRole: String(actorRole).slice(0, 40),
    action: String(action).slice(0, 100),
    resource: String(resource).slice(0, 100),
    resourceId: String(resourceId).slice(0, 180),
    createdAt: FieldValue.serverTimestamp()
  });
}

async function gestionSessionIsCurrent(management, db = getFirestore()) {
  if (!management) return false;
  const snap = await db.collection('gestion_seguridad').doc('perfiles').get();
  const record = snap.data()?.credenciales?.[management.profileId];
  return Boolean(record && record.mustChangePassword === false && (record.sessionVersion || 0) === (management.sessionVersion || 0));
}

async function authorizeAttendance(req, adminAuth, requireManagement = false) {
  const bearer = String(req.headers.authorization || '');
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token) return { error: 'Inicia sesión con tu cuenta verificada del club.' };
  const decoded = await adminAuth.verifyIdToken(token, true);
  return autorizarCuentaVerificada(req,decoded,requireManagement);
}

async function autorizarCuentaVerificada(req, decoded, requireManagement, db) {
  if (decoded.email_verified !== true || !decoded.uid) {
    return { error: 'Necesitas una cuenta del club con el correo verificado.' };
  }
  const management = session(req);
  if (management && !(await gestionSessionIsCurrent(management,db))) return { error: 'La sesión individual ha sido revocada. Vuelve a iniciar sesión.' };
  if (management && (management.uid !== decoded.uid ||
      String(decoded.email || '').trim().toLowerCase() !== 'texterdgc@gmail.com')) {
    return { error: 'La sesión individual de gestión no corresponde a esta cuenta. Vuelve a iniciar sesión.' };
  }
  if (!management && String(decoded.email || '').trim().toLowerCase() === 'texterdgc@gmail.com') {
    return { error: 'Valida tu contraseña individual de gestión antes de continuar.' };
  }
  if (requireManagement && !management) {
    return { error: 'Solo Directiva y entrenadores pueden consultar el control de asistencia.' };
  }
  // Firebase Auth verifica el correo, no la pertenencia al club. Esta
  // comprobación protege también la app histórica con las altas apagadas.
  // El piloto aislado mantiene sus rutas propias, limitadas y verificadas.
  if (!management && !proyectoAltaPruebas(process.env) &&
      !await permitirRutaClubEnPiloto(db ?? getFirestore(),decoded)) {
    return {error:'Acceso reservado a una cuenta con ficha autorizada del club.'};
  }
  return {
    uid: decoded.uid,
    actorKey: management ? `gestion:${management.profileId}` : `uid:${decoded.uid}`,
    nombre: management?.nombre || String(req.body?.nombre || decoded.name || decoded.email || 'Jugador').trim().slice(0, 100),
    management
  };
}

// El correo verificado acredita la cuenta, no la pertenencia al club.
async function perteneceClubPremios(db,user){
  if(esGestionCompartida(user.management?.profileId))return true;
  if(user.management||!user.uid)return false;
  return db.runTransaction(async tx=>{
    const perfiles=await tx.get(db.collection('perfiles').where('authUid','==',user.uid).limit(2));
    if(perfiles.size!==1||perfiles.docs[0].data().rol!=='Jugador')return false;
    const perfil=perfiles.docs[0],inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(perfil.id))).data();
    const jugadorId=cleanPartidoId(inv?.jugadorId);
    if(!jugadorId||inv?.estado!=='activo')return false;
    const v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(jugadorId))).data();
    const j=(await tx.get(db.collection('plantilla').doc(jugadorId))).data();
    return (v?.estado==='activo'&&v.perfilId===perfil.id&&v.authUid===user.uid&&!!j&&
      !/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(j.rol||''))&&
      Object.values(CATEGORIAS_RETOS).some(c=>categoriaConvocatoria(c)===categoriaConvocatoria(j.categoria)))?jugadorId:false;
  });
}

function cleanPartidoId(value) {
  const id = String(value || '').trim();
  return /^[a-zA-Z0-9_-]{1,180}$/.test(id) ? id : '';
}

async function authorize(req, adminAuth) {
  const bearer = String(req.headers.authorization || '');
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token) return { error: 'Inicia sesión con la cuenta de gestión.' };
  const decoded = await adminAuth.verifyIdToken(token, true);
  if (decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
    return { error: 'Solo la cuenta verificada de gestión puede acceder al historial.' };
  }
  const profile = session(req);
  if (!profile || profile.uid !== decoded.uid || !(await gestionSessionIsCurrent(profile))) return { error: 'Valida tu contraseña individual de Directiva o Entrenador.' };
  return { profile };
}

function normalizarRecordatorio(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '').toLowerCase();
}

function fechaHoraRecordatorioMadrid(fecha, hora) {
  const partesFecha = String(fecha || '').split('-').map(Number);
  const partesHora = String(hora || '').split(':').map(Number);
  if (partesFecha.length !== 3 || partesHora.length !== 2 ||
      partesFecha.some(n => !Number.isInteger(n)) || partesHora.some(n => !Number.isInteger(n))) return null;
  const [year, month, day] = partesFecha;
  const [hour, minute] = partesHora;
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  const objetivo = Date.UTC(year, month - 1, day, hour, minute);
  let instante = objetivo;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  for (let i = 0; i < 2; i++) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(instante)).map(x => [x.type, x.value]));
    const representado = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
    instante += objetivo - representado;
  }
  return new Date(instante);
}

function claveRecordatorioEnvio(actividadId, anticipacion) {
  return createHash('sha256').update(String(actividadId) + ':' + anticipacion).digest('hex');
}

function escaparHtmlRecordatorio(value) {
  return String(value || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function crearCorreoRecordatorio({ usuario, destinatarios, titulo, mensaje }) {
  const boundary = 'altamira_recordatorio_' + createHash('sha256').update(titulo + ':' + Date.now()).digest('hex').slice(0, 20);
  const asunto = Buffer.from(titulo, 'utf8').toString('base64');
  const html = '<h2>' + escaparHtmlRecordatorio(titulo) + '</h2><p>' +
    escaparHtmlRecordatorio(mensaje).replace(/\r?\n/g, '<br>') +
    '</p><p><small>C.D. Rafael Altamira Picanya</small></p>';
  const texto = titulo + '\n\n' + mensaje + '\n\nC.D. Rafael Altamira Picanya';
  const base64 = value => Buffer.from(value, 'utf8').toString('base64').match(/.{1,76}/g)?.join('\r\n') || '';
  const mime = [
    'From: C.D. Rafael Altamira Picanya <' + usuario + '>',
    'To: ' + usuario,
    'Bcc: ' + destinatarios.join(', '),
    'Subject: =?UTF-8?B?' + asunto + '?=',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' + boundary + '"',
    '',
    '--' + boundary, 'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64', '', base64(texto),
    '--' + boundary, 'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64', '', base64(html),
    '--' + boundary + '--', ''
  ].join('\r\n');
  return Buffer.from(mime, 'utf8').toString('base64url');
}

async function obtenerTokenGmailRecordatorios(db) {
  const clientId = process.env.GMAIL_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GMAIL_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error('No está configurado el acceso OAuth de Gmail.');
  const snap = await db.collection('configuracion_privada').doc('gmail_oauth').get();
  const conexion = snap.exists ? snap.data() : null;
  if (!conexion?.conectado || !conexion.refreshToken ||
      String(conexion.email || '').trim().toLowerCase() !== 'texterdgc@gmail.com') {
    throw new Error('Gmail no está conectado a la cuenta del club.');
  }
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      refresh_token: conexion.refreshToken, grant_type: 'refresh_token'
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token) throw new Error('No se pudo renovar el acceso OAuth de Gmail.');
  return result.access_token;
}

async function enviarCorreoRecordatorio(accessToken, raw) {
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.id) throw new Error('Gmail no pudo enviar el recordatorio.');
  return result.id;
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

async function archivoLigaInterna(db,temporada,categoria) {
  if(typeof temporada!=='string'||!categoria)return null;
  const reglas=temporada==='2026/27'?{}:((await db.collection('normativa_liga_interna').doc('temporadas').get()).data()?.reglas||{});
  if(!esCompeticionFormativa(temporada,categoria,reglas))return null;
  const id=temporada.replace('/','-')+'_'+categoria;
  const ref=db.collection('resultados_internos_liga').doc(id);
  const proyectar=snap=>({ok:true,revision:snap.data()?.revision||0,registros:snap.exists?validarResultadosInternos(snap.data().registros):[]});
  return {id,ref,proyectar};
}

async function responderContacto(req,res,db,user) {
  const op=prepararEdicionFicha(user,req.body);
  if(op.error)return res.status(op.error==='permiso'?403:400).json({error:op.error==='permiso'?'Acceso reservado a tu ficha de jugador.':'Comprueba los datos de contacto.'});
  const resultado=await guardarEdicionFicha(db,op,()=>FieldValue.serverTimestamp());
  if(resultado.estado==='denegado')return res.status(403).json({error:'No puedes modificar esta ficha.'});
  if(resultado.estado==='nombre_protegido')return res.status(409).json({error:'El nombre de una ficha deportiva vinculada debe corregirlo Directiva.'});
  if(resultado.estado==='nombre_duplicado')return res.status(409).json({error:'Ya existe una ficha con ese nombre en tu cuenta o se alcanzó el límite.'});
  if(resultado.estado==='conflicto')return res.status(409).json({error:'La ficha ha cambiado. Vuelve a abrirla antes de guardar.'});
  return res.status(200).json({ok:true,id:op.id,...resultado});
}

async function responderVisita(res,db,identity) {
  const total=await registrarVisitaClub(db,identity);
  return total===null ? res.status(409).json({error:'No se pudo confirmar la visita.'}) : res.status(200).json({total});
}

export default async function handler(req, res) {
  protegerRespuestaApi(res);
  if(!solicitudMutacionPermitida(req))return res.status(403).json({error:'Solicitud desde un origen no autorizado.'});
  if(peticionAdministrativaRetirada(req))return res.status(410).json({error:'Este módulo administrativo se ha retirado. Los registros históricos se conservan.'});

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  try {
    if (req.method === 'GET' && req.query?.tipo === 'preparacion-registro-real') {
      if(!entornoPreparacionReal(process.env))return res.status(403).json({error:'Diagnóstico reservado al preview de pruebas.'});
      const estado=await verificarPreparacionReal(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      return res.status(200).json(estado);
    }
    if (req.method === 'GET' && req.query?.tipo === 'alta-jugador-disponibilidad') {
      const destino=destinoRegistroSeguro(process.env);
      return res.status(200).json({disponible:Boolean(destino),proyecto:destino?.proyecto||null,modo:destino?.modo||null});
    }
    if (req.method === 'POST' && req.body?.action === 'registrar-ficha-jugador') {
      // La cuenta Firebase acredita el UID y el correo; no se aceptan roles,
      // dorsales, categorías, vínculos o permisos enviados por el cliente.
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'El registro seguro no está habilitado en este entorno. No se ha modificado ninguna ficha.'});
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token||!String(req.headers.authorization||'').startsWith('Bearer '))return res.status(401).json({error:'Inicia sesión con tu cuenta.'});
      const {auth,db}=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await auth.verifyIdToken(token,true);}catch{return res.status(401).json({error:'No se pudo verificar tu sesión. Vuelve a iniciar sesión.'});}
      const alta=prepararAltaJugador(identity,req.body);
      if(alta.error)return res.status(alta.error==='identidad'?403:400).json({error:alta.error==='identidad'?'Cuenta individual no autorizada.':'Comprueba el nombre, teléfono y fecha de nacimiento.'});
      const resultado=await guardarAltaJugador(db,alta,()=>FieldValue.serverTimestamp());
      if(resultado.error)return res.status(409).json({error:resultado.error==='verificar'?'Confirma primero tu correo electrónico.':resultado.error==='conflicto_fecha'?'Ya existe una fecha distinta en esta ficha. La Directiva debe revisar la corrección.':resultado.error==='limite'?'Esta cuenta ha alcanzado el límite de 20 fichas. Contacta con Directiva.':'No se puede asociar esta ficha de forma inequívoca. Contacta con Directiva.'});
      return res.status(200).json({ok:true,id:resultado.id,existente:resultado.existente});
    }

    if (req.method === 'GET' && req.query?.tipo === 'mis-perfiles') {
      const bearer = String(req.headers.authorization || '');
      if (!bearer.startsWith('Bearer ')) return res.status(401).json({error:'Inicia sesión.'});
      const registro = destinoRegistroSeguro(process.env);
      const {auth,db} = registro
        ? serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore})
        : services();
      let identity;
      try { identity = await auth.verifyIdToken(bearer.slice(7), true); }
      catch { return res.status(401).json({error:'Sesión inválida. Vuelve a iniciar sesión.'}); }
      const resultado = await leerPerfilesRegistroPropios(db,identity);
      if (resultado.error) return res.status(resultado.error==='limite'?409:403).json({error:resultado.error==='limite'?'Demasiadas fichas asociadas. Contacta con Directiva.':'Correo no verificado.'});
      return res.status(200).json(resultado);
    }

    // Consulta individual del estado del alta, accesible incluso antes de la
    // aprobación deportiva. Nunca se devuelve una ficha de otro UID.
    if(req.method==='GET'&&req.query?.tipo==='estado-alta-registro'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Registro no habilitado.'});
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión inválida.'});}
      const estado=await leerEstadoAlta(seguro.db,identity,req.query?.perfilId);
      return estado.error?res.status(403).json({error:'Ficha no autorizada.'}):res.status(200).json({ok:true,...estado});
    }

    // Prevalidación de solo lectura: no activa permisos ni escribe fichas.
    if(req.method==='POST'&&req.body?.action==='prevalidar-inscripcion-interna'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Registro no habilitado.'});
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión inválida.'});}
      const resultado=await prevalidarInscripcionInterna(seguro.db,identity,req.body);
      if(resultado.estado==='denegada')return res.status(403).json({error:'Ficha no autorizada.'});
      if(resultado.estado==='datos-invalidos')return res.status(400).json({error:'Datos deportivos no válidos.'});
      return res.status(200).json({ok:true,estado:resultado.estado});
    }

    // Alta interna: únicamente en el piloto autorizado y con vínculo previo acreditado.
    if(req.method==='POST'&&req.body?.action==='confirmar-inscripcion-interna'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Registro no habilitado.'});
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión inválida.'});}
      const resultado=await confirmarInscripcionInterna(seguro.db,identity,req.body,()=>FieldValue.serverTimestamp());
      if(resultado.estado==='denegada')return res.status(403).json({error:'Ficha no autorizada.'});
      if(resultado.estado==='datos-invalidos')return res.status(400).json({error:'Datos deportivos no válidos.'});
      return res.status(200).json({ok:true,estado:resultado.estado});
    }

    if(req.method==='POST'&&req.body?.action==='emitir-invitacion-alta'){
      if(destinoRegistroSeguro(process.env)?.modo!=='real-autorizado')return res.status(403).json({error:'Registro no habilitado.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      const user=await authorizeAttendance(req,seguro.auth,true);
      if(user.error||user.management?.profileId!=='directiva')return res.status(403).json({error:'Solo Directiva.'});
      const r=await emitirInvitacionAlta(seguro.db,user,req.body,()=>FieldValue.serverTimestamp());
      return r.estado==='emitida'?res.status(200).json({ok:true,...r}):res.status(403).json({error:'No se pudo emitir el código.'});
    }
    if(req.method==='GET'&&req.query?.tipo==='mi-espacio-confirmado'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Registro no habilitado.'});
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión inválida.'});}
      const r=await leerEspacioJugador(seguro.db,identity,req.query?.perfilId,req.query?.seccion);
      return r.error?res.status(403).json({error:'Consulta no autorizada.'}):res.status(200).json({ok:true,...r});
    }

    // El portal permite consultar exclusivamente la plantilla del equipo del
    // perfil confirmado, sin abrir todavía el resto de rutas históricas.
    if(req.method==='GET'&&req.query?.tipo==='mi-plantilla-confirmada'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Registro no habilitado.'});
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión inválida.'});}
      const estado=await leerEstadoAlta(seguro.db,identity,req.query?.perfilId);
      if(estado.error||estado.estado!=='confirmada')return res.status(403).json({error:'Ficha no autorizada.'});
      const resultado=await leerFichasClub(seguro.db,{uid:identity.uid},req.query.perfilId);
      if(resultado.estado!=='ok'||resultado.alcance!=='equipo')return res.status(403).json({error:'Equipo no autorizado.'});
      const categoria=categoriaConvocatoria(estado.categoria);
      const plantilla=resultado.plantilla.filter(j=>categoriaConvocatoria(j.categoria)===categoria).map(j=>({id:j.id,nombre:j.nombre,dorsal:j.dorsal,posicion:j.posicion,identidadPendiente:Boolean(j.identidadPendiente||j.posicionEnRevision)}));
      return res.status(200).json({ok:true,plantilla,categoria:estado.categoria});
    }

    // El jugador recién confirmado consulta plantilla, noticias y liga de su equipo.
    // Autorizar únicamente estas lecturas
    // proyectadas tras verificar los dos vínculos de su ficha en el servidor.
    if(req.method==='GET'&&destinoRegistroSeguro(process.env)?.modo==='real-autorizado'&&
       ['fichas-club-seguras','avisos-club-seguros','resultados-internos-liga','normativa-liga-interna'].includes(req.query?.tipo)&&esAltaPendiente(req.query?.perfilId)){
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión inválida.'});}
      const estado=await leerEstadoAlta(seguro.db,identity,req.query.perfilId);
      if(estado.error||estado.estado!=='confirmada')return res.status(403).json({error:'Ficha no autorizada.'});
      if(['resultados-internos-liga','normativa-liga-interna'].includes(req.query.tipo)){
        const cat=categoriaEscolar(estado.categoria);
        if(!destinoOperacionClub(process.env,req.query.tipo)||!cat)
          return res.status(403).json({error:'Consulta reservada al equipo de la ficha.'});
        if(req.query.tipo==='normativa-liga-interna'){
          const reglas=(await seguro.db.collection('normativa_liga_interna').doc('temporadas').get()).data()?.reglas||{};
          const propias=Object.fromEntries(Object.entries(reglas).filter(([,valor])=>valor?.[cat]).map(([t,valor])=>[t,{[cat]:valor[cat]}]));
          return res.status(200).json({ok:true,reglas:propias});
        }
        if(categoriaEscolar(req.query.categoria)!==cat)return res.status(403).json({error:'Consulta reservada al equipo de la ficha.'});
        const archivo=await archivoLigaInterna(seguro.db,req.query.temporada,cat);
        if(!archivo)return res.status(400).json({error:'Competición formativa no configurada.'});
        return res.status(200).json(archivo.proyectar(await archivo.ref.get()));
      }
      if(req.query.tipo==='avisos-club-seguros'){
        const r=await leerEspacioJugador(seguro.db,identity,req.query.perfilId,'avisos');
        return r.error?res.status(403).json({error:'Noticias no autorizadas.'}):res.status(200).json({ok:true,avisos:r.filas});
      }
      const resultado=await leerFichasClub(seguro.db,{uid:identity.uid},req.query.perfilId);
      if(resultado.estado!=='ok'||resultado.alcance!=='equipo')return res.status(403).json({error:'Equipo no autorizado.'});
      return res.status(200).json({ok:true,alcance:'equipo',plantilla:resultado.plantilla,perfiles:resultado.perfiles,cobertura:resultado.cobertura||null});
    }

    // Las acciones personales terminan aquí. Una ficha de alta reciente solo
    // accede tras acreditar en el servidor sus dos vínculos con la plantilla.
    if (req.method==='POST' && ['visita-global','editar-ficha-personal-segura'].includes(req.body?.action)) {
      const destino=destinoOperacionClub(process.env,req.body.action);
      if(!destino || req.query?.tipo)return res.status(403).json({error:'Operación no disponible en este entorno.'});
      const {auth,db}=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      const bearer=String(req.headers.authorization||'');
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión requerida.'});
      let identity;
      try{identity=await auth.verifyIdToken(bearer.slice(7),true);}
      catch{return res.status(401).json({error:'Sesión inválida.'});}
      if(!identity.uid||identity.email_verified!==true)return res.status(403).json({error:'Cuenta no verificada.'});
      let user;
      if(destino==='club' && esAltaPendiente(req.body.perfilId) && String(identity.email||'').trim().toLowerCase()!=='texterdgc@gmail.com'){
        const estado=await leerEstadoAlta(db,identity,req.body.perfilId);
        if(estado.estado!=='confirmada')return res.status(403).json({error:'Ficha no autorizada.'});
        user={uid:identity.uid};
      }else{
        // La cuenta compartida necesita su sesión individual y la de jugador
        // debe acreditar pertenencia al club. Utilizar la misma instancia de BD.
        user=await autorizarCuentaVerificada(req,identity,false,db);
        if(user.error)return res.status(403).json({error:user.error});
      }
      if(req.body.action==='visita-global')return await responderVisita(res,db,identity);
      return await responderContacto(req,res,db,user);
    }

    // Las rutas históricas mantienen la barrera de pertenencia al club.
    // Una solicitud de alta por sí sola no concede acceso a estas rutas.
    if (destinoRegistroSeguro(process.env)?.modo === 'real-autorizado') {
      const bearer=String(req.headers.authorization);
      if(!bearer.startsWith('Bearer '))return res.status(401).json({error:'Sesión inválida.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      let identity;
      try{identity=await seguro.auth.verifyIdToken(bearer.slice(7),true);}
      catch{return res.status(401).json({error:'Sesión inválida.'});}
      if(!await permitirRutaClubEnPiloto(seguro.db,identity))return res.status(403).json({error:'El alta está pendiente de autorización de Directiva.'});
    }

    const { auth, db } = services();
    // El archivo técnico solo está disponible para los perfiles de gestión.
    if (req.query?.tipo === 'trabajo-tecnico') {
      if(!['GET','POST'].includes(req.method))return res.status(405).json({error:'Método no permitido.'});
      if(!destinoOperacionClub(process.env,'trabajo-tecnico'))return res.status(403).json({error:'Acceso no disponible en este entorno.'});
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Acceso reservado a gestión y cuerpo técnico.'});
      const {categoria,clase}=req.query;
      const clave=claveArchivoTecnico(categoria,clase);
      if(!clave)return res.status(400).json({error:'Categoría o archivo no válido.'});
      const ref=db.collection(COLECCION_TECNICA).doc(clave);
      if(req.method==='GET'){
        const snap=await ref.get();
        const registros=proyectarArchivoTecnico(snap.exists?snap.get('registros'):[],categoria,clase);
        if(registros===null)return res.status(409).json({error:'El archivo requiere revisión; se conservan todos los registros.'});
        return res.status(200).json({ok:true,registros});
      }
      const {id,revision,contenido}=req.body||{};
      const ahora=new Date().toISOString();
      const resultado=await db.runTransaction(async tx=>{
        const snap=await tx.get(ref);
        const r=actualizarArchivoTecnico({registros:snap.exists?snap.get('registros'):[],categoria,clase,id,revision,contenido,ahora});
        if(r.estado==='guardado'){
          tx.set(ref,{categoria,clase,registros:codificarArchivoTecnico(r.registros),actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'guardar_archivo_tecnico',resource:COLECCION_TECNICA,resourceId:clave+'|'+id,createdAt:FieldValue.serverTimestamp()});
        }
        return r;
      });
      if(['guardado','duplicado'].includes(resultado.estado))return res.status(200).json({ok:true,registro:resultado.registro,duplicado:resultado.estado==='duplicado'});
      if(resultado.estado==='conflicto')return res.status(409).json({error:'Otro miembro del cuerpo técnico ha guardado este documento. Descarga el borrador y vuelve a abrir el registro.'});
      if(resultado.estado==='limite')return res.status(409).json({error:'Se alcanzó el límite de almacenamiento de este archivo. Se conservan todos los registros.'});
      if(resultado.estado==='archivo_invalido')return res.status(409).json({error:'El archivo requiere revisión. No se ha modificado.'});
      return res.status(400).json({error:'Revisa los datos del documento.'});
    }

    if (req.query?.tipo === 'cuaderno-entrenador' && ['GET','POST'].includes(req.method)) {
      if(req.method==='POST'&&!destinoOperacionClub(process.env,'cuaderno-entrenador'))return res.status(403).json({error:'Acceso no disponible en este entorno.'});
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Acceso reservado al cuerpo técnico.'});
      const categoria = req.query.categoria;
      if (!CATEGORIAS_TECNICAS.includes(categoria)) return res.status(400).json({error:'Categoría no válida.'});
      const ref = db.collection('cuadernos_entrenador').doc(createHash('sha256').update(categoria).digest('hex'));
      if (req.method === 'GET') {
        const snap = await ref.get();
        return res.status(200).json({ok:true,revision:snap.get('revision') || 0,registro:snap.get('registro') || null});
      }
      const {revision,registro} = req.body || {};
      const str = (v,max) => typeof v === 'string' && v.length <= max;
      const count = v => Number.isInteger(v) && v >= 0 && v <= 1000;
      const rows = (items,valid) => Array.isArray(items) && items.length <= 100 && items.every(x=>x && str(x.id,64) && x.id && valid(x)) && new Set(items.map(x=>x.id)).size === items.length;
      const valid = Number.isSafeInteger(revision) && revision >= 0 && registro &&
        rows(registro.material,m=>str(m.nombre,100) && count(m.cantidad) && ['Disponible','Revisar','Reponer'].includes(m.estado)) &&
        rows(registro.sesiones,s=>str(s.fecha,10) && str(s.hora,5) && str(s.lugar,100) && str(s.objetivo,200) && count(s.previstos) && (s.asistentes===null || count(s.asistentes) && s.asistentes<=s.previstos) && [null,'Parcial','Alcanzado','No alcanzado'].includes(s.evaluacion)) &&
        str(registro.rival,100) && str(registro.fechaPartido,10) && Array.isArray(registro.preparacion) && registro.preparacion.length<=5 && registro.preparacion.every(v=>str(v,100)) && Buffer.byteLength(JSON.stringify(registro))<160000;
      if (!valid) return res.status(400).json({error:'Revisa los datos del cuaderno.'});
      const saved = await db.runTransaction(async tx=>{
        const current = await tx.get(ref);
        if ((current.get('revision') || 0)!==revision) return false;
        tx.set(ref,{categoria,registro,revision:revision+1,actualizadoPor:user.uid,actualizadoEn:FieldValue.serverTimestamp()},{mergeFields:['categoria','registro','revision','actualizadoPor','actualizadoEn']});
        return true;
      });
      return saved ? res.status(200).json({ok:true,revision:revision+1}) : res.status(409).json({error:'Otro entrenador ha guardado cambios. Descarga tu informe y vuelve a abrir la categoría.'});
    }

    if (req.query?.tipo === 'consultas-familias') {
      const gestion = req.method === 'GET';
      const user = await authorizeAttendance(req, auth, gestion);
      if (user.error || !(await perteneceClubPremios(db,user))) return res.status(403).json({error:'Acceso reservado a miembros vinculados.'});
      const consultas = db.collection('consultas_familias_privadas');
      if (gestion && esGestionCompartida(user.management?.profileId)) {
        const snap = await consultas.orderBy('fecha','desc').limit(50).get();
        return res.status(200).json({ok:true,consultas:snap.docs.map(d=>({id:d.id,tipo:d.get('tipo'),mensaje:d.get('mensaje'),fecha:d.get('fecha')?.toDate()?.toISOString()}))});
      }
      const {tipo,mensaje,id}=req.body||{};
      if(req.method!=='POST'||!['Información general','Calendario','Equipación','Gestión administrativa'].includes(tipo)||typeof mensaje!=='string'||!mensaje.trim()||mensaje.length>1500||!/^[-a-f0-9]{36}$/.test(id))return res.status(400).json({error:'Consulta no válida.'});
      const ref=consultas.doc(createHash('sha256').update(user.uid+'|'+id).digest('hex'));
      await db.runTransaction(async tx=>{if(!(await tx.get(ref)).exists)tx.create(ref,{uid:user.uid,tipo,mensaje:mensaje.trim(),fecha:FieldValue.serverTimestamp()});});
      return res.status(200).json({ok:true});
    }
    if(req.method==='GET'&&req.query?.tipo==='altas-registro-pendientes'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Registro no habilitado.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      const user=await authorizeAttendance(req,seguro.auth,true);
      const resultado=await listarAltasPendientes(seguro.db,user);
      if(resultado.error)return res.status(resultado.error==='limite'?409:403).json({error:resultado.error==='limite'?'El listado requiere paginación.':'Solo Directiva.'});
      return res.status(200).json({ok:true,...resultado});
    }

    // Alta deportiva de una cuenta verificada, sin modificar fichas ya vinculadas.
    if(req.method==='POST'&&req.body?.action==='alta-deportiva-segura'){
      const destino=destinoRegistroSeguro(process.env);
      if(!destino)return res.status(403).json({error:'Alta deportiva no habilitada.'});
      const seguro=serviciosRegistroSeguro(process.env,{getApps,initializeApp,cert,getAuth,getFirestore});
      const user=await authorizeAttendance(req,seguro.auth,true);
      const real=destino.modo==='real-autorizado';
      if(real&&user.management?.profileId!=='directiva')return res.status(403).json({error:'Solo Directiva.'});
      const op=prepararAltaDeportiva(user,req.body);
      if(op.error)return res.status(op.error==='permiso'?403:400).json({error:op.error==='permiso'?'Solo gestión autorizada.':'Selecciona una ficha nueva, categoría y dorsal válidos y confirma el alta.'});
      const resultado=await guardarAltaDeportiva(seguro.db,op,uid=>seguro.auth.getUser(uid),()=>FieldValue.serverTimestamp(),{real});
      const errores={denegado:'Ficha individual no autorizada.',no_verificada:'El correo de esa cuenta aún no está verificado.',conflicto:'La ficha ya tiene datos deportivos o un vínculo. No se modificarán.',limite:'El listado requiere paginación.',dorsal_ocupado:'Ese dorsal ya está ocupado en la categoría.',identidad_ambigua:'Ya existe un jugador con ese nombre en la categoría. Revisa la vinculación.'};
      if(errores[resultado.estado])return res.status(resultado.estado==='denegado'?403:409).json({error:errores[resultado.estado]});
      return res.status(200).json({ok:true,...resultado});
    }

    // Noticias internas. Este flujo no envía correos.
    if (req.method==='POST' && req.body?.action==='guardar-aviso-club-seguro') {
      if (!destinoOperacionClub(process.env,'guardar-aviso-club-seguro')) return res.status(403).json({error:'Publicación no disponible en este entorno.'});
      const user=await authorizeAttendance(req,auth,true);
      const op=prepararEscrituraAviso(user,req.body);
      if(op.error) return res.status(op.error==='permiso'?403:400).json({error:op.error==='permiso'?'Solo gestión autorizada puede publicar avisos.':'Revisa título, mensaje y categoría.'});
      const resultado=await guardarAvisoSeguro(db,op,()=>FieldValue.serverTimestamp());
      if(!['creado','editado','duplicado'].includes(resultado.estado))return res.status(409).json({error:'No se guardó el aviso: se modificó, no existe o es un aviso protegido. Actualiza y revisa el contenido.'});
      return res.status(200).json({ok:true,id:resultado.id,estado:resultado.estado,correoEnviado:false});
    }

    // Noticias privadas filtradas por vínculo o perfil de gestión.
    if (req.method==='GET' && req.query?.tipo==='avisos-club-seguros') {
      if (!destinoOperacionClub(process.env,'avisos-club-seguros')) return res.status(403).json({error:'Consulta no disponible en este entorno.'});
      const user=await authorizeAttendance(req,auth);
      const alcance=await alcanceLecturaAvisos(db,user,req.query?.perfilId);
      if (!alcance) return res.status(403).json({error:'Noticias reservadas a fichas vinculadas y gestión autorizada.'});
      const snap=await db.collection('avisos').orderBy('createdAt','desc').limit(alcance.gestion?8:50).get();
      const avisos=proyectarAvisosClub(snap.docs.map(d=>({...d.data(),id:d.id})),alcance).slice(0,8);
      return res.status(200).json({ok:true,avisos});
    }

    // Lectura de fichas y plantilla: piloto aislado, datos mínimos según el perfil seleccionado.
    if(req.method==='GET' && req.query?.tipo==='fichas-club-seguras'){
      if(!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Consulta reservada al entorno autorizado.'});
      const user=await authorizeAttendance(req,auth);
      const resultado=await leerFichasClub(db,user,req.query?.perfilId);
      if(resultado.estado==='denegado')return res.status(403).json({error:'No tienes permiso para consultar esta ficha.'});
      if(resultado.estado==='limite')return res.status(409).json({error:'El listado requiere paginación. No se ha modificado ningún dato.'});
      return res.status(200).json({ok:true,alcance:resultado.alcance,plantilla:resultado.plantilla,perfiles:resultado.perfiles,cobertura:resultado.cobertura||null});
    }

    // Altamira Comunica: catálogo mínimo, sin contactos ni envío de mensajes.
    if(req.query?.tipo==='comunica-destinatarios'){
      const operacion=req.method==='POST'?req.body?.operacion:null;
      if(req.method!=='GET'&&!(req.method==='POST'&&['confirmar','enviar'].includes(operacion)))return res.status(405).json({error:'Método no permitido.'});
      if(operacion&&(!solicitudMutacionPermitida(req)||(!req.headers?.origin&&req.headers?.['sec-fetch-site']!=='same-origin')))return res.status(403).json({error:'Origen no autorizado.'});
      if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='pruebas'||!destinoRegistroSeguro(process.env))return res.status(403).json({error:'Consulta reservada a pruebas autorizadas.'});
      const actor=await authorizeAttendance(req,auth);
      if(actor.error||!esGestionCompartida(actor.management?.profileId))return res.status(403).json({error:'Solo gestión autorizada.'});
      if(operacion&&(actor.management?.profileId!=='directiva'||process.env.COMUNICA_ENVIO_HABILITADO!=='true'))return res.status(403).json({error:'Envío no habilitado para esta sesión.'});
      if(req.method==='GET'&&req.query?.historial==='1'){
        if(actor.management?.profileId!=='directiva')return res.status(403).json({error:'Solo Directiva.'});
        const docs=await db.collection('comunica_envios_privados').orderBy('creadoEn','desc').limit(30).get();
        const historial=docs.docs.map(doc=>{
          const d=doc.data();
          const fecha=v=>typeof v?.toDate==='function'?v.toDate().toISOString():null;
          const campos=['previstos','enviados','rechazados','inciertos','noIntentados'];
          const resultado=d.resultado?Object.fromEntries(campos.map(k=>[k,Number.isInteger(d.resultado[k])?d.resultado[k]:0])):null;
          return {id:doc.id,estado:['reservado','completo','parcial','interrumpido','incierto'].includes(d.estado)?d.estado:'desconocido',previstos:d.previstos,creadoEn:fecha(d.creadoEn),finalizadoEn:fecha(d.finalizadoEn),resultado};
        });
        return res.status(200).json({ok:true,historial});
      }
      const fichas=await leerFichasClub(db,actor,req.query?.perfilId);
      if(fichas.estado!=='ok'||fichas.alcance!=='gestion')return res.status(fichas.estado==='limite'?409:403).json({error:'No se pudo consultar el catálogo autorizado.'});
      const normalizar=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
      const etiquetas={'benjamin|m':'Benjamín','alevin|m':'Alevín','juvenil|m':'Juvenil','promocion valenta|f':'Valenta'};
      const categorias=Object.values(etiquetas);
      const vistos=new Set();
      const destinatarios=[];
      const correosPorFicha=new Map();
      const idValido=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,180}$/.test(v);
      const correoValido=v=>typeof v==='string'&&v.trim().length<=254&&/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v.trim())&&!/[\r\n]/.test(v);
      for(const f of fichas.plantilla){
        const categoria=etiquetas[categoriaConvocatoria(f.categoria)];
        if(!categoria||!idValido(f.id)||!String(f.nombre||'').trim()||normalizar(f.rol)!=='jugador'||vistos.has(f.id))continue;
        vistos.add(f.id);
        if(correoValido(f.correo))correosPorFicha.set(f.id,f.correo.trim().toLowerCase());
        // Solo una indicación de disponibilidad; nunca devolver el correo.
        destinatarios.push({id:f.id,nombre:f.nombre,categoria,dorsal:f.dorsal,correoDisponible:correoValido(f.correo)});
      }
      destinatarios.sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||a.nombre.localeCompare(b.nombre,'es'));
      // Resolver únicamente vínculos activos y recíprocos, nunca por nombre o dorsal.
      const perfilesPorId=new Map(fichas.perfiles.map(p=>[p.id,p]));
      // Consultas por lotes: conservar las comprobaciones recíprocas sin una lectura secuencial por jugador.
      const leerDocumentos=async(coleccion,ids)=>{
        const resultado=new Map();
        const unicos=[...new Set(ids)];
        for(let i=0;i<unicos.length;i+=25){
          const refs=unicos.slice(i,i+25).map(id=>db.collection(coleccion).doc(id));
          const docs=await db.getAll(...refs);
          for(const doc of docs)if(doc.exists)resultado.set(doc.id,doc.data());
        }
        return resultado;
      };
      const vinculos=await leerDocumentos('vinculos_convocatorias_privados',destinatarios.map(d=>d.id));
      const candidatos=[];
      for(const d of destinatarios){
        const vinculo=vinculos.get(d.id);
        if(vinculo?.estado!=='activo'||!idValido(vinculo.perfilId))continue;
        const perfil=perfilesPorId.get(vinculo.perfilId);
        if(!perfil||perfil.rol!=='Jugador'||perfil.gestionProfileId||perfil.esReservaDirectiva||!perfil.authUid||perfil.authUid!==vinculo.authUid)continue;
        candidatos.push({d,perfil});
      }
      const inversos=await leerDocumentos('vinculos_convocatorias_perfiles',candidatos.map(c=>c.perfil.id));
      for(const {d,perfil} of candidatos){
        const inverso=inversos.get(perfil.id);
        if(inverso?.estado!=='activo'||inverso.jugadorId!==d.id)continue;
        d.correoDisponible=correoValido(perfil.correo);
        correosPorFicha.delete(d.id);
        if(d.correoDisponible)correosPorFicha.set(d.id,perfil.correo.trim().toLowerCase());
      }
      // Alias confirmado por gestión: unificar solo la proyección de Comunica.
      // No modificar documentos, vínculos ni estadísticas; no inferir otros alias.
      const rosaCorta=destinatarios.filter(d=>d.categoria==='Valenta'&&normalizar(d.nombre)==='rosa poveda'&&String(d.dorsal)==='6');
      const rosaCompleta=destinatarios.filter(d=>d.categoria==='Valenta'&&normalizar(d.nombre)==='rosa poveda valero'&&!String(d.dorsal??'').trim());
      if(rosaCorta.length===1&&rosaCompleta.length===1){
        const principal=rosaCorta[0],alias=rosaCompleta[0];
        // Conservar la ficha deportiva con correo; no transferir contactos ni ocultar conflictos.
        if(correosPorFicha.has(principal.id)&&!correosPorFicha.has(alias.id)&&!vinculos.has(alias.id)){
          principal.nombre=alias.nombre;
          destinatarios.splice(destinatarios.indexOf(alias),1);
        }
      }
      // Preparación de entrega: resolver direcciones únicamente en memoria del servidor.
      const resolverEntrega=lista=>{
        const grupos=new Map();
        for(const ficha of lista){
          const correo=correosPorFicha.get(ficha.id);
          if(!correo)continue;
          if(!grupos.has(correo))grupos.set(correo,[]);
          grupos.get(correo).push(ficha.id);
        }
        return grupos;
      };
      const conCorreo=destinatarios.filter(d=>d.correoDisponible).length;
      // Agrupar solo en memoria y devolver recuentos, nunca direcciones ni hashes.
      const resumir=lista=>{
        const correos=lista.map(d=>correosPorFicha.get(d.id)).filter(Boolean);
        const unicos=resolverEntrega(lista).size;
        return {fichas:lista.length,conCorreo:correos.length,sinCorreo:lista.length-correos.length,correosUnicos:unicos,duplicados:correos.length-unicos};
      };
      const resumen={club:resumir(destinatarios),categorias:Object.fromEntries(categorias.map(c=>[c,resumir(destinatarios.filter(d=>d.categoria===c))]))};
      // Prevalidación de un alcance concreto, sin enviar ni revelar contactos.
      if(operacion||req.query?.alcance!==undefined){
        const {alcance,categoria,destinatario}=operacion?req.body:req.query;
        if(!['club','categoria','individual'].includes(alcance))return res.status(400).json({error:'Alcance no válido.'});
        if(alcance==='categoria'&&!categorias.includes(categoria))return res.status(400).json({error:'Categoría no válida.'});
        if(alcance==='individual'&&!idValido(destinatario))return res.status(400).json({error:'Ficha no válida.'});
        const seleccion=destinatarios.filter(d=>alcance==='club'||(alcance==='categoria'&&d.categoria===categoria)||(alcance==='individual'&&d.id===destinatario));
        if(!seleccion.length)return res.status(404).json({error:'No hay fichas autorizadas para esta selección.'});
        const recuento=resumir(seleccion);
        // Ensayo sin envío: verificar que cada dirección única corresponde a fichas seleccionadas.
        const entrega=resolverEntrega(seleccion);
        if(entrega.size!==recuento.correosUnicos||[...entrega.values()].reduce((n,ids)=>n+ids.length,0)!==recuento.conCorreo)return res.status(409).json({error:'Recuento de entrega incoherente.'});
        if(operacion){
          const {asunto,confirmacion,plantilla}=req.body;
          const correos=[...entrega.keys()];
          try{
            let texto=req.body.texto,html;
            if(plantilla!==undefined){
              if(!plantilla||typeof plantilla!=='object'||Array.isArray(plantilla))throw Error('Plantilla inválida');
              const {tipo,saludo,mensaje,temporada,incluirEnlace}=plantilla;
              if(![tipo,saludo,mensaje,temporada].every(v=>typeof v==='string')||typeof incluirEnlace!=='boolean'||saludo.length>300||mensaje.length>20000||temporada.length>100)throw Error('Plantilla inválida');
              const {prepararComunicado}=await import('../src/altamira-comunica/plantillas.js');
              const comunicado=prepararComunicado({tipo,saludo,mensaje,temporada,enlace:incluirEnlace?'https://app-altamira-fuj8.vercel.app':''});
              texto=comunicado.texto;html=comunicado.html;
            }
            const datos={secret:process.env.GESTION_SESSION_SECRET,actorUid:actor.management.uid,perfilId:actor.management.profileId,alcance,categoria,destinatario,correos,asunto,texto,html};
            const {emitirConfirmacionComunica,verificarConfirmacionComunica}=await import('../server/comunica-confirmacion.js');
            const {prepararLoteComunica}=await import('../server/comunica-mime.js');
            prepararLoteComunica({correos,asunto,texto,html});
            if(operacion==='confirmar')return res.status(200).json({ok:true,...emitirConfirmacionComunica(datos),recuento});
            const verificada=verificarConfirmacionComunica(datos,confirmacion);
            if(!verificada)return res.status(409).json({error:'Confirmación caducada o selección modificada.'});
            const {accesoGmailComunica}=await import('../server/comunica-acceso-gmail.js');
            const {ejecutarEnvioComunica}=await import('../server/comunica-ejecutar-envio.js');
            const accessToken=await accesoGmailComunica({db});
            const resultado=await ejecutarEnvioComunica({db,actorUid:datos.actorUid,operacionId:verificada.operacionId,correos,asunto,texto,html,accessToken,autorizado:true});
            return res.status(200).json({ok:true,...resultado});
          }catch{return res.status(409).json({error:'No se pudo completar la operación. No reintentes un envío sin comprobar su estado.'});}
        }
        const ensayo={modo:'simulacion',mensajesPrevistos:entrega.size,fichasCubiertas:recuento.conCorreo,enviosRealizados:0};
        return res.status(200).json({ok:true,alcance,recuento,preparacionDisponible:recuento.correosUnicos>0,envioHabilitado:false,ensayo});
      }
      return res.status(200).json({ok:true,destinatarios,total:destinatarios.length,categorias,conCorreo,sinCorreo:destinatarios.length-conCorreo,resumen});
    }

    // Proyección deportiva: nunca enviar contactos ni documentos completos a jugadores.
    if(req.method==='GET' && req.query?.tipo==='plantilla-deportiva'){
      const user=await authorizeAttendance(req,auth);
      if(user.error || !(await perteneceClubPremios(db,user)))return res.status(403).json({error:'Acceso reservado a miembros autorizados del club.'});
      const snap=await db.collection('plantilla').limit(1001).get();
      if(snap.size>1000)return res.status(503).json({error:'No se pudo consultar la plantilla completa.'});
      const plantilla=snap.docs.map(doc=>{
        const j=doc.data();
        return {id:doc.id,nombre:String(j.nombre||''),categoria:String(j.categoria||''),dorsal:String(j.dorsal||''),posicion:String(j.posicion||'')};
      });
      return res.status(200).json({ok:true,plantilla});
    }



    // Fotografías privadas preasignadas: nunca se guardan en perfiles ni en plantilla.
    const operacionFotos=String(req.method==='POST'?req.body?.action||'':req.query?.tipo||'');
    const grupoFotosSolicitado=/^(?:importar-fotos-|retirar-foto-|fotos-)(valenta|juvenil|alevin|benjamin)(?:-directiva|-plantilla|-goles)?$/.exec(operacionFotos)?.[1];
    if(grupoFotosSolicitado&&(req.method==='POST'&&['importar-fotos-','retirar-foto-'].some(p=>operacionFotos===p+grupoFotosSolicitado)||req.method==='GET'&&operacionFotos==='fotos-'+grupoFotosSolicitado+'-directiva')){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const ref=db.collection(COLECCION_FOTOS).doc(loteFotos(grupoFotosSolicitado));
      if(req.method==='GET'){
        const registros=registrosFotosValenta((await ref.get()).data()?.registros,process.env,grupoFotosSolicitado);
        await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,action:'consultar_fotos_'+grupoFotosSolicitado,resource:COLECCION_FOTOS,resourceId:loteFotos(grupoFotosSolicitado)});
        return res.status(200).json({ok:true,registros:registros.map(({id,nombre,dorsal,activa,pendienteIdentidad,nombreParcial})=>({id,nombre,dorsal,activa,pendienteIdentidad:pendienteIdentidad===true,nombreParcial:nombreParcial===true}))});
      }
      if(req.body.action==='retirar-foto-'+grupoFotosSolicitado){
        await db.runTransaction(async tx=>{
          const guardados=(await tx.get(ref)).data()?.registros||[];
          const registros=registrosFotosValenta(guardados,process.env,grupoFotosSolicitado);
          const elegida=registros.find(r=>r.id===req.body.id);
          if(!elegida)throw Error('Foto no disponible.');
          const {foto:omitida,...metadatos}=elegida;
          const retirada={...metadatos,activa:false};
          const actualizados=guardados.some(r=>r.id===elegida.id)?guardados.map(r=>r.id===elegida.id?{...r,activa:false}:r):[...guardados,retirada];
          tx.set(ref,{registros:actualizados},{merge:true});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:'retirar_foto_'+grupoFotosSolicitado,resource:COLECCION_FOTOS,resourceId:String(req.body.id),createdAt:FieldValue.serverTimestamp()});
        });
        return res.status(200).json({ok:true});
      }
      if(req.body?.autorizacionConfirmada!==true)return res.status(400).json({error:'Confirma la autorización de todas las fotografías.'});
      let nuevas;
      try{nuevas=prepararLoteValenta(req.body.registros,grupoFotosSolicitado);}catch(e){return res.status(400).json({error:e.message});}
      const resultado=await db.runTransaction(async tx=>{
        const guardados=(await tx.get(ref)).data()?.registros||[];
        const anteriores=registrosFotosValenta(guardados,process.env,grupoFotosSolicitado);
        const insertar=nuevas.filter(r=>!anteriores.some(a=>a.id===r.id));
        if(anteriores.length+insertar.length>60||insertar.some(r=>anteriores.some(a=>r.alias.some(n=>a.alias.includes(n))||r.dorsal&&r.dorsal===a.dorsal)))return null;
        if(insertar.length){
          tx.set(ref,{registros:[...guardados,...insertar],actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:'importar_fotos_'+grupoFotosSolicitado,resource:COLECCION_FOTOS,resourceId:loteFotos(grupoFotosSolicitado),createdAt:FieldValue.serverTimestamp()});
        }
        return {nuevas:insertar.length,conservadas:nuevas.length-insertar.length};
      });
      return resultado?res.status(200).json({ok:true,...resultado}):res.status(409).json({error:'Hay identidades o dorsales en conflicto; no se modificó ninguna foto.'});
    }
    if(req.method==='GET'&&grupoFotosSolicitado&&['fotos-'+grupoFotosSolicitado+'-plantilla','fotos-'+grupoFotosSolicitado+'-goles'].includes(operacionFotos)){
      const paraGoles=operacionFotos.endsWith('-goles');
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const resultado=await db.runTransaction(async tx=>{
        const registros=registrosFotosValenta((await tx.get(db.collection(COLECCION_FOTOS).doc(loteFotos(grupoFotosSolicitado)))).data()?.registros,process.env,grupoFotosSolicitado);
        const activas=registros.filter(r=>r.activa===true);
        if(!activas.length)return {fotos:[],fotosCatalogo:[],importadas:0};
        const snap=await tx.get(db.collection('plantilla').limit(1001));
        if(snap.size>1000)throw Error('No se pudo verificar la unicidad de la plantilla.');
        const plantilla=snap.docs.map(d=>({...d.data(),id:d.id}));
        const fotos=paraGoles?fotosGoleadoresPrivadas(activas,plantilla,grupoFotosSolicitado):plantilla.filter(j=>grupoFotos(j.categoria)===grupoFotosSolicitado).map(j=>({id:j.id,foto:fotoUnicaValenta(activas,j,plantilla,grupoFotosSolicitado)})).filter(j=>j.foto);
        const fotosCatalogo=!paraGoles&&destinoRegistroSeguro(process.env)?fotosCatalogoPlantilla(activas,plantilla,grupoFotosSolicitado):[];
        return {fotos,fotosCatalogo,importadas:activas.length};
      });
      if(resultado.fotos.length||resultado.fotosCatalogo?.length)await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'consultar_fotos_'+(paraGoles?'goles_':'plantilla_')+grupoFotosSolicitado,resource:COLECCION_FOTOS,resourceId:loteFotos(grupoFotosSolicitado)});
      return res.status(200).json({ok:true,...resultado});
    }
    if(req.method==='GET'&&req.query?.tipo==='mi-foto-verificada'){
      const user=await authorizeAttendance(req,auth);
      if(user.error||user.management)return res.status(403).json({error:'Consulta reservada al titular de la ficha.'});
      const id=cleanPartidoId(req.query.perfilId);
      if(!id)return res.status(400).json({error:'Ficha no válida.'});
      const foto=await db.runTransaction(async tx=>{
        const perfil=(await tx.get(db.collection('perfiles').doc(id))).data();
        if(!perfil||perfil.rol!=='Jugador'||perfil.authUid!==user.uid)return null;
        return fotoFichaVerificada(db,tx,id,user.uid,cleanPartidoId);
      });
      return res.status(200).json({ok:true,foto});
    }

    // Validación privada del identificador QR; no modifica fichas ni crea colecciones.
    if(req.method==='POST'&&req.body?.action==='validar-carnet'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Validación reservada a Directiva y entrenadores.'});
      const codigo=typeof req.body.codigo==='string'?req.body.codigo.trim():'';
      const m=/^ALTAMIRA:CARNET:v1:(ALT-(?:[A-F0-9]{6}-){3}[A-F0-9]{6}):(\d{4}\/\d{2})$/.exec(codigo);
      if(!m)return res.status(400).json({error:'Código de carnet incorrecto.'});
      const partes=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'numeric'}).formatToParts(new Date());
      const year=Number(partes.find(p=>p.type==='year').value)-(Number(partes.find(p=>p.type==='month').value)<7?1:0);
      const temporada=year+'/'+String(year+1).slice(-2);
      if(m[2]!==temporada)return res.status(200).json({ok:true,valido:false,motivo:'Temporada no vigente.'});
      const resultado=await db.runTransaction(async tx=>{
        const perfiles=await tx.get(db.collection('perfiles').where('rol','==','Jugador').limit(1001));
        if(perfiles.size>1000)return {indeterminado:true};
        const candidatos=perfiles.docs.filter(p=>{
          const uid=p.data().authUid;
          if(typeof uid!=='string'||!uid)return false;
          const numero='ALT-'+createHash('sha256').update('ALTAMIRA-CARNET-v1:'+uid).digest('hex').slice(0,24).toUpperCase().match(/.{1,6}/g).join('-');
          return numero===m[1];
        });
        if(candidatos.length!==1)return {valido:false};
        const perfil=candidatos[0],uid=perfil.data().authUid;
        const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(perfil.id))).data();
        const jugadorId=cleanPartidoId(inv?.jugadorId);
        if(!jugadorId||inv?.estado!=='activo')return {valido:false};
        const v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(jugadorId))).data();
        const j=(await tx.get(db.collection('plantilla').doc(jugadorId))).data();
        if(v?.estado!=='activo'||v.perfilId!==perfil.id||v.authUid!==uid||!j||/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(j.rol||''))||!Object.values(CATEGORIAS_RETOS).some(c=>categoriaConvocatoria(c)===categoriaConvocatoria(j.categoria)))return {valido:false};
        return {valido:true,temporada,nombre:String(j.nombre||'').slice(0,120),categoria:String(j.categoria||'').slice(0,60),dorsal:String(j.dorsal??'').slice(0,8)};
      });
      if(resultado.indeterminado)return res.status(503).json({error:'No se pudo completar la comprobación dentro del límite de consulta.'});
      return res.status(200).json({ok:true,...resultado});
    }


    // La confirmación de familiares permanece desactivada hasta verificar un Firebase aislado de pruebas.
    if (req.method === 'POST' && ['preparar-confirmacion-cuotas-familiar','aceptar-confirmacion-cuotas-familiar','preparar-confirmacion-deporte-familiar','aceptar-confirmacion-deporte-familiar'].includes(req.body?.action)) {
      const deportivo = req.body.action.endsWith('-deporte-familiar');
      const proyecto = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id;
      if (!entornoCuotasAislado(process.env,proyecto) ||
          (deportivo ? process.env.ALTAMIRA_AVISOS_FAMILIARES_HABILITADO : process.env.ALTAMIRA_CUOTAS_FAMILIARES_HABILITADO) !== 'true')
        return res.status(403).json({error:'Confirmación familiar no habilitada en este entorno.'});
      const preparar = req.body.action.startsWith('preparar-');
      const user = await authorizeAttendance(req,auth,preparar);
      if (user.error || (preparar ? !esGestionCompartida(user.management?.profileId) : Boolean(user.management)) || req.body.confirmacion !== true)
        return res.status(403).json({error:'Confirmación no autorizada.'});
      const resultado = preparar
        ? await prepararConfirmacionFamiliar(db,auth,{perfilId:req.body.perfilId,solicitudId:req.body.solicitudId,correo:req.body.correo,actorUid:user.uid,actorPerfil:user.management.profileId},FieldValue,deportivo)
        : await aceptarConfirmacionFamiliar(db,auth,{perfilId:req.body.perfilId,uid:user.uid,codigo:req.body.codigo},FieldValue,deportivo);
      return resultado.ok ? res.status(200).json(resultado) : res.status(409).json({error:'No se pudo confirmar. Comprueba los requisitos con Directiva.'});
    }

    if(req.method==='POST' && req.body?.action==='agradecer-cumpleanos'){
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token)return res.status(401).json({ok:false});
      const decoded=await auth.verifyIdToken(token,true);
      const id=String(req.body?.perfilId||'');
      if(!decoded.uid||decoded.email_verified!==true||!id||id.includes('/')||id.length>180)return res.status(403).json({ok:false});
      const ficha=(await db.collection('perfiles').doc(id).get()).data();
      if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return res.status(403).json({ok:false});
      const resultado=await agradecerCumpleanos(db,id,req.body?.dia);
      return res.status(resultado.ok?200:403).json(resultado);
    }
    if(req.method==='GET' && req.query?.tipo==='avisos-cumpleanos'){
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token)return res.status(401).json({ok:false});
      const decoded=await auth.verifyIdToken(token,true);
      const id=String(req.query?.perfilId||'');
      if(!decoded.uid||decoded.email_verified!==true||!id||id.includes('/')||id.length>180)return res.status(403).json({ok:false});
      const ficha=(await db.collection('perfiles').doc(id).get()).data();
      if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return res.status(403).json({ok:false});
      return res.status(200).json({ok:true,...await buzonEnviadosCumpleanos(db,id)});
    }
    if(req.method==='GET' && req.query?.tipo==='mis-cumpleanos'){
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token)return res.status(401).json({ok:false});
      const decoded=await auth.verifyIdToken(token,true);
      const id=String(req.query?.perfilId||'');
      if(!decoded.uid||decoded.email_verified!==true||!id||id.includes('/')||id.length>180)return res.status(403).json({ok:false});
      const ficha=(await db.collection('perfiles').doc(id).get()).data();
      if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return res.status(403).json({ok:false});
      const cursor=req.query?.cursor;
      if(cursor!==undefined&&(typeof cursor!=='string'||!/^[a-f0-9]{64}$/.test(cursor)))return res.status(400).json({ok:false});
      return res.status(200).json({ok:true,...await historialCumpleanos(db,id,cursor)});
    }
    if(req.method==='GET' && ['cumpleanos-visibles','calendario-cumpleanos','foto-calendario-cumpleanos'].includes(req.query?.tipo)){
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token)return res.status(401).json({ok:false});
      const decoded=await auth.verifyIdToken(token,true);
      const id=String(req.query?.perfilId||'');
      if(!decoded.uid||decoded.email_verified!==true||!id||id.includes('/')||id.length>180)return res.status(403).json({ok:false});
      const ficha=(await db.collection('perfiles').doc(id).get()).data();
      if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return res.status(403).json({ok:false});
      if(req.query?.tipo==='foto-calendario-cumpleanos')return res.status(200).json({ok:true,foto:await fotoCalendarioAutorizada(db,req.query?.destinatario)});
      if(req.query?.tipo==='calendario-cumpleanos')return res.status(200).json({ok:true,cumpleanos:await listarCalendarioCumpleanos(db),estadoPropio:await estadoCalendarioPropio(db, id, decoded.uid)});
      return res.status(200).json({ok:true,cumpleanos:await listarCumpleanosVisibles(db)});
    }
    if(req.method==='POST' && ['consentimiento-cumpleanos','consentimiento-calendario-cumpleanos','consentimiento-celebra-completo'].includes(req.body?.action)){
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token)return res.status(401).json({ok:false});
      const decoded=await auth.verifyIdToken(token,true);
      const id=String(req.body?.perfilId||'');
      if(!decoded.uid||decoded.email_verified!==true||!id||id.includes('/')||id.length>180||typeof req.body?.acepta!=='boolean')return res.status(403).json({ok:false});
      const ref=db.collection('perfiles').doc(id);
      const ok=await db.runTransaction(async tx=>{
        const ficha=(await tx.get(ref)).data();
        if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return false;
        const privado=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data();
        const fecha=privado?.fechaNacimiento;
        const hoy=fechaLocalAltamira();
        const adulto=privado?.authUid===decoded.uid&&/^\d{4}-\d{2}-\d{2}$/.test(fecha||'')&&Number(hoy.slice(0,4))-Number(fecha.slice(0,4))-(hoy.slice(5)<fecha.slice(5)?1:0)>=18;
        if(req.body.action==='consentimiento-celebra-completo'){
          if(req.body.acepta){
            const candidato={...ficha,consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true,...(adulto?{celebraContratoFamiliar:false,celebraContratoAdulto:false}:{})};
            const ahora=new Date();
            const permisoHoy=adulto?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r));
            const permisoCal=adulto?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r),true);
            if(!puedeCompartirCumpleanos(candidato,privado,ahora,permisoHoy)||!puedeCompartirCalendario(candidato,privado,ahora,permisoCal))return false;
          }
          tx.update(ref,{consentimientoCumpleanos:req.body.acepta,consentimientoCalendarioCumpleanos:req.body.acepta,...(req.body.acepta?{celebraContratoFamiliar:!adulto,celebraContratoAdulto:false}:{})});return true;
        }
        if(req.body.acepta&&!puedeCompartirCumpleanos({...ficha,consentimientoCumpleanos:true,...(adulto&&req.body.action==='consentimiento-cumpleanos'?{celebraContratoFamiliar:false,celebraContratoAdulto:false}:{})},privado,new Date(),adulto&&(req.body.action==='consentimiento-cumpleanos'||ficha.celebraContratoAdulto!==true)?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r))))return false;
        if(req.body.action==='consentimiento-calendario-cumpleanos'){
          if(req.body.acepta&&!puedeCompartirCalendario({...ficha,consentimientoCalendarioCumpleanos:true},privado,new Date(),adulto&&ficha.celebraContratoAdulto!==true?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r),true)))return false;
          tx.update(ref,{consentimientoCalendarioCumpleanos:req.body.acepta});
        }else tx.update(ref,{consentimientoCumpleanos:req.body.acepta,...(!adulto&&req.body.acepta?{celebraContratoFamiliar:true}:{}),...(adulto&&req.body.acepta&&(ficha.celebraContratoFamiliar===true||ficha.celebraContratoAdulto===true)?{celebraContratoFamiliar:false,celebraContratoAdulto:false,consentimientoCalendarioCumpleanos:false}:{}),...(!req.body.acepta?{consentimientoCalendarioCumpleanos:false}:{})});
        return true;
      });
      return res.status(ok?200:403).json({ok});
    }
    if(req.method==='POST' && req.body?.action==='felicitar-cumpleanos'){
      const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
      if(!token)return res.status(401).json({ok:false});
      const decoded=await auth.verifyIdToken(token,true);
      if(!decoded.uid||decoded.email_verified!==true)return res.status(403).json({ok:false});
      const emisor=String(req.body?.perfilId||'');
      if(!emisor||emisor.includes('/')||emisor.length>180)return res.status(400).json({ok:false});
      const ficha=(await db.collection('perfiles').doc(emisor).get()).data();
      if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return res.status(403).json({ok:false});
      const resultado=await guardarFelicitacionCompanero(db,{emisor,authUid:decoded.uid,destinatario:req.body?.destinatario,mensaje:req.body?.mensaje,reaccion:req.body?.reaccion});
      return res.status(resultado.ok?200:403).json(resultado);
    }
    // Recogida privada de fecha de nacimiento para el propio jugador autenticado.
    if ((req.method === 'GET' && String(req.query?.tipo || '') === 'fecha-nacimiento') ||
        (req.method === 'POST' && req.body?.action === 'guardar-fecha-nacimiento')) {
      const bearer = String(req.headers.authorization || '');
      const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!token) return res.status(401).json({ error: 'Inicia sesión para continuar.' });
      const decoded = await auth.verifyIdToken(token, true);
      if (decoded.email_verified !== true || !decoded.uid) return res.status(403).json({ error: 'Necesitas una cuenta verificada.' });
      const perfilId = String(req.method === 'GET' ? req.query?.perfilId || '' : req.body?.perfilId || '').trim();
      if (!perfilId || perfilId.includes('/') || perfilId.length > 180) return res.status(400).json({ error: 'Ficha de jugador no válida.' });
      const perfilRef = db.collection('perfiles').doc(perfilId);
      const perfilSnap = await perfilRef.get();
      const perfilData = perfilSnap.exists ? perfilSnap.data() : null;
      if (!perfilData || perfilData.authUid !== decoded.uid || perfilData.rol !== 'Jugador') return res.status(403).json({ error: 'No puedes modificar esta ficha.' });
      const fechaRef = db.collection('fechas_nacimiento_privadas').doc(perfilId);
      if (req.method === 'GET') {
        const fechaSnap = await fechaRef.get();
        await registrarAuditoriaSeguridad(db, { actorUid:decoded.uid, actorRole:'Jugador', action:'consultar_estado_fecha_nacimiento', resource:'fechas_nacimiento_privadas', resourceId:perfilId });
        const privada=fechaSnap.data();
        const completa=privada?.authUid===decoded.uid&&nacimientoValido(privada.fechaNacimiento);
        return res.status(200).json({ok:true,completa,cumpleanosHoy:completa&&esCumpleanosAltamira(privada.fechaNacimiento),edadActual:completa?edadNacimiento(privada.fechaNacimiento):null,edadCumpleanos:completa?edadEnCumpleanos(privada.fechaNacimiento):null,diaCumpleanosConsulta:fechaLocalAltamira()});
      }
      const fechaNacimiento = String(req.body?.fechaNacimiento || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)) return res.status(400).json({ error: 'Indica día, mes y año.' });
      const fecha = new Date(fechaNacimiento + 'T00:00:00.000Z');
      if (!Number.isFinite(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== fechaNacimiento || fecha > new Date()) return res.status(400).json({ error: 'La fecha de nacimiento no es válida.' });
      const hoyMadrid = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const edad = Number(hoyMadrid.slice(0,4))-Number(fechaNacimiento.slice(0,4))-(hoyMadrid.slice(5)<fechaNacimiento.slice(5)?1:0);
      if(edad<0||edad>120)return res.status(400).json({error:'La fecha de nacimiento no es válida.'});
      const resultadoFecha=await db.runTransaction(async tx=>{
        const ficha=(await tx.get(perfilRef)).data();
        if(ficha?.authUid!==decoded.uid||ficha?.rol!=='Jugador')return 'no_autorizado';
        const anterior=(await tx.get(fechaRef)).data();
        if(anterior?.authUid===decoded.uid&&anterior.fechaNacimiento===fechaNacimiento)return 'sin_cambios';
        if(req.body?.soloSiFalta===true&&anterior?.authUid===decoded.uid&&nacimientoValido(anterior.fechaNacimiento))return 'ya_registrada';
        if(anterior?.authUid===decoded.uid&&anterior.fechaNacimiento&&anterior.fechaVerificada===anterior.fechaNacimiento)return 'requiere_revision';
        tx.set(fechaRef,{fechaNacimiento,authUid:decoded.uid,fechaVerificada:null,verificadaEn:null,verificadaPor:null,actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
        return 'guardada';
      });
      if(resultadoFecha==='no_autorizado')return res.status(403).json({error:'Ficha no autorizada.'});
      if(resultadoFecha==='ya_registrada')return res.status(409).json({error:'Esta ficha ya tiene fecha registrada. Consulta de nuevo su estado; no se ha reemplazado.'});
      if(resultadoFecha==='requiere_revision')return res.status(409).json({error:'La fecha está verificada documentalmente. Solicita a Directiva su rectificación.'});
      if(resultadoFecha==='sin_cambios')return res.status(200).json({ok:true,guardada:true,sinCambios:true});
      await registrarAuditoriaSeguridad(db, { actorUid: decoded.uid, actorRole: 'Jugador', action: 'guardar_fecha_nacimiento', resource: 'fechas_nacimiento_privadas', resourceId: perfilId });
      return res.status(200).json({ ok: true, guardada: true });
    }

    // Consulta individual de contacto familiar por Directiva, sin listado masivo.
    if (req.method === 'GET' && req.query?.tipo === 'contacto-tutor-directiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({ error: 'Solo Directiva.' });
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({ error: 'Actualiza primero tu contraseña individual.' });
      const id = String(req.query?.perfilId || '');
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id, 'utf8') > 1500) return res.status(400).json({ error: 'Ficha no válida.' });
      const ficha = (await db.collection('perfiles').doc(id).get()).data();
      if (!ficha || ficha.rol !== 'Jugador') return res.status(404).json({ error: 'Ficha no disponible.' });
      const d = (await db.collection('contactos_tutores_privados').doc(id).get()).data();
      await registrarAuditoriaSeguridad(db, { actorUid: user.uid, actorProfileId: user.management.profileId, actorRole: user.management.rol, action: 'consultar_contacto_tutor', resource: 'contactos_tutores_privados', resourceId: id });
      return res.status(200).json({ ok: true, contacto: d ? { nombre: d.nombre, telefono: d.telefono, relacion: d.relacion, verificado: d.verificado === true } : null });
    }

    // Revisión documental de tutor, sin conceder acceso a cuentas ni almacenar documentos.
    if (req.method === 'POST' && req.body?.action === 'revisar-tutor-directiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva.'});
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({error:'Actualiza primero tu contraseña individual.'});
      const id = String(req.body?.perfilId || '');
      const decision = req.body?.decision;
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id,'utf8')>1500 || !['verificar','revocar'].includes(decision) || req.body?.confirmacion !== true) return res.status(400).json({error:'Revisión no válida.'});
      const ref = db.collection('contactos_tutores_privados').doc(id);
      const ok = await db.runTransaction(async tx=>{
        const p = await tx.get(db.collection('perfiles').doc(id));
        const c = await tx.get(ref);
        const d = c.data();
        if (p.data()?.rol !== 'Jugador' || !d || d.nombre !== req.body?.nombre || d.telefono !== req.body?.telefono || d.relacion !== req.body?.relacion) return false;
        tx.update(ref,{verificado:decision==='verificar',revisadoEn:FieldValue.serverTimestamp(),revisadoPor:user.management.profileId});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:decision==='verificar'?'verificar_tutor':'revocar_verificacion_tutor',resource:'contactos_tutores_privados',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'El contacto ha cambiado o no está disponible. Vuelve a consultarlo.'});
      return res.status(200).json({ok:true,verificado:decision==='verificar'});
    }

    // Consulta y revisión individual de familiares adicionales por Directiva.
    if ((req.method === 'GET' && req.query?.tipo === 'familiares-adicionales-directiva') ||
        (req.method === 'POST' && req.body?.action === 'revisar-familiar-adicional')) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva.'});
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({error:'Actualiza primero tu contraseña individual.'});
      const id = String((req.method==='GET'?req.query?.perfilId:req.body?.perfilId)||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500)return res.status(400).json({error:'Ficha no válida.'});
      const perfilRef=db.collection('perfiles').doc(id), ref=db.collection('contactos_familiares_adicionales').doc(id);
      if(req.method==='GET'){
        if((await perfilRef.get()).data()?.rol!=='Jugador')return res.status(404).json({error:'Ficha no disponible.'});
        const d=(await ref.get()).data();
        await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'consultar_familiares_adicionales',resource:'contactos_familiares_adicionales',resourceId:id});
        return res.status(200).json({ok:true,contactos:(Array.isArray(d?.contactos)?d.contactos:[]).map(c=>({id:c.id,nombre:c.nombre,telefono:c.telefono,relacion:c.relacion,verificado:c.verificado===true}))});
      }
      const {contactoId,decision,confirmacion,nombre,telefono,relacion}=req.body||{};
      if(typeof contactoId!=='string'||!/^[a-f0-9]{64}$/.test(contactoId)||!['verificar','revocar'].includes(decision)||confirmacion!==true)return res.status(400).json({error:'Revisión no válida.'});
      const ok=await db.runTransaction(async tx=>{
        const p=await tx.get(perfilRef), d=await tx.get(ref);
        const contactos=d.data()?.contactos;
        if(p.data()?.rol!=='Jugador'||!Array.isArray(contactos))return false;
        const c=contactos.find(x=>x.id===contactoId);
        if(!c||c.nombre!==nombre||c.telefono!==telefono||c.relacion!==relacion)return false;
        tx.update(ref,{contactos:contactos.map(x=>x.id===contactoId?{...x,verificado:decision==='verificar',revisadoEn:new Date().toISOString(),revisadoPor:user.management.profileId}:x)});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:decision==='verificar'?'verificar_familiar_adicional':'revocar_familiar_adicional',resource:'contactos_familiares_adicionales',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Contacto cambiado o no disponible. Vuelve a consultar.'});
      return res.status(200).json({ok:true,verificado:decision==='verificar'});
    }

    // Edición de un contacto adicional por su titular, con pérdida de verificación.
    if(req.method==='POST' && req.body?.action==='editar-contacto-adicional'){
      const user=await authorizeAttendance(req,auth,false);
      if(user.error||user.management)return res.status(403).json({error:'Solo el titular de la ficha.'});
      const id=String(req.body?.perfilId||''), contactoId=String(req.body?.contactoId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^[a-f0-9]{64}$/.test(contactoId))return res.status(400).json({error:'Ficha o contacto no válido.'});
      const nombre=String(req.body?.nombre||'').trim(),telefono=String(req.body?.telefono||'').trim(),relacion=String(req.body?.relacion||'');
      const numero=telefono.replace(/[^0-9]/g,'');
      if(nombre.length<2||nombre.length>120||!/^[+0-9 ()-]{7,25}$/.test(telefono)||numero.length<7||!['madre','padre','tutor_legal','otro_familiar'].includes(relacion)||req.body?.autorizacionContacto!==true)return res.status(400).json({error:'Comprueba los datos y la autorización.'});
      const nuevoId=createHash('sha256').update(numero).digest('hex');
      const ref=db.collection('contactos_familiares_adicionales').doc(id);
      const ok=await db.runTransaction(async tx=>{
        const p=await tx.get(db.collection('perfiles').doc(id)),d=await tx.get(ref),principal=await tx.get(db.collection('contactos_tutores_privados').doc(id));
        if(p.data()?.authUid!==user.uid||p.data()?.rol!=='Jugador')return false;
        const contactos=d.data()?.contactos;
        if(!Array.isArray(contactos))return false;
        const anterior=contactos.find(c=>c.id===contactoId);
        if(!anterior||anterior.nombre!==req.body?.nombreAnterior||anterior.telefono!==req.body?.telefonoAnterior||anterior.relacion!==req.body?.relacionAnterior||contactos.some(c=>c.id!==contactoId&&c.id===nuevoId)||String(principal.data()?.telefono||'').replace(/[^0-9]/g,'')===numero)return false;
        tx.update(ref,{contactos:contactos.map(c=>c.id===contactoId?{...c,id:nuevoId,nombre,telefono,relacion,verificado:false,revisadoEn:null,revisadoPor:null}:c),actualizadoEn:FieldValue.serverTimestamp()});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorRole:'Jugador',action:'editar_contacto_adicional',resource:'contactos_familiares_adicionales',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Contacto cambiado, duplicado o no autorizado. Vuelve a consultar.'});
      return res.status(200).json({ok:true,verificado:false});
    }

    // Retirada reversible: conserva el contacto en archivo privado y anula su verificación.
    if(req.method==='POST' && req.body?.action==='retirar-contacto-adicional'){
      const user=await authorizeAttendance(req,auth,false);
      if(user.error||user.management)return res.status(403).json({error:'Solo el titular de la ficha.'});
      const id=String(req.body?.perfilId||''),contactoId=String(req.body?.contactoId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^[a-f0-9]{64}$/.test(contactoId)||req.body?.confirmacion!==true)return res.status(400).json({error:'Confirma la retirada.'});
      const ref=db.collection('contactos_familiares_adicionales').doc(id);
      const archivo=ref.collection('retirados').doc();
      const ok=await db.runTransaction(async tx=>{
        const p=await tx.get(db.collection('perfiles').doc(id)),d=await tx.get(ref);
        if(p.data()?.authUid!==user.uid||p.data()?.rol!=='Jugador')return false;
        const contactos=d.data()?.contactos;
        if(!Array.isArray(contactos))return false;
        const c=contactos.find(x=>x.id===contactoId);
        if(!c||c.nombre!==req.body?.nombre||c.telefono!==req.body?.telefono||c.relacion!==req.body?.relacion)return false;
        tx.create(archivo,{contacto:{...c,verificado:false,revisadoEn:null,revisadoPor:null},retiradoEn:FieldValue.serverTimestamp(),retiradoPor:user.uid});
        tx.update(ref,{contactos:contactos.filter(x=>x.id!==contactoId),actualizadoEn:FieldValue.serverTimestamp()});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorRole:'Jugador',action:'retirar_contacto_adicional',resource:'contactos_familiares_adicionales',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Contacto cambiado o no autorizado. Vuelve a consultar.'});
      return res.status(200).json({ok:true});
    }

    // Papelera privada: recuperación individual sin sobrescribir contactos activos.
    if((req.method==='GET' && req.query?.tipo==='mis-familiares-retirados')||(req.method==='POST' && req.body?.action==='recuperar-familiar-retirado')){
      const user=await authorizeAttendance(req,auth,false);
      if(user.error||user.management)return res.status(403).json({error:'Solo el titular de la ficha.'});
      const id=String((req.method==='GET'?req.query?.perfilId:req.body?.perfilId)||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500)return res.status(400).json({error:'Ficha no válida.'});
      const perfilRef=db.collection('perfiles').doc(id),ref=db.collection('contactos_familiares_adicionales').doc(id);
      const fichaRetirados=(await perfilRef.get()).data();
      if(fichaRetirados?.authUid!==user.uid||fichaRetirados?.rol!=='Jugador')return res.status(403).json({error:'Ficha no autorizada.'});
      if(req.method==='GET'){
        const snap=await ref.collection('retirados').orderBy('retiradoEn','desc').limit(100).get();
        return res.status(200).json({ok:true,contactos:snap.docs.filter(d=>!d.data().recuperadoEn).map(d=>{const c=d.data().contacto||{};return {id:d.id,nombre:c.nombre,telefono:c.telefono,relacion:c.relacion};}),limite:100});
      }
      const archivoId=String(req.body?.archivoId||'');
      if(!/^[A-Za-z0-9]{20}$/.test(archivoId)||req.body?.confirmacion!==true||req.body?.autorizacionContacto!==true)return res.status(400).json({error:'Confirma la recuperación y autorización de contacto.'});
      const archivo=ref.collection('retirados').doc(archivoId);
      const ok=await db.runTransaction(async tx=>{
        const p=await tx.get(perfilRef),d=await tx.get(ref),a=await tx.get(archivo),principal=await tx.get(db.collection('contactos_tutores_privados').doc(id));
        if(p.data()?.authUid!==user.uid||p.data()?.rol!=='Jugador')return false;
        const c=a.data()?.contacto, contactos=Array.isArray(d.data()?.contactos)?d.data().contactos:[];
        if(!c||a.data()?.recuperadoEn||contactos.length>=4||typeof c.telefono!=='string'||typeof c.nombre!=='string'||!['madre','padre','tutor_legal','otro_familiar'].includes(c.relacion))return false;
        const numero=c.telefono.replace(/[^0-9]/g,'');
        if(numero.length<7||contactos.some(x=>String(x.telefono||'').replace(/[^0-9]/g,'')===numero)||String(principal.data()?.telefono||'').replace(/[^0-9]/g,'')===numero)return false;
        tx.set(ref,{contactos:[...contactos,{id:createHash('sha256').update(numero).digest('hex'),nombre:c.nombre,telefono:c.telefono,relacion:c.relacion,verificado:false}],actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
        tx.update(archivo,{recuperadoEn:FieldValue.serverTimestamp(),recuperadoPor:user.uid});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorRole:'Jugador',action:'recuperar_familiar_retirado',resource:'contactos_familiares_adicionales',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Contacto no disponible, duplicado o límite alcanzado.'});
      return res.status(200).json({ok:true,verificado:false});
    }

    // Registro de comprobación documental, sin almacenar documentos de identidad.
    if(req.method==='POST' && req.body?.action==='comprobar-edad-directiva'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const cred=(await db.collection('gestion_seguridad').doc('perfiles').get()).data();
      if(cred?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza la contraseña.'});
      const id=String(req.body?.perfilId||''),fecha=String(req.body?.fechaComprobada||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||req.body?.confirmacion!==true)return res.status(400).json({error:'Confirma la comprobación documental.'});
      const ref=db.collection('fechas_nacimiento_privadas').doc(id);
      const ok=await db.runTransaction(async tx=>{
        const p=(await tx.get(db.collection('perfiles').doc(id))).data(),d=(await tx.get(ref)).data();
        if(p?.rol!=='Jugador'||!p.authUid||d?.authUid!==p.authUid||d.fechaNacimiento!==fecha)return false;
        tx.update(ref,{fechaVerificada:fecha,verificadaEn:FieldValue.serverTimestamp(),verificadaPor:user.management.profileId});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'comprobar_edad_documental',resource:'fechas_nacimiento_privadas',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'La fecha no coincide con la ficha privada.'});
      return res.status(200).json({ok:true});
    }

    // Clasificación de edad declarada, sin devolver fecha de nacimiento.
    if(req.method==='GET' && req.query?.tipo==='mi-estado-edad'){
      const user=await authorizeAttendance(req,auth,false);
      if(user.error||user.management)return res.status(403).json({error:'Solo el titular de la ficha.'});
      const id=String(req.query?.perfilId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500)return res.status(400).json({error:'Ficha no válida.'});
      const p=(await db.collection('perfiles').doc(id).get()).data();
      if(!user.uid||p?.authUid!==user.uid||p?.rol!=='Jugador')return res.status(403).json({error:'Ficha no autorizada.'});
      const d=(await db.collection('fechas_nacimiento_privadas').doc(id).get()).data();
      const f=String(d?.fechaNacimiento||'');
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      let estado='sin_confirmar';
      if(d?.authUid===user.uid&&/^\d{4}-\d{2}-\d{2}$/.test(f)){
        const fecha=new Date(f+'T00:00:00Z');
        if(Number.isFinite(fecha.getTime())&&fecha.toISOString().slice(0,10)===f&&f<=hoy){
          const edad=Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0);
          if(edad>=0&&edad<=120)estado=edad>=18?'adulto_declarado':'menor_declarado';
        }
      }

      return res.status(200).json({ok:true,estado,edadVerificadaDocumentalmente:estado!=='sin_confirmar'&&d?.fechaVerificada===f,proteccionReforzada:estado!=='adulto_declarado'||d?.fechaVerificada!==f,accesoFamiliarHabilitado:false});
    }

    // Constancia de revisión de representación legal: no habilita acceso ni sustituye el documento.
    if(req.method==='POST' && req.body?.action==='registrar-revision-representacion'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const cred=(await db.collection('gestion_seguridad').doc('perfiles').get()).data();
      if(cred?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza la contraseña.'});
      const id=String(req.body?.perfilId||''),contactoId=String(req.body?.contactoId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!(contactoId==='principal'||/^[a-f0-9]{64}$/.test(contactoId))||req.body?.confirmacion!==true)return res.status(400).json({error:'Confirma la revisión documental.'});
      const ref=db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').doc();
      const ok=await db.runTransaction(async tx=>{
        const p=(await tx.get(db.collection('perfiles').doc(id))).data();
        const d=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data();
        const principal=(await tx.get(db.collection('contactos_tutores_privados').doc(id))).data();
        const adicionales=(await tx.get(db.collection('contactos_familiares_adicionales').doc(id))).data();
        const c=contactoId==='principal'?principal:(Array.isArray(adicionales?.contactos)?adicionales.contactos.find(x=>x.id===contactoId):null);
        if(p?.rol!=='Jugador'||!p.authUid||d?.authUid!==p.authUid||!d.fechaNacimiento||d.fechaVerificada!==d.fechaNacimiento||!c?.verificado||!['madre','padre','tutor_legal'].includes(c.relacion)||c.nombre!==req.body?.nombre||c.telefono!==req.body?.telefono||c.relacion!==req.body?.relacion)return false;
        tx.create(ref,{contactoId,huellaContacto:createHash('sha256').update(JSON.stringify([c.nombre,c.telefono,c.relacion])).digest('hex'),estado:'revision_documental_registrada',accesoConcedido:false,revisadoPor:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'registrar_revision_representacion',resource:'revisiones_representacion_privadas',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Comprueba la edad y el contacto familiar verificado.'});
      return res.status(200).json({ok:true,accesoConcedido:false});
    }

    // Consulta individual de revisiones para preparar solicitudes, sin exponer huellas privadas.
    if(req.method==='GET' && req.query?.tipo==='revisiones-representacion-directiva'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const cred=(await db.collection('gestion_seguridad').doc('perfiles').get()).data();
      if(cred?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza la contraseña.'});
      const id=String(req.query?.perfilId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500)return res.status(400).json({error:'Ficha no válida.'});
      const p=(await db.collection('perfiles').doc(id).get()).data();
      if(p?.rol!=='Jugador'||!p.authUid)return res.status(404).json({error:'Ficha no disponible.'});
      const principal=(await db.collection('contactos_tutores_privados').doc(id).get()).data();
      const adicionales=(await db.collection('contactos_familiares_adicionales').doc(id).get()).data()?.contactos;
      const snap=await db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').orderBy('creadoEn','desc').limit(50).get();
      const revisiones=[];
      for(const doc of snap.docs){
        const rev=doc.data();
        const c=rev.contactoId==='principal'?principal:(Array.isArray(adicionales)?adicionales.find(x=>x.id===rev.contactoId):null);
        if(rev.estado!=='revision_documental_registrada'||!c?.verificado||createHash('sha256').update(JSON.stringify([c.nombre,c.telefono,c.relacion])).digest('hex')!==rev.huellaContacto)continue;
        revisiones.push({id:doc.id,nombre:c.nombre,relacion:c.relacion,fecha:rev.creadoEn?.toDate?.().toISOString()||null});
      }
      await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'consultar_revisiones_representacion',resource:'revisiones_representacion_privadas',resourceId:id});

      return res.status(200).json({ok:true,revisiones,limite:50});
    }

    // Consulta a demanda del consentimiento de una temporada, sin exponer datos del representante.
    if(req.method==='GET' && req.query?.tipo==='consentimiento-mentoria-directiva'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const q=req.query,id=String(q.perfilId||''),sid=String(q.solicitudId||''),temporada=String(q.temporada||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^[a-f0-9]{64}$/.test(sid)||!temporadaValidaReto(temporada))return res.status(400).json({error:'Consulta no válida.'});
      const ref=db.collection('autorizaciones_familiares_privadas').doc(id).collection('solicitudes').doc(sid);
      const solicitud=(await ref.get()).data();
      if(solicitud?.finalidad!=='mentoria_deportiva')return res.status(404).json({error:'Solicitud de mentoría no disponible.'});
      const c=(await ref.collection('consentimientos_mentoria').doc(temporada.replace('/','-')).get()).data();
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const estado=!c?'sin_registro':c.estado==='revocado'||solicitud.estado==='revocada'?'revocado':c.estado!=='vigente'||solicitud.estado!=='aprobada_sin_acceso'?'no_disponible':!fechaReto(c.fechaCaducidad)||c.fechaCaducidad<hoy?'caducado':'registrado';
      return res.status(200).json({ok:true,estado,fechaCaducidad:c?.fechaCaducidad||'',participacionHabilitada:false});
    }

    // Registro documental privado de mentoría. No habilita participación ni acceso.
    if((req.method==='GET'&&req.query?.tipo==='contratos-celebra-directiva')||(req.method==='POST'&&req.body?.action==='confirmar-contratos-celebra')){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||user.management?.profileId!=='directiva')return res.status(403).json({ok:false});
      // Cache-Control privado ya establecido por protegerRespuestaApi al entrar.
      if(req.method==='GET'){
        const resultado=await auditarContratosCelebra(db,user.management);
        return resultado===null?res.status(409).json({ok:false}):res.status(200).json({ok:true,...resultado});
      }
      const ok=await registrarContratosCelebra(db,{gestion:user.management,seleccion:req.body?.seleccion,confirmacion:req.body?.confirmacion,fechaCaducidad:req.body?.fechaCaducidad});
      return res.status(ok?200:409).json({ok});
    }
    if(req.method==='POST' && ['registrar-autorizacion-cumpleanos','revocar-autorizacion-cumpleanos'].includes(req.body?.action)){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||user.management?.profileId!=='directiva')return res.status(403).json({ok:false});
      const q=req.body;
      const ok=await registrarAutorizacionCumpleanos(db,{id:String(q.perfilId||''),revisionId:q.revisionId,fechaConsentimiento:q.fechaConsentimiento,fechaCaducidad:q.fechaCaducidad,confirmacion:q.confirmacion,evidenciaVerificada:q.evidenciaVerificada,revocar:q.action==='revocar-autorizacion-cumpleanos',gestion:user.management,calendario:req.body?.calendario===true});
      return res.status(ok?200:409).json({ok});
    }
    if(req.method==='POST' && ['registrar-consentimiento-mentoria','revocar-consentimiento-mentoria'].includes(req.body?.action)){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const q=req.body, id=String(q.perfilId||''), sid=String(q.solicitudId||''), temporada=String(q.temporada||'');
      const revocar=q.action==='revocar-consentimiento-mentoria';
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^[a-f0-9]{64}$/.test(sid)||!temporadaValidaReto(temporada)||q.confirmacion!==true)return res.status(400).json({error:'Solicitud no válida.'});
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const refSolicitud=db.collection('autorizaciones_familiares_privadas').doc(id).collection('solicitudes').doc(sid);
      const ref=refSolicitud.collection('consentimientos_mentoria').doc(temporada.replace('/','-'));
      const ok=await db.runTransaction(async tx=>{
        const cred=(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()?.credenciales?.[user.management.profileId];
        if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(user.management.sessionVersion||0))return false;
        const previo=await tx.get(ref);
        if(revocar){
          if(!previo.exists||previo.data()?.estado!=='vigente')return false;
          tx.update(ref,{estado:'revocado',revocadoEn:FieldValue.serverTimestamp(),revocadoPor:user.management.profileId});
        }else{
          if(previo.exists||temporadaReto(hoy)!==temporada||q.evidenciaVerificada!==true||q.participacionVoluntaria!==true)return false;
          const p=(await tx.get(db.collection('perfiles').doc(id))).data(), d=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data(), solicitud=(await tx.get(refSolicitud)).data();
          if(!p||!d||d.authUid!==p.authUid||!fechaReto(d.fechaNacimiento)||d.fechaVerificada!==d.fechaNacimiento||!solicitud||!/^[A-Za-z0-9]{20}$/.test(String(solicitud.revisionId||'')))return false;
          const revision=(await tx.get(db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').doc(solicitud.revisionId))).data();
          if(!revision)return false;
          const contacto=revision.contactoId==='principal'?(await tx.get(db.collection('contactos_tutores_privados').doc(id))).data():(await tx.get(db.collection('contactos_familiares_adicionales').doc(id))).data()?.contactos?.find(x=>x.id===revision.contactoId);
          if(!contacto?.verificado||!['madre','padre','tutor_legal'].includes(contacto.relacion))return false;
          const huellaContactoActual=createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex');
          const fechaConsentimiento=String(q.fechaConsentimiento||''),fechaCaducidad=String(q.fechaCaducidad||'');
          if(temporadaReto(fechaConsentimiento)!==temporada||temporadaReto(fechaCaducidad)!==temporada)return false;
          const consentimiento={authUid:p.authUid,estado:'vigente',finalidad:'mentoria_deportiva',versionProtocolo:'1',temporada,solicitudId:sid,revisionId:solicitud.revisionId,huellaContacto:huellaContactoActual,evidenciaVerificada:true,participacionVoluntaria:true,fechaConsentimiento,fechaCaducidad};
          if(!consentimientoMentoriaVigente({consentimiento,solicitud:{...solicitud,id:sid},revision:{...revision,id:solicitud.revisionId},perfil:p,huellaContactoActual,temporada,hoy}))return false;
          tx.create(ref,{...consentimiento,registradoPor:user.management.profileId,registradoEn:FieldValue.serverTimestamp(),accesoConcedido:false});
        }
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:revocar?'revocar_consentimiento_mentoria':'registrar_consentimiento_mentoria',resource:'consentimientos_mentoria',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      return ok?res.status(200).json({ok:true,estado:revocar?'revocado':'vigente',accesoConcedido:false,participacionHabilitada:false}):res.status(409).json({error:'No se pudo registrar la decisión: comprueba la evidencia, vigencia y revisión familiar.'});
    }

    // Consulta privada de solicitudes existentes, sin conceder acceso.
    if(req.method==='GET' && req.query?.tipo==='solicitudes-familiares-directiva'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const cred=(await db.collection('gestion_seguridad').doc('perfiles').get()).data();
      if(cred?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza la contraseña.'});
      const id=String(req.query?.perfilId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500)return res.status(400).json({error:'Ficha no válida.'});
      const p=(await db.collection('perfiles').doc(id).get()).data();
      if(p?.rol!=='Jugador'||!p.authUid)return res.status(404).json({error:'Ficha no disponible.'});
      const snap=await db.collection('autorizaciones_familiares_privadas').doc(id).collection('solicitudes').limit(101).get();
      if(snap.size>100)return res.status(409).json({error:'Demasiadas solicitudes; se requiere paginación.'});
      const solicitudes=snap.docs.map(doc=>{const d=doc.data();return {id:doc.id,finalidad:d.finalidad,estado:d.estado,accesoConcedido:false};});
      await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'consultar_solicitudes_familiares',resource:'autorizaciones_familiares_privadas',resourceId:id});

      return res.status(200).json({ok:true,solicitudes});
    }

    // Resolución administrativa de solicitudes; no habilita acceso hasta disponer de identidad familiar autenticada.
    if(req.method==='POST' && req.body?.action==='resolver-solicitud-familiar'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const cred=(await db.collection('gestion_seguridad').doc('perfiles').get()).data();
      if(cred?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza la contraseña.'});
      const id=String(req.body?.perfilId||''),sid=String(req.body?.solicitudId||''),decision=String(req.body?.decision||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^[a-f0-9]{64}$/.test(sid)||!['aprobar','denegar','revocar'].includes(decision)||req.body?.confirmacion!==true)return res.status(400).json({error:'Resolución no válida.'});
      const ref=db.collection('autorizaciones_familiares_privadas').doc(id).collection('solicitudes').doc(sid);
      const estado=({aprobar:'aprobada_sin_acceso',denegar:'denegada',revocar:'revocada'})[decision];
      const ok=await db.runTransaction(async tx=>{
        const p=(await tx.get(db.collection('perfiles').doc(id))).data(),s=(await tx.get(ref)).data();
        if(p?.rol!=='Jugador'||!p.authUid||!s||!(decision==='revocar'?['pendiente_revision','aprobada_sin_acceso'].includes(s.estado):s.estado==='pendiente_revision'))return false;
        if(decision==='aprobar'){
          if(!['asistencia','comunicaciones_deportivas','desplazamientos','derechos_imagen','torneos_amistosos','comunicaciones_economicas','mentoria_deportiva'].includes(s.finalidad)||!/^[A-Za-z0-9]{20}$/.test(String(s.revisionId||'')))return false;
          const rev=(await tx.get(db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').doc(s.revisionId))).data();
          const d=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data();
          if(!rev||rev.estado!=='revision_documental_registrada'||rev.contactoId!==s.contactoId||d?.authUid!==p.authUid||!d.fechaNacimiento||d.fechaVerificada!==d.fechaNacimiento)return false;
          const c=rev.contactoId==='principal'?(await tx.get(db.collection('contactos_tutores_privados').doc(id))).data():(await tx.get(db.collection('contactos_familiares_adicionales').doc(id))).data()?.contactos?.find(x=>x.id===rev.contactoId);
          if(c?.verificado!==true||createHash('sha256').update(JSON.stringify([c.nombre,c.telefono,c.relacion])).digest('hex')!==rev.huellaContacto)return false;
        }
        tx.update(ref,{estado,accesoConcedido:false,resueltoPor:user.management.profileId,resueltoEn:FieldValue.serverTimestamp()});
        tx.create(ref.collection('historial').doc(),{estadoAnterior:s.estado,estado,actorProfileId:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'resolver_solicitud_familiar_'+decision,resource:'autorizaciones_familiares_privadas',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Solicitud no disponible o comprobaciones desactualizadas.'});
      return res.status(200).json({ok:true,estado,accesoConcedido:false});
    }

    // Solicitud de autorización específica: pendiente de revisión, nunca concede acceso.
    if(req.method==='POST' && req.body?.action==='registrar-solicitud-autorizacion-familiar'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const cred=(await db.collection('gestion_seguridad').doc('perfiles').get()).data();
      if(cred?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza la contraseña.'});
      const id=String(req.body?.perfilId||''),revisionId=String(req.body?.revisionId||''),finalidad=String(req.body?.finalidad||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||!/^[A-Za-z0-9]{20}$/.test(revisionId)||!['asistencia','comunicaciones_deportivas','desplazamientos','derechos_imagen','torneos_amistosos','comunicaciones_economicas','mentoria_deportiva'].includes(finalidad)||req.body?.confirmacion!==true)return res.status(400).json({error:'Solicitud no válida.'});
      const revisionRef=db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').doc(revisionId);
      const ref=db.collection('autorizaciones_familiares_privadas').doc(id).collection('solicitudes').doc(createHash('sha256').update(revisionId+':'+finalidad).digest('hex'));
      const ok=await db.runTransaction(async tx=>{
        const p=(await tx.get(db.collection('perfiles').doc(id))).data(),rev=(await tx.get(revisionRef)).data(),existente=await tx.get(ref);
        if(p?.rol!=='Jugador'||!p.authUid||rev?.estado!=='revision_documental_registrada'||existente.exists)return false;
        const c=rev.contactoId==='principal'?(await tx.get(db.collection('contactos_tutores_privados').doc(id))).data():(await tx.get(db.collection('contactos_familiares_adicionales').doc(id))).data()?.contactos?.find(x=>x.id===rev.contactoId);
        if(c?.verificado!==true||createHash('sha256').update(JSON.stringify([c.nombre,c.telefono,c.relacion])).digest('hex')!==rev.huellaContacto)return false;
        tx.create(ref,{revisionId,contactoId:rev.contactoId,finalidad,estado:'pendiente_revision',accesoConcedido:false,creadoPor:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'solicitar_autorizacion_familiar',resource:'autorizaciones_familiares_privadas',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Revisión no disponible, contacto modificado o solicitud existente.'});
      return res.status(200).json({ok:true,estado:'pendiente_revision',accesoConcedido:false});
    }

    // Estado de permisos familiares: la verificación de contacto nunca concede acceso.
    if(req.method==='GET' && req.query?.tipo==='mis-permisos-familiares'){
      const user=await authorizeAttendance(req,auth,false);
      if(user.error||user.management)return res.status(403).json({error:'Solo el titular de la ficha.'});
      const id=String(req.query?.perfilId||'');
      if(!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500)return res.status(400).json({error:'Ficha no válida.'});
      const p=(await db.collection('perfiles').doc(id).get()).data();
      if(!user.uid||p?.authUid!==user.uid||p?.rol!=='Jugador')return res.status(403).json({error:'Ficha no autorizada.'});

      return res.status(200).json({ok:true,accesoFamiliarHabilitado:false,verificacionEquivaleAutorizacion:false,permisos:{fichaPrivada:false,asistencia:false,documentacion:false,datosPersonales:false},requiereRevisionDirectiva:true});
    }

    // Contactos adicionales: independientes del contacto principal y sin permisos de acceso.
    if ((req.method === 'GET' && req.query?.tipo === 'mis-contactos-adicionales') ||
        (req.method === 'POST' && req.body?.action === 'anadir-contacto-adicional')) {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({error:'Solo el titular de la ficha.'});
      const id = String((req.method === 'GET' ? req.query?.perfilId : req.body?.perfilId)||'');
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id,'utf8')>1500) return res.status(400).json({error:'Ficha no válida.'});
      const perfilRef = db.collection('perfiles').doc(id);
      const ficha = (await perfilRef.get()).data();
      if (!ficha || ficha.authUid !== user.uid || ficha.rol !== 'Jugador') return res.status(403).json({error:'Ficha no autorizada.'});
      const ref = db.collection('contactos_familiares_adicionales').doc(id);
      if(req.method === 'GET'){
        const d=(await ref.get()).data();
        return res.status(200).json({ok:true,contactos:(Array.isArray(d?.contactos)?d.contactos:[]).map(c=>({id:c.id,nombre:c.nombre,telefono:c.telefono,relacion:c.relacion,verificado:c.verificado===true}))});
      }
      const nombre=String(req.body?.nombre||'').trim(), telefono=String(req.body?.telefono||'').trim(), relacion=String(req.body?.relacion||'');
      const numero=telefono.replace(/[^0-9]/g,'');
      if(nombre.length<2||nombre.length>120||!/^[+0-9 ()-]{7,25}$/.test(telefono)||numero.length<7||!['madre','padre','tutor_legal','otro_familiar'].includes(relacion)||req.body?.autorizacionContacto!==true)return res.status(400).json({error:'Comprueba los datos y la autorización de contacto.'});
      const contactoId=createHash('sha256').update(numero).digest('hex');
      const ok=await db.runTransaction(async tx=>{
        const p=await tx.get(perfilRef), d=await tx.get(ref), principal=await tx.get(db.collection('contactos_tutores_privados').doc(id));
        if(p.data()?.authUid!==user.uid||p.data()?.rol!=='Jugador')return false;
        const contactos=Array.isArray(d.data()?.contactos)?d.data().contactos:[];
        if(contactos.length>=4||contactos.some(c=>c.id===contactoId)||String(principal.data()?.telefono||'').replace(/[^0-9]/g,'')===numero)return false;
        tx.set(ref,{contactos:[...contactos,{id:contactoId,nombre,telefono,relacion,verificado:false}],actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorRole:'Jugador',action:'anadir_contacto_adicional',resource:'contactos_familiares_adicionales',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'Contacto duplicado, límite alcanzado o ficha no autorizada.'});
      return res.status(200).json({ok:true});
    }

    // Contacto de tutor declarado por el titular. No concede permisos de acceso al tutor.
    if ((req.method === 'GET' && req.query?.tipo === 'mi-contacto-tutor') ||
        (req.method === 'POST' && req.body?.action === 'guardar-contacto-tutor')) {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({ error: 'Solo el titular de la ficha.' });
      const id = String((req.method === 'GET' ? req.query?.perfilId : req.body?.perfilId) || '');
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id, 'utf8') > 1500) return res.status(400).json({ error: 'Ficha no válida.' });
      const ficha = (await db.collection('perfiles').doc(id).get()).data();
      if (!ficha || ficha.authUid !== user.uid || ficha.rol !== 'Jugador') return res.status(403).json({ error: 'Ficha no autorizada.' });
      const ref = db.collection('contactos_tutores_privados').doc(id);
      if (req.method === 'GET') {
        const d = (await ref.get()).data();
        return res.status(200).json({ ok: true, contacto: d ? { nombre: d.nombre, telefono: d.telefono, relacion: d.relacion, verificado: d.verificado === true } : null });
      }
      const nombre = String(req.body?.nombre || '').trim();
      const telefono = String(req.body?.telefono || '').trim();
      const relacion = String(req.body?.relacion || '');
      if (nombre.length < 2 || nombre.length > 120 || !/^[+0-9 ()-]{7,25}$/.test(telefono) || telefono.replace(/[^0-9]/g,'').length < 7 || !['madre','padre','tutor_legal'].includes(relacion) || req.body?.autorizacionContacto !== true) return res.status(400).json({ error: 'Comprueba los datos y la autorización de contacto.' });
      await ref.set({ nombre, telefono, relacion, verificado: false, actualizadoEn: FieldValue.serverTimestamp() }, { merge: true });
      await registrarAuditoriaSeguridad(db, { actorUid: user.uid, actorRole: 'Jugador', action: 'declarar_contacto_tutor', resource: 'contactos_tutores_privados', resourceId: id });
      return res.status(200).json({ ok: true, verificado: false });
    }

    // Previsualización de recuperación: no escribe ni elimina documentos.
    if (req.method === 'POST' && req.body?.action === 'previsualizar-restauracion-deportiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({ error: 'Solo Directiva puede revisar copias.' });
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({ error: 'Actualiza primero tu contraseña individual.' });
      const copy = req.body?.copia;
      if (!copy || copy.version !== 2 || copy.formato !== 'firestore-tipado-v1' || copy.tipo !== 'copia-deportiva' || !['partidos','clasificacion','avisos','eventos_club','entrenamientos_calendario','medallas_jugadores'].includes(copy.coleccion) ||
          !Array.isArray(copy.documentos) || copy.documentos.length > 500 || copy.total !== copy.documentos.length) return res.status(400).json({ error: 'Formato de copia no válido.' });
      if (Buffer.byteLength(JSON.stringify(copy), 'utf8') > 3000000) return res.status(400).json({error:'La copia supera el tamaño permitido.'});
      try { for (const doc of copy.documentos) decodificarDocumentoCopia(doc.datos); }
      catch { return res.status(400).json({error:'La copia contiene datos tipados inválidos.'}); }
      const ids = copy.documentos.map(d => d?.id);
      if (!identificadoresCopiaValidos(copy.documentos)) return res.status(400).json({ error: 'Documentos no válidos o duplicados.' });
      const existentes = [], ausentes = [];
      for (let i = 0; i < ids.length; i += 100) {
        const refs = ids.slice(i, i + 100).map(id => db.collection(copy.coleccion).doc(id));
        const snapshots = await db.getAll(...refs);
        for (const snap of snapshots) (snap.exists ? existentes : ausentes).push(snap.id);
      }
      return res.status(200).json({ ok: true, soloLectura: true, coleccion: copy.coleccion, existentes, ausentes, huellaCopia: createHash('sha256').update(JSON.stringify(copy)).digest('hex') });
    }

    // Restauración v2: operación create-only, nunca sobrescribe documentos existentes.
    if (req.method === 'POST' && req.body?.action === 'restaurar-copia-deportiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !['directiva','dani','sergio'].includes(user.management?.profileId)) return res.status(403).json({error:'Sesión de gestión autorizada requerida.'});
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({error:'Actualiza primero tu contraseña individual.'});
      const copy = req.body?.copia;
      const fingerprint = String(req.body?.huellaCopia || '');
      if (!copy || copy.version !== 2 || copy.formato !== 'firestore-tipado-v1' || copy.tipo !== 'copia-deportiva' ||
          !['partidos','clasificacion','avisos','eventos_club','entrenamientos_calendario','medallas_jugadores'].includes(copy.coleccion) || !Array.isArray(copy.documentos) ||
          copy.documentos.length > 500 || copy.total !== copy.documentos.length || !/^[a-f0-9]{64}$/.test(fingerprint)) {
        return res.status(400).json({error:'Formato de copia o huella no válidos.'});
      }
      if (Buffer.byteLength(JSON.stringify(copy),'utf8') > 3000000 ||
          createHash('sha256').update(JSON.stringify(copy)).digest('hex') !== fingerprint) {
        return res.status(400).json({error:'La huella de la copia no coincide o supera el tamaño permitido.'});
      }
      const ids = copy.documentos.map(d=>d?.id);
      if (!identificadoresCopiaValidos(copy.documentos)) {
        return res.status(400).json({error:'La copia contiene identificadores o documentos no válidos.'});
      }
      let decoded;
      try { decoded = copy.documentos.map(d=>({id:d.id,datos:decodificarDocumentoCopia(d.datos)})); }
      catch { return res.status(400).json({error:'La copia contiene datos tipados inválidos.'}); }
      const refs = ids.map(id=>db.collection(copy.coleccion).doc(id));
      const existing = [];
      for (let i=0;i<refs.length;i+=100) {
        const snaps = await db.getAll(...refs.slice(i,i+100));
        for (const snap of snaps) if (snap.exists) existing.push(snap.id);
      }
      const existentesSet = new Set(existing);
      const ausentes = decoded.filter(d=>!existentesSet.has(d.id));
      try {
        const batch = db.batch();
        for (const doc of ausentes) batch.create(db.collection(copy.coleccion).doc(doc.id),doc.datos);
        if (ausentes.length) await batch.commit();
      } catch (error) {
        return res.status(409).json({error:'No se pudo completar la restauración create-only. No se sobrescriben documentos; comprueba el estado antes de reintentar.',detalle:String(error?.code||'conflict'),resultado:'no_confirmado'});
      }
      await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'restaurar_copia_deportiva',resource:copy.coleccion,resourceId:fingerprint});
      return res.status(200).json({ok:true,coleccion:copy.coleccion,creados:ausentes.length,omitidosExistentes:existing.length,sobrescritos:0,eliminados:0,huellaCopia:fingerprint});
    }

    // Exportación manual de datos deportivos, sin credenciales ni fichas privadas.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'copia-deportiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({ error: 'Solo Directiva puede exportar datos.' });
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({ error: 'Actualiza primero tu contraseña individual.' });
      const allowed = ['partidos', 'clasificacion', 'avisos', 'eventos_club', 'entrenamientos_calendario', 'medallas_jugadores'];
      const collection = String(req.query?.coleccion || '');
      if (!allowed.includes(collection)) return res.status(400).json({ error: 'Colección deportiva no permitida.' });
      const snapshot = await db.collection(collection).limit(501).get();
      if (snapshot.size > 500) return res.status(409).json({ error: 'La colección supera el límite de exportación. No se ha generado una copia parcial.' });
      const data = { version: 2, formato: 'firestore-tipado-v1', tipo: 'copia-deportiva', coleccion: collection, fecha: new Date().toISOString(), total: snapshot.size, documentos: snapshot.docs.map(doc => ({ id: doc.id, datos: codificarCopiaFirestore(doc.data()) })) };
      const body = JSON.stringify(data);
      if (Buffer.byteLength(body, 'utf8') > 3000000) return res.status(409).json({ error: 'La copia supera el tamaño permitido.' });
      await registrarAuditoriaSeguridad(db, { actorUid: user.uid, actorProfileId: user.management.profileId, actorRole: user.management.rol, action: 'exportar_copia_deportiva', resource: collection, resourceId: 'exportacion_manual' });
      res.setHeader('Content-Type', 'application/json; charset=utf-8');

      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', 'attachment; filename="altamira-' + collection + '-' + data.fecha.slice(0, 10) + '.json"');
      return res.status(200).send(body);
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'auditoria-seguridad') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      if (!['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({ error: 'Solo Directiva puede consultar la auditoría de seguridad.' });
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_auditoria_seguridad', resource:'auditoria_seguridad', resourceId:'ultimos_300' });
      const snap = await db.collection('auditoria_seguridad').orderBy('createdAt', 'desc').limit(300).get();
      return res.status(200).json({ ok: true, registros: snap.docs.map(item => { const d = item.data(); return { id: item.id, actorProfileId: d.actorProfileId || '', actorRole: d.actorRole || '', action: d.action || '', resource: d.resource || '', createdAt: d.createdAt || null }; }) });
    }

    if (req.method === 'POST' && req.body?.action === 'validar-carnet-privado') {
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo gestión autorizada.'});
      const cred=await db.collection('gestion_seguridad').doc('perfiles').get();
      if(cred.data()?.credenciales?.[user.management.profileId]?.mustChangePassword!==false)return res.status(403).json({error:'Actualiza primero tu contraseña individual.'});
      const codigo=String(req.body?.codigo||'').trim();
      const m=/^ALTAMIRA:CARNET:v1:(ALT-[A-F0-9]{6}(?:-[A-F0-9]{6}){3}):(\d{4}\/\d{2})$/.exec(codigo);
      if(!m)return res.status(400).json({error:'Código de carnet no válido.'});
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const anio=Number(hoy.slice(0,4))-(Number(hoy.slice(5,7))<7?1:0);
      if(m[2]!==anio+'/'+String(anio+1).slice(-2))return res.status(200).json({ok:true,valido:false,motivo:'Temporada no vigente.'});
      const perfiles=await db.collection('perfiles').where('rol','==','Jugador').limit(501).get();
      if(perfiles.size>500)return res.status(409).json({error:'Validación no disponible: límite de fichas superado.'});
      const coincidencias=perfiles.docs.filter(d=>{
        const uid=d.data().authUid;
        return typeof uid==='string'&&uid&&'ALT-'+createHash('sha256').update('ALTAMIRA-CARNET-v1:'+uid).digest('hex').slice(0,24).toUpperCase().match(/.{1,6}/g).join('-')===m[1];
      });
      if(coincidencias.length!==1)return res.status(200).json({ok:true,valido:false,motivo:'Carnet no identificado de forma inequívoca.'});
      const p=coincidencias[0],uid=p.data().authUid;
      const cuenta=await auth.getUser(uid).catch(()=>null);
      if(!cuenta||cuenta.disabled||!cuenta.emailVerified)return res.status(200).json({ok:true,valido:false,motivo:'Cuenta no vigente o no verificada.'});
      const resultado=await db.runTransaction(async tx=>{
        const perfil=(await tx.get(p.ref)).data();
        if(perfil?.authUid!==uid||perfil.rol!=='Jugador')return null;
        const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(p.id))).data();
        const jid=cleanPartidoId(inv?.jugadorId);
        if(!jid||inv.estado!=='activo')return null;
        const v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(jid))).data();
        const j=(await tx.get(db.collection('plantilla').doc(jid))).data();
        if(v?.estado!=='activo'||v.perfilId!==p.id||v.authUid!==uid||!j||/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(j.rol||''))||!Object.values(CATEGORIAS_RETOS).some(c=>categoriaConvocatoria(c)===categoriaConvocatoria(j.categoria)))return null;
        return {nombre:String(j.nombre||''),categoria:String(j.categoria||''),dorsal:String(j.dorsal??'')};
      });
      await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'validar_carnet',resource:'perfiles',resourceId:p.id});
      return res.status(200).json(resultado?{ok:true,valido:true,temporada:m[2],jugador:resultado}:{ok:true,valido:false,motivo:'Alta no confirmada.'});
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'mis-medallas') {

      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({error:'Solo cuentas individuales verificadas.'});
      const perfilId=cleanPartidoId(req.query?.perfilId);
      let perfil;
      if(perfilId){
        perfil=await db.collection('perfiles').doc(perfilId).get();
        if(!perfil.exists||perfil.data()?.authUid!==user.uid||perfil.data()?.rol!=='Jugador')return res.status(403).json({error:'Ficha no autorizada.'});
      }else{
        const perfiles=await db.collection('perfiles').where('authUid','==',user.uid).limit(2).get();
        if(perfiles.size!==1||perfiles.docs[0].data().rol!=='Jugador')return res.status(200).json({ok:true,vinculado:false,motivo:'perfil_no_verificado',registros:[]});
        perfil=perfiles.docs[0];
      }
      const inverso = (await db.collection('vinculos_convocatorias_perfiles').doc(perfil.id).get()).data();
      const jugadorId = cleanPartidoId(inverso?.jugadorId);
      if (!jugadorId || inverso.estado !== 'activo') return res.status(200).json({ok:true,vinculado:false,motivo:'vinculo_pendiente',registros:[]});
      const vinculo = (await db.collection('vinculos_convocatorias_privados').doc(jugadorId).get()).data();
      if (vinculo?.estado !== 'activo' || vinculo.perfilId !== perfil.id || vinculo.authUid !== user.uid) return res.status(200).json({ok:true,vinculado:false,motivo:'vinculo_inconsistente',registros:[]});
      const snap = await db.collection('medallas_jugadores').where('jugadorId','==',jugadorId).limit(2001).get();
      if(snap.size>2000)return res.status(409).json({error:'Se requiere paginación de reconocimientos personales.'});
      const fichaAlta = await db.collection('plantilla').doc(jugadorId).get();
      const jugadorAlta = fichaAlta.data();
      const slugPersonal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
      const dorsalPersonal=v=>String(v??'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
      const clavePersonal=j=>j&&slugPersonal(j.nombre)&&slugPersonal(j.categoria)&&/^\d{1,3}$/.test(dorsalPersonal(j.dorsal))?'jugador:'+slugPersonal(j.nombre)+':'+slugPersonal(j.categoria)+':'+dorsalPersonal(j.dorsal):'';
      const claveActualPersonal=clavePersonal(jugadorAlta);
      const docsPersonales=new Map(snap.docs.map(d=>[d.id,d]));
      if(claveActualPersonal && !/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(jugadorAlta?.rol||''))){
        const [plantillaPersonal,historicosPersonales]=await Promise.all([db.collection('plantilla').select('nombre','categoria','dorsal').limit(1001).get(),db.collection('medallas_jugadores').where('playerKey','==',claveActualPersonal).limit(2001).get()]);
        if(plantillaPersonal.size<=1000&&historicosPersonales.size<=2000&&plantillaPersonal.docs.filter(d=>clavePersonal(d.data())===claveActualPersonal).length===1){
          for(const d of historicosPersonales.docs){const m=d.data();if(!m.jugadorId&&slugPersonal(m.jugadorNombre||m.nombre)===slugPersonal(jugadorAlta.nombre)&&categoriaConvocatoria(m.categoria)===categoriaConvocatoria(jugadorAlta.categoria)&&dorsalPersonal(m.dorsal)===dorsalPersonal(jugadorAlta.dorsal))docsPersonales.set(d.id,d);}
        }
      }
      const hitosPersonales=new Set();
      const registros = [...docsPersonales.values()].filter(d=>{const m=d.data();if(m.archivado||m.retirado||m.privado||m.visible===false||!m.medallaId)return false;const h=m.origen==='automatico'&&m.temporada?JSON.stringify([m.temporada,m.medallaId]):'';if(h&&hitosPersonales.has(h))return false;if(h)hitosPersonales.add(h);return true;}).map(d=>{const m=d.data();return {id:d.id,medallaId:m.medallaId||'',motivo:m.motivo||'',categoria:m.categoria||'',temporada:m.temporada||'',fecha:m.fecha||'',jugadorNombre:m.jugadorNombre||'',acreditadoManual:m.origen==='manual'&&Boolean(m.concedidoPorPerfil),alcance:m.alcance||'',periodo:m.periodo||'',codActa:m.codActa||'',fechaPartido:m.fechaPartido||'',jornada:m.jornada||'',rival:m.rival||''};});
      const altaClub = fichaAlta.exists && !/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(jugadorAlta?.rol||'')) && Object.values(CATEGORIAS_RETOS).some(c=>categoriaConvocatoria(c)===categoriaConvocatoria(jugadorAlta?.categoria));
      return res.status(200).json({ok:true,vinculado:true,jugadorId,registros,altaClub});
    }

    // Galería interna: solo gestión autorizada o jugador con ficha vinculada activa.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'medallas') {
      const inicioConsultaIndividual=Date.now();
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      const miembroPremios=await perteneceClubPremios(db,user);
      if(!miembroPremios)return res.status(403).json({error:'La galería es privada del club. Solicita a Directiva la vinculación de tu ficha deportiva.'});
      // Consulta individual de reconocimientos persistidos, sin calcular la galería.
      if (req.query?.jugadorId !== undefined) {
        const jugadorId = cleanPartidoId(req.query.jugadorId);
        if (!jugadorId) return res.status(400).json({error:'Selecciona un jugador válido.'});
        const ficha = await db.collection('plantilla').doc(jugadorId).get();
        if (!ficha.exists) return res.status(404).json({error:'Ficha deportiva no disponible.'});
        const jugador = ficha.data();
        const duracionAccesoMs=Date.now()-inicioConsultaIndividual;
        if (/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(jugador.rol||''))) return res.status(400).json({error:'Selecciona una ficha deportiva.'});
        
        
        const slug = v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
        const clave = j=>slug(j.nombre)&&slug(j.categoria)?'jugador:'+slug(j.nombre)+':'+slug(j.categoria)+':'+(String(j.dorsal||'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'')||'sin_dorsal'):'';
        const claveActual=clave(jugador);
        const dorsalActual=String(jugador.dorsal||'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
        const [snap,exactos,federativos]=await Promise.all([
          db.collection('medallas_jugadores').where('jugadorId','==',jugadorId).limit(2001).get(),
          claveActual?db.collection('medallas_jugadores').where('playerKey','==',claveActual).limit(2001).get():Promise.resolve({docs:[],size:0}),
          dorsalActual?db.collection('medallas_jugadores').where('dorsal','==',dorsalActual).limit(2001).get():Promise.resolve({docs:[],size:0})
        ]);
        if(exactos.size>2000||federativos.size>2000)return res.status(409).json({error:'Se requiere paginación de reconocimientos históricos.'});
        const candidatosFederativos=federativos.docs.filter(d=>d.id.startsWith('auto-ffcv-')&&categoriaConvocatoria(d.data().categoria)===categoriaConvocatoria(jugador.categoria));
        const docsAnteriores=[...new Map([...exactos.docs,...candidatosFederativos].map(d=>[d.id,d])).values()];
        const anteriores={docs:docsAnteriores,size:docsAnteriores.length};
        const duracionLecturaPremiosMs=Date.now()-inicioConsultaIndividual-duracionAccesoMs;
        if(snap.size>2000)return res.status(409).json({error:'Se requiere paginación de reconocimientos.'});
        if(anteriores.size>2000)return res.status(409).json({error:'Se requiere paginación de reconocimientos históricos.'});
        const requiereVinculo=anteriores.docs.some(d=>{
          const m=d.data();
          return !m.archivado&&!m.retirado&&!m.privado&&m.visible!==false&&String(m.jugadorId||'').trim()!==jugadorId;
        });
        const plantilla=requiereVinculo?await db.collection('plantilla').select('nombre','categoria','dorsal','rol').limit(1001).get():{docs:[],size:0};
        const duracionVinculoHistoricoMs=Date.now()-inicioConsultaIndividual-duracionAccesoMs-duracionLecturaPremiosMs;
        const docs=new Map(snap.docs.map(d=>[d.id,d]));
        const idsActivos=new Set(plantilla.docs.map(d=>d.id));
        const categoriaActual=slug(jugador.categoria);
        const jugadoresActivos=plantilla.docs.map(p=>p.data()).filter(p=>!/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(p.rol||'')));
        const mismaCategoria=jugadoresActivos.filter(p=>slug(p.categoria)===categoriaActual).map(p=>p.nombre);
        const coincidenciasHistoricas=new Map();
        const nombreActual=slug(jugador.nombre);
        const compatible=(abreviado,completo)=>{
          const a=slug(abreviado).split('_').filter(Boolean),b=slug(completo).split('_').filter(Boolean);
          if(a.length<2||a.length>b.length||!a.some(t=>t.length>1))return false;
          const coincide=(t,v)=>t===v||(t.length===1&&v.startsWith(t));
          if(!coincide(a[0],b[0]))return false;
          let pos=1;
          for(const t of a.slice(1)){
            while(pos<b.length&&!coincide(t,b[pos]))pos++;
            if(pos===b.length)return false;
            pos++;
          }
          return true;
        };

        if(claveActual&&plantilla.size<=1000&&jugadoresActivos.filter(p=>clave(p)===claveActual).length===1){
          
          for(const d of anteriores.docs){
            const m=d.data();
            if(m.archivado||m.retirado||m.privado||m.visible===false||docs.has(d.id))continue;
            const id=String(m.jugadorId||'').trim();
            const nombreHistorico=slug(m.jugadorNombre||m.nombre);
            const categoriaHistorica=d.id.startsWith('auto-ffcv-')&&categoriaConvocatoria(m.categoria)===categoriaConvocatoria(jugador.categoria)?categoriaActual:slug(m.categoria);
            const identidadCompatible=nombreHistorico===nombreActual&&categoriaHistorica===categoriaActual;
            if(d.id.startsWith('auto-ffcv-')){
              const dorsalMedalla=String(m.dorsal??'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
              if(!dorsalActual || dorsalActual!==dorsalMedalla || (id && id!==jugadorId))continue;
              const candidata=resolverIdentidadJugador({...m,nombre:m.jugadorNombre||m.nombre},
                plantilla.docs.map(p=>({...p.data(),id:p.id})),categoriaConvocatoria).jugador;
              if(candidata?.id===jugadorId)docs.set(d.id,d);
              continue;
            }
            const nombreCompatible=identidadCompatible||(categoriaHistorica===categoriaActual&&compatible(m.jugadorNombre||m.nombre,jugador.nombre)&&(()=>{if(!coincidenciasHistoricas.has(nombreHistorico))coincidenciasHistoricas.set(nombreHistorico,mismaCategoria.filter(n=>compatible(m.jugadorNombre||m.nombre,n)).length===1);return coincidenciasHistoricas.get(nombreHistorico);})());
            if(id===jugadorId||(!id&&nombreCompatible)||(id&&nombreCompatible&&!idsActivos.has(id)))docs.set(d.id,d);
          }
        }
        const registros = [...docs.values()].map(d=>({...d.data(),id:d.id,jugadorId})).filter(m=>typeof m.medallaId==='string'&&m.medallaId.trim()&&!m.archivado&&!m.retirado&&!m.privado&&m.visible!==false).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))||String(a.id).localeCompare(String(b.id))).map(m=>{
          const salida={};
          for(const k of ['id','medallaId','jugadorId','jugadorNombre','nombre','playerKey','categoria','temporada','fecha','origen','titulo','alcance','periodo','codActa','fechaPartido','jornada','rival','soloLectura','premioPersistido']){
            if(typeof m[k]==='string'||typeof m[k]==='boolean')salida[k]=m[k];
          }
          if(typeof m.dorsal==='string'||Number.isInteger(m.dorsal))salida.dorsal=String(m.dorsal);
          salida.archivado=false;
          salida.acreditadoManual=m.origen==='manual'&&Boolean(m.concedidoPorPerfil);
          salida.motivoAcreditado=typeof m.motivo==='string'&&m.motivo.trim().length>=5;
          if((miembroPremios===true||miembroPremios===jugadorId)&&typeof m.motivo==='string')salida.motivo=m.motivo;
          return salida;
        });
        const manuales=[],automaticas=[],hitosVistos=new Set();
        for(const registro of registros){
          if(registro.origen!=='automatico'){manuales.push(registro);continue;}
          const hito=registro.temporada&&registro.medallaId?JSON.stringify([esMedallaDeTrayectoria(registro.medallaId)?'trayectoria':registro.temporada,claveMedallaPeriodo(registro)]):'';
          if(hito&&hitosVistos.has(hito))continue;
          if(hito)hitosVistos.add(hito);
          automaticas.push(registro);
        }
        return res.status(200).json({ok:true,jugadorId,registros:manuales,automaticas,soloPersistidos:true,duracionAccesoMs,duracionLecturaPremiosMs,duracionVinculoHistoricoMs,duracionMs:Date.now()-inicioConsultaIndividual});
      }
      // Cache-Control privado ya establecido por protegerRespuestaApi al entrar.
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management?.profileId || '', actorRole:user.management?.rol || 'Jugador', action:'consultar_medallas', resource:'medallas_jugadores', resourceId:'galeria' });

      // Lectura original de premios automáticos: se calculan al consultar la galería,
      // sin crear, actualizar ni retirar documentos de Firestore.
      const [medallasSnap, historialSnap, asistenciasSnap, plantillaSnap] = await Promise.all([
        db.collection('medallas_jugadores').limit(2001).get(),
        db.collection('historial_jugadores').limit(1000).get(),
        db.collection('asistencias_sesiones').orderBy('fecha', 'desc').limit(5001).get(),
        db.collection('plantilla').limit(1001).get()
      ]);

      const todos = medallasSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
      const automaticasGuardadas = todos.filter(m => m.origen === 'automatico');

      const slugBasePremios = value => String(value || '').toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const normalizarDorsalPremios = value => String(value || '').trim()
        .replace(/^#/, '').replace(/^0+(?=\d)/, '');
      const clavePlantillaPremios = jugador => {
        const nombre = slugBasePremios(jugador?.nombre);
        const rol = String(jugador?.rol || '').toLowerCase();
        if (!nombre || /directiva|entrenador|reserva|delegado|staff|tecnico/.test(rol)) return '';
        const dorsal = normalizarDorsalPremios(jugador?.dorsal) || 'sin_dorsal';
        const categoria = slugBasePremios(jugador?.categoria || '');
        return categoria ? 'jugador:' + nombre + ':' + categoria + ':' + dorsal : '';
      };
      const jugadoresPorClave = new Map();
      for (const doc of plantillaSnap.docs) {
        const jugador = doc.data() || {};
        const id = String(doc.id || '').trim();
        const clave = clavePlantillaPremios(jugador);
        const nombre = String(jugador.nombre || '').trim();
        const categoria = String(jugador.categoria || '').trim();
        if (!id || !clave || !nombre || !categoria) continue;
        if (jugadoresPorClave.has(clave)) jugadoresPorClave.set(clave, null);
        else jugadoresPorClave.set(clave, { id, nombre, categoria });
      }

      const temporadaDeFecha = fecha => {
        const texto = String(fecha || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return '';
        const [year, month, day] = texto.split('-').map(Number);
        const fechaReal = new Date(Date.UTC(year, month - 1, day));
        if (fechaReal.getUTCFullYear() !== year || fechaReal.getUTCMonth() !== month - 1 ||
            fechaReal.getUTCDate() !== day) return '';
        return month >= 7 ? year + '/' + String(year + 1).slice(-2) : (year - 1) + '/' + String(year).slice(-2);
      };
      const ahora = new Date();
      const temporadaActual = temporadaDeFecha(ahora.toISOString().slice(0, 10));

      const automaticasCalculadas = [];
      let avisoAutomaticas = '';
      if (medallasSnap.size > 2000 || asistenciasSnap.size > 5000 || plantillaSnap.size > 1000) {
        avisoAutomaticas = 'No se han calculado los premios automáticos porque se ha alcanzado el límite seguro de lectura.';
      } else {
        // Una sola marca por jugador y sesión. Las identidades duplicadas o
        // las marcas contradictorias se excluyen para no conceder premios incorrectos.
        const hoyAsistencia=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const marcasPorSesion = new Map();
        for (const item of asistenciasSnap.docs) {
          const registro = item.data() || {};
          const playerKey = String(registro.playerKey || '').trim();
          const sessionId = String(registro.sessionId || '').trim();
          const temporada = temporadaDeFecha(registro.fecha);
        if(String(registro.fecha||'')>hoyAsistencia)continue;
          const estado = String(registro.estado || '').trim();
          const tipo = String(registro.tipo || '').trim();
          if (!playerKey || !sessionId || !temporada ||
              !['asistio', 'falto'].includes(estado) ||
              !['entrenamiento', 'partido'].includes(tipo)) continue;
          const jugador = jugadoresPorClave.get(playerKey);
          if (!jugador) continue;
          const key = playerKey + '::' + sessionId;
          const previo = marcasPorSesion.get(key);
          if (!marcasPorSesion.has(key)) {
            marcasPorSesion.set(key, {
              playerKey, sessionId, temporada, estado, tipo, jugadorId: jugador.id,
              nombre: jugador.nombre, categoria: jugador.categoria, fecha: String(registro.fecha)
            });
          } else if (!previo || previo.estado !== estado || previo.tipo !== tipo ||
                     previo.temporada !== temporada || previo.jugadorId !== jugador.id) {
            marcasPorSesion.set(key, null);
          }
        }

        const grupos = new Map();
        for (const marca of marcasPorSesion.values()) {
          if (!marca) continue;
          const key = marca.jugadorId + '::' + marca.temporada;
          const grupo = grupos.get(key) || {
            jugadorId: marca.jugadorId, playerKey: marca.playerKey, nombre: marca.nombre,
            categoria: marca.categoria, temporada: marca.temporada,
            sesiones: new Set(), total: 0, asistio: 0, entrenamientos: 0, ultimaFecha: ''
          };
          if (grupo.sesiones.has(marca.sessionId)) continue;
          grupo.sesiones.add(marca.sessionId);
          grupo.total += 1;
          if (marca.estado === 'asistio') {
            grupo.asistio += 1;
            if (marca.tipo === 'entrenamiento') grupo.entrenamientos += 1;
          }
          if (marca.fecha > grupo.ultimaFecha) grupo.ultimaFecha = marca.fecha;
          grupos.set(key, grupo);
        }

        // Igual que en la persistencia automática: también respetar premios manuales y archivados.
        const yaExisteAutomatico = (grupo, medallaId) => todos.some(premio =>
          String(premio.medallaId || '') === medallaId &&
          String(premio.temporada || '') === grupo.temporada &&
          (String(premio.jugadorId || '') === grupo.jugadorId ||
           String(premio.playerKey || '') === grupo.playerKey)
        );
        const crearAutomatica = (grupo, medallaId, motivo) => {
          // Compatibilidad con los identificadores históricos basados en playerKey.
          const hash = createHash('sha256')
            .update([grupo.playerKey, grupo.temporada, medallaId].join(':'))
            .digest('hex').slice(0, 32);
          const id = 'auto-' + hash;
          if (yaExisteAutomatico(grupo, medallaId) ||
              automaticasGuardadas.some(premio => String(premio.id || '') === id)) return;
          automaticasCalculadas.push({
            id, origen: 'automatico', medallaId,
            jugadorId: grupo.jugadorId, jugadorNombre: grupo.nombre, nombre: grupo.nombre,
            playerKey: grupo.playerKey, categoria: grupo.categoria,
            temporada: grupo.temporada, fecha: grupo.ultimaFecha,
            motivo, archivado: false, soloLectura: true, premioPersistido:false
          });
        };
        for (const grupo of grupos.values()) {
          for(const h of hitosAutomaticosAsistencia(grupo))crearAutomatica(grupo,h.medallaId,h.motivo);
        }
      }

      // Se conserva intacta la colección de historial y se mantiene el Salón de la Fama.
      const historicosPorId = new Map();
      for (const docHist of historialSnap.docs) {
        const evento = docHist.data() || {};
        if (String(evento.tipo || '') !== 'baja') continue;
        const jugadorId = String(evento.jugadorId || '').trim();
        if (!jugadorId) continue;
        const fechaEvento = String(evento.fechaEvento || evento.creadoEn?.toDate?.().toISOString?.() || '');
        const anterior = historicosPorId.get(jugadorId);
        if (!anterior || Date.parse(fechaEvento || 0) >= Date.parse(anterior.fechaBaja || 0)) {
          historicosPorId.set(jugadorId, {
            jugadorId,
            nombre: String(evento.nombre || 'Jugador/a'),
            categoria: String(evento.categoria || evento.categoriaAnterior || ''),
            dorsal: String(evento.dorsal || ''),
            fechaBaja: fechaEvento,
            temporadaBaja: String(evento.temporada || '')
          });
        }
      }

      const automaticas = [...automaticasGuardadas, ...automaticasCalculadas]
        .sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
      const reconocimientosTodos = [...todos, ...automaticasCalculadas];
      const salonFama = [...historicosPorId.values()].map(jugador => {
        const reconocimientos = reconocimientosTodos.filter(m =>
          String(m.jugadorId || '') === jugador.jugadorId && !m.archivado
        );
        return { ...jugador, reconocimientos };
      }).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

      // Los miembros conservan la galería de reconocimientos, pero no los
      // expedientes de retirada, motivos ajenos ni identidades de responsables.
      const esGestion=miembroPremios===true;
      const visible=m=>{
        const salida={};
        if(typeof m.dorsal==='string'||Number.isInteger(m.dorsal))salida.dorsal=String(m.dorsal);
        for(const k of ['id','medallaId','jugadorId','jugadorNombre','nombre','playerKey','categoria','temporada','fecha','origen','titulo','alcance','periodo','codActa','fechaPartido','jornada','rival','soloLectura','premioPersistido']){
          if(typeof m[k]==='string'||typeof m[k]==='boolean')salida[k]=m[k];
        }
        salida.archivado=false;
        salida.acreditadoManual=m.origen==='manual'&&Boolean(m.concedidoPorPerfil);
        salida.motivoAcreditado=typeof m.motivo==='string'&&m.motivo.trim().length>=5;
        if(String(m.jugadorId||'')===miembroPremios&&typeof m.motivo==='string')salida.motivo=m.motivo;
        return salida;
      };
      const filtrar=lista=>esGestion?lista:lista.filter(m=>!m.archivado&&!m.retirado&&!m.privado&&m.visible!==false).map(visible);
      return res.status(200).json({
        ok: true,
        registros: filtrar(todos.filter(m => m.origen !== 'automatico')),
        automaticas:filtrar(automaticas),
        salonFama:esGestion?salonFama:salonFama.map(({jugadorId,nombre,categoria,dorsal,temporadaBaja,reconocimientos})=>({jugadorId,nombre,categoria,dorsal,temporadaBaja,reconocimientos:filtrar(reconocimientos)})),
        temporadaActual,
        avisoAutomaticas,
        reglasAutomaticas: [
          { id: 'compromiso', minimo: 10, fuente: 'asistencias_sesiones' },
          { id: 'constancia', minimo: 10, porcentaje: 90, fuente: 'asistencias_sesiones' },
          { id: 'siempre-presente', minimo: 10, porcentaje: 100, fuente: 'asistencias_sesiones' }
        ]
      });
    }

    if(req.method==='POST'&&req.body?.action==='leer-archivo-actas-ffcv'){
      const user=await authorizeAttendance(req,auth,false);
      if(user.error||!esGestionCompartida(user.management?.profileId)||!await perteneceClubPremios(db,user))return res.status(403).json({error:'Archivo íntegro reservado a gestión.'});
      const clave=claveArchivoPruebas(process.env);
      if(!clave)return res.status(503).json({error:'Archivo no disponible.'});
      const cursor=req.body?.cursor??null;
      if(cursor!==null&&(typeof cursor!=='string'||!/^[1-9]\d{0,19}$/.test(cursor)))return res.status(400).json({error:'Cursor inválido.'});
      return res.status(200).json({ok:true,...await leerPaginaArchivo(db,clave,cursor)});
    }

    // Verificación de las evidencias del sincronizador, sin conceder premios.
    if (req.method === 'POST' && req.body?.action === 'verificar-evidencias-ffcv') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Consulta reservada a gestión.'});
      const clave = process.env.FFCV_EVIDENCIA_SECRET;
      if (process.env.VERCEL_ENV !== 'preview' || !clave || clave.length < 32) return res.status(503).json({error:'Firma de evidencias no configurada en pruebas.'});
      if(req.body?.archivar===true&&!claveArchivoPruebas(process.env))return res.status(503).json({error:'Archivo no disponible en este entorno.'});
      const entradas = req.body?.evidencias;
      if (!Array.isArray(entradas) || entradas.length > 100 || entradas.reduce((n,e)=>n+(typeof e?.datos==='string'?Buffer.byteLength(e.datos):0),0)>3000000) return res.status(400).json({error:'Lote de evidencias no válido.'});
      const verificadas = new Map(), conflictos = new Set();
      const equiposVerificados = new Map();
      const contenidoVerificado = new Map();
      let rechazadas = 0;
      for (const e of entradas) {
        if (typeof e?.datos !== 'string' || Buffer.byteLength(e.datos) > 250000 || typeof e.firma !== 'string' || !/^[a-f0-9]{64}$/.test(e.firma)) { rechazadas++; continue; }
        const esperada = createHmac('sha256', clave).update(e.datos).digest();
        if (!timingSafeEqual(esperada, Buffer.from(e.firma, 'hex'))) { rechazadas++; continue; }
        let d;
        try { d = JSON.parse(e.datos); } catch { rechazadas++; continue; }
        if(d?.version!==1||!/^[1-9]\d{0,19}$/.test(String(d.codigoActa))){rechazadas++;continue;}
        if(d?.soloParticipacionEscolar===true && partidoDesdeActaFirmada(d)){ /* participación escolar acreditada */ }
        else if (d.soloParticipacionEscolar===true || typeof d.resultado !== 'string' || !/^\d{1,2}\s*[-–—:]\s*\d{1,2}$/.test(d.resultado.trim()) || !d.actaLocal || !d.actaVisitante || !golesCoincidenMarcadorFfcv(d.goleadores,d.resultado)) { rechazadas++; continue; }
        const id = String(d.codigoActa);
        if (verificadas.has(id) && verificadas.get(id) !== e.datos) { conflictos.add(id); equiposVerificados.delete(id); contenidoVerificado.delete(id); continue; }
        if (conflictos.has(id)) continue;
        verificadas.set(id, e.datos);
        contenidoVerificado.set(id, d);
        if (typeof d.equiposOficiales?.local === 'string' && typeof d.equiposOficiales?.visitante === 'string' && d.equiposOficiales.local.trim() && d.equiposOficiales.visitante.trim() && d.equiposOficiales.local.trim().normalize('NFC').toLowerCase() !== d.equiposOficiales.visitante.trim().normalize('NFC').toLowerCase()) equiposVerificados.set(id, {equipos:d.equiposOficiales, metadatos:d.metadatos || null});
      }
      const actasAcreditadas = [...contenidoVerificado].filter(([id])=>!conflictos.has(id)&&equiposVerificados.has(id));
      const actasConFecha = actasAcreditadas.filter(([,d])=>Boolean(fechaReto(d.metadatos?.fecha)));
      const actasArchivables=actasConFecha.filter(([,d])=>Boolean(partidoDesdeActaFirmada(d)));
      // Archivo privado de evidencias verificadas; nunca sustituir una copia previa automáticamente.
      const confirmaciones=req.body?.archivar===true
        ? await guardarActasVerificadas(db,clave,actasArchivables.map(([id])=>[id,verificadas.get(id)]))
        : null;
      const archivadas=confirmaciones?.archivadas.length||0;
      const reutilizadasArchivo=confirmaciones?.reutilizadas.length||0;
      const conflictosArchivo=confirmaciones?.conflictos.length||0;
      // Una firma válida no acredita por sí sola la pertenencia del encuentro al club.
      // Los consumidores de méritos deben contrastar equipo, categoría y temporada antes de conceder premios.
      return res.status(200).json({ok:true,actasVerificadas:[...verificadas.keys()].filter(id=>!conflictos.has(id)),actasAcreditadas:actasAcreditadas.map(([id])=>id),actasConFecha:actasConFecha.map(([id])=>id),archivadas,reutilizadasArchivo,conflictosArchivo,confirmaciones,tipoFirma:'integridad-descarga-hmac',conflictos:[...conflictos],rechazadas,actasConEquipos:[...equiposVerificados].filter(([id])=>!conflictos.has(id)).map(([id,datos])=>({id,...datos})),soloConsulta:req.body?.archivar!==true});
    }

    if (req.method === 'POST' && req.body?.action === 'comprobar-meritos-acta') {
      const guardar=req.body?.guardar===true;
      const user=await authorizeAttendance(req,auth,guardar);
      if(user.error||!(await perteneceClubPremios(db,user)))return res.status(403).json({error:'Consulta reservada a miembros autorizados del club.'});
      if(guardar&&!['directiva','dani','sergio'].includes(String(user.management?.profileId||'')))return res.status(403).json({error:'Concesión reservada a Directiva y entrenadores.'});
      const nombre=String(req.body?.nombre||'').trim(), categoria=String(req.body?.categoria||'').trim(), dorsal=String(req.body?.dorsal??'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
      const cat=categoriaConvocatoria(categoria)==='copa valenta|f'?'valenta':Object.keys(CATEGORIAS_RETOS).find(k=>categoriaConvocatoria(CATEGORIAS_RETOS[k])===categoriaConvocatoria(categoria));
      if(!cat||nombre.length>180||nombre.split(/\s+/).length<2||!/^\d{1,3}$/.test(dorsal))return res.status(400).json({error:'Identidad deportiva incompleta.'});
      // Usar la misma consulta en la lectura y dentro de la transacción evita
      // conceder dos veces el mismo hito si el acta invierte nombre y apellidos.
      const claves=clavesPremiosActa(nombre,CATEGORIAS_RETOS[cat],dorsal);
      const playerKey=claves[0];
      // Dos actualizaciones simultáneas deben apuntar al mismo documento,
      // aunque lleguen con distinto orden. Se conservan los ID ya guardados.
      const claveNuevosHitos=[...claves].sort()[0];
      const consultaIdentidad=db.collection('medallas_jugadores').where('playerKey','in',claves).limit(201);
      const deIdentidad=snap=>snap.docs.filter(doc=>{
        const m=doc.data();
        if(m.playerKey===playerKey)return true;
        return !m.jugadorId && categoriaConvocatoria(m.categoria)===categoriaConvocatoria(CATEGORIAS_RETOS[cat]) &&
          String(Number(m.dorsal))===String(Number(dorsal)) &&
          clavesPremiosActa(m.jugadorNombre||m.nombre,m.categoria,m.dorsal)[0]===m.playerKey;
      });
      if(req.body?.soloPremiosGuardados===true){
        if(guardar)return res.status(400).json({error:'Consulta de premios exclusivamente de lectura.'});
        const snap=await consultaIdentidad.get();
        if(snap.size>200)return res.status(409).json({error:'Demasiados reconocimientos para esta identidad deportiva.'});
        const reconocimientos=deIdentidad(snap).map(d=>({...d.data(),id:d.id})).filter(m=>!m.jugadorId&&typeof m.medallaId==='string'&&m.medallaId.trim()&&!m.archivado&&!m.retirado&&!m.privado&&m.visible!==false).map(m=>Object.fromEntries(['id','medallaId','playerKey','jugadorNombre','nombre','categoria','dorsal','temporada','fecha','origen','titulo','alcance','periodo','codActa','fechaPartido','rival','jornada'].filter(k=>typeof m[k]==='string'||(k==='dorsal'&&Number.isInteger(m[k]))).map(k=>[k,k==='dorsal'?String(m[k]):m[k]])));
        return res.status(200).json({ok:true,reconocimientos:premiosUnicosDeFicha(reconocimientos),soloConsulta:true,soloPremiosGuardados:true});
      }
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const temporada=temporadaReto(hoy);
      const snap=await db.collection('partidos').where('estado','in',['jugado','jugados']).limit(1001).get();
      if(snap.size>1000)return res.status(409).json({error:'Historial demasiado amplio para comprobarlo de forma segura.'});
      const evidencias=new Map(), repetidas=new Set();
      const claveArchivo=claveArchivoPruebas(process.env);
      const correspondeCategoria=e=>{
        if(typeof e?.datos!=='string'||typeof e.firma!=='string')return false;
        try{
          const d=JSON.parse(e.datos),p=partidoDesdeActaFirmada(d);
          return p&&p.fecha<=hoy&&temporadaReto(p.fecha)===temporada&&(categoriaConvocatoria(p.categoria)===categoriaConvocatoria(CATEGORIAS_RETOS[cat])||(cat==='valenta'&&categoriaConvocatoria(p.categoria)==='copa valenta|f'));
        }catch{return false;}
      };
      let entradasCombinadas;
      try{
        entradasCombinadas=await combinarArchivoPremios(db,claveArchivo,req.body?.evidencias,correspondeCategoria);
      }catch{
        return res.status(409).json({error:'No se pudo verificar el archivo completo. No se conceden méritos parciales.'});
      }
      const partidosCandidatos=partidosParaPremios(snap.docs,entradasCombinadas,process.env.VERCEL_ENV==="preview"?process.env.FFCV_EVIDENCIA_SECRET:null);
      const partidosCategoria=partidosCandidatos.filter(p=>{const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO);return fecha&&fecha<=hoy&&temporadaReto(fecha)===temporada&&(categoriaConvocatoria(p?.categoria)===categoriaConvocatoria(CATEGORIAS_RETOS[cat])||(cat==='valenta'&&categoriaConvocatoria(p?.categoria)==='copa valenta|f'));});
      const actasCalendario=new Set();
      const nombresActa=partidosCategoria.filter(p=>p.fuenteActa==='Acta oficial FFCV'&&codigoActaMeritos(p))
        .flatMap(p=>candidatosActa(p).filter(f=>f.dorsal===dorsal).map(f=>f.nombre));
      const nombreOficial=nombreUnicoActas(nombresActa);
      const identidadOficial=nombreOficial?resolverIdentidadJugador({nombre,categoria:CATEGORIAS_RETOS[cat],dorsal},[{id:'acta-verificada',nombre:nombreOficial,categoria:CATEGORIAS_RETOS[cat],dorsal}],categoriaConvocatoria):null;
      const puedeAcreditar=identidadOficial?.jugador?.id==='acta-verificada';
      if(guardar && puedeAcreditar){
        const plantillaActual=await db.collection('plantilla').select('nombre','categoria','dorsal','rol').limit(1001).get();
        if(plantillaActual.size>1000||plantillaActual.docs.some(doc=>{
          const p=doc.data();
          return categoriaConvocatoria(p.categoria)===categoriaConvocatoria(CATEGORIAS_RETOS[cat])&&String(p.dorsal??'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'')===dorsal;
        }))return res.status(409).json({error:'Revisa la vinculación de este dorsal con la plantilla antes de guardar.'});
      }
      const firmaEvidencia=e=>e?JSON.stringify([e.fecha,e.rival||'',e.gf,e.gc,e.participacion,e.goles,e.participacionContradictoria===true,e.porteroConfirmado===true,e.sorpresas||[]]):'null';
      for(const p of partidosCategoria){
        const acta=codigoActaMeritos(p);
        if(!acta)continue;
        actasCalendario.add(acta);
        const evidencia=evidenciaParaMedallas({...p,codActa:acta},cat,temporada,hoy,{nombre,categoria:CATEGORIAS_RETOS[cat],dorsal});
        if(!evidencia){if(evidencias.get(acta))repetidas.add(acta);if(!evidencias.has(acta))evidencias.set(acta,null);continue;}
        if(evidencias.has(acta)&&!evidencias.get(acta))repetidas.add(acta);
        if(evidencias.get(acta)&&firmaEvidencia(evidencias.get(acta))!==firmaEvidencia(evidencia))repetidas.add(acta);
        evidencias.set(acta,evidencia);
      }
      const validas=[...evidencias].filter(([a,e])=>!repetidas.has(a)&&Number.isSafeInteger(e?.goles)&&e.goles>=0);
      const participacionesConfirmadas=[...evidencias].filter(([a,e])=>!repetidas.has(a)&&(e?.participacion==='confirmada'||Number.isSafeInteger(e?.goles)&&e.goles>0)).length;
      const fechasParticipacionPorGol=puedeAcreditar&&guardar?validas
        .filter(([,e])=>e.criterioParticipacion==='gol-oficial').map(([,e])=>e.fecha):[];
      const fechasParticipacionContradictoria=puedeAcreditar&&guardar?[...evidencias]
        .filter(([a,e])=>!repetidas.has(a)&&e?.participacionContradictoria===true).map(([,e])=>e.fecha):[];
      const goles=validas.reduce((n,[,e])=>n+e.goles,0);
      const hitos=[1,5,10,15,20].filter(n=>goles>=n);
      const historicas=[];
      for(const p of partidosCandidatos){
        const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO),campana=fecha?temporadaReto(fecha):'';
        if(!campana||campana<'2026/27'||campana>=temporada)continue;
        // La identidad histórica debe concordar con nombre y dorsal, sin inferir cambios de categoría.
        const e=evidenciaParaMedallas(p,cat,campana,hoy,{nombre,categoria:CATEGORIAS_RETOS[cat],dorsal});
        if(e)historicas.push(e);
      }
      const hitosAutomaticos=hitosAutomaticosActas([...evidencias].filter(([a])=>!repetidas.has(a)).map(([,e])=>e).concat(historicas.filter(e=>!repetidas.has(e.acta))),temporada);
      const reconocimientos=hitosAutomaticos.map(h=>({...h,temporada:h.temporada||temporada,origen:'automatico',jugadorNombre:nombre,categoria:CATEGORIAS_RETOS[cat],dorsal,soloLectura:true}));
      // Identidad estable independiente de la cuenta; no se escribe en Firestore desde esta consulta.
      for(const m of reconocimientos){
        m.playerKey=playerKey;
        m.id='auto-ffcv-'+createHash('sha256').update(JSON.stringify([claveNuevosHitos,esMedallaDeTrayectoria(m.medallaId)?'trayectoria':temporada,claveMedallaPeriodo(m)])).digest('hex').slice(0,32);
      }
      // Recuperar reconocimientos existentes por identidad deportiva, sin consultar la galería.
      const guardados=await consultaIdentidad.get();
      if(guardados.size>200)return res.status(409).json({error:'Demasiados reconocimientos para esta identidad deportiva.'});
      const porHito=new Map();
      for(const doc of deIdentidad(guardados).sort((a,b)=>a.id.localeCompare(b.id))){
        const p=doc.data();
        if(p.temporada!==temporada&&!esMedallaDeTrayectoria(p.medallaId))continue;
        if(typeof p.medallaId!=='string'||!p.medallaId.trim())continue;
        const previo=porHito.get(claveMedallaPeriodo(p));
        const oculto=p.archivado||p.retirado||p.privado||p.visible===false;
        porHito.set(claveMedallaPeriodo(p),{id:previo?.id||doc.id,origen:previo?.origen||p.origen||'manual',oculto:Boolean(oculto||previo?.oculto)});
      }
      let disponibles=reconocimientos.filter(m=>!porHito.get(claveMedallaPeriodo(m))?.oculto).map(m=>({...m,id:porHito.get(claveMedallaPeriodo(m))?.id||m.id,origen:porHito.get(claveMedallaPeriodo(m))?.origen||m.origen}));
      // Escritura explícita, solo en pruebas y únicamente para méritos acreditados.
      let nuevas=0;
      if(guardar&&puedeAcreditar){
        if(process.env.VERCEL_ENV!=='preview')return res.status(403).json({error:'Concesión federativa habilitada únicamente en pruebas.'});
        nuevas=await db.runTransaction(async tx=>{
          const actuales=await tx.get(consultaIdentidad);
          if(actuales.size>200)throw Error('Demasiados reconocimientos para esta identidad deportiva.');
          const documentos=deIdentidad(actuales);
          const existentes=new Set(documentos.map(doc=>doc.data()).filter(p=>p.temporada===temporada||esMedallaDeTrayectoria(p.medallaId)).map(p=>claveMedallaPeriodo(p)));
          const candidatos=reconocimientos.filter(m=>!existentes.has(claveMedallaPeriodo(m)));
          const idsActuales=new Map();
          for(const doc of [...documentos].sort((a,b)=>a.id.localeCompare(b.id))){const p=doc.data();if((p.temporada===temporada||esMedallaDeTrayectoria(p.medallaId))&&!idsActuales.has(claveMedallaPeriodo(p)))idsActuales.set(claveMedallaPeriodo(p),{id:doc.id,origen:p.origen||'manual'});}
          const refs=candidatos.map(m=>db.collection('medallas_jugadores').doc(m.id));
          const docs=await Promise.all(refs.map(ref=>tx.get(ref)));
          const ocultos=new Set(documentos.map(doc=>doc.data()).filter(p=>(p.temporada===temporada||esMedallaDeTrayectoria(p.medallaId))&&(p.archivado||p.retirado||p.privado||p.visible===false)).map(p=>claveMedallaPeriodo(p)));
          disponibles=reconocimientos.filter(m=>!ocultos.has(claveMedallaPeriodo(m))).map(m=>({...m,id:idsActuales.get(claveMedallaPeriodo(m))?.id||m.id,origen:idsActuales.get(claveMedallaPeriodo(m))?.origen||m.origen}));
          let total=0;
          candidatos.forEach((m,i)=>{
            if(docs[i].exists)return;
            const {id,soloLectura,...premio}=m;
            tx.create(refs[i],{...premio,jugadorId:'',archivado:false,concedidoPor:'Sistema automático',fecha:hoy,creadoEn:FieldValue.serverTimestamp()});
            total++;
          });
          return total;
        });
      }
      const visibles=deIdentidad(guardados).map(doc=>({...doc.data(),id:doc.id})).filter(m=>!m.jugadorId&&m.medallaId&&!m.archivado&&!m.retirado&&!m.privado&&m.visible!==false&&
        (m.temporada!==temporada||!porHito.get(claveMedallaPeriodo(m))?.oculto)).map(m=>Object.fromEntries(['id','medallaId','playerKey','jugadorNombre','nombre','categoria','dorsal','temporada','fecha','origen','titulo','alcance','periodo','codActa','fechaPartido','rival','jornada'].filter(k=>typeof m[k]==='string'||(k==='dorsal'&&Number.isInteger(m[k]))).map(k=>[k,m[k]])));
      const unidos=new Map(visibles.map(m=>[m.id,{...m,premioPersistido:true}]));
      for(const m of disponibles)if(!unidos.has(m.id)&&!porHito.has(claveMedallaPeriodo(m)))unidos.set(m.id,{...m,premioPersistido:guardar&&puedeAcreditar});
      const hitosDisponibles=[1,5,10,15,20].filter(n=>!porHito.has(n===1?'primer-gol':'goleador-'+n));
      return res.status(200).json({ok:true,hitosDisponibles,goles,participacionesConfirmadas,fechasParticipacionPorGol,fechasParticipacionContradictoria,actas:validas.length,identidadAcreditada:puedeAcreditar,actasCalendario:actasCalendario.size,actasSinEvidencia:[...evidencias].filter(([a,e])=>!repetidas.has(a)&&(!Number.isSafeInteger(e?.goles)||e.goles<0)).length,actasEnConflicto:repetidas.size,temporada,hitos,reconocimientos:premiosUnicosDeFicha([...unidos.values()]),nuevas,soloConsulta:!guardar||!puedeAcreditar});
    }

    if (req.method === 'POST' && req.body?.action === 'actualizar-medallas-automaticas') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      if (!['directiva', 'dani', 'sergio'].includes(String(user.management?.profileId || ''))) {
        return res.status(403).json({ error: 'Solo Directiva y entrenadores pueden actualizar los logros automáticos.' });
      }

      const objetivo = String(req.body?.jugadorId || '').trim();
      const soloPrevisualizar=req.body?.soloPrevisualizar===true;
      const huellaPrevia=String(req.body?.huellaPrevia||'');
      if(huellaPrevia&&!/^[a-f0-9]{64}$/.test(huellaPrevia))return res.status(400).json({error:'Vista previa inválida.'});
      if (objetivo && !/^[a-zA-Z0-9_-]{1,180}$/.test(objetivo)) return res.status(400).json({error:'Identificador de jugador inválido.'});
      // Límites de seguridad explícitos: si se superan, se aborta sin conceder
      // premios en vez de calcular con datos parciales o hacer lecturas ilimitadas.
      const slugBasePremios = value => String(value || '').toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const normalizarDorsalPremios = value => String(value || '').trim()
        .replace(/^#/, '').replace(/^0+(?=\d)/, '');
      const clavePlantillaPremios = jugador => {
        const nombre = slugBasePremios(jugador?.nombre);
        const rol = String(jugador?.rol || '').toLowerCase();
        if (!nombre || /directiva|entrenador|reserva|delegado|staff|tecnico/.test(rol)) return '';
        const dorsal = normalizarDorsalPremios(jugador?.dorsal) || 'sin_dorsal';
        const categoria = slugBasePremios(jugador?.categoria || '');
        return categoria ? 'jugador:' + nombre + ':' + categoria + ':' + dorsal : '';
      };
      const plantillaSnap = await db.collection('plantilla').select('nombre','categoria','dorsal','rol').limit(1001).get();
      const objetivoDoc = objetivo ? plantillaSnap.docs.find(d=>d.id===objetivo) : null;
      const claveObjetivo = objetivoDoc ? clavePlantillaPremios(objetivoDoc.data()) : '';
      if (plantillaSnap.size > 1000) return res.status(409).json({error:'La plantilla supera el límite seguro de revisión.'});
      if (objetivo && claveObjetivo && plantillaSnap.docs.filter(d=>clavePlantillaPremios(d.data())===claveObjetivo).length!==1) return res.status(409).json({error:'Identidad deportiva duplicada. No se han concedido reconocimientos.'});
      if (objetivo && !claveObjetivo) return res.status(404).json({error:'Jugador no vinculado a la plantilla.'});
      const [asistenciasSnap, medallasSnap] = await Promise.all([
        objetivo ? db.collection('asistencias_sesiones').where('playerKey','==',claveObjetivo).select('playerKey','sessionId','fecha','estado','tipo').limit(5001).get() : db.collection('asistencias_sesiones').orderBy('fecha','desc').limit(5001).get(),
        db.collection('medallas_jugadores').select('jugadorId','playerKey','jugadorNombre','nombre','categoria','dorsal','temporada','medallaId','fecha','motivo','origen','archivado','retirado','privado','visible','concedidoPor','concedidoPorPerfil','alcance','periodo','codActa','fechaPartido','rival','jornada').limit(2001).get()
      ]);
      // Una previsualización no escribe premios ni modifica registros históricos.
      if (asistenciasSnap.size > 5000 || medallasSnap.size > 2000 || plantillaSnap.size > 1000) {
        return res.status(409).json({
          error: 'La actualización automática se ha detenido por superar el límite seguro de registros. No se ha concedido ninguna medalla; solicita una revisión antes de continuar.'
        });
      }
      const jugadoresPorClave = new Map();
      const jugadoresPorId = new Map();
      for (const doc of plantillaSnap.docs) {
        const jugador = doc.data() || {};
        const id = String(doc.id || '').trim();
        const clave = clavePlantillaPremios(jugador);
        const nombre = String(jugador.nombre || '').trim();
        const categoria = String(jugador.categoria || '').trim();
        if (!id || !clave || !nombre || !categoria) continue;
        if (jugadoresPorClave.has(clave)) jugadoresPorClave.set(clave, null);
        else jugadoresPorClave.set(clave, { id, nombre, categoria });
        jugadoresPorId.set(id, { id, nombre, categoria, clave, dorsal: jugador.dorsal });
      }
      if (objetivo && !jugadoresPorId.has(objetivo)) return res.status(404).json({error:'Jugador no vinculado a la plantilla.'});
      const temporadaDeFecha = fecha => {
        const texto = String(fecha || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return '';
        const [year, month, day] = texto.split('-').map(Number);
        const fechaReal = new Date(Date.UTC(year, month - 1, day));
        if (fechaReal.getUTCFullYear() !== year || fechaReal.getUTCMonth() !== month - 1 || fechaReal.getUTCDate() !== day) return '';
        return month >= 7 ? year + '/' + String(year + 1).slice(-2) : (year - 1) + '/' + String(year).slice(-2);
      };

      // Una única marca por jugador y sesión; conflictos o identidades dudosas se excluyen.
      const hoyAsistencia=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const marcasPorSesion = new Map();
      for (const item of asistenciasSnap.docs) {
        const registro = item.data() || {};
        const playerKey = String(registro.playerKey || '').trim();
        const sessionId = String(registro.sessionId || '').trim();
        const temporada = temporadaDeFecha(registro.fecha);
        if(String(registro.fecha||'')>hoyAsistencia)continue;
        const estado = String(registro.estado || '').trim();
        const tipo = String(registro.tipo || '').trim();
        if (!playerKey || !sessionId || !temporada ||
            !['asistio', 'falto'].includes(estado) ||
            !['entrenamiento', 'partido'].includes(tipo)) continue;
        const jugador = jugadoresPorClave.get(playerKey);
        if (!jugador || (objetivo && jugador.id !== objetivo)) continue;
        const key = playerKey + '::' + sessionId;
        const previo = marcasPorSesion.get(key);
        if (!marcasPorSesion.has(key)) {
          marcasPorSesion.set(key, {
            playerKey, sessionId, temporada, estado, tipo, jugadorId: jugador.id,
            nombre: jugador.nombre, categoria: jugador.categoria, fecha: String(registro.fecha)
          });
        } else if (!previo || previo.estado !== estado || previo.tipo !== tipo ||
                   previo.temporada !== temporada || previo.jugadorId !== jugador.id) {
          // Una vez detectado un conflicto, no se rehabilita con otra fila duplicada.
          marcasPorSesion.set(key, null);
        }
      }
      const grupos = new Map();
      for (const marca of marcasPorSesion.values()) {
        if (!marca) continue;
        const key = marca.jugadorId + '::' + marca.temporada;
        const grupo = grupos.get(key) || {
          jugadorId: marca.jugadorId, playerKey: marca.playerKey, nombre: marca.nombre,
          categoria: marca.categoria, temporada: marca.temporada, sesiones: new Set(),
          total: 0, asistio: 0, entrenamientos: 0, ultimaFecha: ''
        };
        if (grupo.sesiones.has(marca.sessionId)) continue;
        grupo.sesiones.add(marca.sessionId);
        grupo.total += 1;
        if (marca.estado === 'asistio') {
          grupo.asistio += 1;
          if (marca.tipo === 'entrenamiento') grupo.entrenamientos += 1;
        }
        if (marca.fecha > grupo.ultimaFecha) grupo.ultimaFecha = marca.fecha;
        grupos.set(key, grupo);
      }

      const existentes = new Set(medallasSnap.docs.map(d => d.id));
      // Mantener la comprobación global de IDs deterministas, pero no atribuir claves contradictorias a otro jugador.
      const premiosPorJugador = new Set();
      const vinculosFederativos=new Map();
      for(const doc of medallasSnap.docs){
        const m=doc.data();
        if(m.jugadorId || !doc.id.startsWith('auto-ffcv-'))continue;
        const vinculo=resolverIdentidadJugador({...m,nombre:m.jugadorNombre||m.nombre},[...jugadoresPorId.values()],categoriaConvocatoria).jugador;
        if(vinculo&&normalizarDorsalPremios(vinculo.dorsal)===normalizarDorsalPremios(m.dorsal))vinculosFederativos.set(doc.id,vinculo);
      }
      for (const doc of medallasSnap.docs) {
        const premio = doc.data() || {};
        const medallaId = String(premio.medallaId || '');
        const temporada = esMedallaDeTrayectoria(medallaId)?'trayectoria':String(premio.temporada || '');
        // Compatibilidad con medallas antiguas: antes las de asistencia guardaban
        // solo playerKey y las de goles guardaban jugadorId.
        const porId = jugadoresPorId.get(String(premio.jugadorId || ''));
        const porClave = jugadoresPorClave.get(String(premio.playerKey || '')) || vinculosFederativos.get(doc.id);
        if (objetivo && String(premio.jugadorId||'')!==objetivo && String(premio.playerKey||'')!==claveObjetivo && porId?.id!==objetivo && porClave?.id!==objetivo) continue;
        const conflicto = Boolean(porId && porClave && porId.id !== porClave.id);
        const vinculo = conflicto ? porId : (porId || porClave);
        for (const identidad of [premio.jugadorId, conflicto ? '' : premio.playerKey, vinculo?.id, vinculo?.clave || (vinculo && jugadoresPorId.get(vinculo.id)?.clave)]) {
          if (identidad) premiosPorJugador.add([String(identidad), temporada, claveMedallaPeriodo(premio)].join('::'));
        }
      }
      // Protección adicional: conservar premios históricos incluso si cambia el ID de cuenta.
      const identidadHistoricaPremio = (nombre, categoria, temporada, medallaId) => {
        const tokens = String(nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort();
        return tokens.length >= 2 && categoria && temporada && medallaId
          ? JSON.stringify([tokens, categoriaConvocatoria(categoria), String(temporada), String(medallaId)]) : '';
      };
      const categoriaHistoricaObjetivo = objetivoDoc ? categoriaConvocatoria(objetivoDoc.data().categoria) : '';
      const premiosHistoricos = new Set(medallasSnap.docs.map(doc => {
        const p = doc.data() || {};
        if (objetivo && p.jugadorId && String(p.jugadorId)!==objetivo && jugadoresPorId.has(String(p.jugadorId))) return '';
        if (objetivo && categoriaConvocatoria(p.categoria)!==categoriaHistoricaObjetivo) return '';
        return identidadHistoricaPremio(p.jugadorNombre || p.nombre, p.categoria, esMedallaDeTrayectoria(p.medallaId)?'trayectoria':p.temporada, claveMedallaPeriodo(p));
      }).filter(Boolean));
      const nuevas = [];
      const metadatosHitos=new Map();
      const completarHitoExistente=(grupo,medallaId,detalle)=>{
        if(!['primer-partido','debut'].includes(medallaId)||!detalle.fechaPartido)return;
        for(const doc of medallasSnap.docs){
          const m=doc.data()||{},id=String(m.jugadorId||'');
          if(m.medallaId!==medallaId||m.temporada!==(detalle.temporada||grupo.temporada)||m.archivado||m.retirado||m.privado||m.visible===false)continue;
          if(id?(!grupo.jugadorId||id!==grupo.jugadorId):(!grupo.playerKey||m.playerKey!==grupo.playerKey))continue;
          if(m.fechaPartido&&fechaReto(m.fechaPartido)!==detalle.fechaPartido)continue;
          // No sustituir fechas o rivales previamente acreditados ni alterar el autor o la fecha de concesión.
          const datos={};
          for(const k of ['alcance','periodo','codActa','fechaPartido','rival','jornada'])if(!m[k]&&detalle[k])datos[k]=detalle[k];
          if(Object.keys(datos).length)metadatosHitos.set(doc.id,{ref:doc.ref,datos});
        }
      };
      let nuevasGoles = 0;
      let golesOficialesObjetivo = null;
      const crearAutomatica = (grupo, medallaId, motivo, detalle={}) => {
        if (objetivo && String(grupo.jugadorId || '') !== objetivo) return false;
        const identidad = String(grupo.jugadorId || grupo.playerKey || '');
        if (!identidad || !grupo.temporada) return false;
        completarHitoExistente(grupo,medallaId,detalle);
        const temporadaPremio=detalle.temporada||grupo.temporada;
        const alcanceTemporada=esMedallaDeTrayectoria(medallaId)?'trayectoria':temporadaPremio;
        const tipoPremio=claveMedallaPeriodo({medallaId,...detalle});
        const clavePremio = [identidad, alcanceTemporada, tipoPremio].join('::');
        const clavePlayer = grupo.playerKey
          ? [String(grupo.playerKey), alcanceTemporada, tipoPremio].join('::') : '';
        if (premiosPorJugador.has(clavePremio) || (clavePlayer && premiosPorJugador.has(clavePlayer))) return false;
        const claveHistorica = identidadHistoricaPremio(grupo.nombre, grupo.categoria, alcanceTemporada, tipoPremio);
        if (claveHistorica && premiosHistoricos.has(claveHistorica)) return false;
        const sinCuenta=!grupo.jugadorId;
        const hash = createHash('sha256').update(sinCuenta?JSON.stringify([identidad,alcanceTemporada,tipoPremio]):[identidad, alcanceTemporada, tipoPremio].join(':')).digest('hex').slice(0, 32);
        const id = (sinCuenta?'auto-ffcv-':'auto-') + hash;
        if (existentes.has(id)) return false;
        existentes.add(id);
        if (claveHistorica) premiosHistoricos.add(claveHistorica);
        premiosPorJugador.add(clavePremio);
        if (clavePlayer) premiosPorJugador.add(clavePlayer);
        nuevas.push({
          id, jugadorId: grupo.jugadorId || '', jugadorNombre: grupo.nombre,
          categoria: grupo.categoria, playerKey: grupo.playerKey, ...(grupo.dorsal ? {dorsal:grupo.dorsal} : {}), medallaId, motivo,
          ...(detalle.alcance==='partido'?{alcance:'partido',periodo:detalle.periodo,codActa:detalle.codActa,fechaPartido:detalle.fechaPartido,rival:detalle.rival,jornada:detalle.jornada}:{}),
          temporada: temporadaPremio, fecha: grupo.ultimaFecha || new Date().toISOString(),
          origen: 'automatico', archivado: false, concedidoPor: 'Sistema automático',
          creadoEn: FieldValue.serverTimestamp()
        });
        return true;
      };
      for (const grupo of grupos.values()) {
        for(const h of hitosAutomaticosAsistencia(grupo))crearAutomatica(grupo,h.medallaId,h.motivo);
      }

      // Los goles deben llegar desde actas oficiales FFCV y superar la validación
      // de identidad exacta contra la ficha actual antes de conceder cualquier hito.
      const golesJugadores = req.body?.golesJugadores;
      if (golesJugadores !== undefined && !Array.isArray(golesJugadores)) {
        return res.status(400).json({ error: 'El resumen de goles no tiene un formato válido.' });
      }
      if (Array.isArray(golesJugadores) && golesJugadores.length > 250) {
        return res.status(400).json({ error: 'El resumen de goles supera el límite permitido.' });
      }
      const now = new Date();
      const year = now.getUTCFullYear();
      const temporadaActual = now.getUTCMonth() >= 6
        ? year + '/' + String(year + 1).slice(-2)
        : (year - 1) + '/' + String(year).slice(-2);
      // Las temporadas completas necesitan validación humana; alcanzar los umbrales
      // de trayectoria a partir de esas validaciones ya no requiere otra concesión manual.
      const temporadasValidadas=new Map();
      for(const doc of medallasSnap.docs){
        const m=doc.data()||{},id=String(m.jugadorId||'');
        if(!jugadoresPorId.has(id)||m.medallaId!=='temporada-completada'||m.origen!=='manual'||!m.concedidoPorPerfil||m.archivado||m.retirado||m.privado||m.visible===false||!temporadaValidaReto(m.temporada)||m.temporada>temporadaActual)continue;
        if(!temporadasValidadas.has(id))temporadasValidadas.set(id,new Set());
        temporadasValidadas.get(id).add(m.temporada);
      }
      for(const [id,temporadas] of temporadasValidadas){
        const j=jugadoresPorId.get(id);
        if(!jugadoresPorClave.get(j.clave)||objetivo&&id!==objetivo)continue;
        const grupo={jugadorId:id,playerKey:j.clave,nombre:j.nombre,categoria:j.categoria,temporada:temporadaActual,ultimaFecha:now.toISOString()};
        if(temporadas.size>=3)crearAutomatica(grupo,'tres-temporadas','Tres temporadas distintas completadas y validadas por los responsables del club.');
        if(temporadas.size>=5)crearAutomatica(grupo,'legendario-cinco-temporadas','Cinco temporadas distintas completadas y validadas por los responsables del club.');
      }
      const jugadoresGolesUnicos = new Set();
      const resumenGolesValidado = [];
      for (const item of (Array.isArray(golesJugadores) ? golesJugadores : [])) {
        const jugadorId = String(item?.jugadorId || '').trim();
        if (objetivo && jugadorId !== objetivo) return res.status(400).json({error:'La consulta individual contiene otro jugador.'});
        const playerKey = String(item?.playerKey || '').trim();
        const goles = Number(item?.goles);
        if (!/^[a-zA-Z0-9_-]{1,180}$/.test(jugadorId) ||
            !playerKey || playerKey.length > 180 ||
            !Number.isInteger(goles) || goles < 0 || goles > 1000 ||
            jugadoresGolesUnicos.has(jugadorId)) {
          return res.status(400).json({ error: 'Hay un registro de goles inválido o duplicado.' });
        }
        jugadoresGolesUnicos.add(jugadorId);
        resumenGolesValidado.push({ jugadorId, playerKey, goles });
      }
      // Nunca acreditar goles a partir de un total enviado por el cliente.
      // La consulta individual no depende de que el cliente haya calculado goles.
      if (objetivo && !jugadoresGolesUnicos.has(objetivo)) {
        const jugador = jugadoresPorId.get(objetivo);
        if (!jugador || !jugadoresPorClave.get(jugador.clave)) return res.status(409).json({error:'Identidad deportiva ambigua.'});
        resumenGolesValidado.push({jugadorId:objetivo,playerKey:jugador.clave});
        jugadoresGolesUnicos.add(objetivo);
      }
      // El cálculo de club usa la plantilla autorizada del servidor, no el filtro ni el total de goles enviado por el cliente.
      if(!objetivo){
        resumenGolesValidado.length=0; jugadoresGolesUnicos.clear();
        for(const j of jugadoresPorId.values())if(jugadoresPorClave.get(j.clave)?.id===j.id){resumenGolesValidado.push({jugadorId:j.id,playerKey:j.clave});jugadoresGolesUnicos.add(j.id);}
      }
      const partidosPremios = (resumenGolesValidado.length || (!objetivo && process.env.VERCEL_ENV==='preview')) ? await db.collection('partidos').where('estado','in',['jugado','jugados']).limit(1001).get() : null;
      if (partidosPremios && partidosPremios.size > 1000) return res.status(409).json({error:'El historial de actas supera el límite seguro de revisión.'});
      const hoyPremios = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
      // Candidatos federativos independientes de una cuenta; solo actas internas verificables.
      let entradasPremios=req.body?.evidencias;
      const claveActas=claveArchivoPruebas(process.env);
      if(claveActas){
        const categoriaObjetivo=objetivo?categoriaConvocatoria(jugadoresPorId.get(objetivo)?.categoria):'';
        const codigosCalendario=new Set((partidosPremios?.docs||[]).map(doc=>codigoActaMeritos(doc.data())).filter(Boolean));
        try{
          entradasPremios=await combinarArchivoPremios(db,claveActas,entradasPremios,e=>{
            try{
              const d=JSON.parse(e.datos);
              const p=partidoDesdeActaFirmada(d);
              // Algunas copias antiguas solo son válidas junto con el calendario compartido.
              if(!p)return codigosCalendario.has(codigoActaMeritos(d));
              const categoria=categoriaConvocatoria(p.categoria);
              return p.fecha<=hoyPremios&&temporadaReto(p.fecha)===temporadaActual&&
                (!categoriaObjetivo||categoria===categoriaObjetivo||(categoriaObjetivo==='promocion valenta|f'&&categoria==='copa valenta|f'));
            }catch{return false;}
          });
        }catch{
          return res.status(409).json({error:'No se pudo verificar el archivo completo. Se conservan los reconocimientos anteriores.'});
        }
      }
      const actasPremios=partidosParaPremios(partidosPremios?.docs||[],entradasPremios,process.env.VERCEL_ENV==='preview'?process.env.FFCV_EVIDENCIA_SECRET:null);
      const candidatosSinCuenta = new Map();
      const auditoriaCategorias=Object.entries(CATEGORIAS_RETOS).map(([id,categoria])=>({id,categoria,actas:0,validas:0,golesVerificados:0,sinCandidatos:0,excluidas:0,soloParticipacion:0,sinActaOficial:0,marcadorEscolarCero:0,otrasExclusiones:0,identidadesSinCuenta:0,identidadesAmbiguas:0,detalleAmbiguas:[],registrados:0,conEvidencia:0,premiosPendientes:0}));
      const auditoriaPorCategoria=cat=>auditoriaCategorias.find(x=>categoriaConvocatoria(x.categoria)===categoriaConvocatoria(cat)||(x.id==='valenta'&&categoriaConvocatoria(cat)==='copa valenta|f'));
      const datosProgreso=[];
      const actasVistas=new Set();
      for(const p of actasPremios){
        const fila=auditoriaPorCategoria(p.categoria), fecha=fechaReto(p.fecha||p.fechaPartido||p.fechaISO);
        if(!fila||temporadaReto(fecha)!==temporadaActual)continue;
        const codigo=String(p.codActa||'');if(codigo&&actasVistas.has(fila.id+'|'+codigo))continue;
        if(codigo)actasVistas.add(fila.id+'|'+codigo);
        fila.actas++;
        const base=extraerEvidenciaRecord(categoriaConvocatoria(p.categoria)==='copa valenta|f'?{...p,categoria:CATEGORIAS_RETOS.valenta}:p,fila.id,temporadaActual,hoyPremios,null,{soloParticipacionEscolar:true});
        if(!base){fila.excluidas++;if(!/^\d{1,20}$/.test(codigo)||p.fuenteActa!=='Acta oficial FFCV')fila.sinActaOficial++;else if(['benjamin','alevin'].includes(fila.id)&&/^0\s*[-–—:]\s*0$/.test(String(p.resultado||'').trim()))fila.marcadorEscolarCero++;else fila.otrasExclusiones++;continue;}
        fila.validas++;
        if(base.soloParticipacion)fila.soloParticipacion++;
        else if(golesCoincidenMarcadorFfcv(p.goleadores,p.resultado))fila.golesVerificados++;
        if(!candidatosActa(p).length)fila.sinCandidatos++;
      }
      const mostrarConflictos=!objetivo&&user.management?.profileId==='directiva';
      const registrarConflicto=(fila,motivo,dorsal,nombres)=>{if(!fila)return;fila.identidadesAmbiguas++;if(mostrarConflictos&&fila.detalleAmbiguas.length<50)fila.detalleAmbiguas.push({motivo,dorsal:String(dorsal||'').slice(0,12),nombres:[...new Set(nombres)].slice(0,8).map(n=>String(n).slice(0,120))});};
      const clavesAmbiguasVistas=new Set();
      for(const j of jugadoresPorId.values()){const f=auditoriaPorCategoria(j.categoria);if(f){f.registrados++;if(!jugadoresPorClave.get(j.clave)){if(clavesAmbiguasVistas.has(j.clave))f.identidadesAmbiguas++;else{clavesAmbiguasVistas.add(j.clave);registrarConflicto(f,'Identidad duplicada en plantilla',j.dorsal,[j.nombre]);}}}}
      const registrarProgreso=(grupo,actas)=>{
        const f=auditoriaPorCategoria(grupo.categoria);if(f&&actas.length)f.conEvidencia++;
        const actuales=actas.filter(e=>e.temporada===temporadaActual&&e.participacion!=='no_disputada');
        const goles=actuales.reduce((n,e)=>n+(Number.isInteger(e.goles)?e.goles:0),0);
        const partidos=actas.filter(e=>e.participacion==='confirmada'||(e.participacion!=='no_disputada'&&Number.isInteger(e.goles)&&e.goles>0)).length;
        if(actas.length)datosProgreso.push({jugadorId:grupo.jugadorId||'',playerKey:grupo.playerKey,nombre:grupo.nombre,categoria:grupo.categoria,goles,partidos,actas:actas.length,golesSinConfirmar:actuales.filter(e=>!Number.isInteger(e.goles)).length});
      };
      if (!objetivo && process.env.VERCEL_ENV==='preview' && partidosPremios) {
        const porDorsal=new Map();
        for(const p of actasPremios) {
          const copa=categoriaConvocatoria(p.categoria)==='copa valenta|f';
          const cat=copa?'valenta':Object.keys(CATEGORIAS_RETOS).find(k=>categoriaConvocatoria(CATEGORIAS_RETOS[k])===categoriaConvocatoria(p.categoria));
          if(!cat || !extraerEvidenciaRecord(copa?{...p,categoria:CATEGORIAS_RETOS.valenta}:p,cat,temporadaActual,hoyPremios,null,{soloParticipacionEscolar:true})) continue;
          for(const {nombre,dorsal} of candidatosActa(p)){
            const categoria=CATEGORIAS_RETOS[cat], key=cat+'|'+dorsal;
            if(!porDorsal.has(key))porDorsal.set(key,{categoria,dorsal,nombres:[]});
            porDorsal.get(key).nombres.push(nombre);
          }
        }
        // Un dorsal prestado no es una identidad: agrupar nombres completos
        // y calcular con el dorsal exacto de cada acta. Nunca unir nombres distintos.
        const porNombre=new Map();
        for(const {categoria,dorsal,nombres} of porDorsal.values()){
          const identificados=separarNombresDorsal(nombres);
          if(!identificados.length){registrarConflicto(auditoriaPorCategoria(categoria),nombres.every(n=>!nombreCompletoActas(n))?'Nombre incompleto: faltan apellidos en el acta':'Identidad ambigua: nombres o abreviaturas incompatibles',dorsal,nombres);continue;}
          for(const {nombre,exacto} of identificados){
            const k=categoriaConvocatoria(categoria)+'|'+nombreGoleadorNormalizado(nombre);
            if(!porNombre.has(k))porNombre.set(k,{nombre,categoria,dorsales:new Set(),exacto:false});
            const g=porNombre.get(k);g.dorsales.add(dorsal);g.exacto||=exacto;
          }
        }
        for(const {nombre,categoria,dorsales,exacto} of porNombre.values()){
          const lista=[...dorsales].sort((a,b)=>Number(a)-Number(b)),dorsal=lista[0];
          const plantilla=[...jugadoresPorId.values()].filter(j=>categoriaConvocatoria(j.categoria)===categoriaConvocatoria(categoria));
          // Una ficha registrada con nombre compatible debe procesarse por su ID.
          if(plantilla.some(j=>nombreAbreviadoCompatible(j.nombre,nombre)))continue;
          if(plantilla.some(j=>lista.includes(normalizarDorsalPremios(j.dorsal))&&(!exacto||!nombreCompletoActas(j.nombre))))continue;
          const hist=medallasSnap.docs.map(d=>d.data()).filter(m=>!m.jugadorId&&m.playerKey&&categoriaConvocatoria(m.categoria)===categoriaConvocatoria(categoria)&&nombreGoleadorNormalizado(m.jugadorNombre||m.nombre)===nombreGoleadorNormalizado(nombre));
          const claves=[...new Set(hist.map(m=>m.playerKey))];
          if(claves.length>1){registrarConflicto(auditoriaPorCategoria(categoria),'Varias fichas históricas: revisar antes de vincular',dorsal,[nombre]);continue;}
          const clave=claves[0]||clavePlantillaPremios({nombre,categoria,dorsal});
          if(clave&&!jugadoresPorClave.has(clave)){candidatosSinCuenta.set(clave,{nombre,categoria,dorsal:hist.find(m=>m.playerKey===clave)?.dorsal||dorsal,clave,dorsalVariable:exacto||lista.length>1,soloExacto:exacto||lista.length>1});const f=auditoriaPorCategoria(categoria);if(f)f.identidadesSinCuenta++;}
        }
      }
      for (const item of resumenGolesValidado) {
        const jugador = jugadoresPorId.get(item.jugadorId);
        if (!jugador || jugador.clave !== item.playerKey || !jugadoresPorClave.get(jugador.clave)) {
          if (objetivo) return res.status(409).json({error:'La identidad del jugador no coincide con la plantilla oficial. No se han concedido reconocimientos.'});
          continue;
        }
        const categoriaActa = Object.keys(CATEGORIAS_RETOS).find(k=>categoriaConvocatoria(CATEGORIAS_RETOS[k])===categoriaConvocatoria(jugador.categoria));
        if (!categoriaActa) {
          if (objetivo) return res.status(409).json({error:'Categoría deportiva no reconocida. No se han concedido reconocimientos.'});
          continue;
        }
        const evidencias = new Map(), repetidas = new Set();
        const categoriaJugadorPremios = categoriaConvocatoria(jugador.categoria);
        for (const p of actasPremios) {
          const catPartido=categoriaConvocatoria(p?.categoria);
          if (catPartido!==categoriaJugadorPremios && !(categoriaActa==='valenta'&&catPartido==='copa valenta|f')) continue;
          const acta = String(p?.codActa || '').trim();
          if (!acta) continue;
          const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO),campana=fecha?temporadaReto(fecha):'';
          if(!campana||campana<'2026/27'||campana>temporadaActual)continue;
          const dorsalVariable=process.env.VERCEL_ENV==='preview'&&nombreCompletoActas(jugador.nombre)&&[...jugadoresPorId.values()].filter(j=>categoriaConvocatoria(j.categoria)===categoriaJugadorPremios&&nombreAbreviadoCompatible(j.nombre,jugador.nombre)).length===1;
          const evidencia = evidenciaParaMedallas(p,categoriaActa,campana,hoyPremios,jugador,{dorsalVariable});
          const firma=e=>e?JSON.stringify([e.fecha,e.rival||'',e.gf,e.gc,e.participacion,e.goles,e.porteroConfirmado===true,e.sorpresas||[]]):'null';
          if(evidencias.has(acta)&&firma(evidencias.get(acta))!==firma(evidencia)){repetidas.add(acta);continue;}
          evidencias.set(acta,evidencia);
        }
        const golesOficiales = [...evidencias].reduce((total,[acta,e])=>total+(!repetidas.has(acta)&&e?.temporada===temporadaActual&&Number.isInteger(e.goles)?e.goles:0),0);
        if (objetivo === jugador.id) golesOficialesObjetivo = golesOficiales;
        const grupo = {
          jugadorId: jugador.id, playerKey: item.playerKey, nombre: jugador.nombre,
          categoria: jugador.categoria, temporada: temporadaActual,
          ultimaFecha: new Date().toISOString()
        };
        const actasJugador=[...evidencias].filter(([acta])=>!repetidas.has(acta)).map(([,e])=>e).filter(Boolean);
        registrarProgreso(grupo,actasJugador);
        for(const h of hitosAutomaticosActas(actasJugador,temporadaActual)){
          if(crearAutomatica(grupo,h.medallaId,h.motivo,h)&&/^(primer-gol|goleador-\d+)$/.test(h.medallaId))nuevasGoles++;
        }

      }

      // Conceder hitos a identidades federativas sin cuenta, únicamente en pruebas.
      for(const jugador of candidatosSinCuenta.values()) {
        const cat=Object.keys(CATEGORIAS_RETOS).find(k=>categoriaConvocatoria(CATEGORIAS_RETOS[k])===categoriaConvocatoria(jugador.categoria));
        const evidencias=new Map(), conflictos=new Set();
        for(const p of actasPremios){
          const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO),campana=fecha?temporadaReto(fecha):'';
          if(!campana||campana<'2026/27'||campana>temporadaActual)continue;
          const e=evidenciaParaMedallas(p,cat,campana,hoyPremios,jugador,{dorsalVariable:jugador.dorsalVariable,soloExacto:jugador.soloExacto});
          if(!e) continue;
          const firma=v=>JSON.stringify([v.fecha,v.rival||'',v.gf,v.gc,v.participacion,v.goles,v.porteroConfirmado===true,v.sorpresas||[]]);
          if(evidencias.has(e.acta)&&firma(evidencias.get(e.acta))!==firma(e)) conflictos.add(e.acta);
          evidencias.set(e.acta,e);
        }
        const grupo={jugadorId:'',playerKey:jugador.clave,nombre:jugador.nombre,categoria:jugador.categoria,dorsal:jugador.dorsal,temporada:temporadaActual,ultimaFecha:hoyPremios};
        const actasJugador=[...evidencias].filter(([acta])=>!conflictos.has(acta)).map(([,e])=>e);
        registrarProgreso(grupo,actasJugador);
        for(const h of hitosAutomaticosActas(actasJugador,temporadaActual)){
          if(crearAutomatica(grupo,h.medallaId,h.motivo,h)&&/^(primer-gol|goleador-\d+)$/.test(h.medallaId))nuevasGoles++;
        }
      }

      for(const p of nuevas){const f=auditoriaPorCategoria(p.categoria);if(f)f.premiosPendientes++;}
      const completar=[...metadatosHitos.values()];
      // Confirmación recalculada en servidor: no se aceptan propuestas ni méritos del cliente.
      const huella=createHash('sha256').update(JSON.stringify([
        nuevas.map(p=>[p.id,p.jugadorId,p.playerKey,p.medallaId,p.temporada,p.motivo,p.codActa||'',p.fechaPartido||'',p.rival||'',p.jornada||'']).sort((a,b)=>a[0].localeCompare(b[0])),
        [...metadatosHitos.entries()].map(([id,v])=>[id,v.datos]).sort((a,b)=>a[0].localeCompare(b[0]))
      ])).digest('hex');
      const revision={categorias:auditoriaCategorias,progreso:datosProgreso,temporada:temporadaActual,actasDisponibles:actasPremios.length,soloDatosDisponibles:true, ...(!objetivo&&soloPrevisualizar?{auditoriaEscolares:auditarMedallasEscolares(medallasSnap.docs.map(d=>({...d.data(),id:d.id})),actasPremios,temporadaActual,hoyPremios)}:{})};
      if(soloPrevisualizar)return res.status(200).json({ok:true,soloPrevisualizar:true,huella,nuevas:nuevas.length,nuevasGoles,metadatosPendientes:completar.length,revision,propuestas:nuevas.map(({creadoEn,...p})=>p)});
      if(huellaPrevia&&huellaPrevia!==huella)return res.status(409).json({error:'Los méritos han cambiado desde la vista previa. Repite la comprobación antes de conceder premios.'});
      await registrarAuditoriaSeguridad(db, {actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'actualizar_medallas_automaticas',resource:'medallas_jugadores',resourceId:objetivo||'calculo'});
      // Completar únicamente campos ausentes, sin modificar premios históricos.
      for(let inicio=0;inicio<completar.length;inicio+=450){
        const batch=db.batch();
        for(const {ref,datos} of completar.slice(inicio,inicio+450))batch.update(ref,datos);
        await batch.commit();
      }
      // batch.create evita sobrescribir un reconocimiento preexistente ante concurrencia.
      for (let inicio = 0; inicio < nuevas.length; inicio += 450) {
        const batch = db.batch();
        for (const premio of nuevas.slice(inicio, inicio + 450)) {
          const { id, ...datos } = premio;
          batch.create(db.collection('medallas_jugadores').doc(id), datos);
        }
        await batch.commit();
      }
      if (nuevas.length) await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'crear_medallas_automaticas', resource:'medallas_jugadores', resourceId:String(nuevas.length) });
      return res.status(200).json({
        ok: true, nuevas: nuevas.length, nuevasGoles, golesOficialesObjetivo, revision,
        ...(objetivo ? {reconocimientosNuevos:[
          ...medallasSnap.docs.filter(d=>{
            const p=d.data()||{};
            return p.jugadorId ? String(p.jugadorId)===objetivo : vinculosFederativos.get(d.id)?.id===objetivo||Boolean(claveObjetivo&&String(p.playerKey||'')===claveObjetivo);
          }).map(d=>({...d.data(),...(metadatosHitos.get(d.id)?.datos||{}),id:d.id,jugadorId:objetivo})),
          ...nuevas.map(({creadoEn,...premio})=>premio)
        ]} : {}),
        totalCalculadas: grupos.size, jugadoresGolesCalculados: jugadoresGolesUnicos.size
      });
    }

    if (req.method === 'POST' && req.body?.action === 'eliminar-medalla-retirada') {
      const user = await authorizeAttendance(req, auth, true);
      const profileId = String(user.management?.profileId || '');
      if (user.error || !['directiva','dani','sergio'].includes(profileId)) return res.status(403).json({error:'Solo Directiva puede eliminar reconocimientos.'});
      const registroId = String(req.body?.registroId || '').trim();
      if (!/^[a-zA-Z0-9_-]{1,180}$/.test(registroId)) return res.status(400).json({error:'Reconocimiento no válido.'});
      const ref = db.collection('medallas_jugadores').doc(registroId);
      const estado = await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) return 404;
        if (snap.data()?.archivado !== true || snap.data()?.origen !== 'manual') return 409;
        tx.delete(ref);
        return 200;
      });
      if (estado !== 200) return res.status(estado).json({error:'Solo se pueden eliminar reconocimientos manuales retirados que existan.'});
      await registrarAuditoriaSeguridad(db, {actorUid:user.uid, actorProfileId:profileId, actorRole:user.management.rol, action:'eliminar_medalla_retirada', resource:'medallas_jugadores', resourceId:registroId});
      return res.status(200).json({ok:true, registroId});
    }

    if (req.method === 'POST' && req.body?.action === 'comprobar-reconocimiento') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !['directiva','dani','sergio'].includes(String(user.management?.profileId || ''))) return res.status(403).json({error:'Consulta reservada a gestión autorizada.'});
      const resultado = await comprobarReconocimiento(db, req.body?.referencia, () => true);
      return res.status(200).json(resultado);
    }

    if (req.method === 'POST' && ['conceder-medalla', 'revocar-medalla'].includes(String(req.body?.action || ''))) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const profileId = String(user.management?.profileId || '');
      if (!['directiva', 'dani', 'sergio'].includes(profileId)) {
        return res.status(403).json({ error: 'Solo Directiva y entrenadores pueden gestionar reconocimientos.' });
      }
      if (req.body.action === 'revocar-medalla') {
        const registroId = String(req.body?.registroId || '').trim();
        if (!/^[a-zA-Z0-9_-]{1,180}$/.test(registroId)) return res.status(400).json({ error: 'El reconocimiento seleccionado no es válido.' });
        const ref = db.collection('medallas_jugadores').doc(registroId);
        const actual = await ref.get();
        if (!actual.exists) return res.status(404).json({ error: 'El reconocimiento ya no existe.' });
        const datos = actual.data() || {};
        if (datos.archivado) return res.status(200).json({ ok: true, archivado: true, registroId });
        if (!['directiva', 'dani', 'sergio'].includes(profileId) && String(datos.concedidoPorPerfil || '') !== profileId) {
          return res.status(403).json({ error: 'Solo Directiva o quien concedió este premio puede retirarlo.' });
        }
        await ref.update({
          archivado: true, retiradoPor: user.management.nombre,
          retiradoPorPerfil: profileId, retiradoEn: FieldValue.serverTimestamp(),
          actualizadoEn: FieldValue.serverTimestamp()
        });
        await registrarAuditoriaSeguridad(db, { actorUid: user.uid, actorProfileId: profileId, actorRole: user.management.rol, action: 'retirar_medalla', resource: 'medallas_jugadores', resourceId: registroId });
        return res.status(200).json({ ok: true, archivado: true, registroId });
      }

      const catalogoValido = new Set([
        ...CONMEMORACIONES.map(m=>m.id),
        'goleador', 'muro-defensivo', 'guante-oro', 'mvp', 'nunca-se-rinde',
        'superacion', 'progreso-mes', 'entrenamiento-ejemplar', 'mejor-companero',
        'espiritu-equipo', 'juego-limpio', 'respeto', 'siempre-presente',
        'puntualidad', 'constancia', 'compromiso', 'primer-gol', 'debut',
        'primer-partido', 'leyenda-altamira', 'orgullo-club',
        'sangre-azul', 'hermandad-altamira', 'corazon-indomable', 'ejemplo-altamira', 'defensor-escudo', 'altamira-para-siempre', 'leyenda-familia-altamira', 'adn-altamira',
        'premio-entrenador', 'reconocimiento-directiva',
        'goleador-5', 'goleador-10', 'goleador-15', 'goleador-20',
        'progreso-temporada', 'jugador-regular', 'parada-decisiva',
        'porteria-cero', 'hat-trick', 'compromiso-colectivo', 'espiritu-altamira',
        'estrella-emergente', 'liderazgo-positivo', 'reflejos-acero', 'muro-altamira',
        'guardian-equipo', 'equipo-unido', 'ejemplo-deportivo', 'orgullo-equipo',
        'partidos-10', 'partidos-25', 'partidos-50', 'partidos-100',
        'temporada-completada', 'tres-temporadas', 'embajador-altamira',
        'mejor-jugador-temporada', 'mejor-portero-temporada', 'revelacion-temporada',
        'jugador-semana', 'jugador-mes', 'trofeo-vestuario-semanal', 'mvp-jornada', 'esfuerzo-jornada', 'companero-jornada', ...Object.keys(LEGENDARIOS), ...Object.keys(SORPRESAS)
      ]);
      const premiosSoloDirectiva = new Set([
        ...CONMEMORACIONES.map(m=>m.id),
        'compromiso-colectivo', 'espiritu-altamira', 'reconocimiento-directiva',
        'orgullo-club', 'leyenda-altamira', 'orgullo-equipo', 'embajador-altamira',
        'sangre-azul', 'hermandad-altamira', 'corazon-indomable', 'ejemplo-altamira', 'defensor-escudo', 'altamira-para-siempre', 'leyenda-familia-altamira', 'adn-altamira'
      ]);
      const jugadorId = String(req.body?.jugador?.id || '').trim();
      const medallaId = String(req.body?.medallaId || '').trim();
      const motivo = String(req.body?.motivo || '').trim().slice(0, 300);
      if (!/^[a-zA-Z0-9_-]{1,180}$/.test(jugadorId) || !catalogoValido.has(medallaId) || motivo.length < 5) {
        return res.status(400).json({ error: 'El jugador, la medalla o el motivo no son válidos.' });
      }
      if (esMedallaAutomatica(medallaId)) return res.status(400).json({error:'Este reconocimiento se concede automáticamente al comprobar los registros deportivos.'});
      if (premiosSoloDirectiva.has(medallaId) && !['directiva', 'dani', 'sergio'].includes(profileId)) {
        return res.status(403).json({ error: 'Este reconocimiento especial solo puede concederlo la Directiva.' });
      }
      if (CONMEMORACIONES.some(m=>m.id===medallaId) && motivo.length<30) return res.status(400).json({error:'Describe la conmemoración acreditada en al menos 30 caracteres.'});
      const distincionesFamilia = new Set(['sangre-azul','hermandad-altamira','corazon-indomable','ejemplo-altamira','defensor-escudo','altamira-para-siempre','leyenda-familia-altamira']);
      if (distincionesFamilia.has(medallaId) && motivo.length < 30) {
        return res.status(400).json({error:'Explica la acción o trayectoria acreditada en al menos 30 caracteres para esta distinción especial.'});
      }
      const jugadorSnap = await db.collection('plantilla').doc(jugadorId).get();
      if (!jugadorSnap.exists) return res.status(404).json({ error: 'El jugador ya no figura en la plantilla del club.' });
      const jugador = jugadorSnap.data() || {};
      if (!String(jugador.nombre || '').trim() || !String(jugador.categoria || '').trim() ||
          /directiva|entrenador/i.test(String(jugador.rol || ''))) {
        return res.status(400).json({ error: 'Solo se pueden conceder medallas a jugadores y jugadoras de la plantilla.' });
      }
      const nombre = String(jugador.nombre).trim().slice(0, 100);
      const categoria = String(jugador.categoria).trim().slice(0, 100);
      const playerKey = String(req.body?.jugador?.playerKey || '').trim().slice(0, 180);
      if (!playerKey) return res.status(400).json({ error: 'No se pudo identificar la ficha deportiva del jugador.' });
      const temporada = (() => {
        const now = new Date();
        const year = now.getUTCFullYear();
        return now.getUTCMonth() >= 6 ? year + '/' + String(year + 1).slice(-2) : (year - 1) + '/' + String(year).slice(-2);
      })();
      const semanales = new Set(['jugador-semana','trofeo-vestuario-semanal']);
      const porPartido = new Set(['mvp-jornada','esfuerzo-jornada','companero-jornada','legendario-debut-gol',...Object.keys(SORPRESAS)]);
      const periodica = semanales.has(medallaId)||medallaId==='jugador-mes'||porPartido.has(medallaId);
      if ((periodica||medallaId==='mejor-jugador-temporada')&&motivo.length<30) return res.status(400).json({error:'Justifica la valoración deportiva y de valores con al menos 30 caracteres.'});
      if(periodica){
        const ahora=new Date();
        const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(ahora);
        let periodo='', alcance='', partidoDatos={};
        if(semanales.has(medallaId)){
          const lunes=new Date(hoy+'T12:00:00Z');lunes.setUTCDate(lunes.getUTCDate()-(lunes.getUTCDay()+6)%7);
          periodo=lunes.toISOString().slice(0,10);alcance='semana';
        }else if(medallaId==='jugador-mes'){periodo=hoy.slice(0,7);alcance='mes';}
        else {
          const partidoId=cleanPartidoId(req.body?.partidoId);
          if(!partidoId)return res.status(400).json({error:'Selecciona un encuentro disputado.'});
          const snap=await db.collection('partidos').doc(partidoId).get(), p=snap.data();
          const raw=String(p?.fecha||p?.fechaPartido||p?.fechaISO||'').trim();
          const local=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);
          const fecha=local?local[3]+'-'+local[2].padStart(2,'0')+'-'+local[1].padStart(2,'0'):/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw:'';
          const f=new Date(fecha+'T12:00:00Z');
          const acta=String(p?.codActa||'').trim();
          const inicio=Number(temporada.slice(0,4));
          if(!snap.exists||!convocatoriaCompatible(p,jugador)||!fecha||!Number.isFinite(f.getTime())||f.toISOString().slice(0,10)!==fecha||fecha>hoy||fecha<inicio+'-07-01'||fecha>(inicio+1)+'-06-30'||!['jugado','jugados'].includes(p?.estado)||p?.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad/i.test(String(p?.estadoFederativoOriginal||''))||!/^\d{1,20}$/.test(acta)||p?.fuenteActa!=='Acta oficial FFCV')return res.status(400).json({error:'El encuentro debe estar disputado, con acta oficial guardada, de la misma categoría y temporada.'});
          if(Object.hasOwn(SORPRESAS,medallaId)||medallaId==='legendario-debut-gol'){
            const clave=Object.keys(CATEGORIAS_RETOS).find(k=>categoriaConvocatoria(CATEGORIAS_RETOS[k])===categoriaConvocatoria(jugador.categoria));
            const evidencia=extraerEvidenciaRecord(p,clave,temporada,hoy,jugador);
            if(medallaId==='legendario-debut-gol'){
              // La condición de debut requiere constatación documental humana; el gol se comprueba por acta.
              if(!evidencia||evidencia.participacion==='no_disputada'||!Number.isInteger(evidencia.goles)||evidencia.goles<1||req.body?.debutConfirmado!==true)return res.status(400).json({error:'Acredita documentalmente el debut y el gol propio en el encuentro.'});
              const archivo=await db.collection('records_altamira').doc(temporada.replace('/','-')).collection('jugadores').doc(jugadorId).collection('evidencias').limit(201).get();
              if(archivo.size>200||archivo.docs.some(d=>d.data().fecha<fecha&&(d.data().participacion==='confirmada'||d.data().goles>0)))return res.status(409).json({error:'Hay participación anterior archivada o el historial requiere revisión.'});
            }else if(!sorpresaVerificada(medallaId,p,evidencia,jugador))return res.status(400).json({error:'El acta no acredita el criterio de esta distinción.'});
          }
          alcance='partido';periodo=acta;partidoDatos={partidoId,codActa:acta,fechaPartido:fecha,rival:String(p.rival||'').slice(0,100),jornada:String(p.jornada||'').slice(0,20)};
        }
        const id='periodico_'+createHash('sha256').update(JSON.stringify(medallaId==='legendario-debut-gol'?[jugadorId,medallaId,'trayectoria']:[jugadorId,medallaId,temporada,alcance,periodo])).digest('hex');
        const ref=db.collection('medallas_jugadores').doc(id);
        const guardado=await db.runTransaction(async tx=>{
          const previo=await tx.get(ref);
          if(previo.exists)return false;
          tx.create(ref,{jugadorId,playerKey,jugadorNombre:nombre,categoria,medallaId,motivo,modalidad:'entrenador',temporada,origen:'manual',archivado:false,concedidoPor:user.management.nombre,concedidoPorPerfil:profileId,fecha:ahora.toISOString(),alcance,periodo,...partidoDatos,creadoEn:FieldValue.serverTimestamp()});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:profileId,actorRole:user.management.rol,action:'conceder_medalla_periodica',resource:'medallas_jugadores',resourceId:id,createdAt:FieldValue.serverTimestamp()});
          return true;
        });
        if(!guardado)return res.status(409).json({error:'Ya existe un reconocimiento de este tipo para el jugador en este periodo o partido, incluso si fue retirado.'});
        return res.status(201).json({ok:true,registroId:id,temporada,alcance,periodo});
      }
      if(['legendario-tres-hattricks','legendario-cinco-temporadas'].includes(medallaId)){
        if(motivo.length<30)return res.status(400).json({error:'Justifica la distinción legendaria.'});
        if(medallaId==='legendario-tres-hattricks'){
          const snap=await db.collection('records_altamira').doc(temporada.replace('/','-')).collection('jugadores').doc(jugadorId).collection('evidencias').limit(201).get();
          if(snap.size>200||Number(resumirRecords(snap.docs.map(d=>d.data()),true).records.find(r=>r.id==='hat-tricks')?.valor||0)<3)return res.status(400).json({error:'Se requieren tres hat-tricks de actas distintas, archivadas y concordantes.'});
        }else{
          const snap=await db.collection('medallas_jugadores').where('jugadorId','==',jugadorId).limit(501).get();
          const temporadas=new Set(snap.docs.map(d=>d.data()).filter(m=>!m.archivado&&m.medallaId==='temporada-completada'&&m.origen==='manual'&&m.concedidoPorPerfil&&temporadaValidaReto(m.temporada)&&m.temporada<=temporada).map(m=>m.temporada));
          if(snap.size>500||temporadas.size<5)return res.status(400).json({error:'Se requieren cinco temporadas distintas completadas y acreditadas.'});
        }
        const id='legendario_'+createHash('sha256').update(JSON.stringify([jugadorId,medallaId,medallaId==='legendario-cinco-temporadas'?'trayectoria':temporada])).digest('hex'),ref=db.collection('medallas_jugadores').doc(id);
        const guardado=await db.runTransaction(async tx=>{
          const anterior=await tx.get(ref);if(anterior.exists)return false;
          tx.create(ref,{jugadorId,playerKey,jugadorNombre:nombre,categoria,medallaId,motivo,modalidad:'directiva',temporada,origen:'manual',archivado:false,concedidoPor:user.management.nombre,concedidoPorPerfil:profileId,fecha:new Date().toISOString(),creadoEn:FieldValue.serverTimestamp()});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:profileId,action:'conceder_legendario',resource:'medallas_jugadores',resourceId:id,createdAt:FieldValue.serverTimestamp()});
          return true;
        });
        return guardado?res.status(201).json({ok:true,registroId:id,temporada}):res.status(409).json({error:'La distinción ya está registrada.'});
      }
      // Serializa concesiones manuales por jugador, tipo y temporada. Conserva los
      // documentos históricos y permite una nueva concesión tras archivar la anterior.
      const medallas=db.collection('medallas_jugadores');
      const claveConcesion=createHash('sha256').update(JSON.stringify([jugadorId,medallaId,temporada])).digest('hex');
      const control=db.collection('medallas_concesiones_control').doc(claveConcesion);
      const nueva=medallas.doc();
      const resultado=await db.runTransaction(async tx=>{
        // Leer el mismo documento de control garantiza que dos operaciones
        // concurrentes se serialicen, incluso si todavía no existe una medalla.
        await tx.get(control);
        const existentes=await tx.get(medallas.where('jugadorId','==',jugadorId).limit(501));
        if(existentes.size>500)return 'limite';
        const registros=existentes.docs.map(d=>d.data()||{});
        if(medallaId==='adn-altamira'){
          const requeridas=['nunca-se-rinde','superacion','espiritu-equipo','respeto','compromiso'];
          const acreditadas=new Set(registros.filter(m=>!m.archivado&&m.origen==='manual'&&m.concedidoPorPerfil&&m.temporada===temporada&&typeof m.motivo==='string'&&m.motivo.trim().length>=5).map(m=>m.medallaId));
          if(motivo.length<30||!requeridas.every(id=>acreditadas.has(id)))return 'adn';
        }
        if(registros.some(m=>!m.archivado&&m.origen==='manual'&&String(m.medallaId||'')===medallaId&&String(m.temporada||'')===temporada))return 'duplicada';
        tx.create(nueva,{
          jugadorId,playerKey,jugadorNombre:nombre,categoria,medallaId,motivo,
          modalidad:premiosSoloDirectiva.has(medallaId)?'directiva':'entrenador',
          temporada,origen:'manual',archivado:false,
          concedidoPor:user.management.nombre,concedidoPorPerfil:profileId,
          fecha:new Date().toISOString(),creadoEn:FieldValue.serverTimestamp()
        });
        tx.set(control,{registroId:nueva.id,actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:profileId,actorRole:user.management.rol,action:'conceder_medalla',resource:'medallas_jugadores',resourceId:nueva.id,createdAt:FieldValue.serverTimestamp()});
        return 'ok';
      });
      if(resultado==='limite')return res.status(409).json({error:'El historial de este jugador supera el límite seguro. Requiere revisión antes de conceder premios.'});
      if(resultado==='adn')return res.status(400).json({error:'ADN Altamira requiere los cinco reconocimientos de valores de la temporada y una motivación de al menos 30 caracteres.'});
      if(resultado==='duplicada')return res.status(409).json({error:'Este jugador ya tiene esa medalla en la temporada actual.'});
      return res.status(201).json({ok:true,registroId:nueva.id,temporada});
    }

    // La autorización existente se reutiliza por temporada. No se confía en datos del cliente.
    async function consentimientoGrupalComprobado(tx, registro, temporada, hoy, perfil){
      const solicitudes=db.collection('autorizaciones_familiares_privadas').doc(registro.perfilId).collection('solicitudes');
      const snap=await tx.get(solicitudes.where('finalidad','==','mentoria_deportiva').limit(21));
      if(snap.size>20)return false;
      for(const doc of snap.docs){
        const solicitud=doc.data();
        if(solicitud.estado!=='aprobada_sin_acceso'||!/^[A-Za-z0-9]{20}$/.test(String(solicitud.revisionId||'')))continue;
        const c=(await tx.get(doc.ref.collection('consentimientos_mentoria').doc(temporada.replace('/','-')))).data();
        if(!c||c.estado!=='vigente')continue;
        const revision=(await tx.get(db.collection('revisiones_representacion_privadas').doc(registro.perfilId).collection('revisiones').doc(solicitud.revisionId))).data();
        if(!revision||revision.contactoId!==solicitud.contactoId)continue;
        const contacto=revision.contactoId==='principal'?(await tx.get(db.collection('contactos_tutores_privados').doc(registro.perfilId))).data():(await tx.get(db.collection('contactos_familiares_adicionales').doc(registro.perfilId))).data()?.contactos?.find(t=>t.id===revision.contactoId);
        if(!contacto?.verificado||!['madre','padre','tutor_legal'].includes(contacto.relacion))continue;
        const huellaContactoActual=createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex');
        if(consentimientoMentoriaVigente({consentimiento:c,solicitud:{...solicitud,id:doc.id},revision:{...revision,id:solicitud.revisionId},perfil,huellaContactoActual,temporada,hoy}))return true;
      }
      return false;
    }

    // La validación histórica no equivale a autorización vigente. Comprobar también en cada consulta.
    async function mentoriaDisponible(tx,x,categoria,temporada,hoy){
      if(!x||!x.perfilId||!x.uid||!cleanPartidoId(x.jugadorId)||x.categoria!==categoria||x.temporada!==temporada||temporadaReto(hoy)!==temporada)return false;
      const p=(await tx.get(db.collection('perfiles').doc(x.perfilId))).data(),f=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(x.perfilId))).data();
      const fecha=fechaReto(f?.fechaNacimiento);
      if(p?.rol!=='Jugador'||p.authUid!==x.uid||f?.authUid!==x.uid||!fecha||fecha>hoy||f.fechaVerificada!==fecha)return false;
      const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(x.perfilId))).data(),v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(x.jugadorId))).data(),j=(await tx.get(db.collection('plantilla').doc(x.jugadorId))).data();
      if(inv?.estado!=='activo'||inv.jugadorId!==x.jugadorId||v?.estado!=='activo'||v.perfilId!==x.perfilId||v.authUid!==x.uid||!j||/directiva|entrenador|reserva|delegado/i.test(String(j.rol||''))||categoriaConvocatoria(j.categoria)!==categoriaConvocatoria(CATEGORIAS_RETOS[categoria]))return false;
      const edad=Number(hoy.slice(0,4))-Number(fecha.slice(0,4))-(hoy.slice(5)<fecha.slice(5)?1:0);
      return edad>=18||await consentimientoGrupalComprobado(tx,x,temporada,hoy,p);
    }

    // Vida deportiva: acceso individual vinculado y gestión separada, sin chat ni listas públicas.
    if((req.method==='GET'&&req.query?.tipo==='vida-altamira')||(req.method==='POST'&&req.body?.action==='vida-altamira')){
      const escribir=req.method==='POST',q=escribir?req.body:req.query,user=await authorizeAttendance(req,auth,false);
      if(user.error)return res.status(403).json({error:user.error});
      const gestion=['directiva','dani','sergio'].includes(user.management?.profileId);
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const temporada=String(q.temporada||''),tipo=String(q.ambito||''),op=String(q.operacion||'');
      if(!temporadaValidaReto(temporada)||!['historia','suenos','etapas','gratitud','arenga','mentoria'].includes(tipo)||(escribir&&temporada!==temporadaReto(hoy)))return res.status(400).json({error:'Ámbito o temporada no válidos.'});
      let jugadorId='',perfilId='',jugador=null,categoria='';
      if(!gestion){
        if(user.management)return res.status(403).json({error:'Perfil no autorizado.'});
        const perfiles=await db.collection('perfiles').where('authUid','==',user.uid).limit(2).get();
        if(perfiles.size!==1||perfiles.docs[0].data().rol!=='Jugador')return res.status(403).json({error:'Se requiere una ficha individual vinculada.'});
        perfilId=perfiles.docs[0].id;
        const inv=(await db.collection('vinculos_convocatorias_perfiles').doc(perfilId).get()).data();
        jugadorId=cleanPartidoId(inv?.jugadorId);
        if(!jugadorId||inv?.estado!=='activo')return res.status(403).json({error:'Ficha no vinculada.'});
        const v=(await db.collection('vinculos_convocatorias_privados').doc(jugadorId).get()).data();
        if(v?.estado!=='activo'||v.perfilId!==perfilId||v.authUid!==user.uid)return res.status(403).json({error:'Vínculo no autorizado.'});
        const j=await db.collection('plantilla').doc(jugadorId).get();jugador=j.data();
        if(!j.exists||/directiva|entrenador|reserva|delegado/i.test(String(jugador?.rol||'')))return res.status(403).json({error:'Ficha deportiva no disponible.'});
        categoria=Object.keys(CATEGORIAS_RETOS).find(k=>categoriaConvocatoria(CATEGORIAS_RETOS[k])===categoriaConvocatoria(jugador.categoria))||'';
      }else{
        categoria=String(q.categoria||'');
      }
      if(tipo==='historia'){
        if(gestion||escribir)return res.status(403).json({error:'Consulta reservada al titular.'});
        const snap=await db.collection('historial_jugadores').where('jugadorId','==',jugadorId).limit(301).get();
        if(snap.size>300)return res.status(409).json({error:'Se requiere paginación del historial.'});
        const registros=snap.docs.map(d=>{const x=d.data();return {id:d.id,tipo:x.tipo,fecha:x.fechaEvento,categoria:x.categoria,categoriaAnterior:x.categoriaAnterior};}).filter(x=>['alta','cambio_categoria','baja'].includes(x.tipo)&&typeof x.fecha==='string'&&temporadaReto(x.fecha.slice(0,10))===temporada&&x.fecha.slice(0,10)<=hoy).sort((a,b)=>b.fecha.localeCompare(a.fecha));
        return res.status(200).json({ok:true,registros});
      }
      if(!Object.hasOwn(CATEGORIAS_RETOS,categoria))return res.status(400).json({error:'Categoría no válida.'});
      if(tipo==='suenos'&&gestion)return res.status(403).json({error:'Los objetivos personales son privados del titular.'});
      const base=db.collection('vida_altamira').doc(temporada.replace('/','-')).collection(tipo);
      const catalogo=({suenos:SUEÑOS_ALTAMIRA,etapas:ETAPAS_ALTAMIRA,gratitud:GRATITUD_ALTAMIRA,arenga:ARENGAS_ALTAMIRA,mentoria:MENTORIA_ALTAMIRA})[tipo];
      if(!escribir){
        let query;
        if(tipo==='arenga')query=base.where('categoria','==',categoria);
        else if(gestion)query=base.where('categoria','==',categoria);
        else if(tipo==='gratitud'){
          const [enviados,recibidos]=await Promise.all([base.where('jugadorId','==',jugadorId).limit(101).get(),base.where('destinatarioId','==',jugadorId).limit(101).get()]);
          if(enviados.size>100||recibidos.size>100)return res.status(409).json({error:'Se requiere paginación de agradecimientos.'});
          const registros=[...enviados.docs.map(d=>({id:d.id,opcion:d.data().opcion,estado:d.data().estado,direccion:'enviado'})),...recibidos.docs.filter(d=>d.data().estado==='validado').map(d=>({id:d.id,opcion:d.data().opcion,estado:'validado',direccion:'recibido'}))];
          return res.status(200).json({ok:true,registros});
        }else query=base.where('jugadorId','==',jugadorId);
        const snap=await query.limit(101).get();
        if(snap.size>100)return res.status(409).json({error:'Se requiere paginación.'});
        const registros=[];
        for(const d of snap.docs){
          const x=d.data();
          if(!gestion&&tipo!=='arenga'&&(x.uid!==user.uid||x.perfilId!==perfilId))continue;
          if(tipo==='arenga'&&(x.estado!=='validado'||x.fechaPartido<hoy))continue;
          let participacionVigente;
          if(tipo==='mentoria'&&x.estado==='validado'){
            participacionVigente=await db.runTransaction(async tx=>{
              const actual=(await tx.get(d.ref)).data();
              return actual?.estado==='validado'&&actual.uid===x.uid&&await mentoriaDisponible(tx,actual,categoria,temporada,hoy);
            });
          }
          registros.push({id:d.id,opcion:x.opcion,estado:x.estado,fecha:x.fecha,partidoId:x.partidoId||'',fechaPartido:x.fechaPartido||'',jornada:x.jornada||'',...(tipo==='mentoria'&&x.estado==='validado'?{participacionVigente:participacionVigente===true}:{}),...(gestion?{jugadorId:x.jugadorId||'',destinatarioId:x.destinatarioId||''}:{})});
        }
        return res.status(200).json({ok:true,registros});
      }
      const opcion=String(q.opcion||'');
      if(!tieneOpcion(catalogo,opcion))return res.status(400).json({error:'Selecciona una opción del catálogo.'});
      if(tipo==='arenga'){
        if(!gestion||op!=='publicar')return res.status(403).json({error:'Solo los responsables pueden publicar arengas.'});
        const partidoId=cleanPartidoId(q.partidoId);
        if(!partidoId)return res.status(400).json({error:'Selecciona un encuentro.'});
        const ref=base.doc(createHash('sha256').update(JSON.stringify([categoria,partidoId,opcion])).digest('hex'));
        const ok=await db.runTransaction(async tx=>{
          const [p,previo]=await Promise.all([tx.get(db.collection('partidos').doc(partidoId)),tx.get(ref)]);
          const x=p.data(),fecha=fechaReto(x?.fecha||x?.fechaPartido||x?.fechaISO);
          if(!p.exists||categoriaConvocatoria(x?.categoria)!==categoriaConvocatoria(CATEGORIAS_RETOS[categoria])||!fecha||fecha<hoy||temporadaReto(fecha)!==temporada||!['pendiente','pendientes','programado','por disputar','por-disputar','por jugar','por-jugar'].includes(String(x?.estado||'').trim().toLowerCase())||x?.estadoFederativoEspecial||/descans|aplaz|suspend|cancel|anulad/i.test([x?.estadoFederativoOriginal,x?.rival,x?.condicion,x?.local,x?.visitante].filter(Boolean).join(' ')))return false;
          if(!previo.exists){
            tx.create(ref,{categoria,temporada,opcion,estado:'validado',fecha:hoy,partidoId,fechaPartido:fecha,jornada:String(x.jornada||'').slice(0,20),autor:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
            tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:'publicar_arenga',resource:'vida_altamira',resourceId:ref.id,createdAt:FieldValue.serverTimestamp()});
          }
          return true;
        });
        return ok?res.status(200).json({ok:true}):res.status(409).json({error:'El encuentro ya no está disponible para publicar.'});
      }
      if(gestion){
        if(!['etapas','gratitud','mentoria'].includes(tipo)||!['validar','cerrar'].includes(op))return res.status(403).json({error:'Operación reservada al titular o no permitida.'});
        const id=String(q.registroId||'');if(!/^[a-f0-9]{64}$/.test(id))return res.status(400).json({error:'Registro no válido.'});
        const ref=base.doc(id);
        const ok=await db.runTransaction(async tx=>{
          const anterior=await tx.get(ref),x=anterior.data();
          if(!anterior.exists||x.categoria!==categoria||x.opcion!==opcion||!transicionVoluntaria(x.estado,op))return false;
          if(op==='validar'&&tipo==='mentoria'){
            const cred=(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()?.credenciales?.[user.management.profileId];
            if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(user.management.sessionVersion||0)||!await mentoriaDisponible(tx,x,categoria,temporada,hoy))return false;
          }
          const estado=op==='validar'?'validado':'cerrado';
          tx.update(ref,{estado,actualizadoEn:FieldValue.serverTimestamp()});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:'vida_'+tipo+'_'+op,resource:'vida_altamira',resourceId:id,createdAt:FieldValue.serverTimestamp()});
          return true;
        });
        return ok?res.status(200).json({ok:true}):res.status(409).json({error:'Estado no disponible. Para mentoría comprueba la vinculación y, en menores, la autorización familiar vigente de la temporada.'});
      }
      if(!['solicitar','retirar'].includes(op))return res.status(403).json({error:'Operación no autorizada.'});
      let destinatarioId='',periodo='';
      if(tipo==='gratitud'){
        destinatarioId=cleanPartidoId(q.destinatarioId);
        if(!destinatarioId||destinatarioId===jugadorId)return res.status(400).json({error:'Selecciona un compañero distinto de ti.'});
        const j=await db.collection('plantilla').doc(destinatarioId).get();
        if(!j.exists||!convocatoriaCompatible({categoria:jugador.categoria},j.data()))return res.status(400).json({error:'El compañero debe pertenecer a tu categoría.'});
        const lunes=new Date(hoy+'T12:00:00Z');lunes.setUTCDate(lunes.getUTCDate()-(lunes.getUTCDay()+6)%7);periodo=lunes.toISOString().slice(0,10);
      }
      const id=createHash('sha256').update(JSON.stringify([jugadorId,tipo,opcion,destinatarioId,periodo])).digest('hex'),ref=base.doc(id);
      const ok=await db.runTransaction(async tx=>{
        const anterior=await tx.get(ref),x=anterior.data();
        if(x&&x.uid!==user.uid)return false;
        if(!transicionVoluntaria(x?.estado,op))return false;
        const estado=op==='retirar'?'retirado':tipo==='suenos'?'validado':'solicitado';
        const evento={estado,fecha:new Date().toISOString()};
        if(!anterior.exists)tx.create(ref,{jugadorId,perfilId,uid:user.uid,categoria,temporada,opcion,destinatarioId,periodo,estado,fecha:hoy,historial:[evento],creadoEn:FieldValue.serverTimestamp()});
        else tx.update(ref,{estado,historial:FieldValue.arrayUnion(evento),actualizadoEn:FieldValue.serverTimestamp()});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,action:'vida_'+tipo+'_'+op,resource:'vida_altamira',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      return ok?res.status(200).json({ok:true}):res.status(409).json({error:'La solicitud ya existe o no puede cambiarse en ese estado.'});
    }

    // Configuración explícita por temporada: 2026/27 permanece fijada; las siguientes requieren confirmación de Directiva.
    if(req.query?.tipo==='normativa-liga-interna'){
      if(!['GET','POST'].includes(req.method))return res.status(405).json({error:'Método no permitido.'});
      if(!destinoOperacionClub(process.env,'normativa-liga-interna'))return res.status(403).json({error:'Acceso no disponible en este entorno.'});
      const escritura=req.method==='POST',user=await authorizeAttendance(req,auth,escritura);
      if(user.error||(escritura?user.management?.profileId!=='directiva':!await perteneceClubPremios(db,user)))return res.status(403).json({error:'Solo Directiva puede modificar la normativa; consulta reservada a miembros vinculados.'});
      const ref=db.collection('normativa_liga_interna').doc('temporadas');
      const proyectar=snap=>({ok:true,reglas:snap.data()?.reglas||{},revision:snap.data()?.revision||0});
      if(!escritura)return res.status(200).json(proyectar(await ref.get()));
      let cambio;try{cambio=validarCambioNormativa(req.body?.temporada,req.body?.categoria,req.body?.modo);}catch(e){return res.status(400).json({error:e.message});}
      if(!Number.isSafeInteger(req.body?.revision)||req.body.revision<0)return res.status(400).json({error:'Actualiza la configuración antes de modificarla.'});
      const resultado=await db.runTransaction(async tx=>{
        const anterior=proyectar(await tx.get(ref));
        if(anterior.revision!==req.body.revision)return null;
        const {temporada,categoria,modo}=cambio;
        if(anterior.reglas[temporada]?.[categoria]===modo)return anterior;
        const reglas={...anterior.reglas,[temporada]:{...anterior.reglas[temporada],[categoria]:modo}},revision=anterior.revision+1;
        tx.set(ref,{reglas,revision,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.profileId});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'actualizar_normativa_liga',resource:'normativa_liga_interna',resourceId:temporada+'_'+categoria,createdAt:FieldValue.serverTimestamp()});
        return {ok:true,reglas,revision};
      });
      return resultado?res.status(200).json(resultado):res.status(409).json({error:'La configuración cambió; vuelve a consultar antes de guardar.'});
    }

    // Archivo interno separado de los marcadores y actas FFCV.
    if(req.query?.tipo==='resultados-internos-liga'){
      if(!['GET','POST'].includes(req.method))return res.status(405).json({error:'Método no permitido.'});
      if(!destinoOperacionClub(process.env,'resultados-internos-liga'))return res.status(403).json({error:'Acceso no disponible en este entorno.'});
      const escritura=req.method==='POST',user=await authorizeAttendance(req,auth,escritura);
      if(user.error||(!escritura&&!await perteneceClubPremios(db,user))||(escritura&&!esGestionCompartida(user.management?.profileId)))return res.status(403).json({error:'Acceso reservado a miembros vinculados; solo gestión y entrenadores pueden editar.'});
      const temporada=String(req.query.temporada||''),categoria=categoriaEscolar(req.query.categoria);
      const archivo=await archivoLigaInterna(db,temporada,categoria);
      if(!archivo)return res.status(400).json({error:'No existe una configuración formativa para esta temporada y categoría.'});
      const {id,ref,proyectar}=archivo;
      if(!escritura)return res.status(200).json(proyectar(await ref.get()));
      let nuevos;
      try{nuevos=validarResultadosInternos(req.body?.resultados);if(nuevos.some(f=>!fuenteExternaValida(f,categoria,temporada)))throw Error('Resultado externo no coincide con la fuente registrada o con esta categoría.');}catch(e){return res.status(400).json({error:e.message});}
      if(!Number.isSafeInteger(req.body?.revision)||req.body.revision<0)return res.status(400).json({error:'Revisión inválida. Actualiza el archivo.'});
      const resultado=await db.runTransaction(async tx=>{
        const anterior=proyectar(await tx.get(ref));
        if(anterior.revision!==req.body.revision)return {conflicto:true};
        let registros;try{registros=fusionarResultadosInternos(anterior.registros,nuevos)}catch(e){return {error:e.message};}
        if(JSON.stringify(registros)===JSON.stringify(anterior.registros))return anterior;
        const revision=anterior.revision+1;
        tx.set(ref,{temporada,categoria,registros,revision,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.profileId});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'guardar_resultados_internos',resource:'resultados_internos_liga',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return {ok:true,revision,registros};
      });
      if(resultado.conflicto)return res.status(409).json({error:'Otro responsable ha actualizado los resultados. Consulta de nuevo antes de guardar.'});
      if(resultado.error)return res.status(400).json({error:resultado.error});
      return res.status(200).json(resultado);
    }

    // Archivo histórico de evidencias de acta. Sin lecturas periódicas ni escrituras automáticas.
    if ((req.method==='GET'&&String(req.query?.tipo||'')==='records-altamira')||(req.method==='POST'&&req.body?.action==='guardar-evidencia-record')){
      const escritura=req.method==='POST',user=await authorizeAttendance(req,auth,escritura);
      if(user.error)return res.status(403).json({error:user.error});
      const gestion=['directiva','dani','sergio'].includes(user.management?.profileId),q=escritura?req.body:req.query;
      const temporada=String(q.temporada||''),categoria=String(q.categoria||''),individual=q.ambito==='individual';
      if(!temporadaValidaReto(temporada)||!['individual','colectivo'].includes(q.ambito)||(!individual&&!Object.hasOwn(CATEGORIAS_RETOS,categoria)))return res.status(400).json({error:'Temporada, ámbito o categoría no válidos.'});
      if(!escritura&&!individual&&!await perteneceClubPremios(db,user))return res.status(403).json({error:'Consulta reservada a miembros del club con ficha vinculada.'});
      let jugadorId='';
      if(individual){
        if(gestion){jugadorId=cleanPartidoId(q.jugadorId);}
        else{
          const perfiles=await db.collection('perfiles').where('authUid','==',user.uid).limit(2).get();
          if(perfiles.size!==1||perfiles.docs[0].data().rol!=='Jugador')return res.status(403).json({error:'No hay ficha propia vinculada.'});
          const perfil=perfiles.docs[0],inverso=(await db.collection('vinculos_convocatorias_perfiles').doc(perfil.id).get()).data();
          jugadorId=cleanPartidoId(inverso?.jugadorId);
          if(!jugadorId||inverso?.estado!=='activo')return res.status(403).json({error:'No hay ficha propia vinculada.'});
          const vinculo=(await db.collection('vinculos_convocatorias_privados').doc(jugadorId).get()).data();
          if(vinculo?.estado!=='activo'||vinculo.perfilId!==perfil.id||vinculo.authUid!==user.uid)return res.status(403).json({error:'Vínculo no autorizado.'});
        }
        if(!jugadorId)return res.status(400).json({error:'Selecciona un jugador.'});
      }
      const base=db.collection('records_altamira').doc(temporada.replace('/','-'));
      const col=individual?base.collection('jugadores').doc(jugadorId).collection('evidencias'):base.collection('equipos').doc(categoria).collection('evidencias');
      if(!escritura){
        const snap=await col.limit(201).get();
        if(snap.size>200)return res.status(409).json({error:'Archivo superior a 200 evidencias; requiere paginación segura.'});
        const registros=snap.docs.map(d=>{const x=d.data();return {acta:x.acta,categoria:x.categoria,temporada:x.temporada,fecha:x.fecha,jornada:x.jornada,rival:x.rival,gf:x.gf,gc:x.gc,...(individual?{participacion:x.participacion,goles:x.goles}: {})};});
        return res.status(200).json({ok:true,...resumirRecords(registros,individual)});
      }
      if(!gestion)return res.status(403).json({error:'Solo los responsables autorizados pueden archivar evidencias.'});
      const partidoId=cleanPartidoId(q.partidoId);
      if(!partidoId||!Object.hasOwn(CATEGORIAS_RETOS,categoria))return res.status(400).json({error:'Selecciona un partido y su categoría.'});
      const partido=await db.collection('partidos').doc(partidoId).get();
      const jugador=individual?await db.collection('plantilla').doc(jugadorId).get():null;
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const evidencia=partido.exists&&(!individual||jugador?.exists)?extraerEvidenciaRecord(partido.data(),categoria,temporada,hoy,jugador?.data()||null):null;
      if(!evidencia)return res.status(400).json({error:'No hay evidencia oficial concordante. Para récord individual se requiere identidad inequívoca, nombre y dorsal coincidentes.'});
      const id=createHash('sha256').update(JSON.stringify(evidencia)).digest('hex'),ref=col.doc(id);
      const creado=await db.runTransaction(async tx=>{
        const anterior=await tx.get(ref);if(anterior.exists)return false;
        tx.create(ref,{...evidencia,partidoId,registradoPorPerfil:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'archivar_evidencia_record',resource:'records_altamira',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      return res.status(200).json({ok:true,id,creado});
    }

    // Fotografías privadas: carga individual, cupo global y sin enlaces públicos.
    if((req.method==='GET'&&req.query?.tipo==='foto-album-altamira')||(req.method==='POST'&&['guardar-foto-album-altamira','archivar-foto-album-altamira'].includes(req.body?.action))){
      const escribir=req.method==='POST',q=escribir?req.body:req.query,user=await authorizeAttendance(req,auth,escribir);
      if(user.error)return res.status(403).json({error:user.error});
      const gestion=esGestionCompartida(user.management?.profileId);
      if(escribir&&!gestion)return res.status(403).json({error:'Solo Directiva.'});
      if(!gestion){
        if(user.management)return res.status(403).json({error:'Acceso no autorizado.'});
        const perfiles=await db.collection('perfiles').where('authUid','==',user.uid).limit(2).get();
        if(perfiles.size!==1||perfiles.docs[0].data().rol!=='Jugador')return res.status(403).json({error:'Se requiere una ficha deportiva vinculada.'});
        const perfilId=perfiles.docs[0].id, inv=(await db.collection('vinculos_convocatorias_perfiles').doc(perfilId).get()).data();
        const jid=cleanPartidoId(inv?.jugadorId);
        if(!jid||inv.estado!=='activo')return res.status(403).json({error:'Ficha no vinculada.'});
        const v=(await db.collection('vinculos_convocatorias_privados').doc(jid).get()).data();
        const j=(await db.collection('plantilla').doc(jid).get()).data();
        if(v?.estado!=='activo'||v.perfilId!==perfilId||v.authUid!==user.uid||!j||/directiva|entrenador|reserva|delegado/i.test(String(j.rol||''))||!Object.values(CATEGORIAS_RETOS).some(c=>categoriaConvocatoria(c)===categoriaConvocatoria(j.categoria)))return res.status(403).json({error:'Ficha deportiva no disponible.'});
      }
      const temporada=String(q.temporada||''),categoria=String(q.categoria||''),recuerdoId=String(q.recuerdoId||'');
      if(!temporadaValidaReto(temporada)||!Object.hasOwn(CATEGORIAS_RETOS,categoria)||!/^[a-f0-9]{64}$/.test(recuerdoId))return res.status(400).json({error:'Recuerdo no válido.'});
      const recuerdo=db.collection('album_altamira').doc(temporada.replace('/','-')).collection('categorias').doc(categoria).collection('recuerdos').doc(recuerdoId);
      const clave=createHash('sha256').update(JSON.stringify([temporada,categoria,recuerdoId])).digest('hex');
      const foto=db.collection('album_fotos_privadas').doc(clave);
      if(!escribir){
        // La respuesta ya está protegida por protegerRespuestaApi al entrar.
        const datos=await db.runTransaction(async tx=>{
          const r=(await tx.get(recuerdo)).data(),f=(await tx.get(foto)).data();
          if(!r||r.archivado||r.fotoDisponible!==true||!f||f.archivada||f.autorizacionComprobada!==true||!fotoAlbumValida(f.jpeg))return null;
          return {jpeg:f.jpeg};
        });
        return datos?res.status(200).json({ok:true,...datos}):res.status(404).json({error:'Fotografía no disponible.'});
      }
      if(q.confirmacion!==true)return res.status(400).json({error:'Confirma la operación.'});
      const archivar=q.action==='archivar-foto-album-altamira',meta=archivar?null:fotoAlbumValida(q.jpeg);
      if(!archivar&&(!meta||q.autorizacionComprobada!==true))return res.status(400).json({error:'Selecciona una imagen JPEG válida y comprueba las autorizaciones de todas las personas identificables.'});
      const cupo=db.collection('album_fotos_privadas').doc('limites');
      const ok=await db.runTransaction(async tx=>{
        const cred=(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()?.credenciales?.[user.management.profileId];
        if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(user.management.sessionVersion||0))return false;
        const r=(await tx.get(recuerdo)).data(),f=await tx.get(foto);
        if(!r||r.archivado)return false;
        if(archivar){
          if(!f.exists||f.data().archivada)return false;
          tx.update(foto,{archivada:true,archivadaEn:FieldValue.serverTimestamp(),archivadaPor:user.management.profileId});
          tx.update(recuerdo,{fotoDisponible:false});
        }else{
          const contador=await tx.get(cupo),n=contador.exists?contador.data()?.total:0;
          if(f.exists||!Number.isSafeInteger(n)||n<0||n>=MAX_FOTOS_ALBUM)return false;
          tx.create(foto,{temporada,categoria,recuerdoId,jpeg:q.jpeg,bytes:meta.bytes,ancho:meta.ancho,alto:meta.alto,autorizacionComprobada:true,archivada:false,autor:user.management.profileId,creadaEn:FieldValue.serverTimestamp()});
          tx.set(cupo,{total:n+1},{merge:true});
          tx.update(recuerdo,{fotoDisponible:true});
        }
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:archivar?'archivar_foto_album':'guardar_foto_album',resource:'album_fotos_privadas',resourceId:clave,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      return ok?res.status(200).json({ok:true}):res.status(409).json({error:'Recuerdo no disponible, fotografía existente o límite gratuito del álbum alcanzado.'});
    }

    // Recuerdos técnicos, sin fotografías de personas ni datos personales.
    if((req.method==='GET'&&req.query?.tipo==='album-altamira')||(req.method==='POST'&&req.body?.action==='guardar-recuerdo-altamira')){
      const escribir=req.method==='POST',q=escribir?req.body:req.query,user=await authorizeAttendance(req,auth,escribir);
      if(user.error)return res.status(403).json({error:user.error});
      const gestion=['directiva','dani','sergio'].includes(user.management?.profileId),temporada=String(q.temporada||''),categoria=String(q.categoria||'');
      if(!temporadaValidaReto(temporada)||!Object.hasOwn(CATEGORIAS_RETOS,categoria))return res.status(400).json({error:'Temporada o categoría no válidas.'});
      if(!escribir&&!await perteneceClubPremios(db,user))return res.status(403).json({error:'Álbum privado del club. Solicita a Directiva la vinculación de tu ficha.'});
      const col=db.collection('album_altamira').doc(temporada.replace('/','-')).collection('categorias').doc(categoria).collection('recuerdos');
      if(!escribir){
        const snap=await col.limit(101).get();
        if(snap.size>100)return res.status(409).json({error:'Se requiere paginación del álbum.'});
        return res.status(200).json({ok:true,registros:snap.docs.filter(d=>!d.data().archivado).map(d=>{const x=d.data();return {id:d.id,acta:x.acta,fecha:x.fecha,rival:x.rival,gf:x.gf,gc:x.gc,titulo:x.titulo,comentario:x.comentario,fotoDisponible:x.fotoDisponible===true};}).sort((a,b)=>b.fecha.localeCompare(a.fecha))});
      }
      if(!gestion)return res.status(403).json({error:'Solo Directiva puede guardar recuerdos.'});
      const partidoId=cleanPartidoId(q.partidoId),titulo=String(q.titulo||'').trim(),comentario=String(q.comentario||'').trim();
      if(!partidoId||titulo.length<3||titulo.length>80||comentario.length<20||comentario.length>300||q.confirmacion!==true)return res.status(400).json({error:'Completa el encuentro, título, valoración deportiva y confirmación de privacidad.'});
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const ref=col.doc(createHash('sha256').update(JSON.stringify([partidoId,titulo,comentario])).digest('hex'));
      const ok=await db.runTransaction(async tx=>{
        const partido=await tx.get(db.collection('partidos').doc(partidoId)),previo=await tx.get(ref);
        const evidencia=partido.exists?extraerEvidenciaRecord(partido.data(),categoria,temporada,hoy):null;
        if(!evidencia)return false;
        if(!previo.exists){
          tx.create(ref,{...evidencia,partidoId,titulo,comentario,archivado:false,autor:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
          tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,action:'guardar_recuerdo_altamira',resource:'album_altamira',resourceId:ref.id,createdAt:FieldValue.serverTimestamp()});
        }
        return true;
      });
      return ok?res.status(200).json({ok:true}):res.status(400).json({error:'El encuentro no tiene evidencia oficial suficiente.'});
    }

    // Palmarés: registro documental de títulos, sin deducir campeonatos de clasificaciones.
    if ((req.method==='GET'&&String(req.query?.tipo||'')==='palmares-altamira')||(req.method==='POST'&&req.body?.action==='registrar-titulo-altamira')){
      const escritura=req.method==='POST',user=await authorizeAttendance(req,auth,escritura);
      if(user.error)return res.status(403).json({error:user.error});
      const q=escritura?req.body:req.query,temporada=String(q.temporada||'');
      if(!temporadaValidaReto(temporada))return res.status(400).json({error:'Temporada no válida.'});
      if(!escritura&&!await perteneceClubPremios(db,user))return res.status(403).json({error:'Palmarés reservado a miembros del club con ficha vinculada.'});
      const coleccion=db.collection('palmares_altamira').doc(temporada.replace('/','-')).collection('titulos');
      if(!escritura){
        const snap=await coleccion.limit(201).get();
        if(snap.size>200)return res.status(409).json({error:'Se requiere paginación del palmarés.'});
        return res.status(200).json({ok:true,registros:snap.docs.filter(d=>!d.data().archivado).map(d=>{const x=d.data();return {id:d.id,categoria:x.categoria,temporada:x.temporada,tipo:x.tipo,competicion:x.competicion,fecha:x.fecha,referencia:x.referencia};})});
      }
      if(!['directiva','dani','sergio'].includes(user.management?.profileId))return res.status(403).json({error:'Solo Directiva puede acreditar títulos.'});
      const categoria=String(q.categoria||''),tipo=String(q.tipo||''),competicion=String(q.competicion||'').trim(),fecha=fechaReto(q.fecha),referencia=String(q.referencia||'').trim();
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      if(!Object.hasOwn(CATEGORIAS_RETOS,categoria)||!['liga','copa','torneo'].includes(tipo)||competicion.length<3||competicion.length>120||referencia.length<12||referencia.length>250||temporadaReto(fecha)!==temporada||fecha>hoy)return res.status(400).json({error:'Completa categoría, competición, fecha pasada y referencia documental verificable.'});
      const clave=competicion.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
      const id=createHash('sha256').update(JSON.stringify([temporada,categoria,clave])).digest('hex'),ref=coleccion.doc(id);
      const creado=await db.runTransaction(async tx=>{
        const anterior=await tx.get(ref);if(anterior.exists)return false;
        tx.create(ref,{temporada,categoria,tipo,competicion,fecha,referencia,archivado:false,acreditadoPorPerfil:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'acreditar_titulo_altamira',resource:'palmares_altamira',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!creado)return res.status(409).json({error:'Ya existe un título de esa competición y categoría en la temporada.'});
      return res.status(201).json({ok:true,id});
    }

    // Retos técnicos: consulta bajo demanda; objetivos individuales nunca en la galería colectiva.
    if ((req.method==='GET'&&String(req.query?.tipo||'')==='retos-altamira')||(req.method==='POST'&&req.body?.action==='gestionar-reto-altamira')) {
      const escritura=req.method==='POST';
      const user=await authorizeAttendance(req,auth,escritura);
      if(user.error)return res.status(403).json({error:user.error});
      const gestion=['directiva','dani','sergio'].includes(user.management?.profileId);
      const q=escritura?req.body:req.query;
      const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const temporada=String(q.temporada||'');
      if(!temporadaValidaReto(temporada))return res.status(400).json({error:'Temporada no válida.'});
      const base=db.collection('retos_altamira_temporadas').doc(temporada.replace('/','-'));
      if(!escritura){
        const ambito=String(q.ambito||'colectivo');
        let jugadorId='';
        if(ambito==='individual'){
          if(gestion){jugadorId=cleanPartidoId(q.jugadorId);}
          else {
            const perfiles=await db.collection('perfiles').where('authUid','==',user.uid).limit(2).get();
            if(perfiles.size!==1||perfiles.docs[0].data().rol!=='Jugador')return res.status(403).json({error:'No hay ficha propia vinculada.'});
            const perfil=perfiles.docs[0],inverso=(await db.collection('vinculos_convocatorias_perfiles').doc(perfil.id).get()).data();
            jugadorId=cleanPartidoId(inverso?.jugadorId);
            if(!jugadorId||inverso?.estado!=='activo')return res.status(403).json({error:'No hay ficha propia vinculada.'});
            const vinculo=(await db.collection('vinculos_convocatorias_privados').doc(jugadorId).get()).data();
            if(vinculo?.estado!=='activo'||vinculo.perfilId!==perfil.id||vinculo.authUid!==user.uid)return res.status(403).json({error:'Vínculo no autorizado.'});
          }
          if(!jugadorId)return res.status(400).json({error:'Selecciona un jugador.'});
        }else if(ambito!=='colectivo')return res.status(400).json({error:'Ámbito no válido.'});
        if(ambito==='colectivo'&&!await perteneceClubPremios(db,user))return res.status(403).json({error:'Retos colectivos reservados a miembros del club con ficha vinculada.'});
        const query=ambito==='individual'?base.collection('individuales').where('jugadorId','==',jugadorId):base.collection('colectivos');
        const snap=await query.limit(301).get();
        if(snap.size>300)return res.status(409).json({error:'Demasiados retos; se requiere paginación segura.'});
        return res.status(200).json({ok:true,registros:snap.docs.map(d=>{const x=d.data();return {id:d.id,retoId:x.retoId,categoria:x.categoria,estado:x.estado,temporada:x.temporada,partidoId:x.partidoId||'',fechaPartido:x.fechaPartido||'',jornada:x.jornada||'',...(ambito==='individual'?{fechaAcreditacion:x.estado==='acreditado'?(Array.isArray(x.historial)?x.historial.find(e=>e.accion==='acreditar')?.fecha||'':''):''}:{}),...(gestion?{evidencia:x.evidencia||'',jugadorId:x.jugadorId||''}:{})};})});
      }
      if(!gestion)return res.status(403).json({error:'Solo los responsables autorizados pueden gestionar retos.'});
      if(temporada!==temporadaReto(hoy))return res.status(400).json({error:'Solo se gestionan retos de la temporada actual.'});
      const reto=retoPorId(q.retoId),accion=String(q.operacion||''),categoria=String(q.categoria||'');
      if(!reto||!Object.hasOwn(CATEGORIAS_RETOS,categoria)||!['planificar','acreditar','archivar'].includes(accion))return res.status(400).json({error:'Reto, categoría u operación no válidos.'});
      const jugadorId=reto.tipo==='individual'?cleanPartidoId(q.jugadorId):'';
      const partidoId=reto.tipo==='jornada'?cleanPartidoId(q.partidoId):'';
      const evidencia=String(q.evidencia||'').trim().slice(0,300);
      if((reto.tipo==='individual'&&!jugadorId)||(reto.tipo==='jornada'&&!partidoId)||evidencia.length<20)return res.status(400).json({error:'Selecciona la ficha o encuentro cuando corresponda y justifica la operación con al menos 20 caracteres.'});
      const categoriaEsperada=categoriaConvocatoria(CATEGORIAS_RETOS[categoria]);
      const id=createHash('sha256').update(JSON.stringify([temporada,categoria,reto.id,jugadorId,partidoId])).digest('hex');
      const ref=base.collection(reto.tipo==='individual'?'individuales':'colectivos').doc(id);
      const resultado=await db.runTransaction(async tx=>{
        const anterior=await tx.get(ref);
        if(!estadoRetoPermitido(anterior.data()?.estado,accion))return 'estado';
        let datosPartido={};
        if(jugadorId){
          const j=await tx.get(db.collection('plantilla').doc(jugadorId));
          if(!j.exists||categoriaConvocatoria(j.data()?.categoria)!==categoriaEsperada||/directiva|entrenador|reserva|delegado/i.test(String(j.data()?.rol||'')))return 'jugador';
        }
        if(partidoId&&accion!=='archivar'){
          const snap=await tx.get(db.collection('partidos').doc(partidoId)),p=snap.data();
          const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO);
          if(!snap.exists||categoriaConvocatoria(p?.categoria)!==categoriaEsperada||temporadaReto(fecha)!==temporada||p?.estadoFederativoEspecial||/descansa|aplaz|suspend|cancel|anulad/i.test(String(p?.estadoFederativoOriginal||'')+' '+String(p?.rival||'')))return 'partido';
          if(accion==='planificar'&&(fecha<hoy||!['pendiente','pendientes','programado','por disputar'].includes(String(p.estado||''))))return 'partido';
          if(accion==='acreditar'&&(fecha>hoy||!['jugado','jugados'].includes(String(p.estado||''))))return 'partido';
          datosPartido={fechaPartido:fecha,jornada:String(p.jornada||'').slice(0,20)};
        }
        const estado=accion==='planificar'?'planificado':accion==='acreditar'?'acreditado':'archivado';
        const evento={accion,evidencia,actorPerfil:user.management.profileId,fecha:new Date().toISOString()};
        if(accion==='planificar')tx.create(ref,{temporada,categoria,retoId:reto.id,jugadorId,partidoId,...datosPartido,estado,evidencia,historial:[evento],creadoEn:FieldValue.serverTimestamp()});
        else tx.update(ref,{estado,evidencia,...datosPartido,historial:FieldValue.arrayUnion(evento),actualizadoEn:FieldValue.serverTimestamp()});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'reto_altamira_'+accion,resource:'retos_altamira_temporadas',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return 'ok';
      });
      if(resultado!=='ok')return res.status(409).json({error:resultado==='estado'?'Transición no permitida; consulta el estado actual.':'La ficha o el encuentro no corresponde al reto o estado seleccionado.'});
      return res.status(200).json({ok:true,id});
    }

    // Seguimiento interno de jugadores: notas separadas del historial deportivo oficial.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'seguimiento-jugadores') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({error:user.error});
      if (!['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva y entrenadores autorizados pueden consultar el seguimiento de jugadores.'});
      const jugadorId = String(req.query?.jugadorId || '').trim();
      if (!/^[a-zA-Z0-9_-]{1,180}$/.test(jugadorId)) return res.status(400).json({error:'Selecciona un jugador válido.'});
      const snap = await db.collection('seguimiento_jugadores').where('jugadorId','==',jugadorId).limit(300).get();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_seguimiento_jugador', resource:'seguimiento_jugadores', resourceId:jugadorId });
      const registros = snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(b.datos?.fecha||'').localeCompare(String(a.datos?.fecha||'')));
      return res.status(200).json({ok:true,registros});
    }
    if (req.method === 'POST' && ['guardar-seguimiento-jugador','archivar-seguimiento-jugador','recuperar-seguimiento-jugador'].includes(String(req.body?.action || ''))) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({error:user.error});
      if (!['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva y entrenadores autorizados pueden gestionar el seguimiento de jugadores.'});
      const registroId = String(req.body?.registroId || '').trim();
      if (req.body.action === 'recuperar-seguimiento-jugador') {
        if (!/^[a-zA-Z0-9_-]{1,180}$/.test(registroId)) return res.status(400).json({error:'El registro seleccionado no es válido.'});
        const ref = db.collection('seguimiento_jugadores').doc(registroId);
        const existe = await db.runTransaction(async tx => {
          const actual = await tx.get(ref);
          if (!actual.exists) return false;
          if (actual.data()?.archivado) tx.update(ref, {archivado:false, recuperadoPor:user.management.nombre, recuperadoEn:FieldValue.serverTimestamp(), actualizadoEn:FieldValue.serverTimestamp()});
          return true;
        });
        if (!existe) return res.status(404).json({error:'El registro ya no existe.'});
        await registrarAuditoriaSeguridad(db, {actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'recuperar_seguimiento_jugador', resource:'seguimiento_jugadores', resourceId:registroId});
        return res.status(200).json({ok:true, archivado:false, registroId});
      }
      if (req.body.action === 'archivar-seguimiento-jugador') {
        if (!/^[a-zA-Z0-9_-]{1,180}$/.test(registroId)) return res.status(400).json({error:'La nota seleccionada no es válida.'});
        const ref = db.collection('seguimiento_jugadores').doc(registroId);
        const actual = await ref.get();
        if (!actual.exists) return res.status(404).json({error:'La nota ya no existe.'});
        if (!actual.data()?.archivado) await ref.update({archivado:true,archivadoPor:user.management.nombre,archivadoEn:FieldValue.serverTimestamp(),actualizadoEn:FieldValue.serverTimestamp()});
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'archivar_seguimiento_jugador', resource:'seguimiento_jugadores', resourceId:registroId });
        return res.status(200).json({ok:true,archivado:true,registroId});
      }
      const jugador = req.body?.jugador || {};
      const jugadorId = String(jugador.id || '').trim();
      if (!/^[a-zA-Z0-9_-]{1,180}$/.test(jugadorId)) return res.status(400).json({error:'El jugador seleccionado no es válido.'});
      const fichaSeguimiento = await db.collection('plantilla').doc(jugadorId).get();
      if (!fichaSeguimiento.exists) return res.status(404).json({error:'El jugador no existe en la plantilla.'});
      const nombre = String(fichaSeguimiento.data()?.nombre || '').trim().slice(0,100);
      const categoria = String(fichaSeguimiento.data()?.categoria || '').trim().slice(0,100);
      if (!nombre) return res.status(400).json({error:'La ficha del jugador no tiene nombre válido.'});
      const raw = req.body?.datos && typeof req.body.datos === 'object' ? req.body.datos : {};
      const datos = {
        tipo:String(raw.tipo||'observacion').trim(),
        fecha:String(raw.fecha||'').trim(),
        estado:String(raw.estado||'abierto').trim(),
        responsable:String(raw.responsable||'').trim().slice(0,100),
        proximaFecha:String(raw.proximaFecha||'').trim(),
        asunto:String(raw.asunto||'').trim().slice(0,120),
        detalle:String(raw.detalle||'').trim().slice(0,1500)
      };
      if (!datos.asunto || !datos.detalle || !datos.fecha) return res.status(400).json({error:'Completa el asunto, el detalle y la fecha.'});
      if (!['observacion','deportivo','tecnica','tactica','fortaleza','mejora','objetivo','asistencia','bienestar','administrativo','reunion'].includes(datos.tipo)) return res.status(400).json({error:'El tipo de seguimiento no es válido.'});
      if (!['abierto','en_seguimiento','resuelto'].includes(datos.estado)) return res.status(400).json({error:'El estado del seguimiento no es válido.'});
      for (const field of ['fecha','proximaFecha']) {
        if (datos[field]) {
          const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(datos[field]);
          if (!match) return res.status(400).json({error:'Una de las fechas no tiene un formato válido.'});
          const date=new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3])));
          if(date.getUTCFullYear()!==Number(match[1])||date.getUTCMonth()!==Number(match[2])-1||date.getUTCDate()!==Number(match[3])) return res.status(400).json({error:'Una de las fechas no existe en el calendario.'});
        }
      }
      const collection=db.collection('seguimiento_jugadores');
      if (registroId) {
        if (!/^[a-zA-Z0-9_-]{1,180}$/.test(registroId)) return res.status(400).json({error:'El identificador de la nota no es válido.'});
        const ref=collection.doc(registroId);
        const actual=await ref.get();
        if(!actual.exists) return res.status(404).json({error:'La nota ya no existe.'});
        if(actual.data()?.archivado) return res.status(409).json({error:'La nota está archivada y no se puede editar.'});
        if(String(actual.data()?.jugadorId||'')!==jugadorId) return res.status(409).json({error:'La nota no pertenece al jugador seleccionado.'});
        await ref.update({datos,actualizadoPor:user.management.nombre,actualizadoEn:FieldValue.serverTimestamp()});
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'editar_seguimiento_jugador', resource:'seguimiento_jugadores', resourceId:registroId });
        return res.status(200).json({ok:true,registroId});
      }
      const ref=collection.doc();
      await ref.set({jugadorId,nombre,categoria,datos,archivado:false,creadoPor:user.management.nombre,creadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre,actualizadoEn:FieldValue.serverTimestamp()});
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'crear_seguimiento_jugador', resource:'seguimiento_jugadores', resourceId:ref.id });
      return res.status(201).json({ok:true,registroId:ref.id});
    }

    // Módulos de gestión de Directiva: colecciones independientes y acceso exclusivo a Directiva.
    const areasGestionDirectiva = {
      cuotas: { collection:'cuotas_club', fields:['jugador','jugadorPerfilId','categoria','temporada','importe','estado','fecha','observaciones'] },
      renovaciones: { collection:'renovaciones_jugadores', fields:['jugador','categoria','temporada','estado','fechaLimite','responsable','observaciones'] },
      documentacion_jugadores: { collection:'documentacion_jugadores_privada', fields:['jugador','categoria','temporada','documento','estado','fechaVencimiento','responsable','observaciones','tipoDocumento'] },
      botiquines: { collection:'botiquines_club', fields:['articulo','cantidad','ubicacion','fechaVencimiento','responsable','estado'] },
      seguro_deportivo: { collection:'seguro_deportivo_privado', fields:['aseguradora','poliza','temporada','estado','fecha','fechaVencimiento','telefono','email'] },
      disponibilidad_deportiva: { collection:'disponibilidad_deportiva_privada', fields:['jugador','categoria','temporada','estado','fecha','fechaLimite'] },
      movimientos_jugadores: { collection:'movimientos_jugadores_privados', fields:['jugador','categoria','temporada','tipo','fecha','motivo','responsable','observaciones'] },


      inventario: { collection:'inventario_club', fields:['articulo','cantidad','estado','ubicacion','responsable','observaciones','jugador','talla','temporada','fechaEntrega','fechaDevolucion','estadoDevolucion','recibidoPor'] },
      planificacion_temporada: { collection:'planificacion_temporada_privada', fields:['categoria','temporada','titulo','fecha','fechaLimite','responsable','estado','descripcion','observaciones'] },
      informes_pospartido: { collection:'informes_pospartido_privados', fields:['categoria','fecha','rival','resultado','responsable','descripcion','observaciones','acuerdos'] },
      minutos_jugadores: { collection:'minutos_jugadores_privados', fields:['jugador','categoria','fecha','rival','minutos','duracion','responsable','observaciones'] },
      evaluaciones_trimestrales: { collection:'evaluaciones_trimestrales_privadas', fields:['jugador','categoria','temporada','trimestre','valoracion','observaciones','responsable'] },
      analisis_rivales: { collection:'analisis_rivales_privados', fields:["rival","categoria","fecha","sistema","fortalezas","debilidades","estrategia"] },
      planes_entrenamiento: { collection:'planes_entrenamiento_privados', fields:['titulo','categoria','fecha','responsable','estado','descripcion','observaciones','minutosTotal','minutosCalentamiento','minutosPrincipal','minutosVueltaCalma'] },
      sanciones_federativas: { collection:'sanciones_federativas_privadas', fields:['jugador','categoria','temporada','referencia','codActa','fecha','estado','descripcion'] },
      incidencias: { collection:'incidencias_club', fields:['asunto','categoria','prioridad','estado','fecha','descripcion'] },
      documentos: { collection:'documentos_directiva', fields:['documento','tipo','responsable','fechaVencimiento','estado','notas'] },
      actas: { collection:'actas_directiva', fields:['reunion','fecha','asistentes','acuerdos','responsable','seguimiento'] },
      colaboradores: { collection:'colaboradores_club', fields:['nombre','tipo','telefono','email','disponibilidad','observaciones','acuerdo','estadoAcuerdo','fechaInicioAcuerdo','responsableAcuerdo','fechaFinAcuerdo','estadoRenovacion','fechaRevisionAcuerdo','compromisoClub','compromisoColaborador','fechaLimiteCompromiso','estadoCompromiso','responsableCompromiso'] },
      economia: { collection:'movimientos_economicos', fields:['concepto','tipo','categoria','importe','fecha','comprobante','notas'] },
      agenda: { collection:'agenda_directiva', fields:['titulo','tipo','fecha','hora','lugar','responsable','descripcion'] }
    };
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'gestion-directiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error:user.error });
      if (!esGestionCompartida(user.management?.profileId)) return res.status(403).json({ error:'Solo Directiva puede consultar estos registros.' });
      const area = String(req.query?.area || '');
      const config = Object.hasOwn(areasGestionDirectiva,area) ? areasGestionDirectiva[area] : null;
      if (!config) return res.status(400).json({ error:'El apartado solicitado no es válido.' });
      // El acceso ya está limitado a las tres identidades de gestión verificadas.
      const snap = await db.collection(config.collection).limit(500).get();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_area_directiva', resource:config.collection, resourceId:area });
      const registros = snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>{
        const fechaA = a.actualizadoEn?.toDate ? a.actualizadoEn.toDate().getTime() : 0;
        const fechaB = b.actualizadoEn?.toDate ? b.actualizadoEn.toDate().getTime() : 0;
        return fechaB-fechaA;
      });
      return res.status(200).json({ok:true,registros});
    }

    // Tareas de Directiva: colección aislada, con acceso a los tres perfiles autorizados.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'tareas-directiva') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      if (!esGestionCompartida(user.management?.profileId)) return res.status(403).json({ error: 'Solo Directiva puede consultar estas tareas.' });
      const snap = await db.collection('tareas_directiva').limit(301).get();
      if (snap.size > 300) return res.status(409).json({error:'Hay más de 300 tareas; no se puede mostrar un listado completo.'});
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_tareas_directiva', resource:'tareas_directiva', resourceId:'listado' });
      const tareas = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => {
        const fechaA = String(a.fechaLimite || '9999-12-31');
        const fechaB = String(b.fechaLimite || '9999-12-31');
        return fechaA.localeCompare(fechaB) || String(b.actualizadoEn || '').localeCompare(String(a.actualizadoEn || ''));
      });
      return res.status(200).json({ ok: true, tareas });
    }

    if (req.method === 'POST' && ['guardar-registro-directiva','archivar-registro-directiva','recuperar-registro-directiva'].includes(String(req.body?.action || ''))) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({error:user.error});
      if (!esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva puede gestionar estos registros.'});
      const area = String(req.body?.area || '');
      const config = Object.hasOwn(areasGestionDirectiva,area) ? areasGestionDirectiva[area] : null;
      if (!config) return res.status(400).json({error:'El apartado solicitado no es válido.'});
      // El acceso ya está limitado a las tres identidades de gestión verificadas.
      const registroId = String(req.body?.registroId || '').trim();
      if (registroId && !/^[a-zA-Z0-9_-]{1,180}$/.test(registroId)) return res.status(400).json({error:'El identificador del registro no es válido.'});
      const ref = registroId && /^[a-zA-Z0-9_-]{1,180}$/.test(registroId) ? db.collection(config.collection).doc(registroId) : null;
      if (req.body.action === 'recuperar-registro-directiva') {
        if (!ref) return res.status(400).json({error:'El registro seleccionado no es válido.'});
        const existe = await db.runTransaction(async tx => {
          const actual = await tx.get(ref);
          if (!actual.exists) return false;
          if (actual.data()?.archivado) tx.update(ref, {archivado:false, recuperadoPor:user.management.nombre, recuperadoEn:FieldValue.serverTimestamp(), actualizadoEn:FieldValue.serverTimestamp()});
          return true;
        });
        if (!existe) return res.status(404).json({error:'El registro ya no existe.'});
        await registrarAuditoriaSeguridad(db, {actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'recuperar_registro_directiva', resource:config.collection, resourceId:registroId});
        return res.status(200).json({ok:true, archivado:false, registroId});
      }
      if (req.body.action === 'archivar-registro-directiva') {
        if (!ref) return res.status(400).json({error:'El registro seleccionado no es válido.'});
        const existe = await db.runTransaction(async tx => {
          const actual = await tx.get(ref);
          if (!actual.exists) return false;
          if (!actual.data()?.archivado) tx.update(ref,{archivado:true,archivadoPor:user.management.nombre,archivadoEn:FieldValue.serverTimestamp(),actualizadoEn:FieldValue.serverTimestamp()});
          return true;
        });
        if (!existe) return res.status(404).json({error:'El registro ya no existe.'});
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'archivar_registro_directiva', resource:config.collection, resourceId:registroId });
        return res.status(200).json({ok:true,archivado:true,registroId});
      }
      const raw = req.body?.datos && typeof req.body.datos === 'object' ? req.body.datos : {};
      const datos = {};
      for (const field of config.fields) {
        const value = raw[field];
        if (value === undefined || value === null) continue;
        let clean = String(value).trim();
        if (['importe','cantidad'].includes(field)) {
          if (clean && (!Number.isFinite(Number(clean)) || Number(clean) < 0 || Number(clean) > 100000000)) return res.status(400).json({error:'El importe o la cantidad no son válidos.'});
          clean = clean ? String(Number(clean)) : '';
        } else {
          clean = clean.slice(0, (area === 'analisis_rivales' && ['fortalezas','debilidades','estrategia'].includes(field)) || field === 'observaciones' || field === 'descripcion' || field === 'notas' || field === 'acuerdos' || field === 'asistentes' ? 1500 : 180);
        }
        datos[field] = clean;
      }
      if (area === 'cuotas' && datos.jugadorPerfilId) {
        const id=datos.jugadorPerfilId;
        if (!/^[A-Za-z0-9_-]{1,180}$/.test(id)) return res.status(400).json({error:'Identificador de jugador no válido.'});
        const jugador=(await db.collection('perfiles').doc(id).get()).data();
        if (!jugador || jugador.rol !== 'Jugador' || jugador.gestionProfileId || !String(jugador.nombre||'').trim()) return res.status(400).json({error:'El perfil seleccionado no corresponde a un jugador.'});
        if (String(jugador.nombre).trim() !== datos.jugador) return res.status(400).json({error:'El nombre de la cuota no coincide con el perfil seleccionado.'});
      }
      const requiredByArea = {
        planificacion_temporada:['categoria','temporada','titulo','fecha','fechaLimite','responsable','estado','descripcion'],
        informes_pospartido:['categoria','fecha','rival','resultado','responsable','descripcion'],
        minutos_jugadores:['jugador','categoria','fecha','rival','minutos','duracion','responsable'],
        evaluaciones_trimestrales:['jugador','categoria','temporada','trimestre','valoracion','responsable'],
        analisis_rivales:['rival','categoria','fecha','estrategia'],
        planes_entrenamiento:['titulo','categoria','fecha','responsable','estado','descripcion'],sanciones_federativas:['jugador','categoria','temporada','referencia','fecha','estado','descripcion'],cuotas:['jugador','importe'],inventario:['articulo','cantidad'],incidencias:['asunto','descripcion'],
        documentos:['documento'],actas:['reunion','fecha','acuerdos'],colaboradores:['nombre'],economia:['concepto','tipo','importe','fecha'],
        agenda:['titulo','tipo','fecha'],renovaciones:['jugador','categoria','temporada','estado'],documentacion_jugadores:['jugador','categoria','temporada','documento','estado'],movimientos_jugadores:['jugador','categoria','temporada','tipo','fecha'],disponibilidad_deportiva:['jugador','categoria','temporada','estado','fecha'],seguro_deportivo:['aseguradora','poliza','temporada','estado','fechaVencimiento'],botiquines:['articulo','cantidad','ubicacion','estado']
      };
      if ((requiredByArea[area] || []).some(field => !String(datos[field] || '').trim())) return res.status(400).json({error:'Completa todos los campos obligatorios.'});
      if (area === 'minutos_jugadores' && (!Number.isInteger(Number(datos.minutos)) || !Number.isInteger(Number(datos.duracion)) || Number(datos.minutos)<0 || Number(datos.duracion)<=0 || Number(datos.duracion)>120 || Number(datos.minutos)>Number(datos.duracion))) return res.status(400).json({error:'Los minutos deben estar entre cero y la duración del partido (máximo 120).'});
      if (['cuotas','economia'].includes(area) && (!Number.isFinite(Number(datos.importe)) || Number(datos.importe) <= 0)) return res.status(400).json({error:'Introduce un importe mayor que cero.'});
      if (['cuotas','economia'].includes(area) && Math.abs(Number(datos.importe)*100-Math.round(Number(datos.importe)*100))>0.00001) return res.status(400).json({error:'El importe admite como máximo dos decimales.'});
      if (['inventario','botiquines'].includes(area) && (!Number.isInteger(Number(datos.cantidad)) || Number(datos.cantidad) < 0)) return res.status(400).json({error:'La cantidad debe ser un número entero igual o superior a cero.'});
      const opcionesPorCampo = {
        'planificacion_temporada.estado':['previsto','en_curso','completado','aplazado'],
        'evaluaciones_trimestrales.trimestre':['1','2','3'],
        'evaluaciones_trimestrales.valoracion':['1','2','3','4','5'],
        'analisis_rivales.categoria':["Benjamín","Alevín","Juvenil","Promoción Valenta"],
        'planes_entrenamiento.estado':['borrador','preparado','realizado','cancelado'],
        'sanciones_federativas.estado':['pendiente_verificacion','vigente','cumplida','revocada'],
        'cuotas.estado':['pendiente','pagada','parcial'],
        'colaboradores.estadoAcuerdo':['propuesto','negociacion','vigente','finalizado'],
        'colaboradores.estadoRenovacion':['pendiente','negociacion','renovado','no_renueva'],
        'colaboradores.estadoCompromiso':['pendiente','en_curso','cumplido','incumplido'],
        'inventario.estado':['disponible','asignado','reponer','reparacion'],
        'inventario.estadoDevolucion':['bueno','desgastado','danado','incompleto'],
        'incidencias.categoria':['instalacion','material','organizacion','convivencia','otro'],
        'incidencias.prioridad':['baja','media','alta','urgente'],
        'incidencias.estado':['abierta','en_curso','resuelta'],
        'documentos.estado':['vigente','pendiente','renovar','caducado'],
        'renovaciones.estado':['pendiente','documentacion','en_revision','completada','no_renueva'],
        'documentacion_jugadores.tipoDocumento':['licencia_federativa','certificado','justificante','otro'],
        'documentacion_jugadores.estado':['pendiente','recibido','verificado','caducado','no_aplica','solicitado','en_revision','autorizado','emitido','denegado'],
        'botiquines.estado':['disponible','reponer','retirado'],
        'seguro_deportivo.estado':['pendiente','vigente','renovar','caducado'],
        'disponibilidad_deportiva.estado':['disponible','limitada','no_disponible','pendiente_confirmacion'],
        'movimientos_jugadores.tipo':['alta','baja','reincorporacion'],


        'economia.tipo':['ingreso','gasto'],
        'agenda.tipo':['reunion','actividad','plazo','organizacion','otro','aviso_previsto']
      };
      for (const [clave, opciones] of Object.entries(opcionesPorCampo)) {
        const [areaCampo, campo] = clave.split('.');
        if (areaCampo === area && datos[campo] && !opciones.includes(datos[campo])) return res.status(400).json({error:'El valor seleccionado en «'+campo+'» no es válido.'});
      }
      if (area === 'colaboradores' && datos.telefono && !/^[+\d\s().-]{5,30}$/.test(datos.telefono)) return res.status(400).json({error:'Introduce un teléfono de contacto válido.'});
      if (datos.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) return res.status(400).json({error:'Introduce un correo electrónico válido.'});
      if (datos.hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(datos.hora)) return res.status(400).json({error:'La hora debe tener el formato HH:MM.'});
      for (const field of ['fecha','fechaVencimiento','seguimiento','fechaLimite','fechaEntrega','fechaDevolucion','fechaInicioAcuerdo','fechaFinAcuerdo','fechaRevisionAcuerdo','fechaLimiteCompromiso']) {
        if (datos[field]) {
          const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datos[field]);
          if (!match) return res.status(400).json({error:'Una de las fechas no tiene un formato válido.'});
          const fecha = new Date(Date.UTC(Number(match[1]), Number(match[2])-1, Number(match[3])));
          if (fecha.getUTCFullYear() !== Number(match[1]) || fecha.getUTCMonth() !== Number(match[2])-1 || fecha.getUTCDate() !== Number(match[3])) return res.status(400).json({error:'Una de las fechas no existe en el calendario.'});
        }
      }
      if (area === 'colaboradores' && datos.fechaLimiteCompromiso && datos.fechaInicioAcuerdo && datos.fechaLimiteCompromiso < datos.fechaInicioAcuerdo) return res.status(400).json({error:'El plazo del compromiso no puede ser anterior al inicio del acuerdo.'});
      if (area === 'colaboradores' && datos.fechaRevisionAcuerdo && datos.fechaInicioAcuerdo && datos.fechaRevisionAcuerdo < datos.fechaInicioAcuerdo) return res.status(400).json({error:'La revisión del acuerdo no puede ser anterior a su inicio.'});
      if (area === 'colaboradores' && datos.fechaInicioAcuerdo && datos.fechaFinAcuerdo && datos.fechaFinAcuerdo < datos.fechaInicioAcuerdo) return res.status(400).json({error:'El vencimiento no puede ser anterior al inicio del acuerdo.'});
      if (area === 'inventario' && datos.fechaDevolucion && !datos.fechaEntrega) return res.status(400).json({error:'Indica la fecha de entrega antes de registrar la devolución.'});
      if (area === 'inventario' && datos.fechaEntrega && datos.fechaDevolucion && datos.fechaDevolucion < datos.fechaEntrega) return res.status(400).json({error:'La devolución no puede ser anterior a la entrega.'});
      if (registroId && !ref) return res.status(400).json({error:'El identificador del registro no es válido.'});
      if (area === 'documentacion_jugadores' && !ref && ['autorizado','emitido'].includes(datos.estado)) return res.status(400).json({error:'Registra primero la solicitud del certificado antes de autorizar o registrar su emisión.'});
      if (area === 'planes_entrenamiento') {
        const duracion = validarDuracionEntrenamiento(datos);
        if (duracion !== 'ok') return res.status(400).json({error:({
          desglose_incompleto:'Completa los cuatro campos de minutos o déjalos todos vacíos.',
          minutos_invalidos:'Introduce minutos enteros entre 0 y 240, con una duración y bloque principal mayores que cero.',
          suma_incorrecta:'La suma del calentamiento, bloque principal y vuelta a la calma debe coincidir con la duración total.'
        })[duracion]});
      }
      if (area === 'sanciones_federativas' && datos.codActa && !/^\d{1,20}$/.test(datos.codActa)) return res.status(400).json({error:'Introduce un código numérico de acta FFCV válido.'});
      if (area === 'sanciones_federativas' && !ref && validarCambioSancion(null,datos)!=='ok') return res.status(400).json({error:'Registra primero la sanción como pendiente de verificación.'});
      if (ref) {
        const estadoEdicion = await db.runTransaction(async tx => {
          const actual = await tx.get(ref);
          if (!actual.exists) return 'inexistente';
          if (actual.data()?.archivado) return 'archivado';
          if (area === 'sanciones_federativas') {
            const anterior = actual.data()?.datos || {};
            const validacion = validarCambioSancion(anterior,datos);
            if (validacion !== 'ok') return validacion;
            if (anterior.estado !== datos.estado) tx.create(ref.collection('historial').doc(),{
              estadoAnterior:anterior.estado,estado:datos.estado,actorUid:user.uid,actorProfileId:user.management.profileId,fecha:FieldValue.serverTimestamp()
            });
          }
          if (area === 'documentacion_jugadores') {
            const anterior = actual.data()?.datos || {};
            if (datos.estado === 'autorizado' && !['solicitado','en_revision','autorizado'].includes(anterior.estado)) return 'transicion_certificado';
            if (datos.estado === 'emitido' && !['autorizado','emitido'].includes(anterior.estado)) return 'transicion_certificado';
            if (['autorizado','emitido'].includes(datos.estado) && ['jugador','categoria','temporada','documento'].some(c => anterior[c] !== datos[c])) return 'identidad_certificado';
          }
          if (area === 'inventario') {
            const anterior = actual.data()?.datos || {};
            const cambios = Object.fromEntries(Object.keys(datos).filter(c=>datos[c]!==anterior[c]).map(c=>[c,datos[c]]));
            if (Object.keys(cambios).length) tx.create(ref.collection('historial').doc(),{anterior,cambios,actorUid:user.uid,actorProfileId:user.management.profileId,fecha:FieldValue.serverTimestamp()});
          }
          tx.update(ref,{datos,firmaUltimaGestion:firmaGestion(user.management),actualizadoPor:user.management.nombre,actualizadoEn:FieldValue.serverTimestamp()});
          return 'guardado';
        });
        if (estadoEdicion === 'inexistente') return res.status(404).json({error:'El registro ya no existe.'});
        if (estadoEdicion === 'archivado') return res.status(409).json({error:'El registro está archivado y no se puede editar.'});
        if (estadoEdicion === 'transicion_certificado') return res.status(409).json({error:'El certificado requiere una solicitud y autorización previas a su emisión.'});
        if (estadoEdicion === 'identidad_certificado') return res.status(409).json({error:'No se puede cambiar el jugador, categoría, temporada o documento durante la autorización o emisión.'});
        if (estadoEdicion === 'transicion_sancion' || estadoEdicion === 'estado_no_valido') return res.status(409).json({error:'No se permite ese cambio de estado de la sanción. Revisa la resolución oficial.'});
        if (estadoEdicion === 'identidad_sancion') return res.status(409).json({error:'No se puede cambiar la identidad ni la referencia de una sanción ya verificada.'});
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'editar_seguimiento_jugador_o_registro_directiva', resource:'registros_gestion', resourceId:registroId });
        return res.status(200).json({ok:true,registroId});
      }
      // Los movimientos idénticos no se duplican si se reenvía el formulario o se repite la petición.
      // El identificador determinista se limita a movimientos nuevos; los registros históricos no se alteran.
      const claveMovimiento = area === 'movimientos_jugadores'
        ? createHash('sha256').update([datos.jugador,datos.categoria,datos.temporada,datos.tipo,datos.fecha].map(v=>String(v||'').trim().toLocaleLowerCase('es')).join('|')).digest('hex')
        : '';
      const coleccionRegistros = db.collection(config.collection);
      // Firestore Admin no acepta doc(undefined): para altas normales debe generar
      // un identificador automático; solo los movimientos usan ID determinista.
      const nuevaRef = claveMovimiento ? coleccionRegistros.doc(claveMovimiento) : coleccionRegistros.doc();
      const nuevoRegistro = {datos,firmaDocumento:firmaGestion(user.management),firmaUltimaGestion:firmaGestion(user.management),archivado:false,creadoPor:user.management.nombre,creadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre,actualizadoEn:FieldValue.serverTimestamp()};
      if (claveMovimiento) {
        const creado = await db.runTransaction(async tx => {
          const existente = await tx.get(nuevaRef);
          if (existente.exists) return false;
          tx.create(nuevaRef,nuevoRegistro);
          return true;
        });
        if (!creado) return res.status(409).json({error:'Este movimiento ya está registrado para el jugador, categoría, temporada, tipo y fecha indicados.'});
      } else {
        await nuevaRef.set(nuevoRegistro);
      }
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'crear_registro_directiva', resource:config.collection, resourceId:nuevaRef.id });
      return res.status(201).json({ok:true,registroId:nuevaRef.id});
    }

    if (req.method === 'POST' && ['crear-tarea-directiva', 'actualizar-tarea-directiva', 'estado-tarea-directiva', 'archivar-tarea-directiva'].includes(String(req.body?.action || ''))) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      if (!esGestionCompartida(user.management?.profileId)) return res.status(403).json({ error: 'Solo Directiva puede gestionar estas tareas.' });
      const actionTarea = String(req.body.action);
      const tareaId = String(req.body?.tareaId || '').trim();
      const refTarea = tareaId && /^[a-zA-Z0-9_-]{1,180}$/.test(tareaId) ? db.collection('tareas_directiva').doc(tareaId) : null;
      if (actionTarea !== 'crear-tarea-directiva' && !refTarea) return res.status(400).json({ error: 'La tarea seleccionada no es válida.' });

      if (actionTarea === 'crear-tarea-directiva' || actionTarea === 'actualizar-tarea-directiva') {
        const raw = req.body?.tarea || {};
        const titulo = String(raw.titulo || '').trim().slice(0, 120);
        const descripcion = String(raw.descripcion || '').trim().slice(0, 1000);
        const responsable = String(raw.responsable || '').trim().slice(0, 100);
        const fechaLimite = String(raw.fechaLimite || '').trim();
        const prioridad = String(raw.prioridad || 'media').trim();
        if (titulo.length < 2) return res.status(400).json({ error: 'El título debe tener al menos 2 caracteres.' });
        if (fechaLimite) { const p=fechaLimite.split('-').map(Number); const d=new Date(Date.UTC(p[0],p[1]-1,p[2])); if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaLimite) || p[0]<2020 || p[0]>2100 || d.toISOString().slice(0,10)!==fechaLimite) return res.status(400).json({ error: 'La fecha límite no es una fecha real válida.' }); }
        if (!['baja', 'media', 'alta', 'urgente'].includes(prioridad)) return res.status(400).json({ error: 'La prioridad no es válida.' });
        const campos = { titulo, descripcion, responsable, fechaLimite, prioridad };
        if (actionTarea === 'crear-tarea-directiva') {
          const nuevaRef = db.collection('tareas_directiva').doc();
          await nuevaRef.set({
            ...campos, estado: 'pendiente', archivada: false,
            firmaDocumento: firmaGestion(user.management), firmaUltimaGestion: firmaGestion(user.management),
            creadoPor: user.management.nombre,
            creadoEn: FieldValue.serverTimestamp(),
            actualizadoPor: user.management.nombre,
            actualizadoEn: FieldValue.serverTimestamp()
          });
          await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'crear_tarea_directiva', resource:'tareas_directiva', resourceId:nuevaRef.id });
          return res.status(200).json({ ok: true, tareaId: nuevaRef.id });
        }
        const resultado=await db.runTransaction(async tx=>{
          const actual=await tx.get(refTarea);
          if(!actual.exists)return 404;
          if(actual.data()?.archivada)return 409;
          tx.create(refTarea.collection('historial').doc(),{anterior:actual.data(),cambios:campos,actorUid:user.uid,actorProfileId:user.management.profileId,fecha:FieldValue.serverTimestamp()});
          tx.update(refTarea,{...campos,firmaUltimaGestion:firmaGestion(user.management),actualizadoPor:user.management.nombre,actualizadoEn:FieldValue.serverTimestamp()});
          return 200;
        });
        if(resultado!==200)return res.status(resultado).json({error:resultado===404?'La tarea ya no existe.':'La tarea está archivada y no se puede editar.'});
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'editar_tarea_directiva', resource:'tareas_directiva', resourceId:tareaId });
        return res.status(200).json({ ok: true, tareaId });
      }

      if (actionTarea === 'estado-tarea-directiva') {
        const estado = String(req.body?.estado || '').trim();
        if (!['pendiente', 'en_curso', 'completada'].includes(estado)) return res.status(400).json({ error: 'El estado seleccionado no es válido.' });
        const resultadoEstado = await db.runTransaction(async tx => {
          const vigente = await tx.get(refTarea);
          if (!vigente.exists) return 404;
          const anterior = vigente.data();
          if (anterior.archivada) return 409;
          if (anterior.estado === estado) return 204;
          tx.create(refTarea.collection('historial').doc(), {
            anterior, cambios: { estado }, actorUid: user.uid,
            actorProfileId: user.management.profileId, fecha: FieldValue.serverTimestamp()
          });
          tx.update(refTarea, {
            estado, firmaUltimaGestion: firmaGestion(user.management),
            actualizadoPor: user.management.nombre, actualizadoEn: FieldValue.serverTimestamp(),
            ...(estado === 'completada' ? { ultimaFinalizacionEn: FieldValue.serverTimestamp(), ultimaFinalizacionPor: user.management.nombre } : {})
          });
          return 200;
        });
        if (resultadoEstado === 404) return res.status(404).json({ error: 'La tarea ya no existe.' });
        if (resultadoEstado === 409) return res.status(409).json({ error: 'La tarea está archivada.' });
        if (resultadoEstado === 204) return res.status(200).json({ ok: true, tareaId, estado });
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'cambiar_estado_tarea', resource:'tareas_directiva', resourceId:tareaId });
        return res.status(200).json({ ok: true, tareaId, estado });
      }
      const resultadoArchivo = await db.runTransaction(async tx => {
        const vigente = await tx.get(refTarea);
        if (!vigente.exists) return 404;
        const anterior = vigente.data();
        if (anterior.archivada) return 204;
        tx.create(refTarea.collection('historial').doc(), {
          anterior, cambios: { archivada: true }, actorUid: user.uid,
          actorProfileId: user.management.profileId, fecha: FieldValue.serverTimestamp()
        });
        tx.update(refTarea, {
          archivada: true, archivadaPor: user.management.nombre,
          archivadaEn: FieldValue.serverTimestamp(),
          firmaUltimaGestion: firmaGestion(user.management),
          actualizadoPor: user.management.nombre, actualizadoEn: FieldValue.serverTimestamp()
        });
        return 200;
      });
      if (resultadoArchivo === 404) return res.status(404).json({ error: 'La tarea ya no existe.' });
      if (resultadoArchivo === 204) return res.status(200).json({ ok: true, tareaId, archivada: true });
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'archivar_tarea_directiva', resource:'tareas_directiva', resourceId:tareaId });
      return res.status(200).json({ ok: true, tareaId, archivada: true });
    }

    // Sincronización y previsualización de recordatorios: reutiliza esta función
    // para respetar el límite de funciones Serverless del plan Hobby.
    if (req.method === 'POST' && ['guardar-agenda-recordatorios', 'previsualizar-recordatorios'].includes(String(req.body?.action || ''))) {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const actionRecordatorios = String(req.body.action);
      if (actionRecordatorios === 'guardar-agenda-recordatorios') {
        const actividades = Array.isArray(req.body?.actividades) ? req.body.actividades.slice(0, 500) : [];
        let guardadas = 0;
        let duplicadas = 0;
        const idsProcesados = new Set();
        for (let start = 0; start < actividades.length; start += 400) {
          const batch = db.batch();
          for (const raw of actividades.slice(start, start + 400)) {
            const idOriginal = String(raw?.id || '').trim().slice(0, 180);
            const tipo = String(raw?.tipo || '').trim();
            const titulo = String(raw?.titulo || '').trim().slice(0, 160);
            const fecha = String(raw?.fecha || '').trim();
            const hora = String(raw?.hora || '').trim();
            if (!idOriginal || !['partido', 'entrenamiento', 'evento'].includes(tipo) ||
                !titulo || !fechaHoraRecordatorioMadrid(fecha, hora)) continue;
            const id = createHash('sha256').update(tipo + ':' + idOriginal).digest('hex');
            if (idsProcesados.has(id)) { duplicadas++; continue; }
            idsProcesados.add(id);
            const referencia = db.collection('agenda_recordatorios').doc(id);
            const actividad = {
              actividadId: idOriginal, tipo, titulo,
              categoria: String(raw?.categoria || '').trim().slice(0, 80),
              fecha, hora, lugar: String(raw?.lugar || '').trim().slice(0, 180),
              urlMapa: String(raw?.urlMapa || '').trim().slice(0, 1000),
              activa: true, sincronizadaEn: FieldValue.serverTimestamp(),
              sincronizadaPor: user.management.profileId
            };
            if (tipo === 'partido') {
              await db.runTransaction(async tx => {
                const anterior = (await tx.get(referencia)).data();
                const cambios = ['fecha', 'hora', 'lugar'].flatMap(campo => {
                  const antes = anterior?.[campo];
                  const despues = actividad[campo];
                  return antes && despues && antes !== despues ? [{ campo, antes, despues }] : [];
                });
                if (cambios.length && actividad.categoria && anterior.categoria === actividad.categoria) {
                  tx.set(db.collection('cambios_partidos_pendientes').doc(), {
                    actividadId: idOriginal, categoria: actividad.categoria, titulo, cambios,
                    estado: 'pendiente', creadoEn: FieldValue.serverTimestamp()
                  });
                }
                tx.set(referencia, actividad, { merge: true });
              });
            } else {
              batch.set(referencia, actividad, { merge: true });
            }
            guardadas++;
          }
          await batch.commit();
        }
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'guardar_agenda_recordatorios', resource:'agenda_recordatorios', resourceId:String(guardadas) });
        return res.status(200).json({ ok: true, guardadas, duplicadas, omitidas: actividades.length - guardadas - duplicadas, limite: 500 });
      }

      const ahora = Date.now();
      const snap = await db.collection('agenda_recordatorios').where('activa', '==', true).limit(500).get();
      const perfilesSnap = await db.collection('perfiles').limit(300).get();
      const perfiles = perfilesSnap.docs.map(d => d.data());
      const previstos = [];
      for (const doc of snap.docs) {
        const actividad = doc.data();
        const inicio = fechaHoraRecordatorioMadrid(actividad.fecha, actividad.hora);
        if (!inicio || inicio.getTime() < ahora || inicio.getTime() > ahora + 48 * 60 * 60 * 1000) continue;
        for (const anticipacion of [24, 2]) {
          const envioEn = inicio.getTime() - anticipacion * 60 * 60 * 1000;
          if (envioEn < ahora || envioEn > ahora + 48 * 60 * 60 * 1000) continue;
          const envioId = claveRecordatorioEnvio(doc.id, anticipacion);
          const envioSnap = await db.collection('recordatorios_envios').doc(envioId).get();
          const categoriaActividad = normalizarRecordatorio(actividad.categoria);
          const destinatarios = perfiles.filter(perfil => {
            const correo = String(perfil.correo || '').trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return false;
            const rol = normalizarRecordatorio(perfil.rol);
            if (['directiva', 'entrenador', 'segundoentrenador'].includes(rol)) return true;
            if (actividad.tipo === 'evento') return true;
            return Boolean(categoriaActividad && normalizarRecordatorio(perfil.categoria) === categoriaActividad);
          });
          previstos.push({
            actividadId: actividad.actividadId, tipo: actividad.tipo,
            titulo: actividad.titulo, categoria: actividad.categoria || 'Todo el club',
            fecha: actividad.fecha, hora: actividad.hora, lugar: actividad.lugar || '',
            anticipacionHoras: anticipacion, envioEn: new Date(envioEn).toISOString(),
            destinatarios: [...new Set(destinatarios.map(p => String(p.correo).trim().toLowerCase()))].length,
            estado: envioSnap.exists ? (envioSnap.data().estado || 'registrado') : 'pendiente'
          });
        }
      }
      previstos.sort((a, b) => Date.parse(a.envioEn) - Date.parse(b.envioEn));
      return res.status(200).json({ ok: true, modo: 'previsualizacion', enviosReales: false, previstos });
    }

    // Procesador reservado al programador externo; desactivado hasta configurar
    // CRON_SECRET y RECORDATORIOS_ACTIVOS=true en el entorno autorizado.
    if (req.method === 'POST' && req.body?.action === 'procesar-recordatorios') {
      const secret = String(process.env.CRON_SECRET || '');
      const bearer = String(req.headers.authorization || '');
      if (!secret || bearer !== 'Bearer ' + secret || process.env.RECORDATORIOS_ACTIVOS !== 'true') {
        return res.status(403).json({ ok: false, error: 'El envío automático todavía no está activado.' });
      }
      if (process.env.ALTAMIRA_AVISOS_FAMILIARES_HABILITADO === 'true' &&
          entornoCuotasAislado(process.env, JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}').project_id)) {
        const cola = await db.collection('cambios_partidos_pendientes').where('estado', '==', 'pendiente').limit(5).get();
        for (const aviso of cola.docs) {
          const cambio = aviso.data();
          const perfiles = await db.collection('perfiles').where('categoria', '==', cambio.categoria).get();
          const correos = new Set();
          for (const perfil of perfiles.docs) {
            const jugador = perfil.data();
            if (jugador.rol !== 'Jugador' || !jugador.authUid || jugador.gestionProfileId) continue;
            const familiar = await resolverDestinatarioFamiliar(db, auth, perfil.id, jugador.authUid, true);
            if (familiar.ok) correos.add(familiar.correo);
          }
          const token = correos.size ? await obtenerTokenGmailRecordatorios(db) : null;
          const reservado = await db.runTransaction(async tx => {
            if ((await tx.get(aviso.ref)).data()?.estado !== 'pendiente') return false;
            tx.update(aviso.ref, {estado: correos.size ? 'enviando' : 'sin_destinatarios', actualizadoEn: FieldValue.serverTimestamp()});
            return true;
          });
          if (!reservado || !correos.size) continue;
          try {
            const cuerpo = cambio.cambios.map(c => (c.campo === 'lugar' ? 'Pabellón' : c.campo) + ': ' + c.antes + ' → ' + c.despues).join('\n');
            const raw = crearCorreoRecordatorio({usuario:'texterdgc@gmail.com', destinatarios:[...correos],
              titulo:'Cambio de partido · ' + cambio.categoria, mensaje:cambio.titulo + '\n' + cuerpo});
            await enviarCorreoRecordatorio(token, raw);
            await aviso.ref.update({estado:'enviado', destinatarios:correos.size, actualizadoEn:FieldValue.serverTimestamp()});
          } catch {
            await aviso.ref.update({estado:'revision_manual', actualizadoEn:FieldValue.serverTimestamp()});
          }
        }
      }
      const ahora = Date.now();
      const snap = await db.collection('agenda_recordatorios').where('activa', '==', true).limit(500).get();
      const perfilesSnap = await db.collection('perfiles').limit(300).get();
      const perfiles = perfilesSnap.docs.map(d => d.data());
      const candidatos = [];
      for (const doc of snap.docs) {
        const actividad = doc.data();
        const inicio = fechaHoraRecordatorioMadrid(actividad.fecha, actividad.hora);
        if (!inicio || inicio.getTime() <= ahora) continue;
        for (const anticipacion of [24, 2]) {
          const envioEn = inicio.getTime() - anticipacion * 60 * 60 * 1000;
          if (envioEn > ahora || envioEn < ahora - 65 * 60 * 1000) continue;
          const categoria = normalizarRecordatorio(actividad.categoria);
          const destinatarios = [...new Set(perfiles.filter(perfil => {
            const correo = String(perfil.correo || '').trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return false;
            const rol = normalizarRecordatorio(perfil.rol);
            if (['directiva', 'entrenador', 'segundoentrenador'].includes(rol)) return true;
            if (actividad.tipo === 'evento') return true;
            return Boolean(categoria && normalizarRecordatorio(perfil.categoria) === categoria);
          }).map(perfil => String(perfil.correo).trim().toLowerCase()))];
          if (!destinatarios.length) continue;
          candidatos.push({ doc, actividad, anticipacion, destinatarios, envioId: claveRecordatorioEnvio(doc.id, anticipacion) });
        }
      }
      if (!candidatos.length) return res.status(200).json({ ok: true, enviados: 0 });
      const accessToken = await obtenerTokenGmailRecordatorios(db);
      let enviados = 0;
      for (const candidato of candidatos) {
        const envioRef = db.collection('recordatorios_envios').doc(candidato.envioId);
        const reservado = await db.runTransaction(async tx => {
          const actual = await tx.get(envioRef);
          if (actual.exists && ['enviando', 'enviado'].includes(actual.data().estado)) return false;
          tx.set(envioRef, {
            estado: 'enviando', actividadId: candidato.actividad.actividadId,
            anticipacionHoras: candidato.anticipacion, iniciadoEn: FieldValue.serverTimestamp()
          }, { merge: true });
          return true;
        });
        if (!reservado) continue;
        const a = candidato.actividad;
        const titulo = 'Recordatorio: ' + a.titulo + ' (' + candidato.anticipacion + ' h)';
        const mensaje = 'Te recordamos la próxima actividad del club.\n\n' +
          a.titulo + '\nFecha: ' + a.fecha + '\nHora: ' + a.hora +
          (a.lugar ? '\nLugar: ' + a.lugar : '') +
          (a.urlMapa ? '\nUbicación: ' + a.urlMapa : '');
        try {
          const raw = crearCorreoRecordatorio({
            usuario: 'texterdgc@gmail.com', destinatarios: candidato.destinatarios,
            titulo, mensaje
          });
          await enviarCorreoRecordatorio(accessToken, raw);
          await db.collection('avisos').add({
            titulo, mensaje, urgente: false, autor: 'C.D. Rafael Altamira Picanya',
            rolAutor: 'Club', createdAt: FieldValue.serverTimestamp(),
            tipo: 'recordatorio', recordatorioId: candidato.envioId
          });
          await envioRef.set({
            estado: 'enviado', destinatarios: candidato.destinatarios.length,
            completadoEn: FieldValue.serverTimestamp()
          }, { merge: true });
          await registrarAuditoriaSeguridad(db, { actorRole:'Sistema', action:'enviar_recordatorio_automatico', resource:'recordatorios_envios', resourceId:candidato.envioId });
          enviados++;
        } catch (errorEnvio) {
          await envioRef.set({
            estado: 'fallido', motivo: String(errorEnvio?.message || 'Error de envío').slice(0, 250),
            actualizadoEn: FieldValue.serverTimestamp()
          }, { merge: true });
          await registrarAuditoriaSeguridad(db, { actorRole:'Sistema', action:'fallo_recordatorio_automatico', resource:'recordatorios_envios', resourceId:candidato.envioId });
        }
      }
      return res.status(200).json({ ok: true, enviados });
    }

    // Alta y cambio de categoría desde el propio perfil del jugador.
    // La identidad se obtiene del token verificado; nunca se confía en el nombre/categoría enviados por el cliente.
    if (req.method === 'POST' && req.body?.action === 'movimiento-jugador') {
      const bearer = String(req.headers.authorization || '');
      const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!token) return res.status(403).json({ error: 'Inicia sesión con tu cuenta verificada del club.' });
      const decoded = await auth.verifyIdToken(token, true);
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
      await registrarAuditoriaSeguridad(db, { actorUid:decoded.uid, actorRole:'Jugador', action:'registrar_movimiento_jugador', resource:'historial_jugadores', resourceId:eventId });
      return res.status(200).json({ ok: true, movimiento: tipo, duplicado: false });
    }

    // Agenda de eventos del club. Lectura para usuarios verificados;
    // escritura reservada a Directiva y entrenadores con sesión de gestión.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'eventos-club') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      const [snap, entrenamientosSnap] = await Promise.all([db.collection('eventos_club').orderBy('fecha', 'asc').limit(300).get(), db.collection('entrenamientos_calendario').limit(500).get()]);
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management?.profileId || '', actorRole:user.management?.rol || 'Usuario verificado', action:'consultar_eventos_club', resource:'eventos_club', resourceId:'calendario' });
      // Minimización: los usuarios sin sesión de gestión reciben únicamente campos del calendario.
      const proyectarCalendario=(item,campos)=>{
        const datos=item.data();
        if(user.management)return {...datos,id:item.id};
        const salida={id:item.id};
        for(const campo of campos)if(typeof datos[campo]==='string'||typeof datos[campo]==='boolean'||typeof datos[campo]==='number')salida[campo]=datos[campo];
        return salida;
      };
      const entrenamientos = Object.fromEntries(entrenamientosSnap.docs.map(item => [item.id, proyectarCalendario(item,['fecha','horario','hora'])]));
      const deportivos=await db.collection('eventos_deportivos_club').where('estado','==','planificado').limit(100).get();

      return res.status(200).json({ ok: true, eventos: snap.docs.map(item => proyectarCalendario(item,['titulo','tipo','fecha','hora','lugar','descripcion','categoria'])), entrenamientos, deportivos:deportivos.docs.map(item=>{const d=item.data();return {id:'deportivo-'+item.id,tipo:d.tipo,titulo:d.nombre,categoria:d.categoria,fecha:d.fecha,lugar:d.lugar,origenDeportivo:true};}) });
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'papelera-eventos-club') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('papelera_eventos_club').limit(300).get();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_papelera_eventos', resource:'papelera_eventos_club', resourceId:'listado' });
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
          const trashSnap = await tx.get(trashRef);
          if (trashSnap.exists) throw new Error('Ya existe una copia archivada de este evento. No se ha modificado ningún registro.');
          const original = activeSnap.data();
          tx.create(trashRef, { ...original, eliminadoEn: new Date().toISOString(), eliminadoPor: user.management.nombre });
          tx.delete(activeRef);
        });
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'mover_evento_papelera', resource:'eventos_club', resourceId:eventId });
        return res.status(200).json({ ok: true, eventId, movedToTrash: true });
      }
      if (action === 'restaurar-evento-club') {
        await db.runTransaction(async tx => {
          const trashSnap = await tx.get(trashRef);
          if (!trashSnap.exists) throw new Error('El evento ya no está en la papelera.');
          const { eliminadoEn, eliminadoPor, ...original } = trashSnap.data();
          const activeSnap = await tx.get(activeRef);
          if (activeSnap.exists) throw new Error('Ya existe un evento con este identificador en el calendario.');
          tx.create(activeRef, original);
          tx.delete(trashRef);
        });
        await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'restaurar_evento', resource:'eventos_club', resourceId:eventId });
        return res.status(200).json({ ok: true, eventId, restored: true });
      }
      if (user.management?.profileId !== 'directiva') return res.status(403).json({ error: 'Solo Directiva puede eliminar definitivamente eventos.' });
      await trashRef.delete();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'eliminar_definitivamente_evento', resource:'papelera_eventos_club', resourceId:eventId });
      return res.status(200).json({ ok: true, eventId, permanentlyDeleted: true });
    }

    if (req.method === 'POST' && req.body?.action === 'editar-entrenamiento-calendario') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const raw = req.body?.entrenamiento || {};
      const id = String(raw.id || '').trim();
      const fecha = String(raw.fecha || '').trim();
      const horario = String(raw.horario || '').trim();
      const coincidencia = horario.match(/^([01]\d|2[0-3]):[0-5]\d\s*-\s*([01]\d|2[0-3]):[0-5]\d$/);
      const partesFecha = fecha.split('-').map(Number);
      const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && partesFecha.length === 3 &&
        new Date(partesFecha[0], partesFecha[1] - 1, partesFecha[2]).getFullYear() === partesFecha[0] &&
        new Date(partesFecha[0], partesFecha[1] - 1, partesFecha[2]).getMonth() === partesFecha[1] - 1 &&
        new Date(partesFecha[0], partesFecha[1] - 1, partesFecha[2]).getDate() === partesFecha[2];
      if (!/^entreno-[a-zA-Z0-9_-]{1,170}$/.test(id) || !fechaValida || !coincidencia) return res.status(400).json({ error: 'El entrenamiento, la fecha o el horario no son válidos.' });
      const registro = { fecha, horario, hora: coincidencia[0].slice(0, 5), actualizadoPor: user.management.nombre, actualizadoEn: FieldValue.serverTimestamp() };
      await db.collection('entrenamientos_calendario').doc(id).set(registro, { merge: true });
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'editar_entrenamiento', resource:'entrenamientos_calendario', resourceId:id });
      return res.status(200).json({ ok: true, entrenamiento: { id, fecha, horario, hora: registro.hora } });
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
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'crear_evento_club', resource:'eventos_club', resourceId:ref.id });
      return res.status(201).json({ ok: true, evento: { id: ref.id, ...registro, creadoEn: new Date().toISOString() } });
    }

    // Control de asistencia compartido: usa esta función existente para no
    // superar el límite de funciones Serverless del plan gratuito.
    // Centro de notificaciones: lecturas privadas por usuario/perfil, compartidas entre dispositivos.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'avisos-leidos') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('avisos_lecturas').where('actorKey', '==', user.actorKey).limit(500).get();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management?.profileId || '', actorRole:user.management?.rol || 'Jugador', action:'consultar_avisos_leidos', resource:'avisos_lecturas', resourceId:'propios' });
      return res.status(200).json({ ok: true, leidos: snap.docs.map(item => String(item.data().avisoId || '')).filter(Boolean) });
    }

    // Informe agregado de asistencia propia; no incluye datos de terceros.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'mi-informe-asistencia') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({ error: 'Solo el titular de la ficha.' });
      const id = String(req.query?.perfilId || '');
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id, 'utf8') > 1500) return res.status(400).json({ error: 'Ficha no válida.' });
      const ficha = (await db.collection('perfiles').doc(id).get()).data();
      if (!ficha || ficha.authUid !== user.uid || ficha.rol !== 'Jugador') return res.status(403).json({ error: 'Ficha no autorizada.' });
      // Solo registros vinculados explícitamente a la ficha; los históricos ambiguos se conservan.
      const snap = await db.collection('asistencias_sesiones').where('perfilId','==',id).limit(1001).get();
      if (snap.size > 1000) return res.status(409).json({ error: 'Historial demasiado extenso.' });
      const resumen = { asistio: 0, falto: 0, justificada: 0, retraso: 0, otros: 0 };
      const temporada = String(req.query?.temporada || '');
      if (temporada && !/^20\d{2}\/\d{2}$/.test(temporada)) return res.status(400).json({error:'Temporada no válida.'});
      const inicio = temporada ? Number(temporada.slice(0,4)) : 0;
      if (temporada && Number(temporada.slice(5)) !== (inicio+1)%100) return res.status(400).json({error:'Temporada no válida.'});
      const desde = inicio+'-07-01', hasta = (inicio+1)+'-07-01';
      const documentos = temporada ? snap.docs.filter(d=>{const f=String(d.data().fecha||'');return /^\d{4}-\d{2}-\d{2}$/.test(f)&&f>=desde&&f<hasta;}) : snap.docs;
      for (const doc of documentos) {
        const estado = doc.data().estado;
        if (['asistio','falto','justificada','retraso'].includes(estado)) resumen[estado]++;
        else resumen.otros++;
      }
      return res.status(200).json({ ok: true, total: documentos.length, temporada: temporada || null, resumen });
    }

    // Confirmación individual de vínculo histórico por Directiva; nunca reasigna un vínculo existente.
    if (req.method === 'POST' && req.body?.action === 'confirmar-vinculo-asistencia') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva.'});
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({error:'Actualiza primero tu contraseña individual.'});
      const perfilId = String(req.body?.perfilId || '');
      const registroId = String(req.body?.registroId || '');
      const valido = id => id && !id.includes('/') && id !== '.' && id !== '..' && Buffer.byteLength(id,'utf8') <= 1500;
      if (!valido(perfilId) || !valido(registroId) || req.body?.identidadComprobada !== true) return res.status(400).json({error:'Confirma la identidad individual antes de vincular.'});
      const perfilRef = db.collection('perfiles').doc(perfilId);
      const registroRef = db.collection('asistencias_sesiones').doc(registroId);
      const resultado = await db.runTransaction(async tx => {
        const [p,r] = await Promise.all([tx.get(perfilRef),tx.get(registroRef)]);
        const ficha = p.data(), registro = r.data();
        if (!ficha || ficha.rol !== 'Jugador' || !ficha.authUid || !registro || registro.perfilId || registro.nombre !== ficha.nombre || registro.categoria !== ficha.categoria) return false;
        tx.update(registroRef,{perfilId,vinculadoEn:FieldValue.serverTimestamp(),vinculadoPor:user.management.profileId});
        tx.set(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'confirmar_vinculo_asistencia',resource:'asistencias_sesiones',resourceId:registroId,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if (!resultado) return res.status(409).json({error:'Registro ya vinculado, ficha no válida o datos incompatibles.'});
      return res.status(200).json({ok:true});
    }

    // Revisión de vínculos históricos: consulta individual, sin modificar asistencias.
    if (req.method === 'GET' && req.query?.tipo === 'revisar-vinculo-asistencia') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !['directiva', 'dani', 'sergio'].includes(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva.'});
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[user.management.profileId]?.mustChangePassword !== false) return res.status(403).json({error:'Actualiza primero tu contraseña individual.'});
      const id = String(req.query?.perfilId || '');
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id,'utf8') > 1500) return res.status(400).json({error:'Ficha no válida.'});
      const ficha = (await db.collection('perfiles').doc(id).get()).data();
      if (!ficha || ficha.rol !== 'Jugador') return res.status(404).json({error:'Ficha no disponible.'});
      const snap = await db.collection('asistencias_sesiones').where('nombre','==',String(ficha.nombre || '')).limit(501).get();
      if (snap.size > 500) return res.status(409).json({error:'Demasiadas coincidencias para revisar.'});
      const candidatos = snap.docs.filter(d=>!d.data().perfilId && d.data().categoria === ficha.categoria).map(d=>{const x=d.data();return {id:d.id,fecha:x.fecha,tipo:x.tipo,estado:x.estado};});
      await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'revisar_vinculos_asistencia',resource:'asistencias_sesiones',resourceId:id});
      return res.status(200).json({ok:true,soloLectura:true,candidatos,advertencia:'Coincidencias orientativas; no acreditan identidad.'});
    }

    // Ficha privada: lectura propia, sin exponer datos de otros jugadores.
    if (req.method === 'GET' && String(req.query?.tipo || '') === 'mi-ficha-privada') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({ error: 'Solo el titular de la ficha.' });
      const id = String(req.query?.perfilId || '');
      if (!id || id.includes('/') || id === '.' || id === '..' || Buffer.byteLength(id, 'utf8') > 1500) return res.status(400).json({ error: 'Ficha no válida.' });
      const ficha = (await db.collection('perfiles').doc(id).get()).data();
      if (!ficha || ficha.authUid !== user.uid || ficha.rol !== 'Jugador') return res.status(403).json({ error: 'Ficha no autorizada.' });
      return res.status(200).json({ ok: true, ficha: { nombre: String(ficha.nombre || ''), categoria: String(ficha.categoria || ''), dorsal: String(ficha.dorsal || '') } });
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'mi-asistencia-estadisticas') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({error:'Solo la ficha propia de jugador.'});
      const perfilId = String(req.query?.perfilId || '');
      if (!perfilId || perfilId.includes('/')) return res.status(400).json({error:'Ficha no válida.'});
      const ficha = (await db.collection('perfiles').doc(perfilId).get()).data();
      if (!ficha || ficha.authUid !== user.uid || ficha.rol !== 'Jugador') return res.status(403).json({error:'Ficha no autorizada.'});
      // Solo registros vinculados explícitamente a la ficha; los históricos ambiguos se conservan.
      const snap = await db.collection('asistencias_sesiones').where('perfilId','==',perfilId).limit(1001).get();
      if (snap.size > 1000) return res.status(409).json({error:'Historial demasiado extenso para esta consulta.'});
      await registrarAuditoriaSeguridad(db,{actorUid:user.uid,actorRole:'Jugador',action:'consultar_estadisticas_asistencia_propia',resource:'asistencias_sesiones',resourceId:perfilId});
      return res.status(200).json({ok:true,registros:snap.docs.map(d=>{const x=d.data();return {sessionId:x.sessionId,fecha:x.fecha,tipo:x.tipo,estado:x.estado};})});
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'asistencias-sesiones') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('asistencias_sesiones').orderBy('fecha', 'desc').limit(5001).get();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_asistencias_sesiones', resource:'asistencias_sesiones', resourceId:'ultimas_5000' });
      if (snap.size > 5000) return res.status(409).json({ error:'Hay más de 5.000 marcas de asistencia. La consulta se ha detenido para no mostrar estadísticas incompletas; será necesario consultar el historial por periodos.' });
      return res.status(200).json({ ok: true, registros: snap.docs.map(item => ({ id: item.id, ...item.data() })) });
    }

    if (req.method === 'POST' && req.body?.action === 'registrar-asistencia-sesion') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const raw = req.body?.sesion || {};
      const tipo = String(raw.tipo || '').trim();
      const fecha = String(raw.fecha || '').trim();
      const categoria = String(raw.categoria || '').trim().slice(0, 100);
      const titulo = String(raw.titulo || '').trim().slice(0, 140);
      const sessionId = String(raw.sessionId || '').trim();
      const entradas = Array.isArray(req.body?.asistencias) ? req.body.asistencias : [];
      const partesFecha = fecha.split('-').map(Number);
      const fechaConvertida = new Date(Date.UTC(partesFecha[0], partesFecha[1] - 1, partesFecha[2]));
      const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && partesFecha[0] >= 1900 && partesFecha[0] <= 2100 &&
        fechaConvertida.toISOString().slice(0, 10) === fecha;
      if (!['entrenamiento', 'partido'].includes(tipo) || !fechaValida ||
          !categoria || !titulo || !/^[a-zA-Z0-9_-]{1,180}$/.test(sessionId) || !entradas.length || entradas.length > 100) {
        return res.status(400).json({ error: 'La sesión o las asistencias no son válidas. Comprueba la fecha y que no haya más de 100 jugadores.' });
      }
      const batch = db.batch();
      let guardadas = 0;
      const playerKeysSesion = new Set();
      for (const entrada of entradas) {
        const playerKey = String(entrada?.playerKey || '').trim().slice(0, 180);
        if (playerKey && playerKeysSesion.has(playerKey)) return res.status(400).json({error:'La sesión contiene al mismo jugador más de una vez. No se ha guardado ningún cambio; revisa la lista.'});
        if (playerKey) playerKeysSesion.add(playerKey);
        const nombre = String(entrada?.nombre || '').trim().slice(0, 100);
        const estado = String(entrada?.estado || '').trim();
        const categoriaJugador = String(entrada?.categoria || categoria).trim().slice(0, 100);
        if (!playerKey || !nombre || !categoriaJugador || !['asistio', 'falto', 'justificada', 'retraso'].includes(estado)) {
          return res.status(400).json({ error: 'Hay una marca de asistencia incompleta o con un estado no válido. No se ha guardado ningún cambio.' });
        }
        const perfilId = String(entrada?.perfilId || '').trim();
        let vinculo = {};
        if (perfilId && !perfilId.includes('/') && perfilId !== '.' && perfilId !== '..' && Buffer.byteLength(perfilId,'utf8') <= 1500) {
          const ficha = (await db.collection('perfiles').doc(perfilId).get()).data();
          if (ficha?.rol === 'Jugador' && ficha.nombre === nombre && ficha.categoria === categoriaJugador) vinculo = { perfilId };
        }
        const id = createHash('sha256').update(sessionId + ':' + playerKey).digest('hex');
        const ref = db.collection('asistencias_sesiones').doc(id);
        const anterior = (await ref.get()).data();
        if (anterior?.perfilId && anterior.perfilId !== vinculo.perfilId) return res.status(409).json({error:'La asistencia ya pertenece a otra ficha o requiere revisión.'});
        if (anterior && !anterior.perfilId) vinculo = {};
        batch.set(ref, {
          ...vinculo,
          sessionId, tipo, fecha, categoria: categoriaJugador, categoriaSesion: categoria, titulo, playerKey, nombre, estado,
          actualizadoPor: user.management.nombre,
          actualizadoEn: FieldValue.serverTimestamp()
        }, { merge: true });
        guardadas++;
      }
      if (!guardadas) return res.status(400).json({ error: 'Marca al menos una asistencia o falta antes de guardar.' });
      await batch.commit();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'registrar_asistencias_sesion', resource:'asistencias_sesiones', resourceId:sessionId });
      return res.status(200).json({ ok: true, guardadas, sessionId });
    }

    if (req.method === 'POST' && req.body?.action === 'eliminar-asistencia-sesion') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const registroId = String(req.body?.registroId || '').trim().toLowerCase();
      if (!/^[a-f0-9]{64}$/.test(registroId)) {
        return res.status(400).json({ error: 'El registro de asistencia no es válido.' });
      }
      const ref = db.collection('asistencias_sesiones').doc(registroId);
      const resultado=await db.runTransaction(async tx=>{
        const snap=await tx.get(ref);
        if(!snap.exists)return 404;
        const registro=snap.data()||{};
        const sessionId=String(registro.sessionId||''),playerKey=String(registro.playerKey||'');
        if(!sessionId||!playerKey||createHash('sha256').update(sessionId+':'+playerKey).digest('hex')!==registroId||!['asistio','falto','justificada','retraso'].includes(String(registro.estado||'')))return 409;
        tx.create(db.collection('archivo_asistencias_privado').doc(),{coleccion:'asistencias_sesiones',registroId,registro,archivadoEn:FieldValue.serverTimestamp(),actorUid:user.uid,actorProfileId:user.management.profileId});
        tx.delete(ref);
        return 200;
      });
      if(resultado!==200)return res.status(resultado).json({error:'Registro inexistente o no válido. No se ha modificado.'});
      return res.status(200).json({ ok: true, eliminado: true, registroId });
    }

    if (req.method === 'GET' && String(req.query?.tipo || '') === 'asistencia') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error) return res.status(403).json({ error: user.error });
      const snap = await db.collection('asistencias_partidos').limit(2000).get();
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'consultar_asistencia_partidos', resource:'asistencias_partidos', resourceId:'listado' });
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
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management?.profileId || '', actorRole:user.management?.rol || 'Jugador', action:'marcar_avisos_leidos', resource:'avisos_lecturas', resourceId:String(ids.length) });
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
      const ref=db.collection('asistencias_partidos').doc(id);
      await db.runTransaction(async tx=>{
        const snap=await tx.get(ref);
        if(!snap.exists)return;
        tx.create(db.collection('archivo_asistencias_privado').doc(),{coleccion:'asistencias_partidos',registroId:id,registro:snap.data(),archivadoEn:FieldValue.serverTimestamp(),actorUid:user.uid,actorProfileId:user.management.profileId});
        tx.delete(ref);
      });
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management.profileId, actorRole:user.management.rol, action:'eliminar_asistencia_partido', resource:'asistencias_partidos', resourceId:id });
      return res.status(200).json({ ok: true, partidoId, actorKey });
    }

    if (req.method === 'POST' && req.body?.action === 'consultar-vinculo-convocatoria') {
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const jugadorId=cleanPartidoId(req.body?.jugadorId);
      if(!jugadorId)return res.status(400).json({error:'Ficha no válida.'});
      const v=(await db.collection('vinculos_convocatorias_privados').doc(jugadorId).get()).data();

      return res.status(200).json({ok:true,vinculo:v&&v.estado!=='revocado'?{perfilId:v.perfilId}:null});
    }
    if (req.method === 'POST' && req.body?.action === 'revocar-vinculo-convocatoria') {
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const jugadorId=cleanPartidoId(req.body?.jugadorId),perfilId=cleanPartidoId(req.body?.perfilId);
      if(!jugadorId||!perfilId||req.body?.confirmacion!==true)return res.status(400).json({error:'Confirma el vínculo que deseas revocar.'});
      const ref=db.collection('vinculos_convocatorias_privados').doc(jugadorId),inverso=db.collection('vinculos_convocatorias_perfiles').doc(perfilId);
      const ok=await db.runTransaction(async tx=>{
        const [v,i]=await Promise.all([tx.get(ref),tx.get(inverso)]);
        if(!v.exists||!i.exists||v.data()?.perfilId!==perfilId||i.data()?.jugadorId!==jugadorId||v.data()?.estado==='revocado'||i.data()?.estado==='revocado')return false;
        const revocacion={estado:'revocado',revocadoPor:user.management.profileId,revocadoEn:FieldValue.serverTimestamp()};
        tx.create(ref.collection('historial').doc(),{...v.data(),...revocacion});
        tx.create(inverso.collection('historial').doc(),{...i.data(),...revocacion});
        tx.update(ref,revocacion);tx.update(inverso,revocacion);
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'revocar_vinculo_convocatoria',resource:'vinculos_convocatorias_privados',resourceId:jugadorId,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(!ok)return res.status(409).json({error:'El vínculo no existe, ha cambiado o ya fue revocado.'});
      return res.status(200).json({ok:true});
    }

    if(req.method==='POST'&&req.body?.action==='cuentas-vinculables'){
      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const id=cleanPartidoId(req.body?.jugadorId);
      if(!id)return res.status(400).json({error:'Ficha no válida.'});
      const ficha=(await db.collection('plantilla').doc(id).get()).data();
      if(!ficha)return res.status(404).json({error:'Ficha no disponible.'});
      const normal=x=>String(x||'').trim().normalize('NFC').toLowerCase();
      if(!normal(ficha.correo))return res.status(200).json({ok:true,cuentas:[],motivo:'La ficha oficial no tiene correo electrónico.'});
      const snap=await db.collection('perfiles').where('rol','==','Jugador').limit(1001).get();
      if(snap.size>1000)return res.status(409).json({error:'Demasiadas fichas; requiere revisión.'});
      const cuentas=await Promise.all(snap.docs.filter(d=>{const p=d.data();return p.authUid&&normal(p.nombre)===normal(ficha.nombre)&&normal(p.correo)===normal(ficha.correo)&&convocatoriaCompatible(ficha,p);}).map(async d=>{const p=d.data();const celebra=user.management.profileId==='directiva'?await consultarContratoAlta(db,user.management,d.id,p):null;return {id:d.id,nombre:p.nombre,categoria:p.categoria,correo:p.correo,...(celebra?{celebra}:{})};}));
      // Cache-Control privado ya establecido por protegerRespuestaApi al entrar.
      return res.status(200).json({ok:true,cuentas,motivo:cuentas.length?'':'No hay cuentas con nombre, correo y categoría coincidentes.'});
    }

    if (req.method === 'POST' && req.body?.action === 'vincular-ficha-convocatoria') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva.'});
      const jugadorId=cleanPartidoId(req.body?.jugadorId), perfilId=cleanPartidoId(req.body?.perfilId);
      if(!jugadorId||!perfilId||req.body?.confirmacion!==true)return res.status(400).json({error:'Selecciona ambas fichas y confirma la identidad.'});
      const contrato=req.body?.contratoCelebra;
      if(contrato!==undefined&&(user.management.profileId!=='directiva'||contrato?.confirmacion!==true))return res.status(403).json({error:'Solo Directiva puede confirmar el contrato de Altamira Celebra.'});
      const ref=db.collection('vinculos_convocatorias_privados').doc(jugadorId);
      const inverso=db.collection('vinculos_convocatorias_perfiles').doc(perfilId);
      const ok=await db.runTransaction(async tx=>{
        const [j,p,v,i]=await Promise.all([tx.get(db.collection('plantilla').doc(jugadorId)),tx.get(db.collection('perfiles').doc(perfilId)),tx.get(ref),tx.get(inverso)]);
        const ficha=j.data(), perfil=p.data();
        if(!ficha||!perfil||perfil.rol!=='Jugador'||!perfil.authUid||!convocatoriaCompatible(ficha,perfil))return false;
        const normal=x=>String(x||'').trim().normalize('NFC').toLowerCase();
        if(!normal(ficha.nombre)||normal(ficha.nombre)!==normal(perfil.nombre)||!normal(ficha.correo)||normal(ficha.correo)!==normal(perfil.correo))return false;
        if((v.exists&&v.data()?.estado!=='revocado')||(i.exists&&i.data()?.estado!=='revocado'))return false;
        const ahora=new Date();
        const permiso=contrato===undefined?null:await prepararContratoAlta(db,tx,{gestion:user.management,id:perfilId,perfil,contrato},ahora);
        if(contrato!==undefined&&!permiso)return 'contrato_no_valido';
        if(permiso)guardarContratoCelebra(db,tx,permiso,contrato.fechaCaducidad,ahora);
        tx.set(ref,{perfilId,authUid:perfil.authUid,estado:'activo',creadoPor:user.management.profileId,creadoEn:FieldValue.serverTimestamp()});
        tx.set(inverso,{jugadorId,estado:'activo',creadoEn:FieldValue.serverTimestamp()});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'vincular_ficha_convocatoria',resource:'vinculos_convocatorias_privados',resourceId:jugadorId,createdAt:FieldValue.serverTimestamp()});
        return true;
      });
      if(ok==='contrato_no_valido')return res.status(409).json({error:'No se pudo confirmar Altamira Celebra: verifica la fecha de nacimiento, la vigencia y las preferencias existentes. Puedes confirmar el alta sin activar Celebra.'});
      if(!ok)return res.status(409).json({error:'Las fichas no coinciden o ya existe un vínculo. Requiere revisión.'});
      return res.status(201).json({ok:true,celebraActivado:contrato!==undefined});
    }

    if (req.method === 'POST' && req.body?.action === 'mi-convocatoria') {

      const user = await authorizeAttendance(req, auth, false);
      if (user.error || user.management) return res.status(403).json({error:'Solo cuentas individuales verificadas.'});
      const partidoId = cleanPartidoId(req.body?.partidoId);
      if (!partidoId) return res.status(400).json({error:'Partido no válido.'});
      const resultado = await db.runTransaction(async tx => {
        const perfiles = await tx.get(db.collection('perfiles').where('authUid','==',user.uid).limit(2));
        if (perfiles.size !== 1) return null;
        const perfil = perfiles.docs[0];
        if (perfil.data().rol !== 'Jugador') return null;
        const inverso = (await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(perfil.id))).data();
        const jugadorId = cleanPartidoId(inverso?.jugadorId);
        if (!jugadorId || inverso.estado !== 'activo') return null;
        const vinculo = (await tx.get(db.collection('vinculos_convocatorias_privados').doc(jugadorId))).data();
        if (vinculo?.estado !== 'activo' || vinculo.perfilId !== perfil.id || vinculo.authUid !== user.uid) return null;
        const id = createHash('sha256').update(JSON.stringify([partidoId,jugadorId])).digest('hex');
        const registro = (await tx.get(db.collection('convocatorias_club').doc(id))).data();
        const estado=registro?.partidoId===partidoId&&registro.jugadorId===jugadorId&&['convocado','desconvocado'].includes(registro.estado)?registro.estado:null;
        if(estado!=='convocado')return {estado,plan:null};
        const plan=(await tx.get(db.collection('desplazamientos_club').doc(partidoId))).data();
        const transporte=(await tx.get(db.collection('transporte_club').doc(partidoId))).data();
        const asignacion=transporte?.partidoId===partidoId&&Array.isArray(transporte.asignaciones)?transporte.asignaciones.find(x=>x.jugadorId===jugadorId):null;
        const vehiculo=asignacion&&Array.isArray(transporte.vehiculos)?transporte.vehiculos.find(x=>x.id===asignacion.vehiculoId):null;
        return {estado,transporte:vehiculo?{conductor:vehiculo.conductor,vehiculo:vehiculo.vehiculo}:null,plan:plan?.partidoId===partidoId?{punto:plan.punto,fecha:plan.fecha,hora:plan.hora,horaSalida:plan.horaSalida||''}:null};
      });
      return res.status(200).json({ok:true,estado:resultado?.estado||null,plan:resultado?.plan||null,transporte:resultado?.transporte||null});
    }

    if(req.method==='POST'&&req.body?.action==='actualizar-evento-deportivo'){

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const id=req.body?.id,estado=req.body?.estado;
      const nombre=String(req.body?.nombre||'').trim(),categoria=String(req.body?.categoria||'').trim(),fecha=String(req.body?.fecha||''),lugar=String(req.body?.lugar||'').trim();
      const dia=new Date(fecha+'T00:00:00Z');
      if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id)||!['planificado','aplazado','cancelado','finalizado'].includes(estado)||!nombre||nombre.length>150||!categoria||categoria.length>80||!lugar||lugar.length>200||!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!Number.isFinite(dia.getTime())||dia.toISOString().slice(0,10)!==fecha)return res.status(400).json({error:'Datos no válidos.'});
      const ref=db.collection('eventos_deportivos_club').doc(id);
      const actualizado=await db.runTransaction(async tx=>{
        const snap=await tx.get(ref);
        if(!snap.exists)return 'inexistente';
        const anterior=snap.data();
        const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
        const validacion=validarCambioEvento(anterior,{nombre,categoria,fecha,lugar,estado},hoy);
        if(validacion!=='ok')return validacion;
        const datos={nombre,categoria,fecha,lugar,estado};
        if(Object.keys(datos).every(k=>anterior[k]===datos[k]))return 'ok';
        tx.set(ref,{...datos,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre},{merge:true});
        tx.create(ref.collection('historial').doc(),{anterior:{nombre:anterior.nombre,categoria:anterior.categoria,fecha:anterior.fecha,lugar:anterior.lugar,estado:anterior.estado},nuevo:datos,fechaCambio:FieldValue.serverTimestamp(),responsable:user.management.nombre});
        return 'ok';
      });
      if(actualizado==='ok')return res.status(200).json({ok:true});
      if(actualizado==='inexistente')return res.status(404).json({error:'Evento inexistente.'});
      return res.status(409).json({error:actualizado==='fecha_futura'?'No se puede finalizar un evento con fecha futura.':'No se puede modificar un evento cerrado o realizar ese cambio de estado.'});
    }

    if(req.method==='POST'&&['listar-eventos-deportivos','crear-evento-deportivo'].includes(req.body?.action)){

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const col=db.collection('eventos_deportivos_club');
      if(req.body.action==='listar-eventos-deportivos'){
        const snap=await col.orderBy('fecha','desc').limit(100).get();
        return res.status(200).json({ok:true,eventos:snap.docs.map(d=>({id:d.id,...d.data()}))});
      }
      const tipo=req.body?.tipo;
      const nombre=String(req.body?.nombre||'').trim(),categoria=String(req.body?.categoria||'').trim(),fecha=String(req.body?.fecha||''),lugar=String(req.body?.lugar||'').trim();
      const dia=new Date(fecha+'T00:00:00Z');
      if(!['torneo','amistoso'].includes(tipo)||!nombre||nombre.length>150||!categoria||categoria.length>80||!lugar||lugar.length>200||!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!Number.isFinite(dia.getTime())||dia.toISOString().slice(0,10)!==fecha)return res.status(400).json({error:'Datos del evento no válidos.'});
      const id=createHash('sha256').update(JSON.stringify([tipo,nombre.toLowerCase(),categoria.toLowerCase(),fecha,lugar.toLowerCase()])).digest('hex');
      const ref=col.doc(id);
      const creado=await db.runTransaction(async tx=>{
        if((await tx.get(ref)).exists)return false;
        tx.create(ref,{tipo,nombre,categoria,fecha,lugar,estado:'planificado',creadoEn:FieldValue.serverTimestamp(),creadoPor:user.management.nombre});
        return true;
      });
      return res.status(creado?201:409).json(creado?{ok:true,id}:{error:'El evento ya está registrado.'});
    }

    if(req.method==='POST'&&req.body?.action==='retirar-pasajero'){

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const partidoId=cleanPartidoId(req.body?.partidoId),jugadorId=cleanPartidoId(req.body?.jugadorId);
      if(!partidoId||!jugadorId)return res.status(400).json({error:'Datos no válidos.'});
      const ref=db.collection('transporte_club').doc(partidoId);
      const asignaciones=await db.runTransaction(async tx=>{
        const d=(await tx.get(ref)).data();
        const lista=Array.isArray(d?.asignaciones)?d.asignaciones:[];
        const nueva=lista.filter(x=>x.jugadorId!==jugadorId);
        if(nueva.length!==lista.length)tx.update(ref,{asignaciones:nueva,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre});
        return nueva;
      });
      return res.status(200).json({ok:true,asignaciones});
    }

    if(req.method==='POST'&&req.body?.action==='asignar-pasajero'){

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const partidoId=cleanPartidoId(req.body?.partidoId),jugadorId=cleanPartidoId(req.body?.jugadorId);
      const vehiculoId=req.body?.vehiculoId;
      if(!partidoId||!jugadorId||typeof vehiculoId!=='string'||!/^[a-f0-9]{64}$/.test(vehiculoId))return res.status(400).json({error:'Asignación no válida.'});
      const ref=db.collection('transporte_club').doc(partidoId);
      const convocatoriaId=createHash('sha256').update(JSON.stringify([partidoId,jugadorId])).digest('hex');
      const resultado=await db.runTransaction(async tx=>{
        const [transporte,convocatoria]=await Promise.all([tx.get(ref),tx.get(db.collection('convocatorias_club').doc(convocatoriaId))]);
        const c=convocatoria.data();
        if(c?.estado!=='convocado'||c.partidoId!==partidoId||c.jugadorId!==jugadorId)return 'Jugador no convocado.';
        const d=transporte.data(),lista=Array.isArray(d?.vehiculos)?d.vehiculos:[];
        const v=lista.find(x=>x.id===vehiculoId);
        if(!v)return 'Vehículo inexistente.';
        const asignaciones=(Array.isArray(d?.asignaciones)?d.asignaciones:[]).filter(x=>x.jugadorId!==jugadorId);
        if(asignaciones.filter(x=>x.vehiculoId===vehiculoId).length>=v.plazas)return 'No quedan plazas.';
        asignaciones.push({jugadorId,vehiculoId});
        tx.set(ref,{asignaciones,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre},{merge:true});
        return asignaciones;
      });
      if(!Array.isArray(resultado))return res.status(409).json({error:resultado});
      return res.status(200).json({ok:true,asignaciones:resultado});
    }

    if(req.method==='POST'&&['consultar-vehiculos','guardar-vehiculo'].includes(req.body?.action)){

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const partidoId=cleanPartidoId(req.body?.partidoId);
      if(!partidoId)return res.status(400).json({error:'Partido no válido.'});
      const ref=db.collection('transporte_club').doc(partidoId);
      if(req.body.action==='consultar-vehiculos'){
        const data=(await ref.get()).data();
        return res.status(200).json({ok:true,vehiculos:Array.isArray(data?.vehiculos)?data.vehiculos:[],asignaciones:Array.isArray(data?.asignaciones)?data.asignaciones:[]});
      }
      const conductor=String(req.body?.conductor||'').trim();
      const vehiculo=String(req.body?.vehiculo||'').trim();
      const plazas=req.body?.plazas;
      if(!conductor||conductor.length>100||!vehiculo||vehiculo.length>80||!Number.isInteger(plazas)||plazas<0||plazas>8)return res.status(400).json({error:'Indica conductor, vehículo y entre 0 y 8 plazas libres, sin contar al conductor.'});
      const id=createHash('sha256').update(JSON.stringify([conductor.toLowerCase(),vehiculo.toLowerCase()])).digest('hex');
      const resultado=await db.runTransaction(async tx=>{
        const [partido,actual]=await Promise.all([tx.get(db.collection('partidos').doc(partidoId)),tx.get(ref)]);
        if(!partido.exists)return 'inexistente';
        const lista=Array.isArray(actual.data()?.vehiculos)?actual.data().vehiculos:[];
        if(lista.length>=30&&!lista.some(v=>v.id===id))return 'limite';
        const asignaciones=Array.isArray(actual.data()?.asignaciones)?actual.data().asignaciones:[];
        if(asignaciones.filter(x=>x.vehiculoId===id).length>plazas)return 'capacidad';
        const vehiculos=[...lista.filter(v=>v.id!==id),{id,conductor,vehiculo,plazas}];
        tx.set(ref,{partidoId,vehiculos,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre},{merge:true});
        return vehiculos;
      });
      if(!Array.isArray(resultado))return res.status(409).json({error:resultado==='capacidad'?'No puedes reducir las plazas por debajo de los pasajeros asignados.':'Partido inexistente o límite de vehículos alcanzado.'});
      return res.status(200).json({ok:true,vehiculos:resultado});
    }

    if (req.method === 'POST' && ['consultar-desplazamiento','guardar-desplazamiento'].includes(req.body?.action)) {

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const partidoId=cleanPartidoId(req.body?.partidoId);
      if(!partidoId)return res.status(400).json({error:'Partido no válido.'});
      const ref=db.collection('desplazamientos_club').doc(partidoId);
      if(req.body.action==='consultar-desplazamiento'){
        const d=(await ref.get()).data();
        return res.status(200).json({ok:true,plan:d?{punto:d.punto,fecha:d.fecha,hora:d.hora,horaSalida:d.horaSalida||''}:null});
      }
      const punto=String(req.body?.punto||'').trim();
      const fecha=String(req.body?.fecha||'');
      const hora=String(req.body?.hora||'');
      const horaSalida=String(req.body?.horaSalida||'');
      if(horaSalida&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(horaSalida)||horaSalida<hora))return res.status(400).json({error:'La salida debe ser igual o posterior a la reunión, en la misma fecha.'});
      if(!punto||punto.length>200||!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora))return res.status(400).json({error:'Indica punto, fecha y hora de reunión válidos.'});
      const instante=new Date(fecha+'T00:00:00Z');
      if(!Number.isFinite(instante.getTime())||instante.toISOString().slice(0,10)!==fecha)return res.status(400).json({error:'Fecha no válida.'});
      const guardado=await db.runTransaction(async tx=>{
        const partido=await tx.get(db.collection('partidos').doc(partidoId));
        if(!partido.exists)return false;
        tx.set(ref,{partidoId,punto,fecha,hora,horaSalida,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre},{merge:true});
        return true;
      });
      if(!guardado)return res.status(404).json({error:'Partido inexistente.'});
      return res.status(200).json({ok:true,plan:{punto,fecha,hora,horaSalida}});
    }

    if (req.method === 'POST' && req.body?.action === 'confirmaciones-convocados') {

      const user=await authorizeAttendance(req,auth,true);
      if(user.error||!esGestionCompartida(user.management?.profileId))return res.status(403).json({error:'Solo Directiva.'});
      const partidoId=cleanPartidoId(req.body?.partidoId);
      if(!partidoId)return res.status(400).json({error:'Partido no válido.'});
      const registros=await db.runTransaction(async tx=>{
        const snap=await tx.get(db.collection('convocatorias_club').where('partidoId','==',partidoId).limit(101));
        if(snap.size>100)return null;
        return Promise.all(snap.docs.filter(d=>d.data().estado==='convocado').map(async d=>{
          const jugadorId=cleanPartidoId(d.data().jugadorId);
          const resultado={jugadorId,estado:'sin_vinculo'};
          if(!jugadorId)return resultado;
          const v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(jugadorId))).data();
          if(v?.estado!=='activo'||!cleanPartidoId(v.perfilId)||!v.authUid)return resultado;
          const [p,i]=await Promise.all([tx.get(db.collection('perfiles').doc(v.perfilId)),tx.get(db.collection('vinculos_convocatorias_perfiles').doc(v.perfilId))]);
          if(p.data()?.rol!=='Jugador'||p.data()?.authUid!==v.authUid||i.data()?.estado!=='activo'||i.data()?.jugadorId!==jugadorId)return resultado;
          const id=createHash('sha256').update(partidoId+':uid:'+v.authUid).digest('hex');
          const respuesta=(await tx.get(db.collection('asistencias_partidos').doc(id))).data();
          resultado.estado=respuesta?.partidoId===partidoId&&respuesta.uid===v.authUid&&respuesta.actorKey==='uid:'+v.authUid&&['si','no'].includes(respuesta.estado)?respuesta.estado:'pendiente';
          return resultado;
        }));
      });
      if(!registros)return res.status(409).json({error:'Demasiados registros para consultar conjuntamente.'});
      return res.status(200).json({ok:true,registros});
    }

    if (req.method === 'POST' && req.body?.action === 'listar-convocados') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva puede consultar convocatorias.'});
      const partidoId = cleanPartidoId(req.body?.partidoId);
      if (!partidoId) return res.status(400).json({error:'Partido no válido.'});
      const snap = await db.collection('convocatorias_club').where('partidoId','==',partidoId).limit(501).get();
      if (snap.size > 500) return res.status(409).json({error:'Demasiados registros para mostrar la convocatoria completa.'});

      return res.status(200).json({ok:true,registros:snap.docs.map(d=>({jugadorId:d.data().jugadorId,estado:d.data().estado}))});
    }
    if (req.method === 'POST' && req.body?.action === 'guardar-convocado') {
      const user = await authorizeAttendance(req, auth, true);
      if (user.error || !esGestionCompartida(user.management?.profileId)) return res.status(403).json({error:'Solo Directiva puede gestionar convocatorias.'});
      const partidoId = cleanPartidoId(req.body?.partidoId);
      const jugadorId = cleanPartidoId(req.body?.jugadorId);
      const estado = req.body?.estado;
      if (!partidoId || !jugadorId || !['convocado','desconvocado'].includes(estado)) return res.status(400).json({error:'Partido, jugador o estado no válido.'});
      const id = createHash('sha256').update(JSON.stringify([partidoId,jugadorId])).digest('hex');
      const ref = db.collection('convocatorias_club').doc(id);
      const resultado = await db.runTransaction(async tx => {
        const [partido,jugador,actual] = await Promise.all([tx.get(db.collection('partidos').doc(partidoId)),tx.get(db.collection('plantilla').doc(jugadorId)),tx.get(ref)]);
        if (!partido.exists || !jugador.exists) return 'inexistente';
        if (estado === 'convocado' && (partido.data()?.descansa || /descans|cancelad|anulad/i.test([partido.data()?.estado,partido.data()?.estadoFederativoEspecial,partido.data()?.estadoFederativoOriginal,partido.data()?.rival].join(' ')))) return 'partido_no_convocable';
        if (estado === 'convocado' && !convocatoriaCompatible(partido.data(),jugador.data())) return 'categoria_incompatible';
        if (!actual.exists && estado === 'desconvocado') return 'inexistente';
        if(estado==='desconvocado'){
          const transporteRef=db.collection('transporte_club').doc(partidoId);
          const transporte=await tx.get(transporteRef);
          const asignaciones=transporte.data()?.asignaciones;
          if(Array.isArray(asignaciones)&&asignaciones.some(x=>x.jugadorId===jugadorId)){
            tx.update(transporteRef,{asignaciones:asignaciones.filter(x=>x.jugadorId!==jugadorId),actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:user.management.nombre});
          }
        }
        if (actual.exists && actual.data()?.estado === estado) return 'sin_cambios';
        tx.set(ref,{partidoId,jugadorId,estado,actualizadoPor:user.management.nombre,actualizadoEn:FieldValue.serverTimestamp(),...(!actual.exists?{creadoEn:FieldValue.serverTimestamp()}: {})},{merge:true});
        tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:user.uid,actorProfileId:user.management.profileId,actorRole:user.management.rol,action:'guardar_convocado',resource:'convocatorias_club',resourceId:id,createdAt:FieldValue.serverTimestamp()});
        return 'guardado';
      });
      if (resultado === 'partido_no_convocable') return res.status(409).json({error:'No se puede convocar para un partido cancelado, anulado o de descanso.'});
      if (resultado === 'categoria_incompatible') return res.status(400).json({error:'El jugador no pertenece a la categoría del partido.'});
      if (resultado === 'inexistente') return res.status(404).json({error:'No existe el partido, jugador o convocatoria indicada.'});
      return res.status(200).json({ok:true,id,estado,resultado});
    }

    if (req.method === 'POST' && req.body?.action === 'asistencia') {
      const user = await authorizeAttendance(req, auth, false);
      if (user.error) return res.status(403).json({ error: user.error });
      if (!(await perteneceClubPremios(db,user))) return res.status(403).json({error:'La cuenta debe estar vinculada a un jugador del club o a un perfil de gestión autorizado.'});
      const partidoId = cleanPartidoId(req.body?.partidoId);
      const estado = String(req.body?.estado || '');
      if (!partidoId || !['si', 'no'].includes(estado)) {
        return res.status(400).json({ error: 'El partido o la respuesta de asistencia no son válidos.' });
      }
      const nombre = String(user.nombre || req.body?.nombre || 'Jugador').trim().slice(0, 100) || 'Jugador';
      const id = createHash('sha256').update(`${partidoId}:${user.actorKey}`).digest('hex');
      const aceptada = await db.runTransaction(async tx => {
        const partido = await tx.get(db.collection('partidos').doc(partidoId));
        if (/aplaz|suspend|cancel|anulad|descans/i.test([partido.data()?.estadoFederativoEspecial,partido.data()?.estadoFederativoOriginal,partido.data()?.estado].join(' '))) return false;
        tx.set(db.collection('asistencias_partidos').doc(id), {
          partidoId,
          actorKey: user.actorKey,
          uid: user.uid,
          nombre,
          estado,
          actualizadoEn: FieldValue.serverTimestamp()
        }, { merge: true });
        return true;
      });
      if (!aceptada) return res.status(409).json({ error: 'El estado federativo del partido no permite confirmar asistencia.' });
      await registrarAuditoriaSeguridad(db, { actorUid:user.uid, actorProfileId:user.management?.profileId || '', actorRole:user.management?.rol || 'Jugador', action:'responder_asistencia_partido', resource:'asistencias_partidos', resourceId:id });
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
      await registrarAuditoriaSeguridad(db, { actorUid:profile.uid, actorProfileId:profile.profileId, actorRole:profile.rol, action:'consultar_historial_jugadores', resource:'historial_jugadores', resourceId:'ultimos_1000' });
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
    if (!['directiva', 'dani', 'sergio'].includes(profile.profileId)) return res.status(403).json({ error: 'Solo Directiva puede registrar movimientos o bajas.' });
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
    await registrarAuditoriaSeguridad(db, { actorUid:profile.uid, actorProfileId:profile.profileId, actorRole:profile.rol, action:evento.tipo === 'baja' ? 'baja_jugador' : 'registrar_movimiento_jugador', resource:'historial_jugadores', resourceId:eventId });
    return res.status(200).json({ ok: true, id: eventId, duplicado: false });
  } catch (error) {
    console.error('historial-jugadores:', codigoErrorSeguro(error));
    const detalleTecnico = String(error?.message || '');
    const errorInternoDeRuta = /documentPath|resource path|Value for argument/i.test(detalleTecnico);
    const mensaje = errorInternoDeRuta
      ? 'No se pudo guardar el registro por un error interno de referencia. Se ha corregido el origen del problema; inténtalo de nuevo.'
      : 'No se pudo completar la operación. Inténtalo de nuevo y, si el problema continúa, contacta con la Directiva.';
    return res.status(500).json({ error: mensaje });
  }
}
