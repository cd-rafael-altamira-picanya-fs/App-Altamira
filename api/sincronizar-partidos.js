const URL_PARTIDO_J3_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577319#alineaciones';

const DIRECCIONES_POR_INSTALACION = {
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

function normalizarClave(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function limpiarTextoHtml(raw) {
  return String(raw || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function limpiarNombreInstalacion(raw) {
  let texto = limpiarTextoHtml(raw);
  if (!texto) return '';
  texto = texto.replace(/^por confirmar\s*\([^)]*\)\s*/i, '').trim();
  texto = texto.replace(/·\s*jornada\s*\d+.*$/i, '').trim();
  texto = texto.replace(/^\(?\s*ffcv\s*·\s*jornada\s*\d+\s*\)?$/i, '').trim();
  if (/^por confirmar$/i.test(texto) || /^descansa$/i.test(texto)) return '';
  return texto;
}

function construirUrlGoogleMaps(pabellonRaw, hrefCandidato = '') {
  const href = String(hrefCandidato || '').trim();
  if (
    /^https?:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|goo\.gl\/maps|maps\.app\.goo\.gl)/i.test(
      href
    )
  ) {
    return href;
  }

  const coordMatch = /(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/.exec(href);
  if (coordMatch) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${coordMatch[1]},${coordMatch[2]}`
    )}`;
  }

  const nombreInstalacion = limpiarNombreInstalacion(pabellonRaw);
  if (!nombreInstalacion) return '';

  const clave = normalizarClave(nombreInstalacion);
  for (const [patron, destino] of Object.entries(DIRECCIONES_POR_INSTALACION)) {
    const patronNorm = normalizarClave(patron);
    if (clave === patronNorm || clave.includes(patronNorm) || patronNorm.includes(clave)) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}`;
    }
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${nombreInstalacion}, Valencia`
  )}`;
}

function resolverUrlAbsolutaFfcv(href, baseUrl) {
  const limpio = String(href || '').trim();
  if (!limpio) return '';
  try {
    return new URL(limpio, baseUrl).toString();
  } catch {
    return '';
  }
}

function construirUrlsCandidatasFfcv(urlOriginal) {
  const urls = [];
  const limp = String(urlOriginal || '').trim();
  if (limp) urls.push(limp);

  try {
    const u = new URL(limp);
    const codEquipo = u.searchParams.get('cod_equipo');
    if (codEquipo) {
      urls.push(`https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=${codEquipo}`);
      urls.push(`https://ffcv.es/competiciones/api/equipos/equipo.php?cod_equipo=${codEquipo}`);
    }
  } catch {
  }

  return Array.from(new Set(urls));
}

async function fetchHtmlFfcv(url) {
  const resp = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
      'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8',
      Referer: 'https://ffcv.es/competiciones/'
    }
  });
  if (!resp.ok) {
    throw new Error(`FFCV respondió ${resp.status}`);
  }
  const html = await resp.text();
  const contieneDatosActa = /"?(?:jugadores_equipo_local|jugadores_equipo_visitante|equipo_local)"?\s*:/i.test(html);
  const formularioAcceso = /<input\b[^>]*type\s*=\s*["']password["']/i.test(html);
  const tituloAcceso = /<title[^>]*>[^<]*(?:login|iniciar sesión|acceso|identificaci[oó]n)[^<]*<\/title>/i.test(html);
  if (!contieneDatosActa && (tituloAcceso || formularioAcceso)) {
    throw new Error('FFCV ha devuelto la pantalla de inicio de sesión en lugar del contenido solicitado.');
  }
  return html;
}


function decodificarTextoFfcv(valor) {
  return String(valor || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function localizarUrlClasificacionFfcv(htmlEquipo, urlBase) {
  const html = String(htmlEquipo || '');
  const enlaces = [];

  // Si la ficha incluye la llamada AJAX de la clasificación, priorizamos
  // su endpoint real frente al enlace de pestaña (que a veces es solo #tabla).
  const regexEndpoint = /(["'])([^"']*clasificaciones_html\.php(?:\?[^"']*)?)\1/gi;
  let endpoint;
  while ((endpoint = regexEndpoint.exec(html)) !== null) {
    enlaces.push(endpoint[2].replace(/&amp;/gi, '&'));
  }

  const regexEnlaces = /<a\b[^>]*href\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  let enlace;
  while ((enlace = regexEnlaces.exec(html)) !== null) {
    const href = String(enlace[2] || '').replace(/&amp;/gi, '&');
    const texto = decodificarTextoFfcv(enlace[3]);
    if (/clasif/i.test(href) || /clasif/i.test(texto)) enlaces.push(href);
  }

  // Algunas fichas FFCV montan las pestañas con data-url/data-href en vez
  // de enlaces normales; también buscamos esos atributos.
  const regexAtributos = /(?:href|src|data-url|data-href|data-target|data-bs-target)\s*=\s*(["'])(.*?)\1/gi;
  let coincidencia;
  while ((coincidencia = regexAtributos.exec(html)) !== null) {
    const valor = String(coincidencia[2] || '').replace(/&amp;/gi, '&');
    if (/clasif/i.test(valor)) enlaces.push(valor);
  }

  for (const valor of enlaces) {
    const absoluta = resolverUrlAbsolutaFfcv(valor, urlBase);
    if (!absoluta) continue;
    try {
      const host = new URL(absoluta).hostname.toLowerCase();
      if (host === 'ffcv.es' || host.endsWith('.ffcv.es')) return absoluta;
    } catch {
    }
  }
  return '';
}

function extraerClasificacionFfcv(html) {
  const fuente = String(html || '');
  const tablas = fuente.match(/<table\b[\s\S]*?<\/table>/gi) || [];
  const normalizarCabecera = (valor) =>
    decodificarTextoFfcv(valor)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z]/g, '');
  const alias = {
    posicion: ['pos', 'posicion', 'puesto'],
    equipo: ['equipo', 'club'],
    pts: ['pts', 'puntos'],
    pj: ['pj', 'jugados'],
    pg: ['pg', 'ganados'],
    pe: ['pe', 'empatados'],
    pp: ['pp', 'perdidos'],
    gf: ['gf', 'favor'],
    gc: ['gc', 'contra'],
    dg: ['dg', 'diferencia'],
    racha: ['racha', 'ultimos']
  };

  for (const tabla of tablas) {
    const trs = tabla.match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
    if (trs.length < 2) continue;
    const celdasFila = (tr) =>
      (tr.match(/<t[dh]\b[\s\S]*?<\/t[dh]>/gi) || []).map(decodificarTextoFfcv);
    const cabecera = celdasFila(trs[0]).map(normalizarCabecera);
    const indices = {};
    for (const [campo, nombres] of Object.entries(alias)) {
      indices[campo] = cabecera.findIndex((valor) => nombres.includes(valor));
    }
    if (indices.equipo < 0 || indices.pts < 0 || indices.pj < 0) continue;

    const filas = [];
    for (const tr of trs.slice(1)) {
      const celdas = celdasFila(tr);
      if (celdas.length < 5) continue;
      const leer = (campo, respaldo = -1) =>
        indices[campo] >= 0 ? (celdas[indices[campo]] || '') : (respaldo >= 0 ? (celdas[respaldo] || '') : '');
      const numero = (valor) => {
        const limpio = String(valor || '').replace(/\./g, '').replace(',', '.');
        const match = limpio.match(/-?\d+/);
        return match ? Number(match[0]) : 0;
      };
      const equipo = leer('equipo', 1).trim();
      if (!equipo || /^(equipo|club)$/i.test(equipo)) continue;
      const gf = numero(leer('gf', 7));
      const gc = numero(leer('gc', 8));
      const dgTexto = leer('dg');
      const posicion = numero(leer('posicion', 0));
      filas.push({
        posicion: posicion || filas.length + 1,
        equipo,
        pts: numero(leer('pts', 2)),
        pj: numero(leer('pj', 3)),
        pg: numero(leer('pg', 4)),
        pe: numero(leer('pe', 5)),
        pp: numero(leer('pp', 6)),
        gf,
        gc,
        dg: dgTexto ? numero(dgTexto) : gf - gc,
        racha: leer('racha').replace(/\s+/g, ' ').trim()
      });
    }
    if (filas.length) return filas;
  }
  return [];
}

async function obtenerClasificacionFfcv(htmlEquipo, urlEquipo) {
  const urlClasificacion = localizarUrlClasificacionFfcv(htmlEquipo, urlEquipo);
  if (!urlClasificacion) {
    return { filas: [], error: 'La ficha FFCV no contiene un enlace reconocible a la clasificación.' };
  }
  try {
    const htmlTabla = await fetchHtmlFfcv(urlClasificacion);
    const filas = extraerClasificacionFfcv(htmlTabla);
    return filas.length
      ? { filas, url: urlClasificacion }
      : { filas: [], url: urlClasificacion, error: 'Se encontró el enlace de clasificación, pero no se pudo interpretar su tabla.' };
  } catch (error) {
    return { filas: [], url: urlClasificacion, error: error?.message || 'No se pudo consultar la clasificación.' };
  }
}

const PATRON_INSTALACION_FFCV =
  /\b((?:Polideportivo(?:\s+deportivo|\s+Municipal)?|Pabell[oó]n(?:\s+Municipal)?|Colegio(?:\s+P[uú]blico|\s+C\.E\.)?|Col\.?|Poliesportiu|Pavell[oó]|Pista(?:\s+Techada)?|Campo(?:\s+Municipal)?|Complejo\s+Deportivo|Instalaci[oó]n)\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\-\s]{3,65})/i;

function extraerDatosDeFichaPartidoHtml(htmlPartido) {
  const sinScripts = String(htmlPartido || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  const enlaces = [];
  const regexEnlace = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let mLink;
  while ((mLink = regexEnlace.exec(sinScripts)) !== null) {
    const href = String(mLink[1] || '').trim();
    const texto = limpiarTextoHtml(mLink[2]);
    if (texto) enlaces.push({ href, texto });
  }

  const textoPlano = sinScripts
    .replace(/<\/(tr|div|p|li|td|th|h\d|span|section|article)>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ');
  const limpio = limpiarTextoHtml(textoPlano);

  let pabellon = '';
  for (const link of enlaces) {
    if (PATRON_INSTALACION_FFCV.test(link.texto)) {
      pabellon = limpiarNombreInstalacion(link.texto);
      break;
    }
  }
  if (!pabellon) {
    const mPab = PATRON_INSTALACION_FFCV.exec(limpio);
    if (mPab) {
      pabellon = limpiarNombreInstalacion(mPab[1]);
    }
  }

  const linkMapa = enlaces.find((l) =>
    /maps|google|coord|lat|lon|ubicacion|pista|polideportivo|pabellon/i.test(l.href)
  );
  const urlMapa = construirUrlGoogleMaps(pabellon, linkMapa?.href || '');

  const mHora = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(limpio);
  const hora = mHora ? `${mHora[1].padStart(2, '0')}:${mHora[2]}` : '';

  const mRes = /\b(\d{1,2})\s*-\s*(\d{1,2})\b/.exec(limpio);
  const resultado = mRes ? `${Number(mRes[1])} - ${Number(mRes[2])}` : '';

  return { pabellon, urlMapa, hora, resultado };
}

function extraerEnlacesPartidosCercaDeFecha(htmlEquipo, fechaStr, urlBase) {
  const sinScripts = String(htmlEquipo || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  const idx = sinScripts.indexOf(fechaStr);
  if (idx === -1) return { urlPartido: '', pabellon: '', urlMapa: '' };

  const tramo = sinScripts.slice(Math.max(0, idx - 400), idx + 2200);
  const regexEnlace = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let urlPartido = '';
  let pabellon = '';
  let urlMapaCandidata = '';

  let m;
  while ((m = regexEnlace.exec(tramo)) !== null) {
    const absUrl = resolverUrlAbsolutaFfcv(m[1], urlBase);
    const texto = limpiarTextoHtml(m[2]);

    if (!urlPartido && /partido\.php/i.test(absUrl)) {
      urlPartido = absUrl;
    }
    if (!pabellon && PATRON_INSTALACION_FFCV.test(texto)) {
      pabellon = limpiarNombreInstalacion(texto);
      urlMapaCandidata = absUrl;
    }
  }

  if (!urlPartido) {
    const codMatch = /cod_partido=(\d+)/i.exec(tramo);
    if (codMatch) {
      urlPartido = `https://ffcv.es/competiciones/partidos/partido.php?cod_partido=${codMatch[1]}`;
    }
  }

  const urlMapa = construirUrlGoogleMaps(pabellon, urlMapaCandidata);
  return { urlPartido, pabellon, urlMapa };
}

const UBICACIONES_CAPTURAS_FFCV = {
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMaps('Colegio Salesianos San Antonio Abad Pista 2')
  },
  '12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '19/12/2026': {
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMaps('Colegio Publico Juan Comenius')
  },
  '08/01/2027': {
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMaps('Colegio Niño Jesús')
  },
  '16/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '23/01/2027': {
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMaps('Colegio C.E. La Anunciacion')
  },
  '30/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '06/02/2027': {
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMaps('Colegio Edelweiss School')
  },
  '13/02/2027': {
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMaps('Polideportivo deportivo Parque de Benicalap')
  },
  '26/02/2027': {
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMaps('Colegio San Pedro Pascual Pista A')
  },
  '06/03/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '12/03/2027': {
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMaps('Colegio Agustinos Pista 2')
  },
  '10/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '17/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '24/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMaps('Colegio Inmaculado Corazón de María A')
  },
  '08/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '14/05/2027': {
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMaps('Colegio Sagrada Familia')
  },
  '22/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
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


const ACTAS_VALENTA_CAPTURAS_FFCV = {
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
  }
};

// Respaldo de actas de Alevín; se rellenará al incorporar las actas de cada jornada.
// Alevín y Benjamín del Altamira comparten plantilla y actas; reutilizamos las actas completas por fecha.
const ACTAS_ALEVIN_CAPTURAS_FFCV = ACTAS_CAPTURAS_FFCV;

