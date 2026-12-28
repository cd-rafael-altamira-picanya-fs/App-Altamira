import {esCumpleanosAltamira} from '../src/utils/cumpleanosAltamira.js';
export async function listarCumpleanosGestion(db,ahora=new Date()){
 const perfiles=[['directiva','José Lázaro López','Directiva'],['dani','Dani Lázaro','Entrenador'],['sergio','Sergio Lázaro','Entrenador']];
 const docs=await Promise.all(perfiles.map(([id])=>db.collection('gestion_seguridad').doc('nacimiento_'+id).get()));
 return perfiles.flatMap(([id,nombre,categoria],i)=>{
 const d=docs[i].data();
 return d?.consentimientoCumpleanos===true&&esCumpleanosAltamira(d.fechaNacimiento,ahora)?[{id:'gestion:'+id,nombre,categoria}]:[];
 });
}
