import { CATEGORIAS_TECNICAS, CLASES_TECNICAS, MAX_REGISTROS_TECNICOS, validarContenidoTecnico, identidadRegistroTecnico } from '../src/trabajo-tecnico.js';

export const COLECCION_TECNICA='trabajo_tecnico_pruebas';
export function entornoTecnicoPruebas(env){
 try{
  return env.VERCEL_ENV==='preview'&&env.VERCEL_GIT_COMMIT_REF==='pruebas'&&JSON.parse(env.FIREBASE_SERVICE_ACCOUNT||'{}').project_id==='altamira-pruebas';
 }catch{return false;}
}
export function claveArchivoTecnico(categoria,clase){
 const i=CATEGORIAS_TECNICAS.indexOf(categoria);
 return i>=0&&CLASES_TECNICAS.includes(clase)?'cat_'+i+'_'+clase:'';
}
// Proyección y validación estrictas también al leer registros almacenados.
export function proyectarArchivoTecnico(registros,categoria,clase){
 if(!Array.isArray(registros))return null;
 if(registros.length>MAX_REGISTROS_TECNICOS||new Set(registros.map(r=>r?.id)).size!==registros.length)return null;
 const salida=[];
 for(const r of registros){
  if(!r||!identidadRegistroTecnico(clase,r.id)||!Number.isSafeInteger(r.revision)||r.revision<1||typeof r.actualizadoEn!=='string'||!Number.isFinite(Date.parse(r.actualizadoEn)))return null;
  let datos=r.contenido;
  if(typeof r.contenidoJson==='string'){try{datos=JSON.parse(r.contenidoJson);}catch{return null;}}
  const contenido=validarContenidoTecnico(clase,datos,categoria,r.id);if(!contenido)return null;
  salida.push({id:r.id,revision:r.revision,contenido,actualizadoEn:r.actualizadoEn});
 }
 return salida;
}
export function actualizarArchivoTecnico({registros,categoria,clase,id,revision,contenido,ahora}){
 if(!claveArchivoTecnico(categoria,clase)||!Number.isSafeInteger(revision)||revision<0||revision>=1000000||!Number.isFinite(Date.parse(ahora)))return {estado:'invalido'};
 const limpio=validarContenidoTecnico(clase,contenido,categoria,id);
 if(!limpio)return {estado:'invalido'};
 const lista=proyectarArchivoTecnico(registros,categoria,clase);
 if(lista===null)return {estado:'archivo_invalido'};
 const previo=lista.find(r=>r.id===id);
 if((previo?.revision||0)!==revision){
  // Reintento después de perder una respuesta: no duplicar ni incrementar la revisión.
  if(previo&&previo.revision===revision+1&&JSON.stringify(previo.contenido)===JSON.stringify(limpio))return {estado:'duplicado',registro:previo,registros:lista};
  return {estado:'conflicto'};
 }
 if(previo&&JSON.stringify(previo.contenido)===JSON.stringify(limpio))return {estado:'duplicado',registro:previo,registros:lista};
 if(!previo&&lista.length>=MAX_REGISTROS_TECNICOS)return {estado:'limite'};
 const registro={id,revision:revision+1,contenido:limpio,actualizadoEn:ahora};
 const nuevos=[registro,...lista.filter(r=>r.id!==id)];
 if(Buffer.byteLength(JSON.stringify(nuevos),'utf8')>400000)return {estado:'limite'};
 return {estado:'guardado',registro,registros:nuevos};
}

// Firestore no admite arrays anidados (las posiciones de la pista son pares).
// Almacenar sólo contenidos previamente validados como JSON en cada registro.
export function codificarArchivoTecnico(registros){return registros.map(({contenido,...r})=>({...r,contenidoJson:JSON.stringify(contenido)}));}
