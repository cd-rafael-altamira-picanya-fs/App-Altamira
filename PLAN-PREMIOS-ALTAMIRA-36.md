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
| 2 | Premios por victorias colectivas | Primera victoria, rachas de 3/5/10, invicto 5, remontada, fortín y campeonato oficial. | Pendiente |
| 3 | Retos individuales y colectivos | Retos adaptados a la edad, objetivos positivos y comprobación de evidencias. | Pendiente |
| 4 | Barras de progreso de logros | Mostrar progreso real y próximo requisito sin dar por confirmado un dato ausente. | Pendiente |
| 5 | Siete niveles de prestigio | Bronce 1, Plata 3, Oro 6, Platino 10, Diamante 20, Élite 30, Leyenda 50; conservar medallas. | Pendiente |
| 6 | Celebraciones animadas | Confeti dorado, trofeo iluminado, sonido opcional; respetar movimiento reducido y evitar repetición. | Pendiente |
| 7 | Premios de la semana y del mes | Reconocimientos justificados por técnicos, sin popularidad ni sesgos por puesto. | Pendiente |
| 8 | Récords individuales y colectivos | Récords verificados por categoría, temporada y alcance. | Pendiente |
| 9 | Carnet deportivo personalizado | Tarjeta estilo videojuego, datos autorizados y estadísticas fiables. | Pendiente |
| 10 | Galería de trofeos por desbloquear | Colección visible con requisitos y estado conseguido/pendiente; no duplicar vitrina existente. | Pendiente |
| 11 | Gala anual Altamira | Resumen de temporada, premios, títulos y diplomas existentes. | Pendiente |
| 12 | Balón de Oro Altamira | Distinción deportiva de temporada; criterio y validación técnica explícitos. | Pendiente |
| 13 | Colección de trofeos desbloqueables | Completar el punto 10 con colecciones, filtros y progreso; compartir motor. | Pendiente |
| 14 | Trofeos legendarios y especiales | Invencible, tres hat-tricks, gol en debut, tres porterías a cero colectivas, remontadas, cinco temporadas y triple corona. | Pendiente |
| 15 | Desafío de la próxima jornada | Objetivos deportivos y de valores, elegidos por técnico. | Pendiente |
| 16 | Podio de la jornada | MVP, esfuerzo y compañerismo como tres distinciones diferentes, sin clasificar el valor personal. | Pendiente |
| 17 | Muro de récords históricos | Presentación histórica del motor del punto 8; fecha y evidencia de cada récord. | Pendiente |
| 18 | Mi historia en el Altamira | Cronología de hitos reales y logros conservados. | Pendiente |
| 19 | Trofeo itinerante del vestuario | Distinción semanal con histórico y motivo, sin retirar premios previos. | Pendiente |
| 20 | Gran desafío de temporada | Operación Gloria: objetivos colectivos adaptados a cada competición y edad. | Pendiente |
| 21 | ADN Altamira | Coraje, ambición, unión, respeto y lealtad; distinción cuando se acrediten los cinco valores. | Valores y presentación integrados; faltan medallas y regla de concesión. |
| 22 | El escudo que nos une | Reto de las cuatro categorías, metas comunes adaptadas al calendario. | Pendiente |
| 23 | Orgullo de vestir nuestra camiseta | Sangre azul, hermandad, corazón indomable, ejemplo, defensor del escudo, Altamira para siempre. | Pendiente |
| 24 | Mentalidad de campeón | Mensajes positivos tras victoria, empate o derrota, sin presión ni castigo. | Pendiente |
| 25 | Distinción de compañero a compañero | Agradecimientos positivos, moderación técnica, sin votaciones de popularidad, protección de menores. | Pendiente |
| 26 | Arenga del vestuario | Mensaje del entrenador para su equipo antes del encuentro. | Pendiente |
| 27 | Sala de trofeos de cada equipo | Vitrina colectiva con títulos, torneos, distinciones, rachas, récords y logros. | Pendiente |
| 28 | Leyenda de la Familia Altamira | Máxima distinción por trayectoria y valores; diferenciada de Leyenda Altamira existente. | Pendiente |
| 29 | El camino del campeón | Nace una promesa, Guerrero, Estrella, Orgullo, Campeón de corazón y Leyenda; diferenciar trayectoria de niveles por medallas. | Pendiente |
| 30 | La conquista de las estrellas | Constelación colectiva: victorias, unión, esfuerzo, superación, deportividad y trayectoria. | Pendiente |
| 31 | Premios sorpresa | Gol relámpago, gol decisivo final, remontada de tres, jornada perfecta, unión, recuperación, precisión y récord. | Pendiente |
| 32 | Cuenta atrás para la victoria | Próximo partido confirmado del calendario, contemplar aplazamientos y descansos. | Pendiente |
| 33 | El partido inolvidable | Álbum de encuentros especiales, imágenes autorizadas, resultados y valoración del entrenador. | Pendiente |
| 34 | Padrinos deportivos | Mentoría supervisada por el cuerpo técnico, sin mensajería privada entre menores y mayores. | Pendiente |
| 35 | El vestuario de los sueños | Objetivos personales privados y voluntarios, adaptados al jugador. | Pendiente |
| 36 | Juramento Altamira | Manifiesto voluntario, sin aceptación obligatoria ni registro de adhesión. | Código integrado; falta validar compilación y móvil. |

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
