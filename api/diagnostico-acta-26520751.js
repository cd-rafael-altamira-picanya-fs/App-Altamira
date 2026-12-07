const ACTA_URL = 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26520751#alineaciones';

function decodeHtml(value = '') {
  return String(value)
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

function normalizeKey(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function inspectObjects(value, path = '$', found = [], depth = 0) {
  if (depth > 12 || value == null) return found;
  if (Array.isArray(value)) {
    value.slice(0, 500).forEach((item, index) => inspectObjects(item, `${path}[${index}]`, found, depth + 1));
    return found;
  }
  if (typeof value !== 'object') return found;

  const entries = Object.entries(value);
  const keys = entries.map(([key]) => normalizeKey(key));
  const nameEntry = entries.find(([key, val]) =>
    /^(nombre|name|jugador|player|apellidos|apellido|nombre_completo|nombrecompleto)$/.test(normalizeKey(key)) &&
    typeof val === 'string' && val.trim().length > 2
  );
  const numberEntry = entries.find(([key]) => /^(dorsal|numero|numero_camiseta|number|shirt_number)$/.test(normalizeKey(key)));
  const roleEntry = entries.find(([key]) => /^(titular|suplente|es_titular|is_starter|tipo_alineacion|rol)$/.test(normalizeKey(key)));
  const hasPlayerContext = keys.some(key => /jugador|player|alineacion|plantilla|convocado|futbolista/.test(key));
  if (nameEntry && (numberEntry || roleEntry || hasPlayerContext)) {
    found.push({
      path,
      nombre: String(nameEntry[1]).trim(),
      dorsal: numberEntry ? numberEntry[1] : null,
      condicion: roleEntry ? roleEntry[1] : null,
      campos: entries.map(([key]) => key).slice(0, 35)
    });
  }
  entries.forEach(([key, child]) => {
    if (child && typeof child === 'object') inspectObjects(child, `${path}.${key}`, found, depth + 1);
  });
  return found;
}


function extractArrayForKey(source, key) {
  let keyIndex = source.indexOf('"' + key + '"');
  if (keyIndex < 0) keyIndex = source.indexOf(key);
  if (keyIndex < 0) return null;
  const colon = source.indexOf(':', keyIndex + key.length);
  if (colon < 0) return null;
  const start = source.indexOf('[', colon);
  if (start < 0 || start - colon > 20) return null;
  let depth = 0, inString = false, escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(source.slice(start, i + 1)); } catch { return null; }
      }
    }
  }
  return null;
}

function compactPlayers(list) {
  if (!Array.isArray(list)) return [];
  return list.map(p => ({
    nombre: p.nombre_jugador || p.nombre_real || p.nombre_visible || p.Nombre_Jugador || p.nombre || null,
    dorsal: p.dorsal ?? p.numero ?? p.numero_camiseta ?? null,
    titular: p.titular ?? p.es_titular ?? null,
    suplente: p.suplente ?? p.es_suplente ?? null,
    capitan: p.capitan ?? null,
    portero: p.portero ?? null,
    posicion: p.posicion || p.posicion_jugador_abreviatura || null,
    participacion: p.participacion ?? null
  })).filter(p => p.nombre || p.dorsal !== null);
}

