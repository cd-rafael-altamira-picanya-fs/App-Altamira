// Generador local de alertas privadas; no escribe datos ni envía mensajes.
// El servidor debe comprobar autorización, vigencia y deduplicación persistente.
export function generarAlertasGestion({documentos=[],tareas=[],inventario=[],ahora,diasAviso=30}={}){
 if(!Number.isSafeInteger(ahora)||ahora<0||!Number.isInteger(diasAviso)||diasAviso<1||diasAviso>90||![documentos,tareas,inventario].every(Array.isArray))throw new Error("Configuración de alertas no válida.");
 const alertas=new Map();
 const agregar=(tipo,id,prioridad)=>{if(typeof id!=="string"||!id.trim())throw new Error("Identificador no válido.");const clave=JSON.stringify([tipo,id]);alertas.set(clave,{id:clave,referenciaId:id,tipo,prioridad,visibilidad:"privada",estado:"pendiente_revision"});};
 for(const d of documentos){
 if(!d||["archivado","cancelado"].includes(d.estado)||!Number.isSafeInteger(d.vencimientoMs))continue;
 const restante=d.vencimientoMs-ahora;
 if(restante<=diasAviso*86400000)agregar(restante<=0?"documento_vencido":"documento_proximo_vencimiento",d.id,restante<=0?"alta":"media");
 }
 for(const t of tareas){
 if(t&&["pendiente","en_progreso"].includes(t.estado)&&Number.isSafeInteger(t.limiteMs)&&t.limiteMs<ahora)agregar("tarea_atrasada",t.id,"media");
 }
 for(const m of inventario){
 if(m&&Number.isSafeInteger(m.disponibles)&&m.disponibles>=0&&Number.isSafeInteger(m.minimo)&&m.minimo>=0&&m.disponibles<=m.minimo)agregar("reponer_material",m.materialId,m.disponibles===0?"alta":"media");
 }
 return [...alertas.values()].sort((a,b)=>Number(b.prioridad==="alta")-Number(a.prioridad==="alta")||a.id.localeCompare(b.id));
}
