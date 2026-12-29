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
  if (!fecha || !nacimientoValido(fecha, ahora)) return false;
  if (fecha.slice(5) === hoy.slice(5)) return true;
  const year = Number(hoy.slice(0, 4));
  const bisiesto = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return fecha.slice(5) === '02-29' && hoy.slice(5) === '02-28' && !bisiesto;
}

export function claveFelicitacionAltamira(uid, ahora = new Date()) {
  return `altamira:cumpleanos:${encodeURIComponent(String(uid))}:${fechaLocalAltamira(ahora)}`;
}

export function plazoAgradecimientoCumpleanos(dia,ahora=new Date()){
 if(normalizarNacimiento(dia)!==dia||typeof dia!=='string')return false;
 const hoy=fechaLocalAltamira(ahora);
 const anterior=new Date(hoy+'T00:00:00Z');anterior.setUTCDate(anterior.getUTCDate()-1);
 return dia===hoy||dia===anterior.toISOString().slice(0,10);
}

export function edadEnCumpleanos(nacimiento,ahora=new Date()){
 if(!esCumpleanosAltamira(nacimiento,ahora))return null;
 return Number(fechaLocalAltamira(ahora).slice(0,4))-Number(normalizarNacimiento(nacimiento).slice(0,4));
}

// Proyección de fechas públicas mes-día sobre un calendario concreto.
export function cumpleanosDelMes(lista,ano,mes){
 if(!Number.isInteger(ano)||ano<1||ano>9999||!Number.isInteger(mes)||mes<1||mes>12||!Array.isArray(lista))return [];
 const bisiesto=ano%4===0&&(ano%100!==0||ano%400===0);
 const maximo=[31,29,31,30,31,30,31,31,30,31,30,31][mes-1];
 return lista.flatMap(p=>{
  const m=/^(\d{2})-(\d{2})$/.exec(p?.mesDia||'');
  if(!m||Number(m[1])!==mes||Number(m[2])<1||Number(m[2])>maximo)return [];
  return [{...p,dia:mes===2&&Number(m[2])===29&&!bisiesto?28:Number(m[2])}];
 }).sort((a,b)=>a.dia-b.dia||String(a.nombre||'').localeCompare(String(b.nombre||''),'es'));
}
