import test from 'node:test';
import assert from 'node:assert/strict';
import {esCompeticionFormativa,marcadorEscolarNoPublicado,temporadaDeFechaPartido,leerResultadosInternos,fusionarResultadosInternos,tablaResultadosInternos} from '../src/resultados-internos.js';
test('Regla limitada a 2026/27 y dos categorías',()=>{
 assert.equal(esCompeticionFormativa('2026/27','Benjamín ♂'),true);
 assert.equal(esCompeticionFormativa('2026/27','Aleví'),true);
 assert.equal(esCompeticionFormativa('2027/28','Alevín'),false);
 assert.equal(esCompeticionFormativa('2026/27','Juvenil'),false);
 assert.equal(temporadaDeFechaPartido('20/06/2027'),'2026/27');
 assert.equal(temporadaDeFechaPartido('2027-09-11'),'2027/28');
 assert.equal(marcadorEscolarNoPublicado({fecha:'07/11/2026',categoria:'Alevín'}),true);
 assert.equal(marcadorEscolarNoPublicado({fecha:'07/11/2027',categoria:'Alevín'}),false);
});
test('Resultados reales y tabla parcial incluido empate real 0-0',()=>{
 const f=leerResultadosInternos('1;A;B;3;2\n2;B;C;0;0');
 const t=tablaResultadosInternos(f);assert.equal(t[0].equipo,'A');assert.equal(t[0].pts,3);assert.equal(t.find(p=>p.equipo==='B').pj,2);assert.equal(t.find(p=>p.equipo==='C').pe,1);
 assert.equal(t.reduce((n,p)=>n+p.gf,0),5);assert.equal(t.reduce((n,p)=>n+p.gc,0),5);
 assert.deepEqual(tablaResultadosInternos([]),[]);
});
test('Importar nuevamente corrige la misma fila, no la duplica',()=>{
 const f=leerResultadosInternos('1;Áltamira;B;3;2');
 const g=leerResultadosInternos('1;Altamira;B;4;2');
 const r=fusionarResultadosInternos(f,g);assert.equal(r.length,1);assert.equal(r[0].golesLocal,4);
 assert.throws(()=>fusionarResultadosInternos(f,leerResultadosInternos('1;B;Altamira;2;3')),/duplicado|repetido/);
});
test('No se aceptan huecos, marcadores no numéricos ni equipos repetidos',()=>{
 for(const s of ['1;A;B;;0','1;A;B;-1;0','1;A;A;1;2','1;A;B;1;0\n1;A;C;1;0','1;A;descansa;0;0'])assert.throws(()=>leerResultadosInternos(s));
});
