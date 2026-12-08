/**
 * Moteur des deux mini-jeux de la truite (canvas 2D, sans dépendance).
 * Tout est dessiné en code pour l'instant : chaque fonction de dessin
 * (truite, hamecon, mouche, décors…) sera remplacée par les illustrations
 * faites main de la liste, sans toucher aux règles du jeu.
 */

export type JeuId = "remontee" | "flappy";

export const LARGEUR = 360;
export const HAUTEUR = 540;

type Ctx = CanvasRenderingContext2D;
type Boite = { x: number; y: number; w: number; h: number };
type Bonus = { k: "mouche" | "logo"; x: number; y: number; pris?: boolean };
type Etat = "menu" | "jeu" | "fin";

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const touche = (a: Boite, b: Boite) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const boucle = (v: number, n: number) => ((v % n) + n) % n;

/** Points de campagne gagnés selon la place dans le classement du jour (top 10). */
export const POINTS_DU_JOUR = [50, 40, 30, 25, 20, 15, 10, 8, 6, 5];

export type Habillage = { logo: HTMLImageElement; policeTitre: string };

/* ---------- Dessins (à remplacer par les illustrations) ---------- */

function truite(c: Ctx, x: number, y: number, ang: number, t: number, bouclier: number) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  const wag = Math.sin(t * 14) * 5;
  c.fillStyle = "#5E7F3A";
  c.beginPath();
  c.moveTo(-24, 0);
  c.lineTo(-40, -12 + wag * 0.4);
  c.lineTo(-37, 0);
  c.lineTo(-40, 12 + wag * 0.4);
  c.closePath();
  c.fill();
  const g = c.createLinearGradient(0, -13, 0, 13);
  g.addColorStop(0, "#6B8E3D");
  g.addColorStop(0.45, "#C9C27A");
  g.addColorStop(0.6, "#F2E9D0");
  g.addColorStop(1, "#FFFFFF");
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#FF8A9A";
  c.globalAlpha = 0.75;
  c.beginPath();
  c.ellipse(-2, 1, 22, 3.2, 0, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;
  c.fillStyle = "#2E3A1C";
  for (const [a, b] of [[-14, -6], [-6, -8], [2, -7], [10, -5], [-10, -2], [6, -3], [-18, 3]]) {
    c.beginPath();
    c.arc(a, b, 1.4, 0, 7);
    c.fill();
  }
  c.fillStyle = "#6B8E3D";
  c.beginPath();
  c.moveTo(-6, -11);
  c.quadraticCurveTo(0, -20, 6, -11);
  c.fill();
  c.beginPath();
  c.moveTo(-2, 10);
  c.lineTo(6, 17 + wag * 0.2);
  c.lineTo(8, 10);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(17, -3, 4, 0, 7);
  c.fill();
  c.fillStyle = "#111";
  c.beginPath();
  c.arc(18.2, -3, 2.2, 0, 7);
  c.fill();
  c.strokeStyle = "#3b4a22";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(22, 4);
  c.quadraticCurveTo(25, 5, 27, 3);
  c.stroke();
  c.restore();
  // Le bouclier clignote pendant sa dernière seconde et demie.
  if (bouclier > 0 && !(bouclier < 1.5 && Math.floor(t * 10) % 2)) {
    c.save();
    c.strokeStyle = "#00B1D2";
    c.lineWidth = 3;
    c.globalAlpha = 0.6 + 0.3 * Math.sin(t * 8);
    c.beginPath();
    c.arc(x, y, 36, 0, 7);
    c.stroke();
    c.restore();
  }
}

