import test from 'node:test';
import assert from 'node:assert/strict';
import { prepararEscrituraAviso, guardarAvisoSeguro } from '../server/escrituras-avisos-club.js';
const user={uid:'gestion',management:{profileId:'directiva',nombre:'Directiva'}};
const id='av_12345678-1234-1234-1234-123456789abc';
const base={operacion:'crear',id,titulo:' Aviso ',mensaje:' Prueba ',urgente:false,categoria:'Juvenil ♂'};
function fakeDb(inicial) {
  let registro=inicial, escrituras=0;
  return {collection:()=>({doc:()=>id}),runTransaction:fn=>fn({get:async()=>({exists:!!registro,data:()=>registro}),create:(_,v)=>{escrituras++;registro=v;},update:(_,v)=>{escrituras++;registro={...registro,...v};}}),get registro(){return registro;},get escrituras(){return escrituras;}};
}
test('solo gestión verificada y parámetros válidos',()=>{
  assert.equal(prepararEscrituraAviso({uid:'jugador'},base).error,'permiso');
  assert.equal(prepararEscrituraAviso({...user,error:'revocado'},base).error,'permiso');
  for(const cambio of [{id:'../x'},{categoria:'inventada'},{titulo:''},{urgente:'true'},{mensaje:'a'.repeat(12001)}])assert.equal(prepararEscrituraAviso(user,{...base,...cambio}).error,'datos');
});
test('creación idempotente y sin aceptar actor ni datos adicionales del navegador',async()=>{
  const db=fakeDb();
  const op=prepararEscrituraAviso(user,{...base,autor:'Falso',correo:'privado',rolAutor:'Falso'});
  assert.equal((await guardarAvisoSeguro(db,op,()=>1)).estado,'creado');
  assert.equal(db.registro.autor,'Directiva');assert.equal(db.registro.correo,undefined);assert.equal(db.registro.titulo,'Aviso');
  assert.equal((await guardarAvisoSeguro(db,op,()=>2)).estado,'duplicado');
  assert.equal(db.escrituras,1);
  assert.equal((await guardarAvisoSeguro(db,prepararEscrituraAviso(user,{...base,mensaje:'otro'}),()=>2)).estado,'conflicto');
  assert.equal(db.escrituras,1);
});
test('edición conserva categoría, autor y fecha; evita sobrescrituras concurrentes',async()=>{
  const db=fakeDb({rolAutor:'Directiva',autor:'Original',categoria:'Juvenil ♂',createdAt:7,revision:0,tipo:'aviso-manual'});
  const op=prepararEscrituraAviso(user,{operacion:'editar',id,titulo:'Nuevo',mensaje:'Cambio',urgente:true,categoria:'otra',revision:0});
  assert.equal((await guardarAvisoSeguro(db,op,()=>9)).estado,'editado');
  assert.equal(db.registro.categoria,'Juvenil ♂');assert.equal(db.registro.autor,'Original');assert.equal(db.registro.createdAt,7);assert.equal(db.registro.revision,1);
  assert.equal((await guardarAvisoSeguro(db,op,()=>10)).estado,'conflicto');assert.equal(db.escrituras,1);
});
test('no convierte edición inexistente ni automática en una escritura',async()=>{
  const op=prepararEscrituraAviso(user,{operacion:'editar',id,titulo:'Nuevo',mensaje:'Cambio',urgente:false,revision:0});
  for(const [doc,estado] of [[undefined,'no-existe'],[{tipo:'recordatorio',rolAutor:'Directiva'},'protegido']]){
    const db=fakeDb(doc);assert.equal((await guardarAvisoSeguro(db,op,()=>1)).estado,estado);assert.equal(db.escrituras,0);
  }
});
