import React from 'react';
export default function GuiaDesplazamientosFamilias({partidos=[],categoriasPermitidas=[],puedeVer=false}){
 if(!puedeVer)return null;
 const lista=(Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.visibleFamilias===true&&categoriasPermitidas.includes(p.categoria)&&p.disputado===false&&p.cancelado!==true&&p.esLocal===false).sort((a,b)=>String(a.fecha||'').localeCompare(String(b.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Desplazamientos de familias</h3>{!lista.length&&<p>No hay desplazamientos pendientes confirmados.</p>}{lista.map(p=><article key={p.id}><h4>{p.rival} · {p.categoria}</h4><p>{p.fecha} · {p.hora}</p><p>{p.pabellon}</p><p>{p.direccion}</p>{p.ubicacionConfirmada===true&&typeof p.direccion==='string'&&p.direccion.trim()&&<a style={{color:'#b8dcff'}} href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.direccion)} target="_blank" rel="noopener noreferrer">Pinchame aquí y te guío al encuentro</a>}</article>)}</section>;
}
