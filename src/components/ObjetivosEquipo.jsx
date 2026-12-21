import React,{useState} from 'react';
export default function ObjetivosEquipo({objetivos=[],puedeVer=false,categoriasPermitidas=[]}){
 const [categoria,setCategoria]=useState(''),[estado,setEstado]=useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(objetivos)?objetivos:[]).filter(o=>o?.id&&categoriasPermitidas.includes(o.categoria)&&(!categoria||o.categoria===categoria)&&(!estado||o.estado===estado));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Objetivos del equipo</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</select></label><label>Estado <select value={estado} onChange={e=>setEstado(e.target.value)}><option value="">Todos</option>{['pendiente','en curso','alcanzado'].map(s=><option key={s}>{s}</option>)}</select></label>{!lista.length&&<p>No hay objetivos disponibles.</p>}{lista.map(o=><article key={o.id}><h4>{o.titulo}</h4><p>{o.categoria} · {o.estado}</p><p>{o.descripcion}</p><p>Fecha objetivo: {o.fechaLimite||'Sin fecha'}</p>{Number.isFinite(o.progreso)&&<progress aria-label={'Progreso de '+o.titulo} max={100} value={Math.max(0,Math.min(100,o.progreso))}/>}</article>)}</section>;
}
