// Evaluación local de métricas suministradas por fuentes autorizadas.
// No consulta servicios, modifica datos, contrata planes ni ejecuta despliegues.
export function supervisarAplicacion({ahora,servicios=[],cuotas=[],maxHorasSincronizacion=168,umbral=80}={}){
 if(!Number.isSafeInteger(ahora)||ahora<0||!Number.isFinite(maxHorasSincronizacion)||maxHorasSincronizacion<=0||!Number.isFinite(umbral)||umbral<=0||umbral>100||!Array.isArray(servicios)||!Array.isArray(cuotas))throw new Error("Configuración de supervisión no válida.");
 const alertas=[];
 const agregar=(servicio,tipo,prioridad)=>alertas.push({servicio,tipo,prioridad,visibilidad:"privada",estado:"pendiente_revision"});
 for(const s of servicios){
 if(!s||typeof s.id!=="string"||!s.id)continue;
 if(s.estado==="error")agregar(s.id,"error_servicio","alta");
 if(s.requiereSincronizacion===true){
 if(!Number.isSafeInteger(s.ultimaSincronizacionMs)||s.ultimaSincronizacionMs<0||s.ultimaSincronizacionMs>ahora)agregar(s.id,"sincronizacion_sin_verificar","media");
 else if(ahora-s.ultimaSincronizacionMs>maxHorasSincronizacion*3600000)agregar(s.id,"sincronizacion_desactualizada","media");
 }
 }
 for(const c of cuotas){
 if(!c||typeof c.id!=="string"||!c.id)continue;
 if(!Number.isFinite(c.consumo)||c.consumo<0||!Number.isFinite(c.limite)||c.limite<=0){agregar(c.id,"cuota_sin_verificar","media");continue;}
 const porcentaje=100*c.consumo/c.limite;
 if(porcentaje>=umbral)agregar(c.id,porcentaje>=100?"limite_alcanzado":"limite_proximo",porcentaje>=100?"alta":"media");
 }
 return [...new Map(alertas.map(a=>[JSON.stringify([a.servicio,a.tipo]),a])).values()].sort((a,b)=>Number(b.prioridad==="alta")-Number(a.prioridad==="alta"));
}
