import {CATEGORIAS_TECNICAS} from './trabajo-tecnico.js';
const CLAVE='altamira_deporte_publico_v2',LIMITE=300,TTL=7*86400000;
const texto=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const jugados=['jugado','jugados','finalizado','disputado'],pendientes=['pendiente','programado','por-jugar','por disputar','por jugar'];
export function prepararDeporteOffline(partidos){
 const mapa=new Map();
 for(const p of Array.isArray(partidos)?partidos:[]){
  const estado=String(p?.estado||'').trim().toLowerCase(),codActa=String(p?.codActa||'');
  if(!p||!CATEGORIAS_TECNICAS.includes(p.categoria)||!/^\d{1,15}$/.test(codActa)||p.estadoFederativoEspecial||(!jugados.includes(estado)&&!pendientes.includes(estado))||!p.local||!p.visitante)continue;
  const jugado=jugados.includes(estado);
  if(jugado&&(p.fuenteActa!=='Acta oficial FFCV'||!/^\s*\d+\s*[-–—:]\s*\d+\s*$/.test(String(p.resultado||''))))continue;
  const fila={codActa,categoria:p.categoria,fecha:texto(p.fecha,40),hora:texto(p.hora,10),local:texto(p.local,120),visitante:texto(p.visitante,120),resultado:jugado?texto(p.resultado,20):'',estado:jugado?'jugados':'pendiente',fuenteActa:jugado?'Acta oficial FFCV':'',pabellon:jugado?'':texto(p.pabellon,180)};
  const clave=p.categoria+'|'+codActa;
  const anterior=mapa.get(clave);if(!anterior||fila.estado==='jugados')mapa.set(clave,fila);
 }
 const orden=f=>{const m=f.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):f;};
 return [...mapa.values()].sort((a,b)=>a.estado==='pendiente'&&b.estado==='pendiente'?orden(a.fecha).localeCompare(orden(b.fecha)):a.estado===b.estado?orden(b.fecha).localeCompare(orden(a.fecha)):a.estado==='pendiente'?-1:1).slice(0,LIMITE);
}
export function guardarDeporteOffline(partidos,storage,ahora=Date.now()){
 const datos=prepararDeporteOffline(partidos);if(!datos.length)return false;
 try{if(storage===undefined)storage=globalThis.localStorage;let previo=null;try{previo=JSON.parse(storage.getItem(CLAVE)||'null');}catch{}if(previo&&Number.isFinite(previo.fecha)&&previo.fecha<=ahora&&ahora-previo.fecha<86400000&&JSON.stringify(prepararDeporteOffline(previo.partidos))===JSON.stringify(datos))return false;
 storage.setItem(CLAVE,JSON.stringify({fecha:ahora,partidos:datos}));return true;}catch{return false;}
}
export function leerDeporteOffline(storage,ahora=Date.now()){
 try{if(storage===undefined)storage=globalThis.localStorage;const datos=JSON.parse(storage.getItem(CLAVE)||'null');if(!datos||!Number.isFinite(datos.fecha)||datos.fecha>ahora||ahora-datos.fecha>TTL)return null;return {fecha:datos.fecha,partidos:prepararDeporteOffline(datos.partidos)};}catch{return null;}
}
