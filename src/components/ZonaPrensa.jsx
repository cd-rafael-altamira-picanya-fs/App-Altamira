import React,{useState} from 'react';
export default function ZonaPrensa({noticias=[],puedeVer=false}){
 const [busqueda,setBusqueda]=useState('');
 if(!puedeVer)return null;
 const lista=noticias.filter(n=>n?.publicada===true&&n.autorizada===true&&String(n.titulo||'').toLocaleLowerCase('es').includes(busqueda.toLocaleLowerCase('es'))).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Zona de prensa</h3><label>Buscar noticias <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label>{!lista.length&&<p>No hay noticias disponibles.</p>}{lista.map(n=><article key={n.id}><h4>{n.titulo}</h4><time>{n.fecha}</time><p>{n.resumen}</p>{typeof n.url==='string'&&n.url.startsWith('https://')&&<a href={n.url} target="_blank" rel="noopener noreferrer" style={{color:'#b8dcff'}}>Leer noticia</a>}</article>)}</section>;
}
