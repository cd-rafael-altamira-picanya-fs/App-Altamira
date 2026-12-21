import React from 'react';
export default function EstadoIntegraciones({servicios=[],puedeVer=false}){
 if(!puedeVer)return null;
 const lista=(Array.isArray(servicios)?servicios:[]).filter(s=>s?.id&&s.nombre);
 const estados={ok:'Operativo según última comprobación',error:'Error registrado',pendiente:'Pendiente de comprobación'};
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Estado de integraciones</h3>{!lista.length&&<p>No hay comprobaciones registradas.</p>}{lista.map(s=><article key={s.id}><h4>{s.nombre}</h4><p>{estados[s.estado]||'Sin confirmar'}</p><p>Última comprobación: {s.fechaComprobacion||'No disponible'}</p></article>)}<small>No realiza comprobaciones de red ni muestra credenciales.</small></section>;
}
