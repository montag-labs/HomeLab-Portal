# Betrieb

## Updateprüfung

Das Portal vergleicht die installierte Version mit dem neuesten stabilen GitHub-Release. Erfolgreiche Ergebnisse werden bis zum nächsten Kalendertag zwischengespeichert; ein nicht erreichbares GitHub blockiert den Portalbetrieb nicht.

- **LXC:** Ein Update kann nach Admin-Anmeldung direkt angestoßen werden. Session und CSRF-Token schützen die Anfrage; die eigentliche Installation übernimmt ein root-eigener systemd-Service.
- **Docker:** Die Oberfläche zeigt Version und Release-Link. Das Update wird auf dem Host mit [update-docker.sh](../scripts/update-docker.sh) oder Docker Compose ausgeführt.

Details stehen in den Anleitungen für [Docker](docker.md) und [LXC](lxc.md).

Fehlgeschlagene Prüfungen werden auf der Portalseite ausgeblendet; dort bleibt nur die installierte Version sichtbar. Details bleiben im Admin-Bereich verfügbar. Die GitHub-Abfrage hat ein Zeitlimit von 15 Sekunden. Nach Fehlern wird frühestens nach einer Minute erneut geprüft; von GitHub vorgegebene längere Wartezeiten werden berücksichtigt.

Zur Diagnose im Admin-Bereich **Logs → Portal-Service** öffnen und nach `update-check` suchen. Neue Fehler enthalten HTTP-Status, verbleibendes API-Limit, GitHub-Request-ID, Netzwerkfehlercode (falls vorhanden), Zeitlimit und nächsten Prüfzeitpunkt. Beispielsweise deutet `ENOTFOUND` auf DNS-Probleme hin; `TIMEOUT` zeigt das erreichte Zeitlimit. HTTP 403/429 und die Rate-Limit-Angaben helfen bei der Einordnung von API-Sperren.

Bei älteren Versionen stehen die Fehler nur in der Prozessausgabe:

```bash
# LXC
journalctl -u homelab-portal --since "24 hours ago" --no-pager | grep -A 15 '\[update-check\]'

# Docker
docker compose logs --since 24h homelab-portal 2>&1 | grep -A 15 '\[update-check\]'
```

## Backups

Mindestens folgende Dateien sichern:

| Betrieb | Daten |
| --- | --- |
| Docker | `server/data` |
| LXC | `/opt/homelab-portal/server/data/config.json`, optional `oidc.json` und `/var/lib/homelab-portal/admin-password` |

Beispiel für LXC:

```bash
sudo install -d -m 700 /var/backups/homelab-portal
sudo cp -a /opt/homelab-portal/server/data/config.json \
  /var/backups/homelab-portal/config-$(date +%Y%m%d-%H%M%S).json
sudo cp -a /opt/homelab-portal/server/data/oidc.json \
  /var/backups/homelab-portal/oidc-$(date +%Y%m%d-%H%M%S).json
sudo cp -a /var/lib/homelab-portal/admin-password \
  /var/backups/homelab-portal/admin-password-$(date +%Y%m%d-%H%M%S)
```

Konfigurationsexporte aus dem Admin-Bereich enthalten weder Admin-Passwort noch OIDC-Konfiguration oder Client-Secret.

## Logs

Der Admin-Bereich zeigt nur Logquellen, die zum aktiven Betriebsmodus passen:

- LXC: Installation und LXC-Update
- Docker: Docker-Update
- Beide Betriebsmodi: Portal-Service, Healthcheck sowie Backup und Rollback

Damit werden Docker-Logs in einer LXC-Installation und LXC-Logs in einer Docker-Installation weder aufgelistet noch über die Log-API bereitgestellt.

Logs können angezeigt, heruntergeladen, als `.gz` archiviert und geleert werden. Pro Ansicht wird höchstens das letzte MiB gelesen.

Die Rotationsrichtlinie besteht aus Intervall (`day`, `week`, `month` oder `year`) und Anzahl aufzubewahrender Archive zwischen 0 und 100.

- LXC prüft die Rotation täglich mit `homelab-portal-log-rotation.timer`.
- Docker kann [rotate-logs.sh](../scripts/rotate-logs.sh) per Cron oder Host-Timer ausführen.

## Healthcheck

Der öffentliche Konfigurationsendpunkt eignet sich als einfacher Healthcheck:

```bash
curl --fail http://127.0.0.1:4000/api/config > /dev/null
```

Im LXC standardmäßig Port `80` verwenden. Docker Compose enthält bereits einen Container-Healthcheck.

## Reverse Proxy und HTTPS

Der öffentliche Portalbereich besitzt absichtlich keine Anmeldung; administrative API-Routen sind geschützt. Trotzdem sollten Infrastruktur-URLs und Statusinformationen nur in einem vertrauenswürdigen Netz oder über einen abgesicherten Reverse Proxy veröffentlicht werden.

Empfehlungen:

- HTTPS am Reverse Proxy terminieren.
- Nur bekannte Proxy-IP-Adressen dürfen das Backend erreichen.
- `TRUST_PROXY=true` ausschließlich hinter diesem Proxy setzen. Ohne diese Einstellung sieht der Server nur die Proxy-Adresse; die Sperre nach 5 fehlgeschlagenen Anmeldungen gilt dann für alle Nutzer gemeinsam, sodass jeder Besucher den Admin-Login für 15 Minuten sperren kann. Erhält der Server einen `X-Forwarded-For`-Header, ohne dass `TRUST_PROXY` gesetzt ist, schreibt er einmalig eine Warnung mit dem Präfix `[security]` ins Service-Log. Beim Passwortwechsel gilt zusätzlich eine eigene Grenze je Admin-Sitzung: Nach 5 falschen Eingaben des aktuellen Passworts ist der Wechsel für 15 Minuten gesperrt.
- `FORCE_SECURE_COOKIES=true` setzen, wenn ausschließlich HTTPS verwendet wird.
- Admin-Passwort mit mindestens 12 Zeichen verwenden.
- Admin-Sitzungen liegen nur im Arbeitsspeicher; nach einem Neustart oder Update ist eine neue Anmeldung nötig.
- Selbstsignierte Ziele pro App über „Zertifikatsfehler ignorieren“ freigeben. `ALLOW_INSECURE_TLS=true` gilt für alle Statuschecks und sollte nur in kontrollierten Netzen verwendet werden.

## Wiederherstellung

1. Dienst oder Container stoppen.
2. `config.json`, gegebenenfalls `oidc.json` und `admin-password` aus dem Backup wiederherstellen.
3. Dateieigentümer und Rechte kontrollieren.
4. Dienst starten.
5. `/api/config` und Admin-Anmeldung prüfen.

Bei Docker müssen die Dateien für UID/GID `1000:1000` schreibbar sein. Im LXC gehören Laufzeitdaten dem Benutzer `homelab-portal` beziehungsweise die Passwortdatei `root:homelab-portal`.
