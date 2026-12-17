import React,{useState} from 'react';
import {auth} from './firebase';
import {fechaReto,temporadaReto,temporadaValidaReto,CATEGORIAS_RETOS} from '../server/retos-altamira.js';
import {categoriaConvocatoria} from '../server/convocatorias.js';
const campo={display:'block',width:'100%',boxSizing:'border-box',padding:9,background:'#193c65',color:'#fff',border:'1px solid #8199b7',borderRadius:8};
async function pedir(datos,post=false){
 const token=await auth.currentUser?.getIdToken();if(!token)throw Error('Inicia sesión con tu cuenta verificada.');
 const r=await fetch('/api/historial-jugadores'+(post?'':'?'+new URLSearchParams({tipo:'album-altamira',...datos})),{method:post?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,...(post?{'Content-Type':'application/json'}:{})},...(post?{body:JSON.stringify({action:'guardar-recuerdo-altamira',...datos})}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo consultar el álbum.');return d;
}
export default function AlbumAltamira({temporadaActual='2026/27',categoria='juvenil',gestion=false,partidos=[]}){
 const [temporada,setTemporada]=useState(temporadaActual),[partidoId,setPartidoId]=useState(''),[titulo,setTitulo]=useState(''),[comentario,setComentario]=useState(''),[confirmacion,setConfirmacion]=useState(false),[datos,setDatos]=useState(null),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const cat=categoriaConvocatoria(CATEGORIAS_RETOS[categoria]);
 const opciones=partidos.filter(p=>p?.id&&p.codActa&&p.fuenteActa==='Acta oficial FFCV'&&['jugado','jugados'].includes(p.estado)&&categoriaConvocatoria(p.categoria)===cat&&temporadaReto(fechaReto(p.fecha||p.fechaPartido||p.fechaISO))===temporada);
 const seleccion={temporada,categoria};
 const consultar=async()=>{if(ocupado)return;setOcupado(true);setMensaje('');try{const d=await pedir(seleccion);setDatos(d.registros||[]);}catch(e){setDatos(null);setMensaje(e.message);}finally{setOcupado(false);}};
 const guardar=async e=>{e.preventDefault();if(ocupado||!gestion||!confirmacion)return;setOcupado(true);setMensaje('');try{await pedir({...seleccion,partidoId,titulo,comentario,confirmacion},true);setTitulo('');setComentario('');setConfirmacion(false);setMensaje('Recuerdo conservado.');try{const d=await pedir(seleccion);setDatos(d.registros||[]);}catch(e){setDatos(null);setMensaje('Recuerdo conservado. No se pudo actualizar: '+e.message);}}catch(e){setMensaje(e.message);}finally{setOcupado(false);}};
 return <details className="premios-no-print" style={{padding:12,border:'1px solid #caaa35',borderRadius:12,background:'#102b4e',color:'#fff',margin:'12px 0'}}>
  <summary style={{color:'#f4d36a',fontWeight:800}}>📜 Álbum de recuerdos acreditados</summary>
  <p style={{fontSize:12}}>{CATEGORIAS_RETOS[categoria]} · recuerdos con acta oficial y valoración colectiva.</p>
  <label>Temporada<input disabled={ocupado} value={temporada} maxLength={7} onChange={e=>{setTemporada(e.target.value);setDatos(null);setPartidoId('');setConfirmacion(false);}} style={campo}/></label>
  <button type="button" disabled={ocupado||!temporadaValidaReto(temporada)} onClick={consultar} style={{...campo,margin:'10px 0'}}>Consultar recuerdos</button>
  {gestion&&<form onSubmit={guardar} style={{display:'grid',gap:8}}>
   <label>Encuentro<select disabled={ocupado} value={partidoId} onChange={e=>{setPartidoId(e.target.value);setConfirmacion(false);}} style={campo}><option value="">Selecciona un acta oficial</option>{opciones.map(p=><option key={p.id} value={String(p.id)}>{p.fecha} · {p.rival||'Encuentro'} · Acta {p.codActa}</option>)}</select></label>
   <label>Título<input disabled={ocupado} required minLength={3} maxLength={80} value={titulo} onChange={e=>{setTitulo(e.target.value);setConfirmacion(false);}} style={campo}/></label>
   <label>Valoración del equipo<textarea disabled={ocupado} required minLength={20} maxLength={300} value={comentario} onChange={e=>{setComentario(e.target.value);setConfirmacion(false);}} style={campo}/></label>
   <label><input disabled={ocupado} type="checkbox" checked={confirmacion} onChange={e=>setConfirmacion(e.target.checked)}/> Confirmo que es una valoración colectiva, sin nombres, datos personales o médicos.</label>
   <button type="submit" disabled={ocupado||!confirmacion||!partidoId||titulo.trim().length<3||comentario.trim().length<20} style={{...campo,borderColor:'#caaa35'}}>Conservar recuerdo</button>
  </form>}
  {mensaje&&<p role="status">{mensaje}</p>}
  {datos!==null&&<div>{datos.length?datos.map(r=><article key={r.id} style={{padding:10,margin:'8px 0',border:'1px solid #caaa35',borderRadius:9,background:'#193c65',overflowWrap:'anywhere'}}><strong style={{color:'#f4d36a'}}>{r.titulo}</strong><p>{r.fecha} · Altamira {r.gf}–{r.gc} {r.rival}</p><small>Acta {r.acta}</small><p style={{fontSize:13}}>{r.comentario}</p></article>):<p>No hay recuerdos conservados.</p>}</div>}
  <small>Los recuerdos no sustituyen al acta. La carga de fotografías permanece deshabilitada hasta comprobar las autorizaciones y el almacenamiento privado.</small>
 </details>;
}
