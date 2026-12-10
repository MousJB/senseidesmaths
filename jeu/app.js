// Interface du combat solo. Le client n'arbitre rien : il envoie des choix
// et des réponses, puis affiche ce que le serveur renvoie.
const $ = (s) => document.querySelector(s);
const ECOLES = { foudre: "⚡ Dérivation", feu: "🔥 Second degré" };
const ICONES = { foudre: "⚡", feu: "🔥" };
// chapitre de chaque école (clés = ancres des mini-cours du site)
const CHAPITRE = { foudre: "derivation", feu: "second-degre", eau: "suites", vent: "probabilites" };
let rates = {}; // erreurs du combat, par chapitre (écran de fin du site)
let config, partie, arene, etat, mise = "prudent";
let equipe = [];
let difficulte = "normal";
let debutant = !lire("ninsu-fini"); // premier combat : les actions apparaissent une à une

function lire(cle) { try { return localStorage.getItem(cle); } catch { return null; } }
function noter(cle) { try { localStorage.setItem(cle, "1"); } catch { /* navigation privée */ } }

const serieVictoires = () => Number(lire("ninsu-serie")) || 0;

// Compteur anonyme (GoatCounter, présent seulement sur le site publié).
function compter(nom) { window.goatcounter?.count?.({ path: nom, title: nom, event: true }); }
function rater(clan) {
  const c = CHAPITRE[clan.ninjas[clan.actif].ecole];
  if (c) rates[c] = (rates[c] || 0) + 1;
}

// Crée un élément. Le texte passe toujours par textContent.
function el(balise, attrs = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "classe") e.className = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...enfants.filter((x) => x != null && x !== false));
  return e;
}

// Écrit un texte où les formules sont entre $…$ : KaTeX pour les formules, texte brut pour le reste.
function maths(texte, attrs = {}, balise = "div") {
  const e = el(balise, attrs);
  texte.split("$").forEach((bout, i) => {
    if (i % 2 === 0) return e.append(bout);
    const f = el("span");
    katex.render(bout, f, { throwOnError: false });
    e.append(f);
  });
  return e;
}

async function api(chemin, corps) {
  const r = await fetch(`/api/${chemin}`, corps === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.erreur || "Le serveur ne répond pas comme prévu.");
  return data;
}

function dire(texte) { $("#message").textContent = texte; }

// ---------------- accueil ----------------

async function accueil() {
  config = await api("config");
  equipe = config.ninjas.slice(0, 3).map((n) => n.id); // équipe proposée, modifiable
  const boutons = config.ninjas.map((n) => el("button", {
    "data-id": n.id,
    onclick: () => {
      const i = equipe.indexOf(n.id);
      if (i >= 0) equipe.splice(i, 1);
      else if (equipe.length < 3) equipe.push(n.id);
      else { equipe.pop(); equipe.push(n.id); }
      marquer();
    },
  }, el("img", { src: `img/${n.id}.webp`, alt: "" }), n.nom, el("small", {}, ECOLES[n.ecole]),
  el("span", { classe: "marque" })));
  const marquer = () => {
    boutons.forEach((b) => {
      const rang = equipe.indexOf(b.dataset.id);
      b.classList.toggle("choisi", rang >= 0);
      b.setAttribute("aria-pressed", rang >= 0);
      b.querySelector(".marque").textContent = rang >= 0 ? `✓ n° ${rang + 1}` : "Toucher pour choisir";
    });
    const noms = equipe.map((id) => config.ninjas.find((n) => n.id === id).nom);
    const manque = 3 - equipe.length;
    $("#selection").textContent = `Ton équipe : ${noms.join(", ") || "personne"}` +
      (manque ? `. Choisis encore ${manque} ninja${manque > 1 ? "s" : ""}.` : ` (${noms[0]} commence)`);
    $("#commencer").disabled = manque !== 0;
  };
  $("#choix-equipe").replaceChildren(...boutons);
  marquer();
  $("#commencer").onclick = commencer;
  const niveauxJeu = [...document.querySelectorAll("#difficulte button")];
  const cocher = () => niveauxJeu.forEach((b) => {
    const oui = b.dataset.niveau === difficulte;
    b.classList.toggle("choisi", oui);
    b.setAttribute("aria-pressed", oui);
    b.textContent = (oui ? "✓ " : "") + b.dataset.niveau[0].toUpperCase() + b.dataset.niveau.slice(1);
  });
  niveauxJeu.forEach((b) => { b.onclick = () => { difficulte = b.dataset.niveau; cocher(); }; });
  cocher();
}