const PARTIDOS_ALEVIN_CAPTURAS_FFCV = [
  {
    jornada: 1,
    id: 'ffcv_28929097_alevin_j1',
    categoria: 'Alevín ♂',
    estado: 'jugados',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: '0 - 0'
  },
  {
    jornada: 2,
    id: 'ffcv_28929097_alevin_j2',
    categoria: 'Alevín ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '15/11/2026',
    hora: '',
    pabellon: 'Jornada 2 · Descansa',
    urlMapa: '',
    resultado: 'Descansa'
  },
  {
    jornada: 3,
    id: 'ffcv_28929097_alevin_j3',
    categoria: 'Alevín ♂',
    estado: 'jugados',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Local',
    fecha: '21/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: '0 - 0'
  },
  {
    jornada: 4,
    id: 'ffcv_28929097_alevin_j4',
    categoria: 'Alevín ♂',
    estado: 'jugados',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Visitante',
    fecha: '27/11/2026',
    hora: '',
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMaps('Colegio Salesianos San Antonio Abad Pista 2'),
    resultado: '0 - 0'
  },
  {
    jornada: 5,
    id: 'ffcv_28929097_alevin_j5',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 6,
    id: 'ffcv_28929097_alevin_j6',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.D. Juan Comenius 'A'",
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '11:00',
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMaps('Colegio Publico Juan Comenius'),
    resultado: ''
  },
  {
    jornada: 7,
    id: 'ffcv_28929097_alevin_j7',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "Col. Niño Jesús 'A'",
    condicion: 'Visitante',
    fecha: '08/01/2027',
    hora: '19:00',
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMaps('Colegio Niño Jesús'),
    resultado: ''
  },
  {
    jornada: 8,
    id: 'ffcv_28929097_alevin_j8',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.B. Inmaculada Corazon de María 'A'",
    condicion: 'Local',
    fecha: '16/01/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 9,
    id: 'ffcv_28929097_alevin_j9',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.E. La Anunciación 'A'",
    condicion: 'Visitante',
    fecha: '23/01/2027',
    hora: '10:00',
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMaps('Colegio C.E. La Anunciacion'),
    resultado: ''
  },
  {
    jornada: 10,
    id: 'ffcv_28929097_alevin_j10',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.D. Sagrada Familia 'A'",
    condicion: 'Local',
    fecha: '30/01/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 11,
    id: 'ffcv_28929097_alevin_j11',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "EDELWEISS SCHOOL 'A'",
    condicion: 'Visitante',
    fecha: '06/02/2027',
    hora: '11:00',
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMaps('Colegio Edelweiss School'),
    resultado: ''
  },
  {
    jornada: 12,
    id: 'ffcv_28929097_alevin_j12',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Visitante',
    fecha: '13/02/2027',
    hora: '10:00',
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMaps('Polideportivo deportivo Parque de Benicalap'),
    resultado: ''
  },
  {
    jornada: 13,
    id: 'ffcv_28929097_alevin_j13',
    categoria: 'Alevín ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '20/02/2027',
    hora: '09:30',
    pabellon: 'Jornada 13 · Descansa',
    urlMapa: '',
    resultado: 'Descansa'
  },
  {
    jornada: 14,
    id: 'ffcv_28929097_alevin_j14',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Visitante',
    fecha: '26/02/2027',
    hora: '19:00',
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMaps('Colegio San Pedro Pascual Pista A'),
    resultado: ''
  },
  {
    jornada: 15,
    id: 'ffcv_28929097_alevin_j15',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Local',
    fecha: '06/03/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 16,
    id: 'ffcv_28929097_alevin_j16',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Visitante',
    fecha: '12/03/2027',
    hora: '19:00',
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMaps('Colegio Agustinos Pista 2'),
    resultado: ''
  },
  {
    jornada: 17,
    id: 'ffcv_28929097_alevin_j17',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.D. Juan Comenius 'A'",
    condicion: 'Local',
    fecha: '10/04/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 18,
    id: 'ffcv_28929097_alevin_j18',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "Col. Niño Jesús 'A'",
    condicion: 'Local',
    fecha: '17/04/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 19,
    id: 'ffcv_28929097_alevin_j19',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.B. Inmaculada Corazon de María 'A'",
    condicion: 'Visitante',
    fecha: '24/04/2027',
    hora: '10:15',
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMaps('Colegio Inmaculado Corazón de María A'),
    resultado: ''
  },
  {
    jornada: 20,
    id: 'ffcv_28929097_alevin_j20',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.E. La Anunciación 'A'",
    condicion: 'Local',
    fecha: '08/05/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 21,
    id: 'ffcv_28929097_alevin_j21',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "C.D. Sagrada Familia 'A'",
    condicion: 'Visitante',
    fecha: '14/05/2027',
    hora: '19:00',
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMaps('Colegio Sagrada Familia'),
    resultado: ''
  },
  {
    jornada: 22,
    id: 'ffcv_28929097_alevin_j22',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: "EDELWEISS SCHOOL 'A'",
    condicion: 'Local',
    fecha: '22/05/2027',
    hora: '09:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  }
];

function combinarConCalendarioAlevin(partidosDetectados, categoria, urlOrigen) {
  const baseAlevin = PARTIDOS_ALEVIN_CAPTURAS_FFCV.map((pt) => ({
    ...pt,
    categoria: categoria || pt.categoria,
    urlMapa: construirUrlGoogleMaps(pt.pabellon, pt.urlMapa),
    urlPartido: '',
    urlOrigen: urlOrigen || '',
    goleadores: ACTAS_ALEVIN_CAPTURAS_FFCV[pt.fecha]?.goleadores || null,
    actaLocal: ACTAS_ALEVIN_CAPTURAS_FFCV[pt.fecha]?.actaLocal || null,
    actaVisitante: ACTAS_ALEVIN_CAPTURAS_FFCV[pt.fecha]?.actaVisitante || null
  }));

  if (!Array.isArray(partidosDetectados) || partidosDetectados.length === 0) {
    return baseAlevin;
  }

  const porFecha = new Map();
  for (const pt of partidosDetectados) {
    if (pt?.fecha) porFecha.set(String(pt.fecha).trim(), pt);
  }

  const combinados = baseAlevin.map((basePt) => {
    const det = porFecha.get(basePt.fecha);
    if (!det) return basePt;

    const rivalLimpio =
      det.rival && !/^rival por confirmar$/i.test(String(det.rival).trim())
        ? det.rival
        : basePt.rival;
    const condicionLimpia = det.condicion || basePt.condicion;
    const horaLimpia = det.hora || basePt.hora;
    const pabellonLimpio =
      det.pabellon && !/^por confirmar/i.test(String(det.pabellon).trim())
        ? det.pabellon
        : basePt.pabellon;
    const resultadoLimpio = det.resultado || basePt.resultado;
    const estadoLimpio = resultadoLimpio ? 'jugados' : basePt.estado;

    return {
      ...basePt,
      ...det,
      rival: rivalLimpio,
      condicion: condicionLimpia,
      hora: horaLimpia,
      pabellon: pabellonLimpio,
      urlMapa: construirUrlGoogleMaps(pabellonLimpio, det.urlMapa || basePt.urlMapa),
      urlPartido: det.urlPartido || basePt.urlPartido || '',
      resultado: resultadoLimpio,
      estado: estadoLimpio
    };
  });

  const fechasBase = new Set(baseAlevin.map((p) => p.fecha));
  for (const det of partidosDetectados) {
    if (det?.fecha && !fechasBase.has(String(det.fecha).trim())) {
      combinados.push(det);
    }
  }

  return combinados;
}


const MESES_ES_MAP = {
  enero: '01',
  febrero: '02',
  marzo: '03',
  abril: '04',
  mayo: '05',
  junio: '06',
  julio: '07',
  agosto: '08',
  septiembre: '09',
  setiembre: '09',
  octubre: '10',
  noviembre: '11',
  diciembre: '12'
};

function normalizarFechaTextoFfcv(raw) {
  const txt = String(raw || '').trim();
  const mNum = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(txt);
  if (mNum) {
    return `${mNum[1].padStart(2, '0')}/${mNum[2].padStart(2, '0')}/${mNum[3]}`;
  }
  const mEs = /(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\s+(?:de\s+)?(\d{4})/i.exec(
    normalizarClave(txt)
  );
  if (mEs) {
    const mes = MESES_ES_MAP[normalizarClave(mEs[2])];
    if (mes) {
      return `${mEs[1].padStart(2, '0')}/${mes}/${mEs[3]}`;
    }
  }
  return '';
}

function esEquipoAltamira(nombre) {
  const n = normalizarClave(nombre);
  return (
    n.includes('rafael altamira') ||
    n.includes('altamira picanya') ||
    (n.includes('altamira') && n.includes('picanya'))
  );
}


const ACTAS_JUVENIL_CAPTURAS_FFCV = {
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

const PARTIDOS_JUVENIL_CAPTURAS_FFCV = [
  {
    jornada: 1,
    id: 'ffcv_905540140_juvenil_j1',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "C.D. Alameda 'B'",
    condicion: 'Visitante',
    fecha: '18/09/2026',
    hora: '',
    pabellon: 'Pabellón Deportivo San Jose de Calasanz',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.476037%2C-0.363838',
    resultado: '4 - 2'
  },
  {
    jornada: 2,
    id: 'ffcv_905540140_juvenil_j2',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "Alaquàs C.F.S. 'B'",
    condicion: 'Local',
    fecha: '26/09/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445985%2C-0.442208',
    resultado: '0 - 4'
  },
  {
    jornada: 3,
    id: 'ffcv_905540140_juvenil_j3',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "C.D. Futsal Hispànic Fuensanta 'B'",
    condicion: 'Visitante',
    fecha: '04/10/2026',
    hora: '',
    pabellon: 'Pabellón Deportivo Anabel Medina Torrent',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.431637%2C-0.485786',
    resultado: '2 - 1'
  },
  {
    jornada: 4,
    id: 'ffcv_905540140_juvenil_j4',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'F.S. Sueca',
    condicion: 'Local',
    fecha: '17/10/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445985%2C-0.442208',
    resultado: '2 - 3'
  },
  {
    jornada: 5,
    id: 'ffcv_905540140_juvenil_j5',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "C.F.S. At. Massanassa 'A'",
    condicion: 'Local',
    fecha: '24/10/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445985%2C-0.442208',
    resultado: '3 - 4'
  },
  {
    jornada: 6,
    id: 'ffcv_905540140_juvenil_j6',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "Alzira F.S. Autal 'B'",
    condicion: 'Visitante',
    fecha: '15/11/2026',
    hora: '',
    pabellon: 'Palau D\'Esport de Alzira',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20Pere%20Morell%2C%2046600%20Alzira%2C%20Valencia',
    resultado: '5 - 0'
  },
  {
    jornada: 7,
    id: 'ffcv_905540140_juvenil_j7',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "C.D. Corbera Lambert Logística y Gestión Port. 'A'",
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445985%2C-0.442208',
    resultado: '3 - 11'
  },
  {
    jornada: 8,
    id: 'ffcv_905540140_juvenil_j8',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'Font de la Figuera C.F.',
    condicion: 'Visitante',
    fecha: '14/11/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Fuente la Higuera',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20Barranc%2C%2012%2C%20Font%20de%20la%20Figuera',
    resultado: '4 - 1'
  },
  {
    jornada: 9,
    id: 'ffcv_905540140_juvenil_j9',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'C.B. Inmaculada Corazon de María',
    condicion: 'Local',
    fecha: '21/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445985%2C-0.442208',
    resultado: '4 - 5'
  },
  {
    jornada: 10,
    id: 'ffcv_905540140_juvenil_j10',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "C.F.S. Aliança Quart de Poblet 'A'",
    condicion: 'Visitante',
    fecha: '28/11/2026',
    hora: '',
    pabellon: 'Pista Colegio Publico Juan Comenius Pabellon',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=C.%20San%20Pancracio%2C%2033%2C%20La%20Zaid%C3%ADa%2C%2046009%20Valencia',
    resultado: '2 - 1'
  },
  {
    jornada: 11,
    id: 'ffcv_905540140_juvenil_j11',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Senabre 'B'",
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 12,
    id: 'ffcv_905540140_juvenil_j12',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "F.S. Picassent 'B'",
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '12:00',
    pabellon: 'Polideportivo Mpal. de Picassent Pista Futbol Sala',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Av.%20Blasco%20Ib%C3%A1%C3%B1ez%2C%204%2C%2046220%20Picassent%2C%20Valencia',
    resultado: ''
  },
  {
    jornada: 13,
    id: 'ffcv_905540140_juvenil_j13',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'Santa Ana Algemesí C.D.',
    condicion: 'Local',
    fecha: '09/01/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 14,
    id: 'ffcv_905540140_juvenil_j14',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Futsacar 'A'",
    condicion: 'Visitante',
    fecha: '17/01/2027',
    hora: '11:15',
    pabellon: 'Pabellón Deportivo D\'esports-Carcaixent',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.119187%2C-0.453044',
    resultado: ''
  },
  {
    jornada: 15,
    id: 'ffcv_905540140_juvenil_j15',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'Inter Montesa F.S.',
    condicion: 'Local',
    fecha: '23/01/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 16,
    id: 'ffcv_905540140_juvenil_j16',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Alameda 'B'",
    condicion: 'Local',
    fecha: '30/01/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 17,
    id: 'ffcv_905540140_juvenil_j17',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "Alaquàs C.F.S. 'B'",
    condicion: 'Visitante',
    fecha: '06/02/2027',
    hora: '20:00',
    pabellon: 'Pabellón Deportivo Mpal. Bovalar (pista azul)',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Jaume%20I%2C%2021-17%2C%20Alaqu%C3%A0s',
    resultado: ''
  },
  {
    jornada: 18,
    id: 'ffcv_905540140_juvenil_j18',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Futsal Hispànic Fuensanta 'B'",
    condicion: 'Local',
    fecha: '13/02/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 19,
    id: 'ffcv_905540140_juvenil_j19',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'F.S. Sueca',
    condicion: 'Visitante',
    fecha: '20/02/2027',
    hora: '12:00',
    pabellon: 'Pabellón Deportivo Mpal. de Sueca',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Pabell%C3%B3n%20Deportivo%20Municipal%20de%20Sueca%2C%20Sueca%2C%20Valencia',
    resultado: ''
  },
  {
    jornada: 20,
    id: 'ffcv_905540140_juvenil_j20',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. At. Massanassa 'A'",
    condicion: 'Visitante',
    fecha: '28/02/2027',
    hora: '10:00',
    pabellon: 'Pabellón Mpal. de Massanassa',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20del%20Poliesportiu%2C%200%2C%2046470%20Massanassa%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 21,
    id: 'ffcv_905540140_juvenil_j21',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "Alzira F.S. Autal 'B'",
    condicion: 'Local',
    fecha: '06/03/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 22,
    id: 'ffcv_905540140_juvenil_j22',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Corbera Lambert Logística y Gestión Port. 'A'",
    condicion: 'Visitante',
    fecha: '13/03/2027',
    hora: '12:00',
    pabellon: 'Pabellón Mpal. de Corbera',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20de%20Mestral%2C%204%2C%2046612%20Corbera%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 23,
    id: 'ffcv_905540140_juvenil_j23',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'Font de la Figuera C.F.',
    condicion: 'Local',
    fecha: '03/04/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 24,
    id: 'ffcv_905540140_juvenil_j24',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.B. Inmaculada Corazon de María',
    condicion: 'Visitante',
    fecha: '10/04/2027',
    hora: '10:15',
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20de%20Gonz%C3%A1lez%20Mart%C3%AD%2C%204%2C%20Extramurs%2C%2046008%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 25,
    id: 'ffcv_905540140_juvenil_j25',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Aliança Quart de Poblet 'A'",
    condicion: 'Local',
    fecha: '17/04/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 26,
    id: 'ffcv_905540140_juvenil_j26',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Senabre 'B'",
    condicion: 'Visitante',
    fecha: '24/04/2027',
    hora: '11:00',
    pabellon: 'CEIP José Soto Micó',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.449781%2C-0.389779',
    resultado: ''
  },
  {
    jornada: 27,
    id: 'ffcv_905540140_juvenil_j27',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "F.S. Picassent 'B'",
    condicion: 'Local',
    fecha: '01/05/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 28,
    id: 'ffcv_905540140_juvenil_j28',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'Santa Ana Algemesí C.D.',
    condicion: 'Visitante',
    fecha: '08/05/2027',
    hora: '16:00',
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20de%20Joan%20Fuster%2C%205%2C%2046680%20Algemes%C3%AD%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 29,
    id: 'ffcv_905540140_juvenil_j29',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Futsacar 'A'",
    condicion: 'Local',
    fecha: '15/05/2027',
    hora: '12:00',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Carrer%20la%20Senyera%2C%2052%2C%2046210%20Picanya%2C%20Val%C3%A8ncia',
    resultado: ''
  },
  {
    jornada: 30,
    id: 'ffcv_905540140_juvenil_j30',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'Inter Montesa F.S.',
    condicion: 'Visitante',
    fecha: '22/05/2027',
    hora: '16:45',
    pabellon: 'Pabellón Deportivo Mpal. La Rutga',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=Cerca%20de%20Cam%C3%AD%20de%20la%20Rotgl%C3%A0%2C%2014%2C%2046692%20Montesa%2C%20Val%C3%A8ncia',
    resultado: ''
  }
];

function combinarConCalendarioBase(basePartidos, partidosDetectados, categoria, urlOrigen) {
  const baseLista = basePartidos.map((pt) => {
    const catNorm = String(categoria || pt.categoria || '').toLowerCase();
    const actaVal = catNorm.includes('juvenil')
      ? ACTAS_JUVENIL_CAPTURAS_FFCV[pt.fecha] || null
      : catNorm.includes('valenta')
      ? ACTAS_VALENTA_CAPTURAS_FFCV[pt.fecha] || null
      : (catNorm.includes('benjamin') || catNorm.includes('alevin'))
      ? ACTAS_CAPTURAS_FFCV[pt.fecha] || null
      : null;
    return {
      ...pt,
      categoria: categoria || pt.categoria,
      urlMapa: construirUrlGoogleMaps(pt.pabellon, pt.urlMapa),
      // La URL del acta pertenece al partido y debe sobrevivir aunque la
      // ficha del equipo FFCV no se pueda descargar.
      urlPartido: pt.urlPartido || actaVal?.urlPartido || '',
      urlOrigen: urlOrigen || '',
      goleadores: pt.goleadores || actaVal?.goleadores || null,
      actaLocal: pt.actaLocal || actaVal?.actaLocal || null,
      actaVisitante: pt.actaVisitante || actaVal?.actaVisitante || null
    };
  });

  if (!Array.isArray(partidosDetectados) || partidosDetectados.length === 0) {
    return baseLista;
  }

  const porFecha = new Map();
  const porJornada = new Map();
  const detectadosUsados = new Set();
  const obtenerJornada = (pt) => {
    const directa = Number(pt?.jornada);
    if (Number.isInteger(directa) && directa > 0) return directa;
    const match = /_j(\d+)/i.exec(String(pt?.id || ''));
    return match ? Number(match[1]) : null;
  };
  for (const pt of partidosDetectados) {
    if (pt?.fecha) porFecha.set(String(pt.fecha).trim(), pt);
    const jornada = obtenerJornada(pt);
    if (jornada && !porJornada.has(jornada)) porJornada.set(jornada, pt);
  }

  const combinados = baseLista.map((basePt) => {
    const jornadaBase = obtenerJornada(basePt);
    const det = porFecha.get(String(basePt.fecha || '').trim()) ||
      (jornadaBase ? porJornada.get(jornadaBase) : null);
    if (!det) return basePt;
    detectadosUsados.add(det);

    const rivalLimpio =
      det.rival && !/^rival por confirmar$/i.test(String(det.rival).trim())
        ? det.rival
        : basePt.rival;
    const condicionLimpia = det.condicion || basePt.condicion;
    const horaLimpia = det.hora || basePt.hora;
    const pabellonLimpio =
      det.pabellon && !/^por confirmar/i.test(String(det.pabellon).trim())
        ? det.pabellon
        : basePt.pabellon;
    const resultadoLimpio = det.resultado || basePt.resultado;
    const estadoLimpio = resultadoLimpio ? 'jugados' : basePt.estado;

    return {
      ...basePt,
      ...det,
      // Un calendario alternativo puede traer urlPartido vacío. Nunca debe
      // borrar el enlace oficial que ya teníamos para consultar el acta.
      urlPartido: det.urlPartido || basePt.urlPartido || '',
      goleadores: (() => {
        const previo = basePt.goleadores && typeof basePt.goleadores === 'object' ? basePt.goleadores : {};
        const nuevo = det.goleadores && typeof det.goleadores === 'object' ? det.goleadores : {};
        const local = Array.isArray(nuevo.local) && nuevo.local.length ? nuevo.local : (Array.isArray(previo.local) ? previo.local : []);
        const visitante = Array.isArray(nuevo.visitante) && nuevo.visitante.length ? nuevo.visitante : (Array.isArray(previo.visitante) ? previo.visitante : []);
        return local.length || visitante.length ? { local, visitante } : null;
      })(),
      actaLocal: det.actaLocal || basePt.actaLocal || null,
      actaVisitante: det.actaVisitante || basePt.actaVisitante || null,
      rival: rivalLimpio,
      condicion: condicionLimpia,
      hora: horaLimpia,
      pabellon: pabellonLimpio,
      urlMapa: construirUrlGoogleMaps(pabellonLimpio, det.urlMapa || basePt.urlMapa),
      resultado: resultadoLimpio,
      estado: estadoLimpio
    };
  });

  for (const det of partidosDetectados) {
    if (!detectadosUsados.has(det)) combinados.push(det);
  }

  return combinados;
}


const PARTIDOS_VALENTA_CAPTURAS_FFCV = [
  {
    jornada: 1,
    id: 'ffcv_26848_valenta_j1',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '27/09/2026',
    hora: '',
    pabellon: 'Jornada 1 · Descansa',
    urlMapa: '',
    resultado: 'Descansa'
  },
  {
    jornada: 2,
    id: 'ffcv_26848_valenta_j2',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'C.D. Maguen Alfafar F.S.',
    condicion: 'Local',
    fecha: '03/10/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: '3 - 2'
  },
  {
    jornada: 3,
    id: 'ffcv_26848_valenta_j3',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Maristas Cullera',
    condicion: 'Visitante',
    fecha: '01/11/2026',
    hora: '',
    pabellon: 'Colegio Maristas Cullera',
    urlMapa: construirUrlGoogleMaps('Colegio Maristas Cullera'),
    resultado: '3 - 1'
  },
  {
    jornada: 4,
    id: 'ffcv_26848_valenta_j4',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: "C.F.S. Aliança Quart de Poblet 'A'",
    condicion: 'Local',
    fecha: '17/10/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: '0 - 5'
  },
  {
    jornada: 5,
    id: 'ffcv_26848_valenta_j5',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'C.D. Inter Marjal',
    condicion: 'Visitante',
    fecha: '25/10/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Alfafar SUMA'),
    resultado: '5 - 1'
  },
  {
    jornada: 6,
    id: 'ffcv_26848_valenta_j6',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: "C.F.S. L'Olleria La Vall d'Albaida 'A'",
    condicion: 'Local',
    fecha: '31/10/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: '3 - 0'
  },
  {
    jornada: 7,
    id: 'ffcv_26848_valenta_j7',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Santa Ana Algemesí C.D.',
    condicion: 'Visitante',
    fecha: '08/11/2026',
    hora: '',
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMaps('Pavelló Covert 9 de Octubre Algemesi'),
    resultado: '0 - 2'
  },
  {
    jornada: 8,
    id: 'ffcv_26848_valenta_j8',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '14/11/2026',
    hora: '20:30',
    pabellon: 'Jornada 8 · Descansa',
    urlMapa: '',
    resultado: 'Descansa'
  },
  {
    jornada: 9,
    id: 'ffcv_26848_valenta_j9',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'C.D. Maguen Alfafar F.S.',
    condicion: 'Visitante',
    fecha: '22/11/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Alfafar SUMA'),
    resultado: '11 - 2'
  },
  {
    jornada: 10,
    id: 'ffcv_26848_valenta_j10',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Maristas Cullera',
    condicion: 'Local',
    fecha: '28/11/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: '1 - 2'
  },
  {
    jornada: 11,
    id: 'ffcv_26848_valenta_j11',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "C.F.S. Aliança Quart de Poblet 'A'",
    condicion: 'Visitante',
    fecha: '05/12/2026',
    hora: '18:00',
    pabellon: 'Pabellón Constitución',
    urlMapa: construirUrlGoogleMaps('Pabellón Constitución'),
    urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26520751#alineaciones',
    resultado: ''
  },
  {
    jornada: 12,
    id: 'ffcv_26848_valenta_j12',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: 'C.D. Inter Marjal',
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '20:30',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: ''
  },
  {
    jornada: 13,
    id: 'ffcv_26848_valenta_j13',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "C.F.S. L'Olleria La Vall d'Albaida 'A'",
    condicion: 'Visitante',
    fecha: '20/12/2026',
    hora: '11:00',
    pabellon: 'Pabellón Deportivo La Solana',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo La Solana'),
    resultado: ''
  },
  {
    jornada: 14,
    id: 'ffcv_26848_valenta_j14',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: 'Santa Ana Algemesí C.D.',
    condicion: 'Local',
    fecha: '09/01/2027',
    hora: '20:30',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: ''
  }
];

function parsearHtmlEquipo(html, urlUsada, categoria, sufijoEquipo, aplicarDatosBaseBenjamin, aplicarDatosBaseAlevin, esEquipoValenta) {
  const textoPlano = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(tr|div|p|li|td|th|h\d|span|section|article)>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const bloques = textoPlano.split('|').map((s) => s.trim()).filter(Boolean);
  const candidatos = [];
  const fechasVistas = new Set();
  const regexFechaNum = /(\d{2}[/-]\d{2}[/-]\d{4})/;
  const regexFechaEs = /(\d{1,2}\s+de\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de)?\s+\d{4})/i;
  const regexResultado = /\b(\d{1,2})\s*-\s*(\d{1,2})\b/;
  const regexHora = /\b([01]?\d|2[0-3]):([0-5]\d)\b/;

  for (let i = 0; i < bloques.length; i += 1) {
    const mFechaNum = regexFechaNum.exec(bloques[i]);
    const mFechaEs = !mFechaNum ? regexFechaEs.exec(bloques[i]) : null;
    const rawFecha = mFechaNum ? mFechaNum[1] : mFechaEs ? mFechaEs[1] : '';
    const fechaStr = normalizarFechaTextoFfcv(rawFecha);
    if (!fechaStr) continue;
    if (fechasVistas.has(fechaStr)) continue;
    fechasVistas.add(fechaStr);

    const ventanaBloques = bloques.slice(Math.max(0, i - 2), i + 18);
    const ventana = ventanaBloques.join(' ');
    const mRes = regexResultado.exec(ventana);
    const mHora = regexHora.exec(ventana);

    const esDescanso = /descans/i.test(ventana);
    let rival = '';
    let condicion = esDescanso ? 'Descanso' : 'Local';

    if (esDescanso) {
      rival = 'Descansa';
    } else {
      const idxAltamira = ventanaBloques.findIndex((b) => esEquipoAltamira(b));
      const candidatosEquipo = ventanaBloques
        .map((b) => b.trim())
        .filter(
          (b) =>
            b.length >= 3 &&
            b.length <= 65 &&
            !/^jornada\s*\d+/i.test(b) &&
            !/^(finalizado|pendiente|aplazado|suspendido|descansa)$/i.test(b) &&
            !/^\d{1,2}:\d{2}(\s*h\.?|$)/i.test(b) &&
            !/^\d{1,2}\s*-\s*\d{1,2}$/.test(b) &&
            !regexFechaNum.test(b) &&
            !regexFechaEs.test(b)
        );

      const otroEquipo = candidatosEquipo.find((b) => !esEquipoAltamira(b));
      if (otroEquipo) {
        rival = otroEquipo;
      } else {
        const rivalMatch = /(?:vs\.?|contra|-|frente a)\s*([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\s&-]{3,50})/i.exec(ventana);
        rival = rivalMatch ? rivalMatch[1].trim() : '';
      }

      if (idxAltamira !== -1 && otroEquipo) {
        const idxOtro = ventanaBloques.findIndex((b) => b.trim() === otroEquipo);
        condicion = idxAltamira < idxOtro ? 'Local' : 'Visitante';
      } else if (/visitante/i.test(ventana)) {
        condicion = 'Visitante';
      }
    }

    const jornadaMatch = /jornada\s*(\d+)/i.exec(ventana);
    const jornadaNum = jornadaMatch ? jornadaMatch[1] : String(candidatos.length + 1);
    const actaExtra = (aplicarDatosBaseBenjamin || aplicarDatosBaseAlevin)
      ? ACTAS_CAPTURAS_FFCV[fechaStr] || null
      : esEquipoValenta
      ? ACTAS_VALENTA_CAPTURAS_FFCV[fechaStr] || null
      : null;
    const ubicExtra = aplicarDatosBaseBenjamin ? UBICACIONES_CAPTURAS_FFCV[fechaStr] || null : null;
    const enlacesCerca = extraerEnlacesPartidosCercaDeFecha(html, rawFecha, urlUsada);

    candidatos.push({
      id: `ffcv${sufijoEquipo}_${String(categoria).toLowerCase().replace(/[^a-z0-9]+/g, '_')}_j${jornadaNum}`,
      categoria,
      rival,
      condicion,
      fecha: fechaStr,
      hora: mHora ? `${mHora[1].padStart(2, '0')}:${mHora[2]}` : '',
      esDescanso,
      jornadaNum,
      actaExtra,
      ubicExtra,
      enlacesCerca,
      resultadoDetectado: mRes ? `${Number(mRes[1])} - ${Number(mRes[2])}` : ''
    });
  }

  return {
    candidatos,
    textoLength: textoPlano.length,
    textoMuestra: textoPlano.slice(0, 350)
  };
}


