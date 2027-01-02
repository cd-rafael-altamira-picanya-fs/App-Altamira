import {CATEGORIAS_TECNICAS} from '../trabajo-tecnico.js';
import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
// Catálogo público: incorporar únicamente vídeos con autorización expresa de publicación pública.
export const catalogoPublicoAltamiraTV=Object.freeze([]);
function urlSegura(valor){try{const u=new URL(valor);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
const normalizar=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function AltamiraTV({videos=catalogoPublicoAltamiraTV,puedeVer=false}){
 const [filtro,setFiltro]=useState(''),[categoria,setCategoria]=useState(''),[seleccion,setSeleccion]=useState(null),[error,setError]=useState(false);
 if(!puedeVer)return null;
 const autorizados=[...new Map((Array.isArray(videos)?videos:[]).filter(v=>v?.id&&v.autorizado===true&&v.publicacionPublica===true&&urlSegura(v.url)).map(v=>[String(v.id),v])).values()];
 const categorias=[...new Set([...CATEGORIAS_TECNICAS,...autorizados.map(v=>v.categoria).filter(Boolean)])];
 const lista=autorizados.filter(v=>(!categoria||v.categoria===categoria)&&normalizar([v.titulo,v.descripcion,v.categoria].join(' ')).includes(normalizar(filtro.trim()))).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 const activo=lista.find(v=>String(v.id)===seleccion);
 function limpiarSeleccion(){setSeleccion(null);setError(false);}
 return <section aria-label="Altamira TV" className="altamira-modulo"><h3 style={{color:'#d4af37'}}>📺 Altamira TV</h3><p>Vídeos y momentos deportivos autorizados del club.</p><label>Buscar vídeos <input value={filtro} onChange={e=>{setFiltro(e.target.value);limpiarSeleccion();}}/></label><label>Categoría <ClubSelect value={categoria} onChange={e=>{setCategoria(e.target.value);limpiarSeleccion();}}><option value="">Todas</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><p role="status">{lista.length} vídeos disponibles</p>{lista.length===0&&<p>{autorizados.length?'No hay vídeos que coincidan con los filtros.':'No hay vídeos autorizados para publicación pública disponibles.'}</p>}{lista.map(v=><article key={v.id} style={{borderTop:'1px solid #d4af37',padding:'12px 0'}}><h4>{v.titulo||'Vídeo del club'}</h4><small>{[v.categoria,v.fecha].filter(Boolean).join(' · ')}</small><p>{v.descripcion}</p><button type="button" aria-expanded={activo===v} onClick={()=>{setSeleccion(activo===v?null:String(v.id));setError(false);}}>{activo===v?'Cerrar vídeo':'Ver vídeo'}</button>{activo===v&&<><video key={v.id} controls preload="none" playsInline src={urlSegura(v.url)} onError={()=>setError(true)} style={{width:'100%',maxHeight:360}}>{urlSegura(v.subtitulos)&&<track kind="captions" src={urlSegura(v.subtitulos)} srcLang="es" label="Español"/>}</video>{error&&<p role="alert">No se pudo reproducir el vídeo. Comprueba la conexión o inténtalo más tarde.</p>}</>}</article>)}</section>;
}
