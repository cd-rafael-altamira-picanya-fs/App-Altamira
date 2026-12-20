import test from 'node:test';
import assert from 'node:assert/strict';
import {planActaFfcv,planificarConsultasActasFfcv} from '../src/actas-ffcv.js';
const ahora=Date.parse('2026-12-20T12:00:00Z');
const iso=min=>new Date(ahora-min*60000).toISOString();
const p=(codigo,otros={})=>({codActa:String(codigo),estado:'jugado',resultado:'1-0',local:'Azul',visitante:'Verde',jornada:1,...otros});
const cola=(partidos,opts={})=>planificarConsultasActasFfcv({'juvenil-1':{partidos}},'juvenil',30,{ahora,...opts});
test('En modo incremental se consultan actas pendientes',()=>assert.deepEqual(cola([p(1),p(2)]).consultar.map(x=>x.codigo),['1','2']));
test('Un límite de consultas evita saturación automática',()=>{
 const r=cola(Array.from({length:9},(_,i)=>p(i+1)),{maximo:3});
 assert.equal(r.consultar.length,3);assert.equal(r.aplazadas.length,6);
});
test('Auditoría forzada revisa todas las actas',()=>{
 const r=cola(Array.from({length:9},(_,i)=>p(i+1)),{maximo:3,forzar:true});
 assert.equal(r.consultar.length,9);assert.equal(r.aplazadas.length,0);
});
test('Una descarga fallida reciente se pospone, sin bloquear otras',()=>{
 const r=cola([p(1,{actaIntentadaEn:iso(2),actaUltimoIntento:'error',actaMarcadorIntentado:'1-0'}),p(2)]);
 assert.deepEqual(r.enEspera.map(x=>x.codigo),['1']);assert.deepEqual(r.consultar.map(x=>x.codigo),['2']);
});
test('Una respuesta parcial reciente se informa y se reintenta más tarde',()=>{
 const q=p(1,{actaIntentadaEn:iso(5),actaUltimoIntento:'ok',actaMarcadorIntentado:'1-0'});
 assert.equal(planActaFfcv(q,ahora),'parcial');assert.equal(planActaFfcv(q,ahora+20*60000),'consultar');
});
test('Cambio de marcador permite reintento sin esperar al enfriamiento',()=>{
 const q=p(1,{resultado:'2-0',actaIntentadaEn:iso(1),actaUltimoIntento:'error',actaMarcadorIntentado:'1-0'});
 assert.equal(planActaFfcv(q,ahora),'consultar');
});
test('No consulta partidos pendientes, descansos ni estados especiales',()=>{
 const r=cola([p(1,{estado:'pendiente'}),p(2,{estadoFederativoOriginal:'suspendido'}),p(3,{estado:'descanso'}),p(4,{resultado:''}),p(5)]);
 assert.deepEqual(r.consultar.map(x=>x.codigo),['5']);
});
test('El código ausente y conflicto de identidad se notifican',()=>{
 const r=cola([p(''),p(9),p(9,{visitante:'Otro rival'}),p(8),p(8)]);
 assert.equal(r.sinCodigo.length,1);assert.equal(r.conflictos.length,2);assert.deepEqual(r.consultar.map(x=>x.codigo),['8']);
});
test('Prioriza goles pendientes y después las consultas más antiguas',()=>{
 const r=cola([p(1,{actaIntentadaEn:iso(60)}),p(2),p(3,{actaIntentadaEn:iso(120)})],{maximo:2});
 assert.deepEqual(r.consultar.map(x=>x.codigo),['2','3']);
});
test('Las otras categorías y jornadas fuera del límite no se mezclan',()=>{
 const r=planificarConsultasActasFfcv({'juvenil-1':{partidos:[p(1)]},'juvenil-31':{partidos:[p(2)]},'valenta-1':{partidos:[p(3)]}},'juvenil',30,{ahora});
 assert.deepEqual(r.consultar.map(x=>x.codigo),['1']);
});
