import React,{useEffect,useState} from 'react';
import {auth} from '../firebase.js';
import {leerResultadosInternos,tablaResultadosInternos,claveResultadoInterno} from '../resultados-internos.js';
const serializar=p=>[p.jornada,p.local,p.visitante,p.golesLocal,p.golesVisitante].join(';');
export default function ResultadosInternosLiga({temporada,categoria,puedeEditar,busqueda='',partidos=[],onDatos=()=>{}}){
 const [datos,setDatos]=useState(null),[texto,setTexto]=useState(''),[mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false),[previa,setPrevia]=useState(null);
 const endpoint='/api/historial-jugadores?'+new URLSearchParams({tipo:'resultados-internos-liga',temporada,categoria});
 async function consultar(opciones={}){
  const token=await auth.currentUser?.getIdToken();
  if(!token)throw Error('Inicia sesión con una cuenta del club.');
  const r=await fetch(endpoint,{...opciones,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},cache:'no-store',credentials:'same-origin'});
  const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo consultar el archivo interno.');
  return d;
 }
 useEffect(()=>{let vivo=true;setDatos(null);setTexto('');setPrevia(null);setMensaje('');
  consultar().then(d=>{if(vivo){setDatos(d);onDatos(d)}}).catch(e=>{if(vivo)setMensaje(e.message)});
  return()=>{vivo=false};
 },[temporada,categoria]);
 const filas=datos?.registros||[],tabla=tablaResultadosInternos(filas);
 const filtrar=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(String(busqueda||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
 async function recargar(){setOcupado(true);setMensaje('');try{const d=await consultar();setDatos(d);onDatos(d);setPrevia(null)}catch(e){setMensaje(e.message)}finally{setOcupado(false)}}
 function revisar(){setMensaje('');try{
   const p=leerResultadosInternos(texto);setPrevia(p);
 }catch(e){setPrevia(null);setMensaje(e.message)}}
 async function guardar(){
   if(!datos||!previa||ocupado)return;
   setOcupado(true);setMensaje('');
   try{const d=await consultar({method:'POST',body:JSON.stringify({resultados:previa,revision:datos.revision})});setDatos(d);onDatos(d);setTexto('');setPrevia(null);setMensaje('Resultados internos guardados. Las actas FFCV no se han modificado.');}
   catch(e){setMensaje(e.message)}finally{setOcupado(false)}
 }
 return <section className="card" style={{padding:14,display:'grid',gap:12,minWidth:0}}>
  <strong style={{color:'#f4d36a'}}>Clasificación interna del club · {temporada}</strong>
  <p className="info-card-sub">Competición formativa: FFCV no publica clasificación oficial. Esta tabla es no oficial y se basa exclusivamente en los marcadores facilitados y confirmados por el club. No incluye sanciones, goleadores ni tarjetas.</p>
  <button type="button" className="btn-rsvp" onClick={recargar} disabled={ocupado}>{ocupado?'Consultando…':'Actualizar resultados internos'}</button>
  {mensaje&&<p role="status">{mensaje}</p>}
  {datos&&<><p>{filas.length} partidos registrados · {tabla.length} equipos. Tabla provisional: 3 puntos por victoria, 1 por empate; desempate por diferencia de goles y goles a favor. Solo cuentan partidos registrados.</p>
  {tabla.length?<div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',whiteSpace:'nowrap'}}><thead><tr>{['Pos.','Equipo','PJ','PG','PE','PP','GF','GC','DG','Pts'].map(h=><th key={h} scope="col" style={{padding:6,color:'#f4d36a'}}>{h}</th>)}</tr></thead><tbody>{tabla.filter(p=>filtrar(p.equipo)).map(p=><tr key={p.equipo}>{[p.posicion,p.equipo,p.pj,p.pg,p.pe,p.pp,p.gf,p.gc,p.dg,p.pts].map((v,i)=><td key={i} style={{padding:6,borderTop:'1px solid #aa925b55',textAlign:i===1?'left':'center'}}>{v}</td>)}</tr>)}</tbody></table></div>:<p>Todavía no hay resultados confirmados. No se contabilizan los 0-0 de la FFCV.</p>}
  {filas.length>0&&<details><summary>Resultados registrados ({filas.length})</summary>{filas.map(p=><div key={claveResultadoInterno(p)} style={{padding:'8px 0',borderTop:'1px solid #aa925b55'}}>J{p.jornada} · {p.local} <strong>{p.golesLocal}–{p.golesVisitante}</strong> {p.visitante}{puedeEditar&&<button type="button" className="btn-rsvp" onClick={()=>{setTexto(serializar(p));setPrevia(null)}}>Corregir</button>}</div>)}</details>}
  {puedeEditar&&<details open={filas.length===0?true:undefined}><summary style={{fontWeight:800,color:'#f4d36a'}}>Registrar marcadores (Directiva y entrenadores)</summary>
  <p>Una línea por partido: jornada;equipo local;equipo visitante;goles local;goles visitante. Usa siempre el mismo nombre para cada equipo y conserva la condición local/visitante. Admite varios partidos de una vez; un 0-0 real también se puede registrar.</p>
  {partidos.length>0&&<details><summary>Consultar nombres de los encuentros cargados desde FFCV</summary>{partidos.slice(0,300).map((p,i)=><div key={i} style={{margin:'8px 0'}}><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setTexto(t=>(t.trim()?t.trim()+'\n':'')+[p.jornada,p.local,p.visitante,'',''].join(';'));setPrevia(null)}}>J{p.jornada} · {p.local} – {p.visitante}</button></div>)}</details>}
  <label htmlFor="resultados-internos-texto">Resultados reales confirmados</label>
  <textarea id="resultados-internos-texto" className="field-input" rows={6} value={texto} onChange={e=>{setTexto(e.target.value);setPrevia(null)}} disabled={ocupado} style={{width:'100%',boxSizing:'border-box'}} placeholder="Jornada;Local;Visitante;Goles local;Goles visitante"/>
  <button type="button" className="btn-rsvp" onClick={revisar} disabled={!texto.trim()||ocupado}>Revisar antes de guardar</button>
  {previa&&<div><p>{previa.length} partidos preparados · {previa.filter(p=>filas.some(f=>claveResultadoInterno(f)===claveResultadoInterno(p))).length} actualizarán resultados existentes.</p>
    {previa.map(p=><p key={claveResultadoInterno(p)}>J{p.jornada} · {p.local} {p.golesLocal}–{p.golesVisitante} {p.visitante}</p>)}
    <button className="btn-rsvp" type="button" onClick={guardar} disabled={ocupado}>Confirmar y guardar marcadores reales</button></div>}
  </details>}</>}
 </section>;
}
