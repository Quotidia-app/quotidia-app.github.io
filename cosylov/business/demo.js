// Mode exemple (?demo) : personnes inventées, rien n'est envoyé ni enregistré. Mêmes réponses que la vraie base.
const DEMO = new URLSearchParams(location.search).has('demo');
if (DEMO) {
  const g = (id, prenom, sait, ville, aides, langues = ['fr']) => ({ id, prenom, sait: t(...sait), ville, aides, langues, exemple: null, depuis: '2026-10-05' });
  const G = [g(2, 'Karim', ['Je trouve des clients et je sais parler aux commerçants', 'I find clients and know how to talk to shop owners'], 'Bruxelles', 6), g(3, 'Ana', ['Montage vidéo pour restaurants', 'Video editing for restaurants'], 'Lille', 3, ['fr', 'es']), g(4, 'Tom', ['Petits sites pour artisans', 'Simple websites for tradespeople'], null, 2, ['fr', 'en']), g(5, 'Zoé', ['Cours de maths et de sciences', 'Maths and science lessons'], 'Liège', 4), g(6, 'Sam', ['Contrats, factures et papiers', 'Contracts, invoices and paperwork'], 'Paris', 5, ['fr', 'en'])];
  const E = { moi: { id: 1, prenom: 'Léa', fiche: null }, reglages: { part: 0.1, palier: 3000, part_haut: 0.05, mois: 0 }, publie: false, guide: { peut: true, ventes: 20, moins: 0.02, max: 2, plein: 0.1, propose: false, veut: false, mien: null, debutants: [] },
    nouvelles: [{ id: 1, genre: 'victoire', prenom: 'Zoé', texte: t('3 élèves cette semaine, tous venus du bouche-à-oreille !', '3 pupils this week, all through word of mouth!'), bravos: 4, bravo: false }, { id: 2, genre: 'astuce', prenom: 'Karim', texte: t('Je passe voir les restaurants à 15 h, jamais à midi. Ils ont le temps de parler.', 'I visit restaurants at 3 pm, never at noon. They have time to talk.'), bravos: 7, bravo: false }],
    demandes: [{ id: 1, prenom: 'Karim', besoin: t('Un restaurant veut 3 vidéos. Qui peut filmer à Bruxelles ?', 'A restaurant wants 3 videos. Who can film in Brussels?'), genre: 'projet', pour_moi: true, place: false, repondu: false }, { id: 2, prenom: 'Tom', besoin: t('Quelqu’un qui parle néerlandais pour relire une page', 'Someone who speaks Dutch to proofread a page'), genre: 'coup', pour_moi: false, place: true, repondu: false }],
    miennes: [], contacts: [], projets: [] };
  let n = 100; const ok = { ok: true };
  const lier = (id) => { const q = G.find((x) => x.id === id); if (q && !E.contacts.some((c) => c.qui.id === id)) E.contacts.push({ qui: q, contact: `${q.prenom.toLowerCase()}@exemple.be` }); };
  const F = {
    fam_accueil: () => JSON.parse(JSON.stringify(E)),
    fam_fiche: (p) => { E.moi.fiche = { sait: p.p_sait, langues: p.p_langues, ville: p.p_ville, contact: p.p_contact, exemple: p.p_exemple, dispo: p.p_dispo }; return ok; },
    fam_trouver: (p) => { const s = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const m = s(p.p_texte).split(/[^a-z]+/).filter((w) => w.length > 3).map((w) => w.slice(0, 5)); const r = G.filter((x) => m.some((w) => s(x.sait).includes(w))); return { gens: r.slice(0, 3) }; },
    fam_demander: (p) => { const q = G.find((x) => x.id === p.p_pour) || G[1]; E.miennes.unshift({ id: ++n, besoin: p.p_besoin, genre: p.p_genre, pour: p.p_pour ? q.prenom : null, reponses: [{ id: n, mot: t('Avec plaisir, dis-moi quand.', 'With pleasure, tell me when.'), accepte: !!p.p_pour, qui: q }] }); if (p.p_pour) lier(q.id); return ok; },
    fam_repondre: (p) => { const d = E.demandes.find((x) => x.id === p.p_demande); if (d.pour_moi) { E.demandes = E.demandes.filter((x) => x !== d); lier(G.find((x) => x.prenom === d.prenom).id); } else d.repondu = true; return ok; },
    fam_choisir: (p) => { E.miennes.forEach((d) => d.reponses.forEach((r) => { if (r.id === p.p_reponse) { r.accepte = true; lier(r.qui.id); } })); return ok; },
    fam_passer: (p) => { E.demandes.find((x) => x.id === p.p_demande).pour_moi = false; return ok; },
    fam_clore: (p) => { E.miennes = E.miennes.filter((x) => x.id !== p.p_demande); return ok; },
    fam_nouvelle: (p) => { E.publie = true; E.nouvelles.unshift({ id: ++n, genre: p.p_genre, prenom: 'Léa', texte: p.p_texte, mienne: true, bravos: 0, bravo: false }); return ok; },
    fam_bravo: (p) => { const x = E.nouvelles.find((y) => y.id === p.p_nouvelle); x.bravo = !x.bravo; x.bravos += x.bravo ? 1 : -1; return ok; },
    fam_projet: (p) => { const r = Math.max(0, 3000 - E.reglages.mois), c = Math.min(p.p_montant, r) * 0.1 + Math.max(0, p.p_montant - r) * 0.05; E.reglages.mois += p.p_montant; E.projets.unshift({ id: ++n, titre: p.p_titre, montant: p.p_montant, devise: 'EUR', cosylov: c, statut: 'accord', mien: true, parts: p.p_parts.map((x) => ({ prenom: x.amb === 1 ? 'Léa' : G.find((y) => y.id === x.amb).prenom, pct: x.pct, accord: true, moi: x.amb === 1 })) }); return ok; },
    fam_accord: () => ok, fam_fini: (p) => { E.projets.find((x) => x.id === p.p_projet).statut = 'fini'; return ok; }, fam_signaler: () => ok, fam_vouloir_guide: (p) => { E.guide.veut = p.p_oui; E.guide.mien = p.p_oui ? { qui: G[0], contact: 'karim@exemple.be', demander: false } : null; return ok; },
    fam_guide_avis: () => { E.guide.mien = null; return ok; }, fam_guider: (p) => { E.guide.propose = p.p_oui; E.guide.debutants = p.p_oui ? [{ qui: G[2], contact: 'tom@exemple.be', confirme: false }] : []; return ok; }, fam_quitter: () => { E.moi.fiche = null; return ok; },
  };
  rpc = async (f, corps) => F[f](corps);
}
