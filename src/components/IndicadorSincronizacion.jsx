import React from 'react';

const estados={pendiente:'Pendiente',procesando:'Sincronizando',completado:'Completado',error:'Con errores',cancelado:'Cancelado'};
const numero=v=>Number.isSafeInteger(v)&&v>=0?v:null;
function Progreso({datos}){
 const total=numero(datos.total),hechos=numero(datos.procesados);
 const conocido=total!==null&&total>0&&hechos!==null&&hechos<=total;
 const porcentaje=conocido?Math.floor(hechos*100/total):null;
 const estado=Object.hasOwn(estados,datos.estado)?datos.estado:'pendiente';
 return <div style={{padding:10,borderBottom:'1px solid #ffffff25'}}>
 <div style={{display:'flex',justifyContent:'space-between',gap:8}}><strong>{datos.nombre || 'Sincronización'}</strong><span>{estados[estado]}</span></div>
 {conocido?<><progress aria-label={'Progreso '+(datos.nombre||'general')} max={total} value={hechos} style={{width:'100%'}}/><div>{hechos}/{total} · {porcentaje}%</div></>:estado==='procesando'?<progress aria-label="Sincronización en curso" style={{width:'100%'}}/>:null}
 <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>{[['nuevos','Nuevos'],['actualizados','Actualizados'],['reutilizados','Reutilizados'],['errores','Errores']].map(([k,t])=>numero(datos[k])!==null?<small key={k}>{t}: {datos[k]}</small>:null)}</div>
 </div>;
}
export default function IndicadorSincronizacion({general={},categorias=[]}){
 return <section aria-label="Progreso de sincronización FFCV" style={{padding:12,border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}>
 <h3 style={{color:'#d4af37'}}>Sincronización FFCV</h3><div role="status" aria-live="polite"><Progreso datos={general}/></div>
 {(Array.isArray(categorias)?categorias:[]).filter(Boolean).map((c,i)=><Progreso key={c.id || i} datos={c}/>)}
 <small>El progreso refleja únicamente contadores recibidos del proceso. Sin total conocido no se calcula un porcentaje.</small>
 </section>;
}
