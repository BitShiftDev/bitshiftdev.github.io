// Ein Maskottchen wandert auf seiner Projektseite beim Scrollen mit und zieht eine Spur hinter sich her.
// Figur, Spur und Stationen legt die Seite fest: js/myko.js, js/pom.js, js/dayli.js, js/flip.js.
//
// Der Weg entsteht aus dem Layout: Die Figur läuft auf Oberkanten von Bildern und auf freien Linien neben
// Überschriften. Dazwischen klettert sie am Rand entlang. Ist der Rand zu schmal, versinkt sie in der
// Kante, und nur die Spur wächst weiter, bis die Figur an der nächsten Kante wieder auftaucht.
// Eine Stelle, an der sie Text oder Links verdecken würde, lässt sie aus.

const HOEHE = 23; // Pixel je Einzelbild, die Breite hängt von der Figur ab

// Reihenfolge der Bilder in bilder/…-laeuft.png
const POSEN = {
  ruhig: [[0, 3200], [1, 160]],
  freude: [[2, 700], [3, 180], [2, 120], [3, 180]],
  schaut: [[4, 1800], [0, 1400]],
  staunt: [[5, 1000]],
  denkt: [[6, 260], [7, 260], [8, 260], [9, 260]],
  schlaeft: [[10, 700], [11, 700]],
  winkt: [[12, 280], [13, 280]],
};
const GANG = { rechts: 14, links: 18, runter: 22, hoch: 26 };

const HUEPFER = [[2, 90, 0], [3, 90, 3], [3, 110, 5], [3, 90, 3], [2, 110, 0], [3, 90, 3], [3, 90, 3], [2, 500, 0]];
const POSE_DAUER = 4500; // danach steht sie still, damit beim Lesen nichts zappelt

const haupt = document.querySelector("main.detail");
const leiste = haupt.querySelector(".inhaltsliste");
const wenigBewegung = matchMedia("(prefers-reduced-motion: reduce)");

const ebene = document.createElement("div");
ebene.className = "wander-weg";
ebene.setAttribute("aria-hidden", "true");
const zeichnung = document.createElementNS("http://www.w3.org/2000/svg", "svg");

const fenster = document.createElement("div");
fenster.className = "wanderer";
const bilder = document.createElement("div");
fenster.append(bilder);
ebene.append(zeichnung, fenster);

const knopf = document.createElement("button");
knopf.type = "button";
knopf.className = "wander-knopf";

let figur = null; // { name, breite, spur, plane }
let spur = null;
let weg = null;
let ort = 0; // zurückgelegte Strecke auf dem Weg
let gewachsen = 0; // so weit reicht die Spur
let angehalten = false;
let laeuft = false;
let letzteZeit = 0;
let letztesScrollen = 0;
let schritt = 0;
let richtung = "rechts";
let uhr = 0;

/* Weg aus dem Layout */

const klemme = (wert, unten, oben) => Math.max(unten, Math.min(oben, wert));

function kasten(element) {
  const r = element.getBoundingClientRect();
  return { l: r.left, r: r.right, o: r.top + scrollY, u: r.bottom + scrollY };
}

function hindernisse() {
  const liste = [];
  const bereich = document.createRange();
  const texte = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texte.nextNode()) {
    const text = texte.currentNode;
    if (!text.data.trim() || ebene.contains(text)) continue;
    bereich.selectNodeContents(text);
    for (const r of bereich.getClientRects()) {
      if (r.width) liste.push({ l: r.left, r: r.right, o: r.top + scrollY, u: r.bottom + scrollY });
    }
  }
  for (const e of document.querySelectorAll("img, .weitere .karten a, .wander-knopf")) liste.push(kasten(e));
  return liste;
}

// Freies Stück auf der Linie y zwischen l und r, das an der gewünschten Seite beginnt.
function freiesStueck(liste, y, l, r, seite, groesse) {
  for (const h of liste) {
    if (h.u <= y - groesse.h || h.o >= y - 1 || h.r <= l || h.l >= r) continue;
    if (seite === "L") r = Math.min(r, h.l - 8);
    else l = Math.max(l, h.r + 8);
  }
  return r - l >= groesse.b ? { l, r } : null;
}

