const URL_PARTIDOS_CLUB_DEFECTO =
  'https://futbuteo.com/valencia/equipo/c-d-rafael-altamira-picanya';

const FUENTES_CLASIFICACION_DEFECTO = [
  {
    categoria: 'Benjamín ♂',
    url: 'https://www.elbalondelacomunitat.es/competicion/905431808/grupo/905431813/clasificacion'
  },
  {
    categoria: 'Juvenil ♂',
    url: 'https://www.elbalondelacomunitat.es/competicion/905431683/grupo/905431686/clasificacion'
  },
  {
    categoria: 'Alevín ♂',
    url: 'https://www.elbalondelacomunitat.es/competicion/905431795/grupo/905431799/clasificacion'
  },
  {
    categoria: 'Copa Valenta ♀',
    url: 'https://futbuteo.com/valencia/club/team_panel/c-d-rafael-altamira-picanya-a-iv-la-nostra-copa-valenta-futbol-sala-grup-2-valencia#tabla'
  },
  {
    categoria: 'Promoción Valenta ♀',
    url: 'https://solofutsal.es/liga-autonomica-femenina-comunidad-valenciana-grupo-2/clasificacion'
  }
];

const MESES_EN_A_ES = {
  jan: 'ene',
  feb: 'feb',
  mar: 'mar',
  apr: 'abr',
  may: 'may',
  jun: 'jun',
  jul: 'jul',
  aug: 'ago',
  sep: 'sep',
  oct: 'oct',
  nov: 'nov',
  dec: 'dic'
};

const MESES_ES_A_IDX = {
  ene: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dic: 11
};

function inferirAnioTemporada(mesIdx) {
  return mesIdx >= 9 ? 2026 : 2027;
}

