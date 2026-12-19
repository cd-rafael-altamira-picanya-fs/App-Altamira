// Operación administrativa: solo invocar tras verificar sesión de gestión.
// No concede acceso directo ni reutiliza permisos económicos.
import {createHash} from 'node:crypto';
export async function registrarAutorizacionAcceso(db,auth,actor,{perfilId,representanteUid,revisionId,contactoId,confirmacion},FieldValue){
 const valido=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
 if(!actor?.uid||!['directiva','dani','sergio'].includes(actor.profileId)||!valido(perfilId)||!valido(representanteUid)||!/^[A-Za-z0-9]{20}$/.test(revisionId||'')||!(contactoId==='principal'||/^[a-f0-9]{64}$/.test(contactoId||''))||confirmacion!==true)return false;
 const cuenta=await auth.getUser(representanteUid);
 if(cuenta.disabled||!cuenta.emailVerified||String(cuenta.email||'').toLowerCase()==='texterdgc@gmail.com')return false;
 const ref=db.collection('rgpd_representaciones_privadas').doc(perfilId).collection('representantes').doc(representanteUid);
 return db.runTransaction(async tx=>{
  const perfil=(await tx.get(db.collection('perfiles').doc(perfilId))).data();
  const fecha=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(perfilId))).data();
  const revision=(await tx.get(db.collection('revisiones_representacion_privadas').doc(perfilId).collection('revisiones').doc(revisionId))).data();
  const contacto=contactoId==='principal'?(await tx.get(db.collection('contactos_tutores_privados').doc(perfilId))).data():(await tx.get(db.collection('contactos_familiares_adicionales').doc(perfilId))).data()?.contactos?.find(c=>c.id===contactoId);
  const previo=await tx.get(ref);
  const nacimiento=fecha?.fechaNacimiento;
  const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(!perfil?.authUid||perfil.rol!=='Jugador'||perfil.gestionProfileId||perfil.authUid===representanteUid||fecha?.authUid!==perfil.authUid||nacimiento!==fecha.fechaVerificada||typeof nacimiento!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento)||!Number.isFinite(Date.parse(nacimiento))||new Date(nacimiento).toISOString().slice(0,10)!==nacimiento||nacimiento>hoy)return false;
  const edad=Number(hoy.slice(0,4))-Number(nacimiento.slice(0,4))-(hoy.slice(5)<nacimiento.slice(5)?1:0);
  if(edad>=18||revision?.estado!=='revision_documental_registrada'||revision.contactoId!==contactoId||contacto?.verificado!==true||!['madre','padre','tutor_legal'].includes(contacto.relacion)||revision.huellaContacto!==createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex'))return false;
  // La Directiva debe comprobar fuera de la app la identidad del titular de esta cuenta concreta.
  if(previo.exists)tx.create(ref.collection('historial').doc(),previo.data());
  tx.set(ref,{finalidad:'derecho_acceso_art15',estado:'vigente',perfilId,representanteUid,jugadorUid:perfil.authUid,revisionId,contactoId,huellaContacto:revision.huellaContacto,caducaEnMs:Date.now()+30*86400000,creadaEn:FieldValue.serverTimestamp(),actorPerfil:actor.profileId});
  tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:actor.uid,actorProfileId:actor.profileId,action:'autorizar_representacion_acceso',resource:'rgpd_representaciones_privadas',resourceId:perfilId,createdAt:FieldValue.serverTimestamp()});
  return true;
 });
}

export async function revocarAutorizacionAcceso(db,actor,{perfilId,representanteUid,confirmacion},FieldValue){
 const valido=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
 if(!actor?.uid||!['directiva','dani','sergio'].includes(actor.profileId)||!valido(perfilId)||!valido(representanteUid)||confirmacion!==true)return false;
 const ref=db.collection('rgpd_representaciones_privadas').doc(perfilId).collection('representantes').doc(representanteUid);
 return db.runTransaction(async tx=>{
  const snap=await tx.get(ref);
  if(!snap.exists||snap.data().estado!=='vigente')return false;
  tx.create(ref.collection('historial').doc(),snap.data());
  tx.update(ref,{estado:'revocada',revocadaEn:FieldValue.serverTimestamp(),revocadaPor:actor.profileId});
  tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:actor.uid,actorProfileId:actor.profileId,action:'revocar_representacion_acceso',resource:'rgpd_representaciones_privadas',resourceId:perfilId,createdAt:FieldValue.serverTimestamp()});
  return true;
 });
}
