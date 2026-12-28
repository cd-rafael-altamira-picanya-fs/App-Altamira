import React from 'react';
import {fechaLocalAltamira} from '../utils/cumpleanosAltamira.js';
export default function CalendarioCumpleanos({usuario,perfil}){
 const [lista,setLista]=React.useState([]),[estado,setEstado]=React.useState(''),[ocupado,setOcupado]=React.useState(false);
 const bloqueo=React.useRef(false);
 async function consultar(){if(!usuario||!perfil||bloqueo.current)return;bloqueo.current=true;setOcupado(true);setLista([]);setEstado('');try{const token=await usuario.getIdToken();const gestion=Boolean(perfil.gestionProfileId);const r=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores?tipo=calendario-cumpleanos&perfilId='+encodeURIComponent(perfil.id),{method:gestion?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,...(gestion?{'Content-Type':'application/json'}:{})},...(gestion?{body:JSON.stringify({action:'birthday-calendar-list'})}:{})});const d=await r.json();if(!r.ok||!d.ok||!Array.isArray(d.cumpleanos))throw Error();setLista(d.cumpleanos);setEstado(d.cumpleanos.length?'Calendario actualizado.':'No hay cumpleaños autorizados.');}catch{setEstado('No se pudo consultar el calendario.');}finally{bloqueo.current=false;setOcupado(false);}}

 const hoy=fechaLocalAltamira();
 const [ano,mes,dia]=hoy.split('-').map(Number);
 const [mesVisible,setMesVisible]=React.useState(()=>new Date(Date.UTC(ano,mes-1,1)));
 const y=mesVisible.getUTCFullYear(),m=mesVisible.getUTCMonth();
 const inicio=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
 const dias=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 const visibles=lista.filter(p=>typeof p.mesDia==='string'&&Number(p.mesDia.slice(0,2))===m+1).map(p=>({...p,dia:Number(p.mesDia.slice(3))===29&&m===1&&dias===28?28:Number(p.mesDia.slice(3))}));
 const mover=n=>setMesVisible(new Date(Date.UTC(y,m+n,1)));
 return <section className="card altamira-cumple-panel"><h3>🗓️ Calendario de cumpleaños</h3><div className="celebra-cal-nav"><button type="button" aria-label="Mes anterior" onClick={()=>mover(-1)}>‹</button><strong>{new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(mesVisible)}</strong><button type="button" aria-label="Mes siguiente" onClick={()=>mover(1)}>›</button></div><div className="celebra-cal-grid">{['L','M','X','J','V','S','D'].map((d,i)=><small key={'s'+i}>{d}</small>)}{Array.from({length:inicio},(_,i)=><span key={'v'+i}/>)}{Array.from({length:dias},(_,i)=><span key={i} className={visibles.some(p=>p.dia===i+1)?"celebra-dia-cumple":undefined} aria-current={y===ano&&m===mes-1&&i+1===dia?'date':undefined}>{i+1}</span>)}</div><button type="button" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Consultar cumpleaños autorizados'}</button><p role="status">{estado}</p>{visibles.map((p,i)=><div key={i} className="celebra-cal-evento"><strong>🎂 {p.dia} · {p.nombre}</strong><small>{p.categoria}</small></div>)}<p>Solo se muestran cumpleaños autorizados expresamente. No se publica la edad ni el año de nacimiento.</p></section>;
}
