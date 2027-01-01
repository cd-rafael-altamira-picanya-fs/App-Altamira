import {avisoEditable} from './escrituras-avisos-club.js';
import { categoriaConvocatoria } from './convocatorias.js';

const categorias = new Set(['benjamin|m','alevin|m','juvenil|m','promocion valenta|f']);
const idValido = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,180}$/.test(v);
const texto = (valor, limite) => typeof valor === 'string' ? valor.slice(0, limite) : '';

// user procede de authorizeAttendance: token verificado y sesión de gestión vigente.
export async function alcanceLecturaAvisos(db, user, perfilId) {
  if (!user?.uid || user.error) return null;
  if (user.management) {
    return ['directiva','dani','sergio'].includes(user.management.profileId) ? {gestion:true} : null;
  }
  if (!idValido(perfilId)) return null;
  return db.runTransaction(async tx => {
    const perfil = (await tx.get(db.collection('perfiles').doc(perfilId))).data();
    if (!perfil || perfil.authUid !== user.uid || perfil.rol !== 'Jugador' || perfil.gestionProfileId || perfil.esReservaDirectiva) return null;
    const inverso = (await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(perfilId))).data();
    if (inverso?.estado !== 'activo' || !idValido(inverso.jugadorId)) return null;
    const [vSnap,jSnap] = await Promise.all([
      tx.get(db.collection('vinculos_convocatorias_privados').doc(inverso.jugadorId)),
      tx.get(db.collection('plantilla').doc(inverso.jugadorId))
    ]);
    const vinculo=vSnap.data(), jugador=jSnap.data();
    if (vinculo?.estado!=='activo'||vinculo.authUid!==user.uid||vinculo.perfilId!==perfilId||!jugador||
      /directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(jugador.rol||''))) return null;
    const categoria=categoriaConvocatoria(jugador.categoria);
    return categorias.has(categoria) ? {gestion:false,categoria} : null;
  });
}

// Solo campos necesarios para Noticias; nunca devolver el documento completo.
export function proyectarAvisosClub(avisos, alcance) {
  if (!alcance) return [];
  return avisos.filter(a => {
    if (alcance.gestion) return true;
    if (a.tipo === 'recordatorio') return false; // Puede contener información de gestión.
    if (typeof a.categoria !== 'string' && a.categoria != null) return false;
    return !String(a.categoria||'').trim() || categoriaConvocatoria(a.categoria)===alcance.categoria;
  }).map(a => ({
    ...(alcance.gestion && avisoEditable(a) ? {editable:true} : {}),
    id: texto(a.id,180), titulo:texto(a.titulo,250), mensaje:texto(a.mensaje,12000),
    autor:texto(a.autor,150), rolAutor:texto(a.rolAutor,60),
    categoria:texto(a.categoria,80), urgente:a.urgente===true,
    revision:Number.isSafeInteger(a.revision)&&a.revision>=0?a.revision:0,
    ...(Number.isFinite(a.createdAt?.seconds)?{createdAt:{seconds:a.createdAt.seconds}}:{})
  }));
}
