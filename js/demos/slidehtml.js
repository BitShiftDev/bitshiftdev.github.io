// SlideHTML im Kleinen: Folienliste, Arbeitsfläche, Inspektor und Wiedergabe. Aufbau, Farben und
// Texte folgen dem Editor; wie dort ist das DOM der Folien die einzige Quelle.
import { demos, fuelle } from "../texte.js";

const t = demos.slidehtml;
const BREITE = 960;
const HOEHE = 540;
const BEWEGUNG = {
  "fade-in": [{ opacity: 0 }, { opacity: 1 }],
  "fly-in": [{ opacity: 0, translate: "0 60px" }, { opacity: 1, translate: "0 0" }],
  "zoom-in": [{ opacity: 0, scale: "0.6" }, { opacity: 1, scale: "1" }],
};
const UEBERGANG = {
  fade: [{ opacity: 0 }, { opacity: 1 }],
  slide: [{ translate: "100% 0" }, { translate: "0 0" }],
  zoom: [{ opacity: 0, scale: "0.85" }, { opacity: 1, scale: "1" }],
};
// Auf diesen Farben ist weiße Schrift lesbar, auf den übrigen die dunkle.
const KRAEFTIG = new Set(["--color-text", "--color-muted", "--color-accent"]);
const ERLAUBT = new Set(["H1", "H2", "H3", "P", "UL", "OL", "LI", "STRONG", "EM", "CODE", "BR"]);

const $ = (id) => document.getElementById(id);
const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const flaeche = $("folien");
const folien = [...flaeche.children];
let nummer = 0;
let gewaehlt = null;

function element(tag, attribute = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attribute)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kinder);
  return e;
}

/** Folie als Kopie für Miniatur und Wiedergabe. */
function kopie(folie) {
  const k = folie.cloneNode(true);
  k.hidden = false;
  k.querySelectorAll(".el").forEach((e) => {
    e.classList.remove("gewaehlt");
    ["tabindex", "role", "aria-label"].forEach((a) => e.removeAttribute(a));
  });
  return k;
}

const art = (el) => el.dataset.art ?? "text";

const massstab = (e) => e.clientWidth / BREITE;
const passen = (e) => e.style.setProperty("--massstab", massstab(e));

/* Folienliste und Arbeitsfläche */

function miniaturen() {
  $("folien-klein").replaceChildren(...folien.map((folie, i) => {
    const bild = element("span", { class: "folien", inert: "" }, kopie(folie));
    return element("li", {}, element("span", { "aria-hidden": "true" }, String(i + 1)), element("button", {
      type: "button",
      "aria-label": fuelle(t.folie, { nummer: i + 1 }),
      ...(i === nummer ? { "aria-current": "true" } : {}),
      onclick: () => {
        zeigen(i);
        $("folien-klein").children[i].querySelector("button").focus({ preventScroll: true });
      },
    }, bild));
  }));
  document.querySelectorAll("#folien-klein .folien").forEach(passen);
}

function zeigen(i) {
  nummer = i;
  folien.forEach((f, n) => { f.hidden = n !== i; });
  waehlen(null);
  miniaturen();
  stand();
}

function stand() {
  $("folien-stand").textContent = fuelle(t.stand, {
    nummer: nummer + 1,
    anzahl: folien.length,
    masse: `${BREITE} × ${HOEHE}`,
    zoom: Math.round(massstab(flaeche) * 100),
  });
}

function waehlen(el) {
  gewaehlt?.classList.remove("gewaehlt");
  gewaehlt = el;
  el?.classList.add("gewaehlt");
  masse();
  inspektor();
}

const wert = (seite) => Math.round(parseFloat(gewaehlt.style[seite]));

function masse() {
  if (gewaehlt) gewaehlt.dataset.masse = fuelle(t.masse, { breite: wert("width"), hoehe: wert("height") });
}

/* Inspektor */

const beschriftung = (text) => element("h4", {}, text);

/** Nur Text und einfache Auszeichnung, ohne Attribute. */
function saeubern(html) {
  const roh = new DOMParser().parseFromString(html, "text/html").body;
  const sauber = (knoten) => [...knoten.childNodes].flatMap((k) => {
    if (k.nodeType === Node.TEXT_NODE) return [k.data];
    if (k.nodeType !== Node.ELEMENT_NODE || k.matches("script, style")) return [];
    return ERLAUBT.has(k.tagName) ? [element(k.tagName, {}, ...sauber(k))] : sauber(k);
  });
  return sauber(roh);
}

