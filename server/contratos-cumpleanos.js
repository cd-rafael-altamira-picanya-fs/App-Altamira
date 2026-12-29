import {createHash} from 'node:crypto';
import {fechaMadrid,fechaIsoValida,nacimientoValido} from '../src/fecha-altamira.js';
export const coleccionesCelebra=['autorizaciones_cumpleanos_privadas','autorizaciones_calendario_cumpleanos_privadas'];
const idValido=id=>typeof id==='string'&&id.length>0&&id.length<=180&&id!=='.'&&id!=='..'&&!/[\\/\x00-\x1f]/.test(id);
const huella=(id,p,d)=>createHash('sha256').update(JSON.stringify([id,p.authUid,d.fechaNacimiento,p.nombre,p.categoria])).digest('hex');
function credencialValida(g,datos){
 const c=datos?.credenciales?.directiva;
 return g?.profileId==='directiva'&&c?.mustChangePassword===false&&(c.sessionVersion||0)===(g.sessionVersion||0);
}
export function candidatoContrato(p,d,permisos,ahora=new Date()){
 if(p?.rol!=='Jugador'||!p.authUid||d?.authUid!==p.authUid||!nacimientoValido(d.fechaNacimiento,ahora))return false;
 const hoy=fechaMadrid(ahora),f=d.fechaNacimiento;
 const edad=Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0);
 // Nunca reactivar una retirada o reemplazar una autorización existente por el lote.
 return edad<18&&p.consentimientoCumpleanos!==false&&p.consentimientoCalendarioCumpleanos!==false&&permisos.every(a=>!a);
}
export async function listarContratosCelebra(db,gestion,ahora=new Date()){
 if(!credencialValida(gestion,(await db.collection('gestion_seguridad').doc('perfiles').get()).data()))return null;
 const s=await db.collection('perfiles').where('rol','==','Jugador').limit(201).get();
 if(s.size>200)return null;
 const fichas=s.docs.filter(x=>idValido(x.id)&&x.data().authUid);
 const lista=await Promise.all(fichas.map(async x=>{
  const [d,...a]=await Promise.all([db.collection('fechas_nacimiento_privadas').doc(x.id).get(),...coleccionesCelebra.map(c=>db.collection(c).doc(x.id).get())]);
  const p=x.data(),f=d.data();
  return candidatoContrato(p,f,a.map(x=>x.data()),ahora)?{id:x.id,nombre:String(p.nombre||'Jugador'),categoria:String(p.categoria||''),fechaNacimiento:f.fechaNacimiento,huella:huella(x.id,p,f)}:null;
 }));
 return lista.filter(Boolean).sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||a.nombre.localeCompare(b.nombre,'es'));
}
export async function registrarContratosCelebra(db,{gestion,seleccion,confirmacion,fechaCaducidad},ahora=new Date()){
 const hoy=fechaMadrid(ahora);
 if(gestion?.profileId!=='directiva'||confirmacion!==true||!Array.isArray(seleccion)||!seleccion.length||seleccion.length>50||!fechaIsoValida(fechaCaducidad,hoy)||seleccion.some(x=>!idValido(x?.id)||!nacimientoValido(x.fechaNacimiento,ahora)||! /^[a-f0-9]{64}$/.test(x.huella||''))||new Set(seleccion.map(x=>x.id)).size!==seleccion.length)return false;
 return db.runTransaction(async tx=>{
  if(!credencialValida(gestion,(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()))return false;
  const filas=await Promise.all(seleccion.map(async x=>{
   const perfil=db.collection('perfiles').doc(x.id),privada=db.collection('fechas_nacimiento_privadas').doc(x.id),refs=coleccionesCelebra.map(c=>db.collection(c).doc(x.id));
   const [p,d,...a]=await Promise.all([tx.get(perfil),tx.get(privada),...refs.map(r=>tx.get(r))]);
   return {x,perfil,privada,refs,p:p.data(),d:d.data(),permisos:a.map(r=>r.data())};
  }));
  if(filas.some(f=>!candidatoContrato(f.p,f.d,f.permisos,ahora)||f.d.fechaNacimiento!==f.x.fechaNacimiento||huella(f.x.id,f.p,f.d)!==f.x.huella))return false;
  for(const f of filas){
   // La fecha de confirmación es el inicio del permiso digital, no la fecha de firma del papel.
   const base={estado:'vigente',origen:'contrato_papel_club',authUid:f.p.authUid,fechaNacimientoVerificada:f.d.fechaNacimiento,evidenciaVerificada:true,fechaConsentimiento:hoy,fechaConfirmacionContrato:hoy,fechaCaducidad,registradoEn:ahora,registradoPor:'directiva'};
   tx.update(f.privada,{fechaVerificada:f.d.fechaNacimiento,verificadaEn:ahora,verificadaPor:'directiva'});
   tx.set(f.refs[0],{...base,finalidad:'felicitaciones_cumpleanos'});
   tx.set(f.refs[1],{...base,finalidad:'calendario_cumpleanos'});
   tx.update(f.perfil,{consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true,celebraContratoFamiliar:true});
   tx.create(db.collection('auditoria_seguridad').doc(),{actorProfileId:'directiva',action:'confirmar_contrato_papel_celebra',resource:'perfiles',resourceId:f.x.id,createdAt:ahora});
  }
  return true;
 });
}
