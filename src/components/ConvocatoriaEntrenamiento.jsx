import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function ConvocatoriaEntrenamiento({convocatorias=[],categoriasPermitidas=[],puedeVer=false}){
 const [categoria,setCategoria]=useState(''),[estado,setEstado]=useState('');
 if(!puedeVer)return null;
 const lista=(Array.isArray(convocatorias)?convocatorias:[]).filter(c=>c?.id&&categoriasPermitidas.includes(c.categoria)&&(!estado||c.estado===estado)&&(!categoria||c.categoria===categoria)).sort((a,b)=>(String(a.fecha||'')+' '+String(a.hora||'')).localeCompare(String(b.fecha||'')+' '+String(b.hora||'')));
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Convocatorias de entrenamiento</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><label>Estado <ClubSelect value={estado} onChange={e=>setEstado(e.target.value)}><option value="">Todos</option>{[...new Set((Array.isArray(convocatorias)?convocatorias:[]).filter(c=>c&&categoriasPermitidas.includes(c.categoria)).map(c=>c.estado).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</ClubSelect></label><p role="status">{lista.length} convocatorias</p>{!lista.length&&<p>No hay convocatorias disponibles.</p>}{lista.map(c=><article key={c.id}><h4>{c.titulo||'Entrenamiento'}</h4><p>{c.fecha} · {c.hora} · {c.categoria}</p><p>{c.lugar}</p><p>Estado: {c.estado||'Sin confirmar'}</p><p>{c.indicaciones}</p></article>)}</section>;
}