function plane() {
  const seitenbreite = document.documentElement.clientWidth;
  const faktor = seitenbreite >= 1100 ? 3 : 2;
  const groesse = { b: figur.breite * faktor, h: HOEHE * faktor };
  const liste = hindernisse();

  const ersteReihe = haupt.querySelector(".reihe");
  const inhalt = kasten(ersteReihe);
  const rand = seitenbreite - inhalt.r;
  const breiterRand = rand >= groesse.b + 8;
  const rechts = { x: inhalt.r + Math.min(rand / 2, 64), klettern: breiterRand };

  const spalte = kasten(ersteReihe.querySelector("figure")).l - kasten(ersteReihe.firstElementChild).r;
  const zweispaltig = spalte > 0;
  const links = zweispaltig
    ? { x: inhalt.l + ersteReihe.firstElementChild.offsetWidth + spalte / 2, klettern: spalte >= groesse.b + 8 }
    : { x: inhalt.l - Math.min(rand / 2, 64), klettern: breiterRand };

  const kanten = [];
  let seite = "R"; // hier verlässt die Figur die letzte Kante

  // Läuft auf der Linie y bis zur Seite `nach`. Ist kein Platz, fällt die Station aus.
  const kante = (y, l, r, nach, pose) => {
    const frei = freiesStueck(liste, y, l, r, seite, groesse);
    if (!frei) return false;
    // Muss sie auf die andere Seite, darf unterwegs nichts im Weg stehen.
    if (seite !== nach && (frei.l > l + 1 || frei.r < r - 1)) return false;
    kanten.push({ y, l: frei.l + groesse.b / 2, r: frei.r - groesse.b / 2, von: seite, nach, pose });
    seite = nach;
    return true;
  };
  // Von rechts hinein und wieder zurück
  const vorsprung = (y, pose) => {
    if (seite === "L") return false;
    return kante(Math.round(y), inhalt.r - Math.min(360, (inhalt.r - inhalt.l) / 2), inhalt.r, "R", pose);
  };

  const eins = (auswahl) => (typeof auswahl === "string" ? haupt.querySelector(auswahl) : auswahl);
  // Die Stationen, aus denen eine Seite ihren Weg zusammensetzt
  const stationen = {
    start(pose) {
      const bild = kasten(eins(".held img"));
      kante(bild.o, Math.max(bild.l, bild.r - 420), bild.r, "R", pose);
      vorsprung(kasten(leiste).u + 4, "ruhig");
    },
    ueberschrift(auswahl, pose) {
      const k = kasten(eins(auswahl));
      return vorsprung(k.u + 4, pose) || vorsprung(k.o - 8, pose);
    },
    oberkante: (auswahl, pose) => vorsprung(kasten(eins(auswahl)).o, pose),
    // Im Zickzack über die Bilder, je Bild eine Pose
    bilder(auswahl, posen) {
      haupt.querySelectorAll(auswahl).forEach((bild, i) => {
        const k = kasten(bild);
        kante(k.o, k.l, k.r, seite === "R" ? "L" : "R", posen[i]);
      });
    },
    // Steht sie nach den Bildern links, geht es über die Linie eines Elements zurück an den rechten Rand.
    zurueck(auswahl, pose, abstand = 0) {
      if (seite === "L") kante(kasten(eins(auswahl)).o - abstand, zweispaltig ? links.x : inhalt.l, inhalt.r, "R", pose);
    },
    ende(pose) {
      vorsprung(kasten(document.querySelector(".fuss")).o - 6, pose);
    },
  };
  figur.plane(stationen);

  if (kanten.length < 2) return null;
  return { ...verbinde(kanten, links, rechts), kanten, groesse, faktor, seitenbreite };
}

