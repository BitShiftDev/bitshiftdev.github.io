# bitshiftdev.de

Quelltext meiner Website: HTML, CSS und ein paar JavaScript-Module. GitHub Pages setzt die Seiten beim Push mit Jekyll aus Vorlagen zusammen, im Browser läuft nur eigener Code.

Oben stehen alle vier Programme, darunter hat jedes einen Abschnitt mit eigener Farbe. Der Abschnitt enthält eine kleine Version zum Benutzen.

Die Website gibt es auf Deutsch und unter `/en/` auf Englisch. Der Link in der Kopfzeile wechselt die Sprache, automatisch weitergeleitet wird niemand. Impressum und Datenschutz gibt es nur auf Deutsch.

| Datei | Inhalt |
| --- | --- |
| `seiten/index.html`, `seiten/projekte/` | Adressen der Startseite und der Projektseiten, der Inhalt kommt aus `_includes/seiten/` |
| `seiten/en/` | Dasselbe für die englische Fassung |
| `seiten/rechtliches/` | Impressum und Datenschutz |
| `_notizen/de/`, `_notizen/en/` | Notizen, je Sprache eine Datei mit demselben Namen. Übersicht, RSS-Feed (`notizen.xml`) und die Listen auf Startseite und Projektseiten entstehen daraus. `farbe` nennt das Programm, zu dem eine Notiz gehört |
| `seiten/404.html` | Erscheint bei falschen Adressen |
| `_layouts/` | Vorlagen: `grundgeruest.html` ist der Rahmen jeder Seite, `projekt.html` und `text.html` bauen darauf auf |
| `_includes/seiten/` | Aufbau der Startseite und der Projektseiten, für beide Sprachen gemeinsam |
| `_includes/` | Bausteine: Karte und Überschrift eines Programms, Text mit Bild, Listen, Daten für Suchmaschinen |
| `_data/programme.yml` | Name, Satz, Version, Neuigkeiten, Links, Farben und Figur der vier Programme, steht nur hier, Texte auf Deutsch und Englisch nebeneinander |
| `_data/texte/de/`, `_data/texte/en/` | Alle übrigen Texte, je Sprache dieselben Dateien und Schlüssel, siehe unten |
| `.github/workflows/versionen.yml` | Vergleicht die Versionen täglich mit den Releases auf GitHub und öffnet bei einer neuen einen Pull Request, siehe unten |
| `_data/downloads.yml` | Zahl der Downloads je Programm, schreibt der Workflow „Downloads“, siehe unten |
| `seiten/downloads/` | Dieselben Zahlen als JSON für die Schilder in den READMEs der Programme, Vorlage ist `_layouts/schild.json` |
| `.github/workflows/downloads.yml` | Zählt die Downloads täglich neu, siehe unten |
| `_config.yml` | Einstellungen für Jekyll |
| `daylane-demo/` | Demo-Modus von Daylane, gebaut aus dem Release, nicht von Hand ändern |
| `werkzeuge/neue-version.rb` | Trägt ein neues Release in `_data/programme.yml` ein, siehe unten |
| `werkzeuge/downloads.rb` | Zählt die Downloads auf GitHub und im JetBrains Marketplace |
| `werkzeuge/daylane-demo.sh` | Baut `daylane-demo/` neu |
| `werkzeuge/maven-katalog.rb` | Schreibt `js/demos/maven-regeln.js` aus dem Fehlerkatalog von Maven Detective |
| `css/basis.css` | Gilt überall: Schriften, Farben (hell und dunkel nach Systemeinstellung), Kopf, Karten, Fuß |
| `css/demos.css`, `css/projektseiten.css`, `css/maskottchen.css` | Kleine Programme der Startseite, Projektseiten, Figuren |
| `js/demos/` | Die kleinen Programme der Startseite, siehe unten |
| `js/maskottchen/` | Die Figuren der Startseite und der Projektseiten, siehe unten |
| `js/texte.js` | Gibt den Skripten die Texte in der Sprache der Seite |
| `js/bilder.js` | Projektseiten: öffnet im dunklen Design das dunkle Bild |
| `bilder/` | Logos der Programme, die Maskottchen (`…-laeuft.png`), Icons der Website und Vorschaubilder für geteilte Links (`vorschau.png`, je Programm `vorschau-<datei>.png`, 1200 × 630, in `bilder/en/` auf Englisch) |
| `bilder/screenshots/<projekt>/` | Screenshots aus den Programmen: `<ansicht>[-ganz][-hell\|-dunkel].webp`, `-ganz` ist das ganze Fenster zum Ausschnitt, `mycel/en/` und `daylane/en/` zeigen die Programme auf Englisch. `einplanen-*.gif` nimmt `scripts/record-demo.mjs` aus dem Repository von Daylane auf (englisch mit `--en`, dunkel mit `colorScheme: "dark"`), `-still` ist das letzte Bild für alle, die weniger Bewegung eingestellt haben |
| `videos/` | Demo-Videos je Sprache, aufgenommen mit `tools/video/` aus dem Repository des Programms, bei Daylane mit `scripts/record-video.mjs`. Die Vorschaubilder liegen als `video.webp` bei den Screenshots |
| `favicon.ico`, `site.webmanifest` | Icon für ältere Browser und für den Startbildschirm |
| `sitemap.xml`, `robots.txt` | Für Suchmaschinen, die Sitemap entsteht aus `_data/programme.yml` und nennt beide Sprachen |
| `schriften/` | Schibsted Grotesk und JetBrains Mono (SIL Open Font License) |

