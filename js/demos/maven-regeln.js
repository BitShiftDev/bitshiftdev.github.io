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
    "regex": "status code: (?<status>40[13])"
   },
   {
    "regex": "reason phrase: (?:Unauthorized|Forbidden) \\((?<status>40[13])\\)"
   },
   {
    "regex": "Authentication failed for (?<repoUrl>\\S+?),? status: (?<status>40[13])"
   },
   {
    "regex": "Not authorized"
   },
   {
    "regex": "Return code is: (?<status>40[13])"
   },
   {
    "regex": "\\b(?<status>40[13]) (?:Unauthorized|Forbidden)\\b"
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
   }
  ]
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
  "fix": "POM korrigieren",
  "fix_en": "Fix the POM"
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
    "regex": "invalid target release: (?<required>[\\d.]+)"
   },
   {
    "regex": "release version (?<required>\\d+) not supported"
   },
   {
    "regex": "invalid source release: (?<required>[\\d.]+)"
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
    "regex": "(?:Source|Target) option (?<required>\\d+) is no longer supported",
    "cause": "Das JDK des Maven-Laufs (Java {runner|neu}) kann Java {required} nicht mehr als Ziel erzeugen; das Projekt muss ein höheres Release setzen.",
    "cause_en": "The JDK of the Maven run (Java {runner|new}) can no longer produce Java {required} as a target; the project has to set a higher release.",
    "confidence": "certain"
   },
   {
    "regex": "Cannot find matching toolchain definitions",
    "cause": "Das Projekt verlangt per Toolchains ein bestimmtes JDK, in ~/.m2/toolchains.xml ist aber keins passend eingetragen.",
    "cause_en": "The project requires a specific JDK via toolchains, but ~/.m2/toolchains.xml has no matching entry.",
    "confidence": "certain",
    "fix": "Passendes JDK in ~/.m2/toolchains.xml eintragen",
    "fix_en": "Add a matching JDK to ~/.m2/toolchains.xml"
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
    "regex": "The forked VM terminated without properly saying goodbye",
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
    "regex": "ClassNotFoundException: (?<class>[\\w.$]+)"
   }
  ],
  "fix": "Gewinnende Version prüfen und pinnen",
  "fix_en": "Check and pin the winning version"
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
    "regex": "(?:(?<!process )cannot access |Kein Zugriff auf |无法访问)(?<class>[\\w.$]+)",
    "cause": "Der Compiler kann {class} nicht laden – fehlende oder unpassende Dependency.",
    "cause_en": "The compiler cannot load {class} – a missing or mismatching dependency."
   },
   {
    "regex": "(?<class>[\\w.$]+)にアクセスできません",
    "cause": "Der Compiler kann {class} nicht laden – fehlende oder unpassende Dependency.",
    "cause_en": "The compiler cannot load {class} – a missing or mismatching dependency."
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
  "fix": "Mit -U neu bauen (Update erzwingen)",
  "fix_en": "Rebuild with -U (force update)"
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
