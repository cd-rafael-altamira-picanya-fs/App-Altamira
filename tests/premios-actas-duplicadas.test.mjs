import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularEquipoPremios, EQUIPOS_PREMIOS_2026 } from '../src/premios-colectivos.js';
const cfg=EQUIPOS_PREMIOS_2026.juvenil;
const bloque=(id,resultado='3-1')=>({codigos:{grupo:cfg.grupo,temporada:'22',equipoCodigo:cfg.equipo},partidos:[{codEquipoLocal:cfg.equipo,codEquipoVisitante:'rival',local:'Altamira',visitante:'Rival',fecha:'2026-10-10',codActa:id,fuente:'FFCV',estado:'jugado',resultado}]});
test('acta repetida no acredita victorias ni premios',()=>{
 const e=calcularEquipoPremios({'juvenil-1':bloque('123'),'juvenil-2':bloque('123')},'juvenil','2026-12-22');
 assert.equal(e.jugados,0);
 assert.equal(e.victorias,0);
 assert.equal(e.retos.some(r=>r.conseguido),false);
});
test('actas distintas conservan sus resultados',()=>{
 const e=calcularEquipoPremios({'juvenil-1':bloque('123'),'juvenil-2':bloque('124')},'juvenil','2026-12-22');
 assert.equal(e.jugados,2);
 assert.equal(e.victorias,2);
 assert.equal(e.mejorVictorias,2);
});
test('marcadores contradictorios de la misma acta quedan excluidos',()=>{
 const e=calcularEquipoPremios({'juvenil-1':bloque('123'),'juvenil-2':bloque('123','1-3'),'juvenil-3':bloque('124')},'juvenil','2026-12-22');
 assert.equal(e.jugados,1);
 assert.equal(e.victorias,1);
});
