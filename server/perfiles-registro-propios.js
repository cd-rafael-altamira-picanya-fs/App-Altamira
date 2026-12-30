const correoNormal = v => String(v || '').trim().toLowerCase();

export async function leerPerfilesRegistroPropios(db, identity) {
  const uid = identity?.uid, correo = correoNormal(identity?.email);
  if (!uid || !correo || identity.email_verified !== true) return {error:'verificacion'};
  const snap = await db.collection('perfiles').where('authUid','==',uid).limit(101).get();
  if (snap.docs.length > 100) return {error:'limite'};
  const perfiles = snap.docs.flatMap(d => {
    const p = d.data();
    if (p.authUid !== uid || correoNormal(p.correo) !== correo || p.rol !== 'Jugador' || p.gestionProfileId || p.esReservaDirectiva) return [];
    return [{id:d.id, authUid:uid, correo, rol:'Jugador', nombre:p.nombre || '', categoria:p.categoria || '', dorsal:p.dorsal || '', telefono:p.telefono || '', edad:p.edad || '', foto:p.foto || ''}];
  });
  return {perfiles};
}
