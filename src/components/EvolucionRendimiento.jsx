import React,{useState} from 'react';
function oficiales(partidos){return [...new Map(partidos.filter(p=>p?.id&&p.oficial===true&&p.disputado===true&&typeof p.fecha==='string'&&Number.isFinite(Date.parse(p.fecha))&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0).map(p=>[p.id,p])).values()].sort((a,b)=>Date.parse(a.fecha)-Date.parse(b.fecha));}
export default function EvolucionRendimiento({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=oficiales(partidos),categorias=[...new Set(datos.map(p=>p.categoria).filter(Boolean))],lista=datos.filter(p=>p.categoria===categoria);
 let puntos=0;const serie=lista.map(p=>{puntos+=p.golesFavor>p.golesContra?3:p.golesFavor===p.golesContra?1:0;return puntos;});
 const max=Math.max(1,...serie);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Evolución del rendimiento</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Seleccionar</option>{categorias.map(c=><option key={c}>{c}</option>)}</select></label>{!lista.length?<p>Selecciona una categoría con resultados oficiales.</p>:<><svg viewBox="0 0 320 140" role="img" aria-label="Evolución de puntos orientativos" style={{width:'100%'}}><polyline fill="none" stroke="#d4af37" strokeWidth="3" points={serie.map((v,i)=>(10+i*300/Math.max(1,serie.length-1))+','+(130-v*120/max)).join(' ')}/>{serie.map((v,i)=><circle key={i} cx={10+i*300/Math.max(1,serie.length-1)} cy={130-v*120/max} r="3" fill="#d4af37"/>)}</svg><p>{lista.length} partidos · {puntos} puntos orientativos</p><small>Cálculo 3/1/0, no clasificación oficial ni ajustes federativos.</small></>}</section>;
}
