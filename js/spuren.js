// Spuren, die die Maskottchen beim Wandern hinterlassen, siehe js/wandern.js.
//
// Jede Spur hat ihre SVG-Teile, richteEin(weg, stelle) für ein neues Layout und zeige(bis, stelle)
// für die Strecke, die schon gegangen ist.

const SVG = "http://www.w3.org/2000/svg";

function svg(art, eigenschaften = {}) {
  const e = document.createElementNS(SVG, art);
  for (const [name, wert] of Object.entries(eigenschaften)) e.setAttribute(name, wert);
  return e;
}

const zug = (punkte) => "M" + punkte.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L");
const setze = (marke, p) => marke.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);

// Linie mit einer Marke an der Spitze und einer am Ende jedes Vorsprungs
function linie(neueMarke, { gestrichelt = false } = {}) {
  const pfad = svg("path", { class: "linie" });
  const spitze = neueMarke();
  spitze.classList.add("spitze");
  const knoten = svg("g");
  let weg = null;
  return {
    teile: [pfad, knoten, spitze],
    richteEin(neu, stelle) {
      weg = neu;
      if (!gestrichelt) {
        pfad.setAttribute("d", zug(weg.linie));
        pfad.style.strokeDasharray = `${weg.laenge} ${weg.laenge}`;
      }
      knoten.replaceChildren(...weg.kanten.filter((k, i) => !i || k.von === k.nach).map((k) => {
        const marke = neueMarke();
        setze(marke, stelle(k.mitte));
        marke.dataset.s = k.mitte;
        return marke;
      }));
    },
    zeige(bis, stelle) {
      const ende = stelle(bis);
      // Striche bleiben nur stehen, wenn der Pfad selbst wächst statt seines Strichmusters.
      if (gestrichelt) pfad.setAttribute("d", zug([...weg.linie.filter((p) => p.s < bis), ende]));
      else pfad.style.strokeDashoffset = weg.laenge - bis;
      setze(spitze, ende);
      for (const marke of knoten.children) marke.style.opacity = bis >= marke.dataset.s ? 1 : 0;
    },
  };
}

// Myko: Pilzfaden, der wie im App-Icon in Knoten endet
export const faden = () => linie(() => svg("circle", { r: 3 }));

// Dayli: die Zeitspur, oben auf der Seite ist Morgen und unten Abend; an der Spitze ist jetzt
export function zeitspur() {
  const spur = linie(() => svg("circle", { r: 4 }));
  const verlauf = svg("linearGradient", { id: "tagesverlauf", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: 0 });
  verlauf.append(...[0, 0.2, 0.5, 0.75, 1].map((offset, i) => svg("stop", { offset, class: `stunde-${i}` })));
  const { richteEin } = spur;
  return {
    ...spur,
    teile: [verlauf, ...spur.teile],
    richteEin(weg, stelle) {
      verlauf.setAttribute("y1", weg.kanten[0].y);
      verlauf.setAttribute("y2", weg.kanten.at(-1).y);
      richteEin(weg, stelle);
    },
  };
}

// Flip: Animationspfad aus einem Folieneditor, gestrichelt und mit eckigen Anfassern
export const animationspfad = () => linie(() => svg("rect", { x: -3.5, y: -3.5, width: 7, height: 7 }), { gestrichelt: true });

// Pom: eine Fährte aus Pfotenabdrücken
export function pfoten() {
  const ABSTAND = 24;
  const abdruecke = svg("g", { class: "pfoten" });
  let gezeigt = 0;
  return {
    teile: [abdruecke],
    richteEin(weg, stelle) {
      const neu = [];
      for (let s = ABSTAND / 2, i = 0; s < weg.laenge; s += ABSTAND, i++) {
        const p = stelle(s);
        const quer = Math.abs(p.dx) > Math.abs(p.dy);
        // Auf einer Kante liegen die Abdrücke darüber, am Rand links und rechts der Linie.
        const seite = quer ? (i % 2 ? -4 : -10) : (i % 2 ? -3.5 : 3.5);
        const [x, y] = quer ? [p.x, p.y + seite] : [p.x + seite, p.y];
        const winkel = Math.round((Math.atan2(p.dy, p.dx) * 180) / Math.PI) + 90;
        const pfote = svg("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${winkel})` });
        pfote.append(svg("path", { d: "M0 -.6C1.5 -.6 2.7 1 2.7 2.2C2.7 3.6 1.2 3.2 0 3.2S-2.7 3.6 -2.7 2.2C-2.7 1 -1.5 -.6 0 -.6Z" }));
        for (const [cx, cy] of [[-2.9, -0.9], [-1.1, -2.7], [1.1, -2.7], [2.9, -0.9]]) pfote.append(svg("circle", { cx, cy, r: 0.95 }));
        neu.push(pfote);
      }
      abdruecke.replaceChildren(...neu);
      gezeigt = 0;
    },
    zeige(bis) {
      const anzahl = Math.floor((bis + ABSTAND / 2) / ABSTAND);
      for (; gezeigt < anzahl && gezeigt < abdruecke.children.length; gezeigt++) {
        abdruecke.children[gezeigt].classList.add("da");
      }
    },
  };
}
