import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizarDorsalActaFfcv,normalizarPosicionActaFfcv,funcionesJugadorActaFfcv,insigniasJugadorActaFfcv,fusionarConvocatoriaFfcv} from '../src/actas-ffcv.js';
import {extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
const p=(nombre,dorsal,otro={})=>({nombre,dorsal,...otro});
const base={equipo_local:'Equipo Azul',equipo_visitante:'Equipo Verde',goles_local:0,goles_visitante:0};
test('Dorsal cero, prefijos y valores ausentes',()=>{
 assert.equal(normalizarDorsalActaFfcv(0),'0');assert.equal(normalizarDorsalActaFfcv('# 7'),'7');assert.equal(normalizarDorsalActaFfcv('N.º 9'),'9');
 for(const v of ['sin dorsal','-',null,'987654','ABC'])assert.equal(normalizarDorsalActaFfcv(v),'');
});
test('Demarcación explícita, no se interpreta código numérico',()=>{
 assert.equal(normalizarPosicionActaFfcv('PT'),'Portero/a');assert.equal(normalizarPosicionActaFfcv('Cierre'),'Cierre');assert.equal(normalizarPosicionActaFfcv('7'),'');assert.equal(normalizarPosicionActaFfcv('Por confirmar'),'');
});
test('Un guardameta puede ser capitán a la vez',()=>{
 assert.deepEqual(insigniasJugadorActaFfcv({capitan:true,portero:true}).map(x=>x.label),['C','PT']);
 assert.deepEqual(insigniasJugadorActaFfcv({posicion:'Portero/a',capitan:true}).map(x=>x.label),['C','PT']);
});
test('No deducir portero por dorsal ni capitán por titularidad',()=>{
 assert.deepEqual(insigniasJugadorActaFfcv({dorsal:1,titular:true}),[]);
});
test('Compatibilidad con insignias archivadas y corrección explícita',()=>{
 assert.deepEqual(insigniasJugadorActaFfcv({badge:'C'}).map(x=>x.label),['C']);
 assert.deepEqual(insigniasJugadorActaFfcv({badge:'PT',portero:false}),[]);
});
test('Dos fuentes conservan cargos independientes y corrección más reciente',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','7',{capitan:false,portero:true})]},{titulares:[p('A','7',{badge:'C'})]});
 assert.deepEqual(insigniasJugadorActaFfcv(r.titulares[0]).map(x=>x.label),['PT']);
});
test('Conflicto de capitán en la misma ficha no se presume afirmativo',()=>{
 const r=fusionarConvocatoriaFfcv({titulares:[p('A','7',{capitan:true}),p('A','7',{capitan:false})]});
 assert.deepEqual(insigniasJugadorActaFfcv(r.titulares[0]),[]);assert.deepEqual(r.titulares[0].funcionesEnRevision,['capitan']);
});
test('Ficha realista con doble cargo, dorsal cero y posición oficial',()=>{
 const r=extraerActaCompletaFfcv({...base,titulares_local:[{nombre_jugador:'A',numero_camiseta:0,demarcacion:'Portero/a',es_capitan:true,es_portero:true}]},'Equipo Azul','Equipo Verde');
 const a=r.actaLocal.titulares[0];assert.equal(a.dorsal,'0');assert.equal(a.posicion,'Portero/a');assert.deepEqual(insigniasJugadorActaFfcv(a).map(x=>x.label),['C','PT']);assert.equal(r.actaLocal.sistema,'');
});
test('Solo mostrar sistema cuando la fuente lo entrega',()=>{
 const r=extraerActaCompletaFfcv({...base,esquema_local:'1-2-2',titulares_local:[{nombre_jugador:'A',dorsal:5}]},'Equipo Azul','Equipo Verde');
 assert.equal(r.actaLocal.sistema,'1-2-2');
});
