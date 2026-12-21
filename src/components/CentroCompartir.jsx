import React,{useState} from 'react';
export default function CentroCompartir({contenidos=[],origenPublico}){
 const [estado,setEstado]=useState('');
 const lista=Array.isArray(contenidos)?contenidos.filter(c=>c?.publico===true&&c.compartirAutorizado===true&&typeof c.titulo==='string'):[];
 function enlace(c){try{const u=new URL(c.url),base=new URL(origenPublico);if(u.protocol!=='https:'||u.origin!==base.origin||u.username||u.password||u.search||u.hash)return null;return u.href;}catch{return null;}}
 async function compartir(c){const url=enlace(c);if(!url)return;setEstado('');try{if(typeof navigator.share==='function'){await navigator.share({title:c.titulo,url});setEstado('Contenido compartido.');}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);setEstado('Enlace copiado.');}else setEstado('Utiliza el enlace visible para copiarlo.');}catch(e){setEstado(e?.name==='AbortError'?'Operación cancelada.':'No se pudo compartir.');}}
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Centro para compartir</h3><p>Difunde únicamente contenido público autorizado del club.</p>{lista.filter(c=>enlace(c)).map(c=><article key={c.id}><h4>{c.titulo}</h4><a href={enlace(c)} style={{color:'#b8dcff'}}>Ver contenido</a>{' '}<button type="button" onClick={()=>compartir(c)}>Compartir o copiar enlace</button></article>)}{!lista.some(c=>enlace(c))&&<p>No hay contenido autorizado para compartir.</p>}<p role="status">{estado}</p></section>;
}
