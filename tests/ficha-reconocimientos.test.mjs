import test from 'node:test';
import assert from 'node:assert/strict';
import {seleccionDiplomas,premiosParaDiploma,fechasDeportivas,resumenActualizacionFicha} from '../src/ficha-reconocimientos.js';
import {extraerEvidenciaRecord} from '../server/records-altamira.js';
import {hitosAutomaticosActas} from '../src/medallas-automaticas.js';
import {albumReconocimientos} from '../src/album-reconocimientos.js';
import {fichaCatalogoGoleador} from '../src/plantilla-integral.js';

const categoria='Promoción Valenta ♀', temporada='2026/27';
const jugadora=Object.freeze({id:'catalogo-5',nombre:'Sara Pérez Ejemplo',categoria,dorsal:'5',soloCatalogo:true});
const premios=['primer-partido','debut','primer-gol'].map((medallaId,i)=>Object.freeze({
  id:'premio-'+i,medallaId,origen:'automatico',jugadorId:'',playerKey:'ficha-5',
  jugadorNombre:'PEREZ EJEMPLO, SARA',dorsal:'05',categoria,temporada,fecha:'2026-12-27',
  ...(i<2?{fechaPartido:'2026-12-05',codActa:'7',periodo:'7',rival:'Rival 7'}:{})
}));
const partidos=['10-31','11-01','11-07','11-14','11-21','11-28','12-05','12-12'].map((dia,i)=>{
  const goles=[1,0,0,0,0,1,2,0][i];
  return {categoria,codActa:String(i+1),condicion:'local',local:'C.D. Rafael Altamira',visitante:'Rival '+(i+1),
    fecha:'2026-'+dia,estado:'jugados',fuenteActa:'Acta oficial FFCV',resultado:goles+'-0',
    actaLocal:{suplentes:[{...jugadora,participacion:i<6?'no_disputada':'confirmada'}]},
    goleadores:{local:goles?[{nombre:jugadora.nombre,minutos:goles===2?'3,7':i===0?'35':'2'}]:[],visitante:[]}};
});
const top=fichaCatalogoGoleador({nombre:jugadora.nombre,categoria,goles:4},[jugadora],partidos);
const seleccion=seleccionDiplomas(top);
const estadistica={actas:8,partidos:4,goles:4,primerPartidoFecha:'2026-10-31',primerPartidoRival:'Rival 1',primerPartidoActa:'1',
  detallesGoles:[{fecha:'28/11/2026',rival:'Rival 6',codActa:'6'},{fecha:'31/10/2026',rival:'Rival 1',codActa:'1'}]};

