// Mycel im Kleinen: ein Vault mit zehn Notizen. Aufbau, Farben, Karte und Texte folgen der App
// (github.com/BitShiftDev/mycel); hier läuft nur, was ohne Dateien auf der Festplatte geht.
const VERSION = document.querySelector(".vault").dataset.version; // aus _data/programme.yml
const VORLAGE = {
  "Programme/Daylane": `---
lizenz: GPL-3.0
technik: ["[[Rust]]", "[[Angular]]"]
tags: [programm]
---
# Daylane

Mail und Kalender in einer Spur. Kommt gleich weiter unten.

Unten [[Rust]], oben [[Angular]].`,
  "Programme/Maven Detective": `---
lizenz: Apache-2.0
technik: ["[[Java]]"]
tags: [programm]
---
# Maven Detective

Liest fehlgeschlagene Maven-Builds. Du hast es oben schon benutzt.

Geschrieben in [[Java]], zu haben im JetBrains Marketplace.`,
  "Programme/Mycel": `---
version: ${VERSION}
lizenz: MPL-2.0
technik: ["[[Angular]]"]
tags: [programm]
---
# Mycel

Das hier ist ein Nachbau mit zehn Notizen. Das echte Mycel öffnet deinen Obsidian-Vault, wie er ist.

## Plugins

Deine Plugins laufen weiter: **84 der 100** meistgeladenen bestehen den Test sogar ohne Internet.

## Vorsicht

Mycel schreibt in deine Dateien. Mach vorher ein Backup.

Maskottchen: [[Myko]]`,
  "Programme/SlideHTML": `---
status: in Arbeit
technik: ["[[Rust]]", "[[Angular]]"]
tags: [programm]
---
# SlideHTML

Präsentationen, die aus einer einzigen HTML-Datei bestehen. Noch in Arbeit, ein Stück davon läuft ganz unten.

Unten [[Rust]], oben [[Angular]].`,
  "Technik/Angular": `---
tags: [technik]
---
# Angular

Damit sind die Oberflächen von [[Mycel]], [[Daylane]] und [[SlideHTML]] gebaut.`,
  "Technik/Java": `---
tags: [technik]
---
# Java

Der Kern von [[Maven Detective]] läuft ab Java 8 und braucht keine einzige Dependency. Deshalb passt er ins Plugin, ins Terminal und in die CI.`,
  "Technik/Rust": `---
tags: [technik]
---
# Rust

Steckt mit Tauri unter [[Daylane]] und [[SlideHTML]].`,
  BitShiftDev: `# BitShiftDev

\`1 << 5\` ist 32: eine Eins, fünf Stellen nach links geschoben. So etwas heißt Bitshift, daher der Name.

Kleine Commits, lesbarer Code, Tests, wo sie zählen. Dahinter steckt nur [[Timo]].`,
  Myko: `# Myko

![[myko-ruhig.svg]]

Ein Zeichen je Pixel, gezeichnet von einem Skript.

Myko spricht nicht. Bei einem Fehler ist er traurig, aber nie schuldbewusst. Er wohnt in [[Mycel]].`,
  Timo: `---
github: BitShiftDev
tags: [person]
---
# Timo Mielek

Ich bin Softwareentwickler im dualen Studium der Wirtschaftsinformatik. Auf GitHub heiße ich [[BitShiftDev]].

Ich will wissen, wie etwas ganz unten funktioniert, bevor ich obendrauf baue.

## Womit ich arbeite

- zuhause in [[Java]]
- Oberflächen in [[Angular]]
- darunter gern [[Rust]]

## Was du hier siehst

Dieses Fenster ist ein kleines [[Mycel]]. Der Pilz heißt [[Myko]].`,
};

