import ClubDate from './ClubDate.jsx';
import './CumpleanosPanel.css';
import React,{useEffect,useState,useRef} from 'react';
import CumpleanosPersonal from './CumpleanosPersonal.jsx';
import {nacimientoValido,fechaMadrid} from '../fecha-altamira.js';

export default function CumpleanosGestion({perfil,usuario,escudo,mostrarFormulario=false}) {
  const id=perfil?.gestionProfileId;
  const bloqueo=useRef(false);
  const revision=useRef(0);
  const [estado,setEstado]=useState(null);
  const [fecha,setFecha]=useState('');
  const [error,setError]=useState('');
  const [ocupado,setOcupado]=useState(false);
  async function consultar(action,fechaNacimiento,signal) {
    const token=await usuario.getIdToken();
    const res=await fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,fechaNacimiento})});
    const data=await res.json();
    if(!res.ok||!data.ok||data.profileId!==id) throw Error('No se pudo comprobar el perfil.');
    return data;
  }
  useEffect(()=>{
    if(!id||!usuario)return;
    const c=new AbortController();
    let dia='';
    const actualizar=()=>{const hoy=fechaMadrid();if(dia===hoy)return;dia=hoy;const version=revision.current;consultar('birthday-status',undefined,c.signal).then(d=>{if(!c.signal.aborted&&version===revision.current&&!bloqueo.current)setEstado(d);}).catch(()=>{dia='';});};
    actualizar();
    const timer=setInterval(actualizar,60000);
    window.addEventListener('focus',actualizar);
    return ()=>{c.abort();clearInterval(timer);window.removeEventListener('focus',actualizar);};
  },[id,usuario]);
  if(!id||estado?.profileId!==id)return null;
  if(estado.completa)return <CumpleanosPersonal uid={'gestion:'+id} nombre={perfil.nombre} foto={perfil.foto} escudo={escudo} indicadorPrivado={estado}/>;
  if(!mostrarFormulario)return null;
  return <section className="card altamira-cumple-panel altamira-cumple-alta" style={{border:'1px solid #CAAA35',padding:16}}>
    <h3 style={{color:'#f4d36a'}}>Tu cumpleaños Altamira</h3>
    <p>Completa tu fecha de nacimiento para recibir tu felicitación. Se guarda de forma privada.</p>
    <form onSubmit={async e=>{e.preventDefault();if(ocupado||bloqueo.current)return;if(!nacimientoValido(fecha)){setError('Introduce una fecha válida.');return;}bloqueo.current=true;revision.current++;setOcupado(true);setError('');try{setEstado(await consultar('birthday-save',fecha));setFecha('');}catch{setError('No se pudo guardar. Inténtalo de nuevo.');}finally{bloqueo.current=false;setOcupado(false);}}}>
      <label>Fecha de nacimiento <ClubDate disabled={ocupado} required max={fechaMadrid()} value={fecha} onChange={e=>setFecha(e.target.value)}/></label>
      {error&&<p role="alert">{error}</p>}
      <button className="btn-primary" disabled={ocupado} type="submit">{ocupado?'Guardando…':'Guardar fecha'}</button>
    </form>
  </section>;
}