// Setzt aus den Kanten einen Linienzug mit runden Ecken zusammen und merkt sich je Kante die Strecke.
function verbinde(kanten, links, rechts) {
  const punkte = [];
  const gleich = (a, b) => Math.abs(a - b) < 0.5;
  const setze = (x, y, marke) => {
    const vorher = punkte.at(-1);
    if (vorher && gleich(vorher.x, x) && gleich(vorher.y, y)) Object.assign(vorher.marken, marke);
    else punkte.push({ x, y, marken: { ...marke } });
  };
  kanten.forEach((k, i) => {
    const bahn = (s) => (s === "L" ? links : rechts);
    const innen = k.von === "R" ? k.l : k.r;
    const eintritt = k.von === "R" ? k.r : k.l;
    const austritt = k.nach === "R" ? k.r : k.l;
    if (i) setze(bahn(k.von).x, k.y);
    if (i) setze(eintritt, k.y, { [`an${i}`]: true });
    else setze(innen, k.y, { an0: true, mitte0: true });
    if (i && k.von === k.nach && i < kanten.length - 1) setze(innen, k.y, { [`mitte${i}`]: true });
    if (i === kanten.length - 1) setze(innen, k.y, { [`ab${i}`]: true });
    else {
      setze(austritt, k.y, { [`ab${i}`]: true });
      setze(bahn(k.nach).x, k.y);
    }
    k.klettern = bahn(k.nach).klettern;
  });

  const linie = [];
  const marken = {};
  let laenge = 0;
  const weiter = (x, y) => {
    const v = linie.at(-1);
    if (v) laenge += Math.hypot(x - v.x, y - v.y);
    linie.push({ x, y, s: laenge });
  };
  punkte.forEach((p, i) => {
    const a = punkte[i - 1];
    const b = punkte[i + 1];
    const ecke = a && b && gleich(a.y, p.y) !== gleich(p.y, b.y);
    if (ecke) {
      const radius = Math.min(14, Math.hypot(a.x - p.x, a.y - p.y) / 2, Math.hypot(b.x - p.x, b.y - p.y) / 2);
      const r1 = Math.hypot(a.x - p.x, a.y - p.y);
      const r2 = Math.hypot(b.x - p.x, b.y - p.y);
      const von = { x: p.x + ((a.x - p.x) * radius) / r1, y: p.y + ((a.y - p.y) * radius) / r1 };
      const nach = { x: p.x + ((b.x - p.x) * radius) / r2, y: p.y + ((b.y - p.y) * radius) / r2 };
      for (let t = 0; t <= 1; t += 0.2) {
        weiter(
          (1 - t) ** 2 * von.x + 2 * t * (1 - t) * p.x + t ** 2 * nach.x,
          (1 - t) ** 2 * von.y + 2 * t * (1 - t) * p.y + t ** 2 * nach.y,
        );
      }
    } else weiter(p.x, p.y);
    for (const m in p.marken) marken[m] = laenge;
  });
  kanten.forEach((k, i) => {
    k.an = marken[`an${i}`];
    k.ab = marken[`ab${i}`];
    k.mitte = marken[`mitte${i}`] ?? (k.an + k.ab) / 2;
  });

  // Zu welcher Leselinie auf der Seite welche Stelle des Wegs gehört
  const takt = [];
  kanten.forEach((k, i) => {
    const davor = i ? k.y - kanten[i - 1].y : 200;
    const danach = i < kanten.length - 1 ? kanten[i + 1].y - k.y : 200;
    if (i) takt.push([k.y - Math.min(90, davor * 0.35), k.an], [k.y, k.mitte]);
    else takt.push([k.y, k.an]);
    takt.push([k.y + Math.min(130, danach * 0.35), k.ab]);
  });
  return { linie, laenge, takt };
}

/* Wo die Figur gerade ist und wohin sie will */

function stelle(s) {
  const { linie } = weg;
  let a = 0;
  let b = linie.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (linie[m].s <= s) a = m;
    else b = m;
  }
  const p = linie[a];
  const q = linie[b];
  const t = q.s > p.s ? klemme((s - p.s) / (q.s - p.s), 0, 1) : 0;
  return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, dx: q.x - p.x, dy: q.y - p.y };
}

