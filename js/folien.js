// Der Abschnitt über SlideHTML ist selbst ein Foliensatz.
const deck = document.getElementById("deck");
const folien = [...deck.querySelectorAll(".folie")];
const stand = document.getElementById("folie-stand");
const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const zurueck = document.getElementById("folie-zurueck");
const weiter = document.getElementById("folie-weiter");
const voll = document.getElementById("folie-voll");

document.getElementById("quelltext").textContent = folien[1].outerHTML
  .replace(/^ {8}/gm, "")
  .trim();

const aktuell = () => Math.round(deck.scrollLeft / deck.clientWidth);
const gehe = (n) => deck.scrollTo({
  left: Math.max(0, Math.min(folien.length - 1, n)) * deck.clientWidth,
  behavior: ruhig.matches ? "auto" : "smooth",
});

function anzeigen() {
  const n = aktuell();
  stand.textContent = `${n + 1} / ${folien.length}`;
  zurueck.disabled = n === 0;
  weiter.disabled = n === folien.length - 1;
}

zurueck.addEventListener("click", () => gehe(aktuell() - 1));
weiter.addEventListener("click", () => gehe(aktuell() + 1));
deck.addEventListener("scroll", anzeigen, { passive: true });
deck.addEventListener("keydown", (e) => {
  const schritt = { ArrowRight: 1, " ": 1, ArrowLeft: -1 }[e.key];
  if (!schritt) return;
  e.preventDefault();
  gehe(aktuell() + schritt);
});
if (deck.requestFullscreen) {
  voll.hidden = false;
  voll.addEventListener("click", () => deck.requestFullscreen().then(() => deck.focus(), () => {}));
}
anzeigen();
