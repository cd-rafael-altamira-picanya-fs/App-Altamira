import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emitirConfirmacionComunica,verificarConfirmacionComunica} from '../server/comunica-confirmacion.js';
import {reservarEnvioComunica,finalizarEnvioComunica} from '../server/comunica-registro-envios.js';
import {ejecutarEnvioComunica} from '../server/comunica-ejecutar-envio.js';
import {accesoGmailComunica} from '../server/comunica-acceso-gmail.js';
const base={secret:'x'.repeat(40),actorUid:'actor',perfilId:'directiva',alcance:'club',correos:['a@example.org','b@example.org'],asunto:'Club',texto:'Mensaje'};
const now=1000000;
const token=()=>emitirConfirmacionComunica(base,now).confirmacion;
test('01 firma válida',()=>assert.ok(verificarConfirmacionComunica(base,token(),now)));
test('02 caducidad',()=>assert.equal(verificarConfirmacionComunica(base,token(),now+120000),null));
test('03 alteración firma',()=>assert.equal(verificarConfirmacionComunica(base,token()+'x',now),null));
for(const [i,patch] of [{actorUid:'otro'},{perfilId:'dani'},{asunto:'Otro'},{texto:'Otro'},{correos:['c@example.org']},{alcance:'categoria',categoria:'Valenta'},{secret:'y'.repeat(40)}].entries())test(String(i+4).padStart(2,'0')+' cambio vinculado',()=>assert.equal(verificarConfirmacionComunica({...base,...patch},token(),now),null));
test('11 orden de correos indiferente',()=>assert.ok(verificarConfirmacionComunica({...base,correos:[...base.correos].reverse()},token(),now)));
test('12 secreto insuficiente',()=>assert.throws(()=>emitirConfirmacionComunica({...base,secret:'x'},now)));
test('13 categoría inválida',()=>assert.throws(()=>emitirConfirmacionComunica({...base,alcance:'categoria',categoria:'Otra'},now)));
test('14 destinatario inválido',()=>assert.throws(()=>emitirConfirmacionComunica({...base,alcance:'individual',destinatario:'../x'},now)));
test('15 confirmaciones distintas',()=>assert.notEqual(token(),token()));
function memoria(){
 const docs=new Map();
 return {docs,collection:()=>({doc:id=>id}),runTransaction:async fn=>fn({get:async id=>({exists:docs.has(id),data:()=>docs.get(id)}),create:(id,d)=>docs.set(id,d),delete:id=>docs.delete(id),update:(id,d)=>docs.set(id,{...docs.get(id),...d})})};
}
const reserva={operacionId:'a'.repeat(32),actorUid:'actor',huella:'b'.repeat(64),previstos:2};
const resultado={previstos:2,enviados:2,rechazados:0,inciertos:0,noIntentados:0};
test('16 reserva nueva',async()=>assert.equal((await reservarEnvioComunica({...reserva,db:memoria()})).reservado,true));
test('17 reserva repetida',async()=>{const db=memoria();await reservarEnvioComunica({...reserva,db});assert.equal((await reservarEnvioComunica({...reserva,db})).reservado,false)});
test('18 resultado completo',async()=>{const db=memoria();await reservarEnvioComunica({...reserva,db});assert.equal((await finalizarEnvioComunica({...reserva,db,resultado})).estado,'completo')});
test('19 resultado incoherente',async()=>await assert.rejects(finalizarEnvioComunica({...reserva,db:memoria(),resultado:{...resultado,enviados:3}})));
test('20 actor incorrecto',async()=>{const db=memoria();await reservarEnvioComunica({...reserva,db});await assert.rejects(finalizarEnvioComunica({...reserva,db,resultado,actorUid:'otro'}))});
test('21 resultado sin reserva',async()=>await assert.rejects(finalizarEnvioComunica({...reserva,db:memoria(),resultado})));
test('22 producción bloqueada',async()=>await assert.rejects(ejecutarEnvioComunica({env:{VERCEL_ENV:'production'}})));
const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',COMUNICA_ENVIO_HABILITADO:'true'};
const envio={...base,env,operacionId:reserva.operacionId,accessToken:'simulado',autorizado:true};
test('23 confirmación obligatoria',async()=>await assert.rejects(ejecutarEnvioComunica({...envio,autorizado:false})));
test('24 envío deshabilitado',async()=>await assert.rejects(ejecutarEnvioComunica({...envio,env:{...env,COMUNICA_ENVIO_HABILITADO:'false'}})));
test('25 integración simulada',async()=>{const r=await ejecutarEnvioComunica({...envio,db:memoria(),fetchImpl:async()=>({ok:true,json:async()=>({id:'simulado'})})});assert.equal(r.estado,'completo');assert.equal(r.resultado.enviados,2)});
test('26 no repetir envío',async()=>{const db=memoria();let n=0;const args={...envio,db,fetchImpl:async()=>{n++;return {ok:true,json:async()=>({id:'simulado'})}}};await ejecutarEnvioComunica(args);assert.equal((await ejecutarEnvioComunica(args)).estado,'duplicado');assert.equal(n,2)});
test('27 resultado incierto',async()=>{const r=await ejecutarEnvioComunica({...envio,db:memoria(),fetchImpl:async()=>{throw Error('red')}});assert.equal(r.estado,'incierto')});
test('28 OAuth bloqueado en producción',async()=>await assert.rejects(accesoGmailComunica({env:{VERCEL_ENV:'production'}})));
test('29 OAuth sin configuración',async()=>await assert.rejects(accesoGmailComunica({env})));
test('30 OAuth sin conexión',async()=>await assert.rejects(accesoGmailComunica({env:{...env,GMAIL_OAUTH_CLIENT_ID:'simulado',GMAIL_OAUTH_CLIENT_SECRET:'simulado'},db:{collection:()=>({doc:()=>({get:async()=>({exists:false,data:()=>undefined})})})}})));

