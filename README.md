# scopera.ai

Marketing-Webseite der Brand «SCOPERA» — Swiss Cognitive Operation Platform, Engineering, Robotics & Agentic (powered by ADVANIS AG). Astro, statischer Output.

## Entwicklung

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # statischer Output nach dist/
npm run preview    # dist/ lokal testen
npm run check      # Typ- und Template-Pruefung
```

## Vor dem Launch (Checkliste)

- [ ] `src/config.ts` befuellen: KONTAKT_EMAIL, BOOKING_URL, ADRESSE, UID, PLAUSIBLE_DOMAIN, WORKER_ENDPOINT, TURNSTILE_SITE_KEY
- [x] Domains scopera.ch / scopera.ai registriert, `base` in `astro.config.mjs` auf `/` zurueckgesetzt, `public/CNAME` (scopera.ai) angelegt
- [ ] DNS von scopera.ai auf GitHub Pages zeigen (siehe github.com/ADVANIS-AG/&lt;repo&gt;/settings/pages fuer die aktuellen Zielwerte), scopera.at noch registrieren falls gewuenscht
- [ ] Team-Nachnamen und Fotos auf /ueber-uns ergaenzen (`src/pages/ueber-uns.astro`)
- [ ] GL-Naming-Entscheid bestaetigt
- [ ] `worker/` deployen (siehe `worker/README.md`): KV-Namespace, CRM-Endpunkte und Secrets setzen, danach `WORKER_ENDPOINT` oben befuellen

## Struktur

- `src/config.ts` — alle veraenderlichen Werte an einer Stelle (Platzhalter bis Launch)
- `src/styles/global.css` — Design-Tokens (Loge: dunkel Standard, helle Variante per Umschalter) und Basisstile
- `src/layouts/BaseLayout.astro` — Head/SEO, Header/Nav, Footer
- `src/components/` — CtaBanner, SaeulenGrid, QuerschnittBaender, PaketGrid
- `src/pages/` — alle Routen; `src/content/insights/` — Blog-Artikel: ein Ordner pro Artikel mit `index.de.md` + `index.en.md` und optional einem Titelbild (z.B. `cover.jpg`, im Frontmatter als `cover: ./cover.jpg` referenzieren)
- `docs/superpowers/` — Design-Spec und Implementierungsplan
- `worker/` — eigenstaendiges Cloudflare-Worker-Projekt (Lead-Gateway: Tracking-Beacon, Kontaktformular, CRM-Anbindung), eigenes `package.json`/Deploy, siehe `worker/README.md`

## Auffindbarkeit (Suchmaschinen und KI-Suchen)

- **Anwendungsfälle** (`/de/use-cases/`, `/en/use-cases/`): sechs Beispiele aus [src/data/beispiele.ts](src/data/beispiele.ts), je mit eigener Seite. Es sind dieselben, mit denen die Bühne der Spielwiese einsteigt. Dort liest sie kein Crawler (Rahmen, im Browser gerendert), darum stehen sie hier als Text. Prompt und Schritte stammen aus der Plattform (`advanis-ai-paas`, `playground.stage.examples.*`): Wer ein Beispiel ändert oder ergänzt, zieht beide Repos nach.
- **Sprung in die Spielwiese:** `/de/playground/?example=<id>` reicht das Beispiel an den Rahmen weiter, die Bühne beginnt damit.
- **Strukturierte Daten:** `Organization` im BaseLayout, `SoftwareApplication` auf Produkt und Spielwiese, `HowTo` und `BreadcrumbList` je Anwendungsfall, `ItemList` in der Übersicht, `FAQPage` auf der FAQ.
- **Strukturierte Daten der Insights:** `Article` mit Bild, Änderungsdatum und Adresse aus [src/components/InsightSeite.astro](src/components/InsightSeite.astro). Wer einen Artikel inhaltlich überarbeitet, setzt `updatedDate` im Frontmatter. Das Datum geht auch als `lastmod` in die Sitemap.
- **`/llms.txt`** fasst die Seite für KI-Crawler zusammen (Englisch) und entsteht beim Build aus [src/pages/llms.txt.ts](src/pages/llms.txt.ts). Anwendungsfälle und Insights kommen von selbst hinein. Eine neue feste Seite gehört dort in einen der Abschnitte.
- Die Spielwiese selbst (`playground.scopera.ai`) verweist per Canonical auf die Spielwiese-Seite hier.

## Bewegung und 3D

- **Sitewide** ([src/scripts/motion.ts](src/scripts/motion.ts)): Lenis glättet das Scrollen, Überschriften und Karten blenden beim Erscheinen ein, die KlangLinie zeichnet sich. Bei `prefers-reduced-motion` passiert nichts davon.
- **Startseite** ([BuehneHero.astro](src/components/BuehneHero.astro), [StufenAkte.astro](src/components/StufenAkte.astro), Szene in `src/scripts/buehne/`): Der Vorhang öffnet sich auf eine Partitur. Die Notenlinien stehen für die bewährten Prozesse, die Lichtnoten für AI. Danach fährt die Kamera pro Stufe zur passenden Notengruppe.
- **/product und /partner** ([LichtNetz.astro](src/components/LichtNetz.astro)): Plattform-Grafiken als Lichtnetz. Die bisherigen SVG-Grafiken stecken im Slot und bleiben der Fallback.
- **Fallback-Regeln:** Ohne WebGL, bei `prefers-reduced-motion` oder `navigator.deviceMemory < 4` bleiben statische Grafiken stehen (SVG-Poster, StufenBand, SVG-Grafiken). Text liegt immer als HTML vor, nie im Canvas.
- **Farben** kommen zur Laufzeit aus den CSS-Tokens, die Szenen folgen dem Theme-Umschalter. Text über bewegtem Hintergrund steht immer auf einem Verlauf aus `--ground`. Für kleine goldene Schrift `--accent-text` verwenden (erfüllt WCAG AA in beiden Themes).
- **Budget:** GSAP und Lenis sitewide rund 50 kB gzip. three.js und die Szenen (rund 135 kB gzip) laden erst nach dem ersten Rendern bzw. wenn die Grafik in die Nähe des Viewports kommt. Gerendert wird nur, solange die Fläche sichtbar ist.
- Alles ist über npm gebündelt, darum braucht die CSP keine zusätzlichen Quellen.

## Bildnachweise

Alle Fotos via Unsplash (Unsplash-Lizenz: kommerzielle Nutzung erlaubt, keine Attribution noetig — Nennung als Geste):

- `hero-start.jpg` — Shinzan Murray (unsplash.com/photos/wTZPNaMhakk)
- `hero-leistungen.jpg` — Robert Katzki (unsplash.com/photos/8J3TaXShe-s)
- `hero-plattform.jpg` (Seite `/produkt`) — Lucas Alexander (unsplash.com/photos/njaQKSM365I)
- `hero-pakete.jpg` — Valentin Karisch (unsplash.com/photos/igNLOmbJBhg)
- `hero-insights.jpg` — Arindam Mahanta (unsplash.com/photos/VEOk8qUl9DU)
- `hero-ueber-uns.jpg` — Manuel Nägeli (unsplash.com/photos/7CcPLtywRso)
- `hero-kontakt.jpg` — Aurora Song (unsplash.com/photos/TZP_LpztcQE)
- `leistungen-assessment.jpg` — Josh Hild (unsplash.com/photos/f_ok0989Jng)
- `leistungen-readiness.jpg` — Beth Rufener (unsplash.com/photos/OgqntOgPUP4)
- `leistungen-workshop.jpg` — Larisa Birta (unsplash.com/photos/slbOcNlWNHA)
- `leistungen-vibe.jpg` — Jens Thekkeveettil (unsplash.com/photos/dBWvUqBoOU8)
- `hero-partner.jpg` (Seite `/partner`) — Aurora Song (unsplash.com/photos/xY8k70slet0)
- `hero-governance.jpg` (Seite `/governance`) — Miguel Alcântara (unsplash.com/photos/v1w415C_HWs)
- `ueber-uns-chor.jpg` (Seite `/about`, Gesangsszene) — Green Liu (unsplash.com/photos/ZaZcvU_WuF8)
- `photo-1633991810204-8f75dafdd324.avif` (Insight "Wo ist das Gerät?") — Sidney Pearce (unsplash.com/photos/4Qv1wRxondk)
- `kundendaten-dashboard.jpg` (Insight "Bereit vor jedem Kundenbesuch") — Bluestonex (unsplash.com/photos/Es33oEXaRrE)
- `team-chat-ki.jpg` (Insight "Erst fragen, dann bauen") — John (unsplash.com/photos/2FPjlAyMQTA)
- `massschneiderung.jpg` (Insight "Warum sich massgeschneiderte Apps...") — Pina Messina (unsplash.com/photos/qQKv7r1BaRw)
- `dreieck-lineal.jpg` (Insight "Gut, schnell, günstig") — KC Shum (unsplash.com/photos/hZej0jWoF8g)
- `portal-tuer.jpg` (Insight "Kundschaft einbinden") — Greg Rosenke (unsplash.com/photos/1dnMXxhJT_g)
- `whatsapp-nachricht.jpg` (Insight "WhatsApp im Kundenkontakt") — Jakub Żerdzicki (unsplash.com/photos/zVraN8Nnc4c)
- `skizze-prozess.jpg` (Insight "Von der Idee zur laufenden App") — Daniel McCullough (unsplash.com/photos/-FPFq_trr2Y)
- `rohbau-aufmass.jpg` (Insight "Aufmass per Scan") — Oceane Picq (unsplash.com/photos/QKHc27ij_K0)
- `geraete-holztisch.jpg` (Insight "Eine App für alle Geräte") — Andy Illarionov (unsplash.com/photos/-WW8jBak7bo)
- `planer-fristen.jpg` (Insight "Was gilt für uns?") — Eric Rothermel (unsplash.com/photos/FoKO4DpXamQ)
- `besprechungsraum.jpg` (Insight "Probezeit ohne Bauchgefühl") — Mateusz Zatorski (unsplash.com/photos/wN9oyogyjQc)
- `gemeinsam-am-tisch.jpg` (Insight "Warum ein Chatfenster noch keine Anwendung ist") — Koda Bookkeeping (unsplash.com/photos/EwmBLsCDIgo)
- `karteikasten.jpg` (Insight "Dreimal dieselbe Firma") — Daniel Forsman (unsplash.com/photos/Ph4ZJrwf4x8)
- `notizheft-kaffee.jpg` (Insight "Erst privat fragen, dann im Team teilen") — M. İkbal K (unsplash.com/photos/NEo3Y06oH9c)
- `grundriss.jpg` (Insight "Erst der Bauplan, dann die Änderung") — Lucas Kepner (unsplash.com/photos/Yn8D5B8C-eY)
- `besprechungstisch.jpg` (Insight "Eine KI im Gruppenchat, die weiss, wer mitliest") — Babak Eshaghian (unsplash.com/photos/WhvhZBkK5Y8)
- `tischkalender.jpg` (Insight "Outlook anbinden, ohne Mails zu kopieren") — Swello (unsplash.com/photos/rjEyCqESNTk)
- `nummerierte-faecher.jpg` (Insight "Auskunft, Löschung, Fristen") — Andre Bernier (unsplash.com/photos/VxcDRAODjJI)
- `schluesselbund.jpg` (Insight "Die ersten Tage entscheiden") — Jakub Żerdzicki (unsplash.com/photos/Ebj87ehFNNU)
- `gitter-schloss.jpg` (Insight "Wer darf die KI was?") — Masaaki Komori (unsplash.com/photos/_we0BQQewBo)
- `motor-stop.jpg` (Insight "Wenn Automationen scheitern") — Hans Westbeek (unsplash.com/photos/Po6upO2VQig)
- `dirigent.jpg` (Insight "Einer führt, zwei arbeiten") — DM David (unsplash.com/photos/mqqcU42QOwU)
- `hobelbank.jpg` (Insight "Mit eigener KI bauen") — HENG YIN (unsplash.com/photos/KKY0GrQPqVo)

SVG-Grafiken (KlangLinie, NetzGrafik, PfadGrafik, `src/components/icons/*`) sind Eigenentwicklungen im Brand-Stil.

## Sicherheit

Security-Header, CSP und die offene Aufgabe "Enforce HTTPS" sind in
[`docs/security-headers.md`](docs/security-headers.md) dokumentiert. Wichtig: Wird ein neuer
externer Dienst eingebunden, muss die CSP in `src/layouts/BaseLayout.astro` ergaenzt werden,
sonst blockiert der Browser ihn stillschweigend.

## Konventionen

Schweizer Hochdeutsch, kein «ß», keine em-Dashes in `src/`. Tonalitaet nach ADVANIS-Styleguide: direkt, keine Superlative, keine Floskeln. Die vollständigen Regeln stehen in [CLAUDE.md](CLAUDE.md), das Muster für Insights in [.claude/skills/insight-schreiben/SKILL.md](.claude/skills/insight-schreiben/SKILL.md).

## Prüfungen

`npm run build` prüft vor und nach dem Build und bricht bei einem Fehler ab. Das gilt auch für den Deploy.

- [scripts/check-content.mjs](scripts/check-content.mjs): kein «ß» im Quelltext, keine Gedankenstriche in den Inhalten, jeder Insight in DE und EN mit vollständigem Frontmatter und gleichem Datum. Längen von Titel und Description sind im Bestand Warnungen.
- [scripts/check-dist.mjs](scripts/check-dist.mjs): interne Links führen zu vorhandenen Seiten, jede Seite hat ihr Gegenstück in der anderen Sprache, strukturierte Daten sind lesbar, `llms.txt` nennt jede englische Seite.
- [scripts/check-seo-pr.mjs](scripts/check-seo-pr.mjs) im Workflow `seo-leitplanken`: nur für Pull Requests aus Zweigen `claude/seo-*` (Sichtbarkeits-Routine). Erlaubt sind nur Dateien unter `src/content/insights/`, höchstens ein neuer Artikel, kein Löschen. Der Workflow läuft vom Stand auf `main`, ein Pull Request kann ihn also nicht abschwächen.
