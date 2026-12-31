---
layout: notiz
lang: en
permalink: /en/notizen/blocked-mirror-for-repositories.html
datei: notizen/blocked-mirror-for-repositories
farbe: maven
datum: 2026-12-31
titel: "“Blocked mirror for repositories”: why Maven blocks http repositories"
beschreibung: "Since version 3.8.1, Maven no longer downloads over http://. Here is how to find the address and switch it to https."
---

Maven wants to download something from a repository whose address starts with `http://`. That has been blocked since version 3.8.1. Usually it is enough to change the address to `https://`. The only question is where it is written.

## What the message says

```
Could not transfer artifact com.example:missing:pom:2.0
from/to maven-default-http-blocker (http://0.0.0.0/):
Blocked mirror for repositories:
[company-repo (http://repo.company.example/maven, default, releases+snapshots)]
```

The last line is the important one. `company-repo` is the ID of the repository, followed by its address. `maven-default-http-blocker` is not a server but an entry in Maven's own `conf/settings.xml`. It catches every address with `http://`, except localhost.

The reason: someone who gets into an unencrypted connection can swap the JAR for another one on its way to you. Maven lists this as CVE-2021-26291 in the [release notes for 3.8.1](https://maven.apache.org/docs/3.8.1/release-notes.html).

## Where the address is

**In your POM.** Search your `pom.xml` and its parents for the address and replace `http://` with `https://`. Check in your browser first whether the server supports https.

**In your settings.xml.** It can be part of a profile there. The file is at `~/.m2/settings.xml`.

**In the POM of a dependency.** In that case you will find nothing in your project. A search in the local repository shows which dependency it is, here for Linux, macOS and Git Bash:

```
grep -rl --include='*.pom' 'http://repo.company.example' ~/.m2/repository
```

You cannot change that POM. Check first whether a newer version of the dependency no longer has the old address. Otherwise, a mirror helps.

## Adding a mirror

In `~/.m2/settings.xml` you redirect exactly this repository. `mirrorOf` takes the ID from the message:

```xml
<settings>
  <mirrors>
    <mirror>
      <id>company-repo-https</id>
      <mirrorOf>company-repo</mirrorOf>
      <url>https://repo.company.example/maven</url>
    </mirror>
  </mirrors>
</settings>
```

A mirror that matches the ID exactly [comes first](https://maven.apache.org/guides/mini/guide-mirror-settings.html), so the block no longer applies. Your build server needs the same entry.

## What to avoid

A common tip online is to delete or override `maven-default-http-blocker`. Maven then downloads from every http repository again, including those written in other people's POMs. If a server really cannot do https, allow only that one through its ID, and only on a network you trust.

## If the log is longer

Paste it [on the home page](/en/#maven). Maven Detective tells you the repository and its address, and the log stays in your browser.
