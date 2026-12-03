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
  return resp.text();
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
  '27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SAYAY FREIRE, LUCA', posicion: 'Portero/a', dorsal: '73', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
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
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada · Jornada 3',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ G...', posicion: 'Portero/a', dorsal: '11', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'HERRERO ANGEL, ...', posicion: 'Alas', dorsal: '4', foto: '' },
        { nombre: 'ACERO BENIT...', posicion: 'Cierre', dorsal: '7', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'LAZARO FERNAN...', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'PEREZ PASCUAL,...', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'FERNANDEZ CALZ...', posicion: 'Pivot', dorsal: '2', foto: '' },
        { nombre: 'RODRIGUEZ BURD...', posicion: 'Pivot', dorsal: '6', foto: '' },
        { nombre: 'ZABALA ABAD, C...', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'CHITA, ADRIAN', posicion: 'Alas', dorsal: '19', foto: '' },
        { nombre: 'MORENO LOPEZ,...', posicion: 'Cierre', dorsal: '31', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'CLEMA...', posicion: 'Portero/a', dorsal: '1', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'BENITA DE PONTHI...', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'REINA MACIAN, ...', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'MENGÓ CORNEJ...', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'HERNÁNDEZ MA...', posicion: 'Pivot', dorsal: '20', foto: '' }
      ],
      suplentes: [
        { nombre: 'ZIELIKOV, R...', posicion: 'Portero/a', dorsal: '26', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'LÓPEZ SÁNCHEZ, ...', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'MILLER BRIA, AL...', posicion: 'Alas', dorsal: '24', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    }
  },
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada · Jornada 1',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ G...', posicion: 'Portero/a', dorsal: '18', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'HERRERO AN...', posicion: 'Pivot', dorsal: '4', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'ACERO BENITEZ, ...', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'LAZARO FERNAN...', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'PEREZ PASCUAL,...', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'RODRIGUEZ BURD...', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'ZABALA ABAD, C...', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'CHITA, ADRIAN', posicion: 'Pivot', dorsal: '19', foto: '' },
        { nombre: 'MORENO LOPEZ,...', posicion: 'Cierre', dorsal: '31', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'ARRIBAS S...', posicion: 'Portero/a', dorsal: '21', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'FRANCES BOLU...', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'ELVIAS FAYOS, A...', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'VALIENTE SA...', posicion: 'Alas', dorsal: '19', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'GARCIA GAONA, ...', posicion: 'Pivot', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'FABREGAT MILLET...', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'FLORES VACA, EL...', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'DIMITROV, PLAM...', posicion: 'Pivot', dorsal: '9', foto: '' },
        { nombre: 'VASQUEZ LANCH...', posicion: 'Cierre', dorsal: '18', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MERCADER BAUDES, M...', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  }
};

