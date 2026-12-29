// LIENS D'INSTALLATION, au même endroit pour toutes les pages (soir, 3-2-1, lier). À remplir le jour de la sortie. Vide = « arrive bientôt ».
const APPLI = { ios: '', android: '' };
// DATE DE SORTIE PRÉVUE, écrite ici seulement. Si elle change : modifier cette ligne, puis lancer « python3 fabrique/studio/rappel_sortie.py <dossier cosylov> » (dépôt Cadence), qui refait les fichiers de calendrier de rappel/.
const SORTIE = '2027-01-24';
// Bouton « Rappelle-moi » : visible tant que l'appli n'est pas sur l'App Store.
const RAPPEL = { fr: '🔔 Rappelle-moi le jour de la sortie', en: '🔔 Remind me on launch day', es: '🔔 Recuérdamelo el día del lanzamiento', pt: '🔔 Lembra-me no dia do lançamento', de: '🔔 Erinnere mich am Starttag', it: '🔔 Ricordamelo il giorno dell’uscita' };
const lienRappel = (l) => '/cosylov/rappel/?lang=' + (RAPPEL[l] ? l : 'en');
const jourSortie = (l) => new Date(SORTIE + 'T12:00:00').toLocaleDateString(l === 'en' ? 'en-US' : l, { day: 'numeric', month: 'long' });
document.querySelectorAll('[data-rappel]').forEach((e) => { const l = e.dataset.rappel || document.documentElement.lang; if (APPLI.ios) { e.remove(); return; } if (e.tagName === 'A') { e.href = lienRappel(l); const b = e.querySelector('[data-jour]'); if (b) b.textContent = b.dataset.jour.replace('{0}', jourSortie(l)); } });
// Cosylov dans le navigateur (cosylov/app/, fabriqué par tools/navigateur/construire.sh du dépôt de l'appli) : pour Android tant que l'appli n'y est pas.
const NAVIGATEUR = '/cosylov/app/';
const surAndroid = /android/i.test(navigator.userAgent);
const surIphone = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const enNavigateur = () => surAndroid && !APPLI.android;
const lienAppli = (code) => (surIphone ? APPLI.ios : surAndroid ? APPLI.android || NAVIGATEUR + (code ? 'lier?c=' + code : '') : '');
