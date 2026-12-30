import { esAltaPendiente } from '../src/registro-familiar.js';

const correoNormal = v => String(v || '').trim().toLowerCase();

// Barrera temporal del piloto. No concede permisos: las rutas conservan
// sus propias comprobaciones de identidad, rol y sesión de gestión.
export async function permitirRutaClubEnPiloto(db, identity) {
  const uid=identity?.uid, correo=correoNormal(identity?.email);
  if (!uid || !correo || identity.email_verified !== true) return false;
  // La cuenta compartida necesita después su sesión individual habitual.
  if (correo === 'texterdgc@gmail.com') return true;
  const snap=await db.collection('perfiles').where('authUid','==',uid).limit(101).get();
  if (snap.docs.length > 100) return false;
  return snap.docs.some(d => {
    const p=d.data();
    return !esAltaPendiente(d.id) && p.authUid===uid &&
      correoNormal(p.correo)===correo && p.rol==='Jugador' &&
      !p.gestionProfileId && !p.esReservaDirectiva;
  });
}
