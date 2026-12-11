// Vérifie chaque famille de questions : node flash/test-questions.js
const Q = require('./questions.js');
let erreurs = 0;
const signale = (f, m, q) => { if (erreurs++ < 40) console.log(`✗ ${f.id} : ${m}\n   ${JSON.stringify(q)}`); };
for (const f of Q.FAMILLES) {
  for (let i = 0; i < 400; i++) {
    let q;
    try { q = Q.question(f); } catch (e) { signale(f, e.message, ''); break; }
    const tout = [q.q, ...q.choix, q.expl].join(' | ');
    if (q.choix.length !== 4 || new Set(q.choix).size !== 4) signale(f, 'choix non distincts', q);
    if (q.bonne < 0) signale(f, 'bonne absente', q);
    if (/NaN|undefined|Infinity|null|\[object|\+ −|− −|\+ \+|- |--|\^\{\}|(^|[^0-9])1x/.test(tout)) signale(f, 'texte suspect', tout);
    if (/(^|[^0-9])-[0-9]/.test(tout)) signale(f, 'tiret au lieu de −', tout);
    if (q.choix.some((c) => c.length > 60)) signale(f, 'choix trop long', q.choix);
  }
}
// ---------- réponse courte ----------
const courtes = Q.FAMILLES.filter((f) => f.courte);
if (courtes.length < 15) { erreurs++; console.log('✗ trop peu de familles à réponse courte :', courtes.length); }
for (const f of courtes) {
  for (let i = 0; i < 400; i++) {
    let q;
    try { q = Q.questionCourte(f); } catch (e) { signale(f, e.message, ''); break; }
    if (Q.valeur(q.reponse) === null) signale(f, 'réponse illisible en mode court', q);
    if (Q.verifier(q, q.reponse) !== true) signale(f, 'la réponse affichée n\'est pas acceptée', q);
    // l'élève tape avec un point au lieu de la virgule, un tiret simple, des espaces
    const tape = q.reponse.replace(/,/g, '.').replace(/−/g, '-').replace(/^x = /, '');
    if (Q.verifier(q, ' ' + tape + ' ') !== true) signale(f, 'saisie « ' + tape + ' » refusée', q);
  }
}
const cas = [
  // [saisie, réponse attendue (texte du site), juste ?]  (null = saisie illisible)
  ['0,5', '1/2', true], ['0.5', '1/2', true], ['1/2', '0,5', true], [' 1 / 2 ', '0,5', true], ['2/4', '1/2', true],
  ['-3', '−3', true], ['−3', '−3', true], ['–3', '−3', true], ['-3/5', '−3/5', true], ['3/-5', '−3/5', true], ['−0,6', 'x = −3/5', true],
  ['x = −3/5', 'x = −3/5', true], ['X=-0.6', 'x = −3/5', true], ['1 000', '1000', true], ['1 000', '1000', true], ['+4', '4', true],
  ['.5', '0,5', true], ['5.', '5', true], ['0,33', '1/3', false], ['3', '−3', false], ['1/3', '0,3', false], ['0,1', '0,10', true],
  ['', '3', null], ['abc', '3', null], ['1/0', '3', null], ['3x', '3', null], ['1,2,3', '3', null], ['√2', '3', null], ['--3', '−3', null],
];
for (const [saisie, rep, attendu] of cas) {
  const q = { valeur: Q.valeur(rep) };
  const r = Q.verifier(q, saisie);
  if (r !== attendu) { erreurs++; console.log(`✗ verifier « ${saisie} » contre « ${rep} » : ${r}, attendu ${attendu}`); }
}
console.log(courtes.length, 'familles à réponse courte,', cas.length, 'cas de saisie vérifiés');

// ---------- familles reliées aux questions de Toits de lune (table FAMS du jeu) ----------
const NOUVELLES = { 'auto-racines': true, 'auto-developper': false, 'auto-images': true, 'auto-affine': true, 'auto-definition': false,
  'auto-monotonie': false, 'sd-forme': false, 'pro-equiprobabilite': true, 'pro-reunion': true }; // id : accepte la réponse courte ?
for (const [id, courte] of Object.entries(NOUVELLES)) {
  const f = Q.FAMILLES.find((x) => x.id === id);
  if (!f) { erreurs++; console.log('✗ famille absente :', id); continue; }
  if (f.courte !== courte) { erreurs++; console.log(`✗ ${id} : réponse courte ${f.courte}, attendu ${courte}`); }
}
// pro-reunion : une probabilité reste entre 0 et 1
for (let i = 0; i < 400; i++) {
  const q = Q.questionCourte(Q.FAMILLES.find((x) => x.id === 'pro-reunion'));
  if (!(q.valeur > 0 && q.valeur <= 1)) { erreurs++; console.log('✗ pro-reunion hors de [0 ; 1] :', q.q, q.reponse); break; }
}

// deux choix d'un QCM ne doivent jamais avoir la même valeur (« 0 » et « −0 », « 1/2 » et « 0,5 »)
for (const f of Q.FAMILLES) {
  for (let i = 0; i < 1500; i++) {
    const q = Q.question(f), v = q.choix.map((c) => Q.valeur(String(c)));
    const double = v.some((a, j) => a !== null && v.some((b, k) => k > j && b !== null && Math.abs(a - b) < 1e-9));
    if (double) { erreurs++; console.log(`✗ ${f.id} : deux choix égaux :`, q.q, q.choix.join(' | ')); break; }
  }
}

const parChap = {};
for (const f of Q.FAMILLES) parChap[f.chap] = (parChap[f.chap] || 0) + 1;
console.log(parChap, Q.FAMILLES.length, 'familles ;', erreurs ? erreurs + ' erreurs' : 'tout est bon');
process.exit(erreurs ? 1 : 0);
