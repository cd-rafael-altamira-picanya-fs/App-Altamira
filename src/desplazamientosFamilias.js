// Modelo local. Verificar identidad adulta, vinculación familiar, permisos y plazas
// mediante servidor y transacciones antes de almacenar o confirmar solicitudes.
export function prepararOfertaTransporte(datos={}){
 const partidoId=String(datos.partidoId??"").trim().slice(0,120);
 const plazas=datos.plazas;
 if(!partidoId||!Number.isInteger(plazas)||plazas<1||plazas>8)throw new Error("Indica partido y entre 1 y 8 plazas disponibles.");
 return {partidoId,plazas,estado:"pendiente_revision",visibilidad:"privada"};
}
export function prepararSolicitudTransporte(datos={}){
 const ofertaId=String(datos.ofertaId??"").trim().slice(0,120);
 const plazas=datos.plazas;
 if(!ofertaId||!Number.isInteger(plazas)||plazas<1||plazas>8)throw new Error("Indica oferta y plazas solicitadas.");
 return {ofertaId,plazas,estado:"pendiente"};
}
export function calcularPlazasDisponibles(oferta,solicitudes){
 if(!oferta.id||!Number.isInteger(oferta.plazas)||oferta.plazas<1||oferta.plazas>8)throw new Error("Oferta no válida.");
 const confirmadas=solicitudes.filter(s=>s.ofertaId===oferta.id&&s.estado==="confirmada");
 const vistos=new Set();
 let ocupadas=0;
 for(const s of confirmadas){
 if(!s.id||vistos.has(s.id)||!Number.isInteger(s.plazas)||s.plazas<1)throw new Error("Solicitud no válida o duplicada.");
 vistos.add(s.id);ocupadas+=s.plazas;
 }
 if(ocupadas>oferta.plazas)throw new Error("Exceso de plazas confirmadas.");
 return oferta.plazas-ocupadas;
}
