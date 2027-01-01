import React from 'react';

// Las fechas de concesión son distintas de las fechas deportivas.
function fechaLegible(valor) {
  const s=String(valor||'').trim();
  const iso=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
  if(iso)return iso[3]+'/'+iso[2]+'/'+iso[1];
  return /^\d{2}\/\d{2}\/\d{4}$/.test(s)?s:'Fecha no disponible';
}
const tipos = {primerGol:['⚽','Primer gol'],debut:['🎉','Debut con el equipo'],primerPartido:['🏟️','Primer partido'],partidos:['🏟️','Partidos disputados'],goles:['⚽','Goles acumulados'],asistencia:['🤝','Compromiso'],superacion:['🌟','Superación personal']};
const etiquetasFecha = {
  primerPartido:'Primer partido acreditado el ',
  debut:'Debut acreditado el ',
  primerGol:'Primer gol acreditado el '
};
export default function HitosIndividuales({ jugadorId, hitos = [] }) {
  const lista = jugadorId != null && Array.isArray(hitos) ? hitos.filter(h=>h && h.jugadorId===jugadorId && h.validado===true && h.retirado!==true && (Object.hasOwn(tipos,h.tipo) || (h.tipo==='deportivo' && h.nombre))) : [];
  const vistos = new Set();
  const visibles = lista.filter(h=>{const clave=h.id || JSON.stringify([h.tipo,h.fecha,h.valor]);if(vistos.has(clave))return false;vistos.add(clave);return true;}).sort((a,b)=>String(b.fechaLogro||b.fecha||'').localeCompare(String(a.fechaLogro||a.fecha||'')));
  return <section aria-label="Hitos individuales">
    <h3 style={{color:'#d4af37'}}>🏆 Mi trayectoria Altamira</h3>
    {!visibles.length ? <p>Todavía no hay hitos validados para este jugador.</p> : <ol style={{listStyle:'none',padding:0}}>
      {visibles.map((h,i)=><li key={h.id || i} style={{padding:12,marginBottom:8,border:'1px solid #d4af3760',borderRadius:10,background:'#142740',color:'#fff'}}>
        <strong style={{color:'#d4af37'}}>{h.tipo==='deportivo'?[h.icono,h.nombre].join(' '):tipos[h.tipo].join(' ')}</strong>
        {typeof h.valor==='number' && Number.isFinite(h.valor) && <div>{h.valor}</div>}
        {h.fechaLogro ? <div>{etiquetasFecha[h.tipo]||'Partido del '}<time dateTime={h.fechaLogro}>{fechaLegible(h.fechaLogro)}</time></div>
          : h.temporada && <div>Temporada {h.temporada}</div>}
        {h.fecha && <div>{h.fechaEsConcesion?'Concedido el ':''}<time dateTime={h.fecha} style={{display:'inline'}}>{fechaLegible(h.fecha)}</time></div>}
        {h.rival && <div>Contra {h.rival}</div>}
      </li>)}
    </ol>}
    <small>Hitos vinculados al identificador del jugador. Solo se muestran registros validados y no retirados.</small>
  </section>;
}
