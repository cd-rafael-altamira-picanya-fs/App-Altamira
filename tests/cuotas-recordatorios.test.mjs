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
