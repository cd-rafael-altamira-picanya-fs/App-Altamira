import {fechaIsoValida} from '../src/fecha-altamira.js';
import {REACCIONES_CUMPLEANOS} from './felicitaciones-altamira.js';
// Solo invocar después de verificar la titularidad del destinatario.
export async function historialCumpleanos(db,destinatario,cursor){
 const consulta=db.collection('felicitaciones_cumpleanos').where('destinatario','==',destinatario).orderBy('__name__');
 const snap=await (cursor?consulta.startAfter(cursor):consulta).limit(100).get();
 const grupos=new Map();
 for(const doc of snap.docs){
  const d=doc.data();
  if(d.destinatario!==destinatario||d.estado!=='visible'||!fechaIsoValida(d.dia))continue;
  if(!grupos.has(d.dia))grupos.set(d.dia,{dia:d.dia,total:0,reacciones:Object.fromEntries(REACCIONES_CUMPLEANOS.map(r=>[r,0])),mensajes:[]});
  const g=grupos.get(d.dia);g.total++;
  if(REACCIONES_CUMPLEANOS.includes(d.reaccion))g.reacciones[d.reaccion]++;
  g.mensajes.push({mensaje:String(d.mensaje||'').slice(0,280),reaccion:REACCIONES_CUMPLEANOS.includes(d.reaccion)?d.reaccion:'🎉'});
 }
 return {cumpleanos:[...grupos.values()].sort((a,b)=>b.dia.localeCompare(a.dia)),limiteAlcanzado:snap.size===100,nextCursor:snap.size===100?snap.docs[snap.size-1].id:null};
}
