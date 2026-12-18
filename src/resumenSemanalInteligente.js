// Resumen local privado. Recibir únicamente registros autorizados.
// No consulta Firebase, programa ejecuciones ni envía correos.
export function generarResumenSemanal({inicioMs,finMs,partidos=[],asistencia=[],tareas=[]}={}){
 if(!Number.isSafeInteger(inicioMs)||!Number.isSafeInteger(finMs)||finMs<=inicioMs||![partidos,asistencia,tareas].every(Array.isArray))throw new Error("Periodo o registros no válidos.");
 const periodo=t=>Number.isSafeInteger(t)&&t>=inicioMs&&t<finMs;
 const unicos=lista=>{const ids=new Set();return lista.filter(r=>{if(!r||typeof r.id!=="string"||!r.id||ids.has(r.id))throw new Error("Registro inválido o duplicado.");ids.add(r.id);return true;});};
 const juegos=unicos(partidos).filter(p=>periodo(p.fechaMs));
 const jugados=juegos.filter(p=>p.estado==="jugado");
 const pendientes=juegos.filter(p=>["pendiente","programado"].includes(p.estado)).sort((a,b)=>a.fechaMs-b.fechaMs).map(p=>({id:p.id,fechaMs:p.fechaMs,categoria:p.categoria}));
 const registros=unicos(asistencia).filter(a=>periodo(a.fechaMs)&&["presente","ausente","justificada"].includes(a.estado));
 const presentes=registros.filter(a=>a.estado==="presente").length;
 const justificadas=registros.filter(a=>a.estado==="justificada").length;
 const activas=unicos(tareas).filter(t=>["pendiente","en_progreso"].includes(t.estado));
 return {inicioMs,finMs,visibilidad:"privada",estado:"borrador",deportivo:{jugados:jugados.length,pendientes},asistencia:{registros:registros.length,presentes,justificadas,porcentaje:registros.length?100*presentes/registros.length:null},gestion:{pendientes:activas.length,atrasadas:activas.filter(t=>Number.isSafeInteger(t.limiteMs)&&t.limiteMs<finMs).length}};
}
