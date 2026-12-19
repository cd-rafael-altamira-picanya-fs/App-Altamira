import React,{useState} from 'react';
export default function PanelGestionAcceso({auth}){
 const [items,setItems]=useState([]),[mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false);
 async function ejecutar(action,id){
  const usuario=auth.currentUser;
  if(!usuario||ocupado)return;
  if(action==='gestion-resolver'&&!window.confirm('¿Confirmas que la respuesta ya se ha entregado por un canal seguro y que se ha comprobado la identidad y representación vigente?'))return;
  setOcupado(true);setMensaje('');
  try{
   const token=await usuario.getIdToken();
   const llamar=async body=>{
    const r=await fetch('/api/derecho-acceso',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});
    const d=await r.json();if(!r.ok)throw new Error(d.error||'No se pudo completar la operación.');return d;
   };
   if(action!=='gestion-listar')await llamar({action,id,...(action==='gestion-resolver'?{entregaConfirmada:true}:{})});
   const d=await llamar({action:'gestion-listar'});
   if(auth.currentUser?.uid!==usuario.uid)return;
   setItems(Array.isArray(d.solicitudes)?d.solicitudes:[]);
   setMensaje('Listado actualizado. Máximo 50 solicitudes activas.');
  }catch(e){setItems([]);setMensaje(e.message||'Error de conexión.');}
  finally{setOcupado(false);}
 }
 return <details className="card form-box">
  <summary style={{color:'#f4d36a',fontWeight:800}}>Derecho de acceso · Gestión RGPD</summary>
  <p>Tramita solicitudes de acceso. Plazo ordinario: un mes. No se entregan datos desde este panel.</p>
  <button type="button" className="btn-primary" disabled={ocupado} onClick={()=>ejecutar('gestion-listar')}>Consultar solicitudes</button>
  <p role="status">{ocupado?'Consultando…':mensaje}</p>
  {items.map(s=><section key={s.id} style={{padding:10,border:'1px solid rgba(202,170,53,.35)',borderRadius:8}}>
   <p>Referencia: {s.id}</p><p>{s.representacion?'Representación legal':'Solicitud personal'} · {s.estado==='pendiente'?'Pendiente':'En revisión'}</p>
   <p>Recibida: {s.recibidaEn?new Date(s.recibidaEn).toLocaleDateString('es-ES'):'Sin fecha'}</p>
   {s.estado==='pendiente'&&<button type="button" className="btn-primary" disabled={ocupado} onClick={()=>ejecutar('gestion-revisar',s.id)}>Iniciar revisión</button>}
   {s.estado==='en_revision'&&<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>ejecutar('gestion-resolver',s.id)}>Registrar respuesta entregada</button>}
  </section>)}
 </details>;
}
