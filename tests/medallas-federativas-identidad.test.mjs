import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const source=readFileSync(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
const bloque=source.slice(source.indexOf('const hitos=[1,5,10,15,20].filter(n=>goles>=n);'),source.indexOf('// Recuperar reconocimientos existentes por identidad deportiva'));
assert.ok(bloque.includes('auto-ffcv-'));
const calcular=new Function('goles','nombre','categoria','dorsal','temporada','CATEGORIAS_RETOS','cat','createHash','participacionesConfirmadas',bloque+'return reconocimientos;');
const ejecutar=(goles,nombre='Àlex Pérez',dorsal='7',temporada='2026/27')=>calcular(goles,nombre,'Juvenil',dorsal,temporada,{juvenil:'Juvenil'},'juvenil',createHash,0);
test('sin goles no concede medallas',()=>assert.deepEqual(ejecutar(0),[]));
test('cinco goles acreditan dos hitos',()=>assert.deepEqual(ejecutar(5).map(m=>m.medallaId),['primer-gol','goleador-5']));
test('veinte goles acreditan cinco hitos',()=>assert.equal(ejecutar(20).length,5));
test('identidad estable ante tildes, mayúsculas y ceros',()=>assert.equal(ejecutar(1)[0].id,ejecutar(1,'ALEX PEREZ','07')[0].id));
test('temporadas y dorsales distintos no comparten identificador',()=>{assert.notEqual(ejecutar(1)[0].id,ejecutar(1,'Àlex Pérez','8')[0].id);assert.notEqual(ejecutar(1)[0].id,ejecutar(1,'Àlex Pérez','7','2027/28')[0].id);});

test('las cuatro categorías tienen identificadores independientes',()=>{const categorias={benjamin:'Benjamín ♂',alevin:'Alevín ♂',juvenil:'Juvenil ♂',valenta:'Promoción Valenta ♀'};const premios=Object.keys(categorias).map(cat=>calcular(5,'Àlex Pérez',categorias[cat],'7','2026/27',categorias,cat,createHash,0));assert.equal(new Set(premios.flat().map(m=>m.id)).size,8);for(const [i,cat] of Object.keys(categorias).entries()){assert.equal(premios[i].length,2);assert.ok(premios[i].every(m=>m.categoria===categorias[cat]));}});

test('participación confirmada sin goles concede primer partido',()=>assert.deepEqual(calcular(0,'Àlex Pérez','Juvenil','7','2026/27',{juvenil:'Juvenil'},'juvenil',createHash,1).map(m=>m.medallaId),['primer-partido']));

test('participaciones repetidas no multiplican el hito de primer partido',()=>{const premios=calcular(5,'Àlex Pérez','Juvenil','7','2026/27',{juvenil:'Juvenil'},'juvenil',createHash,8);assert.equal(premios.filter(m=>m.medallaId==='primer-partido').length,1);assert.equal(premios.length,3);assert.equal(new Set(premios.map(m=>m.id)).size,3);});
