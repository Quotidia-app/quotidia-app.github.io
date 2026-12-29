/* Notifications de Cosylov dans le navigateur. La notification arrive vide : on demande son texte à notre base, puis on l'affiche. Aucune page n'est gardée ici. */
const BASE = new URL('./', self.location).pathname;
const OU = { reponse: 'reponse', photo: 'nos-photos', video: 'nos-photos', mot: 'petits-mots', jeu: 'a-distance', histoire: 'histoires', film: 'histoires' };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil((async () => {
  let c = {}, x = null;
  try {
    c = await (await (await caches.open('cosylov-push')).match('/cosylov-push')).json();
    const r = await fetch(c.url + '/rest/v1/rpc/push_dernier', { method: 'POST', headers: { apikey: c.cle, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_jeton: c.jeton, p_qui: c.qui }) });
    if (r.ok) x = await r.json();
  } catch {}
  await self.registration.showNotification('Cosylov', { body: (x && x.texte) || c.texte || '💞', icon: BASE + 'icone-192.png', badge: BASE + 'badge.png', tag: 'cosylov-' + ((x && x.type) || ''), renotify: true, data: { ou: (x && OU[x.type]) || '' } });
})()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const adresse = BASE + (e.notification.data.ou || '');
  e.waitUntil((async () => {
    const l = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => new URL(c.url).pathname.startsWith(BASE));
    if (l[0]) { await l[0].focus(); if (l[0].navigate) return l[0].navigate(adresse).catch(() => {}); return; }
    return self.clients.openWindow(adresse);
  })());
});
