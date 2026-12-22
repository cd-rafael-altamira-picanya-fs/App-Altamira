import test from 'node:test';
import assert from 'node:assert/strict';
import {resolverEscudoEquipo,TOTAL_EQUIPOS_ESCUDOS} from '../src/escudos-ffcv.js';
test('49 códigos de equipos contrastados en las cinco competiciones',()=>assert.equal(TOTAL_EQUIPOS_ESCUDOS,49));
test('Niño Jesús: mismo escudo para Benjamín y Alevín',()=>{
 const url='https://appwebffcv.novanet.es/pnfg/pimg/Clubes/00100_0074558753_images.jpg?nova=1';
 assert.equal(resolverEscudoEquipo("Col. Niño Jesús 'A'",'902602599'),url);
 assert.equal(resolverEscudoEquipo("Col. Niño Jesús 'A'",'21175'),url);
 assert.equal(resolverEscudoEquipo('COL. NINO JESUS A'),url);
 assert.equal(resolverEscudoEquipo('Col. Niño Jesús'),url);
});
test('otras categorías: identidad por código y nombre',()=>{
 assert.match(resolverEscudoEquipo('Santa Ana Algemesí C.D.','906199809'),/0074812067/);
 assert.match(resolverEscudoEquipo("C.F.S. Navarti 'A'",'25978'),/0074501403/);
 assert.match(resolverEscudoEquipo("C.F.S. Futsacar 'A'",'23785'),/0074496432/);
});
test('el Altamira conserva el escudo local y no se confunden equipos de nombre parecido',()=>{
 for(const codigo of ['904778052','28929097','905540140','26848'])assert.equal(resolverEscudoEquipo('C.D. Rafael Altamira Picanya',codigo),'/escudo.png');
 assert.notEqual(resolverEscudoEquipo("C.D.P. Col. Santa Ana 'B'"),resolverEscudoEquipo('Santa Ana Algemesí C.D.'));
 assert.equal(resolverEscudoEquipo('Descansa','902602599'),undefined);
 assert.equal(resolverEscudoEquipo('Equipo desconocido'),undefined);
});
