import test from 'node:test';
import assert from 'node:assert/strict';
import {compararTemporadas,temporadaPartido} from '../src/comparativa-temporadas.js';
const p={categoria:'Juvenil',temporada:'2026/27',estado:'jugado',codActa:'123',condicion:'visitante',resultado:'1-3'};
test('normaliza temporada y fecha válida',()=>{
 assert.equal(temporadaPartido(p),'2026/2027');
 assert.equal(temporadaPartido({fecha:'15/06/2027'}),'2026/2027');
 assert.equal(temporadaPartido({fecha:'2027-07-01'}),'2027/2028');
 assert.equal(temporadaPartido({fecha:'31/02/2027'}),null);
});
test('deduplica y orienta marcador visitante',()=>{
 const [f]=compararTemporadas([p,{...p},{...p,codActa:'124',estado:'aplazado'}],['2026/2027'],'Juvenil');
 assert.deepEqual([f.partidos,f.victorias,f.golesFavor,f.golesContra,f.porcentajeVictorias],[1,1,3,1,100]);
});
test('excluye versiones contradictorias y no inventa estadísticas',()=>{
 const [f,g]=compararTemporadas([p,{...p,resultado:'2-3'}],['2026/2027','2027/2028'],'Juvenil');
 assert.equal(f.omitidos,1);assert.equal(f.partidos,0);assert.equal(g.porcentajeVictorias,null);
});
test('rechaza temporadas anteriores a 2026',()=>{
 assert.throws(()=>compararTemporadas([],['2025/2026'],'Juvenil'));
});
