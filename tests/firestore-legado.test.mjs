import test from 'node:test';
import assert from 'node:assert/strict';
import {crearAccesoFirestoreLegado,permitirFirestoreLegado} from '../src/firestore-legado.js';
const original='cd-rafael-altamira-picanya-fs',piloto='altamira-pruebas';
const operaciones=['getDocs','addDoc','setDoc','updateDoc','deleteDoc'];
test('toda operación de red se bloquea en pruebas y configuraciones incoherentes',async()=>{
 for(const config of [{proyectoAuth:piloto,proyectoDb:piloto,aislado:true},{proyectoAuth:piloto,proyectoDb:piloto,aislado:false},{proyectoAuth:original,proyectoDb:piloto,aislado:false},{proyectoAuth:original,proyectoDb:original,aislado:true},{}]){
  const sdk=Object.fromEntries(operaciones.map(k=>[k,()=>assert.fail('No debe ejecutar SDK')]));
  assert.equal(permitirFirestoreLegado(config),false);
  const acceso=crearAccesoFirestoreLegado(config,sdk);
  for(const k of operaciones)await assert.rejects(acceso[k]('ref'),{code:'altamira/firestore-directo-bloqueado'});
 }
});
test('el modo histórico conserva el SDK existente sin cambiar argumentos',async()=>{
 const config={proyectoAuth:original,proyectoDb:original,aislado:false};
 const sdk=Object.fromEntries(operaciones.map(k=>[k,(...args)=>Promise.resolve([k,...args])]));
 const acceso=crearAccesoFirestoreLegado(config,sdk);
 assert.equal(permitirFirestoreLegado(config),true);
 for(const k of operaciones)assert.deepEqual(await acceso[k]('ref',{a:1}),[k,'ref',{a:1}]);
});
