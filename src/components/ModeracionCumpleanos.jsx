import React,{useState} from 'react';
export default function ModeracionCumpleanos({usuario}){
 const [lista,setLista]=useState(null),[ocupado,setOcupado]=useState(false),[error,setError]=useState('');
 async function operar(action,extra={}){
  if(ocupado)return;setOcupado(true);setError('');
  try{
   const token=await usuario.getIdToken();
   const r=await fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,...extra})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();
   if(action==='birthday-moderation-list')setLista(d.pendientes);
   else setLista(p=>p.filter(x=>x.id!==extra.id));
  }catch{setError('No se pudo completar la operación.');}finally{setOcupado(false);}
 }
 return <section className="card" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>Moderación de felicitaciones</h3>
 <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar('birthday-moderation-list')}>Consultar pendientes</button>
 {error&&<p role="alert">{error}</p>}
 {lista?.length===0&&<p>No hay mensajes pendientes.</p>}
 {lista?.map(x=><article key={x.id}><p>{x.mensaje}</p><small>{x.dia} · {x.emisor} → {x.destinatario}</small><div><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar('birthday-moderation-save',{id:x.id,decision:'visible'})}>Aprobar</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar('birthday-moderation-save',{id:x.id,decision:'rechazada'})}>Rechazar</button></div></article>)}
 </section>;
}
