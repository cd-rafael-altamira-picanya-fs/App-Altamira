import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepararMimeComunica,prepararLoteComunica} from '../server/comunica-mime.js';
import {transportarComunica} from '../server/comunica-transporte.js';
const base={correo:'a@example.org',asunto:'Información del club',texto:'Hola, familia'};
const lote={correos:['a@example.org','b@example.org'],asunto:base.asunto,texto:base.texto,accessToken:'simulado',autorizado:true};
const ok=async()=>({ok:true,json:async()=>({id:'simulado'})});
test('01 MIME individual',()=>{const raw=Buffer.from(prepararMimeComunica(base),'base64url').toString('utf8');assert.ok(raw.split('\r\n').includes('To: a@example.org'));});
test('02 rechaza inyección destinatario',()=>assert.throws(()=>prepararMimeComunica({...base,correo:'a@example.org\r\nBcc: b@example.org'})));
test('03 rechaza inyección asunto',()=>assert.throws(()=>prepararMimeComunica({...base,asunto:'Hola\r\nBcc: b@example.org'})));
test('04 rechaza asunto vacío',()=>assert.throws(()=>prepararMimeComunica({...base,asunto:' '})));
test('05 rechaza texto vacío',()=>assert.throws(()=>prepararMimeComunica({...base,texto:''})));
test('06 rechaza texto excesivo',()=>assert.throws(()=>prepararMimeComunica({...base,texto:'x'.repeat(50001)})));
test('07 deduplica correos',()=>assert.equal(prepararLoteComunica({...lote,correos:['a@example.org',' A@EXAMPLE.ORG ']}).length,1));
test('08 rechaza lote excesivo',()=>assert.throws(()=>prepararLoteComunica({...lote,correos:Array(101).fill('a@example.org')})));
test('09 rechaza lote vacío',()=>assert.throws(()=>prepararLoteComunica({...lote,correos:[]})));
test('10 exige autorización',async()=>{let llamadas=0;await assert.rejects(transportarComunica({...lote,autorizado:false,fetchImpl:async()=>{llamadas++;return ok()}}));assert.equal(llamadas,0)});
test('11 exige token',async()=>await assert.rejects(transportarComunica({...lote,accessToken:'',fetchImpl:ok})));
test('12 envío simulado completo',async()=>assert.deepEqual(await transportarComunica({...lote,fetchImpl:ok}),{previstos:2,enviados:2,rechazados:0,inciertos:0,noIntentados:0}));
test('13 rechazo detiene lote',async()=>assert.deepEqual(await transportarComunica({...lote,fetchImpl:async()=>({ok:false,status:403})}),{previstos:2,enviados:0,rechazados:1,inciertos:0,noIntentados:1}));
test('14 fallo de red sin reintento',async()=>{let llamadas=0;const r=await transportarComunica({...lote,fetchImpl:async()=>{llamadas++;throw Error('red')}});assert.equal(llamadas,1);assert.equal(r.inciertos,1);assert.equal(r.noIntentados,1)});
test('15 resultado parcial',async()=>{let llamadas=0;const r=await transportarComunica({...lote,fetchImpl:async()=>++llamadas===1?ok():({ok:false,status:503})});assert.equal(r.enviados,1);assert.equal(r.inciertos,1);assert.equal(r.noIntentados,0)});

test('16 MIME alternativo',()=>{const raw=Buffer.from(prepararMimeComunica({...base,html:'<p>Altamira</p>'}),'base64url').toString();assert.ok(raw.includes('multipart/alternative'));assert.ok(raw.includes('Content-Type: text/plain;'));assert.ok(raw.includes('Content-Type: text/html;'));});
test('17 HTML conserva UTF8',()=>{const html='<p>Información 💙💛</p>';const raw=Buffer.from(prepararMimeComunica({...base,html}),'base64url').toString();assert.ok(raw.includes(Buffer.from(html).toString('base64')));});
test('18 HTML vacío rechazado',()=>assert.throws(()=>prepararMimeComunica({...base,html:' '})));
test('19 HTML excesivo rechazado',()=>assert.throws(()=>prepararMimeComunica({...base,html:'x'.repeat(100001)})));
test('20 transporte HTML individual',async()=>{let llamadas=0;const resultado=await transportarComunica({...lote,html:'<p>Altamira</p>',fetchImpl:async(url,op)=>{const raw=Buffer.from(JSON.parse(op.body).raw,'base64url').toString();assert.ok(raw.includes('multipart/alternative'));assert.ok(!raw.includes('Bcc:'));llamadas++;return ok();}});assert.equal(llamadas,2);assert.equal(resultado.enviados,2);});

