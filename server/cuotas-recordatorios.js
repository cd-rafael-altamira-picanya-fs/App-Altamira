import { createHash } from 'node:crypto';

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

// Los argumentos deben proceder de registros privados leídos por el servidor,
// nunca de una declaración del navegador.
export function evaluarDestinatario(perfilId, solicitud, confirmacion, cuenta) {
  if (!perfilId || solicitud?.finalidad !== 'comunicaciones_economicas' ||
      solicitud.estado !== 'aprobada_sin_acceso' || !solicitud.id ||
      !solicitud.revisionId || !solicitud.contactoId) return {ok:false,motivo:'autorizacion_no_vigente'};
  if (confirmacion?.perfilId !== perfilId || confirmacion.solicitudId !== solicitud.id ||
      confirmacion.revisionId !== solicitud.revisionId || confirmacion.contactoId !== solicitud.contactoId ||
      confirmacion.estado !== 'confirmada' || !confirmacion.authUid ||
      confirmacion.authUid !== cuenta?.uid || cuenta.emailVerified !== true || cuenta.disabled !== false)
    return {ok:false,motivo:'destinatario_no_confirmado'};
  const correo = String(cuenta.email || '').trim().toLowerCase();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(correo) ||
      correo !== String(confirmacion.correo || '').trim().toLowerCase())
    return {ok:false,motivo:'correo_no_verificado'};
  return {ok:true,correo};
}

 // Solo titular adulto; familiares requieren un flujo de autorización independiente.
 // fechaNacimiento debe proceder de una ficha privada validada, nunca del cliente.
export function evaluarDestinatarioTitular(jugador, cuentaAuth, fechaNacimiento, hoy) {
  const fechaValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
  if (!fechaValida(fechaNacimiento) || !fechaValida(hoy) || fechaNacimiento > hoy) return {ok:false,motivo:'edad_no_acreditada'};
  const edad = Number(hoy.slice(0,4))-Number(fechaNacimiento.slice(0,4))-(hoy.slice(5)<fechaNacimiento.slice(5)?1:0);
  if (edad < 18 || edad > 120) return {ok:false,motivo:'requiere_representante_autorizado'};
  const correo = String(cuentaAuth?.email || '').trim().toLowerCase();
  if (!jugador?.authUid || cuentaAuth?.uid !== jugador.authUid || cuentaAuth.disabled !== false || cuentaAuth.emailVerified !== true || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(correo) || correo !== String(jugador.correo || '').trim().toLowerCase()) return {ok:false,motivo:'correo_no_verificado'};
  return {ok:true,correo};
}

// Read-only: requires a separate identity confirmation and a current documentary review.
export async function resolverDestinatarioFamiliar(db, auth, perfilId, jugadorUid) {
  const denegar = {ok:false,motivo:'representante_no_confirmado'};
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(perfilId || '') || !jugadorUid) return denegar;
  const confirmacion = (await db.collection('cuotas_destinatarios_familiares_privados').doc(perfilId).get()).data();
  if (confirmacion?.estado !== 'confirmada' || confirmacion.perfilId !== perfilId ||
      confirmacion.jugadorUid !== jugadorUid || !confirmacion.authUid || confirmacion.authUid === jugadorUid ||
      !/^[a-f0-9]{64}$/.test(confirmacion.solicitudId || '') ||
      !/^[A-Za-z0-9]{20}$/.test(confirmacion.revisionId || '') ||
      !(confirmacion.contactoId === 'principal' || /^[a-f0-9]{64}$/.test(confirmacion.contactoId || ''))) return denegar;
  const solicitud = (await db.collection('autorizaciones_familiares_privadas').doc(perfilId).collection('solicitudes').doc(confirmacion.solicitudId).get()).data();
  if (solicitud?.estado !== 'aprobada_sin_acceso' || solicitud.finalidad !== 'comunicaciones_economicas' ||
      solicitud.contactoId !== confirmacion.contactoId || solicitud.revisionId !== confirmacion.revisionId) return denegar;
  const revision = (await db.collection('revisiones_representacion_privadas').doc(perfilId).collection('revisiones').doc(confirmacion.revisionId).get()).data();
  if (revision?.estado !== 'revision_documental_registrada' || revision.contactoId !== confirmacion.contactoId ||
      !revision.huellaContacto || confirmacion.huellaContacto !== revision.huellaContacto) return denegar;
  const contacto = confirmacion.contactoId === 'principal'
    ? (await db.collection('contactos_tutores_privados').doc(perfilId).get()).data()
    : (await db.collection('contactos_familiares_adicionales').doc(perfilId).get()).data()?.contactos?.find(c=>c.id===confirmacion.contactoId);
  if (!contacto?.verificado || !['madre','padre','tutor_legal'].includes(contacto.relacion) ||
      createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex') !== revision.huellaContacto) return denegar;
  let cuenta;
  try { cuenta = await auth.getUser(confirmacion.authUid); } catch (e) {
    if (e?.code === 'auth/user-not-found') return denegar;
    throw e;
  }
  return evaluarDestinatario(perfilId,{...solicitud,id:confirmacion.solicitudId},confirmacion,cuenta);
}

 // Lectura privada desde Admin SDK. No invocar desde un endpoint sin autorización de gestión.