function hamecon(c: Ctx, x: number, yHaut: number, yBas: number) {
  c.strokeStyle = "#E8EEF1";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x, yHaut);
  c.lineTo(x, yBas - 14);
  c.stroke();
  c.fillStyle = "#FF5A5A";
  c.beginPath();
  c.arc(x, yBas - 34, 5, 0, 7);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(x, yBas - 34, 5, Math.PI, 0);
  c.fill();
  c.strokeStyle = "#B8C4CC";
  c.lineWidth = 3;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, yBas - 14);
  c.lineTo(x, yBas - 4);
  c.arc(x + 6, yBas - 4, 6, Math.PI, 0, true);
  c.lineTo(x + 12, yBas - 10);
  c.stroke();
  c.lineCap = "butt";
}

function mouche(c: Ctx, x: number, y: number, t: number) {
  c.fillStyle = "#ffffffaa";
  c.beginPath();
  c.ellipse(x - 4, y - 6 + Math.sin(t * 40), 5, 3, -0.6, 0, 7);
  c.ellipse(x + 4, y - 6 - Math.sin(t * 40), 5, 3, 0.6, 0, 7);
  c.fill();
  c.fillStyle = "#2A2A2A";
  c.beginPath();
  c.ellipse(x, y, 6, 3.5, 0, 0, 7);
  c.fill();
  c.fillStyle = "#FFD15C";
  c.font = "800 10px system-ui, sans-serif";
  c.textAlign = "center";
  c.fillText("×2", x, y + 16);
}

function bonusLogo(c: Ctx, h: Habillage, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  const s = 1 + 0.06 * Math.sin(t * 6);
  c.scale(s, s);
  c.fillStyle = "#ffffffdd";
  c.beginPath();
  c.arc(0, 0, 17, 0, 7);
  c.fill();
  if (h.logo.complete && h.logo.naturalWidth) c.drawImage(h.logo, -15, -15, 30, 30);
  c.restore();
}

function dessinBonus(c: Ctx, h: Habillage, b: Bonus, t: number) {
  if (b.k === "mouche") mouche(c, b.x, b.y, t);
  else bonusLogo(c, h, b.x, b.y, t);
}

function bandeau(c: Ctx, h: Habillage, score: number, record: number, info: string) {
  c.fillStyle = "#0B2A3Ccc";
  c.beginPath();
  c.roundRect(10, 10, LARGEUR - 20, 40, 12);
  c.fill();
  c.fillStyle = "#fff";
  c.textAlign = "left";
  c.font = `26px ${h.policeTitre}`;
  c.fillText(String(score), 22, 40);
  c.textAlign = "right";
  c.font = "600 12px system-ui, sans-serif";
  c.fillStyle = "#9CC3D1";
  c.fillText("Record " + record, LARGEUR - 22, 28);
  if (info) {
    c.fillStyle = "#FFD15C";
    c.fillText(info, LARGEUR - 22, 43);
  }
}

function panneau(c: Ctx, h: Habillage, titre: string, lignes: string[], t: number) {
  c.fillStyle = "#0B2A3Cd9";
  c.beginPath();
  c.roundRect(30, 150, LARGEUR - 60, 220, 20);
  c.fill();
  c.strokeStyle = "#00B1D2";
  c.lineWidth = 3;
  c.stroke();
  c.textAlign = "center";
  c.fillStyle = "#00B1D2";
  c.font = `34px ${h.policeTitre}`;
  c.fillText(titre, LARGEUR / 2, 205);
  c.fillStyle = "#EAF7FB";
  c.font = "600 15px system-ui, sans-serif";
  lignes.forEach((l, i) => c.fillText(l, LARGEUR / 2, 245 + i * 26));
  c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5);
  c.fillStyle = "#FF8A65";
  c.font = "800 15px system-ui, sans-serif";
  c.fillText("Tape pour jouer", LARGEUR / 2, 345);
  c.globalAlpha = 1;
}

/* ---------- Socle commun ---------- */

export abstract class Jeu {
  etat: Etat = "menu";
  t = 0;
  fin = 0;
  defilement = 0;
  constructor(
    protected h: Habillage,
    public record: number,
    /** Appelé à chaque fin de partie avec le score. */
    protected surFin: (score: number) => void,
    /** Classement du jour utilisé pour estimer la place (démo). */
    protected classementDuJour: () => number[],
  ) {}
  abstract get score(): number;
  abstract reinitialiser(): void;
  abstract taper(): void;
  abstract avancer(dt: number): void;
  abstract dessiner(c: Ctx): void;

