import BibliotecaEjercicios from './BibliotecaEjercicios.jsx';
import { golesParaEstadisticas, partidosParaEstadisticas, ordinalGol, minutosDelJugador } from './estadisticas-ffcv.js';
import { conservarArbitrosActa, datosParticipacionActa, conservarIncidenciasActa, conservarTarjetasActa, reutilizarJornadaFfcv, planActaFfcv, actaConDatosBasicosFfcv, describirPendientesActaFfcv, golesCoincidenMarcadorFfcv } from './actas-ffcv.js';
import { esGestionCompartida } from '../server/gestion-compartida.js';
import { jugadoresCertificables, seleccionarJugadorCertificado } from './certificados-jugador.js';
import { descargarExcelResumen } from './exportar-resumen-excel.js';
import { LIMITES_FIRESTORE, calcularConsumoFirestore } from './consumo-firebase.js';
import { estadosEventoDisponibles } from '../server/eventos-deportivos.js';
import { SISTEMAS_PIZARRA, crearPizarra, moverFicha, registrarCambioPizarra, deshacerPizarra, rehacerPizarra } from './pizarra-tactica.js';
import { convocatoriaCompatible } from '../server/convocatorias.js';
import { fechaPremiosISO, hoyPremios } from './premios-colectivos.js';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

function SelectorNacimientoAltamira({value,onChange,id='fecha-nacimiento-registro'}) {
  const [partes,setPartes]=React.useState(()=>value?value.split('-'):['','','']);
  const hoy=new Date();
  const [a,m,d]=partes;
  const dias=a&&m?new Date(Number(a),Number(m),0).getDate():31;
  React.useEffect(()=>{if(value)setPartes(value.split('-'));},[value]);
  const cambiar=(i,v)=>{
    const p=[...partes];p[i]=v;
    if(p[0]&&p[1]&&Number(p[2])>new Date(Number(p[0]),Number(p[1]),0).getDate())p[2]='';
    setPartes(p);
    const fecha=p.every(Boolean)?p.join('-'):'';
    const limite=[hoy.getFullYear(),String(hoy.getMonth()+1).padStart(2,'0'),String(hoy.getDate()).padStart(2,'0')].join('-');
    onChange(fecha&&fecha<=limite?fecha:'');
  };
  const estilo={width:'100%',minWidth:0,boxSizing:'border-box',background:'#102744',color:'#fff',border:'1px solid #CAAA35',borderRadius:10,padding:'12px 4px',fontSize:16,colorScheme:'dark'};
  const pad=n=>String(n).padStart(2,'0');
  return <div id={id} role="group" aria-label="Fecha de nacimiento" style={{display:'grid',gap:10}}>
    <div style={{display:'grid',gridTemplateColumns:'0.8fr 1.4fr 1fr',gap:6}}>
      <label style={{color:'#f4d36a'}}>Día<select required autoComplete="bday-day" style={estilo} value={d} onChange={e=>cambiar(2,e.target.value)}><option value="">Día</option>{Array.from({length:dias},(_,i)=><option key={i} value={pad(i+1)}>{i+1}</option>)}</select></label>
      <label style={{color:'#f4d36a'}}>Mes<select required autoComplete="bday-month" style={estilo} value={m} onChange={e=>cambiar(1,e.target.value)}><option value="">Mes</option>{['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].map((nombre,i)=><option key={i} value={pad(i+1)}>{nombre}</option>)}</select></label>
      <label style={{color:'#f4d36a'}}>Año<select required autoComplete="bday-year" style={estilo} value={a} onChange={e=>cambiar(0,e.target.value)}><option value="">Año</option>{Array.from({length:121},(_,i)=>hoy.getFullYear()-i).map(n=><option key={n} value={String(n)}>{n}</option>)}</select></label>
    </div>
    <div aria-live="polite" style={{border:'1px solid #CAAA35',borderRadius:10,padding:10,textAlign:'center',color:'#f4d36a'}}>{value?value.split('-').reverse().join('/'):a&&m&&d?'Fecha no válida o futura':'DD/MM/AAAA'}</div>
  </div>;
}

function RelacionFamiliarAltamira({value,onChange,options,required=false,etiqueta='Relación familiar',placeholder='Seleccionar'}) {
 const [abierto,setAbierto]=React.useState(false);
 return <div style={{display:'grid',gap:6,minWidth:0}}>
 <button type="button" aria-expanded={abierto} aria-label={etiqueta} onClick={()=>setAbierto(v=>!v)} style={{background:'#102744',color:'#fff',border:'1px solid #CAAA35',borderRadius:12,padding:14,textAlign:'left',fontSize:16,width:'100%'}}>{options[value]||placeholder} <span style={{float:'right',color:'#f4d36a'}}>⌄</span></button>
 {abierto&&<div role="group" aria-label={etiqueta} style={{display:'grid',gap:4,border:'1px solid #CAAA35',borderRadius:12,padding:6,background:'#102744'}}>{Object.entries(options).map(([v,n])=><button key={v} type="button" aria-pressed={value===v} onClick={()=>{onChange(v);setAbierto(false);}} style={{padding:12,border:'1px solid #CAAA35',borderRadius:8,textAlign:'left',background:value===v?'#CAAA35':'#102744',color:value===v?'#102744':'#fff'}}>{n}</button>)}</div>}
 {required&&!value&&<small style={{color:'#f4d36a'}}>Selecciona una relación.</small>}
 </div>;
}

const PremiosPanelComplementario = React.lazy(() => import('./PremiosPanelComplementario.jsx'));
const PremiosHallOfFame = React.lazy(() => import('./PremiosHallOfFame.jsx'));
const PremiosColectivos = React.lazy(() => import('./PremiosColectivos.jsx'));
const RetosTecnicos = React.lazy(() => import('./RetosTecnicos.jsx'));
const RecordsAltamira = React.lazy(() => import('./RecordsAltamira.jsx'));
const VidaAltamira = React.lazy(() => import('./VidaAltamira.jsx'));
const PalmaresAltamira = React.lazy(() => import('./PalmaresAltamira.jsx'));
const InscripcionesPublicas = React.lazy(() => import('./InscripcionesPublicas.jsx'));
const PantallaDetallePartidoSeleccionado = React.lazy(() => import('./PantallaDetallePartidoSeleccionado.jsx'));
import { db, auth } from './firebase';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
  reload,
  updatePassword
} from 'firebase/auth';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDocs,
  getDocsFromServer,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  Calendar,
  Menu,
  Bell,
  Shield,
  Trash2,
  Trophy,
  Handshake,
  Lock,
  Unlock,
  User,
  Award,
  ArrowRight,
  Camera,
  KeyRound,
  Navigation,
  LogOut,
  UserPlus,
  Phone,
  RefreshCw,
  ExternalLink,
  Pencil,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Info
} from 'lucide-react';


function inicioTemporadaInforme(fecha) {
  const m=/^(\d{4})-(0[1-9]|1[0-2])-\d{2}$/.exec(fecha);
  return m?Number(m[1])-(Number(m[2])<7?1:0):null;
}

const ESTILO_BOTON_EXPORTACION = Object.freeze({minHeight:44,flex:'1 1 180px',whiteSpace:'normal',overflowWrap:'anywhere',background:'#102b55',color:'#fff',border:'1px solid #CAAA35',borderRadius:10,padding:'10px 12px'});

function ClubDate({value='',onChange,required,style,className,min,max,disabled,readOnly,...props}) {
 const [open,setOpen]=useState(false);
 const [month,setMonth]=useState(()=>new Date());
 const [draft,setDraft]=useState('');
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const permitida=date=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&(!min||date>=min)&&(!max||date<=max);
 const start=()=>{if(disabled||readOnly)return;setDraft(value);const fecha=value?new Date(value+'T12:00:00'):new Date();setMonth(Number.isNaN(fecha.getTime())?new Date():fecha);setOpen(true)};
 const first=new Date(month.getFullYear(),month.getMonth(),1);
 const offset=(first.getDay()+6)%7;
 const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const btn={background:'#102b4e',color:'#f4d36a',border:'1px solid #CAAA35',borderRadius:8,padding:8,cursor:'pointer'};
 return <div style={{position:'relative',width:'100%'}}>
 <input {...props} className={className} type="text" inputMode="none" disabled={disabled} readOnly={readOnly} required={required} value={value} onChange={onChange} onClick={start} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();start()}}} placeholder="AAAA-MM-DD" style={{...style,width:'100%',boxSizing:'border-box',background:'#102b4e',color:'#fff',WebkitTextFillColor:'#fff',border:'1px solid #CAAA35'}}/>
 {open&&<div role="dialog" aria-modal="true" aria-label="Seleccionar fecha" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}} style={{position:'fixed',inset:0,zIndex:99999,background:'#0009',display:'flex',alignItems:'center',justifyContent:'center',padding:12}} onClick={()=>setOpen(false)}>
 <div onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:360,maxHeight:'90vh',overflow:'auto',background:'linear-gradient(145deg,#173b65,#091b36)',border:'2px solid #CAAA35',borderRadius:16,padding:16,color:'#fff',boxSizing:'border-box'}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:6}}>
 <button type="button" style={btn} aria-label="Mes anterior" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}>‹</button>
 <strong style={{color:'#f4d36a',textTransform:'capitalize'}}>{month.toLocaleDateString('es-ES',{month:'long',year:'numeric'})}</strong>
 <button type="button" style={btn} aria-label="Mes siguiente" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}>›</button></div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:4,margin:'12px 0'}}>
 {['L','M','X','J','V','S','D'].map(d=><span key={d} style={{textAlign:'center',color:'#f4d36a'}}>{d}</span>)}
 {Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}
 {Array.from({length:days},(_,i)=>{const date=iso(new Date(month.getFullYear(),month.getMonth(),i+1));return <button key={date} type="button" disabled={!permitida(date)} aria-pressed={draft===date} onClick={()=>setDraft(date)} style={{...btn,padding:'9px 0',opacity:permitida(date)?1:0.35,color:draft===date?'#102b4e':'#fff',background:draft===date?'#CAAA35':'#102b4e',border:'1px solid '+(draft===date?'#CAAA35':'#355274')}}>{i+1}</button>})}</div>
 <div style={{display:'flex',justifyContent:'space-between',gap:8}}><button type="button" style={btn} onClick={()=>setOpen(false)}>Cancelar</button>{!required&&<button type="button" style={btn} onClick={()=>{onChange?.({target:{value:''}});setOpen(false)}}>Borrar</button>}<button type="button" disabled={!permitida(draft)} style={{...btn,background:'#CAAA35',color:'#102b4e'}} onClick={()=>{onChange?.({target:{value:draft}});setOpen(false)}}>Aceptar</button></div></div></div>}
 </div>
}

function CampoDirectivaFecha({type,...props}) { return type==='date'? <ClubDate {...props}/>: <input type={type} {...props}/>; }

function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  const { style, ...inputProps } = props;
  return (
    <div className="altamira-password-field" style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
      <input
        {...inputProps}
        type={visible ? 'text' : 'password'}
        style={{ ...style, paddingRight: '46px', boxSizing: 'border-box', width: '100%', margin: 0 }}
      />
      <button
        type="button"
        className="altamira-password-eye"
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        onClick={() => setVisible(value => !value)}
        style={{
          position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)',
          border: '1px solid #CAAA35', background: '#102b4e', color: '#f4d36a', opacity: 1,
          width: 36, height: 36, borderRadius: 9, padding: 0, margin: 0, boxSizing: 'border-box',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', zIndex: 2
        }}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
}


function ClubSelect({ children, value, onChange, required = false, className = '', style = {}, placeholder = 'Selecciona…', ...props }) {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef(null);
  const botonRef = useRef(null);
  const opciones = React.Children.toArray(children)
    .filter((child) => React.isValidElement(child) && child.type === 'option')
    .map((child) => ({ value: String(child.props.value ?? child.props.children ?? ''), label: child.props.children, disabled: Boolean(child.props.disabled) }));
  const seleccionada = opciones.find((opcion) => opcion.value === String(value ?? ''));
  useEffect(() => {
    if (!abierto) return undefined;
    const cerrarFuera = (event) => {
      if (contenedorRef.current && !contenedorRef.current.contains(event.target)) setAbierto(false);
    };
    const cerrarEscape = (event) => {
      if (event.key === 'Escape') { setAbierto(false); botonRef.current?.focus(); }
    };
    document.addEventListener('pointerdown', cerrarFuera);
    document.addEventListener('keydown', cerrarEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      document.removeEventListener('keydown', cerrarEscape);
    };
  }, [abierto]);
  const elegir = (nuevoValor) => {
    if (props.disabled || opciones.find(o => o.value === nuevoValor)?.disabled) return;
    onChange?.({ target: { value: nuevoValor } });
    setAbierto(false);
    botonRef.current?.focus();
  };
  return (
    <div ref={contenedorRef} className={`club-select ${className}`} style={style}>
      <select
        {...props}
        className="club-select-native"
        value={value ?? ''}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {}}
        onInvalid={(event) => { event.preventDefault(); setAbierto(true); botonRef.current?.focus(); }}
      >
        {children}
      </select>
      <button
        ref={botonRef}
        type="button"
        className="club-select-trigger"
        role="combobox"
        disabled={Boolean(props.disabled)}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={props['aria-label'] || props['ariaLabel']}
        aria-controls={props.id ? `${props.id}-opciones` : undefined}
        onClick={() => setAbierto((actual) => !actual)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setAbierto(true);
          }
        }}
      >
        <span className={seleccionada ? '' : 'club-select-placeholder'}>{typeof seleccionada?.label === "string" ? <TextoConSignoGenero texto={seleccionada.label}/> : seleccionada?.label || placeholder}</span>
        <span className="club-select-chevron" aria-hidden="true">⌄</span>
      </button>
      {abierto && !props.disabled && (
        <div id={props.id ? `${props.id}-opciones` : undefined} className="club-select-menu" role="listbox" aria-label={props['aria-label'] || 'Opciones'}>
          {opciones.map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              role="option"
              aria-selected={String(value ?? '') === opcion.value}
              disabled={opcion.disabled}
              className={`club-select-option ${String(value ?? '') === opcion.value ? 'is-selected' : ''}`}
              onClick={() => elegir(opcion.value)}
            >
              {typeof opcion.label === "string" ? <TextoConSignoGenero texto={opcion.label}/> : opcion.label}
              {String(value ?? '') === opcion.value && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


const CATALOGO_MEDALLAS = [
  {
    "id": "goleador",
    "nombre": "Goleador/a",
    "icono": "⚽",
    "familia": "Rendimiento"
  },
  {
    "id": "muro-defensivo",
    "nombre": "Muro defensivo",
    "icono": "🛡️",
    "familia": "Rendimiento"
  },
  {
    "id": "guante-oro",
    "nombre": "Guante de oro",
    "icono": "🧤",
    "familia": "Porteros"
  },
  {
    "id": "mvp",
    "nombre": "MVP del encuentro",
    "icono": "🏆",
    "familia": "Rendimiento"
  },
  {
    "id": "nunca-se-rinde",
    "nombre": "Nunca se rinde",
    "icono": "💪",
    "familia": "Esfuerzo"
  },
  {
    "id": "superacion",
    "nombre": "Superación personal",
    "icono": "🌟",
    "familia": "Esfuerzo"
  },
  {
    "id": "progreso-mes",
    "nombre": "Progreso del mes",
    "icono": "📈",
    "familia": "Esfuerzo"
  },
  {
    "id": "entrenamiento-ejemplar",
    "nombre": "Entrenamiento ejemplar",
    "icono": "🎯",
    "familia": "Esfuerzo"
  },
  {
    "id": "mejor-companero",
    "nombre": "Mejor compañero/a",
    "icono": "🤝",
    "familia": "Valores"
  },
  {
    "id": "espiritu-equipo",
    "nombre": "Espíritu de equipo",
    "icono": "💙",
    "familia": "Valores"
  },
  {
    "id": "juego-limpio",
    "nombre": "Juego limpio",
    "icono": "🫶",
    "familia": "Valores"
  },
  {
    "id": "respeto",
    "nombre": "Respeto y deportividad",
    "icono": "🏅",
    "familia": "Valores"
  },
  {
    "id": "siempre-presente",
    "nombre": "Siempre presente",
    "icono": "📅",
    "familia": "Compromiso"
  },
  {
    "id": "puntualidad",
    "nombre": "Puntualidad",
    "icono": "⏱️",
    "familia": "Compromiso"
  },
  {
    "id": "constancia",
    "nombre": "Constancia",
    "icono": "🥇",
    "familia": "Compromiso"
  },
  {
    "id": "compromiso",
    "nombre": "Compromiso con el equipo",
    "icono": "⭐",
    "familia": "Compromiso"
  },
  {
    "id": "primer-gol",
    "nombre": "Primer gol",
    "icono": "⚽",
    "familia": "Goleadores"
  },
  {
    "id": "goleador-5",
    "nombre": "Goleador/a · 5 goles",
    "icono": "🥉",
    "familia": "Goleadores"
  },
  {
    "id": "goleador-10",
    "nombre": "Goleador/a · 10 goles",
    "icono": "🥈",
    "familia": "Goleadores"
  },
  {
    "id": "goleador-15",
    "nombre": "Goleador/a · 15 goles",
    "icono": "🥇",
    "familia": "Goleadores"
  },
  {
    "id": "goleador-20",
    "nombre": "Goleador/a · 20 goles",
    "icono": "🏆",
    "familia": "Goleadores"
  },
  {
    "id": "debut",
    "nombre": "Debut con el equipo",
    "icono": "🎉",
    "familia": "Hitos"
  },
  {
    "id": "primer-partido",
    "nombre": "Primer partido",
    "icono": "🏟️",
    "familia": "Hitos"
  },
  {
    "id": "sangre-azul",
    "nombre": "Sangre azul",
    "icono": "💙",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "hermandad-altamira",
    "nombre": "Hermandad",
    "icono": "🤝",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "corazon-indomable",
    "nombre": "Corazón indomable",
    "icono": "🦁",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "ejemplo-altamira",
    "nombre": "Ejemplo Altamira",
    "icono": "🌟",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "defensor-escudo",
    "nombre": "Defensor del escudo",
    "icono": "🛡️",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "altamira-para-siempre",
    "nombre": "Altamira para siempre",
    "icono": "💛",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "jugador-semana",
    "nombre": "Jugador/a de la semana",
    "icono": "⭐",
    "familia": "Especial",
    "modalidad": "entrenador"
  },
  {
    "id": "jugador-mes",
    "nombre": "Jugador/a del mes",
    "icono": "🌟",
    "familia": "Especial",
    "modalidad": "entrenador"
  },
  {
    "id": "trofeo-vestuario-semanal",
    "nombre": "Trofeo itinerante del vestuario",
    "icono": "🏆",
    "familia": "Especial",
    "modalidad": "entrenador"
  },
  {
    "id": "mvp-jornada",
    "nombre": "MVP de la jornada",
    "icono": "🏆",
    "familia": "Especial",
    "modalidad": "entrenador"
  },
  {
    "id": "esfuerzo-jornada",
    "nombre": "Esfuerzo de la jornada",
    "icono": "💪",
    "familia": "Especial",
    "modalidad": "entrenador"
  },
  {
    "id": "companero-jornada",
    "nombre": "Compañerismo de la jornada",
    "icono": "🤝",
    "familia": "Especial",
    "modalidad": "entrenador"
  },
  {
    "id": "legendario-tres-hattricks",
    "nombre": "Tres hat-tricks",
    "icono": "⚽",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "legendario-debut-gol",
    "nombre": "Gol en el debut",
    "icono": "🌟",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "legendario-cinco-temporadas",
    "nombre": "Cinco temporadas",
    "icono": "🎖️",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "sorpresa-relampago",
    "nombre": "Gol relámpago",
    "icono": "⚡",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "sorpresa-decisivo",
    "nombre": "Gol decisivo final",
    "icono": "🎯",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "sorpresa-union",
    "nombre": "Unión del equipo",
    "icono": "🤝",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "sorpresa-recuperacion",
    "nombre": "Superación deportiva",
    "icono": "🔥",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "sorpresa-precision",
    "nombre": "Precisión técnica",
    "icono": "🎯",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "adn-altamira",
    "nombre": "ADN Altamira",
    "icono": "🛡️",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "leyenda-familia-altamira",
    "nombre": "Leyenda de la Familia Altamira",
    "icono": "👑",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "leyenda-altamira",
    "nombre": "Leyenda Altamira",
    "icono": "👑",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "orgullo-club",
    "nombre": "Orgullo del club",
    "icono": "💛",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "premio-entrenador",
    "nombre": "Premio del entrenador",
    "icono": "🏆",
    "familia": "Especial"
  },
  {
    "id": "reconocimiento-directiva",
    "nombre": "Reconocimiento de Directiva",
    "icono": "🥇",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "progreso-temporada",
    "nombre": "Progreso de la temporada",
    "icono": "📈",
    "familia": "Esfuerzo",
    "modalidad": "entrenador"
  },
  {
    "id": "jugador-regular",
    "nombre": "Jugador/a más regular",
    "icono": "🎖️",
    "familia": "Rendimiento",
    "modalidad": "entrenador"
  },
  {
    "id": "parada-decisiva",
    "nombre": "Parada decisiva",
    "icono": "🧤",
    "familia": "Porteros",
    "modalidad": "entrenador"
  },
  {
    "id": "porteria-cero",
    "nombre": "Portería a cero",
    "icono": "🧱",
    "familia": "Porteros",
    "modalidad": "entrenador"
  },
  {
    "id": "hat-trick",
    "nombre": "Hat-trick · 3 goles en un partido",
    "icono": "⚽",
    "familia": "Goleadores",
    "modalidad": "entrenador"
  },
  {
    "id": "compromiso-colectivo",
    "nombre": "Compromiso con el grupo",
    "icono": "🤝",
    "familia": "Valores",
    "modalidad": "directiva"
  },
  {
    "id": "espiritu-altamira",
    "nombre": "Espíritu Altamira",
    "icono": "💛",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "estrella-emergente",
    "nombre": "Estrella emergente",
    "icono": "🌟",
    "familia": "Esfuerzo",
    "modalidad": "entrenador"
  },
  {
    "id": "liderazgo-positivo",
    "nombre": "Liderazgo positivo",
    "icono": "🧭",
    "familia": "Valores",
    "modalidad": "entrenador"
  },
  {
    "id": "reflejos-acero",
    "nombre": "Reflejos de acero",
    "icono": "🧤",
    "familia": "Porteros",
    "modalidad": "entrenador"
  },
  {
    "id": "muro-altamira",
    "nombre": "Muro Altamira",
    "icono": "🧱",
    "familia": "Porteros",
    "modalidad": "entrenador"
  },
  {
    "id": "guardian-equipo",
    "nombre": "Guardián/a del equipo",
    "icono": "🛡️",
    "familia": "Porteros",
    "modalidad": "entrenador"
  },
  {
    "id": "equipo-unido",
    "nombre": "Equipo unido",
    "icono": "🤝",
    "familia": "Valores",
    "modalidad": "entrenador"
  },
  {
    "id": "ejemplo-deportivo",
    "nombre": "Ejemplo deportivo",
    "icono": "🏅",
    "familia": "Valores",
    "modalidad": "entrenador"
  },
  {
    "id": "orgullo-equipo",
    "nombre": "Orgullo de equipo",
    "icono": "💙",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "partidos-10",
    "nombre": "10 partidos disputados · Bronce",
    "icono": "🥉",
    "familia": "Hitos",
    "modalidad": "entrenador"
  },
  {
    "id": "partidos-25",
    "nombre": "25 partidos disputados · Plata",
    "icono": "🥈",
    "familia": "Hitos",
    "modalidad": "entrenador"
  },
  {
    "id": "partidos-50",
    "nombre": "50 partidos disputados · Oro",
    "icono": "🥇",
    "familia": "Hitos",
    "modalidad": "entrenador"
  },
  {
    "id": "partidos-100",
    "nombre": "100 partidos disputados · Platino",
    "icono": "💎",
    "familia": "Hitos",
    "modalidad": "entrenador"
  },
  {
    "id": "temporada-completada",
    "nombre": "Temporada completada",
    "icono": "🏁",
    "familia": "Hitos",
    "modalidad": "entrenador"
  },
  {
    "id": "tres-temporadas",
    "nombre": "Tres temporadas en el club",
    "icono": "🎖️",
    "familia": "Hitos",
    "modalidad": "entrenador"
  },
  {
    "id": "embajador-altamira",
    "nombre": "Embajador/a Altamira",
    "icono": "👑",
    "familia": "Especial",
    "modalidad": "directiva"
  },
  {
    "id": "mejor-jugador-temporada",
    "nombre": "Jugador/a de la temporada",
    "icono": "🏆",
    "familia": "Distinciones de temporada",
    "modalidad": "entrenador"
  },
  {
    "id": "mejor-portero-temporada",
    "nombre": "Portero/a de la temporada",
    "icono": "🧤",
    "familia": "Distinciones de temporada",
    "modalidad": "entrenador"
  },
  {
    "id": "revelacion-temporada",
    "nombre": "Revelación de la temporada",
    "icono": "🌟",
    "familia": "Distinciones de temporada",
    "modalidad": "entrenador"
  },
];
const NOMBRE_CLUB_APP = 'C.D. Rafael Altamira Picanya';
const esNombreEquipoAltamira = nombre => /\brafael\s+altamira\b/i.test(String(nombre || ''));
const NOMBRE_CREADOR_APP = '@dagakol';
const PIN_INICIAL_OBLIGATORIO = '1234';
const PIN_DIRECTIVA_INICIAL = '1980';
const MAX_PERFILES_ESPECIALES_DIRECTIVA = 5;
const TTL_SINCRONIZACION_MS = 6 * 60 * 60 * 1000;
const CLAVE_PARTIDOS_LOCAL = 'cdra_partidos_local_ffcv_v7';

const URL_PARTIDO_J1_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577306#alineaciones';
const URL_PARTIDO_J3_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577319#alineaciones';
const URL_PARTIDO_J4_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577326#alineaciones';

const COORDENADAS_PABELLONES_FFCV = {
  // Alias habituales escritos manualmente en eventos y torneos.
  'polideportivo picanya pista cubierta': '39.445978,-0.442227',
  'polideportivo de picanya pista cubierta': '39.445978,-0.442227',
  'polideportivo picanya pista techada': '39.445978,-0.442227',
  'pabellon municipal de picanya': '39.445978,-0.442227',
  'pabellón municipal de picanya': '39.445978,-0.442227',
  'pabellon municipal picanya': '39.445978,-0.442227',
  'pabellón municipal picanya': '39.445978,-0.442227',
  'pista secundaria': 'Carrer la Senyera, 35, 46210 Picanya, Valencia',
  'polideportivo picanya pista secundaria': 'Carrer la Senyera, 35, 46210 Picanya, Valencia',
  'pista secundaria picanya': 'Carrer la Senyera, 35, 46210 Picanya, Valencia',
  'colegio baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'ceip baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'colegio el baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'polideportivo de picanya pista techada': '39.445978,-0.442227',
  'polideportivo municipal de picanya': '39.445978,-0.442227',
  'colegio publico juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'colegio público juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'c.d. juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'colegio salesianos san antonio abad pista 2':
    'Av. Primado Reig, 2, La Zaidía, 46009 Valencia',
  'colegio nino jesus': '39.489409,-0.402326',
  'colegio niño jesús': '39.489409,-0.402326',
  'colegio c.e. la anunciacion': 'C. Conserva, 2, Camins al Grau, 46022 Valencia',
  'colegio edelweiss school': 'Carrer del pino, 19',
  'polideportivo parque de benicalap': '39.497068,-0.394920',
  'colegio san pedro pascual pista a': '39.472973,-0.392494',
  'colegio agustinos pista 2': 'C/ d\'Albacete, 5, Extramurs, 46007 Valencia',
  'colegio inmaculado corazon de maria a': 'Carrer de González Martí, 4, Extramurs, 46008 València',
  'colegio inmaculado corazón de maría a': 'Carrer de González Martí, 4, Extramurs, 46008 València',
  'colegio sagrada familia': '39.488135,-0.402537',
  'pabellon el vedat': 'Pabellón El Vedat, Torrent, Valencia',
  'pabellón el vedat': 'Pabellón El Vedat, Torrent, Valencia',
  'pabellon deportivo san jose de calasanz': '39.476037,-0.363838',
  'pabellón deportivo san jose de calasanz': '39.476037,-0.363838',
  'pabellon deportivo anabel medina torrent': '39.431637,-0.485786',
  'pabellón deportivo anabel medina torrent': '39.431637,-0.485786',
  "palau d'esport de alzira": 'Carrer Pere Morell, 46600 Alzira, Valencia',
  'pabellon mpal. fuente la higuera': 'Carrer Barranc, 12, Font de la Figuera',
  'pabellón mpal. fuente la higuera': 'Carrer Barranc, 12, Font de la Figuera',
  'pavello municipal': 'Carrer Barranc, 12, Font de la Figuera',
  'pista colegio publico juan comenius pabellon': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'comenius centre educatiu': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'ceip el baladre pista 1': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'colegio publico baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'colegio público baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'polideportivo mpal. de picassent pista futbol sala': 'Av. Blasco Ibáñez, 4, 46220 Picassent, Valencia',
  "pabellon deportivo d'esports-carcaixent": '39.119187,-0.453044',
  "pabellón deportivo d'esports-carcaixent": '39.119187,-0.453044',
  'pabellon polideportivo carcaixent': '39.119187,-0.453044',
  'pabellón polideportivo carcaixent': '39.119187,-0.453044',
  'pabellon deportivo mpal. bovalar (pista azul)': 'Jaume I, 21-17, Alaquàs',
  'pabellón deportivo mpal. bovalar (pista azul)': 'Jaume I, 21-17, Alaquàs',
  'pabellon deportivo mpal. de sueca': 'Pabellón Deportivo Municipal de Sueca, Sueca, Valencia',
  'pabellón deportivo mpal. de sueca': 'Pabellón Deportivo Municipal de Sueca, Sueca, Valencia',
  'pabellon mpal. de massanassa': 'Carrer del Poliesportiu, 0, 46470 Massanassa, València',
  'pabellón mpal. de massanassa': 'Carrer del Poliesportiu, 0, 46470 Massanassa, València',
  'pabellon mpal. de corbera': 'Carrer de Mestral, 4, 46612 Corbera, València',
  'pabellón mpal. de corbera': 'Carrer de Mestral, 4, 46612 Corbera, València',
  'ceip jose soto mico': '39.449781,-0.389779',
  'ceip josé soto micó': '39.449781,-0.389779',
  'pavello covert 9 de octubre algemesi': 'Carrer de Joan Fuster, 5, 46680 Algemesí, València',
  'pavelló covert 9 de octubre algemesí': 'Carrer de Joan Fuster, 5, 46680 Algemesí, València',
  'pabellon deportivo mpal. la rutga': 'Cerca de Camí de la Rotglà, 14, 46692 Montesa, València',
  'pabellón deportivo mpal. la rutga': 'Cerca de Camí de la Rotglà, 14, 46692 Montesa, València',
  'pabellon mpal. vicent marti "galan" picanya': '39.445961,-0.442199',
  'pabellón mpal. vicent martí "galán" picanya': '39.445961,-0.442199',
  'pabellon mpal. vicent marti galan picanya': '39.445961,-0.442199',
  'pabellón mpal. vicent martí galán picanya': '39.445961,-0.442199',
  'colegio maristas cullera': 'Av. del Port, 21, 46400 Cullera, Valencia',
  'pabellon mpal. alfafar suma': 'Av. Orba, 46910 Alfafar, Valencia',
  'pabellón mpal. alfafar suma': 'Av. Orba, 46910 Alfafar, Valencia',
  'pabellon deportivo la solana': 'C. San Felipe, 1, 46850 L\'Olleria, Valencia',
  'pabellón deportivo la solana': 'C. San Felipe, 1, 46850 L\'Olleria, Valencia',
  'pabellon constitucion': 'Carrer Xiquet de Quart, 6, 46930 Quart de Poblet, València',
  'pabellón constitución': 'Carrer Xiquet de Quart, 6, 46930 Quart de Poblet, València'
};

function limpiarNombreInstalacion(raw) {
  let texto = String(raw || '').trim();
  if (!texto) return '';
  texto = texto.replace(/^por confirmar\s*\([^)]*\)\s*/i, '').trim();
  texto = texto.replace(/·\s*jornada\s*\d+.*$/i, '').trim();
  texto = texto.replace(/^\(?\s*ffcv\s*·\s*jornada\s*\d+\s*\)?$/i, '').trim();
  if (/^por confirmar$/i.test(texto)) return '';
  return texto;
}

function construirUrlGoogleMapsPartido(pabellonRaw, urlMapaRaw = '') {
  const urlDirecta = String(urlMapaRaw || '').trim();
  if (/^https?:\/\//i.test(urlDirecta)) {
    return urlDirecta;
  }

  const nombreInstalacion = limpiarNombreInstalacion(pabellonRaw);
  if (!nombreInstalacion) return '';

  const clave = nombreInstalacion
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [patron, destino] of Object.entries(COORDENADAS_PABELLONES_FFCV)) {
    const patronNorm = patron
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (clave === patronNorm || clave.includes(patronNorm) || patronNorm.includes(clave)) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}`;
    }
  }

  // Para cualquier instalación o dirección nueva, enviar el texto completo a Google Maps.
  // Google Maps resuelve el lugar y sus coordenadas al abrir el enlace.
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nombreInstalacion)}`;
}

const UBICACIONES_POR_CATEGORIA_Y_FECHA_FFCV = {
  'Alevín ♂|07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Salesianos San Antonio Abad Pista 2')
  },
  'Alevín ♂|12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|19/12/2026': {
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Publico Juan Comenius')
  },
  'Alevín ♂|08/01/2027': {
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Niño Jesús')
  },
  'Alevín ♂|16/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|23/01/2027': {
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMapsPartido('Colegio C.E. La Anunciacion')
  },
  'Alevín ♂|30/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|06/02/2027': {
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Edelweiss School')
  },
  'Alevín ♂|13/02/2027': {
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo deportivo Parque de Benicalap')
  },
  'Alevín ♂|26/02/2027': {
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio San Pedro Pascual Pista A')
  },
  'Alevín ♂|06/03/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|12/03/2027': {
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Agustinos Pista 2')
  },
  'Alevín ♂|10/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|17/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|24/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A')
  },
  'Alevín ♂|08/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|14/05/2027': {
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Sagrada Familia')
  },
  'Alevín ♂|22/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|18/09/2026': {
    pabellon: 'Pabellón Deportivo San Jose de Calasanz',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo San Jose de Calasanz')
  },
  'Juvenil ♂|26/09/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|04/10/2026': {
    pabellon: 'Pabellón Deportivo Anabel Medina Torrent',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Anabel Medina Torrent')
  },
  'Juvenil ♂|17/10/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|24/10/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|15/11/2026': {
    pabellon: "Palau D'Esport de Alzira",
    urlMapa: construirUrlGoogleMapsPartido("Palau D'Esport de Alzira")
  },
  'Juvenil ♂|07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|14/11/2026': {
    pabellon: 'Pabellón Mpal. Fuente la Higuera',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Fuente la Higuera')
  },
  'Juvenil ♂|21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|28/11/2026': {
    pabellon: 'Pista Colegio Publico Juan Comenius Pabellon',
    urlMapa: construirUrlGoogleMapsPartido('Pista Colegio Publico Juan Comenius Pabellon')
  },
  'Juvenil ♂|12/12/2026': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|19/12/2026': {
    pabellon: 'Polideportivo Mpal. de Picassent Pista Futbol Sala',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo Mpal. de Picassent Pista Futbol Sala')
  },
  'Juvenil ♂|09/01/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|17/01/2027': {
    pabellon: "Pabellón Deportivo D'esports-Carcaixent",
    urlMapa: construirUrlGoogleMapsPartido("Pabellón Deportivo D'esports-Carcaixent")
  },
  'Juvenil ♂|23/01/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|30/01/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|06/02/2027': {
    pabellon: 'Pabellón Deportivo Mpal. Bovalar (pista azul)',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Mpal. Bovalar (pista azul)')
  },
  'Juvenil ♂|13/02/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|20/02/2027': {
    pabellon: 'Pabellón Deportivo Mpal. de Sueca',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Mpal. de Sueca')
  },
  'Juvenil ♂|28/02/2027': {
    pabellon: 'Pabellón Mpal. de Massanassa',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. de Massanassa')
  },
  'Juvenil ♂|06/03/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|13/03/2027': {
    pabellon: 'Pabellón Mpal. de Corbera',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. de Corbera')
  },
  'Juvenil ♂|03/04/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|10/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A')
  },
  'Juvenil ♂|17/04/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|24/04/2027': {
    pabellon: 'CEIP José Soto Micó',
    urlMapa: construirUrlGoogleMapsPartido('CEIP José Soto Micó')
  },
  'Juvenil ♂|01/05/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|08/05/2027': {
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMapsPartido('Pavelló Covert 9 de Octubre Algemesi')
  },
  'Juvenil ♂|15/05/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|22/05/2027': {
    pabellon: 'Pabellón Deportivo Mpal. La Rutga',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Mpal. La Rutga')
  },
  'Promoción Valenta ♀|03/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|01/11/2026': {
    pabellon: 'Colegio Maristas Cullera',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Maristas Cullera')
  },
  'Promoción Valenta ♀|17/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|25/10/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Alfafar SUMA')
  },
  'Promoción Valenta ♀|31/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|08/11/2026': {
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMapsPartido('Pavelló Covert 9 de Octubre Algemesi')
  },
  'Promoción Valenta ♀|22/11/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Alfafar SUMA')
  },
  'Promoción Valenta ♀|28/11/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|05/12/2026': {
    pabellon: 'Pabellón Constitución',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Constitución')
  },
  'Promoción Valenta ♀|12/12/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|20/12/2026': {
    pabellon: 'Pabellón Deportivo La Solana',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo La Solana')
  },
  'Promoción Valenta ♀|09/01/2027': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  }
};

function obtenerUbicacionConocidaFfcv(categoria, fecha) {
  const catLimpia = String(categoria || '').trim();
  const fechaLimpia = String(fecha || '').trim();
  if (catLimpia && fechaLimpia) {
    const porCat = UBICACIONES_POR_CATEGORIA_Y_FECHA_FFCV[`${catLimpia}|${fechaLimpia}`];
    if (porCat) return porCat;
  }
  if (!catLimpia || normalizarCategoria(catLimpia) === normalizarCategoria('Benjamín ♂')) {
    return UBICACIONES_POR_FECHA_FFCV[fechaLimpia] || null;
  }
  return null;
}

const UBICACIONES_POR_FECHA_FFCV = {
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Salesianos San Antonio Abad Pista 2')
  },
  '12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '19/12/2026': {
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Publico Juan Comenius')
  },
  '08/01/2027': {
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Niño Jesús')
  },
  '16/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '23/01/2027': {
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMapsPartido('Colegio C.E. La Anunciacion')
  },
  '30/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '06/02/2027': {
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Edelweiss School')
  },
  '13/02/2027': {
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo deportivo Parque de Benicalap')
  },
  '26/02/2027': {
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio San Pedro Pascual Pista A')
  },
  '06/03/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '12/03/2027': {
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Agustinos Pista 2')
  },
  '10/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '17/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '24/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A')
  },
  '08/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '14/05/2027': {
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Sagrada Familia')
  },
  '22/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  }
};

const ACTAS_CAPTURAS_FFCV = {
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    resultado: '0 - 0',
    urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577306#alineaciones',
    goleadores: { local: [], visitante: [] },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '18', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Pivot', dorsal: '4', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'ACERO BENITEZ, MARC', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'CHITA, ADRIAN', posicion: 'Pivot', dorsal: '19', foto: '' },
        { nombre: 'MORENO LOPEZ, GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'ARRIBAS SAEZ, JOSE', posicion: 'Portero/a', dorsal: '21', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'FRANCES BOLUMAR, PAULA', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'ELVIAS FAYOS, ALEJANDRA', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'VALIENTE SANZ, VICENT', posicion: 'Alas', dorsal: '19', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'GARCIA GAONA, MATEO', posicion: 'Pivot', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'FABREGAT MILLET, DANIEL', posicion: '', dorsal: '7', foto: '' },
        { nombre: 'FLORES VACA, ELIAS', posicion: '', dorsal: '8', foto: '' },
        { nombre: 'DIMITROV, PLAMEN PLAMENOV', posicion: '', dorsal: '9', foto: '' },
        { nombre: 'VASQUEZ LANCHE, LUCAS JAVIER', posicion: '', dorsal: '18', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MERCADER BAUDES, MANUEL', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    goleadores: { local: [], visitante: [] },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '11', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
        { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'FERNANDEZ CALZADO, ADAY', posicion: 'Pivot', dorsal: '2', foto: '' },
        { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' },
        { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'CHITA, ADRIAN', posicion: 'Alas', dorsal: '19', foto: '' },
        { nombre: 'MORENO LOPEZ, GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'CLEMARES FERRERES, GAEL', posicion: 'Portero/a', dorsal: '1', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'BENITA DE PONTHIERE, MATHIEU', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'REINA MACIAN, JOSE', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'MENGÓ CORNEJO, PABLO', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'HERNÁNDEZ MALDONADO, ANDREU', posicion: 'Pivot', dorsal: '20', foto: '' }
      ],
      suplentes: [
        { nombre: 'ZIELIKOV, ROMAN', posicion: 'Portero/a', dorsal: '26', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'LÓPEZ SÁNCHEZ, DIEGO', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'MILLER BRIA, ALEXANDER', posicion: 'Alas', dorsal: '24', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    }
  },
  '27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    resultado: '0 - 0',
    urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577326#alineaciones',
    goleadores: { local: [], visitante: [] },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SAYAY FREIRE, LUCA', posicion: 'Portero/a', dorsal: '73', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'CASES CARSÍ, GONZALO', posicion: 'Pivot', dorsal: '9', foto: '' },
        { nombre: 'BAÑULS MONASOR, JOAN', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'BOU ORTIZ, MATEO', posicion: 'Alas', dorsal: '27', foto: '' },
        { nombre: 'DIEGO', posicion: 'Alas', dorsal: '51', foto: '' }
      ],
      suplentes: [
        { nombre: 'RAMOS PÉREZ, RODRIGO', posicion: 'Portero/a', dorsal: '34', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'GIMÉNEZ AUSINA, KAI', posicion: 'Portero/a', dorsal: '11', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'GARCÍA CORBOZ, LUCA', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'SANZ GOMEZ, RODRIGO', posicion: 'Alas', dorsal: '16', foto: '' },
        { nombre: 'CUADRADO LÓPEZ, JOSÉ', posicion: 'Alas', dorsal: '17', foto: '' },
        { nombre: 'CLAUSI SEBASTIAN, BOSCO', posicion: 'Pivot', dorsal: '23', foto: '' },
        { nombre: 'CHUECA SERRANO, GONZALO', posicion: 'Alas', dorsal: '24', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'ROCHINA TRONCOSO, PABLO', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '23', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', foto: '' },
        { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
        { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'ANGEL LOZANO, JOSE ANGEL', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  }
};

const PARTIDOS_BASE_FFCV = [
  {
    id: 'ffcv_ben_j1',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445978%2C-0.442227',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J1_FFCV,
    actaLocal: ACTAS_CAPTURAS_FFCV['07/11/2026'].actaLocal,
    actaVisitante: ACTAS_CAPTURAS_FFCV['07/11/2026'].actaVisitante
  },
  {
    id: 'ffcv_ben_j2',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '15/11/2026',
    hora: '',
    pabellon: 'Jornada 2 · Descansa',
    urlMapa: '',
    resultado: 'Descansa',
    actaLocal: null,
    actaVisitante: null
  },
  {
    id: 'ffcv_ben_j3',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Local',
    fecha: '21/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445978%2C-0.442227',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: ACTAS_CAPTURAS_FFCV['21/11/2026'].actaLocal,
    actaVisitante: ACTAS_CAPTURAS_FFCV['21/11/2026'].actaVisitante
  },
  {
    id: 'ffcv_ben_j4',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Visitante',
    fecha: '27/11/2026',
    hora: '',
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Colegio%20Salesianos%20San%20Antonio%20Abad%20Pista%202%2C%20Valencia',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J4_FFCV,
    actaLocal: ACTAS_CAPTURAS_FFCV['27/11/2026'].actaLocal,
    actaVisitante: ACTAS_CAPTURAS_FFCV['27/11/2026'].actaVisitante
  },
  {
    id: 'ffcv_ben_j5',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j6',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '10:00',
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Publico Juan Comenius'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j7',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Niño Jesús 'A'",
    condicion: 'Visitante',
    fecha: '08/01/2027',
    hora: '18:00',
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Niño Jesús'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j8',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.B. Inmaculada Corazon de María 'A'",
    condicion: 'Local',
    fecha: '16/01/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j9',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.E. La Anunciación 'A'",
    condicion: 'Visitante',
    fecha: '23/01/2027',
    hora: '09:00',
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMapsPartido('Colegio C.E. La Anunciacion'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j10',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.D. Sagrada Familia 'A'",
    condicion: 'Local',
    fecha: '30/01/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j11',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "EDELWEISS SCHOOL 'A'",
    condicion: 'Visitante',
    fecha: '06/02/2027',
    hora: '09:00',
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Edelweiss School'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j12',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Visitante',
    fecha: '13/02/2027',
    hora: '11:15',
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo deportivo Parque de Benicalap'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j13',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '20/02/2027',
    hora: '10:45',
    pabellon: 'Jornada 13 · Descansa',
    urlMapa: '',
    resultado: 'Descansa',
    actaLocal: null,
    actaVisitante: null
  },
  {
    id: 'ffcv_ben_j14',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Visitante',
    fecha: '26/02/2027',
    hora: '18:00',
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio San Pedro Pascual Pista A'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j15',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Local',
    fecha: '06/03/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j16',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Visitante',
    fecha: '12/03/2027',
    hora: '18:00',
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Agustinos Pista 2'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j17',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Local',
    fecha: '10/04/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j18',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Niño Jesús 'A'",
    condicion: 'Local',
    fecha: '17/04/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j19',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.B. Inmaculada Corazon de María 'A'",
    condicion: 'Visitante',
    fecha: '24/04/2027',
    hora: '09:00',
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j20',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.E. La Anunciación 'A'",
    condicion: 'Local',
    fecha: '08/05/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j21',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.D. Sagrada Familia 'A'",
    condicion: 'Visitante',
    fecha: '14/05/2027',
    hora: '18:00',
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Sagrada Familia'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j22',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "EDELWEISS SCHOOL 'A'",
    condicion: 'Local',
    fecha: '22/05/2027',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  }
];

const URL_EQUIPO_28929097_FFCV =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=28929097&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614';

// Identificador oficial de equipo usado también por el descubrimiento de grupo FFCV.
const URL_EQUIPO_905540140_FFCV =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=905540140&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614';

const URL_EQUIPO_26848_FFCV =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=26848&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614';

const URLS_FFCV_POR_CATEGORIA = {
  'Benjamín ♂': 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=904778052',
  'Alevín ♂': URL_EQUIPO_28929097_FFCV,
  'Juvenil ♂': URL_EQUIPO_905540140_FFCV,
  'Promoción Valenta ♀': URL_EQUIPO_26848_FFCV
};
const URL_FFCV_EQUIPO = URLS_FFCV_POR_CATEGORIA['Benjamín ♂'];
const ENDPOINT_SINCRONIZAR_PARTIDOS = '/api/sincronizar-partidos';

const REDES_SOCIALES_CLUB = [
  {
    nombre: 'Facebook Oficial',
    detalle: 'Noticias, fotos y actualidad del club',
    url: 'https://www.facebook.com/share/1EGbswnnTm/',
    color: '#1877F2'
  },
  {
    nombre: 'Instagram Oficial',
    detalle: 'Resultados, crónicas y día a día',
    url: 'https://www.instagram.com/altamirapicanyafsf?dmpr=MWV4c3F2YnpnYmxxag==',
    color: '#E1306C'
  },
  {
    nombre: 'Instagram Femenino',
    detalle: 'Sección femenina · C.D. Rafael Altamira',
    url: 'https://www.instagram.com/altamirapicanya2020?avpt=a2t3eDA5Y3F1d3li',
    color: '#db2777'
  },
  {
    nombre: 'Página Web Oficial',
    detalle: 'Web oficial del C.D. Rafael Altamira Picanya',
    url: 'https://altamira-futbol-sala.webnode.es/',
    color: '#0f766e'
  }
];

const CATEGORIAS_BASE = [
  'Juvenil',
  'Cadete',
  'Infantil',
  'Alevín',
  'Benjamín',
  'Prebenjamín'
];

const CATEGORIAS_CLUB = [
  ...CATEGORIAS_BASE.flatMap((cat) => [`${cat} ♂`, `${cat} ♀`]),
  'Promoción Valenta ♀'
];

const CATEGORIAS_VISIBLES_CLUB = [
  'Benjamín ♂',
  'Juvenil ♂',
  'Alevín ♂',
  'Promoción Valenta ♀'
];

function guardarLocalSeguro(clave, valor) {
  try {
    const serializado = typeof valor === 'string' ? valor : JSON.stringify(valor);
    // Las sesiones y fichas completas viven solo en sessionStorage.
    // localStorage conserva una copia mínima, sin PIN, contacto ni identificadores.
    if (clave === 'cdra_perfil') {
      const sesionSegura = valor && typeof valor === 'object' ? { ...valor } : {};
      for (const campo of ['pinUsuario','password','contrasena']) delete sesionSegura[campo];
      sessionStorage.setItem(clave, JSON.stringify(sesionSegura));
      const seguro = { ...sesionSegura };
      for (const campo of ['telefono','correo','email','foto','fechaNacimiento','authUid','uid']) delete seguro[campo];
      localStorage.setItem(clave, JSON.stringify(seguro));
      return;
    }
    if (clave === 'cdra_perfiles_club') {
      const listaSesionSegura = Array.isArray(valor) ? valor.map(item => {
        const seguro = item && typeof item === 'object' ? { ...item } : {};
        for (const campo of ['password','contrasena']) delete seguro[campo];
        return seguro;
      }) : [];
      sessionStorage.setItem(clave, JSON.stringify(listaSesionSegura));
      const listaSegura = listaSesionSegura.map(item => {
        const seguro = { ...item };
        for (const campo of ['pinUsuario','telefono','correo','email','foto','fechaNacimiento','authUid','uid']) delete seguro[campo];
        return seguro;
      });
      localStorage.setItem(clave, JSON.stringify(listaSegura));
      return;
    }
    if (clave === 'cdra_plantilla_local') {
      const listaSesionSegura = Array.isArray(valor) ? valor.map(item => {
        const seguro = item && typeof item === 'object' ? { ...item } : {};
        for (const campo of ['pinUsuario','password','contrasena','fechaNacimiento','tutorNombre','tutorDni','tutorTelefono','tutorEmail','telefono','correo','email','authUid','uid']) delete seguro[campo];
        return seguro;
      }) : [];
      sessionStorage.setItem(clave, JSON.stringify(listaSesionSegura));
      const camposPublicos = ['id','playerKey','nombre','categoria','dorsal','goles','temporada','genero','estado','activo'];
      localStorage.setItem(clave, JSON.stringify(listaSesionSegura.map(item => Object.fromEntries(camposPublicos.filter(k => item[k] !== undefined).map(k => [k,item[k]])))));
      return;
    }
    if (clave === 'cdra_sesion_activa' || clave === 'cdra_admin_activa') {
      sessionStorage.setItem(clave, serializado);
      localStorage.removeItem(clave);
      return;
    }
    if (clave === 'cdra_pin_directiva') {
      localStorage.removeItem(clave);
      sessionStorage.removeItem(clave);
      return;
    }
    localStorage.setItem(clave, serializado);
  } catch {}
}

function leerListaLocal(clave, respaldo) {
  try {
    const guardadaSesion = sessionStorage.getItem(clave);
    const saved = guardadaSesion || localStorage.getItem(clave);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (clave === 'cdra_perfiles_club') {
          const listaSesionSegura = parsed.map(item => {
            const seguro = item && typeof item === 'object' ? { ...item } : {};
            for (const campo of ['password','contrasena']) delete seguro[campo];
            return seguro;
          });
          sessionStorage.setItem(clave, JSON.stringify(listaSesionSegura));
          if (!guardadaSesion) {
            const listaLocalSegura = listaSesionSegura.map(item => {
              const seguro = { ...item };
              for (const campo of ['pinUsuario','telefono','correo','email','foto','fechaNacimiento','authUid','uid']) delete seguro[campo];
              return seguro;
            });
            localStorage.setItem(clave, JSON.stringify(listaLocalSegura));
          }
          return listaSesionSegura;
        }
        if (clave === 'cdra_plantilla_local') {
          const listaSesionSegura = parsed.map(item => {
            const seguro = item && typeof item === 'object' ? { ...item } : {};
            for (const campo of ['pinUsuario','password','contrasena','fechaNacimiento','tutorNombre','tutorDni','tutorTelefono','tutorEmail','telefono','correo','email','authUid','uid']) delete seguro[campo];
            return seguro;
          });
          sessionStorage.setItem(clave, JSON.stringify(listaSesionSegura));
          if (!guardadaSesion) {
            const camposPublicos = ['id','playerKey','nombre','categoria','dorsal','goles','temporada','genero','estado','activo'];
            localStorage.setItem(clave, JSON.stringify(listaSesionSegura.map(item => Object.fromEntries(camposPublicos.filter(k => item[k] !== undefined).map(k => [k,item[k]])))));
          }
          return listaSesionSegura;
        }
        return parsed;
      }
    }
  } catch {}
  return Array.isArray(respaldo) ? respaldo : [];
}

function limpiarTelefono(tel) {
  return String(tel || '').replace(/[^\d+]/g, '').trim();
}

function normalizarEdad(edad) {
  const num = Number(String(edad ?? '').trim());
  if (!Number.isInteger(num) || num < 1 || num > 99) return '';
  return String(num);
}

function formatearEtiquetaUsuarioCabecera(perfilObj, mostrarDorsal, dorsalValor) {
  const nombre = String(perfilObj?.nombre || '').trim();
  const rol = String(perfilObj?.rol || '').trim();
  const esDir =
    rol.toLowerCase() === 'directiva' ||
    nombre.toLowerCase() === 'directiva';

  if (esDir) {
    return 'Directiva';
  }

  if (mostrarDorsal) {
    return `${nombre} · #${dorsalValor}`;
  }

  if (rol && rol.toLowerCase() !== nombre.toLowerCase()) {
    return `${nombre} · ${rol}`;
  }

  return nombre || rol || 'Usuario';
}

function TextoConSignoGenero({ texto, colorTexto, colorMasculino, colorFemenino }) {
  if (!texto) return null;
  const textoGenero = String(texto);
  const tieneFemenino = textoGenero.includes('♀');
  const tieneMasculino = textoGenero.includes('♂');
  const colorFemeninoFinal = colorFemenino || (tieneFemenino ? colorTexto || '#f3a6c8' : undefined);
  const colorMasculinoFinal = colorMasculino || (tieneMasculino ? colorTexto || '#8fd3ff' : undefined);
  const colorCategoria = colorTexto;
  const partes = textoGenero.split(/(♀|♂)/g);
  return (
    <>
      {partes.map((parte, idx) => {
        if (parte === '♀') {
          return (
            <span key={idx} className="signo-mujer" style={colorFemeninoFinal ? { color: colorFemeninoFinal } : undefined}>
              ♀
            </span>
          );
        }
        if (parte === '♂') {
          return (
            <span key={idx} className="signo-hombre" style={colorMasculinoFinal ? { color: colorMasculinoFinal } : undefined}>
              ♂
            </span>
          );
        }
        return colorCategoria
          ? <span key={idx} style={{ color: colorCategoria }}>{parte}</span>
          : <React.Fragment key={idx}>{parte}</React.Fragment>;
      })}
    </>
  );
}

function SelectorCategoriaYGenero({ valorActual, onChangeValor }) {
  const textoActual = String(valorActual || '');
  const generoActual = textoActual.endsWith('♀')
    ? '♀'
    : textoActual.endsWith('♂')
    ? '♂'
    : '';
  const baseActual = CATEGORIAS_BASE.find((c) => textoActual.startsWith(c)) || '';

  const seleccionar = (nuevaBase, nuevoGenero) => {
    const baseElegida = nuevaBase || baseActual || 'Juvenil';
    const generoElegido = nuevoGenero || generoActual || '♂';
    onChangeValor(`${baseElegida} ${generoElegido}`);
  };

  return (
    <div style={{ marginTop: 4 }}>
      <ClubSelect
        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}
        value={valorActual}
        onChange={(e) => onChangeValor(e.target.value)}
        required
      >
        <option value="">Selecciona tu categoría *</option>
        {CATEGORIAS_CLUB.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </ClubSelect>

      <div className="selector-genero-grid">
        <button
          type="button"
          className={`btn-genero ${generoActual === '♂' ? 'activo-hombre' : ''}`}
          onClick={() => seleccionar(baseActual, '♂')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-hombre" style={{color:'#8fd3ff',WebkitTextFillColor:'#8fd3ff'}}>♂</span>
        </button>
        <button
          type="button"
          className={`btn-genero ${generoActual === '♀' ? 'activo-mujer' : ''}`}
          onClick={() => seleccionar(baseActual, '♀')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-mujer" style={{color:'#f3a6c8',WebkitTextFillColor:'#f3a6c8'}}>♀</span>
        </button>
      </div>
    </div>
  );
}

const ROLES_ESPECIALES_DIRECTIVA = [
  { value: 'Entrenador', label: 'Entrenador' },
  { value: '2º Entrenador', label: '2º Entrenador' },
  { value: 'Reserva Directiva 1', label: 'Reserva Directiva 1' },
  { value: 'Reserva Directiva 2', label: 'Reserva Directiva 2' }
];

function esDirectiva(perfilItem) {
  const r = String(perfilItem?.rol || perfilItem?.categoria || '').toLowerCase();
  return r.includes('directiva');
}

function esEntrenador(perfilItem) {
  const r = String(perfilItem?.rol || perfilItem?.categoria || '').toLowerCase();
  return r.includes('entrenador');
}

function esStaffPrioritario(perfilItem) {
  return esDirectiva(perfilItem) || esEntrenador(perfilItem) || Boolean(perfilItem?.esReservaDirectiva);
}

function esPerfilFemenino(perfilItem) {
  const cat = String(perfilItem?.categoria || '').trim().toLowerCase();
  const nombre = String(perfilItem?.nombre || '').trim().toLowerCase();
  if (cat.endsWith('♀') || cat.includes('femenin') || cat.includes('valenta')) return true;
  if (cat.endsWith('♂') || cat.includes('masculin')) return false;
  if (nombre.includes('femenin')) return true;
  return false;
}

function esRolSinDorsal(rol) {
  const r = String(rol || '').toLowerCase();
  return r.includes('entrenador') || r.includes('directiva') || r.includes('reserva');
}

function prepararHistorialVisible(registros, plantilla, categoria, busqueda, normalizarCategoria){
  const texto=v=>String(v||'').trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
  const nombreDorsal=j=>texto(j.nombre)+'|'+String(j.dorsal||'').trim();
  const porId=new Map(plantilla.filter(j=>j.id).map(j=>[String(j.id),j]));
  const porNombreDorsal=new Map();
  for(const j of plantilla){
    if(!texto(j.nombre)||!String(j.dorsal||'').trim())continue;
    const k=nombreDorsal(j);porNombreDorsal.set(k,[...(porNombreDorsal.get(k)||[]),j]);
  }
  const fecha=j=>Date.parse(j.fechaEvento||'')||0;
  const ultimosCambios=new Map();
  for(const j of registros){
    if(j.tipo!=='cambio_categoria'||!j.jugadorId||!j.categoria)continue;
    const k=String(j.jugadorId),previo=ultimosCambios.get(k);
    if(!previo||fecha(j)>fecha(previo))ultimosCambios.set(k,j);
  }
  const resolverFicha=item=>{
    const id=String(item.jugadorId||'');
    if(id&&porId.has(id))return porId.get(id);
    const candidatos=porNombreDorsal.get(nombreDorsal(item))||[];
    return candidatos.length===1?candidatos[0]:null;
  };
  const altas=new Map(),bajas=[];
  for(const item of registros){
    if(!['alta','baja'].includes(item.tipo))continue;
    const fichaHistorial=item.tipo==='alta'?resolverFicha(item):null;
    const cambio=ultimosCambios.get(String(item.jugadorId||''));
    const categoriaVisible=item.tipo==='alta'?(fichaHistorial?.categoria||(cambio&&fecha(cambio)>=fecha(item)?cambio.categoria:'')||item.categoria||''):item.categoria||'';
    const dorsalVisible=item.tipo==='alta'?(fichaHistorial?.dorsal??item.dorsal):item.dorsal;
    const nombreVisible=item.tipo==='alta'?(fichaHistorial?.nombre||item.nombre):item.nombre;
    const fila={...item,fichaHistorial,categoriaVisible,dorsalVisible,nombreVisible};
    if(item.tipo==='baja'){bajas.push(fila);continue;}
    const clave=String(fichaHistorial?.id||item.jugadorId||item.id||'');
    if(!clave)continue;
    const anterior=altas.get(clave);
    if(!anterior||fecha(item)>fecha(anterior))altas.set(clave,fila);
  }
  const cat=normalizarCategoria(categoria||'');
  const q=texto(busqueda);
  return [...altas.values(),...bajas].filter(j=>(!cat||normalizarCategoria(j.categoriaVisible)===cat)&&(!q||texto(j.nombreVisible+' '+j.categoriaVisible).includes(q))).sort((a,b)=>fecha(b)-fecha(a));
}

function normalizarCategoria(cat) {
  let categoria = String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[♂♀]/g, '')
    // Unifica categorías antiguas que guardaban el género escrito y las actuales con símbolo.
    .replace(/\b(masculino|masculina|femenino|femenina|masc|fem)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // En registros antiguos Valenta podía aparecer abreviado, sin "Promoción".
  if (categoria === 'valenta' || categoria === 'promocion valenta') {
    categoria = 'promocion valenta';
  }
  return categoria;
}

function normalizarDorsal(dorsal) {
  return String(dorsal || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^0+(?=\d)/, '');
}

function mismaCategoriaYDorsal(dorsalA, catA, dorsalB, catB) {
  const d1 = normalizarDorsal(dorsalA);
  const d2 = normalizarDorsal(dorsalB);
  if (!d1 || !d2 || d1 === '0' || d2 === '0' || d1 !== d2) return false;

  const c1 = normalizarCategoria(catA);
  const c2 = normalizarCategoria(catB);
  if (!c1 || !c2) return false;

  return c1 === c2;
}

function procesarFotoCircular(file, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 96;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      callback(canvas.toDataURL('image/jpeg', 0.5));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function slugBase(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function crearIdPerfil(nombre, dorsal, correo = '', rol = '') {
  const esEspecial = esRolSinDorsal(rol) || esRolSinDorsal(dorsal);
  const nombreSlug = slugBase(nombre);
  if (esEspecial) {
    const rolSlug = slugBase(esRolSinDorsal(rol) ? rol : dorsal) || 'staff';
    return `${nombreSlug || 'usuario'}_${rolSlug}`;
  }
  const dorsalSlug = normalizarDorsal(dorsal) || 'sin_dorsal';
  return `${nombreSlug || 'usuario'}_${dorsalSlug}`;
}

function obtenerClaveUnicaPerfil(item) {
  const nombreSlug = slugBase(item?.nombre);
  if (esRolSinDorsal(item?.rol) || item?.esReservaDirectiva) {
    const rolSlug = slugBase(item?.rol || item?.categoria || 'staff');
    return `staff:${nombreSlug}:${rolSlug}`;
  }
  const dorsalSlug = normalizarDorsal(item?.dorsal) || 'sin_dorsal';
  const catSlug = slugBase(item?.categoria || '');
  if (nombreSlug && catSlug) {
    return `jugador:${nombreSlug}:${catSlug}:${dorsalSlug}`;
  }
  return `id:${item?.id || `${nombreSlug}_${dorsalSlug}`}`;
}

function clavePartido(pt, categoriaRespaldo = 'Benjamín ♂') {
  if (pt?.id) return String(pt.id).trim();
  const cat = normalizarCategoria(pt?.categoria || categoriaRespaldo);
  const fecha = String(pt?.fecha || '').trim();
  const rival = slugBase(pt?.rival || '');
  return `pt_${cat}_${fecha}_${rival}`;
}

function esMarcadorValidoPartido(resStr) {
  const limpio = String(resStr || '').trim();
  if (!limpio) return false;
  if (limpio.toLowerCase() === 'descansa') return true;
  return /^\d+\s*-\s*\d+$/.test(limpio);
}

function normalizarListaPersonasActa(lista) {
  if (!Array.isArray(lista)) return [];
  return lista
    .map((p) => {
      if (!p || typeof p !== 'object') return null;
      const nombre = String(p.nombre || '').trim();
      const posicion = String(p.posicion || p.rol || '').trim();
      const dorsal = String(p.dorsal || '').trim();
      const badge = String(p.badge || '').trim();
      const badgeColor = String(p.badgeColor || '').trim();
      const foto = String(p.foto || '').trim();
      if (!nombre && !posicion && !dorsal) return null;
      return {
        nombre,
        posicion,
        dorsal,
        ...(badge ? { badge } : {}),
        ...(badgeColor ? { badgeColor } : {}),
        ...datosParticipacionActa(p),
        foto
      };
    })
    .filter(Boolean);
}

// Respaldo de actas de Alevín. Se completará con las actas que se vayan aportando.
// Alevín y Benjamín del Altamira comparten plantilla y actas; reutilizamos las actas completas por fecha.
const ACTAS_ALEVIN_APP_FFCV = ACTAS_CAPTURAS_FFCV;

const ACTAS_VALENTA_APP_FFCV = {
  '31/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '3 - 0',
    goleadores: {
      local: [
        { nombre: 'B. Mínguez', minutos: "1'" },
        { nombre: 'A. Espinosa', minutos: "32'" },
        { nombre: 'W. Gutiérrez', minutos: "35'" }
      ],
      visitante: []
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'LONDOÑO GONZALEZ, ANGIE MILEIDY', posicion: 'Pivot', dorsal: '30', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Pivot', dorsal: '11', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'RAMIREZ FIGUEREDO, CELIA RAQUEL', posicion: 'Portero/a', dorsal: '1', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'SOLARTE NUÑOZ, PAOLA ANDREA', posicion: 'Cierre', dorsal: '4', foto: '' },
        { nombre: 'MARADIAGA MANZANARES, DUNIA LIZETH', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'ORTIZ MUÑOZ, BLANCA DEICY', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'GOMEZ MUÑOZ, YENY CAROLINA', posicion: 'Pivot', dorsal: '15', foto: '' }
      ],
      suplentes: [
        { nombre: 'MUÑOZ CERON, MARLY JULIANA', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'BRAVO GOLONDRINO, LUZ ARLEDY', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'CAIZA MORENO, RUDI ALEXANDRA', posicion: 'Pivot', dorsal: '16', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'VIDAL SANCHEZ, JESUS JOAQUIN', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'DIEZ MORENO, ALVARO', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
    '08/11/2026': {
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    resultado: '0 - 2',
    goleadores: {
      local: [],
      visitante: [
        { nombre: 'M. Pons', minutos: "8'" },
        { nombre: 'A. Londoño', minutos: "36'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'COLOMER PEREZ, SANDRA', posicion: 'Portero/a', dorsal: '5', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'PUCHADES SARRION, PATRICIA', posicion: 'Cierre', dorsal: '3', foto: '' },
        { nombre: 'ADSUAR LÓPEZ, MARIA', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'ZAERA AVELLANEDA, ISAMAR', posicion: 'Pivot', dorsal: '15', foto: '' },
        { nombre: 'ESPADA TORTAJADA, CLARA', posicion: 'Alas', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'OLIVER ABEL, SARA', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'COLLADO PIERA, ANDREA', posicion: 'Alas', dorsal: '23', foto: '' },
        { nombre: 'JOSÉ MOLINA, SARA', posicion: 'Cierre', dorsal: '25', foto: '' },
        { nombre: 'ORTEGA CALATAYUD, ESTHER', posicion: 'Pivot', dorsal: '28', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'BLANCO RODRIGUEZ, IVAN', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MARTÍNEZ MARTÍNEZ, CARMEN', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'PONS ARAGO, MARTA', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'LONDOÑO GONZALEZ, ANGIE MILEIDY', posicion: 'Cierre', dorsal: '30', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '18', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEBAN', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '22/11/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    resultado: '11 - 2',
    goleadores: {
      local: [
        { nombre: 'A. Aledo', minutos: "3'" },
        { nombre: 'L. Portillo', minutos: "3', 22'" },
        { nombre: 'M. Ditren', minutos: "7', 37'" },
        { nombre: 'L. Fuster', minutos: "7', 10', 35'" },
        { nombre: 'C. de la Cruz', minutos: "21'" },
        { nombre: 'S. Sofia', minutos: "28'" },
        { nombre: 'E. Roche', minutos: "30'" }
      ],
      visitante: [
        { nombre: 'R. Poveda', minutos: "14', 39'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'AUSSENAC CASTELLANO, CRISTINA', posicion: 'Portero/a', dorsal: '1', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'Aledo', posicion: 'Pivot', dorsal: '3', foto: '' },
        { nombre: 'DE LA CRUZ ESTEBAN, CARLA', posicion: 'Cierre', dorsal: '14', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'DÍAZ VERDÉS, ALEJANDRA', posicion: 'Alas', dorsal: '16', foto: '' },
        { nombre: 'PORTILLO CASTAÑO, LUCIA', posicion: 'Alas', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'ARAGONES MUÑOZ, DANIELA', posicion: 'Portero/a', dorsal: '18', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'CUTANDA SUÑEN, LAURA', posicion: 'Alas', dorsal: '2', foto: '' },
        { nombre: 'DITREN MELIAN, MARIA TERESA', posicion: 'Pivot', dorsal: '7', foto: '' },
        { nombre: 'ROCHE FERRANDIS, ELENA', posicion: 'Pivot', dorsal: '8', foto: '' },
        { nombre: 'SOFIA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'FUSTER ALVEZ, LUCIA', posicion: 'Alas', dorsal: '19', foto: '' },
        { nombre: 'MARQUÉS GINER, MARÍA', posicion: 'Alas', dorsal: '30', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LACAL MASIP, BERNARDO JUAN', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'PONS ARAGO, MARTA', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'ARIZA ALFONSO, HELEN ALEXANDRA', posicion: 'Pivot', dorsal: '14', foto: '' },
        { nombre: 'COSTA DO NASCIMENTO, VITORIA', posicion: 'Alas', dorsal: '19', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEBAN', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
    '17/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '0 - 5',
    goleadores: {
      local: [],
      visitante: [
        { nombre: 'C. Gonçalves', minutos: "13', 19'" },
        { nombre: 'I. Dahmani', minutos: "22', 24'" },
        { nombre: 'M. Navarro', minutos: "29'" }
      ]
    }
  },
  '25/10/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    resultado: '5 - 1',
    goleadores: {
      local: [
        { nombre: 'Y. Molina', minutos: "5'" },
        { nombre: 'G. Gonzalez', minutos: "6'" },
        { nombre: 'A. Martinez', minutos: "10', 16'" },
        { nombre: 'C. Lorenzo', minutos: "25'" }
      ],
      visitante: [
        { nombre: 'A. Londoño', minutos: "22'" }
      ]
    }
  },
  '01/11/2026': {
    pabellon: 'Colegio Maristas Cullera',
    resultado: '3 - 1',
    goleadores: {
      local: [
        { nombre: 'P. Zamorano', minutos: "12'" },
        { nombre: 'S. Vargas', minutos: "17'" },
        { nombre: 'A. Montagud', minutos: "25'" }
      ],
      visitante: [
        { nombre: 'R. Poveda', minutos: "26'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'BARRACO M...', posicion: 'Portero/a', dorsal: '21', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'VARGAS MENDOZ...', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'ZAMORANO JOR...', posicion: 'Alas', dorsal: '15', foto: '' },
        { nombre: 'GARCÉS MARÍ, A...', posicion: 'Cierre', dorsal: '18', foto: '' },
        { nombre: 'CORRAL LODEIR...', posicion: 'Alas', dorsal: '19', foto: '' }
      ],
      suplentes: [
        { nombre: 'MONTAGUD ALEIX...', posicion: 'Cierre', dorsal: '2', foto: '' },
        { nombre: 'AGUD CASTELLÓ, ...', posicion: 'Alas', dorsal: '3', foto: '' },
        { nombre: 'SELFA BOU, CLAU...', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'BARTOLOMÉ FEM...', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'PIQUER PIQUER, ...', posicion: 'Pivot', dorsal: '7', foto: '' },
        { nombre: 'DELGADO CA...', posicion: 'Cierre', dorsal: '8', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'PALOMARES MAR...', posicion: 'Alas', dorsal: '9', foto: '' },
        { nombre: 'PALACIOS SEVILL...', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'SEBASTIÀ MARIN...', posicion: 'Pivot', dorsal: '14', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'TODOS SANTOS SOSPED...', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA AS...', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VAL...', posicion: 'Alas', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'ARRIBAS PELAEZ,...', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, ...', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ,...', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEB...', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '03/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '3 - 2',
    goleadores: {
      local: [
        { nombre: 'A. Londoño', minutos: "5'" },
        { nombre: 'R. Poveda', minutos: "15'" },
        { nombre: 'M. Pons', minutos: "38'" }
      ],
      visitante: [
        { nombre: 'A. Aledo', minutos: "26', 39'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'LONDOÑO GONZALEZ, ANGIE MILEIDY', posicion: 'Cierre', dorsal: '30', foto: '' },
        { nombre: 'SALVADOR CHAPARRO, CARLA', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'PONS ARAGO, MARTA', posicion: 'Pivot', dorsal: '10', foto: '' }
      ],
      suplentes: [
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '17', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'ARIZA ALFONSO, HELEN ALEXANDRA', posicion: 'Pivot', dorsal: '14', foto: '' },
        { nombre: 'COSTA DO NASCIMENTO, VITORIA', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'GARAY MORENO, LEIDY VALENTINA', posicion: 'Sin posición', dorsal: '', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Staff Técnico', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEBAN', posicion: 'Delegados', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'AUSSENAC CASTELLANO, CRISTINA', posicion: 'Portero/a', dorsal: '1', foto: '' },
        { nombre: 'BORDÓN ANDRADA, ANDREA', posicion: 'Cierre', dorsal: '4', foto: '' },
        { nombre: 'CUTANDA SUÑEN, LAURA', posicion: 'Alas', dorsal: '2', foto: '' },
        { nombre: 'Aledo', posicion: 'Alas', dorsal: '3', foto: '' },
        { nombre: 'DITREN MELIAN, MARIA TERESA', posicion: 'Pivot', dorsal: '7', foto: '' }
      ],
      suplentes: [
        { nombre: 'ARAGONES MUÑOZ, DANIELA', posicion: 'Portero/a', dorsal: '18', foto: '' },
        { nombre: 'SANCHEZ ONRUBIA, CLARA', posicion: 'Portero/a', dorsal: '23', foto: '' },
        { nombre: 'DE LA CRUZ ESTEBAN, CARLA', posicion: 'Cierre', dorsal: '14', foto: '' },
        { nombre: 'FUSTER ALVEZ, LUCIA', posicion: 'Cierre', dorsal: '19', foto: '' },
        { nombre: 'BERNAL VIDAL, EVA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'SOFIA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'DÍAZ VERDÉS, ALEJANDRA', posicion: 'Alas', dorsal: '16', foto: '' },
        { nombre: 'PORTILLO CASTAÑO, LUCIA', posicion: 'Alas', dorsal: '22', foto: '' },
        { nombre: 'MARQUÉS GINER, MARÍA', posicion: 'Alas', dorsal: '30', foto: '' },
        { nombre: 'ROCHE FERRANDIS, ELENA', posicion: 'Pivot', dorsal: '8', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LACAL MASIP, BERNARDO JUAN', posicion: 'Staff Técnico', dorsal: '', foto: '' },
        { nombre: 'MARTÍNEZ MONTEAGUDO, JAVIER', posicion: 'Delegados', dorsal: '', foto: '' }
      ]
    }
  },
  '28/11/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí \\"Galán\\" Picanya',
    resultado: '1 - 2',
    goleadores: {
      local: [
        { nombre: 'W. Gutiérrez', minutos: "2'" }
      ],
      visitante: [
        { nombre: 'R. Agud', minutos: "16'" },
        { nombre: 'C. Selfa', minutos: "31'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '17', foto: '' },
        { nombre: 'COSTA DO NASCIMENTO, VITORIA', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Pivot', dorsal: '5', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'JOVER FUERTES, ISABEL', posicion: 'Portero/a', dorsal: '99', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'AGUD CASTELLÓ, RAQUEL', posicion: 'Alas', dorsal: '3', foto: '' },
        { nombre: 'SELFA BOU, CLAUDIA', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'DELGADO CAMARENA, YASMINA', posicion: 'Cierre', dorsal: '8', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'VARGAS MENDOZA, SUSET ALEXANDRA', posicion: 'Pivot', dorsal: '10', foto: '' }
      ],
      suplentes: [
        { nombre: 'MONTAGUD ALEIXANDRE, AITANA', posicion: 'Cierre', dorsal: '2', foto: '' },
        { nombre: 'BARTOLOMÉ FEMENIA, AINHOA', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'PALOMARES MARTINEZ, ANNA', posicion: 'Alas', dorsal: '9', foto: '' },
        { nombre: 'ORTELLS GARCIA, CARLA', posicion: 'Pivot', dorsal: '12', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'TODOS SANTOS SOSPEDRA, JAUME', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MIGUEL PIRIS, PABLO', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '05/12/2026': {
    pabellon: 'Pabellón Constitución',
    resultado: '3 - 2',
    urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26520751',
    goleadores: {
      local: [
        { nombre: 'M. Navarro', minutos: "3'" },
        { nombre: 'S. Massi', minutos: "8', 38'" }
      ],
      visitante: [
        { nombre: 'R. Poveda', minutos: "9'" },
        { nombre: 'H. Ariza', minutos: "10'" }
      ]
    }
  }
};

const ACTAS_JUVENIL_APP_FFCV = {
  "18/09/2026": {
    "pabellon": "Pabellón Deportivo San José de Calasanz",
    "resultado": "2 - 4",
    "goleadores": {
      "local": [
        {
          "nombre": "Rodrigo Mocholí",
          "minutos": "11', 14'"
        },
        {
          "nombre": "Jaime Rotea",
          "minutos": "20'"
        },
        {
          "nombre": "J. Martínez",
          "minutos": "49'"
        }
      ],
      "visitante": [
        {
          "nombre": "Emanuel Coronado Mamany",
          "minutos": "3'"
        },
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "33'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "LLACER SANZ, ALVARO",
          "posicion": "Portero/a",
          "dorsal": "11",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "HERNÁNDEZ TARAZAGA, NICOLAS",
          "posicion": "",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "MARTINEZ PEÑA, JOAN",
          "posicion": "",
          "dorsal": "7",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "ROTEA PUIG TERRERO, JAIME",
          "posicion": "",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "LLUCH LUCIA, ADRIAN",
          "posicion": "",
          "dorsal": "18",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "AUCEJO RUIZ DE SOLA, NICOLÁS",
          "posicion": "",
          "dorsal": "1",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "MENDOZA BORDILS, JOSÉ ANTONIO",
          "posicion": "",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "SANCHIS SANCHEZ, FRANCISCO",
          "posicion": "",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "MOCHOLI PONS, RODRIGO",
          "posicion": "",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "SEGURA PLA, CARLOS",
          "posicion": "",
          "dorsal": "32",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "GORDILLO LAVARIAS, IVAN",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "26/09/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "0 - 4",
    "goleadores": {
      "local": [],
      "visitante": [
        {
          "nombre": "Q. Domingo",
          "minutos": "15'"
        },
        {
          "nombre": "C. Blasco",
          "minutos": "26', 38'"
        },
        {
          "nombre": "T. Domingo",
          "minutos": "37'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Pivot",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Alas",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, JAVIER",
          "posicion": "Alas",
          "dorsal": "27",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "COMES CASTILLO, RAFAEL",
          "posicion": "Portero/a",
          "dorsal": "33",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "BLASCO GADEA, CARLES",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "DOMINGO PEREZ, TONI",
          "posicion": "Cierre",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "ESCUTIA CASTAÑOS, CÉSAR",
          "posicion": "Pivot",
          "dorsal": "61",
          "foto": ""
        },
        {
          "nombre": "DOMINGO PEREZ, QUIQUE",
          "posicion": "Alas",
          "dorsal": "98",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "FUENTES BUSTAMANTE, ADRIÁN",
          "posicion": "",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "PEREZ GOMEZ, ALVARO",
          "posicion": "",
          "dorsal": "5",
          "foto": ""
        },
        {
          "nombre": "PEREZ GOMEZ, PABLO",
          "posicion": "",
          "dorsal": "6",
          "foto": ""
        },
        {
          "nombre": "SEVILLA MESA, DAVID",
          "posicion": "",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "ESTESO GIRON, FERNANDO",
          "posicion": "",
          "dorsal": "22",
          "foto": ""
        },
        {
          "nombre": "ROCHINA SERRANO, MARCOS",
          "posicion": "",
          "dorsal": "80",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "MARTÍNEZ GIL, JORGE",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "CAMPOS EMBAREK, ISMAEL",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "04/10/2026": {
    "pabellon": "Pabellón Deportivo Anabel Medina Torrent",
    "resultado": "1 - 2",
    "goleadores": {
      "local": [
        {
          "nombre": "C. Merino",
          "minutos": "45', 48'"
        }
      ],
      "visitante": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "12'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "BALLESTEROS GOMEZ-LOBO, LUCAS",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "MERINO CABALLERO, CARLOS",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "ANCHEL ROJO, JAVIER",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "GARRIGUES GUZMAN, JAVIER",
          "posicion": "Cierre",
          "dorsal": "37",
          "foto": ""
        },
        {
          "nombre": "ARLANDIS DIAZ, MIGUEL",
          "posicion": "Alas",
          "dorsal": "66",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "SORIANO RODRIGUEZ, JAVIER",
          "posicion": "Pivot",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "SANCHIS DEL AMO, LUIS",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "MARQUEZ CUBES, AITOR",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO CARRASCO, PEPE",
          "posicion": "Alas",
          "dorsal": "17",
          "foto": ""
        },
        {
          "nombre": "SOTO ADAN, FERRAN",
          "posicion": "Alas",
          "dorsal": "18",
          "foto": ""
        },
        {
          "nombre": "PERIS TELLEZ, AITOR",
          "posicion": "Cierre",
          "dorsal": "29",
          "foto": ""
        },
        {
          "nombre": "SANCHEZ MARTINEZ, VICTOR",
          "posicion": "Pivot",
          "dorsal": "61",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "ORTIZ ROBERTO, LUIS CARLOS",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "17/10/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "2 - 3",
    "goleadores": {
      "local": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "35'"
        },
        {
          "nombre": "V. Ferrer (pp)",
          "minutos": "13'",
          "ownGoal": true
        }
      ],
      "visitante": [
        {
          "nombre": "O. Benavent",
          "minutos": "11'"
        },
        {
          "nombre": "A. Mafe",
          "minutos": "23'"
        },
        {
          "nombre": "G. Granell",
          "minutos": "46'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "POVEDA LOPEZ, ESTEBAN",
          "posicion": "Delegado de Campo",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GISBERT LLOPIS, XAVI",
          "posicion": "Portero/a",
          "dorsal": "25",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "GRANELL BLAY, GERARD",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "LLORET RUBIO, RAUL",
          "posicion": "Pivot",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "DE LA TORRE ALMUDEVER, XAVIER",
          "posicion": "Alas",
          "dorsal": "15",
          "foto": ""
        },
        {
          "nombre": "MAFE FLORS, AMANEL",
          "posicion": "Cierre",
          "dorsal": "22",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BENAVENT I ESPINOS, ORIOL",
          "posicion": "",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "FERRER HERNANDEZ, VICENT",
          "posicion": "",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "HERNANDIS MATOSES, RUBEN",
          "posicion": "",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "CARBO ESCRIVA, MARIO",
          "posicion": "",
          "dorsal": "16",
          "foto": ""
        },
        {
          "nombre": "MARI DIAZ, KELVIN",
          "posicion": "",
          "dorsal": "21",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "ESTEVE LORENTE, ANDRES",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "FORTEA SERRANO, KEVIN",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "24/10/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "3 - 4",
    "goleadores": {
      "local": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "15'"
        },
        {
          "nombre": "Mario Navarro Perez",
          "minutos": "30'"
        },
        {
          "nombre": "Emanuel Coronado Mamany",
          "minutos": "40'"
        }
      ],
      "visitante": [
        {
          "nombre": "H. Albujer",
          "minutos": "5', 38'"
        },
        {
          "nombre": "A. Barrios",
          "minutos": "19'"
        },
        {
          "nombre": "A. Sahuquillo",
          "minutos": "44'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Pivot",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GIMÉNEZ GARCIA, DAVID",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "BRULL BUENO, LUCAS",
          "posicion": "Alas",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "SAHUQUILLO VÁZQUEZ, ANGEL",
          "posicion": "Cierre",
          "dorsal": "15",
          "foto": ""
        },
        {
          "nombre": "MORA PALACIOS, EDUARDO",
          "posicion": "Pivot",
          "dorsal": "17",
          "foto": ""
        },
        {
          "nombre": "ALBUJER CASTAÑO, HUGO",
          "posicion": "Alas",
          "dorsal": "40",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BARRIOS GIMENO, ARNAU",
          "posicion": "Pivot",
          "dorsal": "6",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "VIVÓ VALERO, PABLO",
          "posicion": "Pivot",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "GARCÍA SEGURA, PABLO",
          "posicion": "Pivot",
          "dorsal": "25",
          "foto": ""
        },
        {
          "nombre": "TAMARIT VERDEGUER, ALBERT",
          "posicion": "Cierre",
          "dorsal": "30",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "MATEO LLOSA, JOSE FERNANDO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "15/11/2026": {
    "pabellon": "Palau D'Esport de Alzira",
    "resultado": "5 - 0",
    "goleadores": {
      "local": [
        {
          "nombre": "M. Maseres",
          "minutos": "10'"
        },
        {
          "nombre": "V. Martinez",
          "minutos": "18', 26', 34', 43'"
        }
      ],
      "visitante": []
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "MARTINEZ BALDOVI, JULEN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "PERIS SANCHIS, JORGE",
          "posicion": "",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "MOYA SANJUAN, ARNAU",
          "posicion": "",
          "dorsal": "5",
          "foto": ""
        },
        {
          "nombre": "MARTINEZ ORDAZ, VICENT",
          "posicion": "",
          "dorsal": "6",
          "foto": ""
        },
        {
          "nombre": "MASERES HERNÁNDEZ, MARCOS",
          "posicion": "",
          "dorsal": "7",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "ALIQUES ZAFRILLA, MARC",
          "posicion": "",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "GUILLEM ESTEVE, MARC",
          "posicion": "",
          "dorsal": "4",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "CASTELLÓ ESTRADA, FERRAN",
          "posicion": "",
          "dorsal": "9",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "PUIG ROCA, RAFAEL",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Alas",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "07/11/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "3 - 11",
    "goleadores": {
      "local": [
        {
          "nombre": "Mario Navarro Perez",
          "minutos": "15'"
        },
        {
          "nombre": "Daniel Colmena Giménez",
          "minutos": "17'"
        },
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "48'"
        }
      ],
      "visitante": [
        {
          "nombre": "J. Bixquert",
          "minutos": "5', 8', 33'"
        },
        {
          "nombre": "X. Selles",
          "minutos": "19', 28'"
        },
        {
          "nombre": "Y. Erraji",
          "minutos": "37', 40', 48'"
        },
        {
          "nombre": "Y. Ihiya",
          "minutos": "42'"
        },
        {
          "nombre": "M. Palomares",
          "minutos": "43', 45'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Pivot",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Alas",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GARCIA PERAL, IZAN",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "GARCIA GALAN, MANEL",
          "posicion": "Cierre",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "SELLES GOMEZ, XIMO",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "MORAGUES RADAL, OSCAR",
          "posicion": "Alas",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "ERRAJI, YLIAS",
          "posicion": "Pivot",
          "dorsal": "24",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "ROSELL SAN BLAS, RUBEN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "GONZALVO SANTAMARIA, BORJA",
          "posicion": "Cierre",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "IHIYA, YOUNES",
          "posicion": "Alas",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "BIXQUERT BALAGUER, JOSEP",
          "posicion": "Alas",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "FERRANDIS SANTAEULALIA, DAVID",
          "posicion": "Alas",
          "dorsal": "21",
          "foto": ""
        },
        {
          "nombre": "PALOMARES MASIA, MAXIM",
          "posicion": "Pivot",
          "dorsal": "32",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "BIENDICHO GOMEZ, OSCAR",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "14/11/2026": {
    "pabellon": "Pabellón Mpal. Fuente la Higuera",
    "resultado": "4 - 1",
    "goleadores": {
      "local": [
        {
          "nombre": "J. Penades",
          "minutos": "4', 9'"
        },
        {
          "nombre": "D. Beneito",
          "minutos": "20'"
        },
        {
          "nombre": "J. Perez",
          "minutos": "35'"
        }
      ],
      "visitante": [
        {
          "nombre": "Emanuel Coronado Mamany",
          "minutos": "18'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "SANZ GARCIA, KEVIN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "BENEITO PENADES, DIEGO",
          "posicion": "",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "PENADES CALABUIG, JOSE",
          "posicion": "",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "PEREZ TOMAS, JULEN",
          "posicion": "",
          "dorsal": "11",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "FERRANDIZ MARTINEZ, BRUNO",
          "posicion": "",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "TORMO MONCION, RAMSES",
          "posicion": "",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "GARRIGOS LAOSA, VICTOR",
          "posicion": "",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "GUILLEM JORQUES, IKER",
          "posicion": "",
          "dorsal": "10",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "PEREZ TORRES, JORGE",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Cierre",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Alas",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "21/11/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "4 - 5",
    "goleadores": {
      "local": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "9'"
        },
        {
          "nombre": "Daniel Anchel Canales",
          "minutos": "13'"
        },
        {
          "nombre": "Francisco José Lopez Moro",
          "minutos": "13'"
        },
        {
          "nombre": "Mario Navarro Perez",
          "minutos": "26'"
        }
      ],
      "visitante": [
        {
          "nombre": "H. Cuñat",
          "minutos": "24', 41'"
        },
        {
          "nombre": "H. Fernández",
          "minutos": "32'"
        },
        {
          "nombre": "D. Folgado",
          "minutos": "35'"
        },
        {
          "nombre": "D. Mari",
          "minutos": "48'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GEORGES CUENCA, MARIO",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "CUÑAT MOHEDANO, HUGO",
          "posicion": "Cierre",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "FOLGADO REVILLA, DANIEL",
          "posicion": "Pivot",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "ANGULO CORTÉS, ALVARO",
          "posicion": "Alas",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "CAÑETE GIMENEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "17",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "FERNÁNDEZ MUÑOZ, HÉCTOR",
          "posicion": "Alas",
          "dorsal": "5",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "VALERO PAREJO, SERGIO",
          "posicion": "Pivot",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "UTRILLAS GARCIA, ISMAEL",
          "posicion": "",
          "dorsal": "16",
          "foto": ""
        },
        {
          "nombre": "MARI DOMENECH, DANIEL",
          "posicion": "Alas",
          "dorsal": "21",
          "foto": ""
        },
        {
          "nombre": "CRUZ DELGADO, AITOR",
          "posicion": "Alas",
          "dorsal": "23",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LARA CABALLERO, JOSE M",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "28/11/2026": {
    "pabellon": "Pista Colegio Publico Juan Comenius Pabellon",
    "resultado": "2 - 1",
    "goleadores": {
      "local": [
        {
          "nombre": "J. Alarcon (penalti)",
          "minutos": "18'"
        },
        {
          "nombre": "A. Gómez",
          "minutos": "35'"
        }
      ],
      "visitante": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "7'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "FERRIOL GONZALEZ, ALEJANDRO",
          "posicion": "Portero/a",
          "dorsal": "26",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "ALARCON ORTIZ, JOEL",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "JIMÉNEZ RAMOS, JULIÁN",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "GÓMEZ FUENTES, ANDRÉS",
          "posicion": "Alas",
          "dorsal": "21",
          "foto": ""
        },
        {
          "nombre": "VICENTE MARTIN, PABLO",
          "posicion": "Cierre",
          "dorsal": "28",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        }
      ],
      "suplentes": [
        {
          "nombre": "MAÑEZ GARCIA BORRAS, MARCOS",
          "posicion": "Pivot",
          "dorsal": "6",
          "foto": ""
        },
        {
          "nombre": "BOTTA HIDALGO, DIEGO",
          "posicion": "Cierre",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "RODRIGUEZ GIMENO, HUGO",
          "posicion": "Cierre",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "ROMERA CABANES, ILDEFONSO",
          "posicion": "",
          "dorsal": "20",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "CUQUERELLA MORENO, EUGENIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "POVEDA LOPEZ, ESTEBAN",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  }
};

function obtenerActaValentaRespaldo(partido) {
  const fecha = String(partido?.fecha || '').trim();
  const cat = String(partido?.categoria || '').toLowerCase();
  if (ACTAS_VALENTA_APP_FFCV[fecha] && (!cat || cat.includes('valenta'))) {
    return ACTAS_VALENTA_APP_FFCV[fecha];
  }
  return null;
}

function obtenerActaRespaldoPorCategoria(partido) {
  const cat = String(partido?.categoria || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fecha = String(partido?.fecha || '').trim();
  // Las actas de Benjamín se consultan también desde este respaldo fijo,
  // igual que Juvenil y Promoción Valenta. Así no dependen de que el
  // partido guardado anteriormente en el móvil ya tuviera el acta enlazada.
  if (cat.includes('benjam')) return ACTAS_CAPTURAS_FFCV[fecha] || null;
  if (cat.includes('alevin')) return ACTAS_ALEVIN_APP_FFCV[fecha] || null;
  if (cat.includes('juvenil')) return ACTAS_JUVENIL_APP_FFCV[fecha] || null;
  return obtenerActaValentaRespaldo(partido);
}

// Combina listas de goleadores de distintas fuentes sin perder anotaciones
// locales ni duplicar el mismo jugador/minuto cuando el acta ya está archivada.
function conservarTarjetasFfcv(entrantes, anteriores) {
  return conservarTarjetasActa(entrantes, anteriores);
}

function nombreRankingLiga(valor) {
  const partes=String(valor||'').trim().split(',');
  const nombre=partes.length===2 ? partes[1].trim()+' '+partes[0].trim() : partes.join(' ').trim();
  const clave=nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const visible=nombre===nombre.toUpperCase()?nombre.toLocaleLowerCase('es').replace(/(^|[\s'-])\p{L}/gu,x=>x.toLocaleUpperCase('es')):nombre;
  return {clave,nombre:visible};
}

function golesUnicosRankingLiga(lista) {
  const porJugador=new Map();
  for(const gol of lista){
    if(!gol||gol.ownGoal)continue;
    const identidad=nombreRankingLiga(gol.nombre);
    if(!identidad.clave)continue;
    const variante=String(gol.nombre).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
    const jugador=porJugador.get(identidad.clave)||{...identidad,variantes:new Map()};
    const eventos=jugador.variantes.get(variante)||new Map();
    const minutos=String(gol.minutos??gol.minuto??'').trim().split(',').map(m=>m.toLowerCase().replace(/\s+/g,'').replace(/['’′.]/g,'').replace(/min/g,'')).filter(Boolean);
    for(const minuto of minutos.length?minutos:['sin-minuto'])eventos.set(minuto,(eventos.get(minuto)||0)+1);
    jugador.variantes.set(variante,eventos);
    porJugador.set(identidad.clave,jugador);
  }
  return [...porJugador.values()].map(({clave,nombre,variantes})=>{
    const maximos=new Map();
    for(const eventos of variantes.values())for(const [minuto,cantidad] of eventos)maximos.set(minuto,Math.max(maximos.get(minuto)||0,cantidad));
    // Un registro sin minuto puede repetir un evento ya documentado.
    const sinMinuto=maximos.get('sin-minuto')||0;maximos.delete('sin-minuto');
    return {clave,nombre,goles:Math.max(sinMinuto,[...maximos.values()].reduce((a,b)=>a+b,0))};
  });
}

function combinarListasGoleadores(...listas) {
  // Unión por multiplicidad: si un mismo jugador marca dos veces en el mismo
  // minuto, se conservan ambos eventos. Si dos fuentes repiten el mismo acta,
  // no se duplican eventos por encima del máximo presente en una sola fuente.
  const resultado = [];
  const maximosPorEvento = new Map();
  for (const lista of listas) {
    if (!Array.isArray(lista)) continue;
    const vistosEnEstaFuente = new Map();
    for (const gol of lista) {
      if (!gol || typeof gol !== 'object') continue;
      const nombre = String(gol.nombre || '').trim();
      if (!nombre) continue;
      const minutos = String(gol.minutos || '').replace(/\s+/g, '').toLowerCase();
      const clave = [
        nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''),
        minutos,
        gol.ownGoal ? 'pp' : ''
      ].join('|');
      const cantidadFuente = (vistosEnEstaFuente.get(clave) || 0) + 1;
      vistosEnEstaFuente.set(clave, cantidadFuente);
      if (cantidadFuente > (maximosPorEvento.get(clave) || 0)) {
        resultado.push(gol);
        maximosPorEvento.set(clave, cantidadFuente);
      }
    }
  }
  return resultado;
}

function PanelRevisionCopiaDeportiva() {
  const [resultado, setResultado] = useState(null);
  const [copiaValidada, setCopiaValidada] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [ocupado, setOcupado] = useState(false);
  async function revisar(event) {
    const archivo = event.target.files?.[0];
    event.target.value = '';
    if (!archivo) return;
    setResultado(null); setCopiaValidada(null); setMensaje(''); setOcupado(true);
    try {
      if (archivo.size > 3000000) throw new Error('El archivo supera el límite de 3 MB.');
      const copia = JSON.parse(await archivo.text());
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Inicia sesión de nuevo.');
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'previsualizar-restauracion-deportiva', copia })
      });
      const data = await response.json();
      if (!response.ok || !data.soloLectura) throw new Error(data.error || 'No se pudo revisar la copia.');
      setResultado(data); setCopiaValidada({copia,huellaCopia:data.huellaCopia});
    } catch (e) { setMensaje(e.message || 'Archivo no válido.'); }
    finally { setOcupado(false); }
  }
  async function restaurar() {
    if (!copiaValidada || !resultado?.ausentes?.length || ocupado) return;
    if (!window.confirm('Se crearán únicamente los registros ausentes. Los existentes no se modificarán. ¿Continuar?')) return;
    setOcupado(true); setMensaje('');
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Inicia sesión de nuevo.');
      const response = await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'restaurar-copia-deportiva',copia:copiaValidada.copia,huellaCopia:copiaValidada.huellaCopia})});
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo completar la restauración.');
      setMensaje('Restauración completada: '+data.creados+' registros recuperados. '+data.omitidosExistentes+' existentes conservados. No se sobrescribió ni eliminó ningún registro.');
      setResultado(null); setCopiaValidada(null);
    } catch(e) { setMensaje(e.message || 'No se pudo restaurar la copia.'); }
    finally { setOcupado(false); }
  }
  return <div className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Revisar copia para recuperación</div>
    <p className="info-card-sub">Selecciona una copia JSON de datos deportivos. Esta revisión no modifica ningún dato.</p>
    <label>Archivo de copia de seguridad<input type="file" accept=".json,application/json" disabled={ocupado} onChange={revisar}/></label>
    {ocupado && <p role="status">Comprobando copia…</p>}
    {mensaje && <p role="alert">{mensaje}</p>}
    {resultado && <div role="status">
      <strong>{({partidos:'Partidos',clasificacion:'Clasificaciones',avisos:'Avisos',eventos_club:'Eventos del club',entrenamientos_calendario:'Entrenamientos',medallas_jugadores:'Medallas de jugadores'})[resultado.coleccion] || resultado.coleccion}</strong>
      <p>Registros existentes que se conservarán: {resultado.existentes.length}</p>
      <p>Registros ausentes: {resultado.ausentes.length}</p>
      {resultado.ausentes.length > 0 && <details><summary>Ver identificadores ausentes</summary>{resultado.ausentes.map(id => <div key={id} style={{overflowWrap:'anywhere'}}>{id}</div>)}</details>}
      <p className="info-card-sub">Revisión finalizada. No se ha restaurado ni sobrescrito ningún registro.</p>
      {resultado.ausentes.length > 0 && <button type="button" disabled={ocupado || !copiaValidada?.huellaCopia} onClick={restaurar}>{ocupado ? 'Restaurando…' : 'Restaurar solo registros ausentes'}</button>}
    </div>}
  </div>;
}

function PanelRevisionAsistencia({ perfiles }) {
  const [id,setId]=useState('');
  const [datos,setDatos]=useState(null);
  const [error,setError]=useState('');
  const [ocupado,setOcupado]=useState(false);
  async function consultar(){
    setOcupado(true);setDatos(null);setError('');setConfirmado('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'revisar-vinculo-asistencia',perfilId:id}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
      const data=await response.json();
      if(!response.ok||!data.ok||data.soloLectura!==true||!Array.isArray(data.candidatos))throw new Error(data.error||'No se pudo revisar el historial.');
      setDatos(data.candidatos);
    }catch(e){setError(e.message);}
    finally{setOcupado(false);}
  }
  const [confirmado,setConfirmado]=useState('');
  async function vincular(registroId){
    if(ocupado||confirmado!==registroId||!id)return;
    setOcupado(true);setError('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'confirmar-vinculo-asistencia',perfilId:id,registroId,identidadComprobada:true})});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||'No se pudo vincular.');
      setDatos(actual=>actual.filter(d=>d.id!==registroId));
      setConfirmado('');
    }catch(e){setError(e.message);}
    finally{setOcupado(false);}
  }
  return <section className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Revisión de asistencias históricas</div>
    <p className="info-card-sub">La búsqueda es de solo lectura. Vincula únicamente después de verificar la identidad.</p>
    <label>Jugador<select className="field-input" value={id} disabled={ocupado} onChange={e=>{setId(e.target.value);setDatos(null);setError('');setConfirmado('');}}><option value="">Seleccionar jugador</option>{(Array.isArray(perfiles)?perfiles:[]).filter(p=>p?.rol==='Jugador'&&p.id).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria||'Sin categoría'}</option>)}</select></label>
    <button type="button" className="btn-primary" disabled={!id||ocupado} onClick={consultar}>{ocupado?'Revisando…':'Buscar posibles coincidencias'}</button>
    {error&&<p role="alert">{error}</p>}
    {datos&&<div className="info-card-sub"><p>{datos.length} posibles coincidencias pendientes de verificar.</p>{datos.map(d=><div key={d.id} style={{padding:8,borderBottom:'1px solid rgba(202,170,53,.25)'}}>{d.fecha||'Sin fecha'} · {d.tipo==='partido'?'Partido':'Entrenamiento'} · {({asistio:'Asistió',falto:'Faltó',justificada:'Justificada',retraso:'Llegó tarde'})[d.estado]||'Sin estado'}<div style={{marginTop:8}}><label><input type="checkbox" disabled={ocupado} checked={confirmado===d.id} onChange={e=>setConfirmado(e.target.checked?d.id:'')}/> He comprobado la identidad con documentación o registros fiables, no solo el nombre.</label><button type="button" className="btn-rsvp" disabled={ocupado||confirmado!==d.id} onClick={()=>vincular(d.id)}>Confirmar vínculo individual</button></div></div>)}<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setDatos(null);setConfirmado('');}}>Cerrar revisión</button></div>}
  </section>;
}


function ConfirmacionCuotasDirectiva({perfilId,solicitudId}){
  const [correo,setCorreo]=useState('');
  const [confirmado,setConfirmado]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [codigo,setCodigo]=useState('');
  const [mensaje,setMensaje]=useState('');
  async function preparar(){
    if(ocupado||!confirmado||!correo.trim()||codigo)return;
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'preparar-confirmacion-cuotas-familiar',perfilId,solicitudId,correo:correo.trim(),confirmacion:true})});
      const data=await res.json();
      if(!res.ok||!data.ok||!/^[a-f0-9]{48}$/.test(data.codigo||''))throw new Error(data.error||'No se pudo preparar la confirmación.');
      setCodigo(data.codigo);setCorreo('');setConfirmado(false);
    }catch(e){setMensaje(e.message);}finally{setOcupado(false);}
  }
  return <details className="card form-box" onToggle={e=>{if(!e.currentTarget.open){setCodigo('');setCorreo('');setConfirmado(false);setMensaje('');}}}>
    <summary>Confirmar destinatario económico familiar (pruebas)</summary>
    <p className="info-card-sub">Comprueba presencialmente la identidad del representante y su cuenta de correo verificada. Entrega el identificador y el código únicamente a esa persona. Esta operación no concede acceso a fichas ni envía correos.</p>
    {!codigo&&<><label>Correo de la cuenta del familiar<input type="email" autoComplete="off" maxLength={254} className="field-input" value={correo} disabled={ocupado} onChange={e=>{setCorreo(e.target.value);setConfirmado(false);}}/></label><label><input type="checkbox" checked={confirmado} disabled={ocupado} onChange={e=>setConfirmado(e.target.checked)}/> He comprobado documentalmente al representante y la titularidad de su cuenta.</label><button type="button" className="btn-primary" disabled={ocupado||!confirmado||!correo.trim()} onClick={preparar}>{ocupado?'Comprobando…':'Generar código privado'}</button></>}
    {codigo&&<div style={{overflowWrap:'anywhere'}}><p>Identificador: <strong>{perfilId}</strong></p><p>Código privado (24 horas): <strong>{codigo}</strong></p><p>Entrégalo por un canal privado al representante verificado. No lo compartas con grupos. No se volverá a mostrar al cerrar.</p><button type="button" className="btn-rsvp" onClick={()=>setCodigo('')}>Ocultar código</button></div>}
    {mensaje&&<p role="status">{mensaje}</p>}
  </details>;
}
function MarcadorManualAltamira({categoria,partidos}){
  const lista=(Array.isArray(partidos)?partidos:[]).filter(p=>p&&normalizarCategoria(p.categoria||'')===normalizarCategoria(categoria||'')&&p.estado==='por-jugar'&&!/descans/i.test(String(p.rival||'')+' '+String(p.condicion||''))&&!p.estadoFederativoEspecial);
  const [partido,setPartido]=useState(null);
  const [eventos,setEventos]=useState([]);
  const goles=[0,1].map(e=>eventos.filter(v=>v.equipo===e&&v.tipo==='gol').length);
  function registrar(tipo,equipo){const t=Math.floor((acumulado+(inicio===null?0:Math.max(0,Date.now()-inicio)))/1000);setEventos(v=>[...v,{tipo,equipo,segundos:t}]);}
  function corregirGol(equipo){setEventos(v=>{const i=v.map(x=>x.tipo==='gol'&&x.equipo===equipo).lastIndexOf(true);return i<0?v:v.filter((_,j)=>j!==i);});}

  const [estado,setEstado]=useState('preparado');
  const [acumulado,setAcumulado]=useState(0);
  const [inicio,setInicio]=useState(null);
  const [ahora,setAhora]=useState(Date.now);
  React.useEffect(()=>{if(inicio===null)return;const id=setInterval(()=>setAhora(Date.now()),250);return ()=>clearInterval(id);},[inicio]);
  const segundos=Math.floor((acumulado+(inicio===null?0:Math.max(0,ahora-inicio)))/1000);
  const reloj=String(Math.floor(segundos/60)).padStart(2,'0')+':'+String(segundos%60).padStart(2,'0');
  function arrancar(){const t=Date.now();setAhora(t);setInicio(t);setEstado('jugando');}
  function detener(s){if(inicio!==null)setAcumulado(v=>v+Math.max(0,Date.now()-inicio));setInicio(null);setEstado(s);}

  return <details className="card form-box"><summary style={{color:'#f4d36a',fontWeight:800}}>🔴 Marcador manual · {categoria}</summary><p>Control local de prueba. No se retransmite a otros usuarios ni modifica FFCV.</p>{estado==='preparado'&&<select className="field-input" defaultValue="" onChange={e=>{setPartido(e.target.value===''?null:lista[Number(e.target.value)]);setEventos([]);}}><option value="">Selecciona un encuentro</option>{lista.map((p,i)=><option key={i} value={String(i)}>{p.fecha} · {p.rival}</option>)}</select>}{partido&&<><h3 style={{color:'#f4d36a',textAlign:'center'}}>Altamira {goles[0]} – {goles[1]} {partido.rival}</h3><div style={{fontSize:32,fontWeight:900,color:'#f4d36a',textAlign:'center',fontVariantNumeric:'tabular-nums'}} aria-label="Tiempo transcurrido">{reloj}</div><small>Cronómetro acumulado manual · no oficial</small><p role="status">{({preparado:'Sin iniciar',jugando:'En juego',descanso:'Descanso',finalizado:'Finalizado provisional'})[estado]}</p>{estado==='jugando'&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{goles.map((g,i)=><div key={i}><strong>{i===0?'Altamira':'Rival'}</strong><button type="button" className="btn-secondary" onClick={()=>registrar('gol',i)}>+ Gol</button><button type="button" className="btn-secondary" disabled={!g} onClick={()=>corregirGol(i)}>− Corregir gol</button><button type="button" className="btn-secondary" onClick={()=>registrar('amarilla',i)}>🟨 Amarilla</button><button type="button" className="btn-secondary" onClick={()=>registrar('roja',i)}>🟥 Roja</button></div>)}</div>}<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{['preparado','descanso'].includes(estado)&&<button type="button" className="btn-primary" onClick={arrancar}>{estado==='descanso'?'Reanudar':'Iniciar'}</button>}{estado==='jugando'&&<button type="button" className="btn-secondary" onClick={()=>detener('descanso')}>Descanso</button>}{['jugando','descanso'].includes(estado)&&<button type="button" className="btn-secondary" onClick={()=>detener('finalizado')}>Finalizar</button>}{estado==='finalizado'&&<button type="button" className="btn-secondary" onClick={()=>{setEstado('preparado');setPartido(null);setEventos([]);setInicio(null);setAcumulado(0);}}>Nuevo encuentro</button>}</div><div style={{marginTop:12}}><h4 style={{color:'#f4d36a'}}>Compartir actualización del encuentro</h4><p>Envío manual a familiares y aficionados. No es una retransmisión automática.</p><a className="btn-secondary" target="_blank" rel="noopener noreferrer" href={'https://wa.me/?text='+encodeURIComponent(['ALTAMIRA · Marcador provisional',categoria,'Altamira '+goles[0]+' – '+goles[1]+' '+partido.rival,reloj+' · '+estado,...eventos.slice(-5).map(v=>Math.floor(v.segundos/60)+"' "+({gol:'Gol',amarilla:'Amarilla',roja:'Roja'})[v.tipo]+' · '+(v.equipo===0?'Altamira':partido.rival)),'Información no oficial FFCV'].join('\n'))}>Enviar actualización por WhatsApp</a></div>{estado==='finalizado'&&<section style={{padding:12,border:'1px solid #caaa35',borderRadius:12,marginTop:12}}><h3 style={{color:'#f4d36a',textAlign:'center'}}>🏁 Resumen final provisional</h3><p>{categoria} · {partido.fecha} · Jornada {partido.jornada||'sin confirmar'}</p><strong>Altamira {goles[0]} – {goles[1]} {partido.rival}</strong><p>{goles[0]>goles[1]?'Victoria':goles[0]<goles[1]?'Derrota':'Empate'} provisional · Tiempo registrado: {reloj}</p>{[0,1].map(e=><p key={e}>{e===0?'Altamira':partido.rival}: ⚽ {goles[e]} · 🟨 {eventos.filter(v=>v.equipo===e&&v.tipo==='amarilla').length} · 🟥 {eventos.filter(v=>v.equipo===e&&v.tipo==='roja').length}</p>)}<button type="button" className="btn-secondary" onClick={()=>{const texto=['ALTAMIRA · Resumen final provisional',categoria+' · '+partido.fecha,'Altamira '+goles[0]+' – '+goles[1]+' '+partido.rival,'Tiempo registrado: '+reloj,...eventos.map(v=>String(Math.floor(v.segundos/60)).padStart(2,'0')+':'+String(v.segundos%60).padStart(2,'0')+' · '+v.tipo+' · '+(v.equipo===0?'Altamira':partido.rival)),'No oficial FFCV'].join('\n');const blob=new Blob([texto],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const enlace=document.createElement('a');enlace.href=url;enlace.download='altamira-resumen-partido.txt';document.body.appendChild(enlace);enlace.click();enlace.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Descargar resumen completo</button><small> Descarga antes de cerrar o iniciar otro encuentro. No se guarda en Firebase.</small></section>}<section style={{marginTop:12}}><h4 style={{color:'#f4d36a'}}>Cronología provisional</h4>{!eventos.length&&<p>Sin incidencias registradas.</p>}{eventos.map((v,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 0',borderBottom:'1px solid #547092'}}><strong>{String(Math.floor(v.segundos/60)).padStart(2,'0')}:{String(v.segundos%60).padStart(2,'0')}</strong><span style={{flex:1}}>{({gol:'⚽ Gol',amarilla:'🟨 Amarilla',roja:'🟥 Roja'})[v.tipo]} · {v.equipo===0?'Altamira':partido.rival}</span>{estado==='jugando'&&<button type="button" className="btn-secondary" onClick={()=>setEventos(x=>x.filter((_,j)=>j!==i))}>Retirar</button>}</div>)}</section></>}</details>;
}

function EquiposFavoritosAltamira({uid}){
  const equipos=['Benjamín','Alevín','Juvenil','Promoción Valenta'];
  const clave='altamira:favoritos:'+uid;
  const [favoritos,setFavoritos]=useState(()=>{try{const v=JSON.parse(localStorage.getItem(clave)||'[]');return Array.isArray(v)?equipos.filter(e=>v.includes(e)):[];}catch{return [];}});
  const [mensaje,setMensaje]=useState('');
  function alternar(e){const siguiente=favoritos.includes(e)?favoritos.filter(x=>x!==e):[...favoritos,e];try{localStorage.setItem(clave,JSON.stringify(siguiente));setFavoritos(siguiente);setMensaje('Preferencias guardadas en este dispositivo.');}catch{setMensaje('No se pudieron guardar las preferencias.');}}
  return <details className="card form-box"><summary style={{color:'#f4d36a',fontWeight:800}}>⭐ Mis equipos favoritos</summary><p>Elige las categorías que animas. Esta preferencia no concede permisos ni activa avisos.</p><div style={{display:'grid',gap:8}}>{equipos.map(e=><button key={e} type="button" className="btn-rsvp" aria-pressed={favoritos.includes(e)} onClick={()=>alternar(e)}>{favoritos.includes(e)?'★':'☆'} {e}</button>)}</div><p role="status">{mensaje}</p><small>Preferencias privadas de esta cuenta en este navegador.</small></details>;
}

function ConfirmacionCuotasFamiliar(){
  const [perfilId,setPerfilId]=useState('');
  const [codigo,setCodigo]=useState('');
  const [confirmado,setConfirmado]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function aceptar(e){
    e.preventDefault();
    if(ocupado||!confirmado||!perfilId.trim()||!/^[a-f0-9]{48}$/.test(codigo.trim()))return;
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión con tu propia cuenta verificada.');
      const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'aceptar-confirmacion-cuotas-familiar',perfilId:perfilId.trim(),codigo:codigo.trim(),confirmacion:true})});
      const data=await res.json();
      if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo confirmar.');
      setMensaje('Confirmación registrada. No se concede acceso a fichas de jugadores.');
      setCodigo('');setPerfilId('');setConfirmado(false);
    }catch(e){setMensaje(e.message);}finally{setOcupado(false);}
  }
  return <details className="card form-box" onToggle={e=>{if(!e.currentTarget.open){setCodigo('');setPerfilId('');setConfirmado(false);setMensaje('');}}}>
    <summary>Confirmar comunicaciones económicas como familiar (pruebas)</summary>
    <p className="info-card-sub">Solo si Directiva te ha entregado personalmente un código privado y has iniciado sesión con tu propia cuenta verificada. La confirmación es exclusivamente para recibir comunicaciones económicas privadas del club.</p>
    <form onSubmit={aceptar} autoComplete="off" style={{display:'grid',gap:8}}>
      <label>Identificador facilitado por Directiva<input className="field-input" required maxLength={180} value={perfilId} disabled={ocupado} onChange={e=>{setPerfilId(e.target.value);setConfirmado(false);}}/></label>
      <label>Código privado<input type="password" className="field-input" required maxLength={48} autoComplete="off" value={codigo} disabled={ocupado} onChange={e=>{setCodigo(e.target.value);setConfirmado(false);}}/></label>
      <label><input type="checkbox" checked={confirmado} disabled={ocupado} onChange={e=>setConfirmado(e.target.checked)}/> Acepto recibir comunicaciones económicas privadas para la autorización indicada.</label>
      <button type="submit" className="btn-primary" disabled={ocupado||!confirmado||!perfilId.trim()||!/^[a-f0-9]{48}$/.test(codigo.trim())}>{ocupado?'Comprobando…':'Confirmar autorización'}</button>
    </form>
    {mensaje&&<p role="status">{mensaje}</p>}
  </details>;
}

function ConsentimientoMentoriaDirectiva({perfilId,solicitudId,estadoSolicitud,deshabilitado}){
  const [temporada,setTemporada]=useState(()=>{const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const y=Number(hoy.slice(0,4))-(Number(hoy.slice(5,7))<7?1:0);return y+'/'+String(y+1).slice(-2);});
  const [operacion,setOperacion]=useState('registrar');
  const [fechaConsentimiento,setFechaConsentimiento]=useState('');
  const [fechaCaducidad,setFechaCaducidad]=useState(()=>String(Number(temporada.slice(0,4))+1)+'-06-30');
  const [estadoRegistro,setEstadoRegistro]=useState(null);
  const [evidencia,setEvidencia]=useState(false);
  const [voluntad,setVoluntad]=useState(false);
  const [confirmacion,setConfirmacion]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  const registrar=operacion==='registrar';
  const bloqueado=ocupado||deshabilitado;
  const listo=!bloqueado&&/^20\d{2}\/\d{2}$/.test(temporada)&&confirmacion&&(!registrar||(estadoSolicitud==='aprobada_sin_acceso'&&(!estadoRegistro||estadoRegistro.estado==='sin_registro')&&evidencia&&voluntad&&fechaConsentimiento&&fechaCaducidad&&fechaConsentimiento<=fechaCaducidad));
  function limpiarConfirmaciones(){setConfirmacion(false);setEvidencia(false);setVoluntad(false);setMensaje('');}
  async function consultar(){
    if(bloqueado||!/^20\d{2}\/\d{2}$/.test(temporada))return;
    setOcupado(true);setMensaje('');setEstadoRegistro(null);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión con tu cuenta verificada.');
      const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'consentimiento-mentoria-directiva',perfilId,solicitudId,temporada}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
      const data=await res.json();
      if(!res.ok||!data.ok||data.participacionHabilitada!==false)throw new Error(data.error||'No se pudo consultar.');
      setEstadoRegistro({estado:data.estado,caducidad:data.fechaCaducidad||''});
      setConfirmacion(false);
    }catch(e){setMensaje(e.message||'No se pudo consultar.');}
    finally{setOcupado(false);}
  }
  async function guardar(){
    if(!listo)return;
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión con tu cuenta verificada.');
      const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:registrar?'registrar-consentimiento-mentoria':'revocar-consentimiento-mentoria',perfilId,solicitudId,temporada,confirmacion:true,...(registrar?{fechaConsentimiento,fechaCaducidad,evidenciaVerificada:evidencia,participacionVoluntaria:voluntad}:{})})});
      const data=await res.json();
      if(!res.ok||!data.ok||data.participacionHabilitada!==false)throw new Error(data.error||'No se pudo confirmar la operación.');
      setMensaje(registrar?'Autorización registrada. Ya se puede solicitar la validación deportiva por Directiva.':'Consentimiento revocado. No se han concedido accesos.');
      setEstadoRegistro({estado:registrar?'registrado':'revocado',caducidad:registrar?fechaCaducidad:''});setFechaConsentimiento('');
    }catch(e){setMensaje(e.message||'No se pudo completar la operación.');}
    finally{setOcupado(false);setConfirmacion(false);setEvidencia(false);setVoluntad(false);}
  }
  return <details className="card form-box">
    <summary>Consentimiento familiar de mentoría (pruebas)</summary>
    <p className="info-card-sub">Comprueba el consentimiento específico y fechado del representante legal y la voluntad del jugador. Una autorización vigente permite a Directiva validar la participación grupal supervisada. No adjuntes documentos ni firmas.</p>
    <label>Operación<select className="field-input" value={operacion} disabled={bloqueado} onChange={e=>{setOperacion(e.target.value);limpiarConfirmaciones();}}><option value="registrar" disabled={estadoSolicitud!=='aprobada_sin_acceso'}>Registrar consentimiento</option><option value="revocar">Revocar consentimiento</option></select></label>
    <label>Temporada<input className="field-input" value={temporada} maxLength={7} placeholder="2026/27" disabled={bloqueado} onChange={e=>{setTemporada(e.target.value);setEstadoRegistro(null);setFechaCaducidad(/^20\d{2}\/\d{2}$/.test(e.target.value)?String(Number(e.target.value.slice(0,4))+1)+'-06-30':'');limpiarConfirmaciones();}}/></label>
    <button type="button" className="btn-rsvp" disabled={bloqueado||!/^20\d{2}\/\d{2}$/.test(temporada)} onClick={consultar}>Consultar autorización de la temporada</button>
    {estadoRegistro&&<p role="status">{({sin_registro:'No consta autorización registrada',registrado:'Autorización registrada (la participación se valida por separado)',caducado:'Autorización caducada',revocado:'Autorización revocada',no_disponible:'Autorización no disponible'})[estadoRegistro.estado]||'Estado no reconocido'}{estadoRegistro.caducidad?' · Caducidad: '+estadoRegistro.caducidad:''}</p>}
    {registrar&&<><label>Fecha del consentimiento<input className="field-input" type="date" value={fechaConsentimiento} disabled={bloqueado} onChange={e=>{setFechaConsentimiento(e.target.value);limpiarConfirmaciones();}}/></label><label>Fecha de caducidad<input className="field-input" type="date" min={fechaConsentimiento||undefined} value={fechaCaducidad} disabled={bloqueado} onChange={e=>{setFechaCaducidad(e.target.value);limpiarConfirmaciones();}}/></label>
    <label><input type="checkbox" checked={evidencia} disabled={bloqueado} onChange={e=>{setEvidencia(e.target.checked);setConfirmacion(false);}}/> He comprobado la autorización expresa, específica y fechada del representante legal.</label>
    <label><input type="checkbox" checked={voluntad} disabled={bloqueado} onChange={e=>{setVoluntad(e.target.checked);setConfirmacion(false);}}/> He comprobado que la participación es voluntaria.</label></>}
    <label><input type="checkbox" checked={confirmacion} disabled={bloqueado} onChange={e=>setConfirmacion(e.target.checked)}/> Confirmo {registrar?'el registro documental':'la revocación'} de esta temporada.</label>
    <button type="button" className="btn-primary" disabled={!listo} onClick={guardar}>{ocupado?'Guardando…':registrar?'Registrar consentimiento':'Revocar consentimiento'}</button>
    {mensaje&&<p role="status">{mensaje}</p>}
  </details>;
}

function PanelSolicitudesFamiliares({perfiles}){
  const [id,setId]=useState('');
  const [lista,setLista]=useState(null);
  const [revision,setRevision]=useState('');
  const [finalidad,setFinalidad]=useState('asistencia');
  const [confirmado,setConfirmado]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  const [solicitudes,setSolicitudes]=useState(null);
  const [decision,setDecision]=useState(null);
  async function resolver(){
    if(ocupado||!id||!decision?.confirmada)return;
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'resolver-solicitud-familiar',perfilId:id,solicitudId:decision.id,decision:decision.accion,confirmacion:true})});
      const data=await res.json();
      if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo resolver.');
      setSolicitudes(prev=>prev?.map(c=>c.id===decision.id?{...c,estado:data.estado}:c));
      setMensaje('Resolución registrada. No concede acceso familiar.');
    }catch(e){setMensaje(e.message);setSolicitudes(null);}
    finally{setOcupado(false);setDecision(null);}
  }
  async function consultarSolicitudes(){
    if(ocupado||!id)return;
    setOcupado(true);setMensaje('');setSolicitudes(null);setDecision(null);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'solicitudes-familiares-directiva',perfilId:id}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
      const data=await res.json();
      if(!res.ok||!data.ok||!Array.isArray(data.solicitudes))throw new Error(data.error||'No se pudo consultar.');
      setSolicitudes(data.solicitudes);
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  async function operar(guardar){
    if(ocupado||!id||(guardar&&(!revision||!confirmado)))return;
    setOcupado(true);setMensaje('');setConfirmado(false);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
      if(guardar){
        const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers,body:JSON.stringify({action:'registrar-solicitud-autorizacion-familiar',perfilId:id,revisionId:revision,finalidad,confirmacion:true})});
        const data=await res.json();
        if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo registrar.');
        setSolicitudes(null);setDecision(null);setMensaje('Solicitud pendiente de revisión. No se ha concedido acceso.');setRevision('');return;
      }
      setLista(null);setRevision('');
      const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'revisiones-representacion-directiva',perfilId:id}),{cache:'no-store',credentials:'same-origin',headers});
      const data=await res.json();
      if(!res.ok||!data.ok||!Array.isArray(data.revisiones))throw new Error(data.error||'No se pudo consultar.');
      setLista(data.revisiones);
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  return <section className="card form-box">
    <div className="info-card-title">Solicitudes de autorización familiar</div>
    <p className="info-card-sub">Solo Directiva. Registrar o aprobar una solicitud interna no concede permisos ni sustituye el consentimiento específico y documentado del representante legal.</p>
    <label>Jugador<select className="field-input" disabled={ocupado} value={id} onChange={e=>{setId(e.target.value);setSolicitudes(null);setDecision(null);setLista(null);setRevision('');setConfirmado(false);setMensaje('');}}><option value="">Seleccionar jugador</option>{(Array.isArray(perfiles)?perfiles:[]).filter(p=>p?.rol==='Jugador'&&p.id).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria}</option>)}</select></label>
    <button type="button" className="btn-primary" disabled={ocupado||!id} onClick={()=>operar(false)}>Consultar revisiones</button>
    {lista&&<div>{!lista.length&&<p>No hay revisiones disponibles.</p>}<label>Representante y revisión<select className="field-input" disabled={ocupado} value={revision} onChange={e=>{setRevision(e.target.value);setConfirmado(false);}}><option value="">Seleccionar revisión</option>{lista.map(c=><option key={c.id} value={c.id}>{c.nombre} · {c.relacion} · {String(c.fecha||'').slice(0,10)}</option>)}</select></label><label>Finalidad<select className="field-input" disabled={ocupado} value={finalidad} onChange={e=>{setFinalidad(e.target.value);setConfirmado(false);}}><option value="asistencia">Consulta de asistencia</option><option value="comunicaciones_deportivas">Comunicaciones deportivas</option><option value="desplazamientos">Desplazamientos deportivos</option><option value="derechos_imagen">Derechos de imagen</option><option value="mentoria_deportiva">Mentoría deportiva grupal (revisión documental)</option><option value="torneos_amistosos">Torneos y amistosos</option><option value="comunicaciones_economicas">Comunicaciones económicas privadas</option></select></label><label><input type="checkbox" disabled={ocupado||!revision} checked={confirmado} onChange={e=>setConfirmado(e.target.checked)}/> Confirmo que procede tramitar esta solicitud específica.</label><button type="button" className="btn-rsvp" disabled={ocupado||!revision||!confirmado} onClick={()=>operar(true)}>Registrar solicitud</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setLista(null);setRevision('');setConfirmado(false);}}>Ocultar datos</button></div>}
    <button type="button" className="btn-primary" disabled={ocupado||!id} onClick={consultarSolicitudes}>Consultar solicitudes registradas</button>
    {solicitudes&&<div>{!solicitudes.length&&<p>No hay solicitudes registradas.</p>}{solicitudes.map(c=><div key={c.id}><strong>{({asistencia:'Asistencia',comunicaciones_deportivas:'Comunicaciones deportivas',desplazamientos:'Desplazamientos deportivos',derechos_imagen:'Derechos de imagen',mentoria_deportiva:'Mentoría deportiva grupal',torneos_amistosos:'Torneos y amistosos',comunicaciones_economicas:'Comunicaciones económicas privadas'})[c.finalidad]||'Finalidad no reconocida'}</strong>{c.finalidad==='comunicaciones_economicas'&&<p role="note">La resolución administrativa no verifica el correo del familiar ni habilita el envío de recordatorios económicos.</p>}{c.finalidad==='comunicaciones_economicas'&&c.estado==='aprobada_sin_acceso'&&<ConfirmacionCuotasDirectiva key={id+':'+c.id} perfilId={id} solicitudId={c.id}/>}{c.finalidad==='mentoria_deportiva'&&['aprobada_sin_acceso','revocada'].includes(c.estado)&&<ConsentimientoMentoriaDirectiva key={id+':'+c.id} perfilId={id} solicitudId={c.id} estadoSolicitud={c.estado} deshabilitado={ocupado}/>}<p>{({pendiente_revision:'Pendiente de revisión',aprobada_sin_acceso:'Aprobada sin acceso',denegada:'Denegada',revocada:'Revocada'})[c.estado]||'Estado no reconocido'}</p>{(c.estado==='pendiente_revision'?['aprobar','denegar','revocar']:c.estado==='aprobada_sin_acceso'?['revocar']:[]).map(accion=><button key={accion} type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>setDecision({id:c.id,accion,confirmada:false})}>{({aprobar:'Aprobar',denegar:'Denegar',revocar:'Revocar'})[accion]}</button>)}{decision?.id===c.id&&<div><label><input type="checkbox" disabled={ocupado} checked={decision.confirmada} onChange={e=>setDecision({...decision,confirmada:e.target.checked})}/> Confirmo la decisión de {decision.accion} esta solicitud. No concede acceso.</label><button type="button" className="btn-primary" disabled={ocupado||!decision.confirmada} onClick={resolver}>Confirmar resolución</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>setDecision(null)}>Cancelar</button></div>}</div>)}<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setSolicitudes(null);setDecision(null);}}>Ocultar solicitudes</button></div>}
    {mensaje&&<p role="status">{mensaje}</p>}
  </section>;
}

function PanelRepresentacionLegal({perfiles}){
  const [id,setId]=useState('');
  const [lista,setLista]=useState(null);
  const [confirmado,setConfirmado]=useState('');
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(c){
    if(ocupado||!id||(c&&confirmado!==c.id))return;
    setOcupado(true);setMensaje('');setConfirmado('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
      if(c){
        const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers,body:JSON.stringify({action:'registrar-revision-representacion',perfilId:id,contactoId:c.id,nombre:c.nombre,telefono:c.telefono,relacion:c.relacion,confirmacion:true})});
        const data=await res.json();
        if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo registrar.');
        setMensaje('Revisión registrada. No se ha concedido acceso.');
        setLista(null);return;
      }
      const consultar=async tipo=>{
        const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo,perfilId:id}),{cache:'no-store',credentials:'same-origin',headers});
        const data=await res.json();
        if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo consultar.');
        return data;
      };
      const principal=await consultar('contacto-tutor-directiva');
      const adicionales=await consultar('familiares-adicionales-directiva');
      setLista([...(principal.contacto?[{...principal.contacto,id:'principal'}]:[]),...(Array.isArray(adicionales.contactos)?adicionales.contactos:[])].filter(c=>c.verificado===true&&['madre','padre','tutor_legal'].includes(c.relacion)));
    }catch(e){setMensaje(e.message);setLista(null);}
    finally{setOcupado(false);}
  }
  return <section className="card form-box">
    <div className="info-card-title">Revisión de representación legal</div>
    <p className="info-card-sub">Solo Directiva. Comprueba previamente la fecha de nacimiento y la documentación de representación. No concede acceso familiar.</p>
    <label>Jugador<select className="field-input" disabled={ocupado} value={id} onChange={e=>{setId(e.target.value);setLista(null);setConfirmado('');setMensaje('');}}><option value="">Seleccionar jugador</option>{(Array.isArray(perfiles)?perfiles:[]).filter(p=>p?.rol==='Jugador'&&p.id).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria}</option>)}</select></label>
    <button type="button" className="btn-primary" disabled={ocupado||!id} onClick={()=>operar(null)}>Consultar representantes</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {lista&&<div>{!lista.length&&<p>No hay contactos verificados aptos para revisión.</p>}{lista.map(c=><div key={c.id}><strong>{c.nombre}</strong><p>{c.telefono} · {({madre:'Madre',padre:'Padre',tutor_legal:'Tutor legal'})[c.relacion]}</p><label><input type="checkbox" checked={confirmado===c.id} disabled={ocupado} onChange={e=>setConfirmado(e.target.checked?c.id:'')}/> He comprobado la documentación vigente de representación legal.</label><button type="button" className="btn-rsvp" disabled={ocupado||confirmado!==c.id} onClick={()=>operar(c)}>Registrar revisión</button></div>)}<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setLista(null);setConfirmado('');}}>Ocultar datos</button></div>}
  </section>;
}

function PanelComprobacionEdad({perfiles}){
  const [id,setId]=useState('');
  const [fecha,setFecha]=useState('');
  const [confirmado,setConfirmado]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function guardar(){
    if(ocupado||!id||!fecha||!confirmado)return;
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'comprobar-edad-directiva',perfilId:id,fechaComprobada:fecha,confirmacion:true})});
      const data=await res.json();
      if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo registrar la comprobación.');
      setMensaje('Comprobación documental registrada.');
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);setFecha('');setConfirmado(false);}
  }
  return <section className="card form-box">
    <div className="info-card-title">Comprobación documental de edad</div>
    <p className="info-card-sub">Introduce únicamente la fecha comprobada presencialmente. No adjuntes documentos de identidad. Esta revisión no concede acceso familiar.</p>
    <label>Jugador<select className="field-input" disabled={ocupado} value={id} onChange={e=>{setId(e.target.value);setFecha('');setConfirmado(false);setMensaje('');}}><option value="">Seleccionar jugador</option>{(Array.isArray(perfiles)?perfiles:[]).filter(p=>p?.rol==='Jugador'&&p.id).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria}</option>)}</select></label>
    <label>Fecha comprobada<input className="field-input" type="date" disabled={ocupado||!id} value={fecha} max={new Date().toISOString().slice(0,10)} onChange={e=>{setFecha(e.target.value);setConfirmado(false);setMensaje('');}}/></label>
    <label><input type="checkbox" disabled={ocupado||!id||!fecha} checked={confirmado} onChange={e=>setConfirmado(e.target.checked)}/> He comprobado la identidad y la fecha de nacimiento mediante documentación válida.</label>
    <button type="button" className="btn-primary" disabled={ocupado||!id||!fecha||!confirmado} onClick={guardar}>Registrar comprobación</button>
    {mensaje&&<p role="status">{mensaje}</p>}
  </section>;
}

function PanelRevisionFamiliares({perfiles}){
  const [id,setId]=useState('');
  const [lista,setLista]=useState(null);
  const [confirmado,setConfirmado]=useState('');
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(c){
    if(ocupado||!id||(c&&confirmado!==c.id))return;
    setOcupado(true);setMensaje('');setConfirmado('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
      if(c){
        const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers,body:JSON.stringify({action:'revisar-familiar-adicional',perfilId:id,contactoId:c.id,decision:c.verificado?'revocar':'verificar',confirmacion:true,nombre:c.nombre,telefono:c.telefono,relacion:c.relacion})});
        const data=await res.json();
        if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo revisar.');
        setMensaje('Revisión registrada.');
      }
      const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'familiares-adicionales-directiva',perfilId:id}),{cache:'no-store',credentials:'same-origin',headers});
      const data=await res.json();
      if(!res.ok||!data.ok||!Array.isArray(data.contactos))throw new Error('No se pudo actualizar la consulta.');
      setLista(data.contactos);
    }catch(e){setMensaje(e.message);setLista(null);}
    finally{setOcupado(false);}
  }
  return <section className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Revisión de familiares adicionales</div>
    <p className="info-card-sub">Solo Directiva. No concede permisos de acceso.</p>
    <label>Jugador<select className="field-input" disabled={ocupado} value={id} onChange={e=>{setId(e.target.value);setLista(null);setConfirmado('');setMensaje('');}}><option value="">Seleccionar jugador</option>{(Array.isArray(perfiles)?perfiles:[]).filter(p=>p?.rol==='Jugador'&&p.id).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria}</option>)}</select></label>
    <button type="button" className="btn-primary" disabled={!id||ocupado} onClick={()=>operar(null)}>Consultar familiares</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {lista&&<div className="info-card-sub">
      {!lista.length&&<p>No hay familiares adicionales.</p>}
      {lista.map(c=><div key={c.id} style={{padding:8,borderBottom:'1px solid rgba(202,170,53,.25)'}}><strong>{c.nombre}</strong><p>{c.telefono} · {({madre:'Madre',padre:'Padre',tutor_legal:'Tutor legal',otro_familiar:'Otro familiar'})[c.relacion]}</p><p style={{color:c.verificado?'#9fe0b0':'#f4d36a'}}>{c.verificado?'Verificado':'Pendiente de verificar'}</p><label><input type="checkbox" disabled={ocupado} checked={confirmado===c.id} onChange={e=>setConfirmado(e.target.checked?c.id:'')}/>{c.verificado?'Confirmo la revocación.':'He comprobado documentalmente la identidad y relación familiar.'}</label><button type="button" className="btn-rsvp" disabled={ocupado||confirmado!==c.id} onClick={()=>operar(c)}>{c.verificado?'Revocar':'Verificar'}</button></div>)}
      <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setLista(null);setConfirmado('');}}>Ocultar datos</button>
    </div>}
  </section>;
}

function PanelTutoresDirectiva({ perfiles }) {
  const [id,setId]=useState('');
  const [resultado,setResultado]=useState(null);
  const [mensaje,setMensaje]=useState('');
  const [ocupado,setOcupado]=useState(false);
  const jugadores=(Array.isArray(perfiles)?perfiles:[]).filter(p=>p?.rol==='Jugador'&&p.id);
  async function consultar(){
    setOcupado(true);setResultado(null);setMensaje('');setConfirmacion(false);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'contacto-tutor-directiva',perfilId:id}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||'No se pudo consultar.');
      setResultado(data.contacto);
      if(!data.contacto)setMensaje('No hay contacto familiar declarado.');
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  const [confirmacion,setConfirmacion]=useState(false);
  async function revisar(){
    if(!resultado||!confirmacion||ocupado)return;
    const decision=resultado.verificado?'revocar':'verificar';
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'revisar-tutor-directiva',perfilId:id,decision,confirmacion:true,nombre:resultado.nombre,telefono:resultado.telefono,relacion:resultado.relacion})});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||'No se pudo revisar.');
      setResultado(prev=>({...prev,verificado:data.verificado===true}));
      setMensaje(data.verificado?'Revisión registrada. No concede acceso al tutor.':'Verificación revocada.');
    }catch(e){setMensaje(e.message);setResultado(null);}
    finally{setOcupado(false);setConfirmacion(false);}
  }
  return <div className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Contactos familiares privados</div>
    <p className="info-card-sub">Solo Directiva. Consulta individual auditada. Los contactos declarados no acreditan la tutela legal.</p>
    <label>Jugador<select className="field-input" value={id} disabled={ocupado} onChange={e=>{setId(e.target.value);setResultado(null);setMensaje('');setConfirmacion(false);}}><option value="">Seleccionar jugador</option>{jugadores.map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria||'Sin categoría'}</option>)}</select></label>
    <button type="button" className="btn-primary" disabled={!id||ocupado} onClick={consultar}>{ocupado?'Consultando…':'Consultar contacto'}</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {resultado&&<div className="info-card-sub"><p>Nombre: {resultado.nombre}</p><p>Teléfono: {resultado.telefono}</p><p>Relación: {({madre:'Madre',padre:'Padre',tutor_legal:'Tutor legal'})[resultado.relacion]||'No indicada'}</p><p style={{color:resultado.verificado?'#9fe0b0':'#f4d36a'}}>{resultado.verificado?'Revisión documental confirmada':'Pendiente de verificar'}</p><label><input type="checkbox" checked={confirmacion} disabled={ocupado} onChange={e=>setConfirmacion(e.target.checked)}/>{resultado.verificado?'Confirmo que procede revocar esta verificación.':'Confirmo que he comprobado la identidad y la representación legal mediante documentación válida.'}</label><button type="button" className="btn-rsvp" disabled={ocupado||!confirmacion} onClick={revisar}>{resultado.verificado?'Revocar verificación':'Verificar tutor'}</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setResultado(null);setConfirmacion(false);}}>Ocultar datos</button></div>}
  </div>;
}

function PanelInformeAsistencia({ perfilId }) {
  const [temporada,setTemporada]=useState('');
  const ahora=new Date();
  const anioActual=ahora.getFullYear()-(ahora.getMonth()<6?1:0);
  const temporadas=Array.from({length:Math.max(1,anioActual-2026+1)},(_,i)=>{const a=2026+i;return a+'/'+String(a+1).slice(-2);});
  const [informe,setInforme]=useState(null);
  const [error,setError]=useState('');
  const [ocupado,setOcupado]=useState(false);
  async function consultar(){
    setOcupado(true);setError('');setInforme(null);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mi-informe-asistencia',perfilId:String(perfilId),temporada}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
      const data=await response.json();
      if(!response.ok||!data.ok||!data.resumen)throw new Error(data.error||'No se pudo consultar el informe.');
      setInforme(data);
    }catch(e){setError(e.message);}
    finally{setOcupado(false);}
  }
  const r=informe?.resumen;
  const total=r?r.asistio+r.falto+r.justificada+r.retraso:0;
  function imprimirInforme(){
    if(!r)return;
    const ventana=window.open('','_blank');
    if(!ventana){setError('Permite ventanas emergentes para imprimir el informe.');return;}
    ventana.opener=null;
    const doc=ventana.document;
    doc.title='Informe individual de asistencia';
    const agregar=(tag,texto)=>{const el=doc.createElement(tag);el.textContent=String(texto);doc.body.appendChild(el);};
    doc.body.style.cssText='font-family:Arial,sans-serif;color:#102a4b;padding:24px;line-height:1.6';
    agregar('h1','C.D. Rafael Altamira Picanya');
    agregar('h2','Informe individual de asistencia');
    agregar('p','Temporada: '+(informe.temporada||'Todas'));
    agregar('p','Fecha de consulta: '+new Date().toLocaleDateString('es-ES'));
    agregar('p','Sesiones contabilizadas: '+total);
    agregar('p','Asistencias: '+r.asistio);
    agregar('p','Faltas: '+r.falto);
    agregar('p','Ausencias justificadas: '+r.justificada);
    agregar('p','Retrasos: '+r.retraso);
    const sesionesConsideradas = r.asistio+r.falto+r.retraso;
    agregar('p','Sesiones consideradas para el porcentaje: '+sesionesConsideradas);
    agregar('p','Asistencia efectiva: '+(sesionesConsideradas?Math.round((r.asistio+r.retraso)/sesionesConsideradas*100)+'%':'Sin sesiones computables'));
    agregar('p','Solo registros vinculados a la ficha. Los retrasos cuentan como presencia.');
    agregar('p','Documento privado de uso personal.');
    const boton=doc.createElement('button');boton.textContent='Imprimir / Guardar como PDF';boton.onclick=()=>ventana.print();doc.body.appendChild(boton);
    const estilo=doc.createElement('style');estilo.textContent='@media print { button { display:none; } }';doc.head.appendChild(estilo);
    ventana.focus();
  }
  return <section className="card">
    <div className="info-card-title"><Shield size={17}/> Mi informe de asistencia</div>
    <p className="info-card-sub">Incluye únicamente registros vinculados a tu ficha. Los históricos pendientes de revisión no aparecen.</p>
    <label>Temporada deportiva<select className="field-input" value={temporada} disabled={ocupado} onChange={e=>{setTemporada(e.target.value);setInforme(null);setError('');}}><option value="">Todas las temporadas</option>{temporadas.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
    <button type="button" className="btn-primary" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Consultar informe'}</button>
    {error&&<p role="alert">{error}</p>}
    {r&&<div className="info-card-sub" style={{display:'grid',gap:8,marginTop:10}}>
      <strong style={{color:'#f4d36a'}}>Asistencia efectiva: {r.asistio+r.falto+r.retraso?Math.round((r.asistio+r.retraso)/(r.asistio+r.falto+r.retraso)*100)+'%':'Sin sesiones computables'}</strong>
      <span>Sesiones consideradas para el porcentaje: {r.asistio+r.falto+r.retraso}</span>
      <span>Temporada: {informe.temporada||'Todas'}</span><span>Sesiones contabilizadas: {total}</span>
      <span style={{color:'#9fe0b0'}}>Asistió: {r.asistio}</span>
      <span style={{color:'#ffaaaa'}}>Faltó: {r.falto}</span>
      <span style={{color:'#a8d5ff'}}>Ausencias justificadas: {r.justificada}</span>
      <span style={{color:'#f4d36a'}}>Retrasos: {r.retraso}</span>
      {r.otros>0&&<span>Registros con estado no reconocido: {r.otros}</span>}
      <p>Los retrasos cuentan como presencia. Las ausencias justificadas se muestran por separado y no penalizan el porcentaje efectivo.</p>
      <button type="button" className="btn-rsvp" onClick={imprimirInforme}>Imprimir / Guardar como PDF</button>
      <button type="button" className="btn-rsvp" onClick={()=>setInforme(null)}>Ocultar informe</button>
    </div>}
  </section>;
}

function PanelFichaPrivada({ perfilId }) {
  const [ficha,setFicha]=useState(null);
  const [mensaje,setMensaje]=useState('');
  const [ocupado,setOcupado]=useState(false);
  async function consultar(){
    setOcupado(true);setMensaje('');setFicha(null);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mi-ficha-privada',perfilId:String(perfilId)}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
      const data=await response.json();
      if(!response.ok||!data.ok||!data.ficha)throw new Error(data.error||'No se pudo consultar la ficha.');
      const consultarEstado=async tipo=>{
        const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo,perfilId:String(perfilId)}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
        const info=await res.json();
        if(!res.ok||!info.ok)throw new Error(info.error||'No se pudo comprobar el estado privado.');
        return info;
      };
      const [edad,permisos]=await Promise.all([consultarEstado('mi-estado-edad'),consultarEstado('mis-permisos-familiares')]);
      setFicha({...data.ficha,edad,permisos});
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  return <section className="card">
    <div className="info-card-title"><Shield size={17}/> Mi ficha privada</div>
    <p className="info-card-sub">Consulta personal de tus datos registrados.</p>
    <button type="button" className="btn-primary" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Consultar mi ficha'}</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {ficha&&<div className="info-card-sub"><p>Nombre: {ficha.nombre||'Sin indicar'}</p><p>Categoría: {ficha.categoria||'Sin indicar'}</p><p>Dorsal: {ficha.dorsal||'Sin indicar'}</p><p>Estado de edad: {({sin_confirmar:'Sin confirmar',adulto_declarado:'Mayor de edad declarado',menor_declarado:'Menor de edad declarado'})[ficha.edad?.estado]||'Sin confirmar'}</p><p>Comprobación documental: {ficha.edad?.edadVerificadaDocumentalmente===true?'Realizada':'Pendiente'}</p><p>Protección reforzada indicada: {ficha.edad?.proteccionReforzada===false?'No':'Sí'}</p><p>Acceso familiar: {ficha.permisos?.accesoFamiliarHabilitado===true?'Habilitado':'No habilitado'}</p>{Object.entries({fichaPrivada:'Ficha privada',asistencia:'Asistencia',documentacion:'Documentación',datosPersonales:'Datos personales'}).map(([clave,nombre])=><p key={clave}>{nombre}: {ficha.permisos?.permisos?.[clave]===true?'Autorizado':'No autorizado'}</p>)}<p>Verificar un contacto no equivale a conceder acceso.</p><button type="button" className="btn-rsvp" onClick={()=>setFicha(null)}>Ocultar ficha</button></div>}
  </section>;
}

function PanelPapeleraFamiliares({perfilId}){
  const [lista,setLista]=useState(null);
  const [confirmado,setConfirmado]=useState('');
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(c){
    if(ocupado||(c&&confirmado!==c.id))return;
    setOcupado(true);setMensaje('');setConfirmado('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
      if(c){
        const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers,body:JSON.stringify({action:'recuperar-familiar-retirado',perfilId,archivoId:c.id,confirmacion:true,autorizacionContacto:true})});
        const data=await res.json();
        if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo recuperar.');
        setLista(prev=>prev.filter(x=>x.id!==c.id));
        setMensaje('Familiar recuperado sin verificar. Actualiza la consulta de familiares activos.');
        return;
      }
      const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mis-familiares-retirados',perfilId}),{cache:'no-store',credentials:'same-origin',headers});
      const data=await res.json();
      if(!res.ok||!data.ok||!Array.isArray(data.contactos))throw new Error(data.error||'No se pudo consultar la papelera.');
      setLista(data.contactos);
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  return <section className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Papelera de familiares</div>
    <p className="info-card-sub">Consulta de los últimos 100 registros archivados. Recuperar no concede permisos ni restablece verificaciones.</p>
    <button type="button" className="btn-primary" disabled={ocupado} onClick={()=>operar(null)}>Consultar papelera</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {lista&&<div className="info-card-sub">
      {!lista.length&&<p>No hay contactos recuperables en esta consulta.</p>}
      {lista.map(c=><div key={c.id} style={{padding:8,borderBottom:'1px solid rgba(202,170,53,.25)'}}><strong>{c.nombre}</strong><p>{c.telefono} · {({madre:'Madre',padre:'Padre',tutor_legal:'Tutor legal',otro_familiar:'Otro familiar'})[c.relacion]}</p><label><input type="checkbox" checked={confirmado===c.id} disabled={ocupado} onChange={e=>setConfirmado(e.target.checked?c.id:'')}/> Confirmo la recuperación y que el familiar autoriza el contacto.</label><button type="button" className="btn-rsvp" disabled={ocupado||confirmado!==c.id} onClick={()=>operar(c)}>Recuperar familiar</button></div>)}
      <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setLista(null);setConfirmado('');setMensaje('');}}>Ocultar papelera</button>
    </div>}
  </section>;
}

function PanelFamiliaresAdicionales({perfilId}){
  const [contactos,setContactos]=useState(null);
  const [editando,setEditando]=useState(null);
  const [nombre,setNombre]=useState('');
  const [telefono,setTelefono]=useState('');
  const [relacion,setRelacion]=useState('madre');
  const [permiso,setPermiso]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(guardar){
    if(ocupado)return;
    setOcupado(true);setMensaje('');setRetirando(null);
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
      if(guardar){
        const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers,body:JSON.stringify({action:editando?'editar-contacto-adicional':'anadir-contacto-adicional',perfilId,nombre,telefono,relacion,autorizacionContacto:permiso,...(editando?{contactoId:editando.id,nombreAnterior:editando.nombre,telefonoAnterior:editando.telefono,relacionAnterior:editando.relacion}:{})})});
        const data=await res.json();
        if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo guardar.');
        setNombre('');setTelefono('');setPermiso(false);setEditando(null);setMensaje('Contacto guardado.');
      }
      const res=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mis-contactos-adicionales',perfilId}),{cache:'no-store',credentials:'same-origin',headers});
      const data=await res.json();
      if(!res.ok||!data.ok||!Array.isArray(data.contactos))throw new Error(guardar?'Contacto guardado, pero no se pudo actualizar la lista.':'No se pudo consultar.');
      setContactos(data.contactos);
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  const [retirando,setRetirando]=useState(null);
  async function retirar(c){
    if(ocupado||retirando!==c.id)return;
    setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'retirar-contacto-adicional',perfilId,contactoId:c.id,nombre:c.nombre,telefono:c.telefono,relacion:c.relacion,confirmacion:true})});
      const data=await res.json();
      if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo retirar.');
      setContactos(prev=>prev.filter(x=>x.id!==c.id));
      setEditando(null);setNombre('');setTelefono('');setPermiso(false);
      setMensaje('Contacto retirado y conservado en archivo privado.');
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);setRetirando(null);}
  }
  const relaciones={madre:'Madre',padre:'Padre',tutor_legal:'Tutor legal',otro_familiar:'Otro familiar'};
  return <section className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Familiares adicionales</div>
    <p className="info-card-sub">Hasta cuatro contactos adicionales al principal. No concede permisos de acceso.</p>
    <button type="button" className="btn-primary" disabled={ocupado} onClick={()=>operar(false)}>Consultar familiares</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {contactos&&<div className="info-card-sub">
      {contactos.map(c=><div key={c.id}><strong>{c.nombre}</strong><p>{relaciones[c.relacion]} · {c.telefono}</p><p>{c.verificado?'Verificado':'Pendiente de verificar'}</p><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setEditando(c);setNombre(c.nombre);setTelefono(c.telefono);setRelacion(c.relacion);setPermiso(false);setMensaje('');}}>Editar familiar</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>setRetirando(c.id)}>Retirar familiar</button>{retirando===c.id&&<div role="group"><p>¿Confirmas retirar a {c.nombre}? Se conservará en archivo privado y perderá su verificación.</p><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>retirar(c)}>Confirmar retirada</button><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>setRetirando(null)}>Cancelar</button></div>}</div>)}
      <p style={{color:"#f4d36a",border:"1px solid #CAAA35",borderRadius:10,padding:10}}>{contactos.length} de 4 contactos adicionales.</p>
      {(editando||contactos.length<4)&&<fieldset disabled={ocupado} style={{border:0,padding:0,display:'grid',gap:8}}>
        <label>Nombre<input className="field-input" value={nombre} maxLength={120} onChange={e=>setNombre(e.target.value)}/></label>
        <label>Teléfono<input className="field-input" type="tel" value={telefono} maxLength={25} onChange={e=>setTelefono(e.target.value)}/></label>
        <div>Relación<RelacionFamiliarAltamira value={relacion} onChange={setRelacion} options={relaciones}/></div>
        <label style={{display:'flex',alignItems:'flex-start',gap:10,textAlign:'left'}}><input style={{width:22,height:22,flex:'0 0 22px',margin:3,accentColor:'#CAAA35'}} type="checkbox" checked={permiso} onChange={e=>setPermiso(e.target.checked)}/> Confirmo que este familiar autoriza el contacto.</label>
        <button type="button" className="btn-rsvp" disabled={!permiso||nombre.trim().length<2||telefono.replace(/[^0-9]/g,'').length<7||ocupado} onClick={()=>operar(true)}>{editando?'Guardar cambios':'Añadir familiar'}</button>{editando&&<button type="button" className="btn-rsvp" onClick={()=>{setEditando(null);setNombre('');setTelefono('');setPermiso(false);}}>Cancelar edición</button>}
      </fieldset>}
      <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setContactos(null);setRetirando(null);setEditando(null);setNombre('');setTelefono('');setPermiso(false);setMensaje('');}}>Ocultar datos</button>
    </div>}
  </section>;
}

function PanelContactoTutor({ perfilId }) {
  const [nombre,setNombre]=useState('');
  const [telefono,setTelefono]=useState('');
  const [relacion,setRelacion]=useState(''); 
  const [permiso,setPermiso]=useState(false);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  useEffect(()=>{
    let activo=true;
    setOcupado(true);
    (async()=>{
      try {
        const token=await auth.currentUser?.getIdToken();
        if(!token) throw new Error('Inicia sesión.');
        const response=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mi-contacto-tutor',perfilId:String(perfilId)}),{cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token}});
        const data=await response.json();
        if(!response.ok) throw new Error(data.error||'No se pudo consultar el contacto.');
        if(activo && data.contacto){setNombre(data.contacto.nombre||'');setTelefono(data.contacto.telefono||'');setRelacion(data.contacto.relacion||'');}
      }catch(e){if(activo)setMensaje(e.message);}
      finally{if(activo)setOcupado(false);}
    })();
    return ()=>{activo=false;};
  },[perfilId]);
  async function guardar(e){
    e.preventDefault();setOcupado(true);setMensaje('');
    try{
      const token=await auth.currentUser?.getIdToken();
      if(!token)throw new Error('Inicia sesión.');
      const response=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'guardar-contacto-tutor',perfilId:String(perfilId),nombre,telefono,relacion,autorizacionContacto:permiso})});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||'No se pudo guardar.');
      setMensaje('Contacto guardado. Pendiente de verificación de tutela.');setPermiso(false);
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  return <form className="card form-box" onSubmit={guardar}>
    <div className="info-card-title"><Shield size={17}/> Contacto familiar privado</div>
    <p className="info-card-sub">Opcional. No concede acceso a tu cuenta ni acredita la tutela legal.</p>
    <fieldset disabled={ocupado} style={{display:'grid',gap:10,border:0,padding:0,minWidth:0}}>
      <label>Nombre y apellidos<input className="field-input" value={nombre} onChange={e=>setNombre(e.target.value)} required minLength={2} maxLength={120}/></label>
      <label>Teléfono<input className="field-input" type="tel" value={telefono} onChange={e=>setTelefono(e.target.value)} required maxLength={25}/></label>
      <div>Relación<RelacionFamiliarAltamira required value={relacion} onChange={setRelacion} options={{madre:"Madre",padre:"Padre",tutor_legal:"Tutor legal"}}/></div>
      <label style={{display:'flex',alignItems:'flex-start',gap:10,textAlign:'left'}}><input style={{width:22,height:22,flex:'0 0 22px',margin:3,accentColor:'#CAAA35'}} type="checkbox" required checked={permiso} onChange={e=>setPermiso(e.target.checked)}/> Declaro que tengo permiso para facilitar este contacto.</label>
      <button className="btn-primary" type="submit" disabled={!permiso||!relacion||ocupado}>{ocupado?'Procesando…':'Guardar contacto'}</button>
    </fieldset>
    {mensaje&&<p role="status">{mensaje}</p>}
  </form>;
}

function PanelCopiasDeportivas() {
  const [ocupado, setOcupado] = useState('');
  const [mensaje, setMensaje] = useState('');
  async function descargar(coleccion) {
    setOcupado(coleccion); setMensaje('');
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Inicia sesión de nuevo.');
      const response = await fetch('/api/historial-jugadores?tipo=copia-deportiva&coleccion=' + encodeURIComponent(coleccion), {
        credentials: 'same-origin', cache: 'no-store', headers: { Authorization: 'Bearer ' + token }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo generar la copia.');
      if (data.tipo !== 'copia-deportiva' || data.coleccion !== coleccion || !Array.isArray(data.documentos) || data.total !== data.documentos.length) throw new Error('Copia no válida.');
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url; link.download = 'altamira-' + coleccion + '-' + data.fecha.slice(0, 10) + '.json';
      document.body.appendChild(link);
      try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
      setMensaje('Copia preparada: ' + data.total + ' documentos. Comprueba la carpeta de descargas.');
    } catch (e) { setMensaje(e.message || 'No se pudo descargar la copia.'); }
    finally { setOcupado(''); }
  }
  return <div className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Copias de seguridad deportivas</div>
    <p className="info-card-sub">Exportación manual reservada a Directiva. Guarda los archivos en un lugar privado. No incluye credenciales ni fichas privadas y no modifica los datos del club.</p>
    <button type="button" disabled={Boolean(ocupado)} onClick={() => descargar('partidos')}>{ocupado === 'partidos' ? 'Preparando…' : 'Descargar copia de partidos'}</button>
    <button type="button" disabled={Boolean(ocupado)} onClick={() => descargar('clasificacion')}>{ocupado === 'clasificacion' ? 'Preparando…' : 'Descargar copia de clasificaciones'}</button>
    <button type="button" disabled={Boolean(ocupado)} onClick={() => descargar('avisos')}>{ocupado === 'avisos' ? 'Preparando…' : 'Descargar copia de avisos'}</button>
    <button type="button" disabled={Boolean(ocupado)} onClick={() => descargar('eventos_club')}>{ocupado === 'eventos_club' ? 'Preparando…' : 'Descargar copia de eventos del club'}</button>
    <button type="button" disabled={Boolean(ocupado)} onClick={() => descargar('entrenamientos_calendario')}>{ocupado === 'entrenamientos_calendario' ? 'Preparando…' : 'Descargar copia de entrenamientos'}</button>
    <button type="button" disabled={Boolean(ocupado)} onClick={() => descargar('medallas_jugadores')}>{ocupado === 'medallas_jugadores' ? 'Preparando…' : 'Descargar copia de medallas'}</button>
    {mensaje && <p role="status">{mensaje}</p>}
  </div>;
}

function PanelAuditoriaPrivada() {
  const [registros,setRegistros]=useState(null);
  const [error,setError]=useState('');
  const [filtro,setFiltro]=useState('');
  const [cargando,setCargando]=useState(false);
  async function consultar(){
    setCargando(true);setError('');setRegistros(null);
    try {
      const token=await auth.currentUser?.getIdToken();
      if(!token) throw Error('Inicia sesión de nuevo.');
      const r=await fetch('/api/historial-jugadores?tipo=auditoria-seguridad',{credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token}});
      const d=await r.json();
      if(!r.ok) throw Error(d.error||'Consulta no autorizada');
      setRegistros(Array.isArray(d.registros)?d.registros:[]);
    } catch(e){setError(e.message);} finally{setCargando(false);}
  }
  const visibles=(registros||[]).filter(x=>[x.actorProfileId,x.actorRole,x.action,x.resource,x.resourceId].some(v=>String(v||'').toLowerCase().includes(filtro.toLowerCase())));
  return <div className="card form-box">
    <div className="info-card-title"><Shield size={17}/> Auditoría privada de seguridad</div>
    <p className="info-card-sub">Últimas 300 operaciones. Consulta registrada y reservada a Directiva. No se guarda una copia local.</p>
    <button type="button" disabled={cargando} onClick={consultar}>{cargando?'Consultando…':'Consultar / actualizar auditoría'}</button>
    {error&&<p role="alert">{error}</p>}
    {registros!==null&&<><input aria-label="Filtrar auditoría" placeholder="Filtrar por perfil, operación o recurso" value={filtro} onChange={e=>setFiltro(e.target.value)}/><p className="info-card-sub">{visibles.length} registros</p>{visibles.map(x=><div key={x.id} style={{padding:10,borderBottom:'1px solid rgba(202,170,53,.25)',overflowWrap:'anywhere'}}><strong>{String(x.action||'Operación')}</strong><div>{String(x.actorRole||'')} · {String(x.actorProfileId||'')}</div><div>{String(x.resource||'')} · {String(x.resourceId||'')}</div><small>{x.createdAt?._seconds!=null?new Date(x.createdAt._seconds*1000).toLocaleString('es-ES'): 'Fecha no disponible'}</small></div>)}</>}
  </div>;
}

function EstadisticasIndividuales({ perfil, partidos, plantilla }) {
  const [temporada, setTemporada] = useState('2026/27');
  const [asistencia, setAsistencia] = useState(null);
  const [errorAsistencia, setErrorAsistencia] = useState('');
  useEffect(()=>{
    let activo=true;
    setAsistencia(null);setErrorAsistencia('');
    (async()=>{
      try {
        const token=await auth.currentUser?.getIdToken();
        if(!token) throw Error('Sesión no disponible');
        const res=await fetch('/api/historial-jugadores?tipo=mi-asistencia-estadisticas&perfilId='+encodeURIComponent(perfil.id),{headers:{Authorization:'Bearer '+token},cache:'no-store'});
        const data=await res.json();
        if(!res.ok) throw Error(data.error || 'Consulta no disponible');
        if(activo)setAsistencia(data.registros || []);
      } catch(e){if(activo)setErrorAsistencia(e.message);}
    })();
    return ()=>{activo=false;};
  },[perfil.id]);
  const marcas=(asistencia || []).filter(x=>{
    const m=String(x.fecha||'').match(/^(\d{4})-(\d{2})-/);
    if(!m || !['asistio','falto','justificada','retraso'].includes(x.estado))return false;
    const y=Number(m[1])-(Number(m[2])<7?1:0);
    return y+'/'+String(y+1).slice(-2)===temporada;
  });
  const presentes=marcas.filter(x=>['asistio','retraso'].includes(x.estado)).length;
  const sesionesComputables=marcas.filter(x=>x.estado!=='justificada').length;

  const normal = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).sort().join(' ');
  const nombre = normal(perfil.nombre);
  const identidadUnica = nombre && plantilla.filter(p => normal(p.nombre) === nombre).length === 1;
  const filas = new Map();
  for (const p of partidos || []) {
    if (p.estado !== 'jugados' || /descansa/i.test(p.rival || '') || p.fuenteActa !== 'Acta oficial FFCV') continue;
    const fecha = String(p.fecha || '');
    const m = fecha.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    const iso = fecha.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m && !iso) continue;
    const year = Number(m ? m[3] : iso[1]), month = Number(m ? m[2] : iso[2]);
    const inicio = month >= 7 ? year : year-1;
    if (inicio < 2026) continue;
    const temp = inicio+'/'+String(inicio+1).slice(-2);
    const lado = String(p.condicion || '').toLowerCase() === 'visitante' ? 'visitante' : 'local';
    const acta = lado === 'local' ? p.actaLocal : p.actaVisitante;
    if (!identidadUnica || !acta) continue;
    const titulares = (acta.titulares || []).filter(x => normal(x?.nombre) === nombre);
    const suplentes = (acta.suplentes || []).filter(x => normal(x?.nombre) === nombre);
    if (titulares.length + suplentes.length !== 1) continue;
    const titular = titulares.length === 1, suplente = !titular;
    const ficha = titulares[0] || suplentes[0];
    const participacion = ficha?.participacion || (titular?'confirmada':null);
    const minutosDisputados = Number.isFinite(ficha?.minutosDisputados)?ficha.minutosDisputados:null;
    const tarjetas = Array.isArray(p.tarjetas?.[lado]) ? p.tarjetas[lado].filter(t=>normal(t?.nombre)===nombre) : null;
    const id = String(p.codActa || p.urlPartido || p.id || '');
    if (!id || filas.has(id)) continue;
    const marcador = String(p.resultado || '').match(/^(\d+)\s*[-–:]\s*(\d+)$/);
    const diferencia = marcador ? (Number(marcador[1])-Number(marcador[2]))*(lado==='local'?1:-1) : null;
    const anotaciones = minutosDelJugador(p, lado, n => normal(n)===nombre);
    const goles = anotaciones?.length ?? null;
    filas.set(id,{id,temp,fecha,orden:year*10000+month*100+Number(m?m[1]:iso[3]),jornada:p.jornada || '—',rival:p.rival,categoria:p.categoria,titular,suplente:!titular&&suplente,goles,anotaciones,participacion,minutosDisputados,tarjetas,resultado:diferencia===null?'—':diferencia>0?'Victoria':diferencia<0?'Derrota':'Empate'});
  }
  const temporadas = [...new Set(['2026/27',...Array.from(filas.values(),x=>x.temp)])].sort().reverse();
  const datos = [...filas.values()].filter(x=>x.temp===temporada).sort((a,b)=>b.orden-a.orden);
  const contar = f => datos.filter(f).length;
  return <div className="card form-box">
    <div className="info-card-title">Estadísticas individuales</div>
    <ClubSelect value={temporada} onChange={e=>setTemporada(e.target.value)} aria-label="Temporada">{temporadas.map(t=><option key={t}>{t}</option>)}</ClubSelect>
    <p className="info-card-sub">Actas oficiales FFCV disponibles · coincidencia inequívoca de nombre.</p>
    <div>Convocatorias acreditadas: {datos.length}</div>
    <div>Partidos disputados acreditados: {contar(x=>x.participacion==='confirmada')}</div>
    <div>Suplentes con participación confirmada: {contar(x=>x.suplente&&x.participacion==='confirmada')} · Sin confirmación: {contar(x=>x.suplente&&!x.participacion)}</div>
    <div>Minutos disputados registrados: {datos.some(x=>x.minutosDisputados!==null)?datos.reduce((n,x)=>n+(x.minutosDisputados??0),0):'No constan'}</div>
    <div>Titularidades: {contar(x=>x.titular)} · Suplencias: {contar(x=>x.suplente)}</div>
    <div>Goles contrastados: {datos.some(x=>x.goles!==null)?datos.reduce((n,x)=>n+(x.goles??0),0):'Sin datos'}</div>
    <div>Tarjetas identificadas: {datos.some(x=>x.tarjetas?.length)?['amarilla','doble_amarilla','roja'].map((tipo,i)=>(['Amarillas','Doble amarilla','Rojas'][i])+': '+datos.reduce((n,x)=>n+(x.tarjetas||[]).filter(t=>t.tarjeta===tipo).length,0)).join(' · '):'Sin eventos identificados'}</div>
    <div>Resultados de convocatorias: {contar(x=>x.resultado==='Victoria')} V · {contar(x=>x.resultado==='Empate')} E · {contar(x=>x.resultado==='Derrota')} D</div>
    <div>Ausencias justificadas: {marcas.filter(x=>x.estado==='justificada').length} · Retrasos: {marcas.filter(x=>x.estado==='retraso').length}</div><div>Asistencia efectiva: {errorAsistencia || (asistencia===null?'Cargando…':sesionesComputables?Math.round(presentes/sesionesComputables*100)+'% ('+presentes+'/'+sesionesComputables+' sesiones computables)':'Sin registros')}</div>
    <p className="info-card-sub">Figurar como suplente no acredita minutos disputados. Los totales son parciales si faltan actas.</p>
    <div className="info-card-title">Historial por jornada</div>
    {!datos.length && <p className="info-card-sub">No hay actas identificadas para esta temporada.</p>}
    {datos.map(x=><div key={x.id} className="card" style={{padding:10,marginTop:8}}><strong>{x.fecha} · Jornada {x.jornada}</strong><div>{x.categoria} · {x.rival}</div><div>{x.titular?'Titular':'Suplente'} · {x.resultado} · Goles: {x.goles??'Pendientes de contraste'}</div>{x.anotaciones?.length>0&&<div>Minutos de gol · {x.anotaciones.join(', ')}</div>}<div>Participación: {x.participacion==='confirmada'?'Confirmada':x.participacion==='no_disputada'?'No disputada':'No consta'} · Minutos: {x.minutosDisputados??'No constan'}</div><div>Tarjetas identificadas: {x.tarjetas?.length?x.tarjetas.map(t=>t.tarjeta.replace('_',' ')+' '+(t.minuto||'')).join(', '):'Sin eventos identificados'}</div></div>)}
  </div>;
}

function normalizarActaEquipo(rawActa) {
  if (!rawActa || typeof rawActa !== 'object') return null;
  const titulares = normalizarListaPersonasActa(rawActa.titulares);
  const suplentes = normalizarListaPersonasActa(rawActa.suplentes);
  const cuerpoTecnico = normalizarListaPersonasActa(rawActa.cuerpoTecnico);
  const sinClasificar = normalizarListaPersonasActa(rawActa.sinClasificar);
  if (titulares.length === 0 && suplentes.length === 0 && cuerpoTecnico.length === 0 && sinClasificar.length === 0) {
    return null;
  }
  return {
    sistema: String(rawActa.sistema || '1-1-2-1').trim(),
    titulares,
    suplentes,
    sinClasificar,
    cuerpoTecnico
  };
}

function fusionarActasEquipo(...fuentes) {
  const actas = fuentes.map(normalizarActaEquipo).filter(Boolean);
  if (!actas.length) return null;
  const combinarPersonas = campo => {
    const personas = new Map();
    for (const acta of actas) {
      for (const persona of acta[campo] || []) {
        const clave = [
          String(persona.nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''),
          campo === 'cuerpoTecnico' ? slugBase(persona.rol || '') : String(persona.dorsal || '').trim()
        ].join('|');
        if (!clave || clave === '|') continue;
        const anterior = personas.get(clave) || {};
        const combinado = { ...anterior };
        for (const [key, value] of Object.entries(persona)) {
          if (value !== null && value !== undefined && String(value).trim() !== '') combinado[key] = value;
        }
        personas.set(clave, combinado);
      }
    }
    return Array.from(personas.values());
  };
  return {
    sistema: actas.find(acta => acta.sistema)?.sistema || '1-1-2-1',
    titulares: combinarPersonas('titulares'),
    suplentes: combinarPersonas('suplentes'),
    sinClasificar: combinarPersonas('sinClasificar').filter(j => ![...combinarPersonas('titulares'), ...combinarPersonas('suplentes')].some(k => slugBase(k.nombre) === slugBase(j.nombre) && String(k.dorsal || '') === String(j.dorsal || ''))),
    cuerpoTecnico: combinarPersonas('cuerpoTecnico')
  };
}

function resolverUbicacionPartido(raw, previo, fecha, categoria = '') {
  const catFinal = categoria || raw?.categoria || previo?.categoria || '';
  const ubicPorFecha = obtenerUbicacionConocidaFfcv(catFinal, fecha);
  const pabellonPrevioLimpio = limpiarNombreInstalacion(previo?.pabellon);

  const candidatoPabellon =
    limpiarNombreInstalacion(raw?.metadatosActa?.pabellon) ||
    limpiarNombreInstalacion(raw?.pabellon) ||
    limpiarNombreInstalacion(raw?.campo) ||
    limpiarNombreInstalacion(raw?.instalacion) ||
    limpiarNombreInstalacion(raw?.ubicacion) ||
    limpiarNombreInstalacion(ubicPorFecha?.pabellon) ||
    pabellonPrevioLimpio;

  const candidatoUrlMapa =
    raw?.urlMapa ||
    raw?.ubicacionUrl ||
    raw?.urlUbicacion ||
    ubicPorFecha?.urlMapa ||
    previo?.urlMapa ||
    '';

  const urlMapa = construirUrlGoogleMapsPartido(candidatoPabellon, candidatoUrlMapa);
  const pabellonMostrar =
    candidatoPabellon ||
    String(raw?.pabellon || previo?.pabellon || 'Por confirmar (FFCV)').trim();

  return {
    pabellon: pabellonMostrar,
    urlMapa
  };
}

function fusionarPartidosFfcv(actuales, entrantes, categoriaActiva) {
  const listaActual = Array.isArray(actuales) && actuales.length > 0 ? actuales : PARTIDOS_BASE_FFCV;
  const listaEntrante = Array.isArray(entrantes) ? entrantes : [];

  const mapaActual = new Map();
  const mapaNaturalActual = new Map();
  const mapaJornadaActual = new Map();
  // El identificador de un partido solo es único dentro de su categoría.
  // Se compone categoría + ID para impedir cruces entre equipos si FFCV
  // reutiliza identificadores en competiciones distintas.
  const claveIdPartido = (pt, categoriaRespaldo) => {
    const categoria = normalizarCategoria(pt?.categoria || categoriaRespaldo);
    const id = clavePartido(pt, categoriaRespaldo);
    return categoria && id ? `${categoria}|id:${id}` : '';
  };
  const claveNaturalPartido = (pt, categoriaRespaldo) => {
    const categoria = normalizarCategoria(pt?.categoria || categoriaRespaldo);
    const fecha = String(pt?.fecha || '').trim();
    const rival = slugBase(pt?.rival || '');
    const condicion = slugBase(pt?.condicion || '');
    return categoria && fecha && rival && condicion ? `${categoria}|fecha:${fecha}|${rival}|${condicion}` : '';
  };
  const claveJornadaPartido = (pt, categoriaRespaldo) => {
    const categoria = normalizarCategoria(pt?.categoria || categoriaRespaldo);
    const jornada = obtenerNumeroJornada(pt);
    const rival = slugBase(pt?.rival || '');
    const condicion = slugBase(pt?.condicion || '');
    const temporada = String(pt?.temporada || '').trim();
    return categoria && jornada && rival && condicion && temporada ? `${categoria}|jornada:${jornada}|${temporada}|${rival}|${condicion}` : '';
  };

  for (const pt of listaActual) {
    if (!pt || typeof pt !== 'object') continue;
    mapaActual.set(claveIdPartido(pt, categoriaActiva), pt);
    const natural = claveNaturalPartido(pt, categoriaActiva);
    if (natural) mapaNaturalActual.set(natural, mapaNaturalActual.has(natural) ? null : pt);
    const jornada = claveJornadaPartido(pt, categoriaActiva);
    if (jornada) mapaJornadaActual.set(jornada, mapaJornadaActual.has(jornada) ? null : pt);
  }

  let nuevosCount = 0;
  let pasadosAJugadosCount = 0;
  const vistos = new Set();
  const fusion = [];
  const entradasExactas = new Set();

  for (const raw of listaEntrante) {
    if (!raw || typeof raw !== 'object') continue;
    const cat = categoriaActiva || raw.categoria || 'Benjamín ♂';
    const fecha = String(raw.fecha || 'Por confirmar').trim();
    const id = String(raw.id || clavePartido({ ...raw, categoria: cat }, cat)).trim();
    const partidoEntrante = { ...raw, categoria: cat };
    // Solo omitir copias idénticas; las respuestas complementarias se conservan.
    const firmaEntrada = JSON.stringify(partidoEntrante);
    if (entradasExactas.has(firmaEntrada)) continue;
    entradasExactas.add(firmaEntrada);
    const claveId = claveIdPartido(partidoEntrante, cat);
    const claveNatural = claveNaturalPartido(partidoEntrante, cat);
    const claveJornada = claveJornadaPartido(partidoEntrante, cat);
    // FFCV puede cambiar el ID o la fecha del partido. Primero usamos el ID,
    // después categoría + fecha y, como último recurso, categoría + jornada.
    // Así se mantienen las actas y datos manuales del encuentro existente.
    const previo =
      (claveId ? mapaActual.get(claveId) : null) ||
      (claveNatural ? mapaNaturalActual.get(claveNatural) : null) ||
      (claveJornada ? mapaJornadaActual.get(claveJornada) : null);
    const idConservado = previo?.id || id;

    const rivalEntrante = String(raw.rival || '').trim();
    const rivalPrevio = String(previo?.rival || '').trim();
    const rival = rivalEntrante || rivalPrevio || 'Rival por confirmar';

    const condicion = String(raw.condicion || previo?.condicion || 'Local').trim();
    const hora = String(raw.hora || previo?.hora || '').trim();

    if (!previo) nuevosCount += 1;

    const { pabellon, urlMapa } = resolverUbicacionPartido(raw, previo, fecha, cat);

    const esDescanso = condicion === 'Descanso' || rival.toLowerCase() === 'descansa';
    const resultadoEntrante = String(raw.resultado || '').trim();
    const resultadoPrevio = String(previo?.resultado || '').trim();

    const resultadoPropio = esDescanso
      ? 'Descansa'
      : esMarcadorValidoPartido(resultadoEntrante)
      ? resultadoEntrante
      : esMarcadorValidoPartido(resultadoPrevio)
      ? resultadoPrevio
      : '';

    // Una fecha pasada no demuestra que el partido se haya disputado.
    // Se mueve a Marcadores solo con marcador válido o descanso oficial.
    // Así se evita que una falta de respuesta de FFCV genere falsos partidos jugados.
    const estadoFinal = esDescanso || Boolean(resultadoPropio) ? 'jugados' : 'por-jugar';

    if (previo?.estado !== 'jugados' && estadoFinal === 'jugados') {
      pasadosAJugadosCount += 1;
    }

    const asistenciaFinal =
      previo?.asistencia && typeof previo.asistencia === 'object'
        ? previo.asistencia
        : raw.asistencia && typeof raw.asistencia === 'object'
        ? raw.asistencia
        : {};

    const esValentaJornada11 = normalizarCategoria(cat).includes('valenta') && fecha === '05/12/2026';
    // Para Valenta J11 solo aceptamos alineaciones recibidas de la API FFCV.
    // Así no se recicla la plantilla provisional que se había escrito a mano
    // en este partido mientras se repara la extracción automática.
    const conservarActaPrevia = !esValentaJornada11 || previo?.fuenteActa === 'Acta oficial FFCV';
    // Si la respuesta de sincronización no trae alineaciones, recuperamos el
    // acta oficial ya archivada por categoría y fecha. Así una sincronización
    // parcial no hace desaparecer titulares, suplentes ni cuerpo técnico.
    const actaRespaldo = obtenerActaRespaldoPorCategoria({ categoria: categoriaActiva || cat, fecha });
    const actaLocalEntrante =
      estadoFinal === 'jugados' && !esDescanso
        ? fusionarActasEquipo(
            raw.actaLocal,
            conservarActaPrevia ? previo?.actaLocal : null,
            conservarActaPrevia ? actaRespaldo?.actaLocal : null
          )
        : null;
    const actaVisitanteEntrante =
      estadoFinal === 'jugados' && !esDescanso
        ? fusionarActasEquipo(
            raw.actaVisitante,
            conservarActaPrevia ? previo?.actaVisitante : null,
            conservarActaPrevia ? actaRespaldo?.actaVisitante : null
          )
        : null;

    if (claveId) vistos.add(claveId);
    if (previo) vistos.add(claveIdPartido(previo, cat));
    const respaldoGoleadores = obtenerActaRespaldoPorCategoria({ categoria: categoriaActiva || cat, fecha })?.goleadores || {};
    const goleadoresFusionados = {
      local: combinarListasGoleadores(raw.goleadores?.local, previo?.goleadores?.local, respaldoGoleadores.local),
      visitante: combinarListasGoleadores(raw.goleadores?.visitante, previo?.goleadores?.visitante, respaldoGoleadores.visitante)
    };
    const registroFusionado = {
      ...(previo || {}),
      ...raw,
      id: idConservado,
      categoria: categoriaActiva || cat,
      rival,
      condicion,
      fecha,
      hora,
      pabellon,
      urlMapa,
      urlPartido: raw.urlPartido || previo?.urlPartido || '',
      codActa: raw.codActa || previo?.codActa || '',
      competicion: raw.competicion || previo?.competicion || '', grupo: raw.grupo || previo?.grupo || '', temporada: raw.temporada || previo?.temporada || '',
      metadatosActa: {...previo?.metadatosActa,...raw.metadatosActa},
      // Une las fuentes por cada lado: una respuesta parcial o vacía de FFCV
      // no puede borrar goles guardados previamente ni los del acta de respaldo.
      goleadores: (goleadoresFusionados.local.length || goleadoresFusionados.visitante.length)
        ? goleadoresFusionados
        : null,
      tarjetas: conservarTarjetasFfcv(raw.tarjetas, previo?.tarjetas),
      revisionDisciplinaActa: raw.revisionDisciplinaActa || previo?.revisionDisciplinaActa || null,
      arbitros: conservarArbitrosActa(raw.arbitros, previo?.arbitros), incidenciasActa: conservarIncidenciasActa(raw.incidenciasActa, previo?.incidenciasActa),
      estado: estadoFinal,
      resultado: estadoFinal === 'jugados' ? resultadoPropio : '',
      actaLocal: estadoFinal === 'jugados' ? actaLocalEntrante : null,
      actaVisitante: estadoFinal === 'jugados' ? actaVisitanteEntrante : null,
      asistencia: asistenciaFinal
    };
    const claveFinal = claveIdPartido(registroFusionado, cat);
    const indiceExistente = fusion.findIndex(pt => claveIdPartido(pt, cat) === claveFinal);
    if (indiceExistente === -1) {
      fusion.push(registroFusionado);
    } else {
      const anterior = fusion[indiceExistente];
      // Mantener ambos registros si existe una discrepancia de identidad.
      if (slugBase(anterior.rival || '') !== slugBase(registroFusionado.rival || '') ||
          slugBase(anterior.condicion || '') !== slugBase(registroFusionado.condicion || '') ||
          (anterior.codActa && registroFusionado.codActa && String(anterior.codActa) !== String(registroFusionado.codActa)) ||
          (anterior.resultado && registroFusionado.resultado && anterior.resultado !== registroFusionado.resultado)) {
        fusion.push(registroFusionado);
      } else {
        const resultado = registroFusionado.resultado || anterior.resultado;
        fusion[indiceExistente] = {
          ...anterior, ...registroFusionado, resultado,
          estado: resultado ? 'jugados' : registroFusionado.estado,
          codActa: registroFusionado.codActa || anterior.codActa || '',
          actaLocal: fusionarActasEquipo(registroFusionado.actaLocal, anterior.actaLocal),
          actaVisitante: fusionarActasEquipo(registroFusionado.actaVisitante, anterior.actaVisitante),
          goleadores: {
            local: combinarListasGoleadores(registroFusionado.goleadores?.local, anterior.goleadores?.local),
            visitante: combinarListasGoleadores(registroFusionado.goleadores?.visitante, anterior.goleadores?.visitante)
          },
          tarjetas: conservarTarjetasFfcv(registroFusionado.tarjetas, anterior.tarjetas),
          revisionDisciplinaActa: registroFusionado.revisionDisciplinaActa || anterior.revisionDisciplinaActa || null,
          arbitros: conservarArbitrosActa(registroFusionado.arbitros, anterior.arbitros), incidenciasActa: conservarIncidenciasActa(registroFusionado.incidenciasActa, anterior.incidenciasActa),
          asistencia: { ...anterior.asistencia, ...registroFusionado.asistencia }
        };
      }
    }
  }

  for (const previo of listaActual) {
    if (!previo || typeof previo !== 'object') continue;
    const id = clavePartido(previo, previo.categoria || categoriaActiva);
    const claveId = claveIdPartido(previo, previo.categoria || categoriaActiva);
    if (claveId && vistos.has(claveId)) continue;

    const fechaPrev = String(previo.fecha || '').trim();
    const { pabellon, urlMapa } = resolverUbicacionPartido(previo, previo, fechaPrev, previo.categoria || categoriaActiva);

    const esDescanso =
      previo.condicion === 'Descanso' || String(previo.rival || '').toLowerCase() === 'descansa';
    const resultadoPrevio = String(previo.resultado || '').trim();
    const resultadoEfectivo = esDescanso
      ? 'Descansa'
      : esMarcadorValidoPartido(resultadoPrevio)
      ? resultadoPrevio
      : '';
    const tieneResultadoReal = esDescanso || Boolean(resultadoEfectivo);
    const estadoFinal = tieneResultadoReal ? 'jugados' : 'por-jugar';

    if (previo.estado !== 'jugados' && estadoFinal === 'jugados') {
      pasadosAJugadosCount += 1;
    }

    fusion.push({
      ...previo,
      id,
      pabellon,
      urlMapa,
      urlPartido: previo.urlPartido || '',
      estado: estadoFinal,
      resultado: estadoFinal === 'jugados' ? resultadoEfectivo : '',
      actaLocal:
        estadoFinal === 'jugados' && !esDescanso
          ? normalizarActaEquipo(previo.actaLocal)
          : null,
      actaVisitante:
        estadoFinal === 'jugados' && !esDescanso
          ? normalizarActaEquipo(previo.actaVisitante)
          : null
    });
  }

  return {
    partidos: fusion.length > 0 ? fusion : PARTIDOS_BASE_FFCV,
    nuevosCount,
    pasadosAJugadosCount
  };
}

function formatearFechaCortaSeleccionada(fechaStr) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(fechaStr || '').trim());
  if (!match) return String(fechaStr || '').trim();
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const dia = String(Number(match[1])).padStart(2, '0');
  const mes = meses[Number(match[2]) - 1] || match[2];
  return `${dia} ${mes}`;
}

function obtenerNumeroJornada(pt, listaCategoria = null) {
  const oficial = Number(pt?.metadatosActa?.jornada || pt?.jornada);
  if (Number.isInteger(oficial) && oficial >= 1 && oficial <= 40) return oficial;
  const texto = `${pt?.pabellon || ''} ${pt?.id || ''}`;
  const match = /jornada\s*(\d+)/i.exec(texto) || /_j(\d+)/i.exec(texto);
  if (match) return Number(match[1]);

  if (Array.isArray(listaCategoria) && listaCategoria.length > 0 && pt) {
    const idx = listaCategoria.findIndex((item) => item === pt || (pt.id && item?.id === pt.id));
    if (idx !== -1) return idx + 1;
  }
  return null;
}

function extraerJornadaSeleccionada(pt, listaCategoria = null) {
  const num = obtenerNumeroJornada(pt, listaCategoria);
  return num ? `Jornada ${num}` : '';
}

function extraerPabellonSeleccionado(pt) {
  return limpiarNombreInstalacion(pt?.metadatosActa?.pabellon) || limpiarNombreInstalacion(pt?.pabellon) || limpiarNombreInstalacion(pt?.campo);
}

function EscudoEquipoDetalle({ nombreEquipo, escudoCargado, tamano = 42 }) {
  const esClub = nombreEquipo === NOMBRE_CLUB_APP;
  if (esClub && escudoCargado) {
    return (
      <div
        style={{
          width: tamano,
          height: tamano,
          borderRadius: '9999px',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          border: '2px solid rgba(191, 219, 254, 0.9)',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <img
          src="/escudo.png"
          alt={nombreEquipo}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
      </div>
    );
  }

  const iniciales =
    String(nombreEquipo || 'EQ')
      .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'EQ';

  return (
    <div
      style={{
        width: tamano,
        height: tamano,
        borderRadius: '9999px',
        background: 'linear-gradient(145deg, #1e40af 0%, #0f172a 100%)',
        border: '2px solid rgba(147, 197, 253, 0.65)',
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.45)',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: Math.max(11, Math.round(tamano * 0.3)),
        letterSpacing: 0.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {iniciales}
    </div>
  );
}

function FilaJugadorAlineacion({ jugador, mostrarDorsal = true, temaAzul = false, temaGenero = false, tonoFemenino = false }) {
  const partesNombre = String(jugador?.nombre || '').trim().split(/\s+/).filter(Boolean);
  const inicial = partesNombre.length > 1
    ? `${partesNombre[0][0]}${partesNombre[1][0]}`.toUpperCase()
    : (partesNombre[0]?.[0] || 'J').toUpperCase();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        background: temaAzul ? 'linear-gradient(125deg, #102b68 0%, #17458a 55%, #0c2458 100%)' : temaGenero ? (tonoFemenino ? '#fce7f3' : '#dbeafe') : '#ffffff',
        border: temaAzul ? '1px solid rgba(244, 211, 106, 0.62)' : temaGenero ? (tonoFemenino ? '1px solid #f9a8d4' : '1px solid #93c5fd') : '1px solid #e2e8f0',
        borderRadius: 12,
        padding: '10px 12px',
        boxShadow: temaAzul ? '0 4px 12px rgba(2, 6, 23, 0.24)' : temaGenero ? '0 2px 8px rgba(15, 23, 42, 0.07)' : '0 2px 8px rgba(15, 23, 42, 0.05)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '9999px',
            overflow: 'hidden',
            background: temaAzul ? 'linear-gradient(145deg, #1d4ed8, #102b68)' : temaGenero ? (tonoFemenino ? '#fbcfe8' : '#bfdbfe') : '#e2e8f0',
            color: temaAzul ? '#f4d36a' : tonoFemenino && temaGenero ? '#831843' : '#0f172a',
            fontWeight: 800,
            fontSize: 15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: temaAzul ? '2px solid #f4d36a' : temaGenero ? (tonoFemenino ? '1.5px solid #f9a8d4' : '1.5px solid #93c5fd') : '1.5px solid #cbd5e1'
          }}
        >
          {jugador?.foto ? (
            <img
              src={jugador.foto}
              alt={jugador.nombre}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <span>{inicial}</span>
          )}
        </div>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              color: temaAzul ? '#f4d36a' : temaGenero && tonoFemenino ? '#831843' : temaGenero ? '#1e3a8a' : '#0f172a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {jugador?.nombre || ''}
          </div>
          {jugador?.posicion && (
            <div style={{ fontSize: 12.5, color: temaAzul ? '#bfdbfe' : temaGenero && tonoFemenino ? '#9d174d' : temaGenero ? '#1d4ed8' : '#64748b', fontWeight: 500, marginTop: 1 }}>
              {jugador.posicion}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {jugador?.badge && (
          <span
            style={{
              backgroundColor: jugador.badgeColor || '#06b6d4',
              color: '#ffffff',
              fontSize: 11.5,
              fontWeight: 800,
              padding: '4px 8px',
              borderRadius: 6,
              letterSpacing: 0.4
            }}
          >
            {jugador.badge}
          </span>
        )}
        {mostrarDorsal && jugador?.dorsal && (
          <span
            style={{
              background: temaAzul ? 'linear-gradient(145deg, #f4d36a, #d6a928)' : temaGenero ? (tonoFemenino ? '#f9a8d4' : '#93c5fd') : '#07154b',
              color: temaAzul ? '#102544' : temaGenero ? (tonoFemenino ? '#831843' : '#1e3a8a') : '#ffffff',
              fontSize: 12,
              fontWeight: 800,
              padding: '4px 9px',
              borderRadius: 6
            }}
          >
            #{jugador.dorsal}
          </span>
        )}
      </div>
    </div>
  );
}

const CLASIFICACIONES_FFCV_INICIALES = {
  benjamin: [
    { posicion: 1, equipo: "Col. Trinitarias Valencia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 2, equipo: "Col. Santo Villanueva (Agustinos) 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 3, equipo: "Salesianos San Antonio Abad 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 4, equipo: "S.D. San Pedro Pascual 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 5, equipo: "C.D. Sagrada Familia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 6, equipo: "EDELWEISS SCHOOL 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 7, equipo: "Col. Niño Jesús 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 8, equipo: "C.E. La Anunciación 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 9, equipo: 'C.D. Juan Comenius', pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 10, equipo: 'C.B. Inmaculada Corazon de María \'A\'', pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 11, equipo: 'C.D. Rafael Altamira Picanya', pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' }
  ],
  juvenil: [
    { posicion: 1, equipo: "C.D. Corbera Lambert Logística y Gestión Port. 'A'", pts: 30, pj: 10, pg: 10, pe: 0, pp: 0, gf: 74, gc: 14, racha: 'G G G G G' },
    { posicion: 2, equipo: 'C.B. Inmaculada Corazon de María', pts: 24, pj: 10, pg: 8, pe: 0, pp: 2, gf: 42, gc: 22, racha: 'G G G G G' },
    { posicion: 3, equipo: "F.S. Picassent 'B'", pts: 22, pj: 10, pg: 7, pe: 1, pp: 2, gf: 52, gc: 29, racha: 'G G G E P' },
    { posicion: 4, equipo: 'Font de la Figuera C.F.', pts: 22, pj: 10, pg: 7, pe: 1, pp: 2, gf: 28, gc: 17, racha: 'G G G P E' },
    { posicion: 5, equipo: "C.F.S. Aliança Quart de Poblet 'A'", pts: 21, pj: 10, pg: 7, pe: 0, pp: 3, gf: 39, gc: 26, racha: 'P G G G G' },
    { posicion: 6, equipo: "C.F.S. At. Massanassa 'A'", pts: 21, pj: 10, pg: 7, pe: 0, pp: 3, gf: 40, gc: 36, racha: 'G G P G P' },
    { posicion: 7, equipo: "Alzira F.S. Autal 'B'", pts: 20, pj: 10, pg: 6, pe: 2, pp: 2, gf: 42, gc: 19, racha: 'G P G P E' },
    { posicion: 8, equipo: 'Inter Montesa F.S.', pts: 17, pj: 10, pg: 5, pe: 2, pp: 3, gf: 34, gc: 42, racha: 'G G P E G' },
    { posicion: 9, equipo: 'Santa Ana Algemesí C.D.', pts: 14, pj: 10, pg: 4, pe: 2, pp: 4, gf: 39, gc: 37, racha: 'P E P E G' },
    { posicion: 10, equipo: 'F.S. Sueca', pts: 13, pj: 10, pg: 4, pe: 1, pp: 5, gf: 42, gc: 35, racha: 'P E P G P' },
    { posicion: 11, equipo: "Alaquàs C.F.S. 'B'", pts: 12, pj: 10, pg: 4, pe: 0, pp: 6, gf: 36, gc: 40, racha: 'P P P G G' },
    { posicion: 12, equipo: "C.D. Alameda 'B'", pts: 7, pj: 10, pg: 2, pe: 1, pp: 7, gf: 26, gc: 41, racha: 'P P G E P' },
    { posicion: 13, equipo: "C.F.S. Futsacar 'A'", pts: 4, pj: 10, pg: 1, pe: 1, pp: 8, gf: 19, gc: 42, racha: 'E P G P P' },
    { posicion: 14, equipo: "C.D. Senabre 'B'", pts: 4, pj: 10, pg: 1, pe: 1, pp: 8, gf: 29, gc: 63, racha: 'E P P P G' },
    { posicion: 15, equipo: "C.D. Futsal Hispànic Fuensanta 'B'", pts: 3, pj: 10, pg: 1, pe: 0, pp: 9, gf: 11, gc: 63, racha: 'P P P P P' },
    { posicion: 16, equipo: "C.D. Rafael Altamira Picanya ' A'", pts: 0, pj: 10, pg: 0, pe: 0, pp: 10, gf: 17, gc: 44, racha: 'P P P P P' }
  ]

  ,alevin: [
    { posicion: 1, equipo: "C.D. Sagrada Familia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 2, equipo: "Col. Niño Jesús 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 3, equipo: "Col. Santo Villanueva (Agustinos) 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 4, equipo: "Col. Trinitarias Valencia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 5, equipo: "S.D. San Pedro Pascual 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 6, equipo: "Salesianos San Antonio Abad 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 7, equipo: "C.D. Juan Comenius 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 8, equipo: "C.D. Rafael Altamira Picanya 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 9, equipo: "C.E. La Anunciación 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 10, equipo: "EDELWEISS SCHOOL 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 11, equipo: "C.B. Inmaculada Corazon de María 'A'", pts: 2, pj: 2, pg: 0, pe: 2, pp: 0, gf: 0, gc: 0, racha: 'E E' }
  ],
  'promocion valenta': [
    { posicion: 1, equipo: 'C.D. Inter Marjal', pts: 24, pj: 8, pg: 8, pe: 0, pp: 0, gf: 51, gc: 3, racha: 'G G G G G' },
    { posicion: 2, equipo: 'Maristas Cullera', pts: 21, pj: 8, pg: 7, pe: 0, pp: 1, gf: 36, gc: 8, racha: 'G P G G G' },
    { posicion: 3, equipo: 'C.D. Maguen Alfafar F.S.', pts: 15, pj: 8, pg: 5, pe: 0, pp: 3, gf: 48, gc: 15, racha: 'G P G G G' },
    { posicion: 4, equipo: "C.F.S. Aliança Quart de Poblet 'A'", pts: 15, pj: 8, pg: 5, pe: 0, pp: 3, gf: 20, gc: 25, racha: 'G P P G G' },
    { posicion: 5, equipo: "C.D. Rafael Altamira Picanya 'A'", pts: 9, pj: 8, pg: 3, pe: 0, pp: 5, gf: 13, gc: 28, racha: 'P G G P P' },
    { posicion: 6, equipo: 'Santa Ana Algemesí C.D.', pts: 3, pj: 9, pg: 1, pe: 0, pp: 8, gf: 16, gc: 45, racha: 'G P P P P' },
    { posicion: 7, equipo: "C.F.S. L'Olleria La Vall d'Albaida 'A'", pts: 0, pj: 9, pg: 0, pe: 0, pp: 9, gf: 1, gc: 61, racha: 'P P P P P' }
  ]
};

function TablaClasificacionFFCV({ filas = [] }) {
  if (!Array.isArray(filas) || filas.length === 0) {
    return <div className="card clasificacion-card" style={{ padding: 14, color: '#ffffff', borderLeft: '4px solid #eab308' }}>Todavía no hay una clasificación cargada para esta categoría.</div>;
  }
  const th = { padding: '9px 8px', fontSize: 11, color: '#dbeafe', fontWeight: 800, whiteSpace: 'nowrap', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,.24)' };
  const td = { padding: '10px 8px', fontSize: 12, color: '#ffffff', textAlign: 'center', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(255,255,255,.16)' };
  return (
    <div className="card clasificacion-card" style={{ padding: 12, overflow: 'hidden', background: '#1e3a8a', borderColor: '#1e3a8a', borderLeft: '4px solid #eab308', color: '#ffffff' }}>
      <div style={{fontSize:12,marginBottom:8,color:"#dbeafe"}}>{filas[0]?.fuente==='FFCV oficial'?'FFCV oficial · Jornada '+filas[0].jornadaOficial+(filas[0].fechaJornada?' · '+filas[0].fechaJornada:''):'Clasificación guardada · pendiente de contrastar con FFCV'}</div>
      <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table style={{ width: '100%', minWidth: 690, borderCollapse: 'collapse' }}>
          <thead><tr>
            {['Pos', 'Equipo', 'Pts', 'PJ', 'PG', 'PE', 'PP', 'GF', 'GC', 'DG', 'Racha'].map((h) => <th key={h} style={th}>{h}</th>)}
          </tr></thead>
          <tbody>{filas.map((f) => {
            const esAltamira = String(f.equipo || '').toLowerCase().includes('rafael altamira');
            const tdFila = esAltamira ? { ...td, fontWeight: 800 } : td;
            return (
              <tr key={`${f.posicion}-${f.equipo}`} style={esAltamira ? { background: 'rgba(255,255,255,.16)' } : undefined}>
                <td style={{ ...tdFila, fontWeight: 800 }}>{f.posicion}</td>
                <td className={esAltamira ? 'clasificacion-equipo-altamira' : undefined} style={{ ...tdFila, textAlign: 'left', whiteSpace: 'normal', minWidth: 190 }}>{esAltamira ? <span ref={el => { if (el) { el.style.setProperty('color', '#CAAA35', 'important'); el.style.setProperty('-webkit-text-fill-color', '#CAAA35', 'important'); } }}>{f.equipo}</span> : f.equipo}</td>
                {[f.pts, f.pj, f.pg, f.pe, f.pp, f.gf, f.gc, Number(f.gf || 0) - Number(f.gc || 0)].map((v, i) => <td key={i} style={tdFila}>{v}</td>)}
                <td style={{ ...tdFila, letterSpacing: 1 }}>{f.racha || '—'}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <div style={{ color: '#dbeafe', fontSize: 11, marginTop: 9 }}>Clasificación transcrita de la FFCV. Desliza horizontalmente para ver todas las columnas.</div>
    </div>
  );
}

function AvatarCircular({ src, alt, letra, tamano = 48 }) {
  return (
    <div
      className="avatar-circular-box"
      style={{
        width: `${tamano}px`,
        height: `${tamano}px`,
        minWidth: `${tamano}px`,
        minHeight: `${tamano}px`,
        borderRadius: '9999px',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        backgroundColor: '#1e3a8a',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: `${Math.max(11, Math.round(tamano * 0.36))}px`,
        border: '3px solid #ec4899'
      }}
    >
      {src ? (
        <img
          src={src}
          alt={alt || 'Foto de perfil'}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center'
          }}
        />
      ) : (
        <span>{letra || 'U'}</span>
      )}
    </div>
  );
}

function PanelConsumoFirebaseAltamira(){
  const [valores,setValores]=useState({});
  const formato=n=>n.toLocaleString('es-ES',{maximumFractionDigits:4});
  const estados={limite:'Límite de referencia alcanzado',alto:'Consumo elevado',aviso:'Aviso preventivo',normal:'Por debajo del umbral de aviso'};
  return <section className="card form-box">
    <h3 style={{color:'#f4d36a'}}>Control del consumo gratuito de Firebase</h3>
    <p className="info-card-sub">Calculadora orientativa de Firestore Standard. Introduce los datos de la consola del proyecto; esta pantalla no consulta Firebase ni mide el consumo real automáticamente.</p>
    <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" style={{color:'#7dd3fc'}}>Consultar consola oficial de Firebase</a>
    {LIMITES_FIRESTORE.map(([id,nombre,limite,periodo,entero])=>{
      const raw=valores[id]??'';
      const resultado=calcularConsumoFirestore(raw,limite,entero);
      return <div key={id} style={{padding:10,border:'1px solid rgba(202,170,53,.4)',borderRadius:10}}>
        <label>{nombre}<input className="field-input" type="number" min="0" step={entero?'1':'any'} value={raw} onChange={e=>setValores(p=>({...p,[id]:e.target.value}))}/></label>
        <p>Referencia gratuita: {formato(limite)} {entero?'documentos':'GiB'} / {periodo}</p>
        {resultado?<><progress max="100" value={Math.min(100,resultado.porcentaje)} aria-label={nombre} style={{width:'100%'}}/><p role="status" style={{color:resultado.estado==='limite'||resultado.estado==='alto'?'#ffb4b4':resultado.estado==='aviso'?'#f4d36a':'inherit'}}>{formato(resultado.porcentaje)}% · {estados[resultado.estado]} · Restantes: {formato(resultado.restante)} {entero?'documentos':'GiB'}</p></>:<p className="info-card-sub">Sin datos válidos introducidos.</p>}
      </div>;
    })}
    <button type="button" className="btn-rsvp" onClick={()=>setValores({})}>Limpiar estimación</button>
    <p className="info-card-sub">Avisos locales: 60%, 80% y 100%. Las operaciones diarias se restablecen aproximadamente a medianoche del Pacífico; la transferencia es mensual y el almacenamiento es total. Solo una base de datos por proyecto puede acogerse a la cuota gratuita. No se incluyen autenticación, otros servicios ni funciones de pago. Esta calculadora no activa facturación ni impide superar cuotas.</p>
    <a href="https://firebase.google.com/docs/firestore/quotas?hl=es" target="_blank" rel="noopener noreferrer" style={{color:'#7dd3fc'}}>Consultar límites oficiales de Firestore</a>
  </section>;
}

function PizarraTacticaAltamira(){
  const [historial,setHistorial]=useState(()=>({actual:crearPizarra(),anteriores:[],posteriores:[]}));
  const {sistema,posiciones,balon}=historial.actual;
  const [seleccion,setSeleccion]=useState(0);
  const mover=(x,y)=>setHistorial(prev=>registrarCambioPizarra(prev,moverFicha(prev.actual,seleccion,x,y)));
  return <section className="card form-box">
    <h3 style={{color:'#f4d36a'}}>Pizarra táctica de fútbol sala</h3>
    <label>Sistema táctico<select className="field-input" value={sistema} onChange={e=>{setHistorial(prev=>registrarCambioPizarra(prev,crearPizarra(e.target.value)));}}>{Object.keys(SISTEMAS_PIZARRA).map(k=><option key={k}>{k}</option>)}</select></label>
    <p className="info-card-sub">Selecciona una ficha y toca la pista para moverla. Ataque hacia arriba.</p>
    <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{['POR','1','2','3','4','Balón'].map((n,i)=><button type="button" key={n} className="btn-rsvp" aria-pressed={seleccion===i} style={{border:seleccion===i?'2px solid #f4d36a':undefined}} onClick={()=>setSeleccion(i)}>{n}</button>)}</div>
    <svg viewBox="0 0 200 400" width="100%" role="img" aria-label="Pista de fútbol sala con cinco jugadores y balón" style={{display:'block',maxWidth:380,margin:'12px auto',background:'#17664d',borderRadius:8,touchAction:'manipulation'}} onClick={e=>{const svg=e.currentTarget;const matrix=svg.getScreenCTM();if(!matrix)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(matrix.inverse());mover(q.x/2,q.y/4);}}>
      <g fill="none" stroke="#fff" strokeWidth="1.5"><rect x="10" y="10" width="180" height="380"/><path d="M10 200H190 M80 10V3H120V10 M80 390V397H120V390 M45 10 Q45 65 100 65 Q155 65 155 10 M45 390 Q45 335 100 335 Q155 335 155 390"/><circle cx="100" cy="200" r="28"/></g>
      {posiciones.map(([x,y],i)=><g key={i} pointerEvents="none"><circle cx={x*2} cy={y*4} r="12" fill={i===0?'#d8aa32':'#123b70'} stroke={seleccion===i?'#fff':'#f4d36a'} strokeWidth={seleccion===i?3:1.5}/><text x={x*2} y={y*4+4} fill="white" textAnchor="middle" fontSize="10">{i===0?'POR':i}</text></g>)}
      <circle cx={balon[0]*2} cy={balon[1]*4} r="5" fill="#fff" stroke="#111" pointerEvents="none"/>
    </svg>
    <div style={{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'center'}}>{[['Arriba',0,-5],['Abajo',0,5],['Izquierda',-5,0],['Derecha',5,0]].map(([n,dx,dy])=><button key={n} type="button" className="btn-rsvp" onClick={()=>{const p=seleccion===5?balon:posiciones[seleccion];mover(p[0]+dx,p[1]+dy);}}>{n}</button>)}</div>
    <button type="button" className="btn-rsvp" onClick={()=>{setHistorial(prev=>registrarCambioPizarra(prev,crearPizarra(sistema)));}}>Restablecer posiciones</button>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:'center'}}>
      <button type="button" className="btn-rsvp" disabled={!historial.anteriores.length} onClick={()=>setHistorial(deshacerPizarra)}>Deshacer</button>
      <button type="button" className="btn-rsvp" disabled={!historial.posteriores.length} onClick={()=>setHistorial(rehacerPizarra)}>Rehacer</button>
    </div>
    <p className="info-card-sub">Puedes deshacer hasta 30 cambios, incluidos cambios de sistema. Pizarra temporal: las posiciones no se guardan al salir.</p>
  </section>;
}

function TarjetaMiPerfil({
  perfil,
  sinDorsalUsuarioActual,
  handleAbrirEditarPerfil
}) {
  const dorsalLimpio = String(perfil?.dorsal || '').trim();
  const mostrarDorsal = !sinDorsalUsuarioActual && dorsalLimpio !== '' && dorsalLimpio !== '0';
  const edadLimpia = normalizarEdad(perfil?.edad || '');

  return (
    <div className="card mi-perfil-card">
      <div className="mi-perfil-foto-wrap">
        <AvatarCircular
          src={perfil.foto}
          alt={perfil.nombre || 'Foto de perfil'}
          letra={perfil.nombre?.[0] || 'U'}
          tamano={72}
        />
      </div>

      <div className="mi-perfil-texto-wrap">
        {mostrarDorsal && (
          <div className="mi-perfil-dorsal" style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>#{dorsalLimpio}</div>
        )}
        <div className="mi-perfil-nombre">{perfil.nombre}</div>
        <div className="mi-perfil-rol">
          {sinDorsalUsuarioActual ? (
            <span style={{ color: String(perfil.categoria || perfil.rol || '').includes('♀') ? '#f3a6c8' : String(perfil.categoria || perfil.rol || '').includes('♂') ? '#8fd3ff' : '#ffffff', fontWeight: 700 }}>
              {perfil.categoria || perfil.rol}
            </span>
          ) : (
            <>
              {perfil.rol} · <span style={{ color: String(perfil.categoria || '').includes('♀') ? '#f3a6c8' : String(perfil.categoria || '').includes('♂') ? '#8fd3ff' : '#ffffff', fontWeight: 700 }}>{perfil.categoria || 'Sin categoría'}</span>
              {edadLimpia ? <span style={{ color: '#ffffff' }}> · {edadLimpia} años</span> : ''}
            </>
          )}
        </div>
        {perfil.telefono && (
          <div style={{ fontSize: 12, color: "#ffffff", WebkitTextFillColor: "#ffffff", marginTop: 2 }}>
            Tel: {perfil.telefono}
          </div>
        )}
        <button type="button" className="btn-primary" onClick={handleAbrirEditarPerfil}>
          Editar foto, nombre, dorsal, edad, teléfono o contraseña
        </button>
        <div className="mi-perfil-creado-por" style={{ fontSize: 11, marginTop: 6 }}>
          App creada por <strong>{NOMBRE_CREADOR_APP}</strong>
        </div>
      </div>
    </div>
  );
}

// Identificadores y nombres de la antigua plantilla ficticia. Se filtran también
// de los datos locales y de Firebase para que no vuelvan a aparecer.
const IDS_PLANTILLA_DEMO = new Set(['p1', 'p2', 'p3', 'p4']);
const NOMBRES_PLANTILLA_DEMO = new Set([
  'marc navarro',
  'alejandro ruiz',
  'javier gómez',
  'carlos martínez'
]);
const esJugadorDeDemostracion = (jugador) =>
  IDS_PLANTILLA_DEMO.has(String(jugador?.id || '')) ||
  NOMBRES_PLANTILLA_DEMO.has(String(jugador?.nombre || '').trim().toLocaleLowerCase('es'));

const DEMO_AVISOS = [
  {
    id: 'a1',
    titulo: 'Convocatoria Jornada Fin de Semana',
    mensaje: 'Todos los convocados deben estar 45 minutos antes en el pabellón con equipación azul.',
    urgente: true,
    autor: 'Directiva'
  },
  {
    id: 'a2',
    titulo: 'Cuotas y Reconocimientos Médicos',
    mensaje: 'Recordamos entregar la ficha médica firmada en la oficina del club.',
    urgente: false,
    autor: 'Directiva'
  }
];

const PABELLONES = [
  {
    nombre: 'Pabellón Municipal de Picanya',
    zona: 'Picanya · Sede principal',
    mapa: 'https://www.google.com/maps/search/?api=1&query=39.445978,-0.442227'
  },
  {
    nombre: 'Pista secundaria',
    zona: 'Carrer la Senyera, 35, 46210 Picanya, Valencia',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Carrer+la+Senyera%2C+35%2C+46210+Picanya%2C+Valencia'
  }
];

const ENTRENOS = [
  {
    sede: 'Colegio Baladre',
    grupos: [
      {
        dias: 'Martes y jueves',
        sesiones: [
          { horario: '17:30 - 18:30', categoria: 'Pre-benjamín' },
          { horario: '17:30 - 18:45', categoria: 'Benjamín' },
          { horario: '17:30 - 19:00', categoria: 'Alevín' }
        ]
      }
    ]
  },
  {
    sede: 'Polideportivo · Pista semicubierta',
    grupos: [
      {
        dias: 'Lunes',
        sesiones: [
          { horario: '18:00 - 19:30', categoria: 'Cadete' },
          { horario: '19:30 - 21:00', categoria: 'Juvenil' }
        ]
      },
      {
        dias: 'Miércoles',
        sesiones: [
          { horario: '18:00 - 19:30', categoria: 'Cadete' },
          { horario: '19:30 - 21:00', categoria: 'Juvenil' }
        ]
      },
      {
        dias: 'Martes y jueves',
        sesiones: [
          { horario: '20:00 - 21:30', categoria: 'Senior Femenino' }
        ]
      }
    ]
  }
];

function perfilJugadorCompleto(p) {
  if (!p) return false;
  if (esRolSinDorsal(p.rol)) {
    return Boolean(p.nombre && p.nombre.trim().length >= 2 && p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  }
  // El alta inicial solo exige identidad, correo, teléfono y contraseña.
  // Dorsal, categoría, edad y foto se completan después desde Mi perfil.
  const nombreOk = Boolean(p.nombre && p.nombre.trim().length >= 2);
  const correoOk = Boolean(p.correo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.correo).trim()));
  const telefonoOk = Boolean(limpiarTelefono(p.telefono).length >= 6);
  return nombreOk && correoOk && telefonoOk;
}

function deduplicarPerfilesLista(lista) {
  const mapa = new Map();
  for (const item of lista || []) {
    if (!item || (!item.nombre && !item.dorsal && !item.foto && !item.rol)) continue;
    const clave = obtenerClaveUnicaPerfil(item);
    const existente = mapa.get(clave);
    if (!existente) {
      mapa.set(clave, item);
    } else {
      mapa.set(clave, {
        ...existente,
        ...item,
        foto: item.foto || existente.foto || '',
        telefono: limpiarTelefono(item.telefono || existente.telefono || ''),
        edad: normalizarEdad(item.edad || existente.edad || ''),
        pinUsuario: item.pinUsuario || existente.pinUsuario || ''
      });
    }
  }
  return Array.from(mapa.values());
}

function descargarDossierPatrocinioAltamira(){
  const a=document.createElement('a');
  a.href='/Dosier_Altamira_2026-2027_optimizado.pdf';
  a.download='Dosier_Altamira_2026-2027_optimizado.pdf';
  document.body.appendChild(a);a.click();a.remove();
}

export default function App() {
  // Recuperar la pestaña seleccionada para que un refresco de página
  // (incluido deslizar hacia abajo en el móvil) no devuelva al usuario a Inicio.
  const [tab, setTabState] = useState(() => {
    const pestañasValidas = ['inicio', 'partidos', 'resultados-liga', 'plantilla', 'avisos', 'perfil', 'liga', 'patrocinadores', 'inscripciones', 'premios'];
    try {
      if (new URLSearchParams(window.location.search).get('vista') === 'patrocinadores') return 'patrocinadores';
      const guardada = sessionStorage.getItem('cdra_tab_activa') || localStorage.getItem('cdra_tab_activa');
      return pestañasValidas.includes(guardada) ? guardada : 'inicio';
    } catch {
      return 'inicio';
    }
  });
  const setTab = (nuevaTab) => {
    const segura = nuevaTab === 'chat' ? 'partidos' : nuevaTab;
    setTabState(segura);
    try {const u=new URL(window.location.href);if(u.searchParams.get('vista')==='patrocinadores'&&segura!=='patrocinadores'){u.searchParams.delete('vista');window.history.replaceState(window.history.state,'',u);}} catch {}
    guardarLocalSeguro('cdra_tab_activa', segura);
    try { sessionStorage.setItem('cdra_tab_activa', segura); } catch {}
  };

  // Regla global: cualquier recarga (botón del navegador, gesto de refresco
  // del móvil o cierre/recuperación de la página) conserva la pestaña actual.
  useEffect(() => {
    const guardarPestanaActual = () => {
      try {
        localStorage.setItem('cdra_tab_activa', tab);
        sessionStorage.setItem('cdra_tab_activa', tab);
      } catch {}
    };
    guardarPestanaActual();
    window.addEventListener('pagehide', guardarPestanaActual);
    window.addEventListener('beforeunload', guardarPestanaActual);
    return () => {
      window.removeEventListener('pagehide', guardarPestanaActual);
      window.removeEventListener('beforeunload', guardarPestanaActual);
    };
  }, [tab]);

  const irAAvisosAlEntrar = () => {
    setAvisosSubtab('avisos');
    setTab('avisos');
  };

  const [categoriaActiva, setCategoriaActiva] = useState(() => {
    try {
      const guardada = localStorage.getItem('cdra_categoria_activa') || '';
      if (guardada && CATEGORIAS_VISIBLES_CLUB.some((c) => normalizarCategoria(c) === normalizarCategoria(guardada))) {
        return guardada;
      }
    } catch (error) {
      console.warn('No se pudo recuperar la categoría guardada; se usará la inicial.', error);
    }
    return CATEGORIAS_VISIBLES_CLUB[0];
  });

  const seleccionarCategoria = (cat) => {
    const valida =
      CATEGORIAS_VISIBLES_CLUB.find((c) => normalizarCategoria(c) === normalizarCategoria(cat)) ||
      CATEGORIAS_VISIBLES_CLUB[0];
    setCategoriaActiva(valida);
    guardarLocalSeguro('cdra_categoria_activa', valida);
  };

  // Selector independiente para la nueva sección de resultados de toda la liga.
  const [categoriaResultadosActiva, setCategoriaResultadosActivaState] = useState(() => { try { const v=sessionStorage.getItem('cdra_categoria_resultados') || localStorage.getItem('cdra_categoria_resultados'); return CATEGORIAS_VISIBLES_CLUB.includes(v) ? v : CATEGORIAS_VISIBLES_CLUB[0]; } catch { return CATEGORIAS_VISIBLES_CLUB[0]; } });
  const [vistaResultadosLiga, setVistaResultadosLigaState] = useState(() => { try { const v=sessionStorage.getItem('cdra_vista_resultados_liga') || localStorage.getItem('cdra_vista_resultados_liga'); return ['jornadas','lista'].includes(v) ? v : 'jornadas'; } catch { return 'jornadas'; } });
  const [soloAltamiraResultados, setSoloAltamiraResultadosState] = useState(() => { try { return (sessionStorage.getItem('cdra_solo_altamira_resultados') || localStorage.getItem('cdra_solo_altamira_resultados')) === '1'; } catch { return false; } });
  const [jornadaResultadosActiva, setJornadaResultadosActivaState] = useState(() => { try { const n=Number(sessionStorage.getItem('cdra_jornada_resultados') || localStorage.getItem('cdra_jornada_resultados')); return Number.isInteger(n) && n>0 ? n : 10; } catch { return 10; } });
  const [resultadosFfcv, setResultadosFfcv] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cdra_resultados_liga_ffcv') || '{}'); } catch { return {}; }
  });
  const setCategoriaResultadosActiva = valor => { setCategoriaResultadosActivaState(valor); guardarPreferenciaNavegacion('cdra_categoria_resultados', valor); };
  const setVistaResultadosLiga = valor => { setVistaResultadosLigaState(valor); guardarPreferenciaNavegacion('cdra_vista_resultados_liga', valor); };
  const setSoloAltamiraResultados = valor => { setSoloAltamiraResultadosState(valor); guardarPreferenciaNavegacion('cdra_solo_altamira_resultados', valor ? '1' : '0'); };
  const setJornadaResultadosActiva = valor => { setJornadaResultadosActivaState(valor); guardarPreferenciaNavegacion('cdra_jornada_resultados', valor); };
  const resultadosFfcvRef = useRef(resultadosFfcv);
  const [sincronizandoResultadosFfcv, setSincronizandoResultadosFfcv] = useState(false);
  const [progresoRankingActas, setProgresoRankingActas] = useState(null);
  // Evita perder el cambio de categoría si el usuario pulsa otra mientras FFCV responde.
  const sincronizacionResultadosEnCursoRef = useRef(false);
  const categoriaResultadosPendienteRef = useRef(null);
  const actualizacionCompletaActasRef = useRef(false);
  const [progresoActasCompleto,setProgresoActasCompleto] = useState(null);


  const [partidoSeleccionadoDetalle, setPartidoSeleccionadoDetalle] = useState(null);
  const [partidosLista, setPartidosLista] = useState(() =>
    leerListaLocal(CLAVE_PARTIDOS_LOCAL, PARTIDOS_BASE_FFCV)
  );
  const [asistenciasCompartidas, setAsistenciasCompartidas] = useState({});
  const [cargandoAsistenciaCompartida, setCargandoAsistenciaCompartida] = useState(false);
  const [errorAsistenciaCompartida, setErrorAsistenciaCompartida] = useState('');
  const [registrosAsistenciaSesiones, setRegistrosAsistenciaSesiones] = useState([]);
  const [cargandoRegistrosAsistencia, setCargandoRegistrosAsistencia] = useState(false);
  const [guardandoRegistroAsistencia, setGuardandoRegistroAsistencia] = useState(false);
  const [errorRegistroAsistencia, setErrorRegistroAsistencia] = useState('');
  const [tipoSesionAsistencia, setTipoSesionAsistencia] = useState('entrenamiento');
  const [fechaSesionAsistencia, setFechaSesionAsistencia] = useState(() => {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}-${String(hoy.getDate()).padStart(2,'0')}`;
  });
  const [categoriaSesionAsistencia, setCategoriaSesionAsistencia] = useState('');
  const [tituloSesionAsistencia, setTituloSesionAsistencia] = useState('Entrenamiento');
  const [marcasSesionAsistencia, setMarcasSesionAsistencia] = useState({});
  const [busquedaJugadorAsistencia, setBusquedaJugadorAsistenciaState] = useState(() => { try { return sessionStorage.getItem('cdra_busqueda_asistencia') ?? localStorage.getItem('cdra_busqueda_asistencia') ?? ''; } catch { return ''; } });
  const [eventosClub, setEventosClub] = useState([]);
  const [eventosDeportivosAgenda,setEventosDeportivosAgenda]=useState([]);
  const [entrenamientosCalendarioOverrides, setEntrenamientosCalendarioOverrides] = useState({});
  const [entrenamientoEditando, setEntrenamientoEditando] = useState(null);
  const [guardandoEntrenamiento, setGuardandoEntrenamiento] = useState(false);
  const [eventosPapeleraClub, setEventosPapeleraClub] = useState([]);
  const [papeleraEventosAbierta, setPapeleraEventosAbierta] = useState(false);
  const [cargandoPapeleraEventos, setCargandoPapeleraEventos] = useState(false);
  const [cargandoEventosClub, setCargandoEventosClub] = useState(false);
  const [guardandoEventoClub, setGuardandoEventoClub] = useState(false);
  const [errorEventosClub, setErrorEventosClub] = useState('');
  const [nuevoEventoClub, setNuevoEventoClub] = useState(() => {
    const hoy = new Date();
    const fecha = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
    return { titulo: '', tipo: 'otro', fecha, hora: '', lugar: '', descripcion: '' };
  });

  const [actualizandoPartidosFfcv, setActualizandoPartidosFfcv] = useState(false);
  const [ligaSubtab, setLigaSubtabState] = useState(() => {
    try {
      const guardada = sessionStorage.getItem('cdra_liga_subtab') || localStorage.getItem('cdra_liga_subtab');
      return ['tabla', 'goles', 'top3'].includes(guardada) ? guardada : 'tabla';
    } catch { return 'tabla'; }
  });
  const [partidosSubtab, setPartidosSubtabState] = useState(() => {
    try {
      const guardada = sessionStorage.getItem('cdra_partidos_subtab') || localStorage.getItem('cdra_partidos_subtab');
      return ['partidos', 'calendario', 'marcadores', 'asistencia'].includes(guardada) ? guardada : 'calendario';
    } catch { return 'calendario'; }
  });
  const [calendarioCategoriaFiltro, setCalendarioCategoriaFiltroState] = useState(() => {
    try {
      const guardada = sessionStorage.getItem('cdra_calendario_categoria') || localStorage.getItem('cdra_calendario_categoria');
      return ['todo', 'Benjamín ♂', 'Juvenil ♂', 'Alevín ♂', 'Promoción Valenta ♀'].includes(guardada) ? guardada : 'todo';
    } catch { return 'todo'; }
  });
  const [calendarioVista, setCalendarioVistaState] = useState(() => { try { const v = sessionStorage.getItem('cdra_calendario_vista') || localStorage.getItem('cdra_calendario_vista'); return ['mes','lista'].includes(v) ? v : 'mes'; } catch { return 'mes'; } });
  const [calendarioFiltroTipo, setCalendarioFiltroTipoState] = useState(() => {
    try {
      const guardado = sessionStorage.getItem('cdra_calendario_tipo') || localStorage.getItem('cdra_calendario_tipo');
      return ['todos', 'partidos', 'entrenamientos', 'eventos'].includes(guardado) ? guardado : 'todos';
    } catch { return 'todos'; }
  });
  const [calendarioMesVisible, setCalendarioMesVisibleState] = useState(() => { try { const v = sessionStorage.getItem('cdra_calendario_mes') || localStorage.getItem('cdra_calendario_mes'); if (/^\d{4}-\d{2}$/.test(v || '')) { const [y,m] = v.split('-').map(Number); return new Date(y,m-1,1); } } catch {} const ahora = new Date(); return new Date(ahora.getFullYear(), ahora.getMonth(), 1); });
  const [calendarioDiaSeleccionado, setCalendarioDiaSeleccionadoState] = useState(() => { try { const v = sessionStorage.getItem('cdra_calendario_dia') || localStorage.getItem('cdra_calendario_dia'); if (/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return v; } catch {} const ahora = new Date(); return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`; });
  const [clasificacionesPorCategoria, setClasificacionesPorCategoria] = useState(() => {
    try {
      const guardadas = JSON.parse(localStorage.getItem('cdra_clasificaciones_ffcv') || '{}');
      const datos = guardadas && typeof guardadas === 'object' && !Array.isArray(guardadas) ? guardadas : {};
      // Una lista vacía guardada en el móvil no es una clasificación válida:
      // debe usarse la tabla inicial en vez de ocultar los datos de referencia.
      const benjamin = Array.isArray(datos.benjamin) && datos.benjamin.length > 0 ? datos.benjamin : null;
      const alevin = Array.isArray(datos.alevin) && datos.alevin.length > 0 ? datos.alevin : null;
      // Los grupos oficiales de Benjamín y Alevín son distintos en 2026/27.
      // Se conserva el diseño común, nunca se copia una tabla oficial al otro grupo.
      return {
        ...CLASIFICACIONES_FFCV_INICIALES,
        ...datos,
        benjamin: benjamin || CLASIFICACIONES_FFCV_INICIALES.benjamin,
        alevin: alevin || CLASIFICACIONES_FFCV_INICIALES.alevin || []
      };
    } catch {
      return { ...CLASIFICACIONES_FFCV_INICIALES };
    }
  });
  const [avisosSubtab, setAvisosSubtabState] = useState(() => {
    try {
      const guardada = sessionStorage.getItem('cdra_avisos_subtab') || localStorage.getItem('cdra_avisos_subtab');
      return ['avisos', 'pistas', 'notificaciones'].includes(guardada) ? guardada : 'avisos';
    } catch { return 'avisos'; }
  });
  const [perfil, setPerfil] = useState(() => {
    const perfilInicial = {
      nombre: '',
      correo: '',
      rol: 'Jugador',
      categoria: '',
      dorsal: '',
      telefono: '',
      edad: '',
      foto: '',
      pinUsuario: '',
      esReservaDirectiva: false
    };
    try {
      const guardadoSesion = sessionStorage.getItem('cdra_perfil');
      const saved = guardadoSesion || localStorage.getItem('cdra_perfil');
      if (!saved) return perfilInicial;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return perfilInicial;
      const seguro = { ...parsed };
      for (const campo of ['pinUsuario','password','contrasena']) delete seguro[campo];
      if (!guardadoSesion) {
        for (const campo of ['telefono','correo','email','foto','fechaNacimiento','authUid','uid']) delete seguro[campo];
        localStorage.setItem('cdra_perfil', JSON.stringify(seguro));
      } else {
        sessionStorage.setItem('cdra_perfil', JSON.stringify(seguro));
      }
      return seguro;
    } catch (error) {
      console.warn('No se pudo recuperar el perfil local; se conserva el almacenamiento y se inicia sin sesión.', error);
      return perfilInicial;
    }
  });

  // Las lecturas locales se separan por perfil de gestión o por UID real de Firebase.
  // El correo compartido de gestión nunca se usa como identidad principal.
  const identidadLecturasAvisos = perfil?.gestionProfileId
    ? `gestion_${perfil.gestionProfileId}`
    : `usuario_${perfil?.authUid || perfil?.id || perfil?.correo || perfil?.email || auth.currentUser?.uid || perfil?.nombre || 'visitante'}`;
  const claveLecturasAvisos = `cdra_avisos_leidos_${String(identidadLecturasAvisos).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_')}`;
  // Persistencia síncrona de navegación y filtros: no depende de que React ejecute un efecto antes de un refresco.
  const guardarPreferenciaNavegacion = (clave, valor) => {
    try {
      const texto = valor instanceof Date
        ? (clave === 'cdra_calendario_mes' ? `${valor.getFullYear()}-${String(valor.getMonth()+1).padStart(2,'0')}` : valor.toISOString())
        : String(valor);
      localStorage.setItem(clave, texto);
      sessionStorage.setItem(clave, texto);
    } catch {}
  };
  const setLigaSubtab = valor => { setLigaSubtabState(valor); guardarPreferenciaNavegacion('cdra_liga_subtab', valor); };
  const setPartidosSubtab = valor => { setPartidosSubtabState(valor); guardarPreferenciaNavegacion('cdra_partidos_subtab', valor); };
  const setCalendarioCategoriaFiltro = valor => { setCalendarioCategoriaFiltroState(valor); guardarPreferenciaNavegacion('cdra_calendario_categoria', valor); };
  const setCalendarioVista = valor => { setCalendarioVistaState(valor); guardarPreferenciaNavegacion('cdra_calendario_vista', valor); };
  const setCalendarioFiltroTipo = valor => { setCalendarioFiltroTipoState(valor); guardarPreferenciaNavegacion('cdra_calendario_tipo', valor); };
  const setCalendarioMesVisible = valor => { setCalendarioMesVisibleState(valor); guardarPreferenciaNavegacion('cdra_calendario_mes', valor); };
  const setCalendarioDiaSeleccionado = valor => { setCalendarioDiaSeleccionadoState(valor); guardarPreferenciaNavegacion('cdra_calendario_dia', valor); };
  const setAvisosSubtab = valor => { setAvisosSubtabState(valor); guardarPreferenciaNavegacion('cdra_avisos_subtab', valor); };
  const setPerfilSubtab = valor => { setPerfilSubtabState(valor); guardarPreferenciaNavegacion('cdra_perfil_subtab', valor); };
  const setFiltroTareasDirectiva = valor => { setFiltroTareasDirectivaState(valor); guardarPreferenciaNavegacion('cdra_filtro_tareas_directiva', valor); };
  const setFiltroAreaDirectiva = valor => { setFiltroAreaDirectivaState(valor); guardarPreferenciaNavegacion('cdra_filtro_area_directiva', valor); };
  const setMostrarArchivadosSeguimiento = valor => { setMostrarArchivadosSeguimientoState(valor); guardarPreferenciaNavegacion('cdra_seguimiento_archivados', valor ? '1' : '0'); };
  const setGeneroPerfilesTab = valor => { setGeneroPerfilesTabState(valor); guardarPreferenciaNavegacion('cdra_genero_perfiles', valor); };
  const setCategoriaPlantillaActiva = valor => { setCategoriaPlantillaActivaState(valor); guardarPreferenciaNavegacion('cdra_categoria_plantilla', valor); };
  const setVistaPlantilla = valor => { setVistaPlantillaState(valor); guardarPreferenciaNavegacion('cdra_vista_plantilla', valor); };
  const setBusquedaJugadorAsistencia = valor => { setBusquedaJugadorAsistenciaState(valor); guardarPreferenciaNavegacion('cdra_busqueda_asistencia', valor); };
  const setBusquedaHistorial = valor => { setBusquedaHistorialState(valor); guardarPreferenciaNavegacion('cdra_busqueda_historial', valor); };

  const [avisosLeidos, setAvisosLeidos] = useState(() => {
    try {
      const guardados = JSON.parse(localStorage.getItem(claveLecturasAvisos) || '[]');
      return new Set(Array.isArray(guardados) ? guardados.map(String) : []);
    } catch {
      return new Set();
    }
  });
  useEffect(() => {
    try {
      const guardados = JSON.parse(localStorage.getItem(claveLecturasAvisos) || '[]');
      setAvisosLeidos(new Set(Array.isArray(guardados) ? guardados.map(String) : []));
    } catch {
      setAvisosLeidos(new Set());
    }
  }, [claveLecturasAvisos]);

  const enviarLecturasAvisosCompartidas = async (ids) => {
    try {
      if (!auth.currentUser || !Array.isArray(ids) || !ids.length) return false;
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'avisos-leidos', avisoIds: ids })
      });
      return response.ok;
    } catch {
      return false;
    }
  };



  const marcarAvisoLeido = (id) => {
    const siguiente = new Set(avisosLeidos);
    siguiente.add(String(id));
    setAvisosLeidos(siguiente);
    guardarLocalSeguro(claveLecturasAvisos, JSON.stringify(Array.from(siguiente)));
    enviarLecturasAvisosCompartidas([String(id)]);
  };
  const marcarTodosAvisosLeidos = () => {
    const ids = avisos.map(a => String(a.id));
    const siguiente = new Set([...avisosLeidos, ...ids]);
    setAvisosLeidos(siguiente);
    guardarLocalSeguro(claveLecturasAvisos, JSON.stringify(Array.from(siguiente)));
    enviarLecturasAvisosCompartidas(ids);
  };
  const [menuDirectivaAbierto, setMenuDirectivaAbierto] = useState(false);
  const [areaMenuDirectiva, setAreaMenuDirectiva] = useState('');
  const [tareasDirectiva, setTareasDirectiva] = useState([]);
  const [cargandoTareasDirectiva, setCargandoTareasDirectiva] = useState(false);
  const [guardandoTareaDirectiva, setGuardandoTareaDirectiva] = useState(false);
  const [errorTareasDirectiva, setErrorTareasDirectiva] = useState('');
  const [filtroTareasDirectiva, setFiltroTareasDirectivaState] = useState(() => { try { const v=sessionStorage.getItem('cdra_filtro_tareas_directiva') || localStorage.getItem('cdra_filtro_tareas_directiva'); return ['activas','todas','pendiente','en_curso','completada','archivadas'].includes(v) ? v : 'activas'; } catch { return 'activas'; } });
  const [editandoTareaDirectiva, setEditandoTareaDirectiva] = useState('');
  const [nuevaTareaDirectiva, setNuevaTareaDirectiva] = useState({ titulo: '', descripcion: '', responsable: '', fechaLimite: '', prioridad: 'media' });
  const cargarTareasDirectiva = useCallback(async () => {
    if (!auth.currentUser) return;
    setCargandoTareasDirectiva(true);
    setErrorTareasDirectiva('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=tareas-directiva', {
        method: 'GET', credentials: 'same-origin',
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron cargar las tareas.');
      setTareasDirectiva(Array.isArray(data.tareas) ? data.tareas : []);
    } catch (error) {
      setErrorTareasDirectiva('No se pudieron cargar las tareas.');
    } finally {
      setCargandoTareasDirectiva(false);
    }
  }, []);
  const guardarTareaDirectiva = async (event) => {
    event?.preventDefault?.();
    if (!auth.currentUser) { setErrorTareasDirectiva('Inicia sesión con la cuenta de Directiva.'); return; }
    if (!String(nuevaTareaDirectiva.titulo || '').trim()) { setErrorTareasDirectiva('Escribe un título para la tarea.'); return; }
    const eraEdicion = Boolean(editandoTareaDirectiva);
    setGuardandoTareaDirectiva(true);
    setErrorTareasDirectiva('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          action: eraEdicion ? 'actualizar-tarea-directiva' : 'crear-tarea-directiva',
          tareaId: eraEdicion ? editandoTareaDirectiva : undefined,
          tarea: nuevaTareaDirectiva
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar la tarea.');
      setNuevaTareaDirectiva({ titulo: '', descripcion: '', responsable: '', fechaLimite: '', prioridad: 'media' });
      setEditandoTareaDirectiva('');
      await cargarTareasDirectiva();
      setErrorTareasDirectiva(eraEdicion ? 'Tarea actualizada.' : 'Tarea creada correctamente.');
    } catch (error) {
      setErrorTareasDirectiva('No se pudo guardar la tarea.');
    } finally {
      setGuardandoTareaDirectiva(false);
    }
  };
  const cambiarEstadoTareaDirectiva = async (tareaId, estado) => {
    if (!auth.currentUser) return;
    setErrorTareasDirectiva('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'estado-tarea-directiva', tareaId, estado })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo cambiar el estado.');
      await cargarTareasDirectiva();
    } catch (error) {
      setErrorTareasDirectiva('No se pudo cambiar el estado.');
    }
  };
  const archivarTareaDirectiva = async (tarea) => {
    if (!tarea?.id || !await confirmarClub('¿Archivar la tarea «' + String(tarea.titulo || '') + '»? Se conservará en el archivo y no se eliminará definitivamente.')) return;
    if (!auth.currentUser) return;
    setErrorTareasDirectiva('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'archivar-tarea-directiva', tareaId: tarea.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo archivar la tarea.');
      if (editandoTareaDirectiva === tarea.id) {
        setEditandoTareaDirectiva('');
        setNuevaTareaDirectiva({ titulo: '', descripcion: '', responsable: '', fechaLimite: '', prioridad: 'media' });
      }
      await cargarTareasDirectiva();
      setErrorTareasDirectiva('Tarea archivada. Se conserva en el historial.');
    } catch (error) {
      setErrorTareasDirectiva('No se pudo archivar la tarea.');
    }
  };
  const AREAS_GESTION_DIRECTIVA = {
    'directiva-cuotas': { area:'cuotas', titulo:'Control de cuotas', descripcion:'Seguimiento de cuotas por jugador, temporada, importe y estado de pago.', campos:[
      {key:'jugador',label:'Jugador / familia',required:true},{key:'categoria',label:'Categoría'},{key:'temporada',label:'Temporada',placeholder:'2026/27'},
      {key:'jugadorPerfilId',label:'Perfil vinculado (opcional)',type:'perfil-cuota'},
      {key:'importe',label:'Importe (€)',type:'number',required:true},{key:'estado',label:'Estado',type:'select',options:[['pendiente','Pendiente'],['pagada','Pagada'],['parcial','Pago parcial']]},
      {key:'fecha',label:'Fecha de pago / vencimiento',type:'date'},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-renovaciones': { area:'renovaciones', titulo:'Renovaciones de jugadores', descripcion:'Seguimiento individual de renovaciones de temporada, documentación pendiente y fechas límite. No almacena documentos personales.', campos:[
      {key:'jugador',label:'Jugador / familia',required:true},{key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',placeholder:'2026/27',required:true},
      {key:'estado',label:'Estado',type:'select',required:true,options:[['pendiente','Pendiente'],['documentacion','Documentación pendiente'],['en_revision','En revisión'],['completada','Completada'],['no_renueva','No renueva']]},
      {key:'fechaLimite',label:'Fecha límite',type:'date'},{key:'responsable',label:'Responsable'},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-documentacion-jugadores': { area:'documentacion_jugadores', titulo:'Documentación de jugadores', descripcion:'Control privado de documentación pendiente y fechas de vigencia. Solo se registra el estado y los metadatos; no se suben ni almacenan documentos personales.', campos:[
      {key:'jugador',label:'Jugador / familia',required:true},{key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',placeholder:'2026/27',required:true},
      {key:'tipoDocumento',label:'Clase de documento',type:'select',options:[['licencia_federativa','Licencia federativa'],['certificado','Certificado'],['justificante','Justificante'],['otro','Otro']]},{key:'documento',label:'Nombre del documento',required:true,placeholder:'Licencia, certificado o justificante'},{key:'estado',label:'Estado',type:'select',required:true,options:[['pendiente','Pendiente'],['recibido','Recibido'],['verificado','Verificado'],['caducado','Caducado'],['no_aplica','No aplicable'],['solicitado','Certificado solicitado'],['en_revision','Certificado en revisión'],['autorizado','Emisión autorizada'],['emitido','Emitido'],['denegado','Denegado']]},
      {key:'fechaVencimiento',label:'Fecha de vencimiento',type:'date'},{key:'responsable',label:'Responsable'},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-botiquines': { area:'botiquines', titulo:'Botiquines y material sanitario', descripcion:'Control de existencias y caducidades. Registrar material por lote o fecha de vencimiento; no incluir datos de pacientes.', campos:[
      {key:'articulo',label:'Material / lote',required:true},{key:'cantidad',label:'Unidades',type:'number',required:true},{key:'ubicacion',label:'Ubicación del botiquín',required:true},
      {key:'estado',label:'Estado',type:'select',required:true,options:[['disponible','Disponible'],['reponer','Necesita reposición'],['retirado','Retirado']]},
      {key:'fechaVencimiento',label:'Fecha de caducidad (si procede)',type:'date'},{key:'responsable',label:'Responsable'}
    ]},
    'directiva-seguro-deportivo': { area:'seguro_deportivo', titulo:'Seguro deportivo', descripcion:'Registro administrativo privado. No incluir partes médicos ni datos de salud. La vigencia debe confirmarse con la aseguradora.', campos:[
      {key:'aseguradora',label:'Aseguradora',required:true},{key:'poliza',label:'Referencia de póliza',required:true},{key:'temporada',label:'Temporada',required:true},
      {key:'estado',label:'Estado administrativo',type:'select',required:true,options:[['pendiente','Pendiente'],['vigente','Vigente'],['renovar','Pendiente de renovación'],['caducado','Caducado']]},
      {key:'fecha',label:'Fecha de inicio',type:'date'},{key:'fechaVencimiento',label:'Fecha de vencimiento',type:'date',required:true},{key:'telefono',label:'Teléfono de asistencia'},{key:'email',label:'Correo de contacto'}
    ]},
    'directiva-disponibilidad': { area:'disponibilidad_deportiva', titulo:'Disponibilidad deportiva', descripcion:'Registro privado de disponibilidad comunicada. No introducir diagnósticos ni información clínica. No constituye autorización médica.', campos:[
      {key:'jugador',label:'Jugador',required:true},{key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',required:true},
      {key:'estado',label:'Disponibilidad',type:'select',required:true,options:[['disponible','Disponible'],['limitada','Limitada'],['no_disponible','No disponible'],['pendiente_confirmacion','Pendiente de confirmación']]},
      {key:'fecha',label:'Fecha de comunicación',type:'date',required:true},{key:'fechaLimite',label:'Fecha de revisión prevista',type:'date'}
    ]},
    'directiva-altas-bajas': { area:'movimientos_jugadores', titulo:'Altas y bajas de jugadores', descripcion:'Registro administrativo de movimientos por temporada. No desactiva cuentas ni retira automáticamente a nadie de la plantilla; esos cambios requieren un proceso separado y confirmado.', campos:[
      {key:'jugador',label:'Jugador / familia',required:true},{key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',placeholder:'2026/27',required:true},
      {key:'tipo',label:'Movimiento',type:'select',required:true,options:[['alta','Alta'],['baja','Baja'],['reincorporacion','Reincorporación']]},
      {key:'fecha',label:'Fecha del movimiento',type:'date',required:true},{key:'motivo',label:'Motivo'},{key:'responsable',label:'Responsable'},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-inventario': { area:'inventario', titulo:'Inventario de material', descripcion:'Control de equipaciones, balones, petos y demás material del club.', campos:[
      {key:'articulo',label:'Artículo',required:true},{key:'cantidad',label:'Cantidad',type:'number',required:true},{key:'estado',label:'Estado',type:'select',options:[['disponible','Disponible'],['asignado','Asignado'],['reponer','Necesita reposición'],['reparacion','En reparación']]},
      {key:'ubicacion',label:'Ubicación'},{key:'responsable',label:'Responsable'},{key:'jugador',label:'Jugador receptor (entrega individual)'},{key:'talla',label:'Talla'},{key:'temporada',label:'Temporada',placeholder:'2026/27'},{key:'fechaEntrega',label:'Fecha de entrega',type:'date'},{key:'fechaDevolucion',label:'Fecha de devolución',type:'date'},{key:'estadoDevolucion',label:'Estado del material devuelto',type:'select',options:[['bueno','Buen estado'],['desgastado','Desgastado'],['danado','Dañado'],['incompleto','Incompleto']]},{key:'recibidoPor',label:'Responsable que recibe la devolución'},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-plan-temporada': { area:'planificacion_temporada', titulo:'Planificación de temporada', descripcion:'Plan privado de objetivos deportivos, etapas y seguimiento de la temporada.', campos:[
      {key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',required:true,placeholder:'2026/27'},{key:'titulo',label:'Objetivo o etapa',required:true},{key:'fecha',label:'Fecha de inicio',type:'date',required:true},{key:'fechaLimite',label:'Fecha objetivo',type:'date',required:true},{key:'responsable',label:'Entrenador responsable',required:true},
      {key:'estado',label:'Estado',type:'select',required:true,options:[['previsto','Previsto'],['en_curso','En curso'],['completado','Completado'],['aplazado','Aplazado']]},{key:'descripcion',label:'Plan de trabajo y objetivos',type:'textarea',required:true},{key:'observaciones',label:'Seguimiento y ajustes',type:'textarea'}
    ]},
    'directiva-pospartido': { area:'informes_pospartido', titulo:'Informe pospartido', descripcion:'Informe técnico privado del entrenador. Registro manual independiente del acta oficial.', campos:[
      {key:'categoria',label:'Categoría',required:true},{key:'fecha',label:'Fecha del partido',type:'date',required:true},{key:'rival',label:'Equipo rival',required:true},{key:'resultado',label:'Resultado',required:true,placeholder:'Ej. 3-2'},{key:'responsable',label:'Entrenador responsable',required:true},
      {key:'descripcion',label:'Análisis del partido y fortalezas',type:'textarea',required:true},{key:'observaciones',label:'Aspectos a mejorar',type:'textarea'},{key:'acuerdos',label:'Objetivos para el próximo entrenamiento',type:'textarea'}
    ]},
    'directiva-minutos': { area:'minutos_jugadores', titulo:'Control de minutos', descripcion:'Registro manual privado de participación. No equivale a minutos oficiales de la FFCV.', campos:[
      {key:'jugador',label:'Jugador',required:true},{key:'categoria',label:'Categoría',required:true},{key:'fecha',label:'Fecha del partido',type:'date',required:true},{key:'rival',label:'Rival',required:true},
      {key:'minutos',label:'Minutos jugados',type:'number',required:true},{key:'duracion',label:'Duración del partido (minutos)',type:'number',required:true},{key:'responsable',label:'Entrenador responsable',required:true},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-evaluaciones': { area:'evaluaciones_trimestrales', titulo:'Evaluación trimestral', descripcion:'Registro privado de evolución deportiva. Utiliza observaciones respetuosas y objetivos de mejora.', campos:[
      {key:'jugador',label:'Jugador',required:true},{key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',required:true,placeholder:'2026/27'},
      {key:'trimestre',label:'Trimestre',type:'select',required:true,options:[['1','Primero'],['2','Segundo'],['3','Tercero']]},
      {key:'valoracion',label:'Valoración',type:'select',required:true,options:[['1','1 · En desarrollo'],['2','2 · Progresando'],['3','3 · Adecuado'],['4','4 · Muy bien'],['5','5 · Excelente']]},
      {key:'responsable',label:'Entrenador responsable',required:true},{key:'observaciones',label:'Evolución y objetivos de mejora',type:'textarea'}
    ]},
    'directiva-rivales': {
      "area": "analisis_rivales",
      "titulo": "🔍 Análisis del rival",
      "descripcion": "Ficha táctica privada. Describe patrones de juego del equipo sin identificar a jugadores.",
      "campos": [
        {
          "key": "rival",
          "label": "Equipo rival",
          "required": true
        },
        {
          "key": "categoria",
          "label": "Categoría",
          "required": true,
          "type": "select",
          "options": [
            [
              "Benjamín",
              "Benjamín"
            ],
            [
              "Alevín",
              "Alevín"
            ],
            [
              "Juvenil",
              "Juvenil"
            ],
            [
              "Promoción Valenta",
              "Promoción Valenta"
            ]
          ]
        },
        {
          "key": "fecha",
          "label": "Fecha del análisis",
          "required": true,
          "type": "date"
        },
        {
          "key": "sistema",
          "label": "Sistema táctico observado",
          "required": false,
          "placeholder": "Ej. 3-1 en ataque y presión alta"
        },
        {
          "key": "fortalezas",
          "label": "Fortalezas del rival",
          "required": false,
          "type": "textarea"
        },
        {
          "key": "debilidades",
          "label": "Debilidades del rival",
          "required": false,
          "type": "textarea"
        },
        {
          "key": "estrategia",
          "label": "Plan de partido",
          "required": true,
          "type": "textarea"
        }
      ]
    },
    'directiva-entrenamientos': { area:'planes_entrenamiento', titulo:'Planificación de entrenamientos', descripcion:'Plan privado de sesiones deportivas. No crea ni modifica eventos del calendario. Puedes desglosar la duración en tres fases; si lo haces, completa los cuatro campos de minutos. Evita incluir datos médicos o personales.', campos:[
      {key:'titulo',label:'Nombre de la sesión',required:true},{key:'categoria',label:'Categoría',required:true},{key:'fecha',label:'Fecha del entrenamiento',type:'date',required:true},{key:'responsable',label:'Entrenador responsable',required:true},{key:'estado',label:'Estado',type:'select',required:true,options:[['borrador','Borrador'],['preparado','Preparado'],['realizado','Realizado'],['cancelado','Cancelado']]},{key:'minutosTotal',label:'Duración total (minutos)',type:'number'},{key:'minutosCalentamiento',label:'Calentamiento (minutos)',type:'number'},{key:'minutosPrincipal',label:'Bloque principal (minutos)',type:'number'},{key:'minutosVueltaCalma',label:'Vuelta a la calma (minutos)',type:'number'},{key:'descripcion',label:'Objetivos, calentamiento, ejercicios, minutos y vuelta a la calma',type:'textarea',required:true},{key:'observaciones',label:'Material necesario y evaluación de la sesión',type:'textarea'}
    ]},
    'directiva-sanciones': { area:'sanciones_federativas', titulo:'Sanciones federativas', descripcion:'Registro privado manual. Crea la sanción como pendiente de verificación. Comprueba la resolución oficial antes de marcarla vigente. Una tarjeta no implica automáticamente una sanción. Los cambios de estado quedan registrados y la identidad de una sanción verificada queda protegida.', campos:[
      {key:'jugador',label:'Jugador',required:true},{key:'categoria',label:'Categoría',required:true},{key:'temporada',label:'Temporada',required:true},{key:'referencia',label:'Referencia del acta o resolución',required:true},{key:'codActa',label:'Código del partido/acta FFCV (opcional, comprobar en la ficha)'},{key:'fecha',label:'Fecha de resolución o revisión',type:'date',required:true},{key:'estado',label:'Estado',type:'select',required:true,options:[['pendiente_verificacion','Pendiente de verificación'],['vigente','Vigente'],['cumplida','Cumplida'],['revocada','Revocada']]},{key:'descripcion',label:'Resolución y seguimiento de partidos de sanción',type:'textarea',required:true}
    ]},
    'directiva-incidencias': { area:'incidencias', titulo:'Gestión de incidencias', descripcion:'Registro interno de incidencias de instalaciones, material y organización. Acceso exclusivo de Directiva.', campos:[
      {key:'asunto',label:'Asunto',required:true},{key:'categoria',label:'Tipo',type:'select',options:[['instalacion','Instalaciones'],['material','Material'],['organizacion','Organización'],['convivencia','Convivencia'],['otro','Otro']]},
      {key:'prioridad',label:'Prioridad',type:'select',options:[['baja','Baja'],['media','Media'],['alta','Alta'],['urgente','Urgente']]},
      {key:'estado',label:'Estado',type:'select',options:[['abierta','Abierta'],['en_curso','En curso'],['resuelta','Resuelta']]},{key:'fecha',label:'Fecha',type:'date'},{key:'descripcion',label:'Descripción',type:'textarea',required:true}
    ]},
    'directiva-documentos': { area:'documentos', titulo:'Documentación y vencimientos', descripcion:'Control de documentos del club, persona responsable y fechas de caducidad o renovación.', campos:[
      {key:'documento',label:'Documento',required:true},{key:'tipo',label:'Tipo / categoría'},{key:'responsable',label:'Responsable'},{key:'fechaVencimiento',label:'Fecha de vencimiento',type:'date'},
      {key:'estado',label:'Estado',type:'select',options:[['vigente','Vigente'],['pendiente','Pendiente'],['renovar','Renovar'],['caducado','Caducado']]},{key:'notas',label:'Notas',type:'textarea'}
    ]},
    'directiva-actas': { area:'actas', titulo:'Actas de reuniones', descripcion:'Actas internas, asistentes, acuerdos adoptados y responsables de seguimiento.', campos:[
      {key:'reunion',label:'Reunión',required:true},{key:'fecha',label:'Fecha',type:'date',required:true},{key:'asistentes',label:'Asistentes',type:'textarea'},
      {key:'acuerdos',label:'Acuerdos',type:'textarea',required:true},{key:'responsable',label:'Responsable de seguimiento'},{key:'seguimiento',label:'Fecha de seguimiento',type:'date'}
    ]},
    'directiva-colaboradores': { area:'colaboradores', titulo:'Registro de colaboradores', descripcion:'Contactos y disponibilidad de personas que colaboran con el club. Información visible solo para Directiva.', campos:[
      {key:'nombre',label:'Nombre',required:true},{key:'tipo',label:'Colaboración / función'},{key:'telefono',label:'Teléfono',type:'tel'},{key:'email',label:'Correo electrónico',type:'email'},
      {key:'disponibilidad',label:'Disponibilidad'},{key:'acuerdo',label:'Acuerdo de colaboración o patrocinio',type:'textarea'},{key:'estadoAcuerdo',label:'Estado del acuerdo',type:'select',options:[['propuesto','Propuesto'],['negociacion','En negociación'],['vigente','Vigente'],['finalizado','Finalizado']]},{key:'fechaInicioAcuerdo',label:'Fecha de inicio del acuerdo',type:'date'},{key:'responsableAcuerdo',label:'Responsable del seguimiento'},{key:'fechaFinAcuerdo',label:'Vencimiento del acuerdo',type:'date'},{key:'estadoRenovacion',label:'Estado de renovación',type:'select',options:[['pendiente','Pendiente'],['negociacion','En negociación'],['renovado','Renovado'],['no_renueva','No renueva']]},{key:'fechaRevisionAcuerdo',label:'Próxima revisión del acuerdo',type:'date'},{key:'compromisoClub',label:'Compromisos del club',type:'textarea'},{key:'compromisoColaborador',label:'Compromisos del colaborador',type:'textarea'},{key:'fechaLimiteCompromiso',label:'Fecha límite de cumplimiento',type:'date'},{key:'estadoCompromiso',label:'Estado de cumplimiento',type:'select',options:[['pendiente','Pendiente'],['en_curso','En curso'],['cumplido','Cumplido'],['incumplido','Incumplido']]},{key:'responsableCompromiso',label:'Responsable del cumplimiento'},{key:'observaciones',label:'Observaciones',type:'textarea'}
    ]},
    'directiva-economia': { area:'economia', titulo:'Presupuesto y gastos', descripcion:'Registro de ingresos y gastos del club con importes y fechas. No sustituye la contabilidad oficial.', campos:[
      {key:'concepto',label:'Concepto',required:true},{key:'tipo',label:'Movimiento',type:'select',options:[['ingreso','Ingreso'],['gasto','Gasto']],required:true},
      {key:'categoria',label:'Categoría'},{key:'importe',label:'Importe (€)',type:'number',required:true},{key:'fecha',label:'Fecha',type:'date',required:true},
      {key:'comprobante',label:'Referencia del justificante (sin datos bancarios)'},{key:'notas',label:'Notas',type:'textarea'}
    ]},
    'directiva-agenda': { area:'agenda', titulo:'Agenda interna', descripcion:'Organiza reuniones, actividades, plazos y recordatorios internos del club. Solo visible y gestionable por Directiva.', campos:[
      {key:'titulo',label:'Asunto / actividad',required:true},{key:'tipo',label:'Tipo de evento',type:'select',required:true,options:[['aviso_previsto','Aviso previsto (publicación manual)'],['reunion','Reunión'],['actividad','Actividad del club'],['plazo','Plazo / vencimiento'],['organizacion','Organización'],['otro','Otro']]},
      {key:'fecha',label:'Fecha',type:'date',required:true},{key:'hora',label:'Hora',type:'time'},{key:'lugar',label:'Lugar'},
      {key:'responsable',label:'Persona responsable'},{key:'descripcion',label:'Detalles y notas',type:'textarea'}
    ]}
  };
  const [registrosAreaDirectiva, setRegistrosAreaDirectiva] = useState([]);
  const [formAreaDirectiva, setFormAreaDirectiva] = useState({});
  const [editandoRegistroArea, setEditandoRegistroArea] = useState('');
  const [cargandoAreaDirectiva, setCargandoAreaDirectiva] = useState(false);
  const [guardandoAreaDirectiva, setGuardandoAreaDirectiva] = useState(false);
  const [errorAreaDirectiva, setErrorAreaDirectiva] = useState('');
  const [filtroAreaDirectiva, setFiltroAreaDirectivaState] = useState(() => { try { const v=sessionStorage.getItem('cdra_filtro_area_directiva') || localStorage.getItem('cdra_filtro_area_directiva'); return ['activos','todos'].includes(v) ? v : 'activos'; } catch { return 'activos'; } });
  const [filtroTipoDocumento,setFiltroTipoDocumento] = useState('todos');
  const [busquedaAreaDirectiva, setBusquedaAreaDirectiva] = useState('');
  const [jugadorSeguimientoId, setJugadorSeguimientoId] = useState('');
  const [notasSeguimientoJugador, setNotasSeguimientoJugador] = useState([]);
  const versionSeguimientoJugador = useRef(0);
  const [filtroSeguimientoTecnico, setFiltroSeguimientoTecnico] = useState('todos');
  const tiposSeguimientoTecnico = {observacion:'Observación general',deportivo:'Deportivo',tecnica:'Evolución técnica',tactica:'Evolución táctica',fortaleza:'Fortalezas',mejora:'Aspectos a mejorar',objetivo:'Objetivo individual',asistencia:'Asistencia / participación',bienestar:'Bienestar y acompañamiento',administrativo:'Administrativo',reunion:'Reunión con familia'};
  const [mostrarArchivadosSeguimiento, setMostrarArchivadosSeguimientoState] = useState(() => { try { return (sessionStorage.getItem('cdra_seguimiento_archivados') || localStorage.getItem('cdra_seguimiento_archivados')) === '1'; } catch { return false; } });
  const [formSeguimientoJugador, setFormSeguimientoJugador] = useState({tipo:'observacion',fecha:new Date().toISOString().slice(0,10),estado:'abierto',responsable:'',proximaFecha:'',asunto:'',detalle:''});
  const [editandoSeguimientoJugador, setEditandoSeguimientoJugador] = useState('');
  const [cargandoSeguimientoJugador, setCargandoSeguimientoJugador] = useState(false);
  const [guardandoSeguimientoJugador, setGuardandoSeguimientoJugador] = useState(false);
  const [errorSeguimientoJugador, setErrorSeguimientoJugador] = useState('');
  const cargarRegistrosAreaDirectiva = async (area = areaDirectivaActual?.area) => {
    if (!area || !auth.currentUser) return;
    setCargandoAreaDirectiva(true); setErrorAreaDirectiva('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=gestion-directiva&area=' + encodeURIComponent(area), {headers:{Authorization:'Bearer '+token},cache:'no-store'});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron cargar los registros.');
      setRegistrosAreaDirectiva(Array.isArray(data.registros) ? data.registros : []);
    } catch (error) { setErrorAreaDirectiva('No se pudieron cargar los registros.'); }
    finally { setCargandoAreaDirectiva(false); }
  };
  const guardarRegistroAreaDirectiva = async (event) => {
    event?.preventDefault?.();
    if (!areaDirectivaActual || !auth.currentUser) return;
    const camposObligatorios = areaDirectivaActual.campos.filter(c=>c.required);
    const campoVacio = camposObligatorios.find(c=>!String(formAreaDirectiva[c.key] ?? '').trim());
    if (campoVacio) { setErrorAreaDirectiva('Completa el campo «'+campoVacio.label+'».'); return; }
    if (areaDirectivaActual.area === 'cuotas' || areaDirectivaActual.area === 'economia') {
      const importe = Number(formAreaDirectiva.importe);
      if (!Number.isFinite(importe) || importe <= 0) { setErrorAreaDirectiva('El importe debe ser mayor que cero.'); return; }
    }
    if (areaDirectivaActual.area === 'inventario') {
      const cantidad = Number(formAreaDirectiva.cantidad);
      if (!Number.isInteger(cantidad) || cantidad < 0) { setErrorAreaDirectiva('La cantidad debe ser un número entero igual o superior a cero.'); return; }
    }
    setGuardandoAreaDirectiva(true); setErrorAreaDirectiva('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'guardar-registro-directiva',area:areaDirectivaActual.area,registroId:editandoRegistroArea||undefined,datos:formAreaDirectiva})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar el registro.');
      setFormAreaDirectiva({}); setEditandoRegistroArea('');
      await cargarRegistrosAreaDirectiva(areaDirectivaActual.area);
      setErrorAreaDirectiva(editandoRegistroArea ? 'Registro actualizado.' : 'Registro guardado correctamente.');
    } catch (error) { setErrorAreaDirectiva('No se pudo guardar el registro.'); }
    finally { setGuardandoAreaDirectiva(false); }
  };
  const recuperarRegistroAreaDirectiva = async (registro) => {
    if (!registro?.id || !auth.currentUser || !areaDirectivaActual || !await confirmarClub('¿Recuperar este registro archivado?')) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'recuperar-registro-directiva',registroId:registro.id,area:areaDirectivaActual.area})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo recuperar el registro.');
      await cargarRegistrosAreaDirectiva(areaDirectivaActual.area);
    } catch (error) { setErrorAreaDirectiva('No se pudo recuperar el registro.'); }
  };
  const archivarRegistroAreaDirectiva = async (registro) => {
    if (!registro?.id || !await confirmarClub('¿Archivar este registro? Se conservará y no se eliminará definitivamente.')) return;
    if (!auth.currentUser || !areaDirectivaActual) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'archivar-registro-directiva',area:areaDirectivaActual.area,registroId:registro.id})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo archivar el registro.');
      if (editandoRegistroArea === registro.id) { setEditandoRegistroArea(''); setFormAreaDirectiva({}); }
      await cargarRegistrosAreaDirectiva(areaDirectivaActual.area);
    } catch (error) { setErrorAreaDirectiva('No se pudo archivar el registro.'); }
  };
  const cargarSeguimientoJugador = async (jugadorId = jugadorSeguimientoId) => {
    const version = ++versionSeguimientoJugador.current;
    if (!auth.currentUser || !jugadorId) { setNotasSeguimientoJugador([]); setCargandoSeguimientoJugador(false); return; }
    setCargandoSeguimientoJugador(true); setErrorSeguimientoJugador('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=seguimiento-jugadores&jugadorId=' + encodeURIComponent(jugadorId), {headers:{Authorization:'Bearer '+token},cache:'no-store'});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo cargar el seguimiento.');
      if (version === versionSeguimientoJugador.current) setNotasSeguimientoJugador(Array.isArray(data.registros) ? data.registros : []);
    } catch (error) { if (version === versionSeguimientoJugador.current) { setNotasSeguimientoJugador([]); setErrorSeguimientoJugador('No se pudo cargar el seguimiento.'); } }
    finally { if (version === versionSeguimientoJugador.current) setCargandoSeguimientoJugador(false); }
  };
  const guardarSeguimientoJugador = async (event) => {
    event?.preventDefault?.();
    const jugador = plantilla.find(j=>String(j.id)===String(jugadorSeguimientoId));
    if (!jugador) { setErrorSeguimientoJugador('Selecciona un jugador de la plantilla.'); return; }
    if (!String(formSeguimientoJugador.asunto||'').trim() || !String(formSeguimientoJugador.detalle||'').trim()) { setErrorSeguimientoJugador('Completa el asunto y el detalle.'); return; }
    setGuardandoSeguimientoJugador(true); setErrorSeguimientoJugador('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'guardar-seguimiento-jugador',registroId:editandoSeguimientoJugador||undefined,jugador:{id:String(jugador.id),nombre:String(jugador.nombre||''),categoria:String(jugador.categoria||'')},datos:formSeguimientoJugador})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar el seguimiento.');
      setEditandoSeguimientoJugador('');
      setFormSeguimientoJugador({tipo:'observacion',fecha:new Date().toISOString().slice(0,10),estado:'abierto',responsable:'',proximaFecha:'',asunto:'',detalle:''});
      await cargarSeguimientoJugador(jugador.id);
      setErrorSeguimientoJugador('Seguimiento guardado correctamente.');
    } catch (error) { setErrorSeguimientoJugador('No se pudo guardar el seguimiento.'); }
    finally { setGuardandoSeguimientoJugador(false); }
  };
  const recuperarSeguimientoJugador = async (registro) => {
    if (!registro?.id || !auth.currentUser || !await confirmarClub('¿Recuperar este registro archivado?')) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'recuperar-seguimiento-jugador',registroId:registro.id})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo recuperar el registro.');
      await cargarSeguimientoJugador();
    } catch (error) { setErrorSeguimientoJugador('No se pudo recuperar el registro.'); }
  };
  const archivarSeguimientoJugador = async (registro) => {
    if (!registro?.id || !await confirmarClub('¿Archivar esta nota de seguimiento? Se conservará en el historial y no se eliminará.')) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'archivar-seguimiento-jugador',registroId:registro.id})});
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo archivar la nota.');
      await cargarSeguimientoJugador();
    } catch (error) { setErrorSeguimientoJugador('No se pudo archivar la nota.'); }
  };
  const [perfilSubtab, setPerfilSubtabState] = useState(() => {
    const opcionesPerfil = [
      'panel-directiva', 'mi-perfil', 'usuarios', 'colaboraciones',
      'directiva-tareas', 'directiva-cuotas', 'directiva-renovaciones', 'directiva-documentacion-jugadores', 'directiva-altas-bajas', 'directiva-disponibilidad', 'directiva-protocolo-accidentes', 'directiva-seguro-deportivo', 'directiva-botiquines', 'directiva-convocatorias', 'directiva-inventario',
      'directiva-consumo-firebase', 'directiva-plan-temporada', 'directiva-pospartido', 'directiva-minutos', 'directiva-evaluaciones', 'directiva-rivales', 'directiva-pizarra', 'directiva-entrenamientos', 'directiva-sanciones', 'directiva-incidencias', 'directiva-actas', 'directiva-colaboradores',
      'directiva-documentos', 'directiva-economia', 'directiva-seguimiento',
      'directiva-agenda'
    ];
    try {
      const guardado = JSON.parse(localStorage.getItem('cdra_perfil') || 'null');
      const predeterminado = ['directiva','dani','sergio'].includes(guardado?.gestionProfileId) ? 'panel-directiva' : 'mi-perfil';
      const subtabGuardada = sessionStorage.getItem('cdra_perfil_subtab') || localStorage.getItem('cdra_perfil_subtab');
      if (!opcionesPerfil.includes(subtabGuardada)) return predeterminado;
      if (subtabGuardada.startsWith('directiva-') && !['directiva','dani','sergio'].includes(guardado?.gestionProfileId)) return predeterminado;
      if (['panel-directiva', 'usuarios', 'colaboraciones'].includes(subtabGuardada) && !['directiva','dani','sergio'].includes(guardado?.gestionProfileId)) return predeterminado;
      return subtabGuardada;
    } catch {
      return 'mi-perfil';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('cdra_partidos_subtab', partidosSubtab);
      sessionStorage.setItem('cdra_partidos_subtab', partidosSubtab);
    } catch {}
  }, [partidosSubtab]);

  useEffect(() => {
    try {
      localStorage.setItem('cdra_liga_subtab', ligaSubtab);
      sessionStorage.setItem('cdra_liga_subtab', ligaSubtab);
    } catch {}
  }, [ligaSubtab]);

  // Conserva los filtros elegidos en el Calendario del club al refrescar.
  useEffect(() => {
    try {
      localStorage.setItem('cdra_calendario_categoria', calendarioCategoriaFiltro);
      sessionStorage.setItem('cdra_calendario_categoria', calendarioCategoriaFiltro);
    } catch {}
  }, [calendarioCategoriaFiltro]);

  useEffect(() => {
    try {
      localStorage.setItem('cdra_calendario_tipo', calendarioFiltroTipo);
      sessionStorage.setItem('cdra_calendario_tipo', calendarioFiltroTipo);
    } catch {}
  }, [calendarioFiltroTipo]);

  useEffect(() => {
    try {
      localStorage.setItem('cdra_avisos_subtab', avisosSubtab);
      sessionStorage.setItem('cdra_avisos_subtab', avisosSubtab);
    } catch {}
  }, [avisosSubtab]);

  useEffect(() => {
    try {
      localStorage.setItem('cdra_perfil_subtab', perfilSubtab);
      sessionStorage.setItem('cdra_perfil_subtab', perfilSubtab);
    } catch {}
  }, [perfilSubtab]);

  const areaDirectivaActual = AREAS_GESTION_DIRECTIVA[perfilSubtab];
  const [generoPerfilesTab, setGeneroPerfilesTabState] = useState(() => { try { const v=sessionStorage.getItem('cdra_genero_perfiles') || localStorage.getItem('cdra_genero_perfiles'); return ['masculina','femenina'].includes(v) ? v : 'masculina'; } catch { return 'masculina'; } });
  const [isAdmin, setIsAdmin] = useState(() => {
    try { return sessionStorage.getItem('cdra_admin_activa') === '1'; }
    catch (error) { console.warn('No se pudo leer el estado local de Directiva.', error); return false; }
  });
  useEffect(() => {
    if (tab !== 'perfil' || !areaDirectivaActual || !isAdmin || !['directiva','dani','sergio'].includes(perfil?.gestionProfileId)) return;
    setFormAreaDirectiva({}); setEditandoRegistroArea('');
    cargarRegistrosAreaDirectiva(areaDirectivaActual.area);
  }, [tab, perfilSubtab, isAdmin, perfil?.gestionProfileId]);

  useEffect(() => {
    if (tab !== 'perfil' || perfilSubtab !== 'directiva-tareas' || !isAdmin || !['directiva','dani','sergio'].includes(perfil?.gestionProfileId)) return;
    cargarTareasDirectiva();
  }, [tab, perfilSubtab, isAdmin, perfil?.gestionProfileId, cargarTareasDirectiva]);
  const [firebaseOk, setFirebaseOk] = useState(false);
  const [refrescandoDatos, setRefrescandoDatos] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [escudoCargado, setEscudoCargado] = useState(true);

  const [permisoNotifMovil, setPermisoNotifMovil] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [alertaAvisoEntrante, setAlertaAvisoEntrante] = useState(null);
  const [alertaSistema, setAlertaSistema] = useState(null);
  const [dialogoClub, setDialogoClub] = useState(null);
  const [dialogoClubValor, setDialogoClubValor] = useState('');
  const resolverDialogoClubRef = useRef(null);
  const abrirDialogoClub = (config) => new Promise(resolve => {
    if (resolverDialogoClubRef.current) resolverDialogoClubRef.current(null);
    resolverDialogoClubRef.current = resolve;
    setDialogoClubValor('');
    setDialogoClub(config);
  });
  const confirmarClub = (mensaje, titulo = 'Confirmar acción') => abrirDialogoClub({ tipo: 'confirm', mensaje: String(mensaje), titulo });
  const solicitarEntradaClub = (mensaje, titulo = 'Introduce el dato') => abrirDialogoClub({ tipo: 'prompt', mensaje: String(mensaje), titulo });
  const cerrarDialogoClub = (resultado) => {
    const resolver = resolverDialogoClubRef.current;
    resolverDialogoClubRef.current = null;
    setDialogoClub(null);
    setDialogoClubValor('');
    if (resolver) resolver(resultado);
  };
  useEffect(() => {
    if (!dialogoClub) return undefined;
    const manejarTeclaDialogo = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        cerrarDialogoClub(dialogoClub.tipo === 'prompt' ? null : false);
      }
    };
    document.addEventListener('keydown', manejarTeclaDialogo);
    return () => document.removeEventListener('keydown', manejarTeclaDialogo);
  }, [dialogoClub]);
  const mostrarAlerta = (mensaje, tipoExplicito = null) => {
    const texto = String(mensaje ?? 'Ha ocurrido algo inesperado.');
    const esError = /error|no se pudo|no se ha podido|no encontramos|no se encontr|no existe|incorrect|obligatorio|no coincide|falló|fallo|caducad|bloqueado|denegad|no podrás|no puede haber/i.test(texto);
    const esExito = /correctamente|se ha enviado|hemos enviado|aviso publicado|cuenta creada|perfil guardado|perfil de .* creado|actualizado correctamente|restablecido a/i.test(texto);
    setAlertaSistema({
      mensaje: texto,
      tipo: ['error','success','info'].includes(tipoExplicito) ? tipoExplicito : esError ? 'error' : esExito ? 'success' : 'info'
    });
  };
  useEffect(() => {
    // Retira credenciales y banderas de sesión de versiones anteriores del almacenamiento persistente.
    try {
      localStorage.removeItem('cdra_pin_directiva');
      localStorage.removeItem('cdra_sesion_activa');
      localStorage.removeItem('cdra_admin_activa');
    } catch {}
  }, []);

  const avisosVistosRef = useRef(new Set());
  const inicializadoAvisosRef = useRef(false);
  const nombreUsuarioActualRef = useRef('');

  const [pinDirectiva, setPinDirectiva] = useState(() => {
    try { localStorage.removeItem('cdra_pin_directiva'); sessionStorage.removeItem('cdra_pin_directiva'); return PIN_DIRECTIVA_INICIAL; }
    catch (error) { console.warn('No se pudo leer la preferencia local del PIN de Directiva.', error); return PIN_DIRECTIVA_INICIAL; }
  });
  const [pinDirActualInput, setPinDirActualInput] = useState('');
  const [pinDirNuevoInput, setPinDirNuevoInput] = useState('');
  const [pinDirConfirmInput, setPinDirConfirmInput] = useState('');

  useEffect(() => {
    nombreUsuarioActualRef.current = (perfil?.nombre || '').trim().toLowerCase();
  }, [perfil?.nombre]);

  const [perfilesClub, setPerfilesClub] = useState(() =>
    deduplicarPerfilesLista(leerListaLocal('cdra_perfiles_club', []))
  );

  const [sesionIniciada, setSesionIniciada] = useState(() => {
    // Una marca de sesión antigua no debe bloquear el acceso público.
    // Solo se restaura automáticamente si el perfil guardado está completo.
    try {
      if (sessionStorage.getItem('cdra_sesion_activa') !== '1') return false;
      const perfilGuardado = JSON.parse(sessionStorage.getItem('cdra_perfil') || 'null');
      return Boolean(perfilGuardado && typeof perfilGuardado === 'object' && (
        esRolSinDorsal(perfilGuardado.rol) ||
        perfilJugadorCompleto(perfilGuardado)
      ));
    } catch (error) {
      console.warn('No se pudo restaurar la sesión local; se mostrará el acceso público.', error);
      return false;
    }
  });

  const [medallasDatos, setMedallasDatos] = useState({ registros: [], automaticas: [], salonFama: [], temporadaActual: '2026/27' });
  const [medallasCargando, setMedallasCargando] = useState(false);
  const [mostrarPremiosRetirados, setMostrarPremiosRetirados] = useState(false);
  const [ultimaActualizacionPremios, setUltimaActualizacionPremios] = useState(() => {
    try { return localStorage.getItem('cdra_premios_ultimo_calculo') || ''; } catch { return ''; }
  });
  const [medallasError, setMedallasError] = useState('');
  const [medallasCategoria, setMedallasCategoriaState] = useState(() => { try { const v = sessionStorage.getItem('cdra_medallas_categoria') || localStorage.getItem('cdra_medallas_categoria'); return ['todo', ...CATEGORIAS_VISIBLES_CLUB].includes(v) ? v : 'todo'; } catch { return 'todo'; } });
  const setMedallasCategoria = (v) => { setMedallasCategoriaState(v); try { sessionStorage.setItem('cdra_medallas_categoria',v); localStorage.setItem('cdra_medallas_categoria',v); } catch {} };
  const [medallasTemporada, setMedallasTemporadaState] = useState(() => { try { const v = sessionStorage.getItem('cdra_medallas_temporada') || localStorage.getItem('cdra_medallas_temporada'); return ['actual','todas'].includes(v) ? v : 'actual'; } catch { return 'actual'; } });
  const setMedallasTemporada = (v) => { setMedallasTemporadaState(v); try { sessionStorage.setItem('cdra_medallas_temporada',v); localStorage.setItem('cdra_medallas_temporada',v); } catch {} };
  const [medallaJugadorId, setMedallaJugadorId] = useState('');
  const [medallaCatalogoId, setMedallaCatalogoId] = useState('mejor-companero');
  const [medallaMotivo, setMedallaMotivo] = useState('');
  const [medallaPartidoId,setMedallaPartidoId]=useState('');
  const medallaPorPartido=['mvp-jornada','esfuerzo-jornada','companero-jornada','legendario-debut-gol','sorpresa-relampago','sorpresa-decisivo','sorpresa-union','sorpresa-recuperacion','sorpresa-precision'].includes(medallaCatalogoId);
  const [debutConfirmado,setDebutConfirmado]=useState(false);
  const [mostrarFormularioMedalla, setMostrarFormularioMedalla] = useState(false);
  const [vistaPremios, setVistaPremios] = useState('inicio');
  const titulosVistaPremios = {"premios-colectivos":"Operación Gloria","premios-misiones":"Misiones Altamira","premios-familia":"Orgullo Altamira","premios-reconocimientos":"Reconocimientos","premios-gala":"Gala anual","premios-fichas":"Fichas y diplomas","premios-palmares":"Palmarés del club","premios-salon":"Salón de la Fama","premios-distinciones":"Distinciones","premios-guia":"Cómo conseguir medallas","premios-gestion":"Gestión de premios"};
  const gestionPremiosVisible = ['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId || ''));
  const premiosRequierenDatos = ['premios-reconocimientos','premios-gala','premios-fichas','premios-salon','premios-distinciones','premios-gestion'].includes(vistaPremios);
  const abrirVistaPremios = id => {
    if(id!=='inicio'&&!Object.prototype.hasOwnProperty.call(titulosVistaPremios,id))return;
    if(id==='premios-gestion'&&!gestionPremiosVisible)return;
    setMostrarFormularioMedalla(false);
    setVistaPremios(id);
  };
  useEffect(()=>{
    if(tab!=='premios'){setVistaPremios('inicio');setMostrarFormularioMedalla(false);}
    else if(vistaPremios==='premios-gestion'&&!gestionPremiosVisible){setVistaPremios('inicio');setMostrarFormularioMedalla(false);}
  },[tab,vistaPremios,gestionPremiosVisible]);
  useEffect(()=>{
    if(tab!=='premios')return;
    const destino=document.getElementById('premios-navegacion-superior');
    if(destino){destino.scrollIntoView({block:'start',behavior:'auto'});destino.focus({preventScroll:true});}
  },[tab,vistaPremios]);
  const [guardandoMedalla, setGuardandoMedalla] = useState(false);
  const actualizacionMedallasAutomaticaRef = useRef(false);

  const cargarMedallasClub = useCallback(async () => {
    if (!auth.currentUser) return;
    setMedallasCargando(true);
    setMedallasError('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=medallas', {
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron cargar los premios.');
      setMedallasDatos({
        registros: Array.isArray(data.registros) ? data.registros : [],
        automaticas: Array.isArray(data.automaticas) ? data.automaticas : [],
        salonFama: Array.isArray(data.salonFama) ? data.salonFama : [],
        temporadaActual: String(data.temporadaActual || '2026/27')
      });
    } catch (error) {
      setMedallasError('No se pudieron cargar los premios.');
    } finally {
      setMedallasCargando(false);
    }
  }, []);

  const concederMedallaManual = async (event) => {
    event?.preventDefault?.();
    const jugador = plantilla.find(j => String(j.id) === String(medallaJugadorId));
    if (!jugador) { setMedallasError('Selecciona un jugador o jugadora de la plantilla.'); return; }
    if (!String(medallaMotivo || '').trim()) { setMedallasError('Explica brevemente el motivo del reconocimiento.'); return; }
    if(medallaPorPartido&&!medallaPartidoId){setMedallasError('Selecciona el encuentro con acta oficial.');return;}
    if(medallaCatalogoId==='legendario-debut-gol'&&!debutConfirmado){setMedallasError('Confirma documentalmente que es su debut.');return;}
    setGuardandoMedalla(true);
    setMedallasError('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          action: 'conceder-medalla',
          jugador: { id: String(jugador.id), nombre: String(jugador.nombre || ''), categoria: String(jugador.categoria || ''), playerKey: obtenerClaveUnicaPerfil(jugador) },
          medallaId: medallaCatalogoId,
          motivo: medallaMotivo,
          ...(medallaPorPartido?{partidoId:medallaPartidoId}:{}),
          ...(medallaCatalogoId==='legendario-debut-gol'?{debutConfirmado}:{})
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo conceder la medalla.');
      setMedallaMotivo('');
      setMedallaPartidoId('');
      setDebutConfirmado(false);
      setMostrarFormularioMedalla(false);
      await cargarMedallasClub();
      setMedallasError('Reconocimiento concedido correctamente.');
    } catch (error) {
      setMedallasError('No se pudo conceder la medalla.');
    } finally {
      setGuardandoMedalla(false);
    }
  };

  const actualizarLogrosAutomaticos = async (opciones = {}) => {
    const silencioso = Boolean(opciones.silencioso);
    if (!auth.currentUser) return;
    setGuardandoMedalla(true);
    if (!silencioso) setMedallasError('');
    try {
      const token = await auth.currentUser.getIdToken();
      const golesTemporada = golesPorJugadorHistorial?.temporadaActual instanceof Map
        ? golesPorJugadorHistorial.temporadaActual : new Map();
      const golesJugadores = plantilla
        .filter(jugador => jugador?.id && !esRolSinDorsal(jugador?.rol) && jugador?.nombre && jugador?.categoria)
        .map(jugador => ({
          jugadorId: String(jugador.id),
          playerKey: obtenerClaveUnicaPerfil(jugador),
          goles: Number(golesTemporada.get(String(jugador.id)) || 0)
        }))
        .filter(item => Number.isInteger(item.goles) && item.goles > 0);
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'actualizar-medallas-automaticas', golesJugadores })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron actualizar los logros automáticos.');
      const fechaCalculo = new Date().toISOString();
      setUltimaActualizacionPremios(fechaCalculo);
      try { localStorage.setItem('cdra_premios_ultimo_calculo', fechaCalculo); } catch {}
      await cargarMedallasClub();
      const nuevosPremiosGoles = Number(data.nuevasGoles) || 0;
      const nuevosOtrosLogros = Math.max(0, (Number(data.nuevas) || 0) - nuevosPremiosGoles);
      const resumenLogros = [];
      if (nuevosPremiosGoles) resumenLogros.push(nuevosPremiosGoles + ' premio(s) por goles oficiales');
      if (nuevosOtrosLogros) resumenLogros.push(nuevosOtrosLogros + ' otro(s) logro(s) automático(s)');
      if (!silencioso) setMedallasError(resumenLogros.length
        ? 'Se han concedido: ' + resumenLogros.join(' y ') + '.'
        : 'Los logros automáticos están actualizados. No hay nuevos objetivos alcanzados.');
    } catch (error) {
      if (silencioso) console.warn('[medallas-automaticas] No se pudieron actualizar:', error.message || error);
      else setMedallasError('No se pudieron actualizar los logros automáticos.');
    } finally {
      setGuardandoMedalla(false);
    }
  };

  const eliminarMedallaRetirada = async (registro) => {
    if (!['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId || '')) || registro?.archivado !== true || registro?.origen !== 'manual' || !registro.id) return;
    if (!await confirmarClub('¿Eliminar definitivamente el reconocimiento de '+(registro.jugadorNombre || 'este jugador')+'? Esta acción no se puede deshacer.')) return;
    setGuardandoMedalla(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer '+token},
        body:JSON.stringify({action:'eliminar-medalla-retirada',registroId:registro.id})
      });
      const data = await response.json().catch(()=>({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo eliminar el reconocimiento.');
      await cargarMedallasClub();
      setMedallasError('Reconocimiento eliminado definitivamente.');
    } catch(error) { setMedallasError('No se pudo eliminar el reconocimiento.'); }
    finally { setGuardandoMedalla(false); }
  };

  const revocarMedallaManual = async (registro) => {
    if (!registro?.id || registro.origen === 'automatico' || !await confirmarClub('¿Retirar este reconocimiento? Se conservará en el historial y no se eliminará.')) return;
    setMedallasError('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'revocar-medalla', registroId: registro.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo retirar el reconocimiento.');
      await cargarMedallasClub();
    } catch (error) {
      setMedallasError('No se pudo retirar el reconocimiento.');
    }
  };

  useEffect(() => {
    if (tab !== 'premios' || !sesionIniciada || !premiosRequierenDatos) return undefined;
    let cancelado = false;
    // Espera a que Firebase restaure la sesión antes de consultar los logros.
    // Así, al volver a esta pestaña, no se queda vacía por un auth.currentUser temporalmente nulo.
    const cancelarEscucha = onAuthStateChanged(auth, usuario => {
      if (usuario && !cancelado) cargarMedallasClub();
    });
    return () => {
      cancelado = true;
      cancelarEscucha();
    };
  }, [tab, sesionIniciada, cargarMedallasClub, premiosRequierenDatos]);

  useEffect(() => {
    if (avisosSubtab !== 'notificaciones' || !sesionIniciada || !auth.currentUser) return;
    let cancelado = false;
    (async () => {
      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/historial-jugadores?tipo=avisos-leidos', {
          headers: { Authorization: 'Bearer ' + token },
          cache: 'no-store'
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || cancelado) return;
        const locales = JSON.parse(localStorage.getItem(claveLecturasAvisos) || '[]');
        const ids = [...new Set([...(Array.isArray(locales) ? locales.map(String) : []), ...(Array.isArray(data.leidos) ? data.leidos.map(String) : [])])];
        if (cancelado) return;
        setAvisosLeidos(new Set(ids));
        guardarLocalSeguro(claveLecturasAvisos, JSON.stringify(ids));
        // Migra al servidor las lecturas que ya existían en el almacenamiento local.
        if (Array.isArray(locales) && locales.length) await enviarLecturasAvisosCompartidas(locales.map(String));
      } catch {
        // Si no hay conexión, se conservan las lecturas locales y se reintenta al volver al centro.
      }
    })();
    return () => { cancelado = true; };
  }, [avisosSubtab, sesionIniciada, claveLecturasAvisos, perfil?.gestionProfileId]);

  // Recuperar la sesión de gestión en una pestaña nueva únicamente tras validación del servidor.
  useEffect(() => {
    if (sesionIniciada) return;
    let cancelado = false;
    const cancelarEscucha = onAuthStateChanged(auth, async usuario => {
      if (!usuario || cancelado) return;
      try {
        const token = await usuario.getIdToken();
        const consultar = action => fetch('/api/gestion-perfil-auth', {
          method: 'POST', credentials: 'same-origin', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ action })
        });
        const respuesta = await consultar('status');
        if (!respuesta.ok || cancelado) return;
        const estado = await respuesta.json();
        if (!estado.ok || estado.mustChangePassword !== false || !['directiva','dani','sergio'].includes(estado.profileId)) return;
        const lista = await consultar('list-profiles');
        if (!lista.ok || cancelado) return;
        const datos = await lista.json();
        const ficha = datos.perfiles?.find(p => p.gestionProfileId === estado.profileId);
        if (!ficha || cancelado || auth.currentUser?.uid !== usuario.uid) return;
        const restaurado = { ...ficha, authUid: usuario.uid, correo: usuario.email, pinUsuario: '', esReservaDirectiva: true, gestionProfileId: estado.profileId };
        guardarLocalSeguro('cdra_perfil', restaurado);
        guardarLocalSeguro('cdra_sesion_activa', '1');
        guardarLocalSeguro('cdra_admin_activa', '1');
        setPerfil(restaurado);
        setForzarCambioClaveGestion(false);
        setForzarOnboarding(false);
        setIsAdmin(true);
        setSesionIniciada(true);
      } catch {
        // Sin validación positiva no se concede acceso.
      }
    });
    return () => { cancelado = true; cancelarEscucha(); };
  }, [sesionIniciada]);

  // Una sesión antigua guardada en el dispositivo nunca sustituye la cookie segura.
  useEffect(() => {
    if (!sesionIniciada || (!perfil?.esReservaDirectiva && !perfil?.gestionProfileId)) return;
    let cancelado = false;
    const cancelarEscucha = onAuthStateChanged(auth, async usuario => {
      if (cancelado) return;
      try {
        const token = usuario ? await usuario.getIdToken() : '';
        const response = token ? await fetch('/api/gestion-perfil-auth', {
          method: 'POST', credentials: 'same-origin', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ action: 'status' })
        }) : null;
        const data = response?.ok ? await response.json() : null;
        if (cancelado) return;
        if (data?.ok && perfil?.gestionProfileId && data.profileId === perfil.gestionProfileId) {
          const autorizado = ['directiva','dani','sergio'].includes(data.profileId);
          setForzarCambioClaveGestion(data.mustChangePassword === true);
          setIsAdmin(autorizado && data.mustChangePassword !== true);
          if (autorizado && data.mustChangePassword !== true) guardarLocalSeguro('cdra_admin_activa', '1');
          else { localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa'); }
          return;
        }
        guardarLocalSeguro('cdra_sesion_activa', '0');
        localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
        setIsAdmin(false);
        setSesionIniciada(false);
        setSelectorPerfilesGestion(null);
        mostrarAlerta('No se pudo validar la sesión individual de gestión. Vuelve a identificarte.');
        await signOut(auth).catch(() => {});
      } catch {
        if (cancelado) return;
        setIsAdmin(false);
        setSesionIniciada(false);
        guardarLocalSeguro('cdra_sesion_activa', '0');
        localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
        mostrarAlerta('No se pudo comprobar la sesión de gestión. Comprueba la conexión e inténtalo de nuevo.');
      }
    });
    return () => { cancelado = true; cancelarEscucha(); };
  }, [sesionIniciada, perfil?.esReservaDirectiva, perfil?.gestionProfileId]);

  // Gestos horizontales para cambiar de pestaña sin interferir con la barra
  // de navegación ni con tablas, carruseles o controles desplazables.
  useEffect(() => {
    if (!sesionIniciada) return undefined;

    const pestañasDeslizables = ['inicio', 'partidos', 'plantilla', 'avisos', 'perfil', 'liga', 'resultados-liga'];
    let inicioX = 0;
    let inicioY = 0;
    let objetivoInicio = null;

    const alIniciarToque = (evento) => {
      if (!evento.touches || evento.touches.length !== 1) {
        objetivoInicio = null;
        return;
      }
      const objetivo = evento.target;
      if (objetivo.closest('.bottom-nav, input, textarea, select, button, a, [data-no-swipe], .table-wrap, .carousel, .horizontal-scroll')) {
        objetivoInicio = null;
        return;
      }
      const desplazable = objetivo.closest('[class*="scroll"], [style*="overflow-x"]');
      if (desplazable && desplazable.scrollWidth > desplazable.clientWidth + 4) {
        objetivoInicio = null;
        return;
      }
      inicioX = evento.touches[0].clientX;
      inicioY = evento.touches[0].clientY;
      objetivoInicio = objetivo;
    };

    const alTerminarToque = (evento) => {
      if (!objetivoInicio || !evento.changedTouches || evento.changedTouches.length !== 1) return;
      const diferenciaX = evento.changedTouches[0].clientX - inicioX;
      const diferenciaY = evento.changedTouches[0].clientY - inicioY;
      objetivoInicio = null;
      if (Math.abs(diferenciaX) < 65 || Math.abs(diferenciaY) > 85) return;

      const indiceActual = pestañasDeslizables.indexOf(tab);
      if (indiceActual < 0) return;
      const siguienteIndice = diferenciaX < 0 ? indiceActual + 1 : indiceActual - 1;
      if (siguienteIndice < 0 || siguienteIndice >= pestañasDeslizables.length) return;

      setShowForm(false);
      setEditandoAvisoId(null);
      setTab(pestañasDeslizables[siguienteIndice]);
    };

    const cancelarToque = () => { objetivoInicio = null; };
    document.addEventListener('touchstart', alIniciarToque, { passive: true });
    document.addEventListener('touchend', alTerminarToque, { passive: true });
    document.addEventListener('touchcancel', cancelarToque, { passive: true });
    return () => {
      document.removeEventListener('touchstart', alIniciarToque);
      document.removeEventListener('touchend', alTerminarToque);
      document.removeEventListener('touchcancel', cancelarToque);
    };
  }, [sesionIniciada, tab]);

  const [identificadorLoginInput, setIdentificadorLoginInput] = useState('');
  const [pinLoginInput, setPinLoginInput] = useState('');
  const [modoRegistroJugador, setModoRegistroJugador] = useState(false);
  const [formFechaNacimiento, setFormFechaNacimiento] = useState('');
  const [solicitudFechaNacimiento, setSolicitudFechaNacimiento] = useState(false);
  const [fechaNacimientoExistente, setFechaNacimientoExistente] = useState('');
  const [guardandoFechaNacimiento, setGuardandoFechaNacimiento] = useState(false);
  const [errorFechaNacimiento, setErrorFechaNacimiento] = useState('');
  const [correoPendienteVerificacion, setCorreoPendienteVerificacion] = useState('');
  const [selectorPerfilesGestion, setSelectorPerfilesGestion] = useState(null);
  const [selectorPerfilesJugador, setSelectorPerfilesJugador] = useState(null);
  const [perfilGestionPendiente, setPerfilGestionPendiente] = useState(null);
  const [claveGestionInput, setClaveGestionInput] = useState('');
  const [errorGestionAuth, setErrorGestionAuth] = useState('');
  const [credencialesInicialesGestion, setCredencialesInicialesGestion] = useState(null);
  const [claveActualGestion, setClaveActualGestion] = useState('');
  const [claveRevocarGestion, setClaveRevocarGestion] = useState('');
  const [mostrarRevocarGestion, setMostrarRevocarGestion] = useState(false);
  const [revocandoGestion, setRevocandoGestion] = useState(false);
  const [claveNuevaGestion, setClaveNuevaGestion] = useState('');
  const [claveConfirmGestion, setClaveConfirmGestion] = useState('');
  const [forzarCambioClaveGestion, setForzarCambioClaveGestion] = useState(false);
  const [mostrarCambioClaveGestion, setMostrarCambioClaveGestion] = useState(false);
  const [mostrarAccesoPublico, setMostrarAccesoPublico] = useState(false);
  const [forzarOnboarding, setForzarOnboarding] = useState(false);
  const dialogoColaboradorRef=useRef(null);
  const [mostrarEnlacePatrocinio,setMostrarEnlacePatrocinio]=useState(false);
  const [mensajeEnlacePatrocinio,setMensajeEnlacePatrocinio]=useState('');
  const [formColaborador, setFormColaborador] = useState({ empresa: '', contacto: '', telefono: '', email: '', tipo: '', mensaje: '', consentimiento: false, website: '' });
  const [enviandoColaborador, setEnviandoColaborador] = useState(false);
  const [codigoColaborador, setCodigoColaborador] = useState('');
  const [codigoColaboradorEnviado, setCodigoColaboradorEnviado] = useState(false);
  const [resultadoColaborador, setResultadoColaborador] = useState('');
  const [solicitudesColaborador, setSolicitudesColaborador] = useState([]);
  const [cargandoSolicitudesColaborador, setCargandoSolicitudesColaborador] = useState(false);
  const [errorSolicitudesColaborador, setErrorSolicitudesColaborador] = useState('');
  const [borradoresSolicitudesColaborador, setBorradoresSolicitudesColaborador] = useState({});
  const [guardandoSolicitudColaborador, setGuardandoSolicitudColaborador] = useState('');
  const [recargarSolicitudesColaborador, setRecargarSolicitudesColaborador] = useState(0);

  useEffect(() => {
    if (perfilSubtab !== 'colaboraciones' || !isAdmin || !['directiva','dani','sergio'].includes(perfil?.gestionProfileId)) return;
    let cancelado = false;
    setCargandoSolicitudesColaborador(true);
    setErrorSolicitudesColaborador('');
    const cargarSolicitudes = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        const response = await fetch('/api/solicitudes-colaboradores', {
          method:'GET', credentials:'same-origin',
          headers:{ Authorization:'Bearer ' + (token || '') }
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'No se pudieron cargar las solicitudes.');
        if (cancelado) return;
        const items = Array.isArray(data.solicitudes) ? data.solicitudes : [];
        setSolicitudesColaborador(items);
        setBorradoresSolicitudesColaborador(Object.fromEntries(items.map(item => [item.id, {
          estado:item.estado || 'pendiente',
          observaciones:item.observaciones || ''
        }])));
      } catch (error) {
        if (!cancelado) setErrorSolicitudesColaborador('No se pudieron cargar las solicitudes.');
      } finally {
        if (!cancelado) setCargandoSolicitudesColaborador(false);
      }
    };
    cargarSolicitudes();
    return () => { cancelado = true; };
  }, [perfilSubtab, isAdmin, perfil?.gestionProfileId, recargarSolicitudesColaborador]);

  const [formNombre, setFormNombre] = useState(perfil.nombre || '');
  const [formCorreo, setFormCorreo] = useState(perfil.correo || '');
  const [formCorreoConfirm, setFormCorreoConfirm] = useState('');
  const [formRol, setFormRol] = useState(perfil.rol || 'Jugador');
  const [formCategoria, setFormCategoria] = useState(perfil.categoria || '');
  const [formDorsal, setFormDorsal] = useState(perfil.dorsal === '0' ? '' : (perfil.dorsal || ''));
  const [formTelefono, setFormTelefono] = useState(perfil.telefono || '');
  const [formEdad, setFormEdad] = useState(perfil.edad || '');
  const [formFoto, setFormFoto] = useState(perfil.foto || '');
  const [formPinNuevo, setFormPinNuevo] = useState(perfil.pinUsuario || '');
  const [formPinConfirm, setFormPinConfirm] = useState(perfil.pinUsuario || '');

  const [nuevoPerfilEspecial, setNuevoPerfilEspecial] = useState({
    rolEspecial: 'Entrenador',
    nombre: '',
    pinUsuario: '',
    foto: ''
  });

  const rolActual = String(perfil?.rol || '').toLowerCase();
  const puedeVerTelefonosPrivados =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedeVerCorreosPrivados =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedeGestionarAlaYGoles =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedePublicarAvisos =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const sinDorsalUsuarioActual = esRolSinDorsal(perfil?.rol);

  const [categoriaPlantillaActiva, setCategoriaPlantillaActivaState] = useState(() => { try { const v=sessionStorage.getItem('cdra_categoria_plantilla') || localStorage.getItem('cdra_categoria_plantilla'); if (CATEGORIAS_CLUB.includes(v)) return v; } catch {} const categoriaPerfil = String(perfil?.categoria || '').trim(); return CATEGORIAS_CLUB.find((cat) => cat === categoriaPerfil) || CATEGORIAS_CLUB[0]; });
  const [mostrarMenuCategoriasPlantilla, setMostrarMenuCategoriasPlantilla] = useState(false);
  const [plantilla, setPlantilla] = useState(() =>
    leerListaLocal('cdra_plantilla_local', []).filter((jugador) => !esJugadorDeDemostracion(jugador))
  );
  useEffect(() => {
    if (tab !== 'perfil' || perfilSubtab !== 'directiva-seguimiento' || !isAdmin || !['directiva','dani','sergio'].includes(perfil?.gestionProfileId)) {
      versionSeguimientoJugador.current++;
      setNotasSeguimientoJugador([]); setCargandoSeguimientoJugador(false); setEditandoSeguimientoJugador('');
      setFormSeguimientoJugador({tipo:'observacion',fecha:new Date().toISOString().slice(0,10),estado:'abierto',responsable:'',proximaFecha:'',asunto:'',detalle:''});
      return;
    }
    const primerJugador = plantilla.find(j=>String(j?.id||'').trim());
    if (!jugadorSeguimientoId && primerJugador) setJugadorSeguimientoId(String(primerJugador.id));
    if (jugadorSeguimientoId) cargarSeguimientoJugador(jugadorSeguimientoId);
  }, [tab, perfilSubtab, isAdmin, perfil?.gestionProfileId, jugadorSeguimientoId, plantilla.length]);

  const [vistaPlantilla, setVistaPlantillaState] = useState(() => { try { const v=sessionStorage.getItem('cdra_vista_plantilla') || localStorage.getItem('cdra_vista_plantilla'); return ['activa','historial'].includes(v) ? v : 'activa'; } catch { return 'activa'; } });
  const [historialJugadores, setHistorialJugadores] = useState([]);
  const [historialCargando, setHistorialCargando] = useState(false);
  const [historialError, setHistorialError] = useState('');
  const [categoriaHistorialActiva, setCategoriaHistorialActiva] = useState('');
  const [busquedaHistorial, setBusquedaHistorialState] = useState(() => { try { return sessionStorage.getItem('cdra_busqueda_historial') ?? localStorage.getItem('cdra_busqueda_historial') ?? ''; } catch { return ''; } });
  const jugadoresCategoriaActiva = plantilla.filter((jugador) => {
    const categoriaJugador = String(jugador.categoria || '').trim();
    if (!categoriaJugador) return false;
    const generoJugador = categoriaJugador.endsWith('♀') ? '♀' : categoriaJugador.endsWith('♂') ? '♂' : '';
    const generoSeleccionado = categoriaPlantillaActiva.endsWith('♀') ? '♀' : '♂';
    return normalizarCategoria(categoriaJugador) === normalizarCategoria(categoriaPlantillaActiva) &&
      (!generoJugador || generoJugador === generoSeleccionado);
  });
  const jugadoresSinCategoria = plantilla.filter((jugador) => !String(jugador.categoria || '').trim());
  const [avisos, setAvisos] = useState(() => leerListaLocal('cdra_avisos_local', DEMO_AVISOS));
  const [editandoAvisoId, setEditandoAvisoId] = useState(null);
  const [formEdicionAviso, setFormEdicionAviso] = useState({
    titulo: '',
    mensaje: '',
    urgente: false
  });

  const plantillaLenRef = useRef(plantilla.length);

  useEffect(() => {
    plantillaLenRef.current = plantilla.length;
  }, [plantilla.length]);

  const miIdPerfil = crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '');
  const miClavePerfil = obtenerClaveUnicaPerfil({ ...perfil, id: miIdPerfil });

  const jugadoresCategoriaRegistroAsistencia = useMemo(() => (Array.isArray(plantilla) ? plantilla : [])
    .filter(j => !esRolSinDorsal(j?.rol))
    .filter(j => String(j?.nombre || '').trim() && String(j?.categoria || '').trim())
    .sort((a,b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es') || String(a.categoria || '').localeCompare(String(b.categoria || ''), 'es')),
  [plantilla]);

  const jugadoresFiltradosRegistroAsistencia = useMemo(() => {
    const termino = String(busquedaJugadorAsistencia || '').trim().toLocaleLowerCase('es')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const porCategoria = categoriaSesionAsistencia ? jugadoresCategoriaRegistroAsistencia.filter(j => { const genero = c => /♀|valenta|\bfemenin[oa]\b|\bfem\b/i.test(String(c || '')) ? '♀' : /♂|\bmasculin[oa]\b|\bmasc\b/i.test(String(c || '')) ? '♂' : ''; const a = genero(j.categoria), b = genero(categoriaSesionAsistencia); return normalizarCategoria(j.categoria) === normalizarCategoria(categoriaSesionAsistencia) && (!a || !b || a === b); }) : jugadoresCategoriaRegistroAsistencia;
    if (!termino) return porCategoria;
    return porCategoria.filter(j => String(j.nombre || '')
      .toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(termino));
  }, [jugadoresCategoriaRegistroAsistencia, busquedaJugadorAsistencia, categoriaSesionAsistencia]);


  const resumenEstadisticasAsistencia = useMemo(() => {
    const porJugador = new Map();
    const sesiones = new Map();
    const registrosValidos=registrosAsistenciaSesiones.filter(r=>r&&String(r.playerKey||'').trim()&&['entrenamiento','partido'].includes(r.tipo)&&['asistio','falto','justificada','retraso'].includes(r.estado));
    for (const registro of registrosValidos) {
      if (!registro || !['entrenamiento','partido'].includes(String(registro.tipo)) || !['asistio','falto','justificada','retraso'].includes(String(registro.estado))) continue;
      const clave = String(registro.playerKey || '');
      if (!clave) continue;
      const actual = porJugador.get(clave) || { nombre: registro.nombre || 'Jugador', categoria: registro.categoria || '', entrenamientos: { asistio: 0, falto: 0, justificada: 0, retraso: 0 }, partidos: { asistio: 0, falto: 0, justificada: 0, retraso: 0 } };
      const grupo = registro.tipo === 'partido' ? 'partidos' : 'entrenamientos';
      actual[grupo][registro.estado] += 1;
      porJugador.set(clave, actual);
      sesiones.set(String(registro.sessionId || registro.id), true);
    }
    const jugadores = Array.from(porJugador.values()).map(j => {
      // Las ausencias justificadas se muestran, pero no penalizan el porcentaje efectivo.
      const total = Object.values(j.entrenamientos).reduce((a,b)=>a+b,0) + Object.values(j.partidos).reduce((a,b)=>a+b,0);
      const asistencias = j.entrenamientos.asistio + j.partidos.asistio + j.entrenamientos.retraso + j.partidos.retraso;
      const totalEntrenosJugador = j.entrenamientos.asistio+j.entrenamientos.falto+j.entrenamientos.retraso;
      const totalPartidosJugador = j.partidos.asistio+j.partidos.falto+j.partidos.retraso;
      const sesionesConsideradas = totalEntrenosJugador + totalPartidosJugador;
      return {
        ...j,
        totalSesiones: total,
        porcentaje: sesionesConsideradas ? Math.round(asistencias / sesionesConsideradas * 100) : null,
        porcentajeEntrenamientos: totalEntrenosJugador ? Math.round((j.entrenamientos.asistio+j.entrenamientos.retraso) / totalEntrenosJugador * 100) : null,
        porcentajePartidos: totalPartidosJugador ? Math.round((j.partidos.asistio+j.partidos.retraso) / totalPartidosJugador * 100) : null
      };
    }).sort((a,b) => (b.porcentaje??-1)-(a.porcentaje??-1) || a.nombre.localeCompare(b.nombre,'es'));
    const totalEntrenos = registrosValidos.filter(r => r?.tipo === 'entrenamiento' && ['asistio','falto','justificada','retraso'].includes(r.estado));
    const totalPartidos = registrosValidos.filter(r => r?.tipo === 'partido' && ['asistio','falto','justificada','retraso'].includes(r.estado));
    const porcentaje = lista => {
      const consideradas = lista.filter(r => ['asistio','falto','retraso'].includes(r.estado));
      return consideradas.length ? Math.round(consideradas.filter(r => ['asistio','retraso'].includes(r.estado)).length / consideradas.length * 100) : null;
    };
    return { jugadores, sesiones: sesiones.size, porcentajeEntrenos: porcentaje(totalEntrenos), porcentajePartidos: porcentaje(totalPartidos), totalEntrenos: totalEntrenos.length, totalPartidos: totalPartidos.length };
  }, [registrosAsistenciaSesiones]);

  const registrosAsistenciaPorSesion = useMemo(() => {
    const grupos = new Map();
    for (const registro of registrosAsistenciaSesiones) {
      if (!registro?.id || !['entrenamiento','partido'].includes(String(registro.tipo || '')) || !['asistio', 'falto', 'justificada', 'retraso'].includes(String(registro.estado || ''))) continue;
      const clave = String(registro.sessionId || registro.id);
      const grupo = grupos.get(clave) || {
        sessionId: clave, tipo: registro.tipo, fecha: registro.fecha,
        titulo: registro.titulo, categoria: registro.categoriaSesion || registro.categoria,
        jugadores: []
      };
      grupo.jugadores.push(registro);
      grupos.set(clave, grupo);
    }
    return Array.from(grupos.values()).map(grupo => ({
      ...grupo,
      jugadores: grupo.jugadores.sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'))
    })).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
  }, [registrosAsistenciaSesiones]);


  const { totalPorJugarCategoria, totalJugadosCategoria } = useMemo(() => {
    const listaSegura = Array.isArray(partidosLista) && partidosLista.length > 0 ? partidosLista : PARTIDOS_BASE_FFCV;
    const catNorm = normalizarCategoria(categoriaActiva || '');
    let porJugar = 0;
    let jugados = 0;

    for (const pt of listaSegura) {
      if (!pt || typeof pt !== 'object') continue;
      if (normalizarCategoria(pt.categoria || '') !== catNorm) continue;
      if (pt.estado === 'jugados') jugados += 1;
      else if (pt.estado === 'por-jugar') porJugar += 1;
    }

    return {
      totalPorJugarCategoria: porJugar,
      totalJugadosCategoria: jugados
    };
  }, [partidosLista, categoriaActiva]);

  const cargarAsistenciasCompartidas = useCallback(async () => {
    if (!auth.currentUser) {
      setErrorAsistenciaCompartida('Inicia sesión con tu cuenta verificada para consultar las respuestas compartidas.');
      return;
    }
    setCargandoAsistenciaCompartida(true);
    setErrorAsistenciaCompartida('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=asistencia', {
        method: 'GET',
        credentials: 'same-origin',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron consultar las respuestas compartidas.');
      const compartidas = data.asistencias && typeof data.asistencias === 'object' ? data.asistencias : {};
      setAsistenciasCompartidas(compartidas);
      setPartidosLista(actual => {
        const base = Array.isArray(actual) && actual.length ? actual : PARTIDOS_BASE_FFCV;
        const siguiente = base.map(pt => ({
          ...pt,
          asistencia: {
            ...(pt?.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {}),
            ...(compartidas[String(pt?.id || '')] || {})
          }
        }));
        guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, siguiente);
        return siguiente;
      });
    } catch (error) {
      setErrorAsistenciaCompartida('No se pudieron consultar las respuestas compartidas.');
    } finally {
      setCargandoAsistenciaCompartida(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== 'partidos' || !sesionIniciada) return;
    if (!['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) return;
    cargarAsistenciasCompartidas();
  }, [tab, sesionIniciada, perfil?.gestionProfileId, cargarAsistenciasCompartidas]);

  const cargarRegistrosAsistenciaSesiones = useCallback(async () => {
    if (!auth.currentUser) return;
    setCargandoRegistrosAsistencia(true);
    setErrorRegistroAsistencia('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=asistencias-sesiones', {
        method: 'GET', credentials: 'same-origin',
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron cargar las estadísticas de asistencia.');
      setRegistrosAsistenciaSesiones(Array.isArray(data.registros) ? data.registros : []);
    } catch (error) {
      setErrorRegistroAsistencia('No se pudieron cargar las estadísticas.');
    } finally {
      setCargandoRegistrosAsistencia(false);
    }
  }, []);

  const guardarRegistroAsistenciaSesion = async () => {
    if (!auth.currentUser) { setErrorRegistroAsistencia('Inicia sesión con una cuenta de gestión.'); return; }
    const seleccionados = jugadoresCategoriaRegistroAsistencia.filter(j => ['asistio','falto','justificada','retraso'].includes(marcasSesionAsistencia[obtenerClaveUnicaPerfil(j)]));
    if (!seleccionados.length) { setErrorRegistroAsistencia('Marca quién asistió o faltó antes de guardar.'); return; }
    setGuardandoRegistroAsistencia(true);
    setErrorRegistroAsistencia('');
    try {
      const token = await auth.currentUser.getIdToken();
      const sessionId = `${tipoSesionAsistencia}-${fechaSesionAsistencia}-club-${normalizarCategoria(tituloSesionAsistencia).slice(0,35)}`.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0,180);
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({
          action: 'registrar-asistencia-sesion',
          sesion: { sessionId, tipo: tipoSesionAsistencia, fecha: fechaSesionAsistencia, categoria: 'Todas', titulo: tituloSesionAsistencia },
          asistencias: seleccionados.map(j => ({
            perfilId: String(j.id || ''),
            playerKey: obtenerClaveUnicaPerfil(j),
            nombre: j.nombre,
            categoria: j.categoria,
            estado: marcasSesionAsistencia[obtenerClaveUnicaPerfil(j)]
          }))
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar la asistencia.');
      await cargarRegistrosAsistenciaSesiones();
      setErrorRegistroAsistencia(`Guardadas ${data.guardadas} marcas de asistencia.`);
    } catch (error) {
      setErrorRegistroAsistencia('No se pudo guardar la asistencia.');
    } finally {
      setGuardandoRegistroAsistencia(false);
    }
  };

  const eliminarRegistroAsistenciaSesion = async (registro) => {
    if (!registro?.id || !auth.currentUser) {
      setErrorRegistroAsistencia('No se pudo identificar el registro o la sesión de gestión.');
      return;
    }
    const nombre = String(registro.nombre || 'este jugador');
    const sesion = String(registro.titulo || (registro.tipo === 'partido' ? 'Partido' : 'Entrenamiento'));
    if (!await confirmarClub('¿Eliminar la marca de asistencia de ' + nombre + ' en «' + sesion + '» del ' + String(registro.fecha || '') + '? Solo se eliminará esta marca; las demás sesiones del jugador se conservarán.')) return;
    setErrorRegistroAsistencia('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'eliminar-asistencia-sesion', registroId: registro.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo eliminar la marca de asistencia.');
      await cargarRegistrosAsistenciaSesiones();
      setErrorRegistroAsistencia('Marca de ' + nombre + ' eliminada de esa sesión.');
    } catch (error) {
      setErrorRegistroAsistencia('No se pudo eliminar la marca de asistencia.');
    }
  };

  useEffect(() => {
    if (!sesionIniciada) return;
    if (!['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) return;
    const vistaAsistencia=tab==='partidos'&&partidosSubtab==='asistencia';
    const vistaDirectiva=perfilSubtab==='panel-directiva';
    if(!vistaAsistencia&&!vistaDirectiva)return;
    cargarRegistrosAsistenciaSesiones();
  }, [sesionIniciada, perfil?.gestionProfileId, tab, partidosSubtab, perfilSubtab, cargarRegistrosAsistenciaSesiones]);

  const imprimirInformeColectivoAsistencia = () => {
    const ventana = window.open('', '_blank');
    if (!ventana) {
      setErrorRegistroAsistencia('Permite ventanas emergentes para imprimir el informe colectivo.');
      return;
    }
    ventana.opener = null;
    const doc = ventana.document;
    doc.title = 'Informe colectivo de asistencia';
    doc.body.style.cssText = 'font-family:Arial,sans-serif;color:#102a4b;padding:24px;line-height:1.5';
    const agregar = (tag, texto, padre = doc.body) => {
      const elemento = doc.createElement(tag);
      elemento.textContent = String(texto ?? '');
      padre.appendChild(elemento);
      return elemento;
    };
    agregar('h1', 'C.D. Rafael Altamira Picanya');
    agregar('h2', 'Informe colectivo de asistencia');
    agregar('p', 'Fecha de consulta: ' + new Date().toLocaleDateString('es-ES'));
    agregar('p', 'Sesiones registradas: ' + resumenEstadisticasAsistencia.sesiones);
    agregar('p', 'Asistencia efectiva a entrenamientos: ' + (resumenEstadisticasAsistencia.porcentajeEntrenos === null ? 'Sin sesiones computables' : resumenEstadisticasAsistencia.porcentajeEntrenos + '%'));
    agregar('p', 'Asistencia efectiva a partidos: ' + (resumenEstadisticasAsistencia.porcentajePartidos === null ? 'Sin sesiones computables' : resumenEstadisticasAsistencia.porcentajePartidos + '%'));
    agregar('p', 'Los retrasos cuentan como presencia. Las ausencias justificadas se muestran por separado y no penalizan el porcentaje efectivo.');
    const tabla = doc.createElement('table');
    tabla.style.cssText = 'width:100%;border-collapse:collapse;margin-top:18px';
    const encabezado = doc.createElement('tr');
    ['Jugador','Categoría','Entrenamientos (A/F/J/R)','Partidos (A/F/J/R)','Asistencia efectiva'].forEach(texto => {
      const celda = agregar('th', texto, encabezado);
      celda.style.cssText = 'text-align:left;border-bottom:2px solid #102a4b;padding:7px';
    });
    tabla.appendChild(encabezado);
    resumenEstadisticasAsistencia.jugadores.forEach(jugador => {
      const fila = doc.createElement('tr');
      const celdas = [
        jugador.nombre,
        jugador.categoria,
        [jugador.entrenamientos.asistio,jugador.entrenamientos.falto,jugador.entrenamientos.justificada,jugador.entrenamientos.retraso].join(' / '),
        [jugador.partidos.asistio,jugador.partidos.falto,jugador.partidos.justificada,jugador.partidos.retraso].join(' / '),
        jugador.porcentaje === null ? 'Sin sesiones computables' : jugador.porcentaje + '%'
      ];
      celdas.forEach(texto => {
        const celda = agregar('td', texto, fila);
        celda.style.cssText = 'border-bottom:1px solid #ccd3dc;padding:7px;vertical-align:top';
      });
      tabla.appendChild(fila);
    });
    doc.body.appendChild(tabla);
    agregar('p', 'A = asistió · F = faltó · J = ausencia justificada · R = retraso');
    agregar('p', 'Documento interno de gestión del club.');
    const boton = agregar('button', 'Imprimir / Guardar como PDF');
    boton.onclick = () => ventana.print();
    const estilo = doc.createElement('style');
    estilo.textContent = '@media print { button { display:none; } }';
    doc.head.appendChild(estilo);
    ventana.focus();
  };

  const renderControlRegistroAsistencia = () => (
    <div className="card form-box" style={{marginTop:12,border:'1px solid rgba(202,170,53,.4)'}}>
      <div className="info-card-title"><Calendar size={17}/> Registro de asistencia real</div>
      <p className="info-card-sub">El entrenador o Directiva marca quién acudió y quién faltó. Las respuestas de disponibilidad «Asisto / No asisto» no se cuentan como asistencia real.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:9,marginTop:10}}>
        <label style={{display:'grid',gap:5,color:'#fff',fontSize:13}}>Tipo de sesión
          <ClubSelect value={tipoSesionAsistencia} onChange={e=>{setTipoSesionAsistencia(e.target.value);setTituloSesionAsistencia(e.target.value==='partido'?'Partido':'Entrenamiento');setMarcasSesionAsistencia({});}} style={{width:'100%',padding:10,borderRadius:9}}>
            <option value="entrenamiento">Entrenamiento</option><option value="partido">Partido</option>
          </ClubSelect>
        </label>
        <label style={{display:'grid',gap:5,color:'#fff',fontSize:13}}>Fecha
          <ClubDate  value={fechaSesionAsistencia} onChange={e=>setFechaSesionAsistencia(e.target.value)} style={{width:'100%',padding:10,borderRadius:9}}/>
        </label>
      </div>
      <label style={{display:'grid',gap:5,color:'#fff',fontSize:13,marginTop:9}}>Descripción de la sesión
        <input type="text" maxLength={140} value={tituloSesionAsistencia} onChange={e=>setTituloSesionAsistencia(e.target.value)} placeholder={tipoSesionAsistencia==='partido'?'Ej. Partido contra el rival':'Ej. Entrenamiento semanal'} style={{width:'100%',padding:10,borderRadius:9}}/>
      </label>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap',marginTop:13}}>
        <strong style={{color:'#f4d36a'}}>Jugadores del club · {jugadoresFiltradosRegistroAsistencia.length} de {jugadoresCategoriaRegistroAsistencia.length}</strong>
        <span className="info-card-sub">Marca el estado de asistencia</span>
      </div>
      <div className="info-card-sub" style={{marginTop:10}}>Categoría para registrar asistencia real</div>
      <div className="category-bar section-switcher" style={{marginTop:6}} aria-label="Filtrar jugadores por categoría">
        {[...CATEGORIAS_VISIBLES_CLUB, ...Array.from(new Set(jugadoresCategoriaRegistroAsistencia.map(j => String(j.categoria || '').trim()).filter(cat => normalizarCategoria(cat) === 'cadete' && !CATEGORIAS_VISIBLES_CLUB.some(c => normalizarCategoria(c) === 'cadete'))))].map(cat => {
          const activa = categoriaSesionAsistencia === cat;
          return <button key={cat} type="button" className={`category-pill ${activa ? 'active' : ''}`} aria-pressed={activa} onClick={() => setCategoriaSesionAsistencia(activa ? '' : cat)}>
            {String(cat).toLowerCase().includes('valenta') ? (
              <>
                <span className="valenta-symbol signo-mujer" aria-hidden="true">♀</span>
                <span>Valenta</span>
              </>
            ) : (
              <TextoConSignoGenero
                texto={cat}
                colorTexto={activa ? '#f4d36a' : '#e2e8f0'}
                colorMasculino="#93c5fd"
              />
            )}
          </button>;
        })}
      </div>
      <label style={{display:'grid',gap:5,color:'#fff',fontSize:13,marginTop:10}}>
        Buscar jugador por nombre
        <input type="search" value={busquedaJugadorAsistencia} onChange={e=>setBusquedaJugadorAsistencia(e.target.value)} placeholder="Escribe el nombre o apellido…" autoComplete="off" style={{width:'100%',padding:11,borderRadius:9}}/>
      </label>
      {jugadoresFiltradosRegistroAsistencia.length ? (
        <div style={{display:'grid',gap:7,marginTop:9}}>
          {jugadoresFiltradosRegistroAsistencia.map(j=>{
            const key=obtenerClaveUnicaPerfil(j);
            return <div key={key} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(125px, .75fr)',gap:8,alignItems:'center',padding:'8px 10px',borderRadius:9,background:'rgba(255,255,255,.055)'}}>
              <span style={{color:'#fff',fontWeight:650}}>{j.nombre}<span className="info-card-sub" style={{display:'block'}}>{j.categoria}</span></span>
              <ClubSelect aria-label={'Asistencia de '+j.nombre} value={marcasSesionAsistencia[key]||''} onChange={e=>setMarcasSesionAsistencia(actual=>({...actual,[key]:e.target.value}))} style={{width:'100%',padding:8,borderRadius:8}}>
                <option value="">Sin marcar</option><option value="asistio">Asistió</option><option value="falto">Faltó</option><option value="justificada">Ausencia justificada</option><option value="retraso">Llegó tarde</option>
              </ClubSelect>
            </div>;
          })}
        </div>
      ) : <p className="info-card-sub">{jugadoresCategoriaRegistroAsistencia.length ? 'No hay jugadores que coincidan con la categoría o búsqueda seleccionada.' : 'No hay jugadores asignados a esta categoría.'}</p>}
      <div style={{display:'flex',gap:9,alignItems:'center',flexWrap:'wrap',marginTop:12}}>
        <button type="button" className="btn-primary" disabled={guardandoRegistroAsistencia||!jugadoresCategoriaRegistroAsistencia.length} onClick={guardarRegistroAsistenciaSesion}>{guardandoRegistroAsistencia?'Guardando…':'Guardar asistencia'}</button>
        <button type="button" className="btn-rsvp" disabled={cargandoRegistrosAsistencia} onClick={cargarRegistrosAsistenciaSesiones}>{cargandoRegistrosAsistencia?'Actualizando…':'Actualizar estadísticas'}</button>
      </div>
      {errorRegistroAsistencia && <p className="info-card-sub" role="status" style={{marginTop:8}}>{errorRegistroAsistencia}</p>}
      <div style={{marginTop:15,borderTop:'1px solid rgba(202,170,53,.25)',paddingTop:12}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
          <div className="info-card-title">Estadísticas acumuladas</div>
          <button type="button" className="btn-rsvp" onClick={imprimirInformeColectivoAsistencia} disabled={!resumenEstadisticasAsistencia.jugadores.length} style={{padding:'8px 11px'}}>Imprimir informe colectivo</button>
        </div>
        <div className="gestion-colaboraciones-resumen" style={{marginTop:8}}>
          <div><strong>{resumenEstadisticasAsistencia.sesiones}</strong><span>Sesiones registradas</span></div>
          <div><strong>{resumenEstadisticasAsistencia.porcentajeEntrenos===null?'—':resumenEstadisticasAsistencia.porcentajeEntrenos+'%'}</strong><span>Asistencia a entrenamientos</span></div>
          <div><strong>{resumenEstadisticasAsistencia.porcentajePartidos===null?'—':resumenEstadisticasAsistencia.porcentajePartidos+'%'}</strong><span>Asistencia a partidos</span></div>
        </div>
        {resumenEstadisticasAsistencia.jugadores.length ? (
          <div style={{display:'grid',gap:7,marginTop:10}}>
            {resumenEstadisticasAsistencia.jugadores.map(j=><div key={j.nombre+'-'+j.categoria} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto',gap:8,alignItems:'center',padding:'8px 9px',borderRadius:8,background:'rgba(255,255,255,.05)'}}>
              <span style={{color:'#fff'}}>{j.nombre}<span className="info-card-sub"> · {j.categoria}</span><span className="info-card-sub" style={{display:'block'}}>Entrenamientos: {j.porcentajeEntrenamientos===null?'Sin datos':j.porcentajeEntrenamientos+'%'} · Partidos: {j.porcentajePartidos===null?'Sin datos':j.porcentajePartidos+'%'}</span></span>
              <strong style={{color:'#f4d36a',whiteSpace:'nowrap'}}>{j.porcentaje===null?'—':j.porcentaje+'%'} total</strong>
            </div>)}
          </div>
        ) : <p className="info-card-sub" style={{marginTop:8}}>Todavía no hay asistencias reales registradas. Las estadísticas comenzarán cuando se guarden las primeras sesiones; no se inventan datos anteriores.</p>}
        <div style={{marginTop:16,borderTop:'1px solid rgba(202,170,53,.25)',paddingTop:12}}>
          <div className="info-card-title">Registros guardados · jugadores por sesión</div>
          {registrosAsistenciaPorSesion.length ? (
            <div style={{display:'grid',gap:10,marginTop:9}}>
              {registrosAsistenciaPorSesion.map(sesion => (
                <section key={sesion.sessionId} style={{padding:10,borderRadius:10,background:'rgba(255,255,255,.045)',border:'1px solid rgba(202,170,53,.18)'}}>
                  <div style={{color:'#f4d36a',fontWeight:750}}>{sesion.tipo === 'partido' ? 'Partido' : 'Entrenamiento'} · {sesion.fecha || 'Sin fecha'}</div>
                  <div className="info-card-sub" style={{marginTop:2}}>{sesion.titulo || 'Sesión'}{sesion.categoria ? ' · ' + sesion.categoria : ''}</div>
                  <div style={{display:'grid',gap:7,marginTop:9}}>
                    {sesion.jugadores.map(registro => (
                      <div key={registro.id} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto auto',gap:8,alignItems:'center',padding:'7px 8px',borderRadius:8,background:'rgba(255,255,255,.045)'}}>
                        <span style={{color:'#fff',fontWeight:600}}>{registro.nombre || 'Jugador'}<span className="info-card-sub" style={{display:'block'}}>{registro.categoria || ''}</span></span>
                        <span style={{fontSize:12,fontWeight:750,color:({asistio:'#9fe0b0',falto:'#ffaaaa',justificada:'#a8d5ff',retraso:'#f4d36a'})[registro.estado] || '#fff',whiteSpace:'nowrap'}}>{({asistio:'Asistió',falto:'Faltó',justificada:'Justificada',retraso:'Llegó tarde'})[registro.estado] || 'Sin marcar'}</span>
                        <button type="button" className="btn-rsvp" onClick={() => eliminarRegistroAsistenciaSesion(registro)} style={{padding:'7px 9px',fontSize:12,border:'1px solid #CAAA35',color:'#111111',background:'#f4d36a',fontWeight:800}}>Eliminar</button>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : <p className="info-card-sub" style={{marginTop:8}}>Todavía no hay marcas guardadas para mostrar.</p>}
        </div>
      </div>
    </div>
  );

  const cargarEventosClub = useCallback(async () => {
    if (!auth.currentUser) {
      setErrorEventosClub('Inicia sesión con tu cuenta verificada para consultar los eventos del club.');
      return;
    }
    setCargandoEventosClub(true);
    setErrorEventosClub('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=eventos-club', {
        method: 'GET', credentials: 'same-origin',
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudieron cargar los eventos.');
      setEventosClub(Array.isArray(data.eventos) ? data.eventos : []);
      setEventosDeportivosAgenda(Array.isArray(data.deportivos)?data.deportivos:[]);
      setEntrenamientosCalendarioOverrides(data.entrenamientos && typeof data.entrenamientos === 'object' ? data.entrenamientos : {});
    } catch (error) {
      setErrorEventosClub('No se pudieron cargar los eventos.');
    } finally {
      setCargandoEventosClub(false);
    }
  }, []);

  const abrirEdicionEntrenamiento = item => setEntrenamientoEditando({ id: String(item.id || ''), categoria: String(item.categoria || ''), fecha: String(item.fecha || ''), horario: String(item.horario || ''), lugar: String(item.lugar || '') });

  const guardarEdicionEntrenamiento = async e => {
    e.preventDefault();
    if (!entrenamientoEditando?.id || !['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) { mostrarAlerta('Solo Directiva y entrenadores pueden editar los entrenamientos.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entrenamientoEditando.fecha) || !/^([01]\d|2[0-3]):[0-5]\d\s*-\s*([01]\d|2[0-3]):[0-5]\d$/.test(entrenamientoEditando.horario.trim())) { mostrarAlerta('Indica una fecha y un horario válidos (por ejemplo, 18:00 - 19:00).'); return; }
    if (!auth.currentUser) { mostrarAlerta('Vuelve a entrar con tu cuenta verificada para editar el entrenamiento.'); return; }
    setGuardandoEntrenamiento(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ action: 'editar-entrenamiento-calendario', entrenamiento: entrenamientoEditando }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok || !data.entrenamiento) throw new Error(data.error || 'No se pudo guardar el cambio.');
      setEntrenamientosCalendarioOverrides(actual => ({ ...actual, [data.entrenamiento.id]: data.entrenamiento }));
      setEntrenamientoEditando(null); mostrarAlerta('Entrenamiento actualizado en el calendario.');
    } catch (error) { mostrarAlerta('No se pudo editar el entrenamiento: ' + (error.message || 'error desconocido')); }
    finally { setGuardandoEntrenamiento(false); }
  };

  useEffect(() => {
    if (tab === 'partidos' && partidosSubtab === 'calendario' && sesionIniciada) cargarEventosClub();
  }, [tab, partidosSubtab, sesionIniciada, cargarEventosClub]);

  // Mantiene sincronizados partidos, entrenamientos y eventos para los recordatorios.
  useEffect(() => {
    const perfilGestion = String(perfil?.gestionProfileId || '');
    if (!sesionIniciada || !auth.currentUser ||
        !['directiva', 'dani', 'sergio'].includes(perfilGestion)) return;
    let cancelado = false;
    const sincronizarAgendaRecordatorios = async () => {
      const actividades = [];
      const parseFecha = valor => {
        const texto = String(valor || '').trim();
        const partesSlash = texto.split('/');
        if (partesSlash.length === 3) {
          const [dia, mes, anio] = partesSlash;
          if ([dia, mes, anio].every(parte => /^[0-9]+$/.test(parte)) && anio.length === 4) {
            return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
          }
        }
        const partesGuion = texto.split('-');
        if (partesGuion.length === 3 && partesGuion[0].length === 4 &&
            partesGuion.every(parte => /^[0-9]+$/.test(parte))) return texto;
        return '';
      };
      const horaValida = valor => {
        const partes = String(valor || '').split(':').map(Number);
        return partes.length === 2 && partes.every(Number.isInteger) &&
          partes[0] >= 0 && partes[0] <= 23 && partes[1] >= 0 && partes[1] <= 59;
      };

      (partidosLista || []).forEach(partido => {
        if (!partido || !['por-jugar', 'pendiente', 'programado'].includes(String(partido.estado || '').toLowerCase())) return;
        const fecha = parseFecha(partido.fecha);
        const hora = String(partido.hora || '').trim().slice(0, 5);
        if (!fecha || !horaValida(hora) || /descansa/i.test(String(partido.rival || ''))) return;
        actividades.push({
          id: String(partido.id || [partido.categoria, partido.jornada, fecha, partido.rival].join('-')),
          tipo: 'partido',
          titulo: `Partido · ${partido.rival || partido.local || partido.visitante || 'C.D. Rafael Altamira'}`,
          categoria: String(partido.categoria || ''), fecha, hora,
          lugar: String(partido.pabellon || ''), urlMapa: String(partido.urlMapa || '')
        });
      });

      const diasSemana = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const fechaFinTemporada = [...(Array.isArray(partidosLista) ? partidosLista : []), ...PARTIDOS_BASE_FFCV]
        .reduce((max, partido) => {
          const fecha = parseFecha(partido?.fecha);
          return fecha && (!max || fecha > max) ? fecha : max;
        }, '') || `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
      ENTRENOS.forEach(sede => (sede.grupos || []).forEach(grupo => {
        const dias = String(grupo.dias || '').toLowerCase().normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '').split(' y ');
        const indices = dias.map(dia => diasSemana[dia.trim()]).filter(dia => dia !== undefined);
        (grupo.sesiones || []).forEach(sesion => {
          const hora = String(sesion.horario || '').split('-')[0].trim();
          if (!horaValida(hora)) return;
          const categoria = normalizarCategoria(sesion.categoria).includes('senior') ? 'Valenta' : String(sesion.categoria || '');
          indices.forEach(dia => {
            const diferencia = (dia - hoy.getDay() + 7) % 7;
            const fecha = new Date(hoy);
            fecha.setDate(fecha.getDate() + diferencia);
            while (true) {
              const fechaISO = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
              if (fechaISO > fechaFinTemporada) break;
              actividades.push({
                id: `entreno-${fechaISO}-${normalizarCategoria(categoria)}-${hora}-${normalizarCategoria(sede.sede)}`,
                tipo: 'entrenamiento', titulo: `Entrenamiento · ${sesion.categoria}`,
                categoria, fecha: fechaISO, hora, lugar: String(sede.sede || '')
              });
              fecha.setDate(fecha.getDate() + 7);
            }
          });
        });
      }));

      (eventosClub || []).forEach(evento => {
        const fecha = parseFecha(evento?.fecha);
        const hora = String(evento?.hora || '').trim().slice(0, 5);
        if (!evento?.id || !fecha || !horaValida(hora)) return;
        actividades.push({
          id: String(evento.id), tipo: 'evento',
          titulo: String(evento.titulo || 'Evento del club'),
          categoria: '', fecha, hora, lugar: String(evento.lugar || '')
        });
      });

      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/historial-jugadores', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ action: 'guardar-agenda-recordatorios', actividades })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo sincronizar la agenda.');
      } catch (error) {
        if (!cancelado) console.warn('[recordatorios-calendario] Sincronización pendiente:', error?.message || 'error');
      }
    };
    sincronizarAgendaRecordatorios();
    return () => { cancelado = true; };
  }, [partidosLista, eventosClub, perfil?.gestionProfileId, sesionIniciada]);

  const cargarPapeleraEventosClub = async () => {
    if (!auth.currentUser) return;
    setCargandoPapeleraEventos(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores?tipo=papelera-eventos-club', {
        method: 'GET', credentials: 'same-origin',
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo cargar la papelera.');
      setEventosPapeleraClub(Array.isArray(data.eventos) ? data.eventos : []);
    } catch (error) {
      mostrarAlerta('No se pudo cargar la papelera: ' + (error.message || 'error desconocido'));
    } finally {
      setCargandoPapeleraEventos(false);
    }
  };

  const moverEventoPapeleraClub = async (evento) => {
    if (!['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) return;
    if (!await confirmarClub('¿Quieres enviar «' + String(evento?.titulo || 'este evento') + '» a la papelera? Podrás restaurarlo más adelante.')) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'papelera-evento-club', eventId: evento.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo mover el evento.');
      await cargarEventosClub();
      if (papeleraEventosAbierta) await cargarPapeleraEventosClub();
      mostrarAlerta('Evento enviado a la papelera. Puedes restaurarlo cuando quieras.');
    } catch (error) {
      mostrarAlerta('No se pudo enviar el evento a la papelera: ' + (error.message || 'error desconocido'));
    }
  };

  const restaurarEventoPapeleraClub = async (evento) => {
    if (!await confirmarClub('¿Restaurar «' + String(evento?.titulo || 'este evento') + '» al Calendario del club?')) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'restaurar-evento-club', eventId: evento.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo restaurar el evento.');
      await Promise.all([cargarEventosClub(), cargarPapeleraEventosClub()]);
      mostrarAlerta('Evento restaurado en el Calendario del club.');
    } catch (error) {
      mostrarAlerta('No se pudo restaurar el evento: ' + (error.message || 'error desconocido'));
    }
  };

  const eliminarDefinitivamenteEventoClub = async (evento) => {
    if (!await confirmarClub('¿Eliminar DEFINITIVAMENTE «' + String(evento?.titulo || 'este evento') + '»? Esta acción no se puede deshacer.')) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'eliminar-definitivo-evento-club', eventId: evento.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo eliminar el evento.');
      await cargarPapeleraEventosClub();
      mostrarAlerta('Evento eliminado definitivamente.');
    } catch (error) {
      mostrarAlerta('No se pudo eliminar el evento: ' + (error.message || 'error desconocido'));
    }
  };

  const guardarEventoClub = async (e) => {
    e.preventDefault();
    if (!puedePublicarAvisos || !['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) {
      mostrarAlerta('Solo Directiva y entrenadores pueden publicar eventos del club.');
      return;
    }
    if (!auth.currentUser) {
      mostrarAlerta('Vuelve a entrar con tu cuenta verificada para publicar el evento.');
      return;
    }
    const evento = {
      titulo: String(nuevoEventoClub.titulo || '').trim(),
      tipo: nuevoEventoClub.tipo,
      fecha: nuevoEventoClub.fecha,
      hora: nuevoEventoClub.hora,
      lugar: String(nuevoEventoClub.lugar || '').trim(),
      descripcion: String(nuevoEventoClub.descripcion || '').trim()
    };
    if (!evento.titulo || !evento.fecha) {
      mostrarAlerta('El título y la fecha del evento son obligatorios.');
      return;
    }
    setGuardandoEventoClub(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'evento-club', evento })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar el evento.');
      setNuevoEventoClub(actual => ({ ...actual, titulo: '', descripcion: '' }));
      await cargarEventosClub();
      mostrarAlerta('Evento del club publicado correctamente.');
    } catch (error) {
      mostrarAlerta('No se pudo publicar el evento: ' + (error.message || 'error desconocido'));
    } finally {
      setGuardandoEventoClub(false);
    }
  };

  const eliminarRespuestaAsistencia = async (partidoId, actorKey, nombre) => {
    if (!['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) {
      mostrarAlerta('Solo Directiva y entrenadores pueden eliminar respuestas.');
      return;
    }
    if (!await confirmarClub(`¿Eliminar la respuesta de asistencia de ${nombre || 'este jugador'}? Volverá a quedar sin responder.`)) return;
    const usuario = auth.currentUser;
    if (!usuario) {
      mostrarAlerta('Inicia sesión con tu cuenta verificada del club.');
      return;
    }
    try {
      const token = await usuario.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'eliminar-asistencia', partidoId, actorKey })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo eliminar la respuesta.');
      setAsistenciasCompartidas(actual => {
        const siguiente = { ...actual, [partidoId]: { ...(actual[partidoId] || {}) } };
        delete siguiente[partidoId][actorKey];
        return siguiente;
      });
      setPartidosLista(actual => {
        const base = Array.isArray(actual) && actual.length ? actual : PARTIDOS_BASE_FFCV;
        const siguiente = base.map(pt => {
          if (String(pt?.id || '') !== String(partidoId)) return pt;
          const asistencia = { ...(pt.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {}) };
          delete asistencia[actorKey];
          return { ...pt, asistencia };
        });
        guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, siguiente);
        return siguiente;
      });
    } catch (error) {
      mostrarAlerta('No se pudo eliminar la respuesta.');
    }
  };

  const marcarAsistenciaPartido = async (partidoId, estadoAsis) => {
    const partidoActual = (Array.isArray(partidosLista) ? partidosLista : []).find(pt => String(pt?.id) === String(partidoId));
    if (['aplazado', 'suspendido', 'cancelado'].includes(partidoActual?.estadoFederativoEspecial)) {
      mostrarAlerta('No se puede confirmar asistencia mientras el partido esté aplazado, suspendido o cancelado.');
      return;
    }
    const usuario = auth.currentUser;
    if (!usuario) {
      mostrarAlerta('Para guardar tu asistencia de forma compartida, entra con tu cuenta del club y el correo verificado.');
      return;
    }
    if (!['si', 'no'].includes(String(estadoAsis))) return;
    try {
      const token = await usuario.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          action: 'asistencia',
          partidoId: String(partidoId || ''),
          estado: estadoAsis,
          nombre: String(perfil?.nombre || usuario.displayName || 'Jugador')
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar la respuesta.');
      const claveUsr = perfil?.gestionProfileId
        ? `gestion:${perfil.gestionProfileId}`
        : `uid:${usuario.uid}`;
      const respuesta = {
        nombre: data.respuesta?.nombre || perfil?.nombre || 'Jugador',
        estado: estadoAsis,
        actualizadoEn: data.respuesta?.actualizadoEn || new Date().toISOString()
      };
      setAsistenciasCompartidas(actual => ({
        ...actual,
        [partidoId]: { ...(actual[partidoId] || {}), [claveUsr]: respuesta }
      }));
      setPartidosLista(actual => {
        const base = Array.isArray(actual) && actual.length ? actual : PARTIDOS_BASE_FFCV;
        const siguiente = base.map(pt => pt?.id !== partidoId ? pt : ({
          ...pt,
          asistencia: {
            ...(pt.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {}),
            [claveUsr]: respuesta
          }
        }));
        guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, siguiente);
        return siguiente;
      });
    } catch (error) {
      mostrarAlerta('No se pudo guardar la asistencia compartida. No se ha cambiado la respuesta local.');
    }
  };

  const sincronizarPartidosDesdeFfcv = useCallback(async (integral = false) => {
    if (actualizandoPartidosFfcv) return;
    setActualizandoPartidosFfcv(true);

    const categoriasSincronizacion = [
      'Benjamín ♂',
      'Alevín ♂',
      'Juvenil ♂',
      'Promoción Valenta ♀'
    ];
    let partidosAcumulados =
      Array.isArray(partidosLista) && partidosLista.length > 0
        ? partidosLista
        : PARTIDOS_BASE_FFCV;
    let clasificacionesAcumuladas = { ...(clasificacionesPorCategoria || {}) };
    let nuevosTotales = 0;
    let jugadosTotales = 0;
    const resumen = [];
    const errores = [];

    try {
      // Consultas secuenciales para no saturar FFCV y conservar los datos
      // de cada categoría aunque otra consulta falle.
      for (const categoria of categoriasSincronizacion) {
        try {
          const url = URLS_FFCV_POR_CATEGORIA[categoria];
          const resp = await fetch(ENDPOINT_SINCRONIZAR_PARTIDOS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, categoria, soloCalendario: true }),
            signal: AbortSignal.timeout(35000)
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || data?.ok === false) {
            throw new Error(
              data?.error ||
              (Array.isArray(data?.errores) && data.errores[0]) ||
              `HTTP ${resp.status}`
            );
          }

          const entrantes = Array.isArray(data?.partidos) ? data.partidos : [];
          const descargadosFfcv = Number.isFinite(Number(data?.debug?.partidosDetectadosFfcv))
            ? Number(data.debug.partidosDetectadosFfcv)
            : entrantes.length;
          // Una respuesta vacía no elimina los partidos que ya están guardados.
          // Si tampoco hay calendario de respaldo, se marca como pendiente en vez
          // de presentar una respuesta vacía como sincronización correcta.
          if (entrantes.length === 0) {
            throw new Error('FFCV no devolvió partidos para esta categoría; se conservan los datos existentes.');
          }
          if (entrantes.length > 0) {
            const fusion = fusionarPartidosFfcv(partidosAcumulados, entrantes, categoria);
            partidosAcumulados = fusion.partidos;
            nuevosTotales += fusion.nuevosCount;
            jugadosTotales += fusion.pasadosAJugadosCount;
          }

          // La clasificación oficial se obtiene al finalizar la revisión de jornadas.
          // No sustituir tablas válidas con HTML antiguo ni cruzar categorías.

          const detallePartidos = descargadosFfcv === entrantes.length
            ? `${descargadosFfcv} partidos descargados de FFCV`
            : `${descargadosFfcv} descargados de FFCV; ${entrantes.length} en el calendario final (incluye respaldo)`;
          resumen.push(
            `✓ ${categoria}: ${detallePartidos}` +
            ', clasificación: consulta oficial al finalizar la revisión'
          );
        } catch (errorCategoria) {
          const mensaje = errorCategoria?.message || 'Error de consulta';
          errores.push(`${categoria}: ${mensaje}`);
          resumen.push(`✕ ${categoria}: no se pudo actualizar; se conservan los datos existentes`);
        }
      }

      setPartidosLista(partidosAcumulados);
      guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, partidosAcumulados);

      // Publica una copia de solo lectura de la agenda para que el backend
      // pueda calcular recordatorios aunque ningún móvil tenga la app abierta.
      if (auth.currentUser && ['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || ''))) {
        try {
          const actividadesRecordatorios = [];
          const parseFechaRecordatorio = valor => {
            const texto = String(valor || '').trim();
            const partesSlash = texto.split('/');
            if (partesSlash.length === 3) {
              const [dia, mes, anio] = partesSlash;
              if ([dia, mes, anio].every(parte => /^[0-9]+$/.test(parte)) && anio.length === 4) {
                return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
              }
            }
            const partesGuion = texto.split('-');
            if (partesGuion.length === 3 && partesGuion[0].length === 4 && partesGuion.every(parte => /^[0-9]+$/.test(parte))) return texto;
            return '';
          };
          const horaValidaRecordatorio = valor => {
            const partes = String(valor || '').split(':').map(Number);
            return partes.length === 2 && Number.isInteger(partes[0]) && Number.isInteger(partes[1]) &&
              partes[0] >= 0 && partes[0] <= 23 && partes[1] >= 0 && partes[1] <= 59;
          };
          partidosAcumulados.forEach(pt => {
            if (!pt || !['por-jugar', 'pendiente', 'programado'].includes(String(pt.estado || '').toLowerCase())) return;
            const fecha = parseFechaRecordatorio(pt.fecha);
            const hora = String(pt.hora || '').trim().slice(0, 5);
            if (!fecha || !horaValidaRecordatorio(hora) || /descansa/i.test(String(pt.rival || ''))) return;
            actividadesRecordatorios.push({
              id: String(pt.id || [pt.categoria, pt.jornada, fecha, pt.rival].join('-')),
              tipo: 'partido',
              titulo: `Partido · ${pt.rival || pt.local || pt.visitante || 'C.D. Rafael Altamira'}`,
              categoria: String(pt.categoria || ''),
              fecha, hora, lugar: String(pt.pabellon || ''),
              urlMapa: String(pt.urlMapa || '')
            });
          });
          const diasRecordatorios = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
          const hoyRecordatorios = new Date();
          hoyRecordatorios.setHours(0, 0, 0, 0);
          const fechaFinTemporadaRecordatorios = [...(Array.isArray(partidosAcumulados) ? partidosAcumulados : []), ...PARTIDOS_BASE_FFCV]
            .reduce((max, partido) => {
              const fecha = parseFechaRecordatorio(partido?.fecha);
              return fecha && (!max || fecha > max) ? fecha : max;
            }, '') || `${hoyRecordatorios.getFullYear()}-${String(hoyRecordatorios.getMonth() + 1).padStart(2, '0')}-${String(hoyRecordatorios.getDate()).padStart(2, '0')}`;
          ENTRENOS.forEach(sede => (sede.grupos || []).forEach(grupo => {
            const dias = String(grupo.dias || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+y\s+/);
            const indices = dias.map(dia => diasRecordatorios[dia.trim()]).filter(dia => dia !== undefined);
            (grupo.sesiones || []).forEach(sesion => {
              const hora = String(sesion.horario || '').split('-')[0].trim();
              if (!horaValidaRecordatorio(hora)) return;
              indices.forEach(dia => {
                const diferencia = (dia - hoyRecordatorios.getDay() + 7) % 7;
                const fecha = new Date(hoyRecordatorios);
                fecha.setDate(fecha.getDate() + diferencia);
                while (true) {
                  const fechaISO = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
                  if (fechaISO > fechaFinTemporadaRecordatorios) break;
                  actividadesRecordatorios.push({
                    id: `entreno-${fechaISO}-${normalizarCategoria(sesion.categoria)}-${hora}-${normalizarCategoria(sede.sede)}`,
                    tipo: 'entrenamiento', titulo: `Entrenamiento · ${sesion.categoria}`,
                    categoria: String(sesion.categoria || ''), fecha: fechaISO, hora,
                    lugar: String(sede.sede || '')
                  });
                  fecha.setDate(fecha.getDate() + 7);
                }
              });
            });
          }));
          (eventosClub || []).forEach(evento => {
            const fecha = parseFechaRecordatorio(evento.fecha);
            const hora = String(evento.hora || '').trim().slice(0, 5);
            if (!evento?.id || !fecha || !horaValidaRecordatorio(hora)) return;
            actividadesRecordatorios.push({
              id: String(evento.id), tipo: 'evento',
              titulo: String(evento.titulo || 'Evento del club'),
              categoria: '', fecha, hora, lugar: String(evento.lugar || '')
            });
          });
          const tokenRecordatorios = await auth.currentUser.getIdToken();
          const respuestaRecordatorios = await fetch('/api/historial-jugadores', {
            method: 'POST', credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tokenRecordatorios },
            body: JSON.stringify({ action: 'guardar-agenda-recordatorios', actividades: actividadesRecordatorios })
          });
          const datosRecordatorios = await respuestaRecordatorios.json().catch(() => ({}));
          if (!respuestaRecordatorios.ok || !datosRecordatorios.ok) {
            console.warn('[recordatorios-calendario] No se pudo actualizar la agenda para recordatorios.');
          }
        } catch (errorRecordatorios) {
          console.warn('[recordatorios-calendario] Sincronización pendiente:', errorRecordatorios?.message || 'error');
        }
      }

      if (JSON.stringify(clasificacionesAcumuladas) !== JSON.stringify(clasificacionesPorCategoria || {})) {
        setClasificacionesPorCategoria(clasificacionesAcumuladas);
        guardarLocalSeguro('cdra_clasificaciones_ffcv', clasificacionesAcumuladas);
      }

      const categoriaActivaNormalizada = normalizarCategoria(categoriaActiva || '');
      const partidosCategoriaActiva = partidosAcumulados.filter(
        (partido) =>
          partido &&
          normalizarCategoria(partido.categoria || '') === categoriaActivaNormalizada
      );
      const porJugar = partidosCategoriaActiva.filter((partido) => partido.estado === 'por-jugar').length;
      const jugados = partidosCategoriaActiva.filter((partido) => partido.estado === 'jugados').length;
      if (partidosCategoriaActiva.length > 0) {
}

      const encabezado = errores.length === 0
        ? 'Sincronización completa de las cuatro categorías.'
        : `Sincronización terminada con ${errores.length} categoría(s) pendiente(s).`;
      const informe = `${encabezado}\n\n${resumen.join('\n')}\n\n` +
        `Balance: ${nuevosTotales} partido(s) nuevo(s) y ${jugadosTotales} actualizado(s) a Jugados.` +
        (errores.length ? `\n\nDetalle de errores:\n${errores.join('\n')}` : '');
      if (!integral) mostrarAlerta(informe);
      return informe;
    } finally {
      setActualizandoPartidosFfcv(false);
    }
  }, [actualizandoPartidosFfcv, categoriaActiva, partidosLista, clasificacionesPorCategoria]);


  const sincronizarTodasJornadasResultadosFfcv = async (categoria = categoriaResultadosActiva, forzar = false, desdeCompleta = false) => {
    if (actualizacionCompletaActasRef.current && !desdeCompleta) return;
    const catNormalizada = normalizarCategoria(categoria || '');
    const prefijo = ['benjamin', 'alevin', 'juvenil', 'valenta'].find(c => catNormalizada.includes(c)) || 'categoria';
    const cache = resultadosFfcvRef.current || {};
    const totalConocido = Number(cache[prefijo + '-1']?.totalJornadasVerificado) || 0;
    // Totales contrastados con el selector oficial FFCV para los grupos configurados de 2026/27.
    const limitesTemporada = {benjamin:22,alevin:22,juvenil:30,valenta:14};
    const limite = limitesTemporada[prefijo] || (totalConocido > 0 ? Math.min(40,totalConocido) : 40);
    const consultaCompleta = cache[prefijo + '-1']?.consultaCompletaEn;
    if (!forzar && consultaCompleta && Date.now() - Date.parse(consultaCompleta) < 15 * 60 * 1000) return;
    categoriaResultadosPendienteRef.current = categoria;
    if (sincronizacionResultadosEnCursoRef.current) return;
    sincronizacionResultadosEnCursoRef.current = true;
    const categoriaConsultada = categoria;
    setProgresoRankingActas({categoria:categoriaConsultada,jornada:0,total:limite});
    setSincronizandoResultadosFfcv(true);
    let nuevos = { ...resultadosFfcvRef.current };
    let ultimaJornadaConPartidos = 0;
    let jornadasVaciasSeguidas = 0;
    let jornadasConError = 0;
    let bloquesCompletados = 0;
    let erroresActas = 0;
    let jornadasReutilizadas=0, actasReutilizadas=0, actasRecuperadas=0, actasParciales=0;
    let errorGuardado=false;
    const detallesErrores=[], detallesParciales=[];
    const describirParcial=p=>detallesParciales.push('Acta '+p.codActa+' · J'+p.jornada+' · '+describirPendientesActaFfcv(p));
    const guardarResultados = () => {
      resultadosFfcvRef.current = nuevos;
      setResultadosFfcv(nuevos);
      try { localStorage.setItem('cdra_resultados_liga_ffcv',JSON.stringify(nuevos)); } catch { errorGuardado=true; }
    };
    try {
      // Reutilizar jornadas válidas recientes, y consultar por separado las pendientes.
      for (let inicio = 1; inicio <= limite; inicio += 1) {
        setProgresoRankingActas({categoria:categoriaConsultada,jornada:inicio,total:limite});
        if(reutilizarJornadaFfcv(nuevos[prefijo+'-'+inicio])){jornadasReutilizadas++;ultimaJornadaConPartidos=inicio;continue;}
        if(desdeCompleta)setProgresoActasCompleto(prev=>({...prev,detalle:'Jornada '+inicio+'/'+limite}));
        const jornadasBloque = [inicio];
        let data;
        for (let intento = 0; intento < 1; intento += 1) {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 25000);
          try {
            const resp = await fetch(ENDPOINT_SINCRONIZAR_PARTIDOS, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                modo: 'resultados-liga',
                temporadaObjetivo: '2026/2027',
                categoria,
                jornadas: jornadasBloque,
                soloAltamira: false,
                soloCalendario: true
              })
            });
            const respuesta = await resp.json().catch(() => ({}));
            if (!resp.ok || !respuesta.ok || !Array.isArray(respuesta.jornadas)) {
              const error = new Error(respuesta.error || `HTTP ${resp.status}`);
              error.noReintentar = resp.status >= 400 && resp.status < 500 && ![408, 429].includes(resp.status);
              throw error;
            }
            data = respuesta;
            break;
          } catch (error) {
            data = { jornadas: [{ jornada: inicio, partidos: [], error: error.name === 'AbortError' ? 'Tiempo de espera agotado' : (error.message || 'Error de consulta') }] };
            break;
          } finally {
            clearTimeout(timeout);
          }
          await new Promise(resolve => setTimeout(resolve, 1500 * (intento + 1)));
        }
        erroresActas += Array.isArray(data.debugActas?.errores) ? data.debugActas.errores.length : 0;
        const consultado = new Date().toISOString();
        const claveCat = normalizarCategoria(categoria || '');
        const claveCategoria = claveCat.includes('benjamin') ? 'benjamin'
          : claveCat.includes('alevin') ? 'alevin'
          : claveCat.includes('juvenil') ? 'juvenil'
          : claveCat.includes('valenta') ? 'valenta' : 'categoria';
        for (const item of (data.jornadas || [])) {
          const numeroJornada = Number(item.jornada);
          const clave = claveCategoria + '-' + numeroJornada;
          const previo = nuevos[clave] || {};
          const anteriores = Array.isArray(previo.partidos) ? previo.partidos : [];
          const entrantes = Array.isArray(item.partidos) ? item.partidos : [];
          const clavePartido = partido => String(
            partido?.codActa || partido?.id ||
            [partido?.jornada || numeroJornada, partido?.fecha || '', partido?.local || '', partido?.visitante || ''].join('|')
          );
          const fusionados = new Map(anteriores.map(partido => [clavePartido(partido), partido]));
          for (const partido of entrantes) {
            const idPartido = clavePartido(partido);
            const identidadEquipo = valor => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
            const coincidencias = [...fusionados.entries()].filter(([claveAnterior, p]) =>
              claveAnterior !== idPartido && (!p.codActa || !partido.codActa) &&
              Number(p.jornada || numeroJornada) === Number(partido.jornada || numeroJornada) &&
              identidadEquipo(partido.local) && identidadEquipo(partido.visitante) &&
              identidadEquipo(p.local) === identidadEquipo(partido.local) &&
              identidadEquipo(p.visitante) === identidadEquipo(partido.visitante));
            const provisional = !fusionados.has(idPartido) && coincidencias.length === 1 ? coincidencias[0] : null;
            const anterior = fusionados.get(idPartido) || provisional?.[1] || {};
            if (provisional) fusionados.delete(provisional[0]);
            const golesPrevios = anterior.goleadores || {};
            const golesEntrantes = partido.goleadores || {};
            const goleadores = {
              local: combinarListasGoleadores(golesEntrantes.local, golesPrevios.local),
              visitante: combinarListasGoleadores(golesEntrantes.visitante, golesPrevios.visitante)
            };
            const resultadoEntrante = String(partido.resultado || '').trim();
            const resultado = esMarcadorValidoPartido(resultadoEntrante)
              ? resultadoEntrante
              : String(anterior.resultado || '').trim();
            fusionados.set(idPartido, {
              ...anterior, ...partido,
              fecha: partido.fecha || anterior.fecha || '',
              jornada: partido.jornada || anterior.jornada || numeroJornada,
              local: partido.local || anterior.local || '',
              visitante: partido.visitante || anterior.visitante || '',
              resultado,
              ...(resultadoEntrante && resultadoEntrante.replace(/\s/g,'') !== String(anterior.resultado||'').replace(/\s/g,'') ? {actaConsultadaEn:null,actaMarcadorConsultado:null} : {}),
              estado: resultado && resultado !== 'Descansa' ? 'jugado' : (anterior.estado || partido.estado || 'pendiente'),
              urlPartido: partido.urlPartido || anterior.urlPartido || '',
              codActa: partido.codActa || anterior.codActa || '',
              competicion: partido.competicion || anterior.competicion || data.codigos?.competicionTexto || '', grupo: partido.grupo || anterior.grupo || data.codigos?.grupoTexto || '', temporada: partido.temporada || anterior.temporada || data.codigos?.temporadaTexto || '',
              pabellon: partido.pabellon || partido.campo || anterior.pabellon || anterior.campo || '',
              metadatosActa: {...anterior.metadatosActa,...partido.metadatosActa},
              actaLocal: fusionarActasEquipo(partido.actaLocal, anterior.actaLocal),
              actaVisitante: fusionarActasEquipo(partido.actaVisitante, anterior.actaVisitante),
              tarjetas: conservarTarjetasFfcv(partido.tarjetas, anterior.tarjetas),
              revisionDisciplinaActa: partido.revisionDisciplinaActa || anterior.revisionDisciplinaActa || null,
              arbitros: conservarArbitrosActa(partido.arbitros, anterior.arbitros), incidenciasActa: conservarIncidenciasActa(partido.incidenciasActa, anterior.incidenciasActa),
              goleadores: (goleadores.local.length || goleadores.visitante.length)
                ? goleadores : (partido.goleadores || anterior.goleadores || null)
            });
          }
          if (item.error) {
            detallesErrores.push('Jornada '+numeroJornada+': '+item.error);
            jornadasConError += 1;
            jornadasVaciasSeguidas = 0;
          } else if (entrantes.length > 0) {
            ultimaJornadaConPartidos = Math.max(ultimaJornadaConPartidos, numeroJornada || 0);
            jornadasVaciasSeguidas = 0;
          } else if (numeroJornada > ultimaJornadaConPartidos) {
            jornadasVaciasSeguidas += 1;
          }
          nuevos[clave] = {
            ...previo,
            partidos: Array.from(fusionados.values()),
            consultado,
            url: item.url || previo.url || data.url || '',
            codigos: data.codigos || previo.codigos || null,
            totalJornadas: limite,
            totalJornadasVerificado: limite,
            jornadasRevisadasHasta: Math.max(Number(previo.jornadasRevisadasHasta) || 0, numeroJornada || 0),
            error: item.error || ''
          };
        }
        guardarResultados();
        if (!(data.jornadas || []).every(j => j.error)) bloquesCompletados += 1;
        if (actualizacionCompletaActasRef.current && !desdeCompleta) break;
        if (jornadasConError >= 2 && bloquesCompletados === 0 && jornadasReutilizadas===0) break;
        if (!limitesTemporada[prefijo] && ultimaJornadaConPartidos > 0 && jornadasVaciasSeguidas >= 3) break;
      }
      if (forzar) {
        const pendientes=[],vistos=new Set();
        for(const [clave,item] of Object.entries(nuevos)){
          if(!clave.startsWith(prefijo+'-'))continue;
          const j=Number(clave.slice(prefijo.length+1));
          if(!Number.isInteger(j)||j<1||j>limite)continue;
          for(const p of item.partidos||[]){
            if(!['jugado','jugados','finalizado','disputado'].includes(String(p.estado||'').toLowerCase())||p.estadoFederativoEspecial||!esMarcadorValidoPartido(p.resultado))continue;
            const codigo=String(p.codActa||'');
            if(!/^\d+$/.test(codigo)){erroresActas++;detallesErrores.push('Jornada '+p.jornada+': sin código de acta');continue;}
            if(vistos.has(codigo))continue;vistos.add(codigo);
            const plan=planActaFfcv(p);
            if(plan==='reutilizada')actasReutilizadas++;
            else if(plan==='parcial' && p.revisionParcialFfcv===1){actasParciales++;describirParcial(p);}
            else pendientes.push({clave,p,codigo});
          }
        }
        for(let i=0;i<pendientes.length;i++){
          const {clave,p,codigo}=pendientes[i];
          if(desdeCompleta)setProgresoActasCompleto(prev=>({...prev,detalle:'Acta '+(i+1)+'/'+pendientes.length}));
          try{
            const query=new URLSearchParams({diagnostico:'ffcv',categoria,jornada:String(p.jornada||1),codActa:codigo});
            const resp=await fetch(ENDPOINT_SINCRONIZAR_PARTIDOS+'?'+query.toString(),{signal:AbortSignal.timeout(35000),cache:'no-store'});
            const d=await resp.json().catch(()=>({}));
            const normal=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
            const coincide=(a,b)=>{const x=normal(a),y=normal(b);return Boolean(x&&y&&(x===y||x+'a'===y||y+'a'===x));};
            if(!resp.ok||!d.ok||String(d.codigoActa)!==codigo||!d.equiposCoinciden||!coincide(d.equipos?.local,p.local)||!coincide(d.equipos?.visitante,p.visitante)||!d.marcador||normal(d.marcador)!==normal(p.resultado))throw Error(d.error||(!resp.ok?'HTTP '+resp.status:'Identidad o marcador no confirmado'));
            const actual=(nuevos[clave]?.partidos||[]).find(x=>String(x.codActa)===codigo)||p;
            const oficiales=d.goleadores||{local:[],visitante:[]};
            const golesVerificados=golesCoincidenMarcadorFfcv(oficiales,d.marcador);
            // Si los eventos oficiales cuadran, usar una única versión activa.
            // La versión anterior se conserva para auditoría; no mezclar un autogol antiguo sin etiqueta.
            const goles=golesVerificados?oficiales:{local:combinarListasGoleadores(d.goleadores?.local,actual.goleadores?.local),visitante:combinarListasGoleadores(d.goleadores?.visitante,actual.goleadores?.visitante)};
            const historialGoles=Array.isArray(actual.historialGoleadoresFfcv)?actual.historialGoleadoresFfcv:[];
            const anteriorDistinto=actual.goleadores&&JSON.stringify(actual.goleadores)!==JSON.stringify(goles)&&!historialGoles.some(h=>JSON.stringify(h.goleadores)===JSON.stringify(actual.goleadores));
            const nuevo={...actual,actaLocal:fusionarActasEquipo(d.actaLocal,actual.actaLocal),actaVisitante:fusionarActasEquipo(d.actaVisitante,actual.actaVisitante),goleadores:goles,revisionGolesFfcv:2,goleadoresContrastadosFfcv:golesVerificados,...(anteriorDistinto?{historialGoleadoresFfcv:[...historialGoles,{fecha:new Date().toISOString(),goleadores:actual.goleadores}]}:{}),tarjetas:conservarTarjetasFfcv(d.tarjetas,actual.tarjetas),arbitros:conservarArbitrosActa(d.arbitros,actual.arbitros),incidenciasActa:conservarIncidenciasActa(d.incidenciasActa,actual.incidenciasActa),metadatosActa:{...actual.metadatosActa,...d.metadatosActa},revisionDisciplinaActa:d.revisionDisciplinaActa||actual.revisionDisciplinaActa,actaConsultadaEn:new Date().toISOString(),actaMarcadorConsultado:d.marcador,revisionParcialFfcv:1,fuenteActa:'Acta oficial FFCV'};
            nuevos[clave]={...nuevos[clave],partidos:nuevos[clave].partidos.map(x=>String(x.codActa)===codigo?nuevo:x)};
            guardarResultados();
            if(actaConDatosBasicosFfcv(nuevo))actasRecuperadas++;else {actasParciales++;describirParcial(nuevo);}
          }catch(error){erroresActas++;detallesErrores.push('Acta '+codigo+': '+(error.message||'Error'));}
        }
      }
      if (!jornadasConError && !erroresActas && bloquesCompletados+jornadasReutilizadas > 0 && nuevos[prefijo + '-1']) {
        nuevos = { ...nuevos, [prefijo + '-1']: { ...nuevos[prefijo + '-1'], consultaCompletaEn: new Date().toISOString() } };
        guardarResultados();
      }
      if (!desdeCompleta && !actualizacionCompletaActasRef.current && (jornadasConError || erroresActas)) {
        mostrarAlerta(`Consulta de ${categoria}: ${bloquesCompletados} jornada(s) revisada(s), ${jornadasConError} con error de calendario y ${erroresActas} consultas de acta con error. Se conservan los datos anteriores.`);
      }
      if(errorGuardado)detallesErrores.unshift('No se pudo guardar todo en el navegador; no borrar datos ni recargar hasta comprobar el almacenamiento.');
      return {categoria,jornadasRevisadas:bloquesCompletados,jornadasReutilizadas,actasReutilizadas,actasRecuperadas,actasParciales,detallesParciales,errorGuardado,erroresJornadas:jornadasConError,erroresActas,detallesErrores};
    } catch (error) {
      // Los bloques ya guardados se mantienen aunque falle una petición posterior.
      resultadosFfcvRef.current = nuevos;
      setResultadosFfcv(nuevos);
      guardarLocalSeguro('cdra_resultados_liga_ffcv', nuevos);
      if (!desdeCompleta && !actualizacionCompletaActasRef.current) mostrarAlerta(`La consulta de ${categoria} se ha detenido tras ${bloquesCompletados} bloque(s): ${error?.message || 'error'}. Los datos anteriores no se han borrado.`);
      return {categoria,jornadasRevisadas:bloquesCompletados,jornadasReutilizadas,actasReutilizadas,actasRecuperadas,actasParciales,detallesParciales,errorGuardado,erroresJornadas:jornadasConError+1,erroresActas,detallesErrores:[...detallesErrores,error?.message||'Error inesperado']};
    } finally {
      sincronizacionResultadosEnCursoRef.current = false;
      setSincronizandoResultadosFfcv(false);
      setProgresoRankingActas(null);
      const categoriaPendiente = categoriaResultadosPendienteRef.current;
      if (
        !actualizacionCompletaActasRef.current && categoriaPendiente &&
        normalizarCategoria(categoriaPendiente) !== normalizarCategoria(categoriaConsultada)
      ) {
        categoriaResultadosPendienteRef.current = null;
        sincronizarTodasJornadasResultadosFfcv(categoriaPendiente);
      } else {
        categoriaResultadosPendienteRef.current = null;
      }
    }
  };

  const actualizarActasCuatroCategorias = async () => {
    if (actualizacionCompletaActasRef.current || actualizandoPartidosFfcv) return;
    actualizacionCompletaActasRef.current = true;
    const categorias=['Benjamín ♂','Alevín ♂','Juvenil ♂','Promoción Valenta ♀'];
    const resumen=[];
    let informeCalendario='';
    try {
      setProgresoActasCompleto({actual:0,total:4,categoria:'Preparando sincronización'});
      while(sincronizacionResultadosEnCursoRef.current)await new Promise(resolve=>setTimeout(resolve,300));
      setProgresoActasCompleto({actual:0,total:4,categoria:'Calendario y clasificación'});
      try { informeCalendario=await sincronizarPartidosDesdeFfcv(true) || 'Calendario: sin informe de actualización.'; }
      catch(error){informeCalendario='Calendario: '+(error?.message || 'Error de consulta')+'. Se conservan los datos existentes.';}
      for(let i=0;i<categorias.length;i++){
        setProgresoActasCompleto({actual:i+1,total:4,categoria:categorias[i]});
        const r=await sincronizarTodasJornadasResultadosFfcv(categorias[i],true,true);
        resumen.push(r || {categoria:categorias[i],erroresJornadas:1,erroresActas:0,jornadasRevisadas:0});
      }
      const gruposOficiales={benjamin:'905431813',alevin:'905431799',juvenil:'905431686','promocion valenta':'905431730'};
      const detalleClasificaciones=[];
      let clasificacionesNuevas={...clasificacionesPorCategoria};
      let erroresClasificaciones=0;
      for(let i=0;i<categorias.length;i++){
        const categoria=categorias[i],clave=normalizarCategoria(categoria),prefijo=clave==='promocion valenta'?'valenta':clave;
        const grupo=gruposOficiales[clave];
        const ultimaJornada=Math.max(0,...Object.entries(resultadosFfcvRef.current||{}).filter(([k,v])=>k.startsWith(prefijo+'-')&&!v.error&&v.partidos?.some(p=>['jugado','jugados','finalizado','disputado'].includes(String(p.estado||'').toLowerCase())&&!p.estadoFederativoEspecial)).map(([k])=>Number(k.slice(prefijo.length+1))).filter(Number.isInteger));
        setProgresoActasCompleto({actual:i+1,total:4,categoria:'Clasificación · '+categoria});
        try{
          if(!ultimaJornada)throw Error('No hay jornada disputada confirmada para consultar');
          const previa=clasificacionesNuevas[clave];
          if(previa?.[0]?.grupoCodigo===grupo&&Number(previa[0].jornadaOficial)>ultimaJornada)throw Error('Jornada local anterior a la clasificación conservada');
          const query=new URLSearchParams({diagnostico:'ffcv',clasificacion:'1',categoria,jornada:String(ultimaJornada)});
          const resp=await fetch(ENDPOINT_SINCRONIZAR_PARTIDOS+'?'+query,{signal:AbortSignal.timeout(25000),cache:'no-store'});
          const d=await resp.json().catch(()=>({}));
          if(!resp.ok||!d.ok||String(d.grupo)!==grupo||Number(d.jornada)!==ultimaJornada||!Array.isArray(d.clasificacion)||!d.clasificacion.length||!d.clasificacion.every(f=>f.fuente==='FFCV oficial'&&f.grupoCodigo===grupo&&f.jornadaOficial===ultimaJornada))throw Error(d.error||'Clasificación oficial no validada');
          if(previa?.length&&previa[0]?.fuente!=='FFCV oficial'){
            const respaldo=JSON.parse(localStorage.getItem('cdra_clasificaciones_ffcv_respaldo')||'{}');
            if(!respaldo[clave])localStorage.setItem('cdra_clasificaciones_ffcv_respaldo',JSON.stringify({...respaldo,[clave]:previa}));
          }
          const siguiente={...clasificacionesNuevas,[clave]:d.clasificacion};
          localStorage.setItem('cdra_clasificaciones_ffcv',JSON.stringify(siguiente));
          clasificacionesNuevas=siguiente;
          setClasificacionesPorCategoria(siguiente);
          detalleClasificaciones.push('✓ '+categoria+': '+d.clasificacion.length+' equipos · Jornada '+ultimaJornada+' · FFCV oficial');
        }catch(e){erroresClasificaciones++;detalleClasificaciones.push('✕ '+categoria+': '+(e.message||'Error')+'; clasificación anterior conservada');}
      }
      const fallos=resumen.reduce((n,r)=>n+r.erroresJornadas+r.erroresActas+(r.errorGuardado?1:0),0)+erroresClasificaciones;
      const calendarioCorrecto=informeCalendario.startsWith('Sincronización completa de las cuatro categorías.');
      const parciales=resumen.reduce((n,r)=>n+(r.actasParciales||0),0);
      const detalle=resumen.flatMap(r=>(r.detallesParciales||[]).map(t=>r.categoria+': '+t));
      const estado=fallos||!calendarioCorrecto?'error':parciales?'info':'success';
      mostrarAlerta(informeCalendario+'\n\nRevisión de actas de las cuatro categorías:\n'+resumen.map(r=>r.categoria+': '+r.jornadasRevisadas+' jornadas consultadas, '+(r.jornadasReutilizadas||0)+' reutilizadas; '+(r.actasRecuperadas||0)+' actas con datos básicos, '+(r.actasReutilizadas||0)+' reutilizadas, '+(r.actasParciales||0)+' parciales; '+(r.erroresJornadas+r.erroresActas)+' errores'+(r.detallesErrores?.length?' ('+r.detallesErrores.slice(0,2).join('; ')+')':'')).join('\n')+(detalle.length?'\n\nActas con campos pendientes:\n'+detalle.join('\n'):'')+'\n\nClasificaciones oficiales:\n'+detalleClasificaciones.join('\n')+(fallos?'\nDatos anteriores conservados.':'\nConsultas finalizadas sin errores de descarga. Los campos pendientes no se dan por confirmados.'),estado);
    } finally {
      actualizacionCompletaActasRef.current=false;
      setProgresoActasCompleto(null);
    }
  };

  useEffect(() => {
    if (tab === 'resultados-liga' || (tab === 'partidos' && partidosSubtab === 'marcadores')) {
      sincronizarTodasJornadasResultadosFfcv(categoriaResultadosActiva);
    }
  }, [tab, partidosSubtab, categoriaResultadosActiva]);

  // Al abrir el Top 5 o cambiar de categoría, consultar todas las jornadas y
  // las actas oficiales del grupo. La consulta reutiliza el lector existente.
  useEffect(() => {
    if (tab === 'liga' && ligaSubtab === 'top3') {
      const cat = normalizarCategoria(categoriaActiva || '');
      const prefijo = ['benjamin', 'alevin', 'juvenil', 'valenta'].find(c => cat.includes(c));
      const guardados = Object.entries(resultadosFfcvRef.current || {}).some(([clave, jornada]) => prefijo && clave.startsWith(prefijo + '-') && jornada?.partidos?.some(p => p.goleadores?.local?.length || p.goleadores?.visitante?.length));
      if (!guardados) sincronizarTodasJornadasResultadosFfcv(categoriaActiva);
    }
  }, [tab, ligaSubtab, categoriaActiva]);

  const dispararNotificacionMovilAviso = useCallback((avisoObj) => {
    if (!avisoObj) return;
    setAlertaAvisoEntrante({
      id: avisoObj.id || `noti_${Date.now()}`,
      titulo: avisoObj.titulo || 'Nuevo aviso del club',
      mensaje: avisoObj.mensaje || '',
      urgente: Boolean(avisoObj.urgente),
      autor: avisoObj.autor || 'Directiva / Entrenador'
    });

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const prefijo = avisoObj.urgente ? '🚨 URGENTE · ' : '🔔 ';
        const noti = new Notification(`${prefijo}${avisoObj.titulo || 'Aviso C.D. Rafael Altamira'}`, {
          body: `${avisoObj.mensaje || ''}${avisoObj.autor ? ` (${avisoObj.autor})` : ''}`,
          icon: '/escudo.png',
          tag: avisoObj.id || `aviso_${Date.now()}`
        });
        noti.onclick = () => {
          window.focus();
          setTab('avisos');
          setAvisosSubtab('avisos');
        };
      } catch {
      }
    }
  }, []);

  const solicitarPermisoNotificacionesMovil = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      mostrarAlerta('Este navegador no soporta notificaciones nativas del sistema, pero verás las alertas destacadas dentro de la app.');
      return;
    }
    try {
      const resultado = await Notification.requestPermission();
      setPermisoNotifMovil(resultado);
      if (resultado === 'granted') {
        new Notification(NOMBRE_CLUB_APP, {
          body: 'Notificaciones activadas. Te avisaremos cuando haya un aviso nuevo.',
          icon: '/escudo.png'
        });
      } else if (resultado === 'denied') {
        mostrarAlerta('Has bloqueado las notificaciones del navegador. Puedes activarlas en los ajustes del sitio en tu móvil.');
      }
    } catch {
      mostrarAlerta('No se pudo solicitar el permiso de notificaciones en este dispositivo.');
    }
  };

  const guardarPlantillaLocal = (lista) => {
    setPlantilla(lista);
    guardarLocalSeguro('cdra_plantilla_local', lista);
  };

  const guardarAvisosLocal = (lista) => {
    setAvisos(lista);
    guardarLocalSeguro('cdra_avisos_local', lista);
  };

  const guardarPerfilesLocal = (lista) => {
    const limpia = deduplicarPerfilesLista(lista);
    setPerfilesClub(limpia);
    guardarLocalSeguro('cdra_perfiles_club', limpia);
  };

  const cargaPerfilesEnCursoRef = useRef(false);
  const cargarPerfilesSiToca = useCallback(async (forzar = false) => {
    const ahora = Date.now();
    const ultimaSyncPerfiles = Number(localStorage.getItem('cdra_last_sync_perfiles_at') || '0');
    if (!forzar && ahora - ultimaSyncPerfiles < TTL_SINCRONIZACION_MS) {
      return;
    }
    if (cargaPerfilesEnCursoRef.current) return;
    cargaPerfilesEnCursoRef.current = true;
    try {
      const snapPerfiles = await getDocs(query(collection(db, 'perfiles'), limit(100)));
      setFirebaseOk(true);
      guardarLocalSeguro('cdra_last_sync_perfiles_at', String(Date.now()));
      if (!snapPerfiles.empty) {
        const docsPerfiles = snapPerfiles.docs.map((d) => ({ id: d.id, ...d.data() }));
        const limpia = deduplicarPerfilesLista(docsPerfiles);
        setPerfilesClub(limpia);
        guardarLocalSeguro('cdra_perfiles_club', limpia);
      }
    } catch {
    } finally {
      cargaPerfilesEnCursoRef.current = false;
    }
  }, []);

  const cargarDatosUnaVez = useCallback(async (forzar = false, incluirPerfiles = false) => {
    const ahora = Date.now();
    const ultimaSync = Number(localStorage.getItem('cdra_last_sync_at') || '0');
    const tieneDatosLocales = plantillaLenRef.current > 0;

    if (!forzar && tieneDatosLocales && ahora - ultimaSync < TTL_SINCRONIZACION_MS) {
      setFirebaseOk(true);
      if (incluirPerfiles) {
        await cargarPerfilesSiToca(false);
      }
      return;
    }

    setRefrescandoDatos(true);
    try {
      const peticiones = [
        getDocs(query(collection(db, 'plantilla'), orderBy('createdAt', 'asc'), limit(100))),
        getDocs(query(collection(db, 'avisos'), orderBy('createdAt', 'desc'), limit(8)))
      ];
      if (incluirPerfiles || forzar) {
        peticiones.push(getDocs(query(collection(db, 'perfiles'), limit(100))));
      }

      const resultados = await Promise.all(peticiones);
      const [snapPlantilla, snapAvisos, snapPerfiles] = resultados;

      setFirebaseOk(true);
      const ahoraSync = String(Date.now());
      guardarLocalSeguro('cdra_last_sync_at', ahoraSync);

      // La carga de datos es estrictamente de lectura: no borra documentos de
      // plantilla, ni siquiera los que antiguamente se identificaban como ejemplos.
      // Los datos de Firebase se conservan íntegros al refrescar la aplicación.
      const docsPlantilla = snapPlantilla.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPlantilla(docsPlantilla);
      guardarLocalSeguro('cdra_plantilla_local', docsPlantilla);

      if (!snapAvisos.empty) {
        const docsAvisos = snapAvisos.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAvisos(docsAvisos);
        guardarLocalSeguro('cdra_avisos_local', docsAvisos);

        if (!inicializadoAvisosRef.current) {
          docsAvisos.forEach((item) => avisosVistosRef.current.add(item.id));
          inicializadoAvisosRef.current = true;
        } else {
          const nuevosAvisos = docsAvisos.filter((item) => !avisosVistosRef.current.has(item.id));
          docsAvisos.forEach((item) => avisosVistosRef.current.add(item.id));
          if (nuevosAvisos.length > 0) {
            const ultimo = nuevosAvisos[0];
            const autorActual = nombreUsuarioActualRef.current;
            const autorAviso = (ultimo.autor || '').trim().toLowerCase();
            if (!autorActual || !autorAviso || autorActual !== autorAviso) {
              dispararNotificacionMovilAviso(ultimo);
            }
          }
        }
      }

      if (snapPerfiles) {
        guardarLocalSeguro('cdra_last_sync_perfiles_at', ahoraSync);
        if (!snapPerfiles.empty) {
          const docsPerfiles = snapPerfiles.docs.map((d) => ({ id: d.id, ...d.data() }));
          const limpia = deduplicarPerfilesLista(docsPerfiles);
          setPerfilesClub(limpia);
          guardarLocalSeguro('cdra_perfiles_club', limpia);
        }
      }
    } catch {
      setFirebaseOk(false);
    } finally {
      setRefrescandoDatos(false);
    }
  }, [cargarPerfilesSiToca, dispararNotificacionMovilAviso]);

  useEffect(() => {
    if (sesionIniciada && tab === 'perfil') {
      cargarPerfilesSiToca(false);
    }
  }, [sesionIniciada, tab, cargarPerfilesSiToca]);

  const existeDorsalEnCategoria = (dorsalCandidato, categoriaCandidata, idAExcluir = '', nombreAExcluir = '') => {
    const dNorm = normalizarDorsal(dorsalCandidato);
    const cNorm = normalizarCategoria(categoriaCandidata);
    if (!dNorm || dNorm === '0' || !cNorm) return false;

    const nombreExcluido = String(nombreAExcluir || '').trim().toLowerCase();

    const chocaEnPerfiles = perfilesClub.some((item) => {
      if (esRolSinDorsal(item.rol)) return false;
      if (idAExcluir && item.id === idAExcluir) return false;
      if (nombreExcluido && item.nombre && item.nombre.trim().toLowerCase() === nombreExcluido) {
        return false;
      }
      return mismaCategoriaYDorsal(dNorm, cNorm, item.dorsal, item.categoria);
    });

    if (chocaEnPerfiles) return true;

    const idJugadorExcluido = idAExcluir ? `reg_${idAExcluir}` : '';
    const chocaEnPlantilla = plantilla.some((jug) => {
      if (idJugadorExcluido && jug.id === idJugadorExcluido) return false;
      if (nombreExcluido && jug.nombre && jug.nombre.trim().toLowerCase() === nombreExcluido) {
        return false;
      }
      return mismaCategoriaYDorsal(dNorm, cNorm, jug.dorsal, jug.categoria);
    });

    if (chocaEnPlantilla) return true;

    if (perfil && !esRolSinDorsal(perfil.rol) && perfil.nombre) {
      const idPerfilActivo = crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '');
      const mismoUsuario =
        (idAExcluir && idPerfilActivo === idAExcluir) ||
        (nombreExcluido && perfil.nombre.trim().toLowerCase() === nombreExcluido);
      if (!mismoUsuario && mismaCategoriaYDorsal(dNorm, cNorm, perfil.dorsal, perfil.categoria)) {
        return true;
      }
    }

    return false;
  };

  const sincronizarJugadorEnPlantilla = async (perfilDatos, incluirFoto = true) => {
    if (esRolSinDorsal(perfilDatos.rol)) return;
    const correoJugador = String(perfilDatos.correo || '').trim().toLowerCase();
    const idCalculado = `reg_${crearIdPerfil(perfilDatos.nombre, perfilDatos.dorsal, correoJugador, perfilDatos.rol || '')}`;
    const nombrePerfilNorm = String(perfilDatos.nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    const existente = plantilla.find((j) => j.id === idCalculado || (
      correoJugador &&
      String(j.correo || '').trim().toLowerCase() === correoJugador &&
      String(j.nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase() === nombrePerfilNorm
    ));
    const idJugador = existente?.id || idCalculado;
    const telefonoLimpio = limpiarTelefono(perfilDatos.telefono);
    const edadLimpia = normalizarEdad(perfilDatos.edad);
    const categoriaAnterior = String(existente?.categoria || '').trim();
    const categoriaNueva = String(perfilDatos.categoria || '').trim();
    if (['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && !existente && categoriaNueva) {
      try {
        await solicitarHistorialJugadores('registrar', {
          tipo: 'alta', jugadorId: idJugador, nombre: String(perfilDatos.nombre || '').trim(),
          categoria: categoriaNueva, dorsal: String(perfilDatos.dorsal || '').trim(),
          goles: Number(golesPorJugadorHistorial.get(String(idJugador)) ?? existente?.goles ?? 0), temporada: '2026/27', fechaEvento: new Date().toISOString()
        });
      } catch (error) {
        mostrarAlerta('El jugador se ha guardado, pero no se pudo registrar su alta en el historial: ' + error.message);
      }
    } else if (['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && existente && categoriaAnterior !== categoriaNueva && categoriaNueva) {
      try {
        await solicitarHistorialJugadores('registrar', {
          tipo: 'cambio_categoria', jugadorId: idJugador, nombre: String(perfilDatos.nombre || '').trim(),
          categoriaAnterior, categoria: categoriaNueva, dorsal: String(perfilDatos.dorsal || '').trim(),
          goles: Number(golesPorJugadorHistorial.get(String(idJugador)) ?? existente?.goles ?? 0), temporada: '2026/27', fechaEvento: new Date().toISOString()
        });
      } catch (error) {
        mostrarAlerta('El perfil se ha guardado, pero no se pudo registrar el cambio de categoría: ' + error.message);
      }
    }
    if (!perfil?.gestionProfileId && auth.currentUser && categoriaNueva) {
      try {
        const token = await auth.currentUser.getIdToken();
        const response = await fetch('/api/historial-jugadores', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ action: 'movimiento-jugador', perfilId: perfilDatos.id || perfil?.id || '', temporada: '2026/27' })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo registrar el movimiento.');
      } catch (error) {
        mostrarAlerta('El perfil se ha guardado, pero no se pudo registrar el alta o cambio de categoría en el historial: ' + error.message);
      }
    }

    const jugadorDoc = {
      dorsal: String(perfilDatos.dorsal).trim(),
      nombre: perfilDatos.nombre.trim(),
      correo: correoJugador,
      posicion: existente?.posicion || 'Sin asignar',
      categoria: perfilDatos.categoria || '',
      telefono: telefonoLimpio,
      edad: edadLimpia,
      goles: existente?.goles ?? 0,
      ...(incluirFoto ? { foto: perfilDatos.foto || '' } : {}),
      createdAt: serverTimestamp()
    };

    const sinDuplicado = plantilla.filter((j) => j.id !== idJugador);
    const nuevaPlantilla = [
      ...sinDuplicado,
      { id: idJugador, ...jugadorDoc, foto: perfilDatos.foto || existente?.foto || '' }
    ];
    guardarPlantillaLocal(nuevaPlantilla);

    if (firebaseOk) {
      try {
        await setDoc(doc(db, 'plantilla', idJugador), jugadorDoc, { merge: true });
      } catch {
      }
    }
  };

  const sincronizarPerfilEnClub = async (perfilDatos, fotoAnterior = '') => {
    const esEspecial = esRolSinDorsal(perfilDatos.rol);
    const dorsalRaw = String(perfilDatos.dorsal || '').trim();
    const dorsalLimpio = (esEspecial || dorsalRaw === '0') ? '' : dorsalRaw;
    const categoriaLimpia = esEspecial ? (perfilDatos.rol || 'Entrenador') : (perfilDatos.categoria || '');
    const telefonoLimpio = limpiarTelefono(perfilDatos.telefono);
    const edadLimpia = esEspecial ? '' : normalizarEdad(perfilDatos.edad);
    const idDoc = String(perfilDatos.id || crearIdPerfil(perfilDatos.nombre, dorsalLimpio, perfilDatos.correo || '', perfilDatos.rol || ''));
    const fotoNueva = perfilDatos.foto || '';
    const fotoHaCambiado = fotoNueva !== (fotoAnterior || '');

    const registroPublico = {
      id: idDoc,
      nombre: perfilDatos.nombre.trim(),
      correo: (perfilDatos.correo || '').trim().toLowerCase(),
      rol: perfilDatos.rol || 'Jugador',
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      ...(perfilDatos.authUid ? { authUid: perfilDatos.authUid } : {}),
      ...(fotoHaCambiado ? { foto: fotoNueva } : {}),
      esReservaDirectiva: Boolean(perfilDatos.esReservaDirectiva || esEspecial),
      tipoSlot: perfilDatos.tipoSlot || (esEspecial ? perfilDatos.rol : ''),
      actualizadoEn: serverTimestamp()
    };

    const claveNueva = obtenerClaveUnicaPerfil(registroPublico);
    const sinDuplicado = perfilesClub.filter(
      (item) => item.id !== idDoc && obtenerClaveUnicaPerfil(item) !== claveNueva
    );
    const nuevaLista = [{ ...registroPublico, foto: fotoNueva }, ...sinDuplicado];
    guardarPerfilesLocal(nuevaLista);

    if (firebaseOk) {
      try {
        await setDoc(doc(db, 'perfiles', idDoc), registroPublico, { merge: true });
      } catch {
      }
    }

    if (!esEspecial) {
      await sincronizarJugadorEnPlantilla(
        {
          ...perfilDatos,
          dorsal: dorsalLimpio,
          categoria: categoriaLimpia,
          telefono: telefonoLimpio,
          edad: edadLimpia
        },
        fotoHaCambiado
      );
    }
  };

  const handleIniciarSesion = async (e) => {
    e.preventDefault();
    const idRaw = identificadorLoginInput.trim();
    const idIntroducido = idRaw.toLowerCase();
    const pinIntroducido = pinLoginInput.trim();

    if (!pinIntroducido) {
      mostrarAlerta('Introduce tu contraseña o PIN.');
      return;
    }

 
    // Las cuentas nuevas se autentican siempre mediante Firebase Authentication.
    if (idIntroducido.includes('@')) {
      try {
        const credencial = await signInWithEmailAndPassword(auth, idIntroducido, pinIntroducido);
        await reload(credencial.user);
        if (!credencial.user.emailVerified) {
          setCorreoPendienteVerificacion(idIntroducido);
          await signOut(auth);
          mostrarAlerta('Tu correo todavía no está verificado. Abre el enlace que te hemos enviado y después vuelve a iniciar sesión.');
          return;
        }

        // Cuenta común de gestión: una autenticación segura y selección del perfil operativo.
        if (idIntroducido === 'texterdgc@gmail.com') {
          const token = await credencial.user.getIdToken();
          const respuesta = await fetch('/api/gestion-perfil-auth', {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'list-profiles' })
          });
          const datos = await respuesta.json();
          if (!respuesta.ok || !datos.ok || !Array.isArray(datos.perfiles) || datos.perfiles.length === 0) {
            mostrarAlerta(datos.error || 'No se pudieron recuperar los perfiles de gestión.');
            return;
          }
          const disponibles = datos.perfiles;
          setSelectorPerfilesGestion({
            disponibles,
            pendientes: Array.isArray(datos.pendientes) ? datos.pendientes : [],
            uid: credencial.user.uid,
            correo: idIntroducido
          });
          return;
        }

        const snapPerfilesJugador = await getDocs(query(
          collection(db, 'perfiles'),
          where('correo', '==', idIntroducido),
          limit(100)
        ));
        const perfilesCorreo = deduplicarPerfilesLista([
          ...snapPerfilesJugador.docs.map((d) => ({ id: d.id, ...d.data() })),
          ...perfilesClub.filter((item) => String(item.correo || '').trim().toLowerCase() === idIntroducido)
        ]).filter((item) => String(item.correo || '').trim().toLowerCase() === idIntroducido);
        if (!perfilesCorreo.length) {
          await signOut(auth);
          mostrarAlerta('El acceso está verificado, pero no encontramos la ficha del club asociada a ese correo. Contacta con la directiva.');
          return;
        }
        if (perfilesCorreo.length > 1) {
          setSelectorPerfilesJugador({ disponibles: perfilesCorreo, uid: credencial.user.uid, correo: idIntroducido });
          return;
        }
        const perfilAuth = perfilesCorreo[0];
        const perfilRecuperado = { ...perfilAuth, authUid: credencial.user.uid, pinUsuario: '' };
        setPerfil(perfilRecuperado);
        guardarLocalSeguro('cdra_perfil', perfilRecuperado);
        guardarLocalSeguro('cdra_sesion_activa', '1');
        localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
        setIsAdmin(false);
        setSesionIniciada(true);
        setForzarOnboarding(!perfilJugadorCompleto(perfilRecuperado));
        setCorreoPendienteVerificacion('');
        setPinLoginInput('');
        irAAvisosAlEntrar();
        await comprobarFechaNacimientoPendiente(perfilRecuperado);
        return;
      } catch (error) {
        if (error?.code !== 'auth/user-not-found') {
          const mensajes = {
            'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
            'auth/too-many-requests': 'Se han realizado demasiados intentos. Espera un poco y vuelve a probar.',
            'auth/network-request-failed': 'No hay conexión. Comprueba internet e inténtalo de nuevo.'
          };
          mostrarAlerta(mensajes[error?.code] || 'No se pudo iniciar sesión con Firebase. Comprueba tus datos e inténtalo de nuevo.');
          return;
        }
        // Si no existe en Firebase, se permite continuar con el acceso antiguo por PIN.
      }
    }

    const candidatos = deduplicarPerfilesLista([
      ...perfilesClub,
      ...(perfil && perfil.nombre ? [perfil] : [])
    ]);

    const coincidenciaIdentidad = idIntroducido
      ? candidatos.find((item) => {
          const nombreMatch = item.nombre && item.nombre.trim().toLowerCase() === idIntroducido;
          const correoMatch = item.correo && item.correo.trim().toLowerCase() === idIntroducido;
          return nombreMatch || correoMatch;
        })
      : null;

    const esPinDirectivaValido =
      pinIntroducido === pinDirectiva || pinIntroducido === PIN_DIRECTIVA_INICIAL;

    if (coincidenciaIdentidad) {
      const esCuentaDirectiva =
        coincidenciaIdentidad.rol === 'Directiva' ||
        coincidenciaIdentidad.nombre.trim().toLowerCase() === 'directiva';
      const esEspecial = esRolSinDorsal(coincidenciaIdentidad.rol);
      if (esCuentaDirectiva || esEspecial) {
        mostrarAlerta('Los perfiles de Directiva y entrenadores requieren la cuenta verificada y su contraseña individual. El acceso antiguo por PIN ya no concede permisos de gestión.');
        return;
      }

      const pinGuardadoUsuario = String(coincidenciaIdentidad.pinUsuario || '').trim();
      const pinCoincide = esCuentaDirectiva
        ? (pinGuardadoUsuario === pinIntroducido || esPinDirectivaValido)
        : pinGuardadoUsuario === pinIntroducido;

      if (!pinCoincide) {
        mostrarAlerta('La contraseña o PIN no coincide con ese nombre o seudónimo.');
        return;
      }

      const dorsalItem = String(coincidenciaIdentidad.dorsal || '').trim();
      const perfilRecuperado = {
        nombre: coincidenciaIdentidad.nombre || idRaw,
        correo: coincidenciaIdentidad.correo || (idIntroducido.includes('@') ? idIntroducido : ''),
        rol: esCuentaDirectiva ? 'Directiva' : (coincidenciaIdentidad.rol || 'Jugador'),
        categoria: esCuentaDirectiva
          ? 'Directiva'
          : esEspecial
          ? (coincidenciaIdentidad.rol || 'Entrenador')
          : (coincidenciaIdentidad.categoria || ''),
        dorsal: (esCuentaDirectiva || esEspecial || dorsalItem === '0') ? '' : dorsalItem,
        telefono: limpiarTelefono(coincidenciaIdentidad.telefono || ''),
        edad: (esCuentaDirectiva || esEspecial) ? '' : normalizarEdad(coincidenciaIdentidad.edad || ''),
        foto: coincidenciaIdentidad.foto || '',
        pinUsuario: pinGuardadoUsuario || pinIntroducido,
        esReservaDirectiva: Boolean(coincidenciaIdentidad.esReservaDirectiva || esEspecial),
        tipoSlot: coincidenciaIdentidad.tipoSlot || ''
      };

      setPerfil(perfilRecuperado);
      guardarLocalSeguro('cdra_perfil', perfilRecuperado);
      guardarLocalSeguro('cdra_sesion_activa', '1');
      if (esCuentaDirectiva) {
        guardarLocalSeguro('cdra_admin_activa', '1');
      } else {
        localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
      }
      setIsAdmin(esCuentaDirectiva);
      setSesionIniciada(true);
      const completo = esCuentaDirectiva || perfilJugadorCompleto(perfilRecuperado);
      setForzarOnboarding(!completo);
      setPinLoginInput('');
      if (completo) {
        irAAvisosAlEntrar();
      }
      return;
    }

    if (esPinDirectivaValido && (!idIntroducido || idIntroducido === 'directiva')) {
      mostrarAlerta('El acceso de Directiva por PIN local está desactivado. Inicia sesión con la cuenta verificada y tu contraseña individual.');
      setPinLoginInput('');
      return;
    }

    if (!idIntroducido) {
      mostrarAlerta('Introduce tu nombre o seudónimo.');
      return;
    }

    if (pinIntroducido === PIN_INICIAL_OBLIGATORIO) {
      const perfilInicial = {
        nombre: idRaw,
        correo: idIntroducido.includes('@') ? idIntroducido : '',
        rol: 'Jugador',
        categoria: '',
        dorsal: '',
        telefono: '',
        edad: '',
        foto: '',
        pinUsuario: '',
        esReservaDirectiva: false
      };
      setPerfil(perfilInicial);
      setFormNombre(perfilInicial.nombre);
      setFormCorreo(perfilInicial.correo);
      setFormRol('Jugador');
      setFormCategoria('');
      setFormDorsal('');
      setFormTelefono('');
      setFormEdad('');
      setFormFoto('');
      setFormPinNuevo('');
      setFormPinConfirm('');
      guardarLocalSeguro('cdra_perfil', perfilInicial);
      guardarLocalSeguro('cdra_sesion_activa', '1');
      localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
      setSesionIniciada(true);
      setForzarOnboarding(true);
      setPinLoginInput('');
      return;
    }

    mostrarAlerta('No se encontró ese usuario. Puedes registrarte como jugador o usar el PIN inicial 1234.');
  };

  const handleRecuperarContrasena = async () => {
    const correo = identificadorLoginInput.trim().toLowerCase();
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      mostrarAlerta('Escribe primero tu correo electrónico en el campo de acceso para enviarte el enlace de recuperación.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, correo);
      mostrarAlerta('Si existe una cuenta con ese correo, recibirás un mensaje para restablecer la contraseña. Revisa también la carpeta de spam.');
    } catch (error) {
      const mensajes = {
        'auth/invalid-email': 'El correo electrónico no es válido.',
        'auth/user-not-found': 'Si existe una cuenta con ese correo, recibirás un mensaje para restablecer la contraseña. Revisa también la carpeta de spam.',
        'auth/too-many-requests': 'Se han realizado demasiadas solicitudes. Espera un poco y vuelve a intentarlo.',
        'auth/network-request-failed': 'No hay conexión. Comprueba internet e inténtalo de nuevo.'
      };
      mostrarAlerta(mensajes[error?.code] || 'No se pudo enviar el enlace de recuperación. Inténtalo de nuevo.');
    }
  };

  const handleReenviarVerificacion = async () => {
    const correo = (correoPendienteVerificacion || identificadorLoginInput).trim().toLowerCase();
    const clave = pinLoginInput.trim();
    if (!correo || !correo.includes('@')) {
      mostrarAlerta('Escribe el correo de la cuenta que está pendiente de verificación.');
      return;
    }
    if (!clave) {
      mostrarAlerta('Introduce tu contraseña para reenviar el correo de verificación.');
      return;
    }
    try {
      const credencial = await signInWithEmailAndPassword(auth, correo, clave);
      await reload(credencial.user);
      if (credencial.user.emailVerified) {
        await signOut(auth);
        setCorreoPendienteVerificacion('');
        mostrarAlerta('Este correo ya está verificado. Ahora puedes iniciar sesión.');
        return;
      }
      await sendEmailVerification(credencial.user);
      await signOut(auth);
      setCorreoPendienteVerificacion(correo);
      mostrarAlerta('Hemos enviado otro correo de verificación.');
    } catch (error) {
      mostrarAlerta(error?.code === 'auth/invalid-credential'
        ? 'El correo o la contraseña no son correctos.'
        : 'No se pudo reenviar el correo. Comprueba los datos y la conexión.');
    }
  };

  const comprobarFechaNacimientoPendiente = async (perfilJugador) => {
    if (perfilJugador?.rol !== 'Jugador' || !perfilJugador?.id || !auth.currentUser) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const params = new URLSearchParams({ tipo: 'fecha-nacimiento', perfilId: String(perfilJugador.id) });
      const response = await fetch('/api/historial-jugadores?' + params.toString(), { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
      if (!response.ok) throw new Error('No se pudo comprobar la fecha de nacimiento.');
      const data = await response.json();
      if (!data.completa) {
        setFechaNacimientoExistente('');
        setErrorFechaNacimiento('');
        setSolicitudFechaNacimiento(true);
      }
    } catch (error) {
      mostrarAlerta('No se pudo comprobar la fecha de nacimiento. Vuelve a iniciar sesión.');
    }
  };

  const guardarFechaNacimientoPendiente = async () => {
    if (!fechaNacimientoExistente || fechaNacimientoExistente > new Date().toISOString().slice(0, 10)) {
      setErrorFechaNacimiento('Selecciona una fecha completa y válida; no puede ser futura.');
      return;
    }
    if (!auth.currentUser || !perfil?.id) {
      setErrorFechaNacimiento('La sesión ha caducado. Cierra sesión y vuelve a entrar.');
      return;
    }
    setGuardandoFechaNacimiento(true);
    setErrorFechaNacimiento('');
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ action: 'guardar-fecha-nacimiento', perfilId: String(perfil.id), fechaNacimiento: fechaNacimientoExistente })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.guardada) throw new Error(data.error || 'No se pudo guardar la fecha.');
      setSolicitudFechaNacimiento(false);
      mostrarAlerta('Fecha de nacimiento guardada de forma privada.');
    } catch (error) {
      setErrorFechaNacimiento('No se pudo guardar la fecha. Inténtalo de nuevo.');
    } finally {
      setGuardandoFechaNacimiento(false);
    }
  };

  const handleGuardarConfiguracionObligatoria = async (e) => {
    e.preventDefault();

    // Alta inicial simplificada: los datos deportivos se completan más tarde en Mi perfil.
    if (modoRegistroJugador) {
      const nombreAlta = formNombre.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(formFechaNacimiento) || formFechaNacimiento > new Date().toISOString().slice(0, 10)) { mostrarAlerta('Introduce una fecha de nacimiento válida.'); return; }
      const correoAlta = formCorreo.trim().toLowerCase();
      const correoConfirmAlta = formCorreoConfirm.trim().toLowerCase();
      const telefonoAlta = limpiarTelefono(formTelefono);
      const claveAlta = String(formPinNuevo || '');
      const claveValida = /^(?=.*[a-z])(?=.*[A-Z])[A-Za-z0-9@#€_&+()\\\/*"':;.!?=%\\~-]{8,}$/.test(claveAlta);

      if (nombreAlta.length < 2) {
        mostrarAlerta('Introduce tu nombre y apellidos.');
        return;
      }
      if (!correoAlta || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoAlta)) {
        mostrarAlerta('Introduce un correo electrónico válido.');
        return;
      }
      if (!correoConfirmAlta || correoAlta !== correoConfirmAlta) {
        mostrarAlerta('La confirmación del correo electrónico no coincide.');
        return;
      }
      if (telefonoAlta.length < 6) {
        mostrarAlerta('Introduce un teléfono de contacto válido (mínimo 6 dígitos).');
        return;
      }
      if (!claveValida) {
        mostrarAlerta(`La contraseña debe tener al menos 8 caracteres, incluir una mayúscula y una minúscula, y utilizar solo los símbolos permitidos: @#€_&-+()/*\"':;.!?=%\\~`);
        return;
      }
      if (claveAlta !== formPinConfirm) {
        mostrarAlerta('La confirmación de la contraseña no coincide.');
        return;
      }
      // En pruebas se permite reutilizar una cuenta Firebase existente para crear otra ficha.
      // La contraseña debe ser la de esa cuenta; nunca se crea una segunda cuenta con el mismo correo.
      let credencialNueva;
      let cuentaExistente = false;
      try {
        try {
          credencialNueva = await createUserWithEmailAndPassword(auth, correoAlta, claveAlta);
          await sendEmailVerification(credencialNueva.user);
        } catch (errorAlta) {
          if (errorAlta?.code !== 'auth/email-already-in-use') throw errorAlta;
          const credencialExistente = await signInWithEmailAndPassword(auth, correoAlta, claveAlta);
          await reload(credencialExistente.user);
          if (!credencialExistente.user.emailVerified) {
            await sendEmailVerification(credencialExistente.user).catch(() => {});
            await signOut(auth);
            setCorreoPendienteVerificacion(correoAlta);
            setIdentificadorLoginInput(correoAlta);
            setModoRegistroJugador(false);
            mostrarAlerta('Esta cuenta todavía no está verificada. Te hemos enviado de nuevo el correo de verificación. Confírmalo antes de añadir otro jugador.');
            return;
          }
          credencialNueva = credencialExistente;
          cuentaExistente = true;
        }
      } catch (error) {
        if (auth.currentUser) await signOut(auth).catch(() => {});
        const mensajes = {
          'auth/invalid-credential': 'El correo o la contraseña de la cuenta existente no son correctos.',
          'auth/invalid-email': 'El correo electrónico no es válido.',
          'auth/weak-password': 'Firebase considera que la contraseña es demasiado débil.',
          'auth/operation-not-allowed': 'El acceso por correo y contraseña no está activado en Firebase.',
          'auth/unauthorized-continue-uri': 'Firebase no ha autorizado el dominio de pruebas. Revisa Authentication > Configuración > Dominios autorizados.',
          'auth/network-request-failed': 'No hay conexión. Comprueba internet e inténtalo de nuevo.'
        };
        mostrarAlerta(mensajes[error?.code] || 'No se pudo completar el registro. ' + (error?.message || ''));
        return;
      }

      const perfilNuevo = {
        nombre: nombreAlta,
        correo: correoAlta,
        rol: 'Jugador',
        categoria: '',
        dorsal: '',
        telefono: telefonoAlta,
        edad: '',
        foto: '',
        pinUsuario: '',
        authUid: credencialNueva.user.uid,
        esReservaDirectiva: false
      };
      const idPerfilNuevo = `${crearIdPerfil(nombreAlta, '', correoAlta, 'Jugador')}_${credencialNueva.user.uid.slice(0, 8)}_${Date.now().toString(36)}`;
      const perfilPublico = {
        id: idPerfilNuevo,
        nombre: nombreAlta,
        correo: correoAlta,
        rol: 'Jugador',
        categoria: '',
        dorsal: '',
        telefono: telefonoAlta,
        edad: '',
        foto: '',
        authUid: credencialNueva.user.uid,
        esReservaDirectiva: false,
        actualizadoEn: serverTimestamp()
      };

      try {
        await setDoc(doc(db, 'perfiles', idPerfilNuevo), perfilPublico, { merge: true });
        const respuestaNacimiento = await fetch('/api/historial-jugadores', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await credencialNueva.user.getIdToken()}` }, body: JSON.stringify({ action: 'guardar-fecha-nacimiento', perfilId: idPerfilNuevo, fechaNacimiento: formFechaNacimiento }) });
        if (!respuestaNacimiento.ok) throw new Error('No se pudo guardar la fecha de nacimiento.');
        const listaNueva = deduplicarPerfilesLista([perfilPublico, ...perfilesClub]);
        guardarPerfilesLocal(listaNueva);
      } catch (error) {
        await signOut(auth);
        mostrarAlerta('La cuenta se ha creado, pero no se pudo guardar la ficha del club. No vuelvas a registrarte: contacta con la directiva para completar el alta.');
        return;
      }

      await signOut(auth);
      setCorreoPendienteVerificacion(cuentaExistente ? '' : correoAlta);
      setModoRegistroJugador(false);
      setSesionIniciada(false);
      setForzarOnboarding(false);
      setIdentificadorLoginInput(correoAlta);
      setPinLoginInput('');
      mostrarAlerta(cuentaExistente
        ? 'Nueva ficha de jugador creada con el correo ya existente. Puedes iniciar sesión con la misma contraseña y elegir el jugador.'
        : 'Cuenta creada. Te hemos enviado un correo de verificación. No podrás entrar en la aplicación hasta confirmar tu dirección de correo.');
      return;
    }

    const nombreLimpio = formNombre.trim();
    const correoLimpio = formCorreo.trim().toLowerCase();
    const esEspecial = esRolSinDorsal(formRol);
    const dorsalRaw = String(formDorsal || '').trim();
    const dorsalLimpio = (esEspecial || dorsalRaw === '0') ? '' : dorsalRaw;
    const categoriaLimpia = esEspecial ? (formRol || 'Entrenador') : String(formCategoria).trim();
    const telefonoLimpio = limpiarTelefono(formTelefono);
    const edadLimpia = esEspecial ? '' : normalizarEdad(formEdad);
    const pinLimpio = String(formPinNuevo || '').trim();
    const pinFinal = pinLimpio || String(perfil?.pinUsuario || '');
    const patronNuevaContrasena = /^(?=.*[a-z])(?=.*[A-Z])[A-Za-z0-9@#€_&+()\\\/*"':;.!?=%\\~-]{8,}$/;

    if (nombreLimpio.length < 2) {
      mostrarAlerta('El campo Nombre / Seudónimo * es obligatorio.');
      return;
    }
    if (!correoLimpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      mostrarAlerta('Introduce un correo electrónico válido. Es obligatorio.');
      return;
    }
    if (!esEspecial && !dorsalLimpio) {
      mostrarAlerta('El campo Dorsal * es obligatorio (y distinto de 0).');
      return;
    }
    if (!esEspecial && !categoriaLimpia) {
      mostrarAlerta('El campo Categoría * es obligatorio.');
      return;
    }
    if (!esEspecial && telefonoLimpio.length < 6) {
      mostrarAlerta('El campo Teléfono * es obligatorio para la ficha del club (mínimo 6 dígitos).');
      return;
    }
    if (!esEspecial && !edadLimpia) {
      mostrarAlerta('El campo Edad * es obligatorio (entre 1 y 99 años).');
      return;
    }
    const idActualPerfil = perfil?.nombre
      ? crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '')
      : '';
    if (
      !esEspecial &&
      existeDorsalEnCategoria(dorsalLimpio, categoriaLimpia, idActualPerfil, perfil?.nombre || '')
    ) {
      mostrarAlerta(`ERROR: Ya existe un jugador con el dorsal #${dorsalLimpio} en ${categoriaLimpia}. No puede haber dos dorsales iguales en la misma categoría.`);
      return;
    }
    if (!perfil?.authUid && (!pinFinal || pinFinal === PIN_INICIAL_OBLIGATORIO)) {
      mostrarAlerta('Tu perfil necesita tener una contraseña configurada.');
      return;
    }
    if (pinLimpio && !patronNuevaContrasena.test(pinLimpio)) {
      mostrarAlerta('La nueva contraseña debe tener al menos 8 caracteres, incluir mayúsculas y minúsculas, y utilizar solo los símbolos permitidos: @#€_&-+()/*"\':;.!?=%\\~');
      return;
    }
    if (pinLimpio && pinLimpio !== formPinConfirm.trim()) {
      mostrarAlerta('La confirmación de la nueva contraseña no coincide.');
      return;
    }

    if (perfil?.authUid && correoLimpio !== String(perfil.correo || '').trim().toLowerCase()) {
      mostrarAlerta('Para cambiar el correo de acceso necesitamos realizar una verificación adicional. De momento, conserva el correo con el que te registraste.');
      return;
    }
    if (perfil?.authUid && pinLimpio) {
      try {
        if (!auth.currentUser || auth.currentUser.uid !== perfil.authUid) {
          mostrarAlerta('Tu sesión de Firebase ha caducado. Cierra sesión y vuelve a entrar antes de cambiar la contraseña.');
          return;
        }
        await updatePassword(auth.currentUser, pinLimpio);
      } catch (error) {
        mostrarAlerta(error?.code === 'auth/requires-recent-login'
          ? 'Por seguridad, cierra sesión y vuelve a entrar; después podrás cambiar la contraseña.'
          : 'No se pudo actualizar la contraseña en Firebase. ' + (error?.message || ''));
        return;
      }
    }

    const fotoAnterior = perfil?.foto || '';
    const perfilActualizado = {
      id: String(perfil?.id || crearIdPerfil(nombreLimpio, dorsalLimpio, correoLimpio, esEspecial ? formRol : 'Jugador')),
      nombre: nombreLimpio,
      correo: correoLimpio,
      rol: esEspecial ? formRol : 'Jugador',
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      foto: formFoto || '',
      pinUsuario: perfil?.authUid ? '' : pinFinal,
      ...(perfil?.authUid ? { authUid: perfil.authUid } : {}),
      esReservaDirectiva: esEspecial
    };

    setPerfil(perfilActualizado);
    guardarLocalSeguro('cdra_perfil', perfilActualizado);
    guardarLocalSeguro('cdra_sesion_activa', '1');
    if (!esEspecial) {
      localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
    }
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setSesionIniciada(true);
    irAAvisosAlEntrar();
    await sincronizarPerfilEnClub(perfilActualizado, fotoAnterior);
    mostrarAlerta('¡Perfil guardado correctamente!');
  };

  const handleCrearPerfilEspecialDirectiva = async (e) => {
    e.preventDefault();
    const perfilesEspecialesActuales = deduplicarPerfilesLista(
      perfilesClub.filter((p) => p.esReservaDirectiva || esRolSinDorsal(p.rol))
    );
    if (perfilesEspecialesActuales.length >= MAX_PERFILES_ESPECIALES_DIRECTIVA) {
      mostrarAlerta('Ya has creado el máximo de 5 perfiles especiales. Borra uno si quieres crear otro.');
      return;
    }

    const nombreLimpio = nuevoPerfilEspecial.nombre.trim();
    const pinLimpio = nuevoPerfilEspecial.pinUsuario.trim();
    const rolElegido = nuevoPerfilEspecial.rolEspecial || 'Entrenador';

    if (nombreLimpio.length < 2) {
      mostrarAlerta('Escribe el nombre o seudónimo del perfil.');
      return;
    }
    if (pinLimpio.length < 4) {
      mostrarAlerta('Escribe una contraseña o PIN de al menos 4 caracteres.');
      return;
    }

    const idDoc = crearIdPerfil(nombreLimpio, '', '', rolElegido);
    const registroEspecial = {
      id: idDoc,
      nombre: nombreLimpio,
      correo: '',
      rol: rolElegido,
      categoria: rolElegido,
      dorsal: '',
      telefono: '',
      edad: '',
      foto: nuevoPerfilEspecial.foto || '',
      pinUsuario: pinLimpio,
      esReservaDirectiva: true,
      tipoSlot: rolElegido,
      actualizadoEn: serverTimestamp()
    };

    const claveNueva = obtenerClaveUnicaPerfil(registroEspecial);
    const nuevaLista = [
      registroEspecial,
      ...perfilesClub.filter((item) => item.id !== idDoc && obtenerClaveUnicaPerfil(item) !== claveNueva)
    ];
    guardarPerfilesLocal(nuevaLista);
    if (firebaseOk) {
      try {
        await setDoc(doc(db, 'perfiles', idDoc), registroEspecial, { merge: true });
      } catch {
      }
    }

    setNuevoPerfilEspecial({
      rolEspecial: '2º Entrenador',
      nombre: '',
      pinUsuario: '',
      foto: ''
    });
    mostrarAlerta(`Perfil de ${rolElegido} creado correctamente sin dorsal.`);
  };

  const prepararFormularioRegistroNuevo = () => {
    setFormFechaNacimiento('');
    setFormNombre('');
    setFormCorreo('');
    setFormCorreoConfirm('');
    setFormRol('Jugador');
    setFormCategoria('');
    setFormDorsal('');
    setFormTelefono('');
    setFormEdad('');
    setFormFoto('');
    setFormPinNuevo('');
    setFormPinConfirm('');
  };

  const handleCerrarSesion = () => {
    fetch('/api/gestion-perfil-auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) }).catch(() => {});
    signOut(auth).catch(() => {});
    localStorage.removeItem('cdra_sesion_activa'); sessionStorage.removeItem('cdra_sesion_activa');
    localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
    localStorage.removeItem('cdra_perfil'); sessionStorage.removeItem('cdra_perfil');
    setSesionIniciada(false);
    setIsAdmin(false);
    setShowForm(false);
    setEditandoAvisoId(null);
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setIdentificadorLoginInput('');
    setPinLoginInput('');
  };

  const handleRevocarGestion = async (e) => {
    e.preventDefault();
    if (revocandoGestion) return;
    setRevocandoGestion(true);
    try {
      const token = await auth.currentUser?.getIdToken(true);
      if (!token) throw Error('Vuelve a iniciar sesión.');
      const r = await fetch('/api/gestion-perfil-auth', {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'revoke-management-sessions',password:claveRevocarGestion})});
      const d = await r.json();
      if (!r.ok || !d.ok) throw Error(d.error || 'No se pudo completar la operación.');
      setMostrarRevocarGestion(false);
      handleCerrarSesion();
      mostrarAlerta('Se han cerrado todas las sesiones de tu perfil individual.');
    } catch(e) { mostrarAlerta(e.message || 'No se pudo cerrar las sesiones.'); }
    finally { setClaveRevocarGestion(''); setRevocandoGestion(false); }
  };

  const handleRevocarSesionesPropias = async () => {
    if (!window.confirm('¿Cerrar todas las sesiones de tu cuenta, incluida la de este móvil?')) return;
    try {
      const token = await auth.currentUser?.getIdToken(true);
      if (!token) throw Error('Vuelve a iniciar sesión.');
      const r = await fetch('/api/gestion-perfil-auth', {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'revoke-own-sessions'})});
      const d = await r.json();
      if (!r.ok || !d.ok) throw Error(d.error || 'No se pudo completar la operación.');
      handleCerrarSesion();
      mostrarAlerta('Se han revocado las sesiones de tu cuenta. Vuelve a iniciar sesión.');
    } catch(e) { mostrarAlerta(e.message || 'No se pudo cerrar las sesiones.'); }
  };

  const handleAbrirEditarPerfil = () => {
    const dorsalActual = String(perfil.dorsal || '').trim();
    setFormNombre(perfil.nombre || '');
    setFormCorreo(perfil.correo || '');
    setFormRol(perfil.rol || 'Jugador');
    setFormCategoria(perfil.categoria || '');
    setFormDorsal(dorsalActual === '0' ? '' : dorsalActual);
    setFormTelefono(perfil.telefono || '');
    setFormEdad(perfil.edad || '');
    setFormFoto(perfil.foto || '');
    // Los campos de contraseña quedan vacíos: solo se cambia si el usuario lo solicita.
    setFormPinNuevo('');
    setFormPinConfirm('');
    setForzarOnboarding(true);
  };

  const handleCambiarPinDirectiva = (e) => {
    e.preventDefault();
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    mostrarAlerta('El PIN local de Directiva está desactivado. Cambia tu contraseña individual desde Seguridad de perfil.');
  };

  const handleRestablecerPinDirectiva = () => {
    localStorage.removeItem('cdra_pin_directiva');
    sessionStorage.removeItem('cdra_pin_directiva');
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    mostrarAlerta('El PIN local ya no concede acceso. Utiliza la contraseña individual de gestión.');
  };

  const [nuevoAviso, setNuevoAviso] = useState({
    titulo: '',
    mensaje: '',
    urgente: false
  });

  useEffect(() => {
    if (!sesionIniciada) return;
    cargarDatosUnaVez(false, false);
  }, [sesionIniciada, cargarDatosUnaVez]);

  const toggleAdmin = async () => {
    if (isAdmin) {
      sessionStorage.removeItem('cdra_admin_activa');
      localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
      setShowForm(false);
      setEditandoAvisoId(null);
      return;
    }
    mostrarAlerta('Para acceder a funciones de gestión debes entrar con la cuenta verificada y tu contraseña individual. El PIN local ya no concede permisos.');
  };

  const sumarGol = async (jugador, delta) => {
    if (!puedeGestionarAlaYGoles) return;
    const nuevosGoles = Math.max(0, Number(jugador.goles || 0) + delta);
    const actualizada = plantilla.map((j) => (j.id === jugador.id ? { ...j, goles: nuevosGoles } : j));
    guardarPlantillaLocal(actualizada);
    if (firebaseOk && !jugador.id.startsWith('p')) {
      try {
        await updateDoc(doc(db, 'plantilla', jugador.id), { goles: nuevosGoles });
      } catch {
      }
    }
  };

  const handleAddAviso = async (e) => {
    e.preventDefault();
    if (!puedePublicarAvisos) {
      mostrarAlerta('Solo Directiva o un entrenador pueden publicar avisos.');
      return;
    }
    if (!nuevoAviso.titulo || !nuevoAviso.mensaje) return;

    const autorAviso = perfil.nombre || (isAdmin ? 'Directiva' : perfil.rol || 'Entrenador');
    const item = {
      ...nuevoAviso,
      autor: autorAviso,
      rolAutor: isAdmin ? 'Directiva' : (perfil.rol || 'Entrenador'),
      createdAt: serverTimestamp()
    };
    const idTemporal = `av_${Date.now()}`;
    avisosVistosRef.current.add(idTemporal);
    const actualizada = [{ id: idTemporal, ...item }, ...avisos];
    guardarAvisosLocal(actualizada);
    setShowForm(false);
    setNuevoAviso({ titulo: '', mensaje: '', urgente: false });

    if (firebaseOk) {
      try {
        const ref = await addDoc(collection(db, 'avisos'), item);
        avisosVistosRef.current.add(ref.id);
        guardarAvisosLocal(actualizada.map((a) => (a.id === idTemporal ? { ...a, id: ref.id } : a)));

        // El correo se envía desde una función segura de Vercel, nunca desde el navegador.
        if (auth.currentUser) {
          const idToken = await auth.currentUser.getIdToken();
          const respuestaCorreo = await fetch('/api/send-aviso', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`
            },
            body: JSON.stringify({
              avisoId: ref.id,
              titulo: String(item.titulo || '').trim(),
              mensaje: String(item.mensaje || '').trim(),
              urgente: Boolean(item.urgente)
            })
          });
          const resultadoCorreo = await respuestaCorreo.json().catch(() => ({}));
          if (!respuestaCorreo.ok) {
            mostrarAlerta(resultadoCorreo.error || 'El aviso se publicó en Noticias, pero no se pudieron enviar los correos.');
          } else {
            mostrarAlerta(`Aviso publicado. Correos enviados a ${resultadoCorreo.destinatarios || 0} jugadores y entrenadores.`);
          }
        } else {
          mostrarAlerta('El aviso se publicó en Noticias, pero esta sesión no tiene una cuenta verificada para autorizar el envío de correos.');
        }
      } catch (error) {
        mostrarAlerta('El aviso se publicó en Noticias, pero falló el envío de correos. ' + (error?.message || ''));
      }
    }
  };

  const handleEnviarSolicitudColaborador = async (e) => {
    e.preventDefault();
    if (enviandoColaborador) return;
    setEnviandoColaborador(true);
    setResultadoColaborador('');
    try {
      const response = await fetch('/api/solicitud-colaborador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formColaborador,
          accion: codigoColaboradorEnviado ? 'registrar_solicitud' : 'solicitar_codigo',
          codigo: codigoColaborador
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || 'No se pudo procesar la propuesta.');
      if (!codigoColaboradorEnviado) {
        setCodigoColaboradorEnviado(true);
        setCodigoColaborador('');
        setResultadoColaborador('Hemos enviado un código de confirmación de 6 cifras a ' + formColaborador.email + '. Abre tu correo electrónico y busca el mensaje del C.D. Rafael Altamira Picanya. Si no lo ves, revisa también la carpeta de spam o correo no deseado. El código caduca en 10 minutos. Cuando lo tengas, vuelve a este formulario e introdúcelo para confirmar tu dirección y enviar la propuesta.');
        return;
      }
      setFormColaborador({ empresa: '', contacto: '', telefono: '', email: '', tipo: '', mensaje: '', consentimiento: false, website: '' });
      setCodigoColaborador('');
      setCodigoColaboradorEnviado(false);
      setResultadoColaborador(
        result.acuseReciboEnviado
          ? 'Tu propuesta de colaboración se ha recibido correctamente y queda registrada. ¡Muchas gracias por confiar en el C.D. Rafael Altamira Picanya! También te hemos enviado un correo de agradecimiento y confirmación de recepción. La Directiva revisará tu propuesta y se pondrá en contacto contigo a la mayor brevedad posible.\n\n¡Gracias por tu interés y por ayudarnos a seguir creciendo!'
          : 'Tu propuesta de colaboración se ha recibido correctamente y queda registrada. ¡Muchas gracias por confiar en el C.D. Rafael Altamira Picanya! La Directiva revisará tu propuesta y se pondrá en contacto contigo a la mayor brevedad posible. No hemos podido enviar ahora el correo de confirmación, pero tu propuesta está guardada correctamente.\n\n¡Gracias por tu interés y por ayudarnos a seguir creciendo!'
      );
    } catch (error) {
      setResultadoColaborador(error?.message || 'No se pudo procesar la propuesta. Inténtalo de nuevo.');
    } finally {
      setEnviandoColaborador(false);
    }
  };

  const handleIniciarEdicionAviso = (aviso) => {
    if (!puedePublicarAvisos) return;
    setShowForm(false);
    setEditandoAvisoId(aviso.id);
    setFormEdicionAviso({
      titulo: aviso.titulo || '',
      mensaje: aviso.mensaje || '',
      urgente: Boolean(aviso.urgente)
    });
  };

  const handleCancelarEdicionAviso = () => {
    setEditandoAvisoId(null);
    setFormEdicionAviso({ titulo: '', mensaje: '', urgente: false });
  };

  const handleGuardarEdicionAviso = async (e, avisoId) => {
    e.preventDefault();
    if (!puedePublicarAvisos) {
      mostrarAlerta('Solo Directiva o un entrenador pueden editar avisos.');
      return;
    }
    const tituloLimpio = String(formEdicionAviso.titulo || '').trim();
    const mensajeLimpio = String(formEdicionAviso.mensaje || '').trim();
    if (!tituloLimpio || !mensajeLimpio) {
      mostrarAlerta('El título y el mensaje del aviso son obligatorios.');
      return;
    }

    const cambios = {
      titulo: tituloLimpio,
      mensaje: mensajeLimpio,
      urgente: Boolean(formEdicionAviso.urgente)
    };

    const actualizada = avisos.map((a) => (a.id === avisoId ? { ...a, ...cambios } : a));
    guardarAvisosLocal(actualizada);
    setEditandoAvisoId(null);
    setFormEdicionAviso({ titulo: '', mensaje: '', urgente: false });

    if (firebaseOk && !/^a\d+$/.test(String(avisoId || ''))) {
      try {
        await updateDoc(doc(db, 'avisos', avisoId), cambios);
      } catch {
      }
    }
  };

  const solicitarHistorialJugadores = async (action, evento = null) => {
    if (!auth.currentUser || !perfil?.gestionProfileId) {
      throw new Error('Debes entrar con tu perfil individual de Directiva o Entrenador.');
    }
    const token = await auth.currentUser.getIdToken();
    const response = await fetch('/api/historial-jugadores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ action, evento })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'No se pudo guardar el historial.');
    return data;
  };

  const cargarHistorialJugadores = async () => {
    setHistorialCargando(true);
    setHistorialError('');
    try {
      if (!auth.currentUser || !perfil?.gestionProfileId) {
        throw new Error('El historial compartido requiere la sesión individual de Directiva o Entrenador.');
      }
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/historial-jugadores', {
        headers: { Authorization: 'Bearer ' + token },
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'No se pudo cargar el historial.');
      setHistorialJugadores(Array.isArray(data.registros) ? data.registros : []);
    } catch (error) {
      setHistorialError('No se pudo cargar el historial.');
    } finally {
      setHistorialCargando(false);
    }
  };

  const handleDelete = async (col, id) => {
    if (col === 'avisos' && editandoAvisoId === id) {
      handleCancelarEdicionAviso();
    }
    if (col === 'plantilla') {
      const jugadorBaja = plantilla.find((x) => x.id === id);
      if (!jugadorBaja) return;
      try {
        await solicitarHistorialJugadores('registrar', {
          tipo: 'baja',
          jugadorId: String(jugadorBaja.id),
          nombre: String(jugadorBaja.nombre || '').trim(),
          categoria: String(jugadorBaja.categoria || '').trim(),
          dorsal: String(jugadorBaja.dorsal || '').trim(),
          goles: Number(golesPorJugadorHistorial.get(String(jugadorBaja.id)) ?? jugadorBaja.goles ?? 0),
          temporada: '2026/27',
          fechaEvento: new Date().toISOString()
        });
      } catch (error) {
        mostrarAlerta('No se ha dado de baja al jugador porque no se pudo guardar su historial: ' + error.message);
        return;
      }
      guardarPlantillaLocal(plantilla.filter((x) => x.id !== id));
    } else if (col === 'avisos') {
      guardarAvisosLocal(avisos.filter((x) => x.id !== id));
    } else if (col === 'perfiles') {
      const objetivo = perfilesClub.find((x) => x.id === id);
      const claveObjetivo = objetivo ? obtenerClaveUnicaPerfil(objetivo) : '';
      guardarPerfilesLocal(
        perfilesClub.filter(
          (x) => x.id !== id && (!claveObjetivo || obtenerClaveUnicaPerfil(x) !== claveObjetivo)
        )
      );
    }

    if (
      firebaseOk &&
      id &&
      !/^(demo|c|p|a|m)\d+$/.test(String(id)) &&
      !String(id).startsWith('demo_')
    ) {
      try {
        await deleteDoc(doc(db, col, String(id)));
      } catch {
      }
    }
  };

  const categoriasDisponibles = useMemo(() => {
    const vistas = new Set();
    const lista = [];
    for (const cat of CATEGORIAS_VISIBLES_CLUB) {
      const norm = normalizarCategoria(cat);
      if (norm && !vistas.has(norm) && !norm.startsWith('senior')) {
        vistas.add(norm);
        lista.push(cat);
      }
    }
    return lista;
  }, []);

  // Vista de lectura compartida. Las fichas y los premios usan la misma revisión de cada acta.
  const partidosEstadisticos = useMemo(() =>
    partidosParaEstadisticas(partidosLista, resultadosFfcv, obtenerActaRespaldoPorCategoria),
    [partidosLista, resultadosFfcv]);
  const revisandoActas = Boolean(progresoActasCompleto || sincronizandoResultadosFfcv || actualizandoPartidosFfcv);
  // Totales para el Historial deportivo: identifica los nombres abreviados de las actas
  // con una ficha de plantilla solo cuando la coincidencia es inequívoca.
  const golesPorJugadorHistorial = useMemo(() => {
    const normalizarNombre = (valor) => String(valor || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const particulas = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'van', 'von']);
    const tokensNombre = (valor) => normalizarNombre(valor).split(' ').filter(Boolean);
    const categoriaCompatible = (a, b) => normalizarCategoria(a) === normalizarCategoria(b);
    const resolverJugador = (nombreGol, categoria) => {
      const tokensGol = tokensNombre(nombreGol);
      const iniciales = tokensGol.filter(token => token.length === 1);
      const palabras = tokensGol.filter(token => token.length > 1 && !particulas.has(token));
      if (!palabras.length) return null;
      const coincideNombre = (jugador) => {
        const tokensFicha = tokensNombre(jugador.nombre);
        const fichaCompleta = tokensFicha.join(' ');
        const golCompleto = tokensGol.join(' ');
        if (fichaCompleta === golCompleto) return true;
        const apellidosCoinciden = palabras.every(token => tokensFicha.includes(token));
        const inicialesCoinciden = iniciales.every(inicial =>
          tokensFicha.some(token => token.startsWith(inicial))
        );
        return apellidosCoinciden && inicialesCoinciden;
      };
      const candidatos = plantilla.filter(jugador =>
        categoriaCompatible(jugador.categoria, categoria) && coincideNombre(jugador)
      );
      if (candidatos.length === 1) return candidatos[0];
      if (candidatos.length > 1) return null;

      // Si no hay coincidencia por categoría, permitir únicamente una
      // coincidencia EXACTA del nombre completo y única en toda la plantilla.
      // Esto cubre fichas que han cambiado de categoría (p. ej. Alevín actual
      // con goles anotados cuando figuraban en Juvenil), sin usar iniciales ni
      // coincidencias parciales que puedan mezclar jugadores distintos.
      if (iniciales.length || tokensGol.length<2) return null;
      const completo = [...tokensGol].sort().join(' ');
      const coincidenciasExactas = plantilla.filter(jugador =>
        tokensNombre(jugador.nombre).sort().join(' ') === completo
      );
      return coincidenciasExactas.length === 1 ? coincidenciasExactas[0] : null;
    };

    const totales = new Map();
    const totalesTemporada = new Map();
    const detallesTemporada = new Map();
    const temporadaObjetivo = String(medallasDatos.temporadaActual || '2026/27');
    const temporadaDePartido = (valor) => {
      const fecha = String(valor || '').trim();
      let year = 0, month = 0;
      const iso = fecha.match(/^(\d{4})[-/](\d{1,2})/);
      const local = fecha.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (iso) { year = Number(iso[1]); month = Number(iso[2]); }
      else if (local) { month = Number(local[2]); year = Number(local[3]); }
      if (!year || month < 1 || month > 12) return '';
      return month >= 7 ? year + '/' + String(year + 1).slice(-2) : (year - 1) + '/' + String(year).slice(-2);
    };
    const eventosVistos = new Set();
    const lista = partidosEstadisticos;
    for (const partido of lista) {
      if (!partido || partido.estado !== 'jugados' ||
          String(partido.rival || '').toLowerCase().includes('descansa')) continue;
      const temporadaPartido = temporadaDePartido(partido.fecha || partido.fechaPartido || partido.fechaISO);
      const respaldo = obtenerActaRespaldoPorCategoria(partido);
      const listas = partido.goleadores;
      if (!listas || partido.goleadoresContrastadosFfcv !== true) continue;
      const repeticiones = new Map();
      const ladoClub = String(partido.condicion || '').toLowerCase() === 'visitante' ? 'visitante' : 'local';
      const rivalNorm = normalizarNombre(partido.rival || partido.visitante || partido.local || '');
      const categoriaPartido = normalizarCategoria(partido.categoria);
       // Benjamín y Alevín tienen grupos distintos, incluso cuando coinciden fecha y rival.
       const grupoPartido = categoriaPartido;
       const identidadPartido = String(partido.codActa || partido.urlPartido || '').trim();
       const firmaPartido = identidadPartido
         ? [grupoPartido, identidadPartido].join('|')
         : [grupoPartido, String(partido.fecha || ''), rivalNorm, String(partido.resultado || '')].join('|');
      for (const gol of listas[ladoClub]) {
        if (!gol || gol.ownGoal) continue;
        const nombreGol = String(gol.nombre || '').trim();
        if (!nombreGol) continue;
        const jugador = resolverJugador(nombreGol, partido.categoria);
        if (!jugador) continue;
        const clave = String(jugador.id || normalizarNombre(jugador.nombre));
        const minutosTexto = String(gol.minutos || '').trim();
        const minutosIndividuales = minutosTexto
          ? minutosTexto.split(',').map(minuto => minuto.trim()).filter(Boolean)
          : ['sin-minuto'];
        let golesNuevos = 0;
        for (const minuto of minutosIndividuales) {
          const minutoNormalizado = minuto === 'sin-minuto'
            ? minuto
            : minuto.toLowerCase().replace(/\s+/g, '').replace(/['’′.]/g, '').replace(/min/g, '');
          const firmaGol = ordinalGol(repeticiones, [firmaPartido, clave, minutoNormalizado].join('|'));
          if (eventosVistos.has(firmaGol)) continue;
          eventosVistos.add(firmaGol);
          golesNuevos += 1;
          if (temporadaPartido === temporadaObjetivo && (partido.fuenteActa === 'Acta oficial FFCV' || partido.fuenteResultado === 'Acta oficial FFCV')) {
            const detalles=detallesTemporada.get(clave)||[];
            detalles.push({rival:partido.rival || (ladoClub==='local'?respaldo?.visitante||partido.visitante:respaldo?.local||partido.local)||'',fecha:partido.fecha||partido.fechaPartido||partido.fechaISO,minuto:minutoNormalizado==='sin-minuto'?'No consta':minutoNormalizado});
            detallesTemporada.set(clave,detalles);
          }
        }
        if (golesNuevos > 0) {
          totales.set(clave, (totales.get(clave) || 0) + golesNuevos);
          if (temporadaPartido === temporadaObjetivo &&
              (partido.fuenteActa === 'Acta oficial FFCV' || partido.fuenteResultado === 'Acta oficial FFCV')) {
            totalesTemporada.set(clave, (totalesTemporada.get(clave) || 0) + golesNuevos);
          }
        }
      }
    }
    // Conservamos el mapa histórico numérico para el historial deportivo y
    // añadimos el desglose de la temporada vigente para las medallas automáticas.
    totales.temporadaActual = totalesTemporada;
    totales.detallesTemporada = detallesTemporada;
    return totales;
  }, [partidosEstadisticos, plantilla, medallasDatos.temporadaActual]);

  // Concede los premios de goles al sincronizar actas oficiales y cuando
  // se incorpora una nueva ficha de jugador. La API deduplica por jugador,
  // temporada y premio, por lo que repetir este cálculo no duplica medallas.
  useEffect(() => {
    if (revisandoActas || !sesionIniciada || !auth.currentUser ||
        !['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || '')) ||
        !plantilla.length || actualizacionMedallasAutomaticaRef.current) return;
    actualizacionMedallasAutomaticaRef.current = true;
    actualizarLogrosAutomaticos({ silencioso: true }).finally(() => {
      actualizacionMedallasAutomaticaRef.current = false;
    });
  }, [revisandoActas, golesPorJugadorHistorial, plantilla, sesionIniciada, perfil?.gestionProfileId]);

  // Pichichi calculado desde los goleadores de las actas de los partidos
  // jugados de la categoría seleccionada. Solo suma los goles del C.D. Rafael Altamira.
  const goleadoresOrdenados = useMemo(() => {
    const normalizarNombreGol = (valor) => String(valor || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const tokensNombre = (valor) => normalizarNombreGol(valor).split(' ').filter(Boolean);
    const particulas = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'van', 'von']);
    const categoriaSeleccionada = normalizarCategoria(categoriaActiva);
    const jugadoresCategoria = plantilla.filter((jugador) =>
      normalizarCategoria(jugador.categoria) === categoriaSeleccionada
    );
    const resolverFichaActual = (nombreGol) => {
      const tokensGol = tokensNombre(nombreGol);
      const palabras = tokensGol.filter((token) => token.length > 1 && !particulas.has(token));
      const iniciales = tokensGol.filter((token) => token.length === 1);
      if (!palabras.length) return null;
      const candidatos = jugadoresCategoria.filter((jugador) => {
        const tokensFicha = tokensNombre(jugador.nombre);
        if (tokensFicha.join(' ') === tokensGol.join(' ')) return true;
        return palabras.every((token) => tokensFicha.includes(token)) &&
          iniciales.every((inicial) => tokensFicha.some((token) => token.startsWith(inicial)));
      });
      return candidatos.length === 1 ? candidatos[0] : null;
    };

    // Se recorren también las actas de categorías anteriores: el jugador
    // conserva sus goles al cambiar de categoría. Solo se atribuyen si el
    // nombre del acta identifica inequívocamente una ficha de la categoría actual.
    const listaPartidos = partidosEstadisticos;
    const partidosDeCategoria = listaPartidos.filter((partido) =>
      partido?.goleadoresContrastadosFfcv === true && partido.estado === 'jugados' &&
      !String(partido.rival || '').toLowerCase().includes('descansa')
    );
    const nombresOficiales = new Map();
    for (const p of partidosDeCategoria) {
      if (normalizarCategoria(p.categoria || '') !== categoriaSeleccionada) continue;
      const lado = String(p.condicion || '').toLowerCase() === 'visitante' ? 'visitante' : 'local';
      for (const g of p.goleadores[lado]) {
        const n = String(g.nombre || '').trim();
        if (n) nombresOficiales.set(normalizarNombreGol(n).split(' ').sort().join(' '), n);
      }
    }
    const resolverNombreOficial = nombre => {
      const t = tokensNombre(nombre);
      const candidatos = [...nombresOficiales.values()].filter(n => {
        const u = tokensNombre(n);
        return u.length > t.length && t.every(x => x.length === 1 ? u.some(y => y.startsWith(x)) : u.includes(x));
      });
      return candidatos.length === 1 ? candidatos[0] : nombre;
    };
    const acumulado = new Map();
    const eventosVistos = new Set();
    for (const partido of partidosDeCategoria) {
      const actaRespaldo = obtenerActaRespaldoPorCategoria(partido);
      const goleadores = partido.goleadores;
      const repeticiones = new Map();
      const ladoClub = String(partido.condicion || '').toLowerCase() === 'visitante' ? 'visitante' : 'local';
      const identidadActa = String(partido.codActa || partido.urlPartido || partido.id || '').trim();
      const identidadPartido = identidadActa || [
        normalizarCategoria(partido.categoria),
        String(partido.fecha || ''),
        normalizarNombreGol(partido.rival || partido.visitante || partido.local || ''),
        String(partido.resultado || '')
      ].join('|');
      for (const gol of goleadores[ladoClub]) {
        if (!gol || gol.ownGoal) continue;
        const nombre = String(gol.nombre || '').trim();
        if (!nombre) continue;
        const mismaCategoria = normalizarCategoria(partido.categoria) === categoriaSeleccionada;
        const nombreCanonico = mismaCategoria ? resolverNombreOficial(nombre) : nombre;
        let ficha = mismaCategoria ? (resolverFichaActual(nombreCanonico) || resolverFichaActual(nombre)) : null;
        if (!mismaCategoria) {
          // Solo conservar el historial previo de una ficha con nombre completo único.
          const tokens = tokensNombre(nombre).sort();
          if (tokens.length < 2 || tokens.some(t=>t.length===1)) continue;
          const exactas = plantilla.filter(j=>tokensNombre(j.nombre).sort().join(' ')===tokens.join(' '));
          if (exactas.length!==1 || !jugadoresCategoria.includes(exactas[0])) continue;
          ficha = exactas[0];
        }
        // El dorsal solo se usa como respaldo dentro de la misma categoría y equipo.
        if (!ficha && normalizarCategoria(partido.categoria || '') === categoriaSeleccionada) {
          const actaEquipo = partido[ladoClub === 'local' ? 'actaLocal' : 'actaVisitante'] || actaRespaldo?.[ladoClub === 'local' ? 'actaLocal' : 'actaVisitante'];
          const dorsalNormalizado = v => /^\d+$/.test(String(v ?? '').trim()) && Number(v) > 0 ? String(Number(v)) : '';
          const dorsalGol = dorsalNormalizado(gol.dorsal);
          const alineacion = [...(actaEquipo?.titulares || []), ...(actaEquipo?.suplentes || [])];
          const porNombre = alineacion.filter(j => normalizarNombreGol(j.nombre).split(' ').sort().join(' ') === normalizarNombreGol(nombre).split(' ').sort().join(' '));
          const dorsal = dorsalGol || (porNombre.length === 1 ? dorsalNormalizado(porNombre[0].dorsal) : '');
          if (dorsal) {
            const candidatos = jugadoresCategoria.filter(j => dorsalNormalizado(j.dorsal) === dorsal);
            const enActa = alineacion.filter(j => dorsalNormalizado(j.dorsal) === dorsal);
            if (candidatos.length === 1 && enActa.length <= 1) ficha = candidatos[0];
          }
        }
        if (!ficha && normalizarCategoria(partido.categoria || '') !== categoriaSeleccionada) continue;
        const nombreOficial = nombreCanonico.includes(',') ? nombreCanonico.split(',').map(x => x.trim()).reverse().join(' ') : nombreCanonico;
        const fichaVisible = ficha || { nombre: nombreOficial, dorsal: gol.dorsal || '' };
        const claveJugador = String(ficha?.id || normalizarNombreGol(nombreOficial).split(' ').sort().join(' '));
        const minutosTexto = String(gol.minutos || '').trim();
        const minutosIndividuales = minutosTexto
          ? minutosTexto.split(',').map((minuto) => minuto.trim()).filter(Boolean)
          : ['sin-minuto'];
        const previo = acumulado.get(claveJugador) || {
          id: claveJugador, nombre: fichaVisible.nombre, goles: 0, categoria: categoriaActiva,
          dorsal: fichaVisible.dorsal || '', foto: fichaVisible.foto || '', posicion: fichaVisible.posicion || '',
          partidos: new Set()
        };
        let golesNuevos = 0;
        for (const minuto of minutosIndividuales) {
          // Normaliza 12, 12' y 12 min como el mismo evento. Así una copia
          // parcial del acta no vuelve a sumar los minutos ya sincronizados.
          const minutoNormalizado = minuto === 'sin-minuto'
            ? minuto
            : minuto.toLowerCase().replace(/\s+/g, '').replace(/['’′.]/g, '').replace(/min/g, '');
          const firmaEvento = ordinalGol(repeticiones, [identidadPartido, claveJugador, minutoNormalizado].join('|'));
          if (eventosVistos.has(firmaEvento)) continue;
          eventosVistos.add(firmaEvento);
          golesNuevos += 1;
        }
        if (golesNuevos > 0) {
          previo.goles += golesNuevos;
          previo.partidos.add(identidadPartido);
          acumulado.set(claveJugador, previo);
        }
      }
    }
    return [...acumulado.values()]
      .map((item) => ({
        id: `pichichi_${normalizarNombreGol(item.nombre).replace(/ /g, '_')}_${item.id}`,
        nombre: item.nombre,
        categoria: categoriaActiva,
        goles: item.goles,
        dorsal: item.dorsal,
        foto: item.foto,
        posicion: item.posicion,
        partidos: item.partidos.size
      }))
      .sort((a, b) => b.goles - a.goles || a.nombre.localeCompare(b.nombre, 'es'));
  }, [partidosEstadisticos, categoriaActiva, plantilla]);


  // Top 5 de goleadores de cada equipo, calculado exclusivamente con las actas
  // oficiales ya descargadas para todas las jornadas de la categoría seleccionada.
  const top5GoleadoresLiga = useMemo(() => {
    const categoriaNormalizada = normalizarCategoria(categoriaActiva);
    const claveCategoria = categoriaNormalizada.includes('benjamin') ? 'benjamin'
      : categoriaNormalizada.includes('alevin') ? 'alevin'
      : categoriaNormalizada.includes('juvenil') ? 'juvenil'
      : categoriaNormalizada.includes('valenta') ? 'valenta' : '';
    if (!claveCategoria) return [];

    const normalizarNombreLiga = valor => String(valor || '')
      .trim().toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const jornadasCategoria = Object.entries(resultadosFfcv || {})
      .filter(([clave]) => clave.startsWith(claveCategoria + '-'))
      .flatMap(([, item]) => Array.isArray(item?.partidos) ? item.partidos : []);
    // Recuperar también las actas ya sincronizadas en Partidos, sin descargar de nuevo.
    const partidosGuardados = partidosEstadisticos.filter(p =>
      p && normalizarCategoria(p.categoria || '') === categoriaNormalizada &&
      ['jugado','jugados','finalizado','disputado'].includes(String(p.estado || '').toLowerCase())
    ).map(p => {
      const respaldo = obtenerActaRespaldoPorCategoria(p);
      const visitanteClub = String(p.condicion || '').toLowerCase() === 'visitante';
      return { ...p,
        local: p.local || respaldo?.local || (visitanteClub ? p.rival : 'C.D. Rafael Altamira Picanya'),
        visitante: p.visitante || respaldo?.visitante || (visitanteClub ? 'C.D. Rafael Altamira Picanya' : p.rival),
        codActa: p.codActa || respaldo?.codActa,
        urlPartido: p.urlPartido || respaldo?.urlPartido
      };
    });
    const identidadLiga = p => [String(p.jornada || ''), normalizarNombreLiga(p.local), normalizarNombreLiga(p.visitante)].join('|');
    for (const p of partidosGuardados) {
      const i = jornadasCategoria.findIndex(q => q && (p.codActa && q.codActa
        ? String(q.codActa) === String(p.codActa) : (p.jornada && identidadLiga(q) === identidadLiga(p))));
      if (i >= 0) {
        const q = jornadasCategoria[i];
        // Un acta oficial revisada prevalece incluso cuando faltan goles por contrastar.
        if (q.fuenteActa !== 'Acta oficial FFCV' && q.goleadoresContrastadosFfcv !== false &&
            !golesParaEstadisticas(q) && p.goleadoresContrastadosFfcv === true) {
          jornadasCategoria[i] = { ...q, goleadores:p.goleadores };
        }
      } else if (p.codActa && !jornadasCategoria.some(q => String(q.codActa || '') === String(p.codActa))) {
        jornadasCategoria.push(p);
      }
    }
    const equipos = new Map();
    const actasVistas = new Set();

    for (const partido of jornadasCategoria) {
      if (!partido) continue;
      const identidadActa = String(partido.codActa || partido.urlPartido || [
        partido.jornada || '', partido.fecha || '', partido.local || '', partido.visitante || ''
      ].join('|')).trim();
      const lados = [
        { lado: 'local', equipo: String(partido.local || '').trim() },
        { lado: 'visitante', equipo: String(partido.visitante || '').trim() }
      ];
      for (const { equipo } of lados) {
        if (!equipo || /^(descansa|descanso)$/i.test(equipo)) continue;
        const claveEquipo = normalizarNombreLiga(equipo);
        if (!equipos.has(claveEquipo)) equipos.set(claveEquipo, { equipo, jugadores: new Map() });
      }

      if (!['jugado', 'jugados', 'finalizado', 'disputado'].includes(String(partido.estado || '').toLowerCase())) continue;
      const goleadores = golesParaEstadisticas(partido);
      if (!goleadores) continue;
      const firmaActa = claveCategoria + '|' + identidadActa;
      if (actasVistas.has(firmaActa)) continue;
      actasVistas.add(firmaActa);

      for (const { lado, equipo } of lados) {
        if (!equipo || /^(descansa|descanso)$/i.test(equipo)) continue;
        const claveEquipo = normalizarNombreLiga(equipo);
        const registroEquipo = equipos.get(claveEquipo);
        const listaGoles = Array.isArray(goleadores[lado]) ? goleadores[lado] : [];
        for (const jugador of golesUnicosRankingLiga(listaGoles)) {
          const previo = registroEquipo.jugadores.get(jugador.clave) || { nombre: jugador.nombre, goles: 0 };
          previo.goles += jugador.goles;
          registroEquipo.jugadores.set(jugador.clave, previo);
        }
      }
    }

    return [...equipos.values()]
      .map(({ equipo, jugadores }) => {
        const ordenados = [...jugadores.values()].sort((a, b) => b.goles - a.goles || a.nombre.localeCompare(b.nombre, 'es'));
        const corteTop5 = ordenados[4]?.goles || 0;
        return {
          equipo,
          goleadores: ordenados.filter((jugador, indice) => indice < 5 || (corteTop5 > 0 && jugador.goles === corteTop5))
        };
      })
      .sort((a, b) => Number(esNombreEquipoAltamira(b.equipo)) - Number(esNombreEquipoAltamira(a.equipo)) || a.equipo.localeCompare(b.equipo, 'es'));
  }, [resultadosFfcv, categoriaActiva, partidosEstadisticos]);
  const {
    directivasVisibles,
    entrenadoresVisibles,
    usuariosMasculinosOrdenados,
    usuariosFemeninosOrdenados,
    totalPerfilesVisibles
  } = useMemo(() => {
    const mapa = new Map();
    for (const p of deduplicarPerfilesLista(perfilesClub)) {
      if (p.nombre || p.dorsal || p.foto || p.rol) {
        mapa.set(obtenerClaveUnicaPerfil(p), p);
      }
    }
    if (perfil.nombre || perfil.dorsal || perfil.foto || perfil.rol) {
      const dorsalPerfil = String(perfil.dorsal || '').trim();
      const perfilActualObj = {
        id: miIdPerfil,
        nombre: perfil.nombre || 'Sin nombre',
        correo: perfil.correo || '',
        rol: perfil.rol || 'Jugador',
        categoria: esRolSinDorsal(perfil.rol) ? (perfil.rol || 'Entrenador') : (perfil.categoria || 'Sin categoría'),
        dorsal: (esRolSinDorsal(perfil.rol) || dorsalPerfil === '0') ? '' : dorsalPerfil,
        telefono: limpiarTelefono(perfil.telefono || ''),
        edad: esRolSinDorsal(perfil.rol) ? '' : normalizarEdad(perfil.edad || ''),
        foto: perfil.foto || '',
        esReservaDirectiva: Boolean(perfil.esReservaDirectiva)
      };
      const prev = mapa.get(miClavePerfil);
      mapa.set(miClavePerfil, {
        ...(prev || {}),
        ...perfilActualObj,
        foto: perfilActualObj.foto || prev?.foto || ''
      });
    }

    const todos = Array.from(mapa.values());
    const directivas = todos.filter((item) => esDirectiva(item));
    const entrenadores = todos.filter((item) => !esDirectiva(item) && esStaffPrioritario(item));
    const restoUsuarios = todos.filter((item) => !esDirectiva(item) && !esStaffPrioritario(item));

    const femeninos = restoUsuarios
      .filter((item) => esPerfilFemenino(item))
      .sort((a, b) =>
        String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', {
          sensitivity: 'base'
        })
      );

    const masculinos = restoUsuarios
      .filter((item) => !esPerfilFemenino(item))
      .sort((a, b) =>
        String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', {
          sensitivity: 'base'
        })
      );

    return {
      directivasVisibles: directivas,
      entrenadoresVisibles: entrenadores,
      usuariosMasculinosOrdenados: masculinos,
      usuariosFemeninosOrdenados: femeninos,
      totalPerfilesVisibles: todos.length
    };
  }, [perfilesClub, perfil, miIdPerfil, miClavePerfil]);

  const resumenPanelDirectiva = useMemo(() => {
    const equipos = new Map();
    for (const jugador of Array.isArray(plantilla) ? plantilla : []) {
      const categoria = String(jugador?.categoria || '').trim();
      if (!categoria) continue;
      equipos.set(categoria, (equipos.get(categoria) || 0) + 1);
    }

    const parsearFechaPanel = (valor) => {
      const texto = String(valor || '').trim();
      let m = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      m = texto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      return null;
    };
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const partidosPendientes = (Array.isArray(partidosLista) && partidosLista.length ? partidosLista : PARTIDOS_BASE_FFCV)
      .filter((partido) =>
        partido &&
        String(partido.estado || '').trim().toLowerCase() === 'por-jugar' &&
        String(partido.rival || '').trim().toLowerCase() !== 'descansa' &&
        String(partido.condicion || '').trim().toLowerCase() !== 'descanso' &&
        String(partido.local || '').trim().toLowerCase() !== 'descansa' &&
        String(partido.visitante || '').trim().toLowerCase() !== 'descansa'
      )
      .map((partido) => ({ ...partido, fechaPanel: parsearFechaPanel(partido.fecha) }))
      .filter((partido) => !partido.fechaPanel || partido.fechaPanel >= hoy)
      .sort((a, b) => {
        if (!a.fechaPanel && !b.fechaPanel) return 0;
        if (!a.fechaPanel) return 1;
        if (!b.fechaPanel) return -1;
        return a.fechaPanel - b.fechaPanel;
      });

    const avisosSeguros = Array.isArray(avisos) ? avisos : [];
    const avisosUrgentes = avisosSeguros.filter((aviso) => Boolean(aviso?.urgente)).length;
    const avisosSinLeer = avisosSeguros.filter((aviso) => !avisosLeidos.has(String(aviso?.id))).length;
    const avisosRecientes = [...avisosSeguros].sort((a, b) => {
      const fechaA = a?.createdAt?.toDate ? a.createdAt.toDate() : a?.createdAt?.seconds ? new Date(a.createdAt.seconds * 1000) : a?.fecha ? new Date(a.fecha) : null;
      const fechaB = b?.createdAt?.toDate ? b.createdAt.toDate() : b?.createdAt?.seconds ? new Date(b.createdAt.seconds * 1000) : b?.fecha ? new Date(b.fecha) : null;
      return (fechaB && !Number.isNaN(fechaB.getTime()) ? fechaB.getTime() : 0) - (fechaA && !Number.isNaN(fechaA.getTime()) ? fechaA.getTime() : 0);
    }).slice(0, 2);

    return {
      equipos: Array.from(equipos.entries()).sort((a, b) => a[0].localeCompare(b[0], 'es')),
      jugadoresSinCategoria: (Array.isArray(plantilla) ? plantilla : []).filter((jugador) => !String(jugador?.categoria || '').trim()).length,
      partidosPendientes,
      avisosUrgentes,
      avisosSinLeer,
      avisosRecientes
    };
  }, [plantilla, partidosLista, avisos, avisosLeidos]);

  const usuariosPorGeneroActual =
    generoPerfilesTab === 'femenina'
      ? usuariosFemeninosOrdenados
      : usuariosMasculinosOrdenados;

  const renderSelectorCategorias = (forzarResultados = false) => (
    <div className="category-bar section-switcher">
      {(forzarResultados === true ? CATEGORIAS_VISIBLES_CLUB : categoriasDisponibles).map((cat) => {
        const selectorResultados = forzarResultados === true || (tab === 'partidos' && partidosSubtab === 'marcadores');
        const categoriaSeleccionada = selectorResultados ? categoriaResultadosActiva : categoriaActiva;
        const activa = normalizarCategoria(categoriaSeleccionada) === normalizarCategoria(cat);
        return (
          <button
            key={cat}
            type="button"
            className={`category-pill ${activa ? 'active' : ''}`}
            aria-pressed={activa}
            onClick={() => {
              if (selectorResultados) setCategoriaResultadosActiva(cat);
              else seleccionarCategoria(cat);
            }}
          >
            <>
                {String(cat).toLowerCase().includes('valenta') ? (
                  <>
                    <span className="valenta-symbol signo-mujer" aria-hidden="true">♀</span>
                    <span>Valenta</span>
                  </>
                ) : (
                  <TextoConSignoGenero
                    texto={cat}
                    colorTexto={activa ? '#f4d36a' : '#e2e8f0'}
                    colorMasculino={activa ? '#f4d36a' : '#e2e8f0'}
                  />
                )}
              </>
          </button>
        );
      })}
    </div>
  );

  const renderSelectorCategoriasResultados = () => renderSelectorCategorias(true);

  const renderFilaPerfil = (item) => {
    const esEspecialItem = esRolSinDorsal(item.rol);
    const dorsalItem = String(item.dorsal || '').trim();
    const telefonoItem = limpiarTelefono(item.telefono || '');
    const edadItem = normalizarEdad(item.edad || '');
    const categoriaPerfil = String(item.categoria || '');
    // Valenta es la categoría femenina aunque algún registro antiguo no guarde el símbolo ♀.
    const esCategoriaFemeninaPerfil = categoriaPerfil.includes('♀') || /valenta|femenina/i.test(categoriaPerfil);
    const esCategoriaMasculinaPerfil = !esCategoriaFemeninaPerfil && categoriaPerfil.includes('♂');
    const categoriaPerfilVisible = esCategoriaFemeninaPerfil && !categoriaPerfil.includes('♀')
      ? `${categoriaPerfil} ♀`
      : categoriaPerfil;
    const claseCategoriaPerfil = esCategoriaFemeninaPerfil
      ? 'player-category-gender player-category-female'
      : esCategoriaMasculinaPerfil
      ? 'player-category-gender player-category-male'
      : 'player-category-gender';
    const esUsuarioActual = obtenerClaveUnicaPerfil(item) === miClavePerfil;
    const esDirectivaPrincipal =
      String(item.rol || '').trim().toLowerCase() === 'directiva' ||
      String(item.nombre || '').trim().toLowerCase() === 'directiva';
    const nombreVisible = esDirectivaPrincipal ? 'JOSE LÁZARO LOPÉZ' : item.nombre;
    return (
      <div key={obtenerClaveUnicaPerfil(item)} className="card player-row">
        <div className="player-info">
          <div className="player-avatar-col">
            <AvatarCircular src={item.foto} alt={item.nombre} letra={item.nombre?.[0] || 'U'} tamano={46} />
            {!esEspecialItem && dorsalItem && dorsalItem !== '0' && (
              <span className="player-dorsal-label" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>#{dorsalItem}</span>
            )}
          </div>
          <div>
            <div className="player-name">
              {nombreVisible} {esUsuarioActual ? '(Tú)' : ''}
            </div>
            <div className="player-sub">
              {esEspecialItem ? (
                <span
                  className="player-role-label"
                  style={{
                    color: String(item.categoria || item.rol || '').includes('♀')
                      ? '#f3a6c8'
                      : String(item.categoria || item.rol || '').includes('♂')
                      ? '#8fd3ff'
                      : '#ffffff',
                    WebkitTextFillColor: String(item.categoria || item.rol || '').includes('♀')
                      ? '#f3a6c8'
                      : String(item.categoria || item.rol || '').includes('♂')
                      ? '#8fd3ff'
                      : '#ffffff',
                    fontWeight: 700
                  }}
                >
                  {String(item.categoria || item.rol || '').split(/(♀|♂)/g).map((parte, indice) => (
                    <span
                      key={indice}
                      style={{
                        color: parte === '♀' || String(item.categoria || item.rol || '').includes('♀')
                          ? '#f3a6c8'
                          : parte === '♂' || String(item.categoria || item.rol || '').includes('♂')
                          ? '#8fd3ff'
                          : '#ffffff',
                        WebkitTextFillColor: parte === '♀' || String(item.categoria || item.rol || '').includes('♀')
                          ? '#f3a6c8'
                          : parte === '♂' || String(item.categoria || item.rol || '').includes('♂')
                          ? '#8fd3ff'
                          : '#ffffff'
                      }}
                    >
                      {parte}
                    </span>
                  ))}
                </span>
              ) : (
                <>
                  <span className="player-role-label">{item.rol}</span> ·{' '}
                  <span
                    className={claseCategoriaPerfil}
                    style={{
                      color: categoriaPerfil.includes('♀') ? '#f3a6c8' : categoriaPerfil.includes('♂') ? '#8fd3ff' : '#ffffff',
                      WebkitTextFillColor: categoriaPerfil.includes('♀') ? '#f3a6c8' : categoriaPerfil.includes('♂') ? '#8fd3ff' : '#ffffff'
                    }}
                  >
                    {String(categoriaPerfilVisible || 'Sin categoría').split(/(♀|♂)/g).map((parte, indice) => (
                      <span
                        key={indice}
                        style={{
                          color: esCategoriaFemeninaPerfil ? '#f3a6c8' : esCategoriaMasculinaPerfil ? '#8fd3ff' : '#ffffff',
                          WebkitTextFillColor: esCategoriaFemeninaPerfil ? '#f3a6c8' : esCategoriaMasculinaPerfil ? '#8fd3ff' : '#ffffff'
                        }}
                      >
                        {parte}
                      </span>
                    ))}
                  </span>
                  {edadItem ? <span style={{ color: '#ffffff' }}> · {edadItem} años</span> : ''}
                </>
              )}
            </div>
            {puedeVerTelefonosPrivados && !esEspecialItem && telefonoItem && (
              <div className="player-phone">
                <a href={`tel:${telefonoItem}`} className="player-phone-link" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>
                  <Phone size={12} /> {telefonoItem}
                </a>
              </div>
            )}
            {puedeVerCorreosPrivados && item.correo && (
              <div className="player-phone">
                <a href={`mailto:${item.correo}`} className="player-phone-link">
                  {item.correo}
                </a>
              </div>
            )}
          </div>
        </div>
        {isAdmin && (
          <button className="btn-danger" onClick={() => handleDelete('perfiles', item.id)}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
    );
  };

  const perfilesEspecialesCreados = deduplicarPerfilesLista(
    perfilesClub.filter((p) => p.esReservaDirectiva || esRolSinDorsal(p.rol))
  );

  if (!sesionIniciada && !mostrarAccesoPublico && tab !== 'patrocinadores' && tab !== 'inscripciones') {
    return (
      <div className="public-home">
        <header className="header header-altamira-unificada"><style>{`
.header-altamira-unificada .header-branding h1 { color: #f4d36a; }
@media screen {
html body #root .resultados-filtro-equipos button.category-pill.active,
html body #root .category-bar.section-switcher button.category-pill.active,
html body #root .subtab.active {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-victoria {color:#86efac!important;-webkit-text-fill-color:#86efac!important;}
html body #root .partido-card .resultado-estado-empate {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-derrota {color:#fca5a5!important;-webkit-text-fill-color:#fca5a5!important;}
html body #root .partido-card .partido-equipo.partido-equipo-club {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .category-pill .signo-mujer {color:#f9a8d4!important;-webkit-text-fill-color:#f9a8d4!important;}
html body #root .category-pill .signo-hombre {color:#93c5fd!important;-webkit-text-fill-color:#93c5fd!important;}
}

@media screen {
.header-altamira-unificada, .bottom-nav, main.container { font-family: inherit; }
main.container .section-header { margin-block: 14px 10px; }
main.container .section-header .section-title { color:#f4d36a; font-weight:800; line-height:1.35; overflow-wrap:anywhere; }
main.container .category-bar.section-switcher { gap:6px; align-items:stretch; }
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn { font-family:inherit; line-height:1.25; border-radius:12px; }
main.container .category-bar.section-switcher .category-pill:focus-visible, main.container .subtab:focus-visible, .bottom-nav .nav-btn:focus-visible, .header-altamira-unificada button:focus-visible { outline:2px solid #f4d36a; outline-offset:2px; }
main.container .category-bar.section-switcher .category-pill.active { border-color:#caaa35; }
main.container .partido-card .partido-fecha { line-height:1.4; overflow-wrap:anywhere; }
main.container .info-card-sub[role="status"], main.container .info-card-sub[role="alert"] { line-height:1.5; overflow-wrap:anywhere; }
@media (max-width:600px) {
main.container .category-bar.section-switcher { flex-wrap:wrap; }
main.container .category-bar.section-switcher .category-pill { min-height:44px; min-width:0; }
main.container .section-header .section-title { font-size:clamp(16px,4.5vw,20px); }
main.container .partido-card .partido-equipo { min-width:0; overflow-wrap:anywhere; }
}
@media (prefers-reduced-motion:no-preference) {
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn, .header-altamira-unificada button { transition:background-color .16s ease,color .16s ease,border-color .16s ease; }
}
}

.partido-card .partido-equipo-club, .partido-card .partido-descanso-nombre { color: #f4d36a !important; -webkit-text-fill-color: #f4d36a !important; }
.header-altamira-unificada .header-subtitle { color: #fff; }
.header-altamira-unificada .header-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bottom-nav .nav-btn.active { color: #f4d36a !important; border-color: #caaa35 !important; box-shadow: inset 0 -2px 0 #caaa35; }
@media (max-width: 600px) {
.header-altamira-unificada .header-content { min-width: 0; }
.header-altamira-unificada .header-branding h1 { overflow-wrap: anywhere; }
.header-altamira-unificada .header-actions button { min-height: 40px; max-width: 100%; }
.bottom-nav .nav-btn { min-height: 44px; }
}
`}</style>
          {escudoCargado ? (
            <img src="/escudo.png" alt={`Escudo ${NOMBRE_CLUB_APP}`} className="escudo-img" onError={() => setEscudoCargado(false)} />
          ) : (
            <div className="badge-escudo">CDRA</div>
          )}
          <div className="header-content header-branding">
            <h1>{NOMBRE_CLUB_APP}</h1>
            <p className="header-subtitle">PICANYA · FÚTBOL SALA</p>
          </div>
        </header>
        <main className="container">
          <section className="home-hero">
            <div className="home-hero-inner">
              <div className="home-eyebrow">FÚTBOL SALA · PICANYA</div>
              <h2>C.D. Rafael Altamira <span>Picanya</span></h2>
              <p className="home-description">
                <strong>Bienvenido al C.D. Rafael Altamira Picanya.</strong><br /><br />
                Aquí tienes toda la actualidad del club: próximos partidos, resultados, clasificación, plantilla, noticias y mucho más.<br /><br />
                Si formas parte del equipo, accede a tu espacio privado para jugadores y cuerpo técnico.<br /><br />
                Y si eres colaborador, apoyas nuestro proyecto o te gustaría formar parte de nuestro club, gracias por acercarte a nosotros y ayudarnos a seguir creciendo. ¡Este club también es vuestro!<br /><br />
                <strong>Somos más que un equipo: somos una familia que crece gracias al esfuerzo, la ilusión y el apoyo de todos.</strong>
              </p>
              <div className="home-actions">
                <button type="button" className="home-secondary-btn" onClick={() => { setModoRegistroJugador(false); setMostrarAccesoPublico(true); }}>
                  <Lock size={20} /> Acceso del Club
                </button>
                <button type="button" className="home-register-btn" onClick={() => { prepararFormularioRegistroNuevo(); setModoRegistroJugador(true); setMostrarAccesoPublico(true); }}>
                  <UserPlus size={20} /> Registrarse
                </button>
                <button type="button" className="home-secondary-btn" onClick={() => setTab('patrocinadores')}>
                  <Handshake size={20} /> Colaboradores
                </button>
                <button type="button" className="home-register-btn" onClick={() => setTab('inscripciones')}>
                  <UserPlus size={20} /> Inscripción de nuevos jugadores
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (!sesionIniciada && tab !== 'patrocinadores' && tab !== 'inscripciones') {
    return (
      <div>
        <header className="header header-altamira-unificada"><style>{`
.header-altamira-unificada .header-branding h1 { color: #f4d36a; }
@media screen {
html body #root .resultados-filtro-equipos button.category-pill.active,
html body #root .category-bar.section-switcher button.category-pill.active,
html body #root .subtab.active {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-victoria {color:#86efac!important;-webkit-text-fill-color:#86efac!important;}
html body #root .partido-card .resultado-estado-empate {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-derrota {color:#fca5a5!important;-webkit-text-fill-color:#fca5a5!important;}
html body #root .partido-card .partido-equipo.partido-equipo-club {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .category-pill .signo-mujer {color:#f9a8d4!important;-webkit-text-fill-color:#f9a8d4!important;}
html body #root .category-pill .signo-hombre {color:#93c5fd!important;-webkit-text-fill-color:#93c5fd!important;}
}

@media screen {
.header-altamira-unificada, .bottom-nav, main.container { font-family: inherit; }
main.container .section-header { margin-block: 14px 10px; }
main.container .section-header .section-title { color:#f4d36a; font-weight:800; line-height:1.35; overflow-wrap:anywhere; }
main.container .category-bar.section-switcher { gap:6px; align-items:stretch; }
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn { font-family:inherit; line-height:1.25; border-radius:12px; }
main.container .category-bar.section-switcher .category-pill:focus-visible, main.container .subtab:focus-visible, .bottom-nav .nav-btn:focus-visible, .header-altamira-unificada button:focus-visible { outline:2px solid #f4d36a; outline-offset:2px; }
main.container .category-bar.section-switcher .category-pill.active { border-color:#caaa35; }
main.container .partido-card .partido-fecha { line-height:1.4; overflow-wrap:anywhere; }
main.container .info-card-sub[role="status"], main.container .info-card-sub[role="alert"] { line-height:1.5; overflow-wrap:anywhere; }
@media (max-width:600px) {
main.container .category-bar.section-switcher { flex-wrap:wrap; }
main.container .category-bar.section-switcher .category-pill { min-height:44px; min-width:0; }
main.container .section-header .section-title { font-size:clamp(16px,4.5vw,20px); }
main.container .partido-card .partido-equipo { min-width:0; overflow-wrap:anywhere; }
}
@media (prefers-reduced-motion:no-preference) {
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn, .header-altamira-unificada button { transition:background-color .16s ease,color .16s ease,border-color .16s ease; }
}
}

.partido-card .partido-equipo-club, .partido-card .partido-descanso-nombre { color: #f4d36a !important; -webkit-text-fill-color: #f4d36a !important; }
.header-altamira-unificada .header-subtitle { color: #fff; }
.header-altamira-unificada .header-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bottom-nav .nav-btn.active { color: #f4d36a !important; border-color: #caaa35 !important; box-shadow: inset 0 -2px 0 #caaa35; }
@media (max-width: 600px) {
.header-altamira-unificada .header-content { min-width: 0; }
.header-altamira-unificada .header-branding h1 { overflow-wrap: anywhere; }
.header-altamira-unificada .header-actions button { min-height: 40px; max-width: 100%; }
.bottom-nav .nav-btn { min-height: 44px; }
}
`}</style>
          {escudoCargado ? (
            <img
              src="/escudo.png"
              alt={`Escudo ${NOMBRE_CLUB_APP}`}
              className="escudo-img"
              onError={() => setEscudoCargado(false)}
            />
          ) : (
            <div className="badge-escudo">CDRA</div>
          )}
          <div className="header-content">
            <div className="header-branding"><h1>{NOMBRE_CLUB_APP}</h1><p className="header-subtitle">PICANYA · FÚTBOL SALA</p></div>
            <p className="header-usuario">Acceso del Club</p>
          </div>
        </header>

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={`nav-btn ${tab === 'inicio' ? 'active' : ''}`} onClick={() => { setTab('inicio'); setShowForm(false); setEditandoAvisoId(null); }}>Inicio</button>
        <button className={`nav-btn ${tab === 'avisos' ? 'active' : ''}`} onClick={() => { setTab('avisos'); setShowForm(false); setEditandoAvisoId(null); }}><Bell />Noticias</button>
        <button className={`nav-btn ${tab === 'partidos' ? 'active' : ''}`} onClick={() => { setTab('partidos'); setShowForm(false); setEditandoAvisoId(null); }}><Calendar />Partidos</button>
        <button className={`nav-btn ${tab === 'liga' ? 'active' : ''}`} onClick={() => { setTab('liga'); setShowForm(false); setEditandoAvisoId(null); }}><Trophy />Liga</button>
        <button className={`nav-btn ${tab === 'plantilla' ? 'active' : ''}`} onClick={() => { setTab('plantilla'); setShowForm(false); setEditandoAvisoId(null); }}><Shield />Plantilla</button>
        <button className={`nav-btn ${tab === 'patrocinadores' ? 'active' : ''}`} onClick={() => { setTab('patrocinadores'); setShowForm(false); setEditandoAvisoId(null); }}><Handshake />Patrocinadores</button>
            <button className={`nav-btn ${tab === 'inscripciones' ? 'active' : ''}`} onClick={() => { setTab('inscripciones'); setShowForm(false); setEditandoAvisoId(null); }}><UserPlus />Inscripción de nuevos jugadores</button>
        <button className={`nav-btn ${tab === 'perfil' ? 'active' : ''}`} onClick={() => { setTab('perfil'); setShowForm(false); setEditandoAvisoId(null); }}><User />El club</button>

      </nav>

        <main
        className="container"
      >
          {!modoRegistroJugador ? (
            <form className="card auth-card" onSubmit={handleIniciarSesion}>
              <div className="section-title">
                <Lock size={19} /> Iniciar Sesión
              </div>
              <p className="auth-help">
                Tu espacio dentro del club empieza aquí. Accede con tus datos personales o crea tu perfil utilizando el PIN inicial 1234.
              </p>
              <input
                type="text"
                placeholder="Correo electrónico o nombre antiguo *"
                className="auth-input auth-input-lg"
                value={identificadorLoginInput}
                onChange={(e) => setIdentificadorLoginInput(e.target.value)}
              />
              <PasswordInput
                placeholder="Contraseña * / PIN de cuentas antiguas"
                className="auth-input auth-input-lg"
                value={pinLoginInput}
                onChange={(e) => setPinLoginInput(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary" style={{border:'2px solid #CAAA35'}}>Entrar</button>
              <button type="button" className="btn-rsvp auth-secondary-btn" onClick={handleRecuperarContrasena}>
                ¿Has olvidado tu contraseña?
              </button>
              {correoPendienteVerificacion && (
                <button type="button" className="btn-rsvp auth-secondary-btn" onClick={handleReenviarVerificacion}>
                  Reenviar correo de verificación
                </button>
              )}
              <button type="button" className="btn-rsvp auth-secondary-btn" onClick={() => setMostrarAccesoPublico(false)}>Volver a la portada</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => {
                  prepararFormularioRegistroNuevo();
                  setModoRegistroJugador(true);
                }}
              >
                <UserPlus size={14} /> Registrarse como Jugador
              </button>
            </form>
          ) : (
            <form className="card auth-card auth-card-register" onSubmit={handleGuardarConfiguracionObligatoria}>
              <div className="section-title">
                <UserPlus size={19} /> Registro de Jugador
              </div>

              <div className="field-group">
                <label className="field-label">Nombre y apellidos *</label>
                <input
                  className="field-input"
                  placeholder="Nombre y apellidos *"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Correo electrónico *</label>
                <input
                  type="email"
                  name="correo-registro"
                  className={`field-input ${formCorreoConfirm.trim() ? (formCorreo.trim().toLowerCase() === formCorreoConfirm.trim().toLowerCase() ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Correo electrónico *"
                  value={formCorreo}
                  onChange={(e) => setFormCorreo(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Confirmar correo electrónico *</label>
                <input
                  type="email"
                  name="confirmacion-correo-manual"
                  inputMode="email"
                  autoComplete="email"
                  className={`field-input ${formCorreoConfirm.trim() ? (formCorreo.trim().toLowerCase() === formCorreoConfirm.trim().toLowerCase() ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Escribe de nuevo tu correo electrónico *"
                  value={formCorreoConfirm}
                  onChange={(e) => setFormCorreoConfirm(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Fecha de nacimiento completa (día/mes/año) *</label>
                <SelectorNacimientoAltamira value={formFechaNacimiento} onChange={setFormFechaNacimiento} />
                <small className="info-card-sub">Indica el día, el mes y el año de nacimiento. Este dato es obligatorio.</small>
              </div>
              <div className="field-group">
                <label className="field-label">Teléfono de contacto (ficha del club) *</label>
                <input
                  type="tel"
                  className="field-input"
                  placeholder="Teléfono de contacto *"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Contraseña personal * (mínimo 8 caracteres, una mayúscula y una minúscula). Símbolos permitidos: @#€_&-+()/*"':;.!?=%\~</label>
                <PasswordInput
                  className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Contraseña personal *"
                  value={formPinNuevo}
                  onChange={(e) => setFormPinNuevo(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Confirmar contraseña *</label>
                <PasswordInput
                  className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Confirmar contraseña *"
                  value={formPinConfirm}
                  onChange={(e) => setFormPinConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{border:'2px solid #CAAA35'}}>Completar Registro y Entrar</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => setModoRegistroJugador(false)}
              >
                Inicio de sesión
              </button>
            </form>
          )}

          {selectorPerfilesGestion && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="selector-perfil-titulo"
              className="selector-perfil-overlay"
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 10000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                background: 'rgba(5, 12, 25, .78)',
                backdropFilter: 'blur(5px)'
              }}
            >
              <div
                className="card selector-perfil-dialog"
                style={{
                  width: '100%',
                  maxWidth: 420,
                  padding: 22,
                  border: '1px solid rgba(202,170,53,.65)',
                  boxShadow: '0 20px 60px rgba(0,0,0,.4)'
                }}
              >
                <div style={{ textAlign: 'center', marginBottom: 18 }}>
                  <div style={{ color: '#CAAA35', fontSize: 12, fontWeight: 800, letterSpacing: 1.4 }}>
                    C.D. RAFAEL ALTAMIRA PICANYA
                  </div>
                  <h2 id="selector-perfil-titulo" style={{ margin: '8px 0 6px', fontSize: 22 }}>
                    ¿Con qué perfil quieres entrar?
                  </h2>
                  <p style={{ margin: 0, opacity: .75, fontSize: 13 }}>
                    Selecciona tu perfil para continuar
                  </p>
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  {selectorPerfilesGestion.pendientes?.length > 0 && <p role="status">Perfiles pendientes de revisión: {selectorPerfilesGestion.pendientes.join(', ')}. Puedes acceder con los perfiles disponibles.</p>}
                  {selectorPerfilesGestion.disponibles.map((item, indice) => (
                    <button
                      key={item.id || item.nombre}
                      type="button"
                      className="btn-rsvp selector-perfil-option"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '36px minmax(0, 1fr)',
                        alignItems: 'center',
                        justifyContent: 'stretch',
                        gap: 14,
                        width: '100%',
                        minHeight: 66,
                        padding: '12px 14px',
                        textAlign: 'left',
                        border: '1px solid rgba(202,170,53,.45)',
                        borderRadius: 12,
                        background: 'rgba(30, 58, 95, .72)',
                        color: '#fff'
                      }}
                      onClick={() => {
                        setPerfilGestionPendiente(item);
                        setClaveGestionInput('');
                        setErrorGestionAuth('');
                      }}
                    >
                      <span style={{
                        display: 'grid',
                        placeItems: 'center',
                        flex: '0 0 36px',
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: '#CAAA35',
                        color: '#172033',
                        fontWeight: 900,
                        fontSize: 17
                      }}>{indice + 1}</span>
                      <span style={{ display: 'grid', gap: 4, textAlign: 'center', minWidth: 0 }}>
                        <strong style={{ fontSize: 15 }}>{item.nombre}</strong>
                        <span style={{ fontSize: 12, opacity: .82 }}>{item.rol}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-rsvp"
                  style={{ width: '100%', marginTop: 16 }}
                  onClick={async () => {
                    setSelectorPerfilesGestion(null);
                    await signOut(auth);
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {solicitudFechaNacimiento && (
            <div role="dialog" aria-modal="true" aria-labelledby="fecha-nacimiento-obligatoria-titulo" style={{position:'fixed',inset:0,zIndex:10020,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)',backdropFilter:'blur(5px)'}}>
              <form className="card" onSubmit={(e)=>{e.preventDefault();guardarFechaNacimientoPendiente();}} style={{width:'100%',maxWidth:440,padding:24,border:'2px solid #CAAA35',background:'#102a4b'}}>
                <div style={{color:'#f4d36a',fontWeight:900,letterSpacing:1,fontSize:12}}>C.D. RAFAEL ALTAMIRA PICANYA</div>
                <h2 id="fecha-nacimiento-obligatoria-titulo" style={{color:'#f4d36a',margin:'10px 0'}}>Fecha de nacimiento obligatoria</h2>
                <p style={{color:'#fff'}}>Para completar tu ficha del club, necesitamos tu fecha de nacimiento completa. El dato se guardará de forma privada.</p>
                <label htmlFor="fecha-nacimiento-existente" style={{display:'block',color:'#fff',fontWeight:700,marginBottom:8}}>Fecha de nacimiento (día/mes/año) *</label>
                <SelectorNacimientoAltamira id="fecha-nacimiento-existente" value={fechaNacimientoExistente} onChange={setFechaNacimientoExistente} />
                {errorFechaNacimiento && <p role="alert" style={{color:'#ffd0d0',fontWeight:700}}>{errorFechaNacimiento}</p>}
                <button type="submit" className="btn-primary" disabled={guardandoFechaNacimiento} style={{width:'100%',marginTop:16,border:'2px solid #CAAA35'}}>{guardandoFechaNacimiento ? 'Guardando…' : 'Guardar fecha y continuar'}</button>
              </form>
            </div>
          )}

          {selectorPerfilesJugador && (
            <div role="dialog" aria-modal="true" aria-labelledby="selector-jugador-titulo" style={{position:'fixed',inset:0,zIndex:10000,display:'flex',alignItems:'center',justifyContent:'center',padding:20,background:'rgba(5,12,25,.86)',backdropFilter:'blur(5px)'}}>
              <div className="card" style={{width:'100%',maxWidth:420,padding:22,border:'1px solid rgba(202,170,53,.7)'}}>
                <div style={{textAlign:'center',marginBottom:18}}>
                  <div style={{color:'#CAAA35',fontSize:12,fontWeight:800,letterSpacing:1.2}}>C.D. RAFAEL ALTAMIRA PICANYA</div>
                  <h2 id="selector-jugador-titulo" style={{margin:'8px 0 6px',fontSize:21}}>¿Qué jugador quieres abrir?</h2>
                  <p style={{margin:0,opacity:.8,fontSize:13}}>Esta cuenta tiene varias fichas asociadas. Elige una para continuar.</p>
                </div>
                <div style={{display:'grid',gap:10}}>
                  {selectorPerfilesJugador.disponibles.map((item,indice)=>(
                    <button key={item.id || indice} type="button" className="btn-rsvp selector-perfil-option" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,width:'100%',padding:14,textAlign:'left',border:'1px solid rgba(202,170,53,.45)',borderRadius:12,background:'rgba(30,58,95,.72)',color:'#fff'}} onClick={async()=>{
                      const elegido={...item,authUid:selectorPerfilesJugador.uid,correo:selectorPerfilesJugador.correo,pinUsuario:''};
                      setPerfil(elegido); guardarLocalSeguro('cdra_perfil',elegido); guardarLocalSeguro('cdra_sesion_activa','1');
                      localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa'); setIsAdmin(false); setSesionIniciada(true);
                      setForzarOnboarding(!perfilJugadorCompleto(elegido)); setSelectorPerfilesJugador(null);
                      setCorreoPendienteVerificacion(''); setPinLoginInput(''); irAAvisosAlEntrar();
                      await comprobarFechaNacimientoPendiente(elegido);
                    }}>
                      <span style={{display:'grid',gap:4}}><strong>{item.nombre || 'Jugador sin nombre'}</strong><span style={{fontSize:12,opacity:.8}}>{item.categoria || 'Categoría pendiente'}{item.dorsal ? ' · Dorsal '+item.dorsal : ''}</span></span>
                      <span style={{color:'#CAAA35',fontWeight:900}}>ENTRAR</span>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:16}} onClick={async()=>{setSelectorPerfilesJugador(null);await signOut(auth).catch(()=>{});}}>Cancelar</button>
              </div>
            </div>
          )}

          {perfilGestionPendiente && (
            <div role="dialog" aria-modal="true" aria-labelledby="gestion-auth-title" style={{position:'fixed',inset:0,zIndex:10010,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.86)'}}>
              <div className="card" style={{width:'100%',maxWidth:420,padding:22,border:'1px solid rgba(202,170,53,.7)'}}>
                <h2 id="gestion-auth-title" style={{marginTop:0}}>Acceso individual · {perfilGestionPendiente.nombre}</h2>
                <p style={{fontSize:13,opacity:.8}}>Introduce tu contraseña personal para acceder a este perfil.</p>
                <PasswordInput value={claveGestionInput} onChange={e=>setClaveGestionInput(e.target.value)} autoComplete="current-password" placeholder="Contraseña individual" style={{width:'100%',padding:12,marginBottom:10}} />
                {errorGestionAuth && <p role="alert" style={{color:'#d9534f',fontSize:13}}>{errorGestionAuth}</p>}
                <button type="button" className="btn-primary" style={{width:'100%',border:'2px solid #CAAA35'}} onClick={async()=>{
                  try {
                    setErrorGestionAuth('');
                    const ids = {'jose lazaro lopez':'directiva','dani lazaro':'dani','sergio lazaro':'sergio'};
                    const norm = String(perfilGestionPendiente.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
                    const profileId = ids[norm];
                    const firebaseToken = await auth.currentUser?.getIdToken();
                    const response = await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(firebaseToken||'')},body:JSON.stringify({action:'login',profileId,password:claveGestionInput})});
                    const data = await response.json();
                    if(!response.ok) throw new Error(data.error||'No se pudo validar la contraseña.');
                    const perfilGestion = {...perfilGestionPendiente,authUid:selectorPerfilesGestion?.uid||auth.currentUser?.uid,correo:'texterdgc@gmail.com',pinUsuario:'',esReservaDirectiva:true,gestionProfileId:profileId};
                    setPerfil(perfilGestion); if(['directiva','dani','sergio'].includes(profileId)) setPerfilSubtab('panel-directiva'); else setPerfilSubtab('mi-perfil'); guardarLocalSeguro('cdra_perfil',perfilGestion); guardarLocalSeguro('cdra_sesion_activa',data.mustChangePassword?'0':'1');
                    if(['directiva','dani','sergio'].includes(profileId)) guardarLocalSeguro('cdra_admin_activa','1'); else localStorage.removeItem('cdra_admin_activa'); sessionStorage.removeItem('cdra_admin_activa');
                    setIsAdmin(['directiva','dani','sergio'].includes(profileId)); setSesionIniciada(!data.mustChangePassword); setForzarOnboarding(false);
                    setCorreoPendienteVerificacion(''); setPinLoginInput(''); setSelectorPerfilesGestion(null); setPerfilGestionPendiente(null); setClaveGestionInput('');
                    setForzarCambioClaveGestion(Boolean(data.mustChangePassword));
                    if(!data.mustChangePassword) irAAvisosAlEntrar();
                  } catch(err) { setErrorGestionAuth('Error de acceso.'); }
                }}>Entrar</button>
                {String(perfilGestionPendiente.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('jose') && (
                  <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:10}} onClick={async()=>{
                    try {
                      setErrorGestionAuth('');
                      const token=await auth.currentUser?.getIdToken();
                      const response=await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token||''}`},body:JSON.stringify({action:'bootstrap',profileId:'directiva'})});
                      const data=await response.json();
                      if(!response.ok) throw new Error(data.error||'No se pudo generar la configuración inicial.');
                      setCredencialesInicialesGestion(data.credentials);
                    } catch(err) { setErrorGestionAuth('No se pudo configurar.'); }
                  }}>Generar las tres contraseñas iniciales</button>
                )}
                <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:10}} onClick={()=>{setPerfilGestionPendiente(null);setClaveGestionInput('');setErrorGestionAuth('');}}>Volver al selector</button>
              </div>
            </div>
          )}

          {credencialesInicialesGestion && (
            <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10020,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)'}}>
              <div className="card" style={{width:'100%',maxWidth:460,padding:22}}>
                <h2 style={{marginTop:0}}>Contraseñas iniciales</h2>
                <p>Guarda esta información ahora. Por seguridad, las contraseñas solo se muestran una vez. Comunica cada una únicamente a su titular.</p>
                {Object.entries({directiva:'José · Directiva',dani:'Dani · Entrenador',sergio:'Sergio · Entrenador'}).map(([id,label])=><div key={id} style={{padding:'10px 0',borderBottom:'1px solid rgba(128,128,128,.25)'}}><strong>{label}</strong><div style={{fontFamily:'monospace',wordBreak:'break-all'}}>{credencialesInicialesGestion[id]}</div></div>)}
                <button type="button" className="btn-primary" style={{width:'100%',marginTop:16}} onClick={()=>{setCredencialesInicialesGestion(null);setErrorGestionAuth('');}}>Ya las he guardado</button>
              </div>
            </div>
          )}

          {(forzarCambioClaveGestion || mostrarCambioClaveGestion) && (
            <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10030,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)'}}>
              <form className="card" style={{width:'100%',maxWidth:420,padding:22}} onSubmit={async(e)=>{
                e.preventDefault();
                if(claveNuevaGestion.length<8){setErrorGestionAuth('La nueva contraseña debe tener al menos 8 caracteres.');return;}
                if(claveNuevaGestion!==claveConfirmGestion){setErrorGestionAuth('Las contraseñas nuevas no coinciden.');return;}
                try {
                  const firebaseToken=await auth.currentUser?.getIdToken();
                  const response=await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(firebaseToken||'')},body:JSON.stringify({action:'change',currentPassword:claveActualGestion,newPassword:claveNuevaGestion})});
                  const data=await response.json();
                  if(!response.ok) throw new Error(data.error||'No se pudo cambiar la contraseña.');
                  setForzarCambioClaveGestion(false);setMostrarCambioClaveGestion(false);if(forzarCambioClaveGestion){const autorizado=['directiva','dani','sergio'].includes(perfil?.gestionProfileId);setIsAdmin(autorizado);if(autorizado)guardarLocalSeguro('cdra_admin_activa','1');guardarLocalSeguro('cdra_sesion_activa','1');setSesionIniciada(true);irAAvisosAlEntrar();}setClaveActualGestion('');setClaveNuevaGestion('');setClaveConfirmGestion('');setErrorGestionAuth('');
                } catch(err){setErrorGestionAuth('No se pudo cambiar la contraseña.');}
              }}>
                <h2 style={{marginTop:0}}>{forzarCambioClaveGestion?'Crea tu contraseña personal':'Cambiar contraseña individual'}</h2>
                <p>{forzarCambioClaveGestion?'Por seguridad, debes cambiar la contraseña temporal antes de continuar.':'Introduce tu contraseña actual y elige una nueva.'} Mínimo 8 caracteres.</p>
                <PasswordInput required autoComplete="current-password" placeholder="Contraseña temporal actual" value={claveActualGestion} onChange={e=>setClaveActualGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
                <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Nueva contraseña" value={claveNuevaGestion} onChange={e=>setClaveNuevaGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
                <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Repite la nueva contraseña" value={claveConfirmGestion} onChange={e=>setClaveConfirmGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
                {errorGestionAuth && <p role="alert" style={{color:'#d9534f'}}>{errorGestionAuth}</p>}
                <button type="submit" className="btn-primary" style={{width:'100%'}}>Guardar contraseña y continuar</button>
              </form>
            </div>
          )}

        {alertaSistema && (() => {
          const esError = alertaSistema.tipo === 'error';
          const esExito = alertaSistema.tipo === 'success';
          const IconoAlerta = esError ? AlertCircle : esExito ? CheckCircle2 : Info;
          const tituloAlerta = esError ? 'Ha ocurrido un problema' : esExito ? 'Operación completada' : 'Información';
          return (
            <div
              role={esError ? 'alertdialog' : 'dialog'}
              aria-modal="true"
              aria-labelledby="alerta-sistema-login-titulo"
              style={{
                position: 'fixed', inset: 0, zIndex: 11000, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                padding: 'max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom))',
                overflowY: 'auto', overscrollBehavior: 'contain',
                background: 'rgba(5,12,25,.84)', backdropFilter: 'blur(5px)'
              }}
            >
              <div
                className="alerta-sistema-card"
                style={{
                  width: '100%', maxWidth: 430, maxHeight: 'calc(100dvh - 24px)',
                  overflowY: 'auto', overscrollBehavior: 'contain',
                  padding: 22, boxSizing: 'border-box', margin: 'auto',
                  background: 'linear-gradient(145deg,#123252,#0b1c31)',
                  color: '#fff', border: '1px solid rgba(202,170,53,.72)',
                  borderLeft: '5px solid #CAAA35',
                  borderRadius: 18, boxShadow: '0 22px 65px rgba(0,0,0,.48)'
                }}
              >
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
                  <div style={{
                    width:42,height:42,flex:'0 0 42px',borderRadius:14,
                    display:'flex',alignItems:'center',justifyContent:'center',
                    color:'#CAAA35',background:'rgba(202,170,53,.14)',
                    border:'1px solid rgba(202,170,53,.35)'
                  }}>
                    <IconoAlerta size={23} />
                  </div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:11,letterSpacing:1.15,textTransform:'uppercase',color:'#CAAA35',fontWeight:800}}>
                      C.D. RAFAEL ALTAMIRA PICANYA
                    </div>
                    <h2 id="alerta-sistema-login-titulo" className="alerta-sistema-titulo" style={{margin:'4px 0 0',fontSize:20,lineHeight:1.2,color:'#fff'}}>
                      {tituloAlerta}
                    </h2>
                  </div>
                </div>
                <p className="alerta-sistema-mensaje" style={{
                  margin:'0 0 20px',fontSize:14,lineHeight:1.6,color:'rgba(255,255,255,.9)',
                  whiteSpace:'pre-wrap',overflowWrap:'anywhere'
                }}>
                  {alertaSistema.mensaje}
                </p>
                <button
                  type="button"
                  className="alerta-sistema-aceptar"
                  autoFocus
                  onClick={() => setAlertaSistema(null)}
                  style={{
                    width:'100%',minHeight:44,justifyContent:'center',
                    border:'1px solid rgba(202,170,53,.75)',
                    background:'#CAAA35',color:'#10243b',fontWeight:800,
                    borderRadius:12
                  }}
                >
                  Aceptar
                </button>
              </div>
            </div>
          );
        })()}
        </main>
      </div>
    );
  }

  if (sesionIniciada && (forzarOnboarding || (!sinDorsalUsuarioActual && !perfilJugadorCompleto(perfil)))) {
    const editandoEspecial = esRolSinDorsal(formRol);
    return (
      <div>
        <header className="header header-altamira-unificada"><style>{`
.header-altamira-unificada .header-branding h1 { color: #f4d36a; }
@media screen {
html body #root .resultados-filtro-equipos button.category-pill.active,
html body #root .category-bar.section-switcher button.category-pill.active,
html body #root .subtab.active {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-victoria {color:#86efac!important;-webkit-text-fill-color:#86efac!important;}
html body #root .partido-card .resultado-estado-empate {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-derrota {color:#fca5a5!important;-webkit-text-fill-color:#fca5a5!important;}
html body #root .partido-card .partido-equipo.partido-equipo-club {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .category-pill .signo-mujer {color:#f9a8d4!important;-webkit-text-fill-color:#f9a8d4!important;}
html body #root .category-pill .signo-hombre {color:#93c5fd!important;-webkit-text-fill-color:#93c5fd!important;}
}

@media screen {
.header-altamira-unificada, .bottom-nav, main.container { font-family: inherit; }
main.container .section-header { margin-block: 14px 10px; }
main.container .section-header .section-title { color:#f4d36a; font-weight:800; line-height:1.35; overflow-wrap:anywhere; }
main.container .category-bar.section-switcher { gap:6px; align-items:stretch; }
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn { font-family:inherit; line-height:1.25; border-radius:12px; }
main.container .category-bar.section-switcher .category-pill:focus-visible, main.container .subtab:focus-visible, .bottom-nav .nav-btn:focus-visible, .header-altamira-unificada button:focus-visible { outline:2px solid #f4d36a; outline-offset:2px; }
main.container .category-bar.section-switcher .category-pill.active { border-color:#caaa35; }
main.container .partido-card .partido-fecha { line-height:1.4; overflow-wrap:anywhere; }
main.container .info-card-sub[role="status"], main.container .info-card-sub[role="alert"] { line-height:1.5; overflow-wrap:anywhere; }
@media (max-width:600px) {
main.container .category-bar.section-switcher { flex-wrap:wrap; }
main.container .category-bar.section-switcher .category-pill { min-height:44px; min-width:0; }
main.container .section-header .section-title { font-size:clamp(16px,4.5vw,20px); }
main.container .partido-card .partido-equipo { min-width:0; overflow-wrap:anywhere; }
}
@media (prefers-reduced-motion:no-preference) {
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn, .header-altamira-unificada button { transition:background-color .16s ease,color .16s ease,border-color .16s ease; }
}
}

.partido-card .partido-equipo-club, .partido-card .partido-descanso-nombre { color: #f4d36a !important; -webkit-text-fill-color: #f4d36a !important; }
.header-altamira-unificada .header-subtitle { color: #fff; }
.header-altamira-unificada .header-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bottom-nav .nav-btn.active { color: #f4d36a !important; border-color: #caaa35 !important; box-shadow: inset 0 -2px 0 #caaa35; }
@media (max-width: 600px) {
.header-altamira-unificada .header-content { min-width: 0; }
.header-altamira-unificada .header-branding h1 { overflow-wrap: anywhere; }
.header-altamira-unificada .header-actions button { min-height: 40px; max-width: 100%; }
.bottom-nav .nav-btn { min-height: 44px; }
}
`}</style>
          {escudoCargado ? (
            <img
              src="/escudo.png"
              alt={`Escudo ${NOMBRE_CLUB_APP}`}
              className="escudo-img"
              onError={() => setEscudoCargado(false)}
            />
          ) : (
            <div className="badge-escudo">CDRA</div>
          )}
          <div className="header-content">
            <div className="header-branding"><h1>{NOMBRE_CLUB_APP}</h1><p className="header-subtitle">PICANYA · FÚTBOL SALA</p></div>
            <div className="header-actions">
              <button type="button" className="admin-btn" onClick={handleCerrarSesion}>
                <LogOut size={14} /> Salir
              </button>
            </div>
            <p className="header-usuario">
              {editandoEspecial ? `Perfil de ${formRol}` : 'Configuración del jugador'}
            </p>
          </div>
        </header>

        <main className="container" style={{ touchAction: "pan-y" }}>
          <form className="card onboarding-form" onSubmit={handleGuardarConfiguracionObligatoria}>
            <div className="section-title">
              <KeyRound size={19} /> {editandoEspecial ? `Editar Perfil (${formRol})` : 'Completa tu Perfil de Jugador'}
            </div>

            <div className="avatar-upload-box">
              <AvatarCircular
                src={formFoto}
                alt="Vista previa"
                letra={formNombre?.[0] || 'U'}
                tamano={72}
              />
              {!editandoEspecial && (
                <div className="avatar-dorsal-preview">
                  Dorsal: #{formDorsal || '-'}
                </div>
              )}
              <label className="btn-primary file-upload-label">
                <Camera size={15} /> Subir foto (opcional)
                <input
                  type="file"
                  accept="image/*"
                  className="file-input-hidden"
                  onChange={(e) => procesarFotoCircular(e.target.files[0], (dataUrl) => setFormFoto(dataUrl))}
                />
              </label>
            </div>

            <div className="field-group">
              <label className="field-label">Nombre o seudónimo *</label>
              <input
                className="field-input"
                placeholder="Nombre o seudónimo *"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Correo electrónico *</label>
              <input
                type="email"
                className="field-input"
                placeholder="Tu correo electrónico *"
                value={formCorreo}
                onChange={(e) => setFormCorreo(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {!editandoEspecial && (
              <>
                <div className="field-group">
                  <label className="field-label">Número de dorsal *</label>
                  <input
                    className="field-input"
                    placeholder="Ej. 10 *"
                    value={formDorsal}
                    onChange={(e) => setFormDorsal(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Edad *</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    className="field-input"
                    placeholder="Ej. 16 *"
                    value={formEdad}
                    onChange={(e) => setFormEdad(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Teléfono de contacto (ficha del club) *</label>
                  <input
                    type="tel"
                    className="field-input"
                    placeholder="Ej. 600123456 *"
                    value={formTelefono}
                    onChange={(e) => setFormTelefono(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Equipo / Categoría *</label>
                  <SelectorCategoriaYGenero
                    valorActual={formCategoria}
                    onChangeValor={(val) => setFormCategoria(val)}
                  />
                </div>
              </>
            )}

            <div className="field-group password-change-panel">
              <div className="password-change-heading">CAMBIAR CONTRASEÑA</div>
              <p className="password-change-instruction">
                No toques estos campos si no quieres cambiar tu contraseña. Déjalos vacíos y se conservará la actual.
              </p>
              <label className="field-label" htmlFor="nueva-contrasena-perfil">Nueva contraseña (opcional)</label>
              <PasswordInput
                id="nueva-contrasena-perfil"
                className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                placeholder="Escribe aquí solo si quieres cambiarla"
                value={formPinNuevo}
                onChange={(e) => setFormPinNuevo(e.target.value)}
                autoComplete="new-password"
              />
              <div className="password-change-rules" style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, lineHeight: 1.55, marginTop: 8, padding: '9px 11px', background: 'rgba(255,255,255,0.07)', borderLeft: '3px solid #CAAA35', borderRadius: 6 }}>
                Mínimo 8 caracteres, con al menos una mayúscula y una minúscula. Símbolos permitidos: @#€_&-+()/*"':;.!?=%\\~
              </div>
              <label className="field-label" htmlFor="confirmar-nueva-contrasena-perfil">Confirmar nueva contraseña</label>
              <PasswordInput
                id="confirmar-nueva-contrasena-perfil"
                className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                placeholder="Repite la nueva contraseña"
                value={formPinConfirm}
                onChange={(e) => setFormPinConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn-primary" style={{border:'2px solid #CAAA35'}}>Guardar y Entrar a la App</button>
          </form>
        </main>
      </div>
    );
  }

  const dorsalCabecera = String(perfil?.dorsal || '').trim();
  const mostrarDorsalCabecera = !sinDorsalUsuarioActual && dorsalCabecera !== '' && dorsalCabecera !== '0';
  const etiquetaUsuarioCabecera = formatearEtiquetaUsuarioCabecera(
    perfil,
    mostrarDorsalCabecera,
    dorsalCabecera
  );
  const inicialesPerfilCabecera = String(perfil?.nombre || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((parte) => parte.charAt(0).toUpperCase()).join('') || 'P';

  return (
    <div
      style={{ touchAction: 'pan-y' }}
    >
      {partidoSeleccionadoDetalle && (
        <React.Suspense fallback={<p role="status" className="info-card-sub">Cargando acta del partido…</p>}>
          <PantallaDetallePartidoSeleccionado
            partido={partidoSeleccionadoDetalle}
            partidosCategoria={
              Array.isArray(partidosLista)
                ? partidosLista.filter(
                    (p) =>
                      p &&
                      normalizarCategoria(p.categoria || '') === normalizarCategoria(categoriaActiva || '')
                  )
                : []
            }
            escudoCargado={escudoCargado}
            categoriaActiva={categoriaActiva}
            clasificacionCategoria={clasificacionesPorCategoria[normalizarCategoria(partidoSeleccionadoDetalle?.categoria || categoriaActiva)] || []}
            onCerrar={() => setPartidoSeleccionadoDetalle(null)}
            NOMBRE_CLUB_APP={NOMBRE_CLUB_APP}
            construirUrlGoogleMapsPartido={construirUrlGoogleMapsPartido}
            obtenerUbicacionConocidaFfcv={obtenerUbicacionConocidaFfcv}
            esMarcadorValidoPartido={esMarcadorValidoPartido}
            obtenerActaRespaldoPorCategoria={obtenerActaRespaldoPorCategoria}
            normalizarActaEquipo={normalizarActaEquipo}
            formatearFechaCortaSeleccionada={formatearFechaCortaSeleccionada}
            extraerJornadaSeleccionada={extraerJornadaSeleccionada}
            extraerPabellonSeleccionado={extraerPabellonSeleccionado}
            EscudoEquipoDetalle={EscudoEquipoDetalle}
            FilaJugadorAlineacion={FilaJugadorAlineacion}
            TablaClasificacionFFCV={TablaClasificacionFFCV}
          />
        </React.Suspense>
      )}

      <header className="header header-altamira-unificada"><style>{`
.header-altamira-unificada .header-branding h1 { color: #f4d36a; }
@media screen {
html body #root .resultados-filtro-equipos button.category-pill.active,
html body #root .category-bar.section-switcher button.category-pill.active,
html body #root .subtab.active {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-victoria {color:#86efac!important;-webkit-text-fill-color:#86efac!important;}
html body #root .partido-card .resultado-estado-empate {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .partido-card .resultado-estado-derrota {color:#fca5a5!important;-webkit-text-fill-color:#fca5a5!important;}
html body #root .partido-card .partido-equipo.partido-equipo-club {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .category-pill .signo-mujer {color:#f9a8d4!important;-webkit-text-fill-color:#f9a8d4!important;}
html body #root .category-pill .signo-hombre {color:#93c5fd!important;-webkit-text-fill-color:#93c5fd!important;}
}

@media screen {
.header-altamira-unificada, .bottom-nav, main.container { font-family: inherit; }
main.container .section-header { margin-block: 14px 10px; }
main.container .section-header .section-title { color:#f4d36a; font-weight:800; line-height:1.35; overflow-wrap:anywhere; }
main.container .category-bar.section-switcher { gap:6px; align-items:stretch; }
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn { font-family:inherit; line-height:1.25; border-radius:12px; }
main.container .category-bar.section-switcher .category-pill:focus-visible, main.container .subtab:focus-visible, .bottom-nav .nav-btn:focus-visible, .header-altamira-unificada button:focus-visible { outline:2px solid #f4d36a; outline-offset:2px; }
main.container .category-bar.section-switcher .category-pill.active { border-color:#caaa35; }
main.container .partido-card .partido-fecha { line-height:1.4; overflow-wrap:anywhere; }
main.container .info-card-sub[role="status"], main.container .info-card-sub[role="alert"] { line-height:1.5; overflow-wrap:anywhere; }
@media (max-width:600px) {
main.container .category-bar.section-switcher { flex-wrap:wrap; }
main.container .category-bar.section-switcher .category-pill { min-height:44px; min-width:0; }
main.container .section-header .section-title { font-size:clamp(16px,4.5vw,20px); }
main.container .partido-card .partido-equipo { min-width:0; overflow-wrap:anywhere; }
}
@media (prefers-reduced-motion:no-preference) {
main.container .category-bar.section-switcher .category-pill, main.container .subtab, .bottom-nav .nav-btn, .header-altamira-unificada button { transition:background-color .16s ease,color .16s ease,border-color .16s ease; }
}
}

.partido-card .partido-equipo-club, .partido-card .partido-descanso-nombre { color: #f4d36a !important; -webkit-text-fill-color: #f4d36a !important; }
.header-altamira-unificada .header-subtitle { color: #fff; }
.header-altamira-unificada .header-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.bottom-nav .nav-btn.active { color: #f4d36a !important; border-color: #caaa35 !important; box-shadow: inset 0 -2px 0 #caaa35; }
@media (max-width: 600px) {
.header-altamira-unificada .header-content { min-width: 0; }
.header-altamira-unificada .header-branding h1 { overflow-wrap: anywhere; }
.header-altamira-unificada .header-actions button { min-height: 40px; max-width: 100%; }
.bottom-nav .nav-btn { min-height: 44px; }
}
`}</style>
        {escudoCargado ? (
          <img
            src="/escudo.png"
            alt={`Escudo ${NOMBRE_CLUB_APP}`}
            className="escudo-img"
            onError={() => setEscudoCargado(false)}
          />
        ) : (
          <div className="badge-escudo">CDRA</div>
        )}

        <div className="header-content">
          <div className="header-branding"><h1>{NOMBRE_CLUB_APP}</h1><p className="header-subtitle">PICANYA · FÚTBOL SALA</p></div>

          {sesionIniciada && <div className="header-actions">
            <button
              type="button"
              className="admin-btn"
              title="Sincronizar datos desde Firebase"
              onClick={() => cargarDatosUnaVez(true, true)}
              disabled={refrescandoDatos}
            >
              <RefreshCw size={14} /> {refrescandoDatos ? 'Actualizando…' : 'Actualizar'}
            </button>
            <button
              type="button"
              className="header-logout-btn"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              onClick={handleCerrarSesion}
            >
              <LogOut size={17} strokeWidth={2.8} />
            </button>
            <button
              type="button"
              className="admin-btn header-profile-initials"
              title="Abrir mi perfil"
              aria-label={`Abrir mi perfil: ${perfil?.nombre || 'usuario'}`}
              onClick={() => {
                setTab('perfil');
                setShowForm(false);
                setEditandoAvisoId(null);
              }}
            >
              {inicialesPerfilCabecera}
            </button>
          </div>}
          {sesionIniciada && <p className="header-usuario">{etiquetaUsuarioCabecera}</p>}
        </div>
      </header>

      <nav className="bottom-nav" aria-label="Navegación principal">
        {!sesionIniciada ? (
          <>
            <button className={`nav-btn ${tab === 'inicio' ? 'active' : ''}`} onClick={() => setTab('inicio')}>Inicio</button>
            <button className={`nav-btn ${tab === 'patrocinadores' ? 'active' : ''}`} onClick={() => setTab('patrocinadores')}><Handshake />Colaboradores</button>
            <button className={`nav-btn ${tab === 'inscripciones' ? 'active' : ''}`} onClick={() => setTab('inscripciones')}><UserPlus />Inscripción de nuevos jugadores</button>
            <button className="nav-btn" onClick={() => { setTab('inicio'); setModoRegistroJugador(false); setMostrarAccesoPublico(true); }}>Acceso del Club</button>
          </>
        ) : (
          <>
            <button className={`nav-btn ${tab === 'inicio' ? 'active' : ''}`} onClick={() => { setTab('inicio'); setShowForm(false); setEditandoAvisoId(null); }}>Inicio</button>
            <button className={`nav-btn ${tab === 'avisos' ? 'active' : ''}`} onClick={() => { setTab('avisos'); setShowForm(false); setEditandoAvisoId(null); }}><Bell />Noticias</button>
            <button className={`nav-btn ${tab === 'partidos' ? 'active' : ''}`} onClick={() => { setTab('partidos'); setShowForm(false); setEditandoAvisoId(null); }}><Calendar />Partidos</button>
            <button className={`nav-btn ${tab === 'liga' ? 'active' : ''}`} onClick={() => { setTab('liga'); setShowForm(false); setEditandoAvisoId(null); }}><Trophy />Liga</button>
            <button className={`nav-btn ${tab === 'plantilla' ? 'active' : ''}`} onClick={() => { setTab('plantilla'); setShowForm(false); setEditandoAvisoId(null); }}><Shield />Plantilla</button>
            <button className={`nav-btn ${tab === 'premios' ? 'active' : ''}`} onClick={() => { setTab('premios'); setShowForm(false); setEditandoAvisoId(null); }}><Award />Premios</button>
            <button className={`nav-btn ${tab === 'patrocinadores' ? 'active' : ''}`} onClick={() => { setTab('patrocinadores'); setShowForm(false); setEditandoAvisoId(null); }}><Handshake />Patrocinadores</button>
            <button className={`nav-btn ${tab === 'perfil' ? 'active' : ''}`} onClick={() => { setTab('perfil'); setShowForm(false); setEditandoAvisoId(null); }}><User />El club</button>
          </>
        )}
      </nav>

      <main className="container altamira-tema-corporativo">
        <style>{`
          @media screen {
            html body #root main.altamira-tema-corporativo :is(.card,.medallas-ranking-fila,.premios-retirados-fila,.premios-ficha-jugador,.premios-estado-sincronizacion,.premios-historial-fila):not(:is(.premios-diploma-modelo1,.premios-diploma-modelo1 *,.premios-diploma-hoja,.premios-diploma-hoja *,.alert-banner,.alert-banner *,.alerta-sistema-card,.alerta-sistema-card *,[role="dialog"],[role="dialog"] *,.auth-card,.auth-card *)) {
              background:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important;
              border:1px solid #caaa35 !important;
              color:#fff !important; -webkit-text-fill-color:#fff !important;
            }
            html body #root main.altamira-tema-corporativo :is(.card,.medallas-ranking-fila,.premios-retirados-fila,.premios-ficha-jugador,.premios-estado-sincronizacion,.premios-historial-fila) :is(p,small,label,li,dt,dd,span,strong,h2,h3,h4,td,th):not(:is(.premios-diploma-modelo1,.premios-diploma-modelo1 *,.premios-diploma-hoja,.premios-diploma-hoja *,button *,a *,input,select,textarea,.tag,.tag *,[class*="badge"],[class*="badge"] *,[class*="etiqueta"],[class*="etiqueta"] *,[class*="status"],[class*="status"] *,[role="dialog"] *, .alert-banner *, .alerta-sistema-card *)) {
              color:#fff !important; -webkit-text-fill-color:#fff !important;
            }
            html body #root main.altamira-tema-corporativo :is(.card,.medallas-ranking-fila,.premios-retirados-fila,.premios-ficha-jugador,.premios-historial-fila) :is(.player-name,.mi-perfil-nombre,.info-card-title,.plantilla-category-name,.partido-descanso-nombre,.aviso-club-titulo,.premios-ficha-dorado,.premios-historial-nombre,.premios-resumen-nombre,.premios-retirados-nombre,.medallas-galeria-titulo,.medallas-galeria-jugador,.premios-texto-dorado,.gestion-solicitud-titulo):not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *,[role="dialog"] *)) {
              color:#caaa35 !important; -webkit-text-fill-color:#caaa35 !important;
            }
          }
        
 @media screen {
 html body #root main.altamira-tema-corporativo .card.training-location-card .training-session :is(.training-session-time,.training-session-category), html body #root main.altamira-tema-corporativo .card.training-location-card .training-day-title {color:#102b55 !important;-webkit-text-fill-color:#102b55 !important;opacity:1 !important;}
 html body #root main.altamira-tema-corporativo .card.training-location-card .training-location-title {color:#caaa35 !important;-webkit-text-fill-color:#caaa35 !important;}
 html body #root main.altamira-tema-corporativo .card .tag.urgent {background:#a51d20 !important;color:#fff !important;-webkit-text-fill-color:#fff !important;opacity:1 !important;}
 }

@media screen {
html body #root main.altamira-tema-corporativo .card.contraste-agenda-avisos :is(input,textarea,.btn-rsvp,.tag):not(.urgent) {background:#f1f5fb !important;color:#102b55 !important;-webkit-text-fill-color:#102b55 !important;opacity:1 !important;}
html body #root main.altamira-tema-corporativo .card.contraste-agenda-avisos :is(input,textarea)::placeholder {color:#475569 !important;-webkit-text-fill-color:#475569 !important;opacity:1;}
html body #root main.altamira-tema-corporativo .card.contraste-agenda-avisos :is(input,textarea) {border:1px solid #caaa35 !important;border-radius:9px;padding:10px;min-width:0;box-sizing:border-box;color-scheme:light;}
html body #root main.altamira-tema-corporativo .card.contraste-agenda-avisos .btn-rsvp.active {background:#153452 !important;color:#f4d36a !important;-webkit-text-fill-color:#f4d36a !important;border-color:#caaa35 !important;}
html body #root main.altamira-tema-corporativo .card.contraste-agenda-avisos .btn-rsvp:disabled {opacity:.75 !important;}
/* Contraste de controles claros: no heredar el relleno blanco de la tarjeta.
   Solo pantalla; se excluyen diploma, alertas y diálogos. */
html body #root main.altamira-tema-corporativo .card :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]),textarea,select):not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *,.premios-diploma-print *,[role="dialog"] *,.club-select *)) {
  color:#102544 !important; -webkit-text-fill-color:#102544 !important; color-scheme:light;
}
html body #root main.altamira-tema-corporativo .card :is(input,textarea):not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *,.premios-diploma-print *,[role="dialog"] *))::placeholder {
  color:#475569 !important; -webkit-text-fill-color:#475569 !important; opacity:1;
}
html body #root main.altamira-tema-corporativo .card :is(.tag,.badge,.chip,.status-badge):not(:is(.urgent,.urgent *, .premios-diploma-modelo1 *,.premios-diploma-hoja *,.premios-diploma-print *,[role="dialog"] *,.alert-banner *,.alerta-sistema-card *)) {
  -webkit-text-fill-color:currentColor !important;
}
html body #root main.altamira-tema-corporativo .card :is(.tag,.badge,.chip,.status-badge):not(:is(.urgent,.premios-diploma-modelo1 *,.premios-diploma-hoja *,.premios-diploma-print *,[role="dialog"] *,.alert-banner *,.alerta-sistema-card *)) * {
  color:inherit !important; -webkit-text-fill-color:currentColor !important;
}
html body #root main.altamira-tema-corporativo .card button.btn-rsvp:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *,.premios-diploma-print *,[role="dialog"] *,.alert-banner *,.alerta-sistema-card *)) {
  -webkit-text-fill-color:currentColor !important;
}
html body #root main.altamira-tema-corporativo .card button.btn-rsvp:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *,.premios-diploma-print *,[role="dialog"] *,.alert-banner *,.alerta-sistema-card *)) :is(span,strong,small) {
  color:inherit !important; -webkit-text-fill-color:currentColor !important;
}
html body #root main.altamira-tema-corporativo .card .club-select-trigger {
  gap:5px !important; padding-inline:8px !important; overflow-wrap:normal; word-break:normal;
}
html body #root main.altamira-tema-corporativo .card .club-select-trigger span {overflow-wrap:normal;word-break:normal;}

}

@media screen {
@media (max-width: 600px) {
  html body #root main.altamira-tema-corporativo :is(.directiva-area-form,.directiva-tareas-form) {
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
    overflow-wrap: anywhere;
  }
  html body #root main.altamira-tema-corporativo :is(.directiva-area-form,.directiva-tareas-form) :is(input:not([type="checkbox"]):not([type="radio"]),select,textarea) {
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
    font-size: 16px;
  }
}
html body #root main.altamira-tema-corporativo .card :is(.patrocinadores-plaza,.directiva-area-form,.directiva-tareas-form,.directiva-area-management > .form-box) {
  background:#153452 !important; color:#fff !important; -webkit-text-fill-color:#fff !important;
}
html body #root main.altamira-tema-corporativo .card :is(.directiva-area-form,.directiva-tareas-form,.directiva-area-management > .form-box) :is(input:not([type="checkbox"]):not([type="radio"]),textarea):not(.club-select *) {
  background:#fff !important; color:#102544 !important; -webkit-text-fill-color:#102544 !important;
}
}

@media screen {
html body #root .altamira-password-field > button.altamira-password-eye {position:absolute!important;top:50%!important;bottom:auto!important;right:7px!important;left:auto!important;transform:translateY(-50%)!important;margin:0!important;padding:0!important;width:36px!important;height:36px!important;min-height:0!important;min-width:0!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;}
html body #root .altamira-password-field > button.altamira-password-eye svg {display:block!important;margin:0!important;flex:none!important;}
}

@media screen {
html body #root .signo-hombre, html body #root .club-select .signo-hombre, html body #root .btn-genero .signo-hombre {color:#8fd3ff!important;-webkit-text-fill-color:#8fd3ff!important;}
html body #root .signo-mujer, html body #root .club-select .signo-mujer, html body #root .btn-genero .signo-mujer {color:#f3a6c8!important;-webkit-text-fill-color:#f3a6c8!important;}
html body #root main.altamira-tema-corporativo h3.aviso-heading {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
html body #root .club-select .club-select-menu,
html body #root [role="dialog"] > .card:not(.premios-diploma-modelo1):not(.premios-diploma-hoja),
html body #root .selector-perfil-dialog,
html body #root .alerta-sistema-card,
html body #root .alert-banner.is-normal {
 background:linear-gradient(145deg,#173b65,#091b36)!important;
 border:2px solid #CAAA35!important;border-radius:16px!important;color:#fff!important;
}
html body #root .club-select .club-select-trigger,
html body #root .club-select .club-select-option,
html body #root .selector-perfil-dialog .selector-perfil-option {
 background:#102b4e!important;border:1px solid #CAAA35!important;border-radius:9px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;
}
html body #root .club-select .club-select-option.is-selected {
 background:#CAAA35!important;color:#102b4e!important;-webkit-text-fill-color:#102b4e!important;
}
html body #root .club-select .club-select-trigger span {color:#fff!important;-webkit-text-fill-color:#fff!important;}
html body #root .club-select .club-select-option.is-selected span {color:#102b4e!important;-webkit-text-fill-color:#102b4e!important;}
html body #root .alert-banner.is-normal :is(.alert-banner-title,.alert-banner-body,.alert-banner-author),
html body #root .alerta-sistema-card :is(.alerta-sistema-titulo,.alerta-sistema-mensaje) {color:#fff!important;-webkit-text-fill-color:#fff!important;}
html body #root main.altamira-tema-corporativo .gestion-solicitud-colaborador .gestion-solicitud-datos {background:#f1f5fb!important;color:#102544!important;border-radius:10px;padding:12px;}
html body #root main.altamira-tema-corporativo .gestion-solicitud-colaborador .gestion-solicitud-datos :is(p,strong,span) {color:#102544!important;-webkit-text-fill-color:#102544!important;}
html body #root main.altamira-tema-corporativo .gestion-solicitud-colaborador .gestion-solicitud-datos a {color:#174c85!important;-webkit-text-fill-color:#174c85!important;text-decoration:underline;}
html body #root main.altamira-tema-corporativo .card :is(input.field-input,input[aria-label="Buscar en el historial"],.altamira-password-field > input) {background:#fff!important;color:#102544!important;-webkit-text-fill-color:#102544!important;}
html body #root main.altamira-tema-corporativo .card :is(input.field-input,input[aria-label="Buscar en el historial"],.altamira-password-field > input)::placeholder {color:#475569!important;-webkit-text-fill-color:#475569!important;opacity:1!important;}
html body #root main.altamira-tema-corporativo .card.historial-contraste .btn-rsvp {background:#f1f5fb!important;color:#102544!important;-webkit-text-fill-color:#102544!important;}
}

/* Acabado deportivo: exclusivamente pantalla, sin alterar colores de partidos ni documentos. */
@media screen {
html body #root:has(main.altamira-tema-corporativo) {background:#091d37;}
html body #root .header-altamira-unificada {padding:10px 12px;gap:10px;box-shadow:none;}
html body #root .header-altamira-unificada .escudo-img {width:64px;height:64px;object-fit:contain;flex-shrink:0;}
html body #root .header-altamira-unificada .header-branding h1 {font-size:clamp(15px,4vw,22px);line-height:1.15;letter-spacing:.015em;margin:0;}
html body #root .header-altamira-unificada .header-subtitle {font-size:10px;letter-spacing:.12em;margin:4px 0;}
html body #root .header-altamira-unificada .header-actions {gap:5px;margin-top:5px;}
html body #root .bottom-nav {gap:5px;padding:6px 8px;scroll-padding-inline:8px;scrollbar-width:thin;}
html body #root .bottom-nav .nav-btn {border-radius:9px!important;box-shadow:none;white-space:nowrap;min-height:44px;}
html body #root .bottom-nav .nav-btn.active {background:#17375c!important;box-shadow:inset 0 -3px 0 #caaa35!important;}
html body #root main.altamira-tema-corporativo {background:#091d37;box-sizing:border-box;padding-inline:12px;padding-top:12px;}
html body #root main.altamira-tema-corporativo .section-header:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {background:transparent!important;border:0!important;border-bottom:1px solid rgba(202,170,53,.35)!important;border-radius:0!important;box-shadow:none!important;padding:8px 0!important;margin:14px 0 10px!important;}
html body #root main.altamira-tema-corporativo .section-title {font-size:clamp(17px,4.6vw,23px);line-height:1.25;letter-spacing:.015em;}
html body #root main.altamira-tema-corporativo .category-bar.section-switcher {gap:6px;padding:6px;border-radius:12px;box-shadow:none;}
html body #root main.altamira-tema-corporativo .category-pill,
html body #root main.altamira-tema-corporativo .subtab {border-radius:9px!important;min-height:44px;line-height:1.2;font-size:clamp(11px,3vw,14px);padding:7px 8px;}
html body #root main.altamira-tema-corporativo .partido-card:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {border-radius:14px!important;padding:14px;box-sizing:border-box;box-shadow:0 3px 12px rgba(0,0,0,.15)!important;}
html body #root main.altamira-tema-corporativo .partido-equipos {gap:8px;align-items:center;}
html body #root main.altamira-tema-corporativo .partido-equipo {line-height:1.35;min-width:0;overflow-wrap:anywhere;}
html body #root main.altamira-tema-corporativo .calendario-club {gap:12px!important;}
html body #root main.altamira-tema-corporativo .calendario-club button {line-height:1.25;}
html body #root main.altamira-tema-corporativo .control-asistencia-lista {gap:10px!important;}
html body #root main.altamira-tema-corporativo .control-asistencia-lista [role="progressbar"] {border-radius:999px;overflow:hidden;}
html body #root main.altamira-tema-corporativo .info-card-sub:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {line-height:1.5;overflow-wrap:anywhere;}
@media(max-width:600px){
html body #root .header-altamira-unificada .escudo-img {width:52px;height:52px;}
html body #root main.altamira-tema-corporativo {padding-inline:10px;}
html body #root main.altamira-tema-corporativo .partido-card {padding:12px;}
}
}

@media screen {
html body #root main.altamira-tema-corporativo :is(.subtabs,.category-bar.section-switcher):not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {
 background:#091d37!important;border:1px solid #caaa35!important;border-radius:14px!important;padding:5px!important;gap:5px!important;box-shadow:none!important;box-sizing:border-box;
}
html body #root main.altamira-tema-corporativo :is(.subtabs,.category-bar.section-switcher) > :is(button.subtab,button.category-pill):not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {
 border:1px solid #cbd5e1!important;border-radius:10px!important;min-height:44px;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.2;box-shadow:none!important;
}
html body #root main.altamira-tema-corporativo :is(.subtabs,.category-bar.section-switcher) > :is(button.subtab,button.category-pill).active:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {
 background:#17375c!important;border:2px solid #caaa35!important;color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;
}
html body #root main.altamira-tema-corporativo > .info-card-sub,
html body #root main.altamira-tema-corporativo .info-card-sub:not(:is(.card *,.premios-diploma-modelo1 *,.premios-diploma-hoja *,[role="dialog"] *,.auth-card *)) {color:#dbe5f1!important;-webkit-text-fill-color:#dbe5f1!important;}
html body #root main.altamira-tema-corporativo .section-title:not(:is(.premios-diploma-modelo1 *,.premios-diploma-hoja *)) {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;font-weight:800;}
}
`}</style>
        {alertaAvisoEntrante && (
          <div className={`card alert-banner ${alertaAvisoEntrante.urgente ? 'is-urgent' : 'is-normal'}`}>
            <div className="alert-banner-top">
              <span className={`tag ${alertaAvisoEntrante.urgente ? 'urgent' : ''}`}>
                {alertaAvisoEntrante.urgente ? '🚨 Aviso Urgente' : '🔔 Nuevo Aviso del Club'}
              </span>
              <button
                type="button"
                className="alert-banner-close"
                onClick={() => setAlertaAvisoEntrante(null)}
              >
                ✕
              </button>
            </div>
            <div className="alert-banner-title">{alertaAvisoEntrante.titulo}</div>
            <div className="alert-banner-body">{alertaAvisoEntrante.mensaje}</div>
            <div className="alert-banner-author">
              Publicado por {alertaAvisoEntrante.autor}
            </div>
          </div>
        )}

        {tab === 'inicio' && (
          <section className="home-hero">
            <div className="home-hero-inner">
              <div className="home-eyebrow">FÚTBOL SALA · PICANYA</div>
              <h2>C.D. Rafael Altamira <span>Picanya</span></h2>
              <p className="home-description"><strong>Bienvenido al C.D. Rafael Altamira Picanya.</strong><br /><br />
                Aquí tienes toda la actualidad del club: próximos partidos, resultados, clasificación, plantilla, noticias y mucho más.<br /><br />
                Si formas parte del equipo, accede a tu espacio privado para jugadores y cuerpo técnico.<br /><br />
                Y si eres colaborador, apoyas nuestro proyecto o te gustaría formar parte de nuestro club, gracias por acercarte a nosotros y ayudarnos a seguir creciendo. ¡Este club también es vuestro!<br /><br />
                <strong>Somos más que un equipo: somos una familia que crece gracias al esfuerzo, la ilusión y el apoyo de todos.</strong></p>
              <div className="card" style={{marginTop:16,padding:14,border:'1px solid #CAAA35',background:'#102b55',color:'#fff'}}>
                <div style={{color:'#CAAA35',fontWeight:800}}>Información de la aplicación</div>
                <div style={{fontSize:12,marginTop:8}}>Versión: {import.meta.env.VITE_APP_VERSION || 'pruebas · 2026.12.14'}</div>
                <div style={{fontSize:12,marginTop:5}}>Última sincronización de datos: {(() => {try {const t=Number(localStorage.getItem('cdra_last_sync_at'));return t>0 && Number.isFinite(t)?new Date(t).toLocaleString('es-ES'):'Sin registro disponible';}catch{return 'Sin registro disponible';}})()}</div>
                <div style={{display:'grid',gap:8,marginTop:12}}>
                  <button type="button" className="btn-rsvp" onClick={()=>{setPartidosSubtab('calendario');setTab('partidos');}}>Calendario deportivo</button>
                  <button type="button" className="btn-rsvp" onClick={()=>setTab('premios')}>Premios y reconocimientos</button>
                  {(isAdmin || esEntrenador(perfil)) && sesionIniciada && <button type="button" className="btn-rsvp" onClick={()=>{setPartidosSubtab('asistencia');setTab('partidos');}}>Estadísticas de asistencia</button>}
                </div>
              </div>
              <div className="home-actions">
                <button type="button" className="home-primary-btn" onClick={() => setTab('partidos')}>Ver partidos <ArrowRight size={22} /></button>
                <button type="button" className="home-secondary-btn" onClick={() => setTab('patrocinadores')}><Handshake size={20} /> Colaboradores</button>
              </div>
            </div>
          </section>
        )}

        {tab === 'partidos' && (
          <div>
            <div className="section-header partidos-section-header">
              <h2 className="section-title"><Calendar size={19} /> Partidos y Asistencia</h2>
              <button
                type="button"
                className="btn-rsvp partidos-sync-button"
                title="Sincronizar las cuatro categorías desde la FFCV"
                onClick={actualizarActasCuatroCategorias}
                disabled={actualizandoPartidosFfcv || Boolean(progresoActasCompleto)}
              >
                <RefreshCw size={14} /> {progresoActasCompleto ? (progresoActasCompleto.actual === 0 ? 'Sincronizando calendario y clasificación…' : progresoActasCompleto.actual+'/4 · '+progresoActasCompleto.categoria+' · '+(progresoActasCompleto.detalle||'Preparando')) : 'Sincronizar las 4 categorías'}
              </button>
            </div>

                        <div className="subtabs section-switcher partidos-subtabs">
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'marcadores' ? 'active' : ''}`}
                aria-pressed={partidosSubtab === 'marcadores'}
                onClick={() => setPartidosSubtab('marcadores')}
              >
                Resultados
              </button>
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'partidos' ? 'active' : ''}`}
                aria-pressed={partidosSubtab === 'partidos'}
                onClick={() => setPartidosSubtab('partidos')}
              >
                Pendientes
              </button>
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'calendario' ? 'active' : ''}`}
                aria-pressed={partidosSubtab === 'calendario'}
                onClick={() => setPartidosSubtab('calendario')}
              >
                Calendario del club
              </button>
              {(isAdmin || esEntrenador(perfil)) && (
                <button
                  type="button"
                  className={`subtab ${partidosSubtab === 'asistencia' ? 'active' : ''}`}
                  aria-pressed={partidosSubtab === 'asistencia'}
                  onClick={() => setPartidosSubtab('asistencia')}
                >
                  Control de asistencia
                </button>
              )}
            </div>
            {partidosSubtab !== 'calendario' && (
              <div className="info-card-sub" style={{ marginTop: 8 }}>
                {partidosSubtab === 'partidos'
                  ? 'Partidos que todavía faltan por jugar.'
                  : partidosSubtab === 'asistencia'
                  ? 'Resumen de las respuestas de asistencia de los próximos partidos.'
                  : 'Partidos disputados, con su marcador y ficha del acta.'}
              </div>
            )}
            {partidosSubtab === 'asistencia' && (
              <>
                <div className="section-header club-themed-header">
                  <h2 className="section-title"><Calendar size={19} /> Control de asistencia</h2>
                </div>
                <div className="info-card-sub">Categoría para consultar disponibilidad de partidos</div>
                {renderSelectorCategorias()}
              </>
            )}

            {partidosSubtab === 'marcadores' && (
          <div>
            <div className="section-header club-themed-header">
              <h2 className="section-title"><Award size={19} /> Resultados de Liga</h2>
            </div>
            {renderSelectorCategoriasResultados()}
            
            <div className="card resultados-liga-panel">
              <div className="info-card-title">{categoriaResultadosActiva}</div>
              <div className="resultados-filtro-equipos category-bar section-switcher">
                <button type="button" className={`btn-secondary category-pill ${!soloAltamiraResultados ? 'active' : ''}`} aria-pressed={!soloAltamiraResultados} onClick={() => setSoloAltamiraResultados(false)}>Todos los partidos</button>
                <button type="button" className={`btn-secondary category-pill ${soloAltamiraResultados ? 'active' : ''}`} aria-pressed={soloAltamiraResultados} onClick={() => setSoloAltamiraResultados(true)}>Solo Altamira</button>
              </div>
              {(() => {
                const cat = normalizarCategoria(categoriaResultadosActiva || '');
                const claveCat = cat.includes('benjamin') ? 'benjamin' : cat.includes('alevin') ? 'alevin' : cat.includes('juvenil') ? 'juvenil' : cat.includes('valenta') ? 'valenta' : '';
                const totalJornadasFFCV = Number(resultadosFfcv[`${claveCat}-1`]?.totalJornadas) || 0;
                const maxJornadas = totalJornadasFFCV || (['benjamin', 'alevin'].includes(claveCat) ? 22 : 30);
                const jornadas = Array.from({ length: maxJornadas }, (_, i) => i + 1);
                const cargadas = jornadas.map(j => ({ jornada: j, ...(resultadosFfcv[`${claveCat}-${j}`] || {}) }));
                const totalPartidos = cargadas.reduce((n, x) => n + (x.partidos?.length || 0), 0);
                if (sincronizandoResultadosFfcv && totalPartidos === 0) {
                  return <div className="empty-state-card" style={{ padding: 18, textAlign: 'center' }}>Consultando automáticamente todas las jornadas de FFCV…</div>;
                }
                const codigoAltamira = ({ benjamin: '904778052', alevin: '28929097', juvenil: '905540140', valenta: '26848' })[claveCat];
                const fechaOrdenResultado = valor => {
                  const f = String(valor || '').trim();
                  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(f);
                  const eu = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(f);
                  return iso ? Number(iso[1])*10000 + Number(iso[2])*100 + Number(iso[3])
                    : eu ? Number(eu[3])*10000 + Number(eu[2])*100 + Number(eu[1]) : 0;
                };
                const partidosOriginales = cargadas.flatMap(x => (x.partidos || []).map(p => ({ ...p, jornada: x.jornada })))
                  .filter(p => ['jugado', 'jugados', 'finalizado', 'disputado'].includes(String(p.estado || '').trim().toLowerCase())
                    && esMarcadorValidoPartido(String(p.resultado || '').trim())
                    && !/^(descansa|descanso)$/i.test(String(p.resultado || '').trim())
                    && !/^(descansa|descanso)$/i.test(String(p.local || '').trim())
                    && !/^(descansa|descanso)$/i.test(String(p.visitante || '').trim())
                    && !p.estadoFederativoEspecial)
                  .filter(p => !soloAltamiraResultados ||
                    (Boolean(codigoAltamira) && [String(p.codEquipoLocal || ''), String(p.codEquipoVisitante || '')].includes(codigoAltamira)) ||
                    String(p.local || '').toLowerCase().includes('rafael altamira') ||
                    String(p.visitante || '').toLowerCase().includes('rafael altamira'))
                  .sort((a,b) => fechaOrdenResultado(b.fecha) - fechaOrdenResultado(a.fecha) || b.jornada - a.jornada);
                // Ocultar exclusivamente copias idénticas en pantalla; conservar registros originales y discrepancias.
                const clavesResultado = new Set();
                const partidos = partidosOriginales.filter(p => {
                  const clave = JSON.stringify(p);
                  if (clavesResultado.has(clave)) return false;
                  clavesResultado.add(clave); return true;
                });
                if (!partidos.length) return <div className="empty-state-card" style={{ padding: 18, textAlign: 'center' }}>{totalPartidos ? 'No hay partidos disputados para este filtro.' : 'Todavía no se han recuperado partidos de FFCV para esta categoría.'}</div>;
                const fechaVisible = valor => {
                  const f = String(valor || '').trim();
                  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(f);
                  if (m) return `${m[3].padStart(2,"0")}/${m[2].padStart(2,"0")}/${m[1]}`;
                  return f || 'Fecha sin confirmar';
                };
                return <div style={{ display: 'grid', gap: 10, minWidth:0 }}>
                  <details className="card" style={{padding:12,border:'1px solid #caaa35',borderRadius:12}}>
                    <summary style={{color:'#f4d36a',fontWeight:800}}>📰 Crónicas deportivas · {categoriaResultadosActiva}</summary>
                    <p className="info-card-sub">Resúmenes automáticos de marcadores federativos disponibles, sin valoraciones inventadas ni datos personales.</p>
                    {partidos.filter(p=>(Boolean(codigoAltamira)&&[String(p.codEquipoLocal||''),String(p.codEquipoVisitante||'')].includes(codigoAltamira))||esNombreEquipoAltamira(p.local)||esNombreEquipoAltamira(p.visitante)).slice(0,5).map((p,i)=><article key={i} style={{padding:'10px 0',borderBottom:'1px solid #547092'}}><strong style={{color:'#f4d36a'}}>Jornada {p.jornada} · {fechaVisible(p.fecha)}</strong><p>{p.local} {p.resultado} {p.visitante}</p><div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:8}}><a className="btn-secondary" href={'https://wa.me/?text='+encodeURIComponent('C.D. Rafael Altamira Picanya FS · '+categoriaResultadosActiva+' · Jornada '+p.jornada+' · '+fechaVisible(p.fecha)+'\n'+p.local+' '+p.resultado+' '+p.visitante)} target="_blank" rel="noopener noreferrer">WhatsApp</a><button type="button" className="btn-secondary" onClick={async()=>{const texto='C.D. Rafael Altamira Picanya FS · '+categoriaResultadosActiva+' · Jornada '+p.jornada+' · '+fechaVisible(p.fecha)+'\n'+p.local+' '+p.resultado+' '+p.visitante;try{if(navigator.share){await navigator.share({text:texto});}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(texto);window.alert('Resultado copiado.');}else{window.prompt('Copia el resultado:',texto);}}catch(e){if(e?.name!=='AbortError')window.prompt('Copia el resultado:',texto);}}}>Compartir resultado</button></div><small>{actaConDatosBasicosFfcv(p)?'Acta con datos básicos disponibles.':'Acta pendiente de completar o verificar.'}</small></article>)}
                    {!partidos.some(p=>(Boolean(codigoAltamira)&&[String(p.codEquipoLocal||''),String(p.codEquipoVisitante||'')].includes(codigoAltamira))||esNombreEquipoAltamira(p.local)||esNombreEquipoAltamira(p.visitante))&&<p>No hay encuentros del club disponibles para este filtro.</p>}
                  </details>
                  {partidosOriginales.length > partidos.length && <div role="status" className="info-card-sub">{partidosOriginales.length-partidos.length} copias coincidentes ocultas en esta vista. Datos originales conservados.</div>}
                  {partidos.map((p, i) => {
                    const localDescansa = /^(descansa|descanso)$/i.test(p.local || '');
                    const visitanteDescansa = /^(descansa|descanso)$/i.test(p.visitante || '');
                    const local = localDescansa ? 'Descansa' : p.local;
                    const visitante = visitanteDescansa ? 'Descansa' : p.visitante;
                    const descanso = p.estado === 'descanso' || localDescansa || visitanteDescansa;
                    const esPartidoDelGrupo = !descanso;
                    const clubLocal = (Boolean(codigoAltamira) && String(p.codEquipoLocal || '') === codigoAltamira) || esNombreEquipoAltamira(local);
                    const clubVisitante = (Boolean(codigoAltamira) && String(p.codEquipoVisitante || '') === codigoAltamira) || esNombreEquipoAltamira(visitante);
                    const golesResultado = String(p.resultado || '').match(/^\s*(\d+)\s*[-–—:]\s*(\d+)\s*$/);
                    const diferenciaClub = golesResultado && clubLocal !== clubVisitante ? (Number(golesResultado[1])-Number(golesResultado[2]))*(clubLocal?1:-1) : null;
                    const etiquetaResultado = diferenciaClub === null ? '' : diferenciaClub > 0 ? 'Victoria' : diferenciaClub < 0 ? 'Derrota' : 'Empate';
                    const colorResultado = diferenciaClub > 0 ? '#86efac' : diferenciaClub < 0 ? '#fca5a5' : '#f4d36a';
                    const estadoFicha = actaConDatosBasicosFfcv(p) ? 'Acta con datos básicos' : p.actaConsultadaEn ? 'Acta incompleta' : 'Acta pendiente de verificar';
                    const abrirFichaPartido = () => {
                      if (!esPartidoDelGrupo) return;
                      setPartidoSeleccionadoDetalle({
                        ...p,
                        categoria: p.categoria || categoriaResultadosActiva,
                        competicion: p.competicion || resultadosFfcv[claveCat+'-'+p.jornada]?.codigos?.competicionTexto || '',
                        grupo: p.grupo || resultadosFfcv[claveCat+'-'+p.jornada]?.codigos?.grupoTexto || '',
                        temporada: p.temporada || resultadosFfcv[claveCat+'-'+p.jornada]?.codigos?.temporadaTexto || '',
                        estado: ['jugado', 'jugados', 'finalizado', 'disputado'].includes(String(p.estado || '').toLowerCase())
                          ? 'jugados'
                          : (p.estado || 'por-jugar')
                      });
                    };
                    return <button key={`${claveCat}-${p.jornada}-${i}`} type="button" className="card partido-card" onClick={abrirFichaPartido} disabled={!esPartidoDelGrupo} style={{ width: '100%', textAlign: 'left', cursor: esPartidoDelGrupo ? 'pointer' : 'default' }}>
                      <div className="aviso-card-top partido-cabecera-bandera">
                        <span className="tag">Jornada {p.jornada} · {fechaVisible(p.fecha)}</span>{etiquetaResultado && <span className={`resultado-estado-${etiquetaResultado.toLowerCase()}`} style={{color:colorResultado,WebkitTextFillColor:colorResultado,fontWeight:800,fontSize:12}}>{etiquetaResultado}</span>}
                      </div>
                      <div className="partido-equipos" style={{minWidth:0,overflowWrap:"anywhere"}}>
                        <div className={`partido-equipo partido-equipo-local ${clubLocal ? "partido-equipo-club" : ""}`}>{local}</div>
                        <div className="partido-centro"><strong>{descanso ? 'Descansa' : ['jugado', 'jugados', 'finalizado', 'disputado'].includes(String(p.estado || '').toLowerCase()) && p.resultado ? p.resultado : p.hora || 'Pendiente'}</strong></div>
                        <div className={`partido-equipo partido-equipo-visitante ${clubVisitante ? "partido-equipo-club" : ""}`}>{visitante}</div>
                      </div>
                      <div style={{marginTop:10,paddingTop:8,borderTop:"1px solid rgba(202,170,53,.35)",textAlign:"center",fontSize:12,color:"#f4d36a",overflowWrap:"anywhere"}}>{estadoFicha} · Consultar acta y alineaciones</div>
                    </button>;
                  })}
                </div>;
              })()}
              {sincronizandoResultadosFfcv && <div className="info-card-sub" role="status" aria-live="polite" style={{ marginTop: 10 }}>Actualizando resultados de la competición…</div>}
            </div>
          </div>
        )}

            {partidosSubtab === 'partidos' && (
              <>
              <div className="section-header club-themed-header">
                <h2 className="section-title"><Calendar size={19} /> Por disputar</h2>
              </div>
              {renderSelectorCategorias()}
              {sesionIniciada && ['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId||'')) && <MarcadorManualAltamira key={String(categoriaActiva)} categoria={categoriaActiva} partidos={partidosLista}/>} 
              </>
            )}
            {(() => {
              if (partidosSubtab === 'calendario' || partidosSubtab === 'marcadores') return null;
              const listaSegura =
                Array.isArray(partidosLista) && partidosLista.length > 0
                  ? partidosLista
                  : PARTIDOS_BASE_FFCV;
              const esJugado = (pt) =>
                ['jugados', 'jugado', 'finalizado', 'disputado'].includes(
                  String(pt?.estado || '').trim().toLowerCase()
                );
              const filtradosBase = listaSegura.filter(
                (pt) =>
                  pt &&
                  typeof pt === 'object' &&
                  normalizarCategoria(pt.categoria || '') === normalizarCategoria(categoriaActiva || '') &&
                  (partidosSubtab === 'marcadores'
                    ? esJugado(pt) &&
                      String(pt?.condicion || '').trim().toLowerCase() !== 'descanso' &&
                      String(pt?.rival || '').trim().toLowerCase() !== 'descansa' &&
                      String(pt?.resultado || pt?.marcador || '').trim().toLowerCase() !== 'descansa'
                    : !esJugado(pt) && String(pt.estado || '') === 'por-jugar')
              );
              const fechaOrdenMarcador = (pt) => {
                const valor = String(pt?.fecha || '').trim();
                const europea = valor.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                if (europea) {
                  const d = new Date(Number(europea[3]), Number(europea[2]) - 1, Number(europea[1])); return d.getFullYear() === Number(europea[3]) && d.getMonth() === Number(europea[2])-1 && d.getDate() === Number(europea[1]) ? d.getTime() : 0;
                }
                const iso = valor.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
                if (iso) {
                  return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])).getTime();
                }
                return 0;
              };
              const filtrados = partidosSubtab === 'marcadores'
                ? [...filtradosBase].sort((a, b) => fechaOrdenMarcador(b) - fechaOrdenMarcador(a))
                : partidosSubtab === 'partidos'
                  ? filtradosBase.filter(pt =>
                      !/^(descanso|descansa)$/i.test(String(pt.condicion || '').trim()) &&
                      !/^(descanso|descansa)$/i.test(String(pt.rival || '').trim()) &&
                      String(pt.estadoFederativoEspecial || '').toLowerCase() !== 'cancelado'
                    ).sort((a, b) =>
                      (fechaOrdenMarcador(a) || Infinity) - (fechaOrdenMarcador(b) || Infinity) ||
                      String(a.hora || '').localeCompare(String(b.hora || ''), 'es', { numeric: true }) ||
                      (Number(a.jornada) || 0) - (Number(b.jornada) || 0))
                  : filtradosBase;
              const claveUsr = perfil?.gestionProfileId
                ? `gestion:${perfil.gestionProfileId}`
                : auth.currentUser?.uid
                  ? `uid:${auth.currentUser.uid}`
                  : (miClavePerfil || 'usuario_actual');

              if (partidosSubtab === 'asistencia') {
                if (!sesionIniciada || !['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId || ''))) return <div className="card">Acceso reservado a perfiles autorizados.</div>;
                if (filtrados.length === 0) {
                  return <div><div className="card empty-state-card">No hay próximos partidos para consultar las respuestas de {String(categoriaActiva || 'esta categoría')}.</div>{renderControlRegistroAsistencia()}</div>;
                }
                return (
                  <div className="control-asistencia-lista" style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                    <div className="info-card-sub">Vista compartida para Directiva y entrenadores. Las respuestas se consultan desde el servidor del club.</div>
                    {renderControlRegistroAsistencia()}
                    <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                      <button type="button" className="btn-rsvp" onClick={cargarAsistenciasCompartidas} disabled={cargandoAsistenciaCompartida}>
                        <RefreshCw size={14} /> {cargandoAsistenciaCompartida ? 'Actualizando…' : 'Actualizar respuestas'}
                      </button>
                      {errorAsistenciaCompartida && <span role="alert" style={{fontSize:12,color:'#000000',WebkitTextFillColor:'#000000'}}>{errorAsistenciaCompartida}</span>}
                    </div>
                    {filtrados.map((pt, idx) => {
                      // Lectura defensiva: esta vista nunca modifica el partido ni sus respuestas.
                      const respuestas = (() => {
                        try {
                          const datos = pt?.asistencia;
                          return datos && typeof datos === 'object' ? Object.values(datos) : [];
                        } catch {
                          return [];
                        }
                      })();
                      const validas = Object.entries(pt?.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {}).map(([actorKey, respuesta]) => ({ ...respuesta, actorKey, estado: String(respuesta?.estado || '').trim().toLowerCase() })).filter(v =>
                        v && typeof v === 'object' &&
                        ['si', 'no'].includes(String(v.estado || '').trim().toLowerCase())
                      );
                      const si = validas.filter(v => String(v.estado || '').trim().toLowerCase() === 'si');
                      const no = validas.filter(v => String(v.estado || '').trim().toLowerCase() === 'no');
                      const categoriaAsistencia = String(pt.categoria || categoriaActiva);
                      const generoAsistencia = /♀|valenta|femenina/i.test(categoriaAsistencia) ? '♀' : '♂';
                      const jugadoresCategoriaAsistencia = plantilla.filter(jugador => {
                        if (esRolSinDorsal(jugador?.rol) || !String(jugador?.nombre || '').trim()) return false;
                        const categoriaJugador = String(jugador.categoria || '').trim();
                        const generoJugador = /♀|valenta|femenina/i.test(categoriaJugador) ? '♀' : '♂';
                        return normalizarCategoria(categoriaJugador) === normalizarCategoria(categoriaAsistencia) &&
                          generoJugador === generoAsistencia;
                      });
                      const normalizarNombreRespuesta = nombre => String(nombre || '').trim().toLocaleLowerCase('es');
                      const coincideRespuesta = (jugador,respuesta) => {
                        const uid = String(jugador.authUid || jugador.uid || '');
                        if (uid && String(respuesta.actorKey || '').startsWith('uid:')) return respuesta.actorKey === 'uid:'+uid;
                        const nombre = normalizarNombreRespuesta(jugador.nombre);
                        return Boolean(nombre) && nombre === normalizarNombreRespuesta(respuesta.nombre) && jugadoresCategoriaAsistencia.filter(j=>normalizarNombreRespuesta(j.nombre)===nombre).length===1;
                      };
                      const jugadoresSinRespuesta = jugadoresCategoriaAsistencia.filter(j=>!validas.some(v=>coincideRespuesta(j,v)));
                      const totalDisponibilidad = jugadoresCategoriaAsistencia.length;
                      const disponibles = jugadoresCategoriaAsistencia.filter(j=>si.some(v=>coincideRespuesta(j,v)) && !no.some(v=>coincideRespuesta(j,v))).length;
                      const porcentajeDisponibilidad = totalDisponibilidad ? Math.round(disponibles*100/totalDisponibilidad) : null;
                      const fecha = String(pt.fecha || 'Fecha pendiente');
                      const rival = String(pt.rival || 'Rival por confirmar');
                      return (
                        <article key={pt.id || `asistencia-${idx}`} className="card" style={{ padding: 14, borderLeft: '4px solid #CAAA35' }}>
                          <div className="tag"><span style={{ color: '#000000', WebkitTextFillColor: '#000000', fontWeight: 900, opacity: 1, visibility: 'visible' }}>{String(pt.categoria || categoriaActiva || '').trim()}</span></div>
                          <div style={{ color: '#f4d36a', fontWeight: 800, marginTop: 7 }}>{fecha} · {pt.hora || 'Hora pendiente'}</div>
                          <div style={{ color: '#fff', fontWeight: 800, marginTop: 5 }}>{pt.condicion === 'Visitante' && <>{rival} · </>}<span style={{color:'#f4d36a'}}>C.D. Rafael Altamira</span>{pt.condicion !== 'Visitante' && <> · {rival}</>}</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                            <span style={{ padding: '5px 9px', borderRadius: 9, background: 'rgba(34,197,94,.16)', color: '#86efac', fontWeight: 800, fontSize: 12 }}>Asisten: {si.length}</span>
                            <span style={{ padding: '5px 9px', borderRadius: 9, background: 'rgba(239,68,68,.16)', color: '#fca5a5', fontWeight: 800, fontSize: 12 }}>No asisten: {no.length}</span>
                            <span style={{ padding: '5px 9px', borderRadius: 9, background: 'rgba(148,163,184,.16)', color: '#cbd5e1', fontWeight: 800, fontSize: 12 }}>{jugadoresCategoriaAsistencia.length ? `Sin respuesta: ${jugadoresSinRespuesta.length} / ${jugadoresCategoriaAsistencia.length}` : 'Sin jugadores en esta categoría'}</span>
                          </div>
                          <div style={{marginTop:12}}><strong>Disponibilidad prevista: {porcentajeDisponibilidad === null ? 'Sin plantilla' : porcentajeDisponibilidad+' %'}</strong><div role="progressbar" aria-label="Disponibilidad prevista" aria-valuenow={porcentajeDisponibilidad ?? 0} style={{height:10,borderRadius:8,background:'rgba(255,255,255,.15)',overflow:'hidden',marginTop:6}}><div style={{height:'100%',width:(porcentajeDisponibilidad ?? 0)+'%',background:'#86efac'}}/></div><small>No equivale a asistencia real.</small></div>
                          <details style={{marginTop:10}}><summary>Filtrar respuestas por estado</summary>{[['si','Asisten'],['no','No asisten']].map(([estado,titulo])=><details key={estado}><summary>{titulo}</summary><div>{validas.filter(v=>v.estado===estado).map(v=><div key={v.actorKey}>{v.nombre || 'Perfil sin nombre'}</div>)}</div></details>)}<details><summary>Sin respuesta</summary>{jugadoresSinRespuesta.map((j,i)=><div key={j.id || i}>{j.nombre}</div>)}</details></details>

                          {validas.length > 0 ? (
                            <div style={{ display: 'grid', gap: 6, marginTop: 12 }}>
                              {[...validas].sort((a,b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es')).map((respuesta, i) => {
                                const estadoRespuesta = String(respuesta.estado || '').trim().toLowerCase();
                                return (
                                  <div key={`${pt.id || idx}-respuesta-${respuesta.actorKey}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 10px', borderRadius: 9, background: 'rgba(255,255,255,.06)' }}>
                                    <span style={{ color: '#fff', fontSize: 13, flex: 1 }}>{String(respuesta.nombre || 'Perfil sin nombre')}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                      <strong style={{ color: estadoRespuesta === 'si' ? '#86efac' : '#fca5a5', fontSize: 12 }}>{estadoRespuesta === 'si' ? 'ASISTE' : 'NO ASISTE'}</strong>
                                      <button type="button" className="btn-rsvp" style={{ padding: '5px 8px', minWidth: 0 }} aria-label={`Eliminar respuesta de ${respuesta.nombre || 'jugador'}`} title="Eliminar respuesta" onClick={() => eliminarRespuestaAsistencia(pt.id, respuesta.actorKey, respuesta.nombre)}>🗑️</button>
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="info-card-sub" style={{ marginTop: 10 }}>Todavía no hay respuestas registradas para este partido.</div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                );
              }

              if (filtrados.length === 0) {
                return (
                  <div className="card empty-state-card">
                    No hay próximos partidos en{' '}<TextoConSignoGenero texto={categoriaActiva} />.
                  </div>
                );
              }

              return filtrados.map((pt, idx) => {
                if (partidosSubtab === 'marcadores') {
                  const condicionMarcador = String(pt?.condicion || 'Local');
                  const rivalMarcador = String(pt?.rival || 'Rival por confirmar');
                  const esDescansoMarcador =
                    condicionMarcador === 'Descanso' || rivalMarcador.toLowerCase() === 'descansa';
                  const marcador = String(pt?.resultado || pt?.marcador || '').trim();
                  const fechaMarcador = String(pt?.fecha || 'Fecha por confirmar');
                  const jornadaMarcador = extraerJornadaSeleccionada(pt, filtrados);
                  const localMarcador = String(pt?.local || (condicionMarcador === 'Local' ? NOMBRE_CLUB_APP : rivalMarcador));
                  const visitanteMarcador = String(pt?.visitante || (condicionMarcador === 'Local' ? rivalMarcador : NOMBRE_CLUB_APP));
                  return (
                    <div
                      key={pt?.id || `marcador_${idx}`}
                      className="card partido-card"
                      onClick={() => setPartidoSeleccionadoDetalle(pt)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="aviso-card-top partido-cabecera-bandera">
                        <span className="tag">
                          {jornadaMarcador ? `${jornadaMarcador} · ` : ''}
                          <span style={{ color: '#000000', WebkitTextFillColor: '#000000', fontWeight: 900, opacity: 1, visibility: 'visible' }}>{String(pt?.categoria || categoriaActiva || '').trim()}</span> · JUGADO
                        </span>
                      </div>
                      {esDescansoMarcador ? (
                        <div className="partido-descanso-nombre">{NOMBRE_CLUB_APP} · DESCANSA</div>
                      ) : (
                        <div className="partido-equipos">
                          <div className={`partido-equipo partido-equipo-local ${esNombreEquipoAltamira(localMarcador) ? "partido-equipo-club" : ""}`}>{localMarcador}</div>
                          <div className="partido-centro">
                            <span className="partido-marcador">{marcador || 'Marcador no disponible'}</span>
                          </div>
                          <div className={`partido-equipo partido-equipo-visitante ${esNombreEquipoAltamira(visitanteMarcador) ? "partido-equipo-club" : ""}`}>{visitanteMarcador}</div>
                        </div>
                      )}
                      <div className="partido-fecha">📅 {fechaMarcador}</div>
                      <p className="aviso-body partido-pabellon">
                        {marcador ? 'Toca para consultar el acta completa del partido.' : 'El acta todavía no contiene un marcador disponible.'}
                      </p>
                    </div>
                  );
                }
                const estadoEspecialPendiente = String(pt.estadoFederativoEspecial || '').trim().toLowerCase();
                const instantePendiente = partido => {
                  if (['aplazado','suspendido','cancelado'].includes(String(partido.estadoFederativoEspecial || '').trim().toLowerCase())) return null;
                  const fecha = fechaOrdenMarcador(partido);
                  const hora = String(partido.hora || '').trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
                  if (!fecha || !hora) return null;
                  const d = new Date(fecha);
                  d.setHours(Number(hora[1]), Number(hora[2]), 0, 0);
                  return d.getTime();
                };
                const ahoraPendientes = Date.now();
                const siguientePendiente = filtrados.filter(p => (instantePendiente(p) || 0) > ahoraPendientes).sort((a,b)=>instantePendiente(a)-instantePendiente(b))[0];
                const esSiguientePendiente = pt === siguientePendiente;
                const minutosPendientes = esSiguientePendiente ? Math.ceil((instantePendiente(pt)-ahoraPendientes)/60000) : 0;
                const cuentaPendiente = minutosPendientes >= 1440 ? Math.floor(minutosPendientes/1440)+' d · '+Math.floor(minutosPendientes%1440/60)+' h' : Math.floor(minutosPendientes/60)+' h · '+minutosPendientes%60+' min';
                const asistenciaObj =
                  pt?.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {};
                const miEstadoAsis = asistenciaObj?.[claveUsr]?.estado || asistenciaObj?.[miClavePerfil]?.estado || '';
                const confirmadosCount = Object.values(asistenciaObj).filter(
                  (v) => v && typeof v === 'object' && v.estado === 'si'
                ).length;
                const condicionSegura = String(pt?.condicion || 'Local');
                const jornadaTarjeta = extraerJornadaSeleccionada(pt, filtrados);
                const rivalSeguro = String(pt?.rival || 'Rival por confirmar');
                const fechaSegura = String(pt?.fecha || 'Por confirmar');
                const horaSegura = String(pt?.hora || 'Por confirmar');
                const pabellonLimpio = extraerPabellonSeleccionado(pt);
                const pabellonSegura =
                  pabellonLimpio || String(pt?.pabellon || 'Por confirmar').trim();
                const urlMapaTarjeta = construirUrlGoogleMapsPartido(
                  pabellonLimpio || pt?.pabellon,
                  pt?.urlMapa || obtenerUbicacionConocidaFfcv(pt?.categoria || categoriaActiva, pt?.fecha)?.urlMapa || ''
                ) || construirUrlGoogleMapsPartido(pabellonSegura);
                const esDescansoTarjeta =
                  condicionSegura === 'Descanso' || rivalSeguro === 'Descansa';
                const respaldoResultadoTarjeta = '';
                const resultadoPropioTarjeta = '';
                const equipoLocalTarjeta =
                  condicionSegura === 'Local' ? NOMBRE_CLUB_APP : rivalSeguro;
                const equipoVisitanteTarjeta =
                  condicionSegura === 'Local' ? rivalSeguro : NOMBRE_CLUB_APP;
                const fechaTarjetaFormateada = (() => {
                  const partes = fechaSegura.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                  if (!partes) return fechaSegura;
                  const fecha = new Date(Number(partes[3]), Number(partes[2]) - 1, Number(partes[1]));
                  const dias = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
                  const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
                  return `${dias[fecha.getDay()]}, ${Number(partes[1])} DE ${meses[fecha.getMonth()]}`;
                })();

                return (
                  <div
                    key={pt?.id || `pt_${idx}`}
                    className="card partido-card"
                    onClick={() => setPartidoSeleccionadoDetalle(pt)}
                    style={{ cursor: 'pointer', ...(esSiguientePendiente ? {border:'2px solid #caaa35'} : {}) }}
                  >
                    {esSiguientePendiente && <div style={{textAlign:"center",color:"#f4d36a",fontWeight:850,marginBottom:8}}><div>PRÓXIMO ENCUENTRO</div><div style={{whiteSpace:"nowrap",fontSize:"0.85em",WebkitTextFillColor:"#f4d36a"}}>Faltan {cuentaPendiente}</div></div>}
                    <div className="aviso-card-top partido-cabecera-bandera">
                      <span className="tag">
                        {jornadaTarjeta ? `${jornadaTarjeta} · ` : ''}
                        {condicionSegura} · <span style={{ color: '#000000', WebkitTextFillColor: '#000000', fontWeight: 900, opacity: 1, visibility: 'visible' }}>{String(pt?.categoria || categoriaActiva || '').trim()}</span>
                      </span>
                    </div>
                    {['aplazado', 'suspendido', 'cancelado'].includes(estadoEspecialPendiente) && (
                      <div role="status" style={{ color: pt.estadoFederativoEspecial === 'cancelado' ? '#fca5a5' : '#f4d36a', fontWeight: 800, textAlign: 'center', margin: '8px 0' }}>
                        {estadoEspecialPendiente.toUpperCase()} · FFCV{estadoEspecialPendiente === 'aplazado' || estadoEspecialPendiente === 'suspendido' ? ' · Pendiente de confirmación federativa' : ''}
                      </div>
                    )}
                    {esDescansoTarjeta ? (
                      <div className="partido-descanso-nombre">{NOMBRE_CLUB_APP} · DESCANSA</div>
                    ) : (
                      <div className="partido-equipos">
                        <div className={`partido-equipo partido-equipo-local ${esNombreEquipoAltamira(equipoLocalTarjeta) ? "partido-equipo-club" : ""}`}>{equipoLocalTarjeta}</div>
                        <div className="partido-centro">
                          {resultadoPropioTarjeta ? (
                            <span className="partido-marcador">{resultadoPropioTarjeta}</span>
                          ) : (
                            <span className="partido-vs">VS</span>
                          )}
                        </div>
                        <div className={`partido-equipo partido-equipo-visitante ${esNombreEquipoAltamira(equipoVisitanteTarjeta) ? "partido-equipo-club" : ""}`}>{equipoVisitanteTarjeta}</div>
                      </div>
                    )}
                    <div className="partido-fecha">
                      <span>📅 {fechaTarjetaFormateada}</span>
                      {horaSegura && horaSegura !== 'Por confirmar' && <span>🕒 {horaSegura}</span>}
                    </div>
                    <p className="aviso-body partido-pabellon">
                      {urlMapaTarjeta && pabellonSegura !== 'Por confirmar' ? (
                        <a
                          href={urlMapaTarjeta}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: '#7dd3fc', textDecoration: 'underline', textDecorationColor: '#7dd3fc', textUnderlineOffset: 3, fontWeight: 900, opacity: 1 }}
                        >
                          <span style={{ color: '#7dd3fc' }}>📍 PINCHA Y TE LLEVO AL PARTIDO</span>
                        </a>
                      ) : pabellonSegura}
                    </p>
                    {sesionIniciada && perfil?.rol === 'Jugador' && !perfil?.gestionProfileId && perfil?.authUid && pt.id && <MiConvocatoriaPartido key={perfil.authUid+':'+pt.id} uid={perfil.authUid} partidoId={pt.id} />}
                    {(
                      <div
                        className="edit-aviso-actions"
                        style={{ marginTop: 10 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className={`btn-rsvp yes ${miEstadoAsis === 'si' ? 'active' : ''}`}
                          style={{background:'rgba(22,163,74,.22)',color:'#86efac',WebkitTextFillColor:'#86efac',borderColor:'#4ade80'}}
                          disabled={['aplazado', 'suspendido', 'cancelado'].includes(pt?.estadoFederativoEspecial)}
                          onClick={() => marcarAsistenciaPartido(pt.id, 'si')}
                        >
                          Asisto
                        </button>
                        <button
                          type="button"
                          className={`btn-rsvp no ${miEstadoAsis === 'no' ? 'active' : ''}`}
                          style={{background:'rgba(220,38,38,.22)',color:'#fca5a5',WebkitTextFillColor:'#fca5a5',borderColor:'#f87171'}}
                          disabled={['aplazado', 'suspendido', 'cancelado'].includes(pt?.estadoFederativoEspecial)}
                          onClick={() => marcarAsistenciaPartido(pt.id, 'no')}
                        >
                          No asisto
                        </button>
                        <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 'auto' }}>
                          Confirmados: {confirmadosCount}
                        </span>
                      </div>
                    )}
                  </div>
                );
              });
            })()}

            {partidosSubtab === 'calendario' && (
              <div className="section-header club-themed-header">
                <h2 className="section-title"><Calendar size={19} /> Calendario del club</h2>
              </div>
            )}
            {partidosSubtab === 'calendario' && (() => {
              const hoy = new Date();
              hoy.setHours(0, 0, 0, 0);
              const fechaValidaCalendario = (y,m,d) => { const f = new Date(y,m-1,d); return f.getFullYear()===y && f.getMonth()===m-1 && f.getDate()===d ? f : null; };
              const parsearFechaCalendario = (valor) => {
                const texto = String(valor || '').trim();
                let m = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                if (m) return fechaValidaCalendario(Number(m[3]), Number(m[2]), Number(m[1]));
                m = texto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
                if (m) return fechaValidaCalendario(Number(m[1]), Number(m[2]), Number(m[3]));
                return null;
              };
              const categoriaCalendarioActiva = normalizarCategoria(categoriaActiva || '');
              const listaCalendario = (Array.isArray(partidosLista) && partidosLista.length ? partidosLista : PARTIDOS_BASE_FFCV)
                .filter(pt =>
                  pt &&
                  typeof pt === 'object' &&
                  String(pt.estadoFederativoEspecial || '').trim().toLowerCase() !== 'cancelado' &&
                  String(pt.estado || '').trim().toLowerCase() !== 'cancelado' &&
                  (calendarioCategoriaFiltro === 'todo' || normalizarCategoria(pt.categoria || '') === normalizarCategoria(calendarioCategoriaFiltro)) &&
                  !['jugado','jugados','finalizado','disputado'].includes(String(pt.estado || '').toLowerCase()) &&
                  String(pt.rival || '').toLowerCase() !== 'descansa' &&
                  String(pt.condicion || '').toLowerCase() !== 'descanso' &&
                  String(pt.local || '').toLowerCase() !== 'descansa' &&
                  String(pt.visitante || '').toLowerCase() !== 'descansa'
                )
                .map(pt => ({ ...pt, fechaCalendario: parsearFechaCalendario(pt.fecha) }))
                .filter(pt => pt.fechaCalendario && pt.fechaCalendario >= hoy)
                .map(pt => ({ ...pt, tipoAgenda: 'partido', horaAgenda: String(pt.hora || '') }));
              const eventosCalendario = [...(Array.isArray(eventosClub) ? eventosClub : []),...eventosDeportivosAgenda.filter(e=>calendarioCategoriaFiltro==='todo'||normalizarCategoria(e.categoria)===normalizarCategoria(calendarioCategoriaFiltro))]
                .map(evento => ({ ...evento, fechaCalendario: parsearFechaCalendario(evento.fecha), tipoAgenda: 'evento', horaAgenda: String(evento.hora || '') }))
                .filter(evento => evento.fechaCalendario && evento.fechaCalendario >= hoy);
              const filtroCategoriaEntrenos = normalizarCategoria(calendarioCategoriaFiltro || '');
              const entrenamientosCalendario = [];
              const diasSemanaEntrenos = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
              const coincideCategoriaEntreno = categoriaEntreno => {
                if (calendarioCategoriaFiltro === 'todo') return true;
                const categoria = normalizarCategoria(categoriaEntreno || '');
                if (filtroCategoriaEntrenos.includes('benjamin')) return categoria.includes('benjamin');
                if (filtroCategoriaEntrenos.includes('alevin')) return categoria.includes('alevin');
                if (filtroCategoriaEntrenos.includes('juvenil')) return categoria.includes('juvenil');
                if (filtroCategoriaEntrenos.includes('valenta')) return categoria.includes('seniorfemenino') || categoria.includes('valenta');
                return false;
              };
              const hoyEntrenos = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
              const fechaFinTemporada = [...(Array.isArray(partidosLista) ? partidosLista : []), ...PARTIDOS_BASE_FFCV]
                .reduce((max, partido) => {
                  const fecha = parsearFechaCalendario(partido?.fecha);
                  return fecha && (!max || fecha > max) ? fecha : max;
                }, null) || hoyEntrenos;
              ENTRENOS.forEach(sede => {
                (sede.grupos || []).forEach(grupo => {
                  const dias = String(grupo.dias || '').toLowerCase().replaceAll('é', 'e').split(' y ');
                  const indicesDias = dias.map(dia => diasSemanaEntrenos[dia.trim()]).filter(dia => dia !== undefined);
                  (grupo.sesiones || []).forEach(sesion => {
                    if (!coincideCategoriaEntreno(sesion.categoria)) return;
                    const horaInicio = String(sesion.horario || '').split('-')[0].trim();
                    indicesDias.forEach(diaSemana => {
                      const diferencia = (diaSemana - hoyEntrenos.getDay() + 7) % 7;
                      const fechaEntreno = new Date(hoyEntrenos);
                      fechaEntreno.setDate(fechaEntreno.getDate() + diferencia);
                      while (fechaEntreno <= fechaFinTemporada) {
                        const fechaISO = `${fechaEntreno.getFullYear()}-${String(fechaEntreno.getMonth() + 1).padStart(2, '0')}-${String(fechaEntreno.getDate()).padStart(2, '0')}`;
                        const idEntrenamiento = `entreno-${fechaISO}-${normalizarCategoria(sesion.categoria)}-${horaInicio}-${normalizarCategoria(sede.sede)}`;
                        const ajusteEntrenamiento = entrenamientosCalendarioOverrides[idEntrenamiento];
                        const fechaAjustada = ajusteEntrenamiento?.fecha ? parsearFechaCalendario(ajusteEntrenamiento.fecha) : null;
                        const horarioAjustado = String(ajusteEntrenamiento?.horario || sesion.horario);
                        const horaAjustada = horarioAjustado.split('-')[0].trim();
                        entrenamientosCalendario.push({ id: idEntrenamiento, tipoAgenda: 'entrenamiento', tipo: 'entrenamiento', titulo: `Entrenamiento · ${sesion.categoria}`, categoria: sesion.categoria, horario: horarioAjustado, hora: horaAjustada, horaAgenda: horaAjustada, lugar: sede.sede, fecha: ajusteEntrenamiento?.fecha || fechaISO, fechaCalendario: fechaAjustada || new Date(fechaEntreno) });
                        fechaEntreno.setDate(fechaEntreno.getDate() + 7);
                      }
                    });
                  });
                });
              });
              const agendaGeneral = [...listaCalendario, ...eventosCalendario, ...entrenamientosCalendario]
                .sort((a, b) => a.fechaCalendario - b.fechaCalendario || a.horaAgenda.localeCompare(b.horaAgenda));
              const agendaFiltrada = agendaGeneral.filter(item => calendarioFiltroTipo === 'todos' || item.tipoAgenda === (calendarioFiltroTipo === 'partidos' ? 'partido' : calendarioFiltroTipo === 'entrenamientos' ? 'entrenamiento' : 'evento'));
              const formatoFechaCalendario = fecha => fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
              const etiquetasEventoCalendario = { reunion: 'Reunión', amistoso:'Amistoso', torneo: 'Torneo', convivencia: 'Convivencia', excursion: 'Excursión', celebracion: 'Celebración', otro: 'Evento del club' };
              const claveFechaCalendario = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
              const inicioMesCalendario = new Date(calendarioMesVisible.getFullYear(), calendarioMesVisible.getMonth(), 1);
              const desplazamientoMesCalendario = (inicioMesCalendario.getDay() + 6) % 7;
              const resumenMesCalendario = agendaFiltrada.filter(item => item.fechaCalendario.getFullYear() === calendarioMesVisible.getFullYear() && item.fechaCalendario.getMonth() === calendarioMesVisible.getMonth());
              const diasMesCalendario = new Date(calendarioMesVisible.getFullYear(), calendarioMesVisible.getMonth() + 1, 0).getDate();
              const totalCeldasCalendario = Math.ceil((desplazamientoMesCalendario + diasMesCalendario) / 7) * 7;
              const celdasCalendario = Array.from({ length: totalCeldasCalendario }, (_, indice) => {
                const numeroDia = indice - desplazamientoMesCalendario + 1;
                return numeroDia >= 1 && numeroDia <= diasMesCalendario
                  ? new Date(calendarioMesVisible.getFullYear(), calendarioMesVisible.getMonth(), numeroDia)
                  : null;
              });
              const eventosDiaCalendario = agendaFiltrada.filter(item => claveFechaCalendario(item.fechaCalendario) === calendarioDiaSeleccionado);
              const fechaSeleccionadaCalendario = parsearFechaCalendario(calendarioDiaSeleccionado);
              const mesMinimoCalendario = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
              const cambiarMesCalendario = desplazamiento => {
                const nuevoMes = new Date(calendarioMesVisible.getFullYear(), calendarioMesVisible.getMonth() + desplazamiento, 1);
                setCalendarioMesVisible(nuevoMes);
                setCalendarioDiaSeleccionado(claveFechaCalendario(nuevoMes));
              };
              const nombreTipoAgenda = item => item.tipoAgenda === 'partido' ? 'Partido' : item.tipoAgenda === 'entrenamiento' ? 'Entrenamiento' : (etiquetasEventoCalendario[item.tipo] || 'Evento');
              const colorTipoAgenda = item => item.tipoAgenda === 'partido' ? '#f4d36a' : item.tipoAgenda === 'entrenamiento' ? '#7dd3fc' : '#86efac';
              const siglaTipoAgenda = item => item.tipoAgenda === 'partido' ? 'P.' : item.tipoAgenda === 'entrenamiento' ? 'E.' : 'EV';
              const etiquetaCategoriaAgenda = item => {
                const categoria = String(item.categoria || '').trim();
                if (!categoria) return 'Club';
                const normal = categoria.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
                if (normal.includes('benjamin')) return 'Benj.';
                if (normal.includes('alevin')) return 'Alev.';
                if (normal.includes('juvenil')) return 'Juv.';
                if (normal.includes('valenta') || normal.includes('femenino')) return 'Val.';
                return categoria.length > 6 ? categoria.slice(0, 5) + '.' : categoria;
              };
              return (
                <>
                {entrenamientoEditando && <div role="dialog" aria-modal="true" aria-labelledby="editar-entrenamiento-titulo" style={{ position: 'fixed', inset: 0, zIndex: 10040, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, background: 'rgba(5,12,25,.88)', backdropFilter: 'blur(5px)' }}>
                  <form onSubmit={guardarEdicionEntrenamiento} className="card" style={{ width: '100%', maxWidth: 420, padding: 18, display: 'grid', gap: 12, border: '1px solid rgba(202,170,53,.55)', background: '#0b2038' }}>
                    <div id="editar-entrenamiento-titulo" className="info-card-title"><Pencil size={17} /> Editar entrenamiento</div>
                    <div className="info-card-sub">{entrenamientoEditando.categoria}{entrenamientoEditando.lugar ? ` · ${entrenamientoEditando.lugar}` : ''}</div>
                    <label style={{ display: 'grid', gap: 5, color: '#fff', fontSize: 13, fontWeight: 700 }}>Nuevo día<ClubDate  required value={entrenamientoEditando.fecha} onChange={e => setEntrenamientoEditando(v => ({ ...v, fecha: e.target.value }))} /></label>
                    <label style={{ display: 'grid', gap: 5, color: '#fff', fontSize: 13, fontWeight: 700 }}>Nuevo horario<input type="text" required placeholder="18:00 - 19:00" value={entrenamientoEditando.horario} onChange={e => setEntrenamientoEditando(v => ({ ...v, horario: e.target.value }))} /></label>
                    <div style={{ display: 'flex', gap: 9, justifyContent: 'flex-end', flexWrap: 'wrap' }}><button type="button" className="btn-rsvp no" disabled={guardandoEntrenamiento} onClick={() => setEntrenamientoEditando(null)}>Cancelar</button><button type="submit" className="btn-primary" disabled={guardandoEntrenamiento}>{guardandoEntrenamiento ? 'Guardando…' : 'Guardar cambios'}</button></div>
                  </form>
                </div>}
                <div className="card" style={{ padding: 13, border: '1px solid rgba(202,170,53,.34)', borderRadius: 14, background: 'rgba(8,28,52,.88)' }}>
                <div className="info-card-title" style={{ marginBottom: 9 }}>Consultar calendario</div>
                <div className="category-bar section-switcher calendario-filtros-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 7, alignItems: 'center' }}>
                  <button type="button" className={`category-pill ${calendarioCategoriaFiltro === 'todo' ? 'active' : ''}`} aria-pressed={calendarioCategoriaFiltro === 'todo'} onClick={() => setCalendarioCategoriaFiltro('todo')} style={{ gridColumn: '1 / span 2', gridRow: 1, width: '100%', minWidth: 0, justifyContent: 'center' }}>Todo el club</button>
                  {CATEGORIAS_VISIBLES_CLUB.map((cat, indice) => (
                    <button key={cat} type="button" className={`category-pill ${normalizarCategoria(calendarioCategoriaFiltro) === normalizarCategoria(cat) ? 'active' : ''}`} aria-pressed={normalizarCategoria(calendarioCategoriaFiltro) === normalizarCategoria(cat)} onClick={() => setCalendarioCategoriaFiltro(cat)} style={{ gridColumn: indice === 0 ? '3 / span 2' : indice === 1 ? '5 / span 2' : indice === 2 ? '2 / span 2' : '4 / span 2', gridRow: indice < 2 ? 1 : 2, width: '100%', minWidth: 0, justifyContent: 'center' }}>
                      {String(cat).toLowerCase().includes('valenta') ? <><span className="valenta-symbol signo-mujer" aria-hidden="true">♀</span><span>Valenta</span></> : <TextoConSignoGenero texto={cat} colorTexto={normalizarCategoria(calendarioCategoriaFiltro) === normalizarCategoria(cat) ? '#f4d36a' : '#e2e8f0'} colorMasculino={normalizarCategoria(calendarioCategoriaFiltro) === normalizarCategoria(cat) ? '#f4d36a' : '#e2e8f0'} />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="calendario-club" style={{ display: 'grid', gap: 14, marginTop: 14 }}>
                  <section className="card contraste-agenda-avisos" style={{ padding: 16, border: '1px solid rgba(202,170,53,.34)', borderRadius: 16, background: 'rgba(8,28,52,.88)' }}>
                    <div className="info-card-title"><Calendar size={18} /> Agenda próxima: {calendarioCategoriaFiltro === 'todo' ? 'Todo el club' : calendarioCategoriaFiltro}</div>
                    <p className="info-card-sub">{calendarioCategoriaFiltro === 'todo' ? 'Partidos de Benjamín, Alevín, Juvenil y Valenta, junto con entrenamientos y eventos publicados del club.' : `Partidos, entrenamientos y eventos de ${calendarioCategoriaFiltro}.`} Todo ordenado por fecha y hora.</p>
                    <div className="category-bar section-switcher" style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 10 }}>
                      {[
                        { value: 'todos', label: 'Todo' },
                        { value: 'partidos', label: 'Partidos' },
                        { value: 'entrenamientos', label: 'Entrenos' },
                        { value: 'eventos', label: 'Eventos' }
                      ].map(opcion => (
                        <button key={opcion.value} type="button" className={`category-pill ${calendarioFiltroTipo === opcion.value ? 'active' : ''}`}
                          aria-label={opcion.value === 'entrenamientos' ? 'Entrenamientos' : opcion.label} aria-pressed={calendarioFiltroTipo === opcion.value}
                          onClick={() => setCalendarioFiltroTipo(opcion.value)}>{opcion.label}</button>
                      ))}
                    </div>
                    <div className="edit-aviso-actions" style={{ marginTop: 10 }}>
                      <button type="button" className={`btn-rsvp ${calendarioVista === 'mes' ? 'active' : ''}`} aria-pressed={calendarioVista === 'mes'} onClick={() => setCalendarioVista('mes')}>Vista mensual</button>
                      <button type="button" className={`btn-rsvp ${calendarioVista === 'lista' ? 'active' : ''}`} aria-pressed={calendarioVista === 'lista'} onClick={() => setCalendarioVista('lista')}>Ver agenda</button>
                    </div>
                    {calendarioVista === 'mes' ? (
                      <div style={{ marginTop: 12 }}>
                        <div style={{display:'flex',justifyContent:'center',marginBottom:8}}><button type="button" className="btn-rsvp" onClick={()=>{setCalendarioMesVisible(new Date(hoy.getFullYear(),hoy.getMonth(),1));setCalendarioDiaSeleccionado(claveFechaCalendario(hoy));}}>Hoy</button></div>
                        <div style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:10,marginBottom:10,fontSize:12}}><span style={{flexBasis:'100%',textAlign:'center'}}>Actividades pendientes del mes</span>{['partido','entrenamiento','evento'].map(tipo=><span key={tipo} style={{color:colorTipoAgenda({tipoAgenda:tipo})}}>{resumenMesCalendario.filter(item=>item.tipoAgenda===tipo).length} {tipo==='partido'?'Partidos':tipo==='entrenamiento'?'Entrenamientos':'Eventos'}</span>)}</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
                          <button type="button" className="btn-rsvp" aria-label="Mes anterior" disabled={calendarioMesVisible <= mesMinimoCalendario} onClick={() => cambiarMesCalendario(-1)} style={{ minWidth: 42 }}>‹</button>
                          <strong style={{ color: '#f4d36a', textTransform: 'capitalize', textAlign: 'center' }}>{calendarioMesVisible.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</strong>
                          <button type="button" className="btn-rsvp" aria-label="Mes siguiente" onClick={() => cambiarMesCalendario(1)} style={{ minWidth: 42 }}>›</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, marginBottom: 5 }}>
                          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((dia, indice) => (
                            <div key={dia + indice} style={{ textAlign: 'center', color: '#f4d36a', fontSize: 12, fontWeight: 850, padding: '5px 0' }}>{dia}</div>
                          ))}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4 }}>
                          {celdasCalendario.map((fecha, indice) => {
                            if (!fecha) return <div key={`vacio-${indice}`} style={{ minHeight: 66 }} />;
                            const clave = claveFechaCalendario(fecha);
                            const itemsDia = agendaFiltrada.filter(item => claveFechaCalendario(item.fechaCalendario) === clave);
                            const seleccionado = calendarioDiaSeleccionado === clave;
                            const hoyCalendario = claveFechaCalendario(hoy) === clave;
                            const itemsVisiblesDia = itemsDia;
                            return (
                              <button key={clave} type="button" onClick={() => setCalendarioDiaSeleccionado(clave)} aria-pressed={seleccionado}
                                style={{ minWidth: 0, minHeight: 94, padding: '5px 2px', borderRadius: 9, border: seleccionado ? '2px solid #f4d36a' : hoyCalendario ? '1px solid #7dd3fc' : '1px solid rgba(255,255,255,.13)', background: seleccionado ? 'rgba(202,170,53,.22)' : 'rgba(255,255,255,.045)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', gap: 4 }}>
                                <span style={{ fontSize: 13, fontWeight: seleccionado || hoyCalendario ? 900 : 650, color: seleccionado ? '#f4d36a' : '#fff' }}>{fecha.getDate()}</span>
                                {itemsVisiblesDia.map((item, itemIndice) => {
                                  const colorActividad = colorTipoAgenda(item);
                                  return (
                                    <span key={item.id || `${clave}-actividad-${itemIndice}`} title={`${nombreTipoAgenda(item)} · ${item.categoria || 'Todo el club'}`}
                                      style={{ display: 'block', width: '100%', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderRadius: 4, padding: '2px 1px', background: item.tipoAgenda === 'partido' ? 'rgba(244,211,106,.18)' : item.tipoAgenda === 'entrenamiento' ? 'rgba(125,211,252,.18)' : 'rgba(134,239,172,.16)', color: colorActividad, fontSize: 10, lineHeight: 1.2, fontWeight: 900, textAlign: 'center' }}>
                                      {siglaTipoAgenda(item)}
                                    </span>
                                  );
                                })}

                              </button>
                            );
                          })}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10, fontSize: 10, color: 'rgba(255,255,255,.86)' }}>
                          <span><strong style={{ color: '#f4d36a' }}>P.</strong> Partido</span>
                          <span><strong style={{ color: '#7dd3fc' }}>E.</strong> Entrenamiento</span>
                          <span><strong style={{ color: '#86efac' }}>EV</strong> Evento</span>
                          <span>Pulsa un día para consultar todas las actividades y categorías.</span>
                        </div>
                        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,.12)' }}>
                          <div style={{ color: '#f4d36a', fontWeight: 850, textTransform: 'capitalize', marginBottom: 9 }}>
                            {fechaSeleccionadaCalendario ? formatoFechaCalendario(fechaSeleccionadaCalendario) : 'Día seleccionado'}
                          </div>
                          {eventosDiaCalendario.length === 0 ? (
                            <div className="empty-state-card">No hay actividades programadas para este día.</div>
                          ) : (
                            <div style={{ display: 'grid', gap: 7 }}>
                              {eventosDiaCalendario.map((item, indice) => (
                                <div key={item.id || `dia-${indice}`} style={{ borderRadius: 10, padding: 10, background: 'rgba(255,255,255,.055)', borderLeft: `3px solid ${item.tipoAgenda === 'partido' ? '#f4d36a' : item.tipoAgenda === 'entrenamiento' ? '#7dd3fc' : '#86efac'}` }}>
                                  <div style={{ fontSize: 10, fontWeight: 850, color: '#f4d36a' }}>{nombreTipoAgenda(item)}{item.categoria ? ` · ${item.categoria}` : ''}</div>
                                  <div style={{ color: '#fff', fontWeight: 750, marginTop: 3 }}>{item.tipoAgenda === 'partido' ? `${item.local || NOMBRE_CLUB_APP} - ${item.visitante || item.rival || 'Rival por confirmar'}` : item.titulo || `Entrenamiento · ${item.categoria || ''}`}</div>
                                  <div style={{ color: 'rgba(255,255,255,.8)', fontSize: 12, marginTop: 3 }}>{item.horario || item.hora || 'Hora pendiente'}{item.lugar ? ` · ${item.lugar}` : ''}</div>
                                  {item.tipoAgenda === 'entrenamiento' && ['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || '')) && <div className="edit-aviso-actions" style={{ marginTop: 9, justifyContent: 'flex-end' }}><button type="button" className="btn-rsvp" onClick={() => abrirEdicionEntrenamiento(item)}><Pencil size={14} /> Editar</button></div>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : agendaFiltrada.length === 0 ? (
                      <div className="empty-state-card" style={{ marginTop: 10 }}>No hay próximos partidos, entrenamientos ni eventos con fecha confirmada.</div>
                    ) : (
                      <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
                        {agendaFiltrada.map((item, idx) => {
                          const fechaTexto = formatoFechaCalendario(item.fechaCalendario);
                          if (item.tipoAgenda === 'partido') {
                            const local = String(item.local || (String(item.condicion || '').toLowerCase() === 'local' ? NOMBRE_CLUB_APP : item.rival || 'Rival por confirmar'));
                            const visitante = String(item.visitante || (String(item.condicion || '').toLowerCase() === 'local' ? item.rival || 'Rival por confirmar' : NOMBRE_CLUB_APP));
                            const condicionCalendario = String(item.condicion || (local === NOMBRE_CLUB_APP ? 'Local' : 'Visitante'));
                            const asistenciaCalendario = item.asistencia && typeof item.asistencia === 'object' ? item.asistencia : {};
                            const claveUsuarioCalendario = perfil?.gestionProfileId
                              ? `gestion:${perfil.gestionProfileId}`
                              : auth.currentUser?.uid
                                ? `uid:${auth.currentUser.uid}`
                                : (miClavePerfil || 'usuario_actual');
                            const miEstadoCalendario = asistenciaCalendario?.[claveUsuarioCalendario]?.estado || asistenciaCalendario?.[miClavePerfil]?.estado || '';
                            const confirmadosCalendario = Object.values(asistenciaCalendario).filter(v => v && typeof v === 'object' && v.estado === 'si').length;
                            const pabellonCalendario = extraerPabellonSeleccionado(item) || String(item.pabellon || '').trim();
                            const urlMapaCalendario = construirUrlGoogleMapsPartido(
                              pabellonCalendario,
                              item.urlMapa || obtenerUbicacionConocidaFfcv(item.categoria || categoriaActiva, item.fecha)?.urlMapa || ''
                            ) || construirUrlGoogleMapsPartido(pabellonCalendario);
                            return (
                              <article key={item.id || `agenda-partido-${idx}`} className="partido-card" style={{ padding: 13, borderRadius: 13 }}>
                                <div className="tag"><span style={{ color: '#000000', WebkitTextFillColor: '#000000', fontWeight: 900, opacity: 1, visibility: 'visible' }}>{String(item.categoria || 'Partido').trim()}</span> · Partido · {condicionCalendario.toUpperCase()}</div>
                                <div style={{ color: '#f4d36a', fontWeight: 800, textTransform: 'capitalize', marginTop: 8 }}>{fechaTexto}</div>
                                <div className="partido-equipos" style={{ marginTop: 8 }}>
                                  <div className={`partido-equipo partido-equipo-local ${esNombreEquipoAltamira(local) ? 'partido-equipo-club' : ''}`}>{local}</div>
                                  <div className="partido-centro"><strong>{item.hora || 'Hora pendiente'}</strong></div>
                                  <div className={`partido-equipo partido-equipo-visitante ${esNombreEquipoAltamira(visitante) ? 'partido-equipo-club' : ''}`}>{visitante}</div>
                                </div>
                                <div className="info-card-sub" style={{ marginTop: 8 }}>
                                  {urlMapaCalendario && (
                                    <a className="calendario-maps-link" href={urlMapaCalendario} target="_blank" rel="noopener noreferrer">
                                      📍 PINCHA AQUI PARA IR AL PARTIDO
                                    </a>
                                  )}
                                </div>
                                {sesionIniciada && perfil?.rol === 'Jugador' && !perfil?.gestionProfileId && perfil?.authUid && item.id && <MiConvocatoriaPartido key={perfil.authUid+':'+item.id} uid={perfil.authUid} partidoId={item.id} />}
                                <div className="edit-aviso-actions" style={{ marginTop: 10 }}>
                                  <button type="button" className={`btn-rsvp yes ${miEstadoCalendario === 'si' ? 'active' : ''}`} style={{background:'rgba(22,163,74,.22)',color:'#86efac',WebkitTextFillColor:'#86efac',borderColor:'#4ade80'}}
                                    onClick={() => marcarAsistenciaPartido(item.id, 'si')}>Asisto</button>
                                  <button type="button" className={`btn-rsvp no ${miEstadoCalendario === 'no' ? 'active' : ''}`} style={{background:'rgba(220,38,38,.22)',color:'#fca5a5',WebkitTextFillColor:'#fca5a5',borderColor:'#f87171'}}
                                    onClick={() => marcarAsistenciaPartido(item.id, 'no')}>No asisto</button>
                                  <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 'auto' }}>
                                    Confirmados: {confirmadosCalendario}
                                  </span>
                                </div>
                              </article>
                            );
                          }
                          if (item.tipoAgenda === 'entrenamiento') {
                            const urlMapaEntreno = construirUrlGoogleMapsPartido(item.lugar);
                            return (
                              <article key={item.id} className="partido-card" style={{ padding: 13, borderRadius: 13, borderLeft: '4px solid #7dd3fc' }}>
                                <div className="tag">🏃 ENTRENAMIENTO · {item.categoria}</div>
                                <div style={{ color: '#f4d36a', fontWeight: 800, textTransform: 'capitalize', marginTop: 8 }}>{fechaTexto}</div>
                                <div style={{ fontWeight: 850, marginTop: 6 }}>{item.titulo}</div>
                                <div style={{ color: '#fff', marginTop: 5 }}>🕒 {item.horario}</div>
                                {item.lugar && (
                                  <div className="info-card-sub" style={{ marginTop: 7 }}>
                                    <a className="calendario-maps-link" href={urlMapaEntreno} target="_blank" rel="noopener noreferrer">
                                      📍 {item.lugar} · CÓMO LLEGAR
                                    </a>
                                  </div>
                                )}
                                {['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || '')) && <div className="edit-aviso-actions" style={{ marginTop: 10, justifyContent: 'flex-end' }}><button type="button" className="btn-rsvp" onClick={() => abrirEdicionEntrenamiento(item)}><Pencil size={14} /> Editar</button></div>}
                              </article>
                            );
                          }
                          return (
                            <article key={item.id || `agenda-evento-${idx}`} className="partido-card" style={{ padding: 13, borderRadius: 13 }}>
                              <div className="tag">{etiquetasEventoCalendario[item.tipo] || 'Evento del club'}</div>
                              <div style={{ color: '#f4d36a', fontWeight: 800, textTransform: 'capitalize', marginTop: 8 }}>{fechaTexto}{item.hora ? ' · ' + item.hora : ''}</div>
                              <div style={{ fontWeight: 800, marginTop: 6 }}>{item.titulo || 'Evento del club'}</div>
                              {item.lugar && (
                                <div className="info-card-sub" style={{ marginTop: 5 }}>
                                  {String(item.tipo || '').toLowerCase() === 'torneo' ? (
                                    <a
                                      className="calendario-maps-link"
                                      href={construirUrlGoogleMapsPartido(item.lugar)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      📍 PINCHA AQUI PARA IR AL TORNEO
                                    </a>
                                  ) : (
                                    <>📍 {item.lugar}</>
                                  )}
                                </div>
                              )}
                              {item.descripcion && <div style={{ marginTop: 7, whiteSpace: 'pre-wrap' }}>{item.descripcion}</div>}
                              {!item.origenDeportivo&&['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || '')) && (
                                <div className="edit-aviso-actions" style={{ marginTop: 10, justifyContent: 'flex-end' }}>
                                  <button type="button" className="btn-rsvp no" onClick={() => moverEventoPapeleraClub(item)}>
                                    <Trash2 size={14} /> Enviar a papelera
                                  </button>
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                  <section className="card contraste-agenda-avisos" style={{ padding: 16, border: '1px solid rgba(202,170,53,.34)', borderRadius: 16, background: 'rgba(8,28,52,.88)' }}>
                    <div className="info-card-title"><Calendar size={18} /> Publicar evento del club</div>
                    <p className="info-card-sub">Directiva y entrenadores pueden añadir reuniones, torneos, convivencias, excursiones y celebraciones. Los eventos se comparten con todos los usuarios del club.</p>
                    {puedePublicarAvisos && ['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || '')) && (
                      <form onSubmit={guardarEventoClub} style={{ display: 'grid', gap: 9, marginTop: 12 }}>
                        <input required maxLength={90} placeholder="Nombre del evento *" value={nuevoEventoClub.titulo} onChange={e => setNuevoEventoClub(v => ({ ...v, titulo: e.target.value }))} />
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 9 }}>
                          <ClubSelect value={nuevoEventoClub.tipo} onChange={e => setNuevoEventoClub(v => ({ ...v, tipo: e.target.value }))}>
                            <option value="otro">Otro evento</option><option value="reunion">Reunión</option><option value="torneo">Torneo</option><option value="convivencia">Convivencia</option><option value="excursion">Excursión</option><option value="celebracion">Celebración</option>
                          </ClubSelect>
                          <ClubDate  required value={nuevoEventoClub.fecha} onChange={e => setNuevoEventoClub(v => ({ ...v, fecha: e.target.value }))} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 9 }}>
                          <input type="time" aria-label="Hora del evento" value={nuevoEventoClub.hora} onChange={e => setNuevoEventoClub(v => ({ ...v, hora: e.target.value }))} />
                          <input maxLength={140} placeholder="Lugar" value={nuevoEventoClub.lugar} onChange={e => setNuevoEventoClub(v => ({ ...v, lugar: e.target.value }))} />
                        </div>
                        <textarea rows="2" maxLength={600} placeholder="Descripción o información adicional" value={nuevoEventoClub.descripcion} onChange={e => setNuevoEventoClub(v => ({ ...v, descripcion: e.target.value }))} />
                        <button type="submit" className="btn-primary" disabled={guardandoEventoClub}>{guardandoEventoClub ? 'Publicando…' : 'Publicar evento'}</button>
                      </form>
                    )}
                    {errorEventosClub && <div className="empty-state-card" style={{ marginTop: 10 }}>{errorEventosClub}</div>}
                    <button type="button" className="btn-rsvp" style={{ marginTop: 10 }} onClick={cargarEventosClub} disabled={cargandoEventosClub}>
                      <RefreshCw size={14} /> {cargandoEventosClub ? 'Actualizando…' : 'Actualizar agenda'}
                    </button>
                    {['directiva', 'dani', 'sergio'].includes(String(perfil?.gestionProfileId || '')) && (
                      <div style={{ marginTop: 12 }}>
                        <button type="button" className="btn-rsvp" style={{ width: '100%' }} onClick={() => {
                          const abrir = !papeleraEventosAbierta;
                          setPapeleraEventosAbierta(abrir);
                          if (abrir) cargarPapeleraEventosClub();
                        }}>
                          <Trash2 size={15} /> Papelera de eventos ({eventosPapeleraClub.length})
                        </button>
                        {papeleraEventosAbierta && (
                          <div style={{ display: 'grid', gap: 9, marginTop: 10 }}>
                            {cargandoPapeleraEventos ? (
                              <div className="empty-state-card">Cargando papelera…</div>
                            ) : eventosPapeleraClub.length === 0 ? (
                              <div className="empty-state-card">La papelera está vacía.</div>
                            ) : eventosPapeleraClub.map(evento => (
                              <article key={evento.id} className="partido-card" style={{ padding: 12, borderRadius: 12 }}>
                                <div style={{ fontWeight: 800 }}>{evento.titulo || 'Evento del club'}</div>
                                <div className="info-card-sub" style={{ marginTop: 4 }}>{evento.fecha || ''}{evento.hora ? ' · ' + evento.hora : ''}</div>
                                <div className="edit-aviso-actions" style={{ marginTop: 9 }}>
                                  <button type="button" className="btn-rsvp yes" onClick={() => restaurarEventoPapeleraClub(evento)}>Restaurar</button>
                                  <button type="button" className="btn-rsvp no" onClick={() => eliminarDefinitivamenteEventoClub(evento)}>Eliminar definitivamente</button>
                                </div>
                              </article>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                  <section className="card" style={{ padding: 16, border: '1px solid rgba(202,170,53,.34)', borderRadius: 16, background: 'rgba(8,28,52,.88)' }}>
                    <div className="info-card-title"><Calendar size={18} /> Horarios semanales de entrenamientos</div>
                    <p className="info-card-sub">Horarios generales publicados actualmente en la sección El club.</p>
                    <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                      {ENTRENOS.map(sede => (
                        <div key={sede.sede} style={{ borderLeft: '3px solid #CAAA35', paddingLeft: 12 }}>
                          <div style={{ color: '#f4d36a', fontWeight: 800, marginBottom: 7 }}>{sede.sede}</div>
                          {sede.grupos.map(grupo => (
                            <div key={grupo.dias} style={{ marginBottom: 9 }}>
                              <div style={{ fontWeight: 800, marginBottom: 5 }}>{grupo.dias}</div>
                              {grupo.sesiones.map(sesion => (
                                <div key={sesion.categoria} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
                                  <span>{sesion.categoria}</span><strong style={{ whiteSpace: 'nowrap', color: '#f4d36a' }}>{sesion.horario}</strong>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
                </>
              );
            })()}
          </div>
        )}

        {tab === 'liga' && (
          <div>
            <div className="section-header club-themed-header">
              <h2 className="section-title"><Trophy size={19} /> Clasificación y Goles</h2>
            </div>

            {renderSelectorCategorias('liga-category-switcher')}

            <div className="subtabs section-switcher">
              <button className={`subtab ${ligaSubtab === 'tabla' ? 'active' : ''}`} onClick={() => setLigaSubtab('tabla')}>
                Tabla de Liga
              </button>
              <button className={`subtab ${ligaSubtab === 'goles' ? 'active' : ''}`} onClick={() => setLigaSubtab('goles')}>
                Pichichi Altamira
              </button>
              <button className={`subtab ${ligaSubtab === 'top3' ? 'active' : ''}`} onClick={() => setLigaSubtab('top3')}>
                Top 5 por equipo
              </button>
            </div>

            {ligaSubtab === 'tabla' && (
              <TablaClasificacionFFCV filas={clasificacionesPorCategoria[normalizarCategoria(categoriaActiva)] || []} />
            )}

            {ligaSubtab === 'top3' && (
              <section style={{ display: 'grid', gap: 12 }}>
                <div className="card" style={{ padding: 15, border: '1px solid rgba(202,170,53,.4)', background: 'linear-gradient(145deg,#123252,#0b1c31)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div className="info-card-title"><Trophy size={17} /> Top 5 de goleadores por equipo</div>
                      <p className="info-card-sub" style={{ marginBottom: 0 }}>
                        {categoriaActiva} · todas las jornadas disponibles · actas oficiales FFCV.
                      </p>
                    </div>
                    <button type="button" className="btn-rsvp" onClick={() => sincronizarTodasJornadasResultadosFfcv(categoriaActiva, true)} disabled={sincronizandoResultadosFfcv}>
                      <RefreshCw size={15} /> {sincronizandoResultadosFfcv ? 'Consultando…' : 'Actualizar actas'}
                    </button>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,.78)', fontSize: 11, margin: '10px 0 0' }}>
                    Solo se suman los goles que cuadran con el marcador del acta. Los empates en el quinto puesto se incluyen.
                  </p>
                </div>

                {sincronizandoResultadosFfcv && (
                  <div className="card" role="status" style={{padding:14,background:'#102944',border:'1px solid #b99a50',borderRadius:14}}>
                    <div style={{fontWeight:800,color:'#e9c873',marginBottom:8}}>Actualizando actas de {progresoRankingActas?.categoria || 'la categoría en curso'}</div>
                    {progresoRankingActas && <><div style={{fontSize:12,color:'#fff'}}>Jornada {progresoRankingActas.jornada} de {progresoRankingActas.total}</div><progress aria-label="Jornada en revisión" value={progresoRankingActas.jornada} max={progresoRankingActas.total} style={{width:'100%',height:10,accentColor:'#e9c873'}}/></>}
                    <p style={{fontSize:12,color:'#e2e8f0',margin:'7px 0 0'}}>Los datos disponibles de {categoriaActiva} siguen visibles.</p>
                  </div>
                )}

                {!sincronizandoResultadosFfcv && top5GoleadoresLiga.length === 0 && (
                  <div className="card empty-state-card">
                    No hay equipos ni actas cargadas para esta categoría. Pulsa «Actualizar actas» para volver a consultar la competición oficial.
                  </div>
                )}

                <style>{`
                  .ranking-gol-equipo{overflow:hidden;padding:0!important;background:linear-gradient(145deg,#173b60,#0a1b30)!important;border:1px solid #aa925b!important;border-radius:17px!important;color:#fff}
                  .ranking-gol-equipo.ranking-altamira{border:2px solid #e4c36e!important}
                  .ranking-gol-equipo summary{display:flex;align-items:center;gap:10px;padding:15px;cursor:pointer;list-style:none;color:#fff!important}
                  .ranking-gol-equipo summary::-webkit-details-marker{display:none}
                  .ranking-gol-equipo summary::after{content:'⌄';font-size:21px;color:#e4c36e;flex-shrink:0}
                  .ranking-gol-equipo[open] summary::after{transform:rotate(180deg)}
                  .ranking-gol-equipo .ranking-nombre-equipo{font-size:15px;font-weight:800;line-height:1.35;overflow-wrap:anywhere;color:#fff!important}
                  .ranking-gol-equipo.ranking-altamira .ranking-nombre-equipo{color:#f4d36a!important}
                  .ranking-gol-equipo .ranking-categoria{display:block;color:#b9c9dd!important;font-size:10px;letter-spacing:.07em;margin-top:3px}
                  .ranking-gol-equipo .ranking-cuerpo{display:grid;gap:8px;padding:0 12px 13px}
                  .ranking-gol-equipo .ranking-fila{min-width:0;background:#ffffff0b;border:1px solid #ffffff13;border-radius:12px;padding:10px}
                  .ranking-gol-equipo .ranking-fila-lider{background:linear-gradient(120deg,#bb9b4b22,#ffffff08);border:1px solid #e4c36e80;padding:13px 10px}
                  .ranking-gol-equipo .ranking-fila-main{display:flex;align-items:center;gap:9px}
                  .ranking-gol-equipo .ranking-pos{display:grid;place-items:center;flex:0 0 29px;height:29px;border:1px solid currentColor;border-radius:50%;font-weight:900;font-size:13px;background:#0a1b30}
                  .ranking-gol-equipo .ranking-nombre-jugador{min-width:0;flex:1;font-size:14px;line-height:1.35;color:#fff!important;font-weight:700;overflow-wrap:anywhere}
                  .ranking-gol-equipo .ranking-cifra{display:grid;text-align:center;flex:0 0 49px;font-weight:900;font-size:21px;line-height:1.1;font-variant-numeric:tabular-nums}
                  .ranking-gol-equipo .ranking-cifra small{color:#cbd8e8!important;font-size:9px;letter-spacing:.06em;margin-top:3px}
                  .ranking-gol-equipo .ranking-barra{height:5px;border-radius:9px;background:#ffffff13;overflow:hidden;margin-top:9px}
                  .ranking-gol-equipo .ranking-barra>span{display:block;height:100%;border-radius:9px}
                  .ranking-gol-equipo .ranking-lider-label{display:flex;align-items:center;gap:5px;color:#f4d36a!important;font-size:10px;font-weight:800;letter-spacing:.08em;margin-bottom:8px}
                  .ranking-gol-equipo .ranking-lema{color:#e4c36e!important;text-align:center;font-size:11px;margin:6px 0 0;padding-top:10px;border-top:1px solid #e4c36e30}
                `}</style>
                {top5GoleadoresLiga.map((equipo) => {
                  const altamira=esNombreEquipoAltamira(equipo.equipo);
                  const maximo=equipo.goleadores[0]?.goles||0;
                  return <details key={normalizarCategoria(categoriaActiva)+'|'+normalizarCategoria(equipo.equipo)} className={`card ranking-gol-equipo ${altamira?'ranking-altamira':''}`} open={altamira||undefined}>
                    <summary>
                      {altamira?<img src="/escudo.png" alt="" style={{width:36,height:36,borderRadius:'50%',objectFit:'cover',flexShrink:0}}/>:<Trophy size={21} color="#e4c36e" style={{flexShrink:0}}/>}
                      <span style={{flex:1,minWidth:0}}><span className="ranking-nombre-equipo">{equipo.equipo}</span><small className="ranking-categoria">{categoriaActiva} · RANKING GOLEADOR</small></span>
                    </summary>
                    <div className="ranking-cuerpo">
                      {equipo.goleadores.length===0?<p className="info-card-sub">Sin goleadores identificados en las actas consultadas.</p>:equipo.goleadores.map((jugador,indice)=>{
                        const puesto=equipo.goleadores.findIndex(j=>j.goles===jugador.goles)+1;
                        const color=puesto===1?'#e9c36a':puesto===2?'#ced8e4':puesto===3?'#d9a475':'#a9bfd5';
                        return <div key={nombreRankingLiga(jugador.nombre).clave+'-'+indice} className={`ranking-fila ${puesto===1?'ranking-fila-lider':''}`}>
                          {puesto===1&&<div className="ranking-lider-label"><Trophy size={14}/> {equipo.goleadores.filter(j=>j.goles===maximo).length>1?'LIDERATO COMPARTIDO':'MÁXIMO GOLEADOR'}</div>}
                          <div className="ranking-fila-main">
                            <span className="ranking-pos" style={{color}} aria-label={`Puesto ${puesto}`}>{puesto}</span>
                            <span className="ranking-nombre-jugador">{jugador.nombre}</span>
                            <span className="ranking-cifra" style={{color}}>{jugador.goles}<small>{jugador.goles===1?'GOL':'GOLES'}</small></span>
                          </div>
                          <div className="ranking-barra" aria-hidden="true"><span style={{width:(maximo?jugador.goles/maximo*100:0)+'%',background:color}}/></div>
                        </div>;
                      })}
                      {altamira&&equipo.goleadores.length>0&&<p className="ranking-lema">Cada gol cuenta. Cada esfuerzo suma.</p>}
                    </div>
                  </details>;
                })}
              </section>
            )}

            {ligaSubtab === 'goles' && (
              <div>
                {goleadoresOrdenados.length === 0 ? (
                  <div className="card empty-state-card liga-goleador-card">Todavía no hay goles registrados en las actas de {categoriaActiva}.</div>
                ) : goleadoresOrdenados.map((j, idx) => (
                  <div key={j.id} className="card player-row liga-goleador-card">
                    <div className="player-info">
                      <div className="player-avatar-col">
                        <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={46} />
                        {j.dorsal && j.dorsal !== '0' && (
                          <span className="player-dorsal-label">#{j.dorsal}</span>
                        )}
                      </div>
                      <div>
                        <div className="player-name">
                          {idx + 1}º · {j.nombre}
                        </div>
                        <div className="player-sub">
                          <span style={{ color: String(j.categoria || '').includes('♀') ? '#f3a6c8' : String(j.categoria || '').includes('♂') ? '#8fd3ff' : '#ffffff', fontWeight: 700 }}>
                            <TextoConSignoGenero
                            texto={j.categoria}
                            colorTexto={String(j.categoria || '').includes('♀') ? '#f3a6c8' : String(j.categoria || '').includes('♂') ? '#8fd3ff' : '#ffffff'}
                            colorMasculino="#8fd3ff"
                            colorFemenino="#f3a6c8"
                          />
                          </span>
                          {puedeGestionarAlaYGoles && j.posicion && j.posicion !== 'Sin asignar' ? ` · ${j.posicion}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="goal-controls">
                      <span className="tag result"><Award size={12} className="goal-award-icon" /> {j.goles || 0}</span>
                      <span className="player-sub" style={{ textAlign: 'right' }}>{j.partidos} {j.partidos === 1 ? 'partido' : 'partidos'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'premios' && (
          <section className="medallas-club-section premios-navegacion" onClick={e=>{
            const enlace=e.target.closest?.('a[href^="#premios-"]');
            const id=enlace?.getAttribute('href')?.slice(1);
            if(id&&Object.prototype.hasOwnProperty.call(titulosVistaPremios,id)){
              e.preventDefault();abrirVistaPremios(id);
            }
          }}>
            <style>{`
              @media screen {
                .premios-navegacion{min-width:0}
                html body #root .premios-navegacion .premios-boton-actualizar{min-height:44px;background:#193c65!important;border:1px solid #caaa35!important;color:#fff!important;-webkit-text-fill-color:#fff!important;white-space:normal;overflow-wrap:anywhere;max-width:100%}
                .premios-navegacion #premios-navegacion-superior{scroll-margin-top:160px}
                html body #root .premios-navegacion .premios-menu-accion{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;width:100%;padding:10px 12px;border:1px solid #caaa35;border-radius:10px;background:#193c65!important;color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;font-weight:800;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}
                html body #root .premios-navegacion .premios-menu-accion:focus-visible{outline:2px solid #fff;outline-offset:3px}
              }
            `}</style>
                  <style>{`
                html body #root .medallas-ranking-lista .medallas-ranking-fila.medallas-ranking-fila.medallas-ranking-fila, html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila, html body #root .premios-retirados-panel .premios-retirados-toggle.premios-retirados-toggle.premios-retirados-toggle { background:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; background-color:#102b4e !important; background-image:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; color:#fff !important; -webkit-text-fill-color:#fff !important; border:1px solid #caaa35 !important; }
                html body #root .medallas-ranking-lista .medallas-ranking-fila.medallas-ranking-fila.medallas-ranking-fila *, html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila *, html body #root .premios-retirados-panel .premios-retirados-toggle.premios-retirados-toggle.premios-retirados-toggle * { color:#fff !important; -webkit-text-fill-color:#fff !important; }
                html body #root .medallas-ranking-lista .medallas-ranking-fila.medallas-ranking-fila.medallas-ranking-fila .premios-resumen-nombre, html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila .premios-retirados-nombre { color:#caaa35 !important; -webkit-text-fill-color:#caaa35 !important; }
                html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila .premios-retirados-etiqueta { background:#991b1b !important; color:#fff !important; -webkit-text-fill-color:#fff !important; }
              html body #root .premios-retirados-panel .premios-retirados-toggle.premios-retirados-toggle.premios-retirados-toggle span, html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila div, html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila strong, html body #root .premios-retirados-panel .premios-retirados-fila.premios-retirados-fila.premios-retirados-fila span:not(.premios-retirados-etiqueta), html body #root .medallas-ranking-lista .medallas-ranking-fila.medallas-ranking-fila.medallas-ranking-fila * { background:transparent !important; background-color:transparent !important; background-image:none !important; }

 @media screen {
 html body #root .medallas-club-section .medallas-galeria-tarjeta.medallas-galeria-tarjeta, html body #root .medallas-club-section .premios-guia-medallas.premios-guia-medallas {background:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; border:1px solid #caaa35 !important; color:#fff !important; -webkit-text-fill-color:#fff !important;}
 html body #root .medallas-club-section .medallas-galeria-tarjeta.medallas-galeria-tarjeta div, html body #root .medallas-club-section .premios-guia-medallas.premios-guia-medallas :is(ul,li,strong,p) {background:transparent !important; color:#fff !important; -webkit-text-fill-color:#fff !important; opacity:1 !important;}
 html body #root .medallas-club-section .medallas-galeria-tarjeta.medallas-galeria-tarjeta :is(.medallas-galeria-titulo,.medallas-galeria-jugador), html body #root .medallas-club-section .premios-guia-medallas.premios-guia-medallas strong {color:#caaa35 !important; -webkit-text-fill-color:#caaa35 !important;}
 }
 `}</style>
            <div id="premios-navegacion-superior" tabIndex={-1} style={{outline:'none'}}/>
            <div className="section-header club-themed-header" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}>
              <h2 className="section-title"><Award size={20}/> Premios y medallas</h2>
              {vistaPremios==='premios-gestion' && gestionPremiosVisible && (
                <button type="button" className="btn-primary" onClick={() => setMostrarFormularioMedalla(v => !v)}>
                  <Award size={16}/> {mostrarFormularioMedalla ? 'Cerrar' : 'Conceder medalla'}
                </button>
              )}
            </div>
            {vistaPremios!=='inicio'&&<div className="premios-no-print" style={{margin:'10px 0',display:'grid',gap:8}}>
              <button type="button" className="premios-menu-accion" onClick={()=>abrirVistaPremios('inicio')}>← Volver a Hall of Fame</button>
              <h3 style={{color:'#102b4e',margin:'4px 0',textAlign:'center'}}>{titulosVistaPremios[vistaPremios]}</h3>
            </div>}
            <React.Suspense fallback={<p role="status">Cargando Hall of Fame…</p>}>
              {['inicio','premios-misiones','premios-familia'].includes(vistaPremios)&&<PremiosHallOfFame temporada={medallasDatos.temporadaActual} vista={vistaPremios} onNavegar={abrirVistaPremios} puedeGestionar={gestionPremiosVisible}/>}
              {vistaPremios==='premios-colectivos'&&<PremiosColectivos resultados={resultadosFfcv} temporada={medallasDatos.temporadaActual} puedePrepararArenga={Boolean(puedePublicarAvisos)} puedeGestionarRetos={['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId||''))} plantillaRetos={plantilla} partidosRetos={partidosEstadisticos}/>}
              {vistaPremios==='premios-gestion'&&gestionPremiosVisible&&<VidaAltamira key={String(perfil.gestionProfileId)+'-'+medallasDatos.temporadaActual} temporadaActual={medallasDatos.temporadaActual} gestion plantilla={plantilla} partidos={partidosLista}/>}
            </React.Suspense>

            {vistaPremios==='premios-palmares'&&<React.Suspense fallback={<p>Cargando palmarés…</p>}><PalmaresAltamira key={medallasDatos.temporadaActual+'-'+String(perfil?.gestionProfileId||'jugador')} temporadaActual={medallasDatos.temporadaActual} puedeGestionar={gestionPremiosVisible}/></React.Suspense>}

            {vistaPremios==='premios-gestion' && gestionPremiosVisible && !medallasCargando && <div className="card" style={{padding:14,marginTop:12,background:'#102b55',color:'#fff'}}>
              <strong style={{color:'#f4d36a'}}>Resumen de reconocimientos cargados</strong>
              <p>Registros de reconocimientos: {medallasDatos.registros.length} · Logros automáticos: {medallasDatos.automaticas.length} · Jugadores en Hall of Fame: {medallasDatos.salonFama.length}</p>
              <small>Recuento de las listas recibidas; no suma premios ni acredita títulos oficiales.</small>
              <h4 style={{color:'#f4d36a'}}>Memoria anual · reconocimientos</h4>
              {(() => {
                const temporadas=new Map();
                for(const m of [...medallasDatos.registros,...medallasDatos.automaticas]){
                  const temporada=String(m.temporada||'Sin temporada');
                  const total=temporadas.get(temporada)||{activos:0,retirados:0};
                  total[m.archivado?'retirados':'activos']++;
                  temporadas.set(temporada,total);
                }
                return temporadas.size?[...temporadas.entries()].sort((a,b)=>b[0].localeCompare(a[0])).map(([temporada,total])=><p key={temporada}><strong>{temporada}</strong> · Registros activos: {total.activos} · Archivados: {total.retirados}</p>):<p>No hay reconocimientos cargados.</p>;
              })()}
              <small>Memoria parcial de las listas cargadas, no balance deportivo ni económico anual.</small>
            </div>}
            {vistaPremios==='premios-gestion' && mostrarFormularioMedalla && gestionPremiosVisible && (
              <form className="card directiva-area-form medallas-conceder-form" onSubmit={concederMedallaManual} style={{padding:14,marginTop:12}}>
                <style>{`.medallas-conceder-form > strong,.medallas-conceder-form label,.medallas-conceder-form .medallas-temporada-ayuda{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}.medallas-conceder-form .club-select-trigger,.medallas-conceder-form .club-select-trigger span,.medallas-conceder-form .club-select-placeholder{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}.medallas-conceder-form .club-select-option{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}`}</style>
                <strong style={{color:"#ffffff",WebkitTextFillColor:"#ffffff"}}>Conceder reconocimiento manual</strong>
                <label style={{color:"#ffffff",WebkitTextFillColor:"#ffffff"}}>Jugador o jugadora
                  <ClubSelect value={medallaJugadorId} onChange={e=>{setMedallaJugadorId(e.target.value);setMedallaPartidoId('');setDebutConfirmado(false);}} placeholder="Selecciona jugador/a">
                    <option value="">Selecciona jugador/a</option>
                    {plantilla.filter(j=>!esRolSinDorsal(j?.rol) && j?.nombre && j?.categoria).sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es')).map(j=><option key={j.id} value={j.id}>{j.nombre} · {String(j.categoria).replace(/[♂♀]/g,'').trim()}</option>)}
                  </ClubSelect>
                </label>
                <label style={{color:"#ffffff",WebkitTextFillColor:"#ffffff"}}>Medalla
                  <ClubSelect value={medallaCatalogoId} onChange={e=>{setMedallaCatalogoId(e.target.value);setMedallaPartidoId('');setDebutConfirmado(false);}}>
                    {CATALOGO_MEDALLAS.map(m=><option key={m.id} value={m.id}>{m.icono} {m.nombre} · {m.familia} · {m.modalidad==='directiva'?'Directiva':'Entrenador'}</option>)}
                  </ClubSelect>
                </label>
                {medallaPorPartido&&<label style={{color:"#ffffff",WebkitTextFillColor:"#ffffff"}}>Encuentro con acta oficial
                  <ClubSelect value={medallaPartidoId} onChange={e=>{setMedallaPartidoId(e.target.value);setDebutConfirmado(false);}} placeholder="Selecciona encuentro">
                    <option value="">Selecciona encuentro</option>
                    {(Array.isArray(partidosLista)?partidosLista:[]).filter(p=>p?.id&&p.codActa&&['jugado','jugados'].includes(p.estado)&&p.fuenteActa==='Acta oficial FFCV'&&normalizarCategoria(p.categoria)===normalizarCategoria(plantilla.find(j=>String(j.id)===String(medallaJugadorId))?.categoria)).map(p=><option key={p.id} value={String(p.id)}>{p.fecha} · {p.rival||p.local+' / '+p.visitante} · Acta {p.codActa}</option>)}
                  </ClubSelect>
                  <small>El servidor comprobará categoría, temporada y acta antes de guardar.</small>
                </label>}
                {['jugador-semana','jugador-mes','trofeo-vestuario-semanal'].includes(medallaCatalogoId)&&<p style={{fontSize:12,color:'#fff'}}>Se concede para la semana o mes actual en hora peninsular. El histórico se conserva; no se repite el mismo premio al mismo jugador dentro del periodo.</p>}
                {medallaCatalogoId==='legendario-debut-gol'&&<label style={{display:'block',color:'#fff'}}><input type="checkbox" checked={debutConfirmado} onChange={e=>setDebutConfirmado(e.target.checked)}/> He comprobado documentalmente que el encuentro corresponde al debut del jugador en el club y explico la evidencia en el motivo.</label>}
                {medallaCatalogoId==='legendario-tres-hattricks'&&<p style={{fontSize:12,color:'#fff'}}>Tres actas distintas de la temporada archivadas con al menos tres goles propios cada una.</p>}
                {medallaCatalogoId==='legendario-cinco-temporadas'&&<p style={{fontSize:12,color:'#fff'}}>Cinco temporadas distintas acreditadas mediante temporada completada.</p>}
                {medallaCatalogoId.startsWith('sorpresa-')&&<p style={{fontSize:12,color:'#fff'}}>El servidor comprueba el acta. Gol relámpago: minutos 0–2. Gol decisivo final: desde el minuto 35 en victoria federada por un gol. Los criterios son orientativos y requieren justificación.</p>}
                {medallaCatalogoId==='mejor-jugador-temporada'&&<p style={{fontSize:12,color:'#fff'}}>Balón de Oro: justifica aportación deportiva, evolución, compromiso y deportividad con al menos 30 caracteres.</p>}
                <label style={{color:"#ffffff",WebkitTextFillColor:"#ffffff"}}>Motivo del reconocimiento
                  <textarea value={medallaMotivo} onChange={e=>setMedallaMotivo(e.target.value)} maxLength={300} required placeholder="Explica qué esfuerzo, actitud o logro quieres reconocer." className="directiva-area-field" rows={3}/>
                </label>
                <div className="medallas-temporada-ayuda" style={{fontSize:11,color:"#ffffff",WebkitTextFillColor:"#ffffff"}}>Se guardará en la temporada {medallasDatos.temporadaActual}. El autor y la fecha quedarán registrados.</div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                  <button type="submit" className="btn-primary" disabled={guardandoMedalla}>{guardandoMedalla?'Guardando…':'Conceder medalla'}</button>
                  <button type="button" className="btn-rsvp" onClick={()=>setMostrarFormularioMedalla(false)}>Cancelar</button>
                </div>
              </form>
            )}

{['premios-reconocimientos','premios-gala','premios-fichas','premios-distinciones','premios-gestion'].includes(vistaPremios) && <>
            <div className="subtabs section-switcher" style={{marginTop:12}}>
              <button type="button" className={`subtab ${medallasTemporada==='actual'?'active':''}`} onClick={()=>setMedallasTemporada('actual')}>Temporada {medallasDatos.temporadaActual}</button>
              <button type="button" className={`subtab ${medallasTemporada==='todas'?'active':''}`} onClick={()=>setMedallasTemporada('todas')}>Histórico completo</button>
            </div>
            <div className="card" style={{marginTop:10,padding:12}}><div className="info-card-title">Consultar categoría</div><div className="category-bar section-switcher calendario-filtros-grid" style={{display:'grid',gridTemplateColumns:'repeat(6, minmax(0, 1fr))',gap:7,marginTop:10,alignItems:'center'}}>
              <button type="button" className={`category-pill ${medallasCategoria==='todo'?'active':''}`} aria-pressed={medallasCategoria==='todo'} onClick={()=>setMedallasCategoria('todo')} style={{gridColumn:'1 / span 2',gridRow:1,width:'100%',minWidth:0,justifyContent:'center'}}>Todo el club</button>
              {CATEGORIAS_VISIBLES_CLUB.map((cat,indice)=><button key={cat} type="button" className={`category-pill ${normalizarCategoria(medallasCategoria)===normalizarCategoria(cat)?'active':''}`} aria-pressed={normalizarCategoria(medallasCategoria)===normalizarCategoria(cat)} onClick={()=>setMedallasCategoria(cat)} style={{gridColumn:indice===0?'3 / span 2':indice===1?'5 / span 2':indice===2?'2 / span 2':'4 / span 2',gridRow:indice<2?1:2,width:'100%',minWidth:0,justifyContent:'center'}}><TextoConSignoGenero texto={cat}/></button>)}
            </div></div>

</>}
{vistaPremios==='premios-salon' && <>
            <section id="premios-salon" data-hall-destino tabIndex={-1} className="card altamira-salon-fama" style={{marginTop:14,padding:14,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',border:'1px solid rgba(202,170,53,.75)',color:'#ffffff'}}>
              <div style={{display:'flex',alignItems:'center',gap:9,flexWrap:'wrap'}}>
                <span style={{fontSize:28}}>🏛️</span>
                <div style={{minWidth:0,flex:1}}>
                  <h3 className="premios-texto-dorado" style={{color:'#f4d36a',margin:0,fontSize:19}}>Salón de la Fama</h3>
                  <p style={{color:'#e2e8f0',fontSize:12,margin:'4px 0 0'}}>Jugadores que han formado parte de la historia del Altamira y los reconocimientos que han recibido.</p>
                </div>
                <span className="premios-texto-dorado" style={{color:'#f4d36a',fontWeight:900,fontSize:13}}>{medallasDatos.salonFama.length} históricos</span>
              </div>
              {medallasDatos.salonFama.length ? (
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:9,marginTop:13}}>
                  {medallasDatos.salonFama.map(j=>{
                    const premios = Array.isArray(j.reconocimientos) ? j.reconocimientos : [];
                    return <article key={j.jugadorId} className="altamira-salon-fama-ficha" style={{background:'rgba(255,255,255,.97)',color:'#111827',borderRadius:11,padding:12,border:'1px solid rgba(202,170,53,.65)',minWidth:0}}>
                      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
                        <div style={{minWidth:0}}>
                          <strong style={{display:'block',fontSize:14,overflowWrap:'anywhere'}}>{j.nombre}</strong>
                          <span style={{display:'block',fontSize:11,color:'#475569',marginTop:3}}>{j.categoria || 'Categoría histórica'}{j.dorsal ? ' · Dorsal '+j.dorsal : ''}</span>
                          <span style={{display:'block',fontSize:10,color:'#64748b',marginTop:3}}>Baja registrada{j.temporadaBaja ? ' · '+j.temporadaBaja : ''}</span>
                        </div>
                        <span style={{fontSize:23,flexShrink:0}}>🏅</span>
                      </div>
                      <div style={{height:1,background:'#e2e8f0',margin:'9px 0'}}/>
                      <strong style={{fontSize:11,color:'#102b4e'}}>Reconocimientos ({premios.length})</strong>
                      {premios.length ? (
                        <div style={{display:'grid',gap:6,marginTop:7}}>
                          {premios.map(p=>{
                            const info=CATALOGO_MEDALLAS.find(x=>x.id===p.medallaId)||{nombre:p.titulo||'Reconocimiento',icono:'🏅'};
                            return <div key={p.id} style={{display:'flex',alignItems:'flex-start',gap:7,fontSize:11}}>
                              <span style={{fontSize:17,lineHeight:1.2}}>{info.icono}</span>
                              <div style={{minWidth:0,flex:1}}>
                                <strong style={{display:'block',color:'#111827'}}>{info.nombre}</strong>
                                <span style={{display:'block',color:'#64748b'}}>{p.temporada || 'Temporada no indicada'}{p.fecha ? ' · '+new Date(p.fecha).toLocaleDateString('es-ES') : ''}</span>
                                {p.motivo && <span style={{display:'block',color:'#475569',marginTop:2}}>{p.motivo}</span>}
                              </div>
                            </div>;
                          })}
                        </div>
                      ) : <p style={{fontSize:11,color:'#64748b',margin:'7px 0 0'}}>No constan medallas vinculadas a su ficha histórica.</p>}
                    </article>;
                  })}
                </div>
              ) : <p style={{fontSize:12,color:'#e2e8f0',margin:'12px 0 0'}}>Todavía no hay bajas históricas registradas para mostrar. Cuando existan registros reales, aparecerán aquí con sus reconocimientos vinculados.</p>}
            </section>

</>}
{vistaPremios==='premios-reconocimientos' && <>
            {(() => {
              const premiosActivos = [...(medallasDatos.registros||[]), ...(medallasDatos.automaticas||[])].filter(m =>
                !m.archivado &&
                (medallasTemporada==='todas' || String(m.temporada||'')===medallasDatos.temporadaActual) &&
                (medallasCategoria==='todo' || normalizarCategoria(m.categoria)===normalizarCategoria(medallasCategoria))
              );
              const familias = new Map();
              const tipos = new Map();
              const jugadores = new Map();
              const temporadas = new Map();
              premiosActivos.forEach(m => {
                const info = CATALOGO_MEDALLAS.find(x=>x.id===m.medallaId) || {nombre:m.titulo||'Reconocimiento',familia:'Especial'};
                familias.set(info.familia,(familias.get(info.familia)||0)+1);
                tipos.set(info.nombre,(tipos.get(info.nombre)||0)+1);
                const key=String(m.playerKey||m.jugadorId||m.jugadorNombre||m.nombre||'');
                if(key) {
                  const actual=jugadores.get(key)||{nombre:m.jugadorNombre||m.nombre||'Jugador/a',categoria:m.categoria||'',total:0};
                  actual.total+=1;
                  jugadores.set(key,actual);
                }
                const temporada=String(m.temporada||'Sin temporada');
                temporadas.set(temporada,(temporadas.get(temporada)||0)+1);
              });
              const topJugador=[...jugadores.values()].sort((x,y)=>y.total-x.total||x.nombre.localeCompare(y.nombre,'es'))[0];
              const tipoTop=[...tipos.entries()].sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0],'es'))[0];
              const familiaOrden=[...familias.entries()].sort((x,y)=>y[1]-x[1]);
              const temporadaOrden=[...temporadas.entries()].sort((x,y)=>y[0].localeCompare(x[0]));
              const nivelColeccion=(total)=>total>=10?{nombre:'Platino',color:'#64748b',siguiente:null}:total>=6?{nombre:'Oro',color:'#b7791f',siguiente:10}:total>=3?{nombre:'Plata',color:'#64748b',siguiente:6}:total>=1?{nombre:'Bronce',color:'#9a5b32',siguiente:3}:{nombre:'Sin nivel',color:'#64748b',siguiente:1};
              const recientes=[...premiosActivos].sort((x,y)=>String(y.fecha||'').localeCompare(String(x.fecha||''))).slice(0,5);
              return <section style={{marginTop:14,display:'grid',gap:10}}>
                <div className="card" style={{padding:13,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',border:'1px solid rgba(202,170,53,.65)',color:'#fff'}}>
                  <strong className="premios-texto-dorado" style={{color:'#f4d36a'}}>📊 Resumen estadístico de premios</strong>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(115px,1fr))',gap:8,marginTop:10}}>
                    <div style={{background:'rgba(255,255,255,.1)',borderRadius:9,padding:9}}><span style={{fontSize:10,color:'#dbeafe'}}>Reconocimientos</span><strong style={{display:'block',fontSize:22,color:'#fff'}}>{premiosActivos.length}</strong></div>
                    <div style={{background:'rgba(255,255,255,.1)',borderRadius:9,padding:9}}><span style={{fontSize:10,color:'#dbeafe'}}>Jugadores premiados</span><strong style={{display:'block',fontSize:22,color:'#fff'}}>{jugadores.size}</strong></div>
                    <div style={{background:'rgba(255,255,255,.1)',borderRadius:9,padding:9}}><span style={{fontSize:10,color:'#dbeafe'}}>Premio más concedido</span><strong className="premios-texto-dorado" style={{display:'block',fontSize:12,color:'#f4d36a',marginTop:5}}>{tipoTop?tipoTop[0]+' · '+tipoTop[1]:'Aún sin datos'}</strong></div>
                  </div>
                  
                </div>
                <div className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
                  <strong>Desglose por tipo de premio</strong>
                  {familiaOrden.length ? <div style={{display:'grid',gap:7,marginTop:9}}>{familiaOrden.map(([familia,total])=><div key={familia} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto',gap:8,fontSize:12}}><span>{familia}</span><strong>{total}</strong></div>)}</div> : <p style={{fontSize:11,color:'#64748b'}}>Todavía no hay estadísticas disponibles.</p>}
                  <div style={{height:1,background:'#e2e8f0',margin:'10px 0'}}/>
                  <strong style={{fontSize:12}}>Reconocimientos por temporada</strong>
                  {temporadaOrden.length ? <div style={{display:'grid',gap:6,marginTop:8}}>{temporadaOrden.map(([temporada,total])=><div key={temporada} style={{display:'flex',justifyContent:'space-between',fontSize:11}}><span>{temporada}</span><strong>{total}</strong></div>)}</div> : <p style={{fontSize:11,color:'#64748b'}}>Sin temporadas registradas.</p>}
                </div>
                <div className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
                  <strong>🏅 Nivel acumulado de cada jugador/a</strong>
                  <p style={{fontSize:10,color:'#64748b',margin:'4px 0 8px'}}>Nivel visual según reconocimientos conservados: Bronce (1–2), Plata (3–5), Oro (6–9) y Platino (10 o más).</p>
                  {([...jugadores.values()].sort((x,y)=>y.total-x.total||x.nombre.localeCompare(y.nombre,'es')).slice(0,8)).map(j=>{
                    const nivel=nivelColeccion(j.total);
                    const progreso=nivel.siguiente?Math.min(100,Math.round(j.total/nivel.siguiente*100)):100;
                    return <div key={j.nombre+'-'+j.categoria} style={{marginTop:8}}>
                      <div style={{display:'flex',justifyContent:'space-between',gap:8,fontSize:11}}><strong>{j.nombre}</strong><span style={{color:nivel.color,fontWeight:900}}>{nivel.nombre} · {j.total}</span></div>
                      <div style={{height:6,background:'#e2e8f0',borderRadius:8,overflow:'hidden',marginTop:4}}><div style={{height:'100%',width:progreso+'%',background:'linear-gradient(90deg, #ef4444 0%, #f97316 25%, #facc15 50%, #a3e635 75%, #22c55e 100%)',backgroundSize:progreso>0?(10000/progreso)+'% 100%':'100% 100%',backgroundRepeat:'no-repeat',borderRadius:8}}/></div>
                    </div>;
                  })}
                </div>
                <div className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
                  <strong>🔔 Últimos reconocimientos</strong>
                  <p style={{fontSize:10,color:'#64748b',margin:'4px 0 8px'}}>Novedades visibles dentro de Premios. No envía correos ni notificaciones externas.</p>
                  {recientes.length ? <div style={{display:'grid',gap:8}}>{recientes.map(m=>{
                    const info=CATALOGO_MEDALLAS.find(x=>x.id===m.medallaId)||{nombre:m.titulo||'Reconocimiento',icono:'🏅'};
                    return <div key={m.id} style={{display:'flex',gap:8,alignItems:'center',borderBottom:'1px solid #e2e8f0',paddingBottom:7}}>
                      <span style={{fontSize:20}}>{info.icono}</span><div style={{minWidth:0,flex:1}}><strong style={{fontSize:11,display:'block'}}>{m.jugadorNombre||m.nombre||'Jugador/a'} · {info.nombre}</strong><span style={{fontSize:10,color:'#64748b'}}>{m.temporada||'Temporada no indicada'}{m.fecha?' · '+new Date(m.fecha).toLocaleDateString('es-ES'):''}</span></div>
                    </div>;
                  })}</div> : <p style={{fontSize:11,color:'#64748b'}}>Todavía no hay novedades.</p>}
                </div>
              </section>;
            })()}

</>}
            {premiosRequierenDatos && medallasError && <p role="status" style={{color:'#000000',background:'#ffffff',border:'1px solid rgba(202,170,53,.45)',borderRadius:9,padding:'9px 11px',fontWeight:700,marginTop:10}}>{medallasError}</p>}
{['premios-fichas','premios-reconocimientos','premios-gala','premios-gestion'].includes(vistaPremios) && <>
            <div id="premios-fichas" data-hall-destino tabIndex={-1}>
            <React.Suspense fallback={<p role="status" className="info-card-sub">Cargando reconocimientos…</p>}>
              <PremiosPanelComplementario
                key={vistaPremios}
                vistaPremios={vistaPremios}
                onEliminarRetirado={['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId || '')) ? eliminarMedallaRetirada : undefined}
                eliminandoRetirado={guardandoMedalla}
                mostrarAvisoClub={mostrarAlerta}
                partidosPremios={partidosEstadisticos}
                obtenerActaPremio={obtenerActaRespaldoPorCategoria}
                detallesGolesPremios={golesPorJugadorHistorial.detallesTemporada}
                registros={medallasDatos.registros || []}
                automaticas={medallasDatos.automaticas || []}
                temporadaActual={medallasDatos.temporadaActual}
                categoria={medallasCategoria}
                temporada={medallasTemporada}
                ultimaActualizacion={ultimaActualizacionPremios}
              />
            </React.Suspense>
            </div>
</>}
{(vistaPremios==='premios-reconocimientos'||(vistaPremios==='premios-gestion'&&gestionPremiosVisible)) && <>
            <div id="premios-reconocimientos" data-hall-destino tabIndex={-1} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginTop:12}}>
              <strong style={{color:'#000000'}}>Reconocimientos por jugador/a</strong>
              <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
                <button type="button" className="btn-rsvp premios-boton-actualizar" onClick={cargarMedallasClub} disabled={medallasCargando}>{medallasCargando?'Actualizando…':'Actualizar'}</button>
                {['directiva','dani','sergio'].includes(String(perfil?.gestionProfileId || '')) && <button type="button" className="btn-rsvp premios-boton-actualizar" onClick={actualizarLogrosAutomaticos} disabled={guardandoMedalla}>{guardandoMedalla?'Calculando logros…':'Actualizar logros automáticos'}</button>}
              </div>
            </div>
            {medallasCargando && <p className="info-card-sub">Cargando reconocimientos del club…</p>}
            {!medallasCargando && (() => {
              const lista = [...(medallasDatos.registros||[]), ...(medallasDatos.automaticas||[])].filter(m=>!m.archivado).filter(m=>
                (medallasTemporada==='todas' || String(m.temporada||'')===medallasDatos.temporadaActual) &&
                (medallasCategoria==='todo' || normalizarCategoria(m.categoria)===normalizarCategoria(medallasCategoria))
              );
              const ranking = new Map();
              lista.forEach(m=>{
                const key=String(m.playerKey||m.jugadorId||m.nombre||m.jugadorNombre||'');
                if(!key)return;
                const actual=ranking.get(key)||{key,nombre:m.jugadorNombre||m.nombre||'Jugador/a',categoria:m.categoria||'',total:0,medallas:[]};
                actual.total+=1;actual.medallas.push(m);ranking.set(key,actual);
              });
              const ordenado=[...ranking.values()].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
              return ordenado.length ? (
                <div className="card medallas-ranking-lista" style={{padding:12,marginTop:9,background:'#ffffff',color:'#000000'}}>
                  <div className="medallas-ranking-contenido" style={{display:'grid',gap:8}}>
                    {ordenado.map(j=><div className="medallas-ranking-fila" key={j.key} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) auto',gap:9,alignItems:'center',padding:'8px',borderRadius:9,background:'#f7f7f7',color:'#000000'}}>
                      <span className="medallas-ranking-identidad"><span className="premios-resumen-nombre">{j.nombre}</span><small>{j.categoria}</small></span>
                      <strong className="medallas-ranking-total">{j.total} 🏅</strong>
                    </div>)}
                  </div>
                </div>
              ) : <div className="card empty-state-card" style={{marginTop:9,background:'#ffffff',color:'#000000'}}>Todavía no hay medallas concedidas para esta selección. ¡Los primeros reconocimientos están por llegar!</div>;
            })()}

</>}
{vistaPremios==='premios-gestion'&&gestionPremiosVisible && <>
            {(() => {
              const retirados = [...(medallasDatos.registros||[]), ...(medallasDatos.automaticas||[])].filter(m =>
                Boolean(m.archivado) &&
                (medallasTemporada==='todas' || String(m.temporada||'')===medallasDatos.temporadaActual) &&
                (medallasCategoria==='todo' || normalizarCategoria(m.categoria)===normalizarCategoria(medallasCategoria))
              ).sort((a,b)=>String(b.retiradoEn||b.fecha||'').localeCompare(String(a.retiradoEn||a.fecha||'')));
              return (
                <section className="card premios-retirados-panel" style={{marginTop:12,padding:12,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',color:'#fff',border:'1px solid #caaa35'}}>
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
                    <span aria-hidden="true" style={{fontSize:25}}>🗑️</span>
                    <div style={{minWidth:0,flex:1}}>
                      <strong className="premios-texto-dorado" style={{display:'block',fontSize:16,color:'#f4d36a'}}>Papelera de premios</strong>
                      <span style={{display:'block',fontSize:11,color:'#e2e8f0',marginTop:3}}>Los reconocimientos retirados se conservan aquí. No se eliminan definitivamente.</span>
                    </div>
                    <strong style={{fontSize:18,color:'#f4d36a'}}>{retirados.length}</strong>
                  </div>

                  <button
                    type="button"
                    className="btn-rsvp premios-retirados-toggle"
                    aria-expanded={mostrarPremiosRetirados}
                    onClick={() => setMostrarPremiosRetirados(v => !v)}
                    style={{width:'100%',minHeight:44,display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,textAlign:'left',whiteSpace:'normal',color:'#ffffff'}}
                  >
                    <span style={{color:'#ffffff'}}>Abrir papelera ({retirados.length})</span>
                    <span aria-hidden="true" style={{color:'#000000'}}>{mostrarPremiosRetirados ? '▲' : '▼'}</span>
                  </button>
                  {mostrarPremiosRetirados && (
                    retirados.length ? (
                      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:8,marginTop:10}}>
                        {retirados.map(m => {
                          const info=CATALOGO_MEDALLAS.find(x=>x.id===m.medallaId)||{nombre:m.titulo||'Reconocimiento',icono:'🏅'};
                          return (
                            <article className="premios-retirados-fila" key={m.id} style={{minWidth:0,padding:10,borderRadius:10,border:'1px solid #cbd5e1',background:'#f1f5f9',color:'#000000',display:'flex',gap:8,alignItems:'flex-start'}}>
                              <span style={{fontSize:22,flexShrink:0,filter:'grayscale(1)'}}>{info.icono}</span>
                              <div style={{minWidth:0,flex:1,color:'#000000'}}>
                                <strong className="premios-retirados-nombre" style={{display:'block',fontSize:12,overflowWrap:'anywhere',color:'#000000'}}>{info.nombre} · {m.jugadorNombre||m.nombre||'Jugador/a'}</strong>
                                <span style={{display:'block',fontSize:10,color:'#000000',marginTop:3}}>{m.categoria||'Sin categoría'} · {m.temporada||'Sin temporada'}</span>
                                <span style={{display:'block',fontSize:10,color:'#000000',marginTop:3}}>Retirado{m.retiradoPor ? ' por '+m.retiradoPor : ''}{m.retiradoEn?.seconds ? ' · '+new Date(m.retiradoEn.seconds*1000).toLocaleDateString('es-ES') : ''}</span>
                              </div>
                              <span className="premios-retirados-etiqueta" style={{fontSize:9,fontWeight:900,letterSpacing:.4,color:'#000000',background:'#fee2e2',padding:'3px 6px',borderRadius:20,flexShrink:0}}>EN PAPELERA</span>
                            </article>
                          );
                        })}
                      </div>
                    ) : <p style={{fontSize:11,color:'#64748b',margin:'10px 0 0'}}>No hay premios retirados en esta selección.</p>
                  )}
                </section>
              );
            })()}

</>}
{vistaPremios==='premios-distinciones' && <>
            <section id="premios-distinciones" data-hall-destino tabIndex={-1} className="card" style={{marginTop:14,padding:13,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',border:'1px solid rgba(202,170,53,.65)',color:'#fff'}}>
              <strong className="premios-texto-dorado" style={{color:'#f4d36a',fontSize:16}}>🏆 Distinciones de temporada</strong>
              <p style={{fontSize:11,color:'#e2e8f0',margin:'5px 0 10px'}}>Reconocimientos especiales para cerrar cada temporada. Se conceden manualmente por el cuerpo técnico, con motivo y temporada guardados.</p>
              {(() => {
                const ids=['mejor-jugador-temporada','mejor-portero-temporada','revelacion-temporada','jugador-regular','mejor-companero','superacion','progreso-temporada'];
                const premios=[...(medallasDatos.registros||[]),...(medallasDatos.automaticas||[])].filter(m=>!m.archivado&&ids.includes(m.medallaId)&&(medallasTemporada==='todas'||String(m.temporada||'')===medallasDatos.temporadaActual)&&(medallasCategoria==='todo'||normalizarCategoria(m.categoria)===normalizarCategoria(medallasCategoria))).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
                return premios.length ? <div style={{display:'grid',gap:7}}>{premios.map(m=>{const info=CATALOGO_MEDALLAS.find(x=>x.id===m.medallaId)||{nombre:'Distinción',icono:'🏅'};return <div key={m.id} style={{display:'flex',gap:8,alignItems:'center',background:'rgba(255,255,255,.1)',padding:8,borderRadius:9}}><span style={{fontSize:22}}>{info.icono}</span><div style={{minWidth:0,flex:1}}><strong style={{fontSize:12,color:'#fff'}}>{info.nombre}</strong><span style={{display:'block',fontSize:10,color:'#e2e8f0'}}>{m.jugadorNombre||m.nombre||'Jugador/a'} · {m.temporada||'Temporada no indicada'}</span></div></div>;})}</div> : <p style={{fontSize:11,color:'#e2e8f0',margin:0}}>Aún no hay distinciones de temporada concedidas en esta selección.</p>;
              })()}
            </section>

</>}
{(vistaPremios==='premios-reconocimientos'||(vistaPremios==='premios-gestion'&&gestionPremiosVisible)) && <>
            <h3 style={{color:'#000000',margin:'18px 0 9px'}}>Galería de reconocimientos</h3>
            {(() => {
              const lista = [...(medallasDatos.registros||[]), ...(medallasDatos.automaticas||[])].filter(m=>!m.archivado).filter(m=>
                (medallasTemporada==='todas' || String(m.temporada||'')===medallasDatos.temporadaActual) &&
                (medallasCategoria==='todo' || normalizarCategoria(m.categoria)===normalizarCategoria(medallasCategoria))
              ).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
              return lista.length ? (
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gridAutoRows:'1fr',alignItems:'stretch',gap:9}}>
                  {lista.map(m=>{
                    const info=CATALOGO_MEDALLAS.find(x=>x.id===m.medallaId)||{nombre:m.titulo||'Reconocimiento',icono:'🏅',familia:'Especial'};
                    return <article key={m.id} className="card medallas-galeria-tarjeta" style={{padding:11,border:'1px solid rgba(202,170,53,.45)',background:'#ffffff',color:'#000000',display:'flex',flexDirection:'column',height:'100%',boxSizing:'border-box'}}>
                      <div className="medallas-galeria-icono" style={{fontSize:30,textAlign:'center'}}>{info.icono}</div>
                      {(['partidos-10','partidos-25','partidos-50','partidos-100'].includes(m.medallaId)) && <span style={{alignSelf:'center',fontSize:9,fontWeight:900,letterSpacing:.5,padding:'3px 8px',borderRadius:20,background:m.medallaId==='partidos-10'?'#9a5b32':m.medallaId==='partidos-25'?'#64748b':m.medallaId==='partidos-50'?'#b7791f':'#334155',color:'#fff'}}>{m.medallaId==='partidos-10'?'BRONCE':m.medallaId==='partidos-25'?'PLATA':m.medallaId==='partidos-50'?'ORO':'PLATINO'}</span>}
                      <div className="medallas-galeria-texto medallas-galeria-titulo" style={{textAlign:'center',fontWeight:900,marginTop:4}}>{info.nombre}</div>
                      <div className="medallas-galeria-texto medallas-galeria-jugador" style={{textAlign:'center',fontSize:12,fontWeight:750,marginTop:4}}>{m.jugadorNombre||m.nombre||'Jugador/a'}</div>
                      <div className="medallas-galeria-texto medallas-galeria-categoria" style={{textAlign:'center',fontSize:10,marginTop:3}}>{m.categoria} · {m.temporada}</div>
                      {m.motivo && <p className="medallas-galeria-texto medallas-galeria-motivo" style={{fontSize:11,margin:'8px 0',textAlign:'center'}}>{m.motivo}</p>}
                      <div className="medallas-galeria-texto medallas-galeria-concesion" style={{fontSize:10,textAlign:'center'}}>{m.origen==='automatico'?'Conseguida automáticamente':'Concedida por '+(m.concedidoPor||'Entrenador/Directiva')}</div>
                      {m.origen!=='automatico' && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && <button type="button" className="btn-danger medallas-galeria-retirar" style={{width:'100%',marginTop:'auto',paddingTop:8,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',flexShrink:0}} onClick={()=>revocarMedallaManual(m)}>Retirar</button>}
                    </article>;
                  })}
                </div>
              ) : <div className="card empty-state-card" style={{background:'#ffffff',color:'#000000'}}>Aún no hay reconocimientos en esta temporada o categoría.</div>;
            })()}
</>}
{vistaPremios==='premios-guia' && <>
            <div id="premios-guia" data-hall-destino tabIndex={-1} className="card premios-guia-medallas" style={{marginTop:14,padding:12}}>
              <strong className="premios-texto-dorado" style={{color:'#f4d36a'}}>Cómo se consiguen las medallas automáticas</strong>
              <ul style={{paddingLeft:18,margin:'8px 0 0',fontSize:12,lineHeight:1.6}}>
                <li><strong>Compromiso:</strong> 10 asistencias reales registradas en una temporada.</li>
                <li><strong>Constancia:</strong> al menos 10 sesiones registradas y un 90% de asistencia.</li>
                <li><strong>Entrenamiento ejemplar:</strong> 20 asistencias reales a entrenamientos en una temporada.</li>
                <li><strong>Trayectoria:</strong> los hitos de 10, 25, 50 y 100 partidos se conceden tras comprobar partidos realmente disputados en actas oficiales; las convocatorias no cuentan. Sus niveles son bronce, plata, oro y platino.</li>
                <li><strong>Temporadas:</strong> «Temporada completada» y «Tres temporadas en el club» requieren comprobar el historial deportivo.</li>
                <li><strong>Porteros:</strong> «Reflejos de acero», «Muro Altamira» y «Guardián/a del equipo» son reconocimientos del entrenador, no estadísticas automáticas.</li>
                <li><strong>Distinciones de temporada:</strong> Jugador/a, Portero/a y Revelación de la temporada se conceden al cierre de cada campaña con motivo escrito. También se muestran las distinciones de regularidad, compañerismo y superación ya existentes.</li>
                <li><strong>Niveles acumulados:</strong> Bronce (1–2 reconocimientos), Plata (3–5), Oro (6–9) y Platino (10 o más). Es un nivel visual calculado; no modifica ni sustituye ninguna medalla concedida.</li>
              </ul>
              <p style={{fontSize:11,opacity:.72,marginBottom:0}}>Las confirmaciones «Asisto / No asisto» no cuentan. Los premios automáticos se calculan con registros reales de asistencia del club. Los hitos deportivos se conceden manualmente hasta disponer de un recuento fiable de actas.</p>
            </div>
</>}
          </section>
        )}

        {tab === 'plantilla' && (
          <div>
            <div className="section-header club-themed-header">
              <h2 className="section-title"><Shield size={19} /> Equipos y Plantilla</h2>
            </div>

            <div className="subtabs section-switcher">
              <button type="button" className={`subtab ${vistaPlantilla === 'activa' ? 'active' : ''}`} onClick={() => setVistaPlantilla('activa')}>
                Plantilla actual
              </button>
              {(['directiva','dani','sergio'].includes(perfil?.gestionProfileId) || perfil?.gestionProfileId === 'dani' || perfil?.gestionProfileId === 'sergio') && (
                <button type="button" className={`subtab ${vistaPlantilla === 'historial' ? 'active' : ''}`} onClick={() => { setVistaPlantilla('historial'); cargarHistorialJugadores(); }}>
                  Historial de jugadores
                </button>
              )}
            </div>
            {vistaPlantilla === 'historial' ? (
              <section className="card historial-contraste" style={{ padding: 16 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0 }}>Historial deportivo</h3>
                  <button type="button" className="btn-rsvp" onClick={cargarHistorialJugadores} disabled={historialCargando}>{historialCargando ? 'Actualizando…' : 'Actualizar'}</button>
                </div>
                <p style={{ opacity: .8, margin: '8px 0 12px' }}>Altas y bajas del club. Las altas se consultan por la categoría actual del jugador; las bajas, por la categoría que tenía al salir.</p>
                <style>{`html body #root .historial-contraste .historial-category-switcher button.category-pill {user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;min-height:44px;background:#0b192b!important;border:1px solid #d5e0ec!important;color:#e2e8f0!important;border-radius:12px!important;} html body #root .historial-contraste .historial-category-switcher button.category-pill.active {background:#173653!important;border:2px solid #caaa35!important;color:#f4d36a!important;} html body #root .historial-contraste .historial-category-switcher button.category-pill.active span:not(.signo-mujer) {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}`}</style>
                <div className="category-bar section-switcher historial-category-switcher" style={{ margin: '12px 0' }}>
                  {CATEGORIAS_VISIBLES_CLUB.map((cat) => {
                    const activa = normalizarCategoria(categoriaHistorialActiva) === normalizarCategoria(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        className={`category-pill ${activa ? 'active' : ''}`}
                        aria-pressed={activa}
                        onClick={() => setCategoriaHistorialActiva(activa ? '' : cat)}
                      >
                        {String(cat).toLowerCase().includes('valenta') ? (
                          <><span className="valenta-symbol signo-mujer" aria-hidden="true">♀</span><span>Valenta</span></>
                        ) : (
                          <TextoConSignoGenero
                            texto={cat}
                            colorTexto={activa ? '#f4d36a' : '#e2e8f0'}
                            colorMasculino={activa ? '#f4d36a' : '#e2e8f0'}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <input value={busquedaHistorial} onChange={(e) => setBusquedaHistorial(e.target.value)} placeholder="Buscar jugador o categoría…" aria-label="Buscar en el historial" style={{ width: '100%', boxSizing: 'border-box', padding: 11, borderRadius: 10, marginBottom: 12 }} />
                {historialError && <p role="alert" style={{ color: '#d9534f' }}>{historialError}</p>}
                {historialCargando && <p>Consultando el historial compartido…</p>}
                {!historialCargando && !historialError && historialJugadores.length === 0 && <p>Aún no hay movimientos registrados.</p>}
                <h4 style={{ margin: '22px 0 8px', color: '#f4d36a' }}>Historial de movimientos</h4>
                {(() => {
                  const visibles = prepararHistorialVisible(historialJugadores, plantilla, categoriaHistorialActiva, busquedaHistorial, normalizarCategoria);
                  if (!visibles.length) return !historialCargando && !historialError && historialJugadores.length>0 ? <p role="status" style={{padding:'12px 0'}}>No hay movimientos para {categoriaHistorialActiva || 'los filtros seleccionados'}.</p> : null;
                  return ['alta', 'baja'].map((tipoHistorial) => {
                  const registrosTipo=visibles.filter(item=>item.tipo===tipoHistorial);
                  if (!registrosTipo.length) return null;
                  const tituloTipo = tipoHistorial === 'alta' ? 'Altas en el club' : 'Bajas del club';
                  return (
                    <div key={tipoHistorial} style={{ marginTop: 16 }}>
                      <h4 style={{ margin: '8px 0', paddingBottom: 8, borderBottom: '1px solid rgba(202,170,53,.55)', color: '#f4d36a' }}>{tituloTipo} ({registrosTipo.length})</h4>
                      {registrosTipo.map((item) => {
                  const colorCategoria = (categoria) => String(categoria || '').includes('♀') ? '#f3a6c8' : String(categoria || '').includes('♂') ? '#8fd3ff' : '#ffffff';
                  const fichaHistorial = item.fichaHistorial;
                  const claveGoles = String(fichaHistorial?.id || '');
                  const golesActas = claveGoles ? golesPorJugadorHistorial.get(claveGoles) : undefined;
                  // Si la ficha sigue en plantilla, el total calculado desde
                   // actas es la fuente de verdad (incluido cero); no reutilizar
                   // el snapshot antiguo de item.goles, que puede contener el
                   // recuento inflado de una versión anterior.
                   const golesRegistrados = fichaHistorial
                     ? Number(golesActas ?? 0)
                     : (Number.isFinite(Number(item.goles)) ? Number(item.goles) : 0);
                  const edadHistorial = normalizarEdad(item.edad || fichaHistorial?.edad || '');
                  return (
                  <article key={item.id} style={{ borderTop: '1px solid rgba(202,170,53,.35)', padding: '12px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{item.nombreVisible || 'Jugador'}</strong>
                      <span style={{ fontSize: 12, opacity: .8 }}>{item.fechaEvento ? new Date(item.fechaEvento).toLocaleDateString('es-ES') : 'Fecha no disponible'}</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      {item.tipo === 'alta' ? 'Alta en el club' : item.tipo === 'baja' ? 'Baja del club' : 'Cambio de categoría'}
                    </div>
                    <div style={{ fontSize: 13, opacity: .9, marginTop: 3 }}>
                      {item.tipo === 'cambio_categoria' ? (
                        <>
                          <TextoConSignoGenero texto={item.categoriaAnterior} colorTexto={colorCategoria(item.categoriaAnterior)} colorMasculino="#8fd3ff" colorFemenino="#f3a6c8" />
                          {' → '}
                          <TextoConSignoGenero texto={item.categoria} colorTexto={colorCategoria(item.categoria)} colorMasculino="#8fd3ff" colorFemenino="#f3a6c8" />
                        </>
                      ) : (
                        <TextoConSignoGenero texto={item.categoriaVisible || 'Sin categoría'} colorTexto={colorCategoria(item.categoriaVisible)} colorMasculino="#8fd3ff" colorFemenino="#f3a6c8" />
                      )}
                      {edadHistorial ? <span style={{ color: '#ffffff' }}> · {edadHistorial} años</span> : ''}
                      {item.dorsalVisible ? ' · Dorsal ' + item.dorsalVisible : ''}
                      {item.temporada ? ' · ' + item.temporada : ''}
                      {' · ' + golesRegistrados + ' goles registrados'}
                    </div>
                  </article>
                  );
                      })}
                    </div>
                  );
                });
                })()}
              </section>
            ) : (
            <>
            <div className="plantilla-category-picker club-themed-picker">
              <button
                type="button"
                className="plantilla-category-trigger"
                onClick={() => setMostrarMenuCategoriasPlantilla((abierto) => !abierto)}
                aria-expanded={mostrarMenuCategoriasPlantilla}
                aria-controls="plantilla-category-menu"
              >
                <span>Seleccionar categoría</span>
                <span className={`plantilla-category-chevron ${mostrarMenuCategoriasPlantilla ? 'open' : ''}`}>▾</span>
              </button>
              {mostrarMenuCategoriasPlantilla && (
                <div id="plantilla-category-menu" className="plantilla-category-menu">
                  {[...CATEGORIAS_CLUB]
                    .sort((a, b) => {
                      const baseA = a.replace(/[♂♀]/g, '').trim();
                      const baseB = b.replace(/[♂♀]/g, '').trim();
                      const ordenBase = baseA.localeCompare(baseB, 'es', { sensitivity: 'base' });
                      if (ordenBase !== 0) return ordenBase;
                      const generoA = a.endsWith('♂') ? 0 : 1;
                      const generoB = b.endsWith('♂') ? 0 : 1;
                      return generoA - generoB;
                    })
                    .map((categoria) => {
                    const cuenta = plantilla.filter((jugador) => {
                      const catJugador = String(jugador.categoria || '').trim();
                      if (!catJugador) return false;
                      const generoJugador = catJugador.endsWith('♀') ? '♀' : catJugador.endsWith('♂') ? '♂' : '';
                      const generoCategoria = categoria.endsWith('♀') ? '♀' : '♂';
                      return normalizarCategoria(catJugador) === normalizarCategoria(categoria) &&
                        (!generoJugador || generoJugador === generoCategoria);
                    }).length;
                    return (
                      <button
                        key={categoria}
                        type="button"
                        className={`plantilla-category-option ${categoriaPlantillaActiva === categoria ? 'active' : ''}`}
                        onClick={() => {
                          setCategoriaPlantillaActiva(categoria);
                          setMostrarMenuCategoriasPlantilla(false);
                        }}
                      >
                        <span className="plantilla-category-label">
                          <span className="plantilla-category-name">{categoria.replace(/[♂♀]/g, '').trim()}</span>
                          {categoria.endsWith('♀') ? <span className="plantilla-category-symbol signo-mujer">♀</span> : categoria.endsWith('♂') ? <span className="plantilla-category-symbol signo-hombre">♂</span> : null}
                        </span>
                        <span className="plantilla-category-count">{cuenta}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="plantilla-selected-heading">{String(categoriaPlantillaActiva || '').replace(/[♂♀]/g, '').trim()}</div>
            {jugadoresCategoriaActiva.length === 0 ? (
              <div className="card empty-state-card plantilla-empty-state">
                <strong><TextoConSignoGenero texto={categoriaPlantillaActiva} colorTexto={categoriaPlantillaActiva.includes('♀') ? '#f3a6c8' : categoriaPlantillaActiva.includes('♂') ? '#8fd3ff' : '#ffffff'} colorMasculino="#8fd3ff" colorFemenino="#f3a6c8" /></strong>
                <span>Todavía no hay jugadores registrados en esta categoría.</span>
              </div>
            ) : jugadoresCategoriaActiva.map((j) => {
              const telJugador = limpiarTelefono(j.telefono || '');
              const edadJugador = normalizarEdad(j.edad || '');
              return (
                <div key={j.id} className="card player-row">
                  <div className="player-info">
                    <div className="player-avatar-col">
                      <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={46} />
                      {j.dorsal && j.dorsal !== '0' && (
                        <span className="player-dorsal-label">#{j.dorsal}</span>
                      )}
                    </div>
                    <div>
                      <div className="player-name">{j.nombre}</div>
                      <div className="player-sub">
                        <span className="plantilla-player-category" style={{ fontWeight: 700 }}>
                          <span style={{ color: String(j.categoria || '').includes('♀') ? '#f3a6c8' : String(j.categoria || '').includes('♂') ? '#8fd3ff' : '#ffffff', WebkitTextFillColor: String(j.categoria || '').includes('♀') ? '#f3a6c8' : String(j.categoria || '').includes('♂') ? '#8fd3ff' : '#ffffff' }}>{String(j.categoria || '').replace(/[♂♀]/g, '').trim()}</span>
                          {String(j.categoria || '').trim().endsWith('♀') ? <span style={{ color: '#f3a6c8', WebkitTextFillColor: '#f3a6c8' }}> ♀</span> : String(j.categoria || '').trim().endsWith('♂') ? <span style={{ color: '#8fd3ff', WebkitTextFillColor: '#8fd3ff' }}> ♂</span> : null}
                        </span>
                        {edadJugador ? <span style={{ color: '#ffffff' }}> · {edadJugador} años</span> : ''}
                        {puedeGestionarAlaYGoles && j.posicion && j.posicion !== 'Sin asignar' ? ` · ${j.posicion}` : ''}
                        {puedeGestionarAlaYGoles ? <span style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{` · ${j.goles || 0} goles`}</span> : ''}
                      </div>
                      {puedeVerTelefonosPrivados && telJugador && (
                        <div className="player-phone">
                          <a href={`tel:${telJugador}`} className="player-phone-link">
                            <Phone size={12} /> {telJugador}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <button className="btn-danger" onClick={() => handleDelete('plantilla', j.id)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              );
            })}

            {jugadoresSinCategoria.length > 0 && (
              <section className="plantilla-unassigned-section">
                <h3>Jugadores pendientes de categoría</h3>
                <p>Estos jugadores aparecerán aquí hasta que completen los datos de su perfil y se les asigne un equipo.</p>
                {jugadoresSinCategoria.map((j) => {
                  const telJugador = limpiarTelefono(j.telefono || '');
                  const edadJugador = normalizarEdad(j.edad || '');
                  return (
                    <div key={j.id} className="card player-row">
                      <div className="player-info">
                        <div className="player-avatar-col">
                          <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={46} />
                          {j.dorsal && j.dorsal !== '0' && (
                            <span className="player-dorsal-label">#{j.dorsal}</span>
                          )}
                        </div>
                        <div>
                          <div className="player-name">{j.nombre}</div>
                          <div className="player-sub">
                            Perfil pendiente
                            {edadJugador ? ` · ${edadJugador} años` : ''}
                          </div>
                          {puedeVerTelefonosPrivados && telJugador && (
                            <div className="player-phone">
                              <a href={`tel:${telJugador}`} className="player-phone-link">
                                <Phone size={12} /> {telJugador}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                      {isAdmin && (
                        <button className="btn-danger" onClick={() => handleDelete('plantilla', j.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </section>
            )}

            <div className="plantilla-profile-footer">
              <p>Para entrar en una categoría, debes terminar el proceso de registro y completar los datos que faltan en tu perfil.</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setMostrarMenuCategoriasPlantilla(false);
                  handleAbrirEditarPerfil();
                }}
              >
                <User size={15} /> Completar mi perfil
              </button>
            </div>
            </>
            )}
          </div>
        )}

        {tab === 'avisos' && (
          <div>
            <div className="section-header club-themed-header">
              <h2 className="section-title"><Bell size={19} /> Club y Avisos</h2>
              <div className="subtabs section-switcher club-themed-tabs" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(0, 1fr))",width:"100%",margin:0}}>
                {['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && sesionIniciada && (
                  <button
                    type="button"
                    className="subtab" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,whiteSpace:"normal",minWidth:0,userSelect:"none"}}
                    onClick={() => { window.location.href = '/api/gmail-oauth-start'; }}
                    title="Conectar la cuenta de Gmail de Directiva"
                  >
                    <ExternalLink size={14} /> Conectar Gmail
                  </button>
                )}
                {permisoNotifMovil !== 'granted' && (
                  <button type="button" className="subtab" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,whiteSpace:"normal",minWidth:0,userSelect:"none"}} onClick={solicitarPermisoNotificacionesMovil}>
                    <Bell size={14} /> Activar alertas móvil
                  </button>
                )}
                {puedePublicarAvisos && avisosSubtab === 'avisos' && (
                  <button
                    type="button"
                    className="subtab" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,whiteSpace:"normal",minWidth:0,userSelect:"none"}}
                    onClick={() => {
                      setShowForm(!showForm);
                      setEditandoAvisoId(null);
                    }}
                  >
                    + Aviso
                  </button>
                )}
              </div>
            </div>

            <div className="subtabs section-switcher club-themed-tabs">
              <button className={`subtab ${avisosSubtab === 'avisos' ? 'active' : ''}`} onClick={() => setAvisosSubtab('avisos')}>
                Avisos
              </button>
              <button className={`subtab ${avisosSubtab === 'pistas' ? 'active' : ''}`} onClick={() => setAvisosSubtab('pistas')}>
                Pabellones, Horarios y Redes
              </button>
              <button className={`subtab ${avisosSubtab === 'notificaciones' ? 'active' : ''}`} onClick={() => setAvisosSubtab('notificaciones')}>
                Notificaciones{avisos.filter(a => !avisosLeidos.has(String(a.id))).length > 0 ? ` · ${avisos.filter(a => !avisosLeidos.has(String(a.id))).length}` : ''}
              </button>
            </div>

            {avisosSubtab === 'avisos' && (
              <>
                {puedePublicarAvisos && showForm && (
                  <form className="form-box" onSubmit={handleAddAviso}>
                    <input placeholder="Título del aviso *" required value={nuevoAviso.titulo} onChange={(e) => setNuevoAviso({ ...nuevoAviso, titulo: e.target.value })} />
                    <textarea rows="3" placeholder="Mensaje para jugadores y familias *" required value={nuevoAviso.mensaje} onChange={(e) => setNuevoAviso({ ...nuevoAviso, mensaje: e.target.value })} />
                    <label className="checkbox-inline">
                      <input type="checkbox" className="checkbox-auto" checked={nuevoAviso.urgente} onChange={(e) => setNuevoAviso({ ...nuevoAviso, urgente: e.target.checked })} />
                      Marcar como Urgente
                    </label>
                    <button type="submit" className="btn-primary">Publicar Aviso</button>
                  </form>
                )}

                {avisos.map((a) => {
                  const estaEditando = editandoAvisoId === a.id && puedePublicarAvisos;
                  return (
                    <article key={a.id} className={`card aviso-club-card ${a.urgente ? 'aviso-club-urgente' : 'aviso-club-normal'}`}>
                      {estaEditando ? (
                        <form
                          onSubmit={(e) => handleGuardarEdicionAviso(e, a.id)}
                          className="edit-aviso-form"
                        >
                          <div className="edit-aviso-title">
                            Editar aviso
                          </div>
                          <input
                            placeholder="Título del aviso *"
                            className="field-input"
                            value={formEdicionAviso.titulo}
                            onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, titulo: e.target.value })}
                            required
                          />
                          <textarea
                            rows="3"
                            placeholder="Mensaje para jugadores y familias *"
                            className="field-input"
                            value={formEdicionAviso.mensaje}
                            onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, mensaje: e.target.value })}
                            required
                          />
                          <label className="checkbox-inline">
                            <input
                              type="checkbox"
                              className="checkbox-auto"
                              checked={formEdicionAviso.urgente}
                              onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, urgente: e.target.checked })}
                            />
                            Marcar como Urgente
                          </label>
                          <div className="edit-aviso-actions">
                            <button type="submit" className="btn-primary">
                              Guardar cambios
                            </button>
                            <button
                              type="button"
                              className="btn-rsvp"
                              onClick={handleCancelarEdicionAviso}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="aviso-card-top">
                            <span className={`tag ${a.urgente ? 'urgent' : ''}`}>
                              {a.urgente ? 'Urgente' : 'Comunicado'}
                            </span>
                            {(puedePublicarAvisos || isAdmin) && (
                              <div className="aviso-card-actions">
                                {puedePublicarAvisos && (
                                  <button
                                    type="button"
                                    className="btn-rsvp"
                                    title="Editar aviso"
                                    onClick={() => handleIniciarEdicionAviso(a)}
                                  >
                                    <Pencil size={13} /> Editar
                                  </button>
                                )}
                                {isAdmin && (
                                  <button className="btn-danger" onClick={() => handleDelete('avisos', a.id)}>
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                          <h3 className="aviso-heading" style={{color:"#CAAA35"}}>{a.titulo}</h3>
                          <p className="aviso-body">{a.mensaje}</p>
                        </>
                      )}
                    </article>
                  );
                })}
              </>
            )}

            {avisosSubtab === 'notificaciones' && (
              <section className="notificaciones-centro" style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                <div className="card contraste-agenda-avisos" style={{ padding: 16 }}>
                  <div className="info-card-title"><Bell size={18} /> Centro de notificaciones</div>
                  <p className="info-card-sub">Aquí tienes los últimos avisos publicados por el club. Tus lecturas se sincronizan entre dispositivos para este perfil.</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                    <span className="tag">{avisos.filter(a => !avisosLeidos.has(String(a.id))).length} sin leer</span>
                    <button type="button" className="btn-rsvp" onClick={marcarTodosAvisosLeidos} disabled={avisos.length === 0 || avisos.every(a => avisosLeidos.has(String(a.id)))}>
                      <CheckCircle2 size={15} /> Marcar todos como leídos
                    </button>
                  </div>
                </div>
                {avisos.length === 0 ? (
                  <div className="card empty-state-card">Todavía no hay notificaciones del club.</div>
                ) : (
                  avisos.map(a => {
                    const leido = avisosLeidos.has(String(a.id));
                    const fechaOrigen = a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt?.seconds ? new Date(a.createdAt.seconds * 1000) : a.fecha ? new Date(a.fecha) : null;
                    const fechaTexto = fechaOrigen && !Number.isNaN(fechaOrigen.getTime()) ? fechaOrigen.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }) : 'Fecha no disponible';
                    return (
                      <article key={a.id} className={`card aviso-club-card aviso-club-centro ${a.urgente ? 'aviso-club-urgente' : 'aviso-club-normal'} ${leido ? 'aviso-club-leido' : 'aviso-club-no-leido'}`}>
                        <div className="aviso-club-cabecera">
                          <span className={`tag ${a.urgente ? 'urgent' : ''}`}>{a.urgente ? '🚨 AVISO URGENTE' : '🔔 COMUNICADO DEL CLUB'}</span>
                          <span className="aviso-club-fecha">{fechaTexto}</span>
                        </div>
                        <h3 className="aviso-heading aviso-club-titulo">{a.titulo || 'Aviso del club'}</h3>
                        <p className="aviso-body aviso-club-mensaje" style={{ whiteSpace: 'pre-wrap' }}>{a.mensaje || ''}</p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                          {leido ? (
                            <span className="info-card-sub"><CheckCircle2 size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Leído</span>
                          ) : (
                            <button type="button" className="btn-rsvp" onClick={() => marcarAvisoLeido(a.id)}>
                              <CheckCircle2 size={15} /> Marcar como leído
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </section>
            )}

            {avisosSubtab === 'pistas' && (
              <div>
                <div className="card">
                  <div className="info-card-title">
                    Redes Sociales del Club
                  </div>
                  <div className="info-card-sub">
                    Sigue toda la actividad, fotos y resultados oficiales
                  </div>
                  <div className="social-links-stack">
                    {REDES_SOCIALES_CLUB.map((red) => (
                      <a
                        key={red.nombre}
                        href={red.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary social-link-btn"
                        style={{ backgroundColor: red.color }}
                      >
                        <span>
                          <TextoConSignoGenero texto={red.nombre} />
                        </span>
                        <ExternalLink size={14} />
                      </a>
                    ))}
                  </div>
                </div>

                {PABELLONES.map((pb) => (
                  <div key={pb.nombre} className="card">
                    <div className="info-card-title">{pb.nombre}</div>
                    <div className="info-card-sub">{pb.zona}</div>
                    <a
                      href={pb.mapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary maps-link-btn"
                    >
                      <Navigation size={14} /> <span style={{ color: "#bfdbfe", textDecoration: "underline", textUnderlineOffset: 3 }}>PINCHA Y TE LLEVO A ENTRENAR</span>
                    </a>
                  </div>
                ))}

                <div className="info-card-title training-main-title">Días y horas de entrenamientos</div>
                {ENTRENOS.map((sede) => (
                  <div key={sede.sede} className={`card training-location-card${['Colegio Baladre', 'Polideportivo · Pista semicubierta'].includes(sede.sede) ? ' training-location-black' : ''}`}>
                    <div className="training-location-title">{sede.sede}</div>
                    {sede.grupos.map((grupo) => (
                      <div key={grupo.dias} className="training-day-group">
                        <div className="training-day-title" style={(sede.sede === 'Colegio Baladre' || sede.sede === 'Polideportivo · Pista semicubierta') ? { color: '#000000' } : undefined}>{grupo.dias}</div>
                        {grupo.sesiones.map((sesion) => (
                          <div key={sesion.categoria} className="training-session">
                            <span className="training-session-time" style={(sede.sede === 'Colegio Baladre' || sede.sede === 'Polideportivo · Pista semicubierta') ? { color: '#000000' } : undefined}>{sesion.horario}</span>
                            <span className="training-session-category" style={(sede.sede === 'Colegio Baladre' || sede.sede === 'Polideportivo · Pista semicubierta') ? { color: '#000000' } : undefined}>{sesion.categoria}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'inscripciones' && <React.Suspense fallback={<p role="status" className="info-card-sub">Cargando inscripciones…</p>}><InscripcionesPublicas esDirectiva={Boolean(isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId))} /></React.Suspense>}

        {tab === 'patrocinadores' && (
          <section className="patrocinadores-page altamira-patrocinio-v2">
            <div className="section-header club-themed-header">
              <h2 className="section-title"><Handshake size={19} /> Patrocinadores</h2>
            </div>

            <style>{`
              .altamira-patrocinio-v2{display:grid;gap:14px;min-width:0;}
              .altamira-patrocinio-v2 .ap-panel{background:linear-gradient(145deg,#193c65,#0b203b);border:1px solid #caaa35;border-radius:16px;padding:14px;min-width:0;box-sizing:border-box;color:#fff;overflow:hidden;}
              html body #root .altamira-patrocinio-v2 :is(.ap-panel,.ap-panel p,.ap-panel span,.ap-panel li){color:#fff;-webkit-text-fill-color:currentColor;}
              html body #root .altamira-patrocinio-v2 :is(.ap-panel h3,.ap-panel h4,.ap-panel strong,.ap-panel .ap-gold){color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
              .altamira-patrocinio-v2 .ap-panel :is(h3,h4,p){margin:0 0 8px;line-height:1.35;overflow-wrap:anywhere;}
              .altamira-patrocinio-v2 .ap-kicker{font-size:.72rem;letter-spacing:.08em;font-weight:800;}
              .altamira-patrocinio-v2 .ap-hero{position:relative;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:10px;padding:0;align-items:stretch;}
              .altamira-patrocinio-v2 .ap-copy{padding:16px;min-width:0;display:grid;align-content:center;gap:8px;}
              .altamira-patrocinio-v2 .ap-copy h3{font-size:clamp(23px,4vw,36px);line-height:1.13;}
              .altamira-patrocinio-v2 .ap-hero img{width:100%;height:100%;min-height:180px;object-fit:cover;display:block;border-left:3px solid #d5ad42;box-sizing:border-box;}
              .altamira-patrocinio-v2 .ap-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:8px;}
              .altamira-patrocinio-v2 .ap-grid-3{grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));}
              .altamira-patrocinio-v2 .ap-card{padding:11px;border:1px solid #aa914e;border-radius:12px;background:#1a3b61;min-width:0;display:grid;align-content:start;gap:5px;overflow-wrap:anywhere;}
              .altamira-patrocinio-v2 .ap-card svg{color:#f4d36a;flex:none;}
              html body #root .altamira-patrocinio-v2 .ap-panel .ap-card-light{background:#f4f7fb;color:#102b4e;}
              html body #root .altamira-patrocinio-v2 .ap-panel .ap-card-light :is(strong,p,span){color:#102b4e!important;-webkit-text-fill-color:#102b4e!important;}
              .altamira-patrocinio-v2 .ap-card-light svg{color:#a97b19;}
              .altamira-patrocinio-v2 .ap-actions{display:flex;flex-wrap:wrap;gap:7px;align-items:center;}
              html body #root .altamira-patrocinio-v2 .ap-action{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:8px 12px;border:1px solid #f4d36a;border-radius:24px;background:#102b4e!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-weight:750;font-size:.92rem;line-height:1.25;box-sizing:border-box;text-decoration:none;white-space:normal;cursor:pointer;text-align:center;}
              html body #root .altamira-patrocinio-v2 .ap-primary{background:linear-gradient(135deg,#ffe38a,#e7b734)!important;color:#10213b!important;-webkit-text-fill-color:#10213b!important;}
              .altamira-patrocinio-v2 .ap-action:focus-visible,.altamira-patrocinio-v2 summary:focus-visible{outline:2px solid #fff;outline-offset:3px;}
              .altamira-patrocinio-v2 .ap-panel summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;font-weight:700;color:#f4d36a;}
              .altamira-patrocinio-v2 .ap-panel details{min-width:0;}
              .altamira-patrocinio-v2 .ap-panel summary::after{content:'+';margin-left:auto;}
              .altamira-patrocinio-v2 .ap-panel details[open] summary::after{content:'−';}
              .altamira-patrocinio-v2 .ap-contacto{scroll-margin-top:160px;}
              html body #root .altamira-patrocinio-v2 dialog.ap-dialogo-colab{position:fixed;inset:0;margin:auto;width:min(94vw,620px);max-width:94vw;max-height:88vh;max-height:88dvh;box-sizing:border-box;padding:14px;border:1px solid #d5b34d;border-radius:16px;background:linear-gradient(145deg,#193c65,#0b203b)!important;color:#fff!important;overflow:auto;overscroll-behavior:contain;box-shadow:0 12px 50px #0008;}
              .altamira-patrocinio-v2 dialog.ap-dialogo-colab:not([open]){display:none!important;}
              .altamira-patrocinio-v2 dialog.ap-dialogo-colab::backdrop{background:rgba(3,12,25,.76);}
              .altamira-patrocinio-v2 .ap-dialogo-cabecera{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;}
              html body #root .altamira-patrocinio-v2 .ap-dialogo-colab .ap-dialogo-contenido{padding:0!important;margin:0!important;background:transparent!important;border:0!important;box-shadow:none!important;}
              html body #root .altamira-patrocinio-v2 .ap-dialogo-colab :is(h3,.patrocinadores-etiqueta,.ap-gold){color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
              html body #root .altamira-patrocinio-v2 .ap-dialogo-colab :is(p,label,label span){color:#fff!important;-webkit-text-fill-color:#fff!important;}
              .altamira-patrocinio-v2 .ap-dialogo-campos{min-inline-size:0;padding:0;border:0;margin:0;}
              html body #root .altamira-patrocinio-v2 .ap-dialogo-colab :is(input:not([type=checkbox]),select,textarea){background:#fff!important;color:#102b4e!important;-webkit-text-fill-color:#102b4e!important;font-size:16px;max-width:100%;width:100%;box-sizing:border-box;}
              .altamira-patrocinio-v2 .ap-dialogo-colab .patrocinadores-form-feedback{white-space:pre-line;overflow-wrap:anywhere;}
              .altamira-patrocinio-v2 .ap-dialogo-colab button:disabled{opacity:.55;cursor:not-allowed;}
              @media(max-width:520px){.altamira-patrocinio-v2 .ap-dialogo-campos{grid-template-columns:1fr;}.altamira-patrocinio-v2 .ap-dialogo-campos .patrocinadores-campo-completo{grid-column:1;}}

              html body #root .altamira-patrocinio-v2 #contacto-patrocinio>img.ap-escudo-limpio{background:transparent!important;padding:0!important;border:0!important;box-shadow:none!important;border-radius:50%;object-fit:cover!important;box-sizing:border-box;aspect-ratio:1;clip-path:circle(50% at 50% 50%);flex-shrink:0;}
              .altamira-patrocinio-v2 .ap-link-input{width:100%;min-width:0;box-sizing:border-box;font-size:16px;padding:8px;border-radius:8px;background:#fff;color:#102b4e;}
              .altamira-patrocinio-v2 .ap-small{font-size:.82rem;line-height:1.4;}
              .altamira-patrocinio-v2 .ap-directory{text-align:center;border:1px dashed #caaa35;border-radius:12px;padding:12px;}
              @media(max-width:520px){.altamira-patrocinio-v2 .ap-hero{grid-template-columns:minmax(0,1fr);}.altamira-patrocinio-v2 .ap-hero img{height:170px;min-height:0;border-left:0;border-top:3px solid #d5ad42;object-position:center 45%;}.altamira-patrocinio-v2 .ap-copy{padding:13px;}.altamira-patrocinio-v2 .ap-actions .ap-action{flex:1 1 135px;}.altamira-patrocinio-v2 .ap-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.altamira-patrocinio-v2 .ap-grid-3{grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));}.altamira-patrocinio-v2 .ap-card{padding:9px;}.altamira-patrocinio-v2 .ap-card p{font-size:.86rem;}.altamira-patrocinio-v2 .patrocinadores-contacto-final{display:flex;flex-direction:column;align-items:center;text-align:center;}.altamira-patrocinio-v2 .patrocinadores-contacto-final>img{width:72px;height:72px;object-fit:contain;}}
              @media(max-width:340px){.altamira-patrocinio-v2 .ap-grid{grid-template-columns:1fr;}}
            `}</style>
            <section className="ap-panel ap-hero">
              <div className="ap-copy">
                <span className="ap-kicker ap-gold">TEMPORADA 2026/27 · PICANYA</span>
                <h3>Haz crecer el deporte local con nosotros</h3>
                <p>No patrocines solo un equipo. Impulsa una familia. Una oportunidad para empresas y profesionales que creen en el deporte, la formación y la comunidad.</p>
                <div className="ap-actions"><button type="button" className="ap-action ap-primary" aria-haspopup="dialog" onClick={()=>{const dialogo=dialogoColaboradorRef.current;if(dialogo&&!dialogo.open)dialogo.showModal();}}><Handshake size={18}/> Quiero colaborar <ArrowRight size={16}/></button><button type="button" className="ap-action" onClick={descargarDossierPatrocinioAltamira}><Info size={17}/> Descargar dossier PDF</button></div>
              </div>
              <img src="https://c78ee855be.cbaul-cdnwnd.com/d118c1f388c7253a2a247fc2967e9cfe/200000008-09e1d09e20/dando%20instruciones.jpg?ph=c78ee855be" alt="Jugadoras del Altamira durante una sesión deportiva" fetchPriority="high"/>
            </section>
            <section className="ap-panel">
              <h3>¿Por qué colaborar?</h3>
              <div className="ap-grid ap-grid-3">
                {[[Award,'Visibilidad local','Acerca tu marca a la comunidad de Picanya.'],[Trophy,'Apoyo al deporte base','Impulsa la formación y el desarrollo deportivo.'],[Handshake,'Valores compartidos','Esfuerzo, respeto, igualdad y trabajo en equipo.']].map(([Icono,titulo,desc])=><article className="ap-card" key={titulo}><Icono size={23}/><strong>{titulo}</strong><p>{desc}</p></article>)}
              </div>
              <p className="ap-small" style={{marginTop:10}}>Cuatro categorías: Benjamín, Alevín, Juvenil y Promoción Valenta. Un escudo, una familia.</p>
            </section>
            <section className="ap-panel">
              <h3>Formas de colaborar</h3>
              <div className="ap-grid">
                {[[Award,'Apoyo económico','Impulsa las actividades del club.'],[Trophy,'Material y equipamiento','Equipaciones y recursos deportivos.'],[Handshake,'Servicios profesionales','Pon tu experiencia al servicio del proyecto.'],[Calendar,'Patrocinio de eventos','Apoya torneos y actividades especiales.']].map(([Icono,titulo,desc])=><article className="ap-card ap-card-light" key={titulo}><Icono size={23}/><strong>{titulo}</strong><p>{desc}</p></article>)}
              </div>
            </section>
            <section className="ap-panel">
              <h3>Empresas que hacen equipo con nosotros</h3>
              <div className="ap-directory"><Handshake size={28} color="#f4d36a"/><p><strong>Tu empresa puede estar aquí</strong></p><p className="ap-small">Mostraremos las empresas colaboradoras cuando sus acuerdos y permisos de publicación estén confirmados.</p><button type="button" className="ap-action ap-primary" aria-haspopup="dialog" onClick={()=>{const dialogo=dialogoColaboradorRef.current;if(dialogo&&!dialogo.open)dialogo.showModal();}}><Handshake size={18}/> Quiero colaborar <ArrowRight size={16}/></button></div>
            </section>
            <section className="ap-panel">
              <h3>Modalidades de patrocinio</h3>
              <div className="ap-grid">
                {[['👑','Patrocinador oficial','Colaboración principal y presencia destacada.'],['🥇','Oro','Presencia en soportes deportivos y digitales.'],['🥈','Plata','Visibilidad digital y acciones del club.'],['🥉','Bronce','Una opción flexible para comercios locales.'],['🤝','Amigo del Altamira','Material, servicios, descuentos u otras ayudas.']].map(([icono,titulo,desc])=><article className="ap-card" key={titulo}><strong>{icono} {titulo}</strong><p>{desc}</p></article>)}
              </div>
              <p className="ap-small" style={{marginTop:9}}>Modalidades orientativas: las aportaciones y contraprestaciones se acuerdan con Directiva, según disponibilidad y permisos.</p>
              <details><summary>Posibilidades de visibilidad para tu marca</summary><ul><li>Equipaciones, carteles y soportes del club.</li><li>Aplicación, web, redes y comunicaciones.</li><li>Torneos, actividades y gala anual.</li><li>Enlace a tu negocio, agradecimiento y resumen de acciones acordadas.</li></ul></details>
            </section>
            <section className="ap-panel">
              <h3>Juntos hacemos posible el futuro</h3>
              <div className="ap-grid">
                {[['👕','Equipa a nuestros jugadores','Equipaciones y material.'],['⚽','Impulsa el fútbol base','Recursos para entrenar.'],['💗','Deporte femenino','Más oportunidades para nuestras jugadoras.'],['🚌','Acompáñanos en el camino','Desplazamientos y torneos.'],['🏆','Construyendo campeones','Formación y desarrollo.']].map(([icono,titulo,desc])=><article className="ap-card" key={titulo}><strong>{icono} {titulo}</strong><p>{desc}</p></article>)}
              </div><p className="ap-small" style={{marginTop:9}}>Propuestas de colaboración sujetas a confirmación del club; no son campañas de recaudación ni compromisos ya aprobados.</p>
            </section>
            <section className="ap-panel" style={{textAlign:'center'}}>
              <Award size={38} color="#f4d36a"/>
              <h3>Corazón de Oro Altamira</h3>
              <p>Por creer en nuestros jugadores, apoyar nuestros sueños y formar parte de nuestra familia.</p>
              <p className="ap-small">Propuesta de reconocimiento a empresas colaboradoras, previa aprobación de Directiva.</p>
            </section>
            <section className="ap-panel">
              <details><summary>Nuestro proyecto y nuestros equipos</summary>
                <h3>Formamos deportistas. Acompañamos personas.</h3>
                <p>Creemos en el aprendizaje, el esfuerzo, la humildad, el compañerismo y la responsabilidad.</p>
            <section className="patrocinadores-galeria" style={{ margin: '22px 0', padding: '22px', borderRadius: 18, background: 'linear-gradient(145deg, rgba(16,35,62,.96), rgba(28,55,88,.92))', border: '1px solid rgba(202,170,53,.42)' }}>
              <div className="patrocinadores-seccion-cabecera">
                <span className="patrocinadores-etiqueta" style={{ color: '#CAAA35', fontSize: 13, fontWeight: 900 }}>NUESTROS EQUIPOS</span>
                <h3 style={{ color: '#f4d36a', fontSize: '1.2em' }}>El Altamira se construye en equipo.</h3>
                <p style={{ color: '#ffffff', fontSize: '1.02em' }}>Estas fotografías pertenecen a las plantillas femeninas del C.D. Rafael Altamira Picanya publicadas en la web oficial del club.</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14, marginTop: 16 }}>
                <figure style={{ margin: 0, overflow: 'hidden', borderRadius: 14, background: '#0b1728', border: '1px solid rgba(202,170,53,.35)' }}>
                  <img
                    src="https://c78ee855be.cbaul-cdnwnd.com/d118c1f388c7253a2a247fc2967e9cfe/200000286-37c8037c81/FEMENINO%20JUVENIL%20-CADETE.jpeg?ph=c78ee855be"
                    alt="Equipo juvenil-cadete femenino del C.D. Rafael Altamira Picanya, temporada 2025/2026"
                    loading="lazy"
                    style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
                  <figcaption style={{ padding: '12px 14px', color: '#f4d36a', fontWeight: 800, textAlign: 'center' }}>Juvenil-Cadete femenino · 2025/2026</figcaption>
                </figure>
                <figure style={{ margin: 0, overflow: 'hidden', borderRadius: 14, background: '#0b1728', border: '1px solid rgba(202,170,53,.35)' }}>
                  <img
                    src="https://c78ee855be.cbaul-cdnwnd.com/d118c1f388c7253a2a247fc2967e9cfe/200000288-5521555217/SENIOR%20FEMENINO.jpeg?ph=c78ee855be"
                    alt="Equipo senior femenino del C.D. Rafael Altamira Picanya, temporada 2025/2026"
                    loading="lazy"
                    style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
                  <figcaption style={{ padding: '12px 14px', color: '#f4d36a', fontWeight: 800, textAlign: 'center' }}>Senior femenino · 2025/2026</figcaption>
                </figure>
              </div>
            </section>


              </details>
            </section>
            <section className="ap-panel">
              <h3>Comparte nuestro proyecto</h3>
              <div className="ap-actions"><button type="button" className="ap-action" onClick={async()=>{const u=new URL(window.location.pathname,window.location.origin);u.searchParams.set('vista','patrocinadores');setMostrarEnlacePatrocinio(true);try{await navigator.clipboard.writeText(u.href);setMensajeEnlacePatrocinio('Enlace copiado.');}catch{setMensajeEnlacePatrocinio('Mantén pulsado el enlace para copiarlo.');}}}>Copiar enlace público</button><button type="button" className="ap-action" onClick={descargarDossierPatrocinioAltamira}>Descargar dossier PDF</button></div>
              {mostrarEnlacePatrocinio&&<div style={{marginTop:8}}><input className="ap-link-input" aria-label="Enlace público de patrocinadores" readOnly value={window.location.origin+window.location.pathname+'?vista=patrocinadores'} onFocus={e=>e.target.select()}/><p role="status" className="ap-small">{mensajeEnlacePatrocinio}</p></div>}
              <p className="ap-small" style={{marginTop:8}}>Comparte el enlace de esta versión del club con quien esté interesado en colaborar.</p>
            </section>
            {sesionIniciada&&isAdmin&&['directiva','dani','sergio'].includes(perfil?.gestionProfileId)&&<section className="ap-panel"><h3>Gestión privada · Directiva</h3><div className="ap-actions"><button type="button" className="ap-action" onClick={()=>{setPerfilSubtab('colaboraciones');setTab('perfil');}}>Solicitudes recibidas</button><button type="button" className="ap-action" onClick={()=>{setPerfilSubtab('directiva-colaboradores');setTab('perfil');}}>Acuerdos y renovaciones</button></div></section>}
            <dialog ref={dialogoColaboradorRef} id="formulario-colaboracion" aria-labelledby="ap-colab-titulo" className="ap-dialogo-colab" onCancel={e=>{if(enviandoColaborador)e.preventDefault();}}>
              <div className="ap-dialogo-cabecera"><span className="ap-kicker ap-gold">C.D. RAFAEL ALTAMIRA PICANYA</span><button type="button" className="ap-action" disabled={enviandoColaborador} aria-label="Cerrar formulario de colaboración" onClick={()=>dialogoColaboradorRef.current?.close()}>✕</button></div>
              <section className="patrocinadores-formulario ap-dialogo-contenido">
              <div className="patrocinadores-seccion-cabecera">
                <span className="patrocinadores-etiqueta">DA EL PASO</span>
                <h3 id="ap-colab-titulo">¿Tu empresa quiere colaborar?</h3>
                <p>Cuéntanos tu propuesta. La Directiva del club la revisará y se pondrá en contacto contigo.</p>
              </div>
              {resultadoColaborador && (
                <div className={`patrocinadores-form-feedback ${resultadoColaborador.startsWith('Hemos enviado') || resultadoColaborador.startsWith('Tu propuesta') ? 'success' : 'error'}`} role="status">
                  {resultadoColaborador}
                </div>
              )}
              <form onSubmit={handleEnviarSolicitudColaborador}>
                <fieldset className="patrocinadores-form-grid ap-dialogo-campos" disabled={enviandoColaborador}>
                <div className="patrocinadores-campo">
                  <label htmlFor="colab-empresa">Nombre de la empresa *</label>
                  <input id="colab-empresa" name="empresa" autoComplete="organization" maxLength={120} required value={formColaborador.empresa} onChange={(e) => setFormColaborador(v => ({ ...v, empresa: e.target.value }))} placeholder="Nombre comercial" />
                </div>
                <div className="patrocinadores-campo">
                  <label htmlFor="colab-contacto">Persona de contacto *</label>
                  <input id="colab-contacto" name="contacto" autoComplete="name" maxLength={100} required value={formColaborador.contacto} onChange={(e) => setFormColaborador(v => ({ ...v, contacto: e.target.value }))} placeholder="Nombre y apellidos" />
                </div>
                <div className="patrocinadores-campo">
                  <label htmlFor="colab-telefono">Teléfono *</label>
                  <input id="colab-telefono" name="telefono" type="tel" autoComplete="tel" maxLength={30} required value={formColaborador.telefono} onChange={(e) => setFormColaborador(v => ({ ...v, telefono: e.target.value }))} placeholder="Teléfono de contacto" />
                </div>
                <div className="patrocinadores-campo">
                  <label htmlFor="colab-email">Correo electrónico *</label>
                  <input id="colab-email" name="email" type="email" autoComplete="email" maxLength={160} required value={formColaborador.email} onChange={(e) => { const email = e.target.value; setFormColaborador(v => ({ ...v, email })); if (email.toLowerCase() !== formColaborador.email.toLowerCase()) { setCodigoColaboradorEnviado(false); setCodigoColaborador(""); } }} placeholder="empresa@correo.com" />
                </div>
                <div className="patrocinadores-campo patrocinadores-campo-completo">
                  <label htmlFor="colab-tipo">¿Cómo te gustaría colaborar? *</label>
                  <select id="colab-tipo" name="tipo" required value={formColaborador.tipo} onChange={(e) => setFormColaborador(v => ({ ...v, tipo: e.target.value }))}>
                    <option value="">Selecciona una opción</option>
                    <option value="Apoyo económico">Apoyo económico</option>
                    <option value="Material y equipamiento">Material y equipamiento</option>
                    <option value="Servicios profesionales">Servicios profesionales</option>
                    <option value="Apoyo a actividades o eventos">Apoyo a actividades o eventos</option>
                    <option value="Otra propuesta">Otra propuesta</option>
                  </select>
                </div>
                <div className="patrocinadores-campo patrocinadores-campo-completo">
                  <label htmlFor="colab-mensaje">Cuéntanos tu propuesta (opcional)</label>
                  <textarea id="colab-mensaje" name="mensaje" rows={4} maxLength={2000} value={formColaborador.mensaje} onChange={(e) => setFormColaborador(v => ({ ...v, mensaje: e.target.value }))} placeholder="Explícanos brevemente cómo te gustaría apoyar al club..." />
                </div>
                <div className="patrocinadores-honeypot" aria-hidden="true">
                  <label htmlFor="colab-website">No rellenar</label>
                  <input id="colab-website" tabIndex={-1} autoComplete="off" value={formColaborador.website} onChange={(e) => setFormColaborador(v => ({ ...v, website: e.target.value }))} />
                </div>
                <label className="patrocinadores-consentimiento patrocinadores-campo-completo">
                  <input type="checkbox" required checked={formColaborador.consentimiento} onChange={(e) => setFormColaborador(v => ({ ...v, consentimiento: e.target.checked }))} />
                  <span>He leído la información de privacidad y autorizo al club a utilizar estos datos únicamente para atender esta propuesta de colaboración. *</span>
                </label>
                <p className="patrocinadores-privacidad patrocinadores-campo-completo">Responsable: C.D. Rafael Altamira Picanya F.S. Finalidad: gestionar tu propuesta y contactar contigo. Base jurídica: tu consentimiento. Los datos no se publicarán ni se cederán a terceros salvo obligación legal. Podrás solicitar acceso, rectificación o supresión a través de <a href="mailto:altamirafutbolsala@gmail.com?subject=Protecci%C3%B3n%20de%20datos%20-%20C.D.%20Rafael%20Altamira%20Picanya">este enlace de contacto</a>.</p>
                {codigoColaboradorEnviado && (
                  <div className="patrocinadores-campo patrocinadores-campo-completo">
                    <label htmlFor="colab-codigo">Código de verificación del correo *</label>
                    <input id="colab-codigo" name="codigo" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={codigoColaborador} onChange={(e) => setCodigoColaborador(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Introduce el código de 6 cifras" />
                    <p className="patrocinadores-privacidad">El código caduca en 10 minutos. Si no lo encuentras, revisa la carpeta de correo no deseado.</p>
                  </div>
                )}
                <div className="patrocinadores-campo-completo">
                  <button className="patrocinadores-enviar-btn" type="submit" disabled={enviandoColaborador}>
                    <Handshake size={18} /> {enviandoColaborador ? (codigoColaboradorEnviado ? 'Verificando…' : 'Enviando código…') : (codigoColaboradorEnviado ? 'Verificar correo y enviar propuesta' : 'Enviar código de verificación')}
                  </button>
                  {codigoColaboradorEnviado && (
                    <button className="patrocinadores-enviar-btn" type="button" disabled={enviandoColaborador} onClick={() => { setCodigoColaboradorEnviado(false); setCodigoColaborador(''); setResultadoColaborador('Puedes revisar el correo y solicitar un código nuevo.'); }}>
                      Solicitar otro código
                    </button>
                  )}
                </div>
              </fieldset>
              </form>
              <div className="ap-actions" style={{marginTop:14}}><button type="button" className="ap-action" disabled={enviandoColaborador} onClick={()=>dialogoColaboradorRef.current?.close()}>Cerrar formulario</button></div>
              </section>
            </dialog>

            <section id="contacto-patrocinio" className="patrocinadores-contacto-final ap-contacto">
              <img className="ap-escudo-limpio" src="/escudo.png" alt="" />
              <div>
                <span className="patrocinadores-etiqueta">¿LO HACEMOS JUNTOS?</span>
                <h3>Hablemos de cómo colaborar.</h3>
                <p>Cuéntanos qué tipo de colaboración tienes en mente. Estaremos encantados de escucharte y preparar una propuesta.</p>
                <a href="mailto:altamirafutbolsala@gmail.com?subject=Patrocinio%20C.D.%20Rafael%20Altamira%20Picanya" className="patrocinadores-contacto-link">
                  <ExternalLink size={16} /> Enviar correo al club
                </a>
                <a href="tel:+34615828621" className="patrocinadores-contacto-link">
                  <ExternalLink size={16} /> Llamar al club
                </a>
                <a href="https://wa.me/34615828621?text=Hola%2C%20contacto%20con%20el%20C.D.%20Rafael%20Altamira%20Picanya%20por%20una%20posible%20colaboraci%C3%B3n." target="_blank" rel="noopener noreferrer" className="patrocinadores-contacto-link">
                  <ExternalLink size={16} /> Contactar por WhatsApp
                </a>
                <a href="https://altamira-futbol-sala.webnode.es/" target="_blank" rel="noopener noreferrer" className="patrocinadores-web-link">
                  Visita la web oficial del club
                </a>
                <div className="patrocinadores-redes" aria-label="Redes sociales oficiales del club">
                  <a href="https://www.facebook.com/share/1D2i7Yz4JZ/" target="_blank" rel="noopener noreferrer" className="patrocinadores-red-social facebook" aria-label="Facebook oficial del club">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.6v2H7v3.2h2.8V21h3.7Z" /></svg>
                    <span>Facebook</span>
                  </a>
                  <a href="https://www.instagram.com/altamirapicanyafsf?avpt=MWV4c3F2YnpnYmxxag==" target="_blank" rel="noopener noreferrer" className="patrocinadores-red-social instagram" aria-label="Instagram oficial del club">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.8" cy="6.5" r="1.2"/></svg>
                    <span>Instagram</span>
                  </a>
                  <a href="https://www.instagram.com/altamirapicanya2020?fqnt=a2t3eDA5Y3F1d3li" target="_blank" rel="noopener noreferrer" className="patrocinadores-red-social instagram-femenino" aria-label="Instagram del equipo femenino">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.8" cy="6.5" r="1.2"/></svg>
                    <span>Instagram femenino</span>
                  </a>
                </div>
              </div>
            </section>
          </section>
        )}

        {tab === 'perfil' && (
          <div>
            <div className="section-header club-themed-header" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
              <h2 className="section-title"><User size={19} /> Mi Perfil y Usuarios</h2>
              {isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && (
                <button
                  type="button"
                  aria-label="Abrir menú de Directiva"
                  aria-expanded={menuDirectivaAbierto}
                  onClick={() => {setAreaMenuDirectiva('');setMenuDirectivaAbierto(true);}}
                  style={{display:'inline-flex',alignItems:'center',gap:8,background:'#102b4e',color:'#f4d36a',border:'1px solid #CAAA35',borderRadius:10,padding:'9px 13px',fontWeight:700,cursor:'pointer',flexShrink:0}}
                >
                  <Menu size={21}/> Menú
                </button>
              )}
            </div>

            {menuDirectivaAbierto && isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && (
              <div
                role="presentation"
                onClick={() => setMenuDirectivaAbierto(false)}
                style={{position:'fixed',inset:0,zIndex:3000,background:'rgba(3,10,20,.72)',display:'flex',justifyContent:'flex-start'}}
              >
                <aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="Menú de gestión de Directiva"
                  className="altamira-menu-directiva"
                  onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setMenuDirectivaAbierto(false);}}}
                  onClick={(e) => e.stopPropagation()}
                  style={{width:'min(88vw,360px)',height:'100%',overflowY:'auto',background:'#102b4e',borderRight:'3px solid #CAAA35',boxShadow:'8px 0 28px rgba(0,0,0,.35)',padding:'18px 14px',boxSizing:'border-box'}}
                >
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,paddingBottom:14,borderBottom:'1px solid rgba(244,211,106,.35)'}}>
                    <div>
                      <div style={{fontWeight:800,color:'#f4d36a',fontSize:18}}>C.D. Rafael Altamira</div>
                      <div style={{fontSize:12,color:'#dbe7f5'}}>Centro de gestión de Directiva</div>
                    </div>
                    <button type="button" autoFocus aria-label="Cerrar menú" onClick={() => setMenuDirectivaAbierto(false)} style={{background:'rgba(255,255,255,.1)',color:'#fff',border:'1px solid rgba(255,255,255,.25)',borderRadius:9,padding:'7px 11px',fontSize:22,cursor:'pointer',lineHeight:1}}>×</button>
                  </div>
                  <style>{`
                    .altamira-menu-directiva .amd-area,.altamira-menu-directiva .amd-acceso{
                      appearance:none;display:flex;align-items:center;text-align:left;gap:10px;width:100%;min-width:0;min-height:44px;
                      box-sizing:border-box;border-radius:10px;font:inherit;line-height:1.3;cursor:pointer;white-space:normal;
                      overflow-wrap:anywhere;touch-action:manipulation;
                    }
                    html body #root .altamira-menu-directiva .amd-area{background:#19395e!important;border:1px solid #b99b50!important;color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;padding:11px 12px;font-weight:750;}
                    html body #root .altamira-menu-directiva .amd-area[aria-expanded=true]{background:#254c77!important;border-color:#f4d36a!important;}
                    html body #root .altamira-menu-directiva .amd-acceso{background:#102b4e!important;border:1px solid #49617c!important;color:#fff!important;-webkit-text-fill-color:#fff!important;padding:9px 10px;}
                    html body #root .altamira-menu-directiva .amd-acceso[aria-current=page]{border-color:#f4d36a!important;background:#254c77!important;}
                    .altamira-menu-directiva :is(.amd-area,.amd-acceso):focus-visible{outline:2px solid #f4d36a;outline-offset:2px;}
                    .altamira-menu-directiva :is(.amd-area,.amd-acceso) svg{flex-shrink:0;}
                    .altamira-menu-directiva .amd-texto{flex:1;min-width:0;}
                    .altamira-menu-directiva .amd-submenu{display:grid;gap:5px;padding:7px 0 3px 12px;border-left:1px solid #b99b50;margin-left:12px;}
                    .altamira-menu-directiva .amd-contadores{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;font-size:11px;font-weight:600;}
                    html body #root .altamira-menu-directiva .amd-contador{background:#334155;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:12px;padding:3px 7px;}
                    html body #root .altamira-menu-directiva .amd-urgente{background:#8b1e2d;}
                  `}</style>
                  <nav aria-label="Áreas de gestión de Directiva" style={{display:'grid',gap:8,marginTop:14}}>
                    {[
                      {id:"panel",titulo:"Panel de Directiva",Icono:Shield,abrir:()=>{setPerfilSubtab('panel-directiva');setMenuDirectivaAbierto(false);}},
                      {id:"jugadores",titulo:"Gestión de jugadores",Icono:User,items:[{id:"plantilla",titulo:"Equipos y plantilla",abrir:()=>{setTab('plantilla');setMenuDirectivaAbierto(false);}},{id:"directiva-altas-bajas",titulo:"Altas y bajas de jugadores",abrir:()=>{setPerfilSubtab('directiva-altas-bajas');setMenuDirectivaAbierto(false);}},{id:"directiva-renovaciones",titulo:"Renovaciones de jugadores",abrir:()=>{setPerfilSubtab('directiva-renovaciones');setMenuDirectivaAbierto(false);}},{id:"directiva-documentacion-jugadores",titulo:"Documentación de jugadores",abrir:()=>{setPerfilSubtab('directiva-documentacion-jugadores');setMenuDirectivaAbierto(false);}},{id:"directiva-seguimiento",titulo:"📒 Cuaderno del entrenador",abrir:()=>{setPerfilSubtab('directiva-seguimiento');setMenuDirectivaAbierto(false);}}]},
                      {id:"deportiva",titulo:"Gestión deportiva",Icono:Trophy,items:[{id:"partidos",titulo:"Actividad deportiva",abrir:()=>{setTab('partidos');setMenuDirectivaAbierto(false);}},{id:"directiva-convocatorias",titulo:"Convocatorias",abrir:()=>{setPerfilSubtab('directiva-convocatorias');setMenuDirectivaAbierto(false);}},{id:"directiva-disponibilidad",titulo:"Disponibilidad deportiva",abrir:()=>{setPerfilSubtab('directiva-disponibilidad');setMenuDirectivaAbierto(false);}},{id:"directiva-plan-temporada",titulo:"Planificación de temporada",abrir:()=>{setPerfilSubtab('directiva-plan-temporada');setMenuDirectivaAbierto(false);} },{id:"directiva-pospartido",titulo:"Informe pospartido",abrir:()=>{setPerfilSubtab('directiva-pospartido');setMenuDirectivaAbierto(false);} },{id:"directiva-minutos",titulo:"Control de minutos",abrir:()=>{setPerfilSubtab('directiva-minutos');setMenuDirectivaAbierto(false);} },{id:"directiva-evaluaciones",titulo:"Evaluación trimestral",abrir:()=>{setPerfilSubtab('directiva-evaluaciones');setMenuDirectivaAbierto(false);} },{id:"directiva-rivales",titulo:"🔍 Análisis del rival",abrir:()=>{setPerfilSubtab('directiva-rivales');setMenuDirectivaAbierto(false);}},{id:"directiva-entrenamientos",titulo:"Planificación de entrenamientos",abrir:()=>{setPerfilSubtab('directiva-entrenamientos');setMenuDirectivaAbierto(false);}},{id:"directiva-pizarra",titulo:"Pizarra táctica",abrir:()=>{setPerfilSubtab('directiva-pizarra');setMenuDirectivaAbierto(false);}},{id:"directiva-sanciones",titulo:"Sanciones federativas",abrir:()=>{setPerfilSubtab('directiva-sanciones');setMenuDirectivaAbierto(false);}}]},
                      {id:"salud",titulo:"Salud y seguridad deportiva",Icono:CheckCircle2,items:[{id:"directiva-protocolo-accidentes",titulo:"Protocolo de accidentes",abrir:()=>{setPerfilSubtab('directiva-protocolo-accidentes');setMenuDirectivaAbierto(false);}},{id:"directiva-seguro-deportivo",titulo:"Seguro deportivo",abrir:()=>{setPerfilSubtab('directiva-seguro-deportivo');setMenuDirectivaAbierto(false);}},{id:"directiva-botiquines",titulo:"Botiquines y caducidades",abrir:()=>{setPerfilSubtab('directiva-botiquines');setMenuDirectivaAbierto(false);}}]},
                      {id:"economia",titulo:"Economía y cuotas",Icono:Lock,items:[{id:"directiva-economia",titulo:"Economía del club",abrir:()=>{setPerfilSubtab('directiva-economia');setMenuDirectivaAbierto(false);}},{id:"directiva-cuotas",titulo:"Control de cuotas",abrir:()=>{setPerfilSubtab('directiva-cuotas');setMenuDirectivaAbierto(false);}}]},
                      {id:"administracion",titulo:"Administración del club",Icono:Pencil,items:[{id:"directiva-tareas",titulo:"Tareas de Directiva",abrir:()=>{setPerfilSubtab('directiva-tareas');setMenuDirectivaAbierto(false);}},{id:"directiva-actas",titulo:"Actas de reuniones",abrir:()=>{setPerfilSubtab('directiva-actas');setMenuDirectivaAbierto(false);}},{id:"directiva-documentos",titulo:"Documentos y vencimientos",abrir:()=>{setPerfilSubtab('directiva-documentos');setMenuDirectivaAbierto(false);}},{id:"directiva-inventario",titulo:"Inventario de material",abrir:()=>{setPerfilSubtab('directiva-inventario');setMenuDirectivaAbierto(false);}},{id:"directiva-incidencias",titulo:"Gestión de incidencias",abrir:()=>{setPerfilSubtab('directiva-incidencias');setMenuDirectivaAbierto(false);}},{id:"directiva-agenda",titulo:"Agenda interna",abrir:()=>{setPerfilSubtab('directiva-agenda');setMenuDirectivaAbierto(false);}}]},
                      {id:"avisos",titulo:"Avisos y comunicación",Icono:Bell,abrir:()=>{setTab('avisos');setMenuDirectivaAbierto(false);}},
                      {id:"colaboradores",titulo:"Colaboradores",Icono:Handshake,items:[{id:"colaboraciones",titulo:"Solicitudes de colaboración",abrir:()=>{setPerfilSubtab('colaboraciones');setMenuDirectivaAbierto(false);}},{id:"directiva-colaboradores",titulo:"Registro de colaboradores",abrir:()=>{setPerfilSubtab('directiva-colaboradores');setMenuDirectivaAbierto(false);}}]},
                      {id:"seguridad",titulo:"Usuarios y seguridad",Icono:Shield,items:[{id:"usuarios",titulo:"Usuarios y perfiles",abrir:()=>{setPerfilSubtab('usuarios');setMenuDirectivaAbierto(false);cargarPerfilesSiToca(true);}},{id:"directiva-consumo-firebase",titulo:"Consumo de Firebase",abrir:()=>{setPerfilSubtab('directiva-consumo-firebase');setMenuDirectivaAbierto(false);}}]},
                      {id:"perfil",titulo:"Mi perfil y seguridad de cuenta",Icono:User,abrir:()=>{setPerfilSubtab('mi-perfil');setMenuDirectivaAbierto(false);}}
                    ].map(area=>{
                      const abierto=areaMenuDirectiva===area.id;
                      const Icono=area.Icono;
                      const tareasPendientes=tareasDirectiva.filter(t=>!t.archivada&&['pendiente','en_curso'].includes(t.estado)).length;
                      return <div key={area.id}>
                        <button type="button" className="amd-area"
                          aria-expanded={area.items?abierto:undefined}
                          aria-controls={area.items?'amd-submenu-'+area.id:undefined}
                          onClick={area.abrir||(()=>setAreaMenuDirectiva(actual=>actual===area.id?'':area.id))}>
                          <Icono size={20} aria-hidden="true"/>
                          <span className="amd-texto">{area.titulo}
                            {area.id==='avisos'&&<span className="amd-contadores">
                              <span className="amd-contador">Sin leer: {resumenPanelDirectiva.avisosSinLeer}</span>
                              <span className="amd-contador amd-urgente">Urgentes: {resumenPanelDirectiva.avisosUrgentes}</span>
                            </span>}
                            {area.id==='administracion'&&tareasPendientes>0&&<span className="amd-contadores"><span className="amd-contador">Tareas abiertas cargadas: {tareasPendientes}</span></span>}
                          </span>
                          <span aria-hidden="true" style={{fontSize:17,flexShrink:0}}>{area.items?(abierto?'⌃':'⌄'):'›'}</span>
                        </button>
                        {area.items&&<div id={'amd-submenu-'+area.id} hidden={!abierto} style={abierto?undefined:{display:'none'}} className="amd-submenu">
                          {area.items.map(item=><button type="button" key={item.id} className="amd-acceso" aria-current={perfilSubtab===item.id?'page':undefined} onClick={item.abrir}>
                            <span className="amd-texto">{item.titulo}{item.id==='usuarios'?' ('+totalPerfilesVisibles+')':''}</span><span aria-hidden="true">›</span>
                          </button>)}
                        </div>}
                      </div>;
                    })}
                  </nav>
                </aside>
              </div>
            )}

            {perfilSubtab === 'panel-directiva' && isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && (
              <section className="gestion-colaboraciones-panel">
                <section className="card form-box">
                  <div className="info-card-title">Certificados y justificantes internos</div>
                  <p className="info-card-sub">Genera un borrador de pertenencia al club a partir de un perfil registrado. Revisa y firma el documento antes de entregarlo.</p>
                  <form onSubmit={e=>{
                    e.preventDefault();
                    const datos=new FormData(e.currentTarget);
                    const jugador=seleccionarJugadorCertificado(perfilesClub,datos.get('jugador'));
                    if(!jugador){window.alert('El perfil seleccionado ya no está disponible o no es único. Selecciona de nuevo.');return;}
                    if(!jugador || !perfil?.nombre || !['directiva','dani','sergio'].includes(perfil?.gestionProfileId) || !isAdmin || !sesionIniciada) return;
                    const tipo=datos.get('tipo')==='justificante'?'JUSTIFICANTE INTERNO DE PERTENENCIA':'CERTIFICADO INTERNO DE PERTENENCIA';
                    const fecha=new Date().toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Madrid'});
                    const contenido=['C.D. Rafael Altamira Picanya FS',tipo,'BORRADOR PENDIENTE DE FIRMA','Consta un perfil de jugador registrado a nombre de '+jugador.nombre+'.','Categoría registrada: '+(jugador.categoria||'No indicada'),'Fecha de emisión: '+fecha,'Documento gestionado por '+perfil.nombre+' con fecha '+fecha,'No acredita licencia federativa vigente, asistencia ni pagos.','Firma de la persona responsable: __________________'].join('\n\n');
                    if(e.nativeEvent.submitter?.value==='pdf'){
                      const ventana=window.open('','_blank');
                      if(!ventana){window.alert('Permite las ventanas emergentes para imprimir el documento.');return;}
                      ventana.opener=null;
                      const doc=ventana.document;
                      doc.title='Documento interno Altamira';
                      const estilo=doc.createElement('style');
                      estilo.textContent='@page{size:A4;margin:25mm}body{font:16px/1.6 Arial,sans-serif;color:#142b45;margin:24px}h1{font-size:23px;border-bottom:2px solid #aa862c;padding-bottom:12px}p{white-space:pre-wrap;overflow-wrap:anywhere}';
                      doc.head.appendChild(estilo);
                      const titulo=doc.createElement('h1');titulo.textContent='C.D. Rafael Altamira Picanya FS';doc.body.appendChild(titulo);
                      const cuerpo=doc.createElement('p');cuerpo.textContent=contenido.split('\n\n').slice(1).join('\n\n');doc.body.appendChild(cuerpo);
                      ventana.focus();ventana.print();return;
                    }
                    const url=URL.createObjectURL(new Blob([contenido],{type:'text/plain;charset=utf-8'}));
                    const enlace=document.createElement('a'); enlace.href=url; enlace.download='documento-interno-altamira.txt'; document.body.appendChild(enlace); enlace.click(); enlace.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
                  }} style={{display:'grid',gap:8}}>
                    <label>Jugador<select className="field-input" name="jugador" required defaultValue=""><option value="" disabled>Seleccionar jugador</option>{jugadoresCertificables(perfilesClub).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria||'Sin categoría'}</option>)}</select></label>
                    <label>Tipo de documento<select className="field-input" name="tipo"><option value="certificado">Certificado de pertenencia</option><option value="justificante">Justificante de pertenencia</option></select></label>
                    <button className="btn-primary" type="submit">Descargar borrador</button><button className="btn-rsvp" type="submit" value="pdf">Imprimir / guardar como PDF</button>
                  </form>
                </section>
                <PanelAuditoriaPrivada />
                <PanelCopiasDeportivas />
                <PanelRevisionCopiaDeportiva />
                <PanelTutoresDirectiva perfiles={perfilesClub} />
                <PanelRevisionFamiliares perfiles={perfilesClub} />
                <PanelComprobacionEdad perfiles={perfilesClub} />
                <PanelRepresentacionLegal perfiles={perfilesClub} />
                <PanelSolicitudesFamiliares perfiles={perfilesClub} />
                <PanelRevisionAsistencia perfiles={perfilesClub} />
                {renderControlRegistroAsistencia()}

                <div className="card gestion-colaboraciones-cabecera">
                  <div className="info-card-title"><Shield size={19} /> Centro de gestión del club</div>
                  <p className="info-card-sub">Resumen de la información disponible y acceso directo a las áreas de trabajo de Directiva.</p>
                  <div className="gestion-colaboraciones-resumen">
                    <div><strong>{totalPerfilesVisibles}</strong><span>Perfiles del club</span></div>
                    <div><strong>{plantilla.length}</strong><span>Fichas de plantilla</span></div>
                    <div><strong>{avisos.length}</strong><span>Avisos publicados</span></div>
                    <div><strong>{eventosClub.length}</strong><span>Eventos del club</span></div>
                  </div>
                  <p className="info-card-sub" style={{marginTop:10}}>Las cifras reflejan los datos que ya están cargados en esta sesión; abrir este panel no ejecuta sincronizaciones ni modifica registros.</p>
                </div>

                <div className="card form-box" style={{marginTop:12,border:'1px solid rgba(202,170,53,.35)'}}>
                  <div className="info-card-title"><Trophy size={17}/> Situación de los equipos</div>
                  <button type="button" className="btn-secondary" style={{marginTop:8}} onClick={()=>{
                    const fecha=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
                    const filas=[['C.D. Rafael Altamira · Informe interno de gestión',fecha],['Indicador','Cantidad'],['Fichas de plantilla',plantilla.length],['Fichas sin categoría',resumenPanelDirectiva.jugadoresSinCategoria],['Avisos publicados',avisos.length],['Avisos urgentes',resumenPanelDirectiva.avisosUrgentes],['Avisos sin leer en esta cuenta',resumenPanelDirectiva.avisosSinLeer],['Eventos del club',eventosClub.length],['Partidos pendientes',resumenPanelDirectiva.partidosPendientes.length],...resumenPanelDirectiva.equipos.map(([categoria,cantidad])=>['Fichas · '+categoria,cantidad]),['Alcance','Datos cargados en esta sesión; no es una auditoría completa']];
                    const celda=v=>{let t=String(v??'');if(/^[\s]*[=+@-]/.test(t)||/^[\t\r\n]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
                    const blob=new Blob(['\uFEFF'+filas.map(f=>f.map(celda).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
                    const url=URL.createObjectURL(blob);const enlace=document.createElement('a');enlace.href=url;enlace.download='altamira-informe-gestion-'+fecha+'.csv';document.body.appendChild(enlace);enlace.click();enlace.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
                  }}>Descargar informe de gestión (CSV)</button>
                  <p className="info-card-sub">Informe interno de indicadores agregados, compatible con Excel. No incluye nombres de jugadores ni datos de contacto.</p>
                  <details style={{padding:10,border:'1px solid #caaa35',borderRadius:10,marginTop:8}}>
                    <summary style={{color:'#f4d36a',fontWeight:800}}>📋 Prioridades de gestión</summary>
                    <p className="info-card-sub">Indicadores de esta sesión, sin consultas adicionales ni cambios en los registros.</p>
                    <div style={{display:'grid',gap:8}}>
                      <div>Fichas sin categoría: <strong>{resumenPanelDirectiva.jugadoresSinCategoria}</strong></div>
                      <div>Avisos urgentes cargados: <strong>{resumenPanelDirectiva.avisosUrgentes}</strong></div>
                      <div>Avisos sin leer en esta cuenta: <strong>{resumenPanelDirectiva.avisosSinLeer}</strong></div>
                      <div>Partidos pendientes sin fecha interpretada: <strong>{resumenPanelDirectiva.partidosPendientes.filter(p=>!p.fechaPanel).length}</strong></div>
                    </div>
                    <button type="button" className="btn-secondary" onClick={()=>setPerfilSubtab('directiva-tareas')}>Consultar tareas de Directiva</button>
                  </details>
                  {resumenPanelDirectiva.equipos.length ? (
                    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8,marginTop:10}}>
                      {resumenPanelDirectiva.equipos.map(([categoria,cantidad]) => (
                        <div key={categoria} style={{padding:'9px 11px',borderRadius:10,background:'rgba(255,255,255,.06)'}}>
                          <strong style={{display:'block',color:'#f4d36a'}}>{cantidad}</strong>
                          <span className="info-card-sub">{categoria}</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="info-card-sub">No hay fichas de equipo cargadas.</p>}
                  {resumenPanelDirectiva.jugadoresSinCategoria > 0 && <p className="info-card-sub" style={{marginTop:8}}>Jugadores sin categoría asignada: {resumenPanelDirectiva.jugadoresSinCategoria}.</p>}
                </div>

                <div className="card form-box" style={{marginTop:12,border:'1px solid rgba(202,170,53,.35)'}}>
                  <div className="info-card-title"><Calendar size={17}/> Partidos pendientes</div>
                  <div className="gestion-colaboraciones-resumen" style={{marginTop:8}}>
                    <div><strong>{resumenPanelDirectiva.partidosPendientes.length}</strong><span>Próximos por disputar</span></div>
                  </div>
                  {resumenPanelDirectiva.partidosPendientes.length ? (
                    <div style={{display:'grid',gap:8,marginTop:10}}>
                      {resumenPanelDirectiva.partidosPendientes.slice(0,3).map((partido,indice) => (
                        <div key={partido.id || partido.codActa || `pendiente-${indice}`} style={{padding:'9px 11px',borderRadius:10,background:'rgba(255,255,255,.06)'}}>
                          <strong style={{display:'block',color:'#f4d36a'}}>{partido.fecha || 'Fecha por confirmar'}{partido.hora ? ` · ${partido.hora}` : ''}</strong>
                          <span className="info-card-sub">{partido.categoria || 'Categoría sin indicar'} · {partido.condicion === 'Visitante' ? `${partido.rival || 'Rival por confirmar'} vs C.D. Rafael Altamira` : `C.D. Rafael Altamira vs ${partido.rival || 'Rival por confirmar'}`}</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="info-card-sub">No hay partidos pendientes con fecha actual o futura en los datos cargados.</p>}
                </div>

              </section>
            )}

            {perfilSubtab === 'directiva-consumo-firebase' && sesionIniciada && isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && <PanelConsumoFirebaseAltamira />}

            {perfilSubtab === 'directiva-pizarra' && sesionIniciada && isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && <PizarraTacticaAltamira />}

            {(['directiva-tareas','directiva-documentos','directiva-economia','directiva-seguimiento','directiva-agenda'].includes(perfilSubtab) || Boolean(AREAS_GESTION_DIRECTIVA[perfilSubtab])) && isAdmin && esGestionCompartida(perfil?.gestionProfileId) && (
              <section className="gestion-colaboraciones-panel">
                <div className="card gestion-colaboraciones-cabecera">
                  <div className="info-card-title"><Shield size={19}/> Área de gestión de Directiva</div>
                  <h3 style={{color:'#f4d36a',margin:'10px 0 6px'}}>
                    {perfilSubtab === 'directiva-tareas' ? 'Tareas pendientes de Directiva' :
                     areaDirectivaActual?.titulo ||
                     (perfilSubtab === 'directiva-documentos' ? 'Documentos y vencimientos' :
                     perfilSubtab === 'directiva-economia' ? 'Economía del club' :
                     perfilSubtab === 'directiva-seguimiento' ? '📒 Cuaderno del entrenador' : 'Agenda interna')}
                  </h3>
                  <p className="info-card-sub">
                    {perfilSubtab === 'directiva-tareas' ? 'Aquí organizaremos las tareas, responsables, prioridades, fechas límite y su estado.' :
                     areaDirectivaActual?.descripcion ||
                     (perfilSubtab === 'directiva-documentos' ? 'Aquí organizaremos los documentos del club y sus fechas de caducidad o renovación.' :
                     perfilSubtab === 'directiva-economia' ? 'Aquí llevaremos el registro económico, cuotas, ingresos, gastos y resúmenes.' :
                     perfilSubtab === 'directiva-seguimiento' ? 'Anotaciones privadas, evolución deportiva y objetivos individuales con revisión del cuerpo técnico.' :
                     'Aquí centralizaremos reuniones, actos y recordatorios, aprovechando la agenda de eventos que ya existe en la aplicación.')}
                  </p>
                  {perfilSubtab==='directiva-colaboradores'&&!cargandoAreaDirectiva&&(()=>{
                    const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
                    const limite=new Date(hoy+'T00:00:00Z');limite.setUTCDate(limite.getUTCDate()+30);
                    const hasta=limite.toISOString().slice(0,10);
                    const activos=registrosAreaDirectiva.filter(r=>!r.archivado);
                    const vigentes=activos.filter(r=>r.estadoAcuerdo==='vigente');
                    const fechaValida=f=>{if(typeof f!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(f))return false;const d=new Date(f+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===f;};
                    const vencimientos=vigentes.filter(r=>fechaValida(r.fechaFinAcuerdo)&&r.fechaFinAcuerdo<=hasta);
                    const revisiones=activos.filter(r=>r.estadoAcuerdo!=='finalizado'&&fechaValida(r.fechaRevisionAcuerdo)&&r.fechaRevisionAcuerdo<=hasta);
                    const compromisos=activos.filter(r=>['pendiente','en_curso','incumplido'].includes(r.estadoCompromiso)&&fechaValida(r.fechaLimiteCompromiso)&&r.fechaLimiteCompromiso<hoy);
                    const avisos=[...vencimientos.map(r=>({r,t:'Vencimiento de acuerdo',f:r.fechaFinAcuerdo})),...revisiones.map(r=>({r,t:'Revisión de acuerdo',f:r.fechaRevisionAcuerdo})),...compromisos.map(r=>({r,t:'Compromiso vencido',f:r.fechaLimiteCompromiso}))].sort((a,b)=>a.f.localeCompare(b.f));
                    return <section style={{marginTop:12,padding:12,border:'1px solid #caaa35',borderRadius:12}}>
                      <h4 style={{color:'#f4d36a'}}>Seguimiento de colaboradores y patrocinadores</h4>
                      <div className="gestion-colaboraciones-resumen">
                        <div><strong>{activos.length}</strong><span>Colaboradores registrados</span></div>
                        <div><strong style={{color:'#86efac'}}>{vigentes.length}</strong><span>Acuerdos marcados vigentes</span></div>
                        <div><strong>{activos.filter(r=>['propuesto','negociacion'].includes(r.estadoAcuerdo)).length}</strong><span>Propuestas y negociaciones</span></div>
                        <div><strong style={{color:'#f4d36a'}}>{vencimientos.length}</strong><span>Vencidos o próximos 30 días</span></div>
                        <div><strong style={{color:'#fca5a5'}}>{compromisos.length}</strong><span>Compromisos vencidos</span></div>
                      </div>
                      <div style={{display:'grid',gap:8,marginTop:10}}>
                        {avisos.map(({r,t,f})=><article key={r.id+'-'+t} style={{padding:8,border:'1px solid rgba(202,170,53,.35)',borderRadius:8}}>
                          <strong>{r.nombre||'Colaborador sin nombre'}</strong>
                          <p style={{color:f<hoy?'#fca5a5':'#f4d36a',margin:'4px 0'}}>{t} · {f.split('-').reverse().join('/')}</p>
                          <span className="info-card-sub">Responsable: {(t==='Compromiso vencido'?r.responsableCompromiso:r.responsableAcuerdo)||'Sin asignar'}</span>
                        </article>)}
                        {!avisos.length&&<p className="info-card-sub">No hay alertas de fechas válidas en los registros cargados.</p>}
                      </div>
                      <p className="info-card-sub">Resumen privado de registros no archivados (máximo 500). Alertas visuales, sin envío automático ni modificación de acuerdos.</p>
                    </section>;
                  })()}
                  {perfilSubtab==='directiva-documentos'&&!cargandoAreaDirectiva&&(()=>{
                    const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
                    const limite=new Date(hoy+'T00:00:00Z');limite.setUTCDate(limite.getUTCDate()+30);
                    const hasta=limite.toISOString().slice(0,10);
                    const activos=registrosAreaDirectiva.filter(r=>!r.archivado);
                    const fechaValida=r=>{const f=String(r.fechaVencimiento||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(f))return false;const d=new Date(f+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===f;};
                    const vencidos=activos.filter(r=>fechaValida(r)&&r.fechaVencimiento<hoy);
                    const proximos=activos.filter(r=>fechaValida(r)&&r.fechaVencimiento>=hoy&&r.fechaVencimiento<=hasta);
                    return <section style={{marginTop:12,padding:12,border:'1px solid #caaa35',borderRadius:12}}>
                      <h4 style={{color:'#f4d36a'}}>Control de vencimientos documentales</h4>
                      <div className="gestion-colaboraciones-resumen">
                        <div><strong style={{color:'#fca5a5'}}>{vencidos.length}</strong><span>Vencidos</span></div>
                        <div><strong style={{color:'#f4d36a'}}>{proximos.length}</strong><span>Próximos 30 días</span></div>
                        <div><strong>{activos.filter(r=>!fechaValida(r)).length}</strong><span>Sin fecha válida</span></div>
                        <div><strong>{activos.filter(r=>!String(r.responsable||'').trim()).length}</strong><span>Sin responsable</span></div>
                      </div>
                      <div style={{display:'grid',gap:8,marginTop:10}}>
                        {[...vencidos,...proximos].sort((a,b)=>a.fechaVencimiento.localeCompare(b.fechaVencimiento)).map(r=><article key={r.id} style={{padding:8,border:'1px solid rgba(202,170,53,.35)',borderRadius:8}}>
                          <strong>{r.documento||'Documento sin nombre'}</strong>
                          <p style={{color:r.fechaVencimiento<hoy?'#fca5a5':'#f4d36a',margin:'4px 0'}}>{r.fechaVencimiento<hoy?'Vencido':'Próximo vencimiento'} · {r.fechaVencimiento.split('-').reverse().join('/')}</p>
                          <span className="info-card-sub">Responsable: {r.responsable||'Sin asignar'}</span>
                        </article>)}
                        {!vencidos.length&&!proximos.length&&<p className="info-card-sub">No hay vencimientos próximos ni vencidos entre los registros cargados con fecha válida.</p>}
                      </div>
                      <p className="info-card-sub">Revisión de documentos activos cargados (máximo 500). Las fechas ausentes o inválidas requieren revisión; no se envían avisos automáticos.</p>
                    </section>;
                  })()}
                  {perfilSubtab==='directiva-economia'&&!cargandoAreaDirectiva&&(()=>{
                    const activos=registrosAreaDirectiva.filter(r=>!r.archivado);
                    const validos=activos.filter(r=>['ingreso','gasto'].includes(r.tipo)&&r.importe!==null&&String(r.importe??'').trim()!==''&&Number.isFinite(Number(r.importe))&&Number(r.importe)>0);
                    const total=tipo=>validos.filter(r=>r.tipo===tipo).reduce((s,r)=>s+Math.round(Number(r.importe)*100),0);
                    const ingresos=total('ingreso'),gastos=total('gasto');
                    const euros=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n/100);
                    return <section style={{marginTop:12,padding:12,border:'1px solid #caaa35',borderRadius:12}}>
                      <h4 style={{color:'#f4d36a'}}>Resumen económico de registros cargados</h4>
                      <div className="gestion-colaboraciones-resumen">
                        <div><strong style={{color:'#86efac'}}>{euros(ingresos)}</strong><span>Ingresos</span></div>
                        <div><strong style={{color:'#fca5a5'}}>{euros(gastos)}</strong><span>Gastos</span></div>
                        <div><strong style={{color:ingresos>=gastos?'#86efac':'#fca5a5'}}>{euros(ingresos-gastos)}</strong><span>Balance de movimientos</span></div>
                      </div>
                      <p className="info-card-sub">{validos.length} movimientos válidos · {activos.length-validos.length} excluidos por datos inválidos. No incluye archivados ni saldo inicial; no equivale al saldo bancario. El servidor limita la consulta a 500 registros.</p>
                    </section>;
                  })()}
                  {perfilSubtab === 'directiva-tareas' ? (
                    <div className="directiva-tareas-content" style={{marginTop:14,display:'grid',gap:12}}>
                      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
                        {[
                          {label:'Pendientes',value:tareasDirectiva.filter(t=>!t.archivada&&t.estado==='pendiente').length},
                          {label:'En curso',value:tareasDirectiva.filter(t=>!t.archivada&&t.estado==='en_curso').length},
                          {label:'Completadas',value:tareasDirectiva.filter(t=>!t.archivada&&t.estado==='completada').length},
                          {label:'Archivadas',value:tareasDirectiva.filter(t=>t.archivada).length},
                          {label:'Vencidas',value:tareasDirectiva.filter(t=>!t.archivada&&t.estado!=='completada'&&/^\d{4}-\d{2}-\d{2}$/.test(t.fechaLimite||'')&&t.fechaLimite<new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())).length},
                          {label:'Sin responsable',value:tareasDirectiva.filter(t=>!t.archivada&&t.estado!=='completada'&&!String(t.responsable||'').trim()).length}
                        ].map(item=><div key={item.label} style={{background:'rgba(255,255,255,.07)',border:'1px solid rgba(202,170,53,.28)',borderRadius:10,padding:10}}>
                          <strong style={{display:'block',fontSize:22,color:'#f4d36a'}}>{item.value}</strong>
                          <span className="info-card-sub">{item.label}</span>
                        </div>)}
                      </div>
                      {(()=>{
                        const activas=tareasDirectiva.filter(t=>!t.archivada);
                        const hechas=activas.filter(t=>t.estado==='completada').length;
                        const porcentaje=activas.length?Math.round(hechas*100/activas.length):0;
                        const responsables=new Map();
                        activas.filter(t=>t.estado!=='completada').forEach(t=>{const nombre=String(t.responsable||'').trim()||'Sin asignar';responsables.set(nombre,(responsables.get(nombre)||0)+1);});
                        return <section style={{padding:12,border:'1px solid #caaa35',borderRadius:12}}>
                          <h4 style={{color:'#f4d36a'}}>Seguimiento de tareas y acuerdos</h4>
                          <p className="info-card-sub">{hechas} de {activas.length} tareas no archivadas completadas</p>
                          <progress aria-label="Progreso de tareas" max={100} value={porcentaje} style={{width:'100%',accentColor:'#4ade80'}}/>
                          <strong>{activas.length?porcentaje+' %':'Sin tareas registradas'}</strong>
                          <h5 style={{color:'#f4d36a'}}>Carga pendiente por responsable</h5>
                          {Array.from(responsables.entries()).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')).map(([nombre,n])=><div key={nombre} style={{display:'flex',justifyContent:'space-between',gap:8,padding:'4px 0'}}><span>{nombre}</span><strong>{n}</strong></div>)}
                          {!responsables.size&&<p className="info-card-sub">No hay tareas abiertas en los datos cargados.</p>}
                          <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
                            <button type="button" className="btn-rsvp" onClick={()=>setPerfilSubtab('directiva-actas')}>Consultar actas y acuerdos</button>
                            <button type="button" className="btn-rsvp" onClick={()=>setPerfilSubtab('directiva-colaboradores')}>Consultar compromisos de colaboradores</button>
                          </div>
                          <p className="info-card-sub">Indicadores de tareas cargadas. Los acuerdos se consultan en sus apartados originales; no se crean vínculos ni se modifican registros automáticamente.</p>
                        </section>;
                      })()}
                      <form onSubmit={guardarTareaDirectiva} className="form-box directiva-tareas-form" style={{color:'#111',display:'grid',gap:9,border:'1px solid rgba(202,170,53,.35)',borderRadius:12,padding:12}}>
                        <strong>{editandoTareaDirectiva ? 'Editar tarea' : 'Crear nueva tarea'}</strong>
                        <label style={{display:'grid',gap:5,color:'#111',fontSize:13}}>Título *
                          <input required maxLength={120} value={nuevaTareaDirectiva.titulo} onChange={e=>setNuevaTareaDirectiva(v=>({...v,titulo:e.target.value}))} placeholder="Ej. Preparar documentación de la temporada" style={{width:'100%',padding:10,borderRadius:8,boxSizing:'border-box',color:'#111',background:'#fff'}}/>
                        </label>
                        <label style={{display:'grid',gap:5,color:'#111',fontSize:13}}>Descripción
                          <textarea maxLength={1000} rows={3} value={nuevaTareaDirectiva.descripcion} onChange={e=>setNuevaTareaDirectiva(v=>({...v,descripcion:e.target.value}))} placeholder="Detalles, notas o pasos que hay que realizar…" style={{width:'100%',padding:10,borderRadius:8,boxSizing:'border-box',resize:'vertical',color:'#111',background:'#fff'}}/>
                        </label>
                        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:9}}>
                          <label style={{display:'grid',gap:5,color:'#111',fontSize:13}}>Responsable
                            <input maxLength={100} value={nuevaTareaDirectiva.responsable} onChange={e=>setNuevaTareaDirectiva(v=>({...v,responsable:e.target.value}))} list="responsables-tareas-directiva" placeholder="Persona encargada" style={{width:'100%',padding:10,borderRadius:8,boxSizing:'border-box',color:'#111',background:'#fff'}}/>
                            <datalist id="responsables-tareas-directiva">{Array.from(new Set(tareasDirectiva.map(t=>String(t.responsable||'').trim()).filter(Boolean))).sort((a,b)=>a.localeCompare(b,'es')).map(nombre=><option key={nombre} value={nombre}/>)}</datalist>
                          </label>
                          <label style={{display:'grid',gap:5,color:'#111',fontSize:13}}>Fecha límite
                            <ClubDate  value={nuevaTareaDirectiva.fechaLimite} onChange={e=>setNuevaTareaDirectiva(v=>({...v,fechaLimite:e.target.value}))} style={{width:'100%',padding:10,borderRadius:8,boxSizing:'border-box',color:'#111',background:'#fff'}}/>
                          </label>
                          <label style={{display:'grid',gap:5,color:'#111',fontSize:13}}>Prioridad
                            <ClubSelect value={nuevaTareaDirectiva.prioridad} onChange={e=>setNuevaTareaDirectiva(v=>({...v,prioridad:e.target.value}))} style={{width:'100%',padding:10,borderRadius:8,color:'#111',background:'#fff'}}>
                              <option value="baja">Baja</option><option value="media">Media</option><option value="alta">Alta</option><option value="urgente">Urgente</option>
                            </ClubSelect>
                          </label>
                        </div>
                        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                          <button type="submit" className="btn-primary" style={{color:'#111'}} disabled={guardandoTareaDirectiva}>{guardandoTareaDirectiva ? 'Guardando…' : editandoTareaDirectiva ? 'Guardar cambios' : 'Crear tarea'}</button>
                          {editandoTareaDirectiva && <button type="button" className="btn-rsvp" onClick={()=>{setEditandoTareaDirectiva('');setNuevaTareaDirectiva({titulo:'',descripcion:'',responsable:'',fechaLimite:'',prioridad:'media'});}}>Cancelar edición</button>}
                        </div>
                      </form>
                      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
                        <strong>Listado de tareas</strong>
                        <ClubSelect aria-label="Filtrar tareas" value={filtroTareasDirectiva} onChange={e=>setFiltroTareasDirectiva(e.target.value)} style={{padding:9,borderRadius:8}}>
                          <option value="activas">Tareas activas</option><option value="vencidas">Vencidas</option><option value="sin_responsable">Sin responsable</option><option value="todas">Todas</option><option value="pendiente">Pendientes</option><option value="en_curso">En curso</option><option value="completada">Completadas</option><option value="archivadas">Archivadas</option>
                        </ClubSelect>
                      </div>
                      {errorTareasDirectiva && <p role="status" className="info-card-sub" style={{margin:0}}>{errorTareasDirectiva}</p>}
                      {cargandoTareasDirectiva ? <p className="info-card-sub">Cargando tareas…</p> : (() => {
                        const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
                        const vencida=t=>!t.archivada&&t.estado!=='completada'&&/^\d{4}-\d{2}-\d{2}$/.test(t.fechaLimite||'')&&t.fechaLimite<hoy;
                        const ordenPrioridad={urgente:4,alta:3,media:2,baja:1};
                        const visibles=tareasDirectiva.filter(t=>filtroTareasDirectiva==='vencidas'?vencida(t):filtroTareasDirectiva==='sin_responsable'?!t.archivada&&t.estado!=='completada'&&!String(t.responsable||'').trim():filtroTareasDirectiva==='todas'?true:filtroTareasDirectiva==='activas'?!t.archivada:filtroTareasDirectiva==='archivadas'?Boolean(t.archivada):!t.archivada&&t.estado===filtroTareasDirectiva).sort((a,b)=>Number(vencida(b))-Number(vencida(a))||(ordenPrioridad[b.prioridad]||2)-(ordenPrioridad[a.prioridad]||2)||String(a.fechaLimite||'9999').localeCompare(String(b.fechaLimite||'9999')));
                        if(!visibles.length)return <div className="info-card-sub" style={{padding:12,border:'1px dashed rgba(202,170,53,.4)',borderRadius:10}}>No hay tareas en este apartado. Puedes crear la primera desde el formulario.</div>;
                        return <div style={{display:'grid',gap:9}}>
                          {visibles.map(t=>{
                            const prioridadColor=t.prioridad==='urgente'?'#ff8b8b':t.prioridad==='alta'?'#ffc078':'#f4d36a';
                            const estadoTexto=t.estado==='completada'?'Completada':t.estado==='en_curso'?'En curso':'Pendiente';
                            return <article key={t.id} className="card" style={{padding:12,border:'1px solid rgba(202,170,53,.3)',background:'rgba(255,255,255,.045)'}}>
                              <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'flex-start'}}>
                                <div style={{minWidth:0}}>
                                  <strong style={{overflowWrap:'anywhere'}}>{t.titulo}</strong>
                                  <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:6}}>
                                    <span style={{fontSize:11,border:'1px solid currentColor',borderRadius:20,padding:'2px 7px'}}>Prioridad {String(t.prioridad||'media')}</span>{vencida(t)&&<span style={{color:'#ffaaaa',fontSize:12,fontWeight:700}}>Vencida</span>}
                                    <span style={{fontSize:11,border:'1px solid rgba(219,231,245,.35)',borderRadius:20,padding:'2px 7px'}}>{t.archivada?'Archivada':estadoTexto}</span>
                                  </div>
                                </div>
                                {!t.archivada&&<button type="button" className="btn-rsvp" onClick={()=>{setEditandoTareaDirectiva(t.id);setNuevaTareaDirectiva({titulo:t.titulo||'',descripcion:t.descripcion||'',responsable:t.responsable||'',fechaLimite:t.fechaLimite||'',prioridad:t.prioridad||'media'});window.scrollTo({top:0,behavior:'smooth'});}}>Editar</button>}
                              </div>
                              {t.descripcion&&<p className="info-card-sub" style={{whiteSpace:'pre-wrap',margin:'8px 0'}}>{t.descripcion}</p>}
                              <div className="info-card-sub" style={{display:'grid',gap:3,marginTop:7}}>
                                {t.responsable&&<span>Responsable: <strong>{t.responsable}</strong></span>}
                                {t.fechaLimite&&<span>Fecha límite: <strong>{String(t.fechaLimite).split('-').reverse().join('/')}</strong></span>}
                                {t.firmaDocumento?.texto ? <span>{t.firmaDocumento.texto}</span> : t.creadoPor ? <span>Registrado por: {t.creadoPor}</span> : null}
                                {t.firmaUltimaGestion?.texto && t.firmaUltimaGestion.texto !== t.firmaDocumento?.texto && <span>Última modificación: {t.firmaUltimaGestion.nombre} · {t.firmaUltimaGestion.fecha}</span>}
                              </div>
                              {!t.archivada&&<div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginTop:10}}>
                                <label className="info-card-sub" style={{display:'flex',gap:6,alignItems:'center'}}>Estado
                                  <ClubSelect value={t.estado||'pendiente'} onChange={e=>cambiarEstadoTareaDirectiva(t.id,e.target.value)} style={{padding:7,borderRadius:8,color:'#111',background:'#fff'}}>
                                    <option value="pendiente">Pendiente</option><option value="en_curso">En curso</option><option value="completada">Completada</option>
                                  </ClubSelect>
                                </label>
                                <button type="button" className="btn-rsvp" onClick={()=>archivarTareaDirectiva(t)}>Archivar</button>
                              </div>}
                            </article>;
                          })}
                        </div>;
                      })()}
                    </div>
                  ) : perfilSubtab === 'directiva-seguimiento' ? (
                    <div className="directiva-area-management" style={{marginTop:14,display:'grid',gap:12}}>
                      <div className="form-box" style={{padding:12,border:'1px solid rgba(202,170,53,.35)',borderRadius:12}}>
                        <label style={{display:'grid',gap:7,fontSize:13,color:'#000000',WebkitTextFillColor:'#000000'}}>Seleccionar jugador
                          <ClubSelect disabled={guardandoSeguimientoJugador} value={jugadorSeguimientoId} onChange={e=>{versionSeguimientoJugador.current++;setJugadorSeguimientoId(e.target.value);setEditandoSeguimientoJugador('');setNotasSeguimientoJugador([]);setErrorSeguimientoJugador('');setFiltroSeguimientoTecnico('todos');setFormSeguimientoJugador({tipo:'observacion',fecha:new Date().toISOString().slice(0,10),estado:'abierto',responsable:'',proximaFecha:'',asunto:'',detalle:''});}} style={{width:'100%',padding:10,borderRadius:9}}>
                            <option value="">Selecciona un jugador…</option>
                            {plantilla.filter(j=>String(j?.id||'').trim()).slice().sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es')).map(j=><option key={j.id} value={String(j.id)}>{j.nombre}{j.categoria ? ' · '+j.categoria : ''}</option>)}
                          </ClubSelect>
                        </label>
                        {!plantilla.length && <p className="info-card-sub">No hay jugadores cargados en la plantilla de esta sesión.</p>}
                      </div>
                      {jugadorSeguimientoId && (
                        <>
                          <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:7}}>
                            {[
                              {label:'Abiertos',value:notasSeguimientoJugador.filter(r=>!r.archivado&&r.datos?.estado==='abierto').length},
                              {label:'En seguimiento',value:notasSeguimientoJugador.filter(r=>!r.archivado&&r.datos?.estado==='en_seguimiento').length},
                              {label:'Resueltos',value:notasSeguimientoJugador.filter(r=>!r.archivado&&r.datos?.estado==='resuelto').length}
                            ].map(item=><div key={item.label} style={{padding:9,borderRadius:10,border:'1px solid rgba(202,170,53,.28)',background:'rgba(255,255,255,.06)',textAlign:'center'}}>
                              <strong style={{display:'block',fontSize:21,color:'#f4d36a'}}>{item.value}</strong>
                              <span className="info-card-sub" style={{fontSize:11}}>{item.label}</span>
                            </div>)}
                          </div>
                          <p className="info-card-sub" style={{margin:0}}>Cuaderno privado de Directiva y entrenadores autorizados. Anota observaciones deportivas objetivas, fortalezas, mejoras y objetivos alcanzables. Evita información médica o personal innecesaria.</p>
                          <form onSubmit={guardarSeguimientoJugador} className="form-box directiva-area-form" style={{display:'grid',gap:10,border:'1px solid rgba(202,170,53,.35)',borderRadius:12,padding:12}}>
                            <strong style={{color:'#000000',WebkitTextFillColor:'#000000'}}>{editandoSeguimientoJugador ? 'Editar nota de seguimiento' : 'Añadir nota de seguimiento'}</strong>
                            <label>Tipo de seguimiento
                              <ClubSelect className="directiva-area-field" value={formSeguimientoJugador.tipo} onChange={e=>setFormSeguimientoJugador(v=>({...v,tipo:e.target.value}))}>
                                {Object.entries(tiposSeguimientoTecnico).map(([id,nombre])=><option key={id} value={id}>{nombre}</option>)}
                              </ClubSelect>
                            </label>
                            <label>Asunto *
                              <input className="directiva-area-field" required maxLength={120} value={formSeguimientoJugador.asunto} onChange={e=>setFormSeguimientoJugador(v=>({...v,asunto:e.target.value}))} placeholder="Resumen breve del seguimiento"/>
                            </label>
                            <label>Detalle *
                              <textarea className="directiva-area-field" required rows={4} maxLength={1500} value={formSeguimientoJugador.detalle} onChange={e=>setFormSeguimientoJugador(v=>({...v,detalle:e.target.value}))} placeholder="Anota información objetiva y necesaria para el seguimiento del jugador."/>
                            </label>
                            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:9}}>
                              <label>Fecha
                                <ClubDate className="directiva-area-field" required  value={formSeguimientoJugador.fecha} onChange={e=>setFormSeguimientoJugador(v=>({...v,fecha:e.target.value}))}/>
                              </label>
                              <label>Estado
                                <ClubSelect className="directiva-area-field" value={formSeguimientoJugador.estado} onChange={e=>setFormSeguimientoJugador(v=>({...v,estado:e.target.value}))}>
                                  <option value="abierto">Abierto</option><option value="en_seguimiento">En seguimiento</option><option value="resuelto">Resuelto</option>
                                </ClubSelect>
                              </label>
                              <label>Responsable
                                <input className="directiva-area-field" maxLength={100} value={formSeguimientoJugador.responsable} onChange={e=>setFormSeguimientoJugador(v=>({...v,responsable:e.target.value}))} placeholder="Persona responsable"/>
                              </label>
                              <label>Próxima revisión
                                <ClubDate className="directiva-area-field"  value={formSeguimientoJugador.proximaFecha} onChange={e=>setFormSeguimientoJugador(v=>({...v,proximaFecha:e.target.value}))}/>
                              </label>
                            </div>
                            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                              <button type="submit" className="btn-primary" disabled={guardandoSeguimientoJugador}>{guardandoSeguimientoJugador?'Guardando…':editandoSeguimientoJugador?'Guardar cambios':'Guardar seguimiento'}</button>
                              {editandoSeguimientoJugador && <button type="button" className="btn-rsvp" onClick={()=>{setEditandoSeguimientoJugador('');setFormSeguimientoJugador({tipo:'observacion',fecha:new Date().toISOString().slice(0,10),estado:'abierto',responsable:'',proximaFecha:'',asunto:'',detalle:''});}}>Cancelar</button>}
                            </div>
                          </form>
                          {errorSeguimientoJugador && <p className="info-card-sub" role="status">{errorSeguimientoJugador}</p>}
                          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                            <strong>Historial del cuaderno</strong>
                            <label>Filtrar por tipo <ClubSelect value={filtroSeguimientoTecnico} onChange={e=>setFiltroSeguimientoTecnico(e.target.value)}><option value="todos">Todos</option>{Object.entries(tiposSeguimientoTecnico).map(([id,nombre])=><option key={id} value={id}>{nombre}</option>)}</ClubSelect></label>
                            <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
                              <button type="button" className="btn-rsvp" onClick={()=>setMostrarArchivadosSeguimiento(v=>!v)}>{mostrarArchivadosSeguimiento?'Ver activos':'Ver archivados'}</button>
                              <button type="button" className="btn-rsvp" onClick={()=>cargarSeguimientoJugador()} disabled={cargandoSeguimientoJugador}>{cargandoSeguimientoJugador?'Actualizando…':'Actualizar'}</button>
                            </div>
                          </div>
                          {cargandoSeguimientoJugador ? <p className="info-card-sub">Cargando seguimiento…</p> : notasSeguimientoJugador.filter(r=>Boolean(r.archivado)===mostrarArchivadosSeguimiento&&(filtroSeguimientoTecnico==='todos'||r.datos?.tipo===filtroSeguimientoTecnico)).length ? (
                            <div style={{display:'grid',gap:9}}>
                              {notasSeguimientoJugador.filter(r=>Boolean(r.archivado)===mostrarArchivadosSeguimiento&&(filtroSeguimientoTecnico==='todos'||r.datos?.tipo===filtroSeguimientoTecnico)).map(r=>(
                                <article key={r.id} className="card" style={{padding:12,border:'1px solid rgba(202,170,53,.3)'}}>
                                  <div style={{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
                                    <strong style={{color:'#f4d36a'}}>{r.datos?.asunto || 'Seguimiento'}</strong>
                                    <span className="info-card-sub">{String(r.datos?.fecha||'').split('-').reverse().join('/')}</span>
                                  </div>
                                  <p className="info-card-sub" style={{margin:'8px 0',whiteSpace:'pre-wrap'}}>{r.datos?.detalle}</p>
                                  <div className="info-card-sub" style={{display:'grid',gap:3}}>
                                    <span>Tipo: {tiposSeguimientoTecnico[r.datos?.tipo] || 'Observación'}</span><span>Estado: {r.datos?.estado || 'Abierto'}</span>
                                    {r.datos?.responsable && <span>Responsable: {r.datos.responsable}</span>}
                                    {r.datos?.proximaFecha && <span>Próxima revisión: {String(r.datos.proximaFecha).split('-').reverse().join('/')}</span>}
                                    {r.firmaDocumento?.texto ? <span>{r.firmaDocumento.texto}</span> : r.creadoPor ? <span>Registrado por: {r.creadoPor}</span> : null}
                                {r.firmaUltimaGestion?.texto && r.firmaUltimaGestion.texto !== r.firmaDocumento?.texto && <span>Última modificación: {r.firmaUltimaGestion.nombre} · {r.firmaUltimaGestion.fecha}</span>}
                                  </div>
                                  {!r.archivado && <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
                                    <button type="button" className="btn-rsvp" onClick={()=>{setEditandoSeguimientoJugador(r.id);setFormSeguimientoJugador({...formSeguimientoJugador,...(r.datos||{})});window.scrollTo({top:0,behavior:'smooth'});}}>Editar</button>
                                    <button type="button" className="btn-rsvp" onClick={()=>archivarSeguimientoJugador(r)}>Archivar</button>
                                  </div>}
                            {r.archivado && <button type="button" className="btn-rsvp" onClick={()=>recuperarSeguimientoJugador(r)}>Recuperar</button>}
                                </article>
                              ))}
                            </div>
                          ) : <p className="info-card-sub">No hay anotaciones para este jugador con los filtros seleccionados.</p>}
                        </>
                      )}
                    </div>
                  ) : areaDirectivaActual ? (
                    <div className="directiva-area-management" style={{marginTop:14,display:'grid',gap:12}}>
                      <form onSubmit={guardarRegistroAreaDirectiva} className={`form-box directiva-area-form ${perfilSubtab === 'directiva-cuotas' ? 'directiva-cuotas-form' : perfilSubtab === 'directiva-inventario' ? 'directiva-inventario-form' : ''}`} style={{display:'grid',gap:10,border:'1px solid rgba(202,170,53,.35)',borderRadius:12,padding:12}}>
                        <strong style={{color:'#000000',WebkitTextFillColor:'#000000'}}>{editandoRegistroArea ? 'Editar registro' : 'Nuevo registro'}</strong>
                        {areaDirectivaActual.campos.map(campo => (
                          <label key={campo.key} style={{display:'grid',gap:5,fontSize:13}}>
                            {campo.label}{campo.required ? ' *' : ''}
                            {campo.type === 'perfil-cuota' ? <ClubSelect className="directiva-area-field" value={formAreaDirectiva.jugadorPerfilId||''} onChange={e=>{const id=e.target.value;const p=perfilesClub.find(p=>String(p.id)===id&&p.rol==='Jugador'&&!p.gestionProfileId);setFormAreaDirectiva(v=>({...v,jugadorPerfilId:id,...(p?{jugador:p.nombre,categoria:p.categoria||v.categoria}: {})}));}}><option value="">Sin vincular</option>{perfilesClub.filter(p=>p.id&&p.nombre&&p.rol==='Jugador'&&!p.gestionProfileId).map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.categoria||'Sin categoría'}</option>)}{formAreaDirectiva.jugadorPerfilId&&!perfilesClub.some(p=>String(p.id)===formAreaDirectiva.jugadorPerfilId&&p.rol==='Jugador'&&!p.gestionProfileId)&&<option value={formAreaDirectiva.jugadorPerfilId}>Perfil vinculado no disponible</option>}</ClubSelect> : campo.type === 'textarea' ? <textarea className="directiva-area-field" rows={3} maxLength={1500} required={Boolean(campo.required)} value={formAreaDirectiva[campo.key] || ''} onChange={e=>setFormAreaDirectiva(v=>({...v,[campo.key]:e.target.value}))} style={{padding:10,borderRadius:8,color:'#111',background:'#fff'}}/> :
                             campo.type === 'select' ? <ClubSelect className="directiva-area-field" required={Boolean(campo.required)} value={formAreaDirectiva[campo.key] || ''} onChange={e=>setFormAreaDirectiva(v=>({...v,[campo.key]:e.target.value}))} style={{padding:10,borderRadius:8,color:'#111',background:'#fff'}}><option value="">Selecciona…</option>{campo.options.map(op=><option key={op[0]} value={op[0]}>{op[1]}</option>)}</ClubSelect> :
                             <CampoDirectivaFecha className="directiva-area-field" required={Boolean(campo.required)} type={campo.type || 'text'} min={campo.type==='number' ? (campo.key==='importe' ? '0.01' : '0') : undefined} step={campo.type==='number' ? (campo.key==='cantidad' || campo.key.startsWith('minutos') ? '1' : '0.01') : undefined} maxLength={campo.type==='number' || campo.type==='date' ? undefined : 180} placeholder={campo.placeholder || ''} value={formAreaDirectiva[campo.key] || ''} onChange={e=>setFormAreaDirectiva(v=>({...v,[campo.key]:e.target.value}))} style={{padding:10,borderRadius:8,color:'#111',background:'#fff',width:'100%',boxSizing:'border-box'}}/>}
                          </label>
                        ))}
                        {areaDirectivaActual.area==='planes_entrenamiento'&&<BibliotecaEjercicios plan={formAreaDirectiva} onIncorporar={setFormAreaDirectiva} ocupado={guardandoAreaDirectiva}/>}
                        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                          <button type="submit" className="btn-primary" disabled={guardandoAreaDirectiva}>{guardandoAreaDirectiva ? 'Guardando…' : editandoRegistroArea ? 'Guardar cambios' : 'Guardar registro'}</button>
                          {editandoRegistroArea && <button type="button" className="btn-rsvp" onClick={()=>{setEditandoRegistroArea('');setFormAreaDirectiva({});}}>Cancelar edición</button>}
                        </div>
                      </form>
                      {errorAreaDirectiva && <p className="info-card-sub" role="status">{errorAreaDirectiva}</p>}
                      <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                        <strong>Registros guardados</strong>
                        <input className="directiva-area-filter" aria-label="Buscar registros por jugador, categoría, temporada o texto" placeholder={areaDirectivaActual.area==='analisis_rivales'?'Buscar rival, categoría o sistema…':'Buscar jugador, categoría, temporada…'} value={busquedaAreaDirectiva} onChange={e=>setBusquedaAreaDirectiva(e.target.value)} style={{padding:8,borderRadius:8,minWidth:190}} />
                        <ClubSelect className="directiva-area-filter" aria-label="Filtrar registros" value={filtroAreaDirectiva} onChange={e=>setFiltroAreaDirectiva(e.target.value)} style={{padding:8,borderRadius:8}}>
                          <option value="activos">Activos</option><option value="todos">Todos, incluidos archivados</option>{['documentacion_jugadores','renovaciones','disponibilidad_deportiva','seguro_deportivo','botiquines'].includes(areaDirectivaActual.area) && <><option value="caducados">{areaDirectivaActual.area==='disponibilidad_deportiva'?'Revisión atrasada':areaDirectivaActual.area==='renovaciones'?'Plazo vencido':'Caducados'}</option><option value="proximos">{areaDirectivaActual.area==='disponibilidad_deportiva'?'Revisión en 30 días':'Vencen en 30 días'}</option></>}
                        </ClubSelect>
                      </div>
                      {areaDirectivaActual.area==='documentacion_jugadores' && <ClubSelect className="directiva-area-filter" aria-label="Filtrar por clase de documento" value={filtroTipoDocumento} onChange={e=>setFiltroTipoDocumento(e.target.value)} style={{padding:8,borderRadius:8}}>
                        <option value="todos">Todas las clases</option><option value="licencia_federativa">Licencias federativas</option><option value="certificado">Certificados</option><option value="justificante">Justificantes</option><option value="otro">Otros</option><option value="sin_clasificar">Sin clasificar</option>
                      </ClubSelect>}
                      {cargandoAreaDirectiva ? <p className="info-card-sub">Cargando registros…</p> : (() => {
                        const termino=busquedaAreaDirectiva.trim().toLocaleLowerCase('es');
                        const hoyMadrid = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
                        const diasVencimiento = registro => {
                          const renovacion = areaDirectivaActual.area === 'renovaciones';
                          const disponibilidad = areaDirectivaActual.area === 'disponibilidad_deportiva';
                          if (!['documentacion_jugadores','renovaciones','disponibilidad_deportiva','seguro_deportivo','botiquines'].includes(areaDirectivaActual.area) || registro.archivado || ['no_aplica','denegado','completada','no_renueva','retirado'].includes(registro.datos?.estado)) return null;
                          if (disponibilidad && registro.datos?.estado === 'disponible') return null;
                          const fecha = renovacion || disponibilidad ? registro.datos?.fechaLimite : registro.datos?.fechaVencimiento;
                          if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return null;
                          const dias = (Date.parse(fecha+'T00:00:00Z')-Date.parse(hoyMadrid+'T00:00:00Z'))/86400000;
                          return Number.isFinite(dias) ? dias : null;
                        };
                        const visibles=registrosAreaDirectiva.filter(r=>(filtroAreaDirectiva==='todos'||!r.archivado)&&(areaDirectivaActual.area!=='documentacion_jugadores'||filtroTipoDocumento==='todos'||(r.datos?.tipoDocumento||'sin_clasificar')===filtroTipoDocumento)&&(!['documentacion_jugadores','renovaciones','disponibilidad_deportiva','seguro_deportivo','botiquines'].includes(areaDirectivaActual.area)||!['caducados','proximos'].includes(filtroAreaDirectiva)||(diasVencimiento(r)!==null&&(filtroAreaDirectiva==='caducados'?diasVencimiento(r)<0:diasVencimiento(r)>=0&&diasVencimiento(r)<=30)))&&(!termino||Object.values(r.datos||{}).some(v=>String(v??'').toLocaleLowerCase('es').includes(termino)))).sort((a,b)=>areaDirectivaActual.area==='agenda' ? String(a.datos?.fecha||'9999-12-31').localeCompare(String(b.datos?.fecha||'9999-12-31')) || String(a.datos?.hora||'').localeCompare(String(b.datos?.hora||'')) : 0);
                        const balanceEconomico = areaDirectivaActual.area === 'economia' ? (() => {
                          let ingresos=0, gastos=0, omitidos=0;
                          for (const registro of registrosAreaDirectiva) {
                            if (registro.archivado) continue;
                            const datos=registro.datos || {};
                            const importe=Number(datos.importe);
                            const centimos=Math.round(importe*100);
                            if (datos.importe==null || String(datos.importe).trim()==='' || !Number.isSafeInteger(centimos) || importe<0 || !['ingreso','gasto'].includes(datos.tipo)) { omitidos++; continue; }
                            if (datos.tipo==='ingreso') ingresos+=centimos; else gastos+=centimos;
                          }
                          const euros=valor=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(valor/100);
                          return <div className="card" style={{padding:12,marginBottom:12,background:"linear-gradient(145deg,#173b65,#102b55)",color:"#fff",border:"1px solid rgba(202,170,53,.45)",borderRadius:12,overflowWrap:"anywhere"}}>
                            <strong style={{color:'#f4d36a'}}>Balance de registros activos cargados</strong>
                            <div style={{display:'grid',gap:6,marginTop:8}}>
                              <span>Ingresos: {euros(ingresos)}</span>
                              <span>Gastos: {euros(gastos)}</span>
                              <strong style={{color:ingresos>=gastos?'#a7f3d0':'#ffb4b4'}}>Saldo: {euros(ingresos-gastos)}</strong>
                            </div>
                            <p className="info-card-sub">Excluye archivados. No depende del filtro de búsqueda ni representa necesariamente el saldo bancario.</p>
                            {omitidos>0 && <p className="info-card-sub">Movimientos no incluidos por datos inválidos: {omitidos}</p>}
                          </div>;
                        })() : null;
                        const resumenCuotas = areaDirectivaActual.area === 'cuotas' ? (() => {
                          const activos=registrosAreaDirectiva.filter(r=>!r.archivado);
                          const pendientes=activos.filter(r=>r.datos?.estado==='pendiente');
                          const parciales=activos.filter(r=>r.datos?.estado==='parcial');
                          const pagadas=activos.filter(r=>r.datos?.estado==='pagada');
                          const sinEstado=activos.length-pendientes.length-parciales.length-pagadas.length;
                          let centimos=0, invalidos=0;
                          for (const r of pendientes) {
                            const raw=r.datos?.importe;
                            const importe=Number(raw);
                            const valor=Math.round(importe*100);
                            if(raw==null || String(raw).trim()==='' || importe<0 || !Number.isSafeInteger(valor)){invalidos++;continue;}
                            centimos+=valor;
                          }
                          return <div className="card" style={{padding:12,marginBottom:12,background:"linear-gradient(145deg,#173b65,#102b55)",color:"#fff",border:"1px solid rgba(202,170,53,.45)",borderRadius:12,overflowWrap:"anywhere"}}>
                            <strong style={{color:'#f4d36a'}}>Control de cuotas activas cargadas</strong>
                            <div style={{display:'grid',gap:6,marginTop:8}}>
                              <span>Cuotas pendientes: {pendientes.length}</span>
                              <span>Pagos parciales: {parciales.length}</span>
                              <span>Cuotas pagadas: {pagadas.length}</span>
                              <strong style={{color:'#ffb4b4'}}>Importe de cuotas totalmente pendientes: {new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(centimos/100)}</strong>
                            </div>
                            <p className="info-card-sub">No incluye el saldo de pagos parciales, que requiere conocer el importe abonado. Excluye archivados y no depende de la búsqueda.</p>
                            {(sinEstado>0 || invalidos>0) && <p className="info-card-sub">Sin estado reconocido: {sinEstado}. Pendientes con importe inválido: {invalidos}.</p>}
                          </div>;
                        })() : null;
                        const resumenTemporadas = ['economia','cuotas'].includes(areaDirectivaActual.area) ? (() => {
                          const esCuotas=areaDirectivaActual.area==='cuotas';
                          const grupos=new Map();
                          for(const r of registrosAreaDirectiva){
                            if(r.archivado) continue;
                            const d=r.datos||{};
                            const fecha=String(d.fecha||'');
                            const m=/^(\d{4})-(0[1-9]|1[0-2])-\d{2}$/.exec(fecha);
                            const inicio=m ? Number(m[1])-(Number(m[2])<7?1:0) : null;
                            const temporada=esCuotas ? String(d.temporada||'').trim()||'Sin temporada' : inicio===null?'Sin temporada':inicio+'/'+String(inicio+1).slice(-2);
                            if(!grupos.has(temporada)) grupos.set(temporada,{ingreso:0,gasto:0,pagada:0,pendiente:0,parcial:0,omitidos:0});
                            const g=grupos.get(temporada);
                            const tipo=esCuotas?d.estado:d.tipo;
                            const valor=Math.round(Number(d.importe)*100);
                            if(d.importe==null||String(d.importe).trim()===''||Number(d.importe)<0||!Number.isSafeInteger(valor)||!(esCuotas?['pagada','pendiente','parcial']:['ingreso','gasto']).includes(tipo)){g.omitidos++;continue;}
                            g[tipo]+=valor;
                          }
                          const euros=v=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(v/100);
                          return <div className="card" style={{padding:12,marginBottom:12,background:"linear-gradient(145deg,#173b65,#102b55)",color:"#fff",border:"1px solid rgba(202,170,53,.45)",borderRadius:12,overflowWrap:"anywhere"}}>
                            <strong style={{color:'#f4d36a'}}>Resumen por temporada</strong>
                            <p className="info-card-sub">{esCuotas?'Cuotas según temporada registrada. Los importes parciales son nominales, no cobros efectivos.':'Movimientos agrupados de julio a junio según su fecha.'} Solo registros activos cargados.</p>
                            {[...grupos.entries()].sort((a,b)=>a[0]==='Sin temporada'?1:b[0]==='Sin temporada'?-1:b[0].localeCompare(a[0])).map(([temporada,g])=><div key={temporada} style={{padding:'8px 0',borderTop:'1px solid rgba(202,170,53,.3)'}}>
                              <strong>{temporada}</strong>
                              <div className="info-card-sub">{esCuotas?'Pagadas: '+euros(g.pagada)+' · Pendientes: '+euros(g.pendiente)+' · Parciales (nominal): '+euros(g.parcial):'Ingresos: '+euros(g.ingreso)+' · Gastos: '+euros(g.gasto)+' · Saldo: '+euros(g.ingreso-g.gasto)}</div>
                              {g.omitidos>0&&<div className="info-card-sub">Registros inválidos omitidos: {g.omitidos}</div>}
                            </div>)}
                          </div>;
                        })() : null;
                        const recordatoriosAgenda = areaDirectivaActual.area==='agenda' ? (() => {
                          const hoy=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
                          const limite=new Date(hoy+'T00:00:00Z'); limite.setUTCDate(limite.getUTCDate()+7);
                          const hasta=limite.toISOString().slice(0,10);
                          const horaActual=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
                          const avisosVencidos=registrosAreaDirectiva.filter(r=>!r.archivado && r.datos?.tipo==='aviso_previsto' && /^\d{4}-\d{2}-\d{2}$/.test(r.datos.fecha||'') && (r.datos.fecha<hoy || (r.datos.fecha===hoy && (!r.datos.hora || r.datos.hora<=horaActual))));
                          const proximos=registrosAreaDirectiva.filter(r=>!r.archivado && /^\d{4}-\d{2}-\d{2}$/.test(r.datos?.fecha||'') && r.datos.fecha>=hoy && r.datos.fecha<=hasta).sort((a,b)=>a.datos.fecha.localeCompare(b.datos.fecha));
                          return <div className="card" style={{padding:12,marginBottom:12,background:"linear-gradient(145deg,#173b65,#102b55)",color:"#fff",border:"1px solid rgba(202,170,53,.45)",borderRadius:12,overflowWrap:"anywhere"}}><strong style={{color:'#f4d36a'}}>Recordatorios de agenda · próximos 7 días</strong>
                            {avisosVencidos.length>0&&<div role="status" style={{padding:8,color:'#f4d36a'}}><strong>Avisos previstos cuya fecha ha llegado: {avisosVencidos.length}</strong><p>Comprueba si ya se publicaron antes de enviarlos manualmente.</p>{avisosVencidos.map(r=><div key={r.id}>{r.datos.fecha} · {r.datos.titulo}</div>)}</div>}
                            {proximos.length===0?<p className="info-card-sub">No hay eventos próximos entre los registros cargados.</p>:proximos.map(r=><div key={r.id} style={{padding:'6px 0'}}><strong>{r.datos.fecha===hoy?'Hoy':r.datos.fecha}</strong> · {r.datos.hora||'Sin hora'} · {r.datos.titulo}</div>)}
                          </div>;
                        })() : null;
                        const filasResumenExportacion = ()=>{
                          const filas=[['Apartado','Fecha','Registros visibles','Activos','Archivados'],[areaDirectivaActual.titulo,new Date().toLocaleDateString('es-ES'),visibles.length,visibles.filter(r=>!r.archivado).length,visibles.filter(r=>r.archivado).length]];
                          const grupos=new Map();
                          for(const registro of visibles){
                            const d=registro.datos||{};
                            const inicio=inicioTemporadaInforme(String(d.fecha||''));
                            const temporada=String(d.temporada||'').trim()||(inicio===null?'Sin temporada':inicio+'/'+String(inicio+1).slice(-2));
                            const categoria=String(d.categoria||'').trim()||'Sin categoría';
                            const clave=JSON.stringify([temporada,categoria]);
                            const g=grupos.get(clave)||{temporada,categoria,activos:0,archivados:0};
                            g[registro.archivado?'archivados':'activos']++;grupos.set(clave,g);
                          }
                          filas.push([],['Temporada','Categoría','Activos','Archivados','Total']);
                          for(const g of [...grupos.values()].sort((a,b)=>b.temporada.localeCompare(a.temporada)||a.categoria.localeCompare(b.categoria,'es')))filas.push([g.temporada,g.categoria,g.activos,g.archivados,g.activos+g.archivados]);
                          filas.push([],['Informe interno de registros cargados y filtrados. Sin detalles individuales.']);
                          return filas;
                        };
                        const exportarExcel = <><button type="button" className="btn-rsvp" style={ESTILO_BOTON_EXPORTACION} onClick={()=>{try{descargarExcelResumen(filasResumenExportacion());}catch{window.alert('No se pudo generar el archivo Excel. Puedes usar el formato CSV.');}}}>Exportar Excel (.xlsx)</button><button type="button" className="btn-rsvp" style={ESTILO_BOTON_EXPORTACION} onClick={()=>{
                          const celda=v=>{let t=String(v??'');if(/^[\s]*[=+@-]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
                          const filas=filasResumenExportacion();
                          const csv='\uFEFF'+filas.map(f=>f.map(celda).join(';')).join('\r\n')+'\r\n';
                          const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
                          const enlace=document.createElement('a'); enlace.href=url; enlace.download='altamira-resumen-gestion.csv'; document.body.appendChild(enlace); enlace.click(); enlace.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
                        }}>Exportar CSV</button></>;
                        const exportarInforme = <button type="button" className="btn-rsvp" style={ESTILO_BOTON_EXPORTACION} onClick={()=>{
                          const ventana=window.open('','_blank');
                          if(!ventana){window.alert('Permite abrir ventanas para imprimir el informe.');return;}
                          ventana.opener=null;
                          const doc=ventana.document;
                          doc.title='Altamira · Informe de gestión';
                          const h=doc.createElement('h1'); h.textContent='C.D. Rafael Altamira Picanya'; doc.body.appendChild(h);
                          const sub=doc.createElement('h2'); sub.textContent=areaDirectivaActual.titulo; doc.body.appendChild(sub);
                          const p=doc.createElement('p'); p.textContent='Informe interno · '+new Date().toLocaleDateString('es-ES')+' · Registros visibles: '+visibles.length+' · Activos: '+visibles.filter(r=>!r.archivado).length+' · Archivados: '+visibles.filter(r=>r.archivado).length; doc.body.appendChild(p);
                          const nota=doc.createElement('p'); nota.textContent='Resumen de registros cargados y filtrados. No incluye datos personales ni detalles individuales.'; doc.body.appendChild(nota);
                          const grupos=new Map();
                          for(const registro of visibles){
                            const d=registro.datos||{};
                            const fecha=String(d.fecha||'');
                            const inicio=inicioTemporadaInforme(fecha);
                            const temporada=String(d.temporada||'').trim()||(inicio===null?'Sin temporada':inicio+'/'+String(inicio+1).slice(-2));
                            const g=grupos.get(temporada)||{activos:0,archivados:0};
                            g[registro.archivado?'archivados':'activos']++; grupos.set(temporada,g);
                          }
                          const encabezado=doc.createElement('h2'); encabezado.textContent='Memoria parcial por temporada'; doc.body.appendChild(encabezado);
                          for(const [temporada,g] of [...grupos.entries()].sort((a,b)=>b[0].localeCompare(a[0]))){
                            const linea=doc.createElement('p'); linea.textContent=temporada+' · Activos: '+g.activos+' · Archivados: '+g.archivados; doc.body.appendChild(linea);
                          }
                          if(['economia','cuotas'].includes(areaDirectivaActual.area)){
                            const esCuotas=areaDirectivaActual.area==='cuotas';
                            const totales=new Map();
                            for(const registro of visibles){
                              if(registro.archivado)continue;
                              const d=registro.datos||{};
                              const inicio=inicioTemporadaInforme(String(d.fecha||''));
                              const temporada=esCuotas?String(d.temporada||'').trim()||'Sin temporada':inicio===null?'Sin temporada':inicio+'/'+String(inicio+1).slice(-2);
                              const g=totales.get(temporada)||{ingreso:0,gasto:0,pagada:0,pendiente:0,parcial:0,omitidos:0};
                              const tipo=esCuotas?d.estado:d.tipo;
                              const valor=Math.round(Number(d.importe)*100);
                              if(d.importe==null||String(d.importe).trim()===''||Number(d.importe)<0||!Number.isSafeInteger(valor)||!(esCuotas?['pagada','pendiente','parcial']:['ingreso','gasto']).includes(tipo))g.omitidos++;else g[tipo]+=valor;
                              totales.set(temporada,g);
                            }
                            const euros=v=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(v/100);
                            const titulo=doc.createElement('h2');titulo.textContent='Resumen económico por temporada (registros activos visibles)';doc.body.appendChild(titulo);
                            for(const [temporada,g] of [...totales.entries()].sort((a,b)=>b[0].localeCompare(a[0]))){
                              const p=doc.createElement('p');p.textContent=temporada+' · '+(esCuotas?'Pagadas: '+euros(g.pagada)+' · Pendientes: '+euros(g.pendiente)+' · Parciales (importe nominal, no cobrado): '+euros(g.parcial):'Ingresos: '+euros(g.ingreso)+' · Gastos: '+euros(g.gasto)+' · Saldo: '+euros(g.ingreso-g.gasto))+' · Registros inválidos omitidos: '+g.omitidos;doc.body.appendChild(p);
                            }
                          }
                          const categoriasInforme=new Map();
                          for(const registro of visibles){
                            const categoria=String(registro.datos?.categoria||'').trim();
                            if(!categoria)continue;
                            const g=categoriasInforme.get(categoria)||{activos:0,archivados:0};
                            g[registro.archivado?'archivados':'activos']++;categoriasInforme.set(categoria,g);
                          }
                          if(areaDirectivaActual.campos.some(c=>c.key==='categoria') && !['economia','cuotas'].includes(areaDirectivaActual.area) && categoriasInforme.size){
                            const h=doc.createElement('h2');h.textContent='Desglose por categoría registrada';doc.body.appendChild(h);
                            for(const [categoria,g] of [...categoriasInforme.entries()].sort((a,b)=>a[0].localeCompare(b[0],'es'))){
                              const p=doc.createElement('p');p.textContent=categoria+' · Activos: '+g.activos+' · Archivados: '+g.archivados;doc.body.appendChild(p);
                            }
                          }
                          const firma=doc.createElement('p');firma.textContent='Documento gestionado por '+String(perfil?.nombre||perfil?.nombreCompleto||'Directiva')+' con fecha '+new Date().toLocaleDateString('es-ES');doc.body.appendChild(firma);
                          const estilo=doc.createElement('style');estilo.textContent='body{font-family:Arial,sans-serif;color:#142d50;margin:24px;line-height:1.45}h1{font-size:22px;border-bottom:2px solid #aa842b;padding-bottom:8px}h2{font-size:17px}p{overflow-wrap:anywhere} @media print{body{margin:0}h2{break-after:avoid}}';doc.head.appendChild(estilo);
                          ventana.focus(); ventana.print();
                        }}>Imprimir resumen / guardar PDF</button>;
                        const exportarAgenda = areaDirectivaActual.area==='agenda' ? <button type="button" className="btn-rsvp" style={ESTILO_BOTON_EXPORTACION} onClick={()=>{
                          const escapar=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
                          const sello=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
                          const lineas=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Altamira//Agenda interna//ES','CALSCALE:GREGORIAN'];
                          for(const r of registrosAreaDirectiva){
                            const d=r.datos||{};
                            if(r.archivado || !/^\d{4}-\d{2}-\d{2}$/.test(d.fecha||'')) continue;
                            const dia=d.fecha.replace(/-/g,'');
                            lineas.push('BEGIN:VEVENT','UID:'+escapar(r.id)+'@altamira','DTSTAMP:'+sello);
                            lineas.push(/^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora||'')?'DTSTART;TZID=Europe/Madrid:'+dia+'T'+d.hora.replace(':','')+'00':'DTSTART;VALUE=DATE:'+dia);
                            lineas.push('SUMMARY:'+escapar(d.titulo),'CLASS:PRIVATE');
                            lineas.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P1D','DESCRIPTION:Recordatorio de agenda Altamira','END:VALARM','END:VEVENT');
                          }
                          lineas.push('END:VCALENDAR');
                          const url=URL.createObjectURL(new Blob([lineas.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
                          const enlace=document.createElement('a'); enlace.href=url; enlace.download='agenda-altamira.ics'; document.body.appendChild(enlace); enlace.click(); enlace.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
                        }}>Exportar agenda privada (.ics)</button> : null;
                        if(!visibles.length)return <>{balanceEconomico}{resumenCuotas}{resumenTemporadas}{recordatoriosAgenda}<div role="group" aria-label="Exportación de informes" style={{display:'flex',flexWrap:'wrap',gap:8,margin:'8px 0',alignItems:'stretch'}}>{exportarAgenda}{exportarInforme}{exportarExcel}</div><p className="info-card-sub">No hay registros que coincidan con los filtros.</p></>;
                        return <div style={{display:'grid',gap:9}}>{balanceEconomico}{resumenCuotas}{resumenTemporadas}{recordatoriosAgenda}<div role="group" aria-label="Exportación de informes" style={{display:'flex',flexWrap:'wrap',gap:8,margin:'8px 0',alignItems:'stretch'}}>{exportarAgenda}{exportarInforme}{exportarExcel}</div>{visibles.map(registro=>(
                          <article key={registro.id} className="card" style={{padding:12,border:'1px solid rgba(202,170,53,.3)'}}>
                            <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                              <strong style={{color:'#f4d36a'}}>{registro.datos?.[areaDirectivaActual.campos[0].key] || 'Registro'}</strong>
                              <span className="info-card-sub">{registro.archivado ? 'Archivado' : 'Activo'}</span>
                              {diasVencimiento(registro) !== null && diasVencimiento(registro) <= 30 && <span role="status" style={{color:diasVencimiento(registro)<0?'#ffb4b4':'#f4d36a',fontWeight:700}}>{areaDirectivaActual.area==='disponibilidad_deportiva'?(diasVencimiento(registro)<0?'Revisión atrasada':diasVencimiento(registro)===0?'Revisión prevista hoy':'Revisión en '+diasVencimiento(registro)+' días'):diasVencimiento(registro)<0?(areaDirectivaActual.area==='renovaciones'?'Plazo de renovación vencido':areaDirectivaActual.area==='botiquines'?'Material caducado':areaDirectivaActual.area==='seguro_deportivo'?'Póliza caducada':'Documentación caducada'):diasVencimiento(registro)===0?'Vence hoy':'Vence en '+diasVencimiento(registro)+' días'}</span>}
                            </div>
                            <div style={{display:'grid',gap:5,marginTop:8}}>
                              {areaDirectivaActual.campos.filter(c=>registro.datos?.[c.key]).map(c=><div key={c.key} className="info-card-sub"><strong>{c.label}:</strong> {String(registro.datos[c.key])}</div>)}
                            </div>
                            <div className="info-card-sub" style={{display:'grid',gap:3,marginTop:10}}>
                              {registro.firmaDocumento?.texto ? <span>{registro.firmaDocumento.texto}</span> : registro.creadoPor ? <span>Registrado por: {registro.creadoPor}</span> : null}
                              {registro.firmaUltimaGestion?.texto && registro.firmaUltimaGestion.texto !== registro.firmaDocumento?.texto && <span>Última modificación: {registro.firmaUltimaGestion.nombre} · {registro.firmaUltimaGestion.fecha}</span>}
                            </div>
                            {areaDirectivaActual.area==='cuotas' && !registro.archivado && registro.datos?.estado==='pagada' && String(registro.datos?.importe ?? '').trim()!=='' && Number.isFinite(Number(registro.datos.importe)) && Number(registro.datos.importe)>0 && <button type="button" className="btn-rsvp" onClick={()=>{
                              const d=registro.datos;
                              const importe=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(Number(d.importe));
                              const contenido=['C.D. Rafael Altamira Picanya FS','JUSTIFICANTE INTERNO DE CUOTA PAGADA','Referencia del registro: '+registro.id,'Jugador / familia: '+String(d.jugador||''),'Categoría: '+String(d.categoria||''),'Temporada: '+String(d.temporada||''),'Importe: '+importe,'Fecha registrada: '+String(d.fecha||'No indicada'),'Estado registrado: Pagada','Documento gestionado por '+String(perfil?.nombre||'Directiva')+' con fecha '+new Date().toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Madrid'}),'Documento informativo generado a partir del registro del club. No es factura fiscal ni acreditación bancaria.'].join('\n');
                              const url=URL.createObjectURL(new Blob([contenido],{type:'text/plain;charset=utf-8'}));
                              const enlace=document.createElement('a');
                              enlace.href=url; enlace.download='recibo-cuota-'+registro.id+'.txt';
                              document.body.appendChild(enlace); enlace.click(); enlace.remove();
                              setTimeout(()=>URL.revokeObjectURL(url),1000);
                            }}>Descargar justificante de cuota</button>}
                            {areaDirectivaActual.area==='cuotas' && !registro.archivado && ['pendiente','parcial'].includes(registro.datos?.estado) && <details style={{marginTop:10}}>
                              <summary style={{color:'#f4d36a',cursor:'pointer',fontWeight:700}}>Preparar aviso privado de cuota</summary>
                              <p className="info-card-sub">Revisa el destinatario y el estado del pago antes de enviar. No se publica ni se envía automáticamente.</p>
                              <textarea className="field-input" readOnly rows={6} value={['Hola, '+String(registro.datos?.jugador||'familia')+'.','Desde el C.D. Rafael Altamira Picanya FS os recordamos que consta una cuota '+(registro.datos?.estado==='parcial'?'con pago parcial':'pendiente de pago')+'.',registro.datos?.temporada?'Temporada: '+registro.datos.temporada:'',registro.datos?.estado==='pendiente' && String(registro.datos?.importe??'').trim()!=='' && Number.isFinite(Number(registro.datos?.importe)) && Number(registro.datos?.importe)>0?'Importe registrado: '+new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(Number(registro.datos.importe)):'', 'Si ya habéis realizado el pago, contactad con Directiva para revisar el registro. Gracias.'].filter(Boolean).join('\n')}/>
                              <p className="info-card-sub">Puedes seleccionar y copiar el texto para enviarlo por un canal privado autorizado.</p>
                              {registro.datos?.jugadorPerfilId && <button type="button" className="btn-rsvp" onClick={async e=>{
                                const boton=e.currentTarget;
                                if(!window.confirm('¿Solicitar un recordatorio privado al titular verificado de esta cuota?'))return;
                                boton.disabled=true;
                                try {
                                  const token=await auth.currentUser?.getIdToken();
                                  if(!token)throw new Error('Debes iniciar sesión.');
                                  const respuesta=await fetch('/api/send-aviso',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({accion:'recordatorio_cuota',registroId:registro.id})});
                                  const resultado=await respuesta.json();
                                  if(!respuesta.ok||!resultado.ok)throw new Error(resultado.error||'No se ha confirmado el envío.');
                                  window.alert('Recordatorio privado enviado.');
                                }catch(error){window.alert('No se ha confirmado el envío.');}
                                finally{boton.disabled=false;}
                              }}>Enviar recordatorio privado</button>}

                            </details>}
                            {!registro.archivado && <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
                              <button type="button" className="btn-rsvp" onClick={()=>{setEditandoRegistroArea(registro.id);setFormAreaDirectiva(registro.datos || {});window.scrollTo({top:0,behavior:'smooth'});}}>Editar</button>
                              <button type="button" className="btn-rsvp" onClick={()=>archivarRegistroAreaDirectiva(registro)}>Archivar</button>
                            </div>}
                            {registro.archivado && <button type="button" className="btn-rsvp" onClick={()=>recuperarRegistroAreaDirectiva(registro)}>Recuperar</button>}
                          </article>
                        ))}</div>;
                      })()}
                    </div>
                  ) : (
                    <p className="info-card-sub" style={{marginTop:10}}>Área creada para configurar paso a paso. Todavía no guarda datos nuevos.</p>
                  )}
                  <button type="button" className="btn-primary" style={{marginTop:12}} onClick={() => setPerfilSubtab('panel-directiva')}>Volver al Panel Directiva</button>
                </div>
              </section>
            )}

            {perfilSubtab === 'directiva-protocolo-accidentes' && isAdmin && esGestionCompartida(perfil?.gestionProfileId) && (
              <section className="card" style={{padding:16}}>
                <h2 style={{color:'#f4d36a'}}>Protocolo de accidentes deportivos</h2>
                <p>Guía básica de actuación. No sustituye las instrucciones sanitarias ni las condiciones del seguro deportivo.</p>
                <ol style={{display:'grid',gap:12,paddingLeft:24}}>
                  <li>Detener la actividad y asegurar el entorno sin exponerse a otros riesgos.</li>
                  <li>Ante una emergencia o lesión grave, llamar al 112, indicar la ubicación y seguir las instrucciones del operador.</li>
                  <li>No mover a la persona si se sospecha una lesión grave, salvo peligro inmediato o indicación de emergencias.</li>
                  <li>Si no responde y no respira normalmente, seguir las instrucciones del 112 para iniciar la reanimación y utilizar un desfibrilador si está disponible.</li>
                  <li>Avisar a la familia o tutor cuando corresponda, sin retrasar la atención urgente.</li>
                  <li>Consultar el procedimiento vigente de la aseguradora y registrar únicamente los datos administrativos necesarios por los canales autorizados.</li>
                  <li>No autorizar la vuelta a la actividad por el mero transcurso del tiempo; seguir las indicaciones sanitarias pertinentes.</li>
                </ol>
                <a href="tel:112" style={{color:'#f4d36a',fontWeight:700}}>Emergencias: 112</a>
                <p>El club debe revisar y aprobar esta guía y completar los contactos y el procedimiento de su aseguradora.</p>
                <button type="button" className="btn-primary" onClick={()=>setPerfilSubtab('panel-directiva')}>Volver al Panel Directiva</button>
              </section>
            )}
            {perfilSubtab === 'directiva-convocatorias' && isAdmin && esGestionCompartida(perfil?.gestionProfileId) && (
              <PanelConvocatoriasClub partidos={partidosLista} jugadores={plantilla} perfiles={perfilesClub} />
            )}
            {perfilSubtab === 'mi-perfil' && (
              <div>
                <TarjetaMiPerfil
                  perfil={perfil}
                  sinDorsalUsuarioActual={sinDorsalUsuarioActual}
                  handleAbrirEditarPerfil={handleAbrirEditarPerfil}
                />

                {perfil?.rol === 'Jugador' && perfil.authUid && !perfil.gestionProfileId && <VitrinaPersonalAltamira key={perfil.authUid} uid={perfil.authUid} perfilCarnet={sesionIniciada?perfil:null} temporada={medallasDatos.temporadaActual} plantillaCarnet={plantilla} partidos={partidosEstadisticos} respaldo={obtenerActaRespaldoPorCategoria} detalles={golesPorJugadorHistorial.detallesTemporada} />}
                {perfil?.rol === 'Jugador' && <EstadisticasIndividuales perfil={perfil} partidos={partidosEstadisticos} plantilla={plantilla} />}
                {sesionIniciada && perfil?.rol === 'Jugador' && !perfil?.gestionProfileId && perfil?.authUid && <PanelMisConvocatorias key={perfil.authUid} uid={perfil.authUid} partidos={partidosLista} categoria={perfil.categoria} />}
                {perfil?.rol === 'Jugador' && perfil.id && <PanelFichaPrivada key={perfil.id} perfilId={perfil.id} />}
                {perfil?.rol === 'Jugador' && perfil.id && <PanelInformeAsistencia key={perfil.id} perfilId={perfil.id} />}
                {sesionIniciada && !perfil?.gestionProfileId && <details className="card form-box">
                  <summary style={{color:'#f4d36a',fontWeight:800}}>👨‍👩‍👧‍👦 Espacio familiar · Vinculación de hijos</summary>
                  <p>Si tienes varios hijos en el club, solicita a Directiva la revisión individual de cada vínculo familiar.</p>
                  <p>La verificación de un contacto o una autorización económica no concede acceso a fichas deportivas, asistencia ni documentación.</p>
                  <small>El selector de hijos permanece deshabilitado hasta que se implanten y comprueben los permisos individuales del servidor.</small>
                </details>}
                {sesionIniciada && !perfil?.gestionProfileId && perfil?.authUid && <EquiposFavoritosAltamira key={perfil.authUid} uid={perfil.authUid}/>}
                {sesionIniciada && !perfil?.gestionProfileId && <ConfirmacionCuotasFamiliar key={perfil?.authUid||'familiar'}/>}
                {perfil?.rol === 'Jugador' && perfil.id && <PanelContactoTutor key={perfil.id} perfilId={perfil.id} />}
                {perfil?.rol === 'Jugador' && perfil.id && <PanelFamiliaresAdicionales key={perfil.id} perfilId={perfil.id} />}
                {perfil?.rol === 'Jugador' && perfil.id && <PanelPapeleraFamiliares key={perfil.id} perfilId={perfil.id} />}
                {perfil?.rol === 'Jugador' && !perfil?.gestionProfileId && (
                  <div className="card form-box">
                    <div className="info-card-title">Seguridad de la cuenta</div>
                    <p className="info-card-sub">Si has perdido un dispositivo, puedes revocar las sesiones de tu cuenta. Por seguridad, debes haber iniciado sesión en los últimos cinco minutos.</p>
                    <button type="button" className="btn-primary" onClick={handleRevocarSesionesPropias}>Cerrar sesiones en todos los dispositivos</button>
                  </div>
                )}

                {perfil?.gestionProfileId && (
                  <div className="card form-box">
                    <div className="info-card-title">Seguridad de la cuenta</div>
                    <p className="info-card-sub">Tu contraseña individual protege este perfil de gestión.</p>
                    <button type="button" className="btn-rsvp" onClick={()=>{setClaveRevocarGestion('');setMostrarRevocarGestion(v=>!v);}}>Cerrar todas mis sesiones</button>
                    {mostrarRevocarGestion && <form onSubmit={handleRevocarGestion} style={{display:'grid',gap:8,marginTop:10}}>
                      <p className="info-card-sub">Se cerrarán las sesiones de tu perfil en todos los dispositivos, sin afectar a los otros gestores.</p>
                      <PasswordInput required autoComplete="current-password" placeholder="Contraseña individual" value={claveRevocarGestion} onChange={e=>setClaveRevocarGestion(e.target.value)}/>
                      <button type="submit" className="btn-primary" disabled={revocandoGestion}>{revocandoGestion?'Cerrando sesiones…':'Confirmar cierre de sesiones'}</button>
                      <button type="button" className="btn-rsvp" disabled={revocandoGestion} onClick={()=>{setMostrarRevocarGestion(false);setClaveRevocarGestion('');}}>Cancelar</button>
                    </form>}
                    <button type="button" className="btn-rsvp" onClick={()=>{setClaveActualGestion('');setClaveNuevaGestion('');setClaveConfirmGestion('');setErrorGestionAuth('');setMostrarCambioClaveGestion(true);}}>Cambiar mi contraseña individual</button>
                  </div>
                )}

                {isAdmin && (
                  <div className="card form-box">
                    <div className="info-card-title">
                      Perfiles especiales sin dorsal ({perfilesEspecialesCreados.length}/{MAX_PERFILES_ESPECIALES_DIRECTIVA})
                    </div>
                    <div className="info-card-sub">
                      Crea hasta 5 perfiles de Directiva, entrenadores o segundos entrenadores sin número de dorsal.
                    </div>
                    <form onSubmit={handleCrearPerfilEspecialDirectiva} className="edit-aviso-form">
                      <ClubSelect
                        className="field-input"
                        value={nuevoPerfilEspecial.rolEspecial}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, rolEspecial: e.target.value })
                        }
                      >
                        {ROLES_ESPECIALES_DIRECTIVA.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </ClubSelect>
                      <input
                        className="field-input"
                        placeholder="Nombre o seudónimo *"
                        value={nuevoPerfilEspecial.nombre}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, nombre: e.target.value })
                        }
                        required
                      />
                      <PasswordInput
                        className="field-input"
                        placeholder="Contraseña o PIN (mín. 4) *"
                        value={nuevoPerfilEspecial.pinUsuario}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, pinUsuario: e.target.value })
                        }
                        required
                      />
                      <button type="submit" className="btn-primary">
                        Crear perfil especial
                      </button>
                    </form>
                  </div>
                )}

                {isAdmin && (
                  <form className="card form-box" onSubmit={handleCambiarPinDirectiva}>
                    <div className="info-card-title">Seguridad de Directiva</div>
                    <div className="info-card-sub">
                      Cambia el PIN de acceso de Directiva cuando lo necesites.
                    </div>
                    <PasswordInput
                      className="field-input"
                      placeholder="PIN actual de directiva *"
                      value={pinDirActualInput}
                      onChange={(e) => setPinDirActualInput(e.target.value)}
                      required
                    />
                    <PasswordInput
                      className="field-input"
                      placeholder="Nuevo PIN de directiva (mín. 4) *"
                      value={pinDirNuevoInput}
                      onChange={(e) => setPinDirNuevoInput(e.target.value)}
                      required
                    />
                    <PasswordInput
                      className="field-input"
                      placeholder="Confirmar nuevo PIN de directiva *"
                      value={pinDirConfirmInput}
                      onChange={(e) => setPinDirConfirmInput(e.target.value)}
                      required
                    />
                    <div className="edit-aviso-actions">
                      <button type="submit" className="btn-primary">
                        Guardar nuevo PIN
                      </button>
                      <button
                        type="button"
                        className="btn-rsvp"
                        onClick={handleRestablecerPinDirectiva}
                      >
                        Restablecer ({PIN_DIRECTIVA_INICIAL})
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {perfilSubtab === 'colaboraciones' && isAdmin && ['directiva','dani','sergio'].includes(perfil?.gestionProfileId) && (
              <div className="gestion-colaboraciones-panel">
                <div className="card gestion-colaboraciones-cabecera">
                  <div className="info-card-title"><Handshake size={19} /> Panel privado de colaboradores</div>
                  <p className="info-card-sub">Consulta las propuestas enviadas por las empresas y registra el seguimiento de cada una. Solo Directiva puede acceder a estos datos.</p>
                  <div className="gestion-colaboraciones-resumen">
                    <div><strong>{solicitudesColaborador.length}</strong><span>Total</span></div>
                    <div><strong>{solicitudesColaborador.filter(x => x.estado === 'pendiente').length}</strong><span>Pendientes</span></div>
                    <div><strong>{solicitudesColaborador.filter(x => x.estado === 'en_contacto').length}</strong><span>En contacto</span></div>
                    <div><strong>{solicitudesColaborador.filter(x => x.estado === 'aceptada').length}</strong><span>Aceptadas</span></div>
                  </div>
                  <button type="button" className="btn-rsvp" onClick={() => setRecargarSolicitudesColaborador(v => v + 1)} disabled={cargandoSolicitudesColaborador}>
                    <RefreshCw size={16} /> {cargandoSolicitudesColaborador ? 'Actualizando…' : 'Actualizar solicitudes'}
                  </button>
                </div>

                {errorSolicitudesColaborador && <div className="gestion-colaboraciones-error" role="alert">{errorSolicitudesColaborador}</div>}
                {cargandoSolicitudesColaborador && <div className="card empty-state-card">Cargando solicitudes de colaboración…</div>}
                {!cargandoSolicitudesColaborador && !errorSolicitudesColaborador && solicitudesColaborador.length === 0 && (
                  <div className="card empty-state-card">Todavía no se han recibido propuestas de colaboración.</div>
                )}
                {solicitudesColaborador.map(item => {
                  const borrador = borradoresSolicitudesColaborador[item.id] || { estado: item.estado || 'pendiente', observaciones: item.observaciones || '' };
                  const fecha = item.creadoEn ? new Date(item.creadoEn).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }) : 'Fecha no disponible';
                  return (
                    <article className="card gestion-solicitud-colaborador" key={item.id}>
                      <div className="gestion-solicitud-titulo">
                        <div><span className="patrocinadores-etiqueta">PROPUESTA RECIBIDA · {fecha}</span><h3>{item.empresa}</h3></div>
                        <span className={`gestion-estado-badge estado-${borrador.estado}`}>{({pendiente:'Pendiente',en_contacto:'En contacto',aceptada:'Aceptada',descartada:'Descartada'})[borrador.estado] || 'Pendiente'}</span>
                      </div>
                      <div className="gestion-solicitud-datos">
                        <p><strong>Contacto:</strong> {item.contacto}</p>
                        <p><strong>Teléfono:</strong> <a href={`tel:${item.telefono}`}>{item.telefono}</a></p>
                        <p><strong>Correo:</strong> <a href={`mailto:${item.email}`}>{item.email}</a></p>
                        <p><strong>Tipo de colaboración:</strong> {item.tipo}</p>
                        {item.mensaje && <p className="gestion-solicitud-mensaje"><strong>Propuesta:</strong> {item.mensaje}</p>}
                        <p><strong>Aviso por correo:</strong> {item.notificacionEnviada ? 'Enviado' : 'No confirmado; revisar la solicitud en este panel'}</p>
                      </div>
                      <div className="gestion-solicitud-edicion">
                        <label>Estado de seguimiento
                          <ClubSelect value={borrador.estado} onChange={e => setBorradoresSolicitudesColaborador(v => ({...v,[item.id]:{...borrador,estado:e.target.value}}))}>
                            <option value="pendiente">Pendiente</option>
                            <option value="en_contacto">En contacto</option>
                            <option value="aceptada">Aceptada</option>
                            <option value="descartada">Descartada</option>
                          </ClubSelect>
                        </label>
                        <label>Observaciones internas (solo Directiva)
                          <textarea rows={3} maxLength={3000} value={borrador.observaciones} onChange={e => setBorradoresSolicitudesColaborador(v => ({...v,[item.id]:{...borrador,observaciones:e.target.value}}))} placeholder="Anota llamadas, reuniones, acuerdos o próximos pasos…" />
                        </label>
                        <button type="button" className="btn-primary" disabled={guardandoSolicitudColaborador === item.id} onClick={async () => {
                          setGuardandoSolicitudColaborador(item.id);
                          try {
                            const token = await auth.currentUser?.getIdToken();
                            const response = await fetch('/api/solicitudes-colaboradores', {
                              method: 'PATCH',
                              credentials: 'same-origin',
                              headers: {'Content-Type':'application/json','Authorization':'Bearer '+(token||'')},
                              body: JSON.stringify({id:item.id,estado:borrador.estado,observaciones:borrador.observaciones})
                            });
                            const data = await response.json().catch(() => ({}));
                            if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar el seguimiento.');
                            setSolicitudesColaborador(v => v.map(x => x.id === item.id ? data.solicitud : x));
                            setBorradoresSolicitudesColaborador(v => ({...v,[item.id]:{estado:data.solicitud.estado,observaciones:data.solicitud.observaciones}}));
                            mostrarAlerta('Seguimiento de la solicitud actualizado correctamente.');
                          } catch (error) {
                            mostrarAlerta('No se pudo guardar el seguimiento.');
                          } finally {
                            setGuardandoSolicitudColaborador('');
                          }
                        }}>
                          <CheckCircle2 size={16} /> {guardandoSolicitudColaborador === item.id ? 'Guardando…' : 'Guardar seguimiento'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {perfilSubtab === 'usuarios' && (
              <div>
                {directivasVisibles.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div className="info-card-title" style={{ marginBottom: 6 }}>
                      Directiva
                    </div>
                    {directivasVisibles.map((item) => renderFilaPerfil(item))}
                  </div>
                )}

                {entrenadoresVisibles.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div className="info-card-title" style={{ marginBottom: 6 }}>
                      Cuerpo técnico y perfiles especiales
                    </div>
                    {entrenadoresVisibles.map((item) => renderFilaPerfil(item))}
                  </div>
                )}

                <div className="subtabs">
                  <button
                    type="button"
                    className={`subtab ${generoPerfilesTab === 'masculina' ? 'active' : ''}`}
                    onClick={() => setGeneroPerfilesTab('masculina')}
                  >
                    Masculina <span className="signo-hombre">♂</span> ({usuariosMasculinosOrdenados.length})
                  </button>
                  <button
                    type="button"
                    className={`subtab ${generoPerfilesTab === 'femenina' ? 'active' : ''}`}
                    onClick={() => setGeneroPerfilesTab('femenina')}
                  >
                    Femenina <span className="signo-mujer">♀</span> ({usuariosFemeninosOrdenados.length})
                  </button>
                </div>

                {usuariosPorGeneroActual.length === 0 ? (
                  <div className="card empty-state-card">
                    No hay perfiles registrados en esta sección.
                  </div>
                ) : (
                  usuariosPorGeneroActual.map((item) => renderFilaPerfil(item))
                )}
              </div>
            )}
          </div>
        )}

        {mostrarCambioClaveGestion && (
          <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10030,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)'}}>
            <form className="card" style={{width:'100%',maxWidth:420,padding:22}} onSubmit={async(e)=>{
              e.preventDefault();
              if(claveNuevaGestion.length<8){setErrorGestionAuth('La nueva contraseña debe tener al menos 8 caracteres.');return;}
              if(claveNuevaGestion!==claveConfirmGestion){setErrorGestionAuth('Las contraseñas nuevas no coinciden.');return;}
              try {
                const firebaseToken=await auth.currentUser?.getIdToken();
                const response=await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(firebaseToken||'')},body:JSON.stringify({action:'change',currentPassword:claveActualGestion,newPassword:claveNuevaGestion})});
                const data=await response.json();
                if(!response.ok) throw new Error(data.error||'No se pudo cambiar la contraseña.');
                setMostrarCambioClaveGestion(false);setClaveActualGestion('');setClaveNuevaGestion('');setClaveConfirmGestion('');setErrorGestionAuth('');
              } catch(err){setErrorGestionAuth('No se pudo cambiar la contraseña.');}
            }}>
              <h2 style={{marginTop:0}}>Cambiar contraseña individual</h2>
              <p>Introduce tu contraseña actual y elige una nueva de al menos 8 caracteres.</p>
              <PasswordInput required autoComplete="current-password" placeholder="Contraseña actual" value={claveActualGestion} onChange={e=>setClaveActualGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
              <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Nueva contraseña" value={claveNuevaGestion} onChange={e=>setClaveNuevaGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
              <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Repite la nueva contraseña" value={claveConfirmGestion} onChange={e=>setClaveConfirmGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
              {errorGestionAuth && <p role="alert" style={{color:'#d9534f'}}>{errorGestionAuth}</p>}
              <button type="submit" className="btn-primary" style={{width:'100%'}}>Guardar nueva contraseña</button>
              <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:8}} onClick={()=>setMostrarCambioClaveGestion(false)}>Cancelar</button>
            </form>
          </div>
        )}


        {dialogoClub && (
          <div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget) cerrarDialogoClub(dialogoClub.tipo==='prompt'?null:false);}} style={{position:'fixed',inset:0,zIndex:12000,display:'flex',alignItems:'center',justifyContent:'center',padding:'max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom))',overflowY:'auto',overscrollBehavior:'contain',background:'rgba(5,12,25,.86)',backdropFilter:'blur(6px)'}}>
            <form role={dialogoClub.tipo==='confirm'?'alertdialog':'dialog'} aria-modal="true" aria-labelledby="dialogo-club-titulo" onSubmit={e=>{e.preventDefault();cerrarDialogoClub(dialogoClub.tipo==='prompt'?dialogoClubValor:true);}} style={{width:'100%',maxWidth:430,maxHeight:'calc(100dvh - 24px)',overflowY:'auto',overscrollBehavior:'contain',boxSizing:'border-box',padding:22,margin:'auto',background:'linear-gradient(145deg,#123252,#0b1c31)',color:'#fff',border:'1px solid rgba(202,170,53,.8)',borderLeft:'5px solid #CAAA35',borderRadius:18,boxShadow:'0 22px 65px rgba(0,0,0,.5)'}}>
              <div style={{fontSize:11,letterSpacing:1.2,textTransform:'uppercase',color:'#CAAA35',fontWeight:850}}>C.D. RAFAEL ALTAMIRA PICANYA</div>
              <h2 id="dialogo-club-titulo" style={{margin:'7px 0 12px',fontSize:20,color:'#fff'}}>{dialogoClub.titulo}</h2>
              <p style={{margin:'0 0 20px',fontSize:14,lineHeight:1.6,color:'rgba(255,255,255,.92)',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{dialogoClub.mensaje}</p>
              {dialogoClub.tipo==='prompt' && <input autoFocus type="password" value={dialogoClubValor} onChange={e=>setDialogoClubValor(e.target.value)} aria-label={dialogoClub.mensaje} style={{width:'100%',minHeight:48,boxSizing:'border-box',marginBottom:18,padding:12,borderRadius:10,border:'1px solid #CAAA35',background:'#fff',color:'#111',fontSize:16,touchAction:'manipulation'}} />}
              <div style={{display:'flex',justifyContent:'flex-end',gap:10,flexWrap:'wrap'}}>
                <button type="button" onClick={()=>cerrarDialogoClub(dialogoClub.tipo==='prompt'?null:false)} style={{minHeight:46,minWidth:104,padding:'11px 17px',borderRadius:10,border:'1px solid rgba(202,170,53,.65)',background:'rgba(255,255,255,.08)',color:'#fff',fontWeight:750,touchAction:'manipulation'}}>Cancelar</button>
                <button type="submit" style={{minHeight:46,minWidth:104,padding:'11px 19px',borderRadius:10,border:'1px solid #CAAA35',background:'#CAAA35',color:'#101b2a',fontWeight:850,touchAction:'manipulation'}}>{dialogoClub.tipo==='prompt'?'Continuar':'Aceptar'}</button>
              </div>
            </form>
          </div>
        )}
        {alertaSistema && (() => {
          const esError = alertaSistema.tipo === 'error';
          const esExito = alertaSistema.tipo === 'success';
          const IconoAlerta = esError ? AlertCircle : esExito ? CheckCircle2 : Info;
          const tituloAlerta = esError ? 'Ha ocurrido un problema' : esExito ? 'Operación completada' : 'Información';
          return (
            <div
              role={esError ? 'alertdialog' : 'dialog'}
              aria-modal="true"
              aria-labelledby="alerta-sistema-titulo"
              style={{
                position: 'fixed', inset: 0, zIndex: 11000, display: 'flex',
                alignItems: 'center', justifyContent: 'center', padding: 'max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom))',
                boxSizing:'border-box', height:'100dvh', overflowY:'auto', overscrollBehavior:'contain',
                background: 'rgba(5,12,25,.84)', backdropFilter: 'blur(5px)'
              }}
            >
              <div
                className="card"
                style={{
                  width: '100%', maxWidth: 430, maxHeight:'100%', minHeight:0, padding: 18, boxSizing: 'border-box',
                  display:'flex',flexDirection:'column',overflow:'hidden',
                  background: 'linear-gradient(145deg,#123252,#0b1c31)',
                  color: '#fff', border: '1px solid rgba(202,170,53,.72)',
                  borderLeft: '5px solid #CAAA35',
                  borderRadius: 18, boxShadow: '0 22px 65px rgba(0,0,0,.48)'
                }}
              >
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14,flexShrink:0}}>
                  <div style={{
                    width:42,height:42,flex:'0 0 42px',borderRadius:14,
                    display:'flex',alignItems:'center',justifyContent:'center',
                    color:'#CAAA35',background:'rgba(202,170,53,.14)',
                    border:'1px solid rgba(202,170,53,.35)'
                  }}>
                    <IconoAlerta size={23} />
                  </div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:11,letterSpacing:1.15,textTransform:'uppercase',color:'#CAAA35',fontWeight:800}}>
                      C.D. RAFAEL ALTAMIRA PICANYA
                    </div>
                    <h2 id="alerta-sistema-titulo" style={{margin:'4px 0 0',fontSize:20,lineHeight:1.2,color:'#fff'}}>
                      {tituloAlerta}
                    </h2>
                  </div>
                </div>
                <p style={{
                  margin:'0 0 20px',fontSize:14,lineHeight:1.6,color:'rgba(255,255,255,.9)',
                  whiteSpace:'pre-wrap',overflowWrap:'anywhere',flex:'0 1 auto',minHeight:0,overflowY:'auto',overscrollBehavior:'contain',touchAction:'pan-y',WebkitOverflowScrolling:'touch'
                }}>
                  {alertaSistema.mensaje}
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  autoFocus
                  onClick={() => setAlertaSistema(null)}
                  style={{
                    width:'100%',minHeight:44,justifyContent:'center',flexShrink:0,
                    border:'1px solid rgba(202,170,53,.75)',
                    background:'#CAAA35',color:'#10243b',fontWeight:800,
                    borderRadius:12
                  }}
                >
                  Aceptar
                </button>
              </div>
            </div>
          );
        })()}
      </main>


    </div>
  );
}

function PanelMisConvocatorias({partidos,uid,categoria}) {
  const [partidoId,setPartidoId]=useState('');
  const normalizar=v=>String(v||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[♂♀]/g,'').trim();
  const fechaOrden=v=>{const f=String(v||'');const m=f.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);return m?m[3]+'-'+m[2]+'-'+m[1]:f;};
  const lista=Array.isArray(partidos)&&categoria?partidos.filter(p=>p?.id&&normalizar(p.categoria)===normalizar(categoria)&&!p.descansa&&!/descansa|descanso/i.test([p.rival,p.local,p.visitante,p.estado].join(' '))).sort((a,b)=>fechaOrden(a.fecha).localeCompare(fechaOrden(b.fecha))):[];
  const opciones=Object.fromEntries(lista.map(p=>[String(p.id),[p.fecha,p.rival||[p.local,p.visitante].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')]));
  const seleccionado=lista.find(p=>String(p.id)===partidoId);
  return <section className="card form-box">
    <div className="info-card-title">Mis convocatorias</div>
    <p className="info-card-sub">Consulta tu convocatoria por partido. No modifica tu disponibilidad ni tu asistencia real.</p>
    <div>Partido
      <RelacionFamiliarAltamira value={partidoId} onChange={setPartidoId} options={opciones} etiqueta="Partido" placeholder="Seleccionar partido"/>
      {!lista.length&&<p>No hay partidos disponibles de tu categoría.</p>}
    </div>
    {seleccionado&&<MiConvocatoriaPartido key={uid+':'+partidoId} uid={uid} partidoId={partidoId}/>}
  </section>;
}

function MiConvocatoriaPartido({partidoId, uid}) {
  const [consulta,setConsulta]=useState(null);
  const [plan,setPlan]=useState(null);
  const [transporte,setTransporte]=useState(null);
  const [ocupado,setOcupado]=useState(false);
  const vigente=useRef(true);
  useEffect(()=>{vigente.current=true;return()=>{vigente.current=false;};},[]);
  async function consultar(){
    if(ocupado)return;
    setOcupado(true);setConsulta(null);setPlan(null);setTransporte(null);
    try{
      const usuario=auth.currentUser;
      if(!usuario||usuario.uid!==uid)throw new Error('Sesión no disponible.');
      const token=await usuario.getIdToken();
      const r=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'mi-convocatoria',partidoId})});
      const data=await r.json();
      if(!r.ok||!data.ok)throw new Error(data.error||'No se pudo consultar.');
      if(vigente.current&&auth.currentUser?.uid===uid){
        setConsulta(data.estado==='convocado'?'Convocado/a':data.estado==='desconvocado'?'Desconvocado/a':'Sin convocatoria registrada o vínculo pendiente.');
        setPlan(data.estado==='convocado'&&data.plan?data.plan:null);
        setTransporte(data.estado==='convocado'?data.transporte||null:null);
      }
    }catch(e){if(vigente.current)setConsulta('No se pudo consultar tu convocatoria. Inténtalo de nuevo.');}
    finally{if(vigente.current)setOcupado(false);}
  }
  return <div style={{marginTop:8}} onClick={e=>e.stopPropagation()}>
    <button type="button" className="btn-rsvp" disabled={ocupado} onClick={consultar}>{ocupado?'Consultando…':'Consultar mi convocatoria'}</button>
    {consulta&&<p role="status" style={{color:'#f4d36a',margin:'6px 0'}}>{consulta}</p>}
    {transporte&&<section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:10,marginTop:8}}><h4 style={{color:'#f4d36a'}}>Mi transporte asignado</h4><p>Conductor: {transporte.conductor}</p><p>Vehículo: {transporte.vehiculo}</p></section>}
    {plan&&<section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:10,marginTop:8}}><h4 style={{color:'#f4d36a'}}>Plan de reunión</h4><p>Punto: {plan.punto}</p><p>Fecha: {plan.fecha}</p><p>Hora de reunión: {plan.hora}</p><p>Hora de salida: {plan.horaSalida||'Por confirmar'}</p><p style={{fontSize:12}}>Consulta de nuevo antes de salir para comprobar posibles cambios.</p></section>}
  </div>;
}

function PanelVehiculosPartido({solicitar,convocados}) {
  const [lista,setLista]=useState(null);
  const [asignaciones,setAsignaciones]=useState([]);
  const [pasajero,setPasajero]=useState('');
  const [destino,setDestino]=useState('');
  async function retirar(id){
    if(ocupado||!window.confirm('¿Liberar esta plaza sin desconvocar al jugador?'))return;
    setOcupado(true);setMensaje('');
    try{
      const data=await solicitar('retirar-pasajero',{jugadorId:id});
      if(!Array.isArray(data.asignaciones))throw new Error('Respuesta no válida.');
      setAsignaciones(data.asignaciones);setMensaje('Plaza liberada. Convocatoria conservada.');
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  async function asignar(){
    if(ocupado||!pasajero||!destino)return;
    setOcupado(true);setMensaje('');
    try{
      const data=await solicitar('asignar-pasajero',{jugadorId:pasajero,vehiculoId:destino});
      if(!Array.isArray(data.asignaciones))throw new Error('Respuesta no válida.');
      setAsignaciones(data.asignaciones);setMensaje('Pasajero asignado.');
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  const [conductor,setConductor]=useState('');
  const [vehiculo,setVehiculo]=useState('');
  const [plazas,setPlazas]=useState('0');
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(guardar){
    if(ocupado)return;
    setOcupado(true);setMensaje('');
    try{
      const data=await solicitar(guardar?'guardar-vehiculo':'consultar-vehiculos',guardar?{conductor,vehiculo,plazas:Number(plazas)}:{});
      if(!data.ok||!Array.isArray(data.vehiculos))throw new Error('Respuesta no válida.');
      setLista(data.vehiculos);
      if(Array.isArray(data.asignaciones))setAsignaciones(data.asignaciones);
      if(guardar){setConductor('');setVehiculo('');setPlazas('0');setMensaje('Vehículo guardado.');}
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  return <section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12,display:'grid',gap:10}}>
    <h4 style={{color:'#f4d36a'}}>Vehículos y plazas</h4>
    <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar(false)}>Consultar vehículos</button>
    {lista!==null&&<>
      <p>Vehículos: {lista.length} · Plazas declaradas: {lista.reduce((n,v)=>n+(Number(v.plazas)||0),0)}</p>
      {lista.map(v=><div key={v.id} style={{borderBottom:'1px solid rgba(202,170,53,.3)',padding:8}}>
        <p>{v.conductor} · {v.vehiculo} · {v.plazas} plazas · {asignaciones.filter(a=>a.vehiculoId===v.id).length} ocupadas · {Math.max(0,v.plazas-asignaciones.filter(a=>a.vehiculoId===v.id).length)} libres</p>
        <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setConductor(v.conductor);setVehiculo(v.vehiculo);setPlazas(String(v.plazas));}}>Actualizar plazas</button>
      </div>)}
      <form style={{display:'grid',gap:8}} onSubmit={e=>{e.preventDefault();operar(true);}}>
        <label>Conductor<input required maxLength={100} disabled={ocupado} value={conductor} onChange={e=>setConductor(e.target.value)}/></label>
        <label>Vehículo<input required maxLength={80} disabled={ocupado} value={vehiculo} onChange={e=>setVehiculo(e.target.value)}/></label>
        <label>Plazas libres sin contar conductor<input required type="number" min="0" max="8" step="1" disabled={ocupado} value={plazas} onChange={e=>setPlazas(e.target.value)}/></label>
        <button type="submit" className="btn-rsvp" disabled={ocupado}>Guardar vehículo</button>
      </form>
      <label>Jugador convocado<select value={pasajero} disabled={ocupado} onChange={e=>setPasajero(e.target.value)}><option value="">Seleccionar jugador</option>{convocados.map(p=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></label>
      <label>Vehículo<select value={destino} disabled={ocupado} onChange={e=>setDestino(e.target.value)}><option value="">Seleccionar vehículo</option>{lista.map(v=><option key={v.id} value={v.id}>{v.conductor} · {v.vehiculo}</option>)}</select></label>
      <button type="button" className="btn-rsvp" disabled={ocupado||!pasajero||!destino} onClick={asignar}>Asignar pasajero</button>
      {asignaciones.map(a=><div key={a.jugadorId}><p>{convocados.find(p=>String(p.id)===a.jugadorId)?.nombre||a.jugadorId} · {lista.find(v=>v.id===a.vehiculoId)?.vehiculo||'Vehículo no disponible'}</p><button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>retirar(a.jugadorId)}>Liberar plaza</button></div>)}
      <p style={{fontSize:12}}>Ocupación según la última consulta. El servidor comprueba la capacidad al asignar.</p>
    </>}
    {mensaje&&<p role="status">{mensaje}</p>}
  </section>;
}

function FormularioPlanDesplazamiento({solicitar}) {
  const [plan,setPlan]=useState(null);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(guardar){
    if(ocupado)return;
    setOcupado(true);setMensaje('');
    try{
      const data=await solicitar(guardar?'guardar-desplazamiento':'consultar-desplazamiento',guardar?plan:{});
      if(!data.ok)throw new Error('No se pudo completar la operación.');
      setPlan(data.plan||{punto:'',fecha:'',hora:''});
      setMensaje(guardar?'Plan guardado.':data.plan?'Plan recuperado.':'Todavía no hay planificación.');
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  return <section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12,display:'grid',gap:10}}>
    <h4 style={{color:'#f4d36a'}}>Plan de reunión</h4>
    <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar(false)}>Consultar planificación</button>
    {plan&&<form onSubmit={e=>{e.preventDefault();operar(true);}} style={{display:'grid',gap:10}}>
      <label>Punto de reunión<input required maxLength={200} disabled={ocupado} value={plan.punto||''} onChange={e=>setPlan(p=>({...p,punto:e.target.value}))}/></label>
      <label>Fecha de reunión<input required type="date" disabled={ocupado} value={plan.fecha||''} onChange={e=>setPlan(p=>({...p,fecha:e.target.value}))}/></label>
      <label>Hora de reunión<input required type="time" disabled={ocupado} value={plan.hora||''} onChange={e=>setPlan(p=>({...p,hora:e.target.value}))}/></label>
      <label>Hora de salida (opcional)<input type="time" min={plan.hora||undefined} disabled={ocupado} value={plan.horaSalida||''} onChange={e=>setPlan(p=>({...p,horaSalida:e.target.value}))}/></label>
      <button type="submit" className="btn-rsvp" disabled={ocupado}>Guardar planificación</button>
    </form>}
    {mensaje&&<p role="status">{mensaje}</p>}
  </section>;
}

function PanelDesplazamientoPartido({partido}) {
  if(!partido)return null;
  const destino=String(partido.pabellon||'').trim();
  const mapa=construirUrlGoogleMapsPartido(destino,partido.urlMapa||'');
  const datos=[partido.fecha,partido.hora,partido.categoria,partido.rival].filter(Boolean).join(' · ');
  return <section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12}}>
    <h4 style={{color:'#f4d36a'}}>Desplazamiento al encuentro</h4>
    <p>{datos||'Datos del encuentro pendientes'}</p>
    <p>Condición: {partido.condicion||'Por confirmar'}</p>
    <p>Destino: {destino||'Pabellón por confirmar'}</p>
    {mapa&&<a href={mapa} target="_blank" rel="noopener noreferrer" style={{color:'#7dd3fc',textDecoration:'underline'}}>Pínchame aquí y te guío al encuentro</a>}
    <p style={{fontSize:12}}>Comprueba el destino antes de salir. La hora del partido no es la hora de reunión.</p>
  </section>;
}

function PanelEventosDeportivos({solicitar}) {
  const inicial={tipo:'amistoso',nombre:'',categoria:'',fecha:'',lugar:''};
  const [evento,setEvento]=useState(inicial);
  const [editando,setEditando]=useState(null);
  const [estado,setEstado]=useState('planificado');
  const [lista,setLista]=useState(null);
  const [filtroTipo,setFiltroTipo]=useState('todos');
  const [filtroEstado,setFiltroEstado]=useState('todos');
  const [filtroCategoria,setFiltroCategoria]=useState('todas');
  const estados={planificado:'Planificado',aplazado:'Aplazado',cancelado:'Cancelado',finalizado:'Finalizado'};
  const visibles=(lista||[]).filter(v=>(filtroTipo==='todos'||v.tipo===filtroTipo)&&(filtroEstado==='todos'||v.estado===filtroEstado)&&(filtroCategoria==='todas'||v.categoria===filtroCategoria)).sort((a,b)=>{const cerrados=v=>['finalizado','cancelado'].includes(v.estado);return Number(cerrados(a))-Number(cerrados(b))||(cerrados(a)?String(b.fecha||'').localeCompare(String(a.fecha||'')):String(a.fecha||'').localeCompare(String(b.fecha||'')));});
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  async function operar(crear){
    if(ocupado)return;
    setOcupado(true);setMensaje('');
    try{
      if(crear){
        if(editando){
          if(!window.confirm('¿Guardar los cambios del evento?'))return;
          await solicitar('actualizar-evento-deportivo',{...evento,id:editando,estado});
        }else await solicitar('crear-evento-deportivo',evento);
        setEvento(inicial);setEditando(null);setEstado('planificado');setMensaje('Evento guardado.');
      }
      const data=await solicitar('listar-eventos-deportivos');
      if(!Array.isArray(data.eventos))throw new Error('Respuesta no válida.');
      setLista(data.eventos);
    }catch(e){setMensaje(m=>m+' '+e.message);}
    finally{setOcupado(false);}
  }
  return <section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12,display:'grid',gap:10}}>
    <h3 style={{color:'#f4d36a'}}>Torneos y amistosos</h3>
    <button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>operar(false)}>Consultar eventos deportivos</button>
    {lista!==null&&<>
      <form style={{display:'grid',gap:8}} onSubmit={e=>{e.preventDefault();operar(true);}}>
        <label>Tipo<select value={evento.tipo} disabled={ocupado||!!editando} onChange={e=>setEvento(p=>({...p,tipo:e.target.value}))}><option value="amistoso">Amistoso</option><option value="torneo">Torneo</option></select></label>
        { [['nombre','Nombre del evento',150],['categoria','Categoría',80],['lugar','Lugar',200]].map(([campo,titulo,max])=><label key={campo}>{titulo}<input required maxLength={max} disabled={ocupado} value={evento[campo]} onChange={e=>setEvento(p=>({...p,[campo]:e.target.value}))}/></label>) }
        <label>Fecha<input required type="date" disabled={ocupado} value={evento.fecha} onChange={e=>setEvento(p=>({...p,fecha:e.target.value}))}/></label>
        {editando&&<label>Estado<select value={estado} disabled={ocupado} onChange={e=>setEstado(e.target.value)}>{estadosEventoDisponibles(lista.find(v=>v.id===editando)?.estado).map(v=><option key={v} value={v}>{estados[v]||v}</option>)}</select></label>}
        <button type="submit" className="btn-rsvp" disabled={ocupado}>{editando?'Guardar cambios':'Crear evento'}</button>
        {editando&&<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>{setEditando(null);setEvento(inicial);setEstado('planificado');}}>Salir de edición</button>}
      </form>
      <p>Eventos registrados: {lista.length} · Mostrados: {visibles.length}</p>
      <div style={{display:'grid',gap:8}}>
        <label>Tipo<select value={filtroTipo} onChange={e=>setFiltroTipo(e.target.value)}><option value="todos">Todos</option><option value="torneo">Torneos</option><option value="amistoso">Amistosos</option></select></label>
        <label>Estado<select value={filtroEstado} onChange={e=>setFiltroEstado(e.target.value)}><option value="todos">Todos</option>{Object.entries(estados).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        <label>Categoría<select value={filtroCategoria} onChange={e=>setFiltroCategoria(e.target.value)}><option value="todas">Todas</option>{[...new Set(lista.map(v=>v.categoria).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select></label>
      </div>
      {!visibles.length&&<p>No hay eventos que coincidan con los filtros.</p>}
      {visibles.map(v=><div key={v.id} style={{borderBottom:'1px solid rgba(202,170,53,.3)',padding:8}}><strong style={{color:'#f4d36a'}}>{v.nombre}</strong><p>{v.tipo==='torneo'?'Torneo':'Amistoso'} · {v.categoria} · {v.fecha}</p><p>{v.lugar} · {estados[v.estado]||v.estado}</p><button type="button" className="btn-rsvp" disabled={ocupado||!estadosEventoDisponibles(v.estado).length} onClick={()=>{setEditando(v.id);setEvento({tipo:v.tipo,nombre:v.nombre,categoria:v.categoria,fecha:v.fecha,lugar:v.lugar});setEstado(v.estado);setMensaje('Editando: '+v.nombre);}}>{estadosEventoDisponibles(v.estado).length?'Editar / cambiar estado':'Evento cerrado'}</button></div>)}
      <p style={{fontSize:12}}>Últimos 100 eventos. Los finalizados y cancelados se conservan sin edición. No forman parte de la clasificación oficial.</p>
    </>}
    {mensaje&&<p role="status">{mensaje}</p>}
  </section>;
}

function PanelConvocatoriasClub({partidos,jugadores,perfiles}) {
  const [perfilId,setPerfilId]=useState('');
  const [vinculo,setVinculo]=useState(null);
  const [vinculoConsultado,setVinculoConsultado]=useState('');
  const [partidoId,setPartidoId]=useState('');
  const [jugadorId,setJugadorId]=useState('');
  const [registros,setRegistros]=useState([]);
  const [ocupado,setOcupado]=useState(false);
  const [mensaje,setMensaje]=useState('');
  const [cargado,setCargado]=useState('');
  const [seleccionMultiple,setSeleccionMultiple]=useState([]);
  const elegibles=jugadores.filter(j=>j.id&&j.nombre&&convocatoriaCompatible(partidos.find(p=>String(p.id)===partidoId),j));
  async function convocarGrupo(){
    if(ocupado||!partidoId||cargado!==partidoId)return;
    const ids=[...new Set(seleccionMultiple)].filter(id=>elegibles.some(j=>String(j.id)===id));
    if(!ids.length||!window.confirm('¿Convocar a '+ids.length+' jugadores?'))return;
    setOcupado(true);setConfirmaciones(null);setMensaje('');setCargado('');
    let completados=0;const fallos=[];
    try{
      for(const id of ids){
        try{await solicitar('guardar-convocado',{jugadorId:id,estado:'convocado'});completados++;}
        catch(e){fallos.push(id);break;}
      }
      setSeleccionMultiple(ids.slice(completados));
      setMensaje(completados+' de '+ids.length+' convocatorias guardadas.'+(fallos.length?' Operación detenida por un error; revisa los pendientes.':''));
      try{const data=await solicitar('listar-convocados');setRegistros(data.registros||[]);setCargado(partidoId);}
      catch(e){setRegistros([]);setMensaje(m=>m+' No se pudo actualizar el listado; consulta de nuevo.');}
    }finally{setOcupado(false);}
  }
  const [confirmaciones,setConfirmaciones]=useState(null);
  async function consultarConfirmaciones(){
    if(ocupado||!partidoId||cargado!==partidoId)return;
    setOcupado(true);setConfirmaciones(null);setMensaje('');
    try{
      const data=await solicitar('confirmaciones-convocados');
      if(!Array.isArray(data.registros))throw new Error('Respuesta no válida.');
      setConfirmaciones(data.registros);
    }catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  async function solicitar(action,extra={}) {
    const usuario=auth.currentUser;
    if(!usuario) throw new Error('Inicia sesión con tu cuenta de gestión.');
    const token=await usuario.getIdToken();
    const r=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,partidoId,...extra})});
    const data=await r.json();
    if(!r.ok) throw new Error(data.error||'No se pudo completar la operación.');
    return data;
  }
  async function revisarVinculo(revocar=false) {
    if(ocupado||!jugadorId)return;
    if(revocar&&(!vinculo||vinculoConsultado!==jugadorId||!window.confirm('¿Revocar este vínculo? Se conservará el historial.')))return;
    setOcupado(true);setConfirmaciones(null);setMensaje('');
    try{
      if(revocar)await solicitar('revocar-vinculo-convocatoria',{jugadorId,perfilId:vinculo.perfilId,confirmacion:true});
      const data=await solicitar('consultar-vinculo-convocatoria',{jugadorId});
      setVinculo(data.vinculo);setVinculoConsultado(jugadorId);
      if(revocar)setMensaje('Vínculo revocado.');
    }catch(e){setMensaje(e.message);setVinculo(null);setVinculoConsultado('');}
    finally{setOcupado(false);}
  }
  async function vincular() {
    if(ocupado||!jugadorId||!perfilId)return;
    const j=jugadores.find(x=>String(x.id)===jugadorId),p=(Array.isArray(perfiles)?perfiles:[]).find(x=>String(x.id)===perfilId);
    if(!j||!p||!window.confirm('Confirma que '+j.nombre+' y '+p.nombre+' corresponden a la misma persona.'))return;
    setOcupado(true);setConfirmaciones(null);setMensaje('');
    try{await solicitar('vincular-ficha-convocatoria',{jugadorId,perfilId,confirmacion:true});setMensaje('Vínculo registrado.');setVinculo({perfilId});setVinculoConsultado(jugadorId);setPerfilId('');}
    catch(e){setMensaje(e.message);}
    finally{setOcupado(false);}
  }
  async function cargar(estado) {
    if(!partidoId||ocupado)return;
    setOcupado(true);setConfirmaciones(null);setMensaje('');setCargado('');
    try {
      if(estado) await solicitar('guardar-convocado',{jugadorId,estado});
      const data=await solicitar('listar-convocados');
      setRegistros(data.registros||[]);setCargado(partidoId);
      if(estado)setMensaje('Convocatoria actualizada.');
    }catch(e){setMensaje(e.message);setRegistros([]);}
    finally{setOcupado(false);}
  }
  return <section className="card" style={{padding:16,display:'grid',gap:12}}>
    <h2 style={{color:'#f4d36a'}}>Convocatorias</h2>
    <PanelEventosDeportivos solicitar={solicitar}/>
    <p>Selecciona un partido y un jugador. La convocatoria no modifica su respuesta de asistencia.</p>
    <select aria-label="Partido" value={partidoId} disabled={ocupado} onChange={e=>{setPartidoId(e.target.value);setConfirmaciones(null);setSeleccionMultiple([]);setRegistros([]);setCargado('');setJugadorId('');setPerfilId('');setVinculo(null);setVinculoConsultado('');setMensaje('');}}>
      <option value="">Seleccionar partido</option>
      {partidos.filter(p=>p.id).map(p=><option key={p.id} value={String(p.id)}>{[p.fecha,p.categoria,p.rival,p.local,p.visitante].filter(Boolean).join(' · ')||p.id}</option>)}
    </select>
    <button type="button" className="btn-rsvp" disabled={!partidoId||ocupado} onClick={()=>cargar()}>Consultar convocatoria</button>
    <select aria-label="Jugador" value={jugadorId} disabled={ocupado} onChange={e=>{setJugadorId(e.target.value);setPerfilId('');setVinculo(null);setVinculoConsultado('');}}>
      <option value="">Seleccionar jugador</option>
      {jugadores.filter(j=>j.id&&j.nombre&&(convocatoriaCompatible(partidos.find(p=>String(p.id)===partidoId),j)||registros.some(r=>r.jugadorId===String(j.id)&&r.estado==='convocado'))).map(j=><option key={j.id} value={String(j.id)}>{j.nombre} · {j.categoria}</option>)}
    </select>
    <button type="button" className="btn-rsvp" disabled={ocupado||!jugadorId||!partidoId||cargado!==partidoId} onClick={()=>cargar('convocado')}>Convocar</button>
    <button type="button" className="btn-rsvp" disabled={ocupado||!jugadorId||!partidoId||cargado!==partidoId} onClick={()=>cargar('desconvocado')}>Desconvocar</button>
    {cargado===partidoId&&partidoId&&<section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12}}>
      <h3>Convocatoria colectiva</h3>
      <p>Selecciona jugadores de la categoría compatible. Cada convocatoria se valida y registra individualmente.</p>
      {elegibles.map(j=><label key={j.id} style={{display:'flex',gap:8,margin:'8px 0'}}>
        <input type="checkbox" disabled={ocupado} checked={seleccionMultiple.includes(String(j.id))} onChange={e=>setSeleccionMultiple(prev=>e.target.checked?[...prev,String(j.id)]:prev.filter(id=>id!==String(j.id)))}/>{j.nombre}
      </label>)}
      <button type="button" className="btn-rsvp" disabled={ocupado||!seleccionMultiple.length} onClick={convocarGrupo}>Convocar seleccionados ({seleccionMultiple.length})</button>
    </section>}
    <h3>Vincular cuenta del jugador</h3>
    <button type="button" className="btn-rsvp" disabled={ocupado||!jugadorId} onClick={()=>revisarVinculo()}>Consultar vínculo activo</button>
    {vinculoConsultado===jugadorId&&jugadorId&&<p>{vinculo?'Cuenta vinculada: '+((Array.isArray(perfiles)?perfiles:[]).find(p=>String(p.id)===vinculo.perfilId)?.nombre||vinculo.perfilId):'Sin vínculo activo'}</p>}
    {vinculo&&vinculoConsultado===jugadorId&&<button type="button" className="btn-rsvp" disabled={ocupado} onClick={()=>revisarVinculo(true)}>Revocar vínculo</button>}
    <p>Directiva debe comprobar la identidad antes de confirmar.</p>
    <select aria-label="Cuenta del jugador" value={perfilId} disabled={ocupado||!jugadorId} onChange={e=>setPerfilId(e.target.value)}><option value="">Seleccionar cuenta</option>{(Array.isArray(perfiles)?perfiles:[]).filter(p=>p.id&&p.rol==='Jugador'&&String(p.nombre||'').trim().toLowerCase()===String(jugadores.find(j=>String(j.id)===jugadorId)?.nombre||'').trim().toLowerCase()).map(p=><option key={p.id} value={String(p.id)}>{p.nombre} · {p.categoria} · {p.correo}</option>)}</select>
    <button type="button" className="btn-rsvp" disabled={ocupado||!jugadorId||!perfilId} onClick={vincular}>Confirmar vínculo</button>
    {mensaje&&<p role="status">{mensaje}</p>}
    {cargado===partidoId&&partidoId&&(()=>{
      const partido=partidos.find(p=>String(p.id)===partidoId);
      const registrados=new Map(registros.map(r=>[String(r.jugadorId),r.estado]));
      const pendientes=jugadores.filter(j=>j.id&&j.nombre&&convocatoriaCompatible(partido,j)&&!registrados.has(String(j.id)));
      const grupos=[
        {titulo:'Convocados',items:registros.filter(r=>r.estado==='convocado').map(r=>({id:r.jugadorId,nombre:jugadores.find(j=>String(j.id)===String(r.jugadorId))?.nombre||r.jugadorId}))},
        {titulo:'Desconvocados',items:registros.filter(r=>r.estado==='desconvocado').map(r=>({id:r.jugadorId,nombre:jugadores.find(j=>String(j.id)===String(r.jugadorId))?.nombre||r.jugadorId}))},
        {titulo:'Pendientes de decisión',items:pendientes}
      ];
      return <div style={{display:'grid',gap:10}}>
        <h3>Seguimiento de la convocatoria</h3>
        <PanelDesplazamientoPartido partido={partido}/>
        <FormularioPlanDesplazamiento key={partidoId} solicitar={solicitar}/>
        <PanelVehiculosPartido key={'transporte:'+partidoId} solicitar={solicitar} convocados={grupos[0].items}/>
        <section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12}}>
          <h4 style={{color:'#f4d36a'}}>Confirmaciones individuales de convocados</h4>
          <button type="button" className="btn-rsvp" disabled={ocupado} onClick={consultarConfirmaciones}>Consultar / actualizar confirmaciones</button>
          {confirmaciones!==null&&<div>{[['si','Asisto'],['no','No asisto'],['pendiente','Pendientes de responder'],['sin_vinculo','Sin cuenta vinculada']].map(([estado,titulo])=>{
            const lista=confirmaciones.filter(r=>r.estado===estado);
            return <section key={estado}><h4 style={{color:'#f4d36a'}}>{titulo} ({lista.length})</h4>{lista.map(r=><p key={r.jugadorId}>{jugadores.find(j=>String(j.id)===String(r.jugadorId))?.nombre||r.jugadorId}</p>)}</section>;
          })}<p style={{fontSize:12}}>Resultados de la última consulta. No equivalen a asistencia real.</p></div>}
        </section>
        <section style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12}}>
          <h4 style={{color:'#f4d36a'}}>Disponibilidad comunicada del partido</h4>
          {(()=>{
            const respuestas=Object.values(partido?.asistencia||{}).filter(v=>v&&typeof v==='object');
            const si=respuestas.filter(v=>v.estado==='si').length;
            const no=respuestas.filter(v=>v.estado==='no').length;
            return <><p>Asisto: {si} · No asisto: {no}</p><p style={{fontSize:12}}>Total de respuestas registradas: {si+no}. Incluye todas las cuentas que respondieron, no exclusivamente jugadores convocados. No permite determinar quién falta por responder.</p></>;
          })()}
        </section>
        <p>Estos estados no representan asistencia ni confirmación de disponibilidad.</p>
        {grupos.map(g=><section key={g.titulo} style={{border:'1px solid rgba(202,170,53,.4)',borderRadius:10,padding:12}}>
          <h4 style={{color:'#f4d36a',margin:'0 0 8px'}}>{g.titulo} ({g.items.length})</h4>
          {g.items.length?g.items.map(j=><p key={j.id} style={{margin:'4px 0'}}>{j.nombre}</p>):<p>Sin jugadores en este estado.</p>}
        </section>)}
      </div>;
    })()}
  </section>;
}

// Totales observados en actas oficiales, no una estimación de la trayectoria completa.
function estadisticasCarnetActas(partidos,plantilla,jugadorId,temporada){
  const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).sort().join(' ');
  const jugadores=Array.isArray(plantilla)?plantilla:[];
  const jugador=jugadores.find(j=>String(j?.id||'')===String(jugadorId||''));
  const nombre=normal(jugador?.nombre);
  if(!jugadorId||!jugador||!nombre||jugadores.filter(j=>normal(j?.nombre)===nombre).length!==1||!/^20\d{2}\/\d{2}$/.test(String(temporada||'')))return null;
  const inicio=Number(temporada.slice(0,4)),hoy=hoyPremios();
  const vistos=new Map(),conflictos=new Set();
  for(const p of (Array.isArray(partidos)?partidos:[])){
    if(!p||!convocatoriaCompatible(p,jugador)||!['jugado','jugados'].includes(p.estado)||p.fuenteActa!=='Acta oficial FFCV'||p.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad/i.test(String(p.estadoFederativoOriginal||'')))continue;
    const fecha=fechaPremiosISO(p.fecha||p.fechaPartido||p.fechaISO),id=String(p.codActa||'');
    if(!fecha||fecha>hoy||fecha<inicio+'-07-01'||fecha>(inicio+1)+'-06-30'||!/^\d{1,20}$/.test(id))continue;
    const lado=String(p.condicion||'').toLowerCase();
    if(!['local','visitante'].includes(lado))continue;
    const acta=lado==='local'?p.actaLocal:p.actaVisitante;
    const titulares=(Array.isArray(acta?.titulares)?acta.titulares:[]).filter(x=>normal(x?.nombre)===nombre);
    const suplentes=(Array.isArray(acta?.suplentes)?acta.suplentes:[]).filter(x=>normal(x?.nombre)===nombre);
    if(titulares.length+suplentes.length!==1)continue;
    const ficha=titulares[0]||suplentes[0];
    const participo=ficha.participacion==='confirmada'||(titulares.length===1&&ficha.participacion!=='no_disputada');
    const goles=minutosDelJugador(p, lado, n=>normal(n)===nombre)?.length ?? null;
    const fila={participo,goles,fecha,rival:String(p.rival||'')};
    if(vistos.has(id)&&JSON.stringify(vistos.get(id))!==JSON.stringify(fila))conflictos.add(id);
    else vistos.set(id,fila);
  }
  const filas=[...vistos].filter(([id])=>!conflictos.has(id)).map(([,v])=>v);
  const validas=[...vistos].filter(([id])=>!conflictos.has(id)&&vistos.get(id).goles!==null);
  const maximo=validas.length?Math.max(...validas.map(([,v])=>v.goles)):null;
  return {actas:filas.length,partidos:filas.filter(f=>f.participo).length,goles:filas.some(f=>f.goles!==null)?filas.reduce((n,f)=>n+(f.goles??0),0):null,maximoGoles:maximo,hatTricks:validas.filter(([,v])=>v.goles>=3).length,evidencias:validas.filter(([,v])=>v.goles===maximo).map(([id,v])=>({id,...v}))};
}
function VitrinaPersonalAltamira({uid,partidos,respaldo,detalles,perfilCarnet,temporada,plantillaCarnet}) {
  const [estado,setEstado]=React.useState({cargando:true,registros:[]});
  React.useEffect(()=>{
    let activo=true;
    const cancelar=onAuthStateChanged(auth,async usuario=>{
      if(!usuario||usuario.uid!==uid)return;
      try{
        const token=await usuario.getIdToken();
        const respuesta=await fetch('/api/historial-jugadores?tipo=mis-medallas',{headers:{Authorization:'Bearer '+token},cache:'no-store'});
        const datos=await respuesta.json();
        if(!respuesta.ok||!datos.ok)throw Error(datos.error||'No se pudieron cargar los trofeos.');
        if(activo)setEstado({cargando:false,vinculado:datos.vinculado,jugadorId:datos.vinculado?datos.jugadorId:null,registros:Array.isArray(datos.registros)?datos.registros:[]});
      }catch(e){if(activo)setEstado({cargando:false,error:e.message,registros:[]});}
    });
    return()=>{activo=false;cancelar();};
  },[uid]);
  const perfil=perfilCarnet;
  const registrosTemporada=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===temporada);
  const estadisticas=React.useMemo(()=>estado.vinculado?estadisticasCarnetActas(partidos,plantillaCarnet,estado.jugadorId,temporada):null,[estado.vinculado,estado.jugadorId,partidos,plantillaCarnet,temporada]);
  const temporadasCarrera=Array.from(new Set([temporada,...estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&/^\d{4}\/\d{2}$/.test(String(p.temporada))).map(p=>p.temporada)])).filter(Boolean).sort().reverse();
  return <>{perfil&&(
                  <section className="card" aria-label="Carnet digital de jugador" style={{background:'linear-gradient(145deg,#102b4e,#07172c)',border:'2px solid #CAAA35',borderRadius:16,padding:18,color:'#fff',margin:'12px 0',overflowWrap:'anywhere'}}>
                    <div style={{color:'#f4d36a',fontWeight:800,textAlign:'center'}}>C.D. RAFAEL ALTAMIRA PICANYA</div>
                    <h3 style={{color:'#f4d36a',textAlign:'center',margin:'10px 0'}}>Carnet digital de jugador</h3>
                    <div style={{position:'relative',isolation:'isolate',maxWidth:360,margin:'12px auto',padding:'18px 12px',border:'2px solid #caaa35',borderRadius:18,background:'radial-gradient(ellipse at 50% 28%,#345d87,#102b4e 56%,#08172c)',textAlign:'center',color:'#fff',overflow:'hidden'}}>
                      <div aria-hidden="true" style={{position:'absolute',inset:7,border:'1px solid rgba(244,211,106,.35)',borderRadius:12,pointerEvents:'none',zIndex:-1}}/>
                      <small style={{letterSpacing:2,color:'#f4d36a',fontWeight:800}}>ALTAMIRA · PLAYER CARD</small>
                      <div style={{display:'flex',justifyContent:'center',alignItems:'center',margin:'14px 0 8px'}}>
                        <svg viewBox="0 0 140 140" width="118" height="118" aria-hidden="true">
                          <path d="M47 13L16 32L4 57L29 69L38 53V126H102V53L111 69L136 57L124 32L93 13Q70 32 47 13Z" fill="#204b78" stroke="#f4d36a" strokeWidth="3" strokeLinejoin="round"/>
                          <path d="M47 13Q70 49 93 13M38 119H102" stroke="#d4af37" strokeWidth="3" fill="none"/>
                          <path d="M51 47V111M89 47V111" stroke="#37608b" strokeWidth="5"/>
                          <text x="70" y="93" fontSize="39" fontWeight="800" textAnchor="middle" fill="#f4d36a">{/^\d{1,2}$/.test(String(perfil.dorsal??''))?String(perfil.dorsal):'—'}</text>
                        </svg>
                      </div>
                      <strong style={{display:'block',fontSize:'clamp(16px,5vw,23px)',color:'#f4d36a',overflowWrap:'anywhere'}}>{perfil.nombre || 'Nombre pendiente'}</strong>
                      <div style={{margin:'8px auto',padding:'7px 10px',border:'1px solid #8199b7',borderRadius:8,background:'#193c65',color:'#fff'}}>{perfil.categoria || 'Categoría pendiente'}</div>
                      <span style={{color:'#fff',fontSize:13}}>Dorsal: {perfil.dorsal ?? 'Sin asignar'}</span>
                      {estado.cargando?<small>Cargando hitos acreditados…</small>:estado.error||!estado.vinculado?<small>Estadísticas de premios no disponibles</small>:<div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:6,marginTop:12}}>
                        {[['Reconocimientos',registrosTemporada.length],['Tipos de medallas',new Set(registrosTemporada.map(p=>p.medallaId)).size],['Partidos acreditados',estadisticas?.actas?estadisticas.partidos:'—'],['Goles acreditados',estadisticas?.goles??'—']].map(([titulo,n])=><div key={titulo} style={{padding:8,border:'1px solid #8199b7',borderRadius:8,background:'#193c65'}}><strong style={{display:'block',fontSize:22,color:'#f4d36a'}}>{n}</strong><small>{titulo}</small></div>)}
                        <small style={{gridColumn:'1/-1'}}>Temporada {temporada} · premios activos y actas oficiales identificadas ({estadisticas?.actas??'—'}). Los totales son parciales si faltan actas o datos; — significa sin evidencia suficiente.</small>
                      </div>}
                      <div style={{borderTop:'1px solid #caaa35',paddingTop:10,marginTop:12,color:'#f4d36a',fontSize:11,fontWeight:800}}>UN ESCUDO · UNA FAMILIA · UNA PASIÓN</div>
                    </div>
                    <p style={{fontSize:12,textAlign:'center',marginTop:14,color:'#dbe7f5'}}>Identificación interna del club · No sustituye la licencia federativa ni acredita su vigencia.</p>
                  </section>
  )}
  {estado.vinculado&&<section className="card" aria-label="Mi carrera deportiva">
    <h3 className="info-card-title"><Trophy size={20}/> Mi carrera deportiva</h3>
    <p className="info-card-sub">Tu trayectoria acreditada en el Altamira, por temporadas.</p>
    {temporadasCarrera.map(t=>{
      const premios=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===t);
      return <div key={t} style={{padding:12,marginTop:8,border:'1px solid #caaa35',borderRadius:10}}>
        <strong style={{color:'#f4d36a'}}>Temporada {t}</strong>
        <p>Reconocimientos registrados: {premios.length}</p>
        {t===temporada&&<><p>Categoría actual: {perfil?.categoria||'Sin asignar'}</p><p>Partidos acreditados: {estadisticas?.actas?estadisticas.partidos:'Sin datos suficientes'}</p><p>Goles acreditados: {estadisticas?.goles??'Sin datos suficientes'}</p></>}
      </div>;
    })}
    <div style={{padding:12,margin:'12px 0',border:'1px solid #caaa35',borderRadius:10}}>
      <strong style={{color:'#f4d36a'}}>Mi balance de temporada · {temporada}</strong>
      <p>{registrosTemporada.length} reconocimientos acreditados · {new Set(registrosTemporada.map(p=>p.medallaId)).size} tipos de mérito</p>
      <p>{estadisticas?.actas ? estadisticas.actas+' actas identificadas' : 'Actas todavía no acreditadas'}</p>
      <small>Tu progreso es personal. Los datos pendientes no cuentan como falta de esfuerzo.</small>
    </div>
    <h4 style={{color:'#f4d36a'}}>Evolución de reconocimientos</h4>
    {temporadasCarrera.map(t=>{
      const n=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===t).length;
      const max=Math.max(1,...temporadasCarrera.map(x=>estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===x).length));
      return <div key={t} style={{margin:'8px 0'}}><span>{t} · {n} reconocimientos</span><div style={{height:9,background:'#345d87',borderRadius:8,overflow:'hidden'}}><div style={{height:'100%',width:(100*n/max)+'%',background:'#caaa35'}}/></div></div>;
    })}
    <div style={{padding:12,margin:'12px 0',border:'1px solid #547092',borderRadius:10,background:'#17375c'}}>
      <strong style={{color:'#f4d36a'}}>Mis hitos de evolución</strong>
      {temporadasCarrera.map(t=>{
        const piezas=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===t);
        const tipos=new Set(piezas.map(p=>p.medallaId)).size;
        return <div key={t} style={{padding:'8px 0',borderBottom:'1px solid #547092'}}><strong>{t}</strong><p style={{margin:'4px 0'}}>{piezas.length?tipos+' tipos de mérito acreditados':'Sin reconocimientos registrados todavía'}</p></div>;
      })}
      <small>Valora también el aprendizaje, el compañerismo y la constancia. Una temporada sin registros no significa un retroceso.</small>
    </div>
    <small>Comparación de reconocimientos registrados, no una valoración del rendimiento deportivo.</small>
    <small>Historial parcial basado en reconocimientos y actas disponibles. No acredita temporadas sin registros ni sustituye el historial federativo.</small>
  </section>}
  <section className="card form-box" style={{background:'linear-gradient(145deg,#173653,#08172e)',border:'1px solid #caaa35',color:'#fff'}}>
    <h3 style={{color:'#f4d36a',display:'flex',alignItems:'center',gap:8}}><Trophy size={22}/> Mi vitrina de trofeos</h3>
    {estado.vinculado&&<details style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0'}}>
      <summary style={{color:'#f4d36a',fontWeight:800}}>Mi álbum digital de reconocimientos</summary>
      <p>Temporada {temporada} · Colección personal de medallas acreditadas.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
        {Array.from(new Set(registrosTemporada.map(p=>p.medallaId))).map(id=>{
          const piezas=registrosTemporada.filter(p=>p.medallaId===id);
          const nombre=piezas[0]?.medallaNombre||piezas[0]?.nombreMedalla||String(id);
          return <article key={id} style={{padding:10,border:'1px solid #caaa35',borderRadius:12,background:'#193c65',textAlign:'center',overflowWrap:'anywhere'}}><Trophy size={30} color="#f4d36a"/><strong style={{display:'block',color:'#f4d36a'}}>{nombre}</strong><small>{piezas.length} reconocimientos</small></article>;
        })}
      </div>
      {!registrosTemporada.length&&<p>Tu colección está esperando sus primeros reconocimientos acreditados.</p>}
    </details>}
    {estado.vinculado&&<details style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0'}}><summary style={{color:'#f4d36a',fontWeight:800}}>Mi vitrina por temporadas</summary>{temporadasCarrera.map(t=>{const piezas=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===t);return <div key={t} style={{padding:8,borderBottom:'1px solid #547092'}}><strong>{t}</strong><p>{piezas.length} reconocimientos · {new Set(piezas.map(p=>p.medallaId)).size} tipos de medalla</p></div>})}<small>Solo reconocimientos acreditados disponibles.</small></details>}
    {estado.vinculado&&estadisticas?.actas>0&&<details style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0'}}><summary style={{color:'#f4d36a',fontWeight:800}}>📊 Mis récords acreditados · {temporada}</summary><p>Actas disponibles: {estadisticas.actas}</p><p>Encuentros con evidencia de goles: {new Set(estadisticas.evidencias.filter(f=>Number(f.goles)>0).map(f=>f.id)).size}</p><p>Máximo de goles en un encuentro: {estadisticas.maximoGoles??'Sin datos suficientes'}</p><p>Partidos con tres o más goles: {estadisticas.maximoGoles===null?'Sin datos suficientes':estadisticas.hatTricks}</p><p>Trofeo legendario de tres hat-tricks: {estadisticas.hatTricks>=3?'Hito observado':'No acreditado en las actas disponibles'}</p>{estadisticas.evidencias.map(f=><p key={f.id}>{f.fecha} · {f.rival} · {f.goles} goles · Acta {f.id}</p>)}<small>Datos observados en actas identificadas, no récord histórico absoluto. Sin concesión automática.</small></details>}
    {estado.vinculado&&<details style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0'}}><summary style={{color:'#f4d36a',fontWeight:800}}>🏆 Leyendas Altamira · Mi trayectoria</summary>{temporadasCarrera.filter(t=>estado.registros.some(p=>p&&!p.archivado&&p.medallaId&&p.temporada===t)).map(t=>{const piezas=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&p.temporada===t);return <article key={t} style={{padding:10,margin:'8px 0',border:'1px solid #547092',borderRadius:10,background:'#17375c'}}><strong style={{color:'#f4d36a'}}>{t}</strong><p>{piezas.length} reconocimientos acreditados</p><p>{new Set(piezas.map(p=>p.medallaId)).size} tipos de mérito</p></article>})}{!estado.registros.some(p=>p&&!p.archivado&&p.medallaId)&&<p>Aún no hay méritos acreditados en tu trayectoria.</p>}<div style={{padding:12,border:'1px solid #caaa35',borderRadius:10,margin:'10px 0',background:'#091d37'}}>
      <strong style={{color:'#f4d36a'}}>Mi legado Altamira</strong>
      {Array.from(new Set(estado.registros.filter(p=>p&&!p.archivado&&p.medallaId&&/^\d{4}\/\d{2}$/.test(String(p.temporada))).map(p=>p.medallaId))).map(id=>{
        const piezas=estado.registros.filter(p=>p&&!p.archivado&&p.medallaId===id&&/^\d{4}\/\d{2}$/.test(String(p.temporada)));
        return <div key={id} style={{padding:'8px 0',borderBottom:'1px solid #547092'}}><strong style={{color:'#f4d36a'}}>{piezas[0]?.medallaNombre||piezas[0]?.nombreMedalla||String(id)}</strong><p style={{margin:'4px 0'}}>{piezas.length} reconocimientos · {new Set(piezas.map(p=>p.temporada)).size} temporadas</p></div>;
      })}
      <small>Cada mérito activo forma parte de tu historia. Los reconocimientos archivados no se incluyen.</small>
    </div><small>Archivo personal de méritos, sin nombramientos automáticos ni clasificación pública.</small></details>}
    {estado.vinculado&&<section aria-label="ADN de campeones" style={{padding:12,border:'1px solid #caaa35',borderRadius:14,margin:'12px 0',background:'#091d37'}}>
      <h3 style={{color:'#f4d36a',textAlign:'center'}}>ALTAMIRA · ADN DE CAMPEONES</h3>
      <p style={{textAlign:'center',color:'#fff'}}>Cada esfuerzo cuenta. Cada compañero importa.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
        {[
          ['🔥','Racha de compromiso','Constancia en los objetivos acordados. Consulta tus retos.'],
          ['🏆','Leyendas Altamira','Consulta tus récords acreditados y trofeos.'],
          ['🎯','Reto semanal','Acuerda un objetivo alcanzable con tu entrenador.'],
          ['🤝','Espíritu de equipo','Reconoce a tus compañeros en Mi vida deportiva.'],
          ['🛡️','Orgullo Altamira','Consulta tu trayectoria y tus reconocimientos.'],
          ['⭐','Jugador revelación','Celebra la mejora personal, no solo los goles.']
        ].map(([icono,titulo,descripcion])=><article key={titulo} style={{padding:10,border:'1px solid #547092',borderRadius:10,background:'#17375c',textAlign:'center',minWidth:0}}>
          <span aria-hidden="true" style={{fontSize:24}}>{icono}</span><strong style={{display:'block',color:'#f4d36a',margin:'5px 0'}}>{titulo}</strong><small style={{color:'#fff'}}>{descripcion}</small>
        </article>)}
      </div>
      <p style={{fontSize:12,color:'#dbeafe'}}>Participación voluntaria. Los reconocimientos requieren acreditación; no se asignan premios ni rachas automáticamente.</p>
    </section>}
    {estado.vinculado&&<article style={{padding:14,border:'1px solid #caaa35',borderRadius:13,margin:'12px 0',background:'linear-gradient(145deg,#193c65,#091b36)'}}>
      <h3 style={{color:'#f4d36a',textAlign:'center'}}>⭐ Jugador revelación</h3>
      <p>Tu evolución importa: aprendizaje, constancia, superación y aportación al equipo.</p>
      {registrosTemporada.some(p=>p.medallaId==='revelacion-temporada')?<p style={{color:'#f4d36a',fontWeight:800}}>🏆 Revelación de la temporada · Reconocimiento acreditado</p>:<p>La distinción se decide al cierre de temporada por el cuerpo técnico, con motivo escrito.</p>}
      <strong style={{color:'#f4d36a'}}>Mis méritos relacionados · {temporada}</strong>
      {['superacion','progreso-temporada','jugador-regular','mejor-companero'].map((id,i)=><div key={id} style={{padding:'6px 0',borderBottom:'1px solid #547092'}}>{['Superación','Progreso deportivo','Regularidad','Compañerismo'][i]} · {registrosTemporada.filter(p=>p.medallaId===id).length} reconocimientos</div>)}
      <small>Estos méritos no constituyen una puntuación ni garantizan la distinción. No se generan premios automáticos.</small>
    </article>}
    {estado.vinculado&&<React.Suspense fallback={<p>Cargando vida deportiva…</p>}><VidaAltamira key={uid+'-'+temporada} temporadaActual={temporada} plantilla={plantillaCarnet} categoriaPropia={plantillaCarnet?.find(j=>String(j.id)===String(estado.jugadorId))?.categoria||''} jugadorIdPropio={estado.jugadorId}/></React.Suspense>}
    {estado.vinculado&&<React.Suspense fallback={<p>Cargando archivo de récords…</p>}><RecordsAltamira key={uid+'-'+temporada} temporadaActual={temporada} soloPropio/></React.Suspense>}
    {estado.vinculado&&<React.Suspense fallback={<p>Cargando retos…</p>}><RetosTecnicos key={uid+'-'+temporada} temporada={temporada} soloPropio/></React.Suspense>}
    {estado.cargando?<p>Cargando reconocimientos…</p>:estado.error?<p>{estado.error}</p>:!estado.vinculado?<p>Solicita a Directiva la vinculación de tu ficha deportiva.</p>:<React.Suspense fallback={<p>Cargando trofeos…</p>}><PremiosPanelComplementario soloVitrina registros={estado.registros} partidosPremios={partidos} obtenerActaPremio={respaldo} detallesGolesPremios={detalles} mostrarAvisoClub={mensaje=>window.alert(mensaje)}/></React.Suspense>}
  </section></>;
}
