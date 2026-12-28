import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararFelicitacion,MENSAJE_RAPIDO} from '../server/felicitaciones-altamira.js';
const ahora=new Date('2026-12-28T12:00:00Z');
test('felicitación rápida visible',()=>{const r=prepararFelicitacion({emisor:'a',destinatario:'b'},ahora);assert.equal(r.estado,'visible');assert.equal(r.mensaje,MENSAJE_RAPIDO);assert.equal(r.dia,'2026-12-28');});
test('mensaje personal requiere moderación',()=>assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b',mensaje:'Felicidades'},ahora).estado,'pendiente_moderacion'));
test('rechaza autofelicitación, rutas, exceso y reacción desconocida',()=>{for(const p of [{destinatario:'a'},{destinatario:'a/b'},{mensaje:'x'.repeat(281)},{reaccion:'x'}])assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b',...p},ahora),null);});

test('rechaza identificadores ambiguos',()=>{for(const id of ['.','..',' jugador','jugador '])assert.equal(prepararFelicitacion({emisor:'a',destinatario:id}),null);});

test('rechaza mensajes vacíos y caracteres de control',()=>{for(const mensaje of ['   ','hola\ntexto','\u0000'])assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b',mensaje},ahora),null);});

test('solicitud nula o ausente no provoca excepción',()=>{for(const entrada of [null,undefined,42,'texto'])assert.equal(prepararFelicitacion(entrada,ahora),null);});

test('reacciones permitidas conservan su valor',()=>{for(const reaccion of ['🎉','💙','👏','🎂'])assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b',reaccion},ahora).reaccion,reaccion);});
test('mensaje personal de longitud máxima',()=>assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b',mensaje:'x'.repeat(280)},ahora).estado,'pendiente_moderacion'));
test('emisor inválido no puede felicitar',()=>assert.equal(prepararFelicitacion({emisor:'a/b',destinatario:'b'},ahora),null));

test('rechaza carácter DEL en emisor',()=>assert.equal(prepararFelicitacion({emisor:'a\u007f',destinatario:'b'},ahora),null));
test('rechaza carácter DEL en destinatario',()=>assert.equal(prepararFelicitacion({emisor:'a',destinatario:'b\u007f'},ahora),null));

import {contieneInsultosFelicitacion} from '../src/utils/moderacionFelicitaciones.js';
import {test as pruebaFiltro} from 'node:test';
import assertFiltro from 'node:assert/strict';
pruebaFiltro('bloquea insultos, variantes y separaciones',()=>{for(const t of ['IDIOTA','imbécil','g1l1p0ll4s','i.d.i.o.t.a','hijo de puta'])assertFiltro.equal(contieneInsultosFelicitacion(t),true);});
pruebaFiltro('permite felicitaciones normales',()=>{for(const t of ['Feliz cumpleaños','Que pases un gran día','Eres un campeón','Disfruta de tu día'])assertFiltro.equal(contieneInsultosFelicitacion(t),false);});

// Regresión: la moderación no debe publicar mensajes ofensivos almacenados previamente.
import {moderarFelicitacion as moderarRevision} from '../server/moderacion-cumpleanos.js';
test('moderación impide aprobar mensajes ofensivos antiguos',async()=>{let cambios=0;const db={collection:()=>({doc:()=>({})}),runTransaction:fn=>fn({get:async()=>({exists:true,data:()=>({estado:'pendiente_moderacion',mensaje:'eres un gilipollas'})}),update:()=>{cambios++;}})};assert.equal((await moderarRevision(db,{id:'a'.repeat(64),decision:'visible',moderador:'directiva'})).ok,false);assert.equal(cambios,0);});
