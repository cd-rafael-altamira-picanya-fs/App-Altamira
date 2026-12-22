import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function HistorialSincronizaciones({registros=[],categoriasPermitidas=[],puedeVer=false}){
 const [categoria,setCategoria]=useState(''),[estado,setEstado]=useState(''),[limite,setLimite]=useState(20);
 if(!puedeVer)return null;
 const lista=(Array.isArray(registros)?registros:[]).filter(r=>r?.id&&categoriasPermitidas.includes(r.categoria)&&(!estado||r.estado===estado)&&(!categoria||r.categoria===categoria)).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 const cantidad=n=>Number.isInteger(n)&&n>=0?n:'Sin confirmar';
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Historial de sincronizaciones</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><label>Estado <ClubSelect value={estado} onChange={e=>{setEstado(e.target.value);setLimite(20);}}><option value="">Todos</option>{['completada','parcial','error','pendiente'].map(e=><option key={e}>{e}</option>)}</ClubSelect></label><p>{lista.length} sincronizaciones</p>{!lista.length&&<p>No hay registros disponibles.</p>}{lista.slice(0,limite).map(r=><article key={r.id}><h4>{r.categoria} · {r.fecha}</h4><p>Estado: {['completada','parcial','error','pendiente'].includes(r.estado)?r.estado:'Sin confirmar'}</p><p>Nuevos: {cantidad(r.nuevos)} · Actualizados: {cantidad(r.actualizados)} · Errores: {cantidad(r.errores)}</p></article>)}{lista.length>limite&&<button type="button" onClick={()=>setLimite(v=>v+20)}>Ver más registros</button>}</section>;
}
