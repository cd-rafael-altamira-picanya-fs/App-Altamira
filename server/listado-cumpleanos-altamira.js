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
  return [{id:d.id,nombre:String(p.nombre||'Jugador'),categoria:String(p.categoria||'')}];
 }));
 return [...resultados.flat(),...await listarCumpleanosGestion(db,ahora)].sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||a.nombre.localeCompare(b.nombre,'es'));
}
