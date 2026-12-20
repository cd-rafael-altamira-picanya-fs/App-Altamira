import test from 'node:test';
import assert from 'node:assert/strict';
import {fusionarEstadoEncuentroFfcv,marcadorParaConservarActaFfcv} from '../src/estado-encuentro-ffcv.js';
import {reconciliarGolesActaFfcv} from '../src/actas-ffcv.js';
const previo={resultado:'3-2',estado:'jugados',goleadores:{local:[{nombre:'A',minutos:'1,2,3'}],visitante:[{nombre:'B',minutos:'1,2'}]},goleadoresContrastadosFfcv:true};
test('Respuesta parcial sin estado oficial conserva marcador anterior',()=>{
 const r=fusionarEstadoEncuentroFfcv({estado:'pendiente',resultado:''},previo,true);
 assert.equal(r.resultado,'3 - 2');assert.equal(r.estado,'jugados');
});
test('Aplazado no cuenta como disputado y archiva marcador',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Aplazado'},previo,true);
 assert.equal(r.resultado,'');assert.equal(r.estado,'por-jugar');assert.equal(r.estadoFederativoEspecial,'aplazado');assert.equal(r.resultadoArchivadoFfcv,'3 - 2');
 assert.equal(marcadorParaConservarActaFfcv(r,previo),'3 - 2');
});
test('Suspendido y cancelado quedan pendientes en resultados de grupo',()=>{
 for(const estadoFederativoOriginal of ['Suspendido','Cancelado']){
  const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal},previo);
  assert.equal(r.estado,'pendiente');assert.equal(r.resultado,'');assert.deepEqual(r.historialMarcadoresFfcv,['3 - 2']);
 }
});
test('Consulta parcial posterior no elimina el estado especial ni recupera marcador archivado',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Suspendido'},previo);
 const siguiente=fusionarEstadoEncuentroFfcv({resultado:'',estado:'pendiente'},r);
 assert.equal(siguiente.estadoFederativoEspecial,'suspendido');assert.equal(siguiente.resultado,'');assert.equal(siguiente.resultadoArchivadoFfcv,'3 - 2');
});
test('Reprogramación explícita no reactiva marcador antiguo',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Suspendido'},previo);
 const siguiente=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Programado',resultado:''},r);
 assert.equal(siguiente.estadoFederativoEspecial,'');assert.equal(siguiente.estado,'pendiente');assert.equal(siguiente.resultado,'');
});
test('Corrección oficial sustituye el marcador activo sin destruir el anterior',()=>{
 const r=fusionarEstadoEncuentroFfcv({resultado:'2:1',estadoFederativoOriginal:'Finalizado'},previo);
 assert.equal(r.resultado,'2 - 1');assert.equal(r.estado,'jugado');assert.deepEqual(r.historialMarcadoresFfcv,['3 - 2']);
});
test('Un acta suspendida conserva sus goleadores anteriores',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Suspendido'},previo,true);
 const g=reconciliarGolesActaFfcv({},previo,marcadorParaConservarActaFfcv(r,previo));
 assert.deepEqual(g.goleadores,previo.goleadores);
});
test('Descanso confirmado se conserva ante una respuesta sin datos',()=>{
 const r=fusionarEstadoEncuentroFfcv({estado:'descanso'},{});assert.equal(r.estado,'descanso');
 assert.equal(fusionarEstadoEncuentroFfcv({},r).resultado,'Descansa');
});
test('No se generan copias de un mismo marcador archivado',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Cancelado',historialMarcadoresFfcv:['3:2']},previo);
 assert.deepEqual(r.historialMarcadoresFfcv,['3 - 2']);
});
test('Un partido expresamente no disputado no utiliza un marcador anterior',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'No disputado',resultado:'0-0'},previo);
 assert.equal(r.resultado,'');assert.equal(r.estado,'pendiente');assert.equal(r.resultadoArchivadoFfcv,'3 - 2');
});
test('Un estado desconocido no levanta una suspensión anterior',()=>{
 const r=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'Suspendido'},previo);
 const siguiente=fusionarEstadoEncuentroFfcv({estadoFederativoOriginal:'No consta'},r);
 assert.equal(siguiente.estadoFederativoEspecial,'suspendido');assert.equal(siguiente.resultado,'');
});
