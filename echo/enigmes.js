// L'Écho des Inconnues : générateur d'énigmes.
// Chaque énigme : une inconnue, 4 choix, ton indice (toujours vrai) et les échos des élèves du dojo.
// Garanties vérifiées par le moteur (et par test-enigmes.js) :
//  - ton indice seul laisse 2 ou 3 choix (il aide sans tout donner) ;
//  - aucun écho seul ne donne la réponse ;
//  - ton indice + les échos vrais ne laissent qu'un choix : la réponse ;
//  - un écho faux contredit toujours ton indice (aucun choix ne vérifie les deux) : il est détectable ;
//  - l'écho du Rêveur est vrai pour les 4 choix (vrai mais inutile).
(function (racine) {
  'use strict';

  // ---------- hasard reproductible (même graine = mêmes énigmes, pour les défis) ----------
  function hasard(graine) {
    let h = 1779033703 ^ graine.length;
    for (let i = 0; i < graine.length; i++) { h = Math.imul(h ^ graine.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ent = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const un = (r, t) => t[Math.floor(r() * t.length)];
  function melange(r, t) { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  const mod = (a, m) => ((a % m) + m) % m;
  const nb = n => (n < 0 ? '−' + (-n) : String(n));
  const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const virg = x => String(x).replace('.', ',');
  const carre = n => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  const premier = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
  function lin(a, b, x) {
    const t = a === 1 ? x : a === -1 ? '−' + x : nb(a) + x;
    return b === 0 ? t : t + (b > 0 ? ' + ' + b : ' − ' + (-b));
  }

  // ---------- briques d'affirmations ----------
  const parite = (nom, v) => [
    { t: `${nom} est pair`, f: c => mod(v(c), 2) === 0 },
    { t: `${nom} est impair`, f: c => mod(v(c), 2) === 1 },
  ];
  const multiples = (nom, v, ks) => ks.flatMap(k => [
    { t: `${nom} est un multiple de ${k}`, f: c => mod(v(c), k) === 0 },
    { t: `${nom} n'est pas un multiple de ${k}`, f: c => mod(v(c), k) !== 0 },
  ]);
  // seuils placés entre les valeurs des choix, pour qu'ils les séparent vraiment
  function seuils(r, nom, v, choix) {
    const vs = [...new Set(choix.map(v))].sort((a, b) => a - b), out = [];
    for (let i = 0; i + 1 < vs.length; i++) {
      const p = vs[i], q = vs[i + 1];
      if (q - p >= 2) { const n = ent(r, p + 1, q - 1); out.push({ t: `${nom} < ${nb(n)}`, f: c => v(c) < n }, { t: `${nom} > ${nb(n)}`, f: c => v(c) > n }); }
      out.push({ t: `${nom} ≤ ${nb(p)}`, f: c => v(c) <= p }, { t: `${nom} ≥ ${nb(q)}`, f: c => v(c) >= q });
    }
    return out;
  }

  // ---------- familles d'énigmes ----------
  const FAMILLES = {
    mystere: {
      faire(r, diff) {
        const max = [40, 60, 99][diff], A = ent(r, 2, max);
        return {
          enonce: `Trouve le nombre mystère <b>x</b>, entre 1 et ${max}.`,
          A, pool: range(1, max), ecart: 14,
          affirmations: ch => [
            ...parite('x', c => c), ...multiples('x', c => c, [3, 4, 5, 10]), ...seuils(r, 'x', c => c, ch),
            { t: 'x est un carré parfait', f: carre }, { t: "x n'est pas un carré parfait", f: c => !carre(c) },
            ...ch.map(u => u % 10).filter((u, i, t) => t.indexOf(u) === i).map(u => ({ t: `le chiffre des unités de x est ${u}`, f: c => c % 10 === u })),
            { t: 'la somme des chiffres de x est paire', f: c => sommeChiffres(c) % 2 === 0 },
            { t: 'la somme des chiffres de x est impaire', f: c => sommeChiffres(c) % 2 === 1 },
          ],
          reveur: ['x est un nombre entier', 'x est plus petit que 1 000', "x s'écrit avec des chiffres", 'x est positif'],
        };
      },
    },
    equation: {
      faire(r, diff) {
        const k = ent(r, 2, 5), A = ent(r, 1, [6, 8, 9][diff]), a0 = ent(r, 1, 25), N = k * A + a0, haut = Math.floor((N - 1) / k);
        if (haut < 4) return null;
        const a = c => N - k * c;
        return {
          enonce: `<b>${k}x + a = ${N}</b><br><small>x et a sont des entiers positifs. Trouve x.</small>`,
          A, pool: range(1, haut), ecart: 9,
          affirmations: ch => [
            ...parite('a', a), ...parite('x', c => c), ...multiples('a', a, [3, 4, 5]),
            ...seuils(r, 'a', a, ch), ...seuils(r, 'x', c => c, ch),
            { t: 'a est un carré parfait', f: c => carre(a(c)) },
          ],
          reveur: ['a est un nombre', "x n'est pas négatif", 'x et a sont des entiers', 'il y a un « + » dans l’équation'],
        };
      },
    },
    inequation: {
      faire(r, diff) {
        const A = ent(r, -9, 9);
        return {
          enonce: 'Trouve l’entier <b>x</b>, entre −9 et 9.',
          A, pool: range(-9, 9), ecart: 8,
          affirmations: ch => {
            const out = [...parite('x', c => c), { t: 'x est négatif', f: c => c < 0 }, { t: 'x est positif', f: c => c > 0 }];
            for (let i = 0; i < 7; i++) {
              const a = un(r, [-4, -3, -2, 2, 3, 4]), b = ent(r, -9, 9), t = un(r, ch) + un(r, [-1, 0, 1]), op = un(r, ['<', '>', '≤', '≥']);
              const c0 = a * t + b, test = OPS[op];
              out.push({ t: `${lin(a, b, 'x')} ${op} ${nb(c0)}`, f: c => test(a * c + b, c0) });
              if (a < 0) out.push({ t: `${lin(a, b, 'x')} ${op} ${nb(c0)}, donc x ${op} ${nb(t)}`, f: c => test(c, t), err: `En divisant par ${nb(a)} (négatif), il fallait changer le sens de l'inégalité.` });
            }
            for (const n of [4, 9, 16, 25]) {
              const s = Math.sqrt(n);
              out.push({ t: `x² < ${n}`, f: c => c * c < n }, { t: `x² > ${n}`, f: c => c * c > n });
              out.push({ t: `x² > ${n}, donc x > ${s}`, f: c => c > s, err: `x² > ${n} donne aussi x < −${s} : il a oublié les négatifs.` });
            }
            const p = ent(r, -9, 3), q = p + ent(r, 3, 7);
            out.push({ t: `x ∈ [${nb(p)} ; ${nb(q)}]`, f: c => c >= p && c <= q }, { t: `x ∉ [${nb(p)} ; ${nb(q)}]`, f: c => c < p || c > q });
            return out;
          },
          reveur: ['x² ≥ 0', 'x + 0 = x', 'x est un nombre réel', '2x = x + x'],
        };
      },
    },
    trinome: {
      chap: 'second-degre',
      faire(r, diff) {
        const b = un(r, [4, 6, 8, 10]), D = (b * b) / 4, A = ent(r, D - 10, D + 6);
        const f1 = m => 1 - b + m, f2 = m => 4 - 2 * b + m;
        return {
          enonce: `<b>f(x) = x² − ${b}x + m</b><br><small>Trouve l’entier m.</small>`,
          A, pool: range(D - 14, D + 10), ecart: 8,
          affirmations: ch => [
            { t: 'f a deux racines', f: m => m < D }, { t: "f n'a aucune racine", f: m => m > D },
            { t: 'le sommet de la parabole est sous l’axe des abscisses', f: m => m < D },
            { t: 'f a deux racines de signes contraires', f: m => m < 0 },
            { t: 'f(1) > 0', f: m => f1(m) > 0 }, { t: 'f(1) < 0', f: m => f1(m) < 0 },
            { t: 'f(2) ≥ 0', f: m => f2(m) >= 0 }, { t: 'f(2) < 0', f: m => f2(m) < 0 },
            ...parite('f(0)', m => m), ...multiples('f(0)', m => m, [3]), ...seuils(r, 'm', m => m, ch),
            { t: `Δ = ${b * b} − m, donc deux racines dès que m < ${b * b}`, f: m => m < b * b, err: `Δ = b² − 4ac = ${b * b} − 4m : il a oublié le 4.` },
            { t: `f(1) = ${1 + b} + m, donc f(1) > 0 dès que m > ${nb(-(1 + b))}`, f: m => m > -(1 + b), err: `f(1) = 1 − ${b} + m : erreur de signe.` },
          ],
          reveur: ['f est une fonction du second degré', 'la parabole est tournée vers le haut', 'le coefficient de x² vaut 1', `le sommet est en x = ${b / 2}`],
        };
      },
    },
    suite: {
      chap: 'suites',
      faire(r, diff) {
        const u0 = ent(r, -5, 10), A = un(r, range(-6, 8).filter(x => x)), u = n => c => u0 + n * c;
        return {
          enonce: `<b>(uₙ)</b> est arithmétique, <b>u₀ = ${nb(u0)}</b>.<br><small>Trouve la raison r (entière, non nulle).</small>`,
          A, pool: range(-8, 10).filter(x => x), ecart: 7,
          affirmations: ch => {
            const out = [
              { t: '(uₙ) est croissante', f: c => c > 0 }, { t: '(uₙ) est décroissante', f: c => c < 0 },
              ...parite('u₃', u(3)), ...parite('u₅', u(5)), ...multiples('u₂', u(2), [3, 4]),
              ...seuils(r, 'u₄', u(4), ch), ...seuils(r, 'u₁₀', u(10), ch),
            ];
            const t = u0 + 10 * un(r, ch) - 1;
            out.push({ t: `u₁₀ = ${nb(u0)} + 9r, donc u₁₀ > ${nb(t)} dès que 9r > ${nb(t - u0)}`, f: c => u0 + 9 * c > t, err: 'u₁₀ = u₀ + 10r : il a compté 9 pas au lieu de 10.' });
            return out;
          },
          reveur: ['(uₙ) est une suite', 'u₁ − u₀ = r', 'u₂ − u₁ = r', 'la raison est un nombre'],
        };
      },
    },
    expln: {
      chap: 'exponentielle',
      faire(r) {
        const A = ent(r, 1, 20);
        const Ks = [10, 50, 100, 500, 1000, 5000, 10000, 100000, 1000000];
        return {
          enonce: 'Trouve l’entier <b>n</b>, entre 1 et 20.',
          aide: 'Aide : e ≈ 2,72 · ln 2 ≈ 0,69 · ln 10 ≈ 2,30',
          A, pool: range(1, 20), ecart: 7,
          affirmations: ch => [
            ...Ks.flatMap(K => [{ t: `eⁿ > ${milliers(K)}`, f: n => Math.exp(n) > K }, { t: `eⁿ < ${milliers(K)}`, f: n => Math.exp(n) < K }]),
            ...[0.5, 1, 1.5, 2, 2.5].flatMap(k => [{ t: `ln n > ${virg(k)}`, f: n => Math.log(n) > k }, { t: `ln n < ${virg(k)}`, f: n => Math.log(n) < k }]),
            ...[100, 1000, 10000].flatMap(K => [{ t: `2ⁿ > ${milliers(K)}`, f: n => 2 ** n > K }, { t: `2ⁿ < ${milliers(K)}`, f: n => 2 ** n < K }]),
            ...parite('n', n => n), { t: 'n est premier', f: premier }, { t: "n n'est pas premier", f: n => !premier(n) },
            { t: 'ln(2n) = 2 ln n, donc ln(2n) > 4', f: n => 2 * Math.log(n) > 4, err: 'ln(2n) = ln 2 + ln n, pas 2 ln n.' },
            { t: 'e²ⁿ = (eⁿ) + (eⁿ), donc e²ⁿ < 100', f: n => 2 * Math.exp(n) < 100, err: 'e²ⁿ = (eⁿ)², pas eⁿ + eⁿ.' },
          ],
          reveur: ['eⁿ > 0', 'ln 1 = 0', 'eⁿ × e⁻ⁿ = 1', 'n est un entier'],
        };
      },
    },
    congruence: {
      faire(r) {
        const A = ent(r, 10, 80);
        return {
          enonce: 'Trouve l’entier <b>x</b>, entre 10 et 80.',
          A, pool: range(10, 80), ecart: 20,
          affirmations: ch => {
            const out = [...parite('x', c => c), { t: 'x est premier', f: premier }, { t: "x n'est pas premier", f: c => !premier(c) },
              { t: 'pgcd(x, 12) = 1', f: c => pgcd(c, 12) === 1 }, ...seuils(r, 'x', c => c, ch)];
            for (const k of [3, 4, 5, 7]) for (const rr of new Set(ch.map(c => c % k))) {
              const txt = rr === k - 1 && r() < 0.5 ? '−1' : rr;
              out.push({ t: `x ≡ ${txt} (mod ${k})`, f: c => c % k === rr });
            }
            return out;
          },
          reveur: ['x ≡ x (mod 7)', 'x ≡ 0 (mod 1)', 'pgcd(x, 1) = 1', 'x est un entier'],
        };
      },
    },
  };

  const NIVEAUX = [
    { id: '6e', nom: '6e–5e', familles: ['mystere'] },
    { id: '4e', nom: '4e–3e', familles: ['equation', 'mystere'] },
    { id: '2nde', nom: '2nde', familles: ['inequation'] },
    { id: '1re', nom: '1re', familles: ['trinome', 'suite'] },
    { id: 'tle', nom: 'Tle', familles: ['expln', 'congruence'] },
  ];
  const OPS = { '<': (a, b) => a < b, '>': (a, b) => a > b, '≤': (a, b) => a <= b, '≥': (a, b) => a >= b };
  function range(a, b) { const t = []; for (let i = a; i <= b; i++) t.push(i); return t; }
  function sommeChiffres(n) { return String(Math.abs(n)).split('').reduce((s, d) => s + +d, 0); }
  const nbits = m => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
  const difficulte = i => (i < 3 ? 0 : i < 8 ? 1 : 2);

  // ---------- le moteur ----------
  function enigme(niveauId, graine, index) {
    const niv = NIVEAUX.find(n => n.id === niveauId) || NIVEAUX[3];
    const r = hasard(graine + '|' + niveauId + '|' + index);
    const diff = difficulte(index);
    for (let essai = 0; essai < 600; essai++) {
      const nomFam = un(r, niv.familles), fam = FAMILLES[nomFam];
      const inst = fam.faire(r, diff);
      if (!inst) continue;
      const res = assembler(r, inst, diff);
      if (res) return Object.assign(res, { famille: nomFam, chap: fam.chap || null, niveau: niv.id, index, diff });
    }
    throw new Error('aucune énigme trouvée');
  }

  function assembler(r, inst, diff) {
    const proches = melange(r, inst.pool.filter(c => c !== inst.A && Math.abs(c - inst.A) <= inst.ecart));
    if (proches.length < 3) return null;
    const choix = [inst.A, ...proches.slice(0, 3)].sort((a, b) => a - b);
    const ia = choix.indexOf(inst.A), bitA = 1 << ia;
    const vues = new Set();
    const S = inst.affirmations(choix).filter(s => !vues.has(s.t) && vues.add(s.t)).map(s => {
      let m = 0; choix.forEach((c, i) => { if (s.f(c)) m |= 1 << i; }); return Object.assign(s, { m });
    });
    const vraies = S.filter(s => !s.err && (s.m & bitA));
    const fausses = S.filter(s => !(s.m & bitA) && s.m !== 0);

    // qui parle, et dit-il vrai ?
    const fonceurVrai = diff === 0 || r() < 0.65;
    let prudenteParle = diff === 0 || !fonceurVrai || r() < 0.5;
    const renard = diff >= 1, renardMent = r() < 0.75, reveur = diff !== 1;

    for (const P of melange(r, vraies.filter(s => nbits(s.m) >= 2 && nbits(s.m) <= 3))) {
      const R = P.m;
      const utiles = vraies.filter(s => s !== P && nbits(s.m) >= 2);
      const menteuses = melange(r, fausses.filter(s => (s.m & R) === 0));
      const parlants = (prudenteParle ? 1 : 0) + (fonceurVrai ? 1 : 0);
      let vraiesChoisies = null;
      if (parlants === 1) {
        const s = melange(r, utiles).find(s => (R & s.m) === bitA);
        if (s) vraiesChoisies = [s];
      } else {
        const paires = [];
        for (const a of utiles) for (const b of utiles) if (a !== b && (R & a.m & b.m) === bitA) paires.push([a, b]);
        const strictes = paires.filter(([a, b]) => (R & a.m) !== R && (R & b.m) !== R && (R & a.m) !== bitA && (R & b.m) !== bitA);
        vraiesChoisies = un(r, strictes.length ? strictes : paires.length ? paires : [null]);
      }
      if (!vraiesChoisies) continue;
      const echos = [];
      let k = 0;
      echos.push(prudenteParle ? { qui: 'prudente', ...pris(vraiesChoisies[k++], true) } : { qui: 'prudente', silence: true });
      if (fonceurVrai) echos.push({ qui: 'fonceur', ...pris(vraiesChoisies[k++], true) });
      else {
        const e = menteuses.find(s => s.err) || menteuses[0];
        if (!e) continue;
        echos.push({ qui: 'fonceur', ...pris(e, false) });
      }
      if (reveur) echos.push({ qui: 'reveur', t: un(r, inst.reveur), vrai: true, m: 15, inutile: true });
      if (renard) {
        const dejaPris = new Set(echos.map(e => e.t).concat(P.t));
        let s;
        if (renardMent) s = menteuses.find(x => !dejaPris.has(x.t) && !x.err) || menteuses.find(x => !dejaPris.has(x.t));
        else s = melange(r, utiles).find(x => !dejaPris.has(x.t) && (x.m & R) !== R);
        if (!s) continue;
        echos.push({ qui: 'renard', ...pris(s, renardMent ? false : true) });
      }
      return { enonce: inst.enonce, aide: inst.aide || '', choix, reponse: inst.A, ia, indice: { t: P.t, m: P.m }, echos };
    }
    return null;
  }
  const pris = (s, vrai) => ({ t: s.t, m: s.m, vrai, pourquoi: s.err || '' });

  // ---------- correction pas à pas ----------
  const NOMS = { prudente: 'La Prudente', fonceur: 'Le Fonceur', reveur: 'Le Rêveur', renard: 'Le Renard' };
  function correction(e) {
    const liste = m => e.choix.filter((c, i) => m & (1 << i)).map(nb).join(', ');
    const R = e.indice.m, lignes = [];
    lignes.push({ k: 'cle', t: `Ton indice « ${e.indice.t} » élimine ${liste(15 & ~R)}.` });
    for (const x of e.echos) {
      if (x.silence) continue;
      const n = NOMS[x.qui];
      if (x.inutile) lignes.push({ k: 'zz', t: `${n} : « ${x.t} » est vrai pour les 4 réponses, donc inutile.` });
      else if (!x.vrai) lignes.push({ k: 'faux', t: `${n} ment : « ${x.t} » ne laisse aucune réponse avec ton indice.${x.pourquoi ? ' ' + x.pourquoi : ''}` });
      else {
        const el = R & ~x.m;
        lignes.push({ k: 'vrai', t: `${n} : « ${x.t} » ${el ? 'élimine ' + liste(el) : "est vrai mais n'élimine rien de plus"}.` });
      }
    }
    lignes.push({ k: 'rep', t: `Il reste ${nb(e.reponse)}.` });
    return lignes;
  }

  const api = { enigme, correction, NIVEAUX, NOMS, nb, nbits, hasard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Echo = api;
})(this);
