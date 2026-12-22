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
