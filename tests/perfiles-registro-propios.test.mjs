import test from 'node:test';
import assert from 'node:assert/strict';
import {leerPerfilesRegistroPropios} from '../server/perfiles-registro-propios.js';

const identidad={uid:'uid-test',email:'FAMILIA@example.org',email_verified:true};
const propio={authUid:'uid-test',correo:'familia@example.org',rol:'Jugador',nombre:'Jugador de prueba'};
const doc=(id,extra={})=>({id,data:()=>({...propio,...extra})});
function memoria(docs){
  const estado={consultas:0};
  return {estado,collection(name){assert.equal(name,'perfiles');estado.consultas++;return {where(campo,operador,uid){assert.deepEqual([campo,operador,uid],['authUid','==','uid-test']);return {limit(n){assert.equal(n,101);return {get:async()=>({docs})};}};}};}};
}
test('sin correo verificado no consulta Firestore',async()=>{
 const db=memoria([]);
 assert.deepEqual(await leerPerfilesRegistroPropios(db,{...identidad,email_verified:false}),{error:'verificacion'});
 assert.equal(db.estado.consultas,0);
});
test('devuelve los dos jugadores propios y nunca otros UID, email o roles',async()=>{
 const db=memoria([doc('a',{pin:'secreto',fechaNacimiento:'privada'}),doc('b',{nombre:'Segundo'}),doc('c',{authUid:'otro'}),doc('d',{correo:'otra@example.org'}),doc('e',{rol:'Directiva'}),doc('f',{gestionProfileId:'g'}),doc('g',{esReservaDirectiva:true})]);
 const {perfiles}=await leerPerfilesRegistroPropios(db,identidad);
 assert.deepEqual(perfiles.map(p=>p.id),['a','b']);
 assert.equal(perfiles[0].correo,'familia@example.org');
 assert.equal('pin' in perfiles[0],false);assert.equal('fechaNacimiento' in perfiles[0],false);
});
test('correo ausente y exceso de documentos no conceden acceso',async()=>{
 const db=memoria(Array.from({length:101},(_,i)=>doc(String(i))));
 assert.deepEqual(await leerPerfilesRegistroPropios(db,{...identidad,email:''}),{error:'verificacion'});
 assert.deepEqual(await leerPerfilesRegistroPropios(db,identidad),{error:'limite'});
});
