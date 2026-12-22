import test from 'node:test';
import assert from 'node:assert/strict';
import {enviarPushPruebas} from '../server/envio-push-pruebas.js';

const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',ALTAMIRA_PUSH_HABILITADO:'true'};
function fixture(){
 const enviados=[];
 const docs=[{uid:'u1',preferencia:'todas',token:'a'},{uid:'u1',preferencia:'urgentes',token:'b'},{uid:'u1',preferencia:'ninguna',token:'c'},{uid:'otro',preferencia:'todas',token:'d'}].map(d=>({data:()=>d}));
 const db={projectId:'altamira-pruebas',collection:()=>({where:()=>({limit:()=>({get:async()=>({size:docs.length,docs})})})})};
 return {db,messaging:{send:async m=>{enviados.push(m);}},enviados};
}
test('rechaza producción antes de enviar',async()=>{
 const f=fixture();
 await assert.rejects(enviarPushPruebas({...f,env:{...env,VERCEL_ENV:'production'},uidsAutorizados:['u1']}));
 assert.equal(f.enviados.length,0);
});
test('aviso normal respeta preferencias y destinatario',async()=>{
 const f=fixture();
 await enviarPushPruebas({...f,env,uidsAutorizados:['u1','u1']});
 assert.deepEqual(f.enviados.map(m=>m.token),['a']);
 assert.deepEqual(f.enviados[0].data,{tipo:'aviso_club'});
 assert.equal(f.enviados[0].notification,undefined);
});
test('aviso urgente incluye preferencias urgentes',async()=>{
 const f=fixture();
 await enviarPushPruebas({...f,env,uidsAutorizados:['u1'],urgente:true});
 assert.deepEqual(f.enviados.map(m=>m.token),['a','b']);
});
