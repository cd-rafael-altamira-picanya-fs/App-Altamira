// Tiempo efectivo de partido en segundos, ascendente y sin descansos.
// Los intervalos son manuales; no se deducen minutos de las actas.
export function calcularMinutos(intervalos,duracionSegundos){
 if(!Array.isArray(intervalos)||!Number.isSafeInteger(duracionSegundos)||duracionSegundos<=0) throw new Error("Duración o intervalos no válidos.");
 const ordenados=intervalos.map(i=>({...i})).sort((a,b)=>a.entrada-b.entrada);
 let total=0,ultimo=0;
 for(const {entrada,salida} of ordenados){
 if(!Number.isSafeInteger(entrada)||!Number.isSafeInteger(salida)||entrada<ultimo||salida<=entrada||salida>duracionSegundos) throw new Error("Intervalo inválido o solapado.");
 total+=salida-entrada;ultimo=salida;
 }
 return {segundos:total,minutos:total/60,porcentaje:100*total/duracionSegundos};
}
export function resumirParticipacion(partidos){
 const resumen=new Map(), vistos=new Set();
 for(const p of partidos){
 if(!p.partidoId||!p.jugadorId) throw new Error("Falta identificar partido o jugador.");
 const clave=JSON.stringify([p.partidoId,p.jugadorId]);
 if(vistos.has(clave)) throw new Error("Registro duplicado.");
 vistos.add(clave);
 const tiempo=calcularMinutos(p.intervalos,p.duracionSegundos);
 const r=resumen.get(p.jugadorId)||{jugadorId:p.jugadorId,partidosRegistrados:0,partidosJugados:0,segundos:0};
 r.partidosRegistrados++;if(tiempo.segundos>0)r.partidosJugados++;r.segundos+=tiempo.segundos;resumen.set(p.jugadorId,r);
 }
 return [...resumen.values()].map(r=>({...r,minutos:r.segundos/60}));
}
