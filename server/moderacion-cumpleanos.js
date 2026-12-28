import {contieneInsultosFelicitacion} from '../src/utils/moderacionFelicitaciones.js';
// Invocar únicamente desde una operación de gestión autorizada en servidor.
export async function moderarFelicitacion(db,{id,decision,moderador}){
 if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id)||!['visible','rechazada'].includes(decision)||moderador!=='directiva')return {ok:false};
 const ref=db.collection('felicitaciones_cumpleanos').doc(id);
 return db.runTransaction(async tx=>{
  const d=await tx.get(ref);
  if(!d.exists||d.data()?.estado!=='pendiente_moderacion')return {ok:false};
  const mensaje=d.data()?.mensaje;
  if(decision==='visible'&&(typeof mensaje!=='string'||!mensaje.trim()||mensaje.length>280||contieneInsultosFelicitacion(mensaje)))return {ok:false};
  tx.update(ref,{estado:decision,moderadoPor:moderador,moderadoEn:new Date()});
  return {ok:true};
 });
}
export async function pendientesFelicitaciones(db){
 const snap=await db.collection('felicitaciones_cumpleanos').where('estado','==','pendiente_moderacion').limit(100).get();
 return snap.docs.map(d=>({id:d.id,mensaje:d.data().mensaje,dia:d.data().dia,emisor:d.data().emisor,destinatario:d.data().destinatario}));
}
