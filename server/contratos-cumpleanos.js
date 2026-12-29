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
 // Nunca reactivar una retirada. Solo se puede renovar un par de contratos en papel caducado y de la misma identidad.
 const nuevos=permisos.length===2&&permisos.every(a=>!a)&&!(edad>=18&&p.consentimientoCumpleanos===true&&p.consentimientoCalendarioCumpleanos===true);
 const renovables=permisos.length===2&&permisos.every((a,i)=>a?.estado==='vigente'&&a.origen==='contrato_papel_club'&&a.registradoPor==='directiva'&&a.authUid===p.authUid&&a.fechaNacimientoVerificada===d.fechaNacimiento&&a.finalidad===(i===0?'felicitaciones_cumpleanos':'calendario_cumpleanos')&&fechaIsoValida(a.fechaCaducidad)&&a.fechaCaducidad<hoy);
 return p.consentimientoCumpleanos!==false&&p.consentimientoCalendarioCumpleanos!==false&&(nuevos||renovables);
}
export function motivoContratoCelebra(p,d,permisos,ahora=new Date()){
 if(!p?.authUid)return 'sinCuenta';
 if(!d?.fechaNacimiento)return 'sinFecha';
 if(d.authUid!==p.authUid)return 'identidadNoCoincide';
 if(!nacimientoValido(d.fechaNacimiento,ahora))return 'fechaInvalida';
 const hoy=fechaMadrid(ahora),f=d.fechaNacimiento;
 const edad=Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0);
 if(p.consentimientoCumpleanos===false||p.consentimientoCalendarioCumpleanos===false||permisos.some(a=>a?.estado==='revocado'))return 'privadosORevocados';
 if(candidatoContrato(p,d,permisos,ahora))return 'elegibles';
 if(edad>=18&&p.consentimientoCumpleanos===true&&p.consentimientoCalendarioCumpleanos===true&&!p.celebraContratoAdulto)return 'adultos';
 return 'permisosExistentes';
}
export async function auditarContratosCelebra(db,gestion,ahora=new Date()){
 if(!credencialValida(gestion,(await db.collection('gestion_seguridad').doc('perfiles').get()).data()))return null;
 const s=await db.collection('perfiles').where('rol','==','Jugador').limit(201).get();
 if(s.size>200)return null;
 const motivos={sinCuenta:0,sinFecha:0,identidadNoCoincide:0,fechaInvalida:0,adultos:0,privadosORevocados:0,permisosExistentes:0,elegibles:0,fichaInvalida:0};
 const lista=await Promise.all(s.docs.map(async x=>{
  const p=x.data();
  if(!idValido(x.id)){motivos.fichaInvalida++;return null;}
  if(!p.authUid){motivos.sinCuenta++;return null;}
  const [d,...a]=await Promise.all([db.collection('fechas_nacimiento_privadas').doc(x.id).get(),...coleccionesCelebra.map(c=>db.collection(c).doc(x.id).get())]);
  const f=d.data(),permisos=a.map(x=>x.data()),motivo=motivoContratoCelebra(p,f,permisos,ahora);
  motivos[motivo]++;
  return motivo==='elegibles'?{id:x.id,nombre:String(p.nombre||'Jugador'),categoria:String(p.categoria||''),fechaNacimiento:f.fechaNacimiento,huella:huella(x.id,p,f),renovacion:permisos.every(Boolean)}:null;
 }));
 return {candidatos:lista.filter(Boolean).sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||a.nombre.localeCompare(b.nombre,'es')),diagnostico:{total:s.size,...motivos}};
}
export async function listarContratosCelebra(db,gestion,ahora=new Date()){
 const resultado=await auditarContratosCelebra(db,gestion,ahora);
 return resultado?.candidatos??null;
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
  for(const f of filas)guardarContratoCelebra(db,tx,f,fechaCaducidad,ahora);
  return true;
 });
}

// Lee y valida antes de las escrituras del alta: la vinculación y el permiso quedan en una sola transacción.
export async function prepararContratoAlta(db,tx,{gestion,id,perfil,contrato},ahora=new Date()){
 const hoy=fechaMadrid(ahora);
 if(!idValido(id)||contrato?.confirmacion!==true||!fechaIsoValida(contrato.fechaCaducidad,hoy)||!nacimientoValido(contrato.fechaNacimiento,ahora))return null;
 if(!credencialValida(gestion,(await tx.get(db.collection('gestion_seguridad').doc('perfiles'))).data()))return null;
 const privada=db.collection('fechas_nacimiento_privadas').doc(id),refs=coleccionesCelebra.map(c=>db.collection(c).doc(id));
 const [d,...a]=await Promise.all([tx.get(privada),...refs.map(r=>tx.get(r))]);
 const f=d.data();
 if(!candidatoContrato(perfil,f,a.map(r=>r.data()),ahora)||f.fechaNacimiento!==contrato.fechaNacimiento)return null;
 return {x:{id},perfil:db.collection('perfiles').doc(id),privada,refs,p:perfil,d:f};
}
export function guardarContratoCelebra(db,tx,f,fechaCaducidad,ahora=new Date()){
 const hoy=fechaMadrid(ahora);
 // La fecha de confirmación es el inicio del permiso digital, no la fecha de firma del papel.
 const edad=Number(hoy.slice(0,4))-Number(f.d.fechaNacimiento.slice(0,4))-(hoy.slice(5)<f.d.fechaNacimiento.slice(5)?1:0);
 const adulto=edad>=18;
 const base={firmante:adulto?'titular_adulto':'representante_legal',estado:'vigente',origen:'contrato_papel_club',authUid:f.p.authUid,fechaNacimientoVerificada:f.d.fechaNacimiento,evidenciaVerificada:true,fechaConsentimiento:hoy,fechaConfirmacionContrato:hoy,fechaCaducidad,registradoEn:ahora,registradoPor:'directiva'};
 tx.update(f.privada,{fechaVerificada:f.d.fechaNacimiento,verificadaEn:ahora,verificadaPor:'directiva'});
 tx.set(f.refs[0],{...base,finalidad:'felicitaciones_cumpleanos'});
 tx.set(f.refs[1],{...base,finalidad:'calendario_cumpleanos'});
 tx.update(f.perfil,{consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true,celebraContratoFamiliar:!adulto,celebraContratoAdulto:adulto});
 tx.create(db.collection('auditoria_seguridad').doc(),{actorProfileId:'directiva',action:'confirmar_contrato_papel_celebra',resource:'perfiles',resourceId:f.x.id,createdAt:ahora});
}

export async function consultarContratoAlta(db,gestion,id,perfil,ahora=new Date()){
 if(!idValido(id)||!credencialValida(gestion,(await db.collection('gestion_seguridad').doc('perfiles').get()).data()))return null;
 const [d,...a]=await Promise.all([db.collection('fechas_nacimiento_privadas').doc(id).get(),...coleccionesCelebra.map(c=>db.collection(c).doc(id).get())]);
 const f=d.data();
 if(!candidatoContrato(perfil,f,a.map(x=>x.data()),ahora))return null;
 return {fechaNacimiento:f.fechaNacimiento};
}
