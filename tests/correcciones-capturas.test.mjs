import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fechaIsoValida,nacimientoValido} from '../src/fecha-altamira.js';
import {proyectoAltaPruebas,prepararAltaJugador,candidatoAlta,guardarAltaJugador} from '../server/alta-jugador.js';
const ahora=new Date('2026-12-23T12:00:00Z');
const identidad={uid:'uid-test',email:'ejemplo@example.test',email_verified:true,firebase:{sign_in_provider:'password'}};
const datos={nombre:'Persona de Prueba',telefono:'600000000',fechaNacimiento:'2010-03-01'};
test('fechas reales, límites y bisiestos',()=>{
 assert.equal(fechaIsoValida('2024-02-29'),true);assert.equal(fechaIsoValida('2025-02-29'),false);
 assert.equal(fechaIsoValida('2026-12-24',undefined,'2026-12-23'),false);
 assert.equal(fechaIsoValida('0000-01-01'),false);
 assert.equal(nacimientoValido('2026-12-24',ahora),false);
 assert.equal(nacimientoValido('1900-01-01',ahora),false);
 assert.equal(nacimientoValido('2010-03-01',ahora),true);
});
test('el alta solo se abre en una preview realmente aislada y con el mismo proyecto',()=>{
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',VITE_ALTAMIRA_FIREBASE_AISLADO:'true',VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:'club-produccion',VITE_ALTAMIRA_FIREBASE_PRUEBAS_PROJECT_ID:'altamira-pruebas',VITE_FIREBASE_PROJECT_ID:'altamira-pruebas',VITE_FIREBASE_API_KEY:'test',VITE_FIREBASE_AUTH_DOMAIN:'altamira-pruebas.firebaseapp.com',VITE_FIREBASE_STORAGE_BUCKET:'altamira-pruebas.firebasestorage.app',VITE_FIREBASE_MESSAGING_SENDER_ID:'123',VITE_FIREBASE_APP_ID:'1:123:web:abc',FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:'altamira-pruebas'})};
 assert.equal(proyectoAltaPruebas(env),'altamira-pruebas');
 for(const cambio of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{VITE_ALTAMIRA_FIREBASE_AISLADO:'false'},{FIREBASE_SERVICE_ACCOUNT:'{"project_id":"club-produccion"}'},{VITE_FIREBASE_PROJECT_ID:'club-produccion'}])assert.equal(proyectoAltaPruebas({...env,...cambio}),null);
});
test('UID y correo del token, nunca del cuerpo; no se aceptan fechas inválidas ni gestión',()=>{
 const alta=prepararAltaJugador(identidad,{...datos,role:'Directiva',uid:'victima',correo:'otro@test.invalid'},ahora);
 assert.equal(alta.uid,identidad.uid);assert.equal(alta.correo,identidad.email);assert.equal(alta.rol,undefined);
 assert.equal(alta.id,prepararAltaJugador(identidad,{...datos,nombre:' persona de prueba '},ahora).id);
 assert.equal(prepararAltaJugador({...identidad,email:'texterdgc@gmail.com'},datos,ahora).error,'identidad');
 assert.equal(prepararAltaJugador(identidad,{...datos,fechaNacimiento:'2026-12-24'},ahora).error,'datos');
});
test('una ficha por alta, sin reutilizar perfiles ajenos ni de gestión',()=>{
 const alta=prepararAltaJugador(identidad,datos,ahora);
 const d=(id,data)=>({id,data:()=>data});
 const p={authUid:alta.uid,correo:alta.correo,nombre:alta.nombre,rol:'Jugador'};
 assert.equal(candidatoAlta([d('original',p)],alta).existente.id,'original');
 assert.equal(candidatoAlta([d('original',p),d('duplicado',p)],alta).error,'conflicto');
 assert.equal(candidatoAlta([d('original',{...p,rol:'Directiva'})],alta).error,'conflicto');
 assert.equal(candidatoAlta([d('original',p)],{...alta,verificada:false}).error,'conflicto');
});
test('transacción idempotente: ambos documentos o ninguno, no modifica ficha existente ni fechas distintas',async()=>{
 const store=new Map(), operaciones=[];
 const db={collection(name){return {doc:id=>name+'/'+id,where:()=>({limit:()=>({query:name})})}},runTransaction:async fn=>fn({get:async r=>r.query?{docs:[...store].filter(([k,v])=>k.startsWith('perfiles/')&&v.authUid===identidad.uid).map(([k,v])=>({id:k.split('/')[1],data:()=>v}))}:{exists:store.has(r),data:()=>store.get(r)},create:(ref,data)=>{assert.ok(!store.has(ref));store.set(ref,data);operaciones.push(ref);}})};
 const alta=prepararAltaJugador(identidad,datos,ahora);
 assert.equal((await guardarAltaJugador(db,alta,()=>ahora)).ok,true);
 assert.equal(operaciones.length,2);
 assert.equal(store.get('perfiles/'+alta.id).rol,'Jugador');
 assert.equal(store.get('perfiles/'+alta.id).fechaNacimiento,undefined);
 assert.equal((await guardarAltaJugador(db,alta,()=>ahora)).existente,true);
 assert.equal(operaciones.length,2);
 assert.equal((await guardarAltaJugador(db,{...alta,fechaNacimiento:'2010-03-02'},()=>ahora)).error,'conflicto_fecha');
 assert.equal(operaciones.length,2);
});
test('inscripción exitosa no muestra formulario reiniciado y dropdown se abre en el dialog activo',()=>{
 const ins=readFileSync(new URL('../src/InscripcionesPublicas.jsx',import.meta.url),'utf8'),sel=readFileSync(new URL('../src/components/ClubSelect.jsx',import.meta.url),'utf8');
 assert.match(ins,/if\(recibida\)return/);assert.match(ins,/if\(envioRef.current\|\|recibida\)return/);assert.match(ins,/type==='date'\?<ClubDate/);
 assert.match(sel,/closest\('dialog\[open\]'\)/);assert.match(sel,/popup.showPopover\(\)/);
});
