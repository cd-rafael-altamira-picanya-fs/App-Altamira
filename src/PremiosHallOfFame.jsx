import React from 'react';

// Portada de identidad del club. No concede medallas, no lee Firebase,
// no cambia los permisos y no altera los componentes de diploma.
const accesos = [
 ['🔥','Operación Gloria','premios-colectivos'],
 ['🎯','Misiones Altamira','premios-misiones'],
 ['💙','Orgullo Altamira','premios-familia'],
 ['🏅','Reconocimientos','premios-reconocimientos'],
 ['🏆','Gala anual','premios-gala'],
 ['📜','Fichas y diplomas','premios-fichas'],
 ['🏆','Palmarés del club','premios-palmares'],
 ['👑','Salón de la Fama','premios-salon'],
 ['⭐','Distinciones','premios-distinciones'],
 ['🎯','Cómo conseguir medallas','premios-guia']
];
const misionesSemanales=[
 ['🤝','Nadie juega solo','Anima a un compañero y ayúdale a mejorar en cada entrenamiento.'],
 ['🎯','Un paso más','Elige con tu entrenador una habilidad que quieras mejorar y practícala a tu ritmo.'],
 ['🛡️','Juego limpio','Respeta cada decisión arbitral y saluda a los rivales antes y después del partido.'],
 ['🔥','Ambición con cabeza','Prepara el próximo encuentro con ilusión, descanso y esfuerzo adaptado a tu salud.'],
 ['💙','Todos contamos','Celebra las buenas acciones de tus compañeros, también desde el banquillo.'],
 ['🦁','Volvemos más fuertes','Identifica algo aprendido del último partido y ponlo en práctica sin culpar a nadie.']
];
const desafiosMensuales=[
 ['🏆','Una familia, un objetivo','Acordad una meta deportiva común con vuestro entrenador y celebrad juntos cada avance.'],
 ['🧠','Equipo que aprende','Compartid al final del mes una mejora táctica y una mejora de convivencia.'],
 ['🛡️','Embajadores del respeto','Haced del juego limpio y del apoyo entre compañeros vuestra seña de identidad.'],
 ['⚽','Construimos la victoria','Trabajad una jugada colectiva adaptada a vuestra categoría y valorad cómo ha mejorado el equipo.'],
 ['💪','Superación compartida','Cada jugador puede elegir una meta personal realista y compartir lo aprendido si quiere.'],
 ['💙','Orgullo Altamira','Reconoced los gestos de compañerismo que ayudan al equipo, sin votaciones ni comparaciones.']
];
function periodoMisiones(fecha){
 const dia=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(fecha);
 const d=new Date(dia+'T12:00:00Z');
 const lunes=new Date(d);lunes.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 const domingo=new Date(lunes);domingo.setUTCDate(lunes.getUTCDate()+6);
 const semana=Math.floor((lunes.getTime()-Date.UTC(2026,0,5,12))/604800000);
 const mes=d.getUTCFullYear()*12+d.getUTCMonth();
 const elegir=(lista,n)=>lista[((n%lista.length)+lista.length)%lista.length];
 const formato=new Intl.DateTimeFormat('es-ES',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
 return {semanal:elegir(misionesSemanales,semana),mensual:elegir(desafiosMensuales,mes),semana:formato.format(lunes)+' – '+formato.format(domingo),mes:new Intl.DateTimeFormat('es-ES',{timeZone:'UTC',month:'long',year:'numeric'}).format(d)};
}
function MisionesAltamira(){
 const [ahora,setAhora]=React.useState(()=>new Date());
 React.useEffect(()=>{
  const actualizar=()=>setAhora(new Date());
  const timer=setInterval(actualizar,60000);
  document.addEventListener('visibilitychange',actualizar);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',actualizar);};
 },[]);
 const periodo=periodoMisiones(ahora);
 return <section id="premios-misiones" tabIndex={-1} data-hall-destino style={{textAlign:'left',border:'1px solid #caaa35',borderRadius:12,padding:12,margin:'12px 0',background:'#102b4e'}}>
  <h3 style={{textAlign:'center',margin:'0 0 8px'}}>🎯 MISIONES ALTAMIRA</h3>
  {[[periodo.semanal,'Misión de la semana',periodo.semana],[periodo.mensual,'Desafío del mes',periodo.mes]].map(([reto,titulo,fecha])=><article key={titulo} style={{padding:12,border:'1px solid #8199b7',borderRadius:10,margin:'8px 0',background:'#193c65'}}>
    <small>{titulo} · {fecha}</small>
    <h3 style={{fontSize:17,margin:'8px 0'}}>{reto[0]} {reto[1]}</h3>
    <p style={{fontSize:13,lineHeight:1.5,margin:0}}>{reto[2]}</p>
  </article>)}
  <p style={{fontSize:11,lineHeight:1.5,margin:'8px 0 0'}}>Retos voluntarios que cambian automáticamente cada lunes y cada mes (hora de España peninsular). Son propuestas para entrenar y convivir: no registran cumplimiento ni conceden medallas. El entrenador puede adaptarlas a la edad, salud y disponibilidad.</p>
 </section>;
}
const reconocimientosFamilia=[
 ['🤝','Mejor compañero/a','Ayudar, incluir y animar a los compañeros, especialmente cuando alguien tiene dificultades.'],
 ['🧭','Liderazgo positivo','Dar ejemplo con respeto, escuchar y ayudar al grupo sin imponer ni culpar.'],
 ['💙','Espíritu de equipo','Celebrar los esfuerzos de todos y colaborar dentro y fuera de la pista.'],
 ['🫶','Juego limpio','Respetar a rivales, árbitros y compañeros, también cuando el resultado es adverso.'],
 ['💛','Espíritu Altamira','Demostrar unión, constancia y orgullo por el escudo mediante acciones concretas.'],
 ['🏅','Ejemplo deportivo','Mostrar deportividad y apoyar a otros sin buscar protagonismo.']
];
const orgulloCamiseta=[
 ['💙','Sangre azul','Espíritu Altamira','Compartir los valores del club con orgullo, sin exigir permanencia ni exclusividad.'],
 ['🤝','Hermandad','Espíritu de equipo','Ayudar e incluir a todos los compañeros.'],
 ['🦁','Corazón indomable','Nunca se rinde','Aprender de las dificultades, respetando la salud y el descanso.'],
 ['🌟','Ejemplo','Ejemplo deportivo','Dar ejemplo de deportividad dentro y fuera de la pista.'],
 ['🛡️','Defensor del escudo','Respeto y deportividad','Representar al club con respeto hacia compañeros, árbitros y rivales.'],
 ['👑','Altamira para siempre','Embajador/a Altamira','Compartir el legado y los valores del club; no implica obligación de continuar en él.']
];
function AgradecimientoCompanero(){
 const propuestas=[
  ['🤝','Gracias por ayudarme','Gracias por ayudarme a mejorar. Tu apoyo hace más fuerte al equipo.'],
  ['💙','Gracias por animar','Gracias por animarnos incluso en los momentos difíciles.'],
  ['🛡️','Gracias por tu ejemplo','Gracias por demostrar respeto y deportividad en la pista.'],
  ['⭐','Gracias por incluir','Gracias por hacer que todos nos sintamos parte del equipo.']
 ];
 const [elegido,setElegido]=React.useState('');
 const propuesta=propuestas.find(([,titulo])=>titulo===elegido);
 return <details>
  <summary>🤝 De compañero a compañero</summary>
  <p style={{fontSize:13}}>Elige un agradecimiento para compartir en persona o con ayuda del entrenador.</p>
  <div role="group" aria-label="Elegir agradecimiento" style={{display:'grid',gap:6}}>{propuestas.map(([icono,titulo])=><button key={titulo} type="button" aria-pressed={elegido===titulo} onClick={()=>setElegido(titulo)} style={{minHeight:44,padding:8,border:(elegido===titulo?'2':'1')+'px solid #caaa35',borderRadius:8,background:elegido===titulo?'#385b83':'#193c65',color:'#f4d36a'}}>{icono} {titulo}</button>)}</div>
  {propuesta&&<p role="status" style={{padding:10,border:'1px solid #8199b7',borderRadius:8,fontSize:13}}>{propuesta[2]}</p>}
  <p style={{fontSize:11}}>Preparación voluntaria, sin destinatarios identificados, envío, votación ni almacenamiento. Si se desea un reconocimiento oficial, debe valorarlo el entrenador mediante el sistema existente.</p>
 </details>;
}
function PadrinosDeportivos(){
 const actividades=[
  ['🤝','Bienvenida al equipo','En grupo, presentar las normas y ayudar a quienes se incorporan.'],
  ['⚽','Aprender juntos','Compartir una habilidad durante una actividad dirigida por el entrenador.'],
  ['🛡️','Ejemplo positivo','Practicar el juego limpio y animar a todos los compañeros.']
 ];
 return <details>
  <summary>🤝 Padrinos deportivos · crecer juntos</summary>
  <p style={{fontSize:13}}>Propuesta de mentoría voluntaria y grupal, organizada y supervisada por el cuerpo técnico. El entrenador y, cuando corresponda, las familias deben aprobar la participación.</p>
  {actividades.map(([icono,nombre,detalle])=><div key={nombre} className="hall-value"><span aria-hidden="true" style={{fontSize:26,textAlign:'center'}}>{icono}</span><div><strong>{nombre}</strong><p style={{fontSize:13,margin:'4px 0'}}>{detalle}</p></div></div>)}
  <p style={{fontSize:11}}>Sin asignaciones individuales, contacto privado, mensajería, publicación de nombres ni encuentros a solas. Falta un procedimiento autorizado de participación y supervisión. Cualquier jugador puede rechazar o abandonar la actividad.</p>
 </details>;
}
function JuramentoAltamira(){
 const [lectura,setLectura]=React.useState(false);
 return <details>
  <summary>💙 Juramento Altamira · manifiesto voluntario</summary>
  <p style={{fontSize:13}}>Una invitación a vivir el deporte con orgullo, sin obligación de aceptar ni registrar nada.</p>
  <button type="button" aria-expanded={lectura} onClick={()=>setLectura(v=>!v)} style={{width:'100%',minHeight:44,padding:8,border:'1px solid #caaa35',borderRadius:8,background:'#193c65',color:'#f4d36a',fontWeight:800}}>{lectura?'Volver a la lectura normal':'Leer juntos en el vestuario'}</button>
  <div style={{padding:lectura?12:0,textAlign:lectura?'center':'left',background:lectura?'#193c65':'transparent',borderRadius:10,margin:'8px 0'}}>
   {manifiesto.map(texto=><p key={texto} style={{fontSize:lectura?18:13,lineHeight:1.6}}>✦ {texto}</p>)}
   <strong style={{fontSize:lectura?20:14}}>Por mi equipo. Por mi escudo. Por mi familia Altamira.</strong>
  </div>
  <small>Modo de lectura local. No registra adhesiones ni modifica ningún permiso.</small>
 </details>;
}
function ReconocimientosFamilia(){
 return <section id="premios-familia" tabIndex={-1} data-hall-destino style={{textAlign:'left',border:'1px solid #caaa35',borderRadius:12,padding:12,margin:'12px 0',background:'#102b4e'}}>
  <h3 style={{textAlign:'center',margin:'0 0 8px'}}>💙 ORGULLO DE SER ALTAMIRA</h3>
  <p style={{fontSize:13}}>Los goles nos acercan a la victoria. Los valores nos convierten en una familia.</p>
  {reconocimientosFamilia.map(([icono,nombre,criterio])=><div className="hall-value" key={nombre}><span aria-hidden="true" style={{fontSize:26,textAlign:'center'}}>{icono}</span><div><strong>{nombre}</strong><p style={{fontSize:13,margin:'4px 0'}}>{criterio}</p></div></div>)}
  <AgradecimientoCompanero/>
  <PadrinosDeportivos/>
  <details>
   <summary>👕 ORGULLO DE VESTIR NUESTRA CAMISETA</summary>
   <p style={{fontSize:13}}>Seis distinciones especiales de identidad del club, independientes de los reconocimientos anteriores.</p>
   {orgulloCamiseta.map(([icono,nombre,medalla,criterio])=><div className="hall-value" key={nombre}><span aria-hidden="true" style={{fontSize:26,textAlign:'center'}}>{icono}</span><div><strong>{nombre}</strong><p style={{fontSize:13,margin:'4px 0'}}>{criterio}</p><small>Valor relacionado: {medalla}</small></div></div>)}
   <p style={{fontSize:11}}>Distinciones del catálogo de Directiva. Para concederlas se requiere motivación de al menos 30 caracteres y valoración autorizada de acciones concretas. No se asignan automáticamente.</p>
  </details>
  <p style={{fontSize:11,lineHeight:1.5}}>Guía de los reconocimientos existentes. Entrenadores y Directiva valoran acciones observables mediante el procedimiento de concesión ya disponible. No se conceden por popularidad, por una votación entre menores ni de forma automática. Una lesión, ausencia justificada o menor participación no impiden demostrar estos valores.</p>
 </section>;
}
const valores = [
 ['🦁','Coraje','Seguimos luchando hasta el final.'],
 ['🔥','Ambición','Entrenamos para mejorar y competimos para ganar.'],
 ['🤝','Unión','Nadie juega solo. Apoyamos a todos los compañeros.'],
 ['🛡️','Respeto','Jugamos con deportividad y cuidamos a nuestro equipo.'],
 ['💙','Lealtad','Somos Altamira en la victoria y en la derrota.']
];
const manifiesto = [
 'Defender nuestro escudo con orgullo.',
 'Respetar a compañeros, adversarios y árbitros.',
 'Dar lo mejor de nosotros, cuidando nuestra salud.',
 'Celebrar las victorias con humildad.',
 'Aprender de las derrotas y volver con ilusión.',
 'No dejar solo a ningún compañero.'
];
export default function PremiosHallOfFame({temporada='2026/27',vista='inicio',onNavegar,puedeGestionar=false}){
 const irA=id=>{if(onNavegar){onNavegar(id);return;}const el=document.getElementById(id);if(el){el.scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});el.focus({preventScroll:true});}};
 return <section className="altamira-hall-portada" aria-label="Altamira Hall of Fame">
   <style>{`
   .altamira-hall-portada{background:radial-gradient(ellipse at 50% 12%,#294e79 0%,#102b55 42%,#081b32 100%);border:1px solid #caaa35;border-radius:20px;padding:18px 12px;color:#fff;text-align:center;overflow:hidden}
   html body #root .altamira-hall-portada :is(h2,h3,strong,.hall-gold){color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important}
   html body #root .altamira-hall-portada :is(p,small,summary,.hall-white){color:#fff!important;-webkit-text-fill-color:#fff!important}
   .altamira-hall-portada .hall-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:16px 0}
   html body #root .altamira-hall-portada .hall-nav button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7px;min-height:84px;border:1px solid #caaa35;border-radius:12px;padding:10px 6px;background:#193c65;color:#f4d36a;cursor:pointer;white-space:normal;overflow-wrap:anywhere;line-height:1.25;font:inherit;font-weight:800}
   .altamira-hall-portada .hall-nav button:focus-visible,.altamira-hall-portada summary:focus-visible{outline:3px solid #fff;outline-offset:3px}
   .altamira-hall-portada details{background:#102b4e;border:1px solid #987b38;border-radius:12px;margin:10px 0;text-align:left;padding:12px}
   .altamira-hall-portada summary{cursor:pointer;min-height:32px;line-height:1.4;font-weight:800;padding:6px 0}
   .altamira-hall-portada .hall-value{display:grid;grid-template-columns:40px minmax(0,1fr);gap:10px;align-items:center;padding:10px 0;border-top:1px solid #466080}
   .altamira-hall-portada .hall-cup{display:block;width:min(100%,260px);height:auto;margin:8px auto}
   .altamira-hall-portada .hall-teams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
   .altamira-hall-portada .hall-teams span{border:1px solid #8199b7;border-radius:9px;padding:8px 4px;color:#c5dfff!important;-webkit-text-fill-color:#c5dfff!important;font-size:12px;font-weight:800}
   .altamira-hall-portada .hall-teams span:last-child{color:#ffd0e3!important;-webkit-text-fill-color:#ffd0e3!important}
   .medallas-club-section [data-hall-destino]{scroll-margin-top:100px}
   @media screen {
     .altamira-hall-portada{border:2px solid #caaa35;box-shadow:inset 0 0 0 4px #0c1f3b,0 8px 22px #0003}
     .altamira-hall-portada .hall-cup{filter:drop-shadow(0 8px 12px #0008)}
     html body #root .altamira-hall-portada .hall-nav button{background:linear-gradient(145deg,#244b76,#0c1f3b);border-radius:16px;min-height:100px;box-shadow:0 3px 8px #0003}
     .altamira-hall-portada .hall-nav button>span:first-child{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;border:1px solid #d4af3788;background:#d4af3718}
     .altamira-hall-portada .hall-nav button>span:last-child{min-width:0;max-width:100%;line-height:1.35;overflow-wrap:break-word}
     .altamira-hall-portada .hall-nav button:active{transform:scale(.98)}
     .altamira-hall-portada :is(button,summary){touch-action:manipulation;box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere;white-space:normal}
     .altamira-hall-portada summary{min-height:44px}
     .altamira-hall-portada :is(.hall-value > div,details,.hall-teams span){min-width:0;overflow-wrap:anywhere}
   }
   @media screen and (prefers-reduced-motion:reduce){.altamira-hall-portada .hall-nav button:active{transform:none}.altamira-hall-portada .hall-nav button{transition:none!important}}
   @media screen and (max-width:360px){.altamira-hall-portada{padding:12px 8px}.altamira-hall-portada details{padding:9px}.altamira-hall-portada .hall-nav{gap:6px}}
   @media(min-width:650px){.altamira-hall-portada .hall-nav{grid-template-columns:repeat(3,minmax(0,1fr))}.altamira-hall-portada .hall-teams{grid-template-columns:repeat(4,minmax(0,1fr))}}
   `}</style>
{vista==='inicio' && <>
   <small className="hall-white">TEMPORADA {temporada}</small>
   <h2 className="hall-gold" style={{fontSize:'clamp(20px,5vw,29px)',margin:'8px 0'}}>ALTAMIRA · HALL OF FAME</h2>
   <svg className="hall-cup" viewBox="0 0 240 162" role="img" aria-label="Copa dorada del Hall of Fame">
    <defs><linearGradient id="hallAltamiraOro" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0b0"/><stop offset=".45" stopColor="#edc35c"/><stop offset="1" stopColor="#966016"/></linearGradient></defs>
    <g fill="none" stroke="#caaa35" strokeWidth="3" strokeLinecap="round"><path d="M66 31Q26 81 70 132M174 31Q214 81 170 132"/>{Array.from({length:8},(_,i)=><React.Fragment key={i}><path d={`M${51+(i-4)**2*.7} ${40+i*12}l-12 -6`}/><path d={`M${189-(i-4)**2*.7} ${40+i*12}l12 -6`}/></React.Fragment>)}</g>
    <path d="M88 34H68Q65 82 99 84M152 34H172Q175 82 141 84" stroke="url(#hallAltamiraOro)" strokeWidth="8" fill="none"/>
    <path d="M86 22H154L149 65Q145 91 127 99V124H145V136H95V124H113V99Q95 91 91 65Z" fill="url(#hallAltamiraOro)"/>
    <path d="M120 37L126 49L140 51L130 61L132 75L120 68L108 75L110 61L100 51L114 49Z" fill="#fff3ba"/>
    <rect x="85" y="136" width="70" height="10" rx="3" fill="#e1ba5b"/>
    <g fill="#f4d36a" fontSize="18"><text x="20" y="22">✦</text><text x="202" y="22">✦</text><text x="24" y="139">✧</text><text x="202" y="139">✧</text></g>
   </svg>
   <h3 style={{fontSize:19,margin:'4px 0'}}>EL CAMINO HACIA LA GLORIA</h3>
   <p style={{fontSize:14,lineHeight:1.6,margin:'8px 0'}}>Cada entrenamiento cuenta. Cada partido importa. Cada esfuerzo deja huella.</p>
   <nav className="hall-nav" aria-label="Accesos a premios">{accesos.map(([icono,nombre,id])=><button type="button" key={id} onClick={()=>irA(id)}><span aria-hidden="true" style={{fontSize:28}}>{icono}</span><span className="hall-gold">{nombre}</span></button>)}</nav>
   {puedeGestionar&&<button type="button" className="premios-menu-accion" onClick={()=>irA('premios-gestion')}>⚙️ Gestión de premios</button>}
</>}
   {vista==='premios-misiones'&&<MisionesAltamira/>}
   {vista==='premios-familia'&&<ReconocimientosFamilia/>}
   <h3 style={{fontSize:18,margin:'12px 0 4px'}}>CUATRO EQUIPOS · UN ESCUDO · UNA FAMILIA</h3>
   <div className="hall-teams"><span>Benjamín ♂</span><span>Alevín ♂</span><span>Juvenil ♂</span><span>Valenta ♀</span></div>
   {vista==='premios-familia'&&<><details><summary>🛡️ ADN Altamira · nuestros cinco valores</summary>{valores.map(([icono,nombre,texto])=><div className="hall-value" key={nombre}><span aria-hidden="true" style={{fontSize:26,textAlign:'center'}}>{icono}</span><div><strong>{nombre}</strong><p style={{fontSize:13,margin:'4px 0'}}>{texto}</p></div></div>)}</details>
   <JuramentoAltamira/></>}
   <p style={{fontSize:12,lineHeight:1.6}}>La victoria es nuestro objetivo. El esfuerzo es nuestro camino. La unión es nuestra fuerza.</p>
   <strong style={{fontSize:19}}>¡JUNTOS HACEMOS HISTORIA!</strong>
 </section>;
}
