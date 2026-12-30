import test from 'node:test';
import assert from 'node:assert/strict';
import { permitirRutaClubEnPiloto } from '../server/acceso-registro-pendiente.js';
import { esAltaPendiente } from '../src/registro-familiar.js';

const id='alta_'+'a'.repeat(64), identity={uid:'uid1',email:'familia@example.com',email_verified:true};
const perfil={authUid:'uid1',correo:'Familia@example.com',rol:'Jugador'};
const doc=(id,p=perfil)=>({id,data:()=>p});
function db(docs){return {collection(n){assert.equal(n,'perfiles');return {where(k,op,uid){assert.deepEqual([k,op,uid],['authUid','==','uid1']);return {limit(n){assert.equal(n,101);return {get:async()=>({docs})};}};}};}};}
test('solo detecta identificadores de altas seguras',()=>{assert.equal(esAltaPendiente(id),true);assert.equal(esAltaPendiente('alta_1'),false);assert.equal(esAltaPendiente(undefined),false);});
test('cuenta nueva verificada y varias fichas pendientes no abren rutas del club',async()=>{assert.equal(await permitirRutaClubEnPiloto(db([doc(id),doc('alta_'+'b'.repeat(64))]),identity),false);});
test('cuenta sin ficha o sin verificar permanece bloqueada',async()=>{assert.equal(await permitirRutaClubEnPiloto(db([]),identity),false);assert.equal(await permitirRutaClubEnPiloto(null,{...identity,email_verified:false}),false);});
test('preserva cuentas históricas coherentes, incluso con una nueva ficha pendiente',async()=>{assert.equal(await permitirRutaClubEnPiloto(db([doc('antigua'),doc(id)]),identity),true);});
test('rechaza fichas históricas ajenas, de gestión o de reserva',async()=>{for(const p of [{...perfil,authUid:'otro'},{...perfil,correo:'otro@example.com'},{...perfil,rol:'Directiva'},{...perfil,gestionProfileId:'directiva'},{...perfil,esReservaDirectiva:true}])assert.equal(await permitirRutaClubEnPiloto(db([doc('antigua',p)]),identity),false);});
test('limita la consulta y no autoriza la cuenta compartida sin verificación',async()=>{assert.equal(await permitirRutaClubEnPiloto(db(Array(101).fill(doc('antigua'))),identity),false);assert.equal(await permitirRutaClubEnPiloto(null,{email:'texterdgc@gmail.com',uid:'x',email_verified:false}),false);assert.equal(await permitirRutaClubEnPiloto(null,{email:'texterdgc@gmail.com',uid:'x',email_verified:true}),true);});
