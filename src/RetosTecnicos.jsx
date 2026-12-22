import ClubSelect from './components/ClubSelect.jsx';
import React,{useState,useRef,useEffect} from 'react';
import {auth} from './firebase';
import {CATEGORIAS_RETOS,RETOS_TECNICOS,retoPorId,fechaReto,temporadaReto,progresoRetoClub} from '../server/retos-altamira.js';
import {categoriaConvocatoria} from '../server/convocatorias.js';
const estilo={width:'100%',boxSizing:'border-box',padding:8,background:'#193c65',color:'#fff',border:'1px solid #8199b7',borderRadius:8};
const etiquetas={planificado:'Planificado',acreditado:'Acreditado',archivado:'Archivado'};
const titulos={individual:'Retos individuales',jornada:'Desafío de jornada',temporada:'Operación Gloria',escudo:'El escudo que nos une',estrella:'Conquista de las estrellas'};
async function pedir(tipo,datos){
 const token=await auth.currentUser?.getIdToken();
 if(!token)throw Error('Inicia sesión con tu cuenta verificada.');
 const post=tipo==='POST';
 const r=await fetch('/api/historial-jugadores'+(post?'':'?'+new URLSearchParams({tipo:'retos-altamira',...datos})),{method:tipo,cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token,...(post?{'Content-Type':'application/json'}:{})},...(post?{body:JSON.stringify({action:'gestionar-reto-altamira',...datos})}:{})});
 const d=await r.json().catch(()=>({}));
 if(!r.ok||!d.ok)throw Error(d.error||'No se pudo completar la operación.');
 return d;
}
export default function RetosTecnicos({temporada,puedeGestionar=false,soloPropio=false,plantilla=[],partidos=[],onColectivos}){
 const [ambito,setAmbito]=useState(soloPropio?'individual':'colectivo');
 const [categoria,setCategoria]=useState('juvenil'),[jugadorId,setJugadorId]=useState('');
 const [retoId,setRetoId]=useState(''),[partidoId,setPartidoId]=useState(''),[evidencia,setEvidencia]=useState('');
 const [datos,setDatos]=useState(null),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const version=useRef(0);
 useEffect(()=>()=>{version.current++;},[]);
 const individual=ambito==='individual',reto=retoPorId(retoId);
 const cat=categoriaConvocatoria(CATEGORIAS_RETOS[categoria]);
 const jugadores=plantilla.filter(j=>categoriaConvocatoria(j?.categoria)===cat&&j?.id&&j?.nombre&&!/directiva|entrenador|reserva|delegado/i.test(String(j.rol||'')));
 const opciones=partidos.filter(p=>p?.id&&categoriaConvocatoria(p.categoria)===cat&&temporadaReto(fechaReto(p.fecha||p.fechaPartido||p.fechaISO))===temporada&&!/descansa|aplaz|suspend|cancel|anulad/i.test(String(p.rival||'')+' '+String(p.estadoFederativoOriginal||''))&&!p.estadoFederativoEspecial);
 const reiniciar=()=>{version.current++;setDatos(null);setRetoId('');setPartidoId('');setEvidencia('');setMensaje('');};
 const consultar=async()=>{
  if(ocupado)return;
  const v=++version.current;setOcupado(true);setMensaje('');
  try{
   const d=await pedir('GET',{temporada,ambito,...(individual&&puedeGestionar?{jugadorId}:{})});
   if(v!==version.current)return;
   const lista=Array.isArray(d.registros)?d.registros:[];
   setDatos(lista);if(!individual)onColectivos?.(lista);
  }catch(e){if(v===version.current){setDatos(null);setMensaje(e.message);}}
  finally{if(v===version.current)setOcupado(false);}
 };
 const coincidente=(datos||[]).find(x=>x.retoId===retoId&&x.categoria===categoria&&(!individual||x.jugadorId===jugadorId)&&(reto?.tipo!=='jornada'||x.partidoId===partidoId));
 const operar=async operacion=>{
  if(ocupado||!puedeGestionar||!reto||evidencia.trim().length<20)return;
  const v=++version.current;setOcupado(true);setMensaje('');
  try{
   await pedir('POST',{temporada,categoria,retoId,operacion,evidencia,...(individual?{jugadorId}:{}),...(reto.tipo==='jornada'?{partidoId}:{})});
   if(v!==version.current)return;
   setEvidencia('');
   try{const d=await pedir('GET',{temporada,ambito,...(individual?{jugadorId}:{})});if(v!==version.current)return;const lista=Array.isArray(d.registros)?d.registros:[];setDatos(lista);if(!individual)onColectivos?.(lista);setMensaje('Operación registrada correctamente.');}
   catch(e){if(v===version.current){setDatos(null);setMensaje('Operación guardada. No se pudo actualizar la consulta: '+e.message);}}
  }catch(e){if(v===version.current)setMensaje(e.message);}
  finally{if(v===version.current)setOcupado(false);}
 };
 const visibles=(datos||[]).filter(r=>individual||!puedeGestionar||r.categoria===categoria);
 const objetivosActivos=visibles.filter(r=>r.estado==='planificado'||r.estado==='acreditado');
 const objetivosCumplidos=objetivosActivos.filter(r=>r.estado==='acreditado').length;
 const porcentajeObjetivos=objetivosActivos.length?Math.round(objetivosCumplidos*100/objetivosActivos.length):0;
 const semanaDe=valor=>{const d=new Date(valor);if(!valor||!Number.isFinite(d.getTime()))return null;const iso=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);const lunes=new Date(iso+'T00:00:00Z');lunes.setUTCDate(lunes.getUTCDate()-(lunes.getUTCDay()+6)%7);return lunes.getTime();};
 const semanaActual=semanaDe(new Date());
 const semanas=Array.from(new Set(objetivosActivos.filter(r=>r.estado==='acreditado').map(r=>semanaDe(r.fechaAcreditacion)).filter(v=>v!==null&&v<=semanaActual))).sort((a,b)=>a-b);
 const pasoSemana=604800000;
 let mejorRacha=0,racha=0;
 semanas.forEach((v,i)=>{racha=i&&v-semanas[i-1]===pasoSemana?racha+1:1;mejorRacha=Math.max(mejorRacha,racha);});
 const rachaActual=semanas.length&&semanaActual-semanas[semanas.length-1]<=pasoSemana?racha:0;
 const puedeConsultar=!ocupado&&(!individual||!puedeGestionar||Boolean(jugadorId));
 return <section className="card premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff',margin:'12px 0'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>{soloPropio?'🎯 Mis objetivos individuales':'🎯 RETOS ACREDITADOS ALTAMIRA'}</h3>
  <p style={{fontSize:12,color:'#fff'}}>Temporada {temporada}. Consulta voluntaria bajo demanda, sin lecturas automáticas.</p>
  <article style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0',background:'#193c65'}}>
   <strong style={{color:'#f4d36a'}}>🎯 Reto semanal Altamira</strong>
   <p style={{margin:'6px 0'}}>{['Apoya a un compañero y celebra su esfuerzo.','Practica una habilidad técnica acordada con tu entrenador.','Demuestra juego limpio y respeto.','Comparte una acción positiva de trabajo en equipo.'][Math.floor(semanaActual/604800000)%4]}</p>
   {soloPropio&&datos!==null&&<div style={{padding:8,margin:'8px 0',border:'1px solid #547092',borderRadius:8}}>
    <strong style={{color:'#f4d36a'}}>Mi compromiso esta semana</strong>
    <p style={{margin:'6px 0'}}>{semanas.includes(semanaActual)?'✓ Ya tienes un objetivo individual acreditado esta semana. ¡Sigue creciendo!':'Acuerda una acción concreta con tu entrenador y ponla en práctica a tu ritmo.'}</p>
    <small>La acreditación semanal puede corresponder a cualquier objetivo individual, no necesariamente al reto sugerido.</small>
   </div>}
   <p style={{fontSize:12,margin:'6px 0'}}>Disponible hasta el {new Date(semanaActual+6*86400000).toLocaleDateString('es-ES',{timeZone:'UTC'})}. Cada lunes se propone una nueva actividad.</p>
   <small>Semana del {new Date(semanaActual).toLocaleDateString('es-ES',{timeZone:'UTC'})}. Participación voluntaria, adaptada a cada categoría. El cuerpo técnico puede acreditar el objetivo mediante los retos existentes.</small>
  </article>
  {!individual&&<article style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0',background:'#193c65'}}>
   <strong style={{color:'#f4d36a'}}>🤝 Espíritu de equipo</strong>
   <p style={{margin:'6px 0'}}>Un equipo, un escudo. Celebramos la unión, el respeto y el esfuerzo colectivo.</p>
   {datos===null?<small>Consulta los retos para conocer los logros acreditados.</small>:['jornada-union','estrella-union','estrella-deportividad','estrella-esfuerzo'].map(id=>{const categorias=new Set(visibles.filter(r=>r.retoId===id&&r.estado==='acreditado').map(r=>r.categoria));const meta=puedeGestionar?1:Object.keys(CATEGORIAS_RETOS).length;return <div key={id} style={{marginTop:8}}><span>{retoPorId(id)?.nombre} · {categorias.size}/{meta} categorías</span><progress aria-label={retoPorId(id)?.nombre} value={Math.min(categorias.size,meta)} max={meta} style={{display:'block',width:'100%',accentColor:'#f4d36a'}}/></div>;})}
   {datos!==null&&<div style={{marginTop:12,padding:10,border:'1px solid #547092',borderRadius:8}}>
    <strong style={{color:'#f4d36a'}}>Nuestros hitos de compañerismo</strong>
    {['jornada-union','estrella-union','estrella-deportividad','estrella-esfuerzo'].map(id=>{const hitos=visibles.filter(r=>r.retoId===id&&r.estado==='acreditado');return <div key={id} style={{padding:'6px 0',borderBottom:'1px solid #547092'}}>{retoPorId(id)?.nombre||id} · {hitos.length} {hitos.length===1?'logro acreditado':'logros acreditados'}</div>})}
    <p style={{fontSize:12,marginBottom:0}}>Cada gesto suma: anima, ayuda, respeta y celebra el esfuerzo de tus compañeros.</p>
   </div>}
   <small>Solo logros colectivos acreditados; sin clasificaciones individuales ni premios automáticos.</small>
  </article>}
  {!individual&&<article style={{padding:14,border:'1px solid #caaa35',borderRadius:13,margin:'10px 0',background:'linear-gradient(145deg,#193c65,#091b36)',textAlign:'center'}}>
   <h3 style={{color:'#f4d36a',margin:'0 0 8px'}}>🛡️ ORGULLO ALTAMIRA</h3>
   <p>Cuatro categorías. Una familia. Un mismo escudo.</p>
   <p style={{fontSize:12}}>Cada acción de compañerismo, superación y juego limpio construye nuestra historia.</p>
   {datos!==null?<div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>{Object.entries(CATEGORIAS_RETOS).filter(([id])=>!puedeGestionar||id===categoria).map(([id,nombre])=>{const logros=new Set(visibles.filter(r=>r.categoria===id&&r.estado==='acreditado'&&['escudo','estrella-union','estrella-esfuerzo','estrella-superacion','estrella-deportividad','estrella-trayectoria'].includes(r.retoId)).map(r=>r.retoId));return <div key={id} style={{padding:8,border:'1px solid #caaa35',borderRadius:8}}><strong style={{color:'#f4d36a'}}>{nombre}</strong><p style={{margin:'6px 0'}}>★ {logros.size} de 6 hitos</p></div>;})}</div>:<small>Consulta los retos para descubrir los hitos acreditados del club.</small>}
   {datos!==null&&<div style={{margin:'12px 0',padding:10,border:'1px solid #caaa35',borderRadius:10}}>
    <strong style={{color:'#f4d36a'}}>Nuestro escudo, nuestros valores</strong>
    {['escudo','estrella-union','estrella-esfuerzo','estrella-superacion','estrella-deportividad','estrella-trayectoria'].map(id=>{const categorias=new Set(visibles.filter(r=>r.retoId===id&&r.estado==='acreditado').map(r=>r.categoria));const total=puedeGestionar?1:Object.keys(CATEGORIAS_RETOS).length;return <div key={id} style={{marginTop:8,textAlign:'left'}}><span>{retoPorId(id)?.nombre||id} · {categorias.size}/{total}</span><progress aria-label={retoPorId(id)?.nombre||id} value={Math.min(categorias.size,total)} max={total} style={{display:'block',width:'100%',accentColor:'#f4d36a'}}/></div>})}
    <small>Hitos colectivos acreditados de la selección consultada, sin comparar jugadores.</small>
   </div>}
   <p style={{fontSize:12,marginBottom:0}}>El orgullo de pertenecer no depende de ganar ni de alcanzar todos los hitos.</p>
  </article>}
  {puedeGestionar&&<div style={{display:'grid',gap:8}}>
   <label>Ámbito<ClubSelect disabled={ocupado} value={ambito} onChange={e=>{reiniciar();setAmbito(e.target.value);setJugadorId('');}}><option value="colectivo">Colectivos</option><option value="individual">Individuales privados</option></ClubSelect></label>
   <label>Categoría<ClubSelect disabled={ocupado} value={categoria} onChange={e=>{reiniciar();setCategoria(e.target.value);setJugadorId('');}}>{Object.entries(CATEGORIAS_RETOS).map(([id,n])=><option key={id} value={id}>{n}</option>)}</ClubSelect></label>
   {individual&&<label>Jugador/a<ClubSelect disabled={ocupado} value={jugadorId} onChange={e=>{reiniciar();setJugadorId(e.target.value);}}><option value="">Selecciona jugador/a</option>{jugadores.map(j=><option key={j.id} value={String(j.id)}>{j.nombre}</option>)}</ClubSelect></label>}
  </div>}
  <button type="button" disabled={!puedeConsultar} onClick={consultar} style={{...estilo,margin:'10px 0',borderColor:'#caaa35',fontWeight:800}}>{ocupado?'Consultando…':'Consultar / actualizar retos'}</button>
  {soloPropio&&datos!==null&&<div style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'8px 0'}}>
   <div style={{padding:10,border:'1px solid #caaa35',borderRadius:10,marginBottom:12}}><strong style={{color:'#f4d36a'}}>🔥 Mi racha de compromiso</strong><p>Racha vigente: {rachaActual} semanas · Mejor racha: {mejorRacha} semanas</p><div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:6,margin:'10px 0'}}>{Array.from({length:4},(_,i)=>semanaActual-(3-i)*pasoSemana).map(w=>{const logrado=semanas.includes(w);return <div key={w} style={{padding:6,border:'1px solid '+(logrado?'#86efac':'#547092'),borderRadius:8,textAlign:'center'}}><strong style={{display:'block',color:logrado?'#86efac':'#fff'}}>{logrado?'✓':'—'}</strong><small>{new Date(w).toLocaleDateString('es-ES',{day:'numeric',month:'numeric',timeZone:'UTC'})}</small></div>})}</div><small>{semanas.includes(semanaActual)?'Esta semana ya tienes un objetivo acreditado.':'Esta semana puedes acordar un nuevo objetivo con tu entrenador.'} — El descanso también forma parte del deporte.</small><br/><small>Semanas consecutivas con al menos un reto individual acreditado. Cada semana cuenta una sola vez. No penaliza ausencias ni implica premios automáticos.</small>{!semanas.length&&<p>No hay acreditaciones con fecha disponible.</p>}</div>
   <strong style={{color:'#f4d36a'}}>Mi progreso personal</strong>
   <p>{objetivosCumplidos} de {objetivosActivos.length} objetivos acreditados</p>
   {objetivosActivos.length>0?<><div role="progressbar" aria-label="Objetivos acreditados" aria-valuenow={porcentajeObjetivos} aria-valuemin={0} aria-valuemax={100} style={{height:9,background:'#547092',borderRadius:9,overflow:'hidden'}}><div style={{height:'100%',width:porcentajeObjetivos+'%',background:'#86efac'}}/></div><small>{porcentajeObjetivos}% · {objetivosActivos.length-objetivosCumplidos} pendientes</small></>:<small>Todavía no hay objetivos activos acordados.</small>}
   {objetivosActivos.filter(r=>r.estado==='planificado').length>0&&<div style={{marginTop:12,padding:10,border:'1px solid #547092',borderRadius:8}}>
    <strong style={{color:'#f4d36a'}}>Mis próximos objetivos</strong>
    {objetivosActivos.filter(r=>r.estado==='planificado').map(r=><div key={r.id} style={{marginTop:8}}><strong>{retoPorId(r.retoId)?.nombre||'Objetivo acordado'}</strong><p style={{fontSize:12,margin:'4px 0'}}>{retoPorId(r.retoId)?.criterio||'Consulta el criterio con tu entrenador.'}</p></div>)}
   </div>}
   <p style={{fontSize:12}}>Los objetivos se acuerdan con el cuerpo técnico. Cada jugador progresa a su ritmo.</p>
  </div>}
  {!individual&&datos!==null&&<div style={{display:'grid',gap:5,margin:'8px 0'}}>
   {['escudo','estrella-union','estrella-esfuerzo','estrella-superacion','estrella-deportividad','estrella-trayectoria'].map(id=>{const p=progresoRetoClub(datos,id);return <div key={id}><strong style={{color:'#f4d36a'}}>{retoPorId(id).nombre}</strong> · {p.actual}/{p.meta} categorías {p.completo?'✓':''}</div>;})}
  </div>}
  {puedeGestionar&&datos!==null&&<div style={{display:'grid',gap:8,padding:10,border:'1px solid #547092',borderRadius:9}}>
   <label>Objetivo<ClubSelect disabled={ocupado} value={retoId} onChange={e=>{setRetoId(e.target.value);setPartidoId('');setEvidencia('');}}><option value="">Selecciona objetivo</option>{RETOS_TECNICOS.filter(r=>individual?r.tipo==='individual':r.tipo!=='individual').map(r=><option key={r.id} value={r.id}>{titulos[r.tipo]} · {r.nombre}</option>)}</ClubSelect></label>
   {reto&&<p style={{fontSize:12,color:'#fff'}}>{reto.criterio}</p>}
   {reto?.tipo==='jornada'&&<label>Encuentro<ClubSelect disabled={ocupado} value={partidoId} onChange={e=>setPartidoId(e.target.value)}><option value="">Selecciona encuentro</option>{opciones.map(p=><option key={p.id} value={String(p.id)}>{p.fecha} · {p.rival||'Encuentro'} · {p.estado}</option>)}</ClubSelect></label>}
   {reto&&<><small style={{color:'#fff'}}>Estado: {etiquetas[coincidente?.estado]||'Sin planificar'}</small><label>Motivo o evidencia (20–300 caracteres, sin datos personales ni médicos)<textarea disabled={ocupado} value={evidencia} maxLength={300} onChange={e=>setEvidencia(e.target.value)} rows={3} style={estilo}/></label>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{(!coincidente?['planificar']:coincidente.estado==='planificado'?['acreditar','archivar']:coincidente.estado==='acreditado'?['archivar']:[]).map(op=><button type="button" key={op} disabled={ocupado||evidencia.trim().length<20||(reto.tipo==='jornada'&&!partidoId)} onClick={()=>operar(op)} style={{padding:10,border:'1px solid #caaa35',borderRadius:8,background:'#193c65',color:'#f4d36a'}}>{{planificar:'Planificar',acreditar:'Acreditar cumplimiento',archivar:'Archivar'}[op]}</button>)}</div></>}
  </div>}
  {mensaje&&<p role="status" style={{fontSize:12,color:'#fff'}}>{mensaje}</p>}
  {datos!==null&&<div style={{display:'grid',gap:7,marginTop:10}}>{visibles.length?visibles.map(r=><article key={r.id} style={{padding:9,border:'1px solid #547092',borderRadius:8,background:'#193c65'}}><strong style={{color:'#f4d36a'}}>{retoPorId(r.retoId)?.nombre||'Reto'}</strong><small style={{display:'block',color:'#fff'}}>{CATEGORIAS_RETOS[r.categoria]} · {etiquetas[r.estado]||'Estado no disponible'}{r.fechaPartido?' · '+r.fechaPartido+' · Jornada '+r.jornada:''}</small>{puedeGestionar&&r.evidencia&&<p style={{fontSize:12,overflowWrap:'anywhere',color:'#fff'}}>{r.evidencia}</p>}</article>):<p style={{fontSize:12,color:'#fff'}}>No hay retos registrados en esta selección.</p>}</div>}
  <small style={{color:'#dbeafe'}}>El cuerpo técnico acuerda objetivos voluntarios y acredita acciones observables. No se conceden medallas automáticamente. Los retos individuales y sus motivos no se publican en la galería colectiva.</small>
 </section>;
}
