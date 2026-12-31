---
layout: notiz
lang: de
permalink: /notizen/eine-html-datei.html
datei: notizen/eine-html-datei
farbe: slidehtml
datum: 2026-12-31
titel: "Eine Präsentation, die nur eine HTML-Datei ist"
beschreibung: "Warum SlideHTML Folien, Bilder und Abspieler in eine einzige Datei packt, und was heute noch fehlt."
---

Wer eine Präsentation weitergibt, hofft, dass beim Empfänger das passende Programm samt Schriften installiert ist. Einen Browser hat jeder. Darum speichert SlideHTML eine Präsentation als eine einzige HTML-Datei.

## Was in der Datei steckt

Jede Folie ist ein Abschnitt in normalem HTML. Dazu kommen die Bilder und ein kleiner Abspieler von rund 20 KB. Ein Doppelklick öffnet die Datei als Vortrag, ohne Internet und ohne Konto. Der Editor liest dieselbe Datei wieder ein.

```html
<main class="deck">
  <section class="slide" data-layout="title">
    <h1>Willkommen bei SlideHTML</h1>
  </section>
</main>
```

## Was das bringt

- Zum Ansehen reicht ein aktueller Browser.
- Mit der Taste S zeigt die Datei die Referentenansicht mit deinen Notizen.
- Weil alles Text ist, zeigt Git, was sich zwischen zwei Fassungen geändert hat.

## Was noch fehlt

SlideHTML ist in Arbeit, es gibt noch keinen Download. Text schreibst und formatierst du direkt auf der Folie, aber Tabellen, Video und Ton oder der Import aus PowerPoint fehlen noch. Wer jetzt eine fertige App braucht, ist mit einem anderen Programm besser bedient.

Ein Stück davon kannst du schon [im Browser ausprobieren](/#slidehtml).
