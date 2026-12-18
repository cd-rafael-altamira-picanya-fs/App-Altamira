// Modelo local; persistencia y permisos pendientes de integración.
export function prepararPlanTemporada(datos={}){
 const limpiar=(v,max)=>String(v??"").trim().slice(0,max);
 const categoria=limpiar(datos.categoria,30),temporada=limpiar(datos.temporada,20);
 if(!["Benjamín","Alevín","Juvenil","Valenta"].includes(categoria)||!/^\d{4}\/\d{2,4}$/.test(temporada))throw new Error("Indica categoría y temporada válidas.");
 const fechaValida=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const ciclos=(datos.ciclos??[]).map(c=>{
 if(!fechaValida(c.inicio)||!fechaValida(c.fin)||c.inicio>c.fin)throw new Error("Fechas del ciclo no válidas.");
 const nombre=limpiar(c.nombre,120);
 if(!nombre)throw new Error("Indica el nombre del ciclo.");
 const estado=c.estado??"pendiente";
 if(!["pendiente","en curso","completado"].includes(estado))throw new Error("Estado no válido.");
 return {nombre,inicio:c.inicio,fin:c.fin,estado,objetivos:limpiar(c.objetivos,2000),tecnica:limpiar(c.tecnica,2000),tactica:limpiar(c.tactica,2000),preparacionFisica:limpiar(c.preparacionFisica,2000)};
 }).sort((a,b)=>a.inicio.localeCompare(b.inicio));
 return {categoria,temporada,objetivos:limpiar(datos.objetivos,3000),ciclos};
}
export function progresoTemporada(plan){
 const total=plan.ciclos.length,completados=plan.ciclos.filter(c=>c.estado==="completado").length;
 return {total,completados,porcentaje:total?100*completados/total:0};
}
