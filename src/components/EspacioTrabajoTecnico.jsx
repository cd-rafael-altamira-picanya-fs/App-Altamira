import ClubDate from './ClubDate.jsx';
import React,{useEffect,useRef,useState,useMemo} from 'react';
import {auth} from '../firebase';
import ClubSelect from './ClubSelect.jsx';
import AgendaEntrenador from './AgendaEntrenador.jsx';
import BibliotecaEjercicios from './BibliotecaEjercicios.jsx';
import LaboratorioTactico from './LaboratorioTactico.jsx';
import PlanSesionEntrenamiento from './PlanSesionEntrenamiento.jsx';
import InformePospartido from './InformePospartido.jsx';
import {buscarEjercicios} from '../bibliotecaEjercicios.js';
import {CATEGORIAS_TECNICAS,elegirPartidosInforme,validarContenidoTecnico,MAX_REGISTROS_TECNICOS} from '../trabajo-tecnico.js';
const secciones=[['agenda','Agenda y cuaderno'],['biblioteca','Ejercicios'],['sesion','Planes de sesión'],['tactica','Pizarra táctica'],['objetivo','Objetivos'],['informe','Informes pospartido']];
const tituloRegistro=r=>r.contenido.titulo||r.contenido.objetivo||('Acta '+r.contenido.partidoId);
export function descargarRegistro(registro){const url=URL.createObjectURL(new Blob([JSON.stringify(registro,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='altamira-documento-tecnico.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function solicitar(categoria,clase,opciones={}){
 const usuario=auth.currentUser,token=await usuario?.getIdToken();
 if(!token||auth.currentUser?.uid!==usuario.uid)throw Error('Vuelve a iniciar sesión.');
 const r=await fetch('/api/historial-jugadores?tipo=trabajo-tecnico&categoria='+encodeURIComponent(categoria)+'&clase='+encodeURIComponent(clase),{...opciones,credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}});
 const d=await r.json();if(!r.ok||d.ok!==true)throw Error(d.error||'No se pudo acceder al archivo.');return d;
}
function ObjetivoEditor({registroInicial,onGuardar,onCambio}){
 const [datos,setDatos]=useState(registroInicial||{titulo:'',descripcion:'',fechaLimite:'',progreso:0}),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 const bloqueo=useRef(false);
 const cambiar=(k,v)=>{onCambio();setDatos(p=>({...p,[k]:v}));};
 async function guardar(e){e.preventDefault();if(bloqueo.current)return;bloqueo.current=true;setOcupado(true);try{await onGuardar(datos);setEstado('Objetivo guardado.');}catch(e){setEstado(e.message);}finally{bloqueo.current=false;setOcupado(false);}}
 return <form className="b2-editor" onSubmit={guardar}><fieldset disabled={ocupado}><label>Objetivo<input required maxLength={100} value={datos.titulo} onChange={e=>cambiar('titulo',e.target.value)}/></label><label>Plan de acción<textarea maxLength={1200} value={datos.descripcion} onChange={e=>cambiar('descripcion',e.target.value)}/></label><label>Fecha objetivo<ClubDate value={datos.fechaLimite} onChange={e=>cambiar('fechaLimite',e.target.value)}/></label><label>Progreso: {datos.progreso}%<input type="range" min="0" max="100" step="5" value={datos.progreso} onChange={e=>cambiar('progreso',Number(e.target.value))}/></label><progress value={datos.progreso} max={100}/><button type="submit" className="btn-primary" disabled={!datos.titulo.trim()}>Guardar objetivo</button><button type="button" onClick={()=>descargarRegistro(datos)}>Descargar copia</button></fieldset><p role="status">{estado}</p></form>;
}
function ArchivoTecnico({categoria,clase,partidos,esClub,perfilKey,sucio,setSucio,ocupado,setOcupado}){
 const [registros,setRegistros]=useState([]),[editor,setEditor]=useState(null),[estado,setEstado]=useState('Consultando archivo…'),[listo,setListo]=useState(false),[carga,setCarga]=useState(0);
 const ref=useRef(false),montado=useRef(true);
 const encuentros=useMemo(()=>clase==='informe'?elegirPartidosInforme(partidos,categoria,esClub):[],[clase,partidos,categoria,esClub]);
 useEffect(()=>{montado.current=true;const controlador=new AbortController();setListo(false);setEstado('Consultando archivo…');solicitar(categoria,clase,{signal:controlador.signal}).then(d=>{if(controlador.signal.aborted)return;setRegistros(d.registros||[]);setListo(true);setEstado('Archivo compartido disponible.');}).catch(e=>{if(!controlador.signal.aborted)setEstado(e.message);});return()=>{montado.current=false;controlador.abort();};},[categoria,clase,perfilKey,carga]);
 const confirmar=()=>!sucio||window.confirm('Hay cambios sin guardar. ¿Descartarlos?');
 const abrir=(id)=>{if(ocupado||!confirmar())return;const r=registros.find(v=>v.id===id);setEditor({id,revision:r?.revision||0,contenido:r?.contenido,version:Date.now()});setSucio(false);};
 const nuevo=()=>{if(registros.length>=MAX_REGISTROS_TECNICOS){setEstado('Archivo completo; conserva o descarga los documentos existentes.');return;}abrir(crypto.randomUUID());};
 async function guardar(contenido){
  if(!editor||ref.current||!listo)throw Error('No hay un documento abierto.');
  const limpio=validarContenidoTecnico(clase,contenido,categoria,editor.id);if(!limpio)throw Error('Revisa los campos del documento.');
  ref.current=true;setOcupado(true);
  try{const d=await solicitar(categoria,clase,{method:'POST',body:JSON.stringify({id:editor.id,revision:editor.revision,contenido:limpio})});if(d.registro?.id!==editor.id)throw Error('Guardado sin confirmar.');
   if(montado.current){setRegistros(prev=>[d.registro,...prev.filter(r=>r.id!==d.registro.id)]);setEditor(prev=>({...prev,revision:d.registro.revision}));setSucio(false);setEstado('Documento guardado y disponible para el cuerpo técnico.');}return d;
  }finally{ref.current=false;if(montado.current)setOcupado(false);}
 }
 const partido=clase==='informe'?encuentros.find(p=>'acta-'+p.id===editor?.id):null;
 const props={key:editor?.id+'|'+editor?.version,registroInicial:editor?.contenido,onGuardar:guardar,onCambio:()=>setSucio(true)};
 return <div className="b2-archivo"><div className="b2-archivo-barra"><strong>{registros.length} documentos guardados</strong><button type="button" disabled={ocupado} onClick={()=>{if(!confirmar())return;setEditor(null);setSucio(false);setCarga(n=>n+1)}}>Actualizar archivo</button></div><p role="status">{estado}</p>{listo&&<>{clase==='informe'?<label>Encuentro oficial<ClubSelect disabled={!encuentros.length} value={editor?.id||''} onChange={e=>e.target.value&&abrir(e.target.value)}><option value="">{encuentros.length?'Selecciona un partido disputado':'Sin actas verificadas'}</option>{encuentros.map(p=><option key={p.id} value={'acta-'+p.id}>{p.fecha} · {p.rival} · {p.golesFavor}-{p.golesContra}{registros.some(r=>r.id==='acta-'+p.id)?' · Guardado':''}</option>)}</ClubSelect></label>:<button type="button" className="btn-primary" disabled={ocupado} onClick={nuevo}>{({sesion:'Crear plan de sesión',objetivo:'Crear objetivo',tactica:'Crear táctica'})[clase]||'Crear documento'}</button>}
 {registros.length>0&&<ul className="b2-lista">{registros.map(r=><li key={r.id}><div><strong>{tituloRegistro(r)}</strong><small>Revisión {r.revision} · {new Date(r.actualizadoEn).toLocaleDateString('es-ES')}</small></div><button type="button" disabled={ocupado||(clase==='informe'&&!encuentros.some(p=>'acta-'+p.id===r.id))} onClick={()=>abrir(r.id)}>Abrir</button><button type="button" onClick={()=>descargarRegistro(r)}>Copia</button></li>)}</ul>}
 {clase==='informe'&&!encuentros.length&&<p>No hay encuentros con acta oficial verificada para esta categoría.</p>}{sucio&&<p className="b2-pendiente">Cambios sin guardar</p>}{editor&&(clase==='tactica'?<LaboratorioTactico {...props} puedeVer/>:clase==='sesion'?<PlanSesionEntrenamiento {...props} puedeEditar categoriasPermitidas={[categoria]}/>:clase==='informe'?partido&&<InformePospartido {...props} partido={partido} puedeVer/>:<ObjetivoEditor {...props}/>)}</>}</div>;
}
export default function EspacioTrabajoTecnico({perfilKey,partidos,esClub,sesiones=[],onActualizarAgenda}){
 const [seccion,setSeccion]=useState(''),[categoria,setCategoria]=useState(''),[sucio,setSucio]=useState(false),[ocupado,setOcupado]=useState(false);
 const [actualizando,setActualizando]=useState(false),[aviso,setAviso]=useState('');
 async function actualizarAgenda(){
   if(actualizando)return;
   setActualizando(true);setAviso('Consultando la agenda…');
   try{
     if(!await onActualizarAgenda({manual:true}))throw Error();
     setAviso('Agenda actualizada. Se mantienen los filtros seleccionados.');
   }catch{setAviso('No se pudo actualizar la agenda. Comprueba tu sesión y la conexión y vuelve a intentarlo.');}
   finally{setActualizando(false);}
 }
 if(!['directiva','dani','sergio'].includes(perfilKey))return null;
 function cambiar(set,v){if(ocupado||(sucio&&!window.confirm('Hay cambios sin guardar. ¿Descartarlos?')))return;setSucio(false);set(v);}
 const ejercicios=buscarEjercicios({categoria}).map(e=>({id:e.id,autorizado:true,general:true,titulo:e.nombre,tipo:e.objetivo,minutos:e.duracion,objetivo:e.objetivo,instrucciones:e.instrucciones,material:''}));
 return <section className="b2-tecnico"><h3>Centro técnico del club</h3><div className="b2-nav">{secciones.map(([id,nombre])=><button type="button" key={id} disabled={ocupado} aria-pressed={seccion===id} onClick={()=>cambiar(setSeccion,seccion===id?'':id)}>{nombre}</button>)}</div>{seccion==='agenda'?<><button type="button" disabled={actualizando||ocupado} onClick={actualizarAgenda}>Actualizar agenda del club</button><p role="status">{aviso}</p><AgendaEntrenador puedeVer categoriasPermitidas={CATEGORIAS_TECNICAS} sesiones={sesiones} onPendiente={setSucio} onOcupado={setOcupado}/></>:seccion&&<>
 {seccion==='sesion'&&<header><h4>Planes de sesión</h4><p>Organiza el entrenamiento por ejercicios y tiempos.</p></header>}
 {seccion==='objetivo'&&<header><h4>Objetivos</h4><p>Define una meta y revisa el progreso del equipo.</p></header>}
 <label>Categoría<ClubSelect value={categoria} onChange={e=>cambiar(setCategoria,e.target.value)}><option value="">Selecciona categoría</option>{CATEGORIAS_TECNICAS.map(c=><option key={c}>{c}</option>)}</ClubSelect></label>{seccion==='biblioteca'?<BibliotecaEjercicios puedeVer categoriasPermitidas={CATEGORIAS_TECNICAS} ejercicios={ejercicios}/>:categoria?<ArchivoTecnico key={perfilKey+'|'+categoria+'|'+seccion} {...{categoria,clase:seccion,partidos,esClub,perfilKey,sucio,setSucio,ocupado,setOcupado}}/>:<p>{seccion==='sesion'?'Elige un equipo para crear o abrir un plan de sesión.':seccion==='objetivo'?'Elige un equipo para consultar o añadir objetivos.':'Selecciona la categoría del documento.'}</p>}</>}</section>;
}
