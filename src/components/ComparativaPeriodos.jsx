import {CATEGORIAS_TECNICAS} from '../trabajo-tecnico.js';
import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function ComparativaPeriodos({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=[...new Map((Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.oficial===true&&p.disputado===true&&typeof p.fecha==='string'&&/^\d{4}-(0[1-9]|1[0-2])-\d{2}/.test(p.fecha)&&Number.isFinite(Date.parse(p.fecha))&&[p.golesFavor,p.golesContra].every(n=>Number.isInteger(n)&&n>=0)).map(p=>[p.id,p])).values()];
 const categorias=CATEGORIAS_TECNICAS,grupos=new Map();
 for(const p of datos.filter(p=>p.categoria===categoria)){const m=p.fecha.slice(0,7),r=grupos.get(m)||{pj:0,v:0,e:0,d:0,gf:0,gc:0};r.pj++;r.gf+=p.golesFavor;r.gc+=p.golesContra;if(p.golesFavor>p.golesContra)r.v++;else if(p.golesFavor===p.golesContra)r.e++;else r.d++;grupos.set(m,r);}
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Comparativa mensual</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Seleccionar</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label>{!grupos.size?<p>No hay resultados para comparar.</p>:<div style={{overflowX:'auto'}}><table style={{width:'100%'}}><thead><tr>{['Mes','PJ','V','E','D','GF','GC','DG','GF/PJ','GC/PJ','% V'].map(n=><th key={n} scope="col">{n}</th>)}</tr></thead><tbody>{[...grupos.entries()].sort(([a],[b])=>b.localeCompare(a)).map(([m,r])=><tr key={m}><th scope="row">{m}</th>{[r.pj,r.v,r.e,r.d,r.gf,r.gc,r.gf-r.gc,(r.gf/r.pj).toFixed(2),(r.gc/r.pj).toFixed(2),Math.round(r.v/r.pj*100)+'%'].map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table><p>Meses con partidos: {grupos.size}</p><p>Mejor porcentaje de victorias: {Math.max(...[...grupos.values()].map(r=>Math.round(r.v/r.pj*100)))}%</p></div>}<small>Solo resultados oficiales recibidos, agrupados por mes natural.</small></section>;
}
