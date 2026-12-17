import {comprobarCompilacionFirebase} from '../src/firebase-aislamiento.js';
try{
 const r=comprobarCompilacionFirebase(process.env);
 console.log('Firebase: '+(r.modo==='aislado'?'identificadores coherentes; aislamiento real pendiente de comprobar.':'modo aislado no activado.')+' Sin conexiones.');
}catch{
 console.error('Compilación bloqueada: configuración independiente de Firebase incompleta o incoherente.');
 process.exitCode=1;
}
