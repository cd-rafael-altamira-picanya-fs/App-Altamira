import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararDeporteOffline,guardarDeporteOffline,leerDeporteOffline} from '../src/deporte-offline.js';
const partido={codActa:'123',categoria:'Benjamín ♂',estado:'pendiente',local:'Altamira',visitante:'Rival',fecha:'2027-01-10',telefono:'privado'};
const memoria=(inicial=null)=>{let valor=inicial;return {getItem:()=>valor,setItem:(_,v)=>{valor=v;}};};
test('recupera copia con JSON dañado y excluye datos personales',()=>{
 const s=memoria('{'),ahora=1800000000000;
 assert.equal(guardarDeporteOffline([partido],s,ahora),true);
 const copia=leerDeporteOffline(s,ahora);
 assert.equal(copia.partidos.length,1);
 assert.equal('telefono' in copia.partidos[0],false);
});
test('rechaza resultados no oficiales y elimina duplicados',()=>{
 assert.equal(prepararDeporteOffline([{...partido,estado:'jugado',resultado:'2-1'}]).length,0);
 assert.equal(prepararDeporteOffline([partido,partido]).length,1);
});
test('caduca la copia después de siete días',()=>{
 const s=memoria(),ahora=1800000000000;
 assert.equal(guardarDeporteOffline([partido],s,ahora),true);
 assert.equal(leerDeporteOffline(s,ahora+8*86400000),null);
});

test('almacenamiento bloqueado no interrumpe la aplicación',()=>{
 const s={getItem(){throw Error('bloqueado')},setItem(){throw Error('bloqueado')}};
 assert.equal(guardarDeporteOffline([partido],s),false);
 assert.equal(leerDeporteOffline(s),null);
});
test('una copia fechada en el futuro no se utiliza',()=>{
 const s=memoria(),ahora=1800000000000;
 assert.equal(guardarDeporteOffline([partido],s,ahora),true);
 assert.equal(leerDeporteOffline(s,ahora-1000),null);
});

test('la copia idéntica se renueva después de un día, no antes',()=>{
 const s=memoria(),ahora=1800000000000;
 assert.equal(guardarDeporteOffline([partido],s,ahora),true);
 assert.equal(guardarDeporteOffline([partido],s,ahora+1000),false);
 assert.equal(guardarDeporteOffline([partido],s,ahora+86400000),true);
 assert.equal(leerDeporteOffline(s,ahora+86400000).fecha,ahora+86400000);
});

test('un resultado oficial sustituye al pendiente sin duplicar encuentros',()=>{
 const oficial={...partido,estado:'jugado',resultado:'2-1',fuenteActa:'Acta oficial FFCV'};
 const filas=prepararDeporteOffline([oficial,partido]);
 assert.equal(filas.length,1);
 assert.equal(filas[0].estado,'jugados');
 assert.equal(filas[0].resultado,'2-1');
});
