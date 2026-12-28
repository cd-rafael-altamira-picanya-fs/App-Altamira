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

if(process.env.ALTAMIRA_JUVENIL_FOTOS_PRIVADAS){
 const n=registrosFotosValenta([],process.env,'juvenil').length;
 if(n!==11){console.error('Paquete privado de Juvenil no disponible o incompleto para pruebas.');process.exitCode=1;}
 else console.log('Juvenil: '+n+' fotografías privadas verificadas en pruebas; sin escritura en Firebase.');
}

if(process.env.ALTAMIRA_ALEVIN_FOTOS_PRIVADAS){
 const registros=registrosFotosValenta([],process.env,'alevin');
 if(registros.length!==16){console.error('Paquete privado de Alevín no disponible o incompleto para pruebas.');process.exitCode=1;}
 else console.log('Alevín: '+registros.length+' fotografías privadas verificadas ('+registros.filter(r=>r.nombreParcial).length+' con nombre de pila y dorsal); sin escritura en Firebase.');
}

if(process.env.ALTAMIRA_BENJAMIN_FOTOS_PRIVADAS){
 const n=registrosFotosValenta([],process.env,'benjamin').length;
 if(n!==10){console.error('Paquete privado de Benjamín no disponible o incompleto para pruebas.');process.exitCode=1;}
 else console.log('Benjamín: '+n+' fotografías privadas verificadas en pruebas; sin escritura en Firebase.');
}

// Ejecutar pruebas de celebraciones únicamente en CI de la rama pruebas, sin conexiones a Firebase.
if(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REF==='refs/heads/pruebas'){
 const {spawnSync}=await import('node:child_process');
 const r=spawnSync('npm',['run','test:cumpleanos'],{stdio:'inherit'});
 if(r.status!==0)process.exitCode=1;
}