function extraerPartidosDesdeDatosIncrustados(html, jornada, categoria) {
  const bloques = [...String(html || '').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(m => m[1]).filter(x => x && x.length > 20);
  const objetos = [];
  const normalizarCampo = (x) => String(x || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const textoEquipo = (v) => {
    if (typeof v === 'string' || typeof v === 'number') {
      const t = String(v).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      return t.length >= 4 && /[a-záéíóúüñ]/i.test(t) ? t : '';
    }
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const k of ['nombre', 'name', 'equipo', 'club', 'denominacion', 'descripcion', 'teamName']) {
        if (v[k] != null) { const t = textoEquipo(v[k]); if (t) return t; }
      }
    }
    return '';
  };
  const clavesLocal = new Set(['local','equipolocal','nombrelocal','hometeam','home','teamhome','equipocasa','equipolocalnombre']);
  const clavesVisitante = new Set(['visitante','equipovisitante','nombrevisitante','awayteam','away','teamaway','equipofuera','equipovisitantenombre']);
  const clavesResultado = new Set(['resultado','marcador','score','result']);
  const clavesHora = new Set(['hora','horapartido','time','matchtime']);
  const vistos = new Set(), partidos = [];
  const recorrer = (nodo, profundidad = 0) => {
    if (!nodo || typeof nodo !== 'object' || profundidad > 18) return;
    if (Array.isArray(nodo)) { for (const x of nodo) recorrer(x, profundidad + 1); return; }
    const mapa = new Map(Object.entries(nodo).map(([k,v]) => [normalizarCampo(k), v]));
    let local = '', visitante = '', resultado = '', hora = '';
    for (const [k,v] of mapa) {
      if (!local && clavesLocal.has(k)) local = textoEquipo(v);
      if (!visitante && clavesVisitante.has(k)) visitante = textoEquipo(v);
      if (!resultado && clavesResultado.has(k) && typeof v === 'string') resultado = v.trim();
      if (!hora && clavesHora.has(k) && typeof v === 'string') hora = v.trim();
    }
    const equipos = mapa.get('equipos') || mapa.get('teams');
    if ((!local || !visitante) && Array.isArray(equipos) && equipos.length >= 2) {
      local = local || textoEquipo(equipos[0]); visitante = visitante || textoEquipo(equipos[1]);
    }
    if (local && visitante && normalizarCampo(local) !== normalizarCampo(visitante)) {
      const score = /(\d{1,2})\s*[-:]\s*(\d{1,2})/.exec(resultado);
      const clave = normalizarCampo(local) + '|' + normalizarCampo(visitante);
      if (!vistos.has(clave)) {
        vistos.add(clave);
        partidos.push({
          jornada: Number(jornada), categoria, local, visitante,
          hora: /^([01]?\d|2[0-3]):[0-5]\d$/.test(hora) ? hora : '',
          resultado: score ? (score[1] + ' - ' + score[2]) : '',
          estado: score ? 'jugado' : 'pendiente'
        });
      }
    }
    for (const v of Object.values(nodo)) recorrer(v, profundidad + 1);
  };
  const extraerJsonBalanceado = (texto) => {
    const resultados = [];
    for (let i = 0; i < texto.length; i++) {
      if (texto[i] !== '{' && texto[i] !== '[') continue;
      const pila = [];
      let comillas = false, escape = false;
      for (let j = i; j < texto.length; j++) {
        const c = texto[j];
        if (comillas) {
          if (escape) escape = false;
          else if (c === '\\') escape = true;
          else if (c === '"') comillas = false;
          continue;
        }
        if (c === '"') { comillas = true; continue; }
        if (c === '{' || c === '[') pila.push(c);
        else if (c === '}' || c === ']') {
          const apertura = pila.pop();
          if (!apertura || (apertura === '{' && c !== '}') || (apertura === '[' && c !== ']')) break;
          if (!pila.length) {
            if (j - i < 2000000) resultados.push(texto.slice(i, j + 1));
            i = j; break;
          }
        }
      }
    }
    return resultados;
  };
  for (const bloque of bloques) {
    for (const candidato of extraerJsonBalanceado(bloque)) {
      try { objetos.push(JSON.parse(candidato)); } catch {}
    }
  }
  for (const objeto of objetos) recorrer(objeto);
  return { partidos, bloquesScript: bloques.length, bloquesJson: objetos.length };
}

