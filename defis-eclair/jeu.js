// Défis éclair : contre-la-montre (avec duel par lien), memory des dérivées, puzzle de nuit.
(function () {
  'use strict';
  const { CHAPITRES } = window.SenseiQuestions, D = window.DefisDonnees;
  const $ = (id) => document.getElementById(id);
  const NOM = { tout: 'Tout le programme', ...Object.fromEntries(CHAPITRES.map((c) => [c.id, c.nom])) };
  const compter = (nom) => window.SenseiFin?.compter(nom);
  const virgule = (x) => String(x).replace('.', ',');
  const s = (n) => (n > 1 ? 's' : '');

  // ---------- écriture des maths : ^{…}, _{…}, [[a||b]], vecteurs, sans innerHTML ----------
  // u⃗ : la police du site n'a pas la flèche combinante (U+20D7), elle est dessinée en CSS (.vec)
  function rendre(el, texte) {
    const re = /\[\[(.*?)\|\|(.*?)\]\]|([\^_])\{([^}]*)\}|([A-Z]{2}|.)\u20d7/gu; let i = 0, m;
    while ((m = re.exec(texte))) {
      if (m.index > i) el.append(texte.slice(i, m.index));
      if (m[5]) { const v = document.createElement('span'); v.className = /^[A-Z]/.test(m[5]) ? 'vec maj' : 'vec'; v.textContent = m[5]; el.append(v); }
      else if (m[3]) el.append(creer(m[3] === '^' ? 'sup' : 'sub', '', m[4]));
      else { const f = creer('span', 'frac'); f.append(creer('span', '', m[1]), creer('span', 'cache', ' sur '), creer('span', '', m[2])); el.append(f); }
      i = re.lastIndex;
    }
    if (i < texte.length) el.append(texte.slice(i));
    return el;
  }
  function creer(balise, classe, texte) {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte != null) rendre(e, String(texte));
    return e;
  }

  // ---------- mémoire locale ----------
  const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) || defaut; } catch (e) { return defaut; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
  const memo = Object.assign({ records: {}, courses: {}, memory: {}, decors: [], son: true, pseudo: '' }, lire('sdm-defis', {}));
  const sauver = () => ecrire('sdm-defis', memo);
  // bilan commun du site (même format que les Séries flash)
  function noter(famille, juste) {
    const b = lire('sdm-bilan', null), bilan = b && b.f ? b : { f: {}, series: [] };
    const f = bilan.f[famille] || (bilan.f[famille] = { ok: 0, ko: 0, revoir: false, suite: 0 });
    if (juste) { f.ok++; f.suite++; if (f.suite >= 2) f.revoir = false; } else { f.ko++; f.suite = 0; f.revoir = true; }
    ecrire('sdm-bilan', bilan);
  }

  // ---------- son ----------
  let audio;
  function note(freqs, duree = .09, type = 'triangle') {
    if (!memo.son) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      freqs.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * duree;
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + duree * 1.6);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + duree * 1.7);
      });
    } catch (e) { /* pas de son */ }
  }
  const sonOk = () => note([660, 990]), sonKo = () => note([196, 147], .12, 'sawtooth'), sonFin = () => note([523, 659, 784, 1047], .11);
  const majSon = () => { $('son').textContent = memo.son ? 'Couper le son' : 'Remettre le son'; };
  $('son').onclick = () => { memo.son = !memo.son; sauver(); majSon(); if (memo.son) sonOk(); };

  // ---------- écrans ----------
  const ECRANS = ['accueil', 'reglages', 'course', 'memory', 'puzzle', 'fin'];
  let C = null;    // course en cours
  let defi = null; // { graine, chap, duree, empreinte, reponses, nom, recu } : série préparée ou reçue par lien
  let minuteries = [], rejouer = null, partager = null, repondre = null;
  const plusTard = (f, ms) => minuteries.push(setTimeout(f, ms));
  function montrer(nom) {
    minuteries.forEach(clearTimeout); minuteries = []; repondre = null;
    if (C) clearInterval(C.horloge);
    C = null;
    for (const e of ECRANS) $('e-' + e).hidden = e !== nom;
    $('quitter').hidden = nom === 'accueil'; $('retourSite').hidden = nom !== 'accueil';
    $('depart').hidden = true; $('bulle').textContent = ''; $('lienManuel').hidden = true;
    window.scrollTo(0, 0);
    if (nom !== 'accueil' && !history.state) { // pour que « Précédent » revienne à l'accueil
      const ici = location.href;
      history.replaceState(null, '', location.pathname + location.search);
      history.pushState({ jeu: 1 }, '', ici);
    }
  }
  const oublierLien = () => { if (location.hash) history.replaceState(history.state, '', location.pathname + location.search); };
  function accueil() {
    defi = null; oublierLien(); montrer('accueil');
    const r = Object.values(memo.records).sort((a, b) => -D.comparer(a, b))[0];
    $('r-course').textContent = r ? `Ton record : ${r.score}/10 en ${virgule(r.temps)} s` : '';
    const m = Object.values(memo.memory);
    $('r-memory').textContent = m.length ? `Ton record : ${Math.min(...m)} coups pour 6 paires` : '';
    $('r-puzzle').textContent = memo.decors.length ? `${memo.decors.length} décor${s(memo.decors.length)} sur ${D.DECORS.length}` : '';
  }
  $('quitter').onclick = $('menu').onclick = () => (history.state ? history.back() : accueil());
  window.addEventListener('popstate', () => { if (!history.state && !location.hash) accueil(); });
  document.querySelectorAll('[data-va]').forEach((b) => { b.onclick = () => ({ reglages, memory, puzzle: () => puzzle() })[b.dataset.va](); });

  // QCM commun : affiche q dans zone, appelle suite(juste, verdict) dès la réponse
  function poser(zone, q, suite) {
    zone.replaceChildren(); zone.classList.remove('juste', 'rate');
    const boite = creer('div', 'choix'), verdict = creer('p', 'verdict');
    verdict.setAttribute('role', 'status');
    const boutons = q.choix.map((c, i) => { const b = creer('button', '', c); b.type = 'button'; b.onclick = () => choisir(i); boite.append(b); return b; });
    zone.append(creer('p', 'question', q.q), boite, verdict);
    function choisir(i) {
      if (repondre !== choisir) return;
      repondre = null;
      const juste = i === q.bonne;
      boutons.forEach((b, j) => { b.disabled = true; if (j === q.bonne) b.classList.add('ok'); else if (j === i) b.classList.add('ko'); });
      zone.classList.add(juste ? 'juste' : 'rate'); (juste ? sonOk : sonKo)(); noter(q.famille, juste);
      suite(juste, verdict);
    }
    repondre = choisir;
  }
  document.addEventListener('keydown', (e) => {
    const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code) || /^([1-4])$/.exec(e.key); // AZERTY : la touche 1 donne « & »
    if (repondre && !e.repeat && n && !e.ctrlKey && !e.altKey && !e.metaKey && !/^(INPUT|SELECT)$/.test(e.target.tagName)) repondre(+n[1] - 1);
  });

  // ---------- 1. contre-la-montre ----------
  const cle = (d) => [d.graine.toString(36), d.chap, d.duree].join('.');
  const nouvelleGraine = () => (Math.random() * 4294967295) >>> 0;
  const dureeChoisie = () => +document.querySelector('[name=duree]:checked').value;
  for (const id of ['chapCourse', 'chapPuzzle']) {
    for (const c of ['tout', ...CHAPITRES.map((x) => x.id)]) { const o = creer('option', '', NOM[c]); o.value = c; $(id).append(o); }
  }
  { // chapitre demandé par l'adresse (accueil du site : ?chap=derivation)
    const c = new URLSearchParams(location.search).get('chap');
    if (CHAPITRES.some((x) => x.id === c)) $('chapCourse').value = $('chapPuzzle').value = c;
  }

  function reglages() {
    montrer('reglages');
    const recu = !!(defi && defi.recu);
    $('reg-course').hidden = $('serieVierge').hidden = $('reg-aide').hidden = recu;
    $('reg-titre').textContent = !recu ? 'Contre-la-montre' : defi.reponses ? `${defi.nom || 'Un ami'} te défie` : 'Série de groupe';
    const b = recu && defi.reponses && D.bilan(defi.reponses, defi.duree);
    $('reg-intro').textContent = !recu ? '10 questions à faire de tête. La mèche s\'arrête pendant les corrections.'
      : `${NOM[defi.chap]}, 10 questions en ${defi.duree} secondes. ` + (b ? `Score à battre : ${b.score}/10 en ${virgule(b.temps)} s. Tu verras ses réponses tomber pendant ta course.` : 'Tout le monde a les mêmes questions : attendez-vous avant de partir.');
  }
  $('partir').onclick = () => {
    if (!defi) defi = { graine: nouvelleGraine(), chap: $('chapCourse').value, duree: dureeChoisie(), reponses: null };
    course(defi);
  };
  const changerReglage = () => { if (defi && !defi.recu) defi = null; };
  $('chapCourse').onchange = changerReglage;
  document.querySelectorAll('[name=duree]').forEach((r) => { r.onchange = changerReglage; });
  $('serieVierge').onclick = () => {
    const d = { graine: nouvelleGraine(), chap: $('chapCourse').value, duree: dureeChoisie() };
    d.empreinte = D.empreinte(D.serie(d.graine, d.chap)); defi = { ...d, reponses: null };
    compter('defis-lien-groupe');
    envoyer(`Contre-la-montre de maths : ${NOM[d.chap]}, 10 questions en ${d.duree} secondes. Même série pour tous :`, lien(d), 'Lien copié. « Allumer la mèche » lance cette même série.');
  };

  function course(d) {
    montrer('course');
    const qs = d.recu ? D.serieDuel(d) : D.serie(d.graine, d.chap); d.empreinte = D.empreinte(qs);
    C = { d, qs, i: 0, reponses: [], ecoule: 0, depuis: null };
    for (const id of ['pisteMoi', 'pisteRival']) $(id).replaceChildren(...qs.map(() => creer('li')));
    $('ligneRival').hidden = !d.reponses; $('nomRival').textContent = d.nom || 'Ami';
    $('zoneCourse').replaceChildren(); dessinerMeche();
    ['3', '2', '1'].forEach((t, i) => plusTard(() => { $('depart').hidden = false; $('depart').textContent = t; note([330]); }, i * 600));
    plusTard(() => {
      $('depart').hidden = true; note([660], .2); compter('defis-course');
      C.horloge = setInterval(tic, 100); question();
    }, 1800);
  }
  const temps = () => C.ecoule + (C.depuis === null ? 0 : (performance.now() - C.depuis) / 1000);
  function question() {
    C.depuis = performance.now();
    $('pisteMoi').children[C.i].className = 'ici';
    poser($('zoneCourse'), C.qs[C.i], (juste, verdict) => {
      const t = Math.min(C.d.duree, Math.round(temps() * 10) / 10);
      C.ecoule = t; C.depuis = null; C.reponses.push({ ok: juste, t });
      $('pisteMoi').children[C.i].className = juste ? 'ok' : 'ko';
      if (!juste) verdict.textContent = 'La bonne réponse est en vert.';
      C.i++;
      plusTard(() => (C.i < 10 && C.ecoule < C.d.duree ? question() : finCourse()), juste ? 350 : 1500);
    });
  }
  function dessinerMeche() {
    const t = temps(), reste = Math.max(0, C.d.duree - t);
    $('corde').style.width = 100 * reste / C.d.duree + '%'; $('secondes').textContent = Math.ceil(reste);
    $('meche').classList.toggle('chaud', reste <= 10);
    (C.d.reponses || []).forEach((r, i) => { if (t >= r.t) $('pisteRival').children[i].className = r.ok ? 'ok' : 'ko'; });
    return reste;
  }
  function tic() {
    if (dessinerMeche() > 0 || C.depuis === null) return;
    repondre = null; C.depuis = null; C.ecoule = C.d.duree; clearInterval(C.horloge); sonKo();
    $('zoneCourse').querySelectorAll('button').forEach((b) => { b.disabled = true; });
    $('zoneCourse').querySelector('.verdict').textContent = 'La mèche a brûlé.';
    plusTard(finCourse, 1200);
  }
  function finCourse() {
    const { d, qs, reponses } = C, b = D.bilan(reponses, d.duree);
    memo.courses[cle(d)] = reponses;
    const vieux = Object.keys(memo.courses);
    vieux.slice(0, Math.max(0, vieux.length - 30)).forEach((k) => delete memo.courses[k]);
    const k = d.chap + '.' + d.duree, record = b.score > 0 && (!memo.records[k] || D.comparer(b, memo.records[k]) > 0);
    if (record) memo.records[k] = b;
    sauver(); compter('defis-course-fin'); sonFin();
    resultat(d, reponses, qs, record);
  }
  // Écran de fin d'une course (aussi quand on rouvre un lien dont la série est déjà jouée)
  function resultat(d, reponses, qs, record) {
    montrer('fin');
    const b = D.bilan(reponses, d.duree), corps = creer('div', 'scores');
    const ligne = (nom, x, gagne) => {
      const l = creer('p', gagne ? 'score gagne' : 'score');
      l.append(creer('span', '', nom), creer('b', '', `${x.score}/10`), creer('small', '', `${virgule(x.temps)} s`));
      return l;
    };
    let titre = b.score === 10 ? 'Sans faute' : b.score >= 6 ? 'Belle course' : 'Série terminée';
    let texte = `${NOM[d.chap]}, ${d.duree} secondes.` + (record ? ' C\'est ton record.' : '');
    if (d.reponses) {
      const r = D.bilan(d.reponses, d.duree), v = D.comparer(b, r), nom = d.nom || 'Ton ami';
      titre = v > 0 ? 'Tu gagnes le duel' : v < 0 ? `${nom} gagne le duel` : 'Égalité parfaite';
      texte = b.score === r.score && v ? 'Même score : le temps fait la différence.' : v < 0 ? 'Prends ta revanche sur une nouvelle série.' : 'Renvoie ton résultat pour le prouver.';
      corps.append(ligne('Toi', b, v > 0), ligne(nom, r, v < 0));
    } else corps.append(ligne('Toi', b, false));
    $('finTitre').textContent = titre; $('finTexte').textContent = texte; $('finCorps').replaceChildren(corps);

    $('partage').hidden = false; $('pseudo').value = memo.pseudo;
    $('defier').textContent = d.reponses ? 'Renvoyer mon résultat' : 'Défier un ami';
    partager = () => {
      memo.pseudo = propre($('pseudo').value); sauver(); compter('defis-defier');
      envoyer(`J'ai fait ${b.score}/10 en ${virgule(b.temps)} s au contre-la-montre de maths. Mêmes questions, à toi :`, lien({ ...d, reponses }, memo.pseudo));
    };
    $('rejouer').textContent = d.reponses ? 'Revanche, nouvelle série' : 'Nouvelle série';
    rejouer = () => { oublierLien(); defi = { graine: nouvelleGraine(), chap: d.chap, duree: d.duree, reponses: null }; course(defi); };
    finir(qs.slice(0, reponses.length).filter((q, i) => !reponses[i].ok));
  }
  // corrections, puis bloc commun du site
  function finir(rates) {
    const det = $('finDetails'); det.replaceChildren();
    if (rates.length) {
      det.append(creer('h3', '', 'À revoir'));
      for (const q of rates) {
        const a = creer('div', 'correction');
        a.append(creer('p', '', q.q), creer('p', 'rep', q.choix[q.bonne]), creer('p', 'expl', q.expl)); det.append(a);
      }
    }
    const parChap = {};
    for (const q of rates) parChap[q.chap] = (parChap[q.chap] || 0) + 1;
    $('finSite').replaceChildren();
    if (window.SenseiFin) $('finSite').append(window.SenseiFin.bloc({ jeu: 'defis', rates: parChap }));
    $('finTitre').focus({ preventScroll: true });
  }
  $('rejouer').onclick = () => rejouer && rejouer();
  $('defier').onclick = () => partager && partager();

  // ---------- liens de duel : tout est après le #, donc jamais envoyé à un serveur ----------
  const propre = (t) => String(t).replace(/[^\p{L}\p{N} _.'’-]/gu, '').trim().slice(0, 14);
  const lien = (d, nom) => location.href.split('#')[0] + '#d=' + D.coder(d) + (nom ? '&n=' + encodeURIComponent(nom) : '');
  async function envoyer(texte, url, copie = 'Lien copié. Colle-le dans un message.') {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: 'Défis éclair', text: texte, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(texte + ' ' + url); bulle(copie); }
    catch (e) { $('lienTexte').value = url; $('lienManuel').hidden = false; $('lienTexte').focus(); $('lienTexte').select(); }
  }
  $('fermerLien').onclick = () => { $('lienManuel').hidden = true; };
  let finBulle;
  function bulle(t) { $('bulle').textContent = t; clearTimeout(finBulle); finBulle = setTimeout(() => { $('bulle').textContent = ''; }, 5000); }
  function ouvrirLien() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.has('d')) return false;
    const d = D.decoder(p.get('d')), qs = D.serieDuel(d);
    if (!qs) {
      accueil();
      bulle(d ? 'Les questions ont changé depuis ce défi. Lance une nouvelle série et renvoie-la.' : 'Ce lien de défi est incomplet. Demande qu\'on te le renvoie.');
      return true;
    }
    d.recu = true; d.nom = propre(p.get('n') || ''); defi = d; compter('defis-lien-ouvert');
    const deja = memo.courses[cle(d)];
    if (!deja) reglages();
    else if (d.reponses && ((d.nom && d.nom !== memo.pseudo) || D.coder({ ...d, reponses: deja }) !== D.coder(d))) resultat(d, deja, qs, false);
    else resultat({ ...d, reponses: null }, deja, qs, false); // mon propre lien
    return true;
  }
  window.addEventListener('hashchange', ouvrirLien);

  // ---------- 2. memory : le dos des cartes dit si c'est f ou f′ ----------
  function memory() {
    montrer('memory'); compter('defis-memory');
    const niv = +document.querySelector('[name=nivMemory]:checked').value;
    const paires = D.melange(D.PAIRES.filter((p) => p.niv === niv)).slice(0, 6);
    const cartes = D.melange(paires.flatMap((p) => [{ p, type: 'f' }, { p, type: 'd' }]));
    let ouverte = null, bloque = false, coups = 0, trouvees = 0;
    const etat = (t) => $('etatMemory').replaceChildren(t);
    const cacher = (c) => {
      c.vue = false; c.b.className = 'carte ' + c.type; c.b.replaceChildren(creer('span', 'dos', c.type === 'f' ? 'f' : 'f′'));
      c.b.setAttribute('aria-label', `Carte ${cartes.indexOf(c) + 1}, ${c.type === 'f' ? 'fonction' : 'dérivée'}, cachée`);
    };
    const devoiler = (c) => {
      c.vue = true; c.b.className = `carte ${c.type} vue`; c.b.removeAttribute('aria-label');
      c.b.replaceChildren(creer('small', '', c.type === 'f' ? 'f(x)' : 'f′(x)'), creer('span', 'formule', c.type === 'f' ? c.p.f : c.p.d));
    };
    function toucher(c) {
      if (bloque || c.vue) return;
      if (ouverte && ouverte.type === c.type) { etat(c.type === 'f' ? 'Cherche maintenant une carte f′.' : 'Cherche maintenant une carte f.'); return; }
      devoiler(c); note([440]);
      if (!ouverte) { ouverte = c; return; }
      const a = ouverte; ouverte = null; coups++;
      if (a.p === c.p) {
        trouvees++; sonOk(); for (const x of [a, c]) { x.b.classList.add('trouvee'); x.b.tabIndex = -1; }
        etat(creer('span', '', `Oui : si f(x) = ${c.p.f}, alors f′(x) = ${c.p.d}.`));
        if (trouvees === 6) plusTard(() => finMemory(paires, coups, niv), 1400);
      } else {
        bloque = true; sonKo(); for (const x of [a, c]) x.b.classList.add('non');
        etat('Ces deux cartes ne vont pas ensemble.');
        plusTard(() => { cacher(a); cacher(c); bloque = false; }, 1500);
      }
    }
    etat('Retourne une carte f et une carte f′.');
    $('cartes').replaceChildren(...cartes.map((c) => { c.b = creer('button'); c.b.type = 'button'; cacher(c); c.b.onclick = () => toucher(c); return c.b; }));
  }
  document.querySelectorAll('[name=nivMemory]').forEach((r) => { r.onchange = memory; });
  function finMemory(paires, coups, niv) {
    const record = !memo.memory[niv] || coups < memo.memory[niv];
    if (record) memo.memory[niv] = coups;
    sauver(); montrer('fin'); sonFin(); compter('defis-memory-fin');
    $('finTitre').textContent = 'Les 6 paires sont réunies';
    $('finTexte').textContent = `${coups} coups` + (record ? ', ton record sur ce niveau.' : `. Ton record : ${memo.memory[niv]} coups.`);
    const t = creer('table', 'formules'), rang = (b, x, y) => { const l = creer('tr'); l.append(creer(b, '', x), creer(b, '', y)); t.append(l); };
    rang('th', 'f(x)', 'f′(x)'); for (const p of paires) rang('td', p.f, p.d);
    $('finCorps').replaceChildren(t); $('partage').hidden = true;
    $('rejouer').textContent = 'Nouvelles cartes'; rejouer = memory; finir([]);
  }

  // ---------- 3. puzzle : 9 morceaux, une question par morceau ----------
  function puzzle() {
    montrer('puzzle'); compter('defis-puzzle');
    const decor = D.DECORS.find((d) => !memo.decors.includes(d.id)) || D.melange(D.DECORS)[0];
    const familles = D.famillesDe($('chapPuzzle').value, false), rates = [], vues = new Set();
    let reste = 9, occupe = false, pile = [];
    const prendre = () => {
      for (let k = 0; ; k++) {
        if (!pile.length) pile = D.tirer(familles, 10);
        const q = pile.pop();
        if (!vues.has(q.q) || k > 40) { vues.add(q.q); return q; }
      }
    };
    const zone = $('zonePuzzle'), attendre = (t) => { zone.classList.remove('juste', 'rate'); zone.replaceChildren(creer('p', 'question', t)); };
    $('image').style.backgroundImage = `url(images/${decor.id}.webp)`;
    attendre('Choisis un morceau à dévoiler.');
    $('image').replaceChildren(...Array.from({ length: 9 }, (_, i) => {
      const b = creer('button', 'morceau'); b.type = 'button'; b.setAttribute('aria-label', `Morceau ${i + 1}`);
      b.onclick = () => {
        if (occupe || b.classList.contains('vu')) return;
        occupe = true; b.classList.remove('fendu'); b.classList.add('actif');
        const q = prendre();
        poser(zone, q, (juste, verdict) => {
          b.classList.remove('actif');
          if (juste) {
            b.classList.add('vu'); b.tabIndex = -1; b.setAttribute('aria-label', `Morceau ${i + 1}, dévoilé`); reste--;
            plusTard(() => {
              occupe = false;
              if (reste) attendre(`Encore ${reste} morceau${reste > 1 ? 'x' : ''}. Choisis le suivant.`); else finPuzzle(decor, rates);
            }, 700);
          } else {
            rates.push(q); b.classList.add('fendu'); rendre(verdict, q.expl);
            const suite = creer('button', 'btn', 'J\'ai compris'); suite.type = 'button';
            suite.onclick = () => { occupe = false; attendre('Choisis un morceau. Celui que tu as raté aura une autre question.'); };
            zone.append(suite); suite.focus({ preventScroll: true }); suite.scrollIntoView({ block: 'nearest' });
          }
        });
        if (zone.getBoundingClientRect().bottom > innerHeight) zone.scrollIntoView({ block: 'end' });
      };
      return b;
    }));
  }
  $('chapPuzzle').onchange = puzzle;
  function finPuzzle(decor, rates) {
    if (!memo.decors.includes(decor.id)) memo.decors.push(decor.id);
    sauver(); montrer('fin'); sonFin(); compter('defis-puzzle-fin');
    $('finTitre').textContent = decor.nom;
    $('finTexte').textContent = (rates.length ? `${rates.length} erreur${s(rates.length)} en chemin. ` : 'Aucune erreur. ') + `Ta collection : ${memo.decors.length} décor${s(memo.decors.length)} sur ${D.DECORS.length}.`;
    const i = creer('img', 'decor'); i.src = `images/${decor.id}.webp`; i.alt = decor.nom; i.width = 832; i.height = 622;
    $('finCorps').replaceChildren(i); $('partage').hidden = true;
    $('rejouer').textContent = 'Décor suivant'; rejouer = puzzle; finir(rates);
  }

  majSon();
  if (!ouvrirLien()) accueil();
})();
