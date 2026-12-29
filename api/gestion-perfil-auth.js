import {fotoCalendarioAutorizada} from '../server/calendario-cumpleanos.js';
import {edadEnCumpleanos} from '../src/utils/cumpleanosAltamira.js';
import {listarCalendarioCumpleanos,estadoCalendarioPropio} from '../server/calendario-cumpleanos.js';
import {agradecerCumpleanos} from '../server/agradecimientos-cumpleanos.js';
import {buzonEnviadosCumpleanos} from '../server/avisos-cumpleanos.js';
import {historialCumpleanos} from '../server/historial-cumpleanos-altamira.js';
import {felicitarDesdeGestion} from '../server/felicitar-desde-gestion.js';
import {listarCumpleanosVisibles} from '../server/listado-cumpleanos-altamira.js';
import {moderarFelicitacion,pendientesFelicitaciones} from '../server/moderacion-cumpleanos.js';
import { nacimientoValido } from '../src/fecha-altamira.js';
import { normalizarNacimiento, esCumpleanosAltamira, fechaLocalAltamira } from '../src/utils/cumpleanosAltamira.js';
import { solicitudMutacionPermitida, protegerRespuestaApi, codigoErrorSeguro } from '../server/proteccion-api.js';
import { esGestionCompartida } from '../server/gestion-compartida.js';
import { readManagementCookie } from '../server/management-session.js';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { initializeFirestore, FieldValue } from 'firebase-admin/firestore';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const PROFILES = {
  directiva: { nombre: 'José Lázaro López', rol: 'Directiva' },
  dani: { nombre: 'Dani Lázaro', rol: 'Entrenador' },
  sergio: { nombre: 'Sergio Lázaro', rol: 'Entrenador' }
};
const COOKIE_NAME = 'cdra_gestion_session';
const SESSION_SECONDS = 60 * 60 * 12;

