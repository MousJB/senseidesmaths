/* Dojo des Sceaux — RPG d'arène anime cel-shaded (Mix Ninsū : Intention, Aide cours, 50/50, Éveil, Dernier souffle + Entraînement du cours + Salle du Temps) */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const cv = $('cv'), cx = cv.getContext('2d');
const CALME = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Son synthétique propre ----------
let audio = null, sonOn = true;
try { sonOn = JSON.parse(localStorage.getItem('sdm-dojo-son') ?? 'true'); } catch {}
function bip(f, dur, type = 'triangle', glisse = 0, vol = 0.07) {
  if (!sonOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (glisse) o.frequency.exponentialRampToValueAtTime(glisse, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const SFX = {
  alerte: () => { bip(980, .09, 'square', 1320, .07); setTimeout(() => bip(1480, .14, 'square', 0, .07), 85); },
  clic: () => bip(620, .04, 'triangle', 740, .04),
  slash1: () => bip(540, .11, 'sawtooth', 180, .07),
  slash2: () => { bip(440, .14, 'sawtooth', 140, .08); setTimeout(() => bip(720, .12, 'square', 280, .06), 60); },
  ultime: () => { bip(220, .28, 'sawtooth', 75, .11); setTimeout(() => bip(880, .22, 'square', 320, .08), 80); },
  soin: () => [523, 659, 784].forEach((f, i) => setTimeout(() => bip(f, .12, 'sine', 0, .07), i * 65)),
  eveil: () => [440, 554, 659, 880].forEach((f, i) => setTimeout(() => bip(f, .14, 'triangle', 0, .08), i * 60)),
  hit: () => bip(170, .18, 'sawtooth', 65, .1),
  ko: () => { bip(340, .26, 'sawtooth', 70, .1); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bip(f, .18, 'triangle', 0, .08), i * 100)),
  loot: () => [587, 740, 880, 1175].forEach((f, i) => setTimeout(() => bip(f, .16, 'sine', 0, .08), i * 80)),
};

// ---------- Fiches de cours express (Entraînement du cours + Aide en duel façon Ninsū) ----------
const COURS = {
  auto: {
    nom: 'Automatismes',
    aide: 'Rappels : (−a)² = +a² · +p % → ×(1 + p/100) · 2ᵃ × 2ᵇ = 2ᵃ⁺ᵇ · (a + b)² = a² + 2ab + b².',
    points: [
      ['Carrés & signes', 'Un carré est toujours positif : (−5)² = (−5)×(−5) = 25 (attention : −5² = −25).'],
      ['Pourcentages & évolutions', 'Augmenter de p %, c’est multiplier par (1 + p/100). Baisser de p %, c’est multiplier par (1 − p/100).'],
      ['Puissances', 'Même base : aᵐ × aⁿ = aᵐ⁺ⁿ et (aᵐ)ⁿ = aᵐˣⁿ.'],
      ['Identités remarquables', '(a + b)² = a² + 2ab + b² · (a − b)² = a² − 2ab + b² · (a − b)(a + b) = a² − b².'],
    ],
  },
  second: {
    nom: 'Second degré',
    aide: 'Rappels : Δ = b² − 4ac · Δ > 0 (2 racines), Δ = 0 (1 racine), Δ < 0 (0) · Sommet α = −b/(2a).',
    points: [
      ['Discriminant Δ', 'Pour ax² + bx + c : Δ = b² − 4ac. Si Δ > 0 : 2 solutions ; Δ = 0 : 1 solution ; Δ < 0 : aucune solution réelle.'],
      ['Forme canonique', 'a(x − α)² + β donne directement le sommet S(α ; β), avec α = −b/(2a).'],
      ['Produit nul & somme/produit', '(x − r₁)(x − r₂) = 0 a pour solutions r₁ et r₂. Pour x² − Sx + P = 0 : somme = S, produit = P.'],
    ],
  },
  deriv: {
    nom: 'Dérivation',
    aide: 'Rappels : (xⁿ)′ = n·xⁿ⁻¹ · (constante)′ = 0 · f′ > 0 ⇒ f croissante · Tangente : y = f′(a)(x − a) + f(a).',
    points: [
      ['Dérivées usuelles', '(xⁿ)′ = n·xⁿ⁻¹ · (ax + b)′ = a · (constante)′ = 0. On dérive un polynôme terme à terme.'],
      ['Sens de variation', 'Si f′(x) > 0 sur I alors f est croissante sur I ; si f′(x) < 0 alors f est décroissante.'],
      ['Équation de la tangente', 'Au point d’abscisse a : y = f′(a)(x − a) + f(a). Le nombre dérivé f′(a) est la pente de la tangente.'],
    ],
  },
  suites: {
    nom: 'Suites',
    aide: 'Rappels : Arithmétique uₙ = u₀ + n·r · Géométrique uₙ = u₀ × qⁿ · 1 + 2 + … + n = n(n + 1)/2.',
    points: [
      ['Suite arithmétique', 'On ajoute la raison r à chaque pas : uₙ₊₁ = uₙ + r et uₙ = u₀ + n·r.'],
      ['Suite géométrique', 'On multiplie par la raison q à chaque pas : uₙ₊₁ = q·uₙ et uₙ = u₀ × qⁿ.'],
      ['Somme des premiers entiers', '1 + 2 + 3 + … + n = n(n + 1) / 2.'],
    ],
  },
};

// ---------- Banque de questions Première Spé (niveaux 1, 2, 3) ----------
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const nz = (a, b) => { let n; do n = ri(a, b); while (!n); return n; };
const nb = n => String(Math.round(n * 1000) / 1000).replace('-', '−').replace('.', ',');
const par = n => n < 0 ? `(${nb(n)})` : nb(n);
const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? c).join('');
const sub = n => String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[c] ?? c).join('');
const lin = r => r > 0 ? `x − ${r}` : `x + ${-r}`;
function poly(...cs) {
  let out = ''; const deg = cs.length - 1;
  cs.forEach((c, i) => {
    if (!c) return;
    const pu = deg - i, a = Math.abs(c), corps = pu === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + (pu > 1 ? sup(pu) : '');
    out += out === '' ? (c < 0 ? '−' : '') + corps : (c < 0 ? ' − ' : ' + ') + corps;
  });
  return out || '0';
}

