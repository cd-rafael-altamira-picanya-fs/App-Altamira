import test from 'node:test';
import assert from 'node:assert/strict';
import {fechaEncuentro,instanteEncuentro,siguienteEncuentro,restanteEncuentro,rachaNormalizada} from '../src/presentacion-deportiva.js';
const partido=(extras={})=>({id:'1',estado:'por-jugar',rival:'Rival',condicion:'Local',categoria:'Alevín ♂',fecha:'22/12/2026',hora:'18:30',...extras});
test('fecha estricta española e ISO',()=>{
 assert.equal(fechaEncuentro('22/12/2026').utc,Date.UTC(2026,11,22));
 assert.equal(fechaEncuentro('2026-12-22').utc,Date.UTC(2026,11,22));
 assert.equal(fechaEncuentro('31/02/2026'),null);
 assert.equal(fechaEncuentro('por confirmar'),null);
});
test('hora peninsular de invierno y verano',()=>{
 assert.equal(instanteEncuentro(partido()),Date.UTC(2026,11,22,17,30));
 assert.equal(instanteEncuentro(partido({fecha:'22/07/2026'})),Date.UTC(2026,6,22,16,30));
});
test('sin hora válida o hora inexistente, sin cuenta atrás',()=>{
 assert.equal(instanteEncuentro(partido({hora:'Por confirmar'})),null);
 assert.equal(instanteEncuentro(partido({fecha:'2026-03-29',hora:'02:30'})),null);
 assert.equal(instanteEncuentro(partido({fecha:'2026-10-25',hora:'02:30'})),null);
 assert.equal(instanteEncuentro(partido({estadoFederativoEspecial:'aplazado'})),null);
});
test('la selección omite jugados, descansos, cancelados y fechas pasadas',()=>{
 const ahora=Date.UTC(2026,11,22,16);
 const lista=[partido({id:'pasado',fecha:'20/12/2026'}),partido({id:'jugado',estado:'jugado'}),partido({id:'descanso',rival:'Descansa'}),partido({id:'cancelado',estadoFederativoOriginal:'Cancelado'}),partido({id:'aplazado',estadoFederativoEspecial:'aplazado'}),partido({id:'ya-iniciado',hora:'16:00'}),partido({id:'proximo'})];
 assert.equal(siguienteEncuentro(lista,ahora).partido.id,'proximo');
 assert.equal(siguienteEncuentro(lista,ahora,()=>false),null);
});
test('fecha futura sin hora visible sin inventar cuenta atrás',()=>{
 const r=siguienteEncuentro([partido({hora:'Por confirmar'})],Date.UTC(2026,11,22,9));
 assert.equal(r.instante,null);
 assert.equal(restanteEncuentro(r.instante),null);
});
test('cuenta atrás exacta y sin negativos',()=>{
 const ahora=Date.UTC(2026,11,22,7);
 assert.deepEqual(restanteEncuentro(ahora+90060000,ahora),{dias:1,horas:1,minutos:1});
 assert.equal(restanteEncuentro(ahora,ahora),null);
});
test('racha conserva orden y reconoce sólo resultados válidos',()=>{
 assert.deepEqual(rachaNormalizada('G E P V D'),['V','E','D','V','D']);
 assert.deepEqual(rachaNormalizada('GEP'),['V','E','D']);
 assert.equal(rachaNormalizada('No consta'),null);
});
