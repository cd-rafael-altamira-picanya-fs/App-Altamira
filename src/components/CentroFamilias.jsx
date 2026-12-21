import React,{useState} from 'react';
export default function CentroFamilias({avisos=[],categoriasPermitidas=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(avisos)?avisos:[]).filter(a=>a?.id&&a.publicado===true&&a.destinoFamilias===true&&(a.general===true||categoriasPermitidas.includes(a.categoria))&&(!categoria||a.general===true||a.categoria===categoria)).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Centro de familias</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</select></label>{!lista.length&&<p>No hay comunicaciones disponibles.</p>}{lista.map(a=><article key={a.id}><h4>{a.titulo}</h4><p>{a.fecha} · {a.general?'Club':a.categoria}</p><p>{a.texto}</p></article>)}</section>;
}
