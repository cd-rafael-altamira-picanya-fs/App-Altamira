import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
export default function FelicitarCompanero({nombre,onEnviar}){
 const enviando=useRef(false);
 const [mensaje,setMensaje]=useState('');
 const [reaccion,setReaccion]=useState('🎉');
 const [estado,setEstado]=useState('');
 const [ocupado,setOcupado]=useState(false);
 const [enviado,setEnviado]=useState(false);
 async function enviar(texto){
  if(enviando.current||ocupado||enviado)return;
  enviando.current=true;
  setOcupado(true);setEstado('');
  try{const r=await onEnviar({mensaje:texto,reaccion});if(!r?.ok)throw Error();setEnviado(true);setEstado(r.duplicada?'Ya has felicitado a esta persona hoy.':r.estado==='pendiente_moderacion'?'Felicitación pendiente de revisión.':'¡Felicitación enviada!');}catch{setEstado('No se pudo enviar. Inténtalo de nuevo.');}finally{enviando.current=false;setOcupado(false);}
 }
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>🎂 ¡Feliz cumpleaños, {nombre}!</h3>
 <div role="group" aria-label="Elige una reacción" style={{display:'flex',flexWrap:'wrap',gap:8}}>{['🎉','💙','👏','🎂'].map(r=><button key={r} type="button" className="btn-rsvp" aria-pressed={reaccion===r} disabled={ocupado||enviado} onClick={()=>setReaccion(r)}>{r}</button>)}</div>
 <button type="button" className="btn-primary" disabled={ocupado||enviado} onClick={()=>enviar('¡Feliz cumpleaños, compañero! 🎉')}>Felicitar</button>
 <form onSubmit={e=>{e.preventDefault();if(mensaje.trim())enviar(mensaje.trim());}}>
 <label>Mensaje personal<textarea value={mensaje} maxLength={280} onChange={e=>setMensaje(e.target.value)} disabled={ocupado||enviado}/></label>
 <small>Los mensajes personales se revisan antes de publicarse.</small>
 <button className="btn-rsvp" disabled={ocupado||enviado||!mensaje.trim()}>Enviar mensaje</button>
 </form><p role="status">{estado}</p></section>;
}
