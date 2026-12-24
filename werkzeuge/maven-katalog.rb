# Schreibt js/demos/maven-regeln.js aus dem Fehlerkatalog von Maven Detective.
#
#   ruby werkzeuge/maven-katalog.rb build-doctor-v1.yaml
#
# Die Demo kann nur das Log lesen. Prüfungen an Dateien (`checks`), Parameter der Behebung und die
# Beschreibungen für Entwickler bleiben deshalb weg.
require "json"
require "yaml"

ZIEL = File.expand_path("../js/demos/maven-regeln.js", __dir__)
KOPF = <<~JS
  // Fehlerkatalog aus Maven Detective (build-doctor-v1.yaml, Apache-2.0), Texte auf Deutsch und mit `_en` auf
  // Englisch, wie im Original. https://github.com/BitShiftDev/maven-detective
JS
FELDER = %w[id number category category_en priority outsideTests confidence cause cause_en patterns extract unless fix fix_en].freeze
MUSTER = %w[regex cause cause_en confidence fix fix_en].freeze
OHNE = %w[checks description].freeze

# Macht aus `fix` mit Typ, Text und Parametern nur die beiden Texte, ohne Verweise auf Ansichten im Plugin.
def behebung(eintrag)
  fix = eintrag["fix"] or return eintrag
  texte = { "fix" => fix["label"], "fix_en" => fix["label_en"] }
  eintrag.merge(texte.transform_values { |text| text&.sub(/ \((?:Modul|module) A .*\)\z/, "") }).compact
end

def geordnet(eintrag, felder, wo)
  fremd = eintrag.keys - felder - OHNE
  abort "#{wo}: unbekannte Felder #{fremd.join(", ")}. Kennt die Demo sie, hier ergänzen." unless fremd.empty?
  felder.filter_map { |feld| [feld, eintrag[feld]] if eintrag.key?(feld) }.to_h
end

quelle = ARGV.fetch(0) { abort "Aufruf: ruby werkzeuge/maven-katalog.rb <build-doctor-v1.yaml>" }
katalog = YAML.safe_load(File.read(quelle, encoding: "UTF-8"))
abort "#{quelle}: Format-Version #{katalog["version"]} statt 1" unless katalog["version"] == 1

# Die Demo nimmt die erste passende Regel, das Original die mit der höchsten Priorität.
nach_prioritaet = katalog["rules"].each_with_index.sort_by { |regel, i| [-regel["priority"], i] }.map(&:first)
regeln = nach_prioritaet.map do |regel|
  muster = regel["patterns"].map do |eintrag|
    eintrag = { "regex" => eintrag } if eintrag.is_a?(String)
    geordnet(behebung(eintrag), MUSTER, regel["id"])
  end
  geordnet(behebung(regel).merge("patterns" => muster), FELDER, regel["id"])
end

File.write(ZIEL, "#{KOPF}export const REGELN = #{JSON.pretty_generate(regeln, indent: " ")};\n")
puts "#{regeln.size} Regeln in js/demos/maven-regeln.js"
