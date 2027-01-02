import {informeEntrenador} from '../inicio-deportivo.js';
import ClubDate from './ClubDate.jsx';
import ClubSelect from './ClubSelect.jsx';
import { auth } from '../firebase';
import React,{useState} from 'react';
const confirmarAltamira=mensaje=>new Promise(resolver=>{const detail={tipo:'confirm',mensaje,resolver};window.dispatchEvent(new CustomEvent('altamira-dialogo',{detail}));});
export default function AgendaEntrenador({sesiones=[],puedeVer=false,categoriasPermitidas=[],onPendiente,onOcupado}){
 const [categoriaElegida,setCategoria]=useState(''),[fechaFiltro,setFechaFiltro]=useState('');
 const autorizadas=Array.isArray(categoriasPermitidas)?[...new Set(categoriasPermitidas.filter(c=>typeof c==='string'&&c.trim()))]:[];
 const categoria=autorizadas.includes(categoriaElegida)?categoriaElegida:'';
 if(!puedeVer)return null;
 const lista=(Array.isArray(sesiones)?sesiones:[]).filter(s=>s?.id&&autorizadas.includes(s.categoria)&&s.cancelada!==true&&(!fechaFiltro||String(s.fecha||'').slice(0,10)===fechaFiltro)&&(!categoria||s.categoria===categoria)).sort((a,b)=>(String(a.fecha||'')+' '+String(a.hora||'')).localeCompare(String(b.fecha||'')+' '+String(b.hora||'')));
 return <section className="altamira-modulo"><h3 style={{color:'#d4af37'}}>Agenda del entrenador</h3><label>Categoría <ClubSelect value={categoria} onChange={e=>setCategoria(e.target.value)}><option value="">Todas las autorizadas</option>{autorizadas.map(c=><option key={c}>{c}</option>)}</ClubSelect></label><label>Fecha <ClubDate value={fechaFiltro} onChange={e=>setFechaFiltro(e.target.value)}/></label><button type="button" onClick={()=>{setCategoria('');setFechaFiltro('');}}>Limpiar filtros</button><p role="status">{lista.length} sesiones</p>{!lista.length&&<p>No hay sesiones disponibles.</p>}{lista.map(s=><article key={JSON.stringify([s.categoria,s.id])}><h4>{s.titulo||'Entrenamiento'}</h4><p>{s.fecha} · {s.hora} · {s.categoria}</p><p>{s.lugar}</p><p>{s.objetivo}</p></article>)}<HerramientasEntrenador categoriasPermitidas={categoriasPermitidas} onPendiente={onPendiente} onOcupado={onOcupado}/></section>;
}

