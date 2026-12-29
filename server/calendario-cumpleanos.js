import {fotoGestionCelebra} from './fotos-gestion-celebra.js';
import {fotoFichaVerificada} from './foto-ficha-verificada.js';
import {puedeCompartirCalendario} from './privacidad-cumpleanos.js';
import {leerAutorizacionCumpleanos} from './leer-autorizacion-cumpleanos.js';
import {nacimientoValido,fechaMadrid} from '../src/fecha-altamira.js';
export async function listarCalendarioCumpleanos(db,ahora=new Date()){
 const hoy=fechaMadrid(ahora);
 const adulto=f=>nacimientoValido(f,ahora)&&Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0)>=18;
 const snap=await db.collection('perfiles').where('consentimientoCalendarioCumpleanos','==',true).limit(200).get();
 const refs=snap.docs.filter(d=>d.data().rol==='Jugador'&&d.data().authUid&&d.data().consentimientoCumpleanos===true);
 const fechas=refs.length?await db.getAll(...refs.map(d=>db.collection('fechas_nacimiento_privadas').doc(d.id))):[];
 const lista=(await Promise.all(refs.map(async(d,i)=>{
  const p=d.data(),f=fechas[i].data();
  if(!f||f.authUid!==p.authUid||!nacimientoValido(f.fechaNacimiento,ahora))return null;
  // Revalidar la titularidad, fecha y autorizaciones al preparar la respuesta.
  // La consulta inicial solo identifica candidatos; no acredita el permiso vigente.
  return db.runTransaction(async tx=>{
   const actual=(await tx.get(db.collection('perfiles').doc(d.id))).data();
   const privada=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(d.id))).data();
   if(actual?.rol!=='Jugador'||actual.authUid!==p.authUid||privada?.authUid!==p.authUid)return null;
   const permiso=adulto(privada.fechaNacimiento)&&actual.celebraContratoAdulto!==true?null:await leerAutorizacionCumpleanos(db,d.id,r=>tx.get(r),true);
   return puedeCompartirCalendario(actual,privada,ahora,permiso)?{id:d.id,nombre:String(actual.nombre||'Jugador'),categoria:String(actual.categoria||''),mesDia:privada.fechaNacimiento.slice(5)}:null;
  });
 }))).filter(Boolean);
 const gestion=[['directiva','José Lázaro López','Directiva'],['dani','Dani Lázaro','Entrenador'],['sergio','Sergio Lázaro','Entrenador']];
 const privadas=await db.getAll(...gestion.map(([id])=>db.collection('gestion_seguridad').doc('nacimiento_'+id)));
 gestion.forEach(([id,nombre,categoria],i)=>{const f=privadas[i].data();if(f?.consentimientoCalendarioCumpleanos===true&&f.consentimientoCumpleanos===true&&adulto(f.fechaNacimiento))lista.push({id:'gestion:'+id,nombre,categoria,mesDia:f.fechaNacimiento.slice(5)});});
 return lista.sort((a,b)=>a.mesDia.localeCompare(b.mesDia)||a.nombre.localeCompare(b.nombre,'es'));
}

export async function fotoCalendarioAutorizada(db,id,ahora=new Date()){
 if(typeof id==='string'&&id.startsWith('gestion:')){const perfil=id.slice(8);const foto=fotoGestionCelebra(perfil);if(!foto)return null;const f=(await db.collection('gestion_seguridad').doc('nacimiento_'+perfil).get()).data();const hoy=fechaMadrid(ahora);return f?.consentimientoCalendarioCumpleanos===true&&f.consentimientoCumpleanos===true&&nacimientoValido(f.fechaNacimiento,ahora)&&Number(hoy.slice(0,4))-Number(f.fechaNacimiento.slice(0,4))-(hoy.slice(5)<f.fechaNacimiento.slice(5)?1:0)>=18?foto:null;}

 if(typeof id!=='string'||!id||id.length>180||id==='.'||id==='..'||/[\\/\x00-\x1f]/.test(id))return null;
 return db.runTransaction(async tx=>{const p=(await tx.get(db.collection('perfiles').doc(id))).data();const f=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data();if(p?.rol!=='Jugador'||!p.authUid||f?.authUid!==p.authUid)return null;const permiso=puedeCompartirCalendario(p,f,ahora)?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r),true);if(!puedeCompartirCalendario(p,f,ahora,permiso))return null;return fotoFichaVerificada(db,tx,id,p.authUid,v=>typeof v==='string'&&v.length<=180&&v!=='.'&&v!=='..'&&!/[\\/\x00-\x1f]/.test(v)?v:null);});
}


// Estado exclusivo del perfil autenticado; no expone fechas completas ni permisos ajenos.
export async function estadoCalendarioPropio(db,id,uid,ahora=new Date()){
 if(id.startsWith('gestion:')){
  const gid=id.slice(8);
  if(!['directiva','dani','sergio'].includes(gid))return {estado:'sin_fecha'};
  const f=(await db.collection('gestion_seguridad').doc('nacimiento_'+gid).get()).data();
  if(!nacimientoValido(f?.fechaNacimiento,ahora))return {estado:'sin_fecha'};
  const hoy=fechaMadrid(ahora),n=f.fechaNacimiento;
  const adulto=Number(hoy.slice(0,4))-Number(n.slice(0,4))-(hoy.slice(5)<n.slice(5)?1:0)>=18;
  return {estado:!adulto?'permiso_pendiente':f.consentimientoCalendarioCumpleanos===true&&f.consentimientoCumpleanos===true?'visible':'privado',activable:adulto};
 }
 return db.runTransaction(async tx=>{
  const p=(await tx.get(db.collection('perfiles').doc(id))).data(),f=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data();
  if(p?.rol!=='Jugador'||p.authUid!==uid||f?.authUid!==uid||!nacimientoValido(f.fechaNacimiento,ahora))return {estado:'sin_fecha'};
  const permiso=puedeCompartirCalendario(p,f,ahora)?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r),true);
  if(puedeCompartirCalendario(p,f,ahora,permiso))return {estado:'visible'};
  const hoy=fechaMadrid(ahora),n=f.fechaNacimiento,adulto=Number(hoy.slice(0,4))-Number(n.slice(0,4))-(hoy.slice(5)<n.slice(5)?1:0)>=18;
  const candidato={...p,consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true};
  const activable=adulto||puedeCompartirCalendario(candidato,f,ahora,permiso);
  return {estado:activable?'privado':'permiso_pendiente',activable};
 });
}
