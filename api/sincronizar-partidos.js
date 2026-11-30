const URL_FFCV_POR_DEFECTO =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=904778052&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614%26returnTo%3Dhttps%253A%252F%252Fffcv.es%252Fcompeticiones%252Fequipos%252Fequipo.php%253Fcod_equipo%253D26848%2526returnTo%253Dhttps%25253A%25252F%25252Fffcv.es%25252Fcompeticiones%25252Fapi%25252Fclubes%25252Fclub.php%25253Fcod_club%25253D2614';

function limpiarTextoHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&aacute;/gi, 'á')
    .replace(/&eacute;/gi, 'é')
    .replace(/&iacute;/gi, 'í')
    .replace(/&oacute;/gi, 'ó')
    .replace(/&uacute;/gi, 'ú')
    .replace(/&ntilde;/gi, 'ñ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugParte(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function extraerPartidosDesdeHtml(html, categoria) {
  const partidos = [];
  const diagnostico = [];
  const filas = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  diagnostico.push(`Filas <tr> detectadas: ${filas.length}`);

  let contador = 0;

  for (const fila of filas) {
    const celdas = (fila.match(/<t[dh][\s\S]*?<\/t[dh]>/gi) || []).map(limpiarTextoHtml);
    if (celdas.length < 2) continue;

    const textoFila = celdas.join(' | ');
    const fechaMatch = textoFila.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
    const resultadoMatch = textoFila.match(/\b(\d{1,2})\s*[-–:]\s*(\d{1,2})\b/);
    const horaMatch = textoFila.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    const esDescanso = /descansa/i.test(textoFila);

    if (!fechaMatch && !resultadoMatch && !esDescanso) continue;

    const fecha = fechaMatch ? fechaMatch[1] : 'Por confirmar';
    const hora = horaMatch ? `${horaMatch[1].padStart(2, '0')}:${horaMatch[2]}` : '';
    const resultado = resultadoMatch
      ? `${resultadoMatch[1]} - ${resultadoMatch[2]}`
      : esDescanso
      ? 'Descansa'
      : '';

    const candidatosEquipo = celdas.filter((c) => {
      if (!c || c.length < 3) return false;
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(c)) return false;
      if (/^([01]?\d|2[0-3]):([0-5]\d)$/.test(c)) return false;
      if (/^\d{1,2}\s*[-–:]\s*\d{1,2}$/.test(c)) return false;
      if (/^jornada\s*\d+/i.test(c)) return false;
      return true;
    });

    const textoClub = candidatosEquipo.find((c) => /altamira|picanya/i.test(c)) || '';
    const rivalDetectado =
      esDescanso
        ? 'Descansa'
        : candidatosEquipo.find((c) => !/altamira|picanya/i.test(c)) ||
          candidatosEquipo[0] ||
          'Rival por confirmar';

    const condicion = esDescanso
      ? 'Descanso'
      : textoClub && /visit/i.test(textoFila)
      ? 'Visitante'
      : candidatosEquipo.indexOf(textoClub) > candidatosEquipo.indexOf(rivalDetectado) &&
        textoClub &&
        rivalDetectado
      ? 'Visitante'
      : 'Local';

    const jornadaMatch = textoFila.match(/jornada\s*(\d+)/i);
    contador += 1;
    const sufijo = jornadaMatch ? `j${jornadaMatch[1]}` : `${slugParte(fecha)}_${slugParte(rivalDetectado) || contador}`;
    const id = `ffcv_${slugParte(categoria) || 'eq'}_${sufijo}`;
    const estado = resultado ? 'jugados' : 'por-jugar';

    partidos.push({
      id,
      categoria,
      estado,
      rival: rivalDetectado,
      condicion,
      fecha,
      hora,
      pabellon: esDescanso ? `${fecha} · Descansa` : 'Por confirmar (FFCV)',
      ...(resultado ? { resultado } : {})
    });
  }

  return { partidos, diagnostico };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const urlObjetivo = String(body.url || URL_FFCV_POR_DEFECTO).trim();
  const categoria = String(body.categoria || 'Benjamín ♂').trim() || 'Benjamín ♂';

  if (!/^https:\/\/(www\.)?ffcv\.es\//i.test(urlObjetivo)) {
    return res.status(400).json({
      ok: false,
      partidos: [],
      clasificacion: [],
      errores: ['URL de FFCV no válida'],
      diagnostico: []
    });
  }

  try {
    const respuesta = await fetch(urlObjetivo, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CDRA-Sync/1.0)',
        'Accept-Language': 'es-ES,es;q=0.9'
      }
    });

    if (!respuesta.ok) {
      return res.status(502).json({
        ok: false,
        partidos: [],
        clasificacion: [],
        errores: [`Error al descargar FFCV: HTTP ${respuesta.status}`],
        diagnostico: [urlObjetivo]
      });
    }

    const html = await respuesta.text();
    const { partidos, diagnostico } = extraerPartidosDesdeHtml(html, categoria);

    return res.status(200).json({
      ok: true,
      partidos,
      clasificacion: [],
      errores: [],
      diagnostico: [...diagnostico, `Partidos extraídos: ${partidos.length}`]
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      partidos: [],
      clasificacion: [],
      errores: [err?.message || 'Error inesperado al sincronizar con FFCV'],
      diagnostico: []
    });
  }
}
