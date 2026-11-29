const MESES_MAP = {
  ene: '01',
  enero: '01',
  feb: '02',
  febrero: '02',
  mar: '03',
  marzo: '03',
  abr: '04',
  abril: '04',
  may: '05',
  mayo: '05',
  jun: '06',
  junio: '06',
  jul: '07',
  julio: '07',
  ago: '08',
  agosto: '08',
  sep: '09',
  sept: '09',
  septiembre: '09',
  setiembre: '09',
  oct: '10',
  octubre: '10',
  nov: '11',
  noviembre: '11',
  dic: '12',
  diciembre: '12'
};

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

function normalizarTextoSinAcentos(texto) {
  return decodificarEntidades(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function detectarCategoriaBloque(texto, categoriaActiva) {
  const norm = normalizarTextoSinAcentos(texto);

  if (/\bbenjamin\b/.test(norm)) {
    return /valenta|femenin|♀/.test(norm) ? 'Benjamín ♀' : 'Benjamín ♂';
  }
  if (/\balevin\b/.test(norm)) {
    return /valenta|femenin|♀/.test(norm) ? 'Alevín ♀' : 'Alevín ♂';
  }
  if (/\bjuvenil\b/.test(norm)) {
    return /valenta|femenin|♀/.test(norm) ? 'Juvenil ♀' : 'Juvenil ♂';
  }
  if (/\bcadete\b/.test(norm)) {
    return /valenta|femenin|♀/.test(norm) ? 'Cadete ♀' : 'Cadete ♂';
  }
  if (/\binfantil\b/.test(norm)) {
    return /valenta|femenin|♀/.test(norm) ? 'Infantil ♀' : 'Infantil ♂';
  }
  if (/\bprebenjamin\b/.test(norm)) {
    return /valenta|femenin|♀/.test(norm) ? 'Prebenjamín ♀' : 'Prebenjamín ♂';
  }
  if (/nostra copa|navarti/.test(norm)) {
    return 'Copa Valenta ♀';
  }
  if (/promocion|valenta/.test(norm)) {
    return 'Promoción Valenta ♀';
  }

  return categoriaActiva || 'Benjamín ♂';
}

function extraerFechaCortoEn(linea) {
  const texto = decodificarEntidades(linea).trim();
  const horaMatch = texto.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
  const hora = horaMatch ? horaMatch[0] : '';

  const fechaSlash = texto.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);
  if (fechaSlash) {
    const d = fechaSlash[1].padStart(2, '0');
    const m = fechaSlash[2].padStart(2, '0');
    const y = fechaSlash[3]
      ? fechaSlash[3].length === 2
        ? `20${fechaSlash[3]}`
        : fechaSlash[3]
      : '2026';
    const base = `${d}-${m}-${y}`;
    return hora ? `${base} · ${hora}` : base;
  }

  const fechaMes = texto.match(
    /\b(\d{1,2})\s+(?:de\s+)?(ene|enero|feb|febrero|mar|marzo|abr|abril|may|mayo|jun|junio|jul|julio|ago|agosto|sep|sept|septiembre|setiembre|oct|octubre|nov|noviembre|dic|diciembre)\b/i
  );
  if (fechaMes) {
    const dia = fechaMes[1].padStart(2, '0');
    const mesClave = normalizarTextoSinAcentos(fechaMes[2]);
    const mesNum = MESES_MAP[mesClave] || '01';
    const base = `${dia}-${mesNum}-2026`;
    return hora ? `${base} · ${hora}` : base;
  }

  return '';
}

function esLineaRuidoFutbuteo(linea) {
  const t = decodificarEntidades(linea).trim();
  if (!t) return true;
  if (/^(casa|fuera|vs|próximos partidos|proximos partidos|últimos resultados|ultimos resultados|clasificación|clasificacion|plantilla|estadísticas|estadisticas)$/i.test(t)) {
    return true;
  }
  if (/^(lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo|lun|mar|mié|mie|jue|vie|sáb|sab|dom)\b/i.test(t) && t.length <= 24) {
    return true;
  }
  if (/^\d{1,2}$/.test(t)) return true;
  if (/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)) return true;
  return false;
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

    const pj = numeros[0] ?? 0;
    const pg = numeros.length >= 7 ? (numeros[1] ?? 0) : 0;
    const pe = numeros.length >= 7 ? (numeros[2] ?? 0) : 0;
    const pp = numeros.length >= 7 ? (numeros[3] ?? 0) : 0;
    const gf = numeros.length >= 7 ? (numeros[4] ?? 0) : (numeros[2] ?? 0);
    const gc = numeros.length >= 7 ? (numeros[5] ?? 0) : (numeros[3] ?? 0);
    const dif = numeros.length >= 8 ? (numeros[6] ?? (gf - gc)) : (gf - gc);
    const pts = numeros.length >= 8 ? (numeros[7] ?? 0) : (numeros.length === 7 ? (numeros[6] ?? 0) : (numeros[1] ?? 0));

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
      dif,
      pts
    });
  }

  return filas;
}

function extraerPartidosDesdeHtml(html, categoriaActiva) {
  const partidos = [];
  const vistas = new Set();
  const clubNombre = 'C.D. Rafael Altamira FS';

  const textoConSaltos = decodificarEntidades(
    String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, '\n')
      .replace(/<style[\s\S]*?<\/style>/gi, '\n')
      .replace(/<\/(tr|li|div|p|h1|h2|h3|h4|td|th|section|article|span|a)>/gi, '\n')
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
    const fechaEnLinea = extraerFechaCortoEn(linea);
    if (fechaEnLinea) {
      fechaActual = fechaEnLinea;
    }

    if (!esEquipoClub(linea)) continue;

    const contexto = lineas.slice(Math.max(0, i - 4), Math.min(lineas.length, i + 5));
    const ventana = contexto.join(' | ');
    const catFinal = detectarCategoriaBloque(ventana, categoriaActiva);

    let rival = '';
    let juegaFuera = false;

    const partes = linea.split(/\s+(?:-|–|—|vs\.?)\s+/i).map((s) => s.trim()).filter(Boolean);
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
      const candidatos = [lineas[i - 1], lineas[i + 1], lineas[i - 2], lineas[i + 2]];
      for (const cand of candidatos) {
        if (!cand || cand.length < 3 || cand.length > 80) continue;
        if (esEquipoClub(cand) || /descansa/i.test(cand) || esLineaRuidoFutbuteo(cand)) continue;
        if (extraerFechaCortoEn(cand)) continue;
        rival = cand.trim();
        juegaFuera = /fuera|visitante/i.test(ventana) && !/casa|local/i.test(linea);
        break;
      }
    }

    if (!rival || rival.length < 3 || /^\d+$/.test(rival)) continue;

    const marcadorMatch = ventana.match(/(?:^|\s)(\d{1,2})\s*[-–:]\s*(\d{1,2})(?:\s|$)/);
    const resultado = marcadorMatch ? `${marcadorMatch[1]} - ${marcadorMatch[2]}` : 'VS';
    const fechaPartido = fechaEnLinea || fechaActual;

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

      let origenUrl = 'https://futbuteo.com/';
      try {
        origenUrl = `${new URL(urlLimpia).origin}/`;
      } catch {
        origenUrl = 'https://futbuteo.com/';
      }

      const variantes = Array.from(
        new Set(
          [
            urlLimpia.split('#')[0],
            urlLimpia,
            urlLimpia.replace('futbuteo.com/valencia/', 'futbuteo.com/va/')
          ].filter(Boolean)
        )
      );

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
