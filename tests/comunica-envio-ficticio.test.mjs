import test from 'node:test';
import assert from 'node:assert/strict';
import {transportarComunica} from '../server/comunica-transporte.js';
import {ejecutarEnvioComunica} from '../server/comunica-ejecutar-envio.js';
const base={correos:['a@example.invalid','b@example.invalid','c@example.invalid'],asunto:'Prueba',texto:'Mensaje ficticio',accessToken:'fake-token',autorizado:true};
const fake=(codes)=>{let calls=0;return {get calls(){return calls},fetch:async()=>{const code=codes[calls++];if(code==='network')throw Error('offline');return {ok:code===200||code==='missing',status:code,json:async()=>code==='missing'?{}:{id:'fake-id'}}}}};
for(const [name,codes,expected] of [
 ['completo',[200,200,200],[3,0,0,0]],
 ['parcial',[200,403],[1,1,0,1]],
 ['servidor',[200,500],[1,0,1,1]],
 ['conexion',['network'],[0,0,1,2]],
 ['sin id',['missing'],[0,0,1,2]],
 ['limite',[429],[0,1,0,2]]
])test(name,async()=>{const f=fake(codes);const r=await transportarComunica({...base,fetchImpl:f.fetch});assert.deepEqual([r.enviados,r.rechazados,r.inciertos,r.noIntentados],expected);assert.equal(f.calls,3-r.noIntentados)});
test('deduplicacion',async()=>{const f=fake([200,200]);const r=await transportarComunica({...base,correos:['A@example.invalid',' a@example.invalid ','b@example.invalid'],fetchImpl:f.fetch});assert.equal(r.enviados,2);assert.equal(f.calls,2)});
test('sin autorizacion',async()=>{const f=fake([]);await assert.rejects(transportarComunica({...base,autorizado:false,fetchImpl:f.fetch}));assert.equal(f.calls,0)});
function memoria(){const docs=new Map();return {docs,collection:c=>({doc:id=>c+'/'+id}),runTransaction:async fn=>{const next=new Map(docs);const result=await fn({get:async k=>({exists:next.has(k),data:()=>next.get(k)}),create:(k,v)=>{assert(!next.has(k));next.set(k,v)},update:(k,v)=>{assert(next.has(k));next.set(k,{...next.get(k),...v})},delete:k=>next.delete(k)});docs.clear();for(const [k,v] of next)docs.set(k,v);return result}}}
test('registro parcial y bloqueo persistente',async()=>{const db=memoria();const f=fake([200,403]);const args={...base,db,actorUid:'fake-user',operacionId:'operacion-ficticia-0001',env:{VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',COMUNICA_ENVIO_HABILITADO:'true'},fetchImpl:f.fetch};const r=await ejecutarEnvioComunica(args);assert.equal(r.estado,'parcial');assert.equal(r.registroConfirmado,true);assert.equal(db.docs.get('comunica_envios_privados/'+args.operacionId).resultado.enviados,1);const d=await ejecutarEnvioComunica({...args,operacionId:'operacion-ficticia-0002'});assert.equal(d.estado,'duplicado');assert.equal(f.calls,2)});
