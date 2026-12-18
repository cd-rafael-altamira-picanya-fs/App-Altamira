// Cronología provisional. Requiere autorización y transacciones en servidor.
// Los goles deben compartir identificador con el marcador para evitar duplicidades.
export const tiposEventoDirecto=Object.freeze(["gol","amarilla","roja","sustitucion","tiempo_muerto","incidencia"]);
export function prepararEventoDirecto(datos={},duracionSegundos){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const id=limpiar(datos.id,120),partidoId=limpiar(datos.partidoId,120),tipo=datos.tipo,equipo=datos.equipo,segundo=datos.segundo;
 if(!id||!partidoId||!tiposEventoDirecto.includes(tipo)||!["local","visitante"].includes(equipo)||!Number.isSafeInteger(duracionSegundos)||duracionSegundos<=0||!Number.isSafeInteger(segundo)||segundo<0||segundo>duracionSegundos)throw new Error("Evento de partido no válido.");
 return {id,partidoId,tipo,equipo,segundo,jugadorId:limpiar(datos.jugadorId,120),jugadorEntranteId:tipo==="sustitucion"?limpiar(datos.jugadorEntranteId,120):"",observaciones:limpiar(datos.observaciones,500),provisional:true};
}
export function cronologiaDirecto(eventos,partidoId){
 const vistos=new Set();
 return eventos.filter(e=>e.partidoId===partidoId&&e.provisional===true&&tiposEventoDirecto.includes(e.tipo)).filter(e=>{if(!e.id||vistos.has(e.id))return false;vistos.add(e.id);return true;}).sort((a,b)=>a.segundo-b.segundo||a.id.localeCompare(b.id));
}
// Vista pública sin identificadores de menores ni observaciones privadas.
export function cronologiaPublica(eventosAutorizados,partidoId){
 return cronologiaDirecto(eventosAutorizados,partidoId).filter(e=>["gol","tiempo_muerto"].includes(e.tipo)).map(({id,tipo,equipo,segundo})=>({id,tipo,equipo,segundo}));
}
