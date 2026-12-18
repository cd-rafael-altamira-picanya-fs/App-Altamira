// Cronómetro provisional. Usar marcas temporales fiables del servidor al sincronizar.
export function crearCronometro(duracionSegundos){
 if(!Number.isSafeInteger(duracionSegundos)||duracionSegundos<=0||duracionSegundos>86400)throw new Error("Duración no válida.");
 return {duracionMs:duracionSegundos*1000,acumuladoMs:0,inicioMs:null,finalizado:false};
}
export function tiempoCronometro(c,ahora){
 if(!Number.isSafeInteger(ahora)||ahora<0||(c.inicioMs!==null&&ahora<c.inicioMs))throw new Error("Marca temporal no válida.");
 const transcurrido=Math.min(c.duracionMs,c.acumuladoMs+(c.inicioMs===null?0:ahora-c.inicioMs));
 return {transcurridoMs:transcurrido,restanteMs:c.duracionMs-transcurrido,agotado:transcurrido>=c.duracionMs};
}
export function iniciarCronometro(c,ahora){
 const t=tiempoCronometro(c,ahora);
 if(c.finalizado||t.agotado||c.inicioMs!==null)return c;
 return {...c,inicioMs:ahora};
}
export function pausarCronometro(c,ahora){
 return {...c,acumuladoMs:tiempoCronometro(c,ahora).transcurridoMs,inicioMs:null};
}
export function finalizarCronometro(c,ahora){
 return {...pausarCronometro(c,ahora),finalizado:true};
}
