import test from 'node:test';
import assert from 'node:assert/strict';
import {comprobarReconocimiento} from '../server/comprobar-reconocimiento.js';
function db(registro){return {collection(nombre){assert.equal(nombre,'medallas_jugadores');return {doc(id){assert.equal(id,'abc');return {async get(){return {exists:!!registro,data:()=>registro};}};}};}};}
test('solo confirma existencia a usuario autorizado',async()=>{
 const registro={nombre:'Privado',motivo:'Personal'};
 assert.deepEqual(await comprobarReconocimiento(db(registro),'abc',()=>true),{estado:'registrado'});
 assert.deepEqual(await comprobarReconocimiento(db(registro),'abc',()=>false),{estado:'no-verificable'});
});
test('retirados y ausentes no son verificables',async()=>{
 for(const r of [null,{archivado:true},{privado:true},{retirado:true}])assert.deepEqual(await comprobarReconocimiento(db(r),'abc',()=>true),{estado:'no-verificable'});
});
test('referencia inválida no accede a Firestore',async()=>{
 assert.deepEqual(await comprobarReconocimiento({},'../abc',()=>true),{estado:'no-verificable'});
});
