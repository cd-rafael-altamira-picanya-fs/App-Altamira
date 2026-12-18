// Modelo local de marcador provisional, independiente del resultado oficial FFCV.
// Las operaciones requieren autorización y transacciones en servidor.
export function crearMarcadorDirecto(partidoId){
 if(typeof partidoId!=="string"||!partidoId.trim())throw new Error("Identifica el partido.");
 return {partidoId,estado:"pendiente",local:0,visitante:0,eventos:[],provisional:true};
}
export function aplicarEventoMarcador(marcador,evento){
 if(!marcador.provisional||!evento||typeof evento.id!=="string"||!evento.id.trim())throw new Error("Evento no válido.");
 if(marcador.eventos.some(e=>e.id===evento.id))return marcador;
 const siguiente={...marcador,eventos:[...marcador.eventos]};
 const transiciones={pendiente:["en_directo"],en_directo:["descanso","finalizado"],descanso:["en_directo","finalizado"],finalizado:[]};
 if(evento.tipo==="estado"){
 if(!transiciones[marcador.estado]?.includes(evento.estado))throw new Error("Cambio de estado no válido.");
 siguiente.estado=evento.estado;
 siguiente.eventos.push({id:evento.id,tipo:"estado",estado:evento.estado});
 }else if(evento.tipo==="gol"){
 if(marcador.estado!=="en_directo"||!["local","visitante"].includes(evento.equipo))throw new Error("Gol no válido.");
 siguiente[evento.equipo]++;
 siguiente.eventos.push({id:evento.id,tipo:"gol",equipo:evento.equipo});
 }else throw new Error("Tipo de evento no válido.");
 return siguiente;
}
