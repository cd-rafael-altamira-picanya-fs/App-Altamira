import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
const normalizar=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function BibliotecaEjercicios({ejercicios=[],puedeVer=false,categoriasPermitidas=[]}){
 const [busqueda,setBusqueda]=useState(''),[tipo,setTipo]=useState(''),[duracion,setDuracion]=useState('');
 if(!puedeVer)return null;
 const datos=(Array.isArray(ejercicios)?ejercicios:[]).filter(e=>e?.id&&e.autorizado===true&&(e.general===true||categoriasPermitidas.includes(e.categoria)));
 const tipos=[...new Set(datos.map(e=>e.tipo).filter(Boolean))];
 const lista=datos.filter(e=>(!tipo||e.tipo===tipo)&&(!duracion||(Number.isFinite(e.minutos)&&e.minutos>0&&e.minutos<=Number(duracion)))&&normalizar([e.titulo,e.objetivo,e.material].join(' ')).includes(normalizar(busqueda.trim())));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Biblioteca de ejercicios</h3><label>Buscar <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label><label>Tipo <ClubSelect value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Todos</option>{tipos.map(t=><option key={t}>{t}</option>)}</ClubSelect></label><label>Duración máxima <ClubSelect value={duracion} onChange={e=>setDuracion(e.target.value)}><option value="">Todas</option>{[10,20,30,60].map(m=><option key={m} value={m}>{m} min</option>)}</ClubSelect></label><p role="status">{lista.length} ejercicios</p>{!lista.length&&<p>No hay ejercicios autorizados disponibles.</p>}{lista.map(e=><article key={e.id}><h4>{e.titulo}</h4><p>{e.tipo} · {Number.isFinite(e.minutos)&&e.minutos>0?e.minutos+' min':'Duración no indicada'}</p><p>{e.objetivo}</p><details><summary>Ver instrucciones y material</summary><p>{e.instrucciones}</p><p>{e.material}</p></details></article>)}</section>;
}
