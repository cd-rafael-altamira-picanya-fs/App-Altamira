import test from 'node:test';
import assert from 'node:assert/strict';
import {modoRegistroCliente,disponibilidadRegistroCompatible} from '../src/registro-familiar.js';
const real='cd-rafael-altamira-picanya-fs',pruebas='altamira-pruebas';
const env={VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO:'true',VITE_VERCEL_ENV:'preview',VITE_VERCEL_GIT_COMMIT_REF:'pruebas'};
test('cliente real deshabilitado por defecto y fuera de preview pruebas',()=>{
 assert.equal(modoRegistroCliente({},real),null);
 assert.equal(modoRegistroCliente(env,real),'real-autorizado');
 for(const cambio of [
 {VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO:'false'},
 {VITE_VERCEL_ENV:'production'},{VITE_VERCEL_GIT_COMMIT_REF:'main'},
 {VITE_ALTAMIRA_FIREBASE_AISLADO:'true'}
 ])assert.equal(modoRegistroCliente({...env,...cambio},real),null);
 assert.equal(modoRegistroCliente(env,pruebas),null);
 assert.equal(modoRegistroCliente({...env,VITE_ALTAMIRA_FIREBASE_AISLADO:'true'},pruebas),'aislado');
});
test('antes de crear Auth exige que el servidor confirme proyecto y modo exactos',()=>{
 const solicitud={estadoOk:true,proyecto:real,modo:'real-autorizado',disponibilidad:{disponible:true,proyecto:real,modo:'real-autorizado'}};
 assert.equal(disponibilidadRegistroCompatible(solicitud),true);
 for(const cambio of [{estadoOk:false},{modo:null},{proyecto:pruebas},{disponibilidad:{disponible:true,proyecto:real}},{disponibilidad:{disponible:true,proyecto:real,modo:'aislado'}},{disponibilidad:{disponible:false,proyecto:real,modo:'real-autorizado'}},{disponibilidad:{disponible:true,proyecto:pruebas,modo:'real-autorizado'}}])assert.equal(disponibilidadRegistroCompatible({...solicitud,...cambio}),false);
});
