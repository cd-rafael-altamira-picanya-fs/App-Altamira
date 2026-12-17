import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function SelloDiploma() {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let activo = true;
    const imagen = new Image();
    imagen.onload = () => {
      if (!activo) return;
      const c = document.createElement('canvas');
      c.width = c.height = 768;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const escala = Math.min(760 / imagen.width, 760 / imagen.height);
      const w = imagen.width * escala, h = imagen.height * escala;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 768, 768);
      ctx.drawImage(imagen, (768-w)/2, (768-h)/2, w, h);
      const original = ctx.getImageData(0,0,768,768).data;
      const salida = ctx.createImageData(768,768);
      for (let y=1;y<767;y++) for(let x=1;x<767;x++) {
        const i=(y*768+x)*4;
        let borde=0;
        for(let k=0;k<3;k++) {
          const gx=original[i+4+k]-original[i-4+k];
          const gy=original[i+3072+k]-original[i-3072+k];
          borde=Math.max(borde,Math.hypot(gx,gy));
        }
        salida.data[i]=16; salida.data[i+1]=43; salida.data[i+2]=78;
        salida.data[i+3]=borde >= 24 ? 255 : 0;
      }
      const tinta = salida.data.slice();
      for (let y=2;y<766;y++) for(let x=2;x<766;x++) {
        const i=(y*768+x)*4;
        let alpha=0;
        for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) {
          if(dx*dx+dy*dy<=4) alpha=Math.max(alpha,tinta[i+(dy*768+dx)*4+3]);
        }
        salida.data[i]=16; salida.data[i+1]=43; salida.data[i+2]=78; salida.data[i+3]=alpha;
      }
      ctx.putImageData(salida,0,0);
      // Conservar el motivo central del escudo y reconstruir la corona tipográfica.
      ctx.globalCompositeOperation = 'destination-in';
      ctx.beginPath(); ctx.arc(384,384,252,0,Math.PI*2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#102b4e';
      ctx.lineWidth = 12;
      for (const radio of [258,365]) {
        ctx.beginPath(); ctx.arc(384,384,radio,0,Math.PI*2); ctx.stroke();
      }
      ctx.fillStyle = '#102b4e';
      ctx.font = '900 65px Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const textoCurvo = (texto, inferior) => {
        const radio = 310;
        const letras = Array.from(texto);
        const anchos = letras.map(letra => ctx.measureText(letra).width + 3);
        const total = anchos.reduce((a,b)=>a+b,0);
        let avance = -total/2;
        letras.forEach((letra,i)=>{
          const angulo = (avance+anchos[i]/2)/radio;
          ctx.save(); ctx.translate(384,384);
          ctx.rotate(inferior ? -angulo : angulo);
          ctx.translate(0,inferior ? radio : -radio);
          ctx.fillText(letra,0,0); ctx.restore();
          avance += anchos[i];
        });
      };
      textoCurvo('RAFAEL ALTAMIRA',false);
      textoCurvo('FÚTBOL SALA',true);
      ctx.font = '900 62px Arial, sans-serif';
      ctx.fillText('C',74,384); ctx.fillText('D',694,384);
      if(activo) setSrc(c.toDataURL('image/png'));
    };
    imagen.src='/escudo.png';
    return () => { activo=false; };
  }, []);
  return src ? <img src={src} alt="Sello del club en tinta azul" style={{width:'100%',height:'100%',objectFit:'contain',display:'block'}}/> : null;
}

const CATALOGO_PREMIOS = [
  { id: 'goleador', nombre: 'Goleador/a', icono: '⚽', familia: 'Rendimiento' },
  { id: 'muro-defensivo', nombre: 'Muro defensivo', icono: '🛡️', familia: 'Rendimiento' },
  { id: 'guante-oro', nombre: 'Guante de oro', icono: '🧤', familia: 'Porteros' },
  { id: 'mvp', nombre: 'MVP del encuentro', icono: '🏆', familia: 'Rendimiento' },
  { id: 'nunca-se-rinde', nombre: 'Nunca se rinde', icono: '💪', familia: 'Esfuerzo' },
  { id: 'superacion', nombre: 'Superación personal', icono: '🌟', familia: 'Esfuerzo' },
  { id: 'progreso-mes', nombre: 'Progreso del mes', icono: '📈', familia: 'Esfuerzo' },
  { id: 'entrenamiento-ejemplar', nombre: 'Entrenamiento ejemplar', icono: '🎯', familia: 'Esfuerzo' },
  { id: 'mejor-companero', nombre: 'Mejor compañero/a', icono: '🤝', familia: 'Valores' },
  { id: 'espiritu-equipo', nombre: 'Espíritu de equipo', icono: '💙', familia: 'Valores' },
  { id: 'juego-limpio', nombre: 'Juego limpio', icono: '🫶', familia: 'Valores' },
  { id: 'respeto', nombre: 'Respeto y deportividad', icono: '🏅', familia: 'Valores' },
  { id: 'siempre-presente', nombre: 'Siempre presente', icono: '📅', familia: 'Compromiso' },
  { id: 'puntualidad', nombre: 'Puntualidad', icono: '⏱️', familia: 'Compromiso' },
  { id: 'constancia', nombre: 'Constancia', icono: '🥇', familia: 'Compromiso' },
  { id: 'compromiso', nombre: 'Compromiso con el equipo', icono: '⭐', familia: 'Compromiso' },
  { id: 'primer-gol', nombre: 'Primer gol', icono: '⚽', familia: 'Goleadores' },
  { id: 'goleador-5', nombre: 'Goleador/a · 5 goles', icono: '🥉', familia: 'Goleadores' },
  { id: 'goleador-10', nombre: 'Goleador/a · 10 goles', icono: '🥈', familia: 'Goleadores' },
  { id: 'goleador-15', nombre: 'Goleador/a · 15 goles', icono: '🥇', familia: 'Goleadores' },
  { id: 'goleador-20', nombre: 'Goleador/a · 20 goles', icono: '🏆', familia: 'Goleadores' },
  { id: 'debut', nombre: 'Debut con el equipo', icono: '🎉', familia: 'Hitos' },
  { id: 'primer-partido', nombre: 'Primer partido', icono: '🏟️', familia: 'Hitos' },
  { id: 'leyenda-altamira', nombre: 'Leyenda Altamira', icono: '👑', familia: 'Especial' },
  { id: 'sangre-azul', nombre: 'Sangre azul', icono: '💙', familia: 'Especial' },
  { id: 'hermandad-altamira', nombre: 'Hermandad', icono: '🤝', familia: 'Especial' },
  { id: 'corazon-indomable', nombre: 'Corazón indomable', icono: '🦁', familia: 'Especial' },
  { id: 'ejemplo-altamira', nombre: 'Ejemplo Altamira', icono: '🌟', familia: 'Especial' },
  { id: 'defensor-escudo', nombre: 'Defensor del escudo', icono: '🛡️', familia: 'Especial' },
  { id: 'altamira-para-siempre', nombre: 'Altamira para siempre', icono: '💛', familia: 'Especial' },
  { id: 'leyenda-familia-altamira', nombre: 'Leyenda de la Familia Altamira', icono: '👑', familia: 'Especial' },
  { id: 'adn-altamira', nombre: 'ADN Altamira', icono: '🛡️', familia: 'Especial' },
  { id: 'legendario-tres-hattricks', nombre: 'Tres hat-tricks', icono: '⚽', familia: 'Especial' },
  { id: 'legendario-debut-gol', nombre: 'Gol en el debut', icono: '🌟', familia: 'Especial' },
  { id: 'legendario-cinco-temporadas', nombre: 'Cinco temporadas', icono: '🎖️', familia: 'Especial' },
  { id: 'sorpresa-relampago', nombre: 'Gol relámpago', icono: '⚡', familia: 'Especial' },
  { id: 'sorpresa-decisivo', nombre: 'Gol decisivo final', icono: '🎯', familia: 'Especial' },
  { id: 'sorpresa-union', nombre: 'Unión del equipo', icono: '🤝', familia: 'Especial' },
  { id: 'sorpresa-recuperacion', nombre: 'Superación deportiva', icono: '🔥', familia: 'Especial' },
  { id: 'sorpresa-precision', nombre: 'Precisión técnica', icono: '🎯', familia: 'Especial' },
  { id: 'jugador-semana', nombre: 'Jugador/a de la semana', icono: '⭐', familia: 'Especial' },
  { id: 'jugador-mes', nombre: 'Jugador/a del mes', icono: '🌟', familia: 'Especial' },
  { id: 'trofeo-vestuario-semanal', nombre: 'Trofeo itinerante del vestuario', icono: '🏆', familia: 'Especial' },
  { id: 'mvp-jornada', nombre: 'MVP de la jornada', icono: '🏆', familia: 'Especial' },
  { id: 'esfuerzo-jornada', nombre: 'Esfuerzo de la jornada', icono: '💪', familia: 'Especial' },
  { id: 'companero-jornada', nombre: 'Compañerismo de la jornada', icono: '🤝', familia: 'Especial' },
  { id: 'orgullo-club', nombre: 'Orgullo del club', icono: '💛', familia: 'Especial' },
  { id: 'premio-entrenador', nombre: 'Premio del entrenador', icono: '🏆', familia: 'Especial' },
  { id: 'reconocimiento-directiva', nombre: 'Reconocimiento de Directiva', icono: '🥇', familia: 'Especial' },
  { id: 'progreso-temporada', nombre: 'Progreso de la temporada', icono: '📈', familia: 'Esfuerzo' },
  { id: 'jugador-regular', nombre: 'Jugador/a más regular', icono: '🎖️', familia: 'Rendimiento' },
  { id: 'parada-decisiva', nombre: 'Parada decisiva', icono: '🧤', familia: 'Porteros' },
  { id: 'porteria-cero', nombre: 'Portería a cero', icono: '🧱', familia: 'Porteros' },
  { id: 'hat-trick', nombre: 'Hat-trick · 3 goles en un partido', icono: '⚽', familia: 'Goleadores' },
  { id: 'compromiso-colectivo', nombre: 'Compromiso con el grupo', icono: '🤝', familia: 'Valores' },
  { id: 'espiritu-altamira', nombre: 'Espíritu Altamira', icono: '💛', familia: 'Especial' },
  { id: 'estrella-emergente', nombre: 'Estrella emergente', icono: '🌟', familia: 'Esfuerzo' },
  { id: 'liderazgo-positivo', nombre: 'Liderazgo positivo', icono: '🧭', familia: 'Valores' },
  { id: 'reflejos-acero', nombre: 'Reflejos de acero', icono: '🧤', familia: 'Porteros' },
  { id: 'muro-altamira', nombre: 'Muro Altamira', icono: '🧱', familia: 'Porteros' },
  { id: 'guardian-equipo', nombre: 'Guardián/a del equipo', icono: '🛡️', familia: 'Porteros' },
  { id: 'equipo-unido', nombre: 'Equipo unido', icono: '🤝', familia: 'Valores' },
  { id: 'ejemplo-deportivo', nombre: 'Ejemplo deportivo', icono: '🏅', familia: 'Valores' },
  { id: 'orgullo-equipo', nombre: 'Orgullo de equipo', icono: '💙', familia: 'Especial' },
  { id: 'partidos-10', nombre: '10 partidos disputados · Bronce', icono: '🥉', familia: 'Hitos' },
  { id: 'partidos-25', nombre: '25 partidos disputados · Plata', icono: '🥈', familia: 'Hitos' },
  { id: 'partidos-50', nombre: '50 partidos disputados · Oro', icono: '🥇', familia: 'Hitos' },
  { id: 'partidos-100', nombre: '100 partidos disputados · Platino', icono: '💎', familia: 'Hitos' },
  { id: 'temporada-completada', nombre: 'Temporada completada', icono: '🏁', familia: 'Hitos' },
  { id: 'tres-temporadas', nombre: 'Tres temporadas en el club', icono: '🎖️', familia: 'Hitos' },
  { id: 'embajador-altamira', nombre: 'Embajador/a Altamira', icono: '👑', familia: 'Especial' },
  { id: 'mejor-jugador-temporada', nombre: 'Jugador/a de la temporada', icono: '🏆', familia: 'Distinciones de temporada' },
  { id: 'mejor-portero-temporada', nombre: 'Portero/a de la temporada', icono: '🧤', familia: 'Distinciones de temporada' },
  { id: 'revelacion-temporada', nombre: 'Revelación de la temporada', icono: '🌟', familia: 'Distinciones de temporada' }
];

// La galería de miembros recibe acreditación booleana, sin identidad del concedente ni motivos ajenos.
const premioManualAcreditado = p => p?.origen==='manual'&&(p.acreditadoManual===true||Boolean(p.concedidoPorPerfil));
const motivoPremioAcreditado = p => p?.motivoAcreditado===true||(typeof p?.motivo==='string'&&p.motivo.trim().length>=5);
const nombrePremio = premio => CATALOGO_PREMIOS.find(item => item.id === premio?.medallaId) ||
  { nombre: premio?.titulo || 'Reconocimiento del club', icono: '🏅', familia: 'Especial' };

// Evolución personal de la temporada: reconoce valores, esfuerzo y compromiso,
// sin comparar jugadores ni convertir goles o asistencias en puntos.
function PrestigioPersonal({jugador,temporadaActual}){
  const dimensiones=[['💪','Esfuerzo'],['🤝','Valores'],['⭐','Compromiso']];
  const acreditadas=new Set(jugador.premios.filter(p=>!p.archivado&&p.temporada===temporadaActual&&String(p.playerKey||p.jugadorId||'')===jugador.key&&p.categoria===jugador.categoria).map(p=>CATALOGO_PREMIOS.find(m=>m.id===p.medallaId)?.familia));
  const n=dimensiones.filter(([,familia])=>acreditadas.has(familia)).length;
  const niveles=['Camino Altamira','Primera huella','Espíritu de equipo','ADN Altamira'];
  return <details className="premios-no-print" style={{marginTop:8,padding:10,border:'1px solid #caaa35',borderRadius:10,background:'#102b4e',color:'#fff'}}>
    <summary style={{cursor:'pointer',fontSize:12,fontWeight:800,color:'#f4d36a'}}>🛡️ Mi evolución · {temporadaActual}</summary>
    <p style={{margin:'8px 0',fontSize:13,color:'#fff'}}>{niveles[n]} · {n}/3 áreas reconocidas</p>
    <div role="progressbar" aria-label="Áreas de reconocimiento personal" aria-valuemin={0} aria-valuemax={3} aria-valuenow={n} style={{height:8,background:'#415675',borderRadius:8,overflow:'hidden'}}><div style={{height:'100%',width:(n/3*100)+'%',background:'#dfbd5c'}}/></div>
    <div style={{display:'grid',gap:5,marginTop:9}}>{dimensiones.map(([icono,familia])=><div key={familia} style={{display:'flex',justifyContent:'space-between',gap:6,fontSize:11,color:'#fff'}}><span>{icono} {familia}</span><span>{acreditadas.has(familia)?'✓ Reconocido':'Por descubrir'}</span></div>)}</div>
    <p style={{fontSize:11,color:'#fff',margin:'8px 0 0'}}>{n===3?'¡Gracias por crecer y ayudar a tu equipo!':'Cada gesto cuenta. Sigue disfrutando, aprendiendo y apoyando a tus compañeros.'}</p>
    <p style={{fontSize:10,color:'#dbeafe',margin:'6px 0 0'}}>Orientativo según reconocimientos activos de esta temporada con identidad de jugador registrada; no mide tu valor, no concede premios y no es una clasificación.</p>
  </details>;
}

