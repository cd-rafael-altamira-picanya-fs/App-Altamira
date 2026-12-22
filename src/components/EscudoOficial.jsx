import React, { useState } from 'react';
import { resolverEscudoEquipo } from '../escudos-ffcv.js';

function urlSegura(valor) {
  if (typeof valor !== 'string') return null;
  try {
    const url = new URL(valor, window.location.origin);
    return url.protocol === 'https:' || url.origin === window.location.origin && url.protocol === 'http:' ? url.href : null;
  } catch { return null; }
}

export default function EscudoOficial({ equipo, codigoEquipo, escudoOficial, size = 44 }) {
  const [fallido, setFallido] = useState(null);
  const nombre = typeof equipo === 'string' ? equipo.trim() : '';
  const fuente = escudoOficial || resolverEscudoEquipo(nombre,codigoEquipo);
  const src = urlSegura(fuente);
  const iniciales = nombre.split(/\s+/).slice(0, 3).map(p => p[0]).join('').toUpperCase() || '—';
  const propio=fuente==='/escudo.png';
  const estilo = {width:size,height:size,flexShrink:0,borderRadius:propio?'50%':8,objectFit:'contain',...(propio?{clipPath:'circle(49.5% at 50% 50%)'}:{})};
  return src && fallido !== src
    ? <img className={propio?'altamira-escudo-circular':'altamira-escudo-rival'} src={src} alt={'Escudo de ' + (nombre || 'equipo')} width={size} height={size} style={estilo} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFallido(src)} />
    : <span role="img" aria-label={'Escudo no disponible: ' + nombre} title={nombre} style={{...estilo,display:'inline-grid',placeItems:'center',background:'#182d4a',color:'#d4af37',fontWeight:700,fontSize:size/3}}>{iniciales}</span>;
}
