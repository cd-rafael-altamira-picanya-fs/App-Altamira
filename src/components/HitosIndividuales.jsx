import React from 'react';

const tipos = {primerGol:['⚽','Primer gol'],debut:['👟','Debut oficial'],partidos:['🏟️','Partidos disputados'],goles:['⚽','Goles acumulados'],asistencia:['🤝','Compromiso'],superacion:['🌟','Superación personal']};
export default function HitosIndividuales({ jugadorId, hitos = [] }) {
  const lista = jugadorId != null && Array.isArray(hitos) ? hitos.filter(h=>h && h.jugadorId===jugadorId && h.validado===true && h.retirado!==true && Object.hasOwn(tipos,h.tipo)) : [];
  const vistos = new Set();
  const visibles = lista.filter(h=>{const clave=h.id || JSON.stringify([h.tipo,h.fecha,h.valor]);if(vistos.has(clave))return false;vistos.add(clave);return true;}).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
  return <section aria-label="Hitos individuales">
    <h3 style={{color:'#d4af37'}}>🏆 Mi trayectoria Altamira</h3>
    {!visibles.length ? <p>Todavía no hay hitos validados para este jugador.</p> : <ol style={{listStyle:'none',padding:0}}>
      {visibles.map((h,i)=><li key={h.id || i} style={{padding:12,marginBottom:8,border:'1px solid #d4af3760',borderRadius:10,background:'#142740',color:'#fff'}}>
        <strong style={{color:'#d4af37'}}>{tipos[h.tipo].join(' ')}</strong>
        {typeof h.valor==='number' && Number.isFinite(h.valor) && <div>{h.valor}</div>}
        {h.fecha && <time dateTime={h.fecha} style={{display:'block'}}>{h.fecha}</time>}
        {h.rival && <div>Rival: {h.rival}</div>}
      </li>)}
    </ol>}
    <small>Hitos vinculados al identificador del jugador. Solo se muestran registros validados y no retirados.</small>
  </section>;
}