const h = React.createElement;
const checklistPartido = ['Horario y pabellón comprobados','Material y equipación preparados','Convocatoria revisada','Plan táctico preparado','Calentamiento organizado'];
const nuevoRegistro = () => ({material:[],sesiones:[],fechaPartido:'',rival:'',preparacion:[]});
const texto = (s,max=100) => String(s||'').trim().slice(0,max);
const entero = (s) => /^\d+$/.test(String(s)) && Number(s)<=1000 ? Number(s) : null;
const fechaValida = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
export function calcularBalanceEntrenador(sesiones=[]){
 sesiones=(Array.isArray(sesiones)?sesiones:[]).filter(s=>s&&Number.isInteger(s.previstos)&&s.previstos>=0);
 const registradas=sesiones.filter(s=>Number.isInteger(s.asistentes)&&s.asistentes>=0&&s.asistentes<=s.previstos);
 const previstos=registradas.reduce((n,s)=>n+s.previstos,0);
 const asistentes=registradas.reduce((n,s)=>n+s.asistentes,0);
 return {convocadas:sesiones.length,registradas:registradas.length,previstos,asistentes,porcentaje:previstos?Math.round(asistentes*100/previstos):null,evaluadas:sesiones.filter(s=>['No alcanzado','Parcial','Alcanzado'].includes(s.evaluacion)).length};
}
function HerramientasEntrenador({categoriasPermitidas=[],onPendiente,onOcupado}){
 const categorias=Array.isArray(categoriasPermitidas)?[...new Set(categoriasPermitidas.filter(c=>typeof c==='string'&&c))]:[];
 const [seleccion,setSeleccion]=useState('');
 const bloqueoCategoria=React.useRef(false);
 const [datos,setDatos]=useState({});
 const [material,setMaterial]=useState({nombre:'',cantidad:'',estado:'Disponible'});
 const [sesion,setSesion]=useState({fecha:'',hora:'',lugar:'',objetivo:'',previstos:''});
 const [mensaje,setMensaje]=useState('');
 const categoria=categorias.includes(seleccion)?seleccion:'';
 const [revision,setRevision]=useState(null);
 const [intentoCarga,setIntentoCarga]=useState(0);
 const [guardando,setGuardando]=useState(false);
 const bloqueoGuardado=React.useRef(false);
 const [pendiente,setPendiente]=useState(false);
 React.useEffect(()=>{onPendiente?.(pendiente);},[pendiente,onPendiente]);
 React.useEffect(()=>{onOcupado?.(guardando);},[guardando,onOcupado]);
 const url='/api/historial-jugadores?tipo=cuaderno-entrenador&categoria='+encodeURIComponent(categoria);
 async function solicitar(opciones={}) {
  const token=await auth.currentUser?.getIdToken(intentoCarga>0&&!opciones.method);
  if(!token) throw new Error('Vuelve a iniciar sesión.');
  const respuesta=await fetch(url,{signal:globalThis.AbortSignal?.timeout?.(15000),...opciones,cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}});
  const data=await respuesta.json();
  if(!respuesta.ok || !data?.ok) throw new Error(data?.error||'No se pudo acceder al cuaderno.');
  if(!Number.isSafeInteger(data.revision)||data.revision<0)throw new Error('Revisión del cuaderno no válida.');
  return data;
 }
 React.useEffect(()=>{
  let vigente=true;
  if(categoria){setRevision(null);setMensaje('');solicitar().then(data=>{
   if(!vigente)return;
   const recibido=data.registro||nuevoRegistro();
   if(!Array.isArray(recibido.material)||!Array.isArray(recibido.sesiones)||!Array.isArray(recibido.preparacion))throw new Error('Contenido del cuaderno no válido.');
   setDatos(prev=>({...prev,[categoria]:recibido}));
   setRevision(data.revision);
  }).catch(error=>{if(vigente)setMensaje(error.message);});}
  else{setRevision(null);setPendiente(false);setMensaje('');}
  return ()=>{vigente=false;};
 },[categoria,intentoCarga]);
 async function guardar(){
  if(bloqueoCategoria.current||bloqueoGuardado.current||guardando||revision===null||!categoria||!pendiente)return;
  bloqueoGuardado.current=true;
  setGuardando(true);
  try{
   const data=await solicitar({method:'POST',body:JSON.stringify({revision,registro})});
   setRevision(data.revision);setPendiente(false);setMensaje('Cambios guardados en el cuaderno compartido.');
  }catch(error){setMensaje(error.message);}finally{bloqueoGuardado.current=false;setGuardando(false);}
 }
 const registro=categoria&&Object.prototype.hasOwnProperty.call(datos,categoria)?datos[categoria]:nuevoRegistro();
 const actualizar=fn=>{if(!categoria||revision===null||bloqueoGuardado.current||bloqueoCategoria.current)return;setPendiente(true);if(categoria)setDatos(prev=>({...prev,[categoria]:fn(Object.prototype.hasOwnProperty.call(prev,categoria)?prev[categoria]:nuevoRegistro())}));};
 const actualizarSesion=(id,fn)=>actualizar(r=>({...r,sesiones:r.sesiones.map(s=>s.id===id?fn(s):s)}));
 const balance=calcularBalanceEntrenador(registro.sesiones);
 const sesionesOrdenadas=[...registro.sesiones].sort((a,b)=>(String(a.fecha||'')+' '+String(a.hora||'')).localeCompare(String(b.fecha||'')+' '+String(b.hora||'')));
 const campo=(nombre,props)=>h('label',{style:{display:'grid',gap:4,margin:'8px 0',textAlign:'left'}},nombre,h(props.type==='date'?ClubDate:'input',{...props,style:{width:'100%',boxSizing:'border-box'}}));
 const selector=(nombre,valor,onChange,opciones)=>h('label',{style:{display:'grid',gap:4,margin:'8px 0',textAlign:'left'}},nombre,h(ClubSelect,{value:valor,onChange:e=>onChange(e.target.value)},opciones.map(([v,t])=>h('option',{key:v,value:v},t))));
 const boton=(texto,onClick,disabled=false)=>h('button',{type:'button',className:'btn-rsvp',onClick,disabled},texto);
 const panel=(titulo,...contenido)=>h('details',{style:{borderTop:'1px solid #6b7891',padding:'10px 0',textAlign:'left'}},h('summary',{style:{color:'#f4d36a',fontWeight:600}},titulo),...contenido);
 const cantidad=entero(material.cantidad);
 const previstos=entero(sesion.previstos);
 const materialValido=!!texto(material.nombre)&&cantidad!==null&&registro.material.length<100;
 const sesionValida=fechaValida(sesion.fecha)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(sesion.hora)&&!!texto(sesion.lugar)&&!!texto(sesion.objetivo)&&previstos!==null&&registro.sesiones.length<100;
 function agregarMaterial(){
  if(!materialValido||bloqueoGuardado.current||bloqueoCategoria.current)return;
  actualizar(r=>({...r,material:[...r.material,{id:crypto.randomUUID(),nombre:texto(material.nombre),cantidad,estado:material.estado}]}));
  setMaterial({nombre:'',cantidad:'',estado:'Disponible'});setMensaje('Material añadido al registro temporal.');
 }
 function convocar(){
  if(!sesionValida||bloqueoGuardado.current||bloqueoCategoria.current)return;
  actualizar(r=>({...r,sesiones:[...r.sesiones,{id:crypto.randomUUID(),fecha:sesion.fecha,hora:sesion.hora,lugar:texto(sesion.lugar),objetivo:texto(sesion.objetivo,200),previstos,asistentes:null,evaluacion:null}]}));
  setSesion({fecha:'',hora:'',lugar:'',objetivo:'',previstos:''});setMensaje('Convocatoria preparada. No se ha enviado ninguna notificación.');
 }
 function exportar(copia=false){
  try{
   const url=URL.createObjectURL(new Blob([copia?JSON.stringify({version:1,categoria,...registro,balance},null,2):informeEntrenador(categoria,registro,balance)],{type:copia?'application/json':'text/plain;charset=utf-8'}));
   const a=document.createElement('a');a.href=url;a.download='altamira-entrenador-'+categoria.replace(/[^a-z0-9]+/gi,'-')+(copia?'.json':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
   setMensaje((copia?'Copia JSON':'Informe de texto')+' solicitado para '+categoria+'.');
  }catch{setMensaje('No se pudo preparar la descarga.');}
 }
 return h('section',{style:{background:'#142740',color:'#fff',padding:12,border:'1px solid #d4af37',borderRadius:12,marginTop:12,textAlign:'left'}},
  h('h3',{style:{color:'#f4d36a'}},'Gestión de entrenamientos y partidos'),
  h('p',null,'Guarda los cambios para que el cuerpo técnico pueda consultarlos desde otro dispositivo. Registra solo datos de equipo.'),
  selector('Categoría',categoria,async c=>{if(bloqueoCategoria.current||bloqueoGuardado.current||guardando||c===categoria)return;bloqueoCategoria.current=true;try{if(pendiente&&!await confirmarAltamira('¿Salir de esta categoría sin guardar los cambios?'))return;if(bloqueoGuardado.current)return;setRevision(null);setPendiente(false);setSeleccion(c);setMaterial({nombre:'',cantidad:'',estado:'Disponible'});setSesion({fecha:'',hora:'',lugar:'',objetivo:'',previstos:''});setMensaje('');}finally{bloqueoCategoria.current=false;}},[['','Seleccionar categoría'],...categorias.map(c=>[c,c])]),
  !categoria?h('p',null,'Selecciona una categoría autorizada.'):revision===null?h('div',null,h('p',{role:'status'},mensaje?'Cuaderno no disponible.':'Cargando cuaderno…'),mensaje&&boton('Reintentar carga',()=>setIntentoCarga(n=>n+1))):h('fieldset',{disabled:guardando,style:{minWidth:0}},
   boton(guardando?'Guardando…':pendiente?'Guardar cambios pendientes':'Cambios guardados',guardar,guardando||!pendiente),
   panel('Control de material deportivo',
    campo('Material',{value:material.nombre,maxLength:100,onChange:e=>setMaterial({...material,nombre:e.target.value})}),
    campo('Unidades',{type:'number',min:0,max:1000,step:1,value:material.cantidad,onChange:e=>setMaterial({...material,cantidad:e.target.value})}),
    selector('Estado',material.estado,v=>setMaterial({...material,estado:v}),['Disponible','Revisar','Reponer'].map(v=>[v,v])),
    boton('Añadir material',agregarMaterial,!materialValido),
    ...registro.material.map(m=>h('article',{key:m.id,style:{margin:'8px 0'}},h('strong',null,m.nombre),campo('Unidades actuales',{type:'number',min:0,max:1000,step:1,value:m.cantidad,onChange:e=>{const n=entero(e.target.value);if(n!==null)actualizar(r=>({...r,material:r.material.map(x=>x.id===m.id?{...x,cantidad:n}:x)}));}}),selector('Estado actual',m.estado,v=>actualizar(r=>({...r,material:r.material.map(x=>x.id===m.id?{...x,estado:v}:x)})),['Disponible','Revisar','Reponer'].map(v=>[v,v])))),
    h('p',null,registro.material.length+' registros · '+registro.material.filter(m=>m.estado!=='Disponible').length+' por revisar o reponer')),
   panel('Convocatorias de entrenamiento',
    campo('Fecha',{type:'date',value:sesion.fecha,onChange:e=>setSesion({...sesion,fecha:e.target.value})}),
    campo('Hora',{type:'time',value:sesion.hora,onChange:e=>setSesion({...sesion,hora:e.target.value})}),
    campo('Lugar',{value:sesion.lugar,maxLength:100,onChange:e=>setSesion({...sesion,lugar:e.target.value})}),
    campo('Objetivo deportivo',{value:sesion.objetivo,maxLength:200,onChange:e=>setSesion({...sesion,objetivo:e.target.value})}),
    campo('Participantes previstos (total)',{type:'number',min:0,max:1000,value:sesion.previstos,onChange:e=>setSesion({...sesion,previstos:e.target.value})}),
    boton('Preparar convocatoria',convocar,!sesionValida),
    ...sesionesOrdenadas.map(s=>h('p',{key:s.id},s.fecha+' · '+s.hora+' · '+s.lugar+' · '+s.objetivo+' · '+s.previstos+' previstos',boton('Compartir convocatoria',async()=>{const texto=categoria+' · Entrenamiento '+s.fecha+' a las '+s.hora+' · '+s.lugar+' · '+s.objetivo;try{if(navigator.share)await navigator.share({text:texto});else{await navigator.clipboard.writeText(texto);setMensaje('Convocatoria copiada para compartir.');}}catch(e){if(e.name!=='AbortError')setMensaje('No se pudo compartir la convocatoria.');}}))),
    h('small',null,'Comparte la convocatoria con las familias del equipo.')),
   panel('Balance de asistencia a entrenamientos',
    h('p',null,balance.registradas+' de '+balance.convocadas+' sesiones con asistencia registrada · '+(balance.porcentaje===null?'Sin porcentaje disponible':balance.porcentaje+' % de asistencia')),
    ...sesionesOrdenadas.map(s=>h('article',{key:s.id},h('p',null,s.fecha+' · '+s.hora+' · '+s.objetivo+' ('+s.previstos+' previstos)'),
     campo('Asistentes (vacío = sin registrar)',{type:'number',min:0,max:s.previstos,step:1,value:s.asistentes===null?'':s.asistentes,onChange:e=>{const v=e.target.value;if(v===''){actualizarSesion(s.id,x=>({...x,asistentes:null}));return;}const n=entero(v);if(n!==null&&n<=s.previstos)actualizarSesion(s.id,x=>({...x,asistentes:n}));else setMensaje('La asistencia no puede superar los participantes previstos.');}}))),
    !registro.sesiones.length&&h('p',null,'Prepara primero una sesión.')),
   panel('Evaluación de entrenamientos',
    ...sesionesOrdenadas.map(s=>h('article',{key:s.id},h('p',null,s.fecha+' · '+s.hora+' · '+s.objetivo),selector('Cumplimiento del objetivo',s.evaluacion||'',v=>actualizarSesion(s.id,x=>({...x,evaluacion:v||null})),[['','Sin evaluar'],['No alcanzado','No alcanzado'],['Parcial','Parcial'],['Alcanzado','Alcanzado']]))),
    !registro.sesiones.length&&h('p',null,'No hay entrenamientos que evaluar.')),
   panel('Resumen de actividad del entrenador',
    h('ul',null,h('li',null,'Convocatorias preparadas: '+balance.convocadas),h('li',null,'Asistencias registradas: '+balance.registradas),h('li',null,'Total asistentes / previstos registrados: '+balance.asistentes+' / '+balance.previstos),h('li',null,'Entrenamientos evaluados: '+balance.evaluadas),h('li',null,'Material pendiente de revisión: '+registro.material.filter(x=>x.estado!=='Disponible').length),h('li',null,'Preparación del partido: '+registro.preparacion.length+' / '+checklistPartido.length)),
    boton('Descargar informe de la categoría',()=>exportar()),boton('Guardar copia JSON',()=>exportar(true))),
   panel('Preparación previa al partido',
    campo('Fecha del encuentro',{type:'date',value:registro.fechaPartido,onChange:e=>{const v=e.target.value;if(!v||fechaValida(v))actualizar(r=>({...r,fechaPartido:v,preparacion:[]}));}}),
    campo('Rival',{value:registro.rival,maxLength:100,onChange:e=>{const v=e.target.value;actualizar(r=>({...r,rival:v,preparacion:[]}));}}),
    ...checklistPartido.map(v=>h('label',{key:v,style:{display:'flex',alignItems:'center',gap:8,margin:'8px 0'}},h('input',{type:'checkbox',disabled:!registro.fechaPartido||!texto(registro.rival),checked:registro.preparacion.includes(v),onChange:e=>{const marcado=e.target.checked;actualizar(r=>({...r,preparacion:marcado?[...new Set([...r.preparacion,v])]:r.preparacion.filter(x=>x!==v)}));}}),v)),
    h('p',null,registro.preparacion.length+' de '+checklistPartido.length+' tareas completadas. Fecha y rival introducidos manualmente.'))
  ),h('p',{role:'status'},mensaje));
}
