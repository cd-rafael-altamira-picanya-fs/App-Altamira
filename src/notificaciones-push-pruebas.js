// Clave pública VAPID: no contiene credenciales privadas.
const VAPID_PUBLICA = 'BObUX9QdwBMxAWVTvTzWRAU6I76Dt6TJhp3ZQ9rAnwQdHoqjUG9HijIqnvyD5M07y-jLXkN48iBE9YUxY_UAdJw';

export async function obtenerTokenPushPruebas(auth, registration) {
  if (auth?.app?.options?.projectId !== 'altamira-pruebas' ||
      auth.app.options.messagingSenderId !== '85341156496' ||
      !auth.currentUser?.emailVerified) {
    throw new Error('Notificaciones push disponibles únicamente en Altamira pruebas con correo verificado.');
  }
  if (!registration || typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    throw new Error('Se requiere permiso de notificaciones y un servicio web registrado.');
  }
  const { getMessaging, getToken, isSupported } = await import('firebase/messaging');
  if (!(await isSupported())) throw new Error('Este navegador no admite notificaciones push.');
  return getToken(getMessaging(auth.app), { vapidKey: VAPID_PUBLICA, serviceWorkerRegistration: registration });
}

export async function registrarPushPruebas(auth, preferencia) {
  if (location.hostname !== 'app-altamira-fuj8-git-pruebas-app-altamira.vercel.app' ||
      auth?.app?.options?.projectId !== 'altamira-pruebas' ||
      !auth.currentUser?.emailVerified || !['todas','urgentes'].includes(preferencia))
    throw new Error('Registro push no disponible en esta sesión.');
  if (!('serviceWorker' in navigator) || Notification.permission !== 'granted')
    throw new Error('Activa los permisos de notificaciones primero.');
  const usuario = auth.currentUser;
  const registration = await navigator.serviceWorker.register('/altamira-push-sw.js', {scope:'/'});
  const token = await obtenerTokenPushPruebas(auth, registration);
  if (!token || auth.currentUser !== usuario) throw new Error('Sesión cambiada o dispositivo no disponible.');
  const respuesta = await fetch('/api/dispositivos-push', {
    method:'POST', headers:{'Content-Type':'application/json',Authorization:'Bearer '+await usuario.getIdToken()},
    body:JSON.stringify({accion:'registrar',token,preferencia})
  });
  if (!respuesta.ok) throw new Error('Registro push no confirmado por el servidor.');
  return true;
}

export async function retirarPushPruebas(auth) {
  if (location.hostname !== 'app-altamira-fuj8-git-pruebas-app-altamira.vercel.app' ||
      auth?.app?.options?.projectId !== 'altamira-pruebas' || !auth.currentUser)
    throw new Error('Sesión de pruebas requerida.');
  const usuario=auth.currentUser;
  const {getMessaging,deleteToken,isSupported}=await import('firebase/messaging');
  if (!(await isSupported())) return false;
  // Revocar el token local evita que el dispositivo siga recibiendo mensajes.
  // El servidor deberá retirar los tokens inválidos al procesar envíos.
  const eliminado=await deleteToken(getMessaging(auth.app));
  if(auth.currentUser!==usuario || !eliminado) throw new Error('Retirada push no confirmada.');
  return true;
}
