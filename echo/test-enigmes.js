// node echo/test-enigmes.js : vérifie les garanties du générateur sur des milliers d'énigmes.
const E = require('./enigmes.js');
let pb = 0, total = 0;
const stats = {};
function ko(msg, e) { if (pb++ < 15) console.log('KO', msg, JSON.stringify(e)); }
for (const niv of E.NIVEAUX) for (let g = 0; g < 150; g++) for (let i = 0; i < 12; i++) {
  const t0 = Date.now(); const e = E.enigme(niv.id, 'g' + g, i); total++;
  const dt = Date.now() - t0; stats[niv.id] = Math.max(stats[niv.id] || 0, dt);
  const bitA = 1 << e.ia, R = e.indice.m;
  if (e.choix[e.ia] !== e.reponse || new Set(e.choix).size !== 4) ko('choix', e);
  if (!(R & bitA) || E.nbits(R) < 2 || E.nbits(R) > 3) ko('indice', e);
  let reste = R;
  for (const x of e.echos) {
    if (x.silence) continue;
    if (x.inutile) { if (x.m !== 15) ko('reveur', e); continue; }
    if (x.vrai) { if (!(x.m & bitA)) ko('vrai faux', e); if (E.nbits(x.m) < 2) ko('echo seul suffit', e); reste &= x.m; }
    else { if (x.m & bitA) ko('faux vrai', e); if (x.m & R) ko('mensonge non détectable', e); if (!x.m) ko('mensonge vide', e); }
  }
  if (reste !== bitA) ko('pas unique', e);
  if (E.correction(e).some(l => l.k === 'faux' && /Prudente/.test(l.t))) ko('silence ou Prudente présentée comme mensonge', e);
  if (!e.echos.some(x => x.qui === 'prudente' && !x.silence) && !e.echos.some(x => x.qui === 'fonceur' && x.vrai)) ko('aucun vrai', e);
}
console.log(total, 'énigmes,', pb, 'problèmes ; temps max (ms) par niveau :', stats);
for (const n of ['6e', '2nde', '1re', 'tle']) { const e = E.enigme(n, 'demo', 9); console.log('\n' + n, e.enonce, '| choix', e.choix, '| indice', e.indice.t); e.echos.forEach(x => console.log('  ', x.qui, x.silence ? '… (silence)' : x.t, x.silence || x.vrai ? '' : '(FAUX)')); E.correction(e).forEach(l => console.log('   >', l.t)); }
process.exit(pb ? 1 : 0);
