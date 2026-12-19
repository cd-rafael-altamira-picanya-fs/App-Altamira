import {createHash} from 'node:crypto';
// Validación específica para el artículo 15. No concede acceso directo a datos.
// Todos los registros, salvo el UID autenticado, deben proceder del servidor.
export function representanteAccesoValido({uid,perfil,edad,autorizacion,revision,contacto,ahora=Date.now()}={}){
 if(typeof uid!=='string'||!uid||perfil?.rol!=='Jugador'||!perfil.authUid||perfil.authUid===uid||perfil.gestionProfileId)return false;
 if(!Number.isInteger(edad)||edad<0||edad>=18)return false;
 return Boolean(autorizacion?.finalidad==='derecho_acceso_art15'&&
 autorizacion.estado==='vigente'&&autorizacion.representanteUid===uid&&
 autorizacion.jugadorUid===perfil.authUid&&autorizacion.perfilId===perfil.id&&
 typeof autorizacion.revisionId==='string'&&autorizacion.revisionId.length>0&&
 revision?.estado==='revision_documental_registrada'&&revision.id===autorizacion.revisionId&&
 revision.contactoId===autorizacion.contactoId&&revision.huellaContacto===autorizacion.huellaContacto&&
 contacto?.verificado===true&&['madre','padre','tutor_legal'].includes(contacto.relacion)&&
 typeof revision.huellaContacto==='string'&&revision.huellaContacto===createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex')&&
 Number.isSafeInteger(autorizacion.caducaEnMs)&&autorizacion.caducaEnMs>ahora);
}

 // Consulta exclusivamente privada. No crea autorizaciones ni entrega datos.
 export async function verificarRepresentacionAcceso(db,uid,perfilId){
  if(typeof perfilId!=='string'||!/^[A-Za-z0-9_-]{1,180}$/.test(perfilId)||typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))return false;
  const perfil=(await db.collection('perfiles').doc(perfilId).get()).data();
  const fecha=(await db.collection('fechas_nacimiento_privadas').doc(perfilId).get()).data();
  if(!perfil||!fecha||fecha.authUid!==perfil.authUid||fecha.fechaNacimiento!==fecha.fechaVerificada)return false;
  const nacimiento=fecha.fechaNacimiento;
  if(typeof nacimiento!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(nacimiento)||!Number.isFinite(Date.parse(nacimiento))||new Date(nacimiento).toISOString().slice(0,10)!==nacimiento)return false;
  const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const edad=Number(hoy.slice(0,4))-Number(nacimiento.slice(0,4))-(hoy.slice(5)<nacimiento.slice(5)?1:0);
  const autorizacion=(await db.collection('rgpd_representaciones_privadas').doc(perfilId).collection('representantes').doc(uid).get()).data();
  if(!autorizacion||!/^[A-Za-z0-9]{20}$/.test(autorizacion.revisionId||'')||!(autorizacion.contactoId==='principal'||/^[a-f0-9]{64}$/.test(autorizacion.contactoId||'')))return false;
  const revision=(await db.collection('revisiones_representacion_privadas').doc(perfilId).collection('revisiones').doc(autorizacion.revisionId).get()).data();
  const contacto=autorizacion.contactoId==='principal'?(await db.collection('contactos_tutores_privados').doc(perfilId).get()).data():(await db.collection('contactos_familiares_adicionales').doc(perfilId).get()).data()?.contactos?.find(c=>c.id===autorizacion.contactoId);
  return representanteAccesoValido({uid,perfil:{...perfil,id:perfilId},edad,autorizacion,revision:revision?{...revision,id:autorizacion.revisionId}:null,contacto});
 }
