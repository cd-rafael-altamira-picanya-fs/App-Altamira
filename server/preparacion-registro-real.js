// Diagnóstico de solo lectura. Nunca devuelve credenciales, correos, UID ni documentos.
const REAL='cd-rafael-altamira-picanya-fs';
const UID_SONDA='__altamira_sonda_preparacion_registro__';
const estadoBase=()=>({configuracionCoincide:false,credencialCoincide:false,authAccesible:false,firestoreAccesible:false,registroActivado:false});
export function entornoPreparacionReal(env){
 return env.VERCEL_ENV==='preview'&&env.VERCEL_GIT_COMMIT_REF==='pruebas'&&env.VITE_ALTAMIRA_FIREBASE_AISLADO!=='true';
}
export function configuracionPreparacionReal(env){
 if(!entornoPreparacionReal(env))return false;
 return env.VITE_FIREBASE_PROJECT_ID===REAL&&env.VITE_FIREBASE_AUTH_DOMAIN===REAL+'.firebaseapp.com'&&env.VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID===REAL&&env.ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID===REAL;
}
export function cuentaPreparacionReal(env){
 try{
   const c=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT||'{}');
   if(c.project_id===REAL&&typeof c.client_email==='string'&&c.client_email.endsWith('@'+REAL+'.iam.gserviceaccount.com')&&typeof c.private_key==='string'&&c.private_key.includes('BEGIN PRIVATE KEY'))return c;
 }catch{}
 return null;
}
export async function verificarPreparacionReal(env,sdk){
 const estado=estadoBase();
 if(!entornoPreparacionReal(env))return estado;
 estado.configuracionCoincide=configuracionPreparacionReal(env);
 if(!estado.configuracionCoincide)return estado;
 const cuenta=cuentaPreparacionReal(env);
 estado.credencialCoincide=Boolean(cuenta);
 if(!cuenta)return estado;
 estado.registroActivado=env.ALTAMIRA_REGISTRO_REAL_HABILITADO==='true'&&env.VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO==='true';
 try{
   const nombre='altamira-sonda-real-'+REAL;
   const app=sdk.getApps().find(a=>a.name===nombre)||sdk.initializeApp({credential:sdk.cert(cuenta),projectId:REAL},nombre);
   if(app.name!==nombre||app.options?.projectId!==REAL)return estado;
   // Una consulta a un UID de diagnóstico inexistente, sin consultar cuentas reales.
   try{await sdk.getAuth(app).getUser(UID_SONDA);estado.authAccesible=true;}
   catch(e){estado.authAccesible=e?.code==='auth/user-not-found';}
   // Una lectura de un documento de diagnóstico; jamás se escribe ni se devuelve su contenido.
   try{await sdk.getFirestore(app).collection('_diagnostico_registro').doc('preparacion').get();estado.firestoreAccesible=true;}catch{}
 }catch{}
 return estado;
}
