import {createHash} from 'node:crypto';
import {configuracionFirebaseAislada} from '../src/firebase-aislamiento.js';
import {nacimientoValido} from '../src/fecha-altamira.js';

// No emplear el proyecto histórico en una prueba de alta; debe coincidir
// exactamente el proyecto compilado del cliente con la cuenta del servidor.
export function proyectoAltaPruebas(env){
 try{
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pruebas'||env.VITE_ALTAMIRA_FIREBASE_AISLADO!=='true')return null;
  const config=configuracionFirebaseAislada(env), service=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT||'{}');
  return service.project_id===config.projectId&&(!env.ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID||env.ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID===env.VITE_ALTAMIRA_FIREBASE_PRODUCCION_PROJECT_ID)?config.projectId:null;
 }catch{return null;}
}
const correoNormal=v=>String(v||'').trim().toLowerCase();
const nombreNormal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
export function prepararAltaJugador(identity,body,ahora=new Date()){
 const uid=identity?.uid,correo=correoNormal(identity?.email);
 if(typeof uid!=='string'||!uid||uid.length>128||!correo||correo.length>160||!/^\S+@\S+\.\S+$/.test(correo)||correo==='texterdgc@gmail.com'||identity?.firebase?.sign_in_provider!=='password')return {error:'identidad'};
 const nombre=typeof body?.nombre==='string'?body.nombre.trim().replace(/\s+/g,' '):'';
 const telefono=typeof body?.telefono==='string'?body.telefono.trim():'';
 const fechaNacimiento=body?.fechaNacimiento;
 if(nombre.length<2||nombre.length>120||/[\u0000-\u001f\u007f]/.test(nombre)||!/^\+?\d{6,20}$/.test(telefono)||!nacimientoValido(fechaNacimiento,ahora))return {error:'datos'};
 const id='alta_'+createHash('sha256').update(uid+'\0'+nombreNormal(nombre)).digest('hex');
 return {id,nombre,correo,telefono,fechaNacimiento,uid,verificada:identity.email_verified===true};
}
export function candidatoAlta(docs,alta){
 if(!Array.isArray(docs)||docs.length>=20)return {error:'limite'};
 const propios=docs.filter(d=>d.data().authUid===alta.uid&&correoNormal(d.data().correo)===alta.correo);
 const iguales=propios.filter(d=>nombreNormal(d.data().nombre)===nombreNormal(alta.nombre));
 if(iguales.length>1)return {error:'conflicto'};
 if(iguales.length===1){
  const previo=iguales[0],p=previo.data();
  if(p.rol!=='Jugador'||p.gestionProfileId||p.esReservaDirectiva||(!alta.verificada&&previo.id!==alta.id))return {error:'conflicto'};
  return {existente:previo};
 }
 // Las cuentas sin verificar solo pueden preparar una ficha propia sin acceso.
 if(!alta.verificada&&docs.length>0)return {error:'verificar'};
 // Los perfiles de gestión, incluso con un correo común antiguo, no pueden
 // obtener una ficha individual por este flujo.
 if(docs.some(d=>d.data().rol!=='Jugador'||d.data().gestionProfileId||d.data().esReservaDirectiva))return {error:'conflicto'};
 return {existente:null};
}
export async function guardarAltaJugador(db,alta,marcaTiempo){
 return db.runTransaction(async tx=>{
  const encontrados=await tx.get(db.collection('perfiles').where('authUid','==',alta.uid).limit(20));
  const candidato=candidatoAlta(encontrados.docs,alta);
  if(candidato.error)return candidato;
  const id=candidato.existente?.id||alta.id;
  const ref=db.collection('perfiles').doc(id), fechaRef=db.collection('fechas_nacimiento_privadas').doc(id);
  const [ficha,nacimiento]=await Promise.all([tx.get(ref),tx.get(fechaRef)]);
  if(ficha.exists&&(!candidato.existente||ficha.data().authUid!==alta.uid||ficha.data().rol!=='Jugador'||correoNormal(ficha.data().correo)!==alta.correo))return {error:'conflicto'};
  if(nacimiento.exists&&(nacimiento.data().authUid!==alta.uid||nacimiento.data().fechaNacimiento!==alta.fechaNacimiento))return {error:'conflicto_fecha'};
  if(!ficha.exists)tx.create(ref,{id,nombre:alta.nombre,correo:alta.correo,telefono:alta.telefono,authUid:alta.uid,rol:'Jugador',categoria:'',dorsal:'',edad:'',foto:'',esReservaDirectiva:false,actualizadoEn:marcaTiempo()});
  if(!nacimiento.exists)tx.create(fechaRef,{authUid:alta.uid,fechaNacimiento:alta.fechaNacimiento,fechaVerificada:null,verificadaEn:null,verificadaPor:null,actualizadoEn:marcaTiempo()});
  return {ok:true,id,existente:ficha.exists};
 });
}
