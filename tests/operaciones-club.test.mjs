import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {createHmac} from 'node:crypto';
import {destinoOperacionClub,registrarVisitaClub} from '../server/operaciones-club.js';

// Cada archivo de node:test se ejecuta en su propio proceso. Inyectar solo
// el SDK de Firebase para recorrer el handler completo sin red ni credenciales.
const sdk = `
 export const getApps=()=>[], cert=()=>({}), initializeApp=(options,name)=>({name,options});
 export const getAuth=()=>globalThis.clubTest.auth, getFirestore=()=>globalThis.clubTest.db;
 export const FieldValue={serverTimestamp:()=>({seconds:100})};
 export class Timestamp{} export class GeoPoint{} export class DocumentReference{}
`;
const dataURL=s=>'data:text/javascript,'+encodeURIComponent(s);
register(dataURL(`export async function resolve(specifier,context,next) {
  if(['firebase-admin/app','firebase-admin/auth','firebase-admin/firestore'].includes(specifier))
    return {shortCircuit:true,url:${JSON.stringify(dataURL(sdk))}};
  return next(specifier,context);
}`));
const {default:handler}=await import('../api/historial-jugadores.js');
const real='cd-rafael-altamira-picanya-fs';
const env={
  VERCEL_ENV:'preview', VERCEL_GIT_COMMIT_REF:'pruebas', VITE_FIREBASE_PROJECT_ID:real,
  VITE_FIREBASE_AUTH_DOMAIN:real+'.firebaseapp.com', VITE_ALTAMIRA_FIREBASE_AISLADO:'false',
  VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:real, ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:real,
  ALTAMIRA_REGISTRO_REAL_HABILITADO:'true', VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO:'true',
  GESTION_SESSION_SECRET:'test-only-not-a-real-secret',
  FIREBASE_SERVICE_ACCOUNT:JSON.stringify({project_id:real,client_email:'test@'+real+'.iam.gserviceaccount.com',private_key:'BEGIN PRIVATE KEY FICTICIA'})
};
const categoria='Benjamín ♂',directiva='directiva',perfilId='p1',gestion=['directiva','dani','sergio'];
const ficha={rol:'Jugador',authUid:'jugador',nombre:'Ficha Local',correo:'jugador@example.test',telefono:'600000000',categoria,dorsal:'5'};
function escenario(){
  Object.assign(process.env,env);
  const registros=new Map([
    ['gestion_seguridad/perfiles',{credenciales:Object.fromEntries(gestion.map(k=>[k,{sessionVersion:1,mustChangePassword:false}]))}],
    ['perfiles/p1',{...ficha}],['plantilla/j1',{...ficha}],
    ['vinculos_convocatorias_perfiles/p1',{estado:'activo',jugadorId:'j1'}],
    ['vinculos_convocatorias_privados/j1',{estado:'activo',authUid:ficha.authUid,perfilId}]
  ]);
  let secuencia=0;
  function doc(path) {
    return {path,collection:k=>coleccion(path+'/'+k),get:async()=>{
      const data=registros.get(path);
      return {id:path.split('/').at(-1),exists:data!==undefined,data:()=>data,get:k=>data?.[k]};
    }};
  }
  function coleccion(path,filter=()=>true,max=Infinity){
    return {doc:(k='id'+ ++secuencia)=>doc(path+'/'+k),
      where:(field,op,value)=>coleccion(path,d=>d[field]===value,max),
      limit:n=>coleccion(path,filter,n),orderBy:()=>coleccion(path,filter,max),
      get:async()=>{
        const rows=[...registros].filter(([key,d])=>key.split('/').slice(0,-1).join('/')===path&&filter(d)).slice(0,max);
        return {size:rows.length,docs:await Promise.all(rows.map(([k])=>doc(k).get()))};
      }
    };
  }
  const db={collection:coleccion,runTransaction:async fn=>fn({
    get:r=>r.get(),set:(r,v)=>registros.set(r.path,{...registros.get(r.path),...v}),
    update:(r,v)=>{assert.ok(registros.has(r.path));registros.set(r.path,{...registros.get(r.path),...v});},
    create:(r,v)=>{assert.ok(!registros.has(r.path));registros.set(r.path,v);}
  })};
  const auth={verifyIdToken:async (token,revoked)=>{
    assert.equal(revoked,true);
    const [uid,t]=token.split('|');
    return {uid,auth_time:Number(t),email_verified:uid!=='sin-verificar',email:uid==='gestion'?'texterdgc@gmail.com':uid+'@example.test'};
  }};
  globalThis.clubTest={db,auth};
  return {registros,db};
}
function cookie(profileId,sessionVersion){
  const payload=Buffer.from(JSON.stringify({profileId,rol:profileId==='directiva'?'Directiva':'Entrenador',
    uid:'gestion',sessionVersion,exp:Math.floor(Date.now()/1000)+600})).toString('base64url');
  return 'cdra_gestion_session='+payload+'.'+createHmac('sha256',env.GESTION_SESSION_SECRET).update(payload).digest('base64url');
}
async function llamar(rol,query={},body,tiempo=10,version=1){
  const admin=gestion.includes(rol);
  const req={method:body?'POST':'GET',query,body,headers:{
    authorization:'Bearer '+(admin?'gestion':rol)+'|'+tiempo,cookie:admin?cookie(rol,version):''
  }};
  const res={setHeader(){},status(status){return {json:data=>({status,...data})}}};
  return handler(req,res);
}
test('solo operaciones previstas en la vista previa de pruebas y con proyecto coherente',()=>{
  for(const area of ['visita-global','guardar-aviso-club-seguro','avisos-club-seguros','editar-ficha-personal-segura','resultados-internos-liga','normativa-liga-interna','trabajo-tecnico','cuaderno-entrenador']){
    assert.equal(destinoOperacionClub(env,area),'club');
    for(const cambio of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{VITE_FIREBASE_PROJECT_ID:'otro'},{ALTAMIRA_REGISTRO_REAL_HABILITADO:'false'},{VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO:'false'},{FIREBASE_SERVICE_ACCOUNT:'{}'},{VITE_ALTAMIRA_FIREBASE_AISLADO:'true'}])
      assert.equal(destinoOperacionClub({...env,...cambio},area),null);
  }
  assert.equal(destinoOperacionClub(env,'borrar'),null);
});
const visita={action:'visita-global',perfilId};
test('visitas conserva el total y cuenta una vez por sesión aun cambiando de perfil',async()=>{
  const {registros}=escenario();
  registros.set('estadisticas_app/visitas_pruebas',{total:40,anterior:true});
  for(const rol of [directiva,directiva,'dani'])assert.equal((await llamar(rol,{},visita)).total,41);
  assert.equal((await llamar('jugador',{},visita)).total,42);
  assert.equal((await llamar('jugador',{},visita,20)).total,43);
  assert.equal((await llamar('jugador',{},visita,10)).total,43);
  assert.deepEqual(registros.get('estadisticas_app/visitas_pruebas'),{total:43,anterior:true});
});
test('cuenta sin verificar, pendiente o gestión sin sesión individual no suma',async()=>{
  const {registros}=escenario();
  for(const rol of ['gestion','sin-verificar','externo'])assert.equal((await llamar(rol,{},visita)).status,403);
  assert.equal((await llamar('sergio',{},visita,10,0)).status,403);
  assert.equal(registros.has('estadisticas_app/visitas_pruebas'),false);
});
test('un total inconsistente queda intacto',async()=>{
  const {db,registros}=escenario();
  registros.set('estadisticas_app/visitas_pruebas',{total:'pendiente'});
  assert.equal(await registrarVisitaClub(db,{uid:'local',auth_time:10,email_verified:true}),null);
  assert.equal(registros.get('estadisticas_app/visitas_pruebas').total,'pendiente');
});
const id='av_11111111-2222-4333-8444-555555555555';
const aviso={action:'guardar-aviso-club-seguro',operacion:'crear',id,titulo:'Aviso local',mensaje:'Cambio de hora',categoria:'',urgente:false};
const noticias={tipo:'avisos-club-seguros',perfilId};
test('crear, consultar, editar y rechazar la revisión antigua sin activar correo',async()=>{
  escenario();
  assert.equal((await llamar('jugador',{},aviso)).status,403);
  const r=await llamar('dani',{},aviso);
  assert.equal(r.estado,'creado');assert.equal(r.correoEnviado,false);
  assert.equal((await llamar('dani',{},aviso)).estado,'duplicado');
  assert.equal((await llamar(directiva,noticias)).avisos[0].editable,true);
  const edicion={...aviso,operacion:'editar',mensaje:'Horario definitivo',revision:0};
  assert.equal((await llamar(directiva,{},edicion)).estado,'editado');
  assert.equal((await llamar(directiva,{},edicion)).status,409);
  const lector=(await llamar('jugador',noticias)).avisos[0];
  assert.equal(lector.mensaje,'Horario definitivo');
  assert.ok(!lector.editable&&!lector.creadoPorUid);
});
test('los cambios de partido solo llegan al equipo y a gestión',async()=>{
  escenario();
  const r=await llamar('sergio',{},{...aviso,categoria:'Juvenil ♂',urgente:true});
  assert.equal(r.estado,'creado');assert.equal(r.correoEnviado,false);
  assert.deepEqual((await llamar('jugador',noticias)).avisos,[]);
  assert.equal((await llamar('dani',noticias)).avisos[0].urgente,true);
});
const contacto={action:'editar-ficha-personal-segura',perfilId,nombre:ficha.nombre,nombreAnterior:ficha.nombre,telefonoAnterior:ficha.telefono,telefono:'600000001'};
test('teléfono propio, sin editar otra ficha ni sustituir la identidad deportiva',async()=>{
  const {registros}=escenario();
  assert.equal((await llamar('jugador',{},{...contacto,perfilId:'ajeno'})).status,403);
  assert.equal((await llamar('jugador',{},{...contacto,nombre:'Otra Persona'})).status,409);
  assert.equal((await llamar('jugador',{},contacto)).estado,'guardada');
  assert.equal((await llamar('jugador',{},contacto)).estado,'sin_cambios');
  assert.equal(registros.get('perfiles/p1').telefono,contacto.telefono);
  assert.equal((await llamar('jugador',{},{...contacto,telefono:'600000002'})).status,409);
});
test('alta reciente requiere los dos vínculos para contar y editar el contacto',async()=>{
  const {registros}=escenario(),nuevo='alta_'+'a'.repeat(64);
  registros.delete('perfiles/p1');registros.set('perfiles/'+nuevo,{...ficha});
  const cambio={...contacto,perfilId:nuevo};
  assert.equal((await llamar('jugador',{},cambio)).status,403);
  registros.set('vinculos_convocatorias_perfiles/'+nuevo,{estado:'activo',jugadorId:'j1'});
  registros.get('vinculos_convocatorias_privados/j1').perfilId=nuevo;
  assert.equal((await llamar('jugador',{},{...visita,perfilId:nuevo})).total,1);
  assert.equal((await llamar('jugador',{},cambio)).estado,'guardada');
});
for(const cat of ['benjamin','alevin'])test('liga interna de '+cat+' conserva actas y controla revisiones',async()=>{
  const {registros}=escenario();
  const q={tipo:'resultados-internos-liga',temporada:'2026/27',categoria:cat};
  const body={revision:0,resultados:[{jornada:1,local:'Equipo A',visitante:'Equipo B',golesLocal:4,golesVisitante:5}]};
  assert.equal((await llamar('jugador',q,body)).status,403);
  assert.equal((await llamar('sergio',q,body)).revision,1);
  assert.equal((await llamar('dani',q)).registros[0].golesVisitante,5);
  assert.equal((await llamar(directiva,q,body)).status,409);
  assert.ok(![...registros.keys()].some(k=>k.startsWith('actas')));
});
test('normativa de temporada reservada a Directiva y protegida para 2026/27',async()=>{
  escenario();
  const q={tipo:'normativa-liga-interna'},cambio={revision:0,categoria:'benjamin',temporada:'2027/28',modo:'formativa'};
  assert.equal((await llamar('dani',q,cambio)).status,403);
  assert.equal((await llamar(directiva,q,{...cambio,temporada:'2026/27'})).status,400);
  assert.equal((await llamar(directiva,q,cambio)).revision,1);
});
test('cuaderno compartido rechaza perfil no autorizado y evita pisar cambios',async()=>{
  escenario();
  const q={tipo:'cuaderno-entrenador',categoria};
  const b={revision:0,registro:{material:[],sesiones:[],rival:'Rival',fechaPartido:'',preparacion:[]}};
  assert.equal((await llamar('jugador',q,b)).status,403);
  assert.equal((await llamar('dani',q,b)).revision,1);
  assert.equal((await llamar('sergio',q)).registro.rival,'Rival');
  assert.equal((await llamar('sergio',q,b)).status,409);
  assert.equal((await llamar(directiva,{...q,categoria:'Otra'},b)).status,400);
});
test('archivo técnico permite compartir pizarra solo entre perfiles autorizados',async()=>{
  escenario();
  const q={tipo:'trabajo-tecnico',categoria,clase:'tactica'};
  const b={id:id.slice(3),revision:0,contenido:{titulo:'Salida',sistema:'2-2',notas:'Pases',posiciones:[[50,105],[25,25],[75,25],[25,65],[75,65]]}};
  assert.equal((await llamar('jugador',q,b)).status,403);
  assert.equal((await llamar('sergio',q,b)).status,200);
  assert.equal((await llamar(directiva,q)).registros[0].contenido.titulo,'Salida');
});
test('lectura de liga de una ficha nueva limitada a su categoría tras la confirmación',async()=>{
  const {registros}=escenario(),nuevo='alta_'+'b'.repeat(64);
  registros.delete('perfiles/p1');registros.set('perfiles/'+nuevo,{...ficha});
  const q={tipo:'resultados-internos-liga',temporada:'2026/27',categoria:'benjamin',perfilId:nuevo};
  assert.equal((await llamar('jugador',q)).status,403);
  registros.set('vinculos_convocatorias_perfiles/'+nuevo,{estado:'activo',jugadorId:'j1'});
  registros.get('vinculos_convocatorias_privados/j1').perfilId=nuevo;
  assert.equal((await llamar('jugador',q)).status,200);
  assert.equal((await llamar('jugador',{...q,categoria:'alevin'})).status,403);
  assert.equal((await llamar('jugador',q,{revision:0})).status,403);
  const normas={tipo:'normativa-liga-interna',perfilId:nuevo};
  registros.set('normativa_liga_interna/temporadas',{reglas:{'2027/28':{benjamin:'formativa',alevin:'oficial'}}});
  assert.deepEqual((await llamar('jugador',normas)).reglas,{'2027/28':{benjamin:'formativa'}});
});
