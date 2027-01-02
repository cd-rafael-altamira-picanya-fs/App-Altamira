import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararInicioDeportivo,informeEntrenador} from '../src/inicio-deportivo.js';
import {CATEGORIAS_TECNICAS,elegirPartidosInforme} from '../src/trabajo-tecnico.js';
const club=n=>n==='Altamira';
const preparar=(a,c=[])=>prepararInicioDeportivo(a,c,club,n=>String(n).split(' ')[0]);
const p={categoria:'Benjamín',estado:'Finalizado',codigoActa:45,fuenteActa:'Acta oficial FFCV',resultado:'3-4',local:'Rival',visitante:'Altamira',fecha:'4/11/2026'};
test('Inicio usa el archivo aunque el calendario no tenga acta ni identificador de rival',()=>{
 const {resultados,partidos}=preparar([p],[p]);
 assert.equal(resultados.length,1);
 const r=resultados[0];
 assert.equal(r.golesFavor,4);assert.equal(r.golesContra,3);assert.ok(r.rivalId);
 assert.equal(r.fecha,'2026-11-04');assert.equal(r.temporada,'2026/2027');
 assert.equal(elegirPartidosInforme(partidos,'Benjamín ♂',club).length,1);
});
test('Cinco competiciones sin mezclar Copa y Promoción',()=>{
 const {resultados}=preparar(CATEGORIAS_TECNICAS.map(categoria=>({...p,categoria})));
 assert.deepEqual(resultados.map(r=>r.categoria),CATEGORIAS_TECNICAS);
});
test('Excluye marcadores sin confirmar, copias incompatibles y partidos ajenos',()=>{
 for(const variante of [{estado:'pendiente'},{fuenteActa:'manual'},{visitante:'Otro'},{conflictoCopiasActa:true},{estadoFederativoEspecial:true}]){
 assert.equal(preparar([{...p,...variante}]).resultados.length,0);
 }
 assert.equal(preparar([p],[{...p,resultado:'2-1'}]).resultados.length,0);
});
test('Informe legible sin confundir ausencia de datos y cero',()=>{
 const t=informeEntrenador('Juvenil',{material:[],sesiones:[],preparacion:[]},{convocadas:0,registradas:0,asistentes:0,previstos:0,evaluadas:0,porcentaje:null});
 assert.match(t,/Juvenil/);assert.match(t,/Sin datos/);assert.doesNotMatch(t,/undefined|null/);
});
