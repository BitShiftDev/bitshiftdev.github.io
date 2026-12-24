# bitshiftdev.de

Quelltext meiner Website: HTML, CSS und ein paar JavaScript-Module, ohne Build und ohne Abhängigkeiten.

Oben stehen alle vier Programme, darunter hat jedes einen Abschnitt mit eigener Farbe. Der Abschnitt enthält eine kleine Version zum Benutzen.

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite |
| `maven-detective.html`, `mycel.html`, `daylane.html`, `slidehtml.html` | Eigene Seite je Projekt |
| `impressum.html`, `datenschutz.html` | Rechtliches |
| `style.css` | Gestaltung, hell und dunkel nach Systemeinstellung |
| `js/regeln.js`, `js/detective.js`, `js/log.js` | Maven Detective: Regelkatalog, Diagnose, Diagnose-Karte |
| `js/vault.js` | Mycel: Dateibaum, Notizen, Suche und Umfeld mit kleiner Karte |
| `js/tag.js` | Daylane: Zeitspur, „Angekommen“ und freie Lücken |
| `js/folien.js` | SlideHTML: Editor und Wiedergabe |
| `js/bilder.js` | Projektseiten: öffnet im dunklen Design das dunkle Bild |
| `js/myko.js` | Mycel-Seite: Myko wandert beim Scrollen mit und zieht einen Faden, `bilder/myko-laeuft.png` enthält seine Einzelbilder |
| `js/pom.js`, `js/dayli.js`, `js/flip.js` | Übrige Projektseiten: Pom schnüffelt und markiert Funde, Dayli fliegt und stellt Briefe zu, Flip rutscht zu den Überschriften und zeigt auf sie |
| `js/begleiter.js` | Projektseiten: findet die freien Stellen und meldet, bei welcher man gerade liest |
| `js/startseite.js` | Startseite: die vier Maskottchen auf den Karten und Probierfeldern |
| `js/figur.js`, `js/platz.js` | Bausteine dafür: eine Pixelfigur mit Posen und Gangarten, freie Stellen im Layout |
| `bilder/` | Logos der Programme, die Maskottchen (`…-laeuft.png`), Icons der Website und Vorschaubild für geteilte Links |
| `bilder/seiten/` | Screenshots aus den Programmen, `ganz-…` ist jeweils das ganze Fenster |
| `favicon.ico`, `site.webmanifest` | Icon für ältere Browser und für den Startbildschirm |
| `schriften/` | Schibsted Grotesk und JetBrains Mono (SIL Open Font License) |

Lokal ansehen (Module laden nicht über `file://`):

```bash
python3 -m http.server
```
