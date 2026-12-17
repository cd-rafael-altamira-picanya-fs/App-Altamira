# Plan maestro · Premios Altamira (36 puntos)

Aprobado por el usuario el 17/12/2026. Exclusivamente rama `pruebas`. Este documento conserva las propuestas y distingue el código implementado de las pruebas pendientes; no supone que una propuesta ya esté operativa.

## Condiciones obligatorias

- Preservar los 52 tipos existentes y todos los registros, diplomas, impresión, exportación, historial y papelera.
- No tocar producción, no borrar datos, no contratar servicios ni generar costes. No forzar despliegues mientras Vercel bloquee el plan gratuito (HTTP 402). Los commits quedan guardados, sin presuponer que se hayan encolado.
- Priorizar cálculos puros sobre los datos ya cargados; no introducir lecturas adicionales periódicas de Firebase. Concesiones persistentes con autorización en servidor, idempotencia, identidad de jugador estable y auditoría.
- No inferir participación de un suplente por figurar en acta, ni asistencias de gol, paradas, minutos o resultados no publicados. Distinguir resultados oficiales, evidencia parcial y valoraciones del entrenador. No atribuir victorias escolares con 0–0 cuando FFCV no publica el marcador real. No contabilizar autogoles como tantos personales.
- No penalizar lesiones, descansos, ausencias justificadas ni tiempo de juego. Consentimiento y privacidad de menores; objetivos personales privados, no exponer datos sensibles. No incentivar presión excesiva ni comparaciones negativas.
- Unificar reglas y catálogo con identificadores estables, evitar duplicidades (8/17, 10/13, 5/29). No modificar los estilos de impresión existentes.
- Verificar por bloque: pruebas unitarias, compilación, accesibilidad móvil, permisos, no regresiones y revisión visual. No marcar terminado hasta comprobarlo.

## Lista de seguimiento

