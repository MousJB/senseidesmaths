// Ninsū : duel de ninjas. Une question, 4 réponses : la bonne frappe, la mauvaise coûte une vie.
(function () {
  const $ = id => document.getElementById(id);
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const compter = n => window.SenseiFin?.compter(n);
  const fmt = n => n.toLocaleString('fr-FR');

  const CHAPS = [['tout', 'Tout'], ['derivation', 'Dérivation'], ['second-degre', 'Second degré'], ['suites', 'Suites'], ['probabilites', 'Probas']];
  const ADVERSAIRES = [
    { id: 'enka', nom: 'Enka', pv: 3 },
    { id: 'shiden', nom: 'Shiden', pv: 4 },
    { id: 'kaen', nom: 'Kaen', pv: 6 },
    { id: 'boss', nom: 'Kage, le maître', pv: 8 },
  ];
  const VIES = 3, TEMPS = { 1: 30, 2: 45 };

  // Bilan local partagé avec les Séries flash (localStorage « sdm-bilan », même format) :
  // une notion ratée reste à revoir jusqu'à 2 bonnes réponses d'affilée. Familles = flash/questions.js.
  const FAMILLES = {
    'derivation/cours': 'der-usuelles', valPoly: 'der-polynome', valRacine: 'der-nombre', valInverse: 'der-nombre', valCarre: 'der-regles',
    exprInverse: 'der-usuelles', tangente: 'der-tangente', produit: 'der-regles', quotient: 'der-regles', zerosDerivee: 'der-extremum',
    delta: 'sd-discriminant', nbSolutions: 'sd-nombre', sommet: 'sd-sommet', sommeProduit: 'sd-racines', racines: 'sd-racines',
    factoriser: 'sd-racines', inequation: 'sd-signe', autreRacine: 'sd-racines',
    termeArith: 'sui-arith', termeGeo: 'sui-geom', raison: 'sui-arith', recurrence: 'sui-recurrence', variation: 'sui-sens',
    sommeEntiers: 'sui-somme', sommeGeo: 'sui-somme-geom', explicite: 'sui-nature', sommeArith: 'sui-somme',
    intersection: 'pro-intersection', intersectionBarre: 'pro-intersection', conditionnelle: 'pro-conditionnelle', esperance: 'pro-esperance',
    totales: 'pro-totales', union: 'pro-reunion', independance: 'pro-independance',
  };
  function noterBilan(q, juste) {
    const fam = FAMILLES[q.modele] || FAMILLES[q.chap + '/' + q.modele];
    if (!fam) return;
    try {
      let b = JSON.parse(localStorage.getItem('sdm-bilan')); if (!b || !b.f) b = { f: {}, series: [] };
      const s = b.f[fam] || (b.f[fam] = { ok: 0, ko: 0, revoir: false, suite: 0 });
      if (juste) { s.ok++; s.suite++; if (s.suite >= 2) s.revoir = false; } else { s.ko++; s.suite = 0; s.revoir = true; }
      localStorage.setItem('sdm-bilan', JSON.stringify(b));
    } catch { /* navigation privée */ }
  }

  // hasard à graine : même graine = mêmes questions (défi entre amis)
  function graineDe(txt) { let h = 1779033703; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; return h >>> 0; }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const lire = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } };

  // ---------- défi reçu ----------
  const url = new URLSearchParams(location.search);
  let defi = null;
  if (url.get('defi')) {
    defi = { graine: url.get('defi').slice(0, 20), score: parseInt(url.get('s'), 10) || 0, ch: url.get('ch') };
    compter('jeu-defi-recu');
  }
  let chap = CHAPS.some(c => c[0] === defi?.ch) ? defi.ch : lire('ninsu-chap', 'tout');
  if (!CHAPS.some(c => c[0] === chap)) chap = 'tout';

  // ---------- accueil ----------
  function accueil() {
    Son.musique('menu');
    montrer('accueil');
    $('chaps').innerHTML = '';
    for (const [id, nom] of CHAPS) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = nom; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', id === chap);
      b.onclick = () => { chap = id; ecrire('ninsu-chap', id); Son.jouer('clic'); accueil(); };
      $('chaps').append(b);
    }
    const rec = +lire('ninsu-record-' + chap, 0);
    $('record').textContent = rec ? `Ton record : ${fmt(rec)} points` : '';
    if (defi) {
      $('defi').hidden = false;
      $('defi').innerHTML = `🎯 <b>Défi reçu</b> : mêmes questions, bats <b>${fmt(defi.score)}</b> points !`;
    }
  }

  function montrer(ecran) { for (const e of ['accueil', 'combat', 'fin']) $(e).hidden = e !== ecran; scrollTo(0, 0); }

  // ---------- partie ----------
  let P = null;
  function nouvellePartie() {
    P = { graine: defi ? defi.graine : Math.random().toString(36).slice(2, 8), chap, i: 0, duel: 0, pv: 0,
      vies: VIES, score: 0, serie: 0, meilleure: 0, justes: 0, total: 0, rates: {}, fini: false };
    compter('jeu-combat-commence');
    Son.musique('combat');
    montrer('combat');
    $('moi').classList.remove('eveil', 'ko', 'touche');
    entrerAdversaire();
  }

  const mult = () => (P.serie >= 7 ? 3 : P.serie >= 3 ? 2 : 1);

  function hud() {
    $('vies').innerHTML = Array.from({ length: VIES }, (_, k) => `<span class="${k < P.vies ? '' : 'perdue'}">❤️</span>`).join('');
    $('score').textContent = fmt(P.score);
    $('combo').textContent = mult() > 1 ? `×${mult()}` : '';
    const a = ADVERSAIRES[P.duel];
    $('duel').textContent = P.duel === 3 ? 'BOSS' : `DUEL ${P.duel + 1}/4`;
    $('adv-nom').textContent = a.nom;
    $('pv').innerHTML = Array.from({ length: a.pv }, (_, k) => `<i class="${k < P.pv ? '' : 'vide'}"></i>`).join('');
    const img = $('moi').querySelector('img'), eveil = mult() === 3;
    $('moi').classList.toggle('eveil', eveil);
    const voulu = eveil ? 'img/raiko-eveil.webp' : 'img/raiko.webp';
    if (!img.src.endsWith(voulu)) img.src = voulu;
  }

  async function entrerAdversaire() {
    const a = ADVERSAIRES[P.duel];
    P.pv = a.pv;
    const lui = $('lui'); lui.classList.remove('ko', 'touche'); lui.querySelector('img').src = `img/${a.id}.webp`;
    lui.classList.remove('entre'); void lui.offsetWidth; lui.classList.add('entre');
    hud();
    annoncer(P.duel === 3 ? 'BOSS !' : `DUEL ${P.duel + 1}`);
    await attendre(900);
    question();
  }

  function annoncer(txt) {
    const d = document.createElement('div'); d.className = 'annonce'; d.textContent = txt;
    $('arene').append(d); setTimeout(() => d.remove(), 1200);
  }

  function niveau() {
    const r = mulberry(graineDe(P.graine + '/n' + P.i))();
    return P.duel === 0 ? 1 : P.duel === 1 ? (r < 0.3 ? 2 : 1) : (r < 0.7 ? 2 : 1);
  }

  let Q = null, chrono = null, debut = 0, duree = 0, verrou = false;
  function question() {
    const niv = niveau();
    Q = Questions.tirer(P.chap, niv, mulberry(graineDe(P.graine + '/' + P.i + '/' + niv)));
    if (location.hostname === 'localhost') window.__bonne = Q.bonne; // pour les tests automatiques
    P.i++;
    $('tag').textContent = Q.nom.toUpperCase();
    $('enonce').innerHTML = Q.enonce.replace(/′\(/g, '′\u2060(');
    const zone = $('choix'); zone.innerHTML = '';
    zone.classList.toggle('long', Q.choix.some(c => c.length > 16));
    Q.choix.forEach((c, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.innerHTML = c; b.onclick = () => repondre(k);
      zone.append(b);
    });
    $('correction').hidden = true;
    verrou = false;
    duree = TEMPS[niv] * 1000; debut = performance.now();
    cancelAnimationFrame(chrono); tic();
  }

  function tic() {
    const reste = Math.max(0, 1 - (performance.now() - debut) / duree), barre = $('chrono');
    barre.style.transform = `scaleX(${reste})`;
    barre.classList.toggle('urgent', reste < 0.25);
    if (reste <= 0) return repondre(-1);
    chrono = requestAnimationFrame(tic);
  }

  function degat(cote, txt, mal) {
    const d = document.createElement('div'); d.className = 'degat' + (mal ? ' mal' : ''); d.textContent = txt;
    d.style[cote] = '18%'; $('arene').append(d); setTimeout(() => d.remove(), 800);
  }

  async function frapper(qui, cible, sens) {
    $(qui).classList.add(sens); await attendre(130);
    $(cible).classList.remove('touche'); void $(cible).offsetWidth; $(cible).classList.add('touche');
    $(qui).classList.remove(sens);
  }

  async function repondre(k) {
    if (verrou) return; verrou = true;
    cancelAnimationFrame(chrono);
    const boutons = [...$('choix').children];
    boutons.forEach(b => (b.disabled = true));
    P.total++;
    noterBilan(Q, k === Q.bonne);
    if (k === Q.bonne) {
      boutons[k].classList.add('bon');
      P.serie++; P.justes++; P.meilleure = Math.max(P.meilleure, P.serie);
      const m = mult(), bonus = Math.round(50 * Math.max(0, 1 - (performance.now() - debut) / duree));
      if (P.serie === 3 || P.serie === 7) { Son.jouer('eveil'); $('combo').classList.add('pop'); setTimeout(() => $('combo').classList.remove('pop'), 200); }
      P.score += 100 * m + bonus;
      Son.jouer('juste'); Son.jouer('coup');
      await frapper('moi', 'lui', 'frappe-d');
      if (m > 1) { $('arene').classList.remove('secousse'); void $('arene').offsetWidth; $('arene').classList.add('secousse'); }
      degat('right', m > 1 ? `−${Math.min(m, P.pv)} ×${m}` : '−1');
      P.pv = Math.max(0, P.pv - m);
      hud();
      if (P.pv === 0) return adversaireKO();
      await attendre(650);
      question();
    } else {
      if (k >= 0) boutons[k].classList.add('mauvais');
      boutons[Q.bonne].classList.add('bon');
      P.serie = 0; P.vies--;
      P.rates[Q.chap] = (P.rates[Q.chap] || 0) + 1;
      Son.jouer('faux'); Son.jouer('contre');
      await frapper('lui', 'moi', 'frappe-g');
      degat('left', '−❤️', true);
      hud();
      $('corr-texte').innerHTML = `${k < 0 ? '⏱️ Temps écoulé. ' : ''}Réponse : <b>${Q.choix[Q.bonne]}</b><br>${Q.correction}`;
      $('correction').hidden = false;
      $('continuer').textContent = P.vies ? 'CONTINUER' : 'VOIR MON SCORE';
      $('continuer').focus({ preventScroll: true });
      $('correction').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  $('continuer').onclick = () => {
    Son.jouer('clic');
    if (P.vies <= 0) { Son.jouer('ko'); $('moi').classList.add('ko'); return setTimeout(() => fin(false), 700); }
    question();
  };

  async function adversaireKO() {
    Son.jouer('ko');
    $('lui').classList.add('ko');
    annoncer('K.O. !');
    P.score += 200;
    await attendre(1300);
    if (P.duel === ADVERSAIRES.length - 1) return fin(true);
    P.duel++;
    entrerAdversaire();
  }

  // ---------- fin ----------
  function fin(victoire) {
    if (P.fini) return; P.fini = true;
    if (victoire) P.score += 300 * P.vies;
    compter('jeu-combat-fini');
    Son.musique('menu'); Son.jouer(victoire ? 'victoire' : 'defaite');
    montrer('fin');
    const battus = P.duel + (victoire ? 1 : 0);
    $('fin-titre').textContent = victoire ? 'VICTOIRE !' : 'K.O.';
    $('fin-img').src = victoire ? 'img/raiko-eveil.webp' : `img/${ADVERSAIRES[P.duel].id}.webp`;
    $('fin-img').style.transform = victoire ? 'scaleX(-1)' : '';
    $('fin-score').textContent = fmt(P.score);
    $('fin-stats').innerHTML = `${battus}/4 ninjas battus · ${P.justes}/${P.total} bonnes réponses · meilleure série ${P.meilleure}`;
    const cle = 'ninsu-record-' + P.chap, ancien = +lire(cle, 0);
    if (P.score > ancien) { ecrire(cle, P.score); if (ancien) $('fin-stats').innerHTML += '<br>🏆 <b>Nouveau record !</b>'; }
    const fd = $('fin-defi');
    fd.hidden = !defi;
    if (defi) fd.textContent = P.score > defi.score ? `🎯 Défi réussi : tu bats ${fmt(defi.score)} points !` : `🎯 Défi raté de ${fmt(defi.score - P.score + 1)} points. Rejoue les mêmes questions !`;
    $('partager').textContent = '⚔️ Défier un ami';
    const bloc = $('fin-bloc'); bloc.innerHTML = '';
    try { const b = window.SenseiFin?.bloc({ jeu: 'ninsu', rates: P.rates }); if (b) bloc.append(b); } catch { /* fin.js absent */ }
  }

  $('rejouer').onclick = () => { compter('jeu-rejouer'); nouvellePartie(); };
  $('menu').onclick = () => { defi = null; $('defi').hidden = true; history.replaceState(null, '', location.pathname); accueil(); };
  $('jouer').onclick = () => { Son.jouer('clic'); nouvellePartie(); };
  $('partager').onclick = async () => {
    const lien = `https://senseidesmaths.com/jeu/?defi=${P.graine}&ch=${P.chap}&s=${P.score}`;
    const texte = `⚔️ Ninsū : ${fmt(P.score)} points en maths de Première. Mêmes questions pour toi : tu me bats ?`;
    compter('jeu-defi-partage');
    try {
      if (navigator.share) return await navigator.share({ title: 'Ninsū', text: texte, url: lien });
    } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${texte} ${lien}`); $('partager').textContent = '✅ Lien copié, envoie-le !'; }
    catch { prompt('Copie ce lien :', lien); }
  };

  // clavier : 1-4 ou A-D pour répondre, Entrée pour continuer
  document.addEventListener('keydown', e => {
    if ($('combat').hidden) return;
    if (!$('correction').hidden && e.key === 'Enter') { e.preventDefault(); return $('continuer').click(); }
    const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
    if (k >= 0 && !verrou) $('choix').children[k]?.click();
  });

  // son
  const majSon = () => ($('son').textContent = Son.muet ? '🔇' : '🔊');
  $('son').onclick = () => { Son.basculer(); majSon(); };
  majSon();

  // précharge les images du combat
  for (const a of ADVERSAIRES) new Image().src = `img/${a.id}.webp`;
  new Image().src = 'img/raiko-eveil.webp';

  accueil();
})();
