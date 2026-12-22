import ClubSelect from './ClubSelect.jsx';
import React, { useState } from 'react';

function imagenSegura(valor) {
  if (typeof valor !== 'string' || !valor.trim()) return null;
  try {
    const u = new URL(valor, window.location.origin);
    return u.protocol === 'https:' || (u.protocol === 'http:' && u.origin === window.location.origin) ? u.href : null;
  } catch { return null; }
}
function FotoEquipacion({ equipacion }) {
  const [fallida, setFallida] = useState(null);
  const src = imagenSegura(equipacion.imagen);
  const nombre = equipacion.nombre || 'Equipación del club';
  return <figure style={{margin:0,border:'1px solid #d4af3760',borderRadius:12,overflow:'hidden'}}>
    {src && fallida !== src ? <img src={src} alt={nombre} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFallida(src)} style={{width:'100%',aspectRatio:'4/5',objectFit:'contain',display:'block'}}/> : <div style={{aspectRatio:'4/5',display:'grid',placeItems:'center',background:'#182d4a',color:'#fff'}}>Fotografía no disponible</div>}
    <figcaption style={{padding:12}}><strong style={{color:'#d4af37'}}>{nombre}</strong>{equipacion.temporada && <div>Temporada {equipacion.temporada}</div>}{equipacion.descripcion && <p>{equipacion.descripcion}</p>}</figcaption>
  </figure>;
}
export default function GaleriaEquipaciones({ equipaciones = [] }) {
  const lista = Array.isArray(equipaciones) ? equipaciones.filter(e=>e && typeof e==='object') : [];
  const [filtro,setFiltro] = useState('');
  const temporadas = [...new Set(lista.map(e=>e.temporada).filter(t=>typeof t==='string' && t.trim()))].sort().reverse();
  const visibles = lista.filter(e=>!filtro || e.temporada===filtro);
  return <section aria-label="Galería de equipaciones">
    <h3 style={{color:'#d4af37'}}>Equipaciones del Altamira</h3>
    {temporadas.length > 1 && <label>Temporada <ClubSelect value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todas</option>{temporadas.map(t=><option key={t} value={t}>{t}</option>)}</ClubSelect></label>}
    {visibles.length ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12,marginTop:12}}>{visibles.map((e,i)=><FotoEquipacion key={e.id || i} equipacion={e}/>)}</div> : <p>No hay equipaciones disponibles para mostrar.</p>}
  </section>;
}
