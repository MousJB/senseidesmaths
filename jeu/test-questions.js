// node test-questions.js : tire chaque modèle 2 000 fois et vérifie les QCM.
const { BANQUE } = require('./questions.js');
const Q = require('./questions.js');
let erreurs = 0, total = 0; const compte = {};
const ko = (m, q, msg) => { erreurs++; compte[m] = (compte[m] || 0) + 1; if (compte[m] === 1) console.log(`✗ ${m} : ${msg}\n  ${q.enonce}\n  ${q.choix.join(' | ')}`); };

for (const chap of Object.keys(BANQUE)) for (const niv of [1, 2]) BANQUE[chap][niv].forEach((modele, k) => {
  for (let i = 0; i < 2000; i++) {
    // on force le modèle k en remplaçant la banque le temps du tirage
    const sauve = BANQUE[chap][niv]; BANQUE[chap][niv] = [modele];
    let q; try { q = Q.tirer(chap, niv); } catch (e) { ko(`${chap}/${modele.name || 'cours'}`, { enonce: '', choix: [] }, e.message); BANQUE[chap][niv] = sauve; continue; }
    BANQUE[chap][niv] = sauve; total++;
    const nom = `${chap}/${q.modele}`;
    if (q.choix.length !== 4 || new Set(q.choix).size !== 4) ko(nom, q, '4 choix distincts attendus');
    if (!(q.bonne >= 0 && q.bonne < 4)) ko(nom, q, 'bonne réponse absente');
    const tout = q.enonce + q.choix.join() + q.correction;
    if (/undefined|NaN|Infinity|\bnull\b|\[object/.test(tout)) ko(nom, q, 'valeur cassée');
    if (/[+−-] −|\+ -|--/.test(q.choix.join() + q.enonce)) ko(nom, q, 'double signe');
    if (q.verif) { // dérivée numérique
      const { f, x0, v } = q.verif, h = 1e-5, d = (f(x0 + h) - f(x0 - h)) / (2 * h);
      if (Math.abs(d - v) > 1e-4) ko(nom, q, `dérivée ${d} ≠ ${v}`);
      const lu = Number(q.choix[q.bonne].replace('−', '-').split('/').reduce((a, b) => a / b));
      if (Math.abs(lu - v) > 1e-9) ko(nom, q, `bonne réponse affichée ${lu} ≠ ${v}`);
    }
    if (q.racines) for (const r of q.racines.r) if (Math.abs(q.racines.f(r)) > 1e-9) ko(nom, q, `${r} n'annule pas`);
  }
});
// tirage à graine identique = même question
const graine = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const a = Q.tirer('tout', 2, graine(42)), b = Q.tirer('tout', 2, graine(42));
if (a.enonce !== b.enonce || a.choix.join() !== b.choix.join()) { erreurs++; console.log('✗ graine non reproductible'); }
console.log(compte); console.log(erreurs ? `${erreurs} erreur(s) sur ${total} questions` : `OK : ${total} questions vérifiées`);
process.exit(erreurs ? 1 : 0);
