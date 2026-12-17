import React,{useMemo,useState} from 'react';
import {calcularClubPremios,hoyPremios,diasHastaPartido} from './premios-colectivos.js';
const barra=(actual,meta)=>Math.max(0,Math.min(100,Math.round(actual/meta*100)));
const objetivos={
 'primera-victoria':'Ganar el primer partido de la temporada.',
 'racha-fuego':'Encadenar 3 victorias.',
 'imparables':'Encadenar 5 victorias.',
 'reyes-pista':'Encadenar 10 victorias.',
 'fortaleza':'Encadenar 5 partidos sin perder.',
 'fortin':'Encadenar 5 victorias como local.',
 'invencible':'Encadenar 10 partidos sin perder.',
 'muralla':'Encadenar 3 partidos sin encajar goles.'
};
const etiquetas={V:'🏆 ¡Victoria! Sigamos trabajando juntos.',E:'🤝 Seguimos sumando. Aprendamos y mejoremos.',D:'🦁 Nos levantamos juntos. El próximo reto nos espera.'};
export default function PremiosColectivos({resultados={},temporada='2026/27'}){
 const [clave,setClave]=useState('juvenil');
 const [hoy,setHoy]=useState(hoyPremios);
 React.useEffect(()=>{
  const actualizar=()=>setHoy(hoyPremios());
  const timer=setInterval(actualizar,60000);
  document.addEventListener('visibilitychange',actualizar);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',actualizar);};
 },[]);
 const club=useMemo(()=>calcularClubPremios(resultados,hoy),[resultados,hoy]);
 const equipo=club.equipos.find(e=>e.clave===clave);
 const completados=equipo.retos.filter(r=>r.conseguido).length;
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
 .altamira-retos-colectivos .retos-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:center;margin:10px 0}
 .altamira-retos-colectivos .retos-stats div{padding:8px 2px;background:#16365a;border-radius:9px}
 .altamira-retos-colectivos .retos-stats strong{display:block;font-size:23px}
 @media(min-width:650px){.altamira-retos-colectivos .retos-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}}
 `}</style>
 <h3 style={{textAlign:'center',margin:'0 0 6px',fontSize:20}}>🏆 OPERACIÓN GLORIA</h3>
 <p style={{textAlign:'center',fontSize:13}}>Cuatro equipos, una familia. Cada victoria del Altamira cuenta.</p>
 <div className="retos-stats">{[[club.victorias,'Victorias'],[club.partidos,'Resultados'],[club.logros,'Hitos calculados']].map(([n,t])=><div key={t}><strong>{n}</strong><small>{t}</small></div>)}</div>
 <small>Balance de marcadores oficiales guardados de 2026/27; puede estar incompleto. No es un palmarés ni concede trofeos persistentes.</small>
 <nav className="retos-tabs" aria-label="Categoría de retos">{club.equipos.map(e=><button key={e.clave} type="button" aria-pressed={e.clave===clave} onClick={()=>setClave(e.clave)}>{e.nombre}</button>)}</nav>
 <h4 style={{fontSize:18,margin:'12px 0 4px'}}>{equipo.nombre} · Camino hacia la gloria</h4>
 {equipo.escolar&&<p style={{fontSize:12}}>Los 0–0 de competición escolar no se interpretan como empates ni victorias reales si el marcador no está confirmado. Los retos pueden requerir validación del entrenador.</p>}
 {equipo.pendientes>0&&<p style={{fontSize:12}}>Hay {equipo.pendientes} jornadas anteriores sin marcador verificable; no se suman a las rachas.</p>}
 {equipo.ultimo?<p style={{fontWeight:800,background:'#17365a',padding:10,borderRadius:10}}>{etiquetas[equipo.ultimo.resultado]}<small style={{display:'block',marginTop:5}}>Último resultado guardado: {equipo.ultimo.gf}–{equipo.ultimo.gc} · {equipo.ultimo.rival}</small></p>:<p style={{fontSize:13}}>Aún no hay marcadores verificables para esta categoría.</p>}
 <div className="retos-stats">{[[equipo.victorias,'Ganados'],[equipo.mejorVictorias,'Mejor racha'],[equipo.mejorInvicto,'Invicto']].map(([n,t])=><div key={t}><strong>{n}</strong><small>{t}</small></div>)}</div>
 <div style={{margin:'12px 0',padding:12,border:'1px solid #d4af37',borderRadius:12,background:'#102b4e'}}>
 <h4 style={{margin:'0 0 6px'}}>🎯 Próximo objetivo del equipo</h4>
 {equipo.jugados===0?<p>Cuando haya marcadores verificables, empezará vuestro camino hacia los retos. Cada entrenamiento y cada esfuerzo cuentan.</p>:siguiente?<><strong>{siguiente.icono} {siguiente.nombre}</strong><p style={{fontSize:13,margin:'5px 0'}}>{objetivos[siguiente.id]} Progreso histórico: {siguiente.actual}/{siguiente.meta}. ¡A seguir luchando juntos!</p><div className="retos-progreso" role="progressbar" aria-label={'Próximo objetivo: '+siguiente.nombre} aria-valuemin={0} aria-valuemax={siguiente.meta} aria-valuenow={siguiente.actual}><div style={{width:barra(siguiente.actual,siguiente.meta)+'%'}}/></div></>:<p>🏆 ¡Habéis alcanzado todos los hitos calculables! Seguid creciendo como equipo.</p>}
 <small style={{display:'block',marginTop:8}}>Racha actual de victorias: {equipo.rachaVictorias} · Hitos alcanzados: {completados}/{equipo.retos.length}</small>
 </div>
 <p style={{fontSize:12}}>Rachas según el orden de las jornadas oficiales guardadas; se interrumpen si falta un resultado. No equivalen al orden cronológico si hay aplazamientos.</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,145px),1fr))',gap:8}}>
 {equipo.retos.map(r=><article className="retos-logro" key={r.id} data-conseguido={r.conseguido}>
  <span aria-hidden="true" style={{fontSize:26}}>{r.icono}</span><strong>{r.nombre}</strong>
  <small>{objetivos[r.id]}</small>
  <small>{r.conseguido?'✓ Hito alcanzado según datos guardados':Math.max(0,r.meta-r.actual)+' para el objetivo'} · {Math.min(r.actual,r.meta)}/{r.meta}</small>
  <div className="retos-progreso" role="progressbar" aria-label={r.nombre} aria-valuemin={0} aria-valuemax={r.meta} aria-valuenow={Math.min(r.actual,r.meta)}><div style={{width:barra(r.actual,r.meta)+'%'}}/></div>
 </article>)}
 </div>
 <section aria-label="Muro de hazañas" style={{marginTop:16,padding:12,border:'1px solid #caaa35',borderRadius:12,background:'#102b4e'}}>
 <h4 style={{textAlign:'center',fontSize:18,margin:'0 0 6px'}}>📜 MURO DE HAZAÑAS</h4>
 <p style={{fontSize:12}}>Momentos de {equipo.nombre} que dejan huella en la temporada {temporada}.</p>
 {(equipo.muro||[]).length?<div style={{display:'grid',gap:8}}>{equipo.muro.map(f=><article key={f.id} className="retos-logro" style={{borderColor:'#caaa35'}}>
  <small>{f.fecha.split('-').reverse().join('/')} · Jornada {f.jornada} · {f.local?'En casa':'Fuera'}</small>
  {f.hitos.map(h=><strong key={h.titulo}>{h.icono} {h.titulo}</strong>)}
  <p style={{margin:0,fontWeight:800}}><span className="retos-oro">Altamira</span> {f.gf}–{f.gc} {f.rival}</p>
  <small>Marcador FFCV guardado · Acta {f.id}</small>
 </article>)}</div>:<p style={{fontSize:13}}>Aún no constan hazañas de este tipo en los resultados verificables. ¡La historia la construimos juntos!</p>}
 <small>Selección calculada con los datos disponibles, no un registro histórico completo ni permanente. Puede cambiar al corregir o completar marcadores.</small>
 </section>
 <p style={{fontSize:12}}>Las remontadas, títulos, distinciones y logros no acreditados no se conceden automáticamente.</p>
 {equipo.proximo?(()=>{
  const dias=diasHastaPartido(equipo.proximo.fecha,hoy);
  const mensajes=dias===0?'¡Día de partido! Unidos desde el primer minuto.':dias===1?'Mañana toca competir. Descansa y confía en tu equipo.':dias!==null&&dias<=3?'Cada entrenamiento nos acerca al próximo reto.':'Preparamos el próximo encuentro con ilusión y compañerismo.';
  return <section aria-label="Cuenta atrás del próximo encuentro" style={{border:'1px solid #caaa35',padding:14,borderRadius:12,marginTop:12,background:'#102b4e',textAlign:'center'}}>
   <h4 style={{margin:0}}>⚔️ RUMBO AL PRÓXIMO ENCUENTRO</h4>
   <strong style={{display:'block',fontSize:32,margin:'12px 0'}}>{dias===0?'¡HOY!':dias===null?'Fecha pendiente':dias+' '+(dias===1?'día':'días')}</strong>
   <p style={{fontWeight:800}}><span className="retos-oro">Altamira</span> · {equipo.proximo.rival}</p>
   <small>{equipo.proximo.fecha.split('-').reverse().join('/')} · {equipo.proximo.hora||'Hora por confirmar'} · {equipo.proximo.local?'En casa':'Fuera'}</small>
   <p style={{fontSize:14,fontWeight:700}}>{mensajes}</p>
   <small>Cuenta atrás por días de calendario, hora peninsular. Según calendario guardado; confirma posibles cambios con el entrenador.</small>
  </section>;
 })():<p style={{fontSize:12}}>El próximo encuentro se mostrará cuando haya una fecha disponible en el calendario guardado.</p>}
 </section>;
}
