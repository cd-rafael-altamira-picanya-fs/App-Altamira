# Ficha deportiva compartida — pendiente de implementación

Los jugadores autenticados podrán abrir la ficha deportiva de sus compañeros desde Plantilla, Liga, Goleadores y Premios. Reutilizar una misma ficha con fotografía autorizada, nombre deportivo, dorsal, categoría, posición, trayectoria por temporadas, partidos, goles, estadísticas, récords, medallas, trofeos y reconocimientos autorizados. Mantener diseño azul y dorado existente.

## Seguridad
- Exponer únicamente campos deportivos autorizados mediante lista explícita de campos permitidos en servidor.
- Teléfonos y correos exclusivamente para Directiva y entrenadores autorizados; nunca incluirlos en respuestas, cachés ni documentos accesibles a otros jugadores.
- No compartir fecha de nacimiento completa, datos familiares, médicos, credenciales ni identificadores privados. Fotografías y diplomas sujetos a autorización y protección de menores.
- Acceso autenticado, lectura sin modificación para jugadores. Comprobar roles en servidor y reglas de Firebase; no confiar únicamente en ocultación visual.
- No alterar producción, borrar datos ni generar costes.

## Verificación pendiente
Probar navegación desde todas las tarjetas, coherencia con actas FFCV, permisos por rol, acceso directo a API y Firestore, ausencia de datos privados en respuestas y cachés. No declarar implementado hasta superar pruebas.
