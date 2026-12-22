import ClubSelect from './ClubSelect.jsx';
import React from 'react';
const normalizar=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export default function RevisionVinculosFederativos({jugadores=[],federados=[],categoriasPermitidas=[],puedeVer=false}){
 const [filtro,setFiltro]=React.useState('');
 if(!puedeVer)return null;
 const indice=new Map();
 for(const f of Array.isArray(federados)?federados:[]){if(!f?.ffcvId||!categoriasPermitidas.includes(f.categoria)||!normalizar(f.nombre))continue;const k=JSON.stringify([f.categoria,normalizar(f.nombre)]);if(!indice.has(k))indice.set(k,new Map());indice.get(k).set(String(f.ffcvId),f);}
 const lista=(Array.isArray(jugadores)?jugadores:[]).filter(j=>j?.id&&!j.ffcvId&&categoriasPermitidas.includes(j.categoria)).map(j=>({j,candidatos:[...(indice.get(JSON.stringify([j.categoria,normalizar(j.nombre)]))||new Map()).values()]}));
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Vínculos federativos pendientes</h3><p>Fichas sin identificador: {lista.length} · Coincidencia única: {lista.filter(x=>x.candidatos.length===1).length} · Ambiguas: {lista.filter(x=>x.candidatos.length>1).length} · Sin coincidencia: {lista.filter(x=>!x.candidatos.length).length}</p><label>Coincidencia <ClubSelect value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todas</option><option value="unica">Única</option><option value="ambigua">Ambigua</option><option value="ninguna">Sin coincidencia</option></ClubSelect></label>{lista.filter(x=>!filtro||(filtro==='unica'?x.candidatos.length===1:filtro==='ambigua'?x.candidatos.length>1:!x.candidatos.length)).map(({j,candidatos})=><article key={j.id}><h4>{j.nombre} · {j.categoria}</h4><p>{candidatos.length===1?'Una posible coincidencia':candidatos.length>1?'Coincidencia ambigua':'Sin coincidencia exacta'}</p>{candidatos.map(f=><p key={f.ffcvId}>{f.nombre}</p>)}</article>)}<small>Coincidencias orientativas por nombre normalizado y categoría; requieren validación humana. No vincula ni fusiona automáticamente.</small></section>;
}
