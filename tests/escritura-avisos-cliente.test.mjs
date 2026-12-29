import test from 'node:test';
import assert from 'node:assert/strict';
import { escribirAvisoSeguro } from '../src/avisos-seguros.js';
const usuario={uid:'gestion',getIdToken:async()=> 'token'};
test('escritura piloto con token, sin endpoint de correo y con confirmación explícita',async()=>{
 const resultado=await escribirAvisoSeguro({usuario,datos:{operacion:'crear',id:'av_123'},fetchImpl:async(url,op)=>{
  assert.equal(url,'/api/historial-jugadores');assert.equal(op.method,'POST');assert.equal(op.headers.Authorization,'Bearer token');assert.equal(JSON.parse(op.body).action,'guardar-aviso-club-seguro');
  return {ok:true,json:async()=>({ok:true,estado:'creado',correoEnviado:false})};
 }});
 assert.equal(resultado.estado,'creado');
});
test('rechaza error y confirmación incompleta o con correo',async()=>{
 for(const data of [{ok:false,error:'Sin permisos'},{ok:true,estado:'creado'},{ok:true,estado:'creado',correoEnviado:true}]){
  await assert.rejects(escribirAvisoSeguro({usuario,datos:{},fetchImpl:async()=>({ok:data.ok,json:async()=>data})}));
 }
});
