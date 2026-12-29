import test from 'node:test';
import assert from 'node:assert/strict';
import { alcanceLecturaAvisos, proyectarAvisosClub } from '../server/lecturas-avisos-club.js';

function fakeDb(data){
  return {collection:c=>({doc:id=>c+'/'+id}),runTransaction:fn=>fn({get:async ref=>({data:()=>data[ref]})})};
}
const data={
 'perfiles/p1':{authUid:'uid1',rol:'Jugador'},
 'perfiles/p2':{authUid:'uid1',rol:'Jugador'},
 'perfiles/p3':{authUid:'uid2',rol:'Jugador'},
 'vinculos_convocatorias_perfiles/p1':{estado:'activo',jugadorId:'j1'},
 'vinculos_convocatorias_perfiles/p2':{estado:'activo',jugadorId:'j2'},
 'vinculos_convocatorias_privados/j1':{estado:'activo',perfilId:'p1',authUid:'uid1'},
 'vinculos_convocatorias_privados/j2':{estado:'activo',perfilId:'p2',authUid:'uid1'},
 'plantilla/j1':{categoria:'Juvenil ♂'},
 'plantilla/j2':{categoria:'Promoción Valenta ♀'}
};
test('una misma cuenta puede seleccionar dos fichas vinculadas', async()=>{
  assert.deepEqual(await alcanceLecturaAvisos(fakeDb(data),{uid:'uid1'},'p1'),{gestion:false,categoria:'juvenil|m'});
  assert.deepEqual(await alcanceLecturaAvisos(fakeDb(data),{uid:'uid1'},'p2'),{gestion:false,categoria:'promocion valenta|f'});
});
test('rechaza ficha ajena, identidad no acreditada y gestión desconocida',async()=>{
  for(const [u,id] of [[{uid:'uid1'},'p3'],[{uid:'uid1',error:'sin autorización'},'p1'],[{uid:'uid1',management:{profileId:'desconocido'}},'p1'],[{uid:'uid1'},'../p1']]){
    assert.equal(await alcanceLecturaAvisos(fakeDb(data),u,id),null);
  }
});
test('rechaza vínculo revocado o incoherente',async()=>{
  for(const cambio of [{estado:'revocado',authUid:'uid1',perfilId:'p1'},{estado:'activo',authUid:'otro',perfilId:'p1'}]){
    assert.equal(await alcanceLecturaAvisos(fakeDb({...data,'vinculos_convocatorias_privados/j1':cambio}),{uid:'uid1'},'p1'),null);
  }
});
test('gestión acreditada puede consultar noticias sin datos internos adicionales',async()=>{
  assert.deepEqual(await alcanceLecturaAvisos(fakeDb({}),{uid:'g',management:{profileId:'directiva'}},''),{gestion:true});
  const avisos=proyectarAvisosClub([{id:'a',titulo:'Título',mensaje:'Aviso',correo:'privado',pinUsuario:'secreto',recordatorioId:'interno',createdAt:{seconds:4}}],{gestion:true});
  assert.deepEqual(avisos,[{id:'a',titulo:'Título',mensaje:'Aviso',autor:'',rolAutor:'',categoria:'',urgente:false,revision:0,createdAt:{seconds:4}}]);
});
test('jugador solo recibe noticias generales y de su categoría, no recordatorios internos',()=>{
  const avisos=[{id:'g'},{id:'j',categoria:'Juvenil ♂'},{id:'v',categoria:'Promoción Valenta ♀'},{id:'r',tipo:'recordatorio'},{id:'x',categoria:123}];
  assert.deepEqual(proyectarAvisosClub(avisos,{gestion:false,categoria:'juvenil|m'}).map(a=>a.id),['g','j']);
  assert.deepEqual(proyectarAvisosClub(avisos,null),[]);
});
