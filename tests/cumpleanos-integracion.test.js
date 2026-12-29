import test from 'node:test';
import assert from 'node:assert/strict';
import {guardarFelicitacionCompanero} from '../server/cumpleanos-companeros.js';
import {felicitarDesdeGestion} from '../server/felicitar-desde-gestion.js';
import {listarCumpleanosGestion} from '../server/listado-cumpleanos-gestion.js';
import {moderarFelicitacion} from '../server/moderacion-cumpleanos.js';
import {agradecerCumpleanos} from '../server/agradecimientos-cumpleanos.js';
const ahora=new Date('2026-12-28T12:00:00Z');
function mock(cambios={}){
 const datos=new Map(Object.entries({
 'perfiles/a':{rol:'Jugador',authUid:'uid-a'},
 'perfiles/b':{rol:'Jugador',authUid:'uid-b',consentimientoCumpleanos:true},
 'fechas_nacimiento_privadas/b':{authUid:'uid-b',fechaNacimiento:'1990-12-28'},
 'gestion_seguridad/perfiles':{credenciales:{directiva:{mustChangePassword:false,sessionVersion:1}}},
 'gestion_seguridad/nacimiento_dani':{fechaNacimiento:'1990-12-28',consentimientoCumpleanos:true},
 ...cambios}));
 const snap=k=>({exists:datos.has(k),data:()=>datos.get(k)});
 const db={collection:c=>({doc:id=>({key:c+'/'+id,get:async()=>snap(c+'/'+id)})}),runTransaction:async fn=>fn({get:async r=>snap(r.key),create:(r,d)=>datos.set(r.key,d),update:(r,d)=>datos.set(r.key,{...datos.get(r.key),...d})})};
 return {db,datos};
}
const enviar=(db,c={})=>guardarFelicitacionCompanero(db,{emisor:'a',destinatario:'b',authUid:'uid-a',...c},ahora);
const gestion=(db,c={},s={})=>felicitarDesdeGestion(db,{profileId:'directiva',sessionVersion:1,...s},{destinatario:'b',...c},ahora);
test('jugador autorizado envía',async()=>assert.equal((await enviar(mock().db)).ok,true));
test('jugador no puede suplantar otro UID',async()=>assert.equal((await enviar(mock().db,{authUid:'otro'})).ok,false));
test('jugador sin UID no envía',async()=>assert.equal((await enviar(mock().db,{authUid:null})).ok,false));
test('jugador no se felicita a sí mismo',async()=>assert.equal((await enviar(mock().db,{destinatario:'a'})).ok,false));
test('jugador no felicita fuera de fecha',async()=>assert.equal((await enviar(mock({'fechas_nacimiento_privadas/b':{authUid:'uid-b',fechaNacimiento:'1990-12-27'}}).db)).ok,false));
test('jugador respeta consentimiento retirado',async()=>assert.equal((await enviar(mock({'perfiles/b':{rol:'Jugador',authUid:'uid-b',consentimientoCumpleanos:false}}).db)).ok,false));
test('duplicado no crea otra felicitación',async()=>{const {db,datos}=mock();await enviar(db);assert.equal((await enviar(db)).duplicada,true);assert.equal([...datos.keys()].filter(k=>k.startsWith('felicitaciones_cumpleanos/')).length,1);});
test('mensaje personal queda pendiente',async()=>assert.equal((await enviar(mock().db,{mensaje:'Felicidades'})).estado,'pendiente_moderacion'));
test('jugador felicita a gestión autorizada',async()=>assert.equal((await enviar(mock().db,{destinatario:'gestion:dani'})).ok,true));
test('gestión desconocida no recibe',async()=>assert.equal((await enviar(mock().db,{destinatario:'gestion:otro'})).ok,false));
test('gestión con fecha malformada no recibe',async()=>assert.equal((await enviar(mock({'gestion_seguridad/nacimiento_dani':{fechaNacimiento:123,consentimientoCumpleanos:true}}).db,{destinatario:'gestion:dani'})).ok,false));
test('gestión autorizada felicita jugador',async()=>assert.equal((await gestion(mock().db)).ok,true));
test('gestión con sesión antigua no envía',async()=>assert.equal((await gestion(mock().db,{}, {sessionVersion:0})).ok,false));
test('gestión con cambio de contraseña pendiente no envía',async()=>assert.equal((await gestion(mock({'gestion_seguridad/perfiles':{credenciales:{directiva:{mustChangePassword:true,sessionVersion:1}}}}).db)).ok,false));
test('gestión felicita a otro perfil de gestión',async()=>assert.equal((await gestion(mock().db,{destinatario:'gestion:dani'})).ok,true));
test('gestión no se felicita a sí misma',async()=>assert.equal((await gestion(mock().db,{destinatario:'gestion:directiva'})).ok,false));
test('listado omite fecha de nacimiento malformada',async()=>assert.deepEqual(await listarCumpleanosGestion(mock({'gestion_seguridad/nacimiento_dani':{fechaNacimiento:123,consentimientoCumpleanos:true}}).db,ahora),[]));
test('moderación rechaza perfil no autorizado',async()=>assert.equal((await moderarFelicitacion(mock().db,{id:'a'.repeat(64),decision:'visible',moderador:'dani'})).ok,false));
test('moderación rechaza identificador incorrecto',async()=>assert.equal((await moderarFelicitacion(mock().db,{id:'a',decision:'visible',moderador:'directiva'})).ok,false));
test('agradecimiento rechaza destinatario ambiguo',async()=>assert.equal((await agradecerCumpleanos(mock().db,' a','2026-12-28')).ok,false));

