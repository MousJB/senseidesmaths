// L'Écho des Inconnues : interface (pixel art, une partie = une « nuit » de 3 lanternes).
// Loi de Hick : une seule action principale par écran, 4 réponses max, triées dans l'ordre.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const E = window.Echo;
  const CHRONO = 30; // secondes pour le bonus de vitesse (on ne perd pas si le temps passe)

  // ---------- sprites pixel ----------
  const NINJA = ['...kkkk...', '.kkbbbbkk.', 'kbbbbbbbbk', 'khhhhhhhhk', 'kbskssksbk', 'kbssssssbk', 'kbbbbbbbbk', '.kkbbbbkk.', '..kbbbbk..', '.kbbhhbbk.', 'kbbbbbbbbk', 'kkkkkkkkkk'];
  const RENARD = ['k........k', 'kk......kk', 'kok....kok', 'koookkoook', 'kooooooook', 'kokooookok', 'kowwwwwwok', '.kwwkkwwk.', '..kwwwwk..', '.kooooook.', 'koooowooook'.slice(0, 10), 'kkkkkkkkkk'];
  const PERSOS = {
    prudente: { nom: 'Prudente', trait: 'toujours vraie', pal: { k: '#0d0a1c', b: '#2a3d66', h: '#3ecf8e', s: '#f1c9a0' } },
    fonceur: { nom: 'Fonceur', trait: 'souvent juste', pal: { k: '#0d0a1c', b: '#5a2424', h: '#ff5a4e', s: '#e8b48a' } },
    reveur: { nom: 'Rêveur', trait: 'dans la lune', pal: { k: '#0d0a1c', b: '#33285a', h: '#b48cff', s: '#f6d2b0' } },
    renard: { nom: 'Renard', trait: 'farceur', fox: true, pal: { k: '#0d0a1c', o: '#ff9a3c', w: '#fff3e0' } },
  };
  function sprite(qui) {
    const p = PERSOS[qui], carte = p.fox ? RENARD : NINJA, c = document.createElement('canvas');
    c.width = 10; c.height = 12; const g = c.getContext('2d');
    carte.forEach((ligne, y) => [...ligne].forEach((ch, x) => { if (p.pal[ch]) { g.fillStyle = p.pal[ch]; g.fillRect(x, y, 1, 1); } }));
    return c;
  }

  // ---------- son ----------
  let ctx = null, muet = localStorage.getItem('echo-muet') === '1';
  function bip(f, d = 0.09, type = 'square', vol = 0.05, delai = 0) {
    if (muet) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime + delai;
      o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + d);
    } catch (e) { /* pas d'audio */ }
  }
  const sons = {
    bon: n => [523, 659, 784, 1047].slice(0, 2 + Math.min(n, 2)).forEach((f, i) => bip(f, 0.1, 'square', 0.05, i * 0.07)),
    mauvais: () => { bip(196, 0.18, 'sawtooth', 0.05); bip(147, 0.25, 'sawtooth', 0.05, 0.12); },
    renard: () => [880, 1175, 1568].forEach((f, i) => bip(f, 0.08, 'triangle', 0.06, 0.25 + i * 0.06)),
    clic: () => bip(660, 0.04, 'square', 0.03),
  };
  $('son').textContent = muet ? '🔇' : '🔊';
  $('son').onclick = () => { muet = !muet; localStorage.setItem('echo-muet', muet ? '1' : '0'); $('son').textContent = muet ? '🔇' : '🔊'; };

  // ---------- mémoire locale ----------
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privé */ } };
  let niveau = lire('echo-niveau', '1re');
  const records = lire('echo-records', {});
  const confiance = lire('echo-confiance', {}); // { fonceur: {v, n}, renard: {v, n} }
  const GRADES = [[0, 'Novice'], [800, 'Apprenti'], [2000, 'Ninja'], [4000, 'Maître'], [7000, 'Sensei']];
  const grade = s => GRADES.filter(g => s >= g[0]).pop()[1];
  const compter = n => window.SenseiFin?.compter(n);

  // Erreurs de 1re/Tle notées dans le bilan des Séries flash (même format que flash/app.js),
  // pour qu'elles reviennent dans « Retravailler mes erreurs ». Seules les erreurs sont notées.
  const VERS_FLASH = { trinome: 'sd-nombre', suite: 'sui-arith', expln: 'exp-proprietes' };
  function noterFlash(famille) {
    const id = VERS_FLASH[famille]; if (!id) return;
    const b = lire('sdm-bilan', null), bilan = b && b.f ? b : { f: {}, series: [] };
    const st = bilan.f[id] || (bilan.f[id] = { ok: 0, ko: 0, revoir: false, suite: 0 });
    st.ko++; st.suite = 0; st.revoir = true;
    ecrire('sdm-bilan', bilan);
  }

  // ---------- défi reçu par lien ----------
  const url = new URLSearchParams(location.search);
  let defi = null;
  if (url.get('defi')) {
    defi = { graine: url.get('defi').slice(0, 20), score: parseInt(url.get('s'), 10) || 0 };
    if (E.NIVEAUX.some(n => n.id === url.get('niv'))) niveau = url.get('niv');
    $('defi').hidden = false;
    $('defi').innerHTML = `🎯 <b>Défi reçu</b> : mêmes énigmes, bats <b>${defi.score.toLocaleString('fr-FR')}</b> points !`;
  }

  // ---------- accueil ----------
  ['prudente', 'fonceur', 'reveur', 'renard'].forEach(q => {
    const f = document.createElement('figure'); f.append(sprite(q));
    const cap = document.createElement('figcaption'); cap.textContent = PERSOS[q].nom; f.append(cap); $('troupe').append(f);
  });
  function dessinerNiveaux() {
    $('niveaux').textContent = '';
    for (const n of E.NIVEAUX) {
      const b = document.createElement('button');
      b.textContent = n.nom; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(n.id === niveau));
      b.onclick = () => { niveau = n.id; ecrire('echo-niveau', niveau); sons.clic(); dessinerNiveaux(); };
      $('niveaux').append(b);
    }
    const rec = records[niveau] || 0;
    $('record').innerHTML = rec ? `Record ${E.NIVEAUX.find(n => n.id === niveau).nom} : <b>${rec.toLocaleString('fr-FR')}</b> · ${grade(rec)}` : 'Une nuit = 3 lanternes. Combien d’énigmes tiendras-tu ?';
  }
  dessinerNiveaux();

  // ---------- partie ----------
  let P = null, e = null, t0 = 0, raf = 0, repondu = false;
  function montrer(id) { for (const s of ['accueil', 'jeu', 'fin']) $(s).hidden = s !== id; window.scrollTo(0, 0); }

  function nouvellePartie() {
    P = { graine: defi ? defi.graine : Math.random().toString(36).slice(2, 8), i: 0, score: 0, vies: 3, serie: 0, meilleure: 0, renards: 0, histo: [], rates: {} };
    compter('echo-partie-' + niveau);
    montrer('jeu'); enigmeSuivante();
  }

  function enigmeSuivante() {
    e = E.enigme(niveau, P.graine, P.i);
    repondu = false;
    $('num').textContent = `ÉNIGME ${P.i + 1} · ${['facile', 'moyen', 'difficile'][e.diff]}`;
    $('enonce').innerHTML = e.enonce; // HTML produit par le générateur, pas par l'utilisateur
    $('aide').textContent = e.aide; $('aide').hidden = !e.aide;
    $('indice').textContent = e.indice.t;
    const ul = $('echos'); ul.textContent = '';
    for (const x of e.echos) {
      const li = document.createElement('li'); li.className = 'echo';
      const qui = document.createElement('div'); qui.className = 'qui'; qui.textContent = PERSOS[x.qui].nom;
      const sm = document.createElement('small'); sm.textContent = trait(x.qui); qui.append(sm);
      const b = document.createElement('div'); b.className = 'bulle' + (x.silence ? ' silence' : '');
      b.textContent = x.silence ? '… (elle ne dit rien cette fois)' : x.t;
      li.append(sprite(x.qui), qui, b); ul.append(li); x.el = li;
    }
    const ch = $('choix'); ch.textContent = '';
    e.choix.forEach((c, k) => {
      const b = document.createElement('button'); b.innerHTML = `<span class="k">${k + 1}</span>`; b.append(E.nb(c));
      b.onclick = () => repondre(k); ch.append(b);
    });
    $('expl').hidden = true; $('suivant').hidden = true;
    hud();
    t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tic);
  }
  function trait(qui) {
    const c = confiance[qui];
    if (qui === 'fonceur' && c && c.n >= 3) return `juste ${c.v}/${c.n}`;
    if (qui === 'renard' && c && c.n >= 3) return `a menti ${c.n - c.v}/${c.n}`;
    return PERSOS[qui].trait;
  }
  function tic() {
    const reste = Math.max(0, 1 - (performance.now() - t0) / 1000 / CHRONO);
    $('chrono').style.transform = `scaleX(${reste})`;
    if (reste > 0 && !repondu) raf = requestAnimationFrame(tic);
  }
  function hud() {
    $('vies').innerHTML = [0, 1, 2].map(i => `<span class="${i < P.vies ? '' : 'eteinte'}">🏮</span>`).join('');
    $('score').textContent = P.score.toLocaleString('fr-FR');
    const m = mult(); $('combo').textContent = m > 1 ? `×${m} 🔥` : '';
  }
  const mult = () => (P.serie >= 6 ? 3 : P.serie >= 3 ? 2 : 1);
  function pop(txt, delai = 0) {
    setTimeout(() => { const d = document.createElement('div'); d.className = 'pop'; d.textContent = txt; document.body.append(d); setTimeout(() => d.remove(), 1000); }, delai);
  }

  function repondre(k) {
    if (repondu) return; repondu = true;
    const ok = k === e.ia, reste = Math.max(0, 1 - (performance.now() - t0) / 1000 / CHRONO);
    const boutons = [...$('choix').children];
    boutons.forEach(b => (b.disabled = true));
    boutons[e.ia].classList.add('bon');
    const renardMentait = e.echos.some(x => x.qui === 'renard' && !x.vrai);
    if (ok) {
      P.serie++; P.meilleure = Math.max(P.meilleure, P.serie);
      const gain = Math.round((100 + 50 * e.diff + Math.round(60 * reste)) * mult());
      P.score += gain; sons.bon(mult());
      pop(`+${gain}${mult() > 1 ? ' ×' + mult() : ''}`);
      if (renardMentait) { P.renards++; sons.renard(); pop('🦊 DÉMASQUÉ !', 450); }
      if (P.serie % 5 === 0 && P.vies < 3) { P.vies++; pop('🏮 +1 LANTERNE', 900); }
      P.histo.push(renardMentait ? '🦊' : '✅');
    } else {
      boutons[k].classList.add('mauvais');
      P.vies--; P.serie = 0; sons.mauvais();
      if (e.chap) P.rates[e.chap] = (P.rates[e.chap] || 0) + 1;
      noterFlash(e.famille);
      P.histo.push('❌');
      if (navigator.vibrate) navigator.vibrate(120);
    }
    // tampons sur les échos + confiance apprise
    for (const x of e.echos) {
      if (x.silence) continue;
      const s = document.createElement('span');
      s.className = 'tampon ' + (x.inutile ? 'zz' : x.vrai ? 'vrai' : 'faux');
      s.textContent = x.inutile ? 'INUTILE' : x.vrai ? 'VRAI' : 'FAUX';
      x.el.append(s);
      if (x.qui === 'fonceur' || x.qui === 'renard') { const c = confiance[x.qui] || (confiance[x.qui] = { v: 0, n: 0 }); c.n++; if (x.vrai) c.v++; }
    }
    ecrire('echo-confiance', confiance);
    // correction pas à pas
    const ex = $('expl'); ex.textContent = '';
    const tete = document.createElement('p'); tete.className = 'px'; tete.style.color = ok ? 'var(--vert)' : 'var(--rouge)';
    tete.textContent = ok ? 'BIEN JOUÉ !' : `RATÉ : c'était ${E.nb(e.reponse)}`; ex.append(tete);
    for (const l of E.correction(e)) { const p = document.createElement('p'); p.className = l.k; p.textContent = ({ cle: '🔑 ', vrai: '✔ ', faux: '✘ ', zz: '💤 ', rep: '➜ ' })[l.k] + l.t; ex.append(p); }
    ex.hidden = false;
    $('suivant').textContent = P.vies > 0 ? 'SUIVANT ▶' : 'VOIR MON BILAN ▶';
    $('suivant').hidden = false;
    hud();
    setTimeout(() => $('suivant').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250);
  }

  $('suivant').onclick = () => { sons.clic(); if (P.vies > 0) { P.i++; enigmeSuivante(); } else finir(); };

  function finir() {
    const avant = records[niveau] || 0, nouveau = P.score > avant;
    if (nouveau) { records[niveau] = P.score; ecrire('echo-records', records); }
    compter('echo-fin-' + niveau);
    $('fGrade').textContent = grade(Math.max(P.score, avant));
    $('fScore').textContent = P.score.toLocaleString('fr-FR');
    $('fNouveau').hidden = !nouveau;
    $('fEnig').textContent = P.histo.filter(h => h !== '❌').length;
    $('fRenards').textContent = P.renards; $('fSerie').textContent = P.meilleure;
    $('fEmojis').textContent = P.histo.join('');
    const bf = $('blocfin'); bf.textContent = '';
    if (defi) {
      const d = document.createElement('p'); d.className = 'defi';
      d.textContent = P.score > defi.score ? `🎯 Défi réussi : tu bats ${defi.score.toLocaleString('fr-FR')} points !` : `🎯 Défi raté de ${(defi.score - P.score + 1).toLocaleString('fr-FR')} points. Rejoue les mêmes énigmes !`;
      bf.append(d);
    }
    // L'écran de fin commun (mini-cours + groupes de janvier) vise la Première : seulement en 1re.
    if (niveau === '1re') { try { const b = window.SenseiFin?.bloc({ jeu: 'echo', rates: P.rates }); if (b) bf.append(b); } catch (err) { /* fin.js absent */ } }
    montrer('fin');
    if (nouveau) sons.bon(3);
  }

  function texteDefi() {
    const n = E.NIVEAUX.find(x => x.id === niveau).nom;
    const lien = `https://senseidesmaths.com/echo/?defi=${P.graine}&niv=${niveau}&s=${P.score}`;
    return { texte: `🌙 L'Écho des Inconnues (${n})\n${P.score.toLocaleString('fr-FR')} pts · 🦊×${P.renards} démasqués\n${P.histo.join('')}\nMêmes énigmes, bats-moi :`, lien };
  }
  $('partager').onclick = async () => {
    const { texte, lien } = texteDefi(); compter('echo-partage');
    if (navigator.share) { try { await navigator.share({ text: texte, url: lien }); return; } catch (err) { if (err.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(texte + '\n' + lien); $('partager').textContent = 'LIEN COPIÉ ✔'; }
    catch (err) { prompt('Copie ce lien et envoie-le :', lien); }
    setTimeout(() => ($('partager').textContent = 'DÉFIER UN AMI'), 2000);
  };
  $('rejouer').onclick = () => { sons.clic(); nouvellePartie(); };
  $('jouer').onclick = () => { sons.clic(); nouvellePartie(); };

  // clavier : 1-4 pour répondre, Entrée pour continuer
  document.addEventListener('keydown', ev => {
    if (!$('jeu').hidden) {
      if (!repondu && ev.key >= '1' && ev.key <= '4') repondre(+ev.key - 1);
      else if (repondu && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); $('suivant').click(); }
    } else if (!$('accueil').hidden && ev.key === 'Enter') nouvellePartie();
  });
})();
