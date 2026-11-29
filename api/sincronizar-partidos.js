function decodificarEntidades(texto) {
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
      .replace(/&nbsp;/gi, ' ');

    if (str === antes || !str.includes('&')) break;
  }

  return str;
}

function limpiarEtiquetasHtml(html) {
  return decodificarEntidades(
    String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function esEquipoClub(nombre) {
  return /rafael altamira|picanya/i.test(decodificarEntidades(nombre));
}

function extraerClasificacionDesdeHtml(html, categoriaActiva) {
  const filas = [];
  const vistas = new Set();
  const trMatches = String(html || '').match(/<tr[\s\S]*?<\/tr>/gi) || [];

  for (const tr of trMatches) {
    const celdas = (tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || [])
      .map((td) => limpiarEtiquetasHtml(td))
      .filter(Boolean);

    if (celdas.length < 3) continue;

    const posMatch = String(celdas[0] || '').match(/^(\d{1,2})\.?$/);
    if (!posMatch) continue;

    const pos = Number(posMatch[1]);
    if (pos < 1 || pos > 30) continue;

    const equipo = decodificarEntidades(celdas[1] || '').trim();
    if (!equipo || equipo.length < 2 || /^\d+$/.test(equipo)) continue;

    const numeros = celdas
      .slice(2)
      .map((val) => {
        const matchNum = String(val || '').trim().match(/^[+-]?\d+/);
        return matchNum ? Number(matchNum[0]) : Number.NaN;
      })
      .filter((n) => !Number.isNaN(n));

    if (numeros.length < 2) continue;

    let pj = 0;
    let pg = 0;
    let pe = 0;
    let pp = 0;
    let gf = 0;
    let gc = 0;
    let dif = 0;
    let pts = 0;

    if (numeros.length >= 8) {
      pj = numeros[0] ?? 0;
      pg = numeros[1] ?? 0;
      pe = numeros[2] ?? 0;
      pp = numeros[3] ?? 0;
      gf = numeros[4] ?? 0;
      gc = numeros[5] ?? 0;
      dif = numeros[6] ?? (gf - gc);
      pts = numeros[7] ?? 0;
    } else if (numeros.length === 7) {
      pj = numeros[0] ?? 0;
      pg = numeros[1] ?? 0;
      pe = numeros[2] ?? 0;
      pp = numeros[3] ?? 0;
      gf = numeros[4] ?? 0;
      gc = numeros[5] ?? 0;
      pts = numeros[6] ?? 0;
      dif = gf - gc;
    } else if (numeros.length >= 4) {
      pj = numeros[0] ?? 0;
      pts = numeros[1] ?? 0;
      gf = numeros[2] ?? 0;
      gc = numeros[3] ?? 0;
      dif = gf - gc;
    } else {
      pj = numeros[0] ?? 0;
      pts = numeros[1] ?? 0;
      dif = gf - gc;
    }

    const clave = equipo.toLowerCase();
    if (vistas.has(clave)) continue;
    vistas.add(clave);

    filas.push({
      categoria: categoriaActiva || 'Benjamín ♂',
      pos,
      equipo,
      pj,
      pg,
      pe,
      pp,
      gf,
      gc,
      pts,
      dif
    });
  }

  return filas;
}

function extraerPartidosDesdeHtml(html, categoriaActiva) {
  const partidos = [];
  const vistas = new Set();
  const catFinal = categoriaActiva || 'Benjamín ♂';
  const clubNombre = 'C.D. Rafael Altamira FS';

  const textoConSaltos = decodificarEntidades(
    String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, '\n')
      .replace(/<style[\s\S]*?<\/style>/gi, '\n')
      .replace(/<\/(tr|li|div|p|h1|h2|h3|h4|td|th|section|article)>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  );

  const lineas = textoConSaltos
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  let fechaActual = 'Por confirmar';

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i];
    const fechaMatch = linea.match(/\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/);
    const horaMatch = linea.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
    if (fechaMatch || /^jornada\s*\d+/i.test(linea)) {
      const f = fechaMatch ? fechaMatch[1] : linea;
      fechaActual = horaMatch ? `${f} · ${horaMatch[0]}` : f;
    }

    if (!esEquipoClub(linea)) continue;

    const ventana = [lineas[i - 1] || '', linea, lineas[i + 1] || ''].join(' | ');
    const partes = linea.split(/\s+(?:-|–|—|vs\.?)\s+/i).map((s) => s.trim()).filter(Boolean);

    let rival = '';
    let juegaFuera = false;

    if (partes.length >= 2) {
      const izq = partes[0];
      const der = partes[1];
      if (/descansa/i.test(izq) || /descansa/i.test(der)) continue;

      if (esEquipoClub(izq) && !esEquipoClub(der)) {
        rival = der;
        juegaFuera = false;
      } else if (esEquipoClub(der) && !esEquipoClub(izq)) {
        rival = izq;
        juegaFuera = true;
      }
    }

    if (!rival) {
      const candidatoVecino = [lineas[i - 1], lineas[i + 1]].find(
        (c) =>
          c &&
          c.length >= 3 &&
          c.length <= 70 &&
          !esEquipoClub(c) &&
          !/descansa/i.test(c) &&
          !/^\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?$/.test(c) &&
          !/^([01]?\d|2[0-3]):[0-5]\d$/.test(c) &&
          !/^jornada\s*\d+/i.test(c)
      );
      if (candidatoVecino) {
        rival = candidatoVecino.trim();
        juegaFuera = i > 0 && /fuera|visitante/i.test(lineas[i - 1]);
      }
    }

    if (!rival || rival.length < 3 || /^\d+$/.test(rival)) continue;

    const marcadorMatch = ventana.match(/(?:^|\s)(\d{1,2})\s*[-–:]\s*(\d{1,2})(?:\s|$)/);
    const resultado = marcadorMatch ? `${marcadorMatch[1]} - ${marcadorMatch[2]}` : 'VS';
    const fechaVentanaMatch = ventana.match(/\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/);
    const horaVentanaMatch = ventana.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
    const fechaPartido = fechaVentanaMatch
      ? horaVentanaMatch
        ? `${fechaVentanaMatch[1]} · ${horaVentanaMatch[0]}`
        : fechaVentanaMatch[1]
      : fechaActual;

    const local = juegaFuera ? rival : clubNombre;
    const visitante = juegaFuera ? clubNombre : rival;
    const pabellon = juegaFuera
      ? `Pabellón visitante (${rival})`
      : 'Pabellón Municipal Picanya';

    const clave = `${catFinal.toLowerCase()}|${local.toLowerCase()}|${visitante.toLowerCase()}|${fechaPartido.toLowerCase()}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);

    partidos.push({
      categoria: catFinal,
      local,
      visitante,
      fecha: fechaPartido,
      pabellon,
      resultado
    });
  }

  return partidos;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const categoriaActiva = String(body.categoriaActiva || '').trim();
    const fuentes = Array.isArray(body.fuentes) ? body.fuentes : [];
    const urls = Array.isArray(body.urls) ? body.urls : fuentes.map((f) => f.url).filter(Boolean);

    const clasificacion = [];
    const partidos = [];
    const errores = [];
    const diagnostico = [];

    for (const urlRaw of urls) {
      const urlLimpia = String(urlRaw || '').trim();
      if (!urlLimpia) continue;

      let origenUrl = 'https://www.elbalondelacomunitat.es/';
      try {
        origenUrl = `${new URL(urlLimpia).origin}/`;
      } catch {
        origenUrl = 'https://www.elbalondelacomunitat.es/';
      }

      const variantes = Array.from(new Set([urlLimpia.split('#')[0], urlLimpia].filter(Boolean)));
      let mejorHtml = '';
      let mejorUrl = urlLimpia;

      for (const objetivo of variantes) {
        try {
          const resp = await fetch(objetivo, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
              'Referer': origenUrl
            }
          });
          if (resp.ok) {
            const texto = await resp.text();
            if (texto && texto.length > mejorHtml.length) {
              mejorHtml = texto;
              mejorUrl = objetivo;
            }
          } else {
            errores.push({ url: objetivo, motivo: `HTTP ${resp.status}` });
          }
        } catch (err) {
          errores.push({ url: objetivo, motivo: err?.message || 'Error de conexión' });
        }
      }

      if (!mejorHtml) continue;

      const trCount = (mejorHtml.match(/<tr[\s\S]*?<\/tr>/gi) || []).length;
      const extraidas = extraerClasificacionDesdeHtml(mejorHtml, categoriaActiva);
      const partidosExtraidos = extraerPartidosDesdeHtml(mejorHtml, categoriaActiva);

      diagnostico.push({
        url: mejorUrl,
        htmlLength: mejorHtml.length,
        trCount,
        filasExtraidas: extraidas.length,
        partidosExtraidos: partidosExtraidos.length
      });

      for (const fila of extraidas) {
        clasificacion.push(fila);
      }
      for (const partido of partidosExtraidos) {
        partidos.push(partido);
      }
    }

    return res.status(200).json({
      ok: clasificacion.length > 0 || partidos.length > 0 || errores.length === 0,
      partidos,
      clasificacion,
      errores,
      diagnostico
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error?.message || 'Error interno del servidor'
    });
  }
}
