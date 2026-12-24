// Texte der Seite in ihrer Sprache. Sie stehen in _data/texte/, das Grundgerüst legt sie als JSON in den Kopf.
export const sprache = document.documentElement.lang;
export const { figur, demos } = JSON.parse(document.getElementById("texte").textContent);

/** Setzt in „{name} anhalten“ den Namen ein. */
export const fuelle = (vorlage, werte) => vorlage.replace(/\{(\w+)\}/g, (ganz, name) => werte[name] ?? ganz);
