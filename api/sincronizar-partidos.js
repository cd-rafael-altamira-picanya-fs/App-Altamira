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
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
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
    const regexFecha = /(\d{2}\/\d{2}\/\d{4})/;
    const regexResultado = /\b(\d{1,2})\s*-\s*(\d{1,2})\b/;
    const regexHora = /\b([01]?\d|2[0-3]):([0-5]\d)\b/;

    for (let i = 0; i < bloques.length; i += 1) {
      const mFecha = regexFecha.exec(bloques[i]);
      if (!mFecha) continue;

      const ventana = bloques.slice(i, i + 8).join(' ');
      const mRes = regexResultado.exec(ventana);
      const mHora = regexHora.exec(ventana);

      const esDescanso = /descans/i.test(ventana);
      const rivalMatch = /(?:vs\.?|contra|-)\s*([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9.'\s&-]{3,45})/i.exec(ventana);
      const rival = esDescanso
        ? 'Descansa'
        : rivalMatch
        ? rivalMatch[1].trim()
        : 'Rival por confirmar';

      const condicion = esDescanso
        ? 'Descanso'
        : /visitante/i.test(ventana)
        ? 'Visitante'
        : 'Local';

      const jornadaMatch = /jornada\s*(\d+)/i.exec(ventana);
      const jornadaNum = jornadaMatch ? jornadaMatch[1] : String(partidos.length + 1);

      const resultadoReal = esDescanso
        ? 'Descansa'
        : mRes
        ? `${Number(mRes[1])} - ${Number(mRes[2])}`
        : '';

      const estado = resultadoReal ? 'jugados' : 'por-jugar';

      partidos.push({
        id: `ffcv_${String(categoria).toLowerCase().replace(/[^a-z0-9]+/g, '_')}_j${jornadaNum}`,
        categoria,
        estado,
        rival,
        condicion,
        fecha: mFecha[1],
        hora: mHora ? `${mHora[1].padStart(2, '0')}:${mHora[2]}` : '',
        pabellon: esDescanso
          ? `Jornada ${jornadaNum} · Descansa`
          : `Por confirmar (FFCV · Jornada ${jornadaNum})`,
        resultado: resultadoReal
      });
    }

    return res.status(200).json({ ok: true, partidos });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Error al leer FFCV' });
  }
}
