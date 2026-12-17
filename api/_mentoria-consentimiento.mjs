// Validador puro: no concede acceso ni realiza escrituras.
// El llamador debe obtener todos los datos de fuentes privadas de servidor.
export function consentimientoMentoriaVigente({ consentimiento, solicitud, revision, perfil, huellaContactoActual, temporada, hoy } = {}) {
  const fecha = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
  if (!consentimiento || !solicitud || !revision || !perfil || !fecha(hoy)) return false;
  const c = consentimiento;
  return perfil.rol === 'Jugador' && typeof perfil.authUid === 'string' && !!perfil.authUid &&
    c.authUid === perfil.authUid && c.estado === 'vigente' && c.finalidad === 'mentoria_deportiva' &&
    c.versionProtocolo === '1' && c.temporada === temporada && /^\d{4}\/\d{2}$/.test(temporada) &&
    solicitud.estado === 'aprobada_sin_acceso' && solicitud.finalidad === c.finalidad &&
    typeof c.solicitudId === 'string' && /^[a-f0-9]{64}$/.test(c.solicitudId) && c.solicitudId === solicitud.id &&
    typeof c.revisionId === 'string' && /^[A-Za-z0-9]{20}$/.test(c.revisionId) &&
    c.revisionId === solicitud.revisionId && c.revisionId === revision.id &&
    revision.estado === 'revision_documental_registrada' &&
    !!revision.contactoId && revision.contactoId === solicitud.contactoId &&
    typeof huellaContactoActual === 'string' && /^[a-f0-9]{64}$/.test(huellaContactoActual) &&
    c.huellaContacto === revision.huellaContacto && revision.huellaContacto === huellaContactoActual &&
    c.evidenciaVerificada === true && c.participacionVoluntaria === true &&
    fecha(c.fechaConsentimiento) && fecha(c.fechaCaducidad) &&
    c.fechaConsentimiento <= hoy && hoy <= c.fechaCaducidad &&
    !c.revocadoEn;
}
