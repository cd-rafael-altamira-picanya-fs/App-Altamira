import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
function datosOficiales(partidos){return [...new Map((Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.oficial===true&&p.disputado===true&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0).map(p=>[p.id,p])).values()];}
export default function BalanceGoleador({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=datosOficiales(partidos),categorias=[...new Set(datos.map(p=>p.categoria).filter(Boolean))],lista=datos.filter(p=>p.categoria===categoria);
 const gf=lista.reduce((s,p)=>s+p.golesFavor,0),gc=lista.reduce((s,p)=>s+p.golesContra,0);
 const max=Math.max(1,gf,gc);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Balance goleador</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Seleccionar</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label>{!lista.length?<p>Selecciona una categoría con resultados oficiales.</p>:<><p>Goles a favor: {gf}</p><progress aria-label="Goles a favor" max={max} value={gf}/><p>Goles en contra: {gc}</p><progress aria-label="Goles en contra" max={max} value={gc}/><dl><dt>Diferencia</dt><dd>{gf-gc}</dd><dt>Media a favor por partido</dt><dd>{(gf/lista.length).toFixed(2)}</dd><dt>Media en contra por partido</dt><dd>{(gc/lista.length).toFixed(2)}</dd><dt>Partidos marcando</dt><dd>{lista.filter(p=>p.golesFavor>0).length}</dd><dt>Porterías a cero</dt><dd>{lista.filter(p=>p.golesContra===0).length}</dd><dt>Mayor cifra goleadora</dt><dd>{Math.max(...lista.map(p=>p.golesFavor))}</dd><dt>Mejor diferencia en un partido</dt><dd>{Math.max(...lista.map(p=>p.golesFavor-p.golesContra))}</dd></dl><details><summary>Detalle goleador por encuentro</summary>{lista.map(p=><p key={p.id}>{p.fecha} · {p.rival} · {p.golesFavor}–{p.golesContra}</p>)}</details><small>Según {lista.length} resultados oficiales recibidos.</small></>}</section>;
}
