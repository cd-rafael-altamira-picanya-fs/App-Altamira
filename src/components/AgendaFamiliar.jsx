import ClubDate from './ClubDate.jsx';
import ClubSelect from './ClubSelect.jsx';
import React,{useState} from 'react';
export default function AgendaFamiliar({actividades=[],categoriasPermitidas=[],puedeVer=false}){
 const [tipo,setTipo]=useState(''),[fecha,setFecha]=useState('');
 if(!puedeVer)return null;
 const datos=(Array.isArray(actividades)?actividades:[]).filter(a=>a?.id&&a.visibleFamilias===true&&(a.general===true||categoriasPermitidas.includes(a.categoria))&&a.cancelada!==true);
 const tipos=[...new Set(datos.map(a=>a.tipo).filter(Boolean))],lista=datos.filter(a=>(!tipo||a.tipo===tipo)&&(!fecha||String(a.fecha||'').slice(0,10)===fecha)).sort((a,b)=>(String(a.fecha||'')+' '+String(a.hora||'')).localeCompare(String(b.fecha||'')+' '+String(b.hora||'')));
 return <section className="altamira-modulo"><label>Actividad <ClubSelect disabled={!tipos.length} value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Todas</option>{tipos.map(t=><option key={t}>{t}</option>)}</ClubSelect></label><label>Fecha <ClubDate value={fecha} onChange={e=>setFecha(e.target.value)}/></label><button type="button" disabled={!tipo&&!fecha} onClick={()=>{setTipo('');setFecha('');}}>Limpiar filtros</button><p role="status">{lista.length} {lista.length===1?"actividad":"actividades"}</p>{!lista.length&&<p>{tipo||fecha?'Sin actividades para estos filtros.':'No hay actividades disponibles.'}</p>}{lista.map(a=><article key={a.id}><h4>{a.titulo}</h4><p>{a.fecha} · {a.hora} · {a.categoria||'Club'}</p><p>{a.lugar}</p><p>{a.tipo}</p></article>)}</section>;
}
