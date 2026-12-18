// Modelo local de acuerdos privados; requiere permisos y persistencia en servidor.
const fechaValida=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function prepararPatrocinio(datos={}){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const entidad=limpiar(datos.entidad,150),tipo=datos.tipo,centimos=datos.centimos??0;
 if(!entidad||!["economico","material","servicios"].includes(tipo)||!Number.isSafeInteger(centimos)||centimos<0||!fechaValida(datos.inicio)||!fechaValida(datos.fin)||datos.inicio>datos.fin)throw new Error("Datos del acuerdo no válidos.");
 return {entidad,tipo,centimos,inicio:datos.inicio,fin:datos.fin,compromisos:limpiar(datos.compromisos,3000),estado:"pendiente",visibilidad:"privada"};
}
export function resumenPatrocinios(acuerdos,fecha){
 if(!fechaValida(fecha)||!Array.isArray(acuerdos))throw new Error("Datos no válidos.");
 const vistos=new Set(),resumen={vigentes:0,vencidos:0,proximos:0,centimosComprometidos:0};
 for(const a of acuerdos){
 if(a.estado!=="confirmado")continue;
 if(!a.id||vistos.has(a.id)||!fechaValida(a.inicio)||!fechaValida(a.fin)||a.inicio>a.fin||!Number.isSafeInteger(a.centimos)||a.centimos<0)throw new Error("Acuerdo inválido o duplicado.");
 vistos.add(a.id);
 if(a.fin<fecha){resumen.vencidos++;continue;}
 if(a.inicio>fecha){resumen.proximos++;continue;}
 resumen.vigentes++;resumen.centimosComprometidos+=a.centimos;
 if(!Number.isSafeInteger(resumen.centimosComprometidos))throw new Error("Importe fuera de rango.");
 }
 return resumen;
}
