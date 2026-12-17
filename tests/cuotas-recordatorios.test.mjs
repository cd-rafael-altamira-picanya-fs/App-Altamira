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

test('aceptación familiar requiere código, identidad propia y vigencia',async()=>{
 const {evaluarAceptacionFamiliar}=await import('../server/cuotas-recordatorios.js');
 const {createHash}=await import('node:crypto');
 const codigo='a'.repeat(48),ahora=1000;
 const c={uid:'t1',email:'tutor@example.invalid',emailVerified:true,disabled:false};
 const p={estado:'pendiente_aceptacion',authUid:'t1',jugadorUid:'p1',correo:c.email,caducaEnMs:2000,hashCodigo:createHash('sha256').update(codigo).digest('hex')};
 assert.equal(evaluarAceptacionFamiliar(p,c,codigo,ahora),true);
 assert.equal(evaluarAceptacionFamiliar(p,c,'b'.repeat(48),ahora),false);
 assert.equal(evaluarAceptacionFamiliar(p,c,codigo,2000),false);
 assert.equal(evaluarAceptacionFamiliar({...p,estado:'confirmada'},c,codigo,ahora),false);
 assert.equal(evaluarAceptacionFamiliar({...p,jugadorUid:'t1'},c,codigo,ahora),false);
 assert.equal(evaluarAceptacionFamiliar(p,{...c,emailVerified:false},codigo,ahora),false);
 assert.equal(evaluarAceptacionFamiliar(p,{...c,email:'otro@example.invalid'},codigo,ahora),false);
});

test('edad verificada distingue menores, mayores y fechas imposibles',async()=>{
 const {edadVerificadaParaCuota}=await import('../server/cuotas-recordatorios.js');
 assert.equal(edadVerificadaParaCuota('2008-12-18','2026-12-17'),17);
 assert.equal(edadVerificadaParaCuota('2008-12-17','2026-12-17'),18);
 assert.equal(edadVerificadaParaCuota('2026-02-30','2026-12-17'),null);
 assert.equal(edadVerificadaParaCuota('2027-01-01','2026-12-17'),null);
 assert.equal(edadVerificadaParaCuota('1900-01-01','2026-12-17'),null);
});
test('entorno de cuotas exige proyecto de pruebas distinto de producción',async()=>{
 const {entornoCuotasAislado}=await import('../server/cuotas-recordatorios.js');
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',ALTAMIRA_CUOTAS_FIREBASE_PRUEBAS_PROJECT_ID:'sandbox',ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:'live',VITE_ALTAMIRA_FIREBASE_AISLADO:'true',VITE_ALTAMIRA_FIREBASE_PRUEBAS_PROJECT_ID:'sandbox',VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:'live',VITE_FIREBASE_PROJECT_ID:'sandbox',VITE_FIREBASE_API_KEY:'clave-ficticia',VITE_FIREBASE_AUTH_DOMAIN:'sandbox.firebaseapp.com',VITE_FIREBASE_STORAGE_BUCKET:'sandbox.firebasestorage.app',VITE_FIREBASE_MESSAGING_SENDER_ID:'123',VITE_FIREBASE_APP_ID:'1:123:web:demo',FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:'sandbox',client_email:'demo@sandbox.iam.gserviceaccount.com',private_key:'-----BEGIN PRIVATE KEY----- ficticia'})};
 assert.equal(entornoCuotasAislado(env,'sandbox'),true);
 assert.equal(entornoCuotasAislado(env,'live'),false);
 assert.equal(entornoCuotasAislado({...env,VERCEL_ENV:'production'},'sandbox'),false);
 assert.equal(entornoCuotasAislado({...env,ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:'sandbox'},'sandbox'),false);
 assert.equal(entornoCuotasAislado({...env,ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:undefined},'sandbox'),false);
 assert.equal(entornoCuotasAislado({...env,VITE_ALTAMIRA_FIREBASE_AISLADO:'false'},'sandbox'),false);
 assert.equal(entornoCuotasAislado({...env,VITE_FIREBASE_PROJECT_ID:'otro'},'sandbox'),false);
 assert.equal(entornoCuotasAislado({...env,FIREBASE_SERVICE_ACCOUNT:'{}'},'sandbox'),false);
 const historico='cd-rafael-altamira-picanya-fs';
 assert.equal(entornoCuotasAislado({...env,ALTAMIRA_CUOTAS_FIREBASE_PRUEBAS_PROJECT_ID:historico,VITE_ALTAMIRA_FIREBASE_PRUEBAS_PROJECT_ID:historico,VITE_FIREBASE_PROJECT_ID:historico,VITE_FIREBASE_AUTH_DOMAIN:historico+'.firebaseapp.com',VITE_FIREBASE_STORAGE_BUCKET:historico+'.firebasestorage.app',FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:historico,client_email:'demo@'+historico+'.iam.gserviceaccount.com',private_key:'-----BEGIN PRIVATE KEY----- ficticia'})},historico),false);
});
test('cuota de menor sin consentimiento no consulta la cuenta del menor',async()=>{
 const {resolverDestinatarioCuota}=await import('../server/cuotas-recordatorios.js');
 const registros=new Map([['cuotas_club/q1',{archivado:false,datos:{jugadorPerfilId:'p1',jugador:'Prueba',estado:'pendiente',fecha:'2000-01-01',importe:20}}],['perfiles/p1',{rol:'Jugador',authUid:'u1',nombre:'Prueba'}],['fechas_nacimiento_privadas/p1',{authUid:'u1',fechaNacimiento:new Date().toISOString().slice(0,10),fechaVerificada:new Date().toISOString().slice(0,10)}]]);
 const ref=p=>({collection:n=>ref(p+'/'+n),doc:n=>ref(p+'/'+n),get:async()=>({data:()=>registros.get(p)})});
 const db={collection:n=>ref(n)},auth={getUser:async()=>assert.fail('No debe consultar cuenta del menor')};
 assert.equal((await resolverDestinatarioCuota(db,auth,'q1')).motivo,'requiere_representante_autorizado');
 assert.equal((await resolverDestinatarioCuota(db,auth,'q1',{permitirFamiliares:true})).motivo,'representante_no_confirmado');
});

