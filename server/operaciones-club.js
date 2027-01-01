import {createHash} from 'node:crypto';
import {configuracionPreparacionReal, cuentaPreparacionReal} from './preparacion-registro-real.js';
import {proyectoAltaPruebas} from './alta-jugador.js';
import {entornoTecnicoPruebas} from './trabajo-tecnico.js';

const personales = new Set(['visita-global','editar-ficha-personal-segura']);
const noticias = new Set(['avisos-club-seguros','guardar-aviso-club-seguro']);
const deporte = new Set(['trabajo-tecnico','cuaderno-entrenador','normativa-liga-interna','resultados-internos-liga']);

// Comprueba únicamente el destino. Cada ruta conserva sus controles de sesión,
// pertenencia, rol y propiedad. Nunca habilita el acceso directo desde el cliente.
export function destinoOperacionClub(env, operacion) {
  if (!personales.has(operacion) && !noticias.has(operacion) && !deporte.has(operacion)) return null;
  if (env.VERCEL_ENV !== 'preview' || env.VERCEL_GIT_COMMIT_REF !== 'pruebas') return null;
  if (deporte.has(operacion) ? entornoTecnicoPruebas(env) : proyectoAltaPruebas(env)) return 'aislado';
  // Limitar las operaciones del club al mismo despliegue verificado de la app.
  if (env.ALTAMIRA_REGISTRO_REAL_HABILITADO !== 'true' || env.VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO !== 'true' ||
      !configuracionPreparacionReal(env) || !cuentaPreparacionReal(env)) return null;
  return 'club';
}

// Una sesión de Firebase se mantiene al renovar el token, recargar o cambiar de
// ficha. El navegador no proporciona ni el identificador de cuenta ni la hora.
export async function registrarVisitaClub(db, identity) {
  if (!identity?.uid || identity.email_verified !== true ||
      !Number.isSafeInteger(identity.auth_time) || identity.auth_time < 1) return null;
  const ref = db.collection('estadisticas_app').doc('visitas_pruebas');
  const key = createHash('sha256').update(identity.uid).digest('hex');
  const marker = ref.collection('sesiones').doc(key);
  return db.runTransaction(async tx => {
    const [count,last] = await Promise.all([tx.get(ref),tx.get(marker)]);
    const total = count.exists ? count.data()?.total : 0;
    const anterior = last.exists ? last.data()?.authTime : 0;
    if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(anterior) || anterior < 0) return null;
    if (anterior >= identity.auth_time) return total;
    if (total === Number.MAX_SAFE_INTEGER) return null;
    tx.set(marker, {authTime:identity.auth_time}, {merge:true});
    tx.set(ref, {total:total+1}, {merge:true});
    return total+1;
  });
}
