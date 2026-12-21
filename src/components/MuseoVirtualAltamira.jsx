import React,{useState} from 'react';
export default function MuseoVirtualAltamira({recuerdos=[],puedeVer=false}){
 const [temporada,setTemporada]=useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(recuerdos)?recuerdos:[]).filter(r=>r?.autorizado===true&&typeof r.temporada==='string'&&/^\d{4}\/\d{2,4}$/.test(r.temporada)&&Number(r.temporada.slice(0,4))>=2026);
 const temporadas=[...new Set(lista.map(r=>r.temporada))].sort().reverse();
 const visibles=lista.filter(r=>!temporada||r.temporada===temporada).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Museo virtual Altamira</h3><p>Recuerdos, trofeos y momentos de nuestra historia deportiva.</p><label>Temporada <select value={temporada} onChange={e=>setTemporada(e.target.value)}><option value="">Todas</option>{temporadas.map(t=><option key={t}>{t}</option>)}</select></label>{!visibles.length&&<p>No hay recuerdos autorizados disponibles.</p>}{visibles.map(r=><article key={r.id} style={{padding:12,borderBottom:'1px solid #d4af3760'}}><h4>{r.titulo}</h4><p>{r.temporada} · {r.tipo}</p>{typeof r.imagen==='string'&&r.imagen.startsWith('https://')&&<img src={r.imagen} alt={r.textoAlternativo||r.titulo||'Recuerdo del club'} loading="lazy" referrerPolicy="no-referrer" style={{width:'100%',maxHeight:280,objectFit:'contain'}}/>}<p>{r.descripcion}</p></article>)}</section>;
}
