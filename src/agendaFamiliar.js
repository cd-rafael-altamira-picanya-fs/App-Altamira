// Utilidades de presentación: recibir únicamente eventos autorizados por el servidor.
export function agendaFamiliar(eventosAutorizados,{categorias=[],desde="",hasta="",tipo=""}={}){
 const fechaValida=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 if(!Array.isArray(eventosAutorizados)||!Array.isArray(categorias)||(desde&&!fechaValida(desde))||(hasta&&!fechaValida(hasta))||(desde&&hasta&&desde>hasta))throw new Error("Filtros de agenda no válidos.");
 const vistos=new Set();
 return eventosAutorizados.filter(e=>e&&e.id&&fechaValida(e.fecha)&&categorias.includes(e.categoria)&&(!desde||e.fecha>=desde)&&(!hasta||e.fecha<=hasta)&&(!tipo||e.tipo===tipo)&&e.estado!=="cancelado").filter(e=>{const clave=JSON.stringify([e.categoria,e.id]);if(vistos.has(clave))return false;vistos.add(clave);return true;}).map(e=>({id:e.id,categoria:e.categoria,titulo:e.titulo,tipo:e.tipo,fecha:e.fecha,hora:e.hora??"",estado:e.estado})).sort((a,b)=>a.fecha.localeCompare(b.fecha)||String(a.hora).localeCompare(String(b.hora)));
}
