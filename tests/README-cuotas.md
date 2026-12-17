# Pruebas de recordatorios privados

Ejecutar desde la raíz: `node --test tests/cuotas-recordatorios.test.mjs`.

No requiere credenciales ni conexión a Firebase o Gmail. No activar envíos hasta comprobar las pruebas de integración, reglas privadas, autorización familiar y aislamiento de datos de pruebas. No habilitar producción.

## Verificación local — 17/12/2026

Node.js v22.16.0, ejecución aislada de `node --test tests/cuotas-recordatorios.test.mjs`: 14 pruebas, 14 correctas, 0 fallos, 0 omitidas. Se comprobaron los hashes Git de los archivos ejecutados: pruebas `627dc5bd30b0c7d8fa6603a036fb6405451c2dce`, módulo `c9a6669db39499406a50b138139ff5b986664bac`. No se conectó Firebase ni Gmail. Este resultado unitario no certifica las reglas de Firestore, la integración de familiares autorizados ni el envío automático real. Comando alternativo: `npm run test:cuotas`.
