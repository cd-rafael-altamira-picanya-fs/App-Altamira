import React from 'react';
export default function ConciliacionMarcadores({partidos=[],categoriasPermitidas=[],puedeVer=false}){
 if(!puedeVer)return null;
 const valido=n=>Number.isInteger(n)&&n>=0;
 const datos=(Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.disputado===true&&categoriasPermitidas.includes(p.categoria));
 const lista=datos.map(p=>{const oficial=p.marcadorOficial,local=p.marcadorGuardado;const comparable=p.fuenteOficialVerificada===true&&[oficial?.local,oficial?.visitante,local?.local,local?.visitante].every(valido);return {p,estado:!comparable?'Sin verificar':oficial.local===local.local&&oficial.visitante===local.visitante?'Coincide':'Diferencia detectada'};});
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Conciliación de marcadores</h3>{['Coincide','Diferencia detectada','Sin verificar'].map(e=><p key={e}>{e}: {lista.filter(x=>x.estado===e).length}</p>)}{lista.filter(x=>x.estado!=='Coincide').map(({p,estado})=><article key={p.id}><h4>{p.categoria} · {p.rival} · {p.fecha}</h4><p>{estado}</p></article>)}<small>Compara marcadores recibidos con la misma orientación local/visitante. No consulta la FFCV ni sobrescribe resultados.</small></section>;
}
