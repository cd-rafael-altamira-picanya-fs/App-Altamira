import test from 'node:test';
import assert from 'node:assert/strict';
import {extraerEvidenciaRecord,resumirRecords} from '../server/records-altamira.js';
const p={categoria:'Juvenil ♂',fecha:'2026-12-01',codActa:'1001',condicion:'local',resultado:'3-0',estado:'jugados',fuenteActa:'Acta oficial FFCV',rival:'Rival',jornada:1,actaLocal:{titulares:[{nombre:'Jugador de Prueba',dorsal:7}],suplentes:[]},goleadores:{local:[{nombre:'Jugador de Prueba',minutos:'1,10,20'}],visitante:[]}};
const jugador={nombre:'Jugador de Prueba',dorsal:'07',categoria:'Juvenil ♂',rol:'Jugador'};
const extraer=(partido=p,j=null)=>extraerEvidenciaRecord(partido,'juvenil','2026/27','2026-12-17',j);
test('archiva el marcador oficial y rechaza actas futuras o categoría incompatible',()=>{
 assert.equal(extraer().gf,3);
 assert.equal(extraer({...p,fecha:'2026-12-18'}),null);
 assert.equal(extraer({...p,categoria:'Alevín ♂'}),null);
 assert.equal(extraer({...p,fuenteActa:'Sin verificar'}),null);
});
test('récord individual exige identidad y concordancia del marcador',()=>{
 assert.equal(extraer(p,jugador).goles,3);
 assert.equal(extraer(p,{...jugador,dorsal:8}),null);
 assert.equal(extraer({...p,goleadores:{local:[{nombre:jugador.nombre,minutos:'1'}],visitante:[]}},jugador).goles,null);
 assert.equal(extraer({...p,goleadores:{local:[null],visitante:[]}},jugador).goles,null);
});
test('conserva empates, deduplica evidencias iguales y excluye versiones contradictorias',()=>{
 const a=extraer(),b={...a,acta:'1002'},c={...a,acta:'1003',gf:5};
 const r=resumirRecords([a,a,b,c,{...c,gf:6}]);
 assert.equal(r.actas,2);assert.equal(r.conflictos,1);
 assert.equal(r.records.find(x=>x.id==='goles').valor,3);
 assert.equal(r.records.find(x=>x.id==='goles').evidencias.length,2);
 const individual=extraer(p,jugador);
 assert.equal(resumirRecords([individual,individual],true).records.find(x=>x.id==='hat-tricks').valor,1);
});

test('las medallas aceptan suplentes inscritos en acta disputada según regla del club, sin modificar la estadística estándar',()=>{
 const suplente={...p,actaLocal:{titulares:[],suplentes:[{nombre:jugador.nombre,dorsal:7}]},resultado:'1-0',goleadores:{local:[{nombre:'Otro Jugador',minutos:'10'}],visitante:[]}};
 assert.equal(extraer(suplente,jugador).participacion,'no_consta');
 const medalla=partido=>extraerEvidenciaRecord(partido,'juvenil','2026/27','2026-12-17',jugador,{contarConvocados:true});
 assert.equal(medalla(suplente).participacion,'confirmada');
 assert.equal(medalla({...suplente,estado:'por-jugar'}),null);
 assert.equal(medalla({...suplente,actaLocal:{titulares:[],suplentes:[{nombre:jugador.nombre,dorsal:7,participacion:'no_disputada'}]}}).participacion,'no_disputada');
 assert.equal(medalla({...suplente,actaLocal:{titulares:[],suplentes:[{nombre:jugador.nombre,dorsal:7,participacionEnRevision:true}]}}).participacion,'no_consta');
 assert.equal(medalla({...suplente,actaLocal:{titulares:[],suplentes:[{nombre:jugador.nombre,dorsal:7},{nombre:jugador.nombre,dorsal:7}]}}),null);
});

test('0-0 escolar: solo medallas de participación con alineación oficial inequívoca',async()=>{
 const {hitosAutomaticosActas}=await import('../src/medallas-automaticas.js');
 for(const [cat,categoria] of [['benjamin','Benjamín ♂'],['alevin','Alevín ♂']]){
  const escolar={...p,categoria,resultado:'0-0',goleadores:{local:[],visitante:[]},actaLocal:{titulares:[{nombre:jugador.nombre,dorsal:7,posicion:'Portero'}],suplentes:[]}};
  const j={...jugador,categoria};
  const premio=(partido=escolar,persona=j)=>extraerEvidenciaRecord(partido,cat,'2026/27','2026-12-17',persona,{contarConvocados:true,soloParticipacionEscolar:true});
  assert.equal(extraerEvidenciaRecord(escolar,cat,'2026/27','2026-12-17',j),null);
  const e=premio();assert.equal(e.participacion,'confirmada');assert.equal(e.goles,null);assert.equal(e.gf,null);assert.equal(e.gc,null);assert.equal(e.porteroConfirmado,undefined);
  assert.deepEqual(hitosAutomaticosActas([e],'2026/27').map(x=>x.medallaId),['primer-partido','debut']);
  assert.equal(premio(escolar,null).soloParticipacion,true);
  const diez=Array.from({length:10},(_,i)=>({...e,acta:String(2000+i)}));
  assert.deepEqual(hitosAutomaticosActas(diez,'2026/27').map(x=>x.medallaId),['primer-partido','debut','partidos-10']);
  assert.equal(premio({...escolar,fuenteActa:'Sin verificar'}),null);
  assert.equal(premio({...escolar,estado:'por-jugar'}),null);
  assert.equal(premio({...escolar,fecha:'2026-12-18'}),null);
  assert.equal(premio(escolar,{...j,dorsal:8}),null);
  assert.equal(premio({...escolar,actaLocal:{titulares:[],suplentes:[{nombre:j.nombre,dorsal:7}]}}),null);
  assert.equal(premio({...escolar,actaLocal:{titulares:[],suplentes:[{nombre:j.nombre,dorsal:7,participacion:'confirmada'}]}}).participacion,'confirmada');
  for(const ficha of [{nombre:j.nombre,dorsal:7,participacion:'no_disputada'},{nombre:j.nombre,dorsal:7,participacionEnRevision:true}]){
   assert.equal(premio({...escolar,actaLocal:{titulares:[ficha],suplentes:[]}}),null);
  }
  assert.equal(premio({...escolar,actaLocal:{titulares:[{nombre:j.nombre,dorsal:7},{nombre:'Otro Jugador Distinto',dorsal:7}],suplentes:[]}}),null);
 }
});
