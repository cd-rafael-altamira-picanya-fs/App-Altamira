import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
import ClubSelect from './ClubSelect.jsx';
import ClubDate from './ClubDate.jsx';
import {fechaMadrid} from '../fecha-altamira.js';
export function ContratosCelebra({usuario,inicial=null,onSaved}){
 const [lista,setLista]=useState(inicial?.candidatos??null),[diagnostico,setDiagnostico]=useState(inicial?.diagnostico??null),[seleccion,setSeleccion]=useState([]),[fin,setFin]=useState(''),[confirmado,setConfirmado]=useState(false),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 const bloqueo=useRef(false);
 async function operar(guardar=false){
  if(!usuario||bloqueo.current)return;
  bloqueo.current=true;setOcupado(true);setEstado('');
  try{
   const token=await usuario.getIdToken(),headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
   const r=guardar?await fetch('/api/historial-jugadores',{method:'POST',headers,cache:'no-store',body:JSON.stringify({action:'confirmar-contratos-celebra',seleccion:lista.filter(x=>seleccion.includes(x.id)).map(({id,fechaNacimiento,huella})=>({id,fechaNacimiento,huella})),confirmacion:confirmado,fechaCaducidad:fin})}):await fetch('/api/historial-jugadores?tipo=contratos-celebra-directiva',{headers,cache:'no-store'});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();
   if(guardar){setEstado(seleccion.length+' autorizaciones registradas. El calendario y las felicitaciones se activarán automáticamente.');setLista(null);setDiagnostico(null);onSaved?.();}else{setLista(d.candidatos||[]);setDiagnostico(d.diagnostico||null);setEstado(d.candidatos?.length?'Selecciona solo contratos firmados y vigentes.':'No hay contratos pendientes o caducados elegibles. Los permisos vigentes y las retiradas se conservan.');}
   setSeleccion([]);setConfirmado(false);
  }catch{setEstado('No se pudo completar. Actualiza la lista y revisa la sesión, las fechas y los permisos anteriores.');}finally{bloqueo.current=false;setOcupado(false);}
 }
 return <details className="altamira-cumple-panel"><summary>Confirmar contratos en papel · por lote</summary><p>Para jugadores adultos y menores con ficha vinculada y fecha de nacimiento registrada. No hay que subir contratos ni pedir otra firma. Solo selecciona las fichas cuya documentación coincida y autorice expresamente ambas funciones. Las fechas completas de esta lista son privadas de Directiva.</p>
 <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar()}>Consultar contratos pendientes o caducados</button>
 {diagnostico&&<div className="info-card-sub"><strong>Diagnóstico de fichas · {diagnostico.total} jugadores registrados</strong><ul>{[['elegibles','Contratos pendientes o caducados elegibles'],['sinCuenta','Sin cuenta vinculada'],['sinFecha','Sin fecha de nacimiento registrada'],['identidadNoCoincide','Fecha vinculada a otra cuenta'],['fechaInvalida','Fecha no válida'],['adultos','Mayores de edad (preferencias personales)'],['privadosORevocados','Preferencias privadas o autorización retirada'],['permisosExistentes','Permisos existentes o parcialmente registrados'],['fichaInvalida','Ficha no válida']].filter(([k])=>diagnostico[k]>0).map(([k,label])=><li key={k}>{label}: {diagnostico[k]}</li>)}</ul><p>El diagnóstico no cambia ningún permiso. Si falta la fecha de nacimiento, deberá completarla el titular en su perfil.</p></div>}
 {lista?.length>0&&<><p>{seleccion.length} de {lista.length} seleccionados (hasta 50 por lote).</p><button type="button" disabled={ocupado} onClick={()=>{setSeleccion(lista.slice(0,50).map(x=>x.id));setConfirmado(false);}}>Seleccionar hasta 50</button> <button type="button" disabled={ocupado} onClick={()=>{setSeleccion([]);setConfirmado(false);}}>Desmarcar todos</button>
 <div style={{maxHeight:320,overflowY:'auto'}}>{lista.map(x=><label key={x.id} className="altamira-cumple-check"><input type="checkbox" disabled={ocupado||(!seleccion.includes(x.id)&&seleccion.length>=50)} checked={seleccion.includes(x.id)} onChange={e=>{setSeleccion(v=>e.target.checked?[...v,x.id]:v.filter(id=>id!==x.id));setConfirmado(false);}}/>{x.nombre} · {x.categoria||'Sin categoría'}{x.dorsal?' · #'+x.dorsal:''}{x.referencia?' · Ref. '+x.referencia:''} · {x.fechaNacimiento.split('-').reverse().join('/')}{x.renovacion?' · Renovación':''}</label>)}</div>
 <label>Autorizaciones vigentes al menos hasta<ClubDate aria-label="Autorizaciones vigentes al menos hasta" min={fechaMadrid()} disabled={ocupado} value={fin} onChange={e=>{setFin(e.target.value);setConfirmado(false);}}/></label><label className="altamira-cumple-check"><input type="checkbox" disabled={ocupado} checked={confirmado} onChange={e=>setConfirmado(e.target.checked)}/> Confirmo que los contratos en papel seleccionados están firmados por los propios adultos o, en el caso de menores, por sus representantes legales, que las fechas de nacimiento coinciden, y que autorizan las felicitaciones y la publicación anticipada del nombre, día, mes y fotografía autorizada en el calendario hasta la fecha indicada. No consta ninguna retirada.</label>
 <button className="btn-rsvp" type="button" disabled={ocupado||!seleccion.length||!fin||fin<fechaMadrid()||!confirmado} onClick={()=>operar(true)}>Confirmar autorizaciones seleccionadas</button></>}
 <p role="status">{estado}</p></details>;
}
export default function AutorizacionCumpleanos({usuario}){
 const bloqueo=useRef(false);
 const [calendario,setCalendario]=useState(false),[consultado,setConsultado]=useState(false);
 const [id,setId]=useState(''),[revisiones,setRevisiones]=useState([]),[revision,setRevision]=useState(''),[inicio,setInicio]=useState(''),[fin,setFin]=useState(''),[confirmado,setConfirmado]=useState(false),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 async function operar(action){
  if(bloqueo.current||ocupado||!id.trim()||!usuario)return;bloqueo.current=true;setOcupado(true);setEstado('');
  try{
   const token=await usuario.getIdToken(),headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
   const r=action==='consultar'?await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'revisiones-representacion-directiva',perfilId:id.trim()}),{headers,cache:'no-store'}):await fetch('/api/historial-jugadores',{method:'POST',headers,body:JSON.stringify({action,perfilId:id.trim(),revisionId:revision,fechaConsentimiento:inicio,fechaCaducidad:fin,confirmacion:confirmado,evidenciaVerificada:confirmado,calendario})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();
   if(action==='consultar'){setConsultado(true);setRevisiones(Array.isArray(d.revisiones)?d.revisiones:[]);setRevision('');setEstado(d.revisiones?.length?'Selecciona una revisión documental.':'No hay revisiones documentales verificadas.');}else{setEstado('Decisión guardada.');setConfirmado(false);}
  }catch{setEstado('No se pudo completar. Comprueba los datos y la revisión documental.');}finally{bloqueo.current=false;setOcupado(false);}
 }
 return <section className="card altamira-cumple-panel"><h3>Autorizaciones de cumpleaños</h3><ContratosCelebra usuario={usuario}/><p>Registra los consentimientos existentes del club sin pedir una nueva firma cuando el documento vigente cubra esta finalidad. Selecciona la ficha y su revisión documental verificada.</p>
 <label>Finalidad de la autorización<ClubSelect aria-label="Finalidad de la autorización" disabled={ocupado} value={calendario?'calendario':'felicitaciones'} onChange={e=>{setCalendario(e.target.value==='calendario');setConfirmado(false);}}><option value="felicitaciones">Felicitaciones el día del cumpleaños</option><option value="calendario">Publicación anticipada en calendario (nombre, día, mes y fotografía autorizada)</option></ClubSelect></label>
 <label>Identificador de ficha<input value={id} onChange={e=>{setId(e.target.value);setConsultado(false);setRevisiones([]);setRevision('');setInicio('');setFin('');setConfirmado(false);}} disabled={ocupado}/></label>
 <button type="button" disabled={ocupado||!id.trim()} onClick={()=>operar('consultar')}>Consultar revisiones verificadas</button>
 <label>Revisión documental<ClubSelect aria-label="Revisión documental" disabled={ocupado||!revisiones.length} value={revision} onChange={e=>{setRevision(e.target.value);setConfirmado(false);}}><option value="">Seleccionar</option>{revisiones.map(r=><option key={r.id} value={r.id}>{r.nombre} · {r.relacion}</option>)}</ClubSelect></label>{!revisiones.length&&<p className="celebra-ayuda-revision">{consultado?"No hay revisiones documentales verificadas para esta ficha. Usa el lote de contratos en papel si tienes la documentación que exige ese apartado; no inventes una revisión.":"Introduce el identificador de ficha y pulsa Consultar revisiones verificadas."}</p>}
 <label>Fecha de consentimiento<ClubDate aria-label="Fecha de consentimiento" max={fechaMadrid()} disabled={ocupado} value={inicio} onChange={e=>{setInicio(e.target.value);setConfirmado(false);}}/></label>
 <label>Caducidad<ClubDate aria-label="Caducidad" min={fechaMadrid()} disabled={ocupado} value={fin} onChange={e=>{setFin(e.target.value);setConfirmado(false);}}/></label>
 <label className="altamira-cumple-check"><input disabled={ocupado} type="checkbox" checked={confirmado} onChange={e=>setConfirmado(e.target.checked)}/> Confirmo que he comprobado el consentimiento firmado que ya conserva el club y que cubre expresamente la finalidad seleccionada. No es necesario solicitar otra firma si sigue vigente.</label>
 <button type="button" disabled={ocupado||!revision||!inicio||!fin||inicio>fechaMadrid()||fin<fechaMadrid()||inicio>fin||!confirmado} onClick={()=>operar('registrar-autorizacion-cumpleanos')}>Registrar autorización</button>
 <button type="button" disabled={ocupado||!id.trim()||!confirmado} onClick={()=>operar('revocar-autorizacion-cumpleanos')}>Revocar autorización</button>
 {inicio&&fin&&inicio>fin&&<p role="alert">La caducidad no puede ser anterior al consentimiento.</p>}<p role="status">{estado}</p></section>;
}


