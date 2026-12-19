import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {representanteAccesoValido} from '../server/representacion-derecho-acceso.js';
const contacto={nombre:'Persona ficticia',telefono:'000',relacion:'madre',verificado:true};
const huellaContacto=createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex');
const base={uid:'adulto',perfil:{id:'menor',rol:'Jugador',authUid:'jugador'},edad:12,ahora:1000,contacto,revision:{id:'revision',estado:'revision_documental_registrada',contactoId:'principal',huellaContacto},autorizacion:{finalidad:'derecho_acceso_art15',estado:'vigente',representanteUid:'adulto',jugadorUid:'jugador',perfilId:'menor',revisionId:'revision',contactoId:'principal',huellaContacto,caducaEnMs:2000}};
test('representación válida',()=>assert.equal(representanteAccesoValido(base),true));
for(const [nombre,cambio] of Object.entries({revocada:{autorizacion:{...base.autorizacion,estado:'revocada'}},caducada:{ahora:2000},mayor:{edad:18},edadNegativa:{edad:-1},otroUid:{uid:'intruso'},otraFinalidad:{autorizacion:{...base.autorizacion,finalidad:'economica'}},sinRevision:{revision:null},contactoAlterado:{contacto:{...contacto,telefono:'111'}},contactoNoVerificado:{contacto:{...contacto,verificado:false}},otroJugador:{perfil:{...base.perfil,id:'otro'}},gestion:{perfil:{...base.perfil,gestionProfileId:'directiva'}},sinAutorizacion:{autorizacion:null}}))test(nombre,()=>assert.equal(representanteAccesoValido({...base,...cambio}),false));


import {registrarAutorizacionAcceso,revocarAutorizacionAcceso} from '../server/autorizacion-derecho-acceso.js';
import {verificarRepresentacionAcceso} from '../server/representacion-derecho-acceso.js';
function entornoSimulado(){
 const revisionId='abcdefghijklmnopqrst';
 const registros=new Map([
 ['perfiles/menor',{rol:'Jugador',authUid:'jugador'}],
 ['fechas_nacimiento_privadas/menor',{authUid:'jugador',fechaNacimiento:'2015-01-01',fechaVerificada:'2015-01-01'}],
 ['revisiones_representacion_privadas/menor/revisiones/'+revisionId,{estado:'revision_documental_registrada',contactoId:'principal',huellaContacto}],
 ['contactos_tutores_privados/menor',{...contacto}]
 ]);
 let n=0;
 const ref=p=>({path:p,collection:c=>col(p+'/'+c),get:async()=>({exists:registros.has(p),data:()=>registros.get(p)})});
 const col=p=>({doc:(id='auto'+(++n))=>ref(p+'/'+id)});
 const db={collection:col,runTransaction:async fn=>fn({get:r=>r.get(),set:(r,d)=>registros.set(r.path,d),create:(r,d)=>{assert.equal(registros.has(r.path),false);registros.set(r.path,d)},update:(r,d)=>registros.set(r.path,{...registros.get(r.path),...d})})};
 const auth={getUser:async()=>({emailVerified:true,disabled:false,email:'ficticio@example.invalid'})};
 const actor={uid:'gestion',profileId:'directiva'};
 const body={perfilId:'menor',representanteUid:'adulto',revisionId,contactoId:'principal',confirmacion:true};
 const fv={serverTimestamp:()=>0};
 return {registros,db,auth,actor,body,fv};
}
test('integración simulada: conceder, verificar y revocar con historial',async()=>{
 const {registros,db,auth,actor,body,fv}=entornoSimulado();
 assert.equal(await verificarRepresentacionAcceso(db,'adulto','menor'),false);
 assert.equal(await registrarAutorizacionAcceso(db,auth,actor,body,fv),true);
 assert.equal(await verificarRepresentacionAcceso(db,'adulto','menor'),true);
 assert.equal(await verificarRepresentacionAcceso(db,'intruso','menor'),false);
 assert.equal(await revocarAutorizacionAcceso(db,actor,body,fv),true);
 assert.equal(await verificarRepresentacionAcceso(db,'adulto','menor'),false);
 assert.equal(await revocarAutorizacionAcceso(db,actor,body,fv),false);
 assert.equal([...registros.keys()].filter(k=>k.includes('/historial/')).length,1);
 assert.equal([...registros.keys()].filter(k=>k.startsWith('auditoria_seguridad/')).length,2);
});
test('integración simulada: rechazar contacto con verificación no booleana',async()=>{
 const {registros,db,auth,actor,body,fv}=entornoSimulado();
 registros.set('contactos_tutores_privados/menor',{...contacto,verificado:'true'});
 assert.equal(await registrarAutorizacionAcceso(db,auth,actor,body,fv),false);
 assert.equal(await verificarRepresentacionAcceso(db,'adulto','menor'),false);
});
test('integración simulada: rechazar gestión no autorizada y cuenta no verificada',async()=>{
 const {db,auth,actor,body,fv}=entornoSimulado();
 assert.equal(await registrarAutorizacionAcceso(db,auth,{...actor,profileId:'jugador'},body,fv),false);
 assert.equal(await registrarAutorizacionAcceso(db,{getUser:async()=>({emailVerified:false})},actor,body,fv),false);
});


import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
// Ejecuta la condición real del endpoint, sin Firebase ni datos personales.
const fuenteApi=readFileSync(new URL('../api/derecho-acceso.js',import.meta.url),'utf8');
const condicionEntrega=fuenteApi.match(/if\(resolver&&\(([^\n]+)\)\)return res\.status\(400\)/)?.[1];
const entrega={entregaConfirmada:true,identidadVerificada:true,tercerosRevisados:true,respuestaCompleta:true,canalEntrega:'presencial'};
test('entrega segura: ambos canales permitidos y controles completos',()=>{
 assert.ok(condicionEntrega);
 for(const canalEntrega of ['presencial','transferencia_cifrada'])assert.equal(runInNewContext(condicionEntrega,{body:{...entrega,canalEntrega}}),false);
});
for(const campo of ['entregaConfirmada','identidadVerificada','tercerosRevisados','respuestaCompleta'])test('entrega segura: exige '+campo,()=>{
 for(const valor of [false,undefined,'true'])assert.equal(runInNewContext(condicionEntrega,{body:{...entrega,[campo]:valor}}),true);
});
test('entrega segura: rechaza canales no permitidos',()=>{
 for(const canalEntrega of ['correo','publico',undefined])assert.equal(runInNewContext(condicionEntrega,{body:{...entrega,canalEntrega}}),true);
});
