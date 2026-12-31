import { createHash, randomBytes } from 'node:crypto';
import { categoriaConvocatoria } from './convocatorias.js';
import { tokensIdentidad } from '../src/identidad-jugador.js';
import { leerEstadoAlta } from './estado-alta-registro.js';
import { esAltaPendiente } from '../src/registro-familiar.js';
import { leerCatalogoPlantillas } from './plantillas-altamira.js';
const nombre=v=>tokensIdentidad(v).sort().join(' ');
const correo=v=>String(v||'').trim().toLowerCase();
const dorsal=v=>/^\d{1,2}$/.test(String(v??'').trim())&&Number(v)>0?String(Number(v)):'';
const posicion=v=>({portero:'Portero/a',portera:'Portero/a',porteroa:'Portero/a',aportero:'Portero/a',guardameta:'Portero/a',ala:'Ala',cierre:'Cierre',pivot:'Pivot'})[nombre(v).replace(/ /g,'')]||'';
const categorias=['benjamin|m','alevin|m','juvenil|m','promocion valenta|f'];
const jugador=j=>j?.rol==='Jugador'&&!j.esReservaDirectiva&&!j.gestionProfileId;
export function datosPrevalidacion(body){
 const categoria=categoriaConvocatoria(body?.categoria),numero=dorsal(body?.dorsal),puesto=posicion(body?.posicion);
 return categorias.includes(categoria)&&numero&&puesto?{categoria,dorsal:numero,posicion:puesto}:null;
}
// Comparar solo datos deportivos. Nunca generar permisos ni nuevos vínculos.
export function compararInscripcionInterna({solicitud,nombrePerfil,correoVerificado,uid,plantilla,catalogo}){
 const no={estado:'no-confirmada'};
 const n=nombre(nombrePerfil);
 if(!solicitud||!n||n.split(' ').length<2||n.split(' ').some(t=>t.length===1)||!correoVerificado||!uid)return no;
 const equipo=plantilla.filter(j=>jugador(j)&&categoriaConvocatoria(j.categoria)===solicitud.categoria);
 const posibles=equipo.filter(j=>nombre(j.nombre)===n||dorsal(j.dorsal)===solicitud.dorsal);
 if(posibles.length!==1)return no;
 const ficha=posibles[0];
 if(ficha.identidadPendiente||ficha.posicionEnRevision||nombre(ficha.nombre)!==n||dorsal(ficha.dorsal)!==solicitud.dorsal||correo(ficha.correo)!==correo(correoVerificado)||ficha.authUid&&ficha.authUid!==uid)return no;
 const registros=catalogo.filter(j=>categoriaConvocatoria(j.categoria)===solicitud.categoria&&(nombre(j.nombre)===n||dorsal(j.dorsal)===solicitud.dorsal));
 if(registros.length!==1)return no;
 const c=registros[0];
 if(c.identidadPendiente||c.posicionEnRevision||!nombre(c.nombre)||nombre(c.nombre)!==n||dorsal(c.dorsal)!==solicitud.dorsal||posicion(c.posicion)!==solicitud.posicion)return no;
 if(posicion(ficha.posicion)&&posicion(ficha.posicion)!==solicitud.posicion)return no;
 return {estado:'datos-coinciden'};
}
export async function prevalidarInscripcionInterna(db,identity,body,env=process.env){
 const solicitud=datosPrevalidacion(body);
 if(!solicitud)return {estado:'datos-invalidos'};
 const propio=await leerEstadoAlta(db,identity,body?.perfilId);
 if(propio.error||propio.estado!=='pendiente')return {estado:'denegada'};
 // No se consulta el archivo deportivo para correos sin presencia previa en la plantilla.
 const email=correo(identity.email),propiedad=await db.collection('plantilla').where('correo','==',email).limit(21).get();
 if(propiedad.size>20||!propiedad.docs.some(d=>{const j=d.data();return jugador(j)&&nombre(j.nombre)===nombre(propio.nombre)&&(!j.authUid||j.authUid===identity.uid)}))return {estado:'no-confirmada'};
 const all=await db.collection('plantilla').limit(101).get();
 if(all.size>100)return {estado:'no-confirmada'};
 const plantilla=all.docs.map(d=>({...d.data(),id:d.id}));
 const catalogo=await leerCatalogoPlantillas(db,[],solicitud.categoria,env);
 return compararInscripcionInterna({solicitud,nombrePerfil:propio.nombre,correoVerificado:email,uid:identity.uid,plantilla,catalogo});
}

