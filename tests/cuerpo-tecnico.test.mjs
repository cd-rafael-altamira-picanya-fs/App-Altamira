import test from 'node:test';
import assert from 'node:assert/strict';
import {conservarCuerpoTecnicoFfcv,conservarPlantillaEnActaFfcv} from '../src/actas-ffcv.js';
import {extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
const base={equipo_local:'Equipo Azul',equipo_visitante:'Equipo Verde',goles_local:0,goles_visitante:0};
const acta=(data)=>extraerActaCompletaFfcv({...base,...data},'Equipo Azul','Equipo Verde');
test('Cargos expresos de cada equipo',()=>{
 const r=acta({entrenador_local:'Ana Pérez',segundo_entrenador_local:'Eva Ruiz',delegado_visitante:'Pablo Gil'});
 assert.deepEqual(r.actaLocal.cuerpoTecnico.map(p=>[p.nombre,p.rol]),[['Ana Pérez','Entrenador/a'],['Eva Ruiz','Segundo entrenador/a']]);
 assert.equal(r.actaVisitante.cuerpoTecnico[0].rol,'Delegado/a');
});
test('Lee todas las listas publicadas en lugar de la primera',()=>{
 const r=acta({entrenadores_local:[{nombre:'A'},{nombre:'B'}],delegados_local:[{nombre:'C'}],otros_tecnicos_local:[{nombre:'D',cargo:'Fisioterapeuta'}],cuerpo_tecnico_local:[{nombre:'E',rol:'Asistente técnico'}]});
 assert.deepEqual(r.actaLocal.cuerpoTecnico.map(p=>p.nombre),['A','B','C','D','E']);
});
test('El cargo genérico no implica entrenador',()=>{
 const r=acta({tecnico_local:'Persona A',cuerpo_tecnico_local:[{nombre:'Persona B',tipo_tecnico:5}]});
 assert.deepEqual(r.actaLocal.cuerpoTecnico.map(p=>p.rol),['Cuerpo técnico','Cuerpo técnico']);
});
test('Conserva dos cargos explícitos, deduplica variantes del mismo cargo',()=>{
 const r=conservarCuerpoTecnicoFfcv([{nombre:'María Ruiz',rol:'Entrenadora'},{nombre:'Maria Ruiz',rol:'Entrenador/a'},{nombre:'Maria Ruiz',rol:'Delegada'},{nombre:'Maria Ruiz'}]);
 assert.deepEqual(r.map(p=>p.rol),['Entrenador/a','Delegado/a']);assert.deepEqual(conservarCuerpoTecnicoFfcv(r),r);
});
test('Una sincronización parcial conserva cargos anteriores',()=>{
 const r=conservarPlantillaEnActaFfcv({cuerpoTecnico:[{nombre:'Ana',rol:'Entrenadora'}]},{cuerpoTecnico:[{nombre:'Ana',posicion:'Entrenador/a'},{nombre:'Eva',rol:'Delegada'}]});
 assert.deepEqual(r.cuerpoTecnico.map(p=>p.nombre),['Ana','Eva']);
});
test('Los técnicos no forman parte de la alineación',()=>{
 const r=acta({entrenador_local:'Ana',jugadores_local:[{nombre:'B',dorsal:4,es_titular:true}]});
 assert.deepEqual(r.actaLocal.titulares.map(p=>p.nombre),['B']);assert.equal(r.actaLocal.cuerpoTecnico[0].nombre,'Ana');assert.equal(r.actaLocal.cuerpoTecnico[0].dorsal,undefined);
});
test('No muestra DNI ni identificadores ni teléfonos de técnicos',()=>{
 const r=acta({entrenador_local:{id:12345,nombre:'Ana',dni:'1234',telefono:'55555'},delegado_local:123456});
 assert.deepEqual(r.actaLocal.cuerpoTecnico,[{nombre:'Ana',rol:'Entrenador/a',posicion:'Entrenador/a',foto:''}]);
});
test('La lista vacía conserva respaldo y equipo sin cargos no inventa información',()=>{
 assert.equal(conservarPlantillaEnActaFfcv({cuerpoTecnico:[]},{cuerpoTecnico:[{nombre:'Ana',rol:'Delegada'}]}).cuerpoTecnico.length,1);
 assert.equal(acta({}).actaLocal,null);
});
