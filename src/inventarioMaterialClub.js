// Cálculo local. Las operaciones reales requieren autorización y transacciones en servidor.
export function prepararMaterial(datos={}){
 const nombre=String(datos.nombre??"").trim().slice(0,150);
 const minimo=datos.minimo??0;
 if(!nombre||!Number.isSafeInteger(minimo)||minimo<0)throw new Error("Material o mínimo no válido.");
 return {nombre,categoria:String(datos.categoria??"Club").trim().slice(0,40),minimo};
}
export function resumenInventario(material,movimientos){
 if(!material.id||!Number.isSafeInteger(material.minimo)||material.minimo<0||!Array.isArray(movimientos))throw new Error("Inventario no válido.");
 const vistos=new Set();let disponibles=0,prestados=0;
 for(const m of movimientos){
 if(m.materialId!==material.id||m.estado!=="confirmado")continue;
 if(!m.id||vistos.has(m.id)||!Number.isSafeInteger(m.cantidad)||m.cantidad<=0)throw new Error("Movimiento inválido o duplicado.");
 vistos.add(m.id);
 switch(m.tipo){
 case "entrada":disponibles+=m.cantidad;break;
 case "baja":disponibles-=m.cantidad;break;
 case "entrega":disponibles-=m.cantidad;prestados+=m.cantidad;break;
 case "devolucion":disponibles+=m.cantidad;prestados-=m.cantidad;break;
 default:throw new Error("Tipo de movimiento no válido.");
 }
 if(disponibles<0||prestados<0||!Number.isSafeInteger(disponibles)||!Number.isSafeInteger(prestados))throw new Error("Existencias inconsistentes.");
 }
 return {materialId:material.id,disponibles,prestados,reponer:disponibles<=material.minimo};
}
