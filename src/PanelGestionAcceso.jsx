import ClubSelect from './components/ClubSelect.jsx';
import React,{useState} from 'react';
const confirmarAltamira=mensaje=>new Promise(resolver=>{const detail={tipo:'confirm',mensaje,resolver};window.dispatchEvent(new CustomEvent('altamira-dialogo',{detail}));});
export default function PanelGestionAcceso({auth}){
 const [items,setItems]=useState([]),[mensaje,setMensaje]=useState(''),[ocupado,setOcupado]=useState(false);
 const [perfilId,setPerfilId]=useState(''),[representanteUid,setRepresentanteUid]=useState(''),[revisionId,setRevisionId]=useState(''),[contactoId,setContactoId]=useState('principal'),[confirmacion,setConfirmacion]=useState(false);
 const [entregas,setEntregas]=useState({});
 async function ejecutar(action,id){
  const usuario=auth.currentUser;
  if(!usuario||ocupado)return;
  if(action==='gestion-resolver'&&!await confirmarAltamira('¿Confirmas que la respuesta ya se ha entregado por un canal seguro y que se ha comprobado la identidad y representación vigente?'))return;
  setOcupado(true);setMensaje('');
  try{
   const token=await usuario.getIdToken();
   const llamar=async body=>{
    const r=await fetch('/api/derecho-acceso',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});
    const d=await r.json();if(!r.ok)throw new Error(d.error||'No se pudo completar la operación.');return d;
   };
   if(['gestion-autorizar','gestion-revocar'].includes(action)){
    if(!confirmacion)throw new Error('Confirma la revisión de identidad y representación.');
    if(!await confirmarAltamira(action==='gestion-autorizar'?'¿Conceder autorización específica durante 30 días?':'¿Revocar esta autorización?'))return;
    await llamar({action,perfilId:perfilId.trim(),representanteUid:representanteUid.trim(),revisionId:revisionId.trim(),contactoId:contactoId.trim(),confirmacion:true});
    if(auth.currentUser?.uid===usuario.uid){setMensaje(action==='gestion-autorizar'?'Autorización registrada.':'Autorización revocada.');setConfirmacion(false);}
    return;
   }
   if(action!=='gestion-listar')await llamar({action,id,...(action==='gestion-resolver'?{entregaConfirmada:true,identidadVerificada:entregas[id]?.identidad===true,tercerosRevisados:entregas[id]?.terceros===true,respuestaCompleta:entregas[id]?.completa===true,canalEntrega:entregas[id]?.canal}:{})});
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
  <details style={{marginTop:12}}>
   <summary style={{color:'#f4d36a'}}>Autorizaciones de representantes legales</summary>
   <p>Comprueba presencialmente o mediante un canal seguro la identidad del titular de la cuenta y la representación legal vigente. No introduzcas documentos de identidad aquí.</p>
   <fieldset disabled={ocupado} style={{display:'grid',gap:8}}>
    <label>Referencia del jugador<input value={perfilId} onChange={e=>{setPerfilId(e.target.value);setConfirmacion(false);}} maxLength={128}/></label>
    <label>UID de la cuenta del representante<input value={representanteUid} onChange={e=>{setRepresentanteUid(e.target.value);setConfirmacion(false);}} maxLength={128}/></label>
    <label>Referencia de revisión documental<input value={revisionId} onChange={e=>{setRevisionId(e.target.value);setConfirmacion(false);}} maxLength={20}/></label>
    <label>Referencia del contacto<input value={contactoId} onChange={e=>{setContactoId(e.target.value);setConfirmacion(false);}} maxLength={64}/></label>
    <label><input type="checkbox" checked={confirmacion} onChange={e=>setConfirmacion(e.target.checked)}/> Confirmo que he comprobado la identidad y la representación para esta actuación.</label>
    <button type="button" className="btn-primary" disabled={ocupado||!confirmacion||!perfilId.trim()||!representanteUid.trim()||!revisionId.trim()||!contactoId.trim()} onClick={()=>ejecutar('gestion-autorizar')}>Conceder autorización (30 días)</button>
    <button type="button" className="btn-danger" disabled={ocupado||!confirmacion||!perfilId.trim()||!representanteUid.trim()} onClick={()=>ejecutar('gestion-revocar')}>Revocar autorización</button>
   </fieldset>
  </details>
  <p role="status">{ocupado?'Consultando…':mensaje}</p>
  {items.map(s=><section key={s.id} style={{padding:10,border:'1px solid rgba(202,170,53,.35)',borderRadius:8}}>
   <p>Referencia: {s.id}</p><p>{s.representacion?'Representación legal':'Solicitud personal'} · {s.estado==='pendiente'?'Pendiente':'En revisión'}</p>
   <p>Recibida: {s.recibidaEn?new Date(s.recibidaEn).toLocaleDateString('es-ES'):'Sin fecha'}</p>
   {s.estado==='pendiente'&&<button type="button" className="btn-primary" disabled={ocupado} onClick={()=>ejecutar('gestion-revisar',s.id)}>Iniciar revisión</button>}
   {s.estado==='en_revision'&&<fieldset disabled={ocupado} style={{display:'grid',gap:8}}>
    {[[ 'identidad','Identidad y representación comprobadas'],['terceros','Datos de terceros revisados'],['completa','Respuesta completa y entregada']].map(([k,label])=><label key={k}><input type="checkbox" checked={entregas[s.id]?.[k]===true} onChange={e=>{const checked=e.target.checked;setEntregas(prev=>({...prev,[s.id]:{...prev[s.id],[k]:checked}}));}}/>{label}</label>)}
    <label>Canal de entrega<ClubSelect value={entregas[s.id]?.canal||''} onChange={e=>{const canal=e.target.value;setEntregas(prev=>({...prev,[s.id]:{...prev[s.id],canal}}));}}><option value="">Selecciona canal</option><option value="presencial">Presencial</option><option value="transferencia_cifrada">Transferencia cifrada</option></ClubSelect></label>
    <button type="button" className="btn-rsvp" disabled={ocupado||!entregas[s.id]?.identidad||!entregas[s.id]?.terceros||!entregas[s.id]?.completa||!entregas[s.id]?.canal} onClick={()=>ejecutar('gestion-resolver',s.id)}>Registrar respuesta entregada</button>
   </fieldset>}
  </section>)}
 </details>;
}
