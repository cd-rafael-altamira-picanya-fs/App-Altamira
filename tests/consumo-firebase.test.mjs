import test from 'node:test';
import assert from 'node:assert/strict';
import {LIMITES_FIRESTORE,calcularConsumoFirestore} from '../src/consumo-firebase.js';
test('referencias incluyen operaciones diarias, almacenamiento y transferencia mensual',()=>assert.deepEqual(LIMITES_FIRESTORE.map(x=>[x[0],x[2],x[3]]),[['lecturas',50000,'día'],['escrituras',20000,'día'],['eliminaciones',20000,'día'],['almacenamiento',1,'total'],['transferencia',10,'mes']]));
test('umbrales preventivos 60, 80 y 100 por ciento',()=>{for(const [v,e] of [['0','normal'],['29999','normal'],['30000','aviso'],['40000','alto'],['50000','limite'],['50001','limite']])assert.equal(calcularConsumoFirestore(v,50000).estado,e);});
test('restante nunca negativo',()=>{assert.equal(calcularConsumoFirestore('1000',50000).restante,49000);assert.equal(calcularConsumoFirestore('60000',50000).restante,0);});
test('admite GiB decimales y no documentos fraccionarios',()=>{assert.deepEqual(calcularConsumoFirestore('0.5',1,false),{porcentaje:50,restante:0.5,estado:'normal'});assert.equal(calcularConsumoFirestore('0.5',1),null);});
test('rechaza entradas vacías, negativas, infinitas o no numéricas',()=>{for(const v of ['', ' ', '-1','Infinity','NaN','1e9','9007199254740992'])assert.equal(calcularConsumoFirestore(v,50000),null);assert.equal(calcularConsumoFirestore('1',0),null);});