const baseHtml={...base,html:'<p>Altamira</p>'};
test('31 firma HTML válida',()=>assert.ok(verificarConfirmacionComunica(baseHtml,emitirConfirmacionComunica(baseHtml,now).confirmacion,now)));
test('32 modificación HTML invalida firma',()=>assert.equal(verificarConfirmacionComunica({...baseHtml,html:'<p>Otro</p>'},emitirConfirmacionComunica(baseHtml,now).confirmacion,now),null));
test('33 eliminar HTML invalida firma',()=>assert.equal(verificarConfirmacionComunica(base,emitirConfirmacionComunica(baseHtml,now).confirmacion,now),null));
test('34 añadir HTML invalida firma previa',()=>assert.equal(verificarConfirmacionComunica(baseHtml,token(),now),null));
test('35 HTML excesivo impide confirmación',()=>assert.throws(()=>emitirConfirmacionComunica({...baseHtml,html:'x'.repeat(100001)},now)));

import {prepararComunicado,PLANTILLAS} from '../src/altamira-comunica/plantillas.js';
for(const p of PLANTILLAS)test('Integral registro HTML '+p.id,async()=>{const c=prepararComunicado({tipo:p.id});const datos={...base,...c};const firma=emitirConfirmacionComunica(datos,now).confirmacion;const v=verificarConfirmacionComunica(datos,firma,now);assert.ok(v);const db=memoria();let n=0;const args={...envio,...c,operacionId:v.operacionId,db,fetchImpl:async()=>{n++;return {ok:true,json:async()=>({id:'simulado'})}}};const r=await ejecutarEnvioComunica(args);assert.equal(r.estado,'completo');assert.equal(db.docs.get(v.operacionId).resultado.enviados,2);assert.equal((await ejecutarEnvioComunica(args)).estado,'duplicado');assert.equal(n,2);});
for(const [nombre,patch] of [['actor',{actorUid:'otro'}],['asunto',{asunto:'Otro'}],['texto',{texto:'Otro'}],['destinatarios',{correos:['c@example.org']}],['HTML',{html:'<p>Otro</p>'}]])test('Integral firma impide cambio '+nombre,()=>{const c=prepararComunicado();const datos={...base,...c};assert.equal(verificarConfirmacionComunica({...datos,...patch},emitirConfirmacionComunica(datos,now).confirmacion,now),null);});
test('Integral fallo de registro conserva reserva',async()=>{const db=memoria();const original=db.runTransaction;let n=0;db.runTransaction=async fn=>{if(++n===2)throw Error('simulado');return original(fn);};const r=await ejecutarEnvioComunica({...envio,db,fetchImpl:async()=>({ok:true,json:async()=>({id:'simulado'})})});assert.equal(r.estado,'registro_incierto');assert.equal(db.docs.get(envio.operacionId).estado,'reservado');});
test('Integral historial no almacena contenido ni correos',async()=>{const db=memoria();await ejecutarEnvioComunica({...envio,html:'<p>Privado</p>',db,fetchImpl:async()=>({ok:true,json:async()=>({id:'simulado'})})});const d=JSON.stringify([...db.docs.values()]);assert.ok(!d.includes('a@example.org'));assert.ok(!d.includes('Privado'));assert.ok(!d.includes('Mensaje'));});

