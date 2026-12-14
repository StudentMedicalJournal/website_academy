"""Baut smj-academy.de aus _src/ (Vorlagen) und _data/ (Inhalte).
Aufruf: python3 build.py   ->  erzeugt index.html, <seite>/index.html, 404.html, sitemap.xml
Erzeugte Dateien nie direkt bearbeiten, sie werden beim naechsten Build ueberschrieben."""
import json, pathlib, datetime, yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined
R = pathlib.Path(__file__).parent
env = Environment(loader=FileSystemLoader(R / '_src'), autoescape=False, undefined=StrictUndefined, keep_trailing_newline=True)
site = yaml.safe_load((R / '_data/site.yaml').read_text())
events = yaml.safe_load((R / '_data/events.yaml').read_text())
ld = {k: json.dumps(json.loads((R / f'_data/jsonld_{k}.json').read_text()), ensure_ascii=False) for k in ('organization', 'event')}
today = datetime.date.today().isoformat()
built, sitemap = [], []
for page in site['pages']:
    html = env.get_template('layouts/base.html').render(site=site, page={'legacy_redirect': False, 'noindex': False, **page}, jsonld=[ld[k] for k in page.get('jsonld', [])], events=events)
    p = page['path']
    out = R / ('index.html' if p == '/' else p.strip('/') if p.endswith('.html') else p.strip('/') + '/index.html')
    out.parent.mkdir(parents=True, exist_ok=True); out.write_text(html)
    built.append(p)
    if not page.get('noindex'): sitemap.append(p)
for old, new in (site.get('redirects') or {}).items():
    out = R / old.strip('/') / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(f'<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Weiterleitung | SMJ Academy</title>'
        f'<meta name="robots" content="noindex"><link rel="canonical" href="{site["url"]}{new}">'
        f'<meta http-equiv="refresh" content="0; url={new}"><script>location.replace("{new}"+location.hash)</script></head>'
        f'<body><p>Diese Seite ist umgezogen: <a href="{new}">{site["url"]}{new}</a></p></body></html>\n')
    built.append(old + ' -> ' + new)
(R / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{site["url"]}{p}</loc><lastmod>{today}</lastmod></url>\n' for p in sitemap) + '</urlset>\n')
print('gebaut:', ', '.join(built)); print('sitemap:', ', '.join(sitemap))
