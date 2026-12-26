// Build Doctor aus Maven Detective in klein: ordnet ein Maven-Log einer Regel zu.
// Die Prüfungen an echten Dateien (settings.xml, JDK, lokales Repository) kann nur das Plugin.
import { demos, fuelle, sprache } from "../texte.js";
import { REGELN } from "./maven-regeln.js";

const t = demos.maven;

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
const STUFE = /^(.{0,100}?)\[(TRACE|DEBUG|INFO|WARNING|WARN|ERROR|FATAL)\]\s?(.*)$/;
// Startet ein Plugin selbst Maven (release:perform), steht dessen Stufe hinter der des äußeren Laufs: [INFO] [ERROR] …
const INNEN = /^\[(TRACE|DEBUG|INFO|WARNING|WARN|ERROR|FATAL)\]\s?(.*)$/;
const TEST_BEGINN = /<<< (?:FAILURE|ERROR)!|^(?:Failures|Errors|Flakes):\s*$/;
const OHNE_WERT =
  /^(?:To see the full stack trace of the errors|Re-run Maven using the -X switch|For more information about the errors and possible solutions|After correcting the problems, you can resume the build|-> \[Help 1\]|\[Help \d+\] https?:\/\/\S+$)/;
const LAUFZEITFEHLER =
  /java\.lang\.(?:OutOfMemoryError|NoSuchMethodError|NoClassDefFoundError|UnsupportedClassVersionError)|There is insufficient memory for the Java Runtime|^POM file .* does not exist$/;
