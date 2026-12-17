import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEGENDARIOS,SORPRESAS} from '../server/distinciones-altamira.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
function bloque(s,inicio,fin){
 const a=s.indexOf(inicio);assert.ok(a>=0,'Catálogo no localizado: '+inicio);
 const b=s.indexOf(fin,a);assert.ok(b>a,'Fin de catálogo no localizado: '+inicio);
 return s.slice(a,b);
}
function catalogo(path,nombre){
 const s=bloque(read(path),'const '+nombre+' = [','];');
 return [...s.matchAll(/\{[^{}]*\}/g)].map(m=>{
  const o={};
  for(const k of ['id','nombre','icono','familia']){
   const v=m[0].match(new RegExp("[\"']?"+k+"[\"']?\\s*:\\s*(['\"])(.*?)\\1"));
   assert.ok(v,'Falta '+k+' en '+m[0]);o[k]=v[2];
  }
  return o;
 });
}
test('catálogos de premios: identificadores únicos y metadatos coincidentes',()=>{
 const a=catalogo('src/App.jsx','CATALOGO_MEDALLAS'),b=catalogo('src/PremiosPanelComplementario.jsx','CATALOGO_PREMIOS');
 assert.ok(a.length>=74);
 for(const c of [a,b])assert.equal(new Set(c.map(x=>x.id)).size,c.length);
 const ordenar=c=>c.slice().sort((x,y)=>x.id.localeCompare(y.id));
 assert.deepEqual(ordenar(a),ordenar(b));
});
test('todos los premios de la interfaz están admitidos en el servidor y viceversa',()=>{
 const s=bloque(read('api/historial-jugadores.js'),'const catalogoValido = new Set([','])');
 const ids=[...s.matchAll(/'([a-z0-9-]+)'/g)].map(m=>m[1]).concat(Object.keys(LEGENDARIOS),Object.keys(SORPRESAS));
 assert.equal(new Set(ids).size,ids.length);
 const a=catalogo('src/App.jsx','CATALOGO_MEDALLAS').map(x=>x.id);
 assert.deepEqual(a.sort(),ids.sort());
});