$("#jouer").onclick = () => {
  Son.demarrer();
  $("#titre").hidden = true;
  $("#accueil").hidden = false;
  if (!lire("ninsu-aide")) { $("#aide").showModal(); noter("ninsu-aide"); }
};
$("#comment").onclick = () => $("#aide").showModal();
$("#btn-aide").onclick = () => $("#aide").showModal();
$("#btn-son").onclick = () => { $("#btn-son").textContent = Son.basculer() ? "🔇" : "🔊"; };
$("#btn-son").textContent = Son.muet ? "🔇" : "🔊";

// affiche le rond de chargement pendant que le combat se prépare
async function commencer() {
  const ecran = $("#chargement");
  ecran.querySelector("p").textContent = "Préparation du combat…";
  ecran.hidden = false;
  // laisser l'écran s'afficher avant le calcul, et éviter qu'il clignote
  const minimum = new Promise((ok) => setTimeout(ok, 800));
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  try {
    await preparer();
    await minimum;
  } finally {
    ecran.hidden = true;
  }
}

async function preparer() {
  etat = await api("solo", { equipe, difficulte });
  partie = etat.id;
  rates = {};
  compter("jeu-combat-commence");
  $("#accueil").hidden = true;
  $("#combat").hidden = false;
  if (!arene) {
    const scene = new Arene();
    await new Promise((pret) => {
      scene.pret = pret;
      new Phaser.Game({ type: Phaser.AUTO, parent: "scene", width: L, height: H, scene, transparent: true,
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH } });
    });
    arene = scene;
  }
  mise = "prudent";
  Son.musique("combat");
  dire("");
  rafraichir();
  menu();
}

// ---------------- barres ----------------

function rafraichir() {
  etat.clans.forEach((clan, c) => {
    const n = clan.ninjas[clan.actif];
    const barre = el("div", { classe: "pv" }, el("i", { style: `width:${(100 * n.pv) / etat.pv_max}%` }));
    const eveil = n.eveille ? "🌟 ÉVEIL" : n.serie ? `🔥 Série ${n.serie}/3` : "";
    $(`#camp${c}`).replaceChildren(
      el("small", { classe: "qui" }, c === 0 ? "TOI" : "ADVERSAIRE"),
      el("strong", {}, `${ICONES[n.ecole]} ${n.nom}`),
      barre,
      el("div", { classe: "chiffres" }, `${n.pv} PV · ${clan.ki} Ki`),
      eveil ? el("div", { classe: "serie" }, eveil) : "",
    );
    arene.afficher(c, n);
  });
  $("#manche").textContent = `Manche ${etat.manche}`;
  const moi = etat.clans[0];
  $("#equipe-bas").replaceChildren(...moi.ninjas.map((n, i) =>
    el("div", { classe: `membre${i === moi.actif ? " actif" : ""}${n.ko ? " ko" : ""}` },
      el("img", { src: `img/${n.nom.toLowerCase()}.webp`, alt: "" }),
      el("strong", {}, `${ICONES[n.ecole]} ${n.nom}`),
      el("small", {}, n.ko ? "KO" : `${n.pv} PV`))));
}

// ---------------- choix de l'action ----------------
// Loi de Hick : peu de choix à la fois, un écran par décision.

