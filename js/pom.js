// Pom, der Spürhund von Maven Detective, siehe js/wandern.js

import { pfoten } from "./spuren.js";
import { wandere } from "./wandern.js";

wandere({
  name: "Pom",
  breite: 24,
  spur: pfoten(),
  plane({ start, bilder, zurueck, ueberschrift, oberkante, ende }) {
    start("winkt");
    ueberschrift("#diagnose > h2", "ruhig");
    oberkante("#diagnose > pre", "denkt");
    ueberschrift("#diagnose > h3:nth-of-type(2)", "schaut");
    ueberschrift("#gruen > h2", "ruhig");
    oberkante("#gruen > pre", "freude");
    ueberschrift("#dependencies > h2", "schaut");
    bilder("#dependencies figure", ["denkt", "staunt", "denkt", "winkt"]);
    zurueck("#dependencies > .mehr", "ruhig");
    ueberschrift("#einrichten > h2", "ruhig");
    ueberschrift("#einrichten > h3:nth-of-type(2)", "schaut");
    oberkante("#einrichten > pre", "freude");
    ueberschrift("#einrichten > h3:nth-of-type(3)", "ruhig");
    ueberschrift("#grenzen > h2", "denkt");
    ueberschrift(".weitere > h2", "schaut");
    ende("schlaeft");
  },
});
