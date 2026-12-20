# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei dokumentiert.
Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
und die Versionierung folgt [Semantic Versioning](https://semver.org/lang/de/).

Ältere Versionen (vor 1.6.0) stehen im [Changelog-Archiv](docs/changelog-archive.md).

## [Unreleased]

## [1.7.7] - 2026-12-20

### Sicherheit

- Passwort ändern: Falsche Eingaben des aktuellen Passworts sind jetzt auf fünf Versuche in 15 Minuten je Admin-Sitzung begrenzt.

## [1.7.6] - 2026-12-20

### Sicherheit

- Login-Sperre: Versuche werden jetzt vor der Passwortprüfung gezählt. Vorher konnten gleichzeitig gesendete Anfragen die Grenze von fünf Versuchen umgehen.
- SSO: Viele offene Anmeldungen einer einzelnen Adresse blockieren die Anmeldung anderer nicht mehr.

### Behoben

- FRITZ!Box-Scan: Gerätenamen mit XML-Zeichen wie `&` werden nicht mehr doppelt dekodiert.

## [1.7.5] - 2026-12-20

### Sicherheit

- Abhängigkeiten aktualisiert: `react-router`/`react-router-dom` auf 7.18.8 (Prototype Pollution im turbo-stream-Deserializer, GHSA-qhgm-jj2j-75wj), `cross-spawn` (nur Entwicklung) auf 7.1.2; außerdem Patch-/Minor-Updates u. a. für TypeScript (7.1), vite, vitest, openid-client, gridstack, i18next, lucide-react und oxlint.

## [1.7.4] - 2026-11-26

### Sicherheit

- LXC-Update: Der Build (vite, tsc, esbuild) läuft nicht mehr als root, sondern als Dienstbenutzer in einer separaten Kopie ohne Laufzeitdaten. root übernimmt danach nur die Build-Ergebnisse; Skripte und `.git` stammen weiterhin unverändert aus der Quelle.
- Öffentliches `GET /api/update` liefert ohne Admin-Sitzung nur noch Version, Status und Fortschritt; Release-Details, Fehlertexte und Prüfzeitpunkte sehen nur Admins.
- Öffentliche Statusprüfungen (`/api/statuses`, `/api/status`) geben keine rohen Fehlermeldungen mehr aus, die interne Adressen, Ports oder TLS-Details verraten konnten.
- Eingebettete Dashboards laufen in einem `sandbox`-Iframe; Dashboards auf einem anderen Host oder Port können die Portalseite nicht mehr umleiten.
- Der Server warnt einmalig im Log, wenn er hinter einem Proxy ohne `TRUST_PROXY` läuft; die Login-Sperre gilt dann für alle Besucher gemeinsam.
- Fehlerhaft kodierte Cookies anderer Anwendungen auf derselben Domain führen nicht mehr zu Serverfehlern.
- Hinweis: Das LXC-Update benötigt während des Builds kurzzeitig zusätzlichen Speicherplatz für eine Kopie der Abhängigkeiten.
- `.dockerignore` schließt weitere Laufzeitdaten (`devices-dashboard.json`, `update-status.json`, Logs), `.env`-Dateien und lokale Notizen aus lokal gebauten Images aus.

## [1.7.3] - 2026-11-26

### Sicherheit

- App-Adressen (Domain und lokale Adresse) akzeptieren nur noch `http://`- und `https://`-URLs. Bisher konnten über das Admin-Formular oder einen Konfigurationsimport `javascript:`-Links gespeichert werden; die Content-Security-Policy verhinderte die Ausführung im Produktivbetrieb, die Portalseite rendert solche Adressen jetzt aber gar nicht mehr. Ältere Einträge ohne Schema werden beim Laden zu `http://…` ergänzt.

## [1.7.2] - 2026-10-26

### Geändert

- Abhängigkeiten aktualisiert, u. a. react 19.3.1, i18next 26.5, react-i18next 17.1, lucide-react 1.61, vite 8.3.5 und vitest 5.0.5.

### Sicherheit

- `body-parser` 2.4.0 (Denial of Service durch Bytes nach einem komprimierten Request-Body) und `zod` 4.6.7 (Speichererschöpfung bei sehr großen Collections) auf behobene Versionen aktualisiert.
- `shell-quote` 1.12.0 (Command Injection in `quote()`, nur Entwicklungsabhängigkeit über `concurrently`) auf behobene Version aktualisiert.

## [1.7.1] - 2026-10-09

### Geändert

- Dependabot ist abgeschaltet; Abhängigkeiten werden lokal aktualisiert (siehe `docs/development.md`).
- Abhängigkeiten aktualisiert, u. a. express 5.3, react 19.3, lucide-react 1.54 und oxlint 1.87.

### Sicherheit

- `compression` 1.8.2 (Denial of Service durch Speicherleck) und `proxy-addr` (IP-Spoofing über IPv4-mapped IPv6) auf behobene Versionen aktualisiert.

## [1.7.0] - 2026-10-04

### Hinzugefügt

- Pro App lässt sich festlegen, dass bei der Statusprüfung Zertifikatsfehler (selbstsignierte Zertifikate) ignoriert werden. Das gilt je Domain bzw. lokaler Adresse und ersetzt die globale Variable `ALLOW_INSECURE_TLS` für die meisten Fälle.

### Geändert

- Abhängigkeiten aktualisiert, u. a. gridstack 14 (die Option `float: true` des Geräte-Rasters heißt dort `mode: "float"`), vite 8.3, vitest 5.0.3, zod 4.6 und jsdom 30.
- Der Server beendet sich bei `SIGTERM`/`SIGINT` geordnet (laufende Anfragen werden abgeschlossen, Timeout 10 s).
- Geräte-Scan in kleinere Module aufgeteilt (`services/scan/`), Verhalten unverändert.
- LXC-Installation und -Update sowie `update-docker.sh` verwenden den neuesten stabilen Release statt des Stands von `main`; Vorabversionen werden ignoriert und eine neuere installierte Version wird nie ersetzt. Der Kanal `branch` (`UPDATE_CHANNEL=branch`) bleibt für die Entwicklung möglich.
- Docker-Images erhalten zusätzlich die Tags `X.Y.Z` und `X.Y` (bisher `vX.Y.Z` und `latest`). Nur stabile Tags `vX.Y.Z` lösen Release und Image aus.
- Der GitHub-Release-Text stammt aus dem Changelog. Vor dem Veröffentlichen prüft die Pipeline Tag, Versionen in den `package.json`, Changelog-Eintrag und eine erfolgreiche CI für den getaggten Commit.
- Ältere Changelog-Einträge (vor 1.6.0) sind je Minor-Version zusammengefasst nach `docs/changelog-archive.md` verschoben.
- CI prüft zusätzlich die Test-Typen, produktive Abhängigkeiten per `npm audit` und baut das Docker-Image; Dependabot ist eingerichtet.
- Neue Tests für Anmeldung, CSRF, Sperre nach Fehlversuchen, Passwortwechsel, Subnetz-Prüfung und die TLS-Option pro App.

### Sicherheit

- Das Admin-Passwort wird als scrypt-Hash gespeichert. Bestehende Klartext-Dateien werden bei der nächsten erfolgreichen Anmeldung automatisch umgestellt. Ein Downgrade auf eine ältere Version ist danach nur mit gesetztem `ADMIN_PASSWORD` möglich.
- Die öffentliche Konfiguration (`/api/config`) enthält keine Admin-Einstellungen (Log-Richtlinie) mehr; der vollständige Export läuft über `/api/config/admin`.
- Bei der Passwort-Anmeldung wird eine bestehende Sitzung verworfen.

## [1.6.2] - 2026-09-19

### Behoben

- Bei fehlgeschlagenen Versionsprüfungen zeigt das Portal nur die installierte Version statt einer Fehlermeldung oder eines veralteten Aktualitätsstatus.

### Geändert

- Zeitlimit der GitHub-Versionsprüfung von 5 auf 15 Sekunden erhöht.
- Fehlerdiagnose im Portal-Service-Log um HTTP-Status, GitHub-Request-ID, Rate-Limit-Angaben, Netzwerkfehlercode und nächsten Prüfzeitpunkt ergänzt.
- Betriebsdokumentation und Regressionstests für Versionsanzeige und Fehlerprotokollierung ergänzt.

## [1.6.1] - 2026-09-16

### Behoben

- Beim Hinzufügen von Apps werden fehlende Namen und API-Fehler sichtbar angezeigt; Eingaben bleiben bei fehlgeschlagenem Speichern erhalten.
- Mehrfachklicks während des Speicherns werden verhindert.

### Geändert

- Domain und lokale IP erhalten beim Hinzufügen und Bearbeiten eine Auswahl zwischen HTTPS und HTTP. Standard ist HTTPS für Domains und HTTP für lokale IPs.
- Vollständig eingefügte URLs übernehmen ihr Protokoll automatisch; Ports und Pfade bleiben erhalten.
- Regressionstests für App-Erstellung, Protokollauswahl und Fehlermeldungen ergänzt.

## [1.6.0] - 2026-09-15

### Behoben

- Fehlgeschlagene Update-Prüfungen blockieren automatische Versuche nicht mehr für den gesamten Tag. Nach der Wartefrist kann der nächste öffentliche Abruf erneut prüfen.
- Das letzte erfolgreiche Release-Ergebnis bleibt bei temporären GitHub-Fehlern erhalten.

### Geändert

- Persistenter Update-Cache mit ETag-Revalidierung, gemeinsamen parallelen Prüfungen und Hintergrundaktualisierung.
- GitHub-Wartefristen und eine persistente Mindestpause begrenzen automatische und manuelle Anfragen.
- Portal und Adminbereich zeigen laufende Hintergrundprüfungen und fehlgeschlagene Aktualisierungen an; der Admin-Prüfbutton berücksichtigt die Wartefrist.
- Docker Compose lädt zusätzliche Einstellungen direkt aus einer optionalen .env-Datei.
- Regressionstests für Cache-Wiederherstellung, Wiederholungen und begrenzte Statusabfragen ergänzt.
