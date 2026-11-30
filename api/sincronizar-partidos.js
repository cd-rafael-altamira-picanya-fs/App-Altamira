const URL_PARTIDO_J3_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577319#alineaciones';

const DIRECCIONES_POR_INSTALACION = {
  'polideportivo de picanya pista techada': '39.445978,-0.442227',
  'polideportivo municipal de picanya': '39.445978,-0.442227',
  'colegio publico juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'colegio público juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'c.d. juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'colegio salesianos san antonio abad pista 2':
    'Colegio Salesianos San Antonio Abad Pista 2, Valencia',
  'pabellon el vedat': 'Pabellón El Vedat, Torrent, Valencia',
  'pabellón el vedat': 'Pabellón El Vedat, Torrent, Valencia'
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

async function fetchHtmlFfcv(url) {
  const resp = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
      'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8'
    }
  });
  if (!resp.ok) {
    throw new Error(`FFCV respondió ${resp.status}`);
  }
  return resp.text();
}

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

  const patronInstalacion =
    /\b((?:Polideportivo(?:\s+Municipal)?|Pabell[oó]n(?:\s+Municipal)?|Colegio(?:\s+P[uú]blico)?|Col\.?|Poliesportiu|Pavell[oó]|Pista(?:\s+Techada)?|Campo(?:\s+Municipal)?|Complejo\s+Deportivo|Instalaci[oó]n)\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\-\s]{3,65})/i;

  let pabellon = '';
  for (const link of enlaces) {
    if (patronInstalacion.test(link.texto)) {
      pabellon = limpiarNombreInstalacion(link.texto);
      break;
    }
  }
  if (!pabellon) {
    const mPab = patronInstalacion.exec(limpio);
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

  const tramo = sinScripts.slice(Math.max(0, idx - 300), idx + 1800);
  const regexEnlace = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let urlPartido = '';
  let pabellon = '';
  let urlMapaCandidata = '';

  const patronInstalacion =
    /\b((?:Polideportivo(?:\s+Municipal)?|Pabell[oó]n(?:\s+Municipal)?|Colegio(?:\s+P[uú]blico)?|Col\.?|Poliesportiu|Pavell[oó]|Pista(?:\s+Techada)?|Campo(?:\s+Municipal)?|Complejo\s+Deportivo|Instalaci[oó]n)\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\-\s]{3,65})/i;

  let m;
  while ((m = regexEnlace.exec(tramo)) !== null) {
    const absUrl = resolverUrlAbsolutaFfcv(m[1], urlBase);
    const texto = limpiarTextoHtml(m[2]);

    if (!urlPartido && /partido\.php/i.test(absUrl)) {
      urlPartido = absUrl;
    }
    if (!pabellon && patronInstalacion.test(texto)) {
      pabellon = limpiarNombreInstalacion(texto);
      urlMapaCandidata = absUrl;
    }
  }

  const urlMapa = construirUrlGoogleMaps(pabellon, urlMapaCandidata);
  return { urlPartido, pabellon, urlMapa };
}

