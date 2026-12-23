// Ein Vault im Kleinen: Notizen in Markdown, [[Links]] und eine Karte der Nachbarn.
const VORLAGE = {
  Timo: `Ich bin Timo Mielek, Softwareentwickler im dualen Studium der Wirtschaftsinformatik. Auf GitHub heiße ich [[BitShiftDev]].

Ich will wissen, wie etwas ganz unten funktioniert, bevor ich obendrauf baue.

- zuhause in [[Java]]
- Oberflächen in [[Angular]]
- darunter gern [[Rust]]

Du liest das in einem kleinen [[Mycel]]. Der Pilz heißt [[Myko]].`,
  BitShiftDev: `\`1 << 5\` ist 32: eine Eins, fünf Stellen nach links geschoben. So etwas heißt Bitshift, daher der Name.

Kleine Commits, lesbarer Code, Tests, wo sie zählen. Dahinter steckt nur [[Timo]].`,
  Java: `Der Kern von [[Maven Detective]] läuft ab Java 8 und braucht keine einzige Dependency. Deshalb passt er ins Plugin, ins Terminal und in die CI.`,
  Angular: `Damit sind die Oberflächen von [[Mycel]], [[Daylane]] und [[SlideHTML]] gebaut.`,
  Rust: `Steckt mit Tauri unter [[Daylane]] und [[SlideHTML]].`,
  "Maven Detective": `Liest fehlgeschlagene Maven-Builds. Du hast es oben schon benutzt.

Geschrieben in [[Java]], zu haben im JetBrains Marketplace.`,
  Mycel: `Das hier ist ein Nachbau mit zehn Notizen. Das echte Mycel öffnet deinen Obsidian-Vault, wie er ist, und lässt deine Plugins weiterlaufen: **84 der 100** meistgeladenen bestehen den Test sogar ohne Internet.

Es ist eine Beta. Mach vorher ein Backup.

Maskottchen: [[Myko]]. Oberfläche: [[Angular]].`,
  Myko: `Ein Zeichen je Pixel, gezeichnet von einem Skript.

Myko spricht nicht. Bei einem Fehler ist er traurig, aber nie schuldbewusst.

Wohnt in [[Mycel]]. Löschst du diesen Text, schläft er ein.`,
  Daylane: `Mail und Kalender in einer Spur. Kommt gleich weiter unten.

Unten [[Rust]], oben [[Angular]].`,
  SlideHTML: `Präsentationen, die aus einer einzigen HTML-Datei bestehen. Noch in Arbeit, ein Stück davon läuft ganz unten.

Unten [[Rust]], oben [[Angular]].`,
};

const $ = (id) => document.getElementById(id);
const LINK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
const notizen = new Map(Object.entries(VORLAGE));
let offen = "Timo";
let bearbeiten = false;

const finden = (name) => [...notizen.keys()].find((k) => k.toLowerCase() === name.trim().toLowerCase());
const zieleVon = (text) => [...text.matchAll(LINK)].map((m) => finden(m[1]) ?? m[1].trim());

function element(name, attribute = {}, ...kinder) {
  const e = document.createElement(name);
  for (const [k, v] of Object.entries(attribute)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kinder);
  return e;
}

function inline(text) {
  const teile = [];
  let ende = 0;
  for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|`([^`]+)`|\*\*([^*]+)\*\*/g)) {
    teile.push(text.slice(ende, m.index));
    if (m[1]) {
      const ziel = finden(m[1]) ?? m[1].trim();
      teile.push(element("button", {
        type: "button",
        class: notizen.has(ziel) ? "verweis" : "verweis fehlt",
        onclick: () => oeffnen(ziel),
      }, m[2] ?? m[1]));
    } else if (m[3]) teile.push(element("code", {}, m[3]));
    else teile.push(element("strong", {}, m[4]));
    ende = m.index + m[0].length;
  }
  teile.push(text.slice(ende));
  return teile;
}

function rendern(text) {
  return text.split(/\n{2,}/).filter((b) => b.trim()).map((block) => {
    const zeilen = block.split("\n");
    if (zeilen.every((z) => /^[-*] /.test(z))) {
      return element("ul", {}, ...zeilen.map((z) => element("li", {}, ...inline(z.slice(2)))));
    }
    const kopf = /^#{1,3} (.*)$/.exec(block);
    return kopf ? element("h4", {}, ...inline(kopf[1])) : element("p", {}, ...inline(block));
  });
}

function myko(pose, hinweis) {
  $("myko").src = `bilder/myko-${pose}.svg`;
  $("myko-hinweis").textContent = hinweis;
}

function karte() {
  const text = notizen.get(offen) ?? "";
  const nachbarn = [...new Set([
    ...zieleVon(text),
    ...[...notizen].filter(([, t]) => zieleVon(t).includes(offen)).map(([n]) => n),
  ])].filter((n) => n !== offen).slice(0, 9);
  const linien = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  linien.setAttribute("viewBox", "0 0 100 100");
  linien.setAttribute("preserveAspectRatio", "none");
  linien.setAttribute("aria-hidden", "true");
  const knoten = nachbarn.map((name, i) => {
    const winkel = -Math.PI / 2 + (i * 2 * Math.PI) / nachbarn.length;
    const x = 50 + 33 * Math.cos(winkel);
    const y = 50 + 40 * Math.sin(winkel);
    const linie = document.createElementNS("http://www.w3.org/2000/svg", "line");
    for (const [k, v] of Object.entries({ x1: 50, y1: 50, x2: x, y2: y })) linie.setAttribute(k, v);
    linien.append(linie);
    return element("button", {
      type: "button",
      class: notizen.has(name) ? "knoten" : "knoten fehlt",
      style: `left:${x}%;top:${y}%`,
      onclick: () => oeffnen(name),
    }, name);
  });
  $("karte").replaceChildren(linien, element("span", { class: "knoten mitte" }, offen), ...knoten);
}

function zeichnen() {
  const text = notizen.get(offen);
  $("notiz-titel").textContent = offen;
  $("notiz-text").hidden = bearbeiten;
  $("notiz-feld").hidden = !bearbeiten;
  $("bearbeiten").textContent = bearbeiten ? "Fertig" : "Bearbeiten";
  if (bearbeiten) $("notiz-feld").value = text ?? "";
  else $("notiz-text").replaceChildren(...rendern(text ?? ""));
  karte();
}

function oeffnen(name) {
  offen = name;
  bearbeiten = !notizen.has(name);
  if (bearbeiten) myko("staunt", "Diese Notiz gibt es noch nicht. Schreib sie.");
  else stimmung();
  zeichnen();
}

function stimmung() {
  if (!(notizen.get(offen) ?? "").trim()) myko("schlaeft", "Leere Notiz. Myko schläft.");
  else myko("ruhig", offen === "Myko" ? "Das ist er." : "");
}

$("bearbeiten").addEventListener("click", () => {
  bearbeiten = !bearbeiten;
  zeichnen();
  if (bearbeiten) $("notiz-feld").focus();
  else stimmung();
});
$("notiz-feld").addEventListener("input", (e) => {
  notizen.set(offen, e.target.value);
  if (e.target.value.trim()) myko("denkt", "Mit [[Name]] verlinkst du eine Notiz.");
  else stimmung();
  karte();
});
$("notizen-neu").addEventListener("click", () => {
  notizen.clear();
  Object.entries(VORLAGE).forEach(([k, v]) => notizen.set(k, v));
  oeffnen("Timo");
});

zeichnen();