test('destinatario inexistente',async()=>assert.equal((await enviar(mock().db,{destinatario:'inexistente'})).ok,false));
test('emisor inexistente',async()=>assert.equal((await enviar(mock().db,{emisor:'inexistente'})).ok,false));
test('emisor con rol incorrecto',async()=>assert.equal((await enviar(mock({'perfiles/a':{rol:'Otro',authUid:'uid-a'}}).db)).ok,false));
test('destinatario con rol incorrecto',async()=>assert.equal((await enviar(mock({'perfiles/b':{rol:'Otro',authUid:'uid-b',consentimientoCumpleanos:true}}).db)).ok,false));
test('destinatario sin fecha privada',async()=>assert.equal((await enviar(mock({'fechas_nacimiento_privadas/b':null}).db)).ok,false));
test('gestión sin credenciales',async()=>assert.equal((await gestion(mock({'gestion_seguridad/perfiles':{}}).db)).ok,false));
test('gestión con perfil desconocido',async()=>assert.equal((await gestion(mock().db,{}, {profileId:'otro'})).ok,false));
test('gestión con destinatario inexistente',async()=>assert.equal((await gestion(mock().db,{destinatario:'otro'})).ok,false));
test('gestión respeta consentimiento retirado',async()=>assert.equal((await gestion(mock({'perfiles/b':{rol:'Jugador',authUid:'uid-b',consentimientoCumpleanos:false}}).db)).ok,false));
test('gestión no felicita fuera de fecha',async()=>assert.equal((await gestion(mock({'fechas_nacimiento_privadas/b':{authUid:'uid-b',fechaNacimiento:'1990-12-27'}}).db)).ok,false));
test('gestión duplicada no crea otro registro',async()=>{const {db,datos}=mock();await gestion(db);assert.equal((await gestion(db)).duplicada,true);assert.equal([...datos.keys()].filter(k=>k.startsWith('felicitaciones_cumpleanos/')).length,1);});
test('gestión mensaje personal pendiente',async()=>assert.equal((await gestion(mock().db,{mensaje:'Felicidades'})).estado,'pendiente_moderacion'));
test('moderación rechaza decisión desconocida',async()=>assert.equal((await moderarFelicitacion(mock().db,{id:'a'.repeat(64),decision:'otro',moderador:'directiva'})).ok,false));
test('moderación rechaza documento inexistente',async()=>assert.equal((await moderarFelicitacion(mock().db,{id:'a'.repeat(64),decision:'visible',moderador:'directiva'})).ok,false));
test('agradecimiento rechaza fecha imposible',async()=>assert.equal((await agradecerCumpleanos(mock().db,'a','2026-02-30')).ok,false));

