import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararPartidosJugador} from '../server/partidos-jugador-confirmado.js';
const categoria='Benjamín ♂';
const base={id:'ffcv_904778052_j1',categoria,jornada:1,condicion:'Local',rival:'C.F.S. Equipo Ejemplo A',fecha:'07/11/2026',hora:'10:00',estado:'jugados',resultado:'0 - 0'};
test('quita entradas del tablón, rivales abreviados y duplicados: conserva calendario reconocido',()=>{
 const rows=[base,{...base,id:'copia',local:'C.D. Rafael Altamira FS',visitante:'C.F.S. Equipo Ejemplo A'},{...base,id:'basura',rival:'RA',local:'C.D. Rafael Altamira FS',visitante:'RA'},{...base,id:'cartel',rival:'Cartel del finde para el tablón',visitante:'Cartel del finde para el tablón'},{...base,id:'otro',categoria:'Alevín ♂'}];
 const r=prepararPartidosJugador(rows,categoria);
 assert.equal(r.filas.length,1);assert.equal(r.filas[0].id,base.id);assert.equal(r.filas[0].resultado,'');assert.equal(r.filas[0].estado,'Jugado');
});
test('ordena primero próximos y después jugados; no publica VS como marcador',()=>{
 const p={...base,id:'ffcv_904778052_j6',jornada:6,fecha:'Domingo 24 Ene',estado:'por-jugar',resultado:'VS'};
 const p2={...p,id:'ffcv_904778052_j7',jornada:7,fecha:'13/02/2027'};
 const r=prepararPartidosJugador([base,p2,p],categoria);
 assert.deepEqual(r.filas.map(x=>x.jornada),[6,7,1]);assert.equal(r.filas[0].fecha,'2027-01-24');assert.equal(r.filas[0].resultado,'');
});
test('no selecciona arbitrariamente enfrentamientos del mismo rango que discrepan',()=>{
 const a={...base,id:'a',local:'C.D. Rafael Altamira FS',visitante:'C.F.S. Equipo Ejemplo A',codActa:'12800001',fuenteActa:'Acta oficial FFCV'};
 const b={...a,id:'b',rival:'C.F.S. Otro Equipo B',visitante:'C.F.S. Otro Equipo B',codActa:'12800002'};
 const r=prepararPartidosJugador([a,b],categoria);
 assert.equal(r.filas.length,0);assert.equal(r.conflictos,1);
});
test('no muestra partidos ajenos, descansos ni entradas sin temporada fiable',()=>{
 const a={...base,id:'ajeno',local:'Equipo A',visitante:'Equipo B',rival:'Equipo B',condicion:'Local'};
 const b={...base,id:'ffcv_904778052_j3',jornada:3,rival:'Descansa'};
 const c={...base,id:'incompleto',fecha:'Domingo 24 Ene',local:'C.D. Rafael Altamira FS',visitante:base.rival};
 assert.equal(prepararPartidosJugador([a,b,c],categoria).filas.length,0);
});
test('recupera calendario base de Altamira con id ffcv_ben_j y el identificador original de Firestore',()=>{
 const legacy={id:'ffcv_ben_j1',categoria,condicion:'Local',rival:"Col. Trinitarias Valencia 'A'",fecha:'07/11/2026',estado:'jugados',resultado:'0 - 0'};
 const a=prepararPartidosJugador([legacy],categoria);
 assert.equal(a.filas.length,1);assert.equal(a.filas[0].jornada,1);assert.equal(a.filas[0].resultado,'');
 const b=prepararPartidosJugador([{...legacy,id:'documento_123',idOrigen:legacy.id}],categoria);
 assert.equal(b.filas.length,1);assert.equal(b.filas[0].id,'documento_123');
 assert.equal(prepararPartidosJugador([{...legacy,id:'ffcv_ben_j1',categoria:'Alevín ♂'}],'Alevín ♂').filas.length,0);
});
