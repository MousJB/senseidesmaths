// Séries flash : déroulé d'une série, chrono, bilan local (localStorage « sdm-bilan »).
(function () {
  'use strict';
  const { FAMILLES, CHAPITRES, question, questionCourte, verifier } = window.SenseiQuestions;
  const $ = (s) => document.querySelector(s);
  const CHAP = Object.fromEntries(CHAPITRES.map((c) => [c.id, c]));
  const SECONDES_PAR_QUESTION = 24; // 5 questions = 2 minutes
  const compter = (nom) => { try { window.goatcounter?.count?.({ path: nom, title: nom, event: true }); } catch (e) { /* hors ligne */ } };

  // ---------- texte : ^{…} en exposant, _{…} en indice, vecteurs, sans innerHTML ----------
  function rendre(el, texte) {
    el.replaceChildren();
    // la police n'a pas la flèche combinante (U+20D7) : elle est dessinée en CSS (.vec)
    const re = /([\^_])\{([^}]*)\}|([A-Z]{2}|.)\u20d7/gu; let i = 0, m;
    while ((m = re.exec(texte))) {
      if (m.index > i) el.append(texte.slice(i, m.index));
      const s = document.createElement(m[3] ? 'span' : m[1] === '^' ? 'sup' : 'sub'); s.textContent = m[3] || m[2];
      if (m[3]) s.className = /^[A-Z]/.test(m[3]) ? 'vec maj' : 'vec';
      el.append(s);
      i = re.lastIndex;
    }
    if (i < texte.length) el.append(texte.slice(i));
    return el;
  }
  const nouveau = (balise, classe, texte) => { const e = document.createElement(balise); if (classe) e.className = classe; if (texte != null) rendre(e, texte); return e; };

  // ---------- bilan local ----------
  // { f: { idFamille: { ok, ko, revoir: bool, suite: bonnes réponses d'affilée } }, series: [{ d, chap, score, n }] }
  const CLE = 'sdm-bilan';
  function lireBilan() {
    try { const b = JSON.parse(localStorage.getItem(CLE)); if (b && b.f) return b; } catch (e) { /* navigation privée */ }
    return { f: {}, series: [] };
  }
  let bilan = lireBilan();
  const ecrireBilan = () => { try { localStorage.setItem(CLE, JSON.stringify(bilan)); } catch (e) { /* tant pis */ } };
  function noter(famille, juste) {
    const s = bilan.f[famille] || (bilan.f[famille] = { ok: 0, ko: 0, revoir: false, suite: 0 });
    if (juste) { s.ok++; s.suite++; if (s.suite >= 2) s.revoir = false; }
    else { s.ko++; s.suite = 0; s.revoir = true; }
  }
  const famillesARevoir = () => FAMILLES.filter((f) => bilan.f[f.id]?.revoir);
  function revoirParChap() {
    const r = {};
    for (const f of famillesARevoir()) r[f.chap] = (r[f.chap] || 0) + 1;
    return r;
  }

  // ---------- accueil ----------
  let choixChap = 'tout', n = 5;
  const params = new URLSearchParams(location.search);
  if (params.get('chap') && (CHAP[params.get('chap')] || params.get('chap') === 'tout')) choixChap = params.get('chap');
  if (params.get('n') === '10') n = 10;
  // façon de répondre : QCM par défaut ; « courte » = l'élève tape le résultat (familles numériques seulement)
  const CLE_MODE = 'sdm-flash-mode';
  let mode = 'qcm';
  try { if (localStorage.getItem(CLE_MODE) === 'courte') mode = 'courte'; } catch (e) { /* navigation privée */ }
  if (params.get('mode') === 'courte' || params.get('mode') === 'qcm') mode = params.get('mode');
  function choisirMode(m) {
    mode = m;
    document.querySelectorAll('.mode').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.mode === m)));
    $('#mode-info').hidden = m !== 'courte';
  }
  document.querySelectorAll('.mode').forEach((b) => {
    b.onclick = () => { choisirMode(b.dataset.mode); try { localStorage.setItem(CLE_MODE, mode); } catch (e) { /* tant pis */ } };
  });
  choisirMode(mode);
  if (mode === 'courte') $('.opts').open = true; // l'option choisie reste visible
  if (params.get('chap')) {
    const e = $('#envoi'); e.hidden = false;
    e.textContent = `On t'a envoyé une série : ${choixChap === 'tout' ? 'tout le programme' : CHAP[choixChap].nom}, ${n} questions. Appuie sur « C'est parti ».`;
  }

  function tuile(id, icone, nom, detail, pastille) {
    const b = document.createElement('button');
    b.className = 'chap'; b.dataset.chap = id; b.setAttribute('aria-pressed', String(id === choixChap));
    const i = document.createElement('span'); i.textContent = icone;
    b.append(i, nom);
    if (detail) { const s = document.createElement('small'); s.textContent = detail; b.append(s); }
    if (pastille) { const p = document.createElement('em'); p.className = 'pastille'; p.textContent = pastille; p.title = 'notions à retravailler'; b.append(p); }
    b.onclick = () => { choixChap = id; document.querySelectorAll('.chap').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.chap === id))); };
    return b;
  }
  function dessinerAccueil() {
    const rv = revoirParChap();
    const tuiles = [tuile('tout', '🎯', 'Tout le programme', 'mélange des 9 chapitres')];
    for (const c of CHAPITRES) {
      const fs = FAMILLES.filter((f) => f.chap === c.id);
      let ok = 0, tot = 0; for (const f of fs) { const s = bilan.f[f.id]; if (s) { ok += s.ok; tot += s.ok + s.ko; } }
      tuiles.push(tuile(c.id, c.icone, c.nom, tot ? `${Math.round(100 * ok / tot)} % de réussite` : `${fs.length} notions`, rv[c.id] ? String(rv[c.id]) : ''));
    }
    $('#chaps').replaceChildren(...tuiles);
    dessinerBilan();
  }
  function dessinerBilan() {
    const box = $('#bilan'), rv = revoirParChap(), chaps = Object.keys(rv);
    const total = Object.values(rv).reduce((a, b) => a + b, 0);
    const series = bilan.series.length;
    if (!series) { box.hidden = true; return; }
    box.hidden = false; box.replaceChildren();
    box.append(nouveau('h2', '', '📋 Ton bilan'));
    const nbQ = Object.values(bilan.f).reduce((a, s) => a + s.ok + s.ko, 0), nbOk = Object.values(bilan.f).reduce((a, s) => a + s.ok, 0);
    box.append(nouveau('p', '', `${series} série${series > 1 ? 's' : ''} faite${series > 1 ? 's' : ''}, ${nbOk} bonnes réponses sur ${nbQ}.`));
    if (total) {
      box.append(nouveau('p', '', `À retravailler : ${total} notion${total > 1 ? 's' : ''}.`));
      const ul = document.createElement('ul');
      for (const c of chaps.sort((a, b) => rv[b] - rv[a])) {
        const noms = famillesARevoir().filter((f) => f.chap === c).map((f) => f.nom.toLowerCase()).join(', ');
        ul.append(nouveau('li', '', `${CHAP[c].icone} ${CHAP[c].nom} : ${noms}`));
      }
      box.append(ul);
      const r = document.createElement('div'); r.className = 'rangee';
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = `🔁 Retravailler mes erreurs`;
      b.onclick = () => { compter('flash-revoir'); lancer('revoir', Math.min(10, Math.max(5, total * 2))); };
      r.append(b); box.append(r);
    } else {
      box.append(nouveau('p', '', '✅ Rien à retravailler pour l\'instant. Essaie un autre chapitre !'));
    }
    const eff = document.createElement('button'); eff.className = 'lien'; eff.textContent = 'Effacer mon bilan';
    eff.onclick = () => { if (confirm('Effacer tout ton bilan sur cet appareil ?')) { bilan = { f: {}, series: [] }; ecrireBilan(); dessinerAccueil(); } };
    box.append(eff);
  }

  document.querySelectorAll('.longueur').forEach((b) => {
    b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n));
    b.onclick = () => { n = Number(b.dataset.n); document.querySelectorAll('.longueur').forEach((t) => t.setAttribute('aria-pressed', String(t === b))); };
  });
  $('#go').onclick = () => lancer(choixChap, n);
  $('#partager').onclick = async () => {
    const url = `${location.origin}${location.pathname}?chap=${choixChap}&n=${n}${mode === 'courte' ? '&mode=courte' : ''}`;
    try { await navigator.clipboard.writeText(url); $('#partager').textContent = '✅ Lien copié : ' + url; }
    catch (e) { prompt('Copie ce lien :', url); }
    compter('flash-partage');
  };

  // ---------- tirage des questions ----------
  function tirer(chap, combien) {
    let pool;
    if (chap === 'revoir') {
      const rv = famillesARevoir();
      const memesChaps = FAMILLES.filter((f) => rv.some((r) => r.chap === f.chap) && !rv.includes(f));
      pool = [...melange(rv), ...melange(rv), ...melange(memesChaps)];
    } else {
      const fs = chap === 'tout' ? FAMILLES : FAMILLES.filter((f) => f.chap === chap);
      pool = [];
      while (pool.length < combien) pool.push(...melange(fs));
    }
    const une = (f) => (mode === 'courte' && f.courte ? questionCourte(f) : question(f));
    const out = [];
    for (const f of pool) {
      if (out.length >= combien) break;
      if (out.length && out[out.length - 1].famille === f.id && pool.length > combien) continue; // pas deux fois de suite
      out.push(une(f));
    }
    while (out.length < combien) out.push(une(pool[out.length % pool.length]));
    return window.SenseiQuestions.parNiveau(out);
  }
  function melange(t) { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }

  // ---------- série ----------
  let S = null; // { chap, qs, i, reponses: [{q, choisi}], reste (s), minuteur, debut }
  function montrer(id) { for (const s of ['accueil', 'bilan', 'serie', 'fin', 'aide']) $('#' + s).hidden = !id.includes(s); window.scrollTo(0, 0); }

  function lancer(chap, combien) {
    if (chap === 'revoir' && !famillesARevoir().length) return;
    $('#envoi').hidden = true;
    S = { chap, qs: tirer(chap, combien), i: 0, reponses: [], reste: combien * SECONDES_PAR_QUESTION, total: combien * SECONDES_PAR_QUESTION, minuteur: null, attente: false };
    compter(`flash-serie-${chap}`);
    if (mode === 'courte') compter('flash-mode-courte');
    montrer(['serie']);
    afficherQuestion();
  }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  function majChrono() {
    $('#temps').textContent = fmt(S.reste);
    $('#chrono div').style.width = `${100 * S.reste / S.total}%`;
    $('#chrono').classList.toggle('urgent', S.reste <= 15);
  }
  function demarrerChrono() {
    clearInterval(S.minuteur);
    let t0 = performance.now();
    S.minuteur = setInterval(() => {
      const t = performance.now(); S.reste -= (t - t0) / 1000; t0 = t; majChrono();
      if (S.reste <= 0) { clearInterval(S.minuteur); terminer(true); }
    }, 250);
  }
  function afficherQuestion() {
    const q = S.qs[S.i];
    $('#numero').textContent = `${S.i + 1}/${S.qs.length}`;
    $('#sujet').textContent = `${CHAP[q.chap].icone} ${CHAP[q.chap].nom} · ${FAMILLES.find((f) => f.id === q.famille).nom}`;
    rendre($('#enonce'), q.q);
    $('#retour').hidden = true; $('#suivante').hidden = true; S.attente = false;
    if (q.courte) afficherSaisie();
    else {
      $('#choix').replaceChildren(...q.choix.map((c, k) => {
        const b = document.createElement('button'); const n_ = document.createElement('b'); n_.textContent = k + 1;
        const t = document.createElement('span'); rendre(t, c); b.append(n_, t);
        b.onclick = () => repondre(k); return b;
      }));
    }
    majChrono(); demarrerChrono();
    (q.courte ? $('#saisie') : $('#choix button'))?.focus({ preventScroll: true });
  }
  // réponse courte : champ (pavé numérique sur téléphone), touches − et / (absentes du pavé de l'iPhone)
  function afficherSaisie() {
    const box = document.createElement('div'); box.className = 'courte';
    const ligne = document.createElement('div'); ligne.className = 'saisie';
    const champ = document.createElement('input');
    Object.assign(champ, { id: 'saisie', type: 'text', inputMode: 'decimal', autocomplete: 'off', spellcheck: false, placeholder: 'ta réponse' });
    champ.setAttribute('enterkeyhint', 'done'); champ.setAttribute('aria-label', 'Ta réponse');
    champ.setAttribute('autocapitalize', 'off'); champ.setAttribute('autocorrect', 'off');
    const touche = (txt, insere, titre) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'touche'; b.textContent = txt; b.title = titre;
      b.onclick = () => {
        const a = champ.selectionStart ?? champ.value.length, z = champ.selectionEnd ?? champ.value.length;
        champ.value = champ.value.slice(0, a) + insere + champ.value.slice(z);
        champ.focus(); champ.setSelectionRange(a + insere.length, a + insere.length);
      };
      return b;
    };
    const valider = document.createElement('button'); valider.type = 'button'; valider.className = 'btn bleu'; valider.id = 'valider'; valider.textContent = 'Valider';
    valider.onclick = () => repondreCourte(champ.value);
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); repondreCourte(champ.value); } });
    ligne.append(champ, touche('−', '-', 'signe moins'), touche('/', '/', 'fraction'), valider);
    const aide = nouveau('p', 'aide-saisie', ''); aide.id = 'aide-saisie'; aide.hidden = true;
    const passe = document.createElement('button'); passe.type = 'button'; passe.className = 'lien'; passe.textContent = 'Je ne sais pas';
    passe.onclick = () => repondreCourte(null);
    box.append(ligne, aide, passe);
    $('#choix').replaceChildren(box);
  }
  function repondreCourte(saisie) {
    if (S.attente) return;
    const q = S.qs[S.i];
    let juste = false;
    if (saisie !== null) {
      if (!saisie.trim()) { montrerAide('Écris ta réponse, ou appuie sur « Je ne sais pas ».'); return; }
      juste = verifier(q, saisie);
      if (juste === null) { montrerAide('Écris un nombre, par exemple : 7 ; −2,5 ; 3/4.'); return; }
    }
    S.attente = true; clearInterval(S.minuteur);
    S.reponses.push({ q, saisie: saisie === null ? '' : saisie.trim(), juste });
    noter(q.famille, juste); ecrireBilan();
    const champ = $('#saisie'); champ.disabled = true; champ.classList.add(juste ? 'bon' : 'mauvais');
    document.querySelectorAll('#choix button').forEach((b) => { b.disabled = true; });
    $('#aide-saisie').hidden = true;
    retour(q, juste, q.reponse);
  }
  function montrerAide(t) { const a = $('#aide-saisie'); a.textContent = t; a.hidden = false; $('#saisie').focus({ preventScroll: true }); }
  function repondre(k) {
    if (S.attente) return;
    S.attente = true; clearInterval(S.minuteur);
    const q = S.qs[S.i], juste = k === q.bonne;
    S.reponses.push({ q, choisi: k, juste });
    noter(q.famille, juste); ecrireBilan();
    const bs = [...$('#choix').children];
    bs.forEach((b, j) => { b.disabled = true; if (j === q.bonne) b.classList.add('bon'); else if (j === k) b.classList.add('mauvais'); });
    retour(q, juste, q.choix[q.bonne]);
  }
  function retour(q, juste, bonne) {
    const r = $('#retour'); r.hidden = false; r.className = 'retour ' + (juste ? 'ok' : 'ko'); r.replaceChildren();
    r.append(nouveau('p', '', juste ? '✅ Juste !' : `❌ La bonne réponse : ${bonne}`));
    r.append(nouveau('p', '', q.expl));
    const s = $('#suivante'); s.hidden = false; s.textContent = S.i + 1 < S.qs.length ? 'Suivante ⏎' : 'Voir mon résultat ⏎'; s.focus({ preventScroll: true });
  }
  $('#suivante').onclick = () => { if (!S) return; S.i++; if (S.i < S.qs.length) afficherQuestion(); else terminer(false); };
  $('#abandon').onclick = () => { if (S) { clearInterval(S.minuteur); S = null; } montrer(['accueil', 'bilan', 'aide']); dessinerAccueil(); };
  document.addEventListener('keydown', (e) => {
    if (!S || $('#serie').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!S.attente && /^[1-4]$/.test(e.key) && !S.qs[S.i].courte) { e.preventDefault(); repondre(Number(e.key) - 1); }
    else if (S.attente && e.key === 'Enter') { e.preventDefault(); $('#suivante').click(); }
  });

  // ---------- fin de série ----------
  function terminer(tempsEcoule) {
    clearInterval(S.minuteur);
    const rep = S.reponses, ok = rep.filter((r) => r.juste).length, n_ = S.qs.length, chap = S.chap;
    bilan.series.push({ d: new Date().toISOString().slice(0, 10), chap, score: ok, n: n_ });
    bilan.series = bilan.series.slice(-50); ecrireBilan();
    compter('flash-serie-finie');
    const fin = $('#fin'); fin.replaceChildren();
    fin.append(nouveau('span', 'kicker', tempsEcoule ? '⏱️ Temps écoulé' : 'Série terminée'));
    fin.append(nouveau('p', 'score', `${ok}/${n_}`));
    const sans = n_ - rep.length;
    fin.append(nouveau('p', '', ok === n_ ? '🏆 Sans faute ! Tes automatismes sont prêts.' : ok >= n_ * .6 ? '👍 Bien. Regarde tes erreurs ci-dessous, elles reviendront dans « Retravailler ».' : '💪 Ce chapitre mérite une révision : relis le mini-cours, puis retente.'
      + (sans ? ` (${sans} question${sans > 1 ? 's' : ''} sans réponse, faute de temps.)` : '')));

    // erreurs par chapitre, en clair
    const rates = {};
    for (const r of rep) if (!r.juste) rates[r.q.chap] = (rates[r.q.chap] || 0) + 1;
    for (const [c, k] of Object.entries(rates).sort((a, b) => b[1] - a[1])) {
      fin.append(nouveau('p', '', `${CHAP[c].icone} Tu as raté ${k} question${k > 1 ? 's' : ''} en « ${CHAP[c].nom} » : retente ce chapitre.`));
    }

    const actions = document.createElement('div'); actions.className = 'rangee';
    const bouton = (txt, classe, fn) => { const b = document.createElement('button'); b.className = 'btn ' + classe; b.textContent = txt; b.onclick = fn; actions.append(b); return b; };
    if (famillesARevoir().length) bouton('🔁 Retravailler mes erreurs', '', () => { compter('flash-revoir-fin'); lancer('revoir', Math.min(10, Math.max(5, famillesARevoir().length * 2))); });
    bouton(chap === 'revoir' ? 'Nouvelle série' : '↻ Rejouer ce chapitre', 'bleu', () => lancer(chap === 'revoir' ? 'tout' : chap, n_));
    bouton('Changer de chapitre', 'blanc', () => { montrer(['accueil', 'bilan', 'aide']); dessinerAccueil(); });
    fin.append(actions);

    const erreurs = rep.filter((r) => !r.juste);
    if (erreurs.length) {
      fin.append(nouveau('h2', '', 'Tes erreurs, corrigées'));
      const box = document.createElement('div'); box.className = 'erreurs';
      for (const r of erreurs) {
        const d = document.createElement('div'); d.className = 'erreur';
        const ta = r.q.courte ? (r.saisie || 'je ne sais pas') : r.q.choix[r.choisi];
        const bonne = r.q.courte ? r.q.reponse : r.q.choix[r.q.bonne];
        d.append(nouveau('p', 'q', r.q.q), nouveau('p', '', `Ta réponse : ${ta}`), nouveau('p', '', `✅ ${bonne}`), nouveau('p', 'muted', r.q.expl));
        box.append(d);
      }
      fin.append(box);
    }
    // bloc commun du site : chapitres à revoir (mini-cours) et groupes
    try { const b = window.SenseiFin?.bloc({ jeu: 'flash', rates }); if (b) fin.append(b); } catch (e) { /* fin.js absent */ }
    montrer(['fin']);
    S = null;
  }

  dessinerAccueil();
  // ?revoir=1 : lien depuis l'écran de fin d'un jeu, série directe sur les notions ratées (jeux compris)
  if (params.get('revoir') === '1' && famillesARevoir().length) lancer('revoir', Math.min(10, Math.max(5, famillesARevoir().length * 2)));
  else if (params.get('go') === '1') lancer(choixChap, n);
  window.flashTest = { tirer, lireBilan: () => bilan };
})();
