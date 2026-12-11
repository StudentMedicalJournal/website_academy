# smj-academy.de

Website von SMJ - Student Medical Journal e.V. (SMJ Academy), gehostet über GitHub Pages unter https://smj-academy.de.

## Aufbau

Jede Seite hat eine eigene URL (z. B. `/archiv/`, `/ueber-uns/`). Die HTML-Dateien werden von `build.py` erzeugt.

| Ordner / Datei | Inhalt | Bearbeiten? |
|---|---|---|
| `_data/site.yaml` | Seitenliste mit Titel, Beschreibung, URL | ja |
| `_data/jsonld_*.json` | Google-Daten für Organisation und aktuelles Event | ja |
| `_src/pages/` | Inhalt jeder Seite | ja |
| `_src/partials/` | Header, Footer, Platzhalterseite | selten |
| `_src/layouts/base.html` | Grundgerüst jeder Seite (Kopfbereich, Schriften, Skript) | selten |
| `assets/` | CSS, Schriften, Bilder, JavaScript | ja (Bilder) |
| `index.html`, `*/index.html`, `404.html`, `sitemap.xml` | **erzeugt**, nicht direkt bearbeiten | nein |
| `CNAME`, Favicons, `og-image.png`, `robots.txt` | fest | nein |

## Ändern und veröffentlichen

1. Inhalte in `_data/` oder `_src/` ändern, Bilder in `assets/img/` ablegen.
2. `pip install jinja2 pyyaml` (einmalig), dann `python3 build.py`.
3. Lokal prüfen: `python3 -m http.server` und http://localhost:8000 öffnen.
4. Alles committen und pushen (inklusive der erzeugten Dateien).

Alte Links wie `https://smj-academy.de/#page-impressum` leitet die Startseite automatisch auf die neuen Adressen um.

Keine `.nojekyll`-Datei anlegen: GitHub Pages veröffentlicht dann die Ordner `_data/` und `_src/` nicht.
