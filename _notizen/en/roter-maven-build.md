---
layout: notiz
lang: en
permalink: /en/notizen/roter-maven-build.html
datei: notizen/roter-maven-build
farbe: maven
datum: 2026-12-31
titel: "What Maven Detective reads from a failed build"
beschreibung: "How a long log turns into a cause, evidence and a fix."
---

`BUILD FAILURE` is often followed by hundreds of lines of log. Maven tells you which step failed. The reason often hides in one long line or is not in the log at all, for example when a JAR was only half downloaded.

## Read first, then check

Maven Detective searches the log for known patterns. The plugin then checks the suspicion against your files: local repository, `settings.xml`, JDK and POMs. It only says "certain" when the pattern is unambiguous or a check has confirmed the cause.

## An example

```
#5 JDK does not fit · certain
Cause: The project requires Java 17, but Maven runs with JDK 11.
```

## What it cannot do

Not every failure is in the catalog. If a diagnosis is wrong or missing, please report it as an [issue](https://github.com/BitShiftDev/maven-detective/issues/new?template=misdiagnosis.yml), with an anonymized log.

You can [try the diagnosis with your own log on the home page](/en/#maven). The log stays in your browser.