function extraerResultadosJornadaFfcv(html, jornada, categoria) {
  const incrustados = extraerPartidosDesdeDatosIncrustados(html, jornada, categoria);
  const fuente = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  const filas = fuente.match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
  const partidos = [...incrustados.partidos];
  const vistos = new Set(partidos.map(p => normalizarClave(p.local) + '|' + normalizarClave(p.visitante)));
  let filasValidas = 0;
  const esTextoEquipo = (valor) => {
    const x = String(valor || '').trim();
    if (x.length < 4 || !/[a-záéíóúüñ]/i.test(x)) return false;
    if (/[$\x60{}]/.test(x) || /\b(?:hasDelta|allowNext|nextHref|posDelta|prox\.? partido|pendiente|posicion|clasificacion)\b/i.test(x)) return false;
    if (/^(?:pos|local|visitante|equipo|resultado|hora|fecha|jornada|—|-|)$/i.test(x)) return false;
    if (/^\d{1,2}:\d{2}$/.test(x) || /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(x)) return false;
    return true;
  };
  for (const fila of filas) {
    const celdas = (fila.match(/<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi) || []).map(decodificarTextoFfcv);
    if (celdas.length < 3) continue;
    const equipos = celdas.filter(esTextoEquipo);
    if (equipos.length < 2) continue;
    const local = equipos[0], visitante = equipos[equipos.length - 1];
    if (!local || !visitante || local === visitante) continue;
    const key = normalizarClave(local) + '|' + normalizarClave(visitante);
    if (vistos.has(key)) continue;
    vistos.add(key);
    const mc = celdas.find(x => /^\d{1,2}\s*[-:]\s*\d{1,2}$/.test(x)) || '';
    const m = /^(\d{1,2})\s*[-:]\s*(\d{1,2})$/.exec(mc);
    const hora = celdas.find(x => /^([01]?\d|2[0-3]):[0-5]\d$/.test(x)) || '';
    partidos.push({ jornada: Number(jornada), categoria, local, visitante, hora, resultado: m ? (m[1] + ' - ' + m[2]) : '', estado: m ? 'jugado' : 'pendiente' });
    filasValidas++;
  }
  return { partidos, filasHtml: filas.length, filasValidas, bloquesScript: incrustados.bloquesScript, bloquesJson: incrustados.bloquesJson };
}

const FFCV_RESULTADOS_CATEGORIAS = {
  benjamin: {
    etiqueta: 'Benjamín',
    grupo: 4,
    competicion: /campionat benjami futsal escolar/i,
    equipoCodigo: '904778052'
  },
  alevin: {
    etiqueta: 'Alevín',
    grupo: 4,
    competicion: /campionat alevi futsal escolar/i,
    equipoCodigo: '28929097'
  },
  juvenil: {
    etiqueta: 'Juvenil',
    grupo: 3,
    competicion: /2(?:a|ª) juvenil futsal/i,
    equipoCodigo: '905540140'
  },
  valenta: {
    etiqueta: 'Promoción Valenta',
    grupo: 2,
    competicion: /lliga promocio valenta futsal/i,
    equipoCodigo: '26848'
  }
};

const cacheConfiguracionesFfcv = new Map();

