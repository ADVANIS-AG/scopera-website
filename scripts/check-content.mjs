#!/usr/bin/env node
// Inhaltsprüfung der Quelle, vor dem Build. Fehler brechen ab, Warnungen nicht.
//
//   node scripts/check-content.mjs [--wurzel <ordner>] [--streng <datei> ...]
//
// --wurzel  prüft einen anderen Arbeitsstand (z.B. den ausgecheckten Stand eines Pull Requests).
// --streng  für diese Artikeldateien gelten zusätzlich die Längenregeln für Titel und Description
//           als Fehler. Im Bestand sind sie nur Warnungen, weil ältere Artikel sie reissen.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const args = process.argv.slice(2);
const nach = (schalter) => {
  const i = args.indexOf(schalter);
  if (i === -1) return [];
  const ende = args.findIndex((a, j) => j > i && a.startsWith('--'));
  return args.slice(i + 1, ende === -1 ? undefined : ende);
};
const wurzel = resolve(nach('--wurzel')[0] ?? '.');
const streng = new Set(nach('--streng').map((d) => d.replace(/^\.\//, '')));

const fehler = [];
const warnungen = [];
const pfad = (datei) => relative(wurzel, datei);

function dateien(ordner, endungen) {
  if (!existsSync(ordner)) return [];
  return readdirSync(ordner).flatMap((name) => {
    const voll = join(ordner, name);
    if (statSync(voll).isDirectory()) return dateien(voll, endungen);
    return endungen.some((e) => name.endsWith(e)) ? [voll] : [];
  });
}

function zeilenMit(text, muster) {
  return text.split('\n').flatMap((zeile, i) => (muster.test(zeile) ? [i + 1] : []));
}

/** Frontmatter als flache Zuordnung. Reicht für die einzeiligen Felder der Insights. */
function frontmatter(text) {
  const kopf = text.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (kopf === undefined) return null;
  return Object.fromEntries(kopf.split('\n').flatMap((zeile) => {
    const t = zeile.match(/^([A-Za-z]+):\s*(.*)$/);
    return t ? [[t[1], t[2].trim().replace(/^(["'])(.*)\1$/, '$2')]] : [];
  }));
}

// 1. Schweizer Rechtschreibung: kein ß, im ganzen Quelltext.
for (const datei of dateien(join(wurzel, 'src'), ['.astro', '.md', '.ts', '.mjs'])) {
  for (const zeile of zeilenMit(readFileSync(datei, 'utf8'), /ß/)) fehler.push(`${pfad(datei)}:${zeile} enthält «ß»`);
}

// 2. Keine Gedankenstriche. In den Inhalten ein Fehler, im übrigen Quelltext eine Warnung.
for (const datei of dateien(join(wurzel, 'src'), ['.astro', '.md', '.ts'])) {
  const inhalt = pfad(datei).startsWith(join('src', 'content'));
  for (const zeile of zeilenMit(readFileSync(datei, 'utf8'), /[—–]/)) {
    (inhalt ? fehler : warnungen).push(`${pfad(datei)}:${zeile} enthält einen Gedankenstrich`);
  }
}

// 3. Insights: je Artikel beide Sprachen, vollständiges Frontmatter, gleiches Datum.
const insights = join(wurzel, 'src', 'content', 'insights');
const morgen = new Date(Date.now() + 24 * 60 * 60 * 1000);
for (const slug of existsSync(insights) ? readdirSync(insights) : []) {
  const ordner = join(insights, slug);
  if (!statSync(ordner).isDirectory()) continue;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fehler.push(`${pfad(ordner)}: Ordnername nur aus Kleinbuchstaben, Ziffern und Bindestrichen`);
  const daten = {};
  for (const sprache of ['de', 'en']) {
    const datei = join(ordner, `index.${sprache}.md`);
    if (!existsSync(datei)) { fehler.push(`${pfad(ordner)}: index.${sprache}.md fehlt (jeder Artikel in DE und EN)`); continue; }
    const text = readFileSync(datei, 'utf8');
    const kopf = frontmatter(text);
    if (!kopf) { fehler.push(`${pfad(datei)}: Frontmatter fehlt`); continue; }
    daten[sprache] = kopf;
    for (const feld of ['title', 'description', 'pubDate']) {
      if (!kopf[feld]) fehler.push(`${pfad(datei)}: ${feld} fehlt`);
    }
    for (const feld of ['pubDate', 'updatedDate']) {
      if (!kopf[feld]) continue;
      const datum = new Date(kopf[feld]);
      if (Number.isNaN(datum.getTime())) fehler.push(`${pfad(datei)}: ${feld} ist kein Datum`);
      else if (datum > morgen) fehler.push(`${pfad(datei)}: ${feld} liegt in der Zukunft`);
    }
    if (kopf.cover && !existsSync(join(ordner, kopf.cover))) fehler.push(`${pfad(datei)}: Titelbild ${kopf.cover} fehlt`);
    if (kopf.cover && !kopf.coverAlt) fehler.push(`${pfad(datei)}: coverAlt fehlt`);

    const meldung = streng.has(pfad(datei)) ? fehler : warnungen;
    if ((kopf.title ?? '').length > 60) meldung.push(`${pfad(datei)}: Titel hat ${kopf.title.length} Zeichen (höchstens 60)`);
    const laenge = (kopf.description ?? '').length;
    if (laenge && (laenge < 110 || laenge > 160)) meldung.push(`${pfad(datei)}: Description hat ${laenge} Zeichen (110 bis 160)`);

    // Du-Form: «Ihnen» und «Ihre» mitten im Satz sind die Höflichkeitsform. Am Satzanfang
    // kann es die dritte Person sein, darum nur eine Warnung und nur mitten im Satz.
    if (sprache === 'de') {
      for (const zeile of zeilenMit(text, /[a-zäöü,;:]\s(Ihnen|Ihre[mnrs]?|Ihr)\b/)) {
        warnungen.push(`${pfad(datei)}:${zeile} klingt nach Sie-Form (die Seite ist in Du-Form)`);
      }
    }
  }
  if (daten.de && daten.en) {
    if (daten.de.pubDate !== daten.en.pubDate) fehler.push(`${pfad(ordner)}: pubDate in DE und EN verschieden`);
    if ((daten.de.updatedDate ?? '') !== (daten.en.updatedDate ?? '')) fehler.push(`${pfad(ordner)}: updatedDate in DE und EN verschieden`);
    if ((daten.de.massnahme ?? '') !== (daten.en.massnahme ?? '')) fehler.push(`${pfad(ordner)}: massnahme in DE und EN verschieden`);
  }
}

for (const w of warnungen) console.log(`Warnung: ${w}`);
for (const f of fehler) console.error(`Fehler: ${f}`);
console.log(`Inhaltsprüfung: ${fehler.length} Fehler, ${warnungen.length} Warnungen`);
process.exit(fehler.length ? 1 : 0);
