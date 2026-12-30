import { categoriaConvocatoria, convocatoriaCompatible } from './convocatorias.js';
import { coincideEquipoFederativoFfcv } from '../src/identidad-ffcv.js';
import { fechaOficialIso } from '../src/estadisticas-visuales.js';
import { marcadorEscolarNoPublicado } from '../src/resultados-internos.js';
const equipos={'benjamin|m':'904778052','alevin|m':'28929097','juvenil|m':'905540140','promocion valenta|f':'26848','copa valenta|f':'26848'};
const texto=v=>typeof v==='string'||typeof v==='number'?String(v).trim():'';
const normal=v=>texto(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const club=v=>/\brafael\s+altamira\b/i.test(texto(v));
const nombreValido=v=>typeof v==='string'&&v.trim().length>=4&&v.length<=150&&/[a-záéíóúñ]{3,}/i.test(v)&&!/^(?:\d|por confirmar|pendiente|descans|pr[oó]ximos partidos|[uú]ltimos resultados|cartel|solo para|vs\b|jornada\b)/i.test(v.trim())&&!/[<>@\x00-\x1f]/.test(v);
const jornada=v=>{const m=/^(?:jornada\s+|j\s*)?(\d{1,2})$/i.exec(texto(v));return m&&Number(m[1])>0?Number(m[1]):0;};
const acta=v=>/^\d{5,15}$/.test(texto(v))?texto(v):'';
const meses={ene:1,enero:1,feb:2,febrero:2,mar:3,marzo:3,abr:4,abril:4,may:5,mayo:5,jun:6,junio:6,jul:7,julio:7,ago:8,agosto:8,sep:9,sept:9,septiembre:9,oct:10,octubre:10,nov:11,noviembre:11,dic:12,diciembre:12};
function fechaPartido(p,referenciaTemporada){
 for(const f of [p.fechaISO,p.fechaPartido,p.fecha,p.metadatosActa?.fecha]){const iso=fechaOficialIso(f);if(iso)return iso;}
 // Los registros del calendario 2026/27 pueden contener un día y mes abreviados, sin año.
 if(!referenciaTemporada)return '';
 for(const f of [p.fechaISO,p.fechaPartido,p.fecha,p.metadatosActa?.fecha]){
  const m=/^(?:(?:lun(?:es)?|mar(?:tes)?|miercoles|mie|jue(?:ves)?|vie(?:rnes)?|sab(?:ado)?|dom(?:ingo)?)\.?\s+)?(\d{1,2})\s+(?:de\s+)?([a-z]+)\.?$/i.exec(normal(f));
  if(!m||!meses[m[2]])continue;
  const mes=meses[m[2]],year=mes>=7?2026:2027;
  const iso=fechaOficialIso(year+'-'+String(mes).padStart(2,'0')+'-'+m[1].padStart(2,'0'));if(iso)return iso;
 }
 return '';
}
const estadosJugado=new Set(['jugado','jugados','finalizado','disputado']);
const estadosPendiente=new Set(['por-jugar','pendiente','programado','por disputar','por jugar']);
const marcador=v=>/^\d{1,2}\s*[-–—:]\s*\d{1,2}$/.test(texto(v))?texto(v).replace(/\s*[-–—:]\s*/,' - '):'';
export function prepararPartidosJugador(partidos,categoria){
 const grupos=new Map();let omitidos=0;
 for(const p of partidos){
  if(!p||!convocatoriaCompatible(p,{categoria,rol:'Jugador'}))continue;
  const cat=categoriaConvocatoria(p.categoria),equipo=equipos[cat];if(!equipo)continue;
  const id=texto(p.id),origen=texto(p.idOrigen);
  const legacy=cat==='benjamin|m'?'|ben':'';
  const patron=new RegExp('^ffcv_(?:'+equipo+legacy+')(?:_[a-z]+)?_j(\\d+)$','i');
  const canonical=patron.exec(id)||patron.exec(origen);
  // Los identificadores de origen aceptados pertenecen al equipo de la categoría, no a otra competición.
  const copaId=v=>/_copa_j/i.test(v);
  if(canonical&&(cat==='copa valenta|f')!==copaId(canonical[0])){omitidos++;continue;}
  const j=jornada(p.metadatosActa?.jornada)||jornada(p.jornada)||jornada(canonical?.[1]),codigoActa=acta(p.codActa||p.metadatosActa?.codActa);
  if(!j&&!codigoActa){omitidos++;continue;}
  const oficial=p.fuenteActa==='Acta oficial FFCV',fuente=p.fuente==='FFCV'||Boolean(canonical);
  const temporadaExp=normal(p.temporada),ref=!!canonical||/^2026\s*[/\-]\s*(?:2027|27)$/.test(temporadaExp);
  const fecha=fechaPartido(p,ref);
  if(!fecha||fecha<'2026-07-01'||fecha>'2027-06-30'){omitidos++;continue;}
  const condicion=normal(p.condicion),cl=club(p.local)||texto(p.codEquipoLocal)===equipo,cv=club(p.visitante)||texto(p.codEquipoVisitante)===equipo;
  if(cl&&cv){omitidos++;continue;}
  let lado=cl?'local':cv?'visitante':'';
  if(!lado&&(canonical||oficial||fuente)&&['local','visitante'].includes(condicion))lado=condicion;
  if(!lado||(['local','visitante'].includes(condicion)&&condicion!==lado)){omitidos++;continue;}
  const otro=lado==='local'?'visitante':'local',nombreRival=texto(p[otro]),rivalDato=texto(p.rival);
  const rival=nombreValido(nombreRival)&&!club(nombreRival)?nombreRival:nombreValido(rivalDato)&&!club(rivalDato)?rivalDato:'';
  if(!rival||/descans|aplaz|suspend|anulad/i.test(rival)||p.estadoFederativoEspecial){omitidos++;continue;}
  if(nombreValido(nombreRival)&&nombreValido(rivalDato)&&!coincideEquipoFederativoFfcv(nombreRival,rivalDato)){omitidos++;continue;}
  const e=normal(p.estado);if(!estadosJugado.has(e)&&!estadosPendiente.has(e)){omitidos++;continue;}
  const hora=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(texto(p.hora))?texto(p.hora):'';
  const disputado=estadosJugado.has(e),resultado=disputado&&!marcadorEscolarNoPublicado({fecha,categoria:p.categoria},p.categoria)?marcador(p.resultado):'';
  const fila={id,local:lado==='local'?'C.D. Rafael Altamira FS':rival,visitante:lado==='visitante'?'C.D. Rafael Altamira FS':rival,fecha,hora,resultado,estado:disputado?'Jugado':'Por disputar',categoria:texto(p.categoria),jornada:j||null};
  // El índice de jornada corresponde al equipo y competición de la temporada activa. No mezclar Liga y Copa.
  const key=cat+'|'+(j?'j'+j:'acta'+codigoActa),score=(oficial?8:0)+(codigoActa?4:0)+(canonical?4:0)+(canonical&&canonical[0].includes(equipo)?1:0)+(fuente?2:0)+(hora?1:0);
  const candidate={fila,score,rival,lado,codigoActa};
  const grupo=grupos.get(key)||[];grupo.push(candidate);grupos.set(key,grupo);
 }
 const filas=[];let conflictos=0;
 for(const grupo of grupos.values()){
  grupo.sort((a,b)=>b.score-a.score||a.fila.id.localeCompare(b.fila.id));
  const top=grupo[0],iguales=grupo.filter(a=>a.score===top.score);
  if(iguales.some(a=>a.lado!==top.lado||!coincideEquipoFederativoFfcv(a.rival,top.rival)||(a.codigoActa&&top.codigoActa&&a.codigoActa!==top.codigoActa)||a.fila.fecha!==top.fila.fecha||(a.fila.resultado&&top.fila.resultado&&a.fila.resultado!==top.fila.resultado))){conflictos++;continue;}
  filas.push(top.fila);
 }
 // Programados próximos primero; disputados recientes después.
 filas.sort((a,b)=>a.estado===b.estado?(a.estado==='Jugado'?b.fecha.localeCompare(a.fecha):a.fecha.localeCompare(b.fecha))||a.id.localeCompare(b.id):a.estado==='Por disputar'?-1:1);
 return {filas,omitidos,conflictos};
}
