import React from 'react';
import ClubDate from './ClubDate.jsx';
import {ContratosCelebra} from './AutorizacionCumpleanos.jsx';
import {nacimientoValido} from '../fecha-altamira.js';
import {fechaLocalAltamira,cumpleanosDelMes} from '../utils/cumpleanosAltamira.js';
export default function CalendarioCumpleanos({usuario,perfil}){
 const [lista,setLista]=React.useState([]),[estado,setEstado]=React.useState(''),[ocupado,setOcupado]=React.useState(false),[cargado,setCargado]=React.useState(false);
 const consulta=React.useRef(null);
 const [propio,setPropio]=React.useState(null),[activando,setActivando]=React.useState(false),[aviso,setAviso]=React.useState('');
 async function activar(){
  if(activando||ocupado)return;setActivando(true);setAviso('');
  try{const token=await usuario.getIdToken(),gestion=Boolean(perfil.gestionProfileId);
   const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(gestion?{action:'birthday-full-consent',acepta:true}:{action:'consentimiento-celebra-completo',perfilId:String(perfil.id),acepta:true})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();setAviso('Preferencia guardada.');await consultar();
  }catch{setAviso('No se pudo activar. Revisa las autorizaciones con Directiva.');}finally{setActivando(false);}
 }
 async function ocultar(){
  if(activando||ocupado)return;setActivando(true);setAviso('');
  try{
   const token=await usuario.getIdToken(),gestion=Boolean(perfil.gestionProfileId);
   const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(gestion?{action:'birthday-calendar-consent',acepta:false}:{action:'consentimiento-calendario-cumpleanos',perfilId:String(perfil.id),acepta:false})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();setAviso('Ya no apareces en el calendario.');await consultar();
  }catch{setAviso('No se pudo guardar la preferencia. Inténtalo de nuevo.');}finally{setActivando(false);}
 }
 const [fechaNacimiento,setFechaNacimiento]=React.useState('');
 async function guardarFecha(){
  if(activando||ocupado||!nacimientoValido(fechaNacimiento))return;
  setActivando(true);setAviso('');
  try{
   const token=await usuario.getIdToken();
   const r=await fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'birthday-save',fechaNacimiento})});
   const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'No se pudo guardar la fecha.');
   setFechaNacimiento('');setAviso('Fecha privada guardada. Revisa ahora tu preferencia de visibilidad.');await consultar();
  }catch(e){setAviso(e.message||'No se pudo guardar la fecha.');}finally{setActivando(false);}
 }
 const [seleccion,setSeleccion]=React.useState(null);
 async function consultar(){
  if(!usuario||(!perfil?.gestionProfileId&&!perfil?.id)||consulta.current)return;
  const control=new AbortController();consulta.current=control;
  setOcupado(true);setLista([]);setSeleccion(null);setCargado(false);setEstado('Consultando calendario…');
  try{
   const token=await usuario.getIdToken();
   if(control.signal.aborted)return;
   const gestion=Boolean(perfil.gestionProfileId);
   const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores?tipo=calendario-cumpleanos&perfilId='+encodeURIComponent(perfil.id),{method:gestion?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:control.signal,headers:{Authorization:'Bearer '+token,...(gestion?{'Content-Type':'application/json'}:{})},...(gestion?{body:JSON.stringify({action:'birthday-calendar-list'})}:{})});
   const d=await r.json();if(!r.ok||!d.ok||!Array.isArray(d.cumpleanos))throw Error();
   if(control.signal.aborted)return;
   setLista(d.cumpleanos);setPropio(d.estadoPropio||null);setCargado(true);setEstado(d.cumpleanos.length?d.cumpleanos.length+' cumpleaños visibles en el calendario.':'No hay cumpleaños autorizados. Revisa las preferencias y permisos familiares.');
  }catch{if(!control.signal.aborted)setEstado('No se pudo consultar el calendario. Inténtalo de nuevo.');}
  finally{if(consulta.current===control){consulta.current=null;if(!control.signal.aborted)setOcupado(false);}}
 }
 React.useEffect(()=>{
  setLista([]);setSeleccion(null);setCargado(false);setEstado('');setOcupado(false);setPropio(null);setAviso('');setFechaNacimiento('');
  if(usuario?.uid&&(perfil?.id||perfil?.gestionProfileId))void consultar();
  return()=>{consulta.current?.abort();consulta.current=null;};
 },[usuario?.uid,perfil?.id,perfil?.gestionProfileId]);

 const hoy=fechaLocalAltamira();
 const [ano,mes,dia]=hoy.split('-').map(Number);
 const [mesVisible,setMesVisible]=React.useState(()=>new Date(Date.UTC(ano,mes-1,1)));
 const y=mesVisible.getUTCFullYear(),m=mesVisible.getUTCMonth();
 const inicio=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
 const dias=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 const visibles=cumpleanosDelMes(lista,y,m+1);
 const [fotos,setFotos]=React.useState({});
 const idsDia=JSON.stringify(visibles.filter(p=>p.dia===seleccion&&p.id).map(p=>p.id));
 React.useEffect(()=>{setFotos({});if(!usuario||!perfil||seleccion==null)return;const control=new AbortController();const gestion=Boolean(perfil.gestionProfileId);(async()=>{try{const token=await usuario.getIdToken();for(const id of JSON.parse(idsDia)){if(control.signal.aborted)return;try{const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores?'+new URLSearchParams({tipo:'foto-calendario-cumpleanos',perfilId:String(perfil.id),destinatario:id}),{method:gestion?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:control.signal,headers:{Authorization:'Bearer '+token,...(gestion?{'Content-Type':'application/json'}:{})},...(gestion?{body:JSON.stringify({action:'birthday-calendar-photo',destinatario:id})}:{})});const d=await r.json();if(!control.signal.aborted&&r.ok&&d.ok&&d.foto)setFotos(prev=>({...prev,[id]:d.foto}));}catch{}}}catch{}})();return()=>control.abort();},[idsDia,seleccion,usuario,perfil?.id,perfil?.gestionProfileId]);
 const mover=n=>{setSeleccion(null);setMesVisible(new Date(Date.UTC(y,m+n,1)));};
 return <section className="card altamira-cumple-panel celebra-calendario"><h3>🗓️ Calendario de cumpleaños</h3><div className="celebra-cal-nav"><button type="button" aria-label="Mes anterior" onClick={()=>mover(-1)}>‹</button><strong>{new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(mesVisible)}</strong><button type="button" aria-label="Mes siguiente" onClick={()=>mover(1)}>›</button></div><div className="celebra-cal-grid">{['L','M','X','J','V','S','D'].map((d,i)=><small key={'s'+i}>{d}</small>)}{Array.from({length:inicio},(_,i)=><span key={'v'+i}/>)}{Array.from({length:dias},(_,i)=><button type="button" key={i} className={visibles.some(p=>p.dia===i+1)?"celebra-dia-cumple":undefined} aria-label={`${i+1}, ${visibles.filter(p=>p.dia===i+1).length} cumpleaños`} aria-pressed={seleccion===i+1} aria-current={y===ano&&m===mes-1&&i+1===dia?'date':undefined} disabled={!cargado||ocupado} onClick={()=>setSeleccion(i+1)}><b>{i+1}</b>{visibles.some(p=>p.dia===i+1)&&<span className="celebra-cal-marca" aria-hidden="true">🎂</span>}</button>)}</div><div className="celebra-cal-leyenda"><span>● Hoy</span><span>🎂 Cumpleaños</span></div><button type="button" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Actualizar calendario'}</button><p role="status">{estado}</p>{propio&&<div className="celebra-buzon-mensaje"><strong>Mi visibilidad en el calendario</strong><p>{propio.estado==='visible'?'Tu cumpleaños está compartido con el club.':propio.estado==='sin_fecha'?'Falta tu fecha de nacimiento privada o no está vinculada a tu perfil.':propio.estado==='permiso_pendiente'?'Falta una autorización válida. Consulta con Directiva.':'Tu cumpleaños no está compartido en el calendario.'}</p>{propio.estado==='sin_fecha'&&perfil.gestionProfileId&&<><label>Mi fecha de nacimiento privada<ClubDate aria-label="Mi fecha de nacimiento privada" max={hoy} value={fechaNacimiento} onChange={e=>setFechaNacimiento(e.target.value)} disabled={ocupado||activando}/></label><button type="button" disabled={ocupado||activando||!nacimientoValido(fechaNacimiento)} onClick={guardarFecha}>{activando?'Guardando…':'Guardar mi fecha privada'}</button></>}{propio.estado==='visible'&&<button type="button" disabled={ocupado||activando} onClick={ocultar}>{activando?'Guardando…':'No aparecer en el calendario'}</button>}{propio.estado==='privado'&&propio.activable&&<button type="button" disabled={ocupado||activando} onClick={activar}>{activando?'Guardando…':'Compartir mi cumpleaños y aparecer en el calendario'}</button>}<small>La visibilidad del calendario es independiente de las felicitaciones. Puedes desactivarla aquí o en Preferencias.</small><p role="status">{aviso}</p></div>}{perfil?.gestionProfileId==='directiva'&&<DiagnosticoCalendario key={usuario?.uid} usuario={usuario} actualizarCalendario={consultar}/>}{cargado&&seleccion==null&&visibles.length===0&&<p>No hay cumpleaños autorizados este mes. Puedes consultar otros meses.</p>}{seleccion==null&&visibles.length>0&&<><h4>Celebraciones del mes</h4>{[...visibles].sort((a,b)=>a.dia-b.dia).map((p,i)=><button type="button" className="celebra-cal-resumen" key={p.id||i} onClick={()=>setSeleccion(p.dia)}><b>{p.dia}</b><span>{p.nombre}<small>{p.categoria}</small></span><span>🎂</span></button>)}</>}{seleccion!=null&&<><h4>🎂 Cumpleaños del día {seleccion}</h4>{!visibles.some(p=>p.dia===seleccion)&&<p>No hay cumpleaños autorizados cargados para este día.</p>}{visibles.filter(p=>p.dia===seleccion).map((p,i)=><div key={p.id||p.nombre+'-'+i} className="celebra-cal-evento"><div className="celebra-avatar" aria-hidden="true">{fotos[p.id]?<img key={fotos[p.id]} src={fotos[p.id]} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/>:null}{String(p.nombre||"").trim().split(/\s+/).slice(0,2).map(n=>n[0]?.toUpperCase()).join("")||"🎂"}</div><div><strong>{p.nombre}</strong><small>{p.categoria}</small></div></div>)}</>}<p>Los adultos con fecha vinculada aparecen por defecto salvo que hayan desactivado su visibilidad o exista una autorización pendiente. Los menores requieren autorización familiar vigente. No se publica la edad ni el año de nacimiento.</p></section>;
}



const motivosCalendario={visible:'Visible en el calendario',sinCuenta:'Sin cuenta vinculada',sinFecha:'Falta registrar la fecha privada',identidadNoCoincide:'Fecha vinculada a otra cuenta: revisar ficha',fechaInvalida:'Fecha de nacimiento no válida',privadosORevocados:'Preferencia privada o permiso retirado',preferenciaPendiente:'Falta activar la visibilidad',permisoPendiente:'Falta autorización específica del calendario',permisoCaducado:'Autorización caducada',permisoNoVerificado:'Autorización o fecha pendiente de verificar',fichaInvalida:'Ficha no válida'};
function DiagnosticoCalendario({usuario,actualizarCalendario}){
 const [filas,setFilas]=React.useState(null),[contratos,setContratos]=React.useState(null),[estado,setEstado]=React.useState(''),[ocupado,setOcupado]=React.useState(false);
 const control=React.useRef(null);
 React.useEffect(()=>()=>{control.current?.abort();},[]);
 async function consultar(){
  if(control.current)return;
  const c=new AbortController();control.current=c;setOcupado(true);setEstado('');setFilas(null);setContratos(null);
  try{
   const token=await usuario.getIdToken();
   const r=await fetch('/api/historial-jugadores?tipo=contratos-celebra-directiva',{credentials:'same-origin',cache:'no-store',signal:c.signal,headers:{Authorization:'Bearer '+token}});
   const d=await r.json();if(!r.ok||!d.ok||!Array.isArray(d.estadoCalendario))throw Error();
   if(!c.signal.aborted){setFilas(d.estadoCalendario);setContratos({candidatos:d.candidatos||[],diagnostico:d.diagnostico||null});}
  }catch{if(!c.signal.aborted)setEstado('No se pudo consultar el diagnóstico. Revisa tu sesión de Directiva.');}
  finally{if(control.current===c){control.current=null;if(!c.signal.aborted)setOcupado(false);}}
 }
 return <div className="celebra-buzon-mensaje"><strong>Diagnóstico de cumpleaños · Directiva</strong><p>Comprueba por qué no aparece cada ficha sin modificar sus permisos.</p><button type="button" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Consultar diagnóstico de cumpleaños'}</button>{estado&&<p role="status">{estado}</p>}{filas&&<><p role="status">{filas.filter(f=>f.motivo==='visible').length} visibles · {filas.filter(f=>f.motivo!=='visible').length} no visibles de {filas.length} fichas revisadas.</p>{contratos?.candidatos.length>0&&<><p>{contratos.candidatos.length} fichas pueden revisarse con contratos en papel existentes. Comprueba el dorsal y la fecha antes de confirmar.</p><ContratosCelebra usuario={usuario} inicial={contratos} onSaved={()=>{void actualizarCalendario();void consultar();}}/></>}<div>{[...filas].sort((a,b)=>Number(a.motivo==='visible')-Number(b.motivo==='visible')).map((f,i)=><div className="celebra-buzon-mensaje" key={i}><strong>{f.nombre}</strong><small>{f.categoria||'Sin categoría'}{f.dorsal?' · #'+f.dorsal:''}{f.referencia?' · Ref. '+f.referencia:''}</small><p>{motivosCalendario[f.motivo]||'Revisión necesaria'}</p></div>)}</div><button type="button" onClick={()=>{setFilas(null);setContratos(null);}}>Ocultar diagnóstico</button></>}</div>;
}


