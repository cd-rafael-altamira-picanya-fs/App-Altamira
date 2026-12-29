import test from 'node:test';
import assert from 'node:assert/strict';
import {fichasPropiasPorId,autenticarAlta,reenviarVerificacionCuenta} from '../src/registro-familiar.js';
import {prepararAltaJugador,candidatoAlta,guardarAltaJugador} from '../server/alta-jugador.js';
const usuario={uid:'a',email:'familia@example.com',emailVerified:true};
const identity={...usuario,email_verified:true,firebase:{sign_in_provider:'password'}};
const datos={nombre:'Ana Sol',telefono:'600000000',fechaNacimiento:'2010-01-01'};
const alta=prepararAltaJugador(identity,datos,new Date('2026-12-29'));
const p={authUid:'a',correo:usuario.email,rol:'Jugador',nombre:'Ana Sol'};
const doc=(id,p)=>({id,data:()=>p});
test('cada ficha autorizada conserva su id aunque coincidan datos deportivos',()=>{
 const a={...p,id:'a1',categoria:'Juvenil',dorsal:'9'},b={...a,id:'a2'};
 assert.deepEqual(fichasPropiasPorId([a,b,{...a,id:'otro',authUid:'x'},{...a,id:'gestion',gestionProfileId:'directiva'}],usuario).map(x=>x.id),['a1','a2']);
 assert.deepEqual(fichasPropiasPorId([a,a,b],usuario).map(x=>x.id),['a2']);
});
test('modo cuenta existente no intenta crear otra cuenta',async()=>{
 const llamadas=[];
 const c=await autenticarAlta({correo:usuario.email,clave:'Prueba123',existente:true,crear:async()=>assert.fail('no crear'),entrar:async()=>{llamadas.push('entrar');return {user:usuario};},recargar:async()=>llamadas.push('recargar')});
 assert.equal(c.user.uid,'a');assert.deepEqual(llamadas,['entrar','recargar']);
});
test('alta ordinaria recupera cuenta existente solo con credenciales correctas',async()=>{
 const error=Object.assign(new Error(),{code:'auth/email-already-in-use'});
 const c=await autenticarAlta({existente:false,crear:async()=>{throw error;},entrar:async()=>({user:usuario}),recargar:async()=>{}});
 assert.equal(c.user.uid,'a');
 await assert.rejects(autenticarAlta({existente:false,crear:async()=>{throw new Error('red');},entrar:async()=>assert.fail('no entrar')}),/red/);
});
test('reenvío no manda correo si ya está verificado y siempre cierra sesión temporal',async()=>{
 let cierres=0,envios=0;
 const opt={entrar:async()=>({user:{...usuario,emailVerified:false}}),recargar:async()=>{},enviar:async()=>envios++,salir:async()=>cierres++};
 assert.equal(await reenviarVerificacionCuenta(opt),'solicitado');assert.equal(envios,1);
 assert.equal(await reenviarVerificacionCuenta({...opt,entrar:async()=>({user:usuario})}),'verificado');assert.equal(envios,1);
 await assert.rejects(reenviarVerificacionCuenta({...opt,enviar:async()=>{throw new Error('límite');}}),/límite/);
 assert.equal(cierres,3);
});
test('mismo correo verificado permite nombres diferentes, sin duplicar la misma ficha',()=>{
 assert.equal(candidatoAlta([doc(alta.id,p)],alta).existente.id,alta.id);
 const nueva=prepararAltaJugador(identity,{...datos,nombre:'Luis Sol'},new Date('2026-12-29'));
 assert.notEqual(nueva.id,alta.id);assert.equal(candidatoAlta([doc(alta.id,p)],nueva).existente,null);
 assert.equal(candidatoAlta([doc(alta.id,p)],{...nueva,verificada:false}).error,'verificar');
 const otra=prepararAltaJugador({...identity,uid:'b',email:'otra@example.com'},datos,new Date('2026-12-29'));assert.notEqual(otra.id,alta.id);
});
test('límite conserva reintento de ficha existente y rechaza cuenta incoherente',()=>{
 const lista=[doc(alta.id,p),...Array.from({length:19},(_,i)=>doc('p'+i,{...p,nombre:'Jugador '+i}))];
 assert.equal(candidatoAlta(lista,alta).existente.id,alta.id);
 assert.equal(candidatoAlta(lista,{...alta,nombre:'Jugador nuevo'}).error,'limite');
 assert.equal(candidatoAlta([doc('p',{...p,correo:'otro@example.com'})],alta).error,'conflicto');
});
test('dos altas con la misma cuenta guardan dos fichas, repetir no crea otras',async()=>{
 const mapa=new Map();
 const db={collection:c=>({doc:id=>({c,id}),where:()=>({limit:()=>({c,query:true})})}),runTransaction:async fn=>fn({get:async r=>{
 if(r.query)return {docs:[...mapa].filter(([k,v])=>k.startsWith('perfiles/')&&v.authUid==='a').map(([k,v])=>doc(k.split('/')[1],v))};
 const v=mapa.get(r.c+'/'+r.id);return {exists:!!v,data:()=>v};
 },create:(r,v)=>{assert.ok(!mapa.has(r.c+'/'+r.id));mapa.set(r.c+'/'+r.id,v);}})};
 const otro=prepararAltaJugador(identity,{...datos,nombre:'Luis Sol'},new Date('2026-12-29'));
 assert.equal((await guardarAltaJugador(db,alta,()=>1)).existente,false);
 assert.equal((await guardarAltaJugador(db,otro,()=>1)).existente,false);
 assert.equal((await guardarAltaJugador(db,alta,()=>1)).existente,true);
 assert.equal(mapa.size,4);
});
