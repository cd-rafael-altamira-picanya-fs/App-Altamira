/* Servicio push aislado: no almacena fichas ni intercepta peticiones. */
self.addEventListener('push', event => {
  if (self.location.hostname !== 'app-altamira-fuj8-git-pruebas-app-altamira.vercel.app') return;
  event.waitUntil(self.registration.showNotification('Nuevo aviso del club', {
    body: 'Abre App Altamira para consultar el aviso.',
    icon: '/escudo.png?v=2a6508965b22',
    tag: 'altamira-aviso',
    data: { ruta: '/' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existente = ventanas.find(v => new URL(v.url).origin === self.location.origin);
    if (existente) return existente.focus();
    return self.clients.openWindow('/');
  })());
});
