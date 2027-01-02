import {marcadorEscolarNoPublicado} from './resultados-internos.js';
import { createPortal } from 'react-dom';
import ProximoDesplazamiento from './components/ProximoDesplazamiento.jsx';
import AnadirCalendario from './components/AnadirCalendario.jsx';
import CronologiaOficial from './components/CronologiaOficial.jsx';
import AlineacionPista from './components/AlineacionPista.jsx';
import AvatarJugadorCompeticion,{EnlacePlantillaFfcv} from './components/AvatarJugadorCompeticion.jsx';
import { coincideEquipoFederativoFfcv } from './identidad-ffcv.js';
import { conservarMetadatosActaFfcv, estadoEspecialEncuentroFfcv } from './metadatos-ffcv.js';
import { arbitrosParaMostrar, camposPendientesActaFfcv, camposOpcionalesSinConfirmarActaFfcv, conservarTarjetasActa, conservarArbitrosActa, conservarIncidenciasActa, construirCronologiaActa, seleccionarGolesActaFfcv, etiquetasTarjetasFfcv, minutoEventoActaFfcv, golesCoincidenMarcadorFfcv, conservarPlantillaEnActaFfcv } from './actas-ffcv.js';
import { useState, useEffect, useRef } from 'react';
import { Navigation, ExternalLink, Info, UsersRound, Clock3, Square, CircleDot, ShieldCheck, Trophy, ClipboardList, X, CalendarDays, MapPin } from 'lucide-react';

