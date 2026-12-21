import React,{useState} from 'react';
export default function AltamiraTV({videos=[],puedeVer=false}){
 const [filtro,setFiltro]=useState('');
 if(!puedeVer)return null;
 const lista=videos.filter(v=>v?.autorizado===true&&typeof v.url==='string'&&v.url.startsWith('https://')&&String(v.titulo||'').toLocaleLowerCase('es').includes(filtro.toLocaleLowerCase('es')));
 return <section aria-label="Altamira TV" style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>📺 Altamira TV</h3><label>Buscar vídeos <input value={filtro} onChange={e=>setFiltro(e.target.value)}/></label>{lista.length===0&&<p>No hay vídeos autorizados disponibles.</p>}{lista.map(v=><article key={v.id}><h4>{v.titulo}</h4><video controls preload="none" playsInline src={v.url} style={{width:'100%',maxHeight:360}}>{v.subtitulos&&<track kind="captions" src={v.subtitulos} srcLang="es" label="Español"/>}</video><p>{v.descripcion}</p></article>)}</section>;
}