// plantillas corporativas integrales
import {prepararComunicado,PLANTILLAS,IDENTIDAD} from '../src/altamira-comunica/plantillas.js';
for(const p of PLANTILLAS)test('Integral plantilla '+p.id,async()=>{const c=prepararComunicado({tipo:p.id,saludo:'Hola familia',mensaje:'Mensaje de prueba',temporada:'2026/27'});assert.equal(c.asunto,p.titulo);assert.ok(c.html.includes(IDENTIDAD.nombre));assert.ok(c.html.includes('2026/27'));assert.ok(c.texto.includes('Mensaje de prueba'));const r=await transportarComunica({...lote,asunto:c.asunto,texto:c.texto,html:c.html,fetchImpl:async(url,op)=>{const raw=Buffer.from(JSON.parse(op.body).raw,'base64url').toString();assert.ok(raw.includes('multipart/alternative'));return ok();}});assert.equal(r.enviados,2);});
test('Integral escapa mensaje',()=>assert.ok(prepararComunicado({mensaje:'<script>alert(1)</script>'}).html.includes('&lt;script&gt;')));
test('Integral escapa saludo',()=>assert.ok(prepararComunicado({saludo:'<img src=x>'}).html.includes('&lt;img src=x&gt;')));
test('Integral escapa temporada',()=>assert.ok(prepararComunicado({temporada:'<b>2026</b>'}).html.includes('&lt;b&gt;')));
test('Integral enlace oficial',()=>assert.ok(prepararComunicado({enlace:'https://app-altamira-fuj8.vercel.app'}).html.includes('href="https://app-altamira-fuj8.vercel.app"')));
test('Integral enlace ajeno rechazado',()=>assert.ok(!prepararComunicado({enlace:'https://example.org'}).html.includes('example.org')));
test('Integral plantilla desconocida',()=>assert.throws(()=>prepararComunicado({tipo:'desconocida'})));
test('Integral identidad corporativa',()=>{const c=prepararComunicado();assert.ok(c.html.includes(IDENTIDAD.azul));assert.ok(c.html.includes(IDENTIDAD.dorado));assert.ok(c.texto.includes(IDENTIDAD.cierre));});

for(const p of PLANTILLAS)test('Integral paridad temporada '+p.id,()=>{const c=prepararComunicado({tipo:p.id,temporada:'2026/27'});assert.ok(c.texto.includes('2026/27'));assert.ok(c.html.includes('2026/27'));});

for(const asunto of ['Convocatoria','Información','Feliz cumpleaños 💙💛','Á'.repeat(150),'😀'.repeat(75),'A'.repeat(150),'Equipo Valenta','Reconocimiento · Altamira'])test('Integral asunto UTF8 '+asunto.slice(0,12),()=>{const raw=Buffer.from(prepararMimeComunica({...base,asunto}),'base64url').toString();const cabecera=raw.match(/Subject: ([^\r\n]*(?:\r\n [^\r\n]*)*)/)[1];const partes=[...cabecera.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)];assert.equal(partes.map(p=>Buffer.from(p[1],'base64').toString()).join(''),asunto);assert.ok(partes.every(p=>p[0].length<=75));});
for(const asunto of ['', ' ', 'x\nBcc: a@example.org','x\rTo: a@example.org','x\u0000','x\u007f','a'.repeat(151)])test('Integral asunto inválido '+JSON.stringify(asunto),()=>assert.throws(()=>prepararMimeComunica({...base,asunto})));
for(const texto of ['Hola','Información 💙💛','Línea uno\nLínea dos','a'.repeat(50000),'é'.repeat(25000)])test('Integral texto MIME '+texto.slice(0,12),()=>{const raw=Buffer.from(prepararMimeComunica({...base,texto}),'base64url').toString();const cuerpo=raw.split('\r\n\r\n')[1];assert.equal(Buffer.from(cuerpo,'base64').toString(),texto);assert.ok(cuerpo.split('\r\n').every(l=>l.length<=76));});
for(const texto of ['', ' ', 'a'.repeat(50001),'é'.repeat(25001),null])test('Integral texto inválido '+String(texto).slice(0,12),()=>assert.throws(()=>prepararMimeComunica({...base,texto})));

for(const correo of ['a@example.org','nombre.apellido@example.org','nombre+club@example.org','A@EXAMPLE.ORG','a@sub.example.org','a-b@example.org','a_b@example.org','a123@example.org','a@example.es','a@example.museum'])test('Integral correo válido '+correo,()=>{const raw=Buffer.from(prepararMimeComunica({...base,correo}),'base64url').toString();assert.ok(raw.split('\r\n').includes('To: '+correo));});
for(const correo of ['','sin-arroba','a@','@example.org','a@example','a b@example.org','a@example.org\nBcc: b@example.org','a@example.org\r','a@@example.org','a@example.1','a@example.c','a@ejemplo.ñ','a'.repeat(250)+'@example.org',null,123])test('Integral correo inválido '+String(correo).slice(0,40),()=>assert.throws(()=>prepararMimeComunica({...base,correo})));