const UBICACIONES_CAPTURAS_FFCV = {
  '12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
  },
  '19/12/2026': {
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMaps('Colegio Publico Juan Comenius')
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
      ],
      plantillaGrupos: [
        {
          titulo: 'Guardametas',
          jugadores: [
            { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '23', foto: '' }
          ]
        },
        {
          titulo: 'Cierres',
          jugadores: [
            { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', foto: '' },
            { nombre: 'MORENO LOPEZ. GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
          ]
        },
        {
          titulo: 'Alas',
          jugadores: [
            { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
            { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
            { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' },
            { nombre: 'CHITA , ADRIAN', posicion: 'Alas', dorsal: '19', foto: '' }
          ]
        },
        {
          titulo: 'Pivots',
          jugadores: [
            { nombre: 'FERNANDEZ CALZADO, ADAY', posicion: 'Pivot', dorsal: '2', foto: '' },
            { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' },
            { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', foto: '' }
          ]
        },
        {
          titulo: 'Otros Técnicos',
          mostrarDorsal: false,
          jugadores: [
            { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Otros Técnicos', dorsal: '', foto: '' }
          ]
        },
        {
          titulo: 'Delegados',
          mostrarDorsal: false,
          jugadores: [
            { nombre: 'ANGEL LOZANO, JOSE ANGEL', posicion: 'Delegados', dorsal: '', foto: '' }
          ]
        }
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
      ],
      plantillaGrupos: [
        {
          titulo: 'Guardametas',
          jugadores: [
            { nombre: 'CLEMA...', posicion: 'Portero/a', dorsal: '1', foto: '' },
            { nombre: 'ZIELIKOV, R...', posicion: 'Portero/a', dorsal: '26', foto: '' }
          ]
        },
        {
          titulo: 'Cierres',
          jugadores: [
            { nombre: 'REINA MACIAN, ...', posicion: 'Cierre', dorsal: '10', foto: '' }
          ]
        },
        {
          titulo: 'Alas',
          jugadores: [
            { nombre: 'BENITA DE PONTHI...', posicion: 'Alas', dorsal: '8', foto: '' },
            { nombre: 'MENGÓ CORNEJ...', posicion: 'Alas', dorsal: '12', foto: '' },
            { nombre: 'LÓPEZ SÁNCHEZ, ...', posicion: 'Alas', dorsal: '6', foto: '' },
            { nombre: 'MILLER BRIA, AL...', posicion: 'Alas', dorsal: '24', foto: '' }
          ]
        },
        {
          titulo: 'Pivots',
          jugadores: [
            { nombre: 'HERNÁNDEZ MA...', posicion: 'Pivot', dorsal: '20', foto: '' }
          ]
        }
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
      ],
      plantillaGrupos: [
        {
          titulo: 'Guardametas',
          jugadores: [
            { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '23', foto: '' }
          ]
        },
        {
          titulo: 'Cierres',
          jugadores: [
            { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', foto: '' },
            { nombre: 'MORENO LOPEZ. GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
          ]
        },
        {
          titulo: 'Alas',
          jugadores: [
            { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
            { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
            { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' },
            { nombre: 'CHITA , ADRIAN', posicion: 'Alas', dorsal: '19', foto: '' }
          ]
        },
        {
          titulo: 'Pivots',
          jugadores: [
            { nombre: 'FERNANDEZ CALZADO, ADAY', posicion: 'Pivot', dorsal: '2', foto: '' },
            { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' },
            { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', foto: '' }
          ]
        },
        {
          titulo: 'Otros Técnicos',
          mostrarDorsal: false,
          jugadores: [
            { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Otros Técnicos', dorsal: '', foto: '' }
          ]
        },
        {
          titulo: 'Delegados',
          mostrarDorsal: false,
          jugadores: [
            { nombre: 'ANGEL LOZANO, JOSE ANGEL', posicion: 'Delegados', dorsal: '', foto: '' }
          ]
        }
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
      ],
      plantillaGrupos: [
        {
          titulo: 'Guardametas',
          jugadores: [
            { nombre: 'ARRIBAS SAEZ, JOSE', posicion: 'Portero/a', dorsal: '21', foto: '' }
          ]
        },
        {
          titulo: 'Cierres',
          jugadores: [
            { nombre: 'VASQUEZ LANCHE, LUCAS JAVIER', posicion: 'Cierre', dorsal: '18', foto: '' }
          ]
        },
        {
          titulo: 'Alas',
          jugadores: [
            { nombre: 'DIMITROV , PLAMEN PLAMENOV', posicion: 'Alas', dorsal: '9', foto: '' },
            { nombre: 'ELVIAS FAYOS, ALEJANDRA', posicion: 'Alas', dorsal: '12', foto: '' }
          ]
        },
        {
          titulo: 'Pivots',
          jugadores: [
            { nombre: 'FABREGAT MILLET, DANIEL', posicion: 'Pivot', dorsal: '7', foto: '' }
          ]
        },
        {
          titulo: 'Sin posición',
          jugadores: [
            { nombre: 'FLORES VACA, ELIAS', posicion: 'Sin posición', dorsal: '8', foto: '' },
            { nombre: 'FRANCES BOLUMAR, PAULA', posicion: 'Sin posición', dorsal: '10', foto: '' },
            { nombre: 'VALIENTE SANZ, VICENT', posicion: 'Sin posición', dorsal: '19', foto: '' },
            { nombre: 'GARCIA GAONA, MATEO', posicion: 'Sin posición', dorsal: '22', foto: '' }
          ]
        },
        {
          titulo: 'Delegados',
          mostrarDorsal: false,
          jugadores: [
            { nombre: 'MERCADER BAUDES, MANUEL', posicion: 'Delegados', dorsal: '', foto: '' }
          ]
        }
      ]
    }
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  try {
    const { url, categoria = 'Benjamín ♂' } = req.body || {};
    if (!url || typeof url !== 'string' || !url.startsWith('https://ffcv.es/')) {
      return res.status(400).json({ ok: false, error: 'URL de FFCV no válida' });
    }

    const html = await fetchHtmlFfcv(url);
    const textoPlano = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<\/(tr|div|p|li|td|th|h\d)>/gi, ' | ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const bloques = textoPlano.split('|').map((s) => s.trim()).filter(Boolean);
    const candidatos = [];
    const fechasVistas = new Set();
    const regexFecha = /(\d{2}\/\d{2}\/\d{4})/;
    const regexResultado = /\b(\d{1,2})\s*-\s*(\d{1,2})\b/;
    const regexHora = /\b([01]?\d|2[0-3]):([0-5]\d)\b/;

    for (let i = 0; i < bloques.length; i += 1) {
      const mFecha = regexFecha.exec(bloques[i]);
      if (!mFecha) continue;

      const fechaStr = mFecha[1];
      if (fechasVistas.has(fechaStr)) continue;
      fechasVistas.add(fechaStr);

      const ventana = bloques.slice(i, i + 10).join(' ');
      const mRes = regexResultado.exec(ventana);
      const mHora = regexHora.exec(ventana);

      const esDescanso = /descans/i.test(ventana);
      const rivalMatch = /(?:vs\.?|contra|-)\s*([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\s&-]{3,45})/i.exec(ventana);
      const rival = esDescanso ? 'Descansa' : rivalMatch ? rivalMatch[1].trim() : '';

      const condicion = esDescanso
        ? 'Descanso'
        : /visitante/i.test(ventana)
        ? 'Visitante'
        : 'Local';

      const jornadaMatch = /jornada\s*(\d+)/i.exec(ventana);
      const jornadaNum = jornadaMatch ? jornadaMatch[1] : String(candidatos.length + 1);
      const actaExtra = ACTAS_CAPTURAS_FFCV[fechaStr] || null;
      const ubicExtra = UBICACIONES_CAPTURAS_FFCV[fechaStr] || null;
      const enlacesCerca = extraerEnlacesPartidosCercaDeFecha(html, fechaStr, url);

      candidatos.push({
        id: `ffcv_${String(categoria).toLowerCase().replace(/[^a-z0-9]+/g, '_')}_j${jornadaNum}`,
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

        if (!pabellonDetectado && !item.esDescanso && urlPartidoFinal) {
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

        const estado = resultadoReal ? 'jugados' : 'por-jugar';

        const pabellonFinal =
          pabellonDetectado ||
          (item.esDescanso
            ? `Jornada ${item.jornadaNum} · Descansa`
            : `Por confirmar (FFCV · Jornada ${item.jornadaNum})`);

        const urlMapaFinal = construirUrlGoogleMaps(pabellonFinal, urlMapaDetectada);

        return {
          id: item.id,
          categoria: item.categoria,
          estado,
          ...(item.rival ? { rival: item.rival } : {}),
          condicion: item.condicion,
          fecha: item.fecha,
          hora: horaDetectada,
          pabellon: pabellonFinal,
          urlMapa: urlMapaFinal,
          resultado: resultadoReal,
          urlPartido: urlPartidoFinal,
          actaLocal: estado === 'jugados' ? item.actaExtra?.actaLocal || null : null,
          actaVisitante: estado === 'jugados' ? item.actaExtra?.actaVisitante || null : null
        };
      })
    );

    return res.status(200).json({ ok: true, partidos });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Error al leer FFCV' });
  }
}
