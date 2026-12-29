import React from 'react';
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
 const [seleccion,setSeleccion]=React.useState(null);
 async function consultar(){
  if(!usuario||(!perfil?.gestionProfileId&&!perfil?.id)||consulta.current)return;
  const control=new AbortController();consulta.current=control;
  setOcupado(true);setLista([]);setSeleccion(null);setCargado(false);setEstado('Consultando cumpleaños autorizados…');
  try{
   const token=await usuario.getIdToken();
   if(control.signal.aborted)return;
   const gestion=Boolean(perfil.gestionProfileId);
   const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores?tipo=calendario-cumpleanos&perfilId='+encodeURIComponent(perfil.id),{method:gestion?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:control.signal,headers:{Authorization:'Bearer '+token,...(gestion?{'Content-Type':'application/json'}:{})},...(gestion?{body:JSON.stringify({action:'birthday-calendar-list'})}:{})});
   const d=await r.json();if(!r.ok||!d.ok||!Array.isArray(d.cumpleanos))throw Error();
   if(control.signal.aborted)return;
   setLista(d.cumpleanos);setPropio(d.estadoPropio||null);setCargado(true);setEstado(d.cumpleanos.length?d.cumpleanos.length+' cumpleaños autorizados en el calendario.':'No hay cumpleaños autorizados. Revisa las preferencias y permisos familiares.');
  }catch{if(!control.signal.aborted)setEstado('No se pudo consultar el calendario. Inténtalo de nuevo.');}
  finally{if(consulta.current===control){consulta.current=null;if(!control.signal.aborted)setOcupado(false);}}
 }
 React.useEffect(()=>{
  setLista([]);setSeleccion(null);setCargado(false);setEstado('');setOcupado(false);setPropio(null);setAviso('');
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
 return <section className="card altamira-cumple-panel celebra-calendario"><h3>🗓️ Calendario de cumpleaños</h3><div className="celebra-cal-nav"><button type="button" aria-label="Mes anterior" onClick={()=>mover(-1)}>‹</button><strong>{new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(mesVisible)}</strong><button type="button" aria-label="Mes siguiente" onClick={()=>mover(1)}>›</button></div><div className="celebra-cal-grid">{['L','M','X','J','V','S','D'].map((d,i)=><small key={'s'+i}>{d}</small>)}{Array.from({length:inicio},(_,i)=><span key={'v'+i}/>)}{Array.from({length:dias},(_,i)=><button type="button" key={i} className={visibles.some(p=>p.dia===i+1)?"celebra-dia-cumple":undefined} aria-label={`${i+1}, ${visibles.filter(p=>p.dia===i+1).length} cumpleaños`} aria-pressed={seleccion===i+1} aria-current={y===ano&&m===mes-1&&i+1===dia?'date':undefined} disabled={!cargado||ocupado} onClick={()=>setSeleccion(i+1)}><b>{i+1}</b>{visibles.some(p=>p.dia===i+1)&&<span className="celebra-cal-marca" aria-hidden="true">🎂</span>}</button>)}</div><div className="celebra-cal-leyenda"><span>● Hoy</span><span>🎂 Cumpleaños</span></div><button type="button" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Actualizar cumpleaños autorizados'}</button><p role="status">{estado}</p>{propio&&<div className="celebra-buzon-mensaje"><strong>Mi visibilidad en el calendario</strong><p>{propio.estado==='visible'?'Tu cumpleaños está compartido con el club.':propio.estado==='sin_fecha'?'Falta tu fecha de nacimiento privada o no está vinculada a tu perfil.':propio.estado==='permiso_pendiente'?'Falta una autorización válida. Consulta con Directiva.':'Tu cumpleaños no está compartido en el calendario.'}</p>{propio.estado==='privado'&&propio.activable&&<button type="button" disabled={ocupado||activando} onClick={activar}>{activando?'Guardando…':'Compartir mi cumpleaños y aparecer en el calendario'}</button>}<small>Para retirar el permiso, entra en Preferencias.</small><p role="status">{aviso}</p></div>}{cargado&&seleccion==null&&visibles.length===0&&<p>No hay cumpleaños autorizados este mes. Puedes consultar otros meses.</p>}{seleccion==null&&visibles.length>0&&<><h4>Celebraciones del mes</h4>{[...visibles].sort((a,b)=>a.dia-b.dia).map((p,i)=><button type="button" className="celebra-cal-resumen" key={p.id||i} onClick={()=>setSeleccion(p.dia)}><b>{p.dia}</b><span>{p.nombre}<small>{p.categoria}</small></span><span>🎂</span></button>)}</>}{seleccion!=null&&<><h4>🎂 Cumpleaños del día {seleccion}</h4>{!visibles.some(p=>p.dia===seleccion)&&<p>No hay cumpleaños autorizados cargados para este día.</p>}{visibles.filter(p=>p.dia===seleccion).map((p,i)=><div key={p.id||p.nombre+'-'+i} className="celebra-cal-evento"><div className="celebra-avatar" aria-hidden="true">{fotos[p.id]?<img key={fotos[p.id]} src={fotos[p.id]} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/>:null}{String(p.nombre||"").trim().split(/\s+/).slice(0,2).map(n=>n[0]?.toUpperCase()).join("")||"🎂"}</div><div><strong>{p.nombre}</strong><small>{p.categoria}</small></div></div>)}</>}<p>Solo se muestran cumpleaños autorizados expresamente. No se publica la edad ni el año de nacimiento.</p></section>;
}