  protected terminer() {
    if (this.etat !== "jeu") return;
    this.etat = "fin";
    this.fin = 0;
    this.record = Math.max(this.record, this.score);
    this.surFin(this.score);
  }
  protected lignePlace() {
    const sc = this.score;
    const rang = this.classementDuJour().filter((s) => s > sc).length;
    return sc > 0 && rang < 10 ? `${rang + 1}e du jour : +${POINTS_DU_JOUR[rang]} pts campagne` : "Hors top 10 du jour";
  }
  /** Retourne true si la tape relance une partie. */
  protected relancer() {
    if (this.etat === "jeu") return false;
    if (this.etat === "fin" && this.fin < 0.5) return true;
    this.reinitialiser();
    this.etat = "jeu";
    return true;
  }
}

/* ---------- Jeu 1 : La Remontée ---------- */

const SOL = 430;
type Obstacle = { k: "caillou" | "cascade" | "hamecon"; x: number; w: number; h: number; vu?: boolean };

export class Remontee extends Jeu {
  y = SOL - 6;
  vy = 0;
  enLair = false;
  vitesse = 210;
  distance = 0;
  bonusPts = 0;
  obstacles: Obstacle[] = [];
  bonus: Bonus[] = [];
  prochain = 1;
  x2 = 0;
  bouclier = 0;
  invincible = 0;
  gouttes: { x: number; y: number; vx: number; vy: number; l: number }[] = [];

