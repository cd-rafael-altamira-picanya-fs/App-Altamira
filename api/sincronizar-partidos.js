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
    // Evita confundir la competición escolar con preferente/primera y Valenta.
    competicion: /^campionat benjami futsal escolar$/i,
    equipoCodigo: '904778052'
  },
  alevin: {
    etiqueta: 'Alevín',
    grupo: 4,
    competicion: /^campionat alevi futsal escolar$/i,
    equipoCodigo: '28929097'
  },
  juvenil: {
    etiqueta: 'Juvenil',
    grupo: 3,
    competicion: /^2.?a juvenil futsal$/i,
    equipoCodigo: '905540140'
  },
  valenta: {
    etiqueta: 'Promoción Valenta',
    grupo: 2,
    competicion: /^lliga promocio valenta futsal$/i,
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

const promesasConfiguracionesFfcv = new Map();

async function resolverCodigosCompeticionFfcv(categoria, sesionExistente = null) {
  const clave = obtenerClaveCategoriaResultados(categoria);
  const cacheada = cacheConfiguracionesFfcv.get(clave);
  if (cacheada && Date.now() - cacheada.consultado < 6 * 60 * 60 * 1000) return cacheada.datos;
  // Evita que varias peticiones simultáneas repitan el descubrimiento y saturen FFCV.
  if (promesasConfiguracionesFfcv.has(clave)) return promesasConfiguracionesFfcv.get(clave);

  const resolver = async () => {
    const cfg = FFCV_RESULTADOS_CATEGORIAS[clave];
    const sesion = sesionExistente || await crearSesionApiFfcv();

    const temporadas = await consultarApiFfcv(sesion, 'api/filtros/temporadas_fetch.php');
    const temporada = (temporadas.temporadas || []).find(x =>
      /2026\s*[-/]\s*2027/.test(normalizarClaveFfcvResolver(x.nombre).replace(/\s/g, ''))
    ) || (temporadas.temporadas || []).find(x => String(x.cod_temporada) === '22');
    if (!temporada?.cod_temporada) {
      throw new Error('La FFCV todavía no ofrece la temporada 2026/2027 en su selector oficial.');
    }

    const listadoCompeticiones = await consultarApiFfcv(
      sesion,
      `api/filtros/competiciones_fetch.php?temporada=${encodeURIComponent(temporada.cod_temporada)}`
    );
    const competiciones = (listadoCompeticiones.competiciones || []).filter(x =>
      String(x.codigo_tipo_juego) === '3' &&
      String(x.Activa ?? '1') === '1' &&
      cfg.competicion.test(normalizarClaveFfcvResolver(x.nombre))
    );
    if (!competiciones.length) {
      throw new Error(`No se ha encontrado la competición oficial de ${cfg.etiqueta} en la temporada 2026/2027.`);
    }

    // Estrategia de bajo tráfico: el grupo configurado sirve para seleccionar
    // un único candidato del listado oficial. Solo se consulta su jornada 1.
    // Nunca se prueban todos los grupos: esa exploración provocaba HTTP 429.
    const coincidencias = [];
    for (const competicion of competiciones) {
      const respuestaGrupos = await consultarApiFfcv(
        sesion,
        `api/filtros/grupos_fetch.php?cod_competicion=${encodeURIComponent(competicion.codigo)}`
      );
      const gruposValencia = (respuestaGrupos.grupos || []).filter(grupo =>
        normalizarClaveFfcvResolver(grupo.nombre_delegacion).includes('valencia')
      );
      const patronGrupo = new RegExp(`^(?:grupo|grup)\\s*[- ]?\\s*${Number(cfg.grupo)}\\s*const URL_PARTIDO_J3_FFCV =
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
    // Evita confundir la competición escolar con preferente/primera y Valenta.
    competicion: /^campionat benjami futsal escolar$/i,
    equipoCodigo: '904778052'
  },
  alevin: {
    etiqueta: 'Alevín',
    grupo: 4,
    competicion: /^campionat alevi futsal escolar$/i,
    equipoCodigo: '28929097'
  },
  juvenil: {
    etiqueta: 'Juvenil',
    grupo: 3,
    competicion: /^2.?a juvenil futsal$/i,
    equipoCodigo: '905540140'
  },
  valenta: {
    etiqueta: 'Promoción Valenta',
    grupo: 2,
    competicion: /^lliga promocio valenta futsal$/i,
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

const promesasConfiguracionesFfcv = new Map();

async function resolverCodigosCompeticionFfcv(categoria, sesionExistente = null) {
  const clave = obtenerClaveCategoriaResultados(categoria);
  const cacheada = cacheConfiguracionesFfcv.get(clave);
  if (cacheada && Date.now() - cacheada.consultado < 6 * 60 * 60 * 1000) return cacheada.datos;
  // Evita que varias peticiones simultáneas repitan el descubrimiento y saturen FFCV.
  if (promesasConfiguracionesFfcv.has(clave)) return promesasConfiguracionesFfcv.get(clave);

  const resolver = async () => {
    const cfg = FFCV_RESULTADOS_CATEGORIAS[clave];
    const sesion = sesionExistente || await crearSesionApiFfcv();

    const temporadas = await consultarApiFfcv(sesion, 'api/filtros/temporadas_fetch.php');
    const temporada = (temporadas.temporadas || []).find(x =>
      /2026\s*[-/]\s*2027/.test(normalizarClaveFfcvResolver(x.nombre).replace(/\s/g, ''))
    ) || (temporadas.temporadas || []).find(x => String(x.cod_temporada) === '22');
    if (!temporada?.cod_temporada) {
      throw new Error('La FFCV todavía no ofrece la temporada 2026/2027 en su selector oficial.');
    }

    const listadoCompeticiones = await consultarApiFfcv(
      sesion,
      `api/filtros/competiciones_fetch.php?temporada=${encodeURIComponent(temporada.cod_temporada)}`
    );
    const competiciones = (listadoCompeticiones.competiciones || []).filter(x =>
      String(x.codigo_tipo_juego) === '3' &&
      String(x.Activa ?? '1') === '1' &&
      cfg.competicion.test(normalizarClaveFfcvResolver(x.nombre))
    );
    if (!competiciones.length) {
      throw new Error(`No se ha encontrado la competición oficial de ${cfg.etiqueta} en la temporada 2026/2027.`);
    }

    // Estrategia de bajo tráfico: el grupo configurado sirve para seleccionar
    // un único candidato del listado oficial. Solo se consulta su jornada 1.
    // Nunca se prueban todos los grupos: esa exploración provocaba HTTP 429.
    const coincidencias = [];
    for (const competicion of competiciones) {
      const respuestaGrupos = await consultarApiFfcv(
        sesion,
        `api/filtros/grupos_fetch.php?cod_competicion=${encodeURIComponent(competicion.codigo)}`
      );
      const gruposValencia = (respuestaGrupos.grupos || []).filter(grupo =>
        normalizarClaveFfcvResolver(grupo.nombre_delegacion).includes('valencia')
      );
, 'i');
      const candidatos = gruposValencia.filter(grupo =>
        patronGrupo.test(String(grupo.nombre || '').trim())
      );
      if (candidatos.length !== 1) {
        throw new Error(
          candidatos.length
            ? `La FFCV devuelve varios grupos ${cfg.grupo} para ${cfg.etiqueta}; se detiene la búsqueda para no saturar el servicio.`
            : `No aparece el grupo ${cfg.grupo} de Valencia para ${cfg.etiqueta}. Se necesita actualizar su referencia oficial; no se recorrerán todos los grupos.`
        );
      }
      const grupo = candidatos[0];
      const consulta = new URL('api/partidos/resultados_por_grupo_jornada_data.php', sesion.base);
      consulta.searchParams.set('cod_temporada', temporada.cod_temporada);
      consulta.searchParams.set('cod_competicion', competicion.codigo);
      consulta.searchParams.set('cod_grupo', grupo.codigo);
      consulta.searchParams.set('cod_jornada', '1');
      const jornadaInicial = await consultarApiFfcv(
        sesion,
        consulta.pathname.replace(/^\//, '') + consulta.search
      );
      if (equipoEstaEnResultadosFfcv(jornadaInicial.partidos, cfg.equipoCodigo)) {
        coincidencias.push({ competicion, grupo });
      }
    }

    if (coincidencias.length !== 1) {
      throw new Error(
        coincidencias.length
          ? `La FFCV devuelve más de un grupo compatible para ${cfg.etiqueta}; no se elegirá uno arbitrariamente.`
          : `El grupo ${cfg.grupo} aparece en los filtros oficiales, pero su jornada 1 no contiene el código federativo del Altamira (${cfg.equipoCodigo}). Se requiere revisar la referencia de grupo de esta temporada.`
      );
    }

    const { competicion, grupo } = coincidencias[0];
    const datos = {
      temporada: String(temporada.cod_temporada),
      competicion: String(competicion.codigo),
      grupo: String(grupo.codigo),
      origen: 'API oficial FFCV: filtros oficiales y validación de jornada 1',
      temporadaTexto: temporada.nombre,
      competicionTexto: competicion.nombre,
      grupoTexto: grupo.nombre,
      equipoCodigo: cfg.equipoCodigo,
      equipoValidado: true
    };
    cacheConfiguracionesFfcv.set(clave, { consultado: Date.now(), datos });
    return datos;
  };

  const promesa = resolver();
  promesasConfiguracionesFfcv.set(clave, promesa);
  try {
    return await promesa;
  } finally {
    promesasConfiguracionesFfcv.delete(clave);
  }
}

async function leerResultadosJornadaFfcv(body) {
  const { jornada, categoria, todas, jornadas: jornadasEntrada, soloAltamira = false } = body || {};
  if (!categoria) throw new Error('Falta indicar la categoría para descubrir su competición oficial.');
  const jornadasSolicitadas = todas ? null : Array.isArray(jornadasEntrada)
    ? [...new Set(jornadasEntrada.map(Number).filter(j => Number.isInteger(j) && j >= 1 && j <= 40))].sort((a, b) => a - b)
    : [Number(jornada)];
  if (jornadasSolicitadas && (!jornadasSolicitadas.length || jornadasSolicitadas.some(j => !Number.isInteger(j) || j < 1 || j > 40))) throw new Error('Número de jornada no válido.');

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
      const respuesta = await consultarApiFfcv(sesion, consulta.pathname.replace(/^\//, '') + consulta.search);
      const partidos = (respuesta.partidos || []).map(partido => {
        const resultado = String(partido.resultado || '').trim();
        const urlActaRaw = String(partido.url_partido || partido.url_acta || partido.enlace_acta || partido.url_ficha || '').trim();
        let codActa = String(partido.codacta || partido.cod_acta || partido.id_acta || partido.codigo_acta || '').trim();
        if (!codActa && urlActaRaw) { try { const u = new URL(urlActaRaw, 'https://ffcv.es'); codActa = u.searchParams.get('cod_partido') || u.searchParams.get('cod_acta') || ''; } catch {} }
        const estadoRaw = String(partido.estado || partido.estado_partido || '').trim();
        const esCeroCero = /^0\s*[-:]\s*0$/.test(resultado);
        const esMarcadorConfirmado = /^\d{1,2}\s*[-:]\s*\d{1,2}$/.test(resultado) &&
          (!esCeroCero || Boolean(codActa) || /jugad|finaliz|disputad/i.test(estadoRaw));
        const local = String(partido.local || partido.equipo_local || partido.nombre_equipo_local || '');
        const visitante = String(partido.visitante || partido.equipo_visitante || partido.nombre_equipo_visitante || '');
        const esDescanso = /^(descansa|descanso)$/i.test(local) || /^(descansa|descanso)$/i.test(visitante);
        return {
          jornada: j, categoria, local, visitante,
          codEquipoLocal: String(partido.cod_equipo_local || ''),
          codEquipoVisitante: String(partido.cod_equipo_visitante || ''),
          fecha: String(partido.fecha || ''), hora: String(partido.hora || ''),
          resultado: esDescanso ? 'Descansa' : esMarcadorConfirmado ? resultado.replace(/:/, ' - ') : '',
          estado: esDescanso ? 'descanso' : esMarcadorConfirmado ? 'jugado' : 'pendiente',
          campo: String(partido.campo || ''), codActa,
          ...(urlActaRaw ? { urlPartido: urlActaRaw.startsWith('http') ? urlActaRaw : new URL(urlActaRaw, 'https://ffcv.es').toString() } : codActa ? { urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=' + encodeURIComponent(codActa) } : {}),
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
  // Consultar y enriquecer todas las actas disponibles del grupo, sin filtrar por Altamira.
  const partidosConActa=[];
  for(const jornadaItem of jornadasFinales)for(const partido of jornadaItem.partidos||[]){
    let codActa=String(partido.codActa||'').trim(),urlPartido=String(partido.urlPartido||'').trim();
    if(!codActa&&urlPartido){try{const u=new URL(urlPartido,'https://ffcv.es');codActa=u.searchParams.get('cod_partido')||u.searchParams.get('cod_acta')||'';}catch{}}
    if(!urlPartido&&codActa)urlPartido='https://ffcv.es/competiciones/partidos/partido.php?cod_partido='+encodeURIComponent(codActa);
    if(!codActa||!urlPartido||!partido.local||!partido.visitante)continue;
    if(/^(descansa|descanso)$/i.test(partido.local)||/^(descansa|descanso)$/i.test(partido.visitante))continue;
    if(soloAltamira && String(partido.codEquipoLocal||'')!==String(codigos.equipoCodigo) && String(partido.codEquipoVisitante||'')!==String(codigos.equipoCodigo))continue;
    partidosConActa.push({...partido,codActa,urlPartido});
  }
  let debugActas={enlacesEncontrados:partidosConActa.length,consultadas:0,actualizados:0,actasConPlantilla:0,errores:[],jugadoresLocal:0,jugadoresVisitante:0,sinEnlace:0,detalles:[]};
  if(partidosConActa.length){
    const lecturaActas=await consultarActasDirectasFfcv(partidosConActa,categoria);debugActas=lecturaActas.debug;
    const porCodigo=new Map((lecturaActas.partidos||[]).map(p=>[String(p.codActa||''),p]));
    for(const j of jornadasFinales)j.partidos=(j.partidos||[]).map(p=>{
      const e=porCodigo.get(String(p.codActa||''));if(!e||e===p)return p;
      return {...p,...(e.resultado?{resultado:e.resultado}:{}),...(e.actaLocal?{actaLocal:e.actaLocal}:{}),...(e.actaVisitante?{actaVisitante:e.actaVisitante}:{}),...(e.goleadores?{goleadores:e.goleadores}:{}),...(e.fuenteActa?{fuenteActa:e.fuenteActa}:{})};
    });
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

// La extracción de arrays JSON se implementa en el lector recursivo inferior.

function normalizarClaveActaFfcv(v){return normalizarClave(String(v??'')).replace(/[^a-z0-9]/g,'');}
function obtenerObjetoJsonActaFfcv(fuente){
 if(fuente&&typeof fuente==='object')return fuente;const t=String(fuente||'').replace(/^\uFEFF/,'').trim();if(!t)return null;
 const parse=x=>{try{let d=JSON.parse(String(x).trim());if(typeof d==='string'&&/^[\[{]/.test(d.trim()))d=JSON.parse(d);return d&&typeof d==='object'?d:null;}catch{return null;}};
 let d=parse(t);if(d)return d;for(const b of (t.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi)||[])){d=parse(b.replace(/^<script\b[^>]*>/i,'').replace(/<\/script>$/i,''));if(d)return d;}
 const start=t.indexOf('{');if(start>=0){let depth=0,q=false,e=false;for(let i=start;i<t.length;i++){const c=t[i];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c==='"')q=false;}else if(c==='"')q=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){d=parse(t.slice(start,i+1));if(d)return d;break;}}}return null;
}
function valorTextoActaFfcv(v,nombres=['nombre_visible','nombre_real','nombre_completo','nombre_equipo','nombre_jugador','nombre_persona','nombre','descripcion','texto','label','value']){
 if(v===null||v===undefined)return '';if(typeof v==='boolean')return v?'true':'false';if(typeof v==='string'||typeof v==='number')return String(v).trim();if(Array.isArray(v))return '';
 const keys=new Set(nombres.map(normalizarClaveActaFfcv)),q=[v],seen=new Set();while(q.length){const o=q.shift();if(!o||typeof o!=='object'||seen.has(o))continue;seen.add(o);
  for(const [k,x] of Object.entries(o))if(keys.has(normalizarClaveActaFfcv(k))&&(typeof x==='string'||typeof x==='number')&&String(x).trim())return String(x).trim();
  for(const x of Object.values(o))if(x&&typeof x==='object')q.push(x);
 }return '';
}
function buscarCampoObjetoActaFfcv(obj,claves,opts={}){
 const keys=new Set(claves.map(normalizarClaveActaFfcv)),q=[obj],seen=new Set();while(q.length){const o=q.shift();if(!o||typeof o!=='object'||seen.has(o))continue;seen.add(o);
  for(const [k,v] of Object.entries(o))if(keys.has(normalizarClaveActaFfcv(k))){const x=opts.texto===false?v:valorTextoActaFfcv(v,opts.clavesNombre);if(x!==''&&x!==null&&x!==undefined)return x;}
  for(const v of Object.values(o))if(v&&typeof v==='object')q.push(v);
 }return '';
}
function extraerArrayJsonActaFfcv(fuente,clave){
 const obj=obtenerObjetoJsonActaFfcv(fuente),keys=new Set((Array.isArray(clave)?clave:[clave]).map(normalizarClaveActaFfcv));if(obj){const q=[obj],seen=new Set();while(q.length){const o=q.shift();if(!o||typeof o!=='object'||seen.has(o))continue;seen.add(o);
  for(const [k,v] of Object.entries(o))if(keys.has(normalizarClaveActaFfcv(k))){if(Array.isArray(v))return v;if(typeof v==='string'){try{const a=JSON.parse(v);if(Array.isArray(a))return a;}catch{}}if(v&&typeof v==='object'){for(const k2 of ['datos','jugadores','items'])if(Array.isArray(v[k2]))return v[k2];}}
  for(const v of Object.values(o))if(v&&typeof v==='object')q.push(v);
 }}return [];
}
function leerCampoJsonActaFfcv(fuente,clave){
 const obj=obtenerObjetoJsonActaFfcv(fuente);if(obj){const v=buscarCampoObjetoActaFfcv(obj,[clave],{texto:true});if(v!==''&&v!==null&&v!==undefined)return String(v).trim();}
 const t=String(fuente||''),k=String(clave).replace(/[.*+?^$()|[\]\\]/g,'\\$&');
 const m=new RegExp('"'+k+'"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"','i').exec(t);if(!m)return '';
 try{return JSON.parse('"'+m[1]+'"');}catch{return m[1];}
}


function normalizarFlagActaFfcv(valor) {
  if (valor === true || valor === 1) return true;
  const texto = normalizarClave(String(valor ?? '').trim());
  return /^(1|true|s|si|yes|y|t|titular|tit)$/i.test(texto);
}


function convertirJugadoresActaFfcv(lista,forzada=''){
 if(!Array.isArray(lista))return {titulares:[],suplentes:[]};const titulares=[],suplentes=[],buscar=(o,k)=>buscarCampoObjetoActaFfcv(o,k,{texto:true});
 for(const j of lista){if(!j||typeof j!=='object')continue;const nombre=String(buscar(j,['nombre_jugador','nombre_real','nombre_visible','nombre_completo','nombre','jugador_nombre','nombre_y_apellidos','jugador','persona'])||'').trim();if(!nombre)continue;
  const dorsal=String(buscar(j,['dorsal','numero','numero_camiseta','num_camiseta','n_camiseta','numero_dorsal','num_dorsal','dorsal_jugador','numero_jugador','camiseta'])??'').trim();
  const posicion=String(buscar(j,['posicion','posicion_jugador_abreviatura','demarcacion','puesto'])||'').trim(),cap=normalizarFlagActaFfcv(buscar(j,['capitan','es_capitan'])),pt=normalizarFlagActaFfcv(buscar(j,['portero','es_portero']));
  const persona={nombre,dorsal,posicion,foto:'',...(cap?{badge:'C',badgeColor:'#f97316'}:{}),...(pt?{badge:'PT',badgeColor:'#06b6d4'}:{})};
  const tipo=normalizarClave(String(buscar(j,['tipo_alineacion','tipo_jugador','estado_jugador','condicion_jugador','situacion','rol','tipo','estado'])||''));
  const titular=normalizarFlagActaFfcv(buscar(j,['titular','es_titular','is_starter','titularidad','titular_inicial']))||/^(titular|tit|inicial|once inicial|1)$/.test(tipo);
  const suplente=normalizarFlagActaFfcv(buscar(j,['suplente','es_suplente','is_substitute','reserva','es_reserva']))||/^(suplente|supl|reserva|banquillo|2)$/.test(tipo);
  if(forzada==='titular'||titular)titulares.push(persona);else if(forzada==='suplente'||suplente)suplentes.push(persona);
 }return {titulares,suplentes};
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
  const datos = obtenerObjetoJsonActaFfcv(fuente);
  if (!datos) return null;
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
  const partesMarcador = /^(\d{1,2})\s*[-:]\s*(\d{1,2})$/.exec(String(marcador?.resultado || '').trim());
  const marcadorLocal = Number(marcador?.local ?? partesMarcador?.[1]);
  const marcadorVisitante = Number(marcador?.visitante ?? partesMarcador?.[2]);
  // No descartamos una lista parcial cuando la FFCV omite algún minuto o evento.
  // El marcador oficial se conserva por separado; una lista vacía sigue siendo null.
  return listas;
}


function extraerActaCompletaFfcv(fuenteActa,equipoLocalEsperado,equipoVisitanteEsperado){
 const obj=obtenerObjetoJsonActaFfcv(fuenteActa),fuente=obj?JSON.stringify(obj):String(fuenteActa||'').replace(/<!--[\s\S]*?-->/g,' ');
 const lk=['equipo_local','nombre_equipo_local','equipoLocal','nombreLocal','local_nombre'],vk=['equipo_visitante','nombre_equipo_visitante','equipoVisitante','nombreVisitante','visitante_nombre'];
 const local=buscarCampoObjetoActaFfcv(obj,lk,{texto:true})||lk.map(k=>leerCampoJsonActaFfcv(fuente,k)).find(Boolean)||'',visita=buscarCampoObjetoActaFfcv(obj,vk,{texto:true})||vk.map(k=>leerCampoJsonActaFfcv(fuente,k)).find(Boolean)||'';
 if(!local||!visita||!coincideNombreEquipoActaFfcv(local,equipoLocalEsperado)||!coincideNombreEquipoActaFfcv(visita,equipoVisitanteEsperado))return {resultado:'',actaLocal:null,actaVisitante:null,goleadores:null,motivo:'Los dos equipos del acta no coinciden con los dos equipos esperados del calendario.',equiposDetectados:{local:local||'',visitante:visita||'',localEsperado:equipoLocalEsperado||'',visitanteEsperado:equipoVisitanteEsperado||''}};
 const jugadores=lado=>{const p=extraerArrayJsonActaFfcv(fuente,['jugadores_equipo_'+lado,'jugadores_'+lado,'plantilla_'+lado,'alineacion_'+lado,'alineación_'+lado]),t=extraerArrayJsonActaFfcv(fuente,['titulares_'+lado,'jugadores_titulares_'+lado]),s=extraerArrayJsonActaFfcv(fuente,['suplentes_'+lado,'jugadores_suplentes_'+lado]);return [...p,...t.filter(x=>x&&typeof x==='object').map(x=>({...x,es_titular:true})),...s.filter(x=>x&&typeof x==='object').map(x=>({...x,es_suplente:true}))];};
 const pl=convertirJugadoresActaFfcv(jugadores('local')),pv=convertirJugadoresActaFfcv(jugadores('visitante'));
 const staff=lado=>{const out=[],add=(n,r)=>{n=String(n||'').trim();if(n&&!out.some(x=>normalizarClave(x.nombre)===normalizarClave(n)&&x.rol===r))out.push({nombre:n,rol:r,foto:''});};
  for(const [keys,role] of [[['entrenador_'+lado,'nombre_entrenador_'+lado,'tecnico_'+lado],'Entrenador'],[['entrenador2_'+lado,'segundo_entrenador_'+lado],'Segundo entrenador'],[['delegado_'+lado,'nombre_delegado_'+lado],'Delegado']])add(buscarCampoObjetoActaFfcv(obj,keys,{texto:true})||keys.map(k=>leerCampoJsonActaFfcv(fuente,k)).find(Boolean),role);
  for(const x of extraerArrayJsonActaFfcv(fuente,['otros_tecnicos_'+lado,'cuerpo_tecnico_'+lado,'tecnicos_'+lado]))if(x&&typeof x==='object')add(valorTextoActaFfcv(x,['nombre_visible','nombre_real','nombre','nombre_tecnico','nombre_persona']),valorTextoActaFfcv(x,['tipo_tecnico','tipo','rol','cargo'])||'Cuerpo técnico');return out;};
 const tl=staff('local'),tv=staff('visitante'),make=(p,e,t)=>p.titulares.length||p.suplentes.length||t.length?{sistema:e||'1-1-2-1',titulares:p.titulares,suplentes:p.suplentes,cuerpoTecnico:t}:null;
 const al=make(pl,leerCampoJsonActaFfcv(fuente,'esquema_local'),tl),av=make(pv,leerCampoJsonActaFfcv(fuente,'esquema_visitante'),tv),marcador=extraerMarcadorActaFfcv(fuente,equipoLocalEsperado,equipoVisitanteEsperado);
 return {resultado:marcador.resultado||'',goleadores:extraerGoleadoresActaFfcv(fuente,marcador),actaLocal:al,actaVisitante:av,recuento:{local:pl.titulares.length+pl.suplentes.length,visitante:pv.titulares.length+pv.suplentes.length},motivo:!al&&!av?'El acta oficial no contiene listas interpretables.':''};
}

function extraerMarcadorActaFfcv(fuenteActa, equipoLocalEsperado, equipoVisitanteEsperado) {
  const fuente=String(fuenteActa||'').replace(/<!--[\s\S]*?-->/g,' ');
  const coincide=(local,visitante)=>coincideNombreEquipoActaFfcv(local,equipoLocalEsperado)&&coincideNombreEquipoActaFfcv(visitante,equipoVisitanteEsperado);
  // El endpoint AJAX suele devolver los goles como números JSON sin comillas.
  try {
    const dato=JSON.parse(fuente);
    const local=String(dato.equipo_local||dato.nombre_equipo_local||'').trim();
    const visitante=String(dato.equipo_visitante||dato.nombre_equipo_visitante||'').trim();
    const gl=dato.goles_local??dato.Goles_local, gv=dato.goles_visitante??dato.Goles_visitante;
    if(coincide(local,visitante)&&/^\d{1,2}$/.test(String(gl??''))&&/^\d{1,2}$/.test(String(gv??''))) {
      return {resultado:`${Number(gl)} - ${Number(gv)}`,motivo:''};
    }
  } catch { /* Puede venir incrustado en HTML o como JSON parcial. */ }
  const local=leerCampoJsonActaFfcv(fuente,'equipo_local')||leerCampoJsonActaFfcv(fuente,'nombre_equipo_local');
  const visitante=leerCampoJsonActaFfcv(fuente,'equipo_visitante')||leerCampoJsonActaFfcv(fuente,'nombre_equipo_visitante');
  const gl=leerCampoJsonActaFfcv(fuente,'goles_local')||leerCampoJsonActaFfcv(fuente,'Goles_local');
  const gv=leerCampoJsonActaFfcv(fuente,'goles_visitante')||leerCampoJsonActaFfcv(fuente,'Goles_visitante');
  if(coincide(local,visitante)&&/^\d{1,2}$/.test(String(gl))&&/^\d{1,2}$/.test(String(gv)))return {resultado:`${Number(gl)} - ${Number(gv)}`,motivo:''};
  return {resultado:'',motivo:'El acta no publica un marcador verificable para estos dos equipos.'};
}



async function fetchActaHtmlFfcv(urlOriginal,equipoLocalEsperado='',equipoVisitanteEsperado=''){
 const original=String(urlOriginal||'').trim();let cod='';try{const u=new URL(original);cod=u.searchParams.get('cod_partido')||u.searchParams.get('cod_acta')||'';}catch{cod=/[?&](?:cod_partido|cod_acta)=(\d+)/i.exec(original)?.[1]||'';}
 if(!/^\d+$/.test(String(cod)))throw Error('El enlace no contiene un identificador oficial cod_partido.');
 const urls=['https://competiciones.ffcv.es/partidos/partido.php?cod_partido='+cod,'https://ffcv.es/competiciones/partidos/partido.php?cod_partido='+cod,'https://www.ffcv.es/competiciones/partidos/partido.php?cod_partido='+cod],candidatas=[],errores=[];
 for(const url of urls)try{
  const resp=await fetch(url,{redirect:'follow',cache:'no-store',headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36','Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8','Accept-Language':'es-ES,es;q=0.9,ca;q=0.8','Referer':'https://competiciones.ffcv.es/'}});
  if(!resp.ok)throw Error('FFCV respondió '+resp.status);const html=await resp.text(),meta=(html.match(/<meta\b[^>]*>/gi)||[]).find(x=>/\bname\s*=\s*["']ffcv-pt["']/i.test(x)),token=meta?(/\bcontent\s*=\s*["']([^"']+)["']/i.exec(meta)?.[1]||''):'';
  let payload=null,apiError='';
  if(token)try{const cookies=typeof resp.headers.getSetCookie==='function'?resp.headers.getSetCookie():[resp.headers.get('set-cookie')||''],cookie=cookies.map(x=>String(x).split(';')[0]).filter(Boolean).join('; ');
   const ar=await fetch('https://competiciones.ffcv.es/api/partidos/ficha_partido_ajax.php?cod_partido='+cod,{redirect:'follow',cache:'no-store',headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36','Accept':'application/json, text/plain, */*','Accept-Language':'es-ES,es;q=0.9,ca;q=0.8','X-FFCV-Page-Token':token,'X-Requested-With':'XMLHttpRequest','Referer':url,...(cookie?{Cookie:cookie}:{})}});
   if(!ar.ok)apiError='La API de ficha respondió '+ar.status;else{const data=await ar.json(),raw=JSON.stringify(data||{});if(data&&typeof data==='object'&&/(jugador|equipo|goleador|gol|entrenador|acta|alineaci|dorsal|marcador)/i.test(raw))payload=data;else apiError='JSON sin campos reconocibles de acta.';}
  }catch(e){apiError=e?.message||'No se pudo interpretar AJAX.';}else apiError='La página no entregó el token AJAX.';
  const fuente=payload?JSON.stringify(payload):html,local=leerCampoJsonActaFfcv(fuente,'equipo_local')||leerCampoJsonActaFfcv(fuente,'nombre_equipo_local')||leerCampoJsonActaFfcv(fuente,'equipoLocal')||leerCampoJsonActaFfcv(fuente,'nombreLocal'),visita=leerCampoJsonActaFfcv(fuente,'equipo_visitante')||leerCampoJsonActaFfcv(fuente,'nombre_equipo_visitante')||leerCampoJsonActaFfcv(fuente,'equipoVisitante')||leerCampoJsonActaFfcv(fuente,'nombreVisitante');
  const okL=coincideNombreEquipoActaFfcv(local,equipoLocalEsperado),okV=coincideNombreEquipoActaFfcv(visita,equipoVisitanteEsperado),players=/jugadores_equipo_(?:local|visitante)|jugadores_(?:local|visitante)|titulares_(?:local|visitante)|nombre_jugador|numero_camiseta|es_titular|is_starter/i.test(fuente);
  if(!payload&&!/jugadores|alineaciones|acta arbitral|equipo_local|goles_local/i.test(html))throw Error('Respuesta sin datos reconocibles de acta. '+apiError);
  candidatas.push({fuente,url,puntuacion:(okL?8:0)+(okV?8:0)+(players?5:0)+(payload?3:0),diagnostico:{equipoLocal:local||'',equipoVisitante:visita||'',coincideLocal:okL,coincideVisitante:okV,contieneJugadores:players,origen:payload?'JSON AJAX':'HTML',detalleApi:apiError}});
 }catch(e){errores.push(e?.message||'Error consultando acta');}
 if(!candidatas.length)throw Error(errores.join(' | ')||'No se pudo descargar el acta FFCV.');candidatas.sort((a,b)=>b.puntuacion-a.puntuacion);const best=candidatas[0];
 if(!best.diagnostico.coincideLocal||!best.diagnostico.coincideVisitante)throw Error('El acta no coincide con los equipos esperados. Detectados: '+(best.diagnostico.equipoLocal||'sin local')+' / '+(best.diagnostico.equipoVisitante||'sin visitante'));
 return {html:best.fuente,url:best.url,diagnostico:best.diagnostico,variantes:candidatas.map(x=>x.diagnostico)};
}


async function consultarActasDirectasFfcv(partidos,categoria){
 if(!Array.isArray(partidos))return {partidos,debug:{consultadas:0,actualizados:0,actasConPlantilla:0,errores:[]}};
 const debug={enlacesEncontrados:0,consultadas:0,actualizados:0,actasConPlantilla:0,jugadoresLocal:0,jugadoresVisitante:0,errores:[],sinEnlace:0,detalles:[]},salida=[...partidos],indices=[],equiposEsperados=new Map();
 const nombreAltamira='C.D. Rafael Altamira Picanya';
 for(let i=0;i<salida.length;i++){
  const p=salida[i];if(!p)continue;
  const condicion=String(p.condicion||'').trim().toLowerCase();
  const local=String(p.local||(condicion==='local'?nombreAltamira:p.rival)||'').trim();
  const visitante=String(p.visitante||(condicion==='visitante'?nombreAltamira:p.rival)||'').trim();
  if(!local||!visitante||/^(descansa|descanso)$/i.test(local)||/^(descansa|descanso)$/i.test(visitante))continue;
  if(p.actaLocal&&p.actaVisitante)continue;
  const url=String(p.urlPartido||'').trim();let cod=String(p.codActa||'').trim(),valid=false;
  try{const u=new URL(url),host=u.hostname.toLowerCase();valid=(host==='ffcv.es'||host.endsWith('.ffcv.es'))&&/\/partido\.php$/i.test(u.pathname);cod=cod||u.searchParams.get('cod_partido')||u.searchParams.get('cod_acta')||'';valid=valid&&/^\d+$/.test(cod);}catch{}
  if(!valid){debug.sinEnlace++;continue;}
  salida[i]={...p,codActa:cod};equiposEsperados.set(i,{local,visitante});indices.push(i);
 }
 debug.enlacesEncontrados=indices.length;
 for(let st=0;st<indices.length;st+=4)await Promise.all(indices.slice(st,st+4).map(async idx=>{const p=salida[idx],esperado=equiposEsperados.get(idx);try{
  const descarga=await fetchActaHtmlFfcv(p.urlPartido,esperado.local,esperado.visitante);debug.consultadas++;
  const lectura=extraerActaCompletaFfcv(descarga.html,esperado.local,esperado.visitante),plantilla=Boolean(lectura.actaLocal||lectura.actaVisitante);
  debug.jugadoresLocal+=lectura.recuento?.local||0;debug.jugadoresVisitante+=lectura.recuento?.visitante||0;
  debug.detalles.push({jornada:p.jornada,local:esperado.local,visitante:esperado.visitante,resultado:lectura.resultado||'',jugadoresLocal:lectura.recuento?.local||0,jugadoresVisitante:lectura.recuento?.visitante||0,motivo:lectura.motivo||'',diagnosticoDescarga:descarga.diagnostico});
  if(!lectura.resultado&&!plantilla&&!lectura.goleadores){debug.errores.push({jornada:p.jornada,local:esperado.local,visitante:esperado.visitante,motivo:lectura.motivo||'El acta no contiene datos interpretables.'});return;}
  salida[idx]={...p,...(lectura.resultado?{resultado:lectura.resultado,fuenteResultado:'Acta oficial FFCV'}:{}),estado:'jugados',...(lectura.actaLocal?{actaLocal:lectura.actaLocal}:{}),...(lectura.actaVisitante?{actaVisitante:lectura.actaVisitante}:{}),...(lectura.goleadores?{goleadores:lectura.goleadores}:{}),...(plantilla?{fuenteActa:'Acta oficial FFCV'}:{})};
  if(lectura.resultado)debug.actualizados++;if(plantilla)debug.actasConPlantilla++;
 }catch(e){const msg=e?.message||'Error consultando acta';debug.errores.push({jornada:p.jornada,local:esperado.local,visitante:esperado.visitante,error:msg});debug.detalles.push({jornada:p.jornada,local:esperado.local,visitante:esperado.visitante,urlPartido:p.urlPartido,error:msg});}}));
 return {partidos:salida,debug};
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


export function obtenerCalendarioBaseCategoria(codigoEquipo) {
  switch (String(codigoEquipo || '')) {
    case '28929097':
      return PARTIDOS_ALEVIN_CAPTURAS_FFCV;
    case '905540140':
      return PARTIDOS_JUVENIL_CAPTURAS_FFCV;
    case '26848':
      return PARTIDOS_VALENTA_CAPTURAS_FFCV;
    // Benjamín dispone de su propio calendario base y sus propias actas.
    case '904778052':
      return PARTIDOS_BASE_FFCV;
    default:
      return [];
  }
}

function obtenerJornadasPasadasCategoria(categoria) {
  const clave = obtenerClaveCategoriaResultados(categoria);
  const base = clave === 'valenta'
    ? PARTIDOS_VALENTA_CAPTURAS_FFCV
    : clave === 'juvenil'
    ? PARTIDOS_JUVENIL_CAPTURAS_FFCV
    : PARTIDOS_ALEVIN_CAPTURAS_FFCV;
  const partesHoy = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit', year: 'numeric'
  }).formatToParts(new Date());
  const hoy = partesHoy.find(p => p.type === 'year').value + '-' +
    partesHoy.find(p => p.type === 'month').value + '-' +
    partesHoy.find(p => p.type === 'day').value;
  const jornadas = new Set();
  for (const partido of base || []) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(partido?.fecha || '').trim());
    if (!m) continue;
    const fecha = m[3] + '-' + m[2] + '-' + m[1];
    const jornada = Number(partido.jornada || /_j(\d+)/i.exec(String(partido.id || ''))?.[1]);
    if (fecha <= hoy && Number.isInteger(jornada) && jornada >= 1 && jornada <= 40) jornadas.add(jornada);
  }
  return [...jornadas].sort((a, b) => a - b);
}

export default async function handler(req, res) {
  // Diagnóstico público, limitado y de solo lectura para comprobar desde Vercel
  // la sesión, los filtros oficiales y una única acta real de la FFCV.
  if (req.method === 'GET' && req.query?.diagnostico === 'ffcv') {
    const categoriaDiagnostico = String(req.query?.categoria || '').trim();
    const jornadaDiagnostico = Number(req.query?.jornada || 1);
    const etapasDiagnostico = [];
    if (!categoriaDiagnostico || !Number.isInteger(jornadaDiagnostico) || jornadaDiagnostico < 1 || jornadaDiagnostico > 40) {
      return res.status(400).json({ ok: false, error: 'Indica categoria y una jornada válida (1-40).' });
    }
    try {
      const sesionDiagnostico = await crearSesionApiFfcv();
      etapasDiagnostico.push({
        paso: 'sesion',
        ok: true,
        tokenDisponible: Boolean(sesionDiagnostico.headers?.['X-FFCV-Page-Token']),
        cookieDisponible: Boolean(sesionDiagnostico.headers?.Cookie)
      });
      if (String(req.query?.listargrupos || '') === '1') {
        const temporadas = await consultarApiFfcv(sesionDiagnostico, 'api/filtros/temporadas_fetch.php');
        const temporada = (temporadas.temporadas || []).find(x =>
          /2026\\s*[-/]\\s*2027/.test(normalizarClaveFfcvResolver(x.nombre).replace(/\\s/g, ''))
        ) || (temporadas.temporadas || []).find(x => String(x.cod_temporada) === '22');
        if (!temporada?.cod_temporada) throw new Error('No se encontró temporada 2026/2027.');
        const comps = await consultarApiFfcv(sesionDiagnostico, `api/filtros/competiciones_fetch.php?temporada=${encodeURIComponent(temporada.cod_temporada)}`);
        const cfg = FFCV_RESULTADOS_CATEGORIAS[obtenerClaveCategoriaResultados(categoriaDiagnostico)];
        const candidatas = (comps.competiciones || []).filter(x =>
          String(x.codigo_tipo_juego) === '3' && String(x.Activa ?? '1') === '1' &&
          cfg.competicion.test(normalizarClaveFfcvResolver(x.nombre))
        );
        const salida = [];
        for (const comp of candidatas) {
          const gs = await consultarApiFfcv(sesionDiagnostico, `api/filtros/grupos_fetch.php?cod_competicion=${encodeURIComponent(comp.codigo)}`);
          const gruposValencia = (gs.grupos || []).filter(g => /val[eè]ncia/i.test(String(g.nombre_delegacion || '')));
          const gruposVerificados = [];
          if (String(req.query?.validarequipo || '') === '1' && normalizarClaveFfcvResolver(comp.nombre).includes('lliga promocio valenta futsal')) {
            for (const grupo of gruposValencia) {
              const ruta = 'api/partidos/resultados_por_grupo_jornada_data.php?cod_temporada=' +
                encodeURIComponent(temporada.cod_temporada) + '&cod_competicion=' +
                encodeURIComponent(comp.codigo) + '&cod_grupo=' + encodeURIComponent(grupo.codigo) + '&cod_jornada=1';
              const datosJornada = await consultarApiFfcv(sesionDiagnostico, ruta);
              const partidos = Array.isArray(datosJornada.partidos) ? datosJornada.partidos : [];
              gruposVerificados.push({
                codigo: grupo.codigo, nombre: grupo.nombre, nombre_delegacion: grupo.nombre_delegacion,
                contieneAltamira: equipoEstaEnResultadosFfcv(partidos, '26848'),
                totalPartidos: partidos.length,
                coincidencias: partidos.filter(p => String(p?.cod_equipo_local || '') === '26848' || String(p?.cod_equipo_visitante || '') === '26848')
                  .map(p => ({ local: p.nombre_equipo_local, visitante: p.nombre_equipo_visitante, codigoLocal: p.cod_equipo_local, codigoVisitante: p.cod_equipo_visitante }))
              });
            }
          }
          salida.push({ competicion: comp.nombre, codigoCompeticion: comp.codigo,
            totalGrupos: (gs.grupos || []).length,
            camposEjemplo: (gs.grupos || []).slice(0, 3).map(g => Object.keys(g)),
            grupos: (gs.grupos || []).map(g => ({
              codigo: g.codigo, nombre: g.nombre, nombre_delegacion: g.nombre_delegacion,
              total_jornadas: g.total_jornadas, total_equipos: g.total_equipos,
              nombre_delegacion: g.nombre_delegacion
            })),
            ...(gruposVerificados.length ? { verificacionEquipo26848Jornada1: gruposVerificados } : {})
          });
        }
        return res.status(200).json({ ok: true, temporada: temporada.nombre, salida });
      }
      const codigosDiagnostico = await resolverCodigosCompeticionFfcv(categoriaDiagnostico, sesionDiagnostico);
      etapasDiagnostico.push({ paso: 'competicion-y-grupo', ok: true, codigos: codigosDiagnostico });
      const consultaDiagnostico = new URL('api/partidos/resultados_por_grupo_jornada_data.php', sesionDiagnostico.base);
      consultaDiagnostico.searchParams.set('cod_temporada', codigosDiagnostico.temporada);
      consultaDiagnostico.searchParams.set('cod_competicion', codigosDiagnostico.competicion);
      consultaDiagnostico.searchParams.set('cod_grupo', codigosDiagnostico.grupo);
      consultaDiagnostico.searchParams.set('cod_jornada', String(jornadaDiagnostico));
      const respuestaDiagnostico = await consultarApiFfcv(
        sesionDiagnostico,
        consultaDiagnostico.pathname.replace(/^\//, '') + consultaDiagnostico.search
      );
      const partidosDiagnostico = Array.isArray(respuestaDiagnostico.partidos) ? respuestaDiagnostico.partidos : [];
      etapasDiagnostico.push({ paso: 'jornada', ok: true, partidosEncontrados: partidosDiagnostico.length });
      const conActa = partidosDiagnostico.find(p => {
        const url = String(p.url_partido || p.url_acta || p.enlace_acta || p.url_ficha || '').trim();
        const cod = String(p.codacta || p.cod_acta || p.id_acta || p.codigo_acta || '').trim();
        return Boolean(url || cod);
      });
      if (!conActa) {
        etapasDiagnostico.push({ paso: 'acta', ok: false, motivo: 'La jornada consultada no devuelve ningún enlace ni código de acta.' });
        return res.status(200).json({ ok: true, categoria: categoriaDiagnostico, jornada: jornadaDiagnostico, etapas: etapasDiagnostico });
      }
      const codActaDiagnostico = String(conActa.codacta || conActa.cod_acta || conActa.id_acta || conActa.codigo_acta || '').trim();
      const urlRawDiagnostico = String(conActa.url_partido || conActa.url_acta || conActa.enlace_acta || conActa.url_ficha || '').trim();
      const urlActaDiagnostico = urlRawDiagnostico
        ? (urlRawDiagnostico.startsWith('http') ? urlRawDiagnostico : new URL(urlRawDiagnostico, 'https://competiciones.ffcv.es').toString())
        : 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=' + encodeURIComponent(codActaDiagnostico);
      const localDiagnostico = String(conActa.local || conActa.equipo_local || conActa.nombre_equipo_local || '').trim();
      const visitanteDiagnostico = String(conActa.visitante || conActa.equipo_visitante || conActa.nombre_equipo_visitante || '').trim();
      const descargaDiagnostico = await fetchActaHtmlFfcv(urlActaDiagnostico, localDiagnostico, visitanteDiagnostico);
      const lecturaDiagnostico = extraerActaCompletaFfcv(descargaDiagnostico.html, localDiagnostico, visitanteDiagnostico);
      etapasDiagnostico.push({
        paso: 'acta',
        ok: true,
        codigoActa: codActaDiagnostico || '',
        origen: descargaDiagnostico.diagnostico?.origen || '',
        equiposCoinciden: Boolean(descargaDiagnostico.diagnostico?.coincideLocal && descargaDiagnostico.diagnostico?.coincideVisitante),
        marcadorLeido: lecturaDiagnostico.resultado || '',
        golesDetectados: (lecturaDiagnostico.goleadores?.local?.length || 0) + (lecturaDiagnostico.goleadores?.visitante?.length || 0),
        jugadoresLocal: lecturaDiagnostico.recuento?.local || 0,
        jugadoresVisitante: lecturaDiagnostico.recuento?.visitante || 0,
        motivo: lecturaDiagnostico.motivo || ''
      });
      return res.status(200).json({
        ok: true,
        categoria: categoriaDiagnostico,
        jornada: jornadaDiagnostico,
        temporada: codigosDiagnostico.temporadaTexto,
        competicion: codigosDiagnostico.competicionTexto,
        grupo: codigosDiagnostico.grupoTexto,
        etapas: etapasDiagnostico
      });
    } catch (errorDiagnostico) {
      etapasDiagnostico.push({
        paso: 'error',
        ok: false,
        mensaje: errorDiagnostico?.message || 'Error desconocido consultando FFCV.'
      });
      return res.status(502).json({
        ok: false,
        categoria: categoriaDiagnostico,
        jornada: jornadaDiagnostico,
        etapas: etapasDiagnostico
      });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  try {
    if (req.body?.modo === 'resultados-liga') {
      const resultado = await leerResultadosJornadaFfcv(req.body);
      return res.status(200).json({ ok: true, ...resultado });
    }
    if (req.body?.modo === 'historial-deportivo-liga') {
      const categoriaHistorial = String(req.body?.categoria || '').trim();
      const jornadasHistorial = Array.isArray(req.body?.jornadas)
        ? [...new Set(req.body.jornadas.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 40))].sort((a, b) => a - b)
        : [];
      if (!categoriaHistorial || !jornadasHistorial.length || jornadasHistorial.length > 3) {
        return res.status(400).json({
          ok: false,
          error: 'Indica una categoría y un bloque de entre 1 y 3 jornadas.'
        });
      }
      const resultadoHistorial = await leerResultadosJornadaFfcv({
        categoria: categoriaHistorial,
        jornadas: jornadasHistorial,
        soloAltamira: false
      });
      const partidosHistorial = (resultadoHistorial.jornadas || []).flatMap(item => item.partidos || []);
      return res.status(200).json({
        ok: true,
        modo: 'historial-deportivo-liga',
        categoria: categoriaHistorial,
        temporada: resultadoHistorial.codigos?.temporadaTexto || '',
        competicion: resultadoHistorial.codigos?.competicionTexto || '',
        grupo: resultadoHistorial.codigos?.grupoTexto || '',
        jornadas: resultadoHistorial.jornadas || [],
        resumen: {
          jornadasSolicitadas: jornadasHistorial,
          partidosEncontrados: partidosHistorial.length,
          actasConPlantilla: partidosHistorial.filter(p => p.actaLocal || p.actaVisitante).length,
          actasConGoles: partidosHistorial.filter(p => p.goleadores).length,
          erroresActas: resultadoHistorial.debugActas?.errores || []
        },
        fuente: 'FFCV · API oficial de competición y actas'
      });
    }
    const { url, categoria = 'Benjamín ♂' } = req.body || {};
    if (!url || typeof url !== 'string' || !url.startsWith('https://ffcv.es/')) {
      return res.status(400).json({ ok: false, error: 'URL de FFCV no válida' });
    }

    const codEquipoMatch = /[?&]cod_equipo=(\d+)/i.exec(url);
    const claveCategoriaSolicitada = obtenerClaveCategoriaResultados(categoria);
    const codigoEquipoEsperado = FFCV_RESULTADOS_CATEGORIAS[claveCategoriaSolicitada]?.equipoCodigo || '';
    if (!codEquipoMatch || codEquipoMatch[1] !== codigoEquipoEsperado) {
      return res.status(400).json({
        ok: false,
        error: `El equipo FFCV ${codEquipoMatch?.[1] || 'sin código'} no corresponde a la categoría ${categoria}.`
      });
    }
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

        // La fecha pasada solo habilita la revisión semanal; no confirma que se haya jugado.
        // Solo un marcador real de FFCV (o descanso oficial) mueve el encuentro a Marcadores.
        const estado = resultadoReal || item.esDescanso ? 'jugados' : 'por-jugar';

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

    // Cada equipo utiliza exclusivamente su propio calendario de respaldo.
    // Benjamín no tiene una captura independiente validada: en ese caso se
    // devuelven solo los encuentros realmente detectados en FFCV.
    const calendarioBaseCategoria = obtenerCalendarioBaseCategoria(codEquipoMatch?.[1]);
    let partidosFinales = calendarioBaseCategoria.length
      ? combinarConCalendarioBase(calendarioBaseCategoria, partidos, categoria, urlExitosa)
      : partidos;

    // La ficha del equipo puede exigir inicio de sesión aunque el API oficial de
    // resultados siga disponible. En ese caso descubrimos los codActa desde el
    // selector oficial de competición/grupo y recuperamos solo las jornadas pasadas
    // del Altamira, sin descargar las actas de todos los equipos del grupo.
    let recuperacionOficial = { jornadasConsultadas: [], partidosConActa: 0, actasConPlantilla: 0, error: '' };
    try {
      const jornadasPasadas = obtenerJornadasPasadasCategoria(categoria);
      if (jornadasPasadas.length) {
        const datosOficiales = await leerResultadosJornadaFfcv({
          categoria, jornadas: jornadasPasadas, soloAltamira: true
        });
        const codigoAltamira = String(FFCV_RESULTADOS_CATEGORIAS[obtenerClaveCategoriaResultados(categoria)]?.equipoCodigo || '');
        const oficiales = (datosOficiales.jornadas || []).flatMap(j => j.partidos || [])
          .filter(p => String(p.codEquipoLocal || '') === codigoAltamira || String(p.codEquipoVisitante || '') === codigoAltamira);
        const porJornada = new Map(oficiales.map(p => [Number(p.jornada), p]));
        partidosFinales = partidosFinales.map(previo => {
          const jornada = Number(previo.jornada || /_j(\\d+)/i.exec(String(previo.id || ''))?.[1]);
          const oficial = porJornada.get(jornada);
          if (!oficial) return previo;
          const altamiraLocal = String(oficial.codEquipoLocal || '') === codigoAltamira;
          const altamiraVisitante = String(oficial.codEquipoVisitante || '') === codigoAltamira;
          if (!altamiraLocal && !altamiraVisitante) return previo;
          const rivalOficial = altamiraLocal ? oficial.visitante : oficial.local;
          const condicionOficial = altamiraLocal ? 'Local' : 'Visitante';
          return {
            ...previo,
            rival: rivalOficial || previo.rival,
            condicion: condicionOficial,
            fecha: oficial.fecha || previo.fecha,
            resultado: oficial.resultado || previo.resultado || '',
            estado: oficial.resultado || previo.resultado ? 'jugados' : previo.estado,
            codActa: oficial.codActa || previo.codActa || '',
            urlPartido: oficial.urlPartido || previo.urlPartido || '',
            actaLocal: oficial.actaLocal || previo.actaLocal || null,
            actaVisitante: oficial.actaVisitante || previo.actaVisitante || null,
            goleadores: oficial.goleadores || previo.goleadores || null,
            ...(oficial.fuenteActa ? { fuenteActa: oficial.fuenteActa } : {})
          };
        });
        recuperacionOficial = {
          jornadasConsultadas: jornadasPasadas,
          partidosConActa: oficiales.length,
          actasConPlantilla: oficiales.filter(p => p.actaLocal || p.actaVisitante).length,
          error: ''
        };
      }
    } catch (errorRecuperacion) {
      recuperacionOficial.error = errorRecuperacion?.message || 'No se pudo consultar el API oficial de resultados.';
    }
    console.log('[recuperacion-actas-ffcv]', JSON.stringify({ categoria, ...recuperacionOficial }));

    // Segundo intento: enlaces directos que ya estuvieran archivados en el calendario.
    const lecturaActasFfcv = await consultarActasDirectasFfcv(partidosFinales, categoria);
    partidosFinales = lecturaActasFfcv.partidos;
    console.log('[actas-ffcv]', JSON.stringify({
      categoria,
      recuperacionOficial,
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
        codigoEquipo: codEquipoMatch?.[1] || '',
        partidosDetectadosFfcv: partidos.length,
        partidosDevueltos: partidosFinales.length,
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
