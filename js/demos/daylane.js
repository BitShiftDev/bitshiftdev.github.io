// Daylane im Kleinen: „Angekommen“ mit der Zeitspur, nachgebaut nach dem echten Programm
// (src/app/features/lane). Mails und Termine stammen aus dessen Demo-Modus.
import { demos, fuelle, sprache } from "../texte.js";

const t = demos.daylane;
const SCHRITT = 15;
const HIMMEL = [
  "#a8a2d6", "#a7a3d8", "#a9a6da", "#b1abdc", "#c3b2dd", "#dcbbd6", "#f0c0c3", "#fac9b4",
  "#fbdcc0", "#f3e8d8", "#dcecf5", "#cde6f8", "#bfdff9", "#bfdff9", "#c9def8", "#d3dbf6",
  "#ddd2f2", "#e6c4e4", "#d0abdd", "#bfa3da", "#b3a0d8", "#aca0d7", "#a9a1d6", "#a8a2d6",
];
const STANDUP = { titel: t.termine.standup, von: 555, bis: 570 };
const HEUTE = [
  STANDUP,
  { titel: t.termine.kunde, von: 660, bis: 720 },
  { titel: t.termine.arzt, von: 1050, bis: 1095 },
];
const MORGEN = [STANDUP, { titel: t.termine.abstimmung, von: 840, bis: 900 }];
// `von`, `betreff` und `text` kommen aus den Texten, `vor` sind Stunden
const mails = [
  { ...t.mails.ben, adresse: "ben.hoff@example.org", vor: 2, ungelesen: true, anzahl: 3, anhang: true },
  { ...t.mails.jana, adresse: "jana.koehler@example.org", vor: 3, ungelesen: true },
  { ...t.mails.carla, adresse: "carla.weiss@example.org", vor: 7 },
  { ...t.mails.buchhaltung, vor: 5, ungelesen: true, anhang: true, automatisch: true },
  { ...t.mails.tickets, adresse: "noreply@example.org", vor: 9, automatisch: true },
].map((mail) => ({ ...mail, platz: null, erledigt: false, angekommen: new Date(Date.now() - mail.vor * 3600000) }));

const SYMBOLE = {
  zurueck: '<path d="M15 5l-7 7 7 7"/>',
  haken: '<path d="M4.5 12.5l5 5 10-11"/>',
  anhang: '<path d="m20 11.5-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.7-7.7"/>',
  rueckgaengig: '<path d="M8 4L3 9l5 5"/><path d="M3 9h11a6 6 0 0 1 0 12h-3"/>',
  schliessen: '<path d="M6 6l12 12M18 6L6 18"/>',
};

const $ = (id) => document.getElementById(id);
const spur = $("spur");
const unten = $("tag-unten");
const meldung = $("tag-meldung");
let offen = null;
let gezogen = null;

// Datum und Uhrzeit

const format = (optionen) => {
  const f = new Intl.DateTimeFormat(sprache, optionen);
  return (datum) => f.format(datum);
};
const langesDatum = format({ weekday: "long", day: "numeric", month: "long" });
const kurzerTag = format({ weekday: "short" });
const wochentag = format({ weekday: "long" });
const vollesDatum = format({ dateStyle: "full", timeStyle: "short", hourCycle: "h23" });
const zwei = (n) => String(n).padStart(2, "0");
const uhr = (minute) => `${zwei(Math.floor(minute / 60))}:${zwei(minute % 60)}`;
const minuteVon = (datum) => datum.getHours() * 60 + datum.getMinutes();
const tagPlus = (tage, minute = 0) => {
  const h = new Date();
  return new Date(h.getFullYear(), h.getMonth(), h.getDate() + tage, 0, minute);
};
const gleicherTag = (a, b) => a.toDateString() === b.toDateString();
const aufrunden = (minute) => Math.ceil(minute / SCHRITT) * SCHRITT;
const tagName = (datum) =>
  gleicherTag(datum, tagPlus(0)) ? t.heute : gleicherTag(datum, tagPlus(1)) ? t.morgen : wochentag(datum);
const dauer = (minuten) =>
  [minuten >= 60 && `${Math.floor(minuten / 60)} ${t.stunden}`, minuten % 60 && `${minuten % 60} ${t.minuten}`]
    .filter(Boolean).join(" ");

function platzText(datum) {
  const wann = gleicherTag(datum, tagPlus(0)) ? t.wann_heute
    : gleicherTag(datum, tagPlus(1)) ? t.wann_morgen
      : fuelle(t.wann_sonst, { tag: wochentag(datum) });
  return fuelle(t.am_tag, { wann, uhrzeit: uhr(minuteVon(datum)) });
}

