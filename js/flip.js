// Flip, der Pinguin von SlideHTML, siehe js/wandern.js

import { animationspfad } from "./spuren.js";
import { wandere } from "./wandern.js";

wandere({
  name: "Flip",
  breite: 24,
  spur: animationspfad(),
  plane({ start, bilder, zurueck, ueberschrift, oberkante, ende }) {
    start("winkt");
    ueberschrift("#im-editor > h2", "ruhig");
    ueberschrift("#vorfuehren > h2", "schaut");
    bilder("#vorfuehren figure", ["winkt"]);
    zurueck("#vorfuehren > .mehr", "ruhig");
    ueberschrift("#datei > h2", "denkt");
    oberkante("#datei > pre", "staunt");
    ueberschrift(".weitere > h2", "freude");
    ende("schlaeft");
  },
});
