// Estadísticas provisionales derivadas de eventos manuales, no del acta FFCV.
// Validar permisos y consistencia de eventos en servidor.
export const tiposEstadistica=Object.freeze(["gol","tiro_a_puerta","tiro_fuera","tiro_bloqueado","parada","falta","corner"]);
export function calcularEstadisticasDirecto(eventos,partidoId){
 if(!Array.isArray(eventos)||typeof partidoId!=="string"||!partidoId.trim())throw new Error("Partido o eventos no válidos.");
 const inicial=()=>({goles:0,disparos:0,tirosAPuerta:0,paradas:0,faltas:0,corneres:0});
 const resultado={local:inicial(),visitante:inicial()},vistos=new Set();
 for(const e of eventos){
 if(e.partidoId!==partidoId||e.anulado===true||!tiposEstadistica.includes(e.tipo))continue;
 if(typeof e.id!=="string"||!e.id||!["local","visitante"].includes(e.equipo))throw new Error("Evento estadístico no válido.");
 if(vistos.has(e.id))continue;
 vistos.add(e.id);
 const r=resultado[e.equipo];
 switch(e.tipo){
 case "gol":r.goles++;r.disparos++;r.tirosAPuerta++;break;
 case "tiro_a_puerta":r.disparos++;r.tirosAPuerta++;break;
 case "tiro_fuera":case "tiro_bloqueado":r.disparos++;break;
 case "parada":r.paradas++;break;
 case "falta":r.faltas++;break;
 case "corner":r.corneres++;break;
 }
 }
 // Registrar cada disparo una sola vez: un gol sustituye al evento de tiro correspondiente.
 for(const r of Object.values(resultado)){
 r.precision=r.disparos?100*r.tirosAPuerta/r.disparos:null;
 r.eficacia=r.disparos?100*r.goles/r.disparos:null;
 }
 return {...resultado,provisional:true};
}
