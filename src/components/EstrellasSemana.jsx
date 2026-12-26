import React from 'react';
import {reconocimientosSemana} from '../reconocimientos-semanales.js';
import MedallaCertificable from './MedallaCertificable.jsx';
export default function EstrellasSemana({premios=[],catalogo=[]}){
  const semana=reconocimientosSemana(premios);
  return <section aria-label="Estrellas de la semana" style={{border:'1px solid #d4af37',borderRadius:14,padding:12,margin:'12px 0',background:'#102747',color:'#fff'}}>
    <h3 style={{color:'#f4d36a',marginTop:0}}>⭐ Estrellas de la semana</h3>
    <p>Celebramos el esfuerzo y los logros de todos nuestros jugadores.</p>
    {!semana.length?<small>Todavía no hay reconocimientos registrados esta semana.</small>:<div style={{display:'grid',gap:8}}>{semana.map((p,i)=>{
      const info=catalogo.find(m=>m.id===p.medallaId);
      return <div key={p.id||i} style={{display:'flex',alignItems:'center',gap:10,borderTop:'1px solid #64748b',paddingTop:8}}>
        <MedallaCertificable premio={p} info={info} style={{fontSize:28,border:'1px solid #d4af37',borderRadius:10,padding:8}}/>
        <div><strong>{p.jugadorNombre||p.nombre||'Jugador/a'}</strong><div>{info?.nombre||'Reconocimiento'}</div><small>{p.categoria}</small></div>
      </div>;
    })}</div>}
  </section>;
}
