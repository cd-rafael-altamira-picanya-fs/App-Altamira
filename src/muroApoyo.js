// Modelo local. Identidad, moderación y publicación deben verificarse en servidor.
export const equiposApoyo=Object.freeze(["Benjamín","Alevín","Juvenil","Valenta","Club"]);
export function prepararMensajeApoyo(datos={}){
 const equipo=datos.equipo;
 const mensaje=String(datos.mensaje??"").trim();
 if(!equiposApoyo.includes(equipo)||!mensaje||mensaje.length>300)throw new Error("Selecciona un equipo y escribe un mensaje de hasta 300 caracteres.");
 return {equipo,mensaje,estado:"pendiente_revision"};
}
export function filtrarMensajesPublicados(mensajesAutorizados,equipo=""){
 return mensajesAutorizados.filter(m=>m.estado==="aprobado"&&(!equipo||m.equipo===equipo)).map(m=>({id:m.id,equipo:m.equipo,mensaje:m.mensaje}));
}
export const mensajesAnimo=Object.freeze(["¡Vamos, Altamira!","¡Juntos somos un equipo!","¡Orgullo Altamira!","¡Hasta el último minuto!"]);