function inspektor() {
  if (!gewaehlt) {
    $("inspektor").replaceChildren(element("p", {}, t.nichts_gewaehlt));
    return;
  }
  const el = gewaehlt;
  const form = art(el) === "form";
  const felder = Object.entries(t.rahmen).map(([seite, [kurz, name]]) => element("label", {}, kurz, element("input", {
    inputmode: "numeric",
    "aria-label": name,
    "data-seite": seite,
    value: wert(seite),
    onchange: (e) => {
      const zahl = Number.parseInt(e.target.value, 10);
      const klein = seite === "width" || seite === "height" ? 20 : -BREITE;
      if (Number.isFinite(zahl)) el.style[seite] = `${Math.max(klein, Math.min(BREITE, zahl))}px`;
      e.target.value = wert(seite);
      masse();
      miniaturen();
    },
  })));
  const hinweis = element("p", { class: "hinweis" });
  const farben = Object.entries(t.farben).map(([variable, name]) => element("button", {
    type: "button",
    "aria-label": name,
    title: name,
    style: `background:var(${variable})`,
    onclick: () => {
      if (form) {
        el.style.background = `var(${variable})`;
        el.style.color = KRAEFTIG.has(variable) ? "#fff" : "var(--color-text)";
      } else el.style.color = `var(${variable})`;
      faerben();
      miniaturen();
    },
  }));
  const faerben = () => {
    const farbe = form ? el.style.background : el.style.color;
    farben.forEach((k, i) => k.setAttribute("aria-pressed", String(farbe === `var(${Object.keys(t.farben)[i]})`)));
    hinweis.textContent = farbe ? fuelle(t.folgt_theme, { farbe }) : t.aus_layout;
  };
  faerben();
  const effekt = element("select", {
    "aria-label": t.effekt,
    onchange: (e) => {
      if (e.target.value) el.dataset.anim = e.target.value;
      else delete el.dataset.anim;
    },
  }, element("option", { value: "" }, t.kein_effekt),
  ...Object.entries(t.effekte).map(([id, name]) => element("option", { value: id }, name)));
  effekt.value = el.dataset.anim ?? "";
  const inhalt = element("textarea", {
    rows: 4,
    spellcheck: "false",
    "aria-label": t.inhalt,
    oninput: (e) => {
      el.replaceChildren(...saeubern(e.target.value));
      miniaturen();
    },
  });
  inhalt.value = el.innerHTML;
  $("inspektor").replaceChildren(
    element("p", { class: "art" }, element("b", {}, t.arten[art(el)]), ` ${el.dataset.id}`),
    element("section", {}, beschriftung(t.anordnen), element("div", { class: "masse" }, ...felder)),
    ...(art(el) === "bild" ? [] : [element("section", {}, beschriftung(t.farbe), element("div", { class: "farben" }, ...farben), hinweis)]),
    element("section", {}, beschriftung(t.animation), effekt),
    ...(art(el) === "bild" ? [] : [element("section", {}, beschriftung(t.inhalt), inhalt)]),
  );
}

folien.forEach((folie) => folie.querySelectorAll(".el").forEach((el) => {
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", `${t.arten[art(el)]} ${el.dataset.id}: ${el.dataset.name ?? [...el.children].map((k) => k.textContent.trim()).join(", ")}`);
}));

let zug = null;
let gehalten = false;
flaeche.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".el");
  // Beim ersten Tippen nur auswählen, damit sich die Seite auf dem Handy weiter schieben lässt
  gehalten = Boolean(el) && el === gewaehlt;
  if (gehalten) {
    zug = { x: e.clientX, y: e.clientY, links: wert("left"), oben: wert("top"), bewegt: false };
    flaeche.setPointerCapture(e.pointerId);
  }
});
flaeche.addEventListener("pointermove", (e) => {
  if (!zug) return;
  const dx = (e.clientX - zug.x) / massstab(flaeche);
  const dy = (e.clientY - zug.y) / massstab(flaeche);
  zug.bewegt ||= Math.hypot(dx, dy) > 4;
  if (!zug.bewegt) return;
  gewaehlt.style.left = `${Math.round(Math.max(-wert("width") + 40, Math.min(BREITE - 40, zug.links + dx)))}px`;
  gewaehlt.style.top = `${Math.round(Math.max(0, Math.min(HOEHE - 40, zug.oben + dy)))}px`;
  $("inspektor").querySelectorAll("[data-seite]").forEach((feld) => { feld.value = wert(feld.dataset.seite); });
});
const loslassen = () => {
  if (zug?.bewegt) miniaturen();
  zug = null;
};
flaeche.addEventListener("pointerup", loslassen);
flaeche.addEventListener("pointercancel", loslassen);
flaeche.addEventListener("click", (e) => {
  const el = e.target.closest(".el");
  // Ein Klick nach dem Ziehen landet auf der Fläche und soll die Auswahl nicht aufheben
  if (gehalten) gehalten = false;
  else if (el !== gewaehlt) waehlen(el);
});
flaeche.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    waehlen(e.target.closest(".el"));
  } else if (e.key === "Escape") waehlen(null);
});

