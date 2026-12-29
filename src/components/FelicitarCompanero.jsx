import {contieneInsultosFelicitacion} from '../utils/moderacionFelicitaciones.js';
import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
export default function FelicitarCompanero({nombre,categoria,foto,onEnviar}){
 const enviando=useRef(false);
 const [mensaje,setMensaje]=useState('');
 const [reaccion,setReaccion]=useState('🎉');
 const [estado,setEstado]=useState('');
 const [ocupado,setOcupado]=useState(false);
 const [enviado,setEnviado]=useState(false);
 async function enviar(texto){
  if(enviando.current||ocupado||enviado)return;
  if(contieneInsultosFelicitacion(texto)){setEstado('Utiliza un mensaje respetuoso. No se permiten insultos ni expresiones ofensivas.');return;}
  enviando.current=true;
  setOcupado(true);setEstado('');
  try{const r=await onEnviar({mensaje:texto,reaccion});if(!r?.ok)throw Error();setEnviado(true);setEstado(r.duplicada?'Ya has felicitado a esta persona hoy.':r.estado==='pendiente_moderacion'?'Felicitación pendiente de revisión por Directiva. Podrás consultar su estado en Mi buzón → Felicitaciones enviadas.':'¡Felicitación enviada!');}catch{setEstado('No se pudo enviar. Inténtalo de nuevo.');}finally{enviando.current=false;setOcupado(false);}
 }
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}>
 <div className="celebra-protagonista"><div className="celebra-avatar" aria-hidden="true">{foto?<img src={foto} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/>:null}{String(nombre||'').trim().split(/\s+/).slice(0,2).map(p=>p[0]?.toUpperCase()).join('')||'🎂'}</div><div><small>¡HOY ES SU DÍA!</small><h3>{nombre}</h3><p>{categoria||'Altamira'}</p></div><span aria-hidden="true">🎈</span></div>
 <div role="group" aria-label="Elige una reacción" style={{display:'flex',flexWrap:'wrap',gap:8}}>{['🎉','💙','👏','🎂'].map(r=><button key={r} type="button" className="btn-rsvp" aria-pressed={reaccion===r} disabled={ocupado||enviado} onClick={()=>setReaccion(r)}>{r}</button>)}</div>
 <button type="button" className="btn-primary" disabled={ocupado||enviado} onClick={()=>enviar('¡Feliz cumpleaños, compañero! 🎉')}>🎉 Enviar felicitación</button>
 <form onSubmit={e=>{e.preventDefault();if(mensaje.trim())enviar(mensaje.trim());}}>
 <label>Mensaje personal<textarea value={mensaje} maxLength={280} onChange={e=>setMensaje(e.target.value)} disabled={ocupado||enviado}/></label>
 <small>No se permiten insultos. Los mensajes personales se revisan antes de publicarse.</small>
 <button className="btn-rsvp" disabled={ocupado||enviado||!mensaje.trim()}>Enviar mensaje</button>
 </form><p role="status">{estado}</p></section>;
}

