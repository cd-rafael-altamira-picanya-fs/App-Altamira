import React from 'react';

export default function AlineacionPista({ titulares = [], suplentes = [] }) {
  titulares=Array.isArray(titulares)?titulares.filter(p=>p&&typeof p==='object'):[];
  suplentes=Array.isArray(suplentes)?suplentes.filter(p=>p&&typeof p==='object'):[];
  const nombre = p => p.nombreCompleto || p.nombre || 'Nombre no disponible';
  const ficha = (p, i) => <li key={String(p.id??'jugador')+'-'+i} style={{padding:8,textAlign:'center',overflowWrap:'anywhere'}}><span style={{display:'inline-grid',placeItems:'center',width:36,height:36,borderRadius:'50%',background:'#d4af37',color:'#102039',fontWeight:700}}>{p.dorsal ?? '—'}</span><div>{nombre(p)}</div></li>;
  return <section aria-label="Alineación oficial" className="altamira-modulo-controles">
    <h3>Titulares en pista ({titulares.length})</h3>
    <p>Distribución ilustrativa, sin posiciones tácticas confirmadas.</p>
    <div style={{position:'relative',background:'#174d46',color:'#fff',border:'2px solid #fff',borderRadius:8,padding:12,minHeight:180}}>
      <div aria-hidden="true" style={{position:'absolute',top:'50%',left:0,right:0,borderTop:'1px solid #ffffff80'}}/>
      {titulares.length ? <ul style={{position:'relative',listStyle:'none',padding:0,display:'flex',flexWrap:'wrap',justifyContent:'center',gap:12}}>{titulares.map(ficha)}</ul> : <p>Titulares no disponibles en el acta.</p>}
    </div>
    <h3>Suplentes ({suplentes.length})</h3>
    {suplentes.length ? <ul style={{listStyle:'none',padding:0,display:'flex',flexWrap:'wrap',gap:8}}>{suplentes.map(ficha)}</ul> : <p>Suplentes no disponibles.</p>}
  </section>;
}
