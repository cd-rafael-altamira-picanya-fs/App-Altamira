import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretarPuntosSancionFfcv,mostrarPuntosSancionFfcv,validarClasificacionRecibidaFfcv} from '../src/clasificacion-ffcv.js';
import {interpretarClasificacionOficialFfcv} from '../api/sincronizar-partidos.js';
const codigos={grupo:'10',competicion:'20',equipoCodigo:'99'};
const fila={codequipo:'99',nombre:'Altamira',posicion:1,puntos:6,jugados:3,ganados:3,empatados:0,perdidos:0,goles_a_favor:8,goles_en_contra:2};
const parse=f=>interpretarClasificacionOficialFfcv({codigo_grupo:'10',codigo_competicion:'20',jornada:4,clasificacion:[f]},codigos,4)[0];
test('Distingue cero publicado de campo no publicado',()=>{
 assert.deepEqual(interpretarPuntosSancionFfcv(0),{puntosSancion:0,puntosSancionPublicado:true});
 for(const v of [undefined,null,'','  ','—','N/D',false,[],{}])assert.deepEqual(interpretarPuntosSancionFfcv(v),{puntosSancion:null,puntosSancionPublicado:false});
});
test('Conserva el signo y no modifica los puntos oficiales',()=>{
 for(const v of [-3,3,'+2','-2','0']){const r=parse({...fila,puntos_sancion:v});assert.equal(r.pts,6);assert.equal(r.puntosSancion,Number(v));assert.equal(mostrarPuntosSancionFfcv(r),String(Number(v)));}
});
test('Un cero ausente no se presenta como cero oficial',()=>{
 const r=parse(fila);assert.equal(r.puntosSancion,null);assert.equal(mostrarPuntosSancionFfcv(r),'—');
 assert.equal(mostrarPuntosSancionFfcv({...r,puntosSancion:0,puntosSancionPublicado:undefined}),'—');
});
test('No se deducen sanciones por diferencia entre puntos y victorias',()=>{
 const r=parse(fila);assert.equal(r.pg,3);assert.equal(r.pts,6);assert.equal(r.puntosSancion,null);
});
test('Valor previo no nulo conserva el dato y fuente debe ser oficial',()=>{
 assert.equal(mostrarPuntosSancionFfcv({fuente:'FFCV oficial',puntosSancion:-3}),'-3');
 assert.equal(mostrarPuntosSancionFfcv({puntosSancion:-3,puntosSancionPublicado:true}),'—');
});
test('Valores no enteros o fuera de rango no se convierten en sanciones',()=>{
 for(const v of ['1.5','2 puntos',Infinity,1e30])assert.equal(interpretarPuntosSancionFfcv(v).puntosSancion,null);
});
test('El móvil rechaza una sanción marcada erróneamente como publicada',()=>{
 const r=parse(fila);const esperado={grupo:'10',competicion:'20',equipo:'99',jornada:4};
 assert.throws(()=>validarClasificacionRecibidaFfcv({ok:true,grupo:'10',competicion:'20',jornada:4,clasificacion:[{...r,puntosSancionPublicado:true}]},esperado),/sanción/);
});
