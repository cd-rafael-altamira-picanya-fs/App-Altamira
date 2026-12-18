// Metadatos privados. No concede permisos ni almacena archivos.
const fechaValida=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export const tiposDocumento=Object.freeze(["acta","acuerdo","certificado","contrato","otro"]);
export function prepararDocumento(datos={}){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const titulo=limpiar(datos.titulo,150);
 if(!titulo||!tiposDocumento.includes(datos.tipo)||!fechaValida(datos.fecha)||(datos.vencimiento&&(!fechaValida(datos.vencimiento)||datos.vencimiento<datos.fecha)))throw new Error("Datos documentales no válidos.");
 return {titulo,tipo:datos.tipo,fecha:datos.fecha,vencimiento:datos.vencimiento||null,descripcion:limpiar(datos.descripcion,2000),visibilidad:"privada",estado:"borrador"};
}
// Recibir solo documentos autorizados por el servidor.
export function filtrarDocumentos(documentos,{tipo="",texto="",fechaReferencia=""}={}){
 if(fechaReferencia&&!fechaValida(fechaReferencia))throw new Error("Fecha no válida.");
 const normalizar=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 return documentos.filter(d=>(!tipo||d.tipo===tipo)&&normalizar(d.titulo).includes(normalizar(texto))).map(d=>({...d,vencido:Boolean(fechaReferencia&&d.vencimiento&&d.vencimiento<fechaReferencia)})).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
}
// El nombre y la fecha deben proceder de identidad autenticada y reloj fiable del servidor.
export function firmaGestionDocumental(nombre,fecha){
 if(typeof nombre!=="string"||!nombre.trim()||!fechaValida(fecha))throw new Error("Firma no válida.");
 return "Documento gestionado por "+nombre.trim()+" con fecha "+fecha.split("-").reverse().join("/");
}
