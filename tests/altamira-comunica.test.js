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

test('Valores predeterminados completos',()=>{const c=prepararComunicado();assert.equal(c.asunto,'Comunicado oficial');assert.ok(c.texto.includes('familia Altamira'));});
test('Temporada visible y escapada',()=>{assert.ok(prepararComunicado({temporada:'2026/27 <b>'}).html.includes('2026/27 &lt;b&gt;'));});
test('Escudo oficial presente',()=>{assert.ok(prepararComunicado().html.includes('/escudo.png'));});
test('Identidad azul corporativa',()=>{assert.ok(prepararComunicado().html.includes('#10264B'));});
test('Identidad dorada corporativa',()=>{assert.ok(prepararComunicado().html.includes('#D4AF37'));});
test('Mensaje personalizado sustituye al predeterminado',()=>{const c=prepararComunicado({mensaje:'Entrenamiento confirmado'});assert.ok(c.texto.includes('Entrenamiento confirmado'));assert.ok(!c.texto.includes(PLANTILLAS[0].mensaje));});
test('Conserva saltos de línea',()=>{assert.ok(prepararComunicado({mensaje:'Uno\nDos'}).texto.includes('Uno\nDos'));});
test('Escapa comillas y ampersand',()=>{assert.ok(prepararComunicado({mensaje:'A & "B"'}).html.includes('A &amp; &quot;B&quot;'));});
test('No admite dominios similares al oficial',()=>{assert.ok(!prepararComunicado({enlace:'https://app-altamira-fuj8.vercel.app.example.org'}).html.includes('example.org'));});
test('Cierre institucional en todas las plantillas',()=>{for(const p of PLANTILLAS){const c=prepararComunicado({tipo:p.id});assert.ok(c.texto.includes('Un club. Una familia. Un sentimiento.'));}});
