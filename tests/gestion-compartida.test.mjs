import test from 'node:test';
import assert from 'node:assert/strict';
import {esGestionCompartida} from '../server/gestion-compartida.js';
test('los tres perfiles designados tienen acceso idéntico',()=>{for(const id of ['directiva','dani','sergio'])assert.equal(esGestionCompartida(id),true);});
test('otros entrenadores, jugadores y valores manipulados quedan excluidos',()=>{for(const id of ['entrenador','segundo','jugador','admin','constructor','__proto__','Dani','sergio ','',null,undefined,{},['directiva']])assert.equal(esGestionCompartida(id),false);});

test('las dos rutas de gestión general aplican la misma lista de perfiles antes de consultar o modificar registros',async()=>{
  const {readFile}=await import('node:fs/promises');
  const source=await readFile(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
  for(const anchor of ["if (req.method === 'GET' && String(req.query?.tipo || '') === 'gestion-directiva')","if (req.method === 'POST' && ['guardar-registro-directiva','archivar-registro-directiva','recuperar-registro-directiva']"]){
    const i=source.indexOf(anchor);assert.ok(i>=0);const section=source.slice(i,i+1500);
    assert.match(section,/authorizeAttendance\(req, auth, true\)/);
    assert.match(section,/!esGestionCompartida\(user\.management\?\.profileId\)/);
    assert.doesNotMatch(section,/user\.management\.profileId !== 'directiva'/);
  }
});

test('inscripciones comprueba la credencial y registra el gestor individual',async()=>{
 const {readFile}=await import('node:fs/promises');
 const s=await readFile(new URL('../api/solicitudes-inscripcion-jugadores.js',import.meta.url),'utf8');
 assert.match(s,/readManagementCookie\(req,secret,\{directiva:'Directiva',dani:'Entrenador',sergio:'Entrenador'\}\)/);
 assert.match(s,/credenciales\?\.\[session\.profileId\]/);
 assert.match(s,/session\.uid!==decoded\.uid/);
 assert.equal((s.match(/actorProfileId:session\.profileId,actorRole:session\.rol/g)||[]).length,2);
 assert.match(s,/actualizadoPor:session\.profileId/);
});
test('consulta de auditoría admite los tres gestores sin omitir la comprobación de sesión',async()=>{
 const {readFile}=await import('node:fs/promises');
 const s=await readFile(new URL('../api/gestion-perfil-auth.js',import.meta.url),'utf8');
 const start=s.indexOf("if (action === 'audit-list')");
 const end=s.indexOf("if (action === 'status')",start);
 assert.ok(start>=0&&end>start);
 const route=s.slice(start,end);
 assert.match(route,/!esGestionCompartida\(session\.profileId\)/);
 assert.match(route,/sessionIsCurrent\(db, session\)/);
 assert.match(route,/session\.uid !== decoded\.uid/);
 assert.match(route,/mustChangePassword !== false/);
});

test('Gmail admite los tres gestores y separa estado OAuth de cookie de sesión',async()=>{
 const {crearEstadoGmail,leerEstadoGmail,leerSesionGmail,sesionGmailVigente}=await import('../server/gmail-sesion.js');
 const {createHmac}=await import('node:crypto');
 const secret='clave-de-pruebas-no-real';
 for(const [profileId,rol] of Object.entries({directiva:'Directiva',dani:'Entrenador',sergio:'Entrenador'})){
  const session={profileId,rol,uid:'u',sessionVersion:2,exp:Math.floor(Date.now()/1000)+1200};
  const payload=Buffer.from(JSON.stringify(session)).toString('base64url');
  const cookie=payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');
  const req=token=>({headers:{cookie:'cdra_gestion_session='+token}});
  const state=crearEstadoGmail(session,secret);
  assert.equal(leerEstadoGmail(state,secret).profileId,profileId);
  assert.equal(leerSesionGmail(req(cookie),secret).profileId,profileId);
  assert.equal(leerSesionGmail(req(state),secret),null);
  assert.equal(leerEstadoGmail(cookie,secret),null);
  assert.equal(sesionGmailVigente(session,{sessionVersion:2,mustChangePassword:false}),true);
  assert.equal(sesionGmailVigente(session,{sessionVersion:3,mustChangePassword:false}),false);
  assert.equal(sesionGmailVigente(session,{sessionVersion:2,mustChangePassword:true}),false);
 }
 assert.throws(()=>crearEstadoGmail({profileId:'jugador',rol:'Jugador'},secret));
});
