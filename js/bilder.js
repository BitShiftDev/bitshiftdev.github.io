// Die Links an den Screenshots zeigen auf das helle Bild. Im dunklen Design öffnen sie das dunkle.
const dunkel = matchMedia("(prefers-color-scheme: dark)");

document.addEventListener("click", (ereignis) => {
  const link = ereignis.target.closest?.("figure a");
  if (!link) return;
  link.href = dunkel.matches
    ? link.href.replace("-hell.webp", "-dunkel.webp")
    : link.href.replace("-dunkel.webp", "-hell.webp");
}, true);
