import {categoriaConvocatoria} from './convocatorias.js';
import {esGestionCompartida} from './gestion-compartida.js';
export const CATEGORIAS_ALTA=['Benjamín ♂','Juvenil ♂','Alevín ♂','Promoción Valenta ♀'];
const normal=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').toLowerCase();
const correo=v=>String(v||'').trim().toLowerCase();
const dorsalNormal=v=>/^\d{1,3}$/.test(String(v||'').trim())?String(Number(v)):'';
const jugador=p=>p&&p.rol==='Jugador'&&!p.esReservaDirectiva&&!p.gestionProfileId&&typeof p.authUid==='string'&&p.authUid&&correo(p.correo)&&p.nombre;
export function prepararAltaDeportiva(user,body){
 if(!user?.uid||user.error||!esGestionCompartida(user.management?.profileId))return {error:'permiso'};
 const dorsal=dorsalNormal(body?.dorsal);
 if(!body||Object.keys(body).some(k=>!['action','perfilId','categoria','dorsal','confirmacion'].includes(k))||!/^alta_[a-f0-9]{64}$/.test(body.perfilId||'')||!CATEGORIAS_ALTA.includes(body.categoria)||!dorsal||Number(dorsal)<1||Number(dorsal)>99||body.confirmacion!==true)return {error:'datos'};
 return {perfilId:body.perfilId,categoria:body.categoria,dorsal,actorUid:user.uid,actorProfileId:user.management.profileId};
}
export async function guardarAltaDeportiva(db,op,verificarUsuario,marcaTiempo){
 const perfilRef=db.collection('perfiles').doc(op.perfilId),jugadorId='reg_'+op.perfilId;
 const rosterRef=db.collection('plantilla').doc(jugadorId),invRef=db.collection('vinculos_convocatorias_perfiles').doc(op.perfilId),vRef=db.collection('vinculos_convocatorias_privados').doc(jugadorId);
 const previo=(await perfilRef.get()).data();
 if(!jugador(previo))return {estado:'denegado'};
 let identity;
 try{identity=await verificarUsuario(previo.authUid);}catch{return {estado:'no_verificada'};}
 if(!identity||identity.disabled||identity.emailVerified!==true||identity.uid!==previo.authUid||correo(identity.email)!==correo(previo.correo))return {estado:'no_verificada'};
 return db.runTransaction(async tx=>{
  const [p,j,i,v]=await Promise.all([tx.get(perfilRef),tx.get(rosterRef),tx.get(invRef),tx.get(vRef)]);
  const perfil=p.data(),plantilla=j.data(),inv=i.data(),vinculo=v.data();
  if(!jugador(perfil)||perfil.authUid!==identity.uid||correo(perfil.correo)!==correo(identity.email))return {estado:'denegado'};
  const cat=categoriaConvocatoria(op.categoria);
  const coincide=x=>categoriaConvocatoria(x?.categoria)===cat&&dorsalNormal(x?.dorsal)===op.dorsal;
  if(coincide(perfil)&&coincide(plantilla)&&inv?.estado==='activo'&&inv.jugadorId===jugadorId&&vinculo?.estado==='activo'&&vinculo.perfilId===op.perfilId&&vinculo.authUid===perfil.authUid)return {estado:'sin_cambios',jugadorId};
  if(perfil.categoria||perfil.dorsal||j.exists||i.exists||v.exists)return {estado:'conflicto'};
  const [plantillas,perfiles]=await Promise.all([tx.get(db.collection('plantilla').limit(101)),tx.get(db.collection('perfiles').limit(101))]);
  if(plantillas.size>100||perfiles.size>100)return {estado:'limite'};
  if([...plantillas.docs,...perfiles.docs.filter(d=>d.id!==op.perfilId)].some(d=>coincide(d.data())))return {estado:'dorsal_ocupado'};
  if(plantillas.docs.some(d=>categoriaConvocatoria(d.data().categoria)===cat&&normal(d.data().nombre)===normal(perfil.nombre)))return {estado:'identidad_ambigua'};
  const timestamp=marcaTiempo();
  tx.update(perfilRef,{categoria:op.categoria,dorsal:op.dorsal,actualizadoEn:timestamp});
  tx.create(rosterRef,{nombre:perfil.nombre,correo:perfil.correo,categoria:op.categoria,dorsal:op.dorsal,rol:'Jugador',goles:0,createdAt:timestamp});
  tx.create(invRef,{jugadorId,estado:'activo',creadoEn:timestamp});
  tx.create(vRef,{perfilId:op.perfilId,authUid:perfil.authUid,estado:'activo',creadoPor:op.actorProfileId,creadoEn:timestamp});
  tx.create(db.collection('auditoria_seguridad').doc(),{actorUid:op.actorUid,actorProfileId:op.actorProfileId,action:'alta_deportiva_pruebas',resource:'plantilla',resourceId:jugadorId,createdAt:timestamp});
  return {estado:'creada',jugadorId};
 });
}
