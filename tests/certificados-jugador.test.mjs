import test from 'node:test';
import assert from 'node:assert/strict';
import {jugadoresCertificables,seleccionarJugadorCertificado} from '../src/certificados-jugador.js';
const a={id:'a',rol:'Jugador',nombre:'Jugador A'},b={id:'b',rol:'Jugador',nombre:'Jugador B'};
test('selección por ID no cambia al reordenar',()=>{assert.equal(seleccionarJugadorCertificado([a,b],'b'),b);assert.equal(seleccionarJugadorCertificado([b,a],'b'),b);});
test('no sustituye un perfil desaparecido por otro',()=>{assert.equal(seleccionarJugadorCertificado([a],'b'),null);assert.equal(seleccionarJugadorCertificado([a],''),null);});
test('excluye perfiles de gestión, incompletos y duplicados',()=>{assert.deepEqual(jugadoresCertificables([a,b,{...b},{id:'c',rol:'Directiva',nombre:'Gestor'},{id:'d',rol:'Jugador',nombre:'Gestor',gestionProfileId:'directiva'},{rol:'Jugador',nombre:'Sin ID'},{id:'e',rol:'Jugador',nombre:' '}]),[a]);assert.equal(seleccionarJugadorCertificado([a,{...a,rol:'Directiva'}],'a'),null);});
