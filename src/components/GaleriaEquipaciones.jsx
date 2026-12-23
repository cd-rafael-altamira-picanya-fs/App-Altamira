import React,{useState} from 'react';
import ClubSelect from './ClubSelect.jsx';
import {urlEquipacionPublica,ESCUDO_CLUB,WEB_CLUB} from '../archivo-deportivo-publico.js';
export const catalogoEquipacionesPublicas=Object.freeze([]);
function FotoEquipacion({equipacion}){
 const [fallida,setFallida]=useState(false),src=urlEquipacionPublica(equipacion);
 if(!src)return null;
 return <figure className="b3-equipacion">{!fallida?<img src={src} alt={equipacion.nombre||'Equipación del club'} width="280" height="350" loading="lazy" decoding="async" onError={()=>setFallida(true)}/>:<p>Fotografía no disponible.</p>}<figcaption><strong>{equipacion.nombre||'Equipación del club'}</strong>{equipacion.temporada&&<p>Temporada {equipacion.temporada}</p>}{equipacion.descripcion&&<p>{equipacion.descripcion}</p>}</figcaption></figure>;
}
export default function GaleriaEquipaciones({equipaciones=catalogoEquipacionesPublicas}){
 const lista=(Array.isArray(equipaciones)?equipaciones:[]).filter(e=>urlEquipacionPublica(e));
 const [filtro,setFiltro]=useState('');
 const temporadas=[...new Set(lista.map(e=>e.temporada).filter(Boolean))].sort().reverse();
 const visibles=lista.filter(e=>!filtro||e.temporada===filtro);
 return <section aria-label="Equipaciones del club"><h3>Equipaciones e identidad</h3><div className="b3-identidad"><img src={ESCUDO_CLUB} width="100" height="100" alt="Escudo del Altamira"/><div><h4>Azul y dorado</h4><div className="b3-colores"><span className="b3-azul">Azul</span><span className="b3-dorado">Dorado</span></div><p>Colores corporativos del club.</p></div></div>{temporadas.length>1&&<label>Temporada<ClubSelect value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todas</option>{temporadas.map(t=><option key={t}>{t}</option>)}</ClubSelect></label>}{visibles.length?<div className="b3-galeria">{visibles.map(e=><FotoEquipacion key={e.id} equipacion={e}/>)}</div>:<p className="b3-vacio">Aún no hay fotografías de equipaciones autorizadas para publicación. Los colores mostrados no representan un diseño de camiseta oficial.</p>}<a href={WEB_CLUB} target="_blank" rel="noopener noreferrer">Visitar la web oficial del club</a></section>;
}