| Nº | Bloque | Alcance | Estado |
| --- | --- | --- | --- |
| 1 | Nueva portada Hall of Fame | Portada azul y dorada, navegación a secciones existentes, accesible en móvil. | Código integrado; falta validar compilación y móvil. |
| 2 | Premios por victorias colectivas | Primera victoria, rachas de 3/5/10, invicto 5, remontada, fortín y campeonato oficial. | Código integrado: rachas y victorias calculadas, remontadas con secuencia de goles concordante con marcador y palmarés documental; pendiente pruebas y acreditaciones reales. |
| 3 | Retos individuales y colectivos | Retos adaptados a la edad, objetivos positivos y comprobación de evidencias. | Código integrado: catálogo común, planificación y acreditación de retos individuales privados y colectivos, con historial; pendiente pruebas de permisos y móvil. |
| 4 | Barras de progreso de logros | Mostrar progreso real y próximo requisito sin dar por confirmado un dato ausente. | Código integrado: barras de progreso y siguiente objetivo; pendiente validar. |
| 5 | Siete niveles de prestigio | Bronce 1, Plata 3, Oro 6, Platino 10, Diamante 20, Élite 30, Leyenda 50; conservar medallas. | Código integrado en vitrina privada: siete niveles por tipos distintos de medallas activas de la temporada; pendiente validar criterio, compilación y móvil. |
| 6 | Celebraciones animadas | Confeti dorado, trofeo iluminado, sonido opcional; respetar movimiento reducido y evitar repetición. | Código integrado: celebración voluntaria con copa, confeti dorado y sonido opcional; movimiento reducido; falta comprobar compilación y móvil. |
| 7 | Premios de la semana y del mes | Reconocimientos justificados por técnicos, sin popularidad ni sesgos por puesto. | Código integrado: concesión semanal y mensual independiente, con periodo calculado en servidor, transacción, auditoría y vitrina; pendiente pruebas y móvil. |
| 8 | Récords individuales y colectivos | Récords verificados por categoría, temporada y alcance. | Código integrado: archivo de evidencias colectivas y privadas por acta y temporada, máximos, empates y exclusión de conflictos; pendiente ejecución de pruebas. |
| 9 | Carnet deportivo personalizado | Tarjeta estilo videojuego, datos autorizados y estadísticas fiables. | Código integrado: carnet privado con premios, partidos y goles acreditados en actas identificadas mediante vínculo propio; totales parciales si faltan actas, pendiente validar. |
| 10 | Galería de trofeos por desbloquear | Colección visible con requisitos y estado conseguido/pendiente; no duplicar vitrina existente. | Código integrado: vitrina colectiva con requisitos y filtros; pendiente validar. |
| 11 | Gala anual Altamira | Resumen de temporada, premios, títulos y diplomas existentes. | Código integrado: gala de premios y acceso al registro documental de títulos por temporada; pendiente validar datos y funcionamiento. |
| 12 | Balón de Oro Altamira | Distinción deportiva de temporada; criterio y validación técnica explícitos. | Código integrado: Balón de Oro reutiliza premio de temporada, guía de criterios y motivo mínimo de 30 caracteres en servidor; pendiente validar criterios con técnicos y ejecutar pruebas. |
| 13 | Colección de trofeos desbloqueables | Completar el punto 10 con colecciones, filtros y progreso; compartir motor. | Código integrado junto al punto 10; pendiente validar. |
| 14 | Trofeos legendarios y especiales | Invencible, tres hat-tricks, gol en debut, tres porterías a cero colectivas, remontadas, cinco temporadas y triple corona. | Código integrado: tres distinciones legendarias personales con validación de servidor, remontadas y triple corona documental; pendiente pruebas y acreditaciones reales. |
| 15 | Desafío de la próxima jornada | Objetivos deportivos y de valores, elegidos por técnico. | Código integrado: selección y acreditación de objetivos de jornada por encuentro, categoría y temporada; pendiente verificar documentos reales. |
| 16 | Podio de la jornada | MVP, esfuerzo y compañerismo como tres distinciones diferentes, sin clasificar el valor personal. | Código integrado: tres distinciones por encuentro con acta oficial, selección de partido, comprobación de categoría/temporada y deduplicación transaccional; pendiente pruebas con documentos reales. |
| 17 | Muro de récords históricos | Presentación histórica del motor del punto 8; fecha y evidencia de cada récord. | Código integrado: archivo histórico consultable por temporada, sin sobrescribir evidencias; pendiente pruebas. |
| 18 | Mi historia en el Altamira | Cronología de hitos reales y logros conservados. | Código integrado: cronología de reconocimientos y movimientos privados de trayectoria; pendiente verificar vínculo y datos. |
| 19 | Trofeo itinerante del vestuario | Distinción semanal con histórico y motivo, sin retirar premios previos. | Código integrado: trofeo itinerante semanal independiente con historial, motivo, auditoría y deduplicación por jugador y semana; admite varios reconocidos; pendiente validar. |
| 20 | Gran desafío de temporada | Operación Gloria: objetivos colectivos adaptados a cada competición y edad. | Código integrado: objetivos de temporada por categoría con planificación y acreditación de técnicos; pendiente pruebas. |
| 21 | ADN Altamira | Coraje, ambición, unión, respeto y lealtad; distinción cuando se acrediten los cinco valores. | Código integrado: ADN independiente con cinco reconocimientos manuales de la misma temporada, motivo razonado y concesión de Directiva; falta validar ejecución y criterios con el club. |
| 22 | El escudo que nos une | Reto de las cuatro categorías, metas comunes adaptadas al calendario. | Código integrado: reto común y seguimiento de acreditación de las cuatro categorías mediante consulta bajo demanda; pendiente pruebas. |
| 23 | Orgullo de vestir nuestra camiseta | Sangre azul, hermandad, corazón indomable, ejemplo, defensor del escudo, Altamira para siempre. | Código integrado: seis distinciones independientes con catálogo, vitrina y validación de servidor para Directiva; motivo razonado; pendiente verificar. |
| 24 | Mentalidad de campeón | Mensajes positivos tras victoria, empate o derrota, sin presión ni castigo. | Código integrado: mensajes y reflexiones adaptados al resultado, con alternativa escolar; pendiente validar. |
| 25 | Distinción de compañero a compañero | Agradecimientos positivos, moderación técnica, sin votaciones de popularidad, protección de menores. | Código integrado: agradecimiento voluntario moderado, visible al destinatario sin identidad del remitente; no genera medalla automática. Pendiente pruebas. |
| 26 | Arenga del vestuario | Mensaje del entrenador para su equipo antes del encuentro. | Código integrado: publicación de arengas predefinidas por encuentro y categoría, consulta del jugador vinculado; pendiente pruebas. |
| 27 | Sala de trofeos de cada equipo | Vitrina colectiva con títulos, torneos, distinciones, rachas, récords y logros. | Código integrado: sala de trofeos y acceso al palmarés documental filtrable por categoría y temporada; pendiente validar datos. |
| 28 | Leyenda de la Familia Altamira | Máxima distinción por trayectoria y valores; diferenciada de Leyenda Altamira existente. | Código integrado: Leyenda de la Familia independiente, con concesión de Directiva, motivo razonado y visualización privada; pendiente verificar criterios y ejecución. |
| 29 | El camino del campeón | Nace una promesa, Guerrero, Estrella, Orgullo, Campeón de corazón y Leyenda; diferenciar trayectoria de niveles por medallas. | Código integrado: etapas voluntarias privadas con validación técnica; pendiente pruebas. |
| 30 | La conquista de las estrellas | Constelación colectiva: victorias, unión, esfuerzo, superación, deportividad y trayectoria. | Código integrado: cinco estrellas por acreditación de las cuatro categorías y estrella de victorias calculada; pendiente pruebas. |
| 31 | Premios sorpresa | Gol relámpago, gol decisivo final, remontada de tres, jornada perfecta, unión, recuperación, precisión y récord. | Código integrado: cinco distinciones sorpresa vinculadas al acta, remontadas y jornada perfecta con cuatro victorias semanales verificadas; pendiente pruebas y aprobación de criterios. |
| 32 | Cuenta atrás para la victoria | Próximo partido confirmado del calendario, contemplar aplazamientos y descansos. | Código integrado: cuenta atrás por días, preparación y mensajes del próximo encuentro; pendiente validar casos reales. |
| 33 | El partido inolvidable | Álbum de encuentros especiales, imágenes autorizadas, resultados y valoración del entrenador. | Código integrado: fotografías JPEG comprimidas, lectura privada bajo demanda, declaración de autorización por Directiva, retirada y cupo global de 200; pendiente pruebas reales y revisión de autorización, almacenamiento y móvil. |
| 34 | Padrinos deportivos | Mentoría supervisada por el cuerpo técnico, sin mensajería privada entre menores y mayores. | Código integrado: consentimiento estacional privado y revocable, validación de mentoría grupal y comprobación de vigencia posterior; pendiente pruebas de integración, revisión de seguridad y coherencia de mensajes de Directiva. |
| 35 | El vestuario de los sueños | Objetivos personales privados y voluntarios, adaptados al jugador. | Código integrado: objetivos privados voluntarios con conservación y retirada, sin acceso de Directiva; pendiente pruebas. |
| 36 | Juramento Altamira | Manifiesto voluntario, sin aceptación obligatoria ni registro de adhesión. | Código integrado: manifiesto voluntario y modo de lectura colectiva sin registro; pendiente validar compilación y móvil. |

