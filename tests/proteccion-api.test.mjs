import test from 'node:test';
import assert from 'node:assert/strict';
import {protegerRespuestaApi,codigoErrorSeguro,solicitudMutacionPermitida} from '../server/proteccion-api.js';
test('protege todas las respuestas frente a caché y referencias',()=>{const h={};protegerRespuestaApi({setHeader:(k,v)=>h[k]=v});assert.equal(h['Cache-Control'],'private, no-store, max-age=0');assert.equal(h.Vary,'Cookie, Authorization');assert.equal(h['X-Content-Type-Options'],'nosniff');assert.equal(h['Referrer-Policy'],'no-referrer');});
test('no registra mensajes ni objetos de error',()=>{assert.equal(codigoErrorSeguro({message:'datos privados',code:'auth/id-token-expired'}),'auth/id-token-expired');assert.equal(codigoErrorSeguro({code:'correo@example.invalid',message:'secreto'}),'ERROR_INTERNO');assert.equal(codigoErrorSeguro(new Error('secreto')),'ERROR_INTERNO');});
test('las nueve rutas no federativas aplican protección al entrar',async()=>{const {readFile}=await import('node:fs/promises');for(const file of ["api/gestion-perfil-auth.js","api/historial-jugadores.js","api/send-aviso.js","api/solicitudes-colaboradores.js","api/solicitudes-inscripcion-jugadores.js","api/gmail-oauth-start.js","api/gmail-oauth-callback.js","api/gmail-oauth-test.js","api/solicitud-colaborador.js"]){const s=await readFile(new URL('../'+file,import.meta.url),'utf8');assert.match(s,/export default async function handler\(req,\s*res\)\s*\{\s*protegerRespuestaApi\(res\);/);assert.doesNotMatch(s,/res\.setHeader\('Cache-Control'/);}});

test('bloquea mutaciones iniciadas desde otros sitios o subdominios',()=>{
 const host='pruebas.example.invalid';
 for(const method of ['POST','PATCH','PUT','DELETE']){
  for(const headers of [{host,'sec-fetch-site':'cross-site'},{host,'sec-fetch-site':'same-site'},{host,origin:'https://otro.example.invalid'},{host,origin:'null'},{host,origin:'http://'+host},{host,origin:['https://'+host]}]){
   assert.equal(solicitudMutacionPermitida({method,headers}),false);
  }
  assert.equal(solicitudMutacionPermitida({method,headers:{host,origin:'https://'+host,'sec-fetch-site':'same-origin'}}),true);
 }
});
test('preserva clientes autenticados no navegador, desarrollo local y callback GET de OAuth',()=>{
 assert.equal(solicitudMutacionPermitida({method:'POST',headers:{authorization:'Bearer prueba'}}),true);
 assert.equal(solicitudMutacionPermitida({method:'POST',headers:{host:'localhost:5173',origin:'http://localhost:5173'}}),true);
 assert.equal(solicitudMutacionPermitida({method:'GET',headers:{'sec-fetch-site':'cross-site'}}),true);
});
test('las seis API de mutación comprueban origen antes de acceder a servicios',async()=>{
 const {readFile}=await import('node:fs/promises');
 for(const file of ["api/gestion-perfil-auth.js","api/historial-jugadores.js","api/send-aviso.js","api/solicitudes-colaboradores.js","api/solicitudes-inscripcion-jugadores.js","api/solicitud-colaborador.js"]){
  const s=await readFile(new URL('../'+file,import.meta.url),'utf8');
  assert.match(s,/export default async function handler\(req,\s*res\)\s*\{\s*protegerRespuestaApi\(res\);\s*if\(!solicitudMutacionPermitida\(req\)\)return res.status\(403\)/);
 }
});
