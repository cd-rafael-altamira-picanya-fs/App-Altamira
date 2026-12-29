import test from 'node:test';
import assert from 'node:assert/strict';
import {fechaLocalAltamira,normalizarNacimiento,esCumpleanosAltamira,claveFelicitacionAltamira} from '../src/utils/cumpleanosAltamira.js';
import {prepararFelicitacion} from '../server/felicitaciones-altamira.js';
import {puedeCompartirCumpleanos} from '../server/privacidad-cumpleanos.js';
const ahora=new Date('2026-12-28T12:00:00Z');
for(const [v,e] of [['2000-02-29','2000-02-29'],['2001-02-29',null],['0000-01-01',null],['2000-13-01',null],['2000-04-31',null],[' 2000-12-28 ','2000-12-28'],[null,null],[123,null],['28/12/2000',null],['2000-12-28T00:00:00Z',null]])test('normalizar '+v,()=>assert.equal(normalizarNacimiento(v),e));
for(const [v,e] of [['2000-12-28',true],['2000-12-27',false],['2030-12-28',false],['1800-12-28',false],['2000-02-29',false]])test('cumple '+v,()=>assert.equal(esCumpleanosAltamira(v,ahora),e));
test('Madrid invierno',()=>assert.equal(fechaLocalAltamira(new Date('2026-12-27T23:30:00Z')),'2026-12-28'));
test('Madrid verano',()=>assert.equal(fechaLocalAltamira(new Date('2026-07-01T22:01:00Z')),'2026-07-02'));
test('claves distintas',()=>assert.notEqual(claveFelicitacionAltamira('a',ahora),claveFelicitacionAltamira('b',ahora)));
for(const [c,e] of [[{},'visible'],[{mensaje:'Hola'},'pendiente_moderacion'],[{mensaje:' '},null],[{mensaje:'x'.repeat(281)},null],[{destinatario:'a'},null],[{destinatario:'a/b'},null],[{reaccion:'x'},null]])test('envío '+JSON.stringify(c),()=>assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b',...c},ahora)?.estado??null,e));
const p={authUid:'a',consentimientoCumpleanos:true};const f={authUid:'a',fechaNacimiento:'1990-12-28'};
for(const [pp,ff,e] of [[p,f,true],[p,{...f,authUid:'b'},false],[p,{...f,fechaNacimiento:'2010-12-28'},false],[{...p,consentimientoCumpleanos:false},f,false],[p,null,false]])test('privacidad '+JSON.stringify([pp,ff]),()=>assert.equal(puedeCompartirCumpleanos(pp,ff,ahora),e));

import {cumpleanosDelMes} from '../src/utils/cumpleanosAltamira.js';
test('calendario filtra el mes y evita fechas inválidas',()=>{const l=[{id:'a',mesDia:'01-03'},{id:'b',mesDia:'02-29'},{id:'c',mesDia:'02-30'},{id:'d',mesDia:'02-01'}];assert.deepEqual(cumpleanosDelMes(l,2027,2).map(p=>[p.id,p.dia]),[['d',1],['b',28]]);assert.deepEqual(cumpleanosDelMes(l,2028,2).map(p=>p.dia),[1,29]);assert.deepEqual(cumpleanosDelMes(l,2027,1).map(p=>p.id),['a']);});
