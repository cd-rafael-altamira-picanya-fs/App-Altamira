import ProximoDesplazamiento from './components/ProximoDesplazamiento.jsx';
import AnadirCalendario from './components/AnadirCalendario.jsx';
import CronologiaOficial from './components/CronologiaOficial.jsx';
import AlineacionPista from './components/AlineacionPista.jsx';
import { coincideEquipoFederativoFfcv } from './identidad-ffcv.js';
import { conservarMetadatosActaFfcv, estadoEspecialEncuentroFfcv } from './metadatos-ffcv.js';
import { arbitrosParaMostrar, camposPendientesActaFfcv, camposOpcionalesSinConfirmarActaFfcv, conservarTarjetasActa, conservarArbitrosActa, conservarIncidenciasActa, construirCronologiaActa, seleccionarGolesActaFfcv, etiquetasTarjetasFfcv, minutoEventoActaFfcv, golesCoincidenMarcadorFfcv, conservarPlantillaEnActaFfcv } from './actas-ffcv.js';
import { useState, useEffect } from 'react';
import { Navigation, ExternalLink } from 'lucide-react';

export default function PantallaDetallePartidoSeleccionado({
  partido,
  fotoGoleador=()=>'',
  esEquipoClub=()=>false,
  partidosCategoria = [],
  escudoCargado,
  categoriaActiva,
  clasificacionCategoria,
  onCerrar,
  NOMBRE_CLUB_APP,
  construirUrlGoogleMapsPartido,
  obtenerUbicacionConocidaFfcv,
  esMarcadorValidoPartido,
  obtenerActaRespaldoPorCategoria,
  normalizarActaEquipo,
  formatearFechaCortaSeleccionada,
  extraerJornadaSeleccionada,
  extraerPabellonSeleccionado,
  EscudoEquipoDetalle,
  FilaJugadorAlineacion,
  renderFichaDeportiva,
  TablaClasificacionFFCV
}) {
  const [seccionActiva, setSeccionActiva] = useState('info');
  const esCategoriaFemenina = /valenta|femenin|♀/i.test(String(partido?.categoria || categoriaActiva || ''));
  const [equipoAlineacionTab, setEquipoAlineacionTab] = useState('local');

  const estadoEspecial = estadoEspecialEncuentroFfcv(partido);
  const esPartidoJugado = !estadoEspecial && ['jugados', 'jugado', 'finalizado', 'disputado'].includes(
    String(partido?.estado || '').toLowerCase()
  );
  const condicion = String(partido?.condicion || 'Local');
  const rival = String(partido?.rival || '');
  const esDescanso = condicion === 'Descanso' || rival.toLowerCase() === 'descansa' || partido?.estado==='descanso';
  const estadoFicha = estadoEspecial || (esDescanso ? 'Descanso' : esPartidoJugado ? 'Jugado' : 'Por jugar');
  const mostrarMapa = !esPartidoJugado && !estadoEspecial && !esDescanso;
  // Las fichas archivadas antes de la revisión disciplinaria se completan
  // al abrirse: una consulta oficial, sin escrituras ni alterar la alineación.
  const codigoDisciplina = String(partido?.codActa || '').trim();
  const categoriaDisciplina = String(partido?.categoria || categoriaActiva || '');
  const marcadorDisciplina = String(partido?.resultado || '').replace(/\s+/g,'');
  const jornadaDisciplina = Math.max(1,Math.min(40,Number(partido?.jornada)||1));
  const localDisciplina = String(partido?.local || (condicion.toLowerCase()==='visitante'?rival:NOMBRE_CLUB_APP) || '');
  const visitanteDisciplina = String(partido?.visitante || (condicion.toLowerCase()==='visitante'?NOMBRE_CLUB_APP:rival) || '');
  const [consultaDisciplina,setConsultaDisciplina] = useState(null);
  const necesitaDisciplina = partido?.revisionDisciplinaActa !== 3 || !partido?.coberturaTarjetas || !partido?.metadatosActa?.pabellon || !partido?.arbitros?.length;
  useEffect(()=>{
    if(!esPartidoJugado || esDescanso || !/^\d+$/.test(codigoDisciplina) || !necesitaDisciplina)return;
    const controller=new AbortController();
    const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’"]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    const coincide=coincideEquipoFederativoFfcv;
    const q=new URLSearchParams({diagnostico:'ffcv',categoria:categoriaDisciplina||'FFCV',jornada:String(jornadaDisciplina),codActa:codigoDisciplina});
    setConsultaDisciplina({codigo:codigoDisciplina,estado:'cargando'});
    fetch('/api/sincronizar-partidos?'+q.toString(),{signal:controller.signal,cache:'no-store'})
      .then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();})
      .then(d=>{
        if(!d.ok||String(d.codigoActa)!==codigoDisciplina||!d.equiposCoinciden||
           !coincide(d.equipos?.local,localDisciplina)||!coincide(d.equipos?.visitante,visitanteDisciplina)||
           !d.marcador||(marcadorDisciplina&&String(d.marcador).replace(/\s+/g,'')!==marcadorDisciplina))throw Error('Acta no contrastada');
        if(!controller.signal.aborted)setConsultaDisciplina({codigo:codigoDisciplina,estado:'consultado',tarjetas:d.tarjetas,coberturaTarjetas:d.coberturaTarjetas,arbitros:d.arbitros,incidenciasActa:d.incidenciasActa,goleadores:d.goleadores,metadatosActa:d.metadatosActa,actaLocal:d.actaLocal,actaVisitante:d.actaVisitante});
      }).catch(()=>{if(!controller.signal.aborted)setConsultaDisciplina({codigo:codigoDisciplina,estado:'error'});});
    return ()=>controller.abort();
  },[esPartidoJugado,esDescanso,codigoDisciplina,categoriaDisciplina,jornadaDisciplina,marcadorDisciplina,localDisciplina,visitanteDisciplina,necesitaDisciplina]);
  const disciplinaConsultada=consultaDisciplina?.codigo===codigoDisciplina?consultaDisciplina:null;
  const tarjetasActuales=conservarTarjetasActa(disciplinaConsultada?.tarjetas,partido?.tarjetas);
  const arbitrosActuales=conservarArbitrosActa(disciplinaConsultada?.arbitros,partido?.arbitros);
  const incidenciasActuales=conservarIncidenciasActa(disciplinaConsultada?.incidenciasActa,partido?.incidenciasActa);


  const partidoConCategoriaRespaldo = partido
    ? { ...partido, categoria: partido.categoria || categoriaActiva || '' }
    : null;
  // Los respaldos por fecha solo corresponden a encuentros del club, nunca a rivales de la liga.
  const esEncuentroAltamira = !partido?.local && !partido?.visitante || /rafael\s+altamira/i.test(String(partido?.local||'')+' '+String(partido?.visitante||''));
  const respaldoValenta =
    esPartidoJugado && !esDescanso && esEncuentroAltamira && partido?.fuenteActa !== 'Acta oficial FFCV'
      ? obtenerActaRespaldoPorCategoria(partidoConCategoriaRespaldo)
      : null;
  const actaLocal =
    esPartidoJugado && !esDescanso
      ? normalizarActaEquipo(conservarPlantillaEnActaFfcv(disciplinaConsultada?.actaLocal,partido?.actaLocal)) || normalizarActaEquipo(respaldoValenta?.actaLocal)
      : null;
  const actaVisitante =
    esPartidoJugado && !esDescanso
      ? normalizarActaEquipo(conservarPlantillaEnActaFfcv(disciplinaConsultada?.actaVisitante,partido?.actaVisitante)) || normalizarActaEquipo(respaldoValenta?.actaVisitante)
      : null;
  const goleadoresPartido = (() => {
    if (!esPartidoJugado || esDescanso) return null;
    const propios = partido?.goleadores && typeof partido.goleadores === 'object'
      ? partido.goleadores
      : {};
    const respaldo = respaldoValenta?.goleadores && typeof respaldoValenta.goleadores === 'object'
      ? respaldoValenta.goleadores
      : {};
    // Un respaldo con arrays vacíos no debe ocultar las goleadoras reales
    // que ya llegaron en el partido sincronizado. Se completa cada lado
    // por separado y nunca se reemplaza una lista real por una vacía.
    const local = Array.isArray(propios.local) && propios.local.length
      ? propios.local
      : (Array.isArray(respaldo.local) ? respaldo.local : []);
    const visitante = Array.isArray(propios.visitante) && propios.visitante.length
      ? propios.visitante
      : (Array.isArray(respaldo.visitante) ? respaldo.visitante : []);
    return local.length || visitante.length ? { local, visitante } : null;
  })();
  const golesVisibles = seleccionarGolesActaFfcv(disciplinaConsultada?.goleadores, goleadoresPartido, partido?.resultado);
  const cronologia = construirCronologiaActa(golesVisibles, tarjetasActuales);
  const coberturaTarjetas = disciplinaConsultada?.coberturaTarjetas || partido?.coberturaTarjetas;
  const actaRevision = {...partido,fuenteActa:disciplinaConsultada?.estado==='consultado'?'Acta oficial FFCV':partido?.fuenteActa,actaLocal,actaVisitante,goleadores:golesVisibles,tarjetas:tarjetasActuales,coberturaTarjetas,arbitros:arbitrosActuales,metadatosActa:conservarMetadatosActaFfcv(disciplinaConsultada?.metadatosActa,partido?.metadatosActa),...(disciplinaConsultada?.estado==='consultado'?{goleadoresContrastadosFfcv:golesCoincidenMarcadorFfcv(disciplinaConsultada.goleadores,partido?.resultado),revisionGolesPendienteFfcv:!golesCoincidenMarcadorFfcv(disciplinaConsultada.goleadores,partido?.resultado)}:{})};
  const camposPendientes=camposPendientesActaFfcv(actaRevision);
  const opcionalesPendientes=camposOpcionalesSinConfirmarActaFfcv(actaRevision);
  const tieneActaDisponible = [actaLocal,actaVisitante].some(a=>a&&['titulares','suplentes','sinClasificar','cuerpoTecnico'].some(k=>a[k]?.length));

  useEffect(() => {
    if (!partido) return;
    setSeccionActiva('info');
    setEquipoAlineacionTab('local');
  }, [partido]);

  if (!partido) return null;

  const metaActa = conservarMetadatosActaFfcv(disciplinaConsultada?.metadatosActa,partido.metadatosActa);
  const datosEncuentro = conservarMetadatosActaFfcv(metaActa,{...partido,pabellon:partido.pabellon||partido.campo});
  const fechaActa = datosEncuentro.fecha || '';
  const fechaCorta = formatearFechaCortaSeleccionada(fechaActa);
  const jornadaTexto = datosEncuentro.jornada ? 'Jornada '+datosEncuentro.jornada : '';
  const pabellonTexto = extraerPabellonSeleccionado({metadatosActa:datosEncuentro});
  const horaPartido = datosEncuentro.hora || '';
  const urlGoogleMaps = construirUrlGoogleMapsPartido(
    pabellonTexto || partido.pabellon,
    partido.urlMapa || obtenerUbicacionConocidaFfcv(partido.categoria || categoriaActiva, partido.fecha)?.urlMapa || ''
  );

  // En Resultados se reciben los dos nombres oficiales de FFCV. Se priorizan
  // para que la ficha interna también represente correctamente partidos de
  // otros equipos del grupo, sin atribuirlos al Altamira.
  const equipoLocal = esDescanso
    ? NOMBRE_CLUB_APP
    : String(partido?.local || '').trim() ||
      (condicion === 'Visitante' ? rival : NOMBRE_CLUB_APP);

  const equipoVisitante = esDescanso
    ? ''
    : String(partido?.visitante || '').trim() ||
      (condicion === 'Visitante' ? NOMBRE_CLUB_APP : rival);

  const eventoCalendario = (()=>{if(!mostrarMapa||!esEquipoClub(equipoLocal)&&!esEquipoClub(equipoVisitante))return null;const fechaHora=partido.fechaHora; if(typeof fechaHora!=='string'||!/(?:Z|[+-]\d{2}:\d{2})$/.test(fechaHora)||!Number.isFinite(Date.parse(fechaHora)))return null;return {id:partido.id||partido.codActa,estado:'pendiente',fechaHora,esVisitante:esEquipoClub(equipoVisitante)&&!esEquipoClub(equipoLocal),rival:esEquipoClub(equipoLocal)?equipoVisitante:equipoLocal,categoria:partido.categoria,pabellon:pabellonTexto||partido.pabellon};})();
  const resultadoRespaldo = respaldoValenta?.resultado;
  const resultadoPropio =
    esPartidoJugado && esMarcadorValidoPartido(partido.resultado)
      ? String(partido.resultado).trim()
      : esPartidoJugado && esMarcadorValidoPartido(resultadoRespaldo)
      ? String(resultadoRespaldo).trim()
      : '';

  const partesMarcador = /^\d+\s*-\s*\d+$/.test(resultadoPropio)
    ? resultadoPropio.split(/\s*-\s*/)
    : null;

  const competicionOficial = datosEncuentro.competicion || '';
  const grupoOficial = datosEncuentro.grupo || '';
  const competicionTitulo = competicionOficial
    ? [competicionOficial,grupoOficial].filter(Boolean).join(' · ')
    : String(partido.categoria || categoriaActiva || 'FFCV')+' · Competición pendiente de verificar';

  const datosLocal = actaLocal;
  const datosVisitante = actaVisitante;

  const alineacionActual =
    equipoAlineacionTab === 'visitante' ? datosVisitante : datosLocal;
  const nombreEquipoActual =
    equipoAlineacionTab === 'visitante' && equipoVisitante ? equipoVisitante : equipoLocal;

  const pestanasDisponibles = [
    { id: 'info', label: 'Información', icono: 'ℹ️' },
    ...(esPartidoJugado && !esDescanso
      ? [
          { id: 'alineaciones', label: 'Alineaciones', icono: '👥' },
          { id: 'cronologia', label: 'Cronología', icono: '🕒' },
          { id: 'tarjetas', label: 'Tarjetas', icono: '🟨' },
          { id: 'goleadores', label: 'Goleadores', icono: '⚽' },
          { id: 'arbitros', label: 'Equipo arbitral', icono: '🧑‍⚖️' },
          { id: 'clasificacion', label: 'Clasificación', icono: '🏆' },
          { id: 'plantillas', label: 'Plantillas', icono: '📋' }
        ]
      : [])
  ];

  return (
    <div
      onClick={onCerrar}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(2, 6, 23, 0.9)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: 18,
          backgroundColor: '#f8fafc',
          border: '1px solid rgba(147, 197, 253, 0.45)',
          boxShadow: '0 26px 64px rgba(0, 0, 0, 0.75)'
        }}
      >
        <div
          style={{
            position: 'relative',
            background:
              'radial-gradient(circle at 20% 18%, rgba(59, 130, 246, 0.34), transparent 48%), radial-gradient(circle at 86% 78%, rgba(14, 165, 233, 0.25), transparent 52%), linear-gradient(130deg, #050f38 0%, #091d6e 52%, #050d2e 100%)',
            color: '#ffffff',
            padding: '16px 16px 0'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 0.7,
                textTransform: 'uppercase',
                color: '#93c5fd',
                backgroundColor: 'rgba(29, 78, 216, 0.45)',
                border: '1px solid rgba(147, 197, 253, 0.35)',
                padding: '3px 9px',
                borderRadius: 9999
              }}
            >
              {'FFCV · '+estadoFicha}
            </span>
            <button
              type="button"
              onClick={onCerrar}
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                color: '#ffffff',
                border: '1px solid rgba(147, 197, 253, 0.4)',
                borderRadius: 10,
                padding: '4px 11px',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              textAlign: 'center',
              fontSize: 19,
              fontWeight: 900,
              lineHeight: 1.2,
              marginBottom: 10,
              textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)'
            }}
          >
            {competicionTitulo}
          </div>

          {(fechaCorta || jornadaTexto) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
                color: '#dbeafe',
                marginBottom: 6
              }}
            >
              {fechaCorta && <span>{fechaCorta}</span>}
              {fechaCorta && jornadaTexto && <span>·</span>}
              {jornadaTexto && <span>{jornadaTexto}</span>}
            </div>
          )}

          {pabellonTexto && (
            <div
              style={{
                textAlign: 'center',
                fontSize: 12.5,
                fontWeight: 700,
                color: '#e2e8f0',
                marginBottom: 10
              }}
            >
              {mostrarMapa && urlGoogleMaps ? (
                <a
                  href={urlGoogleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#93c5fd',
                    textDecoration: 'underline',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <span>{pabellonTexto}</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <span>{pabellonTexto}</span>
              )}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
              border: '1px solid rgba(147, 197, 253, 0.28)',
              borderRadius: 14,
              padding: '12px 12px',
              marginBottom: 14
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
              <EscudoEquipoDetalle nombreEquipo={equipoLocal} codigoEquipo={partido?.codEquipoLocal} escudoCargado={escudoCargado} tamano={42} />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 800,
                    lineHeight: 1.2,
                    color: '#ffffff',
                    wordBreak: 'break-word'
                  }}
                >
                  {equipoLocal}
                </div>
                <div style={{ fontSize: 10.5, color: '#93c5fd', fontWeight: 700, marginTop: 2 }}>
                  LOCAL
                </div>
              </div>
            </div>

            {partesMarcador ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
                  border: '1px solid rgba(191, 219, 254, 0.5)',
                  borderRadius: 10,
                  padding: '6px 12px',
                  flexShrink: 0,
                  boxShadow: '0 6px 16px rgba(29, 78, 216, 0.5)'
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>{partesMarcador[0]}</span>
                <span style={{ fontSize: 10, opacity: 0.85, lineHeight: 1 }}>—</span>
                <span style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>{partesMarcador[1]}</span>
              </div>
            ) : resultadoPropio ? (
              <div
                style={{
                  background: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
                  border: '1px solid rgba(191, 219, 254, 0.5)',
                  borderRadius: 10,
                  padding: '6px 10px',
                  fontSize: 12,
                  fontWeight: 800,
                  flexShrink: 0
                }}
              >
                {resultadoPropio}
              </div>
            ) : (
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.65)',
                  border: '1px solid rgba(147, 197, 253, 0.35)',
                  borderRadius: 10,
                  padding: '6px 10px',
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#93c5fd',
                  flexShrink: 0
                }}
              >
                {horaPartido || 'Por jugar'}
              </div>
            )}

            {equipoVisitante ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 8,
                  flex: 1,
                  minWidth: 0,
                  textAlign: 'right'
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 800,
                      lineHeight: 1.2,
                      color: '#ffffff',
                      wordBreak: 'break-word'
                    }}
                  >
                    {equipoVisitante}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#93c5fd', fontWeight: 700, marginTop: 2 }}>
                    VISITANTE
                  </div>
                </div>
                <EscudoEquipoDetalle nombreEquipo={equipoVisitante} codigoEquipo={partido?.codEquipoVisitante} escudoCargado={escudoCargado} tamano={42} />
              </div>
            ) : (
              <div style={{ flex: 1, textAlign: 'right', fontSize: 12, color: '#93c5fd', fontWeight: 700 }}>
                Descansa
              </div>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: pestanasDisponibles.length > 1 ? 'repeat(2,minmax(0,1fr))' : '1fr',
              gridAutoRows: '1fr',
              gap: 8,
              padding: '12px 0 16px',
              borderTop: '1px solid rgba(147, 197, 253, 0.2)'
            }}
          >
            {pestanasDisponibles.map((pestana) => {
              const activa = seccionActiva === pestana.id;
              return (
                <button
                  key={pestana.id}
                  type="button"
                  onClick={() => setSeccionActiva(pestana.id)}
                  aria-pressed={activa}
                  style={{
                    background: activa ? 'linear-gradient(135deg,#234b89,#17346a)' : 'rgba(15,35,77,.86)',
                    border: activa ? '1px solid #D4AF37' : '1px solid rgba(147,197,253,.38)',
                    borderRadius: 10,
                    color: activa ? '#f4d36a' : '#ffffff',
                    fontSize: 12,
                    fontWeight: 800,
                    minHeight: 44,
                    minWidth: 0,
                    padding: '9px 10px',
                    cursor: 'pointer',
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    textAlign: 'left',
                    display: 'grid',
                    gridTemplateColumns: '22px minmax(0,1fr)',
                    alignItems: 'center',
                    columnGap: 7,
                    width: '100%',
                    boxSizing: 'border-box',
                    lineHeight: 1.25
                  }}
                >
                  <span aria-hidden="true" style={{display:'grid',placeItems:'center',width:22,height:22,fontSize:16,lineHeight:1}}>{pestana.icono}</span>
                  <span style={{minWidth:0,textAlign:'left',lineHeight:1.25}}>{pestana.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ padding: 14 }}>
          {seccionActiva === 'arbitros' && esPartidoJugado && !esDescanso && (
            <section style={{backgroundColor:'#10234d',borderRadius:12,padding:12,marginBottom:12,color:'#fff'}}>
              <h3 style={{color:'#D4AF37',fontSize:14,margin:'0 0 8px'}}>Equipo arbitral · Acta FFCV</h3>
              {disciplinaConsultada?.estado==='cargando' && <div role="status" style={{fontSize:12,marginBottom:8}}>Contrastando el equipo arbitral con el acta oficial…</div>}
              {disciplinaConsultada?.estado==='error' && <div role="status" style={{fontSize:12,marginBottom:8}}>No se pudo actualizar el acta. Se muestran los datos conservados.</div>}
              {Array.isArray(arbitrosActuales) && arbitrosActuales.length ? arbitrosParaMostrar(arbitrosActuales).map((a,i)=><div key={i} style={{fontSize:12,padding:'4px 0'}}><strong>{a.rol}: </strong>{a.nombre}</div>) : <div style={{fontSize:12,color:'#cbd5e1'}}>Nombre del árbitro no disponible en el acta sincronizada.</div>}
              {/* Un mismo árbitro no se repite por redactar o firmar el acta. */}
              <div style={{fontSize:12,marginTop:8}}><strong>Observaciones arbitrales:</strong> {incidenciasActuales?.observaciones?'Constan en el acta oficial':'No disponibles en la sincronización'}</div>
              <div style={{fontSize:12,marginTop:4}}><strong>Incidencias arbitrales:</strong> {incidenciasActuales?.incidencias?'Constan en el acta oficial':'No disponibles en la sincronización'}</div>
              {partido.codActa && <div style={{fontSize:12,marginTop:4}}>Referencia FFCV: {partido.codActa}</div>}
              <div style={{borderTop:'1px solid rgba(147,197,253,.25)',marginTop:12,paddingTop:10,fontSize:12}}><strong style={{color:'#f4d36a'}}>Otros datos arbitrales</strong><div style={{marginTop:4}}>Faltas acumuladas · Tiempos muertos · Dobles penaltis</div><div style={{color:'#cbd5e1',marginTop:4}}>Disponibilidad en la ficha pública FFCV sin confirmar. No se contabilizan como cero.</div></div>
              <div style={{fontSize:12,marginTop:8}}><strong>Integridad del acta:</strong> {camposPendientes.length>0?'Datos pendientes de contrastar':'Datos básicos coherentes'}</div>
              {camposPendientes.map(c=><div key={c} style={{fontSize:11,color:'#cbd5e1'}}>• {c}</div>)}
              {opcionalesPendientes.length>0&&<div style={{fontSize:11,color:'#cbd5e1',marginTop:8}}>Otros datos sin confirmar: {opcionalesPendientes.join(' · ')}.</div>}
              <div style={{fontSize:11,color:'#cbd5e1',marginTop:4}}>Las observaciones detalladas y las resoluciones disciplinarias se consultan en su fuente oficial. No se presume que un apartado ausente esté vacío.</div>
            </section>
          )}
          {seccionActiva === 'tarjetas' && esPartidoJugado && !esDescanso && (
            <section style={{backgroundColor:'#10234d',borderRadius:12,padding:12,marginBottom:12,color:'#fff'}}>
              <h3 style={{color:'#D4AF37',fontSize:14,margin:'0 0 8px'}}>Sanciones · Acta FFCV</h3>
              {disciplinaConsultada?.estado==='cargando' && <div role="status" style={{fontSize:12,marginBottom:8}}>Consultando tarjetas y árbitro del acta oficial…</div>}
              {disciplinaConsultada?.estado==='error' && <div role="status" style={{fontSize:12,marginBottom:8}}>No se pudo contrastar el acta ahora. Se conservan los datos sincronizados.</div>}
              {tarjetasActuales && <div style={{fontSize:12,marginBottom:8}}>Eventos disciplinarios identificados: {(Array.isArray(tarjetasActuales.local)?tarjetasActuales.local.length:0)+(Array.isArray(tarjetasActuales.visitante)?tarjetasActuales.visitante.length:0)}</div>}
              {['local','visitante'].map(lado => {
                const tarjetas = Array.isArray(tarjetasActuales?.[lado]) ? tarjetasActuales[lado] : [];
                return <div key={lado} style={{marginBottom:8}}>
                  <div style={{fontWeight:800,fontSize:12,color:'#D4AF37'}}>{lado === 'local' ? equipoLocal : equipoVisitante}</div>
                  {tarjetas.length ? tarjetas.map((t,i) => <div key={i} style={{display:'flex',alignItems:'center',gap:8,fontSize:12,padding:'4px 0'}}>
                    <span aria-label={etiquetasTarjetasFfcv[t.tarjeta]} style={{display:'inline-flex',gap:2,flexShrink:0}}>{(t.tarjeta==='doble_amarilla'?['#facc15','#dc2626']:[t.tarjeta==='roja'?'#dc2626':'#facc15']).map((color,j)=><span key={j} style={{display:'inline-block',width:12,height:17,borderRadius:2,backgroundColor:color}} />)}</span>
                    <span style={{flex:1}}>{t.dorsal ? 'N.º '+t.dorsal+' · ' : ''}{t.nombre}{t.rol?' · '+t.rol:''} · {etiquetasTarjetasFfcv[t.tarjeta]}</span>
                    <span>{minutoEventoActaFfcv(t.minuto).minuto || 'Minuto no disponible'}</span>
                  </div>) : <div style={{fontSize:12,color:'#cbd5e1'}} >{disciplinaConsultada?.estado==='cargando'?'Consultando acta…':coberturaTarjetas?.[lado]==='sin_eventos_confirmado'?'La lista oficial está vacía (0 tarjetas).':'Sin tarjetas identificadas; no equivale a cero sanciones.'}</div>}
                </div>;
              })}
            </section>
          )}
          {seccionActiva === 'goleadores' && esPartidoJugado && !esDescanso && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: equipoVisitante ? '1fr 1fr' : '1fr',
                gap: 10,
                backgroundColor: '#10234d',
                border: '1px solid rgba(147, 197, 253, 0.25)',
                borderRadius: 12,
                padding: '9px 12px',
                marginBottom: 12,
                fontSize: 12
              }}
            >
              <h3 style={{gridColumn:'1 / -1',color:'#D4AF37',fontSize:14,margin:0}}>Goleadores del partido</h3>
              {!golesVisibles && <div style={{gridColumn:'1 / -1',color:'#cbd5e1'}}>No hay goles identificados en el acta sincronizada.</div>}
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#93c5fd', marginBottom: 3 }}>
                  ⚽ Goleadores local
                </div>
                {(golesVisibles?.local || []).map((g, idx) => (
                  <div key={`gl_${idx}`} style={{ color: '#f8fafc', fontWeight: 600 }}>
                    {esEquipoClub(equipoLocal)&&!g.ownGoal&&fotoGoleador(g.nombre,g.dorsal)&&<img src={fotoGoleador(g.nombre,g.dorsal)} alt="" loading="lazy" style={{width:32,height:32,borderRadius:'50%',objectFit:'cover',verticalAlign:'middle',marginRight:5}}/>}
                    {g.nombre}{g.ownGoal?' (propia puerta)':''} <span style={{ color: '#fde047' }}>{g.minutos}</span>
                  </div>
                ))}
              </div>
              {equipoVisitante && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: '#93c5fd', marginBottom: 3 }}>
                    ⚽ Goleadores visitante
                  </div>
                  {(golesVisibles?.visitante || []).map((g, idx) => (
                    <div key={`gv_${idx}`} style={{ color: '#f8fafc', fontWeight: 600 }}>
                    {esEquipoClub(equipoVisitante)&&!g.ownGoal&&fotoGoleador(g.nombre,g.dorsal)&&<img src={fotoGoleador(g.nombre,g.dorsal)} alt="" loading="lazy" style={{width:32,height:32,borderRadius:'50%',objectFit:'cover',verticalAlign:'middle',marginRight:5}}/>}
                      {g.nombre}{g.ownGoal?' (propia puerta)':''} <span style={{ color: '#fde047' }}>{g.minutos}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {seccionActiva === 'cronologia' && esPartidoJugado && !esDescanso && (
            <section aria-label="Cronología del partido" style={{backgroundColor:'#10234d',border:'1px solid rgba(147,197,253,.25)',borderRadius:12,padding:'12px 9px',marginBottom:12,color:'#fff'}}>
              <h3 style={{color:'#D4AF37',fontSize:14,margin:'0 0 12px',textAlign:'center'}}>Cronología del partido</h3>
              <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 46px minmax(0,1fr)',gap:5,alignItems:'center',fontSize:11,fontWeight:800,padding:'0 2px 9px'}}>
                <div style={{color:'#93c5fd',textAlign:'right',overflowWrap:'anywhere'}}>{equipoLocal}</div>
                <div aria-hidden="true" style={{textAlign:'center',color:'#cbd5e1'}}>Min.</div>
                <div style={{color:'#93c5fd',overflowWrap:'anywhere'}}>{equipoVisitante}</div>
              </div>
              {cronologia.length>0 && <details style={{marginBottom:12}}><summary style={{color:"#f4d36a",cursor:"pointer"}}>Ver cronología en lista</summary><CronologiaOficial eventos={cronologia.map(e=>({tipo:e.tipo==="gol"&&e.ownGoal?"autogol":e.tipo==="doble_amarilla"?"dobleAmarilla":e.tipo,minuto:e.minuto,jugador:e.nombre,equipo:e.lado==="local"?equipoLocal:e.lado==="visitante"?equipoVisitante:undefined}))}/></details>}
              {cronologia.length ? <>
                <div style={{textAlign:'center',fontSize:11,fontWeight:700,color:'#cbd5e1',padding:'5px 0'}}>Inicio</div>
                <div style={{position:'relative'}}>
                <div aria-hidden="true" style={{position:'absolute',top:0,bottom:0,left:'50%',width:1,backgroundColor:'rgba(147,197,253,.35)',transform:'translateX(-50%)'}}/>
                {cronologia.map((e,i)=>{
                  const tipo=e.tipo==='gol'?(e.ownGoal?'Gol en propia puerta':'Gol'):etiquetasTarjetasFfcv[e.tipo];
                  const icono=e.tipo==='gol'?<span style={{fontSize:17}}>⚽</span>:<span style={{display:'inline-flex',gap:2,alignItems:'center'}}>{(e.tipo==='doble_amarilla'?['#facc15','#dc2626']:[e.tipo==='roja'?'#dc2626':'#facc15']).map((color,j)=><span key={j} style={{width:11,height:16,borderRadius:2,backgroundColor:color,display:'inline-block'}}/>)}</span>;
                  const evento=<div style={{display:'flex',flexDirection:e.lado==='local'?'row':'row-reverse',alignItems:'center',gap:4,minWidth:0}}>
                    <div style={{flex:1,minWidth:0,textAlign:e.lado==='local'?'right':'left',overflowWrap:'anywhere'}}>
                      <div style={{fontWeight:700,fontSize:11,lineHeight:1.35}}>{e.dorsal?'N.º '+e.dorsal+' · ':''}{e.nombre}{e.rol?' · '+e.rol:''}</div>
                      <div style={{fontSize:10,color:'#cbd5e1',lineHeight:1.3}}>{tipo}</div>
                    </div>
                    <span aria-hidden="true" style={{fontSize:14,flexShrink:0}}>{icono}</span>
                  </div>;
                  return <div key={i} style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) 46px minmax(0,1fr)',gap:5,alignItems:'center',minHeight:39,padding:'6px 0'}}>
                    <div>{e.lado==='local'?evento:null}</div>
                    <div style={{position:'relative',zIndex:1,textAlign:'center',color:'#fde047',fontSize:12,fontWeight:800,overflowWrap:'anywhere',border:'1px solid rgba(212,175,55,.55)',borderRadius:18,backgroundColor:'#10234d',padding:'5px 1px'}}>{e.minuto||'—'}</div>
                    <div>{e.lado==='visitante'?evento:null}</div>
                  </div>;
                })}
                </div>
                <div style={{textAlign:'center',fontSize:11,fontWeight:700,color:'#cbd5e1',padding:'8px 0 2px',borderTop:'1px solid rgba(147,197,253,.12)'}}>Final{resultadoPropio?' · '+resultadoPropio:''}</div>
                {cronologia.some(e=>!Number.isFinite(e.orden)) && <div style={{fontSize:10,color:'#cbd5e1',textAlign:'center',marginTop:5}}>Los eventos sin minuto confirmado aparecen al final.</div>}
              </> : <div style={{fontSize:12,color:'#cbd5e1',textAlign:'center'}}>Todavía no hay eventos identificados en el acta.</div>}
              {partesMarcador && !golesCoincidenMarcadorFfcv(golesVisibles,resultadoPropio) && <div style={{fontSize:11,color:'#fde047',textAlign:'center',marginTop:8}}>Goles pendientes de contrastar con el marcador oficial.</div>}
              {disciplinaConsultada?.estado==='cargando' && <div role="status" style={{fontSize:11,color:'#cbd5e1',textAlign:'center',marginTop:6}}>Consultando el acta oficial…</div>}
              <div style={{fontSize:10,color:'#cbd5e1',textAlign:'center',marginTop:8}}>Eventos identificados en el acta FFCV · mismo minuto: orden no confirmado.</div>
            </section>
          )}
          {seccionActiva === 'alineaciones' && esPartidoJugado && !esDescanso && (
            <>
              {!tieneActaDisponible ? (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    padding: 16,
                    color: '#475569',
                    fontSize: 13.5,
                    textAlign: 'center',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                  }}
                >
                  Aún no hay nombres de jugadores ni entrenadores cargados en el acta de este partido.
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: equipoVisitante ? '1fr 1fr' : '1fr',
                      gap: 10,
                      marginBottom: 14
                    }}
                  >
                    {datosLocal && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('local')}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderBottom:
                            equipoAlineacionTab === 'local'
                              ? '3px solid #f97316'
                              : '3px solid transparent',
                          borderRadius: 12,
                          padding: '11px 10px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <EscudoEquipoDetalle nombreEquipo={equipoLocal} codigoEquipo={partido?.codEquipoLocal} escudoCargado={escudoCargado} tamano={20} />
                          <span
                            style={{
                              fontSize: 12.5,
                              fontWeight: 800,
                              color: equipoAlineacionTab === 'local' ? '#ea580c' : '#334155',
                              lineHeight: 1.2
                            }}
                          >
                            {equipoLocal}
                          </span>
                        </div>
                        {datosLocal.sistema && (
                          <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                            ({datosLocal.sistema})
                          </span>
                        )}
                      </button>
                    )}

                    {equipoVisitante && datosVisitante && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('visitante')}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderBottom:
                            equipoAlineacionTab === 'visitante'
                              ? '3px solid #f97316'
                              : '3px solid transparent',
                          borderRadius: 12,
                          padding: '11px 10px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <EscudoEquipoDetalle nombreEquipo={equipoVisitante} codigoEquipo={partido?.codEquipoVisitante} escudoCargado={escudoCargado} tamano={20} />
                          <span
                            style={{
                              fontSize: 12.5,
                              fontWeight: 800,
                              color: equipoAlineacionTab === 'visitante' ? '#ea580c' : '#334155',
                              lineHeight: 1.2
                            }}
                          >
                            {equipoVisitante}
                          </span>
                        </div>
                        {datosVisitante.sistema && (
                          <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                            ({datosVisitante.sistema})
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  {alineacionActual && (
                    <div
                      style={{
                        background: 'linear-gradient(135deg, #0b1d4d 0%, #123a78 52%, #0a2459 100%)',
                        border: '1px solid rgba(244, 211, 106, 0.65)',
                        borderRadius: 16,
                        padding: '16px 14px',
                        boxShadow: '0 8px 24px rgba(2, 6, 23, 0.28)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <EscudoEquipoDetalle nombreEquipo={nombreEquipoActual} codigoEquipo={equipoAlineacionTab==='visitante'?partido?.codEquipoVisitante:partido?.codEquipoLocal} escudoCargado={escudoCargado} tamano={36} />
                        <h4
                          style={{
                            margin: 0,
                            fontSize: 17,
                            fontWeight: 900,
                            color: '#f4d36a',
                            lineHeight: 1.2
                          }}
                        >
                          {nombreEquipoActual}
                        </h4>
                      </div>

                      <details style={{marginBottom:16}}><summary style={{color:"#f4d36a",fontWeight:800,cursor:"pointer"}}>Ver alineación visual en pista</summary><AlineacionPista titulares={alineacionActual.titulares} suplentes={alineacionActual.suplentes}/></details>
                      {alineacionActual.titulares.length > 0 && (
                        <>
                          <div style={{ background: 'linear-gradient(125deg, #102b68 0%, #17458a 55%, #0c2458 100%)', border: '1px solid rgba(244, 211, 106, 0.62)', borderRadius: 9, padding: '8px 11px', fontSize: 15, fontWeight: 900, color: '#f4d36a', marginBottom: 10 }}>Titulares</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                            {alineacionActual.titulares.map((jug, i) => (
                              <div key={`tit_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`tit_${i}`} jugador={jug} mostrarDorsal={true} temaGenero={true} tonoFemenino={esCategoriaFemenina} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
                            ))}
                          </div>
                        </>
                      )}

                      {alineacionActual.suplentes.length > 0 && (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'linear-gradient(125deg, #102b68 0%, #17458a 55%, #0c2458 100%)', border: '1px solid rgba(244, 211, 106, 0.62)', borderRadius: 9, padding: '8px 11px', fontSize: 15, fontWeight: 900, color: '#f4d36a', marginBottom: 10 }}>
                            <span style={{ color: '#f4d36a', fontWeight: 900 }}>=</span>
                            <span>Suplentes</span>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                            {alineacionActual.suplentes.map((jug, i) => (
                              <div key={`sup_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`sup_${i}`} jugador={jug} mostrarDorsal={true} temaGenero={true} tonoFemenino={esCategoriaFemenina} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
                            ))}
                          </div>
                        </>
                      )}

                      {Array.isArray(alineacionActual.sinClasificar) && alineacionActual.sinClasificar.length > 0 && (
                        <>
                          <div style={{ background: '#102b68', border: '1px solid rgba(244, 211, 106, 0.62)', borderRadius: 9, padding: '8px 11px', fontSize: 15, fontWeight: 900, color: '#f4d36a', marginBottom: 10 }}>Titularidad sin confirmar</div>
                          <div style={{fontSize:12,color:'#dbeafe',marginBottom:8}}>No se asigna titularidad ni suplencia si la información oficial es contradictoria o incompleta.</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                            {alineacionActual.sinClasificar.map((jug, i) => (
                              <div key={`sc_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`sc_${i}`} jugador={jug} mostrarDorsal={true} temaGenero={true} tonoFemenino={esCategoriaFemenina} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
                            ))}
                          </div>
                        </>
                      )}

                      {alineacionActual.cuerpoTecnico.length > 0 && (
                        <>
                          <div style={{ background: 'linear-gradient(125deg, #102b68 0%, #17458a 55%, #0c2458 100%)', border: '1px solid rgba(244, 211, 106, 0.62)', borderRadius: 9, padding: '8px 11px', fontSize: 15, fontWeight: 900, color: '#f4d36a', marginBottom: 10 }}>
                            Cuerpo técnico y delegados
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {alineacionActual.cuerpoTecnico.map((miembro, i) => (
                              <FilaJugadorAlineacion key={`ct_${i}`} jugador={miembro} mostrarDorsal={false} temaGenero={true} tonoFemenino={esCategoriaFemenina} />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {seccionActiva === 'info' && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                padding: 16,
                color: '#0f172a',
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>
                Información del partido
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Competición:</strong> {competicionOficial || 'Por confirmar'}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Grupo:</strong> {grupoOficial || 'Por confirmar'}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Temporada:</strong> {datosEncuentro.temporada || 'Por confirmar'}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Fecha y jornada:</strong> {[fechaActa || 'Fecha por confirmar', jornadaTexto || 'Jornada por confirmar'].join(' · ')}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Hora:</strong> {horaPartido || 'Por confirmar'}{mostrarMapa&&eventoCalendario&&<div style={{marginTop:10}}>{eventoCalendario.esVisitante&&<ProximoDesplazamiento partidos={[eventoCalendario]}/>}<AnadirCalendario partido={eventoCalendario}/></div>}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 8 }}>
                <strong>Instalación:</strong>{' '}
                {pabellonTexto ? (
                  mostrarMapa && urlGoogleMaps ? (
                    <a
                      href={urlGoogleMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#1d4ed8', fontWeight: 700, textDecoration: 'underline' }}
                    >
                      {pabellonTexto}
                    </a>
                  ) : (
                    pabellonTexto
                  )
                ) : (
                  'Por confirmar'
                )}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: mostrarMapa && urlGoogleMaps ? 12 : 0 }}>
                <strong>Estado:</strong> {estadoFicha} · {condicion}
                {estadoEspecial && <div style={{color:'#92400e',marginTop:4}}>Estado federativo especial; no se muestra como encuentro disputado.</div>}
                {!esPartidoJugado && partido.resultadoArchivadoFfcv && <div style={{color:'#92400e',marginTop:4}}>Marcador anterior archivado: {partido.resultadoArchivadoFfcv} (no vigente).</div>}
              </div>

              {/^\d+$/.test(String(partido.codActa||'')) && <div style={{ fontSize: 13.5, color: '#334155', marginTop: 6 }}><strong>Referencia federativa:</strong> {partido.codActa}</div>}
              {esPartidoJugado && !esDescanso && camposPendientes.length>0 && <div role="status" style={{fontSize:12,color:'#92400e',marginTop:8}}><strong>Acta pendiente de contraste</strong><ul style={{paddingLeft:18,margin:'4px 0'}}>{camposPendientes.map(c=><li key={c}>{c}</li>)}</ul>Los datos no confirmados no se consideran cero.</div>}
              {mostrarMapa && urlGoogleMaps && (
                <a
                  href={urlGoogleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary maps-link-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Navigation size={14} /> <span style={{ color: "#bfdbfe", textDecoration: "underline", textUnderlineOffset: 3 }}>PÍNCHAME PARA LLEVARTE AL LUGAR</span>
                </a>
              )}
            </div>
          )}

          {seccionActiva === 'clasificacion' && esPartidoJugado && (
            <TablaClasificacionFFCV filas={clasificacionCategoria || []} />
          )}

          {seccionActiva === 'plantillas' && esPartidoJugado && (
            <div
              style={{
                background: 'linear-gradient(135deg, #0b1d4d 0%, #123a78 52%, #0a2459 100%)',
                border: '1px solid rgba(244, 211, 106, 0.65)',
                borderRadius: 16,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                boxShadow: '0 8px 24px rgba(2, 6, 23, 0.28)'
              }}
            >
              {equipoVisitante && <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
                {['local','visitante'].map(lado=><button key={lado} type="button" aria-pressed={equipoAlineacionTab===lado} onClick={()=>setEquipoAlineacionTab(lado)} style={{minHeight:44,borderRadius:10,border:equipoAlineacionTab===lado?'1px solid #D4AF37':'1px solid #647da5',backgroundColor:'#10234d',color:equipoAlineacionTab===lado?'#f4d36a':'#ffffff',fontWeight:700,fontSize:12,padding:8,cursor:'pointer',overflowWrap:'anywhere'}}>{lado==='local'?equipoLocal:equipoVisitante}</button>)}
              </div>}
              <div style={{fontWeight:900,color:'#f4d36a',fontSize:15}}>Plantilla federativa · {nombreEquipoActual}</div>
              {alineacionActual?.plantillaFederativa?.length ? alineacionActual.plantillaFederativa.map((jug,i)=><FilaJugadorAlineacion key={'plantilla_'+i} jugador={jug} mostrarDorsal={true} temaAzul={true}/>) : <div style={{color:'#dbeafe',fontSize:12}}>Plantilla federativa no disponible en la ficha sincronizada.</div>}
              <div style={{borderTop:'1px solid rgba(244,211,106,.55)',marginTop:8,paddingTop:10,fontWeight:900,color:'#f4d36a',fontSize:15}}>Convocados del partido</div>
              {alineacionActual&&<div style={{fontSize:12,color:'#dbeafe'}}>Titulares: {alineacionActual.titulares.length} · Suplentes: {alineacionActual.suplentes.length} · Sin clasificar: {alineacionActual.sinClasificar?.length||0}</div>}
              {alineacionActual &&
              [...alineacionActual.titulares, ...alineacionActual.suplentes].length > 0 ? (
                <>
                   {[...alineacionActual.titulares, ...alineacionActual.suplentes].map((jug, i) => (
                    <div key={`conv_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`conv_${i}`} jugador={jug} mostrarDorsal={true} temaAzul={true} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
                  ))}
                </>
              ) : (
                <div style={{ color: '#dbeafe', fontSize: 13.5, textAlign: 'center', fontWeight: 700 }}>
                  Sin convocados identificados en el acta de este partido.
                </div>
              )}
              {alineacionActual?.sinClasificar?.length>0&&<><div style={{fontWeight:800,color:'#f4d36a',fontSize:13}}>Jugadores sin titularidad confirmada</div>{alineacionActual.sinClasificar.map((jug,i)=><FilaJugadorAlineacion key={'pendiente_'+i} jugador={jug} mostrarDorsal={true} temaAzul={true}/>)}</>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
