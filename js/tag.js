// Daylane im Kleinen: offene Mails in freie Stunden legen.
const TERMINE = { 9: ["09:15", "Stand-up"], 11: ["11:00", "Kundentermin"], 17: ["17:30", "Arzttermin"] };
const MAILS = [
  ["Ben Hoff", "Abstimmung Projektplan Q1"],
  ["Jana Köhler", "Freigabe für den Nordlicht-Vertrag"],
  ["Carla Weiß", "Mittagessen morgen?"],
];

const spur = document.getElementById("spur");
const liste = document.getElementById("mails");
const stand = document.getElementById("tag-stand");
const geplant = new Map(); // Stunde → Nummer der Mail
let gewaehlt = null;

const knopf = (klasse, klick, ...zeilen) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = klasse;
  b.addEventListener("click", klick);
  b.append(...zeilen.map((z) => Object.assign(document.createElement("span"), { textContent: z })));
  return b;
};
const uhr = (h) => `${String(h).padStart(2, "0")}:00`;

function zeichnen() {
  const jetzt = new Date();
  spur.replaceChildren(...Array.from({ length: 12 }, (_, i) => {
    const h = i + 7;
    const zelle = document.createElement("li");
    zelle.className = "stunde";
    zelle.append(Object.assign(document.createElement("span"), { className: "zahl", textContent: h }));
    if (TERMINE[h]) {
      const t = document.createElement("div");
      t.className = "termin";
      t.append(...TERMINE[h].map((z) => Object.assign(document.createElement("span"), { textContent: z })));
      zelle.append(t);
    } else if (geplant.has(h)) {
      const n = geplant.get(h);
      const b = knopf("termin mail", () => {
        geplant.delete(h);
        gewaehlt = n;
        zeichnen();
      }, uhr(h), MAILS[n][1]);
      b.title = "Wieder herausnehmen";
      zelle.append(b);
    } else {
      const b = knopf("luecke", () => {
        if (gewaehlt === null) return;
        geplant.set(h, gewaehlt);
        gewaehlt = null;
        zeichnen();
      }, "frei");
      b.setAttribute("aria-label", `${uhr(h)} ist frei`);
      b.disabled = gewaehlt === null;
      zelle.append(b);
    }
    if (jetzt.getHours() === h) {
      zelle.classList.add("jetzt");
      zelle.style.setProperty("--minute", `${(jetzt.getMinutes() / 60) * 100}%`);
      zelle.dataset.zeit = jetzt.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    }
    return zelle;
  }));

  const offen = MAILS.map((_, n) => n).filter((n) => ![...geplant.values()].includes(n));
  liste.replaceChildren(...offen.map((n) => {
    const li = document.createElement("li");
    const b = knopf("brief", () => {
      gewaehlt = gewaehlt === n ? null : n;
      zeichnen();
    }, ...MAILS[n]);
    b.setAttribute("aria-pressed", String(gewaehlt === n));
    li.append(b);
    return li;
  }));
  stand.textContent = !offen.length
    ? "Alles untergebracht. Tipp eine Mail in der Spur an, um sie wieder herauszunehmen."
    : gewaehlt === null
      ? "Tipp eine Mail an."
      : "Jetzt eine freie Stunde.";
}

zeichnen();
setInterval(() => {
  if (!spur.contains(document.activeElement)) zeichnen();
}, 60000);
