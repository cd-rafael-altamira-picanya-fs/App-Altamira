import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const portal=readFileSync(new URL('../src/components/PortalFamilias.jsx',import.meta.url),'utf8');
const codigo=portal.slice(portal.indexOf(' const categorias='),portal.indexOf(' async function api('));
const categoriasDirectiva=['Benjamín ♂','Juvenil ♂','Alevín ♂','Promoción Valenta ♀','Copa Valenta ♀'];
const partidos=categoriasDirectiva.map((categoria,i)=>({categoria,id:i+1,visibleFamilias:true,disputado:false}));
function consultar(opciones={}){
 return runInNewContext(codigo+';({agenda,visibles})',{categoria:'Directiva',gestion:true,categoriasDirectiva,normalizar:s=>s.replace(/[♂♀]/g,'').trim(),partidos,avisos:[],filtro:'Todos',...opciones});
}
test('Directiva cuenta los pendientes visibles sin exigir estado duplicado',()=>{
 const extras=[{cancelada:true},{disputado:true},{visibleFamilias:false},{categoria:'Otra'}].map((p,i)=>({...partidos[0],id:10+i,...p}));
 assert.equal(consultar({partidos:[...partidos,...extras]}).agenda.length,5);
 assert.match(portal,/agenda\.length/);
});
test('Una familia solo recibe su categoría y un gestor sin acceso global también',()=>{
 for(const gestion of [true,false]){
 const {agenda}=consultar({gestion,categoria:'Juvenil',categoriasDirectiva:gestion?[]:categoriasDirectiva});
 assert.equal(agenda.length,1);
 assert.equal(agenda[0].id,2);
 }
});
test('Los filtros conservan publicación, destinatarios y categoría',()=>{
 const avisos=[{general:true},{categoria:'Juvenil'},{categoria:'Alevín'},{publicado:false},{destinoFamilias:false}].map((a,i)=>({id:i+1,categoria:'Juvenil',publicado:true,destinoFamilias:true,...a}));
 const perfil={gestion:false,categoria:'Juvenil',avisos};
 assert.equal(consultar(perfil).visibles.length,2);
 assert.equal(consultar({...perfil,filtro:'Club'}).visibles[0].id,1);
 assert.equal(consultar({...perfil,filtro:'Mi categoría'}).visibles[0].id,2);
});
