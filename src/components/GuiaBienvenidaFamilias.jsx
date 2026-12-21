import React,{useState} from 'react';

const pasos=[
 ['Bienvenida','Conoce el C.D. Rafael Altamira Picanya y los valores de respeto, compañerismo y esfuerzo.'],
 ['Tu perfil','Revisa tus datos y consulta con Directiva si falta vincular algún jugador autorizado. No compartas contraseñas ni PIN.'],
 ['Calendario','Consulta partidos, entrenamientos y eventos disponibles para tu perfil. Confirma los horarios antes de desplazarte.'],
 ['Asistencia','Comunica la disponibilidad del jugador mediante las opciones habilitadas para tu perfil.'],
 ['Comunicaciones','Consulta los avisos del club y activa las notificaciones si están disponibles y deseas recibirlas.'],
 ['Privacidad y ayuda','Respeta la privacidad de otros jugadores. Contacta con Directiva para resolver dudas o gestionar autorizaciones.']
];
export default function GuiaBienvenidaFamilias({onFinalizar,onCerrar}){
 const [paso,setPaso]=useState(0);
 const [terminada,setTerminada]=useState(false);
 const [titulo,descripcion]=pasos[paso];
 const estilo={padding:'9px 14px',border:'1px solid #d4af37',borderRadius:8,background:'#142740',color:'#d4af37'};
 return <section aria-label="Guía de bienvenida" style={{padding:16,border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}>
 <h3 style={{color:'#d4af37'}}>Bienvenidos a la familia Altamira</h3>
 {terminada?<><p role="status">Has completado la guía de bienvenida.</p><button type="button" style={estilo} onClick={()=>{setPaso(0);setTerminada(false);}}>Volver a consultar</button></>:<>
 <p>Paso {paso+1} de {pasos.length}</p><progress aria-label="Progreso de la guía" value={paso+1} max={pasos.length} style={{width:'100%'}}/>
 <div aria-live="polite"><h4>{titulo}</h4><p>{descripcion}</p></div>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button type="button" style={estilo} disabled={paso===0} onClick={()=>setPaso(p=>Math.max(0,p-1))}>Anterior</button>
 <button type="button" style={estilo} onClick={()=>{if(paso===pasos.length-1){setTerminada(true);onFinalizar?.();}else setPaso(p=>Math.min(p+1,pasos.length-1));}}>{paso===pasos.length-1?'Finalizar':'Siguiente'}</button></div></>}
 {typeof onCerrar==='function' && <button type="button" style={{...estilo,marginTop:8}} onClick={onCerrar}>Cerrar guía</button>}
 </section>;
}
