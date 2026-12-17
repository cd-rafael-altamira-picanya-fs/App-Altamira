// Los eventos internos no modifican las competiciones federativas.
const transiciones=Object.freeze({
  planificado:['planificado','aplazado','cancelado','finalizado'],
  aplazado:['aplazado','planificado','cancelado','finalizado'],
  cancelado:[],
  finalizado:[]
});
export function estadosEventoDisponibles(estado){
  return Object.hasOwn(transiciones,estado)?[...transiciones[estado]]:[];
}
export function validarCambioEvento(anterior,nuevo,hoy){
  if(!anterior||!nuevo)return 'invalido';
  if(!estadosEventoDisponibles(anterior.estado).includes(nuevo.estado))return 'transicion_no_permitida';
  if(nuevo.estado==='finalizado'&&nuevo.fecha>hoy)return 'fecha_futura';
  return 'ok';
}