test('programador limita cada página y evita identificadores duplicados',async()=>{
 const {procesarPaginaRecordatorios}=await import('../server/cuotas-recordatorios.js');
 const llamados=[];
 const r=await procesarPaginaRecordatorios({limite:100,listar:async(c,l)=>{assert.equal(l,5);return {candidatos:['q1','q1','q2'],revisadas:3,siguiente:'q2'}},procesar:async id=>{llamados.push(id);return {ok:id==='q1'}}});
 assert.deepEqual(llamados,['q1','q2']);assert.deepEqual(r,{revisadas:3,enviadas:1,omitidas:1,errores:0,siguiente:'q2'});
});
test('programador detiene la página en caso de error y conserva el cursor',async()=>{
 const {procesarPaginaRecordatorios}=await import('../server/cuotas-recordatorios.js');
 const llamados=[];
 const r=await procesarPaginaRecordatorios({cursor:'q0',listar:async()=>({candidatos:['q1','q2','q3'],revisadas:3,siguiente:'q3'}),procesar:async id=>{llamados.push(id);return {ok:false,error:'simulado'}}});
 assert.deepEqual(llamados,['q1']);assert.equal(r.errores,1);assert.equal(r.siguiente,'q0');
});
test('programador rechaza páginas y cursores inválidos',async()=>{
 const {procesarPaginaRecordatorios}=await import('../server/cuotas-recordatorios.js');
 const procesar=async()=>assert.fail('No debe enviar');
 await assert.rejects(procesarPaginaRecordatorios({cursor:'a/b',listar:async()=>assert.fail(),procesar}));
 await assert.rejects(procesarPaginaRecordatorios({listar:async()=>({candidatos:['a','b','c','d','e','f'],revisadas:6,siguiente:null}),procesar}));
});
test('programador exige secreto fuerte y exacto',async()=>{
 const {secretoProgramadorValido}=await import('../server/cuotas-recordatorios.js');
 const s='x'.repeat(48);
 assert.equal(secretoProgramadorValido('Bearer '+s,s),true);
 assert.equal(secretoProgramadorValido('Bearer '+s+'x',s),false);
 assert.equal(secretoProgramadorValido('Bearer corta','corta'),false);
 assert.equal(secretoProgramadorValido('Bearer '+s,undefined),false);
});

