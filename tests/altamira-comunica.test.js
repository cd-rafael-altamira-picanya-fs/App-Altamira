import assert from 'node:assert/strict';
import {test} from 'node:test';
import {PLANTILLAS, prepararComunicado} from '../src/altamira-comunica/plantillas.js';
test('Ocho plantillas distintas y firmas corporativas',()=>{
 assert.equal(PLANTILLAS.length,8);
 assert.equal(new Set(PLANTILLAS.map(p=>p.id)).size,8);
 for(const p of PLANTILLAS){const c=prepararComunicado({tipo:p.id});assert.equal(c.asunto,p.titulo);assert.ok(c.remitente.includes(p.cargo));assert.ok(c.html.includes('Rafael Altamira'));assert.ok(c.texto.includes(p.mensaje));}
});
test('Escapa contenido introducido y rechaza enlaces externos',()=>{
 const c=prepararComunicado({mensaje:'<script>alert(1)</script>',saludo:'<img src=x>',enlace:'javascript:alert(1)'});
 assert.ok(!c.html.includes('<script>'));assert.ok(!c.html.includes('<img src=x>'));assert.ok(!c.html.includes('javascript:'));assert.ok(c.html.includes('&lt;script&gt;'));
});
test('Rechaza plantillas inexistentes y admite enlace oficial',()=>{
 assert.throws(()=>prepararComunicado({tipo:'desconocido'}));
 assert.ok(prepararComunicado({enlace:'https://app-altamira-fuj8.vercel.app'}).html.includes('https://app-altamira-fuj8.vercel.app'));
});
