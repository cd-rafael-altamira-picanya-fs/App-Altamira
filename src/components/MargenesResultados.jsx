import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
function oficiales(partidos){return [...new Map((Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.oficial===true&&p.disputado===true&&[p.golesFavor,p.golesContra].every(n=>Number.isInteger(n)&&n>=0)).map(p=>[p.id,p])).values()];}
export default function MargenesResultados({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=oficiales(partidos),categorias=[...new Set(datos.map(p=>p.categoria).filter(Boolean))],lista=datos.filter(p=>p.categoria===categoria);
 const grupos=[['Victoria por 3 o más',d=>d>=3],['Victoria por 2',d=>d===2],['Victoria por 1',d=>d===1],['Empate',d=>d===0],['Derrota por 1',d=>d===-1],['Derrota por 2',d=>d===-2],['Derrota por 3 o más',d=>d<=-3]];
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Márgenes de resultados</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Seleccionar</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label>{!lista.length?<p>Selecciona una categoría con resultados oficiales.</p>:<>{grupos.map(([n,f])=>{const v=lista.filter(p=>f(p.golesFavor-p.golesContra)).length;return <div key={n}><p>{n}: {v} ({Math.round(v/lista.length*100)}%)</p><progress aria-label={n} max={lista.length} value={v} style={{width:'100%'}}/></div>})}<details><summary>Encuentros decididos por un gol</summary>{lista.filter(p=>Math.abs(p.golesFavor-p.golesContra)===1).map(p=><p key={p.id}>{p.fecha} · {p.rival} · {p.golesFavor}–{p.golesContra}</p>)}</details><small>Análisis colectivo de {lista.length} resultados oficiales recibidos.</small></>}</section>;
}
