import React, { useEffect, useMemo, useState } from 'react';

const inicial = {
  nombre:'', apellido1:'', apellido2:'', fechaNacimiento:'', nacionalidad:'', dni:'', direccion:'', codigoPostal:'', localidad:'',
  telefono:'', email:'', categoria:'', genero:'', posicion:'', experiencia:'', clubAnterior:'',
  tallaCamiseta:'', tallaPantalon:'', tallaSudadera:'',
  tutorNombre:'', tutorDni:'', tutorParentesco:'', tutorTelefono:'', tutorEmail:'',
  emergenciaNombre:'', emergenciaParentesco:'', emergenciaTelefono:'', emergenciaTelefono2:'',
  permisoEntrenamientos:false, permisoPartidos:false, permisoDesplazamientos:false, permisoImagenes:false,
  aceptaPrivacidad:false, aceptaNormas:false, observaciones:'', website:''
};
const categorias=['Benjamín','Alevín','Juvenil','Valenta','Otra / Por determinar'];
const campo=(label,name,opts={})=>({label,name,...opts});

export default function InscripcionesPublicas({ esDirectiva=false }) {
  const [form,setForm]=useState(inicial);
  const [enviando,setEnviando]=useState(false);
  const [mensaje,setMensaje]=useState('');
  const [solicitudes,setSolicitudes]=useState([]);
  const [filtroEstado,setFiltroEstado]=useState('todos');
  const [filtroCategoria,setFiltroCategoria]=useState('todas');
  const categoriasSolicitudes=[...new Set(solicitudes.map(x=>x.categoria).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
  const solicitudesVisibles=solicitudes.filter(x=>(filtroEstado==='todos'||(x.estado||'pendiente')===filtroEstado)&&(filtroCategoria==='todas'||x.categoria===filtroCategoria));
  const [cargando,setCargando]=useState(false);
  const [error,setError]=useState('');
  const [borradores,setBorradores]=useState({});
  const [guardando,setGuardando]=useState('');
  const [recargar,setRecargar]=useState(0);
  const menor=useMemo(()=>{ if(!form.fechaNacimiento)return false; const n=new Date(form.fechaNacimiento+'T00:00:00'); const hoy=new Date(); let edad=hoy.getFullYear()-n.getFullYear(); const m=hoy.getMonth()-n.getMonth(); if(m<0||(m===0&&hoy.getDate()<n.getDate()))edad--; return edad<18; },[form.fechaNacimiento]);
  useEffect(()=>{
    if(!esDirectiva)return;
    let cancelado=false; setCargando(true); setError('');
    fetch('/api/solicitudes-inscripcion-jugadores',{credentials:'same-origin',cache:'no-store'})
      .then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'No se pudieron cargar las inscripciones.');if(!cancelado){const items=d.solicitudes||[];setSolicitudes(items);setBorradores(Object.fromEntries(items.map(x=>[x.id,{estado:x.estado||'pendiente',observaciones:x.observaciones||''}])));}})
      .catch(e=>{if(!cancelado)setError(e.message);}).finally(()=>{if(!cancelado)setCargando(false);});
    return()=>{cancelado=true;};
  },[esDirectiva,recargar]);
  const actualizar=(name,value)=>setForm(v=>({...v,[name]:value}));
  const enviar=async e=>{
    e.preventDefault(); if(enviando)return; setEnviando(true);setMensaje('');
    try{
      const r=await fetch('/api/solicitudes-inscripcion-jugadores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
      const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error(d.error||'No se pudo enviar la solicitud.');
      setForm(inicial);setMensaje('¡Solicitud recibida! La Directiva del C.D. Rafael Altamira Picanya la revisará y se pondrá en contacto contigo. Esta solicitud no crea todavía una ficha ni garantiza una plaza.');
    }catch(err){setMensaje(err.message||'No se pudo enviar la solicitud.');}finally{setEnviando(false);}
  };
  const guardar=async item=>{
    const b=borradores[item.id]||{estado:item.estado||'pendiente',observaciones:''};setGuardando(item.id);
    try{const r=await fetch('/api/solicitudes-inscripcion-jugadores',{method:'PATCH',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id,...b})});const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error(d.error||'No se pudo guardar.');setSolicitudes(v=>v.map(x=>x.id===item.id?d.solicitud:x));}
    catch(e){setError(e.message);}finally{setGuardando('');}
  };
  const inp=(label,name,type='text',required=false,extra={})=><label style={estilos.label}>{label}{required?' *':''}<input style={estilos.input} type={type} required={required} maxLength={extra.maxLength||160} value={form[name]||''} onChange={e=>actualizar(name,e.target.value)} autoComplete={extra.autoComplete||'off'}/></label>;
  const sel=(label,name,items,required=false)=><label style={estilos.label}>{label}{required?' *':''}<select style={estilos.input} required={required} value={form[name]||''} onChange={e=>actualizar(name,e.target.value)}><option value="">Selecciona…</option>{items.map(x=><option key={x} value={x}>{x}</option>)}</select></label>;
  const check=(label,name,required=false)=><label style={estilos.check}><input type="checkbox" required={required} checked={!!form[name]} onChange={e=>actualizar(name,e.target.checked)}/><span>{label}{required?' *':''}</span></label>;
  if(esDirectiva)return <section style={estilos.wrap}>
    <div style={estilos.cabecera}><small>GESTIÓN PRIVADA · SOLO DIRECTIVA</small><h2>Solicitudes de inscripción</h2><p>Datos personales de menores y adultos. Mantén esta información bajo acceso restringido.</p><div style={estilos.resumen}><span><b>{solicitudes.length}</b>Total</span><span><b>{solicitudes.filter(x=>x.estado==='pendiente').length}</b>Pendientes</span><span><b>{solicitudes.filter(x=>x.estado==='en_contacto').length}</b>En contacto</span><span><b>{solicitudes.filter(x=>x.estado==='lista_espera').length}</b>En espera</span><span><b>{solicitudes.filter(x=>x.estado==='aceptada').length}</b>Aceptadas</span></div><button style={estilos.boton} onClick={()=>setRecargar(v=>v+1)} disabled={cargando}>Actualizar</button></div>
    {error&&<p role="alert" style={estilos.error}>{error}</p>}{cargando&&<p>Cargando solicitudes…</p>}{!cargando&&!error&&!solicitudes.length&&<p style={estilos.card}>Todavía no hay inscripciones recibidas.</p>}
    <div style={estilos.admin}>
      <label style={estilos.label}>Filtrar por estado<select style={estilos.input} value={filtroEstado} onChange={e=>setFiltroEstado(e.target.value)}><option value="todos">Todos</option><option value="pendiente">Pendientes</option><option value="en_contacto">En contacto</option><option value="lista_espera">Lista de espera</option><option value="aceptada">Aceptadas</option><option value="descartada">Descartadas</option></select></label>
      <label style={estilos.label}>Filtrar por categoría<select style={estilos.input} value={filtroCategoria} onChange={e=>setFiltroCategoria(e.target.value)}><option value="todas">Todas</option>{categoriasSolicitudes.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
      <button type="button" style={estilos.boton} onClick={()=>{setFiltroEstado('todos');setFiltroCategoria('todas');}}>Limpiar filtros</button>
      <p role="status">{solicitudesVisibles.length} de {solicitudes.length} solicitudes</p>
    </div>
    {!cargando && !solicitudesVisibles.length && solicitudes.length>0 && <p>No hay solicitudes que coincidan con los filtros.</p>}
    {solicitudesVisibles.map(x=><article key={x.id} style={estilos.card}><div style={estilos.flex}><h3>{x.nombreCompleto}</h3><small>{x.creadoEn?new Date(x.creadoEn).toLocaleString('es-ES'):'Fecha no disponible'}</small></div><p><b>Fecha nacimiento:</b> {x.fechaNacimiento||'—'} · <b>Categoría:</b> {x.categoria||'—'} · {x.genero||''} · <b>DNI/NIE:</b> {x.dni||'No indicado'}</p><p><b>Contacto:</b> {x.telefono} · {x.email}</p><p><b>Dirección:</b> {[x.direccion,x.codigoPostal,x.localidad].filter(Boolean).join(', ')||'—'}</p>{x.tutorNombre&&<p><b>Tutor/a:</b> {x.tutorNombre} · {x.tutorParentesco||''} · DNI/NIE: {x.tutorDni||'No indicado'} · {x.tutorTelefono} · {x.tutorEmail}</p>}<p><b>Emergencia:</b> {x.emergenciaNombre} ({x.emergenciaParentesco}) · {x.emergenciaTelefono} {x.emergenciaTelefono2}</p><p><b>Deportivo:</b> {x.posicion||'—'} · Experiencia: {x.experiencia||'—'} · Club anterior: {x.clubAnterior||'—'}</p><p><b>Tallas:</b> Camiseta {x.tallaCamiseta||'—'} · Pantalón {x.tallaPantalon||'—'} · Sudadera {x.tallaSudadera||'—'}</p><p><b>Observaciones:</b> {x.observaciones||'—'}</p><p><b>Aviso al correo del club:</b> {x.notificacionEnviada?'Enviado':'No confirmado; revisar esta solicitud'}</p><p><b>Permisos:</b> Entrenos {x.permisoEntrenamientos?'Sí':'No'} · Partidos {x.permisoPartidos?'Sí':'No'} · Desplazamientos {x.permisoDesplazamientos?'Sí':'No'} · Imágenes {x.permisoImagenes?'Sí':'No'}</p><div style={estilos.admin}><label style={estilos.label}>Estado<select style={estilos.input} value={(borradores[x.id]||{}).estado||x.estado} onChange={e=>setBorradores(v=>({...v,[x.id]:{...(v[x.id]||{}),estado:e.target.value}}))}><option value="pendiente">Pendiente</option><option value="en_contacto">En contacto</option><option value="lista_espera">Lista de espera</option><option value="aceptada">Aceptada</option><option value="descartada">Descartada</option></select></label><label style={estilos.label}>Notas internas<textarea style={estilos.input} rows="2" maxLength="2000" value={(borradores[x.id]||{}).observaciones||''} onChange={e=>setBorradores(v=>({...v,[x.id]:{...(v[x.id]||{}),observaciones:e.target.value}}))}/></label><button style={estilos.boton} disabled={guardando===x.id} onClick={()=>guardar(x)}>{guardando===x.id?'Guardando…':'Guardar seguimiento'}</button></div></article>)}
  </section>;
  return <section style={estilos.wrap}>
    <header style={estilos.cabecera}><small>FORMA PARTE DEL EQUIPO</small><h2>Formulario de inscripción</h2><p>Solicitud para jugadores y jugadoras. La Directiva revisará tus datos y contactará contigo para continuar el proceso.</p></header>
    <aside style={estilos.nota}><strong>Documentación que deberás entregar presencialmente en el club para completar la inscripción:</strong><ul style={{margin:'8px 0 0',paddingLeft:22}}>{menor&&<><li>DNI original y en vigor del jugador o jugadora menor de edad.</li><li>DNI original y en vigor del padre, madre o tutor legal.</li></>}<li>Certificado acreditativo de titularidad de la cuenta bancaria donde se domiciliarán los recibos.</li></ul></aside>
    {mensaje&&<p role="status" style={estilos.feedback}>{mensaje}</p>}
    <form onSubmit={enviar} style={estilos.form}>
      <h3>1. Datos del jugador o jugadora</h3><div style={estilos.grid}>
        {inp('Nombre','nombre','text',true)}{inp('Primer apellido','apellido1','text',true)}{inp('Segundo apellido','apellido2')}{inp('Fecha de nacimiento','fechaNacimiento','date',true)}{inp('Nacionalidad','nacionalidad')}{inp('DNI/NIE (opcional)','dni')}{inp('Dirección','direccion','text',true)}{inp('Código postal','codigoPostal','text',true)}{inp('Localidad','localidad','text',true)}{inp('Teléfono de contacto','telefono','tel',true)}{inp('Correo electrónico','email','email',true)}
      </div>
      {menor&&<><p style={estilos.nota}>Al tratarse de una persona menor de edad, este formulario debe completarlo su padre, madre o tutor legal en su nombre.</p><h3>2. Padre, madre o tutor legal</h3><div style={estilos.grid}>{inp('Nombre y apellidos del tutor','tutorNombre','text',true)}{inp('DNI/NIE del tutor (opcional)','tutorDni')}{sel('Parentesco','tutorParentesco',['Madre','Padre','Tutor/a legal'],true)}{inp('Teléfono del tutor','tutorTelefono','tel',true)}{inp('Correo electrónico del tutor','tutorEmail','email',true)}</div></>}
      <h3>{menor?'3':'2'}. Información deportiva</h3><div style={estilos.grid}>{sel('Categoría solicitada','categoria',categorias,true)}{sel('Equipo','genero',['Masculino','Femenino'],true)}{sel('Posición habitual','posicion',['Portero/a','Cierre','Ala','Pívot','Indiferente / Sin experiencia'])}{sel('Experiencia','experiencia',['Sin experiencia','Menos de 1 año','1–2 años','3–5 años','Más de 5 años'])}{inp('Club anterior (si procede)','clubAnterior')}</div>
      <h3>{menor?'4':'3'}. Tallas de equipación</h3><div style={estilos.grid}>{sel('Camiseta','tallaCamiseta',['4','6','8','10','12','14','XS','S','M','L','XL','XXL'])}{sel('Pantalón','tallaPantalon',['4','6','8','10','12','14','XS','S','M','L','XL','XXL'])}{sel('Sudadera','tallaSudadera',['4','6','8','10','12','14','XS','S','M','L','XL','XXL'])}</div>
      <h3>{menor?'5':'4'}. Contacto de emergencia</h3><div style={estilos.grid}>{inp('Nombre y apellidos','emergenciaNombre','text',true)}{sel('Parentesco','emergenciaParentesco',['Madre','Padre','Tutor/a','Familiar','Otro'],true)}{inp('Teléfono principal','emergenciaTelefono','tel',true)}{inp('Teléfono alternativo','emergenciaTelefono2','tel')}</div>
      <h3>{menor?'6':'5'}. Autorizaciones y privacidad</h3><p style={estilos.nota}>Si existe alguna alergia, medicación o circunstancia médica que el cuerpo técnico deba conocer para actuar con seguridad, comunícala directamente y de forma confidencial al club. No introduzcas diagnósticos ni informes médicos en este formulario.</p>
      {check(menor ? 'Como padre, madre o tutor legal, autorizo la participación en entrenamientos y actividades del club.' : 'Autorizo mi participación en entrenamientos y actividades del club.','permisoEntrenamientos',true)}{check(menor ? 'Como padre, madre o tutor legal, autorizo la participación en partidos y competiciones.' : 'Autorizo mi participación en partidos y competiciones.','permisoPartidos',true)}{check(menor ? 'Como padre, madre o tutor legal, autorizo los desplazamientos organizados por el club.' : 'Autorizo mi participación en los desplazamientos organizados por el club.','permisoDesplazamientos',true)}{check('Autorizo el uso de fotografías y vídeos del jugador/a en los canales del club. Esta autorización es opcional.','permisoImagenes',false)}
      {check(menor ? 'Como padre, madre o tutor legal, he leído y acepto las normas internas del club.' : 'He leído y acepto las normas internas del club.','aceptaNormas',true)}{check(menor ? 'Como padre, madre o tutor legal, he leído la información de privacidad y consiento el tratamiento de los datos del menor para gestionar esta solicitud.' : 'He leído la información de privacidad y consiento el tratamiento de mis datos para gestionar esta solicitud.','aceptaPrivacidad',true)}
      <p style={estilos.nota}>Responsable: C.D. Rafael Altamira Picanya F.S. Finalidad: tramitar y valorar la solicitud de inscripción y contactar con la familia. Los datos serán accesibles únicamente por personal autorizado de Directiva y se conservarán durante el tiempo necesario para gestionar la solicitud y las obligaciones legales. Puedes ejercer tus derechos escribiendo a altamirafutbolsala@gmail.com. Los datos de salud no deben facilitarse por este formulario.</p>
      <h3>{menor?'7':'6'}. Información adicional</h3><label style={estilos.label}>Observaciones (opcional)<textarea style={estilos.input} rows="3" maxLength="1500" value={form.observaciones} onChange={e=>actualizar('observaciones',e.target.value)} placeholder="Información que quieras trasladar al club…"/></label>
      <div style={{position:'absolute',left:'-10000px'}} aria-hidden="true"><label>No rellenar<input tabIndex="-1" autoComplete="off" value={form.website} onChange={e=>actualizar('website',e.target.value)}/></label></div>
      <button style={estilos.boton} type="submit" disabled={enviando}>{enviando?'Enviando solicitud…':'Enviar solicitud de inscripción'}</button>
      <p style={estilos.nota}>Enviar esta solicitud no crea una cuenta de acceso, no incorpora automáticamente al jugador/a a la plantilla y no garantiza una plaza.</p>
    </form>
  </section>;
}
const estilos={
 wrap:{maxWidth:900,margin:'24px auto',padding:'0 14px',color:'#fff'},
 cabecera:{background:'linear-gradient(145deg,#173b60,#0b2038)',border:'1px solid #CAAA35',borderLeft:'5px solid #CAAA35',borderRadius:16,padding:22,color:'#fff'},
 form:{background:'linear-gradient(145deg,#173b60,#0b2038)',border:'1px solid rgba(202,170,53,.65)',borderRadius:16,padding:20,marginTop:16,color:'#fff'},
 grid:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12},
 label:{display:'grid',gap:6,fontSize:13,fontWeight:700,color:'#fff',marginBottom:10},
 input:{width:'100%',boxSizing:'border-box',padding:11,borderRadius:9,border:'1px solid #b9c5d3',background:'#fff',color:'#000',font:'inherit',minHeight:42},
 check:{display:'flex',gap:10,alignItems:'flex-start',padding:'9px 0',color:'#fff',fontSize:13},
 nota:{fontSize:12,lineHeight:1.55,color:'#fff',background:'rgba(255,255,255,.08)',padding:12,borderRadius:9},
 boton:{background:'#102544',color:'#ffffff',fontWeight:900,border:'1px solid #CAAA35',borderRadius:10,padding:'12px 18px',cursor:'pointer',marginTop:12},
 feedback:{padding:14,background:'#fff',color:'#000',borderRadius:10,fontWeight:700},
 error:{padding:12,background:'#fff',color:'#000',borderRadius:8},
 card:{background:'#fff',color:'#000',border:'1px solid #CAAA35',borderRadius:12,padding:16,marginTop:12},
 flex:{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',alignItems:'center'},
 resumen:{display:'flex',gap:18,flexWrap:'wrap',margin:'14px 0'},
 admin:{display:'grid',gap:10,borderTop:'1px solid #ddd',paddingTop:12,marginTop:12}
};
