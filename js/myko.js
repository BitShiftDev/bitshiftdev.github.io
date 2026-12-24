// Myko auf der Mycel-Seite, siehe js/wandern.js

import { faden } from "./spuren.js";
import { wandere } from "./wandern.js";

wandere({
  name: "Myko",
  breite: 22,
  spur: faden(),
  plane({ start, bilder, zurueck, ueberschrift, oberkante, ende }) {
    start("winkt");
    bilder("#funktionen figure", ["ruhig", "denkt", "ruhig", "schaut", "ruhig"]);
    zurueck("#funktionen > .mehr", "ruhig");
    bilder("#plugins figure", ["staunt"]);
    zurueck("#daten > h2", "ruhig", 8);
    ueberschrift("#daten > h2", "ruhig");
    oberkante("#daten > .mehr", "ruhig");
    ueberschrift("#daten > h3:nth-of-type(2)", "schaut");
    ueberschrift("#installieren > h2", "freude");
    oberkante("#installieren > .mehr", "freude");
    ueberschrift("#grenzen > h2", "denkt");
    ueberschrift("#grenzen > h3", "ruhig");
    ueberschrift(".weitere > h2", "schaut");
    ende("schlaeft");
  },
});
