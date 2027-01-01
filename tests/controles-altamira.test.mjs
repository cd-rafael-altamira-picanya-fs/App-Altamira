import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const leer = ruta => readFileSync(new URL('../src/'+ruta,import.meta.url),'utf8');
const app = leer('App.jsx');
test('Familias queda con los favoritos privados y conserva el control del buzón',()=>{
  assert.equal(app.split('<PortalFamilias ').length,2);
  assert.match(app,/sesionIniciada && perfil && auth.currentUser && [^\n]*<PortalFamilias .*gestion=\{isAdmin&&gestionPremiosVisible\}.*\s+<FavoritosAltamira /);
});
test('Valenta conserva la categoría y nunca genera una variante masculina',()=>{
  const inicio=app.indexOf('const textoActual',app.indexOf('function SelectorCategoriaYGenero'));
  const codigo=app.slice(inicio,app.indexOf('return (',inicio));
  const cambios=[];
  for(const valorActual of ['Promoción Valenta ♀','','Juvenil ♂']){
    runInNewContext(codigo+"; seleccionar(baseActual,'♀'); seleccionar(baseActual,'♂')",{
      valorActual,CATEGORIAS_BASE:['Juvenil'],onChangeValor:v=>cambios.push(v)
    });
  }
  assert.deepEqual(cambios,['Promoción Valenta ♀','Juvenil ♀','Juvenil ♂']);
});
test('Directiva ofrece las dos opciones de vencimiento como hijos de ClubSelect',()=>{
  const filtro=app.split('aria-label="Filtrar registros"')[1].split('</ClubSelect>')[0];
  assert.doesNotMatch(filtro,/<>/);
  for(const v of ['caducados','proximos']) assert.ok(filtro.includes('value="'+v+'"'));
});
test('El avatar restablece mi perfil y las acciones de borrado respetan el modo protegido',()=>{
  assert.match(app,/Abrir mi perfil:[\s\S]{0,450}setPerfilSubtab\('mi-perfil'\);\s+setTab\('perfil'\)/);
  const acciones=[...app.matchAll(/handleDelete\('(?:plantilla|perfiles)'/g)];
  assert.equal(acciones.length,3);
  for(const {index} of acciones) assert.match(app.slice(index-200,index),/isAdmin\s*&&\s*FIRESTORE_LEGADO_PERMITIDO/);
});
test('Selectores vacíos inactivos y relación familiar con el selector común',()=>{
  assert.match(leer('components/ClubSelect.jsx'),/disabled=\{!puedeAbrir\} aria-haspopup="listbox"/);
  assert.match(app,/function RelacionFamiliarAltamira[\s\S]{0,400}<ClubSelect/);
});
test('Resultados y pendientes admiten teclado y respetan los controles interiores',()=>{
  const tarjetas=app.split('className="card partido-card"').slice(1).filter(t=>t.trimStart().startsWith('role="group"'));
  assert.equal(tarjetas.length,2);
  for(const tarjeta of tarjetas){
    const eventos=[];
    const tecla=runInNewContext(tarjeta.split('onKeyDown={')[1].split('}\n                      onClick=')[0],{pt:1,setPartidoSeleccionadoDetalle:v=>eventos.push(v)});
    for(const key of ['Enter',' ','Escape']) for(const target of [0,1]) tecla({key,target,currentTarget:0,preventDefault(){}});
    assert.deepEqual(eventos,[1,1]);
  }
});
test('Los controles nativos de fecha y lista quedan dentro de sus componentes corporativos',()=>{
  for(const f of readdirSync(new URL('../src/',import.meta.url),{recursive:true})){
    if(!f.endsWith('.jsx')||['components/ClubDate.jsx','components/ClubSelect.jsx'].includes(f))continue;
    assert.doesNotMatch(leer(f),/<select\b|<input\b[^<]*\btype=["']date["']/,f);
  }
});
