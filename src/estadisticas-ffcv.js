import {marcadorEscolarNoPublicado} from './resultados-internos.js';
import { golesCoincidenMarcadorFfcv, golPropiaPuerta, conservarTarjetasActa } from './actas-ffcv.js';
import { EQUIPOS_PREMIOS_2026 } from './premios-colectivos.js';
import { convocatoriaCompatible } from '../server/convocatorias.js';
import { dorsalGoleadorNormalizado, nombreAbreviadoCompatible, nombreGoleadorNormalizado, vincularGoleadorAlineacion } from '../server/hitos-goleadores.js';

const marcador = valor => String(valor ?? '').replace(/\s/g, '').replace(/[–—:]/g, '-');
const jugado = p => ['jugado','jugados','finalizado','disputado'].includes(String(p?.estado || '').trim().toLowerCase())
  && !p.estadoFederativoEspecial && !/aplaz|suspend|cancel|anulad/i.test(p.estadoFederativoOriginal || '');

// Una sola versión del acta por partido. No completar goles dudosos con una copia antigua.
// null indica información pendiente, y dos listas vacías representan un 0-0 validado.
export function golesParaEstadisticas(p) {
  if (marcadorEscolarNoPublicado(p,p?.categoria) || !jugado(p) || p.goleadoresContrastadosFfcv === false ||
      (p.actaMarcadorConsultado && marcador(p.actaMarcadorConsultado) !== marcador(p.resultado))) return null;
  const listas = {};
  for (const lado of ['local','visitante']) {
    const lista = p.goleadores?.[lado];
    if (!Array.isArray(lista) || lista.some(g => !String(g?.nombre ?? '').trim())) return null;
    listas[lado] = lista.map(g => ({ ...g, minutos: String(g.minutos ?? g.minuto ?? ''), ownGoal: golPropiaPuerta(g) }));
  }
  return golesCoincidenMarcadorFfcv(listas, p.resultado) ? listas : null;
}

// Un segundo gol del mismo jugador en el mismo minuto es otro evento dentro
// del acta validada. Las copias del acta reutilizan los mismos ordinales.
export function ordinalGol(contadores, firma) {
  const n = (contadores.get(firma) || 0) + 1;
  contadores.set(firma, n);
  return firma + '|' + n;
}

export function minutosDelJugador(p, lado, coincide) {
  const lista = golesParaEstadisticas(p)?.[lado];
  if (!lista) return null;
  return lista.filter(g => !g.ownGoal && coincide(g.nombre,g.dorsal??g.numero)).flatMap(g => {
    const minutos = g.minutos.split(',').map(m => m.trim()).filter(Boolean);
    return minutos.length ? minutos : ['No consta'];
  });
}

