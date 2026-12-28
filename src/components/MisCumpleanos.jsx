import {plazoAgradecimientoCumpleanos} from '../utils/cumpleanosAltamira.js';
import './CumpleanosPanel.css';
import React,{useState,useRef,useEffect} from 'react';
export default function MisCumpleanos({usuario,perfil,gestion=false,vista='recuerdos'}){
 const [ahora,setAhora]=useState(()=>new Date());
 useEffect(()=>{const actualizar=()=>setAhora(new Date());const timer=setInterval(actualizar,15000);window.addEventListener('focus',actualizar);return()=>{clearInterval(timer);window.removeEventListener('focus',actualizar);};},[]);
 const consultaActiva=useRef(false),enviosActivos=useRef(new Set());
 const [datos,setDatos]=useState(null),[cargando,setCargando]=useState(false),[error,setError]=useState('');
 const [agradecidos,setAgradecidos]=useState({});
 async function gestionFetch(action,extra,token){
 return fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,...extra})});
 }
 async function agradecer(dia){
  if(!plazoAgradecimientoCumpleanos(dia)||!usuario||(!gestion&&!perfil?.id)||agradecidos[dia]||enviosActivos.current.has(dia))return;
  enviosActivos.current.add(dia);
  setError('');setAgradecidos(p=>({...p,[dia]:'Enviando…'}));
  try{
   const token=await usuario.getIdToken();
   const r=gestion?await gestionFetch('birthday-thanks',{dia},token):await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'agradecer-cumpleanos',perfilId:String(perfil.id),dia})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();
   setAgradecidos(p=>({...p,[dia]:d.duplicado?'Ya agradeciste estas felicitaciones':'¡Agradecimiento guardado!'}));
  }catch{setAgradecidos(p=>({...p,[dia]:''}));setError('No se pudo guardar el agradecimiento.');}finally{enviosActivos.current.delete(dia);}
 }
 async function cargar(cursor){
  if(!usuario||(!gestion&&!perfil?.id)||cargando||consultaActiva.current)return;
  consultaActiva.current=true;
  setCargando(true);setError('');
  try{
   const token=await usuario.getIdToken();
   const r=gestion?await gestionFetch('birthday-history',{cursor},token):await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mis-cumpleanos',perfilId:String(perfil.id),...(cursor?{cursor}:{})}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
   const d=await r.json();if(!r.ok||!d.ok||!Array.isArray(d.cumpleanos)||d.cumpleanos.some(g=>!g||typeof g.dia!=='string'||!Array.isArray(g.mensajes)||!g.reacciones||typeof g.total!=='number'))throw Error();setDatos(prev=>{if(!cursor||!prev)return d;const grupos=new Map(prev.cumpleanos.map(g=>[g.dia,g]));for(const g of d.cumpleanos){const p=grupos.get(g.dia);grupos.set(g.dia,p?{...g,total:p.total+g.total,mensajes:[...p.mensajes,...g.mensajes],reacciones:Object.fromEntries([...new Set([...Object.keys(p.reacciones),...Object.keys(g.reacciones)])].map(k=>[k,(p.reacciones[k]||0)+(g.reacciones[k]||0)]))}:g);}return {...d,cumpleanos:[...grupos.values()].sort((a,b)=>b.dia.localeCompare(a.dia))};});
  }catch{setError('No se pudo consultar el historial.');}finally{consultaActiva.current=false;setCargando(false);}
 }
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>{vista==='buzon'?'💌 Mi buzón':'📖 Mis recuerdos'}</h3>
 <button type="button" className="btn-rsvp" onClick={()=>cargar()} disabled={cargando}>{cargando?'Consultando…':'Ver mis felicitaciones'}</button>
 {error&&<p role="alert">{error}</p>}
 {datos?.cumpleanos?.length===0&&<p>Aún no tienes felicitaciones.</p>}
 {datos?.limiteAlcanzado&&datos.nextCursor&&<button type="button" className="btn-rsvp" disabled={cargando} onClick={()=>cargar(datos.nextCursor)}>Cargar más felicitaciones</button>}
 {datos?.cumpleanos?.map(g=><article key={g.dia}><h4>{g.dia.slice(0,4)} · {g.total} felicitaciones</h4>{plazoAgradecimientoCumpleanos(g.dia,ahora)?<button type="button" className="btn-primary" disabled={!!agradecidos[g.dia]} onClick={()=>agradecer(g.dia)}>{agradecidos[g.dia]||'Agradecer a todos'}</button>:<small>Plazo de agradecimiento finalizado.</small>}<button type="button" className="btn-rsvp" onClick={()=>{const mensaje='¡Muchas gracias, familia Altamira, por todas vuestras felicitaciones! 💙💛';window.open('https://wa.me/?text='+encodeURIComponent(mensaje),'_blank','noopener,noreferrer');}}>Compartir agradecimiento por WhatsApp</button><p>{Object.entries(g.reacciones).map(([r,n])=>r+' '+n).join(' · ')}</p>{vista==='buzon'&&g.mensajes.map((m,i)=><p key={i}>{m.reaccion} {m.mensaje}</p>)}</article>)}
 </section>;
}
