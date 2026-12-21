import React,{useState} from 'react';
export default function ResumenEntrenador({sesiones=[],categoriasPermitidas=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const lista=[...new Map((Array.isArray(sesiones)?sesiones:[]).filter(s=>s?.id&&categoriasPermitidas.includes(s.categoria)&&(!categoria||s.categoria===categoria)).map(s=>[s.id,s])).values()];
 const realizadas=lista.filter(s=>s.finalizada===true&&s.cancelada!==true),canceladas=lista.filter(s=>s.cancelada===true),pendientes=lista.filter(s=>s.finalizada!==true&&s.cancelada!==true),minutos=realizadas.reduce((a,s)=>a+(Number.isFinite(s.minutos)&&s.minutos>0?s.minutos:0),0);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Resumen del entrenador</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</select></label><dl>{[['Sesiones registradas',lista.length],['Realizadas',realizadas.length],['Pendientes',pendientes.length],['Canceladas',canceladas.length],['Minutos realizados registrados',minutos]].map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl><small>Resumen de los registros recibidos; no certifica horas de trabajo.</small></section>;
}
