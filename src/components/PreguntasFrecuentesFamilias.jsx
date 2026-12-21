import React,{useState} from 'react';
const normalizar=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export default function PreguntasFrecuentesFamilias({preguntas=[]}){
 const [busqueda,setBusqueda]=useState('');
 const q=normalizar(busqueda.trim()),lista=(Array.isArray(preguntas)?preguntas:[]).filter(p=>p?.id&&p.publicada===true&&normalizar([p.pregunta,p.respuesta].join(' ')).includes(q));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Preguntas frecuentes</h3><label>Buscar pregunta <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label><button type="button" onClick={()=>setBusqueda('')}>Limpiar búsqueda</button><p role="status">{lista.length} preguntas</p>{!lista.length&&<p>No hay preguntas publicadas que coincidan.</p>}{lista.map(p=><details key={p.id} style={{padding:10,borderBottom:'1px solid #d4af3760'}}><summary>{p.pregunta}</summary><p>{p.respuesta}</p></details>)}</section>;
}
