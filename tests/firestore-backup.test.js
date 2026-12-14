import test from 'node:test';
import assert from 'node:assert/strict';
import { Timestamp, GeoPoint } from 'firebase-admin/firestore';
import { codificarCopiaFirestore as encode, decodificarCopiaFirestore as decode, decodificarDocumentoCopia as decodeDocument, identificadoresCopiaValidos } from '../server/firestore-backup.js';

test('round-trips nested Firestore values and special numbers', () => {
  const input = {
    fecha: new Timestamp(1760000000, 123456789),
    ubicacion: new GeoPoint(39.46, -0.37),
    bytes: Buffer.from([0, 1, 2, 255]),
    lista: [null, true, 'texto', -0, NaN, Infinity, -Infinity],
    mapa: { 't': 'texto normal', 'anidado': { valor: 12.5 } }
  };
  const output = decode(encode(input));
  assert.equal(output.fecha.seconds, input.fecha.seconds);
  assert.equal(output.fecha.nanoseconds, input.fecha.nanoseconds);
  assert.equal(output.ubicacion.latitude, input.ubicacion.latitude);
  assert.equal(output.ubicacion.longitude, input.ubicacion.longitude);
  assert.deepEqual(output.bytes, input.bytes);
  assert.ok(Object.is(output.lista[3], -0));
  assert.ok(Number.isNaN(output.lista[4]));
  assert.equal(output.lista[5], Infinity);
  assert.equal(output.lista[6], -Infinity);
  assert.equal(output.mapa.t, 'texto normal');
  assert.equal(output.mapa.anidado.valor, 12.5);
});

test('rejects malformed tagged objects and duplicate map keys', () => {
  assert.throws(() => decode({t:'timestamp',s:1,n:1000000000}));
  assert.throws(() => decode({t:'bytes',v:'not base64!'}));
  assert.throws(() => decode({t:'mapa',v:[['x',1],['x',2]]}));
  assert.throws(() => decode({t:'unknown',v:1}));
});

test('rejects unsupported values and unsafe integers', () => {
  assert.throws(() => encode(9007199254740992));
  assert.throws(() => encode(new Date()));
  assert.throws(() => encode({a: new Date()}));
});

test('rejects excessive nesting', () => {
  let value = 1;
  for (let i=0;i<42;i++) value = {nested:value};
  assert.throws(() => encode(value));
});

test('requires a map at the root of a restored document', () => {
  assert.deepEqual(decodeDocument(encode({nombre:'Altamira'})), {nombre:'Altamira'});
  for (const value of [null, 1, 'texto', {t:'array',v:[]}, {t:'numero',v:'NaN'}, {t:'timestamp',s:1,n:0}]) {
    assert.throws(() => decodeDocument(value));
  }
});

test('validates document IDs consistently before recovery', () => {
  const doc = id => ({id, datos:encode({nombre:'Altamira'})});
  assert.equal(identificadoresCopiaValidos([doc('equipo-1')]), true);
  for (const id of ['', '.', '..', '__reserved__', 'a/b', 'é'.repeat(751)]) assert.equal(identificadoresCopiaValidos([doc(id)]), false);
  assert.equal(identificadoresCopiaValidos([doc('a'),doc('a')]), false);
  assert.equal(identificadoresCopiaValidos([null]), false);
});
