/**
 * Van Tower (id interne « galerie ») : empiler des bagages sur le toit du van.
 * Le bagage glisse de gauche à droite sur un câble, une tape le lâche.
 * Comme pour la truite, les dessins sont en code en attendant les illustrations.
 */
import { bandeau, HAUTEUR, Jeu, LARGEUR, panneau } from "./moteur";

type Ctx = CanvasRenderingContext2D;
type Sorte = "valise" | "surf" | "glaciere" | "tente" | "sac" | "guitare" | "sangle";
type Bagage = { k: Sorte; w: number; h: number };
type Pose = Bagage & { x: number; yb: number };
type Chute = Bagage & { x: number; y: number; vx: number; vy: number };
type Perdu = Chute & { r: number; vr: number };

const RACK = 380;
const ROAD = 466;
const SORTES: Sorte[] = ["valise", "surf", "glaciere", "tente", "sac", "guitare"];

/* eslint-disable @typescript-eslint/no-unused-vars */
const ITEMS: Record<Sorte, { w: number; h: number; d: (c: Ctx, w: number, h: number, logo: HTMLImageElement) => void }> = {

 valise:{w:64,h:40,d(c,w,h,logo){c.fillStyle='#B5653A';c.beginPath();c.roundRect(-w/2,-h/2,w,h,6);c.fill();c.fillStyle='#8A4A28';c.fillRect(-w/2+12,-h/2,5,h);c.fillRect(w/2-17,-h/2,5,h);c.strokeStyle='#5A3018';c.lineWidth=3;c.beginPath();c.moveTo(-8,-h/2);c.lineTo(-8,-h/2-6);c.lineTo(8,-h/2-6);c.lineTo(8,-h/2);c.stroke()}},
 surf:{w:130,h:16,d(c,w,h,logo){c.fillStyle='#FF8A65';c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(-w/2+10,-2,w-20,4);c.fillStyle='#0B2A3C';c.beginPath();c.moveTo(-w/2+14,h/2-2);c.lineTo(-w/2+22,h/2+6);c.lineTo(-w/2+28,h/2-2);c.fill()}},
 glaciere:{w:70,h:42,d(c,w,h,logo){c.fillStyle='#00B1D2';c.beginPath();c.roundRect(-w/2,-h/2+8,w,h-8,5);c.fill();c.fillStyle='#F4F7F8';c.beginPath();c.roundRect(-w/2-2,-h/2,w+4,11,4);c.fill();c.fillStyle='#0B2A3C';c.fillRect(-10,-h/2+13,20,5)}},
 tente:{w:92,h:30,d(c,w,h,logo){c.fillStyle='#3E8E5E';c.beginPath();c.roundRect(-w/2,-h/2,w,h,h/2);c.fill();c.fillStyle='#2C6B45';c.beginPath();c.ellipse(w/2-8,0,7,h/2-1,0,0,7);c.fill();c.fillStyle='#E8D9B0';c.fillRect(-w/4-3,-h/2,6,h);c.fillRect(w/4-3,-h/2,6,h)}},
 sac:{w:52,h:46,d(c,w,h,logo){c.fillStyle='#F2B33D';c.beginPath();c.roundRect(-w/2,-h/2,w,h,12);c.fill();c.fillStyle='#D9962A';c.beginPath();c.roundRect(-w/2+8,0,w-16,h/2-5,6);c.fill();c.strokeStyle='#8A5A14';c.lineWidth=2;c.beginPath();c.moveTo(-w/2+8,4);c.lineTo(w/2-8,4);c.stroke()}},
 guitare:{w:96,h:30,d(c,w,h,logo){c.fillStyle='#7A3E1E';c.fillRect(-4,-4,w/2+2,8);c.fillStyle='#4A2412';c.fillRect(w/2-8,-6,10,12);c.fillStyle='#C9773A';c.beginPath();c.ellipse(-w/2+16,0,16,h/2,0,0,7);c.ellipse(-w/2+38,0,13,h/2-3,0,0,7);c.fill();c.fillStyle='#3A1D0E';c.beginPath();c.arc(-w/2+30,0,5,0,7);c.fill()}},
 sangle:{w:58,h:44,d(c,w,h,logo){c.fillStyle='#D9A441';c.beginPath();c.roundRect(-w/2,-h/2,w,h,4);c.fill();c.strokeStyle='#A87522';c.lineWidth=2;c.strokeRect(-w/2+3,-h/2+3,w-6,h-6);c.fillStyle='#ffffffdd';c.beginPath();c.arc(0,0,15,0,7);c.fill();if(logo.complete&&logo.naturalWidth)c.drawImage(logo,-13,-13,26,26)}}};
