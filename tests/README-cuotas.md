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

## Preparación de Firebase independiente (sin activar)
1. Crear un proyecto separado en Spark y comprobar que no tiene facturación habilitada. Configurar Authentication y Firestore con datos ficticios y reglas privadas. No copiar datos reales de menores.
2. En Vercel, solo Preview/rama pruebas, configurar FIREBASE_SERVICE_ACCOUNT con la credencial del proyecto independiente y GESTION_SESSION_SECRET nuevo para ese entorno. No modificar variables compartidas ni de producción.
3. Configurar los seis VITE_FIREBASE_* públicos de la aplicación web del nuevo proyecto: API_KEY, AUTH_DOMAIN, PROJECT_ID, STORAGE_BUCKET, MESSAGING_SENDER_ID y APP_ID. Añadir VITE_ALTAMIRA_FIREBASE_PRUEBAS_PROJECT_ID y VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID con los identificadores verificados. Configurar ALTAMIRA_CUOTAS_FIREBASE_PRUEBAS_PROJECT_ID y ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID con los mismos valores. No incluir credenciales privadas en variables VITE_.
4. Activar VITE_ALTAMIRA_FIREBASE_AISLADO únicamente para la configuración completa de pruebas. Ejecutar node scripts/verificar-firebase-aislado.mjs en el entorno de pruebas con sus variables; no imprime secretos ni realiza conexiones. La validación no demuestra que las credenciales funcionen ni que el plan sea Spark.
5. Validar acceso de usuarios ficticios, reglas desplegadas y separación efectiva antes de habilitar comunicaciones. Mantener todos los interruptores de envío desactivados hasta entonces.

La rama sigue usando su configuración anterior mientras no se active el modo explícito. No se ha creado un proyecto, configurado credenciales ni activado el aislamiento remoto.

La compilación mediante npm run build ejecuta una comprobación previa sin conexiones. Si se activa el modo aislado o cualquiera de los tres interruptores de cuotas, exige coincidencia de los identificadores públicos y de la credencial del servidor, y bloquea configuraciones incompletas. La compilación habitual sin activar estas funciones no cambia. No sustituye a verificar el aislamiento real, las reglas y el plan gratuito. Usar npm run build como comando de compilación en Vercel.