// Resumen de los hitos ya reconocidos en la vitrina privada del jugador.
function SuperacionPersonal({registros}){
 const activos=registros.filter(p=>p&&!p.archivado&&/^20\d{2}\/\d{2}$/.test(String(p.temporada||''))&&CATALOGO_PREMIOS.some(m=>m.id===p.medallaId));
 const temporadas=[...new Set(activos.map(p=>p.temporada))].sort().reverse();
 const [seleccion,setSeleccion]=useState('');
 const temporada=temporadas.includes(seleccion)?seleccion:temporadas[0];
 const ids=new Set(activos.filter(p=>p.temporada===temporada).map(p=>p.medallaId));
 const goles=[['primer-gol',1],['goleador-5',5],['goleador-10',10],['goleador-15',15],['goleador-20',20]];
 const partidos=[['partidos-10',10],['partidos-25',25],['partidos-50',50],['partidos-100',100]];
 const maximo=lista=>Math.max(0,...lista.filter(([id])=>ids.has(id)).map(([,n])=>n));
 const familias=new Set(CATALOGO_PREMIOS.filter(m=>ids.has(m.id)).map(m=>m.familia));
 const niveles=[['🥉','Bronce',1],['🥈','Plata',3],['🥇','Oro',6],['💠','Platino',10],['💎','Diamante',20],['⭐','Élite',30],['👑','Leyenda',50]];
 const nivel=[...niveles].reverse().find(([, ,meta])=>ids.size>=meta);
 const siguiente=niveles.find(([, ,meta])=>ids.size<meta);
 if(!temporadas.length)return null;
 return <section className="premios-no-print" style={{padding:13,borderRadius:12,border:'1px solid #caaa35',background:'#102b4e',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',margin:'0 0 8px'}}>🎯 Mis hitos y superación</h3>
  <label style={{display:'block',fontSize:12,color:'#fff'}}>Temporada <select value={temporada} onChange={e=>setSeleccion(e.target.value)} style={{marginLeft:8,padding:7,color:'#fff',background:'#193c65'}}>{temporadas.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
  <section aria-label="Nivel de prestigio personal" style={{marginTop:10,padding:12,border:'1px solid #caaa35',borderRadius:10,background:'#193c65'}}>
   <strong style={{display:'block',fontSize:19,color:'#f4d36a'}}>{nivel?nivel[0]+' '+nivel[1]:'🌱 Primer paso'} · Prestigio</strong>
   <p style={{fontSize:12,color:'#fff'}}>{ids.size} tipos de medallas activas en la temporada seleccionada.</p>
   {siguiente?<><small style={{color:'#fff'}}>Próximo nivel: {siguiente[1]} · {siguiente[2]-ids.size} tipos por descubrir</small><div role="progressbar" aria-label="Progreso al siguiente nivel de prestigio" aria-valuemin={0} aria-valuemax={siguiente[2]} aria-valuenow={ids.size} style={{height:9,marginTop:6,background:'#415675',borderRadius:8,overflow:'hidden'}}><div style={{height:'100%',width:(ids.size/siguiente[2]*100)+'%',background:'#dfbd5c'}}/></div></>:<p style={{fontSize:12,color:'#fff'}}>Has alcanzado el último nivel de esta colección.</p>}
   <details style={{marginTop:8}}><summary style={{cursor:'pointer',fontSize:12,color:'#f4d36a'}}>Ver los siete niveles</summary>{niveles.map(([icono,nombre,meta])=><div key={nombre} style={{display:'flex',justifyContent:'space-between',gap:6,padding:'6px 0',fontSize:12,color:'#fff'}}><span>{icono} {nombre}</span><span>{ids.size>=meta?'✓ ':''}{meta} tipos</span></div>)}</details>
   <p style={{fontSize:11,color:'#dbeafe',marginBottom:0}}>Nivel orientativo y privado por tipos distintos de medallas, sin sumar duplicados ni premios retirados. No mide tu valor deportivo ni concede una nueva medalla.</p>
  </section>
  <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8,marginTop:10}}>
   {[['🏅','Tipos de premios',ids.size],['🧩','Familias reconocidas',familias.size],['⚽','Hito de goles',maximo(goles)?maximo(goles)+'+':'Sin hito'],['🏟️','Hito de partidos',maximo(partidos)?maximo(partidos)+'+':'Sin hito']].map(([icono,titulo,valor])=><div key={titulo} style={{padding:10,border:'1px solid #547092',borderRadius:9,background:'#193c65'}}><strong style={{display:'block',color:'#f4d36a',fontSize:19}}>{icono} {valor}</strong><small style={{color:'#fff'}}>{titulo}</small></div>)}
  </div>
  <p style={{fontSize:12,color:'#fff'}}>Cada temporada es una oportunidad para aprender, mejorar y ayudar a tu equipo.</p>
  <small style={{color:'#dbeafe'}}>Se muestran hitos reconocidos en tu vitrina activa, no totales estadísticos ni récords exactos. Los hitos de partidos pueden ser acumulados de varias temporadas. No se comparan jugadores ni se conceden nuevos premios.</small>
 </section>;
}
const fechaSegura = valor => {
  if (!valor) return null;
  const partes=typeof valor==='string'?valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/):null;
  const fecha = partes ? new Date(Number(partes[3]),Number(partes[2])-1,Number(partes[1]),12) : valor?.seconds ? new Date(valor.seconds * 1000) : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};
const formatoFecha = valor => {
  const fecha = fechaSegura(valor);
  return fecha ? fecha.toLocaleDateString('es-ES') : 'Fecha no indicada';
};

