import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
export default function AutorizacionCumpleanos({usuario}){
 const bloqueo=useRef(false);
 const [calendario,setCalendario]=useState(false);
 const [id,setId]=useState(''),[revisiones,setRevisiones]=useState([]),[revision,setRevision]=useState(''),[inicio,setInicio]=useState(''),[fin,setFin]=useState(''),[confirmado,setConfirmado]=useState(false),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 async function operar(action){
  if(bloqueo.current||ocupado||!id.trim()||!usuario)return;bloqueo.current=true;setOcupado(true);setEstado('');
  try{
   const token=await usuario.getIdToken(),headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
   const r=action==='consultar'?await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'revisiones-representacion-directiva',perfilId:id.trim()}),{headers,cache:'no-store'}):await fetch('/api/historial-jugadores',{method:'POST',headers,body:JSON.stringify({action,perfilId:id.trim(),revisionId:revision,fechaConsentimiento:inicio,fechaCaducidad:fin,confirmacion:confirmado,evidenciaVerificada:confirmado,calendario})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();
   if(action==='consultar'){setRevisiones(Array.isArray(d.revisiones)?d.revisiones:[]);setRevision('');setEstado(d.revisiones?.length?'Selecciona una revisión documental.':'No hay revisiones documentales verificadas.');}else{setEstado('Decisión guardada.');setConfirmado(false);}
  }catch{setEstado('No se pudo completar. Comprueba los datos y la revisión documental.');}finally{bloqueo.current=false;setOcupado(false);}
 }
 return <section className="card altamira-cumple-panel"><h3>Autorizaciones familiares de cumpleaños</h3><p>Registra los consentimientos existentes del club sin pedir una nueva firma cuando el documento vigente cubra esta finalidad. Selecciona la ficha y su revisión documental verificada.</p>
 <label>Finalidad de la autorización<select disabled={ocupado} value={calendario?'calendario':'felicitaciones'} onChange={e=>{setCalendario(e.target.value==='calendario');setConfirmado(false);}}><option value="felicitaciones">Felicitaciones el día del cumpleaños</option><option value="calendario">Publicación anticipada en calendario (nombre, día, mes y fotografía autorizada)</option></select></label>
 <label>Identificador de ficha<input value={id} onChange={e=>{setId(e.target.value);setRevisiones([]);setRevision('');setInicio('');setFin('');setConfirmado(false);}} disabled={ocupado}/></label>
 <button type="button" disabled={ocupado||!id.trim()} onClick={()=>operar('consultar')}>Consultar revisiones verificadas</button>
 <label>Revisión documental<select disabled={ocupado} value={revision} onChange={e=>{setRevision(e.target.value);setConfirmado(false);}}><option value="">Seleccionar</option>{revisiones.map(r=><option key={r.id} value={r.id}>{r.nombre} · {r.relacion}</option>)}</select></label>
 <label>Fecha de consentimiento<input disabled={ocupado} type="date" value={inicio} onChange={e=>{setInicio(e.target.value);setConfirmado(false);}}/></label>
 <label>Caducidad<input disabled={ocupado} type="date" value={fin} onChange={e=>{setFin(e.target.value);setConfirmado(false);}}/></label>
 <label className="altamira-cumple-check"><input disabled={ocupado} type="checkbox" checked={confirmado} onChange={e=>setConfirmado(e.target.checked)}/> Confirmo que he comprobado el consentimiento firmado que ya conserva el club y que cubre expresamente la finalidad seleccionada. No es necesario solicitar otra firma si sigue vigente.</label>
 <button type="button" disabled={ocupado||!revision||!inicio||!fin||inicio>fin||!confirmado} onClick={()=>operar('registrar-autorizacion-cumpleanos')}>Registrar autorización</button>
 <button type="button" disabled={ocupado||!id.trim()||!confirmado} onClick={()=>operar('revocar-autorizacion-cumpleanos')}>Revocar autorización</button>
 {inicio&&fin&&inicio>fin&&<p role="alert">La caducidad no puede ser anterior al consentimiento.</p>}<p role="status">{estado}</p></section>;
}
