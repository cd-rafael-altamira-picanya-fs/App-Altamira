import {plazoAgradecimientoCumpleanos} from '../utils/cumpleanosAltamira.js';
import './CumpleanosPanel.css';
import React,{useState,useRef,useEffect} from 'react';
export default function MisCumpleanos({usuario,perfil,gestion=false,vista='recuerdos'}){
 const [ahora,setAhora]=useState(()=>new Date());
 useEffect(()=>{const actualizar=()=>setAhora(new Date());const timer=setInterval(actualizar,15000);window.addEventListener('focus',actualizar);return()=>{clearInterval(timer);window.removeEventListener('focus',actualizar);};},[]);
 const consultaActiva=useRef(false),enviosActivos=useRef(new Set());
 const [datos,setDatos]=useState(null),[cargando,setCargando]=useState(false),[error,setError]=useState('');
 const [agradecidos,setAgradecidos]=useState({});
 const [apartado,setApartado]=useState('recibidas'),[salida,setSalida]=useState(null),[errorSalida,setErrorSalida]=useState(''),[cargandoSalida,setCargandoSalida]=useState(false),[leidos,setLeidos]=useState([]);
 const claveLectura='altamira:agradecimientos-leidos:'+encodeURIComponent(String(usuario?.uid||''))+':'+encodeURIComponent(String(gestion?perfil?.gestionProfileId:perfil?.id));
 const peticionSalida=useRef(null);
 useEffect(()=>{try{setLeidos(JSON.parse(localStorage.getItem(claveLectura)||'[]').filter(x=>typeof x==='string'));}catch{setLeidos([]);}},[claveLectura]);
 const nuevos=(salida?.avisos||[]).filter(a=>!leidos.includes(a.id)).length;
 function marcarLeidos(avisos=salida?.avisos||[]){setLeidos(prev=>{const ids=[...new Set([...prev,...avisos.map(a=>a.id)])].slice(-200);try{localStorage.setItem(claveLectura,JSON.stringify(ids));}catch{}return ids;});}
 async function cargarSalida(){
  if(!usuario||(!gestion&&!perfil?.id)||peticionSalida.current)return;
  const control=new AbortController();peticionSalida.current=control;setCargandoSalida(true);setErrorSalida('');
  try{const token=await usuario.getIdToken();
   const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores?'+new URLSearchParams({tipo:'avisos-cumpleanos',perfilId:String(perfil.id)}),{method:gestion?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:control.signal,headers:{Authorization:'Bearer '+token,...(gestion?{'Content-Type':'application/json'}:{})},...(gestion?{body:JSON.stringify({action:'birthday-notices'})}:{})});
   const d=await r.json();if(!r.ok||!d.ok||!Array.isArray(d.avisos)||!Array.isArray(d.enviadas))throw Error();
   if(!control.signal.aborted)setSalida(d);
  }catch{if(!control.signal.aborted)setErrorSalida('No se pudo consultar el buzón.');}finally{if(peticionSalida.current===control){peticionSalida.current=null;setCargandoSalida(false);}}
 }
 useEffect(()=>{if(vista!=='buzon')return;void cargar();void cargarSalida();return()=>{peticionSalida.current?.abort();peticionSalida.current=null;};},[claveLectura,vista]);
 useEffect(()=>{if(apartado==='agradecimientos'&&salida)marcarLeidos(salida.avisos);},[apartado,salida]);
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
 {vista==='buzon'&&<div className="celebra-buzon-tabs" role="group" aria-label="Apartados del buzón">{[['recibidas','Felicitaciones recibidas'],['enviadas','Felicitaciones enviadas'],['agradecimientos','Agradecimientos recibidos']].map(([id,titulo])=><button type="button" key={id} aria-pressed={apartado===id} onClick={()=>{setApartado(id);if(id==='recibidas')void cargar();else void cargarSalida();}}>{titulo}{id==='agradecimientos'&&nuevos>0&&<span className="celebra-nuevos" aria-label={nuevos+' nuevos'}>{nuevos}</span>}</button>)}</div>}
 {(vista!=='buzon'||apartado==='recibidas')&&<>
 <button type="button" className="btn-rsvp" onClick={()=>cargar()} disabled={cargando}>{cargando?'Consultando…':'Ver mis felicitaciones'}</button>
 {error&&<p role="alert">{error}</p>}
 {datos?.cumpleanos?.length===0&&<p>Aún no tienes felicitaciones.</p>}
 {datos?.limiteAlcanzado&&datos.nextCursor&&<button type="button" className="btn-rsvp" disabled={cargando} onClick={()=>cargar(datos.nextCursor)}>Cargar más felicitaciones</button>}
 {datos?.cumpleanos?.map(g=><article key={g.dia}><h4>{g.dia.slice(0,4)} · {g.total} felicitaciones</h4>{plazoAgradecimientoCumpleanos(g.dia,ahora)?<button type="button" className="btn-primary" disabled={!!agradecidos[g.dia]} onClick={()=>agradecer(g.dia)}>{agradecidos[g.dia]||'Agradecer a todos'}</button>:<small>Plazo de agradecimiento finalizado.</small>}<button type="button" className="btn-rsvp" onClick={()=>{const mensaje='¡Muchas gracias, familia Altamira, por todas vuestras felicitaciones! 💙💛';window.open('https://wa.me/?text='+encodeURIComponent(mensaje),'_blank','noopener,noreferrer');}}>Compartir agradecimiento por WhatsApp</button><p>{Object.entries(g.reacciones).map(([r,n])=>r+' '+n).join(' · ')}</p>{vista==='buzon'&&g.mensajes.map((m,i)=><p key={i}>{m.reaccion} {m.mensaje}</p>)}</article>)}
 </>}
 {vista==='buzon'&&apartado!=='recibidas'&&<>
 <button type="button" disabled={cargandoSalida} onClick={cargarSalida}>{cargandoSalida?'Consultando…':'Actualizar buzón'}</button>
 {errorSalida&&<p role="alert">{errorSalida}</p>}
 {apartado==='enviadas'&&salida&&<>{!salida.enviadas.length&&<p>Aún no has enviado felicitaciones.</p>}{salida.enviadas.map(e=><article className="celebra-buzon-mensaje" key={e.id}><strong>{e.nombre}</strong><small>{e.dia.split('-').reverse().join('/')}</small><p>{e.reaccion} {e.mensaje}</p><small>{e.estado==='visible'?'Enviada':e.estado==='rechazada'?'No publicada':'Pendiente de moderación'}</small></article>)}</>}
 {apartado==='agradecimientos'&&salida&&<>{!salida.avisos.length&&<p>Aún no has recibido agradecimientos.</p>}{salida.avisos.map(a=><article className="celebra-buzon-mensaje" key={a.id}><strong>{a.nombre||'Compañero del club'}</strong><small>{a.dia.split('-').reverse().join('/')}</small><p>{a.mensaje}</p></article>)}</>}
 {salida?.limiteAlcanzado&&<small>Se muestran hasta 100 felicitaciones enviadas.</small>}
 </>}
 </section>;
}

