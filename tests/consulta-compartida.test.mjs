import test from 'node:test';
import assert from 'node:assert/strict';
import {crearConsultaCompartida} from '../src/consulta-compartida.js';
test('comparte una lectura simultánea del mismo alcance y permite refrescar al finalizar',async()=>{
 const q=crearConsultaCompartida(); let llamadas=0;
 const consultar=()=>++llamadas;
 const a=q.ejecutar('A',consultar), b=q.ejecutar('A',consultar);
 assert.equal(a,b); assert.equal(await a,1); assert.equal(await q.ejecutar('A',consultar),2);
});
test('cambio de alcance cancela la anterior y la finalización antigua no invalida la nueva',async()=>{
 const q=crearConsultaCompartida();let resolverA,resolverB,control;
 const a=q.ejecutar('A',c=>{control=c;return new Promise(r=>resolverA=r)});
 await Promise.resolve();
 const b=q.ejecutar('B',()=>new Promise(r=>resolverB=r)); await Promise.resolve();
 assert.equal(control.signal.aborted,true);resolverA('antiguo');await a;
 assert.equal(q.ejecutar('B',()=>assert.fail('petición duplicada')),b);
 resolverB('nuevo');assert.equal(await b,'nuevo');
});
test('cerrar sesión antes de ejecutar impide la consulta; los errores permiten reintentar',async()=>{
 const q=crearConsultaCompartida();
 const a=q.ejecutar('A',()=>assert.fail('consulta cancelada'));q.cancelar();await a;
 await assert.rejects(q.ejecutar('B',()=>{throw Error('fallo')}),/fallo/);
 assert.equal(await q.ejecutar('B',()=>42),42);
});