test('jugador rechaza titularidad privada incoherente',async()=>assert.equal((await enviar(mock({'fechas_nacimiento_privadas/b':{authUid:'otro',fechaNacimiento:'1990-12-28'}}).db)).ok,false));
test('gestión rechaza titularidad privada incoherente',async()=>assert.equal((await gestion(mock({'fechas_nacimiento_privadas/b':{authUid:'otro',fechaNacimiento:'1990-12-28'}}).db)).ok,false));
test('gestión rechaza destinatario sin UID',async()=>assert.equal((await gestion(mock({'perfiles/b':{rol:'Jugador',consentimientoCumpleanos:true}}).db)).ok,false));

import {listarCumpleanosVisibles} from '../server/listado-cumpleanos-altamira.js';
import {listarCalendarioCumpleanos,fotoCalendarioAutorizada} from '../server/calendario-cumpleanos.js';
function mockListados(cambios={},antesDeTransaccion=()=>{}){
 const datos=new Map(Object.entries({
 'perfiles/adulto':{rol:'Jugador',authUid:'uid-adulto',nombre:'Adulto ficticio',categoria:'Juvenil',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true},
 'fechas_nacimiento_privadas/adulto':{authUid:'uid-adulto',fechaNacimiento:'1990-12-28'},
 'perfiles/otroDia':{rol:'Jugador',authUid:'uid-otro',nombre:'Otro día',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true},
 'fechas_nacimiento_privadas/otroDia':{authUid:'uid-otro',fechaNacimiento:'1990-01-03'},
 'perfiles/sinVinculo':{rol:'Jugador',authUid:'uid-distinto',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true},
 'fechas_nacimiento_privadas/sinVinculo':{authUid:'uid-anterior',fechaNacimiento:'1990-12-28'},
 'gestion_seguridad/nacimiento_dani':{fechaNacimiento:'1990-12-28',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true},
 ...cambios}));
 const snap=k=>({id:k.split('/').at(-1),exists:datos.has(k),data:()=>datos.get(k)});
 const collection=c=>({doc:id=>({key:c+'/'+id,get:async()=>snap(c+'/'+id),collection:n=>collection(c+'/'+id+'/'+n)}),where:(campo,op,v)=>({limit:n=>({get:async()=>({docs:[...datos.keys()].filter(k=>k.startsWith(c+'/')&&k.split('/').length===c.split('/').length+1&&datos.get(k)?.[campo]===v).slice(0,n).map(snap)})})})});
 const db={collection,getAll:async(...refs)=>refs.map(r=>snap(r.key)),runTransaction:async fn=>{antesDeTransaccion(datos);return fn({get:async r=>snap(r.key)});}};
 return {db,datos};
}
test('protagonistas vincula jugador y gestión sin publicar fecha o edad',async()=>{
 const lista=await listarCumpleanosVisibles(mockListados().db,ahora);
 assert.deepEqual(lista.map(p=>p.id).sort(),['adulto','gestion:dani']);
 for(const p of lista){assert.equal('fechaNacimiento' in p,false);assert.equal('edad' in p,false);}
});
test('protagonistas no publica tras retirar consentimiento durante consulta',async()=>{
 const {db}=mockListados({},datos=>{datos.get('perfiles/adulto').consentimientoCumpleanos=false;});
 const lista=await listarCumpleanosVisibles(db,ahora);
 assert.equal(lista.some(p=>p.id==='adulto'),false);
});
test('protagonistas no publica si cambia la titularidad durante consulta',async()=>{
 const {db}=mockListados({},datos=>{datos.get('perfiles/adulto').authUid='nuevo';});
 assert.equal((await listarCumpleanosVisibles(db,ahora)).some(p=>p.id==='adulto'),false);
});
test('calendario incorpora próximas fechas autorizadas sin año ni edad',async()=>{
 const lista=await listarCalendarioCumpleanos(mockListados().db,ahora);
 assert.deepEqual(lista.map(p=>[p.id,p.mesDia]),[['otroDia','01-03'],['adulto','12-28'],['gestion:dani','12-28']]);
 for(const p of lista){assert.equal('fechaNacimiento' in p,false);assert.equal('edad' in p,false);}
});
test('calendario y fotografía respetan retirada del permiso independiente',async()=>{
 const {db}=mockListados({'perfiles/adulto':{rol:'Jugador',authUid:'uid-adulto',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:false}});
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
 assert.equal(await fotoCalendarioAutorizada(db,'adulto',ahora),null);
});
test('calendario no publica menores sin permiso familiar específico',async()=>{
 const {db}=mockListados({'fechas_nacimiento_privadas/adulto':{authUid:'uid-adulto',fechaNacimiento:'2015-12-28'}});
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
});

