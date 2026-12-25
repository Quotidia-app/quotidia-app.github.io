// Commun aux 3 pages. Tout texte venu d'un utilisateur passe par textContent (jamais innerHTML).
const URL_BASE = window.AMB_TEST || 'https://c--2e017ad2-7e54-440b-aa70-7b4ca24e52b8-prod.lovable.cloud';
const PUB = 'sb_publishable_LR76JRiR7bUgZ97zf3cVyQ_tfF4fGfC'; // clé publique, déjà dans l'appli
const $ = (s) => document.querySelector(s);
const memoire = { lire: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, ecrire: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let L = new URLSearchParams(location.search).get('lang') || memoire.lire('amb.langue') || ((navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en');
if (L !== 'en') L = 'fr';
const t = (fr, en) => (L === 'en' ? en : fr);
document.documentElement.lang = L;
async function rpc(f, corps) {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(corps || {}) });
  const x = await r.text();
  if (!r.ok) throw Object.assign(new Error(x.slice(0, 200)), { statut: r.status, refus: /42501/.test(x), absent: r.status === 404 });
  return x ? JSON.parse(x) : null;
}
/** el('p', { class: 'doux' }, 'texte', enfant…) */
function el(nom, attrs, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs || {})) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); }
  e.append(...enfants.filter((x) => x != null && x !== false));
  return e;
}
/** Remplace le contenu de la page en ignorant les blocs absents (null / false). */
const afficher = (p, ...x) => p.replaceChildren(...x.filter((e) => e != null && e !== false));
const argent = (n, d) => { try { return new Intl.NumberFormat(L === 'en' ? 'en-GB' : 'fr-BE', { style: 'currency', currency: d }).format(n); } catch { return `${n} ${d}`; } };
function boutonCopier(texte, nom) {
  const b = el('button', { type: 'button', class: 'second', onclick: async () => {
    try { await navigator.clipboard.writeText(texte()); b.textContent = t('Copié ✓', 'Copied ✓'); } catch { b.textContent = t('Appuie longtemps sur le texte pour le copier', 'Press and hold the text to copy it'); }
    setTimeout(() => { b.textContent = nom; }, 2500);
  } }, nom);
  return b;
}
/** Clé personnelle : dans l'adresse après « # » (jamais envoyée au site), puis gardée sur ce téléphone. */
function cle(nom) {
  const h = location.hash.slice(1).trim();
  if (/^[A-Z0-9]{20,60}$/.test(h)) { memoire.ecrire(nom, h); return h; }
  return memoire.lire(nom);
}
const RETOURS = {
  mention: ['Il manque « Publicité » ou « Collaboration commerciale » dans la légende. C’est obligatoire.', 'The caption is missing “Advertisement” or “#ad”. This is mandatory.'],
  mention_debut: ['Mets « Publicité » tout au début de la légende : plus loin, on ne le voit pas.', 'Put “Advertisement” at the very start of the caption: further down, nobody sees it.'],
  code: ['Ton code n’est pas dans la légende. Sans lui, tes ventes ne te sont pas comptées.', 'Your code is not in the caption. Without it, your sales are not counted.'],
  autre_code: ['Un autre code que le tien apparaît', 'A code that isn’t yours appears'],
  sujet: ['On ne comprend pas que la vidéo parle de Cosylov.', 'It isn’t clear that the video is about Cosylov.'],
  nom: ['Le nom est mal écrit (c’est « Cosylov »)', 'The name is misspelled (it’s “Cosylov”)'],
  officiel: ['La vidéo donne l’impression de venir du compte officiel. Dis que tu es ambassadeur.', 'The video looks like it comes from the official account. Say you are an ambassador.'],
  promesse: ['Promesse à retirer', 'Promise to remove'],
  faux: ['Information inexacte à corriger', 'Inaccurate claim to correct'],
  sensible: ['Passage à vérifier par une personne', 'Passage a person needs to check'],
  son_absent: ['Le son n’a pas pu être lu : une personne va vérifier.', 'The sound could not be read: a person will check.'],
  mineur: ['Une personne va vérifier l’âge des participants.', 'A person will check the participants’ ages.'],
  incertain: ['Le robot n’est pas sûr : une personne va vérifier.', 'The robot isn’t sure: a person will check.'],
  compte: ['Le lien vient d’un compte que tu n’as pas déclaré', 'The link comes from an account you didn’t declare'],
  introuvable: ['Vidéo introuvable, privée ou supprimée.', 'Video not found, private or deleted.'],
  libre: ['', ''],
};
const phrase = (r) => { const p = RETOURS[r.c]; const base = p ? p[L === 'en' ? 1 : 0] : r.c; return base && r.d ? `${base} : « ${r.d} »` : base || r.d || ''; };
document.addEventListener('DOMContentLoaded', () => {
  const b = $('#langue'); if (!b) return;
  b.textContent = t('English', 'Français');
  b.addEventListener('click', () => { memoire.ecrire('amb.langue', L === 'en' ? 'fr' : 'en'); const u = new URL(location.href); u.searchParams.delete('lang'); if (u.href === location.href) location.reload(); else { history.replaceState(null, '', u); location.reload(); } });
});
