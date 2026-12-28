import React,{useEffect,useState} from 'react';
import FelicitarCompanero from './FelicitarCompanero.jsx';
import {enviarFelicitacionAltamira} from '../utils/enviarFelicitacionAltamira.js';
export default function CumpleanosCompaneros({usuario,perfil}){
 const [lista,setLista]=useState(null),[error,setError]=useState(''),[cargando,setCargando]=useState(false);
 const id=String(perfil?.id||'');
 useEffect(()=>{setLista(null);setError('');},[id,usuario?.uid]);
 async function consultar(){
  if(!usuario||!id||cargando)return;
  setCargando(true);setError('');
  try{
   const token=await usuario.getIdToken();
   const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'cumpleanos-visibles',perfilId:id}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
   const d=await res.json();
   if(!res.ok||!d.ok||!Array.isArray(d.cumpleanos))throw Error();
   setLista(d.cumpleanos.filter(p=>p.id!==id));
  }catch{setError('No se pudieron consultar los cumpleaños.');}finally{setCargando(false);}
 }
 return <section className="card" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>🎂 Cumpleaños del club</h3>
 <button className="btn-rsvp" type="button" disabled={cargando} onClick={consultar}>{cargando?'Consultando…':'Ver cumpleaños de hoy'}</button>
 {error&&<p role="alert">{error}</p>}
 {lista?.length===0&&<p>No hay cumpleaños compartidos hoy.</p>}
 {lista?.map(p=><div key={p.id}><p>{p.categoria}</p><FelicitarCompanero nombre={p.nombre} onEnviar={datos=>enviarFelicitacionAltamira(usuario,id,p.id,datos)}/></div>)}
 </section>;
}