## Orden de ejecución

1. Portada y navegación; valores y manifiesto (1, 21, 36).
2. Motor deportivo puro de resultados oficiales, progreso, rachas y retos (2–4, 8, 14, 17, 20, 22, 24, 27, 30–32).
3. Colección, prestigio, trayectoria y carnet (5, 9, 10, 13, 18, 29).
4. Reconocimientos de técnicos, familia, retos y mentoría (7, 15, 16, 19, 21, 23, 25, 26, 28, 33–35).
5. Celebración, gala y Balón de Oro (6, 11, 12); revisión integral de los 36 puntos.

## Avances

- `2163069`: componente de portada, navegación, ADN y manifiesto.
- `f8516fd`: integración en App.jsx, destinos de navegación existentes.
- Pendiente validar GitHub Actions y, cuando se restablezca el límite gratuito, Vercel y la vista móvil.


### Avances posteriores al inicio

- `7155e13`: pruebas del motor colectivo.
- `86b159b`: siguiente reto y objetivos.
- `46be848`: evolución personal por áreas.
- `e82363c`: misiones rotativas.
- `2884e74`, `06e4bea`, `65f5158`: muro y prueba.
- `3128c69`, `4bb0825`, `1c4d7d3`: cuenta atrás y prueba.
- `8f35d77`: celebraciones.
- `d544147`: vitrina colectiva.
- `7ed3955`: hitos personales.
- `3f8113e`: guía de valores.
- `506c292`: objetivos del club.
- `0e6ba9f`: legado.
- `c072eaa`: insignias conmemorativas privadas.
- `7f124c3`: siete niveles de prestigio por tipos distintos de medallas activas de la temporada seleccionada (criterio por validar).

