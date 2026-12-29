import {fotoGestionCelebra} from './fotos-gestion-celebra.js';
import {fotoFichaVerificada} from './foto-ficha-verificada.js';
import {puedeCompartirCalendario,visibilidadCalendarioPorDefecto,visibilidadGestionCalendario} from './privacidad-cumpleanos.js';
import {leerAutorizacionCumpleanos} from './leer-autorizacion-cumpleanos.js';
import {nacimientoValido,fechaMadrid} from '../src/fecha-altamira.js';
async function visibleJugador(db,id,p,f,ahora,leer){
 if(!p?.authUid||f?.authUid!==p.authUid||!nacimientoValido(f.fechaNacimiento,ahora))return false;
 if(p.consentimientoCumpleanos===false||p.consentimientoCalendarioCumpleanos===false)return false;
 if(puedeCompartirCalendario(p,f,ahora))return true;
 const refs=['autorizaciones_cumpleanos_privadas','autorizaciones_calendario_cumpleanos_privadas'];
 const registros=(await Promise.all(refs.map(c=>leer(db.collection(c).doc(id))))).map(x=>x.data());
 const calendario=registros[1]?await leerAutorizacionCumpleanos(db,id,leer,true):null;
 if(puedeCompartirCalendario(p,f,ahora,calendario))return true;
 const felicitaciones=registros[0]?await leerAutorizacionCumpleanos(db,id,leer):null;
 return visibilidadCalendarioPorDefecto(p,f,ahora,calendario,felicitaciones,registros);
}
export async function listarCalendarioCumpleanos(db,ahora=new Date()){
 const snap=await db.collection('perfiles').where('rol','==','Jugador').limit(200).get();
 const refs=snap.docs.filter(d=>d.data().rol==='Jugador'&&d.data().authUid&&d.data().consentimientoCumpleanos!==false&&d.data().consentimientoCalendarioCumpleanos!==false);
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
   return await visibleJugador(db,d.id,actual,privada,ahora,r=>tx.get(r))?{id:d.id,nombre:String(actual.nombre||'Jugador'),categoria:String(actual.categoria||''),mesDia:privada.fechaNacimiento.slice(5)}:null;
  });
 }))).filter(Boolean);
 const gestion=[['directiva','José Lázaro López','Directiva'],['dani','Dani Lázaro','Entrenador'],['sergio','Sergio Lázaro','Entrenador']];
 const privadas=await db.getAll(...gestion.map(([id])=>db.collection('gestion_seguridad').doc('nacimiento_'+id)));
 gestion.forEach(([id,nombre,categoria],i)=>{const f=privadas[i].data();if(visibilidadGestionCalendario(f,ahora))lista.push({id:'gestion:'+id,nombre,categoria,mesDia:f.fechaNacimiento.slice(5)});});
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
  return {estado:!adulto?'permiso_pendiente':visibilidadGestionCalendario(f,ahora)?'visible':'privado',activable:adulto};
 }
 return db.runTransaction(async tx=>{
  const p=(await tx.get(db.collection('perfiles').doc(id))).data(),f=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(id))).data();
  if(p?.rol!=='Jugador'||p.authUid!==uid||f?.authUid!==uid||!nacimientoValido(f.fechaNacimiento,ahora))return {estado:'sin_fecha'};
  const permiso=puedeCompartirCalendario(p,f,ahora)?null:await leerAutorizacionCumpleanos(db,id,r=>tx.get(r),true);
  if(await visibleJugador(db,id,p,f,ahora,r=>tx.get(r)))return {estado:'visible'};
  const hoy=fechaMadrid(ahora),n=f.fechaNacimiento,adulto=Number(hoy.slice(0,4))-Number(n.slice(0,4))-(hoy.slice(5)<n.slice(5)?1:0)>=18;
  const candidato={...p,consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true};
  const activable=adulto||puedeCompartirCalendario(candidato,f,ahora,permiso);
  return {estado:activable?'privado':'permiso_pendiente',activable};
 });
}