const BANQUE = {
  auto: {
    nom: 'Automatismes',
    1: [
      () => { const a = ri(4, 9), b = ri(4, 9); return { q: `${a} × ${b} = ?`, bonne: nb(a * b), pieges: [nb(a * (b + 1)), nb(a * b - 2), nb((a - 1) * b)], expl: `${a} × ${b} = ${a * b}.`, aide: 'Décompose le produit : par exemple 8 × 7 = 8 × 5 + 8 × 2.' }; },
      () => { const a = ri(3, 9); return { q: `(−${a})² = ?`, bonne: nb(a * a), pieges: [nb(-a * a), nb(2 * a), nb(-2 * a)], expl: `Un carré est toujours positif : (−${a}) × (−${a}) = ${a * a}.`, aide: 'Avec des parenthèses, (−a)² = (−a) × (−a) > 0.' }; },
      () => { const p = pick([10, 20, 25, 50]), N = pick([40, 60, 80, 120, 200]); return { q: `${p} % de ${N} = ?`, bonne: nb(p * N / 100), pieges: [nb(p * N / 10), nb(N - p * N / 100), nb(N / p)], expl: `${nb(p / 100)} × ${N} = ${nb(p * N / 100)}.`, aide: 'p % de N = (p / 100) × N. Ex. : 25 % = un quart, 50 % = la moitié.' }; },
    ],
    2: [
      () => { const p = pick([5, 10, 15, 20, 30, 40]); return { q: `Augmenter de ${p} % revient à multiplier par…`, bonne: nb(1 + p / 100), pieges: [nb(p / 100), nb(1 - p / 100), nb(1 + p / 10)], expl: `1 + ${p}/100 = ${nb(1 + p / 100)}.`, aide: 'Coefficient multiplicateur d’une hausse de p % : 1 + p/100.' }; },
      () => { const a = ri(2, 5), b = ri(2, 5); return { q: `2${sup(a)} × 2${sup(b)} = ?`, bonne: '2' + sup(a + b), pieges: ['2' + sup(a * b), '4' + sup(a + b), '4' + sup(a * b)], expl: `Même base : on additionne les exposants (${a} + ${b} = ${a + b}).`, aide: 'Même base : aᵐ × aⁿ = aᵐ⁺ⁿ (la base ne change pas).' }; },
      () => { const a = ri(2, 6), x = nz(-6, 6), b = nz(-9, 9); return { q: `${poly(a, b)} = ${nb(a * x + b)}. Valeur de x ?`, bonne: nb(x), pieges: [nb(-x), nb(x + 1), nb(a * x)], expl: `${a}x = ${nb(a * x)}, donc x = ${nb(x)}.`, aide: 'Isole ax d’un côté, puis divise par a.' }; },
    ],
    3: [
      () => { const p = pick([10, 20, 30, 50]), t = p * p / 100; return { q: `−${p} %, puis +${p} % : évolution globale ?`, bonne: `−${nb(t)} %`, pieges: ['0 %', `+${nb(t)} %`, `−${2 * p} %`], expl: `${nb(1 - p / 100)} × ${nb(1 + p / 100)} = ${nb(1 - t / 100)}, soit −${nb(t)} %.`, aide: 'On multiplie les coefficients : (1 − t)(1 + t) = 1 − t².' }; },
      () => { const k = nz(-8, 8); return { q: `Développer (${lin(-k)})²`, bonne: poly(1, 2 * k, k * k), pieges: [poly(1, 0, k * k), poly(1, k, k * k), poly(1, -2 * k, k * k)], expl: `(a + b)² = a² + 2ab + b², ici 2 × ${par(k)} = ${nb(2 * k)}.`, aide: 'Utilise (x + k)² = x² + 2kx + k² (n’oublie pas le double produit !).' }; },
      () => { const [p, r, f1, f2] = pick([[20, 25, 80, 20], [50, 100, 50, 150], [60, 150, 60, 40]]); return { q: `Un prix baisse de ${p} %. Quelle hausse le ramène au départ ?`, bonne: `+${r} %`, pieges: [`+${f1} %`, `+${f2} %`, `+${r + 20} %`], expl: `1 ÷ ${nb(1 - p / 100)} = ${nb(1 / (1 - p / 100))}, soit +${r} %.`, aide: 'Le coefficient réciproque est 1 / (1 − p/100).' }; },
    ],
  },
  second: {
    nom: 'Second degré',
    1: [
      () => { const D = pick([-5, 0, 9, 16]), n = D < 0 ? 0 : D === 0 ? 1 : 2, L = ['Aucune', 'Une seule', 'Deux', 'Trois']; return { q: `Δ = ${nb(D)}. Combien de racines réelles ?`, bonne: L[n], pieges: L.filter((_, i) => i !== n), expl: D < 0 ? 'Δ < 0 : aucune racine réelle.' : D === 0 ? 'Δ = 0 : une racine double.' : 'Δ > 0 : deux racines distinctes.', aide: 'Signe de Δ : < 0 (aucune), = 0 (une seule), > 0 (deux).' }; },
      () => { const r = ri(1, 6); let t; do t = ri(1, 6); while (t === r); return { q: `(x − ${r})(x + ${t}) = 0. Solutions ?`, bonne: `${r} et −${t}`, pieges: [`−${r} et ${t}`, `${r} et ${t}`, `−${r} et −${t}`], expl: `x − ${r} = 0 donne ${r}, et x + ${t} = 0 donne −${t}.`, aide: 'Un produit est nul si l’un des facteurs vaut 0.' }; },
    ],
    2: [
      () => { const a = pick([1, 2, -1]), b = nz(-6, 6), c = nz(-5, 5), D = b * b - 4 * a * c; return { q: `Discriminant Δ de ${poly(a, b, c)} ?`, bonne: nb(D), pieges: [nb(b * b + 4 * a * c), nb(-b * b - 4 * a * c), nb(b - 4 * a * c)], expl: `Δ = b² − 4ac = ${nb(b * b)} − ${par(4 * a * c)} = ${nb(D)}.`, aide: 'Δ = b² − 4ac (attention aux signes de a et c !).' }; },
      () => { const h = nz(-5, 5), k = nz(-5, 5), P = (x, y) => `(${nb(x)} ; ${nb(y)})`; return { q: `y = (${lin(h)})² ${k < 0 ? '−' : '+'} ${Math.abs(k)}. Sommet ?`, bonne: P(h, k), pieges: [P(-h, k), P(h, -k), P(k, h)], expl: `Forme canonique (x − α)² + β → sommet (${nb(h)} ; ${nb(k)}).`, aide: 'Dans a(x − α)² + β, le signe devant α est inversé !' }; },
    ],
    3: [
      () => { let p = nz(-5, 5), q; do q = nz(-5, 5); while (q === p || q === -p); const s = (u, v) => `${nb(Math.min(u, v))} et ${nb(Math.max(u, v))}`; return { q: `${poly(1, -(p + q), p * q)} = 0. Racines ?`, bonne: s(p, q), pieges: [s(-p, -q), s(p, -q), s(-p, q)], expl: `Somme = ${nb(p + q)} et produit = ${nb(p * q)}.`, aide: 'Pour x² + bx + c = 0 : somme des racines = −b, produit = c.' }; },
      () => { const a = pick([1, 2, -1]), h = nz(-4, 4), b = -2 * a * h, c = ri(-5, 5); return { q: `y = ${poly(a, b, c)}. Abscisse du sommet ?`, bonne: nb(h), pieges: [nb(-h), nb(2 * h), nb(-2 * h)], expl: `α = −b/(2a) = ${nb(-b)} / ${par(2 * a)} = ${nb(h)}.`, aide: 'L’abscisse du sommet vaut toujours α = −b / (2a).' }; },
    ],
  },
  deriv: {
    nom: 'Dérivation',
    1: [
      () => { const n = ri(3, 7); return { q: `f(x) = x${sup(n)}. Quelle est f′(x) ?`, bonne: `${n}x${sup(n - 1)}`, pieges: [`${n}x${sup(n)}`, `x${sup(n - 1)}`, `${n - 1}x${sup(n)}`], expl: `(xⁿ)′ = n·xⁿ⁻¹.`, aide: 'L’exposant descend devant et diminue de 1 : (xⁿ)′ = n·xⁿ⁻¹.' }; },
      () => { const p = Math.random() < .5; return { q: `Si f′(x) ${p ? '>' : '<'} 0 sur I, alors f est…`, bonne: p ? 'croissante' : 'décroissante', pieges: [p ? 'décroissante' : 'croissante', p ? 'positive' : 'négative', 'constante'], expl: `Le signe de f′ donne le sens de variation de f.`, aide: 'f′ > 0 ⇒ f croissante ; f′ < 0 ⇒ f décroissante.' }; },
    ],
    2: [
      () => { const a = ri(2, 5) * pick([1, -1]), b = nz(-7, 7), c = ri(1, 9); return { q: `f(x) = ${poly(a, b, c)}. f′(x) = ?`, bonne: poly(2 * a, b), pieges: [poly(a, b), poly(2 * a, b + c), poly(2 * a, 0)], expl: `On dérive terme à terme : la constante ${c} donne 0.`, aide: '(ax² + bx + c)′ = 2ax + b.' }; },
      () => { const a = ri(1, 4), b = nz(-5, 5), x0 = nz(-3, 3); return { q: `f(x) = ${poly(a, b, 2)}. Que vaut f′(${nb(x0)}) ?`, bonne: nb(2 * a * x0 + b), pieges: [nb(a * x0 * x0 + b * x0 + 2), nb(a * x0 + b), nb(2 * a * x0)], expl: `f′(x) = ${poly(2 * a, b)}, donc f′(${nb(x0)}) = ${nb(2 * a * x0 + b)}.`, aide: 'Calcule d’abord f′(x), puis remplace x par la valeur demandée.' }; },
    ],
    3: [
      () => { const a = nz(-4, 4); return { q: `f(x) = x². Tangente en x = ${nb(a)} ?`, bonne: `y = ${poly(2 * a, -a * a)}`, pieges: [`y = ${poly(2 * a, a * a)}`, `y = ${poly(2 * a, 0)}`, `y = ${poly(a, -a * a)}`], expl: `y = f′(a)(x − a) + f(a) avec f′(${nb(a)}) = ${nb(2 * a)}.`, aide: 'Formule de la tangente : y = f′(a)(x − a) + f(a).' }; },
      () => { const k = ri(1, 4); return { q: `f(x) = x³ − ${3 * k * k}x est décroissante sur…`, bonne: `[−${k} ; ${k}]`, pieges: [`]−∞ ; −${k}]`, `[${k} ; +∞[`, `[0 ; ${3 * k * k}]`], expl: `f′(x) = 3(x − ${k})(x + ${k}), négative entre −${k} et ${k}.`, aide: 'Calcule f′(x) = 3x² − 3k² et cherche où f′(x) ≤ 0.' }; },
    ],
  },
  suites: {
    nom: 'Suites',
    1: [
      () => { const u = ri(1, 9), r = ri(2, 6); return { q: `Suite arithmétique : u₀ = ${u}, r = ${r}. u₂ = ?`, bonne: nb(u + 2 * r), pieges: [nb(u + r), nb(u + 3 * r), nb(u * r)], expl: `u₂ = ${u} + 2 × ${r} = ${u + 2 * r}.`, aide: 'Arithmétique : on ajoute la raison 2 fois (u₀ + 2r).' }; },
      () => { const u = ri(2, 5), q = pick([2, 3]); return { q: `Suite géométrique : u₀ = ${u}, q = ${q}. u₂ = ?`, bonne: nb(u * q * q), pieges: [nb(u * q), nb(u + 2 * q), nb(u * q ** 3)], expl: `u₂ = ${u} × ${q}² = ${u * q * q}.`, aide: 'Géométrique : on multiplie par q deux fois (u₀ × q²).' }; },
    ],
    2: [
      () => { const u = ri(1, 9), r = ri(2, 6), n = ri(5, 11); return { q: `Arithmétique : u₀ = ${u}, r = ${r}. u${sub(n)} = ?`, bonne: nb(u + n * r), pieges: [nb(u + (n - 1) * r), nb(n * r), nb(u + (n + 1) * r)], expl: `uₙ = u₀ + n·r = ${u} + ${n} × ${r} = ${u + n * r}.`, aide: 'Terme général arithmétique : uₙ = u₀ + n × r.' }; },
      () => { const u = ri(1, 5), q = pick([2, 3]), n = ri(3, 4); return { q: `Géométrique : u₀ = ${u}, q = ${q}. u${sub(n)} = ?`, bonne: nb(u * q ** n), pieges: [nb(u * q ** (n - 1)), nb(u + n * q), nb(u * q * n)], expl: `uₙ = u₀ × qⁿ = ${u} × ${q}${sup(n)} = ${u * q ** n}.`, aide: 'Terme général géométrique : uₙ = u₀ × qⁿ.' }; },
    ],
    3: [
      () => { const n = pick([10, 20, 30, 50]); return { q: `1 + 2 + 3 + … + ${n} = ?`, bonne: nb(n * (n + 1) / 2), pieges: [nb(n * n / 2), nb(n * (n - 1) / 2), nb(n * (n + 1))], expl: `Formule de Gauss : n(n + 1)/2 = ${n * (n + 1) / 2}.`, aide: 'Somme de 1 à n : n(n + 1) / 2.' }; },
      () => { const u = ri(1, 4), a = pick([2, 3, -2]), b = nz(-4, 4), v = a * u + b, w = a * v + b; return { q: `u₀ = ${u} et uₙ₊₁ = ${nb(a)}uₙ ${b < 0 ? '−' : '+'} ${Math.abs(b)}. u₂ = ?`, bonne: nb(w), pieges: [nb(v), nb(a * w + b), nb(2 * a * u + b)], expl: `u₁ = ${nb(v)}, puis u₂ = ${nb(w)}.`, aide: 'Calcule d’abord u₁ à partir de u₀, puis u₂ à partir de u₁.' }; },
    ],
  }
};

