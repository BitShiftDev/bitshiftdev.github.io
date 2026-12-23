import { diagnose, ANZAHL_REGELN } from "./detective.js";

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

function zeigen() {
  const log = feld.value;
  const d = log.trim() ? diagnose(log) : null;
  const zeile = (id, text) => {
    $(id).textContent = text ?? "";
    $(id).closest("[data-teil]").hidden = !text;
  };
  if (!d) {
    $("befund").textContent = log.trim() ? "Kein Fehler gefunden" : "Noch kein Log";
    zeile("sicherheit", null);
    zeile("ursache", log.trim()
      ? "Ich finde keine Zeile mit [ERROR]. Kopier das Log am besten ganz, mit den letzten Zeilen."
      : "Füg eins ein oder nimm ein Beispiel.");
    zeile("loesung", null);
    zeile("beleg", null);
    $("melden").hidden = true;
    return;
  }
  $("befund").textContent = d.id ? d.kategorie : "Unbekannter Fehler";
  zeile("sicherheit", d.id && (d.sicher ? "sicher" : "wahrscheinlich"));
  zeile("ursache", d.ursache ?? `Keine der ${ANZAHL_REGELN} Regeln passt auf dieses Log.`);
  zeile("loesung", d.loesung);
  zeile("beleg", d.beleg);
  $("melden").hidden = Boolean(d.id);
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
if (feld.value.trim()) zeigen();
else beispiel("jdk");
