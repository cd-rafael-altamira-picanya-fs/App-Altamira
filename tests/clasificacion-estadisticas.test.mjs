import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretarDiferenciaGolesFfcv,interpretarRachaClasificacionFfcv,diferenciaParaTablaFfcv,incidenciasEstadisticasClasificacionFfcv} from '../src/clasificacion-ffcv.js';
import {interpretarClasificacionOficialFfcv} from '../api/sincronizar-partidos.js';
const codigos={grupo:'10',competicion:'20',equipoCodigo:'99'};
const fila={codequipo:'99',nombre:'Altamira',posicion:1,puntos:6,jugados:3,ganados:2,empatados:0,perdidos:1,goles_a_favor:8,goles_en_contra:2};
const parse=f=>interpretarClasificacionOficialFfcv({codigo_grupo:'10',codigo_competicion:'20',jornada:4,clasificacion:[f]},codigos,4)[0];
test('DG oficial se conserva incluso si difiere del cálculo',()=>{
 const r=parse({...fila,diferencia_goles:'-2'});assert.equal(r.dg,-2);assert.equal(r.dgPublicado,true);assert.equal(diferenciaParaTablaFfcv(r),-2);
 assert.deepEqual(incidenciasEstadisticasClasificacionFfcv(r),['DG publicada no coincide con GF − GC']);
});
test('DG se calcula únicamente si GF y GC son conocidos',()=>{
 assert.deepEqual(interpretarDiferenciaGolesFfcv({},8,2),{dg:6,dgPublicado:false});
 assert.equal(diferenciaParaTablaFfcv({gf:8}),null);assert.equal(diferenciaParaTablaFfcv({gf:0,gc:0}),0);
});
test('Cero publicado no se sustituye por la diferencia calculada',()=>{
 assert.deepEqual(interpretarDiferenciaGolesFfcv({diferencia_goles:0},8,2),{dg:0,dgPublicado:true});
});
test('Racha textual conserva orden sin reconstruir el calendario',()=>{
 assert.equal(parse({...fila,racha_partidos:'G E P G'}).racha,'G E P G');
 assert.equal(parse(fila).racha,'');
});
test('Lee racha en lista o JSON sin invertir ni inventar resultados',()=>{
 assert.equal(interpretarRachaClasificacionFfcv(['G','E','P']),'G E P');
 assert.equal(interpretarRachaClasificacionFfcv('[{"resultado":"victoria"},{"resultado":"empate"},{"resultado":"derrota"}]'),'victoria empate derrota');
});
test('Valores no identificados no se transforman en victorias o derrotas',()=>{
 assert.equal(interpretarRachaClasificacionFfcv(['G',2,{},'P']),'G — — P');
 assert.equal(interpretarRachaClasificacionFfcv([1,2]),'');
 assert.equal(interpretarRachaClasificacionFfcv('<script>G</script>'),'');
});
test('Descuadres de PJ no modifican ninguna estadística publicada',()=>{
 const r=parse({...fila,jugados:4});assert.equal(r.pj,4);assert.equal(r.pg,2);assert.equal(r.pp,1);
 assert.deepEqual(incidenciasEstadisticasClasificacionFfcv(r),['PJ no coincide con PG + PE + PP']);
});
test('Los valores cero de clasificación se conservan',()=>{
 const r=parse({...fila,jugados:0,ganados:0,perdidos:0,puntos:0,goles_a_favor:0,goles_en_contra:0});
 assert.deepEqual([r.pts,r.pj,r.pg,r.pe,r.pp,r.gf,r.gc,r.dg],[0,0,0,0,0,0,0,0]);assert.deepEqual(incidenciasEstadisticasClasificacionFfcv(r),[]);
});
