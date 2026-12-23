# bitshiftdev.de

Quelltext meiner Website: HTML, CSS und ein paar JavaScript-Module, ohne Build und ohne Abhängigkeiten.

Oben stehen alle vier Programme, darunter hat jedes einen Abschnitt mit eigener Farbe. Der Abschnitt enthält eine kleine Version zum Benutzen.

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite |
| `impressum.html`, `datenschutz.html` | Rechtliches |
| `style.css` | Gestaltung, hell und dunkel nach Systemeinstellung |
| `js/regeln.js`, `js/detective.js`, `js/log.js` | Maven Detective: Regelkatalog, Diagnose, Diagnose-Karte |
| `js/vault.js` | Mycel: Dateibaum, Notizen, Suche und Umfeld mit kleiner Karte |
| `js/tag.js` | Daylane: Zeitspur, „Angekommen“ und freie Lücken |
| `js/folien.js` | SlideHTML: Editor und Wiedergabe |
| `bilder/` | Logos der Programme, Myko, Icons der Website und Vorschaubild für geteilte Links |
| `favicon.ico`, `site.webmanifest` | Icon für ältere Browser und für den Startbildschirm |
| `schriften/` | Schibsted Grotesk und JetBrains Mono (SIL Open Font License) |

Lokal ansehen (Module laden nicht über `file://`):

```bash
python3 -m http.server
```