// Notion de chaque modèle (familles des Séries flash, dans l'ordre de BANQUE) : bilan commun « sdm-bilan » et écran de fin
const FAMILLES = {
  auto: { 1: ['', 'auto-puissances', 'auto-pourcentage'], 2: ['auto-pourcentage', 'auto-puissances', 'auto-equation'], 3: ['auto-successives', 'auto-identites', 'auto-successives'] },
  second: { 1: ['sd-nombre', 'sd-racines'], 2: ['sd-discriminant', 'sd-sommet'], 3: ['sd-racines', 'sd-sommet'] },
  deriv: { 1: ['der-usuelles', 'der-variations'], 2: ['der-polynome', 'der-nombre'], 3: ['der-tangente', 'der-variations'] },
  suites: { 1: ['sui-arith', 'sui-geom'], 2: ['sui-arith', 'sui-geom'], 3: ['sui-somme', 'sui-recurrence'] },
};
const CHAPITRE = { auto: 'automatismes', second: 'second-degre', deriv: 'derivation', suites: 'suites' };
let rates = {}; // chapitres ratés depuis le dernier bilan
function noter(q, juste) {
  if (!juste) { const c = CHAPITRE[q.theme]; if (c) rates[c] = (rates[c] || 0) + 1; }
  if (!q.fam) return;
  try {
    let b = JSON.parse(localStorage.getItem('sdm-bilan')); if (!b || !b.f) b = { f: {}, series: [] };
    const s = b.f[q.fam] || (b.f[q.fam] = { ok: 0, ko: 0, revoir: false, suite: 0 });
    if (juste) { s.ok++; s.suite++; if (s.suite >= 2) s.revoir = false; } else { s.ko++; s.suite = 0; s.revoir = true; }
    localStorage.setItem('sdm-bilan', JSON.stringify(b));
  } catch {}
}

function tirerQuestion(theme, niv) {
  const cle = theme === 'mix' ? pick(['auto', 'second', 'deriv', 'suites']) : theme;
  const T = BANQUE[cle] || BANQUE.auto;
  const rang = T[clamp(niv, 1, 3)] ? clamp(niv, 1, 3) : 1, liste = T[rang];
  const fams = (FAMILLES[cle] || FAMILLES.auto)[rang];
  for (let essai = 0; essai < 15; essai++) {
    const k = ri(0, liste.length - 1), o = liste[k]();
    const all = [o.bonne, ...o.pieges];
    if (new Set(all).size < 4) continue;
    const opts = [...all].sort(() => Math.random() - 0.5);
    return { ...o, opts, theme: cle, niv, fam: fams[k] };
  }
  const o = liste[0]();
  return { ...o, opts: [o.bonne, ...o.pieges].sort(() => Math.random() - 0.5), theme: cle, niv, fam: fams[0] };
}

// ---------- Arènes & Récompenses variables (plafonnées pour garder l'équilibre) ----------
const ARENES = [
  { id: 'auto', nom: 'Arène I · Automatismes', court: 'Arène I', ico: '⚡', reqXp: 0, badge: 'Sceau Vitesse', boss: 'Maître Raiko', gardiens: ['Apprenti Ren', 'Kunoichi Mei'] },
  { id: 'second', nom: 'Arène II · Second degré', court: 'Arène II', ico: '🔥', reqXp: 180, badge: 'Sceau Parabole', boss: 'Maître Kaen', gardiens: ['Disciple Kaito', 'Gardienne Sora'] },
  { id: 'deriv', nom: 'Arène III · Dérivation', court: 'Arène III', ico: '⚔️', reqXp: 420, badge: 'Sceau Tangente', boss: 'Gardien des Pentes', gardiens: ['Lame Aoi', 'Ombre Rin'] },
  { id: 'suites', nom: 'Arène IV · Suites', court: 'Arène IV', ico: '👑', reqXp: 720, badge: 'Sceau Infini', boss: 'Shogun Mugen', gardiens: ['Éclaireur Yuki', 'Stratège Hana'] },
];

const MAX_BONUS_PV = 50, MAX_BONUS_ATK = 20;
const LOOTS = [
  { r: 'commun', nom: 'Parchemin de Focus', ico: '📜', desc: '+35 XP bonus immédiat !', fn: s => { s.xp += 35; } },
  { r: 'rare', nom: 'Élixir de Jade', ico: '💚', desc: '+10 PV max permanents (ou +70 XP au plafond) !', fn: s => { if (s.bonusPv < MAX_BONUS_PV) s.bonusPv = Math.min(MAX_BONUS_PV, s.bonusPv + 10); else s.xp += 70; } },
  { r: 'epique', nom: 'Orbe de Ki', ico: '💠', desc: 'Démarre avec +1 Ki (ou +90 XP au max) !', fn: s => { if (s.bonusKi < 2) s.bonusKi++; else s.xp += 90; } },
  { r: 'legendaire', nom: 'Sceau du Sensei', ico: '🏆', desc: '+120 XP et +4 dégâts permanents !', fn: s => { s.xp += 120; s.bonusAtk = Math.min(MAX_BONUS_ATK, s.bonusAtk + 4); } },
];

// ---------- Images (Anime Cel-Shaded WebP) ----------
function chargerImg(src) { const im = new Image(); im.src = src; return im; }
const IMG = {
  hub: chargerImg('assets/dojo-hub.webp'),
  combat: chargerImg('assets/combat-bg.webp'),
  hero: chargerImg('assets/hero.webp'),
  rival: chargerImg('assets/rival.webp'),
  bot: chargerImg('assets/bot.webp'),
  boss: chargerImg('assets/boss.webp'),
};

// ---------- Sauvegarde ----------
const CLE_LS = 'sdm-dojo-v1';
function chargerSave() {
  const def = { xp: 0, streak: 0, wins: 0, badges: [], areneProg: {}, bonusPv: 0, bonusKi: 0, bonusAtk: 0, fantomes: [] };
  try {
    const s = { ...def, ...(JSON.parse(localStorage.getItem(CLE_LS)) || {}) };
    s.bonusPv = Math.min(MAX_BONUS_PV, s.bonusPv || 0);
    s.bonusAtk = Math.min(MAX_BONUS_ATK, s.bonusAtk || 0);
    return s;
  } catch { return def; }
}
const S = chargerSave();
const sauver = () => { try { localStorage.setItem(CLE_LS, JSON.stringify(S)); } catch {} };
const niveauDe = xp => 1 + Math.floor(xp / 120);
const areneOuverte = i => i === 0 || S.xp >= ARENES[i].reqXp || S.badges.includes(ARENES[i - 1].id);
const modalOuverte = () => !($('mAccueil').hidden && $('mArenes').hidden && $('mLoot').hidden && $('mCours').hidden);

// ---------- État runtime & cadrage uniforme (jamais étiré sur téléphone) ----------
const W = 480, H = 340;
let viewScale = 1, viewOx = 0, viewOy = 0;
let mode = 'explore'; // explore | alerte | duel | loot
let zone = 'hub';     // hub | train | temps | arene
let areneIdx = 0;
let trainChap = 'auto';
let portalCd = 0;
let tempsT = 0, tempsKOs = 0;
let tGlobal = 0, shake = 0, hitstop = 0, flashEcran = 0;
let fx = [], txt = [];
let alerte = null;
let duel = null;

const P = { x: 240, y: 245, tx: 240, ty: 245, face: 1, marche: 0, speed: 155 };
const keys = {};
let npcs = [], portails = [];

// ---------- Particules & effets ----------
function sparks(x, y, col, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 50 + Math.random() * 140;
    fx.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0, vie: .35 + Math.random() * .3, col, z: 3 + Math.random() * 3 });
  }
}
function onde(x, y, col, r = 70, vie = .38) { fx.push({ k: 'onde', x, y, col, r, t: 0, vie }); }
function slashFx(x, y, col = '#ffd166', fort = false) { fx.push({ k: 'slash', x, y, col, fort, t: 0, vie: fort ? .36 : .24, ang: (Math.random() - .5) * .6 }); }
function popTxt(x, y, s, col = '#ffd166') { txt.push({ x, y, s, col, t: 0, vie: 1.05 }); }
function toast(msg, cls = '') {
  const el = $('toast'); el.textContent = msg; el.className = 'toast' + (cls ? ' ' + cls : ''); el.hidden = false;
  clearTimeout(toast._tm); toast._tm = setTimeout(() => { el.hidden = true; }, 2400);
}

// ---------- HUD & Quête Zeigarnik (lisible dès 360px) ----------
function majHud() {
  $('hudLvl').textContent = 'NIV. ' + niveauDe(S.xp);
  $('hudXp').textContent = `⚡ ${S.xp} XP`;
  const st = $('hudStreak'); st.hidden = S.streak < 2; st.textContent = `🔥 ${S.streak}`;
  const rev = $('btnRevanche'); rev.hidden = S.fantomes.length === 0; rev.textContent = `👻 ${S.fantomes.length}`;
  $('btnSon').textContent = sonOn ? '🔊' : '🔇';

  const br = $('badgesRow'); br.textContent = '';
  ARENES.forEach(a => {
    const d = document.createElement('div');
    d.className = 'badge-dot' + (S.badges.includes(a.id) ? ' on' : '');
    d.title = a.badge; d.textContent = a.ico; br.appendChild(d);
  });

  let qHtml = '', pct = 0;
  const nextA = ARENES.findIndex(a => !S.badges.includes(a.id));
  if (nextA === -1) {
    qHtml = `<b>Maître absolu !</b> Salle du Temps XP ×2`;
    pct = 100;
  } else {
    const A = ARENES[nextA];
    if (!areneOuverte(nextA)) {
      qHtml = `<b>${A.court}</b> : ${S.xp}/${A.reqXp} XP`;
      pct = clamp((S.xp / A.reqXp) * 100, 8, 98);
    } else {
      const done = S.areneProg[A.id] || 0;
      qHtml = `<b>${A.court}</b> · ${done}/3 combats ${A.ico}`;
      pct = clamp((done / 3) * 100, 10, 95);
    }
  }
  $('questTxt').innerHTML = qHtml;
  $('questFill').style.width = pct.toFixed(0) + '%';
}