// Freie Lücken wie in free-slots.ts: 8 bis 18 Uhr, höchstens drei heute, vier insgesamt

function luecken(mail) {
  const gefunden = [];
  let werktage = 0;
  for (let tage = 0; tage < 8 && gefunden.length < 4; tage++) {
    const tag = tagPlus(tage);
    if (tage && [0, 6].includes(tag.getDay())) continue;
    const termine = !tage ? HEUTE : werktage++ ? [STANDUP] : MORGEN;
    const belegt = [
      ...termine.map(({ von, bis, titel }) => ({ von, bis, danach: fuelle(t.nach_termin, { titel }) })),
      ...mails.filter((m) => m !== mail && m.platz && gleicherTag(m.platz, tag)).map((m) => ({
        von: minuteVon(m.platz), bis: minuteVon(m.platz) + SCHRITT, danach: fuelle(t.nach_mail, { von: m.von }),
      })),
      { von: 1080, bis: 1080 },
    ].sort((a, b) => a.von - b.von);
    let ab = tage ? 480 : Math.max(480, aufrunden(minuteVon(new Date())));
    let anschluss = tage ? t.vor_erstem : t.gleich_jetzt;
    let heute = 0;
    for (const b of belegt) {
      const ende = Math.min(b.von, 1080);
      if (ende - ab >= SCHRITT && gefunden.length < 4 && (tage || heute++ < 3)) {
        gefunden.push({ start: tagPlus(tage, ab), zusatz: fuelle(t.frei, { anschluss, dauer: dauer(ende - ab) }) });
      }
      if (aufrunden(b.bis) > ab) {
        ab = aufrunden(b.bis);
        anschluss = b.danach;
      }
    }
  }
  return gefunden.filter((l) => l.start.getTime() !== mail.platz?.getTime());
}

// Bausteine

function el(name, eigenschaften = {}, ...kinder) {
  const [tag, ...klassen] = name.split(".");
  const e = document.createElement(tag);
  if (klassen.length) e.className = klassen.join(" ");
  for (const [k, v] of Object.entries(eigenschaften)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k.startsWith("--") || k === "left" || k === "width") e.style.setProperty(k, v);
    else e.setAttribute(k, v);
  }
  if (tag === "button") e.type = "button";
  e.append(...kinder.filter((kind) => kind !== null && kind !== undefined && kind !== false));
  return e;
}

function symbol(name) {
  const e = el("span.symbol", { "aria-hidden": "true" });
  e.innerHTML = `<svg viewBox="0 0 24 24">${SYMBOLE[name]}</svg>`;
  return e;
}

const farbton = (text) => [...text].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 0) % 360;
const kuerzel = (name) => name.split(" ").map((teil) => teil[0]).join("");

function ziehbar(e, mail) {
  e.draggable = true;
  e.addEventListener("dragstart", (ereignis) => {
    gezogen = mail;
    ereignis.dataTransfer.effectAllowed = "move";
    ereignis.dataTransfer.setData("text/plain", mail.betreff);
  });
  e.addEventListener("dragend", () => {
    gezogen = null;
    spur.querySelector(".geist")?.remove();
  });
  return e;
}

// Die Spur

function fenster() {
  const jetzt = minuteVon(new Date());
  const punkte = [jetzt, ...zettelHeute().map((m) => minuteVon(m.platz))];
  return {
    von: Math.min(7, ...punkte.map((p) => Math.floor(p / 60))),
    bis: Math.min(24, Math.max(19, ...punkte.map((p) => Math.ceil((p + SCHRITT) / 60)))),
  };
}

const zettelHeute = () => mails
  .filter((m) => m.platz && !m.erledigt && gleicherTag(m.platz, new Date()))
  .sort((a, b) => a.platz - b.platz);

