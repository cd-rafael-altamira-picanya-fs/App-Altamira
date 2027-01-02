import {motivoFalloCambio} from '../cambios-partidos-compartidos.js';
import React from 'react';

const campos={fechaHora:'Fecha y hora',pabellon:'Pabellón',direccion:'Dirección',localidad:'Localidad'};
const normalizar=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
const valor=(campo,v)=>campo==='fechaHora' && /(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v))?String(Date.parse(v)):v;
export function detectarCambiosPartidos(anteriores=[],actuales=[]) {
 const previos=new Map((Array.isArray(anteriores)?anteriores:[]).filter(p=>p && p.id!=null).map(p=>[JSON.stringify([p.categoria||'',String(p.id)]),p]));
 return (Array.isArray(actuales)?actuales:[]).flatMap(p=>{
  if(!p || p.id==null || p.estado!=='pendiente' || p.confirmado!==true) return [];
  const anterior=previos.get(JSON.stringify([p.categoria||'',String(p.id)]));
  if(!anterior || anterior.confirmado!==true) return [];
  const cambios=Object.entries(campos).flatMap(([campo,etiqueta])=>{
   const antes=normalizar(anterior[campo]),despues=normalizar(p[campo]);
   return antes && despues && valor(campo,antes)!==valor(campo,despues)?[{campo,etiqueta,antes,despues}]:[];
  });
  return cambios.length?[{id:String(p.id),rival:p.rival,categoria:p.categoria,cambios}]:[];
 });
}
function resumenAviso(a) {
 return ['Cambio de encuentro: '+(a.rival || 'Encuentro')+' '+(a.categoria || ''), ...a.cambios.map(c=>`${c.etiqueta}: ${mostrar(c.campo,c.antes)} → ${mostrar(c.campo,c.despues)}`)].join('\n');
}
function mostrar(campo,v){return campo==='fechaHora' && /(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(v)):v;}
export default function AvisosCambiosPartidos({avisos=[],consultarPendientes,publicarPendiente, reintentarCambios, categoriasPermitidas=[], SelectorCategoria}) {
 const [publicando,setPublicando]=React.useState(false);
 const bloqueoPublicacion=React.useRef(false);
 async function publicar(p){if(bloqueoReintento.current||bloqueoConsulta.current||bloqueoPublicacion.current||publicando||estadoConsulta==='Consultando…'||!publicarPendiente||!window.confirm('¿Publicar este aviso de '+p.categoria+'? No enviará correos ni notificaciones externas.'))return;bloqueoPublicacion.current=true;setPublicando(true);try{const r=await publicarPendiente(p.id);if(r?.publicado!==true||r.correoEnviado!==false)throw Error();setPendientes(prev=>prev.filter(a=>a.id!==p.id));setEstadoConsulta('Aviso publicado.');}catch(error){setEstadoConsulta('Publicación sin confirmar. '+motivoFalloCambio(error));}finally{bloqueoPublicacion.current=false;setPublicando(false);}}
 const [pendientes,setPendientes]=React.useState([]);
 const bloqueoConsulta=React.useRef(false);
 const [estadoConsulta,setEstadoConsulta]=React.useState('');
 async function cargarPendientes(){
   if(bloqueoConsulta.current||bloqueoPublicacion.current||estadoConsulta==='Consultando…'||publicando)return;
   bloqueoConsulta.current=true;
   setEstadoConsulta('Consultando…');
   try{const datos=await consultarPendientes();if(!Array.isArray(datos)||datos.some(a=>!a||a.id==null||typeof a.categoria!=='string'||typeof a.mensaje!=='string'))throw Error('Respuesta no válida');setPendientes(datos);setEstadoConsulta(datos.length?'Avisos pendientes de revisión.':'No hay avisos pendientes.');}
   catch(error){setPendientes([]);setEstadoConsulta('No se pudieron consultar los avisos compartidos. '+motivoFalloCambio(error));}
   finally{bloqueoConsulta.current=false;}
 }

 const [reintentando,setReintentando]=React.useState(false);
 const bloqueoReintento=React.useRef(false);
 const [mensaje,setMensaje]=React.useState('');
 const [categoria,setCategoria]=React.useState('');
 const categorias=[...new Set([...categoriasPermitidas,...avisos.map(a=>a.categoria).filter(Boolean),...pendientes.map(a=>a.categoria).filter(Boolean)])];
 const Selector=SelectorCategoria || "select";
 const categoriaActiva=categorias.includes(categoria)?categoria:'';
 const [soloLocales,setSoloLocales]=React.useState(false);
 const filtrados=avisos.filter(a=>!categoriaActiva||a.categoria===categoriaActiva);
 const locales=filtrados.filter(a=>!a.sincronizado);
 const visibles=soloLocales&&reintentarCambios?locales:filtrados;
 const pendientesVisibles=pendientes.filter(a=>!categoriaActiva||a.categoria===categoriaActiva);
 async function copiar(a){try{await navigator.clipboard.writeText(resumenAviso(a));setMensaje('Aviso copiado.');}catch{setMensaje('No se pudo copiar el aviso.');}}
 return <section aria-label="Cambios de encuentros" className="altamira-modulo-controles"><h3 style={{color:'#d4af37'}}>🔔 Cambios de horarios y pabellones</h3>
 <label>Filtrar por categoría <Selector aria-label="Filtrar por categoría" value={categoriaActiva} onChange={e=>setCategoria(e.target.value)}><option value="">Todas</option>{categorias.map(c=><option key={c} value={c}>{c}</option>)}</Selector></label>
 {reintentarCambios&&(locales.length>0||soloLocales)&&<button type="button" className="btn-rsvp" aria-pressed={soloLocales} style={{display:'block',margin:'10px 0'}} onClick={()=>setSoloLocales(v=>!v)}>{soloLocales?'Ver todos los cambios':'Pendientes en este dispositivo ('+locales.length+')'}</button>}
 {soloLocales&&reintentarCambios&&!locales.length?<p>No quedan cambios locales pendientes para esta selección.</p>:!visibles.length?<p>No hay cambios confirmados para esta selección.</p>:visibles.map((a,i)=><article key={(a.id || '')+'|'+i} style={{padding:12,border:'1px solid #d4af37',borderRadius:10,marginBottom:8,background:'#142740',color:'#fff',display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:10,overflowWrap:'anywhere'}}><strong>{a.rival || 'Encuentro'}</strong><span style={{color:'#f4d36a'}}>{a.categoria || ''}</span>{a.cambios.map(c=><div key={c.campo}><strong>{c.etiqueta}</strong><div>Anterior: {mostrar(c.campo,c.antes)}</div><div>Nuevo: {mostrar(c.campo,c.despues)}</div></div>)}{reintentarCambios&&<small>{a.sincronizado?'Compartido con gestión':'Pendiente de sincronizar'}</small>}<button className="btn-rsvp" type="button" onClick={()=>copiar(a)} style={{justifySelf:'start',maxWidth:'100%',margin:0}}>Copiar aviso</button></article>)}
 {reintentarCambios&&(locales.length>0||reintentando)&&<button type="button" className="btn-rsvp" disabled={reintentando||publicando||estadoConsulta==='Consultando…'||!locales.length} onClick={async()=>{if(bloqueoReintento.current||bloqueoConsulta.current||bloqueoPublicacion.current)return;bloqueoReintento.current=true;setReintentando(true);setMensaje('Comprobando '+locales.length+' cambios…');try{const r=await reintentarCambios(locales);if(!Array.isArray(r?.firmas)||!Number.isInteger(r?.fallos)||r.fallos<0)throw Error('Respuesta no válida');setMensaje(r.firmas.length+' sincronizados · '+r.fallos+' sin confirmar.'+(r.pendientes?' Sin procesar: '+r.pendientes+'.':'')+(r.motivo?' '+r.motivo+' Los cambios pendientes se conservan en este dispositivo.':''));}catch{setMensaje('No se pudo confirmar la sincronización. Puedes reintentar.');}finally{bloqueoReintento.current=false;setReintentando(false);}}}>{reintentando?'Sincronizando…':'Reintentar cambios pendientes'}</button>}
 <p role="status">{mensaje}</p>
 {consultarPendientes && <section style={{display:'grid',gap:10,marginTop:16,justifyItems:'start'}}><h4>Avisos pendientes de gestión</h4><button className="btn-rsvp" type="button" onClick={cargarPendientes} disabled={reintentando||estadoConsulta==='Consultando…'||publicando}>Consultar pendientes</button><p role="status">{estadoConsulta}</p>{pendientes.length>0&&pendientesVisibles.length===0&&<p>No hay avisos pendientes para esta categoría.</p>}{pendientesVisibles.map(p=><article key={p.id}><strong>{p.titulo} · {p.categoria}</strong><p style={{whiteSpace:'pre-wrap'}}>{p.mensaje}</p>{publicarPendiente&&<button className="btn-rsvp" type="button" disabled={reintentando||publicando||estadoConsulta==='Consultando…'} onClick={()=>publicar(p)}>Publicar aviso</button>}</article>)}</section>}
 <small>Comparación de registros confirmados. No implica envío de notificaciones externas.</small></section>;
}
