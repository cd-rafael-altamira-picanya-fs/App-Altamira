import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function EstadisticasLocalVisitante({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=[...new Map((Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.oficial===true&&p.disputado===true&&typeof p.esLocal==='boolean'&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0).map(p=>[p.id,p])).values()];
 const categorias=[...new Set(datos.map(p=>p.categoria).filter(Boolean))];
 function resumen(local){const l=datos.filter(p=>p.esLocal===local&&(!categoria||p.categoria===categoria));const v=l.filter(p=>p.golesFavor>p.golesContra).length,e=l.filter(p=>p.golesFavor===p.golesContra).length;return [l.length,v,e,l.length-v-e,l.reduce((s,p)=>s+p.golesFavor,0),l.reduce((s,p)=>s+p.golesContra,0),l.length?Math.round(v/l.length*100)+'%':'—',l.reduce((s,p)=>s+p.golesFavor-p.golesContra,0),l.length?(l.reduce((s,p)=>s+p.golesFavor,0)/l.length).toFixed(2):'—',l.filter(p=>p.golesContra===0).length,v+e];}
 const a=resumen(true),b=resumen(false);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Local y visitante</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><div style={{overflowX:"auto"}}><table style={{width:'100%'}}><thead><tr><th>Indicador</th><th>Local</th><th>Visitante</th></tr></thead><tbody>{['Partidos','Victorias','Empates','Derrotas','Goles a favor','Goles en contra','Victorias (%)','Diferencia de goles','Media de goles a favor','Porterías a cero','Sin perder'].map((n,i)=><tr key={n}><th scope="row">{n}</th><td>{a[i]}</td><td>{b[i]}</td></tr>)}</tbody></table></div><small>Solo partidos oficiales con condición local o visitante confirmada.</small></section>;
}
