// Resumen de solo lectura de tareas existentes; no sustituye su gestión.
// Recibir exclusivamente registros autorizados por el servidor.
export function resumenDirectiva(tareas,fechaReferencia){
 if(!Array.isArray(tareas)||typeof fechaReferencia!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(fechaReferencia)||!Number.isFinite(Date.parse(fechaReferencia))||new Date(fechaReferencia).toISOString().slice(0,10)!==fechaReferencia)throw new Error("Datos del panel no válidos.");
 const estados=["pendiente","en curso","completada","archivada"];
 const resumen={total:0,pendientes:0,enCurso:0,completadas:0,archivadas:0,vencidas:0,urgentes:0,sinResponsable:0};
 const vistas=new Set();
 for(const t of tareas){
 if(!t||!t.id||vistas.has(t.id)||!estados.includes(t.estado))continue;
 vistas.add(t.id);resumen.total++;
 if(t.estado==="archivada"){resumen.archivadas++;continue;}
 if(t.estado==="completada"){resumen.completadas++;continue;}
 if(t.estado==="pendiente")resumen.pendientes++;else resumen.enCurso++;
 if(typeof t.vencimiento==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(t.vencimiento)&&t.vencimiento<fechaReferencia)resumen.vencidas++;
 if(t.prioridad==="urgente")resumen.urgentes++;
 if(!t.responsableId)resumen.sinResponsable++;
 }
 const activas=resumen.total-resumen.archivadas;
 return {...resumen,porcentaje:activas?100*resumen.completadas/activas:0};
}