function decodificarEntidades(texto) {
  let s = String(texto || '');
  for (let i = 0; i < 3; i++) {
    const antes = s;
    s = s
      .replace(/&#x([0-9a-fA-F]+);?/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/&#(\d+);?/g, (_, d) => String.fromCharCode(parseInt(d, 10)))
      .replace(/&apos;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&nbsp;/gi, ' ');
    if (s === antes) break;
  }
  return s;
}

function esRivalOCategoriaFemenina(texto) {
  const limpio = decodificarEntidades(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return (
    /\bvalenta\b/.test(limpio) ||
    /\bfem\b/.test(limpio) ||
    /\bfemenin[oa]\b/.test(limpio) ||
    /santa ana algemesi/.test(limpio) ||
    /inter marjal/.test(limpio) ||
    /maristas cullera/.test(limpio) ||
    /maguen alfafar/.test(limpio) ||
    /l'olleria/.test(limpio) ||
    /c\.?f\.?s\.?f\.?\s+alianca/.test(limpio)
  );
}

function extraerFechaCortoEn(fechaTexto) {
  const limpio = decodificarEntidades(fechaTexto).trim();
  const matchEn = limpio.match(
    /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\b/i
  );
  if (matchEn) {
    const mesIngles = matchEn[2].toLowerCase();
    const mesEs = MESES_EN_A_ES[mesIngles] || 'ene';
    const mesIdx = MESES_ES_A_IDX[mesEs] ?? 0;
    const anio = inferirAnioTemporada(mesIdx);
    const dia = matchEn[3].padStart(2, '0');
    const mesNum = String(mesIdx + 1).padStart(2, '0');
    return `${dia}-${mesNum}-${anio} (${matchEn[1]} ${dia} ${mesEs})`;
  }

  const matchEs = limpio.match(
    /\b(\d{1,2})\s+(?:de\s+)?(ene|enero|feb|febrero|mar|marzo|abr|abril|may|mayo|jun|junio|jul|julio|ago|agosto|sep|sept|septiembre|setiembre|oct|octubre|nov|noviembre|dic|diciembre)\b/i
  );
  if (matchEs) {
    const dia = matchEs[1].padStart(2, '0');
    const clave = matchEs[2]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .slice(0, 3);
    const mesIdx = MESES_ES_A_IDX[clave] ?? 0;
    const anio = inferirAnioTemporada(mesIdx);
    const mesNum = String(mesIdx + 1).padStart(2, '0');
    return `${dia}-${mesNum}-${anio}`;
  }

  return limpio;
}

function normalizarCategoria(cat) {
  return String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[♂♀]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectarCategoriaTexto(texto, fallback = '') {
  const raw = decodificarEntidades(texto);
  const t = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const bases = ['Juvenil', 'Cadete', 'Infantil', 'Alevín', 'Benjamín', 'Prebenjamín'];
  for (const b of bases) {
    const bNorm = b
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (new RegExp(`\\b${bNorm}\\b`).test(t)) {
      const signo =
        t.includes('valenta') || t.includes('femenin') || raw.includes('♀') ? '♀' : '♂';
      return `${b} ${signo}`;
    }
  }

  if (t.includes('nostra copa') || t.includes('navarti')) return 'Copa Valenta ♀';
  if (t.includes('promocion') || t.includes('valenta') || esRivalOCategoriaFemenina(raw)) {
    return 'Promoción Valenta ♀';
  }
  return fallback || 'Benjamín ♂';
}

function esEquipoAltamira(nombre) {
  return /rafael altamira|picanya/i.test(decodificarEntidades(nombre));
}

function esTextoBasuraNoEquipo(texto) {
  const low = decodificarEntidades(texto)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  if (!low || low.length < 2) return true;
  if (/^[a-z]{1,2}$/.test(low)) return true;
  if (/^\d+\s+equipos?$/i.test(low)) return true;
  if (
    low.includes('solo para el club') ||
    low.includes('cartel del finde') ||
    low.includes('próximos partidos') ||
    low.includes('proximos partidos') ||
    low.includes('últimos resultados') ||
    low.includes('ultimos resultados') ||
    low === 'casa' ||
    low === 'fuera'
  ) {
    return true;
  }
  return false;
}

function extraerPartidosDesdeTextoPlano(textoPlano, categoriaDefecto = '') {
  const lineas = decodificarEntidades(textoPlano)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const partidos = [];
  let fechaActual = '';
  let horaActual = '';
  let competicionActual = '';
  let localidadActual = '';
  let equiposBloque = [];
  let golesBloque = [];

  const cerrarBloque = () => {
    if (equiposBloque.length < 2) {
      equiposBloque = [];
      golesBloque = [];
      return;
    }

    const eq1 = equiposBloque[0];
    const eq2 = equiposBloque[1];
    const eq1Alt = esEquipoAltamira(eq1);
    const eq2Alt = esEquipoAltamira(eq2);

    if (!eq1Alt && !eq2Alt) {
      equiposBloque = [];
      golesBloque = [];
      return;
    }

    const clubLocal = 'C.D. Rafael Altamira FS';
    let esFuera = false;
    let rival = '';

    if (eq1Alt && !eq2Alt) {
      rival = eq2;
      esFuera = localidadActual === 'FUERA';
    } else if (eq2Alt && !eq1Alt) {
      rival = eq1;
      esFuera = localidadActual === 'CASA' ? false : true;
    }

    if (!rival || esTextoBasuraNoEquipo(rival)) {
      equiposBloque = [];
      golesBloque = [];
      return;
    }

    const fechaBase = fechaActual || 'Por confirmar';
    const fechaCompleta =
      horaActual && !fechaBase.includes(horaActual)
        ? `${fechaBase} · ${horaActual}`
        : fechaBase;

    const resultado =
      golesBloque.length >= 2 ? `${golesBloque[0]} - ${golesBloque[1]}` : 'VS';

    const categoria = detectarCategoriaTexto(
      `${competicionActual} ${eq1} ${eq2}`,
      categoriaDefecto
    );

    partidos.push({
      categoria,
      local: esFuera ? rival : clubLocal,
      visitante: esFuera ? clubLocal : rival,
      fecha: fechaCompleta,
      pabellon: esFuera ? `Pabellón visitante (${rival})` : 'Pabellón Municipal Picanya',
      resultado
    });

    equiposBloque = [];
    golesBloque = [];
    localidadActual = '';
  };

  for (const linea of lineas) {
    if (esTextoBasuraNoEquipo(linea)) {
      if (/^(CASA|FUERA)$/i.test(linea)) {
        localidadActual = linea.toUpperCase();
        cerrarBloque();
      }
      continue;
    }

    if (/^\d{1,2}$/.test(linea)) {
      if (equiposBloque.length >= 2 && golesBloque.length < 2) {
        golesBloque.push(Number(linea));
        if (golesBloque.length === 2) cerrarBloque();
      }
      continue;
    }

    if (/^([01]?\d|2[0-3]):[0-5]\d$/.test(linea)) {
      if (equiposBloque.length >= 2) cerrarBloque();
      horaActual = linea;
      continue;
    }

    if (
      /^(lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|lun|mar|mié|mie|jue|vie|sáb|sab|dom)\b/i.test(
        linea
      ) ||
      /\b\d{1,2}\s+(?:de\s+)?(ene|enero|feb|febrero|mar|marzo|abr|abril|may|mayo|jun|junio|jul|julio|ago|agosto|sep|sept|septiembre|setiembre|oct|octubre|nov|noviembre|dic|diciembre)\b/i.test(
        linea
      )
    ) {
      if (equiposBloque.length >= 2) cerrarBloque();
      fechaActual = extraerFechaCortoEn(linea);
      const hMatch = linea.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
      if (hMatch) horaActual = hMatch[0];
      continue;
    }

    if (
      /futbol sala|liga provincial|regional|nostra copa|promocion|valenta|\bgrup\s*\d+\b|\bgrupo\s*\d+\b/i.test(
        linea
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
      )
    ) {
      if (equiposBloque.length >= 2) cerrarBloque();
      competicionActual = linea;
      continue;
    }

    if (equiposBloque.length >= 2) {
      cerrarBloque();
    }
    equiposBloque.push(linea);
  }

  cerrarBloque();
  return partidos;
}

function extraerPartidosDesdeHtml(html, categoriaDefecto = '') {
  const sinScripts = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(div|li|tr|p|h1|h2|h3|h4|span|td|th|a|button)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return extraerPartidosDesdeTextoPlano(sinScripts, categoriaDefecto);
}

function extraerClasificacionDesdeHtml(html, categoriaDefecto = '') {
  const filas = [];
  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let matchRow;
  let idxPos = 1;

  while ((matchRow = rowRegex.exec(String(html || ''))) !== null) {
    const celdas = [];
    const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let matchCell;
    while ((matchCell = cellRegex.exec(matchRow[1])) !== null) {
      const txt = decodificarEntidades(
        matchCell[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      );
      if (txt) celdas.push(txt);
    }

    if (celdas.length >= 3) {
      const nums = celdas
        .map((c) => (/^[+-]?\d+$/.test(c) ? Number(c) : null))
        .filter((n) => n !== null);
      const equipo = celdas.find((c) => !/^[+-]?\d+\.?$/.test(c) && !esTextoBasuraNoEquipo(c));
      if (equipo && nums.length >= 2) {
        const pos = /^\d+\.?$/.test(celdas[0]) ? Number(celdas[0].replace('.', '')) : idxPos++;
        const pj = nums[0] ?? 0;
        const pg = nums.length >= 7 ? nums[1] : 0;
        const pe = nums.length >= 7 ? nums[2] : 0;
        const pp = nums.length >= 7 ? nums[3] : 0;
        const gf = nums.length >= 7 ? nums[4] : nums[2] ?? 0;
        const gc = nums.length >= 7 ? nums[5] : nums[3] ?? 0;
        const pts = nums[nums.length - 1] ?? 0;
        filas.push({
          categoria: categoriaDefecto,
          pos,
          equipo,
          pj,
          pg,
          pe,
          pp,
          gf,
          gc,
          dif: gf - gc,
          pts
        });
      }
    }
  }

  return filas;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).json({ ok: true });
  }

  const body =
    typeof req.body === 'string'
      ? (() => {
          try {
            return JSON.parse(req.body);
          } catch {
            return {};
          }
        })()
      : req.body || {};

  const tipo = body.tipo || req.query?.tipo || 'partidos';
  const categoriaActiva = body.categoriaActiva || req.query?.categoriaActiva || '';

  try {
    if (tipo === 'clasificacion') {
      const fuentesSolicitadas = Array.isArray(body.fuentes) && body.fuentes.length > 0
        ? body.fuentes
        : FUENTES_CLASIFICACION_DEFECTO;

      const fuentesFiltradas = categoriaActiva
        ? fuentesSolicitadas.filter(
            (f) => normalizarCategoria(f.categoria) === normalizarCategoria(categoriaActiva)
          )
        : fuentesSolicitadas;

      const objetivos = fuentesFiltradas.length > 0 ? fuentesFiltradas : fuentesSolicitadas;
      const clasificacion = [];
      const errores = [];

      for (const fuente of objetivos) {
        try {
          const resp = await fetch(fuente.url, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
              Accept: 'text/html,application/xhtml+xml'
            }
          });
          if (!resp.ok) {
            errores.push({ url: fuente.url, motivo: `HTTP ${resp.status}` });
            continue;
          }
          const html = await resp.text();
          const filas = extraerClasificacionDesdeHtml(html, fuente.categoria);
          clasificacion.push(...filas);
        } catch (err) {
          errores.push({ url: fuente.url, motivo: err?.message || 'Error de red' });
        }
      }

      return res.status(200).json({
        ok: true,
        tipo: 'clasificacion',
        clasificacion,
        errores
      });
    }

    const urlDestino = body.url || req.query?.url || URL_PARTIDOS_CLUB_DEFECTO;
    const errores = [];
    let partidos = [];

    try {
      const resp = await fetch(urlDestino, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml'
        }
      });
      if (!resp.ok) {
        errores.push({ url: urlDestino, motivo: `HTTP ${resp.status}` });
      } else {
        const html = await resp.text();
        partidos = extraerPartidosDesdeHtml(html, categoriaActiva);
      }
    } catch (err) {
      errores.push({ url: urlDestino, motivo: err?.message || 'Error de red' });
    }

    return res.status(200).json({
      ok: true,
      tipo: 'partidos',
      partidos,
      errores
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Error interno en sincronizar-partidos'
    });
  }
}
