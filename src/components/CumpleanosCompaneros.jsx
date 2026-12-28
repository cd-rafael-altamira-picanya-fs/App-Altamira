import {fechaLocalAltamira} from '../utils/cumpleanosAltamira.js';
import './CumpleanosPanel.css';
import React,{useEffect,useState,useRef} from 'react';
import FelicitarCompanero from './FelicitarCompanero.jsx';
import {enviarFelicitacionAltamira} from '../utils/enviarFelicitacionAltamira.js';
export default function CumpleanosCompaneros({usuario,perfil}){
 const [lista,setLista]=useState(null),[error,setError]=useState(''),[cargando,setCargando]=useState(false);
 const [avisos,setAvisos]=useState([]);
 const [diaConsulta,setDiaConsulta]=useState('');
 useEffect(()=>{const comprobar=()=>{if(diaConsulta&&diaConsulta!==fechaLocalAltamira()){setLista(null);setDiaConsulta('');}};const timer=setInterval(comprobar,15000);window.addEventListener('focus',comprobar);document.addEventListener('visibilitychange',comprobar);return()=>{clearInterval(timer);window.removeEventListener('focus',comprobar);document.removeEventListener('visibilitychange',comprobar);};},[diaConsulta]);
 const revision=useRef(0),consultaActiva=useRef(false);
 const id=String(perfil?.id||'');
 useEffect(()=>{revision.current++;consultaActiva.current=false;setLista(null);setAvisos([]);setError('');setCargando(false);return ()=>{revision.current++;};},[id,usuario?.uid]);
 async function consultar(){
  if(!usuario||!id||cargando||consultaActiva.current)return;
  consultaActiva.current=true;
  const actual=++revision.current;const dia=fechaLocalAltamira();
  setCargando(true);setError('');setAvisos([]);setLista(null);
  try{
   const token=await usuario.getIdToken();
   const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'cumpleanos-visibles',perfilId:id}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
   const d=await res.json();
   if(!res.ok||!d.ok||!Array.isArray(d.cumpleanos))throw Error();
   if(actual!==revision.current||dia!==fechaLocalAltamira())return;
   setDiaConsulta(dia);
   setLista(d.cumpleanos.filter(p=>p.id!==id));
   try{
    const a=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'avisos-cumpleanos',perfilId:id}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
    const v=await a.json();if(!a.ok||!v.ok||!Array.isArray(v.avisos))throw Error();if(actual===revision.current)setAvisos(v.avisos);
   }catch{if(actual===revision.current)setError('No se pudieron consultar los agradecimientos.');}
  }catch{if(actual===revision.current)setError('No se pudieron consultar los cumpleaños.');}finally{if(actual===revision.current){consultaActiva.current=false;setCargando(false);}}
 }
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>⭐ Protagonistas del día</h3><p>Las felicitaciones solo se pueden enviar el día del cumpleaños.</p>
 <button className="btn-rsvp" type="button" disabled={cargando} onClick={consultar}>{cargando?'Consultando…':'Ver cumpleaños de hoy'}</button>
 {error&&<p role="alert">{error}</p>}
 {avisos.map(a=><p key={a.id} role="status">{a.mensaje}</p>)}
 {lista?.length===0&&<p>No hay cumpleaños compartidos hoy.</p>}
 {diaConsulta===fechaLocalAltamira()&&lista?.map(p=><div key={diaConsulta+':'+p.id}><FelicitarCompanero nombre={p.nombre} categoria={p.categoria} foto={p.foto} onEnviar={datos=>enviarFelicitacionAltamira(usuario,id,p.id,datos)}/></div>)}
 </section>;
}
