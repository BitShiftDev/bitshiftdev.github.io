import { demos, fuelle, sprache } from "../texte.js";
import { diagnose } from "./maven-diagnose.js";

const t = demos.maven;

const BEISPIELE = {
  jdk: `Apache Maven 3.9.9
Java version: 17.0.13, vendor: Eclipse Adoptium
[INFO] --- compiler:3.13.0:compile (default-compile) @ gateway ---
[INFO] Compiling 18 source files with javac [debug release 21]
[INFO] BUILD FAILURE
[ERROR] Failed to execute goal org.apache.maven.plugins:maven-compiler-plugin:3.13.0:compile (default-compile) on project gateway: Fatal error compiling: error: release version 21 not supported -> [Help 1]`,
  jar: `[INFO] --- compiler:3.13.0:compile (default-compile) @ catalog-api ---
[INFO] Compiling 42 source files with javac [debug release 21]
[ERROR] COMPILATION ERROR :
[ERROR] error reading /home/dev/.m2/repository/com/fasterxml/jackson/core/jackson-databind/2.18.2/jackson-databind-2.18.2.jar; zip END header not found
[INFO] BUILD FAILURE`,
  modul: `[INFO] Scanning for projects...
[ERROR] The build could not read 1 project -> [Help 1]
[ERROR]   The project com.acme:shop:1.0 (/home/dev/shop/pom.xml) has 1 error
[ERROR]     Child module /home/dev/shop/billing of /home/dev/shop/pom.xml does not exist`,
  datei: `[INFO] --- jar:3.4.2:jar (default-jar) @ orders ---
[INFO] BUILD FAILURE
[ERROR] Failed to execute goal org.apache.maven.plugins:maven-jar-plugin:3.4.2:jar (default-jar) on project orders: Error assembling JAR: Problem creating jar: /builds/acme/orders/target/orders-2.3.0.jar (Permission denied)`,
};

const feld = document.getElementById("log");
const $ = (id) => document.getElementById(id);

const uhr = new Intl.DateTimeFormat(sprache, { hour: "2-digit", minute: "2-digit" });
let bericht = "";

/** Der Bericht, den das Plugin in die Zwischenablage legt, mit dem, was aus dem Log bekannt ist. */
function alsBericht(d) {
  return [
    `### ${fuelle(t.bericht.titel, { fehler: d.kategorie.replace(/^#\d+ /, "") })}`,
    `**${t.bericht.ursache}** (${d.sicher ? t.sicher : t.wahrscheinlich}): ${d.ursache}`,
    `**${t.bericht.belege}**\n\n${d.belege.map((b) => `- \`${b.replaceAll("`", "'").slice(0, 300)}\``).join("\n")}`,
    d.loesung && `**${t.bericht.loesung}** ${d.loesung}`,
    d.java && `**${t.bericht.umgebung}**\n\n- JDK: ${d.java}`,
    `_${t.bericht.fuss}_\n`,
  ].filter(Boolean).join("\n\n");
}

function karte({ art, titel, etikett, unsicher = false, text, loesung, belege = [] }) {
  $("befund-leer").hidden = true;
  $("befund-karte").hidden = false;
  $("befund-karte").dataset.art = art;
  $("befund").textContent = titel;
  $("sicherheit").textContent = etikett;
  $("sicherheit").classList.toggle("unsicher", unsicher);
  $("befund-zeit").textContent = fuelle(t.zeit, { uhrzeit: uhr.format(new Date()) });
  $("ursache").textContent = text;
  $("loesung").textContent = loesung ?? "";
  $("loesung").closest("[data-teil]").hidden = !loesung;
  $("belege").hidden = !belege.length;
  $("belege").firstElementChild.textContent = fuelle(t.belege, { anzahl: belege.length });
  $("belege").lastElementChild.replaceChildren(...belege.map((b) => {
    const zeile = document.createElement("pre");
    zeile.textContent = b;
    return zeile;
  }));
  $("befund-fuss").hidden = art !== "rot";
  $("kopieren").textContent = t.kopieren;
}

function zeigen() {
  const log = feld.value;
  const d = log.trim() ? diagnose(log) : null;
  if (d) {
    bericht = alsBericht(d);
    karte({
      art: "rot",
      titel: d.kategorie,
      etikett: d.sicher ? t.sicher : t.wahrscheinlich,
      unsicher: !d.sicher,
      text: d.ursache,
      loesung: d.loesung,
      belege: d.belege,
    });
  } else if (log.includes("BUILD SUCCESS")) {
    karte({
      art: "gruen",
      titel: t.gruen.titel,
      etikett: t.gruen.etikett,
      text: t.gruen.text,
    });
  } else {
    $("befund-karte").hidden = true;
    $("befund-leer").hidden = false;
    $("befund-leer").textContent = log.trim() ? t.kein_log : t.leer;
  }
}

function beispiel(name) {
  feld.value = BEISPIELE[name];
  feld.scrollTop = 0;
  document.querySelectorAll("[data-beispiel]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.beispiel === name)));
  zeigen();
}

document.querySelectorAll("[data-beispiel]").forEach((b) =>
  b.addEventListener("click", () => beispiel(b.dataset.beispiel)));
feld.addEventListener("input", () => {
  document.querySelectorAll("[data-beispiel]").forEach((b) => b.setAttribute("aria-pressed", "false"));
  zeigen();
});
$("leeren").addEventListener("click", () => {
  feld.value = "";
  feld.dispatchEvent(new Event("input"));
  feld.focus();
});
$("kopieren").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(bericht);
    $("kopieren").textContent = t.kopiert;
  } catch {
    $("kopieren").textContent = t.nicht_kopiert;
  }
});
if (feld.value.trim()) zeigen();
else beispiel("jdk");
