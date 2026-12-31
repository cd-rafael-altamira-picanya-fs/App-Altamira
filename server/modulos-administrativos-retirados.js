// Las colecciones históricas se conservan; estas rutas no efectúan lecturas, escrituras ni envíos.
const AREAS_RETIRADAS = new Set(['cuotas','renovaciones','documentacion_jugadores','documentos','actas','colaboradores','economia','agenda']);
const ACCIONES_GESTION = new Set(['guardar-registro-directiva','archivar-registro-directiva','recuperar-registro-directiva']);
const ACCIONES_RETIRADAS = new Set(['crear-tarea-directiva','actualizar-tarea-directiva','estado-tarea-directiva','archivar-tarea-directiva','preparar-confirmacion-cuotas-familiar','aceptar-confirmacion-cuotas-familiar']);
export function peticionAdministrativaRetirada(req) {
  if(req.method==='GET') return String(req.query?.tipo||'')==='tareas-directiva' || (String(req.query?.tipo||'')==='gestion-directiva' && AREAS_RETIRADAS.has(String(req.query?.area||'')));
  if(req.method!=='POST') return false;
  const accion=String(req.body?.action||'');
  return ACCIONES_RETIRADAS.has(accion) ||
    (ACCIONES_GESTION.has(accion) && AREAS_RETIRADAS.has(String(req.body?.area||''))) ||
    (accion==='registrar-solicitud-autorizacion-familiar' && String(req.body?.finalidad||'')==='comunicaciones_economicas');
}
export function avisoEconomicoRetirado(req) {
  return req.method==='POST' && ['recordatorio_cuota','programar_recordatorios_cuotas'].includes(String(req.body?.accion||''));
}