let gestionDb;
function services() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta FIREBASE_SERVICE_ACCOUNT.');
  const app = getApps()[0] || initializeApp({ credential: cert(JSON.parse(raw)) });
  gestionDb ||= initializeFirestore(app, { preferRest: true });
  return { auth: getAuth(app), db: gestionDb };
}
function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function verifyPassword(password, record) {
  if (!record?.salt || !record?.hash) return false;
  const actual = scryptSync(password, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
function sign(value) {
  return createHmac('sha256', process.env.GESTION_SESSION_SECRET).update(value).digest('base64url');
}
function makeSession(profileId, uid, sessionVersion = 0) {
  const payload = Buffer.from(JSON.stringify({
    profileId, uid, sessionVersion, nombre: PROFILES[profileId].nombre, rol: PROFILES[profileId].rol,
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS
  })).toString('base64url');
  return payload + '.' + sign(payload);
}
function readSession(req) {
  return readManagementCookie(req, process.env.GESTION_SESSION_SECRET, Object.fromEntries(Object.entries(PROFILES).map(([id,p]) => [id,p.rol])));
}

async function sessionIsCurrent(db, session) {
  if (!session) return false;
  const snap = await db.collection('gestion_seguridad').doc('perfiles').get();
  const record = snap.data()?.credenciales?.[session.profileId];
  return Boolean(record && (record.sessionVersion || 0) === (session.sessionVersion || 0));
}
function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_SECONDS}`);
}
function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`);
}
function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 128;
}
// La auditoría conserva un respaldo de servidor sin bloquear indefinidamente el acceso.
async function registrarAuditoria(db, evento) {
  let reloj;
  try {
    await Promise.race([
      db.collection('auditoria_seguridad').add({ ...evento, createdAt: FieldValue.serverTimestamp() }),
      new Promise((_, reject) => { reloj = setTimeout(() => reject(new Error('AUDITORIA_TIMEOUT')), 2500); })
    ]);
  } catch {
    console.warn('gestion-auditoria-respaldo', JSON.stringify({...evento, createdAt: new Date().toISOString()}));
  } finally { clearTimeout(reloj); }
}
export default async function handler(req, res) {
  protegerRespuestaApi(res);
  if(!solicitudMutacionPermitida(req))return res.status(403).json({error:'Solicitud desde un origen no autorizado.'});

  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Método no permitido.' }); }
  try {
    if (!process.env.GESTION_SESSION_SECRET || process.env.GESTION_SESSION_SECRET.length < 32) {
      return res.status(503).json({ error: 'La seguridad de perfiles aún no está configurada.' });
    }
    const { auth, db } = services();
    const action = String(req.body?.action || '');
    if (action === 'list-profiles') {
      const bearer = String(req.headers.authorization || '');
      if (!bearer.startsWith('Bearer ')) return res.status(401).json({error:'Sesión de Firebase requerida.'});
      const decoded = await auth.verifyIdToken(bearer.slice(7), true);
      if (decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') return res.status(403).json({error:'Cuenta no autorizada.'});
      const perfiles = [];
      const pendientes = [];
      const normalizar = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
      const roles = [...new Set(Object.values(PROFILES).map(p=>p.rol))];
      console.info('gestion-list: token-validado');
      const porRol = new Map(await Promise.all(roles.map(async rol=>[rol,await db.collection('perfiles').where('rol','==',rol).select('nombre','categoria').limit(101).get()])));
      console.info('gestion-list: perfiles-leidos');
      for (const [profileId, p] of Object.entries(PROFILES)) {
        const snap = porRol.get(p.rol);
        const matches = snap.docs.filter(d=>normalizar(d.data().nombre)===normalizar(p.nombre));
        if(snap.size>100 || matches.length!==1) { pendientes.push(p.nombre); continue; }
        perfiles.push({id:matches[0].id,nombre:p.nombre,rol:p.rol,categoria:String(matches[0].data().categoria||p.rol),gestionProfileId:profileId});
      }
      if (!perfiles.length) return res.status(409).json({error:'No se pudo identificar ningún perfil de gestión. Requiere revisión.'});
      return res.status(200).json({ok:true,perfiles,pendientes});
    }
    if (action === 'bootstrap') {
      const bearer = String(req.headers.authorization || '');
      const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!token) return res.status(401).json({ error: 'Sesión de Firebase requerida.' });
      const decoded = await auth.verifyIdToken(token, true);
      if (decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
        return res.status(403).json({ error: 'No autorizado para configurar los perfiles.' });
      }
      if (req.body?.profileId !== 'directiva') return res.status(403).json({ error: 'La configuración inicial debe realizarse desde Directiva.' });
      const ref = db.collection('gestion_seguridad').doc('perfiles');
      const current = await ref.get();
      if (current.exists && current.data()?.inicializado) return res.status(409).json({ error: 'Las contraseñas iniciales ya se han generado. No se pueden volver a mostrar.' });
      const generated = {};
      const records = {};
      for (const id of Object.keys(PROFILES)) {
        const password = randomBytes(12).toString('base64url');
        generated[id] = password;
        records[id] = { ...hashPassword(password), mustChangePassword: true, actualizadoEn: FieldValue.serverTimestamp() };
      }
      await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (snap.exists && snap.data()?.inicializado) throw new Error('BOOTSTRAP_ALREADY_DONE');
        tx.set(ref, { inicializado: true, credenciales: records, creadoEn: FieldValue.serverTimestamp() });
      });
      await db.collection('auditoria_seguridad').add({ actorUid:decoded.uid, actorProfileId:'directiva', actorRole:'Directiva', action:'inicializar_credenciales_gestion', resource:'gestion_seguridad', resourceId:'perfiles', createdAt:FieldValue.serverTimestamp() });
      return res.status(200).json({ ok: true, credentials: generated, message: 'Guarda y comunica cada contraseña por separado. Solo se mostrarán esta vez.' });
    }
    if (action === 'login') {
      const bearer = String(req.headers.authorization || '');
      const firebaseToken = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!firebaseToken) return res.status(401).json({ error: 'Inicia sesión con la cuenta del club.' });
      console.info('gestion-login: validar-token');
      const decoded = await auth.verifyIdToken(firebaseToken, true);
      console.info('gestion-login: token-validado');
      if (decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
        return res.status(403).json({ error: 'Cuenta común de gestión no autorizada.' });
      }
      const profileId = String(req.body?.profileId || '');
      const password = String(req.body?.password || '');
      if (!PROFILES[profileId]) return res.status(400).json({ error: 'Perfil no válido.' });
      console.info('gestion-login: leer-credenciales');
      const snap = await db.collection('gestion_seguridad').doc('perfiles').get();
      console.info('gestion-login: credenciales-leidas');
      if (!snap.exists || !snap.data()?.inicializado) return res.status(409).json({ error: 'Aún no se han configurado las contraseñas. Empieza desde Directiva.' });
      const record = snap.data()?.credenciales?.[profileId];
      if (!validPassword(password) || !verifyPassword(password, record)) {
        await registrarAuditoria(db, { actorUid:decoded.uid, actorProfileId:profileId, actorRole:PROFILES[profileId].rol, action:'fallo_acceso_gestion', resource:'gestion_seguridad', resourceId:profileId });
        return res.status(401).json({ error: 'La contraseña individual no es correcta.' });
      }
      console.info('gestion-login: clave-validada');
      await registrarAuditoria(db, { actorUid: decoded.uid, actorProfileId: profileId, actorRole: PROFILES[profileId].rol, action: 'inicio_sesion_gestion', resource: 'gestion_seguridad', resourceId: profileId });
      console.info('gestion-login: auditoria-completada');
      setSessionCookie(res, makeSession(profileId, decoded.uid, record.sessionVersion || 0));
      return res.status(200).json({ ok: true, profileId, nombre: PROFILES[profileId].nombre, rol: PROFILES[profileId].rol, mustChangePassword: Boolean(record.mustChangePassword) });
    }
    if (action === 'change') {
      const bearer = String(req.headers.authorization || '');
      const firebaseToken = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!firebaseToken) return res.status(401).json({ error: 'Inicia sesión con la cuenta del club.' });
      const decoded = await auth.verifyIdToken(firebaseToken, true);
      if (decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
        return res.status(403).json({ error: 'Cuenta común de gestión no autorizada.' });
      }
      const session = readSession(req);
      if (!session || !(await sessionIsCurrent(db, session)) || session.uid !== decoded.uid) return res.status(401).json({ error: 'La sesión individual no corresponde a esta cuenta o ha caducado. Vuelve a entrar.' });
      const currentPassword = String(req.body?.currentPassword || '');
      const newPassword = String(req.body?.newPassword || '');
      if (!validPassword(newPassword)) return res.status(400).json({ error: 'La nueva contraseña debe tener entre 8 y 128 caracteres.' });
      const ref = db.collection('gestion_seguridad').doc('perfiles');
      if (!validPassword(currentPassword)) return res.status(401).json({error:'La contraseña actual no es correcta.'});
      const nextVersion = await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const record = snap.data()?.credenciales?.[session.profileId];
        if (!record || (record.sessionVersion || 0) !== (session.sessionVersion || 0) || !verifyPassword(currentPassword, record)) return null;
        const version = (record.sessionVersion || 0) + 1;
        const next = {...record, ...hashPassword(newPassword), sessionVersion:version, mustChangePassword:false, actualizadoEn:FieldValue.serverTimestamp()};
        tx.update(ref, {[`credenciales.${session.profileId}`]:next});
        return version;
      });
      if (nextVersion === null) return res.status(401).json({error:'Contraseña incorrecta o sesión revocada.'});
      setSessionCookie(res, makeSession(session.profileId, decoded.uid, nextVersion));
      await registrarAuditoria(db, { actorUid: decoded.uid, actorProfileId: session.profileId, actorRole: session.rol, action: 'cambio_contrasena_gestion', resource: 'gestion_seguridad', resourceId: session.profileId });
      return res.status(200).json({ ok: true, mustChangePassword: false });
    }
    if (action === 'audit-list') {
      const bearer = String(req.headers.authorization || '');
      const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!token) return res.status(401).json({ error: 'Sesión requerida.' });
      const decoded = await auth.verifyIdToken(token, true);
      const session = readSession(req);
      if (!session || !esGestionCompartida(session.profileId) || !(await sessionIsCurrent(db, session)) || session.uid !== decoded.uid ||
          decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') {
        return res.status(403).json({ error: 'Acceso reservado a Directiva.' });
      }
      const credentials = await db.collection('gestion_seguridad').doc('perfiles').get();
      if (credentials.data()?.credenciales?.[session.profileId]?.mustChangePassword !== false) {
        return res.status(403).json({ error: 'Actualiza primero tu contraseña individual.' });
      }
      const snapshot = await db.collection('auditoria_seguridad').orderBy('createdAt', 'desc').limit(50).get();
      const events = snapshot.docs.map(doc => {
        const d = doc.data();
        return { id: doc.id, actorProfileId: d.actorProfileId || null, actorRole: d.actorRole || null,
          action: d.action || null, resource: d.resource || null, createdAt: d.createdAt?.toDate?.().toISOString() || null };
      });
      return res.status(200).json({ ok: true, events });
    }
    if (['birthday-status','birthday-save','birthday-moderation-list','birthday-moderation-save','birthday-player-list','birthday-player-send','birthday-consent','birthday-calendar-consent','birthday-full-consent','birthday-calendar-list','birthday-calendar-photo','birthday-history','birthday-thanks','birthday-notices'].includes(action)) {
      const token = String(req.headers.authorization || '').replace(/^Bearer /, '');
      if (!token) return res.status(401).json({ok:false});
      const decoded = await auth.verifyIdToken(token, true);
      const session = readSession(req);
      if (!session || session.uid !== decoded.uid || decoded.email_verified !== true ||
          String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com' ||
          !(await sessionIsCurrent(db, session))) return res.status(403).json({ok:false});
      const record = (await db.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
      if (record?.mustChangePassword !== false) return res.status(403).json({ok:false});
      if(action==='birthday-player-send'){const resultado=await felicitarDesdeGestion(db,session,req.body||{});return res.status(resultado.ok?200:403).json(resultado);}
      if(action==='birthday-player-list')return res.status(200).json({ok:true,cumpleanos:await listarCumpleanosVisibles(db)});
      if(action.startsWith('birthday-moderation-')){
        if(session.profileId!=='directiva')return res.status(403).json({ok:false});
        if(action==='birthday-moderation-list')return res.status(200).json({ok:true,pendientes:await pendientesFelicitaciones(db)});
        const resultado=await moderarFelicitacion(db,{id:req.body?.id,decision:req.body?.decision,moderador:session.profileId});
        return res.status(resultado.ok?200:409).json(resultado);
      }
      const fechaRef = db.collection('gestion_seguridad').doc('nacimiento_' + session.profileId);
      if(action==='birthday-thanks'){const resultado=await agradecerCumpleanos(db,'gestion:'+session.profileId,req.body?.dia);return res.status(resultado.ok?200:400).json(resultado);}
      if(action==='birthday-calendar-photo')return res.status(200).json({ok:true,foto:await fotoCalendarioAutorizada(db,req.body?.destinatario)});
      if(action==='birthday-calendar-list')return res.status(200).json({ok:true,cumpleanos:await listarCalendarioCumpleanos(db),estadoPropio:await estadoCalendarioPropio(db,'gestion:'+session.profileId,decoded.uid)});
      if(action==='birthday-notices')return res.status(200).json({ok:true,...await buzonEnviadosCumpleanos(db,'gestion:'+session.profileId)});
      if(action==='birthday-history'){
        const cursor=req.body?.cursor;
        if(cursor&&!/^[a-f0-9]{64}$/.test(cursor))return res.status(400).json({ok:false});
        return res.status(200).json({ok:true,...await historialCumpleanos(db,'gestion:'+session.profileId,cursor)});
      }
      if(['birthday-consent','birthday-calendar-consent','birthday-full-consent'].includes(action)){
        if(typeof req.body?.acepta!=='boolean')return res.status(400).json({ok:false});
        const ok=await db.runTransaction(async tx=>{
          const cred=(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()?.credenciales?.[session.profileId];
          const d=(await tx.get(fechaRef)).data();
          if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(session.sessionVersion||0)||!nacimientoValido(d?.fechaNacimiento))return false;
          const hoy=fechaLocalAltamira(),f=d.fechaNacimiento;
          if(req.body.acepta&&Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0)<18)return false;
          if(action==='birthday-full-consent'){
            tx.update(fechaRef,{consentimientoCumpleanos:req.body.acepta,consentimientoCalendarioCumpleanos:req.body.acepta});return true;
          }
          if(action==='birthday-calendar-consent'){
            if(req.body.acepta&&d.consentimientoCumpleanos!==true)return false;
            tx.update(fechaRef,{consentimientoCalendarioCumpleanos:req.body.acepta});
          }else tx.update(fechaRef,{consentimientoCumpleanos:req.body.acepta,...(!req.body.acepta?{consentimientoCalendarioCumpleanos:false}:{})});return true;
        });
        return res.status(ok?200:403).json({ok});
      }
      if (action === 'birthday-save') {
        const fecha = normalizarNacimiento(req.body?.fechaNacimiento);
        if (!fecha || !nacimientoValido(fecha)) return res.status(400).json({error:'Introduce una fecha de nacimiento válida.'});
        const guardada=await db.runTransaction(async tx=>{
          const cred=(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()?.credenciales?.[session.profileId];
          const anterior=await tx.get(fechaRef);
          if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(session.sessionVersion||0))return false;
          if(anterior.data()?.fechaNacimiento)return anterior.data().fechaNacimiento===fecha;
          tx.set(fechaRef,{fechaNacimiento:fecha,actualizadoEn:FieldValue.serverTimestamp()},{merge:true});
          return true;
        });
        if(!guardada)return res.status(409).json({ok:false,error:'La fecha ya está registrada o la sesión ha caducado.'});
        return res.status(200).json({ok:true,profileId:session.profileId,completa:true,cumpleanosHoy:esCumpleanosAltamira(fecha),edadCumpleanos:edadEnCumpleanos(fecha),diaCumpleanosConsulta:fechaLocalAltamira()});
      }
      const fecha = (await fechaRef.get()).data()?.fechaNacimiento;
      return res.status(200).json({ok:true, profileId:session.profileId, completa:Boolean(normalizarNacimiento(fecha)), cumpleanosHoy:esCumpleanosAltamira(fecha),edadCumpleanos:edadEnCumpleanos(fecha), diaCumpleanosConsulta:fechaLocalAltamira()});
    }
    if (action === 'status') {
      const bearer = String(req.headers.authorization || '');
      const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
      if (!token) return res.status(401).json({ ok: false });
      const decoded = await auth.verifyIdToken(token, true);
      const session = readSession(req);
      if (!session || session.uid !== decoded.uid || decoded.email_verified !== true ||
          String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') return res.status(401).json({ ok: false });
      const record = (await db.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
      if (!record || (record.sessionVersion || 0) !== (session.sessionVersion || 0)) return res.status(401).json({ok:false});
      return res.status(200).json({ ok: true, profileId: session.profileId, nombre: session.nombre, rol: session.rol, mustChangePassword: record.mustChangePassword !== false });
    }
    if (action === 'revoke-management-sessions') {
      const bearer = String(req.headers.authorization || '');
      if (!bearer.startsWith('Bearer ')) return res.status(401).json({error:'Inicia sesión.'});
      const decoded = await auth.verifyIdToken(bearer.slice(7), true);
      const session = readSession(req);
      if (!session || session.uid !== decoded.uid || decoded.email_verified !== true || String(decoded.email || '').toLowerCase() !== 'texterdgc@gmail.com') return res.status(403).json({error:'Sesión individual no válida.'});
      const password = req.body?.password;
      if (!validPassword(password)) return res.status(400).json({error:'Introduce tu contraseña individual.'});
      const ref = db.collection('gestion_seguridad').doc('perfiles');
      const revoked = await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const record = snap.data()?.credenciales?.[session.profileId];
        if (!record || (record.sessionVersion || 0) !== (session.sessionVersion || 0) || !verifyPassword(password, record)) return false;
        tx.update(ref, {[`credenciales.${session.profileId}.sessionVersion`]: (record.sessionVersion || 0) + 1});
        return true;
      });
      if (!revoked) return res.status(403).json({error:'Contraseña incorrecta o sesión revocada.'});
      clearSessionCookie(res);
      await db.collection('auditoria_seguridad').add({actorUid:decoded.uid,actorProfileId:session.profileId,actorRole:session.rol,action:'revocar_sesiones_gestion',resource:'gestion_seguridad',resourceId:session.profileId,createdAt:FieldValue.serverTimestamp()});
      return res.status(200).json({ok:true});
    }
    if (action === 'revoke-own-sessions') {
      const token = String(req.headers.authorization || '').replace(/^Bearer /, '');
      if (!token) return res.status(401).json({error:'Inicia sesión.'});
      const decoded = await auth.verifyIdToken(token, true);
      if (!decoded.email_verified || !decoded.uid) return res.status(403).json({error:'Cuenta no verificada.'});
      if (String(decoded.email || '').toLowerCase() === 'texterdgc@gmail.com') return res.status(403).json({error:'La cuenta compartida de gestión requiere un procedimiento independiente.'});
      if (Date.now()/1000 - Number(decoded.auth_time || 0) > 300) return res.status(401).json({error:'Vuelve a iniciar sesión antes de cerrar todas las sesiones.'});
      await auth.revokeRefreshTokens(decoded.uid);
      clearSessionCookie(res);
      await db.collection('auditoria_seguridad').add({actorUid:decoded.uid,actorRole:'Jugador',action:'revocar_sesiones_propias',resource:'firebase_auth',resourceId:decoded.uid,createdAt:FieldValue.serverTimestamp()});
      return res.status(200).json({ok:true});
    }
    if (action === 'logout') {
      const session = readSession(req);
      clearSessionCookie(res);
      if (session) await registrarAuditoria(db, { actorUid:session.uid, actorProfileId:session.profileId, actorRole:session.rol, action:'cerrar_sesion_gestion', resource:'gestion_seguridad', resourceId:session.profileId });
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'Acción no válida.' });
  } catch (error) {
    if (error?.message === 'BOOTSTRAP_ALREADY_DONE') return res.status(409).json({ error: 'Las contraseñas iniciales ya se han generado. No se pueden volver a mostrar.' });
    if (['auth/id-token-expired','auth/id-token-revoked','auth/invalid-id-token','auth/user-disabled','auth/user-not-found'].includes(error?.code)) {
      return res.status(401).json({ error: 'La sesión de Firebase ha caducado o ya no es válida. Vuelve a identificarte.' });
    }
    console.error('gestion-perfil-auth:', codigoErrorSeguro(error));
    return res.status(500).json({ error: 'No se pudo completar la operación de seguridad.' });
  }
}