export async function resolverDestinatarioCuota(db, auth, registroId) {
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(registroId || '')) return {ok:false,motivo:'cuota_no_valida'};
  const hoy = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const registro = (await db.collection('cuotas_club').doc(registroId).get()).data();
  const id = registro?.datos?.jugadorPerfilId;
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(id || '')) return {ok:false,motivo:'perfil_no_vinculado'};
  const perfil = (await db.collection('perfiles').doc(id).get()).data();
  const jugador = perfil ? {...perfil,id} : null;
  const elegibilidad = evaluarCuotaParaRecordatorio(registro,jugador,hoy);
  if (!elegibilidad.ok) return elegibilidad;
  const fecha = (await db.collection('fechas_nacimiento_privadas').doc(id).get()).data();
  if (!fecha?.fechaNacimiento || fecha.fechaVerificada !== fecha.fechaNacimiento || fecha.authUid !== jugador.authUid) return {ok:false,motivo:'edad_no_acreditada'};
  const cuenta = await auth.getUser(jugador.authUid);
  return evaluarDestinatarioTitular(jugador,cuenta,fecha.fechaNacimiento,hoy);
}

 // Reserva conservadora: un recordatorio por cuota, sin reintentos automáticos.
 // Solo llamar tras autorizar gestión y validar destinatario en servidor.
export async function reservarRecordatorioCuota(db, registroId, actorUid, FieldValue) {
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(registroId || '') || !actorUid) throw new Error('Reserva no válida.');
  const cuotaRef = db.collection('cuotas_club').doc(registroId);
  const envioRef = db.collection('cuotas_recordatorios_privados').doc(registroId);
  return db.runTransaction(async tx => {
    const cuota = (await tx.get(cuotaRef)).data();
    const previo = await tx.get(envioRef);
    if (!cuota || cuota.archivado !== false || !['pendiente','parcial'].includes(cuota.datos?.estado)) return {ok:false,motivo:'cuota_no_pendiente'};
    if (previo.exists) return {ok:false,motivo:'recordatorio_ya_reservado'};
    tx.create(envioRef,{estado:'reservado',registroId,actorUid,creadoEn:FieldValue.serverTimestamp()});
    return {ok:true};
  });
}

 // Selección de candidatos, sin envíos ni escrituras. El llamador debe estar autorizado.
 // Cada página tiene un máximo de 25 lecturas de cuotas; continuar mediante cursor.
export async function listarCandidatosRecordatorio(db, cursor = null, limite = 25) {
  const max = Math.min(25, Math.max(1, Number.isInteger(limite) ? limite : 25));
  if (cursor !== null && !/^[A-Za-z0-9_-]{1,180}$/.test(cursor)) throw new Error('Cursor no válido.');
  let consulta = db.collection('cuotas_club').orderBy('__name__').limit(max);
  if (cursor) consulta = consulta.startAfter(cursor);
  const pagina = await consulta.get();
  const hoy = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const candidatos = pagina.docs.filter(doc => {
    const r = doc.data(), d = r.datos;
    return r.archivado === false && ['pendiente','parcial'].includes(d?.estado) &&
      /^[A-Za-z0-9_-]{1,180}$/.test(d.jugadorPerfilId || '') &&
      typeof d.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.fecha) && d.fecha < hoy;
  }).map(doc => doc.id);
  return {candidatos, revisadas:pagina.size, siguiente:pagina.size === max ? pagina.docs[pagina.docs.length-1].id : null};
}
