// Cumpleaños Altamira: lógica pura, sin escrituras ni consultas externas.
import { nacimientoValido } from '../fecha-altamira.js';

export function fechaLocalAltamira(ahora = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(ahora);
  const valor = tipo => partes.find(p => p.type === tipo)?.value;
  return `${valor('year')}-${valor('month')}-${valor('day')}`;
}

export function normalizarNacimiento(valor) {
  if (typeof valor !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());
  if (!m || m[1] === '0000') return null;
  const [, y, mes, dia] = m;
  const fecha = new Date(`${y}-${mes}-${dia}T00:00:00Z`);
  if (!Number.isFinite(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== `${y}-${mes}-${dia}`) return null;
  return `${y}-${mes}-${dia}`;
}

export function esCumpleanosAltamira(nacimiento, ahora = new Date()) {
  const fecha = normalizarNacimiento(nacimiento);
  const hoy = fechaLocalAltamira(ahora);
  return Boolean(fecha && nacimientoValido(fecha, ahora) && fecha.slice(5) === hoy.slice(5));
}

export function claveFelicitacionAltamira(uid, ahora = new Date()) {
  return `altamira:cumpleanos:${encodeURIComponent(String(uid))}:${fechaLocalAltamira(ahora)}`;
}