const ACTAS_VALENTA_CAPTURAS_FFCV = {
  '25/10/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    resultado: '1 - 5',
    goleadores: {
      local: [
        { nombre: 'Y. Molina', minutos: "5'" },
        { nombre: 'G. Gonzalez', minutos: "6'" },
        { nombre: 'A.', minutos: "10'" },
        { nombre: 'Martinez', minutos: "16'" },
        { nombre: 'C. Lorenzo', minutos: "25'" }
      ],
      visitante: [
        { nombre: 'A. Londoño', minutos: "22'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'ESPARZA PA...', posicion: 'Portero/a', dorsal: '7', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'BELMONTE Á...', posicion: 'Pivot', dorsal: '9', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'BORT GIL, LORE...', posicion: 'Cierre', dorsal: '20', foto: '' },
        { nombre: 'PERALES BLASC...', posicion: 'Alas', dorsal: '22', foto: '' },
        { nombre: 'MARTINEZ HERN...', posicion: 'Alas', dorsal: '23', foto: '' }
      ],
      suplentes: [
        { nombre: 'LORENZO ESTEBA...', posicion: '', dorsal: '2', foto: '' },
        { nombre: 'SANTAMARIA GAR...', posicion: '', dorsal: '4', foto: '' },
        { nombre: 'GONZALEZ VALE...', posicion: '', dorsal: '10', foto: '' },
        { nombre: 'MOLINA GALEAN...', posicion: '', dorsal: '11', foto: '' },
        { nombre: 'CASTRO RODRÍG...', posicion: '', dorsal: '19', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'RODRÍGUEZ VIGO, ALEJ...', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'GARCIA GARRIDO, GEM...', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA AS...', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'PONS ARAGO, M...', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, ...', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ,...', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'LONDOÑO G...', posicion: 'Alas', dorsal: '30', badge: 'C', badgeColor: '#f97316', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ ROD...', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ,...', posicion: 'Alas', dorsal: '11', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEB...', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '17/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '0 - 5',
    goleadores: {
      local: [],
      visitante: [
        { nombre: 'C.', minutos: "13'" },
        { nombre: 'Gonçalves', minutos: "19'" },
        { nombre: 'I.', minutos: "22'" },
        { nombre: 'Dahmani', minutos: "24'" },
        { nombre: 'M. Navarro', minutos: "29'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        {
          nombre: 'GARCÍ...',
          posicion: 'Portero/a',
          dorsal: '15',
          badge: 'C · PT',
          badgeColor: '#f97316',
          foto: ''
        },
        { nombre: 'SALVADOR CHAPA...', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'PONS ARAGO, M...', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'ARRIBAS PELAEZ,...', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'ESPINOSA CRUZ,...', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        {
          nombre: 'VALCARCEL ...',
          posicion: 'Portero/a',
          dorsal: '1',
          badge: 'PT',
          badgeColor: '#06b6d4',
          foto: ''
        },
        { nombre: 'GONÇALVES CABA...', posicion: 'Alas', dorsal: '4', foto: '' },
        {
          nombre: 'FLORES CÓR...',
          posicion: 'Cierre',
          dorsal: '7',
          badge: 'C',
          badgeColor: '#f97316',
          foto: ''
        },
        { nombre: 'NAVARRO ARTERO...', posicion: 'Pivot', dorsal: '8', foto: '' },
        { nombre: 'GARCÍA PARRA, ...', posicion: 'Alas', dorsal: '20', foto: '' }
      ],
      suplentes: [
        { nombre: 'SANCHEZ FRANCO...', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'DAHMANI ASSOU...', posicion: 'Alas', dorsal: '17', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'CASTRO HERNÁNDEZ, P...', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    }
  },
  '31/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '3 - 0',
    goleadores: {
      local: [
        { nombre: 'B. Minguez', minutos: "1'" },
        { nombre: 'A. Espinosa', minutos: "32'" },
        { nombre: 'W. Gutierrez', minutos: "35'" }
      ],
      visitante: []
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA AS...', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VAL...', posicion: 'Cierre', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, ...', posicion: 'Alas', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ,...', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'LONDOÑO GONZ...', posicion: 'Pivot', dorsal: '30', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ ROD...', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ,...', posicion: 'Pivot', dorsal: '11', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'RAMIRE...', posicion: 'Portero/a', dorsal: '1', badge: 'C · PT', badgeColor: '#f97316', foto: '' },
        { nombre: 'SOLARTE NUÑOZ, ...', posicion: 'Cierre', dorsal: '4', foto: '' },
        { nombre: 'MARADIAGA MAN...', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'ORTIZ MUÑOZ, B...', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'GOMEZ MUÑOZ, ...', posicion: 'Pivot', dorsal: '15', foto: '' }
      ],
      suplentes: [
        { nombre: 'MUÑOZ CERON, M...', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'BRAVO GOLONDRI...', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'CAIZA MORENO, ...', posicion: 'Pivot', dorsal: '16', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'VIDAL SANCHEZ, JESUS ...', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'DIEZ MORENO, ALVARO', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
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
  }
};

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
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 6,
    id: 'ffcv_28929097_alevin_j6',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '10:00',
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
    hora: '18:00',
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
    hora: '10:45',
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
    hora: '09:00',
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
    hora: '10:45',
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
    hora: '09:00',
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
    hora: '11:15',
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
    hora: '10:45',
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
    hora: '18:00',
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
    hora: '10:45',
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
    hora: '18:00',
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMaps('Colegio Agustinos Pista 2'),
    resultado: ''
  },
  {
    jornada: 17,
    id: 'ffcv_28929097_alevin_j17',
    categoria: 'Alevín ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Local',
    fecha: '10/04/2027',
    hora: '10:45',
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
    hora: '10:45',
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
    hora: '09:00',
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
    hora: '10:45',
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
    hora: '18:00',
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
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  }
];

const PARTIDOS_JUVENIL_CAPTURAS_FFCV = [
  {
    jornada: 1,
    id: 'ffcv_905540140_juv_j1',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'San José de Calasanz',
    condicion: 'Visitante',
    fecha: '18/09/2026',
    hora: '',
    pabellon: 'Pabellón Deportivo San Jose de Calasanz',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo San Jose de Calasanz'),
    resultado: '0 - 0'
  },
  {
    jornada: 2,
    id: 'ffcv_905540140_juv_j2',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '26/09/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: 'Descansa'
  },
  {
    jornada: 3,
    id: 'ffcv_905540140_juv_j3',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'A.D.C.B. Anabel Medina',
    condicion: 'Visitante',
    fecha: '04/10/2026',
    hora: '',
    pabellon: 'Pabellón Deportivo Anabel Medina Torrent',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo Anabel Medina Torrent'),
    resultado: '0 - 0'
  },
  {
    jornada: 4,
    id: 'ffcv_905540140_juv_j4',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: 'C.F.S. San Jose',
    condicion: 'Local',
    fecha: '17/10/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: '0 - 0'
  },
  {
    jornada: 5,
    id: 'ffcv_905540140_juv_j5',
    categoria: 'Juvenil ♂',
    estado: 'jugados',
    rival: "C.D.F.B. L'Eliana 'A'",
    condicion: 'Local',
    fecha: '24/10/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: '0 - 0'
  },
  {
    jornada: 6,
    id: 'ffcv_905540140_juv_j6',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "Alzira FS 'A'",
    condicion: 'Visitante',
    fecha: '15/11/2026',
    hora: '19:15',
    pabellon: "Palau D'Esport de Alzira",
    urlMapa: construirUrlGoogleMaps("Palau D'Esport de Alzira"),
    resultado: ''
  },
  {
    jornada: 7,
    id: 'ffcv_905540140_juv_j7',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D. Sagrada Familia',
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '17:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 8,
    id: 'ffcv_905540140_juv_j8',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.F.S. La Higuera',
    condicion: 'Visitante',
    fecha: '14/11/2026',
    hora: '17:30',
    pabellon: 'Pabellón Mpal. Fuente la Higuera',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Fuente la Higuera'),
    resultado: ''
  },
  {
    jornada: 9,
    id: 'ffcv_905540140_juv_j9',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Local',
    fecha: '21/11/2026',
    hora: '17:30',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada'),
    resultado: ''
  },
  {
    jornada: 10,
    id: 'ffcv_905540140_juv_j10',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "CD Juan Comenius 'A'",
    condicion: 'Visitante',
    fecha: '28/11/2026',
    hora: '10:15',
    pabellon: 'Pista Colegio Publico Juan Comenius Pabellon',
    urlMapa: construirUrlGoogleMaps('Pista Colegio Publico Juan Comenius Pabellon'),
    resultado: ''
  },
  {
    jornada: 11,
    id: 'ffcv_905540140_juv_j11',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D.B. Alginet',
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 12,
    id: 'ffcv_905540140_juv_j12',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D.E.F.B. Picassent 'A'",
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '18:00',
    pabellon: 'Polideportivo Mpal. de Picassent Pista Futbol Sala',
    urlMapa: construirUrlGoogleMaps('Polideportivo Mpal. de Picassent Pista Futbol Sala'),
    resultado: ''
  },
  {
    jornada: 13,
    id: 'ffcv_905540140_juv_j13',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "A.C.D.S. Santo Domingo Savio 'A'",
    condicion: 'Local',
    fecha: '09/01/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 14,
    id: 'ffcv_905540140_juv_j14',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D. San Carlos Carcaixent',
    condicion: 'Visitante',
    fecha: '17/01/2027',
    hora: '17:30',
    pabellon: "Pabellón Deportivo D'esports-Carcaixent",
    urlMapa: construirUrlGoogleMaps("Pabellón Deportivo D'esports-Carcaixent"),
    resultado: ''
  },
  {
    jornada: 15,
    id: 'ffcv_905540140_juv_j15',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "A.C.D.S. Santo Domingo Savio 'A'",
    condicion: 'Local',
    fecha: '23/01/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 16,
    id: 'ffcv_905540140_juv_j16',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D.B. Alginet',
    condicion: 'Local',
    fecha: '30/01/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 17,
    id: 'ffcv_905540140_juv_j17',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. El Pilar 'A'",
    condicion: 'Visitante',
    fecha: '06/02/2027',
    hora: '16:00',
    pabellon: 'Pabellón Deportivo Mpal. Bovalar (pista azul)',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo Mpal. Bovalar (pista azul)'),
    resultado: ''
  },
  {
    jornada: 18,
    id: 'ffcv_905540140_juv_j18',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D.E.F.B. Picassent 'A'",
    condicion: 'Local',
    fecha: '13/02/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 19,
    id: 'ffcv_905540140_juv_j19',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Sueca 'A'",
    condicion: 'Visitante',
    fecha: '20/02/2027',
    hora: '18:00',
    pabellon: 'Pabellón Deportivo Mpal. de Sueca',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo Mpal. de Sueca'),
    resultado: ''
  },
  {
    jornada: 20,
    id: 'ffcv_905540140_juv_j20',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Massanassa 'A'",
    condicion: 'Visitante',
    fecha: '28/02/2027',
    hora: '18:00',
    pabellon: 'Pabellón Mpal. de Massanassa',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. de Massanassa'),
    resultado: ''
  },
  {
    jornada: 21,
    id: 'ffcv_905540140_juv_j21',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. El Pilar 'A'",
    condicion: 'Local',
    fecha: '06/03/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 22,
    id: 'ffcv_905540140_juv_j22',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Corbera 'A'",
    condicion: 'Visitante',
    fecha: '13/03/2027',
    hora: '17:30',
    pabellon: 'Pabellón Mpal. de Corbera',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. de Corbera'),
    resultado: ''
  },
  {
    jornada: 23,
    id: 'ffcv_905540140_juv_j23',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Sueca 'A'",
    condicion: 'Local',
    fecha: '03/04/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 24,
    id: 'ffcv_905540140_juv_j24',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D. San Carlos Carcaixent',
    condicion: 'Visitante',
    fecha: '10/04/2027',
    hora: '17:30',
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMaps('Colegio Inmaculado Corazón de María A'),
    resultado: ''
  },
  {
    jornada: 25,
    id: 'ffcv_905540140_juv_j25',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.F.S. Massanassa 'A'",
    condicion: 'Local',
    fecha: '17/04/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 26,
    id: 'ffcv_905540140_juv_j26',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "C.D. Corbera 'A'",
    condicion: 'Visitante',
    fecha: '24/04/2027',
    hora: '17:30',
    pabellon: 'CEIP José Soto Micó',
    urlMapa: construirUrlGoogleMaps('CEIP José Soto Micó'),
    resultado: ''
  },
  {
    jornada: 27,
    id: 'ffcv_905540140_juv_j27',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: "Alzira FS 'A'",
    condicion: 'Local',
    fecha: '01/05/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 28,
    id: 'ffcv_905540140_juv_j28',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.F.S. Algemesí',
    condicion: 'Visitante',
    fecha: '08/05/2027',
    hora: '17:30',
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMaps('Pavelló Covert 9 de Octubre Algemesi'),
    resultado: ''
  },
  {
    jornada: 29,
    id: 'ffcv_905540140_juv_j29',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.F.S. La Higuera',
    condicion: 'Local',
    fecha: '15/05/2027',
    hora: '17:30',
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMaps('CEIP El Baladre Pista 1'),
    resultado: ''
  },
  {
    jornada: 30,
    id: 'ffcv_905540140_juv_j30',
    categoria: 'Juvenil ♂',
    estado: 'por-jugar',
    rival: 'C.D. Montesa',
    condicion: 'Visitante',
    fecha: '22/05/2027',
    hora: '17:30',
    pabellon: 'Pabellón Deportivo Mpal. La Rutga',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo Mpal. La Rutga'),
    resultado: ''
  }
];

const PARTIDOS_VALENTA_CAPTURAS_FFCV = [
  {
    jornada: 1,
    id: 'ffcv_26848_valenta_j1',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Colegio Sagrada Familia',
    condicion: 'Local',
    fecha: '03/10/2026',
    hora: '',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: '3 - 2'
  },
  {
    jornada: 2,
    id: 'ffcv_26848_valenta_j2',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: 'Colegio Maristas Cullera',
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
    hora: '10:30',
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Alfafar SUMA'),
    resultado: '1 - 5'
  },
  {
    jornada: 6,
    id: 'ffcv_26848_valenta_j6',
    categoria: 'Promoción Valenta ♀',
    estado: 'jugados',
    rival: "C.F.S. L'Olleria La Vall d'Albaida 'A'",
    condicion: 'Local',
    fecha: '31/10/2026',
    hora: '11:30',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: '3 - 0'
  },
  {
    jornada: 7,
    id: 'ffcv_26848_valenta_j7',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "C.F.S. Algemesí 'A'",
    condicion: 'Visitante',
    fecha: '08/11/2026',
    hora: '12:00',
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMaps('Pavelló Covert 9 de Octubre Algemesi'),
    resultado: ''
  },
  {
    jornada: 8,
    id: 'ffcv_26848_valenta_j8',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "C.F.S. Alfafar 'A'",
    condicion: 'Visitante',
    fecha: '22/11/2026',
    hora: '10:30',
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Alfafar SUMA'),
    resultado: ''
  },
  {
    jornada: 9,
    id: 'ffcv_26848_valenta_j9',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "C.F.S. Algemesí 'A'",
    condicion: 'Local',
    fecha: '28/11/2026',
    hora: '11:30',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: ''
  },
  {
    jornada: 10,
    id: 'ffcv_26848_valenta_j10',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "C.F.S. Aliança Quart de Poblet 'A'",
    condicion: 'Visitante',
    fecha: '05/12/2026',
    hora: '12:00',
    pabellon: 'Pabellón Constitución',
    urlMapa: construirUrlGoogleMaps('Pabellón Constitución'),
    resultado: ''
  },
  {
    jornada: 11,
    id: 'ffcv_26848_valenta_j11',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: 'Colegio Maristas Cullera',
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '11:30',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: ''
  },
  {
    jornada: 12,
    id: 'ffcv_26848_valenta_j12',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: "L'Olleria C.F. 'A'",
    condicion: 'Visitante',
    fecha: '20/12/2026',
    hora: '11:00',
    pabellon: 'Pabellón Deportivo La Solana',
    urlMapa: construirUrlGoogleMaps('Pabellón Deportivo La Solana'),
    resultado: ''
  },
  {
    jornada: 13,
    id: 'ffcv_26848_valenta_j13',
    categoria: 'Promoción Valenta ♀',
    estado: 'por-jugar',
    rival: 'Colegio Sagrada Familia',
    condicion: 'Local',
    fecha: '09/01/2027',
    hora: '11:30',
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMaps('Pabellón Mpal. Vicent Martí "Galán" Picanya'),
    resultado: ''
  }
];

function esCategoriaAlevin(categoria) {
  const norm = normalizarClave(categoria);
  return norm.includes('alevin');
}

function esCategoriaJuvenil(categoria) {
  const norm = normalizarClave(categoria);
  return norm.includes('juvenil');
}

function esCategoriaValenta(categoria) {
  const norm = normalizarClave(categoria);
  return norm.includes('valenta') || norm.includes('femenin');
}

function obtenerPartidosRespaldoPorCategoria(categoria) {
  if (esCategoriaAlevin(categoria)) {
    return PARTIDOS_ALEVIN_CAPTURAS_FFCV;
  }
  if (esCategoriaJuvenil(categoria)) {
    return PARTIDOS_JUVENIL_CAPTURAS_FFCV;
  }
  if (esCategoriaValenta(categoria)) {
    return PARTIDOS_VALENTA_CAPTURAS_FFCV;
  }
  return [];
}

function enriquecerPartidosConCapturas(partidos, categoria) {
  const esValenta = esCategoriaValenta(categoria);
  const actasMap = esValenta ? ACTAS_VALENTA_CAPTURAS_FFCV : ACTAS_CAPTURAS_FFCV;

  return (partidos || []).map((pt) => {
    const fecha = String(pt.fecha || '').trim();
    const ubicCapt = UBICACIONES_CAPTURAS_FFCV[fecha];
    const actaCapt = actasMap[fecha];
    const pabellonLimpio = limpiarNombreInstalacion(pt.pabellon);

    const pabellonFinal =
      limpiarNombreInstalacion(actaCapt?.pabellon) ||
      pabellonLimpio ||
      limpiarNombreInstalacion(ubicCapt?.pabellon) ||
      String(pt.pabellon || '').trim();

    const urlMapaFinal = construirUrlGoogleMaps(
      pabellonFinal,
      pt.urlMapa || ubicCapt?.urlMapa || ''
    );

    const esDescanso =
      pt.condicion === 'Descanso' || String(pt.rival || '').toLowerCase() === 'descansa';

    const resultadoCapt =
      !esDescanso && /^\d+\s*-\s*\d+$/.test(String(actaCapt?.resultado || '').trim())
        ? String(actaCapt.resultado).trim()
        : '';

    const resultadoActual =
      !esDescanso && /^\d+\s*-\s*\d+$/.test(String(pt.resultado || '').trim())
        ? String(pt.resultado).trim()
        : '';

    const resultadoFinal = esDescanso ? 'Descansa' : resultadoCapt || resultadoActual || '';
    const estadoFinal =
      esDescanso || Boolean(resultadoFinal) || pt.estado === 'jugados'
        ? 'jugados'
        : 'por-jugar';

    return {
      ...pt,
      pabellon: pabellonFinal,
      urlMapa: urlMapaFinal,
      urlPartido: pt.urlPartido || actaCapt?.urlPartido || '',
      estado: estadoFinal,
      resultado: resultadoFinal,
      ...(actaCapt?.goleadores ? { goleadores: actaCapt.goleadores } : {}),
      actaLocal: estadoFinal === 'jugados' && !esDescanso ? (actaCapt?.actaLocal || pt.actaLocal || null) : null,
      actaVisitante:
        estadoFinal === 'jugados' && !esDescanso ? (actaCapt?.actaVisitante || pt.actaVisitante || null) : null
    };
  });
}

function parsearPartidosDesdeHtml(html, categoria, urlBase = '') {
  const sinScripts = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  const textoPlano = sinScripts
    .replace(/<\/(tr|td|th|li|div|p|h\d|a|span)>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();

  const encontrados = [];
  const vistos = new Set();

  const regexBloque =
    /([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\-\s]{2,45}?)\s+(?:vs\.?|[-–—])\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\-\s]{2,45}?)\s+(?:(\d{1,2}\s*-\s*\d{1,2})\s+)?(\d{2}\/\d{2}\/\d{4})(?:\s+(\d{1,2}:\d{2}))?/gi;

  let m;
  while ((m = regexBloque.exec(textoPlano)) !== null) {
    const eqA = m[1].trim();
    const eqB = m[2].trim();
    const marcador = m[3] ? m[3].replace(/\s+/g, '') : '';
    const fecha = m[4].trim();
    const hora = m[5] ? m[5].trim() : '';

    const esLocalClub = /altamira|picanya/i.test(eqA);
    const esVisitanteClub = /altamira|picanya/i.test(eqB);
    if (!esLocalClub && !esVisitanteClub) continue;

    const rival = esLocalClub ? eqB : eqA;
    const condicion = esLocalClub ? 'Local' : 'Visitante';
    const clave = `${fecha}_${rival}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);

    const extraFecha = extraerEnlacesPartidosCercaDeFecha(html, fecha, urlBase);
    const ubicCapt = UBICACIONES_CAPTURAS_FFCV[fecha];
    const pabellonDetectado =
      limpiarNombreInstalacion(extraFecha.pabellon) ||
      limpiarNombreInstalacion(ubicCapt?.pabellon) ||
      (condicion === 'Local'
        ? 'Polideportivo de Picanya Pista Techada'
        : 'Por confirmar (FFCV)');
    const urlMapaDetectado = construirUrlGoogleMaps(
      pabellonDetectado,
      extraFecha.urlMapa || ubicCapt?.urlMapa || ''
    );

    const marcadorFormateado = marcador ? marcador.replace('-', ' - ') : '';
    const esJugado = Boolean(marcadorFormateado);

    encontrados.push({
      id: `ffcv_${fecha.replace(/\//g, '')}_${normalizarClave(rival).replace(/[^a-z0-9]+/g, '_')}`,
      categoria: categoria || 'Benjamín ♂',
      estado: esJugado ? 'jugados' : 'por-jugar',
      rival,
      condicion,
      fecha,
      hora,
      pabellon: pabellonDetectado,
      urlMapa: urlMapaDetectado,
      urlPartido: extraFecha.urlPartido || '',
      resultado: esJugado ? marcadorFormateado : ''
    });
  }

  return {
    partidos: encontrados,
    textoMuestra: textoPlano.slice(0, 260),
    textoLength: textoPlano.length
  };
}

async function completarDetallesFichasPartido(partidos) {
  const lista = Array.isArray(partidos) ? partidos : [];
  const enriquecidos = [];

  for (const pt of lista) {
    let actual = { ...pt };
    const pabellonActual = limpiarNombreInstalacion(actual.pabellon);
    const necesitaFicha =
      Boolean(actual.urlPartido) &&
      (!pabellonActual ||
        /^por confirmar/i.test(pabellonActual) ||
        !actual.hora ||
        (!actual.resultado && actual.estado === 'jugados'));

    if (necesitaFicha) {
      try {
        const htmlFicha = await fetchHtmlFfcv(actual.urlPartido);
        const datosFicha = extraerDatosDeFichaPartidoHtml(htmlFicha);
        const pabellonFicha = limpiarNombreInstalacion(datosFicha.pabellon) || pabellonActual;
        const urlMapaFicha = construirUrlGoogleMaps(
          pabellonFicha,
          datosFicha.urlMapa || actual.urlMapa || ''
        );

        actual = {
          ...actual,
          pabellon: pabellonFicha || actual.pabellon,
          urlMapa: urlMapaFicha || actual.urlMapa,
          hora: actual.hora || datosFicha.hora || '',
          resultado:
            actual.resultado ||
            (actual.estado === 'jugados' ? datosFicha.resultado || '' : '')
        };
      } catch {
      }
    }

    const pabellonFinal = limpiarNombreInstalacion(actual.pabellon) || actual.pabellon;
    actual.pabellon = pabellonFinal;
    actual.urlMapa = construirUrlGoogleMaps(pabellonFinal, actual.urlMapa || '');
    enriquecidos.push(actual);
  }

  return enriquecidos;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  const { url, categoria } = req.body || {};
  const urlObjetivo = String(url || '').trim();
  const categoriaObjetivo = String(categoria || 'Benjamín ♂').trim();

  if (!urlObjetivo) {
    return res.status(400).json({ ok: false, error: 'Falta la URL de la FFCV' });
  }

  const candidatos = construirUrlsCandidatasFfcv(urlObjetivo);
  const intentos = [];
  let partidosExtraidos = [];

  for (const cand of candidatos) {
    try {
      const html = await fetchHtmlFfcv(cand);
      const parsed = parsearPartidosDesdeHtml(html, categoriaObjetivo, cand);
      intentos.push({
        url: cand,
        htmlLength: html.length,
        textoLength: parsed.textoLength,
        detectados: parsed.partidos.length,
        textoMuestra: parsed.textoMuestra
      });

      if (parsed.partidos.length > 0) {
        partidosExtraidos = parsed.partidos;
        break;
      }
    } catch (err) {
      intentos.push({
        url: cand,
        error: err?.message || 'Error al consultar FFCV'
      });
    }
  }

  const respaldoCategoria = obtenerPartidosRespaldoPorCategoria(categoriaObjetivo);
  if (partidosExtraidos.length === 0 && respaldoCategoria.length > 0) {
    partidosExtraidos = respaldoCategoria;
  }

  const partidosCompletos = await completarDetallesFichasPartido(partidosExtraidos);
  const partidosFinales = enriquecerPartidosConCapturas(partidosCompletos, categoriaObjetivo);

  return res.status(200).json({
    ok: true,
    categoria: categoriaObjetivo,
    partidos: partidosFinales,
    debug: {
      intentos
    }
  });
}
