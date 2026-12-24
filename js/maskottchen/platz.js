// Freie Stellen im Layout, auf denen ein Maskottchen stehen kann, ohne Text oder Links zu verdecken.
// Alle Koordinaten gelten für die ganze Seite, nicht für das Fenster.

export function kasten(element) {
  const r = element.getBoundingClientRect();
  return { l: r.left, r: r.right, o: r.top + scrollY, u: r.bottom + scrollY };
}

export function hindernisse() {
  const liste = [];
  const bereich = document.createRange();
  const texte = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texte.nextNode()) {
    if (!texte.currentNode.data.trim()) continue;
    bereich.selectNodeContents(texte.currentNode);
    for (const r of bereich.getClientRects()) {
      if (r.width) liste.push({ l: r.left, r: r.right, o: r.top + scrollY, u: r.bottom + scrollY });
    }
  }
  for (const e of document.querySelectorAll("main img, main video, main button, .weitere .karten a")) liste.push(kasten(e));
  return liste;
}

// Freies Stück auf der Linie y zwischen l und r, das an der gewünschten Seite beginnt.
export function freiesStueck(liste, y, l, r, seite, groesse) {
  for (const h of liste) {
    if (h.u <= y - groesse.h || h.o >= y - 1 || h.r <= l || h.l >= r) continue;
    if (seite === "L") r = Math.min(r, h.l - 8);
    else l = Math.max(l, h.r + 8);
  }
  return r - l >= groesse.b ? { l, r } : null;
}
