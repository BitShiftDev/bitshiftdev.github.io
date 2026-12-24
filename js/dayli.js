// Dayli, der Postvogel von Daylane, siehe js/wandern.js

import { zeitspur } from "./spuren.js";
import { wandere } from "./wandern.js";

wandere({
  name: "Dayli",
  breite: 24,
  spur: zeitspur(),
  plane({ start, bilder, zurueck, ueberschrift, oberkante, ende }) {
    start("winkt");
    ueberschrift("#funktionen > h2", "ruhig");
    bilder("#funktionen figure", ["winkt", "schaut", "staunt", "denkt"]);
    zurueck("#funktionen > .mehr", "ruhig");
    ueberschrift("#daten > h2", "ruhig");
    ueberschrift("#installieren > h2", "freude");
    oberkante("#installieren > pre", "freude");
    ueberschrift("#installieren > h3", "denkt");
    ueberschrift("#grenzen > h2", "ruhig");
    ueberschrift(".weitere > h2", "schaut");
    ende("schlaeft");
  },
});
