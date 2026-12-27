import test from 'node:test';
import assert from 'node:assert/strict';
import {hitosAutomaticosActas,hitosAutomaticosAsistencia,esMedallaAutomatica,esMedallaDeTrayectoria,claveMedallaPeriodo,MEDALLAS_AUTOMATICAS} from '../src/medallas-automaticas.js';
const t='2026/27';
const fila=(acta,goles,participacion='confirmada',extra={})=>({acta:String(acta),temporada:t,fecha:'2026-10-03',gf:6,gc:2,participacion,goles,...extra});
const ids=(filas,temporada=t)=>hitosAutomaticosActas(filas,temporada).map(h=>h.medallaId);
test('los goles y el hat-trick se calculan con actas únicas',()=>assert.deepEqual(ids([fila(1,3),fila(1,3),fila(2,2,'confirmada',{fecha:'2026-10-04'})]),['primer-partido','debut','legendario-debut-gol','primer-gol','goleador-5','hat-trick']));
test('un conflicto en acta y una convocatoria sin participación no conceden premios',()=>assert.deepEqual(ids([fila(1,3),fila(1,2),fila(2,0,'no_consta')]),[]));
test('los goles de una participación excluida no se contabilizan',()=>assert.deepEqual(ids([fila(1,5,'no_disputada')]),[]));
test('diez partidos distintos desbloquean Bronce',()=>assert(ids(Array.from({length:10},(_,i)=>fila(i+1,0))).includes('partidos-10')));
test('nueve actas no alcanzan diez, ni cuando se repite una',()=>assert(!ids([...Array.from({length:9},(_,i)=>fila(i+1,0)),fila(1,0)]).includes('partidos-10')));
test('trayectoria acumula participaciones de temporadas diferentes sin sumar los goles históricos a la campaña actual',()=>{
 const anteriores=Array.from({length:9},(_,i)=>fila(i+1,1));
 const actual=fila(10,0,'confirmada',{temporada:'2027/28',fecha:'2027-10-03'});
 const res=ids([...anteriores,actual],'2027/28');
 assert(res.includes('partidos-10'));assert(!res.includes('primer-gol'));assert(res.includes('primer-partido'));
});
test('tres hat-tricks de encuentros distintos y no tres goles duplicados',()=>{
 assert(ids([fila(1,3),fila(2,3),fila(3,3)]).includes('legendario-tres-hattricks'));
 assert(!ids([fila(1,3),fila(1,3),fila(1,3)]).includes('legendario-tres-hattricks'));
});
test('portería a cero exige portero identificado y participación confirmada',()=>{
 assert(ids([fila(1,0,'confirmada',{gc:0,porteroConfirmado:true})]).includes('porteria-cero'));
 assert(!ids([fila(1,0,'confirmada',{gc:0})]).includes('porteria-cero'));
 assert(!ids([fila(1,0,'no_consta',{gc:0,porteroConfirmado:true})]).includes('porteria-cero'));
});
test('las sorpresas verificadas se distinguen por acta y no se duplican',()=>{
 const extra={sorpresas:['sorpresa-relampago']};
 const premios=hitosAutomaticosActas([fila(1,1,'confirmada',extra),fila(1,1,'confirmada',extra),fila(2,1,'confirmada',extra)],t).filter(p=>p.medallaId==='sorpresa-relampago');
 assert.deepEqual(premios.map(claveMedallaPeriodo),['sorpresa-relampago@1','sorpresa-relampago@2']);
 assert(!ids([fila(1,1,'confirmada',extra),fila(1,1)]).includes('sorpresa-relampago'));
});
test('la política conserva los valores y validaciones humanas fuera de los automáticos',()=>{
 for(const id of ['entrenamiento-ejemplar','esfuerzo-jornada','espiritu-altamira','corazon-indomable','mejor-companero','temporada-completada','mvp','sorpresa-union','sorpresa-recuperacion','sorpresa-precision'])assert(!esMedallaAutomatica(id),id);
 assert.equal(new Set(MEDALLAS_AUTOMATICAS).size,MEDALLAS_AUTOMATICAS.length);
 assert(esMedallaDeTrayectoria('legendario-debut-gol'));assert(esMedallaDeTrayectoria('partidos-100'));assert(!esMedallaDeTrayectoria('primer-gol'));
});

test('siempre presente exige diez sesiones únicas registradas y asistencia a todas',()=>{
 const ids=grupo=>hitosAutomaticosAsistencia(grupo).map(h=>h.medallaId);
 assert(!ids({total:9,asistio:9}).includes('siempre-presente'));
 assert.deepEqual(ids({total:10,asistio:10}),['compromiso','constancia','siempre-presente']);
 assert.deepEqual(ids({total:10,asistio:9}),['constancia']);
 assert.deepEqual(ids({total:9,asistio:10}),[]);
});

test('debut y primer partido se distinguen por temporada, con fecha y rival',()=>{
 const anterior=fila(1,0,'confirmada',{fecha:'2026-10-03',rival:'Maguen Alfafar'});
 const actual=fila(2,0,'confirmada',{temporada:'2027/28',fecha:'2027-10-02',rival:'Rival de la nueva temporada'});
 const premios=hitosAutomaticosActas([actual,anterior], '2027/28');
 const debut=premios.find(p=>p.medallaId==='debut'),primero=premios.find(p=>p.medallaId==='primer-partido');
 assert.equal(debut.temporada,'2026/27');assert.equal(debut.fechaPartido,'2026-10-03');assert.equal(debut.rival,'Maguen Alfafar');
 assert.equal(primero.temporada,'2027/28');assert.equal(primero.fechaPartido,'2027-10-02');assert.equal(primero.rival,'Rival de la nueva temporada');
 assert(esMedallaAutomatica('debut'));assert(esMedallaDeTrayectoria('debut'));assert(!esMedallaDeTrayectoria('primer-partido'));
});
test('dos partidos del mismo día no inventan cuál fue primero',()=>{
 const premios=hitosAutomaticosActas([fila(1,1,'confirmada',{rival:'A'}),fila(2,1,'confirmada',{rival:'B'})],t);
 assert.equal(premios.find(p=>p.medallaId==='debut').rival,'');
 assert(!premios.some(p=>p.medallaId==='legendario-debut-gol'));
});
