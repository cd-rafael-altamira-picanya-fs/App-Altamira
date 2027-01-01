import test from 'node:test';
import assert from 'node:assert/strict';
import { ENTRENOS, diasEntrenamiento, entrenamientosDelClub, esEntrenoAnterior } from '../src/horarios-entrenamientos.js';

const semana = ajustes => entrenamientosDelClub(new Date(2027,0,4), '2027-01-10', ajustes);
const baladre = 'Colegio Baladre';
const polideportivo = 'Polideportivo de Picanya';

test('la tabla de entrenamientos separa las dos sedes y los tres turnos semanales', () => {
  assert.deepEqual(ENTRENOS.flatMap(({sede,grupos}) => grupos.map(g =>
    [sede,diasEntrenamiento(g.dias),g.sesiones.map(s=>s.categoria)])), [
    [baladre,'Martes y jueves',['Prebenjamín','Benjamín','Alevín']],
    [polideportivo,'Lunes y miércoles',['Juvenil']],
    [polideportivo,'Martes y jueves',['Femenino']]
  ]);
});

test('la agenda incluye los cinco equipos dos veces por semana con sede y horas correctas', () => {
  const turnos = semana();
  assert.equal(turnos.length,10);
  assert.equal(new Set(turnos.map(t=>t.id)).size,10);
  for (const t of turnos) {
    assert.match(t.id,/^entreno-[a-zA-Z0-9_-]{1,170}$/);
    assert.equal(t.hora,t.horario.slice(0,5));
    assert.equal(esEntrenoAnterior(t.tipo,t.id),false);
  }
  const porDia = fecha => turnos.filter(t=>t.fecha===fecha).map(t=>[t.categoria,t.lugar,t.horario]);
  for (const fecha of ['2027-01-04','2027-01-06']) {
    assert.deepEqual(porDia(fecha),[['Juvenil',polideportivo,'18:00 - 20:00']]);
  }
  for (const fecha of ['2027-01-05','2027-01-07']) {
    assert.deepEqual(porDia(fecha),[
      ['Prebenjamín',baladre,'17:30 - 18:30'],['Benjamín',baladre,'17:30 - 18:45'],
      ['Alevín',baladre,'18:00 - 19:30'],['Promoción Valenta',polideportivo,'20:00 - 21:30']
    ]);
  }
});

test('un cambio de hora de Alevín solo afecta a la sesión elegida', () => {
  const [primera,segunda] = semana().filter(t=>t.categoria==='Alevín');
  const horario = '18:15 - 19:45';
  const cambio = semana({[primera.id]:{fecha:primera.fecha,horario}});
  assert.deepEqual(cambio.filter(t=>t.categoria==='Alevín'),[{...primera,hora:'18:15',horario},segunda]);
  assert.deepEqual(semana().filter(t=>t.categoria==='Alevín'),[primera,segunda]);
});

test('la agenda respeta los límites y el cambio de hora de marzo', () => {
  const agenda = entrenamientosDelClub(new Date(2027,2,25), '2027-03-29');
  assert.deepEqual(agenda.map(t=>t.fecha),[...Array(4).fill('2027-03-25'),'2027-03-29']);
  assert.deepEqual(entrenamientosDelClub(new Date(2027,2,30),'2027-03-29'),[]);
});

test('los recordatorios antiguos no se confunden con citas manuales o partidos', () => {
  for (const valor of ['pre-benjamin-17:30-polideportivo','benjamin-17:30-polideportivo','alevin-17:30-polideportivo',
    'cadete-18:00-polideportivo · pista semicubierta','juvenil-19:30-polideportivo · pista semicubierta',
    'senior-20:00-polideportivo · pista semicubierta','promocion valenta-20:00-polideportivo · pista semicubierta']) {
    const id = 'entreno-2027-01-12-'+valor;
    assert.equal(esEntrenoAnterior('entrenamiento',id),true);
    assert.equal(esEntrenoAnterior('partido',id),false);
    assert.equal(esEntrenoAnterior('evento',id),false);
  }
  assert.equal(esEntrenoAnterior('entrenamiento','sesion-extra'),false);
});
