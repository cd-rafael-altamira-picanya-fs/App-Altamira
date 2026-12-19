import React,{useState} from 'react';
export default function PanelDerechoAcceso({auth}){
 const [perfilId,setPerfilId]=useState('');
 const [ocupado,setOcupado]=useState(false);
 const [mensaje,setMensaje]=useState('');
 const [solicitud,setSolicitud]=useState(null);
 async function ejecutar(action){
  const usuario=auth.currentUser;
  if(!usuario||ocupado)return;
  setOcupado(true);setMensaje('');setSolicitud(null);
  try{
   const token=await usuario.getIdToken();
   const r=await fetch('/api/derecho-acceso',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(action.endsWith('-representado')?{action,perfilId:perfilId.trim()}:{action})});
   const d=await r.json();
   if(auth.currentUser?.uid!==usuario.uid)return;
   setMensaje(d.error||d.mensaje||(r.ok?(d.solicitud?'Solicitud localizada.':'No consta ninguna solicitud.'):'No se pudo completar la operación.'));
   if(r.ok&&d.solicitud)setSolicitud(d.solicitud);
  }catch{setMensaje('No se pudo conectar. Inténtalo más tarde.');}
  finally{setOcupado(false);}
 }
 return <section style={{padding:10,border:'1px solid rgba(202,170,53,.35)',borderRadius:8}}>
  <h4 style={{color:'#f4d36a'}}>Derecho de acceso · RGPD</h4>
  <p>Solicita información sobre el tratamiento de tus datos personales y una copia de los datos que te correspondan. El plazo ordinario de respuesta es de un mes.</p>
  <p className="info-card-sub">Función en pruebas. Si no está disponible, contacta con Directiva. No adjuntes documentos sensibles.</p>
  <button type="button" className="btn-primary" disabled={ocupado} onClick={()=>ejecutar('solicitar')}>Solicitar acceso a mis datos</button>
  <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>ejecutar('consultar')}>Consultar mi solicitud</button>
  <details style={{marginTop:12}}>
   <summary style={{color:'#f4d36a'}}>Solicitud como representante legal</summary>
   <p>Solicita a Directiva la autorización específica y la referencia del perfil. Esta referencia no concede acceso por sí sola.</p>
   <label>Referencia del perfil autorizado
    <input value={perfilId} maxLength={180} disabled={ocupado} onChange={e=>{setPerfilId(e.target.value);setSolicitud(null);setMensaje('');}} autoComplete="off"/>
   </label>
   <button type="button" className="btn-primary" disabled={ocupado||!perfilId.trim()} onClick={()=>ejecutar('solicitar-representado')}>Solicitar como representante</button>
   <button type="button" className="btn-rsvp" disabled={ocupado||!perfilId.trim()} onClick={()=>ejecutar('consultar-representado')}>Consultar solicitud del representado</button>
  </details>
  <p role="status">{ocupado?'Consultando…':mensaje}</p>
  {solicitud&&<p>Estado: {({pendiente:'Pendiente',en_revision:'En revisión',respondida:'Respondida'})[solicitud.estado]||'Consultar con Directiva'}</p>}
 </section>;
}
