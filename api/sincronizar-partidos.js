const URL_PARTIDO_J3_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577319#alineaciones';

const COORDENADAS_PABELLONES_FFCV = {
  'polideportivo de picanya pista techada': '39.445978,-0.442227',
  'polideportivo municipal de picanya': '39.445978,-0.442227',
  'colegio salesianos san antonio abad pista 2':
    'Colegio Salesianos San Antonio Abad Pista 2, Valencia',
  'pabellon el vedat': 'Pabellón El Vedat, Torrent, Valencia',
  'pabellón el vedat': 'Pabellón El Vedat, Torrent, Valencia'
};

function limpiarNombreInstalacion(raw) {
  let texto = String(raw || '').trim();
  if (!texto) return '';
  texto = texto.replace(/^por confirmar\s*\([^)]*\)\s*/i, '').trim();
  texto = texto.replace(/·\s*jornada\s*\d+.*$/i, '').trim();
  texto = texto.replace(/^\(?\s*ffcv\s*·\s*jornada\s*\d+\s*\)?$/i, '').trim();
  if (/^por confirmar$/i.test(texto)) return '';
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

  const clave = nombreInstalacion
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [patron, destino] of Object.entries(COORDENADAS_PABELLONES_FFCV)) {
    const patronNorm = patron
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (clave === patronNorm || clave.includes(patronNorm) || patronNorm.includes(clave)) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}`;
    }
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${nombreInstalacion}, Valencia`
  )}`;
}

function extraerPabellonYEnlaceDeHtml(html, fechaStr) {
  const sinScripts = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  const idxFecha = sinScripts.indexOf(fechaStr);
  if (idxFecha === -1) return { pabellon: '', urlMapa: '' };

  const tramoHtml = sinScripts.slice(Math.max(0, idxFecha - 250), idxFecha + 1800);

  const enlaces = [];
  const regexEnlace = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let mLink;
  while ((mLink = regexEnlace.exec(tramoHtml)) !== null) {
    const href = String(mLink[1] || '').trim();
    const textoEnlace = String(mLink[2] || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (textoEnlace) {
      enlaces.push({ href, texto: textoEnlace });
    }
  }

  const patronInstalacion =
    /\b((?:Polideportivo(?:\s+Municipal)?|Pabell[oó]n(?:\s+Municipal)?|Colegio|Col\.?|Poliesportiu|Pavell[oó]|Pista(?:\s+Techada)?|Campo(?:\s+Municipal)?|Complejo\s+Deportivo|Instalaci[oó]n)\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\-\s]{3,65})/i;

  for (const link of enlaces) {
    if (patronInstalacion.test(link.texto)) {
      const pabellon = limpiarNombreInstalacion(link.texto);
      const urlMapa = construirUrlGoogleMaps(pabellon, link.href);
      return { pabellon, urlMapa };
    }
  }

  const textoTramo = tramoHtml
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const mPabellon = patronInstalacion.exec(textoTramo);
  if (mPabellon) {
    const pabellon = limpiarNombreInstalacion(mPabellon[1]);
    const linkMapa = enlaces.find((l) =>
      /maps|google|coord|lat|lon|ubicacion|pista|polideportivo|pabellon/i.test(l.href)
    );
    const urlMapa = construirUrlGoogleMaps(pabellon, linkMapa?.href || '');
    return { pabellon, urlMapa };
  }

  return { pabellon: '', urlMapa: '' };
}

const UBICACIONES_CAPTURAS_FFCV = {
  '12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMaps('Polideportivo de Picanya Pista Techada')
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

    const respuesta = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
        'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8'
      }
    });

    if (!respuesta.ok) {
      return res.status(502).json({ ok: false, error: `FFCV respondió ${respuesta.status}` });
    }

    const html = await respuesta.text();
    const textoPlano = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<\/(tr|div|p|li|td|th|h\d)>/gi, ' | ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const bloques = textoPlano.split('|').map((s) => s.trim()).filter(Boolean);
    const partidos = [];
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
      const rival = esDescanso
        ? 'Descansa'
        : rivalMatch
        ? rivalMatch[1].trim()
        : '';

      const condicion = esDescanso
        ? 'Descanso'
        : /visitante/i.test(ventana)
        ? 'Visitante'
        : 'Local';

      const jornadaMatch = /jornada\s*(\d+)/i.exec(ventana);
      const jornadaNum = jornadaMatch ? jornadaMatch[1] : String(partidos.length + 1);
      const actaExtra = ACTAS_CAPTURAS_FFCV[fechaStr] || null;
      const ubicExtra = UBICACIONES_CAPTURAS_FFCV[fechaStr] || null;
      const extraidoHtml = extraerPabellonYEnlaceDeHtml(html, fechaStr);

      const resultadoReal = esDescanso
        ? 'Descansa'
        : actaExtra?.resultado
        ? actaExtra.resultado
        : mRes
        ? `${Number(mRes[1])} - ${Number(mRes[2])}`
        : '';

      const estado = resultadoReal ? 'jugados' : 'por-jugar';

      const pabellonFinal =
        limpiarNombreInstalacion(actaExtra?.pabellon) ||
        limpiarNombreInstalacion(ubicExtra?.pabellon) ||
        limpiarNombreInstalacion(extraidoHtml.pabellon) ||
        (esDescanso
          ? `Jornada ${jornadaNum} · Descansa`
          : `Por confirmar (FFCV · Jornada ${jornadaNum})`);

      const urlMapaFinal = construirUrlGoogleMaps(
        pabellonFinal,
        extraidoHtml.urlMapa || ubicExtra?.urlMapa || ''
      );

      partidos.push({
        id: `ffcv_${String(categoria).toLowerCase().replace(/[^a-z0-9]+/g, '_')}_j${jornadaNum}`,
        categoria,
        estado,
        ...(rival ? { rival } : {}),
        condicion,
        fecha: fechaStr,
        hora: mHora ? `${mHora[1].padStart(2, '0')}:${mHora[2]}` : '',
        pabellon: pabellonFinal,
        urlMapa: urlMapaFinal,
        resultado: resultadoReal,
        urlPartido: actaExtra?.urlPartido || '',
        actaLocal: estado === 'jugados' ? actaExtra?.actaLocal || null : null,
        actaVisitante: estado === 'jugados' ? actaExtra?.actaVisitante || null : null
      });
    }

    return res.status(200).json({ ok: true, partidos });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Error al leer FFCV' });
  }
}
