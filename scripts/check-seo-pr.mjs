#!/usr/bin/env node
// Leitplanken für Pull Requests der Sichtbarkeits-Routine (Zweige claude/seo-*).
// Läuft im Workflow seo-leitplanken.yml vom Stand auf main: der Pull Request kann diese
// Prüfung also nicht selbst abschwächen. Der Stand des Pull Requests liegt als reine Daten
// im Ordner pr/, von dort wird nichts ausgeführt.
//
// Regeln:
//  1. Nur Dateien unter src/content/insights/ (Artikel und ihre Bilder).
//  2. Höchstens ein neuer Artikel je Pull Request.
//  3. Keine Datei wird gelöscht.
//  4. Für geänderte Artikel gelten die Längenregeln für Titel und Description als Fehler.
import { execFileSync } from 'node:child_process';

const { REPO, PR_NUMMER } = process.env;
if (!REPO || !PR_NUMMER) {
  console.error('Fehler: REPO und PR_NUMMER müssen gesetzt sein.');
  process.exit(1);
}

const ERLAUBT = /^src\/content\/insights\/[a-z0-9]+(-[a-z0-9]+)*\/(index\.(de|en)\.md|[a-z0-9-]+\.(jpe?g|png|webp))$/;

const dateien = JSON.parse(execFileSync('gh', [
  'api', '--paginate', '--slurp', `repos/${REPO}/pulls/${PR_NUMMER}/files`,
], { encoding: 'utf8' })).flat();

const fehler = [];
for (const d of dateien) {
  if (!ERLAUBT.test(d.filename)) fehler.push(`${d.filename}: ausserhalb der erlaubten Pfade (nur src/content/insights/)`);
  if (d.status === 'removed') fehler.push(`${d.filename}: Dateien löschen ist der Routine nicht erlaubt`);
  if (d.status === 'renamed') fehler.push(`${d.filename}: Dateien umbenennen ist der Routine nicht erlaubt (ändert Adressen)`);
}
const neueArtikel = dateien.filter((d) => d.status === 'added' && d.filename.endsWith('/index.de.md'));
if (neueArtikel.length > 1) fehler.push(`${neueArtikel.length} neue Artikel in einem Pull Request (höchstens einer)`);

for (const f of fehler) console.error(`Fehler: ${f}`);
console.log(`Leitplanken: ${dateien.length} Dateien, ${neueArtikel.length} neue Artikel, ${fehler.length} Fehler`);
if (fehler.length) process.exit(1);

// Inhaltsprüfung am Stand des Pull Requests, streng für die geänderten Artikel.
const artikel = dateien.map((d) => d.filename).filter((name) => name.endsWith('.md'));
execFileSync('node', ['scripts/check-content.mjs', '--wurzel', 'pr', '--streng', ...artikel], { stdio: 'inherit' });
