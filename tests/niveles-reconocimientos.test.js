import test from 'node:test';
import assert from 'node:assert/strict';
import {progresoReconocimientos} from '../src/niveles-reconocimientos.js';
test('niveles y objetivos',()=>{for(const [n,nombre] of [[0,'Ilusión'],[1,'Bronce'],[5,'Plata'],[10,'Oro'],[20,'Leyenda Altamira']]){const r=progresoReconocimientos(Array.from({length:n},(_,i)=>({medallaId:String(i),temporada:'2026/27'})));assert.equal(r.nivel.nombre,nombre);assert.equal(r.total,n);assert.ok(r.porcentaje>=0&&r.porcentaje<=100);}});
test('excluye retirados y duplicados',()=>{const p={medallaId:'gol',temporada:'2026/27'};assert.equal(progresoReconocimientos([p,p,{...p,temporada:'2027/28'},{medallaId:'otro',archivado:true},{medallaId:'privado',privado:true},{medallaId:'pendiente',premioPersistido:false}]).total,2);});

test('datos ausentes no impiden mostrar objetivos',()=>{for(const p of [null,undefined,{},false]){const r=progresoReconocimientos(p);assert.equal(r.total,0);assert.equal(r.pendientes,1);}});
