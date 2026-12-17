import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPizarra,moverFicha,registrarCambioPizarra,deshacerPizarra,rehacerPizarra } from '../src/pizarra-tactica.js';
const inicial=()=>({actual:crearPizarra(),anteriores:[],posteriores:[]});
test('cuatro sistemas con cinco fichas independientes',()=>{for(const s of ['2-2','3-1','4-0','1-2-1']){const p=crearPizarra(s);assert.equal(p.posiciones.length,5);assert.equal(p.sistema,s);p.posiciones[0][0]=0;assert.equal(crearPizarra(s).posiciones[0][0],50);}});
test('limita posiciones dentro de la pista y conserva original',()=>{const p=crearPizarra();const q=moverFicha(p,1,-50,200);assert.deepEqual(q.posiciones[1],[11,94]);assert.notDeepEqual(p.posiciones[1],q.posiciones[1]);assert.deepEqual(p.balon,q.balon);});
test('balón independiente y entradas inválidas ignoradas',()=>{const p=crearPizarra();assert.deepEqual(moverFicha(p,5,20,30).balon,[20,30]);assert.equal(moverFicha(p,6,30,30),p);assert.equal(moverFicha(p,0,NaN,30),p);});
test('deshacer y rehacer recuperan posiciones y sistemas',()=>{const h=inicial();const a=registrarCambioPizarra(h,moverFicha(h.actual,5,25,30));const b=registrarCambioPizarra(a,crearPizarra('2-2'));const c=deshacerPizarra(b);assert.deepEqual(c.actual,a.actual);assert.deepEqual(rehacerPizarra(c).actual,b.actual);assert.deepEqual(deshacerPizarra(c).actual,h.actual);});
test('limita historial a 30 y descarta rehacer tras un cambio nuevo',()=>{let h=inicial();for(let i=0;i<40;i++)h=registrarCambioPizarra(h,moverFicha(h.actual,5,20+i,40));assert.equal(h.anteriores.length,30);h=deshacerPizarra(h);assert.equal(h.posteriores.length,1);h=registrarCambioPizarra(h,crearPizarra('4-0'));assert.equal(h.posteriores.length,0);});
