const PROYECTO_HISTORICO='cd-rafael-altamira-picanya-fs';
const OPERACIONES=['getDocs','addDoc','setDoc','updateDoc','deleteDoc'];
// Una referencia, query o timestamp no es una operación remota. Todas las
// operaciones de red heredadas deben pasar por esta barrera durante la migración.
export function permitirFirestoreLegado({proyectoAuth,proyectoDb,aislado}={}){
 return aislado!==true&&proyectoAuth===PROYECTO_HISTORICO&&proyectoDb===PROYECTO_HISTORICO;
}
export function crearAccesoFirestoreLegado(config,sdk){
 const permitido=permitirFirestoreLegado(config);
 return Object.freeze(Object.fromEntries(OPERACIONES.map(nombre=>[nombre,(...args)=>{
  if(!permitido){const error=new Error('Acceso directo a Firestore bloqueado. Utiliza el servicio autorizado.');error.code='altamira/firestore-directo-bloqueado';return Promise.reject(error);}
  return sdk[nombre](...args);
 }])));
}
