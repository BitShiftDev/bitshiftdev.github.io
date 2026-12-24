// Startseite: Auf jeder Karte und auf jedem Probierfeld steht das Maskottchen des Programms.
//
// Auf den Karten sind sie nacheinander dran, jedes mit dem, was es am besten kann. Zeigt man auf eine
// Karte, spielt ihre Figur sofort. Auf einem Probierfeld spielt die Figur, wenn es ins Bild kommt.

import { figur as texte, fuelle } from "../texte.js";
import { Figur, faktorFuer, wenigBewegung } from "./figur.js";
import { freiesStueck, hindernisse, kasten } from "./platz.js";

const SCHMAL = matchMedia("(max-width: 760px)");
const PAUSE = 1800;
const BRIEF = { breite: 10, hoehe: 7 }; // Pixel in bilder/brief.png

// Jede Szene beginnt am rechten Ende der Kante und endet auch dort.
const SZENEN = {
  // schnüffelt die Kante ab und holt die Lupe heraus
  async pom({ figur, l, r, y }) {
    await figur.gehe((l + r) / 2, y, { tempo: 110, gang: "runter" });
    await figur.pose("schaut");
    await figur.gehe(l, y, { tempo: 130, gang: "runter" });
    await figur.pose("winkt", 3);
    await figur.pose("freude");
    await figur.gehe(r, y, { tempo: 260 });
  },

  // zieht einen Faden zur anderen Seite, der danach wieder verblasst
  async myko({ figur, l, r, y, extra }) {
    const zeichne = ({ x }) => {
      extra.style.transform = `translate(${Math.round(x)}px, ${y - 1}px)`;
      extra.style.width = `${Math.max(0, r - x)}px`;
    };
    zeichne(figur);
    extra.classList.add("da");
    await figur.gehe(l, y, { tempo: 90, bei: zeichne });
    await figur.pose("winkt", 3);
    await figur.pose("denkt", 2);
    await figur.gehe(r, y, { tempo: 150 });
    extra.classList.remove("da");
  },

  // dreht eine Runde und bringt einen Brief mit
  async dayli({ figur, l, r, y, extra }) {
    const hoch = Math.min(60, figur.groesse.h);
    extra.classList.remove("da");
    await figur.pose("freude");
    await figur.gehe((l + r) / 2, y - hoch / 2, { tempo: 190, gang: "hoch", bogen: hoch / 4 });
    const trage = ({ x, y: boden }) => {
      extra.style.transform = `translate(${Math.round(x - extra.offsetWidth / 2)}px, ${Math.round(boden - extra.offsetHeight / 2)}px)`;
    };
    trage(figur);
    extra.classList.add("da");
    await figur.gehe(l, y - extra.offsetHeight / 2, { tempo: 170, gang: "runter", bogen: hoch / 4, bei: trage });
    await figur.gehe(r, y, { tempo: 190, gang: "hoch", bogen: hoch / 2 });
    await figur.pose("winkt", 2);
  },

  // rutscht auf dem Bauch hinüber, zeigt etwas und dreht sich wie eine Folienanimation
  async flip({ figur, l, r, y }) {
    await figur.gehe(l, y, { tempo: 380, bremst: true });
    figur.spiegle(true);
    await figur.pose("winkt", 4);
    figur.spiegle(false);
    figur.zeige(2);
    await figur.dreheDich();
    await figur.gehe(r, y, { tempo: 380, bremst: true });
  },
};
const EXTRAS = { myko: "faden", dayli: "brief" };
const PROJEKTE = [["maven", "pom"], ["mycel", "myko"], ["daylane", "dayli"], ["slidehtml", "flip"]];

const buehne = document.createElement("div");
buehne.className = "buehne";
buehne.setAttribute("aria-hidden", "true");
document.body.append(buehne);

const start = document.querySelector(".start");
const knopf = document.createElement("button");
knopf.type = "button";
knopf.className = "anhalten";
knopf.textContent = fuelle(texte.anhalten, { name: texte.alle });
start.append(knopf);

function neuerAuftritt(art, element, finde) {
  let extra = null;
  if (EXTRAS[art]) {
    extra = document.createElement("div");
    extra.className = `${EXTRAS[art]} mitgebracht`;
    buehne.append(extra);
  }
  return { figur: new Figur(art, buehne), element, finde, extra, imBild: false, spielt: false };
}

function aufDerKarte(karte, { b }) {
  const k = kasten(karte);
  const rand = b / 2 + 8;
  // Auf dem Handy liegen die Karten dicht untereinander, dort steht die Figur rechts in der Karte.
  if (SCHMAL.matches) return { l: k.r - 78, r: k.r - rand, y: k.u - 12 };
  return { l: k.l + rand, r: k.r - rand, y: k.o };
}

function aufDemFeld(feld, groesse, liste) {
  const k = kasten(feld);
  const frei = freiesStueck(liste, k.o, Math.max(k.l, k.r - 420), k.r - 8, "R", groesse);
  return frei && { l: frei.l + groesse.b / 2, r: frei.r - groesse.b / 2, y: k.o };
}

