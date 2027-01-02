import { marcadorEscolarNoPublicado } from '../resultados-internos.js';
import { ESCUDO_CLUB } from '../escudo-club.js';
import React,{useEffect,useRef,useState} from 'react';
import {Home,Bell,Calendar,Trophy,Menu,Shield,Award,Handshake,User,UsersRound,ArrowRight,CheckCircle2,Clock,Navigation,Cake} from 'lucide-react';
import EscudoOficial from './EscudoOficial.jsx';
import {siguienteEncuentro,restanteEncuentro,rachaNormalizada,fechaEncuentro} from '../presentacion-deportiva.js';

const principales=[['inicio','Inicio',Home],['avisos','Noticias',Bell],['partidos','Partidos',Calendar],['liga','Liga',Trophy]];
const secundarios=[['plantilla','Plantilla',Shield],['premios','Premios',Award],['patrocinadores','Patrocinadores',Handshake],['perfil','El club',User],['cumpleanos','Altamira Celebra',Cake]];
export function NavegacionMovilAltamira({tab,onAbrir,oculta=false}){
  const [abierto,setAbierto]=useState(false);
  const nav=useRef(null), mas=useRef(null);
  useEffect(()=>{setAbierto(false);},[tab,oculta]);
  useEffect(()=>{
    if(!abierto)return;
    const fuera=e=>{if(!nav.current?.contains(e.target))setAbierto(false);};
    const tecla=e=>{if(e.key==='Escape'){setAbierto(false);mas.current?.focus();}};
    document.addEventListener('pointerdown',fuera);
    document.addEventListener('keydown',tecla);
    return()=>{document.removeEventListener('pointerdown',fuera);document.removeEventListener('keydown',tecla);};
  },[abierto]);
  const abrir=id=>{setAbierto(false);onAbrir(id);};
  const boton=([id,texto,Icono])=><button type="button" className={'altamira-nav-movil-btn'+(tab===id?' actual':'')} key={id} style={id==='cumpleanos'?{gridColumn:'1 / -1',width:'100%',maxWidth:'none'}:undefined} aria-current={tab===id?'page':undefined} onClick={()=>abrir(id)}><Icono size={21} aria-hidden="true"/><span>{texto}</span></button>;
  if(oculta)return null;
  return <nav className="altamira-nav-movil" aria-label="Navegación móvil" ref={nav}>
    {abierto&&<div className="altamira-nav-movil-extra" id="altamira-nav-extra" aria-label="Más secciones">{secundarios.map(boton)}</div>}
    <div className="altamira-nav-movil-fila">{principales.map(boton)}<button type="button" ref={mas} className={'altamira-nav-movil-btn'+(secundarios.some(([id])=>id===tab)||abierto?' actual':'')} aria-expanded={abierto} aria-controls={abierto?'altamira-nav-extra':undefined} onClick={()=>setAbierto(v=>!v)}><Menu size={21} aria-hidden="true"/><span>Más</span></button></div>
  </nav>;
}

