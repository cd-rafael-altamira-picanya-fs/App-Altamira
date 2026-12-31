import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {esMedallaDeTrayectoria,claveMedallaPeriodo} from '../src/medallas-automaticas.js';
const source=readFileSync(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
const start=source.indexOf('const manuales=[],automaticas=[],hitosVistos=new Set();',source.indexOf('// Consulta individual de reconocimientos persistidos'));
const end=source.indexOf('return res.status(200)',start);
assert.ok(start>=0&&end>start);
const partition=new Function('esMedallaDeTrayectoria','claveMedallaPeriodo','registros',source.slice(start,end)+'return {manuales,automaticas};').bind(null,esMedallaDeTrayectoria,claveMedallaPeriodo);
const records=[{id:'1',origen:'manual'},{id:'2',origen:'automatico'},{id:'3'}];
test('separa manuales',()=>assert.equal(partition(records).manuales.length,2));
test('separa automáticas',()=>assert.equal(partition(records).automaticas.length,1));
test('conserva registros históricos sin origen',()=>assert.equal(partition(records).manuales[1].id,'3'));
test('admite respuesta vacía',()=>assert.deepEqual(partition([]),{manuales:[],automaticas:[]}));
test('no pierde registros',()=>{const p=partition(records);assert.equal(p.manuales.length+p.automaticas.length,records.length);});

test('deduplica hitos automáticos de la temporada y conserva los de temporadas distintas',()=>{
 const base={origen:'automatico',medallaId:'primer-gol',temporada:'2026/27'};
 assert.equal(partition([{...base,id:'a'},{...base,id:'b'},{...base,id:'c',temporada:'2027/28'}]).automaticas.length,2);
});