const nombresCategoria={'benjamin|m':'Benjamín ♂','alevin|m':'Alevín ♂','juvenil|m':'Juvenil ♂','promocion valenta|f':'Promoción Valenta ♀'};
const idValido=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,180}$/.test(v);
const noConfirmada=()=>({estado:'no-confirmada'});
const hashCodigo=v=>createHash('sha256').update(String(v)).digest('hex');
const codigoValido=v=>typeof v==='string'&&/^[a-f0-9]{32}$/i.test(v);
const invitacionValida=(i,id,uid,email,solicitud,codigo,ahora)=>Boolean(i&&i.estado==='vigente'&&i.perfilId===id&&i.uid===uid&&i.email===email&&i.categoria===solicitud.categoria&&i.dorsal===solicitud.dorsal&&i.posicion===solicitud.posicion&&i.expira>ahora&&codigoValido(codigo)&&i.hash===hashCodigo(codigo.toLowerCase()));
// Solo una sesión individual de Directiva que haya comprobado la identidad por un canal privado.
export async function emitirInvitacionAlta(db,user,body,marcaTiempo,ahora=Date.now()){
 const solicitud=datosPrevalidacion(body),id=body?.perfilId;
 if(user?.management?.profileId!=='directiva'||!user.uid||body?.confirmacion!==true||!solicitud||!esAltaPendiente(id))return {estado:'denegada'};
 const codigo=randomBytes(16).toString('hex'),ref=db.collection('invitaciones_alta_privadas').doc(id);
 return db.runTransaction(async tx=>{
  const [p,i]=await Promise.all([tx.get(db.collection('perfiles').doc(id)),tx.get(db.collection('vinculos_convocatorias_perfiles').doc(id))]);const perfil=p.data();
  if(!jugador(perfil)||!perfil.authUid||!correo(perfil.correo)||perfil.categoria||perfil.dorsal||i.exists)return {estado:'denegada'};
  tx.set(ref,{perfilId:id,uid:perfil.authUid,email:correo(perfil.correo),...solicitud,hash:hashCodigo(codigo),estado:'vigente',expira:ahora+48*3600000,creadoEn:marcaTiempo(),emitidoPor:user.uid});
  return {estado:'emitida',codigo};
 });
}
// Autorización atómica: solo enlazar un registro previo, nunca crear una ficha
// deportiva desde el formulario ni sustituir un vínculo existente.
export async function confirmarInscripcionInterna(db,identity,body,marcaTiempo,env=process.env){
 const solicitud=datosPrevalidacion(body),id=body?.perfilId,uid=identity?.uid,email=correo(identity?.email);
 if(!solicitud)return {estado:'datos-invalidos'};
 if(!uid||!email||identity.email_verified!==true||email==='texterdgc@gmail.com'||!esAltaPendiente(id))return {estado:'denegada'};
 const propio=await leerEstadoAlta(db,identity,id);
 if(propio.error)return {estado:'denegada'};
 if(propio.estado==='confirmada')return {estado:'confirmada'};
 // El contacto existente debe encontrarse antes de leer el archivo deportivo.
 const propiedad=await db.collection('plantilla').where('correo','==',email).limit(21).get();
 const codigo=String(body?.codigoInvitacion||'').trim().toLowerCase(),usaInvitacion=codigoValido(codigo);
 if(!usaInvitacion&&(propiedad.size>20||!propiedad.docs.some(d=>{const j=d.data();return jugador(j)&&nombre(j.nombre)===nombre(propio.nombre)&&(!j.authUid||j.authUid===uid)})))return noConfirmada();
 if(usaInvitacion&&!invitacionValida((await db.collection('invitaciones_alta_privadas').doc(id).get()).data(),id,uid,email,solicitud,codigo,Date.now()))return noConfirmada();
 const consulta=await leerCatalogoPlantillas(db,[],solicitud.categoria,env,{conCobertura:true});
 if(consulta.cobertura.actas!=='consultado'||consulta.cobertura.categorias.length!==1||consulta.cobertura.categorias[0].lote==='no-disponible')return noConfirmada();
 const catalogo=consulta.plantilla;
 return db.runTransaction(async tx=>{
  const perfilRef=db.collection('perfiles').doc(id),inversoRef=db.collection('vinculos_convocatorias_perfiles').doc(id);
  const [perfilDoc,inverso,plantillas,perfiles]=await Promise.all([
   tx.get(perfilRef),tx.get(inversoRef),tx.get(db.collection('plantilla').limit(101)),tx.get(db.collection('perfiles').limit(101))
  ]);
  const perfil=perfilDoc.data();
  if(!jugador(perfil)||perfil.authUid!==uid||correo(perfil.correo)!==email)return {estado:'denegada'};
  if(perfil.categoria||perfil.dorsal||inverso.exists||plantillas.size>100||perfiles.size>100)return noConfirmada();
  const plantilla=plantillas.docs.map(d=>({...d.data(),id:d.id}));
  const invitacionRef=db.collection('invitaciones_alta_privadas').doc(id);
  if(usaInvitacion&&!invitacionValida((await tx.get(invitacionRef)).data(),id,uid,email,solicitud,codigo,Date.now()))return noConfirmada();
  // La invitación solo acredita un contacto ausente, nunca reemplaza uno existente.
  const candidatos=plantilla.filter(j=>jugador(j)&&categoriaConvocatoria(j.categoria)===solicitud.categoria&&(nombre(j.nombre)===nombre(perfil.nombre)||dorsal(j.dorsal)===solicitud.dorsal));
  const sinContacto=usaInvitacion&&candidatos.length===1&&!correo(candidatos[0].correo)&&!candidatos[0].authUid;
  const ficticia=usaInvitacion&&candidatos.length===0?catalogo.find(j=>categoriaConvocatoria(j.categoria)===solicitud.categoria&&nombre(j.nombre)===nombre(perfil.nombre)&&dorsal(j.dorsal)===solicitud.dorsal):null;
  const baseComparacion=sinContacto?plantilla.map(j=>j.id===candidatos[0].id?{...j,correo:email}:j):ficticia?[...plantilla,{...ficticia,correo:email}]:plantilla;
  const coincidencia=compararInscripcionInterna({solicitud,nombrePerfil:perfil.nombre,correoVerificado:email,uid,plantilla:baseComparacion,catalogo});
  if(coincidencia.estado!=='datos-coinciden')return noConfirmada();
  const ficha=baseComparacion.find(j=>jugador(j)&&categoriaConvocatoria(j.categoria)===solicitud.categoria&&nombre(j.nombre)===nombre(perfil.nombre)&&dorsal(j.dorsal)===solicitud.dorsal);
  if(!idValido(ficha?.id)||ficha.id.startsWith('reg_alta_'))return noConfirmada();
  if(perfiles.docs.some(d=>{
   if(d.id===id)return false;
   const p=d.data();
   return jugador(p)&&(categoriaConvocatoria(p.categoria)===solicitud.categoria&&(nombre(p.nombre)===nombre(perfil.nombre)||dorsal(p.dorsal)===solicitud.dorsal)||nombre(p.nombre)===nombre(perfil.nombre)&&correo(p.correo)===email);
  }))return noConfirmada();
  const directoRef=db.collection('vinculos_convocatorias_privados').doc(ficha.id);
  if((await tx.get(directoRef)).exists)return noConfirmada();
  const ts=marcaTiempo();
  if(usaInvitacion){
   tx.update(invitacionRef,{estado:'consumida',consumidaEn:ts});
   if(sinContacto)tx.update(db.collection('plantilla').doc(ficha.id),{correo:email});
   if(ficticia)tx.create(db.collection('plantilla').doc(ficha.id),{nombre:ficha.nombre,categoria:nombresCategoria[solicitud.categoria],dorsal:solicitud.dorsal,posicion:solicitud.posicion,correo:email,rol:'Jugador',goles:0,creadoEn:ts});
  }
  tx.update(perfilRef,{categoria:nombresCategoria[solicitud.categoria],dorsal:solicitud.dorsal,posicion:solicitud.posicion,actualizadoEn:ts});
  tx.create(inversoRef,{jugadorId:ficha.id,estado:'activo',creadoEn:ts});
  tx.create(directoRef,{perfilId:id,authUid:uid,estado:'activo',creadoPor:'verificacion-interna',posicionValidada:solicitud.posicion,creadoEn:ts});
  tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:uid,actorRole:'Jugador',action:'vincular_alta_interna',resource:'plantilla',resourceId:ficha.id,createdAt:ts});
  return {estado:'confirmada'};
 });
}

