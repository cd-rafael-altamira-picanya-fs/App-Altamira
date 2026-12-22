import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularConsumoFirestore } from '../src/consumo-firebase.js';
import { identificadoresCopiaValidos, decodificarDocumentoCopia } from '../server/firestore-backup.js';
test('coma decimal y umbrales de consumo',()=>{
 assert.equal(calcularConsumoFirestore('0,8',1,false).estado,'alto');
 assert.equal(calcularConsumoFirestore('1,5',1,true),null);
 assert.equal(calcularConsumoFirestore('50000',50000).estado,'limite');
});
test('identificadores reservados y Unicode inválido',()=>{
 for(const id of ['__a\nb__','\ud800']) assert.equal(identificadoresCopiaValidos([{id,datos:{t:'mapa',v:[]}}]),false);
 assert.throws(()=>decodificarDocumentoCopia({t:'mapa',v:[['\ud800',1]]}));
});
