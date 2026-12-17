import React,{useMemo,useState} from 'react';
import RetosTecnicos from './RetosTecnicos.jsx';
import RecordsAltamira from './RecordsAltamira.jsx';
import AlbumAltamira from './AlbumAltamira.jsx';
import {progresoRetoClub} from '../server/retos-altamira.js';
import {calcularClubPremios,hoyPremios,diasHastaPartido,desafiosProximaJornada,calcularRemontadas} from './premios-colectivos.js';
const barra=(actual,meta)=>Math.max(0,Math.min(100,Math.round(actual/meta*100)));
const objetivos={
 'primera-victoria':'Conseguir la primera victoria de la temporada.',
 'racha-fuego':'Encadenar 3 victorias.',
 'imparables':'Encadenar 5 victorias.',
 'reyes-pista':'Encadenar 10 victorias.',
 'fortaleza':'Encadenar 5 partidos sin perder.',
 'fortin':'Encadenar 5 victorias como local.',
 'invencible':'Encadenar 10 partidos sin perder.',
 'muralla':'Encadenar 3 partidos sin encajar goles.'
};
const etiquetas={V:'🏆 ¡Victoria! Sigamos trabajando juntos.',E:'🤝 Seguimos sumando. Aprendamos y mejoremos.',D:'🦁 Nos levantamos juntos. El próximo reto nos espera.'};
const reflexiones={
 V:{titulo:'Ganar con humildad',accion:'Reconoced una buena jugada colectiva y algo que podéis mejorar en el siguiente entrenamiento.'},
 E:{titulo:'Seguir creciendo',accion:'Identificad qué funcionó y elegid con el entrenador una acción para mejorar.'},
 D:{titulo:'Volver con ilusión',accion:'Apoyaos, descansad y revisad una mejora concreta con el entrenador, sin buscar culpables.'}
};
// Celebración voluntaria, sonido opcional, sin persistencia ni concesión de medallas.
function CelebracionColectiva({equipo}){
 const [celebrando,setCelebrando]=useState(false);
 const [sonido,setSonido]=useState(false);
 const timer=React.useRef(null),audio=React.useRef(null);
 React.useEffect(()=>()=>{clearTimeout(timer.current);if(audio.current)audio.current.close().catch(()=>{});},[]);
 const celebrar=()=>{
  clearTimeout(timer.current);
  setCelebrando(true);
  timer.current=setTimeout(()=>setCelebrando(false),1800);
  if(sonido){
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    const ctx=audio.current||new Audio();audio.current=ctx;
    const tocar=()=>{if(ctx.state!=='running')return;[523.25,659.25,783.99].forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.12;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.19);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.2);});};
    if(ctx.state==='suspended')ctx.resume().then(tocar).catch(()=>{});else tocar();
   }catch{}
  }
 };
 const logros=equipo.retos.filter(r=>r.conseguido);
 const victoria=equipo.ultimo?.resultado==='V';
 if(!victoria&&!logros.length)return null;
 return <section className="retos-celebracion" aria-label="Celebración de hitos del equipo">
  <span aria-hidden="true" className={celebrando?'retos-copa retos-copa-celebrando':'retos-copa'}>🏆</span>
  {celebrando&&<div className="retos-confeti" aria-hidden="true">{Array.from({length:18},(_,i)=><span key={i} style={{left:(5+i*5.2)+'%',animationDelay:(i%4)*.08+'s',background:i%3===0?'#fff0ad':'#d4af37',transform:'rotate('+(i*29)+'deg)'}}/>)}</div>}
  <h4 style={{fontSize:19,margin:'4px 0'}}>{victoria?'¡VICTORIA ALTAMIRA!':'¡HITOS QUE DEJAN HUELLA!'}</h4>
  {victoria&&<p style={{margin:'6px 0'}}>Altamira {equipo.ultimo.gf}–{equipo.ultimo.gc} {equipo.ultimo.rival}</p>}
  {logros.length>0&&<p style={{margin:'6px 0'}}>{logros.length} de {equipo.retos.length} hitos alcanzados según los resultados guardados.</p>}
  <p style={{fontSize:13}}>¡Gracias a todo el equipo! Celebramos con humildad, respetamos al rival y seguimos creciendo juntos.</p>
  <button type="button" className="retos-celebrar-btn" onClick={celebrar} disabled={celebrando}> {celebrando?'¡Juntos hacemos historia!':'✨ Celebrar con el equipo'} </button>
  <label style={{display:'block',fontSize:12,marginTop:8}}><input type="checkbox" checked={sonido} disabled={celebrando} onChange={e=>setSonido(e.target.checked)}/> Activar sonido opcional</label>
  <small role="status" style={{display:'block',marginTop:8}}>{celebrando?'¡Enhorabuena, familia Altamira!':'Celebración voluntaria · sonido desactivado por defecto.'}</small>
 </section>;
}
// Metas compartidas: cada categoría aporta al mismo objetivo, sin clasificar equipos.
function ConstelacionAltamira({club,acreditaciones}){
 const progreso=id=>acreditaciones===null?null:progresoRetoClub(acreditaciones,'estrella-'+id);
 const conseguido=id=>id==='victorias'?club.equipos.every(e=>e.victorias>0):Boolean(progreso(id)?.completo);
 const detalle=id=>{const p=progreso(id);return p?p.actual+'/'+p.meta+' categorías acreditadas':'Consulta los retos acreditados para ver el progreso';};
 const estrellas=[
 ['victorias','⚽','Victorias',club.equipos.filter(e=>e.victorias>0).length+'/'+club.equipos.length+' categorías con victoria registrada'],
 ['union','🤝','Unión',detalle('union')],
 ['esfuerzo','💪','Esfuerzo',detalle('esfuerzo')],
 ['superacion','🌟','Superación',detalle('superacion')],
 ['deportividad','🛡️','Deportividad',detalle('deportividad')],
 ['trayectoria','📜','Trayectoria',detalle('trayectoria')]
 ];
 return <section aria-label="La conquista de las estrellas" style={{margin:'14px 0',padding:12,border:'1px solid #caaa35',borderRadius:13,background:'radial-gradient(ellipse at 50% 20%,#284b73,#091d37 75%)'}}>
  <h4 style={{textAlign:'center',margin:'0 0 8px'}}>✨ LA CONQUISTA DE LAS ESTRELLAS</h4>
  <p style={{fontSize:12,textAlign:'center'}}>Seis caminos para construir nuestra historia entre las cuatro categorías.</p>
  <svg viewBox="0 0 240 158" style={{display:'block',width:'100%',maxWidth:300,margin:'0 auto'}} aria-hidden="true">
   <path d="M120 18L204 49L204 109L120 140L36 109L36 49Z M120 18V140 M36 49L204 109 M204 49L36 109" fill="none" stroke="#647f9b" strokeWidth="1.5"/>
   {[[120,18],[204,49],[204,109],[120,140],[36,109],[36,49]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}><path d="M0 -12L3.5 -4L12 -3L5 3L7 12L0 7L-7 12L-5 3L-12 -3L-3.5 -4Z" fill={conseguido(estrellas[i][0])?'#f4d36a':'#385b83'} stroke="#d4af37" strokeWidth="1.5"/></g>)}
   <circle cx="120" cy="79" r="13" fill="#102b4e" stroke="#d4af37"/><text x="120" y="84" textAnchor="middle" fill="#f4d36a" fontSize="13">A</text>
  </svg>
  <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:7}}>{estrellas.map(([id,icono,nombre,detalle])=><article key={id} className="retos-logro" data-conseguido={conseguido(id)}><strong>{icono} {nombre}</strong><small>{detalle}</small></article>)}</div>
  <p style={{fontSize:11,marginBottom:0}}>La estrella deportiva usa el mismo objetivo común de victorias, sin sumar una medalla nueva. Las otras cinco estrellas se desbloquean al acreditar el reto correspondiente en las cuatro categorías. No se deducen del marcador ni de premios individuales. Las categorías escolares pueden no disponer de resultados verificables.</p>
 </section>;
}
function CaminoGloriaClub({club}){
 const total=club.equipos.length;
 const metas=[
  {id:'inicio',icono:'🏆',nombre:'Cuatro equipos, una primera victoria',actual:club.equipos.filter(e=>e.victorias>=1).length,meta:total,unidad:'equipos',detalle:'Una victoria registrada en cada categoría.'},
  {id:'fuego',icono:'🔥',nombre:'Un club imparable',actual:club.equipos.filter(e=>e.mejorVictorias>=3).length,meta:total,unidad:'equipos',detalle:'Una racha registrada de tres victorias en cada categoría.'},
  {id:'coleccion',icono:'👑',nombre:'La colección del club',actual:club.logros,meta:club.equipos.reduce((n,e)=>n+e.retos.length,0),unidad:'hitos',detalle:'Sumar los hitos de la vitrina de las cuatro categorías.'}
 ];
 return <section aria-label="Objetivos colectivos de temporada" style={{margin:'14px 0',padding:12,border:'1px solid #caaa35',borderRadius:14,background:'#102b4e'}}>
  <h4 style={{textAlign:'center',fontSize:18,margin:'0 0 6px'}}>👑 CAMINO HACIA LA GLORIA</h4>
  <p style={{textAlign:'center',fontSize:13}}>Una temporada, cuatro equipos, un objetivo compartido.</p>
  <div style={{display:'grid',gap:9}}>{metas.map(m=><article key={m.id} className="retos-logro" data-conseguido={m.actual>=m.meta}>
   <strong>{m.icono} {m.nombre}</strong>
   <small>{m.detalle}</small>
   <small>{m.actual}/{m.meta} {m.unidad} · {m.actual>=m.meta?'¡Objetivo alcanzado!':barra(m.actual,m.meta)+' %'}</small>
   <div className="retos-progreso" role="progressbar" aria-label={m.nombre} aria-valuemin={0} aria-valuemax={m.meta} aria-valuenow={m.actual}><div style={{width:barra(m.actual,m.meta)+'%'}}/></div>
  </article>)}</div>
  <h4 style={{margin:'14px 0 6px'}}>🎯 Gran desafío de temporada por categoría</h4>
 <div style={{display:'grid',gap:8}}>{club.equipos.map(e=><article key={e.clave} className="retos-logro">
  <strong>{e.nombre}</strong>
  {e.escolar?<><small>🌱 Aprender, colaborar y disfrutar de la competición.</small><small>Objetivo para acordar con el entrenador: poner en práctica lo aprendido y apoyar a todos los compañeros. Evaluación técnica pendiente; no se deduce de los marcadores escolares.</small></>:<><small>⚔️ Objetivo deportivo orientativo: encadenar tres victorias.</small><small>{e.jugados?Math.min(e.mejorVictorias,3)+'/3 victorias consecutivas registradas':'Sin marcadores verificables'}</small>{e.jugados>0&&<div className="retos-progreso" role="progressbar" aria-label={'Racha de '+e.nombre} aria-valuemin={0} aria-valuemax={3} aria-valuenow={Math.min(e.mejorVictorias,3)}><div style={{width:barra(e.mejorVictorias,3)+'%'}}/></div>}<small>Objetivo complementario: competir con respeto y mejorar como equipo, pendiente de valoración técnica.</small></>}
 </article>)}</div>
 <p style={{fontSize:12,marginBottom:0}}>Metas orientativas, no exigencias ni criterios de selección. Se calculan con marcadores guardados; las categorías escolares pueden no disponer de resultados verificables. Ningún equipo pierde reconocimientos por ello. Celebramos el esfuerzo, la mejora y la unión de todos.</p>
 </section>;
}
function ArengaVestuario({equipo,puedePreparar}){
 const plantillas=[
  'Confiad en vuestro trabajo. Jugad juntos, disfrutad y respetad al rival. ¡Vamos, Altamira!',
  'Cada compañero cuenta. Apoyémonos desde el primer minuto hasta el último.',
  'Coraje, concentración y cabeza. Competimos para mejorar, juntos y con respeto.'
 ];
 const [seleccion,setSeleccion]=useState(0);
 const [borrador,setBorrador]=useState(null);
 if(!puedePreparar)return <p style={{fontSize:12}}>💬 La arenga del vestuario se prepara con vuestro entrenador antes del encuentro.</p>;
 return <details style={{margin:'10px 0',padding:10,border:'1px solid #caaa35',borderRadius:10,textAlign:'left'}}>
  <summary style={{cursor:'pointer',color:'#f4d36a',fontWeight:800}}>📣 Preparar arenga del vestuario</summary>
  <small>{equipo.nombre} · Jornada {equipo.proximo.jornada}</small>
  <label style={{display:'block',margin:'8px 0'}}>Modelo <select value={seleccion} onChange={e=>{setSeleccion(Number(e.target.value));setBorrador(null);}} style={{width:'100%',padding:8,background:'#193c65',color:'#fff'}}>{['Confianza','Unión','Coraje'].map((t,i)=><option key={i} value={i}>{t}</option>)}</select></label>
  <label style={{display:'block'}}>Mensaje de preparación<textarea rows={4} maxLength={400} value={borrador??plantillas[seleccion]} onChange={e=>setBorrador(e.target.value)} style={{width:'100%',boxSizing:'border-box',padding:8,background:'#193c65',color:'#fff',border:'1px solid #8199b7',borderRadius:8}}/></label>
  <small>Solo borrador local para leer en persona al equipo. No se guarda, publica ni envía ningún mensaje; no introducir datos personales. Desaparece al salir o cambiar de encuentro.</small>
 </details>;
}
export default function PremiosColectivos({resultados={},temporada='2026/27',puedePrepararArenga=false,puedeGestionarRetos=false,plantillaRetos=[],partidosRetos=[]}){
 const [acreditaciones,setAcreditaciones]=useState(null);
 React.useEffect(()=>setAcreditaciones(null),[temporada,puedeGestionarRetos]);
 const [clave,setClave]=useState('juvenil');
 const [filtroVitrina,setFiltroVitrina]=useState('todos');
 const [hoy,setHoy]=useState(hoyPremios);
 React.useEffect(()=>{
  const actualizar=()=>setHoy(hoyPremios());
  const timer=setInterval(actualizar,60000);
  document.addEventListener('visibilitychange',actualizar);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',actualizar);};
 },[]);
 const club=useMemo(()=>calcularClubPremios(resultados,hoy),[resultados,hoy]);
 const equipo=club.equipos.find(e=>e.clave===clave);
 const remontadas=useMemo(()=>calcularRemontadas(equipo,partidosRetos),[equipo,partidosRetos]);
 const completados=equipo.retos.filter(r=>r.conseguido).length;
 const visibles=equipo.retos.filter(r=>filtroVitrina==='todos'||(filtroVitrina==='alcanzados'?r.conseguido:!r.conseguido));
 const siguiente=[...equipo.retos].filter(r=>!r.conseguido).sort((a,b)=>barra(b.actual,b.meta)-barra(a.actual,a.meta)||a.meta-b.meta)[0];
 const disponible=temporada==='2026/27'||temporada==='2026/2027'||temporada==='2026-2027';
 if(!disponible)return <section id="premios-colectivos" tabIndex={-1} data-hall-destino>Retos colectivos: pendiente de configurar los grupos oficiales de esta temporada.</section>;
 return <section id="premios-colectivos" tabIndex={-1} data-hall-destino className="altamira-retos-colectivos" aria-label="Retos colectivos Altamira">
 <style>{`
 .altamira-retos-colectivos{margin-top:12px;padding:14px;border:1px solid #caaa35;border-radius:16px;background:linear-gradient(145deg,#193c65,#091d37);color:white;overflow:hidden}
 html body #root .altamira-retos-colectivos :is(h3,h4,strong,.retos-oro){color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important}
 html body #root .altamira-retos-colectivos :is(p,small,.retos-blanco){color:white!important;-webkit-text-fill-color:white!important}
 .altamira-retos-colectivos .retos-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}
 .altamira-retos-colectivos .retos-tabs button{font:inherit;font-weight:800;min-height:44px;background:#102b4e;border:1px solid #8da6c3;color:#fff;border-radius:10px;padding:6px;cursor:pointer}
 .altamira-retos-colectivos .retos-tabs button[aria-pressed=true]{border:2px solid #f4d36a;color:#f4d36a;background:#25476f}
 .altamira-retos-colectivos .retos-tabs button:focus-visible{outline:2px solid white;outline-offset:3px}
 .altamira-retos-colectivos .retos-progreso{height:9px;background:#415675;border-radius:10px;overflow:hidden}
 .altamira-retos-colectivos .retos-progreso div{height:100%;background:#dfbd5c;border-radius:10px}
 .altamira-retos-colectivos .retos-logro{padding:10px;background:#102b4e;border:1px solid #547092;border-radius:10px;display:grid;gap:6px;min-width:0}
 .altamira-retos-colectivos .retos-logro[data-conseguido=true]{border-color:#d4af37}
 .altamira-retos-colectivos .retos-celebracion{position:relative;text-align:center;padding:16px 10px;margin:12px 0;border:1px solid #d4af37;border-radius:14px;background:radial-gradient(ellipse at 50% 0%,#385b83,#102b4e 75%);overflow:hidden}
 .altamira-retos-colectivos .retos-copa{display:inline-block;font-size:52px;line-height:1.3}
 .altamira-retos-colectivos .retos-copa-celebrando{animation:altamira-copa-celebrar 1.4s ease-in-out 1}
 .altamira-retos-colectivos .retos-celebrar-btn{min-height:44px;padding:8px 14px;border:1px solid #f4d36a;border-radius:10px;background:#193c65;color:#f4d36a;font:inherit;font-weight:800;cursor:pointer}
 .altamira-retos-colectivos .retos-celebrar-btn:focus-visible{outline:2px solid white;outline-offset:3px}
 .altamira-retos-colectivos .retos-celebrar-btn:disabled{cursor:default}
 .altamira-retos-colectivos .retos-logro[data-conseguido=true]{background:linear-gradient(145deg,#24476b,#102b4e)}
 .altamira-retos-colectivos .retos-distintivo{font-size:11px;font-weight:800;color:#f4d36a;border:1px solid #caaa35;border-radius:6px;padding:4px 6px;justify-self:start}
 @keyframes altamira-copa-celebrar{0%,100%{transform:scale(1)}35%{transform:scale(1.16) rotate(-5deg)}65%{transform:scale(1.08) rotate(5deg)}}
 .altamira-retos-colectivos .retos-confeti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
 .altamira-retos-colectivos .retos-confeti span{position:absolute;top:-12px;width:7px;height:12px;opacity:0;animation:altamira-confeti 1.4s ease-out 1}
 @keyframes altamira-confeti{0%{opacity:0;translate:0 0}15%{opacity:1}85%{opacity:.9}100%{opacity:0;translate:12px 230px;rotate:220deg}}
 @media(prefers-reduced-motion:reduce){.altamira-retos-colectivos .retos-copa-celebrando{animation:none}.altamira-retos-colectivos .retos-confeti{display:none}}
 .altamira-retos-colectivos .retos-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:center;margin:10px 0}
 .altamira-retos-colectivos .retos-stats div{padding:8px 2px;background:#16365a;border-radius:9px}
 .altamira-retos-colectivos .retos-stats strong{display:block;font-size:23px}
 @media screen {
   .altamira-retos-colectivos :is(button,input:not([type=checkbox]):not([type=radio]),select,textarea){max-width:100%;min-width:0;box-sizing:border-box;min-height:44px}
   .altamira-retos-colectivos :is(button,summary,a){overflow-wrap:anywhere;white-space:normal;touch-action:manipulation}
   .altamira-retos-colectivos summary{min-height:44px;box-sizing:border-box;padding-block:10px}
   .altamira-retos-colectivos :is(button,summary,a,input,select,textarea):focus-visible{outline:2px solid #f4d36a;outline-offset:2px}
   .altamira-retos-colectivos :is(article,details,label,.retos-stats div){min-width:0;overflow-wrap:anywhere}
 }
 @media screen and (max-width:360px){.altamira-retos-colectivos{padding:9px}.altamira-retos-colectivos .retos-logro{padding:8px}.altamira-retos-colectivos .retos-stats strong{font-size:20px}}
 @media(min-width:650px){.altamira-retos-colectivos .retos-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}}
 `}</style>
 <h3 style={{textAlign:'center',margin:'0 0 6px',fontSize:20}}>🏆 OPERACIÓN GLORIA</h3>
 <p style={{textAlign:'center',fontSize:13}}>Cuatro equipos, una familia. Cada victoria del Altamira cuenta.</p>
 <div className="retos-stats">{[[club.victorias,'Victorias'],[club.partidos,'Resultados'],[club.logros,'Hitos calculados']].map(([n,t])=><div key={t}><strong>{n}</strong><small>{t}</small></div>)}</div>
 <small>Balance de marcadores oficiales guardados de 2026/27; puede estar incompleto. No es un palmarés ni concede trofeos persistentes.</small>
 <CaminoGloriaClub club={club}/>
 <RetosTecnicos key={temporada+'-'+puedeGestionarRetos} temporada={temporada} puedeGestionar={puedeGestionarRetos} plantilla={plantillaRetos} partidos={partidosRetos} onColectivos={setAcreditaciones}/>
 <ConstelacionAltamira club={club} acreditaciones={acreditaciones}/>
 <section aria-label="El escudo que nos une" style={{margin:'14px 0',padding:12,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e'}}>
  <h4 style={{textAlign:'center',margin:'0 0 8px'}}>🛡️ EL ESCUDO QUE NOS UNE</h4>
  <p style={{fontSize:13}}>Una misión común: animar a las cuatro categorías y compartir lo aprendido en cada encuentro.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>{club.equipos.map(e=><article className="retos-logro" key={e.clave}>
   <strong>{e.nombre}</strong>
   {e.proximo?<><small>Próximo encuentro guardado · J{e.proximo.jornada}</small><small>{e.proximo.fecha.split('-').reverse().join('/')} · {e.proximo.rival}</small></>:<small>Sin próximo encuentro verificable en el calendario guardado.</small>}
   <small>{e.escolar?'Misión: aprender y compartir.':'Misión: competir unidos.'}</small>
   <button type="button" className="retos-celebrar-btn" onClick={()=>setClave(e.clave)} aria-pressed={clave===e.clave}>Ver equipo</button>
  </article>)}</div>
  <small style={{display:'block',marginTop:8}}>Propuesta común sin clasificación entre equipos. No exige marcadores publicados, desplazamientos ni asistencia a otros partidos. Los horarios y cambios deben confirmarse con el entrenador.</small>
 </section>
 <nav className="retos-tabs" aria-label="Categoría de retos">{club.equipos.map(e=><button key={e.clave} type="button" aria-pressed={e.clave===clave} onClick={()=>setClave(e.clave)}>{e.nombre}</button>)}</nav>
 <h4 style={{fontSize:18,margin:'12px 0 4px'}}>{equipo.nombre} · Camino hacia la gloria</h4>
 {equipo.escolar&&<p style={{fontSize:12}}>Los 0–0 de competición escolar no se interpretan como empates ni victorias reales si el marcador no está confirmado. Los retos pueden requerir validación del entrenador.</p>}
 {equipo.pendientes>0&&<p style={{fontSize:12}}>Hay {equipo.pendientes} jornadas anteriores sin marcador verificable; no se suman a las rachas.</p>}
 {equipo.ultimo?<p style={{fontWeight:800,background:'#17365a',padding:10,borderRadius:10}}>{etiquetas[equipo.ultimo.resultado]}<small style={{display:'block',marginTop:5}}>Último resultado guardado: {equipo.ultimo.gf}–{equipo.ultimo.gc} · {equipo.ultimo.rival}</small></p>:<p style={{fontSize:13}}>Aún no hay marcadores verificables para esta categoría.</p>}
 <section aria-label="Mentalidad de campeón" style={{padding:12,margin:'12px 0',border:'1px solid #caaa35',borderRadius:12,background:'#102b4e'}}>
  <h4 style={{margin:'0 0 6px'}}>🦁 MENTALIDAD DE CAMPEÓN</h4>
  {equipo.ultimo&&!equipo.escolar&&reflexiones[equipo.ultimo.resultado]?<><strong>{reflexiones[equipo.ultimo.resultado].titulo}</strong><p style={{fontSize:13}}>{reflexiones[equipo.ultimo.resultado].accion}</p></>:<><strong>Aprender, disfrutar y mejorar</strong><p style={{fontSize:13}}>Elegid con el entrenador algo aprendido y una acción colectiva para practicar. Cada jugador aporta, haya o no marcador verificable.</p></>}
  <small>Reflexión voluntaria, sin puntuaciones ni registro. Descansar y cuidar la salud también forma parte de competir bien.</small>
 </section>
 <CelebracionColectiva key={equipo.clave} equipo={equipo}/>
 <div className="retos-stats">{[[equipo.victorias,'Ganados'],[equipo.mejorVictorias,'Mejor racha'],[equipo.mejorInvicto,'Invicto']].map(([n,t])=><div key={t}><strong>{n}</strong><small>{t}</small></div>)}</div>
 <div style={{margin:'12px 0',padding:12,border:'1px solid #d4af37',borderRadius:12,background:'#102b4e'}}>
 <h4 style={{margin:'0 0 6px'}}>🎯 Próximo objetivo del equipo</h4>
 {equipo.jugados===0?<p>Cuando haya marcadores verificables, empezará vuestro camino hacia los retos. Cada entrenamiento y cada esfuerzo cuentan.</p>:siguiente?<><strong>{siguiente.icono} {siguiente.nombre}</strong><p style={{fontSize:13,margin:'5px 0'}}>{objetivos[siguiente.id]} Progreso histórico: {siguiente.actual}/{siguiente.meta}. ¡A seguir luchando juntos!</p><div className="retos-progreso" role="progressbar" aria-label={'Próximo objetivo: '+siguiente.nombre} aria-valuemin={0} aria-valuemax={siguiente.meta} aria-valuenow={siguiente.actual}><div style={{width:barra(siguiente.actual,siguiente.meta)+'%'}}/></div></>:<p>🏆 ¡Habéis alcanzado todos los hitos calculables! Seguid creciendo como equipo.</p>}
 <small style={{display:'block',marginTop:8}}>Racha actual de victorias: {equipo.rachaVictorias} · Hitos alcanzados: {completados}/{equipo.retos.length}</small>
 </div>
 <p style={{fontSize:12}}>Rachas según el orden de las jornadas oficiales guardadas; se interrumpen si falta un resultado. No equivalen al orden cronológico si hay aplazamientos.</p>
 <section id="premios-sala-equipo" tabIndex={-1} data-hall-destino aria-label="Sala de trofeos del equipo" style={{marginTop:16,padding:12,border:'1px solid #caaa35',borderRadius:14,background:'#102b4e'}}>
 <h4 style={{textAlign:'center',fontSize:18,margin:'0 0 6px'}}>🏆 SALA DE TROFEOS DEL EQUIPO</h4>
 <p style={{textAlign:'center',fontSize:13}}>{equipo.nombre} · {completados} de {equipo.retos.length} insignias alcanzadas</p>
 <div className="retos-progreso" role="progressbar" aria-label="Colección de insignias alcanzadas" aria-valuemin={0} aria-valuemax={equipo.retos.length} aria-valuenow={completados}><div style={{width:barra(completados,equipo.retos.length)+'%'}}/></div>
 <div role="group" aria-label="Filtrar insignias" style={{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:6,margin:'12px 0'}}>
 {[[ 'todos','Todas'],['alcanzados','Alcanzadas'],['pendientes','Por conseguir']].map(([id,nombre])=><button type="button" className="retos-celebrar-btn" key={id} aria-pressed={filtroVitrina===id} style={{background:filtroVitrina===id?'#385b83':'#102b4e',borderWidth:filtroVitrina===id?2:1,fontSize:12}} onClick={()=>setFiltroVitrina(id)}>{nombre}</button>)}
 </div>
 {visibles.length===0&&<p style={{textAlign:'center',fontSize:13}}>{filtroVitrina==='alcanzados'?'Todavía no constan insignias alcanzadas con los marcadores disponibles. ¡Cada paso cuenta!':'¡Habéis alcanzado todos los hitos calculables!'}</p>}
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,145px),1fr))',gap:8}}>
 {visibles.map(r=><article className="retos-logro" key={r.id} data-conseguido={r.conseguido}>
  <span aria-hidden="true" style={{fontSize:32,filter:r.conseguido?'none':'grayscale(1)',opacity:r.conseguido?1:.75}}>{r.icono}</span><strong>{r.nombre}</strong>
  {r.conseguido?<span className="retos-distintivo">✓ LOGRO ALCANZADO</span>:<small>🔒 Por conseguir</small>}
  <small>{objetivos[r.id]}</small>
  <small>{r.conseguido?'✓ Hito alcanzado según datos guardados':Math.max(0,r.meta-r.actual)+' para el objetivo'} · {Math.min(r.actual,r.meta)}/{r.meta}</small>
  <div className="retos-progreso" role="progressbar" aria-label={r.nombre} aria-valuemin={0} aria-valuemax={r.meta} aria-valuenow={Math.min(r.actual,r.meta)}><div style={{width:barra(r.actual,r.meta)+'%'}}/></div>
 </article>)}
 </div>
 <div style={{marginTop:12,padding:10,border:'1px solid #547092',borderRadius:9}}>
  <strong>🏅 Títulos y torneos</strong><p style={{fontSize:12}}>Consulta el palmarés documental y filtra por {equipo.nombre}. No se deducen campeonatos de clasificaciones parciales.</p>
  <a href="#premios-palmares" style={{color:'#f4d36a',display:'inline-block',padding:'8px 0'}}>Consultar palmarés del club</a>
 </div>
 <div style={{display:'flex',flexWrap:'wrap',gap:12,margin:'12px 0'}}><a href="#premios-records-equipo" style={{color:'#f4d36a'}}>Ver récords del equipo</a><a href="#premios-hazanas-equipo" style={{color:'#f4d36a'}}>Ver muro de hazañas</a></div>
 <p style={{fontSize:11,marginBottom:0}}>Colección orientativa de hitos calculados según marcadores oficiales guardados. No son trofeos federativos ni reconocimientos permanentes; pueden variar al actualizar los resultados.</p>
 </section>
 <section aria-label="Trofeos legendarios y especiales" style={{marginTop:16,padding:12,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e'}}>
 <h4 style={{textAlign:'center',fontSize:18,margin:'0 0 6px'}}>👑 TROFEOS LEGENDARIOS</h4>
 <p style={{fontSize:12}}>Hazañas extraordinarias de {equipo.nombre}. Los trofeos ya calculables enlazan con los hitos de la vitrina, sin duplicarlos.</p>
 {equipo.retos.filter(r=>['invencible','muralla'].includes(r.id)).map(r=><article key={r.id} className="retos-logro" data-conseguido={r.conseguido} style={{marginBottom:8}}>
  <strong>{r.icono} {r.nombre}</strong><small>{objetivos[r.id]}</small>
  <small>{r.conseguido?'✓ Hito alcanzado según marcadores guardados':Math.min(r.actual,r.meta)+'/'+r.meta+' · En camino'}</small>
  <div className="retos-progreso" role="progressbar" aria-label={r.nombre} aria-valuemin={0} aria-valuemax={r.meta} aria-valuenow={Math.min(r.actual,r.meta)}><div style={{width:barra(r.actual,r.meta)+'%'}}/></div>
 </article>)}
 <article className="retos-logro" style={{marginBottom:8}} data-conseguido={remontadas.length>0}><strong>⚡ Remontadas acreditadas por actas</strong><small>{remontadas.length?remontadas.length+' victoria(s) tras ir por detrás':'No consta una remontada verificable en las actas disponibles.'}</small>{remontadas.map(f=><div key={f.id}><strong>{f.gf}–{f.gc} · {f.rival}</strong><small>{f.fecha} · Desventaja demostrable: {f.deficit} · Acta {f.id}{f.deficit>=3?' · 👑 Remontada legendaria':''}</small></div>)}</article>
 <details>
  <summary style={{cursor:'pointer',padding:'8px 0',color:'#f4d36a',fontWeight:700}}>✦ Hazañas que requieren acreditación</summary>
  {[['🏆','Campeón de competición','Título oficial acreditado, no deducido de una clasificación parcial.'],['👑','Triple corona','Tres títulos oficiales distintos acreditados; el alcance de la distinción debe aprobarlo el club.']].map(([icono,nombre,criterio])=><article className="retos-logro" key={nombre} style={{marginBottom:8}}><strong>{icono} {nombre}</strong><small>{criterio}</small><small>Consulta los títulos ya acreditados para la temporada y categoría.</small><a href="#premios-palmares" style={{color:'#f4d36a',display:'inline-block',padding:'8px 0'}}>Ver acreditaciones en el palmarés</a></article>)}
 </details>
 <small>Este apartado no concede premios persistentes ni considera como incumplido un logro para el que faltan datos.</small>
 </section>
 <section id="premios-records-equipo" tabIndex={-1} data-hall-destino aria-label="Muro de récords" style={{marginTop:16,padding:12,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e'}}>
 <h4 style={{textAlign:'center',fontSize:18,margin:'0 0 6px'}}>📊 MURO DE RÉCORDS</h4>
 <p style={{fontSize:12}}>{equipo.nombre} · Temporada {temporada}</p>
 {(equipo.records||[]).length?<div style={{display:'grid',gap:8}}>{equipo.records.map(r=><article key={r.id} className="retos-logro" style={{borderColor:'#caaa35'}}>
  <strong>{r.icono} {r.nombre}</strong><strong style={{fontSize:24}}>{r.valor}</strong>
  <details><summary style={{cursor:'pointer',color:'#f4d36a'}}>Ver {r.evidencias.length} encuentro(s) con este récord</summary>{r.evidencias.map(f=><div key={f.id} style={{padding:'8px 0',borderTop:'1px solid #547092'}}><small>{f.fecha.split('-').reverse().join('/')} · Jornada {f.jornada}</small><p style={{margin:'4px 0'}}><span className="retos-oro">Altamira</span> {f.gf}–{f.gc} {f.rival}</p><small>Acta {f.id}</small></div>)}</details>
 </article>)}</div>:<p style={{fontSize:12}}>Sin marcadores verificables para calcular estos récords.</p>}
 <small>Máximos observados en los resultados oficiales guardados de esta temporada, incluidos los empates de récord. Consulta el archivo de evidencias para conservar y comparar datos históricos.</small>
 <RecordsAltamira key={temporada+'-'+clave+'-'+puedeGestionarRetos} temporadaActual={temporada} categoriaInicial={clave} puedeGestionar={puedeGestionarRetos} partidos={partidosRetos} plantilla={plantillaRetos}/>
 </section>
 <section aria-label="Premios sorpresa" style={{marginTop:16,padding:12,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e'}}>
 <h4 style={{textAlign:'center',margin:'0 0 8px'}}>🎁 PREMIOS SORPRESA</h4>
 {(equipo.sorpresas||[]).length?equipo.sorpresas.map(r=><article key={r.id} className="retos-logro" style={{marginBottom:8,borderColor:'#caaa35'}}><strong>{r.icono} {r.nombre}</strong><small>{r.partido.fecha.split('-').reverse().join('/')} · Acta {r.partido.id}</small><small>Altamira {r.partido.gf}–{r.partido.gc} {r.partido.rival}</small></article>):<p style={{fontSize:12}}>Sin sorpresas calculables en el último resultado disponible.</p>}
 <details><summary style={{cursor:'pointer',color:'#f4d36a'}}>Otras sorpresas por descubrir</summary>
 {['Gol relámpago','Gol decisivo final','Unión del equipo','Superación deportiva','Precisión técnica'].map(n=><p key={n} style={{fontSize:12}}>{n} · Concesión autorizada vinculada al acta.</p>)}
 {remontadas.filter(r=>r.deficit>=3).map(r=><p key={r.id} style={{fontSize:12}}>⚡ Remontada de tres goles · {r.fecha} · Acta {r.id}</p>)}
 <article className="retos-logro" data-conseguido={club.jornadasPerfectas?.length>0}><strong>🌟 Jornada perfecta del club</strong><small>Una victoria verificada de cada categoría en una misma semana (lunes a domingo). No exige resultados a las categorías escolares ni supone sanción.</small>{club.jornadasPerfectas?.length?club.jornadasPerfectas.map(j=><details key={j.semana}><summary>Semana del {j.semana} · cuatro victorias</summary>{j.evidencias.map(f=><p key={f.categoria} style={{fontSize:12}}>{club.equipos.find(e=>e.clave===f.categoria)?.nombre} · {f.gf}–{f.gc} · Acta {f.acta}</p>)}</details>):<small>No consta una semana con las cuatro victorias verificadas.</small>}</article>
 </details><small>Hitos informativos del último resultado guardado, no premios concedidos ni permanentes. No se inventan minutos, estadísticas o actuaciones.</small>
 </section>
 <section id="premios-hazanas-equipo" tabIndex={-1} data-hall-destino aria-label="Muro de hazañas" style={{marginTop:16,padding:12,border:'1px solid #caaa35',borderRadius:12,background:'#102b4e'}}>
 <h4 style={{textAlign:'center',fontSize:18,margin:'0 0 6px'}}>📜 EL PARTIDO INOLVIDABLE · MURO DE HAZAÑAS</h4>
 <p style={{fontSize:12}}>Momentos de {equipo.nombre} que dejan huella en la temporada {temporada}.</p>
 {(equipo.muro||[]).length?<div style={{display:'grid',gap:8}}>{equipo.muro.map(f=><article key={f.id} className="retos-logro" style={{borderColor:'#caaa35'}}>
  <small>{f.fecha.split('-').reverse().join('/')} · Jornada {f.jornada} · {f.local?'En casa':'Fuera'}</small>
  {f.hitos.map(h=><strong key={h.titulo}>{h.icono} {h.titulo}</strong>)}
  <p style={{margin:0,fontWeight:800}}><span className="retos-oro">Altamira</span> {f.gf}–{f.gc} {f.rival}</p>
  <small>Marcador FFCV guardado · Acta {f.id}</small>
 </article>)}</div>:<p style={{fontSize:13}}>Aún no constan hazañas de este tipo en los resultados verificables. ¡La historia la construimos juntos!</p>}
 <AlbumAltamira key={temporada+'-'+clave+'-'+puedeGestionarRetos} temporadaActual={temporada} categoria={clave} gestion={puedeGestionarRetos} partidos={partidosRetos}/>
 <small>Selección calculada con los datos disponibles, no un registro histórico completo ni permanente. Puede cambiar al corregir o completar marcadores.</small>
 </section>
 <p style={{fontSize:12}}>Las remontadas, títulos, distinciones y logros no acreditados no se conceden automáticamente.</p>
 {equipo.proximo?(()=>{
  const dias=diasHastaPartido(equipo.proximo.fecha,hoy);
  const mensajes=dias===0?'¡Día de partido! Unidos desde el primer minuto.':dias===1?'Mañana toca competir. Descansa y confía en tu equipo.':dias!==null&&dias<=3?'Cada entrenamiento nos acerca al próximo reto.':'Preparamos el próximo encuentro con ilusión y compañerismo.';
  return <section aria-label="Cuenta atrás del próximo encuentro" style={{border:'1px solid #caaa35',padding:14,borderRadius:12,marginTop:12,background:'#102b4e',textAlign:'center'}}>
   <h4 style={{margin:0}}>⚔️ CUENTA ATRÁS PARA LA VICTORIA</h4>
   <strong style={{display:'block',fontSize:32,margin:'12px 0'}}>{dias===0?'¡HOY!':dias===null?'Fecha pendiente':dias+' '+(dias===1?'día':'días')}</strong>
   <p style={{fontWeight:800}}><span className="retos-oro">Altamira</span> · {equipo.proximo.rival}</p>
   <small>{equipo.proximo.fecha.split('-').reverse().join('/')} · {equipo.proximo.hora||'Hora por confirmar'} · {equipo.proximo.local?'En casa':'Fuera'}</small>
   <p style={{fontSize:14,fontWeight:700}}>{mensajes}</p>
   <ArengaVestuario key={equipo.clave+"-"+equipo.proximo.jornada+"-"+equipo.proximo.fecha} equipo={equipo} puedePreparar={puedePrepararArenga}/>
   <section aria-label="Desafío de la próxima jornada" style={{margin:'12px 0',padding:10,border:'1px solid #547092',borderRadius:10,textAlign:'left',background:'#193c65'}}>
    <h4 style={{textAlign:'center',margin:'0 0 8px'}}>🎯 DESAFÍO DE LA JORNADA {equipo.proximo.jornada}</h4>
    {desafiosProximaJornada(equipo).map(r=><article key={r.id} className="retos-logro" style={{marginBottom:6}}><strong>{r.icono} {r.titulo}</strong><small>{r.detalle}</small></article>)}
    <small>Propuestas para preparar con el entrenador. No son instrucciones técnicas aprobadas, no se registran como cumplidas ni se conceden premios sin acreditación.</small>
   </section>
   <div style={{margin:'10px 0',padding:9,border:'1px solid #547092',borderRadius:8}}><strong style={{display:'block',color:'#f4d36a'}}>Preparación del equipo</strong><small>{dias===0?'Concentración y calentamiento según el entrenador.':dias===1?'Preparar material, descansar y confirmar la convocatoria.':'Practicar los objetivos de la jornada y cuidar el descanso.'}</small></div>
   <small>Cuenta atrás por días de calendario, hora peninsular. Según calendario guardado; confirma posibles cambios con el entrenador.</small>
  </section>;
 })():<p style={{fontSize:12}}>El próximo encuentro se mostrará cuando haya una fecha disponible en el calendario guardado.</p>}
 </section>;
}
