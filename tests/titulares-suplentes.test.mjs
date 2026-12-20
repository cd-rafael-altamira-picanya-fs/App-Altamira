import test from 'node:test';
import assert from 'node:assert/strict';
import {fusionarConvocatoriaFfcv,conservarPlantillaEnActaFfcv,datosParticipacionActa} from '../src/actas-ffcv.js';
import {extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
const p=(nombre,dorsal,extra={})=>({nombre,dorsal,...extra});
const base={equipo_local:'Equipo Azul',equipo_visitante:'Equipo Verde',goles_local:0,goles_visitante:0};
test('Duplicados entre lista general y titular se consolidan por identidad',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','7')],sinClasificar:[p('A','7',{posicion:'Cierre'})]});
 assert.equal(r.titulares.length,1);assert.equal(r.titulares[0].posicion,'Cierre');assert.equal(r.sinClasificar.length,0);
});
test('Una contradicción en la misma acta queda sin clasificar',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','7')],suplentes:[p('A','7')]});
 assert.equal(r.titulares.length,0);assert.equal(r.suplentes.length,0);assert.equal(r.sinClasificar[0].titularidadEnRevision,true);
 assert.deepEqual(r.sinClasificar[0].rolesObservadosActa,['titulares','suplentes']);
});
test('Una corrección oficial posterior no duplica titular y suplente',()=>{
 const r=fusionarConvocatoriaFfcv({suplentes:[p('A','7')]},{titulares:[p('A','7')]});
 assert.equal(r.suplentes.length,1);assert.equal(r.titulares.length,0);assert.equal(r.suplentes[0].rolesObservadosActa.length,2);
});
test('Dorsal ausente se completa solo si inequívoco',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','')]},{titulares:[p('A','7')]});
 assert.equal(r.titulares.length,1);assert.equal(r.titulares[0].dorsal,'7');
});
test('Homónimos con dorsales distintos se mantienen separados',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','7')],suplentes:[p('A','8')]});
 assert.equal(r.titulares.length,1);assert.equal(r.suplentes.length,1);
});
test('Suplencia no implica participación ni minutos',()=>{
 const r=fusionarConvocatoriaFfcv({suplentes:[p('A','7')]});
 assert.equal(r.suplentes[0].participacion,undefined);assert.equal(r.suplentes[0].minutosDisputados,undefined);
});
test('Una sola ficha con participación contradictoria queda en revisión',()=>{
 assert.deepEqual(datosParticipacionActa({participo:false,minutosDisputados:10}),{participacionEnRevision:true});
 const r=fusionarConvocatoriaFfcv({suplentes:[p('A','7',{participacion:'no_disputada'}),p('A','7',{participacion:'confirmada'})]});
 assert.equal(r.suplentes[0].participacionEnRevision,true);assert.equal(r.suplentes[0].participacion,undefined);
});
test('Minutos explícitos preservados y 0 minutos no implica suplencia disputada',()=>{
 assert.deepEqual(datosParticipacionActa({minutosDisputados:0}),{minutosDisputados:0});
 assert.deepEqual(datosParticipacionActa({minutosDisputados:8}),{participacion:'confirmada',minutosDisputados:8});
});
test('Parser detecta conflicto titular suplente de la FFCV',()=>{
 const r=extraerActaCompletaFfcv({...base,titulares_local:[{nombre_jugador:'A',dorsal:7}],suplentes_local:[{nombre_jugador:'A',dorsal:7}]},'Equipo Azul','Equipo Verde');
 assert.equal(r.actaLocal.sinClasificar.length,1);assert.equal(r.actaLocal.sinClasificar[0].titularidadEnRevision,true);assert.equal(r.recuento.local,0);
});
test('Consulta parcial posterior conserva jugadores no incluidos en la nueva respuesta',()=>{
 const r=conservarPlantillaEnActaFfcv({titulares:[p('A','7')]},{titulares:[p('A','7'),p('B','8')]});
 assert.equal(r.titulares.length,2);
});
test('Homónimo sin dorsal queda pendiente si hay dos dorsales posibles',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','7'),p('A','')],suplentes:[p('A','8')]});
 assert.equal(r.titulares.length,1);assert.equal(r.suplentes.length,1);assert.equal(r.sinClasificar[0].titularidadEnRevision,true);
});