// Den Grund für den Abbruch der Test-JVM nennt Surefire erst in der Zeile danach.
const ABBRUCH = "There was an error in the forked process";
const STELLE = /([^\s:[\\/]+\.(?:java|kt|groovy)):(?:\[| ?\()?(\d+)/;
const MAX_ZEILE = 5000;
const MAX_BELEGE = 3;

const regeln = REGELN.map((r) => ({
  ...r,
  patterns: r.patterns.map((p) => ({ ...p, regex: new RegExp(p.regex) })),
  extract: (r.extract ?? []).map((p) => new RegExp(p)),
  unless: (r.unless ?? []).map((p) => new RegExp(p)),
}));

/** Text einer Regel oder eines Musters. Deutsch hat kein Kürzel am Namen. */
const text = (eintrag, feld) => eintrag[`${feld}_${sprache}`] ?? eintrag[feld];

/** Fehlerzeilen aus dem Log: { text, test, schwach }. */
function lesen(log) {
  const fehler = [];
  const lose = [];
  let java = null;
  let abbruch = null;
  let vorherFehler = false;
  let imTest = false;
  let erfolg = false;
  let gescheitert = false;

  const merken = (roh, test, schwach = false) => {
    const text = roh
      .trim()
      .replace(/^(?:\[(?:ERROR|FATAL|WARNING)\]\s*)+/, "")
      .replace(/\s*-> \[Help \d+\]$/, "")
      .trim();
    if (!text || text === "@" || OHNE_WERT.test(text)) return;
    const neu = (t) => fehler.push({ text: t.slice(0, MAX_ZEILE), test, schwach });
    if (text.endsWith(ABBRUCH)) {
      abbruch = `${ABBRUCH}:`;
    } else if (abbruch && text.endsWith(":")) {
      abbruch += ` ${text}`;
    } else if (abbruch) {
      neu(text.startsWith("at ") ? abbruch : `${abbruch} ${text}`);
      abbruch = null;
    }
    neu(text);
  };

  for (const roh of log.split(/\r?\n/)) {
    const zeile = roh.replace(ANSI, "").slice(0, MAX_ZEILE);
    const treffer = STUFE.exec(zeile);
    const innen = treffer?.[2] === "INFO" ? INNEN.exec(treffer[3]) : null;
    const stufe = innen?.[1] ?? treffer?.[2];
    const text = innen?.[2] ?? treffer?.[3] ?? zeile;
    java ??= /^Java version: ([^,\s]+)/.exec(text)?.[1] ?? null;
    gescheitert ||= text.includes("BUILD FAILURE");
    erfolg ||= text.includes("BUILD SUCCESS");

    if (stufe) {
      vorherFehler = stufe === "ERROR" || stufe === "FATAL";
      if (!vorherFehler) {
        imTest = false;
        continue;
      }
      const t = text.trim();
      if (TEST_BEGINN.test(t)) imTest = true;
      else if (/^(?:Tests run:|Failed to execute goal)/.test(t)) imTest = false;
      merken(text, imTest);
    } else if (vorherFehler && text.trim()) {
      merken(text, imTest);
    } else {
      vorherFehler = false;
      if (LAUFZEITFEHLER.test(text) && lose.length < 50) lose.push(text);
    }
  }
  if (gescheitert || !erfolg) lose.forEach((t) => merken(t, false, true));
  return { fehler, java };
}

function einsetzen(vorlage, werte) {
  return vorlage
    .replace(/\{([A-Za-z][A-Za-z0-9]*(?:,[A-Za-z][A-Za-z0-9]*)*)(?:\|([^{}]*))?\}/g, (_, namen, ersatz) => {
      const name = namen.split(",").find((n) => werte[n]);
      return name ? werte[name] : (ersatz ?? "");
    })
    .replace(/ {2,}/g, " ")
    .trim();
}

function uebernehmen(werte, treffer) {
  for (const [name, wert] of Object.entries(treffer.groups ?? {})) {
    if (wert && !werte[name]) werte[name] = wert;
  }
}

/** Java-Hauptversion: „1.8.0_392“ wird 8, „17.0.13“ wird 17. */
const hauptversion = (v) => /^(?:1\.)?(\d+)/.exec(v)?.[1];

function anwenden(regel, fehler, java) {
  const zeilen = [...new Set(fehler.filter((f) => !(regel.outsideTests && f.test)).map((f) => f.text))];
  if (regel.unless.some((u) => zeilen.some((z) => u.test(z)))) return null;

  let muster = null;
  const belege = new Set();
  const werte = {};
  for (const p of regel.patterns) {
    const zeile = zeilen.find((z) => p.regex.test(z));
    if (zeile === undefined) continue;
    if (!muster) {
      muster = p;
      uebernehmen(werte, p.regex.exec(zeile));
    }
    // reine Klassennamen aus der Exception-Kette sind als Beleg wertlos
    if (!belege.size || !/^[\w.$]+$/.test(zeile)) belege.add(zeile);
  }
  if (!muster) return null;

  for (const regex of [...regel.patterns.map((p) => p.regex), ...regel.extract]) {
    for (const z of zeilen) {
      const m = regex.exec(z);
      if (m) uebernehmen(werte, m);
    }
  }
  // Klassendatei-Version 65 gehört zu Java 21, 61 zu Java 17
  if (werte.classVersion) werte.required ??= String(werte.classVersion - 44);
  if (werte.runtimeClassVersion) werte.runner ??= String(werte.runtimeClassVersion - 44);
  if (java) werte.runner ??= hauptversion(java);

  // im Plugin nennt die Prüfung compiler-message die Stelle
  const stelle = werte.message && STELLE.exec(zeilen.find((z) => z.includes(werte.message)));
  if (stelle) werte.sourcePlace = `${stelle[1]}:${stelle[2]}`;

  let fix = text(muster, "fix") ?? text(regel, "fix");
  // im Plugin liefert diesen Vorschlag die JDK-Prüfung
  if (!fix && regel.id === "jdk-mismatch" && werte.required) fix = t.jdk_loesung;
  const kategorie = text(regel, "category");
  return {
    id: regel.id,
    kategorie: `#${regel.number} ${kategorie}`,
    sicher: (muster.confidence ?? regel.confidence) === "certain",
    ursache: einsetzen(text(muster, "cause") ?? text(regel, "cause") ?? `${kategorie}.`, werte),
    loesung: fix ? einsetzen(fix, werte) : null,
    belege: [...belege].slice(0, MAX_BELEGE),
    java,
  };
}

/** Beste Diagnose, oder null ohne Fehlerzeilen. Passt keine Regel, ist id null. */
export function diagnose(log) {
  const { fehler, java } = lesen(log);
  if (!fehler.length) return null;
  const stark = fehler.filter((f) => !f.schwach);
  for (const auswahl of [stark, fehler]) {
    for (const regel of regeln) {
      const d = anwenden(regel, auswahl, java);
      if (d) return d;
    }
  }
  return {
    id: null,
    kategorie: t.unbekannt.titel,
    sicher: false,
    ursache: fuelle(t.unbekannt.ursache, { meldung: fehler[0].text }),
    loesung: t.unbekannt.loesung,
    belege: fehler.slice(0, MAX_BELEGE).map((f) => f.text),
    java,
  };
}