  get score() {
    return Math.floor(this.distance / 12) + this.bonusPts;
  }
  reinitialiser() {
    Object.assign(this, { t: 0, y: SOL - 6, vy: 0, enLair: false, vitesse: 210, distance: 0, bonusPts: 0, obstacles: [], bonus: [], prochain: 1, x2: 0, bouclier: 0, invincible: 0, gouttes: [] });
  }
  taper() {
    if (this.relancer()) return;
    if (!this.enLair) {
      this.vy = -760;
      this.enLair = true;
      for (let i = 0; i < 6; i++) this.gouttes.push({ x: 80, y: SOL, vx: rnd(-80, 40), vy: rnd(-180, -60), l: 0.5 });
    }
  }
  avancer(dt: number) {
    this.t += dt;
    if (this.etat === "fin") this.fin += dt;
    const enJeu = this.etat === "jeu";
    this.defilement += (enJeu ? this.vitesse : 120) * dt;
    if (!enJeu) return;
    // Accélère vite au début puis plafonne vers 440.
    this.vitesse = 210 + 230 * (1 - Math.exp(-this.distance / 4000));
    this.distance += this.vitesse * dt;
    if (this.enLair) {
      this.vy += 2100 * dt;
      this.y += this.vy * dt;
      if (this.y >= SOL - 6) {
        this.y = SOL - 6;
        this.vy = 0;
        this.enLair = false;
      }
    }
    this.x2 = Math.max(0, this.x2 - dt);
    this.bouclier = Math.max(0, this.bouclier - dt);
    this.invincible = Math.max(0, this.invincible - dt);
    this.prochain -= dt;
    if (this.prochain <= 0) {
      const r = Math.random();
      const k: Obstacle["k"] = this.distance < 1200 ? (r < 0.6 ? "caillou" : "cascade") : r < 0.4 ? "caillou" : r < 0.7 ? "cascade" : "hamecon";
      const o: Obstacle = { k, x: LARGEUR + 20, w: 18, h: 0 };
      if (k === "caillou") Object.assign(o, { w: rnd(32, 46), h: rnd(24, 34) });
      else if (k === "cascade") Object.assign(o, { w: 26, h: rnd(60, 78) });
      this.obstacles.push(o);
      const q = Math.random();
      if (q < 0.195) this.bonus.push({ k: q < 0.07 ? "logo" : "mouche", x: LARGEUR + 20 + rnd(90, 160), y: SOL - rnd(90, 140) });
      this.prochain = rnd(1.05, 1.6) * (210 / this.vitesse) ** 0.3;
    }
    const moi = { x: 62, y: this.y - 8, w: 36, h: 16 };
    for (const o of this.obstacles) {
      o.x -= this.vitesse * dt;
      const boite =
        o.k === "hamecon"
          ? { x: o.x - 2, y: 0, w: 18, h: SOL - 62 }
          : o.k === "cascade"
            ? { x: o.x + 4, y: SOL - o.h, w: o.w - 8, h: o.h }
            : { x: o.x + 4, y: SOL - o.h + 4, w: o.w - 8, h: o.h };
      if (!o.vu && this.invincible <= 0 && touche(moi, boite)) {
        o.vu = true;
        if (this.bouclier > 0) {
          this.bouclier = 0;
          this.invincible = 1;
        } else this.terminer();
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -80);
    for (const b of this.bonus) {
      b.x -= this.vitesse * dt;
      if (!b.pris && touche(moi, { x: b.x - 14, y: b.y - 14, w: 28, h: 28 })) {
        b.pris = true;
        if (b.k === "mouche") {
          this.x2 = 6;
          this.bonusPts += 20;
        } else {
          this.bouclier = 6;
          this.bonusPts += 10;
        }
      }
    }
    this.bonus = this.bonus.filter((b) => b.x > -30 && !b.pris);
    if (this.x2 > 0) this.distance += this.vitesse * dt;
    for (const p of this.gouttes) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.l -= dt;
    }
    this.gouttes = this.gouttes.filter((p) => p.l > 0);
  }
  dessiner(c: Ctx) {
    const s = this.defilement;
    const W = LARGEUR;
    let g = c.createLinearGradient(0, 0, 0, SOL);
    g.addColorStop(0, "#7FD6EA");
    g.addColorStop(1, "#D9F4FA");
    c.fillStyle = g;
    c.fillRect(0, 0, W, SOL);
    c.fillStyle = "#FFE9A8";
    c.beginPath();
    c.arc(290, 90, 26, 0, 7);
    c.fill();
    const collines = (coul: string, base: number, amp: number, per: number, vit: number) => {
      c.fillStyle = coul;
      c.beginPath();
      c.moveTo(0, SOL);
      for (let x = 0; x <= W; x += 8) {
        const u = (x + s * vit) / per;
        c.lineTo(x, base - amp * (Math.sin(u) * 0.6 + Math.sin(u * 2.3 + 1) * 0.4));
      }
      c.lineTo(W, SOL);
      c.fill();
    };
    collines("#5BA6C0", 300, 50, 90, 0.15);
    collines("#2F7C5E", 360, 34, 60, 0.35);
    c.fillStyle = "#24614A";
    for (let i = 0; i < 9; i++) {
      const x = boucle(i * 53 - s * 0.6, W + 60) - 30;
      c.beginPath();
      c.moveTo(x, SOL - 8);
      c.lineTo(x + 10, SOL - 46);
      c.lineTo(x + 20, SOL - 8);
      c.fill();
    }
    g = c.createLinearGradient(0, SOL, 0, HAUTEUR);
    g.addColorStop(0, "#00B1D2");
    g.addColorStop(1, "#0B4F6C");
    c.fillStyle = g;
    c.fillRect(0, SOL - 6, W, HAUTEUR - SOL + 6);
    c.strokeStyle = "#ffffff80";
    c.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const x = boucle(i * 70 - s, W + 70) - 35;
      const y = SOL + 12 + (i % 3) * 28;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 10, y - 5, x + 20, y);
      c.stroke();
    }
    for (const o of this.obstacles) {
      if (o.k === "caillou") {
        c.fillStyle = "#6E7B83";
        c.beginPath();
        c.moveTo(o.x, SOL + 4);
        c.quadraticCurveTo(o.x + 2, SOL - o.h, o.x + o.w * 0.45, SOL - o.h);
        c.quadraticCurveTo(o.x + o.w, SOL - o.h + 4, o.x + o.w, SOL + 4);
        c.fill();
        c.fillStyle = "#8F9DA5";
        c.beginPath();
        c.ellipse(o.x + o.w * 0.38, SOL - o.h + 7, o.w * 0.2, 4, -0.3, 0, 7);
        c.fill();
      } else if (o.k === "cascade") {
        c.fillStyle = "#5C6970";
        c.fillRect(o.x - 6, SOL - o.h - 8, o.w + 12, 12);
        const fg = c.createLinearGradient(o.x, 0, o.x + o.w, 0);
        fg.addColorStop(0, "#BFF1FB");
        fg.addColorStop(0.5, "#fff");
        fg.addColorStop(1, "#8EE3F3");
        c.fillStyle = fg;
        c.fillRect(o.x, SOL - o.h + 4, o.w, o.h);
        c.strokeStyle = "#00B1D2";
        c.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const yy = SOL - o.h + ((this.t * 120 + k * 25) % o.h);
          c.beginPath();
          c.moveTo(o.x + 4, yy);
          c.lineTo(o.x + o.w - 4, yy + 6);
          c.stroke();
        }
        c.fillStyle = "#fff";
        c.beginPath();
        c.ellipse(o.x + o.w / 2, SOL, o.w * 0.9, 6, 0, 0, 7);
        c.fill();
      } else hamecon(c, o.x, 0, SOL - 56);
    }
    for (const b of this.bonus) dessinBonus(c, this.h, b, this.t);
    c.fillStyle = "#fff";
    for (const p of this.gouttes) {
      c.globalAlpha = p.l * 2;
      c.beginPath();
      c.arc(p.x, p.y, 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    if (!(this.invincible > 0 && Math.floor(this.t * 12) % 2)) {
      const ang = this.enLair ? Math.max(-0.5, Math.min(0.5, this.vy / 1400)) : Math.sin(this.t * 6) * 0.05;
      truite(c, 80, this.y, ang, this.t, this.bouclier);
    }
    if (!this.enLair) {
      c.fillStyle = "#00B1D2";
      c.globalAlpha = 0.75;
      c.fillRect(40, SOL - 2, 90, 10);
      c.globalAlpha = 1;
    }
    const info = this.x2 > 0 ? `Mouche ×2 · ${Math.ceil(this.x2)} s` : this.bouclier > 0 ? `Bouclier Bassi · ${Math.ceil(this.bouclier)} s` : "";
    bandeau(c, this.h, this.score, this.record, info);
    if (this.etat === "menu") panneau(c, this.h, "La Remontée", ["Tape pour bondir hors de l'eau.", "Saute cailloux et cascades,", "reste sous les hameçons !"], this.t);
    if (this.etat === "fin") panneau(c, this.h, "Ferrée !", [`Score : ${this.score}`, `Record : ${this.record}`, this.lignePlace()], this.t);
  }
}

