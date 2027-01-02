import ClubSelect from './ClubSelect.jsx';
import React,{useState,useRef} from 'react';
export default function ConsultasFamiliares({puedeEnviar=false,onEnviar}){
 const [tipo,setTipo]=useState(''),[mensaje,setMensaje]=useState(''),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 const bloqueo=useRef(false);
 if(!puedeEnviar)return null;
 const tipos=['Información general','Calendario','Equipación','Gestión administrativa'];
 async function enviar(e){e.preventDefault();if(bloqueo.current||ocupado||!tipos.includes(tipo)||!mensaje.trim()||typeof onEnviar!=='function')return;bloqueo.current=true;setOcupado(true);setEstado('Enviando consulta…');try{const r=await onEnviar({tipo,mensaje:mensaje.trim()});if(r?.ok===true){setEstado('Consulta enviada.');setMensaje('');setTipo('');}else setEstado('Envío sin confirmar.');}catch{setEstado('No se pudo enviar la consulta.');}finally{bloqueo.current=false;setOcupado(false);}}
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Consultas familiares</h3><form onSubmit={enviar}><fieldset disabled={ocupado}><label>Motivo <ClubSelect required value={tipo} onChange={e=>setTipo(e.target.value)}><option value="">Seleccionar</option>{tipos.map(t=><option key={t}>{t}</option>)}</ClubSelect></label><label>Consulta<textarea rows={5} placeholder="Escribe aquí tu consulta" required maxLength={1500} value={mensaje} onChange={e=>setMensaje(e.target.value)} style={{display:'block',width:'100%'}}/></label><p>{mensaje.length}/1500 caracteres</p><p>No incluyas datos médicos, contraseñas ni información personal de terceros. No es un canal de emergencias.</p> {(!tipo||!mensaje.trim())&&<p>{!tipo?'Elige un motivo para enviar la consulta.':'Escribe tu consulta para poder enviarla.'}</p>}<button disabled={!tipo||!mensaje.trim()||typeof onEnviar!=='function'}>{ocupado?'Enviando…':'Enviar consulta'}</button></fieldset></form><p role="status">{estado}</p></section>;
}
