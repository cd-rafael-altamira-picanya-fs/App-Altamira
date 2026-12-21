import React,{useState} from 'react';
export default function CentroEstadisticas({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const validos=partidos.filter(p=>p?.oficial===true&&p.disputado===true&&p.id&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0);
 const unicos=[...new Map(validos.map(p=>[p.id,p])).values()];
 const categorias=[...new Set(unicos.map(p=>p.categoria).filter(Boolean))];
 const lista=unicos.filter(p=>!categoria||p.categoria===categoria);
 const v=lista.filter(p=>p.golesFavor>p.golesContra).length,e=lista.filter(p=>p.golesFavor===p.golesContra).length,d=lista.length-v-e;
 const gf=lista.reduce((s,p)=>s+p.golesFavor,0),gc=lista.reduce((s,p)=>s+p.golesContra,0);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Centro de estadísticas</h3><label>Categoría <select value={categoria} onChange={ev=>setCategoria(ev.target.value)}><option value="">Todas</option>{categorias.map(c=><option key={c}>{c}</option>)}</select></label>{!lista.length?<p>No hay resultados oficiales disponibles.</p>:<><dl style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{[['Partidos',lista.length],['Victorias',v],['Empates',e],['Derrotas',d],['Goles a favor',gf],['Goles en contra',gc],['Diferencia',gf-gc],['Victorias (%)',Math.round(v*100/lista.length)]].map(([k,val])=><React.Fragment key={k}><dt>{k}</dt><dd>{val}</dd></React.Fragment>)}</dl><progress aria-label="Porcentaje de victorias" max={lista.length} value={v} style={{width:'100%'}}/></>}<small>Solo resultados oficiales recibidos; no equivale a la clasificación federativa.</small></section>;
}
