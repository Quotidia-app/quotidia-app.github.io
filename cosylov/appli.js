// LIENS D'INSTALLATION, au même endroit pour toutes les pages (soir, 3-2-1, lier). À remplir le jour de la sortie. Vide = « arrive bientôt ».
const APPLI = { ios: '', android: '' };
const lienAppli = () => (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? APPLI.ios : /android/i.test(navigator.userAgent) ? APPLI.android : '');
