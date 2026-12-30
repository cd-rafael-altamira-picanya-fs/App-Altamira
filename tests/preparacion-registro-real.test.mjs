import test from 'node:test';
import assert from 'node:assert/strict';
import {verificarPreparacionReal} from '../server/preparacion-registro-real.js';
const proyecto='cd-rafael-altamira-picanya-fs';
const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',VITE_FIREBASE_PROJECT_ID:proyecto,VITE_FIREBASE_AUTH_DOMAIN:proyecto+'.firebaseapp.com',VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:proyecto,ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:proyecto,FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:proyecto,client_email:'test@'+proyecto+'.iam.gserviceaccount.com',private_key:'BEGIN PRIVATE KEY TEST'})};
function sdkMock({authError='auth/user-not-found',dbError=false}={}){
 const llamadas=[];
 const sdk={getApps:()=>[],cert:()=>({}),initializeApp:(options,name)=>({name,options}),getAuth:()=>({getUser:async id=>{llamadas.push(['auth',id]);throw Object.assign(new Error('prueba'),{code:authError});}}),getFirestore:()=>({collection:(c)=>({doc:d=>({get:async()=>{llamadas.push(['firestore',c,d]);if(dbError)throw Error('prueba');return {exists:false};}})})})};
 return {sdk,llamadas};
}
test('diagnóstico real solo lectura y registro cerrado',async()=>{
 const {sdk,llamadas}=sdkMock();
 const r=await verificarPreparacionReal(env,sdk);
 assert.deepEqual(r,{configuracionCoincide:true,credencialCoincide:true,authAccesible:true,firestoreAccesible:true,registroActivado:false});
 assert.equal(llamadas.length,2);
 assert.equal(llamadas[0][1],'__altamira_sonda_preparacion_registro__');
 assert.deepEqual(llamadas[1],['firestore','_diagnostico_registro','preparacion']);
});
test('producción, aislado y cuenta equivocada no reciben consultas',async()=>{
 for(const variante of [{VERCEL_ENV:'production'},{VITE_ALTAMIRA_FIREBASE_AISLADO:'true'},{FIREBASE_SERVICE_ACCOUNT:'{"project_id":"altamira-pruebas"}'},{VITE_FIREBASE_PROJECT_ID:'altamira-pruebas'}]){
 const {sdk,llamadas}=sdkMock();
 const r=await verificarPreparacionReal({...env,...variante},sdk);
 assert.equal(r.authAccesible,false);assert.equal(r.firestoreAccesible,false);assert.equal(llamadas.length,0);
 }
});
test('fallos de red no se confunden con acceso ni exponen errores',async()=>{
 const {sdk}=sdkMock({authError:'auth/invalid-credential',dbError:true});
 const r=await verificarPreparacionReal(env,sdk);
 assert.equal(r.credencialCoincide,true);assert.equal(r.authAccesible,false);assert.equal(r.firestoreAccesible,false);
 assert.equal(JSON.stringify(r).includes('credential'),false);
});