function ziel() {
  const hoehe = innerHeight;
  const ende = document.documentElement.scrollHeight - hoehe;
  const { takt } = weg;
  let y = scrollY + hoehe * 0.6;
  // Ganz oben und ganz unten reicht die Leselinie nicht bis zur ersten und letzten Kante.
  y -= Math.max(0, 1 - scrollY / (hoehe * 0.5)) * Math.max(0, hoehe * 0.6 - takt[0][0]);
  y += Math.max(0, 1 - (ende - scrollY) / (hoehe * 0.6)) * Math.max(0, takt.at(-1)[0] - ende - hoehe * 0.6);
  if (y <= takt[0][0]) return takt[0][1];
  for (let i = 1; i < takt.length; i++) {
    const [y1, s1] = takt[i];
    const [y0, s0] = takt[i - 1];
    if (y <= y1) return y1 > y0 ? s0 + ((s1 - s0) * (y - y0)) / (y1 - y0) : s1;
  }
  return takt.at(-1)[1];
}

// Auf welcher Kante sie steht, sonst null
const kanteBei = (s) => weg.kanten.find((k) => s >= k.an - 0.5 && s <= k.ab + 0.5) ?? null;

// Beim Lesen wartet sie auf einer Kante, die im Fenster liegt, nicht mitten im Rand.
function ruheplatz(s) {
  if (kanteBei(s)) return s;
  let bester = s;
  let abstand = Infinity;
  for (const k of weg.kanten) {
    if (k.y - weg.groesse.h < scrollY || k.y > scrollY + innerHeight) continue;
    for (const e of [k.an, k.ab]) {
      if (Math.abs(e - s) < abstand) {
        abstand = Math.abs(e - s);
        bester = e;
      }
    }
  }
  return bester;
}

/* Zeichnen */

// Wie weit sie aus dem Boden schaut: 1 ganz, 0 gar nicht
function sichtbar(s) {
  const { kanten, groesse } = weg;
  for (let i = 0; i < kanten.length - 1; i++) {
    if (s <= kanten[i].ab || s >= kanten[i + 1].an) continue;
    if (kanten[i].klettern) return 1;
    return Math.max(0, 1 - (s - kanten[i].ab) / groesse.h, 1 - (kanten[i + 1].an - s) / groesse.h);
  }
  return 1;
}

function zeige(bild, sprung = 0) {
  const { groesse, faktor, kanten } = weg;
  const p = stelle(ort);
  const teil = sichtbar(ort);
  let x = p.x;
  // Beim Versinken bleibt sie am Ende der Kante stehen, die Spur läuft allein weiter.
  if (teil < 1) {
    const nah = kanten.flatMap((k) => [k.an, k.ab]).reduce((a, b) => (Math.abs(b - ort) < Math.abs(a - ort) ? b : a));
    const q = stelle(nah);
    x = q.x;
    p.y = q.y;
  }
  const tief = Math.round((1 - teil) * HOEHE) * faktor;
  fenster.style.visibility = teil > 0 ? "visible" : "hidden";
  fenster.style.transform = `translate(${Math.round(x - groesse.b / 2)}px, ${Math.round(p.y - groesse.h - 12 + 1)}px)`;
  bilder.style.transform = `translateY(${12 + tief - sprung * 2}px)`;
  bilder.style.backgroundPositionX = `${-bild * groesse.b}px`;

  spur.zeige(gewachsen, stelle);
}

function pose() {
  clearTimeout(uhr);
  const k = kanteBei(ort);
  const folge = POSEN[k?.pose ?? "ruhig"];
  if (angehalten || wenigBewegung.matches) {
    zeige(wenigBewegung.matches ? 0 : folge[0][0]);
    return;
  }
  const beginn = performance.now();
  let i = 0;
  const naechstes = () => {
    zeige(folge[i][0]);
    if (folge.length === 1 || (i === 0 && performance.now() - beginn > POSE_DAUER)) return;
    uhr = setTimeout(naechstes, folge[i][1]);
    i = (i + 1) % folge.length;
  };
  naechstes();
}