// ---------- Fiche de cours modale ----------
function ouvrirFicheCours(chap) {
  const C = COURS[chap] || COURS.auto;
  trainChap = chap;
  $('coursTitle').textContent = `Cours · ${C.nom}`;
  $('coursBody').innerHTML = C.points.map(([t, txt]) => `<div class="cours-item"><b>${t}</b>${txt}</div>`).join('');
  $('mCours').hidden = false;
}
$('btnCoursClose').onclick = () => { $('mCours').hidden = true; };
$('btnCoursExo').onclick = () => {
  $('mCours').hidden = true;
  SFX.clic();
  lancerDuel({ nom: `Cours · ${COURS[trainChap].nom}`, img: 'bot', theme: trainChap, pv: 60, atk: 0, xp: 35, train: true });
};

// ---------- Construction des zones ----------
function allerZone(z, idxArene) {
  zone = z; mode = 'explore'; duel = null; alerte = null; portalCd = 0.65;
  if (idxArene !== undefined) areneIdx = idxArene;
  $('timeHud').hidden = z !== 'temps';
  P.x = P.tx = W / 2; P.y = P.ty = H - 62;
  npcs = []; portails = [];

  if (z === 'hub') {
    $('zoneTag').textContent = 'PLACE DU DOJO';
    portails = [
      { id: 'arene', x: W / 2, y: 42, r: 34, label: 'ARÈNES', col: '#e63946', ico: '⛩️', fn: ouvrirMenuArenes },
      { id: 'train', x: 52, y: H / 2, r: 32, label: 'COURS', col: '#4ade80', ico: '📖', fn: () => allerZone('train') },
      { id: 'temps', x: W - 52, y: H / 2, r: 32, label: 'TEMPS ×2', col: '#f8fafc', ico: '⏳', fn: () => demarrerSalleTemps() },
    ];
    npcs = [
      { id: 'hub-rival', nom: 'Kunoichi Sora', img: 'rival', x: 155, y: 148, dir: 1, pat: [130, 220], theme: 'mix', pv: 65, atk: 12, vue: 74, cd: 0, xp: 45 },
      { id: 'hub-bot', nom: 'Bot Rapide ★', img: 'bot', x: 335, y: 198, dir: -1, pat: [275, 365], theme: 'auto', pv: 50, atk: 9, vue: 68, cd: 0, xp: 35 },
    ];
    if (S.fantomes.length > 0) {
      npcs.push({ id: 'ghost', nom: 'Fantôme d\'erreur', img: 'boss', x: W / 2, y: 124, dir: 1, theme: 'revanche', pv: 55, atk: 10, vue: 60, cd: 0, xp: 70, rev: true });
    }
  } else if (z === 'train') {
    $('zoneTag').textContent = 'ENTRAÎNEMENT DU COURS';
    portails = [{ id: 'hub', x: W / 2, y: H - 26, r: 28, label: 'RETOUR DOJO', col: '#ffd166', ico: '🏯', fn: () => allerZone('hub') }];
    const C = COURS[trainChap];
    npcs = [
      { id: 't1', nom: `Bot ★ (${C.nom})`, img: 'bot', x: 118, y: 135, dir: 1, theme: trainChap, pv: 48, atk: 0, vue: 0, cd: 0, xp: 25, train: true },
      { id: 't2', nom: `Bot ★★ (${C.nom})`, img: 'bot', x: 240, y: 120, dir: 1, theme: trainChap, pv: 72, atk: 0, vue: 0, cd: 0, xp: 40, train: true },
      { id: 't3', nom: `Bot ★★★ (${C.nom})`, img: 'bot', x: 362, y: 135, dir: -1, theme: trainChap, pv: 96, atk: 0, vue: 0, cd: 0, xp: 60, train: true },
    ];
  } else if (z === 'arene') {
    const A = ARENES[areneIdx], prog = S.areneProg[A.id] || 0, bonusAtkA = areneIdx * 3;
    $('zoneTag').textContent = A.nom.toUpperCase();
    portails = [{ id: 'hub', x: W / 2, y: H - 26, r: 28, label: 'QUITTER', col: '#ffd166', ico: '🏯', fn: () => allerZone('hub') }];
    if (prog < 1) npcs.push({ id: 'g1', nom: A.gardiens[0], img: 'bot', x: 170, y: 215, dir: 1, theme: A.id, pv: 60 + areneIdx * 14, atk: 12 + bonusAtkA, vue: 84, cd: 0, xp: 55, areneStep: 1 });
    if (prog < 2) npcs.push({ id: 'g2', nom: A.gardiens[1], img: 'rival', x: 315, y: 155, dir: -1, theme: A.id, pv: 78 + areneIdx * 16, atk: 14 + bonusAtkA, vue: 88, cd: 0, xp: 75, areneStep: 2 });
    npcs.push({ id: 'boss', nom: A.boss, img: 'boss', x: W / 2, y: 78, dir: 1, theme: A.id, pv: 110 + areneIdx * 22, atk: 18 + bonusAtkA, vue: prog >= 2 ? 88 : 0, locked: prog < 2, cd: 0, xp: 140, areneStep: 3, boss: true });
  }
  majHud();
  rendreDockExplore();
}

function demarrerSalleTemps() {
  zone = 'temps'; tempsT = 60; tempsKOs = 0; rates = {};
  $('zoneTag').textContent = 'SALLE DU TEMPS & DE L\'ESPRIT';
  $('timeHud').hidden = false;
  lancerDuel({ nom: 'Ombre du Temps #1', img: 'rival', theme: 'mix', pv: 45, atk: 10, xp: 50, temps: true });
}

// ---------- Rencontre « ! » façon Pokémon ----------
function declencherRencontre(npc) {
  if (mode !== 'explore' || modalOuverte()) return;
  if (npc.locked) { toast('Bats d\'abord les gardiens de l\'arène !'); return; }
  mode = 'alerte'; SFX.alerte();
  alerte = { npc, t: 0, dur: 0.9, x0: npc.x, y0: npc.y };
  $('dock').innerHTML = `<div class="expl-box"><b>! ${npc.nom} te défie !</b><br>Choisis la puissance de chaque attaque (★, ★★ ou ★★★) et surveille son intention.</div>`;
}

// ---------- Mix Ninsū : Intention de l'adversaire + Éveil + 50/50 + Aide + Abandon ----------
function choisirIntention(d) {
  if (d.npc.train || d.npc.atk <= 0) return { type: 'train', dmg: 0, label: 'Entraînement · Zéro dégât' };
  const lourd = d.tour > 0 && d.tour % 3 === 2;
  const dmg = lourd ? Math.round(d.npc.atk * 1.6) : d.npc.atk;
  return lourd
    ? { type: 'lourd', dmg, label: `🔥 Attaque lourde (−${dmg} PV) !` }
    : { type: 'normal', dmg, label: `⚔️ Frappe (−${dmg} PV)` };
}

function lancerDuel(npc) {
  mode = 'duel'; alerte = null;
  const maxPv = 100 + S.bonusPv;
  duel = {
    npc, tour: 0,
    jPv: maxPv, jMax: maxPv,
    ePv: npc.pv, eMax: npc.pv,
    ki: S.bonusKi, bouclier: false, eveilTours: 0,
    etape: 'choix', q: null, move: null,
    aideOuverte: false, masque: [],
    jSx: 1, jSy: 1, jDash: 0, jFlash: 0,
    eSx: 1, eSy: 1, eDash: 0, eFlash: 0, eHit: 0, jHit: 0,
  };
  duel.intention = choisirIntention(duel);
  afficherChoixAttaque();
}

function abandonnerDuel() {
  if (!duel) return;
  SFX.clic();
  if (duel.npc.temps) { terminerSalleTemps(); return; }
  const id = duel.npc.id;
  duel = null;
  allerZone(zone === 'temps' ? 'hub' : zone, areneIdx);
  if (id) { const f = npcs.find(n => n.id === id); if (f) f.cd = 4; }
  toast('Combat quitté.', '');
}

const MOVES = [
  { id: 'm1', nom: 'Shuriken Rapide', stars: '★', niv: 1, dmg: 16, ki: 1, info: '16 dég · +1 Ki · Sûr' },
  { id: 'm2', nom: 'Lame de Feu', stars: '★★', niv: 2, dmg: 30, ki: 2, info: '30 dég · +2 Ki' },
  { id: 'm3', nom: 'Jutsu Ultime', stars: '★★★', niv: 3, dmg: 52, ki: 3, info: '52 dég · +3 Ki · Risqué' },
  { id: 'm4', nom: 'Méditation', stars: '★', niv: 1, soin: 24, ki: 1, info: '+24 PV · Bouclier' },
];

function afficherChoixAttaque() {
  if (!duel) return;
  duel.etape = 'choix';
  const d = $('dock'), I = duel.intention;
  const dots = [0, 1, 2].map(i => `<span class="ki-dot ${i < duel.ki ? 'on' : ''}"></span>`).join('');
  const special = duel.ki >= 3
    ? `<button class="btn-overdrive" id="btnOD" type="button">⚡ Overdrive (30 dég)</button><button class="btn-overdrive" id="btnEveil" type="button" style="background:linear-gradient(90deg,#a855f7,#ec4899)">🔥 Éveil</button>`
    : `<span class="intent-pill ${I.type === 'lourd' ? 'lourd' : I.type === 'train' ? 'train' : ''}">${I.label}</span>`;
  d.innerHTML = `
    <div class="duel-head">
      <div class="ki-wrap"><span>Ki</span><div class="ki-dots">${dots}</div></div>
      ${special}
      <button class="btn-fuir" id="btnFuir" type="button">✕ Fuir</button>
    </div>
    <div class="moves-grid">
      ${MOVES.map(m => {
        const revTag = duel.npc.rev && S.fantomes.some(f => f.niv === m.niv) ? ' 👻' : '';
        return `
        <button class="move-btn ${m.id}" type="button" data-m="${m.id}">
          <div class="m-top"><strong>${m.nom}${revTag}</strong><span class="stars">${m.stars}</span></div>
          <small>${m.info}</small>
        </button>`;
      }).join('')}
    </div>
  `;
  d.querySelectorAll('.move-btn').forEach(b => b.onclick = () => {
    SFX.clic();
    choisirMove(MOVES.find(x => x.id === b.dataset.m));
  });
  $('btnFuir').onclick = abandonnerDuel;
  if ($('btnOD')) $('btnOD').onclick = lancerOverdrive;
  if ($('btnEveil')) $('btnEveil').onclick = activerEveil;
}

