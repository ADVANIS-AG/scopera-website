import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync, readFileSync } from 'node:fs';

// lastmod fuer Insights: updatedDate aus dem Frontmatter, sonst pubDate. Andere Seiten bekommen
// kein lastmod, weil es fuer sie kein gepflegtes Aenderungsdatum gibt und ein Build-Datum
// Suchmaschinen bei jedem Deploy eine Aenderung vortaeuschen wuerde.
function insightDatum(adresse) {
  const treffer = new URL(adresse).pathname.match(/^\/(de|en)\/insights\/([^/]+)\/$/);
  if (!treffer) return undefined;
  const datei = new URL(`./src/content/insights/${treffer[2]}/index.${treffer[1]}.md`, import.meta.url);
  if (!existsSync(datei)) return undefined;
  const kopf = readFileSync(datei, 'utf8').split(/^---\s*$/m)[1] ?? '';
  const wert = (kopf.match(/^updatedDate:\s*(.+)$/m) ?? kopf.match(/^pubDate:\s*(.+)$/m))?.[1]
    ?.trim().replace(/^["']|["']$/g, '');
  const datum = wert ? new Date(wert) : undefined;
  return datum && !Number.isNaN(datum.getTime()) ? datum.toISOString() : undefined;
}

export default defineConfig({
  // Kanonische Domain ist www. GitHub Pages leitet den Apex darauf um, deshalb muessen
  // Canonical-Tags, Sitemap und og:image-URLs ebenfalls auf www zeigen. Sonst verweisen
  // sie auf eine URL, die sofort weiterleitet. Muss mit public/CNAME uebereinstimmen.
  site: 'https://www.scopera.ai',
  base: '/',
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'de',
        locales: { de: 'de', en: 'en' },
      },
      // Kampagnenseiten der Weihnachtsaktion sind nur per QR-Code gedacht und tragen noindex.
      filter: (page) => !/\/(de|en)\/packages\/?$/.test(page) && !/\/wunsch(\/|$)/.test(page),
      serialize(eintrag) {
        const lastmod = insightDatum(eintrag.url);
        return lastmod ? { ...eintrag, lastmod } : eintrag;
      },
    }),
  ],
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en'],
    routing: {
      prefixDefaultLocale: true,
    },
  },
});