const START = "Timo";
const AUSSEN = 6;
const HOEHE = 190;
const LINK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
const INLINE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|`([^`]+)`|\*\*([^*]+)\*\*|(?<=^|\s)(#[\p{L}][\p{L}\d_/-]*)/gu;
const SVG = "http://www.w3.org/2000/svg";
// Symbole aus dem Icon-Satz von Mycel (MPL-2.0)
const SYMBOLE = {
  datei: '<path d="M13 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M13 2v5a1 1 0 0 0 1 1h5"/><path d="M9 13h6"/><path d="M9 17h6"/>',
  stift: '<path d="M3 21l1.06-4.6L16.23 4.23a2.5 2.5 0 0 1 3.54 3.54L7.6 19.94Z"/><path d="M13.2 7.2l3.6 3.6"/>',
  buch: '<path d="M12 6.5C10 5 7.5 4.5 3 4.5v14c4.5 0 7 .5 9 2 2-1.5 4.5-2 9-2v-14c-4.5 0-7 .5-9 2Z"/><path d="M12 6.5v14"/>',
  text: '<path d="M5 7V4.5h14V7"/><path d="M12 4.5v15"/><path d="M9.5 19.5h5"/>',
  liste: '<circle cx="4.5" cy="6" r="0.5"/><circle cx="4.5" cy="12" r="0.5"/><circle cx="4.5" cy="18" r="0.5"/><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/>',
  tag: '<path d="M3 4.5v6.3a2 2 0 0 0 .6 1.4l8.2 8.2a2 2 0 0 0 2.8 0l5.8-5.8a2 2 0 0 0 0-2.8L12.2 3.6a2 2 0 0 0-1.4-.6H4.5A1.5 1.5 0 0 0 3 4.5Z"/><circle cx="7.5" cy="7.5" r="1"/>',
};

const $ = (id) => document.getElementById(id);
const schmal = matchMedia("(max-width: 760px)");
const zahl = new Intl.NumberFormat("de");
const notizen = new Map(Object.entries(VORLAGE));
const zu = new Set();
let offen = START;
let bearbeiten = false;

const name = (pfad) => pfad.slice(pfad.lastIndexOf("/") + 1);
const ordner = (pfad) => pfad.slice(0, Math.max(0, pfad.lastIndexOf("/")));
const finden = (ziel) => {
  const gesucht = ziel.trim().toLowerCase();
  return [...notizen.keys()].find((p) => name(p).toLowerCase() === gesucht || p.toLowerCase() === gesucht);
};

function element(tag, attribute = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attribute)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== null) e.setAttribute(k, v);
  }
  e.append(...kinder.filter((kind) => kind !== null));
  return e;
}

const knopf = (attribute, ...kinder) => element("button", { type: "button", ...attribute }, ...kinder);

function symbol(welches) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "symbol");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = SYMBOLE[welches];
  return svg;
}

/** Kopf zwischen den beiden --- und der Text darunter. */
function zerlegen(text) {
  const m = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  const eigenschaften = [];
  for (const zeile of m?.[1].split("\n") ?? []) {
    const paar = /^([^:\s][^:]*):\s*(.*)$/.exec(zeile);
    if (!paar) continue;
    const liste = /^\[(?!\[)(.*)\]$/.exec(paar[2]);
    const saubern = (w) => w.trim().replace(/^"(.*)"$/, "$1");
    eigenschaften.push({
      name: paar[1],
      liste: Boolean(liste),
      werte: (liste ? liste[1].split(",") : [paar[2]]).map(saubern).filter(Boolean),
    });
  }
  return { eigenschaften, text: m ? text.slice(m[0].length) : text };
}

const zieleVon = (text) => [...text.matchAll(LINK)].map((m) => finden(m[1]) ?? m[1].trim());

/** Mit der Notiz verbunden, in beide Richtungen. */
function nachbarn(pfad) {
  const hin = zieleVon(notizen.get(pfad) ?? "");
  const her = [...notizen].filter(([, t]) => zieleVon(t).includes(pfad)).map(([p]) => p);
  return [...new Set([...hin, ...her])].filter((p) => p !== pfad);
}

/* Mitte: die Notiz */

function verweis(ziel, text) {
  const pfad = finden(ziel) ?? ziel.trim();
  return element("a", {
    href: "#mycel",
    class: notizen.has(pfad) ? "verweis" : "verweis fehlt",
    onclick: (e) => {
      e.preventDefault();
      oeffnen(pfad);
    },
  }, text ?? ziel);
}

function inline(text) {
  const teile = [];
  let ende = 0;
  for (const m of text.matchAll(INLINE)) {
    teile.push(text.slice(ende, m.index));
    if (m[1]) teile.push(verweis(m[1], m[2]));
    else if (m[3]) teile.push(element("code", {}, m[3]));
    else if (m[4]) teile.push(element("strong", {}, m[4]));
    else teile.push(element("span", { class: "schlagwort" }, m[5]));
    ende = m.index + m[0].length;
  }
  teile.push(text.slice(ende));
  return teile;
}

function kopfdaten(eigenschaften) {
  if (!eigenschaften.length) return [];
  const zeilen = eigenschaften.flatMap((e) => {
    const art = e.name === "tags" ? "tag" : e.liste ? "liste" : "text";
    const werte = e.werte.map((w) =>
      art === "text" ? element("span", {}, ...inline(w)) : element("span", { class: `marke ${art}` }, ...inline(w)));
    return [element("dt", {}, symbol(art), e.name), element("dd", {}, ...werte)];
  });
  return [element("details", { class: "eigenschaften", open: "" }, element("summary", {}, "Eigenschaften"), element("dl", {}, ...zeilen))];
}

function rendern(roh) {
  const { eigenschaften, text } = zerlegen(roh);
  const bloecke = text.replace(/^(#{1,6} .*)$/gm, "\n$1\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return [...kopfdaten(eigenschaften), ...bloecke.map((block) => {
    const zeilen = block.split("\n");
    const kopf = /^(#{1,6}) (.*)$/.exec(block);
    if (kopf) return element(kopf[1].length === 1 ? "h4" : "h5", {}, ...inline(kopf[2]));
    const bild = /^!\[\[(myko-ruhig\.svg)\]\]$/.exec(block);
    if (bild) return element("img", { src: `bilder/${bild[1]}`, alt: "Myko, ein Pilz aus Pixeln", width: 132, height: 138 });
    if (zeilen.every((z) => /^[-*] /.test(z))) {
      return element("ul", {}, ...zeilen.map((z) => element("li", {}, ...inline(z.slice(2)))));
    }
    return element("p", {}, ...inline(block));
  })];
}

/* Links: Dateibaum und Suche */

function datei(pfad) {
  return knopf({ class: "datei", "aria-current": pfad === offen ? "page" : null, onclick: () => ausBaum(pfad) }, name(pfad));
}

function baum() {
  const pfade = [...notizen.keys()].sort((a, b) => name(a).localeCompare(name(b), "de"));
  const alle = [...new Set(pfade.map(ordner).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
  return [
    ...alle.flatMap((o) => [
      knopf({
        class: "ordner",
        "aria-expanded": String(!zu.has(o)),
        onclick: () => {
          if (!zu.delete(o)) zu.add(o);
          links();
          [...$("myc-baum").querySelectorAll(".ordner")].find((k) => k.textContent === o)?.focus();
        },
      }, o),
      zu.has(o) ? null : element("div", { class: "darin" }, ...pfade.filter((p) => ordner(p) === o).map(datei)),
    ]),
    ...pfade.filter((p) => !ordner(p)).map(datei),
  ].filter(Boolean);
}

/** Text mit hervorgehobenen Stellen, gekürzt auf die Umgebung der ersten. */
function ausschnitt(text, von, bis) {
  const start = von > 34 ? text.indexOf(" ", von - 34) + 1 : 0;
  const ende = text.length > bis + 44 ? Math.max(bis, text.lastIndexOf(" ", bis + 44)) : text.length;
  return [
    (start ? "…" : "") + text.slice(start, von),
    element("mark", {}, text.slice(von, bis)),
    text.slice(bis, ende) + (ende < text.length ? "…" : ""),
  ];
}

function treffer(suche) {
  const gefunden = [...notizen].flatMap(([pfad, roh]) => {
    const zeile = zerlegen(roh).text.split("\n").find((z) => !z.startsWith("# ") && z.toLowerCase().includes(suche));
    if (!zeile && !name(pfad).toLowerCase().includes(suche)) return [];
    const stelle = zeile?.toLowerCase().indexOf(suche);
    return [element("div", { class: "treffer" }, datei(pfad),
      zeile ? element("p", {}, ...ausschnitt(zeile, stelle, stelle + suche.length)) : null)];
  });
  if (gefunden.length) return gefunden;
  return [element("div", { class: "nichts" },
    element("img", { src: "bilder/myko-staunt.svg", alt: "", width: 88, height: 92 }),
    element("p", {}, element("strong", {}, "Dazu findet Mycel nichts.")),
    element("p", {}, "Eine andere Schreibweise, weniger Wörter oder ein Teilwort finden oft mehr."))];
}

function links() {
  const suche = $("myc-suche").value.trim().toLowerCase();
  $("myc-baum").replaceChildren(...(suche ? treffer(suche) : baum()));
}

/* Rechts: das Umfeld */

function karte() {
  const alle = nachbarn(offen);
  $("myc-verbunden").hidden = !alle.length;
  if (!alle.length) return;
  $("myc-anzahl").textContent = alle.length;
  const breite = $("karte").clientWidth;
  const schild = Math.min(100, breite * 0.34);
  const mitte = { x: breite / 2, y: HOEHE * 0.44 };
  const gezeigt = alle.slice(0, AUSSEN).map((pfad, i, liste) => {
    // Etwas verdreht, damit nie zwei Namen genau auf der Höhe der Mitte stehen
    const winkel = -Math.PI / 2 + 0.5 + (i * 2 * Math.PI) / liste.length;
    return { pfad, x: mitte.x + ((breite - schild) / 2) * Math.cos(winkel), y: mitte.y + HOEHE * 0.35 * Math.sin(winkel) };
  });
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  gezeigt.forEach((p, i) => {
    const biegung = i % 2 ? -0.13 : 0.13;
    const x = (mitte.x + p.x) / 2 - (p.y - mitte.y) * biegung;
    const y = (mitte.y + p.y) / 2 + (p.x - mitte.x) * biegung;
    const faden = document.createElementNS(SVG, "path");
    faden.setAttribute("d", `M${mitte.x} ${mitte.y} Q${x} ${y} ${p.x} ${p.y}`);
    svg.append(faden);
  });
  const platz = (p) => `left:${p.x}px;top:${p.y}px;max-width:${schild}px`;
  $("karte").replaceChildren(
    svg,
    ...gezeigt.map((p) => knopf({ class: "knoten", style: platz(p), onclick: () => oeffnen(p.pfad) },
      element("i"), element("span", {}, name(p.pfad)))),
    element("span", { class: "knoten mitte", style: platz(mitte) }, element("i"), element("span", {}, name(offen))),
  );
  const rest = alle.length - gezeigt.length;
  $("myc-rest").textContent = rest ? `${rest} weitere` : "";
}

function gliederung() {
  const koepfe = [...$("notiz-text").querySelectorAll("h4, h5")];
  $("myc-gliederung").hidden = bearbeiten || !koepfe.length;
  $("myc-gliederung").lastElementChild.replaceChildren(...koepfe.map((k) =>
    knopf({ class: k.tagName === "H4" ? "" : "tiefer", onclick: () => k.scrollIntoView({ block: "nearest" }) }, k.textContent)));
}

const eintrag = (pfad, anzahl) => element("p", { class: "eintrag" },
  knopf({ onclick: () => oeffnen(pfad) }, name(pfad)),
  element("small", {}, notizen.has(pfad) ? ordner(pfad) : "Noch nicht angelegt"),
  element("span", { class: "menge" }, String(anzahl)));

function erwaehnungen() {
  const her = [...notizen].filter(([p]) => p !== offen).flatMap(([pfad, roh]) => {
    const { eigenschaften, text } = zerlegen(roh);
    const stellen = eigenschaften
      .filter((e) => e.werte.some((w) => zieleVon(w).includes(offen)))
      .map((e) => element("p", { class: "stelle eigenschaft" }, `Eigenschaft „${e.name}“`));
    for (const zeile of text.split("\n")) {
      for (const m of zeile.matchAll(LINK)) {
        if ((finden(m[1]) ?? m[1].trim()) === offen) {
          stellen.push(element("p", { class: "stelle" }, ...ausschnitt(zeile, m.index, m.index + m[0].length)));
        }
      }
    }
    return stellen.length ? [[eintrag(pfad, stellen.length), ...stellen]] : [];
  });
  $("myc-erwaehnt").hidden = !her.length;
  $("myc-erwaehnt").querySelector(".menge").textContent = her.length;
  $("myc-erwaehnt").lastElementChild.replaceChildren(...her.flat());

  const hin = zieleVon(notizen.get(offen) ?? "");
  const ziele = [...new Set(hin)];
  $("myc-links").hidden = !ziele.length;
  $("myc-links").querySelector(".menge").textContent = ziele.length;
  $("myc-links").lastElementChild.replaceChildren(...ziele.map((z) => eintrag(z, hin.filter((h) => h === z).length)));
}

function umfeld() {
  const text = zerlegen(notizen.get(offen)).text.trim();
  const woerter = text.match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  $("myc-stand").textContent = `${zahl.format(woerter)} ${woerter === 1 ? "Wort" : "Wörter"} · ${zahl.format(text.length)} Zeichen`;
  karte();
  gliederung();
  erwaehnungen();
}

function zeichnen() {
  const roh = notizen.get(offen);
  $("notiz-tab").replaceChildren(symbol("datei"), name(offen));
  $("notiz-pfad").replaceChildren(ordner(offen) ? `${ordner(offen)} / ` : "", element("b", {}, name(offen)));
  $("bearbeiten").replaceChildren(symbol(bearbeiten ? "buch" : "stift"), bearbeiten ? "Leseansicht" : "Bearbeiten");
  $("notiz-text").hidden = bearbeiten;
  $("notiz-feld").hidden = !bearbeiten;
  if (bearbeiten) $("notiz-feld").value = roh;
  else $("notiz-text").replaceChildren(...rendern(roh));
  links();
  umfeld();
}

/** Ein Link auf eine Notiz, die es noch nicht gibt, legt sie an. */
function oeffnen(pfad) {
  const neu = !notizen.has(pfad);
  if (neu) notizen.set(pfad, "");
  offen = pfad;
  bearbeiten = neu;
  zu.delete(ordner(pfad));
  zeichnen();
  $("notiz-text").scrollTop = 0;
  if (neu) $("notiz-feld").focus();
}

function ausBaum(pfad) {
  oeffnen(pfad);
  if (schmal.matches) $("myc-dateien").open = false;
}

$("bearbeiten").addEventListener("click", () => {
  bearbeiten = !bearbeiten;
  zeichnen();
  if (bearbeiten) $("notiz-feld").focus({ preventScroll: true });
});
$("notiz-feld").addEventListener("input", (e) => {
  notizen.set(offen, e.target.value);
  umfeld();
});
$("myc-suche").addEventListener("input", () => {
  if ($("myc-suche").value.trim()) $("myc-dateien").open = true;
  links();
});
$("myc-neu").addEventListener("click", () => {
  let titel = "Unbenannt";
  for (let i = 1; notizen.has(titel); i++) titel = `Unbenannt ${i}`;
  oeffnen(titel);
});
$("notizen-neu").addEventListener("click", () => {
  notizen.clear();
  Object.entries(VORLAGE).forEach(([k, v]) => notizen.set(k, v));
  $("myc-suche").value = "";
  oeffnen(START);
});

$("myc-dateien").open = !schmal.matches;
schmal.addEventListener("change", () => { $("myc-dateien").open = !schmal.matches; });
zeichnen();
new ResizeObserver(karte).observe($("karte"));
