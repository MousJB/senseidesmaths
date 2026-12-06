// Scène Phaser : les deux ninjas, les impacts et les contre-attaques.
// Les images (img/) regardent à droite : on retourne celles du camp adverse.
const COULEURS = { foudre: 0x2ee6e6, feu: 0xff7a45, eau: 0x4d8dff, vent: 0x7dffa8 };
const L = 640, H = 420; // scène étroite : ninjas plus grands sur téléphone
// seconde couleur des éclats : éclairs cyan et violets, flammes orange et rouges
const SECONDE = { 0x2ee6e6: 0x9b5cff, 0xff7a45: 0xff2d3d };
const CALME = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SOL = 385, TAILLE = 340; // pieds des ninjas et hauteur des images
const IMAGES = ["raiko", "shiden", "enka", "kaen", "raiko-eveil", "kaen-eveil", "shiden-eveil", "enka-eveil"];
// Les adversaires n'ont pas encore d'image : double assombri d'un ninja de leur école.
const DOUBLES = { tenrai: "shiden", akari: "enka", kage: "kaen" };
const TEINTE_OMBRE = 0xc4b0ee;

class Arene extends Phaser.Scene {
  constructor() { super("arene"); this.ninjas = []; }

  preload() {
    for (const id of IMAGES) this.load.image(id, `img/${id}.webp`);
  }

  create() {
    this.ninjas = [this.creerNinja(L / 4, 1), this.creerNinja((3 * L) / 4, -1)];
    this.pret?.();
  }