/* eslint-enable @typescript-eslint/no-unused-vars */

function dessinBagage(c: Ctx, logo: HTMLImageElement, b: Bagage, x: number, y: number, rot: number) {
  c.save();
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.fillStyle = "#00000022";
  c.fillRect(-b.w / 2 + 3, b.h / 2 - 2, b.w - 6, 4);
  ITEMS[b.k].d(c, b.w, b.h, logo);
  c.restore();
}

function van(c: Ctx, logo: HTMLImageElement) {
  c.fillStyle='#1E1E22';[132,232].forEach(x=>{c.beginPath();c.arc(x,452,18,0,7);c.fill()});
  c.fillStyle='#C9D3D8';[132,232].forEach(x=>{c.beginPath();c.arc(x,452,7,0,7);c.fill()});
  c.fillStyle='#00B1D2';c.beginPath();c.moveTo(86,418);c.lineTo(276,418);c.quadraticCurveTo(286,418,286,432);c.lineTo(286,446);c.lineTo(86,446);c.closePath();c.fill();
  c.fillStyle='#F4F7F8';c.beginPath();c.moveTo(86,418);c.lineTo(86,400);c.quadraticCurveTo(86,388,100,388);c.lineTo(258,388);c.quadraticCurveTo(284,390,286,418);c.closePath();c.fill();
  c.fillStyle='#0B2A3C';c.fillRect(86,416,200,4);
  c.fillStyle='#7FD6EA';[[98,394,40],[144,394,40],[190,394,40]].forEach(([x,y,w])=>{c.beginPath();c.roundRect(x,y,w,18,5);c.fill()});
  c.beginPath();c.moveTo(240,394);c.lineTo(266,394);c.quadraticCurveTo(280,398,281,412);c.lineTo(240,412);c.closePath();c.fill();
  c.fillStyle='#FFE9A8';c.beginPath();c.arc(282,430,5,0,7);c.fill();
  c.fillStyle='#0B2A3C';c.fillRect(84,444,204,6);c.fillRect(238,420,2,24);
  c.fillStyle='#ffffffdd';c.beginPath();c.arc(180,432,12,0,7);c.fill();if(logo.complete&&logo.naturalWidth)c.drawImage(logo,169,421,22,22);
  c.fillStyle='#55606A';c.fillRect(104,RACK,152,5);[110,150,210,250].forEach(x=>c.fillRect(x-2,RACK,4,9));
}

