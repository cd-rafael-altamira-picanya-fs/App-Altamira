import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluarCuotaParaRecordatorio, evaluarDestinatarioTitular, evaluarDestinatario } from '../server/cuotas-recordatorios.js';
const hoy='2026-12-17';
const jugador={id:'p1',rol:'Jugador',authUid:'u1',nombre:'Jugador de prueba',correo:'prueba@example.invalid'};
const cuenta={uid:'u1',email:jugador.correo,emailVerified:true,disabled:false};
const cuota={archivado:false,datos:{jugadorPerfilId:'p1',jugador:jugador.nombre,estado:'pendiente',fecha:'2026-12-01',importe:20}};
test('cuota vencida válida',()=>assert.equal(evaluarCuotaParaRecordatorio(cuota,jugador,hoy).ok,true));
for(const [nombre,cambio] of Object.entries({pagada:{estado:'pagada'},futura:{fecha:'2027-01-01'},invalida:{fecha:'2026-02-30'},sinImporte:{importe:0},otroPerfil:{jugadorPerfilId:'p2'}})){
 test('rechaza '+nombre,()=>assert.equal(evaluarCuotaParaRecordatorio({...cuota,datos:{...cuota.datos,...cambio}},jugador,hoy).ok,false));
}
test('rechaza archivada',()=>assert.equal(evaluarCuotaParaRecordatorio({...cuota,archivado:true},jugador,hoy).ok,false));
test('adulto verificado',()=>assert.equal(evaluarDestinatarioTitular(jugador,cuenta,'2000-01-01',hoy).ok,true));
test('menor',()=>assert.equal(evaluarDestinatarioTitular(jugador,cuenta,'2015-01-01',hoy).ok,false));
for(const cambio of [{emailVerified:false},{disabled:true},{uid:'otro'},{email:'otro@example.invalid'}]){
 test('rechaza cuenta '+JSON.stringify(cambio),()=>assert.equal(evaluarDestinatarioTitular(jugador,{...cuenta,...cambio},'2000-01-01',hoy).ok,false));
}
test('aprobación familiar sin confirmación no autoriza',()=>assert.equal(evaluarDestinatario('p1',{id:'s1',finalidad:'comunicaciones_economicas',estado:'aprobada_sin_acceso',revisionId:'r1',contactoId:'c1'},null,cuenta).ok,false));

const solicitudFamiliar={id:'s1',finalidad:'comunicaciones_economicas',estado:'aprobada_sin_acceso',revisionId:'r1',contactoId:'c1'};
const confirmacionFamiliar={perfilId:'p1',solicitudId:'s1',revisionId:'r1',contactoId:'c1',estado:'confirmada',authUid:'u1',correo:cuenta.email};
test('familiar con autorización y confirmación vinculadas',()=>assert.deepEqual(evaluarDestinatario('p1',solicitudFamiliar,confirmacionFamiliar,cuenta),{ok:true,correo:cuenta.email}));
for(const cambio of [{perfilId:'p2'},{solicitudId:'s2'},{revisionId:'r2'},{contactoId:'c2'},{estado:'revocada'},{correo:'otro@example.invalid'}]){
 test('rechaza confirmación familiar '+JSON.stringify(cambio),()=>assert.equal(evaluarDestinatario('p1',solicitudFamiliar,{...confirmacionFamiliar,...cambio},cuenta).ok,false));
}
for(const cambio of [{disabled:undefined},{disabled:true},{emailVerified:false},{uid:'otro'}]){
 test('rechaza cuenta familiar '+JSON.stringify(cambio),()=>assert.equal(evaluarDestinatario('p1',solicitudFamiliar,confirmacionFamiliar,{...cuenta,...cambio}).ok,false));
}
test('rechaza autorización familiar revocada',()=>assert.equal(evaluarDestinatario('p1',{...solicitudFamiliar,estado:'revocada'},confirmacionFamiliar,cuenta).ok,false));

test('resolución familiar sin confirmación privada deniega sin consultar Auth',async()=>{
 const {resolverDestinatarioFamiliar}=await import('../server/cuotas-recordatorios.js');
 let consultado=false;
 const db={collection:n=>({doc:id=>({get:async()=>({data:()=>undefined})})})};
 const resultado=await resolverDestinatarioFamiliar(db,{getUser:async()=>{consultado=true;}},'p1','u1');
 assert.equal(resultado.ok,false);
 assert.equal(consultado,false);
});
test('resolución familiar comprueba autorización, revisión, huella y cuenta',async()=>{
 const {resolverDestinatarioFamiliar}=await import('../server/cuotas-recordatorios.js');
 const {createHash}=await import('node:crypto');
 const contacto={nombre:'Tutor de prueba',telefono:'000000000',relacion:'tutor_legal',verificado:true};
 const huella=createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex');
 const sid='a'.repeat(64),rid='b'.repeat(20);
 const solicitud={estado:'aprobada_sin_acceso',finalidad:'comunicaciones_economicas',revisionId:rid,contactoId:'principal'};
 const registros=new Map([
 ['cuotas_destinatarios_familiares_privados/p1',{perfilId:'p1',jugadorUid:'u1',authUid:'t1',correo:'tutor@example.invalid',estado:'confirmada',solicitudId:sid,revisionId:rid,contactoId:'principal',huellaContacto:huella}],
 ['autorizaciones_familiares_privadas/p1/solicitudes/'+sid,solicitud],
 ['revisiones_representacion_privadas/p1/revisiones/'+rid,{estado:'revision_documental_registrada',contactoId:'principal',huellaContacto:huella}],
 ['contactos_tutores_privados/p1',contacto]]);
 const ref=path=>({collection:n=>ref(path+'/'+n),doc:n=>ref(path+'/'+n),get:async()=>({data:()=>registros.get(path)})});
 const db={collection:n=>ref(n)},auth={getUser:async()=>({uid:'t1',email:'tutor@example.invalid',emailVerified:true,disabled:false})};
 assert.equal((await resolverDestinatarioFamiliar(db,auth,'p1','u1')).ok,true);
 solicitud.estado='revocada';
 assert.equal((await resolverDestinatarioFamiliar(db,auth,'p1','u1')).ok,false);
 solicitud.estado='aprobada_sin_acceso'; contacto.telefono='111111111';
 assert.equal((await resolverDestinatarioFamiliar(db,auth,'p1','u1')).ok,false);
});
