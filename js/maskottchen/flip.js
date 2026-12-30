// Flip, der Pinguin von SlideHTML: Er führt durch die Seite wie durch einen Vortrag. Zu jedem
// Abschnitt rutscht er auf dem Bauch herein, steht auf, zeigt auf die Überschrift und unterstreicht sie.

import { begleite } from "./begleiter.js";

const ORTE = [
  { an: ".held img", breit: true },
  { an: "#im-editor > h2", breit: true },
  { an: "#vorfuehren > h2", breit: true },
  { an: "#vorfuehren > .mehr", breit: true, trick: true }, // darunter steht, wie sich Elemente bewegen
  { an: "#datei > h2", breit: true },
  { an: "#geplant > h2", breit: true },
  { an: "#pro > h2", breit: true },
  { an: ".weitere > h2", breit: true },
  { an: ".fuss", breit: true, ruhe: "schlaeft" },
];

async function besuche({ figur, station, vorher, erstesMal, rand }) {
  const { l, r, y, ort, element } = station;
  if (vorher && figur.y === vorher.y && figur.y > scrollY && figur.x < rand) {
    await figur.gehe(rand, figur.y, { tempo: 1100 });
  }
  const istUeberschrift = element.tagName === "H2";
  const x = istUeberschrift ? Math.min(r, l + 16) : l + (r - l) * 0.6;
  figur.setze(rand, y);
  await figur.gehe(x, y, { tempo: 620, bremst: true });
  if (ort.ruhe) return;
  if (ort.trick) {
    figur.zeige(2);
    await figur.dreheDich();
    await figur.pose("freude");
    return;
  }
  // Der Zeigestab ist in der rechten Hand, also für die Überschrift links von ihm spiegeln.
  figur.spiegle(istUeberschrift);
  if (istUeberschrift) element.classList.add("gezeigt");
  await figur.pose("winkt", erstesMal ? 5 : 2);
  figur.spiegle(false);
}

begleite("flip", ORTE, besuche);
