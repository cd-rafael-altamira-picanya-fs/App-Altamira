/** Valida la identidad y extensión de la clasificación sin estimar resultados. */
export function totalEquiposClasificacionFfcv(valor){
 if(valor===undefined||valor===null||valor==='')return null;
 if(!/^\d+$/.test(String(valor).trim())||!Number.isSafeInteger(Number(valor))||Number(valor)<1)throw Error('Total oficial de equipos no válido.');
 return Number(valor);
}
export function validarClasificacionRecibidaFfcv(d,esperado,previa=[]){
 const {grupo,competicion,equipo,jornada}=esperado;
 if(!d?.ok||String(d.grupo)!==String(grupo)||String(d.competicion)!==String(competicion)||Number(d.jornada)!==Number(jornada))throw Error(d?.error||'Clasificación de otra competición, grupo o jornada.');
 const filas=d.clasificacion;
 if(!Array.isArray(filas)||!filas.length)throw Error('Clasificación oficial vacía.');
 const total=totalEquiposClasificacionFfcv(d.totalEquiposOficial);
 if(total!==null&&filas.length!==total)throw Error('Clasificación oficial incompleta: '+filas.length+'/'+total+' equipos.');
 const equipos=new Set(),posiciones=new Set();
 for(const f of filas){
  const codigo=String(f?.codigoEquipo||'').trim();
  if(!codigo||!String(f?.equipo||'').trim()||f.fuente!=='FFCV oficial'||String(f.grupoCodigo)!==String(grupo)||String(f.competicionCodigo)!==String(competicion)||Number(f.jornadaOficial)!==Number(jornada))throw Error('Fila de clasificación no validada.');
  if(equipos.has(codigo)||!Number.isInteger(f.posicion)||f.posicion<1||posiciones.has(f.posicion))throw Error('Identidad o posición duplicada/no válida.');
  for(const k of ['pts','pj','pg','pe','pp','gf','gc','dg'])if(!Number.isSafeInteger(f[k])||(!['pts','dg'].includes(k)&&f[k]<0))throw Error('Dato de clasificación ausente o no válido: '+k);
  if(f.puntosSancionPublicado===true&&!Number.isSafeInteger(f.puntosSancion))throw Error('Puntos de sanción publicados no válidos.');
  if(f.puntosSancionPublicado===false&&f.puntosSancion!==null)throw Error('Puntos de sanción sin confirmar.');
  equipos.add(codigo);posiciones.add(f.posicion);
 }
 if(!equipos.has(String(equipo)))throw Error('El Altamira no figura en esta clasificación oficial.');
 for(let pos=1;pos<=filas.length;pos++)if(!posiciones.has(pos))throw Error('Faltan posiciones en la clasificación.');
 const anterior=Array.isArray(previa)?previa.filter(f=>f?.fuente==='FFCV oficial'&&String(f.grupoCodigo)===String(grupo)&&String(f.competicionCodigo)===String(competicion)): [];
 if(anterior.some(f=>Number(f.jornadaOficial)>Number(jornada)))throw Error('La clasificación recibida es anterior a la conservada.');
 if(total===null&&anterior.some(f=>f.codigoEquipo&&!equipos.has(String(f.codigoEquipo))))throw Error('Faltan equipos de la clasificación anterior; no hay un total oficial que confirme el cambio.');
 return [...filas].sort((a,b)=>a.posicion-b.posicion);
}

/** Los puntos de sanción se transcriben con su signo original; no se recalculan. */
export function interpretarPuntosSancionFfcv(valor){
 const t=typeof valor==='number'||typeof valor==='string'?String(valor).trim():'';
 if(!/^[+-]?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))return {puntosSancion:null,puntosSancionPublicado:false};
 return {puntosSancion:Number(t)||0,puntosSancionPublicado:true};
}
export function mostrarPuntosSancionFfcv(fila){
 if(fila?.fuente!=='FFCV oficial')return '—';
 if(fila.puntosSancionPublicado===true&&Number.isSafeInteger(fila.puntosSancion))return String(fila.puntosSancion);
 // Las versiones previas registraban cero también cuando el dato no constaba.
 // Un valor no nulo distinto de cero sí procedía de un campo explícito.
 if(fila.puntosSancionPublicado===undefined&&Number.isSafeInteger(fila.puntosSancion)&&fila.puntosSancion!==0)return String(fila.puntosSancion);
 return '—';
}

/** Conservar la diferencia publicada, o derivarla únicamente de GF y GC conocidos. */
export function interpretarDiferenciaGolesFfcv(fila,gf,gc){
 for(const valor of [fila?.diferencia_goles,fila?.diferencia,fila?.dg]){
  const t=typeof valor==='number'||typeof valor==='string'?String(valor).trim():'';
  if(/^[+-]?\d+$/.test(t)&&Number.isSafeInteger(Number(t)))return {dg:Number(t)||0,dgPublicado:true};
 }
 return {dg:Number.isSafeInteger(gf)&&Number.isSafeInteger(gc)?gf-gc:null,dgPublicado:false};
}
/** La racha mantiene el orden de la fuente y no se reconstruye desde el calendario. */
export function interpretarRachaClasificacionFfcv(valor){
 if(typeof valor==='string'){
  const t=valor.trim();
  if(!t||/^(?:-|—|null|undefined|n\/d|no consta)$/i.test(t))return '';
  if(t.startsWith('[')){try{return interpretarRachaClasificacionFfcv(JSON.parse(t));}catch{return '';}}
  // No presentar HTML ni contenido ajeno a resultados.
  return /^[\p{L}\s,;|/·+\-—]+$/u.test(t)&&t.length<=150?t.replace(/\s+/g,' '):'';
 }
 if(!Array.isArray(valor)||!valor.length)return '';
 const tokens=valor.map(v=>{
  const raw=typeof v==='string'?v:(v&&typeof v==='object'?v.resultado??v.resultado_texto:'');
  const t=typeof raw==='string'?raw.trim():'';
  return /^(?:G|E|P|V|D|W|L|ganado|ganada|victoria|empate|empatado|empatada|perdido|perdida|derrota|win|draw|loss)$/i.test(t)?t:'—';
 });
 return tokens.some(t=>t!=='—')?tokens.join(' '):'';
}
export function diferenciaParaTablaFfcv(fila){
 if(Number.isSafeInteger(fila?.dg))return fila.dg;
 return Number.isSafeInteger(fila?.gf)&&Number.isSafeInteger(fila?.gc)?fila.gf-fila.gc:null;
}
export function incidenciasEstadisticasClasificacionFfcv(fila){
 const incidencias=[];
 if(['pj','pg','pe','pp'].every(k=>Number.isSafeInteger(fila?.[k]))&&fila.pj!==fila.pg+fila.pe+fila.pp)incidencias.push('PJ no coincide con PG + PE + PP');
 if(fila?.dgPublicado===true&&Number.isSafeInteger(fila.dg)&&Number.isSafeInteger(fila.gf)&&Number.isSafeInteger(fila.gc)&&fila.dg!==fila.gf-fila.gc)incidencias.push('DG publicada no coincide con GF − GC');
 return incidencias;
}
