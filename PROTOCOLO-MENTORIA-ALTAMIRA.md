# Mentoría deportiva grupal — protocolo pendiente de validación

La participación es voluntaria. No se habilita mensajería privada, intercambio de contactos ni encuentros individuales. El entrenador supervisa presencialmente toda actividad. La aprobación administrativa existente no equivale a consentimiento.

## Procedimiento propuesto
1. Directiva verifica identidad y representación legal mediante el flujo existente, así como fecha de nacimiento vinculada a la cuenta.
2. Entrega al representante una información específica sobre actividad, supervisión, finalidad, temporada, retirada y contacto del club. Recoge su autorización expresa y fechada fuera de la aplicación, por un canal verificado.
3. Antes de habilitar menores, implementar un registro privado independiente de consentimiento, vinculado a revisión, solicitud, temporada y versión del protocolo. No almacenar documentos de identidad ni firmas en colecciones públicas. Registrar quién comprobó la evidencia; no afirmar que existe si no se ha comprobado.
4. Comprobar autorización vigente y voluntad del menor antes de cada participación; una revocación, cambio de representante o fin de temporada impide nuevas participaciones. No conceder acceso a fichas ni datos privados a padrinos o familiares.
5. Mantener el bloqueo actual de menores hasta que se apruebe el protocolo y se pruebe el flujo íntegro.

## Pruebas de aceptación pendientes
- Adulto con edad verificada: flujo existente permitido.
- Menor sin consentimiento, solicitud solamente aprobada, autorización vencida o revocada: denegación.
- Cambio de titular, contacto o representación: denegación.
- Cuenta ajena, rol no autorizado, PIN inicial: denegación de gestión.
- Consentimiento específico vigente y participación voluntaria: solo habilitar tras implementar y validar el flujo.
- Revocación concurrente: ninguna nueva participación autorizada tras revocar.
- Sin exposición de contactos, documentos o datos privados a otros jugadores.

Estado: protocolo preparatorio, no implementación del consentimiento efectivo. Sin cambios en Firebase, permisos o producción. No requiere servicios de pago.

## Ejecución verificada de pruebas unitarias

17/12/2026 — Node.js v22.16.0, `node --test tests/mentoria-consentimiento.test.mjs`: 16 pruebas ejecutadas, 16 correctas, 0 fallos, 0 omitidas. Duración total 153,689248 ms. Los blobs de las copias ejecutadas se comprobaron con `git hash-object`: `api/_mentoria-consentimiento.mjs` = `b9b6cb4dff97d10cd77081b427f201fd94c0f23d`; `tests/mentoria-consentimiento.test.mjs` = `c9f01def27eb036a2d6f94ff7776d36b77ff2acb`. Coinciden con los blobs consultados en pruebas. No se conectó Firebase ni se ejecutó una compilación completa. El bloqueo de menores sigue vigente hasta verificar la integración y revocación.
