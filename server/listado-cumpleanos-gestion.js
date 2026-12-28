import {nacimientoValido} from '../src/fecha-altamira.js';
import {fotoGestionCelebra} from './fotos-gestion-celebra.js';
import {fechaMadrid} from '../src/fecha-altamira.js';
import {esCumpleanosAltamira} from '../src/utils/cumpleanosAltamira.js';
export async function listarCumpleanosGestion(db,ahora=new Date()){
 const perfiles=[['directiva','José Lázaro López','Directiva'],['dani','Dani Lázaro','Entrenador'],['sergio','Sergio Lázaro','Entrenador']];
 const docs=await Promise.all(perfiles.map(([id])=>db.collection('gestion_seguridad').doc('nacimiento_'+id).get()));
 return perfiles.flatMap(([id,nombre,categoria],i)=>{
 const d=docs[i].data();
 if(!nacimientoValido(d?.fechaNacimiento,ahora))return [];
 const hoy=fechaMadrid(ahora),f=d?.fechaNacimiento||'';
 const adulto=Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0)>=18;
 return adulto&&d?.consentimientoCumpleanos===true&&esCumpleanosAltamira(d.fechaNacimiento,ahora)?[{id:'gestion:'+id,nombre,categoria,foto:fotoGestionCelebra(id)}]:[];
 });
}
