// Validación de minutos planificados; los registros históricos sin desglose siguen siendo válidos.
export const camposMinutosEntrenamiento = Object.freeze(['minutosTotal','minutosCalentamiento','minutosPrincipal','minutosVueltaCalma']);
export function validarDuracionEntrenamiento(datos) {
  const valores=camposMinutosEntrenamiento.map(k=>datos?.[k]);
  const vacio=v=>v===undefined||v===null||v==='';
  if (valores.every(vacio)) return 'ok';
  if (valores.some(vacio)) return 'desglose_incompleto';
  if (valores.some(v=>!/^\d{1,3}$/.test(String(v))||Number(v)>240)) return 'minutos_invalidos';
  const [total,calentamiento,principal,vuelta]=valores.map(Number);
  if (total<=0||principal<=0) return 'minutos_invalidos';
  return total===calentamiento+principal+vuelta?'ok':'suma_incorrecta';
}
