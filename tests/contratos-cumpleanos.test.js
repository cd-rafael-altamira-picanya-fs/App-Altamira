import test from 'node:test';
import assert from 'node:assert/strict';
import {candidatoContrato,registrarContratosCelebra,listarContratosCelebra} from '../server/contratos-cumpleanos.js';
import {leerAutorizacionCumpleanos} from '../server/leer-autorizacion-cumpleanos.js';
import {puedeCompartirCumpleanos,puedeCompartirCalendario} from '../server/privacidad-cumpleanos.js';
const ahora=new Date('2026-12-29T12:00:00Z'),g={profileId:'directiva',sessionVersion:3},p={rol:'Jugador',authUid:'uid1',nombre:'Prueba',categoria:'Alevín'},f={authUid:'uid1',fechaNacimiento:'2015-04-02'};
const colec=['autorizaciones_cumpleanos_privadas','autorizaciones_calendario_cumpleanos_privadas'];
function fixture(){
 const m=new Map([['gestion_seguridad/perfiles',{credenciales:{directiva:{mustChangePassword:false,sessionVersion:3}}}],['perfiles/uno',p],['fechas_nacimiento_privadas/uno',f]]);
 let auto=0;
 const ref=(key)=>({key,get:async()=>({data:()=>m.get(key)}),id:key.split('/').at(-1)});
 const db={collection:c=>({doc:id=>ref(c+'/'+(id??++auto)),where:()=>({limit:()=>({get:async()=>({size:1,docs:[{id:'uno',data:()=>m.get('perfiles/uno')}]})})})}),runTransaction:async fn=>fn({get:r=>r.get(),update:(r,v)=>m.set(r.key,{...m.get(r.key),...v}),set:(r,v)=>m.set(r.key,v),create:(r,v)=>m.set(r.key,v)})};
 return {m,db};
}
test('solo menor vinculado sin negativas ni permisos previos',()=>{
 assert.equal(candidatoContrato(p,f,[undefined,undefined],ahora),true);
 assert.equal(candidatoContrato({...p,consentimientoCumpleanos:false},f,[undefined,undefined],ahora),false);
 assert.equal(candidatoContrato(p,{...f,authUid:'otra'},[undefined,undefined],ahora),false);
 assert.equal(candidatoContrato(p,f,[{estado:'revocado'},undefined],ahora),false);
 assert.equal(candidatoContrato(p,{...f,fechaNacimiento:'2000-01-01'},[undefined,undefined],ahora),false);
});
test('lote confirmado habilita ambas funciones y conserva la expiración',async()=>{
 const {db,m}=fixture();
 const lista=await listarContratosCelebra(db,g,ahora);
 const q={gestion:g,seleccion:lista,confirmacion:true,fechaCaducidad:'2027-06-30'};
 assert.equal(await registrarContratosCelebra(db,q,ahora),true);
 const perfil=m.get('perfiles/uno'),priv=m.get('fechas_nacimiento_privadas/uno');
 const auth=await leerAutorizacionCumpleanos(db,'uno'),cal=await leerAutorizacionCumpleanos(db,'uno',undefined,true);
 assert.equal(puedeCompartirCumpleanos(perfil,priv,ahora,auth),true);
 assert.equal(puedeCompartirCalendario(perfil,priv,ahora,cal),true);
 assert.equal(puedeCompartirCalendario(perfil,priv,new Date('2027-07-01T12:00:00Z'),cal),false);
 assert.equal(puedeCompartirCumpleanos(perfil,priv,new Date('2034-01-01T12:00:00Z'),auth),false);
 assert.equal(await registrarContratosCelebra(db,q,ahora),false);
 m.set(colec[0]+'/uno',{...auth,estado:'revocado'});
 assert.equal(await leerAutorizacionCumpleanos(db,'uno'),null);
});
test('lote rechazado con sesión inválida, sin confirmación o identidad cambiada',async()=>{
 const {db,m}=fixture();
 const seleccion=await listarContratosCelebra(db,g,ahora),q={gestion:g,seleccion,confirmacion:true,fechaCaducidad:'2027-06-30'};
 assert.equal(await registrarContratosCelebra(db,{...q,gestion:{...g,sessionVersion:1}},ahora),false);
 assert.equal(await registrarContratosCelebra(db,{...q,confirmacion:false},ahora),false);
 assert.equal(await registrarContratosCelebra(db,{...q,fechaCaducidad:'2025-01-01'},ahora),false);
 m.set('perfiles/uno',{...p,authUid:'uid2'});m.set('fechas_nacimiento_privadas/uno',{...f,authUid:'uid2'});
 assert.equal(await registrarContratosCelebra(db,q,ahora),false);
 assert.equal(m.has(colec[0]+'/uno'),false);
});
