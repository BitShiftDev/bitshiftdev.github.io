// Pom, der Spürhund von Maven Detective: Er rennt vom Rand herein, schnüffelt die Kante ab und
// markiert mit der Lupe, was er gefunden hat. Zurück bleiben seine Pfotenabdrücke.

import { begleite } from "./begleiter.js";

const SVG = "http://www.w3.org/2000/svg";
const PFOTE = "M5 4.4C6.5 4.4 7.7 6 7.7 7.2C7.7 8.6 6.2 8.2 5 8.2S2.3 8.6 2.3 7.2C2.3 6 3.5 4.4 5 4.4ZM2.1 3.1a.95 1.1 0 1 1 0 2a.95 1.1 0 1 1 0-2ZM3.9 1.2a.95 1.1 0 1 1 0 2a.95 1.1 0 1 1 0-2ZM6.1 1.2a.95 1.1 0 1 1 0 2a.95 1.1 0 1 1 0-2ZM7.9 3.1a.95 1.1 0 1 1 0 2a.95 1.1 0 1 1 0-2Z";
const SCHRITT = 22;

const ORTE = [
  { an: ".held img", breit: true },
  { an: "#diagnose > pre", fund: "Ursache: Das Projekt verlangt Java 17, Maven läuft aber mit JDK 11." },
  { an: "#diagnose > h3:nth-of-type(2)", fund: "JDK passt nicht" },
  { an: "#gruen > pre", fund: "JDK 21.0.4 → 17.0.12" },
  { an: "#dependencies > h2" },
  { an: "#dependencies .reihe:nth-of-type(1) figure", breit: true, fund: "Zeile in der POM" },
  { an: "#dependencies .reihe:nth-of-type(2) figure", breit: true, fund: "welches Modul welche Version nutzt" },
  { an: "#dependencies .reihe:nth-of-type(3) figure", breit: true, fund: "bis du die Änderung übernimmst" },
  { an: "#dependencies .reihe:nth-of-type(4) figure", breit: true, fund: "vor dem Build" },
  { an: "#einrichten > h2" },
  { an: "#einrichten > pre", fund: "maven-detective-extension" },
  { an: "#grenzen > h2", fund: "nur lokale Dateien" },
  { an: ".weitere > h2" },
  { an: ".fuss", ruhe: "schlaeft" },
];

// Legt um die Fundstelle ein <mark>, das erst beim Fund Farbe bekommt.
function fundstelle({ an, fund }) {
  if (!fund) return null;
  const abschnitt = document.querySelector(an).closest(".reihe, .teil");
  const texte = document.createTreeWalker(abschnitt, NodeFilter.SHOW_TEXT);
  while (texte.nextNode()) {
    const stelle = texte.currentNode.data.indexOf(fund);
    if (stelle < 0) continue;
    const bereich = document.createRange();
    bereich.setStart(texte.currentNode, stelle);
    bereich.setEnd(texte.currentNode, stelle + fund.length);
    const marke = document.createElement("mark");
    marke.className = "fund";
    bereich.surroundContents(marke);
    return marke;
  }
  return null;
}

const funde = new Map(ORTE.map((ort) => [ort, fundstelle(ort)]));

function hinterlasseSpur(buehne, station) {
  let letzte = null;
  let links = false;
  return ({ x, y }) => {
    letzte ??= x;
    if (Math.abs(x - letzte) < SCHRITT) return;
    const pfote = document.createElementNS(SVG, "svg");
    pfote.setAttribute("class", "pfote");
    pfote.setAttribute("viewBox", "0 0 10 10");
    const pfad = document.createElementNS(SVG, "path");
    pfad.setAttribute("d", PFOTE);
    pfote.append(pfad);
    links = !links;
    pfote.style.transform = `translate(${Math.round(x)}px, ${y - (links ? 16 : 10)}px) rotate(${x > letzte ? 90 : -90}deg)`;
    letzte = x;
    buehne.prepend(pfote);
  };
}

async function besuche({ figur, buehne, station, vorher, erstesMal, rand }) {
  const { l, r, y, ort } = station;
  if (vorher && figur.y === vorher.y && figur.y > scrollY && figur.x < rand) {
    await figur.gehe(rand, figur.y, { tempo: 900 });
  }
  figur.setze(rand, y);
  const bei = erstesMal ? hinterlasseSpur(buehne, station) : undefined;
  await figur.gehe(r, y, { tempo: 420, bei });
  if (ort.ruhe) return;
  if (!erstesMal) return void (await figur.gehe((l + r) / 2, y, { tempo: 260 }));

  // Nase am Boden, einmal stutzen, weitersuchen
  const ziel = Math.max(l, r - 300);
  await figur.gehe(r - (r - ziel) * 0.6, y, { tempo: 110, gang: "runter", bei });
  await figur.pose("schaut");
  await figur.gehe(ziel, y, { tempo: 130, gang: "runter", bei });
  await figur.pose("winkt", 2);
  const fund = funde.get(ort);
  if (!fund) return;
  fund.classList.add("da");
  await figur.pose("freude", 2);
}

// Nach einem neuen Layout stimmen die alten Abdrücke nicht mehr.
function raeumeAuf({ buehne }) {
  const breite = document.documentElement.clientWidth;
  const hoehe = buehne.clientHeight;
  if (raeumeAuf.breite === breite && raeumeAuf.hoehe === hoehe) return;
  Object.assign(raeumeAuf, { breite, hoehe });
  buehne.querySelectorAll(".pfote").forEach((pfote) => pfote.remove());
}

begleite("pom", ORTE, besuche, raeumeAuf);
