// Présentation téléphone des jeux à lanternes (Arène, Toits de lune) : voir tel.css.
window.Tel = function (jeu, { scene, surPause, surReprise }) {
  const $ = s => document.querySelector(s), vue = document.createElement('div'), jeuEl = $('#jeu'), etiquettes = $('#etiquettes');
  const mq = matchMedia('(pointer:coarse) and (orientation:portrait) and (max-width:600px)');
  const creer = (tag, classe, texte) => { const e = document.createElement(tag); e.className = classe; if (texte) e.textContent = texte; return e };

  vue.className = 'telVue'; jeuEl.before(vue); vue.append(jeuEl, etiquettes);
  $('#panneau > div').append(Object.assign(creer('a', 'telRetour', '← Tous les jeux'), { href: '../#jeux' }));

  // La hauteur du monde reste 192 ; seule la largeur visible suit la forme de l'écran.
  function ajuster() {
    if (!jeu.isBooted) { jeu.events.once('ready', ajuster); return }
    const { clientWidth: l, clientHeight: h } = jeuEl;
    const large = mq.matches && h ? Math.max(150, Math.min(320, Math.round(192 * l / h))) : 320;
    if (large !== jeu.scale.width) jeu.scale.setGameSize(large, 192);
    // Deux lanternes voisines sont à 64 px du monde : leurs réponses ne doivent pas se toucher.
    etiquettes.style.setProperty('--etiq', 6000 / large + '%');
  }
  new ResizeObserver(ajuster).observe(jeuEl);
  const appliquer = () => { document.body.classList.toggle('tel', mq.matches); if (!mq.matches) reprendre(); ajuster() };

  // Pause
  const bouton = creer('button', 'telPause', '❚❚'); bouton.setAttribute('aria-label', 'Pause');
  const menu = creer('div', 'telMenu'); menu.hidden = true;
  const suite = creer('button', 'reprendre', 'Reprendre'), son = creer('button', '');
  menu.append(suite, son, Object.assign(creer('a', '', 'Quitter'), { href: '../#jeux' }));
  document.body.append(bouton, menu);
  const enCours = () => jeu.scene.isActive(scene) && $('#panneau').hidden;
  function pause() { if (!mq.matches || !menu.hidden || !enCours()) return; jeu.scene.pause(scene); surPause && surPause(); son.textContent = $('#son').textContent; menu.hidden = false }
  function reprendre() { if (menu.hidden) return; menu.hidden = true; jeu.scene.resume(scene); surReprise && surReprise() }
  bouton.onclick = pause; suite.onclick = reprendre;
  son.onclick = () => { $('#son').click(); son.textContent = $('#son').textContent };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() });

  mq.addEventListener('change', appliquer); appliquer();
};
