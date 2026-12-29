import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
export default function ConsentimientoCumpleanos({usuario,perfil,gestion=false}){
 const guardando=useRef(false);
 const [estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 async function guardar(acepta,calendario=false,ambos=false){
  if(guardando.current||ocupado||!usuario||(!gestion&&!perfil?.id))return;
  guardando.current=true;setOcupado(true);setEstado('');
  try{
   const token=await usuario.getIdToken();
   const res=await fetch(gestion?'/api/gestion-perfil-auth':'/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(gestion?{action:ambos?'birthday-full-consent':calendario?'birthday-calendar-consent':'birthday-consent',acepta}:{action:ambos?'consentimiento-celebra-completo':calendario?'consentimiento-calendario-cumpleanos':'consentimiento-cumpleanos',perfilId:String(perfil.id),acepta})});
   const datos=await res.json();
   if(!res.ok||!datos.ok){setEstado('No se pudo guardar. Comprueba los permisos existentes; para menores se requiere autorización familiar vigente para esta finalidad.');return;}
   setEstado(ambos?(acepta?'Felicitaciones y calendario activados.':'Cumpleaños privado; calendario desactivado.'):calendario?(acepta?'Permiso de calendario guardado.':'Permiso de calendario retirado.'):acepta?'Cumpleaños compartido con el club.':'Cumpleaños privado.');
  }catch{setEstado('No se pudo guardar. Inténtalo de nuevo.');}finally{guardando.current=false;setOcupado(false);}
 }
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>Privacidad de mi cumpleaños</h3>
 <p>Compartir es voluntario. Solo se muestra tu nombre, categoría y fotografía autorizada el día de tu cumpleaños, nunca tu edad ni tu fecha completa. Si eres menor, también se necesita autorización vigente de tu representante legal. Puedes retirar tu consentimiento en cualquier momento.</p>
 <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>guardar(true,false,true)}>Compartir cumpleaños y aparecer en el calendario</button>
 <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>guardar(false,false,true)}>Mantener cumpleaños privado</button>
 <div className="celebra-permiso-calendario"><h4>🗓️ Próximos cumpleaños</h4><p>Los adultos con fecha vinculada aparecen por defecto salvo que hayan desactivado la visibilidad o tengan una autorización pendiente. Los menores necesitan autorización familiar vigente. Puedes salir solo del calendario y mantener las felicitaciones. Se muestra el nombre, día, mes, categoría y fotografía autorizada. No se publica el año de nacimiento ni la edad.</p><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>guardar(true,true)}>Permitir aparecer en el calendario</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>guardar(false,true)}>No aparecer en el calendario</button></div><p role="status">{estado}</p></section>;
}

