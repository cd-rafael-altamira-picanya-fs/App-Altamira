# Pruebas de recordatorios privados

Ejecutar desde la raíz: `node --test tests/cuotas-recordatorios.test.mjs`.

No requiere credenciales ni conexión a Firebase o Gmail. No activar envíos hasta comprobar las pruebas de integración, reglas privadas, autorización familiar y aislamiento de datos de pruebas. No habilitar producción.

## Verificación local — 17/12/2026

Node.js v22.16.0, ejecución aislada de `node --test tests/cuotas-recordatorios.test.mjs`: 14 pruebas, 14 correctas, 0 fallos, 0 omitidas. Se comprobaron los hashes Git de los archivos ejecutados: pruebas `627dc5bd30b0c7d8fa6603a036fb6405451c2dce`, módulo `c9a6669db39499406a50b138139ff5b986664bac`. No se conectó Firebase ni Gmail. Este resultado unitario no certifica las reglas de Firestore, la integración de familiares autorizados ni el envío automático real. Comando alternativo: `npm run test:cuotas`.

## Programador privado (desactivado)
El endpoint POST existente /api/send-aviso admite la acción programar_recordatorios_cuotas con un cursor opcional y un Bearer dedicado de al menos 32 caracteres. No acepta una lista de destinatarios. Máximo cinco cuotas revisadas por página, sin reintentos de reservas existentes. Un error detiene la página y conserva el cursor. Una respuesta correcta con siguiente no nulo permite que un programador autorizado continúe.
No se ha instalado ni activado ningún cron. Antes de programarlo, verificar un proyecto Firebase realmente separado, cuentas y datos ficticios, permisos y coste gratuito. Mantener ALTAMIRA_CUOTAS_PROGRAMADOR_HABILITADO y ALTAMIRA_CUOTAS_ENVIO_HABILITADO desactivados mientras falte esa comprobación. No introducir secretos en GitHub ni en el navegador.

## Ejecutor externo de pruebas
Desde la rama pruebas, ejecutar node scripts/programar-cuotas.mjs. Por defecto es una simulación sin conexiones. El modo activo requiere variables de entorno explícitas y solo llama a la URL fija de preview, sin seguir redirecciones. Máximo 10 páginas (50 cuotas revisadas) por ejecución; devuelve siguiente para continuar de manera controlada. Sin reintentos automáticos. No guardar secretos en el repositorio. 
Propuesta de horario (no activado): una vez por semana, lunes 09:00 Europe/Madrid. GitHub Actions schedule se ejecuta desde la rama predeterminada y Vercel Cron desde producción; por tanto no se configura ninguno en este proyecto. El ejecutor queda disponible para un programador externo autorizado cuando se compruebe el aislamiento y las cuotas gratuitas. No hay un servicio externo instalado ni contratado.
