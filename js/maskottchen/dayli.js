// Dayli, der Postvogel von Daylane: Sie fliegt quer über die Seite von Bild zu Bild und lässt an
// jeder Station einen Brief da.

import { begleite } from "./begleiter.js";

const BRIEF = { breite: 10, hoehe: 7 }; // Pixel in bilder/brief.png

const ORTE = [
  { an: ".held img", breit: true, seite: 0.7 },
  { an: "#video > h2", seite: 0.6 },
  { an: "#funktionen > h2", seite: 0.3 },
  { an: "#funktionen .reihe:nth-of-type(1) figure", breit: true, seite: 0.15 },
  { an: "#funktionen .reihe:nth-of-type(2) figure", breit: true, seite: 0.8 },
  { an: "#funktionen .reihe:nth-of-type(3) figure", breit: true, seite: 0.3 },
  { an: "#funktionen .reihe:nth-of-type(4) figure", breit: true, seite: 0.85 },
  { an: "#demo > h2", seite: 0.6 },
  { an: "#daten > h2", seite: 0.1 },
  { an: "#installieren > h2", seite: 0.8 },
  { an: "#installieren > pre", seite: 0.2 },
  { an: "#installieren > h3", seite: 0.6 },
  { an: "#vergleich > h2", seite: 0.3 },
  { an: "#roadmap > h2", seite: 0.7 },
  { an: "#grenzen > h2", seite: 0.2 },
  { an: ".weitere > h2", seite: 0.7 },
  { an: ".fuss", seite: 0.4, ruhe: "schlaeft" },
];

const zugestellt = new Map(); // Ort → Brief

function neuerBrief(figur) {
  const brief = document.createElement("div");
  brief.className = "brief";
  brief.style.width = `${BRIEF.breite * figur.faktor}px`;
  brief.style.height = `${BRIEF.hoehe * figur.faktor}px`;
  return brief;
}

// x ist die Mitte des Briefs, y seine Unterkante
function lege(brief, x, y) {
  brief.style.transform = `translate(${Math.round(x - brief.offsetWidth / 2)}px, ${Math.round(y - brief.offsetHeight)}px)`;
}

// Links neben ihr oder, wenn dort kein Platz ist, rechts
function ablage(figur, { l, r }, x) {
  const abstand = figur.groesse.b / 2 + 6 * figur.faktor;
  return x - abstand > l - figur.groesse.b / 2 + 5 * figur.faktor ? x - abstand : Math.min(x + abstand, r + figur.groesse.b / 2);
}

const landeplatz = ({ l, r, ort }) => l + (r - l) * ort.seite;

async function besuche({ figur, buehne, station, vorher, erstesMal, rand }) {
  const { y, ort } = station;
  const x = landeplatz(station);

  // Ist sie weit weg, kommt sie vom Rand des Fensters.
  if (!vorher) figur.setze(rand, y - innerHeight * 0.4);
  const oben = scrollY - 10;
  const unten = scrollY + innerHeight + figur.groesse.h;
  if (figur.y < oben) figur.setze(figur.x, oben);
  if (figur.y > unten) figur.setze(figur.x, unten);

  const post = erstesMal && !ort.ruhe ? neuerBrief(figur) : null;
  if (post) buehne.append(post);
  const trage = () => post && lege(post, figur.x, figur.y + 5 * figur.faktor);
  const strecke = Math.hypot(x - figur.x, y - figur.y);
  try {
    await figur.gehe(x, y, {
      gang: figur.y > y ? "hoch" : "runter",
      tempo: Math.max(260, strecke / 1.5),
      bogen: Math.min(90, 30 + strecke * 0.12),
      bei: trage,
    });
  } catch (grund) {
    post?.remove(); // unterwegs umgekehrt
    if (post) ort.offen = true;
    throw grund;
  }
  if (!post) return;
  lege(post, ablage(figur, station, x), y);
  zugestellt.set(ort, post);
  await figur.pose("winkt", 3);
}

// Nach einem neuen Layout liegen die Briefe wieder an ihrer Station.
function sortiere({ figur, stationen }) {
  for (const [ort, brief] of zugestellt) {
    const station = stationen.find((s) => s.ort === ort);
    brief.hidden = !station;
    if (station) lege(brief, ablage(figur, station, landeplatz(station)), station.y);
  }
}

begleite("dayli", ORTE, besuche, sortiere);
