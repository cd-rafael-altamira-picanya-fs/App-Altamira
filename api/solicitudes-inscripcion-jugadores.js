import { solicitudMutacionPermitida, protegerRespuestaApi, codigoErrorSeguro } from '../server/proteccion-api.js';
import { readManagementCookie } from '../server/management-session.js';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { createHmac } from 'node:crypto';

const ESTADOS=new Set(['pendiente','en_contacto','lista_espera','aceptada','descartada']);
function services(){const raw=process.env.FIREBASE_SERVICE_ACCOUNT;if(!raw)throw new Error('Servicio de datos no configurado.');const app=getApps()[0]||initializeApp({credential:cert(JSON.parse(raw))});return {store:getFirestore(app),auth:getAuth(app)};}
function db(){return services().store;}
function directiva(req){
 const secret=process.env.GESTION_SESSION_SECRET;
 if(!secret||secret.length<32)return null;
 return readManagementCookie(req,secret,{directiva:'Directiva',dani:'Entrenador',sergio:'Entrenador'});
}

const clean=(v,n)=>String(v??'').trim().replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,n);
function serializar(doc){const d=doc.data();return {id:doc.id,...d,creadoEn:d.creadoEn?.toDate?d.creadoEn.toDate().toISOString():null,actualizadoEn:d.actualizadoEn?.toDate?d.actualizadoEn.toDate().toISOString():null};}
async function notificar(s){
 const store=db();const snap=await store.collection('configuracion_privada').doc('gmail_oauth').get();const c=snap.exists?snap.data():null;
 if(!c?.conectado||!c?.refreshToken||String(c.email||'').toLowerCase()!=='texterdgc@gmail.com')throw new Error('Gmail no está conectado.');
 const id=process.env.GMAIL_OAUTH_CLIENT_ID,secret=process.env.GMAIL_OAUTH_CLIENT_SECRET;if(!id||!secret)throw new Error('OAuth no configurado.');
 const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,client_secret:secret,refresh_token:c.refreshToken,grant_type:'refresh_token'})});
 const td=await tr.json().catch(()=>({}));if(!tr.ok||!td.access_token)throw new Error('No se pudo renovar Gmail.');
 const plain=['Se ha recibido una nueva solicitud de inscripción para el C.D. Rafael Altamira Picanya.','','No se incluyen datos personales en este aviso por correo. Accede al panel privado de Inscripciones en la aplicación para consultar la solicitud.'].join('\\n');
 const html='<h2>Nueva solicitud de inscripción recibida</h2><p>Se ha recibido una nueva solicitud para el C.D. Rafael Altamira Picanya.</p><p>Por privacidad, este aviso no contiene datos personales. Accede al panel privado de Inscripciones en la aplicación para consultar la información.</p>';
 const b64=x=>Buffer.from(x,'utf8').toString('base64').replace(/.{1,76}/g,'$&\r\n');
 const mime=['From: C.D. Rafael Altamira Picanya <texterdgc@gmail.com>','To: altamirafutbolsala@gmail.com','Subject: =?UTF-8?B?'+Buffer.from('Nueva inscripción de jugador/a').toString('base64')+'?=','MIME-Version: 1.0','Content-Type: multipart/alternative; boundary="altamira-inscripcion"','','--altamira-inscripcion','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(plain),'--altamira-inscripcion','Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(html),'--altamira-inscripcion--',''].join('\r\n');
 const sent=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+td.access_token,'Content-Type':'application/json'},body:JSON.stringify({raw:Buffer.from(mime).toString('base64url')})});
 const result=await sent.json().catch(()=>({}));if(!sent.ok||!result.id)throw new Error('Gmail no pudo enviar el aviso.');
}
export default async function handler(req,res){
  protegerRespuestaApi(res);
  if(!solicitudMutacionPermitida(req))return res.status(403).json({error:'Solicitud desde un origen no autorizado.'});
 
 try{
  const {store,auth}=services();
  if(req.method==='POST'){
   const b=req.body;if(!b||typeof b!=='object'||Array.isArray(b))return res.status(400).json({error:'El formulario no tiene un formato válido.'});if(clean(b.website,200))return res.status(200).json({ok:true});
   const names=['nombre','apellido1','apellido2','fechaNacimiento','nacionalidad','dni','direccion','codigoPostal','localidad','telefono','email','categoria','genero','posicion','experiencia','clubAnterior','tallaCamiseta','tallaPantalon','tallaSudadera','tutorNombre','tutorDni','tutorParentesco','tutorTelefono','tutorEmail','emergenciaNombre','emergenciaParentesco','emergenciaTelefono','emergenciaTelefono2','observaciones'];
   if(names.some(k=>b[k]!=null&&typeof b[k]!=='string'))return res.status(400).json({error:'Los campos del formulario deben contener texto válido.'});
   const data=Object.fromEntries(names.map(k=>[k,clean(b[k],k==='observaciones'?1500: k==='direccion'?180:160)]));
   const required=['nombre','apellido1','fechaNacimiento','direccion','codigoPostal','localidad','telefono','email','categoria','genero','emergenciaNombre','emergenciaParentesco','emergenciaTelefono'];
   if(required.some(k=>!data[k]))return res.status(400).json({error:'Completa todos los campos obligatorios.'});
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return res.status(400).json({error:'Introduce un correo electrónico válido.'});
   if(data.telefono.replace(/\D/g,'').length<6||data.emergenciaTelefono.replace(/\D/g,'').length<6)return res.status(400).json({error:'Comprueba los teléfonos de contacto.'});
   if(!/^\d{5}$/.test(data.codigoPostal))return res.status(400).json({error:'Introduce un código postal español de cinco cifras.'});
   const nacimiento=new Date(data.fechaNacimiento+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(data.fechaNacimiento)||Number.isNaN(nacimiento.getTime())||nacimiento.toISOString().slice(0,10)!==data.fechaNacimiento||nacimiento>new Date())return res.status(400).json({error:'La fecha de nacimiento no es válida.'});
   const hoy=new Date();let edad=hoy.getUTCFullYear()-nacimiento.getUTCFullYear();const mm=hoy.getUTCMonth()-nacimiento.getUTCMonth();if(mm<0||(mm===0&&hoy.getUTCDate()<nacimiento.getUTCDate()))edad--;
   if(edad<18&&(!data.tutorNombre||!data.tutorTelefono||!data.tutorEmail||!data.tutorParentesco))return res.status(400).json({error:'Para menores de edad son obligatorios los datos del padre, madre o tutor legal.'});
   if(edad<18&&!['Madre','Padre','Tutor/a legal'].includes(data.tutorParentesco))return res.status(400).json({error:'Selecciona un parentesco válido del tutor legal.'});
   if(edad>=18)for(const campo of ['tutorNombre','tutorDni','tutorParentesco','tutorTelefono','tutorEmail'])data[campo]='';
   if(data.tutorEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.tutorEmail))return res.status(400).json({error:'Introduce un correo electrónico válido del tutor.'});
   if(data.tutorTelefono&&data.tutorTelefono.replace(/\D/g,'').length<6)return res.status(400).json({error:'Comprueba el teléfono del tutor.'});
   if(data.emergenciaTelefono2&&data.emergenciaTelefono2.replace(/\D/g,'').length<6)return res.status(400).json({error:'Comprueba el segundo teléfono de emergencia.'});
   if(!['Benjamín','Alevín','Juvenil','Valenta','Otra / Por determinar'].includes(data.categoria)||!['Masculino','Femenino'].includes(data.genero))return res.status(400).json({error:'Selecciona una categoría y equipo válidos.'});
   if(b.permisoEntrenamientos!==true||b.permisoPartidos!==true||b.permisoDesplazamientos!==true||b.aceptaNormas!==true||b.aceptaPrivacidad!==true)return res.status(400).json({error:'Debes aceptar las autorizaciones obligatorias y la información de privacidad.'});
   const secret=process.env.GESTION_SESSION_SECRET;if(!secret||secret.length<32)throw new Error('Servicio de recepción no configurado.');
   const ip=String(req.headers['x-forwarded-for']||req.headers['x-real-ip']||'unknown').split(',')[0].trim();const ipHash=createHmac('sha256',secret).update(ip).digest('hex');
   const rateRef=store.collection('solicitudes_inscripcion_limites').doc(ipHash);const now=Date.now();
   const allowed=await store.runTransaction(async tx=>{const snap=await tx.get(rateRef);const d=snap.exists?snap.data():{};const start=Number(d.inicio||0);const count=now-start<3600000?Number(d.count||0):0;if(count>=5)return false;tx.set(rateRef,{inicio:count?start:now,count:count+1,actualizadoEn:FieldValue.serverTimestamp()});return true;});
   if(!allowed)return res.status(429).json({error:'Has enviado varias solicitudes en poco tiempo. Inténtalo más tarde.'});
   const solicitud={...data,nombreCompleto:[data.nombre,data.apellido1,data.apellido2].filter(Boolean).join(' '),esMenor:edad<18,permisoEntrenamientos:true,permisoPartidos:true,permisoDesplazamientos:true,permisoImagenes:b.permisoImagenes===true,aceptaNormas:true,aceptaPrivacidad:true,estado:'pendiente',origen:'formulario_publico',notificacionEnviada:false,creadoEn:FieldValue.serverTimestamp()};
   const ref=await store.collection('solicitudes_inscripcion_jugadores').add(solicitud);
   await store.collection('auditoria_seguridad').add({ actorRole:'Publico', action:'nueva_solicitud_inscripcion', resource:'solicitudes_inscripcion_jugadores', resourceId:ref.id, createdAt:FieldValue.serverTimestamp() });
   let notificacionEnviada=false;try{await notificar(solicitud);notificacionEnviada=true;await ref.update({notificacionEnviada:true});}catch(error){await ref.update({notificacionEnviada:false,errorNotificacion:clean(error.message,160)});}
   return res.status(200).json({ok:true,notificacionEnviada});
  }
  const bearer=String(req.headers.authorization||'');const token=bearer.startsWith('Bearer ')?bearer.slice(7):'';
  if(!token)return res.status(401).json({error:'Inicia sesión con la cuenta verificada de gestión.'});
  let decoded;try{decoded=await auth.verifyIdToken(token, true);}catch(error){if(['auth/id-token-expired','auth/id-token-revoked','auth/invalid-id-token','auth/argument-error','auth/user-disabled','auth/user-not-found'].includes(error?.code))return res.status(401).json({error:'La sesión de gestión no es válida o ha caducado.'});throw error;}const session=directiva(req);
  if(decoded.email_verified!==true||String(decoded.email||'').trim().toLowerCase()!=='texterdgc@gmail.com'||!session||session.uid!==decoded.uid)return res.status(403).json({error:'Solo Directiva con sesión individual vinculada a esta cuenta puede gestionar las inscripciones.'});
   const credencial=(await store.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
   if(!credencial||credencial.mustChangePassword!==false||(credencial.sessionVersion||0)!==(session.sessionVersion||0))return res.status(403).json({error:'La sesión de Directiva ha caducado, ha sido revocada o requiere cambiar la contraseña.'});
  if(req.method==='GET'){const snap=await store.collection('solicitudes_inscripcion_jugadores').orderBy('creadoEn','desc').limit(200).get();await store.collection('auditoria_seguridad').add({actorUid:decoded.uid,actorProfileId:session.profileId,actorRole:session.rol,action:'consultar_solicitudes_inscripcion',resource:'solicitudes_inscripcion_jugadores',resourceId:'ultimas_200',createdAt:FieldValue.serverTimestamp()});return res.status(200).json({ok:true,solicitudes:snap.docs.map(serializar)});}
  if(req.method==='PATCH'){
   const id=clean(req.body?.id,150),estado=clean(req.body?.estado,30),observaciones=clean(req.body?.observaciones,2000);
   if(!id||id.includes('/')||!ESTADOS.has(estado))return res.status(400).json({error:'Solicitud o estado no válido.'});
   const ref=store.collection('solicitudes_inscripcion_jugadores').doc(id);const snap=await ref.get();if(!snap.exists)return res.status(404).json({error:'La solicitud ya no existe.'});
   await ref.update({estado,observaciones,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:session.profileId});await store.collection('auditoria_seguridad').add({actorUid:decoded.uid,actorProfileId:session.profileId,actorRole:session.rol,action:'actualizar_solicitud_inscripcion',resource:'solicitudes_inscripcion_jugadores',resourceId:id,createdAt:FieldValue.serverTimestamp()});return res.status(200).json({ok:true,solicitud:serializar(await ref.get())});
  }
  res.setHeader('Allow','GET, POST, PATCH');return res.status(405).json({error:'Método no permitido.'});
 }catch(error){console.error('inscripciones-jugadores:', codigoErrorSeguro(error));return res.status(500).json({error:'No se pudo procesar la solicitud.'});}
}
