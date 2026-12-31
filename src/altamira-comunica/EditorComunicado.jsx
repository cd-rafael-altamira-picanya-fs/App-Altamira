import EscudoOficial from '../components/EscudoOficial.jsx';
import React, {useState, useMemo, useEffect, useRef} from 'react';
import {auth} from '../firebase.js';
import {PLANTILLAS, prepararComunicado} from './plantillas.js';

// Selector corporativo: evita el diálogo nativo de Android.
function SelectorAltamira({children,value,onChange,disabled,style}){
 const [abierto,setAbierto]=useState(false);
 const raiz=useRef(null);
 const opciones=React.Children.toArray(children).filter(React.isValidElement);
 const valor=o=>String(o.props.value??o.props.children);
 const actual=opciones.find(o=>valor(o)===String(value));
 useEffect(()=>{
  if(!abierto)return;
  const cerrar=e=>{if(!raiz.current?.contains(e.target))setAbierto(false);};
  document.addEventListener('pointerdown',cerrar);
  return ()=>document.removeEventListener('pointerdown',cerrar);
 },[abierto]);
 useEffect(()=>{if(disabled)setAbierto(false);},[disabled]);
 return <span ref={raiz} style={{display:'block',position:'relative'}} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setAbierto(false);}}}>
 <button type="button" disabled={disabled} aria-expanded={abierto} onClick={()=>setAbierto(v=>!v)} style={{...style,width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',textAlign:'left',color:'#fff',background:'#10264B',border:'1px solid #D4AF37',minHeight:48}}><span>{actual?.props.children??'Selecciona'}</span><span aria-hidden="true">{abierto?'▴':'▾'}</span></button>
 {abierto&&!disabled&&<span role="group" aria-label="Opciones" style={{display:'block',maxHeight:'min(45vh,320px)',overflowY:'auto',background:'#10264B',border:'1px solid #D4AF37',borderRadius:10,marginTop:4,padding:4}}>
 {opciones.map(o=><button key={valor(o)} type="button" disabled={o.props.disabled} aria-pressed={valor(o)===String(value)} onClick={()=>{setAbierto(false);onChange?.({target:{value:valor(o)}});}} style={{display:'block',width:'100%',minHeight:48,padding:'12px',textAlign:'left',font:'inherit',color:valor(o)===String(value)?'#10264B':'#fff',background:valor(o)===String(value)?'#D4AF37':'transparent',border:0,borderBottom:'1px solid #D4AF3740',borderRadius:6,whiteSpace:'normal',overflowWrap:'anywhere'}}>{o.props.children}{valor(o)===String(value)?' ✓':''}</button>)}
 </span>}
 </span>;
}


export default function EditorComunicado(){
 const [tipo,setTipo]=useState('oficial');
 const [saludo,setSaludo]=useState('¡Hola, familia Altamira!');
 const [mensaje,setMensaje]=useState(PLANTILLAS[0].mensaje);
 const [asunto,setAsunto]=useState(PLANTILLAS[0].titulo);
 const [estado,setEstado]=useState('');
 const [estadoGmail,setEstadoGmail]=useState(null);
 const consultaGmail=useRef(null);
 useEffect(()=>()=>{consultaGmail.current?.abort();consultaGmail.current=null;},[]);
 const comprobarGmail=async()=>{
   if(consultaGmail.current)return;
   const uid=auth.currentUser?.uid;
   if(!uid){setEstadoGmail({error:true});return;}
   const c=new AbortController();consultaGmail.current=c;
   const timer=setTimeout(()=>c.abort(),15000);
   setEstadoGmail({cargando:true});
   try{
     const r=await fetch('/api/gmail-oauth-test?estado=comunica',{credentials:'same-origin',cache:'no-store',signal:c.signal});
     const d=await r.json();
     if(!r.ok||d.ok!==true||d.envioHabilitado!==false||!['conectado','configurado','pruebaRegistrada'].every(k=>typeof d[k]==='boolean'))throw Error('Estado no disponible');
     if(consultaGmail.current===c&&auth.currentUser?.uid===uid)setEstadoGmail({conectado:d.conectado,configurado:d.configurado,pruebaRegistrada:d.pruebaRegistrada});
   }catch{if(consultaGmail.current===c)setEstadoGmail({error:true});}
   finally{clearTimeout(timer);if(consultaGmail.current===c)consultaGmail.current=null;}
 };
 useEffect(()=>auth.onAuthStateChanged(()=>{consultaGmail.current?.abort();consultaGmail.current=null;setEstadoGmail(null);}),[]);

 const [temporada,setTemporada]=useState('');
 const [vista,setVista]=useState('html');
 const [confirmarCambio,setConfirmarCambio]=useState(false);
 const [pendiente,setPendiente]=useState('');
 const [incluirEnlace,setIncluirEnlace]=useState(false);
 const [alcance,setAlcance]=useState('');
 const [categoria,setCategoria]=useState('');
 const [destinatario,setDestinatario]=useState('');
 const [buscarJugador,setBuscarJugador]=useState('');
 const [filtroCategoria,setFiltroCategoria]=useState('');
 const [catalogo,setCatalogo]=useState([]);
 const [uidCatalogo,setUidCatalogo]=useState(null);
 const [resumen,setResumen]=useState(null);
 const [confirmacion,setConfirmacion]=useState(null);
 const [validacionServidor,setValidacionServidor]=useState(null);
 const [validando,setValidando]=useState(false);
 const consultaActiva=useRef(null);
 const [carga,setCarga]=useState('pendiente');
 const catalogoActivo=useRef(null);
 useEffect(()=>()=>{catalogoActivo.current?.abort();catalogoActivo.current=null;},[]);
 const cargarCatalogo=async()=>{
   if(catalogoActivo.current)return;
   const controlador=new AbortController();
   catalogoActivo.current=controlador;
   const limite=setTimeout(()=>controlador.abort(),30000);
   setCarga('cargando');setUidCatalogo(null);setBuscarJugador('');setFiltroCategoria('');setCatalogo([]);setResumen(null);setConfirmacion(null);setValidacionServidor(null);setDestinatario('');
   try{
     const usuario=auth.currentUser;if(!usuario)throw Error('Sesión no disponible');
     const token=await usuario.getIdToken();
     if(controlador.signal.aborted)throw Error('Consulta cancelada');
     const r=await fetch('/api/historial-jugadores?tipo=comunica-destinatarios',{signal:controlador.signal,credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token}});
     const datos=await r.json();
     if(catalogoActivo.current!==controlador)return;
     if(controlador.signal.aborted||auth.currentUser?.uid!==usuario.uid||!r.ok||!datos.ok||!Array.isArray(datos.destinatarios))throw Error('Catálogo no disponible');
     setUidCatalogo(usuario.uid);setCatalogo(datos.destinatarios);setResumen(datos.resumen||null);setCarga('ok');
   }catch{if(catalogoActivo.current===controlador)setCarga('error');}
   finally{clearTimeout(limite);if(catalogoActivo.current===controlador)catalogoActivo.current=null;}
 };
 useEffect(()=>{
   return auth.onAuthStateChanged(usuario=>{
     if(uidCatalogo&&usuario?.uid!==uidCatalogo){
       catalogoActivo.current?.abort();catalogoActivo.current=null;
       consultaActiva.current?.abort();consultaActiva.current=null;
       setUidCatalogo(null);setCatalogo([]);setResumen(null);setConfirmacion(null);setValidacionServidor(null);setDestinatario('');setCarga('pendiente');setValidando(false);setEstado('La sesión ha cambiado. Carga de nuevo los destinatarios.');
     }
   });
 },[uidCatalogo]);
 const normalizarBusqueda=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const terminos=normalizarBusqueda(buscarJugador).split(/\s+/).filter(Boolean);
 const catalogoFiltrado=catalogo.filter(j=>{
   if(j.id===destinatario)return true;
   if(filtroCategoria&&j.categoria!==filtroCategoria)return false;
   const nombre=normalizarBusqueda(j.nombre);
   const iniciales=nombre.split(/\s+/).map(p=>p[0]||'').join('');
   const campos=normalizarBusqueda([j.nombre,j.categoria,j.dorsal,iniciales].join(' '));
   return terminos.every(t=>/^#?\d+$/.test(t)?String(j.dorsal??'')===t.replace(/^#/,''):campos.includes(t));
 });
 const seleccionados=catalogo.filter(j=>alcance==='club'||(alcance==='categoria'&&j.categoria===categoria)||(alcance==='individual'&&j.id===destinatario));
 const conCorreo=seleccionados.filter(j=>j.correoDisponible===true).length;
 const sinCorreo=seleccionados.length-conCorreo;
 const recuento=alcance==='club'?resumen?.club:alcance==='categoria'?resumen?.categorias?.[categoria]:alcance==='individual'?{fichas:seleccionados.length,conCorreo,sinCorreo,correosUnicos:conCorreo,duplicados:0}:null;
 const recuentoValido=carga==='ok'&&recuento?.fichas===seleccionados.length&&recuento?.conCorreo===conCorreo&&recuento?.sinCorreo===sinCorreo&&Number.isInteger(recuento?.correosUnicos)&&recuento.correosUnicos>=0&&recuento.correosUnicos<=conCorreo&&recuento.duplicados===conCorreo-recuento.correosUnicos;
 const destino=!alcance?'Sin seleccionar':alcance==='club'?'Todo el club':alcance==='categoria'?categoria:catalogo.find(j=>j.id===destinatario)?.nombre||'Sin seleccionar';

 const comunicado=useMemo(()=>prepararComunicado({tipo,saludo,mensaje,temporada,enlace:incluirEnlace?'https://app-altamira-fuj8.vercel.app':''}),[tipo,saludo,mensaje,temporada,incluirEnlace]);
 const aplicarPlantilla=id=>{const p=PLANTILLAS.find(x=>x.id===id);if(!p)return;setTipo(id);setMensaje(p.mensaje);setAsunto(p.titulo);setEstado('');};
 const seleccionar=id=>{if(id===tipo)return;setPendiente(id);setConfirmarCambio(true);};
 const copiar=async()=>{if(!exportacionValida)return;try{await navigator.clipboard.writeText(asunto+'\n\n'+comunicado.texto);setEstado('Texto copiado. No se ha enviado ningún correo.');}catch{setEstado('No se pudo copiar. Puedes seleccionar el texto de la vista previa.');}};
 const [borrador,setBorrador]=useState(null);
 const [estadoBorrador,setEstadoBorrador]=useState('');
 const guardarBorrador=()=>{if(confirmarCambio)return;setBorrador({tipo,saludo,mensaje,asunto,alcance,categoria,destinatario,temporada,incluirEnlace});setEstadoBorrador('Borrador guardado correctamente en esta sesión.');};
 const recuperarBorrador=()=>{if(!borrador||validando)return;setConfirmacion(null);setValidacionServidor(null);setConfirmarCambio(false);setPendiente('');setTemporada(borrador.temporada);setIncluirEnlace(borrador.incluirEnlace);setTipo(borrador.tipo);setSaludo(borrador.saludo);setMensaje(borrador.mensaje);setAsunto(borrador.asunto);setAlcance(borrador.alcance);setCategoria(borrador.categoria);setDestinatario(borrador.destinatario);setEstadoBorrador('Borrador recuperado correctamente.');};
 const valido=Boolean(uidCatalogo&&auth.currentUser?.uid===uidCatalogo&&['club','categoria','individual'].includes(alcance)&&(alcance!=='categoria'||['Benjamín','Alevín','Juvenil','Valenta'].includes(categoria))&&asunto.trim()&&mensaje.trim()&&carga==='ok'&&seleccionados.length>0);
 const huellaPreparacion=JSON.stringify([tipo,asunto,saludo,mensaje,temporada,incluirEnlace,alcance,categoria,destinatario,seleccionados.map(j=>j.id),recuento]);
 const [permisoEnvio,setPermisoEnvio]=useState(null);
 const [resultadoEnvio,setResultadoEnvio]=useState(null);
 const [enviando,setEnviando]=useState(false);
 const [estadoEnvio,setEstadoEnvio]=useState('');
 const preparacionValida=valido&&recuentoValido&&recuento.correosUnicos>0&&!confirmarCambio;
 const preparacionConfirmada=preparacionValida&&confirmacion===huellaPreparacion&&validacionServidor?.huella===huellaPreparacion&&validacionServidor?.estado==='ok';
 // Una edición invalida la confirmación incluso si después se recupera el texto anterior.
 useEffect(()=>{
   setConfirmacion(null);setValidacionServidor(null);
   return ()=>{consultaActiva.current?.abort();consultaActiva.current=null;};
 },[huellaPreparacion]);
 useEffect(()=>{
   if(!preparacionConfirmada||enviando||permisoEnvio)return;
   const timer=setTimeout(()=>{setConfirmacion(null);setValidacionServidor(null);setEstado('La validación ha caducado. Confirma de nuevo.');},120000);
   return ()=>clearTimeout(timer);
 },[preparacionConfirmada,huellaPreparacion,enviando,permisoEnvio]);
 const confirmarPreparacion=async()=>{
   if(!preparacionValida||validando||consultaActiva.current)return;
   const huella=huellaPreparacion;
   const controlador=new AbortController();
   consultaActiva.current=controlador;
   const limite=setTimeout(()=>controlador.abort(),30000);
   setConfirmacion(null);setValidacionServidor(null);setValidando(true);
   try{
     const usuario=auth.currentUser;
     if(!usuario||usuario.uid!==uidCatalogo)throw Error('Sesión no disponible');
     const token=await usuario.getIdToken();
     if(controlador.signal.aborted)return;
     const q=new URLSearchParams({tipo:'comunica-destinatarios',alcance});
     if(alcance==='categoria')q.set('categoria',categoria);
     if(alcance==='individual')q.set('destinatario',destinatario);
     const r=await fetch('/api/historial-jugadores?'+q.toString(),{signal:controlador.signal,credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token}});
     const datos=await r.json();
     if(controlador.signal.aborted||consultaActiva.current!==controlador)return;
     if(!r.ok||datos.ok!==true||datos.alcance!==alcance||datos.envioHabilitado!==false)throw Error('Validación no disponible');
     const campos=['fichas','conCorreo','sinCorreo','correosUnicos','duplicados'];
     if(!datos.recuento||!campos.every(k=>Number.isInteger(datos.recuento[k])&&datos.recuento[k]===recuento[k])){
       setValidacionServidor({huella,estado:'cambio'});return;
     }
     if(datos.preparacionDisponible!==true)throw Error('Sin destinatarios válidos');
     if(auth.currentUser?.uid!==usuario.uid)throw Error('Sesión modificada');
     const ensayo=datos.ensayo;
     if(ensayo?.modo!=='simulacion'||ensayo.enviosRealizados!==0||ensayo.mensajesPrevistos!==recuento.correosUnicos||ensayo.fichasCubiertas!==recuento.conCorreo)throw Error('Simulación incoherente');
     setValidacionServidor({huella,estado:'ok',ensayo:{mensajesPrevistos:ensayo.mensajesPrevistos,fichasCubiertas:ensayo.fichasCubiertas,enviosRealizados:0}});setConfirmacion(huella);
   }catch{if(consultaActiva.current===controlador)setValidacionServidor({huella,estado:'error'});}
   finally{clearTimeout(limite);if(consultaActiva.current===controlador){consultaActiva.current=null;setValidando(false);}else if(!consultaActiva.current){setValidando(false);}}
 };
 const [historialEnvios,setHistorialEnvios]=useState(null);
 const [cargandoHistorial,setCargandoHistorial]=useState(false);
 const consultaHistorial=useRef(null);
 useEffect(()=>{setHistorialEnvios(null);setCargandoHistorial(false);return ()=>{consultaHistorial.current?.abort();consultaHistorial.current=null;};},[uidCatalogo]);
 const cargarHistorial=async()=>{
   if(consultaHistorial.current)return;
   const usuario=auth.currentUser;if(!usuario)return;
   const c=new AbortController();consultaHistorial.current=c;
   const timer=setTimeout(()=>c.abort(),15000);
   setCargandoHistorial(true);
   try{
     const token=await usuario.getIdToken();
     const r=await fetch('/api/historial-jugadores?tipo=comunica-destinatarios&historial=1',{credentials:'same-origin',cache:'no-store',signal:c.signal,headers:{Authorization:'Bearer '+token}});
     const d=await r.json();
     if(!r.ok||d.ok!==true||!Array.isArray(d.historial))throw Error('Historial no disponible');
     if(consultaHistorial.current===c&&auth.currentUser?.uid===usuario.uid)setHistorialEnvios({registros:d.historial});
   }catch{if(consultaHistorial.current===c)setHistorialEnvios({error:true});}
   finally{clearTimeout(timer);if(consultaHistorial.current===c){consultaHistorial.current=null;setCargandoHistorial(false);}}
 };

 const exportacionValida=Boolean(asunto.trim()&&mensaje.trim()&&!confirmarCambio&&!enviando);
 const bloqueoEnvio=useRef(false);
 const uidSesionEnvio=useRef(auth.currentUser?.uid??null);
 useEffect(()=>auth.onAuthStateChanged(usuario=>{
   const uid=usuario?.uid??null;
   if(uid===uidSesionEnvio.current)return;
   uidSesionEnvio.current=uid;
   setResultadoEnvio(null);
   setPermisoEnvio(null);
   setBorrador(null);
   setEstadoBorrador('');
 }),[]);
 const huellaActual=useRef(huellaPreparacion);huellaActual.current=huellaPreparacion;
 useEffect(()=>{if(!permisoEnvio)return;const timer=setTimeout(()=>{setPermisoEnvio(null);setEstado('La autorización de envío ha caducado. Confirma de nuevo.');},Math.max(0,permisoEnvio.venceEn-Date.now()));return ()=>clearTimeout(timer);},[permisoEnvio]);
 useEffect(()=>{setPermisoEnvio(null);},[huellaPreparacion,uidCatalogo,preparacionConfirmada]);
  useEffect(()=>{setResultadoEnvio(prev=>prev?.estado==='duplicado'?null:prev);},[huellaPreparacion,uidCatalogo]);
 const solicitarEnvio=async(operacion)=>{
   if(bloqueoEnvio.current||!preparacionConfirmada||resultadoEnvio?.incierto)return;
   if(operacion==='enviar'&&(!permisoEnvio||permisoEnvio.huella!==huellaPreparacion||permisoEnvio.venceEn<=Date.now()))return;
   bloqueoEnvio.current=true;setEnviando(true);setEstadoEnvio('');
   const control=new AbortController();const limite=setTimeout(()=>control.abort(),45000);
   const huella=huellaPreparacion;
   const usuario=auth.currentUser;
   try{
     if(!usuario||usuario.uid!==uidCatalogo)throw Error('Sesión no disponible');
     const token=await usuario.getIdToken();
     if(auth.currentUser?.uid!==usuario.uid)throw Error('Sesión modificada');
     const r=await fetch('/api/historial-jugadores?tipo=comunica-destinatarios',{method:'POST',signal:control.signal,credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({operacion,alcance,categoria,destinatario,asunto,plantilla:{tipo,saludo,mensaje,temporada,incluirEnlace},...(operacion==='enviar'?{confirmacion:permisoEnvio.confirmacion}:{})})});
     const d=await r.json();
     if(auth.currentUser?.uid!==usuario.uid)return;
     if(!r.ok||d.ok!==true)throw Error('Servidor: HTTP '+r.status);
     if(operacion==='confirmar'){
       if(huellaActual.current!==huella)throw Error('Preparación modificada');
       if(typeof d.confirmacion!=='string'||!Number.isFinite(d.venceEn)||d.venceEn<=Date.now()||!['fichas','conCorreo','sinCorreo','correosUnicos','duplicados'].every(k=>d.recuento?.[k]===recuento[k]))throw Error('Confirmación incoherente');
       setPermisoEnvio({huella,confirmacion:d.confirmacion,venceEn:d.venceEn});
     }else{
       setPermisoEnvio(null);
       setConfirmacion(null);
       setResultadoEnvio({estado:d.estado,resultado:d.resultado,incierto:!['completo','duplicado'].includes(d.estado)});
     }
   }catch(error){
     setPermisoEnvio(null);
     if(operacion==='enviar'&&auth.currentUser?.uid===usuario?.uid)setResultadoEnvio({estado:'incierto',incierto:true});
     else setEstadoEnvio(control.signal.aborted?'El servidor no respondió en 45 segundos. No se ha solicitado un envío real.':'No se pudo autorizar el envío. '+(String(error.message).startsWith('Servidor: HTTP ')?error.message:'Comprueba la sesión y la configuración del servidor.'));
   }finally{clearTimeout(limite);bloqueoEnvio.current=false;setEnviando(false);}
 };
 const descargar=(formato='html')=>{if(!exportacionValida)return;const blob=new Blob([formato==='txt'?asunto+'\n\n'+comunicado.texto:comunicado.html],{type:formato==='txt'?'text/plain;charset=utf-8':'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='altamira-comunicado.'+formato;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);setEstado('Comunicado preparado para descarga. No se ha enviado.');};
 const estilo={width:'100%',boxSizing:'border-box',padding:12,border:'1px solid #D4AF37',borderRadius:8,background:'#10264B',color:'white',fontSize:16};
 return <section aria-label="Altamira Comunica" style={{background:'#10264B',color:'white',padding:16,borderRadius:16,display:'grid',gap:12,minWidth:0,overflowWrap:'anywhere'}}>
 <style>{`section[aria-label="Altamira Comunica"] button { user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; touch-action:manipulation; cursor:pointer; } section[aria-label="Altamira Comunica"] button:active:not(:disabled) { background:#D4AF37 !important; color:#10264B !important; transform:scale(.98); } section[aria-label="Altamira Comunica"] button:disabled { opacity:.48; cursor:not-allowed; }`}</style>
 <div style={{display:'flex',alignItems:'center',gap:12}}><EscudoOficial equipo="C.D. Rafael Altamira Picanya FS" escudoOficial="/escudo.png" size={64}/><h2 style={{color:'#E4BD61',margin:0}}>Altamira Comunica</h2></div>
 <p>Centro de comunicación corporativa · Preparación local</p>
 <label>Plantilla<SelectorAltamira disabled={enviando} style={estilo} value={tipo} onChange={e=>seleccionar(e.target.value)}>{PLANTILLAS.map(p=><option key={p.id} value={p.id}>{p.titulo}</option>)}</SelectorAltamira></label>
 {confirmarCambio&&<div role="group" aria-label="Confirmar cambio de plantilla"><p>El cambio sustituye el asunto y el mensaje actuales.</p><button type="button" style={estilo} onClick={()=>{aplicarPlantilla(pendiente);setConfirmarCambio(false);setPendiente('');}}>Cambiar plantilla</button><button type="button" style={estilo} onClick={()=>{setConfirmarCambio(false);setPendiente('');}}>Cancelar cambio</button></div>}
 <label>Temporada (opcional)<input disabled={enviando} style={estilo} value={temporada} maxLength={30} onChange={e=>setTemporada(e.target.value)} placeholder="2026/27"/></label>
 <label><input type="checkbox" checked={incluirEnlace} onChange={e=>setIncluirEnlace(e.target.checked)}/> Incluir enlace oficial de la app</label>
 <label>Asunto<input disabled={enviando} style={estilo} value={asunto} maxLength={150} onChange={e=>setAsunto(e.target.value)}/></label>
 <label>Saludo<input disabled={enviando} style={estilo} value={saludo} maxLength={200} onChange={e=>setSaludo(e.target.value)}/></label>
 <label>Mensaje<textarea disabled={enviando} style={estilo} rows={6} value={mensaje} maxLength={10000} onChange={e=>setMensaje(e.target.value)}/></label>
 <small>{asunto.length}/150 caracteres de asunto · {mensaje.length}/10000 caracteres de mensaje</small>
 <p>Remitente previsto: {comunicado.remitente}</p>
 <button type="button" style={estilo} disabled={carga==='cargando'||validando||enviando} onClick={cargarCatalogo}>{carga==='cargando'?'Consultando plantilla…':carga==='ok'?'Actualizar destinatarios':'Cargar destinatarios del club'}</button>
 {carga==='error'&&<p role="alert">No se pudo consultar la plantilla autorizada. Reintenta la carga.</p>}
 {carga==='ok'&&<p role="status">{catalogo.length} fichas disponibles. No equivale a correos verificados.</p>}
 <label>Destinatarios previstos<SelectorAltamira style={estilo} value={alcance} onChange={e=>{setAlcance(e.target.value);setCategoria('');setDestinatario('');setEstado('');}}><option value="">Selecciona el alcance</option><option value="club">Todo el club</option><option value="categoria">Por categoría</option><option value="individual">Individual</option></SelectorAltamira></label>
 {alcance==='categoria'&&<label>Categoría<SelectorAltamira style={estilo} value={categoria} onChange={e=>{setCategoria(e.target.value);setEstado('');}}><option value="">Selecciona categoría</option>{['Benjamín','Alevín','Juvenil','Valenta'].map(c=><option key={c}>{c}</option>)}</SelectorAltamira></label>}
 {alcance==='individual'&&<><label>Filtrar jugadores por categoría<SelectorAltamira style={estilo} value={filtroCategoria} onChange={e=>setFiltroCategoria(e.target.value)}><option value="">Todas las categorías</option>{['Benjamín','Alevín','Juvenil','Valenta'].map(c=><option key={c} value={c}>{c}</option>)}</SelectorAltamira></label><label>Buscar jugador<input style={estilo} value={buscarJugador} maxLength={100} onChange={e=>setBuscarJugador(e.target.value)} placeholder="Nombre, iniciales, categoría o dorsal"/></label><small role="status">{catalogoFiltrado.length} fichas visibles{buscarJugador&&destinatario?" · Se conserva la selección actual":""}.</small>{(buscarJugador||filtroCategoria)&&<button type="button" style={estilo} onClick={()=>{setBuscarJugador('');setFiltroCategoria('');}}>Limpiar filtros</button>}<label>Jugador<SelectorAltamira style={estilo} value={destinatario} onChange={e=>{setDestinatario(e.target.value);setEstado('');}}><option value="">Selecciona jugador</option>{catalogoFiltrado.map(j=><option key={j.id} value={j.id}>{j.nombre} · {j.categoria} · {j.dorsal}</option>)}</SelectorAltamira></label></>}
 <p>Alcance previsto: {destino}. {seleccionados.length} fichas seleccionadas. No se muestran direcciones privadas.</p>
 {carga==='ok'&&seleccionados.length>0&&<div role="status"><p>Fichas con correo de formato válido: {conCorreo}</p><p>Fichas sin correo válido: {sinCorreo}</p>{recuentoValido?<><p style={{color:"#E4BD61",fontWeight:700}}>Correos únicos previstos: {recuento.correosUnicos}</p><p>Duplicados detectados: {recuento.duplicados}</p>{recuento.correosUnicos===0&&<p>No hay destinatarios con correo válido.</p>}</>:<p role="alert">Recuento de correos únicos no disponible. Actualiza los destinatarios.</p>}<small>Recuento preliminar basado en fichas y perfiles vinculados. No verifica la entrega ni realiza envíos.</small></div>}
 <div role="group" aria-label="Confirmación previa del comunicado" style={{border:'1px solid #D4AF37',borderRadius:8,padding:12}}>
 <h3 style={{color:'#E4BD61'}}>Preparar comunicado</h3>
 <p>Destino: {destino}</p>
 {recuentoValido&&<p>{recuento.correosUnicos} correos únicos previstos · {recuento.duplicados} duplicados detectados · {sinCorreo} fichas sin correo válido</p>}
 <button type="button" style={estilo} disabled={!preparacionValida||preparacionConfirmada||validando||enviando} onClick={confirmarPreparacion}>{validando?'Validando destinatarios…':'Simular entrega'}</button>
 {preparacionConfirmada&&<><p role="status">Simulación de entrega validada durante un máximo de dos minutos.</p><div aria-label="Resultado de la simulación"><p>Mensajes previstos: {validacionServidor.ensayo?.mensajesPrevistos}</p><p>Fichas cubiertas: {validacionServidor.ensayo?.fichasCubiertas}</p><p>Correos enviados: 0</p></div><button type="button" style={estilo} onClick={()=>{setConfirmacion(null);setValidacionServidor(null);}}>Cancelar confirmación</button></>}
 {confirmacion&&!preparacionConfirmada&&<p role="status">La preparación ha cambiado. Confirma de nuevo antes de continuar.</p>}
 {validacionServidor?.huella===huellaPreparacion&&validacionServidor.estado==='cambio'&&<p role="alert">Los destinatarios han cambiado. Actualiza el catálogo y vuelve a confirmar.</p>}
 {validacionServidor?.huella===huellaPreparacion&&validacionServidor.estado==='error'&&<p role="alert">No se pudo validar la preparación. Comprueba la sesión y reintenta.</p>}
 <small>La simulación comprueba los recuentos actuales sin contactar con Gmail y no autoriza el envío. El servidor deberá resolver de nuevo los destinatarios antes de enviar.</small>
 </div>
 <fieldset disabled={enviando} style={{border:'1px solid #D4AF37',borderRadius:8,padding:12}}>
 <legend>Envío efectivo · Directiva</legend>
 <p>Se preparará el diseño corporativo HTML con texto alternativo. El servidor debe habilitar expresamente el envío.</p>
 <button type="button" style={estilo} disabled={!preparacionConfirmada||Boolean(resultadoEnvio?.incierto)||Boolean(permisoEnvio)} onClick={()=>solicitarEnvio('confirmar')}>Solicitar autorización de envío</button>
  {estadoEnvio&&<p role="alert" style={{color:'#f4d77c'}}>{estadoEnvio}</p>}
 {permisoEnvio&&permisoEnvio.huella===huellaPreparacion&&<><p>Confirmación definitiva: {destino} · {recuento?.correosUnicos} correos únicos.</p><button type="button" style={estilo} onClick={()=>solicitarEnvio('enviar')}>Confirmar y enviar correos reales</button><button type="button" style={estilo} onClick={()=>setPermisoEnvio(null)}>Cancelar envío</button></>}
 {enviando&&<p role="status">Procesando operación. No cierres esta ventana ni repitas el envío.</p>}
 {resultadoEnvio&&<div role="status"><p>Resultado: {resultadoEnvio.estado}</p>{resultadoEnvio.resultado&&<p>Enviados: {resultadoEnvio.resultado.enviados} · Rechazados: {resultadoEnvio.resultado.rechazados} · Inciertos: {resultadoEnvio.resultado.inciertos} · No intentados: {resultadoEnvio.resultado.noIntentados}</p>}{resultadoEnvio.incierto&&<p>Comprueba el historial antes de intentar otro envío.</p>}</div>}
 </fieldset>
 <section aria-label="Historial de envíos" style={{border:'1px solid #D4AF37',borderRadius:8,padding:12}}>
 <h3 style={{color:'#E4BD61'}}>Historial de envíos</h3>
 <button type="button" style={estilo} disabled={cargandoHistorial||enviando} onClick={cargarHistorial}>{cargandoHistorial?'Consultando…':'Consultar historial'}</button>
 {historialEnvios?.error&&<p role="alert">Historial no disponible para esta sesión.</p>}
 {historialEnvios?.registros?.length===0&&<p>No hay operaciones registradas.</p>}
 {historialEnvios?.registros?.map(h=><article key={h.id} style={{borderBottom:'1px solid #D4AF37',padding:'8px 0'}}><strong>{{reservado:'Pendiente de comprobación',completo:'Completado',parcial:'Parcial',interrumpido:'Interrumpido',incierto:'Resultado incierto'}[h.estado]||'Desconocido'}</strong><p>{h.creadoEn?new Date(h.creadoEn).toLocaleString('es-ES',{timeZone:'Europe/Madrid'}):'Fecha no disponible'} · Previstos: {h.previstos}</p>{h.resultado&&<p>Enviados: {h.resultado.enviados} · Rechazados: {h.resultado.rechazados} · Inciertos: {h.resultado.inciertos} · No intentados: {h.resultado.noIntentados}</p>}</article>)}
 </section>
 <h3 style={{color:'#E4BD61'}}>Vista previa</h3>
 <p>Asunto: {asunto}</p>
 <label>Formato de vista previa<SelectorAltamira style={estilo} value={vista} onChange={e=>setVista(e.target.value)}><option value="html">Correo corporativo</option><option value="texto">Texto sencillo</option></SelectorAltamira></label>
 {vista==='texto'?<pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{comunicado.texto}</pre>:<iframe title="Vista previa del comunicado" sandbox="" srcDoc={comunicado.html} style={{width:'100%',height:520,border:0,borderRadius:8,background:'white'}}/>}
 <button type="button" style={{...estilo,userSelect:"none",WebkitUserSelect:"none",touchAction:"manipulation"}} disabled={confirmarCambio||enviando} onClick={guardarBorrador}>Guardar borrador de sesión</button>
 <button type="button" style={{...estilo,userSelect:"none",WebkitUserSelect:"none",touchAction:"manipulation"}} disabled={!borrador||validando||enviando} onClick={recuperarBorrador}>Recuperar borrador</button>
 <button type="button" style={{...estilo,userSelect:"none",WebkitUserSelect:"none",touchAction:"manipulation"}} disabled={!borrador||enviando} onClick={()=>{setBorrador(null);setEstadoBorrador('Borrador eliminado correctamente.');}}>Eliminar borrador</button>
 <div role="status" aria-live="polite" style={{padding:10,border:'1px solid #D4AF37',borderRadius:8,color:'#E4BD61'}}>{estadoBorrador|| (borrador?'Hay un borrador guardado.':'No hay ningún borrador guardado.')}</div>
 <small>Los borradores no se guardan en Firebase ni en el dispositivo y se pierden al cerrar la sesión.</small>
 {!exportacionValida&&<p role="status">Completa el asunto y mensaje para copiar o descargar.</p>}
 <button type="button" disabled={!exportacionValida} style={{...estilo,cursor:'pointer'}} onClick={copiar}>Copiar comunicado</button>
 <button type="button" disabled={!exportacionValida} style={estilo} onClick={()=>descargar('html')}>Descargar comunicado HTML</button>
 <button type="button" disabled={!exportacionValida} style={estilo} onClick={()=>descargar('txt')}>Descargar texto sencillo</button>
 <p role="status" aria-live="polite">{estado}</p>
 <details><summary>Conexión de correo del club</summary>
 <p>Cuenta autorizada de gestión: texterdgc@gmail.com.</p>
 <p>La autorización se realiza mediante Google OAuth. No introduzcas aquí la contraseña de Gmail.</p>
 <a href="/api/gmail-oauth-start" target="_blank" rel="noopener noreferrer" style={{...estilo,display:'block',textAlign:'center'}}>Conectar o renovar Gmail</a>
 <a href="/api/gmail-oauth-test?confirm=altamira-gmail-test" target="_blank" rel="noopener noreferrer" style={{...estilo,display:'block',textAlign:'center',marginTop:8}}>Abrir prueba de correo</a>
 <p>La prueba requiere confirmación adicional y solo envía a la cuenta de gestión. No utiliza los destinatarios seleccionados en el editor.</p>
 <p>Comprueba la bandeja de entrada y spam después de confirmar la prueba.</p>
 <p>Si la sesión ha caducado, vuelve a iniciar sesión como Directiva antes de abrir los enlaces.</p>
 <p>Los enlaces se abren en otra pestaña para conservar el borrador mientras permanezca abierto el editor.</p>
 <button type="button" style={estilo} disabled={estadoGmail?.cargando} onClick={comprobarGmail}>{estadoGmail?.cargando?'Comprobando Gmail…':'Comprobar conexión sin enviar'}</button>
 <div role="status">{estadoGmail?.error?<p>No se pudo consultar Gmail. Comprueba tu sesión de Directiva y reintenta.</p>:estadoGmail&&!estadoGmail.cargando?<><p>Conexión registrada: {estadoGmail.conectado?'Sí':'No'}</p><p>Configuración OAuth: {estadoGmail.configurado?'Disponible':'Incompleta'}</p><p>Prueba de envío anterior: {estadoGmail.pruebaRegistrada?'Registrada como correcta':'Sin confirmación registrada'}</p></>:null}</div>
 <p>La consulta no verifica la vigencia del token ni envía mensajes. La autorización efectiva depende del servidor.</p>
 </details>
 <small>La selección utiliza fichas del club y perfiles vinculados. Las direcciones se mantienen en el servidor. Solo se envía tras autorización expresa del servidor y confirmación de Directiva.</small>
 </section>;
}
