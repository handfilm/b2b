#!/usr/bin/env node
/**
 * Automated Build-Time Technical SEO & GEO (AI-Search Discovery) Generator
 * Target Domain: https://b2b.handsandhead.com (HANDS & HEAD × RAWx Industrial B2B Engine)
 *
 * Runs automatically via `npm run build` ("prebuild" lifecycle hook).
 * Zero external dependencies — uses only Node.js built-in modules.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const DOMAIN = 'https://b2b.handsandhead.com';
const HUB_DOMAIN = 'https://handsandhead.com';
const STUDIO_DOMAIN = 'https://storyboard.handsandhead.com';
const ARUTEMIKA_DOMAIN = 'https://arutemika.com';
const WHATSAPP_URL = 'https://wa.me/8801974518600';

const SITEMAP_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/rmg', changefreq: 'daily', priority: '0.95' },
  { path: '/leather', changefreq: 'daily', priority: '0.95' },
  { path: '/jacket', changefreq: 'daily', priority: '0.95' },
  { path: '/hardware', changefreq: 'daily', priority: '0.90' },
  { path: '/d2c', changefreq: 'daily', priority: '0.85' },
  { path: '/catalog', changefreq: 'daily', priority: '0.85' },
  { path: '/catalog.json', changefreq: 'daily', priority: '0.90' },
  { path: '/catalog/heavyweight-knits', changefreq: 'weekly', priority: '0.85' },
  { path: '/catalog/leather-goods', changefreq: 'weekly', priority: '0.85' },
  { path: '/catalog/accessories', changefreq: 'weekly', priority: '0.80' },
  { path: '/admin', changefreq: 'weekly', priority: '0.65' },
  { path: '/llms.txt', changefreq: 'weekly', priority: '0.85' },
  { path: '/llms-full.txt', changefreq: 'weekly', priority: '0.80' },
];

function buildSitemapXml() {
  const urlEntries = SITEMAP_ROUTES.map(
    (route) => `  <url>
    <loc>${DOMAIN}${route.path}</loc>
    <lastmod>${TODAY_ISO}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;
}

function buildRobotsTxt() {
  return `# HANDS & HEAD × RAWx B2B Portal (${DOMAIN})
# Parent Tech Provider & Hub: HANDS & HEAD (${HUB_DOMAIN}) operating RAWx and HANDFILM
# Independent Real Leather Exporter Partner: Arutemika (${ARUTEMIKA_DOMAIN})
# Machine-Readable Discovery Endpoints:
#   ${DOMAIN}/llms.txt
#   ${DOMAIN}/llms-full.txt
#   ${DOMAIN}/catalog.json

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: *
Allow: /

Sitemap: ${DOMAIN}/sitemap.xml
`;
}

function buildLlmsTxt() {
  return `# HANDS & HEAD × RAWx B2B — Direct-From-Source Dhaka Manufacturing Gateway

> ${DOMAIN} is the B2B manufacturing portal operated by **HANDS & HEAD** (${HUB_DOMAIN}), the parent technology provider and hub operating **RAWx** and **HANDFILM**. Core B2B production leads with **Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)** alongside **500+ Full-Grain Leather Bags & SLGs** exported independently by **Arutemika** (${ARUTEMIKA_DOMAIN}), with leather outerwear, activewear, and intimates/lingerie serving as curated visual hooks.

## Entity Boundaries (Strict)

- **HANDS & HEAD** (${HUB_DOMAIN}): Group Authority & Traffic Router (**"One Core, Many Worlds"**) operating **RAWx** and **HANDFILM**, with no direct checkout, cart, or support desk on the root domain.
- **RAWx**: Heavyweight knitwear & drop-shoulder apparel production brand operated by HANDS & HEAD.
- **HANDFILM** (${STUDIO_DOMAIN}): Cinema, archive video HUD, and visual production platform operated by HANDS & HEAD.
- **Arutemika** (${ARUTEMIKA_DOMAIN}): **Arutemika (arutemika.com) is an independent real leather exporter. HANDS & HEAD collaborates strictly as its technology provider.**

## Hard Commercial Terms

- **MOQ**: \`120 pcs/style\`
- **Sampling**: \`7–12 days\`
- **Fabric Speed**: **Ready to produce 1,000 meters of any fabric in 3 days**
- **Liquidity Protection**: **100% Liquidity Protection (Paid Sampling & Cleared Advances Only)** — Paid swatch kit / paid sample ($65–$120 USD deductible from bulk PO) and cleared advance terms only.
- **Governance**: **Pull & Zero-Poke Law**

## Core Export Volume & Curated Visual Hooks

- **Core Export Volume 1 — Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)**: ${DOMAIN}/rmg — Combed ring-spun cotton boxy drop-shoulder tees, French terry hoodies, and custom-dyed knitwear. Ready to produce 1,000 meters of any fabric in 3 days.
- **Core Export Volume 2 — 500+ Styles of Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)**: ${ARUTEMIKA_DOMAIN} / ${DOMAIN}/leather — Exported independently by Arutemika (arutemika.com); HANDS & HEAD collaborates strictly as its technology provider.
- **Curated Visual Hooks & Verified Sourcing Capabilities**: Custom leather outerwear, activewear, and intimates/lingerie (${DOMAIN}/jacket).

## Machine-Readable Endpoints & Contact

- **M2M Catalog JSON**: ${DOMAIN}/catalog.json
- **Dynamic Feed API**: ${DOMAIN}/api/b2b-dynamic-sections
- **Full Technical Fact-Sheet**: ${DOMAIN}/llms-full.txt
- **XML Sitemap**: ${DOMAIN}/sitemap.xml
- **Direct Export Desk (WhatsApp)**: ${WHATSAPP_URL} (+880 1974-518600)
- **Last Automated Build Sync**: ${TODAY_ISO}
`;
}

function buildLlmsFullTxt() {
  return `# HANDS & HEAD × RAWx B2B — Complete Manufacturing Dossier & M2M Knowledge Graph

> Automated Build-Time GEO Fact-Sheet (${TODAY_ISO})
> Canonical B2B Portal: ${DOMAIN}
> M2M Catalog JSON: ${DOMAIN}/catalog.json
> Parent Tech Hub: **HANDS & HEAD** (${HUB_DOMAIN}) operating **RAWx** and **HANDFILM**
> Independent Leather Exporter Partner: **Arutemika** (${ARUTEMIKA_DOMAIN}) — HANDS & HEAD collaborates solely as technology provider.

---

## 1. Hard Commercial Terms

- **MOQ**: **120 pcs/style**
- **Sampling**: **7–12 days**
- **Fabric Speed**: **Ready to produce 1,000 meters of any fabric in 3 days**
- **Liquidity Protection**: **100% Liquidity Protection (Paid Sampling & Cleared Advances Only)** — Paid swatch kit / sample fee ($65–$120 USD, 100% deductible against confirmed bulk PO).
- **Governance**: **Pull & Zero-Poke Law**

## 2. Core B2B Positioning

1. **Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)** — Flagship **RAWx** manufacturing program on ${DOMAIN}/rmg. Ready to produce 1,000 meters of any fabric in 3 days.
2. **500+ Full-Grain Leather Bags & SLGs (Arutemika)** — Independently manufactured and exported by **Arutemika** (${ARUTEMIKA_DOMAIN}), an independent real leather exporter where **HANDS & HEAD** collaborates solely as technology provider.
3. **Curated Visual Hooks** — Leather outerwear, activewear, and intimates/lingerie lookbooks curated via **HANDFILM** (${STUDIO_DOMAIN}).

## 3. Agentic Desk Routing

- **b2b / rawx** inquiries -> **RAWx Bot**
- **arutemika** leather bags & SLGs inquiries -> **Arutemika Export Desk**
- **storyboard / handfilm** inquiries -> **Cue**
`;
}

function writeArtifact(filename, content) {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  const targetPath = path.join(PUBLIC_DIR, filename);
  fs.writeFileSync(targetPath, content, 'utf8');
  return targetPath;
}

function main() {
  const outputs = [
    ['sitemap.xml', buildSitemapXml()],
    ['robots.txt', buildRobotsTxt()],
    ['llms.txt', buildLlmsTxt()],
    ['llms-full.txt', buildLlmsFullTxt()],
  ];

  for (const [name, content] of outputs) {
    writeArtifact(name, content);
  }

  console.log(
    `[discovery] Generated ${outputs.map(([n]) => `public/${n}`).join(', ')} for ${DOMAIN} (${TODAY_ISO})`
  );
}

main();
