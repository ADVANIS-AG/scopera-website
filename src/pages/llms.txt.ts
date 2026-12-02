// llms.txt: fasst die Seite für KI-Crawler zusammen (Englisch).
// Die Einleitung und die Liste der festen Seiten sind von Hand gepflegt. Die Listen der
// Anwendungsfälle und der Insights entstehen beim Build aus src/data/beispiele.ts und
// src/content/insights/, damit ein neuer Artikel hier nicht vergessen geht.
// Eine neue feste Seite gehört in einen der Abschnitte PRODUKT, LEISTUNGEN oder UNTERNEHMEN.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { BEISPIELE } from '../data/beispiele';

const EINLEITUNG = `# SCOPERA

> SCOPERA is the Enterprise AI Platform by ADVANIS AG for companies in Switzerland and DACH: AI agents, workflows, knowledge and governance on one platform, plus consulting to design, build and operate custom AI applications quickly.

In one sentence: business users turn today's manual routines (Excel sheets, email threads, paper forms, binders) into digital, intelligent processes by describing them in their own words, the way they would prompt an AI chat, and the result runs on a secured platform instead of in private AI accounts. This is how companies avoid shadow AI (German: Schatten-KI).

Key facts:

- Who it is for: business users and teams (finance, sales, HR, project offices, operations) who want to digitise their own processes without waiting for an IT project, and IT or compliance leads who want AI use to stay governed.
- How it works: you describe a process in plain language; SCOPERA builds a working app and the workflow behind it; you refine it, connect real data and add roles, permissions and approvals.
- Governance: roles and permissions down to row filters, a change log, AI models approved by the company, pattern removal and masking before AI calls, human approval steps in workflows. Details: {site}en/governance/
- Hosting: platform data is stored in Switzerland by default; on request SCOPERA runs in the customer's own cloud or on premises.
- AI in Switzerland: the choice of AI models is made together with the customer and documented. On request the AI stays in Switzerland as well, with Swiss or European providers or with models the customer operates (including locally run models). Which providers are in use by default, and where they process data, is listed in the privacy policy: {site}en/privacy/
- Integration: existing systems connect through MCP (Model Context Protocol), APIs and standard adapters. SCOPERA is also an MCP server, so Claude, ChatGPT, Microsoft Copilot and other AI clients can work with SCOPERA data under the user's permissions.
- Try it without sign-up: {site}en/playground/

SCOPERA is powered by ADVANIS AG, a Swiss consulting firm with over 28 years of experience and more than 300 companies guided. The site is available in German (default) and English; every URL below has a German equivalent at the same path under /de/ instead of /en/.`;

interface Abschnitt { titel: string; seiten: [pfad: string, name: string, text: string][] }

const PRODUKT: Abschnitt = {
  titel: 'Product',
  seiten: [
    ['product/', 'Product', 'The Enterprise AI Platform (AI Agents, Workflows, Knowledge, Integrations, Analytics, Governance) and case studies of solutions running on it.'],
    ['playground/', 'Playground', 'Describe a task from your daily work and the playground builds a working app from it and draws the process behind it; you can refine it and take it over into your own workspace. No sign-up and no tenant of your own.'],
    ['editions/', 'Editions', 'Five editions from Trial to Quartett (Trial, Solo, Duett, Trio, Quartett), plus frequently asked questions about pricing, data location and ownership.'],
    ['partner/', 'Partner', 'How providers and resellers use SCOPERA to serve their own customers under their own brand (white-label, multi-tenant).'],
    ['governance/', 'Governance', 'Where platform data lives, who can access it, what is protected on AI calls, what stays traceable and who decides.'],
  ],
};

const LEISTUNGEN: Abschnitt = {
  titel: 'Services',
  seiten: [
    ['services/', 'Services', 'Consulting formats that stand on their own without the platform: AI Potential Assessment, AI Readiness Assessment, AI Strategy Workshop, Vibe your Issue.'],
    ['development/', 'Custom development', 'Custom software, built with AI: your code, your hosting. Scoping and workshops free, implementation at a fixed price.'],
  ],
};

const UNTERNEHMEN: Abschnitt = {
  titel: 'Company',
  seiten: [
    ['about/', 'About', 'Company principles and the team behind SCOPERA.'],
    ['faq/', 'FAQ', 'Frequently asked questions about pace, licensing, code ownership, data location and more.'],
    ['contact/', 'Contact', 'Book a call, call us, or send a message.'],
  ],
};

export const GET: APIRoute = async ({ site }) => {
  const wurzel = new URL(import.meta.env.BASE_URL, site).href;
  const en = (pfad: string) => `${wurzel}en/${pfad}`;
  const zeile = (pfad: string, name: string, text: string) => `- [${name}](${en(pfad)}): ${text}`;
  const block = (a: Abschnitt) => [`## ${a.titel}`, '', ...a.seiten.map((s) => zeile(...s))].join('\n');

  const anwendungsfaelle = [
    '## Use cases',
    '',
    `${BEISPIELE.length} typical starting points, each with the one-sentence prompt, the resulting four-step process and what changes afterwards. Every page links into the playground with that example preloaded.`,
    '',
    zeile('use-cases/', 'Use cases overview', 'From a manual routine to a digital process, without shadow AI.'),
    ...BEISPIELE.map((b) => zeile(`use-cases/${b.slug}/`, b.en.titel, b.en.beschreibung)),
  ].join('\n');

  const artikel = (await getCollection('insights', (e) => e.id.endsWith('/en')))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const insights = [
    '## Insights',
    '',
    'Articles on AI-native development and what actually works for Swiss companies, newest first.',
    '',
    zeile('insights/', 'Insights overview', "Straight talk about AI in business: what works, what doesn't, and how to tell the difference."),
    ...artikel.map((a) => zeile(`insights/${a.id.replace(/\/en$/, '')}/`, a.data.title, a.data.description)),
  ].join('\n');

  const text = [
    EINLEITUNG.replaceAll('{site}', wurzel),
    block(PRODUKT),
    anwendungsfaelle,
    block(LEISTUNGEN),
    block(UNTERNEHMEN),
    insights,
  ].join('\n\n') + '\n';

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
