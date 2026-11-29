import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { db } from './firebase';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  Calendar,
  Bell,
  Shield,
  MapPin,
  Clock,
  Trash2,
  Trophy,
  Lock,
  Unlock,
  User,
  Award,
  Camera,
  KeyRound,
  Navigation,
  LogOut,
  UserPlus,
  Phone,
  RefreshCw,
  ExternalLink,
  Pencil,
  ClipboardPaste
} from 'lucide-react';

const NOMBRE_CLUB_APP = 'C.D. Rafael Altamira Picanya';
const NOMBRE_CREADOR_APP = '@dagakol';
const PIN_INICIAL_OBLIGATORIO = '1234';
const PIN_DIRECTIVA_INICIAL = '1980';
const MAX_PERFILES_ESPECIALES_DIRECTIVA = 4;
const MAX_PARTIDOS_POR_IMPORTACION = 120;
const MAX_EQUIPOS_CLASIFICACION = 30;
const TTL_SINCRONIZACION_MS = 6 * 60 * 60 * 1000;

const URL_PARTIDOS_FUTBUTEO_CLUB =
  'https://futbuteo.com/valencia/equipo/c-d-rafael-altamira-picanya';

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
  'Copa Valenta ♀',
  'Promoción Valenta ♀'
];

const CATEGORIAS_VISIBLES_CLUB = [
  'Benjamín ♂',
  'Juvenil ♂',
  'Alevín ♂',
  'Copa Valenta ♀',
  'Promoción Valenta ♀'
];

const FUENTES_CLASIFICACION_CLUB = [
  {
    categoria: 'Benjamín ♂',
    url: 'https://www.elbalondelacomunitat.es/competicion/905431808/grupo/905431813/clasificacion'
  },
  {
    categoria: 'Juvenil ♂',
    url: 'https://www.elbalondelacomunitat.es/competicion/905431683/grupo/905431686/clasificacion'
  },
  {
    categoria: 'Alevín ♂',
    url: 'https://www.elbalondelacomunitat.es/competicion/905431795/grupo/905431799/clasificacion'
  },
  {
    categoria: 'Copa Valenta ♀',
    url: 'https://futbuteo.com/valencia/club/team_panel/c-d-rafael-altamira-picanya-a-iv-la-nostra-copa-valenta-futbol-sala-grup-2-valencia#tabla'
  },
  {
    categoria: 'Promoción Valenta ♀',
    url: 'https://solofutsal.es/liga-autonomica-femenina-comunidad-valenciana-grupo-2/clasificacion'
  }
];

const CATEGORIAS_FUENTES_FIJAS = new Set([
  'promocion valenta',
  'alevin',
  'juvenil',
  'benjamin'
]);

const MESES_NOMBRE_A_IDX = {
  ene: 0,
  enero: 0,
  feb: 1,
  febrero: 1,
  mar: 2,
  marzo: 2,
  abr: 3,
  abril: 3,
  may: 4,
  mayo: 4,
  jun: 5,
  junio: 5,
  jul: 6,
  julio: 6,
  ago: 7,
  agosto: 7,
  sep: 8,
  sept: 8,
  septiembre: 8,
  setiembre: 8,
  oct: 9,
  octubre: 9,
  nov: 10,
  noviembre: 10,
  dic: 11,
  diciembre: 11
};

const REGEX_FECHA_TEXTO = /\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/;
const REGEX_DIA_FECHA_LARGA =
  /^(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|lun|mar|mié|mie|jue|vie|sáb|sab|dom)\s*,?\s*\d{1,2}\s+(de\s+)?[a-záéíóú]{3,}(\s+de\s+\d{4})?$/i;
const REGEX_SOLO_JORNADA = /^jornada\s*\d+(\s*\([^)]*\))?$/i;

function inferirAnioTemporadaPorMes(mesIdx, anioExplicito = null) {
  if (anioExplicito && !Number.isNaN(Number(anioExplicito))) {
    const a = Number(anioExplicito);
    return a < 100 ? 2000 + a : a;
  }
  return mesIdx >= 9 ? 2026 : 2027;
}

