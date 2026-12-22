export function categoriaConvocatoria(valor) {
  const raw=String(valor||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const femenino=/♀|\b(femenino|femenina|fem)\b/.test(raw);
  const masculino=/♂|\b(masculino|masculina|masc)\b/.test(raw);
  if(femenino&&masculino)return '';
  let base=raw.replace(/[♂♀]/g,'').replace(/\b(masculino|masculina|femenino|femenina|masc|fem)\b/g,'').replace(/\s+/g,' ').trim();
  if(base==='valenta')base='promocion valenta';
  if(!base)return '';
  return base+'|'+(femenino||(!masculino&&['promocion valenta','copa valenta'].includes(base))?'f':'m');
}
export function convocatoriaCompatible(partido,jugador) {
  const categoria=categoriaConvocatoria(partido?.categoria);
  const categoriaJugador=categoriaConvocatoria(jugador?.categoria);
  const compatible=categoria===categoriaJugador||(categoria==='copa valenta|f'&&categoriaJugador==='promocion valenta|f');
  return Boolean(categoria&&compatible&&!/entrenador|directiva|reserva/i.test(String(jugador?.rol||'')));
}
