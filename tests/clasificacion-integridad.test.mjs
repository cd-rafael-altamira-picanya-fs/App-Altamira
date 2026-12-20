import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretarClasificacionOficialFfcv} from '../api/sincronizar-partidos.js';
import {validarClasificacionRecibidaFfcv,totalEquiposClasificacionFfcv} from '../src/clasificacion-ffcv.js';
const codigos={grupo:'10',competicion:'20',equipoCodigo:'99'};
const esperado={grupo:'10',competicion:'20',equipo:'99',jornada:4};
const fila=(codequipo,posicion,nombre='Equipo '+codequipo)=>({codequipo,nombre,posicion,puntos:9,jugados:3,ganados:3,empatados:0,perdidos:0,goles_a_favor:8,goles_en_contra:2,puntos_sancion:0});
const datos={codigo_grupo:'10',codigo_competicion:'20',jornada:4,total_equipos:2,clasificacion:[fila('99',2),fila('100',1)]};
const parse=d=>interpretarClasificacionOficialFfcv(d,codigos,4);
const respuesta=(d=datos)=>({ok:true,grupo:'10',competicion:'20',jornada:4,totalEquiposOficial:d.total_equipos,clasificacion:parse(d)});
test('Tabla oficial ordenada, puntos y sanciones respetados',()=>{
 const d={...datos,clasificacion:[{...fila('99',2),puntos:6,puntos_sancion:-3},fila('100',1)]};
 const r=parse(d);assert.deepEqual(r.map(f=>f.posicion),[1,2]);assert.equal(r[1].pts,6);assert.equal(r[1].puntosSancion,-3);assert.equal(r[1].competicionCodigo,'20');
});
test('Rechazar competición, grupo y jornada incorrectos',()=>{
 for(const cambio of [{codigo_competicion:'200'},{codigo_grupo:'100'},{jornada:3}])assert.throws(()=>parse({...datos,...cambio}));
});
test('Rechazar tabla truncada frente a total explícito',()=>assert.throws(()=>parse({...datos,clasificacion:[fila('99',1)]}),/incompleta/));
test('No dar por completo un orden con huecos',()=>assert.throws(()=>parse({...datos,clasificacion:[fila('99',1),fila('100',3)]}),/posiciones/));
test('No aceptar tabla sin el Altamira',()=>assert.throws(()=>parse({...datos,clasificacion:[fila('98',1),fila('100',2)]}),/Altamira/));
test('No aceptar equipos o posiciones duplicados',()=>{
 assert.throws(()=>parse({...datos,clasificacion:[fila('99',1),fila('99',2)]}));
 assert.throws(()=>parse({...datos,clasificacion:[fila('99',1),fila('100',1)]}));
});
test('Validar metadatos de cada fila al recibirla en el móvil',()=>{
 const r=respuesta();r.clasificacion[0].competicionCodigo='500';assert.throws(()=>validarClasificacionRecibidaFfcv(r,esperado),/Fila/);
});
test('No aceptar regresión de jornada ni tablas parciales que pierden equipos',()=>{
 const previo=parse(datos);const r=respuesta({...datos,total_equipos:undefined,clasificacion:[fila('99',1)]});
 assert.throws(()=>validarClasificacionRecibidaFfcv(r,esperado,previo),/Faltan equipos/);
 assert.throws(()=>validarClasificacionRecibidaFfcv(respuesta(),esperado,previo.map(f=>({...f,jornadaOficial:5}))),/anterior/);
});
test('Una reducción respaldada por total oficial puede ser válida',()=>{
 const r=respuesta({...datos,total_equipos:1,clasificacion:[fila('99',1)]});
 assert.equal(validarClasificacionRecibidaFfcv(r,esperado,parse(datos)).length,1);
});
test('No inferir total de equipos si no está publicado',()=>{
 assert.equal(totalEquiposClasificacionFfcv(undefined),null);assert.throws(()=>totalEquiposClasificacionFfcv('abc'));
 assert.equal(validarClasificacionRecibidaFfcv(respuesta(),esperado).length,2);
});
