import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararEdicionFicha,guardarEdicionFicha} from '../server/edicion-ficha-personal.js';
import {editarFichaPersonalSegura} from '../src/fichas-seguras.js';
const user={uid:'a'};
const body={action:'editar-ficha-personal-segura',perfilId:'p1',nombre:'Ana Sol',telefono:'611111111',nombreAnterior:'Ana',telefonoAnterior:'600000000'};
const ficha={authUid:'a',rol:'Jugador',nombre:'Ana',telefono:'600000000',categoria:'',dorsal:'',goles:5};
const op=prepararEdicionFicha(user,body);
function mock(p=ficha,inv=null,otros=[]){
 const cambios=[];
 const db={collection:c=>({doc:id=>({c,id}),where:()=>({limit:()=>({c,query:true})})}),runTransaction:async fn=>fn({get:async r=>r.query?{size:otros.length,docs:otros.map((d,i)=>({id:'otro'+i,data:()=>d}))}:{data:()=>r.c==='perfiles'?p:inv},update:(r,v)=>cambios.push([r,v])})};
 return {db,cambios};
}
test('rechaza gestión, datos adicionales y formato inválido',()=>{
 for(const b of [{...body,rol:'Directiva'},{...body,authUid:'otro'},{...body,dorsal:'1'},{...body,telefono:'abc'},{...body,perfilId:'../p'}])assert.equal(prepararEdicionFicha(user,b).error,'datos');
 assert.equal(prepararEdicionFicha({uid:'a',management:{}},body).error,'permiso');
 assert.equal(prepararEdicionFicha({error:'verificar'},body).error,'permiso');
});
test('solo modifica nombre y teléfono de ficha propia sin vínculo',async()=>{
 const {db,cambios}=mock();assert.equal((await guardarEdicionFicha(db,op,()=>1)).estado,'guardada');
 assert.deepEqual(cambios,[[{c:'perfiles',id:'p1'},{nombre:'Ana Sol',telefono:'611111111',actualizadoEn:1}]]);
});
test('rechaza ficha ajena o de gestión',async()=>{
 for(const p of [{...ficha,authUid:'b'},{...ficha,rol:'Directiva'},{...ficha,esReservaDirectiva:true},null]){
 const {db,cambios}=mock(p);assert.equal((await guardarEdicionFicha(db,op,()=>1)).estado,'denegado');assert.equal(cambios.length,0);
 }
});
test('rechaza renombrar fichas deportivas o duplicadas pero permite teléfono',async()=>{
 for(const [p,inv,otros,estado] of [[{...ficha,categoria:'Juvenil'},null,[],'nombre_protegido'],[ficha,{estado:'activo'},[],'nombre_protegido'],[ficha,null,[{nombre:'ÁNA SOL'}],'nombre_duplicado']]){
 const {db,cambios}=mock(p,inv,otros);assert.equal((await guardarEdicionFicha(db,op,()=>1)).estado,estado);assert.equal(cambios.length,0);
 }
 const {db,cambios}=mock({...ficha,categoria:'Juvenil'},{estado:'activo'});assert.equal((await guardarEdicionFicha(db,{...op,nombre:'Ana'},()=>1)).estado,'guardada');assert.equal(cambios.length,1);
});
test('edición concurrente y reintento no sobrescriben datos',async()=>{
 const a=mock({...ficha,telefono:'622222222'});assert.equal((await guardarEdicionFicha(a.db,op,()=>1)).estado,'conflicto');assert.equal(a.cambios.length,0);
 const b=mock({...ficha,nombre:op.nombre,telefono:op.telefono});assert.equal((await guardarEdicionFicha(b.db,op,()=>1)).estado,'sin_cambios');assert.equal(b.cambios.length,0);
});
test('cliente envía solo campos admitidos y exige confirmación de ficha',async()=>{
 const usuario={uid:'a',emailVerified:true,getIdToken:async()=> 't'};
 const datos={...body,rol:'Directiva'};
 const r=await editarFichaPersonalSegura({usuario,datos,fetchImpl:async(url,opt)=>{
 assert.equal(opt.headers.Authorization,'Bearer t');assert.equal(opt.cache,'no-store');assert.deepEqual(JSON.parse(opt.body),body);
 return {ok:true,json:async()=>({ok:true,id:'p1',estado:'guardada',nombre:body.nombre,telefono:body.telefono})};
 }});assert.equal(r.estado,'guardada');
 await assert.rejects(editarFichaPersonalSegura({usuario,datos,fetchImpl:async()=>({ok:true,json:async()=>({ok:true,id:'otro',estado:'guardada'})})}),/confirmado/);
 await assert.rejects(editarFichaPersonalSegura({usuario:{...usuario,emailVerified:false},datos}),/verificada/);
});
