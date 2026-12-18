// Metadatos de galería. No publicar archivos ni URLs privadas desde este módulo.
// La autorización efectiva, revocación y acceso a medios deben verificarse en servidor.
export const categoriasGaleria=Object.freeze(["Benjamín","Alevín","Juvenil","Valenta","Club"]);
export function prepararFichaGaleria(datos={}){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const titulo=limpiar(datos.titulo,120),categoria=limpiar(datos.categoria,30),tipo=datos.tipo,evento=datos.evento;
 if(!titulo||!categoriasGaleria.includes(categoria)||!["foto","video"].includes(tipo)||!["partido","entrenamiento","evento"].includes(evento))throw new Error("Completa los datos de la galería.");
 return {titulo,categoria,tipo,evento,descripcion:limpiar(datos.descripcion,1000),estado:"pendiente_revision",visibilidad:"privada"};
}
export function filtrarGaleriaAutorizada(fichas,{categoria="",tipo="",evento=""}={}){
 // Recibir únicamente fichas previamente autorizadas por el servidor.
 return fichas.filter(f=>f.estado==="autorizado"&&(!categoria||f.categoria===categoria)&&(!tipo||f.tipo===tipo)&&(!evento||f.evento===evento)).map(f=>({id:f.id,titulo:f.titulo,categoria:f.categoria,tipo:f.tipo,evento:f.evento,descripcion:f.descripcion}));
}
