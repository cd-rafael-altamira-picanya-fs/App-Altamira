const normal=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').toLowerCase();
const nombreValido=v=>typeof v==='string'&&v.trim().length>=2&&v.trim().length<=120&&!/[\u0000-\u001f\u007f]/.test(v);
const telefonoValido=v=>typeof v==='string'&&/^\+?\d{6,20}$/.test(v);
const propio=(p,uid)=>p?.authUid===uid&&p.rol==='Jugador'&&!p.gestionProfileId&&!p.esReservaDirectiva;
const campos=new Set(['action','perfilId','nombre','telefono','nombreAnterior','telefonoAnterior']);
export function prepararEdicionFicha(user,body){
 if(!user?.uid||user.error||user.management)return {error:'permiso'};
 if(!body||Object.keys(body).some(k=>!campos.has(k))||typeof body.perfilId!=='string'||!/^[a-zA-Z0-9_-]{1,180}$/.test(body.perfilId)||!nombreValido(body.nombre)||!telefonoValido(body.telefono)||typeof body.nombreAnterior!=='string'||body.nombreAnterior.length>150||typeof body.telefonoAnterior!=='string'||body.telefonoAnterior.length>40)return {error:'datos'};
 return {uid:user.uid,id:body.perfilId,nombre:body.nombre.trim().replace(/\s+/g,' '),telefono:body.telefono,nombreAnterior:body.nombreAnterior,telefonoAnterior:body.telefonoAnterior};
}
export async function guardarEdicionFicha(db,op,marcaTiempo){
 return db.runTransaction(async tx=>{
  const ref=db.collection('perfiles').doc(op.id);
  const p=(await tx.get(ref)).data();
  if(!propio(p,op.uid))return {estado:'denegado'};
  const nombre=String(p.nombre||''),telefono=String(p.telefono||'');
  if(nombre===op.nombre&&telefono===op.telefono)return {estado:'sin_cambios',nombre,telefono};
  if(nombre!==op.nombreAnterior||telefono!==op.telefonoAnterior)return {estado:'conflicto'};
  if(nombre!==op.nombre){
   // La identidad deportiva vinculada solo puede corregirse mediante gestión.
   const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(op.id))).data();
   if(inv||p.categoria||p.dorsal)return {estado:'nombre_protegido'};
   const otros=await tx.get(db.collection('perfiles').where('authUid','==',op.uid).limit(20));
   if(otros.size>=20||otros.docs.some(d=>d.id!==op.id&&normal(d.data().nombre)===normal(op.nombre)))return {estado:'nombre_duplicado'};
  }
  tx.update(ref,{nombre:op.nombre,telefono:op.telefono,actualizadoEn:marcaTiempo()});
  return {estado:'guardada',nombre:op.nombre,telefono:op.telefono};
 });
}
