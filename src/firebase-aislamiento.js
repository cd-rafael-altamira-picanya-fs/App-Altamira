// El proyecto histórico no debe utilizarse como destino de pruebas aisladas.
export const PROYECTO_HISTORICO='cd-rafael-altamira-picanya-fs';
const campos={apiKey:'VITE_FIREBASE_API_KEY',authDomain:'VITE_FIREBASE_AUTH_DOMAIN',projectId:'VITE_FIREBASE_PROJECT_ID',storageBucket:'VITE_FIREBASE_STORAGE_BUCKET',messagingSenderId:'VITE_FIREBASE_MESSAGING_SENDER_ID',appId:'VITE_FIREBASE_APP_ID'};
export function configuracionFirebaseAislada(env){
 const config=Object.fromEntries(Object.entries(campos).map(([k,v])=>[k,typeof env[v]==='string'?env[v].trim():'']));
 const produccion=env.VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID;
 const esperado=env.VITE_ALTAMIRA_FIREBASE_PRUEBAS_PROJECT_ID;
 if(Object.values(config).some(v=>!v)||typeof produccion!=='string'||!produccion||typeof esperado!=='string'||!esperado||config.projectId!==esperado||esperado===produccion||esperado===PROYECTO_HISTORICO)
  throw new Error('Configuración de Firebase de pruebas incompleta o no aislada.');
 if(!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(esperado)||config.authDomain!==esperado+'.firebaseapp.com'||![esperado+'.appspot.com',esperado+'.firebasestorage.app'].includes(config.storageBucket)||!/^\d+$/.test(config.messagingSenderId)||!config.appId.startsWith('1:'+config.messagingSenderId+':web:'))
  throw new Error('Los identificadores públicos de Firebase de pruebas no coinciden.');
 return config;
}
export function comprobarEntornoFirebaseAislado(env){
 const config=configuracionFirebaseAislada(env);
 const prod=env.ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID;
 const pruebas=env.ALTAMIRA_CUOTAS_FIREBASE_PRUEBAS_PROJECT_ID;
 let service;
 try{service=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT||'{}');}catch{throw new Error('Credencial de servidor no válida.');}
 if(env.VITE_ALTAMIRA_FIREBASE_AISLADO!=='true'||env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pruebas'||prod!==env.VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID||pruebas!==config.projectId||service.project_id!==pruebas||typeof service.client_email!=='string'||!service.client_email.endsWith('@'+pruebas+'.iam.gserviceaccount.com')||typeof service.private_key!=='string'||!service.private_key.includes('BEGIN PRIVATE KEY'))
  throw new Error('No coincide el proyecto Firebase del navegador y del servidor de pruebas.');
 return {configuracionCoherente:true,proyecto:pruebas};
}

export function comprobarCompilacionFirebase(env){
 const funcionesActivas=['ALTAMIRA_CUOTAS_ENVIO_HABILITADO','ALTAMIRA_CUOTAS_FAMILIARES_HABILITADO','ALTAMIRA_CUOTAS_PROGRAMADOR_HABILITADO'].some(k=>env[k]==='true');
 if(env.VITE_ALTAMIRA_FIREBASE_AISLADO!=='true'&&!funcionesActivas)return {modo:'sin-activar',conexiones:0};
 return {...comprobarEntornoFirebaseAislado(env),modo:'aislado',conexiones:0};
}
