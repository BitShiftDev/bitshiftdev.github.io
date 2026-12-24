// Ein Maskottchen als Pixelfigur, die Abläufe aus Gehen, Posen und Pausen spielt.
//
// Ein Ablauf ist eine async-Funktion. Startet der nächste, bricht der laufende an seinem await ab.

const HOEHE = 23; // Pixel je Einzelbild
const ARTEN = {
  pom: { name: "Pom", breite: 24 },
  dayli: { name: "Dayli", breite: 30 },
  flip: { name: "Flip", breite: 24 },
  myko: { name: "Myko", breite: 22 },
};

// Reihenfolge der Bilder in bilder/…-laeuft.png: [Bild, Dauer in ms]
const POSEN = {
  ruhig: [[0, 2600], [1, 160]],
  freude: [[2, 500], [3, 180], [2, 120], [3, 180]],
  schaut: [[4, 1500], [0, 900]],
  staunt: [[5, 1000]],
  denkt: [[6, 260], [7, 260], [8, 260], [9, 260]],
  schlaeft: [[10, 700], [11, 700]],
  winkt: [[12, 280], [13, 280]],
};
const GANG = { rechts: 14, links: 18, runter: 22, hoch: 26 };
const ABBRUCH = Symbol("Abbruch");

export const wenigBewegung = matchMedia("(prefers-reduced-motion: reduce)");
export const faktorFuer = (breite) => (breite >= 1100 ? 3 : 2);

export class Figur {
  x = 0;
  y = 0;
  #ablauf = new AbortController();
  #bild = document.createElement("div");

  constructor(art, eltern) {
    this.art = art;
    this.name = ARTEN[art].name;
    this.element = document.createElement("div");
    this.element.className = "figur";
    this.element.setAttribute("aria-hidden", "true");
    this.element.append(this.#bild);
    this.#bild.style.backgroundImage = `url("/bilder/${art}-laeuft.png")`;
    eltern.append(this.element);
    this.vergroessere(2);
    this.zeige(0);
  }

  vergroessere(faktor) {
    this.faktor = faktor;
    this.groesse = { b: ARTEN[this.art].breite * faktor, h: HOEHE * faktor };
    this.#bild.style.width = `${this.groesse.b}px`;
    this.#bild.style.height = `${this.groesse.h}px`;
    this.zeige(this.nummer ?? 0);
  }

  // x ist die Mitte der Füße, y der Boden
  setze(x, y) {
    this.x = x;
    this.y = y;
    this.element.style.transform = `translate(${Math.round(x - this.groesse.b / 2)}px, ${Math.round(y - this.groesse.h + 1)}px)`;
  }

  zeige(nummer) {
    this.nummer = nummer;
    this.#bild.style.backgroundPositionX = `${-nummer * this.groesse.b}px`;
  }

  spiegle(an) {
    this.element.classList.toggle("gespiegelt", an);
  }

  // Spielt einen Ablauf und danach die Ruhepose, bis der nächste kommt.
  async tue(ablauf, ruhepose = "ruhig") {
    this.haltAn();
    this.#ablauf = new AbortController();
    try {
      await ablauf();
      for (;;) await this.pose(ruhepose);
    } catch (grund) {
      if (grund !== ABBRUCH) throw grund;
    }
  }

  haltAn() {
    this.#ablauf.abort();
    this.spiegle(false);
    this.element.classList.remove("dreht");
  }

  // Wartet auf etwas, das `starte` anstößt und das sich mit `stoppe` abbrechen lässt.
  #bis(starte, stoppe) {
    const { signal } = this.#ablauf;
    return new Promise((fertig, scheitert) => {
      const ende = () => {
        stoppe(griff);
        scheitert(ABBRUCH);
      };
      const griff = starte((wert) => {
        signal.removeEventListener("abort", ende);
        fertig(wert);
      });
      if (signal.aborted) ende();
      else signal.addEventListener("abort", ende, { once: true });
    });
  }

  warte(ms) {
    return this.#bis((fertig) => setTimeout(fertig, ms), clearTimeout);
  }

  #naechstesBild() {
    return this.#bis(requestAnimationFrame, cancelAnimationFrame);
  }

  async pose(name, wiederholungen = 1) {
    for (let i = 0; i < wiederholungen; i++) {
      for (const [bild, dauer] of POSEN[name]) {
        this.zeige(bild);
        await this.warte(dauer);
      }
    }
  }

  async dreheDich() {
    this.element.classList.add("dreht");
    await this.warte(700);
    this.element.classList.remove("dreht");
  }

  // tempo in Pixel je Sekunde. bogen hebt den Weg in der Mitte an, bei meldet jeden Zwischenschritt.
  async gehe(x, y, { tempo = 150, gang, bogen = 0, bremst = false, bei } = {}) {
    const von = { x: this.x, y: this.y };
    const strecke = Math.hypot(x - von.x, y - von.y);
    const dauer = Math.max(1, (strecke / tempo) * 1000);
    const bilder = GANG[gang ?? (x < von.x ? "links" : "rechts")];
    const beginn = performance.now();
    for (let t = 0; t < 1;) {
      const zeit = (await this.#naechstesBild()) - beginn;
      t = Math.min(1, Math.max(0, zeit / dauer));
      const s = bremst ? 1 - (1 - t) ** 2 : t;
      this.setze(von.x + (x - von.x) * s, von.y + (y - von.y) * s - bogen * 4 * s * (1 - s));
      this.zeige(bilder + (Math.floor(Math.max(0, zeit) / 95) % 4));
      bei?.(this);
    }
  }
}
