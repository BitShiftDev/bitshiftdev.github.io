---
layout: notiz
lang: de
permalink: /notizen/blocked-mirror-for-repositories.html
datei: notizen/blocked-mirror-for-repositories
farbe: maven
datum: 2026-12-31
titel: "„Blocked mirror for repositories“: Warum Maven http-Repositories sperrt"
beschreibung: "Maven lädt seit Version 3.8.1 nichts mehr über http://. So findest du die Adresse und stellst sie auf https um."
---

Maven will etwas von einem Repository laden, dessen Adresse mit `http://` beginnt. Seit Version 3.8.1 ist das gesperrt. Meist genügt es, die Adresse auf `https://` umzustellen. Die Frage ist nur, wo sie steht.

## Was die Meldung sagt

```
Could not transfer artifact de.beispiel:fehlt:pom:2.0
from/to maven-default-http-blocker (http://0.0.0.0/):
Blocked mirror for repositories:
[firmen-repo (http://repo.beispiel.example/maven, default, releases+snapshots)]
```

Wichtig ist die letzte Zeile. `firmen-repo` ist die ID des Repositorys, dahinter steht die Adresse. `maven-default-http-blocker` ist kein Server, sondern ein Eintrag in der `conf/settings.xml` von Maven. Er fängt alle Adressen mit `http://` ab, außer localhost.

Der Grund: Wer sich in eine unverschlüsselte Verbindung einklinkt, kann dir unterwegs ein anderes JAR unterschieben. Maven nennt das in den [Versionshinweisen zu 3.8.1](https://maven.apache.org/docs/3.8.1/release-notes.html) als CVE-2021-26291.

## Wo die Adresse steht

**In deiner POM.** Such in der `pom.xml` und in den Parents nach der Adresse und ersetze `http://` durch `https://`. Prüf vorher im Browser, ob der Server https kann.

**In deiner settings.xml.** Dort kann sie in einem Profil stehen. Die Datei liegt unter `~/.m2/settings.xml`.

**In der POM einer Dependency.** Dann findest du in deinem Projekt nichts. Welche Dependency es ist, zeigt eine Suche im lokalen Repository, hier für Linux, macOS und Git Bash:

```
grep -rl --include='*.pom' 'http://repo.beispiel.example' ~/.m2/repository
```

Diese POM kannst du nicht ändern. Schau zuerst, ob eine neuere Version der Dependency die alte Adresse nicht mehr hat. Sonst hilft ein Mirror.

## Einen Mirror eintragen

In `~/.m2/settings.xml` leitest du genau dieses Repository um. In `mirrorOf` steht die ID aus der Meldung:

```xml
<settings>
  <mirrors>
    <mirror>
      <id>firmen-repo-https</id>
      <mirrorOf>firmen-repo</mirrorOf>
      <url>https://repo.beispiel.example/maven</url>
    </mirror>
  </mirrors>
</settings>
```

Ein Mirror mit genau passender ID [geht vor](https://maven.apache.org/guides/mini/guide-mirror-settings.html), deshalb greift die Sperre nicht mehr. Auf dem Build-Server brauchst du denselben Eintrag.

## Was du lassen solltest

Im Netz steht oft der Rat, `maven-default-http-blocker` zu löschen oder zu überschreiben. Dann lädt Maven wieder von jedem http-Repository, auch von denen, die in fremden POMs stehen. Kann ein Server wirklich kein https, gib nur diesen einen über seine ID frei, und nur in einem Netz, dem du vertraust.

## Wenn das Log länger ist

Füg es [auf der Startseite](/#maven) ein. Maven Detective nennt dir Repository und Adresse, und das Log bleibt in deinem Browser.
