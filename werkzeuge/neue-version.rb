# Trägt neue Releases der Programme in _data/programme.yml ein. Läuft täglich in
# .github/workflows/versionen.yml, geht aber auch von Hand. Braucht die GitHub CLI (gh).
#
#   ruby werkzeuge/neue-version.rb pruefen          veraltete Programme als JSON
#   ruby werkzeuge/neue-version.rb eintragen mycel  Version und Neuigkeiten eintragen, gibt den Text
#                                                   für den Pull Request aus
#
# Die Neuigkeiten stehen im Repository des Programms in .github/neues.yml, gelesen wird der Stand des
# Release-Tags. Bei Maven Detective kommt der Fehlerkatalog für die kleine Version auf der Startseite dazu.
require "json"
require "open3"
require "tempfile"
require "time"
require "yaml"

ENV["TZ"] = "Europe/Berlin" # Datum eines Releases wie auf der Website
DATEI = File.expand_path("../_data/programme.yml", __dir__)
BEHALTEN = 3 # so viele Neuigkeiten zeigt eine Projektseite
VERSION = /\A\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?\z/
KATALOG = "core/src/main/resources/io/github/bitshiftdev/mavendetective/core/catalog/build-doctor-v1.yaml"

# Antwort von GitHub, nil bei 404
def github(pfad, *mehr)
  aus, fehler, status = Open3.capture3("gh", "api", pfad, *mehr)
  return aus.force_encoding("UTF-8") if status.success?
  return nil if fehler.include?("HTTP 404")

  abort "gh api #{pfad}: #{fehler}"
end

def datei_am_tag(repo, version, pfad)
  github("repos/#{repo}/contents/#{pfad}?ref=v#{version}", "-H", "Accept: application/vnd.github.raw+json")
end

def laden(text) = YAML.safe_load(text, permitted_classes: [Date])

def programme = laden(File.read(DATEI, encoding: "UTF-8")).select { |p| p["version"] && p["quelle"] }

def repo(programm) = programm["quelle"].delete_prefix("https://github.com/")

def neueste_version(programm)
  antwort = github("repos/#{repo(programm)}/releases/latest") or return nil
  version = JSON.parse(antwort)["tag_name"].delete_prefix("v")
  abort "Unerwartete Version: #{version}" unless version.match?(VERSION)
  version
end

def neuer?(version, als) = Gem::Version.new(version) > Gem::Version.new(als)

def branch(programm, version) = "neue-version/#{programm["datei"]}-#{version}"

# Ein geschlossener Pull Request kommt nicht wieder, ein offener bleibt, wie er ist.
def schon_gemeldet?(branch)
  hier = ENV.fetch("GITHUB_REPOSITORY", "BitShiftDev/bitshiftdev.github.io")
  antwort = github("repos/#{hier}/pulls?state=all&head=#{hier.split("/").first}:#{branch}")
  !JSON.parse(antwort || "[]").empty?
end

def pruefen
  veraltet = programme.filter_map do |p|
    version = neueste_version(p)
    next unless version && neuer?(version, p["version"])
    next if schon_gemeldet?(branch(p, version))

    { id: p["id"], name: p["name"], version: version, branch: branch(p, version) }
  end
  puts JSON.generate(veraltet)
end

# Text ohne Anführungszeichen, wo YAML das erlaubt, wie im Rest der Datei
def yaml_text(text)
  laden("x: #{text}") == { "x" => text } ? text : JSON.generate(text)
rescue Psych::Exception
  JSON.generate(text)
end

# Einträge aus neues.yml, die auf der Website fehlen, mit dem Datum ihres Releases
def neuigkeiten(programm, version)
  text = datei_am_tag(repo(programm), version, ".github/neues.yml") or return []
  releases = JSON.parse(github("repos/#{repo(programm)}/releases?per_page=100"))
  daten = releases.reject { |r| r["draft"] }.to_h { |r| [r["tag_name"].delete_prefix("v"), r["published_at"]] }
  laden(text).filter_map do |eintrag|
    nummer = eintrag["version"].to_s
    next unless neuer?(nummer, programm["version"]) && !neuer?(nummer, version) && daten[nummer]
    abort "neues.yml: #{nummer} braucht de und en" unless eintrag["de"] && eintrag["en"]

    { "version" => nummer, "datum" => Time.parse(daten[nummer]).localtime.to_date, "de" => eintrag["de"], "en" => eintrag["en"] }
  end
end

# Ändert nur die Zeilen des Programms, damit Kommentare und Reihenfolge bleiben.
def geaendert(text, programm, version, neue)
  bloecke = text.split(/^(?=- id: )/)
  block = bloecke.find { |b| b.start_with?("- id: #{programm["id"]}\n") }
  block.sub!(/^  version: .*$/, %(  version: "#{version}"))
  zeilen = neue.map do |e|
    %(    - version: "#{e["version"]}"\n      datum: #{e["datum"]}\n      de: #{yaml_text(e["de"])}\n      en: #{yaml_text(e["en"])}\n)
  end
  block.sub!(/^  neues:\n((?:    .*\n)*)/) do
    alte = Regexp.last_match(1).split(/^(?=    - )/)
    "  neues:\n#{(zeilen + alte).first(BEHALTEN).join}"
  end
  bloecke.join
end

def eintragen(id)
  programm = programme.find { |p| p["id"] == id } or abort "Unbekanntes Programm: #{id}"
  version = neueste_version(programm)
  abort "#{programm["name"]} #{programm["version"]} ist aktuell" unless version && neuer?(version, programm["version"])

  neue = neuigkeiten(programm, version)
  text = geaendert(File.read(DATEI, encoding: "UTF-8"), programm, version, neue)
  danach = laden(text).find { |p| p["id"] == id }
  soll = programm.merge("version" => version, "neues" => (neue + programm["neues"]).first(BEHALTEN))
  abort "programme.yml sähe danach falsch aus" unless danach == soll
  File.write(DATEI, text)
  katalog(programm, version) if id == "maven"
  puts beschreibung(programm, version, neue)
end

def katalog(programm, version)
  inhalt = datei_am_tag(repo(programm), version, KATALOG) or abort "Im Tag v#{version} fehlt der Fehlerkatalog"
  Tempfile.create("katalog") do |f|
    f.write(inhalt)
    f.flush
    system("ruby", File.join(__dir__, "maven-katalog.rb"), f.path, out: File::NULL, exception: true)
  end
end

def beschreibung(programm, version, neue)
  id = programm["id"]
  punkte = ["Stimmen die Texte der Projektseite in `_data/texte/de/#{id}.yml` und `_data/texte/en/#{id}.yml` noch?"]
  punkte.unshift("In `.github/neues.yml` fehlte ein Eintrag für #{version}: unter `neues` in `_data/programme.yml` ergänzen") unless neue.any? { |e| e["version"] == version }
  punkte << "Findet die kleine Version auf der Startseite die neuen Fehlerarten, und stimmt ihre Zahl auf der Projektseite?" if id == "maven"
  punkte << "Läuft die neu gebaute Demo unter `/daylane-demo/`?" if id == "daylane"
  <<~TEXT
    #{programm["name"]} #{version} ist erschienen: #{programm["quelle"]}/releases/tag/v#{version}

    Version, Datum und Neuigkeiten kommen aus dem Release. Der Merge geht direkt live.

    #{punkte.map { |p| "- [ ] #{p}" }.join("\n")}
  TEXT
end

case ARGV
in ["pruefen"] then pruefen
in ["eintragen", id] then eintragen(id)
else abort "Aufruf: ruby werkzeuge/neue-version.rb pruefen | eintragen <id>"
end