  creerNinja(x, sens) {
    const aura = this.add.ellipse(0, -TAILLE * 0.45, TAILLE * 0.8, TAILLE, 0xffffff, 0);
    const image = this.add.image(0, 0, "raiko").setOrigin(0.5, 1).setFlipX(sens < 0);
    const nom = this.add.text(0, 17, "", { fontFamily: "system-ui", fontSize: "26px", color: "#eeeaff" })
      .setOrigin(0.5).setStroke("#000000", 5);
    const boite = this.add.container(x, SOL, [aura, image, nom]);
    this.tweens.add({ targets: boite, y: SOL - 5, duration: 900 + x, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    return { boite, aura, image, nom, x, sens, couleur: 0xffffff };
  }

  afficher(camp, ninja) {
    const n = this.ninjas[camp], c = COULEURS[ninja.ecole];
    const id = ninja.nom.toLowerCase();
    const double = DOUBLES[id];
    const eveilDessine = !double && ninja.eveille && IMAGES.includes(`${id}-eveil`);
    n.couleur = c;
    n.image.setTexture(eveilDessine ? `${id}-eveil` : double || id);
    n.image.setScale(TAILLE / n.image.height);
    if (double) n.image.setTint(TEINTE_OMBRE); else n.image.clearTint();
    n.nom.setText(ninja.nom);
    n.aura.setFillStyle(c, ninja.eveille ? (eveilDessine ? 0.14 : 0.3) : 0);
    this.pulser(n, ninja.eveille); // halo pour les adversaires, qui n'ont pas d'image
    this.poser(n, id, ninja.ko);
  }

  // repos : le ninja respire. KO : il s'affaisse et s'efface.
  poser(n, id, ko) {
    const base = TAILLE / n.image.height;
    const tombe = ko && n.id === id && !n.ko; // la chute ne se joue qu'une fois
    const debout = !ko && n.id === id && !n.ko && n.texture === n.image.texture.key;
    n.id = id; n.ko = ko; n.texture = n.image.texture.key;
    if (debout) return; // la respiration continue sans à-coup
    this.tweens.killTweensOf(n.image);
    n.image.setScale(base).setAngle(0);
    n.boite.setAlpha(1);
    if (ko) {
      const chute = { scaleY: base * 0.6, angle: -14 * n.sens };
      if (tombe && !CALME) {
        this.tweens.add({ targets: n.image, ...chute, duration: 420, ease: "Quad.in" });
        this.tweens.add({ targets: n.boite, alpha: 0.2, duration: 600 });
      } else {
        n.image.setScale(base, chute.scaleY).setAngle(chute.angle);
        n.boite.setAlpha(0.2);
      }
    } else if (!CALME) {
      this.tweens.add({ targets: n.image, scaleY: base * 1.025, scaleX: base * 0.99,
        duration: 1100 + n.x, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    }
  }

  // élan : recul, bond en avant, retour
  elancer(a, fort) {
    if (CALME) return;
    const portee = fort ? 90 : 35;
    this.tweens.chain({ targets: a.boite, tweens: [
      { x: a.x - portee * 0.3 * a.sens, angle: -5 * a.sens, duration: 150, ease: "Quad.out" },
      { x: a.x + portee * a.sens, angle: 7 * a.sens, duration: 110, ease: "Quad.in" },
      { x: a.x, angle: 0, duration: 220, ease: "Quad.out" },
    ] });
  }

  // coup reçu : recul et éclair blanc
  encaisser(d, fort) {
    if (CALME) return;
    this.tweens.add({ targets: d.boite, x: d.x - (fort ? 34 : 18) * d.sens, angle: -(fort ? 8 : 3) * d.sens,
      duration: 80, yoyo: true, ease: "Quad.out" });
    const teinte = d.image.isTinted ? TEINTE_OMBRE : null;
    d.image.setTintFill(0xffffff);
    this.time.delayedCall(90, () => (teinte ? d.image.setTint(teinte) : d.image.clearTint()));
  }

  texte(x, y, valeur, couleur, taille = 34) {
    const t = this.add.text(x, y, valeur, { fontFamily: "system-ui", fontStyle: "bold", fontSize: `${taille}px`, color: couleur })
      .setOrigin(0.5).setStroke("#000000", 5);
    this.tweens.add({ targets: t, y: y - 55, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
  }

  // camp = qui frappe ; fort = attaque chargée ou contre-attaque
  frapper(camp, degats, fort) {
    return new Promise((fini) => {
      const a = this.ninjas[camp], d = this.ninjas[1 - camp];
      this.elancer(a, fort);
      this.time.delayedCall(CALME ? 0 : 200, () => { // le projectile part au moment du bond
        const projectile = this.add.circle(a.x + 90 * a.sens, 220, fort ? 22 : 9, a.couleur);
        this.tweens.add({
          targets: projectile, x: d.x - 40 * d.sens * -1, duration: fort ? 260 : 380,
          onComplete: () => {
            projectile.destroy();
            const eclat = this.add.circle(d.x, 220, 10, 0xffffff, 0.9);
            this.tweens.add({ targets: eclat, radius: fort ? 80 : 30, alpha: 0, duration: 300, onComplete: () => eclat.destroy() });
            if (fort && !CALME) { this.cameras.main.shake(260, 0.018); this.gerbe(d.x, 220, a.couleur); }
            this.encaisser(d, fort);
            this.texte(d.x, 130, `−${degats}`, fort ? "#ff5470" : "#eeeaff", fort ? 64 : 30);
            this.time.delayedCall(450, fini);
          },
        });
      });
    });
  }

  // éclats de la couleur de l'école qui frappe
  gerbe(x, y, couleur) {
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18, rayon = 70 + Math.random() * 90;
      const teinte = i % 2 ? SECONDE[couleur] ?? couleur : couleur;
      const eclat = couleur === COULEURS.feu
        ? this.add.circle(x, y, 5 + Math.random() * 6, teinte)
        : this.add.rectangle(x, y, 22, 4, teinte).setRotation(angle);
      this.tweens.add({ targets: eclat, x: x + Math.cos(angle) * rayon, y: y + Math.sin(angle) * rayon,
        alpha: 0, duration: 420, ease: "Quad.out", onComplete: () => eclat.destroy() });
    }
  }

  // réponse fausse : le ninja vacille et grisonne un instant
  rater(camp) {
    const n = this.ninjas[camp];
    this.texte(n.x, 120, "Raté…", "#9a93bd", 30);
    if (!CALME) this.tweens.add({ targets: n.boite, angle: -7 * n.sens, duration: 110, yoyo: true, repeat: 1 });
    return new Promise((fini) => this.time.delayedCall(450, fini));
  }

  // aura qui pulse tant que le ninja est éveillé
  pulser(n, actif) {
    n.pulsation?.remove();
    n.pulsation = null;
    n.aura.setScale(1);
    if (actif && !CALME) n.pulsation = this.tweens.add({ targets: n.aura, scaleX: 1.18, scaleY: 1.1,
      duration: n.couleur === COULEURS.feu ? 480 : 160, yoyo: true, repeat: -1 });
  }

  // KO : ralenti, éclair, grandes lettres
  ko(camp) {
    const x = this.ninjas[camp].x;
    const t = this.add.text(L / 2, H / 2, "K.O.", { fontFamily: "system-ui", fontStyle: "bold", fontSize: "150px", color: "#ff5470" })
      .setOrigin(0.5).setStroke("#000000", 12);
    if (!CALME) {
      this.cameras.main.flash(220);
      this.cameras.main.shake(450, 0.025);
      this.gerbe(x, 220, COULEURS.foudre);
      this.gerbe(x, 220, COULEURS.feu);
      t.setScale(2.4);
      this.tweens.add({ targets: t, scale: 1, duration: 260, ease: "Back.out" });
    }
    return new Promise((fini) => this.time.delayedCall(1100, () => { t.destroy(); fini(); }));
  }

  annoncer(camp, mot) {
    this.texte(this.ninjas[camp].x, 80, mot, "#2ee6e6", 26);
    return new Promise((fini) => this.time.delayedCall(350, fini));
  }
}
