import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {representanteAccesoValido} from '../server/representacion-derecho-acceso.js';
const contacto={nombre:'Persona ficticia',telefono:'000',relacion:'madre',verificado:true};
const huellaContacto=createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex');
const base={uid:'adulto',perfil:{id:'menor',rol:'Jugador',authUid:'jugador'},edad:12,ahora:1000,contacto,revision:{id:'revision',estado:'revision_documental_registrada',contactoId:'principal',huellaContacto},autorizacion:{finalidad:'derecho_acceso_art15',estado:'vigente',representanteUid:'adulto',jugadorUid:'jugador',perfilId:'menor',revisionId:'revision',contactoId:'principal',huellaContacto,caducaEnMs:2000}};
test('representación válida',()=>assert.equal(representanteAccesoValido(base),true));
for(const [nombre,cambio] of Object.entries({revocada:{autorizacion:{...base.autorizacion,estado:'revocada'}},caducada:{ahora:2000},mayor:{edad:18},edadNegativa:{edad:-1},otroUid:{uid:'intruso'},otraFinalidad:{autorizacion:{...base.autorizacion,finalidad:'economica'}},sinRevision:{revision:null},contactoAlterado:{contacto:{...contacto,telefono:'111'}},contactoNoVerificado:{contacto:{...contacto,verificado:false}},otroJugador:{perfil:{...base.perfil,id:'otro'}},gestion:{perfil:{...base.perfil,gestionProfileId:'directiva'}},sinAutorizacion:{autorizacion:null}}))test(nombre,()=>assert.equal(representanteAccesoValido({...base,...cambio}),false));
