import React,{useState} from 'react';
export default function AgendaEntrenador({sesiones=[],puedeVer=false,categoriasPermitidas=[]}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(sesiones)?sesiones:[]).filter(s=>s?.id&&categoriasPermitidas.includes(s.categoria)&&s.cancelada!==true&&(!categoria||s.categoria===categoria)).sort((a,b)=>String(a.fecha||'').localeCompare(String(b.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Agenda del entrenador</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</select></label>{!lista.length&&<p>No hay sesiones disponibles.</p>}{lista.map(s=><article key={s.id}><h4>{s.titulo||'Entrenamiento'}</h4><p>{s.fecha} · {s.hora} · {s.categoria}</p><p>{s.lugar}</p><p>{s.objetivo}</p></article>)}</section>;
}
