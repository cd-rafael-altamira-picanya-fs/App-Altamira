// El plazo mide tiempo fuera de la aplicación, no tiempo sin pulsar dentro de ella.
export const PLAZO_AUSENCIA_MS = 5 * 60 * 1000;
export const CLAVE_AUSENCIA = 'cdra_sesion_vence_fuera_v1';
export function crearControlAusencia({storage, ahora = Date.now, programar = setTimeout, cancelar = clearTimeout} = {}) {
  let vence = null, timer = null, avisado = false, callback = null;
  try {
    const raw = storage?.getItem(CLAVE_AUSENCIA);
    if (raw !== null && raw !== undefined) {
      const n = Number(raw);
      vence = Number.isFinite(n) && n > 0 ? n : ahora();
    }
  } catch {}
  const guardar = () => {
    try {
      if (vence === null) storage?.removeItem(CLAVE_AUSENCIA);
      else storage?.setItem(CLAVE_AUSENCIA, String(vence));
    } catch {}
  };
  const detener = () => { if (timer !== null) cancelar(timer); timer = null; };
  const caducada = () => vence !== null && ahora() >= vence;
  const comprobar = () => {
    detener();
    if (vence === null) return false;
    if (caducada()) {
      if (!avisado && callback) { avisado = true; callback(); }
      return true;
    }
    timer = programar(comprobar, Math.max(1, vence - ahora()));
    return false;
  };
  const salir = () => {
    if (vence === null) { vence = ahora() + PLAZO_AUSENCIA_MS; guardar(); }
    comprobar();
  };
  const reactivar = () => { detener(); vence = null; avisado = false; guardar(); };
  const volver = () => { if (!comprobar()) reactivar(); };
  // No se borra el plazo al cerrar: impide restaurar Firebase si el SO interrumpe el cierre.
  const cerrar = () => { detener(); vence = ahora(); avisado = true; guardar(); };
  const conectar = ({documento, ventana, haySesion, alCaducar}) => {
    callback = alCaducar;
    const ocultar = () => { if (haySesion() || vence !== null) salir(); };
    const visibilidad = () => { if (documento.hidden) ocultar(); else volver(); };
    const mostrar = () => { if (!documento.hidden) volver(); };
    documento.addEventListener('visibilitychange', visibilidad);
    ventana.addEventListener('pagehide', ocultar);
    ventana.addEventListener('pageshow', mostrar);
    if (documento.hidden) ocultar(); else volver();
    return () => {
      detener(); callback = null;
      documento.removeEventListener('visibilitychange', visibilidad);
      ventana.removeEventListener('pagehide', ocultar);
      ventana.removeEventListener('pageshow', mostrar);
    };
  };
  return { caducada, salir, volver, cerrar, reactivar, conectar };
}
