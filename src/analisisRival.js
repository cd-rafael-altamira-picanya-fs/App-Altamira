// Modelo local: no concede permisos ni escribe en Firebase.
export function prepararAnalisisRival(datos={}) {
 const limpiar=(valor,max)=>String(valor??"").trim().slice(0,max);
 const rival=limpiar(datos.rival,120);
 const categoria=limpiar(datos.categoria,30);
 if(!rival||!["Benjamín","Alevín","Juvenil","Valenta"].includes(categoria)) throw new Error("Indica rival y categoría válidos.");
 return {rival,categoria,partidoId:limpiar(datos.partidoId,120),sistema:limpiar(datos.sistema,100),fortalezas:limpiar(datos.fortalezas,2000),debilidades:limpiar(datos.debilidades,2000),ataque:limpiar(datos.ataque,2000),defensa:limpiar(datos.defensa,2000),balonParado:limpiar(datos.balonParado,2000),estrategia:limpiar(datos.estrategia,3000),observaciones:limpiar(datos.observaciones,2000)};
}
export function filtrarAnalisisRival(registros,{categoria,rival=""}={}) {
 const normalizar=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 return registros.filter(r=>r.categoria===categoria&&normalizar(r.rival).includes(normalizar(rival)));
}
