import test from 'node:test';
import assert from 'node:assert/strict';
import { golesParaEstadisticas, minutosDelJugador, partidosParaEstadisticas, ordinalGol, coberturaActaRanking, urlRankingOficialFfcv } from '../src/estadisticas-ffcv.js';
import { describirPendientesActaFfcv, datosParticipacionActa, planActaFfcv, reutilizarJornadaFfcv, conservarTarjetasActa } from '../src/actas-ffcv.js';

const equipo = {titulares:[{nombre:'A'}], cuerpoTecnico:[{nombre:'T'}]};
const base = {estado:'jugados', condicion:'Local', categoria:'Benjamín ♂', jornada:5, codActa:'26577332',
  fuenteActa:'Acta oficial FFCV', resultado:'0 - 0', actaLocal:equipo, actaVisitante:equipo,
  revisionDisciplinaActa:3, arbitros:[{nombre:'Árbitro'}], pabellon:'Pista', goleadores:{local:[],visitante:[]}};
const goles = n => Array.from({length:n}, (_,i)=>({nombre:'A',minutos:String(i+1)}));
const todos = () => true;
test('Benjamín 26577332 mantiene el 0-0 y la alineación local sin inventar visitantes',()=>{
  const p={...base, actaVisitante:{...equipo,titulares:[]}};
  assert.match(describirPendientesActaFfcv(p),/Sin titulares identificados del equipo visitante/);
  assert.deepEqual(minutosDelJugador(p,'local',todos),[]);
});
test('Juvenil 26508976 no reparte los seis goles sin autores',()=>{
  const p={...base,codActa:'26508976',resultado:'0 - 6',actaLocal:{...equipo,titulares:[]}};
  assert.match(describirPendientesActaFfcv(p),/titulares.*local.*visitante.*0 goles registrados y 6/);
  assert.equal(minutosDelJugador(p,'visitante',todos),null);
});
test('Valenta 26520717 guarda los once eventos pero excluye el desglose de un 10-0',()=>{
  const p={...base,codActa:'26520717',resultado:'10 - 0',goleadores:{local:goles(11),visitante:[]}};
  assert.match(describirPendientesActaFfcv(p),/11 goles registrados y 10/);
  assert.equal(golesParaEstadisticas(p),null);
  assert.equal(p.goleadores.local.length,11);
  assert.equal(golesParaEstadisticas({...p,resultado:'11-0'}).local.length,11);
});
test('el marcador debe cuadrar por equipo y no solo en el total',()=>{
  assert.equal(golesParaEstadisticas({...base,resultado:'1-1',goleadores:{local:goles(2)}}),null);
  for(const p of [{estado:'pendiente'},{estadoFederativoEspecial:'suspendido'},{resultado:'-'},{actaMarcadorConsultado:'1-1'}, {goleadores:{local:[null]}}]) {
    assert.equal(golesParaEstadisticas({...base,...p}),null);
  }
});
test('un respaldo no convierte en confirmado un desglose pendiente ni impide su revisión',()=>{
  const p={...base,resultado:'1-0',goleadores:{local:goles(1)},goleadoresContrastadosFfcv:false,
    revisionParcialFfcv:1,revisionGolesFfcv:2,actaConsultadaEn:'2026-12-18T00:00:00Z'};
  assert.equal(golesParaEstadisticas(p),null);
  assert.equal(planActaFfcv(p,Date.parse('2026-12-18T01:00:00Z')),'consultar');
  assert.equal(planActaFfcv(p,Date.parse('2026-12-18T06:00:00Z')),'consultar');
});
test('doblete en el mismo minuto y autogol acreditado únicamente al rival',()=>{
  const p={...base,resultado:'2 - 1',goleadores:{local:[{nombre:'A',minutos:"7', 7'"},{nombre:'A',minuto:13,tipo_gol:'102'}],visitante:[]}};
  assert.deepEqual(minutosDelJugador(p,'local',todos),["7'","7'"]);
  assert.deepEqual(minutosDelJugador(p,'visitante',todos),[]);
  const firmas=new Set();
  for(let copia=0;copia<2;copia++){
    const repeticiones=new Map();
    for(const m of minutosDelJugador(p,'local',todos))firmas.add(ordinalGol(repeticiones,p.codActa+'|A|'+m));
  }
  assert.equal(firmas.size,2);
});
test('minuto cero y minuto ausente son distintos',()=>{
  const p={...base,resultado:'2-0',goleadores:{local:[{nombre:'A',minuto:0},{nombre:'A'}],visitante:[]}};
  assert.deepEqual(minutosDelJugador(p,'local',todos),['0','No consta']);
});
test('la revisión de liga prevalece sobre la copia del calendario y respeta el equipo',()=>{
  const p={...base,resultado:'1-0',goleadores:{local:[{nombre:'Anterior'}],visitante:[]}};
  const q={...p,codEquipoLocal:'904778052',goleadores:{local:goles(1),visitante:[]},actaLocal:{...equipo,suplentes:[{nombre:'B'}]}};
  const obtener=(cambios={},prefijo='benjamin')=>partidosParaEstadisticas([p],{[prefijo+'-5']:{partidos:[{...q,...cambios}]}})[0];
  assert.equal(obtener().goleadores.local[0].nombre,'A');
  assert.equal(obtener().actaLocal.suplentes[0].nombre,'B');
  assert.equal(obtener({codEquipoLocal:'otro'}).goleadores,null);
  assert.equal(obtener({goleadoresContrastadosFfcv:false}).goleadores,null);
  assert.equal(obtener({resultado:'0-0'}).goleadores,null);
  assert.equal(obtener({jornada:6}).goleadores,null);
  assert.equal(obtener({},'alevin').goleadores.local[0].nombre,'Anterior');
  assert.equal(p.goleadores.local[0].nombre,'Anterior');
});
test('no sustituye la falta de autores oficiales por una copia antigua',()=>{
  const p={...base,resultado:'1-0'};
  const copia=()=>({...p,goleadores:{local:goles(1)}});
  assert.equal(partidosParaEstadisticas([p],{},copia)[0].goleadores,null);
});
test('suplencia, minutos y tarjetas se tratan como datos independientes',()=>{
  assert.deepEqual(datosParticipacionActa({suplente:true}),{});
  assert.deepEqual(datosParticipacionActa({minutos_jugados:7}),{participacion:'confirmada',minutosDisputados:7});
  assert.deepEqual(datosParticipacionActa({participo:false}),{participacion:'no_disputada'});
  const fuente={local:['amarilla','doble_amarilla','roja'].map((tarjeta,i)=>({tarjeta,nombre:'A',minuto:i+1}))};
  const t=conservarTarjetasActa(fuente,fuente);
  assert.equal(t.local.length,3);
  assert.deepEqual(t.visitante,[]);
});