test('calendario omite cambios de consentimiento concurrentes',async()=>{
 const {db}=mockListados({},datos=>{datos.get('perfiles/adulto').consentimientoCalendarioCumpleanos=false;});
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
});
test('calendario no publica si cambia la titularidad antes de responder',async()=>{
 const {db}=mockListados({},datos=>{datos.get('perfiles/adulto').authUid='nuevo';});
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
});

test('contrato de adulto firmado por titular habilita ambos listados, salvo retirada o caducidad',async()=>{
 const perfil={rol:'Jugador',authUid:'uid-adulto',nombre:'Adulto ficticio',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true,celebraContratoAdulto:true};
 const fecha={authUid:'uid-adulto',fechaNacimiento:'1990-12-28',fechaVerificada:'1990-12-28'};
 const base={authUid:'uid-adulto',fechaNacimientoVerificada:fecha.fechaNacimiento,estado:'vigente',origen:'contrato_papel_club',firmante:'titular_adulto',registradoPor:'directiva',evidenciaVerificada:true,fechaConsentimiento:'2026-01-01',fechaConfirmacionContrato:'2026-01-01',fechaCaducidad:'2027-01-01'};
 const {db,datos}=mockListados({'perfiles/adulto':perfil,'fechas_nacimiento_privadas/adulto':fecha,'autorizaciones_cumpleanos_privadas/adulto':{...base,finalidad:'felicitaciones_cumpleanos'},'autorizaciones_calendario_cumpleanos_privadas/adulto':{...base,finalidad:'calendario_cumpleanos'}});
 assert.equal((await listarCumpleanosVisibles(db,ahora)).some(p=>p.id==='adulto'),true);
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),true);
 datos.get('perfiles/adulto').consentimientoCalendarioCumpleanos=false;
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
 assert.equal((await listarCumpleanosVisibles(db,ahora)).some(p=>p.id==='adulto'),true);
 datos.get('perfiles/adulto').consentimientoCalendarioCumpleanos=true;
 datos.get('autorizaciones_calendario_cumpleanos_privadas/adulto').fechaCaducidad='2026-12-27';
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
});


test('calendario incorpora adultos por defecto sin inventar consentimiento, y conserva retiradas',async()=>{
 const perfil={rol:'Jugador',authUid:'uid-adulto',nombre:'Adulto ficticio'};
 const {db,datos}=mockListados({'perfiles/adulto':perfil});
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),true);
 assert.equal(datos.get('perfiles/adulto').consentimientoCalendarioCumpleanos,undefined);
 assert.equal(await fotoCalendarioAutorizada(db,'adulto',ahora),null);
 datos.get('perfiles/adulto').consentimientoCalendarioCumpleanos=false;
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
 delete datos.get('perfiles/adulto').consentimientoCalendarioCumpleanos;
 datos.set('autorizaciones_calendario_cumpleanos_privadas/adulto',{estado:'revocado'});
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
 datos.delete('autorizaciones_calendario_cumpleanos_privadas/adulto');
 datos.get('fechas_nacimiento_privadas/adulto').fechaNacimiento='2012-12-29';
 assert.equal((await listarCalendarioCumpleanos(db,ahora)).some(p=>p.id==='adulto'),false);
});