/** Étapes du road trip croisées en montant (hauteur de pile en px). */
const ETAPES = [
  { h: 230, n: "le panneau Hollywood" },
  { h: 520, n: "le Golden Gate" },
  { h: 820, n: "le séquoia géant" },
  { h: 1120, n: "les avions" },
  { h: 1450, n: "la Lune" },
];
function reperes(c: Ctx, t: number) {
  let Y = RACK-ETAPES[0].h;
  c.fillStyle='#7A8F4E';c.beginPath();c.moveTo(-10,Y+90);c.quadraticCurveTo(70,Y-10,190,Y+90);c.fill();
  c.save();c.translate(14,Y+30);c.rotate(-.12);c.fillStyle='#fff';c.font='bold 22px Impact, sans-serif';c.textAlign='left';c.fillText('HOLLYWOOD',0,0);c.restore();
  Y=RACK-ETAPES[1].h;
  c.strokeStyle='#D0482C';c.fillStyle='#D0482C';[30,330].forEach(x=>{c.fillRect(x-7,Y-70,14,200);c.fillRect(x-11,Y-40,22,5);c.fillRect(x-11,Y,22,5)});
  c.fillRect(-10,Y+60,LARGEUR+20,8);c.lineWidth=2;c.beginPath();c.moveTo(-40,Y+30);c.quadraticCurveTo(-10,Y-60,30,Y-68);c.quadraticCurveTo(180,Y+90,330,Y-68);c.quadraticCurveTo(370,Y-60,400,Y+30);c.stroke();
  c.lineWidth=1;for(let x=40;x<330;x+=14){const u=(x-180)/150,cy=Y-68+(1-u*u)*134;c.beginPath();c.moveTo(x,cy);c.lineTo(x,Y+60);c.stroke()}
  Y=RACK-ETAPES[2].h;
  c.fillStyle='#8B4A2B';c.fillRect(300,Y-30,44,190);c.fillStyle='#6E3A22';c.fillRect(312,Y-30,6,190);
  c.fillStyle='#2E5E3A';[[322,Y-70,46,40],[296,Y-30,34,26],[352,Y-20,30,24],[322,Y-120,32,34]].forEach(([x,y,a,b])=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()});
  Y=RACK-ETAPES[3].h;const px=((t*70)%(LARGEUR+260))-130;
  c.fillStyle='#F4F7F8';c.beginPath();c.ellipse(px,Y,48,9,0,0,7);c.fill();c.beginPath();c.moveTo(px-6,Y);c.lineTo(px-22,Y+26);c.lineTo(px-10,Y+26);c.lineTo(px+12,Y);c.fill();c.beginPath();c.moveTo(px-38,Y-2);c.lineTo(px-48,Y-22);c.lineTo(px-40,Y-22);c.lineTo(px-28,Y-2);c.fill();
  c.fillStyle='#00B1D2';c.fillRect(px-40,Y-1,80,3);c.fillStyle='#0B2A3C';for(let i=0;i<6;i++)c.fillRect(px-20+i*8,Y-5,4,3);
  Y=RACK-ETAPES[4].h;
  c.fillStyle='#F4F1DE';c.beginPath();c.arc(270,Y,42,0,7);c.fill();c.fillStyle='#D9D4B8';[[255,Y-12,9],[284,Y+10,12],[262,Y+20,6]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()});
}

export class Galerie extends Jeu {
  pile: Pose[] = [];
  cam = 0;
  cur: Bagage | null = null;
  gx = 180;
  gdir = 1;
  chute: Chute | null = null;
  perdu: Perdu | null = null;
  points = 0;
  combo = 0;
  amp = 0;
  sangle = 0;
  attente = 0.2;
  pop: { txt: string; l: number } | null = null;
  derniere: Sorte | "" = "";
  etape = 0;

