# scopera-website

Website www.scopera.ai. Astro, statisch, GitHub Pages. **Jeder Push auf `main` geht live.** Das Repo ist öffentlich.

## Befehle

- `npm run dev`: lokale Vorschau
- `npm run build`: Inhaltsprüfung, Build, Prüfung des Ergebnisses (`scripts/check-content.mjs`, `scripts/check-dist.mjs`)
- `npm run check`: Typprüfung (`astro check`)

Vor jedem Commit `npm run build` laufen lassen. Fehler der Prüfskripte beheben, nicht umgehen.

## Regeln für Texte

- Jede Änderung in **DE und EN**: `src/pages/de/` und `src/pages/en/`, `index.de.md` und `index.en.md`. EN ist die Übersetzung von DE.
- Schweizer Hochdeutsch, kein «ß».
- Keine Gedankenstriche (— und –) in `src/`. Stattdessen Punkt, Komma, Doppelpunkt oder Klammer.
- Du-Form. «Sie» nur für Dritte.
- Direkt, keine Superlative, keine Floskeln, kein «nicht X, sondern Y».
- Keine unbelegten Versprechen. Aussagen zum Produkt nur, wenn sie auf einer bestehenden Seite stehen oder der Auftrag sie liefert. Keine erfundenen Kunden, Zahlen oder Zitate.
- Titel, Description, Open Graph und strukturierte Daten passen zum Seiteninhalt.
- Keine Messwerte (Impressionen, Positionen, Nennungen) in Commits, Pull Requests oder Dateien. Sie stehen in SCOPERA.

## Wo was liegt

- `src/layouts/BaseLayout.astro`: Kopf (Canonical, hreflang, Open Graph), Navigation, Fuss
- `src/pages/{de,en}/`: feste Seiten, je Sprache eine Datei
- `src/content/insights/<slug>/`: Insights als `index.de.md` und `index.en.md` mit Titelbild. Darstellung in `src/components/InsightSeite.astro`
- `src/data/beispiele.ts`: Anwendungsfälle. Prompt und Schritte stammen aus der Plattform (`advanis-ai-paas`) und werden nur zusammen mit ihr geändert
- `src/pages/llms.txt.ts`: erzeugt `/llms.txt`. Insights und Anwendungsfälle kommen von selbst hinein, eine neue feste Seite wird dort eingetragen
- `src/config.ts`: veränderliche Werte (Signup-Adressen, Termin-Link)
- `worker/`: eigenes Projekt (Cloudflare Worker für Formular und Tracker)

## Nur auf ausdrücklichen Auftrag

- Rechtstexte (`terms`, `privacy`, `imprint`). Die Nutzungsbedingungen gehören zu einer Version der Plattform und ändern sich nur zusammen mit ihr.
- Editionen und Preise.
- `src/data/beispiele.ts` (siehe oben).
- Auf `main` pushen oder einen Pull Request mergen.

## Skills

- `insight-schreiben`: einen Insight-Artikel anlegen oder überarbeiten
- `sichtbarkeit`: wöchentlicher Ablauf der Sichtbarkeits-Routine (Lücken lesen, Entwurf als Pull Request, Massnahme in SCOPERA)
