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
/** Fonction serveur des versements (identité, compte bancaire). Pas encore branchée = null. */
async function versements(corps) {
  try { const r = await fetch(`${URL_BASE}/functions/v1/versements`, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) }); return await r.json(); } catch { return null; }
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
/** Une photo choisie, réduite et refaite en JPEG (le lieu et l'heure cachés dans le fichier disparaissent). `lire()` = base64, ou null. */
function choixPhoto(nom) {
  let data = null; const vue = el('img', { alt: t('Ta photo', 'Your photo'), hidden: true, style: 'max-width:100%;border-radius:12px;margin-top:10px' }), m = el('p', { class: 'msg', role: 'status' });
  const f = el('input', { type: 'file', accept: 'image/*', style: 'display:block;max-width:100%;margin-top:6px', onchange: async () => {
    data = null; vue.hidden = true; m.textContent = ''; const x = f.files[0]; if (!x) return;
    try {
      const i = await createImageBitmap(x), r = Math.min(1, 1000 / Math.max(i.width, i.height)), c = el('canvas', { width: Math.round(i.width * r), height: Math.round(i.height * r) });
      c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); let q = 0.75, u = c.toDataURL('image/jpeg', q); while (u.length > 380000 && q > 0.3) { q -= 0.15; u = c.toDataURL('image/jpeg', q); }
      data = u.split(',')[1]; vue.src = u; vue.hidden = false;
    } catch { m.textContent = t('Cette photo ne s’ouvre pas. Essaie avec une autre.', 'This photo won’t open. Try another one.'); }
  } });
  return { bloc: el('label', {}, nom, f, vue, m), lire: () => data };
}
const photo = (x, dit) => x && el('figure', { style: 'margin:12px 0' }, el('img', { src: `data:image/jpeg;base64,${x}`, alt: dit, style: 'max-width:100%;border-radius:12px;display:block' }), el('figcaption', { class: 'doux' }, dit));
const etoiles = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
/** Clé personnelle : dans l'adresse après « # » (jamais envoyée au site), puis gardée sur ce téléphone. */
function cle(nom) {
  const h = location.hash.slice(1).trim();
  if (/^[A-Z0-9]{20,60}$/.test(h)) { memoire.ecrire(nom, h); return h; }
  return memoire.lire(nom);
}
const RETOURS = {
  mention: ['Il manque « Publicité » ou « Collaboration commerciale » dans la légende. C’est obligatoire.', 'The caption is missing “Advertisement” or “#ad”. This is mandatory.'],
  conseil_mention: ['Conseil : mets « Publicité » au début de la légende, c’est plus sûr pour toi.', 'Tip: put “Advertisement” at the start of the caption, it’s safer for you.'],
  conseil_nom: ['Conseil : ça s’écrit « Cosylov ».', 'Tip: it’s spelled “Cosylov”.'],
  code: ['Ton code n’est pas dans la légende. Sans lui, tes ventes ne te sont pas comptées.', 'Your code is not in the caption. Without it, your sales are not counted.'],
  autre_code: ['Un autre code que le tien apparaît', 'A code that isn’t yours appears'],
  officiel: ['La vidéo donne l’impression de venir du compte officiel. Dis que tu es ambassadeur.', 'The video looks like it comes from the official account. Say you are an ambassador.'],
  promesse: ['Promesse à retirer', 'Promise to remove'],
  faux: ['Information inexacte à corriger', 'Inaccurate claim to correct'],
  sensible: ['Passage à vérifier par une personne', 'Passage a person needs to check'],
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
