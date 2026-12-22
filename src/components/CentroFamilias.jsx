import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function CentroFamilias({avisos=[],categoriasPermitidas=[],puedeVer=false}){
 const [categoria,setCategoria]=useState(''),[busqueda,setBusqueda]=useState(''),[limite,setLimite]=useState(10);
 if(!puedeVer)return null;
 const lista=(Array.isArray(avisos)?avisos:[]).filter(a=>a?.id&&a.publicado===true&&a.destinoFamilias===true&&(a.general===true||categoriasPermitidas.includes(a.categoria))&&String([a.titulo,a.texto].join(' ')).toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es'))&&(!categoria||a.general===true||a.categoria===categoria)).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Centro de familias</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>{setCategoria(e.target.value);setLimite(10);}}><option value="">Todas las autorizadas</option>{categoriasPermitidas.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><label>Buscar avisos <input value={busqueda} onChange={e=>{setBusqueda(e.target.value);setLimite(10);}}/></label><p role="status">{lista.length} comunicaciones</p>{!lista.length&&<p>No hay comunicaciones disponibles.</p>}{lista.slice(0,limite).map(a=><article key={a.id}><h4>{a.titulo}</h4><p>{a.fecha} · {a.general?'Club':a.categoria}</p><p>{a.texto}</p></article>)}{lista.length>limite&&<button type="button" onClick={()=>setLimite(v=>v+10)}>Ver más avisos</button>}</section>;
}
