import test from 'node:test';
import assert from 'node:assert/strict';
import {crearPizarra,moverFicha,registrarCambioPizarra,deshacerPizarra,rehacerPizarra} from '../src/pizarra-tactica.js';
test('pizarra independiente y límites del campo',()=>{
 const a=crearPizarra(), b=crearPizarra();
 const c=moverFicha(a,0,-100,200);
 assert.deepEqual(c.posiciones[0],[11,94]);
 assert.deepEqual(a,b);
 assert.equal(moverFicha(a,9,10,20),a);
 assert.equal(moverFicha(a,0,NaN,20),a);
});
test('deshacer y rehacer movimientos del balón',()=>{
 const a=crearPizarra();
 const b=moverFicha(a,5,20,30);
 const estado=registrarCambioPizarra({actual:a,anteriores:[],posteriores:[]},b);
 assert.deepEqual(deshacerPizarra(estado).actual,a);
 assert.deepEqual(rehacerPizarra(deshacerPizarra(estado)).actual,b);
});