test('ejecutor externo desactivado no realiza conexiones',async()=>{
 const {ejecutarProgramadorCuotas}=await import('../scripts/programar-cuotas.mjs');
 const r=await ejecutarProgramadorCuotas({fetcher:async()=>assert.fail('No debe conectar')});
 assert.equal(r.modo,'simulacion');assert.equal(r.paginas,0);
});
test('ejecutor externo pagina únicamente en la URL de pruebas y no sigue redirecciones',async()=>{
 const {ejecutarProgramadorCuotas}=await import('../scripts/programar-cuotas.mjs');
 const llamadas=[];
 const r=await ejecutarProgramadorCuotas({env:{ALTAMIRA_CUOTAS_EJECUTOR_HABILITADO:'true',ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET:'x'.repeat(48)},fetcher:async(url,opt)=>{
   assert.equal(url,'https://app-altamira-fuj8-git-pruebas-app-altamira.vercel.app/api/send-aviso');assert.equal(opt.redirect,'error');
   llamadas.push(JSON.parse(opt.body).cursor);
   return {ok:true,json:async()=>({ok:true,errores:0,revisadas:1,enviadas:1,omitidas:0,siguiente:llamadas.length===1?'q1':null})};
 }});
 assert.deepEqual(llamadas,[null,'q1']);assert.equal(r.enviadas,2);assert.equal(r.siguiente,null);
});
test('ejecutor externo se detiene ante rechazo HTTP sin reintentar',async()=>{
 const {ejecutarProgramadorCuotas}=await import('../scripts/programar-cuotas.mjs');
 let llamadas=0;
 await assert.rejects(ejecutarProgramadorCuotas({env:{ALTAMIRA_CUOTAS_EJECUTOR_HABILITADO:'true',ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET:'x'.repeat(48)},fetcher:async()=>{llamadas++;return {ok:false,status:403}}}),/HTTP 403/);
 assert.equal(llamadas,1);
});
test('ejecutor externo limita el recorrido y devuelve cursor para revisión',async()=>{
 const {ejecutarProgramadorCuotas}=await import('../scripts/programar-cuotas.mjs');
 const r=await ejecutarProgramadorCuotas({maxPaginas:1,env:{ALTAMIRA_CUOTAS_EJECUTOR_HABILITADO:'true',ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET:'x'.repeat(48)},fetcher:async()=>({ok:true,json:async()=>({ok:true,errores:0,revisadas:5,enviadas:1,omitidas:4,siguiente:'q5'})})});
 assert.equal(r.paginas,1);assert.equal(r.siguiente,'q5');
});

