// Ninsū : questions de Première en QCM (4 choix, pièges = erreurs classiques).
// Questions.tirer(chapitre, niveau, rng) -> { chap, enonce, choix[4], bonne, correction, ordre }
// chapitre : 'derivation' | 'second-degre' | 'suites' | 'probabilites' | 'tout' (clés = ancres de cours.html)
// niveau : 1 (application directe) ou 2 (deux étapes). rng : fonction -> [0, 1[.
(function () {
  const M = '−';
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', n: 'ₙ', '+': '₊', '-': '₋' };
  const sup = n => String(n).split('').map(c => SUP[c]).join('');
  const sub = s => String(s).split('').map(c => SUB[c] || c).join('');
  const u = k => 'u' + sub(k);

  // ---------- nombres ----------
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  function fr(p, q = 1) { if (q < 0) { p = -p; q = -q; } const g = pgcd(p, q); return { p: p / g || 0, q: q / g }; }
  const versFr = x => (typeof x === 'number' ? fr(x) : x);
  function N(x) { // entier ou fraction, signe moins typographique
    x = versFr(x);
    const a = Math.abs(x.p);
    return (x.p < 0 ? M : '') + (x.q === 1 ? a : a + '/' + x.q);
  }
  const par = x => (versFr(x).p < 0 ? `(${N(x)})` : N(x));
  // décimal : v entier, échelle 10, 100 ou 10000 -> « 0,35 »
  function D(v, echelle) {
    const s = v < 0 ? M : ''; v = Math.abs(v);
    const ent = Math.floor(v / echelle);
    let dec = String(v % echelle).padStart(String(echelle).length - 1, '0').replace(/0+$/, '');
    return s + ent + (dec ? ',' + dec : '');
  }

  function poly(c, v = 'x') {
    const n = c.length - 1; let out = '';
    c.forEach((k, i) => {
      k = versFr(k); if (k.p === 0) return;
      const d = n - i, abs = fr(Math.abs(k.p), k.q);
      const coef = d > 0 && abs.p === 1 && abs.q === 1 ? '' : N(abs);
      const t = coef + (d === 0 ? '' : d === 1 ? v : v + sup(d));
      out += out ? (k.p < 0 ? ' − ' : ' + ') + t : (k.p < 0 ? M : '') + t;
    });
    return out || '0';
  }
  const ev = (c, x) => c.reduce((s, k) => s * x + k, 0);
  const deriv = c => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));
  const developpe = (a, r1, r2) => [a, -a * (r1 + r2), a * r1 * r2];
  const sol = rs => { const t = [...rs].sort((a, b) => a - b); return t[0] === t[1] ? null : `x = ${N(t[0])} ou x = ${N(t[1])}`; };
  function facteur(r) { return r === 0 ? 'x' : `(${poly([1, -r])})`; }
  function factorisee(a, r1, r2) {
    const [x, y] = [r1, r2].sort((p, q) => (p !== 0) - (q !== 0) || p - q);
    return (a === 1 ? '' : a === -1 ? M : N(a)) + facteur(x) + facteur(y);
  }

  // ---------- hasard ----------
  let R = Math.random;
  const ri = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
  const nz = (lo, hi) => { let v; do v = ri(lo, hi); while (v === 0); return v; };
  const pick = a => a[Math.floor(R() * a.length)];
  function melange(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function deux(lo, hi) { const a = ri(lo, hi); let b; do b = ri(lo, hi); while (b === a); return [Math.min(a, b), Math.max(a, b)]; }

  // pièges numériques : les classiques d'abord (dans un ordre tiré), puis des voisins
  function pNum(v, classiques) {
    v = versFr(v);
    const voisins = [fr(-v.p, v.q), fr(v.p + v.q, v.q), fr(v.p - v.q, v.q), fr(2 * v.p, v.q), fr(v.p + 2 * v.q, v.q), fr(v.p - 2 * v.q, v.q), fr(v.p * 3, v.q)];
    return [...melange(classiques.map(N)), ...voisins.map(N)];
  }
  function pDec(v, echelle, classiques, { min = 0, max = Infinity, pas = 1 } = {}) {
    const ok = x => x >= min && x <= max && Number.isInteger(x) && x !== v;
    const voisins = [v + pas, v - pas, v + 2 * pas, v - 2 * pas, v + 5 * pas, v - 5 * pas, 2 * v];
    return [...melange(classiques.filter(ok).map(x => D(x, echelle))), ...voisins.filter(ok).map(x => D(x, echelle))];
  }

  // ---------- questions de cours ----------
  const COURS = {
    derivation: [
      ["Quelle est la dérivée d'une fonction constante ?", '0', ['1', 'la constante', 'x'], 'Une fonction constante ne varie pas.'],
      ['Quelle est la dérivée de xⁿ ?', 'n·xⁿ⁻¹', ['xⁿ⁻¹', 'n·xⁿ', '(n − 1)·xⁿ'], "L'exposant passe devant, puis diminue de 1."],
      ['Quelle est la dérivée de 1/x ?', '−1/x²', ['1/x²', '−1/x', 'ln x'], 'La fonction inverse décroît : sa dérivée est négative.'],
      ['Quelle est la dérivée de √x ?', '1/(2√x)', ['1/√x', '2√x', '√x/2'], 'Formule valable pour x > 0.'],
      ['Quelle est la dérivée du produit uv ?', 'u′v + uv′', ['u′v′', 'u′v − uv′', 'u′ + v′'], 'On dérive un facteur à la fois.'],
      ['Quelle est la dérivée du quotient u/v ?', '(u′v − uv′)/v²', ['u′/v′', '(u′v + uv′)/v²', '(uv′ − u′v)/v²'], 'Le numérateur commence par u′v.'],
      ['Que représente f′(a) pour la courbe de f ?', 'la pente de la tangente en a', ["l'ordonnée du point d'abscisse a", "l'aire sous la courbe", "l'abscisse du sommet"], 'f′(a) est le coefficient directeur de la tangente.'],
      ['Si f′(x) > 0 sur un intervalle, que fait f ?', 'elle est croissante', ['elle est décroissante', 'elle est positive', 'elle est constante'], 'Le signe de f′ donne les variations de f.'],
      ["Quelle est l'équation de la tangente en a ?", 'y = f′(a)(x − a) + f(a)', ['y = f(a)(x − a) + f′(a)', 'y = f′(a)x + f(a)', 'y = f′(a)(x + a) + f(a)'], 'Pente f′(a), passe par le point (a ; f(a)).'],
    ],
    'second-degre': [
      ['Quelle est la formule du discriminant Δ ?', 'b² − 4ac', ['b² + 4ac', 'b − 4ac', '4ac − b²'], 'Pour le trinôme ax² + bx + c.'],
      ["Si Δ < 0, combien l'équation a-t-elle de solutions réelles ?", 'aucune', ['une', 'deux', 'une infinité'], "La parabole ne coupe pas l'axe des abscisses."],
      ['Si Δ = 0, quelle est la solution ?', '−b/(2a)', ['b/(2a)', '−b/a', 'c/a'], 'Cette solution unique est dite double.'],
      ['Si Δ > 0, quelles sont les solutions ?', '(−b ± √Δ)/(2a)', ['(b ± √Δ)/(2a)', '(−b ± Δ)/(2a)', '−b ± √Δ/(2a)'], 'Tout le numérateur est divisé par 2a.'],
      ['Que vaut la somme des deux solutions ?', '−b/a', ['b/a', 'c/a', '−c/a'], 'Valable quand Δ > 0.'],
      ['Que vaut le produit des deux solutions ?', 'c/a', ['−c/a', '−b/a', 'b/a'], 'Valable quand Δ > 0.'],
      ["Quelle est l'abscisse du sommet de la parabole ?", '−b/(2a)', ['b/(2a)', '−b/a', 'c/a'], "C'est l'axe de symétrie de la parabole."],
      ['Si a > 0, comment la parabole est-elle tournée ?', 'vers le haut', ['vers le bas', 'vers la droite', 'vers la gauche'], 'La fonction admet alors un minimum.'],
      ['Si Δ < 0, quel est le signe de ax² + bx + c ?', 'le signe de a', ['le signe de −a', 'le signe de c', 'toujours positif'], 'Le trinôme ne s\'annule jamais.'],
    ],
    suites: [
      ['(uₙ) est arithmétique de raison r. Que vaut uₙ ?', 'u₀ + nr', ['u₀ × rⁿ', 'u₀ + (n + 1)r', 'nr'], 'On ajoute r à chaque étape, n fois.'],
      ['(uₙ) est géométrique de raison q. Que vaut uₙ ?', 'u₀ × qⁿ', ['u₀ + nq', 'u₀ × qⁿ⁻¹', 'qⁿ'], 'On multiplie par q à chaque étape, n fois.'],
      ['Que vaut 1 + 2 + … + n ?', 'n(n + 1)/2', ['n(n − 1)/2', 'n²', 'n(n + 1)'], 'Formule de Gauss.'],
      ['Que vaut 1 + q + … + qⁿ (q ≠ 1) ?', '(1 − qⁿ⁺¹)/(1 − q)', ['(1 − qⁿ)/(1 − q)', '(1 − qⁿ⁺¹)/q', 'n·qⁿ'], 'Il y a n + 1 termes.'],
      ['Une suite arithmétique de raison r > 0 est…', 'croissante', ['décroissante', 'constante', 'ni croissante ni décroissante'], 'On ajoute un nombre positif à chaque étape.'],
      ['(uₙ) est arithmétique si et seulement si…', 'uₙ₊₁ − uₙ est constant', ['uₙ₊₁ / uₙ est constant', 'uₙ est constant', 'uₙ₊₁ = 2uₙ'], 'La différence de deux termes consécutifs est la raison.'],
    ],
    probabilites: [
      ['Que vaut P<sub>A</sub>(B) ?', 'P(A ∩ B) / P(A)', ['P(A ∩ B) / P(B)', 'P(A) × P(B)', 'P(B) / P(A)'], 'On se place dans l\'univers réduit à A.'],
      ['A et B sont indépendants si…', 'P(A ∩ B) = P(A) × P(B)', ['P(A ∩ B) = 0', 'P(A) = P(B)', 'P(A ∪ B) = 1'], 'Savoir A ne change pas la probabilité de B.'],
      ['Que vaut P(Ā) ?', '1 − P(A)', ['−P(A)', '1/P(A)', 'P(A) − 1'], 'A et Ā se partagent toute la probabilité.'],
      ["Sur un arbre, que vaut la somme des branches issues d'un même nœud ?", '1', ['0', 'la probabilité du nœud', '0,5'], 'Ces branches couvrent toutes les issues.'],
      ['Que vaut P(B) avec la formule des probabilités totales ?', 'P(A ∩ B) + P(Ā ∩ B)', ['P(A ∩ B) × P(Ā ∩ B)', 'P<sub>A</sub>(B) + P<sub>Ā</sub>(B)', 'P(A) + P(B)'], 'On additionne les chemins qui mènent à B.'],
      ["Comment calcule-t-on l'espérance E(X) ?", 'somme des xᵢ × pᵢ', ['somme des xᵢ divisée par n', 'somme des pᵢ', 'plus grande valeur × sa probabilité'], 'Moyenne des valeurs pondérée par les probabilités.'],
    ],
  };
  const cours = chap => () => {
    const [enonce, bonne, pieges, expl] = pick(COURS[chap]);
    return { enonce, bonne, pieges, correction: expl };
  };

  // ---------- dérivation ----------
  const DERIVATION = {
    1: [
      cours('derivation'),
      function valPoly() {
        const f = [nz(-2, 2), ri(-3, 3), ri(-5, 5), ri(-5, 5)], x0 = nz(-2, 2), df = deriv(f), v = ev(df, x0);
        return { enonce: `f(x) = ${poly(f)}. Calcule f′(${N(x0)}).`, bonne: N(v),
          pieges: pNum(v, [ev(f, x0), ev(f.slice(0, 3), x0), v + f[3]]),
          correction: `f′(x) = ${poly(df)}, donc f′(${N(x0)}) = ${N(v)}.`,
          verif: { f: x => ev(f, x), x0, v } };
      },
      function valRacine() {
        const a = nz(-6, 6), k = ri(1, 4), x0 = k * k, v = fr(a, 2 * k);
        const coef = a === 1 ? '' : a === -1 ? M : N(a);
        return { enonce: `f(x) = ${coef}√x. Calcule f′(${x0}).`, bonne: N(v),
          pieges: pNum(v, [fr(a, k), fr(a, 2 * x0), a * k, a * 2 * k]),
          correction: `(√x)′ = 1/(2√x), donc f′(${x0}) = ${N(a)}/(2 × ${k}) = ${N(v)}.`,
          verif: { f: x => a * Math.sqrt(x), x0, v: v.p / v.q } };
      },
      function valInverse() {
        const x0 = pick([-3, -2, -1, 1, 2, 3]), a = nz(-4, 4) * pick([1, x0 * x0]), v = fr(-a, x0 * x0);
        return { enonce: `f(x) = ${N(a)}/x. Calcule f′(${N(x0)}).`, bonne: N(v),
          pieges: pNum(v, [fr(a, x0 * x0), fr(-a, x0), fr(a, x0), fr(-a, 2 * x0)]),
          correction: `(1/x)′ = −1/x², donc f′(x) = ${N(-a)}/x² et f′(${N(x0)}) = ${N(v)}.`,
          verif: { f: x => a / x, x0, v: v.p / v.q } };
      },
      function valCarre() {
        let a, b, x0, u0;
        do { a = nz(-3, 3); b = nz(-4, 4); x0 = ri(-2, 2); u0 = a * x0 + b; } while (u0 === 0);
        const v = 2 * a * u0;
        return { enonce: `f(x) = (${poly([a, b])})². Calcule f′(${N(x0)}).`, bonne: N(v),
          pieges: pNum(v, [2 * u0, a * u0, u0 * u0]),
          correction: `(u²)′ = 2u′u : f′(${N(x0)}) = 2 × ${par(a)} × ${par(u0)} = ${N(v)}.`,
          verif: { f: x => (a * x + b) ** 2, x0, v } };
      },
      function exprInverse() {
        const a = nz(-5, 5), b = nz(-9, 9), A = poly([2 * a, 0]), B = Math.abs(b);
        const g = (s, d) => `f′(x) = ${A} ${s} ${B}/${d}`;
        const juste = b > 0 ? '−' : '+', faux = b > 0 ? '+' : '−';
        return { enonce: `f(x) = ${poly([a, 0, 0])} ${b > 0 ? '+' : M} ${B}/x. Donne f′(x).`, bonne: g(juste, 'x²'),
          pieges: melange([g(faux, 'x²'), g(juste, 'x'), `f′(x) = ${poly([a, 0])} ${juste} ${B}/x²`, g(faux, 'x')]),
          correction: `(x²)′ = 2x et (1/x)′ = −1/x², donc ${g(juste, 'x²')}.` };
      },
    ],
    2: [
      function tangente() {
        const f = [pick([1, 1, -1, 2]), ri(-4, 4), ri(-5, 5)], x0 = nz(-2, 2);
        const m = ev(deriv(f), x0), y0 = ev(f, x0), p = y0 - m * x0, eq = (a, b) => `y = ${poly([a, b])}`;
        return { enonce: `f(x) = ${poly(f)}. Équation de la tangente à la courbe de f en x = ${N(x0)} ?`, bonne: eq(m, p),
          pieges: [...melange([eq(m, y0), eq(y0, m), eq(m, y0 + m * x0), eq(-m, p)]), eq(m, p + 1), eq(m, -p), eq(m + 1, p), eq(m - 1, p), eq(m, p - 1)],
          correction: `f′(${N(x0)}) = ${N(m)} et f(${N(x0)}) = ${N(y0)} ; y = f′(a)(x − a) + f(a) donne ${eq(m, p)}.` };
      },
      function produit() {
        const a = nz(-2, 2), b = ri(-3, 3), c = nz(-3, 3), d = nz(-5, 5), x0 = nz(-2, 2);
        const u0 = a * x0 + b, v0 = c * x0 * x0 + d, du = a, dv = 2 * c * x0, v = du * v0 + u0 * dv;
        return { enonce: `f(x) = (${poly([a, b])})(${poly([c, 0, d])}). Calcule f′(${N(x0)}).`, bonne: N(v),
          pieges: pNum(v, [du * dv, du * v0 - u0 * dv, u0 * v0]),
          correction: `(uv)′ = u′v + uv′ : ${par(du)} × ${par(v0)} + ${par(u0)} × ${par(dv)} = ${N(v)}.`,
          verif: { f: x => (a * x + b) * (c * x * x + d), x0, v } };
      },
      function quotient() {
        let a, b, c, d, x0, t;
        do { a = nz(-3, 3); b = ri(-3, 3); c = pick([1, 2]); x0 = ri(-3, 3); t = pick([-2, -1, 1, 2]); d = t - c * x0; }
        while (a * d - b * c === 0 || d === 0);
        const det = a * d - b * c, v = fr(det, t * t);
        return { enonce: `f(x) = (${poly([a, b])})/(${poly([c, d])}). Calcule f′(${N(x0)}).`, bonne: N(v),
          pieges: pNum(v, [fr(-det, t * t), fr(det, t), fr(a, c), fr(a * d + b * c, t * t)]),
          correction: `(u/v)′ = (u′v − uv′)/v² = ${N(det)}/(${poly([c, d])})², donc f′(${N(x0)}) = ${N(v)}.`,
          verif: { f: x => (a * x + b) / (c * x + d), x0, v: v.p / v.q } };
      },
      function zerosDerivee() {
        const [r1, r2] = deux(-4, 4), f = [2, -3 * (r1 + r2), 6 * r1 * r2, ri(-9, 9)];
        return { enonce: `f(x) = ${poly(f)}. Résous f′(x) = 0.`, bonne: sol([r1, r2]),
          pieges: [...melange([sol([-r1, -r2]), sol([r1, -r2]), sol([-r1, r2])]), sol([r1 + 1, r2 + 1]), sol([r1 - 1, r2 - 1]), sol([r1, r2 + 2])],
          correction: `f′(x) = ${poly(deriv(f))} = 6${facteur(r1)}${facteur(r2)}, nulle en ${N(r1)} et ${N(r2)}.`,
          racines: { f: x => ev(deriv(f), x), r: [r1, r2] } };
      },
    ],
  };

  // ---------- second degré ----------
  const SECOND = {
    1: [
      cours('second-degre'),
      function delta() {
        const a = pick([1, 1, -1, 2]), b = ri(-5, 5), c = ri(-5, 5), d = b * b - 4 * a * c;
        return { enonce: `f(x) = ${poly([a, b, c])}. Calcule le discriminant Δ.`, bonne: N(d),
          pieges: pNum(d, [b * b + 4 * a * c, -b * b - 4 * a * c, b * b - a * c, b - 4 * a * c]),
          correction: `Δ = b² − 4ac = ${par(b)}² − 4 × ${par(a)} × ${par(c)} = ${N(d)}.` };
      },
      function nbSolutions() {
        const k = ri(0, 2), a = pick([1, 1, -1]); let c;
        if (k === 1) { const r = ri(-5, 5); c = developpe(a, r, r); }
        else if (k === 2) c = developpe(a, ...deux(-4, 4));
        else { const al = ri(-4, 4), be = ri(1, 9) * a; c = [a, -2 * a * al, a * al * al + be]; }
        const d = c[1] * c[1] - 4 * c[0] * c[2], mots = ['aucune', 'une seule', 'deux', 'une infinité'];
        return { enonce: `Combien de solutions réelles a l'équation ${poly(c)} = 0 ?`, bonne: mots[k],
          pieges: mots.filter((_, i) => i !== k), ordre: mots,
          correction: `Δ = ${N(d)} ${d < 0 ? '< 0' : d === 0 ? '= 0' : '> 0'}, donc ${mots[k]} solution${k === 2 ? 's' : ''}.` };
      },
      function sommet() {
        const a = pick([1, -1, 2, -2]), al = ri(-4, 4), be = ri(-6, 6), S = (x, y) => `S(${N(x)} ; ${N(y)})`;
        return { enonce: `f(x) = ${poly([a, -2 * a * al, a * al * al + be])}. Coordonnées du sommet S de la parabole ?`, bonne: S(al, be),
          pieges: [...melange([S(-al, be), S(al, -be), S(be, al)]), S(-al, -be), S(al, be + a), S(al + 1, be), S(al - 1, be), S(al, be - 1)],
          correction: `α = −b/(2a) = ${N(al)} et β = f(${N(al)}) = ${N(be)}.` };
      },
      function sommeProduit() {
        const [r1, r2] = deux(-5, 5), a = pick([1, 1, 2, -1]), S = r1 + r2, P = r1 * r2, t = (s, p) => `S = ${N(s)} et P = ${N(p)}`;
        const c = developpe(a, r1, r2);
        return { enonce: `${poly(c)} = 0 a deux solutions. Que valent leur somme S et leur produit P ?`, bonne: t(S, P),
          pieges: [...melange([t(-S, P), t(S, -P), t(P, S), t(-S, -P)]), t(S + 1, P), t(S, P + 1), t(S - 1, P)],
          correction: `S = −b/a = ${N(S)} et P = c/a = ${N(P)}.` };
      },
    ],
    2: [
      function racines() {
        const a = pick([1, 1, -1, 2]), [r1, r2] = deux(-4, 4), c = developpe(a, r1, r2), d = c[1] * c[1] - 4 * c[0] * c[2];
        return { enonce: `Résous ${poly(c)} = 0.`, bonne: sol([r1, r2]),
          pieges: [...melange([sol([-r1, -r2]), sol([r1, -r2]), sol([-r1, r2])]), sol([r1 + 1, r2 + 1]), sol([r1 - 1, r2 - 1]), sol([r1, r2 + 2])],
          correction: `Δ = ${N(d)}, √Δ = ${Math.sqrt(d)} : x = (−b ± √Δ)/(2a) donne ${N(r1)} et ${N(r2)}.`,
          racines: { f: x => ev(c, x), r: [r1, r2] } };
      },
      function factoriser() {
        const a = pick([1, 1, -1, 2, -2, 3]), [r1, r2] = deux(-4, 4), c = developpe(a, r1, r2), F = (...x) => `f(x) = ${factorisee(...x)}`;
        return { enonce: `f(x) = ${poly(c)}. Forme factorisée de f ?`, bonne: F(a, r1, r2),
          pieges: [...melange([F(a, -r1, -r2), F(a === 1 ? 2 : 1, r1, r2), F(-a, r1, r2), F(a, -r1, r2)]), F(a, r1, -r2), F(a, r1 + 1, r2), F(a, r1, r2 + 1)],
          correction: `Racines ${N(r1)} et ${N(r2)}, donc f(x) = a(x − x₁)(x − x₂) = ${factorisee(a, r1, r2)}.` };
      },
      function inequation() {
        const a = pick([1, 1, -1, 2]), [r1, r2] = deux(-4, 4), c = developpe(a, r1, r2), signe = pick(['<', '>']);
        const dedans = (s, t) => `]${N(s)} ; ${N(t)}[`, dehors = (s, t) => `]−∞ ; ${N(s)}[ ∪ ]${N(t)} ; +∞[`;
        const interieur = (signe === '<') === (a > 0), [m1, m2] = [-r2, -r1];
        const bonne = interieur ? dedans(r1, r2) : dehors(r1, r2);
        return { enonce: `Résous ${poly(c)} ${signe} 0.`, bonne,
          pieges: [...melange([interieur ? dehors(r1, r2) : dedans(r1, r2), interieur ? dedans(m1, m2) : dehors(m1, m2), interieur ? dehors(m1, m2) : dedans(m1, m2)]),
            `[${N(r1)} ; ${N(r2)}]`, `]−∞ ; ${N(r1)}] ∪ [${N(r2)} ; +∞[`, dedans(r1 - 1, r2 + 1)],
          correction: `Racines ${N(r1)} et ${N(r2)} ; le trinôme a le signe de a (${a > 0 ? '+' : M}) à l'extérieur des racines.` };
      },
      function autreRacine() {
        const a = pick([1, 1, 2, -1]), [x1, x2] = deux(-5, 5), [r1, r2] = R() < 0.5 ? [x1, x2] : [x2, x1], c = developpe(a, r1, r2);
        if (r1 === 0) return autreRacine();
        return { enonce: `${N(r1)} est solution de ${poly(c)} = 0. Quelle est l'autre solution ?`, bonne: N(r2),
          pieges: pNum(r2, [-r2, r1 * r2, r1 + r2, -r1]),
          correction: `Le produit des solutions vaut c/a = ${N(r1 * r2)}, donc l'autre vaut ${N(r1 * r2)} / ${par(r1)} = ${N(r2)}.` };
      },
    ],
  };

  // ---------- suites ----------
  const SUITES = {
    1: [
      cours('suites'),
      function termeArith() {
        const d = ri(0, 1), a = ri(-10, 10), r = nz(-5, 5), n = ri(6, 20), v = a + (n - d) * r;
        return { enonce: `(uₙ) est arithmétique, ${u(d)} = ${N(a)} et de raison ${N(r)}. Calcule ${u(n)}.`, bonne: N(v),
          pieges: pNum(v, [a + (n - d - 1) * r, a + (n - d + 1) * r, n * r, a - (n - d) * r]),
          correction: `${u(n)} = ${u(d)} + ${d ? `(${n} − 1)` : n} × ${par(r)} = ${N(v)}.` };
      },
      function termeGeo() {
        const a = pick([1, 2, 3, 5, -2]), q = pick([2, 3, -2]), n = ri(3, 6), v = a * q ** n;
        return { enonce: `(uₙ) est géométrique, u₀ = ${N(a)} et de raison ${N(q)}. Calcule ${u(n)}.`, bonne: N(v),
          pieges: pNum(v, [a * q ** (n - 1), a * q ** (n + 1), a + n * q, a * q * n]),
          correction: `${u(n)} = u₀ × q${sup(n)} = ${N(a)} × ${par(q)}${sup(n)} = ${N(v)}.` };
      },
      function raison() {
        const p = ri(0, 3), e = ri(2, 5), k = p + e, r = nz(-6, 6), A = ri(-10, 10), B = A + e * r;
        return { enonce: `(uₙ) est arithmétique, ${u(p)} = ${N(A)} et ${u(k)} = ${N(B)}. Quelle est sa raison ?`, bonne: N(r),
          pieges: pNum(r, [B - A, fr(B - A, k), fr(A - B, e), fr(B - A, e + 1)]),
          correction: `De ${u(p)} à ${u(k)} on ajoute ${e} fois r : r = (${N(B)} − ${par(A)}) / ${e} = ${N(r)}.` };
      },
      function recurrence() {
        const u0 = ri(-3, 5), a = pick([2, 3, -1, 2]), b = nz(-4, 4), u1 = a * u0 + b, u2 = a * u1 + b;
        return { enonce: `u₀ = ${N(u0)} et uₙ₊₁ = ${poly([a, b], 'uₙ')}. Calcule u₂.`, bonne: N(u2),
          pieges: pNum(u2, [u1, a * u2 + b, a * a * u0 + b, a * u0 + 2 * b]),
          correction: `u₁ = ${N(a)} × ${par(u0)} ${b > 0 ? '+' : M} ${Math.abs(b)} = ${N(u1)}, puis u₂ = ${N(a)} × ${par(u1)} ${b > 0 ? '+' : M} ${Math.abs(b)} = ${N(u2)}.` };
      },
      function variation() {
        const mots = ['croissante', 'décroissante', 'constante', 'ni croissante ni décroissante'];
        if (R() < 0.35) {
          const r = nz(-5, 5), a = ri(-9, 9), k = r > 0 ? 0 : 1;
          return { enonce: `uₙ = ${poly([r, a], 'n')}. Quel est le sens de variation de (uₙ) ?`, bonne: mots[k], pieges: mots.filter(m => m !== mots[k]), ordre: mots,
            correction: `Suite arithmétique de raison ${N(r)} ${r > 0 ? '> 0' : '< 0'} : elle est ${mots[k]}.` };
        }
        const a = pick([2, 3, 5, -1, -4]), q = pick([fr(2), fr(3), fr(1, 2), fr(1, 3), fr(-2)]);
        const k = q.p < 0 ? 3 : (q.p > q.q) === (a > 0) ? 0 : 1;
        return { enonce: `(uₙ) est géométrique, u₀ = ${N(a)}, raison ${N(q)}. Quel est son sens de variation ?`, bonne: mots[k], pieges: mots.filter(m => m !== mots[k]), ordre: mots,
          correction: q.p < 0 ? 'Raison négative : les termes changent de signe à chaque fois.' : `uₙ₊₁ − uₙ = uₙ(q − 1) : ${a > 0 ? 'u₀ > 0' : 'u₀ < 0'} et q ${q.p > q.q ? '> 1' : '< 1'}, donc ${mots[k]}.` };
      },
    ],
    2: [
      function sommeEntiers() {
        const n = ri(10, 60), v = n * (n + 1) / 2;
        return { enonce: `Calcule 1 + 2 + 3 + … + ${n}.`, bonne: N(v),
          pieges: pNum(v, [n * (n - 1) / 2, n * n, n * (n + 1), (n + 1) * (n + 2) / 2]),
          correction: `1 + 2 + … + n = n(n + 1)/2 = ${n} × ${n + 1} / 2 = ${N(v)}.` };
      },
      function sommeGeo() {
        const q = pick([2, 3]), n = ri(3, 7), v = (q ** (n + 1) - 1) / (q - 1);
        return { enonce: `Calcule 1 + ${q} + ${q}² + … + ${q}${sup(n)}.`, bonne: N(v),
          pieges: pNum(v, [(q ** n - 1) / (q - 1), q ** (n + 1), (q ** (n + 1) - 1) / q, q ** n]),
          correction: `1 + q + … + qⁿ = (q${sup(n + 1)} − 1)/(q − 1) = (${q ** (n + 1)} − 1)/${q - 1} = ${N(v)}.` };
      },
      function explicite() {
        if (R() < 0.5) {
          const a = nz(-9, 9), r = nz(-5, 5), e = (x, y) => `uₙ = ${poly([x, y], 'n')}`;
          return { enonce: `(uₙ) est arithmétique, u₀ = ${N(a)}, raison ${N(r)}. Expression de uₙ ?`, bonne: e(r, a),
            pieges: [...melange([e(a, r), `uₙ = ${N(a)} × ${par(r)}ⁿ`, e(r, a - r)]), e(r, -a), e(-r, a)],
            correction: `uₙ = u₀ + nr = ${poly([r, a], 'n')}.` };
        }
        const a = pick([2, 3, 5, -1, -3]), q = pick([2, 3, 4, -2]), g = (x, y, e) => `uₙ = ${N(x)} × ${par(y)}${e}`;
        return { enonce: `(uₙ) est géométrique, u₀ = ${N(a)}, raison ${N(q)}. Expression de uₙ ?`, bonne: g(a, q, 'ⁿ'),
          pieges: [...melange([g(q, a, 'ⁿ'), g(a, q, 'ⁿ⁻¹'), `uₙ = ${poly([q, a], 'n')}`]), g(a, q, 'ⁿ⁺¹')],
          correction: `uₙ = u₀ × qⁿ = ${g(a, q, 'ⁿ').slice(5)}.` };
      },
      function sommeArith() {
        let a, r, n; do { a = ri(-5, 10); r = nz(-3, 4); n = ri(5, 15); } while ((n * r) % 2);
        const un = a + n * r, v = (n + 1) * (a + un) / 2;
        return { enonce: `(uₙ) est arithmétique, u₀ = ${N(a)}, raison ${N(r)}. Calcule u₀ + u₁ + … + ${u(n)}.`, bonne: N(v),
          pieges: pNum(v, [fr(n * (a + un), 2), (n + 1) * (a + un), (n + 1) * un, (n + 1) * a + r]),
          correction: `${u(n)} = ${N(un)} ; somme = nb de termes × (1er + dernier)/2 = ${n + 1} × (${N(a)} + ${par(un)})/2 = ${N(v)}.` };
      },
    ],
  };

  // ---------- probabilités (calcul en entiers : dixièmes, centièmes) ----------
  const P = (s, ev) => `P${s ? `<sub>${s}</sub>` : ''}(${ev})`;
  const PROBAS = {
    1: [
      cours('probabilites'),
      function intersection() {
        const a = ri(1, 9), b = ri(1, 9), v = a * b;
        return { enonce: `Arbre : ${P('', 'A')} = ${D(a, 10)} et ${P('A', 'B')} = ${D(b, 10)}. Calcule ${P('', 'A ∩ B')}.`, bonne: D(v, 100),
          pieges: pDec(v, 100, [10 * (a + b), 100 - v, 10 * b, a * (10 - b)], { max: 100 }),
          correction: `On multiplie le long du chemin : ${D(a, 10)} × ${D(b, 10)} = ${D(v, 100)}.` };
      },
      function intersectionBarre() {
        const a = ri(1, 9), b = ri(1, 9), v = (10 - a) * b;
        return { enonce: `Arbre : ${P('', 'A')} = ${D(a, 10)} et ${P('Ā', 'B')} = ${D(b, 10)}. Calcule ${P('', 'Ā ∩ B')}.`, bonne: D(v, 100),
          pieges: pDec(v, 100, [a * b, 100 - v, 10 * b, (10 - a) * (10 - b)], { max: 100 }),
          correction: `${P('', 'Ā')} = 1 − ${D(a, 10)} = ${D(10 - a, 10)}, puis ${D(10 - a, 10)} × ${D(b, 10)} = ${D(v, 100)}.` };
      },
      function conditionnelle() {
        const a = pick([2, 4, 5, 8]), b = ri(1, 9), inter = a * b; // P(A) en dixièmes, P(A∩B) en centièmes
        return { enonce: `${P('', 'A')} = ${D(a, 10)} et ${P('', 'A ∩ B')} = ${D(inter, 100)}. Calcule ${P('A', 'B')}.`, bonne: D(b, 10),
          pieges: pDec(b * 1000, 10000, [inter * a * 10, (10 * a - inter) * 100, (10 - b) * 1000, inter * 100 + a * 1000], { max: 10000, pas: 1000 }),
          correction: `${P('A', 'B')} = ${P('', 'A ∩ B')} / ${P('', 'A')} = ${D(inter, 100)} / ${D(a, 10)} = ${D(b, 10)}.` };
      },
      function esperance() {
        let x; do x = [ri(-5, 2), ri(0, 6), ri(4, 12)]; while (new Set(x).size < 3);
        x.sort((s, t) => s - t);
        const p1 = ri(1, 6), p2 = ri(1, 8 - p1), p = [p1, p2, 10 - p1 - p2], v = x.reduce((s, xi, i) => s + xi * p[i], 0); // dixièmes
        const tab = `<table class="loi"><tr><th>x</th>${x.map(t => `<td>${N(t)}</td>`).join('')}</tr><tr><th>P</th>${p.map(t => `<td>${D(t, 10)}</td>`).join('')}</tr></table>`;
        const moy = (x[0] + x[1] + x[2]) * 10 / 3;
        return { enonce: `Calcule l'espérance de X.${tab}`, bonne: D(v, 10),
          pieges: pDec(v, 10, [moy, x.reduce((s, xi, i) => s + Math.abs(xi) * p[i], 0), x[2] * p[2], -v], { min: -1e9, pas: 5 }),
          correction: `E(X) = ${x.map((t, i) => `${par(t)} × ${D(p[i], 10)}`).join(' + ')} = ${D(v, 10)}.` };
      },
    ],
    2: [
      function totales() {
        const a = ri(1, 9), b = ri(1, 9), c = ri(1, 9), v = a * b + (10 - a) * c;
        return { enonce: `${P('', 'A')} = ${D(a, 10)}, ${P('A', 'B')} = ${D(b, 10)} et ${P('Ā', 'B')} = ${D(c, 10)}. Calcule ${P('', 'B')}.`, bonne: D(v, 100),
          pieges: pDec(v, 100, [a * b, a * b + a * c, 10 * (b + c), (10 - a) * c, 100 - v], { max: 100 }),
          correction: `${P('', 'B')} = ${D(a, 10)} × ${D(b, 10)} + ${D(10 - a, 10)} × ${D(c, 10)} = ${D(v, 100)}.` };
      },
      function union() {
        const a = ri(1, 8), b = ri(1, 8), v = 10 * (a + b) - a * b;
        return { enonce: `A et B sont indépendants, ${P('', 'A')} = ${D(a, 10)} et ${P('', 'B')} = ${D(b, 10)}. Calcule ${P('', 'A ∪ B')}.`, bonne: D(v, 100),
          pieges: pDec(v, 100, [10 * (a + b), a * b, 10 * (a + b) - 2 * a * b, 100 - a * b], { max: 100 }),
          correction: `${P('', 'A ∪ B')} = ${P('', 'A')} + ${P('', 'B')} − ${P('', 'A')} × ${P('', 'B')} = ${D(v, 100)}.` };
      },
      function independance() {
        const a = ri(1, 9), b = ri(1, 9), oui = R() < 0.5;
        let i = a * b; if (!oui) i += pick([-1, 1]) * ri(1, Math.min(5, a * b - 1, 100 - a * b) || 1);
        const vrai = i === a * b, mots = ['oui', 'non', 'seulement si P(A) = P(B)', 'on ne peut pas savoir'];
        return { enonce: `${P('', 'A')} = ${D(a, 10)}, ${P('', 'B')} = ${D(b, 10)} et ${P('', 'A ∩ B')} = ${D(i, 100)}. A et B sont-ils indépendants ?`,
          bonne: mots[vrai ? 0 : 1], pieges: mots.filter(m => m !== mots[vrai ? 0 : 1]), ordre: mots,
          correction: `${P('', 'A')} × ${P('', 'B')} = ${D(a * b, 100)} ${vrai ? '=' : '≠'} ${D(i, 100)}, donc ${vrai ? 'oui' : 'non'}.` };
      },
    ],
  };

  const BANQUE = { derivation: DERIVATION, 'second-degre': SECOND, suites: SUITES, probabilites: PROBAS };
  const NOMS = { derivation: 'Dérivation', 'second-degre': 'Second degré', suites: 'Suites', probabilites: 'Probabilités' };

  function tirer(chap, niveau, rng = Math.random) {
    R = rng;
    if (!BANQUE[chap]) chap = pick(Object.keys(BANQUE));
    const liste = BANQUE[chap][niveau] || BANQUE[chap][1];
    const modele = pick(liste);
    const q = modele();
    const choix = [q.bonne];
    for (const p of q.pieges) { if (choix.length === 4) break; if (p && !choix.includes(p)) choix.push(p); }
    if (choix.length < 4) throw new Error(`Pas assez de pièges : ${modele.name || 'cours'}`);
    const rangees = q.ordre ? q.ordre.filter(c => choix.includes(c)) : melange(choix);
    return { chap, nom: NOMS[chap], modele: modele.name || 'cours', enonce: q.enonce, choix: rangees, bonne: rangees.indexOf(q.bonne),
      correction: q.correction, verif: q.verif, racines: q.racines };
  }

  const api = { tirer, NOMS, BANQUE };
  if (typeof module !== 'undefined') module.exports = api; else window.Questions = api;
})();