function spurZeichnen() {
  const jetzt = minuteVon(new Date());
  const { von, bis } = fenster();
  const anteil = (minute) => `${((minute - von * 60) / ((bis - von) * 60)) * 100}%`;
  const breite = (minuten) => `${(minuten / ((bis - von) * 60)) * 100}%`;

  const reihen = [];
  const zettel = zettelHeute().flatMap((mail) => {
    const minute = minuteVon(mail.platz);
    const links = Math.min(minute, bis * 60 - 120);
    let reihe = reihen.findIndex((ende) => ende <= links);
    if (reihe < 0) reihe = reihen.length;
    reihen[reihe] = links + 120;
    const faellig = minute <= jetzt ? ".faellig" : "";
    return [
      el(`span.stiel${faellig}`, { left: anteil(minute), "--reihe": reihe }),
      ziehbar(el(`button.zettel${faellig}`, {
        left: anteil(links), width: breite(120), "--reihe": reihe, onclick: () => oeffnen(mail),
        "aria-label": fuelle(t.eingeplant, { ...mail, uhrzeit: uhr(minute) }),
      }, el("b", {}, `${uhr(minute)} ${mail.von}`), el("span", {}, mail.betreff)), mail),
    ];
  });

  const bahn = el("div.bahn", { "--stunden": bis - von, "--reihen": reihen.length },
    el("div.himmel", { "aria-hidden": "true" }, ...HIMMEL.slice(von, bis).map((farbe, i) =>
      el("span", { "--himmel": farbe }, el("b", {}, von + i)))),
    el("div.vorbei", { width: anteil(jetzt) }),
    el("div.termine", {}, ...HEUTE.map((termin) => {
      const kurz = termin.bis - termin.von <= 30;
      const amStrich = kurz && jetzt >= termin.bis && jetzt < termin.bis + 75;
      return el(`div.termin${kurz ? ".daneben" : ""}${amStrich ? ".am-strich" : ""}`,
        { left: anteil(termin.von), width: `calc(${breite(termin.bis - termin.von)} - 3px)` },
        el("span.text", {}, el("b", {}, termin.titel), el("small", {}, uhr(termin.von))));
    })),
    el("div.zettelreihe", {}, ...zettel),
    el("div.jetzt", { left: anteil(jetzt) }, el("b", {}, uhr(jetzt))));

  const minuteBei = (ereignis) => {
    const rahmen = bahn.getBoundingClientRect();
    const roh = von * 60 + ((ereignis.clientX - rahmen.left) / rahmen.width) * (bis - von) * 60;
    return Math.min(Math.max(Math.floor(roh / SCHRITT) * SCHRITT, aufrunden(jetzt)), bis * 60 - SCHRITT);
  };
  bahn.addEventListener("dragover", (ereignis) => {
    if (!gezogen) return;
    ereignis.preventDefault();
    const minute = minuteBei(ereignis);
    bahn.querySelector(".geist")?.remove();
    bahn.append(el("div.geist", { left: anteil(minute) }, uhr(minute)));
  });
  bahn.addEventListener("dragleave", (ereignis) => {
    if (!bahn.contains(ereignis.relatedTarget)) bahn.querySelector(".geist")?.remove();
  });
  bahn.addEventListener("drop", (ereignis) => {
    if (!gezogen) return;
    ereignis.preventDefault();
    einplanen(gezogen, tagPlus(0, minuteBei(ereignis)));
  });

  const stelle = spur.scrollLeft;
  spur.replaceChildren(bahn);
  spur.scrollLeft = stelle;
  $("datum").textContent = langesDatum(new Date());
}

/** Rückt die Spur so, dass die Minute zu sehen ist; auf dem Handy ist sie breiter als das Fenster. */
function spurRuecken(minute) {
  const { von, bis } = fenster();
  spur.scrollLeft = ((minute - 60 - von * 60) / ((bis - von) * 60)) * spur.scrollWidth;
}

// Liste und geöffnete Mail

function zeile(mail) {
  const heute = gleicherTag(mail.angekommen, new Date());
  return ziehbar(el(`li${mail.ungelesen ? ".ungelesen" : ""}${mail.automatisch ? ".automatisch" : ""}`, {},
    !mail.automatisch && el("span.kreis", { "--farbton": farbton(mail.adresse), "aria-hidden": "true" }, kuerzel(mail.von)),
    el("button.oeffnen", { onclick: () => oeffnen(mail) },
      el("span.betreff", {},
        mail.ungelesen && el("span.nur-vorgelesen", {}, t.ungelesen),
        el("span", {}, mail.betreff),
        mail.anzahl && el("span.anzahl", { title: fuelle(t.konversation, mail) }, mail.anzahl)),
      el("span.wer", {}, mail.von, mail.anhang && symbol("anhang")),
      !mail.automatisch && el("span.vorschau", {}, mail.text),
      el("time", {}, heute ? uhr(minuteVon(mail.angekommen)) : kurzerTag(mail.angekommen)))), mail);
}

