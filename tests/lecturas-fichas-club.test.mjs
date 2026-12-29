import test from 'node:test';
import assert from 'node:assert/strict';
import { leerFichasClub, proyectarFichaClub } from '../server/lecturas-fichas-club.js';
function fakeDb(data){
 const lecturas=[];
 const doc=(col,id)=>({id,data:()=>data[col+'/'+id]});
 return {lecturas,collection:col=>({doc:id=>({col,id,get:async()=>{lecturas.push(col+'/'+id);return doc(col,id);}}),limit:n=>({get:async()=>{lecturas.push(col+'/*');const docs=Object.keys(data).filter(k=>k.startsWith(col+'/')).slice(0,n).map(k=>doc(col,k.slice(col.length+1)));return {size:docs.length,docs};}})}),runTransaction:fn=>fn({get:async ref=>doc(ref.col,ref.id)})};
}
const datosPrivados={telefono:'123456789',correo:'privado@example.invalid',edad:12,pinUsuario:'secreto',password:'secreto',fechaNacimiento:'2014-01-01',foto:'privada',tutorDni:'privado'};
const data={
 'perfiles/p1':{...datosPrivados,authUid:'uid1',rol:'Jugador',nombre:'Ficha 1'},
 'perfiles/p2':{...datosPrivados,authUid:'uid1',rol:'Jugador',nombre:'Ficha 2'},
 'perfiles/p3':{...datosPrivados,authUid:'uid2',rol:'Jugador',nombre:'Otra ficha'},
 'vinculos_convocatorias_perfiles/p1':{estado:'activo',jugadorId:'j1'},
 'vinculos_convocatorias_privados/j1':{estado:'activo',perfilId:'p1',authUid:'uid1'},
 'plantilla/j1':{...datosPrivados,nombre:'Jugador 1',categoria:'Juvenil ♂',dorsal:4,goles:5},
 'plantilla/j2':{...datosPrivados,nombre:'Jugador 2',categoria:'Juvenil ♂'},
 'plantilla/j3':{...datosPrivados,nombre:'Otra categoría',categoria:'Promoción Valenta ♀'},
 'plantilla/j4':{...datosPrivados,nombre:'Gestor',categoria:'Juvenil ♂',rol:'Entrenador'}
};
test('el jugador vinculado recibe solo datos deportivos de su categoría y su ficha',async()=>{
 const r=await leerFichasClub(fakeDb(data),{uid:'uid1'},'p1');
 assert.equal(r.alcance,'equipo');assert.deepEqual(r.plantilla.map(j=>j.id),['j1','j2']);
 assert.deepEqual(r.perfiles.map(j=>j.id),['p1']);assert.equal(r.perfiles[0].telefono,'123456789');
 assert.equal(r.plantilla[0].goles,5);assert.equal(r.plantilla[0].dorsal,'4');
 for(const p of r.plantilla)for(const k of Object.keys(datosPrivados))assert.equal(p[k],undefined);
 for(const k of ['pinUsuario','password','fechaNacimiento','foto','tutorDni'])assert.equal(r.perfiles[0][k],undefined);
});
test('segunda ficha de la misma cuenta pendiente de vínculo conserva acceso solo al perfil propio',async()=>{
 const db=fakeDb(data);
 const r=await leerFichasClub(db,{uid:'uid1'},'p2');
 assert.equal(r.alcance,'propio');assert.deepEqual(r.plantilla,[]);assert.deepEqual(r.perfiles.map(j=>j.id),['p2']);
 assert.equal(db.lecturas.some(k=>k.endsWith('/*')),false);
});
test('cuenta ajena, gestor desconocido o solicitud no autenticada no consultan listados',async()=>{
 for(const [u,p] of [[{uid:'uid1'},'p3'],[{uid:'uid1',management:{profileId:'desconocido'}},'p1'],[{},'p1'],[{uid:'uid1',error:'revocado'},'p1']]){
  const db=fakeDb(data);assert.equal((await leerFichasClub(db,u,p)).estado,'denegado');
  assert.equal(db.lecturas.some(k=>k.endsWith('/*')),false);
 }
});
test('gestión acreditada recibe contactos pero no credenciales ni fechas privadas',async()=>{
 const r=await leerFichasClub(fakeDb(data),{uid:'gestion',management:{profileId:'directiva'}},'');
 assert.equal(r.alcance,'gestion');assert.equal(r.perfiles.length,3);assert.equal(r.plantilla.length,4);
 assert.equal(r.perfiles[0].correo,'privado@example.invalid');
 for(const p of [...r.perfiles,...r.plantilla])for(const k of ['pinUsuario','password','fechaNacimiento','foto','tutorDni'])assert.equal(p[k],undefined);
});
test('si se supera el límite no se entrega un listado incompleto',async()=>{
 const grande=Object.fromEntries(Array.from({length:101},(_,i)=>['perfiles/p'+i,{nombre:'Ficha '+i}]));
 assert.equal((await leerFichasClub(fakeDb(grande),{uid:'gestion',management:{profileId:'dani'}},'')).estado,'limite');
});

test('un vínculo revocado conserva solo el perfil propio sin consultar plantilla',async()=>{
 const db=fakeDb({...data,'vinculos_convocatorias_privados/j1':{estado:'revocado',perfilId:'p1',authUid:'uid1'}});
 const r=await leerFichasClub(db,{uid:'uid1'},'p1');
 assert.equal(r.alcance,'propio');assert.deepEqual(r.plantilla,[]);assert.equal(db.lecturas.some(k=>k.endsWith('/*')),false);
});

test('una cuenta con dos fichas vinculadas ve un equipo distinto según su selección',async()=>{
 const dos={...data,'vinculos_convocatorias_perfiles/p2':{estado:'activo',jugadorId:'j3'},
 'vinculos_convocatorias_privados/j3':{estado:'activo',perfilId:'p2',authUid:'uid1'}};
 const a=await leerFichasClub(fakeDb(dos),{uid:'uid1'},'p1');
 const b=await leerFichasClub(fakeDb(dos),{uid:'uid1'},'p2');
 assert.deepEqual(a.plantilla.map(j=>j.id),['j1','j2']);
 assert.deepEqual(b.plantilla.map(j=>j.id),['j3']);
 assert.deepEqual(b.perfiles.map(j=>j.id),['p2']);
});