function activerEveil() {
  if (!duel || duel.etape !== 'choix' || duel.ki < 3) return;
  duel.ki = 0; duel.eveilTours = 2;
  SFX.eveil(); duel.jSx = .82; duel.jSy = 1.25;
  onde(W * .26, H * .64, '#ffd166', 90, .4);
  sparks(W * .26, H * .64, '#ffd166', 28);
  popTxt(W * .26, H * .42, '🔥 ÉVEIL ! +35 % DÉGÂTS', '#ffd166');
  afficherChoixAttaque();
}

function lancerOverdrive() {
  if (!duel || duel.etape !== 'choix' || duel.ki < 3) return;
  duel.ki = 0; duel.etape = 'anim';
  const dmg = 30 + S.bonusAtk;
  SFX.ultime();
  duel.jDash = .35; duel.eFlash = 1; duel.eHit = .4; duel.eSx = 1.38; duel.eSy = .68;
  hitstop = .075; shake = .35; flashEcran = .65;
  slashFx(W * .74, H * .42, '#38bdf8', true);
  onde(W * .74, H * .42, '#ffd166', 95, .42);
  sparks(W * .74, H * .42, '#38bdf8', 32);
  popTxt(W * .74, H * .26, `OVERDRIVE −${dmg}`, '#38bdf8');
  duel.ePv = Math.max(0, duel.ePv - dmg);
  setTimeout(() => duel && (duel.ePv <= 0 ? finDuel(true) : afficherChoixAttaque()), 650);
}

function choisirMove(move) {
  duel.move = move; duel.etape = 'question'; duel.aideOuverte = false; duel.masque = [];
  // Revanche équitable : ne prend un fantôme que s'il correspond au niveau choisi !
  const idxF = duel.npc.rev ? S.fantomes.findIndex(f => f.niv === move.niv) : -1;
  if (idxF >= 0) {
    const f = S.fantomes[idxF];
    duel.q = { ...f, opts: [...f.opts].sort(() => Math.random() - .5), estFantome: true, idxF };
  } else {
    const theme = duel.npc.rev ? 'mix' : (duel.npc.theme || 'mix');
    duel.q = tirerQuestion(theme, move.niv);
  }
  afficherQuestion();
}

function afficherQuestion() {
  const q = duel.q, m = duel.move, d = $('dock');
  const aideTxt = q.aide || (COURS[q.theme] && COURS[q.theme].aide) || '';
  d.innerHTML = `
    <div class="q-tools">
      <div style="display:flex;gap:6px">
        <button class="tool-btn" id="btnAide" type="button">📖 Aide cours</button>
        <button class="tool-btn cinq" id="btn5050" type="button" ${duel.ki < 2 || duel.masque.length ? 'disabled' : ''}>✂️ 50/50 (2 Ki)</button>
      </div>
      <button class="btn-fuir" id="btnFuirQ" type="button">✕ Fuir</button>
    </div>
    ${duel.aideOuverte ? `<div class="aide-box">📖 ${aideTxt}</div>` : ''}
    <div class="q-box"><span>${q.q}</span><small>${m.stars}</small></div>
    <div class="ans-grid">
      ${q.opts.map((o, i) => {
        const off = duel.masque.includes(i);
        return `<button class="ans-btn ${off ? 'dim' : ''}" type="button" data-i="${i}" ${off ? 'disabled' : ''}>${o}</button>`;
      }).join('')}
    </div>
  `;
  d.querySelectorAll('.ans-btn').forEach(b => b.onclick = () => repondreDuel(+b.dataset.i));
  $('btnFuirQ').onclick = abandonnerDuel;
  $('btnAide').onclick = () => { SFX.clic(); duel.aideOuverte = !duel.aideOuverte; afficherQuestion(); };
  $('btn5050').onclick = () => {
    if (duel.ki < 2 || duel.masque.length) return;
    duel.ki -= 2; SFX.clic();
    const faux = q.opts.map((o, i) => o === q.bonne ? -1 : i).filter(i => i >= 0).sort(() => Math.random() - .5);
    duel.masque = faux.slice(0, 2);
    afficherQuestion();
  };
}

function repondreDuel(idx) {
  if (!duel || duel.etape !== 'question') return;
  duel.etape = 'anim';
  const q = duel.q, m = duel.move, juste = q.opts[idx] === q.bonne;
  noter(q, juste);
  $('dock').querySelectorAll('.ans-btn').forEach((b, i) => {
    b.disabled = true;
    b.classList.add(q.opts[i] === q.bonne ? 'ok' : i === idx ? 'ko' : 'dim');
  });

  if (juste) {
    S.streak++;
    if (q.estFantome && q.idxF >= 0) { S.fantomes.splice(q.idxF, 1); sauver(); }
    duel.ki = Math.min(3, duel.ki + m.ki);
    if (m.soin) {
      SFX.soin();
      duel.jPv = Math.min(duel.jMax, duel.jPv + m.soin);
      duel.bouclier = true; duel.jSx = .82; duel.jSy = 1.24;
      onde(W * .26, H * .64, '#4ade80', 65, .36);
      sparks(W * .26, H * .64, '#4ade80', 20);
      popTxt(W * .26, H * .44, `+${m.soin} PV · BOUCLIER`, '#4ade80');
    } else {
      const dernierSouffle = duel.jPv <= duel.jMax * .3 ? 6 : 0;
      const bonusSerie = S.streak >= 3 ? 4 : 0;
      const multEveil = duel.eveilTours > 0 ? 1.35 : 1;
      const dmg = Math.round((m.dmg + S.bonusAtk + bonusSerie + dernierSouffle) * multEveil);
      if (duel.eveilTours > 0) duel.eveilTours--;
      (m.niv === 3 ? SFX.ultime : m.niv === 2 ? SFX.slash2 : SFX.slash1)();
      duel.jDash = .34; duel.jSx = .8; duel.jSy = 1.26;
      duel.eFlash = 1; duel.eHit = .42; duel.eSx = 1.35; duel.eSy = .7;
      hitstop = m.niv === 3 ? .08 : .045; shake = m.niv === 3 ? .35 : .18;
      if (m.niv === 3) flashEcran = .55;
      slashFx(W * .74, H * .42, m.niv === 3 ? '#ff6b4a' : m.niv === 2 ? '#ffd166' : '#38bdf8', m.niv === 3);
      onde(W * .74, H * .42, m.niv === 3 ? '#ff6b4a' : '#ffd166', m.niv === 3 ? 95 : 65, .35);
      sparks(W * .74, H * .42, m.niv === 3 ? '#ff6b4a' : '#ffd166', m.niv === 3 ? 34 : 18);
      popTxt(W * .74, H * .26, `−${dmg}${m.niv === 3 ? ' CRITIQUE !' : ''}`, m.niv === 3 ? '#ff8a3d' : '#ffd166');
      duel.ePv = Math.max(0, duel.ePv - dmg);
    }
    majHud();
    setTimeout(() => {
      if (!duel) return;
      if (duel.ePv <= 0) finDuel(true);
      else if (duel.npc.temps) { duel.tour++; duel.intention = choisirIntention(duel); afficherChoixAttaque(); }
      else riposteEnnemi(false);
    }, 650);
  } else {
    S.streak = 0;
    if (!q.estFantome && S.fantomes.length < 6 && !S.fantomes.some(f => f.q === q.q)) {
      S.fantomes.push({ q: q.q, bonne: q.bonne, opts: q.opts, expl: q.expl, aide: q.aide, theme: q.theme, niv: q.niv, fam: q.fam });
      sauver();
    }
    SFX.hit(); majHud();
    $('dock').innerHTML = `
      <div class="expl-box ko"><b>Réponse : ${q.bonne}</b><br>${q.expl}</div>
      <div class="btn-row">
        <button class="btn-cta" id="btnContDuel" type="button">Continuer</button>
        <button class="btn-cta sec" id="btnFuirE" type="button" style="width:auto;padding:0 16px">Fuir</button>
      </div>
    `;
    $('btnFuirE').onclick = abandonnerDuel;
    $('btnContDuel').onclick = () => {
      if (!duel) return;
      if (duel.npc.train || duel.npc.temps) { duel.tour++; duel.intention = choisirIntention(duel); afficherChoixAttaque(); }
      else riposteEnnemi(true);
    };
  }
}

function riposteEnnemi(fort) {
  if (!duel || duel.npc.atk <= 0) { duel.tour++; duel.intention = choisirIntention(duel); afficherChoixAttaque(); return; }
  let dmg = (duel.intention ? duel.intention.dmg : duel.npc.atk) + (fort ? 4 : 0);
  if (duel.bouclier) { dmg = Math.max(3, Math.floor(dmg * 0.4)); duel.bouclier = false; }
  duel.eDash = .3; duel.jFlash = 1; duel.jHit = .38; duel.jSx = 1.3; duel.jSy = .72;
  shake = .22; hitstop = .04; SFX.hit();
  onde(W * .26, H * .64, '#e63946', 65, .32);
  sparks(W * .26, H * .64, '#e63946', 18);
  popTxt(W * .26, H * .44, `−${dmg} PV`, '#ff6b72');
  duel.jPv = Math.max(0, duel.jPv - dmg);
  setTimeout(() => {
    if (!duel) return;
    if (duel.jPv <= 0) finDuel(false);
    else { duel.tour++; duel.intention = choisirIntention(duel); afficherChoixAttaque(); }
  }, 580);
}

