import ClubSelect from './components/ClubSelect.jsx';
import React,{useState} from 'react';
import {auth} from './firebase';
import {CATEGORIAS_RETOS,fechaReto,temporadaReto,temporadaValidaReto} from '../server/retos-altamira.js';
import {categoriaConvocatoria} from '../server/convocatorias.js';
import {SUEÑOS_ALTAMIRA,ETAPAS_ALTAMIRA,GRATITUD_ALTAMIRA,ARENGAS_ALTAMIRA,MENTORIA_ALTAMIRA} from '../server/vida-altamira.js';
const catalogos={suenos:SUEÑOS_ALTAMIRA,etapas:ETAPAS_ALTAMIRA,gratitud:GRATITUD_ALTAMIRA,arenga:ARENGAS_ALTAMIRA,mentoria:MENTORIA_ALTAMIRA};
const titulos={historia:'📜 Mi trayectoria deportiva',suenos:'✨ El vestuario de los sueños',etapas:'⚔️ El camino del campeón',gratitud:'🤝 De compañero a compañero',arenga:'📣 Arengas del vestuario',mentoria:'🛡️ Padrinos deportivos'};
const estados={solicitado:'Pendiente de valoración',validado:'Registrado / validado',retirado:'Retirado',cerrado:'Cerrado'};
const campo={display:'block',width:'100%',boxSizing:'border-box',padding:9,background:'#193c65',color:'#fff',border:'1px solid #8199b7',borderRadius:8};
async function pedir(datos,post=false){
 const token=await auth.currentUser?.getIdToken();if(!token)throw Error('Inicia sesión con tu cuenta verificada.');
 const r=await fetch('/api/historial-jugadores'+(post?'':'?'+new URLSearchParams({tipo:'vida-altamira',...datos})),{method:post?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,...(post?{'Content-Type':'application/json'}:{})},...(post?{body:JSON.stringify({action:'vida-altamira',...datos})}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo completar la operación.');return d;
}
export default function VidaAltamira({temporadaActual='2026/27',gestion=false,plantilla=[],partidos=[],categoriaPropia='',jugadorIdPropio=''}){
 const [temporada,setTemporada]=useState(temporadaActual),[ambito,setAmbito]=useState(gestion?'arenga':'historia'),[categoria,setCategoria]=useState('juvenil'),[opcion,setOpcion]=useState(''),[destinatarioId,setDestinatario]=useState(''),[partidoId,setPartido]=useState(''),[registros,setRegistros]=useState(null),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const cat=gestion?categoriaConvocatoria(CATEGORIAS_RETOS[categoria]):categoriaConvocatoria(categoriaPropia);
 const jugadores=plantilla.filter(j=>j?.id&&j?.nombre&&categoriaConvocatoria(j.categoria)===cat&&!/directiva|entrenador|reserva|delegado/i.test(String(j.rol||''))&&String(j.id)!==String(jugadorIdPropio));
 const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const encuentros=partidos.filter(p=>p?.id&&categoriaConvocatoria(p.categoria)===cat&&fechaReto(p.fecha||p.fechaPartido||p.fechaISO)>=hoy&&temporadaReto(fechaReto(p.fecha||p.fechaPartido||p.fechaISO))===temporada&&['pendiente','pendientes','programado','por disputar','por-disputar','por jugar','por-jugar'].includes(String(p.estado||'').trim().toLowerCase())&&!p.estadoFederativoEspecial&&!/descans|aplaz|suspend|cancel|anulad/i.test([p.estadoFederativoOriginal,p.rival,p.condicion,p.local,p.visitante].filter(Boolean).join(' '))).sort((a,b)=>fechaReto(a.fecha||a.fechaPartido||a.fechaISO).localeCompare(fechaReto(b.fecha||b.fechaPartido||b.fechaISO)));
 const seleccion={temporada,ambito,...(gestion?{categoria}:{})};
 const limpiar=()=>{setRegistros(null);setMensaje('');setOpcion('');setDestinatario('');setPartido('');};
 const consultar=async()=>{if(ocupado)return;setOcupado(true);setMensaje('');try{const d=await pedir(seleccion);setRegistros(d.registros||[]);}catch(e){setRegistros(null);setMensaje(e.message);}finally{setOcupado(false);}};
 const operar=async(operacion,extra={})=>{if(ocupado)return;setOcupado(true);setMensaje('');try{await pedir({...seleccion,operacion,opcion,...extra},true);setMensaje('Operación registrada.');try{const d=await pedir(seleccion);setRegistros(d.registros||[]);}catch(e){setRegistros(null);setMensaje('Operación guardada. No se pudo actualizar: '+e.message);}}catch(e){setMensaje(e.message);}finally{setOcupado(false);}};
 const nombre=id=>plantilla.find(j=>String(j.id)===String(id))?.nombre||'Ficha no disponible';
 const actual=temporada===temporadaReto(hoy);
 return <section className="card premios-no-print" style={{padding:13,margin:'12px 0',border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center'}}>{gestion?'💙 Gestión de vida deportiva':'💙 Mi vida deportiva Altamira'}</h3>
  <p style={{fontSize:12}}>Consulta bajo demanda. Sin envío de mensajes privados, clasificaciones ni participación obligatoria.</p>
  <label>Temporada<input disabled={ocupado} value={temporada} maxLength={7} onChange={e=>{limpiar();setTemporada(e.target.value);}} style={campo}/></label>
  <label>Apartado<ClubSelect disabled={ocupado} value={ambito} onChange={e=>{limpiar();setAmbito(e.target.value);}}>{(gestion?['arenga','etapas','gratitud','mentoria']:Object.keys(titulos)).map(k=><option key={k} value={k}>{titulos[k]}</option>)}</ClubSelect></label>
  {gestion&&<label>Categoría<ClubSelect disabled={ocupado} value={categoria} onChange={e=>{limpiar();setCategoria(e.target.value);}}>{Object.entries(CATEGORIAS_RETOS).map(([k,n])=><option key={k} value={k}>{n}</option>)}</ClubSelect></label>}
  <button type="button" disabled={ocupado||!temporadaValidaReto(temporada)} onClick={consultar} style={{...campo,margin:'10px 0',borderColor:'#caaa35'}}>Consultar / actualizar</button>
  {actual&&((!gestion&&['suenos','etapas','gratitud','mentoria'].includes(ambito))||(gestion&&ambito==='arenga'))&&<div style={{display:'grid',gap:8}}>
    <label>Elegir {ambito==='arenga'?'arenga':'opción'}<ClubSelect disabled={ocupado} value={opcion} onChange={e=>setOpcion(e.target.value)}><option value="">Selecciona</option>{Object.entries(catalogos[ambito]||{}).map(([k,n])=><option key={k} value={k}>{n}</option>)}</ClubSelect></label>
    {ambito==='gratitud'&&<label>Compañero/a de tu categoría<ClubSelect disabled={ocupado} value={destinatarioId} onChange={e=>setDestinatario(e.target.value)}><option value="">Selecciona</option>{jugadores.map(j=><option key={j.id} value={String(j.id)}>{j.nombre}</option>)}</ClubSelect></label>}
    {ambito==='arenga'&&<><label>Encuentro<ClubSelect disabled={ocupado||!encuentros.length} value={encuentros.some(p=>String(p.id)===partidoId)?partidoId:''} onChange={e=>setPartido(e.target.value)}><option value="">{encuentros.length?'Selecciona un encuentro':'Sin encuentros próximos disponibles'}</option>{encuentros.map(p=><option key={p.id} value={String(p.id)}>{p.fecha||p.fechaPartido||p.fechaISO}{p.jornada?' · Jornada '+p.jornada:''} · {p.rival||[p.local,p.visitante].filter(Boolean).join(' – ')||'Encuentro'}</option>)}</ClubSelect></label><small role="status">{encuentros.length?encuentros.length+' encuentro(s) próximo(s) de la categoría seleccionada.':'No hay encuentros próximos válidos en esta categoría y temporada. Revisa el calendario de Partidos si esperabas ver alguno.'}</small></>}
    {ambito==='mentoria'&&<p style={{fontSize:12}}>Actividad grupal voluntaria y supervisada por el entrenador. Para menores, Directiva comprueba la autorización familiar vigente de la temporada. No se permite contacto privado.</p>}
    {ambito==='gratitud'&&<p style={{fontSize:12}}>El destinatario solo verá el agradecimiento aprobado, sin identidad del remitente. El entrenador revisa la solicitud.</p>}
    <button type="button" disabled={ocupado||!opcion||(ambito==='gratitud'&&!destinatarioId)||(ambito==='arenga'&&!encuentros.some(p=>String(p.id)===partidoId))} onClick={()=>operar(gestion?'publicar':'solicitar',{...(ambito==='gratitud'?{destinatarioId}:{}),...(ambito==='arenga'?{partidoId}:{})})} style={{...campo,borderColor:'#caaa35'}}>{ambito==='arenga'?'Publicar para el equipo':ambito==='suenos'?'Guardar objetivo privado':'Registrar solicitud voluntaria'}</button>
    {!gestion&&['suenos','etapas','mentoria'].includes(ambito)&&<button type="button" disabled={ocupado||!opcion} onClick={()=>operar('retirar')} style={campo}>Retirar mi selección</button>}
  </div>}
  {mensaje&&<p role="status">{mensaje}</p>}
  {registros!==null&&<div style={{display:'grid',gap:8,marginTop:10}}>{registros.length?registros.map(r=><article key={r.id+'-'+(r.direccion||'')} style={{padding:10,border:'1px solid #547092',background:'#193c65',borderRadius:9,overflowWrap:'anywhere'}}>
   <strong style={{color:'#f4d36a'}}>{ambito==='historia'?({alta:'Alta deportiva',cambio_categoria:'Cambio de categoría',baja:'Baja deportiva'})[r.tipo]:catalogos[ambito]?.[r.opcion]||'Registro'}</strong>
   <p style={{fontSize:12,margin:'5px 0'}}>{ambito==='historia'?[r.fecha?.slice(0,10),r.categoriaAnterior,r.categoria].filter(Boolean).join(' · '):[estados[r.estado],r.direccion,r.fechaPartido,r.jornada?'Jornada '+r.jornada:''].filter(Boolean).join(' · ')}</p>
   {ambito==='mentoria'&&r.estado==='validado'&&<p role="status" style={{fontWeight:700,color:r.participacionVigente===true?'#a7f3b9':'#ffd78b'}}>{r.participacionVigente===true?'Participación autorizada para actividad grupal supervisada':'Participación no autorizada actualmente. Consultar con Directiva.'}</p>}
   {gestion&&r.jugadorId&&<p style={{fontSize:12}}>{nombre(r.jugadorId)}{r.destinatarioId?' → '+nombre(r.destinatarioId):''}</p>}
   {gestion&&actual&&ambito!=='arenga'&&['solicitado','validado'].includes(r.estado)&&<div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{r.estado==='solicitado'&&<button type="button" disabled={ocupado} onClick={()=>operar('validar',{opcion:r.opcion,registroId:r.id})} style={campo}>Validar</button>}<button type="button" disabled={ocupado} onClick={()=>operar('cerrar',{opcion:r.opcion,registroId:r.id})} style={campo}>Cerrar solicitud</button></div>}
  </article>):<p style={{fontSize:12}}>No hay registros en esta selección.</p>}</div>}
  <small>Los objetivos privados no se muestran a Directiva. Las etapas requieren valoración técnica, y las solicitudes de mentoría no sustituyen autorizaciones familiares. No se crean medallas automáticamente.</small>
 </section>;
}
