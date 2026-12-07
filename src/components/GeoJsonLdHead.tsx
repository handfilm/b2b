import React, { useEffect } from 'react';

const GEO_SCRIPT_ID = 'hh-geo-jsonld-graph';

const GEO_JSON_LD_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://handsandhead.com/#organization',
      name: 'HANDS & HEAD',
      url: 'https://handsandhead.com',
      sameAs: ['https://b2b.handsandhead.com', 'https://handsandhead.ai.studio'],
      description:
        'Parent technology provider and B2B manufacturing hub operating RAWx and HANDFILM. Ready to produce 1,000 meters of any fabric in 3 days. MOQ: 120 pcs/style. Sampling: 7–12 days. 100% Liquidity Protection (Paid Sampling & Cleared Advances Only).',
      brand: [
        { '@type': 'Brand', name: 'RAWx' },
        { '@type': 'Brand', name: 'HANDFILM' },
      ],
    },
    {
      '@type': 'Organization',
      '@id': 'https://arutemika.com/#organization',
      name: 'Arutemika',
      url: 'https://arutemika.com',
      description:
        'Independent real leather exporter in Bangladesh specializing in 500+ full-grain leather bag and small leather goods (SLG) styles. HANDS & HEAD collaborates with Arutemika solely as its technology provider.',
    },
    {
      '@type': 'DataCatalog',
      '@id': 'https://b2b.handsandhead.com/catalog.json',
      name: 'HANDS & HEAD × RAWx B2B Machine-Readable Catalog',
      url: 'https://b2b.handsandhead.com/catalog.json',
      provider: { '@id': 'https://handsandhead.com/#organization' },
    },
    {
      '@type': 'Product',
      name: 'RAWx Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)',
      brand: { '@type': 'Brand', name: 'RAWx' },
      manufacturer: { '@id': 'https://handsandhead.com/#organization' },
      description:
        'Core B2B unisex drop-shoulder heavyweight t-shirts and combed cotton knitwear (220–300 GSM). MOQ: 120 pcs/style. Sampling: 7–12 days. Ready to produce 1,000 meters of any fabric in 3 days.',
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'USD',
        lowPrice: '3.20',
        highPrice: '12.50',
        eligibleQuantity: {
          '@type': 'QuantitativeValue',
          minValue: 120,
          unitText: 'pcs/style',
        },
      },
    },
    {
      '@type': 'Product',
      name: 'Arutemika 500+ Full-Grain Real Leather Bags & SLGs',
      brand: { '@type': 'Brand', name: 'Arutemika' },
      manufacturer: { '@id': 'https://arutemika.com/#organization' },
      description:
        '500+ full-grain real leather bags and small leather goods (SLGs) manufactured and exported independently by Arutemika (arutemika.com) with HANDS & HEAD serving solely as technology provider.',
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'USD',
        lowPrice: '14.00',
        highPrice: '145.00',
        eligibleQuantity: {
          '@type': 'QuantitativeValue',
          minValue: 120,
          unitText: 'pcs/style',
        },
      },
    },
  ],
};

/**
 * MODULE D — Invisible GEO JSON-LD Head Injection Component
 * Headless plug-in: renders null in React DOM and injects/maintains a single
 * deterministic Schema.org JSON-LD graph in <head> for AI & search crawlers.
 */
export const GeoJsonLdHead: React.FC = () => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let scriptEl = document.getElementById(GEO_SCRIPT_ID) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = GEO_SCRIPT_ID;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(GEO_JSON_LD_GRAPH);
  }, []);

  return null;
};
