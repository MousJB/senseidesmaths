// Séries flash : générateurs de questions (QCM à 4 choix), programme de Première spé.
// Chaque famille tire de nouveaux nombres à chaque appel. Une question :
//   { famille, chap, q, choix: [4 textes], bonne: indice, expl }
// Notation dans les textes : ^{...} = exposant, _{...} = indice (rendus par app.js).
// Testé par flash/test-questions.js (node flash/test-questions.js).
(function (global) {
  'use strict';

  // ---------- outils ----------
  const ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let n; do n = ent(a, b); while (n === 0); return n; };
  const pris = (t) => t[Math.floor(Math.random() * t.length)];
  const melange = (t) => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const M = '−'; // signe moins typographique
  const sgn = (s) => String(s).replace(/-/g, M);

  // nombre décimal à la française : 1.5 -> « 1,5 », -2 -> « −2 »
  function num(x) {
    const r = Math.round(x * 1e9) / 1e9;
    return sgn(String(r).replace('.', ','));
  }
  // fraction simplifiée : fr(6, -4) -> « −3/2 »
  function fr(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = pgcd(n, d); n /= g; d /= g;
    return d === 1 ? num(n) : `${n < 0 ? M : ''}${Math.abs(n)}/${d}`;
  }
  // fraction de π : piF(2, 3) -> « 2π/3 »
  function piF(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = pgcd(n, d); n /= g; d /= g;
    if (n === 0) return '0';
    const s = n < 0 ? M : '', a = Math.abs(n);
    return s + (a === 1 ? '' : a) + 'π' + (d === 1 ? '' : '/' + d);
  }
  const EXP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
  // polynôme : poly([3, -2, 1]) -> « 3x² − 2x + 1 »
  function poly(cs, v = 'x') {
    const n = cs.length - 1; let s = '';
    cs.forEach((c, i) => {
      const d = n - i; if (c === 0) return;
      const a = Math.abs(c);
      const t = d === 0 ? String(a) : (a === 1 ? '' : a) + v + (d === 1 ? '' : EXP[d]);
      s += s === '' ? (c < 0 ? M : '') + t : (c < 0 ? ` ${M} ` : ' + ') + t;
    });
    return s || '0';
  }
  // « x − 3 », « x + 2 », « x »
  const lin = (r, v = 'x') => r === 0 ? v : r > 0 ? `${v} ${M} ${r}` : `${v} + ${-r}`;
  const par = (x) => x < 0 ? `(${num(x)})` : num(x);
  const vec = (a, b) => `(${a} ; ${b})`.replace(/-/g, M);
  const racine = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n ? String(r) : `√${n}`; };

  // ---------- familles ----------
  // gen() renvoie { q, ok, faux: [au moins 3 pièges, les doublons sont écartés], expl }
  const F = [];
  const fam = (chap, id, nom, gen) => F.push({ chap, id, nom, gen });

  // ===== Automatismes =====
  fam('automatismes', 'auto-coef', 'Coefficient multiplicateur', () => {
    const t = pris([2, 3, 5, 8, 12, 15, 20, 25, 30, 40, 60]), h = Math.random() < .5;
    const ok = h ? 1 + t / 100 : 1 - t / 100;
    return {
      q: `${h ? 'Augmenter' : 'Diminuer'} une quantité de ${t} % revient à la multiplier par :`,
      ok: num(ok), faux: [num(t / 100), num(h ? 1 - t / 100 : 1 + t / 100), num(1 + t), num(t)],
      expl: `${h ? '1 + ' : '1 ' + M + ' '}${t}/100 = ${num(ok)}.`,
    };
  });
  fam('automatismes', 'auto-successives', 'Évolutions successives', () => {
    const a = pris([10, 20, 30, 40, 50]), b = a * a / 100;
    return {
      q: `Un prix augmente de ${a} %, puis baisse de ${a} %. Au total, il :`,
      ok: `baisse de ${num(b)} %`, faux: ['ne change pas', `augmente de ${num(b)} %`, `baisse de ${2 * a} %`],
      expl: `On multiplie par ${num(1 + a / 100)} puis par ${num(1 - a / 100)}, soit par ${num(1 - b / 100)} : une baisse de ${num(b)} %.`,
    };
  });
  fam('automatismes', 'auto-puissances', 'Puissances', () => {
    const b = pris([2, 3, 5, 10]); let m = ent(2, 6), n = ent(2, 6); while (n === m) n = ent(2, 6);
    if (m < n) [m, n] = [n, m];
    const v = ent(0, 2);
    if (v === 0) return { q: `${b}^{${m}} × ${b}^{${n}} =`, ok: `${b}^{${m + n}}`, faux: [`${b}^{${m * n}}`, `${b * b}^{${m + n}}`, `${b}^{${m - n}}`], expl: `On ajoute les exposants : ${m} + ${n} = ${m + n}.` };
    if (v === 1) return { q: `${b}^{${m}} / ${b}^{${n}} =`, ok: `${b}^{${m - n}}`, faux: [`${b}^{${m + n}}`, `1^{${m - n}}`, `${b}^{${m * n}}`], expl: `On soustrait les exposants : ${m} ${M} ${n} = ${m - n}.` };
    return { q: `(${b}^{${m}})^{${n}} =`, ok: `${b}^{${m * n}}`, faux: [`${b}^{${m + n}}`, `${b * n}^{${m}}`, `${b}^{${m}${n}}`], expl: `On multiplie les exposants : ${m} × ${n} = ${m * n}.` };
  });
  fam('automatismes', 'auto-fractions', 'Fractions', () => {
    let b = ent(2, 9), d = ent(2, 9); while (d === b) d = ent(2, 9);
    const a = ent(1, b - 1), c = ent(1, d - 1);
    return {
      q: `${a}/${b} + ${c}/${d} =`,
      ok: fr(a * d + b * c, b * d), faux: [fr(a + c, b + d), fr(a * c, b * d), fr(a + c, b * d), fr(a * d + b * c, b + d)],
      expl: `Même dénominateur : ${a * d}/${b * d} + ${b * c}/${b * d} = ${fr(a * d + b * c, b * d)}.`,
    };
  });
  fam('automatismes', 'auto-equation', 'Équation du premier degré', () => {
    const a = pris([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b = nz(-9, 9); let c = ent(-9, 9); while (c === b) c = ent(-9, 9);
    return {
      q: `La solution de ${poly([a, b])} = ${num(c)} est :`,
      ok: `x = ${fr(c - b, a)}`, faux: [`x = ${fr(c + b, a)}`, `x = ${fr(a, c - b)}`, `x = ${fr(c - b, -a)}`, `x = ${num(c - b - a)}`],
      expl: `${poly([a, 0])} = ${num(c)} ${b > 0 ? M + ' ' + b : '+ ' + -b} = ${num(c - b)}, donc x = ${num(c - b)}/${par(a)} = ${fr(c - b, a)}.`,
    };
  });
  fam('automatismes', 'auto-pourcentage', 'Pourcentage d\'une quantité', () => {
    const p = pris([5, 10, 15, 20, 25, 30, 40, 75]), N = pris([20, 40, 60, 80, 120, 200, 240, 300]);
    return {
      q: `${p} % de ${N}, c'est :`,
      ok: num(p * N / 100), faux: [num(p * N / 10), num(N - p * N / 100), num(p + N / 10), num(N / p)],
      expl: `${num(p / 100)} × ${N} = ${num(p * N / 100)}.`,
    };
  });
  fam('automatismes', 'auto-identites', 'Identités remarquables', () => {
    const k = nz(-9, 9), v = ent(0, 1);
    if (v === 0) return {
      q: `(${lin(-k)})² =`, ok: poly([1, 2 * k, k * k]), faux: [poly([1, 0, k * k]), poly([1, k, k * k]), poly([1, 2 * k, -k * k]), poly([1, -2 * k, k * k])],
      expl: `(a + b)² = a² + 2ab + b², ici 2 × ${par(k)} = ${num(2 * k)}.`,
    };
    const a = Math.abs(k);
    return {
      q: `x² ${M} ${a * a} =`, ok: `(x ${M} ${a})(x + ${a})`, faux: [`(x ${M} ${a})²`, `(x + ${a})²`, `(x ${M} ${a * a})(x + ${a * a})`],
      expl: `a² ${M} b² = (a ${M} b)(a + b) avec b = ${a}.`,
    };
  });

  // Familles ajoutées pour relier toutes les questions de Toits de lune au bilan (fonctions : rangées en automatismes)
  fam('automatismes', 'auto-racines', 'Racines carrées', () => {
    const v = ent(0, 2);
    if (v === 0) {
      const a = ent(2, 9), b = ent(2, 9);
      return {
        q: `√${a * a} + √${b * b} =`, ok: num(a + b), faux: [`√${a * a + b * b}`, num(a * b), num(a * a + b * b), num(a + b + 1)],
        expl: `√${a * a} = ${a} et √${b * b} = ${b}, donc la somme vaut ${a + b}.`,
      };
    }
    if (v === 1) {
      const [p, q] = pris([[9, 16], [36, 64], [25, 144], [144, 256], [81, 144], [16, 9], [64, 36]]), r = Math.round(Math.sqrt(p + q));
      return {
        q: `√(${p} + ${q}) =`, ok: num(r), faux: [num(Math.sqrt(p) + Math.sqrt(q)), num(p + q), num(Math.sqrt(p) * Math.sqrt(q)), num(r * 2)],
        expl: `On calcule d'abord sous la racine : √${p + q} = ${r}. Attention, √(a + b) n'est pas √a + √b (ici ${Math.sqrt(p)} + ${Math.sqrt(q)} = ${Math.sqrt(p) + Math.sqrt(q)}).`,
      };
    }
    const a = ent(2, 12);
    return {
      q: `√((${M}${a})²) =`, ok: num(a), faux: [num(-a), num(a * a), num(2 * a), 'n\'existe pas'],
      expl: `(${M}${a})² = ${a * a}, et √${a * a} = ${a} : une racine carrée n'est jamais négative.`,
    };
  });
  fam('automatismes', 'auto-developper', 'Développer (distributivité)', () => {
    const k = pris([-5, -4, -3, -2, 2, 3, 4, 5, 6]), a = nz(-7, 7);
    if (Math.random() < .5) return {
      q: `${num(k)}(${lin(-a)}) =`, ok: poly([k, k * a]), faux: [poly([k, a]), poly([1, k * a]), poly([k, -k * a]), poly([k, k + a])],
      expl: `On multiplie chaque terme par ${num(k)} : ${par(k)} × x + ${par(k)} × ${par(a)} = ${poly([k, k * a])}.`,
    };
    const b = pris([2, 3, 4, 5]);
    return {
      q: `x(${poly([b, a])}) =`, ok: poly([b, a, 0]), faux: [poly([b, a]), poly([b + 1, a]), poly([b, 0, a]), poly([1, b + a, 0])],
      expl: `x × ${poly([b, 0])} = ${poly([b, 0, 0])} et x × ${par(a)} = ${poly([a, 0])}, donc ${poly([b, a, 0])}.`,
    };
  });
  fam('automatismes', 'auto-images', 'Image et antécédent', () => {
    const v = ent(0, 2);
    if (v === 0) {
      const b = nz(-5, 5), c = ent(-6, 6), k = nz(-4, -1), f = (x) => x * x + b * x + c;
      return {
        q: `f(x) = ${poly([1, b, c])}. L'image de ${num(k)} par f est :`, ok: num(f(k)), faux: [num(-k * k + b * k + c), num(k * k - b * k + c), num(2 * k + b + c)],
        expl: `f(${num(k)}) = ${par(k)}² ${b < 0 ? M : '+'} ${Math.abs(b)} × ${par(k)}${c ? (c < 0 ? ` ${M} ` : ' + ') + Math.abs(c) : ''} = ${num(f(k))}. Attention : ${par(k)}² = ${k * k}.`,
      };
    }
    if (v === 1) {
      const a = pris([-5, -4, -3, -2, 2, 3, 4, 5]), b = ent(-8, 8), x = nz(-6, 6), y = a * x + b;
      return {
        q: `f(x) = ${poly([a, b])}. L'antécédent de ${num(y)} par f est :`, ok: num(x), faux: [num(a * y + b), num(y - b), num(-x), fr(y, a)],
        expl: `On résout ${poly([a, b])} = ${num(y)} : ${poly([a, 0])} = ${num(y - b)}, donc x = ${num(x)}.`,
      };
    }
    const n = ent(2, 9);
    return {
      q: `f(x) = x². Combien ${n * n} a-t-il d'antécédents par f ?`, ok: '2', faux: ['1', '0', num(n)],
      expl: `${M}${n} et ${n} ont tous les deux pour carré ${n * n} : deux antécédents.`,
    };
  });
  fam('automatismes', 'auto-affine', 'Fonctions affines', () => {
    if (Math.random() < .5) {
      const m = nz(-4, 4), p = ent(-5, 5), x1 = ent(-3, 1), x2 = x1 + ent(1, 4), y1 = m * x1 + p, y2 = m * x2 + p;
      return {
        q: `f est affine, f(${num(x1)}) = ${num(y1)} et f(${num(x2)}) = ${num(y2)}. Son coefficient directeur est :`,
        ok: num(m), faux: [fr(x2 - x1, y2 - y1), num(y2 - y1), num(-m), num(y1)],
        expl: `a = (f(${num(x2)}) ${M} f(${num(x1)})) / (${num(x2)} ${M} ${par(x1)}) = ${num(y2 - y1)}/${x2 - x1} = ${num(m)}.`,
      };
    }
    const a = nz(-3, 4); let c; do c = nz(-3, 4); while (c === a);
    const x = nz(-4, 4), b = ent(-6, 6), d = a * x + b - c * x;
    return {
      q: `f(x) = ${poly([a, b])} et g(x) = ${poly([c, d])}. Les droites se coupent au point d'abscisse :`,
      ok: num(x), faux: [num(-x), num(a * x + b), fr(d + b, a - c), fr(d - b, a + c)],
      expl: `On résout ${poly([a, b])} = ${poly([c, d])} : ${poly([a - c, 0])} = ${num(d - b)}, donc x = ${num(x)}.`,
    };
  });
  fam('automatismes', 'auto-definition', 'Ensemble de définition', () => {
    const a = nz(-6, 6), v = ent(0, 2);
    if (v === 0) return {
      q: `f(x) = √(${lin(a)}) est définie sur :`, ok: `[${num(a)} ; +∞[`, faux: [`]${num(a)} ; +∞[`, `]−∞ ; ${num(a)}]`, 'ℝ', `[${num(-a)} ; +∞[`],
      expl: `Il faut ${lin(a)} ≥ 0, soit x ≥ ${num(a)} : le 0 est permis sous une racine.`,
    };
    if (v === 1) return {
      q: `f(x) = 1/(${lin(a)}) est définie sur :`, ok: `ℝ \\ {${num(a)}}`, faux: ['ℝ', `ℝ \\ {${num(-a)}}`, `]${num(a)} ; +∞[`],
      expl: `On ne divise pas par 0 : il faut ${lin(a)} ≠ 0, soit x ≠ ${num(a)}.`,
    };
    const b = ent(1, 9);
    return {
      q: `f(x) = √(${b} ${M} x) est définie sur :`, ok: `]−∞ ; ${b}]`, faux: [`[${b} ; +∞[`, `]−∞ ; ${b}[`, 'ℝ', `[${M}${b} ; +∞[`],
      expl: `Il faut ${b} ${M} x ≥ 0, soit x ≤ ${b}.`,
    };
  });
  fam('automatismes', 'auto-monotonie', 'Sens de variation et ordre', () => {
    if (Math.random() < .5) {
      const cr = Math.random() < .5, u = ent(0, 4), v = u + ent(1, 5), s = cr ? '<' : '>';
      return {
        q: `f est ${cr ? 'croissante' : 'décroissante'} sur [0 ; 10]. Alors :`, ok: `f(${u}) ${s} f(${v})`,
        faux: [`f(${u}) ${cr ? '>' : '<'} f(${v})`, `f(${u}) = f(${v})`, 'on ne peut pas comparer'],
        expl: `${u} < ${v}, et une fonction ${cr ? 'croissante conserve' : 'décroissante inverse'} l'ordre.`,
      };
    }
    const cr = Math.random() < .5;
    return {
      q: `f est ${cr ? 'croissante' : 'décroissante'} sur ℝ et f(a) < f(b). Alors :`, ok: cr ? 'a < b' : 'a > b',
      faux: [cr ? 'a > b' : 'a < b', 'a = b', 'on ne peut pas comparer'],
      expl: cr ? 'Une fonction croissante conserve l\'ordre : a < b.' : 'Une fonction décroissante inverse l\'ordre : si f(a) < f(b), c\'est que a > b.',
    };
  });

  // ===== Second degré =====
  fam('second-degre', 'sd-discriminant', 'Discriminant', () => {
    const a = nz(-4, 4), b = ent(-9, 9), c = nz(-9, 9);
    return {
      q: `Le discriminant de ${poly([a, b, c])} vaut :`,
      ok: num(b * b - 4 * a * c), faux: [num(b * b + 4 * a * c), num(-b * b - 4 * a * c), num(b - 4 * a * c), num(b * b - 2 * a * c)],
      expl: `Δ = b² ${M} 4ac = ${b * b} ${M} 4 × ${par(a)} × ${par(c)} = ${num(b * b - 4 * a * c)}.`,
    };
  });
  fam('second-degre', 'sd-racines', 'Résoudre une équation', () => {
    let p = ent(-7, 7), q = ent(-7, 7); while (q === p) q = ent(-7, 7);
    if (p > q) [p, q] = [q, p];
    const s = (u, v) => `x = ${num(Math.min(u, v))} ou x = ${num(Math.max(u, v))}`;
    return {
      q: `Les solutions de ${poly([1, -(p + q), p * q])} = 0 sont :`,
      ok: s(p, q), faux: [s(-p, -q), 'pas de solution réelle', s(p, -q), `x = ${num(p + q)} ou x = ${num(p * q)}`],
      expl: `${poly([1, -(p + q), p * q])} = (${lin(p)})(${lin(q)}) : un produit nul. (Somme des racines ${num(p + q)}, produit ${num(p * q)}.)`,
    };
  });
  fam('second-degre', 'sd-nombre', 'Nombre de solutions', () => {
    const a = pris([-3, -2, -1, 1, 2, 3]), t = ent(0, 2); let cs, n;
    if (t === 0) { const r = ent(-5, 5); cs = [a, -2 * a * r, a * r * r]; n = 1; }
    else if (t === 1) { const p = ent(-5, 4), q = ent(p + 1, 6); cs = [a, -a * (p + q), a * p * q]; n = 2; }
    else { const h = ent(-4, 4), k = Math.sign(a) * ent(1, 6); cs = [a, -2 * a * h, a * h * h + k]; n = 0; }
    const D = cs[1] * cs[1] - 4 * cs[0] * cs[2];
    const T = ['aucune solution réelle', 'une seule solution', 'deux solutions', 'une infinité de solutions'];
    return {
      q: `L'équation ${poly(cs)} = 0 a :`, ok: T[n], faux: T.filter((_, i) => i !== n),
      expl: `Δ = ${num(cs[1] * cs[1])} ${M} 4 × ${par(cs[0])} × ${par(cs[2])} = ${num(D)}, ${D > 0 ? 'positif : deux solutions' : D === 0 ? 'nul : une seule solution' : 'négatif : aucune solution réelle'}.`,
    };
  });
  fam('second-degre', 'sd-sommet', 'Sommet de la parabole', () => {
    const a = pris([-3, -2, -1, 1, 2, 3]), al = nz(-6, 6); let be = nz(-6, 6); while (be === al || be === -al) be = nz(-6, 6);
    const f = `${a === 1 ? '' : a === -1 ? M : num(a)}(${lin(al)})² ${be < 0 ? M : '+'} ${Math.abs(be)}`;
    return {
      q: `Le sommet de la parabole d'équation y = ${f} est :`,
      ok: `S${vec(al, be)}`, faux: [`S${vec(-al, be)}`, `S${vec(al, -be)}`, `S${vec(be, al)}`],
      expl: `Forme canonique a(x ${M} α)² + β : sommet (α ; β) = ${vec(al, be)}. Attention au signe dans (x ${M} α).`,
    };
  });
  fam('second-degre', 'sd-signe', 'Signe d\'un trinôme', () => {
    const a = pris([-2, -1, 1, 2]); const r1 = ent(-6, 3), r2 = ent(r1 + 1, 7);
    const ext = `]${M}∞ ; ${num(r1)}[ ∪ ]${num(r2)} ; +∞[`, int = `]${num(r1)} ; ${num(r2)}[`;
    const ok = a > 0 ? ext : int, autre = a > 0 ? int : ext;
    return {
      q: `${a === 1 ? '' : a === -1 ? M : num(a)}(${lin(r1)})(${lin(r2)}) est strictement positif sur :`,
      ok, faux: [autre, `]${num(-r2)} ; ${num(-r1)}[`, `[${num(r1)} ; ${num(r2)}]`],
      expl: `Racines ${num(r1)} et ${num(r2)}. Le trinôme a le signe de a = ${num(a)} à l'extérieur des racines, le signe contraire entre elles.`,
    };
  });
  fam('second-degre', 'sd-somme', 'Somme et produit des racines', () => {
    const a = pris([1, 2, 3]); let p = nz(-5, 5), q = nz(-5, 5); while (q === p) q = nz(-5, 5);
    const b = -a * (p + q), c = a * p * q, somme = Math.random() < .5;
    return {
      q: `${poly([a, b, c])} a deux racines. Leur ${somme ? 'somme' : 'produit'} vaut :`,
      ok: somme ? fr(-b, a) : fr(c, a), faux: somme ? [fr(b, a), fr(c, a), fr(-c, a)] : [fr(-c, a), fr(-b, a), fr(b, a)],
      expl: somme ? `Somme = ${M}b/a = ${fr(-b, a)}.` : `Produit = c/a = ${fr(c, a)}.`,
    };
  });

  fam('second-degre', 'sd-forme', 'Lire a, b, c et l\'allure', () => {
    const a = pris([1, 2, 3, -1, -2, -3]), b = nz(-6, 6), c = nz(-9, 9);
    const mot = (x, n) => x === 0 ? '' : `${x < 0 ? M : '+'} ${Math.abs(x) === 1 && n ? '' : Math.abs(x)}${n}`;
    const desordre = `${num(c)} ${mot(b, 'x')} ${mot(a, 'x²')}`;
    if (Math.random() < .5) {
      const v = { a, b, c }, k = pris(['a', 'b', 'c']);
      return {
        q: `f(x) = ${desordre}. Dans l'écriture ax² + bx + c, ${k} =`, ok: num(v[k]),
        faux: [num(-v[k]), ...['a', 'b', 'c'].filter((z) => z !== k).map((z) => num(v[z])), num(v[k] + 1)],
        expl: `On remet dans l'ordre : f(x) = ${poly([a, b, c])}, donc a = ${num(a)}, b = ${num(b)} et c = ${num(c)}.`,
      };
    }
    const O = ['le haut', 'le bas', 'la gauche', 'la droite'], bon = a > 0 ? O[0] : O[1];
    return {
      q: `La parabole d'équation y = ${desordre} est tournée vers :`, ok: bon, faux: O.filter((o) => o !== bon),
      expl: `C'est le signe de a (le coefficient de x²) qui compte : a = ${num(a)} ${a > 0 ? '> 0, tournée vers le haut (∪)' : '< 0, tournée vers le bas (∩)'}.`,
    };
  });

  // ===== Dérivation et variations =====
  fam('derivation', 'der-polynome', 'Dériver un polynôme', () => {
    const a = nz(-5, 5), b = nz(-6, 6), c = ent(-9, 9), d = nz(-9, 9);
    return {
      q: `f(x) = ${poly([a, b, c, d])}. Alors f′(x) =`,
      ok: poly([3 * a, 2 * b, c]), faux: [poly([a, b, c]), poly([3 * a, b, c]), poly([3 * a, 2 * b, c + d]), poly([3 * a, 2 * b])],
      expl: `(xⁿ)′ = nxⁿ⁻¹ : ${poly([a, 0, 0, 0])} donne ${poly([3 * a, 0, 0])}, ${poly([b, 0, 0])} donne ${poly([2 * b, 0])}, et la constante disparaît.`,
    };
  });
  fam('derivation', 'der-usuelles', 'Dérivées usuelles', () => {
    const n = ent(3, 6), k = ent(2, 9);
    return pris([
      { q: `La dérivée de x^{${n}} est :`, ok: `${n}x^{${n - 1}}`, faux: [`x^{${n - 1}}`, `${n}x^{${n}}`, `${n - 1}x^{${n}}`], expl: `(xⁿ)′ = nxⁿ⁻¹.` },
      { q: 'La dérivée de 1/x est :', ok: `${M}1/x²`, faux: ['1/x²', `${M}1/x`, '1/(2x)'], expl: `(1/x)′ = ${M}1/x², sur ]${M}∞ ; 0[ et sur ]0 ; +∞[.` },
      { q: 'La dérivée de √x est :', ok: '1/(2√x)', faux: ['2√x', '1/√x', '√x/2'], expl: '(√x)′ = 1/(2√x), pour x > 0.' },
      { q: `La dérivée de ${k}/x est :`, ok: `${M}${k}/x²`, faux: [`${k}/x²`, `${M}${k}/x`, `${M}1/(${k}x²)`], expl: `${k}/x = ${k} × 1/x, donc la dérivée est ${k} × (${M}1/x²).` },
    ]);
  });
  fam('derivation', 'der-nombre', 'Nombre dérivé', () => {
    const a = nz(-4, 4), b = ent(-6, 6), c = ent(-5, 5), x0 = nz(-3, 3);
    return {
      q: `f(x) = ${poly([a, b, c])}. Alors f′(${num(x0)}) =`,
      ok: num(2 * a * x0 + b), faux: [num(a * x0 * x0 + b * x0 + c), num(2 * a * x0), num(a * x0 + b), num(2 * a * x0 - b)],
      expl: `f′(x) = ${poly([2 * a, b])}, donc f′(${num(x0)}) = ${num(2 * a * x0 + b)}.`,
    };
  });
  fam('derivation', 'der-tangente', 'Équation de tangente', () => {
    const a = nz(-4, 4);
    return {
      q: `Une équation de la tangente à la courbe de f(x) = x² au point d'abscisse ${num(a)} est :`,
      ok: `y = ${poly([2 * a, -a * a])}`, faux: [`y = ${poly([2 * a, a * a])}`, `y = ${poly([a * a, -2 * a])}`, `y = ${poly([2 * a, 0])}`, `y = ${poly([a, -a * a])}`],
      expl: `y = f′(a)(x ${M} a) + f(a), avec f′(${num(a)}) = ${num(2 * a)} et f(${num(a)}) = ${a * a} : y = ${poly([2 * a, -a * a])}.`,
    };
  });
  fam('derivation', 'der-regles', 'Règles de calcul', () => pris([
    { q: 'Pour deux fonctions dérivables u et v, (uv)′ =', ok: 'u′v + uv′', faux: ['u′v′', `u′v ${M} uv′`, `(u′v ${M} uv′)/v²`], expl: 'Dérivée d\'un produit : u′v + uv′.' },
    { q: 'Si v ne s\'annule pas, (u/v)′ =', ok: `(u′v ${M} uv′)/v²`, faux: ['u′/v′', `(uv′ ${M} u′v)/v²`, '(u′v + uv′)/v²'], expl: `Dérivée d'un quotient : (u′v ${M} uv′)/v².` },
    { q: 'Si v ne s\'annule pas, (1/v)′ =', ok: `${M}v′/v²`, faux: ['1/v′', 'v′/v²', `${M}1/v²`], expl: `(1/v)′ = ${M}v′/v².` },
    { q: 'Pour a et b réels, la dérivée de x ↦ f(ax + b) est :', ok: 'x ↦ a f′(ax + b)', faux: ['x ↦ f′(ax + b)', 'x ↦ a f′(x)', 'x ↦ f′(a)'], expl: 'On multiplie par a, la dérivée de ax + b.' },
  ]));
  fam('derivation', 'der-variations', 'Variations', () => {
    const k = nz(-5, 5), s = pris([1, -1]), c = ent(-5, 5);
    const g = `]${M}∞ ; ${num(k)}]`, d = `[${num(k)} ; +∞[`;
    return {
      q: `f(x) = ${poly([s, -2 * s * k, c])} est décroissante sur :`,
      ok: s > 0 ? g : d, faux: [s > 0 ? d : g, `]${M}∞ ; ${num(-k)}]`, `[${num(-k)} ; +∞[`],
      expl: `f′(x) = ${poly([2 * s, -2 * s * k])} = ${s > 0 ? '' : M}2(${lin(k)}), ${s > 0 ? 'négative avant' : 'négative après'} ${num(k)}.`,
    };
  });
  fam('derivation', 'der-extremum', 'Extremum', () => {
    const x0 = nz(-5, 5), min = Math.random() < .5;
    return {
      q: `f′ s'annule en ${num(x0)} en passant du signe ${min ? M : '+'} au signe ${min ? '+' : M}. Alors f admet :`,
      ok: `un ${min ? 'minimum' : 'maximum'} en x = ${num(x0)}`, faux: [`un ${min ? 'maximum' : 'minimum'} en x = ${num(x0)}`, `un ${min ? 'minimum' : 'maximum'} égal à ${num(x0)}`, `aucun extremum en x = ${num(x0)}`],
      expl: `f décroît puis croît : minimum ; f croît puis décroît : maximum. C'est en x = ${num(x0)}, la valeur de l'extremum est f(${num(x0)}).`,
    };
  });
  fam('derivation', 'der-cube', 'Variations d\'une cubique', () => {
    const k = ent(1, 4);
    return {
      q: `f(x) = x³ ${M} ${3 * k * k}x. f est décroissante sur :`,
      ok: `[${M}${k} ; ${k}]`, faux: [`]${M}∞ ; ${M}${k}]`, `[${k} ; +∞[`, `[0 ; ${k}]`],
      expl: `f′(x) = 3x² ${M} ${3 * k * k} = 3(x ${M} ${k})(x + ${k}), négative entre les racines ${M}${k} et ${k}.`,
    };
  });

  // ===== Suites =====
  fam('suites', 'sui-arith', 'Terme d\'une suite arithmétique', () => {
    const a = ent(-10, 10), r = nz(-6, 6), n = ent(5, 20);
    return {
      q: `(u_{n}) est arithmétique, u_{0} = ${num(a)}, de raison ${num(r)}. Alors u_{${n}} =`,
      ok: num(a + n * r), faux: [num(a + (n - 1) * r), num(n * r), num(a + n + r), num(a * r + n)],
      expl: `u_{n} = u_{0} + nr = ${num(a)} + ${n} × ${par(r)} = ${num(a + n * r)}.`,
    };
  });
  fam('suites', 'sui-geom', 'Terme d\'une suite géométrique', () => {
    const a = ent(1, 5), q = pris([2, 3]), n = ent(3, 5);
    return {
      q: `(u_{n}) est géométrique, u_{0} = ${a}, de raison ${q}. Alors u_{${n}} =`,
      ok: num(a * q ** n), faux: [num(a * q ** (n - 1)), num(a * q * n), num(a + q * n), num((a * q) ** n)],
      expl: `u_{n} = u_{0} × q^{n} = ${a} × ${q}^{${n}} = ${num(a * q ** n)}.`,
    };
  });
  fam('suites', 'sui-nature', 'Reconnaître une suite', () => {
    const a = ent(2, 9), b = pris([-5, -4, -3, -2, 2, 3, 4, 5]), q = pris([2, 3, 5]), t = ent(0, 2);
    const AR = (r) => `arithmétique de raison ${num(r)}`, GE = (r) => `géométrique de raison ${num(r)}`, NI = 'ni arithmétique ni géométrique';
    if (t === 0) return { q: `u_{n} = ${a} ${b < 0 ? M : '+'} ${Math.abs(b)}n. La suite (u_{n}) est :`, ok: AR(b), faux: [AR(a), GE(b), NI], expl: `u_{n+1} ${M} u_{n} = ${num(b)} pour tout n.` };
    if (t === 1) return { q: `u_{n} = ${a} × ${q}^{n}. La suite (u_{n}) est :`, ok: GE(q), faux: [GE(a), AR(q), NI], expl: `u_{n+1} = ${q} × u_{n} pour tout n.` };
    return { q: `u_{n} = n² + ${a}. La suite (u_{n}) est :`, ok: NI, faux: [AR(2), GE(2), AR(1)], expl: `u_{1} ${M} u_{0} = 1 mais u_{2} ${M} u_{1} = 3 : pas de raison commune, et les quotients ne sont pas constants non plus.` };
  });
  fam('suites', 'sui-recurrence', 'Suite définie par récurrence', () => {
    const u0 = ent(-3, 4), a = pris([2, 3, -1, -2]), b = nz(-4, 4);
    const u1 = a * u0 + b, u2 = a * u1 + b;
    return {
      q: `u_{0} = ${num(u0)} et u_{n+1} = ${a === -1 ? M : num(a)}u_{n} ${b < 0 ? M : '+'} ${Math.abs(b)}. Alors u_{2} =`,
      ok: num(u2), faux: [num(u1), num(a * u2 + b), num(2 * a * u0 + b), num(a * a * u0 + b)],
      expl: `u_{1} = ${num(u1)}, puis u_{2} = ${par(a)} × ${par(u1)} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${num(u2)}.`,
    };
  });
  fam('suites', 'sui-somme', 'Somme des entiers', () => {
    const n = pris([10, 20, 30, 50, 100]);
    return {
      q: `1 + 2 + 3 + … + ${n} =`,
      ok: num(n * (n + 1) / 2), faux: [num(n * n / 2), num(n * (n - 1) / 2), num(n * (n + 1))],
      expl: `1 + 2 + … + n = n(n + 1)/2 = ${n} × ${n + 1}/2 = ${num(n * (n + 1) / 2)}.`,
    };
  });
  fam('suites', 'sui-somme-geom', 'Somme géométrique', () => {
    const n = ent(4, 9);
    return {
      q: `1 + 2 + 2² + … + 2^{${n}} =`,
      ok: num(2 ** (n + 1) - 1), faux: [num(2 ** n - 1), num(2 ** (n + 1)), num(2 ** n)],
      expl: `1 + q + … + q^{n} = (q^{n+1} ${M} 1)/(q ${M} 1) = 2^{${n + 1}} ${M} 1 = ${num(2 ** (n + 1) - 1)}.`,
    };
  });
  fam('suites', 'sui-sens', 'Sens de variation', () => {
    const T = ['croissante', 'décroissante', 'constante', 'ni croissante ni décroissante'];
    const t = ent(0, 3); let q, ok, expl;
    if (t === 0) { const a = ent(1, 9), r = nz(-5, 5); q = `u_{n} = ${a} ${r < 0 ? M : '+'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}n`; ok = r > 0 ? 0 : 1; expl = `Arithmétique de raison ${num(r)}, ${r > 0 ? 'positive' : 'négative'}.`; }
    else if (t === 1) { const a = ent(1, 9), r = pris([2, 3]); q = `u_{n} = ${a} × ${r}^{n}`; ok = 0; expl = `u_{0} = ${a} > 0 et raison ${r} > 1.`; }
    else if (t === 2) { const a = ent(1, 9), d = pris([2, 3, 4]); q = `u_{n} = ${a} × (1/${d})^{n}`; ok = 1; expl = `u_{0} = ${a} > 0 et raison 1/${d} entre 0 et 1.`; }
    else { const a = ent(1, 9); q = `u_{n} = ${a} × (${M}2)^{n}`; ok = 3; expl = 'Raison négative : les termes changent de signe à chaque rang.'; }
    return { q: `${q}. La suite (u_{n}) est :`, ok: T[ok], faux: T.filter((_, i) => i !== ok), expl };
  });

  // ===== Exponentielle =====
  fam('exponentielle', 'exp-calcul', 'Calculer avec exp', () => {
    let a = nz(-5, 6), b = nz(-5, 6); while (b === a) b = nz(-5, 6);
    const v = ent(0, 2);
    if (v === 0) return { q: `e^{${num(a)}} × e^{${num(b)}} =`, ok: `e^{${num(a + b)}}`, faux: [`e^{${num(a * b)}}`, `e^{${num(a - b)}}`, `2e^{${num(a + b)}}`], expl: 'eᵃ × eᵇ = eᵃ⁺ᵇ.' };
    if (v === 1) return { q: `e^{${num(a)}} / e^{${num(b)}} =`, ok: `e^{${num(a - b)}}`, faux: [`e^{${num(a + b)}}`, `e^{${num(b - a)}}`, `e^{${fr(a, b)}}`], expl: 'eᵃ / eᵇ = eᵃ⁻ᵇ.' };
    const c = ent(2, 4);
    return { q: `(e^{${num(a)}})^{${c}} =`, ok: `e^{${num(a * c)}}`, faux: [`e^{${num(a + c)}}`, `${c}e^{${num(a)}}`, `e^{${num(a)}${c}}`], expl: '(eᵃ)ⁿ = eⁿᵃ.' };
  });
  fam('exponentielle', 'exp-equation', 'Équation avec exp', () => {
    const a = pris([-4, -3, -2, 2, 3, 4, 5]), b = nz(-8, 8);
    if (Math.random() < .3) {
      const k = ent(1, 9);
      return { q: `L'équation e^{x} = ${M}${k} a pour solution(s) :`, ok: 'aucune solution', faux: [`x = ${M}${k}`, `x = ${k}`, 'x = 0'], expl: 'Pour tout x, eˣ > 0 : il ne peut pas valoir un nombre négatif.' };
    }
    return {
      q: `La solution de e^{${poly([a, b])}} = 1 est :`,
      ok: `x = ${fr(-b, a)}`, faux: [`x = ${fr(b, a)}`, `x = ${fr(-a, b)}`, 'aucune solution', `x = ${fr(1 - b, a)}`],
      expl: `e^{X} = 1 ⟺ X = 0 (car e⁰ = 1), donc ${poly([a, b])} = 0 et x = ${fr(-b, a)}.`,
    };
  });
  fam('exponentielle', 'exp-derivee', 'Dériver avec exp', () => {
    const k = pris([-4, -3, -2, 2, 3, 4, 5]), m = nz(-5, 5), a = nz(-4, 4), b = ent(-5, 5);
    if (Math.random() < .5) {
      const E = `e^{${poly([k, m])}}`;
      return { q: `La dérivée de x ↦ ${E} est :`, ok: `x ↦ ${num(k)}${E}`, faux: [`x ↦ ${E}`, `x ↦ (${poly([k, m])})${E}`, `x ↦ ${num(m)}${E}`, `x ↦ ${num(k)}e^{${num(k)}}`], expl: `(e^{kx+m})′ = k e^{kx+m}, ici k = ${num(k)}.` };
    }
    return {
      q: `f(x) = (${poly([a, b])})e^{x}. Alors f′(x) =`,
      ok: `(${poly([a, a + b])})e^{x}`, faux: [`${num(a)}e^{x}`, `(${poly([a, b])})e^{x}`, `(${poly([a, b - a])})e^{x}`, `(${poly([a, a * b])})e^{x}`],
      expl: `(uv)′ = u′v + uv′ = ${num(a)}e^{x} + (${poly([a, b])})e^{x} = (${poly([a, a + b])})e^{x}.`,
    };
  });
  fam('exponentielle', 'exp-proprietes', 'Propriétés de exp', () => {
    const k = pris([-3, -2, 2, 3]);
    return pris([
      { q: `e^{${M}x} est égal à :`, ok: '1/e^{x}', faux: [`${M}e^{x}`, 'e^{1/x}', `${M}1/e^{x}`], expl: `e^{${M}x} × e^{x} = e⁰ = 1.` },
      { q: 'Pour tout réel x, e^{x} est :', ok: 'strictement positif', faux: ['positif ou nul', 'du signe de x', 'supérieur à 1'], expl: 'La fonction exponentielle ne prend que des valeurs strictement positives.' },
      { q: `Sur ℝ, la fonction x ↦ e^{${num(k)}x} est :`, ok: k > 0 ? 'croissante' : 'décroissante', faux: [k > 0 ? 'décroissante' : 'croissante', 'constante', 'négative'], expl: `Sa dérivée ${num(k)}e^{${num(k)}x} est du signe de ${num(k)}.` },
      { q: 'e^{2x} est égal à :', ok: '(e^{x})²', faux: ['2e^{x}', 'e^{x²}', 'e^{x} + e^{2}'], expl: 'e^{2x} = e^{x} × e^{x} = (e^{x})².' },
      { q: 'e⁰ =', ok: '1', faux: ['0', 'e', 'pas défini'], expl: 'e⁰ = 1, comme pour toute puissance d\'exposant 0.' },
    ]);
  });
  fam('exponentielle', 'exp-suite', 'Exp et suites', () => {
    const k = pris([-3, -2, 2, 3, 4]);
    return {
      q: `La suite définie par u_{n} = e^{${num(k)}n} est :`,
      ok: `géométrique de raison e^{${num(k)}}`, faux: [`arithmétique de raison ${num(k)}`, `géométrique de raison ${num(k)}`, `arithmétique de raison e^{${num(k)}}`],
      expl: `u_{n+1} = e^{${num(k)}(n + 1)} = e^{${num(k)}} × e^{${num(k)}n} = e^{${num(k)}} × u_{n}.`,
    };
  });

  // ===== Trigonométrie =====
  const ANGLES = [
    ['0', '1', '0'], ['π/6', '√3/2', '1/2'], ['π/4', '√2/2', '√2/2'], ['π/3', '1/2', '√3/2'], ['π/2', '0', '1'],
    ['2π/3', `${M}1/2`, '√3/2'], ['3π/4', `${M}√2/2`, '√2/2'], ['5π/6', `${M}√3/2`, '1/2'], ['π', `${M}1`, '0'], [`${M}π/3`, '1/2', `${M}√3/2`],
  ];
  const VALEURS = ['0', '1', `${M}1`, '1/2', `${M}1/2`, '√2/2', `${M}√2/2`, '√3/2', `${M}√3/2`];
  fam('trigonometrie', 'tri-valeurs', 'Valeurs remarquables', () => {
    const [x, c, s] = pris(ANGLES), cos = Math.random() < .5, ok = cos ? c : s;
    const proche = [cos ? s : c, ok.startsWith(M) ? ok.slice(1) : ok === '0' ? '1' : M + ok]; // jamais « −0 » à côté de « 0 »
    return { q: `${cos ? 'cos' : 'sin'}(${x}) =`, ok, faux: [...proche, ...melange(VALEURS)], expl: `cos(${x}) = ${c} et sin(${x}) = ${s} (cercle trigonométrique).` };
  });
  fam('trigonometrie', 'tri-radians', 'Degrés et radians', () => {
    const d = pris([30, 45, 60, 90, 120, 135, 150, 180, 270]);
    return {
      q: `${d}° en radians, c'est :`,
      ok: piF(d, 180), faux: [piF(d, 360), piF(d, 90), piF(180, d), piF(d, 60)],
      expl: `On multiplie par π/180 : ${d} × π/180 = ${piF(d, 180)}.`,
    };
  });
  fam('trigonometrie', 'tri-associes', 'Angles associés', () => {
    const C = 'cos x', S = 'sin x', mC = `${M}cos x`, mS = `${M}sin x`;
    const [e, ok, ex] = pris([
      [`cos(π ${M} x)`, mC, 'symétrie par rapport à l\'axe des ordonnées'], [`sin(π ${M} x)`, S, 'symétrie par rapport à l\'axe des ordonnées'],
      [`cos(${M}x)`, C, 'symétrie par rapport à l\'axe des abscisses'], [`sin(${M}x)`, mS, 'symétrie par rapport à l\'axe des abscisses'],
      ['cos(π + x)', mC, 'symétrie par rapport à l\'origine'], ['sin(π + x)', mS, 'symétrie par rapport à l\'origine'],
      [`cos(π/2 ${M} x)`, S, 'symétrie par rapport à la droite y = x'], [`sin(π/2 ${M} x)`, C, 'symétrie par rapport à la droite y = x'],
    ]);
    return { q: `Pour tout réel x, ${e} =`, ok, faux: [C, S, mC, mS], expl: `${e} = ${ok} : ${ex}.` };
  });
  fam('trigonometrie', 'tri-pythagore', 'cos² + sin² = 1', () => {
    const [a, b, c] = pris([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]]), neg = Math.random() < .35;
    return {
      q: `cos x = ${a}/${c} et x ∈ ${neg ? `[${M}π/2 ; 0]` : '[0 ; π/2]'}. Alors sin x =`,
      ok: fr(neg ? -b : b, c), faux: [fr(neg ? b : -b, c), fr(c - a, c), fr(b * b, c * c), fr(neg ? -(c - a) : c - a, c)],
      expl: `sin² x = 1 ${M} ${a * a}/${c * c} = ${b * b}/${c * c}, donc sin x = ±${b}/${c}, ${neg ? 'négatif' : 'positif'} sur cet intervalle.`,
    };
  });
  fam('trigonometrie', 'tri-reduire', 'Même point du cercle', () => {
    const d = pris([3, 4, 6]), p = pris(d === 3 ? [1, 2] : d === 4 ? [1, 3] : [1, 5]), k = ent(1, 2);
    const grand = piF(p + 2 * k * d, d);
    return {
      q: `Le réel ${grand} est associé au même point du cercle trigonométrique que :`,
      ok: piF(p, d), faux: [piF(p + 2 * k * d - d, d), piF(-p, d), piF(d - p, d)],
      expl: `${grand} = ${piF(p, d)} + ${2 * k}π, et ajouter un multiple de 2π ne change pas le point.`,
    };
  });
  fam('trigonometrie', 'tri-equation', 'Équation cos x = a', () => {
    const [v, x, autre] = pris([['1/2', 'π/3', 'π/6'], ['√2/2', 'π/4', 'π/3'], ['√3/2', 'π/6', 'π/3']]);
    return {
      q: `Sur ]${M}π ; π], les solutions de cos x = ${v} sont :`,
      ok: `x = ${M}${x} ou x = ${x}`, faux: [`x = ${x} seulement`, `x = ${M}${autre} ou x = ${autre}`, `x = ${x} ou x = π ${M} ${x}`],
      expl: `cos(${M}x) = cos x : il y a deux points du cercle d'abscisse ${v}, en ${x} et ${M}${x}.`,
    };
  });

  // ===== Produit scalaire =====
  fam('produit-scalaire', 'ps-coordonnees', 'Avec les coordonnées', () => {
    const a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6), d = nz(-6, 6);
    return {
      q: `u⃗${vec(a, b)} et v⃗${vec(c, d)}. Alors u⃗ · v⃗ =`,
      ok: num(a * c + b * d), faux: [num(a * d + b * c), num(a * c - b * d), num((a + c) * (b + d)), num(a * b + c * d)],
      expl: `xx′ + yy′ = ${par(a)} × ${par(c)} + ${par(b)} × ${par(d)} = ${num(a * c + b * d)}.`,
    };
  });
  fam('produit-scalaire', 'ps-orthogonal', 'Vecteurs orthogonaux', () => {
    const b = pris([-3, -2, -1, 1, 2, 3]), k = nz(-5, 5), c = pris([-3, -2, -1, 1, 2, 3].filter((t) => (b * k) % t === 0)), a = -b * k / c;
    return {
      q: `u⃗${vec(a, b)} et v⃗${vec(c, 'm')}. u⃗ et v⃗ sont orthogonaux pour m =`,
      ok: num(k), faux: [num(-k), fr(-b * c, a), fr(b, c), num(k + 1)],
      expl: `u⃗ · v⃗ = ${par(a)} × ${par(c)} + ${par(b)}m = ${num(a * c)} ${b < 0 ? M : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}m = 0, donc m = ${num(k)}.`,
    };
  });
  fam('produit-scalaire', 'ps-angle', 'Avec normes et angle', () => {
    const a = ent(2, 6), b = ent(2, 6), p = a * b;
    // [angle, cos sous forme (coef rationnel, radical)]
    const [t, n, d, rad] = pris([['π/3', 1, 2, ''], ['2π/3', -1, 2, ''], ['π/4', 1, 2, '√2'], ['3π/4', -1, 2, '√2'], ['π/6', 1, 2, '√3'], ['π/2', 0, 1, ''], ['π', -1, 1, '']]);
    const f = (num_, rad_) => { if (num_ === 0) return '0'; if (!rad_) return fr(num_, d); const s = fr(num_, d); const [haut, bas] = s.split('/'); const h = haut === '1' ? '' : haut === M + '1' ? M : haut; return `${h}${rad_}${bas ? '/' + bas : ''}`; };
    const ok = f(p * n, rad);
    const sinRad = { '': rad === '' && (t === 'π/3' || t === '2π/3') ? '√3' : '', '√2': '√2', '√3': '' }[rad];
    return {
      q: `‖u⃗‖ = ${a}, ‖v⃗‖ = ${b} et l'angle entre u⃗ et v⃗ vaut ${t}. Alors u⃗ · v⃗ =`,
      ok, faux: [num(p), f(-p * n, rad), f(p * (n === 0 ? 1 : n), sinRad || (rad ? '' : '√3')), num(a + b)],
      expl: `u⃗ · v⃗ = ‖u⃗‖ × ‖v⃗‖ × cos(${t}) = ${p} × cos(${t}) = ${ok}.`,
    };
  });
  fam('produit-scalaire', 'ps-alkashi', 'Al-Kashi', () => {
    const a = ent(2, 8), b = ent(2, 8), [ang, k] = pris([['60°', -1], ['120°', 1], ['90°', 0]]);
    const v = a * a + b * b + k * a * b;
    return {
      q: `Dans le triangle ABC, AB = ${a}, AC = ${b} et l'angle en A mesure ${ang}. Alors BC² =`,
      ok: num(v), faux: [num(a * a + b * b - k * a * b), num(a * a + b * b), num(a * a + b * b - 2 * a * b), num((a + b) ** 2)],
      expl: `BC² = AB² + AC² ${M} 2 × AB × AC × cos A = ${a * a} + ${b * b} ${M} ${2 * a * b} × ${k === 0 ? '0' : k < 0 ? '1/2' : `(${M}1/2)`} = ${num(v)}.`,
    };
  });
  fam('produit-scalaire', 'ps-proprietes', 'Propriétés', () => pris([
    { q: 'Si u⃗ · v⃗ = 0 avec u⃗ et v⃗ non nuls, alors :', ok: 'u⃗ et v⃗ sont orthogonaux', faux: ['u⃗ et v⃗ sont colinéaires', 'u⃗ = v⃗', 'u⃗ = −v⃗'], expl: 'Produit scalaire nul ⟺ vecteurs orthogonaux.' },
    { q: 'u⃗ · u⃗ =', ok: '‖u⃗‖²', faux: ['0', '‖u⃗‖', '2‖u⃗‖'], expl: 'u⃗ · u⃗ = ‖u⃗‖ × ‖u⃗‖ × cos 0 = ‖u⃗‖².' },
    { q: '(u⃗ + v⃗)² =', ok: 'u⃗² + 2 u⃗ · v⃗ + v⃗²', faux: ['u⃗² + v⃗²', 'u⃗² + u⃗ · v⃗ + v⃗²', 'u⃗² − 2 u⃗ · v⃗ + v⃗²'], expl: 'Même identité que (a + b)², avec le produit scalaire.' },
    { q: 'Si H est le projeté orthogonal de C sur (AB), alors AB⃗ · AC⃗ =', ok: 'AB⃗ · AH⃗', faux: ['AB × AC', 'AH⃗ · HC⃗', '0'], expl: 'On peut remplacer AC⃗ par son projeté AH⃗ sur la droite (AB).' },
  ]));

  // ===== Géométrie repérée =====
  const droite = (a, b, c) => `${poly([a, 0])} ${b < 0 ? M : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y ${c < 0 ? M : '+'} ${Math.abs(c)} = 0`;
  fam('geometrie-reperee', 'geo-normal', 'Vecteur normal', () => {
    const a = nz(-6, 6), c = nz(-9, 9); let b = nz(-6, 6); while (Math.abs(b) === Math.abs(a)) b = nz(-6, 6);
    return {
      q: `Un vecteur normal à la droite d'équation ${droite(a, b, c)} est :`,
      ok: `n⃗${vec(a, b)}`, faux: [`n⃗${vec(-b, a)}`, `n⃗${vec(b, a)}`, `n⃗${vec(a, c)}`],
      expl: `Pour ax + by + c = 0, un vecteur normal est (a ; b) = ${vec(a, b)}. (${vec(-b, a)} est un vecteur directeur.)`,
    };
  });
  fam('geometrie-reperee', 'geo-directeur', 'Vecteur directeur', () => {
    const a = nz(-6, 6), c = nz(-9, 9); let b = nz(-6, 6); while (Math.abs(b) === Math.abs(a)) b = nz(-6, 6);
    return {
      q: `Un vecteur directeur de la droite d'équation ${droite(a, b, c)} est :`,
      ok: `u⃗${vec(-b, a)}`, faux: [`u⃗${vec(a, b)}`, `u⃗${vec(b, a)}`, `u⃗${vec(a, c)}`],
      expl: `Pour ax + by + c = 0, un vecteur directeur est (${M}b ; a) = ${vec(-b, a)}. (${vec(a, b)} est un vecteur normal.)`,
    };
  });
  fam('geometrie-reperee', 'geo-cercle', 'Équation de cercle', () => {
    const a = nz(-6, 6), b = nz(-6, 6), r = ent(2, 7);
    const E = (p, q, rr, s = '+') => `(${lin(p)})² ${s} (${lin(q, 'y')})² = ${rr}`;
    return {
      q: `Le cercle de centre ${vec(a, b)} et de rayon ${r} a pour équation :`,
      ok: E(a, b, r * r), faux: [E(-a, -b, r * r), E(a, b, r), E(a, b, r * r, M)],
      expl: `(x ${M} x_{Ω})² + (y ${M} y_{Ω})² = r², avec r² = ${r * r}.`,
    };
  });
  fam('geometrie-reperee', 'geo-distance', 'Distance', () => {
    const [dx, dy, d] = pris([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]);
    const xa = ent(-5, 5), ya = ent(-5, 5), xb = xa + pris([dx, -dx]), yb = ya + pris([dy, -dy]);
    return {
      q: `A${vec(xa, ya)} et B${vec(xb, yb)}. Alors AB =`,
      ok: String(d), faux: [String(dx + dy), String(d * d), racine(dx + dy), String(d + 1)],
      expl: `AB = √((x_{B} ${M} x_{A})² + (y_{B} ${M} y_{A})²) = √(${dx * dx} + ${dy * dy}) = √${d * d} = ${d}.`,
    };
  });
  fam('geometrie-reperee', 'geo-milieu', 'Milieu', () => {
    const xa = ent(-7, 7), ya = ent(-7, 7); let xb = ent(-7, 7), yb = ent(-7, 7); while (xb === xa) xb = ent(-7, 7); while (yb === ya) yb = ent(-7, 7);
    const V = (x, y) => `(${x} ; ${y})`;
    return {
      q: `A${vec(xa, ya)} et B${vec(xb, yb)}. Le milieu de [AB] a pour coordonnées :`,
      ok: V(fr(xa + xb, 2), fr(ya + yb, 2)), faux: [V(fr(xb - xa, 2), fr(yb - ya, 2)), V(num(xa + xb), num(ya + yb)), V(num(xb - xa), num(yb - ya))],
      expl: `((x_{A} + x_{B})/2 ; (y_{A} + y_{B})/2) = ${V(fr(xa + xb, 2), fr(ya + yb, 2))}.`,
    };
  });

  // ===== Probabilités =====
  const p10 = () => ent(1, 9);
  fam('probabilites', 'pro-intersection', 'P(A ∩ B)', () => {
    const a = p10(), b = p10();
    return {
      q: `P(A) = ${num(a / 10)} et P_{A}(B) = ${num(b / 10)}. Alors P(A ∩ B) =`,
      ok: num(a * b / 100), faux: [num(b / 10), num(a * (10 - b) / 100), num((a + b) / 10), num(a / 10)],
      expl: `P(A ∩ B) = P(A) × P_{A}(B) = ${num(a / 10)} × ${num(b / 10)} = ${num(a * b / 100)}.`,
    };
  });
  fam('probabilites', 'pro-totales', 'Probabilités totales', () => {
    const a = p10(), b = p10(); let c = p10(); while (c === b) c = p10();
    const ok = (a * b + (10 - a) * c) / 100;
    return {
      q: `P(A) = ${num(a / 10)}, P_{A}(B) = ${num(b / 10)} et P_{Ā}(B) = ${num(c / 10)}. Alors P(B) =`,
      ok: num(ok), faux: [num(a * b / 100), num((b + c) / 20), num((10 - a) * c / 100), num((a * b + a * c) / 100)],
      expl: `P(B) = P(A)P_{A}(B) + P(Ā)P_{Ā}(B) = ${num(a * b / 100)} + ${num((10 - a) / 10)} × ${num(c / 10)} = ${num(ok)}.`,
    };
  });
  fam('probabilites', 'pro-conditionnelle', 'Probabilité conditionnelle', () => {
    const y = pris([2, 4, 5, 8]), o = ent(1, 9), x = o * y / 100;
    let z = p10(); while (z === y) z = p10();
    return {
      q: `P(A ∩ B) = ${num(x)}, P(A) = ${num(z / 10)} et P(B) = ${num(y / 10)}. Alors P_{B}(A) =`,
      ok: num(o / 10), faux: [num(x * y / 10), num(Math.round(x / (z / 10) * 100) / 100), num(x), num(Math.round(x * 10 / z * 100) / 100 + .1)],
      expl: `P_{B}(A) = P(A ∩ B)/P(B) = ${num(x)}/${num(y / 10)} = ${num(o / 10)}.`,
    };
  });
  fam('probabilites', 'pro-independance', 'Indépendance', () => {
    const a = p10(), b = p10(), ind = Math.random() < .5;
    let i = a * b; if (!ind) i += pris([-1, 1]) * pris([2, 4, 6]); if (i <= 0) i = a * b + 3;
    return {
      q: `P(A) = ${num(a / 10)}, P(B) = ${num(b / 10)} et P(A ∩ B) = ${num(i / 100)}. Les événements A et B sont :`,
      ok: ind ? 'indépendants' : 'pas indépendants', faux: [ind ? 'pas indépendants' : 'indépendants', 'incompatibles', 'contraires'],
      expl: `P(A) × P(B) = ${num(a * b / 100)}, ${ind ? 'égal' : 'différent de'} P(A ∩ B) = ${num(i / 100)}.`,
    };
  });
  fam('probabilites', 'pro-esperance', 'Espérance', () => {
    const v = melange([-3, -2, -1, 1, 2, 3, 4, 5, 10]).slice(0, 3).sort((s, t) => s - t);
    let p1 = ent(1, 7), p2 = ent(1, 8 - p1); const p3 = 10 - p1 - p2;
    const P = [p1, p2, p3], E = (v[0] * p1 + v[1] * p2 + v[2] * p3) / 10;
    return {
      q: `X prend les valeurs ${v.map(num).join(' ; ')} avec les probabilités ${P.map((p) => num(p / 10)).join(' ; ')}. Alors E(X) =`,
      ok: num(E), faux: [num(Math.round((v[0] + v[1] + v[2]) / 3 * 100) / 100), num(v[0] + v[1] + v[2]), num((v[0] * p3 + v[1] * p2 + v[2] * p1) / 10), num(E + 1)],
      expl: `E(X) = Σ xᵢ × P(X = xᵢ) = ${v.map((x, i) => `${par(x)} × ${num(P[i] / 10)}`).join(' + ')} = ${num(E)}.`,
    };
  });
  fam('probabilites', 'pro-lineaire', 'E(aX + b) et V(aX + b)', () => {
    const a = pris([-3, -2, 2, 3, 4]), b = nz(-5, 5), m = nz(-4, 6), v = ent(1, 5);
    const Y = `${a}X ${b < 0 ? M : '+'} ${Math.abs(b)}`.replace(/^-/, M);
    if (Math.random() < .5) return { q: `E(X) = ${num(m)}. Alors E(${Y}) =`, ok: num(a * m + b), faux: [num(a * m), num(m + b), num(a * (m + b)), num(a * a * m + b)], expl: `E(aX + b) = aE(X) + b = ${num(a)} × ${par(m)} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${num(a * m + b)}.` };
    return { q: `V(X) = ${v}. Alors V(${Y}) =`, ok: num(a * a * v), faux: [num(a * v), num(a * a * v + b), num(a * v + b)], expl: `V(aX + b) = a²V(X) = ${a * a} × ${v} = ${num(a * a * v)} : ajouter b ne change pas la dispersion.` };
  });
  fam('probabilites', 'pro-loi', 'Compléter une loi', () => {
    const p1 = ent(1, 5), p2 = ent(1, 8 - p1), k = 10 - p1 - p2, cent = Math.random() < .5;
    const f = (x) => num(cent ? x / 20 : x / 10), tot = cent ? 20 : 10;
    return {
      q: `X prend 3 valeurs. P(X = 1) = ${f(p1)}, P(X = 2) = ${f(p2)}. Pour que ce soit une loi de probabilité, P(X = 3) =`,
      ok: num((tot - p1 - p2) / tot), faux: [num((p1 + p2) / tot), num(1 - p1 / tot), num(Math.abs(p2 - p1) / tot), num(k / tot + .1)],
      expl: `La somme des probabilités vaut 1 : 1 ${M} ${f(p1)} ${M} ${f(p2)} = ${num((tot - p1 - p2) / tot)}.`,
    };
  });

  fam('probabilites', 'pro-equiprobabilite', 'Équiprobabilité', () => {
    if (Math.random() < .5) {
      const [e, k] = pris([['obtenir un 6', 1], ['obtenir un nombre pair', 3], ['obtenir 5 ou 6', 2], ['obtenir un multiple de 3', 2], ['obtenir au moins 2', 5], ['obtenir un nombre premier', 3], ['obtenir au plus 4', 4]]);
      const ok = fr(k, 6);
      return {
        q: `On lance un dé équilibré à 6 faces. La probabilité d'${e} est :`, ok, faux: [...melange(['1/6', '1/3', '1/2', '2/3', '5/6'].filter((x) => x !== ok)), fr(6 - k, 6)],
        expl: `${k} issue${k > 1 ? 's' : ''} favorable${k > 1 ? 's' : ''} sur 6 issues équiprobables : ${k}/6${ok !== k + '/6' ? ' = ' + ok : ''}.`,
      };
    }
    const r = ent(1, 7); let b; do b = ent(1, 8); while (b === r);
    return {
      q: `Une urne contient ${r} boule${r > 1 ? 's' : ''} rouge${r > 1 ? 's' : ''} et ${b} bleue${b > 1 ? 's' : ''}. On tire une boule au hasard. P(rouge) =`,
      ok: fr(r, r + b), faux: [fr(r, b), fr(b, r + b), fr(1, 2), fr(1, r + b)],
      expl: `${r} boule${r > 1 ? 's' : ''} favorable${r > 1 ? 's' : ''} sur ${r + b} au total : ${fr(r, r + b)}. On divise par le total, pas par le nombre de bleues.`,
    };
  });
  fam('probabilites', 'pro-reunion', 'P(A ∪ B)', () => {
    const A = ent(2, 5) * 10, B = ent(2, 5) * 10, X = ent(1, Math.min(A, B) / 5 - 1) * 5; // P(A ∩ B) < P(A) et P(B)
    if (Math.random() < .7) return {
      q: `P(A) = ${num(A / 100)}, P(B) = ${num(B / 100)} et P(A ∩ B) = ${num(X / 100)}. Alors P(A ∪ B) =`,
      ok: num((A + B - X) / 100), faux: [num((A + B) / 100), num(A * B / 10000), num((A + B + X) / 100), num((A + B - 2 * X) / 100)],
      expl: `P(A ∪ B) = P(A) + P(B) ${M} P(A ∩ B) = ${num(A / 100)} + ${num(B / 100)} ${M} ${num(X / 100)} = ${num((A + B - X) / 100)}.`,
    };
    return {
      q: `A et B sont incompatibles, P(A) = ${num(A / 100)} et P(B) = ${num(B / 100)}. Alors P(A ∪ B) =`,
      ok: num((A + B) / 100), faux: [num(A * B / 10000), num((A + B) / 200), num(1 - (A + B) / 100), num(Math.abs(A - B) / 100)],
      expl: `Incompatibles : P(A ∩ B) = 0, donc P(A ∪ B) = P(A) + P(B) = ${num((A + B) / 100)}.`,
    };
  });

  // ---------- chapitres ----------
  // Difficulté des familles (1 facile, 2 moyen, 3 dur) : les séries vont du plus simple au plus dur
  const NIVEAU = {};
  'auto-coef auto-puissances auto-pourcentage auto-images auto-definition sd-racines sd-forme der-usuelles sui-arith sui-geom exp-proprietes tri-valeurs tri-radians ps-coordonnees geo-distance geo-milieu geo-directeur pro-equiprobabilite pro-loi pro-intersection'.split(' ').forEach((id) => { NIVEAU[id] = 1; });
  'auto-successives auto-monotonie sd-signe der-tangente der-regles der-variations der-extremum der-cube sui-recurrence sui-somme sui-somme-geom exp-equation exp-derivee exp-suite tri-equation tri-reduire ps-angle ps-alkashi geo-cercle pro-totales pro-conditionnelle pro-esperance'.split(' ').forEach((id) => { NIVEAU[id] = 3; });
  const parNiveau = (qs) => qs.slice().sort((a, b) => (NIVEAU[a.famille] || 2) - (NIVEAU[b.famille] || 2));
  const CHAPITRES = [
    ['automatismes', '🧮', 'Automatismes'], ['second-degre', '🔥', 'Second degré'], ['derivation', '⚡', 'Dérivation et variations'],
    ['suites', '🌊', 'Suites'], ['exponentielle', '📈', 'Exponentielle'], ['trigonometrie', '🌀', 'Trigonométrie'],
    ['produit-scalaire', '🧭', 'Produit scalaire'], ['geometrie-reperee', '📐', 'Géométrie repérée'], ['probabilites', '🎲', 'Probabilités et variables aléatoires'],
  ].map(([id, icone, nom]) => ({ id, icone, nom }));

  // Une question de la famille f : 4 choix distincts, mélangés.
  function question(f) {
    for (let essai = 0; essai < 40; essai++) {
      const g = f.gen(), vus = new Set([g.ok]), faux = [];
      for (const t of g.faux) if (!vus.has(t)) { vus.add(t); faux.push(t); if (faux.length === 3) break; }
      if (faux.length < 3) continue;
      const choix = melange([g.ok, ...faux]);
      return { famille: f.id, chap: f.chap, q: g.q, choix, bonne: choix.indexOf(g.ok), expl: g.expl };
    }
    throw new Error('famille sans 4 choix distincts : ' + f.id);
  }

  // ---------- réponse courte (option) ----------
  // Familles dont la réponse est toujours un nombre facile à taper (entier, décimal, fraction a/b) :
  // en mode « Réponse courte », l'élève tape la réponse ; les autres familles restent en QCM.
  // test-questions.js vérifie que chaque réponse de ces familles se lit avec valeur().
  const COURTES = ['auto-coef', 'auto-fractions', 'auto-equation', 'auto-pourcentage', 'sd-discriminant', 'sd-somme', 'der-nombre',
    'sui-arith', 'sui-geom', 'sui-recurrence', 'sui-somme', 'sui-somme-geom', 'tri-pythagore', 'ps-coordonnees', 'ps-orthogonal',
    'ps-alkashi', 'geo-distance', 'pro-intersection', 'pro-totales', 'pro-conditionnelle', 'pro-esperance', 'pro-lineaire', 'pro-loi',
    'auto-racines', 'auto-images', 'auto-affine', 'pro-equiprobabilite', 'pro-reunion'];
  for (const f of F) f.courte = COURTES.includes(f.id);

  // Lit un nombre tapé par l'élève : « −3 », « 0,5 », « 0.5 », « 1/2 », « 1 000 », « x = 3/5 ». null si illisible.
  function valeur(texte) {
    let s = String(texte).replace(/[\s  ]/g, '').replace(/[−–—‐]/g, '-').replace(/,/g, '.');
    s = s.replace(/^x=/i, '');
    const nb = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
    if (new RegExp(`^${nb}$`).test(s)) return Number(s);
    const m = s.match(new RegExp(`^(${nb})/(${nb})$`));
    if (m && Number(m[2]) !== 0) return Number(m[1]) / Number(m[2]);
    return null;
  }
  const egal = (a, b) => a !== null && b !== null && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

  // Une question à réponse courte de la famille f (f.courte doit être vrai).
  function questionCourte(f) {
    for (let essai = 0; essai < 40; essai++) {
      const g = f.gen(), v = valeur(g.ok);
      if (v === null) continue;
      return { famille: f.id, chap: f.chap, q: g.q, courte: true, reponse: g.ok, valeur: v, expl: g.expl };
    }
    throw new Error('famille sans réponse numérique : ' + f.id);
  }
  // juste : la saisie vaut la réponse (0,5 = 1/2 = 0.5) ; null si la saisie n'est pas un nombre lisible.
  function verifier(q, saisie) {
    const v = valeur(saisie);
    return v === null ? null : egal(v, q.valeur);
  }

  const api = { parNiveau, FAMILLES: F, CHAPITRES, question, questionCourte, valeur, verifier, outils: { num, fr, piF, poly } };
  global.SenseiQuestions = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
