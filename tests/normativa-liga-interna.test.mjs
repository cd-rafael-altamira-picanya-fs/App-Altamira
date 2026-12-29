import test from 'node:test';
import assert from 'node:assert/strict';
import {modoCompeticion,validarCambioNormativa,esCompeticionFormativa,buscarResultadoInterno} from '../src/resultados-internos.js';
test('Reglas futuras pendientes hasta confirmación, sin alterar temporada histórica',()=>{
 const reglas={'2026/27':{benjamin:'oficial'},'2027/28':{benjamin:'oficial',alevin:'formativa'}};
 assert.equal(modoCompeticion('2026/27','Benjamín',reglas),'formativa');
 assert.equal(modoCompeticion('2027/28','Benjamín',reglas),'oficial');
 assert.equal(modoCompeticion('2027/28','Alevín',reglas),'formativa');
 assert.equal(modoCompeticion('2028/29','Alevín',reglas),'pendiente');
 assert.equal(modoCompeticion('2027/28','Juvenil',reglas),'oficial');
 assert.throws(()=>validarCambioNormativa('2026/27','Benjamín','oficial'));
 assert.throws(()=>validarCambioNormativa('2027/30','Benjamín','oficial'));
 assert.deepEqual(validarCambioNormativa('2027/28','Alevín','formativa'),{temporada:'2027/28',categoria:'alevin',modo:'formativa'});
});
test('Marcador interno solo en el encuentro correcto, con 0-0 real permitido',()=>{
 const partido={fecha:'12/12/2026',jornada:'5',categoria:'Alevín',local:'Altamira',visitante:'Rival',estado:'jugados',resultado:'0-0'};
 const filas=[{jornada:5,local:'Altamira',visitante:'Rival',golesLocal:4,golesVisitante:5}];
 assert.deepEqual(buscarResultadoInterno(partido,filas,'Alevín','2026/27'),filas[0]);
 assert.equal(buscarResultadoInterno(partido,filas,'Benjamín','2026/27'),null);
 assert.equal(buscarResultadoInterno(partido,filas,'Alevín','2027/28'),null);
 assert.equal(buscarResultadoInterno({...partido,jornada:6},filas,'Alevín','2026/27'),null);
 assert.equal(buscarResultadoInterno({...partido,estado:'por-jugar'},filas,'Alevín','2026/27'),null);
 assert.equal(buscarResultadoInterno(partido,[...filas,...filas],'Alevín','2026/27'),null);
 assert.equal(buscarResultadoInterno(partido,[{...filas[0],golesLocal:0,golesVisitante:0}],'Alevín','2026/27').golesLocal,0);
 assert.equal(partido.resultado,'0-0');
});