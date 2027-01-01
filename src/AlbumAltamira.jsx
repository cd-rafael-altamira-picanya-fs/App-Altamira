import ClubSelect from './components/ClubSelect.jsx';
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
async function compactarFoto(file){
 if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>15*1024*1024)throw Error('Selecciona una fotografía JPEG, PNG o WebP de hasta 15 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('No se pudo abrir la fotografía.'));img.src=url;});
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>50000000)throw Error('Resolución de fotografía no admitida.');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)throw Error('No se pudo preparar la fotografía.');
  for(const lado of [1000,800,600,480]){
   const escala=Math.min(1,lado/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*escala));canvas.height=Math.max(1,Math.round(img.naturalHeight*escala));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const calidad of [0.82,0.65,0.5,0.35]){
    const resultado=canvas.toDataURL('image/jpeg',calidad);
    if(resultado.startsWith('data:image/jpeg;base64,')&&resultado.length-23<=136536)return resultado;
   }
  }
  throw Error('No se pudo reducir la fotografía a 100 KiB.');
 }finally{URL.revokeObjectURL(url);}
}
async function pedirFoto(datos,accion){
 const token=await auth.currentUser?.getIdToken();if(!token)throw Error('Inicia sesión con tu cuenta verificada.');
 const r=await fetch('/api/historial-jugadores'+(accion?'':'?'+new URLSearchParams({tipo:'foto-album-altamira',...datos})),{method:accion?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,...(accion?{'Content-Type':'application/json'}:{})},...(accion?{body:JSON.stringify({action:accion,...datos})}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo completar la operación de fotografía.');return d;
}
function FotoRecuerdo({temporada,categoria,recuerdo,gestion}){
 const [disponible,setDisponible]=useState(recuerdo.fotoDisponible===true),[imagen,setImagen]=useState(''),[borrador,setBorrador]=useState(''),[confirmado,setConfirmado]=useState(false),[retirada,setRetirada]=useState(false),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const datos={temporada,categoria,recuerdoId:recuerdo.id};
 const elegir=async e=>{const file=e.target.files?.[0];e.target.value='';setBorrador('');setConfirmado(false);if(!file)return;setOcupado(true);setMensaje('');try{setBorrador(await compactarFoto(file));}catch(err){setMensaje(err.message);}finally{setOcupado(false);}};
 const ver=async()=>{if(ocupado)return;setOcupado(true);setMensaje('');try{const d=await pedirFoto(datos);if(typeof d.jpeg!=='string'||! /^[A-Za-z0-9+/]+={0,2}$/.test(d.jpeg)||d.jpeg.length>136536)throw Error('Fotografía no válida.');setImagen('data:image/jpeg;base64,'+d.jpeg);}catch(e){setImagen('');setMensaje(e.message);}finally{setOcupado(false);}};
 const guardar=async()=>{if(ocupado||!gestion||!borrador||!confirmado)return;setOcupado(true);setMensaje('');try{await pedirFoto({...datos,jpeg:borrador.split(',')[1],confirmacion:true,autorizacionComprobada:true},'guardar-foto-album-altamira');setDisponible(true);setImagen(borrador);setBorrador('');setMensaje('Fotografía guardada.');}catch(e){setMensaje(e.message);}finally{setOcupado(false);setConfirmado(false);}};
 const archivar=async()=>{if(ocupado||!gestion||!retirada)return;setOcupado(true);setMensaje('');try{await pedirFoto({...datos,confirmacion:true},'archivar-foto-album-altamira');setDisponible(false);setImagen('');setMensaje('Fotografía retirada del álbum. Se conserva archivada.');}catch(e){setMensaje(e.message);}finally{setOcupado(false);setRetirada(false);}};
 return <div style={{display:'grid',gap:7,marginTop:8}}>
  {disponible&&<button type="button" disabled={ocupado} onClick={imagen?()=>setImagen(''):ver} style={campo}>{imagen?'Ocultar fotografía':'📷 Ver fotografía'}</button>}
  {imagen&&<img src={imagen} alt={'Recuerdo deportivo: '+recuerdo.titulo} style={{width:'100%',maxHeight:420,objectFit:'contain',borderRadius:8}}/>}
  {gestion&&!disponible&&<details><summary style={{color:'#f4d36a'}}>Añadir fotografía autorizada</summary><p style={{fontSize:12}}>Una imagen por recuerdo. Se comprime en tu móvil sin guardar el original ni sus metadatos. Comprueba los derechos de imagen de todas las personas identificables antes de guardar.</p><input type="file" accept="image/jpeg,image/png,image/webp" disabled={ocupado} onChange={elegir} aria-label="Seleccionar fotografía del recuerdo" style={campo}/>
   {borrador&&<><img src={borrador} alt="Vista previa de la fotografía" style={{width:'100%',maxHeight:300,objectFit:'contain',borderRadius:8}}/><label><input type="checkbox" checked={confirmado} disabled={ocupado} onChange={e=>setConfirmado(e.target.checked)}/> He comprobado que todas las personas identificables tienen autorización válida para mostrar esta imagen dentro del club.</label><button type="button" disabled={ocupado||!confirmado} onClick={guardar} style={campo}>Guardar fotografía</button></>}
  </details>}
  {gestion&&disponible&&<details><summary>Retirar fotografía</summary><label><input type="checkbox" checked={retirada} disabled={ocupado} onChange={e=>setRetirada(e.target.checked)}/> Confirmo que debe dejar de mostrarse.</label><button type="button" disabled={ocupado||!retirada} onClick={archivar} style={campo}>Retirar del álbum</button></details>}
  {mensaje&&<p role="status">{mensaje}</p>}
 </div>;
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
   <label>Encuentro<ClubSelect disabled={ocupado} value={partidoId} onChange={e=>{setPartidoId(e.target.value);setConfirmacion(false);}}><option value="">Selecciona un acta oficial</option>{opciones.map(p=><option key={p.id} value={String(p.id)}>{p.fecha} · {p.rival||'Encuentro'} · Acta {p.codActa}</option>)}</ClubSelect></label>
   <label>Título<input disabled={ocupado} required minLength={3} maxLength={80} value={titulo} onChange={e=>{setTitulo(e.target.value);setConfirmacion(false);}} style={campo}/></label>
   <label>Valoración del equipo<textarea disabled={ocupado} required minLength={20} maxLength={300} value={comentario} onChange={e=>{setComentario(e.target.value);setConfirmacion(false);}} style={campo}/></label>
   <label><input disabled={ocupado} type="checkbox" checked={confirmacion} onChange={e=>setConfirmacion(e.target.checked)}/> Confirmo que es una valoración colectiva, sin nombres, datos personales o médicos.</label>
   <button type="submit" disabled={ocupado||!confirmacion||!partidoId||titulo.trim().length<3||comentario.trim().length<20} style={{...campo,borderColor:'#caaa35'}}>Conservar recuerdo</button>
  </form>}
  {mensaje&&<p role="status">{mensaje}</p>}
  {datos!==null&&<div>{datos.length?datos.map(r=><article key={r.id} style={{padding:10,margin:'8px 0',border:'1px solid #caaa35',borderRadius:9,background:'#193c65',overflowWrap:'anywhere'}}><strong style={{color:'#f4d36a'}}>{r.titulo}</strong><p>{r.fecha} · Altamira {r.gf}–{r.gc} {r.rival}</p><small>Acta {r.acta}</small><p style={{fontSize:13}}>{r.comentario}</p><FotoRecuerdo key={temporada+':'+categoria+':'+r.id} temporada={temporada} categoria={categoria} recuerdo={r} gestion={gestion}/></article>):<p>No hay recuerdos conservados.</p>}</div>}
  <small>Los recuerdos no sustituyen al acta. Las fotografías autorizadas se cargan individualmente y solo se muestran a miembros del club con ficha deportiva vinculada o a Directiva. Límite: 200 fotografías de hasta 100 KiB.</small>
 </details>;
}