Último READY comprobado: `4bb0825`. No acredita los commits posteriores ni la ejecución de pruebas unitarias. Siguiente paso: verificar pruebas, compilación y móvil; avanzar en los bloques pendientes sin duplicar lo existente.


### Avances del bloque 7–18

- `2dfb431`: reconocimientos por semana y mes.
- `0c5f31e`: carnet privado deportivo.
- `0f8f784`, `6c618ce`, `9157fdf`: gala y Balón de Oro.
- `4fedc2d`, `902aca5`: trofeos legendarios.
- `4f451f1`, `e686db0`, `288e1aa`: desafío de jornada y prueba.
- `4b39eb7`: podio provisional y cronología privada.
- `4044c38`, `62b7991`, `703303f`: récords observados y pruebas.

Pendiente ejecutar pruebas y verificar compilación. No se han modificado permisos ni datos.


### Avances del bloque 19–21

- `6465e92`: historial semanal del trofeo del vestuario y ADN privado.
- `14cc528`: gran desafío adaptado a categorías escolares y federadas.

Falta validación técnica, concesión recurrente autorizada y verificación de compilación y móvil.


### Avances del bloque 22–24

- `edacf98`: misión común del escudo y reflexión deportiva por resultado.
- `5b5d0d0`: seis símbolos de orgullo de la camiseta, vinculados a reconocimientos existentes.

Pendiente validar criterios, acreditación y compilación.


### Avances del bloque 25–27

- `f77c7cf`: preparación de agradecimientos sin envío ni almacenamiento.
- `f45c7dd`, `da24c69`: arenga en borrador local y sala de trofeos unificada.

Pendiente flujo autorizado de moderación, publicación por equipo, acreditación de títulos y pruebas de compilación y móvil.


### Avances del bloque 28–30

- `2406458`: camino del campeón y propuesta de Leyenda de la Familia.
- `eb9202b`: constelación colectiva y estrella de victorias.

Pendiente concesión autorizada, criterios técnicos, seguimiento y verificación de compilación y móvil.


### Avances del bloque 31–33

- `d819a43`: motor de sorpresas verificables.
- `08b343f`: presentación de sorpresas, recuerdos de partidos y preparación de cuenta atrás.
- `64cdd04`: pruebas unitarias de sorpresas, pendientes de ejecución.

Falta acreditar eventos de acta y reconocimientos, álbum autorizado y valoración técnica. Pendiente compilación y pruebas.


### Avances del bloque 34–36

- `fa3613c`: mentoría supervisada y lectura colectiva voluntaria del juramento.
- `e25cede`: vestuario de los sueños, borrador local privado.

Primera pasada por los 36 puntos terminada. No equivale a 36 funcionalidades completas. Siguiente fase: cerrar las carencias funcionales de cada fila parcial, comprobar permisos y privacidad, ejecutar pruebas y compilar; verificar el despliegue de pruebas antes de cualquier publicación definitiva. No se toca producción.


### Segunda fase: bloque 6, 9, 21, 23 y 28

- `eba66a9`: copa, confeti y sonido voluntario.
- `0bcfeba`, `1e23468`, `ef38784`, `f0f5881`: siete distinciones especiales, catálogo y servidor.
- `4fd145f`, `11fa540`, `c960bdd`: ADN validado en servidor y carnet con conteos de premios privados.

No se han creado medallas reales ni ejecutado escrituras de Firestore en estas modificaciones. La validación de ADN reutiliza el conjunto de hasta 2000 medallas de la consulta existente; debe revisarse su alcance cuando crezca el historial. Quedan pendientes las estadísticas exactas de goles/partidos, pruebas, compilación y móvil.


### Segunda fase: bloque 7, 9, 12, 16 y 19

