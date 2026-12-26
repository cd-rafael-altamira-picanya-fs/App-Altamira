import React from 'react';
import {recordsPersonales} from '../records-personales.js';
export default function RecordsPersonales({temporadas=[]}){
  const records=recordsPersonales(temporadas);
  return <section aria-label="Récords personales" style={{background:'#102747',color:'#fff',border:'1px solid #d4af37',borderRadius:14,padding:12,margin:'12px 0'}}>
    <h3 style={{color:'#f4d36a',margin:'0 0 8px'}}>🏆 Mis récords personales</h3>
    <small>Mejores cifras entre las temporadas con estadísticas disponibles.</small>
    {records.length?records.map(r=><div key={r.campo} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0',borderTop:'1px solid #64748b'}}>
      <span aria-hidden="true">{r.icono}</span><div style={{flex:1}}><strong>{r.titulo}</strong><div style={{fontSize:12}}>{r.temporadas.join(' · ')}</div></div><strong style={{color:'#f4d36a',fontSize:24}}>{r.valor}</strong>
    </div>):<p>Todavía no hay cifras acreditadas para mostrar.</p>}
  </section>;
}