function normalizarClaveFfcvResolver(valor) {
  return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function extraerSelectoresFfcv(html) {
  const salida = [];
  const selects = String(html || '').match(/<select\b[\s\S]*?<\/select>/gi) || [];
  for (const select of selects) {
    const apertura = /^<select\b([^>]*)>/i.exec(select);
    const attrs = apertura ? apertura[1] : '';
    const id = (/\bid\s*=\s*["']([^"']+)/i.exec(attrs) || [,''])[1];
    const name = (/\bname\s*=\s*["']([^"']+)/i.exec(attrs) || [,''])[1];
    const opciones = [];
    const regex = /<option\b([^>]*)>([\s\S]*?)<\/option>/gi;
    let match;
    while ((match = regex.exec(select)) !== null) {
      const value = (/\bvalue\s*=\s*["']([^"']*)/i.exec(match[1]) || [,''])[1].trim();
      const texto = decodificarTextoFfcv(match[2]);
      if (value && texto && !/selecciona|select/i.test(texto)) opciones.push({ value, texto });
    }
    salida.push({ id, name, opciones });
  }
  return salida;
}

function extraerUrlsConfiguracionFfcv(html, baseUrl) {
  const salida = [];
  const texto = String(html || '');
  const patrones = [
    /(?:href|src|action|data-url|data-href)\s*=\s*(["'])(.*?)\1/gi,
    /(["'])([^"']*(?:cod_temporada|cod_competicion|cod_grupo)[^"']*)\1/gi
  ];
  for (const patron of patrones) {
    let m;
    while ((m = patron.exec(texto)) !== null) {
      const candidato = patron === patrones[0] ? m[2] : m[2];
      if (!/(?:cod_temporada|cod_competicion|cod_grupo)/i.test(candidato)) continue;
      try {
        const url = new URL(candidato.replace(/&amp;/gi, '&'), baseUrl);
        if (/(^|\.)ffcv\.es$/i.test(url.hostname)) salida.push(url);
      } catch {}
    }
  }
  return salida;
}

function obtenerClaveCategoriaResultados(categoria) {
  const cat = normalizarClaveFfcvResolver(categoria);
  if (cat.includes('benjamin')) return 'benjamin';
  if (cat.includes('alevin')) return 'alevin';
  if (cat.includes('juvenil')) return 'juvenil';
  if (cat.includes('valenta')) return 'valenta';
  throw new Error('Categoría no configurada para resultados FFCV 2026/2027.');
}


function extraerEquiposDesdeFichaClubFfcv(html) {
  const salida = [];
  const regex = /<a\b([^>]*href\s*=\s*(["'])(.*?)\2[^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = regex.exec(String(html || ''))) !== null) {
    const href = String(m[3] || '').replace(/&amp;/gi, '&');
    if (!/equipo\.php\?[^"' ]*cod_equipo=\d+/i.test(href)) continue;
    const texto = decodificarTextoFfcv(m[4]);
    const inicio = Math.max(0, m.index - 350);
    const contexto = decodificarTextoFfcv(String(html || '').slice(inicio, Math.min(String(html || '').length, regex.lastIndex + 350)));
    try {
      salida.push({ url: new URL(href, 'https://ffcv.es/competiciones/').toString(), texto, contexto });
    } catch {}
  }
  return salida;
}

function elegirUrlEquipoClubFfcv(htmlClub, clave, respaldo) {
  const equipos = extraerEquiposDesdeFichaClubFfcv(htmlClub);
  const patrones = {
    benjamin: /benjami|benjamin/i,
    alevin: /alevi|alevin/i,
    juvenil: /juvenil/i,
    valenta: /valenta|promocio|promocion/i
  };
  const patron = patrones[clave];
  if (!patron) return respaldo;
  const encontrado = equipos.find(x => patron.test(normalizarClaveFfcvResolver(x.texto + ' ' + x.contexto)));
  return encontrado?.url || respaldo;
}

async function crearSesionApiFfcv() {
  const base = 'https://competiciones.ffcv.es/';
  const pagina = await fetch(base, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8'
    },
    cache: 'no-store'
  });
  if (!pagina.ok) throw new Error(`No se pudo abrir el portal de competiciones FFCV (${pagina.status}).`);
  const html = await pagina.text();
  const metaToken = (html.match(/<meta\b[^>]*>/gi) || []).find(tag => /\bname\s*=\s*["']ffcv-pt["']/i.test(tag));
  const token = metaToken ? (/\bcontent\s*=\s*["']([^"']+)["']/i.exec(metaToken)?.[1] || '') : '';
  const setCookies = typeof pagina.headers.getSetCookie === 'function'
    ? pagina.headers.getSetCookie()
    : [pagina.headers.get('set-cookie') || ''];
  const cookie = setCookies.map(x => String(x).split(';')[0]).filter(Boolean).join('; ');
  if (!token || !cookie) {
    throw new Error('La FFCV no ha facilitado el token o la cookie de sesión necesarios para consultar sus filtros oficiales.');
  }
  return {
    base,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'Accept': 'application/json, text/javascript, */*; q=0.01',
      'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8',
      'Referer': base,
      'Origin': 'https://competiciones.ffcv.es',
      'X-Requested-With': 'XMLHttpRequest',
      'X-FFCV-Page-Token': token,
      'Cookie': cookie
    }
  };
}

async function consultarApiFfcv(sesion, ruta) {
  const respuesta = await fetch(new URL(ruta, sesion.base), {
    headers: sesion.headers,
    cache: 'no-store'
  });
  const texto = await respuesta.text();
  if (!respuesta.ok) {
    throw new Error(`La API oficial FFCV respondió ${respuesta.status} en ${ruta}.`);
  }
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error(`La API FFCV no devolvió JSON válido en ${ruta}.`);
  }
  if (String(datos?.estado ?? '1') !== '1' || String(datos?.sesion_ok ?? '1') !== '1') {
    throw new Error(datos?.mensaje || datos?.error || 'La sesión de consulta de FFCV no es válida.');
  }
  return datos;
}

function equipoEstaEnResultadosFfcv(partidos, codigoEquipo) {
  const codigo = String(codigoEquipo || '');
  return Array.isArray(partidos) && partidos.some(partido =>
    String(partido?.cod_equipo_local || '') === codigo ||
    String(partido?.cod_equipo_visitante || '') === codigo
  );
}

async function resolverCodigosCompeticionFfcv(categoria, sesionExistente = null) {
  const clave = obtenerClaveCategoriaResultados(categoria);
  const cacheada = cacheConfiguracionesFfcv.get(clave);
  if (cacheada && Date.now() - cacheada.consultado < 6 * 60 * 60 * 1000) return cacheada.datos;

  const cfg = FFCV_RESULTADOS_CATEGORIAS[clave];
  const sesion = sesionExistente || await crearSesionApiFfcv();

  // Los identificadores se obtienen de los selectores AJAX oficiales de FFCV,
  // no del HTML inicial ni de códigos históricos guardados en la aplicación.
  const temporadas = await consultarApiFfcv(sesion, 'api/filtros/temporadas_fetch.php');
  const temporada = (temporadas.temporadas || []).find(x =>
    /2026\s*[-/]\s*2027/.test(normalizarClaveFfcvResolver(x.nombre).replace(/\s/g, ''))
  ) || (temporadas.temporadas || []).find(x => String(x.cod_temporada) === '22');
  if (!temporada?.cod_temporada) {
    throw new Error('La FFCV todavía no ofrece la temporada 2026/2027 en su selector oficial.');
  }

  const [categorias, listadoCompeticiones] = await Promise.all([
    consultarApiFfcv(sesion, `api/filtros/categorias_fetch.php?temporada=${encodeURIComponent(temporada.cod_temporada)}`),
    consultarApiFfcv(sesion, `api/filtros/competiciones_fetch.php?temporada=${encodeURIComponent(temporada.cod_temporada)}`)
  ]);

  const competiciones = (listadoCompeticiones.competiciones || []).filter(x =>
    String(x.codigo_tipo_juego) === '3' &&
    String(x.Activa ?? '1') === '1' &&
    cfg.competicion.test(normalizarClaveFfcvResolver(x.nombre))
  );
  if (!competiciones.length) {
    throw new Error(`No se ha encontrado la competición oficial de ${cfg.etiqueta} en la temporada 2026/2027.`);
  }

  const coincidencias = [];
  for (const competicion of competiciones) {
    const respuestaGrupos = await consultarApiFfcv(
      sesion,
      `api/filtros/grupos_fetch.php?cod_competicion=${encodeURIComponent(competicion.codigo)}`
    );
    const grupos = (respuestaGrupos.grupos || []).filter(grupo =>
      String(grupo.nombre_delegacion || '').toLowerCase().includes('val') &&
      new RegExp('(?:grupo|grup)\\s*[- ]?\\s*' + cfg.grupo + '\\b', 'i').test(String(grupo.nombre || ''))
    );

    for (const grupo of grupos) {
      // La primera jornada sirve únicamente para comprobar que el grupo
      // contiene el código de equipo oficial del C.D. Rafael Altamira Picanya.
      const consulta = new URL('api/partidos/resultados_por_grupo_jornada_data.php', sesion.base);
      consulta.searchParams.set('cod_temporada', temporada.cod_temporada);
      consulta.searchParams.set('cod_competicion', competicion.codigo);
      consulta.searchParams.set('cod_grupo', grupo.codigo);
      consulta.searchParams.set('cod_jornada', '1');
      const ruta = consulta.pathname.replace(/^\//, '') + consulta.search;
      const jornadaInicial = await consultarApiFfcv(sesion, ruta);
      if (!equipoEstaEnResultadosFfcv(jornadaInicial.partidos, cfg.equipoCodigo)) continue;
      coincidencias.push({ competicion, grupo });
    }
  }

  if (coincidencias.length !== 1) {
    throw new Error(
      coincidencias.length
        ? `La FFCV devuelve más de un grupo compatible para ${cfg.etiqueta}; no se elegirá uno arbitrariamente.`
        : `No se ha podido validar en los resultados oficiales el grupo de ${cfg.etiqueta} con el equipo Altamira.`
    );
  }

  const { competicion, grupo } = coincidencias[0];
  const datos = {
    temporada: String(temporada.cod_temporada),
    competicion: String(competicion.codigo),
    grupo: String(grupo.codigo),
    origen: 'API oficial FFCV: temporadas, competiciones, grupos y jornada de validación',
    temporadaTexto: temporada.nombre,
    competicionTexto: competicion.nombre,
    grupoTexto: grupo.nombre,
    equipoCodigo: cfg.equipoCodigo,
    equipoValidado: true,
    categoriasDisponibles: Array.isArray(categorias.grupos_categorias)
  };
  cacheConfiguracionesFfcv.set(clave, { consultado: Date.now(), datos });
  return datos;
}

async function leerResultadosJornadaFfcv(body) {
  const { jornada, categoria, todas } = body || {};
  if (!categoria) throw new Error('Falta indicar la categoría para descubrir su competición oficial.');
  const jornadasSolicitadas = todas ? null : [Number(jornada)];
  if (jornadasSolicitadas && jornadasSolicitadas.some(j => !Number.isInteger(j) || j < 1 || j > 40)) throw new Error('Número de jornada no válido.');

  const sesion = await crearSesionApiFfcv();
  const codigos = await resolverCodigosCompeticionFfcv(categoria, sesion);
  const resultados = [];
  // La FFCV no tiene el mismo número de jornadas en todas las competiciones.
  // Consultamos secuencialmente hasta detectar tres jornadas vacías consecutivas,
  // con un límite de seguridad amplio para no truncar calendarios más largos.
  const jornadas = jornadasSolicitadas || Array.from({ length: 40 }, (_, i) => i + 1);
  let ultimaJornadaConPartidos = 0;
  let jornadasVaciasSeguidas = 0;
  for (const j of jornadas) {
    try {
      const consulta = new URL('api/partidos/resultados_por_grupo_jornada_data.php', sesion.base);
      consulta.searchParams.set('cod_temporada', codigos.temporada);
      consulta.searchParams.set('cod_competicion', codigos.competicion);
      consulta.searchParams.set('cod_grupo', codigos.grupo);
      consulta.searchParams.set('cod_jornada', String(j));
      const respuesta = await consultarApiFfcv(sesion, consulta.pathname.replace(/^\\//, '') + consulta.search);
      const partidos = (respuesta.partidos || []).map(partido => {
        const resultado = String(partido.resultado || '').trim();
        const codActa = String(partido.codacta || '').trim();
        const estadoRaw = String(partido.estado || partido.estado_partido || '').trim();
        const esCeroCero = /^0\\s*[-:]\\s*0$/.test(resultado);
        const esMarcadorConfirmado = /^\\d{1,2}\\s*[-:]\\s*\\d{1,2}$/.test(resultado) &&
          (!esCeroCero || Boolean(codActa) || /jugad|finaliz|disputad/i.test(estadoRaw));
        const local = String(partido.local || '');
        const visitante = String(partido.visitante || '');
        const esDescanso = /^(descansa|descanso)$/i.test(local) || /^(descansa|descanso)$/i.test(visitante);
        return {
          jornada: j, categoria, local, visitante,
          codEquipoLocal: String(partido.cod_equipo_local || ''),
          codEquipoVisitante: String(partido.cod_equipo_visitante || ''),
          fecha: String(partido.fecha || ''), hora: String(partido.hora || ''),
          resultado: esDescanso ? 'Descansa' : esMarcadorConfirmado ? resultado.replace(/:/, ' - ') : '',
          estado: esDescanso ? 'descanso' : esMarcadorConfirmado ? 'jugado' : 'pendiente',
          campo: String(partido.campo || ''), codActa,
          ...(codActa ? { urlPartido: `https://ffcv.es/competiciones/partidos/partido.php?cod_partido=${encodeURIComponent(codActa)}` } : {}),
          fuente: 'FFCV'
        };
      });
      resultados.push({ jornada: j, partidos, url: consulta.toString() });
      if (partidos.length) {
        ultimaJornadaConPartidos = j;
        jornadasVaciasSeguidas = 0;
      } else if (todas) {
        jornadasVaciasSeguidas += 1;
      }
      if (todas && ultimaJornadaConPartidos > 0 && jornadasVaciasSeguidas >= 3) break;
    } catch (error) {
      resultados.push({ jornada: j, partidos: [], error: error?.message || 'No se pudo consultar esta jornada.' });
    }
  }
  const totalJornadas = todas
    ? (ultimaJornadaConPartidos || resultados.filter(x => !x.error).length)
    : resultados.length;
  const jornadasFinales = todas && ultimaJornadaConPartidos
    ? resultados.filter(x => x.jornada <= ultimaJornadaConPartidos)
    : resultados;
  // Enriquecemos con el acta oficial los encuentros del Altamira que tengan codActa.
  // Se conservan intactos los partidos de los demás equipos y las jornadas sin acta.
  const codigoAltamira = String(codigos.equipoCodigo || '');
  const actasAltamira = [];
  for (const jornadaItem of jornadasFinales) {
    for (const partido of jornadaItem.partidos || []) {
      const localEsAltamira = String(partido.codEquipoLocal || '') === codigoAltamira || /rafael\s+altamira/i.test(partido.local || '');
      const visitanteEsAltamira = String(partido.codEquipoVisitante || '') === codigoAltamira || /rafael\s+altamira/i.test(partido.visitante || '');
      if (localEsAltamira === visitanteEsAltamira || !partido.codActa || !partido.urlPartido) continue;
      const claveActa = String(partido.codActa);
      actasAltamira.push({
        ...partido,
        rival: localEsAltamira ? partido.visitante : partido.local,
        condicion: localEsAltamira ? 'local' : 'visitante'
      });
    }
  }
  let debugActas = { enlacesEncontrados: actasAltamira.length, consultadas: 0, actualizados: 0, actasConPlantilla: 0, errores: [] };
  if (actasAltamira.length) {
    const lecturaActas = await consultarActasDirectasFfcv(actasAltamira, categoria);
    debugActas = lecturaActas.debug;
    const actasPorCodigo = new Map((lecturaActas.partidos || []).map(p => [String(p.codActa || ''), p]));
    for (const jornadaItem of jornadasFinales) {
      jornadaItem.partidos = (jornadaItem.partidos || []).map(p => {
        const enriquecido = actasPorCodigo.get(String(p.codActa || ''));
        if (!enriquecido) return p;
        return {
          ...p,
          ...(enriquecido.resultado ? { resultado: enriquecido.resultado } : {}),
          ...(enriquecido.actaLocal ? { actaLocal: enriquecido.actaLocal } : {}),
          ...(enriquecido.actaVisitante ? { actaVisitante: enriquecido.actaVisitante } : {}),
          ...(enriquecido.goleadores ? { goleadores: enriquecido.goleadores } : {}),
          ...(enriquecido.fuenteActa ? { fuenteActa: enriquecido.fuenteActa } : {})
        };
      });
    }
  }
  return {
    url: jornadasFinales.find(x => x.url)?.url || '',
    htmlLength: 0, filasHtml: 0,
    filasValidas: jornadasFinales.reduce((n, x) => n + x.partidos.length, 0),
    bloquesScript: 0, bloquesJson: jornadasFinales.length,
    codigos, jornadas: jornadasFinales, totalJornadas, debugActas
  };
}

const FUENTES_FUTBUTE0_POR_CATEGORIA = {
  'promocion valenta': 'https://futbuteo.com/valencia/resultados/liga-provincial-promocion-valenta-futbol-sala/grup-2-valencia/',
  'juvenil': 'https://futbuteo.com/valencia/resultados/2a-regional-juvenil-futbol-sala/grup-3-valencia/'
};

function textoContieneEquipoFutbuteo(texto, equipo) {
  const base = normalizarClave(texto).replace(/[^a-z0-9 ]/g, ' ');
  const objetivo = normalizarClave(equipo).replace(/[^a-z0-9 ]/g, ' ');
  const ignorar = new Set(['c', 'cd', 'cf', 'cfs', 'fs', 'futsal', 'futbol', 'sala', 'de', 'del', 'la', 'el', 'a', 'b']);
  const tokens = objetivo.split(/\s+/).filter(t => t.length > 2 && !ignorar.has(t));
  if (!tokens.length) return false;
  const encontrados = tokens.filter(t => base.includes(t)).length;
  return encontrados >= Math.min(2, tokens.length);
}

function extraerMarcadorEntreEquiposFutbuteo(html, rival, condicion) {
  const texto = decodificarTextoFfcv(String(html || '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' '));
  // Una ficha pendiente puede mostrar el marcador de la ida más abajo.
  // Si el estado principal sigue pendiente, nunca reutilizamos ese resultado anterior.
  if (/pendiente de confirmar|sin resultado|resultado pendiente/i.test(texto)) {
    return { resultado: '', motivo: 'La ficha todavía no confirma el marcador.' };
  }

  const normal = normalizarClave(texto);
  const buscarPosiciones = (cadena, termino) => {
    const posiciones = [];
    let desde = 0;
    while (termino && (desde = cadena.indexOf(termino, desde)) !== -1) {
      posiciones.push(desde);
      desde += termino.length;
    }
    return posiciones;
  };
  const posicionesAltamira = buscarPosiciones(normal, 'rafael altamira');
  const posicionesRival = buscarPosiciones(normal, normalizarClave(rival));
  if (!posicionesAltamira.length || !posicionesRival.length) {
    return { resultado: '', motivo: 'No se localizaron ambos equipos en la ficha.' };
  }

  const altamiraEsLocal = String(condicion || '').toLowerCase() === 'local';
  const parejas = [];
  for (const posAltamira of posicionesAltamira) {
    for (const posRival of posicionesRival) {
      const inicio = altamiraEsLocal ? posAltamira : posRival;
      const fin = altamiraEsLocal ? posRival : posAltamira;
      if (fin > inicio) parejas.push({ inicio, fin });
    }
  }
  parejas.sort((a, b) => a.inicio - b.inicio || (a.fin - a.inicio) - (b.fin - b.inicio));
  for (const pareja of parejas) {
    const tramo = texto.slice(pareja.inicio, pareja.fin);
    if (/pendiente|por confirmar|sin resultado|no disputado|aplazado|suspendido/i.test(tramo)) continue;
    const marcador = /\b(\d{1,2})\s*[-:]\s*(\d{1,2})\b/.exec(tramo);
    if (marcador) {
      return { resultado: `${Number(marcador[1])} - ${Number(marcador[2])}`, motivo: '' };
    }
  }
  return { resultado: '', motivo: 'La ficha no publica un marcador confirmado entre los dos equipos.' };
}

function extraerArrayJsonActaFfcv(fuente, clave) {
  const texto = String(fuente || '');
  const escapar = valor => String(valor).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patron = new RegExp("(?:[\"']" + escapar(clave) + "[\"']|\\b" + escapar(clave) + "\\b)\\s*:", "gi");
  const leerEquilibrado = (desde, apertura, cierre) => {
    let profundidad = 0;
    let dentroCadena = false;
    let escapado = false;
    for (let i = desde; i < texto.length; i++) {
      const ch = texto[i];
      if (dentroCadena) {
        if (escapado) escapado = false;
        else if (ch === '\\') escapado = true;
        else if (ch === '"') dentroCadena = false;
        continue;
      }
      if (ch === '"') dentroCadena = true;
      else if (ch === apertura) profundidad++;
      else if (ch === cierre && --profundidad === 0) return texto.slice(desde, i + 1);
    }
    return '';
  };
  const limpiarJson = valor => String(valor)
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&').trim();
  let coincidencia;
  while ((coincidencia = patron.exec(texto))) {
    let cursor = patron.lastIndex;
    while (/\s/.test(texto[cursor] || '')) cursor++;
    // La propiedad puede estar separada de su valor por comentarios o
    // envoltorios generados por el portal; no descartamos por una distancia fija.
    const siguiente = texto.slice(cursor, cursor + 80);
    const indiceArray = siguiente.indexOf('[');
    if (indiceArray >= 0 && !/[;}]/.test(siguiente.slice(0, indiceArray))) {
      const inicio = cursor + indiceArray;
      const bloque = leerEquilibrado(inicio, '[', ']');
      if (bloque) {
        try {
          const lista = JSON.parse(limpiarJson(bloque));
          if (Array.isArray(lista) && lista.length) return lista;
        } catch { /* probar la siguiente aparición de la propiedad */ }
      }
    }
    // Algunas respuestas incrustan el JSON del array como una cadena.
    if (texto[cursor] === '"') {
      let fin = cursor + 1;
      let escapado = false;
      for (; fin < texto.length; fin++) {
        const ch = texto[fin];
        if (escapado) escapado = false;
        else if (ch === '\\') escapado = true;
        else if (ch === '"') break;
      }
      if (fin < texto.length) {
        try {
          const decodificado = JSON.parse(texto.slice(cursor, fin + 1));
          if (typeof decodificado === 'string' && decodificado.trim().startsWith('[')) {
            const lista = JSON.parse(limpiarJson(decodificado));
            if (Array.isArray(lista) && lista.length) return lista;
          }
        } catch { /* probar siguiente aparición */ }
      }
    }
  }
  return [];
}

function leerCampoJsonActaFfcv(fuente, clave) {
  const patron = new RegExp('"'+clave+'"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"', 'i');
  const coincidencia = patron.exec(String(fuente || ''));
  if (!coincidencia) return '';
  try { return JSON.parse('"'+coincidencia[1]+'"'); } catch { return coincidencia[1]; }
}

function normalizarFlagActaFfcv(valor) {
  if (valor === true || valor === 1) return true;
  const texto = normalizarClave(String(valor ?? '').trim());
  return /^(1|true|s|si|yes|y|t|titular|tit)$/i.test(texto);
}

function convertirJugadoresActaFfcv(lista) {
  if (!Array.isArray(lista)) return { titulares: [], suplentes: [] };
  const titulares = [];
  const suplentes = [];
  const normalizarCampo = valor => normalizarClave(String(valor || '')).replace(/[^a-z0-9]/g, '');
  const buscarCampo = (objeto, claves) => {
    const buscadas = new Set(claves.map(normalizarCampo));
    const pendientes = [objeto];
    const vistos = new Set();
    while (pendientes.length) {
      const actual = pendientes.shift();
      if (!actual || typeof actual !== 'object' || vistos.has(actual)) continue;
      vistos.add(actual);
      for (const [clave, valor] of Object.entries(actual)) {
        if (buscadas.has(normalizarCampo(clave)) && valor !== null && valor !== undefined && String(valor).trim() !== '') return valor;
      }
      for (const valor of Object.values(actual)) {
        if (valor && typeof valor === 'object' && !Array.isArray(valor)) pendientes.push(valor);
      }
    }
    return '';
  };
  for (const jugador of lista) {
    if (!jugador || typeof jugador !== 'object') continue;
    const nombreDirecto = buscarCampo(jugador, [
      'nombre_jugador', 'nombre_real', 'nombre_visible', 'Nombre_Jugador',
      'nombre_completo', 'nombre', 'jugador_nombre', 'nombre_y_apellidos'
    ]);
    const nombre = String(nombreDirecto || '').trim();
    if (!nombre) continue;
    const dorsal = String(buscarCampo(jugador, [
      'dorsal', 'numero', 'numero_camiseta', 'numero_dorsal', 'num_dorsal',
      'dorsal_jugador', 'numero_jugador'
    ]) ?? '').trim();
    const posicion = String(buscarCampo(jugador, [
      'posicion', 'posicion_jugador_abreviatura', 'demarcacion', 'puesto'
    ]) || '').trim();
    const capitan = normalizarFlagActaFfcv(buscarCampo(jugador, ['capitan', 'es_capitan']));
    const portero = normalizarFlagActaFfcv(buscarCampo(jugador, ['portero', 'es_portero']));
    const persona = {
      nombre,
      dorsal,
      posicion,
      foto: '',
      ...(capitan ? { badge: 'C', badgeColor: '#f97316' } : {}),
      ...(portero ? { badge: 'PT', badgeColor: '#06b6d4' } : {})
    };
    const valorTipo = buscarCampo(jugador, [
      'tipo_alineacion', 'tipo_jugador', 'estado_jugador', 'condicion_jugador',
      'situacion', 'rol', 'tipo', 'estado'
    ]);
    const titularRaw = buscarCampo(jugador, [
      'titular', 'es_titular', 'is_starter', 'titularidad', 'titular_inicial'
    ]);
    const suplenteRaw = buscarCampo(jugador, [
      'suplente', 'es_suplente', 'is_substitute', 'reserva', 'es_reserva'
    ]);
    const tipo = normalizarClave(String(valorTipo || ''));
    const esTitular = normalizarFlagActaFfcv(titularRaw) || /^(titular|tit|inicial|once inicial)$/.test(tipo);
    const suplenteTexto = normalizarClave(String(suplenteRaw || ''));
    const esSuplente = normalizarFlagActaFfcv(suplenteRaw) || /^(suplente|supl|reserva|banquillo)$/.test(suplenteTexto) || /^(suplente|supl|reserva|banquillo)$/.test(tipo);
    if (esTitular) titulares.push(persona);
    else if (esSuplente) suplentes.push(persona);
  }
  return { titulares, suplentes };
}

function normalizarNombreEquipoActaFfcv(valor) {
  return normalizarClave(valor)
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function coincideNombreEquipoActaFfcv(texto, equipo) {
  const base = normalizarNombreEquipoActaFfcv(texto);
  const objetivo = normalizarNombreEquipoActaFfcv(equipo);
  const ignorar = new Set(['c', 'cd', 'cf', 'cfs', 'fs', 'futsal', 'futbol', 'sala', 'de', 'del', 'la', 'el', 'a']);
  const tokens = objetivo.split(/\s+/).filter(t => t.length > 2 && !ignorar.has(t));
  return tokens.length > 0 && tokens.filter(token => base.includes(token)).length >= Math.min(2, tokens.length);
}

function extraerGoleadoresActaFfcv(fuente, marcador) {
  let datos;
  try { datos = JSON.parse(String(fuente || '')); } catch { return null; }
  const normalizarCampo = valor => normalizarClave(String(valor || '')).replace(/[^a-z0-9]/g, '');
  const buscarValor = (obj, claves) => {
    const buscadas = new Set(claves.map(normalizarCampo));
    const pendientes = [obj];
    const vistos = new Set();
    while (pendientes.length) {
      const actual = pendientes.shift();
      if (!actual || typeof actual !== 'object' || vistos.has(actual)) continue;
      vistos.add(actual);
      for (const [clave, valor] of Object.entries(actual)) {
        if (buscadas.has(normalizarCampo(clave)) && valor !== null && valor !== undefined && String(valor).trim()) {
          if (typeof valor === 'string' || typeof valor === 'number') return valor;
          if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
            const nombre = valor.nombre_visible || valor.nombre_real || valor.nombre_completo || valor.nombre || valor.nombre_jugador || valor.jugador;
            if (nombre) return nombre;
          }
        }
      }
      for (const valor of Object.values(actual)) {
        if (valor && typeof valor === 'object') pendientes.push(valor);
      }
    }
    return '';
  };
  const listas = { local: [], visitante: [] };
  const candidatos = { local: [], visitante: [] };
  const recorrer = (obj, ladoHeradado = '', ruta = '', profundidad = 0) => {
    if (!obj || typeof obj !== 'object' || profundidad > 12) return;
    if (Array.isArray(obj)) {
      if (ladoHeradado && /gol|anot|incidenc|evento/i.test(ruta)) candidatos[ladoHeradado].push(obj);
      for (const item of obj) recorrer(item, ladoHeradado, ruta, profundidad + 1);
      return;
    }
    for (const [clave, valor] of Object.entries(obj)) {
      const k = normalizarCampo(clave);
      let lado = ladoHeradado;
      if (/(local|equipo1|team1)/.test(k)) lado = 'local';
      else if (/(visitante|visita|equipo2|team2)/.test(k)) lado = 'visitante';
      if (Array.isArray(valor) && /gol|anot|incidenc|evento/i.test(k)) {
        const ladoLista = lado || (/(local|equipo1|team1)/.test(k) ? 'local' : /(visitante|visita|equipo2|team2)/.test(k) ? 'visitante' : '');
        if (ladoLista) candidatos[ladoLista].push(valor);
      }
      if (valor && typeof valor === 'object') recorrer(valor, lado, clave, profundidad + 1);
    }
  };
  recorrer(datos);
  const convertir = (lista) => {
    const salida = [];
    for (const item of lista) {
      if (!item || typeof item !== 'object') continue;
      const nombre = String(buscarValor(item, [
        'nombre_jugador','nombre_goleador','nombre_anotador','jugador_nombre',
        'nombre_completo','nombre_visible','nombre_real','nombre','jugador','anotador'
      ]) || '').trim();
      const minutoRaw = buscarValor(item, [
        'minuto_gol','minuto_anotacion','minuto','min','tiempo_gol','tiempo','minuto_juego'
      ]);
      if (!nombre) continue;
      const minutoTexto = String(minutoRaw ?? '').trim();
      const minuto = minutoTexto
        ? (/['′’]/.test(minutoTexto) ? minutoTexto : `${minutoTexto.replace(/\s*(?:min|mins|minutos)\.?$/i, '')}'`)
        : '';
      if (!salida.some(x => normalizarClave(x.nombre) === normalizarClave(nombre) && x.minutos === minuto)) {
        salida.push({ nombre, minutos: minuto });
      }
    }
    return salida;
  };
  for (const lado of ['local','visitante']) {
    const unicos = [];
    for (const lista of candidatos[lado]) {
      for (const item of convertir(lista)) {
        if (!unicos.some(x => normalizarClave(x.nombre) === normalizarClave(item.nombre) && x.minutos === item.minutos)) unicos.push(item);
      }
    }
    listas[lado] = unicos;
  }
  if (!listas.local.length && !listas.visitante.length) return null;
  const partesMarcador = /^(\\d{1,2})\\s*[-:]\\s*(\\d{1,2})$/.exec(String(marcador?.resultado || '').trim());
  const marcadorLocal = Number(marcador?.local ?? partesMarcador?.[1]);
  const marcadorVisitante = Number(marcador?.visitante ?? partesMarcador?.[2]);
  // No descartamos una lista parcial cuando la FFCV omite algún minuto o evento.
  // El marcador oficial se conserva por separado; una lista vacía sigue siendo null.
  return listas;
}

function extraerActaCompletaFfcv(html, rival, condicion) {
  const fuente = String(html || '').replace(/<!--[\s\S]*?-->/g, ' ');
  const equipoLocal = leerCampoJsonActaFfcv(fuente, 'equipo_local');
  const equipoVisitante = leerCampoJsonActaFfcv(fuente, 'equipo_visitante');
  const localNorm = normalizarNombreEquipoActaFfcv(equipoLocal);
  const visitanteNorm = normalizarNombreEquipoActaFfcv(equipoVisitante);
  const textoFicha = normalizarNombreEquipoActaFfcv(decodificarTextoFfcv(fuente));
  const textoEquipos = localNorm + ' ' + visitanteNorm;
  const localEsAltamira = localNorm.includes('rafael altamira');
  const visitanteEsAltamira = visitanteNorm.includes('rafael altamira');
  const altamiraEnFicha = localEsAltamira || visitanteEsAltamira || textoFicha.includes('rafael altamira');
  const rivalEnCampos = coincideNombreEquipoActaFfcv(textoEquipos, rival);
  const rivalEnFicha = coincideNombreEquipoActaFfcv(textoFicha, rival);
  if (!altamiraEnFicha || (!rivalEnCampos && !rivalEnFicha) || (localEsAltamira && visitanteEsAltamira)) {
    return {
      resultado: '', actaLocal: null, actaVisitante: null,
      motivo: 'La ficha no corresponde inequívocamente al Altamira y su rival.',
      equiposDetectados: { local: equipoLocal, visitante: equipoVisitante, rivalEsperado: rival }
    };
  }

  // Algunas actas FFCV no exponen los nombres de ambos equipos como cadenas
  // JSON legibles. Si ambos clubes aparecen en el contenido oficial, usamos
  // la condición del calendario para asignar el lado cuando el JSON no lo indica.
  // Si el acta sí identifica explícitamente el lado del Altamira, prevalece.
  const altamiraLocalEnCalendario = String(condicion || '').toLowerCase() === 'local';
  const ladoAltamiraConocido = localEsAltamira !== visitanteEsAltamira;
  const altamiraLocal = ladoAltamiraConocido ? localEsAltamira : altamiraLocalEnCalendario;
  if (ladoAltamiraConocido && altamiraLocal !== altamiraLocalEnCalendario) {
    return { resultado: '', actaLocal: null, actaVisitante: null, motivo: 'La condición local/visitante no coincide con el acta.' };
  }
  const jugadoresLocal = extraerArrayJsonActaFfcv(fuente, 'jugadores_equipo_local');
  const jugadoresVisitante = extraerArrayJsonActaFfcv(fuente, 'jugadores_equipo_visitante');
  const plantillaLocal = convertirJugadoresActaFfcv(jugadoresLocal);
  const plantillaVisitante = convertirJugadoresActaFfcv(jugadoresVisitante);
  const extraerTecnicos = lado => {
    const tecnicos = [];
    const agregar = (nombre, rol) => {
      const limpio = String(nombre || '').trim();
      if (!limpio) return;
      if (!tecnicos.some(x => normalizarClave(x.nombre) === normalizarClave(limpio) && x.rol === rol)) {
        tecnicos.push({ nombre: limpio, rol, foto: '' });
      }
    };
    agregar(leerCampoJsonActaFfcv(fuente, `entrenador_${lado}`), 'Entrenador');
    agregar(leerCampoJsonActaFfcv(fuente, `entrenador2_${lado}`), 'Segundo entrenador');
    agregar(leerCampoJsonActaFfcv(fuente, `delegado_${lado}`), 'Delegado');
    const otros = extraerArrayJsonActaFfcv(fuente, `otros_tecnicos_${lado}`);
    for (const item of otros) {
      if (!item || typeof item !== 'object') continue;
      const nombre = item.nombre_visible || item.nombre_real || item.nombre || item.nombre_tecnico || item.nombre_persona || '';
      const rol = item.tipo_tecnico || item.tipo || item.rol || item.cargo || 'Cuerpo técnico';
      agregar(nombre, String(rol || 'Cuerpo técnico').trim());
    }
    return tecnicos;
  };
  const crearActa = (plantilla, esquema, cuerpoTecnico) => {
    if (!plantilla.titulares.length && !plantilla.suplentes.length && !cuerpoTecnico.length) return null;
    return {
      sistema: esquema || '1-1-2-1',
      titulares: plantilla.titulares,
      suplentes: plantilla.suplentes,
      cuerpoTecnico
    };
  };
  const esquemaLocal = leerCampoJsonActaFfcv(fuente, 'esquema_local');
  const esquemaVisitante = leerCampoJsonActaFfcv(fuente, 'esquema_visitante');
  const actaLocal = crearActa(plantillaLocal, esquemaLocal, extraerTecnicos('local'));
  const actaVisitante = crearActa(plantillaVisitante, esquemaVisitante, extraerTecnicos('visitante'));
  const marcador = extraerMarcadorActaFfcv(fuente, rival, condicion);
  const goleadores = extraerGoleadoresActaFfcv(fuente, marcador);
  return {
    resultado: marcador.resultado || '',
    goleadores,
    actaLocal,
    actaVisitante,
    recuento: {
      local: plantillaLocal.titulares.length + plantillaLocal.suplentes.length,
      visitante: plantillaVisitante.titulares.length + plantillaVisitante.suplentes.length
    },
    motivo: (!actaLocal && !actaVisitante) ? 'El acta no contiene listas de jugadores interpretables.' : ''
  };
}

function extraerMarcadorActaFfcv(html, rival, condicion) {
  // Primero leemos el JSON estructurado que devuelve la API AJAX oficial.
  // El HTML puede incluir escudos codificados en base64 entre los campos,
  // por lo que buscar goles con una expresión de distancia limitada falla.
  const fuente = String(html || '').replace(/<!--[\s\S]*?-->/g, ' ');
  try {
    const dato = JSON.parse(fuente);
    const local = String(dato.equipo_local || dato.nombre_equipo_local || '').trim();
    const visitante = String(dato.equipo_visitante || dato.nombre_equipo_visitante || '').trim();
    const gl = String(dato.goles_local ?? dato.Goles_local ?? '').trim();
    const gv = String(dato.goles_visitante ?? dato.Goles_visitante ?? '').trim();
    const altamiraLocal = normalizarNombreEquipoActaFfcv(local).includes('rafael altamira');
    const altamiraVisitante = normalizarNombreEquipoActaFfcv(visitante).includes('rafael altamira');
    const condicionLocal = String(condicion || '').toLowerCase() === 'local';
    const rivalCorrecto = coincideNombreEquipoActaFfcv(local + ' ' + visitante, rival);
    if (rivalCorrecto && altamiraLocal !== altamiraVisitante &&
        altamiraLocal === condicionLocal && /^\d{1,2}$/.test(gl) && /^\d{1,2}$/.test(gv)) {
      return { resultado: `${Number(gl)} - ${Number(gv)}`, motivo: '' };
    }
  } catch { /* Si no es JSON directo, continuamos con el lector HTML */ }
  const partidoJson = /"equipo_local"\s*:\s*"([^"]+)"[\s\S]{0,900}?"goles_local"\s*:\s*"?([0-9]{1,2})"?[\s\S]{0,900}?"equipo_visitante"\s*:\s*"([^"]+)"[\s\S]{0,900}?"goles_visitante"\s*:\s*"?([0-9]{1,2})"?/gi;
  const rivalClave = normalizarClave(rival);
  const tokensRival = rivalClave.split(/\s+/).filter(t => t.length > 2 && !['c','cd','cfs','fs','futsal','futbol','sala','de','del','la','el','a'].includes(t));
  let datoJson;
  while ((datoJson = partidoJson.exec(fuente))) {
    const localJson = normalizarClave(datoJson[1]);
    const visitanteJson = normalizarClave(datoJson[3]);
    const coincideRival = tokensRival.length > 0 && tokensRival.filter(t => (localJson + ' ' + visitanteJson).includes(t)).length >= Math.min(2, tokensRival.length);
    if (!localJson.includes('rafael altamira') && !visitanteJson.includes('rafael altamira')) continue;
    if (!coincideRival) continue;
    const localEsAltamira = localJson.includes('rafael altamira');
    const altamiraLocal = String(condicion || '').toLowerCase() === 'local';
    if (localEsAltamira !== altamiraLocal) continue;
    return { resultado: `${Number(datoJson[2])} - ${Number(datoJson[4])}`, motivo: '' };
  }
  const texto = decodificarTextoFfcv(fuente);
  const normal = normalizarClave(texto);
  const altamira = 'rafael altamira';
  const rivalNorm = normalizarClave(rival).replace(/^(c f s|cfs|c f|cf|cd)\s+/, '').trim();
  const tokensRivalTexto = rivalNorm.split(/\s+/).filter(t => t.length > 2 && !['de','del','la','el','a'].includes(t));
  const localizar = (termino) => normal.indexOf(termino);
  const posAltamira = localizar(altamira);
  let posRival = localizar(rivalNorm);
  if (posRival < 0 && tokensRival.length >= 2) {
    const aproximado = tokensRival.slice(-3).join(' ');
    posRival = localizar(aproximado);
  }
  if (posAltamira < 0 || posRival < 0 || posAltamira === posRival) {
    return { resultado: '', motivo: 'La ficha no identifica claramente a ambos equipos.' };
  }
  const altamiraLocal = String(condicion || '').toLowerCase() === 'local';
  const inicio = altamiraLocal ? posAltamira : posRival;
  const fin = altamiraLocal ? posRival : posAltamira;
  if (fin <= inicio) return { resultado: '', motivo: 'El orden de los equipos no coincide con el calendario.' };
  const tramo = texto.slice(inicio, Math.min(texto.length, fin + 120));
  const marcador = /\b(\d{1,2})\s*[-:]\s*(\d{1,2})\b/.exec(tramo);
  if (!marcador) return { resultado: '', motivo: 'No aparece un marcador asociado a este enfrentamiento.' };
  return { resultado: `${Number(marcador[1])} - ${Number(marcador[2])}`, motivo: '' };
}

async function fetchActaHtmlFfcv(urlOriginal, rivalEsperado = '') {
  const original = String(urlOriginal || '').trim();
  const match = /[?&]cod_partido=(\d+)/i.exec(original);
  if (!match) throw new Error('El enlace no contiene un identificador oficial cod_partido.');
  const codPartido = match[1];
  const urls = [
    `https://competiciones.ffcv.es/partidos/partido.php?cod_partido=${codPartido}`,
    `https://ffcv.es/competiciones/partidos/partido.php?cod_partido=${codPartido}`,
    `https://www.ffcv.es/competiciones/partidos/partido.php?cod_partido=${codPartido}`
  ];
  const errores = [];
  const candidatas = [];
  for (const url of urls) {
    try {
      const resp = await fetch(url, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8',
          'Referer': 'https://competiciones.ffcv.es/'
        }
      });
      if (!resp.ok) throw new Error(`FFCV respondió ${resp.status}`);
      const html = await resp.text();
      const metaToken = (html.match(/<meta\b[^>]*>/gi) || []).find(tag => /\bname\s*=\s*["']ffcv-pt["']/i.test(tag));
      const token = metaToken ? (/\bcontent\s*=\s*["']([^"']+)["']/i.exec(metaToken)?.[1] || '') : '';
      // La ficha HTML solo carga el esqueleto. Los datos oficiales (marcador,
      // alineaciones y técnicos) se sirven desde ficha_partido_ajax.php.
      // Se reutilizan token y cookie de la misma sesión creada al abrir el acta.
      let datosActa = null;
      if (token) {
        try {
          const cookies = typeof resp.headers.getSetCookie === 'function'
            ? resp.headers.getSetCookie()
            : [resp.headers.get('set-cookie') || ''];
          const cookieHeader = cookies.map(c => String(c).split(';')[0]).filter(Boolean).join('; ');
          const apiUrl = `https://competiciones.ffcv.es/api/partidos/ficha_partido_ajax.php?cod_partido=${codPartido}`;
          const apiResp = await fetch(apiUrl, {
            redirect: 'follow',
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
              'Accept': 'application/json, text/plain, */*',
              'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8',
              'X-FFCV-Page-Token': token,
              'X-Requested-With': 'XMLHttpRequest',
              'Sec-Fetch-Site': 'same-origin',
              'Sec-Fetch-Mode': 'cors',
              'Sec-Fetch-Dest': 'empty',
              'Referer': url,
              ...(cookieHeader ? { Cookie: cookieHeader } : {})
            }
          });
          if (apiResp.ok) {
            const payload = await apiResp.json();
            if (payload && typeof payload === 'object' &&
                /jugadores_equipo_(?:local|visitante)|goleadores|goles_(?:local|visitante)|equipo_(?:local|visitante)|entrenador_(?:local|visitante)/i.test(JSON.stringify(payload))) {
              datosActa = payload;
            }
          }
        } catch { /* se conserva el HTML como fallback diagnóstico */ }
      }
      const fuenteActa = datosActa ? JSON.stringify(datosActa) : html;
      const texto = normalizarNombreEquipoActaFfcv(decodificarTextoFfcv(fuenteActa));
      const tieneAltamira = texto.includes('rafael altamira');
      const tieneRival = coincideNombreEquipoActaFfcv(texto, rivalEsperado);
      const tieneJugadoras = /jugadores_equipo_(?:local|visitante)|nombre_jugador|numero_camiseta|es_titular|is_starter/i.test(fuenteActa);
      const tieneMarcador = /goles_local|goles_visitante/i.test(fuenteActa);
      const tieneEquiposJson = /equipo_local|equipo_visitante/i.test(fuenteActa);
      const tieneTecnicos = /entrenador_(?:2_)?(?:local|visitante)|delegado_(?:local|visitante)|otros_tecnicos_(?:local|visitante)/i.test(fuenteActa);
      const pareceActa = Boolean(datosActa) || /jugadores_equipo_(?:local|visitante)|alineaciones|acta arbitral|equipo_local|goles_local/i.test(html);
      const esLogin = /<input\b[^>]*type\s*=\s*["']password["']/i.test(html) ||
        /<title[^>]*>[^<]*(?:login|iniciar sesión|acceso|identificaci[oó]n)[^<]*<\/title>/i.test(html);
      if (esLogin && !pareceActa) throw new Error('FFCV ha devuelto el inicio de sesión al consultar el acta.');
      if (!pareceActa) throw new Error('La respuesta no contiene datos reconocibles del acta oficial.');
      const puntuacion = (tieneAltamira ? 8 : 0) + (tieneRival ? 6 : 0) +
        (tieneJugadoras ? 5 : 0) + (tieneMarcador ? 3 : 0) + (tieneEquiposJson ? 2 : 0);
      candidatas.push({
        // Conservar la fuente que realmente se ha validado: si la API AJAX
        // devolvió el JSON oficial, no debemos descartarlo y devolver solo
        // el HTML-esqueleto de la ficha (que no contiene los equipos/jugadoras).
        html, fuenteActa, url, puntuacion,
        diagnostico: {
          urlFinal: resp.url || url,
          longitud: html.length,
          contieneAltamira: tieneAltamira,
          contieneRival: tieneRival,
          contieneDatosJugadoras: tieneJugadoras,
          contieneMarcadorJson: tieneMarcador,
          contieneEquiposJson: tieneEquiposJson,
          contieneTecnicos: tieneTecnicos,
          titulo: (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || '').replace(/<[^>]+>/g, ' ').trim(),
          fragmento: (() => {
            const clave = /alineaciones|jugadores_equipo|rafael\s+altamira/i.exec(html);
            return clave ? html.slice(Math.max(0, clave.index - 180), Math.min(html.length, clave.index + 420)).replace(/\s+/g, ' ') : html.slice(0, 500).replace(/\s+/g, ' ');
          })()
        }
      });
    } catch (error) {
      errores.push(error?.message || 'Error consultando acta');
    }
  }
  if (!candidatas.length) throw new Error(errores.join(' | ') || 'No se pudo descargar el acta oficial FFCV.');
  candidatas.sort((a, b) => b.puntuacion - a.puntuacion);
  const mejor = candidatas[0];
  return { html: mejor.fuenteActa || mejor.html, url: mejor.url, diagnostico: mejor.diagnostico, variantes: candidatas.map(c => c.diagnostico) };
}
async function consultarActasDirectasFfcv(partidos, categoria) {
  if (!Array.isArray(partidos)) return { partidos, debug: { consultadas: 0, actualizados: 0, actasConPlantilla: 0, errores: [] } };
  const debug = {
    enlacesEncontrados: 0,
    consultadas: 0,
    actualizados: 0,
    actasConPlantilla: 0,
    jugadoresLocal: 0,
    jugadoresVisitante: 0,
    errores: [],
    sinEnlace: 0,
    detalles: []
  };
  const salida = [...partidos];

  // El acta oficial es la fuente de marcador y alineaciones para las cuatro categorías.
  // Se consulta por cod_partido exacto y se valida que el acta sea del Altamira y su rival.
  const indices = [];
  for (let i = 0; i < salida.length; i++) {
    const partido = salida[i];
    if (!partido || !partido.rival || /descansa/i.test(partido.rival)) continue;
    const url = String(partido.urlPartido || '').trim();
    if (!/^https:\/\/ffcv\.es\/competiciones\/partidos\/partido\.php\?cod_partido=\d+/i.test(url)) {
      debug.sinEnlace += 1;
      continue;
    }
    indices.push(i);
  }
  debug.enlacesEncontrados = indices.length;

  const concurrencia = 4;
  for (let inicio = 0; inicio < indices.length; inicio += concurrencia) {
    const lote = indices.slice(inicio, inicio + concurrencia);
    await Promise.all(lote.map(async (indice) => {
      const partido = salida[indice];
      try {
        const descarga = await fetchActaHtmlFfcv(partido.urlPartido, partido.rival);
        debug.consultadas += 1;
        const lectura = extraerActaCompletaFfcv(descarga.html, partido.rival, partido.condicion);
        const tienePlantilla = Boolean(lectura.actaLocal || lectura.actaVisitante);
        debug.jugadoresLocal += lectura.recuento?.local || 0;
        debug.jugadoresVisitante += lectura.recuento?.visitante || 0;
        debug.detalles.push({
          jornada: partido.jornada,
          rival: partido.rival,
          resultado: lectura.resultado || '',
          jugadoresLocal: lectura.recuento?.local || 0,
          jugadoresVisitante: lectura.recuento?.visitante || 0,
          motivo: lectura.motivo || '',
          ...(lectura.equiposDetectados ? { equiposDetectados: lectura.equiposDetectados } : {}),
          diagnosticoDescarga: descarga.diagnostico,
          variantesDescarga: descarga.variantes
        });
        if (!lectura.resultado && !tienePlantilla) {
          debug.errores.push({
            jornada: partido.jornada,
            rival: partido.rival,
            motivo: lectura.motivo || 'El acta no contiene marcador ni alineaciones.'
          });
          return;
        }
        salida[indice] = {
          ...partido,
          ...(lectura.resultado ? { resultado: lectura.resultado, fuenteResultado: 'Acta oficial FFCV' } : {}),
          estado: 'jugados',
          ...(lectura.actaLocal ? { actaLocal: lectura.actaLocal } : {}),
          ...(lectura.actaVisitante ? { actaVisitante: lectura.actaVisitante } : {}),
          ...(lectura.goleadores ? { goleadores: lectura.goleadores } : {}),
          ...(tienePlantilla ? { fuenteActa: 'Acta oficial FFCV' } : {})
        };
        if (lectura.resultado) debug.actualizados += 1;
        if (tienePlantilla) debug.actasConPlantilla += 1;
      } catch (error) {
        const mensaje = error?.message || 'No se pudo consultar el acta FFCV';
        debug.errores.push({
          jornada: partido.jornada,
          rival: partido.rival,
          error: mensaje
        });
        debug.detalles.push({
          jornada: partido.jornada,
          rival: partido.rival,
          urlPartido: partido.urlPartido,
          error: mensaje
        });
      }
    }));
  }

  return { partidos: salida, debug };
}

async function consultarResultadosAlternativosFutbuteo(partidos, categoria) {
  const categoriaNorm = normalizarClave(categoria);
  const claveFuente = categoriaNorm.includes('valenta')
    ? 'promocion valenta'
    : categoriaNorm.includes('juvenil')
    ? 'juvenil'
    : '';
  const urlGrupoBase = FUENTES_FUTBUTE0_POR_CATEGORIA[claveFuente];
  const debug = { fuente: 'Futbuteo', categoria, consultada: false, actualizados: 0, pendientes: 0, errores: [] };
  if (!urlGrupoBase || !Array.isArray(partidos)) return { partidos, debug };

  const cacheFichas = new Map();
  const salida = await Promise.all(partidos.map(async (partido) => {
    if (!partido || partido.resultado || !partido.rival || /descansa/i.test(partido.rival)) return partido;
    const jornada = Number(partido.jornada || /_j(\d+)/i.exec(String(partido.id || ''))?.[1]);
    if (!Number.isInteger(jornada) || jornada < 1) return partido;

    try {
      const urlGrupo = `${urlGrupoBase}?j=${jornada}`;
      const respGrupo = await fetch(urlGrupo, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AltamiraMatchSync/1.0)',
          'Accept-Language': 'es-ES,es;q=0.9'
        }
      });
      if (!respGrupo.ok) throw new Error(`Grupo respondió ${respGrupo.status}`);
      const htmlGrupo = await respGrupo.text();
      debug.consultada = true;

      const enlaces = [];
      const re = /href\s*=\s*(["'])([^"']*\/valencia\/partido\/\d+[^"']*)\1/gi;
      let m;
      while ((m = re.exec(htmlGrupo)) !== null) {
        const url = new URL(m[2], 'https://futbuteo.com').toString();
        if (enlaces.some(x => x.url === url)) continue;
        const contexto = limpiarTextoHtml(htmlGrupo.slice(Math.max(0, m.index - 1800), Math.min(htmlGrupo.length, m.index + 2600)));
        if (!/rafael\s+altamira|altamira/i.test(contexto)) continue;
        if (!textoContieneEquipoFutbuteo(contexto, partido.rival)) continue;
        enlaces.push({ url, contexto });
      }

      if (!enlaces.length) {
        debug.pendientes += 1;
        debug.errores.push({ jornada, rival: partido.rival, motivo: 'No se encontró una ficha del enfrentamiento en el grupo.' });
        return partido;
      }

      for (const enlace of enlaces) {
        let htmlFicha = cacheFichas.get(enlace.url);
        if (!htmlFicha) {
          const respFicha = await fetch(enlace.url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; AltamiraMatchSync/1.0)',
              'Accept-Language': 'es-ES,es;q=0.9',
              'Referer': urlGrupoBase
            }
          });
          if (!respFicha.ok) continue;
          htmlFicha = await respFicha.text();
          cacheFichas.set(enlace.url, htmlFicha);
        }
        const lectura = extraerMarcadorEntreEquiposFutbuteo(htmlFicha, partido.rival, partido.condicion);
        if (!lectura.resultado) {
          debug.pendientes += 1;
          debug.errores.push({ jornada, rival: partido.rival, url: enlace.url, motivo: lectura.motivo });
          continue;
        }
        debug.actualizados += 1;
        return {
          ...partido,
          resultado: lectura.resultado,
          estado: 'jugados',
          urlPartido: enlace.url,
          urlOrigen: enlace.url,
          fuenteResultado: 'Futbuteo'
        };
      }
      return partido;
    } catch (error) {
      debug.pendientes += 1;
      debug.errores.push({ jornada, rival: partido.rival, error: error?.message || 'Error consultando Futbuteo' });
      return partido;
    }
  }));

  return { partidos: salida, debug };
}


export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  try {
    if (req.body?.modo === 'resultados-liga') {
      const resultado = await leerResultadosJornadaFfcv(req.body);
      return res.status(200).json({ ok: true, ...resultado });
    }
    const { url, categoria = 'Benjamín ♂' } = req.body || {};
    if (!url || typeof url !== 'string' || !url.startsWith('https://ffcv.es/')) {
      return res.status(400).json({ ok: false, error: 'URL de FFCV no válida' });
    }

    const codEquipoMatch = /[?&]cod_equipo=(\d+)/i.exec(url);
    const sufijoEquipo = codEquipoMatch ? `_${codEquipoMatch[1]}` : '';
    const aplicarDatosBaseBenjamin = codEquipoMatch?.[1] === '904778052';
    const aplicarDatosBaseAlevin = codEquipoMatch?.[1] === '28929097';

    const urlsCandidatas = construirUrlsCandidatasFfcv(url);
    let candidatos = [];
    let urlExitosa = url;
    let htmlEquipoExitoso = '';
    let urlEquipoExitoso = url;
    const intentos = [];

    for (const candidata of urlsCandidatas) {
      try {
        const html = await fetchHtmlFfcv(candidata);
        if (!htmlEquipoExitoso && html.length > 500) {
          htmlEquipoExitoso = html;
          urlEquipoExitoso = candidata;
        }
        const parsed = parsearHtmlEquipo(
          html,
          candidata,
          categoria,
          sufijoEquipo,
          aplicarDatosBaseBenjamin,
          aplicarDatosBaseAlevin,
          codEquipoMatch?.[1] === '26848'
        );
        intentos.push({
          url: candidata,
          htmlLength: html.length,
          textoLength: parsed.textoLength,
          detectados: parsed.candidatos.length,
          textoMuestra: parsed.textoMuestra
        });
        if (parsed.candidatos.length > 0 && candidatos.length === 0) {
          candidatos = parsed.candidatos;
          urlExitosa = candidata;
        }
      } catch (err) {
        intentos.push({
          url: candidata,
          error: err?.message || 'Error en fetch'
        });
      }
    }

    const resultadoClasificacion = htmlEquipoExitoso
      ? await obtenerClasificacionFfcv(htmlEquipoExitoso, urlEquipoExitoso)
      : { filas: [], error: 'No se pudo descargar la ficha del equipo.' };

    console.log('[sincronizar-partidos]', JSON.stringify({
      categoria,
      codEquipo: codEquipoMatch?.[1] || '',
      intentos,
      clasificacion: resultadoClasificacion.filas.length,
      errorClasificacion: resultadoClasificacion.error || ''
    }));

    const partidos = await Promise.all(
      candidatos.map(async (item) => {
        let pabellonDetectado =
          limpiarNombreInstalacion(item.actaExtra?.pabellon) ||
          limpiarNombreInstalacion(item.ubicExtra?.pabellon) ||
          limpiarNombreInstalacion(item.enlacesCerca.pabellon);

        let urlMapaDetectada =
          item.enlacesCerca.urlMapa || item.ubicExtra?.urlMapa || '';
        let horaDetectada = item.hora;
        let resultadoDetectado = item.resultadoDetectado;
        const urlPartidoFinal = item.enlacesCerca.urlPartido || item.actaExtra?.urlPartido || '';

        // Consultar también la ficha del encuentro cuando falte el marcador,
        // aunque ya tengamos pabellón y ubicación desde el calendario.
        if ((!pabellonDetectado || !resultadoDetectado) && !item.esDescanso && urlPartidoFinal) {
          try {
            const htmlFicha = await fetchHtmlFfcv(urlPartidoFinal);
            const ficha = extraerDatosDeFichaPartidoHtml(htmlFicha);
            if (ficha.pabellon) {
              pabellonDetectado = ficha.pabellon;
            }
            if (ficha.urlMapa) {
              urlMapaDetectada = ficha.urlMapa;
            }
            if (!horaDetectada && ficha.hora) {
              horaDetectada = ficha.hora;
            }
            if (!resultadoDetectado && ficha.resultado) {
              resultadoDetectado = ficha.resultado;
            }
          } catch {
          }
        }

        const resultadoReal = item.esDescanso
          ? 'Descansa'
          : item.actaExtra?.resultado
          ? item.actaExtra.resultado
          : resultadoDetectado || '';

        const fechaPartidoMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(item.fecha || '').trim());
        const fechaPartidoPasada = fechaPartidoMatch
          ? new Date(Number(fechaPartidoMatch[3]), Number(fechaPartidoMatch[2]) - 1, Number(fechaPartidoMatch[1]))
              < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
          : false;
        const estado = resultadoReal || item.esDescanso || fechaPartidoPasada ? 'jugados' : 'por-jugar';

        const pabellonFinal =
          pabellonDetectado ||
          (item.esDescanso
            ? `Jornada ${item.jornadaNum} · Descansa`
            : `Por confirmar (FFCV · Jornada ${item.jornadaNum})`);

        const urlMapaFinal = construirUrlGoogleMaps(pabellonFinal, urlMapaDetectada);

        return {
          id: item.id,
          jornada: Number(item.jornadaNum) || null,
          categoria,
          estado,
          ...(item.rival ? { rival: item.rival } : {}),
          condicion: item.condicion,
          fecha: item.fecha,
          hora: horaDetectada,
          pabellon: pabellonFinal,
          urlMapa: urlMapaFinal,
          resultado: resultadoReal,
          urlPartido: urlPartidoFinal,
          urlOrigen: urlExitosa,
          goleadores: estado === 'jugados' ? item.actaExtra?.goleadores || null : null,
          actaLocal: estado === 'jugados' ? item.actaExtra?.actaLocal || null : null,
          actaVisitante: estado === 'jugados' ? item.actaExtra?.actaVisitante || null : null
        };
      })
    );

    let partidosFinales =
      codEquipoMatch?.[1] === '28929097'
        ? combinarConCalendarioBase(PARTIDOS_ALEVIN_CAPTURAS_FFCV, partidos, categoria, urlExitosa)
        : codEquipoMatch?.[1] === '26848'
        ? combinarConCalendarioBase(PARTIDOS_VALENTA_CAPTURAS_FFCV, partidos, categoria, urlExitosa)
        : partidos;

    // Consultamos el enlace directo del acta FFCV cuando el calendario ya conoce
    // el partido, pero todavía no tiene marcador. Nunca añadimos un encuentro nuevo.
    const lecturaActasFfcv = await consultarActasDirectasFfcv(partidosFinales, categoria);
    partidosFinales = lecturaActasFfcv.partidos;
    console.log('[actas-ffcv]', JSON.stringify({
      categoria,
      ...lecturaActasFfcv.debug
    }));

    // Si FFCV no aporta marcador, consultamos Futbuteo como fuente alternativa.
    // Se actualiza el partido ya existente: nunca se añade un segundo encuentro.
    const resultadoAlternativo = await consultarResultadosAlternativosFutbuteo(partidosFinales, categoria);
    partidosFinales = resultadoAlternativo.partidos;

    return res.status(200).json({
      ok: true,
      partidos: partidosFinales,
      clasificacion: resultadoClasificacion.filas,
      clasificacionActualizada: resultadoClasificacion.filas.length > 0,
      debug: {
        categoria,
        intentos,
        clasificacionUrl: resultadoClasificacion.url || '',
        errorClasificacion: resultadoClasificacion.error || '',
        lecturaActasFfcv: lecturaActasFfcv.debug,
        fuenteAlternativa: resultadoAlternativo.debug
      }
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Error al leer FFCV' });
  }
}
