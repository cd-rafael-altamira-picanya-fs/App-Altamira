import { vincularGoleadorAlineacion, nombreAbreviadoCompatible, dorsalGoleadorNormalizado } from './hitos-goleadores.js';
import {categoriaConvocatoria,convocatoriaCompatible} from './convocatorias.js';
import {CATEGORIAS_RETOS,fechaReto,temporadaReto} from './retos-altamira.js';
import {golesCoincidenMarcadorFfcv} from '../src/actas-ffcv.js';

const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).sort().join(' ');
const dorsal=v=>String(v??'').trim().replace(/^0+(?=\d)/,'');
export function extraerEvidenciaRecord(p,categoria,temporada,hoy,jugador=null){
 const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO),acta=String(p?.codActa||'').trim(),lado=String(p?.condicion||'').toLowerCase();
 const esperado=categoriaConvocatoria(CATEGORIAS_RETOS[categoria]);
 const marcador=/^(\d{1,2})\s*[-–:]\s*(\d{1,2})$/.exec(String(p?.resultado||'').trim());
 if(!esperado||categoriaConvocatoria(p?.categoria)!==esperado||!fecha||fecha>hoy||temporadaReto(fecha)!==temporada||!/^\d{1,20}$/.test(acta)||!['local','visitante'].includes(lado)||!marcador||!['jugado','jugados'].includes(p?.estado)||p?.fuenteActa!=='Acta oficial FFCV'||p?.estadoFederativoEspecial||/descansa|aplaz|suspend|cancel|anulad/i.test(String(p?.estadoFederativoOriginal||'')+' '+String(p?.rival||'')))return null;
 const gf=Number(marcador[lado==='local'?1:2]),gc=Number(marcador[lado==='local'?2:1]);
 if(['benjamin','alevin'].includes(categoria)&&gf===0&&gc===0)return null;
 const base={categoria,temporada,acta,fecha,jornada:String(p.jornada||'').slice(0,20),rival:String(p.rival||'').slice(0,100),gf,gc};
 if(!jugador)return base;
 if(!convocatoriaCompatible(p,jugador))return null;
 const nombre=normal(jugador.nombre),numero=dorsal(jugador.dorsal);
 if(!nombre||!/^\d{1,3}$/.test(numero))return null;
 const equipo=lado==='local'?p.actaLocal:p.actaVisitante;
 const titulares=Array.isArray(equipo?.titulares)?equipo.titulares:[],suplentes=Array.isArray(equipo?.suplentes)?equipo.suplentes:[];
 const alineacion=[...titulares,...suplentes];
 const candidatos=alineacion.filter(f=>nombreAbreviadoCompatible(f?.nombre,jugador.nombre)&&dorsalGoleadorNormalizado(f?.dorsal)===dorsalGoleadorNormalizado(numero));
 if(candidatos.length>1)return null;
 // Sin alineación vinculada, solo aceptar goleadores con nombre completo exacto y dorsal explícito.
 if(!candidatos.length){
  if(alineacion.some(f=>nombreAbreviadoCompatible(f?.nombre,jugador.nombre)||dorsalGoleadorNormalizado(f?.dorsal)===dorsalGoleadorNormalizado(numero)))return null;
  if(!Array.isArray(p.goleadores?.local)||!Array.isArray(p.goleadores?.visitante)||!golesCoincidenMarcadorFfcv(p.goleadores,p.resultado))return null;
  const propios=p.goleadores[lado].filter(g=>g&&!g.ownGoal&&normal(g.nombre)===nombre&&dorsalGoleadorNormalizado(g.dorsal)===dorsalGoleadorNormalizado(numero));
  if(propios.length!==1)return null;
  const marcas=String(propios[0].minutos||'').split(',').map(m=>m.trim().replace(/['’′\s]/g,'')).filter(Boolean);
  if(marcas.length&&(!marcas.every(m=>/^\d{1,3}$/.test(m)&&Number(m)<=120)||new Set(marcas.map(Number)).size!==marcas.length))return null;
  return {...base,participacion:'confirmada',goles:marcas.length||1};
 }
 const ficha=candidatos[0],participacion=ficha.participacion==='confirmada'||(titulares.includes(ficha)&&ficha.participacion!=='no_disputada')?'confirmada':ficha.participacion==='no_disputada'?'no_disputada':'no_consta';
 let goles=null;
 if(Array.isArray(p.goleadores?.local)&&Array.isArray(p.goleadores?.visitante)&&['local','visitante'].every(l=>p.goleadores[l].every(g=>g&&typeof g==='object'&&normal(g.nombre)))&&golesCoincidenMarcadorFfcv(p.goleadores,p.resultado)){
  const propios=p.goleadores[lado].filter(g=>g&&!g.ownGoal&&vincularGoleadorAlineacion(g,alineacion)===ficha);
  const ambiguos=p.goleadores[lado].some(g=>g&&!g.ownGoal&&nombreAbreviadoCompatible(g.nombre,ficha.nombre)&&!vincularGoleadorAlineacion(g,alineacion));
  if(ambiguos)return {...base,participacion,goles:null};
  const marcas=propios.flatMap(g=>String(g.minutos||'').split(',').map(m=>m.trim().replace(/['’′\s]/g,'')).filter(Boolean));
  if(!propios.length)goles=0;
  else if(propios.length===1&&!marcas.length)goles=1;
  else if(marcas.length&&propios.every(g=>String(g.minutos||'').trim())&&new Set(marcas.map(Number)).size===marcas.length&&marcas.every(m=>/^\d{1,3}$/.test(m)&&Number(m)<=120))goles=marcas.length;
 }
 if(participacion==='no_disputada'&&goles>0)return null;
 return {...base,participacion,goles};
}
// Una revisión distinta se conserva pero el acta en conflicto no computa.
export function resumirRecords(registros,individual=false){
 const porActa=new Map(),conflictos=new Set();
 for(const r of Array.isArray(registros)?registros:[]){
  if(!r?.acta)continue;
  const clave=[r.categoria,r.acta].join(':');
  const firma=JSON.stringify([r.fecha,r.gf,r.gc,r.participacion??null,r.goles??null]);
  if(porActa.has(clave)&&porActa.get(clave).firma!==firma)conflictos.add(clave);
  else porActa.set(clave,{firma,r});
 }
 const validos=[...porActa].filter(([k])=>!conflictos.has(k)).map(([,v])=>v.r);
 const record=(id,nombre,filas,valor)=>{if(!filas.length)return null;const max=Math.max(...filas.map(valor));return {id,nombre,valor:max,evidencias:filas.filter(f=>valor(f)===max)};};
 const golesValidos=validos.filter(f=>Number.isInteger(f.goles)),triples=golesValidos.filter(f=>f.goles>=3);
 const records=individual?[record('goles-personales','Máximo de goles en un partido',golesValidos,f=>f.goles),golesValidos.length?{id:'hat-tricks',nombre:'Partidos con tres o más goles',valor:triples.length,evidencias:triples}:null].filter(Boolean):[record('goles','Máximo de goles a favor',validos,f=>f.gf),record('margen','Mayor diferencia en victoria',validos.filter(f=>f.gf>f.gc),f=>f.gf-f.gc)].filter(Boolean);
 return {records,actas:validos.length,conflictos:conflictos.size};
}
