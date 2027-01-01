import test from 'node:test';
import assert from 'node:assert/strict';
import {fichasDeReconocimiento,seleccionDiplomas,premiosParaDiploma,fechasDeportivas,hitosDeFicha,resumenActualizacionFicha} from '../src/ficha-reconocimientos.js';
import {minutosGolAcreditado} from '../src/estadisticas-ffcv.js';
import {sorpresaVerificada} from '../server/distinciones-altamira.js';
import {extraerEvidenciaRecord} from '../server/records-altamira.js';
import {clavesPremiosActa,hitosAutomaticosActas} from '../src/medallas-automaticas.js';
import {albumReconocimientos} from '../src/album-reconocimientos.js';
import {premiosCatalogoConfirmados,fichaCatalogoGoleador} from '../src/plantilla-integral.js';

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
const acreditar=(p,j=jugadora)=>extraerEvidenciaRecord(p,'valenta',temporada,'2026-12-31',j,{contarConvocados:true});
test('8 alineaciones con dos suplencias acreditadas por gol dan 4 goles y 4 partidos para premios',()=>{
  const antes=JSON.stringify(partidos);
  const evidencias=partidos.map(p=>acreditar(p));
  const porGol=evidencias.filter(e=>e.criterioParticipacion==='gol-oficial');
  assert.deepEqual(porGol.map(e=>e.fecha),['2026-10-31','2026-11-28']);
  assert.ok(porGol.every(e=>e.goles===1 && e.participacion==='confirmada'));
  assert.ok(!evidencias.some(e=>e.participacionContradictoria));
  const goles=evidencias.reduce((n,e)=>n+e.goles,0);
  const participacionesConfirmadas=evidencias.filter(e=>e.participacion==='confirmada').length;
  assert.deepEqual([evidencias.length,goles,participacionesConfirmadas,evidencias.filter(e=>e.goles>0).length],[8,4,4,3]);
  const resumen=resumenActualizacionFicha(estadistica,{identidadAcreditada:true,actas:8,goles,participacionesConfirmadas,
    fechasParticipacionPorGol:porGol.map(e=>e.fecha).reverse()});
  assert.match(resumen,/La ficha y los premios coinciden en 4 goles y 4 partidos/);
  assert.match(resumen,/Participación confirmada por gol el 31\/10\/2026 y 28\/11\/2026/);
  assert.doesNotMatch(resumen,/revisión|difieren/);
  assert.equal(antes,JSON.stringify(partidos));
  const filas=evidencias.map((e,i)=>({...e,sorpresas:['sorpresa-relampago'].filter(id=>sorpresaVerificada(id,partidos[i],e,jugadora))}));
  const hitos=hitosAutomaticosActas(filas,temporada);
  assert.deepEqual(hitosAutomaticosActas([...filas,...filas],temporada),hitos);
  assert.deepEqual(hitos.map(h=>h.medallaId).sort(),['debut','legendario-debut-gol','primer-gol','primer-partido','sorpresa-relampago']);
  assert.equal(hitos.find(h=>h.medallaId==='sorpresa-relampago').codActa,'6');
  assert.equal(hitos.find(h=>h.medallaId==='debut').fechaPartido,'2026-10-31');
});
test('un dorsal repetido deja el caso pendiente y fuera de premios',()=>{
  const evidencias=partidos.map(p=>acreditar({...p,actaLocal:{...p.actaLocal,
    sinClasificar:[{dorsal:5,nombre:'Otra Persona'}]}}));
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
test('misma regla en casa y fuera, con y sin cuenta, en las cuatro categorías y Copa con marcador publicado',()=>{
  for(const [cat,categoria] of [['benjamin','Benjamín ♂'],['alevin','Alevín ♂'],['juvenil','Juvenil ♂'],['valenta','Promoción Valenta ♀'],['valenta','Copa Valenta ♀']]){
    const escolar=['alevin','benjamin'].includes(cat);
    const campana=escolar?'2027/28':temporada;
    for(const condicion of ['local','visitante']){
      const local=condicion==='local',contrario=local?'visitante':'local';
      const p={...partidos[0],categoria,condicion,fecha:escolar?'2027-10-31':partidos[0].fecha,
        [condicion]:'C.D. Rafael Altamira Picanya',[contrario]:'Rival',resultado:local?'2-0':'0-2',
        actaLocal:local?partidos[0].actaLocal:null,actaVisitante:local?null:partidos[0].actaLocal,
        goleadores:{[condicion]:[{nombre:'PEREZ EJEMPLO, SARA',minutos:"2', 17'"}],[contrario]:[]}};
      for(const soloCatalogo of [false,true]){
        const j={...jugadora,soloCatalogo,dorsal:'#05',categoria:categoria.startsWith('Copa')?jugadora.categoria:categoria};
        const e=extraerEvidenciaRecord(p,cat,campana,'2027-12-31',j,{contarConvocados:soloCatalogo});
        assert.deepEqual([e?.goles,e?.participacion,e?.criterioParticipacion],[2,'confirmada','gol-oficial'],categoria);
      }
    }
  }
});
test('la marca de no participación se mantiene sin un gol propio válido y sin autoría inequívoca',()=>{
  const p=partidos[0],f=p.actaLocal.suplentes[0];
  const gol=cambios=>({goleadores:{local:[{...p.goleadores.local[0],...cambios}],visitante:[]}});
  for(const cambios of [gol({dorsal:'9'}),gol({numero:'9'}),gol({dorsal:'?'}),gol({nombre:'S. Pérez'}),
    gol({nombre:'Otra Persona'}),gol({minutos:'151'}),{...gol({tipo_gol:'102'}),resultado:'0-1'},
    {resultado:'2-0'},{actaMarcadorConsultado:'3-2'},{fuenteActa:'Manual'},{goleadoresContrastadosFfcv:false},
    {estado:'por-jugar'},{conflictoCopiasActa:true},{local:'Otro club',visitante:p.local},
    {actaLocal:{suplentes:[f,{...f,dorsal:'7'}]}},{actaLocal:{suplentes:[f],titulares:[f]}},
    {actaLocal:{suplentes:[{...f,participacionEnRevision:true}]}},{actaLocal:{suplentes:[{...f,titularidadEnRevision:true}]}}]){
    const partido={...p,...cambios};
    const e=acreditar(partido);
    assert.ok(!e || (e.participacion!=='confirmada' && !e.goles),JSON.stringify(cambios));
    assert.deepEqual(hitosAutomaticosActas([e],temporada),[]);
    assert.ok(!minutosGolAcreditado(partido,partido.actaLocal.suplentes[0],jugadora)?.length);
  }
  assert.equal(acreditar({...p,fecha:'2027-01-03'}),null);
  assert.equal(acreditar(p,{...jugadora,dorsal:'8'}),null);
  assert.equal(acreditar(p,{...jugadora,categoria:'Juvenil ♂'}),null);
  assert.equal(acreditar({...p,...gol({dorsal:5,nombre:'S. Pérez'})}).participacion,'confirmada');
});
test('el marcador oculto escolar de 2026/27 sigue sin generar goles',()=>{
  for(const [cat,categoria] of [['benjamin','Benjamín ♂'],['alevin','Alevín ♂']]){
    const p={...partidos[0],categoria,criterioClubEscolar:true,resultado:'0-0'};
    const e=extraerEvidenciaRecord(p,cat,temporada,'2026-12-31',{...jugadora,categoria},{soloParticipacionEscolar:true,contarConvocados:true});
    assert.equal(e.criterioParticipacion,'convocatoria-club');
    assert.equal(e.goles,null);
    assert.ok(!hitosAutomaticosActas([e],temporada).some(m=>m.medallaId.includes('gol')));
  }
});

const catalogoHitos=[
  ['primer-partido','Primer partido','Hitos'],['debut','Debut con el equipo','Hitos'],
  ['primer-gol','Primer gol','Goleadores'],['legendario-debut-gol','Gol en el debut','Especial'],
  ['sorpresa-relampago','Gol relámpago','Especial'],['sorpresa-decisivo','Gol decisivo final','Especial'],
  ['partidos-10','10 partidos','Hitos'],['hat-trick','Hat-trick','Goleadores'],
  ['goleador-5','5 goles','Goleadores'],['porteria-cero','Portería a cero','Porteros'],
  ['constancia','Constancia','Compromiso'],['respeto','Respeto','Valores'],['superacion','Superación personal','Esfuerzo']
].map(([id,nombre,familia])=>({id,nombre,familia}));
const nuevos=[
  {id:'debut-gol',medallaId:'legendario-debut-gol',fechaPartido:'2026-10-31',rival:'Rival 1',codActa:'1'},
  {id:'relampago',medallaId:'sorpresa-relampago',fechaPartido:'2026-11-28',rival:'Rival 6',codActa:'6'}
].map(m=>Object.freeze({...premios[2],...m,fecha:'2027-01-01',alcance:'partido',soloLectura:true,premioPersistido:true}));
test('los cinco logros de la ficha tienen las mismas fechas y rivales en álbum, trayectoria y selección de diploma',()=>{
  const seleccionados=premiosParaDiploma([...premios,...nuevos],seleccion,[jugadora]);
  const guardados=fechasDeportivas(seleccionados,estadistica,temporada);
  const album=albumReconocimientos(guardados)[0].premios;
  const hitos=hitosDeFicha(guardados,jugadora.id,catalogoHitos,temporada);
  assert.deepEqual([seleccionados.length,album.length,hitos.length],[5,5,5]);
  for(const p of album){
    const h=hitos.find(h=>h.id===p.id);
    assert.deepEqual([h.jugadorId,h.validado,h.fechaLogro,h.rival,h.fecha],
      [jugadora.id,true,p.fechaPartido,p.rival,p.fecha]);
  }
  assert.deepEqual(hitos.slice(-2).map(h=>h.nombre),['Gol en el debut','Gol relámpago']);
  assert.deepEqual(nuevos.map(m=>m.fecha),['2027-01-01','2027-01-01']);
});
test('la trayectoria descarta pendientes y retirados y conserva el mismo premio en dos actas distintas',()=>{
  const p=nuevos[1];
  const otra={...p,id:'otro',codActa:'8',fechaPartido:'2026-12-01'};
  const excluidos=[{retirado:true},{archivado:true},{privado:true},{visible:false},{calculadoLocal:true},
    {premioPersistido:false},{premioPersistido:undefined},{medallaId:'inventada'},{medallaId:'constancia'},
    {medallaId:'respeto'}].map((c,i)=>({...p,...c,id:'excluido-'+i}));
  const lista=[p,...excluidos,p,otra];
  const hitos=hitosDeFicha(lista,jugadora.id,catalogoHitos,temporada);
  assert.deepEqual(hitos.map(h=>h.id),['relampago','otro']);
  assert.deepEqual(hitosDeFicha(lista,null,catalogoHitos,temporada),[]);
});
test('los hitos acumulados sin acta no heredan la fecha del primer gol ni la de concesión',()=>{
  const registros=['partidos-10','hat-trick','goleador-5','porteria-cero','superacion'].map(medallaId=>({...premios[2],id:medallaId,medallaId}));
  const hitos=hitosDeFicha(registros,jugadora.id,catalogoHitos,temporada,'2026-10-31');
  assert.equal(hitos.length,5);
  assert.ok(hitos.every(h=>!h.fechaLogro && h.temporada===temporada && h.fecha==='2026-12-27'));
});

test('nombre completo y apellidos delante comparten ficha, álbum y dos premios en el diploma',()=>{
  const j={...jugadora,nombre:'Ejemplo Prueba, Alba',categoria:'Alevín ♂',dorsal:18};
  const dosOrdenes=['ALBA EJEMPLO PRUEBA','EJEMPLO PRUEBA, ÁLBA'].flatMap((jugadorNombre,i)=>{
    const [playerKey]=clavesPremiosActa(jugadorNombre,j.categoria,18);
    return premios.slice(0,2).map(p=>Object.freeze({...p,id:p.id+'-'+i,playerKey,jugadorNombre,categoria:j.categoria,dorsal:'018'}));
  });
  const a=clavesPremiosActa(j.nombre,j.categoria,18);
  assert.equal(new Set(dosOrdenes.map(p=>p.playerKey)).size,2);
  assert.ok(dosOrdenes.every(p=>a.includes(p.playerKey)));
  assert.equal(clavesPremiosActa('A. Ejemplo Prueba',j.categoria,18).length,1);
  const fichas=fichasDeReconocimiento(dosOrdenes);
  assert.equal(fichas.length,1);
  assert.deepEqual(fichas[0].premios.map(p=>p.medallaId),['primer-partido','debut']);
  assert.ok(fichas[0].premios.every(p=>p.claveFicha===fichas[0].key));
  assert.equal(premiosCatalogoConfirmados(dosOrdenes,j,[j]).length,2);
  assert.equal(premiosParaDiploma(dosOrdenes,seleccionDiplomas(j),[j]).length,2);
  assert.equal(premiosParaDiploma(dosOrdenes,seleccionDiplomas({...j,soloCatalogo:false,soloActa:true}),[]).length,2);
  assert.ok(dosOrdenes.every(p=>!p.claveFicha));
});
test('separar cuentas, categorías, dorsales y nombres incompletos sin perder premios independientes',()=>{
  const p=premios[0], otro={...p,id:'otro',playerKey:'segunda'};
  for(const cambio of [{dorsal:'9'},{categoria:'Alevín ♂'},{jugadorNombre:'Sara'}, {jugadorNombre:'S. Pérez Ejemplo'}, {jugadorId:'otro'}]){
    assert.equal(fichasDeReconocimiento([p,{...otro,...cambio}]).length,2);
  }
  assert.equal(fichasDeReconocimiento([{...p,jugadorId:'a'},{...otro,jugadorId:'b'}]).length,2);
  const gol={...p,id:'g',medallaId:'sorpresa-relampago'};
  const manual={...p,id:'m',medallaId:'esfuerzo',origen:'manual'};
  const [unica]=fichasDeReconocimiento([p,otro,{...otro,id:'siguiente',temporada:'2027/28'},
    gol,{...gol,id:'mismo'},{...gol,id:'otro-gol',periodo:'9'},manual,{...manual,id:'m2'},
    {...manual,id:'m3',privado:true},{...manual,id:'m4',retirado:true},{...manual,id:'m5',archivado:true}]);
  assert.deepEqual(unica.premios.map(p=>p.id),[p.id,'siguiente','g','otro-gol','m','m2']);
});
