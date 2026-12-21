import React from 'react';
export default function ResumenFamiliar({actividades=[],avisos=[],autorizaciones=[],categoriasPermitidas=[],puedeVer=false}){
 if(!puedeVer)return null;
 const permitido=a=>a&&(a.general===true||(Array.isArray(categoriasPermitidas)&&categoriasPermitidas.includes(a.categoria)));
 const agenda=(Array.isArray(actividades)?actividades:[]).filter(a=>permitido(a)&&a.visibleFamilias===true&&a.pendiente===true&&a.cancelada!==true);
 const noticias=(Array.isArray(avisos)?avisos:[]).filter(a=>permitido(a)&&a.publicado===true&&a.destinoFamilias===true);
 const pendientes=(Array.isArray(autorizaciones)?autorizaciones:[]).filter(a=>a?.accesoAutorizado===true&&a.estado==='pendiente');
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Mi resumen familiar</h3><dl>{[['Actividades pendientes',agenda.length],['Avisos publicados',noticias.length],['Autorizaciones pendientes',pendientes.length]].map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl><h4>Próximas actividades</h4>{!agenda.length&&<p>No hay actividades pendientes autorizadas.</p>}{agenda.sort((a,b)=>String(a.fecha||'').localeCompare(String(b.fecha||''))).slice(0,5).map(a=><p key={a.id}>{a.fecha} · {a.titulo}</p>)}<h4>Últimos avisos</h4>{noticias.slice().sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))).slice(0,3).map(a=><p key={a.id}>{a.fecha} · {a.titulo}</p>)}{!noticias.length&&<p>No hay avisos disponibles.</p>}<small>Resumen de información autorizada recibida; no incluye datos de otras familias.</small></section>;
}
