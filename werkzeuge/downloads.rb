# Zählt die Downloads der Programme und schreibt sie nach _data/downloads.yml. Läuft täglich in
# .github/workflows/downloads.yml, geht aber auch von Hand. Braucht die GitHub CLI (gh).
#
#   ruby werkzeuge/downloads.rb
#
# Gezählt werden die Programmdateien aller Releases auf GitHub, dazu bei einem Programm mit
# `marketplace` in _data/programme.yml die Downloads aus dem JetBrains Marketplace.
require "date"
require "json"
require "net/http"
require "open3"
require "yaml"

DATEN = File.expand_path("../_data", __dir__)
# Prüfsummen, Stücklisten und Update-Dateien. Mycel lädt letztere bei der Suche nach Updates, ohne dass jemand
# das Programm herunterlädt.
BEIWERK = /\ASHA256SUMS|\.(?:json|sig)\z/

def aus_releases(repo)
  aus, fehler, status = Open3.capture3("gh", "api", "--paginate", "repos/#{repo}/releases?per_page=100")
  abort "Releases von #{repo}: #{fehler}" unless status.success?

  dateien = JSON.parse(aus).reject { |r| r["draft"] }.flat_map { |r| r["assets"] }
  dateien.reject { |d| d["name"].match?(BEIWERK) }.sum { |d| d["download_count"] }
end

def aus_marketplace(plugin)
  antwort = Net::HTTP.get_response(URI("https://plugins.jetbrains.com/api/plugins/#{plugin}"))
  abort "JetBrains Marketplace: HTTP #{antwort.code}" unless antwort.is_a?(Net::HTTPSuccess)

  Integer(JSON.parse(antwort.body)["downloads"])
end

programme = YAML.safe_load_file(File.join(DATEN, "programme.yml"), permitted_classes: [Date])
zahlen = programme.select { |p| p["laden"] }.to_h do |p|
  releases = aus_releases(p["quelle"].delete_prefix("https://github.com/"))
  [p["id"], releases + (p["marketplace"] ? aus_marketplace(p["marketplace"]) : 0)]
end

File.write(File.join(DATEN, "downloads.yml"), <<~YAML)
  # Geschrieben von werkzeuge/downloads.rb, nicht von Hand ändern
  #{zahlen.map { |id, zahl| "#{id}: #{zahl}" }.join("\n")}
YAML
