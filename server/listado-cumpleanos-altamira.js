import {fotoFichaVerificada} from './foto-ficha-verificada.js';
import {listarCumpleanosGestion} from './listado-cumpleanos-gestion.js';
import {leerAutorizacionCumpleanos} from './leer-autorizacion-cumpleanos.js';
import {puedeCompartirCumpleanos} from './privacidad-cumpleanos.js';
import {esCumpleanosAltamira} from '../src/utils/cumpleanosAltamira.js';
export async function listarCumpleanosVisibles(db,ahora=new Date()){
 const snap=await db.collection('perfiles').where('consentimientoCumpleanos','==',true).limit(200).get();
 const candidatos=snap.docs.filter(d=>d.data().rol==='Jugador'&&d.data().authUid);
 const fechas=await Promise.all(candidatos.map(d=>db.collection('fechas_nacimiento_privadas').doc(d.id).get()));
 const resultados=await Promise.all(candidatos.map(async(d,i)=>{
  const p=d.data(),f=fechas[i].data();
  if(!f||f.authUid!==p.authUid||!esCumpleanosAltamira(f.fechaNacimiento,ahora))return [];
  if(!puedeCompartirCumpleanos(p,f,ahora)&&!puedeCompartirCumpleanos(p,f,ahora,await leerAutorizacionCumpleanos(db,d.id)))return [];
  const foto=await db.runTransaction(async tx=>{const actual=(await tx.get(db.collection('perfiles').doc(d.id))).data();const privada=(await tx.get(db.collection('fechas_nacimiento_privadas').doc(d.id))).data();if(actual?.authUid!==p.authUid||!esCumpleanosAltamira(privada?.fechaNacimiento,ahora))return null;if(!puedeCompartirCumpleanos(actual,privada,ahora)&&!puedeCompartirCumpleanos(actual,privada,ahora,await leerAutorizacionCumpleanos(db,d.id,r=>tx.get(r))))return null;return fotoFichaVerificada(db,tx,d.id,p.authUid,v=>typeof v==='string'&&v.length<=180&&!/[\\/\x00-\x1f]/.test(v)&&v!=='.'&&v!=='..'?v:'');}).catch(()=>null);
  return [{id:d.id,nombre:String(p.nombre||'Jugador'),categoria:String(p.categoria||''),...(foto?{foto}:{})}];
 }));
 return [...resultados.flat(),...await listarCumpleanosGestion(db,ahora)].sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||a.nombre.localeCompare(b.nombre,'es'));
}