function finDuel(victoire) {
  const npc = duel.npc;
  if (npc.temps) {
    if (victoire) {
      tempsKOs++;
      const xpGain = 100;
      S.xp += xpGain; S.wins++; sauver(); majHud(); SFX.win();
      popTxt(W / 2, H / 2, `+${xpGain} XP (×2) !`, '#ffd166');
      lancerDuel({ nom: `Ombre du Temps #${tempsKOs + 1}`, img: tempsKOs % 2 ? 'boss' : 'rival', theme: 'mix', pv: 45 + tempsKOs * 8, atk: 10, xp: 50, temps: true });
    } else {
      terminerSalleTemps();
    }
    return;
  }

  duel.etape = 'fin';
  if (victoire) {
    SFX.win();
    const gain = npc.xp * (npc.rev ? 2 : 1);
    S.xp += gain; S.wins++;
    let badgeDebloque = null;
    if (npc.areneStep) {
      const A = ARENES[areneIdx];
      S.areneProg[A.id] = Math.max(S.areneProg[A.id] || 0, npc.areneStep);
      if (npc.boss && !S.badges.includes(A.id)) { S.badges.push(A.id); badgeDebloque = A; }
    }
    sauver(); majHud();
    if (badgeDebloque || npc.boss || npc.rev || Math.random() < 0.55) {
      ouvrirLoot(gain, badgeDebloque, null, !!npc.boss);
    } else {
      toast(`Victoire contre ${npc.nom} ! +${gain} XP`, 'ok');
      allerZone(zone, areneIdx);
    }
  } else {
    SFX.ko();
    toast('Défaite ! Révise la fiche de cours ou joue en ★ Facile.', 'ko');
    allerZone('hub');
  }
}

function terminerSalleTemps() {
  const ko = tempsKOs;
  $('timeHud').hidden = true;
  duel = null; mode = 'explore';
  if (ko > 0) ouvrirLoot(ko * 100, null, `Salle du Temps : ${ko} K.O. (XP ×2) !`, true);
  else { toast('Fin de la Salle du Temps !', ''); allerZone('hub'); }
}

function ouvrirLoot(xpGain, badgeDebloque, titrePerso, bilan) {
  mode = 'loot';
  $('finSite')?.remove();
  // Champion d'arène et Salle du Temps : écran de fin commun du site (../fin.js, absent hors site)
  if (bilan && window.SenseiFin) {
    const b = SenseiFin.bloc({ jeu: 'dojo', rates }); b.id = 'finSite';
    $('btnLootOk').after(b); rates = {};
  }
  const r = Math.random();
  const loot = badgeDebloque ? LOOTS[3] : r < .12 ? LOOTS[3] : r < .36 ? LOOTS[2] : r < .7 ? LOOTS[1] : LOOTS[0];
  loot.fn(S); sauver(); majHud(); SFX.loot();
  $('lootRarity').textContent = badgeDebloque ? `BADGE DÉBLOQUÉ · ${badgeDebloque.badge}` : loot.r.toUpperCase();
  $('lootRarity').className = 'rarity ' + (badgeDebloque ? 'legendaire' : loot.r);
  $('lootIcon').textContent = badgeDebloque ? badgeDebloque.ico : loot.ico;
  $('lootTitle').textContent = titrePerso || loot.nom;
  $('lootDesc').textContent = `+${xpGain} XP de combat · ${loot.desc}`;
  $('mLoot').hidden = false;
}
$('btnLootOk').onclick = () => { $('mLoot').hidden = true; allerZone(zone === 'temps' ? 'hub' : zone, areneIdx); };

// ---------- Console Exploration & Modale Arènes ----------
function rendreDockExplore() {
  const d = $('dock');
  if (zone === 'hub') {
    d.innerHTML = `
      <div class="nav-hint"><span><b>Touche la carte</b> ou flèches pour marcher</span><span>Approche un ninja → <b>!</b></span></div>
      <div class="portails-grid">
        <button class="portal-btn arene" id="pArene" type="button"><span class="ico">⛩️</span><div><strong>Arènes (4 chapitres)</strong><small>Gardiens « ! » &amp; Badges</small></div></button>
        <button class="portal-btn temps" id="pTemps" type="button"><span class="ico">⏳</span><div><strong>Salle du Temps</strong><small>60 s · Adrénaline · XP ×2</small></div></button>
        <button class="portal-btn" id="pTrain" type="button"><span class="ico">📖</span><div><strong>Cours &amp; Entraînement</strong><small>Fiches + bots sans dégât</small></div></button>
        <button class="portal-btn ${S.fantomes.length ? 'rev' : ''}" id="pDuel" type="button"><span class="ico">${S.fantomes.length ? '👻' : '⚔️'}</span><div><strong>${S.fantomes.length ? `Revanche (${S.fantomes.length})` : 'Duel rapide'}</strong><small>${S.fantomes.length ? 'Bats tes erreurs · XP ×2' : 'Affronte un rival du Dojo'}</small></div></button>
      </div>
    `;
    $('pArene').onclick = () => { SFX.clic(); ouvrirMenuArenes(); };
    $('pTemps').onclick = () => { SFX.clic(); demarrerSalleTemps(); };
    $('pTrain').onclick = () => { SFX.clic(); allerZone('train'); };
    $('pDuel').onclick = () => {
      SFX.clic();
      if (S.fantomes.length) declencherRencontre(npcs.find(n => n.rev) || { nom: 'Fantôme d\'erreur', img: 'boss', theme: 'revanche', pv: 55, atk: 10, xp: 70, rev: true });
      else declencherRencontre(npcs[0]);
    };
  } else if (zone === 'train') {
    const chaps = [['auto', 'Automatismes'], ['second', 'Second degré'], ['deriv', 'Dérivation'], ['suites', 'Suites']];
    d.innerHTML = `
      <div class="chap-pills">
        ${chaps.map(([k, n]) => `<button class="chap-pill ${trainChap === k ? 'on' : ''}" type="button" data-ch="${k}">${n}</button>`).join('')}
      </div>
      <div class="btn-row">
        <button class="btn-cta" id="pFiche" type="button">📖 Lire la fiche de cours</button>
        <button class="btn-cta sec" id="pExo" type="button">🤖 S'entraîner</button>
      </div>
      <button class="btn-cta sec" id="pBack" type="button">← Retour au Dojo</button>
    `;
    d.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { SFX.clic(); trainChap = b.dataset.ch; allerZone('train'); });
    $('pFiche').onclick = () => { SFX.clic(); ouvrirFicheCours(trainChap); };
    $('pExo').onclick = () => { SFX.clic(); lancerDuel(npcs[0]); };
    $('pBack').onclick = () => { SFX.clic(); allerZone('hub'); };
  } else if (zone === 'arene') {
    const A = ARENES[areneIdx], nextNpc = npcs.find(n => !n.locked) || npcs[0];
    d.innerHTML = `
      <div class="nav-hint"><span><b>${A.nom}</b> · Marche vers le gardien ou défie-le</span></div>
      <div class="btn-row">
        <button class="btn-cta" id="pFightNext" type="button">⚔️ Défier ${nextNpc.nom}</button>
        <button class="btn-cta sec" id="pFicheA" type="button" style="width:auto;padding:0 12px">📖 Cours</button>
        <button class="btn-cta sec" id="pQuitA" type="button" style="width:auto;padding:0 14px">Dojo</button>
      </div>
    `;
    $('pFightNext').onclick = () => { SFX.clic(); declencherRencontre(nextNpc); };
    $('pFicheA').onclick = () => { SFX.clic(); ouvrirFicheCours(A.id); };
    $('pQuitA').onclick = () => { SFX.clic(); allerZone('hub'); };
  }
}

function ouvrirMenuArenes() {
  const list = $('arenaList'); list.textContent = '';
  ARENES.forEach((A, i) => {
    const open = areneOuverte(i), done = S.badges.includes(A.id), prog = S.areneProg[A.id] || 0;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'arena-item'; b.disabled = !open;
    b.innerHTML = `<div><strong>${A.ico} ${A.nom}</strong><small>${open ? `Champion : ${A.boss} · Progression ${prog}/3` : `Débloqué à ${A.reqXp} XP (ou Badge précédent)`}</small></div><span class="arena-badge ${done ? 'done' : ''}">${done ? 'BADGE ✓' : open ? 'ENTRER' : '🔒'}</span>`;
    b.onclick = () => { $('mArenes').hidden = true; SFX.clic(); allerZone('arene', i); };
    list.appendChild(b);
  });
  $('mArenes').hidden = false;
}
$('btnCloseArenes').onclick = () => {
  $('mArenes').hidden = true;
  portalCd = 0.8;
  if (P.y < 105) P.y = P.ty = 118;
};
$('btnRevanche').onclick = () => {
  if (mode !== 'explore' || !S.fantomes.length || modalOuverte()) return;
  SFX.clic();
  declencherRencontre({ nom: 'Fantôme d\'erreur', img: 'boss', theme: 'revanche', pv: 55, atk: 10, xp: 70, rev: true });
};

// ---------- Rendu Canvas (échelle uniforme : 0 étirement sur smartphone !) ----------
function redim() {
  const r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.max(300, Math.round(r.width * dpr)), ch = Math.max(200, Math.round(r.height * dpr));
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  viewScale = Math.min(cw / W, ch / H);
  viewOx = (cw - W * viewScale) / 2;
  viewOy = (ch - H * viewScale) / 2;
}

