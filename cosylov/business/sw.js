// Notifications de Cosylov Business. Le message arrive sans contenu : on affiche une phrase générale, le détail est dans la page.
const EN = new URL(self.location).searchParams.get('l') === 'en';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil(self.registration.showNotification('Cosylov Business', {
  body: EN ? 'Something new for you: a request, a reply or a project.' : 'Du nouveau pour toi : une demande, une réponse ou un projet.', icon: 'icone-180.png', badge: 'icone-180.png', tag: 'business', renotify: true,
})));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { const c = l.find((x) => x.url.startsWith(self.registration.scope)); return c ? c.focus().then((w) => w.navigate(self.registration.scope)) : self.clients.openWindow(self.registration.scope); })); });
