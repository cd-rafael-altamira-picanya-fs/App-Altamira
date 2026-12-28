import './CumpleanosPanel.css';
import React,{useState,useRef} from 'react';
export default function PrivacidadCumpleanosGestion({llamar,usuario}){
 const guardando=useRef(false);
 const [ocupado,setOcupado]=useState(false),[estado,setEstado]=useState('');
 async function guardar(acepta){if(ocupado||guardando.current)return;guardando.current=true;setOcupado(true);setEstado('');try{if(llamar)await llamar('birthday-consent',{acepta});else{const token=await usuario.getIdToken();const r=await fetch('/api/gestion-perfil-auth',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'birthday-consent',acepta})});const d=await r.json();if(!r.ok||!d.ok)throw Error();}setEstado(acepta?'Cumpleaños compartido.':'Cumpleaños privado.');}catch{setEstado('No se pudo guardar la preferencia.');}finally{guardando.current=false;setOcupado(false);}}
 return <section className="card altamira-cumple-panel" style={{border:'1px solid #CAAA35',padding:16}}><h3 style={{color:'#f4d36a'}}>Privacidad de mi cumpleaños</h3><p>Solo se comparte tu nombre y perfil el día de tu cumpleaños si lo autorizas. Puedes retirar el consentimiento en cualquier momento.</p><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>guardar(true)}>Permitir felicitaciones</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>guardar(false)}>Mantener privado</button><p role="status">{estado}</p></section>;
}