function drawCover(im) {
  const cw = cv.width, ch = cv.height, k = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
  const dw = im.naturalWidth * k, dh = im.naturalHeight * k;
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.drawImage(im, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
}

function drawAvatar(imgKey, x, y, r, colFallback, face = 1, sx = 1, sy = 1, flash = 0, label = '', auraCol = null) {
  const im = IMG[imgKey];
  cx.save();
  cx.translate(x, y);
  if (auraCol) {
    cx.fillStyle = auraCol;
    cx.beginPath(); cx.arc(0, 0, r * (1.2 + .08 * Math.sin(tGlobal * 9)), 0, 7); cx.fill();
  }
  cx.fillStyle = 'rgba(0,0,0,.45)';
  cx.beginPath(); cx.ellipse(0, r * .88, r * .75, r * .24, 0, 0, 7); cx.fill();
  cx.scale(face * sx, sy);
  cx.save();
  cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.clip();
  if (im && im.complete && im.naturalWidth) {
    cx.drawImage(im, -r, -r, r * 2, r * 2);
  } else {
    const g = cx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, colFallback); g.addColorStop(1, '#120d26');
    cx.fillStyle = g; cx.fillRect(-r, -r, r * 2, r * 2);
  }
  if (flash > 0) { cx.fillStyle = `rgba(255,255,255,${clamp(flash, 0, 1).toFixed(2)})`; cx.fillRect(-r, -r, r * 2, r * 2); }
  cx.restore();
  cx.lineWidth = 3; cx.strokeStyle = '#0d091c'; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.stroke();
  cx.lineWidth = 2; cx.strokeStyle = flash > .2 ? '#fff' : colFallback; cx.beginPath(); cx.arc(0, 0, r - 1.5, 0, 7); cx.stroke();
  cx.restore();
  if (label) {
    cx.font = '700 10px system-ui,sans-serif'; cx.textAlign = 'center';
    const tw = cx.measureText(label).width + 10;
    cx.fillStyle = '#0d091cd8'; cx.beginPath(); cx.roundRect(x - tw / 2, y + r + 4, tw, 15, 6); cx.fill();
    cx.fillStyle = '#f5f0ff'; cx.fillText(label, x, y + r + 15);
  }
}

function dessinerExplore() {
  if (zone === 'hub' && IMG.hub.complete && IMG.hub.naturalWidth) {
    drawCover(IMG.hub);
    cx.fillStyle = 'rgba(13,9,28,.22)'; cx.fillRect(0, 0, cv.width, cv.height);
  } else {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    const g = cx.createLinearGradient(0, 0, 0, cv.height);
    if (zone === 'arene') { g.addColorStop(0, '#2a0f2e'); g.addColorStop(1, '#120a24'); }
    else { g.addColorStop(0, '#162838'); g.addColorStop(1, '#0e1429'); }
    cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height);
  }

  cx.setTransform(viewScale, 0, 0, viewScale, viewOx, viewOy);
  if (zone !== 'hub') {
    cx.strokeStyle = 'rgba(255,209,102,.12)'; cx.lineWidth = 1.5;
    for (let x = 40; x < W; x += 48) { cx.beginPath(); cx.moveTo(x, 24); cx.lineTo(x, H - 24); cx.stroke(); }
    for (let y = 32; y < H; y += 44) { cx.beginPath(); cx.moveTo(24, y); cx.lineTo(W - 24, y); cx.stroke(); }
    if (zone === 'arene') {
      cx.fillStyle = 'rgba(230,57,70,.24)'; cx.fillRect(W / 2 - 46, 26, 92, H - 52);
      cx.strokeStyle = 'rgba(255,209,102,.5)'; cx.lineWidth = 2; cx.strokeRect(W / 2 - 46, 26, 92, H - 52);
    }
  }

  for (const p of portails) {
    const pulse = 1 + .08 * Math.sin(tGlobal * 4);
    cx.save(); cx.translate(p.x, p.y);
    cx.fillStyle = p.col + '33'; cx.beginPath(); cx.arc(0, 0, p.r * pulse, 0, 7); cx.fill();
    cx.strokeStyle = p.col; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(0, 0, p.r * .78 * pulse, 0, 7); cx.stroke();
    cx.font = '18px system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(p.ico, 0, -2);
    cx.font = '800 9px Outfit,system-ui,sans-serif'; cx.fillStyle = '#fff'; cx.fillText(p.label, 0, p.r * .95);
    cx.restore();
  }

  for (const n of npcs) {
    if (n.vue > 0 && !n.locked && n.cd <= 0) {
      cx.save(); cx.translate(n.x, n.y);
      const grad = cx.createRadialGradient(0, 0, 10, 0, 0, n.vue);
      grad.addColorStop(0, n.rev ? 'rgba(168,85,247,.32)' : 'rgba(230,57,70,.26)');
      grad.addColorStop(1, 'rgba(230,57,70,0)');
      cx.fillStyle = grad;
      cx.beginPath(); cx.moveTo(0, 0);
      const a0 = n.dir > 0 ? -0.45 : Math.PI - 0.45;
      cx.arc(0, 0, n.vue, a0, a0 + 0.9); cx.closePath(); cx.fill();
      cx.restore();
    }
  }

  for (const n of npcs) {
    const bob = Math.sin(tGlobal * 3.5 + n.x) * 2.5;
    const col = n.rev ? '#a855f7' : n.boss ? '#e63946' : n.img === 'bot' ? '#4ade80' : '#38bdf8';
    cx.globalAlpha = n.locked ? .45 : 1;
    drawAvatar(n.img, n.x, n.y + bob, n.boss ? 26 : 21, col, n.dir, 1, 1, 0, n.nom);
    cx.globalAlpha = 1;
    if (alerte && alerte.npc === n) {
      const sc = Math.min(1.25, .4 + alerte.t * 5);
      cx.save(); cx.translate(n.x, n.y - 38); cx.scale(sc, sc);
      cx.fillStyle = '#fff'; cx.strokeStyle = '#e63946'; cx.lineWidth = 3;
      cx.beginPath(); cx.roundRect(-14, -18, 28, 28, 8); cx.fill(); cx.stroke();
      cx.fillStyle = '#e63946'; cx.font = '900 20px Outfit,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText('!', 0, -4);
      cx.restore();
    }
  }

  if (Math.hypot(P.tx - P.x, P.ty - P.y) > 8) {
    cx.strokeStyle = 'rgba(255,209,102,.65)'; cx.lineWidth = 2;
    cx.beginPath(); cx.arc(P.tx, P.ty, 7 + Math.sin(tGlobal * 10) * 2, 0, 7); cx.stroke();
  }

  const step = Math.sin(P.marche * 14) * 2.5;
  drawAvatar('hero', P.x, P.y - Math.abs(step), 22, '#ffd166', P.face, 1 + Math.abs(step) * .02, 1 - Math.abs(step) * .02, 0, 'Toi');

  cx.fillStyle = 'rgba(255,183,208,.75)';
  for (let i = 0; i < 12; i++) {
    const px = ((i * 93 + tGlobal * (16 + i % 4 * 5)) % (W + 40)) - 20;
    const py = ((i * 57 + tGlobal * (12 + i % 3 * 4)) % (H + 20)) - 10;
    cx.save(); cx.translate(px, py); cx.rotate(tGlobal * 2 + i);
    cx.fillRect(-3, -1.5, 6, 3); cx.restore();
  }

  if (alerte && alerte.t > .62) {
    const u = (alerte.t - .62) / .28;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = '#0d091c';
    for (let i = 0; i < 6; i++) {
      const wBand = cv.width * u;
      cx.fillRect(i % 2 ? cv.width - wBand : 0, i * (cv.height / 6), wBand, cv.height / 6 + 1);
    }
  }
}

function dessinerBarrePv(x, y, w, nom, pv, max, col, sous = '') {
  cx.save();
  cx.fillStyle = 'rgba(13,9,28,.86)'; cx.strokeStyle = 'rgba(255,255,255,.18)'; cx.lineWidth = 1.5;
  cx.beginPath(); cx.roundRect(x, y, w, 40, 10); cx.fill(); cx.stroke();
  cx.font = '800 12px Outfit,system-ui,sans-serif'; cx.fillStyle = '#f5f0ff'; cx.textAlign = 'left';
  cx.fillText(nom, x + 10, y + 15);
  cx.font = '700 11px system-ui,sans-serif'; cx.fillStyle = '#ffd166'; cx.textAlign = 'right';
  cx.fillText(`${pv}/${max}`, x + w - 10, y + 15);
  cx.fillStyle = '#241a4a'; cx.beginPath(); cx.roundRect(x + 10, y + 23, w - 20, 9, 5); cx.fill();
  const ratio = clamp(pv / max, 0, 1);
  cx.fillStyle = ratio > .45 ? col : ratio > .2 ? '#fbbf24' : '#ef4444';
  if (ratio > 0) { cx.beginPath(); cx.roundRect(x + 10, y + 23, (w - 20) * ratio, 9, 5); cx.fill(); }
  if (sous) { cx.font = '700 10px system-ui,sans-serif'; cx.fillStyle = '#7dd3fc'; cx.textAlign = 'left'; cx.fillText(sous, x + 10, y + 51); }
  cx.restore();
}

