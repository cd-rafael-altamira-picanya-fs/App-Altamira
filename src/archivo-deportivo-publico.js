import {CATEGORIAS_TECNICAS,elegirPartidosInforme} from './trabajo-tecnico.js';
import {fechaOficialIso} from './estadisticas-visuales.js';
export const WEB_CLUB='https://altamira-futbol-sala.webnode.es/';
export const ESCUDO_CLUB='/escudo.png';
const textoEquipo=v=>typeof v==='string'&&v.trim()&&v.length<=120&&!/[<>@\x00-\x1f]/.test(v)&&!/(?:https?:|www\.)/i.test(v)?v.trim():'';
function temporada(fecha){const y=Number(fecha.slice(0,4)),m=Number(fecha.slice(5,7)),inicio=m>=7?y:y-1;return inicio+'/'+String(inicio+1).slice(-2);}
export function prepararArchivoPublico(partidos,esClub,hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())){
 if(typeof esClub!=='function')return [];
 const lista=[];
 const discrepancias=new Set(),fechas=new Map();
 for(const p of Array.isArray(partidos)?partidos:[]){
  if(p?.fuenteActa!=='Acta oficial FFCV'||!CATEGORIAS_TECNICAS.includes(p.categoria)||!/^\d{1,15}$/.test(String(p.codActa||'')))continue;
  const id=p.categoria+'|'+p.codActa,fecha=fechaOficialIso(p.fecha),normalizar=v=>String(v||'').replace(/\s/g,'').replace(/[–—:]/g,'-');
  if(p.actaMarcadorConsultado&&normalizar(p.actaMarcadorConsultado)!==normalizar(p.resultado))discrepancias.add(id);
  if(fechas.has(id)&&fechas.get(id)!==fecha)discrepancias.add(id);else fechas.set(id,fecha);
 }
 for(const categoria of CATEGORIAS_TECNICAS){
  for(const p of elegirPartidosInforme(partidos,categoria,esClub)){
   const fecha=fechaOficialIso(p.fecha),rival=textoEquipo(p.rival);
   if(discrepancias.has(categoria+'|'+p.id)||!fecha||fecha>hoy||fecha<'2026-07-01'||!rival||p.golesFavor>999||p.golesContra>999)continue;
   // Nunca copiar actas, nombres de jugadores, fotos, dorsales, datos de contacto ni URLs procedentes del partido.
   lista.push({id:categoria+'|'+p.id,categoria,fecha,temporada:temporada(fecha),rival,rivalCodigo:/^\d{1,15}$/.test(String(p.rivalCodigo||''))?String(p.rivalCodigo):'',golesFavor:p.golesFavor,golesContra:p.golesContra,esLocal:p.esLocal===true,fuente:'Acta oficial FFCV'});
  }
 }
 return lista.sort((a,b)=>b.fecha.localeCompare(a.fecha)||a.categoria.localeCompare(b.categoria)||a.id.localeCompare(b.id)).slice(0,300);
}
export function buscarArchivoPublico(archivo,{categoria='',temporada='',busqueda=''}={}){
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 return archivo.filter(a=>(!categoria||a.categoria===categoria)&&(!temporada||a.temporada===temporada)&&norm(a.rival+' '+a.categoria+' '+a.fecha).includes(norm(busqueda)));
}
export function urlEquipacionPublica(e){
 // Aceptar únicamente material del club expresamente autorizado y publicado en el directorio público dedicado.
 if(e?.autorizada!==true||e.publicacionPublica!==true||e.fotoAutorizada!==true||e.retirada===true||typeof e.imagen!=='string')return '';
 return /^\/media-club\/equipaciones\/[a-zA-Z0-9_-]+\.(?:webp|jpe?g|png)$/i.test(e.imagen)?e.imagen:'';
}
export function urlVideoPublico(v){
 if(v?.autorizado!==true||v.publicacionPublica!==true||v.retirado===true||typeof v.url!=='string')return '';
 return /^\/media-club\/videos\/[a-zA-Z0-9_-]+\.(?:mp4|webm)$/i.test(v.url)?v.url:'';
}