const pioche = (...enfants) => $("#panneau").replaceChildren(...enfants.filter(Boolean));
const rangee = (...enfants) => el("div", { classe: "rangee" }, ...enfants);
const choix = (icone, titre, detail, onclick, classe = "") =>
  el("button", { classe, onclick: () => { Son.jouer("clic"); onclick(); } },
    el("span", { classe: "icone" }, icone), titre, detail && el("small", {}, detail));
const retour = () => el("button", { classe: "lien", onclick: menu }, "← Retour");
const ouvert = (manche) => !debutant || etat.manche >= manche;

// Attaques signature : le nom change avec le ninja, les dégâts avec le niveau.
const TECHNIQUES = {
  raiko: ["Étincelle", "Lame d'éclair", "Jugement du tonnerre"],
  shiden: ["Arc violet", "Pas foudroyant", "Tempête pourpre"],
  enka: ["Braise", "Poing ardent", "Brasier céleste"],
  kaen: ["Flammèche", "Roue de feu", "Dragon incandescent"],
};
const technique = (nom, niveau) => TECHNIQUES[nom.toLowerCase()]?.[niveau - 1] || "Technique de l'ombre";

// L'adversaire annonce son coup : à toi de répondre par le bon choix.
function annonce() {
  const i = etat.intention;
  if (!i) return null;
  const texte = i.type === "garde" ? "🛡️ Garde (tes dégâts ÷2)"
    : i.type === "concentration" ? "🔷 Recharge"
    : i.mise !== "prudent" ? "🔥 Attaque surchargée"
    : i.niveau > 1 ? "⚔️ Grosse attaque" : "🗡️ Petite attaque";
  return el("div", { classe: "intention" }, `Adversaire : ${texte}`);
}

// Un seul écran : toucher une attaque la lance. La surcharge se coche avant.
function menu() {
  modeQuestion(false);
  const moi = etat.clans[0];
  const autres = moi.ninjas.some((n, i) => i !== moi.actif && !n.ko);
  const surcharge = config.mises.audacieux;
  if (moi.ki < surcharge.ki) mise = "prudent";
  if (debutant) dire({ 1: "Choisis une attaque", 2: "Nouveau : se protéger ou gagner du Ki", 3: "Nouveau : surcharger avec le Ki" }[etat.manche] || "");
  const chargee = mise === "audacieux";
  const souffle = etat.clans.every((c) => c.ninjas.filter((n) => !n.ko).length === 1);
  pioche(
    souffle && el("div", { classe: "souffle" }, "⚠️ Dégâts ×2"),
    annonce(),
    moi.rattrapage_ki > 0 && rangee(el("button", { onclick: rattrapage }, `↺ Rattrapage +${moi.rattrapage_ki} Ki`)),
    rangee(...Object.entries(config.degats).map(([niveau, degats]) =>
      choix("★".repeat(niveau), `${Math.round(degats * (chargee ? surcharge.multiplicateur : 1))}`, "dégâts",
        () => agir({ type: "attaque", niveau: Number(niveau), mise }), `attaque n${niveau}${chargee ? " chargee" : ""}`))),
    ouvert(3) && moi.ki >= surcharge.ki && rangee(el("button", {
      classe: chargee ? "surcharge choisi" : "surcharge", "aria-pressed": String(chargee),
      onclick: () => { Son.jouer("ki"); mise = chargee ? "prudent" : "audacieux"; menu(); },
    }, `${chargee ? "✓ " : ""}🔥 ×${String(surcharge.multiplicateur).replace(".", ",")}${chargee ? ` · raté : −${surcharge.ki} Ki + riposte` : ""}`)),
    rangee(
      ouvert(2) && moi.garde_possible && choix("🛡️", "Garde", "", () => agir({ type: "garde" })),
      ouvert(2) && choix("🔷", "Ki +2", "", () => agir({ type: "concentration" })),
      ouvert(3) && autres && choix("🔄", "Changer", "", changer),
    ),
  );
}

