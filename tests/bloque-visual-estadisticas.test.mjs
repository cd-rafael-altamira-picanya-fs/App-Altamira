import test from 'node:test';
import assert from 'node:assert/strict';
import {fechaOficialIso,prepararResultadosVisuales,resumirResultadosVisuales,evolucionMensual,ultimosResultadosVisuales} from '../src/estadisticas-visuales.js';
import {resolverEscudoEquipo,candidatosEscudoEquipo} from '../src/escudos-ffcv.js';

const p=(id,gf,gc,fecha,extras={})=>({id,categoria:'Alevín',oficial:true,disputado:true,golesFavor:gf,golesContra:gc,fecha,...extras});
test('fechas oficiales: formatos españoles e ISO, sin inventar fechas imposibles',()=>{
 assert.equal(fechaOficialIso('1/12/2026'),'2026-12-01');
 assert.equal(fechaOficialIso('2026-12-01T10:00:00+01:00'),'2026-12-01');
 for(const f of ['31/02/2026','2026-13-01','2026-11-31','',null,'pendiente'])assert.equal(fechaOficialIso(f),'');
});
test('el resumen cuenta sólo actas oficiales únicas, excluye marcadores contradictorios y pendientes',()=>{
 const {partidos,conflictos}=prepararResultadosVisuales([p('1',3,1,'1/12/2026'),p('1',3,1,'2026-12-01'),p('2',0,0,'2026-12-02'),p('3',1,5,'2026-11-30'),p('4',2,1,'2026-12-05'),p('4',3,1,'2026-12-05'),p('5',20,0,'2026-12-04',{oficial:false}),p('6',20,0,'2026-12-04',{disputado:false})]);
 assert.equal(conflictos,1);
 assert.deepEqual(resumirResultadosVisuales(partidos),{pj:3,v:1,e:1,d:1,gf:4,gc:6,porteriasCero:1,marcando:2,maxGF:3,porcentajeVictoria:33});
 assert.deepEqual(evolucionMensual(partidos).map(m=>[m.mes,m.pj,m.gf,m.gc]),[['2026-11',1,1,5],['2026-12',2,3,1]]);
 assert.deepEqual(ultimosResultadosVisuales(partidos).map(m=>m.id),['2','1','3']);
});
test('copias con fecha o condición discordante no atribuyen esos datos al gráfico',()=>{
 const {partidos}=prepararResultadosVisuales([p('1',1,0,'2026-12-01',{esLocal:true,rival:'A',rivalCodigo:'1'}),p('1',1,0,'2026-12-02',{esLocal:false,rival:'B',rivalCodigo:'2'}),p('1',1,0,'2026-12-01',{esLocal:true,rival:'A',rivalCodigo:'1'})]);
 assert.equal(partidos.length,1);assert.equal(partidos[0].fechaIso,'');assert.equal(partidos[0].esLocal,undefined);assert.equal(partidos[0].rival,'');assert.equal(evolucionMensual(partidos).length,0);
});
test('el mismo identificador en otra competición no se elimina como duplicado',()=>{
 const {partidos}=prepararResultadosVisuales([p('1',1,0,'2026-12-01'),p('1',0,1,'2026-12-01',{categoria:'Juvenil'})]);
 assert.equal(partidos.length,2);
});
test('abreviaturas contrastadas y variantes escritas de escudos',()=>{
 assert.equal(resolverEscudoEquipo('Colegio Niño Jesús A'),resolverEscudoEquipo("Col. Niño Jesús 'A'"));
 assert.equal(resolverEscudoEquipo('Inter Marjal'),resolverEscudoEquipo('C.D. Inter Marjal'));
 assert.equal(resolverEscudoEquipo('Maguen Alfafar'),resolverEscudoEquipo('C.D. Maguen Alfafar F.S.'));
 assert.notEqual(resolverEscudoEquipo('Colegio Santa Ana'),resolverEscudoEquipo('Santa Ana Algemesí C.D.'));
 assert.equal(resolverEscudoEquipo('Inter Marjal','26848'),undefined);
 assert.equal(resolverEscudoEquipo('Descanso','26848'),undefined);
 assert.equal(resolverEscudoEquipo('','26848'),'/escudo.png');
 assert.equal(resolverEscudoEquipo('Equipo desconocido'),undefined);
});
test('si falla la imagen se puede reintentar el mismo recurso sin el parámetro',()=>{
 const urls=candidatosEscudoEquipo('Colegio Niño Jesús A');
 assert.equal(urls.length,2);assert.equal(urls[0].split('?')[0],urls[1]);
 assert.deepEqual(candidatosEscudoEquipo('C.D. Rafael Altamira Picanya'),['/escudo.png']);
 assert.deepEqual(candidatosEscudoEquipo('Equipo desconocido',null,'javascript:alert(1)'),[]);
 assert.deepEqual(candidatosEscudoEquipo('Equipo desconocido',null,'https://usuario:clave@example.com/escudo.png'),[]);
});

test('resúmenes toleran entradas inválidas sin contaminar totales',()=>{
 const valido=p('1',2,0,'2026-12-01');
 assert.equal(resumirResultadosVisuales([null,valido,{golesFavor:-1,golesContra:0},{golesFavor:'2',golesContra:0}]).pj,1);
 assert.equal(resumirResultadosVisuales([null,valido]).gf,2);
 assert.deepEqual(evolucionMensual(null),[]);
 assert.deepEqual(ultimosResultadosVisuales([null]),[]);
});
