# bitshiftdev.de

Quelltext meiner Website: HTML, CSS und ein paar JavaScript-Module. GitHub Pages setzt die Seiten beim Push mit Jekyll aus Vorlagen zusammen, im Browser läuft nur eigener Code.

Oben stehen alle vier Programme, darunter hat jedes einen Abschnitt mit eigener Farbe. Der Abschnitt enthält eine kleine Version zum Benutzen.

| Datei | Inhalt |
| --- | --- |
| `seiten/index.html` | Startseite |
| `seiten/projekte/` | Eigene Seite je Projekt |
| `seiten/rechtliches/` | Impressum und Datenschutz |
| `seiten/404.html` | Erscheint bei falschen Adressen |
| `_layouts/` | Vorlagen: `grundgeruest.html` ist der Rahmen jeder Seite, `projekt.html` und `text.html` bauen darauf auf |
| `_includes/` | Bausteine: Karte und Überschrift eines Programms, strukturierte Daten für Suchmaschinen |
| `_data/programme.yml` | Name, Satz, Version, Neuigkeiten, Links, Farben und Figur der vier Programme, steht nur hier |
| `.github/workflows/versionen.yml` | Vergleicht die Versionen täglich mit den Releases auf GitHub und legt bei einer neuen ein Issue an |
| `_config.yml` | Einstellungen für Jekyll |
| `css/basis.css` | Gilt überall: Schriften, Farben (hell und dunkel nach Systemeinstellung), Kopf, Karten, Fuß |
| `css/demos.css`, `css/projektseiten.css`, `css/maskottchen.css` | Kleine Programme der Startseite, Projektseiten, Figuren |
| `js/demos/` | Die kleinen Programme der Startseite, siehe unten |
| `js/maskottchen/` | Die Figuren der Startseite und der Projektseiten, siehe unten |
| `js/bilder.js` | Projektseiten: öffnet im dunklen Design das dunkle Bild |
| `bilder/` | Logos der Programme, die Maskottchen (`…-laeuft.png`), Icons der Website und Vorschaubilder für geteilte Links (`vorschau.png`, je Programm `vorschau-<datei>.png`, 1200 × 630) |
| `bilder/screenshots/<projekt>/` | Screenshots aus den Programmen: `<ansicht>[-ganz][-hell\|-dunkel].webp`, `-ganz` ist das ganze Fenster zum Ausschnitt |
| `favicon.ico`, `site.webmanifest` | Icon für ältere Browser und für den Startbildschirm |
| `sitemap.xml`, `robots.txt` | Für Suchmaschinen, die Sitemap entsteht aus `_data/programme.yml` |
| `schriften/` | Schibsted Grotesk und JetBrains Mono (SIL Open Font License) |

`js/demos/`:

| Datei | Inhalt |
| --- | --- |
| `maven-detective.js` | Diagnose-Karte, dazu `maven-diagnose.js` (Diagnose) und `maven-regeln.js` (Regelkatalog) |
| `mycel.js` | Dateibaum, Notizen, Suche und Umfeld mit kleiner Karte |
| `daylane.js` | Zeitspur, „Angekommen“ und freie Lücken |
| `slidehtml.js` | Editor und Wiedergabe |

`js/maskottchen/`:

| Datei | Inhalt |
| --- | --- |
| `myko.js` | Mycel-Seite: Myko wandert beim Scrollen mit und zieht einen Faden |
| `pom.js`, `dayli.js`, `flip.js` | Übrige Projektseiten: Pom schnüffelt und markiert Funde, Dayli fliegt und stellt Briefe zu, Flip rutscht zu den Überschriften und zeigt auf sie |
| `begleiter.js` | Projektseiten: findet die freien Stellen und meldet, bei welcher man gerade liest |
| `startseite.js` | Startseite: die vier Maskottchen auf den Karten und Probierfeldern |
| `figur.js`, `platz.js` | Bausteine dafür: eine Pixelfigur mit Posen und Gangarten, freie Stellen im Layout |

Die Adresse einer Seite steht als `permalink` in ihrem Kopf, der Ordner spielt dafür keine Rolle. Alle Seiten liegen im Web auf der obersten Ebene, Pfade im HTML beginnen mit `/`.

Ein neues Programm braucht einen Eintrag in `_data/programme.yml`, eine Seite in `seiten/projekte/`, ein Logo und ein Vorschaubild in `bilder/`, eine Figur in `js/maskottchen/` und Farben in `css/basis.css`.

Lokal ansehen, mit Ruby:

```bash
gem install github-pages webrick
```

```bash
jekyll serve
```