function changer() {
  const moi = etat.clans[0];
  pioche(
    rangee(...moi.ninjas.map((n, i) => i !== moi.actif && !n.ko &&
      choix(ICONES[n.ecole], n.nom, `${n.pv} PV`, () => agir({ type: "changer", ninja: i }))).filter(Boolean)),
    retour(),
  );
}

async function agir(action) {
  bloquer(true);
  try {
    const r = await api(`solo/${partie}/tour`, action);
    if (r.question) {
      etat = r;
      dire("");
      rafraichir();
      question(r.question, (choisi) => api(`solo/${partie}/reponse`, { choix: choisi }), resultat, true);
    } else await resultat(r);
  } catch (e) { dire(e.message); bloquer(false); }
}

function bloquer(oui) {
  $("#panneau").querySelectorAll("button").forEach((b) => { if (oui) b.disabled = true; });
  if (!oui) menu();
}

// ---------------- question ----------------

// Pendant une question, le décor s'efface : il ne reste que la vie et les maths.
const modeQuestion = (oui) => $("#combat").classList.toggle("en-question", oui);

function question(q, envoyer, ensuite, avecMoitie = false) {
  const erreur = el("div", { classe: "erreur" });
  const boutons = q.choix.map((texte, i) => {
    const b = maths(texte, { type: "button" }, "button");
    b.onclick = async () => {
      boutons.forEach((x) => { x.disabled = true; });
      b.classList.add("choisi");
      try { await ensuite(await envoyer(i)); } catch (e) {
        erreur.textContent = e.message;
        boutons.forEach((x) => { x.disabled = x.classList.contains("retire"); });
      }
    };
    return b;
  });
  const indice = maths(q.aide, { classe: "indice" });
  indice.hidden = true;
  const aide = el("button", { type: "button", classe: "aide",
    onclick: () => { indice.hidden = !indice.hidden; } }, "💡 Aide");
  const moi = etat.clans[0];
  const reserve = moi.ki - (config.mises[mise]?.ki || 0); // le Ki misé reste réservé
  const moitie = avecMoitie && el("button", { type: "button", classe: "aide",
    onclick: async () => {
      moitie.disabled = true;
      try {
        const r = await api(`solo/${partie}/moitie`, {});
        Son.jouer("ki");
        r.retires.forEach((i) => { boutons[i].disabled = true; boutons[i].classList.add("retire"); });
        moi.ki = r.ki;
        rafraichir();
      } catch (e) { erreur.textContent = e.message; }
    } }, `✂️ 50/50 (${etat.cout_moitie} Ki)`);
  if (moitie) moitie.disabled = reserve < etat.cout_moitie;
  modeQuestion(true);
  $("#panneau").replaceChildren(
    el("small", { classe: "titre-question" }, `${q.chapter_name} ${"★".repeat(q.level)}`),
    maths(q.enonce_tex, { classe: "enonce" }),
    el("div", { classe: "rangee" }, aide, ...(moitie ? [moitie] : [])), indice,
    el("div", { classe: q.choix.some((c) => c.length > 24) ? "choix une" : "choix" }, ...boutons), erreur);
  $("#panneau").scrollIntoView({ block: "nearest" });
}

function correction(retour) {
  return el("div", { classe: `correction ${retour.juste ? "juste" : ""}` },
    el("strong", {}, retour.juste ? "✓ Juste !" : "✗ La bonne réponse :"),
    !retour.juste && maths(retour.reponse_tex, { classe: "bonne" }),
    !retour.juste && el("details", {}, el("summary", {}, "Voir pourquoi"), maths(retour.correction_tex.join("\n"))));
}

// ---------------- résultat de la manche ----------------

