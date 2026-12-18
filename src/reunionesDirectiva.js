// Modelo local. Identidad, censo, plazos y autorización deben verificarse en servidor.
export function prepararReunion(datos={}){
 const titulo=String(datos.titulo??"").trim().slice(0,150),fecha=datos.fecha;
 if(!titulo||typeof fecha!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!Number.isFinite(Date.parse(fecha))||new Date(fecha).toISOString().slice(0,10)!==fecha)throw new Error("Reunión no válida.");
 const orden=(datos.orden??[]).map(v=>String(v).trim().slice(0,500)).filter(Boolean);
 return {titulo,fecha,orden,estado:"borrador",visibilidad:"privada"};
}
export function recuentoVotacion(votos,miembrosAutorizados,propuestaId){
 if(!Array.isArray(votos)||!Array.isArray(miembrosAutorizados)||!propuestaId)throw new Error("Votación no válida.");
 const censo=new Set(miembrosAutorizados),vistos=new Set(),r={favor:0,contra:0,abstencion:0};
 for(const v of votos){
 if(v.propuestaId!==propuestaId)continue;
 if(!censo.has(v.miembroId)||vistos.has(v.miembroId)||!["favor","contra","abstencion"].includes(v.opcion))throw new Error("Voto inválido o duplicado.");
 vistos.add(v.miembroId);r[v.opcion]++;
 }
 return {...r,emitidos:vistos.size,pendientes:censo.size-vistos.size,censo:censo.size};
}
// No determina aprobación: el quórum y las mayorías dependen de las normas del club.
