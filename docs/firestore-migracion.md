# Migración de reglas de Firestore — rama pruebas
Estado auditado: 29/12/2026. La regla objetivo es denegar lectura y escritura directa (`firestore.rules`). No tiene fecha de caducidad. El servidor debe autorizar cada operación.
 
| Operación heredada en App.jsx | Estado en Firebase aislado |
| --- | --- |
| 4 lecturas: plantilla, perfiles, avisos | Servicio de lectura segura; no caché compartida de estas listas |
| Escritura de plantilla y perfiles | Alta inicial y datos de contacto vía API; edición deportiva posterior pendiente |
| Creación de perfiles especiales de gestión | Bloqueada; pendiente de revisión de identidad y permisos |
| Edición manual de goles | Bloqueada; pendiente de una operación autorizada |
| Creación y edición de avisos | API de gestión, sin envío automático de correo en pruebas |
| Eliminación genérica | Bloqueada; no se deben eliminar documentos |
 
Las 11 llamadas de red heredadas del archivo principal pasan por `firestore-legado.js`, que deniega el piloto y las configuraciones incoherentes antes de llegar al SDK. Se conserva temporalmente la ruta histórica solo para el proyecto original. La búsqueda de importaciones Firestore en la rama predeterminada devolvió App.jsx y firebase.js; no es una enumeración exhaustiva de la rama pruebas.
 
## Condiciones antes de producción
- Verificar despliegue aislado y reglas publicadas en la consola correspondiente.
- Verificar registro, selector, lectura, edición autorizada, acceso denegado de usuarios ajenos y manejo de errores en navegador.
- Auditar los módulos servidor y completar operaciones pendientes; validar permisos de cuentas familiares y de menores.
- Revisar la configuración IAM y reglas efectivas del proyecto original, sin utilizar datos reales para pruebas.
- Solicitar aprobación expresa antes de modificar el entorno original. No extender el plazo de las reglas abiertas.
 
No se han publicado reglas ni realizado escrituras en Firebase. Las pruebas actuales son unitarias y de revisión estática, no una prueba real de autorización contra Firestore.

## Validación de las reglas en emulador local (sin Firebase real)
La prueba opcional `scripts/probar-reglas-firestore.mjs` usa únicamente un host de bucle local y el proyecto ficticio `demo-altamira-reglas`. No usar claves privadas ni seleccionar los proyectos del club. Comprueba 100 denegaciones (cuatro identidades, cinco rutas incluidas subcolecciones y cinco operaciones), y confirma que los documentos ficticios siguen intactos. La identidad de directiva tampoco puede acceder directamente: debe usar la API autorizada.

Desde una copia local de la rama pruebas, con Java, Node y las dependencias del repositorio:
```sh
npm install --no-save --package-lock=false @firebase/rules-unit-testing@3
npx firebase-tools emulators:exec --only firestore --project demo-altamira-reglas --config firebase.rules-test.json "node scripts/probar-reglas-firestore.mjs"
```
No usar `firebase deploy`. El comando requiere descargar herramientas si no están instaladas; no activa facturación. La matriz comprueba las reglas del archivo, no las reglas publicadas ni los controles de autorización de la API. Su resultado debe ser 100 denegaciones antes de considerar la revisión de producción.

## Verificación en consola Firebase (30/12/2026)

- Proyecto aislado `altamira-pruebas`: reglas publicadas con denegación permanente; lectura anónima simulada de `/plantilla/demo-jugador` rechazada.
- Proyecto real `cd-rafael-altamira-picanya-fs`: regla temporal publicada con vencimiento el 22/12/2026. La lectura y la creación simuladas en `/plantilla/demo-jugador`, con identidad ficticia autenticada, fueron rechazadas.
- Las operaciones se ejecutaron solo en la zona de pruebas de reglas, sin crear documentos, modificar datos ni publicar nuevas reglas. No se activó facturación.
- Para la fecha de comprobación, la regla temporal caducada y la propuesta de denegación permanente tienen el mismo efecto sobre clientes. La propuesta no restablece por sí sola el registro ni los accesos directos heredados. La API Admin necesita autorización propia; queda pendiente verificar la compatibilidad completa y ejecutar la matriz de 100 pruebas en emulador. No publicar en el proyecto real sin autorización y revisión.