// Legado consultable: resumen de los reconocimientos activos ya disponibles.
// Colección conmemorativa privada: no infiere antigüedad de fechas parciales.
function TrofeosLegendariosPersonales({registros}){
 const leyendas=registros.filter(p=>p&&!p.archivado&&p.medallaId==='leyenda-altamira');
 const retos=[['⚽','Tres hat-tricks','Tres partidos distintos con al menos tres goles propios acreditados.','legendario-tres-hattricks'],['🌟','Gol en el debut','Debut acreditado documentalmente y gol propio verificado.','legendario-debut-gol'],['🎖️','Cinco temporadas','Cinco temporadas completadas acreditadas.','legendario-cinco-temporadas']];
 return <details className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <summary style={{cursor:'pointer',fontSize:15,fontWeight:800,color:'#f4d36a'}}>👑 Mis trofeos legendarios</summary>
  <article style={{padding:10,margin:'10px 0',border:'1px solid '+(leyendas.length?'#caaa35':'#547092'),borderRadius:9,background:'#193c65'}}><strong style={{color:'#f4d36a'}}>👑 Leyenda Altamira</strong><p style={{fontSize:12,color:'#fff',margin:'5px 0'}}>{leyendas.length?'✓ Reconocimiento registrado':'Pendiente de valoración autorizada'}</p></article>
  {retos.map(([icono,nombre,criterio,id])=><article key={nombre} style={{padding:10,margin:'7px 0',border:'1px solid #547092',borderRadius:9,background:'#193c65'}}><strong style={{color:'#f4d36a'}}>{icono} {nombre}</strong><p style={{fontSize:12,color:'#fff',margin:'5px 0'}}>{criterio}</p><small style={{color:'#dbeafe'}}>{registros.some(p=>p&&!p.archivado&&p.medallaId===id)?'✓ Distinción concedida':'Pendiente de acreditación y concesión'}</small></article>)}
  <p style={{fontSize:11,color:'#dbeafe',marginBottom:0}}>Distinciones del catálogo con validación de servidor. El debut necesita acreditación documental de Directiva; el gol y los hat-tricks se contrastan con actas. No se conceden automáticamente.</p>
 </details>;
}
function InsigniasFidelidad({registros}){
 const ids=['debut','primer-partido','temporada-completada','tres-temporadas','embajador-altamira'];
 const vigentes=registros.filter(p=>p&&!p.archivado&&ids.includes(p.medallaId));
 return <details className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <summary style={{cursor:'pointer',fontSize:15,fontWeight:800,color:'#f4d36a'}}>🎖️ Mis insignias conmemorativas</summary>
  <p style={{fontSize:12,color:'#fff'}}>Tu historia junto al escudo, paso a paso.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,140px),1fr))',gap:8}}>
  {ids.map(id=>{
   const info=CATALOGO_PREMIOS.find(m=>m.id===id);
   const premios=vigentes.filter(p=>p.medallaId===id);
   const temporadas=[...new Set(premios.map(p=>String(p.temporada||'')).filter(t=>/^20\d{2}\/\d{2}$/.test(t)&&Number(t.slice(0,4))>=2026&&t.slice(5)===String(Number(t.slice(0,4))+1).slice(-2)))].sort().reverse();
   return <article key={id} style={{padding:10,border:'1px solid '+(premios.length?'#caaa35':'#547092'),borderRadius:9,background:'#193c65',textAlign:'center'}}>
    <span aria-hidden="true" style={{display:'block',fontSize:30,filter:premios.length?'none':'grayscale(1)'}}>{info.icono}</span>
    <strong style={{display:'block',fontSize:12,color:'#f4d36a'}}>{info.nombre}</strong>
    <small style={{display:'block',color:'#fff',marginTop:5}}>{premios.length?'✓ Reconocimiento registrado':'Por descubrir'}</small>
    {temporadas.length>0&&<small style={{color:'#dbeafe'}}>{temporadas.join(' · ')}</small>}
   </article>;
  })}
  </div>
  <p style={{fontSize:11,color:'#dbeafe',marginBottom:0}}>Se muestran los reconocimientos activos de tu ficha; no se calculan aniversarios ni años de permanencia sin un historial acreditado. No se conceden medallas nuevas ni se exige continuidad sin interrupciones.</p>
 </details>;
}
// Reconocimientos de técnicos por fecha de concesión, no por votaciones ni clasificación.
// Los reconocimientos actuales no incluyen un identificador de encuentro.
// Vista histórica del premio del entrenador: no transfiere ni retira registros.
function TrofeoVestuario({registros,abrirPremio}){
 const formato=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 const ahora=new Date(), hoy=formato.format(ahora);
 const inicioSemana=d=>{const f=new Date(d+'T12:00:00Z');f.setUTCDate(f.getUTCDate()-(f.getUTCDay()+6)%7);return f.toISOString().slice(0,10);};
 const actual=inicioSemana(hoy);
 const grupos=new Map(),vistos=new Set();
 for(const p of registros){
  if(!p||p.archivado||p.medallaId!=='trofeo-vestuario-semanal'||p.alcance!=='semana'||p.origen!=='manual'||!p.id||vistos.has(String(p.id))||!premioManualAcreditado(p)||!motivoPremioAcreditado(p)||typeof p.fecha!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(p.fecha))continue;
  const f=new Date(p.fecha);
  if(!Number.isFinite(f.getTime())||f>ahora)continue;
  const semana=String(p.periodo||'');if(semana!==inicioSemana(formato.format(f)))continue;vistos.add(String(p.id));
  grupos.set(semana,[...(grupos.get(semana)||[]),p]);
 }
 const semanas=[...new Set([actual,...grupos.keys()])].sort().reverse();
 const [elegida,setElegida]=useState('');
 const semana=semanas.includes(elegida)?elegida:actual;
 const lista=grupos.get(semana)||[];
 return <section className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <div style={{textAlign:'center',fontSize:42}} aria-hidden="true">🏆</div>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>TROFEO ITINERANTE DEL VESTUARIO</h3>
  <p style={{fontSize:12,color:'#fff'}}>Celebramos las acciones ejemplares reconocidas por el cuerpo técnico, sin quitar a nadie sus premios anteriores.</p>
  <label style={{fontSize:12,color:'#fff'}}>Semana del <select value={semana} onChange={e=>setElegida(e.target.value)} style={{padding:7,color:'#fff',background:'#193c65',maxWidth:'100%'}}>{semanas.map(d=><option key={d} value={d}>{d.split('-').reverse().join('/')}{d===actual?' · Actual':''}</option>)}</select></label>
  {lista.length?lista.map(p=><article key={p.id} style={{padding:10,marginTop:8,border:'1px solid #caaa35',borderRadius:9,background:'#193c65'}}><strong style={{color:'#f4d36a'}}>{p.jugadorNombre||p.nombre||'Jugador/a'} · {p.categoria||'Categoría no indicada'}</strong><p style={{fontSize:12,color:'#fff',overflowWrap:'anywhere'}}>{p.motivo||'Reconocimiento acreditado por el cuerpo técnico.'}</p><button type="button" onClick={()=>abrirPremio(p)} style={{padding:8,background:'#102b4e',color:'#f4d36a',border:'1px solid #caaa35',borderRadius:8}}>Ver reconocimiento</button></article>):<p style={{fontSize:12,color:'#fff'}}>Sin trofeos itinerantes registrados en esta semana.</p>}
  <p style={{fontSize:11,color:'#dbeafe'}}>Trofeos concedidos para cada semana. Pueden reconocerse varios jugadores, sin retirar distinciones anteriores.</p>
 </section>;
}
// Trayectoria orientativa: las etapas son propuestas de crecimiento, no rangos por medallas.
function VestuarioSuenos(){
 const objetivos=[
  ['tecnica','⚽','Mejorar mi técnica','Elegir una habilidad y practicarla con ayuda del entrenador.'],
  ['equipo','🤝','Ayudar a mi equipo','Encontrar una forma de incluir y apoyar a los compañeros.'],
  ['confianza','🌟','Ganar confianza','Identificar un avance personal y celebrarlo sin comparaciones.'],
  ['habitos','🛡️','Cuidar mis hábitos','Preparar el material, descansar y entrenar según mi disponibilidad y salud.']
 ];
 const [elegido,setElegido]=useState('');
 const [paso,setPaso]=useState('');
 const [momento,setMomento]=useState('semana');
 const objetivo=objetivos.find(o=>o[0]===elegido);
 return <details className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <summary style={{cursor:'pointer',fontSize:15,fontWeight:800,color:'#f4d36a'}}>✨ El vestuario de los sueños</summary>
  <p style={{fontSize:12,color:'#fff'}}>Elige un sueño deportivo propio y un pequeño paso realista. No es una obligación ni una competición.</p>
  <div role="group" aria-label="Elegir objetivo personal" style={{display:'grid',gap:6}}>{objetivos.map(([id,icono,nombre])=><button key={id} type="button" aria-pressed={elegido===id} onClick={()=>{setElegido(id);setPaso('');}} style={{padding:10,border:(elegido===id?'2':'1')+'px solid #caaa35',borderRadius:8,background:elegido===id?'#385b83':'#193c65',color:'#f4d36a'}}>{icono} {nombre}</button>)}</div>
  {objetivo&&<div style={{marginTop:10,padding:10,background:'#193c65',borderRadius:9}}>
   <strong style={{color:'#f4d36a'}}>{objetivo[2]}</strong><p style={{fontSize:12,color:'#fff'}}>{objetivo[3]}</p>
   <label style={{display:'block',fontSize:12,color:'#fff'}}>Mi próximo paso (opcional, sin datos personales)<textarea rows={3} maxLength={240} value={paso} onChange={e=>setPaso(e.target.value)} style={{display:'block',width:'100%',boxSizing:'border-box',padding:8,background:'#102b4e',color:'#fff',border:'1px solid #8199b7',borderRadius:8}}/></label>
   <label style={{display:'block',margin:'8px 0',fontSize:12,color:'#fff'}}>Quiero revisar mi objetivo <select value={momento} onChange={e=>setMomento(e.target.value)} style={{padding:6,background:'#102b4e',color:'#fff'}}><option value="semana">Esta semana</option><option value="mes">Este mes</option><option value="sin-plazo">A mi ritmo</option></select></label>
   <button type="button" onClick={()=>{setElegido('');setPaso('');setMomento('semana');}} style={{padding:8,border:'1px solid #caaa35',borderRadius:8,background:'#102b4e',color:'#f4d36a'}}>Limpiar borrador</button>
  </div>}
  <p style={{fontSize:11,color:'#dbeafe'}}>Borrador privado de esta pantalla, sin almacenamiento ni envío. No crea recordatorios, no comparte objetivos ni registra cumplimiento. Se pierde al salir. Puedes comentarlo voluntariamente con tu entrenador.</p>
 </details>;
}
function CaminoCampeonAltamira(){
 const etapas=[
 ['🌱','Nace una promesa','Descubre el juego, disfruta y aprende con el equipo.'],
 ['🦁','Guerrero','Practica con constancia y vuelve con ilusión tras las dificultades.'],
 ['⭐','Estrella','Desarrolla tus habilidades y comparte lo aprendido.'],
 ['💙','Orgullo','Ayuda a crear un equipo unido, dentro y fuera de la pista.'],
 ['🏆','Campeón de corazón','Compite con ambición, humildad y deportividad.'],
 ['👑','Leyenda','Inspira a otros mediante tu trayectoria y tus valores.']
 ];
 return <details className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <summary style={{cursor:'pointer',fontSize:15,fontWeight:800,color:'#f4d36a'}}>⚔️ El camino del campeón</summary>
  <p style={{fontSize:12,color:'#fff'}}>Seis etapas de crecimiento deportivo para conversar con tu entrenador.</p>
  {etapas.map(([icono,nombre,detalle],i)=><article key={nombre} style={{padding:10,margin:'8px 0',borderLeft:'3px solid #d4af37',borderRadius:8,background:'#193c65'}}><small style={{color:'#dbeafe'}}>Etapa {i+1}</small><strong style={{display:'block',color:'#f4d36a'}}>{icono} {nombre}</strong><p style={{fontSize:12,color:'#fff',margin:'5px 0'}}>{detalle}</p></article>)}
  <p style={{fontSize:11,color:'#dbeafe'}}>No son niveles de prestigio por número de medallas ni una clasificación de jugadores. No se asigna etapa automáticamente; falta acordar un sistema privado de seguimiento voluntario con el entrenador.</p>
 </details>;
}
function LeyendaFamiliaAltamira({registros}){
 const otorgadas=registros.filter(p=>p&&!p.archivado&&p.medallaId==='leyenda-familia-altamira');
 const relacionada=registros.some(p=>p&&!p.archivado&&p.medallaId==='leyenda-altamira');
 return <section className="premios-no-print" style={{padding:14,border:'2px solid #caaa35',borderRadius:15,background:'radial-gradient(ellipse at 50% 0%,#385b83,#102b4e 75%)',color:'#fff',textAlign:'center'}}>
  <span aria-hidden="true" style={{fontSize:48}}>👑</span>
  <h3 style={{color:'#f4d36a',margin:'4px 0 8px'}}>LEYENDA DE LA FAMILIA ALTAMIRA</h3>
  <p style={{fontSize:13,color:'#fff'}}>Máxima distinción por trayectoria, compañerismo, deportividad y contribución positiva al club.</p>
  <p style={{fontSize:12,color:'#fff'}}>Valoración razonada de los responsables autorizados, con evidencias y respeto a las circunstancias personales. No exige permanencia ininterrumpida, resultados deportivos mínimos ni votaciones.</p>
  <div style={{padding:9,border:'1px solid #caaa35',borderRadius:8}}><strong style={{color:'#f4d36a'}}>{otorgadas.length?'✓ Distinción concedida':'Pendiente de concesión específica'}</strong>{otorgadas.map(p=><p key={p.id} style={{fontSize:12,color:'#fff',overflowWrap:'anywhere'}}>{p.temporada} · {p.motivo}</p>)}</div>
  {relacionada&&<p style={{fontSize:12,color:'#fff'}}>Tu reconocimiento existente Leyenda Altamira se conserva; es una distinción diferente.</p>}
  <small style={{color:'#dbeafe'}}>Distinción independiente del catálogo, concedida exclusivamente mediante el procedimiento autorizado de Directiva. No se asigna automáticamente.</small>
 </section>;
}
function ADNPersonalAltamira({registros}){
 const valores=[['🦁','Coraje','nunca-se-rinde'],['🔥','Ambición','superacion'],['🤝','Unión','espiritu-equipo'],['🛡️','Respeto','respeto'],['💙','Lealtad','compromiso']];
 const validos=registros.filter(p=>p&&!p.archivado&&typeof p.temporada==='string'&&/^20\d{2}\/\d{2}$/.test(p.temporada)&&Number(p.temporada.slice(0,4))>=2026&&p.temporada.slice(5)===String(Number(p.temporada.slice(0,4))+1).slice(-2));
 const temporadas=[...new Set(validos.map(p=>p.temporada))].sort().reverse();
 const [seleccion,setSeleccion]=useState('');
 const temporada=temporadas.includes(seleccion)?seleccion:temporadas[0];
 const ids=new Set(validos.filter(p=>p.temporada===temporada&&premioManualAcreditado(p)&&motivoPremioAcreditado(p)).map(p=>p.medallaId));
 const n=valores.filter(([, ,id])=>ids.has(id)).length;
 return <section className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>🛡️ MI ADN ALTAMIRA</h3>
  <p style={{fontSize:12,color:'#fff'}}>Cinco valores, un escudo. Orientación mediante reconocimientos manuales existentes.</p>
  {temporadas.length>0&&<label style={{fontSize:12,color:'#fff'}}>Temporada <select value={temporada} onChange={e=>setSeleccion(e.target.value)} style={{padding:7,color:'#fff',background:'#193c65'}}>{temporadas.map(t=><option key={t} value={t}>{t}</option>)}</select></label>}
  {valores.map(([icono,nombre,id])=><div key={id} style={{display:'grid',gridTemplateColumns:'30px 1fr',gap:6,padding:'8px 0',borderBottom:'1px solid #547092'}}><span aria-hidden="true">{icono}</span><div><strong style={{color:'#f4d36a'}}>{nombre}</strong><small style={{display:'block',color:'#fff'}}>{ids.has(id)?'✓ Reconocimiento relacionado registrado':'Sin reconocimiento relacionado registrado'} · {CATALOGO_PREMIOS.find(m=>m.id===id)?.nombre}</small></div></div>)}
  <p style={{fontSize:12,color:'#fff'}}>{n}/5 valores con reconocimiento relacionado.</p>
  {validos.some(p=>p.temporada===temporada&&p.medallaId==='adn-altamira')?<strong style={{display:'block',color:'#f4d36a'}}>✓ ADN Altamira concedido</strong>:<small style={{display:'block',color:'#dbeafe'}}>{n===5?'Requisitos registrados · pendiente de valoración de Directiva':'Distinción todavía no concedida'}</small>}
  <div role="progressbar" aria-label="Valores con reconocimiento relacionado" aria-valuemin={0} aria-valuemax={5} aria-valuenow={n} style={{height:9,background:'#415675',borderRadius:8,overflow:'hidden'}}><div style={{height:'100%',width:(n/5*100)+'%',background:'#dfbd5c'}}/></div>
  <p style={{fontSize:11,color:'#dbeafe'}}>Los cinco reconocimientos manuales de la misma temporada son requisitos para que Directiva conceda ADN Altamira con motivo razonado. No se concede automáticamente ni constituye una evaluación moral.</p>
 </section>;
}
function PodioJornada({registros,abrirPremio}){
 const grupos=[['🏆','MVP',['mvp-jornada']],['💪','Esfuerzo',['esfuerzo-jornada']],['🤝','Compañerismo',['companero-jornada']]];
 const [dia,setDia]=useState('');
 const formato=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 const vistos=new Set();
 const datos=registros.flatMap(p=>{
  if(!p||p.archivado||p.origen!=='manual'||!p.id||vistos.has(String(p.id))||!premioManualAcreditado(p)||!grupos.some(([, ,ids])=>ids.includes(p.medallaId)))return [];
  if(typeof p.fecha!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(p.fecha))return [];
  const f=new Date(p.fecha);
  if(!Number.isFinite(f.getTime())||f.getTime()>Date.now())return [];
  if(p.alcance!=='partido'||!/^\d{1,20}$/.test(String(p.codActa||''))||!/^\d{4}-\d{2}-\d{2}$/.test(String(p.fechaPartido||'')))return []; vistos.add(String(p.id));return [{p,dia:p.fechaPartido+' · Acta '+p.codActa}];
 });
 const dias=[...new Set(datos.map(d=>d.dia))].sort().reverse();
 const elegido=dias.includes(dia)?dia:dias[0];
 return <section className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>🏅 PODIO DE LA JORNADA</h3>
  <p style={{fontSize:12,color:'#fff'}}>Tres formas de brillar, sin primero, segundo ni tercero. Distinciones vinculadas al acta oficial.</p>
  {dias.length>0&&<label style={{fontSize:12,color:'#fff'}}>Encuentro <select value={elegido} onChange={e=>setDia(e.target.value)} style={{maxWidth:'100%',padding:7,color:'#fff',background:'#193c65'}}>{dias.map(d=><option key={d} value={d}>{d}</option>)}</select></label>}
  <div style={{display:'grid',gap:8,marginTop:10}}>{grupos.map(([icono,titulo,ids])=><article key={titulo} style={{padding:10,border:'1px solid #caaa35',borderRadius:9,background:'#193c65'}}><strong style={{color:'#f4d36a'}}>{icono} {titulo}</strong>
   {datos.some(d=>d.dia===elegido&&ids.includes(d.p.medallaId))?datos.filter(d=>d.dia===elegido&&ids.includes(d.p.medallaId)).map(({p})=><button key={p.id} type="button" onClick={()=>abrirPremio(p)} style={{display:'block',width:'100%',textAlign:'left',whiteSpace:'normal',marginTop:6,padding:8,border:'1px solid #547092',borderRadius:8,background:'#102b4e',color:'#fff'}}>{p.jugadorNombre||p.nombre||'Jugador/a'} · {p.categoria||'Categoría no indicada'} · {nombrePremio(p).nombre}</button>):<p style={{fontSize:12,color:'#fff'}}>Sin reconocimiento registrado en esta fecha.</p>}
  </article>)}</div>
  <p style={{fontSize:11,color:'#dbeafe',marginBottom:0}}>Reconocimientos manuales por encuentro verificado. La valoración técnica no es una clasificación personal ni una elección automática.</p>
 </section>;
}
function HistoriaPersonalAltamira({registros,abrirPremio}){
 const [limite,setLimite]=useState(12);
 const eventos=useMemo(()=>{
  const vistos=new Set();
  return registros.filter(p=>{
   if(!p||p.archivado||!p.id||vistos.has(String(p.id)))return false;
   const t=String(p.temporada||'');
   if(!/^20\d{2}\/\d{2}$/.test(t)||Number(t.slice(0,4))<2026||t.slice(5)!==String(Number(t.slice(0,4))+1).slice(-2))return false;
   vistos.add(String(p.id));return true;
  }).sort((a,b)=>b.temporada.localeCompare(a.temporada)||(fechaSegura(b.fecha)?.getTime()||0)-(fechaSegura(a.fecha)?.getTime()||0)||String(a.id).localeCompare(String(b.id)));
 },[registros]);
 return <section className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>📜 MI HISTORIA EN EL ALTAMIRA</h3>
  <p style={{fontSize:12,color:'#fff'}}>Tus recuerdos deportivos registrados, desde 2026/27.</p>
  {eventos.slice(0,limite).map(p=>{const info=nombrePremio(p);return <article key={p.id} style={{borderLeft:'3px solid #d4af37',padding:'8px 10px',marginBottom:8,background:'#193c65',borderRadius:8}}>
   <small style={{color:'#dbeafe'}}>{p.temporada} · {formatoFecha(p.fecha)}</small>
   <strong style={{display:'block',color:'#f4d36a',margin:'5px 0'}}>{info.icono} {info.nombre}</strong>
   <p style={{fontSize:12,color:'#fff',overflowWrap:'anywhere'}}>{p.motivo||'Reconocimiento registrado.'}</p>
   <button type="button" onClick={()=>abrirPremio(p)} style={{padding:8,background:'#102b4e',color:'#f4d36a',border:'1px solid #caaa35',borderRadius:8}}>Ver trofeo</button>
  </article>;})}
  {!eventos.length&&<p style={{fontSize:12,color:'#fff'}}>Tu historia se irá completando con los reconocimientos activos.</p>}
  {eventos.length>limite&&<button type="button" onClick={()=>setLimite(n=>n+12)} style={{padding:9,background:'#193c65',color:'#f4d36a',border:'1px solid #caaa35',borderRadius:8}}>Mostrar más recuerdos</button>}
  <p style={{fontSize:11,color:'#dbeafe'}}>Cronología privada de premios activos disponibles. Las fechas son las registradas en cada reconocimiento, no necesariamente las del partido. No incluye altas, bajas ni datos no acreditados.</p>
 </section>;
}
function ReconocimientosPeriodo({registros,abrirPremio}){
 const [periodo,setPeriodo]=useState('semana');
 const [ahora,setAhora]=useState(()=>new Date());
 React.useEffect(()=>{
  const actualizar=()=>setAhora(new Date());
  const timer=setInterval(actualizar,60000);
  document.addEventListener('visibilitychange',actualizar);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',actualizar);};
 },[]);
 const formato=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 const hoy=formato.format(ahora);
 const lunes=new Date(hoy+'T12:00:00Z');
 lunes.setUTCDate(lunes.getUTCDate()-(lunes.getUTCDay()+6)%7);
 const desde=periodo==='semana'?lunes.toISOString().slice(0,10):hoy.slice(0,7)+'-01';
 const vistos=new Set();
 const premios=registros.filter(p=>{
  if(!p||p.archivado||p.origen!=='manual'||!p.id||vistos.has(String(p.id))||!motivoPremioAcreditado(p)||!premioManualAcreditado(p))return false;
  if(typeof p.fecha!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(p.fecha))return false;
  const fecha=new Date(p.fecha);
  if(!Number.isFinite(fecha.getTime())||fecha>ahora)return false;
  const dia=formato.format(fecha);
  if(dia<desde||dia>hoy)return false;
  if(periodo==='semana'?(p.medallaId!=='jugador-semana'||p.alcance!=='semana'||p.periodo!==desde):(p.medallaId!=='jugador-mes'||p.alcance!=='mes'||p.periodo!==hoy.slice(0,7)))return false;
  vistos.add(String(p.id));return true;
 }).sort((a,b)=>a.fecha.localeCompare(b.fecha)||String(a.id).localeCompare(String(b.id)));
 return <section className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>🌟 RECONOCIMIENTOS DE LA SEMANA Y DEL MES</h3>
  <div role="group" aria-label="Periodo de reconocimiento" style={{display:'flex',gap:8,justifyContent:'center'}}>
   {[['semana','Esta semana'],['mes','Este mes']].map(([id,titulo])=><button type="button" key={id} aria-pressed={periodo===id} onClick={()=>setPeriodo(id)} style={{minHeight:44,padding:'8px 12px',background:periodo===id?'#385b83':'#193c65',color:'#f4d36a',border:(periodo===id?'2':'1')+'px solid #caaa35',borderRadius:9,fontWeight:700}}>{titulo}</button>)}
  </div>
  <p style={{fontSize:12,color:'#fff'}}>Del {desde.split('-').reverse().join('/')} al {hoy.split('-').reverse().join('/')} · {premios.length} reconocimiento(s)</p>
  {premios.length?<div style={{display:'grid',gap:7}}>{premios.map(p=>{const info=nombrePremio(p);return <button key={p.id} type="button" onClick={()=>abrirPremio(p)} style={{textAlign:'left',display:'flex',gap:10,alignItems:'center',padding:10,border:'1px solid #547092',borderRadius:9,background:'#193c65',color:'#fff',whiteSpace:'normal'}}><span aria-hidden="true" style={{fontSize:25}}>{info.icono}</span><span style={{minWidth:0,overflowWrap:'anywhere'}}><strong style={{display:'block',color:'#f4d36a'}}>{info.nombre}</strong><span style={{display:'block',fontSize:12,color:'#fff'}}>{p.jugadorNombre||p.nombre||'Jugador/a'} · {p.categoria||''}</span><small style={{color:'#dbeafe'}}>{formatoFecha(p.fecha)}</small></span></button>;})}</div>:<p style={{fontSize:13,color:'#fff'}}>Todavía no constan reconocimientos manuales acreditados en este periodo. Cada esfuerzo merece ser valorado.</p>}
  <p style={{fontSize:11,color:'#dbeafe',marginBottom:0}}>Premios específicos semanales y mensuales concedidos por responsables autorizados. No se elige un ganador automáticamente; se conserva el historial en la galería.</p>
 </section>;
}
// Gala: presentación de distinciones de temporada ya concedidas, sin crear premios.
function GalaAnualAltamira({registros,temporadaActual,abrirPremio}){
 const [elegida,setElegida]=useState('');
 const datos=useMemo(()=>{
  const vistos=new Set();
  return registros.filter(p=>{
   if(!p||p.archivado||!p.id||vistos.has(String(p.id)))return false;
   const t=String(p.temporada||'');
   if(!/^20\d{2}\/\d{2}$/.test(t)||Number(t.slice(0,4))<2026||t.slice(5)!==String(Number(t.slice(0,4))+1).slice(-2))return false;
   vistos.add(String(p.id));return true;
  });
 },[registros]);
 const temporadas=[...new Set([temporadaActual,...datos.map(p=>p.temporada)].filter(t=>typeof t==='string'&&/^20\d{2}\/\d{2}$/.test(t)&&Number(t.slice(0,4))>=2026&&t.slice(5)===String(Number(t.slice(0,4))+1).slice(-2)))].sort().reverse();
 const temporada=temporadas.includes(elegida)?elegida:temporadas[0];
 const lista=datos.filter(p=>p.temporada===temporada);
 const distinciones=lista.filter(p=>nombrePremio(p).familia==='Distinciones de temporada').sort((a,b)=>String(a.categoria||'').localeCompare(String(b.categoria||''),'es')||nombrePremio(a).nombre.localeCompare(nombrePremio(b).nombre,'es')||String(a.jugadorNombre||'').localeCompare(String(b.jugadorNombre||''),'es'));
 const categorias=[...new Set(lista.map(p=>p.categoria).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
 return <section id="premios-gala" data-hall-destino tabIndex={-1} className="premios-no-print" style={{padding:14,border:'2px solid #caaa35',borderRadius:15,background:'radial-gradient(ellipse at 50% 0%,#345d87,#102b4e 65%,#08172c)',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 6px'}}>🏆 GALA ANUAL ALTAMIRA</h3>
  <p style={{textAlign:'center',fontSize:13,color:'#fff'}}>Una noche para celebrar el esfuerzo de toda nuestra familia.</p>
  {temporadas.length>0&&<label style={{display:'block',textAlign:'center',fontSize:12,color:'#fff'}}>Temporada <select value={temporada} onChange={e=>setElegida(e.target.value)} style={{marginLeft:8,padding:8,color:'#fff',background:'#193c65'}}>{temporadas.map(t=><option key={t} value={t}>{t}</option>)}</select></label>}
  <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8,margin:'12px 0'}}>{[[lista.length,'Reconocimientos activos'],[categorias.length,'Categorías representadas']].map(([n,t])=><div key={t} style={{padding:10,border:'1px solid #547092',borderRadius:9,background:'#193c65',textAlign:'center'}}><strong style={{display:'block',fontSize:24,color:'#f4d36a'}}>{n}</strong><small style={{color:'#fff'}}>{t}</small></div>)}</div>
  <section aria-label="Balón de Oro Altamira" style={{padding:14,margin:'12px 0',border:'2px solid #d4af37',borderRadius:13,background:'radial-gradient(ellipse at 50% 0%,#385b83,#102b4e 75%)',textAlign:'center'}}>
   <span aria-hidden="true" style={{display:'block',fontSize:48}}>🏆</span>
   <h4 style={{color:'#f4d36a',fontSize:20,margin:'4px 0'}}>BALÓN DE ORO ALTAMIRA</h4>
   <p style={{fontSize:13,color:'#fff'}}>Distinción de jugador o jugadora de la temporada.</p>
   <p style={{fontSize:12,color:'#fff'}}>Criterios orientativos: aportación deportiva según su posición, evolución personal, compromiso con el equipo y juego limpio. Valoración técnica razonada, adaptada a cada categoría.</p>
   {distinciones.filter(p=>p.medallaId==='mejor-jugador-temporada').length?<div style={{display:'grid',gap:7}}>{distinciones.filter(p=>p.medallaId==='mejor-jugador-temporada').map(p=><button type="button" key={p.id} onClick={()=>abrirPremio(p)} style={{background:'#193c65',color:'#f4d36a',border:'1px solid #caaa35',borderRadius:9,padding:10,whiteSpace:'normal',overflowWrap:'anywhere'}}><strong>{p.jugadorNombre||p.nombre||'Jugador/a'}</strong><span style={{display:'block',fontSize:12,color:'#fff'}}>{p.categoria||'Categoría no indicada'}</span><small style={{color:'#fff'}}>Ver reconocimiento acreditado</small></button>)}</div>:<p style={{fontSize:13,color:'#fff'}}>Pendiente de concesión por los responsables autorizados.</p>}
   <small style={{display:'block',marginTop:8,color:'#dbeafe'}}>Presentación especial del premio existente, no una medalla adicional. Sin votaciones, puntuación automática ni obligación de elegir un ganador único. No se penalizan lesiones, ausencias justificadas ni tiempo de juego.</small>
  </section>
  <h4 style={{color:'#f4d36a',margin:'10px 0'}}>✨ Distinciones de temporada</h4>
  {distinciones.some(p=>p.medallaId!=='mejor-jugador-temporada')?<div style={{display:'grid',gap:8}}>{distinciones.filter(p=>p.medallaId!=='mejor-jugador-temporada').map(p=>{const info=nombrePremio(p);return <button key={p.id} type="button" onClick={()=>abrirPremio(p)} style={{display:'flex',alignItems:'center',gap:10,textAlign:'left',whiteSpace:'normal',padding:12,border:'1px solid #caaa35',borderRadius:10,background:'#193c65',color:'#fff'}}><span aria-hidden="true" style={{fontSize:30}}>{info.icono}</span><span style={{minWidth:0,overflowWrap:'anywhere'}}><strong style={{display:'block',color:'#f4d36a'}}>{info.nombre}</strong><span style={{display:'block',color:'#fff',fontSize:13}}>{p.jugadorNombre||p.nombre||'Jugador/a'}</span><small style={{color:'#dbeafe'}}>{p.categoria||'Categoría no indicada'}</small></span></button>;})}</div>:<p style={{fontSize:13,color:'#fff'}}>Las distinciones aparecerán cuando los responsables autorizados las concedan.</p>}
  <h4 style={{color:'#f4d36a'}}>🤝 Un aplauso para cada categoría</h4>
  {categorias.map(c=><p key={c} style={{fontSize:13,color:'#fff',margin:'5px 0'}}>{c} · {lista.filter(p=>p.categoria===c).length} reconocimiento(s)</p>)}
  <p style={{fontSize:11,color:'#dbeafe'}}>Resumen de premios activos según los filtros actuales. No confirma que la temporada haya terminado, que la gala esté convocada ni que existan títulos oficiales. Los diplomas se consultan en las fichas individuales existentes.</p>
  <a href="#premios-palmares" style={{display:'block',textAlign:'center',color:'#f4d36a',fontWeight:800,padding:'10px 0'}}>Consultar títulos y torneos acreditados de la temporada</a>
  <a href="#premios-fichas" style={{display:'block',textAlign:'center',color:'#f4d36a',fontWeight:800,padding:'10px 0'}}>Consultar fichas y diplomas</a>
 </section>;
}
function LegadoAltamira({registros,personal=false}){
 const temporadas=useMemo(()=>{
  const grupos=new Map(),vistos=new Set();
  for(const p of registros){
   if(!p||p.archivado||!p.id||!/^20\d{2}\/\d{2}$/.test(String(p.temporada||'')))continue;
   const inicio=Number(p.temporada.slice(0,4));
   if(inicio<2026||p.temporada.slice(5)!==String(inicio+1).slice(-2))continue;
   const id=String(p.id);
   if(vistos.has(id))continue;
   vistos.add(id);
   const grupo=grupos.get(p.temporada)||{temporada:p.temporada,total:0,tipos:new Set(),categorias:new Set()};
   grupo.total++;
   if(p.medallaId)grupo.tipos.add(p.medallaId);
   if(p.categoria)grupo.categorias.add(p.categoria);
   grupos.set(p.temporada,grupo);
  }
  return [...grupos.values()].sort((a,b)=>b.temporada.localeCompare(a.temporada));
 },[registros]);
 return <section className="premios-no-print" style={{padding:13,border:'1px solid #caaa35',borderRadius:13,background:'linear-gradient(145deg,#193c65,#091d37)',color:'#fff'}}>
  <h3 style={{color:'#f4d36a',textAlign:'center',margin:'0 0 8px'}}>📜 {personal?'MI LEGADO ALTAMIRA':'EL LEGADO ALTAMIRA'}</h3>
  <p style={{fontSize:13,color:'#fff'}}>Cada temporada escribe un capítulo de nuestra historia.</p>
  {temporadas.length?<div style={{display:'grid',gap:9}}>{temporadas.map(t=><article key={t.temporada} style={{borderLeft:'3px solid #d4af37',padding:10,borderRadius:8,background:'#102b4e'}}>
   <strong style={{color:'#f4d36a'}}>🏅 Temporada {t.temporada}</strong>
   <p style={{fontSize:12,margin:'6px 0',color:'#fff'}}>{t.total} reconocimiento(s) activo(s) · {t.tipos.size} tipo(s) de premio</p>
   {!personal&&<small style={{color:'#dbeafe'}}>{t.categorias.size} categoría(s) con reconocimientos</small>}
  </article>)}</div>:<p style={{fontSize:12,color:'#fff'}}>Los capítulos aparecerán cuando consten reconocimientos activos desde 2026/27.</p>}
  <p style={{fontSize:11,color:'#dbeafe',marginBottom:0}}>Resumen de los datos disponibles, no un archivo permanente de partidos ni un palmarés oficial. No incluye premios retirados ni temporadas anteriores a 2026/27.</p>
 </section>;
}
const normalizarPremio = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).filter(Boolean).sort().join(' ');
function golesPorRivalPremio(premio, partidos, respaldo) {
  const nombre = normalizarPremio(premio.jugadorNombre || premio.nombre);
  if (!nombre) return [];
  const vistos = new Set(), rivales = new Map();
  for (const p of partidos || []) {
    if (normalizarPremio(p.categoria) !== normalizarPremio(premio.categoria)) continue;
    const fecha = fechaSegura(p.fecha);
    if (!fecha) continue;
    const inicio = fecha.getFullYear() - (fecha.getMonth() < 6 ? 1 : 0);
    if (premio.temporada !== inicio + '/' + String(inicio+1).slice(-2)) continue;
    const a = respaldo?.(p);
    const lado = String(p.condicion || '').toLowerCase() === 'visitante' ? 'visitante' : 'local';
    const rival = p.rival || (lado === 'local' ? a?.visitante || p.visitante : a?.local || p.local);
    const acta = p.codActa || a?.codActa || p.urlPartido || a?.urlPartido;
    if (!rival || !acta) continue;
    for (const g of [...(p.goleadores?.[lado] || []), ...(a?.goleadores?.[lado] || [])]) {
      if (g.ownGoal) continue;
      const nombreGol = normalizarPremio(g.nombre);
      const alineacion = [...(p[lado==='local'?'actaLocal':'actaVisitante']?.titulares || a?.[lado==='local'?'actaLocal':'actaVisitante']?.titulares || []), ...(p[lado==='local'?'actaLocal':'actaVisitante']?.suplentes || a?.[lado==='local'?'actaLocal':'actaVisitante']?.suplentes || [])];
      const dorsal = String(g.dorsal ?? '').trim();
      const candidatos = dorsal && /^\d+$/.test(dorsal) ? alineacion.filter(j => String(j.dorsal ?? '').trim() && Number(j.dorsal) === Number(dorsal)) : [];
      const coincideDorsal = candidatos.length === 1 && normalizarPremio(candidatos[0].nombre) === nombre;
      if (nombreGol !== nombre && !coincideDorsal) continue;
      for (const m of String(g.minutos ?? g.minuto ?? '').split(',')) {
        const minuto = m.trim().replace(/['’′.]/g,'').replace(/min/gi,'').trim();
        if (!/^\d+(?:\+\d+)?$/.test(minuto)) continue;
        const clave = acta + '|' + minuto;
        if (vistos.has(clave)) continue;
        vistos.add(clave);
        const k = normalizarPremio(rival);
        const fila = rivales.get(k) || {rival,goles:0,detalles:[]};
        fila.goles++; fila.detalles.push({fecha:fecha.toISOString(),minuto}); rivales.set(k,fila);
      }
    }
  }
  const eventos=[...rivales.values()].flatMap(f=>f.detalles.map(d=>({...d,rival:f.rival}))).sort((a,b)=>a.fecha.localeCompare(b.fecha)||parseInt(a.minuto)-parseInt(b.minuto));
  const limite=({'primer-gol':1,'goleador-5':5,'goleador-10':10,'goleador-15':15,'goleador-20':20})[premio.medallaId];
  const seleccion=limite?eventos.slice(0,limite):eventos;
  const grupos=new Map();
  for(const d of seleccion){const k=normalizarPremio(d.rival);const f=grupos.get(k)||{rival:d.rival,goles:0,detalles:[]};f.goles++;f.detalles.push(d);grupos.set(k,f);}
  return [...grupos.values()];
}
const ajustarMarcoDiploma = marco => {
  if (!marco) return;
  // No escalar el marco completo: el cálculo anterior multiplicaba el factor
  // de desbordamiento en cada iteración y podía reducir todo el contenido
  // prácticamente a cero, dejando visibles solo los adornos de la hoja.
  marco.style.transform = 'none';
  marco.style.transformOrigin = 'top center';
  const contenido=marco.querySelector('.d1-contenido');
  if(!contenido)return;
  contenido.style.zoom='1';
  contenido.style.setProperty('justify-content','flex-start','important');
  contenido.style.setProperty('flex','1 1 0','important');
  const disponible=contenido.clientHeight;
  const necesario=Math.max(contenido.scrollHeight, ...Array.from(contenido.children,el=>el.getBoundingClientRect().bottom-contenido.getBoundingClientRect().top));
  if(disponible>0 && necesario>disponible){
    // Escalar únicamente el bloque central, dejando intactos marco y firmas.
    contenido.style.zoom=String(Math.max(.35,Math.min(1,disponible/necesario*.94)));
  }

};

export default function PremiosPanelComplementario({
  registros = [], automaticas = [], temporadaActual = '2026/27',
  categoria = 'todo', temporada = 'actual', ultimaActualizacion = '', mostrarAvisoClub, partidosPremios = [], obtenerActaPremio, soloVitrina = false, vistaPremios = 'todas', detallesGolesPremios, onEliminarRetirado, eliminandoRetirado = false
}) {
  const [premioAbierto, setPremioAbierto] = useState(null);
  const artePremioRef = useRef(null);
  const detalleOficial = p => {
    const eventos = detallesGolesPremios?.get?.(String(p.jugadorId||''));
    if (!Array.isArray(eventos) || !eventos.length) return golesPorRivalPremio(p,partidosPremios,obtenerActaPremio);
    const validos=eventos.filter(d=>{const f=fechaSegura(d.fecha);if(!f||!d.rival)return false;const y=f.getFullYear()-(f.getMonth()<6?1:0);return p.temporada===y+'/'+String(y+1).slice(-2);}).sort((a,b)=>fechaSegura(a.fecha)-fechaSegura(b.fecha)||parseInt(a.minuto)-parseInt(b.minuto));
    const limite=({'primer-gol':1,'goleador-5':5,'goleador-10':10,'goleador-15':15,'goleador-20':20})[p.medallaId];
    const grupos=new Map();
    for(const d of limite?validos.slice(0,limite):validos){const k=normalizarPremio(d.rival);const f=grupos.get(k)||{rival:d.rival,goles:0,detalles:[]};f.goles++;f.detalles.push(d);grupos.set(k,f);}
    return [...grupos.values()];
  };
  const exportarPremio = async compartir => {
    try {
      const p = premioAbierto, svg = artePremioRef.current;
      if (!p || p.archivado || !svg) return;
      const canvas = document.createElement('canvas');
      const filas = nombrePremio(p).familia==='Goleadores' ? detalleOficial(p) : [];
      canvas.width=1080; canvas.height=1600 + (filas.length ? 110 + filas.reduce((n,f)=>n+65+f.detalles.length*48,0) : 0);
      const ctx=canvas.getContext('2d');
      const fondo=ctx.createRadialGradient(540,480,20,540,650,1100);
      fondo.addColorStop(0,'#294b70'); fondo.addColorStop(1,'#040c19');
      ctx.fillStyle=fondo; ctx.fillRect(0,0,1080,canvas.height);
      ctx.strokeStyle='#caaa35';ctx.lineWidth=5;ctx.strokeRect(28,28,1024,canvas.height-56);
      const cargar = src => new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
      const copia=svg.cloneNode(true);copia.setAttribute('xmlns','http://www.w3.org/2000/svg');copia.setAttribute('width','800');copia.setAttribute('height','800');
      const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)],{type:'image/svg+xml;charset=utf-8'}));
      try {const imagen=await cargar(url);ctx.drawImage(imagen,140,210,800,800);} finally {URL.revokeObjectURL(url);}
      try {const escudo=await cargar('/escudo.png');const escala=Math.min(110/escudo.width,110/escudo.height);ctx.save();ctx.beginPath();ctx.arc(540,120,54,0,Math.PI*2);ctx.clip();ctx.drawImage(escudo,540-escudo.width*escala/2,120-escudo.height*escala/2,escudo.width*escala,escudo.height*escala);ctx.restore();} catch {}
      ctx.textAlign='center';ctx.fillStyle='#f4d36a';ctx.font='bold 30px sans-serif';ctx.fillText('C.D. RAFAEL ALTAMIRA PICANYA',540,205,970);
      ctx.font='bold 48px sans-serif';ctx.fillText(nombrePremio(p).nombre,540,1060,960);
      ctx.fillStyle='#fff';ctx.font='bold 44px sans-serif';ctx.fillText(p.jugadorNombre||p.nombre||'Jugador/a',540,1140,960);
      ctx.font='32px sans-serif';ctx.fillText([p.categoria,p.temporada].filter(Boolean).join(' · '),540,1205,960);ctx.fillText(formatoFecha(p.fecha),540,1260,960);
      if(p.archivado){ctx.fillStyle='#ffb4a9';ctx.fillText('Reconocimiento retirado',540,1320,960);}
      if(filas.length){
        ctx.fillStyle='#f4d36a';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText('Detalle de goles en actas guardadas',540,1460,950);
        let y=1530; filas.forEach(f=>{ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='30px sans-serif';ctx.fillText(f.rival,85,y,720);ctx.textAlign='right';ctx.fillStyle='#f4d36a';ctx.font='bold 30px sans-serif';ctx.fillText(f.goles+(f.goles===1?' gol':' goles'),995,y,170);ctx.strokeStyle='#53627a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(85,y+18);ctx.lineTo(995,y+18);ctx.stroke(); y+=55; for(const d of f.detalles){ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='27px sans-serif';ctx.fillText(formatoFecha(d.fecha)+' · Minuto '+d.minuto,105,y,850);y+=48;} y+=10;});
      }
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob) throw new Error('No se pudo crear la imagen');
      const archivo=new File([blob],'Trofeo-Altamira.png',{type:'image/png'});
      if(compartir && navigator.canShare?.({files:[archivo]})){await navigator.share({files:[archivo],title:'Reconocimiento Altamira'});return;}
      const descarga=URL.createObjectURL(blob);const enlace=document.createElement('a');enlace.href=descarga;enlace.download=archivo.name;document.body.appendChild(enlace);enlace.click();enlace.remove();setTimeout(()=>URL.revokeObjectURL(descarga),30000);
    } catch(e) {if(e.name!=='AbortError') mostrarAvisoClub?.('No se pudo exportar el trofeo. Inténtalo de nuevo.');}
  };
  useEffect(() => {
    if (!premioAbierto) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const cerrar = e => { if (e.key === 'Escape') setPremioAbierto(null); };
    window.addEventListener('keydown', cerrar);
    return () => { document.body.style.overflow = previo; window.removeEventListener('keydown', cerrar); };
  }, [premioAbierto]);
  const [jugadorDiploma, setJugadorDiploma] = useState(null);
  const diplomaHojaRef = useRef(null);
  const premiosTodos = useMemo(() => [...registros, ...automaticas], [registros, automaticas]);
  const premiosFiltrados = useMemo(() => premiosTodos.filter(p => {
    const coincideTemporada = temporada === 'todas' || String(p.temporada || '') === temporadaActual;
    const coincideCategoria = categoria === 'todo' ||
      String(p.categoria || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() ===
      String(categoria || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return coincideTemporada && coincideCategoria;
  }), [premiosTodos, temporada, temporadaActual, categoria]);
  const activos = premiosFiltrados.filter(p => !p.archivado);
  const retirados = premiosFiltrados.filter(p => p.archivado);
  const jugadores = useMemo(() => {
    const mapa = new Map();
    activos.forEach(p => {
      const key = String(p.playerKey || p.jugadorId || p.jugadorNombre || p.nombre || '');
      if (!key) return;
      const actual = mapa.get(key) || {
        key, nombre: p.jugadorNombre || p.nombre || 'Jugador/a',
        categoria: p.categoria || 'Sin categoría', premios: []
      };
      actual.premios.push(p);
      mapa.set(key, actual);
    });
    return [...mapa.values()].map(j => ({
      ...j, premios: [...j.premios].sort((a,b) => (fechaSegura(b.fecha)?.getTime() || 0) - (fechaSegura(a.fecha)?.getTime() || 0))
    })).sort((a,b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [activos]);
  const familias = useMemo(() => {
    const conteo = new Map();
    activos.forEach(p => {
      const familia = nombrePremio(p).familia;
      conteo.set(familia, (conteo.get(familia) || 0) + 1);
    });
    return [...conteo.entries()].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0], 'es'));
  }, [activos]);
  const totalCategorias = new Set(activos.map(p => p.categoria).filter(Boolean)).size;
  const exportarDiploma = async (compartir, imprimir = false) => {
    const ventana = imprimir ? window.open('', '_blank') : null;
    if(imprimir && !ventana){mostrarAvisoClub?.('Permite las ventanas emergentes para imprimir el diploma.');return;}
    try {
      if(!jugadorDiploma?.premios?.length || jugadorDiploma.premios.some(p=>p.archivado))return;
      const hoja=diplomaHojaRef.current;
      if(!hoja)throw Error('Abre el diploma primero');
      await document.fonts?.ready;
      ajustarMarcoDiploma(hoja.querySelector('.d1-marco'));
      const rect=hoja.getBoundingClientRect();
      if(!rect.width||!rect.height)throw Error('Diploma no visible');
      const copia=hoja.cloneNode(true);
      const originales=[hoja,...hoja.querySelectorAll('*')], clones=[copia,...copia.querySelectorAll('*')];
      for(let i=0;i<originales.length;i++){
        const estilo=getComputedStyle(originales[i]);
        for(const propiedad of estilo)clones[i].style.setProperty(propiedad,estilo.getPropertyValue(propiedad));
        // Evitar que el recorte del contenedor flex corte los ascendentes
        // de las letras al reconstruir el diploma en SVG para compartir.
        if(originales[i].classList.contains('d1-contenido')){
          clones[i].style.setProperty('overflow','visible','important');
        }
        if(originales[i].classList.contains('d1-encabezado-contenido')){
          clones[i].style.setProperty('overflow','visible','important');
          clones[i].style.setProperty('height','auto','important');
          clones[i].style.setProperty('min-height','1.35em','important');
          clones[i].style.setProperty('line-height','1.35','important');
          clones[i].style.setProperty('flex-shrink','0','important');
        }
        for(const pseudo of ['::before','::after']){
          const ps=getComputedStyle(originales[i],pseudo);
          if(!ps.content||ps.content==='none'||ps.content==='normal')continue;
          const el=document.createElement('span');
          for(const propiedad of ps)el.style.setProperty(propiedad,ps.getPropertyValue(propiedad));
          el.textContent=ps.content==='""'||ps.content==="''"?'':ps.content.replace(/^["']|["']$/g,'');
          if(pseudo==='::before')clones[i].prepend(el);else clones[i].append(el);
        }
        if(originales[i] instanceof HTMLImageElement){
          const imagen=originales[i];await imagen.decode();
          const c=document.createElement('canvas');c.width=imagen.naturalWidth;c.height=imagen.naturalHeight;c.getContext('2d').drawImage(imagen,0,0);
          clones[i].src=c.toDataURL('image/png');clones[i].removeAttribute('srcset');
        }
      }
      copia.style.margin='0';copia.style.transform='none';copia.style.width=rect.width+'px';copia.style.height=rect.height+'px';copia.style.boxSizing='border-box';
      const wrapper=document.createElementNS('http://www.w3.org/1999/xhtml','div');wrapper.style.width=rect.width+'px';wrapper.style.height=rect.height+'px';wrapper.append(copia);
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+rect.width+'" height="'+rect.height+'"><foreignObject width="100%" height="100%">'+new XMLSerializer().serializeToString(wrapper)+'</foreignObject></svg>';
      const origen='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      const imagen=new Image();imagen.src=origen;await imagen.decode();
      const escala=Math.min(8,Math.max(2,2400/rect.width));const canvas=document.createElement('canvas');canvas.width=Math.ceil(rect.width*escala);canvas.height=Math.ceil(rect.height*escala);
      canvas.getContext('2d').drawImage(imagen,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Imagen no disponible');
      if(imprimir){
        const url=URL.createObjectURL(blob);
        ventana.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Diploma Altamira</title><style>@page{size:auto;margin:5mm}html,body{margin:0;padding:0;background:white;width:100%;height:100%;overflow:hidden}img{display:block;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:fill;break-inside:avoid;page-break-inside:avoid}@media print{html,body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;overflow:hidden}img{position:fixed;inset:0;width:100%!important;height:100%!important;max-width:none;max-height:none;object-fit:fill!important}}</style></head><body></body></html>');
        ventana.document.close();
        const vertical=document.createElement('canvas');vertical.width=canvas.height;vertical.height=canvas.width;const ctx=vertical.getContext('2d');ctx.translate(vertical.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(canvas,0,0);const img=ventana.document.createElement('img');img.src=vertical.toDataURL('image/png');ventana.document.body.append(img);
        await img.decode();ventana.onafterprint=()=>{URL.revokeObjectURL(url);ventana.close();};ventana.focus();ventana.print();return;
      }
      const archivo=new File([blob],'Diploma-Altamira.png',{type:'image/png'});
      if(compartir&&navigator.canShare?.({files:[archivo]})){await navigator.share({files:[archivo],title:'Diploma Altamira'});return;}
      const url=URL.createObjectURL(blob);const enlace=document.createElement('a');enlace.href=url;enlace.download=archivo.name;enlace.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch(e){ventana?.close();if(e.name!=='AbortError')mostrarAvisoClub?.('No se pudo exportar el diploma.');}
  };
  const imprimirDiploma = () => {
    if (!jugadorDiploma) return;
    const hojaOriginal = diplomaHojaRef.current;
    if (!hojaOriginal) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      mostrarAvisoClub?.('Permite las ventanas emergentes para imprimir el diploma.');
      return;
    }

    // Se imprime únicamente la hoja del diploma. La vista previa permanece intacta.
    const hoja = hojaOriginal.parentElement.cloneNode(true);
    const estilosDiploma = Array.from(document.querySelectorAll('style'))
      .find(elemento => elemento.textContent.includes('.premios-diploma-modelo1 .d1-hoja'));
    const styles = estilosDiploma ? estilosDiploma.outerHTML : '';

    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
      <html lang="es"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Diploma · C.D. Rafael Altamira Picanya</title>${styles}
      <style>
        @page { size: A4 portrait; margin: 0; }
        *, *::before, *::after { box-sizing:border-box !important; }
        html, body {
          display:block !important; width:210mm !important; height:297mm !important;
          min-width:210mm !important; min-height:297mm !important;
          max-width:210mm !important; max-height:297mm !important;
          margin:0 !important; padding:0 !important; overflow:hidden !important;
          background:#fff !important;
        }
        body { position:relative !important; }
        body * { visibility:visible !important; }
        .premios-diploma-print {
          display:block !important; position:fixed !important;
          left:0 !important; top:0 !important; right:auto !important; bottom:auto !important;
          width:210mm !important; height:297mm !important;
          min-width:210mm !important; min-height:297mm !important;
          max-width:210mm !important; max-height:297mm !important;
          margin:0 !important; padding:0 !important; overflow:hidden !important;
          box-sizing:border-box !important;
        }
        /* La hoja apaisada se coloca girada dentro de la página A4 vertical.
           El borde izquierdo parte en 210 mm y gira desde la esquina superior
           izquierda: así el rectángulo transformado cubre exactamente 210×297 mm. */
        .premios-diploma-modelo1 .d1-hoja {
          display:block !important; position:absolute !important;
          width:297mm !important; height:210mm !important;
          min-width:297mm !important; min-height:210mm !important;
          max-width:297mm !important; max-height:210mm !important;
          left:210mm !important; top:0 !important;
          right:auto !important; bottom:auto !important;
          transform:rotate(90deg) !important;
          transform-origin:top left !important;
          margin:0 !important; padding:5mm !important;
          aspect-ratio:auto !important; overflow:hidden !important;
          border:2mm double #caaa35 !important; background:#fff !important;
          box-shadow:none !important; isolation:isolate !important;
          break-inside:avoid !important; page-break-inside:avoid !important;
          print-color-adjust:exact !important; -webkit-print-color-adjust:exact !important;
        }
        .d1-marco {
          position:relative !important; z-index:2 !important;
          display:flex !important; flex-direction:column !important;
          align-items:center !important; justify-content:flex-start !important;
          width:100% !important; height:100% !important; min-height:0 !important;
          gap:1% !important; padding:4mm 7mm !important; overflow:hidden !important;
          box-sizing:border-box !important;
        }
        .d1-cabecera { flex:0 0 14% !important; height:14% !important; min-height:0 !important; }
        .d1-contenido {
          display:flex !important; flex:1 1 0 !important; flex-direction:column !important;
          justify-content:center !important; align-items:center !important;
          width:100% !important; min-width:0 !important; min-height:0 !important;
          gap:2mm !important; padding:1mm 12mm !important;
          overflow:hidden !important; box-sizing:border-box !important; text-align:center !important;
        }
        .d1-encabezado-contenido { width:100% !important; flex:0 0 auto !important; font-size:15pt !important; line-height:1.1 !important; }
        .d1-columna-principal, .d1-columna-reconocimientos {
          display:flex !important; flex:0 0 auto !important; flex-direction:column !important;
          align-items:center !important; justify-content:center !important;
          width:100% !important; height:auto !important; min-width:0 !important;
          min-height:0 !important; overflow:visible !important; box-sizing:border-box !important;
        }
        .d1-columna-principal { gap:2mm !important; padding:0 2% !important; }
        .d1-columna-reconocimientos { border:0 !important; border-top:.3mm solid rgba(202,170,53,.65) !important; padding:1.5mm 2mm 0 !important; }
        .d1-titulo { font-size:19pt !important; line-height:1 !important; margin:0 !important; }
        .d1-intro { font-size:9pt !important; margin:0 !important; }
        .d1-cinta { width:78% !important; font-size:23pt !important; padding:2mm 3mm !important; margin:1mm auto !important; }
        .d1-categoria { font-size:14pt !important; margin:0 !important; }
        .d1-mensaje { font-size:9pt !important; margin:0 !important; }
        .d1-temporada { font-size:11pt !important; margin:0 !important; }
        .d1-reconocimientos { width:100% !important; max-width:100% !important; font-size:7pt !important; line-height:1.12 !important; margin:0 auto !important; text-align:center !important; }
        .d1-lista-reconocimientos { display:grid !important; grid-template-columns:minmax(0,1fr) !important; gap:1mm 2mm !important; justify-items:center !important; }
        .d1-premio-item { font-size:6.5pt !important; line-height:1.12 !important; text-align:center !important; }
        .d1-fecha { font-size:8pt !important; margin:0 !important; }
        .d1-firmas { flex:0 0 7% !important; font-size:10pt !important; }
        .d1-escudo { display:block !important; object-fit:contain !important; }
        @media print {
          html, body { width:210mm !important; height:297mm !important; }
          body { margin:0 !important; }
          .d1-hoja { width:297mm !important; height:210mm !important; }
        }
      
        /* Ajustes exclusivos del documento PDF: mayor legibilidad y márgenes uniformes. */
        .premios-diploma-modelo1 .d1-hoja { padding:3mm !important; border:1.5mm double #caaa35 !important; }
        .premios-diploma-modelo1 .d1-marco { transform:none !important; padding:3mm 5mm !important; gap:2mm !important; }
        .premios-diploma-modelo1 .d1-cabecera { padding-left:14% !important; }
        .premios-diploma-modelo1 .d1-club { font-size:25pt !important; line-height:1.08 !important; }
        .premios-diploma-modelo1 .d1-sub { font-size:14pt !important; margin-top:1mm !important; }
        .premios-diploma-modelo1 .d1-contenido { padding:1mm 10% !important; gap:3mm !important; }
        .premios-diploma-modelo1 .d1-encabezado-contenido { font-size:21pt !important; }
        .premios-diploma-modelo1 .d1-columna-principal { gap:3mm !important; padding:0 !important; }
        .premios-diploma-modelo1 .d1-titulo { font-size:29pt !important; }
        .premios-diploma-modelo1 .d1-intro, .premios-diploma-modelo1 .d1-mensaje { font-size:15pt !important; line-height:1.15 !important; }
        .premios-diploma-modelo1 .d1-cinta { width:90% !important; font-size:32pt !important; padding:3mm 4mm !important; }
        .premios-diploma-modelo1 .d1-categoria { font-size:21pt !important; }
        .premios-diploma-modelo1 .d1-temporada { font-size:17pt !important; }
        .premios-diploma-modelo1 .d1-fecha { font-size:13pt !important; }
        .premios-diploma-modelo1 .d1-reconocimientos { font-size:12pt !important; }
        .premios-diploma-modelo1 .d1-premio-item { font-size:11pt !important; }
        .premios-diploma-modelo1 .d1-firmas { font-size:15pt !important; }
        .premios-diploma-modelo1 .d1-bandas { width:29% !important; height:18% !important; }
        .premios-diploma-modelo1 .d1-laurel { width:10% !important; }
        /* Mantener una única página física, sin unidades de viewport en impresión. */
        @media print {
          @page { size:A4 portrait; margin:0; }
          body .premios-diploma-print {
            position:absolute !important; inset:0 !important;
            width:210mm !important; height:297mm !important;
            overflow:hidden !important;
            break-inside:avoid !important;
          }
          body .premios-diploma-modelo1 .d1-hoja {
            width:297mm !important; height:210mm !important;
            left:210mm !important; top:0 !important;
            padding:2mm !important;
          }
          body .premios-diploma-modelo1 .d1-cabecera { padding-right:12% !important; }
          body .premios-diploma-modelo1 .d1-firmas { width:68% !important; }
        }
      
        /* Ajuste final exclusivo de impresión: dimensiones físicas y tipografía estable. */
        body .premios-diploma-modelo1 .d1-cabecera { flex:0 0 17% !important; height:17% !important; padding:0 9% 0 15% !important; }
        body .premios-diploma-modelo1 .d1-club { font-size:23pt !important; letter-spacing:0 !important; }
        body .premios-diploma-modelo1 .d1-bandas.arriba { width:21% !important; height:12% !important; }
        body .premios-diploma-modelo1 .d1-contenido { flex:1 1 0 !important; justify-content:center !important; gap:3mm !important; padding:2mm 10% !important; }
        body .premios-diploma-modelo1 .d1-firmas { flex:0 0 13% !important; width:78% !important; font-size:12pt !important; }
        body .premios-diploma-modelo1 .d1-firma { font-size:12pt !important; line-height:1.2 !important; padding-bottom:0 !important; }
        body .premios-diploma-modelo1 .d1-reconocimientos { font-size:12pt !important; }
        body .premios-diploma-modelo1 .d1-premio-item { font-size:11pt !important; }
        body .premios-diploma-modelo1 .d1-cinta { font-size:28pt !important; width:84% !important; }
      </style></head><body></body></html>`);
    printWindow.document.close();
    printWindow.document.body.appendChild(hoja);
    // El ajuste de escala de pantalla no se hereda en el PDF.
    const marcoImpresion = hoja.querySelector('.d1-marco');
    if (marcoImpresion) marcoImpresion.removeAttribute('style');

    const prepararImpresion = async () => {
      const imagenes = Array.from(printWindow.document.images);
      await Promise.all(imagenes.map(img => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
      if (printWindow.document.fonts?.ready) await printWindow.document.fonts.ready;
      printWindow.requestAnimationFrame(() => {
        printWindow.focus();
        printWindow.print();
      });
    };
    printWindow.onload = prepararImpresion;
    // Si el documento ya terminó de cargar antes de asignar onload, no se queda esperando.
    if (printWindow.document.readyState === 'complete') prepararImpresion();
    printWindow.onafterprint = () => printWindow.close();
  };
  const temporadasDiploma = [...new Set((jugadorDiploma?.premios || []).map(p => String(p.temporada || '').trim()).filter(Boolean))];
  const temporadaDiploma = temporadasDiploma.join(' · ') || temporadaActual;
  const fechaEmisionDiploma = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const identidadDiploma = JSON.stringify([jugadorDiploma?.categoria || '', temporadaDiploma, ...(jugadorDiploma?.premios || []).map(p=>String(p.id || p.playerKey || p.jugadorId || '')).sort()]);
  const [numeroDiploma, setNumeroDiploma] = useState('');
  useEffect(()=>{
    let vigente=true;
    setNumeroDiploma('');
    if(jugadorDiploma && globalThis.crypto?.subtle){
      globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(identidadDiploma)).then(buffer=>{
        if(vigente)setNumeroDiploma('ALT-'+Array.from(new Uint8Array(buffer).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase());
      }).catch(()=>{});
    }
    return ()=>{vigente=false;};
  },[jugadorDiploma,identidadDiploma]);
  const categoriaFirma = String(jugadorDiploma?.categoria || '');
  const nombresPremiosDiploma = (jugadorDiploma?.premios || []).map(p => nombrePremio(p).nombre);
  const listaPremiosDiploma = nombresPremiosDiploma.length ? nombresPremiosDiploma : ['Reconocimiento del club'];

  useEffect(() => {
    if (!jugadorDiploma) return undefined;
    const hoja = diplomaHojaRef.current;
    const marco = hoja?.querySelector('.d1-marco');
    if (!hoja || !marco) return undefined;
    let frame = 0;
    const ajustar = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => ajustarMarcoDiploma(marco));
    };
    ajustar();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ajustar) : null;
    observer?.observe(hoja);
    window.addEventListener('resize', ajustar);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', ajustar);
    };
  }, [jugadorDiploma, listaPremiosDiploma.join('|')]);

  return (
    <section className="premios-panel-adaptable" style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:11,marginTop:14}}>
      {soloVitrina ? <><SuperacionPersonal registros={registros}/><LegadoAltamira registros={registros} personal/><HistoriaPersonalAltamira registros={registros} abrirPremio={setPremioAbierto}/><ADNPersonalAltamira registros={registros}/><CaminoCampeonAltamira/><VestuarioSuenos/><LeyendaFamiliaAltamira registros={registros}/><InsigniasFidelidad registros={registros}/><TrofeosLegendariosPersonales registros={registros}/><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,130px),1fr))',gap:12}}>{registros.filter(p=>!p.archivado).map(p=>{const info=nombrePremio(p);return <button key={p.id} type="button" onClick={()=>setPremioAbierto(p)} style={{border:'1px solid #caaa35',borderRadius:14,padding:14,textAlign:'center',background:'#102b4e',color:'#fff'}}><span style={{display:'block',fontSize:42}}>{info.icono}</span><strong style={{color:'#f4d36a'}}>{info.nombre}</strong><p>{p.motivo}</p><small>{p.temporada}</small></button>})}</div>{jugadores.map(j=><button key={j.key} type="button" className="btn-primary" onClick={()=>setJugadorDiploma(j)}>Ver diploma</button>)}</> : null}

      <style>{`
        /* Adaptación táctil de las fichas y controles; no afecta al diseño del diploma. */
        @media screen {
          .premios-panel-adaptable { min-width:0; max-width:100%; }
          .premios-panel-adaptable > :not(.premios-panel-diploma) { min-width:0; max-width:100%; box-sizing:border-box; }
          .premios-panel-adaptable :is(.premios-no-print,.premios-ficha-jugador,.premios-historial-fila) { min-width:0; overflow-wrap:anywhere; }
          .premios-panel-adaptable :is(.premios-no-print,.premios-ficha-jugador,.premios-historial-fila) :is(button,input:not([type=checkbox]):not([type=radio]),select,textarea) { min-width:0; max-width:100%; min-height:44px; box-sizing:border-box; }
          .premios-panel-adaptable :is(.premios-no-print,.premios-ficha-jugador,.premios-historial-fila) :is(button,summary) { white-space:normal; overflow-wrap:anywhere; touch-action:manipulation; }
          html body .premios-panel-adaptable .premios-ficha-jugador button.btn-rsvp.premios-no-print { min-height:44px !important; white-space:normal !important; }
          html body #root .premios-panel-adaptable .premios-ficha-jugador details.premios-no-print > summary {color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;}
          .premios-panel-adaptable .premios-no-print :is(button,summary,a,input,select,textarea):focus-visible { outline:2px solid #f4d36a; outline-offset:2px; }
        }
        /* Estilo corporativo de las tarjetas de reconocimientos, independiente del diploma. */
        @media screen {
          html body #root .premios-panel-claro .premios-ficha-jugador.premios-ficha-jugador,
          html body #root .premios-panel-claro .premios-estado-sincronizacion.premios-estado-sincronizacion,
          html body #root .premios-categoria-familia.premios-categoria-familia {
            background:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; border:1px solid #caaa35 !important; border-radius:8px !important; color:#fff !important; -webkit-text-fill-color:#fff !important;
          }
          html body #root .premios-panel-claro .premios-ficha-jugador.premios-ficha-jugador :is(div,strong,span),
          html body #root .premios-panel-claro .premios-estado-sincronizacion.premios-estado-sincronizacion *,
          html body #root .premios-categoria-familia.premios-categoria-familia * {
            background:transparent !important; color:#fff !important; -webkit-text-fill-color:#fff !important; opacity:1 !important;
          }
          html body #root .premios-panel-claro .premios-ficha-jugador.premios-ficha-jugador .premios-ficha-dorado,
          html body #root .premios-categoria-familia.premios-categoria-familia div > span {
            color:#caaa35 !important; -webkit-text-fill-color:#caaa35 !important;
          }
        }
        /* Texto negro en todas las fichas individuales de reconocimiento. */
        .premios-ficha-jugador, .premios-ficha-jugador * { color: #111827 !important; }
        /* Ver diploma: contraste forzado también en el texto interno y en Android/WebKit. */
        html body .premios-ficha-jugador button.btn-rsvp.premios-no-print,
        html body .premios-ficha-jugador button.btn-rsvp.premios-no-print *,
        html body .premios-ficha-jugador button.btn-rsvp.premios-no-print::before,
        html body .premios-ficha-jugador button.btn-rsvp.premios-no-print::after {
          display:inline-flex !important; visibility:visible !important; opacity:1 !important;
          background:#102b4e !important; color:#ffffff !important; -webkit-text-fill-color:#ffffff !important;
          border:1px solid #caaa35 !important; text-shadow:none !important;
        }
        html body .premios-ficha-jugador button.btn-rsvp.premios-no-print {
          align-items:center !important; justify-content:center !important; min-height:34px !important;
          padding:7px 11px !important; white-space:nowrap !important; font-weight:700 !important;
        }
        /* Texto negro en cada reconocimiento retirado del historial. */
        .premios-reconocimiento-retirado, .premios-reconocimiento-retirado * { color: #111827 !important; }
        /* Historial: panel azul corporativo, fichas gris muy claro, contornos dorados y todo el texto negro puro. */
        .premios-historial-panel { background:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; border:1px solid #caaa35 !important; }
        .premios-historial-panel { color:#ffffff !important; -webkit-text-fill-color:#ffffff !important; }
        .premios-historial-panel > strong, .premios-historial-panel > p { color:#ffffff !important; -webkit-text-fill-color:#ffffff !important; opacity:1 !important; text-shadow:none !important; }
        .premios-historial-panel .premios-historial-fila { background:radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; border:1px solid #caaa35 !important; border-radius:8px !important; color:#ffffff !important; }
        .premios-historial-panel .premios-historial-fila, .premios-historial-panel .premios-historial-fila * { color:#ffffff !important; -webkit-text-fill-color:#ffffff !important; opacity:1 !important; text-shadow:none !important; }
        .premios-historial-panel .premios-historial-fila .premios-historial-nombre { color:#caaa35 !important; -webkit-text-fill-color:#caaa35 !important; }

        /* Texto negro y legible en todo el bloque de estado de sincronización. */
        .premios-estado-sincronizacion, .premios-estado-sincronizacion * { color: #111827 !important; }
        /* Contraste del bloque explicativo final de Premios. */
        .medallas-club-section > .card:last-child { background: radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%) !important; color: #ffffff !important; border: 1px solid rgba(202,170,53,.65) !important; }
        .medallas-club-section > .card:last-child li { color: #ffffff !important; }
        .medallas-club-section > .card:last-child p { color: #e2e8f0 !important; }
        .premios-diploma-hoja { position:relative; width:100%; aspect-ratio:297 / 210; min-height:560px; box-sizing:border-box; overflow:hidden; padding:2.5%; background:#fffdf7; color:#102b4e; border:5px double #caaa35; box-shadow:inset 0 0 0 5px #fffdf7,inset 0 0 0 6px #dfc77c; }
        .premios-diploma-marco { height:100%; min-height:0; box-sizing:border-box; border:1px solid #dfc77c; padding:2.2%; display:flex; flex-direction:column; align-items:center; justify-content:space-between; position:relative; }
        .premios-diploma-ornamento { color:#b18b2d; letter-spacing:8px; font-size:12px; line-height:1; }
        .premios-diploma-laureles { width:100%; max-width:440px; height:auto; display:block; }
        .premios-diploma-nombre { font-family:Georgia,serif; font-size:clamp(22px,3.2vw,38px); line-height:1.12; color:#9a7a18; font-weight:700; overflow-wrap:anywhere; }
        .premios-diploma-lista { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px 18px; width:90%; max-width:900px; margin:8px auto; text-align:left; }
        .premios-diploma-premio { font-size:clamp(9px,1vw,12px); color:#102b4e; padding:3px 0; border-bottom:1px solid #eadfbf; break-inside:avoid; }
        /* Modelo 1 elegido: diploma clásico blanco, azul marino y oro. */
        .premios-diploma-modelo1 { width:100%; max-width:1100px; margin:0 auto; }
        .premios-diploma-modelo1 .d1-hoja { position:relative; isolation:isolate; overflow:hidden; width:100%; height:auto; aspect-ratio:297/210; min-height:0; box-sizing:border-box; padding:2.2%; background:#fff; color:#102b4e; border:5px double #caaa35; box-shadow:inset 0 0 0 5px #fff,inset 0 0 0 7px #dfc77c; }
        .premios-diploma-modelo1 .d1-marco { position:relative; z-index:2; width:100%; height:100%; min-height:0; box-sizing:border-box; border:1px solid #d8bd68; display:flex; flex-direction:column; align-items:center; justify-content:flex-start; gap:1%; padding:1% 2%; text-align:center; overflow:hidden; transform-origin:top center; }
        .premios-diploma-modelo1 .d1-cabecera { position:relative; z-index:3; width:100%; height:14%; min-height:0; flex:0 0 14%; display:flex; align-items:center; justify-content:center; padding-left:15%; box-sizing:border-box; }
        .premios-diploma-modelo1 .d1-escudo { position:absolute; z-index:4; left:0; top:50%; transform:translateY(-50%); display:block; width:13%; height:90%; max-width:none; max-height:90%; object-fit:contain; object-position:center; }
        .premios-diploma-modelo1 .d1-club { font-family:Georgia,serif; font-weight:700; color:#102b4e; font-size:clamp(17px,3vw,36px); line-height:1.08; letter-spacing:.5px; }
        .premios-diploma-modelo1 .d1-sub { font-family:Georgia,serif; color:#102b4e; font-size:clamp(12px,1.8vw,22px); margin-top:7px; letter-spacing:1px; }
        .premios-diploma-modelo1 .d1-separador { display:flex; align-items:center; justify-content:center; gap:12px; color:#caaa35; font-size:25px; line-height:1; width:65%; margin:4px auto; }
        .premios-diploma-modelo1 .d1-separador:before,.premios-diploma-modelo1 .d1-separador:after { content:""; height:2px; flex:1; background:linear-gradient(90deg,#caaa35,#9a7415); }
        .premios-diploma-modelo1 .d1-titulo { font-family:Georgia,serif; color:#102b4e; font-weight:700; font-size:clamp(26px,4.7vw,57px); font-style:italic; line-height:1.05; margin:2px 0 6px; }
        .premios-diploma-modelo1 .d1-intro { font-family:Georgia,serif; font-size:clamp(12px,2vw,24px); color:#102b4e; margin:0 0 8px; }
        .premios-diploma-modelo1 .d1-cinta { position:relative; width:78%; margin:5px auto 8px; padding:10px 12px; box-sizing:border-box; background:linear-gradient(105deg,#98600c 0%,#eac15a 9%,#fff0ae 28%,#f8da7a 56%,#c58a17 85%,#f7d67d 96%,#a36b12); border:3px solid #c49732; border-radius:12% / 25%; box-shadow:inset 0 0 0 1px #fff0b1,0 2px 4px #8d6a1b80; color:#102b4e; font-family:Georgia,serif; font-style:italic; font-weight:700; font-size:clamp(22px,4.4vw,48px); line-height:1.05; overflow-wrap:anywhere; }
        .premios-diploma-modelo1 .d1-cinta:before,.premios-diploma-modelo1 .d1-cinta:after { content:""; position:absolute; z-index:-1; top:12px; width:9%; height:calc(100% - 24px); background:linear-gradient(135deg,#102b4e,#244c78,#091a32); box-shadow:inset 0 0 0 1px #d6aa46; }
        .premios-diploma-modelo1 .d1-cinta:before { left:-8%; clip-path:polygon(0 0,100% 0,72% 50%,100% 100%,0 100%,28% 50%); }
        .premios-diploma-modelo1 .d1-cinta:after { right:-8%; clip-path:polygon(0 0,100% 0,72% 50%,100% 100%,0 100%,28% 50%); transform:scaleX(-1); }
        .premios-diploma-modelo1 .d1-categoria { font-family:Georgia,serif; color:#102b4e; font-size:clamp(19px,3vw,34px); font-style:italic; font-weight:700; margin:0 0 5px; }
        .premios-diploma-modelo1 .d1-mensaje { font-family:Georgia,serif; color:#102b4e; font-size:clamp(12px,2vw,22px); margin:0; }
        .premios-diploma-modelo1 .d1-temporada { font-family:Georgia,serif; color:#102b4e; font-size:clamp(15px,2.4vw,28px); margin:2px 0 0; }
        .premios-diploma-modelo1 .d1-reconocimientos { width:94%; max-width:94%; margin:2px auto 0; color:#102b4e; font-family:Georgia,serif; font-size:clamp(7px,.9vw,11px); line-height:1.08; overflow-wrap:anywhere; word-break:normal; text-align:left; flex-shrink:0; }
        .premios-diploma-modelo1 .d1-reconocimientos-titulo { display:block; text-align:center; margin-bottom:2px; }
        .premios-diploma-modelo1 .d1-lista-reconocimientos { display:grid; grid-template-columns:minmax(0,1fr); gap:1px 9px; width:100%; }
        .premios-diploma-modelo1 .d1-premio-item { min-width:0; overflow-wrap:anywhere; break-inside:avoid; page-break-inside:avoid; }
        .premios-diploma-modelo1 .d1-fecha { margin-top:3px; color:#102b4e; font-family:Georgia,serif; font-size:clamp(10px,1.2vw,14px); }

        .premios-diploma-modelo1 .d1-firmas { display:flex; flex:0 0 7%; min-height:0; align-items:center; justify-content:space-around; gap:20px; width:82%; margin:0; color:#102b4e; font-family:Georgia,serif; font-size:clamp(8px,1.1vw,14px); }
        .premios-diploma-modelo1 .d1-firma { width:38%; padding-bottom:12px; }

        /* Vista adaptable: el diploma nunca fuerza un ancho mínimo en móviles. */
        .premios-diploma-modelo1 { width:100%; max-width:100%; min-width:0; overflow:visible; }
        .premios-diploma-modelo1 .d1-hoja { width:100%; max-width:100%; min-width:0; }
        /* Diploma en una sola columna, sin panel lateral de reconocimientos. */
        .premios-diploma-modelo1 .d1-contenido {
          display:flex !important; flex-direction:column !important;
          justify-content:center !important; align-items:center !important;
          gap:clamp(3px,.65vh,8px) !important;
          flex:1 1 0 !important; min-width:0 !important; min-height:0 !important;
          overflow:hidden !important; padding:.5% 7% !important;
          box-sizing:border-box !important; text-align:center !important;
        }
        .premios-diploma-modelo1 .d1-encabezado-contenido {
          min-width:0; width:100%; flex:0 0 auto; text-align:center; color:#102b4e;
          font-family:Georgia,serif; font-weight:700; font-size:clamp(13px,1.55vw,20px);
          line-height:1.1; padding:1px 0 3px;
        }
        .premios-diploma-modelo1 .d1-columna-principal {
          min-width:0; min-height:0; width:100%; height:auto; flex:0 0 auto;
          display:flex; flex-direction:column; justify-content:center; align-items:center;
          gap:clamp(3px,.55vh,7px); text-align:center; overflow:visible; padding:0 2%;
          box-sizing:border-box;
        }
        .premios-diploma-modelo1 .d1-columna-reconocimientos {
          min-width:0; min-height:0; width:100%; height:auto; flex:0 0 auto;
          display:flex; justify-content:center; align-items:center; text-align:center;
          overflow:visible; border-left:0; border-top:1px solid rgba(202,170,53,.65);
          padding:1.5% 2% 0; box-sizing:border-box;
        }
        .premios-diploma-modelo1 .d1-titulo { font-size:clamp(18px,2.15vw,25px) !important; line-height:1.08 !important; margin:0 !important; }
        .premios-diploma-modelo1 .d1-intro { font-size:clamp(11px,1.05vw,13px) !important; line-height:1.15 !important; margin:0 !important; }
        .premios-diploma-modelo1 .d1-cinta { width:92% !important; padding:7px 10px !important; margin:2px auto !important; font-size:clamp(20px,2.5vw,30px) !important; line-height:1.08 !important; text-align:center !important; }
        .premios-diploma-modelo1 .d1-categoria { font-size:clamp(15px,1.55vw,19px) !important; line-height:1.1 !important; margin:0 !important; text-align:center !important; }
        .premios-diploma-modelo1 .d1-mensaje { font-size:clamp(11px,1.05vw,13px) !important; line-height:1.15 !important; margin:0 !important; text-align:center !important; }
        .premios-diploma-modelo1 .d1-temporada { font-size:clamp(12px,1.2vw,15px) !important; line-height:1.1 !important; margin:0 !important; text-align:center !important; }
        .premios-diploma-modelo1 .d1-fecha { font-size:clamp(10px,.9vw,11px) !important; line-height:1.1 !important; margin:0 !important; text-align:center !important; }
        .premios-diploma-modelo1 .d1-reconocimientos {
          width:100% !important; max-width:100% !important; max-height:100%; min-height:0; overflow:hidden;
          margin:0 auto !important; color:#102b4e; font-size:clamp(9px,.78vw,11px) !important;
          line-height:1.12 !important; text-align:center !important; flex-shrink:1 !important;
        }
        .premios-diploma-modelo1 .d1-reconocimientos-titulo { display:block; text-align:center; margin:0 0 6px !important; font-size:1.12em; }
        .premios-diploma-modelo1 .d1-lista-reconocimientos {
          display:grid; grid-template-columns:minmax(0,1fr) !important;
          gap:3px 8px !important; width:100%; text-align:left; align-content:center;
        }
        .premios-diploma-modelo1 .d1-premio-item {
          min-width:0; overflow-wrap:anywhere; word-break:normal; font-size:inherit !important;
          line-height:1.12 !important; break-inside:avoid; page-break-inside:avoid;
        }
        .premios-diploma-modelo1 .d1-firmas { flex:0 0 7%; font-size:clamp(11px,1.1vw,14px); }
                .premios-diploma-modelo1 .d1-bandas { position:absolute; z-index:1; pointer-events:none; width:30%; height:16%; }
        .premios-diploma-modelo1 .d1-bandas.arriba { right:0; top:0; border-radius:0 0 0 100%; background:linear-gradient(145deg,#0b2445 0 24%,#d7a51d 25% 31%,#f9d65b 32% 42%,#fff 43%); }
        .premios-diploma-modelo1 .d1-bandas.abajo { left:0; bottom:0; border-radius:0 100% 0 0; background:linear-gradient(325deg,#0b2445 0 24%,#d7a51d 25% 31%,#f9d65b 32% 42%,#fff 43%); }
        .premios-diploma-modelo1 .d1-laurel { position:absolute; z-index:1; top:25%; width:13%; height:49%; opacity:.95; }
        .premios-diploma-modelo1 .d1-laurel.izq { left:1.5%; }
        .premios-diploma-modelo1 .d1-laurel.der { right:1.5%; transform:scaleX(-1); }
        @media print {
          @page { size: A4 landscape; margin: 0; }
          html, body, #root {
            width: 297mm !important; height: 210mm !important; min-height: 0 !important;
            margin: 0 !important; padding: 0 !important; overflow: hidden !important;
            background: #ffffff !important;
          }
          body * { visibility: hidden !important; }
          .premios-panel-diploma, .premios-panel-diploma * { visibility: visible !important; }
          .premios-panel-diploma {
            display: block !important; position: static !important;
            width: 297mm !important; height: 210mm !important; max-width: none !important;
            min-height: 0 !important; margin: 0 !important; padding: 0 !important;
            border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
            overflow: hidden !important; background: #ffffff !important;
            page-break-after: avoid !important; break-after: avoid-page !important;
          }
          .premios-diploma-print {
            display: block !important; position: fixed !important; inset: 0 !important;
            width: 297mm !important; height: 210mm !important; max-height: 210mm !important;
            margin: 0 !important; padding: 0 !important; overflow: hidden !important;
            box-sizing: border-box !important; page-break-inside: avoid !important; break-inside: avoid !important;
          }
          .premios-diploma-modelo1 .d1-hoja {
            display: block !important; position: relative !important;
            width: 297mm !important; height: 210mm !important; max-width: none !important;
            min-height: 0 !important; aspect-ratio: auto !important;
            margin: 0 !important; padding: 5mm !important; box-sizing: border-box !important;
            overflow: hidden !important; border: 2mm double #caaa35 !important;
            print-color-adjust: exact !important; -webkit-print-color-adjust: exact !important;
            page-break-inside: avoid !important; break-inside: avoid !important;
          }
          .premios-diploma-modelo1 .d1-marco { height: 100% !important; min-height: 0 !important; padding: 4mm 7mm !important; box-sizing: border-box !important; }

          .premios-diploma-modelo1 .d1-cabecera { flex:0 0 14% !important; height:14% !important; min-height:0 !important; }
          .premios-diploma-modelo1 .d1-contenido {
            display:flex !important; flex-direction:column !important;
            justify-content:center !important; align-items:center !important;
            gap:2mm !important; flex:1 1 0 !important;
            min-width:0 !important; min-height:0 !important;
            overflow:hidden !important; padding:1mm 12mm !important;
            box-sizing:border-box !important; text-align:center !important;
          }
          .premios-diploma-modelo1 .d1-encabezado-contenido { width:100% !important; flex:0 0 auto !important; text-align:center !important; font-size:15pt !important; line-height:1.1 !important; padding:1mm 0 2mm !important; }
          .premios-diploma-modelo1 .d1-columna-principal { min-width:0 !important; min-height:0 !important; width:100% !important; height:auto !important; flex:0 0 auto !important; display:flex !important; flex-direction:column !important; justify-content:center !important; align-items:center !important; gap:2mm !important; text-align:center !important; overflow:visible !important; padding:0 2% !important; box-sizing:border-box !important; }
          .premios-diploma-modelo1 .d1-columna-reconocimientos { min-width:0 !important; min-height:0 !important; width:100% !important; height:auto !important; flex:0 0 auto !important; display:flex !important; justify-content:center !important; align-items:center !important; text-align:center !important; overflow:visible !important; border-left:0 !important; border-top:0.3mm solid rgba(202,170,53,.65) !important; padding:1.5mm 2mm 0 !important; box-sizing:border-box !important; }
          .premios-diploma-modelo1 .d1-titulo { font-size:19pt !important; line-height:1 !important; margin:0 !important; }
          .premios-diploma-modelo1 .d1-intro { font-size:9pt !important; margin:0 !important; }
          .premios-diploma-modelo1 .d1-cinta { width:78% !important; font-size:23pt !important; padding:2mm 3mm !important; margin:1mm auto !important; }
          .premios-diploma-modelo1 .d1-categoria { font-size:14pt !important; margin:0 !important; }
          .premios-diploma-modelo1 .d1-mensaje { font-size:9pt !important; margin:0 !important; }
          .premios-diploma-modelo1 .d1-temporada { font-size:11pt !important; margin:0 !important; }
          .premios-diploma-modelo1 .d1-reconocimientos { width:100% !important; max-width:100% !important; font-size:7pt !important; line-height:1.12 !important; margin:0 auto !important; text-align:center !important; }
          .premios-diploma-modelo1 .d1-premio-item { font-size:6.5pt !important; line-height:1.12 !important; text-align:center !important; }
          .premios-diploma-modelo1 .d1-lista-reconocimientos { grid-template-columns:minmax(0,1fr) !important; gap:1mm 3mm !important; text-align:center !important; justify-items:center !important; }
          .premios-diploma-modelo1 .d1-fecha { font-size:8pt !important; margin:0 !important; }
          .premios-diploma-modelo1 .d1-firmas { flex:0 0 15% !important; font-size:10pt !important; }
          .premios-diploma-modelo1 .d1-reconocimientos { width:100% !important; max-width:100% !important; font-size:7pt !important; line-height:1.12 !important; }
          .premios-diploma-modelo1 .d1-lista-reconocimientos { grid-template-columns:minmax(0,1fr) !important; gap:1mm 2mm !important; }
          .premios-no-print { display: none !important; visibility: hidden !important; }
        }
        @media screen and (max-width:640px) {
          .premios-diploma-modelo1 { width:100%; max-width:100%; }
          .premios-diploma-modelo1 .d1-hoja { width:100%; min-height:0; height:auto; aspect-ratio:297/210; padding:2.2%; }
          .premios-diploma-modelo1 .d1-marco { height:100%; min-height:0; padding:2% 3%; }
          .premios-diploma-modelo1 .d1-cabecera { height:18%; min-height:18%; flex-basis:18%; padding-left:17%; }
          .premios-diploma-modelo1 .d1-escudo { width:13%; height:90%; max-height:90%; }
          .premios-diploma-modelo1 .d1-club { font-size:clamp(9px,3.2vw,18px); }
          .premios-diploma-modelo1 .d1-sub { font-size:clamp(7px,2.1vw,12px); margin-top:2px; }
          .premios-diploma-modelo1 .d1-contenido { flex-direction:column !important; gap:2px !important; padding:0 5% !important; }
          .premios-diploma-modelo1 .d1-encabezado-contenido { font-size:clamp(7px,1.8vw,10px) !important; padding:0 0 2px !important; }
          .premios-diploma-modelo1 .d1-columna-principal { gap:2px !important; padding:0 1% !important; }
          .premios-diploma-modelo1 .d1-titulo { font-size:clamp(10px,3vw,18px) !important; line-height:1.02 !important; }
          .premios-diploma-modelo1 .d1-intro { font-size:clamp(7px,1.8vw,10px) !important; line-height:1.05 !important; }
          .premios-diploma-modelo1 .d1-cinta { width:96% !important; padding:3px 4px !important; margin:1px auto !important; font-size:clamp(10px,3.2vw,18px) !important; line-height:1.02 !important; }
          .premios-diploma-modelo1 .d1-categoria { font-size:clamp(9px,2.6vw,15px) !important; line-height:1.02 !important; }
          .premios-diploma-modelo1 .d1-mensaje { font-size:clamp(7px,1.8vw,10px) !important; line-height:1.05 !important; }
          .premios-diploma-modelo1 .d1-temporada { font-size:clamp(8px,2vw,12px) !important; }
          .premios-diploma-modelo1 .d1-fecha { font-size:clamp(7px,1.6vw,10px) !important; }
          .premios-diploma-modelo1 .d1-reconocimientos { font-size:clamp(6px,1.55vw,9px) !important; line-height:1.05 !important; }
          .premios-diploma-modelo1 .d1-reconocimientos-titulo { margin-bottom:2px !important; }
          .premios-diploma-modelo1 .d1-lista-reconocimientos { grid-template-columns:minmax(0,1fr) !important; gap:1px 3px !important; }
          .premios-diploma-modelo1 .d1-firmas { font-size:clamp(7px,1.8vw,10px) !important; }
        }
        @media screen and (max-width:640px) { .premios-diploma-hoja { min-height:480px; aspect-ratio:auto; padding:10px; } .premios-diploma-marco { padding:12px 8px; } .premios-diploma-lista { grid-template-columns:repeat(2,minmax(0,1fr)); width:96%; gap:4px 10px; } }
        /* En pantalla, el diploma debe ajustarse al ancho real de la app.
           Las reglas de impresión A4 apaisada permanecen independientes. */
        @media screen {
          .premios-panel-diploma {
            display:block !important;
            width:100% !important;
            max-width:100% !important;
            min-width:0 !important;
            box-sizing:border-box !important;
            justify-self:stretch !important;
            align-self:stretch !important;
            grid-column:1 / -1 !important;
            overflow:hidden !important;
          }
          .premios-panel-diploma > .premios-diploma-print,
          .premios-panel-diploma .premios-diploma-modelo1,
          .premios-panel-diploma .premios-diploma-modelo1 .d1-hoja {
            display:block !important;
            width:100% !important;
            max-width:100% !important;
            min-width:0 !important;
            margin-left:0 !important;
            margin-right:0 !important;
            box-sizing:border-box !important;
          }
          .premios-panel-diploma .premios-diploma-modelo1 .d1-hoja {
            aspect-ratio:297 / 210 !important;
            height:auto !important;
          }
        }
      `}</style>
      {!soloVitrina && <>
{['todas','premios-gestion'].includes(vistaPremios) && <>
      <section className="card" style={{padding:13,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',border:'1px solid rgba(202,170,53,.7)',color:'#fff'}}>
        <strong className="premios-texto-dorado" style={{color:'#f4d36a'}}>🏆 Resumen de temporada · {temporada === 'todas' ? 'Todas las temporadas' : temporadaActual}</strong>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(105px,1fr))',gap:8,marginTop:10}}>
          {[['Premios activos',activos.length],['Jugadores reconocidos',jugadores.length],['Categorías',totalCategorias],['Premios retirados',retirados.length]].map(([label,value]) =>
            <div key={label} style={{padding:9,borderRadius:9,background:'rgba(255,255,255,.1)'}}>
              <span style={{fontSize:10,color:'#dbeafe'}}>{label}</span>
              <strong style={{display:'block',fontSize:22,color:'#fff'}}>{value}</strong>
            </div>
          )}
        </div>
        <p style={{fontSize:10,color:'#dbeafe',margin:'9px 0 0'}}>Los reconocimientos se muestran como agradecimientos individuales; no se establece una competición entre compañeros.</p>
      </section>

</>}
{['todas','premios-reconocimientos'].includes(vistaPremios) && <>
      <LegadoAltamira registros={premiosFiltrados}/>
      <ReconocimientosPeriodo registros={premiosFiltrados} abrirPremio={setPremioAbierto}/>
      <PodioJornada registros={premiosFiltrados} abrirPremio={setPremioAbierto}/>
      <TrofeoVestuario registros={premiosFiltrados} abrirPremio={setPremioAbierto}/>
</>}
      {['todas','premios-gala'].includes(vistaPremios)&&<GalaAnualAltamira registros={premiosFiltrados} temporadaActual={temporadaActual} abrirPremio={setPremioAbierto}/>}
{['todas','premios-gestion'].includes(vistaPremios) && <>
      <section className="card premios-panel-claro" style={{padding:13,background:'#fff',color:'#111827'}}>
        <strong>📡 Estado de sincronización de premios</strong>
        <div className="premios-estado-sincronizacion" style={{padding:10,borderRadius:9,background:'#f1f5f9',fontSize:11,color:'#111827'}}>
          <strong>Último cálculo automático registrado en este dispositivo:</strong>
          <div style={{marginTop:4}}>{ultimaActualizacion ? formatoFecha(ultimaActualizacion) + ' · ' + (fechaSegura(ultimaActualizacion)?.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}) || '') : 'Todavía no consta una fecha local de cálculo.'}</div>
          <div style={{marginTop:5,color:'#64748b'}}>Premios leídos: {premiosTodos.length} · Automáticos: {automaticas.length} · Manuales: {registros.length}</div>
        </div>
      </section>

      <section className="card premios-panel-claro premios-categoria-familia" style={{padding:13,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',color:'#ffffff',border:'1px solid #caaa35'}}>
        <strong style={{color:'#ffffff'}}>🧩 Reconocimientos por categoría y familia</strong>
        {familias.length ? <div style={{display:'grid',gap:7,marginTop:9}}>
          {familias.map(([familia,total]) => <div key={familia} style={{display:'flex',justifyContent:'space-between',gap:8,fontSize:12,borderBottom:'1px solid rgba(255,255,255,.25)',paddingBottom:6,color:'#ffffff'}}><span style={{color:'#ffffff'}}>{familia}</span><strong style={{color:'#ffffff'}}>{total}</strong></div>)}
        </div> : <p style={{fontSize:11,color:'#ffffff'}}>Todavía no hay reconocimientos activos en esta selección.</p>}
      </section>

</>}
{['todas','premios-fichas'].includes(vistaPremios) && <>
      <section className="card premios-panel-claro" style={{padding:13,background:'#fff',color:'#111827'}}>
        <strong>👥 Fichas individuales de reconocimiento</strong>
        <p style={{fontSize:10,color:'#64748b',margin:'4px 0 8px'}}>Orden alfabético, sin posiciones ni clasificación competitiva.</p>
        {jugadores.length ? <div style={{display:'grid',gap:9}}>
          {jugadores.map(j => <article key={j.key} className="premios-ficha-jugador" style={{padding:10,borderRadius:10,border:'1px solid #dbe3ec',background:'#f8fafc'}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}>
              <div style={{minWidth:0}}><strong className="premios-ficha-dorado" style={{fontSize:13}}>{j.nombre}</strong><div style={{fontSize:10,color:'#64748b'}}>{j.categoria} · {j.premios.length} reconocimiento(s)</div></div>
              <button type="button" className="btn-rsvp premios-no-print" onClick={() => setJugadorDiploma(j)} style={{flexShrink:0,fontSize:10}}>Ver diploma</button>
            </div>
            {j.premios.some(p=>String(p.playerKey||p.jugadorId||'')===j.key&&p.temporada===temporadaActual&&p.categoria===j.categoria)&&<PrestigioPersonal jugador={j} temporadaActual={temporadaActual}/>}
            <div style={{display:'grid',gap:5,marginTop:8}}>
              {j.premios.map(p => { const info=nombrePremio(p); return <div key={p.id} style={{display:'flex',gap:7,alignItems:'center',fontSize:11}}><span style={{fontSize:17}}>{info.icono}</span><span className="premios-ficha-dorado" style={{minWidth:0,flex:1}}>{info.nombre}</span><span style={{color:'#64748b',fontSize:10}}>{p.temporada || '—'}</span></div>; })}
            </div>
          </article>)}
        </div> : <p style={{fontSize:11,color:'#64748b'}}>No hay jugadores reconocidos en esta selección.</p>}
      </section>

</>}
      </>}
      {jugadorDiploma && <section className="card premios-panel-diploma" style={{width:'100%',maxWidth:'100%',minWidth:0,boxSizing:'border-box',overflow:'hidden',padding:14,background:"#fff",color:"#102b4e",border:"2px solid #caaa35"}}>
        <div className="premios-diploma-print premios-diploma-modelo1">
          <div className="d1-hoja" ref={diplomaHojaRef} style={{"--d1-columns": listaPremiosDiploma.length > 20 ? 3 : 2}}>
            {/* Ornamentos independientes del contenido y de las dimensiones de impresión. */}
            <svg aria-hidden="true" focusable="false" viewBox="0 0 1000 707" preserveAspectRatio="none" style={{position:'absolute',inset:0,width:'100%',height:'100%',zIndex:0,pointerEvents:'none'}}>
              <defs>
                <linearGradient id="d1-oro-marco" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#82530e"/><stop offset=".18" stopColor="#fff0b0"/><stop offset=".38" stopColor="#bd861e"/><stop offset=".58" stopColor="#fbe49a"/><stop offset=".82" stopColor="#a47114"/><stop offset="1" stopColor="#f8d77b"/></linearGradient>
                <linearGradient id="d1-azul-marco" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#09192f"/><stop offset=".5" stopColor="#224b77"/><stop offset="1" stopColor="#07162d"/></linearGradient>
                <radialGradient id="d1-marfil"><stop stopColor="#fffefb"/><stop offset=".78" stopColor="#fffaf0"/><stop offset="1" stopColor="#f1e2c6"/></radialGradient>
              </defs>
              <rect width="1000" height="707" fill="url(#d1-marfil)"/>
              <path d="M0 0H1000V707H0Z M15 15H985V692H15Z" fillRule="evenodd" fill="url(#d1-azul-marco)"/>
              <path d="M0 0H275C170 14 66 44 0 110Z M1000 0H725C830 14 934 44 1000 110Z M0 707H330C180 693 60 670 0 590Z M1000 707H670C820 693 940 670 1000 590Z" fill="url(#d1-azul-marco)"/>
              <path d="M0 88Q95 22 275 0M1000 88Q905 22 725 0M0 606Q95 687 330 707M1000 606Q905 687 670 707" fill="none" stroke="url(#d1-oro-marco)" strokeWidth="9"/>
              <rect x="4" y="4" width="992" height="699" fill="none" stroke="url(#d1-oro-marco)" strokeWidth="5"/>
              <rect x="15" y="15" width="970" height="677" fill="none" stroke="#b78a20" strokeWidth="1.5"/>
              {[['0','0',1,1],['1000','0',-1,1],['0','707',1,-1],['1000','707',-1,-1]].map(([x,y,sx,sy])=><g key={x+'-'+y} transform={'translate('+x+' '+y+') scale('+sx+' '+sy+')'} fill="none" stroke="url(#d1-oro-marco)" strokeWidth="2"><path d="M22 78V22H78M29 65V29H65M22 22Q46 34 29 55M22 22Q34 46 55 29"/><path d="M16 16L26 6 36 16 26 26Z" fill="#dfbd64"/></g>)}
            </svg>
            <img className="d1-marca-agua" src="/escudo.png" alt="" aria-hidden="true" style={{position:'absolute',left:'50%',top:'49%',transform:'translate(-50%,-50%)',width:'76%',height:'86%',maxWidth:'none',maxHeight:'none',objectFit:'contain',filter:'grayscale(1) sepia(.8)',opacity:.085,zIndex:1,pointerEvents:'none'}}/>
            <svg className="d1-laurel izq" viewBox="0 0 120 360" aria-hidden="true">
              <defs><linearGradient id="d1-oro-laurel-i" x1="0" x2="1" y1="0" y2=".6"><stop stopColor="#895b10"/><stop offset=".37" stopColor="#ffe99c"/><stop offset=".62" stopColor="#d7a532"/><stop offset="1" stopColor="#9b6811"/></linearGradient></defs>
              <g fill="url(#d1-oro-laurel-i)" stroke="#b68b2a" strokeWidth="1">
                <path d="M104 347C20 310 12 175 59 20" fill="none" strokeWidth="3"/>
                {Array.from({length:8},(_,i)=>{const y=65+i*33,x=24+Math.pow((i-3)/4,2)*27;return <g key={i} transform={'translate('+x+' '+y+') rotate('+(-12+i*4)+')'}><path d="M0 13Q-32 0 -29 -32Q-1 -24 0 13Z"/><path d="M0 13Q29 4 38 -26Q9 -25 0 13Z"/><path d="M0 13L-24 -25M0 13L31 -20" fill="none" stroke="#fff0bc" strokeWidth=".8"/></g>})}
                <path d="M55 48Q40 15 71 1Q79 29 55 48Z"/>
              </g>
            </svg>
            <svg className="d1-laurel der" viewBox="0 0 120 360" aria-hidden="true">
              <defs><linearGradient id="d1-oro-laurel-d" x1="0" x2="1" y1="0" y2=".6"><stop stopColor="#895b10"/><stop offset=".37" stopColor="#ffe99c"/><stop offset=".62" stopColor="#d7a532"/><stop offset="1" stopColor="#9b6811"/></linearGradient></defs>
              <g fill="url(#d1-oro-laurel-d)" stroke="#b68b2a" strokeWidth="1">
                <path d="M104 347C20 310 12 175 59 20" fill="none" strokeWidth="3"/>
                {Array.from({length:8},(_,i)=>{const y=65+i*33,x=24+Math.pow((i-3)/4,2)*27;return <g key={i} transform={'translate('+x+' '+y+') rotate('+(-12+i*4)+')'}><path d="M0 13Q-32 0 -29 -32Q-1 -24 0 13Z"/><path d="M0 13Q29 4 38 -26Q9 -25 0 13Z"/><path d="M0 13L-24 -25M0 13L31 -20" fill="none" stroke="#fff0bc" strokeWidth=".8"/></g>})}
                <path d="M55 48Q40 15 71 1Q79 29 55 48Z"/>
              </g>
            </svg>
            <div className="d1-marco">
              <div className="d1-cabecera">
                <img className="d1-escudo" src="/escudo.png" alt="Escudo oficial C.D. Rafael Altamira Picanya" onLoad={() => ajustarMarcoDiploma(diplomaHojaRef.current?.querySelector(".d1-marco"))} />
                <div>
                  <div className="d1-club">C.D. RAFAEL ALTAMIRA PICANYA</div>
                  <div className="d1-sub">PICANYA · FÚTBOL SALA</div>
                </div>
              </div>
              <div className="d1-contenido" style={{width:"100%",minWidth:0,minHeight:0,position:"relative",zIndex:2,flex:"1 1 auto",overflow:"visible"}}>
                <div className="d1-encabezado-contenido">RECONOCIMIENTO DEL CLUB</div>
                <div className="d1-columna-principal" style={{flexShrink:0}}>
                  <h2 className="d1-titulo">Diploma de reconocimiento</h2>
                  <p className="d1-intro">El C.D. Rafael Altamira Picanya reconoce y agradece a</p>
                  <div className="d1-cinta">{jugadorDiploma.nombre}</div>
                  <div className="d1-categoria">{jugadorDiploma.categoria}</div>
                  <p className="d1-mensaje">Por su esfuerzo, compañerismo y aportación al equipo.</p>
                  <div className="d1-temporada">Temporada: {temporadaDiploma}</div>
                  <div className="d1-fecha">Picanya, {fechaEmisionDiploma}</div>
                </div>
                <div className="d1-columna-reconocimientos" style={{flexShrink:0,overflow:"visible"}}>
                  <div className="d1-reconocimientos"><strong className="d1-reconocimientos-titulo">Reconocimientos</strong><div className="d1-lista-reconocimientos" style={{gridTemplateColumns:"repeat("+Math.min(3,Math.max(1,listaPremiosDiploma.length))+",minmax(0,1fr))",justifyItems:"center"}}>{listaPremiosDiploma.map((premio, indice) => <span className="d1-premio-item" key={indice}>• {premio}</span>)}</div></div>
                </div>
              </div>
              <div className="d1-firmas" style={{alignItems:'center',gap:4,flex:'0 0 15%',minHeight:0,width:'72%',background:'transparent',position:'relative',zIndex:3}}>
                <div className="d1-firma" style={{padding:0,fontSize:"clamp(6px,1.1vw,11px)",boxShadow:"0 -1px 0 #102b4e"}}>Firma del presidente · Directiva</div>
                <div style={{flexShrink:0,width:'clamp(22px,4vw,48px)',aspectRatio:'1',padding:0,boxSizing:'border-box',opacity:1,transform:'none'}}><SelloDiploma /></div>
                <div className="d1-firma" style={{padding:0,fontSize:"clamp(6px,1.1vw,11px)",boxShadow:"0 -1px 0 #102b4e"}}>Firma del entrenador/a · {categoriaFirma}</div>
              </div>
              <div style={{textAlign:'center',fontSize:'clamp(5px,.8vw,9px)',color:'#102b4e',flexShrink:0,position:'relative',zIndex:3,background:'transparent',maxWidth:'72%',overflowWrap:'anywhere'}}>Firmas pendientes de autorización · Nº {numeroDiploma || "Pendiente de generar"}</div>
            </div>
          </div>
        </div>
        <div className="premios-no-print" style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:10}}><button type="button" className="btn-primary" onClick={()=>exportarDiploma(false,true)}>Imprimir / Guardar como PDF</button><button type="button" className="btn-primary" onClick={()=>exportarDiploma(false)}>Descargar diploma</button><button type="button" className="btn-rsvp" onClick={()=>exportarDiploma(true)}>Compartir diploma</button><button type="button" className="btn-rsvp" onClick={() => setJugadorDiploma(null)}>Cerrar diploma</button></div>
      </section>}

      {!soloVitrina && ['todas','premios-reconocimientos','premios-gestion'].includes(vistaPremios) && <><section className="card premios-historial-panel" style={{padding:13,background:'radial-gradient(circle at 85% 15%, rgba(244,211,106,.16), transparent 35%), linear-gradient(135deg,#1d4778 0%,#102b55 68%,#091d37 100%)',border:'1px solid #caaa35',color:'#000000'}}>
        <strong>🕘 Historial de reconocimientos</strong>
        {premiosFiltrados.length ? <div style={{display:'grid',gap:8,marginTop:9}}>
          {[...premiosFiltrados].sort((a,b) => (fechaSegura(b.fecha || b.retiradoEn)?.getTime() || 0) - (fechaSegura(a.fecha || a.retiradoEn)?.getTime() || 0)).map(p => {
            const info=nombrePremio(p);
            return <div role="button" tabIndex={0} onClick={() => setPremioAbierto(p)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPremioAbierto(p); } }} key={p.id} className={`premios-historial-fila ${p.archivado ? 'premios-reconocimiento-retirado' : ''}`} style={{display:'flex',gap:8,alignItems:'flex-start',padding:8}}>
              <span style={{fontSize:19}}>{info.icono}</span>
              <div style={{minWidth:0,flex:1}}>
                <strong style={{fontSize:11,display:'block'}}><span className="premios-historial-nombre">{p.jugadorNombre || p.nombre || 'Jugador/a'}</span> · {info.nombre}</strong>
                <span style={{fontSize:10,color:'#64748b'}}>{p.categoria || 'Sin categoría'} · {p.temporada || 'Temporada no indicada'} · {formatoFecha(p.archivado ? p.retiradoEn || p.fecha : p.fecha)}</span>
                {p.motivo && <span style={{display:'block',fontSize:10,color:'#475569',marginTop:2}}>{p.motivo}</span>}
                {p.archivado && <span style={{display:'block',fontSize:10,color:'#991b1b',fontWeight:700}}>RETIRADO{p.retiradoPor ? ' · ' + p.retiradoPor : ''}</span>}
                {p.archivado === true && p.origen === 'manual' && onEliminarRetirado && <button type="button" disabled={eliminandoRetirado} onKeyDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onEliminarRetirado(p);}} style={{display:'block',marginTop:8,padding:'8px 12px',border:'1px solid #ef4444',borderRadius:8,background:'#b91c1c',color:'#fff',fontSize:12,fontWeight:700}}>🗑️ Eliminar definitivamente</button>}
              </div>
            </div>;
          })}
        </div> : <p style={{fontSize:11,color:'#64748b'}}>El historial aparecerá cuando existan reconocimientos.</p>}
      </section>
      </>}
      {premioAbierto && createPortal(<dialog open aria-label="Trofeo virtual" style={{position:'fixed',inset:0,margin:0,width:'100%',maxWidth:'none',height:'100dvh',maxHeight:'none',boxSizing:'border-box',border:0,zIndex:2147483647,overflowY:'auto',background:'radial-gradient(ellipse at 50% 30%,#294b70,#08172e 65%,#040c19)',color:'#fff',padding:'max(18px,env(safe-area-inset-top)) 18px max(24px,env(safe-area-inset-bottom))',textAlign:'center'}}>
        <style>{`@keyframes altamiraTrofeoEntrada {from{opacity:0;transform:translateY(16px) scale(.92)}to{opacity:1;transform:none}} @media(prefers-reduced-motion:no-preference){.altamira-trofeo-arte{animation:altamiraTrofeoEntrada .65s ease-out both}}`}</style>
        <button autoFocus type="button" onClick={()=>setPremioAbierto(null)} style={{display:'block',marginLeft:'auto',border:'1px solid #d5b75b',borderRadius:24,padding:'10px 18px',background:'#142b46',color:'#fff'}}>Cerrar ×</button>
        <img src="/escudo.png" alt="Escudo del club" style={{width:68,height:68,objectFit:'contain',borderRadius:'50%',clipPath:'circle(49% at 50% 50%)'}}/>
        <p style={{color:'#f4d36a',fontSize:12,letterSpacing:2}}>C.D. RAFAEL ALTAMIRA PICANYA</p>
        {(() => {const p=premioAbierto, info=nombrePremio(p), id=String(p.medallaId||''), plata=id==='goleador-10'||id==='partidos-25', bronce=id==='goleador-5'||id==='partidos-10', copa=/20$|hat-trick|mvp|temporada|leyenda/.test(id), metal=plata?['#ffffff','#8999ab','#dce6f2','#475569']:bronce?['#ffe1b3','#a65d30','#e6a56a','#62351d']:['#fff4ba','#b37b17','#f5d477','#69420b'];return <>
        {!p.archivado && <svg ref={artePremioRef} className="altamira-trofeo-arte" viewBox="0 0 320 320" style={{width:'min(85vw,340px)',display:'block',margin:'0 auto',filter:'drop-shadow(0 15px 20px #0009)'}} aria-hidden="true">
          <defs><linearGradient id="av-metal" x1="0" x2="1" y1="0" y2="1"><stop stopColor={metal[0]}/><stop offset=".3" stopColor={metal[1]}/><stop offset=".5" stopColor={metal[2]}/><stop offset=".8" stopColor={metal[3]}/><stop offset="1" stopColor={metal[0]}/></linearGradient><radialGradient id="av-glow"><stop stopColor="#f4d36a" stopOpacity=".4"/><stop offset="1" stopColor="#f4d36a" stopOpacity="0"/></radialGradient></defs>
          <circle cx="160" cy="145" r="145" fill="url(#av-glow)"/>
          {copa?<g fill="url(#av-metal)" stroke={metal[0]} strokeWidth="2"><path d="M92 65H45V92Q45 155 108 158L110 140Q65 130 65 85H92M228 65H275V92Q275 155 212 158L210 140Q255 130 255 85H228"/><path d="M85 48H235L222 125Q211 174 172 183V229H202V245H118V229H148V183Q109 174 98 125Z"/><rect x="95" y="245" width="130" height="32" rx="6"/><path d="M95 48H225" strokeWidth="6"/></g>:<g><path d="M90 18H138L180 125H130Z" fill="#204b86" stroke="#d7b75d" strokeWidth="2"/><path d="M230 18H182L140 125H190Z" fill="#16345d" stroke="#d7b75d" strokeWidth="2"/><circle cx="160" cy="184" r="98" fill="url(#av-metal)" stroke={metal[0]} strokeWidth="3"/><circle cx="160" cy="184" r="83" fill="none" stroke={metal[3]} strokeWidth="3"/><circle cx="160" cy="184" r="72" fill="none" stroke={metal[0]} strokeWidth="2" strokeDasharray="2 5"/></g>}
          <g transform={copa?'translate(160 110)':'translate(160 184)'}><path d="M0 -39L12 -13 40 -10 19 10 25 39 0 24 -25 39 -19 10 -40 -10 -12 -13Z" fill={metal[0]} stroke={metal[3]} strokeWidth="2"/></g>
          <text x="160" y={copa?266:245} fill={metal[3]} fontSize="12" fontWeight="bold" textAnchor="middle">ALTAMIRA</text>
        </svg>}
        <h2 style={{color:'#f4d36a',fontSize:27,margin:'0 0 12px'}}>{info.nombre}</h2><h3 style={{color:'#fff',fontSize:23,margin:0}}>{p.jugadorNombre||p.nombre||'Jugador/a'}</h3>
        <p>{p.categoria} · {p.temporada}</p><p>{formatoFecha(p.fecha)}</p>{p.motivo&&<p>{p.motivo}</p>}
        {p.archivado&&<p style={{color:'#ffb4a9'}}>Reconocimiento retirado</p>}
        {!p.archivado&&info.familia==='Goleadores'&&<section style={{border:'1px solid #caaa35',borderRadius:16,padding:16,background:'#142b46',textAlign:'left'}}><h3 style={{color:'#f4d36a',marginTop:0}}>Goles por equipo rival</h3><p>Goles identificados en las actas guardadas de la temporada, ordenados por fecha. El detalle puede estar incompleto.</p>{(() => {const filas=detalleOficial(p);return filas.length ? filas.map(f=><div key={f.rival} style={{display:'flex',justifyContent:'space-between',gap:12,padding:'12px 0',borderBottom:'1px solid #53627a'}}><div><span>{f.rival}</span>{f.detalles.map((d,i)=><div key={i} style={{fontSize:14,marginTop:6,color:'#dbe7f5'}}>{formatoFecha(d.fecha)} · Minuto {d.minuto}</div>)}</div><strong style={{color:'#f4d36a',whiteSpace:'nowrap'}}>{f.goles} {f.goles===1?'gol':'goles'}</strong></div>) : <p>No hay goles verificables vinculados a este nombre en las actas guardadas.</p>})()}</section>}
        </>})()}
        {!premioAbierto.archivado && <div style={{display:'grid',gap:10,margin:'24px auto',maxWidth:480}}>
          <button type="button" onClick={()=>exportarPremio(false)} style={{padding:14,borderRadius:12,background:'#d9b94e',color:'#08172e',fontWeight:700,border:0}}>Descargar trofeo</button>
          <button type="button" onClick={()=>exportarPremio(true)} style={{padding:14,borderRadius:12,background:'#142b46',color:'#fff',border:'1px solid #d9b94e'}}>Compartir trofeo</button>
        </div>}
      </dialog>,document.body)}
    </section>
  );
}