function useReloj(){
  const [ahora,setAhora]=useState(()=>Date.now());
  useEffect(()=>{let id=null;const actualizar=()=>setAhora(Date.now());const detener=()=>{if(id!==null)clearInterval(id);id=null;};const ajustar=()=>{detener();if(document.visibilityState!=='hidden'){actualizar();id=setInterval(actualizar,15000);}};ajustar();document.addEventListener('visibilitychange',ajustar);return()=>{detener();document.removeEventListener('visibilitychange',ajustar);};},[]);
  return ahora;
}
function BloquesCuenta({restante}){
  if(!restante)return null;
  return <div className="altamira-cuenta-atras" aria-label={`Faltan ${restante.dias} días, ${restante.horas} horas y ${restante.minutos} minutos`}>
    {[[restante.dias,'días'],[restante.horas,'horas'],[restante.minutos,'min']].map(([n,l])=><div key={l}><strong>{String(n).padStart(2,'0')}</strong><small>{l}</small></div>)}
  </div>;
}
export function CuentaAtrasEncuentro({instante}){
  const ahora=useReloj();
  const restante=restanteEncuentro(instante,ahora);
  return restante?<div className="altamira-proximo-mini"><strong>Próximo encuentro</strong><BloquesCuenta restante={restante}/></div>:null;
}
export function PortadaDeportivaAltamira({perfil,partidos,esEquipoClub,normalizarCategoria,nombreClub,esGestor=false,esTecnico=false,avisosSinLeer=0,onAbrir,onPartido,bloqueInicio}){
  const ahora=useReloj();
  const categoria=perfil?.categoria;
  const jugador=perfil?.rol==='Jugador'&&!esGestor&&!esTecnico;
  const aceptaCategoria=p=>!jugador||Boolean(categoria)&&normalizarCategoria(p.categoria)===normalizarCategoria(categoria);
  const aceptaPartido=p=>(esEquipoClub(p.local)||esEquipoClub(p.visitante)||!p.local&&!p.visitante&&/^(local|visitante)$/i.test(String(p.condicion||'')))&&aceptaCategoria(p);
  const categorias=[...new Set((Array.isArray(partidos)?partidos:[]).filter(p=>p&&p.categoria&&aceptaPartido(p)).map(p=>normalizarCategoria(p.categoria)))];
  const siguientes=categorias.map(c=>siguienteEncuentro(partidos,ahora,p=>aceptaPartido(p)&&normalizarCategoria(p.categoria)===c)).filter(Boolean).sort((a,b)=>a.orden-b.orden);
  const carteles=siguientes.length?siguientes:[null];
  const ultimo=(Array.isArray(partidos)?partidos:[]).flatMap(p=>{
    if(!p||!aceptaCategoria(p)||!['jugado','jugados','finalizado','disputado'].includes(String(p.estado||'').trim().toLowerCase())||p.estadoFederativoEspecial||/descans|aplazad|suspendid|cancelad|anulad/i.test([p.local,p.visitante,p.rival,p.estadoFederativoOriginal].join(' ')))return [];
    if(!p.local||!p.visitante||Boolean(esEquipoClub(p.local))===Boolean(esEquipoClub(p.visitante)))return [];
    const fecha=fechaEncuentro(p.fecha),marcador=String(p.resultado||'').trim().match(/^(\d+)\s*[-–—]\s*(\d+)$/);
    const formativo=marcadorEscolarNoPublicado(p,p.categoria);
    return fecha&&(marcador||formativo)&&fecha.utc<=ahora?[{p,fecha,marcador:formativo?null:marcador.slice(1)}]:[];
  }).sort((a,b)=>b.fecha.utc-a.fecha.utc)[0]||null;
  const nombre=String(perfil?.nombre||'').trim().split(/\s+/)[0]||'';
  const accesos=esGestor?[['gestion','Gestión del club',UsersRound],['asistencia','Asistencia',CheckCircle2],['calendario','Calendario',Calendar],['avisos','Noticias',Bell]]:esTecnico?[['asistencia','Asistencia',CheckCircle2],['plantilla','Plantilla',UsersRound],['calendario','Calendario',Calendar],['perfil','Mi perfil',User]]:[['perfil','Mi perfil',User],['plantilla','Mi equipo',Shield],['calendario','Calendario',Calendar],['avisos','Noticias',Bell]];
  return <section className="altamira-portada-deportiva" aria-label="Resumen de inicio">
    <div className="altamira-portada-saludo portada-impacto-saludo">
      <div className="portada-impacto-saludo-texto"><p>{esGestor?'Directiva':esTecnico?'Cuerpo técnico':categoria||'Tu espacio deportivo'}</p><h3>{nombre?'Hola, '+nombre:'Bienvenido al club'}</h3><span>Un escudo. Una familia.</span></div>
      <div className="portada-impacto-saludo-emblema"><img className="altamira-escudo-circular" src={ESCUDO_CLUB} alt="" width="96" height="96"/></div>
    </div>
    {carteles.map((siguiente,i)=>{
  const p=siguiente?.partido;
  const visitante=String(p?.condicion||'').toLowerCase()==='visitante';
  const local=p?.local||(visitante?p?.rival:nombreClub), fuera=p?.visitante||(visitante?nombreClub:p?.rival);
  const fecha=siguiente?new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(siguiente.fecha.utc)):'';
    return <article className="altamira-cartel-encuentro" key={p?normalizarCategoria(p.categoria):i}>
      <div className="altamira-cartel-cabecera"><span>Próximo partido{jugador?' de tu categoría':''}</span>{p&&<span className={String(p.categoria||'').includes('♀')?'signo-mujer':String(p.categoria||'').includes('♂')?'signo-hombre':''}>{p.categoria}</span>}</div>
      {!p?<div className="altamira-cartel-vacio"><Calendar size={28} aria-hidden="true"/><p>No hay próximos encuentros con fecha disponible{jugador?' para tu categoría':''}.</p><button type="button" onClick={()=>onAbrir('calendario')}>Consultar calendario <ArrowRight size={17} aria-hidden="true"/></button></div>:<>
        <div className="altamira-cartel-equipos">{[[local,'Local',p.codEquipoLocal],[fuera,'Visitante',p.codEquipoVisitante]].map(([equipo,condicion,codigoEquipo],i)=><React.Fragment key={condicion}>{i===1&&<strong className="altamira-cartel-vs">VS</strong>}<div><EscudoOficial equipo={equipo} codigoEquipo={codigoEquipo} size={72}/><strong>{equipo||'Por confirmar'}</strong><small>{condicion}</small></div></React.Fragment>)}</div>
        <div className="altamira-cartel-fecha"><Calendar size={16} aria-hidden="true"/><span>{fecha}</span><Clock size={16} aria-hidden="true"/><span>{siguiente.instante!==null?p.hora:'Hora por confirmar'}</span></div>
        {p.pabellon&&<p className="altamira-cartel-lugar"><Navigation size={15} aria-hidden="true"/>{p.pabellon}</p>}
        <BloquesCuenta restante={restanteEncuentro(siguiente.instante,ahora)}/>
        <button type="button" onClick={()=>onPartido(p)}>Ver partido <ArrowRight size={17} aria-hidden="true"/></button>
      </>}
    </article>;
    })}
    <div className="portada-impacto-accesos"><button type="button" className="altamira-acceso-celebra" aria-label="Abrir Altamira Celebra" onClick={()=>onAbrir('cumpleanos')}><Cake size={24} aria-hidden="true"/><span>Altamira Celebra</span><ArrowRight size={18} aria-hidden="true"/></button>{(esGestor||esTecnico)&&<div className="altamira-accesos-rapidos">{accesos.map(([id,texto,Icono])=><button type="button" key={id} onClick={()=>onAbrir(id)}><Icono size={21} aria-hidden="true"/><span>{texto}</span>{id==='avisos'&&avisosSinLeer>0&&<small aria-label={avisosSinLeer+' avisos sin leer'}>{avisosSinLeer}</small>}</button>)}</div>}</div>
    {bloqueInicio}
    {ultimo&&<article className="portada-impacto-ultimo">
      <div className="portada-impacto-ultimo-cabecera"><h3>{ultimo.marcador?'Último resultado':'Último partido'}</h3><span>{ultimo.p.categoria}</span></div>
      <div className="portada-impacto-ultimo-equipos">
        <div><EscudoOficial equipo={ultimo.p.local} codigoEquipo={ultimo.p.codEquipoLocal} size={48}/><strong>{ultimo.p.local}</strong></div>
        <div className="portada-impacto-ultimo-resultado"><strong aria-label={ultimo.marcador?'Resultado '+ultimo.marcador.join(' a '):'Resultado no publicado'}>{ultimo.marcador?ultimo.marcador.join(' – '):'—'}</strong><small>{ultimo.marcador?'Final':'Sin marcador FFCV'}</small></div>
        <div><EscudoOficial equipo={ultimo.p.visitante} codigoEquipo={ultimo.p.codEquipoVisitante} size={48}/><strong>{ultimo.p.visitante}</strong></div>
      </div>
      <button type="button" onClick={()=>onPartido(ultimo.p)}>{new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(ultimo.fecha.utc))} · Ver ficha <ArrowRight size={17} aria-hidden="true"/></button>
    </article>}
  </section>;
}
export function RachaVisualAltamira({texto}){
  const valores=rachaNormalizada(texto);
  if(!valores)return texto||'—';
  return <span className="altamira-racha-visual" aria-label={texto}>{valores.map((v,i)=><span key={i} className={'racha-'+v} title={{V:'Victoria',E:'Empate',D:'Derrota','—':'No disponible'}[v]}>{v}</span>)}</span>;
}