import {transportarComunica} from '../server/comunica-transporte.js';
for(const status of [400,401,403,404,429,408,500,502,503,504])test('Integral HTTP Gmail '+status,async()=>{let n=0;const r=await transportarComunica({...envio,fetchImpl:async()=>{n++;return {ok:false,status};}});assert.equal(n,1);assert.equal(r.noIntentados,1);assert.equal(r.inciertos,status>=500||status===408?1:0);assert.equal(r.rechazados,status>=500||status===408?0:1);});
for(const body of [{},{id:''},{id:123},null])test('Integral respuesta Gmail inválida '+JSON.stringify(body),async()=>{const r=await transportarComunica({...envio,fetchImpl:async()=>({ok:true,json:async()=>body})});assert.equal(r.inciertos,1);assert.equal(r.noIntentados,1);});
const oauthEnv={...env,GMAIL_OAUTH_CLIENT_ID:'simulado',GMAIL_OAUTH_CLIENT_SECRET:'simulado'};
const oauthRecord={conectado:true,refreshToken:'simulado',email:'texterdgc@gmail.com'};
const oauthDb=d=>({collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>d})})})});
for(const patch of [{conectado:false},{refreshToken:''},{email:'otro@example.org'}])test('Integral OAuth conexión inválida '+Object.keys(patch)[0],async()=>{let n=0;await assert.rejects(accesoGmailComunica({db:oauthDb({...oauthRecord,...patch}),env:oauthEnv,fetchImpl:async()=>{n++;}}));assert.equal(n,0);});
for(const body of [{access_token:'',token_type:'Bearer'},{access_token:'x',token_type:'Basic'},{access_token:'x',token_type:'Bearer',scope:'openid'},{access_token:'x\r\ny',token_type:'Bearer'}])test('Integral OAuth respuesta inválida '+JSON.stringify(body),async()=>await assert.rejects(accesoGmailComunica({db:oauthDb(oauthRecord),env:oauthEnv,fetchImpl:async()=>({ok:true,json:async()=>body})})));
test('Integral OAuth renovación simulada',async()=>assert.equal(await accesoGmailComunica({db:oauthDb(oauthRecord),env:oauthEnv,fetchImpl:async()=>({ok:true,json:async()=>({access_token:'simulado',token_type:'Bearer',scope:'https://www.googleapis.com/auth/gmail.send'})})}),'simulado'));
for(const patch of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{COMUNICA_ENVIO_HABILITADO:'false'}])test('Integral entorno bloqueado '+Object.keys(patch)[0],async()=>{let n=0;await assert.rejects(ejecutarEnvioComunica({...envio,env:{...env,...patch},db:memoria(),fetchImpl:async()=>{n++;}}));assert.equal(n,0);});

for(const [enviados,rechazados,inciertos,noIntentados,estado] of [[2,0,0,0,'completo'],[1,1,0,0,'parcial'],[1,0,1,0,'incierto'],[1,0,0,1,'parcial'],[0,1,0,1,'interrumpido'],[0,0,1,1,'incierto'],[0,0,0,2,'interrumpido'],[0,2,0,0,'interrumpido'],[0,0,2,0,'incierto'],[0,1,1,0,'incierto']])test('Integral balance de registro '+[enviados,rechazados,inciertos,noIntentados].join('/'),async()=>{const db=memoria();await reservarEnvioComunica({...reserva,db});const r=await finalizarEnvioComunica({...reserva,db,resultado:{previstos:2,enviados,rechazados,inciertos,noIntentados}});assert.equal(r.estado,estado);assert.equal(db.docs.get(reserva.operacionId).estado,estado);});
for(const patch of [{previstos:0},{previstos:3},{enviados:-1},{enviados:1.5},{rechazados:-1},{inciertos:101},{noIntentados:1},{enviados:'2'}])test('Integral registro rechaza balance '+JSON.stringify(patch),async()=>{const db=memoria();await reservarEnvioComunica({...reserva,db});await assert.rejects(finalizarEnvioComunica({...reserva,db,resultado:{...resultado,...patch}}));assert.equal(db.docs.get(reserva.operacionId).estado,'reservado');});
for(const patch of [{operacionId:'../x'},{actorUid:''},{actorUid:'x'.repeat(129)},{huella:'x'.repeat(64)},{previstos:0},{previstos:101},{previstos:1.5}])test('Integral reserva inválida '+JSON.stringify(patch),async()=>{const db=memoria();await assert.rejects(reservarEnvioComunica({...reserva,...patch,db}));assert.equal(db.docs.size,0);});

for(const [nombre,balance,permitido] of [
 ['reservado',null,false],
 ['incierto',{previstos:2,enviados:0,rechazados:0,inciertos:1,noIntentados:1},false],
 ['completo',resultado,false],
 ['parcial',{previstos:2,enviados:1,rechazados:1,inciertos:0,noIntentados:0},false],
 ['sin entrega',{previstos:2,enviados:0,rechazados:2,inciertos:0,noIntentados:0},true]
])test('Bloqueo persistente: '+nombre,async()=>{
 const db=memoria();
 await reservarEnvioComunica({...reserva,db});
 if(balance)await finalizarEnvioComunica({...reserva,db,resultado:balance});
 assert.equal((await reservarEnvioComunica({...reserva,db,operacionId:'c'.repeat(32)})).reservado,permitido);
});
