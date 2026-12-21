import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const bloque=app.slice(app.indexOf('/* Contraste de controles claros: texto oscuro'),app.indexOf('html body #root main.altamira-tema-corporativo .card :is(input,textarea):not',app.indexOf('/* Contraste de controles claros: texto oscuro')));
test('los selectores nativos oscuros no heredan texto oscuro de los campos claros',()=>{
 assert.ok(bloque.length>100);
 const claro=bloque.split('/* Contraste corporativo de controles nativos')[0];
 assert.doesNotMatch(claro,/textarea,select/);
 assert.match(bloque,/\.card select:not[^{]+\{\s*background-color:#102b49 !important; color:#ffffff !important; -webkit-text-fill-color:#ffffff !important;/);
 assert.match(bloque,/option \{\s*background:#102b49 !important; color:#ffffff !important;/);
 assert.match(bloque,/color-scheme:dark/);
});
test('botones de respaldo y enlaces claros, también sin clase CSS, tienen contraste y altura táctil',()=>{
 assert.match(bloque,/button:not\(\[class\]\):not\(\[style\]\),button\.btn-secondary,a\.btn-rsvp/);
 assert.match(bloque,/background:#f1f5fb !important; color:#102544 !important; -webkit-text-fill-color:#102544 !important/);
 assert.match(bloque,/min-height:44px/);
 assert.match(bloque,/\.premios-diploma-print \*/);
 assert.match(bloque,/\.resultados-filtro-equipos \*/);
});
test('confirmaciones documentales alineadas sin expandir el checkbox',()=>{
 assert.match(bloque,/label:has\(> input\[type="checkbox"\]\)/);
 assert.match(bloque,/flex:0 0 20px; width:20px/);
});
test('las parejas de colores normales y deshabilitadas superan 4.5:1',()=>{
 const l=x=>{const [r,g,b]=x.slice(1).match(/../g).map(a=>parseInt(a,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
 for(const [a,b] of [['#ffffff','#102b49'],['#102544','#f1f5fb'],['#46566b','#dbe3ec'],['#c4cfda','#263d54']]) {
   assert.ok(bloque.includes(a)&&bloque.includes(b)); assert.ok((Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05)>=4.5);
 }
});
