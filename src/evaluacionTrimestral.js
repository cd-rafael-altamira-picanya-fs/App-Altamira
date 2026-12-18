// Modelo local. La autorización y persistencia requieren integración segura.
export const criteriosEvaluacion=Object.freeze(["tecnica","tactica","esfuerzo","compromiso","companerismo"]);
export function prepararEvaluacion(datos={}){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const jugadorId=limpiar(datos.jugadorId,120), categoria=limpiar(datos.categoria,30), temporada=limpiar(datos.temporada,20), trimestre=Number(datos.trimestre);
 if(!jugadorId||!["Benjamín","Alevín","Juvenil","Valenta"].includes(categoria)||!/^\d{4}\/\d{2,4}$/.test(temporada)||![1,2,3].includes(trimestre)) throw new Error("Completa los datos de evaluación.");
 const valoraciones=Object.fromEntries(criteriosEvaluacion.map(c=>{
 const v=datos.valoraciones?.[c];
 if(typeof v!=="number"||!Number.isInteger(v)||v<1||v>5) throw new Error("Cada valoración debe estar entre 1 y 5.");
 return [c,v];
 }));
 return {jugadorId,categoria,temporada,trimestre,valoraciones,objetivos:limpiar(datos.objetivos,2000),observaciones:limpiar(datos.observaciones,2000)};
}
export function compararEvaluaciones(anterior,actual){
 if(anterior.jugadorId!==actual.jugadorId||anterior.categoria!==actual.categoria) throw new Error("Las evaluaciones deben corresponder al mismo jugador y categoría.");
 return Object.fromEntries(criteriosEvaluacion.map(c=>[c,actual.valoraciones[c]-anterior.valoraciones[c]]));
}