function liste() {
  const da = mails.filter((m) => !m.platz && !m.erledigt);
  const gruppe = (name, eintraege, ...mehr) => eintraege.length > 0 &&
    el("section", {}, el("h5", {}, `${name} `, el("span", {}, eintraege.length)), el("ul", {}, ...eintraege.map(zeile)), ...mehr);
  const automatisch = da.filter((m) => m.automatisch);
  return [
    el("h4", { tabindex: -1 }, t.angekommen),
    da.length > 0
      ? el("div.gruppen", {},
        gruppe(t.menschen, da.filter((m) => !m.automatisch)),
        gruppe(t.automatisch, automatisch, el("button.knopf", { onclick: () => erledigen(automatisch) },
          automatisch.length > 1 ? fuelle(t.alle_erledigt, { anzahl: automatisch.length }) : t.erledigt)))
      : el("p.leer", {}, symbol("haken"), t.leer),
  ];
}

function leser(mail) {
  const plaetze = luecken(mail);
  return [
    el("button.knopf.zurueck", { onclick: () => schliessen() }, symbol("zurueck"), t.zurueck),
    el("div.blatt", {},
      el("div", {},
        el("h4", { tabindex: -1 }, mail.betreff),
        el("article", {},
          el("header", {},
            el("p", {}, el("b", {}, mail.von), " ", el("span", {}, `<${mail.adresse}>`)),
            el("p", {}, vollesDatum(mail.angekommen))),
          el("p.inhalt", {}, mail.text))),
      el("aside", { "aria-label": t.aktionen },
        el("h5", {}, mail.platz ? t.hat_platz : t.wann),
        mail.platz && el("p", {}, fuelle(t.liegt, { platz: platzText(mail.platz) })),
        mail.platz && el("button.knopf", { onclick: () => zuruecklegen(mail) }, t.zuruecklegen),
        mail.platz && el("p.verlegen", {}, t.verlegen),
        ...plaetze.map((l, i) => el("button.platz", { onclick: () => einplanen(mail, l.start) },
          el("span", {}, el("b", {}, fuelle(t.tag_uhrzeit, { tag: tagName(l.start), uhrzeit: uhr(minuteVon(l.start)) })), el("small", {}, l.zusatz)),
          el("kbd", { "aria-hidden": "true" }, i + 1))),
        el("button.haupt", { onclick: () => erledigen([mail]) }, symbol("haken"), t.erledigt))),
  ];
}

function untenZeichnen(fokus = true) {
  unten.replaceChildren(...(offen ? leser(offen) : liste()));
  if (fokus) unten.querySelector("h4").focus({ preventScroll: true });
}

function oeffnen(mail) {
  offen = mail;
  mail.ungelesen = false;
  melden(null);
  untenZeichnen();
  $("daylane-fenster").scrollIntoView({ block: "nearest" });
}

function schliessen() {
  offen = null;
  untenZeichnen();
}

// Was man mit einer Mail tun kann; alles lässt sich zurücknehmen

function aendern(betroffen, neu, text) {
  const vorher = betroffen.map(({ platz, erledigt }) => ({ platz, erledigt }));
  betroffen.forEach((m) => Object.assign(m, neu));
  offen = null;
  spurZeichnen();
  untenZeichnen();
  melden(text, () => {
    betroffen.forEach((m, i) => Object.assign(m, vorher[i]));
    offen = null;
    spurZeichnen();
    untenZeichnen();
    melden(null);
  });
}

function einplanen(mail, platz) {
  aendern([mail], { platz }, fuelle(t.meldung_platz, { betreff: mail.betreff, platz: platzText(platz) }));
  if (gleicherTag(platz, new Date())) spurRuecken(minuteVon(platz));
  $("datum").scrollIntoView({ block: "nearest" });
}

const zuruecklegen = (mail) => aendern([mail], { platz: null }, fuelle(t.meldung_zurueck, mail));
const erledigen = (liste) => aendern([...liste], { erledigt: true, platz: null },
  liste.length > 1 ? fuelle(t.meldung_alle, { anzahl: liste.length }) : fuelle(t.meldung_erledigt, liste[0]));

function melden(text, zurueck) {
  meldung.replaceChildren(...(text ? [el("div", {},
    el("p", {}, text),
    el("button", { onclick: zurueck }, symbol("rueckgaengig"), t.rueckgaengig),
    el("button", { onclick: () => melden(null), "aria-label": t.schliessen }, symbol("schliessen")))] : []));
}

$("daylane-fenster").addEventListener("keydown", (e) => {
  const platz = offen && !e.ctrlKey && !e.metaKey && !e.altKey && unten.querySelectorAll(".platz")[e.key - 1];
  if (platz) platz.click();
});

spurZeichnen();
spurRuecken(minuteVon(new Date()));
untenZeichnen(false);
setInterval(() => {
  if (!gezogen && !spur.contains(document.activeElement)) spurZeichnen();
}, 30000);
