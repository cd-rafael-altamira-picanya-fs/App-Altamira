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

function extraerClasificacionDesdeHtml(html, categoriaActiva) {
  const filas = [];
  const vistas = new Set();
  const trMatches = String(html || '').match(/<tr[\s\S]*?<\/tr>/gi) || [];

  for (const tr of trMatches) {
    const celdas = (tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || [])
      .map((td) => limpiarEtiquetasHtml(td))
      .filter(Boolean);

    if (celdas.length < 4) continue;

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
      diagnostico.push({
        url: mejorUrl,
        htmlLength: mejorHtml.length,
        trCount,
        filasExtraidas: extraidas.length
      });

      for (const fila of extraidas) {
        clasificacion.push(fila);
      }
    }

    return res.status(200).json({
      ok: clasificacion.length > 0 || errores.length === 0,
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
} decodificarEntidades(texto) {
  return String(texto || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ');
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

function extraerClasificacionDesdeHtml(html, categoriaActiva) {
  const filas = [];
  const vistas = new Set();
  const trMatches = String(html || '').match(/<tr[\s\S]*?<\/tr>/gi) || [];

  for (const tr of trMatches) {
    const celdas = (tr.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/gi) || [])
      .map((td) => limpiarEtiquetasHtml(td))
      .filter(Boolean);

    if (celdas.length < 4) continue;

    const posMatch = String(celdas[0] || '').match(/^(\d{1,2})\.?$/);
    if (!posMatch) continue;

    const pos = Number(posMatch[1]);
    if (pos < 1 || pos > 30) continue;

    const equipo = String(celdas[1] || '').trim();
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
      diagnostico.push({
        url: mejorUrl,
        htmlLength: mejorHtml.length,
        trCount,
        filasExtraidas: extraidas.length
      });

      for (const fila of extraidas) {
        clasificacion.push(fila);
      }
    }

    return res.status(200).json({
      ok: clasificacion.length > 0 || errores.length === 0,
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
