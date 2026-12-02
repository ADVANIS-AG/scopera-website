#!/usr/bin/env node
// Prüfung des Build-Ergebnisses in dist/. Läuft nach `astro build`.
//  1. Jeder interne Link führt zu einer Datei, die es gibt.
//  2. Jede Seite unter /de/ hat ihr Gegenstück unter /en/ und umgekehrt.
//  3. Strukturierte Daten (JSON-LD) sind lesbar.
//  4. llms.txt nennt jede englische Seite der Sitemap.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const fehler = [];

if (!existsSync(dist)) {
  console.error('Fehler: dist/ fehlt. Zuerst bauen.');
  process.exit(1);
}

function htmlDateien(ordner) {
  return readdirSync(ordner).flatMap((name) => {
    const voll = join(ordner, name);
    if (statSync(voll).isDirectory()) return htmlDateien(voll);
    return name.endsWith('.html') ? [voll] : [];
  });
}

function gibtEs(ziel) {
  const sauber = decodeURIComponent(ziel.split('#')[0].split('?')[0]);
  if (!sauber || sauber === '/') return true;
  const voll = join(dist, sauber);
  if (sauber.endsWith('/')) return existsSync(join(voll, 'index.html'));
  return existsSync(voll) || existsSync(join(voll, 'index.html')) || existsSync(`${voll}.html`);
}

const seiten = htmlDateien(dist);
for (const datei of seiten) {
  const html = readFileSync(datei, 'utf8');
  const hier = relative(dist, datei);

  for (const [, ziel] of html.matchAll(/<a\s[^>]*?href="(\/[^"]*)"/g)) {
    if (ziel.startsWith('//')) continue; // anderer Host
    if (!gibtEs(ziel)) fehler.push(`${hier}: Link ${ziel} führt ins Leere`);
  }

  for (const [, daten] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(daten); } catch { fehler.push(`${hier}: JSON-LD nicht lesbar`); }
  }

  const sprache = hier.match(/^(de|en)\//)?.[1];
  if (sprache) {
    const andere = hier.replace(/^(de|en)\//, sprache === 'de' ? 'en/' : 'de/');
    if (!existsSync(join(dist, andere))) fehler.push(`${hier}: Gegenstück ${andere} fehlt`);
  }
}

// llms.txt deckt die englischen Seiten der Sitemap ab. Ausgenommen sind die Startseite und
// die Rechtstexte: sie stehen nicht als eigener Eintrag darin.
const OHNE_EINTRAG = [/\/en\/$/, /\/en\/(imprint|terms|privacy)\/$/];
const llms = existsSync(join(dist, 'llms.txt')) ? readFileSync(join(dist, 'llms.txt'), 'utf8') : null;
const sitemap = existsSync(join(dist, 'sitemap-0.xml')) ? readFileSync(join(dist, 'sitemap-0.xml'), 'utf8') : null;
if (!llms) fehler.push('llms.txt fehlt im Build');
if (!sitemap) fehler.push('sitemap-0.xml fehlt im Build');
if (llms && sitemap) {
  for (const [, adresse] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!adresse.includes('/en/') || OHNE_EINTRAG.some((m) => m.test(adresse))) continue;
    if (!llms.includes(adresse)) fehler.push(`llms.txt nennt ${adresse} nicht (feste Seite in src/pages/llms.txt.ts eintragen)`);
  }
}

for (const f of fehler) console.error(`Fehler: ${f}`);
console.log(`Build-Prüfung: ${seiten.length} Seiten, ${fehler.length} Fehler`);
process.exit(fehler.length ? 1 : 0);
