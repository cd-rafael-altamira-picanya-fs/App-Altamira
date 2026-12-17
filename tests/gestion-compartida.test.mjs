import test from 'node:test';
import assert from 'node:assert/strict';
import {esGestionCompartida} from '../server/gestion-compartida.js';
test('los tres perfiles designados tienen acceso idéntico',()=>{for(const id of ['directiva','dani','sergio'])assert.equal(esGestionCompartida(id),true);});
test('otros entrenadores, jugadores y valores manipulados quedan excluidos',()=>{for(const id of ['entrenador','segundo','jugador','admin','constructor','__proto__','Dani','sergio ','',null,undefined,{},['directiva']])assert.equal(esGestionCompartida(id),false);});
