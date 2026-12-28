import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
import PrivacidadCumpleanosGestion from './PrivacidadCumpleanosGestion.jsx';
import MisCumpleanos from './MisCumpleanos.jsx';
import FelicitarCompanero from './FelicitarCompanero.jsx';
export default function CumpleanosCompanerosGestion({usuario,perfilId}){
 const consultando=useRef(false);
 const [avisos,setAvisos]=useState([]);
 const [lista,setLista]=useState(null),[error,setError]=useState(''),[ocupado,setOcupado]=useState(false);
 async function llamar(action,extra={}){
 const token=await usuario.getIdToken();
 const r=await fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...extra})});
 const d=await r.json();if(!r.ok||!d.ok)throw Error('No se pudo completar.');return d;
 }
 async function consultar(){if(consultando.current||ocupado)return;consultando.current=true;setOcupado(true);setLista(null);setError('');setAvisos([]);try{setLista((await llamar('birthday-player-list')).cumpleanos.filter(p=>p.id!=='gestion:'+perfilId));try{setAvisos((await llamar('birthday-notices')).avisos||[]);}catch{setError('No se pudieron consultar los agradecimientos.');}}catch{setError('No se pudieron consultar los cumpleaños.');}finally{consultando.current=false;setOcupado(false);}}
 return <><section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}><h3 style={{color:'#f4d36a'}}>🎂 Cumpleaños del club</h3><button type="button" className="btn-rsvp" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Ver cumpleaños de hoy'}</button>{error&&<p role="alert">{error}</p>}{avisos.map(a=><p key={a.id} role="status">{a.mensaje}</p>)}{lista?.length===0&&<p>No hay cumpleaños compartidos hoy.</p>}{lista?.map(p=><div key={p.id}><p>{p.categoria}</p><FelicitarCompanero nombre={p.nombre} onEnviar={datos=>llamar('birthday-player-send',{...datos,destinatario:p.id})}/></div>)}</section><PrivacidadCumpleanosGestion llamar={llamar}/><MisCumpleanos usuario={usuario} gestion/></>;
}
