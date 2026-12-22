import test from 'node:test';
import assert from 'node:assert/strict';
import { identidadCompatibleEncuentroFfcv } from '../src/identidad-ffcv.js';
import { fusionarEstadoEncuentroFfcv } from '../src/estado-encuentro-ffcv.js';
import { golesCoincidenMarcadorFfcv, conservarTarjetasActa } from '../src/actas-ffcv.js';
test('temporada abreviada y competición distinta',()=>{
 assert.equal(identidadCompatibleEncuentroFfcv({temporada:'2099/00'},{temporada:'2099/2100'}),true);
 assert.equal(identidadCompatibleEncuentroFfcv({competicionCodigo:'1'},{competicionCodigo:'2'}),false);
});
test('marcador con raya larga',()=>{
 assert.equal(fusionarEstadoEncuentroFfcv({resultado:'2 — 0'}).resultado,'2 - 0');
 assert.equal(golesCoincidenMarcadorFfcv({local:[{nombre:'Jugador A',minutos:'1,2'}],visitante:[]},'2 — 0'),true);
});
test('tarjetas de homónimos con dorsales distintos',()=>{
 const a={nombre:'Jugador A',tarjeta:'amarilla',minuto:'10',dorsal:'5'};
 const b={...a,dorsal:'8'};
 assert.equal(conservarTarjetasActa({local:[a]},{local:[b]}).local.length,2);
});
