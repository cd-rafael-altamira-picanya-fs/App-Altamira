import {REACCIONES_CUMPLEANOS} from './felicitaciones-altamira.js';
// Solo invocar después de verificar la titularidad del destinatario.
export async function historialCumpleanos(db,destinatario){
 const consulta=db.collection('felicitaciones_cumpleanos').where('destinatario','==',destinatario).orderBy('__name__');
 const snap=await consulta.limit(500).get();
 const grupos=new Map();
 for(const doc of snap.docs){
  const d=doc.data();
  if(d.estado!=='visible'||!/^\d{4}-\d{2}-\d{2}$/.test(d.dia||''))continue;
  if(!grupos.has(d.dia))grupos.set(d.dia,{dia:d.dia,total:0,reacciones:Object.fromEntries(REACCIONES_CUMPLEANOS.map(r=>[r,0])),mensajes:[]});
  const g=grupos.get(d.dia);g.total++;
  if(REACCIONES_CUMPLEANOS.includes(d.reaccion))g.reacciones[d.reaccion]++;
  g.mensajes.push({mensaje:String(d.mensaje||''),reaccion:d.reaccion});
 }
 return {cumpleanos:[...grupos.values()].sort((a,b)=>b.dia.localeCompare(a.dia)),limiteAlcanzado:snap.size===500};
}
