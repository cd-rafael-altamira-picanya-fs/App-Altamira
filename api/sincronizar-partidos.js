const URL_PARTIDO_J3_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577319#alineaciones';

// Diccionario por NOMBRE DE INSTALACIÓN (no por fecha): si aparece el colegio/pabellón,
// se usa su dirección/coordenadas exactas automáticamente para cualquier jornada.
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
    urlPartido: URL_PARTIDO_J3_FFCV
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada · Jornada 3',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV
  },
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada · Jornada 1',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV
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

    // Consulta en paralelo las fichas de partido (partido.php) que aún no tengan pabellón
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
            // Si falla una ficha concreta, continuamos sin bloquear la sincronización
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
