import React,{useState,useRef} from 'react';
const opciones=[['calendario','Cambios de calendario'],['entrenamientos','Recordatorios de entrenamiento'],['eventos','Eventos del club'],['noticias','Noticias del club']];
export default function PreferenciasAvisosFamilia({preferencias={},puedeEditar=false,onGuardar}){
 const [valores,setValores]=useState(()=>Object.fromEntries(opciones.map(([k])=>[k,preferencias?.[k]===true]))),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 const bloqueo=useRef(false);
 if(!puedeEditar)return null;
 async function guardar(e){e.preventDefault();if(bloqueo.current||ocupado||typeof onGuardar!=='function')return;bloqueo.current=true;setOcupado(true);setEstado('Guardando…');try{const r=await onGuardar(valores);setEstado(r?.ok===true?'Preferencias guardadas.':'Guardado sin confirmar.');}catch{setEstado('No se pudieron guardar.');}finally{bloqueo.current=false;setOcupado(false);}}
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Preferencias de avisos familiares</h3><form onSubmit={guardar}><fieldset disabled={ocupado}>{opciones.map(([k,t])=><label key={k} style={{display:'block'}}><input type="checkbox" checked={valores[k]} onChange={e=>setValores(p=>({...p,[k]:e.target.checked}))}/>{t}</label>)}<p>{Object.values(valores).filter(Boolean).length} de {opciones.length} preferencias activas</p><button disabled={typeof onGuardar!=='function'}>{ocupado?'Guardando…':'Guardar preferencias'}</button></fieldset></form><p>Los avisos esenciales se gestionan por separado. Estas preferencias no activan por sí solas el envío.</p><p role="status">{estado}</p></section>;
}
