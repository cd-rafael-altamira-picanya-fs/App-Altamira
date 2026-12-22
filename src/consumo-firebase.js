// Referencias de Firestore Standard: https://firebase.google.com/docs/firestore/quotas
// Calculadora local; no mide, limita ni factura operaciones.
export const LIMITES_FIRESTORE=Object.freeze([
  ['lecturas','Lecturas de documentos',50000,'día',true],
  ['escrituras','Escrituras de documentos',20000,'día',true],
  ['eliminaciones','Eliminaciones de documentos',20000,'día',true],
  ['almacenamiento','Datos almacenados (GiB)',1,'total',false],
  ['transferencia','Transferencia saliente (GiB)',10,'mes',false]
].map(Object.freeze));
export function calcularConsumoFirestore(raw,limite,entero=true){
  if(typeof raw!=='string'||!/^\d+(?:[.,]\d+)?$/.test(raw.trim())||!Number.isFinite(limite)||limite<=0)return null;
  const n=Number(raw.trim().replace(',','.'));
  if(!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER||(entero&&!Number.isSafeInteger(n)))return null;
  const porcentaje=n/limite*100;
  return {porcentaje,restante:Math.max(0,limite-n),estado:porcentaje>=100?'limite':porcentaje>=80?'alto':porcentaje>=60?'aviso':'normal'};
}
