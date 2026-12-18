// Modelo local de informe privado; requiere autorización en servidor antes de persistir.
export function prepararInformePospartido(datos={}){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const partidoId=limpiar(datos.partidoId,120),categoria=limpiar(datos.categoria,30);
 if(!partidoId||!["Benjamín","Alevín","Juvenil","Valenta"].includes(categoria)) throw new Error("Indica partido y categoría válidos.");
 const valoracion=datos.valoracion;
 if(!Number.isInteger(valoracion)||valoracion<1||valoracion>5) throw new Error("La valoración debe estar entre 1 y 5.");
 return {partidoId,categoria,valoracion,aciertos:limpiar(datos.aciertos,3000),errores:limpiar(datos.errores,3000),ataque:limpiar(datos.ataque,2000),defensa:limpiar(datos.defensa,2000),actitud:limpiar(datos.actitud,2000),objetivos:limpiar(datos.objetivos,3000),observaciones:limpiar(datos.observaciones,3000)};
}
export function filtrarInformesPospartido(informes,categoria,partidoId){
 return informes.filter(i=>i.categoria===categoria&&(!partidoId||i.partidoId===partidoId));
}
