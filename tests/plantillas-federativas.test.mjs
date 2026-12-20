import test from 'node:test';
import assert from 'node:assert/strict';
import {extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
import {conservarPlantillasFederativasFfcv,conservarPlantillaEnActaFfcv} from '../src/actas-ffcv.js';
const jugador=(nombre,dorsal,extra={})=>({nombre_jugador:nombre,dorsal,...extra});
const base={equipo_local:'Equipo Azul',equipo_visitante:'Equipo Verde',goles_local:0,goles_visitante:0};
const extraer=x=>extraerActaCompletaFfcv({...base,...x},'Equipo Azul','Equipo Verde');
test('Plantilla separada de convocados de ambos equipos',()=>{
 const r=extraer({plantilla_local:[jugador('A',1),jugador('B',2),jugador('C',3)],titulares_local:[jugador('A',1)],suplentes_local:[jugador('B',2)],plantilla_visitante:[jugador('D',4),jugador('E',5)],titulares_visitante:[jugador('D',4)]});
 assert.deepEqual(r.actaLocal.plantillaFederativa.map(x=>x.nombre),['A','B','C']);
 assert.deepEqual(r.actaLocal.titulares.map(x=>x.nombre),['A']);
 assert.deepEqual(r.actaLocal.suplentes.map(x=>x.nombre),['B']);
 assert.deepEqual(r.actaVisitante.plantillaFederativa.map(x=>x.nombre),['D','E']);
 assert.equal(r.recuento.local,2);assert.equal(r.recuento.visitante,1);
});
test('Plantilla sin convocatoria no inventa titulares ni suplentes',()=>{
 const r=extraer({plantilla_local:[jugador('A',1,{es_titular:true})]});
 assert.equal(r.actaLocal.plantillaFederativa.length,1);assert.equal(r.actaLocal.titulares.length,0);assert.equal(r.actaLocal.suplentes.length,0);
});
test('No se atribuye convocatoria a jugador excluido explícitamente',()=>{
 const r=extraer({jugadores_equipo_local:[jugador('A',1,{convocado:false,titular:true}),jugador('B',2,{convocado:true})]});
 assert.equal(r.actaLocal.titulares.length,0);assert.deepEqual(r.actaLocal.sinClasificar.map(x=>x.nombre),['B']);
});
test('Sin plantilla oficial no se deduce una plantilla completa de la alineación',()=>{
 const r=extraer({titulares_local:[jugador('A',1)]});
 assert.equal(r.actaLocal.plantillaFederativa,undefined);assert.equal(r.actaLocal.titulares.length,1);
});
test('Conservar plantilla ante acta parcial y conservar alineación ante consulta de plantilla',()=>{
 const plantilla=[{nombre:'A',dorsal:'1',posicion:'Portero'}],titulares=[{nombre:'A',dorsal:'1'}];
 const previo={plantillaFederativa:plantilla,titulares};
 assert.deepEqual(conservarPlantillaEnActaFfcv({titulares},previo).plantillaFederativa,plantilla);
 assert.deepEqual(conservarPlantillaEnActaFfcv({plantillaFederativa:plantilla,titulares:[]},previo).titulares,titulares);
});
test('No copiar participación, datos privados ni duplicar plantillas',()=>{
 const p={nombre:'A',dorsal:'1',posicion:'Portero',minutosDisputados:40,dni:'12345678'};
 assert.deepEqual(conservarPlantillasFederativasFfcv([p],[p]),[{nombre:'A',dorsal:'1',posicion:'Portero'}]);
});
test('Conservar plantilla previa cuando llega otra lista parcial',()=>{
 assert.equal(conservarPlantillasFederativasFfcv([{nombre:'A',dorsal:'1'}],[{nombre:'B',dorsal:'2'}]).length,2);
});
test('No incorporar datos de un acta de equipos diferentes',()=>{
 const r=extraerActaCompletaFfcv({...base,plantilla_local:[jugador('A',1)]},'Equipo Rojo','Equipo Amarillo');
 assert.equal(r.actaLocal,null);assert.equal(r.actaVisitante,null);
});
