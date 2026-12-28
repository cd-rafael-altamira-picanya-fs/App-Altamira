import React from 'react';
import {fechaLocalAltamira} from '../utils/cumpleanosAltamira.js';
export default function CalendarioCumpleanos(){
 const hoy=fechaLocalAltamira();
 const [ano,mes,dia]=hoy.split('-').map(Number);
 const [mesVisible,setMesVisible]=React.useState(()=>new Date(Date.UTC(ano,mes-1,1)));
 const y=mesVisible.getUTCFullYear(),m=mesVisible.getUTCMonth();
 const inicio=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
 const dias=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 const mover=n=>setMesVisible(new Date(Date.UTC(y,m+n,1)));
 return <section className="card altamira-cumple-panel"><h3>🗓️ Calendario de cumpleaños</h3><div className="celebra-cal-nav"><button type="button" aria-label="Mes anterior" onClick={()=>mover(-1)}>‹</button><strong>{new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(mesVisible)}</strong><button type="button" aria-label="Mes siguiente" onClick={()=>mover(1)}>›</button></div><div className="celebra-cal-grid">{['L','M','X','J','V','S','D'].map((d,i)=><small key={'s'+i}>{d}</small>)}{Array.from({length:inicio},(_,i)=><span key={'v'+i}/>)}{Array.from({length:dias},(_,i)=><span key={i} aria-current={y===ano&&m===mes-1&&i+1===dia?'date':undefined}>{i+1}</span>)}</div><p>Los próximos cumpleaños solo se mostrarán cuando exista autorización específica para compartirlos anticipadamente.</p></section>;
}
