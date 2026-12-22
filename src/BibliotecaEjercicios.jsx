import ClubSelect from './components/ClubSelect.jsx';
import React,{useState} from 'react';
import {ejercicios,buscarEjercicios,categoriaEjercicio,incorporarEjercicio} from './bibliotecaEjercicios.js';

const campo={width:'100%',boxSizing:'border-box',minHeight:42,padding:8,borderRadius:8,border:'1px solid #8199b7',background:'#193c65',color:'#fff'};
const categorias=['Benjamín','Alevín','Juvenil','Valenta'];
const objetivos=[...new Set(ejercicios.map(e=>e.objetivo))].sort((a,b)=>a.localeCompare(b,'es'));

export default function BibliotecaEjercicios({plan={},onIncorporar,ocupado=false}){
 const [categoria,setCategoria]=useState('');
 const [texto,setTexto]=useState('');
 const [objetivo,setObjetivo]=useState('');
 const [dificultad,setDificultad]=useState('');
 const [duracion,setDuracion]=useState('');
 const [mensaje,setMensaje]=useState('');
 const catSesion=categoriaEjercicio(plan.categoria);
 const filtroCategoria=categoria||catSesion;
 const lista=buscarEjercicios({categoria:filtroCategoria,objetivo,dificultad,texto,duracionMaxima:duracion?Number(duracion):Infinity});
 const agregar=id=>{
  const resultado=incorporarEjercicio(plan,id);
  if(resultado.error){setMensaje(resultado.error);return;}
  onIncorporar(resultado.plan);
  setMensaje('Ejercicio añadido al borrador de la sesión. Revisa la descripción y el desglose de minutos antes de guardar.');
 };
 return <details style={{border:'1px solid #caaa35',background:'#102b4e',color:'#fff',borderRadius:12,padding:12}}>
  <summary style={{color:'#f4d36a',fontWeight:800,cursor:'pointer'}}>📚 Biblioteca de ejercicios de fútbol sala</summary>
  <p style={{fontSize:12,color:'#fff'}}>Busca ejercicios y añádelos a la descripción de la sesión. Ajusta la intensidad, los descansos y el espacio al grupo.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,140px),1fr))',gap:8}}>
   <label style={{color:'#fff'}}>Categoría<ClubSelect style={campo} value={categoria} onChange={e=>{setCategoria(e.target.value);setMensaje('');}}><option value="">{catSesion?'De la sesión: '+catSesion:'Todas'}</option>{categorias.map(c=><option key={c}>{c}</option>)}</ClubSelect></label>
   <label style={{color:'#fff'}}>Objetivo<ClubSelect style={campo} value={objetivo} onChange={e=>setObjetivo(e.target.value)}><option value="">Todos</option>{objetivos.map(o=><option key={o}>{o}</option>)}</ClubSelect></label>
   <label style={{color:'#fff'}}>Dificultad<ClubSelect style={campo} value={dificultad} onChange={e=>setDificultad(e.target.value)}><option value="">Todas</option>{['Inicial','Media','Avanzada'].map(d=><option key={d}>{d}</option>)}</ClubSelect></label>
   <label style={{color:'#fff'}}>Duración máxima<ClubSelect style={campo} value={duracion} onChange={e=>setDuracion(e.target.value)}><option value="">Cualquiera</option>{[8,10,12,15,20].map(n=><option key={n} value={n}>{n} min</option>)}</ClubSelect></label>
   <label style={{color:'#fff',gridColumn:'1/-1'}}>Buscar<input style={campo} value={texto} onChange={e=>setTexto(e.target.value)} placeholder="Pases, defensa, finalización…"/></label>
  </div>
  <p style={{fontSize:12,color:'#fff'}}>{lista.length} ejercicios disponibles. {catSesion?'Sesión: '+catSesion:'Selecciona una categoría oficial en el formulario para incorporar ejercicios.'}</p>
  <div style={{display:'grid',gap:8}}>
   {lista.map(e=><article key={e.id} style={{padding:10,border:'1px solid #547092',borderRadius:9,background:'#193c65'}}>
    <strong style={{color:'#f4d36a'}}>{e.nombre}</strong>
    <p style={{fontSize:12,color:'#fff',margin:'5px 0'}}>{e.objetivo} · {e.dificultad} · {e.duracion} min</p>
    <small style={{display:'block',color:'#dbeafe'}}>{e.categorias.join(' · ')}</small>
    <p style={{fontSize:13,color:'#fff'}}>{e.instrucciones}</p>
    <button type="button" className="btn-rsvp" disabled={ocupado||Boolean(incorporarEjercicio(plan,e.id).error)} onClick={()=>agregar(e.id)} style={{minHeight:42,width:'100%'}}>Añadir a la sesión</button>
    {catSesion&&e.categorias.includes(catSesion)&&incorporarEjercicio(plan,e.id).error&&<small style={{display:'block',color:'#dbeafe'}}>{incorporarEjercicio(plan,e.id).error}</small>}
   </article>)}
  </div>
  {!lista.length&&<p style={{color:'#fff'}}>No hay ejercicios con estos filtros.</p>}
  {mensaje&&<p role="status" style={{color:'#fff'}}>{mensaje}</p>}
  <small style={{color:'#dbeafe'}}>Se conserva el texto de la sesión. El guardado se realiza con el botón del formulario; los minutos de las fases se revisan manualmente.</small>
 </details>;
}
