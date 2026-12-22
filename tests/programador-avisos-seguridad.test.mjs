import test from 'node:test';
import assert from 'node:assert/strict';
import { procesarPaginaRecordatorios, secretoProgramadorValido } from '../server/cuotas-recordatorios.js';

test('programador rechaza credenciales ausentes o incorrectas', () => {
  const secreto = 'a'.repeat(40);
  assert.equal(secretoProgramadorValido(undefined,secreto),false);
  assert.equal(secretoProgramadorValido('Bearer '+ 'b'.repeat(40),secreto),false);
  assert.equal(secretoProgramadorValido('Bearer '+secreto,secreto),true);
});

test('programador limita el lote a cinco y elimina duplicados', async () => {
  const vistos=[];
  const r=await procesarPaginaRecordatorios({limite:100,listar:async(c,l)=>{
    assert.equal(l,5);
    return {candidatos:['a','a','b'],revisadas:3,siguiente:null};
  },procesar:async id=>{vistos.push(id);return {ok:true};}});
  assert.deepEqual(vistos,['a','b']);
  assert.equal(r.enviadas,2);
});

test('programador conserva cursor y detiene lote ante error', async () => {
  const vistos=[];
  const r=await procesarPaginaRecordatorios({cursor:'inicio',listar:async()=>({candidatos:['a','b'],revisadas:2,siguiente:'fin'}),procesar:async id=>{vistos.push(id);return {error:'simulado'};}});
  assert.deepEqual(vistos,['a']);
  assert.equal(r.errores,1);
  assert.equal(r.siguiente,'inicio');
});
