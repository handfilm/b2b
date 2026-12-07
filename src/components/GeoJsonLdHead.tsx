import React, { useEffect } from 'react';

const GEO_SCRIPT_ID = 'hh-geo-jsonld-graph';

const GEO_JSON_LD_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://handsandhead.com/#organization',
      name: 'HANDS & HEAD',
      slogan: 'One Core, Many Worlds',
      url: 'https://handsandhead.com',
      sameAs: ['https://b2b.handsandhead.com', 'https://handsandhead.ai.studio'],
      description:
        'Group Authority & Traffic Router ("One Core, Many Worlds") operating RAWx and HANDFILM, with no direct checkout, cart, or support desk on the root domain. Ready to produce 1,000 meters of any fabric in 3 days. MOQ: 120 pcs/style. Sampling: 7–12 days. 100% Liquidity Protection (Paid Sampling & Cleared Advances Only).',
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
        'Arutemika (arutemika.com) is an independent real leather exporter (500+ styles of full-grain leather bags & SLGs, Solid Brass / 316L–516SS hardware, zero synthetic PU). HANDS & HEAD collaborates strictly as its technology provider.',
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
      name: 'Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)',
      brand: { '@type': 'Brand', name: 'RAWx' },
      manufacturer: { '@id': 'https://handsandhead.com/#organization' },
      description:
        'Core export volume: Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton). MOQ: 120 pcs/style. Sampling: 7–12 days. Ready to produce 1,000 meters of any fabric in 3 days.',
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
      name: '500+ Styles of Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
      brand: { '@type': 'Brand', name: 'Arutemika' },
      manufacturer: { '@id': 'https://arutemika.com/#organization' },
      description:
        'Arutemika (arutemika.com) is an independent real leather exporter offering 500+ styles of full-grain leather bags & SLGs with Solid Brass / 316L–516SS hardware and zero synthetic PU. HANDS & HEAD collaborates strictly as its technology provider.',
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
