// Prueba real de reglas solo en el emulador local. Nunca conecta con Firebase real.
import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

const host = process.env.FIRESTORE_EMULATOR_HOST;
assert.match(host || '', /^(127\.0\.0\.1|localhost):[0-9]{1,5}$/, 'Se necesita FIRESTORE_EMULATOR_HOST local; prohibido ejecutar contra Firebase real.');
const port = Number(host.split(':').at(-1));
assert.ok(port > 0 && port <= 65535);
const projectId = 'demo-altamira-reglas';
const rules = await readFile(new URL('../firestore.rules', import.meta.url), 'utf8');
const { initializeTestEnvironment, assertFails } = await import('@firebase/rules-unit-testing');
const { doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc } = await import('firebase/firestore');
const env = await initializeTestEnvironment({
  projectId,
  firestore: { host: '127.0.0.1', port, rules },
});

const paths = ['plantilla/demo-jugador', 'perfiles/demo-familia', 'avisos/demo-aviso', 'privado/demo-dato', 'plantilla/demo-jugador/historial/demo-partido'];
try {
  // Datos exclusivamente ficticios en el proyecto demo.
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    for (const path of paths) await setDoc(doc(db, path), { prueba: true });
    assert.equal((await getDoc(doc(db, paths[0]))).data().prueba, true);
  });
  const contexts = [
    ['sin sesión', env.unauthenticatedContext()],
    ['jugador', env.authenticatedContext('demo-jugador')],
    ['familia', env.authenticatedContext('demo-familia')],
    ['directiva (claim ficticio)', env.authenticatedContext('demo-directiva', { admin: true, role: 'Directiva' })],
  ];
  let count = 0;
  for (const [label, context] of contexts) {
    const db = context.firestore();
    for (const path of paths) {
      const current = doc(db, path);
      const parent = path.split('/').slice(0, -1).join('/');
      const fresh = doc(db, parent, 'demo-nuevo');
      const operations = [
        () => getDoc(current),
        () => getDocs(collection(db, parent)),
        () => setDoc(fresh, { prueba: true }),
        () => updateDoc(current, { prueba: false }),
        () => deleteDoc(current),
      ];
      for (const op of operations) {
        await assertFails(op());
        count++;
      }
    }
    console.log('Autorización directa denegada: ' + label);
  }
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    for (const path of paths) assert.equal((await getDoc(doc(db, path))).data().prueba, true);
  });
  console.log(count + ' operaciones directas denegadas; datos ficticios intactos.');
} finally {
  await env.cleanup();
}