## Compatibilidad del registro — pruebas locales (30/12/2026)

Se ejecutaron 13 pruebas unitarias (7 existentes y 6 nuevas en `tests/registro-reglas-compatibilidad.test.mjs`): todas correctas. Con datos ficticios y transacciones simuladas se comprobó el aislamiento de proyectos, dos cuentas distintas con un mismo nombre, varias fichas de una cuenta verificada, rechazo de roles/identificadores enviados por el cliente, protección de la fecha de nacimiento y rechazo de identidades inválidas. No se conectó a Firebase ni se solicitó correo real.

La revisión de `src/App.jsx`, `server/alta-jugador.js` y `api/historial-jugadores.js` confirma que el alta consulta primero `alta-jugador-disponibilidad`: el servidor rechaza deliberadamente el proyecto histórico y el navegador no crea una cuenta si falta la confirmación. Publicar la regla permanente por sí sola no cambia esa barrera. `sendEmailVerification` se solicita tras guardar una ficha con correo no verificado; no se ha probado su entrega real. Pendiente: pruebas de integración autenticadas del piloto, matriz emulador y análisis explícito de activación en el proyecto histórico, sin desactivar el aislamiento como atajo.

## Publicación autorizada en el proyecto real (30/12/2026)

Tras la autorización expresa de David, se publicó desde la consola Firebase en el proyecto `cd-rafael-altamira-picanya-fs`, base `(default)`, la política permanente `allow read, write: if false;`, equivalente a la política caducada para la fecha actual. Antes de publicar, la zona de pruebas rechazó una creación autenticada ficticia con la nueva regla. La consola confirmó la nueva versión activa (estrella, Hoy 1:39 a. m.) y dejó de mostrar cambios sin publicar. La versión anterior sigue en el historial. No se modificaron documentos, cuentas, facturación ni el proyecto aislado. Las indicaciones anteriores de no publicación reflejan la situación previa a esta autorización.

La publicación no habilita por sí misma el registro real ni verifica la entrega de correo. Sigue pendiente completar la compatibilidad de las API autorizadas y las pruebas integrales; la matriz local de 100 denegaciones en emulador no se ha ejecutado.

## Preparación del registro real — servidor (30/12/2026)

Se añade `destinoRegistroSeguro`: el alta en el proyecto real sigue desactivada por defecto. Solo admite preview de rama `pruebas`, ambos interruptores `ALTAMIRA_REGISTRO_REAL_HABILITADO` y `VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO` en `true`, proyecto histórico explícito y credencial del mismo proyecto. No se han configurado los interruptores. La disponibilidad devuelve el modo; la ruta de alta usa una instancia Admin con nombre y proyecto explícitos, sin reutilizar instancias de otros destinos. Las demás operaciones mantienen sus condiciones anteriores. El frontend todavía necesita adaptar el selector y formulario a este modo, y se requiere validación adicional antes de habilitarlo: no es autorización para crear datos reales ni un despliegue de producción.

17 pruebas unitarias de registro y aislamiento aprobadas (4 nuevas). La sintaxis del módulo API se comprobó con Node. Pruebas sin conexión a Firebase, sin correos y sin escrituras reales.

## Preparación del registro real — interfaz (30/12/2026)

El formulario, reintento, selector de fichas familiares y reenvío admiten el modo `real-autorizado` exclusivamente en preview de rama pruebas y con interruptor web explícito. Antes de crear o autenticar una cuenta, exige que la disponibilidad del servidor confirme exactamente el proyecto y modo. El resto de módulos mantiene la protección previa. Los interruptores continúan sin activar; no se han creado cuentas ni fichas. Se han ejecutado 19 pruebas unitarias (2 nuevas de cliente). Pendiente: compilación completa, navegador e integración, revisión del onboarding posterior al alta y autorización de activación. La matriz de reglas en emulador sigue pendiente.
