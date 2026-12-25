import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
const slug=source.match(/const slug = v=>[^\n]+/)[0];
const start=source.indexOf('const compatible=(abreviado,completo)=>{');
const end=source.indexOf('\n        };',start);
assert.ok(start>=0&&end>start);
const compatible=new Function(slug+'\n'+source.slice(start,end+11)+'\nreturn compatible;')();
test('admite tildes y mayúsculas',()=>assert.equal(compatible('ROSA GARCIA','Rosa García'),true));
test('admite inicial de apellido',()=>assert.equal(compatible('Rosa G.','Rosa García López'),true));
test('rechaza otro nombre',()=>assert.equal(compatible('Sara G.','Rosa García López'),false));
test('rechaza iniciales sin nombre completo',()=>assert.equal(compatible('R G','Rosa García'),false));
test('detecta abreviatura ambigua',()=>assert.equal(['Rosa García','Rosa Gómez'].filter(n=>compatible('Rosa G.',n)).length,2));

test('rechaza apellido incompatible',()=>assert.equal(compatible('Rosa Pérez','Rosa García López'),false));
test('admite espacios y puntuación',()=>assert.equal(compatible('  Rosa   G.  ','Rosa García López'),true));

test('rechaza nombre vacío',()=>assert.equal(compatible('','Rosa García'),false));
test('rechaza tokens adicionales',()=>assert.equal(compatible('Rosa García Pérez','Rosa García'),false));
