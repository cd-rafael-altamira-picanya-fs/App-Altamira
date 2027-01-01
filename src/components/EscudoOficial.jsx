import { ESCUDO_CLUB } from '../escudo-club.js';
import React, { useState } from 'react';
import { candidatosEscudoEquipo } from '../escudos-ffcv.js';

function ImagenEscudo({ fuentes, nombre, size, iniciales }) {
  const [indice,setIndice]=useState(0);
  const origen=fuentes[indice];
  const propio=origen==='/escudo.png'||origen===ESCUDO_CLUB;
  const src=propio?ESCUDO_CLUB:origen;
  const estilo={width:size,height:size,flexShrink:0,objectFit:'contain',borderRadius:'50%',clipPath:'circle(49.5% at 50% 50%)'};
  const estiloImagen=!propio?{...estilo,backgroundColor:'#ffffff',padding:Math.max(2,Math.round(size*0.12)),boxSizing:'border-box'}:estilo;
  return src
    ? <img className={propio?'altamira-escudo-circular':'altamira-escudo-rival'} src={src} alt={'Escudo de '+(nombre||'equipo')} width={size} height={size} style={estiloImagen} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setIndice(actual=>actual+1)}/>
    : <span className="altamira-escudo-pendiente" role="img" aria-label={'Escudo no disponible: '+(nombre||'equipo')} title={nombre} style={{...estilo,display:'inline-grid',placeItems:'center',fontWeight:750,fontSize:size/3}}>{iniciales}</span>;
}
export default function EscudoOficial({ equipo, codigoEquipo, escudoOficial, size=44 }) {
  const nombre=typeof equipo==='string'?equipo.trim():'';
  const fuentes=candidatosEscudoEquipo(nombre,codigoEquipo,escudoOficial);
  const iniciales=nombre.split(/\s+/).filter(Boolean).slice(0,3).map(p=>p[0]).join('').toUpperCase()||'—';
  return <ImagenEscudo key={JSON.stringify([nombre,codigoEquipo,fuentes])} fuentes={fuentes} nombre={nombre} size={size} iniciales={iniciales}/>;
}
