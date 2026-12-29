import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararAltaDeportiva,guardarAltaDeportiva} from '../server/alta-deportiva-segura.js';
const id='alta_'+'a'.repeat(64),jid='reg_'+id;
const user={uid:'gestion',management:{profileId:'directiva'}};
const body={action:'alta-deportiva-segura',perfilId:id,categoria:'Juvenil ♂',dorsal:'09',confirmacion:true};
const op=prepararAltaDeportiva(user,body);
const p={authUid:'u',correo:'test@example.com',nombre:'Ana Sol',rol:'Jugador',categoria:'',dorsal:''};
const verificada=async()=>({uid:'u',email:'test@example.com',emailVerified:true});
function mock({perfil=p,roster=null,inv=null,v=null,plantillas=[],perfiles=[]}={}){
 const cambios=[];
 const docs={perfiles:perfil,plantilla:roster,vinculos_convocatorias_perfiles:inv,vinculos_convocatorias_privados:v};
 const snap=d=>({exists:!!d,data:()=>d});
 const db={collection:c=>({doc:id=>({c,id,get:async()=>snap(docs[c])}),limit:()=>({c,query:true})}),runTransaction:async fn=>fn({get:async r=>{
 if(r.query){const rows=r.c==='plantilla'?plantillas:perfiles;return {size:rows.length,docs:rows.map((d,i)=>({id:'otro'+i,data:()=>d}))};}
 return snap(docs[r.c]);},create:(r,val)=>cambios.push(['create',r.c,val]),update:(r,val)=>cambios.push(['update',r.c,val])})};
 return {db,cambios};
}
test('solo gestión autorizada y formulario explícito de alta',()=>{
 assert.equal(op.dorsal,'9');
 for(const b of [{...body,dorsal:'0'},{...body,dorsal:'100'},{...body,categoria:'Extra'},{...body,confirmacion:false},{...body,rol:'Directiva'},{...body,perfilId:'otro'}])assert.equal(prepararAltaDeportiva(user,b).error,'datos');
 for(const u of [{uid:'u'},{uid:'u',management:{profileId:'otro'}},{error:'revocada'}])assert.equal(prepararAltaDeportiva(u,body).error,'permiso');
});
test('alta crea únicamente ficha deportiva, vínculos y auditoría con UID comprobado',async()=>{
 const {db,cambios}=mock();const r=await guardarAltaDeportiva(db,op,verificada,()=>123);
 assert.deepEqual(r,{estado:'creada',jugadorId:jid});
 assert.equal(cambios.length,5);
 assert.deepEqual(cambios[0],['update','perfiles',{categoria:'Juvenil ♂',dorsal:'9',actualizadoEn:123}]);
 assert.equal(cambios[1][2].goles,0);assert.equal(cambios[1][2].rol,'Jugador');
 assert.equal(cambios[3][2].authUid,'u');assert.equal(cambios[3][2].perfilId,id);
});
test('cuenta sin verificar, deshabilitada o correo incoherente no genera escrituras',async()=>{
 for(const i of [{uid:'u',email:'test@example.com',emailVerified:false},{uid:'u',email:'test@example.com',emailVerified:true,disabled:true},{uid:'u',email:'otro@example.com',emailVerified:true}]){
 const {db,cambios}=mock();assert.equal((await guardarAltaDeportiva(db,op,async()=>i,()=>0)).estado,'no_verificada');assert.equal(cambios.length,0);
 }
});
test('impide dorsal duplicado, nombre ambiguo y listas demasiado grandes',async()=>{
 for(const [args,estado] of [[{plantillas:[{categoria:'Juvenil masculino',dorsal:'009'}]},'dorsal_ocupado'],[{perfiles:[{categoria:'Juvenil ♂',dorsal:'9'}]},'dorsal_ocupado'],[{plantillas:[{categoria:'Juvenil ♂',nombre:'Ána SOL',dorsal:'8'}]},'identidad_ambigua'],[{plantillas:Array(101).fill({})},'limite']]){
 const {db,cambios}=mock(args);assert.equal((await guardarAltaDeportiva(db,op,verificada,()=>0)).estado,estado);assert.equal(cambios.length,0);
 }
});
test('reintento confirmado es idempotente y nunca reemplaza fichas o vínculos existentes',async()=>{
 const perfil={...p,categoria:body.categoria,dorsal:'9'},roster={categoria:body.categoria,dorsal:'9'},inv={estado:'activo',jugadorId:jid},v={estado:'activo',perfilId:id,authUid:'u'};
 let m=mock({perfil,roster,inv,v});assert.equal((await guardarAltaDeportiva(m.db,op,verificada,()=>0)).estado,'sin_cambios');assert.equal(m.cambios.length,0);
 for(const args of [{perfil},{roster},{inv:{estado:'revocado'}},{v:{...v,authUid:'otro'}}]){
 m=mock(args);assert.equal((await guardarAltaDeportiva(m.db,op,verificada,()=>0)).estado,'conflicto');assert.equal(m.cambios.length,0);
 }
});
