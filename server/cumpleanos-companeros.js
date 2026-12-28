import {fechaMadrid} from '../src/fecha-altamira.js';
import {leerAutorizacionCumpleanos} from './leer-autorizacion-cumpleanos.js';
import {puedeCompartirCumpleanos} from './privacidad-cumpleanos.js';
import {createHash} from 'node:crypto';
import {prepararFelicitacion} from './felicitaciones-altamira.js';
import {esCumpleanosAltamira} from '../src/utils/cumpleanosAltamira.js';

// El llamador debe autenticar al emisor y resolver su perfil en servidor.
export async function guardarFelicitacionCompanero(db,{emisor,destinatario,mensaje,reaccion,authUid},ahora=new Date()){
 const datos=prepararFelicitacion({emisor,destinatario,mensaje,reaccion},ahora);
 if(!datos)return {ok:false};
 const id=createHash('sha256').update(JSON.stringify([emisor,destinatario,datos.dia])).digest('hex');
 const ref=db.collection('felicitaciones_cumpleanos').doc(id);
 return db.runTransaction(async tx=>{
  if(destinatario.startsWith('gestion:')){
   const gid=destinatario.slice(8);
   if(!['directiva','dani','sergio'].includes(gid))return {ok:false};
   const [origen,fecha,previo]=await Promise.all([tx.get(db.collection('perfiles').doc(emisor)),tx.get(db.collection('gestion_seguridad').doc('nacimiento_'+gid)),tx.get(ref)]);
   const a=origen.data(),f=fecha.data();
   if(a?.rol!=='Jugador'||!authUid||a.authUid!==authUid||f?.consentimientoCumpleanos!==true||typeof f.fechaNacimiento!=='string'||Number(fechaMadrid(ahora).slice(0,4))-Number((f.fechaNacimiento||'').slice(0,4))-(fechaMadrid(ahora).slice(5)<(f.fechaNacimiento||'').slice(5)?1:0)<18||!esCumpleanosAltamira(f.fechaNacimiento,ahora))return {ok:false};
   if(previo.exists)return {ok:true,estado:previo.data().estado,duplicada:true};
   tx.create(ref,{...datos,creadoEn:ahora});return {ok:true,estado:datos.estado};
  }
  const [origen,destino,privado,previo]=await Promise.all([
   tx.get(db.collection('perfiles').doc(emisor)),tx.get(db.collection('perfiles').doc(destinatario)),
   tx.get(db.collection('fechas_nacimiento_privadas').doc(destinatario)),tx.get(ref)]);
  const a=origen.data(),b=destino.data(),p=privado.data();
  if(!a||!b||a.rol!=='Jugador'||b.rol!=='Jugador'||!a.authUid||a.authUid!==authUid||!b.authUid||!p||!esCumpleanosAltamira(p.fechaNacimiento,ahora)||b.consentimientoCumpleanos!==true)return {ok:false};
  if(p.authUid!==b.authUid)return {ok:false};
  if(!puedeCompartirCumpleanos(b,p,ahora)&&!puedeCompartirCumpleanos(b,p,ahora,await leerAutorizacionCumpleanos(db,destinatario,r=>tx.get(r))))return {ok:false};
  if(previo.exists)return {ok:true,estado:previo.data().estado,duplicada:true};
  tx.create(ref,{...datos,creadoEn:ahora});
  return {ok:true,estado:datos.estado};
 });
}
