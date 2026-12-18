// Planificador puro: no envía avisos ni programa tareas.
// Recibir eventos autorizados para el destinatario; comprobar consentimiento,
// permisos y deduplicación persistente en servidor antes de enviar.
export const tiposRecordatorio=Object.freeze(["partido","entrenamiento","tarea","vencimiento"]);
export function planificarRecordatorios(eventos,{ahora,anticipacionHoras=24,tipos=tiposRecordatorio,activado=false,enviados=[]}={}){
 if(!Number.isSafeInteger(ahora)||ahora<0||!Number.isInteger(anticipacionHoras)||anticipacionHoras<1||anticipacionHoras>168||!Array.isArray(eventos)||!Array.isArray(tipos)||!Array.isArray(enviados))throw new Error("Configuración de recordatorios no válida.");
 if(activado!==true)return [];
 const vistos=new Set(enviados),resultado=[];
 for(const e of eventos){
 if(!e||typeof e.id!=="string"||!e.id||!tiposRecordatorio.includes(e.tipo)||!tipos.includes(e.tipo)||["cancelado","cancelada","completado","completada","archivado","archivada","finalizado"].includes(e.estado))continue;
 if(!Number.isSafeInteger(e.fechaMs)||e.fechaMs<=ahora||e.fechaMs-ahora>anticipacionHoras*3600000)continue;
 const id=JSON.stringify([e.tipo,e.id,e.fechaMs,anticipacionHoras]);
 if(vistos.has(id))continue;
 vistos.add(id);
 resultado.push({id,eventoId:e.id,tipo:e.tipo,fechaMs:e.fechaMs,estado:"pendiente_envio"});
 }
 return resultado.sort((a,b)=>a.fechaMs-b.fechaMs);
}
