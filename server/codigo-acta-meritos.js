function normalizarCodigo(valor) {
  if (typeof valor === 'number' && Number.isSafeInteger(valor)) valor = String(valor);
  if (typeof valor !== 'string') return '';
  const codigo = valor.trim();
  return /^\d{1,20}$/.test(codigo) ? codigo.replace(/^0+/, '') : '';
}

function parametrosOficiales(enlace) {
  if (typeof enlace !== 'string') return [];
  try {
    const url = new URL(enlace, 'https://ffcv.es');
    if (url.username || url.password) return [];
    const ruta = url.origin + url.pathname;
    if (ruta !== 'https://ffcv.es/competiciones/partidos/partido.php' &&
        ruta !== 'https://competiciones.ffcv.es/partidos/partido.php') return [];
    return [...url.searchParams.getAll('cod_partido'), ...url.searchParams.getAll('cod_acta')];
  } catch {
    return [];
  }
}

// Solo identifica el encuentro. La procedencia y la participación se comprueban aparte.
export function codigoActaMeritos(partido) {
  const campos = ['codActa', 'codigoActa', 'codacta', 'cod_acta', 'id_acta', 'codigo_acta', 'cod_partido', 'codpartido'];
  const valores = campos.map(campo => partido?.[campo])
    .filter(v => v != null && !(typeof v === 'string' && !v.trim()));
  valores.push(...parametrosOficiales(partido?.urlPartido));
  const codigos = new Set(valores.map(normalizarCodigo));
  return codigos.size === 1 ? [...codigos][0] : '';
}