test('Top 5 y Plantilla abren la misma ficha de diploma sin cuenta',()=>{
  assert.equal(seleccion.id,'');
  assert.equal(seleccion.catalogoId,jugadora.id);
  for(const origen of [top,jugadora]){
    const resultado=premiosParaDiploma([...premios,premios[0]],seleccionDiplomas(origen),[jugadora]);
    assert.deepEqual(resultado,premios);
    assert.equal(new Set(resultado.map(p=>p.playerKey)).size,1);
    assert.equal(albumReconocimientos(resultado)[0].premios.length,3);
  }
});
test('el filtro descarta premios ajenos, retirados, privados, provisionales y datos ambiguos',()=>{
  for(const cambio of [{archivado:true},{privado:true},{retirado:true},{visible:false},{calculadoLocal:true},
    {premioPersistido:false},{soloLectura:true},{jugadorId:'otro'},{dorsal:8},{categoria:'Juvenil ♂'},{jugadorNombre:'Sara'}])
    assert.deepEqual(premiosParaDiploma([{...premios[0],...cambio}],seleccion,[jugadora]),[]);
  for(const lista of [[],[{...jugadora,identidadPendiente:true}],[jugadora,{...jugadora,id:'otra',dorsal:7}],
    [jugadora,{...jugadora,id:'otra',nombre:'Otra Persona'}],[{...jugadora,id:'otra'}]])
    assert.deepEqual(premiosParaDiploma(premios,seleccion,lista),[]);
});
test('respeta el identificador registrado y la categoría incluso tras el alta',()=>{
  const alta={...jugadora,soloCatalogo:false,id:'registro'};
  const guardado={...premios[0],jugadorId:alta.id};
  assert.deepEqual(premiosParaDiploma([guardado,...premios,{...guardado,id:'ajeno',categoria:'Alevín'}],seleccionDiplomas(alta),[alta]),[guardado]);
  assert.deepEqual(premiosParaDiploma(premios,seleccion,[alta]),[]);
});
test('una ficha de acta sin catálogo exige una única clave deportiva y no se vincula solo por dorsal',()=>{
  const s=seleccionDiplomas({...jugadora,soloCatalogo:false,soloActa:true,categoria:'Copa Valenta ♀'});
  assert.equal(s.categoria,categoria);
  assert.deepEqual(premiosParaDiploma(premios,s,[]),premios);
  assert.deepEqual(premiosParaDiploma([...premios,{...premios[0],id:'otro',playerKey:'distinto'}],s,[]),[]);
  assert.deepEqual(premiosParaDiploma(premios,{...s,nombre:'Sara'},[]),[]);
  assert.deepEqual(premiosParaDiploma(premios,{...s,pendiente:true},[]),[]);
});
test('corrige la cronología deportiva del álbum sin mover la concesión ni editar el documento',()=>{
  const resultado=fechasDeportivas(premios,estadistica,temporada);
  for(const p of albumReconocimientos(resultado)[0].premios){
    assert.equal(p.fechaPartido,'2026-10-31');
    assert.equal(p.fecha,'2026-12-27');
    assert.equal(p.rival,'Rival 1');
    assert.equal(p.codActa,'1');
    assert.equal(p.alcance,'partido');
  }
  assert.equal(premios[0].fechaPartido,'2026-12-05');
  assert.equal(premios[2].fechaPartido,undefined);
});
test('conserva fechas más antiguas, concesiones manuales y temporadas ajenas',()=>{
  for(const cambio of [{origen:'manual'},{fechaPartido:'2026-09-10'},{temporada:'2027/28'},{medallaId:'esfuerzo-jornada'}]){
    const p={...premios[0],...cambio};
    assert.equal(fechasDeportivas([p],estadistica,temporada)[0],p);
  }
  assert.deepEqual(fechasDeportivas(premios,{},temporada),premios);
});
test('si coinciden dos partidos el mismo día se omite el rival ambiguo',()=>{
  const datos={...estadistica,primerPartidoActa:null,primerPartidoRival:null,
    detallesGoles:[...estadistica.detallesGoles,{fecha:'31/10/2026',rival:'Otro',codActa:'23'}]};
  for(const p of fechasDeportivas(premios,datos,temporada)){
    assert.equal(p.fechaPartido,'2026-10-31');
    assert.equal(p.rival,'');
    assert.equal(p.codActa,'');
  }
});
test('8 alineaciones, 4 goles deportivos y 2 para premios se distinguen sin conceder por actas contradictorias',()=>{
  const evidencias=partidos.map(p=>extraerEvidenciaRecord(p,'valenta',temporada,'2026-12-31',jugadora,{contarConvocados:true}));
  const conflictivas=evidencias.filter(e=>e.participacionContradictoria);
  assert.deepEqual(conflictivas.map(e=>e.fecha),['2026-10-31','2026-11-28']);
  assert.ok(conflictivas.every(e=>e.goles===null && e.participacion==='no_disputada'));
  assert.deepEqual(hitosAutomaticosActas(conflictivas,temporada),[]);
  const goles=evidencias.reduce((n,e)=>n+(e.goles||0),0);
  assert.equal(goles,2);
  const resumen=resumenActualizacionFicha(estadistica,{identidadAcreditada:true,actas:6,goles,participacionesConfirmadas:2,
    fechasParticipacionContradictoria:conflictivas.map(e=>e.fecha)});
  for(const texto of ['Goles en la ficha: 4','Goles validados para premios: 2','participación confirmada: 4','31/10/2026','28/11/2026'])
    assert.ok(resumen.includes(texto),resumen);
});
test('con datos insuficientes no anuncia ceros ni inventa la causa del desfase',()=>{
  assert.equal(resumenActualizacionFicha(null,{identidadAcreditada:false,goles:0}),'');
  const datos={identidadAcreditada:true,goles:2,actas:6,participacionesConfirmadas:2};
  assert.doesNotMatch(resumenActualizacionFicha(estadistica,datos),/no participó/);
  assert.doesNotMatch(resumenActualizacionFicha(estadistica,{...datos,goles:4,participacionesConfirmadas:4}),/difieren|validado/);
});
