import React,{useEffect,useState} from 'react';
import {auth} from '../firebase.js';
import {modoCompeticion,temporadaLigaValida} from '../resultados-internos.js';
export async function leerLigaInterna(tipo,params={},body){
 const token=await auth.currentUser?.getIdToken();
 if(!token)throw Error('Inicia sesión con una cuenta del club.');
 const r=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo,...params}),{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},cache:'no-store',credentials:'same-origin',...(body?{body:JSON.stringify(body)}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo consultar la configuración interna.');
 return d;
}
export default function NormativaLiga({datos,alActualizar,temporadaActual}){
 const [temporada,setTemporada]=useState(temporadaActual),[categoria,setCategoria]=useState('benjamin'),[modo,setModo]=useState('pendiente'),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const actual=modoCompeticion(temporada,categoria,datos?.reglas);
 useEffect(()=>{setModo(actual);setMensaje('')},[temporada,categoria,actual]);
 const editable=temporadaLigaValida(temporada)&&temporada!=='2026/27';
 async function actualizar(){setOcupado(true);setMensaje('');try{alActualizar(await leerLigaInterna('normativa-liga-interna'));}catch(e){setMensaje(e.message)}finally{setOcupado(false)}}
 async function guardar(){if(!datos||!editable||ocupado)return;setOcupado(true);setMensaje('');try{alActualizar(await leerLigaInterna('normativa-liga-interna',{}, {temporada,categoria,modo,revision:datos.revision}));setMensaje('Normativa guardada. No modifica actas ni resultados históricos.');}catch(e){setMensaje(e.message)}finally{setOcupado(false)}}
 return <details className="card" style={{padding:14,display:'grid',gap:8}}>
  <summary style={{color:'#f4d36a',fontWeight:800,minHeight:44,cursor:'pointer'}}>Normativa por temporada · Directiva</summary>
  <p>La 2026/27 se mantiene según las circulares FFCV 31 y 41. Configura las futuras temporadas únicamente cuando se confirme su normativa. No cambia los códigos de competición ni sincroniza calendarios nuevos.</p>
  <label htmlFor="normativa-temporada">Temporada</label><input id="normativa-temporada" className="field-input" type="text" value={temporada} onChange={e=>setTemporada(e.target.value)} placeholder="2027/28" maxLength={7} disabled={ocupado}/>
  <div role="group" aria-label="Categoría de normativa" style={{display:'flex',flexWrap:'wrap',gap:8}}>{[['benjamin','Benjamín'],['alevin','Alevín']].map(([k,n])=><button type="button" className="btn-rsvp" key={k} aria-pressed={categoria===k} disabled={ocupado} onClick={()=>setCategoria(k)}>{n}</button>)}</div>
  <p>Configuración guardada: {actual==='formativa'?'Formativa · clasificación interna':actual==='oficial'?'Competición oficial':'Pendiente de confirmación'}</p>
  {editable&&<fieldset style={{border:'1px solid #aa925b',borderRadius:8,padding:10}}><legend>Tipo de competición</legend>{[['pendiente','Pendiente de confirmación'],['formativa','Formativa (resultados internos)'],['oficial','Oficial (resultados FFCV)']].map(([k,n])=><label key={k} style={{display:'flex',alignItems:'center',gap:10,minHeight:44}}><input type="radio" name="modo-liga-interna" value={k} checked={modo===k} onChange={()=>setModo(k)} disabled={ocupado}/>{n}</label>)}</fieldset>}
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="btn-rsvp" disabled={ocupado} onClick={actualizar}>Consultar normativa</button><button type="button" className="btn-rsvp" disabled={!datos||!editable||ocupado||actual===modo} onClick={guardar}>Guardar normativa</button></div>
  {mensaje&&<p role="status">{mensaje}</p>}
 </details>;
}
