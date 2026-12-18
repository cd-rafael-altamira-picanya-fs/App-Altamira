// Consolida resúmenes autorizados de la misma temporada y alcance.
// No realiza consultas, escrituras ni exportaciones de datos personales.
export function prepararInformeGestion({temporada,categoria="Club",deportivo={},economico={},tareas={},asistencia={}}={}){
 if(typeof temporada!=="string"||!/^\d{4}\/\d{2,4}$/.test(temporada)||!["Club","Benjamín","Alevín","Juvenil","Valenta"].includes(categoria))throw new Error("Temporada o categoría no válida.");
 const entero=v=>{if(v==null)return null;if(!Number.isSafeInteger(v)||v<0)throw new Error("Indicador no válido.");return v;};
 const porcentaje=(n,d)=>n===null||d===null||d===0?null:100*n/d;
 const jugados=entero(deportivo.jugados),ganados=entero(deportivo.ganados),total=entero(tareas.total),completadas=entero(tareas.completadas),archivadas=entero(tareas.archivadas),previstas=entero(asistencia.previstas),presentes=entero(asistencia.presentes),ingresos=entero(economico.ingresos),gastos=entero(economico.gastos);
 const activas=total===null||archivadas===null?null:total-archivadas;
 if((jugados!==null&&ganados!==null&&ganados>jugados)||(activas!==null&&(activas<0||(completadas!==null&&completadas>activas)))||(previstas!==null&&presentes!==null&&presentes>previstas))throw new Error("Indicadores inconsistentes.");
 return {temporada,categoria,visibilidad:"privada",deportivo:{jugados,ganados,porcentajeVictorias:porcentaje(ganados,jugados)},economico:{unidad:"centimos",ingresos,gastos,saldo:ingresos===null||gastos===null?null:ingresos-gastos},tareas:{total,completadas,archivadas,porcentaje:porcentaje(completadas,activas)},asistencia:{previstas,presentes,porcentaje:porcentaje(presentes,previstas)}};
}