function gehe(zeit) {
  const dt = Math.min(0.05, (zeit - letzteZeit) / 1000 || 0.016);
  letzteZeit = zeit;
  const ruht = zeit - letztesScrollen > 350;
  const hin = angehalten ? ruheplatz(ort) : ruht ? ruheplatz(ziel()) : ziel();
  let rest = hin - ort;

  // Nach einem Sprung über einen Anker läuft sie nur das letzte Stück.
  const weit = innerHeight * 2;
  if (Math.abs(rest) > weit) {
    ort = hin - Math.sign(rest) * weit;
    rest = hin - ort;
  }
  const strecke = Math.min(Math.abs(rest), Math.max(150, Math.abs(rest) * 3) * dt);
  ort += Math.sign(rest) * strecke;
  gewachsen = Math.max(gewachsen, ort);

  if (Math.abs(rest) <= 0.5) {
    if (ruht || angehalten) {
      laeuft = false;
      pose();
      return;
    }
  } else {
    const p = stelle(ort);
    const vor = Math.sign(rest);
    if (Math.abs(p.dx) > Math.abs(p.dy)) richtung = p.dx * vor > 0 ? "rechts" : "links";
    else richtung = p.dy * vor > 0 ? "runter" : "hoch";
    schritt += Math.min(strecke / (weg.groesse.b / 4), dt * 11);
  }
  const steht = Math.abs(rest) <= 0.5;
  zeige(steht ? GANG[richtung] : GANG[richtung] + (Math.floor(schritt) % 4));
  requestAnimationFrame(gehe);
}

function los() {
  if (!weg || angehalten || laeuft || wenigBewegung.matches) return;
  clearTimeout(uhr);
  laeuft = true;
  letzteZeit = performance.now();
  requestAnimationFrame(gehe);
}

function huepfe() {
  if (!weg || laeuft || wenigBewegung.matches) return;
  clearTimeout(uhr);
  let i = 0;
  const naechstes = () => {
    if (laeuft) return;
    if (i === HUEPFER.length) return pose();
    const [bild, dauer, hoch] = HUEPFER[i++];
    zeige(bild, hoch);
    uhr = setTimeout(naechstes, dauer);
  };
  naechstes();
}

function richteEin() {
  const alt = weg;
  const anteil = alt ? gewachsen / alt.laenge : 0;
  weg = plane();
  ebene.hidden = !weg;
  knopf.hidden = !weg || wenigBewegung.matches;
  if (!weg) return;

  const hoehe = Math.round(document.body.getBoundingClientRect().bottom + scrollY);
  ebene.style.height = `${hoehe}px`;
  zeichnung.setAttribute("width", weg.seitenbreite);
  zeichnung.setAttribute("height", hoehe);
  spur.richteEin(weg, stelle);
  fenster.style.width = `${weg.groesse.b}px`;
  fenster.style.height = `${weg.groesse.h + 12}px`;
  bilder.style.height = `${weg.groesse.h}px`;
  bilder.style.backgroundSize = `auto ${weg.groesse.h}px`;

  if (wenigBewegung.matches) {
    ort = weg.kanten[0].an;
    gewachsen = weg.laenge;
  } else {
    ort = ruheplatz(ziel());
    gewachsen = Math.max(ort, anteil * weg.laenge);
  }
  if (!laeuft) pose();
}

export function wandere(neu) {
  figur = neu;
  spur = neu.spur;
  zeichnung.append(...spur.teile);
  knopf.textContent = `${figur.name} anhalten`;
  leiste.append(knopf);
  document.body.append(ebene);
  richteEin();

  let vorgemerkt = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(vorgemerkt);
    vorgemerkt = requestAnimationFrame(richteEin);
  }).observe(document.body);
  document.fonts?.ready.then(richteEin);
  wenigBewegung.addEventListener("change", richteEin);

  addEventListener("scroll", () => {
    letztesScrollen = performance.now();
    los();
  }, { passive: true });

  fenster.addEventListener("click", huepfe);

  knopf.addEventListener("click", () => {
    angehalten = !angehalten;
    knopf.textContent = angehalten ? `${figur.name} weiterlaufen lassen` : `${figur.name} anhalten`;
    if (!angehalten) los();
    else if (!laeuft) pose();
  });
}
