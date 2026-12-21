import React,{useState} from 'react';
export default function ConvocatoriaEntrenamiento({convocatorias=[],categoriasPermitidas=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(convocatorias)?convocatorias:[]).filter(c=>c?.id&&categoriasPermitidas.includes(c.categoria)&&(!categoria||c.categoria===categoria)).sort((a,b)=>String(a.fecha||'').localeCompare(String(b.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Convocatorias de entrenamiento</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</select></label>{!lista.length&&<p>No hay convocatorias disponibles.</p>}{lista.map(c=><article key={c.id}><h4>{c.titulo||'Entrenamiento'}</h4><p>{c.fecha} · {c.hora} · {c.categoria}</p><p>{c.lugar}</p><p>Estado: {c.estado||'Sin confirmar'}</p><p>{c.indicaciones}</p></article>)}</section>;
}
