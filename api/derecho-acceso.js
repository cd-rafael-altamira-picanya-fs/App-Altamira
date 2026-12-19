import {registrarAutorizacionAcceso,revocarAutorizacionAcceso} from '../server/autorizacion-derecho-acceso.js';
import {verificarRepresentacionAcceso} from '../server/representacion-derecho-acceso.js';
import {createHash} from 'node:crypto';
import {readManagementCookie} from '../server/management-session.js';
import {esGestionCompartida} from '../server/gestion-compartida.js';
import {cert,initializeApp,getApps} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {comprobarEntornoFirebaseAislado} from '../src/firebase-aislamiento.js';
import {protegerRespuestaApi,solicitudMutacionPermitida,codigoErrorSeguro} from '../server/proteccion-api.js';

export default async function handler(req,res){
 protegerRespuestaApi(res);
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Método no permitido.'});}
 if(!solicitudMutacionPermitida(req))return res.status(403).json({error:'Origen no autorizado.'});
 if(process.env.ALTAMIRA_DERECHO_ACCESO_HABILITADO!=='true')return res.status(503).json({error:'Función pendiente de activación segura.'});
 let proyecto;
 try{proyecto=comprobarEntornoFirebaseAislado(process.env).proyecto;}catch{return res.status(503).json({error:'Entorno de pruebas no aislado.'});}
 try{
 const token=String(req.headers.authorization||'');
 if(!token.startsWith('Bearer '))return res.status(401).json({error:'Inicia sesión.'});
 const name='altamira-derecho-acceso';
 const app=getApps().find(a=>a.name===name)||initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),projectId:proyecto},name);
 if(app.options.projectId!==proyecto)return res.status(503).json({error:'Proyecto no autorizado.'});
 let user;
 try{user=await getAuth(app).verifyIdToken(token.slice(7),true);}catch{return res.status(401).json({error:'Sesión no válida.'});}
 if(!user.uid||user.email_verified!==true)return res.status(403).json({error:'Se requiere una cuenta personal verificada.'});
 const body=req.body||{};
 if(['gestion-listar','gestion-revisar','gestion-resolver','gestion-autorizar','gestion-revocar'].includes(body.action)){
  if(user.email_verified!==true||String(user.email||'').toLowerCase()!=='texterdgc@gmail.com')return res.status(403).json({error:'Acceso reservado a gestión.'});
  const session=readManagementCookie(req,process.env.GESTION_SESSION_SECRET,{directiva:'Directiva',dani:'Entrenador',sergio:'Entrenador'});
  if(!session||session.uid!==user.uid||!esGestionCompartida(session.profileId)||String(process.env.GESTION_SESSION_SECRET||'').length<32)return res.status(403).json({error:'Sesión de gestión no válida.'});
  const db=getFirestore(app);
  const record=(await db.collection('gestion_seguridad').doc('perfiles').get()).data()?.credenciales?.[session.profileId];
  if(!record||record.mustChangePassword!==false||(record.sessionVersion||0)!==session.sessionVersion)return res.status(403).json({error:'Sesión revocada o contraseña pendiente.'});
  if(['gestion-autorizar','gestion-revocar'].includes(body.action)){
   const actor={uid:user.uid,profileId:session.profileId};
   const ok=body.action==='gestion-autorizar'?await registrarAutorizacionAcceso(db,getAuth(app),actor,body,FieldValue):await revocarAutorizacionAcceso(db,actor,body,FieldValue);
   return res.status(ok?200:409).json({ok,...(!ok?{error:'No se cumplen los requisitos de autorización.'}:{})});
  }
  if(['gestion-revisar','gestion-resolver'].includes(body.action)){
   const resolver=body.action==='gestion-resolver';
   if(resolver&&(body.entregaConfirmada!==true||body.identidadVerificada!==true||body.tercerosRevisados!==true||body.respuestaCompleta!==true||!['presencial','transferencia_cifrada'].includes(body.canalEntrega)))return res.status(400).json({error:'Completa las comprobaciones obligatorias de entrega segura.'});
   if(typeof body.id!=='string'||!body.id||body.id.length>128||body.id.includes('/'))return res.status(400).json({error:'Identificador no válido.'});
   const ref=db.collection('rgpd_acceso_solicitudes').doc(body.id);
   const audit=db.collection('auditoria_seguridad').doc();
   if(resolver){const previo=(await ref.get()).data();if(previo?.perfilRepresentadoId&&!(await verificarRepresentacionAcceso(db,previo.uid,previo.perfilRepresentadoId)))return res.status(409).json({error:'Representación no vigente. Revisa la solicitud antes de resolver.'});}
   const changed=await db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists||snap.data().estado!==(resolver?'en_revision':'pendiente'))return false;
    tx.update(ref,resolver?{estado:'respondida',respondidaEn:FieldValue.serverTimestamp(),entregaDeclarada:true,canalEntrega:body.canalEntrega,identidadVerificada:true,tercerosRevisados:true,respuestaCompleta:true}:{estado:'en_revision',revisadaEn:FieldValue.serverTimestamp()});
    tx.create(audit,{actorUid:user.uid,actorProfileId:session.profileId,actorRole:session.rol,action:resolver?'registrar_respuesta_acceso':'revisar_solicitud_acceso',resource:'rgpd_acceso_solicitudes',resourceId:body.id,createdAt:FieldValue.serverTimestamp()});
    return true;
   });
   return res.status(changed?200:409).json({ok:changed});
  }
  const snapshot=await db.collection('rgpd_acceso_solicitudes').where('estado','in',['pendiente','en_revision']).limit(50).get();
  await db.collection('auditoria_seguridad').add({actorUid:user.uid,actorProfileId:session.profileId,actorRole:session.rol,action:'listar_solicitudes_acceso',resource:'rgpd_acceso_solicitudes',createdAt:FieldValue.serverTimestamp()});
  return res.status(200).json({ok:true,solicitudes:snapshot.docs.map(doc=>({id:doc.id,representacion:Boolean(doc.data().perfilRepresentadoId),estado:doc.data().estado,recibidaEn:doc.data().recibidaEn?.toDate?.().toISOString()||null})),limite:50});
 }
 if(String(user.email||'').toLowerCase()==='texterdgc@gmail.com')return res.status(403).json({error:'Se requiere una cuenta personal.'});
 const familiar=['solicitar-representado','consultar-representado'].includes(body.action);
 if(Object.keys(body).some(k=>k!=='action'&&!(familiar&&k==='perfilId')))return res.status(400).json({error:'Parámetros no permitidos.'});
 const db=getFirestore(app);
 if(familiar&&!(await verificarRepresentacionAcceso(db,user.uid,body.perfilId)))return res.status(403).json({error:'Representación legal no autorizada.'});
 const id=familiar?'rep_'+createHash('sha256').update(JSON.stringify([user.uid,body.perfilId])).digest('hex'):user.uid;
 const ref=db.collection('rgpd_acceso_solicitudes').doc(id);
 if(body.action==='consultar'||body.action==='consultar-representado'){
 const snap=await ref.get();
 const d=snap.data();
 return res.status(200).json({ok:true,solicitud:d?{estado:d.estado,recibidaEn:d.recibidaEn?.toDate?.().toISOString()||null}:null});
 }
 if(!['solicitar','solicitar-representado'].includes(body.action))return res.status(400).json({error:'Acción no válida.'});
 const creada=await db.runTransaction(async tx=>{
 const snap=await tx.get(ref);
 if(snap.exists){
  if(snap.data().estado!=='respondida')return false;
  const historial=ref.collection('historial').doc();
  tx.create(historial,snap.data());
  tx.update(ref,{estado:'pendiente',recibidaEn:FieldValue.serverTimestamp(),revisadaEn:null,respondidaEn:null,entregaDeclarada:false,canalEntrega:null,identidadVerificada:false,tercerosRevisados:false,respuestaCompleta:false});
 }else tx.create(ref,{uid:user.uid,...(familiar?{perfilRepresentadoId:body.perfilId}:{}),estado:'pendiente',tipo:'acceso_art15',recibidaEn:FieldValue.serverTimestamp()});
 return true;
 });
 return res.status(creada?201:409).json({ok:creada,mensaje:creada?'Solicitud registrada. Plazo ordinario de respuesta: un mes.':'Ya existe una solicitud registrada; contacta con el club para seguimiento.'});
 }catch(error){console.error('derecho-acceso:',codigoErrorSeguro(error));return res.status(500).json({error:'No se pudo tramitar la solicitud.'});}
}
