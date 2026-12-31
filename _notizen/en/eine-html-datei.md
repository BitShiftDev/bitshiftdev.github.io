---
layout: notiz
lang: en
permalink: /en/notizen/eine-html-datei.html
datei: notizen/eine-html-datei
farbe: slidehtml
datum: 2026-12-31
titel: "A presentation that is just one HTML file"
beschreibung: "Why SlideHTML puts slides, images and player into a single file, and what is still missing today."
---

Whoever passes on a presentation hopes that the recipient has the right program and fonts installed. Everybody has a browser. That is why SlideHTML saves a presentation as a single HTML file.

## What is inside the file

Every slide is a section in plain HTML. The images are in there too, and a small player of about 20 KB. A double-click opens the file as a talk, without internet and without an account. The editor reads the same file back in.

```html
<main class="deck">
  <section class="slide" data-layout="title">
    <h1>Welcome to SlideHTML</h1>
  </section>
</main>
```

## What you get from it

- A current browser is enough to view it.
- The S key shows the presenter view with your notes, right in the file.
- Because everything is text, Git shows what changed between two versions.

## What is still missing

SlideHTML is in progress, and there is no download yet. You type and format text right on the slide, but tables, video and sound, or import from PowerPoint are still missing. If you need a finished app now, another program will serve you better.

You can already [try a small part of it in your browser](/en/#slidehtml).
