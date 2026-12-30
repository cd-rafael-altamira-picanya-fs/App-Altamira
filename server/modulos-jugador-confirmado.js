import { categoriaEscolar, tablaResultadosInternos, validarResultadosInternos } from '../src/resultados-internos.js';
import { categoriaConvocatoria } from './convocatorias.js';
import { fechaOficialIso } from '../src/estadisticas-visuales.js';
const texto=(v,n=150)=>typeof v==='string'?v.slice(0,n):'';
const estadosAsistencia={asistio:'Asistió',falto:'Faltó',justificada:'Justificada',retraso:'Retraso'};

export function proyectarAsistenciaPropia(docs,perfilId){
 const filas=docs.flatMap(d=>{
  const x=d.data();
  if(x.perfilId!==perfilId||!Object.hasOwn(estadosAsistencia,x.estado)||!['entrenamiento','partido'].includes(x.tipo)||!fechaOficialIso(x.fecha))return [];
  return [{id:d.id,titulo:texto(x.titulo)|| (x.tipo==='partido'?'Partido':'Entrenamiento'),fecha:fechaOficialIso(x.fecha),mensaje:estadosAsistencia[x.estado]}];
 });
 return filas.sort((a,b)=>b.fecha.localeCompare(a.fecha)||a.id.localeCompare(b.id));
}
export function proyectarConvocatoriasPropias(docs,jugadorId,partidos){
 const porId=new Map(partidos.map(p=>[p.id,p]));
 return docs.flatMap(d=>{
  const x=d.data(),p=porId.get(x.partidoId);
  if(x.jugadorId!==jugadorId||!p||!['convocado','desconvocado'].includes(x.estado))return [];
  return [{id:d.id,titulo:p.local+' – '+p.visitante,fecha:p.fecha,hora:p.hora,mensaje:(x.estado==='convocado'?'Convocado':'Desconvocado')+' · '+p.fecha+(p.hora?' · '+p.hora:'')}];
 }).sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.id.localeCompare(b.id));
}
export async function leerLigaInternaJugador(db,categoria){
 const cat=categoriaEscolar(categoria);
 if(!cat)return {filas:[],mensaje:'No hay clasificación oficial archivada en esta consulta. No se calcula una tabla a partir de los partidos de un solo equipo.'};
 const ref=await db.collection('resultados_internos_liga').doc('2026-27_'+cat).get();
 const datos=ref.data();
 if(!ref.exists||!datos?.registros?.length)return {filas:[],mensaje:'Todavía no hay resultados internos archivados para esta categoría.'};
 if(datos.categoria!==cat||datos.temporada!=='2026/27')return {filas:[],mensaje:'El archivo interno necesita revisión.'};
 try{
  const resultados=validarResultadosInternos(datos.registros);
  const filas=tablaResultadosInternos(resultados).map((f,i)=>({...f,id:'liga-'+i,titulo:f.equipo}));
  return {filas,mensaje:'Clasificación interna 2026/27 a partir de '+resultados.length+' resultados registrados. No es una clasificación oficial federativa.'};
 }catch{return {filas:[],mensaje:'El archivo interno contiene datos no válidos. No se muestra una tabla incorrecta.'}}
}
