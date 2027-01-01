import { vincularGoleadorAlineacion, nombreAbreviadoCompatible, dorsalGoleadorNormalizado } from './hitos-goleadores.js';
import {categoriaConvocatoria,convocatoriaCompatible} from './convocatorias.js';
import {CATEGORIAS_RETOS,fechaReto,temporadaReto} from './retos-altamira.js';
import {golesParaEstadisticas,minutosGolAcreditado} from '../src/estadisticas-ffcv.js';

const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).sort().join(' ');
const dorsal=v=>dorsalGoleadorNormalizado(v);
export function extraerEvidenciaRecord(p,categoria,temporada,hoy,jugador=null,{contarConvocados=false,soloParticipacionEscolar=false}={}){
 const fecha=fechaReto(p?.fecha||p?.fechaPartido||p?.fechaISO),acta=String(p?.codActa||'').trim(),lado=String(p?.condicion||'').trim().toLowerCase();
 const esperado=categoriaConvocatoria(CATEGORIAS_RETOS[categoria]);
 const marcador=/^(\d{1,2})\s*[-–—:]\s*(\d{1,2})$/.exec(String(p?.resultado||'').trim());
 if(!esperado||!(categoriaConvocatoria(p?.categoria)===esperado||(jugador&&categoria==='valenta'&&categoriaConvocatoria(p?.categoria)==='copa valenta|f'))||!fecha||fecha>hoy||temporadaReto(fecha)!==temporada||!/^\d{1,20}$/.test(acta)||!['local','visitante'].includes(lado)||!marcador||!['jugado','jugados'].includes(p?.estado)||p?.fuenteActa!=='Acta oficial FFCV'||p?.estadoFederativoEspecial||/descansa|aplaz|suspend|cancel|anulad/i.test(String(p?.estadoFederativoOriginal||'')+' '+String(p?.rival||'')))return null;
 const gf=Number(marcador[lado==='local'?1:2]),gc=Number(marcador[lado==='local'?2:1]);
 const escolarSinMarcador=['benjamin','alevin'].includes(categoria)&&gf===0&&gc===0;
 if(escolarSinMarcador&&!soloParticipacionEscolar)return null;
 const base={categoria,temporada,acta,fecha,jornada:String(p.jornada||'').slice(0,20),rival:String(p.rival||'').slice(0,100),gf:escolarSinMarcador?null:gf,gc:escolarSinMarcador?null:gc};
 // El 0-0 escolar puede ocultar el resultado real. Solo se admite para
 // participación oficial, nunca para goles, portería a cero o récords.
 if(escolarSinMarcador){
  const equipo=lado==='local'?p.actaLocal:p.actaVisitante;
  const titulares=Array.isArray(equipo?.titulares)?equipo.titulares:[],suplentes=Array.isArray(equipo?.suplentes)?equipo.suplentes:[];
  const alineacion=[...titulares,...suplentes];
  const confirmada=f=>f&&!f.participacionEnRevision&&f.participacion!=='no_disputada'&&(titulares.includes(f)||f.participacion==='confirmada');
  // Criterio del club: todos los convocados del acta escolar disputada salen a jugar.
  // Solo con calendario oficialmente contrastado y evidencia firmada; no afirma minutos.
  const criterioClub=f=>p.criterioClubEscolar===true&&f&&!f.participacionEnRevision&&!f.titularidadEnRevision&&f.minutosDisputados==null&&!confirmada(f);
  const identificable=f=>(confirmada(f)||criterioClub(f))&&!f.titularidadEnRevision&&normal(f.nombre).split(' ').filter(t=>t.length>1).length>=2&&/^\d{1,3}$/.test(dorsal(f.dorsal))&&alineacion.filter(a=>dorsal(a?.dorsal)===dorsal(f.dorsal)||nombreAbreviadoCompatible(a?.nombre,f.nombre)).length===1;
  const acreditados=alineacion.filter(identificable);
  if(!acreditados.length)return null;
  const evidencia={...base,soloParticipacion:true};
  if(!jugador)return evidencia;
  if(!convocatoriaCompatible(p,jugador))return null;
  const coincidencias=acreditados.filter(f=>dorsal(f.dorsal)===dorsal(jugador.dorsal)&&nombreAbreviadoCompatible(f.nombre,jugador.nombre));
  return coincidencias.length===1?{...evidencia,participacion:'confirmada',goles:null,...(criterioClub(coincidencias[0])?{criterioParticipacion:'convocatoria-club'}:{})}:null;
 }
 if(!jugador)return base;
 if(!convocatoriaCompatible(p,jugador))return null;
 const nombre=normal(jugador.nombre),numero=dorsal(jugador.dorsal);
 if(nombre.split(' ').filter(Boolean).length<2||!nombre.split(' ').some(t=>t.length>1)||!/^\d{1,3}$/.test(numero))return null;
 const equipo=lado==='local'?p.actaLocal:p.actaVisitante;
 const titulares=Array.isArray(equipo?.titulares)?equipo.titulares:[],suplentes=Array.isArray(equipo?.suplentes)?equipo.suplentes:[];
 const alineacion=[...titulares,...suplentes];
 const golesValidados=golesParaEstadisticas(p);
 const candidatos=alineacion.filter(f=>nombreAbreviadoCompatible(f?.nombre,jugador.nombre)&&dorsalGoleadorNormalizado(f?.dorsal)===dorsalGoleadorNormalizado(numero));
 if(candidatos.length>1)return null;
 // Sin alineación vinculada, solo aceptar goleadores con nombre completo exacto y dorsal explícito.
 if(!candidatos.length){
  if(nombre.split(' ').filter(t=>t.length>1).length<2)return null;
  if(alineacion.some(f=>nombreAbreviadoCompatible(f?.nombre,jugador.nombre)||dorsalGoleadorNormalizado(f?.dorsal)===dorsalGoleadorNormalizado(numero)))return null;
  if(!golesValidados)return null;
  const propios=golesValidados[lado].filter(g=>g&&!g.ownGoal&&normal(g.nombre)===nombre&&dorsalGoleadorNormalizado(g.dorsal)===dorsalGoleadorNormalizado(numero));
  if(!propios.length)return null;
  if(golesValidados[lado].some(g=>!g.ownGoal&&nombreAbreviadoCompatible(g.nombre,jugador.nombre)&&!propios.includes(g)))return null;
  const marcas=propios.flatMap(g=>String(g.minutos||'').split(',').map(m=>m.trim().replace(/['’′\s]/g,'')).filter(Boolean));
  if(marcas.length&&(!marcas.every(m=>/^\d{1,3}$/.test(m)&&Number(m)<=120)))return null;
  const total=propios.reduce((n,g)=>n+Math.max(1,String(g.minutos||'').split(',').filter(m=>m.trim()).length),0);
  if(total>gf)return null;
  return {...base,participacion:'confirmada',goles:total};
 }
 const ficha=candidatos[0],participacion=!ficha.participacionEnRevision&&(ficha.participacion==='confirmada'||((contarConvocados||titulares.includes(ficha))&&ficha.participacion!=='no_disputada'))?'confirmada':ficha.participacion==='no_disputada'?'no_disputada':'no_consta';
 const porteroConfirmado=participacion==='confirmada'&&gc===0&&/^(portero(?:\/a)?|portera)$/.test(String(ficha.posicion||'').trim().toLowerCase());
 const extraPorteria=porteroConfirmado?{porteroConfirmado:true}:{};
 let goles=null;
 if(golesValidados){
  const propios=golesValidados[lado].filter(g=>g&&!g.ownGoal&&vincularGoleadorAlineacion(g,alineacion)===ficha);
  const ambiguos=golesValidados[lado].some(g=>g&&!g.ownGoal&&nombreAbreviadoCompatible(g.nombre,ficha.nombre)&&!vincularGoleadorAlineacion(g,alineacion));
  if(ambiguos)return {...base,participacion,goles:null,...extraPorteria};
  const marcas=propios.flatMap(g=>String(g.minutos||'').split(',').map(m=>m.trim().replace(/['’′\s]/g,'')).filter(Boolean));
  if(!propios.length)goles=0;
  else if(marcas.every(m=>/^\d{1,3}$/.test(m)&&Number(m)<=120))goles=propios.reduce((total,g)=>total+Math.max(1,String(g.minutos||'').split(',').filter(m=>m.trim()).length),0);
 }
 if(goles>gf)return {...base,participacion,goles:null,...extraPorteria};
 // Solo la autoría inequívoca en el acta oficial prevalece sobre «no disputada».
 // Conservar intactos el acta original, el rol y los minutos de juego.
 if(participacion==='no_disputada'&&goles>0){
  const acreditados=minutosGolAcreditado(p,ficha,jugador);
  if(acreditados?.length===goles)return {...base,participacion:'confirmada',goles,criterioParticipacion:'gol-oficial'};
  return {...base,participacion,goles:null,...(contarConvocados?{participacionContradictoria:true}:{})};
 }
 return {...base,participacion,goles,...extraPorteria};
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
