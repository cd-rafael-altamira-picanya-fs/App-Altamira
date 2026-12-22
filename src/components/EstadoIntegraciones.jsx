import ClubSelect from './ClubSelect.jsx';
import React from 'react';
export default function EstadoIntegraciones({servicios=[],puedeVer=false}){
 const [filtro,setFiltro]=React.useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(servicios)?servicios:[]).filter(s=>s?.id&&s.nombre);
 const estados={ok:'Operativo según última comprobación',error:'Error registrado',pendiente:'Pendiente de comprobación'};
 const seleccion=lista.filter(s=>!filtro||s.estado===filtro);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Estado de integraciones</h3>{!lista.length&&<p>No hay comprobaciones registradas.</p>}<p>Operativas según registro: {lista.filter(s=>s.estado==='ok').length} · Errores: {lista.filter(s=>s.estado==='error').length}</p><label>Estado <ClubSelect value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todos</option>{Object.entries(estados).map(([k,v])=><option key={k} value={k}>{v}</option>)}</ClubSelect></label>{!seleccion.length&&lista.length>0&&<p>No hay servicios para esta selección.</p>}{seleccion.map(s=><article key={s.id}><h4>{s.nombre}</h4><p>{estados[s.estado]||'Sin confirmar'}</p><p>Última comprobación: {s.fechaComprobacion||'No disponible'}</p></article>)}<small>No realiza comprobaciones de red ni muestra credenciales.</small></section>;
}
