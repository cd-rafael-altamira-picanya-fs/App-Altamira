import React,{useEffect,useState,useRef} from 'react';
import FelicitarCompanero from './FelicitarCompanero.jsx';
import {enviarFelicitacionAltamira} from '../utils/enviarFelicitacionAltamira.js';
export default function CumpleanosCompaneros({usuario,perfil}){
 const [lista,setLista]=useState(null),[error,setError]=useState(''),[cargando,setCargando]=useState(false);
 const [avisos,setAvisos]=useState([]);
 const revision=useRef(0);
 const id=String(perfil?.id||'');
 useEffect(()=>{revision.current++;setLista(null);setAvisos([]);setError('');setCargando(false);return ()=>{revision.current++;};},[id,usuario?.uid]);
 async function consultar(){
  if(!usuario||!id||cargando)return;
  const actual=++revision.current;
  setCargando(true);setError('');setAvisos([]);
  try{
   const token=await usuario.getIdToken();
   const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'cumpleanos-visibles',perfilId:id}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
   const d=await res.json();
   if(!res.ok||!d.ok||!Array.isArray(d.cumpleanos))throw Error();
   if(actual!==revision.current)return;
   setLista(d.cumpleanos.filter(p=>p.id!==id));
   try{
    const a=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'avisos-cumpleanos',perfilId:id}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
    const v=await a.json();if(actual===revision.current&&a.ok&&v.ok&&Array.isArray(v.avisos))setAvisos(v.avisos);
   }catch{if(actual===revision.current)setError('No se pudieron consultar los agradecimientos.');}
  }catch{if(actual===revision.current)setError('No se pudieron consultar los cumpleaños.');}finally{if(actual===revision.current)setCargando(false);}
 }
 return <section className="card" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>🎂 Cumpleaños del club</h3>
 <button className="btn-rsvp" type="button" disabled={cargando} onClick={consultar}>{cargando?'Consultando…':'Ver cumpleaños de hoy'}</button>
 {error&&<p role="alert">{error}</p>}
 {avisos.map(a=><p key={a.id} role="status">{a.mensaje}</p>)}
 {lista?.length===0&&<p>No hay cumpleaños compartidos hoy.</p>}
 {lista?.map(p=><div key={p.id}><p>{p.categoria}</p><FelicitarCompanero nombre={p.nombre} onEnviar={datos=>enviarFelicitacionAltamira(usuario,id,p.id,datos)}/></div>)}
 </section>;
}
