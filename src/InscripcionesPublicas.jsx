import { ESCUDO_CLUB } from './escudo-club.js';
import ClubDate from './components/ClubDate.jsx';
import {fechaMadrid} from './fecha-altamira.js';
import ClubSelect from './components/ClubSelect.jsx';
import React, { useEffect, useMemo, useState, useRef } from 'react';
import { getAuth } from 'firebase/auth';
async function cabecerasGestionInscripciones(){const usuario=getAuth().currentUser;if(!usuario)throw new Error('Inicia sesión con la cuenta de gestión.');return {Authorization:'Bearer '+await usuario.getIdToken(),'Content-Type':'application/json'};}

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

export default function InscripcionesPublicas({ esDirectiva=false, onVolver }) {
  const [form,setForm]=useState(inicial);
  const [enviando,setEnviando]=useState(false);
  const [mensaje,setMensaje]=useState('');
  const [recibida,setRecibida]=useState(false);
  const envioRef=useRef(false),resultadoRef=useRef(null);
  useEffect(()=>{if(recibida||mensaje){resultadoRef.current?.focus({preventScroll:true});resultadoRef.current?.scrollIntoView({block:'center',behavior:'smooth'});}},[recibida,mensaje]);
  const [solicitudes,setSolicitudes]=useState([]);
  const [filtroEstado,setFiltroEstado]=useState('todos');
  const [filtroCategoria,setFiltroCategoria]=useState('todas');
  const categoriasSolicitudes=[...new Set([...categorias,...solicitudes.map(x=>x.categoria).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,'es'));
  const solicitudesVisibles=solicitudes.filter(x=>(filtroEstado==='todos'||(x.estado||'pendiente')===filtroEstado)&&(filtroCategoria==='todas'||x.categoria===filtroCategoria));
  const [cargando,setCargando]=useState(false);
  const [error,setError]=useState('');
  const [borradores,setBorradores]=useState({});
  const [guardando,setGuardando]=useState('');
  const [recargar,setRecargar]=useState(0);
  const menor=useMemo(()=>{ if(!form.fechaNacimiento)return false; const n=new Date(form.fechaNacimiento+'T00:00:00'); const hoy=new Date(); let edad=hoy.getFullYear()-n.getFullYear(); const m=hoy.getMonth()-n.getMonth(); if(m<0||(m===0&&hoy.getDate()<n.getDate()))edad--; return edad<18; },[form.fechaNacimiento]);
  useEffect(()=>{
    if(!esDirectiva){setSolicitudes([]);setBorradores({});setError('');setCargando(false);return;}
    let cancelado=false; setCargando(true); setError('');
    cabecerasGestionInscripciones().then(headers=>fetch('/api/solicitudes-inscripcion-jugadores',{credentials:'same-origin',cache:'no-store',headers}))
      .then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'No se pudieron cargar las inscripciones.');if(!cancelado){const items=d.solicitudes||[];setSolicitudes(items);setBorradores(Object.fromEntries(items.map(x=>[x.id,{estado:x.estado||'pendiente',observaciones:x.observaciones||''}])));}})
      .catch(e=>{if(!cancelado)setError(e.message);}).finally(()=>{if(!cancelado)setCargando(false);});
    return()=>{cancelado=true;};
  },[esDirectiva,recargar]);
  const actualizar=(name,value)=>setForm(v=>({...v,[name]:value}));
  const enviar=async e=>{
    e.preventDefault(); if(envioRef.current||recibida)return; envioRef.current=true;setEnviando(true);setMensaje('');
    try{
      const r=await fetch('/api/solicitudes-inscripcion-jugadores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(menor?form:{...form,tutorNombre:'',tutorDni:'',tutorParentesco:'',tutorTelefono:'',tutorEmail:''})});
      const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error(d.error||'No se pudo enviar la solicitud.');
      setRecibida(true);setForm(inicial);
    }catch(err){setMensaje(err.message||'No se pudo enviar la solicitud.');}finally{envioRef.current=false;setEnviando(false);}
  };
  const guardar=async item=>{
    const b=borradores[item.id]||{estado:item.estado||'pendiente',observaciones:''};setGuardando(item.id);
    try{const r=await fetch('/api/solicitudes-inscripcion-jugadores',{method:'PATCH',credentials:'same-origin',headers:await cabecerasGestionInscripciones(),body:JSON.stringify({id:item.id,...b})});const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw new Error(d.error||'No se pudo guardar.');setSolicitudes(v=>v.map(x=>x.id===item.id?d.solicitud:x));}
    catch(e){setError(e.message);}finally{setGuardando('');}
  };
  const inp=(label,name,type='text',required=false,extra={})=><label style={estilos.label}>{label}{required?' *':''}{type==='date'?<ClubDate aria-label={label} required={required} value={form[name]||''} max={name==='fechaNacimiento'?fechaMadrid():undefined} onChange={e=>actualizar(name,e.target.value)}/>:<input style={estilos.input} type={type} required={required} maxLength={extra.maxLength||160} value={form[name]||''} onChange={e=>actualizar(name,e.target.value)} autoComplete={extra.autoComplete||'off'}/>}</label>;
  const sel=(label,name,items,required=false)=><label style={estilos.label}>{label}{required?' *':''}<ClubSelect aria-label={label} required={required} value={form[name]||''} onChange={e=>actualizar(name,e.target.value)}><option value="">Selecciona…</option>{items.map(x=><option key={x} value={x}>{x}</option>)}</ClubSelect></label>;
  const check=(label,name,required=false)=><label style={estilos.check}><input type="checkbox" required={required} checked={!!form[name]} onChange={e=>actualizar(name,e.target.checked)}/><span>{label}{required?' *':''}</span></label>;
  if(esDirectiva)return <section style={estilos.wrap}>
    <div style={estilos.cabecera}><small>GESTIÓN PRIVADA · SOLO DIRECTIVA</small><h2>Solicitudes de inscripción</h2><p>Datos personales de menores y adultos. Mantén esta información bajo acceso restringido.</p><div style={estilos.resumen}><span><b>{solicitudes.length}</b>Total</span><span><b>{solicitudes.filter(x=>x.estado==='pendiente').length}</b>Pendientes</span><span><b>{solicitudes.filter(x=>x.estado==='en_contacto').length}</b>En contacto</span><span><b>{solicitudes.filter(x=>x.estado==='lista_espera').length}</b>En espera</span><span><b>{solicitudes.filter(x=>x.estado==='aceptada').length}</b>Aceptadas</span></div><button style={estilos.boton} onClick={()=>setRecargar(v=>v+1)} disabled={cargando}>Actualizar</button></div>
    {error&&<p role="alert" style={estilos.error}>{error}</p>}{cargando&&<p>Cargando solicitudes…</p>}{!cargando&&!error&&!solicitudes.length&&<p style={estilos.card}>Todavía no hay inscripciones recibidas.</p>}
    <div style={estilos.admin}>
      <label style={estilos.label}>Filtrar por estado<ClubSelect value={filtroEstado} onChange={e=>setFiltroEstado(e.target.value)}><option value="todos">Todos</option><option value="pendiente">Pendientes</option><option value="en_contacto">En contacto</option><option value="lista_espera">Lista de espera</option><option value="aceptada">Aceptadas</option><option value="descartada">Descartadas</option></ClubSelect></label>
      <label style={estilos.label}>Filtrar por categoría<ClubSelect value={filtroCategoria} onChange={e=>setFiltroCategoria(e.target.value)}><option value="todas">Todas</option>{categoriasSolicitudes.map(c=><option key={c} value={c}>{c}</option>)}</ClubSelect></label>
      <button type="button" style={estilos.boton} onClick={()=>{setFiltroEstado('todos');setFiltroCategoria('todas');}}>Limpiar filtros</button>
      <p role="status">{solicitudesVisibles.length} de {solicitudes.length} solicitudes</p>
    </div>
    {!cargando && !solicitudesVisibles.length && solicitudes.length>0 && <p>No hay solicitudes que coincidan con los filtros.</p>}
    {solicitudesVisibles.map(x=><article key={x.id} style={estilos.card}><div style={estilos.flex}><h3>{x.nombreCompleto}</h3><small>{x.creadoEn?new Date(x.creadoEn).toLocaleString('es-ES'):'Fecha no disponible'}</small></div><p><b>Fecha nacimiento:</b> {x.fechaNacimiento||'—'} · <b>Categoría:</b> {x.categoria||'—'} · {x.genero||''} · <b>DNI/NIE:</b> {x.dni||'No indicado'}</p><p><b>Contacto:</b> {x.telefono} · {x.email}</p><p><b>Dirección:</b> {[x.direccion,x.codigoPostal,x.localidad].filter(Boolean).join(', ')||'—'}</p>{x.tutorNombre&&<p><b>Tutor/a:</b> {x.tutorNombre} · {x.tutorParentesco||''} · DNI/NIE: {x.tutorDni||'No indicado'} · {x.tutorTelefono} · {x.tutorEmail}</p>}<p><b>Emergencia:</b> {x.emergenciaNombre} ({x.emergenciaParentesco}) · {x.emergenciaTelefono} {x.emergenciaTelefono2}</p><p><b>Deportivo:</b> {x.posicion||'—'} · Experiencia: {x.experiencia||'—'} · Club anterior: {x.clubAnterior||'—'}</p><p><b>Tallas:</b> Camiseta {x.tallaCamiseta||'—'} · Pantalón {x.tallaPantalon||'—'} · Sudadera {x.tallaSudadera||'—'}</p><p><b>Observaciones:</b> {x.observaciones||'—'}</p><p><b>Aviso al correo del club:</b> {x.notificacionEnviada?'Enviado':'No confirmado; revisar esta solicitud'}</p><p><b>Permisos:</b> Entrenos {x.permisoEntrenamientos?'Sí':'No'} · Partidos {x.permisoPartidos?'Sí':'No'} · Desplazamientos {x.permisoDesplazamientos?'Sí':'No'} · Imágenes {x.permisoImagenes?'Sí':'No'}</p><div style={estilos.admin}><label style={estilos.label}>Estado<ClubSelect value={(borradores[x.id]||{}).estado||x.estado} onChange={e=>setBorradores(v=>({...v,[x.id]:{...(v[x.id]||{}),estado:e.target.value}}))}><option value="pendiente">Pendiente</option><option value="en_contacto">En contacto</option><option value="lista_espera">Lista de espera</option><option value="aceptada">Aceptada</option><option value="descartada">Descartada</option></ClubSelect></label><label style={estilos.label}>Notas internas<textarea style={estilos.input} rows="2" maxLength="2000" value={(borradores[x.id]||{}).observaciones||''} onChange={e=>setBorradores(v=>({...v,[x.id]:{...(v[x.id]||{}),observaciones:e.target.value}}))}/></label><button style={estilos.boton} disabled={guardando===x.id} onClick={()=>guardar(x)}>{guardando===x.id?'Guardando…':'Guardar seguimiento'}</button></div></article>)}
  </section>;
  if(recibida)return <section className="alta-publica-premium" style={estilos.wrap}>
    <style>{altaPublicaCss}</style>
    <div ref={resultadoRef} tabIndex={-1} role="status" className="alta-confirmacion">
      <span className="alta-confirmacion-icono" aria-hidden="true">✓</span>
      <h2>¡Solicitud recibida!</h2>
      <p>La Directiva revisará tu inscripción y se pondrá en contacto contigo.</p>
      <p>La solicitud no crea una cuenta de acceso ni garantiza una plaza. No necesitas volver a enviarla.</p>
      {onVolver&&<button type="button" className="alta-confirmacion-accion" onClick={onVolver}>Volver a la portada</button>}
      <button type="button" className="btn-rsvp" onClick={()=>{setMensaje('');setRecibida(false);}}>Iniciar una nueva solicitud</button>
    </div>
  </section>;
  const camposObligatorios=['nombre','apellido1','fechaNacimiento','direccion','codigoPostal','localidad','telefono','email','categoria','genero','emergenciaNombre','emergenciaParentesco','emergenciaTelefono','permisoEntrenamientos','permisoPartidos','permisoDesplazamientos','aceptaNormas','aceptaPrivacidad',...(menor?['tutorNombre','tutorParentesco','tutorTelefono','tutorEmail']:[])];
  const rellenados=camposObligatorios.filter(k=>typeof form[k]==='boolean'?form[k]:String(form[k]??'').trim().length>0).length;
  const secciones=[['datos','Datos personales'],...(menor?[['tutor','Tutor legal']]:[]),['deportivo','Información deportiva'],['tallas','Equipación'],['emergencia','Emergencia'],['permisos','Autorizaciones'],['adicional','Información adicional']];
  return <section className="alta-publica-premium" style={estilos.wrap}>
    <style>{altaPublicaCss}</style>
    <header className="alta-hero" style={estilos.cabecera}>
      <div className="alta-hero-kicker">FÚTBOL SALA · PICANYA</div>
      <div className="alta-hero-brand"><div><small>FORMA PARTE DEL EQUIPO</small><h2>Tu futuro<br/>empieza <em>aquí.</em></h2></div><img src={ESCUDO_CLUB} alt="Escudo del Altamira" width="72" height="72"/></div>
      <p className="alta-hero-motto">Un mismo escudo. Una misma pasión.</p>
      <div className="alta-hero-categories"><span>Benjamín</span><span>Alevín</span><span>Juvenil</span><span>Valenta</span></div>
      <div className="alta-hero-intro"><h3>Formulario de inscripción</h3><p>Solicitud para jugadores y jugadoras. La Directiva revisará tus datos y contactará contigo para continuar el proceso.</p><small>Los campos con * son obligatorios.</small></div>
    </header>
    <aside className="alta-documentos" style={estilos.nota}><div className="alta-eyebrow">ANTES DE EMPEZAR</div><strong>Documentación que deberás entregar presencialmente en el club para completar la inscripción:</strong><ul style={{margin:'8px 0 0',paddingLeft:22}}>{menor&&<><li>DNI original y en vigor del jugador o jugadora menor de edad.</li><li>DNI original y en vigor del padre, madre o tutor legal.</li></>}<li>Certificado acreditativo de titularidad de la cuenta bancaria donde se domiciliarán los recibos.</li></ul></aside>
    <form className="alta-form" onSubmit={enviar} style={estilos.form}>
      <div role="region" className="alta-progreso" aria-label="Progreso de inscripción">
        <div className="alta-progreso-cabecera"><strong>Progreso del formulario</strong><span>{rellenados} de {camposObligatorios.length} campos obligatorios rellenados</span></div>
        <progress aria-label="Campos obligatorios rellenados" value={rellenados} max={camposObligatorios.length}/>
        <nav className="alta-indice" aria-label="Secciones de inscripción">{secciones.map(([id,nombre],i)=><a key={id} href={'#inscripcion-'+id}>{i+1}. {nombre}</a>)}</nav>
      </div>
      <div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-datos"><h3>1. Datos del jugador o jugadora</h3><div style={estilos.grid}>
        {inp('Nombre','nombre','text',true)}{inp('Primer apellido','apellido1','text',true)}{inp('Segundo apellido','apellido2')}{inp('Fecha de nacimiento','fechaNacimiento','date',true)}{inp('Nacionalidad','nacionalidad')}{inp('DNI/NIE (opcional)','dni')}{inp('Dirección','direccion','text',true)}{inp('Código postal','codigoPostal','text',true)}{inp('Localidad','localidad','text',true)}{inp('Teléfono de contacto','telefono','tel',true)}{inp('Correo electrónico','email','email',true)}
      </div></div>
      {menor&&<div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-tutor"><p style={estilos.nota}>Al tratarse de una persona menor de edad, este formulario debe completarlo su padre, madre o tutor legal en su nombre.</p><h3>2. Padre, madre o tutor legal</h3><div style={estilos.grid}>{inp('Nombre y apellidos del tutor','tutorNombre','text',true)}{inp('DNI/NIE del tutor (opcional)','tutorDni')}{sel('Parentesco','tutorParentesco',['Madre','Padre','Tutor/a legal'],true)}{inp('Teléfono del tutor','tutorTelefono','tel',true)}{inp('Correo electrónico del tutor','tutorEmail','email',true)}</div></div>}
      <div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-deportivo"><h3>{menor?'3':'2'}. Información deportiva</h3><div style={estilos.grid}>{sel('Categoría solicitada','categoria',categorias,true)}{sel('Equipo','genero',['Masculino','Femenino'],true)}{sel('Posición habitual','posicion',['Portero/a','Cierre','Ala','Pívot','Indiferente / Sin experiencia'])}{sel('Experiencia','experiencia',['Sin experiencia','Menos de 1 año','1–2 años','3–5 años','Más de 5 años'])}{inp('Club anterior (si procede)','clubAnterior')}</div></div>
      <div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-tallas"><h3>{menor?'4':'3'}. Tallas de equipación</h3><div style={estilos.grid}>{sel('Camiseta','tallaCamiseta',['4','6','8','10','12','14','XS','S','M','L','XL','XXL'])}{sel('Pantalón','tallaPantalon',['4','6','8','10','12','14','XS','S','M','L','XL','XXL'])}{sel('Sudadera','tallaSudadera',['4','6','8','10','12','14','XS','S','M','L','XL','XXL'])}</div></div>
      <div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-emergencia"><h3>{menor?'5':'4'}. Contacto de emergencia</h3><div style={estilos.grid}>{inp('Nombre y apellidos','emergenciaNombre','text',true)}{sel('Parentesco','emergenciaParentesco',['Madre','Padre','Tutor/a','Familiar','Otro'],true)}{inp('Teléfono principal','emergenciaTelefono','tel',true)}{inp('Teléfono alternativo','emergenciaTelefono2','tel')}</div></div>
      <div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-permisos"><h3>{menor?'6':'5'}. Autorizaciones y privacidad</h3><p style={estilos.nota}>Si existe alguna alergia, medicación o circunstancia médica que el cuerpo técnico deba conocer para actuar con seguridad, comunícala directamente y de forma confidencial al club. No introduzcas diagnósticos ni informes médicos en este formulario.</p>
      {check(menor ? 'Como padre, madre o tutor legal, autorizo la participación en entrenamientos y actividades del club.' : 'Autorizo mi participación en entrenamientos y actividades del club.','permisoEntrenamientos',true)}{check(menor ? 'Como padre, madre o tutor legal, autorizo la participación en partidos y competiciones.' : 'Autorizo mi participación en partidos y competiciones.','permisoPartidos',true)}{check(menor ? 'Como padre, madre o tutor legal, autorizo los desplazamientos organizados por el club.' : 'Autorizo mi participación en los desplazamientos organizados por el club.','permisoDesplazamientos',true)}{check('Autorizo el uso de fotografías y vídeos del jugador/a en los canales del club. Esta autorización es opcional.','permisoImagenes',false)}
      {check(menor ? 'Como padre, madre o tutor legal, he leído y acepto las normas internas del club.' : 'He leído y acepto las normas internas del club.','aceptaNormas',true)}{check(menor ? 'Como padre, madre o tutor legal, he leído la información de privacidad y consiento el tratamiento de los datos del menor para gestionar esta solicitud.' : 'He leído la información de privacidad y consiento el tratamiento de mis datos para gestionar esta solicitud.','aceptaPrivacidad',true)}
      <p style={estilos.nota}>Responsable: C.D. Rafael Altamira Picanya F.S. Finalidad: tramitar y valorar la solicitud de inscripción y contactar con la familia. Los datos serán accesibles únicamente por personal autorizado de Directiva y se conservarán durante el tiempo necesario para gestionar la solicitud y las obligaciones legales. Puedes ejercer tus derechos escribiendo a altamirafutbolsala@gmail.com. Los datos de salud no deben facilitarse por este formulario.</p></div>
      <div role="group" className="alta-bloque" style={{margin:0,marginBlock:0,padding:12,flex:"none"}} id="inscripcion-adicional"><h3>{menor?'7':'6'}. Información adicional</h3><label style={estilos.label}>Observaciones (opcional)<textarea style={estilos.input} rows="3" maxLength="1500" value={form.observaciones} onChange={e=>actualizar('observaciones',e.target.value)} placeholder="Información que quieras trasladar al club…"/></label></div>
      <div style={{position:'absolute',left:'-10000px'}} aria-hidden="true"><label>No rellenar<input tabIndex="-1" autoComplete="off" value={form.website} onChange={e=>actualizar('website',e.target.value)}/></label></div>
      <div className="alta-envio">{mensaje&&<p className="alta-error-envio" ref={resultadoRef} tabIndex={-1} role="alert">{mensaje}</p>}<button style={estilos.boton} type="submit" disabled={enviando}>{enviando?'Enviando solicitud…':'Enviar solicitud de inscripción'}</button>
      <p style={estilos.nota}>Enviar esta solicitud no crea una cuenta de acceso, no incorpora automáticamente al jugador/a a la plantilla y no garantiza una plaza.</p></div>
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

// Estilos exclusivos del formulario público. La vista privada conserva sus estilos.
const altaPublicaCss = `
.alta-publica-premium{--alta-gold:#e4c577;--alta-ink:#0a1a30;--alta-blue:#153653;--alta-white:#f5f8fc;max-width:900px!important;padding:0 6px!important;margin:18px auto 30px!important;color:var(--alta-white)!important}
.alta-publica-premium .alta-hero{position:relative;overflow:hidden;isolation:isolate;border:1px solid #b49349!important;border-radius:22px!important;padding:clamp(18px,4.6vw,32px)!important;background:linear-gradient(125deg,#0a192d 10%,#153653 72%,#142a43)!important;box-shadow:0 9px 24px #08182b35}
.alta-publica-premium .alta-hero:before{content:"";position:absolute;z-index:-1;right:-110px;top:-150px;width:340px;height:340px;border:1px solid #e4c57735;border-radius:50%;box-shadow:0 0 0 28px #e4c5770b,0 0 0 60px #e4c5770a;pointer-events:none}
.alta-publica-premium .alta-hero-kicker,.alta-publica-premium .alta-eyebrow{font-size:10px;font-weight:800;letter-spacing:.16em;color:var(--alta-gold);margin-bottom:13px}
.alta-publica-premium .alta-hero-brand{display:flex;align-items:center;justify-content:space-between;gap:12px}
.alta-publica-premium .alta-hero-brand>div{min-width:0}
.alta-publica-premium .alta-hero-brand small{color:#c7d7e8;font-size:10px;letter-spacing:.1em;font-weight:700}
.alta-publica-premium .alta-hero-brand h2{color:#fff!important;font-size:clamp(28px,6.7vw,46px)!important;line-height:1.04!important;letter-spacing:-.035em;margin:8px 0 0!important;font-weight:850}
.alta-publica-premium .alta-hero-brand h2 em{font-style:normal;color:var(--alta-gold)}
.alta-publica-premium .alta-hero-brand img{width:clamp(50px,15vw,80px);height:auto;aspect-ratio:1;border-radius:50%;object-fit:cover;flex-shrink:0;box-shadow:0 0 0 2px #e4c57770}
.alta-publica-premium .alta-hero-motto{font-size:14px;line-height:1.5;color:#e3eaf3;margin:14px 0!important}
.alta-publica-premium .alta-hero-categories{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 18px}
.alta-publica-premium .alta-hero-categories span{color:#e9d29b;background:#ffffff08;border:1px solid #e4c57755;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:700}
.alta-publica-premium .alta-hero-intro{border-top:1px solid #e4c57755;padding-top:15px}
.alta-publica-premium .alta-hero-intro h3{font-size:19px!important;color:var(--alta-gold)!important;margin:0 0 7px!important}
.alta-publica-premium .alta-hero-intro p{font-size:14px;line-height:1.55;margin:0 0 10px!important;color:#f0f4fa}
.alta-publica-premium .alta-hero-intro small{font-size:12px;color:#c7d7e8}
.alta-publica-premium .alta-documentos{margin:14px 0!important;padding:17px!important;color:#f4f7fc!important;background:#102842!important;border:1px solid #b4934970;border-left:3px solid #e4c577;border-radius:14px!important;font-size:13px!important;line-height:1.6!important}
.alta-publica-premium .alta-documentos .alta-eyebrow{margin-bottom:8px}
.alta-publica-premium .alta-form{display:grid;gap:14px;background:transparent!important;border:0!important;padding:0!important;margin:14px 0 0!important;border-radius:0!important}
.alta-publica-premium .alta-bloque,.alta-publica-premium .alta-envio{min-width:0;position:relative;border:1px solid #b4934980;border-radius:18px;padding:clamp(15px,4vw,25px);background:linear-gradient(150deg,#173b60,#0c2139);box-shadow:0 4px 12px #08182b1c}
.alta-publica-premium .alta-bloque h3{font-size:clamp(17px,4.1vw,22px)!important;font-weight:800;color:var(--alta-gold)!important;line-height:1.25!important;margin:0 0 17px!important;padding-bottom:12px;border-bottom:1px solid #e4c57740}
.alta-publica-premium .alta-bloque>div[style*="grid"]{grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))!important;gap:12px 14px!important}
.alta-publica-premium .alta-bloque label{min-width:0;font-size:14px!important;line-height:1.45;color:#f5f8fc!important;margin-bottom:3px!important;gap:7px!important}
.alta-publica-premium .alta-bloque input:not([type=checkbox]),.alta-publica-premium .alta-bloque textarea,.alta-publica-premium .alta-bloque select{width:100%;min-width:0;min-height:46px!important;font-size:16px!important;font-weight:500!important;border:1px solid #9aafc580!important;border-radius:11px!important;padding:11px 12px!important;background:#f6f8fc!important;color:#10243a!important;box-shadow:none!important;box-sizing:border-box}
.alta-publica-premium .alta-bloque select{appearance:auto!important;background-image:none!important;color-scheme:light}
.alta-publica-premium .alta-bloque input:focus-visible,.alta-publica-premium .alta-bloque textarea:focus-visible,.alta-publica-premium .alta-bloque select:focus-visible,.alta-publica-premium button:focus-visible{outline:2px solid #e4c577!important;outline-offset:3px}
.alta-publica-premium .alta-bloque p,.alta-publica-premium .alta-envio p{background:#ffffff0b!important;border:1px solid #b2c4d424;color:#edf3fa!important;font-size:13px!important;line-height:1.6!important;border-radius:11px!important;padding:13px!important;margin:10px 0!important;overflow-wrap:anywhere}
.alta-publica-premium .alta-bloque label:has(input[type=checkbox]){background:#081a2e66;border:1px solid #a6b9cf28;border-radius:11px;padding:12px!important;margin:9px 0!important;align-items:flex-start!important;gap:10px!important;font-weight:500!important}
.alta-publica-premium .alta-bloque input[type=checkbox]{width:19px!important;height:19px!important;min-width:19px;flex-shrink:0;margin:2px 0 0;accent-color:#e4c577;cursor:pointer}
.alta-publica-premium .alta-bloque textarea{resize:vertical;min-height:88px!important}
.alta-publica-premium .alta-envio button{width:100%!important;min-height:48px;color:#0b1c30!important;background:linear-gradient(110deg,#d2ac59,#f0d99b)!important;border:1px solid #e4c577!important;border-radius:12px!important;font-size:15px!important;font-weight:850!important;line-height:1.4;margin:0!important;padding:13px 10px!important;box-shadow:0 4px 12px #0002}
.alta-publica-premium .alta-envio button:disabled{opacity:.6;cursor:not-allowed}
.alta-publica-premium .alta-envio p{margin:12px 0 0!important}
@media(max-width:480px){.alta-publica-premium .alta-bloque>div[style*="grid"]{grid-template-columns:minmax(0,1fr)!important}.alta-publica-premium .alta-hero-categories{gap:5px}.alta-publica-premium .alta-hero-categories span{padding:5px 8px}}

/* Ajustes de coherencia visual de la inscripción pública */
.alta-publica-premium{margin:8px auto!important;box-sizing:border-box;width:100%}
.alta-publica-premium .alta-hero,.alta-publica-premium .alta-documentos,.alta-publica-premium .alta-bloque,.alta-publica-premium .alta-progreso,.alta-publica-premium .alta-envio{box-sizing:border-box;width:100%;margin:0!important;border:1px solid #caaa35!important;border-radius:14px!important;padding:12px!important}
.alta-publica-premium .alta-documentos{margin-top:8px!important}
.alta-publica-premium .alta-form{gap:8px!important;margin:8px 0 0!important}
.alta-publica-premium .alta-bloque h3{margin:0 0 8px!important;padding-bottom:8px}
.alta-publica-premium .alta-bloque>div[style*="grid"]{gap:8px!important}
.alta-publica-premium .alta-bloque input:not([type=checkbox]):not([type=radio]),.alta-publica-premium .alta-bloque textarea,.alta-publica-premium .alta-bloque select{background:#102b46!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:1px solid #caaa35!important;color-scheme:dark}
.alta-publica-premium .alta-bloque input::placeholder,.alta-publica-premium .alta-bloque textarea::placeholder{color:#c3d2e3!important;-webkit-text-fill-color:#c3d2e3!important}
.alta-publica-premium .alta-indice{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important}
.alta-publica-premium .alta-indice a{box-sizing:border-box;width:100%;min-width:0;display:flex;align-items:center;justify-content:center;text-align:center;min-height:44px;padding:8px!important;margin:0!important;border:1px solid #caaa35!important;color:#fff!important;background:#173454!important;overflow-wrap:anywhere}
.alta-publica-premium .alta-bloque label:has(input[type=checkbox]){margin:6px 0!important;padding:10px!important}
.alta-publica-premium .alta-bloque p,.alta-publica-premium .alta-envio p{padding:10px!important;margin:8px 0!important}
body:has(.alta-publica-premium) .navegacion-retorno .btn-rsvp{background:#173454!important;color:#fff!important;border:1px solid #caaa35!important}
body:has(.alta-publica-premium) .nav-publica .nav-btn{min-height:44px;padding-block:6px!important}
/* Eliminar márgenes globales de section y form que amplían los huecos. */
.alta-publica-premium.alta-publica-premium .alta-form{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important;padding:0!important;margin:8px 0 0!important}
.alta-publica-premium.alta-publica-premium .alta-form > :is(.alta-bloque,.alta-progreso,.alta-envio){margin:0!important;margin-block:0!important;padding:12px!important;width:100%!important;max-width:none!important;border:1px solid #caaa35!important;box-sizing:border-box}
.alta-publica-premium.alta-publica-premium .alta-bloque > div[style*="grid"]{gap:10px!important}
.alta-publica-premium.alta-publica-premium .alta-bloque > div[style*="grid"] > label{margin:0!important;gap:6px!important}
.alta-publica-premium.alta-publica-premium .alta-bloque input:not([type=checkbox]):not([type=radio]),.alta-publica-premium.alta-publica-premium .alta-bloque select{min-height:46px!important;box-sizing:border-box!important}

html body #root section.alta-publica-premium form.alta-form{display:flex!important;flex-direction:column!important;gap:8px!important;row-gap:8px!important;justify-content:flex-start!important;align-content:start!important;}
html body #root section.alta-publica-premium form.alta-form > div.alta-bloque,html body #root section.alta-publica-premium form.alta-form > div.alta-progreso,html body #root section.alta-publica-premium form.alta-form > div.alta-envio{margin:0!important;margin-block:0!important;flex:0 0 auto!important;min-height:0!important;border:1px solid #caaa35!important;padding:12px!important;}

/* Separación única de 8px desde la navegación pública. */
html body #root main.container[data-vista-altamira="inscripciones"]{margin-top:0!important;padding-top:8px!important;row-gap:0!important;}
html body #root main.container[data-vista-altamira="inscripciones"] section.alta-publica-premium{margin-top:0!important;padding-top:0!important;}
html body #root .nav-publica:has(+ main[data-vista-altamira="inscripciones"]){margin-bottom:0!important;}
`;
