import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function EstadoAutorizacionesFamilia({autorizaciones=[],puedeVer=false,onConsultar}){
 const [filtro,setFiltro]=useState('');
 if(!puedeVer)return null;
 const datos=(Array.isArray(autorizaciones)?autorizaciones:[]).filter(a=>a?.id&&a.accesoAutorizado===true&&['pendiente','vigente','caducada','revocada'].includes(a.estado));
 const lista=datos.filter(a=>!filtro||a.estado===filtro);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Mis autorizaciones familiares</h3><label>Estado <ClubSelect value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todos</option>{['pendiente','vigente','caducada','revocada'].map(s=><option key={s}>{s}</option>)}</ClubSelect></label><p role="status">{lista.length} autorizaciones · {datos.filter(a=>a.estado==='pendiente').length} pendientes</p>{!lista.length&&<p>No hay autorizaciones disponibles.</p>}{lista.map(a=><article key={a.id}><h4>{a.titulo}</h4><p style={{color:a.estado==='vigente'?'#86efac':a.estado==='pendiente'?'#fde68a':'#fca5a5'}}>Estado registrado: {a.estado}</p><p>Vencimiento: {a.vencimiento||'No indicado'}</p><button type="button" disabled={typeof onConsultar!=='function'} onClick={()=>onConsultar(a.id)}>Consultar autorización</button></article>)}<small>La vigencia y el acceso deben validarse en el servidor.</small></section>;
}
