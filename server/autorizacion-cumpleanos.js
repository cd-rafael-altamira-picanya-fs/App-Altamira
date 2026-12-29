import {createHash} from 'node:crypto';
import {fechaIsoValida,fechaMadrid,edadNacimiento} from '../src/fecha-altamira.js';
export async function registrarAutorizacionCumpleanos(db,{id,revisionId,fechaConsentimiento,fechaCaducidad,confirmacion,evidenciaVerificada,revocar,gestion,calendario=false}){
 if(gestion?.profileId!=='directiva'||!id||id.includes('/')||id==='.'||id==='..'||Buffer.byteLength(id,'utf8')>1500||confirmacion!==true)return false;
 const ref=db.collection(calendario?'autorizaciones_calendario_cumpleanos_privadas':'autorizaciones_cumpleanos_privadas').doc(id);
 const hoy=fechaMadrid();
 return db.runTransaction(async tx=>{
  const cred=(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()?.credenciales?.[gestion.profileId];
  if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(gestion.sessionVersion||0))return false;
  const previo=await tx.get(ref);
  if(revocar){
   if(!previo.exists||previo.data().estado!=='vigente')return false;
   const perfilRef=db.collection('perfiles').doc(id);
   const p=(await tx.get(perfilRef)).data();
   tx.update(ref,{estado:'revocado',revocadoEn:new Date()});
   if(p?.authUid===previo.data().authUid)tx.update(perfilRef,calendario?{consentimientoCalendarioCumpleanos:false}:{consentimientoCumpleanos:false,consentimientoCalendarioCumpleanos:false});
  }else{
   if(evidenciaVerificada!==true||!/^[A-Za-z0-9]{20}$/.test(revisionId||'')||!fechaIsoValida(fechaConsentimiento,undefined,hoy)||!fechaIsoValida(fechaCaducidad,hoy))return false;
   const [p,d,r]=await Promise.all([tx.get(db.collection('perfiles').doc(id)),tx.get(db.collection('fechas_nacimiento_privadas').doc(id)),tx.get(db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').doc(revisionId))]);
   const perfil=p.data(),privado=d.data(),revision=r.data();
   if(perfil?.rol!=='Jugador'||!perfil.authUid||privado?.authUid!==perfil.authUid||!privado.fechaNacimiento||privado.fechaVerificada!==privado.fechaNacimiento||revision?.estado!=='revision_documental_registrada')return false;
   const contacto=revision.contactoId==='principal'?(await tx.get(db.collection('contactos_tutores_privados').doc(id))).data():(await tx.get(db.collection('contactos_familiares_adicionales').doc(id))).data()?.contactos?.find(x=>x.id===revision.contactoId);
   if(!contacto?.verificado||!['madre','padre','tutor_legal'].includes(contacto.relacion)||createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex')!==revision.huellaContacto)return false;
   const edad=edadNacimiento(privado.fechaNacimiento);
   // La autorización documental de un menor activa únicamente su finalidad, salvo retirada expresa.
   if(edad!==null&&edad<18){
    const campo=calendario?'consentimientoCalendarioCumpleanos':'consentimientoCumpleanos';
    if(perfil[campo]!==false&&previo.data()?.estado!=='revocado')tx.update(db.collection('perfiles').doc(id),{[campo]:true,celebraContratoFamiliar:true});
   }
   tx.set(ref,{estado:'vigente',finalidad:calendario?'calendario_cumpleanos':'felicitaciones_cumpleanos',authUid:perfil.authUid,fechaNacimientoVerificada:privado.fechaNacimiento,revisionId,huellaContacto:revision.huellaContacto,evidenciaVerificada:true,fechaConsentimiento,fechaCaducidad,registradoEn:new Date()});
  }
  tx.create(db.collection('auditoria_seguridad').doc(),{actorProfileId:gestion.profileId,action:revocar?'revocar_autorizacion_cumpleanos':'registrar_autorizacion_cumpleanos',resource:calendario?'autorizaciones_calendario_cumpleanos_privadas':'autorizaciones_cumpleanos_privadas',resourceId:id,createdAt:new Date()});
  return true;
 });
}