async function resultat(r) {
  const avant = etat;
  etat = r;
  const bilan = r.retour;
  modeQuestion(false);
  window.scrollTo(0, 0);
  $("#panneau").replaceChildren(bilan ? correction(bilan) : el("p", {}, "…"));
  if (bilan) Son.jouer(bilan.juste ? "juste" : "faux");
  if (bilan && !bilan.juste) rater(avant.clans[0]);
  for (const e of r.evenements) {
    if (e.type === "attaque") {
      const qui = avant.clans[e.clan].ninjas[avant.clans[e.clan].actif].nom;
      await arene.annoncer(e.clan, technique(qui, e.niveau));
      Son.jouer("coup"); await arene.frapper(e.clan, e.degats, true);
    }
    else if (e.type === "attaque_faible") { Son.jouer("faible"); await arene.rater(e.clan); await arene.frapper(e.clan, e.degats, false); }
    else if (e.type === "contre_attaque") { Son.jouer("contre"); await arene.annoncer(e.clan, "Contre-attaque !"); await arene.frapper(e.clan, e.degats, true); }
    else if (e.type === "eveil") { Son.jouer("eveil"); await arene.annoncer(e.clan, "ÉVEIL"); }
    else if (e.type === "garde") { Son.jouer("garde"); await arene.annoncer(e.clan, "🛡️"); }
    else if (e.type === "concentration") { Son.jouer("ki"); await arene.annoncer(e.clan, "🔷 +2"); }
    else if (e.type === "changement" || e.type === "remplacement") {
      arene.afficher(e.clan, etat.clans[e.clan].ninjas[e.ninja]);
      await arene.annoncer(e.clan, etat.clans[e.clan].ninjas[e.ninja].nom);
    } else if (e.type === "ko") { Son.jouer("ko"); arene.afficher(e.clan, etat.clans[e.clan].ninjas[e.ninja]); await arene.ko(e.clan); }
    else if (e.type === "dernier_souffle") { Son.jouer("eveil"); await arene.annoncer(0, "Dernier souffle ×2"); }
  }
  rafraichir();

  if (etat.phase === "fin") {
    noter("ninsu-fini");
    compter("jeu-combat-fini");
    Son.musique("menu");
    debutant = false;
    Son.jouer(etat.vainqueur === 0 ? "victoire" : "defaite");
    const serie = etat.vainqueur === 0 ? serieVictoires() + 1 : 0;
    try { localStorage.setItem("ninsu-serie", serie); } catch { /* navigation privée */ }
    dire({ 0: `🏆 Victoire ! Série : ${serie} 🔥`, 1: "Défaite. Revanche ?", "-1": "Égalité." }[etat.vainqueur]);
    pioche(bilan && correction(bilan), window.SenseiFin?.bloc({ jeu: "ninsu", rates }), el("button", { classe: "principal gros", onclick: () => { compter("jeu-rejouer"); commencer(); } }, "Rejouer"));
    return;
  }
  const continuer = el("button", { classe: "principal", onclick: menu }, "Continuer");
  if (bilan && !bilan.juste) { // on laisse le temps de lire la correction
    $("#panneau").append(continuer);
    continuer.focus();
  } else {
    dire("");
    menu();
  }
}

async function rattrapage() {
  try {
    const r = await api(`solo/${partie}/rattrapage`, {});
    question(r.question, (choisi) => api(`solo/${partie}/rattrapage/reponse`, { choix: choisi }), async (res) => {
      if (!res.retour.juste) rater(etat.clans[0]);
      etat = res;
      rafraichir();
      $("#panneau").replaceChildren(correction(res.retour),
        el("button", { classe: "principal", onclick: menu }, res.gain ? `+${res.gain} Ki, continuer` : "Continuer"));
    });
  } catch (e) { dire(e.message); }
}

$("#menu-equipe").onclick = () => {
  Son.musique("menu");
  $("#combat").hidden = true;
  $("#accueil").hidden = false;
};

// l'écran de chargement reste au moins 0,8 s, pour ne pas clignoter
Promise.all([accueil(), new Promise((ok) => setTimeout(ok, 800))])
  .then(() => { $("#chargement").hidden = true; })
  .catch(() => { $("#chargement").textContent = "Chargement impossible : vérifie ta connexion, puis recharge la page."; });
