import './CumpleanosPanel.css';
import React,{useState,useRef,useEffect} from 'react';
export default function ModeracionCumpleanos({usuario}){
 const operando=useRef(false);
 const [lista,setLista]=useState(null),[ocupado,setOcupado]=useState(false),[error,setError]=useState(''),[estado,setEstado]=useState('');
 async function operar(action,extra={}){
  if(ocupado||operando.current||!usuario)return;operando.current=true;setOcupado(true);setError('');setEstado('');
  try{
   const token=await usuario.getIdToken();
   const r=await fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,...extra})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();
   if(action==='birthday-moderation-list'){if(!Array.isArray(d.pendientes))throw Error();setLista(d.pendientes);}
   else {setLista(p=>(p||[]).filter(x=>x.id!==extra.id));setEstado(extra.decision==='visible'?'Felicitación aprobada. Ya está disponible en el buzón del destinatario.':'Felicitación rechazada.');}
  }catch{setError('No se pudo completar la operación.');}finally{operando.current=false;setOcupado(false);}
 }
 useEffect(()=>{void operar('birthday-moderation-list');},[usuario?.uid]);
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>Moderación de felicitaciones</h3>
 <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar('birthday-moderation-list')}>{ocupado?"Consultando…":"Consultar pendientes"}</button>
 {lista?.length>0&&<p role="status">{lista.length} {lista.length===1?"felicitación pendiente":"felicitaciones pendientes"}</p>}
 {estado&&<p role="status">{estado}</p>}
 {error&&<p role="alert">{error}</p>}
 {lista?.length===0&&<p>No hay mensajes pendientes.</p>}
 {lista?.map(x=><article key={x.id}><p>{x.mensaje}</p><small>{x.dia} · {x.emisor} → {x.destinatario}</small><div><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar('birthday-moderation-save',{id:x.id,decision:'visible'})}>Aprobar</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar('birthday-moderation-save',{id:x.id,decision:'rechazada'})}>Rechazar</button></div></article>)}
 </section>;
}

