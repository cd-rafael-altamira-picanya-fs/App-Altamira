// Pizarra local: sin almacenamiento, datos personales ni llamadas a Firebase.
export const SISTEMAS_PIZARRA = Object.freeze({'2-2':[[50,89],[28,65],[72,65],[28,30],[72,30]],'3-1':[[50,89],[20,55],[50,68],[80,55],[50,22]],'4-0':[[50,89],[15,45],[38,55],[62,55],[85,45]],'1-2-1':[[50,89],[50,70],[22,45],[78,45],[50,20]]});
export function crearPizarra(sistema='3-1'){
  if(!Object.hasOwn(SISTEMAS_PIZARRA,sistema))sistema='3-1';
  return {sistema,posiciones:SISTEMAS_PIZARRA[sistema].map(p=>[...p]),balon:[50,50]};
}
export function moverFicha(pizarra,seleccion,x,y){
  if(!Number.isInteger(seleccion)||seleccion<0||seleccion>5||!Number.isFinite(x)||!Number.isFinite(y))return pizarra;
  const punto=[Math.max(11,Math.min(89,x)),Math.max(6,Math.min(94,y))];
  const previo=seleccion===5?pizarra.balon:pizarra.posiciones[seleccion];
  if(previo[0]===punto[0]&&previo[1]===punto[1])return pizarra;
  return seleccion===5?{...pizarra,balon:punto}:{...pizarra,posiciones:pizarra.posiciones.map((p,i)=>i===seleccion?punto:p)};
}
export function registrarCambioPizarra(estado,siguiente){
  if(siguiente===estado.actual)return estado;
  return {actual:siguiente,anteriores:[...estado.anteriores,estado.actual].slice(-30),posteriores:[]};
}
export function deshacerPizarra(estado){
  if(!estado.anteriores.length)return estado;
  return {actual:estado.anteriores.at(-1),anteriores:estado.anteriores.slice(0,-1),posteriores:[estado.actual,...estado.posteriores]};
}
export function rehacerPizarra(estado){
  if(!estado.posteriores.length)return estado;
  return {actual:estado.posteriores[0],anteriores:[...estado.anteriores,estado.actual].slice(-30),posteriores:estado.posteriores.slice(1)};
}
