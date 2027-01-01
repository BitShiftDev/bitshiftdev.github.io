// Fehlerkatalog aus Maven Detective (build-doctor-v1.yaml, Apache-2.0), Texte auf Deutsch und mit `_en` auf
// Englisch, wie im Original. https://github.com/BitShiftDev/maven-detective
export const REGELN = [
 {
  "id": "http-repository-blocked",
  "number": 3,
  "category": "HTTP-Repository blockiert",
  "category_en": "HTTP repository blocked",
  "priority": 95,
  "confidence": "certain",
  "cause": "Das Repository '{repoId|?}' ({repoUrl|http://…}) nutzt http://; Maven blockiert unverschlüsselte Repositories seit 3.8.1.",
  "cause_en": "The repository '{repoId|?}' ({repoUrl|http://…}) uses http://; Maven blocks unencrypted repositories since 3.8.1.",
  "patterns": [
   {
    "regex": "maven-default-http-blocker"
   },
   {
    "regex": "Blocked mirror for repositories: \\[(?<repoId>[\\w.\\-]+) \\((?<repoUrl>http://[^,\\s)]+)"
   }
  ],
  "extract": [
   "Blocked mirror for repositories: \\[(?<repoId>[\\w.\\-]+) \\((?<repoUrl>http://[^,\\s)]+)",
   "resolved: (?<artifact>[^\\s:,]+:[^\\s:,]+:[^\\s:,]+(?::[^\\s:,]+)?:[^\\s:,()]+)"
  ],
  "fix": "Alternativ: in settings.xml einen https-Mirror für das Repository eintragen",
  "fix_en": "Alternatively: add an https mirror for the repository to settings.xml"
 },
 {
  "id": "disk-full",
  "number": 22,
  "category": "Kein Speicherplatz",
  "category_en": "No disk space",
  "priority": 94,
  "outsideTests": true,
  "confidence": "certain",
  "cause": "Der Datenträger ist voll; Maven konnte {file|eine Datei} nicht schreiben. Dabei entstandene Dateien sind oft unvollständig.",
  "cause_en": "The disk is full; Maven could not write {file|a file}. Files created meanwhile are often incomplete.",
  "patterns": [
   {
    "regex": "[Nn]o space left on device"
   },
   {
    "regex": "There is not enough space on the disk"
   },
   {
    "regex": "Es steht nicht genug Speicherplatz auf dem Datenträger zur Verfügung"
   },
   {
    "regex": "Auf dem Gerät ist kein Speicherplatz mehr verfügbar"
   },
   {
    "regex": "Disk quota exceeded"
   }
  ],
  "extract": [
   " -> (?<file>\\S[^()\\r\\n]{0,400}?): (?:No space|There is not|Es steht|Auf dem Gerät|Disk quota)",
   "(?<!\\S)(?<file>(?:[A-Za-z]:)?[\\\\/][^()\\r\\n]+?) \\((?:No space left|There is not enough space|Es steht nicht genug|Auf dem Gerät|Disk quota)"
  ],
  "fix": "Platz schaffen (alte target-Ordner, ~/.m2/repository, docker system df), dann mit clean neu bauen",
  "fix_en": "Free some space (old target folders, ~/.m2/repository, docker system df), then rebuild with clean"
 },
 {
  "id": "repository-access-denied",
  "number": 2,
  "category": "Zugriff verweigert",
  "category_en": "Access denied",
  "priority": 92,
  "outsideTests": true,
  "cause": "Das Repository {repoId|} antwortet mit {status|401/403}: Zugangsdaten fehlen, sind falsch oder das Konto hat keine Rechte.",
  "cause_en": "The repository {repoId|} answers with {status|401/403}: credentials are missing, wrong, or the account lacks permissions.",
  "patterns": [
   {
    "regex": "Server credentials with ID \"(?<serverId>[^\"]+)\" not found",
    "cause": "Das Plugin zum Veröffentlichen sucht Zugangsdaten mit der ID '{serverId}', in der settings.xml dieses Laufs gibt es aber keinen <server> mit dieser ID.",
    "cause_en": "The publishing plugin looks for credentials with the ID '{serverId}', but the settings.xml of this run has no <server> with that ID.",
    "confidence": "certain",
    "fix": "<server> mit der ID '{serverId}' in settings.xml eintragen; in CI prüfen, ob der Schritt die settings.xml mit genau dieser ID anlegt",
    "fix_en": "Add a <server> with the ID '{serverId}' to settings.xml; in CI check that the step creates settings.xml with exactly this ID"
   },
   {
    "regex": "Nexus connection problem to URL \\[(?<repoUrl>[^\\]\\s]+) ?\\]: \"(?<credential>username|password)\" is blank",
    "cause": "Die Zugangsdaten für {repoUrl} sind leer ({credential}): In settings.xml steht meist ein Platzhalter wie ${env.…}, dessen Umgebungsvariable in diesem Lauf nicht gesetzt ist.",
    "cause_en": "The credentials for {repoUrl} are empty ({credential}): settings.xml usually holds a placeholder such as ${env.…} whose environment variable is not set in this run.",
    "confidence": "certain",
    "fix": "Umgebungsvariablen für Benutzer und Passwort an den Maven-Schritt übergeben; GitHub gibt Secrets nicht an Läufe aus Forks weiter",
    "fix_en": "Pass the environment variables for user and password to the Maven step; GitHub does not hand secrets to runs from forks"
   },
   {
    "regex": "Nexus connection problem to URL \\[(?<repoUrl>[^\\]\\s]+) ?\\]: (?<status>40[13]) - "
   },
   {
    "regex": "Invalid request\\. Status: (?<status>40[13]) Response body"
   },
   {
    "regex": "status code: (?<status>40[13])"
   },
   {
    "regex": "reason phrase: (?:Unauthorized|Forbidden) \\((?<status>40[13])\\)"
   },
   {
    "regex": "Authentication failed for (?<repoUrl>\\S+?),? status: (?<status>40[13])"
   },
   {
    "regex": "Not authorized(?! to\\b)"
   },
   {
    "regex": "Return code is: (?<status>40[13])"
   },
   {
    "regex": "\\b(?<status>40[13]) (?:Unauthorized|Forbidden)\\b"
   },
   {
    "regex": "Failed to transfer file https?://\\S+ with status code (?<status>40[13])\\b"
   },
   {
    "regex": "Access denied to https?://\\S+ Error code (?<status>40[13])\\b"
   },
   {
    "regex": "Could not transfer (?:artifact|metadata) .*: (?<forbidden>Access denied) to:? https?://",
    "cause": "Das Repository {repoId|} verweigert den Zugriff (403): Das Konto hat keine Rechte, oder ein Proxy davor blockiert die Anfrage.",
    "cause_en": "The repository {repoId|} denies access (403): the account lacks permissions, or a proxy in front of it blocks the request."
   }
  ],
  "extract": [
   "from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "(?:artifact|Could not transfer artifact) (?<artifact>[^\\s:,]+:[^\\s:,]+:[^\\s:,]+(?::[^\\s:,]+)?:[^\\s:,()]+)"
  ],
  "fix": "Zugangsdaten in settings.xml prüfen",
  "fix_en": "Check the credentials in settings.xml"
 },
 {
  "id": "repository-unavailable",
  "number": 16,
  "category": "Repository überlastet oder gestört",
  "category_en": "Repository overloaded or down",
  "priority": 91,
  "outsideTests": true,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "failed to transfer from (?<repoUrl>\\S+) during a previous attempt.*[Ss]tatus(?: code)?: (?<status>429|50[0-4])",
    "cause": "Das Repository {repoId|} hat bei einem früheren Lauf mit {status} geantwortet, und Maven hat diesen Fehler im lokalen Repository gespeichert; es fragt deshalb nicht erneut nach.",
    "cause_en": "The repository {repoId|} answered with {status} in an earlier run, and Maven cached that failure in the local repository; it does not ask again.",
    "fix": "Wenn das Repository wieder antwortet: einmal mit -U neu bauen",
    "fix_en": "Once the repository answers again: rebuild once with -U"
   },
   {
    "regex": "(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )(?<status>429)\\b",
    "cause": "Das Repository {repoId|} lehnt weitere Anfragen vorübergehend ab (429 Too Many Requests): Von dieser IP-Adresse kamen zu viele Downloads, in CI oft über gemeinsam genutzte Runner.",
    "cause_en": "The repository {repoId|} temporarily rejects further requests (429 Too Many Requests): too many downloads came from this IP address, in CI often because runners are shared.",
    "fix": "Warten statt sofort neu bauen; in CI ~/.m2/repository cachen oder über einen eigenen Repository-Manager (Mirror) laden",
    "fix_en": "Wait instead of rebuilding right away; in CI cache ~/.m2/repository or download through your own repository manager (mirror)"
   },
   {
    "regex": "(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )(?<status>50[0-4])\\b",
    "cause": "Das Repository {repoId|} ist gestört oder wird gewartet: Der Server antwortet mit {status}. Am Projekt liegt es nicht.",
    "cause_en": "The repository {repoId|} is down or under maintenance: the server answers with {status}. The project is not the cause.",
    "fix": "Status des Repositorys prüfen und später neu bauen; bis dahin hilft ein Mirror oder ein Build mit -o, wenn alles schon lokal liegt",
    "fix_en": "Check the status of the repository and rebuild later; until then a mirror helps, or a build with -o if everything is already local"
   }
  ],
  "extract": [
   "from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "(?:artifact|Could not transfer artifact) (?<artifact>[^\\s:,]+:[^\\s:,]+:[^\\s:,]+(?::[^\\s:,]+)?:[^\\s:,()]+)"
  ]
 },
 {
  "id": "corrupt-jar",
  "number": 4,
  "category": "Kaputtes JAR im lokalen Repo",
  "category_en": "Corrupt JAR in the local repo",
  "priority": 90,
  "outsideTests": true,
  "cause": "Ein JAR im lokalen Repository ist beschädigt ({file|Datei unbekannt}) – meist ein abgebrochener Download.",
  "cause_en": "A JAR in the local repository is corrupt ({file|file unknown}) – usually an aborted download.",
  "patterns": [
   {
    "regex": "zip END header not found"
   },
   {
    "regex": "invalid LOC header"
   },
   {
    "regex": "invalid CEN header"
   },
   {
    "regex": "error in opening zip file"
   },
   {
    "regex": "zip file is empty"
   },
   {
    "regex": "error reading (?<file>[^;\\r\\n]{1,500}?\\.jar)"
   },
   {
    "regex": "ZipException"
   },
   {
    "regex": "Checksum validation failed"
   },
   {
    "regex": "Non-(?:parseable|readable) POM (?<file>\\S.{0,500}?\\.pom): (?<detail>.+?)(?: \\(position: |\\s+@|$)",
    "cause": "Die heruntergeladene Datei {file} ist keine POM: {detail}. Meist hat statt des Repositorys ein Proxy oder Server mit einer Webseite geantwortet (Anmeldung, Fehlermeldung, zu viele Anfragen), und Maven hat sie gespeichert.",
    "cause_en": "The downloaded file {file} is not a POM: {detail}. Usually a proxy or server answered with a web page instead of the repository (login, error message, too many requests), and Maven stored it.",
    "confidence": "likely",
    "fix": "Die Datei öffnen: Sie zeigt, wer geantwortet hat. Dann ihren Ordner löschen, Proxy oder Mirror korrigieren und neu bauen",
    "fix_en": "Open the file: it shows who answered. Then delete its folder, correct the proxy or mirror and rebuild"
   }
  ],
  "extract": [
   "(?<![^\\s;:'\"=(\\[,])(?<file>(?:[A-Za-z]:)?[\\\\/](?:(?:[^\\s:;'\"\\[]|[ \\t](?![\\\\/]|[A-Za-z]:)){0,400}?[\\\\/])?[^\\s\\\\/:;'\"\\[]+\\.jar)",
   "(?:artifact|for) (?<artifact>[^\\s:,]+:[^\\s:,]+:jar(?::[^\\s:,]+)?:[^\\s:,()]+)",
   "descriptor for (?<artifact>[^\\s:,]+:[^\\s:,]+:[^\\s:,()]+)[:\\s]"
  ],
  "fix": "Betroffene Datei im lokalen Repository löschen und neu bauen",
  "fix_en": "Delete the affected file in the local repository and rebuild"
 },
 {
  "id": "deploy-rejected",
  "number": 17,
  "category": "Deploy abgelehnt",
  "category_en": "Deploy rejected",
  "priority": 89,
  "outsideTests": true,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "repository element was not specified in the POM inside distributionManagement",
    "cause": "Das Projekt sagt nicht, wohin es veröffentlicht wird: In der POM fehlt <distributionManagement>.",
    "cause_en": "The project does not say where to publish: <distributionManagement> is missing from the POM.",
    "fix": "<distributionManagement> in die (Parent-)POM eintragen oder -DaltDeploymentRepository=id::url übergeben; wer nur lokal installieren will, ruft mvn install auf",
    "fix_en": "Add <distributionManagement> to the (parent) POM or pass -DaltDeploymentRepository=id::url; to install locally only, call mvn install"
   },
   {
    "regex": "version policy: (?<policy>\\w+) does not allow (?:version|metadata)|cannot upload \\w+ content to (?<target>\\w+) repositories",
    "cause": "Das Repository {repoId|} nimmt nur {policy,target}-Versionen an, {artifact|das Artifact} passt nicht dazu: Snapshots und Releases brauchen getrennte Repositories.",
    "cause_en": "The repository {repoId|} only accepts {policy,target} versions, {artifact|the artifact} does not match: snapshots and releases need separate repositories.",
    "fix": "In <distributionManagement> <repository> für Releases und <snapshotRepository> für Snapshots getrennt eintragen",
    "fix_en": "Set <repository> for releases and <snapshotRepository> for snapshots separately in <distributionManagement>"
   },
   {
    "regex": "Failed to (?:deploy (?:artifacts|metadata)|retrieve remote metadata).*(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )(?:409\\b|400\\b.*does not allow updating)",
    "cause": "{artifact|Diese Version} liegt schon im Repository {repoId|}, und es erlaubt kein Überschreiben veröffentlichter Versionen.",
    "cause_en": "{artifact|This version} already exists in the repository {repoId|}, which does not allow overwriting released versions.",
    "fix": "Version erhöhen (mvn versions:set -DnewVersion=…) und neu veröffentlichen",
    "fix_en": "Raise the version (mvn versions:set -DnewVersion=…) and publish again"
   },
   {
    "regex": "Failed to (?:deploy|retrieve remote) metadata.*(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )400\\b",
    "cause": "Das Repository {repoId|} lehnt schon maven-metadata.xml ab (400): Meist geht ein Snapshot an ein Release-Repository, oder die Adresse stimmt nicht.",
    "cause_en": "The repository {repoId|} already rejects maven-metadata.xml (400): usually a snapshot goes to a release repository, or the address is wrong.",
    "confidence": "likely",
    "fix": "Die Adressen unter <distributionManagement> prüfen: <snapshotRepository> muss auf ein Snapshot-Repository zeigen",
    "fix_en": "Check the addresses in <distributionManagement>: <snapshotRepository> must point to a snapshot repository"
   },
   {
    "regex": "Failed to deploy artifacts.*(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )400\\b",
    "cause": "Das Repository {repoId|} lehnt {artifact|das Artifact} ab (400): Meist gibt es diese Release-Version dort schon, oder ein Snapshot geht an ein Release-Repository.",
    "cause_en": "The repository {repoId|} rejects {artifact|the artifact} (400): usually this release version already exists there, or a snapshot goes to a release repository.",
    "confidence": "likely",
    "fix": "Version erhöhen (mvn versions:set -DnewVersion=…); bei einem Snapshot <snapshotRepository> prüfen",
    "fix_en": "Raise the version (mvn versions:set -DnewVersion=…); for a snapshot check <snapshotRepository>"
   },
   {
    "regex": "Failed to (?:deploy (?:artifacts|metadata)|retrieve remote metadata).*(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )(?:404|405)\\b|Failed to deploy artifacts: Could not find artifact",
    "cause": "Unter {repoUrl|der Adresse aus <distributionManagement>} kann man nichts veröffentlichen: Die Adresse ist falsch, oder sie gehört zu einem Gruppen- oder Proxy-Repository.",
    "cause_en": "Nothing can be published to {repoUrl|the address in <distributionManagement>}: the address is wrong, or it belongs to a group or proxy repository.",
    "fix": "In <distributionManagement> die Adresse eines hosted Repositorys eintragen, nicht die der Gruppe (z. B. maven-public)",
    "fix_en": "Use the address of a hosted repository in <distributionManagement>, not the one of the group (e.g. maven-public)"
   },
   {
    "regex": "Failed to deploy artifacts.*(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )413\\b",
    "cause": "{artifact|Das Artifact} ist größer, als {repoId|das Repository} oder ein Proxy davor erlaubt (413).",
    "cause_en": "{artifact|The artifact} is larger than {repoId|the repository} or a proxy in front of it allows (413).",
    "fix": "Größenlimit am Repository oder Proxy anheben (z. B. client_max_body_size in nginx) oder das Artifact verkleinern",
    "fix_en": "Raise the size limit of the repository or proxy (e.g. client_max_body_size in nginx) or shrink the artifact"
   },
   {
    "regex": "Failed to (?:deploy (?:artifacts|metadata)|retrieve remote metadata).*: (?<detail>(?:Connect(?:ion)? (?:refused|reset|timed out|to \\S+ timed out)|(?:Operation|connect|Read) timed out|No route to host|Network is unreachable|Name or service not known|Temporary failure in name resolution|nodename nor servname provided|No such host is known|Unknown host |PKIX path building failed|Remote host terminated the handshake).*)$",
    "cause": "Maven konnte beim Hochladen keine Verbindung zu {repoUrl|dem Repository} aufbauen: {detail}",
    "cause_en": "Maven could not connect to {repoUrl|the repository} while uploading: {detail}",
    "fix": "Adresse unter <distributionManagement> prüfen und ob der Server aus dieser Umgebung erreichbar ist (VPN, Proxy, Firewall, Zertifikat)",
    "fix_en": "Check the address in <distributionManagement> and whether the server is reachable from this environment (VPN, proxy, firewall, certificate)"
   },
   {
    "regex": "Repository ='[^']*' does not allow updating artifact='(?<path>[^']+)'",
    "cause": "{path} liegt schon im Release-Repository, und es erlaubt kein Überschreiben veröffentlichter Versionen.",
    "cause_en": "{path} already exists in the release repository, which does not allow overwriting released versions.",
    "fix": "Version erhöhen (mvn versions:set -DnewVersion=…) und neu veröffentlichen",
    "fix_en": "Raise the version (mvn versions:set -DnewVersion=…) and publish again"
   },
   {
    "regex": "Staging rules failure|Rule failure while trying to close staging repository",
    "cause": "Der Nexus-Server hat die hochgeladenen Dateien geprüft und das Staging-Repository nicht geschlossen: {stagingRule|die verletzten Regeln stehen weiter oben im Log.}",
    "cause_en": "The Nexus server checked the uploaded files and did not close the staging repository: {stagingRule|the violated rules are further up in the log.}",
    "fix": "Die gemeldeten Punkte beheben; Maven Central verlangt Signaturen, Quellen, Javadoc und vollständige Angaben in der POM",
    "fix_en": "Fix the reported points; Maven Central requires signatures, sources, Javadoc and complete POM data"
   },
   {
    "regex": "central-publishing-maven-plugin.*Deployment .*failed while publishing",
    "cause": "Maven Central hat das Deployment abgelehnt. Die Gründe stehen weiter oben im Log; oft gibt es die Version dort schon.",
    "cause_en": "Maven Central rejected the deployment. The reasons are further up in the log; often the version already exists there.",
    "confidence": "likely",
    "fix": "Die Gründe weiter oben im Log oder unter central.sonatype.com/publishing lesen; gibt es die Version schon, eine höhere veröffentlichen",
    "fix_en": "Read the reasons further up in the log or at central.sonatype.com/publishing; if the version already exists, publish a higher one"
   }
  ],
  "extract": [
   "Could not transfer artifact (?<artifact>[^\\s:,]+:[^\\s:,]+:[^\\s:,]+(?::[^\\s:,]+)?:[^\\s:,()]+) from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "Could not transfer metadata \\S+ from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "Failed to deploy artifacts: Could not find artifact (?<artifact>\\S+) in (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "^\\* (?<stagingRule>[A-Z][\\w ]+: .+)$"
  ]
 },
 {
  "id": "reactor-problem",
  "number": 8,
  "category": "Reactor-Problem",
  "category_en": "Reactor problem",
  "priority": 88,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "Child module (?<module>.+) of (?<file>.+?\\.xml) does not exist",
    "cause": "In {file} ist ein Modul eingetragen, dessen Verzeichnis fehlt: {moduleName,module}.",
    "cause_en": "{file} lists a module whose directory is missing: {moduleName,module}."
   },
   {
    "regex": "Child subproject (?<module>.+?) of (?<dir>.+?) does not exist",
    "cause": "In {file,dir} ist ein Subprojekt eingetragen, dessen Verzeichnis fehlt: {moduleName,module}.",
    "cause_en": "{file,dir} lists a subproject whose directory is missing: {moduleName,module}."
   },
   {
    "regex": "contain a cyclic reference: .*cycle in the graph (?<cycle>.+?)(?: @|$)",
    "cause": "Die Module hängen im Kreis voneinander ab: {cycle}.",
    "cause_en": "The modules depend on each other in a cycle: {cycle}.",
    "fix": "Gemeinsamen Code in ein eigenes Modul auslagern, damit der Kreis aufbricht",
    "fix_en": "Move the shared code into a module of its own to break the cycle"
   },
   {
    "regex": "Could not find the selected project in the reactor: (?<selector>\\S+)",
    "cause": "Das mit -pl gewählte Projekt {selector} gibt es im Reactor nicht.",
    "cause_en": "The project {selector} selected with -pl does not exist in the reactor.",
    "fix": "-pl mit Pfad (z. B. -pl services/api) oder :artifactId aufrufen",
    "fix_en": "Call -pl with a path (e.g. -pl services/api) or :artifactId"
   },
   {
    "regex": "Project '(?<project>[^']+)' is duplicated in the reactor",
    "cause": "Zwei Module haben dieselben Koordinaten {project}.",
    "cause_en": "Two modules have the same coordinates {project}."
   },
   {
    "regex": "Duplicate project ID"
   },
   {
    "regex": "Artifact (?:'(?<project>[^':]+:[^':]+)[^']*' )?has not been packaged yet",
    "cause": "Das maven-dependency-plugin soll {project|ein Modul desselben Builds} kopieren, das noch nicht gepackt ist: Bis zur Phase compile oder test gibt es nur target/classes, aber kein JAR.",
    "cause_en": "The maven-dependency-plugin is to copy {project|a module of the same build}, which is not packaged yet: up to the compile or test phase there is only target/classes, but no JAR.",
    "fix": "Mindestens mvn package aufrufen, oder das Goal des maven-dependency-plugin an die Phase package oder später binden",
    "fix_en": "Call at least mvn package, or bind the goal of the maven-dependency-plugin to the package phase or later"
   }
  ]
 },
 {
  "id": "no-pom",
  "number": 27,
  "category": "Keine POM gefunden",
  "category_en": "No POM found",
  "priority": 86,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "requires a project to execute but there is no POM in this directory \\((?<dir>.+?)\\)\\.",
    "cause": "In {dir} liegt keine pom.xml: Maven wurde im falschen Verzeichnis gestartet.",
    "cause_en": "There is no pom.xml in {dir}: Maven was started in the wrong directory."
   },
   {
    "regex": "POM file (?<file>.+?) specified with the -f/--file command[ -]line argument does not exist",
    "cause": "Die mit -f angegebene POM {file} gibt es nicht.",
    "cause_en": "The POM {file} given with -f does not exist."
   }
  ],
  "fix": "Ins Projektverzeichnis wechseln oder die POM mit -f <pfad>/pom.xml angeben; in CI working-directory und Checkout prüfen",
  "fix_en": "Change to the project directory or give the POM with -f <path>/pom.xml; in CI check working-directory and checkout"
 },
 {
  "id": "invalid-pom",
  "number": 7,
  "category": "Ungültige POM",
  "category_en": "Invalid POM",
  "priority": 85,
  "patterns": [
   {
    "regex": "Non-resolvable parent POM for (?<project>[^\\s:]+:[^\\s:]+:[^\\s:]+): The following artifacts could not be resolved: (?<artifact>[^\\s,:]+:[^\\s,:]+:[^\\s,:]+(?::[^\\s,:]+)?:[^\\s,:()]+)",
    "cause": "Die Parent-POM {artifact} ist weder über relativePath ({relativePath|../pom.xml}) noch im lokalen Repository zu finden, und kein Repository liefert sie.",
    "cause_en": "The parent POM {artifact} can be found neither via relativePath ({relativePath|../pom.xml}) nor in the local repository, and no repository provides it."
   },
   {
    "regex": "Non-resolvable parent POM",
    "cause": "Die Parent-POM ist weder über relativePath noch im Repository zu finden.",
    "cause_en": "The parent POM can be found neither via relativePath nor in the repository."
   },
   {
    "regex": "Malformed POM (?<file>.+?\\.xml): (?:Unable to read model: )?(?<detail>.+?)\\.?(?:\\s+@|$)",
    "cause": "Die POM ist kein gültiges Maven-XML: {detail}.",
    "cause_en": "The POM is not valid Maven XML: {detail}.",
    "confidence": "certain"
   },
   {
    "regex": "Non-parseable POM (?<file>.+?\\.xml): (?:Unable to read model: )?(?<detail>.+?)\\.?(?:\\s+@|$)",
    "cause": "Die POM ist kein wohlgeformtes XML: {detail}.",
    "cause_en": "The POM is not well-formed XML: {detail}.",
    "confidence": "certain"
   },
   {
    "regex": "'(?<field>(?!build\\.plugins)[\\w.]+)' for (?<artifact>\\S+) is missing",
    "cause": "In der POM fehlt {field} für {artifact} – weder direkt noch über dependencyManagement/BOM gesetzt.",
    "cause_en": "The POM is missing {field} for {artifact} – set neither directly nor via dependencyManagement/BOM.",
    "confidence": "certain"
   },
   {
    "regex": "'(?<field>[\\w.]+)' for groupId=(?:'(?<groupId>[^']*)')?, artifactId=(?:'(?<artifactId>[^']*)')?, .*?is missing",
    "cause": "In der POM fehlt {field} für {groupId|?}:{artifactId|?} – weder direkt noch über dependencyManagement/BOM gesetzt.",
    "cause_en": "The POM is missing {field} for {groupId|?}:{artifactId|?} – set neither directly nor via dependencyManagement/BOM.",
    "confidence": "certain"
   },
   {
    "regex": "'(?<field>[\\w.]+)' for (?<artifact>\\S+) must be one of",
    "cause": "Ungültiger Wert für {field} bei {artifact}.",
    "cause_en": "Invalid value for {field} at {artifact}.",
    "confidence": "certain"
   },
   {
    "regex": "Invalid packaging for parent POM",
    "cause": "Die Parent-POM muss packaging pom haben.",
    "cause_en": "The parent POM must have packaging pom.",
    "confidence": "certain"
   }
  ],
  "extract": [
   "from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "Cannot access (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\) in offline mode"
  ],
  "unless": [
   "Non-resolvable import POM"
  ],
  "fix": "POM korrigieren",
  "fix_en": "Fix the POM"
 },
 {
  "id": "lombok-jdk",
  "number": 19,
  "category": "Lombok passt nicht zum JDK",
  "category_en": "Lombok does not fit the JDK",
  "priority": 83,
  "confidence": "certain",
  "cause": "Die Lombok-Version des Projekts ist zu alt für das JDK des Maven-Laufs (Java {runner|unbekannt}): Lombok greift auf Interna von javac zu, die sich mit jeder Java-Version ändern.",
  "cause_en": "The Lombok version of the project is too old for the JDK of the Maven run (Java {runner|unknown}): Lombok uses javac internals that change with every Java version.",
  "patterns": [
   {
    "regex": "com\\.sun\\.tools\\.javac\\.code\\.TypeTags?(?: :: UNKNOWN|\\b.*lombok)"
   },
   {
    "regex": "NoClassDefFoundError: com/sun/tools/javac/code/TypeTags"
   },
   {
    "regex": "NoSuchFieldError: .*com\\.sun\\.tools\\.javac\\.tree\\.JCTree"
   },
   {
    "regex": "class lombok\\.javac\\.\\S+ \\(in unnamed module \\S+\\) cannot access class com\\.sun\\.tools\\.javac"
   },
   {
    "regex": "NoClassDefFoundError: Could not initialize class lombok\\.javac"
   },
   {
    "regex": "NoSuchMethodError: .*com\\.sun\\.tools\\.javac\\..*"
   }
  ],
  "fix": "Lombok auf die aktuelle Version anheben (auch unter annotationProcessorPaths) oder Maven mit einem älteren JDK starten",
  "fix_en": "Raise Lombok to the current version (also under annotationProcessorPaths) or run Maven with an older JDK"
 },
 {
  "id": "javaee-packaging",
  "number": 14,
  "category": "EAR/WAR/EJB-Packaging",
  "category_en": "EAR/WAR/EJB packaging",
  "priority": 82,
  "confidence": "certain",
  "cause": "Das Packaging-Plugin {pluginArtifact|} ist gescheitert.",
  "cause_en": "The packaging plugin {pluginArtifact|} failed.",
  "patterns": [
   {
    "regex": "Artifact\\[(?<moduleType>[\\w-]+):(?<module>[^\\]\\s]+)\\] is not a dependency of the project",
    "cause": "{module} ist im maven-ear-plugin als {moduleType}-Modul eingetragen, steht aber nicht in den <dependencies> der EAR-POM; das Plugin packt nur Dependencies ein.",
    "cause_en": "{module} is declared in the maven-ear-plugin as a {moduleType} module but is not in the <dependencies> of the EAR POM; the plugin only packages dependencies.",
    "fix": "Dependency {module} mit Version und <type>{moduleType}</type> in die EAR-POM eintragen",
    "fix_en": "Add the dependency {module} with version and <type>{moduleType}</type> to the EAR POM"
   },
   {
    "regex": "maven-ear-plugin:(?<pluginVersion>[^:\\s]+):.*Invalid version \\[(?<eeVersion>[^\\]]+)\\]",
    "cause": "Das maven-ear-plugin {pluginVersion} kennt die Plattform-Version {eeVersion} aus <version> nicht: Tippfehler, oder die Plugin-Version ist älter als diese Java-EE/Jakarta-EE-Version.",
    "cause_en": "The maven-ear-plugin {pluginVersion} does not know the platform version {eeVersion} from <version>: a typo, or the plugin version is older than this Java EE/Jakarta EE version.",
    "fix": "<version> im maven-ear-plugin prüfen oder das Plugin auf eine aktuelle Version anheben",
    "fix_en": "Check <version> in the maven-ear-plugin or raise the plugin to a current version"
   },
   {
    "regex": "Unable to load the mojo '(?<goal>[^']+)' in the plugin '(?<plugin>org\\.apache\\.maven\\.plugins:maven-war-plugin:(?<pluginVersion>2\\.[^']*))' due to an API incompatibility",
    "cause": "Das maven-war-plugin {pluginVersion} läuft nicht auf Java 16 und neuer: die Versionen 2.x greifen per Reflection auf JDK-Interna zu.",
    "cause_en": "The maven-war-plugin {pluginVersion} does not run on Java 16 and newer: versions 2.x access JDK internals via reflection.",
    "fix": "maven-war-plugin auf 3.4.0 oder neuer anheben",
    "fix_en": "Raise the maven-war-plugin to 3.4.0 or newer"
   },
   {
    "regex": "Error assembling WAR: webxml attribute is required",
    "cause": "Das WAR-Modul {failedModule|} hat keine WEB-INF/web.xml, und das maven-war-plugin verlangt eine (failOnMissingWebXml).",
    "cause_en": "The WAR module {failedModule|} has no WEB-INF/web.xml, and the maven-war-plugin requires one (failOnMissingWebXml).",
    "fix": "src/main/webapp/WEB-INF/web.xml anlegen oder <failOnMissingWebXml>false</failOnMissingWebXml> setzen, wenn die Anwendung per Annotationen konfiguriert ist",
    "fix_en": "Create src/main/webapp/WEB-INF/web.xml, or set <failOnMissingWebXml>false</failOnMissingWebXml> if the application is configured by annotations"
   },
   {
    "regex": "Error assembling EJB: META-INF/ejb-jar.xml is required for ejbVersion (?<ejbVersion>\\S+)",
    "cause": "Mit ejbVersion {ejbVersion} verlangt das maven-ejb-plugin den Deskriptor src/main/resources/META-INF/ejb-jar.xml; ab EJB 3.0 reichen Annotationen.",
    "cause_en": "With ejbVersion {ejbVersion} the maven-ejb-plugin requires the descriptor src/main/resources/META-INF/ejb-jar.xml; from EJB 3.0 on, annotations are enough.",
    "fix": "META-INF/ejb-jar.xml anlegen oder <ejbVersion> auf 3.x setzen",
    "fix_en": "Create META-INF/ejb-jar.xml or set <ejbVersion> to 3.x"
   }
  ],
  "extract": [
   "(?<pluginArtifact>maven-(?:ear|war|ejb|rar)-plugin):(?<pluginVersion>[^:\\s']+)",
   " on project (?<failedModule>[^\\s:]+)"
  ]
 },
 {
  "id": "jdk-mismatch",
  "number": 5,
  "category": "JDK passt nicht",
  "category_en": "JDK does not fit",
  "priority": 80,
  "cause": "Das Projekt verlangt Java {required|eine neuere Version}, Maven läuft aber mit JDK {runner|einer älteren Version}.",
  "cause_en": "The project requires Java {required|a newer version}, but Maven runs with JDK {runner|an older version}.",
  "patterns": [
   {
    "regex": "(?:invalid target release: |Ungültiges Zielrelease: |无效的目标发行版：)(?<required>[\\d.]+)"
   },
   {
    "regex": "(?<![\\d.])(?<required>[\\d.]+)は無効な(?:ターゲット|ソース)・リリースです"
   },
   {
    "regex": "(?:release version (?=\\S+ not supported)|Releaseversion (?=\\S+ nicht unterstützt)|リリース・バージョン(?=[\\d.]+はサポートされていません)|不支持发行版本 )(?<release>1\\.(?<required>\\d+))",
    "cause": "<release> versteht nur die kurze Schreibweise: {release} ist dort ungültig, richtig ist {required}. Die alte Form 1.x gilt nur für <source> und <target>.",
    "cause_en": "<release> only understands the short form: {release} is invalid there, {required} is right. The old form 1.x only works for <source> and <target>.",
    "confidence": "certain",
    "fix": "<release>{required}</release> bzw. maven.compiler.release={required} setzen",
    "fix_en": "Set <release>{required}</release> or maven.compiler.release={required}"
   },
   {
    "regex": "(?:release version (?=\\S+ not supported)|Releaseversion (?=\\S+ nicht unterstützt)|リリース・バージョン(?=[\\d.]+はサポートされていません)|不支持发行版本 )(?<required>\\d+)(?![\\d.])"
   },
   {
    "regex": "(?:invalid source release: |Ungültiges Quellrelease: |无效的源发行版：)(?<required>[\\d.]+)"
   },
   {
    "regex": "class file version (?<classVersion>\\d+)\\.\\d+\\), this version of the Java Runtime only recognizes class file versions up to (?<runtimeClassVersion>\\d+)"
   },
   {
    "regex": "class file has wrong version (?<classVersion>\\d+)\\.\\d+, should be (?<runtimeClassVersion>\\d+)"
   },
   {
    "regex": "UnsupportedClassVersionError"
   },
   {
    "regex": "(?:(?:Source|Target) option |(?:Quell|Ziel)option |(?:ソース|ターゲット)・オプション|不再支持(?:源|目标)选项 )(?:1\\.)?(?<required>\\d+)(?: is no longer supported| wird nicht mehr unterstützt|は現在サポートされていません|。)",
    "cause": "Das JDK des Maven-Laufs (Java {runner|neu}) kann Java {required} nicht mehr als Ziel erzeugen; das Projekt muss ein höheres Release setzen.",
    "cause_en": "The JDK of the Maven run (Java {runner|new}) can no longer produce Java {required} as a target; the project has to set a higher release.",
    "confidence": "certain",
    "fix": "maven.compiler.release bzw. source und target anheben; den kleinsten erlaubten Wert nennt die Meldung",
    "fix_en": "Raise maven.compiler.release or source and target; the message names the lowest value allowed"
   },
   {
    "regex": "Cannot find matching toolchain definitions|Requested toolchain specification did not match any configured toolchain",
    "cause": "Das Projekt verlangt per Toolchains ein bestimmtes JDK, in ~/.m2/toolchains.xml ist aber keins passend eingetragen.",
    "cause_en": "The project requires a specific JDK via toolchains, but ~/.m2/toolchains.xml has no matching entry.",
    "confidence": "certain",
    "fix": "Passendes JDK in ~/.m2/toolchains.xml eintragen",
    "fix_en": "Add a matching JDK to ~/.m2/toolchains.xml"
   },
   {
    "regex": "There was an error in the forked process: .*module (?<jdkModule>\\S+) does not \"(?:opens|exports) (?<package>[\\w.]+)\" to",
    "cause": "Eine Bibliothek im Test greift per Reflection auf JDK-Interna zu ({package}). Seit Java 16 ist das gesperrt, und die Test-JVM bricht ab.",
    "cause_en": "A library in the tests accesses JDK internals via reflection ({package}). This is blocked since Java 16, and the test JVM aborts.",
    "confidence": "certain",
    "fix": "Die Bibliothek anheben; als Übergang --add-opens {jdkModule}/{package}=ALL-UNNAMED in <argLine> des maven-surefire-plugin setzen",
    "fix_en": "Raise the library; as a stopgap set --add-opens {jdkModule}/{package}=ALL-UNNAMED in the <argLine> of the maven-surefire-plugin"
   },
   {
    "regex": "No compiler is provided in this environment|Unable to locate the Javac Compiler in",
    "cause": "Maven läuft mit einer JRE statt mit einem JDK – ohne javac kann das Compiler-Plugin nichts kompilieren.",
    "cause_en": "Maven runs with a JRE instead of a JDK – without javac the compiler plugin cannot compile anything.",
    "confidence": "certain",
    "fix": "Maven mit einem JDK starten (Runner-JDK bzw. JAVA_HOME)",
    "fix_en": "Run Maven with a JDK (runner JDK or JAVA_HOME)"
   }
  ]
 },
 {
  "id": "plugin-missing",
  "number": 6,
  "category": "Plugin fehlt oder ohne Version",
  "category_en": "Plugin missing or without version",
  "priority": 75,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "No plugin found for prefix '(?<prefix>[^']+)'",
    "cause": "Für den Prefix '{prefix}' findet Maven kein Plugin: Tippfehler, Plugin nicht im Projekt eingebunden oder groupId fehlt in <pluginGroups>.",
    "cause_en": "Maven finds no plugin for the prefix '{prefix}': a typo, the plugin is not declared in the project, or its groupId is missing from <pluginGroups>.",
    "fix": "Plugin vollständig aufrufen (groupId:artifactId:version:goal) oder seine groupId in <pluginGroups> eintragen",
    "fix_en": "Call the plugin fully qualified (groupId:artifactId:version:goal) or add its groupId to <pluginGroups>"
   },
   {
    "regex": "'build\\.plugins\\.plugin\\.version' for (?<plugin>\\S+) is missing",
    "cause": "Für {plugin} ist keine Version festgelegt; der Build ist dadurch nicht reproduzierbar.",
    "cause_en": "No version is set for {plugin}; this makes the build non-reproducible.",
    "fix": "Version für {plugin} in <pluginManagement> des Parents festlegen",
    "fix_en": "Set the version for {plugin} in the parent's <pluginManagement>"
   },
   {
    "regex": "Error resolving version for plugin '(?<plugin>[^']+)' from the repositories",
    "cause": "Maven kann keine Version für {plugin} ermitteln: Ohne <version> sucht es die neueste in den Plugin-Repositories und findet das Plugin dort nicht – Tippfehler in groupId/artifactId, fehlendes <pluginRepository> oder offline.",
    "cause_en": "Maven cannot determine a version for {plugin}: without <version> it looks for the latest one in the plugin repositories and does not find the plugin there – a typo in groupId/artifactId, a missing <pluginRepository>, or offline.",
    "fix": "Koordinaten von {plugin} prüfen und eine <version> festlegen; Plugins aus einem eigenen Repository brauchen ein <pluginRepository>",
    "fix_en": "Check the coordinates of {plugin} and set a <version>; plugins from your own repository need a <pluginRepository>"
   },
   {
    "regex": "Could not find goal '(?<goal>[^']+)' in plugin (?<plugin>\\S+)",
    "cause": "Das Plugin {plugin} kennt kein Goal '{goal}' – Tippfehler oder Goal erst in neuerer Plugin-Version.",
    "cause_en": "The plugin {plugin} has no goal '{goal}' – a typo, or the goal only exists in a newer plugin version."
   },
   {
    "regex": "Unknown lifecycle phase \"(?<phase>[^\"]+)\"",
    "cause": "'{phase}' ist weder eine Lifecycle-Phase noch prefix:goal.",
    "cause_en": "'{phase}' is neither a lifecycle phase nor prefix:goal.",
    "fix": "Phase prüfen (validate, compile, test, package, verify, install, deploy) oder als prefix:goal angeben",
    "fix_en": "Check the phase (validate, compile, test, package, verify, install, deploy) or give it as prefix:goal"
   }
  ]
 },
 {
  "id": "file-locked",
  "number": 15,
  "category": "Datei gesperrt",
  "category_en": "File locked",
  "priority": 75,
  "outsideTests": true,
  "cause": "{file|Eine Datei im Build-Verzeichnis} lässt sich nicht löschen oder überschreiben. Unter Windows hält meist ein anderes Programm sie offen (laufende Anwendung, Explorer, Virenscanner), unter Linux und macOS fehlen oft Schreibrechte.",
  "cause_en": "{file|A file in the build directory} cannot be deleted or overwritten. On Windows another program usually keeps it open (running application, Explorer, virus scanner); on Linux and macOS write permissions are often missing.",
  "patterns": [
   {
    "regex": "used by another process|von einem anderen Prozess verwendet",
    "cause": "Ein anderes Programm hält {file|eine Datei im Build-Verzeichnis} offen – meist die laufende Anwendung, ein zweiter Maven-Lauf, der Explorer oder ein Virenscanner.",
    "cause_en": "Another program keeps {file|a file in the build directory} open – usually the running application, a second Maven run, Explorer or a virus scanner.",
    "confidence": "certain"
   },
   {
    "regex": "(?<!\\S)(?<file>/[^\\s()]+) \\((?:Permission denied|Operation not permitted|Keine Berechtigung|Vorgang nicht zulässig)\\)",
    "cause": "Maven darf {file} nicht schreiben – die Datei oder ihr Ordner gehört einem anderen Benutzer, z. B. weil ein Docker- oder sudo-Lauf sie als root angelegt hat.",
    "cause_en": "Maven may not write {file} – the file or its folder belongs to another user, for example because a Docker or sudo run created it as root.",
    "confidence": "certain",
    "fix": "Besitzer zurücksetzen (z. B. sudo chown -R \"$USER\" target) und neu bauen",
    "fix_en": "Reset the owner (e.g. sudo chown -R \"$USER\" target) and rebuild"
   },
   {
    "regex": "Failed to clean project: Failed to delete (?<file>.+?)\\s*$"
   },
   {
    "regex": "(?<!\\S)(?<file>(?:[A-Za-z]:)?[\\\\/][^()\\r\\n]+?) \\((?:Access is denied|Zugriff verweigert)\\)"
   },
   {
    "regex": "Unable to delete (?:file|directory):? (?<file>.+?)\\s*$"
   }
  ],
  "extract": [
   "(?<file>[A-Za-z]:\\\\[^():\\r\\n]*?)(?::\\s*| \\()(?:The process cannot access|Der Prozess kann nicht)",
   "Failed to delete (?<file>.+?)\\s*$"
  ],
  "fix": "Programm schließen, das die Datei offen hält, und neu bauen",
  "fix_en": "Close the program that keeps the file open, then rebuild"
 },
 {
  "id": "plugin-incompatible",
  "number": 26,
  "category": "Maven-Plugin passt nicht zur Umgebung",
  "category_en": "Maven plugin does not fit the environment",
  "priority": 74,
  "patterns": [
   {
    "regex": "(?:A required class was missing while executing \\S+: |^-{20,80}: (?:NoClassDefFoundError|ClassNotFoundException): |^(?=[\\w/.$]+$))(?<class>org[/.]codehaus[/.]plexus[/.]util[/.][\\w/.$]+)",
    "cause": "Dem Plugin {plugin} fehlt plexus-utils ({class}). Bis Maven 3.8 lieferte Maven diese Bibliothek jedem Plugin mit, seit 3.9 muss das Plugin sie selbst als Dependency nennen.",
    "cause_en": "The plugin {plugin} lacks plexus-utils ({class}). Up to version 3.8 Maven supplied this library to every plugin; since 3.9 the plugin has to declare it itself.",
    "confidence": "certain",
    "fix": "{plugin} auf eine aktuelle Version anheben; gibt es keine, org.codehaus.plexus:plexus-utils unter <dependencies> des Plugins eintragen",
    "fix_en": "Raise {plugin} to a current version; if there is none, add org.codehaus.plexus:plexus-utils to the <dependencies> of the plugin"
   },
   {
    "regex": "A required class was missing while executing (?<plugin>[^\\s:]+:[^\\s:]+:[^\\s:]+)(?::[^\\s:]+)?: (?:null$|(?<class>[\\w/.$]+))",
    "cause": "Dem Plugin {plugin} fehlt zur Laufzeit eine Klasse ({class|siehe Log}): Die Plugin-Version passt nicht zu dieser Maven-Version, oder eine unter dem Plugin eingetragene Dependency passt nicht dazu.",
    "cause_en": "The plugin {plugin} lacks a class at runtime ({class|see log}): the plugin version does not fit this Maven version, or a dependency declared below the plugin does not fit it."
   },
   {
    "regex": "An API incompatibility was encountered while executing (?<plugin>[^\\s:]+:[^\\s:]+:[^\\s:]+)(?::[^\\s:]+)?: java\\.lang\\.UnsatisfiedLinkError: (?<detail>.+)",
    "cause": "Das Plugin {plugin} kann eine native Bibliothek nicht laden: {detail}",
    "cause_en": "The plugin {plugin} cannot load a native library: {detail}",
    "fix": "Fehlende Systembibliothek installieren; Docker-Images auf Alpine-Basis durch solche mit glibc ersetzen",
    "fix_en": "Install the missing system library; replace Alpine-based Docker images with glibc-based ones"
   },
   {
    "regex": "An API incompatibility was encountered while executing (?<plugin>[^\\s:]+:[^\\s:]+:[^\\s:]+)(?::[^\\s:]+)?: (?<detail>.+)",
    "cause": "Das Plugin {plugin} passt nicht zu dieser Maven- oder Java-Version oder zu einer unter dem Plugin eingetragenen Dependency: {detail}",
    "cause_en": "The plugin {plugin} does not fit this Maven or Java version or a dependency declared below the plugin: {detail}"
   },
   {
    "regex": "Failed to execute goal (?<plugin>[^\\s:]+:[^\\s:]+:[^\\s:]+):\\S+ .*Unsupported class file major version (?<major>\\d{2})(?!\\d)",
    "cause": "Das Plugin {plugin} kann Class-Dateien der Version {major} nicht lesen (61 = Java 17, 65 = Java 21, 69 = Java 25): Das Plugin ist älter als das Java, für das die Klassen gebaut sind.",
    "cause_en": "The plugin {plugin} cannot read class files of version {major} (61 = Java 17, 65 = Java 21, 69 = Java 25): the plugin is older than the Java the classes were built for.",
    "confidence": "certain"
   }
  ],
  "extract": [
   "while executing (?<plugin>[^\\s:]+:[^\\s:]+:[^\\s:]+)",
   "^-{20,80}: (?:NoClassDefFoundError|ClassNotFoundException): (?<class>[\\w/.$]+)"
  ],
  "unless": [
   "maven-war-plugin:2\\."
  ],
  "fix": "{plugin} auf eine aktuelle Version anheben und die <dependencies> unter dem Plugin prüfen",
  "fix_en": "Raise {plugin} to a current version and check the <dependencies> below the plugin"
 },
 {
  "id": "enforcer-rule-failed",
  "number": 11,
  "category": "Enforcer-Regel verletzt",
  "category_en": "Enforcer rule violated",
  "priority": 70,
  "confidence": "certain",
  "cause": "Die Enforcer-Regel {ruleName,rule|?} ist verletzt.",
  "cause_en": "The enforcer rule {ruleName,rule|?} is violated.",
  "patterns": [
   {
    "regex": "Detected JDK [Vv]ersion (?<runner>[\\d._]+).* is not in the allowed range (?<range>\\S+?)\\.?$",
    "cause": "Der Enforcer verlangt Java {range}, gebaut wird aber mit {runner}.",
    "cause_en": "The enforcer requires Java {range}, but the build runs with {runner}.",
    "fix": "Runner-JDK auf Java {required,range} umstellen",
    "fix_en": "Switch the runner JDK to Java {required,range}"
   },
   {
    "regex": "Detected Maven Version: (?<found>\\S+) is not in the allowed range (?<range>\\S+?)\\.?$",
    "cause": "Der Enforcer verlangt Maven {range}, gebaut wird mit {found}.",
    "cause_en": "The enforcer requires Maven {range}, the build runs with {found}.",
    "fix": "Maven Wrapper verwenden oder Maven aktualisieren",
    "fix_en": "Use the Maven Wrapper or update Maven"
   },
   {
    "regex": "Dependency convergence error for (?<artifact>\\S+)",
    "cause": "Dependency-Konvergenz verletzt: {artifact} kommt über verschiedene Pfade in unterschiedlichen Versionen.",
    "cause_en": "Dependency convergence violated: {artifact} arrives in different versions through different paths."
   },
   {
    "regex": "Found Banned Dependency: (?<artifact>\\S+)",
    "cause": "Die verbotene Dependency {artifact} ist im Baum.",
    "cause_en": "The banned dependency {artifact} is in the tree."
   },
   {
    "regex": "Require upper bound dependencies error for (?<artifact>\\S+)",
    "cause": "Für {artifact} gewinnt eine niedrigere Version, als ein anderer Pfad verlangt.",
    "cause_en": "For {artifact} a lower version wins than another path requires."
   },
   {
    "regex": "Rule (?<ruleIndex>\\d+): (?<rule>[\\w.$]+) failed"
   },
   {
    "regex": "Some Enforcer rules have failed"
   }
  ],
  "extract": [
   "Rule \\d+: (?<rule>[\\w.$]+) failed",
   "JDK [Vv]ersion .* is not in the allowed range [\\[(](?<required>\\d+)"
  ]
 },
 {
  "id": "signing-failed",
  "number": 23,
  "category": "Signatur fehlgeschlagen",
  "category_en": "Signing failed",
  "priority": 70,
  "confidence": "certain",
  "cause": "GnuPG konnte die Artifacts nicht signieren. Meist fehlt der private Schlüssel, oder die Passphrase lässt sich ohne Terminal nicht abfragen; die Meldung von gpg steht weiter oben im Log.",
  "cause_en": "GnuPG could not sign the artifacts. Usually the private key is missing, or the passphrase cannot be asked for without a terminal; the message of gpg is further up in the log.",
  "patterns": [
   {
    "regex": "Cannot run program \"(?<program>gpg[^\"]*)\"|Unable to execute gpg",
    "cause": "Das maven-gpg-plugin findet das Programm {program|gpg} nicht.",
    "cause_en": "The maven-gpg-plugin does not find the program {program|gpg}.",
    "fix": "GnuPG installieren oder den Pfad mit -Dgpg.executable=… angeben; ohne Veröffentlichung: -Dgpg.skip",
    "fix_en": "Install GnuPG or give its path with -Dgpg.executable=…; when not publishing: -Dgpg.skip"
   },
   {
    "regex": "no default secret key|No secret key|secret key not available|skipped \"[^\"]*\": No secret key",
    "cause": "GnuPG hat keinen passenden privaten Schlüssel zum Signieren.",
    "cause_en": "GnuPG has no matching private key for signing.",
    "fix": "Schlüssel importieren (gpg --import) und bei mehreren mit -Dgpg.keyname wählen; ohne Veröffentlichung: -Dgpg.skip",
    "fix_en": "Import the key (gpg --import) and pick one with -Dgpg.keyname if there are several; when not publishing: -Dgpg.skip"
   },
   {
    "regex": "Inappropriate ioctl for device|Cannot obtain passphrase in batch mode|[Bb]ad passphrase|No pinentry",
    "cause": "GnuPG konnte die Passphrase des Schlüssels nicht abfragen: Hier gibt es kein Terminal, oder sie ist falsch.",
    "cause_en": "GnuPG could not ask for the passphrase of the key: there is no terminal here, or it is wrong.",
    "fix": "Passphrase über die Umgebungsvariable MAVEN_GPG_PASSPHRASE übergeben (maven-gpg-plugin ab 3.2.0)",
    "fix_en": "Pass the passphrase in the environment variable MAVEN_GPG_PASSPHRASE (maven-gpg-plugin 3.2.0 or newer)"
   },
   {
    "regex": "Unable to decrypt gpg passphrase",
    "cause": "Das maven-gpg-plugin kann die verschlüsselte Passphrase aus settings.xml nicht entschlüsseln: Das Master-Passwort in settings-security.xml fehlt hier oder passt nicht dazu.",
    "cause_en": "The maven-gpg-plugin cannot decrypt the encrypted passphrase from settings.xml: the master password in settings-security.xml is missing here or does not match it.",
    "fix": "~/.m2/settings-security.xml bereitstellen oder die Passphrase über MAVEN_GPG_PASSPHRASE übergeben",
    "fix_en": "Provide ~/.m2/settings-security.xml or pass the passphrase in MAVEN_GPG_PASSPHRASE"
   },
   {
    "regex": "maven-gpg-plugin:[^\\s:]+:\\S+ .*Exit code: \\d+"
   }
  ],
  "fix": "gpg --list-secret-keys prüfen und die Passphrase über MAVEN_GPG_PASSPHRASE übergeben; ohne Veröffentlichung: -Dgpg.skip",
  "fix_en": "Check gpg --list-secret-keys and pass the passphrase in MAVEN_GPG_PASSPHRASE; when not publishing: -Dgpg.skip"
 },
 {
  "id": "out-of-memory",
  "number": 12,
  "category": "Speicher",
  "category_en": "Memory",
  "priority": 65,
  "cause": "Der {memoryTarget|JVM} geht der Speicher aus.",
  "cause_en": "The {memoryTarget|JVM} runs out of memory.",
  "patterns": [
   {
    "regex": "OutOfMemoryError: (?<kind>Java heap space|Metaspace|GC overhead limit exceeded|unable to create native thread|unable to create new native thread)",
    "cause": "Der {memoryTarget|JVM} geht der Speicher aus ({kind}).",
    "cause_en": "The {memoryTarget|JVM} runs out of memory ({kind}).",
    "confidence": "certain"
   },
   {
    "regex": "java\\.lang\\.OutOfMemoryError"
   },
   {
    "regex": "There is insufficient memory for the Java Runtime Environment",
    "cause": "Das Betriebssystem kann der JVM nicht genug Speicher geben – Rechner oder Container hat zu wenig RAM.",
    "cause_en": "The operating system cannot give the JVM enough memory – the machine or container has too little RAM.",
    "confidence": "certain"
   },
   {
    "regex": "The forked VM terminated without (?:properly saying|saying properly) goodbye",
    "cause": "Die Test-JVM wurde abrupt beendet – meist Speichermangel (OOM-Killer) oder System.exit() im Test.",
    "cause_en": "The test JVM was terminated abruptly – usually lack of memory (OOM killer) or System.exit() in a test."
   }
  ]
 },
 {
  "id": "runtime-class-conflict",
  "number": 10,
  "category": "Laufzeitkonflikt in Tests",
  "category_en": "Runtime conflict in tests",
  "priority": 60,
  "cause": "Zur Laufzeit passt {class,member|eine Klasse} nicht zu der Version, gegen die kompiliert wurde – typischerweise ein Versionskonflikt im Classpath.",
  "cause_en": "At runtime {class,member|a class} does not match the version it was compiled against – typically a version conflict on the classpath.",
  "patterns": [
   {
    "regex": "(?:NoSuchMethodError|NoSuchFieldError|NoClassDefFoundError|ClassNotFoundException|AbstractMethodError): .{0,200}?org[./]junit[./]platform[./]|unaligned versions of the junit-platform",
    "cause": "Die JUnit-Bausteine im Test-Classpath passen nicht zusammen: junit-jupiter und junit-platform kommen aus verschiedenen JUnit-Versionen.",
    "cause_en": "The JUnit parts on the test classpath do not fit together: junit-jupiter and junit-platform come from different JUnit versions.",
    "fix": "junit-bom in <dependencyManagement> importieren und die einzelnen JUnit-Versionen in der POM entfernen",
    "fix_en": "Import junit-bom in <dependencyManagement> and remove the individual JUnit versions from the POM"
   },
   {
    "regex": "TestEngine with ID '(?<engine>[^']+)' failed to discover tests",
    "cause": "Die Test-Engine {engine} scheitert schon beim Suchen der Tests. Meist passen die JUnit-Versionen nicht zusammen (junit-vintage braucht mindestens JUnit 4.12), oder eine Testklasse lässt sich nicht laden.",
    "cause_en": "The test engine {engine} already fails while looking for the tests. Usually the JUnit versions do not fit together (junit-vintage needs at least JUnit 4.12), or a test class cannot be loaded.",
    "fix": "junit-bom in <dependencyManagement> importieren; den genauen Grund nennt target/surefire-reports/*.dumpstream",
    "fix_en": "Import junit-bom in <dependencyManagement>; target/surefire-reports/*.dumpstream names the exact reason"
   },
   {
    "regex": "NoSuchMethodError: (?<member>.+?)\\s*$"
   },
   {
    "regex": "NoSuchFieldError: (?<member>\\S+)"
   },
   {
    "regex": "NoClassDefFoundError: (?<class>[\\w/.$]+)"
   },
   {
    "regex": "AbstractMethodError"
   },
   {
    "regex": "IncompatibleClassChangeError"
   },
   {
    "regex": "(?<!executing the Java class\\. java\\.lang\\.)ClassNotFoundException: (?<class>[\\w.$]+)"
   },
   {
    "regex": "There was an error in the forked process: (?<class>(?:[\\w$]+/)+[\\w$]+)$"
   }
  ],
  "fix": "Gewinnende Version prüfen und pinnen („Warum diese Version?“)",
  "fix_en": "Check and pin the winning version (“Why This Version?”)"
 },
 {
  "id": "external-program",
  "number": 25,
  "category": "Externes Programm gescheitert",
  "category_en": "External program failed",
  "priority": 58,
  "outsideTests": true,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "Cannot run program \"(?<program>/[^\"]*(?:protoc[^\"]*\\.exe|/node/node))\".*error[=:] ?2\\b",
    "cause": "Das von einem Plugin heruntergeladene Programm {program} startet nicht, obwohl es da ist: Es braucht glibc, und die fehlt z. B. in Docker-Images auf Alpine-Basis.",
    "cause_en": "The program {program} downloaded by a plugin does not start although it is there: it needs glibc, which is missing in Alpine-based Docker images, for example.",
    "confidence": "likely",
    "fix": "Ein Image mit glibc verwenden (z. B. maven:3-eclipse-temurin-21 statt …-alpine)",
    "fix_en": "Use an image with glibc (e.g. maven:3-eclipse-temurin-21 instead of …-alpine)"
   },
   {
    "regex": "Cannot run program \"(?<program>[^\"]+)\".*error[=:] ?(?:2|3)\\b",
    "cause": "Der Build startet das Programm {program}, das auf diesem Rechner nicht installiert ist oder nicht im PATH steht.",
    "cause_en": "The build starts the program {program}, which is not installed on this machine or not on the PATH.",
    "fix": "{program} installieren und den PATH des Maven-Laufs prüfen (IDE und CI haben oft einen anderen als das Terminal)",
    "fix_en": "Install {program} and check the PATH of the Maven run (IDE and CI often have a different one than the terminal)"
   },
   {
    "regex": "Cannot run program \"(?<program>[^\"]+)\".*error[=:] ?(?:13|5)\\b",
    "cause": "Der Build darf das Programm {program} nicht ausführen: Das Ausführungsrecht fehlt, oder das Laufwerk ist mit noexec eingehängt.",
    "cause_en": "The build may not run the program {program}: the execute permission is missing, or the drive is mounted with noexec.",
    "fix": "chmod +x {program} (in Git: git update-index --chmod=+x)",
    "fix_en": "chmod +x {program} (in Git: git update-index --chmod=+x)"
   },
   {
    "regex": "No <dockerHost> given, no DOCKER_HOST|Cannot connect to the Docker daemon|Could not find a valid Docker environment",
    "cause": "Der Build braucht Docker, erreicht aber keinen Docker-Daemon.",
    "cause_en": "The build needs Docker but does not reach a Docker daemon.",
    "fix": "Docker starten oder DOCKER_HOST setzen; in CI einen Runner mit Docker verwenden",
    "fix_en": "Start Docker or set DOCKER_HOST; in CI use a runner with Docker"
   },
   {
    "regex": "(?:exited with an error|[Ee]xit status|Exit Code): 127\\b",
    "cause": "Der Aufruf {task|eines externen Programms} endet mit Code 127: Die Shell findet einen Befehl nicht, der dabei gestartet wird.",
    "cause_en": "The call {task|of an external program} ends with code 127: the shell does not find a command that is started by it.",
    "fix": "Den Befehl aus der Ausgabe weiter oben („not found“) installieren",
    "fix_en": "Install the command named in the output further up (“not found”)"
   },
   {
    "regex": "(?:exited with an error|[Ee]xit status|Exit Code): 126\\b",
    "cause": "Der Aufruf {task|eines externen Programms} endet mit Code 126: Die Datei ist da, lässt sich aber nicht ausführen (Ausführungsrecht oder falsche Architektur).",
    "cause_en": "The call {task|of an external program} ends with code 126: the file is there but cannot be executed (execute permission or wrong architecture)."
   },
   {
    "regex": "Failed to run task: '(?<task>[^']+)' failed|[Pp]rocess exited with an error: (?<exit>\\d+)|exec returned: (?<exit2>\\d+)|(?<program>thrift|protoc) did not exit cleanly|An error occurred while invoking (?<tool>protoc)|The (?<scm>(?:git|svn|hg)[ -][\\w-]+) command failed|Execution of .*returned non-zero result",
    "cause": "Ein externes Programm, das der Build startet ({task,program,tool,scm,plugin|siehe Log}), ist gescheitert. Der Grund steht in seiner Ausgabe weiter oben im Log.",
    "cause_en": "An external program started by the build ({task,program,tool,scm,plugin|see log}) failed. The reason is in its output further up in the log."
   },
   {
    "regex": "Failed to execute goal (?!\\S*maven-(?:release|invoker|gpg|javadoc|site|surefire|failsafe|compiler)-plugin|\\S*spring-boot-maven-plugin)\\S+ .*\\b[Ee]xit(?:ed)? ?(?:with )?(?:code|status|value)[:= ]{0,3}(?<exit3>-?[1-9]\\d{0,9})\\b",
    "cause": "Ein externes Programm, das {plugin|der Build} startet, ist mit Code {exit3} gescheitert. Der Grund steht in seiner Ausgabe weiter oben im Log.",
    "cause_en": "An external program started by {plugin|the build} failed with code {exit3}. The reason is in its output further up in the log."
   }
  ],
  "extract": [
   "Failed to run task: '(?<task>[^']+)' failed",
   "Failed to execute goal [^\\s:]+:(?<plugin>[^\\s:]+):"
  ],
  "fix": "Den Befehl einzeln in derselben Umgebung ausführen und seine Ausgabe lesen",
  "fix_en": "Run the command on its own in the same environment and read its output"
 },
 {
  "id": "git-directory-missing",
  "number": 28,
  "category": "Git-Verzeichnis fehlt",
  "category_en": "Git directory missing",
  "priority": 57,
  "outsideTests": true,
  "confidence": "certain",
  "cause": "Ein Plugin ({plugin|z. B. git-commit-id}) liest Angaben aus Git, das Projekt liegt hier aber ohne .git-Ordner – etwa als entpacktes Archiv oder in einem Docker-Build, der .git nicht kopiert.",
  "cause_en": "A plugin ({plugin|e.g. git-commit-id}) reads data from Git, but the project is here without its .git folder – for example an unpacked archive or a Docker build that does not copy .git.",
  "patterns": [
   {
    "regex": "\\.git directory is not found"
   },
   {
    "regex": "One of setGitDir or setWorkTree must be called"
   }
  ],
  "extract": [
   "Failed to execute goal [^\\s:]+:(?<plugin>[^\\s:]+):"
  ],
  "fix": "Mit git clone holen bzw. .git aus .dockerignore streichen; sonst beim git-commit-id-Plugin <failOnNoGitDirectory>false</failOnNoGitDirectory> setzen",
  "fix_en": "Fetch it with git clone or remove .git from .dockerignore; otherwise set <failOnNoGitDirectory>false</failOnNoGitDirectory> for the git-commit-id plugin"
 },
 {
  "id": "java-program-failed",
  "number": 29,
  "category": "Java-Programm gescheitert",
  "category_en": "Java program failed",
  "priority": 56,
  "outsideTests": true,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "An exception occurr?ed while executing the Java class\\. (?:java\\.lang\\.ClassNotFoundException: )?(?<class>(?:[\\w$]+[./\\\\])+[A-Z][\\w$]*[a-z][\\w$]*)$",
    "cause": "exec:java findet die Klasse {class} nicht. Ist es die Hauptklasse, ist sie noch nicht kompiliert oder in exec.mainClass falsch geschrieben; sonst fehlt eine Dependency im Runtime-Classpath.",
    "cause_en": "exec:java does not find the class {class}. If it is the main class, it is not compiled yet or misspelled in exec.mainClass; otherwise a dependency is missing on the runtime classpath.",
    "confidence": "likely",
    "fix": "mvn compile exec:java aufrufen und den vollen Klassennamen in exec.mainClass prüfen",
    "fix_en": "Call mvn compile exec:java and check the full class name in exec.mainClass"
   },
   {
    "regex": "An exception occurr?ed while executing the Java class\\.(?: null(?=:|\\s*$):?)?(?: InvocationTargetException:)?(?: (?<detail>\\S.*?))?\\s*$",
    "cause": "Das Java-Programm, das der Build mit exec:java startet, ist mit einer Ausnahme abgebrochen: {detail|siehe Log}",
    "cause_en": "The Java program started by the build with exec:java ended with an exception: {detail|see log}"
   },
   {
    "regex": "spring-boot-maven-plugin:\\S+ .*(?:Application finished|Process terminated) with exit code: (?<exit>-?\\d+)",
    "cause": "Die Anwendung, die das spring-boot-maven-plugin startet, hat sich mit Code {exit} beendet. Der Grund steht in ihrer Ausgabe weiter oben im Log.",
    "cause_en": "The application started by the spring-boot-maven-plugin ended with code {exit}. The reason is in its output further up in the log.",
    "fix": "Die Ausgabe der Anwendung über „BUILD FAILURE“ lesen; oft steht dort „APPLICATION FAILED TO START“ mit dem Grund",
    "fix_en": "Read the output of the application above “BUILD FAILURE”; it often says “APPLICATION FAILED TO START” with the reason"
   }
  ],
  "unless": [
   "java\\.lang\\.(?:NoSuchMethodError|NoClassDefFoundError|UnsupportedClassVersionError|OutOfMemoryError): "
  ],
  "fix": "Den Stacktrace weiter oben im Log lesen: Der Fehler liegt meist im Programm oder in seinen Argumenten (exec.args), nicht in Maven",
  "fix_en": "Read the stack trace further up in the log: the error is usually in the program or its arguments (exec.args), not in Maven"
 },
 {
  "id": "compile-missing-dependency",
  "number": 9,
  "category": "Compiler-Fehler durch Dependency",
  "category_en": "Compiler error caused by a dependency",
  "priority": 55,
  "patterns": [
   {
    "regex": "(?:package |Package |パッケージ|程序包)(?<package>(?:javax|jakarta)\\.(?:servlet|ejb|persistence|ws\\.rs|inject|enterprise|faces|annotation|transaction|validation|jms|mail|json|xml\\.bind|xml\\.ws|xml\\.soap|jws|activation|websocket|batch|security|resource|interceptor|decorator)(?!\\w)[\\w.]*)(?: does not exist| ist nicht vorhanden|は存在しません|不存在)",
    "cause": "Das Paket {package} gehört zur Java-EE/Jakarta-EE-API und ist beim Kompilieren nicht im Classpath: die API-Dependency fehlt (meist mit Scope provided), oder javax.* und jakarta.* passen nicht zusammen.",
    "cause_en": "The package {package} belongs to the Java EE/Jakarta EE API and is not on the classpath when compiling: the API dependency is missing (usually with scope provided), or javax.* and jakarta.* do not match."
   },
   {
    "regex": "(?:package |Package |パッケージ|程序包)(?<package>[\\w.]+)(?: does not exist| ist nicht vorhanden|は存在しません|不存在)",
    "cause": "Das Paket {package} ist beim Kompilieren nicht im Classpath: Dependency fehlt, hat den falschen Scope oder wurde per Exclusion entfernt.",
    "cause_en": "The package {package} is not on the classpath when compiling: the dependency is missing, has the wrong scope or was removed by an exclusion."
   },
   {
    "regex": "(?:module not found: |Modul nicht gefunden: |モジュールが見つかりません: |找不到模块: )(?<module>[\\w.]+)",
    "cause": "Die module-info.java verlangt das Modul {module}, das nicht auf dem Modulpfad liegt: Die Dependency fehlt, hat den falschen Scope, oder ihr JAR trägt einen anderen Modulnamen.",
    "cause_en": "module-info.java requires the module {module}, which is not on the module path: the dependency is missing, has the wrong scope, or its JAR has a different module name."
   },
   {
    "regex": "(?:class file for |Klassendatei für |找不到)(?<class>[\\w.$]+)(?: not found| nicht gefunden|的类文件)",
    "cause": "Der Compiler braucht {class}, die Klasse liegt aber in keiner Dependency im Classpath – oft fehlt eine transitive Dependency.",
    "cause_en": "The compiler needs {class}, but the class is in no dependency on the classpath – often a transitive dependency is missing."
   },
   {
    "regex": "(?<class>[\\w.$]+)のクラス・ファイルが見つかりません",
    "cause": "Der Compiler braucht {class}, die Klasse liegt aber in keiner Dependency im Classpath – oft fehlt eine transitive Dependency.",
    "cause_en": "The compiler needs {class}, but the class is in no dependency on the classpath – often a transitive dependency is missing."
   },
   {
    "regex": "(?:(?<!process )cannot access (?!a member of )|Kein Zugriff auf |无法访问)(?<class>[\\w.$]+)",
    "cause": "Der Compiler kann {class} nicht laden – fehlende oder unpassende Dependency.",
    "cause_en": "The compiler cannot load {class} – a missing or mismatching dependency."
   },
   {
    "regex": "(?<class>[\\w.$]+)にアクセスできません",
    "cause": "Der Compiler kann {class} nicht laden – fehlende oder unpassende Dependency.",
    "cause_en": "The compiler cannot load {class} – a missing or mismatching dependency."
   },
   {
    "regex": "(?:symbol|Symbol|シンボル|符号):\\s+(?:class|interface|Klasse|Schnittstelle|クラス|インタフェース|类|接口) (?<symbol>[\\w$]+)",
    "cause": "Der Compiler findet die Klasse {symbol} nicht. Stammt sie aus einer Bibliothek, fehlt die Dependency oder hat den falschen Scope; sonst ist es ein Fehler im Code.",
    "cause_en": "The compiler cannot find the class {symbol}. If it comes from a library, the dependency is missing or has the wrong scope; otherwise it is a bug in the code."
   },
   {
    "regex": "(?:symbol|Symbol|シンボル|符号):\\s+(?:method|variable|constructor|Methode|Variable|Konstruktor|メソッド|変数|コンストラクタ|方法|变量|构造器) (?<symbol>[\\w$]+)",
    "cause": "Der Compiler findet {symbol} nicht. Gehört es zu einer Bibliothek, gibt es das in der verwendeten Version nicht (mehr); sonst ist es ein Fehler im Code.",
    "cause_en": "The compiler cannot find {symbol}. If it belongs to a library, the version in use does not have it (any more); otherwise it is a bug in the code."
   },
   {
    "regex": "(?:cannot find symbol|Symbol nicht gefunden|シンボルを見つけられません|找不到符号)",
    "cause": "Der Compiler findet {symbol|ein Symbol}. Stammt es aus einer Bibliothek, fehlt die Dependency oder hat den falschen Scope; sonst ist es ein Fehler im Code.",
    "cause_en": "The compiler cannot find {symbol|a symbol}. If it comes from a library, the dependency is missing or has the wrong scope; otherwise it is a bug in the code."
   }
  ],
  "extract": [
   "(?:symbol|Symbol|シンボル|符号):\\s+(?:class|variable|method|Klasse|Variable|Methode|クラス|変数|メソッド|类|变量|方法) (?<symbol>[\\w$]+)"
  ]
 },
 {
  "id": "artifact-not-resolvable",
  "number": 1,
  "category": "Artifact nicht auflösbar",
  "category_en": "Artifact cannot be resolved",
  "priority": 50,
  "cause": "Maven konnte {artifact|ein Artifact} nicht aus {repoId|einem Repository} laden.",
  "cause_en": "Maven could not download {artifact|an artifact} from {repoId|a repository}.",
  "patterns": [
   {
    "regex": "The following artifacts could not be resolved: (?<artifact>[^\\s,:]+:[^\\s,:]+:[^\\s,:]+(?::[^\\s,:]+)?:[^\\s,:()]+)"
   },
   {
    "regex": "Could not find artifact (?<artifact>\\S+) in (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)"
   },
   {
    "regex": "Could not transfer artifact (?<artifact>\\S+) from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)"
   },
   {
    "regex": "Plugin (?<artifact>\\S+) or one of its dependencies could not be resolved"
   },
   {
    "regex": "Cannot access (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\) in offline mode and the artifact (?<artifact>\\S+) has not been downloaded"
   },
   {
    "regex": "Failed to read artifact descriptor for (?<artifact>\\S+)"
   },
   {
    "regex": "Could not resolve dependencies for project (?<project>[^\\s:]+:[^\\s:]+:[^\\s:]+:[^\\s:]+)"
   },
   {
    "regex": "was cached in the local repository"
   },
   {
    "regex": "Failed to collect dependencies at"
   },
   {
    "regex": "Non-resolvable import POM"
   }
  ],
  "extract": [
   "from/to (?<repoId>[\\w.\\-]+) \\((?<repoUrl>[^)\\s]+)\\)",
   "was not found in (?<repoUrl>\\S+) during a previous attempt",
   "update interval of (?<repoId>[\\w.\\-]+) has elapsed"
  ],
  "unless": [
   "Failed to (?:deploy (?:artifacts|metadata)|retrieve remote metadata)",
   "Could not transfer artifact .*(?:[Ss]tatus(?: code)?: |Return code is: |Failed to transfer file https?://\\S+ with status code |Failed to transfer https?://\\S+ Error code |[Tt]ransfer failed for https?://\\S+ )(?:429|50[0-4])\\b"
  ],
  "fix": "Mit -U neu bauen (Update erzwingen)",
  "fix_en": "Rebuild with -U (force update)"
 },
 {
  "id": "compile-error",
  "number": 18,
  "category": "Compiler-Fehler im Code",
  "category_en": "Compiler error in the code",
  "priority": 20,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "(?:Module|Class '[^']+') was compiled with an incompatible version of Kotlin\\. The binary version of its metadata is (?<found>[\\d.]+), expected version is (?<expected>[\\d.]+?)\\.?(?=\\s|$)",
    "cause": "Eine Dependency wurde mit einer neueren Kotlin-Version gebaut ({found}), als der Kotlin-Compiler des Projekts lesen kann ({expected}).",
    "cause_en": "A dependency was built with a newer Kotlin version ({found}) than the Kotlin compiler of the project can read ({expected}).",
    "fix": "kotlin-maven-plugin und kotlin-stdlib auf mindestens Kotlin {found} anheben",
    "fix_en": "Raise kotlin-maven-plugin and kotlin-stdlib to at least Kotlin {found}"
   },
   {
    "regex": "\\.(?:java|kt|groovy):(?:\\[\\d{1,9},\\d{1,9}\\]| ?\\(\\d{1,9}, ?\\d{1,9}\\)|\\d{1,9}:\\d{1,9}:?)\\s+(?:error: |Fehler: |エラー: |错误: )?(?!cannot find symbol|Symbol nicht gefunden|シンボルを見つけられません|找不到符号|cannot access |Kein Zugriff auf |无法访问|\\S+にアクセスできません|package \\S+ does not exist|Package \\S+ ist nicht vorhanden|パッケージ\\S+は存在しません|程序包\\S+不存在|\\(\\w+\\) \\w+:|.*\\s\\[[A-Z]\\w+\\]\\s*$|unmappable character|Nicht zuordenbares Zeichen|この文字\\(|编码 |module not found: |Modul nicht gefunden: |モジュールが見つかりません: |找不到模块: )(?<message>\\S.*?);?\\s*$",
    "cause": "Der Code kompiliert nicht. Erste Meldung in {sourcePlace|der gemeldeten Datei}: {message}",
    "cause_en": "The code does not compile. First message in {sourcePlace|the reported file}: {message}"
   },
   {
    "regex": "\\.groovy: \\d{1,9}: (?<message>\\S.*?) @ line \\d{1,9}, column \\d{1,9}",
    "cause": "Der Code kompiliert nicht. Erste Meldung in {sourcePlace|der gemeldeten Datei}: {message}",
    "cause_en": "The code does not compile. First message in {sourcePlace|the reported file}: {message}"
   },
   {
    "regex": "warnings found and -Werror specified|Warnungen gefunden und -Werror angegeben|警告が見つかり-Werrorが指定されました|发现警告, 但指定了 -Werror",
    "cause": "Der Code kompiliert, aber das Projekt verbietet Warnungen (-Werror), und der Compiler hat welche gemeldet. Sie stehen als [WARNING] weiter oben im Log.",
    "cause_en": "The code compiles, but the project forbids warnings (-Werror) and the compiler reported some. They are further up in the log as [WARNING].",
    "fix": "Die gemeldeten Warnungen beheben oder gezielt mit @SuppressWarnings bzw. -Xlint:-<name> ausnehmen",
    "fix_en": "Fix the reported warnings, or exempt them with @SuppressWarnings or -Xlint:-<name>"
   }
  ]
 },
 {
  "id": "javadoc-error",
  "number": 20,
  "category": "Javadoc-Fehler",
  "category_en": "Javadoc error",
  "priority": 18,
  "confidence": "certain",
  "cause": "Das Javadoc-Plugin konnte die Dokumentation nicht erzeugen.",
  "cause_en": "The Javadoc plugin could not generate the documentation.",
  "patterns": [
   {
    "regex": "Unable to find javadoc command",
    "cause": "Das Javadoc-Plugin findet das Programm javadoc nicht: JAVA_HOME ist nicht gesetzt oder zeigt auf eine JRE statt auf ein JDK.",
    "cause_en": "The Javadoc plugin does not find the javadoc program: JAVA_HOME is not set or points to a JRE instead of a JDK.",
    "fix": "JAVA_HOME auf ein JDK setzen",
    "fix_en": "Point JAVA_HOME to a JDK"
   },
   {
    "regex": "\\.java:\\d{1,9}: (?:error|Fehler|エラー|错误): (?<message>\\S.*?)\\s*$",
    "cause": "Javadoc bricht an einem fehlerhaften Kommentar ab ({sourcePlace|Datei unbekannt}): {message}",
    "cause_en": "Javadoc stops at a faulty comment ({sourcePlace|file unknown}): {message}"
   },
   {
    "regex": "MavenReportException: Error while (?:generating|creating) (?:Javadoc|archive)"
   },
   {
    "regex": "An error has occurred in Java[Dd]ocs? report generation"
   }
  ],
  "fix": "Kommentar korrigieren oder die strenge Prüfung mit <doclint>none</doclint> im maven-javadoc-plugin abschalten",
  "fix_en": "Correct the comment, or turn off the strict check with <doclint>none</doclint> in the maven-javadoc-plugin"
 },
 {
  "id": "quality-gate",
  "number": 21,
  "category": "Qualitätsprüfung nicht bestanden",
  "category_en": "Quality check not passed",
  "priority": 16,
  "confidence": "certain",
  "patterns": [
   {
    "regex": "You have (?<count>\\d+) Checkstyle violations?|There (?:is|are) (?<errors>\\d+) errors? reported by Checkstyle",
    "cause": "Checkstyle meldet Verstöße gegen die Regeln des Projekts ({count,errors|Anzahl im Log}). Die Stellen stehen weiter oben im Log.",
    "cause_en": "Checkstyle reports violations of the project's rules ({count,errors|count in the log}). The places are further up in the log.",
    "fix": "Die gemeldeten Stellen korrigieren; Übersicht: target/checkstyle-result.xml",
    "fix_en": "Correct the reported places; overview: target/checkstyle-result.xml"
   },
   {
    "regex": "The following files had format violations|spotless:apply' to fix these violations",
    "cause": "Spotless findet Dateien, die nicht nach den Regeln des Projekts formatiert sind.",
    "cause_en": "Spotless finds files that are not formatted according to the project's rules.",
    "fix": "mvn spotless:apply ausführen und die Änderungen committen",
    "fix_en": "Run mvn spotless:apply and commit the changes"
   },
   {
    "regex": "Coverage checks have not been met",
    "cause": "Die Testabdeckung liegt unter der Schwelle, die das Projekt in JaCoCo verlangt. Die verletzte Regel steht als [WARNING] weiter oben im Log.",
    "cause_en": "Test coverage is below the threshold the project requires in JaCoCo. The violated rule is further up in the log as [WARNING].",
    "fix": "Fehlende Tests ergänzen; welche Zeilen fehlen, zeigt target/site/jacoco/index.html (jacoco:report)",
    "fix_en": "Add the missing tests; target/site/jacoco/index.html (jacoco:report) shows which lines are missing"
   },
   {
    "regex": "Too many files with unapproved license: (?<count>\\d+)",
    "cause": "Apache RAT findet Dateien ohne zugelassenen Lizenzkopf ({count}). Oft sind es erzeugte oder neue Dateien, die in den Ausnahmen fehlen.",
    "cause_en": "Apache RAT finds files without an approved license header ({count}). Often these are generated or new files missing from the exclusions.",
    "fix": "Dateien in target/rat.txt nachsehen, Lizenzkopf ergänzen oder unter <excludes> ausnehmen",
    "fix_en": "Look up the files in target/rat.txt, add the license header or exempt them under <excludes>"
   },
   {
    "regex": "Some files do not have the expected license header",
    "cause": "Dateien haben nicht den Lizenzkopf, den das license-maven-plugin verlangt.",
    "cause_en": "Files lack the license header that the license-maven-plugin requires.",
    "fix": "mvn license:format ausführen und die Änderungen committen",
    "fix_en": "Run mvn license:format and commit the changes"
   },
   {
    "regex": "PMD \\S+ has found (?<count>\\d+) violations?|You have (?<errors>\\d+) (?:PMD|CPD) (?:violation|duplicat)",
    "cause": "PMD meldet Verstöße gegen die Regeln des Projekts ({count,errors|Anzahl im Log}).",
    "cause_en": "PMD reports violations of the project's rules ({count,errors|count in the log}).",
    "fix": "Die Stellen in target/pmd.xml bzw. target/cpd.xml korrigieren",
    "fix_en": "Correct the places listed in target/pmd.xml or target/cpd.xml"
   },
   {
    "regex": "failed with (?<count>\\d+) bugs? and \\d+ errors?",
    "cause": "SpotBugs meldet mögliche Fehler im Code ({count}).",
    "cause_en": "SpotBugs reports possible bugs in the code ({count}).",
    "fix": "mvn spotbugs:gui zeigt die Fundstellen",
    "fix_en": "mvn spotbugs:gui shows the places"
   },
   {
    "regex": "dependency-lock-maven-plugin:\\S+ .*Dependencies differ",
    "cause": "Die aufgelösten Dependencies weichen von der Lock-Datei des dependency-lock-maven-plugin ab.",
    "cause_en": "The resolved dependencies differ from the lock file of the dependency-lock-maven-plugin.",
    "fix": "War die Änderung gewollt: mvn se.vandmo:dependency-lock-maven-plugin:lock ausführen und die Lock-Datei committen",
    "fix_en": "If the change was intended: run mvn se.vandmo:dependency-lock-maven-plugin:lock and commit the lock file"
   }
  ]
 },
 {
  "id": "no-tests-matched",
  "number": 24,
  "category": "Kein Test passt zum Muster",
  "category_en": "No test matches the pattern",
  "priority": 14,
  "confidence": "certain",
  "cause": "Es lief kein einziger Test, obwohl mit -Dtest oder -Dit.test einer gewählt war. Bei mehreren Modulen reicht dafür eines, das diesen Test nicht hat.",
  "cause_en": "Not a single test ran although one was selected with -Dtest or -Dit.test. With several modules, one that does not have this test is enough.",
  "patterns": [
   {
    "regex": "No tests matching pattern \"?(?<pattern>[^\"]+?)\"? were executed",
    "cause": "Kein Test passt zum Muster {pattern} aus -Dtest bzw. -Dit.test. Bei mehreren Modulen reicht dafür eines, das diesen Test nicht hat.",
    "cause_en": "No test matches the pattern {pattern} of -Dtest or -Dit.test. With several modules, one that does not have this test is enough."
   },
   {
    "regex": "No tests were executed!"
   }
  ],
  "extract": [
   "Set -D(?<property>[\\w.]{1,80})=false to ignore"
  ],
  "fix": "Module ohne passenden Test übergehen (oder den Namen prüfen und mit -pl nur das richtige Modul bauen)",
  "fix_en": "Skip modules without a matching test (or check the name and build only the right module with -pl)"
 },
 {
  "id": "test-failures",
  "number": 13,
  "category": "Tests fehlgeschlagen",
  "category_en": "Tests failed",
  "priority": 10,
  "confidence": "certain",
  "cause": "Tests sind fehlgeschlagen – das ist ein Testergebnis, kein Problem mit Maven oder Dependencies.",
  "cause_en": "Tests failed – that is a test result, not a problem with Maven or dependencies.",
  "patterns": [
   {
    "regex": "There was an error in the forked process: (?:null|(?<detail>\\S.*))$",
    "cause": "Die Test-JVM hat den Lauf abgebrochen, bevor alle Tests fertig waren: {detail|ohne Meldung}",
    "cause_en": "The test JVM aborted the run before all tests were done: {detail|no message}",
    "confidence": "likely",
    "fix": "Den Stacktrace in target/surefire-reports/*.dumpstream lesen: Meist scheitert ein TestNG- oder JUnit-Listener oder die Vorbereitung der Tests",
    "fix_en": "Read the stack trace in target/surefire-reports/*.dumpstream: usually a TestNG or JUnit listener or the test setup fails"
   },
   {
    "regex": "There are test failures"
   },
   {
    "regex": "There were test failures"
   },
   {
    "regex": "Tests run: \\d+, Failures: (?<failures>[1-9]\\d*)"
   },
   {
    "regex": "Tests run: \\d+, Failures: \\d+, Errors: (?<errors>[1-9]\\d*)"
   }
  ],
  "fix": "Fehlgeschlagene Tests in target/surefire-reports ansehen",
  "fix_en": "Look at the failed tests in target/surefire-reports"
 }
];
