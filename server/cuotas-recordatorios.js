// Validación pura: no realiza lecturas, escrituras ni envíos.
export function evaluarCuotaParaRecordatorio(registro, jugador, hoy) {
  const d = registro?.datos;
  if (!d || registro.archivado !== false) return {ok:false,motivo:'registro_no_activo'};
  if (!['pendiente','parcial'].includes(d.estado)) return {ok:false,motivo:'cuota_no_pendiente'};
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(d.jugadorPerfilId || '') || jugador?.id !== d.jugadorPerfilId || jugador.rol !== 'Jugador' || jugador.gestionProfileId || !jugador.authUid || !d.jugador || String(jugador.nombre || '').trim() !== d.jugador) return {ok:false,motivo:'perfil_no_validado'};
  const fechaValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
  if (!fechaValida(hoy) || !fechaValida(d.fecha) || d.fecha >= hoy) return {ok:false,motivo:'vencimiento_no_confirmado'};
  if (!Number.isFinite(Number(d.importe)) || Number(d.importe)<=0) return {ok:false,motivo:'importe_no_valido'};
  return {ok:true, requiereConfirmacionDestinatario:true};
}
