import test from 'node:test';
import assert from 'node:assert/strict';
import {proyectoAltaPruebas,prepararAltaJugador,guardarAltaJugador} from '../server/alta-jugador.js';

const real='cd-rafael-altamira-picanya-fs', piloto='altamira-pruebas';
const config=(proyecto=piloto)=>({
 VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',
 VITE_ALTAMIRA_FIREBASE_AISLADO:'true',
 VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:real,
 ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:real,
 VITE_ALTAMIRA_FIREBASE_PRUEBAS_PROJECT_ID:proyecto,
 VITE_FIREBASE_PROJECT_ID:proyecto,
 VITE_FIREBASE_API_KEY:'valor-ficticio',VITE_FIREBASE_AUTH_DOMAIN:proyecto+'.firebaseapp.com',
 VITE_FIREBASE_STORAGE_BUCKET:proyecto+'.firebasestorage.app',VITE_FIREBASE_MESSAGING_SENDER_ID:'123456789',
 VITE_FIREBASE_APP_ID:'1:123456789:web:demo',
 FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:proyecto})
});
test('la disponibilidad separa producción, otras ramas y credenciales incoherentes',()=>{
 assert.equal(proyectoAltaPruebas(config()),piloto);
 assert.equal(proyectoAltaPruebas(config(real)),null);
 for(const cambio of [
 {VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},
 {VITE_ALTAMIRA_FIREBASE_AISLADO:'false'},
 {FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:real})},
 {FIREBASE_SERVICE_ACCOUNT:'json-invalido'},
 {ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:'otro-proyecto'},
 {VITE_FIREBASE_AUTH_DOMAIN:real+'.firebaseapp.com'}
 ])assert.equal(proyectoAltaPruebas({...config(),...cambio}),null);
});
const identidad=(uid,verificada=true)=>({uid,email:uid+'@example.com',email_verified:verificada,firebase:{sign_in_provider:'password'}});
const datos={nombre:'Jugador Ficticio',telefono:'600000000',fechaNacimiento:'2010-01-01'};
const alta=(uid,cambios={},verificada=true)=>prepararAltaJugador(identidad(uid,verificada),{...datos,...cambios},new Date('2026-12-30'));
const fake=()=>{
 const mapa=new Map();
 let escrituras=0;
 const db={collection:c=>({doc:id=>({c,id}),where:(campo,op,valor)=>({limit:()=>({c,campo,valor,query:true})})}),runTransaction:async fn=>{
 const pendientes=[];
 const resultado=await fn({get:async r=>{
 if(r.query)return {docs:[...mapa].filter(([k,v])=>k.startsWith(r.c+'/')&&v[r.campo]===r.valor).map(([k,v])=>({id:k.split('/')[1],data:()=>v}))};
 const v=mapa.get(r.c+'/'+r.id);return {exists:!!v,data:()=>v};
 },create:(r,v)=>{assert.ok(!mapa.has(r.c+'/'+r.id));pendientes.push([r.c+'/'+r.id,v]);}});
 for(const [k,v] of pendientes){mapa.set(k,v);escrituras++;}
 return resultado;
 }};
 return {db,mapa,escrituras:()=>escrituras};
};
test('cuentas distintas no comparten fichas aunque coincida el nombre',async()=>{
 const {db,mapa,escrituras}=fake();
 const a=alta('familia-a'),b=alta('familia-b');
 assert.notEqual(a.id,b.id);
 for(const p of [a,b])assert.equal((await guardarAltaJugador(db,p,()=>1)).ok,true);
 assert.equal(mapa.size,4);assert.equal(escrituras(),4);
 for(const p of [a,b]){
 assert.equal(mapa.get('perfiles/'+p.id).authUid,p.uid);
 assert.equal(mapa.get('fechas_nacimiento_privadas/'+p.id).authUid,p.uid);
 assert.equal(mapa.get('perfiles/'+p.id).fechaNacimiento,undefined);
 }
});
test('una solicitud no puede asignar roles ni elegir el UID o el documento',async()=>{
 const {db,mapa}=fake();
 const a=alta('familia-a',{uid:'victima',authUid:'victima',id:'ajena',rol:'Directiva',gestionProfileId:'directiva',dorsal:9});
 assert.equal(a.uid,'familia-a');assert.notEqual(a.id,'ajena');
 assert.equal((await guardarAltaJugador(db,a,()=>1)).ok,true);
 const ficha=mapa.get('perfiles/'+a.id);
 assert.equal(ficha.rol,'Jugador');assert.equal(ficha.dorsal,'');assert.equal(ficha.gestionProfileId,undefined);
});
test('la cuenta no verificada no añade una segunda ficha; sí tras verificación',async()=>{
 const {db,escrituras}=fake();
 const a=alta('familia-a',{},false),b=alta('familia-a',{nombre:'Segundo Ficticio'},false);
 assert.equal((await guardarAltaJugador(db,a,()=>1)).ok,true);
 assert.equal((await guardarAltaJugador(db,b,()=>1)).error,'verificar');assert.equal(escrituras(),2);
 assert.equal((await guardarAltaJugador(db,{...b,verificada:true},()=>1)).ok,true);assert.equal(escrituras(),4);
});
test('una fecha privada diferente no se sobrescribe en un reintento',async()=>{
 const {db,mapa,escrituras}=fake();
 const a=alta('familia-a');
 await guardarAltaJugador(db,a,()=>1);
 assert.equal((await guardarAltaJugador(db,{...a,fechaNacimiento:'2011-01-01'},()=>2)).error,'conflicto_fecha');
 assert.equal(mapa.get('fechas_nacimiento_privadas/'+a.id).fechaNacimiento,datos.fechaNacimiento);
 assert.equal(escrituras(),2);
});
test('la identidad inválida o fecha futura no permite preparar el alta',()=>{
 assert.equal(prepararAltaJugador({...identidad('a'),firebase:{sign_in_provider:'anonymous'}},datos).error,'identidad');
 assert.equal(alta('a',{fechaNacimiento:'2027-01-01'}).error,'datos');
});
