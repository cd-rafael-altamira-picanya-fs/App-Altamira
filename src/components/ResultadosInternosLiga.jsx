import React,{useEffect,useState} from 'react';
import {auth} from '../firebase.js';
import {propuestasExternas} from '../fuentes-escolares.js';
import {leerResultadosInternos,tablaResultadosInternos,claveResultadoInterno,validarResultadosInternos} from '../resultados-internos.js';
const serializar=p=>[p.jornada,p.local,p.visitante,p.golesLocal,p.golesVisitante].join(';');
export default function ResultadosInternosLiga({temporada,categoria,perfilId,puedeEditar,busqueda='',partidos=[],onDatos=()=>{}}){
 const [datos,setDatos]=useState(null),[texto,setTexto]=useState(''),[mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false),[previa,setPrevia]=useState(null),[seleccion,setSeleccion]=useState(null),[golLocal,setGolLocal]=useState(''),[golVisita,setGolVisita]=useState('');
 const endpoint='/api/historial-jugadores?'+new URLSearchParams({tipo:'resultados-internos-liga',temporada,categoria,...(perfilId?{perfilId}:{})});
 async function consultar(opciones={}){
  const token=await auth.currentUser?.getIdToken();
  if(!token)throw Error('Inicia sesión con una cuenta del club.');
  const r=await fetch(endpoint,{...opciones,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},cache:'no-store',credentials:'same-origin'});
  const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo consultar el archivo interno.');
  return d;
 }
 useEffect(()=>{let vivo=true;setDatos(null);setTexto('');setPrevia(null);setSeleccion(null);setGolLocal('');setGolVisita('');setMensaje('');
  consultar().then(d=>{if(vivo){setDatos(d);onDatos(d)}}).catch(e=>{if(vivo)setMensaje(e.message)});
  return()=>{vivo=false};
 },[temporada,categoria,perfilId]);
 const filas=datos?.registros||[],tabla=tablaResultadosInternos(filas);
 const propuestas=propuestasExternas({temporada,categoria,partidos,registros:filas});
 const filtrar=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(String(busqueda||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
 async function recargar(){setOcupado(true);setMensaje('');try{const d=await consultar();setDatos(d);onDatos(d);setPrevia(null)}catch(e){setMensaje(e.message)}finally{setOcupado(false)}}
 function revisar(){setMensaje('');try{
   const p=leerResultadosInternos(texto);setPrevia(p);
 }catch(e){setPrevia(null);setMensaje(e.message)}}
 async function guardar(){
   if(!datos||!previa||ocupado)return;
   setOcupado(true);setMensaje('');
   try{const d=await consultar({method:'POST',body:JSON.stringify({resultados:previa,revision:datos.revision})});setDatos(d);onDatos(d);setTexto('');setPrevia(null);setSeleccion(null);setGolLocal('');setGolVisita('');setMensaje('Resultados internos guardados. Las actas FFCV no se han modificado.');}
   catch(e){setMensaje(e.message)}finally{setOcupado(false)}
 }
 return <section className="card" style={{padding:14,display:'grid',gap:12,minWidth:0}}>
  <strong style={{color:'#f4d36a'}}>Clasificación interna del club · {temporada}</strong>
  <p className="info-card-sub">Competición formativa: FFCV no publica clasificación oficial. Esta tabla es no oficial y se basa exclusivamente en los marcadores facilitados por el club o contrastados con fuentes externas y confirmados por gestión. No incluye sanciones, goleadores ni tarjetas.</p>
  <button type="button" className="btn-rsvp" onClick={recargar} disabled={ocupado}>{ocupado?'Consultando…':'Actualizar resultados internos'}</button>
  {mensaje&&<p role="status">{mensaje}</p>}
  {datos&&<><p>{filas.length} partidos registrados · {tabla.length} equipos. Tabla provisional: 3 puntos por victoria, 1 por empate; desempate por diferencia de goles y goles a favor. Solo cuentan partidos registrados.</p>
  {tabla.length?<div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',whiteSpace:'nowrap'}}><thead><tr>{['Pos.','Equipo','PJ','PG','PE','PP','GF','GC','DG','Pts'].map(h=><th key={h} scope="col" style={{padding:6,color:'#f4d36a'}}>{h}</th>)}</tr></thead><tbody>{tabla.filter(p=>filtrar(p.equipo)).map(p=><tr key={p.equipo}>{[p.posicion,p.equipo,p.pj,p.pg,p.pe,p.pp,p.gf,p.gc,p.dg,p.pts].map((v,i)=><td key={i} style={{padding:6,borderTop:'1px solid #aa925b55',textAlign:i===1?'left':'center'}}>{v}</td>)}</tr>)}</tbody></table></div>:<p>Todavía no hay resultados confirmados. No se contabilizan los 0-0 de la FFCV.</p>}
  {filas.length>0&&<details><summary>Resultados registrados ({filas.length})</summary>{filas.map(p=><div key={claveResultadoInterno(p)} style={{padding:'8px 0',borderTop:'1px solid #aa925b55'}}>J{p.jornada} · {p.local} <strong>{p.golesLocal}–{p.golesVisitante}</strong> {p.visitante}{p.fuente&&<small style={{display:'block'}}>Fuente: {p.fuente} · {p.fechaFuente} · confirmada por gestión</small>}{puedeEditar&&<button type="button" className="btn-rsvp" onClick={()=>{setTexto(serializar(p));setPrevia(null)}}>Corregir</button>}</div>)}</details>}
  {puedeEditar&&<details open={filas.length===0?true:undefined}><summary style={{fontWeight:800,color:'#f4d36a'}}>Registrar marcadores (Directiva y entrenadores)</summary>
  {propuestas.length>0&&<div style={{display:'grid',gap:8,border:'1px solid #aa925b55',padding:10,borderRadius:10}}>
  <strong>Resultados externos · Futbuteo</strong>
  <small>Consulta del 29/12/2026, no en directo. Solo se ofrecen partidos con marcador publicado y coincidencia única con el calendario de la categoría. No se sustituyen resultados ya confirmados.</small>
  {propuestas.map(f=><div key={f.fuenteUrl}>
    <p>{f.fecha} · {f.hora} · J{f.jornadaFuente} (fuente) · {f.local} <strong>{f.golesLocal}–{f.golesVisitante}</strong> {f.visitante}</p>
    <small>{({disponible:'Coincide con el calendario FFCV',registrada:'Ya registrado',conflicto:'Discrepancia con marcador existente: revisar manualmente',ambigua:'Varias coincidencias: no se importa','sin-coincidencia':'Sin coincidencia única con el calendario cargado; no se importa'})[f.estado]}</small>
    {f.estado==='disponible'&&<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setTexto('');setSeleccion(null);setPrevia([f.fila]);setMensaje('Comprueba la propuesta de Futbuteo antes de confirmar.');}}>Preparar marcador externo</button>}
  </div>)}
  </div>}
  {partidos.length>0&&<div style={{display:'grid',gap:8}}>
  <strong>Registrar un partido</strong>
  <details><summary>Elegir encuentro disputado</summary>
   {partidos.slice(0,300).map((p,i)=><button type="button" className="btn-rsvp" key={i} style={{width:'100%',marginTop:6,whiteSpace:'normal'}} disabled={ocupado} onClick={()=>{setSeleccion(p);setTexto('');setPrevia(null);const r=filas.find(f=>claveResultadoInterno(f)===claveResultadoInterno(p));setGolLocal(r?String(r.golesLocal):'');setGolVisita(r?String(r.golesVisitante):'');}}>J{p.jornada} · {p.local} – {p.visitante}</button>)}
  </details>
  {seleccion&&<div style={{display:'grid',gap:8}}>
    <p>J{seleccion.jornada} · {seleccion.local} – {seleccion.visitante}</p>
    <label htmlFor="interno-local">Goles · {seleccion.local}</label>
    <input id="interno-local" type="number" inputMode="numeric" min="0" max="99" step="1" className="field-input" value={golLocal} onChange={e=>{setGolLocal(e.target.value);setPrevia(null)}} disabled={ocupado}/>
    <label htmlFor="interno-visita">Goles · {seleccion.visitante}</label>
    <input id="interno-visita" type="number" inputMode="numeric" min="0" max="99" step="1" className="field-input" value={golVisita} onChange={e=>{setGolVisita(e.target.value);setPrevia(null)}} disabled={ocupado}/>
    <button className="btn-rsvp" type="button" disabled={ocupado||!/^\d+$/.test(golLocal)||!/^\d+$/.test(golVisita)} onClick={()=>{try{setPrevia(validarResultadosInternos([{jornada:Number(seleccion.jornada),local:seleccion.local,visitante:seleccion.visitante,golesLocal:Number(golLocal),golesVisitante:Number(golVisita)}]));setMensaje('');}catch(e){setMensaje(e.message);setPrevia(null)}}}>Revisar marcador</button>
  </div>}
  </div>}
  <p>Para registrar varios partidos de una vez: una línea por partido: jornada;equipo local;equipo visitante;goles local;goles visitante. Usa siempre el mismo nombre para cada equipo y conserva la condición local/visitante. Admite varios partidos de una vez; un 0-0 real también se puede registrar.</p>
  {partidos.length>0&&<details><summary>Consultar nombres de los encuentros cargados desde FFCV</summary>{partidos.slice(0,300).map((p,i)=><div key={i} style={{margin:'8px 0'}}><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setTexto(t=>(t.trim()?t.trim()+'\n':'')+[p.jornada,p.local,p.visitante,'',''].join(';'));setPrevia(null)}}>J{p.jornada} · {p.local} – {p.visitante}</button></div>)}</details>}
  <label htmlFor="resultados-internos-texto">Resultados reales confirmados</label>
  <textarea id="resultados-internos-texto" className="field-input" rows={6} value={texto} onChange={e=>{setTexto(e.target.value);setPrevia(null)}} disabled={ocupado} style={{width:'100%',boxSizing:'border-box'}} placeholder="Jornada;Local;Visitante;Goles local;Goles visitante"/>
  <button type="button" className="btn-rsvp" onClick={revisar} disabled={!texto.trim()||ocupado}>Revisar antes de guardar</button>
  {previa&&<div><p>{previa.length} partidos preparados · {previa.filter(p=>filas.some(f=>claveResultadoInterno(f)===claveResultadoInterno(p))).length} actualizarán resultados existentes.</p>
    {previa.map(p=><p key={claveResultadoInterno(p)}>J{p.jornada} · {p.local} {p.golesLocal}–{p.golesVisitante} {p.visitante}{p.fuente&&<small> · {p.fuente} · no oficial</small>}</p>)}
    <button className="btn-rsvp" type="button" onClick={guardar} disabled={ocupado}>Confirmar y guardar marcadores reales</button></div>}
  </details>}</>}
 </section>;
}
