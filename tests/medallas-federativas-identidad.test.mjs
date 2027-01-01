import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararPremiosActa} from '../server/actas-premios-ffcv.js';
import {CATEGORIAS_RETOS} from '../server/retos-altamira.js';

const ejecutar=(goles,nombre='Àlex Pérez',dorsal='7',temporada='2026/27',cat='juvenil',participaciones=0)=>{
 const {calcularReconocimientos}=prepararPremiosActa(nombre,CATEGORIAS_RETOS[cat],dorsal);
 const filas=Array.from({length:Math.max(participaciones,goles?Math.ceil(goles/2):0)},(_,i)=>({acta:String(i+1),temporada,fecha:temporada.slice(0,4)+'-10-'+String(i+1).padStart(2,'0'),participacion:'confirmada',goles:Math.min(2,Math.max(0,goles-i*2))}));
 return calcularReconocimientos({temporada,evidencias:new Map(filas.map(e=>[e.acta,e])),repetidas:new Set(),historicas:[]});
};
const gol=m=>m.medallaId==='primer-gol'||m.medallaId.startsWith('goleador-');
test('sin actas no concede medallas',()=>assert.deepEqual(ejecutar(0),[]));
test('cinco goles acreditan dos hitos de goles',()=>assert.deepEqual(ejecutar(5).filter(gol).map(m=>m.medallaId),['primer-gol','goleador-5']));
test('veinte goles acreditan cinco hitos de goles',()=>assert.equal(ejecutar(20).filter(gol).length,5));
test('identidad estable ante tildes, mayúsculas y ceros',()=>assert.equal(ejecutar(1).find(gol).id,ejecutar(1,'ALEX PEREZ','07').find(gol).id));
test('temporadas y dorsales distintos no comparten identificador de gol',()=>{assert.notEqual(ejecutar(1).find(gol).id,ejecutar(1,'Àlex Pérez','8').find(gol).id);assert.notEqual(ejecutar(1).find(gol).id,ejecutar(1,'Àlex Pérez','7','2027/28').find(gol).id);});
test('las cuatro categorías tienen identificadores independientes',()=>{const premios=['benjamin','alevin','juvenil','valenta'].flatMap(cat=>ejecutar(5,'Àlex Pérez','7','2026/27',cat).filter(gol));assert.equal(new Set(premios.map(m=>m.id)).size,8);});
test('participación confirmada sin goles concede primer partido y debut',()=>assert.deepEqual(ejecutar(0,'Àlex Pérez','7','2026/27','juvenil',1).map(m=>m.medallaId),['primer-partido','debut']));
test('participaciones repetidas no multiplican el hito de primer partido',()=>{const premios=ejecutar(5,'Àlex Pérez','7','2026/27','juvenil',8);assert.equal(premios.filter(m=>m.medallaId==='primer-partido').length,1);assert.equal(new Set(premios.map(m=>m.id)).size,premios.length);});

test('los apellidos delante conservan los ID federativos sin alterar la clave de consulta',()=>{
  const original=ejecutar(1,'Àlex Pérez');
  const invertido=ejecutar(1,'PÉREZ ALEX','07');
  assert.equal(original.find(gol).id,'auto-ffcv-e5a18e5f91546e648c7f58564224db44');
  assert.notEqual(original[0].playerKey,invertido[0].playerKey);
  assert.deepEqual(original.map(m=>m.id),invertido.map(m=>m.id));
  const completo=ejecutar(5,'Nombre Apellido Segundo');
  const apellidos=ejecutar(5,'Apellido Segundo Nombre');
  assert.deepEqual(completo.map(m=>m.id),apellidos.map(m=>m.id));
});

test('el debut es único entre temporadas y cada gol relámpago se identifica por su acta',()=>{
  const premios=prepararPremiosActa('Àlex Pérez',CATEGORIAS_RETOS.juvenil,'7');
  const acta=(acta,fecha,temporada)=>({acta,fecha,temporada,participacion:'confirmada',goles:1,sorpresas:['sorpresa-relampago']});
  const debut=acta('1','2026-10-01','2026/27');
  const actuales=[acta('2','2027-10-01','2027/28'),acta('3','2027-10-02','2027/28')];
  const calcular=repetidas=>premios.calcularReconocimientos({temporada:'2027/28',
    evidencias:new Map(actuales.map(e=>[e.acta,e])),repetidas,historicas:[debut]});
  const temporada=calcular(new Set());
  const primero=temporada.find(m=>m.medallaId==='debut');
  assert.equal(primero.id,ejecutar(1).find(m=>m.medallaId==='debut').id);
  assert.equal(primero.temporada,'2026/27');
  const relampagos=filas=>filas.filter(m=>m.medallaId==='sorpresa-relampago').map(m=>m.id);
  assert.equal(new Set(relampagos(temporada)).size,2);
  assert.deepEqual(relampagos(calcular(new Set(['2']))),[relampagos(temporada)[1]]);
});