function getScriptDiagnostics(html) {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const jsonBlocks = [];
  const players = [];
  const jsonErrors = [];
  scripts.forEach((match, index) => {
    const attrs = match[1] || '';
    const body = (match[2] || '').trim();
    const type = /type=["']([^"']+)/i.exec(attrs)?.[1] || '';
    const id = /id=["']([^"']+)/i.exec(attrs)?.[1] || '';
    if (!body) return;
    let parsed = null;
    if (/json|ld\+json/i.test(type) || /^[\[{]/.test(body)) {
      try {
        parsed = JSON.parse(body);
        inspectObjects(parsed, `script[${index}]`, players);
        jsonBlocks.push({ index, id, type, length: body.length, keys: parsed && typeof parsed === 'object' ? Object.keys(parsed).slice(0, 80) : [] });
      } catch (error) {
        if (/json|ld\+json/i.test(type)) jsonErrors.push({ index, id, type, message: error.message });
      }
    }
  });
  return { scripts: scripts.length, jsonBlocks, players, jsonErrors };
}

function extractHtmlRows(html) {
  const rows = [...html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)].map(match => match[0]);
  const relevant = rows.filter(row => /alineaci|titular|suplente|dorsal|jugador|portero|capitan/i.test(decodeHtml(row)));
  return relevant.slice(0, 100).map(row => decodeHtml(row).slice(0, 500));
}

function snippetsAroundTerms(html) {
  const terms = ['alineacion', 'titulares', 'suplentes', 'dorsal', 'equipo_local', 'equipo_visitante'];
  const output = [];
  const lower = html.toLowerCase();
  for (const term of terms) {
    let pos = lower.indexOf(term);
    let count = 0;
    while (pos >= 0 && count < 5) {
      output.push({ termino: term, posicion: pos, fragmento: decodeHtml(html.slice(Math.max(0, pos - 220), Math.min(html.length, pos + 650))).slice(0, 850) });
      pos = lower.indexOf(term, pos + term.length);
      count++;
    }
  }
  return output;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Método no permitido' });

  try {
    const response = await fetch(ACTA_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
        'Accept-Language': 'es-ES,es;q=0.9,ca;q=0.8',
        Referer: 'https://ffcv.es/competiciones/'
      }
    });
    const html = await response.text();
    const arrays = {
      jugadoresLocal: extractArrayForKey(html, 'jugadores_equipo_local'),
      jugadoresVisitante: extractArrayForKey(html, 'jugadores_equipo_visitante'),
      golesLocal: extractArrayForKey(html, 'goles_equipo_local'),
      golesVisitante: extractArrayForKey(html, 'goles_equipo_visitante')
    };
    const plantillas = {
      local: compactPlayers(arrays.jugadoresLocal),
      visitante: compactPlayers(arrays.jugadoresVisitante)
    };
    const scripts = getScriptDiagnostics(html);
    const rows = extractHtmlRows(html);
    const plainText = decodeHtml(html);
    const marker = {
      equipoLocal: /\"equipo_local\"\s*:\s*\"([^\"]+)/i.exec(html)?.[1] || null,
      golesLocal: /\"goles_local\"\s*:\s*\"?(\d{1,2})/i.exec(html)?.[1] || null,
      equipoVisitante: /\"equipo_visitante\"\s*:\s*\"([^\"]+)/i.exec(html)?.[1] || null,
      golesVisitante: /\"goles_visitante\"\s*:\s*\"?(\d{1,2})/i.exec(html)?.[1] || null
    };
    return res.status(200).json({
      ok: response.ok,
      diagnosticoTemporal: true,
      acta: 26520751,
      url: ACTA_URL,
      httpStatus: response.status,
      contentType: response.headers.get('content-type') || '',
      htmlLength: html.length,
      title: /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.replace(/<[^>]+>/g, '').trim() || '',
      marcadorDetectado: marker,
      plantillasDetectadas: plantillas,
      recuentoPlantillas: { local: plantillas.local.length, visitante: plantillas.visitante.length },
      goleadoresDetectados: { local: compactPlayers(arrays.golesLocal), visitante: compactPlayers(arrays.golesVisitante) },
      datosJugadoresJSON: scripts.players,
      totalJugadoresDetectadosJSON: scripts.players.length,
      bloquesJSON: scripts.jsonBlocks,
      erroresJSON: scripts.jsonErrors,
      filasHTMLRelacionadas: rows,
      fragmentosHTML: snippetsAroundTerms(html),
      textoInicial: plainText.slice(0, 1200)
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      diagnosticoTemporal: true,
      acta: 26520751,
      error: error?.message || 'No se pudo consultar la ficha FFCV'
    });
  }
}
