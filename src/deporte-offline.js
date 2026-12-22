const CLAVE='altamira_deporte_publico_v1';
const LIMITE=300;
const texto=(v,n)=>typeof v==='string'?v.slice(0,n):'';
export function prepararDeporteOffline(partidos){
 return (Array.isArray(partidos)?partidos:[]).filter(p=>p&&typeof p==='object'&&['jugado','jugados','finalizado','disputado','pendiente','programado','por-jugar'].includes(String(p.estado||'').toLowerCase())).slice(0,LIMITE).map(p=>({
 categoria:texto(p.categoria,80),fecha:texto(p.fecha,40),hora:texto(p.hora,10),
 local:texto(p.local,120),visitante:texto(p.visitante,120),
 rival:texto(p.rival,120),condicion:texto(p.condicion,20),
 resultado:texto(p.resultado,20),estado:texto(p.estado,30)
 }));
}
export function guardarDeporteOffline(partidos,storage=localStorage){
 const datos=prepararDeporteOffline(partidos);
 if(!datos.length)return false;
 try{storage.setItem(CLAVE,JSON.stringify({fecha:Date.now(),partidos:datos}));return true;}catch{return false;}
}
export function leerDeporteOffline(storage=localStorage){
 try{
 const datos=JSON.parse(storage.getItem(CLAVE)||'null');
 if(!datos||!Number.isFinite(datos.fecha)||datos.fecha>Date.now()||Date.now()-datos.fecha>7*86400000)return null;
 return {fecha:datos.fecha,partidos:prepararDeporteOffline(datos.partidos)};
 }catch{return null;}
}