  get score() {
    return this.points;
  }
  get n() {
    return this.pile.length;
  }
  reinitialiser() {
    Object.assign(this, { t: 0, pile: [], cam: 0, cur: null, chute: null, perdu: null, points: 0, combo: 0, amp: 0, sangle: 0, attente: 0.2, pop: null, derniere: "", etape: 0 });
    this.nouveau();
  }
  private nouveau() {
    let k: Sorte;
    if (this.n > 2 && this.derniere !== "sangle" && Math.random() < 0.12) k = "sangle";
    else
      do k = SORTES[Math.floor(Math.random() * SORTES.length)];
      while (k === this.derniere);
    this.derniere = k;
    this.cur = { k, w: ITEMS[k].w, h: ITEMS[k].h };
    this.gdir = Math.random() < 0.5 ? 1 : -1;
    this.gx = 180 - this.gdir * 125;
  }
  /** Décalage d'oscillation de l'étage i quand la pile en compte n. */
  private off(i: number, n: number) {
    return n ? this.amp * Math.sin(this.t * 1.7) * ((i + 1) / n) ** 1.5 : 0;
  }
  private haut() {
    return this.n ? this.pile[this.n - 1].yb - this.pile[this.n - 1].h : RACK;
  }
  private vitesse() {
    return Math.min(330, 150 + this.n * 7);
  }
  taper() {
    if (this.relancer()) return;
    if (!this.cur || this.chute) return;
    this.chute = { ...this.cur, x: this.gx, y: this.cam + 150, vx: 0, vy: 0 };
    this.cur = null;
  }
  avancer(dt: number) {
    this.t += dt;
    if (this.etat === "fin") this.fin += dt;
    this.sangle = Math.max(0, this.sangle - dt);
    const n = this.n;
    // La pile oscille plus quand elle est haute et chargée de travers ; la sangle la calme.
    let desequilibre = 0;
    for (const s of this.pile) desequilibre += s.x - 180;
    desequilibre = n ? Math.abs(desequilibre) / n : 0;
    const cible = Math.min(30, Math.max(0, n - 3) * 1.3 + desequilibre * 0.25) * (this.sangle > 0 ? 0.12 : 1);
    this.amp += (cible - this.amp) * Math.min(1, dt * 2);
    this.cam += (Math.min(0, this.haut() - 300) - this.cam) * Math.min(1, dt * 3);
    if (this.pop) {
      this.pop.l -= dt;
      if (this.pop.l <= 0) this.pop = null;
    }
    if (this.etat !== "jeu") {
      const p = this.perdu;
      if (p) {
        p.vy += 1800 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
      }
      return;
    }
    if (this.cur) {
      this.gx += this.gdir * this.vitesse() * dt;
      if (this.gx > 305) {
        this.gx = 305;
        this.gdir = -1;
      }
      if (this.gx < 55) {
        this.gx = 55;
        this.gdir = 1;
      }
    }
    if (!this.cur && !this.chute) {
      this.attente -= dt;
      if (this.attente <= 0) {
        this.nouveau();
        this.attente = 0.25;
      }
    }
    const f = this.chute;
    if (!f) return;
    f.vy += 1800 * dt;
    f.y += f.vy * dt;
    const top = this.haut();
    if (f.y + f.h / 2 < top) return;
    const tx = n ? this.pile[n - 1].x + this.off(n - 1, n) : 180;
    const demi = n ? this.pile[n - 1].w / 2 : 76;
    const dx = f.x - tx;
    this.chute = null;
    if (Math.abs(dx) > demi - 2) {
      // Le centre du bagage dépasse du support : il bascule et la partie s'arrête.
      this.perdu = { ...f, y: top - f.h / 2, vx: Math.sign(dx) * 120, vy: -120, r: 0, vr: Math.sign(dx) * 5 };
      this.terminer();
      return;
    }
    let lx = f.x;
    if (Math.abs(dx) < 5) {
      lx = tx;
      this.combo++;
      this.points += 2;
      this.pop = { txt: this.combo > 1 ? `Parfait ×${this.combo}` : "Parfait !", l: 0.9 };
    } else {
      this.combo = 0;
      this.points += 1;
    }
    if (f.k === "sangle") {
      this.sangle = 6;
      this.pop = { txt: "Sangle Bassi !", l: 0.9 };
    }
    this.pile.push({ k: f.k, w: f.w, h: f.h, x: lx - this.off(n, n + 1), yb: top });
    const hauteur = RACK - this.haut();
    while (this.etape < ETAPES.length && hauteur >= ETAPES[this.etape].h) {
      this.pop = { txt: "Étape : " + ETAPES[this.etape].n.replace(/^(le|la|les) /, ""), l: 1.4 };
      this.etape++;
    }
  }
  dessiner(c: Ctx) {
    const W = LARGEUR;
    const H = HAUTEUR;
    const logo = this.h.logo;
    const nuit = Math.min(1, -this.cam / 900);
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, nuit > 0.5 ? "#141B3A" : "#3D5A8A");
    g.addColorStop(0.55, nuit > 0.5 ? "#3A3F6E" : "#F08A5D");
    g.addColorStop(1, "#FFC27A");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    if (nuit > 0) {
      c.fillStyle = "#fff";
      for (let i = 0; i < 40; i++) {
        c.globalAlpha = nuit * (0.4 + 0.4 * Math.sin(this.t * 2 + i));
        c.fillRect((i * 97) % W, (i * 53) % H, 2, 2);
      }
      c.globalAlpha = 1;
    }
    c.save();
    c.translate(0, -this.cam);
    c.fillStyle = "#FFD98A";
    c.beginPath();
    c.arc(80, 372, 34, 0, 7);
    c.fill();
    c.fillStyle = "#1F6F8B";
    c.fillRect(0, 372, W, ROAD - 372);
    c.fillStyle = "#ffffff55";
    for (let i = 0; i < 6; i++) c.fillRect((i * 67 + this.t * 8) % W, 385 + (i % 3) * 22, 26, 2);
    c.fillStyle = "#1B2A33";
    const palmier = (x: number, s: number) => {
      c.fillRect(x - 2 * s, ROAD - 110 * s, 4 * s, 110 * s);
      for (let k = 0; k < 5; k++) {
        c.save();
        c.translate(x, ROAD - 110 * s);
        c.rotate(-1.4 + k * 0.7);
        c.beginPath();
        c.ellipse(18 * s, 0, 20 * s, 4 * s, 0, 0, 7);
        c.fill();
        c.restore();
      }
    };
    palmier(30, 1);
    palmier(330, 1.25);
    palmier(300, 0.8);
    c.fillStyle = "#3B3F45";
    c.fillRect(0, ROAD, W, H + 400);
    c.fillStyle = "#F2D06B";
    for (let i = 0; i < 6; i++) c.fillRect(i * 70 - 10, ROAD + 40, 36, 4);
    reperes(c, this.t);
    van(c, logo);
    const n = this.n;
    this.pile.forEach((s, i) => dessinBagage(c, logo, s, s.x + this.off(i, n), s.yb - s.h / 2, this.off(i, n) * 0.004));
    if (this.sangle > 0 && n) {
      c.strokeStyle = "#D9A441";
      c.lineWidth = 3;
      c.setLineDash([6, 4]);
      c.beginPath();
      c.moveTo(110, RACK + 4);
      c.lineTo(this.pile[n - 1].x + this.off(n - 1, n), this.haut());
      c.lineTo(250, RACK + 4);
      c.stroke();
      c.setLineDash([]);
    }
    if (this.chute) dessinBagage(c, logo, this.chute, this.chute.x, this.chute.y, 0);
    if (this.perdu) dessinBagage(c, logo, this.perdu, this.perdu.x, this.perdu.y, this.perdu.r);
    c.restore();
    // Câble et chariot
    c.strokeStyle = "#0B2A3C";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 62);
    c.lineTo(W, 62);
    c.stroke();
    if (this.cur) {
      const x = this.gx;
      c.fillStyle = "#0B2A3C";
      c.beginPath();
      c.roundRect(x - 14, 56, 28, 12, 4);
      c.fill();
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 68);
      c.lineTo(x, 150 - this.cur.h / 2);
      c.stroke();
      dessinBagage(c, logo, this.cur, x, 150, 0);
    }
    if (this.pop) {
      c.globalAlpha = Math.min(1, this.pop.l * 2);
      c.fillStyle = "#FFD15C";
      c.font = `28px ${this.h.policeTitre}`;
      c.textAlign = "center";
      c.fillText(this.pop.txt, W / 2, 230 - (0.9 - this.pop.l) * 30);
      c.globalAlpha = 1;
    }
    const info = this.sangle > 0 ? `Sangle Bassi · ${Math.ceil(this.sangle)} s` : this.combo > 1 ? `Combo parfait ×${this.combo}` : "";
    bandeau(c, this.h, this.points, this.record, info);
    if (this.etat === "menu") panneau(c, this.h, "Van Tower", ["Tape pour lâcher le bagage.", "Empile tout sur le toit du van,", "sans rien faire tomber !"], this.t);
    if (this.etat === "fin" && this.fin > 0.5) {
      const etape = this.etape ? `Tu as atteint ${ETAPES[this.etape - 1].n} !` : `${n} bagage${n > 1 ? "s" : ""} chargé${n > 1 ? "s" : ""}`;
      panneau(c, this.h, "Tout est tombé !", [`Score : ${this.points} · Record : ${this.record}`, etape, this.lignePlace()], this.t);
    }
  }
}
