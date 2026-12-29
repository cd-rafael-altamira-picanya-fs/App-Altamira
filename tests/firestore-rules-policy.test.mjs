import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Durante la migración las operaciones privadas deben pasar por el servidor.
// No se deben reabrir colecciones completas: plantilla y perfiles contienen
// contactos, y algunos perfiles históricos contienen PIN personales.
// Esta comprobación de código fuente no sustituye al emulador de reglas.
const source = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
const normalized = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/\s+/g, ' ').trim();

test('la política transitoria deniega todas las operaciones directas del cliente', () => {
  assert.equal(normalized, "rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { match /{document=**} { allow read, write: if false; } } }");
});

test('la política no vuelve a depender de una fecha de caducidad temporal', () => {
  assert.doesNotMatch(normalized, /request\.time|timestamp\.date/);
});
