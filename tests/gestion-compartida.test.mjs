import test from 'node:test';
import assert from 'node:assert/strict';
import {esGestionCompartida} from '../server/gestion-compartida.js';
test('los tres perfiles designados tienen acceso idéntico',()=>{for(const id of ['directiva','dani','sergio'])assert.equal(esGestionCompartida(id),true);});
test('otros entrenadores, jugadores y valores manipulados quedan excluidos',()=>{for(const id of ['entrenador','segundo','jugador','admin','constructor','__proto__','Dani','sergio ','',null,undefined,{},['directiva']])assert.equal(esGestionCompartida(id),false);});

test('las dos rutas de gestión general aplican la misma lista de perfiles antes de consultar o modificar registros',async()=>{
  const {readFile}=await import('node:fs/promises');
  const source=await readFile(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
  for(const anchor of ["if (req.method === 'GET' && String(req.query?.tipo || '') === 'gestion-directiva')","if (req.method === 'POST' && ['guardar-registro-directiva','archivar-registro-directiva','recuperar-registro-directiva']"]){
    const i=source.indexOf(anchor);assert.ok(i>=0);const section=source.slice(i,i+1500);
    assert.match(section,/authorizeAttendance\(req, auth, true\)/);
    assert.match(section,/!esGestionCompartida\(user\.management\?\.profileId\)/);
    assert.doesNotMatch(section,/user\.management\.profileId !== 'directiva'/);
  }
});