test('una jornada reciente con goles omitidos no se reutiliza',()=>{
 const ahora=Date.parse('2026-12-18T01:00:00Z');
 const p={...base,resultado:'3-0',goleadores:{local:goles(2),visitante:[]},actaConsultadaEn:'2026-12-18T00:59:00Z'};
 assert.equal(planActaFfcv(p,ahora),'consultar');
 assert.equal(reutilizarJornadaFfcv({consultado:p.actaConsultadaEn,partidos:[p]},ahora),false);
 assert.equal(reutilizarJornadaFfcv({consultado:p.actaConsultadaEn,partidos:[{...p,goleadores:{local:goles(3),visitante:[]}}]},ahora),true);
});

test('cobertura no atribuye goles cuando el marcador y el acta discrepan',()=>{
  const p={...base,resultado:'0-6'};
  assert.deepEqual(coberturaActaRanking(p,'visitante'),{partidos:1,actasValidadas:0,actasPendientes:1,golesMarcador:6,golesSinDesgloseValidado:6});
  assert.equal(coberturaActaRanking({...p,estado:'pendiente'},'visitante'),null);
  assert.equal(coberturaActaRanking({...p,resultado:'-'},'visitante'),null);
  assert.equal(coberturaActaRanking({...p,goleadores:{local:[],visitante:goles(6)}},'visitante').golesSinDesgloseValidado,0);
  assert.equal(coberturaActaRanking({...p,resultado:'10-0',goleadores:{local:goles(11),visitante:[]}},'local').golesSinDesgloseValidado,10);
});
test('enlace contrastable de cada grupo y Copa separada de liga',()=>{
  for (const [cat,grupo] of [['Benjamín ♂','905431813'],['Alevín ♂','905431799'],['Juvenil ♂','905431686'],['Promoción Valenta ♀','905431730'],['Copa Valenta ♀','908272186']]) {
    const url=new URL(urlRankingOficialFfcv(cat));
    assert.equal(url.searchParams.get('codgrupo'),grupo);
    assert.equal(url.searchParams.get('cod_temporada'),'22');
  }
  assert.equal(urlRankingOficialFfcv('otra'),null);
});