// Un gol propio en un acta contrastada puede acreditar participación aunque
// figure «no disputada». Los minutos son los del gol, nunca tiempo de juego.
export function minutosGolAcreditado(p, ficha, jugador) {
  const lado = String(p?.condicion || '').trim().toLowerCase();
  if (!['local','visitante'].includes(lado) || p.fuenteActa !== 'Acta oficial FFCV' ||
      !/^\d{1,20}$/.test(String(p.codActa || '')) || p.conflictoCopiasActa ||
      !convocatoriaCompatible(p,jugador) || !ficha || ficha.participacionEnRevision || ficha.titularidadEnRevision) return null;
  const rival = lado === 'local' ? 'visitante' : 'local';
  const club = nombre => /\brafael\s+altamira\b/i.test(nombre || '');
  if ((p[lado] && !club(p[lado])) || club(p[rival]) || club(p.rival)) return null;
  const lista = golesParaEstadisticas(p)?.[lado];
  if (!lista) return null;
  const equipo = lado === 'local' ? p.actaLocal : p.actaVisitante;
  const alineacion = ['titulares','suplentes','sinClasificar'].flatMap(k=>Array.isArray(equipo?.[k]) ? equipo[k] : []).filter(Boolean);
  const dorsal = dorsalGoleadorNormalizado(ficha.dorsal);
  if (!dorsal || dorsal !== dorsalGoleadorNormalizado(jugador.dorsal) ||
      nombreGoleadorNormalizado(ficha.nombre).split(' ').filter(t=>t.length>1).length < 2 ||
      !nombreAbreviadoCompatible(jugador.nombre,ficha.nombre) ||
      alineacion.filter(f=>dorsalGoleadorNormalizado(f?.dorsal) === dorsal).length !== 1 ||
      !alineacion.includes(ficha)) return null;
  const minutos = [];
  for (const g of lista) {
    if (g.ownGoal || !nombreAbreviadoCompatible(g.nombre,ficha.nombre)) continue;
    const numero = g.dorsal ?? g.numero;
    if (String(g.numero ?? '').trim() && dorsalGoleadorNormalizado(g.numero) !== dorsal) return null;
    if (vincularGoleadorAlineacion({...g,dorsal:numero},alineacion) !== ficha) return null;
    if (!String(numero ?? '').trim() &&
        (nombreGoleadorNormalizado(g.nombre) !== nombreGoleadorNormalizado(ficha.nombre) ||
         alineacion.some(f=>f!==ficha && nombreAbreviadoCompatible(g.nombre,f?.nombre)))) return null;
    const marcas = g.minutos.split(',').map(m=>m.trim()).filter(Boolean);
    if (marcas.some(m=>!/^\d{1,3}['’′]?$/.test(m) || parseInt(m,10)>120)) return null;
    minutos.push(...(marcas.length ? marcas : ['No consta']));
  }
  return minutos;
}

// La Copa comparte equipo con la liga, pero conserva su propio archivo de actas.
const equiposEstadisticas = {...EQUIPOS_PREMIOS_2026, copa:{equipo:'26848'}};
const categoria = texto => {
  const normal = String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if (/\bcopa\b/.test(normal)) return 'copa';
  return normal.match(/\b(benjamin|alevin|juvenil|valenta)\b/)?.[1];
};

// Esta vista no modifica ni el calendario ni el archivo de actas.
export function partidosParaEstadisticas(partidos, resultados, respaldo) {
  const porActa = new Map();
  for (const [clave, jornada] of Object.entries(resultados || {})) {
    const cat = clave.split('-')[0];
    if (!equiposEstadisticas[cat]?.equipo || !Array.isArray(jornada?.partidos)) continue;
    for (const q of jornada.partidos) {
      if (!q?.codActa || q.fuenteActa !== 'Acta oficial FFCV') continue;
      const id = cat + '|' + q.codActa;
      const previo = porActa.get(id);
      // Conservar también las versiones oficiales anteriores para recuperar un
      // desglose completo si la consulta más reciente es incompleta.
      porActa.set(id, [...(previo || []), q]);
    }
  }
  return (Array.isArray(partidos) ? partidos : []).map(p => {
    if (!jugado(p)) return p ? {...p, goleadores:null, goleadoresContrastadosFfcv:false} : p;
    const cat = categoria(p.categoria);
    const versiones = (porActa.get(cat + '|' + p.codActa) || []).sort((a,b) => String(b.actaConsultadaEn || '').localeCompare(String(a.actaConsultadaEn || '')));
    const q = versiones[0];
    const lado = String(p.condicion || '').trim().toLowerCase();
    if (!['local','visitante'].includes(lado)) return {...p, goleadores:null, goleadoresContrastadosFfcv:false};
    if (q) {
      const codigo = lado === 'local' ? q.codEquipoLocal : q.codEquipoVisitante;
      const esClub = codigo ? String(codigo) === equiposEstadisticas[cat].equipo : /\brafael\s+altamira\b/i.test(q[lado] || '');
      if (!esClub || !jugado(q) || marcador(q.resultado) !== marcador(p.resultado) ||
          (q.jornada && p.jornada && Number(q.jornada) !== Number(p.jornada))) {
        return {...p, goleadores:null, goleadoresContrastadosFfcv:false};
      }
      // Una consulta parcial no invalida una versión oficial previamente contrastada
      // del mismo encuentro, siempre que el marcador siga siendo idéntico.
      const anterior = versiones.find(v => {
        const cod = lado === 'local' ? v.codEquipoLocal : v.codEquipoVisitante;
        return (cod ? String(cod) === equiposEstadisticas[cat].equipo : /\brafael\s+altamira\b/i.test(v[lado] || ''))
          && marcador(v.resultado) === marcador(q.resultado)
          && (!v.jornada || !p.jornada || Number(v.jornada) === Number(p.jornada))
          && golesParaEstadisticas(v);
      });
      const goles = golesParaEstadisticas(q) || (anterior ? golesParaEstadisticas(anterior) : null) || (
        p.goleadoresContrastadosFfcv === true &&
        p.fuenteActa === 'Acta oficial FFCV' &&
        String(p.codActa) === String(q.codActa)
          ? golesParaEstadisticas(p) : null
      );
      return {...p, fuenteActa:q.fuenteActa, goleadores:goles, goleadoresContrastadosFfcv:!!goles,
        actaMarcadorConsultado:q.resultado, actaLocal:q.actaLocal || p.actaLocal,
        actaVisitante:q.actaVisitante || p.actaVisitante, tarjetas:conservarTarjetasActa(p.tarjetas,q.tarjetas)};
    }
    const copia = respaldo?.(p);
    const sinEventos = !p.goleadores?.local?.length && !p.goleadores?.visitante?.length;
    const usarCopia = sinEventos && !p.actaConsultadaEn && p.fuenteActa !== 'Acta oficial FFCV'
      && copia?.goleadores && marcador(copia.resultado) === marcador(p.resultado)
      && p.codActa && copia.codActa && String(copia.codActa) === String(p.codActa);
    const goles = golesParaEstadisticas(usarCopia ? {...p, goleadores:copia.goleadores} : p);
    return {...p, goleadores:goles, goleadoresContrastadosFfcv:!!goles};
  });
}

// Cobertura de los partidos cargados, no de la temporada completa. El marcador 
// no permite atribuir goles individuales cuando la cronología es inconsistente.
export function coberturaActaRanking(p, lado) {
  if (!jugado(p) || !['local','visitante'].includes(lado)) return null;
  const m = marcador(p.resultado).match(/^(\d+)-(\d+)$/);
  if (!m) return null;
  const golesMarcador = Number(m[lado === 'local' ? 1 : 2]);
  const listas = golesParaEstadisticas(p);
  return { partidos: 1, actasValidadas: listas ? 1 : 0, actasPendientes: listas ? 0 : 1,
    golesMarcador, golesSinDesgloseValidado: listas ? 0 : golesMarcador };
}

const competicionesRanking = {
  benjamin:['905431808','905431813'], alevin:['905431795','905431799'],
  juvenil:['905431683','905431686'], valenta:['905431728','905431730'], copa:['905432516','908272186']
};
export function urlRankingOficialFfcv(cat) {
  const clave = categoria(String(cat || '').toLowerCase().includes('copa') ? 'copa' : cat);
  const ids = competicionesRanking[clave];
  if (!ids) return null;
  const query = new URLSearchParams({cod_temporada:'22', codcompeticion:ids[0], codgrupo:ids[1]});
  return 'https://competiciones.ffcv.es/estadisticas/estadisticas.php?' + query;
}