function dessinerDuel() {
  if (duel.npc.temps) {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    const g = cx.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, '#f8fafc'); g.addColorStop(.55, '#e2e8f0'); g.addColorStop(1, '#cbd5e1');
    cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height);
  } else if (IMG.combat.complete && IMG.combat.naturalWidth) {
    drawCover(IMG.combat);
    cx.fillStyle = 'rgba(13,9,28,.24)'; cx.fillRect(0, 0, cv.width, cv.height);
  } else {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    const g = cx.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#140c30'); g.addColorStop(1, '#2b1448');
    cx.fillStyle = g; cx.fillRect(0, 0, cv.width, cv.height);
  }

  cx.setTransform(viewScale, 0, 0, viewScale, viewOx, viewOy);
  if (duel.npc.temps) {
    cx.strokeStyle = 'rgba(148,163,184,.35)'; cx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) { cx.beginPath(); cx.moveTo(W / 2 + i * 28, H * .56); cx.lineTo(W / 2 + i * 110, H); cx.stroke(); }
    for (let y = H * .56; y < H; y += 22) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
  }

  cx.fillStyle = duel.npc.temps ? 'rgba(56,189,248,.18)' : 'rgba(255,209,102,.18)';
  cx.beginPath(); cx.ellipse(W * .26, H * .79, 64, 18, 0, 0, 7); cx.fill();
  cx.beginPath(); cx.ellipse(W * .74, H * .54, 60, 16, 0, 0, 7); cx.fill();

  const jBreath = Math.sin(tGlobal * 3.4) * 3;
  const eBreath = Math.sin(tGlobal * 3.1 + 1.4) * 3;
  const jx = W * .26 + Math.sin(duel.jDash / .35 * Math.PI) * 90 + (duel.jHit > 0 ? Math.sin(tGlobal * 70) * 6 : 0);
  const ex = W * .74 - Math.sin(duel.eDash / .3 * Math.PI) * 80 + (duel.eHit > 0 ? Math.sin(tGlobal * 70) * 6 : 0);

  const eCol = duel.npc.rev ? '#a855f7' : duel.npc.boss ? '#e63946' : duel.npc.img === 'bot' ? '#4ade80' : '#38bdf8';
  drawAvatar(duel.npc.img, ex, H * .41 + eBreath, duel.npc.boss ? 54 : 46, eCol, 1, duel.eSx, duel.eSy, duel.eFlash);

  const souffle = duel.jPv <= duel.jMax * .3;
  const auraJ = duel.eveilTours > 0 ? 'rgba(255,209,102,.32)' : souffle ? 'rgba(239,68,68,.28)' : null;
  drawAvatar('hero', jx, H * .64 + jBreath, 52, '#ffd166', 1, duel.jSx, duel.jSy, duel.jFlash, '', auraJ);
  if (duel.bouclier) {
    cx.strokeStyle = '#38bdf8'; cx.lineWidth = 3;
    cx.beginPath(); cx.arc(jx, H * .64 + jBreath, 58 + Math.sin(tGlobal * 8) * 2, 0, 7); cx.stroke();
  }

  const sousJ = duel.eveilTours > 0 ? `🔥 Éveil (${duel.eveilTours}t)` : souffle ? '⚡ Dernier souffle (+6 dég)' : duel.bouclier ? '🛡️ Bouclier actif' : '';
  dessinerBarrePv(14, duel.npc.temps ? 46 : 42, 195, duel.npc.nom, duel.ePv, duel.eMax, '#e63946', duel.npc.rev ? '👻 Revanche · XP ×2' : '');
  dessinerBarrePv(W - 209, H - 54, 195, `Toi · Niv. ${niveauDe(S.xp)}`, duel.jPv, duel.jMax, '#4ade80', sousJ);
}

// ---------- Boucle principale ----------
let last = 0;
function boucle(ts) {
  requestAnimationFrame(boucle);
  const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
  redim();

  const gel = hitstop > 0 && !CALME.matches;
  if (gel) {
    hitstop = Math.max(0, hitstop - dt);
    shake = Math.max(0, shake - dt * .4);
  } else {
    tGlobal += dt;
    shake = Math.max(0, shake - dt * 1.6);
    flashEcran = Math.max(0, flashEcran - dt * 3.2);
    if (portalCd > 0) portalCd = Math.max(0, portalCd - dt);

    if (zone === 'temps' && mode === 'duel' && !modalOuverte()) {
      tempsT = Math.max(0, tempsT - dt);
      $('timeClock').textContent = Math.ceil(tempsT) + 's';
      $('timeHits').textContent = `${tempsKOs} KO`;
      if (tempsT <= 0) terminerSalleTemps();
    }

    if (mode === 'explore' && !modalOuverte()) {
      let vx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
      let vy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
      if (vx || vy) {
        const len = Math.hypot(vx, vy);
        P.x = clamp(P.x + (vx / len) * P.speed * dt, 26, W - 26);
        P.y = clamp(P.y + (vy / len) * P.speed * dt, 34, H - 26);
        P.tx = P.x; P.ty = P.y;
        if (vx) P.face = vx > 0 ? 1 : -1;
        P.marche += dt;
      } else {
        const dx = P.tx - P.x, dy = P.ty - P.y, d = Math.hypot(dx, dy);
        if (d > 4) {
          const step = Math.min(d, P.speed * dt);
          P.x += (dx / d) * step; P.y += (dy / d) * step;
          if (Math.abs(dx) > 2) P.face = dx > 0 ? 1 : -1;
          P.marche += dt;
        }
      }
      if (portalCd <= 0) {
        for (const p of portails) {
          if (Math.hypot(P.x - p.x, P.y - p.y) < p.r * .75) { portalCd = 0.8; p.fn(); break; }
        }
      }
      for (const n of npcs) {
        if (n.cd > 0) n.cd = Math.max(0, n.cd - dt);
        if (n.pat) {
          n.x += n.dir * 32 * dt;
          if (n.x < n.pat[0]) n.dir = 1;
          if (n.x > n.pat[1]) n.dir = -1;
        }
        const dist = Math.hypot(P.x - n.x, P.y - n.y);
        if (dist < 32 && n.cd <= 0) { declencherRencontre(n); break; }
        if (n.vue > 0 && !n.locked && n.cd <= 0 && dist < n.vue) {
          const devant = (P.x - n.x) * n.dir > 6 && Math.abs(P.y - n.y) < 30;
          if (devant) { declencherRencontre(n); break; }
        }
      }
    } else if (mode === 'alerte' && alerte) {
      alerte.t += dt;
      if (alerte.t > .25 && alerte.t < .65) {
        alerte.npc.x += (P.x - alerte.npc.x) * dt * 3;
        alerte.npc.y += (P.y - alerte.npc.y) * dt * 3;
      }
      if (alerte.t >= alerte.dur) {
        const cible = alerte.npc;
        cible.x = alerte.x0; cible.y = alerte.y0;
        lancerDuel(cible);
      }
    } else if (mode === 'duel' && duel) {
      duel.jDash = Math.max(0, duel.jDash - dt);
      duel.eDash = Math.max(0, duel.eDash - dt);
      duel.jHit = Math.max(0, duel.jHit - dt);
      duel.eHit = Math.max(0, duel.eHit - dt);
      duel.jFlash = Math.max(0, duel.jFlash - dt * 6);
      duel.eFlash = Math.max(0, duel.eFlash - dt * 6);
      duel.jSx += (1 - duel.jSx) * Math.min(1, dt * 12);
      duel.jSy += (1 - duel.jSy) * Math.min(1, dt * 12);
      duel.eSx += (1 - duel.eSx) * Math.min(1, dt * 12);
      duel.eSy += (1 - duel.eSy) * Math.min(1, dt * 12);
    }

    for (const f of fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; } }
    fx = fx.filter(f => f.t < f.vie);
    for (const t of txt) t.t += dt;
    txt = txt.filter(t => t.t < t.vie);
  }

  cx.save();
  if (mode === 'duel' && duel) dessinerDuel();
  else dessinerExplore();

  cx.setTransform(viewScale, 0, 0, viewScale, viewOx, viewOy);
  if (shake > 0 && !CALME.matches) cx.translate((Math.random() - .5) * shake * 22, (Math.random() - .5) * shake * 22);

  for (const f of fx) {
    const u = f.t / f.vie, a = 1 - u; cx.globalAlpha = a;
    if (f.k === 'p') { cx.fillStyle = f.col; cx.fillRect(f.x, f.y, f.z, f.z); }
    else if (f.k === 'onde') { cx.strokeStyle = f.col; cx.lineWidth = Math.max(1, 6 * a); cx.beginPath(); cx.arc(f.x, f.y, f.r * (.15 + .85 * u), 0, 7); cx.stroke(); }
    else if (f.k === 'slash') {
      cx.save(); cx.translate(f.x, f.y); cx.rotate(f.ang);
      cx.strokeStyle = f.col; cx.lineWidth = (f.fort ? 11 : 6) * a; cx.beginPath(); cx.arc(0, 0, (f.fort ? 56 : 38) * (.7 + .5 * u), -1.1, 1.1); cx.stroke();
      cx.strokeStyle = '#fff'; cx.lineWidth = 3 * a; cx.beginPath(); cx.arc(0, 0, (f.fort ? 60 : 40) * (.7 + .5 * u), -.95, .95); cx.stroke();
      cx.restore();
    }
  }
  cx.globalAlpha = 1;

  if (flashEcran > 0 && !CALME.matches) {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = `rgba(255,233,168,${(flashEcran * .32).toFixed(2)})`;
    cx.fillRect(0, 0, cv.width, cv.height);
    cx.setTransform(viewScale, 0, 0, viewScale, viewOx, viewOy);
  }

  cx.textAlign = 'center'; cx.font = '900 16px Outfit,system-ui,sans-serif';
  for (const t of txt) {
    const u = t.t / t.vie; cx.globalAlpha = clamp(1.5 - u * 1.5, 0, 1);
    const y = t.y - u * 34;
    cx.fillStyle = '#0d091c'; cx.fillText(t.s, t.x + 2, y + 2);
    cx.fillStyle = t.col; cx.fillText(t.s, t.x, y);
  }
  cx.globalAlpha = 1;
  cx.restore();
}

// ---------- Entrées (conversion exacte avec échelle uniforme) ----------
cv.addEventListener('pointerdown', ev => {
  if (mode !== 'explore' || modalOuverte()) return;
  const r = cv.getBoundingClientRect(), dpr = cv.width / r.width;
  const x = ((ev.clientX - r.left) * dpr - viewOx) / viewScale;
  const y = ((ev.clientY - r.top) * dpr - viewOy) / viewScale;
  const hitNpc = npcs.find(n => Math.hypot(n.x - x, n.y - y) < 32);
  if (hitNpc) { P.tx = hitNpc.x; P.ty = hitNpc.y; SFX.clic(); return; }
  P.tx = clamp(x, 26, W - 26); P.ty = clamp(y, 34, H - 26);
});
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (mode === 'duel' && duel && duel.etape === 'question') {
    const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
    if (m && !duel.masque.includes(+m[1] - 1)) repondreDuel(+m[1] - 1);
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });

$('btnStart').onclick = () => { $('mAccueil').hidden = true; SFX.clic(); allerZone('hub'); };
$('btnSon').onclick = () => { sonOn = !sonOn; try { localStorage.setItem('sdm-dojo-son', JSON.stringify(sonOn)); } catch {} majHud(); };

allerZone('hub');
requestAnimationFrame(boucle);
})();
