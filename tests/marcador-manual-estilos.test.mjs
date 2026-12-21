import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/marcador-manual.css',import.meta.url),'utf8');
const parte=app.slice(app.indexOf('function MarcadorManualAltamira('),app.indexOf('function EquiposFavoritosAltamira('));
const lum=hex=>{const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*r+0.7152*g+0.0722*b;};
test('todos los botones del marcador manual tienen estilo propio, sin botones blancos por defecto',()=>{
 assert.match(app,/import '\.\/marcador-manual\.css'/);
 assert.match(parte,/className="card form-box marcador-manual"/);
 const botones=[...parte.matchAll(/<button\b[^>]*?className="([^"]+)"/g)];
 assert.equal(botones.length,10);
 for(const [,clase] of botones)assert.match(clase,/^marcador-control /);
 assert.doesNotMatch(parte,/className="btn-secondary"/);
 assert.match(css,/min-height: 44px/);
});
test('colores de controles y estado deshabilitado superan contraste 4.5:1',()=>{
 const colores=[['#ffffff','#173b58'],['#ffffff','#176044'],['#17263a','#f4d36a'],['#ffffff','#842e38'],['#c4cfda','#263d54'],['#ffffff','#482d3c']];
 for (const [a,b] of colores){assert.ok(css.toLowerCase().includes(a==='#ffffff'?'#fff':a));assert.ok(css.includes(b));assert.ok((Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)>=4.5);}
});
test('la cuadrícula adaptable conserva ambos equipos y cronología sin desbordamientos',()=>{
 assert.match(css,/grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
 assert.match(css,/grid-template-columns: max-content minmax\(0, 1fr\) max-content/);
 assert.match(css,/overflow-wrap: anywhere/);
 assert.match(parte,/registrar\('gol',i\)/);
 assert.match(parte,/corregirGol\(i\)/);
 assert.match(parte,/detener\('finalizado'\)/);
});
