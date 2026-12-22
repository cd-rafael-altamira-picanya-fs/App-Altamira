import React from 'react';

const tipos = {
  gol: ['⚽', 'Gol'],
  amarilla: ['🟨', 'Tarjeta amarilla'],
  roja: ['🟥', 'Tarjeta roja'],
  dobleAmarilla: ['🟨🟥', 'Segunda amarilla'],
  autogol: ['⚽', 'Gol en propia puerta']
};
function minuto(e) {
  const m = String(e.minuto ?? '').trim().match(/^(\d+)(?:\s*\+\s*(\d+))?['’]?$/);
  return m ? Number(m[1]) + Number(m[2] || 0) : Infinity;
}
export default function CronologiaOficial({ eventos = [] }) {
  const ordenados = (Array.isArray(eventos) ? eventos : []).map((e,i)=>({e,i})).filter(({e})=>e && typeof e === 'object').sort((a,b)=>minuto(a.e)-minuto(b.e)||a.i-b.i);
  return <section aria-label="Cronología del acta" className="altamira-modulo-controles">
    <h3>Cronología de goles y tarjetas</h3>
    {!ordenados.length ? <p>No hay incidencias disponibles en el acta.</p> :
    <ol style={{listStyle:'none',padding:0,margin:0}}>
      {ordenados.map(({e,i})=>{
        const [icono, etiqueta] = Object.hasOwn(tipos,e.tipo) ? tipos[e.tipo] : ['•','Incidencia'];
        return <li key={i} style={{display:'flex',gap:12,alignItems:'center',padding:'12px 4px',borderBottom:'1px solid #ffffff25'}}>
          <strong style={{minWidth:44,color:'#d4af37'}}>{e.minuto != null && e.minuto !== '' ? String(e.minuto) + (String(e.minuto).endsWith("'") ? '' : "'") : '—'}</strong>
          <span aria-hidden="true">{icono}</span>
          <div><strong>{etiqueta}</strong><div>{e.jugador || 'Jugador no indicado'}</div>{e.equipo && <small>{e.equipo}</small>}</div>
          {e.marcador != null && e.marcador !== '' && <strong style={{marginLeft:'auto'}}>{e.marcador}</strong>}
        </li>;
      })}
    </ol>}
    <small>Datos según las incidencias facilitadas por el acta. Los minutos desconocidos se muestran al final.</small>
  </section>;
}
