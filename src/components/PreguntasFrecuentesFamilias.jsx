import React,{useState} from 'react';
export default function PreguntasFrecuentesFamilias({preguntas=[]}){
 const [busqueda,setBusqueda]=useState('');
 const q=busqueda.trim().toLocaleLowerCase('es'),lista=(Array.isArray(preguntas)?preguntas:[]).filter(p=>p?.id&&p.publicada===true&&String(p.pregunta||'').toLocaleLowerCase('es').includes(q));
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Preguntas frecuentes</h3><label>Buscar pregunta <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label>{!lista.length&&<p>No hay preguntas publicadas que coincidan.</p>}{lista.map(p=><details key={p.id} style={{padding:10,borderBottom:'1px solid #d4af3760'}}><summary>{p.pregunta}</summary><p>{p.respuesta}</p></details>)}</section>;
}