/* ---------- Jeu 2 : Flappy Truite ---------- */

const SURFACE = 70;
const FOND = 480;
type Porte = { x: number; gy: number; ecart: number; w: number; passee: boolean };

export class Flappy extends Jeu {
  y = 260;
  vy = 0;
  portes: Porte[] = [];
  bonus: Bonus[] = [];
  dernierTrou: number | null = null;
  prochain = 0;
  points = 0;
  bulles: { x: number; y: number; r: number; l: number }[] = [];
  bouclier = 0;
  x2 = 0;
  invincible = 0;

  get score() {
    return this.points;
  }
  reinitialiser() {
    Object.assign(this, { t: 0, y: 260, vy: 0, portes: [], bonus: [], dernierTrou: null, prochain: 0, points: 0, bulles: [], bouclier: 0, x2: 0, invincible: 0 });
  }
  taper() {
    const relance = this.relancer();
    if (relance && this.etat !== "jeu") return;
    this.vy = -380;
    if (!relance) for (let i = 0; i < 3; i++) this.bulles.push({ x: 60, y: this.y + rnd(-4, 8), r: rnd(2, 4), l: 1 });
  }
  avancer(dt: number) {
    this.t += dt;
    if (this.etat === "fin") this.fin += dt;
    const vit = this.etat === "jeu" ? 150 + Math.min(70, this.points * 2) : 60;
    this.defilement += vit * dt;
    if (Math.random() < dt * 3) this.bulles.push({ x: rnd(0, LARGEUR), y: FOND, r: rnd(1.5, 3.5), l: 3 });
    for (const b of this.bulles) {
      b.y -= 40 * dt;
      b.l -= dt * 0.4;
    }
    this.bulles = this.bulles.filter((b) => b.l > 0 && b.y > SURFACE);
    if (this.etat !== "jeu") {
      this.y = 260 + Math.sin(this.t * 2.5) * 12;
      return;
    }
    this.vy = Math.min(520, this.vy + 1250 * dt);
    this.y += this.vy * dt;
    if (this.y < SURFACE + 14) {
      this.y = SURFACE + 14;
      this.vy = 0;
    }
    this.invincible = Math.max(0, this.invincible - dt);
    this.bouclier = Math.max(0, this.bouclier - dt);
    this.x2 = Math.max(0, this.x2 - dt);
    this.prochain -= dt * vit;
    if (this.prochain <= 0) {
      // Trou placé n'importe où, rarement deux fois de suite à la même hauteur, et de plus en plus étroit.
      const ecart = Math.max(118, 160 - this.points * 2);
      const bas = SURFACE + 25;
      const haut = FOND - 30 - ecart;
      const prec = this.dernierTrou ?? (bas + haut) / 2;
      let gy: number;
      do gy = rnd(bas, haut);
      while (Math.abs(gy - prec) < 60 && Math.random() < 0.8);
      this.dernierTrou = gy;
      this.portes.push({ x: LARGEUR + 30, gy, ecart, w: 44, passee: false });
      // Bonus entre deux portes, collé à la surface ou au fond : il faut prendre un risque.
      if (this.portes.length > 1 && Math.random() < 0.35) {
        const enHaut = Math.random() < 0.5;
        this.bonus.push({ k: Math.random() < 0.25 ? "logo" : "mouche", x: LARGEUR + 30 + 44 + 88, y: enHaut ? rnd(SURFACE + 25, SURFACE + 60) : rnd(FOND - 70, FOND - 35) });
      }
      this.prochain = 220;
    }
    const moi = { x: 62, y: this.y - 9, w: 38, h: 18 };
    for (const p of this.portes) {
      p.x -= vit * dt;
      const dessus = { x: p.x, y: 0, w: p.w, h: p.gy };
      const dessous = { x: p.x, y: p.gy + p.ecart, w: p.w, h: HAUTEUR };
      if (this.invincible <= 0 && (touche(moi, dessus) || touche(moi, dessous))) {
        if (this.bouclier > 0) {
          this.bouclier = 0;
          this.invincible = 1;
        } else this.terminer();
      }
      if (!p.passee && p.x + p.w < 62) {
        p.passee = true;
        this.points += this.x2 > 0 ? 2 : 1;
      }
    }
    for (const b of this.bonus) {
      b.x -= vit * dt;
      if (!b.pris && touche(moi, { x: b.x - 13, y: b.y - 13, w: 26, h: 26 })) {
        b.pris = true;
        if (b.k === "mouche") this.x2 = 6;
        else this.bouclier = 6;
      }
    }
    this.bonus = this.bonus.filter((b) => b.x > -30 && !b.pris);
    this.portes = this.portes.filter((p) => p.x > -60);
    if (this.y > FOND - 10) this.terminer();
  }
  dessiner(c: Ctx) {
    const s = this.defilement;
    const W = LARGEUR;
    c.fillStyle = "#BDEFF9";
    c.fillRect(0, 0, W, SURFACE);
    const g = c.createLinearGradient(0, SURFACE, 0, HAUTEUR);
    g.addColorStop(0, "#00B1D2");
    g.addColorStop(0.6, "#06779A");
    g.addColorStop(1, "#0B2A3C");
    c.fillStyle = g;
    c.fillRect(0, SURFACE, W, HAUTEUR - SURFACE);
    c.fillStyle = "#ffffff26";
    for (let i = 0; i < 5; i++) {
      const x = boucle(i * 90 - s * 0.3, W + 120) - 60;
      c.beginPath();
      c.moveTo(x, SURFACE);
      c.lineTo(x + 40, SURFACE);
      c.lineTo(x + 90, FOND);
      c.lineTo(x + 20, FOND);
      c.fill();
    }
    c.strokeStyle = "#fff";
    c.lineWidth = 3;
    c.beginPath();
    for (let x = 0; x <= W; x += 6) c.lineTo(x, SURFACE + Math.sin((x + s) / 18) * 3);
    c.stroke();
    c.fillStyle = "#ffffff66";
    for (const b of this.bulles) {
      c.beginPath();
      c.arc(b.x, b.y, b.r, 0, 7);
      c.fill();
    }
    for (const p of this.portes) {
      c.fillStyle = "#8B5A2B";
      c.fillRect(p.x - 6, SURFACE - 16, p.w + 12, 10);
      for (let k = 0; k < 3; k++) hamecon(c, p.x + 8 + k * 14, SURFACE - 8, p.gy - (k === 1 ? 0 : 14));
      const by = p.gy + p.ecart;
      c.fillStyle = "#2F7C5E";
      for (let k = 0; k < 3; k++) {
        const x0 = p.x + k * 15;
        c.beginPath();
        c.moveTo(x0, FOND);
        for (let y = FOND; y >= by; y -= 10) c.lineTo(x0 + 7 + Math.sin(y / 14 + this.t * 3 + k) * 5, y);
        c.lineTo(x0 + 14, FOND);
        c.fill();
      }
      c.fillStyle = "#46A07A";
      c.beginPath();
      c.ellipse(p.x + p.w / 2, by + 4, p.w / 2 + 4, 7, 0, 0, 7);
      c.fill();
    }
    for (const b of this.bonus) dessinBonus(c, this.h, b, this.t);
    c.fillStyle = "#C9A66B";
    c.fillRect(0, FOND, W, HAUTEUR - FOND);
    c.fillStyle = "#8C7350";
    for (let i = 0; i < 14; i++) {
      const x = boucle(i * 31 - s, W + 40) - 20;
      c.beginPath();
      c.ellipse(x, FOND + 6 + (i % 3) * 14, 9, 5, 0, 0, 7);
      c.fill();
    }
    if (!(this.invincible > 0 && Math.floor(this.t * 12) % 2)) {
      truite(c, 80, this.y, this.etat === "jeu" ? Math.max(-0.45, Math.min(0.6, this.vy / 700)) : 0, this.t, this.bouclier);
    }
    const info = [this.x2 > 0 ? `×2 · ${Math.ceil(this.x2)} s` : "", this.bouclier > 0 ? `Bouclier · ${Math.ceil(this.bouclier)} s` : ""].filter(Boolean).join(" · ");
    bandeau(c, this.h, this.points, this.record, info);
    if (this.etat === "menu") panneau(c, this.h, "Flappy Truite", ["Tape pour donner un coup de queue.", "Passe entre les lignes de pêche", "et les algues, sans toucher le fond."], this.t);
    if (this.etat === "fin") panneau(c, this.h, "Ferrée !", [`Score : ${this.points}`, `Record : ${this.record}`, this.lignePlace()], this.t);
  }
}