function decodificarEntidadesHtml(texto) {
  let str = String(texto || '');
  if (!str.includes('&')) return str;

  for (let i = 0; i < 4; i++) {
    const antes = str;
    str = str
      .replace(/&#x([0-9a-fA-F]+);?/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&#(\d+);?/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
      .replace(/&apos;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&aacute;/gi, 'á')
      .replace(/&eacute;/gi, 'é')
      .replace(/&iacute;/gi, 'í')
      .replace(/&oacute;/gi, 'ó')
      .replace(/&uacute;/gi, 'ú')
      .replace(/&ntilde;/gi, 'ñ')
      .replace(/&Aacute;/gi, 'Á')
      .replace(/&Eacute;/gi, 'É')
      .replace(/&Iacute;/gi, 'Í')
      .replace(/&Oacute;/gi, 'Ó')
      .replace(/&Uacute;/gi, 'Ú')
      .replace(/&Ntilde;/gi, 'Ñ');

    if (typeof document !== 'undefined' && str.includes('&')) {
      try {
        const el = document.createElement('textarea');
        el.innerHTML = str;
        str = el.value;
      } catch {
      }
    }

    if (str === antes || !str.includes('&')) break;
  }

  return str;
}

function guardarLocalSeguro(clave, valor) {
  try {
    const serializado = typeof valor === 'string' ? valor : JSON.stringify(valor);
    localStorage.setItem(clave, serializado);
  } catch {
  }
}

function leerListaLocal(clave, respaldo) {
  try {
    const saved = localStorage.getItem(clave);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
  }
  return respaldo;
}

function limpiarTelefono(tel) {
  return String(tel || '').replace(/[^\d+]/g, '').trim();
}

function normalizarEdad(edad) {
  const num = Number(String(edad ?? '').trim());
  if (!Number.isInteger(num) || num < 1 || num > 99) return '';
  return String(num);
}

function obtenerUrlGoogleMapsPabellon(pabellonTexto, rivalTexto = '') {
  const limpio = decodificarEntidadesHtml(pabellonTexto).trim();
  const rivalLimpio = decodificarEntidadesHtml(rivalTexto).trim();

  if (!limpio || /pabell[oó]n municipal picanya/i.test(limpio)) {
    const destinoCasa = 'Pabellón Municipal de Picanya, Picanya, Valencia';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destinoCasa)}`;
  }

  const matchVisitante = limpio.match(/^Pabell[oó]n visitante\s*\((.+)\)$/i);
  let consulta = limpio;

  if (matchVisitante) {
    const dentroParentesis = matchVisitante[1].trim();
    const nombreObjetivo =
      /rival por confirmar/i.test(dentroParentesis) &&
      rivalLimpio &&
      !/rival por confirmar/i.test(rivalLimpio)
        ? rivalLimpio
        : dentroParentesis;

    consulta = /pabell[oó]n|polideportivo|campo|pista|colegio|pavell[oó]/i.test(nombreObjetivo)
      ? `${nombreObjetivo}, Valencia`
      : `Pabellón ${nombreObjetivo}, Valencia`;
  } else if (!/valencia/i.test(consulta)) {
    consulta = `${consulta}, Valencia`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}

function esFraseOResiduoNoEquipo(texto) {
  const limpio = decodificarEntidadesHtml(texto)
    .replace(/["'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  if (!limpio || limpio.length < 2) return true;
  if (/^[a-z]{1,2}$/.test(limpio)) return true;
  if (/^\d+\s+equipos?$/i.test(limpio)) return true;

  const frasesInvalidas = new Set([
    'contra',
    'vs',
    'casa',
    'fuera',
    'en el campo de',
    'en campo de',
    'visita a',
    'visita al',
    'campo de',
    'pabellon de',
    'pabellón de',
    'polideportivo de',
    'próximamente',
    'proximamente',
    'por confirmar',
    'rival por confirmar',
    'descansa',
    'próximos partidos',
    'proximos partidos',
    'últimos resultados',
    'ultimos resultados',
    'solo para el club',
    'cartel del finde para el tablón',
    'cartel del finde para el tablon',
    'cartel del finde'
  ]);

  if (frasesInvalidas.has(limpio)) return true;
  if (limpio.includes('cartel del finde') || limpio.includes('solo para el club')) return true;
  if (/^(contra|visita a|visita al|en el campo de|en campo de|campo de)\b/i.test(limpio)) {
    return true;
  }

  return false;
}

function esTextoFechaOJornada(texto) {
  const t = decodificarEntidadesHtml(texto).trim();
  if (!t) return true;
  if (REGEX_DIA_FECHA_LARGA.test(t)) return true;
  if (REGEX_SOLO_JORNADA.test(t)) return true;
  if (/^\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?(\s*[·|-]?\s*([01]?\d|2[0-3]):[0-5]\d)?$/.test(t)) {
    return true;
  }
  const low = t.toLowerCase();
  const tieneMes =
    /\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|sept|oct|nov|dic)\b/.test(
      low
    );
  const tieneDiaSemana =
    /\b(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|lun|mar|mié|mie|jue|vie|sáb|sab|dom)\b/.test(
      low
    );
  if (
    (tieneMes || tieneDiaSemana) &&
    !/\b(c\.?d\.?|c\.?f\.?s?\.?|f\.?s\.?|futsal|club|sport|atletico|atlético|union|unión|valencia|picanya|torrent|maristas|salesianos)\b/i.test(
      low
    )
  ) {
    return true;
  }
  return false;
}

function esRivalValido(rival) {
  const lim = decodificarEntidadesHtml(rival).trim();
  return !esFraseOResiduoNoEquipo(lim) && !esTextoFechaOJornada(lim);
}

function esRivalOCategoriaFemenina(texto) {
  const limpio = decodificarEntidadesHtml(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return (
    /\bvalenta\b/.test(limpio) ||
    /\bfem\b/.test(limpio) ||
    /\bfemenin[oa]\b/.test(limpio) ||
    /santa ana algemesi/.test(limpio) ||
    /inter marjal/.test(limpio) ||
    /maristas cullera/.test(limpio) ||
    /maguen alfafar/.test(limpio) ||
    /l'olleria/.test(limpio) ||
    /c\.?f\.?s\.?f\.?\s+alianca/.test(limpio)
  );
}

function esLineaCompeticion(linea) {
  const norm = decodificarEntidadesHtml(linea)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  if (!norm) return false;
  return (
    norm.includes('futbol sala') ||
    norm.includes('liga provincial') ||
    norm.includes('regional') ||
    norm.includes('nostra copa') ||
    norm.includes('promocion') ||
    norm.includes('valenta') ||
    /\bgrup\s*\d+\b/.test(norm) ||
    /\bgrupo\s*\d+\b/.test(norm)
  );
}

function detectarCategoriaImportada(texto, categoriaForzada = '') {
  const raw = decodificarEntidadesHtml(texto);
  const tLimpio = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const baseEncontrada = CATEGORIAS_BASE.find((cat) => {
    const limpio = cat
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return new RegExp(`\\b${limpio}\\b`).test(tLimpio);
  });

  if (baseEncontrada) {
    const signo =
      tLimpio.includes('valenta') || tLimpio.includes('femenin') || raw.includes('♀')
        ? '♀'
        : '♂';
    return `${baseEncontrada} ${signo}`;
  }

  if (tLimpio.includes('nostra copa') || tLimpio.includes('navarti')) {
    return 'Copa Valenta ♀';
  }

  if (
    tLimpio.includes('promocion') ||
    tLimpio.includes('valenta') ||
    esRivalOCategoriaFemenina(raw)
  ) {
    return 'Promoción Valenta ♀';
  }

  if (categoriaForzada && String(categoriaForzada).trim()) {
    const forz = String(categoriaForzada).trim();
    if (!/^senior\b/i.test(forz)) return forz;
  }

  return '';
}

function extraerFechaDeTexto(texto) {
  const str = decodificarEntidadesHtml(texto);
  const horaMatch = str.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
  const hora = horaMatch ? horaMatch[0] : '';

  const matchFecha = str.match(REGEX_FECHA_TEXTO);
  if (matchFecha) {
    const dia = matchFecha[1].padStart(2, '0');
    const mes = matchFecha[2].padStart(2, '0');
    let anio = matchFecha[3];
    if (anio.length === 2) anio = `20${anio}`;
    return hora ? `${dia}-${mes}-${anio} · ${hora}` : `${dia}-${mes}-${anio}`;
  }

  const matchDiaMesTexto = str.match(
    /\b(\d{1,2})\s+(?:de\s+)?(ene|enero|feb|febrero|mar|marzo|abr|abril|may|mayo|jun|junio|jul|julio|ago|agosto|sep|sept|septiembre|setiembre|oct|octubre|nov|noviembre|dic|diciembre)(?:\s+(?:de\s+)?(\d{2,4}))?\b/i
  );
  if (matchDiaMesTexto) {
    const dia = matchDiaMesTexto[1].padStart(2, '0');
    const mesClave = matchDiaMesTexto[2]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const mesIdx = MESES_NOMBRE_A_IDX[mesClave];
    const mesNum = mesIdx !== undefined ? String(mesIdx + 1).padStart(2, '0') : '01';
    const anio = inferirAnioTemporadaPorMes(mesIdx ?? 0, matchDiaMesTexto[3] || null);
    const base = `${dia}-${mesNum}-${anio}`;
    return hora ? `${base} · ${hora}` : base;
  }

  if (esTextoFechaOJornada(str)) {
    return hora && !str.includes(hora) ? `${str.trim()} · ${hora}` : str.trim();
  }

  return '';
}

function limpiarNombreRival(texto) {
  let limpio = decodificarEntidadesHtml(texto)
    .replace(/\bJornada\s*\d+\s*\([^)]*\)/gi, '')
    .replace(/\bJornada\s*\d+\b/gi, '')
    .replace(/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/g, '')
    .replace(/\b([01]?\d|2[0-3]):[0-5]\d\b/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (esFraseOResiduoNoEquipo(limpio) || esTextoFechaOJornada(limpio) || esLineaCompeticion(limpio)) {
    return '';
  }

  const low = limpio.toLowerCase();
  if (!limpio || low.includes('grup ') || low.includes('grupo ')) {
    return '';
  }
  return limpio;
}

function esEquipoClubAltamira(nombre) {
  return /rafael altamira|picanya/i.test(decodificarEntidadesHtml(nombre));
}

function normalizarMarcadorPartido(valor) {
  const limpio = decodificarEntidadesHtml(valor).trim();
  if (!limpio || /^vs$/i.test(limpio)) return 'VS';
  const matchMarcador = limpio.match(/(\d+)\s*[-–:]\s*(\d+)/);
  if (matchMarcador) {
    return `${matchMarcador[1]} - ${matchMarcador[2]}`;
  }
  return limpio;
}

function parsearPartidosDesdeTexto(textoCrudo, categoriaForzada = '') {
  const lineas = decodificarEntidadesHtml(textoCrudo)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const resultados = [];
  let seccionActual = 'proximos';
  let fechaActual = '';
  let horaActual = '';
  let competicionActual = '';
  let localidadActual = '';
  let equiposEnBloque = [];
  let golesEnBloque = [];

  const regexDiaEncabezado =
    /^(LUNES|MARTES|MIERCOLES|MIÉRCOLES|JUEVES|VIERNES|SABADO|SÁBADO|DOMINGO|LUN|MAR|MIÉ|MIE|JUE|VIE|SÁB|SAB|DOM)\s*,?\s*\d{1,2}\s+(DE\s+)?[A-ZÁÉÍÓÚ]{3,}/i;
  const regexJornadaEncabezado = /^Jornada\s*\d+/i;

  const cerrarBloqueSiHayPartido = () => {
    if (equiposEnBloque.length < 2) {
      equiposEnBloque = [];
      golesEnBloque = [];
      return;
    }

    const eq1 = equiposEnBloque[0];
    const eq2 = equiposEnBloque[1];
    const eq1EsAltamira = esEquipoClubAltamira(eq1);
    const eq2EsAltamira = esEquipoClubAltamira(eq2);

    if (!eq1EsAltamira && !eq2EsAltamira) {
      equiposEnBloque = [];
      golesEnBloque = [];
      return;
    }

    const clubLocal = 'C.D. Rafael Altamira FS';
    let esFuera = false;
    let rival = '';

    if (eq1EsAltamira && !eq2EsAltamira) {
      rival = limpiarNombreRival(eq2);
      esFuera = localidadActual === 'FUERA' ? true : false;
    } else if (eq2EsAltamira && !eq1EsAltamira) {
      rival = limpiarNombreRival(eq1);
      esFuera = localidadActual === 'CASA' ? false : true;
    } else {
      equiposEnBloque = [];
      golesEnBloque = [];
      return;
    }

    if (!esRivalValido(rival)) {
      equiposEnBloque = [];
      golesEnBloque = [];
      return;
    }

    const fechaBase = fechaActual || 'Por confirmar';
    const fechaCompleta =
      horaActual && !fechaBase.includes(horaActual)
        ? `${fechaBase} · ${horaActual}`
        : fechaBase;

    let resultadoDetectado = 'VS';
    if (golesEnBloque.length >= 2) {
      const g1 = golesEnBloque[0];
      const g2 = golesEnBloque[1];
      resultadoDetectado = `${g1} - ${g2}`;
    } else if (seccionActual === 'jugados') {
      resultadoDetectado = 'VS';
    }

    const catDetectada = detectarCategoriaImportada(
      `${competicionActual} ${eq1} ${eq2}`,
      categoriaForzada
    );

    if (catDetectada) {
      resultados.push({
        categoria: catDetectada,
        local: esFuera ? rival : clubLocal,
        visitante: esFuera ? clubLocal : rival,
        fecha: fechaCompleta,
        pabellon: esFuera
          ? `Pabellón visitante (${rival})`
          : 'Pabellón Municipal Picanya',
        resultado: resultadoDetectado
      });
    }

    equiposEnBloque = [];
    golesEnBloque = [];
    localidadActual = '';
  };

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];

    if (/^pr[oó]ximos partidos$/i.test(linea)) {
      cerrarBloqueSiHayPartido();
      seccionActual = 'proximos';
      continue;
    }

    if (/^[uú]ltimos resultados$/i.test(linea)) {
      cerrarBloqueSiHayPartido();
      seccionActual = 'jugados';
      continue;
    }

    if (
      /^cartel del finde\b/i.test(linea) ||
      /^solo para el club$/i.test(linea) ||
      /^\d+\s+equipos?$/i.test(linea) ||
      linea === '‹' ||
      linea === '›'
    ) {
      continue;
    }

    if (/^(CASA|FUERA)$/i.test(linea)) {
      localidadActual = linea.toUpperCase();
      cerrarBloqueSiHayPartido();
      continue;
    }

    if (/^\d{1,2}$/.test(linea)) {
      if (equiposEnBloque.length >= 2 && golesEnBloque.length < 2) {
        golesEnBloque.push(Number(linea));
        if (golesEnBloque.length === 2) {
          cerrarBloqueSiHayPartido();
        }
      }
      continue;
    }

    if (/^[A-ZÁÉÍÓÚÑ]{1,2}$/.test(linea)) {
      continue;
    }

    if (/^([01]?\d|2[0-3]):[0-5]\d$/.test(linea)) {
      if (equiposEnBloque.length >= 2) cerrarBloqueSiHayPartido();
      horaActual = linea;
      continue;
    }

    if (regexJornadaEncabezado.test(linea)) {
      if (equiposEnBloque.length >= 2) cerrarBloqueSiHayPartido();
      const numJornada = linea.match(/^Jornada\s*\d+/i)?.[0] || linea;
      const fechaEnJornada = extraerFechaDeTexto(linea);
      fechaActual = fechaEnJornada ? `${fechaEnJornada} (${numJornada})` : numJornada;
      continue;
    }

    if (regexDiaEncabezado.test(linea) || esTextoFechaOJornada(linea)) {
      if (equiposEnBloque.length >= 2) cerrarBloqueSiHayPartido();
      const fExtraida = extraerFechaDeTexto(linea);
      fechaActual = fExtraida || linea;
      const horaEnLinea = linea.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
      if (horaEnLinea) horaActual = horaEnLinea[0];
      continue;
    }

    if (esLineaCompeticion(linea)) {
      if (equiposEnBloque.length >= 2) cerrarBloqueSiHayPartido();
      competicionActual = linea;
      continue;
    }

    const partesGuion = linea.split(/\s+(?:-|–|—|vs\.?)\s+/i).map((s) => s.trim()).filter(Boolean);
    if (partesGuion.length >= 2) {
      cerrarBloqueSiHayPartido();
      const eqIzq = partesGuion[0];
      const eqDer = partesGuion[1];
      if (!/^descansa(-\d+)?$/i.test(eqIzq) && !/^descansa(-\d+)?$/i.test(eqDer)) {
        const izqAlt = esEquipoClubAltamira(eqIzq);
        const derAlt = esEquipoClubAltamira(eqDer);
        if (izqAlt || derAlt) {
          const clubLocal = 'C.D. Rafael Altamira FS';
          const esFuera = derAlt && !izqAlt;
          const rival = limpiarNombreRival(esFuera ? eqIzq : eqDer);
          const cat = detectarCategoriaImportada(
            `${competicionActual} ${linea}`,
            categoriaForzada
          );
          if (rival && esRivalValido(rival) && cat) {
            const marcadorMatch = linea.match(/(?:^|\s)(\d{1,2})\s*[-–:]\s*(\d{1,2})(?:\s|$)/);
            const fechaBase = fechaActual || 'Por confirmar';
            const fechaCompleta =
              horaActual && !fechaBase.includes(horaActual)
                ? `${fechaBase} · ${horaActual}`
                : fechaBase;
            resultados.push({
              categoria: cat,
              local: esFuera ? rival : clubLocal,
              visitante: esFuera ? clubLocal : rival,
              fecha: fechaCompleta,
              pabellon: esFuera
                ? `Pabellón visitante (${rival})`
                : 'Pabellón Municipal Picanya',
              resultado: marcadorMatch
                ? `${marcadorMatch[1]} - ${marcadorMatch[2]}`
                : 'VS'
            });
          }
        }
      }
      continue;
    }

    if (!esFraseOResiduoNoEquipo(linea)) {
      if (equiposEnBloque.length >= 2) {
        cerrarBloqueSiHayPartido();
      }
      equiposEnBloque.push(linea);
    }
  }

  cerrarBloqueSiHayPartido();

  return resultados;
}

function parsearPartidosDesdeHtml(htmlTexto, categoriaForzada = '') {
  if (!htmlTexto || typeof DOMParser === 'undefined') return [];
  try {
    const parser = new DOMParser();
    const docHtml = parser.parseFromString(htmlTexto, 'text/html');
    const textoPlano = docHtml.body ? docHtml.body.innerText || docHtml.body.textContent || '' : '';
    return parsearPartidosDesdeTexto(textoPlano, categoriaForzada);
  } catch {
    return [];
  }
}

function normalizarNombreEquipoClasificacion(nombre) {
  const limpio = sanearNombreEquipoTabla(nombre);
  const s = String(limpio || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/["'’]/g, '')
    .replace(/\b(c\.?d\.?|c\.?f\.?s?\.?|f\.?s\.?|futsal|club|deportivo)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (/rafael altamira|picanya/.test(s)) return 'cd_rafael_altamira';
  return s;
}

function esLineaCabeceraOEscudo(linea) {
  const t = decodificarEntidadesHtml(linea).trim();
  if (!t) return true;
  if (/^escudo\s+de\b/i.test(t)) return true;
  if (/^#?\s*equipo\s+(pts|pj|pg)\b/i.test(t)) return true;
  if (/desliza la tabla/i.test(t)) return true;
  if (/^(g\s+victoria|e\s+empate|p\s+derrota|qué se juega)/i.test(t)) return true;
  if (
    /^(pts|pj|pg|pe|pp|gf|gc|dif|forma|g|e|p)\b/i.test(t) &&
    !/[a-z]{4,}/i.test(t.replace(/\b(pts|pj|pg|pe|pp|gf|gc|dif|forma)\b/gi, ''))
  ) {
    return true;
  }
  return false;
}

function esLineaSoloNumerosEstadistica(linea) {
  const limpio = String(linea || '').trim();
  if (!limpio) return false;
  return /^[+-]?\d+(?:\s+[+-]?\d+)+$/.test(limpio);
}

function sanearNombreEquipoTabla(entrada) {
  const partes = Array.isArray(entrada) ? entrada : [String(entrada || '')];
  const filtradas = partes
    .flatMap((p) => decodificarEntidadesHtml(p).split(/\r?\n/))
    .map((p) =>
      decodificarEntidadesHtml(p)
        .replace(/^forma\s+\d+\s+/i, '')
        .replace(/^escudo\s+de\s+/i, '')
        .trim()
    )
    .filter((p) => p && !esLineaCabeceraOEscudo(p) && !/^\d{1,2}\.?$/.test(p));

  let unido = '';
  for (const parte of filtradas) {
    const sinPosYEscudo = parte
      .replace(/^\d{1,2}\s+escudo\s+de\s+/i, '')
      .replace(/^escudo\s+de\s+/i, '')
      .trim();

    if (!sinPosYEscudo) continue;

    if (!unido) {
      unido = sinPosYEscudo;
      continue;
    }

    if (/^['"]?[a-z0-9]{1,3}['"]?$/i.test(sinPosYEscudo)) {
      unido = `${unido} ${sinPosYEscudo}`;
      continue;
    }

    const unidoNorm = unido.toLowerCase().replace(/\s+/g, ' ');
    const parteNorm = sinPosYEscudo.toLowerCase().replace(/\s+/g, ' ');
    if (parteNorm === unidoNorm || unidoNorm.endsWith(parteNorm)) {
      continue;
    }
    unido = `${unido} ${sinPosYEscudo}`;
  }

  let limpio = decodificarEntidadesHtml(unido).replace(/\s{2,}/g, ' ').trim();

  const mitad = Math.floor(limpio.length / 2);
  if (limpio.length >= 10) {
    for (let len = mitad; len >= 6; len--) {
      const candidata = limpio.slice(0, len).trim();
      if (!candidata) continue;
      const escaped = candidata.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regexRepetido = new RegExp(`^${escaped}\\s+${escaped}(?:\\s+${escaped})*$`, 'i');
      if (regexRepetido.test(limpio)) {
        limpio = candidata;
        break;
      }
    }
  }

  return limpio.trim();
}

function calcularDifClasificacion(gf, gc, difManual) {
  if (difManual !== undefined && difManual !== null && String(difManual).trim() !== '') {
    const num = Number(String(difManual).trim());
    if (!Number.isNaN(num)) return num;
  }
  return Number(gf || 0) - Number(gc || 0);
}

function formatearDif(dif) {
  const n = Number(dif || 0);
  return n > 0 ? `+${n}` : `${n}`;
}

function extraerEstadisticasFilaClasificacion(nums) {
  let pj = 0;
  let pts = 0;
  let pg = 0;
  let pe = 0;
  let pp = 0;
  let gf = 0;
  let gc = 0;
  let dif = null;

  if (!nums || nums.length < 2) {
    return { pj, pts, pg, pe, pp, gf, gc, dif: 0 };
  }

  if (nums.length >= 8) {
    pj = nums[0] ?? 0;
    pg = nums[1] ?? 0;
    pe = nums[2] ?? 0;
    pp = nums[3] ?? 0;
    gf = nums[4] ?? 0;
    gc = nums[5] ?? 0;
    dif = nums[6] ?? (gf - gc);
    pts = nums[7] ?? 0;
  } else if (nums.length === 7) {
    pj = nums[0] ?? 0;
    pg = nums[1] ?? 0;
    pe = nums[2] ?? 0;
    pp = nums[3] ?? 0;
    gf = nums[4] ?? 0;
    gc = nums[5] ?? 0;
    pts = nums[6] ?? 0;
    dif = gf - gc;
  } else if (nums.length >= 4) {
    pj = nums[0] ?? 0;
    pts = nums[1] ?? 0;
    gf = nums[2] ?? 0;
    gc = nums[3] ?? 0;
    dif = gf - gc;
  } else {
    pj = nums[0] ?? 0;
    pts = nums[1] ?? 0;
    gf = nums[2] ?? 0;
    gc = 0;
    dif = gf - gc;
  }

  return {
    pj,
    pts,
    pg,
    pe,
    pp,
    gf,
    gc,
    dif: calcularDifClasificacion(gf, gc, dif)
  };
}

function parsearClasificacionDesdeTexto(textoCrudo, categoriaForzada = '') {
  const lineas = decodificarEntidadesHtml(textoCrudo)
    .replace(/\s*\|\s*/g, '\t')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !esLineaCabeceraOEscudo(l));

  const equipos = [];
  let posPendiente = null;
  let lineasNombrePendientes = [];

  const finalizarFilaConNumeros = (nums, posExplicita = null) => {
    if (!nums || nums.length < 2) return;
    const nombreFinal = sanearNombreEquipoTabla(lineasNombrePendientes);

    if (nombreFinal.length >= 2 && !/^\d+$/.test(nombreFinal) && !esFraseOResiduoNoEquipo(nombreFinal)) {
      const stats = extraerEstadisticasFilaClasificacion(nums);
      equipos.push({
        categoria: categoriaForzada || '',
        pos: posExplicita || posPendiente || equipos.length + 1,
        equipo: nombreFinal,
        ...stats
      });
    }

    posPendiente = null;
    lineasNombrePendientes = [];
  };

  for (const linea of lineas) {
    if (esLineaCabeceraOEscudo(linea)) {
      continue;
    }

    if (linea.includes('\t')) {
      const celdas = linea.split('\t').map((c) => c.trim()).filter(Boolean);
      const posCelda = /^\d{1,2}\.?$/.test(celdas[0] || '') ? Number(celdas[0].replace('.', '')) : null;
      const inicioEq = posCelda !== null ? 1 : 0;
      const numsCeldas = [];
      const eqPartes = [];

      for (let i = inicioEq; i < celdas.length; i++) {
        if (/^[+-]?\d+$/.test(celdas[i])) {
          numsCeldas.push(Number(celdas[i]));
        } else {
          eqPartes.push(celdas[i]);
        }
      }

      if (eqPartes.length > 0 && numsCeldas.length >= 2) {
        lineasNombrePendientes = eqPartes;
        finalizarFilaConNumeros(numsCeldas, posCelda);
        continue;
      }
    }

    const limpiaForma = linea.replace(/^forma\s+\d+\s+/i, '').trim();
    if (esLineaCabeceraOEscudo(limpiaForma)) {
      continue;
    }

    if (/^\d{1,2}\.?$/.test(limpiaForma)) {
      posPendiente = Number(limpiaForma.replace('.', ''));
      lineasNombrePendientes = [];
      continue;
    }

    if (esLineaSoloNumerosEstadistica(limpiaForma)) {
      const nums = limpiaForma.split(/\s+/).map(Number);
      finalizarFilaConNumeros(nums);
      continue;
    }

    const matchConPos = limpiaForma.match(/^(\d{1,2})\s*[.)-]??\s+(.+?)\s+([+-]?\d+(?:\s+[+-]?\d+){1,8})$/);
    if (matchConPos) {
      const posNum = Number(matchConPos[1]);
      const equipoNombre = sanearNombreEquipoTabla([matchConPos[2]]);
      const nums = matchConPos[3].trim().split(/\s+/).map(Number);
      if (equipoNombre.length >= 2 && nums.length >= 2) {
        posPendiente = posNum;
        lineasNombrePendientes = [equipoNombre];
        finalizarFilaConNumeros(nums, posNum);
        continue;
      }
    }

    const matchSinPos = limpiaForma.match(/^(.+?)\s+([+-]?\d+(?:\s+[+-]?\d+){2,8})$/);
    if (matchSinPos) {
      const equipoNombre = sanearNombreEquipoTabla([
        ...lineasNombrePendientes,
        matchSinPos[1]
      ]);
      const nums = matchSinPos[2].trim().split(/\s+/).map(Number);
      if (equipoNombre.length >= 2 && nums.length >= 3) {
        lineasNombrePendientes = [equipoNombre];
        finalizarFilaConNumeros(nums, posPendiente);
        continue;
      }
    }

    if (/^['"]?[a-z0-9]{1,3}['"]?$/i.test(limpiaForma) && lineasNombrePendientes.length > 0) {
      lineasNombrePendientes.push(limpiaForma);
      continue;
    }

    lineasNombrePendientes.push(limpiaForma);
  }

  return equipos;
}

function normalizarEquipoClave(nombre) {
  return normalizarNombreEquipoClasificacion(nombre);
}

function normalizarFechaClave(fechaStr) {
  const raw = decodificarEntidadesHtml(fechaStr).trim();
  const m = raw.match(REGEX_FECHA_TEXTO);
  if (m) {
    const d = m[1].padStart(2, '0');
    const mes = m[2].padStart(2, '0');
    let a = m[3];
    if (a.length === 2) a = `20${a}`;
    return `${d}-${mes}-${a}`;
  }

  const mMesTexto = raw.match(
    /\b(\d{1,2})\s+(?:de\s+)?(ene|enero|feb|febrero|mar|marzo|abr|abril|may|mayo|jun|junio|jul|julio|ago|agosto|sep|sept|septiembre|setiembre|oct|octubre|nov|noviembre|dic|diciembre)(?:\s+(?:de\s+)?(\d{2,4}))?\b/i
  );
  if (mMesTexto) {
    const d = mMesTexto[1].padStart(2, '0');
    const mesClave = mMesTexto[2]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const mesIdx = MESES_NOMBRE_A_IDX[mesClave];
    const mesNum = mesIdx !== undefined ? String(mesIdx + 1).padStart(2, '0') : '01';
    const anio = inferirAnioTemporadaPorMes(mesIdx ?? 0, mMesTexto[3] || null);
    return `${d}-${mesNum}-${anio}`;
  }

  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizarClavePartido(partido) {
  const cat = normalizarCategoria(partido?.categoria || '');
  const fecha = normalizarFechaClave(partido?.fecha);
  const equiposOrdenados = [
    normalizarEquipoClave(partido?.local),
    normalizarEquipoClave(partido?.visitante)
  ]
    .filter(Boolean)
    .sort()
    .join('__');
  return `${cat}|${fecha}|${equiposOrdenados}`;
}

function normalizarClaveClasificacion(item) {
  const cat = normalizarCategoria(item?.categoria || '');
  const eq = normalizarNombreEquipoClasificacion(item?.equipo || '');
  if (!eq) return '';
  return `${cat}|${eq}`;
}

function obtenerMarcaTiempoPartido(partido) {
  const textoCompleto = decodificarEntidadesHtml(
    `${partido?.fecha || ''} ${partido?.local || ''} ${partido?.visitante || ''}`
  ).trim();
  if (!textoCompleto) return Number.MAX_SAFE_INTEGER;

  const horaMatch = textoCompleto.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  const horas = horaMatch ? Number(horaMatch[1]) : 23;
  const minutos = horaMatch ? Number(horaMatch[2]) : 59;

  const fechaCompletaMatch = textoCompleto.match(REGEX_FECHA_TEXTO);
  if (fechaCompletaMatch) {
    const dia = Number(fechaCompletaMatch[1]);
    const mes = Number(fechaCompletaMatch[2]) - 1;
    let anio = Number(fechaCompletaMatch[3]);
    if (anio < 100) anio += 2000;
    const d = new Date(anio, mes, dia, horas, minutos, 0);
    if (!Number.isNaN(d.getTime())) return d.getTime();
  }

  const fechaMesTextoMatch = textoCompleto.match(
    /\b(\d{1,2})\s+(?:de\s+)?(ene|enero|feb|febrero|mar|marzo|abr|abril|may|mayo|jun|junio|jul|julio|ago|agosto|sep|sept|septiembre|setiembre|oct|octubre|nov|noviembre|dic|diciembre)(?:\s+(?:de\s+)?(\d{2,4}))?\b/i
  );
  if (fechaMesTextoMatch) {
    const dia = Number(fechaMesTextoMatch[1]);
    const mesClave = fechaMesTextoMatch[2]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const mesIdx = MESES_NOMBRE_A_IDX[mesClave];
    if (mesIdx !== undefined) {
      const anio = inferirAnioTemporadaPorMes(mesIdx, fechaMesTextoMatch[3] || null);
      const d = new Date(anio, mesIdx, dia, horas, minutos, 0);
      if (!Number.isNaN(d.getTime())) return d.getTime();
    }
  }

  return Number.MAX_SAFE_INTEGER;
}

function esPartidoYaJugado(partido, ahoraMs = Date.now()) {
  const res = String(partido?.resultado || 'VS').trim().toUpperCase();
  if (res && res !== 'VS') return true;
  const ts = obtenerMarcaTiempoPartido(partido);
  if (ts === Number.MAX_SAFE_INTEGER) return false;
  return ts < ahoraMs - 2 * 60 * 60 * 1000;
}

function separarPartidosProximosYJugados(lista) {
  const ahoraMs = Date.now();
  const proximos = [];
  const jugados = [];

  for (const p of lista || []) {
    if (esPartidoYaJugado(p, ahoraMs)) {
      jugados.push(p);
    } else {
      proximos.push(p);
    }
  }

  proximos.sort((a, b) => {
    const tA = obtenerMarcaTiempoPartido(a);
    const tB = obtenerMarcaTiempoPartido(b);
    if (tA !== tB) return tA - tB;
    return String(a?.categoria || '').localeCompare(String(b?.categoria || ''), 'es');
  });

  jugados.sort((a, b) => {
    const tA = obtenerMarcaTiempoPartido(a);
    const tB = obtenerMarcaTiempoPartido(b);
    if (tA !== tB) return tB - tA;
    return String(a?.categoria || '').localeCompare(String(b?.categoria || ''), 'es');
  });

  return { proximos, jugados };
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

function TextoConSignoGenero({ texto }) {
  if (!texto) return null;
  const partes = String(texto).split(/(♀|♂)/g);
  return (
    <>
      {partes.map((parte, idx) => {
        if (parte === '♀') {
          return (
            <span key={idx} className="signo-mujer">
              ♀
            </span>
          );
        }
        if (parte === '♂') {
          return (
            <span key={idx} className="signo-hombre">
              ♂
            </span>
          );
        }
        return <React.Fragment key={idx}>{parte}</React.Fragment>;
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
      <select
        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}
        value={valorActual}
        onChange={(e) => onChangeValor(e.target.value)}
        required
      >
        <option value="">Selecciona tu categoría *</option>
        {CATEGORIAS_CLUB.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      <div className="selector-genero-grid">
        <button
          type="button"
          className={`btn-genero ${generoActual === '♂' ? 'activo-hombre' : ''}`}
          onClick={() => seleccionar(baseActual, '♂')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-hombre">♂</span>
        </button>
        <button
          type="button"
          className={`btn-genero ${generoActual === '♀' ? 'activo-mujer' : ''}`}
          onClick={() => seleccionar(baseActual, '♀')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-mujer">♀</span>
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

function normalizarCategoria(cat) {
  return String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[♂♀]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarDorsal(dorsal) {
  const limpio = String(dorsal || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^0+(?=\d)/, '');
  return limpio;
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
          <div className="mi-perfil-dorsal">#{dorsalLimpio}</div>
        )}
        <div className="mi-perfil-nombre">{perfil.nombre}</div>
        <div className="mi-perfil-rol">
          {sinDorsalUsuarioActual ? (
            <TextoConSignoGenero texto={perfil.categoria || perfil.rol} />
          ) : (
            <>
              {perfil.rol} · <TextoConSignoGenero texto={perfil.categoria || 'Sin categoría'} />
              {edadLimpia ? ` · ${edadLimpia} años` : ''}
            </>
          )}
        </div>
        {perfil.telefono && (
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
            Tel: {perfil.telefono}
          </div>
        )}
        <button type="button" className="btn-primary" onClick={handleAbrirEditarPerfil}>
          Editar foto, nombre, dorsal, edad, teléfono o contraseña
        </button>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
          App creada por <strong>{NOMBRE_CREADOR_APP}</strong>
        </div>
      </div>
    </div>
  );
}

const DEMO_PARTIDOS = [
  {
    id: 'demo_ben_hoy_27',
    categoria: 'Benjamín ♂',
    local: 'C.D. Rafael Altamira Picanya',
    visitante: "Salesianos San Antonio Abad 'A'",
    fecha: '27-11-2026 · 18:00 CET',
    pabellon: 'Pabellón Municipal Picanya',
    resultado: 'VS',
    asistentes: []
  },
  {
    id: 'demo_ale_hoy_27',
    categoria: 'Alevín ♂',
    local: "Salesianos San Antonio Abad 'A'",
    visitante: "C.D. Rafael Altamira Picanya 'A'",
    fecha: '27-11-2026 · 19:15 CET',
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    resultado: 'VS',
    asistentes: []
  },
  {
    id: 'demo_juv_1',
    categoria: 'Juvenil ♂',
    local: "C.F.S. Aliança Quart de Poblet 'A'",
    visitante: "C.D. Rafael Altamira Picanya 'A'",
    fecha: '28-11-2026 · 11:00 CET',
    pabellon: 'Pista Colegio Publico Juan Comenius Pabellon',
    resultado: 'VS',
    asistentes: ['Carlos M.', 'Javier G.', 'Marc N.']
  },
  {
    id: 'demo_prom_1',
    categoria: 'Promoción Valenta ♀',
    local: "C.D. Rafael Altamira Picanya 'A'",
    visitante: 'Maristas Cullera',
    fecha: '28-11-2026 · 20:30 CET',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: 'VS',
    asistentes: []
  },
  {
    id: 'demo_copa_1',
    categoria: 'Copa Valenta ♀',
    local: 'Santa Ana Algemesí C.D.',
    visitante: "C.D. Rafael Altamira Picanya 'A'",
    fecha: '24-01-2027 · 13:00 CET',
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    resultado: 'VS',
    asistentes: []
  }
];

const DEMO_CLASIFICACION = [
  { id: 'c_ben_1', categoria: 'Benjamín ♂', pos: 1, equipo: "Col. Trinitarias Valencia 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_2', categoria: 'Benjamín ♂', pos: 2, equipo: "Col. Santo Villanueva (Agustinos) 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_3', categoria: 'Benjamín ♂', pos: 3, equipo: "Salesianos San Antonio Abad 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_4', categoria: 'Benjamín ♂', pos: 4, equipo: "S.D. San Pedro Pascual 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_5', categoria: 'Benjamín ♂', pos: 5, equipo: "C.D. Sagrada Familia 'A'", pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_6', categoria: 'Benjamín ♂', pos: 6, equipo: "C.E. La Anunciación 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_7', categoria: 'Benjamín ♂', pos: 7, equipo: 'C.D. Juan Comenius', pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_8', categoria: 'Benjamín ♂', pos: 8, equipo: "C.B. Inmaculada Corazon de María 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_9', categoria: 'Benjamín ♂', pos: 9, equipo: 'C.D. Rafael Altamira Picanya', pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_10', categoria: 'Benjamín ♂', pos: 10, equipo: "EDELWEISS SCHOOL 'A'", pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 },
  { id: 'c_ben_11', categoria: 'Benjamín ♂', pos: 11, equipo: "Col. Niño Jesús 'A'", pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, dif: 0, pts: 0 }
];

const DEMO_PLANTILLA = [
  { id: 'p1', dorsal: '10', nombre: 'Marc Navarro', posicion: 'Pívot', categoria: 'Juvenil ♂', edad: '17', goles: 14, foto: '', telefono: '' },
  { id: 'p2', dorsal: '7', nombre: 'Alejandro Ruiz', posicion: 'Ala', categoria: 'Juvenil ♂', edad: '17', goles: 11, foto: '', telefono: '' },
  { id: 'p3', dorsal: '4', nombre: 'Javier Gómez', posicion: 'Cierre', categoria: 'Juvenil ♂', edad: '18', goles: 6, foto: '', telefono: '' },
  { id: 'p4', dorsal: '1', nombre: 'Carlos Martínez', posicion: 'Portero', categoria: 'Juvenil ♂', edad: '17', goles: 1, foto: '', telefono: '' }
];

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
    mapa: 'https://www.google.com/maps/search/?api=1&query=Pabellon+Municipal+Picanya'
  },
  {
    nombre: 'Pabellón El Vedat',
    zona: 'Torrent · Desplazamientos',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Pabellon+El+Vedat+Torrent'
  }
];

const ENTRENOS = [
  { categoria: 'Juvenil / Cadete ♂ / ♀', dias: 'Lunes y Miércoles · 18:30 - 20:00' },
  { categoria: 'Alevín / Benjamín ♂ / ♀', dias: 'Martes y Jueves · 17:30 - 18:45' }
];

function perfilJugadorCompleto(p) {
  if (!p) return false;
  if (esRolSinDorsal(p.rol)) {
    return Boolean(p.nombre && p.nombre.trim().length >= 2 && p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  }
  const nombreOk = Boolean(p.nombre && p.nombre.trim().length >= 2);
  const dorsalOk = Boolean(p.dorsal && String(p.dorsal).trim().length > 0 && String(p.dorsal).trim() !== '0');
  const categoriaOk = Boolean(p.categoria && String(p.categoria).trim().length > 0);
  const telefonoOk = Boolean(limpiarTelefono(p.telefono).length >= 6);
  const edadOk = Boolean(normalizarEdad(p.edad));
  const pinOk = Boolean(p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  return nombreOk && dorsalOk && categoriaOk && telefonoOk && edadOk && pinOk;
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

export default function App() {
  const [tab, setTabState] = useState(() => {
    const savedTab = localStorage.getItem('cdra_tab_activa') || 'partidos';
    return savedTab === 'chat' ? 'partidos' : savedTab;
  });
  const setTab = (nuevaTab) => {
    const segura = nuevaTab === 'chat' ? 'partidos' : nuevaTab;
    setTabState(segura);
    guardarLocalSeguro('cdra_tab_activa', segura);
  };

  const irAAvisosAlEntrar = () => {
    setAvisosSubtab('avisos');
    setTab('avisos');
  };

  const [categoriaActiva, setCategoriaActiva] = useState(() => {
    const guardada = localStorage.getItem('cdra_categoria_activa') || '';
    if (guardada && CATEGORIAS_VISIBLES_CLUB.some((c) => normalizarCategoria(c) === normalizarCategoria(guardada))) {
      return guardada;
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

  const [partidosSubtab, setPartidosSubtab] = useState('proximos');
  const [partidoSeleccionadoId, setPartidoSeleccionadoId] = useState(null);
  const [ligaSubtab, setLigaSubtab] = useState('tabla');
  const [avisosSubtab, setAvisosSubtab] = useState('avisos');
  const [perfilSubtab, setPerfilSubtab] = useState('mi-perfil');
  const [generoPerfilesTab, setGeneroPerfilesTab] = useState('masculina');
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('cdra_admin_activa') === '1');
  const [firebaseOk, setFirebaseOk] = useState(false);
  const [refrescandoDatos, setRefrescandoDatos] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [mostrarPegarPartidos, setMostrarPegarPartidos] = useState(false);
  const [textoPegadoPartidos, setTextoPegadoPartidos] = useState('');
  const [mostrarPegarClasificacion, setMostrarPegarClasificacion] = useState(false);
  const [textoPegadoClasificacion, setTextoPegadoClasificacion] = useState('');
  const [fuentesClasificacion] = useState(() => {
    const guardadas = leerListaLocal('cdra_fuentes_clasificacion', []);
    if (!Array.isArray(guardadas) || guardadas.length === 0) {
      return FUENTES_CLASIFICACION_CLUB;
    }
    return FUENTES_CLASIFICACION_CLUB.map((base) => {
      if (CATEGORIAS_FUENTES_FIJAS.has(normalizarCategoria(base.categoria))) {
        return base;
      }
      const coincidente = guardadas.find(
        (g) => g?.url && normalizarCategoria(g.categoria) === normalizarCategoria(base.categoria)
      );
      return coincidente ? { ...base, url: coincidente.url } : base;
    });
  });
  const [sincronizandoUrls, setSincronizandoUrls] = useState(false);
  const [escudoCargado, setEscudoCargado] = useState(true);

  const [permisoNotifMovil, setPermisoNotifMovil] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [alertaAvisoEntrante, setAlertaAvisoEntrante] = useState(null);
  const avisosVistosRef = useRef(new Set());
  const inicializadoAvisosRef = useRef(false);
  const nombreUsuarioActualRef = useRef('');

  const [pinDirectiva, setPinDirectiva] = useState(() => {
    return localStorage.getItem('cdra_pin_directiva') || PIN_DIRECTIVA_INICIAL;
  });
  const [pinDirActualInput, setPinDirActualInput] = useState('');
  const [pinDirNuevoInput, setPinDirNuevoInput] = useState('');
  const [pinDirConfirmInput, setPinDirConfirmInput] = useState('');

  const [perfil, setPerfil] = useState(() => {
    const saved = localStorage.getItem('cdra_perfil');
    return saved
      ? JSON.parse(saved)
      : {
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
  });

  useEffect(() => {
    nombreUsuarioActualRef.current = (perfil?.nombre || '').trim().toLowerCase();
  }, [perfil?.nombre]);

  const [perfilesClub, setPerfilesClub] = useState(() =>
    deduplicarPerfilesLista(leerListaLocal('cdra_perfiles_club', []))
  );

  const [sesionIniciada, setSesionIniciada] = useState(() => {
    return localStorage.getItem('cdra_sesion_activa') === '1';
  });

  const [identificadorLoginInput, setIdentificadorLoginInput] = useState('');
  const [pinLoginInput, setPinLoginInput] = useState('');
  const [modoRegistroJugador, setModoRegistroJugador] = useState(false);
  const [forzarOnboarding, setForzarOnboarding] = useState(false);

  const [formNombre, setFormNombre] = useState(perfil.nombre || '');
  const [formCorreo, setFormCorreo] = useState(perfil.correo || '');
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
  const puedeGestionarAlaYGoles =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedePublicarAvisos =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const sinDorsalUsuarioActual = esRolSinDorsal(perfil?.rol);

  const [partidos, setPartidos] = useState(() => leerListaLocal('cdra_partidos_local', DEMO_PARTIDOS));
  const [clasificacion, setClasificacion] = useState(() => leerListaLocal('cdra_clasificacion_local', DEMO_CLASIFICACION));
  const [plantilla, setPlantilla] = useState(() => leerListaLocal('cdra_plantilla_local', DEMO_PLANTILLA));
  const [avisos, setAvisos] = useState(() => leerListaLocal('cdra_avisos_local', DEMO_AVISOS));
  const [editandoAvisoId, setEditandoAvisoId] = useState(null);
  const [formEdicionAviso, setFormEdicionAviso] = useState({
    titulo: '',
    mensaje: '',
    urgente: false
  });

  const partidosLenRef = useRef(partidos.length);
  const clasifLenRef = useRef(clasificacion.length);
  const plantillaLenRef = useRef(plantilla.length);

  useEffect(() => {
    partidosLenRef.current = partidos.length;
    clasifLenRef.current = clasificacion.length;
    plantillaLenRef.current = plantilla.length;
  }, [partidos.length, clasificacion.length, plantilla.length]);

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
      alert('Este navegador no soporta notificaciones nativas del sistema, pero verás las alertas destacadas dentro de la app.');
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
        alert('Has bloqueado las notificaciones del navegador. Puedes activarlas en los ajustes del sitio en tu móvil.');
      }
    } catch {
      alert('No se pudo solicitar el permiso de notificaciones en este dispositivo.');
    }
  };

  const guardarPartidosLocal = (lista) => {
    const saneada = (lista || []).map((p) => ({
      ...p,
      local: decodificarEntidadesHtml(p?.local || ''),
      visitante: decodificarEntidadesHtml(p?.visitante || ''),
      fecha: decodificarEntidadesHtml(p?.fecha || ''),
      pabellon: decodificarEntidadesHtml(p?.pabellon || ''),
      resultado: normalizarMarcadorPartido(p?.resultado || 'VS')
    }));
    setPartidos(saneada);
    guardarLocalSeguro('cdra_partidos_local', saneada);
  };

  const guardarClasificacionLocal = (lista) => {
    const saneada = (lista || []).map((item) => ({
      ...item,
      equipo: sanearNombreEquipoTabla([item?.equipo])
    }));
    setClasificacion(saneada);
    guardarLocalSeguro('cdra_clasificacion_local', saneada);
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

  const cargarPerfilesSiToca = useCallback(async (forzar = false) => {
    const ahora = Date.now();
    const ultimaSyncPerfiles = Number(localStorage.getItem('cdra_last_sync_perfiles_at') || '0');
    if (!forzar && ahora - ultimaSyncPerfiles < TTL_SINCRONIZACION_MS) {
      return;
    }
    try {
      const snapPerfiles = await getDocs(query(collection(db, 'perfiles'), limit(25)));
      setFirebaseOk(true);
      guardarLocalSeguro('cdra_last_sync_perfiles_at', String(Date.now()));
      if (!snapPerfiles.empty) {
        const docsPerfiles = snapPerfiles.docs.map((d) => ({ id: d.id, ...d.data() }));
        const limpia = deduplicarPerfilesLista(docsPerfiles);
        setPerfilesClub(limpia);
        guardarLocalSeguro('cdra_perfiles_club', limpia);
      }
    } catch {
    }
  }, []);

  const cargarDatosUnaVez = useCallback(async (forzar = false, incluirPerfiles = false) => {
    const ahora = Date.now();
    const ultimaSync = Number(localStorage.getItem('cdra_last_sync_at') || '0');
    const tieneDatosLocales =
      partidosLenRef.current > 0 || clasifLenRef.current > 0 || plantillaLenRef.current > 0;

    if (!forzar && tieneDatosLocales && ahora - ultimaSync < TTL_SINCRONIZACION_MS) {
      setFirebaseOk(true);
      if (incluirPerfiles) {
        await cargarPerfilesSiToca(false);
      }
      return { partidosCargados: partidos };
    }

    setRefrescandoDatos(true);
    let partidosCargados = partidos;
    try {
      const peticiones = [
        getDocs(query(collection(db, 'partidos'), orderBy('createdAt', 'desc'), limit(120))),
        getDocs(query(collection(db, 'clasificacion'), orderBy('pts', 'desc'), limit(MAX_EQUIPOS_CLASIFICACION))),
        getDocs(query(collection(db, 'plantilla'), orderBy('createdAt', 'asc'), limit(25))),
        getDocs(query(collection(db, 'avisos'), orderBy('createdAt', 'desc'), limit(8)))
      ];
      if (incluirPerfiles || forzar) {
        peticiones.push(getDocs(query(collection(db, 'perfiles'), limit(25))));
      }

      const resultados = await Promise.all(peticiones);
      const [snapPartidos, snapClasif, snapPlantilla, snapAvisos, snapPerfiles] = resultados;

      setFirebaseOk(true);
      const ahoraSync = String(Date.now());
      guardarLocalSeguro('cdra_last_sync_at', ahoraSync);

      if (!snapPartidos.empty) {
        const docsPartidos = snapPartidos.docs.map((d) => {
          const raw = d.data();
          return {
            id: d.id,
            ...raw,
            local: decodificarEntidadesHtml(raw?.local || ''),
            visitante: decodificarEntidadesHtml(raw?.visitante || ''),
            fecha: decodificarEntidadesHtml(raw?.fecha || ''),
            pabellon: decodificarEntidadesHtml(raw?.pabellon || ''),
            resultado: normalizarMarcadorPartido(raw?.resultado || 'VS')
          };
        });
        partidosCargados = docsPartidos;
        setPartidos(docsPartidos);
        guardarLocalSeguro('cdra_partidos_local', docsPartidos);
      }

      if (!snapClasif.empty) {
        const docsClasif = snapClasif.docs.map((d) => {
          const rawData = d.data();
          const gf = Number(rawData?.gf || 0);
          const gc = Number(rawData?.gc || 0);
          return {
            id: d.id,
            ...rawData,
            equipo: sanearNombreEquipoTabla([rawData?.equipo]),
            pts: Number(rawData?.pts ?? 0),
            pj: Number(rawData?.pj ?? 0),
            pg: Number(rawData?.pg ?? 0),
            pe: Number(rawData?.pe ?? 0),
            pp: Number(rawData?.pp ?? 0),
            gf,
            gc,
            dif: calcularDifClasificacion(gf, gc, rawData?.dif)
          };
        });
        setClasificacion(docsClasif);
        guardarLocalSeguro('cdra_clasificacion_local', docsClasif);
      }

      if (!snapPlantilla.empty) {
        const docsPlantilla = snapPlantilla.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPlantilla(docsPlantilla);
        guardarLocalSeguro('cdra_plantilla_local', docsPlantilla);
      }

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
    return { partidosCargados };
  }, [cargarPerfilesSiToca, dispararNotificacionMovilAviso, partidos]);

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
    const idJugador = `reg_${crearIdPerfil(perfilDatos.nombre, perfilDatos.dorsal, perfilDatos.correo || '', perfilDatos.rol || '')}`;
    const telefonoLimpio = limpiarTelefono(perfilDatos.telefono);
    const edadLimpia = normalizarEdad(perfilDatos.edad);
    const existente = plantilla.find((j) => j.id === idJugador);
    const jugadorDoc = {
      dorsal: String(perfilDatos.dorsal).trim(),
      nombre: perfilDatos.nombre.trim(),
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
    const idDoc = crearIdPerfil(perfilDatos.nombre, dorsalLimpio, perfilDatos.correo || '', perfilDatos.rol || '');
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
      ...(fotoHaCambiado ? { foto: fotoNueva } : {}),
      pinUsuario: perfilDatos.pinUsuario || '',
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

  const handleIniciarSesion = (e) => {
    e.preventDefault();
    const idRaw = identificadorLoginInput.trim();
    const idIntroducido = idRaw.toLowerCase();
    const pinIntroducido = pinLoginInput.trim();

    if (!pinIntroducido) {
      alert('Introduce tu contraseña o PIN.');
      return;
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

      const pinGuardadoUsuario = String(coincidenciaIdentidad.pinUsuario || '').trim();
      const pinCoincide = esCuentaDirectiva
        ? (pinGuardadoUsuario === pinIntroducido || esPinDirectivaValido)
        : pinGuardadoUsuario === pinIntroducido;

      if (!pinCoincide) {
        alert('La contraseña o PIN no coincide con ese nombre o seudónimo.');
        return;
      }

      const esEspecial = esRolSinDorsal(coincidenciaIdentidad.rol);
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
        localStorage.removeItem('cdra_admin_activa');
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
      const perfilDir = {
        nombre: idRaw || 'Directiva',
        correo: '',
        rol: 'Directiva',
        categoria: 'Directiva',
        dorsal: '',
        telefono: '',
        edad: '',
        foto: '',
        pinUsuario: pinIntroducido,
        esReservaDirectiva: false
      };
      setPerfil(perfilDir);
      guardarLocalSeguro('cdra_perfil', perfilDir);
      guardarLocalSeguro('cdra_sesion_activa', '1');
      guardarLocalSeguro('cdra_admin_activa', '1');
      setIsAdmin(true);
      setSesionIniciada(true);
      setForzarOnboarding(false);
      setPinLoginInput('');
      irAAvisosAlEntrar();
      return;
    }

    if (!idIntroducido) {
      alert('Introduce tu nombre o seudónimo.');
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
      localStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
      setSesionIniciada(true);
      setForzarOnboarding(true);
      setPinLoginInput('');
      return;
    }

    alert('No se encontró ese usuario. Puedes registrarte como jugador o usar el PIN inicial 1234.');
  };

  const handleGuardarConfiguracionObligatoria = async (e) => {
    e.preventDefault();
    const nombreLimpio = formNombre.trim();
    const correoLimpio = formCorreo.trim().toLowerCase();
    const esEspecial = esRolSinDorsal(formRol);
    const dorsalRaw = String(formDorsal || '').trim();
    const dorsalLimpio = (esEspecial || dorsalRaw === '0') ? '' : dorsalRaw;
    const categoriaLimpia = esEspecial ? (formRol || 'Entrenador') : String(formCategoria).trim();
    const telefonoLimpio = limpiarTelefono(formTelefono);
    const edadLimpia = esEspecial ? '' : normalizarEdad(formEdad);
    const pinLimpio = formPinNuevo.trim();

    if (nombreLimpio.length < 2) {
      alert('El campo Nombre / Seudónimo * es obligatorio.');
      return;
    }
    if (!esEspecial && !dorsalLimpio) {
      alert('El campo Dorsal * es obligatorio (y distinto de 0).');
      return;
    }
    if (!esEspecial && !categoriaLimpia) {
      alert('El campo Categoría * es obligatorio.');
      return;
    }
    if (!esEspecial && telefonoLimpio.length < 6) {
      alert('El campo Teléfono * es obligatorio para la ficha del club (mínimo 6 dígitos).');
      return;
    }
    if (!esEspecial && !edadLimpia) {
      alert('El campo Edad * es obligatorio (entre 1 y 99 años).');
      return;
    }
    const idActualPerfil = perfil?.nombre
      ? crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '')
      : '';
    if (
      !esEspecial &&
      existeDorsalEnCategoria(dorsalLimpio, categoriaLimpia, idActualPerfil, perfil?.nombre || '')
    ) {
      alert(`ERROR: Ya existe un jugador con el dorsal #${dorsalLimpio} en ${categoriaLimpia}. No puede haber dos dorsales iguales en la misma categoría.`);
      return;
    }
    if (pinLimpio.length < 4 || pinLimpio === PIN_INICIAL_OBLIGATORIO) {
      alert('El campo Contraseña / PIN * es obligatorio (mínimo 4 caracteres y distinto de 1234).');
      return;
    }
    if (pinLimpio !== formPinConfirm.trim()) {
      alert('La confirmación de la contraseña / PIN no coincide.');
      return;
    }

    const fotoAnterior = perfil?.foto || '';
    const perfilActualizado = {
      nombre: nombreLimpio,
      correo: correoLimpio,
      rol: esEspecial ? formRol : 'Jugador',
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      foto: formFoto || '',
      pinUsuario: pinLimpio,
      esReservaDirectiva: esEspecial
    };

    setPerfil(perfilActualizado);
    guardarLocalSeguro('cdra_perfil', perfilActualizado);
    guardarLocalSeguro('cdra_sesion_activa', '1');
    if (!esEspecial) {
      localStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
    }
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setSesionIniciada(true);
    irAAvisosAlEntrar();
    await sincronizarPerfilEnClub(perfilActualizado, fotoAnterior);
    alert('¡Perfil guardado correctamente!');
  };

  const handleCrearPerfilEspecialDirectiva = async (e) => {
    e.preventDefault();
    const perfilesEspecialesActuales = deduplicarPerfilesLista(
      perfilesClub.filter((p) => p.esReservaDirectiva || esRolSinDorsal(p.rol))
    );
    if (perfilesEspecialesActuales.length >= MAX_PERFILES_ESPECIALES_DIRECTIVA) {
      alert('Ya has creado el máximo de 4 perfiles especiales. Borra uno si quieres crear otro.');
      return;
    }

    const nombreLimpio = nuevoPerfilEspecial.nombre.trim();
    const pinLimpio = nuevoPerfilEspecial.pinUsuario.trim();
    const rolElegido = nuevoPerfilEspecial.rolEspecial || 'Entrenador';

    if (nombreLimpio.length < 2) {
      alert('Escribe el nombre o seudónimo del perfil.');
      return;
    }
    if (pinLimpio.length < 4) {
      alert('Escribe una contraseña o PIN de al menos 4 caracteres.');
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
    alert(`Perfil de ${rolElegido} creado correctamente sin dorsal.`);
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem('cdra_sesion_activa');
    localStorage.removeItem('cdra_admin_activa');
    setSesionIniciada(false);
    setIsAdmin(false);
    setShowForm(false);
    setEditandoAvisoId(null);
    setPartidoSeleccionadoId(null);
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setIdentificadorLoginInput('');
    setPinLoginInput('');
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
    setFormPinNuevo(perfil.pinUsuario || '');
    setFormPinConfirm(perfil.pinUsuario || '');
    setForzarOnboarding(true);
  };

  const handleCambiarPinDirectiva = (e) => {
    e.preventDefault();
    if (pinDirActualInput !== pinDirectiva && pinDirActualInput !== PIN_DIRECTIVA_INICIAL) {
      alert('El PIN actual de directiva no es correcto');
      return;
    }
    if (pinDirNuevoInput.trim().length < 4) {
      alert('El nuevo PIN de directiva debe tener al menos 4 caracteres');
      return;
    }
    if (pinDirNuevoInput !== pinDirConfirmInput) {
      alert('La confirmación del nuevo PIN de directiva no coincide');
      return;
    }
    const nuevoPin = pinDirNuevoInput.trim();
    guardarLocalSeguro('cdra_pin_directiva', nuevoPin);
    setPinDirectiva(nuevoPin);
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    alert('PIN de directiva actualizado correctamente');
  };

  const handleRestablecerPinDirectiva = () => {
    guardarLocalSeguro('cdra_pin_directiva', PIN_DIRECTIVA_INICIAL);
    setPinDirectiva(PIN_DIRECTIVA_INICIAL);
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    alert(`PIN de directiva restablecido a ${PIN_DIRECTIVA_INICIAL}`);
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

  const toggleAdmin = () => {
    if (isAdmin) {
      localStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
      setShowForm(false);
      setEditandoAvisoId(null);
      return;
    }
    const pin = window.prompt('Introduce el PIN de Directiva:');
    if (pin === null) return;
    if (pin === pinDirectiva || pin === PIN_DIRECTIVA_INICIAL) {
      if (pin === PIN_DIRECTIVA_INICIAL && pinDirectiva !== PIN_DIRECTIVA_INICIAL) {
        guardarLocalSeguro('cdra_pin_directiva', PIN_DIRECTIVA_INICIAL);
        setPinDirectiva(PIN_DIRECTIVA_INICIAL);
      }
      guardarLocalSeguro('cdra_admin_activa', '1');
      setIsAdmin(true);
    } else {
      alert('PIN de directiva incorrecto');
    }
  };

  const toggleAsistencia = async (partido) => {
    const nombreUser = perfil.nombre.trim() || 'Anónimo';
    const listaActual = partido.asistentes || [];
    const yaVa = listaActual.includes(nombreUser);
    const nuevaLista = yaVa
      ? listaActual.filter((n) => n !== nombreUser)
      : [...listaActual, nombreUser];

    const actualizada = partidos.map((p) => (p.id === partido.id ? { ...p, asistentes: nuevaLista } : p));
    guardarPartidosLocal(actualizada);
    if (firebaseOk && !String(partido.id || '').startsWith('demo')) {
      try {
        await updateDoc(doc(db, 'partidos', partido.id), { asistentes: nuevaLista });
      } catch {
      }
    }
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

  const handleGuardarPartidosPegados = async (e) => {
    e.preventDefault();
    const catRespaldo = categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0];
    const detectados = parsearPartidosDesdeTexto(textoPegadoPartidos, catRespaldo);

    if (detectados.length === 0) {
      alert(
        'No se han detectado partidos válidos en el texto pegado. Incluye el rival y "Rafael Altamira" o "Picanya".'
      );
      return;
    }

    setSincronizandoUrls(true);
    try {
      const { añadidos, actualizados, listaResultante } = await registrarPartidosSinDuplicar(
        detectados,
        partidos,
        ''
      );
      await sanearPartidosInterno(listaResultante);
      setTextoPegadoPartidos('');
      setMostrarPegarPartidos(false);
      alert(
        `Importación completada: ${añadidos} partido(s) nuevo(s) y ${actualizados} actualizado(s) repartidos por categorías.`
      );
    } finally {
      setSincronizandoUrls(false);
    }
  };

  const registrarPartidosSinDuplicar = async (candidatos, listaBase = partidos, categoriaObjetivo = '') => {
    let listaTrabajo = [...listaBase];
    const indicePorClave = new Map();

    listaTrabajo.forEach((p, idx) => {
      const k = normalizarClavePartido(p);
      if (k && !indicePorClave.has(k)) {
        indicePorClave.set(k, idx);
      }
    });

    const catObjetivoNorm = normalizarCategoria(categoriaObjetivo || '');
    const nuevosParaAlta = [];
    const actualizadosFirestore = [];
    let procesados = 0;

    for (const cand of candidatos) {
      if (procesados >= MAX_PARTIDOS_POR_IMPORTACION) break;

      const localCrudo = decodificarEntidadesHtml(cand.local || '').trim();
      const visitanteCrudo = decodificarEntidadesHtml(cand.visitante || '').trim();

      if (/^descansa(-\d+)?$/i.test(localCrudo) || /^descansa(-\d+)?$/i.test(visitanteCrudo)) {
        continue;
      }

      const esLocalAltamira = esEquipoClubAltamira(localCrudo);
      const esVisitanteAltamira = esEquipoClubAltamira(visitanteCrudo);

      if (!esLocalAltamira && !esVisitanteAltamira) {
        continue;
      }

      const fechaCandidata = decodificarEntidadesHtml(cand.fecha || '').trim();
      const fechaDetectada =
        (fechaCandidata && !/^(próximamente|proximamente|por confirmar)$/i.test(fechaCandidata)
          ? fechaCandidata
          : '') ||
        extraerFechaDeTexto(`${fechaCandidata} ${localCrudo} ${visitanteCrudo}`) ||
        fechaCandidata ||
        'Por confirmar';

      let rivalLimpio = '';
      if (esLocalAltamira && visitanteCrudo && !esVisitanteAltamira) {
        rivalLimpio = limpiarNombreRival(visitanteCrudo);
      } else if (esVisitanteAltamira && localCrudo && !esLocalAltamira) {
        rivalLimpio = limpiarNombreRival(localCrudo);
      } else if (visitanteCrudo && !esTextoFechaOJornada(visitanteCrudo)) {
        rivalLimpio = limpiarNombreRival(visitanteCrudo);
      } else if (localCrudo && !esTextoFechaOJornada(localCrudo)) {
        rivalLimpio = limpiarNombreRival(localCrudo);
      }

      if (!esRivalValido(rivalLimpio)) {
        continue;
      }

      const clubLocal = 'C.D. Rafael Altamira FS';
      const juegaFuera = Boolean(esVisitanteAltamira && !esLocalAltamira);

      const localFinal = juegaFuera ? rivalLimpio : clubLocal;
      const visitanteFinal = juegaFuera ? clubLocal : rivalLimpio;

      const pabellonCalculado = juegaFuera
        ? `Pabellón visitante (${rivalLimpio})`
        : 'Pabellón Municipal Picanya';

      const pabellonDecod = decodificarEntidadesHtml(cand.pabellon || '').trim();
      const pabellonFinal =
        pabellonDecod &&
        !esTextoFechaOJornada(pabellonDecod) &&
        !(juegaFuera && /pabell[oó]n municipal picanya/i.test(pabellonDecod))
          ? pabellonDecod
          : pabellonCalculado;

      const resultadoNormalizado = normalizarMarcadorPartido(cand.resultado || 'VS');
      const categoriaExplicita = detectarCategoriaImportada(
        cand.categoria || cand.categoriaTexto || `${localFinal} ${visitanteFinal} ${resultadoNormalizado}`,
        ''
      );
      const categoriaFinal =
        categoriaExplicita ||
        (categoriaObjetivo && !/^senior\b/i.test(categoriaObjetivo)
          ? categoriaObjetivo
          : CATEGORIAS_VISIBLES_CLUB[0]);

      if (!categoriaFinal) continue;
      if (catObjetivoNorm && normalizarCategoria(categoriaFinal) !== catObjetivoNorm) {
        continue;
      }

      const itemLimpio = {
        categoria: categoriaFinal,
        local: localFinal,
        visitante: visitanteFinal,
        fecha: fechaDetectada,
        pabellon: pabellonFinal,
        resultado: resultadoNormalizado
      };

      const clave = normalizarClavePartido(itemLimpio);
      if (!clave) continue;

      procesados += 1;

      const idxExistente = indicePorClave.has(clave) ? indicePorClave.get(clave) : -1;

      if (idxExistente !== -1) {
        const actual = listaTrabajo[idxExistente];
        const resultadoAnterior = normalizarMarcadorPartido(actual?.resultado || 'VS');
        const resultadoFinal =
          resultadoNormalizado !== 'VS' ? resultadoNormalizado : resultadoAnterior;

        const fechaAnterior = decodificarEntidadesHtml(actual?.fecha || '').trim();
        const fechaFinal =
          fechaDetectada &&
          !/^(próximamente|proximamente|por confirmar)$/i.test(fechaCandidata) &&
          (fechaDetectada.length >= fechaAnterior.length ||
            /^(próximamente|proximamente|por confirmar)$/i.test(fechaAnterior))
            ? fechaDetectada
            : fechaAnterior || fechaDetectada;

        const cambioDetectado =
          resultadoFinal !== resultadoAnterior ||
          fechaFinal !== fechaAnterior ||
          decodificarEntidadesHtml(actual?.local || '') !== localFinal ||
          decodificarEntidadesHtml(actual?.visitante || '') !== visitanteFinal ||
          (pabellonFinal && pabellonFinal !== decodificarEntidadesHtml(actual?.pabellon || '')) ||
          (categoriaFinal &&
            normalizarCategoria(categoriaFinal) !== normalizarCategoria(actual?.categoria));

        if (cambioDetectado) {
          const partidoActualizado = {
            ...actual,
            categoria: categoriaFinal || actual?.categoria,
            local: localFinal,
            visitante: visitanteFinal,
            fecha: fechaFinal,
            pabellon: pabellonFinal || actual?.pabellon,
            resultado: resultadoFinal
          };
          listaTrabajo[idxExistente] = partidoActualizado;
          actualizadosFirestore.push(partidoActualizado);
        }
        continue;
      }

      const nuevoConId = {
        id: `sync_${Date.now()}_${nuevosParaAlta.length}`,
        ...itemLimpio,
        asistentes: [],
        createdAt: serverTimestamp()
      };
      listaTrabajo = [nuevoConId, ...listaTrabajo];
      indicePorClave.clear();
      listaTrabajo.forEach((p, idx) => {
        const k = normalizarClavePartido(p);
        if (k && !indicePorClave.has(k)) indicePorClave.set(k, idx);
      });
      nuevosParaAlta.push({ idTemporal: nuevoConId.id, datos: itemLimpio });
    }

    guardarPartidosLocal(listaTrabajo);

    if (firebaseOk) {
      const tareas = [];

      for (const act of actualizadosFirestore) {
        if (act?.id && !String(act.id).startsWith('demo') && !String(act.id).startsWith('sync_')) {
          tareas.push(
            updateDoc(doc(db, 'partidos', act.id), {
              categoria: act.categoria,
              local: act.local,
              visitante: act.visitante,
              fecha: act.fecha,
              pabellon: act.pabellon,
              resultado: act.resultado
            }).catch(() => {})
          );
        }
      }

      const altIdxStart = tareas.length;
      for (const nuevo of nuevosParaAlta) {
        tareas.push(
          addDoc(collection(db, 'partidos'), {
            ...nuevo.datos,
            asistentes: [],
            createdAt: serverTimestamp()
          })
        );
      }

      if (tareas.length > 0) {
        const settled = await Promise.allSettled(tareas);
        let huboIdReal = false;
        const mapaIdsReales = new Map();

        nuevosParaAlta.forEach((nuevo, i) => {
          const res = settled[altIdxStart + i];
          if (res?.status === 'fulfilled' && res.value?.id) {
            mapaIdsReales.set(nuevo.idTemporal, res.value.id);
            huboIdReal = true;
          }
        });

        if (huboIdReal) {
          guardarPartidosLocal(
            listaTrabajo.map((p) =>
              mapaIdsReales.has(p.id) ? { ...p, id: mapaIdsReales.get(p.id) } : p
            )
          );
        }
      }
    }

    return {
      añadidos: nuevosParaAlta.length,
      actualizados: actualizadosFirestore.length,
      listaResultante: listaTrabajo
    };
  };

  const registrarClasificacionSinDuplicar = async (candidatos, categoriaPorDefecto = '') => {
    const catNormObjetivo = normalizarCategoria(categoriaPorDefecto || '');
    let listaTrabajo = [...clasificacion];
    const filasPreviasCategoria = catNormObjetivo
      ? listaTrabajo.filter((item) => normalizarCategoria(item.categoria) === catNormObjetivo)
      : [];

    if (catNormObjetivo && candidatos.length > 0) {
      const escudosPrevios = new Map();
      filasPreviasCategoria.forEach((item) => {
        if (item.escudo) {
          escudosPrevios.set(normalizarNombreEquipoClasificacion(item.equipo), item.escudo);
        }
      });

      listaTrabajo = listaTrabajo.filter(
        (item) => normalizarCategoria(item.categoria) !== catNormObjetivo
      );

      const mapaExistentes = new Map();
      const nuevosConId = [];

      for (let i = 0; i < candidatos.length; i++) {
        if (nuevosConId.length >= MAX_EQUIPOS_CLASIFICACION) break;
        const cand = candidatos[i];
        const nombreEq = sanearNombreEquipoTabla([String(cand.equipo || '').trim()]);
        const catEq = categoriaPorDefecto || cand.categoria || CATEGORIAS_VISIBLES_CLUB[0];
        const itemClave = { categoria: catEq, equipo: nombreEq };
        const claveEq = normalizarClaveClasificacion(itemClave);
        if (!nombreEq || !claveEq || esFraseOResiduoNoEquipo(nombreEq)) continue;
        if (mapaExistentes.has(claveEq)) continue;

        const gf = Number(cand.gf || 0);
        const gc = Number(cand.gc || 0);
        const posCalculada = Number(cand.pos || i + 1);
        const filaNormalizada = {
          categoria: catEq,
          pos: posCalculada,
          equipo: nombreEq,
          pts: Number(cand.pts ?? 0),
          pj: Number(cand.pj ?? 0),
          pg: Number(cand.pg ?? 0),
          pe: Number(cand.pe ?? 0),
          pp: Number(cand.pp ?? 0),
          gf,
          gc,
          dif: calcularDifClasificacion(gf, gc, cand.dif),
          escudo: cand.escudo || escudosPrevios.get(normalizarNombreEquipoClasificacion(nombreEq)) || ''
        };

        const nuevoDoc = {
          id: `eq_sync_${Date.now()}_${nuevosConId.length}`,
          ...filaNormalizada
        };
        nuevosConId.push(nuevoDoc);
        listaTrabajo.push(nuevoDoc);
        mapaExistentes.set(claveEq, true);
      }

      if (nuevosConId.length === 0) return 0;

      let ordenada = [...listaTrabajo].sort((a, b) => {
        const posA = Number(a.pos || 0);
        const posB = Number(b.pos || 0);
        if (posA > 0 && posB > 0 && posA !== posB) {
          return posA - posB;
        }
        if (Number(b.pts || 0) !== Number(a.pts || 0)) {
          return Number(b.pts || 0) - Number(a.pts || 0);
        }
        const difA = calcularDifClasificacion(a.gf, a.gc, a.dif);
        const difB = calcularDifClasificacion(b.gf, b.gc, b.dif);
        if (difB !== difA) return difB - difA;
        return Number(b.gf || 0) - Number(a.gf || 0);
      });

      guardarClasificacionLocal(ordenada);
      guardarLocalSeguro('cdra_last_sync_at', String(Date.now()));

      if (firebaseOk) {
        const tareas = [];
        for (const previa of filasPreviasCategoria) {
          if (previa?.id && !/^c_?[a-z]*_?\d+$/i.test(String(previa.id))) {
            tareas.push(deleteDoc(doc(db, 'clasificacion', String(previa.id))).catch(() => {}));
          }
        }
        const startIdxNuevos = tareas.length;
        for (const nuevo of nuevosConId) {
          const { id: _idTmp, ...datosSinId } = nuevo;
          tareas.push(addDoc(collection(db, 'clasificacion'), datosSinId));
        }
        if (tareas.length > 0) {
          const settled = await Promise.allSettled(tareas);
          let huboIdReal = false;
          const mapaIds = new Map();
          nuevosConId.forEach((n, i) => {
            const r = settled[startIdxNuevos + i];
            if (r?.status === 'fulfilled' && r.value?.id) {
              mapaIds.set(n.id, r.value.id);
              huboIdReal = true;
            }
          });
          if (huboIdReal) {
            ordenada = ordenada.map((c) => (mapaIds.has(c.id) ? { ...c, id: mapaIds.get(c.id) } : c));
            guardarClasificacionLocal(ordenada);
          }
        }
      }

      return nuevosConId.length;
    }

    return 0;
  };

  const handleGuardarClasificacionPegada = async (e) => {
    e.preventDefault();
    const catDestino = categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0];
    const filasDetectadas = parsearClasificacionDesdeTexto(textoPegadoClasificacion, catDestino);

    if (filasDetectadas.length === 0) {
      alert(
        'No se han detectado filas de clasificación. Copia la tabla de clasificación (posición, equipo y números) y pégala en el cuadro.'
      );
      return;
    }

    setSincronizandoUrls(true);
    try {
      const procesados = await registrarClasificacionSinDuplicar(filasDetectadas, catDestino);
      setTextoPegadoClasificacion('');
      setMostrarPegarClasificacion(false);
      alert(`¡Clasificación guardada (${procesados} equipo(s)) en ${catDestino}!`);
    } finally {
      setSincronizandoUrls(false);
    }
  };

  const handleSubirEscudoEquipo = async (equipoItem, file) => {
    if (!isAdmin || !file) return;
    procesarFotoCircular(file, async (dataUrl) => {
      if (dataUrl === (equipoItem.escudo || '')) return;
      const actualizada = clasificacion.map((c) =>
        c.id === equipoItem.id ? { ...c, escudo: dataUrl } : c
      );
      guardarClasificacionLocal(actualizada);
      if (firebaseOk && !/^c_?[a-z]*_?\d+$/i.test(equipoItem.id)) {
        try {
          await updateDoc(doc(db, 'clasificacion', equipoItem.id), { escudo: dataUrl });
        } catch {
        }
      }
    });
  };

  const sanearPartidosInterno = async (listaEntrada) => {
    const partidosSinFechasComoRival = [];
    const descartadosPorFechaORival = [];

    for (const p of listaEntrada) {
      const localDec = decodificarEntidadesHtml(p.local || '');
      const visitanteDec = decodificarEntidadesHtml(p.visitante || '');
      const rival = esEquipoClubAltamira(localDec) && !esEquipoClubAltamira(visitanteDec)
        ? visitanteDec
        : esEquipoClubAltamira(visitanteDec) && !esEquipoClubAltamira(localDec)
        ? localDec
        : visitanteDec;

      if (!esRivalValido(rival)) {
        descartadosPorFechaORival.push(p);
        continue;
      }

      partidosSinFechasComoRival.push({
        ...p,
        local: localDec,
        visitante: visitanteDec,
        fecha: decodificarEntidadesHtml(p.fecha || ''),
        pabellon: decodificarEntidadesHtml(p.pabellon || '')
      });
    }

    const vistos = new Set();
    const partidosLimpios = [];
    const duplicadosEliminados = [];

    for (const p of partidosSinFechasComoRival) {
      const clave = normalizarClavePartido(p);
      if (!clave || vistos.has(clave)) {
        duplicadosEliminados.push(p);
      } else {
        vistos.add(clave);
        partidosLimpios.push(p);
      }
    }

    const listaFinal = partidosLimpios.length > 0 ? partidosLimpios : listaEntrada;
    guardarPartidosLocal(listaFinal);

    return {
      partidosLimpios: listaFinal,
      eliminadosFechas: descartadosPorFechaORival.length,
      eliminadosDuplicados: duplicadosEliminados.length
    };
  };

  const sincronizarPartidosDesdeWebs = async (mostrarAvisoResultado = true) => {
    setSincronizandoUrls(true);
    const catActual = categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0];

    try {
      let partidosDetectados = [];
      let huboRespuestaEndpoint = false;
      let motivosError = [];

      try {
        const resp = await fetch('/api/sincronizar-partidos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tipo: 'partidos',
            categoriaActiva: catActual,
            url: URL_PARTIDOS_FUTBUTEO_CLUB,
            urls: [URL_PARTIDOS_FUTBUTEO_CLUB]
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.ok) {
            huboRespuestaEndpoint = true;
            partidosDetectados = Array.isArray(data.partidos)
              ? data.partidos.map((item) => ({
                  ...item,
                  categoria:
                    detectarCategoriaImportada(
                      `${item?.categoria || ''} ${item?.local || ''} ${item?.visitante || ''}`,
                      ''
                    ) || catActual
                }))
              : [];
            if (Array.isArray(data.errores) && data.errores.length > 0) {
              motivosError = data.errores.map((e) => e.motivo).filter(Boolean);
            }
          }
        }
      } catch {
      }

      if (!huboRespuestaEndpoint || partidosDetectados.length === 0) {
        try {
          const r = await fetch(URL_PARTIDOS_FUTBUTEO_CLUB);
          if (r.ok) {
            const cuerpo = await r.text();
            partidosDetectados = cuerpo.trim().startsWith('<')
              ? parsearPartidosDesdeHtml(cuerpo, catActual)
              : parsearPartidosDesdeTexto(cuerpo, catActual);
          }
        } catch {
        }
      }

      const { partidosCargados } = await cargarDatosUnaVez(true, false);
      const basePartidos =
        Array.isArray(partidosCargados) && partidosCargados.length > 0
          ? partidosCargados
          : partidos.length > 0
          ? partidos
          : DEMO_PARTIDOS;

      const baseCorregida = basePartidos.map((p) => {
        const catPartido = String(p?.categoria || '');
        if (/^senior\b/i.test(catPartido) || !catPartido.trim()) {
          const inferida = detectarCategoriaImportada(
            `${p.local || ''} ${p.visitante || ''} ${p.resultado || ''}`,
            ''
          );
          const destino = inferida || CATEGORIAS_VISIBLES_CLUB[0];
          if (firebaseOk && p?.id && !String(p.id).startsWith('demo') && !String(p.id).startsWith('sync_')) {
            updateDoc(doc(db, 'partidos', p.id), { categoria: destino }).catch(() => {});
          }
          return { ...p, categoria: destino };
        }
        return p;
      });

      const { añadidos, actualizados, listaResultante } = await registrarPartidosSinDuplicar(
        partidosDetectados,
        baseCorregida,
        ''
      );

      const { eliminadosFechas, eliminadosDuplicados } = await sanearPartidosInterno(listaResultante);

      if (mostrarAvisoResultado) {
        const partesResumen = [];
        if (añadidos > 0) partesResumen.push(`${añadidos} partido(s) nuevo(s) desde Futbuteo`);
        if (actualizados > 0) partesResumen.push(`${actualizados} partido(s) actualizado(s) desde Futbuteo`);
        if (eliminadosDuplicados > 0) partesResumen.push(`${eliminadosDuplicados} duplicado(s) limpio(s)`);
        if (eliminadosFechas > 0) partesResumen.push(`${eliminadosFechas} sin rival/categoría limpio(s)`);

        const avisoBloqueos =
          motivosError.length > 0 && añadidos === 0 && actualizados === 0
            ? `\nNota: Futbuteo ha devuelto aviso (${motivosError.join(', ')}).`
            : '';

        if (partesResumen.length > 0) {
          alert(`Partidos repartidos por categorías: ${partesResumen.join(' · ')}.${avisoBloqueos}`);
        } else {
          alert(`Partidos al día por categorías: sin duplicados ni novedades.${avisoBloqueos}`);
        }
      }
    } catch {
      if (mostrarAvisoResultado) {
        alert('No se pudo completar la sincronización de partidos desde Futbuteo en este momento.');
      }
    } finally {
      setSincronizandoUrls(false);
    }
  };

  const handleActualizarClasificacion = async () => {
    const catDestino = categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0];
    setShowForm(false);
    setSincronizandoUrls(true);

    try {
      const fuenteActiva = fuentesClasificacion.find(
        (f) => normalizarCategoria(f.categoria) === normalizarCategoria(catDestino)
      );

      let clasifDetectada = [];

      if (fuenteActiva) {
        try {
          const resp = await fetch('/api/sincronizar-partidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tipo: 'clasificacion',
              categoriaActiva: catDestino,
              url: fuenteActiva.url,
              urls: [fuenteActiva.url],
              fuentes: [fuenteActiva]
            })
          });
          if (resp.ok) {
            const data = await resp.json();
            if (data && data.ok && Array.isArray(data.clasificacion)) {
              clasifDetectada = data.clasificacion
                .filter((item) => {
                  const catItem = normalizarCategoria(item?.categoria || '');
                  return !catItem || catItem === normalizarCategoria(catDestino);
                })
                .map((item) => ({
                  ...item,
                  categoria: catDestino
                }));
            }
          }
        } catch {
        }

        if (clasifDetectada.length === 0) {
          try {
            const r = await fetch(fuenteActiva.url);
            if (r.ok) {
              const cuerpo = await r.text();
              const texto =
                cuerpo.trim().startsWith('<') && typeof DOMParser !== 'undefined'
                  ? new DOMParser().parseFromString(cuerpo, 'text/html').body?.innerText || ''
                  : cuerpo;
              clasifDetectada = parsearClasificacionDesdeTexto(texto, catDestino);
            }
          } catch {
          }
        }
      }

      if (clasifDetectada.length > 0) {
        const procesados = await registrarClasificacionSinDuplicar(clasifDetectada, catDestino);
        alert(`¡Clasificación actualizada (${procesados} equipo(s)) en ${catDestino}!`);
      } else {
        const disponibles = clasificacion.filter(
          (c) => normalizarCategoria(c.categoria) === normalizarCategoria(catDestino)
        ).length;
        alert(
          disponibles > 0
            ? `Mostrando la clasificación guardada de ${catDestino} (${disponibles} equipo(s)).`
            : `No se han podido obtener filas nuevas automáticamente en ${catDestino}. Puedes usar "+ Pegar tabla".`
        );
      }
    } finally {
      setSincronizandoUrls(false);
    }
  };

  const handleAddAviso = async (e) => {
    e.preventDefault();
    if (!puedePublicarAvisos) {
      alert('Solo Directiva o un entrenador pueden publicar avisos.');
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
      } catch {
      }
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
      alert('Solo Directiva o un entrenador pueden editar avisos.');
      return;
    }
    const tituloLimpio = String(formEdicionAviso.titulo || '').trim();
    const mensajeLimpio = String(formEdicionAviso.mensaje || '').trim();
    if (!tituloLimpio || !mensajeLimpio) {
      alert('El título y el mensaje del aviso son obligatorios.');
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

  const handleDelete = async (col, id) => {
    if (col === 'avisos' && editandoAvisoId === id) {
      handleCancelarEdicionAviso();
    }
    if (col === 'partidos') {
      if (partidoSeleccionadoId === id) setPartidoSeleccionadoId(null);
      guardarPartidosLocal(partidos.filter((x) => x.id !== id));
    } else if (col === 'clasificacion') {
      const nuevaClasif = clasificacion.filter((x) => x.id !== id);
      guardarClasificacionLocal(nuevaClasif);
      guardarLocalSeguro('cdra_last_sync_at', String(Date.now()));
    } else if (col === 'plantilla') {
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
      !String(id).startsWith('demo_') &&
      !String(id).startsWith('eq_sync_') &&
      !String(id).startsWith('c_ben_')
    ) {
      try {
        await deleteDoc(doc(db, col, String(id)));
      } catch {
      }
    }
  };

  const handleVaciarCategoriaClasificacion = async () => {
    const catDestino = categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0];
    const catNorm = normalizarCategoria(catDestino);
    const filasDeCategoria = clasificacion.filter(
      (c) => normalizarCategoria(c.categoria) === catNorm
    );

    if (filasDeCategoria.length === 0) return;

    const confirmacion = window.confirm(
      `¿Borrar los ${filasDeCategoria.length} equipo(s) actuales de ${catDestino}?`
    );
    if (!confirmacion) return;

    const restantes = clasificacion.filter(
      (c) => normalizarCategoria(c.categoria) !== catNorm
    );
    guardarClasificacionLocal(restantes);
    guardarLocalSeguro('cdra_last_sync_at', String(Date.now()));

    if (firebaseOk) {
      await Promise.allSettled(
        filasDeCategoria
          .filter((item) => item?.id && !/^c_?[a-z]*_?\d+$/i.test(String(item.id)))
          .map((item) => deleteDoc(doc(db, 'clasificacion', String(item.id))))
      );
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

  const clasificacionFiltrada = useMemo(() => {
    const catNorm = normalizarCategoria(categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0]);
    let filtradas = clasificacion.filter(
      (c) => normalizarCategoria(c.categoria) === catNorm
    );

    if (catNorm === 'benjamin' && filtradas.length < 11) {
      const mapaBen = new Map();
      for (const fila of filtradas) {
        const nombreLimpio = sanearNombreEquipoTabla([fila.equipo]);
        const clave = normalizarNombreEquipoClasificacion(nombreLimpio);
        if (nombreLimpio && clave && !esFraseOResiduoNoEquipo(nombreLimpio)) {
          mapaBen.set(clave, { ...fila, equipo: nombreLimpio });
        }
      }
      for (const baseBen of DEMO_CLASIFICACION) {
        const claveBase = normalizarNombreEquipoClasificacion(baseBen.equipo);
        if (!mapaBen.has(claveBase)) {
          mapaBen.set(claveBase, { ...baseBen });
        }
      }
      filtradas = Array.from(mapaBen.values());
    }

    const vistas = new Set();
    const unicas = [];
    for (const fila of filtradas) {
      const nombreLimpio = sanearNombreEquipoTabla([fila.equipo]);
      if (!nombreLimpio || esFraseOResiduoNoEquipo(nombreLimpio)) continue;
      const clave = normalizarNombreEquipoClasificacion(nombreLimpio);
      if (!clave || vistas.has(clave)) continue;
      vistas.add(clave);
      unicas.push({ ...fila, equipo: nombreLimpio });
    }

    return unicas.sort((a, b) => {
      const posA = Number(a.pos || 0);
      const posB = Number(b.pos || 0);
      if (posA > 0 && posB > 0 && posA !== posB) {
        return posA - posB;
      }
      if (Number(b.pts || 0) !== Number(a.pts || 0)) {
        return Number(b.pts || 0) - Number(a.pts || 0);
      }
      const difA = calcularDifClasificacion(a.gf, a.gc, a.dif);
      const difB = calcularDifClasificacion(b.gf, b.gc, b.dif);
      if (difB !== difA) return difB - difA;
      return Number(b.gf || 0) - Number(a.gf || 0);
    });
  }, [clasificacion, categoriaActiva]);

  const partidosFiltradosPorCategoria = useMemo(() => {
    const catActual = categoriaActiva || CATEGORIAS_VISIBLES_CLUB[0];
    const catNorm = normalizarCategoria(catActual);
    const esCatFemenina = catActual.includes('♀');
    const fuenteBase = partidos.length > 0 ? partidos : DEMO_PARTIDOS;

    const conRespaldoDemo = [...fuenteBase];
    for (const demoP of DEMO_PARTIDOS) {
      const existeMismaCat = conRespaldoDemo.some(
        (p) => normalizarCategoria(p.categoria) === normalizarCategoria(demoP.categoria)
      );
      if (!existeMismaCat) {
        conRespaldoDemo.push(demoP);
      }
    }

    return conRespaldoDemo.filter((p) => {
      const localDec = decodificarEntidadesHtml(p.local || '');
      const visitanteDec = decodificarEntidadesHtml(p.visitante || '');
      const rival =
        esEquipoClubAltamira(localDec) && !esEquipoClubAltamira(visitanteDec)
          ? visitanteDec
          : esEquipoClubAltamira(visitanteDec) && !esEquipoClubAltamira(localDec)
          ? localDec
          : visitanteDec;

      if (!esRivalValido(rival)) return false;

      const textoPartido = `${p.categoria || ''} ${localDec} ${visitanteDec} ${p.pabellon || ''}`;
      const esFemeninoDetectado = esRivalOCategoriaFemenina(textoPartido);

      if (!esCatFemenina && esFemeninoDetectado) {
        return false;
      }

      const catInferida = detectarCategoriaImportada(textoPartido, '');
      const catExplicitaNorm = normalizarCategoria(p.categoria);
      const catInferidaNorm = normalizarCategoria(catInferida);

      if (catInferidaNorm && catInferidaNorm !== catNorm) {
        return false;
      }
      if (catExplicitaNorm && catExplicitaNorm !== catNorm && !catInferidaNorm) {
        return false;
      }

      return catExplicitaNorm === catNorm || catInferidaNorm === catNorm;
    });
  }, [partidos, categoriaActiva]);

  const { proximos: partidosProximos, jugados: partidosJugados } = useMemo(
    () => separarPartidosProximosYJugados(partidosFiltradosPorCategoria),
    [partidosFiltradosPorCategoria]
  );

  const partidoModal = useMemo(
    () =>
      partidos.find((p) => String(p.id) === String(partidoSeleccionadoId)) ||
      partidosFiltradosPorCategoria.find((p) => String(p.id) === String(partidoSeleccionadoId)) ||
      DEMO_PARTIDOS.find((p) => String(p.id) === String(partidoSeleccionadoId)) ||
      null,
    [partidos, partidosFiltradosPorCategoria, partidoSeleccionadoId]
  );

  const goleadoresOrdenados = useMemo(
    () => [...plantilla].sort((a, b) => Number(b.goles || 0) - Number(a.goles || 0)),
    [plantilla]
  );

  const miIdPerfil = crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '');
  const miClavePerfil = obtenerClaveUnicaPerfil({ ...perfil, id: miIdPerfil });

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

  const usuariosPorGeneroActual =
    generoPerfilesTab === 'femenina'
      ? usuariosFemeninosOrdenados
      : usuariosMasculinosOrdenados;

  const obtenerDatosFormateadosPartido = (p, yaJugado = false) => {
    const asistentes = p.asistentes || [];
    const voy = asistentes.includes(perfil.nombre);
    const marcadorVisible = normalizarMarcadorPartido(p.resultado || 'VS');
    const esMarcadorJugado = marcadorVisible !== 'VS' || yaJugado;

    const localDec = decodificarEntidadesHtml(p.local || '');
    const visitanteDec = decodificarEntidadesHtml(p.visitante || '');
    const fechaDec = decodificarEntidadesHtml(p.fecha || '');
    const pabellonDec = decodificarEntidadesHtml(p.pabellon || '');

    const fechaRescatada =
      (fechaDec && !/^(próximamente|proximamente|por confirmar)$/i.test(fechaDec.trim())
        ? fechaDec.trim()
        : '') ||
      extraerFechaDeTexto(`${fechaDec} ${localDec} ${visitanteDec}`) ||
      'Por confirmar';

    const localTexto = esTextoFechaOJornada(localDec) ? 'Rival por confirmar' : localDec;
    const visitanteTexto = esTextoFechaOJornada(visitanteDec) ? 'Rival por confirmar' : visitanteDec;
    const juegaFueraTarjeta =
      esEquipoClubAltamira(visitanteTexto) && !esEquipoClubAltamira(localTexto);
    const rivalTarjeta = juegaFueraTarjeta ? localTexto : visitanteTexto;
    const pabellonBase =
      pabellonDec &&
      !esTextoFechaOJornada(pabellonDec) &&
      !(juegaFueraTarjeta && /pabell[oó]n municipal picanya/i.test(pabellonDec))
        ? pabellonDec
        : juegaFueraTarjeta
        ? `Pabellón visitante (${rivalTarjeta})`
        : 'Pabellón Municipal Picanya';

    const pabellonTexto = pabellonBase.replace(/\(([^)]*)\)/g, (_, inner) =>
      esTextoFechaOJornada(inner) ? '(Rival por confirmar)' : `(${inner})`
    );

    const urlMaps = obtenerUrlGoogleMapsPabellon(pabellonTexto, rivalTarjeta);
    return {
      asistentes,
      voy,
      marcadorVisible,
      esMarcadorJugado,
      fechaRescatada,
      localTexto,
      visitanteTexto,
      pabellonTexto,
      urlMaps
    };
  };

  const renderSelectorCategorias = () => (
    <div className="category-bar">
      {categoriasDisponibles.map((cat) => {
        const activa = normalizarCategoria(categoriaActiva) === normalizarCategoria(cat);
        return (
          <button
            key={cat}
            type="button"
            className={`subtab category-pill ${activa ? 'active' : ''}`}
            onClick={() => seleccionarCategoria(cat)}
          >
            <TextoConSignoGenero texto={cat} />
          </button>
        );
      })}
    </div>
  );

  const renderTarjetaPartidoCompacta = (p, yaJugado = false) => {
    const {
      asistentes,
      voy,
      marcadorVisible,
      esMarcadorJugado,
      fechaRescatada,
      localTexto,
      visitanteTexto
    } = obtenerDatosFormateadosPartido(p, yaJugado);

    return (
      <div
        key={p.id}
        role="button"
        tabIndex={0}
        onClick={() => setPartidoSeleccionadoId(p.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setPartidoSeleccionadoId(p.id);
          }
        }}
        className={`card match-compact-card ${esMarcadorJugado ? 'is-played' : 'is-upcoming'}`}
      >
        <div className="match-compact-top">
          <span className={`tag match-status-tag ${esMarcadorJugado ? 'result' : 'upcoming'}`}>
            {esMarcadorJugado ? 'Jugado' : 'Por jugar'}
          </span>
          <span className="match-detail-link">Ver detalle ›</span>
        </div>

        <div className="match-compact-teams">
          <span className="match-team-home">{localTexto}</span>
          <span className={`match-score match-score-compact ${esMarcadorJugado ? 'played' : ''}`}>
            {marcadorVisible}
          </span>
          <span className="match-team-away">{visitanteTexto}</span>
        </div>

        <div className="match-compact-footer">
          <span className="match-compact-time">
            <Clock size={12} /> {fechaRescatada}
          </span>
          <span className={`match-compact-rsvp ${voy ? 'going' : ''}`}>
            {voy ? '✓ Voy' : `${asistentes.length} conv.`}
          </span>
        </div>
      </div>
    );
  };

  const renderModalPartido = () => {
    if (!partidoModal) return null;
    const {
      asistentes,
      voy,
      marcadorVisible,
      esMarcadorJugado,
      fechaRescatada,
      localTexto,
      visitanteTexto,
      pabellonTexto,
      urlMaps
    } = obtenerDatosFormateadosPartido(partidoModal, esPartidoYaJugado(partidoModal));

    return (
      <div className="modal-backdrop" onClick={() => setPartidoSeleccionadoId(null)}>
        <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <span className={`tag ${esMarcadorJugado ? 'result' : 'upcoming'}`}>
              {esMarcadorJugado ? 'Partido jugado' : 'Próximo partido'}
            </span>
            <div className="modal-header-actions">
              {isAdmin && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => handleDelete('partidos', partidoModal.id)}
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setPartidoSeleccionadoId(null)}
              >
                ✕ Cerrar
              </button>
            </div>
          </div>

          <div className="modal-scoreboard">
            <div className="modal-scoreboard-label">Equipos enfrentados</div>
            <div className="match-teams modal-teams">
              <span className="modal-team-home">{localTexto}</span>
              <span className={`match-score modal-score ${esMarcadorJugado ? 'played' : ''}`}>
                {marcadorVisible}
              </span>
              <span className="modal-team-away">{visitanteTexto}</span>
            </div>
          </div>

          <div className="modal-meta-list">
            <div className="modal-meta-item">
              <Clock size={16} color="#1e3a8a" />
              <span><strong>Fecha y hora:</strong> {fechaRescatada}</span>
            </div>

            <div className="modal-meta-item">
              <MapPin size={16} color="#1e3a8a" className="modal-meta-icon" />
              <span><strong>Dónde se juega:</strong> {pabellonTexto}</span>
            </div>

            <a
              href={urlMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary modal-maps-btn"
            >
              <Navigation size={14} /> Abrir ubicación en Google Maps
            </a>
          </div>

          <div className="modal-rsvp-bar">
            <span className="modal-rsvp-count">
              Convocados: <strong>{asistentes.length}</strong>
            </span>
            <button
              type="button"
              className={`btn-rsvp ${voy ? 'yes' : ''}`}
              onClick={() => toggleAsistencia(partidoModal)}
            >
              {voy ? '✓ Voy al partido' : 'Confirmar asistencia'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderFilaPerfil = (item) => {
    const esEspecialItem = esRolSinDorsal(item.rol);
    const dorsalItem = String(item.dorsal || '').trim();
    const telefonoItem = limpiarTelefono(item.telefono || '');
    const edadItem = normalizarEdad(item.edad || '');
    const esUsuarioActual = obtenerClaveUnicaPerfil(item) === miClavePerfil;
    return (
      <div key={obtenerClaveUnicaPerfil(item)} className="card player-row">
        <div className="player-info">
          <div className="player-avatar-col">
            <AvatarCircular src={item.foto} alt={item.nombre} letra={item.nombre?.[0] || 'U'} tamano={46} />
            {!esEspecialItem && dorsalItem && dorsalItem !== '0' && (
              <span className="player-dorsal-label">#{dorsalItem}</span>
            )}
          </div>
          <div>
            <div className="player-name">
              {item.nombre} {esUsuarioActual ? '(Tú)' : ''}
            </div>
            <div className="player-sub">
              {esEspecialItem ? (
                <TextoConSignoGenero texto={item.categoria || item.rol} />
              ) : (
                <>
                  {item.rol} · <TextoConSignoGenero texto={item.categoria || 'Sin categoría'} />
                  {edadItem ? ` · ${edadItem} años` : ''}
                </>
              )}
            </div>
            {puedeVerTelefonosPrivados && !esEspecialItem && telefonoItem && (
              <div className="player-phone">
                <a href={`tel:${telefonoItem}`} className="player-phone-link">
                  <Phone size={12} /> {telefonoItem}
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

  if (!sesionIniciada) {
    return (
      <div>
        <header className="header">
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
            <h1>{NOMBRE_CLUB_APP}</h1>
            <p>Picanya Fútbol Sala · Acceso del Club</p>
          </div>
        </header>

        <main className="container">
          {!modoRegistroJugador ? (
            <form className="card auth-card" onSubmit={handleIniciarSesion}>
              <div className="section-title">
                <Lock size={19} /> Iniciar Sesión
              </div>
              <p className="auth-help">
                Entra con tu <strong>nombre o seudónimo</strong> y tu <strong>contraseña / PIN</strong> (o usa el PIN inicial <strong>1234</strong> para configurar un perfil nuevo).
              </p>
              <input
                type="text"
                placeholder="Nombre o seudónimo *"
                className="auth-input auth-input-lg"
                value={identificadorLoginInput}
                onChange={(e) => setIdentificadorLoginInput(e.target.value)}
              />
              <input
                type="password"
                placeholder="Contraseña o PIN * (inicio: 1234)"
                className="auth-input auth-input-lg"
                value={pinLoginInput}
                onChange={(e) => setPinLoginInput(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">Entrar</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => {
                  setModoRegistroJugador(true);
                  setFormNombre('');
                  setFormDorsal('');
                  setFormCategoria('');
                  setFormTelefono('');
                  setFormEdad('');
                  setFormFoto('');
                  setFormPinNuevo('');
                  setFormPinConfirm('');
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
              <p className="auth-note">
                Los campos con * son obligatorios. La foto es <strong>opcional</strong>. Tu teléfono solo será visible para Directiva y entrenadores.
              </p>

              <div className="avatar-upload-box">
                <AvatarCircular
                  src={formFoto}
                  alt="Vista previa"
                  letra={formNombre?.[0] || 'J'}
                  tamano={72}
                />
                <div className="avatar-dorsal-preview">
                  Dorsal: #{formDorsal || '-'}
                </div>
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
                  placeholder="Ej. Dani o Daniel López *"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  required
                />
              </div>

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

              <div className="field-group">
                <label className="field-label">Contraseña / PIN personal (mín. 4 caracteres) *</label>
                <input
                  type="password"
                  className="field-input"
                  placeholder="Tu contraseña o PIN *"
                  value={formPinNuevo}
                  onChange={(e) => setFormPinNuevo(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Confirmar contraseña / PIN *</label>
                <input
                  type="password"
                  className="field-input"
                  placeholder="Repite tu contraseña o PIN *"
                  value={formPinConfirm}
                  onChange={(e) => setFormPinConfirm(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary">Completar Registro y Entrar</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => setModoRegistroJugador(false)}
              >
                Volver a Iniciar Sesión
              </button>
            </form>
          )}
        </main>
      </div>
    );
  }

  if (forzarOnboarding || (!sinDorsalUsuarioActual && !perfilJugadorCompleto(perfil))) {
    const editandoEspecial = esRolSinDorsal(formRol);
    return (
      <div>
        <header className="header">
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
            <h1>{NOMBRE_CLUB_APP}</h1>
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

        <main className="container">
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

            <div className="field-group">
              <label className="field-label">Contraseña / PIN personal (mín. 4, distinto de 1234) *</label>
              <input
                type="password"
                className="field-input"
                placeholder="Nueva contraseña o PIN *"
                value={formPinNuevo}
                onChange={(e) => setFormPinNuevo(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Confirmar contraseña / PIN *</label>
              <input
                type="password"
                className="field-input"
                placeholder="Repite tu contraseña o PIN *"
                value={formPinConfirm}
                onChange={(e) => setFormPinConfirm(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary">Guardar y Entrar a la App</button>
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

  return (
    <div>
      <header className="header">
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
          <h1>{NOMBRE_CLUB_APP}</h1>

          <div className="header-actions">
            <button
              type="button"
              className="admin-btn"
              title="Actualizar datos desde Firebase"
              onClick={() => cargarDatosUnaVez(true, true)}
              disabled={refrescandoDatos}
            >
              <RefreshCw size={14} /> {refrescandoDatos ? '...' : 'Sync'}
            </button>
            <button
              type="button"
              className="admin-btn"
              onClick={() => {
                setTab('perfil');
                setShowForm(false);
                setEditandoAvisoId(null);
              }}
            >
              <User size={14} /> Perfil
            </button>
            <button
              type="button"
              className={`admin-btn ${isAdmin ? 'active' : ''}`}
              onClick={toggleAdmin}
            >
              {isAdmin ? <Unlock size={14} /> : <Lock size={14} />}
              {isAdmin ? 'Directiva' : 'PIN'}
            </button>
          </div>

          <p className="header-usuario">{etiquetaUsuarioCabecera}</p>
        </div>
      </header>

      <main className="container">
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

        {tab === 'partidos' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Calendar size={19} /> Partidos y Asistencia</h2>
              <div className="section-header-actions">
                <button
                  type="button"
                  className="btn-rsvp"
                  onClick={() => setMostrarPegarPartidos((prev) => !prev)}
                  title="Pegar partidos y repartir por categorías"
                >
                  <ClipboardPaste size={14} />
                  + Pegar partidos
                </button>
                <button
                  type="button"
                  className="btn-rsvp"
                  disabled={sincronizandoUrls || refrescandoDatos}
                  onClick={() => sincronizarPartidosDesdeWebs(true)}
                  title="Actualizar partidos desde Futbuteo para todas las categorías"
                >
                  <RefreshCw size={14} />
                  {sincronizandoUrls || refrescandoDatos ? 'Actualizando...' : 'Actualizar'}
                </button>
              </div>
            </div>

            {renderSelectorCategorias()}

            {mostrarPegarPartidos && (
              <form className="card form-box" onSubmit={handleGuardarPartidosPegados}>
                <div className="info-card-title">
                  Pegar partidos · Reparto automático por categoría
                </div>
                <div className="info-card-sub">
                  Pega próximos partidos y últimos resultados: cada partido se enviará a su pestaña de categoría (si no indica categoría, irá a <TextoConSignoGenero texto={categoriaActiva} />):
                </div>
                <textarea
                  rows="6"
                  placeholder={"06-12-2026 · 18:00 | C.D. Rafael Altamira Picanya - Rival FS\n13-12-2026 · 10:30 | Rival FS - C.D. Rafael Altamira Picanya | 2 - 4"}
                  value={textoPegadoPartidos}
                  onChange={(e) => setTextoPegadoPartidos(e.target.value)}
                  required
                />
                <div className="edit-aviso-actions">
                  <button type="submit" className="btn-primary" disabled={sincronizandoUrls}>
                    {sincronizandoUrls ? 'Guardando...' : 'Guardar partidos'}
                  </button>
                  <button
                    type="button"
                    className="btn-rsvp"
                    onClick={() => setMostrarPegarPartidos(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'proximos' ? 'active' : ''}`}
                onClick={() => setPartidosSubtab('proximos')}
              >
                Por jugar ({partidosProximos.length})
              </button>
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'jugados' ? 'active' : ''}`}
                onClick={() => setPartidosSubtab('jugados')}
              >
                Jugados ({partidosJugados.length})
              </button>
            </div>

            {partidosSubtab === 'proximos' && (
              <div>
                {partidosProximos.length === 0 ? (
                  <div className="card empty-state-card">
                    No hay partidos por jugar en {categoriaActiva} por ahora.
                  </div>
                ) : (
                  partidosProximos.map((p) => renderTarjetaPartidoCompacta(p, false))
                )}
              </div>
            )}

            {partidosSubtab === 'jugados' && (
              <div>
                {partidosJugados.length === 0 ? (
                  <div className="card empty-state-card">
                    Aún no hay partidos jugados en {categoriaActiva}.
                  </div>
                ) : (
                  partidosJugados.map((p) => renderTarjetaPartidoCompacta(p, true))
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'liga' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Trophy size={19} /> Clasificación y Goles</h2>
              {ligaSubtab === 'tabla' && (
                <div className="section-header-actions">
                  {isAdmin && clasificacionFiltrada.length > 0 && (
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={handleVaciarCategoriaClasificacion}
                      title="Borrar los equipos actuales de esta categoría"
                    >
                      <Trash2 size={14} />
                      Vaciar
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-rsvp"
                    onClick={() => setMostrarPegarClasificacion((prev) => !prev)}
                    title="Pegar tabla de clasificación"
                  >
                    <ClipboardPaste size={14} />
                    + Pegar tabla
                  </button>
                  <button
                    type="button"
                    className="btn-rsvp"
                    disabled={sincronizandoUrls || refrescandoDatos}
                    onClick={handleActualizarClasificacion}
                    title="Actualizar clasificación de la categoría activa"
                  >
                    <RefreshCw size={14} />
                    {sincronizandoUrls || refrescandoDatos ? 'Actualizando...' : 'Actualizar'}
                  </button>
                </div>
              )}
            </div>

            {ligaSubtab === 'tabla' && renderSelectorCategorias()}

            {ligaSubtab === 'tabla' && mostrarPegarClasificacion && (
              <form className="card form-box" onSubmit={handleGuardarClasificacionPegada}>
                <div className="info-card-title">
                  Pegar tabla de clasificación · <TextoConSignoGenero texto={categoriaActiva} />
                </div>
                <div className="info-card-sub">
                  Copia las filas de la clasificación en tu móvil y pégalas aquí debajo:
                </div>
                <textarea
                  rows="7"
                  placeholder={"1 Col. Trinitarias Valencia 'A' 4 0 4 0 0 0 0 0\n2 Col. Santo Villanueva (Agustinos) 'A' 4 0 4 0 0 0 0 0"}
                  value={textoPegadoClasificacion}
                  onChange={(e) => setTextoPegadoClasificacion(e.target.value)}
                  required
                />
                <div className="edit-aviso-actions">
                  <button type="submit" className="btn-primary" disabled={sincronizandoUrls}>
                    {sincronizandoUrls ? 'Guardando...' : 'Guardar clasificación'}
                  </button>
                  <button
                    type="button"
                    className="btn-rsvp"
                    onClick={() => setMostrarPegarClasificacion(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="subtabs">
              <button className={`subtab ${ligaSubtab === 'tabla' ? 'active' : ''}`} onClick={() => setLigaSubtab('tabla')}>
                Tabla de Liga
              </button>
              <button className={`subtab ${ligaSubtab === 'goles' ? 'active' : ''}`} onClick={() => setLigaSubtab('goles')}>
                Pichichi / Goles
              </button>
            </div>

            {ligaSubtab === 'tabla' && (
              clasificacionFiltrada.length === 0 ? (
                <div className="card empty-state-card">
                  No hay equipos en la clasificación de <TextoConSignoGenero texto={categoriaActiva} />. Pulsa <strong>+ Pegar tabla</strong> para cargarlos.
                </div>
              ) : (
                <div className="card table-wrap league-table-wrap">
                  <table className="league-table" style={{ minWidth: '540px' }}>
                    <thead>
                      <tr>
                        <th className="col-pos">#</th>
                        <th className="col-team" style={{ minWidth: '175px' }}>Equipo</th>
                        <th className="col-stat">PJ</th>
                        <th className="col-stat">PG</th>
                        <th className="col-stat">PE</th>
                        <th className="col-stat">PP</th>
                        <th className="col-stat">GF</th>
                        <th className="col-stat">GC</th>
                        <th className="col-stat">Dif</th>
                        <th className="col-stat">Pts</th>
                        {isAdmin && <th className="col-action"></th>}
                      </tr>
                    </thead>
                    <tbody>
                      {clasificacionFiltrada.map((c, idx) => {
                        const nombreLimpio = sanearNombreEquipoTabla([c.equipo]);
                        const gf = Number(c.gf || 0);
                        const gc = Number(c.gc || 0);
                        const dif = calcularDifClasificacion(gf, gc, c.dif);
                        return (
                          <tr key={c.id} className={nombreLimpio.toLowerCase().includes('altamira') ? 'highlight-row' : ''}>
                            <td className="col-pos col-pos-bold">
                              {c.pos || idx + 1}
                            </td>
                            <td className="col-team" style={{ minWidth: '175px', maxWidth: '240px' }}>
                              <div className="team-cell-inner">
                                <AvatarCircular
                                  src={c.escudo}
                                  alt={nombreLimpio}
                                  letra={nombreLimpio?.[0] || 'E'}
                                  tamano={24}
                                />
                                <span title={nombreLimpio} className="team-name-truncate">
                                  {nombreLimpio}
                                </span>
                                {isAdmin && (
                                  <label className="shield-upload-btn" title="Subir escudo del equipo">
                                    <Camera size={11} />
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="file-input-hidden"
                                      onChange={(e) => handleSubirEscudoEquipo(c, e.target.files[0])}
                                    />
                                  </label>
                                )}
                              </div>
                            </td>
                            <td className="col-stat">{c.pj ?? 0}</td>
                            <td className="col-stat">{c.pg ?? 0}</td>
                            <td className="col-stat">{c.pe ?? 0}</td>
                            <td className="col-stat">{c.pp ?? 0}</td>
                            <td className="col-stat">{gf}</td>
                            <td className="col-stat">{gc}</td>
                            <td className="col-stat col-dif-bold">
                              {formatearDif(dif)}
                            </td>
                            <td className="col-stat">
                              <strong className="pts-highlight">{c.pts ?? 0}</strong>
                            </td>
                            {isAdmin && (
                              <td className="col-action">
                                <button className="btn-danger" onClick={() => handleDelete('clasificacion', c.id)}>
                                  <Trash2 size={12} />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {ligaSubtab === 'goles' && (
              <div>
                {goleadoresOrdenados.map((j, idx) => (
                  <div key={j.id} className="card player-row">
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
                          <TextoConSignoGenero texto={j.categoria} />
                          {puedeGestionarAlaYGoles && j.posicion && j.posicion !== 'Sin asignar' ? ` · ${j.posicion}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="goal-controls">
                      <span className="tag result"><Award size={12} className="goal-award-icon" /> {j.goles || 0}</span>
                      {puedeGestionarAlaYGoles && (
                        <>
                          <button className="btn-rsvp" onClick={() => sumarGol(j, -1)}>-</button>
                          <button className="btn-rsvp yes" onClick={() => sumarGol(j, 1)}>+</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'plantilla' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Shield size={19} /> Equipos y Plantilla</h2>
            </div>

            {plantilla.map((j) => {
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
                        <TextoConSignoGenero texto={j.categoria} />
                        {edadJugador ? ` · ${edadJugador} años` : ''}
                        {puedeGestionarAlaYGoles && j.posicion && j.posicion !== 'Sin asignar' ? ` · ${j.posicion}` : ''}
                        {puedeGestionarAlaYGoles ? ` · ${j.goles || 0} goles` : ''}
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
          </div>
        )}

        {tab === 'avisos' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Bell size={19} /> Club y Avisos</h2>
              <div className="section-header-actions">
                {permisoNotifMovil !== 'granted' && (
                  <button type="button" className="btn-rsvp" onClick={solicitarPermisoNotificacionesMovil}>
                    <Bell size={14} /> Activar alertas móvil
                  </button>
                )}
                {puedePublicarAvisos && avisosSubtab === 'avisos' && (
                  <button
                    type="button"
                    className="btn-primary"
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

            <div className="subtabs">
              <button className={`subtab ${avisosSubtab === 'avisos' ? 'active' : ''}`} onClick={() => setAvisosSubtab('avisos')}>
                Avisos
              </button>
              <button className={`subtab ${avisosSubtab === 'pistas' ? 'active' : ''}`} onClick={() => setAvisosSubtab('pistas')}>
                Pabellones, Horarios y Redes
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
                    <div key={a.id} className="card">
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
                          <h3 className="aviso-heading">{a.titulo}</h3>
                          <p className="aviso-body">{a.mensaje}</p>
                        </>
                      )}
                    </div>
                  );
                })}
              </>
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
                      <Navigation size={14} /> Abrir en Maps
                    </a>
                  </div>
                ))}

                {ENTRENOS.map((en) => (
                  <div key={en.categoria} className="card">
                    <div className="training-cat">
                      <TextoConSignoGenero texto={en.categoria} />
                    </div>
                    <div className="training-days">{en.dias}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'perfil' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><User size={19} /> Mi Perfil y Usuarios</h2>
              <button type="button" className="btn-rsvp" onClick={handleCerrarSesion}>
                <LogOut size={14} /> Cerrar sesión
              </button>
            </div>

            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${perfilSubtab === 'mi-perfil' ? 'active' : ''}`}
                onClick={() => setPerfilSubtab('mi-perfil')}
              >
                Mi perfil
              </button>
              <button
                type="button"
                className={`subtab ${perfilSubtab === 'usuarios' ? 'active' : ''}`}
                onClick={() => {
                  setPerfilSubtab('usuarios');
                  cargarPerfilesSiToca(true);
                }}
              >
                Usuarios del club ({totalPerfilesVisibles})
              </button>
            </div>

            {perfilSubtab === 'mi-perfil' && (
              <div>
                <TarjetaMiPerfil
                  perfil={perfil}
                  sinDorsalUsuarioActual={sinDorsalUsuarioActual}
                  handleAbrirEditarPerfil={handleAbrirEditarPerfil}
                />

                {isAdmin && (
                  <div className="card form-box">
                    <div className="info-card-title">
                      Perfiles especiales sin dorsal ({perfilesEspecialesCreados.length}/{MAX_PERFILES_ESPECIALES_DIRECTIVA})
                    </div>
                    <div className="info-card-sub">
                      Crea hasta 4 perfiles de entrenadores o reservas de directiva sin número de dorsal.
                    </div>
                    <form onSubmit={handleCrearPerfilEspecialDirectiva} className="edit-aviso-form">
                      <select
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
                      </select>
                      <input
                        className="field-input"
                        placeholder="Nombre o seudónimo *"
                        value={nuevoPerfilEspecial.nombre}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, nombre: e.target.value })
                        }
                        required
                      />
                      <input
                        type="password"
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
                    <input
                      type="password"
                      className="field-input"
                      placeholder="PIN actual de directiva *"
                      value={pinDirActualInput}
                      onChange={(e) => setPinDirActualInput(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      className="field-input"
                      placeholder="Nuevo PIN de directiva (mín. 4) *"
                      value={pinDirNuevoInput}
                      onChange={(e) => setPinDirNuevoInput(e.target.value)}
                      required
                    />
                    <input
                      type="password"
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
                    Masculina ♂ ({usuariosMasculinosOrdenados.length})
                  </button>
                  <button
                    type="button"
                    className={`subtab ${generoPerfilesTab === 'femenina' ? 'active' : ''}`}
                    onClick={() => setGeneroPerfilesTab('femenina')}
                  >
                    Femenina ♀ ({usuariosFemeninosOrdenados.length})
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
      </main>

      {renderModalPartido()}

      <nav className="bottom-nav">
        <button className={`nav-btn ${tab === 'partidos' ? 'active' : ''}`} onClick={() => { setTab('partidos'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Calendar />
          Partidos
        </button>
        <button className={`nav-btn ${tab === 'liga' ? 'active' : ''}`} onClick={() => { setTab('liga'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Trophy />
          Liga/Goles
        </button>
        <button className={`nav-btn ${tab === 'plantilla' ? 'active' : ''}`} onClick={() => { setTab('plantilla'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Shield />
          Plantilla
        </button>
        <button className={`nav-btn ${tab === 'avisos' ? 'active' : ''}`} onClick={() => { setTab('avisos'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Bell />
          Avisos
        </button>
      </nav>
    </div>
  );
}
