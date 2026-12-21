import React,{useState} from 'react';
export default function AgendaFamiliar({actividades=[],categoriasPermitidas=[],puedeVer=false}){
 const [tipo,setTipo]=useState('');
 if(!puedeVer)return null;
 const datos=(Array.isArray(actividades)?actividades:[]).filter(a=>a?.id&&a.visibleFamilias===true&&(a.general===true||categoriasPermitidas.includes(a.categoria))&&a.cancelada!==true);
 const tipos=[...new Set(datos.map(a=>a.tipo).filter(Boolean))],lista=datos.filter(a=>!tipo||a.tipo===tipo).sort((a,b)=>String(a.fecha||'').localeCompare(String(b.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Agenda familiar</h3><label>Actividad <select value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Todas</option>{tipos.map(t=><option key={t}>{t}</option>)}</select></label>{!lista.length&&<p>No hay actividades disponibles.</p>}{lista.map(a=><article key={a.id}><h4>{a.titulo}</h4><p>{a.fecha} · {a.hora} · {a.categoria||'Club'}</p><p>{a.lugar}</p><p>{a.tipo}</p></article>)}</section>;
}
