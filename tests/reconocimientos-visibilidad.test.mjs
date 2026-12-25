import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
const individual=source.slice(source.indexOf('// Consulta individual de reconocimientos persistidos'));
const match=individual.match(/\.filter\((m=>!m\.archivado&&!m\.retirado&&!m\.privado&&m\.visible!==false)\)/);
assert.ok(match);
const visible=new Function('return '+match[1])();
for(const [name,record,expected] of [['visible',{},true],['archivado',{archivado:true},false],['retirado',{retirado:true},false],['privado',{privado:true},false],['oculto',{visible:false},false]]) {
 test('Reconocimiento '+name,()=>assert.equal(visible(record),expected));
}
