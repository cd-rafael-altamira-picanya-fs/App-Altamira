import React from 'react';
import {reconocimientosColectivos} from '../reconocimientos-colectivos.js';
export default function ReconocimientosColectivos({premios=[]}){
 const grupos=reconocimientosColectivos(premios);
 if(!grupos.length)return null;
 return <section style={{background:'#102747',color:'#fff',border:'1px solid #d4af37',borderRadius:14,padding:12,margin:'12px 0'}}><h3 style={{color:'#f4d36a'}}>🤝 Celebramos juntos</h3><p>Cada logro individual contribuye al equipo.</p>{grupos.map(g=><div key={g.categoria} style={{padding:8,borderTop:'1px solid #64748b'}}><strong>{g.categoria}</strong><div>{g.total} reconocimientos registrados · ¡Enhorabuena, equipo!</div></div>)}</section>;
}
