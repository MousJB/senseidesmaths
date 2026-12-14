// Données de Défis éclair : paires du memory, familles rapides, décors, code des liens de duel.
// Testé par test-donnees.js (node test-donnees.js).
(function (global) {
  'use strict';
  // Écriture : ^{…} exposant ; [[a||b]] fraction a/b. fn et dfn servent à la vérification numérique.
  const p = (niv, f, d, fn, dfn) => ({ niv, f, d, fn, dfn });
  const e = Math.exp, r = Math.sqrt;
  const PAIRES = [
    p(1, 'x²', '2x', (x) => x * x, (x) => 2 * x),
    p(1, 'x³', '3x²', (x) => x ** 3, (x) => 3 * x * x),
    p(1, 'x⁴', '4x³', (x) => x ** 4, (x) => 4 * x ** 3),
    p(1, 'x⁵', '5x⁴', (x) => x ** 5, (x) => 5 * x ** 4),
    p(1, '[[1||x]]', '−[[1||x²]]', (x) => 1 / x, (x) => -1 / (x * x)),
    p(1, '√x', '[[1||2√x]]', (x) => r(x), (x) => 1 / (2 * r(x))),
    p(1, 'e^{x}', 'e^{x}', (x) => e(x), (x) => e(x)),
    p(1, '5x', '5', (x) => 5 * x, () => 5),
    p(1, '7', '0', () => 7, () => 0),
    p(2, 'x³ − 3x', '3x² − 3', (x) => x ** 3 - 3 * x, (x) => 3 * x * x - 3),
    p(2, '2x³', '6x²', (x) => 2 * x ** 3, (x) => 6 * x * x),
    p(2, 'x² − 4x + 1', '2x − 4', (x) => x * x - 4 * x + 1, (x) => 2 * x - 4),
    p(2, '−3x² + 5', '−6x', (x) => -3 * x * x + 5, (x) => -6 * x),
    p(2, '[[3||x]]', '−[[3||x²]]', (x) => 3 / x, (x) => -3 / (x * x)),
    p(2, '4√x', '[[2||√x]]', (x) => 4 * r(x), (x) => 2 / r(x)),
    p(2, 'x + [[1||x]]', '1 − [[1||x²]]', (x) => x + 1 / x, (x) => 1 - 1 / (x * x)),
    p(2, 'e^{x} + x²', 'e^{x} + 2x', (x) => e(x) + x * x, (x) => e(x) + 2 * x),
    p(2, '2e^{x} − x', '2e^{x} − 1', (x) => 2 * e(x) - x, (x) => 2 * e(x) - 1),
    p(3, 'xe^{x}', '(x + 1)e^{x}', (x) => x * e(x), (x) => (x + 1) * e(x)),
    p(3, 'x²e^{x}', '(x² + 2x)e^{x}', (x) => x * x * e(x), (x) => (x * x + 2 * x) * e(x)),
    p(3, 'e^{2x}', '2e^{2x}', (x) => e(2 * x), (x) => 2 * e(2 * x)),
    p(3, 'e^{−x}', '−e^{−x}', (x) => e(-x), (x) => -e(-x)),
    p(3, '(2x + 1)³', '6(2x + 1)²', (x) => (2 * x + 1) ** 3, (x) => 6 * (2 * x + 1) ** 2),
    p(3, '[[1||x + 1]]', '−[[1||(x + 1)²]]', (x) => 1 / (x + 1), (x) => -1 / (x + 1) ** 2),
    p(3, '[[x||x + 1]]', '[[1||(x + 1)²]]', (x) => x / (x + 1), (x) => 1 / (x + 1) ** 2),
    p(3, '√(2x + 1)', '[[1||√(2x + 1)]]', (x) => r(2 * x + 1), (x) => 1 / r(2 * x + 1)),
    p(3, '[[e^{x}||x]]', '[[(x − 1)e^{x}||x²]]', (x) => e(x) / x, (x) => (x - 1) * e(x) / (x * x)),
  ];

  // Contre-la-montre : seulement des questions qui se font de tête en quelques secondes.
  const RAPIDES = ['auto-coef', 'auto-puissances', 'auto-pourcentage', 'auto-racines', 'auto-developper', 'auto-identites',
    'auto-successives', 'auto-definition', 'auto-monotonie',
    'sd-sommet', 'sd-signe', 'sd-somme', 'sd-forme', 'der-usuelles', 'der-regles', 'der-polynome', 'der-extremum',
    'sui-nature', 'sui-sens', 'sui-somme', 'sui-somme-geom', 'exp-calcul', 'exp-equation', 'exp-proprietes', 'exp-suite',
    'tri-valeurs', 'tri-radians', 'tri-associes', 'ps-coordonnees', 'ps-orthogonal', 'ps-proprietes',
    'geo-normal', 'geo-directeur', 'geo-cercle', 'pro-intersection', 'pro-lineaire', 'pro-loi', 'pro-equiprobabilite', 'pro-reunion'];

  const DECORS = [
    { id: 'torii', nom: 'Le torii sous les cerisiers' }, { id: 'dragon', nom: 'Le dragon de la lune' },
    { id: 'iles', nom: 'Les îles suspendues' }, { id: 'pont', nom: 'Le pont de la pagode' },
    { id: 'chateau', nom: 'Le château du dragon' }, { id: 'temple', nom: 'Le temple des cascades' },
  ];

  // ---------- tirage reproductible : même graine = mêmes questions ----------
  function avecGraine(graine, action) {
    const vrai = Math.random; let a = graine >>> 0;
    Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return action(); } finally { Math.random = vrai; }
  }
  const melange = (t) => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

  // n questions différentes, en faisant tourner les familles
  function tirer(familles, n) {
    const Q = global.SenseiQuestions, vus = new Set(), sortie = []; let file = [];
    for (let essai = 0; sortie.length < n; essai++) {
      if (!file.length) file = melange(familles);
      const q = Q.question(file.pop());
      if (vus.has(q.q) && essai < 400) continue;
      vus.add(q.q); sortie.push(q);
    }
    return sortie;
  }
  const famillesDe = (chap, rapides) => global.SenseiQuestions.FAMILLES.filter((f) => (chap === 'tout' || f.chap === chap) && (!rapides || RAPIDES.includes(f.id)));
  const serieBrute = (graine, chap) => avecGraine(graine, () => tirer(famillesDe(chap, true), 10));
  const serie = (graine, chap) => avecGraine(graine, () => global.SenseiQuestions.parNiveau(tirer(famillesDe(chap, true), 10)));
  function empreinte(qs) {
    let h = 5381; for (const c of qs.map((q) => q.q + q.choix.join()).join()) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0;
    return (h % 46656).toString(36);
  }
  function serieDuel(d) {
    if (!d) return null;
    const qs = serie(d.graine, d.chap);
    if (empreinte(qs) === d.empreinte) return qs;
    const brute = serieBrute(d.graine, d.chap);
    return empreinte(brute) === d.empreinte ? brute : null;
  }

  // ---------- code d'un duel : graine.chapitre.durée.empreinte[.réponses] ----------
  // réponses : 3 caractères par question : 1 ou 0 (juste / faux), puis le temps en dixièmes de seconde (base 36).
  const CHAPS = () => ['tout', ...global.SenseiQuestions.CHAPITRES.map((c) => c.id)];
  function coder(d) {
    const m = [d.graine.toString(36), CHAPS().indexOf(d.chap), d.duree, d.empreinte];
    if (d.reponses) m.push(d.reponses.map((x) => (x.ok ? '1' : '0') + Math.round(x.t * 10).toString(36).padStart(2, '0')).join('') || '-');
    return m.join('.');
  }
  function decoder(code) {
    const m = /^([0-9a-z]{1,7})\.(\d{1,2})\.(60|120)\.([0-9a-z]{1,3})(?:\.((?:[01][0-9a-z]{2}){1,10}|-))?$/.exec(code || '');
    if (!m || !CHAPS()[+m[2]]) return null;
    const graine = parseInt(m[1], 36); if (graine > 0xffffffff) return null;
    const d = { graine, chap: CHAPS()[+m[2]], duree: +m[3], empreinte: m[4], reponses: null };
    if (m[5]) {
      d.reponses = m[5] === '-' ? [] : m[5].match(/.{3}/g).map((s) => ({ ok: s[0] === '1', t: parseInt(s.slice(1), 36) / 10 }));
      if (d.reponses.some((x, i) => x.t > d.duree || (i && x.t < d.reponses[i - 1].t))) return null;
    }
    return d;
  }
  // score puis temps ; une série non terminée compte le temps entier
  const bilan = (reponses, duree) => ({ score: reponses.filter((x) => x.ok).length, temps: reponses.length === 10 ? Math.round(reponses[9].t * 10) / 10 : duree });
  const comparer = (a, b) => Math.sign(a.score - b.score) || Math.sign(b.temps - a.temps);

  const api = { PAIRES, RAPIDES, DECORS, melange, tirer, famillesDe, serieBrute, serie, serieDuel, empreinte, coder, decoder, bilan, comparer };
  global.DefisDonnees = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
