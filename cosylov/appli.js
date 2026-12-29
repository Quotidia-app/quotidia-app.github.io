// LIENS D'INSTALLATION, au même endroit pour toutes les pages (soir, 3-2-1, lier). À remplir le jour de la sortie. Vide = « arrive bientôt ».
const APPLI = { ios: '', android: '' };
// Cosylov dans le navigateur (cosylov/app/, fabriqué par tools/navigateur/construire.sh du dépôt de l'appli) : pour Android tant que l'appli n'y est pas.
const NAVIGATEUR = '/cosylov/app/';
const surAndroid = /android/i.test(navigator.userAgent);
const surIphone = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const enNavigateur = () => surAndroid && !APPLI.android;
const lienAppli = (code) => (surIphone ? APPLI.ios : surAndroid ? APPLI.android || NAVIGATEUR + (code ? 'lier?c=' + code : '') : '');
