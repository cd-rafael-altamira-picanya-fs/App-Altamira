import test from 'node:test';
import assert from 'node:assert/strict';
import {destinoRegistroSeguro,serviciosRegistroSeguro} from '../server/alta-jugador.js';
const real='cd-rafael-altamira-picanya-fs';
const cuenta={project_id:real,client_email:'demo@'+real+'.iam.gserviceaccount.com',private_key:'BEGIN PRIVATE KEY FICTICIA'};
const base={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',VITE_FIREBASE_PROJECT_ID:real,VITE_FIREBASE_AUTH_DOMAIN:real+'.firebaseapp.com',VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:real,ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:real,FIREBASE_SERVICE_ACCOUNT:JSON.stringify(cuenta)};
const activa={...base,ALTAMIRA_REGISTRO_REAL_HABILITADO:'true',VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO:'true'};
test('registro real desactivado por defecto y con un solo interruptor',()=>{
 assert.equal(destinoRegistroSeguro(base),null);
 assert.equal(destinoRegistroSeguro({...base,ALTAMIRA_REGISTRO_REAL_HABILITADO:'true'}),null);
 assert.equal(destinoRegistroSeguro({...base,VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO:'true'}),null);
});
test('solo autoriza preview pruebas con ambos interruptores y proyecto histórico coherente',()=>{
 assert.deepEqual(destinoRegistroSeguro(activa),{proyecto:real,modo:'real-autorizado'});
 for(const cambio of [
 {VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},
 {VITE_ALTAMIRA_FIREBASE_AISLADO:'true'},
 {VITE_FIREBASE_PROJECT_ID:'altamira-pruebas'},
 {VITE_FIREBASE_AUTH_DOMAIN:'altamira-pruebas.firebaseapp.com'},
 {ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID:'altamira-pruebas'},
 {FIREBASE_SERVICE_ACCOUNT:'{}'},
 {FIREBASE_SERVICE_ACCOUNT:JSON.stringify({...cuenta,project_id:'altamira-pruebas'})},
 {FIREBASE_SERVICE_ACCOUNT:JSON.stringify({...cuenta,client_email:'demo@otro.iam.gserviceaccount.com'})},
 {FIREBASE_SERVICE_ACCOUNT:JSON.stringify({...cuenta,private_key:''})}
 ])assert.equal(destinoRegistroSeguro({...activa,...cambio}),null);
});
const nombre='altamira-registro-'+real;
const crearSdk=(apps=[])=>({
 getApps:()=>apps,
 initializeApp:(options,name)=>{const a={name,options};apps.push(a);return a;},
 cert:c=>({projectId:c.project_id}),
 getAuth:a=>({app:a}),getFirestore:a=>({app:a})
});
test('Admin de registro no reutiliza la instancia del proyecto aislado ni la predeterminada',()=>{
 const sdk=crearSdk([{name:'[DEFAULT]',options:{projectId:'altamira-pruebas'}}]);
 const r=serviciosRegistroSeguro(activa,sdk);
 assert.equal(r.auth.app.name,nombre);assert.equal(r.db.app.options.projectId,real);
 assert.equal(r.auth.app,r.db.app);assert.equal(sdk.getApps().length,2);
 assert.equal(serviciosRegistroSeguro(activa,sdk).auth.app,r.auth.app);
});
test('si hay una instancia Admin incoherente o el registro está apagado, no se usan servicios',()=>{
 const sdk=crearSdk([{name:nombre,options:{projectId:'altamira-pruebas'}}]);
 sdk.getAuth=()=>assert.fail('no debe autenticar');
 sdk.getFirestore=()=>assert.fail('no debe acceder');
 assert.throws(()=>serviciosRegistroSeguro(activa,sdk),/incoherente/);
 assert.throws(()=>serviciosRegistroSeguro(base,sdk),/no habilitado/);
});
