// Bringt ein Maskottchen auf eine Projektseite und meldet, bei welcher Station man gerade liest.
//
// Eine Station ist eine freie Stelle auf der Oberkante eines Elements oder neben einer Überschrift.
// Was die Figur dort tut, legt die Seite fest: pom.js, dayli.js, flip.js.

import { figur as texte, fuelle } from "../texte.js";
import { Figur, faktorFuer, wenigBewegung } from "./figur.js";
import { freiesStueck, hindernisse, kasten } from "./platz.js";

const haupt = document.querySelector("main.detail");
const leiste = haupt.querySelector(".inhaltsliste");

function finde(liste, inhalt, groesse, { an, breit }) {
  const element = document.querySelector(an);
  const k = kasten(element);
  const l = breit ? Math.max(k.l, inhalt.l) : inhalt.r - Math.min(360, (inhalt.r - inhalt.l) / 2);
  const r = breit && !/^H/.test(element.tagName) ? Math.min(k.r, inhalt.r) : inhalt.r;
  const linien = /^H/.test(element.tagName) ? [k.u + 4, k.o - 8] : [element.matches(".fuss") ? k.o - 6 : k.o];
  for (const y of linien) {
    const frei = freiesStueck(liste, y, l, r, "R", groesse);
    if (frei) return { y: Math.round(y), l: frei.l + groesse.b / 2, r: frei.r - groesse.b / 2, element };
  }
  return null;
}

// besuche({ figur, station, vorher, erstesMal, rand }) spielt, was an einer Station passiert.
// `rand` ist eine Stelle rechts außerhalb der Seite.
export function begleite(art, orte, besuche, beiNeuemLayout = () => {}) {
  const buehne = document.createElement("div");
  buehne.className = "buehne";
  buehne.setAttribute("aria-hidden", "true");
  document.body.append(buehne);
  const figur = new Figur(art, buehne);
  figur.setze(-200, 0); // bis zum ersten Besuch nicht zu sehen

  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "anhalten";
  knopf.textContent = fuelle(texte.anhalten, figur);
  leiste.append(knopf);

  let stationen = [];
  let aktuell = null;
  let angehalten = false;
  const besucht = new Set();

  // Die Station, die der Lesestelle am nächsten liegt
  function naechste() {
    const ende = document.documentElement.scrollHeight - innerHeight;
    const lesestelle = scrollY + innerHeight * (0.5 + 0.4 * (ende > 0 ? scrollY / ende : 0));
    const imBild = stationen.filter((s) => s.y - figur.groesse.h > scrollY && s.y < scrollY + innerHeight);
    return imBild.reduce((a, b) => (a && Math.abs(a.y - lesestelle) <= Math.abs(b.y - lesestelle) ? a : b), null);
  }

  function schaue() {
    if (angehalten || wenigBewegung.matches) return;
    const station = naechste();
    if (!station || station.ort === aktuell?.ort) return;
    const vorher = aktuell;
    aktuell = station;
    const erstesMal = !besucht.has(station.ort);
    besucht.add(station.ort);
    const rand = document.documentElement.clientWidth + figur.groesse.b;
    figur.tue(() => besuche({ figur, buehne, station, vorher, erstesMal, rand }), station.ort.ruhe);
  }

  function richteEin() {
    figur.vergroessere(faktorFuer(document.documentElement.clientWidth));
    buehne.style.height = `${Math.round(document.body.getBoundingClientRect().bottom + scrollY)}px`;
    const liste = hindernisse();
    const inhalt = kasten(haupt.querySelector(".reihe"));
    stationen = orte.flatMap((ort) => {
      const stelle = finde(liste, inhalt, figur.groesse, ort);
      return stelle ? [{ ...stelle, ort }] : [];
    });
    beiNeuemLayout({ figur, buehne, stationen });
    figur.element.hidden = !stationen.length;
    knopf.hidden = !stationen.length || wenigBewegung.matches;
    if (!stationen.length) return;

    const hier = stationen.find((s) => s.ort === aktuell?.ort);
    if (wenigBewegung.matches) {
      figur.haltAn();
      figur.zeige(0);
      figur.setze(stationen[0].l, stationen[0].y);
    } else if (hier && (hier.y !== aktuell.y || hier.l !== aktuell.l)) {
      // Das Layout hat sich verschoben: ohne Ablauf an dieselbe Station stellen
      aktuell = hier;
      figur.tue(async () => figur.setze((hier.l + hier.r) / 2, hier.y), hier.ort.ruhe);
    } else schaue();
  }

  richteEin();
  let vorgemerkt = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(vorgemerkt);
    vorgemerkt = requestAnimationFrame(richteEin);
  }).observe(document.body);
  document.fonts?.ready.then(richteEin);
  wenigBewegung.addEventListener("change", richteEin);

  let geplant = 0;
  addEventListener("scroll", () => {
    geplant ||= setTimeout(() => {
      geplant = 0;
      schaue();
    }, 200);
  }, { passive: true });

  figur.element.addEventListener("click", () => {
    if (!wenigBewegung.matches && !angehalten) figur.tue(() => figur.pose("freude", 2), aktuell?.ort.ruhe);
  });

  knopf.addEventListener("click", () => {
    angehalten = !angehalten;
    knopf.textContent = fuelle(angehalten ? texte.weiter : texte.anhalten, figur);
    if (angehalten) figur.haltAn();
    else {
      aktuell = null;
      schaue();
    }
  });
}
