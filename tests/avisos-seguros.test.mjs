import test from 'node:test';
import assert from 'node:assert/strict';
import { claveLecturaAvisos, avisosDeAlcance, consultarAvisosSeguros } from '../src/avisos-seguros.js';
const usuario={uid:'uid1',getIdToken:async()=> 'token-simulado'};
test('una ficha distinta con la misma cuenta no reutiliza avisos de la anterior',()=>{
  const a=claveLecturaAvisos(usuario,{id:'a'},true), b=claveLecturaAvisos(usuario,{id:'b'},true);
  assert.notEqual(a,b);
  const lectura={clave:a,estado:'ok',avisos:[{id:'uno'}]};
  assert.equal(avisosDeAlcance(lectura,a).length,1);
  assert.deepEqual(avisosDeAlcance(lectura,b),[]);
  assert.deepEqual(avisosDeAlcance(lectura,claveLecturaAvisos(usuario,{id:'a'},false)),[]);
  assert.deepEqual(avisosDeAlcance({...lectura,estado:'error'},a),[]);
  assert.deepEqual(avisosDeAlcance(lectura,claveLecturaAvisos({uid:'otro'},{id:'a'},true)),[]);
});
test('consulta con token, sin caché ni escritura, y admite lista vacía',async()=>{
  const avisos=await consultarAvisosSeguros({usuario,perfilId:'a',fetchImpl:async(url,op)=>{
    assert.match(url,/tipo=avisos-club-seguros&perfilId=a$/);
    assert.equal(op.headers.Authorization,'Bearer token-simulado');
    assert.equal(op.method,'GET');assert.equal(op.cache,'no-store');
    return {ok:true,status:200,json:async()=>({ok:true,avisos:[]})};
  }});
  assert.deepEqual(avisos,[]);
});
test('no acepta respuesta denegada ni respuesta de formato inesperado',async()=>{
  await assert.rejects(consultarAvisosSeguros({usuario,fetchImpl:async()=>({ok:false,status:403,json:async()=>({avisos:[1]})})}),/reservadas/);
  await assert.rejects(consultarAvisosSeguros({usuario,fetchImpl:async()=>({ok:true,status:200,json:async()=>({ok:true})})}),/No se pudieron/);
});
test('no consulta al servidor sin sesión o con petición cancelada',async()=>{
  const fetchImpl=()=>{throw new Error('No debería llegar a red');};
  await assert.rejects(consultarAvisosSeguros({usuario:null,fetchImpl}),/Inicia sesión/);
  const c=new AbortController();c.abort();
  await assert.rejects(consultarAvisosSeguros({usuario,fetchImpl,signal:c.signal}),/cancelada/);
});
