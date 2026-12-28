import {fechaMadrid} from '../src/fecha-altamira.js';
import {createHash} from 'node:crypto';
import {prepararFelicitacion} from './felicitaciones-altamira.js';
import {puedeCompartirCumpleanos} from './privacidad-cumpleanos.js';
import {leerAutorizacionCumpleanos} from './leer-autorizacion-cumpleanos.js';
import {esCumpleanosAltamira} from '../src/utils/cumpleanosAltamira.js';
export async function felicitarDesdeGestion(db,session,{destinatario,mensaje,reaccion},ahora=new Date()){
 if(!['directiva','dani','sergio'].includes(session?.profileId))return {ok:false};
 const emisor='gestion:'+session.profileId;
 const datos=prepararFelicitacion({emisor,destinatario,mensaje,reaccion},ahora);
 if(!datos)return {ok:false};
 const ref=db.collection('felicitaciones_cumpleanos').doc(createHash('sha256').update(JSON.stringify([emisor,destinatario,datos.dia])).digest('hex'));
 return db.runTransaction(async tx=>{
 if(destinatario.startsWith('gestion:')){
 const gid=destinatario.slice(8);if(!['directiva','dani','sergio'].includes(gid))return {ok:false};
 const [c,f,previo]=await Promise.all([tx.get(db.collection('gestion_seguridad').doc('perfiles')),tx.get(db.collection('gestion_seguridad').doc('nacimiento_'+gid)),tx.get(ref)]);
 const cred=c.data()?.credenciales?.[session.profileId],fecha=f.data();
 if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(session.sessionVersion||0)||fecha?.consentimientoCumpleanos!==true||typeof fecha.fechaNacimiento!=='string'||Number(fechaMadrid(ahora).slice(0,4))-Number((fecha.fechaNacimiento||'').slice(0,4))-(fechaMadrid(ahora).slice(5)<(fecha.fechaNacimiento||'').slice(5)?1:0)<18||!esCumpleanosAltamira(fecha.fechaNacimiento,ahora))return {ok:false};
 if(previo.exists)return {ok:true,estado:previo.data().estado,duplicada:true};
 tx.create(ref,{...datos,creadoEn:ahora});return {ok:true,estado:datos.estado};
 }
 const [c,p,f,previo]=await Promise.all([tx.get(db.collection('gestion_seguridad').doc('perfiles')),tx.get(db.collection('perfiles').doc(destinatario)),tx.get(db.collection('fechas_nacimiento_privadas').doc(destinatario)),tx.get(ref)]);
 const cred=c.data()?.credenciales?.[session.profileId],perfil=p.data(),privado=f.data();
 if(!cred||cred.mustChangePassword!==false||(cred.sessionVersion||0)!==(session.sessionVersion||0)||perfil?.rol!=='Jugador'||!privado||!esCumpleanosAltamira(privado.fechaNacimiento,ahora))return {ok:false};
 if(!perfil.authUid||privado.authUid!==perfil.authUid||perfil.consentimientoCumpleanos!==true)return {ok:false};
 if(!puedeCompartirCumpleanos(perfil,privado,ahora)&&!puedeCompartirCumpleanos(perfil,privado,ahora,await leerAutorizacionCumpleanos(db,destinatario,r=>tx.get(r))))return {ok:false};
 if(previo.exists)return {ok:true,estado:previo.data().estado,duplicada:true};
 tx.create(ref,{...datos,creadoEn:ahora});return {ok:true,estado:datos.estado};
 });
}
