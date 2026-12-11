# Reglas obligatorias de protección de datos y cambios visuales

Estas reglas se aplican a todo trabajo en la aplicación C.D. Rafael Altamira Picanya.

## 1. Rama y entorno
- Trabajar exclusivamente en la rama `pruebas`.
- No modificar `main`, producción ni datos de producción.
- No desplegar a producción.
- Antes de editar, comprobar la rama y recuperar la versión actual de cada archivo que se vaya a tocar.

## 2. Separación entre presentación y datos
- Un cambio visual solo puede modificar estilos, clases, estructura de presentación y textos expresamente solicitados.
- No cambiar modelos de datos, claves, identificadores, colecciones, documentos, consultas, escrituras, reglas de acceso, API ni sincronizaciones como parte de una tarea visual.
- No renombrar ni eliminar propiedades, campos, componentes funcionales o manejadores que puedan estar conectados a datos.
- Si un ajuste visual exige tocar lógica o estructura con efectos sobre datos, detenerse y explicar el riesgo antes de hacerlo.

## 3. Operaciones destructivas prohibidas
- Nunca introducir `delete`, borrados por lotes, vaciados de colecciones, reinicios, truncados, reemplazos completos ni escrituras que sustituyan datos existentes durante una tarea visual.
- Nunca usar `set`/sobrescrituras de documentos cuando puedan eliminar campos existentes; preservar los campos no relacionados.
- No eliminar datos locales, cachés persistentes, perfiles, plantillas, partidos, actas, resultados, historiales, avisos ni configuraciones.
- No ejecutar migraciones, limpiezas, importaciones masivas ni cambios de esquema sin autorización expresa y un plan de recuperación.

## 4. Conservación y recuperación
- Hacer cambios pequeños, acotados y revisables.
- Conservar el contenido previo mediante Git y usar el SHA actualizado de cada archivo al editarlo.
- No usar comandos ni acciones de limpieza/reset/rebase destructivo.
- Ante un conflicto, desincronización o duda sobre qué versión contiene los datos correctos, parar y comparar; nunca elegir una versión que pueda sobrescribir datos sin confirmación.
- No afirmar que existe una copia de seguridad de los datos si no se ha verificado realmente.

## 5. Comprobaciones obligatorias
Antes de aceptar un cambio visual:
- Revisar el diff completo y confirmar que solo afecta al alcance solicitado.
- Buscar operaciones de borrado, reinicio, sustitución y cambios en persistencia o sincronización.
- Comprobar que no se han modificado Firebase/Firestore, API, autenticación, permisos, Gmail ni procesos de FFCV.
- Ejecutar la comprobación de compilación disponible y revisar errores.
- Verificar que las pantallas y funciones afectadas siguen presentes.
- Si no se puede comprobar algo, declararlo claramente; no darlo por probado.

## 6. Datos e historial deportivo
- Mantener íntegros los registros existentes de altas y bajas y los historiales.
- No confundir cambios de diseño con cambios de plantilla o movimientos deportivos.
- Respetar los permisos: cada jugador solo consulta su propio historial; Directiva y entrenadores autorizados pueden consultar los historiales de la plantilla.
- Los datos oficiales de partidos y actas no se inventan ni se sustituyen por datos manuales.

## 7. Costes y servicios
- No activar planes de pago, Blaze, servicios de pago ni operaciones que puedan generar costes.
- No añadir escrituras o procesos automáticos de Firebase por comodidad durante una tarea visual.
- No publicar credenciales, claves, tokens ni secretos.

## 8. Criterio de parada
Si no se puede garantizar que el cambio está aislado de los datos, no se realiza. Se informa del archivo, la operación y el riesgo, y se espera autorización.

**Regla principal:** ningún cambio visual justifica perder, borrar, reiniciar, sobrescribir o desincronizar datos existentes.
