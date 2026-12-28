import {plazoAgradecimientoCumpleanos} from '../src/utils/cumpleanosAltamira.js';
import {createHash} from 'node:crypto';
import {fechaIsoValida,fechaMadrid} from '../src/fecha-altamira.js';
export async function agradecerCumpleanos(db,destinatario,dia){
 if(typeof destinatario!=='string'||!destinatario.trim()||destinatario.trim()!==destinatario||['.','..'].includes(destinatario)||/[\/\u0000-\u001f\u007f]/.test(destinatario)||destinatario.length>180||!fechaIsoValida(dia,undefined,fechaMadrid())||!plazoAgradecimientoCumpleanos(dia))return {ok:false};
 const id=createHash('sha256').update(JSON.stringify([destinatario,dia])).digest('hex');
 const ref=db.collection('agradecimientos_cumpleanos').doc(id);
 const consulta=db.collection('felicitaciones_cumpleanos').where('destinatario','==',destinatario).where('dia','==',dia).where('estado','==','visible').limit(1);
 return db.runTransaction(async tx=>{
  const [previo,recibidas]=await Promise.all([tx.get(ref),tx.get(consulta)]);
  if(recibidas.empty)return {ok:false};
  if(!previo.exists)tx.create(ref,{destinatario,dia,mensaje:'¡Muchas gracias, familia Altamira! 💙💛',creadoEn:new Date()});
  return {ok:true,duplicado:previo.exists};
 });
}
