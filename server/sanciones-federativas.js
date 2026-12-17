// Registro administrativo manual; no interpreta actas ni impone sanciones.
const estados = Object.freeze({
  pendiente_verificacion:['pendiente_verificacion','vigente','revocada'],
  vigente:['vigente','cumplida','revocada'],
  cumplida:['cumplida','revocada'],
  revocada:['revocada']
});
const identidad=['jugador','categoria','temporada','referencia'];
export function validarCambioSancion(anterior, siguiente) {
  if (!siguiente || !Object.hasOwn(estados,siguiente.estado)) return 'estado_no_valido';
  if (!anterior) return siguiente.estado==='pendiente_verificacion'?'ok':'alta_pendiente';
  if (!Object.hasOwn(estados,anterior.estado)||!estados[anterior.estado].includes(siguiente.estado)) return 'transicion_sancion';
  if (anterior.estado!=='pendiente_verificacion' && (identidad.some(k=>anterior[k]!==siguiente[k]) || String(anterior.codActa||'')!==String(siguiente.codActa||''))) return 'identidad_sancion';
  return 'ok';
}
