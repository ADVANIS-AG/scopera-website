---
name: insight-schreiben
description: Einen Insight-Artikel für www.scopera.ai anlegen oder überarbeiten (src/content/insights). Verwenden bei «Insight», «Artikel», «Ratgeber», «Blogbeitrag» und in der Sichtbarkeits-Routine.
---

# Insight schreiben oder überarbeiten

Ein Insight ist ein kurzer Fachartikel für Menschen in Fachabteilungen und Geschäftsleitungen von Schweizer Unternehmen. Er beantwortet eine Frage, die diese Menschen wirklich stellen, und zeigt an einer Stelle, wie SCOPERA dabei hilft. Es gelten die Regeln aus `CLAUDE.md`.

## Vor dem Schreiben

1. **Eine Hauptfrage.** Der Artikel beantwortet genau eine Frage oder Suchanfrage. Prüfe, ob ein bestehender Insight sie schon behandelt (`grep -ril` über `src/content/insights`). Wenn ja: diesen überarbeiten, keinen zweiten schreiben.
2. **Belege sammeln.** Jede Aussage zum Produkt muss auf einer bestehenden Seite stehen (`src/pages/de/`, `src/data/beispiele.ts`, andere Insights). Erfahrungen aus Projekten nur aus dem Stoff, den der Auftrag mitgibt. Fehlt ein Beleg, die Aussage weglassen oder nachfragen. Nichts erfinden: keine Kunden, keine Zahlen, keine Zitate.
3. **Nennbarkeit.** Kunden nur beim Namen nennen, wenn der Stoff das ausdrücklich erlaubt. Sonst die Branche umschreiben («ein Schweizer Unternehmen der Sicherheitstechnik»).

## Dateien

Ein Ordner `src/content/insights/<slug>/` mit:

- `index.de.md` und `index.en.md` (immer beide)
- optional einem Titelbild im selben Ordner

Der Slug ist englisch, klein, mit Bindestrichen, und ändert sich nie mehr (er ist die Adresse).

```yaml
---
title: "Titel ohne Markennamen, höchstens 60 Zeichen"
description: "Ein bis zwei Sätze, 110 bis 160 Zeichen. Sagt, was die Leserin erfährt."
pubDate: 2026-12-01
updatedDate: 2026-12-15   # nur bei einer inhaltlichen Überarbeitung, in DE und EN gleich
cover: ./bildname.jpg      # nur wenn ein Bild vorliegt
coverAlt: "Was auf dem Bild zu sehen ist"
massnahme: SBM-12          # nur wenn der Artikel aus einer Massnahme entstand, in DE und EN gleich
---
```

- `pubDate` ist in DE und EN gleich und liegt auf einem Werktag, nicht in der Zukunft.
- **Titelbild:** nur mit einem Bild, das der Auftrag liefert oder das schon im Repo liegt und frei verwendbar ist. Ohne Bild `cover` und `coverAlt` weglassen, die Seite hat dafür ein eigenes Layout. Kein Bild aus dem Netz holen. Ein neues Bild braucht einen Eintrag bei den Bildnachweisen im `README.md`.

## Aufbau

- 200 bis 500 Wörter.
- Einstieg mit dem Problem aus Sicht der Leserin, zwei kurze Absätze, ohne Zwischentitel.
- Zwei bis vier Zwischentitel (`##`), sachlich formuliert.
- Aufzählungen im Muster `- **Begriff**: Satz.`
- Schluss mit dem Zwischentitel «Womit anfangen?» (EN: «Where to start?») und einem konkreten ersten Schritt.
- Null bis zwei interne Links als Pfad ab Wurzel (`/de/governance/`, in EN `/en/governance/`). Nur auf Seiten, die es gibt.
- Die Antwort auf die Hauptfrage steht früh und in einem Satz, den man allein zitieren kann. Suchmaschinen und KI-Assistenten übernehmen solche Sätze.

## Überarbeiten

- Die Adresse bleibt. Titel und Description dürfen sich ändern.
- `updatedDate` in beiden Sprachen auf heute setzen.
- Die Änderung muss den Artikel für die Hauptfrage besser machen: die Antwort früher und klarer, eine Lücke geschlossen, ein veralteter Stand berichtigt. Umformulieren ohne Gewinn ist keine Überarbeitung.

## Englisch

EN ist die Übersetzung von DE, mit gleichem Aufbau und gleichen Links (`/en/…`). Keine zusätzlichen Aussagen.

## Prüfen

```bash
npm run build
```

Die Inhaltsprüfung muss ohne Fehler durchlaufen. Für geänderte Artikel gelten auch die Längen von Titel und Description:

```bash
node scripts/check-content.mjs --streng src/content/insights/<slug>/index.de.md src/content/insights/<slug>/index.en.md
```

Danach die gebaute Seite in `dist/de/insights/<slug>/index.html` ansehen (`npm run preview`).
