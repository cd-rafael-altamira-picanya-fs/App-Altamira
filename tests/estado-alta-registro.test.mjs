import test from 'node:test';
import assert from 'node:assert/strict';
import {leerEstadoAlta,listarAltasPendientes} from '../server/estado-alta-registro.js';
import {guardarAltaDeportiva,prepararAltaDeportiva} from '../server/alta-deportiva-segura.js';
const id='alta_'+'a'.repeat(64),id2='alta_'+'b'.repeat(64),uid='familia';
const identity={uid,email:'familia@example.com',email_verified:true};
const perfil={nombre:'Ana Sol',correo:identity.email,authUid:uid,rol:'Jugador',categoria:'Juvenil ♂',dorsal:'9'};
const oficial={nombre:'Ana Sol',correo:identity.email,rol:'Jugador',categoria:'Juvenil ♂',dorsal:'9'};
const docs=(over={})=>({['perfiles/'+id]:perfil,['vinculos_convocatorias_perfiles/'+id]:{estado:'activo',jugadorId:'oficial'},'vinculos_convocatorias_privados/oficial':{estado:'activo',authUid:uid,perfilId:id},'plantilla/oficial':oficial,...over});
function mock(data){
 const cambios=[];
 const snap=(id,v)=>({id,exists:v!=null,data:()=>v});
 const get=async r=>r.query?(()=>{const rows=Object.entries(data).filter(([k,v])=>k.startsWith(r.c+'/')&&v!=null).map(([k,v])=>snap(k.split('/')[1],v));return {docs:rows,size:rows.length};})():snap(r.id,data[r.c+'/'+r.id]);
 const collection=c=>({doc:(id='auto')=>({c,id,get:()=>get({c,id})}),limit:()=>({c,query:true}),where:()=>({limit:()=>({get:()=>get({c,query:true})})})});
 const db={collection,runTransaction:async f=>f({get,update:(r,v)=>cambios.push(['update',r.c,r.id,v]),create:(r,v)=>cambios.push(['create',r.c,r.id,v])})};
 return {db,cambios};
}
test('una ficha confirmada devuelve solamente estado y datos deportivos propios',async()=>{
 const {db,cambios}=mock(docs());
 assert.deepEqual(await leerEstadoAlta(db,identity,id),{id,nombre:'Ana Sol',estado:'confirmada',categoria:'Juvenil ♂',dorsal:'9'});
 assert.equal(cambios.length,0);
});
test('cuenta ajena, otra ficha y correo no verificado quedan bloqueados',async()=>{
 const {db}=mock(docs({['perfiles/'+id2]:{...perfil,authUid:'otra'}}));
 for(const [i,p] of [[{...identity,uid:'otra'},id],[identity,id2],[{...identity,email:'otra@example.com'},id],[{...identity,email_verified:false},id]]) assert.deepEqual(await leerEstadoAlta(db,i,p),{error:'denegado'});
});
test('no basta con asignar categoria o dorsal ni con un vínculo unilateral, revocado o incoherente',async()=>{
 for(const data of [{['vinculos_convocatorias_perfiles/'+id]:null},{'vinculos_convocatorias_privados/oficial':{estado:'revocado',authUid:uid,perfilId:id}},{'vinculos_convocatorias_privados/oficial':{estado:'activo',authUid:uid,perfilId:id2}},{'plantilla/oficial':{...oficial,dorsal:'10'}},{'plantilla/oficial':{...oficial,correo:'otra@example.com'}}]){
 const {db}=mock(docs(data));const r=await leerEstadoAlta(db,identity,id);assert.equal(r.estado,'pendiente');assert.equal(r.dorsal,'');}
});
test('solo Directiva lista altas pendientes y no recibe teléfonos ni UID',async()=>{
 const {db}=mock({['perfiles/'+id]:{...perfil,categoria:'',dorsal:'',telefono:'666666666',fechaNacimiento:'2010-01-01'},['perfiles/'+id2]:{...perfil}});
 assert.deepEqual(await listarAltasPendientes(db,{uid:'g',management:{profileId:'dani'}}),{error:'denegado'});
 assert.deepEqual(await listarAltasPendientes(db,{uid:'g',management:{profileId:'directiva'}}),{perfiles:[{id,nombre:'Ana Sol',correo:identity.email,rol:'Jugador',pendiente:true}]});
});
const op=prepararAltaDeportiva({uid:'g',management:{profileId:'directiva'}},{action:'alta-deportiva-segura',perfilId:id,categoria:'Juvenil ♂',dorsal:'9',confirmacion:true});
const verificar=async()=>({uid,email:identity.email,emailVerified:true});
test('Directiva enlaza una ficha oficial exacta sin editar documento de plantilla',async()=>{
 const {db,cambios}=mock({['perfiles/'+id]:{...perfil,categoria:'',dorsal:''},'plantilla/oficial':oficial});
 assert.deepEqual(await guardarAltaDeportiva(db,op,verificar,()=>123,{real:true}),{estado:'vinculada',jugadorId:'oficial'});
 assert.equal(cambios.length,4);assert.equal(cambios.some(x=>x[1]==='plantilla'),false);
});
test('no enlaza una ficha de otro correo, identidad ambigua ni vínculo existente',async()=>{
 for(const [extra,estado] of [[{'plantilla/oficial':{...oficial,correo:'otra@example.com'}},'identidad_ambigua'],[{'plantilla/duplicada':oficial},'dorsal_ocupado'],[{'vinculos_convocatorias_privados/oficial':{estado:'activo',authUid:'otra',perfilId:id2}},'conflicto']]){
 const {db,cambios}=mock({['perfiles/'+id]:{...perfil,categoria:'',dorsal:''},'plantilla/oficial':oficial,...extra});
 assert.equal((await guardarAltaDeportiva(db,op,verificar,()=>123,{real:true})).estado,estado);assert.equal(cambios.length,0);}
});
test('entrenador no confirma un alta real incluso si tiene acceso al piloto aislado',async()=>{
 const {db,cambios}=mock({['perfiles/'+id]:{...perfil,categoria:'',dorsal:''}});
 assert.equal((await guardarAltaDeportiva(db,{...op,actorProfileId:'dani'},verificar,()=>123,{real:true})).estado,'denegado');
 assert.equal(cambios.length,0);
});
