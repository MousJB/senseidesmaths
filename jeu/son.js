// Bruitages et petite musique fabriqués par le code (aucun fichier audio).
const Son = (() => {
  let ctx, sortie, mesure, boucle, pas = 0, theme = "menu";
  let muet = false;
  try { muet = localStorage.getItem("ninsu-muet") === "1"; } catch { /* navigation privée */ }

  // note : fréquence de départ, d'arrivée, durée, forme, volume, retard
  function note(f, fin, duree, forme = "triangle", volume = 0.12, retard = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + retard;
    o.type = forme;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(fin, t + duree);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    o.connect(g).connect(sortie);
    o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(t);
    o.stop(t + duree);
  }
  const suite = (frequences, duree = 0.14) => frequences.forEach((f, i) => note(f, f, duree, "triangle", 0.1, i * 0.1));

  const EFFETS = {
    clic: () => note(600, 500, 0.05, "triangle", 0.05),
    coup: () => { note(220, 50, 0.2, "square"); note(900, 100, 0.12, "sawtooth", 0.06); },
    faible: () => note(160, 120, 0.1),
    contre: () => note(110, 40, 0.35, "sawtooth"),
    juste: () => suite([523, 659, 784]),
    faux: () => suite([220, 165], 0.2),
    eveil: () => note(330, 990, 0.5),
    garde: () => note(300, 280, 0.2, "square", 0.06),
    ki: () => suite([392, 587]),
    ko: () => note(200, 35, 0.6, "sawtooth"),
    defaite: () => suite([330, 262, 196, 147], 0.35),
    victoire: () => suite([523, 659, 784, 1047], 0.3),
  };

  // Musiques de fond composées ici (aucun fichier). Au-dessus de 200 Hz :
  // plus grave, les petits haut-parleurs ne restituent presque rien.
  const THEMES = {
    menu: { basse: [220, 262, 330, 262, 196, 247, 294, 247], aigu: 2 },
    combat: { basse: [220, 220, 330, 220, 262, 220, 294, 330], aigu: 1 },
  };
  function battre() {
    if (muet || document.hidden) return;
    const { basse, aigu } = THEMES[theme];
    const f = basse[pas++ % basse.length];
    note(f, f, 0.38, "triangle", 0.07);
    if (pas % aigu === 0) note(f * 3, f * 3, 0.16, "sine", 0.035, 0.2);
  }

  return {
    get muet() { return muet; },
    demarrer() { // à appeler depuis un clic : les navigateurs l'exigent
      try {
        if (!ctx) {
          ctx = new AudioContext();
          sortie = ctx.createGain();
          sortie.gain.value = 1.6;
          mesure = ctx.createAnalyser();
          sortie.connect(mesure).connect(ctx.destination);
        }
        ctx.resume();
        boucle ||= setInterval(battre, 420);
      } catch { /* le son est un bonus */ }
    },
    musique(nom) { theme = nom; pas = 0; },
    diagnostic() { // vérifie qu'un signal sort réellement
      if (!ctx) return { etat: "aucun", crete: 0 };
      const d = new Float32Array(mesure.fftSize);
      mesure.getFloatTimeDomainData(d);
      return { etat: ctx.state, crete: Math.max(...d.map(Math.abs)), theme };
    },
    jouer(nom) { if (ctx && !muet) EFFETS[nom]?.(); },
    basculer() {
      muet = !muet;
      try { localStorage.setItem("ninsu-muet", muet ? "1" : "0"); } catch { /* idem */ }
      if (!muet) this.demarrer();
      return muet;
    },
  };
})();
// les navigateurs bloquent le son tant que la page n'a pas été touchée
document.addEventListener("pointerdown", () => Son.demarrer());
document.addEventListener("keydown", () => Son.demarrer());
