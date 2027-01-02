import {CATEGORIAS_TECNICAS} from '../trabajo-tecnico.js';
import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function HistorialRivales({partidos=[],puedeVer=false}){
 const [rival,setRival]=useState(''),[categoria,setCategoria]=useState('');
 if(!puedeVer)return null;
 const datos=[...new Map((Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.rivalId&&p.oficial===true&&p.disputado===true&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0).map(p=>[p.id,p])).values()];
 const rivales=[...new Map(datos.map(p=>[String(p.rivalId),p.rival])).entries()];
 const categorias=CATEGORIAS_TECNICAS;
 const lista=datos.filter(p=>String(p.rivalId)===rival&&(!categoria||p.categoria===categoria)).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
 const v=lista.filter(p=>p.golesFavor>p.golesContra).length,e=lista.filter(p=>p.golesFavor===p.golesContra).length;
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Historial de enfrentamientos</h3><label>Rival <ClubSelect disabled={!rivales.length} value={rival} onChange={e=>setRival(e.target.value)}><option value="">{rivales.length?'Seleccionar rival':'Sin rivales con resultados'}</option>{rivales.map(([id,n])=><option key={id} value={id}>{n}</option>)}</ClubSelect></label><label> Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><p>{lista.length} partidos · {v} victorias · {e} empates · {lista.length-v-e} derrotas</p>{rival&&<p>Goles a favor: {lista.reduce((s,p)=>s+p.golesFavor,0)} · Goles en contra: {lista.reduce((s,p)=>s+p.golesContra,0)}</p>}{rival&&!lista.length&&<p>Sin encuentros oficiales para estos filtros.</p>}{lista.map(p=><article key={p.id}>{p.fecha} · {p.categoria} · {p.esLocal===true?'Local':p.esLocal===false?'Visitante':'Condición sin confirmar'} · Altamira {p.golesFavor} – {p.golesContra} {p.rival}</article>)}</section>;
}
