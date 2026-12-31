---
layout: notiz
lang: de
permalink: /notizen/roter-maven-build.html
datei: notizen/roter-maven-build
farbe: maven
datum: 2026-12-31
titel: "Was Maven Detective aus einem roten Build liest"
beschreibung: "Wie aus einem langen Log eine Ursache, Belege und eine Behebung werden."
---

Nach `BUILD FAILURE` folgen oft Hunderte Zeilen Log. Maven meldet, welcher Schritt gescheitert ist. Der Grund steckt oft in einer langen Zeile oder gar nicht im Log, etwa wenn ein JAR nur halb heruntergeladen ist.

## Erst lesen, dann prüfen

Maven Detective sucht im Log nach bekannten Mustern. Den Verdacht prüft das Plugin dann an deinen Dateien: lokales Repository, `settings.xml`, JDK und POMs. „Sicher“ steht nur da, wenn das Muster eindeutig ist oder eine Prüfung die Ursache bestätigt hat.

## Ein Beispiel

```
#5 JDK passt nicht · sicher
Ursache: Das Projekt verlangt Java 17, Maven läuft aber mit JDK 11.
Behebung: Runner-JDK auf Java 17 umstellen
```

## Was es nicht kann

Nicht jeder Fehler steht im Katalog. Eine falsche oder fehlende Diagnose meldest du am besten als [Issue](https://github.com/BitShiftDev/maven-detective/issues/new?template=misdiagnosis.yml), mit anonymisiertem Log.

Die Diagnose kannst du [auf der Startseite mit deinem eigenen Log ausprobieren](/#maven). Das Log bleibt dabei in deinem Browser.
