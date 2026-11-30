import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const insights = defineCollection({
  loader: glob({
    pattern: '**/index.{de,en}.md',
    base: './src/content/insights',
    generateId: ({ entry }) => entry.replace(/\/index\.(de|en)\.md$/, '/$1'),
  }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    /** Letzte inhaltliche Überarbeitung. Geht als dateModified in die Article-Daten und als lastmod in die Sitemap. */
    updatedDate: z.coerce.date().optional(),
    cover: image().optional(),
    coverAlt: z.string().optional(),
    /** ID der Massnahme in der SCOPERA-App «Sichtbarkeit», wenn der Artikel daraus entstand oder überarbeitet wurde. Nur die ID, keine Zahlen: das Repo ist öffentlich. */
    massnahme: z.string().optional(),
  }),
});

export const collections = { insights };