export default function PantallaDetallePartidoSeleccionado({
  partido,
  resultadoInterno=null,
  reglasLiga={},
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
  const cerrarRef = useRef(null);
  useEffect(() => {
    const anterior = document.activeElement;
    cerrarRef.current?.focus({preventScroll:true});
    return () => { if(anterior?.isConnected) anterior.focus?.({preventScroll:true}); };
  }, []);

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
    esPartidoJugado && marcadorEscolarNoPublicado(partido,partido?.categoria||categoriaActiva,reglasLiga) ? 'No publicado' :
    esPartidoJugado && esMarcadorValidoPartido(partido.resultado)
      ? String(partido.resultado).trim()
      : esPartidoJugado && esMarcadorValidoPartido(resultadoRespaldo)
      ? String(resultadoRespaldo).trim()
      : '';

  const marcadorVista=resultadoInterno?resultadoInterno.golesLocal+' - '+resultadoInterno.golesVisitante:resultadoPropio;
  const partesMarcador = /^\d+\s*-\s*\d+$/.test(marcadorVista)
    ? marcadorVista.split(/\s*-\s*/)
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

  const codigoEquipoActual=equipoAlineacionTab==='visitante'?partido?.codEquipoVisitante:partido?.codEquipoLocal;
  const esEquipoActualPropio=Boolean(esEquipoClub(nombreEquipoActual));
  const fotoActual=jug=>esEquipoActualPropio?fotoGoleador(jug?.nombre,jug?.dorsal):'';
  const fotosTecnicos={"sergio":"data:image/webp;base64,UklGRioEAABXRUJQVlA4IB4EAADwGQCdASpgAGAAPsFQn0qnpKKhsBcccPAYCWMAvciSjwrB7IRwG1dViZYzqptFOeyafwhf9N8czj60gQDh7ehdbb76tTxzFirHjQHVjfrTxFpWU2UQ3YQ2wHlBmoJPJCrGZI9CB+Rd10BXMQ06pIAWl4ZLLP2cEEarIeYn2vQ6rUJ4/W+XFnYkUAVFQSWalyprCOQrPXyaSz0MS0ulCDVLFIe2b4kXQu+4QazGR5/LXmtVFqCZoZal8ZEe7oP68K5wlQ+oiRgSYINsbLkvfjTY2itjPza4QAAA/v7sDaoHIg+MPB8RW/EOw/TzfnZ6tN/VK9iRXslrl3h3jSvRhg1Br1Scdi6o/ifF9NCvyclyNgZ3gPPZXi9gkmjGqhCbUJJAZ3UcUKZcNZUxMsBu1Q3C10psB2cNkYJqNlWENoZGfadUeup6PC26IQ286mkSUDxRNGebWTGPeL8ZCHHnUr0V1O3sTkg/kq2f02UQXA5oJ2hFZAlLi9h7vP+/PSKGhgPrONwkqVPHUQ1O90DdP6+uR95LlKn8unElzv01RMjiv0hUG82DG0LtFzbRlqtNsguLbZFU00J80A71jJK2QWiM9uEtpq3YaC6M7xtZy7FT4mmHSkdDAU1QooDjRaD29jyQkCkdBG/FRNQwpGvvAdybva86uGe3itgaV46U0ZUK2q8JzHYioml4XtgggpTKcYz2QOME9VerzwSpCWp1yeCagFSKiokiEUvbXf9enKZ4n1CZiJEzWQT2etTzrZe8IZavJmVB0jsqzPLRu6Nm3QKc2gI5venko1wp8YH8smd8J1eTCr7L4qrhUydOd/Z0joE5xyHldKsXOx+bj58GbrPRrW76juVKGi6zOW6l2lhxcXcA+xNlN56Sb1AVMG8Hd+v77Bp9KWzy+xY2GtF2/c5fx4hgg8QjfsiS+4FIEHHmo2nTr39i/fUZdbGOD4llA9qMuPpeAofwdVOoBKuEXYQMn17MmdtTAhJbKD2ijwZX/GV3LcXht58zNRkZYLfXkoBGIvh4+xdcsKTc7Ux4fPj0o3k70ElpBWQAv0zYGrn/L/U4c+6ei/sMgd5Dcb9/wPH5NzsUvtW/Qu6A2iovQNOnhhSUI1mfA+3JuWiMOdXxCP0Nfsy5k7v6ypJKO2mUq10OiLrBtDXYz7MUBURw8mA7c+l1QjSBbD98/C6B2WlkbiyDUqZ1OI17zRceHsLeHIeW0QEG4L4UifN/Tm0UMxOE1uJafHFeXYjBfurBeZd4QPWXN7dFxC/WgnlphVmxb/qr1ZkgxUOa5FxX5DEY9d3AqsRL7hdduqiGgyfUwDtJ1+QvR6lqGSnSIGfMWYoxSalOctAChh/YHFm219kQ+D/wSXH7QtixlusGxHEfO6IbSWNIkNemjAXCy7tCAAAA","dani":"data:image/webp;base64,UklGRkgFAABXRUJQVlA4IDwFAAAQHgCdASpgAGAAPt1cpk4opKMiLVd8kRAbiWYAwFwwFEEKPqbhFb1m6VfJCedcbE3ev4FEF3d/xJHL5zcnfzwUhdVCoMTTonSCRHtzqPswCp7ayhxnFS05GnX5piV5k1v7wtbVDSge7Im7vuTRTdzt8eUQj2VMQMxk5+RZtYMhu3tvp5kCCMrSvVJdTE8jOWi/J/g8TxTypNPe5CT65mMXYlnyk3DHOuFSrM4RJCNRHwi1ndkszvMBeZwIXL8UlAa7oH84P6CoOZyAs2QKdvg2Burs5mlTW17OzYnJfbOzUPQtAdomt1mEiWGJuG/D0aB1Bpp/yvcR3AAA/v4uomwIew70PN7RmA2OFhLSxetWyYS+43FmJROllUlzn9KzF8VC5bWw9jjVWfntXl1OTtYdinSKBzYeRRt1aocKilrE6dekTJ1PLszRPtZ6aalt71IHeEIYCUe5i04MlLl5PuWRUOjKFW05r0i5UW4VRsqx4MLSNUNCWHv95uqin086qA4annAPgp2EprWso/6DHIAFDDOdB/w/cHnS2WZofmcqEBPI62oOLhfOn2GGKGfqJX5U/OQsylEDjV2aRvVnfE5x/63DZ/uRa9aBTvm4RX++y7EkQkj9JH3cnUSm3UforOZ7uv/5UgWmQiSJoOd/NGPmnBQc6jTBh7wy4bLzunamiBQMRhmktaYit2m1rMQcCQQdf4rf//Gv4tCsOG3m+f/xz+TSkqh8LfrBye5seR+emDUPT0M2+AtrqXkyiJ0Y31nGUQP4H2+EvFREkK2uOg02uU2FEqbYY939hpD0v+BTxpCCP5nr6EIRr4CyegEt8w7lF0EkSW7h9arbk4CZ84sc7AFmPac8I32DjHjk0qsMAIvwJv9E70dbnQhfX1ln3UOpiN0CRz/vKQDOcy6D21pp2zpSyBSJm/VsJBgD0gyvA3D0z5RiyyycpLo3ZX0TLVu2uS18H1AnHLJFVXoquOmUELTxwPV8CULG2N6pluWft7ktXO7oIS1k3r95j40K6z04h0PSfHetStQfUL/iMNED/B5IdNGD0drPe+/LzfKy7wiwmthOral/0uLVTZnosnSbWZLo79+FcgweLNQuKb2iRpu0J/ZWAFeo9oOReBPdMbnYRNmHlb2xqNVly24B3dwZQlVYx7fsbVdZiLtjRI3SNI6w+wSN31t1RNUHG8sgcZXL+X8HU9dg6KGKk7voJZIGNLctKTdp5sSBNtjMT4WpGPN734VK/ZCsEoqffQ6wV3wc1mPzQRHSp8dcJr7rJsrW7xxFmEb3DrWZsZGi4Ue6RzHNhqlArlmt1iklOwAZu55sfjNRABTqdumuxR7UAQ435WpkQRwsoHY5bgXutba/bUs8nAqVrB3qNmV+JKGiszSQpL6DwjATkxC1CjrKSzSCE4gHDgixtF+CE0VrJ341vfTUVtr9DtE/DRRk0quoNKMKCQwR/VdxtMfqFK7GX0yWgHNwPoKLLmIrePHn1Pej7moze0JJB19t/YZ67oNFS6W1p3PDWJOIFZhWnlm4ZmJOea6AAA87qb0GjYy+sK8rKtgyRZz+SPl1c+hIcSXWosCJXRZAp/WpKydSKUi7a33IpQiXKvQiHwqr07vIvy2YNucLfII89Q1T+ePOSjH54e2n03gGDHpNO5XXlq0fn0FB3RrGegeqNlRdHcBuTvhitDNXbDiGQ1X+7V+C6CxbchkVWL4S2pErrSq5C8Ic9zSZeO4d38VSdCnw5RRedUrJkhKuEXZz8TJwAYIm4KQrfCmNPZojUhbeLgAAAA==","directiva":"data:image/webp;base64,UklGRuYDAABXRUJQVlA4INoDAABQGgCdASpgAGAAPsFQoEunpKMhrjUNmPAYCUAY5cKbj9ICh4KFZo5/RJizaO1rsWNeWE8W1tZwrt3BDG+OY5QnZ9/6IGrz8NRaH9nYhhxPvrtMu+aEwsIZtYOQnUMnu2DvnjRXth/JMW/bUp+mSe+ES4svrJLG583glOlvfrqyUmcoVnuFiafP1IoouYMvhh/N0oNtJTEdrpNWMY3vdtO/YSyTOGb6rMPYV2H/MPxjUdX7+g/SKY433IvUWNOJTdYTmcfJSvqsoJkk2HniGF2zgwlDyWaKejhuAAAA/v7CBbc796T3phCCJX+Ql38pMCPdCsxzK/IIzTZImM8y11wzQkBHKmTTW4FMAhqxjddbuZWXkRxyat/Aa8Br8HI9vnbMjrEp8nY/5chD2XbsVl8fxgdzSj5hS+A42T59L/bY7/YAzeSh0eW1DqscHsunrXvAWVuE/8SBwwRabe06XGtld91uGvTx6DXnCE4h2rgJ76x12Rg56VrJ86hl6Osg2G7ITD5pzPbcT9x0O7h5boN/zNA0wCdxLYeEpfHsURTMwJ1HiVB+1MGJpt6uMiDJUVfjn1hq9yULYprZvUxF2lBnI3nu6U4YKSLZJ+g2rZN69OzmfPBqSaSwY7hpezZKyPPCx9FRqkyQioDBGUd0E3/M3A2vYPppxx/34gCvgexW+hgoyLNNYnZz6PEByqJ7MjHHKmjLqqXts8gtXCdrMJGVtIbWiTeeUIhS+TnrnK1G13Ul2kn4UqyAQJB8ZbOG9Y4srl0g3fbKzZ85JKFToUoAhgnSSkB4BzdQr/iGqlNz11VI9RPytRCfJS2iu9j7R2roaGBT28Se8oPjP+XMk2nG9rAJ9RnqZfpoRBzn7A/lmVRQAdkPJNSsa3Y6zft0lFl3+xmFnmUroIfVyxMf7VBzLyQ+ljJRNe7htKVECyVsISXLnZ1zpIDKtmTH+95g039LLnWKqsvoVWhlTF7Wtlwia5TRA2b9pspwEWmxB7GfdfxO9K0I24HY0SsauR7RK2s/ID0ayo1svTBcTRVi/I5QHLFzQPgSht/Wy8vGMuyeZG0O0fn11x+FPVmFToh9gGr7pBBtqwD9KJMKyKvx3MvduQIquBrNjhD0OJgkjcSFCh+cCXqcLlrtX3LV3z9x9n/k95LSWsJeCj8JwKhWnA3mv6AuCqgKXemaQPgMBY/xt6OBIBHRA/DQhtihqAKE7YNPQgBH6a+rUnQM4klHBLTi/4+kPNkvL5nin1qN+MnATOvEXoxoKkcoNylz65jVU/dpgk8Kod5XAbdKMgb2h4XGQkT/Iv+bOuIAAA=="};
  const fotoTecnico=(jug)=>{const nombre=String(jug?.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,' ').trim().split(/\s+/).sort().join(' ');return ({'gomez lazaro sergio':fotosTecnicos.sergio,'daniel gomez lazaro':fotosTecnicos.dani,'jose lazaro lopez':fotosTecnicos.directiva})[nombre]||'';};
  const contextoJugador=(jug,mostrarFoto=true)=>({equipo:nombreEquipoActual,codigoEquipo:codigoEquipoActual,esPropio:esEquipoActualPropio,fotoAutorizada:esEquipoActualPropio?(mostrarFoto?fotoActual(jug):fotoTecnico(jug)):''});
  const pestanasDisponibles = [
    { id: 'info', label: 'Información', Icono: Info },
    ...(esPartidoJugado && !esDescanso
      ? [
          { id: 'alineaciones', label: 'Alineaciones', Icono: UsersRound },
          { id: 'cronologia', label: 'Cronología', Icono: Clock3 },
          { id: 'tarjetas', label: 'Tarjetas', Icono: Square },
          { id: 'goleadores', label: 'Goleadores', Icono: CircleDot },
          { id: 'arbitros', label: 'Equipo arbitral', Icono: ShieldCheck },
          { id: 'clasificacion', label: 'Clasificación', Icono: Trophy },
          { id: 'plantillas', label: 'Plantillas', Icono: ClipboardList }
        ]
      : [])
  ];

  return createPortal(
    <div className="premium-encuentro-fondo" style={{position:"fixed",inset:0,zIndex:2147483000}} onClick={onCerrar}>
      <div className="premium-encuentro" role="dialog" aria-modal="true" aria-labelledby="premium-encuentro-titulo"
        onClick={e=>e.stopPropagation()} onKeyDown={e=>{
          if(e.key==='Escape'){e.stopPropagation();onCerrar();}
          else if(e.key==='Tab'){
            const controles=Array.from(e.currentTarget.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')).filter(el=>el.getClientRects().length&&!el.closest('[inert]'));
            const primero=controles[0],ultimo=controles[controles.length-1];
            if(primero&&e.shiftKey&&document.activeElement===primero){e.preventDefault();ultimo.focus();}
            else if(ultimo&&!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primero.focus();}
          }
        }}>
        <header className="premium-encuentro-cabecera">
          <div className="premium-encuentro-superior">
            <span className="premium-encuentro-estado">FFCV · {estadoFicha}</span>
            <button type="button" ref={cerrarRef} onClick={onCerrar} className="premium-encuentro-cerrar" aria-label="Cerrar ficha del partido"><X size={20} aria-hidden="true"/></button>
          </div>
          <h2 id="premium-encuentro-titulo">{competicionTitulo}</h2>
          {(fechaCorta || jornadaTexto) && <div className="premium-encuentro-meta"><CalendarDays size={15} aria-hidden="true"/>{fechaCorta && <span>{fechaCorta}</span>}{fechaCorta && jornadaTexto && <span>·</span>}{jornadaTexto && <span>{jornadaTexto}</span>}</div>}
          {pabellonTexto && <div className="premium-encuentro-meta premium-encuentro-lugar"><MapPin size={15} aria-hidden="true"/>{mostrarMapa && urlGoogleMaps ? <a href={urlGoogleMaps} target="_blank" rel="noopener noreferrer">{pabellonTexto} <ExternalLink size={12} aria-hidden="true"/></a> : <span>{pabellonTexto}</span>}</div>}
          <div className="premium-marcador" aria-label="Enfrentamiento">
            <div className="premium-marcador-equipo">
              <EscudoEquipoDetalle nombreEquipo={equipoLocal} codigoEquipo={partido?.codEquipoLocal} escudoCargado={escudoCargado} tamano={68}/>
              <strong>{equipoLocal}</strong><small>Local</small>
            </div>
            <div className={'premium-marcador-centro'+(resultadoPropio?' premium-marcador-jugado':'')}>
              {partesMarcador ? <div className="premium-marcador-resultado" aria-label={'Resultado '+partesMarcador.join(' a ')}><span>{partesMarcador[0]}</span><span aria-hidden="true">–</span><span>{partesMarcador[1]}</span></div> : <strong>{resultadoPropio || (esPartidoJugado?'Sin marcador':horaPartido || 'Por jugar')}</strong>}
              <small>{resultadoInterno?'Interno · no oficial':esDescanso?'Descanso':esPartidoJugado?'Final':'Horario'}</small>
            </div>
            <div className="premium-marcador-equipo">
              {equipoVisitante ? <><EscudoEquipoDetalle nombreEquipo={equipoVisitante} codigoEquipo={partido?.codEquipoVisitante} escudoCargado={escudoCargado} tamano={68}/><strong>{equipoVisitante}</strong><small>Visitante</small></> : <strong>Descansa</strong>}
            </div>
          </div>
          <nav className="premium-encuentro-tabs" aria-label="Secciones de la ficha">
            {pestanasDisponibles.map(({id,label,Icono})=><button key={id} type="button" aria-pressed={seccionActiva===id} aria-expanded={id==='info' ? seccionActiva===id : undefined} onClick={()=>setSeccionActiva(actual=>id==='info' && actual===id ? null : id)}><Icono size={17} aria-hidden="true"/><span>{label}</span>{id==='info'&&<span aria-hidden="true" style={{marginLeft:'auto',width:8,height:8,flexShrink:0,borderRight:'2px solid currentColor',borderBottom:'2px solid currentColor',transform:seccionActiva===id?'rotate(225deg)':'rotate(45deg)'}}/>}</button>)}
          </nav>
        </header>
        <div className="premium-encuentro-cuerpo">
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
            <section className="competicion-goleadores-panel" aria-label="Goleadores del partido"><style>{`.competicion-goleadores-panel{display:grid;gap:12px;min-width:0;color:#fff}.competicion-goleadores-panel h3{margin:0;color:#f4d36a;font-size:17px}.competicion-goleadores-panel .competicion-equipo-goles{min-width:0;border:1px solid rgba(147,197,253,.28);border-radius:12px;overflow:hidden;background:#10233b}.competicion-goleadores-panel .competicion-equipo-goles-cabecera{display:grid!important;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:8px;padding:10px;background:#193452;border-bottom:1px solid rgba(212,175,55,.5)}.competicion-goleadores-panel .competicion-equipo-goles-cabecera strong{font-size:14px;overflow-wrap:anywhere;line-height:1.3}.competicion-goleadores-panel .competicion-equipo-goles-cabecera small{font-size:11px;color:#cbd5e1}.competicion-goleadores-panel .competicion-goleador-fila{display:grid!important;grid-template-columns:32px minmax(0,1fr) minmax(36px,auto);align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(147,197,253,.14);min-width:0}.competicion-goleadores-panel .competicion-goleador-nombre{display:flex;flex-direction:column;min-width:0;gap:2px;overflow-wrap:anywhere}.competicion-goleadores-panel .competicion-goleador-nombre strong{font-size:13px;line-height:1.35;color:#fff}.competicion-goleadores-panel .competicion-goleador-nombre small{font-size:11px;color:#cbd5e1}.competicion-goleadores-panel .competicion-goleador-minutos{font-size:13px;font-weight:800;color:#f4d36a;text-align:center;padding:5px 6px;border-radius:7px;background:rgba(212,175,55,.12);max-width:70px;overflow-wrap:anywhere}.competicion-goleadores-panel .competicion-equipo-goles p{padding:10px;margin:0;font-size:12px;color:#cbd5e1}`}</style>
              <h3>Goleadores del partido</h3>
              {!golesVisibles&&<p>No hay goles identificados en el acta sincronizada.</p>}
              {[[equipoLocal,partido?.codEquipoLocal,'local'],[equipoVisitante,partido?.codEquipoVisitante,'visitante']].filter(([nombre])=>Boolean(nombre)).map(([equipo,codigo,lado])=>{
                const propios=Boolean(esEquipoClub(equipo));
                const lista=golesVisibles?.[lado]||[];
                return <div key={lado} className="competicion-equipo-goles">
                  <div className="competicion-equipo-goles-cabecera"><EscudoEquipoDetalle nombreEquipo={equipo} codigoEquipo={codigo} tamano={30}/><strong>{equipo}</strong><small>{lado==='local'?'Local':'Visitante'}</small></div>
                  <EnlacePlantillaFfcv equipo={equipo} codigoEquipo={codigo}/>
                  {lista.length?lista.map((g,i)=><div key={lado+'_'+i} className="competicion-goleador-fila">
                    <AvatarJugadorCompeticion equipo={g.ownGoal?undefined:equipo} codigoEquipo={g.ownGoal?undefined:codigo} esPropio={propios&&!g.ownGoal} fotoAutorizada={propios&&!g.ownGoal?fotoGoleador(g.nombre,g.dorsal):''} size={32}/>
                    <div className="competicion-goleador-nombre"><strong>{g.nombre}{g.ownGoal?' (propia puerta)':''}</strong>{g.dorsal&&!g.ownGoal&&<small>#{g.dorsal}</small>}</div>
                    <span className="competicion-goleador-minutos">{g.minutos||'—'}</span>
                  </div>):<p>Sin goleadores identificados en el acta.</p>}
                </div>;
              })}
            </section>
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
                  const evento=<div className="competicion-cronologia-evento" style={{display:'flex',flexDirection:e.lado==='local'?'row':'row-reverse',alignItems:'center',gap:4,minWidth:0}}>
                    <div style={{flex:1,minWidth:0,textAlign:e.lado==='local'?'right':'left',overflowWrap:'anywhere'}}>
                      <div style={{fontWeight:700,fontSize:11,lineHeight:1.35}}>{e.dorsal?'N.º '+e.dorsal+' · ':''}{e.nombre}{e.rol?' · '+e.rol:''}</div>
                      <div style={{fontSize:10,color:'#cbd5e1',lineHeight:1.3}}>{tipo}</div>
                    </div>
                    <span aria-hidden="true" style={{fontSize:14,flexShrink:0}}>{icono}</span>
                    {!e.ownGoal&&['local','visitante'].includes(e.lado)&&<AvatarJugadorCompeticion equipo={e.lado==='local'?equipoLocal:equipoVisitante} codigoEquipo={e.lado==='local'?partido?.codEquipoLocal:partido?.codEquipoVisitante} esPropio={Boolean(esEquipoClub(e.lado==='local'?equipoLocal:equipoVisitante))} fotoAutorizada={e.tipo==='gol'&&esEquipoClub(e.lado==='local'?equipoLocal:equipoVisitante)?fotoGoleador(e.nombre,e.dorsal):''} size={28}/>} 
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
              {!resultadoInterno&&partesMarcador && !golesCoincidenMarcadorFfcv(golesVisibles,resultadoPropio) && <div style={{fontSize:11,color:'#fde047',textAlign:'center',marginTop:8}}>Goles pendientes de contrastar con el marcador oficial.</div>}
              {disciplinaConsultada?.estado==='cargando' && <div role="status" style={{fontSize:11,color:'#cbd5e1',textAlign:'center',marginTop:6}}>Consultando el acta oficial…</div>}
              <div style={{fontSize:10,color:'#cbd5e1',textAlign:'center',marginTop:8}}>Eventos identificados en el acta FFCV · mismo minuto: orden no confirmado.</div>
            </section>
          )}
          {seccionActiva === 'alineaciones' && esPartidoJugado && !esDescanso && (
            <>
              {!tieneActaDisponible ? (
                <div
                  style={{
                    backgroundColor: '#142f50',
                    border: '1px solid #647da5',
                    borderRadius: 16,
                    padding: 16,
                    color: '#dbeafe',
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
                        aria-pressed={equipoAlineacionTab==='local'} className="premium-alineacion-selector"
                        style={{
                          backgroundColor: '#142f50',
                          border: '1px solid #647da5',
                          borderBottom:
                            equipoAlineacionTab === 'local'
                              ? '3px solid #d4af37'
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
                              color: equipoAlineacionTab === 'local' ? '#f4d36a' : '#f8fafc',
                              lineHeight: 1.2
                            }}
                          >
                            {equipoLocal}
                          </span>
                        </div>
                        {datosLocal.sistema && (
                          <span style={{ fontSize: 11.5, color: '#cbd5e1', fontWeight: 600 }}>
                            ({datosLocal.sistema})
                          </span>
                        )}
                      </button>
                    )}

                    {equipoVisitante && datosVisitante && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('visitante')}
                        aria-pressed={equipoAlineacionTab==='visitante'} className="premium-alineacion-selector"
                        style={{
                          backgroundColor: '#142f50',
                          border: '1px solid #647da5',
                          borderBottom:
                            equipoAlineacionTab === 'visitante'
                              ? '3px solid #d4af37'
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
                              color: equipoAlineacionTab === 'visitante' ? '#f4d36a' : '#f8fafc',
                              lineHeight: 1.2
                            }}
                          >
                            {equipoVisitante}
                          </span>
                        </div>
                        {datosVisitante.sistema && (
                          <span style={{ fontSize: 11.5, color: '#cbd5e1', fontWeight: 600 }}>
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

                      <EnlacePlantillaFfcv equipo={nombreEquipoActual} codigoEquipo={codigoEquipoActual}/>
                      <details className="premium-pista-desplegable" open style={{marginBottom:16}}><summary style={{color:"#f4d36a",fontWeight:800,cursor:"pointer"}}>Alineación visual en pista</summary><AlineacionPista titulares={alineacionActual.titulares} suplentes={alineacionActual.suplentes} contextoJugador={contextoJugador}/></details>
                      {alineacionActual.titulares.length > 0 && (
                        <>
                          <div style={{ background: 'linear-gradient(125deg, #102b68 0%, #17458a 55%, #0c2458 100%)', border: '1px solid rgba(244, 211, 106, 0.62)', borderRadius: 9, padding: '8px 11px', fontSize: 15, fontWeight: 900, color: '#f4d36a', marginBottom: 10 }}>Titulares</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                            {alineacionActual.titulares.map((jug, i) => (
                              <div key={`tit_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`tit_${i}`} jugador={jug} {...contextoJugador(jug)} mostrarDorsal={true} temaGenero={true} tonoFemenino={esCategoriaFemenina} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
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
                              <div key={`sup_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`sup_${i}`} jugador={jug} {...contextoJugador(jug)} mostrarDorsal={true} temaGenero={true} tonoFemenino={esCategoriaFemenina} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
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
                              <div key={`sc_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`sc_${i}`} jugador={jug} {...contextoJugador(jug)} mostrarDorsal={true} temaGenero={true} tonoFemenino={esCategoriaFemenina} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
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
                              <FilaJugadorAlineacion key={`ct_${i}`} jugador={miembro} {...contextoJugador(miembro,false)} mostrarDorsal={false} temaGenero={true} tonoFemenino={esCategoriaFemenina} />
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
            <div className="premium-encuentro-info">
              <h3>Información del partido</h3>
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: 6 }}>
                <strong>Competición:</strong> {competicionOficial || 'Por confirmar'}
              </div>
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: 6 }}>
                <strong>Grupo:</strong> {grupoOficial || 'Por confirmar'}
              </div>
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: 6 }}>
                <strong>Temporada:</strong> {datosEncuentro.temporada || 'Por confirmar'}
              </div>
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: 6 }}>
                <strong>Fecha y jornada:</strong> {[fechaActa || 'Fecha por confirmar', jornadaTexto || 'Jornada por confirmar'].join(' · ')}
              </div>
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: 6 }}>
                <strong>Hora:</strong> {horaPartido || 'Por confirmar'}{mostrarMapa&&eventoCalendario&&<div style={{marginTop:10}}>{eventoCalendario.esVisitante&&<ProximoDesplazamiento partidos={[eventoCalendario]}/>}<AnadirCalendario partido={eventoCalendario}/></div>}
              </div>
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: 8 }}>
                <strong>Instalación:</strong>{' '}
                {pabellonTexto ? (
                  mostrarMapa && urlGoogleMaps ? (
                    <a
                      href={urlGoogleMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#bfdbfe', fontWeight: 700, textDecoration: 'underline' }}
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
              <div style={{ fontSize: 13.5, color: '#e1eaf5', marginBottom: mostrarMapa && urlGoogleMaps ? 12 : 0 }}>
                <strong>Estado:</strong> {estadoFicha} · {condicion}
                {estadoEspecial && <div style={{color:'#f4d36a',marginTop:4}}>Estado federativo especial; no se muestra como encuentro disputado.</div>}
                {!esPartidoJugado && partido.resultadoArchivadoFfcv && <div style={{color:'#f4d36a',marginTop:4}}>Marcador anterior archivado: {partido.resultadoArchivadoFfcv} (no vigente).</div>}
              </div>

              {/^\d+$/.test(String(partido.codActa||'')) && <div style={{ fontSize: 13.5, color: '#e1eaf5', marginTop: 6 }}><strong>Referencia federativa:</strong> {partido.codActa}</div>}
              {esPartidoJugado && !esDescanso && camposPendientes.length>0 && <div role="status" style={{fontSize:12,color:'#f4d36a',marginTop:8}}><strong>Acta pendiente de contraste</strong><ul style={{paddingLeft:18,margin:'4px 0'}}>{camposPendientes.map(c=><li key={c}>{c}</li>)}</ul>Los datos no confirmados no se consideran cero.</div>}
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
            marcadorEscolarNoPublicado(partido,partido?.categoria||categoriaActiva,reglasLiga)?<p>Competición formativa: consulta la clasificación interna en Liga. No hay clasificación oficial.</p>:<TablaClasificacionFFCV filas={clasificacionCategoria || []} />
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
              <EnlacePlantillaFfcv equipo={nombreEquipoActual} codigoEquipo={codigoEquipoActual}/>
              {alineacionActual?.plantillaFederativa?.length ? alineacionActual.plantillaFederativa.map((jug,i)=><FilaJugadorAlineacion key={'plantilla_'+i} jugador={jug} {...contextoJugador(jug)} mostrarDorsal={true} temaAzul={true}/>) : <div style={{color:'#dbeafe',fontSize:12}}>Plantilla federativa no disponible en la ficha sincronizada.</div>}
              <div style={{borderTop:'1px solid rgba(244,211,106,.55)',marginTop:8,paddingTop:10,fontWeight:900,color:'#f4d36a',fontSize:15}}>Convocados del partido</div>
              {alineacionActual&&<div style={{fontSize:12,color:'#dbeafe'}}>Titulares: {alineacionActual.titulares.length} · Suplentes: {alineacionActual.suplentes.length} · Sin clasificar: {alineacionActual.sinClasificar?.length||0}</div>}
              {alineacionActual &&
              [...alineacionActual.titulares, ...alineacionActual.suplentes].length > 0 ? (
                <>
                   {[...alineacionActual.titulares, ...alineacionActual.suplentes].map((jug, i) => (
                    <div key={`conv_${i}`} onClick={e=>{if(e.target.closest?.("button,a,input,select,textarea,details,label"))return;const ficha=e.currentTarget.querySelector("details[data-ficha-deportiva]");if(ficha)ficha.open=!ficha.open;}}><FilaJugadorAlineacion key={`conv_${i}`} jugador={jug} {...contextoJugador(jug)} mostrarDorsal={true} temaAzul={true} />{renderFichaDeportiva?.(jug,nombreEquipoActual,partido?.categoria||categoriaActiva)}</div>
                  ))}
                </>
              ) : (
                <div style={{ color: '#dbeafe', fontSize: 13.5, textAlign: 'center', fontWeight: 700 }}>
                  Sin convocados identificados en el acta de este partido.
                </div>
              )}
              {alineacionActual?.sinClasificar?.length>0&&<><div style={{fontWeight:800,color:'#f4d36a',fontSize:13}}>Jugadores sin titularidad confirmada</div>{alineacionActual.sinClasificar.map((jug,i)=><FilaJugadorAlineacion key={'pendiente_'+i} jugador={jug} {...contextoJugador(jug)} mostrarDorsal={true} temaAzul={true}/>)}</>}
            </div>
          )}
        </div>
      </div>
    </div>
    , document.body
  );
}
