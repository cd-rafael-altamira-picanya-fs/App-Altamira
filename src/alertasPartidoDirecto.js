// Genera avisos provisionales sin datos personales. No envía notificaciones.
// El servidor debe comprobar consentimiento, permisos, límites y deduplicación persistente.
export const tiposAvisoDirecto=Object.freeze(["inicio","gol","descanso","reanudacion","final"]);
export function prepararAvisoDirecto(evento,marcador){
 if(!evento||!marcador||marcador.provisional!==true||typeof evento.id!=="string"||!evento.id||typeof marcador.partidoId!=="string"||!marcador.partidoId||evento.partidoId!==marcador.partidoId||!tiposAvisoDirecto.includes(evento.tipo))throw new Error("Aviso no válido.");
 if(![marcador.local,marcador.visitante].every(v=>Number.isSafeInteger(v)&&v>=0))throw new Error("Marcador no válido.");
 if(evento.tipo==="gol"&&!["local","visitante"].includes(evento.equipo))throw new Error("Equipo no válido.");
 const titulos={inicio:"¡Comienza el partido!",gol:"¡Gol!",descanso:"Descanso",reanudacion:"Se reanuda el encuentro",final:"Final del partido"};
 return {id:JSON.stringify([marcador.partidoId,evento.id]),partidoId:marcador.partidoId,tipo:evento.tipo,titulo:titulos[evento.tipo],mensaje:"Marcador provisional: "+marcador.local+" - "+marcador.visitante,provisional:true};
}
export function seleccionarAvisosDirecto(avisos,{partidos=[],tipos=[],activado=false}={},enviados=[]){
 if(activado!==true)return [];
 const vistos=new Set(enviados);
 return avisos.filter(a=>a.provisional===true&&partidos.includes(a.partidoId)&&tipos.includes(a.tipo)&&tiposAvisoDirecto.includes(a.tipo)).filter(a=>{if(!a.id||vistos.has(a.id))return false;vistos.add(a.id);return true;});
}
