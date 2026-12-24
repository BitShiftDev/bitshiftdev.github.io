#!/usr/bin/env bash
# Baut den Demo-Modus von Daylane und legt ihn unter daylane-demo/ ab.
#
#   werkzeuge/daylane-demo.sh           Version aus _data/programme.yml
#   werkzeuge/daylane-demo.sh 0.3.1     bestimmte Version
#
# Braucht git, Node.js und npm.
set -euo pipefail

wurzel=$(cd "$(dirname "$0")/.." && pwd)
ziel="$wurzel/daylane-demo"
version=${1:-$(awk '/^- id:/ { id = $3 } /^  version:/ && id == "daylane" { gsub(/"/, "", $2); print $2 }' "$wurzel/_data/programme.yml")}

arbeit=$(mktemp -d)
trap 'rm -rf "$arbeit"' EXIT
git -c advice.detachedHead=false clone --quiet --depth 1 --branch "v$version" https://github.com/BitShiftDev/daylane "$arbeit/daylane"
cd "$arbeit/daylane"
npm ci --no-audit --no-fund
npx ng build --configuration production,demo --base-href /daylane-demo/

bau=dist/daylane/browser
# Die Schriften stehen im Programm unter „/assets“, hier liegen sie einen Ordner tiefer.
sed -i 's#url(/assets/#url(assets/#g' "$bau"/index.html "$bau"/styles-*.css
# Eigener Titel, Symbol und kein Eintrag in Suchmaschinen. Daylane braucht 900 Pixel Breite, schmale
# Bildschirme zeigen die Demo deshalb verkleinert.
sed -i \
  -e 's#<title>Daylane</title>#<title>Daylane-Demo – BitShiftDev</title><meta name="robots" content="noindex"><link rel="icon" href="/bilder/daylane.svg" type="image/svg+xml">#' \
  -e 's#<meta name="viewport"[^>]*>#&<script>if (screen.width < 900) document.querySelector("meta[name=viewport]").content = "width=900"</script>#' \
  "$bau/index.html"

for spur in 'Daylane-Demo' 'content = "width=900"' 'url(assets/fonts/'; do
  grep -qF "$spur" "$bau/index.html" || { echo "In index.html fehlt: $spur" >&2; exit 1; }
done
if grep -rqF 'url(/assets/' "$bau"; then
  echo "Es gibt noch Pfade auf /assets/" >&2
  exit 1
fi

rm -rf "$ziel"
cp -r "$bau" "$ziel"
cp LICENSE "$ziel/LICENSE.txt"
cp dist/daylane/3rdpartylicenses.txt "$ziel/lizenzen.txt"
echo "Daylane $version liegt in daylane-demo/"