- `e95ade2`, `c67ecc8`, `3ed8795`: seis premios periódicos y por partido, concesión transaccional, auditoría y presentación.
- `dd590bf`, `48f723d`: carnet con estadísticas de actas oficiales e identidad propia vinculada, sin consulta adicional de Firebase.
- Balón de Oro: justificación técnica de al menos 30 caracteres en servidor y criterios indicados en formulario.

Inspección estática de coherencia del catálogo realizada. No se han ejecutado pruebas ni compilación ni escrituras reales en Firebase. Falta validar que los documentos de partidos guardados contienen los datos de acta requeridos, verificar privacidad y probar los flujos desde móvil. Los datos del carnet son los acreditados disponibles, no totales históricos absolutos. No se limita el premio periódico a un único ganador por equipo.


### Segunda fase: bloque 3, 15, 20, 22 y 30

- `e8829b9`, `46c15f3`, `dbe2071`, `29a85b8`, `6f81496`: catálogo, servidor, panel de retos, constelación y consulta privada. Pendiente comprobar permisos, estados de partidos, compilación y móvil.


### Segunda fase: bloque 2, 8, 11, 14 y 27

- `531901d`, `98f3875`, `dc73d6f`: registro documental de títulos y récords personales.
- `3ec0f01`, `6d0f1e3`, `90b9936`, `9ca61a2`: remontadas por actas concordantes, sala de trofeos, gala y prueba unitaria añadida.

La acreditación documental de títulos es declarada por Directiva; el sistema no comprueba externamente los documentos. Pendientes los récords permanentes, gol de debut y cinco temporadas. No se han ejecutado pruebas ni compilación ni escrituras reales en Firebase. Falta verificar las reglas y los flujos antes de publicación.


### Segunda fase: archivo de récords y vida deportiva

- `07187b0`, `64976da`, `3e9b0f3`, `3336191`, `e2c71ac`, `9c58c4a`, `e8692d1`: archivo de evidencias de actas, récords privados y colectivos y pruebas añadidas.
- `e5e6f40`, `c850e6e`, `6e50df9`, `819b335`: vida deportiva con historial privado, objetivos, etapas, agradecimientos moderados, mentoría y arengas.

### Segunda fase: cuatro funciones finales

- `da97bc3`, `1c140af`, `491b59e`, `a12e59f`: distinciones legendarias y sorpresa verificadas.
- `a4313ad`, `a6f2b87`, `ef09e01`: álbum documental y protección de concesión única del debut.
- `20ecbfb`, `0ac821b`: jornada perfecta según cuatro victorias de la misma semana.
- `1a69934`, `807a10b`: finalidad familiar de mentoría y revisión documental, sin habilitar menores.

Pendientes específicos: fotografías autorizadas y procedimiento efectivo de consentimiento familiar de menores. Los criterios deportivos nuevos requieren ratificación del club. No se han ejecutado pruebas de integración, compilación ni escrituras reales en Firebase. Las modificaciones están exclusivamente en pruebas; no se activa ningún permiso familiar nuevo.

## Revisión final — primera pasada estática (17/12/2026)

- 33: `ed8fb40`, `92dad94`, `3100597`: validador de JPEG, servidor privado y componente móvil. Máximo 200 imágenes de 100 KiB de JPEG, equivalentes a aproximadamente 26,1 MiB de cadenas base64 antes de metadatos e índices. Las imágenes archivadas cuentan en el cupo. Sin Cloud Storage.
- 34: `a7d9ad1`, `a654784`, `c834398`, `d36c6b6`, `7fba64a8`, `f42b60b`, `336adff`: registro, revocación, consulta y validación estacional y estado vigente. Revisar textos y respuestas del registro que todavía indican participación deshabilitada, aunque existe una operación separada de validación.
- Consultados en la rama pruebas los ocho componentes de premios, retos, récords, palmarés, vida deportiva y álbum, App.jsx, el servidor de historial y el catálogo de distinciones. Se localizaron referencias de los bloques principales. Esta inspección por componentes y búsqueda de términos no acredita cada requisito individual de los 36 puntos.
- Estado: 36 bloques con código registrado según el plan, ninguno se declara validado integralmente por esta revisión. Falta contraste requisito por requisito (en particular todos los trofeos y premios sorpresa), pruebas automatizadas reproducibles, permisos, integración, compilación y móvil. No se ejecutaron pruebas ni se escribió en Firebase durante esta revisión. No se ha comprobado un READY nuevo.
