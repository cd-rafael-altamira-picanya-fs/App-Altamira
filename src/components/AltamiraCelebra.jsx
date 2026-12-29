import React,{useState,useEffect,useRef} from 'react';
import './AltamiraCelebra.css';
export default function AltamiraCelebra({hoy,buzon,recuerdos,calendario,privacidad,administracion}){
 const [vista,setVista]=useState('hoy');
 const contenido=useRef(null);
 useEffect(()=>{if(vista!=='hoy')contenido.current?.focus();},[vista]);
 const descripciones={buzon:'Felicitaciones y agradecimientos',recuerdos:'Celebraciones anteriores',calendario:'Próximos cumpleaños',privacidad:'Privacidad y permisos',administracion:'Moderación y autorizaciones'};
 const opciones=[['hoy','🎉','Protagonistas del día',hoy],['buzon','💌','Mi buzón',buzon],['recuerdos','📖','Mis recuerdos',recuerdos],['calendario','🗓️','Calendario',calendario],['privacidad','⚙️','Preferencias',privacidad],['administracion','🛡️','Administrar celebraciones',administracion]].filter(x=>x[3]!=null);
 return <section className="altamira-celebra"><header className="celebra-portada"><div aria-hidden="true" className="celebra-estrellas">{Array.from({length:24},(_,i)=><span key={i} style={{left:(i*83%97)+'%',top:(i*37%91)+'%',animationDelay:(i%5)+'s'}}>✦</span>)}</div><small>C.D. RAFAEL ALTAMIRA</small><div className="celebra-tarta" aria-hidden="true">🎂</div><h2>ALTAMIRA CELEBRA</h2><p>Porque cada integrante de nuestra familia es especial.</p></header>{vista==='hoy'&&<div className="celebra-contenido">{hoy}</div>}<nav aria-label="Apartados de cumpleaños">{opciones.filter(x=>x[0]!=='hoy').map(([id,emoji,titulo])=><button key={id} type="button" className={id==='administracion'?'celebra-admin':undefined} aria-pressed={vista===id} onClick={()=>setVista(v=>v===id?'hoy':id)}><span aria-hidden="true">{emoji}</span><strong>{titulo}</strong><small>{descripciones[id]}</small></button>)}</nav>{vista!=='hoy'&&<div className="celebra-contenido" ref={contenido} tabIndex={-1}><button type="button" className="celebra-volver" onClick={()=>setVista('hoy')}>‹ Volver a protagonistas del día</button>{opciones.find(x=>x[0]===vista)?.[3]}</div>}<footer>Un equipo, una familia, un sentimiento. 💙💛</footer></section>;
}

