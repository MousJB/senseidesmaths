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
const parChap = {};
for (const f of Q.FAMILLES) parChap[f.chap] = (parChap[f.chap] || 0) + 1;
console.log(parChap, Q.FAMILLES.length, 'familles ;', erreurs ? erreurs + ' erreurs' : 'tout est bon');
process.exit(erreurs ? 1 : 0);
