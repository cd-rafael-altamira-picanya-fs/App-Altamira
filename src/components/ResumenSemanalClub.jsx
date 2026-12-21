import React from 'react';

const zona='Europe/Madrid';
const diaLocal=v=>new Intl.DateTimeFormat('sv-SE',{timeZone:zona,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v));
const tipos={partido:'⚽ Partido',entrenamiento:'👟 Entrenamiento',evento:'📅 Evento',torneo:'🏆 Torneo'};
export function resumenSemanal(actividades=[],ahora=Date.now()){
 const hoy=diaLocal(ahora);
 const lunes=new Date(hoy+'T00:00:00Z');
 lunes.setUTCDate(lunes.getUTCDate()-(lunes.getUTCDay()+6)%7);
 const siguiente=new Date(lunes);siguiente.setUTCDate(siguiente.getUTCDate()+7);
 const desde=lunes.toISOString().slice(0,10),hasta=siguiente.toISOString().slice(0,10);
 const lista=(Array.isArray(actividades)?actividades:[]).filter(a=>a && a.visible===true && a.cancelado!==true && Object.hasOwn(tipos,a.tipo) && typeof a.fechaHora==='string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(a.fechaHora) && Number.isFinite(Date.parse(a.fechaHora))).filter(a=>{const d=diaLocal(a.fechaHora);return d>=desde && d<hasta;}).sort((a,b)=>Date.parse(a.fechaHora)-Date.parse(b.fechaHora));
 return {desde,hasta,lista};
}
export default function ResumenSemanalClub({actividades=[],ahora=Date.now()}){
 const {desde,lista}=resumenSemanal(actividades,ahora);
 const fmt=new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:zona});
 return <section aria-label="Resumen semanal del club" style={{padding:14,border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}>
 <h3 style={{color:'#d4af37'}}>📅 Esta semana en Altamira</h3><p>Semana del {desde.split('-').reverse().join('/')}</p>
 <p>{lista.length} actividades · {lista.filter(a=>a.tipo==='partido').length} partidos · {lista.filter(a=>a.tipo==='entrenamiento').length} entrenamientos</p>
 {lista.length?<ul style={{listStyle:'none',padding:0}}>{lista.map((a,i)=><li key={a.id || i} style={{padding:'10px 0',borderTop:'1px solid #ffffff30'}}><strong>{tipos[a.tipo]} · {a.titulo || a.rival || 'Actividad del club'}</strong><div><time dateTime={a.fechaHora}>{fmt.format(new Date(a.fechaHora))}</time></div>{a.categoria && <div>{a.categoria}</div>}{a.pabellon && <div>{a.pabellon}</div>}</li>)}</ul>:<p>No hay actividades autorizadas para mostrar esta semana.</p>}
 <small>Horario peninsular. La aplicación debe proporcionar únicamente actividades autorizadas para el usuario.</small></section>;
}
