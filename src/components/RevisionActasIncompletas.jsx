import React from 'react';
export default function RevisionActasIncompletas({partidos=[],categoriasPermitidas=[],puedeVer=false}){
 if(!puedeVer)return null;
 const lista=(Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.disputado===true&&categoriasPermitidas.includes(p.categoria)).map(p=>({p,pendientes:[!p.actaId?'Identificador de acta':null,p.actaCompleta!==true?'Integridad del acta sin confirmar':null,p.golesVerificados!==true?'Goles sin verificar':null,p.alineacionVerificada!==true?'Alineación sin verificar':null].filter(Boolean)})).filter(x=>x.pendientes.length);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Revisión de actas</h3><p>Partidos pendientes de revisión: {lista.length}</p>{lista.map(({p,pendientes})=><article key={p.id}><h4>{p.categoria} · {p.rival} · {p.fecha}</h4><ul>{pendientes.map(t=><li key={t}>{t}</li>)}</ul></article>)}<small>La falta de confirmación no demuestra que falten datos oficiales. No modifica actas.</small></section>;
}
