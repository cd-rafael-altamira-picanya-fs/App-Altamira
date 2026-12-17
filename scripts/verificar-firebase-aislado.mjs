import {comprobarEntornoFirebaseAislado} from '../src/firebase-aislamiento.js';
try{
 const resultado=comprobarEntornoFirebaseAislado(process.env);
 console.log(JSON.stringify({...resultado,conexiones:0,advertencia:'Validación local de identificadores. No acredita permisos ni plan Spark.'}));
}catch{
 console.error('Configuración de Firebase aislado incompleta o incoherente. No se ha conectado a Firebase.');
 process.exitCode=1;
}
