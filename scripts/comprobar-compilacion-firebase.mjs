import {registrosFotosValenta} from '../server/fotos-valenta.js';
import {comprobarCompilacionFirebase} from '../src/firebase-aislamiento.js';
try{
 const r=comprobarCompilacionFirebase(process.env);
 console.log('Firebase: '+(r.modo==='aislado'?'identificadores coherentes; aislamiento real pendiente de comprobar.':'modo aislado no activado.')+' Sin conexiones.');
}catch{
 console.error('Compilación bloqueada: configuración independiente de Firebase incompleta o incoherente.');
 process.exitCode=1;
}

if(process.env.ALTAMIRA_VALENTA_FOTOS_PRIVADAS){
 const n=registrosFotosValenta([],process.env).length;
 if(n!==12){console.error('Paquete privado de Valenta no disponible o incompleto para pruebas.');process.exitCode=1;}
 else console.log('Valenta: '+n+' fotografías privadas verificadas en pruebas; sin escritura en Firebase.');
}
