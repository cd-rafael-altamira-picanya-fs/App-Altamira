import {createHash} from 'node:crypto';
import {fechaIsoValida,edadNacimiento} from '../src/fecha-altamira.js';
import {puedeCompartirCumpleanos} from './privacidad-cumpleanos.js';
import {leerAutorizacionCumpleanos} from './leer-autorizacion-cumpleanos.js';

const gestionNombres={directiva:'José Lázaro López',dani:'Dani Lázaro',sergio:'Sergio Lázaro'};
const idValido=id=>typeof id==='string'&&id.length>0&&id.length<=180&&id!=='.'&&id!=='..'&&!/[\\/\x00-\x1f]/.test(id);
// Consultar únicamente desde la sesión autenticada del emisor. No devuelve fechas privadas ni identificadores de terceros.
export async function buzonEnviadosCumpleanos(db,emisor,ahora=new Date()){
 const snap=await db.collection('felicitaciones_cumpleanos').where('emisor','==',emisor).limit(100).get();
 const filas=snap.docs.map(d=>({...d.data(),id:d.id})).filter(d=>d.emisor===emisor&&idValido(d.destinatario)&&fechaIsoValida(d.dia)&&['visible','pendiente_moderacion','rechazada'].includes(d.estado));
 const nombres=new Map(await Promise.all([...new Set(filas.map(d=>d.destinatario))].map(async id=>{
  try{
   if(id.startsWith('gestion:')){
    const gid=id.slice(8);if(!Object.hasOwn(gestionNombres,gid))return [id,null];
    const f=(await db.collection('gestion_seguridad').doc('nacimiento_'+gid).get()).data();
    const edad=edadNacimiento(f?.fechaNacimiento,ahora);
    return [id,f?.consentimientoCumpleanos===true&&edad!==null&&edad>=18?gestionNombres[gid]:null];
   }
   const [p,f]=await db.getAll(db.collection('perfiles').doc(id),db.collection('fechas_nacimiento_privadas').doc(id));
   const perfil=p.data(),privado=f.data();
   if(perfil?.rol!=='Jugador'||perfil.consentimientoCumpleanos!==true)return [id,null];
   const permitido=puedeCompartirCumpleanos(perfil,privado,ahora)||puedeCompartirCumpleanos(perfil,privado,ahora,await leerAutorizacionCumpleanos(db,id));
   return [id,permitido?String(perfil.nombre||'Compañero').slice(0,120):null];
  }catch{return [id,null];}
 })));
 const visibles=filas.filter(d=>d.estado==='visible');
 const refs=visibles.map(d=>db.collection('agradecimientos_cumpleanos').doc(createHash('sha256').update(JSON.stringify([d.destinatario,d.dia])).digest('hex')));
 const agradecimientos=refs.length?await db.getAll(...refs):[];
 const avisos=agradecimientos.flatMap((d,i)=>{
  const fila=visibles[i],a=d.data();
  if(!d.exists||a?.destinatario!==fila.destinatario||a.dia!==fila.dia)return [];
  const nombre=nombres.get(fila.destinatario);
  return [{id:d.id,dia:fila.dia,nombre:nombre||null,mensaje:nombre?nombre+' agradece tu felicitación. 💙💛':'Un compañero agradece tu felicitación. 💙💛'}];
 });
 const enviadas=filas.map(d=>({id:d.id,dia:d.dia,nombre:nombres.get(d.destinatario)||'Compañero del club',mensaje:String(d.mensaje||'').slice(0,280),reaccion:d.reaccion,estado:d.estado}));
 return {enviadas:enviadas.sort((a,b)=>b.dia.localeCompare(a.dia)),avisos:avisos.sort((a,b)=>b.dia.localeCompare(a.dia)),limiteAlcanzado:snap.size===100};
}
export async function avisosAgradecimientos(db,emisor){return (await buzonEnviadosCumpleanos(db,emisor)).avisos;}
