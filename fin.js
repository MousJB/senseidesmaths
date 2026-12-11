// Écran de fin commun aux jeux (Ninsū, Toits de lune, Arène des lanternes).
// SenseiFin.bloc({jeu, rates}) renvoie un bloc à placer sur l'écran de fin :
// chapitres ratés (avec lien vers le mini-cours), puis l'offre des groupes de janvier.
// rates : { 'second-degre': 2, derivation: 1, ... } (clés = ancres de cours.html).
// SenseiFin.compter(nom) : événement GoatCounter anonyme (rien si GoatCounter est absent).
(function () {
  const CHAPITRES = {
    automatismes: ['🧮', 'Automatismes', '/#automatismes'],
    'second-degre': ['🔥', 'Second degré', '/cours#second-degre'],
    derivation: ['⚡', 'Dérivation', '/cours#derivation'],
    suites: ['🌊', 'Suites', '/cours#suites'],
    exponentielle: ['📈', 'Exponentielle', '/cours#exponentielle'],
    trigonometrie: ['🌀', 'Trigonométrie', '/cours#trigonometrie'],
    'produit-scalaire': ['🧭', 'Produit scalaire', '/cours#produit-scalaire'],
    'geometrie-reperee': ['📐', 'Géométrie repérée', '/cours#geometrie-reperee'],
    probabilites: ['🎲', 'Probabilités', '/cours#probabilites'],
  };
  const CSS = `.sf{margin:10px auto 6px;max-width:460px;padding:10px 12px;border:1px solid #ffd166;border-radius:10px;background:#16122b;color:#f4f1ff;
font:14px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;text-transform:none;letter-spacing:0;text-align:left}
.sf h3{margin:0 0 6px;font:700 15px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;color:#ffd166;text-transform:none;letter-spacing:0}
.sf ul{list-style:none;margin:0 0 8px;padding:0}.sf li{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #ffffff1a}
.sf li span{flex:1}.sf li small{opacity:.75}
.sf a{color:#7fe0ff;font-weight:700;white-space:nowrap}
.sf .sf-offre{margin-top:8px;padding-top:8px;border-top:1px dashed #ffd16680;text-align:center}
.sf .sf-offre p{margin:0 0 6px}
.sf .sf-cta{display:inline-block;background:#ffd166;color:#1b1530;border-radius:8px;padding:7px 14px;text-decoration:none}
.sf .sf-cta:hover{filter:brightness(1.1)}`;

  function compter(nom) {
    try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: nom, title: nom, event: true }); } catch (e) { /* hors ligne */ }
  }

  function lien(texte, href, evenement, classe) {
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = texte;
    if (classe) a.className = classe;
    a.addEventListener('click', () => compter(evenement));
    return a;
  }

  function bloc({ jeu, rates = {} }) {
    if (!document.getElementById('sf-style')) {
      const s = document.createElement('style'); s.id = 'sf-style'; s.textContent = CSS; document.head.appendChild(s);
    }
    const div = document.createElement('div'); div.className = 'sf';
    const titre = document.createElement('h3'); div.appendChild(titre);
    const liste = Object.entries(rates).filter(([c, n]) => n > 0 && CHAPITRES[c]).sort((a, b) => b[1] - a[1]);
    if (liste.length) {
      titre.textContent = '📚 Chapitres à revoir';
      const ul = document.createElement('ul');
      for (const [c, n] of liste) {
        const [icone, nom, url] = CHAPITRES[c];
        const li = document.createElement('li'), sp = document.createElement('span'), sm = document.createElement('small');
        sp.textContent = `${icone} ${nom} `; sm.textContent = `${n} erreur${n > 1 ? 's' : ''}`; sp.appendChild(sm);
        li.append(sp, lien('Mini-cours →', url, `clic-cours-${jeu}-${c}`));
        ul.appendChild(li);
      }
      div.appendChild(ul);
    } else {
      titre.textContent = '📚 Aucun chapitre raté : bravo !';
      const p = document.createElement('p'); p.style.margin = '0 0 6px';
      p.append('Pour aller plus loin : ', lien('les mini-cours des 8 chapitres', '/cours', `clic-cours-${jeu}-tous`), '.');
      div.appendChild(p);
    }
    // Bilan local des Séries flash (« sdm-bilan », rempli aussi par les jeux) : notions encore à retravailler
    let aRevoir = 0;
    try { const b = JSON.parse(localStorage.getItem('sdm-bilan')); if (b && b.f) aRevoir = Object.values(b.f).filter((s) => s && s.revoir).length; } catch (e) { /* navigation privée */ }
    if (aRevoir && jeu !== 'flash') {
      const p = document.createElement('p'); p.style.margin = '8px 0 0';
      p.append(`🔁 ${aRevoir} notion${aRevoir > 1 ? 's' : ''} à retravailler : `,
        lien('série flash sur mes erreurs →', '/flash/?revoir=1', `clic-flash-revoir-${jeu}`));
      div.appendChild(p);
    }
    const offre = document.createElement('div'); offre.className = 'sf-offre';
    const p = document.createElement('p');
    p.innerHTML = '<b>⚔️ Groupes de janvier</b><br>4 élèves de Première par groupe, en visio, le week-end.<br>119 €/mois · sans engagement · 1<sup>re</sup> séance offerte';
    offre.append(p, lien('Voir les groupes et réserver', `/groupes?depuis=${encodeURIComponent(jeu)}`, `clic-groupes-${jeu}`, 'sf-cta'));
    div.appendChild(offre);
    return div;
  }

  window.SenseiFin = { bloc, compter, CHAPITRES };
})();
