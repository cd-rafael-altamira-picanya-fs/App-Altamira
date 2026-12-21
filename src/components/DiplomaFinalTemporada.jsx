import React from 'react';

export default function DiplomaFinalTemporada({ diploma, onVerDiploma }) {
 const valido = diploma && diploma.validado===true && diploma.retirado!==true && diploma.numero && diploma.jugador && diploma.temporada && diploma.fechaEmision;
 return <section aria-label="Diploma final de temporada" style={{border:'1px solid #d4af37',borderRadius:12,padding:16,background:'#142740',color:'#fff'}}>
  <h3 style={{color:'#d4af37'}}>🏆 Diploma final de temporada</h3>
  {!valido ? <p>Diploma pendiente de emisión o validación oficial.</p> : <>
   <p>C.D. RAFAEL ALTAMIRA PICANYA</p>
   <h4 style={{color:'#d4af37'}}>{diploma.jugador}</h4>
   <p>Temporada {diploma.temporada}</p>
   {diploma.categoria && <p>{diploma.categoria}</p>}
   <dl><dt>Número de diploma</dt><dd>{diploma.numero}</dd><dt>Fecha de emisión</dt><dd>{diploma.fechaEmision}</dd></dl>
   <p>Reconocimiento a la participación y compromiso durante la temporada.</p>
   {typeof onVerDiploma==='function' ? <button type="button" onClick={()=>onVerDiploma(diploma.numero)} style={{padding:'10px 18px',border:'1px solid #d4af37',borderRadius:8,background:'#d4af37',color:'#142740',fontWeight:700}}>Ver diploma</button> : <p>Visualización del documento oficial pendiente de conexión.</p>}
  </>}
 </section>;
}
