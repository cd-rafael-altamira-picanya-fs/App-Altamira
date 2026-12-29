import test from 'node:test';
import assert from 'node:assert/strict';
import {candidatoContrato,motivoContratoCelebra,motivoCalendarioCelebra,auditarContratosCelebra,registrarContratosCelebra,listarContratosCelebra,prepararContratoAlta,guardarContratoCelebra,consultarContratoAlta} from '../server/contratos-cumpleanos.js';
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
test('jugador vinculado sin negativas ni permisos previos',()=>{
 assert.equal(candidatoContrato(p,f,[undefined,undefined],ahora),true);
 assert.equal(candidatoContrato({...p,consentimientoCumpleanos:false},f,[undefined,undefined],ahora),false);
 assert.equal(candidatoContrato(p,{...f,authUid:'otra'},[undefined,undefined],ahora),false);
 assert.equal(candidatoContrato(p,f,[{estado:'revocado'},undefined],ahora),false);
 assert.equal(candidatoContrato(p,{...f,fechaNacimiento:'2000-01-01'},[undefined,undefined],ahora),true);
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

test('alta habitual: valida el contrato y activa ambas funciones en la misma transacción',async()=>{
 const {db,m}=fixture();
 const contrato={confirmacion:true,fechaNacimiento:f.fechaNacimiento,fechaCaducidad:'2027-06-30'};
 await db.runTransaction(async tx=>{
  const preparado=await prepararContratoAlta(db,tx,{gestion:g,id:'uno',perfil:p,contrato},ahora);
  assert.ok(preparado);
  guardarContratoCelebra(db,tx,preparado,contrato.fechaCaducidad,ahora);
  tx.set(db.collection('vinculos_convocatorias_privados').doc('jugador'),{perfilId:'uno',estado:'activo'});
 });
 assert.equal(m.get('vinculos_convocatorias_privados/jugador').estado,'activo');
 const perfil=m.get('perfiles/uno'),priv=m.get('fechas_nacimiento_privadas/uno');
 assert.equal(puedeCompartirCumpleanos(perfil,priv,ahora,await leerAutorizacionCumpleanos(db,'uno')),true);
 assert.equal(puedeCompartirCalendario(perfil,priv,ahora,await leerAutorizacionCumpleanos(db,'uno',undefined,true)),true);
});
test('alta: no activa Celebra sin confirmación, fecha coincidente o Directiva',async()=>{
 const {db,m}=fixture();
 const contrato={confirmacion:true,fechaNacimiento:f.fechaNacimiento,fechaCaducidad:'2027-06-30'};
 for(const q of [{gestion:g,id:'uno',perfil:p,contrato:{...contrato,confirmacion:false}},{gestion:g,id:'uno',perfil:p,contrato:{...contrato,fechaNacimiento:'2014-04-02'}},{gestion:{...g,profileId:'dani'},id:'uno',perfil:p,contrato},{gestion:g,id:'uno',perfil:{...p,consentimientoCumpleanos:false},contrato}]){
  await db.runTransaction(async tx=>assert.equal(await prepararContratoAlta(db,tx,q,ahora),null));
 }
 assert.equal(m.has(colec[0]+'/uno'),false);
});
test('renovar contratos caducados sin reactivar revocaciones',async()=>{
 const {db,m}=fixture();
 const q={gestion:g,seleccion:await listarContratosCelebra(db,g,ahora),confirmacion:true,fechaCaducidad:'2027-06-30'};
 assert.equal(await registrarContratosCelebra(db,q,ahora),true);
 const manana=new Date('2027-07-01T10:00:00Z'),lista=await listarContratosCelebra(db,g,manana);
 assert.equal(lista[0].renovacion,true);
 assert.equal(await registrarContratosCelebra(db,{...q,seleccion:lista,fechaCaducidad:'2028-06-30'},manana),true);
 const cal=m.get(colec[1]+'/uno');
 m.set(colec[1]+'/uno',{...cal,estado:'revocado'});
 assert.deepEqual(await listarContratosCelebra(db,g,new Date('2028-07-01T12:00:00Z')),[]);
});

test('fecha de nacimiento del alta solo se devuelve a Directiva con sesión vigente y ficha elegible',async()=>{
 const {db}=fixture();
 assert.deepEqual(await consultarContratoAlta(db,g,'uno',p,ahora),{fechaNacimiento:f.fechaNacimiento});
 assert.equal(await consultarContratoAlta(db,{...g,profileId:'dani'},'uno',p,ahora),null);
 assert.equal(await consultarContratoAlta(db,{...g,sessionVersion:2},'uno',p,ahora),null);
 assert.equal(await consultarContratoAlta(db,g,'uno',{...p,consentimientoCalendarioCumpleanos:false},ahora),null);
});

test('diagnóstico agregado distingue ausencia de fecha, cuenta, adulto y retirada sin mostrar datos de excluidos',async()=>{
 const {db,m}=fixture();
 assert.equal(motivoContratoCelebra(p,undefined,[],ahora),'sinFecha');
 assert.equal(motivoContratoCelebra({...p,authUid:null},f,[],ahora),'sinCuenta');
 assert.equal(motivoContratoCelebra(p,{...f,authUid:'otro'},[],ahora),'identidadNoCoincide');
 assert.equal(motivoContratoCelebra(p,{...f,fechaNacimiento:'1990-01-01'},[undefined,undefined],ahora),'elegibles');
 assert.equal(motivoContratoCelebra({...p,consentimientoCalendarioCumpleanos:false},f,[undefined,undefined],ahora),'privadosORevocados');
 m.delete('fechas_nacimiento_privadas/uno');
 const r=await auditarContratosCelebra(db,g,ahora);
 assert.equal(r.diagnostico.sinFecha,1);
 assert.equal(r.diagnostico.total,1);
 assert.deepEqual(r.candidatos,[]);
 assert.equal(await auditarContratosCelebra(db,{...g,profileId:'dani'},ahora),null);
});

test('adulto con contrato firmado personalmente: alta conjunta, retirada y caducidad',async()=>{
 const {db,m}=fixture();
 m.set('fechas_nacimiento_privadas/uno',{...f,fechaNacimiento:'1990-04-02'});
 const seleccion=await listarContratosCelebra(db,g,ahora);
 assert.equal(seleccion.length,1);
 assert.equal(await registrarContratosCelebra(db,{gestion:g,seleccion,confirmacion:true,fechaCaducidad:'2027-06-30'},ahora),true);
 const perfil=m.get('perfiles/uno'),priv=m.get('fechas_nacimiento_privadas/uno'),auth=await leerAutorizacionCumpleanos(db,'uno'),cal=await leerAutorizacionCumpleanos(db,'uno',undefined,true);
 assert.equal(auth.firmante,'titular_adulto');
 assert.equal(perfil.celebraContratoAdulto,true);
 assert.equal(puedeCompartirCumpleanos(perfil,priv,ahora),false);
 assert.equal(puedeCompartirCumpleanos(perfil,priv,ahora,auth),true);
 assert.equal(puedeCompartirCalendario(perfil,priv,ahora,cal),true);
 assert.equal(puedeCompartirCalendario({...perfil,consentimientoCalendarioCumpleanos:false},priv,ahora,cal),false);
 assert.equal(puedeCompartirCalendario(perfil,priv,new Date('2027-07-01T10:00:00Z'),cal),false);
 assert.equal(puedeCompartirCumpleanos(perfil,priv,ahora,{...auth,firmante:'representante_legal'}),false);
});


test('diagnóstico individual diferencia fecha, permiso y visibilidad sin exponer fechas privadas',async()=>{
 const {db,m}=fixture();
 const r=await auditarContratosCelebra(db,g,ahora);
 assert.deepEqual(r.estadoCalendario.find(x=>x.nombre==='Prueba'),{nombre:'Prueba',categoria:'Alevín',dorsal:'',referencia:'uno',motivo:'permisoPendiente'});
 assert.equal(r.estadoCalendario.find(x=>x.categoria==='Directiva').motivo,'sinFecha');
 assert.equal(motivoCalendarioCelebra(p,{...f,authUid:'otra'},null,null,ahora),'identidadNoCoincide');
 assert.equal(motivoCalendarioCelebra({...p,consentimientoCalendarioCumpleanos:false},f,null,null,ahora),'privadosORevocados');
 assert.equal(motivoCalendarioCelebra(p,f,{fechaCaducidad:'2026-01-01'},null,ahora),'permisoCaducado');
 assert.equal(motivoCalendarioCelebra(p,{...f,fechaNacimiento:'1990-04-02'},null,null,ahora),'preferenciaPendiente');
 assert.ok(await registrarContratosCelebra(db,{gestion:g,seleccion:r.candidatos,confirmacion:true,fechaCaducidad:'2027-06-30'},ahora));
 const nuevo=await auditarContratosCelebra(db,g,ahora);
 assert.equal(nuevo.estadoCalendario.find(x=>x.nombre==='Prueba').motivo,'visible');
 assert.ok(nuevo.estadoCalendario.every(x=>Object.keys(x).sort().join(',')==='categoria,dorsal,motivo,nombre,referencia'));
 assert.equal(await auditarContratosCelebra(db,{...g,sessionVersion:0},ahora),null);
});


test('diagnóstico y selección identifican fichas homónimas por dorsal y referencia',async()=>{
 const {db,m}=fixture();
 m.set('perfiles/uno',{...p,dorsal:'33'});
 const r=await auditarContratosCelebra(db,g,ahora);
 assert.equal(r.estadoCalendario.find(x=>x.nombre==='Prueba').dorsal,'33');
 assert.equal(r.candidatos[0].dorsal,'33');
 assert.equal(r.candidatos[0].referencia,'uno');
 assert.equal(r.estadoCalendario.find(x=>x.nombre==='Prueba').referencia,r.candidatos[0].referencia);
});
