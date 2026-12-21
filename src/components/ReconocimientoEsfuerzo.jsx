import React from 'react';

const valores = { esfuerzo:'Esfuerzo y superación', compromiso:'Compromiso', companerismo:'Compañerismo', constancia:'Constancia', respeto:'Respeto y juego limpio' };
export default function ReconocimientoEsfuerzo({ reconocimientos = [] }) {
  const lista = Array.isArray(reconocimientos) ? reconocimientos.filter(r=>r && r.validado===true && r.retirado!==true && Object.hasOwn(valores,r.tipo)) : [];
  return <section aria-label="Reconocimientos al esfuerzo">
    <h3 style={{color:'#d4af37'}}>🏅 El esfuerzo también cuenta</h3>
    <p>Celebramos la superación personal, el compromiso y los valores del equipo, más allá del marcador.</p>
    {!lista.length ? <p>Todavía no hay reconocimientos validados.</p> : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}>
      {lista.map((r,i)=><article key={r.id || i} style={{padding:14,border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}>
        <span aria-hidden="true" style={{fontSize:28}}>🏅</span>
        <h4 style={{color:'#d4af37',margin:'8px 0'}}>{valores[r.tipo]}</h4>
        <strong>{r.nombreJugador || 'Jugador'}</strong>
        {r.motivoPublico && <p>{r.motivoPublico}</p>}
        {r.fechaVisible && <small>{r.fechaVisible}</small>}
      </article>)}
    </div>}
    <small>Solo se muestran reconocimientos validados y no retirados. No se penalizan las ausencias ni se publican motivos privados.</small>
  </section>;
}