/* Wiedergabe: Klick, Tasten, Wischen; Elemente mit data-anim erscheinen einzeln */

const schirm = $("schirm");
let lauf = null;

function auflegen(i, fertig, bewegt) {
  const folie = kopie(folien[i]);
  const schritte = [...folie.querySelectorAll("[data-anim]")];
  lauf = { i, schritte, schritt: fertig ? schritte.length : 0 };
  schritte.forEach((e) => { e.style.visibility = fertig ? "" : "hidden"; });
  schirm.replaceChildren(element("div", { class: "folien" }, folie));
  skalieren();
  const uebergang = UEBERGANG[folie.dataset.transition];
  if (bewegt && uebergang && !ruhig.matches) folie.parentElement.animate(uebergang, { duration: 450, easing: "ease" });
  anzeigen();
}

function skalieren() {
  const bild = schirm.firstElementChild;
  if (!bild) return;
  bild.style.width = `${Math.min(schirm.clientWidth, (schirm.clientHeight * BREITE) / HOEHE)}px`;
  passen(bild);
}

function anzeigen() {
  $("folie-stand").textContent = `${lauf.i + 1} / ${folien.length}`;
  $("folie-zurueck").disabled = lauf.i === 0 && lauf.schritt === 0;
  $("folie-weiter").disabled = lauf.i === folien.length - 1 && lauf.schritt === lauf.schritte.length;
}

function weiter() {
  const naechstes = lauf.schritte[lauf.schritt];
  if (naechstes) {
    naechstes.style.visibility = "";
    const bewegung = BEWEGUNG[naechstes.dataset.anim];
    if (bewegung && !ruhig.matches) naechstes.animate(bewegung, { duration: 450, easing: "ease-out" });
    lauf.schritt++;
    anzeigen();
  } else if (lauf.i < folien.length - 1) auflegen(lauf.i + 1, false, true);
}

function zurueck() {
  if (lauf.schritt > 0) {
    lauf.schritte[--lauf.schritt].style.visibility = "hidden";
    anzeigen();
  } else if (lauf.i > 0) auflegen(lauf.i - 1, true, false);
}

function abspielen() {
  $("abspielen").hidden = false;
  auflegen(nummer, false, false);
  schirm.focus({ preventScroll: true });
}

function beenden() {
  if (!lauf) return;
  const i = lauf.i;
  lauf = null;
  $("abspielen").hidden = true;
  schirm.replaceChildren();
  if (document.fullscreenElement) document.exitFullscreen();
  zeigen(i);
  $("vorschau").focus({ preventScroll: true });
}

$("vorschau").addEventListener("click", abspielen);
if (document.fullscreenEnabled) {
  $("praesentieren").hidden = false;
  $("praesentieren").addEventListener("click", () => {
    abspielen();
    $("abspielen").requestFullscreen().catch(() => {});
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) beenden(); });
}
$("folie-weiter").addEventListener("click", weiter);
$("folie-zurueck").addEventListener("click", zurueck);
$("folie-ende").addEventListener("click", beenden);
$("abspielen").addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.key === " " && e.target.matches("button"))) return;
  const tat = {
    ArrowRight: weiter, ArrowDown: weiter, PageDown: weiter, " ": weiter, n: weiter,
    ArrowLeft: zurueck, ArrowUp: zurueck, PageUp: zurueck, Backspace: zurueck, p: zurueck,
    Home: () => auflegen(0, false, true),
    End: () => auflegen(folien.length - 1, false, true),
    Escape: beenden,
  }[e.key];
  if (!tat) return;
  e.preventDefault();
  tat();
});
let wisch = null;
schirm.addEventListener("pointerdown", (e) => { wisch = { x: e.clientX, y: e.clientY }; });
schirm.addEventListener("click", (e) => {
  const dx = wisch ? e.clientX - wisch.x : 0;
  if (Math.abs(dx) < 10) weiter();
});
schirm.addEventListener("pointerup", (e) => {
  const dx = wisch ? e.clientX - wisch.x : 0;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - wisch.y)) (dx < 0 ? weiter : zurueck)();
});

new ResizeObserver(() => {
  passen(flaeche);
  document.querySelectorAll("#folien-klein .folien").forEach(passen);
  stand();
}).observe(flaeche);
new ResizeObserver(skalieren).observe(schirm);
zeigen(0);
