import {puedeCompartirCumpleanos} from './privacidad-cumpleanos.js';
import {esCumpleanosAltamira} from '../src/utils/cumpleanosAltamira.js';
export async function listarCumpleanosVisibles(db,ahora=new Date()){
 const snap=await db.collection('perfiles').where('consentimientoCumpleanos','==',true).limit(200).get();
 const candidatos=snap.docs.filter(d=>d.data().rol==='Jugador'&&d.data().authUid);
 const fechas=await Promise.all(candidatos.map(d=>db.collection('fechas_nacimiento_privadas').doc(d.id).get()));
 return candidatos.flatMap((d,i)=>{
  const p=d.data(),f=fechas[i].data();
  if(!puedeCompartirCumpleanos(p,f,ahora)||!esCumpleanosAltamira(f.fechaNacimiento,ahora))return [];
  return [{id:d.id,nombre:String(p.nombre||'Jugador'),categoria:String(p.categoria||'')}];
 });
}