const karten = PROJEKTE.map(([klasse, art]) =>
  neuerAuftritt(art, start.querySelector(`.karten .${klasse} a`), aufDerKarte));
const felder = PROJEKTE.map(([klasse, art]) =>
  neuerAuftritt(art, document.querySelector(`#${klasse} .probe > h3 + div`), aufDemFeld));
const alle = [...karten, ...felder];

let angehalten = false;
let dran = -1; // Karte, deren Figur zuletzt gespielt hat
let naechster = 0;

const darfSpielen = () => !angehalten && !wenigBewegung.matches;

function ruhe(auftritt) {
  const { figur, stelle, extra } = auftritt;
  if (auftritt.spielt) extra?.classList.remove("da"); // mitten in der Szene unterbrochen
  auftritt.spielt = false;
  figur.haltAn();
  figur.zeige(0);
  if (stelle) figur.setze(stelle.r, stelle.y);
  if (darfSpielen() && auftritt.imBild) figur.tue(async () => {});
}

function spiele(auftritt, danach) {
  const { figur, stelle, extra } = auftritt;
  if (!stelle) return;
  auftritt.spielt = true;
  figur.tue(async () => {
    figur.setze(stelle.r, stelle.y);
    await SZENEN[figur.art]({ figur, extra, ...stelle });
    auftritt.spielt = false;
    danach?.();
  });
}

function spieleKarte(nummer) {
  clearTimeout(naechster);
  if (dran >= 0 && dran !== nummer) ruhe(karten[dran]);
  dran = nummer;
  spiele(karten[nummer], planeNaechste);
}

function planeNaechste() {
  clearTimeout(naechster);
  naechster = setTimeout(() => {
    for (let i = 1; i <= karten.length; i++) {
      const nummer = (dran + i) % karten.length;
      if (karten[nummer].imBild) return spieleKarte(nummer);
    }
  }, PAUSE);
}

function fangeAn() {
  clearTimeout(naechster);
  alle.forEach(ruhe);
  if (!darfSpielen()) return;
  if (karten.some((k) => k.imBild)) planeNaechste();
  felder.filter((f) => f.imBild).forEach((f) => spiele(f));
}

function richteEin() {
  const breite = document.documentElement.clientWidth;
  buehne.style.height = `${Math.round(document.body.getBoundingClientRect().bottom + scrollY)}px`;
  knopf.hidden = wenigBewegung.matches;
  const liste = hindernisse();
  let verschoben = false;
  for (const auftritt of alle) {
    const { figur, element, extra, finde } = auftritt;
    const faktor = faktorFuer(breite);
    if (figur.faktor !== faktor) figur.vergroessere(faktor);
    if (extra?.matches(".brief")) {
      extra.style.width = `${BRIEF.breite * faktor}px`;
      extra.style.height = `${BRIEF.hoehe * faktor}px`;
    }
    const stelle = finde(element, figur.groesse, liste);
    figur.element.hidden = !stelle;
    if (extra) extra.hidden = !stelle;
    if (JSON.stringify(stelle) === JSON.stringify(auftritt.stelle)) continue;
    auftritt.stelle = stelle;
    verschoben = true;
  }
  if (verschoben) fangeAn();
}

richteEin();
let vorgemerkt = 0;
new ResizeObserver(() => {
  cancelAnimationFrame(vorgemerkt);
  vorgemerkt = requestAnimationFrame(richteEin);
}).observe(document.body);
document.fonts?.ready.then(richteEin);
wenigBewegung.addEventListener("change", () => {
  richteEin();
  fangeAn();
});

const blick = new IntersectionObserver((eintraege) => {
  for (const { target, isIntersecting } of eintraege) {
    const auftritt = alle.find((a) => a.figur.element === target);
    auftritt.imBild = isIntersecting;
    if (isIntersecting && felder.includes(auftritt) && darfSpielen()) spiele(auftritt);
    else ruhe(auftritt);
  }
  if (!karten.some((k) => k.imBild)) clearTimeout(naechster);
  else if (darfSpielen() && !karten.some((k) => k.spielt)) planeNaechste();
});
alle.forEach(({ figur }) => blick.observe(figur.element));

karten.forEach(({ element }, nummer) => {
  const sofort = () => {
    if (darfSpielen() && !karten[nummer].spielt) spieleKarte(nummer);
  };
  element.addEventListener("pointerenter", sofort);
  element.addEventListener("focus", sofort);
});
for (const auftritt of alle) {
  auftritt.figur.element.addEventListener("click", () => {
    if (!darfSpielen()) return;
    ruhe(auftritt);
    auftritt.figur.tue(() => auftritt.figur.pose("freude", 2));
    if (karten.includes(auftritt)) planeNaechste();
  });
}

knopf.addEventListener("click", () => {
  angehalten = !angehalten;
  knopf.textContent = fuelle(angehalten ? texte.weiter : texte.anhalten, { name: texte.alle });
  fangeAn();
});
