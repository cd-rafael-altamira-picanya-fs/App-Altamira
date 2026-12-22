import ClubSelect from './ClubSelect.jsx';
import React,{useState,useRef,useId} from 'react';
export default function ConfirmacionFamiliar({actividad,representados=[],puedeEditar=false,onGuardar}){
 return actividad?.id&&puedeEditar?<Formulario key={actividad.id} actividad={actividad} representados={representados} onGuardar={onGuardar}/>:null;
}
function Formulario({actividad,representados,onGuardar}){
 const [id,setId]=useState(''),[respuesta,setRespuesta]=useState(''),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 const bloqueo=useRef(false),grupo=useId();
 const lista=(Array.isArray(representados)?representados:[]).filter(p=>p?.id&&p.autorizado===true&&p.categoria===actividad.categoria);
 async function guardar(e){e.preventDefault();if(bloqueo.current||ocupado||!lista.some(p=>String(p.id)===id)||!['asiste','no_asiste'].includes(respuesta)||typeof onGuardar!=='function')return;bloqueo.current=true;setOcupado(true);setEstado('Guardando…');try{const r=await onGuardar({actividadId:actividad.id,jugadorId:id,respuesta});setEstado(r?.ok===true?'Respuesta guardada.':'Guardado sin confirmar.');}catch{setEstado('No se pudo guardar.');}finally{bloqueo.current=false;setOcupado(false);}}
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Confirmación familiar</h3><p>{actividad.titulo} · {actividad.fecha}</p>{!lista.length&&<p>No hay jugadores representados autorizados para esta actividad.</p>}<form onSubmit={guardar}><fieldset disabled={ocupado}><label>Jugador representado <ClubSelect required value={id} onChange={e=>{setId(e.target.value);setRespuesta('');setEstado('');}}><option value="">Seleccionar</option>{lista.map(p=><option key={p.id} value={String(p.id)}>{p.nombre}</option>)}</ClubSelect></label><label style={{display:'block',color:'#86efac'}}><input type="radio" name={grupo} checked={respuesta==='asiste'} onChange={()=>setRespuesta('asiste')}/>Asiste</label><label style={{display:'block',color:'#fca5a5'}}><input type="radio" name={grupo} checked={respuesta==='no_asiste'} onChange={()=>setRespuesta('no_asiste')}/>No asiste</label><button disabled={!id||!respuesta||typeof onGuardar!=='function'}>Guardar respuesta</button></fieldset></form><p role="status">{estado}</p></section>;
}
