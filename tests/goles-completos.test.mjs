import test from 'node:test';
import assert from 'node:assert/strict';
import {extraerGoleadoresActaFfcv} from '../api/sincronizar-partidos.js';
import {reconciliarGolesActaFfcv,golesCoincidenMarcadorFfcv,contarGolesMarcadorFfcv,planActaFfcv} from '../src/actas-ffcv.js';
const g=(nombre,minutos,ownGoal=false)=>({nombre,minutos,...(ownGoal?{ownGoal:true}:{})});
const completo={local:[g('Jugador A',"8'"),g('Jugador A',"8'")],visitante:[g('Jugador B',"10'")]};
const parcial={local:[g('Jugador A',"8'")],visitante:[]};
test('Reconoce varios goles agrupados en minutos y goles en el mismo minuto',()=>{
 const r=extraerGoleadoresActaFfcv({goles_local:[{nombre_jugador:'Jugador A',minutos:[8,8]}],goles_visitante:[{nombre_jugador:'Jugador B',minuto:10}]},{resultado:'2 - 1'});
 assert.deepEqual(r,completo);
});
test('Unir listas parciales sin duplicar la misma copia',()=>{
 const r=extraerGoleadoresActaFfcv({goles_local:[{nombre_jugador:'A',minuto:1}],anotaciones_local:[{nombre_jugador:'B',minuto:2}],goles_visitante:[]},{resultado:'2 - 0'});
 assert.equal(golesCoincidenMarcadorFfcv(r,'2 - 0'),true);
});
test('Validar autogoles por equipo beneficiario y elegir listas coherentes',()=>{
 const r=extraerGoleadoresActaFfcv({goles_local:[{nombre_jugador:'A',minuto:1,tipo_gol:'102'}],goles_visitante:[{nombre_jugador:'B',minuto:3}]},{resultado:'0 - 2'});
 assert.deepEqual(contarGolesMarcadorFfcv(r),{local:0,visitante:2});
});
test('La suma total no basta si los goles pertenecen al equipo equivocado',()=>{
 assert.equal(golesCoincidenMarcadorFfcv(completo,'1 - 2'),false);
});
test('Respuesta parcial conserva versión oficial e historial, y se reintenta',()=>{
 const r=reconciliarGolesActaFfcv({goleadores:parcial},{goleadores:completo,goleadoresContrastadosFfcv:true,actaMarcadorConsultado:'2-1'},'2 - 1',true);
 assert.deepEqual(r.goleadores,completo);assert.equal(r.goleadoresContrastadosFfcv,true);assert.equal(r.revisionGolesPendienteFfcv,true);assert.deepEqual(r.historialGoleadoresFfcv[0].goleadores,parcial);
 assert.equal(planActaFfcv({...r,estado:'jugados',resultado:'2-1'}),'consultar');
});
test('Consulta completa nueva reemplaza versión activa sin sumar copias',()=>{
 const r=reconciliarGolesActaFfcv({goleadores:completo},{goleadores:parcial,revisionGolesPendienteFfcv:true},'2 - 1',true);
 assert.deepEqual(r.goleadores,completo);assert.equal(r.goleadoresContrastadosFfcv,true);assert.equal(r.revisionGolesPendienteFfcv,false);assert.equal(r.historialGoleadoresFfcv.length,1);
});
test('No valida una respuesta parcial sin registro anterior confirmado',()=>{
 const r=reconciliarGolesActaFfcv({goleadores:parcial},{},'2 - 1',true);
 assert.equal(r.goleadoresContrastadosFfcv,false);assert.equal(r.revisionGolesPendienteFfcv,true);
});
test('El marcador 0-0 explícitamente consultado conserva dos listas vacías',()=>{
 const r=extraerGoleadoresActaFfcv({}, {resultado:'0 - 0'});
 assert.deepEqual(r,{local:[],visitante:[]});
 assert.equal(reconciliarGolesActaFfcv({goleadores:r},{},'0-0',true).goleadoresContrastadosFfcv,true);
});
test('No marcar una copia de resultado antiguo como confirmada',()=>{
 const r=reconciliarGolesActaFfcv({goleadores:parcial},{goleadores:completo,goleadoresContrastadosFfcv:true,actaMarcadorConsultado:'2-1'},'3-1',true);
 assert.equal(r.goleadoresContrastadosFfcv,false);assert.equal(r.revisionGolesPendienteFfcv,true);
});
test('No elimina entradas históricas aunque coincidan con el acta activa',()=>{
 const anterior={fecha:'2026-12-01',goleadores:completo};
 const r=reconciliarGolesActaFfcv({goleadores:completo},{goleadores:completo,historialGoleadoresFfcv:[anterior]},'2-1',true);
 assert.deepEqual(r.historialGoleadoresFfcv,[anterior]);
});