`_data/texte/<sprache>/`:

| Datei | Inhalt |
| --- | --- |
| `allgemein.yml` | Kopf, Fuß, wiederkehrende Knöpfe, Datumsformat, Knopf für die Maskottchen |
| `start.yml` | Startseite |
| `maven.yml`, `mycel.yml`, `daylane.yml`, `slidehtml.yml` | Projektseiten |
| `demos.yml` | Was die kleinen Programme beim Benutzen sagen, auch ihre Notizen und Mails |

Wer einen Text ändert, ändert ihn in beiden Sprachen. Die Texte dürfen HTML enthalten. `<mark class="fund">` steht um die Stellen, die Pom auf seiner Seite findet.

`js/demos/`:

| Datei | Inhalt |
| --- | --- |
| `maven-detective.js` | Diagnose-Karte, dazu `maven-diagnose.js` (Diagnose) und `maven-regeln.js` (Regelkatalog mit Texten in beiden Sprachen, erzeugt, nicht von Hand ändern) |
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

Die Adresse einer Seite steht als `permalink` in ihrem Kopf, der Ordner spielt dafür keine Rolle. Deutsche Seiten liegen im Web auf der obersten Ebene, englische unter `/en/` mit demselben Dateinamen. `redirect_from` leitet die Adresse mit Schrägstrich am Ende auf die Seite um, sonst käme dort die 404-Seite. Pfade im HTML und in den Skripten beginnen mit `/`. Sprungmarken wie `#ueber-mich` heißen in beiden Sprachen gleich.

Ein neues Programm braucht einen Eintrag in `_data/programme.yml`, je Sprache eine Datei in `_data/texte/`, den Aufbau in `_includes/seiten/`, eine Seite in `seiten/projekte/` und in `seiten/en/projekte/`, eine JSON-Datei in `seiten/downloads/`, ein Logo in `bilder/`, ein Vorschaubild je Sprache, eine Figur in `js/maskottchen/` und Farben in `css/basis.css`.

Nach einem Release öffnet der Workflow „Versionen“ einen Pull Request, spätestens am nächsten Morgen. Unter „Actions“ lässt er sich auch sofort starten. Er übernimmt:

- Version und Datum aus dem Release
- die Neuigkeiten auf Deutsch und Englisch aus `.github/neues.yml` im Repository des Programms
- bei Maven Detective den Fehlerkatalog, bei Daylane die neu gebaute Demo

Die Texte der Projektseiten prüfst du selbst, der Pull Request erinnert daran. Er erscheint nur, wenn unter Settings → Actions → General „Allow GitHub Actions to create and approve pull requests“ eingeschaltet ist.

Von Hand geht es genauso, mit Ruby, der [GitHub CLI](https://cli.github.com/) und für die Demo Node.js:

```bash
ruby werkzeuge/neue-version.rb eintragen daylane
werkzeuge/daylane-demo.sh
```

Der Workflow „Downloads“ zählt jeden Morgen, wie oft die Programme heruntergeladen wurden. Haben sich die Zahlen geändert, committet er `_data/downloads.yml` direkt auf `main`, und GitHub Pages baut die Website neu. Prüfsummen, Stücklisten und Update-Dateien zählen nicht mit. Die Zahl steht auf der Startseite, auf den Projektseiten und in den READMEs, dort über [shields.io](https://shields.io/badges/endpoint-badge) mit `https://bitshiftdev.de/downloads/<datei>.json`. Von Hand:

```bash
ruby werkzeuge/downloads.rb
```

Lokal ansehen, mit Ruby:

```bash
gem install github-pages webrick
```

```bash
jekyll serve
```
