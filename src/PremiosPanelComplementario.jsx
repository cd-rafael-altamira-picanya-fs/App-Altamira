import React, { useMemo, useState } from 'react';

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

const nombrePremio = premio => CATALOGO_PREMIOS.find(item => item.id === premio?.medallaId) ||
  { nombre: premio?.titulo || 'Reconocimiento del club', icono: '🏅', familia: 'Especial' };

const fechaSegura = valor => {
  if (!valor) return null;
  const fecha = valor?.seconds ? new Date(valor.seconds * 1000) : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};
const formatoFecha = valor => {
  const fecha = fechaSegura(valor);
  return fecha ? fecha.toLocaleDateString('es-ES') : 'Fecha no indicada';
};

export default function PremiosPanelComplementario({
  registros = [], automaticas = [], temporadaActual = '2026/27',
  categoria = 'todo', temporada = 'actual', ultimaActualizacion = ''
}) {
  const [jugadorDiploma, setJugadorDiploma] = useState(null);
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
  const imprimirDiploma = () => {
    if (!jugadorDiploma) return;
    window.print();
  };
  const temporadasDiploma = [...new Set((jugadorDiploma?.premios || []).map(p => String(p.temporada || '').trim()).filter(Boolean))];
  const temporadaDiploma = temporadasDiploma.join(' · ') || temporadaActual;
  const fechaEmisionDiploma = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <section style={{display:'grid',gap:11,marginTop:14}}>
      <style>{`
        /* Texto negro en todas las fichas individuales de reconocimiento. */
        .premios-ficha-jugador, .premios-ficha-jugador * { color: #111827 !important; }
        /* Texto negro en cada reconocimiento retirado del historial. */
        .premios-reconocimiento-retirado, .premios-reconocimiento-retirado * { color: #111827 !important; }
        /* Texto negro y legible en todo el bloque de estado de sincronización. */
        .premios-estado-sincronizacion, .premios-estado-sincronizacion * { color: #111827 !important; }
        /* Contraste del bloque explicativo final de Premios. */
        .medallas-club-section > .card:last-child { background: linear-gradient(145deg,#102b4e,#0b1c31) !important; color: #ffffff !important; border: 1px solid rgba(202,170,53,.65) !important; }
        .medallas-club-section > .card:last-child li { color: #ffffff !important; }
        .medallas-club-section > .card:last-child p { color: #e2e8f0 !important; }
        @page { size: A4 landscape; margin: 0; }
        @media print {
          html, body { width: 297mm !important; height: 210mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
          body * { visibility: hidden !important; }
          .premios-diploma-print, .premios-diploma-print * { visibility: visible !important; }
          .premios-diploma-print {
            position: fixed !important; left: 0 !important; top: 0 !important;
            width: 297mm !important; height: 210mm !important; max-height: 210mm !important;
            margin: 0 !important; padding: 10mm !important; box-sizing: border-box !important;
            overflow: hidden !important; background: #fff !important; color: #102b4e !important;
            border: 2mm double #caaa35 !important; border-radius: 0 !important;
            print-color-adjust: exact !important; -webkit-print-color-adjust: exact !important;
            page-break-after: avoid !important; break-inside: avoid !important;
          }
          .premios-diploma-interior { height: 100% !important; box-sizing: border-box !important; padding: 7mm !important; border: .5mm solid #d8bd68 !important; }
          .premios-no-print { display: none !important; }
        }
      `}</style>
      <section className="card" style={{padding:13,background:'linear-gradient(145deg,#102b4e,#0b1c31)',border:'1px solid rgba(202,170,53,.7)',color:'#fff'}}>
        <strong style={{color:'#f4d36a'}}>🏆 Resumen de temporada · {temporada === 'todas' ? 'Todas las temporadas' : temporadaActual}</strong>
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

      <section className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
        <strong>📡 Estado de sincronización de premios</strong>
        <p style={{fontSize:11,color:'#475569',margin:'6px 0'}}>
          Los premios automáticos por goles se calculan únicamente con goleadores identificados en actas oficiales FFCV. Esta pantalla no fuerza una sincronización ni modifica datos al consultar el estado.
        </p>
        <div className="premios-estado-sincronizacion" style={{padding:10,borderRadius:9,background:'#f1f5f9',fontSize:11,color:'#111827'}}>
          <strong>Último cálculo automático registrado en este dispositivo:</strong>
          <div style={{marginTop:4}}>{ultimaActualizacion ? formatoFecha(ultimaActualizacion) + ' · ' + (fechaSegura(ultimaActualizacion)?.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}) || '') : 'Todavía no consta una fecha local de cálculo.'}</div>
          <div style={{marginTop:5,color:'#64748b'}}>Premios leídos: {premiosTodos.length} · Automáticos: {automaticas.length} · Manuales: {registros.length}</div>
        </div>
        <p style={{fontSize:10,color:'#64748b',margin:'7px 0 0'}}>La fecha local no sustituye un registro central del servidor. Si cambias de móvil o navegador, puede no aparecer.</p>
      </section>

      <section className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
        <strong>🧩 Reconocimientos por categoría y familia</strong>
        {familias.length ? <div style={{display:'grid',gap:7,marginTop:9}}>
          {familias.map(([familia,total]) => <div key={familia} style={{display:'flex',justifyContent:'space-between',gap:8,fontSize:12,borderBottom:'1px solid #e2e8f0',paddingBottom:6}}><span>{familia}</span><strong>{total}</strong></div>)}
        </div> : <p style={{fontSize:11,color:'#64748b'}}>Todavía no hay reconocimientos activos en esta selección.</p>}
      </section>

      <section className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
        <strong>👥 Fichas individuales de reconocimiento</strong>
        <p style={{fontSize:10,color:'#64748b',margin:'4px 0 8px'}}>Orden alfabético, sin posiciones ni clasificación competitiva.</p>
        {jugadores.length ? <div style={{display:'grid',gap:9}}>
          {jugadores.map(j => <article key={j.key} className="premios-ficha-jugador" style={{padding:10,borderRadius:10,border:'1px solid #dbe3ec',background:'#f8fafc'}}>
            <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}>
              <div style={{minWidth:0}}><strong style={{fontSize:13}}>{j.nombre}</strong><div style={{fontSize:10,color:'#64748b'}}>{j.categoria} · {j.premios.length} reconocimiento(s)</div></div>
              <button type="button" className="btn-rsvp premios-no-print" onClick={() => setJugadorDiploma(j)} style={{flexShrink:0,fontSize:10}}>Ver diploma</button>
            </div>
            <div style={{display:'grid',gap:5,marginTop:8}}>
              {j.premios.map(p => { const info=nombrePremio(p); return <div key={p.id} style={{display:'flex',gap:7,alignItems:'center',fontSize:11}}><span style={{fontSize:17}}>{info.icono}</span><span style={{minWidth:0,flex:1}}>{info.nombre}</span><span style={{color:'#64748b',fontSize:10}}>{p.temporada || '—'}</span></div>; })}
            </div>
          </article>)}
        </div> : <p style={{fontSize:11,color:'#64748b'}}>No hay jugadores reconocidos en esta selección.</p>}
      </section>

      <section className="card" style={{padding:13,background:'#fff',color:'#111827'}}>
        <strong>🕘 Historial de reconocimientos</strong>
        {premiosFiltrados.length ? <div style={{display:'grid',gap:8,marginTop:9}}>
          {[...premiosFiltrados].sort((a,b) => (fechaSegura(b.fecha || b.retiradoEn)?.getTime() || 0) - (fechaSegura(a.fecha || a.retiradoEn)?.getTime() || 0)).map(p => {
            const info=nombrePremio(p);
            return <div key={p.id} className={p.archivado ? 'premios-reconocimiento-retirado' : undefined} style={{display:'flex',gap:8,alignItems:'flex-start',paddingBottom:7,borderBottom:'1px solid #e2e8f0'}}>
              <span style={{fontSize:19}}>{p.archivado ? '📦' : info.icono}</span>
              <div style={{minWidth:0,flex:1}}>
                <strong style={{fontSize:11,display:'block'}}>{p.jugadorNombre || p.nombre || 'Jugador/a'} · {info.nombre}</strong>
                <span style={{fontSize:10,color:'#64748b'}}>{p.categoria || 'Sin categoría'} · {p.temporada || 'Temporada no indicada'} · {formatoFecha(p.archivado ? p.retiradoEn || p.fecha : p.fecha)}</span>
                {p.motivo && <span style={{display:'block',fontSize:10,color:'#475569',marginTop:2}}>{p.motivo}</span>}
                {p.archivado && <span style={{display:'block',fontSize:10,color:'#991b1b',fontWeight:700}}>RETIRADO{p.retiradoPor ? ' · ' + p.retiradoPor : ''}</span>}
              </div>
            </div>;
          })}
        </div> : <p style={{fontSize:11,color:'#64748b'}}>El historial aparecerá cuando existan reconocimientos.</p>}
      </section>

      {jugadorDiploma && <section className="card premios-no-print" style={{padding:14,background:'#fff',color:'#102b4e',border:'2px solid #caaa35'}}>
        <div className="premios-diploma-print" style={{padding:0,textAlign:'center',background:'#fff',color:'#102b4e'}}>
          <div className="premios-diploma-interior" style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'space-between',padding:22,textAlign:'center',border:'1px solid #d8bd68',background:'linear-gradient(145deg,#fff 0%,#fffdf7 100%)',color:'#102b4e'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:18,width:'100%'}}>
              <img src="/escudo.png" alt="Escudo oficial C.D. Rafael Altamira Picanya" style={{width:86,height:86,objectFit:'contain',flexShrink:0}} />
              <div style={{textAlign:'left'}}>
                <div style={{fontSize:12,fontWeight:900,letterSpacing:2,color:'#9a7a18'}}>C.D. RAFAEL ALTAMIRA PICANYA</div>
                <div style={{fontSize:10,letterSpacing:3,color:'#102b4e',marginTop:4}}>PICANYA · FÚTBOL SALA</div>
              </div>
            </div>
            <div style={{width:'100%'}}>
              <div style={{fontSize:13,letterSpacing:5,fontWeight:800,color:'#9a7a18',marginTop:5}}>✦ RECONOCIMIENTO DEL CLUB ✦</div>
              <h2 style={{fontFamily:'Georgia,serif',fontSize:34,letterSpacing:1,margin:'8px 0 5px',color:'#102b4e'}}>Diploma de reconocimiento</h2>
              <div style={{width:100,height:2,background:'#caaa35',margin:'8px auto 12px'}} />
              <p style={{fontSize:14,margin:'5px 0',color:'#334155'}}>El C.D. Rafael Altamira Picanya reconoce y agradece a</p>
              <div style={{fontFamily:'Georgia,serif',fontSize:30,fontWeight:700,color:'#9a7a18',margin:'8px 0 4px',overflowWrap:'anywhere'}}>{jugadorDiploma.nombre}</div>
              <div style={{fontSize:13,fontWeight:700,color:'#102b4e'}}>{jugadorDiploma.categoria}</div>
              <p style={{fontSize:12,margin:'12px auto 8px',maxWidth:650,color:'#334155'}}>Por su esfuerzo, compañerismo, compromiso y aportación al equipo, reconocidos a través de:</p>
              <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'5px 22px',margin:'8px auto',maxWidth:690,textAlign:'left'}}>
                {jugadorDiploma.premios.map(p => <div key={p.id} style={{fontSize:11,color:'#102b4e',padding:'3px 0',borderBottom:'1px solid #eadfbf'}}>✦ {nombrePremio(p).nombre} <span style={{color:'#7c6423'}}>· {p.temporada || temporadaActual}</span></div>)}
              </div>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',gap:20,width:'100%',marginTop:8}}>
              <div style={{fontSize:11,color:'#334155',textAlign:'left'}}>Temporada: <strong style={{color:'#102b4e'}}>{temporadaDiploma}</strong></div>
              <div style={{fontSize:11,color:'#334155',textAlign:'right'}}>Picanya, {fechaEmisionDiploma}</div>
            </div>
            <div style={{display:'flex',justifyContent:'space-around',gap:35,width:'80%',marginTop:15}}>
              <div style={{width:'42%',borderTop:'1px solid #b89a48',paddingTop:5,fontSize:10,color:'#334155'}}>La Directiva</div>
              <div style={{width:'42%',borderTop:'1px solid #b89a48',paddingTop:5,fontSize:10,color:'#334155'}}>C.D. Rafael Altamira Picanya</div>
            </div>
          </div>
        </div>
        <div className="premios-no-print" style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
          <button type="button" className="btn-primary" onClick={imprimirDiploma}>Imprimir / Guardar como PDF</button>
          <button type="button" className="btn-rsvp" onClick={() => setJugadorDiploma(null)}>Cerrar diploma</button>
        </div>
      </section>}
    </section>
  );
}
