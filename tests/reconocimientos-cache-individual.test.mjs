import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const match = source.match(/const fusionar=\(anteriores,nuevos\)=>\{[\s\S]*?return \[\.\.\.mapa\.values\(\)\];\s*\};/);
assert.ok(match, 'Debe existir la fusión individual de reconocimientos');
const merge = new Function('jugadorId', match[0] + '\nreturn fusionar;')('rosa');

test('reemplaza la copia histórica por el reconocimiento recuperado', () => {
  const fresh = {id:'m1', jugadorId:'rosa', visible:true};
  assert.deepEqual(merge([{id:'m1', jugadorId:'historico', soloLectura:true}], [fresh]), [fresh]);
});
test('conserva los reconocimientos de otros jugadores y rechaza respuestas ajenas', () => {
  const other = {id:'m2', jugadorId:'otro'};
  assert.deepEqual(merge([other], [{id:'m3', jugadorId:'otro'}]), [other]);
});
test('elimina duplicados por identificador y registros propios obsoletos', () => {
  const fresh = {id:'m1', jugadorId:'rosa'};
  assert.deepEqual(merge([{id:'antiguo', jugadorId:'rosa'}], [fresh, fresh]), [fresh]);
});

test('una respuesta vacía conserva los registros históricos de solo lectura y los ajenos', () => {
  const historical = {id:'h1', jugadorId:'rosa', soloLectura:true};
  const other = {id:'m2', jugadorId:'otro'};
  assert.deepEqual(merge([historical, other, {id:'m3', jugadorId:'rosa'}], []), [historical, other]);
});
test('ignora reconocimientos nuevos sin identificador', () => {
  assert.deepEqual(merge([], [{jugadorId:'rosa'}, {id:'', jugadorId:'rosa'}]), []);
});
