import React,{useState} from 'react';
function datosOficiales(partidos){return [...new Map((Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.oficial===true&&p.disputado===true&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0).map(p=>[p.id,p])).values()];}
export default function PorteriasACero({partidos=[],puedeVer=false}){
 const [categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=datosOficiales(partidos),categorias=[...new Set(datos.map(p=>p.categoria).filter(Boolean))],lista=datos.filter(p=>p.categoria===categoria),ceros=lista.filter(p=>p.golesContra===0),uno=lista.filter(p=>p.golesContra<=1);
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Fortaleza defensiva</h3><label>Categoría <select value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Seleccionar</option>{categorias.map(c=><option key={c}>{c}</option>)}</select></label>{!lista.length?<p>Selecciona una categoría con resultados oficiales.</p>:<><dl><dt>Porterías a cero</dt><dd>{ceros.length}</dd><dt>Porcentaje de porterías a cero</dt><dd>{Math.round(ceros.length/lista.length*100)}%</dd><dt>Partidos con un gol encajado o menos</dt><dd>{uno.length}</dd></dl><h4>Encuentros sin goles encajados</h4>{ceros.map(p=><p key={p.id}>{p.fecha} · {p.rival} · {p.golesFavor} – 0</p>)}<small>Reconocimiento colectivo; no atribuye resultados a un portero individual.</small></>}</section>;
}
