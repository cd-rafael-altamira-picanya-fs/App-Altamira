// Resumen local de movimientos autorizados. Importes enteros en céntimos.
// No modifica contabilidad existente ni concede permisos de acceso.
export function resumenEconomicoClub(movimientos,{temporada="",categoria=""}={}){
 if(!Array.isArray(movimientos))throw new Error("Movimientos no válidos.");
 const vistos=new Set(),porCategoria=Object.create(null);
 let ingresos=0,gastos=0;
 for(const m of movimientos){
 if(m.estado!=="confirmado"||(temporada&&m.temporada!==temporada)||(categoria&&m.categoria!==categoria))continue;
 if(typeof m.id!=="string"||!m.id||vistos.has(m.id)||!["ingreso","gasto"].includes(m.tipo)||!Number.isSafeInteger(m.centimos)||m.centimos<=0)throw new Error("Movimiento inválido o duplicado.");
 vistos.add(m.id);
 const clave=String(m.categoria||"Club");
 const r=porCategoria[clave]??={ingresos:0,gastos:0,saldo:0};
 if(m.tipo==="ingreso"){ingresos+=m.centimos;r.ingresos+=m.centimos;}else{gastos+=m.centimos;r.gastos+=m.centimos;}
 if(!Number.isSafeInteger(ingresos)||!Number.isSafeInteger(gastos))throw new Error("Importe acumulado fuera de rango.");
 r.saldo=r.ingresos-r.gastos;
 }
 return {moneda:"EUR",unidad:"centimos",ingresos,gastos,saldo:ingresos-gastos,porCategoria,totalMovimientos:vistos.size};
}
