import diagnosticoActa from '../server/diagnostico-acta-26520751.js';
import sincronizarPartidos from './sincronizar-partidos.js';

const CATEGORIAS = {
  benjamin: { nombre: 'Benjamín ♂', url: 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=904778052' },
  alevin: { nombre: 'Alevín ♂', url: 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=28929097&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614' },
  juvenil: { nombre: 'Juvenil ♂', url: 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=905540140&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614' },
  valenta: { nombre: 'Promoción Valenta ♀', url: 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=26848&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614' }
};

function mockResponse() {
  return {
    statusCode: 200, payload: null,
    setHeader() { return this; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.payload = payload; return this; }
  };
}

function lineupCounts(acta) {
  const titulares = Array.isArray(acta?.titulares) ? acta.titulares : [];
  const suplentes = Array.isArray(acta?.suplentes) ? acta.suplentes : [];
  const todos = [...titulares, ...suplentes];
  return { titulares: titulares.length, suplentes: suplentes.length, conDorsal: todos.filter(j => String(j?.dorsal ?? '').trim() !== '').length };
}

export default async function handler(req, res) {
  if (req.query?.diagnostico === 'acta' || new URL(req.url || '/', 'https://localhost').pathname === '/api/diagnostico-acta-26520751') return diagnosticoActa(req, res);
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Método no permitido' });
  const selected = CATEGORIAS[String(req.query?.categoria || '').toLowerCase()];
  if (!selected) return res.status(400).json({ ok: false, error: 'Indica categoria=benjamin|alevin|juvenil|valenta' });

  const internal = mockResponse();
  await sincronizarPartidos({ method: 'POST', body: { url: selected.url, categoria: selected.nombre } }, internal);
  const data = internal.payload || {};
  const matches = Array.isArray(data.partidos) ? data.partidos : [];
  const played = matches.filter(p => p.estado === 'jugados');
  const withLineup = played.filter(p => [p.actaLocal, p.actaVisitante].some(a =>
    (Array.isArray(a?.titulares) && a.titulares.length) || (Array.isArray(a?.suplentes) && a.suplentes.length)
  ));
  return res.status(internal.statusCode).json({
    ok: data.ok === true && internal.statusCode === 200,
    categoria: selected.nombre,
    totalPartidosDevueltos: matches.length,
    partidosDetectadosFfcv: data.debug?.partidosDetectadosFfcv ?? null,
    partidosJugados: played.length,
    partidosConActa: played.filter(p => p.actaLocal || p.actaVisitante).length,
    partidosConPlantilla: withLineup.length,
    partidos: played.map(p => ({
      jornada: p.jornada || null, fecha: p.fecha || '', rival: p.rival || '', resultado: p.resultado || '',
      local: lineupCounts(p.actaLocal), visitante: lineupCounts(p.actaVisitante)
    })),
    error: data.error || null,
    debug: data.debug || null
  });
}
