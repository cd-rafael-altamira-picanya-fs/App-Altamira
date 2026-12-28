import React,{useEffect,useState} from 'react';
import {useConexionAltamira} from '../conexion-altamira.js';
import {guardarDeporteOffline,leerDeporteOffline} from '../deporte-offline.js';
import ClubSelect from './ClubSelect.jsx';
export default function ConsultaDeporteOffline({partidos,guardar=false}){
 const conectado=useConexionAltamira(),[copia,setCopia]=useState(null),[categoria,setCategoria]=useState(''),[estado,setEstado]=useState('pendiente'),[limite,setLimite]=useState(15);
 useEffect(()=>{
  if(!conectado||!guardar)return;
  // Volver a la pestaña no confirma que los datos en memoria sean recientes.
  guardarDeporteOffline(partidos);
 },[conectado,partidos,guardar]);
 useEffect(()=>{
  const actualizar=()=>{if(document.visibilityState==='visible')setCopia(conectado?null:leerDeporteOffline());};
  setCopia(conectado?null:leerDeporteOffline());
  document.addEventListener('visibilitychange',actualizar);
  return()=>document.removeEventListener('visibilitychange',actualizar);
 },[conectado]);
 const categorias=[...new Set((copia?.partidos||[]).map(p=>p.categoria))];
 const categoriaActiva=categorias.includes(categoria)?categoria:'';
 if(conectado)return null;
 const lista=(copia?.partidos||[]).filter(p=>(!categoriaActiva||p.categoria===categoriaActiva)&&p.estado===estado);
 return <section className="b2-offline" aria-label="Consulta deportiva sin conexión"><h3>Sin conexión · Consulta deportiva</h3><p>Solo lectura. Los cambios requieren conexión. No se guardan fichas personales ni actas en esta copia.</p>{copia?.partidos?.length?<details open><summary>Calendario y resultados guardados</summary><p>Copia del {new Date(copia.fecha).toLocaleString('es-ES')} · Puede estar desactualizada</p><label>Categoría<ClubSelect value={categoriaActiva} onChange={e=>{setCategoria(e.target.value);setLimite(15)}}><option value="">Todas</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><div className="b2-nav"><button type="button" aria-pressed={estado==='pendiente'} onClick={()=>{setEstado('pendiente');setLimite(15)}}>Próximos</button><button type="button" aria-pressed={estado==='jugados'} onClick={()=>{setEstado('jugados');setLimite(15)}}>Resultados</button></div><p role="status" aria-live="polite">{lista.length} {lista.length===1?'encuentro':'encuentros'}</p>{lista.length===0&&<p>No hay encuentros guardados para esta categoría y filtro. Prueba otra categoría o cambia entre Próximos y Resultados.</p>}{lista.slice(0,limite).map(p=><article key={p.categoria+'|'+p.codActa}><small>{p.categoria} · {p.fecha}</small><strong>{p.local} – {p.visitante}</strong><p>{p.estado==='jugados'?p.resultado:(p.hora||'Hora pendiente')+(p.pabellon?' · '+p.pabellon:'')}</p></article>)}{lista.length>limite&&<button type="button" onClick={()=>setLimite(n=>n+15)}>Ver más</button>}</details>:<p>No hay una copia reciente disponible. Abre la app conectada para preparar la consulta.</p>}</section>;
}
