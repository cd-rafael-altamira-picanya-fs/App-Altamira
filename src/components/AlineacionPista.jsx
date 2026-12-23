import React from 'react';
import AvatarJugadorCompeticion from './AvatarJugadorCompeticion.jsx';

export default function AlineacionPista({ titulares = [], suplentes = [], contextoJugador }) {
  titulares=Array.isArray(titulares)?titulares.filter(p=>p&&typeof p==='object'):[];
  suplentes=Array.isArray(suplentes)?suplentes.filter(p=>p&&typeof p==='object'):[];
  const nombre = p => p.nombreCompleto || p.nombre || 'Nombre no disponible';
  const ficha = (p, i) => <li key={String(p.id??'jugador')+'-'+i} className="premium-pista-jugador">{typeof contextoJugador==='function'&&<AvatarJugadorCompeticion {...contextoJugador(p)} size={42}/>}<span className="premium-pista-dorsal">{p.dorsal ?? '—'}</span><strong>{nombre(p)}</strong></li>;
  return <section aria-label="Alineación oficial" className="premium-pista">
    <h3>Titulares ({titulares.length})</h3>
    <p>Distribución ilustrativa; las posiciones tácticas no están confirmadas.</p>
    <div className="premium-pista-campo">
      <div className="premium-pista-lineas" aria-hidden="true"><i/><b/><span/><em/></div>
      {titulares.length ? <ul className="premium-pista-titulares">{titulares.map(ficha)}</ul> : <p>Titulares no disponibles en el acta.</p>}
    </div>
    <h3>Suplentes ({suplentes.length})</h3>
    {suplentes.length ? <ul className="premium-pista-suplentes">{suplentes.map(ficha)}</ul> : <p>Suplentes no disponibles.</p>}
  </section>;
}
