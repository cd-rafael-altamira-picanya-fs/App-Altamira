import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function DocumentacionFamilias({documentos=[],puedeVer=false,onAbrir}){
 const [tipo,setTipo]=useState(''),[busqueda,setBusqueda]=useState('');
 if(!puedeVer)return null;
 const datos=(Array.isArray(documentos)?documentos:[]).filter(d=>d?.id&&d.accesoAutorizado===true),tipos=[...new Set(datos.map(d=>d.tipo).filter(Boolean))],lista=datos.filter(d=>(!tipo||d.tipo===tipo)&&String(d.titulo||'').toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es'))).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Documentación familiar</h3><label>Tipo <ClubSelect value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Todos</option>{tipos.map(t=><option key={t}>{t}</option>)}</ClubSelect></label><label>Buscar documento <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label><p role="status">{lista.length} documentos autorizados</p>{!lista.length&&<p>No hay documentos autorizados disponibles.</p>}{lista.map(d=><article key={d.id}><h4>{d.titulo}</h4><p>{d.tipo} · {d.fecha}</p><button type="button" disabled={typeof onAbrir!=='function'} onClick={()=>onAbrir(d.id)}>Consultar documento</button></article>)}<small>La apertura requiere una consulta autorizada en el servidor.</small></section>;
}
