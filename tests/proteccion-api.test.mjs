import test from 'node:test';
import assert from 'node:assert/strict';
import {protegerRespuestaApi,codigoErrorSeguro,solicitudMutacionPermitida} from '../server/proteccion-api.js';
test('protege todas las respuestas frente a caché y referencias',()=>{const h={};protegerRespuestaApi({setHeader:(k,v)=>h[k]=v});assert.equal(h['Cache-Control'],'private, no-store, max-age=0');assert.equal(h.Vary,'Cookie, Authorization');assert.equal(h['X-Content-Type-Options'],'nosniff');assert.equal(h['Referrer-Policy'],'no-referrer');});
test('no registra mensajes ni objetos de error',()=>{assert.equal(codigoErrorSeguro({message:'datos privados',code:'auth/id-token-expired'}),'auth/id-token-expired');assert.equal(codigoErrorSeguro({code:'correo@example.invalid',message:'secreto'}),'ERROR_INTERNO');assert.equal(codigoErrorSeguro(new Error('secreto')),'ERROR_INTERNO');});
test('las diez rutas y manejadores no federativos aplican protección al entrar',async()=>{const {readFile}=await import('node:fs/promises');for(const file of ["api/gmail-oauth.js","api/gestion-perfil-auth.js","api/historial-jugadores.js","api/send-aviso.js","api/solicitudes-colaboradores.js","api/solicitudes-inscripcion-jugadores.js","server/gmail-oauth-start.js","server/gmail-oauth-callback.js","server/gmail-oauth-test.js","api/solicitud-colaborador.js"]){const s=await readFile(new URL('../'+file,import.meta.url),'utf8');assert.match(s,/export default async function handler\(req,\s*res\)\s*\{\s*protegerRespuestaApi\(res\);/);assert.doesNotMatch(s,/res\.setHeader\('Cache-Control'/);}});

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

test('Gmail de prueba muestra confirmación por GET y solo accede a servicios tras POST autorizado',async()=>{
 const {readFile}=await import('node:fs/promises');
 const s=await readFile(new URL('../server/gmail-oauth-test.js',import.meta.url),'utf8');
 const h=s.slice(s.indexOf('export default async function handler'));
 const get=h.indexOf("if(req.method==='GET')");
 const post=h.indexOf('if(!solicitudMutacionPermitida(req)');
 const db=h.indexOf('const db = getDb()');
 assert.ok(get>=0&&post>get&&db>post);
 const pagina=h.slice(get,post);
 assert.match(pagina,/return res.status\(200\).send/);
 assert.match(pagina,/form method="post"/);
 assert.doesNotMatch(pagina,/getDb\(|fetch\(/);
 assert.match(h.slice(post,db),/confirmacion!=='enviar'/);
 assert.match(h.slice(post,db),/sec-fetch-site/);
});