test('integración simulada: autorización, aceptación, destino, reserva única y revocación',async()=>{
 const {prepararConfirmacionFamiliar,aceptarConfirmacionFamiliar,resolverDestinatarioCuota,reservarRecordatorioCuota}=await import('../server/cuotas-recordatorios.js');
 const {createHash}=await import('node:crypto');
 const sid='a'.repeat(64),rid='b'.repeat(20);
 const contacto={nombre:'Tutor ficticio',telefono:'000000000',relacion:'tutor_legal',verificado:true};
 const huella=createHash('sha256').update(JSON.stringify([contacto.nombre,contacto.telefono,contacto.relacion])).digest('hex');
 const solicitud={estado:'aprobada_sin_acceso',finalidad:'comunicaciones_economicas',revisionId:rid,contactoId:'principal'};
 const fecha=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const datos=new Map([
 ['perfiles/p1',{rol:'Jugador',authUid:'u1',nombre:'Jugador ficticio'}],
 ['fechas_nacimiento_privadas/p1',{authUid:'u1',fechaNacimiento:fecha,fechaVerificada:fecha}],
 ['cuotas_club/q1',{archivado:false,datos:{jugadorPerfilId:'p1',jugador:'Jugador ficticio',estado:'pendiente',fecha:'2000-01-01',importe:20}}],
 ['autorizaciones_familiares_privadas/p1/solicitudes/'+sid,solicitud],
 ['revisiones_representacion_privadas/p1/revisiones/'+rid,{estado:'revision_documental_registrada',contactoId:'principal',huellaContacto:huella}],
 ['contactos_tutores_privados/p1',contacto]
 ]);
 let secuencia=0;
 const ref=path=>({path,collection:n=>ref(path+'/'+n),doc:n=>ref(path+'/'+(n??'auto'+(++secuencia))),get:async()=>({exists:datos.has(path),data:()=>structuredClone(datos.get(path))})});
 const db={collection:n=>ref(n),runTransaction:async fn=>{
   const cambios=[];
   const tx={get:r=>r.get(),create:(r,d)=>{assert.equal(datos.has(r.path),false);cambios.push([r.path,d]);},update:(r,d)=>{assert.equal(datos.has(r.path),true);cambios.push([r.path,{...datos.get(r.path),...d}]);}};
   const resultado=await fn(tx);for(const [k,v] of cambios)datos.set(k,structuredClone(v));return resultado;
 }};
 const cuenta={uid:'t1',email:'tutor@example.invalid',emailVerified:true,disabled:false};
 const auth={getUserByEmail:async correo=>{assert.equal(correo,cuenta.email);return cuenta;},getUser:async uid=>{assert.equal(uid,'t1');return cuenta;}};
 const FieldValue={serverTimestamp:()=>123};
 const opciones={permitirFamiliares:true};
 assert.equal((await resolverDestinatarioCuota(db,auth,'q1',opciones)).ok,false);
 const invitacion=await prepararConfirmacionFamiliar(db,auth,{perfilId:'p1',solicitudId:sid,correo:cuenta.email,actorUid:'gestion',actorPerfil:'directiva'},FieldValue);
 assert.equal(invitacion.ok,true);assert.match(invitacion.codigo,/^[a-f0-9]{48}$/);
 assert.notEqual(datos.get('cuotas_destinatarios_familiares_privados/p1').hashCodigo,invitacion.codigo);
 assert.equal((await resolverDestinatarioCuota(db,auth,'q1',opciones)).ok,false);
 assert.equal((await aceptarConfirmacionFamiliar(db,auth,{perfilId:'p1',uid:'t1',codigo:'0'.repeat(48)},FieldValue)).ok,false);
 assert.equal((await aceptarConfirmacionFamiliar(db,auth,{perfilId:'p1',uid:'t1',codigo:invitacion.codigo},FieldValue)).ok,true);
 assert.equal((await aceptarConfirmacionFamiliar(db,auth,{perfilId:'p1',uid:'t1',codigo:invitacion.codigo},FieldValue)).ok,false);
 assert.deepEqual(await resolverDestinatarioCuota(db,auth,'q1',opciones),{ok:true,correo:cuenta.email});
 assert.equal((await reservarRecordatorioCuota(db,'q1','gestion',FieldValue)).ok,true);
 assert.equal((await reservarRecordatorioCuota(db,'q1','gestion',FieldValue)).motivo,'recordatorio_ya_reservado');
 solicitud.estado='revocada';
 assert.equal((await resolverDestinatarioCuota(db,auth,'q1',opciones)).ok,false);
});

test('preparación familiar admite únicamente los tres perfiles autorizados antes de consultar Auth',async()=>{
 const {prepararConfirmacionFamiliar}=await import('../server/cuotas-recordatorios.js');
 let consultas=0;
 const auth={getUserByEmail:async()=>{consultas++;return {uid:'familiar',disabled:true,emailVerified:true,email:'familiar@example.invalid'};}};
 const args={perfilId:'p1',solicitudId:'a'.repeat(64),correo:'familiar@example.invalid',actorUid:'gestion'};
 for(const actorPerfil of ['directiva','dani','sergio'])assert.deepEqual(await prepararConfirmacionFamiliar(null,auth,{...args,actorPerfil},null),{ok:false});
 assert.equal(consultas,3);
 for(const actorPerfil of ['jugador','segundo','entrenador','constructor',null])assert.deepEqual(await prepararConfirmacionFamiliar(null,auth,{...args,actorPerfil},null),{ok:false});
 assert.equal(consultas,3);
});
