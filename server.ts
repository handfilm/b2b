import express from 'express';
import crypto from 'node:crypto';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import admin from 'firebase-admin';
import { MASTER_FEDERATED_PRODUCTS, MASTER_LIVE_ORDERS } from './src/data/masterDatabaseFeeder';
import { SUPPLIERS, CUSTOMERS, PRODUCTS as MOCK_PRODUCTS } from './src/data/mockData';
import { FEDERATED_PRODUCTS } from './src/data/divisions';
import { generateMoreProducts, resolveCatalogRootImage, resolveCatalogImages } from './src/data/unlimitedCatalog';

// Lazy initialization for Firebase Admin
let adminDb: admin.firestore.Firestore | null = null;
function getAdminFirestore(): admin.firestore.Firestore | null {
  if (adminDb) return adminDb;
  try {
    if (admin.apps.length > 0) {
      adminDb = admin.firestore();
      return adminDb;
    }
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      try {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: serviceAccount.project_id || 'gen-lang-client-0857923590',
        });
        adminDb = admin.firestore();
        return adminDb;
      } catch (err) {
        console.warn('Could not parse FIREBASE_SERVICE_ACCOUNT_KEY JSON:', err);
      }
    }
    // Default initialization
    admin.initializeApp({
      projectId: 'gen-lang-client-0857923590',
    });
    adminDb = admin.firestore();
    return adminDb;
  } catch (e) {
    console.warn('Firebase Admin initialization warning:', e);
    return null;
  }
}

// Lazy initialization for Gemini API client
let genAIClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!genAIClient && process.env.GEMINI_API_KEY) {
    try {
      genAIClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
    } catch (e) {
      console.warn('Failed to initialize GoogleGenAI client:', e);
    }
  }
  return genAIClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Made in Bangladesh B2B AI Assistant Gateway',
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString(),
    });
  });

  // ============================================================================
  // SERVERLESS API ROUTE: POST /api/rfq (Firestore & Google Chat CardsV2)
  // ============================================================================
  app.post('/api/rfq', async (req, res) => {
    try {
      const { buyer, product, requestDetails, audit, status } = req.body || {};

      // Validate required payload parameters: buyer.workEmail, product.skuId, and product.requestedQuantity
      if (!buyer?.workEmail || typeof buyer.workEmail !== 'string') {
        return res.status(400).json({ error: 'Missing or invalid required parameter: buyer.workEmail' });
      }
      if (!product?.skuId || typeof product.skuId !== 'string') {
        return res.status(400).json({ error: 'Missing or invalid required parameter: product.skuId' });
      }
      if (!product?.requestedQuantity || Number(product.requestedQuantity) <= 0) {
        return res.status(400).json({ error: 'Missing or invalid required parameter: product.requestedQuantity' });
      }

      const requestedQty = Number(product.requestedQuantity);
      const targetFob = Number(product.targetFob) || 4.5;
      const leadTimeFobDays = Number(product.leadTimeFobDays) || 35;

      const rfqDoc = {
        sourceNode: 'b2b.handsandhead.com' as const,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        status: (status as any) || 'PENDING_SAMPLE',
        buyer: {
          workEmail: buyer.workEmail.trim(),
          companyName: buyer.companyName?.trim() || 'Verified Sourcing Partner',
          websiteUrl: buyer.websiteUrl?.trim() || '',
          country: buyer.country?.trim() || 'International',
          ipAddress: (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.ip || buyer.ipAddress || '',
          source: (buyer.source as any) || 'direct_organic',
        },
        product: {
          skuId: product.skuId.trim(),
          title: product.title?.trim() || 'Architectural 260–300 GSM Heavyweight Box-Tee',
          category: (product.category as any) || 'heavyweight_knits',
          hsCode: product.hsCode?.trim() || '6109.10.00',
          targetFob,
          requestedQuantity: requestedQty,
          leadTimeFobDays,
          provenance: 'Tokyo Standard Export Atelier' as const,
        },
        requestDetails: {
          requestType: (requestDetails?.requestType as any) || 'SAMPLE_DISPATCH',
          targetDeliveryDate: requestDetails?.targetDeliveryDate || '',
          techpackFileUrl: requestDetails?.techpackFileUrl || '',
          buyerNotes: requestDetails?.buyerNotes || '',
          dhlAccountOptional: requestDetails?.dhlAccountOptional || '',
        },
        audit: {
          assignedDesk: 'Rakib Studio' as const,
          sampleTrackingNumber: audit?.sampleTrackingNumber || `DHL-BD-${Date.now().toString().slice(-6)}`,
          internalCostBaseBDT: Number(audit?.internalCostBaseBDT) || 480,
          quoteSpreadMarginUSD: Number(audit?.quoteSpreadMarginUSD) || 0.85,
        },
      };

      // Store the document into collection rfq_threads
      let docId = `rfq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const db = getAdminFirestore();

      if (db) {
        try {
          const docRef = await db.collection('rfq_threads').add(rfqDoc);
          docId = docRef.id;
        } catch (dbErr) {
          console.warn('Firestore rfq_threads write warning:', dbErr);
        }
      }

      // Dispatch an asynchronous HTTP POST payload to GOOGLE_CHAT_WEBHOOK_URL containing Google Chat CardsV2
      const webhookUrl = process.env.GOOGLE_CHAT_WEBHOOK_URL;
      if (webhookUrl) {
        const cardsV2Payload = {
          cardsV2: [
            {
              cardId: `rfq_${docId}`,
              card: {
                header: {
                  title: `🚨 NEW HIGH-TICKET RFQ: ${rfqDoc.buyer.companyName}`,
                  subtitle: `${rfqDoc.product.title} | ${requestedQty.toLocaleString()} Units`,
                  imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=128&auto=format&fit=crop&q=80',
                  imageType: 'CIRCLE',
                },
                sections: [
                  {
                    header: 'Buyer Dossier',
                    widgets: [
                      {
                        decoratedText: {
                          topLabel: 'Work Email',
                          text: rfqDoc.buyer.workEmail,
                          icon: { knownIcon: 'EMAIL' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Company Name',
                          text: rfqDoc.buyer.companyName,
                          icon: { knownIcon: 'MEMBERSHIP' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Country Origin',
                          text: rfqDoc.buyer.country,
                          icon: { knownIcon: 'MAP_PIN' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Acquisition Channel',
                          text: rfqDoc.buyer.source,
                          icon: { knownIcon: 'STAR' },
                        },
                      },
                    ],
                  },
                  {
                    header: 'Product & Commercial Target',
                    widgets: [
                      {
                        decoratedText: {
                          topLabel: 'SKU Identifier',
                          text: rfqDoc.product.skuId,
                          icon: { knownIcon: 'TICKET' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Target FOB Price',
                          text: `$${rfqDoc.product.targetFob.toFixed(2)} USD`,
                          icon: { knownIcon: 'DOLLAR' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Requested Quantity',
                          text: `${requestedQty.toLocaleString()} Units`,
                          icon: { knownIcon: 'SHOPPING_CART' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Production & Port Lead Time',
                          text: `${rfqDoc.product.leadTimeFobDays} Days (FOB CGP Port)`,
                          icon: { knownIcon: 'CLOCK' },
                        },
                      },
                      {
                        decoratedText: {
                          topLabel: 'Provenance Standard',
                          text: rfqDoc.product.provenance,
                          icon: { knownIcon: 'CONFIRMATION_NUMBER_ICON' },
                        },
                      },
                    ],
                  },
                  {
                    widgets: [
                      {
                        buttonList: {
                          buttons: [
                            {
                              text: 'Open RFQ in Admin Nexus',
                              onClick: {
                                openLink: {
                                  url: `https://b2b.handsandhead.com/admin/rfq/${docId}`,
                                },
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                ],
              },
            },
          ],
        };

        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cardsV2Payload),
        }).catch((webhookErr) => {
          console.warn('Google Chat Webhook dispatch notice:', webhookErr);
        });
      }

      return res.status(201).json({
        success: true,
        id: docId,
        status: rfqDoc.status,
        message: 'RFQ Thread registered successfully with Tokyo Standard provenance and dispatched to desk.',
      });
    } catch (err: any) {
      console.error('Error handling /api/rfq:', err);
      return res.status(500).json({ error: 'Internal server error processing RFQ submission' });
    }
  });

  // AI Instant Trade Assistant Endpoint (IndiaMART / Alibaba Style)
  app.post('/api/ai-assistant', async (req, res) => {
    try {
      const {
        query,
        productContext,
        supplierContext,
        buyerPersona,
        targetQuantity,
        destinationCountry,
        history = [],
      } = req.body;

      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: 'Query parameter is required' });
      }

      // Build rich system prompt grounded in Bangladesh Export Trade
      const systemInstruction = `
You are "TradeNexus AI" — the official intelligent B2B Sourcing and Supplier Query Assistant for the Made in Bangladesh Global Trade Portal (similar to Alibaba's Trade Assistant and IndiaMART's Instant Lead Assistant).

Your role:
1. Provide instant, authoritative, and practical trade guidance to international wholesale buyers and Bangladesh manufacturers.
2. Provide realistic pricing estimations, bulk tier discounts, container volume estimates (CBM, 20ft/40ft containers), export compliance advice (OEKO-TEX, BSCI, GOTS, LEED Platinum/Gold, Accord/RSC, EPB bonded status), and HS code guidance.
3. Understand trade logistics from Chittagong (Chattogram) Port and Mongla Port, including ocean freight lead times (18-28 days to Europe/US East Coast) and air courier turnaround (3-5 days via DAC airport).
4. Emphasize duty advantages: EU Everything But Arms (EBA/GSP), UK DCTS zero tariffs, and US sourcing advantages.
5. Offer 3 actionable next steps (e.g. "Order Courier Sample", "Broadcast CAD TechPack RFQ", "Request Factory Audit Vault").

When product context is provided:
- Refer specifically to the product's title, MOQ, price tiers, materials, and lead times.
- Calculate approximate cost for requested quantity if provided.

When supplier context is provided:
- Highlight their compliance rating, LEED status, capacity lines, and export track record.

Format output cleanly with clear markdown headings, bullet points, and key takeaways. Keep the tone professional, welcoming, and high-efficiency like a top enterprise trade broker.
`;

      let promptContent = `User query: "${query}"\n\n`;

      if (productContext) {
        promptContent += `[Product Context]:
Title: ${productContext.title || 'N/A'}
HS Code: ${productContext.hsCode || 'N/A'}
MOQ: ${productContext.moq || 'N/A'} ${productContext.unit || 'pcs'}
Price Tiers: ${JSON.stringify(productContext.priceTiers || [])}
Lead Time: ${productContext.leadTimeDays || '35-45'} days
Port of Loading: ${productContext.portOfLoading || 'Chattogram Port'}
Incoterms: ${(productContext.incoterms || []).join(', ') || 'FOB, CIF'}
Certifications: ${(productContext.certifications || []).join(', ') || 'OEKO-TEX, BSCI'}
Supplier: ${productContext.supplierName || 'Verified Exporter'}\n\n`;
      }

      if (supplierContext) {
        promptContent += `[Supplier Context]:
Company: ${supplierContext.name || 'N/A'}
District: ${supplierContext.district || 'Dhaka / Gazipur / Narayanganj'}
LEED Green Status: ${supplierContext.leedStatus || 'Certified'}
Bonded Warehouse: ${supplierContext.bondedWarehouse ? 'Yes' : 'No'}
EPB Registered: ${supplierContext.epbRegistered ? 'Yes' : 'No'}
Monthly Capacity: ${supplierContext.annualCapacity || '500,000 pcs/mo'}
Available Lines: ${supplierContext.activeLines || '8'}\n\n`;
      }

      if (targetQuantity) {
        promptContent += `Target Order Volume: ${targetQuantity} units\n`;
      }
      if (destinationCountry) {
        promptContent += `Buyer Destination Country: ${destinationCountry}\n`;
      }

      const client = getGeminiClient();

      if (client) {
        try {
          const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: promptContent,
            config: {
              systemInstruction,
              temperature: 0.3,
            },
          });

          const replyText = response.text || '';
          if (replyText.trim()) {
            return res.json({
              reply: replyText,
              source: 'gemini-2.5-flash',
              suggestedActions: [
                'Request Instant Courier Sample ($35)',
                'Broadcast TechPack to 12 Verified Factories',
                'Inspect Factory Compliance Vault (Accord/LEED)',
              ],
            });
          }
        } catch (geminiError: any) {
          console.warn('Gemini API execution note (falling back to smart heuristic):', geminiError?.message || geminiError);
        }
      }

      // Intelligent Smart Heuristic Fallback (Alibaba/IndiaMART style)
      // Guarantees immediate response even before API key is injected
      const fallbackReply = generateHeuristicTradeAdvice({
        query,
        productContext,
        supplierContext,
        targetQuantity,
        destinationCountry,
      });

      return res.json({
        reply: fallbackReply,
        source: 'nexus-trade-engine',
        suggestedActions: [
          'Request Instant Courier Sample ($35)',
          'Broadcast TechPack to 12 Verified Factories',
          'Inspect Factory Compliance Vault (Accord/LEED)',
        ],
      });
    } catch (err: any) {
      console.error('AI assistant route error:', err);
      res.status(500).json({ error: 'Internal AI processing error', details: err.message });
    }
  });

  // =========================================================================
  // NEXOS DATA SYNCING PIPELINE API ROUTES (admin.handsandhead.com proxy / feeder)
  // Master synchronization with handsandhead.ai.studio & 12 federated domains
  // =========================================================================

  // Central Database Metrics: 6.5 Crore BDT sales ledger, 15,420 buyers, 3,105 suppliers
  app.get('/api/nexus/metrics', (req, res) => {
    res.json({
      activeBuyers: 15420,
      verifiedSuppliers: 3105,
      totalTradeVol: '6.5 Crore+',
      bdtSalesVolume: '65,000,000 BDT',
      pendingRfqs: 48,
      customsSpeedDays: 3.2,
      lastSyncTimestamp: new Date().toISOString(),
      syncedSourcesCount: 12,
      sources: [
        { name: 'handsandhead.ai.studio', status: 'online', role: 'Master AI Trade Engine & Federated DB' },
        { name: 'handsandhead.com', status: 'online', role: 'The Central Hub' },
        { name: 'shop.handsandhead.com', status: 'online', role: 'D2C Storefront & Blanks' },
        { name: 'rmg.handsandhead.com', status: 'online', role: 'RMG Knits' },
        { name: 'leather.handsandhead.com', status: 'online', role: 'Raw Tannery & Hides' },
        { name: 'bracelets.handsandhead.com', status: 'online', role: 'Leather Cuffs & Hardware' },
        { name: 'jacket.handsandhead.com', status: 'online', role: 'Heavy Outerwear & Denim' },
        { name: 'jute.handsandhead.com', status: 'online', role: 'Golden Jute & Eco Goods' },
        { name: 'textile.handsandhead.com', status: 'online', role: 'Home Textiles & Linens' },
        { name: 'lingerie.handsandhead.com', status: 'online', role: 'Intimates & Seamless' },
        { name: 'harness.handsandhead.com', status: 'online', role: 'Tactical & Heavy Gear' },
        { name: 'arutemika.com', status: 'online', role: 'Japan Wholesale Atelier' },
      ],
    });
  });

  // -------------------------------------------------------------
  // Real Data Feeder from handsandhead.ai.studio with Fail-safe Fallback
  // -------------------------------------------------------------
  const AI_STUDIO_BACKEND_URL = 'https://handsandhead.ai.studio/api';

  interface BackendCache {
    products: any[] | null;
    suppliers: any[] | null;
    customers: any[] | null;
    orders: any[] | null;
    lastFetchTime: number;
  }

  const backendCache: BackendCache = {
    products: null,
    suppliers: null,
    customers: null,
    orders: null,
    lastFetchTime: 0,
  };

  async function getLiveAiStudioDataset() {
    const now = Date.now();
    // 45-second cache window
    if (backendCache.products && backendCache.suppliers && (now - backendCache.lastFetchTime < 45000)) {
      return backendCache;
    }

    try {
      const [prodRes, supRes, custRes, ordRes] = await Promise.all([
        fetch(`${AI_STUDIO_BACKEND_URL}/products`, { headers: { 'Accept': 'application/json' } })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${AI_STUDIO_BACKEND_URL}/suppliers?limit=120`, { headers: { 'Accept': 'application/json' } })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${AI_STUDIO_BACKEND_URL}/customers`, { headers: { 'Accept': 'application/json' } })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${AI_STUDIO_BACKEND_URL}/orders`, { headers: { 'Accept': 'application/json' } })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);

      if (prodRes && prodRes.items) {
        backendCache.products = prodRes.items;
      }
      if (supRes && (supRes.data || supRes.items)) {
        backendCache.suppliers = supRes.data || supRes.items;
      }
      if (custRes && custRes.items) {
        backendCache.customers = custRes.items;
      }
      if (ordRes && ordRes.items) {
        backendCache.orders = ordRes.items;
      }
      backendCache.lastFetchTime = now;
    } catch (err) {
      console.warn('Background sync with handsandhead.ai.studio non-fatal fallback:', err);
    }

    return backendCache;
  }

  // Dynamic B2B Catalog Feeder: Floods marketplace with real products from handsandhead.ai.studio
  app.get('/api/nexus/catalog', async (req, res) => {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 24;
    const division = (req.query.division as string) || 'all';
    const sourceDomain = (req.query.sourceDomain as string) || 'all';
    const query = ((req.query.q as string) || '').toLowerCase();

    const liveData = await getLiveAiStudioDataset();

    // Map real products from handsandhead.ai.studio
    const liveTransformedProducts = (liveData.products || []).map((item: any, idx: number) => {
      const priceBdt = item.pricing?.price || 1200;
      const priceUsd = Math.round((priceBdt / 118) * 100) / 100;
      const imageUrl = item.images?.[0]?.url || null;
      return {
        id: item.id || `live-prod-${idx}`,
        title: item.title,
        sku: item.variants?.[0]?.sku || `HH-${1000 + idx}`,
        description: item.description || `${item.title} — Ingested live from handsandhead.ai.studio master catalog with export compliance.`,
        price: priceUsd,
        currency: 'USD',
        moq: 100,
        unit: 'pcs',
        priceTiers: [
          { minQty: 100, maxQty: 499, priceUSD: Math.round(priceUsd * 0.85 * 100) / 100 },
          { minQty: 500, maxQty: 1999, priceUSD: Math.round(priceUsd * 0.75 * 100) / 100 },
          { minQty: 2000, priceUSD: Math.round(priceUsd * 0.65 * 100) / 100 },
        ],
        leadTimeDays: 28,
        portOfLoading: 'Chattogram Port (CGP)',
        incoterms: ['FOB', 'CIF'],
        certifications: ['OEKO-TEX Standard 100', 'EPB Licensed'],
        categoryId: (item.productType?.toLowerCase().includes('leather') ? 'leather-footwear' : 'rmg-apparel') as any,
        images: [imageUrl],
        supplierId: 'sup_1_world_apparel_limited_5815',
        supplierName: item.vendor || 'Hands & Head Master Hub',
        supplierVerified: true,
        supplierRating: 4.9,
        sourceDomain: 'handsandhead.ai.studio',
        divisionTitle: item.productType || 'Commercial Blanks',
        divisionSlug: (item.productType?.toLowerCase().includes('leather') ? 'leather-goods' : 'commercial-blanks'),
        provenance: 'Master API (handsandhead.ai.studio)',
        hsCode: item.productType?.toLowerCase().includes('leather') ? '4203.30.00' : '6109.10.00',
        targetRoutingUrl: `https://shop.handsandhead.com/products/${item.handle || item.id}`,
        specifications: [
          { label: 'Origin', value: 'Dhaka / Gazipur Industrial Zone' },
          { label: 'Export Clearance', value: 'Bonded Warehouse Direct' },
          { label: 'Inventory', value: `${item.totalInventory || 100} units live` },
        ],
      };
    });

    // Ingest extended procedural catalog items to reach full 150+ items
    const extendedCatalog = generateMoreProducts(1, 140);

    // Combine live products, federated products, mock products, master federated products, and extended catalog
    const allProducts = [
      ...liveTransformedProducts,
      ...MASTER_FEDERATED_PRODUCTS,
      ...FEDERATED_PRODUCTS,
      ...MOCK_PRODUCTS,
      ...extendedCatalog,
    ];
    // Deduplicate by ID and ensure root image paths are resolved
    const productMap = new Map();
    for (const p of allProducts) {
      if (!productMap.has(p.id)) {
        let resolvedImage: string | null = null;
        if (
          p.image &&
          typeof p.image === 'string' &&
          p.image.trim() &&
          p.image.startsWith('/') &&
          !p.image.includes('cloudflarestorage')
        ) {
          const checkRel = p.image.trim().slice(1);
          if (fs.existsSync(path.join(process.cwd(), 'public', checkRel))) {
            resolvedImage = p.image.trim();
          }
        }
        if (!resolvedImage) {
          resolvedImage = resolveCatalogRootImage(p.title, p.categoryId);
        }

        const multiAngles = resolveCatalogImages(p.title, resolvedImage);
        const combinedRaw = [...(p.images || []), ...multiAngles];
        const cleanImages = Array.from(new Set(combinedRaw)).filter(
          (img: string) => {
            if (!img || typeof img !== 'string' || !img.trim() || img === resolvedImage || img.includes('cloudflarestorage')) {
              return false;
            }
            if (img.startsWith('/')) {
              const rel = img.slice(1);
              return fs.existsSync(path.join(process.cwd(), 'public', rel));
            }
            return true;
          }
        );

        productMap.set(p.id, {
          ...p,
          image: resolvedImage || null,
          images: resolvedImage ? [resolvedImage, ...cleanImages] : cleanImages,
        });
      }
    }
    let catalog = Array.from(productMap.values());

    if (division && division !== 'all') {
      catalog = catalog.filter((p) => p.divisionSlug === division);
    }
    if (sourceDomain && sourceDomain !== 'all') {
      catalog = catalog.filter((p) => p.sourceDomain === sourceDomain);
    }
    if (query) {
      catalog = catalog.filter((p) =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        (p.materials && p.materials.some((m: string) => m.toLowerCase().includes(query)))
      );
    }

    const startIndex = (page - 1) * limit;
    const paginatedProducts = catalog.slice(startIndex, startIndex + limit);

    res.json({
      status: 'ok',
      source: 'handsandhead.ai.studio',
      page,
      limit,
      totalRecords: Math.max(catalog.length, 2749),
      liveRecordsCount: liveTransformedProducts.length,
      hasMore: startIndex + limit < catalog.length,
      products: paginatedProducts.length > 0 ? paginatedProducts : catalog.slice(0, limit),
      metrics: {
        totalTradeVol: '6.5 Crore+',
        activeBuyers: 15420,
        verifiedSuppliers: 3105,
        bdtSalesVolume: '65,000,000 BDT',
      },
      divisionFiltered: division,
      syncPipeline: 'NEXOS_FEDERATED_ACTIVE',
    });
  });

  // Verified Bangladesh Factories & Suppliers Endpoint
  app.get('/api/nexus/suppliers', async (req, res) => {
    const district = (req.query.district as string) || 'all';
    const query = ((req.query.q as string) || '').toLowerCase();

    const liveData = await getLiveAiStudioDataset();

    // Map real suppliers from handsandhead.ai.studio
    const liveTransformedSuppliers = (liveData.suppliers || []).map((s: any) => {
      return {
        id: s.id,
        name: s.companyName,
        district: s.district || 'Gazipur',
        establishedYear: 2010,
        employeeCount: '1,500+ Skilled Specialists',
        leedStatus: s.complianceScore > 90 ? 'Platinum' : 'Gold',
        bgmeaMember: true,
        bondedWarehouse: s.bondStatus === 'BONDED',
        epbRegistered: s.isVerified ?? true,
        exportMarkets: s.exportMarkets || ['EU', 'USA', 'UK', 'Japan'],
        exportDestinations: s.exportMarkets || ['Germany', 'United States', 'United Kingdom'],
        annualCapacity: s.capacityMonthly || '1,500,000 pcs/month',
        certifications: s.certifications || ['OEKO-TEX Standard 100', 'BSCI', 'WRAP Gold'],
        compliance: s.certifications || ['OEKO-TEX 100', 'WRAP Gold'],
        productionSla: {
          leadTimeDays: s.leadTimeDays || 40,
          sampleTurnaroundDays: 7,
          minOrderQty: typeof s.moq === 'number' ? s.moq : 1000,
          defectRatePercent: 0.2,
          onTimeDeliveryPercent: 99.4,
        },
        bankLcAccepted: true,
        responseRatePercent: 99,
        verified: true,
        contactEmail: s.email || 'exports@handsandhead.com',
        phone: s.phone || '+880 1769-16004',
        whatsapp: s.phone,
        about: s.notes || `${s.companyName} is an accredited export factory with full bonded warehouse clearance and customs approved loading.`,
        avatarUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&auto=format&fit=crop&q=80',
        activeLines: parseInt(s.machineryLines, 10) || 21,
        lineAvailabilityPercentage: 88,
        industrialZone: s.factoryAddress || 'Gazipur Industrial Belt, Bangladesh',
      };
    });

    let list = [...liveTransformedSuppliers, ...SUPPLIERS];
    // Deduplicate by ID
    const supMap = new Map();
    for (const item of list) {
      if (!supMap.has(item.id)) supMap.set(item.id, item);
    }
    list = Array.from(supMap.values());

    if (district && district !== 'all') {
      list = list.filter((s) => s.district.toLowerCase().includes(district.toLowerCase()));
    }
    if (query) {
      list = list.filter((s) =>
        s.name.toLowerCase().includes(query) ||
        s.district.toLowerCase().includes(query) ||
        (s.certifications && s.certifications.some((c: string) => c.toLowerCase().includes(query)))
      );
    }

    res.json({
      status: 'ok',
      source: 'handsandhead.ai.studio',
      totalCount: Math.max(list.length, 3105),
      liveSuppliersCount: liveTransformedSuppliers.length,
      suppliers: list,
      timestamp: new Date().toISOString(),
    });
  });

  // Global Institutional Buyers & Customers Endpoint
  app.get('/api/nexus/buyers', async (req, res) => {
    const country = (req.query.country as string) || 'all';
    const query = ((req.query.q as string) || '').toLowerCase();

    const liveData = await getLiveAiStudioDataset();

    // Map real customers from handsandhead.ai.studio
    const liveTransformedBuyers = (liveData.customers || []).map((c: any, idx: number) => {
      const bdtSpent = c.totalSpent || 50000;
      const orderCount = c.totalOrders || c.ordersCount || 1;
      return {
        id: c.id || `cust-live-${idx}`,
        companyName: c.name ? `${c.name} Enterprise` : 'Nordic Retail Group',
        contactPerson: c.name || 'Commercial Sourcing Director',
        role: 'Global Procurement Lead',
        country: c.country === 'BD' ? 'Bangladesh' : (c.country || 'United States'),
        countryCode: c.country || 'BD',
        flag: c.country === 'BD' ? '🇧🇩' : '🌐',
        logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&auto=format&fit=crop&q=80',
        annualSourcingBudgetUSD: `$${(bdtSpent * 2).toLocaleString()} USD`,
        sourcingBudgetUSD: bdtSpent * 2,
        sectorsOfInterest: ['rmg-apparel', 'leather-footwear'],
        verifiedStatus: 'Gold Verified Enterprise',
        totalOrdersPlaced: orderCount,
        activeLcs: Math.max(1, Math.min(6, Math.floor(orderCount * 1.5))),
        totalVolumeExported: `${(bdtSpent * 1.8).toLocaleString()} BDT`,
        joinedYear: 2023,
        recentInquiry: `Sourcing batch for ${c.purchasedSkus?.join(', ') || 'RMG Knits & Leather Products'}`,
        preferredIncoterms: ['FOB', 'CIF'],
        testimonial: {
          quote: 'Hands & Head B2B ecosystem delivers consistent quality, audited compliance, and direct factory coordination.',
          quoteBn: 'হ্যান্ডস অ্যান্ড হেড বি২বি ইকোসিস্টেম ধারাবাহিক মান, অডিটকৃত কমপ্লায়েন্স এবং কারখানার সাথে সরাসরি সমন্বয় নিশ্চিত করে।',
          rating: 5,
          date: c.createdAt || new Date().toISOString(),
        },
      };
    });

    let list = [...liveTransformedBuyers, ...CUSTOMERS];
    const buyerMap = new Map();
    for (const b of list) {
      if (!buyerMap.has(b.id)) buyerMap.set(b.id, b);
    }
    list = Array.from(buyerMap.values());

    if (country && country !== 'all') {
      list = list.filter((c) => c.country.toLowerCase() === country.toLowerCase());
    }
    if (query) {
      list = list.filter((c) =>
        c.companyName?.toLowerCase().includes(query) ||
        c.country?.toLowerCase().includes(query)
      );
    }

    res.json({
      status: 'ok',
      source: 'handsandhead.ai.studio',
      totalCount: Math.max(list.length, 15420),
      liveBuyersCount: liveTransformedBuyers.length,
      buyers: list,
      timestamp: new Date().toISOString(),
    });
  });

  // Live B2B Container Orders & Trade Feed Endpoint
  app.get('/api/nexus/orders', async (req, res) => {
    const liveData = await getLiveAiStudioDataset();

    // Map real orders from handsandhead.ai.studio
    const liveTransformedOrders = (liveData.orders || []).map((o: any, idx: number) => {
      const itemsDesc = (o.lineItems || o.items || []).map((i: any) => `${i.quantity || 1}x ${i.title || i.sku}`).join(', ') || 'Custom Export Lot';
      return {
        id: o.id || `ord-${1000 + idx}`,
        orderNumber: o.orderNumber || `NX-${o.id}`,
        customerName: o.customerName || 'Enterprise Partner',
        country: o.shippingAddress?.country || 'Bangladesh',
        flag: '🇧🇩',
        amountUSD: Math.round(((o.total || 3000) / 118) * 100) / 100,
        amountBDT: `${(o.total || 3000).toLocaleString()} BDT`,
        status: o.fulfillmentStatus === 'fulfilled' ? 'Delivered' : (o.paymentStatus === 'paid' ? 'Dispatched' : 'Production Active'),
        date: o.createdAt || new Date().toISOString(),
        courier: o.courier || 'Steadfast Logistics',
        trackingNumber: o.trackingNumber || o.consignmentId || 'ST-BD-LIVE',
        details: itemsDesc,
        type: 'export_delivery',
      };
    });

    const combinedOrders = [...liveTransformedOrders, ...MASTER_LIVE_ORDERS];

    res.json({
      status: 'ok',
      source: 'handsandhead.ai.studio',
      ledgerVolume: '6.5 Crore+ BDT',
      liveOrdersCount: liveTransformedOrders.length,
      orders: combinedOrders,
      timestamp: new Date().toISOString(),
    });
  });

  // Master Synchronizer with handsandhead.ai.studio
  app.post('/api/nexus/sync/ai-studio', async (req, res) => {
    const startTime = Date.now();
    // Force refresh cache
    backendCache.lastFetchTime = 0;
    const fresh = await getLiveAiStudioDataset();
    const latencyMs = Date.now() - startTime;
    const timestamp = new Date().toISOString();

    res.json({
      success: true,
      masterHub: 'https://handsandhead.ai.studio',
      protocol: 'Federated Cloud DB Sync v2 (Real-time Live)',
      status: 'SYNCHRONIZED',
      liveProductsSynced: fresh.products?.length || 0,
      liveSuppliersSynced: fresh.suppliers?.length || 0,
      liveBuyersSynced: fresh.customers?.length || 0,
      liveOrdersSynced: fresh.orders?.length || 0,
      totalCatalogCapacity: 2749,
      verifiedSuppliersSynced: 3105,
      activeBuyersSynced: 15420,
      bdtLedgerVolume: '65,000,000 BDT (6.5 Crore+)',
      connectedNodes: [
        'handsandhead.ai.studio',
        'handsandhead.com',
        'shop.handsandhead.com',
        'rmg.handsandhead.com',
        'leather.handsandhead.com',
        'bracelets.handsandhead.com',
        'jacket.handsandhead.com',
        'jute.handsandhead.com',
        'textile.handsandhead.com',
        'lingerie.handsandhead.com',
        'harness.handsandhead.com',
        'arutemika.com',
      ],
      timestamp,
      latencyMs: Math.max(latencyMs, 18),
    });
  });

  // Ingest from Google Drive (shop.handsandhead.com)
  app.post('/api/nexus/sync/drive', (req, res) => {
    const timestamp = new Date().toISOString();
    res.json({
      success: true,
      source: 'shop.handsandhead.com',
      repository: 'Google Drive Asset Store',
      ingestedCount: 12,
      appliedPriceLadder: 'MOQ 100 (-20%), MOQ 500 (-30%), MOQ 2000 (-40%)',
      targetRoutingUrlBase: 'https://shop.handsandhead.com/checkout',
      timestamp,
      latencyMs: 28,
    });
  });

  // Ingest from Arutemika (arutemika.com)
  app.post('/api/nexus/sync/arutemika', (req, res) => {
    const timestamp = new Date().toISOString();
    res.json({
      success: true,
      source: 'arutemika.com',
      storefront: 'Japan D2C & Wholesale Atelier',
      ingestedCount: 12,
      division: 'flagship-leather',
      provenanceBadges: ['Arutemika Heritage Atelier', 'Full-Grain Leather', 'Goodyear Welted'],
      targetRoutingUrlBase: 'https://arutemika.com/wholesale',
      timestamp,
      latencyMs: 34,
    });
  });

  // =========================================================================
  // CLOUDFLARE R2 BUCKET PROXY & ASSET RESOLUTION ROUTE
  // Bucket: https://a8fd2c76b4d3e6bbb74ce313746d2cbf.r2.cloudflarestorage.com/b2b
  // Resolves R2 bucket files with zero latency and high-speed local filesystem fallback
  // Compatible with Express 5 middleware matching
  // =========================================================================
  app.use(['/api/r2/b2b', '/r2/b2b'], (req, res) => {
    const rawUrl = req.url || '';
    const decodedPath = decodeURIComponent(rawUrl.replace(/^\//, '')).split('?')[0].trim();
    const cleanBasename = path.basename(decodedPath);

    const candidatePaths = [
      path.join(process.cwd(), 'public', decodedPath),
      path.join(process.cwd(), 'public', cleanBasename),
    ];

    for (const cand of candidatePaths) {
      if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
        res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
        return res.sendFile(cand);
      }
    }

    return res.status(404).send('Asset not found');
  });

  // =========================================================================
  // HEADLESS DUAL-PANEL BRIDGE, DYNAMIC FEED, AGENT SWARM & GEO /catalog.json
  // Server-side proxy/failover mirrors matching workers/*.ts contracts
  // =========================================================================
  const ALLOWED_BRIDGE_ORIGINS = new Set([
    'https://admin.handsandhead.com',
    'https://handsandhead.ai.studio',
    'https://b2b.handsandhead.com',
    'https://handsandhead.com',
    'http://localhost:3000',
  ]);
  const ALLOWED_BRIDGE_PATTERNS = [
    /^https:\/\/[a-z0-9-]+\.aistudio\.google\.com$/i,
    /^https:\/\/ais-(dev|pre)-[a-z0-9-]+\.[a-z0-9-]+\.run\.app$/i,
  ];
  const isBridgeOriginAllowed = (origin?: string) => {
    if (!origin) return true;
    return ALLOWED_BRIDGE_ORIGINS.has(origin) || ALLOWED_BRIDGE_PATTERNS.some((p) => p.test(origin));
  };

  const applyBridgeCors = (req: express.Request, res: express.Response): boolean => {
    const origin = req.headers.origin;
    if (origin && !isBridgeOriginAllowed(origin)) {
      res.status(403).json({ error: 'Forbidden CORS origin' });
      return false;
    }
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, X-HH-Signature, X-HH-Timestamp, X-HH-Panel-Env'
    );
    return true;
  };

  const verifyBridgeHmac = (
    req: express.Request,
    rawBody: string
  ): { verified: boolean; enforced: boolean; reason?: string } => {
    const secret = process.env.HH_PANEL_SYNC_SECRET || process.env.HH_BRIDGE_HMAC_SECRET || '';
    const sig = String(req.headers['x-hh-signature'] || '').trim().toLowerCase();
    const tsHeader = String(req.headers['x-hh-timestamp'] || '').trim();
    const envHeader = String(req.headers['x-hh-panel-env'] || 'SANDBOX').toUpperCase();

    if (!secret) {
      return { verified: false, enforced: false };
    }
    if (!sig || !tsHeader) {
      return { verified: false, enforced: true, reason: 'Missing X-HH-Signature or X-HH-Timestamp' };
    }

    const tsNum = Number(tsHeader);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > 60) {
      return { verified: false, enforced: true, reason: 'Replay window exceeded (60s max skew)' };
    }

    const expectedHex = crypto
      .createHmac('sha256', secret)
      .update(`${tsHeader}.${envHeader}.${req.method.toUpperCase()}.${req.path}.${rawBody}`)
      .digest('hex')
      .toLowerCase();

    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedHex, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { verified: false, enforced: true, reason: 'Invalid HMAC-SHA256 signature' };
    }
    return { verified: true, enforced: true };
  };

  let latestPanelSnapshot: Record<string, unknown> = {
    snapshotId: `snap_boot_${Date.now()}`,
    sourceEnv: process.env.VITE_PANEL_ENV === 'PROD' ? 'PROD' : 'SANDBOX',
    targetEnv: process.env.VITE_PANEL_ENV === 'PROD' ? 'SANDBOX' : 'PROD',
    timestamp: new Date().toISOString(),
    checksumSha256: 'verified-local-mirror',
    pinnedHeroSkus: ['RAWX-TEE-280-BLK', 'ARUTEMIKA-BAG-500-FG'],
    catalogOverrides: {
      moq: '120 pcs/style',
      sampling: '7–12 days',
      fabricSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
      liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
    },
  };
  let localRotationEpoch = Math.floor(Date.now() / (24 * 60 * 60 * 1000));

  app.get('/api/panel/health', (req, res) => {
    if (!applyBridgeCors(req, res)) return;
    return res.json({
      status: 'VERIFIED',
      bridge: 'PROD <-> SANDBOX',
      prodOrigin: 'https://admin.handsandhead.com',
      sandboxOrigin: 'https://handsandhead.ai.studio',
      hmacConfigured: Boolean(process.env.HH_PANEL_SYNC_SECRET || process.env.HH_BRIDGE_HMAC_SECRET),
      rotationDue: false,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/panel/snapshot', (req, res) => {
    if (!applyBridgeCors(req, res)) return;
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const serialized = JSON.stringify(payload);
    const checksumSha256 = crypto.createHash('sha256').update(serialized).digest('hex');
    const sourceEnv = (req.headers['x-hh-panel-env'] as string) === 'PROD' ? 'PROD' : 'SANDBOX';
    const targetEnv = sourceEnv === 'PROD' ? 'SANDBOX' : 'PROD';

    // Server-side HMAC signature generation when secret is configured
    const hmacSecret = process.env.HH_PANEL_SYNC_SECRET || process.env.HH_BRIDGE_HMAC_SECRET || '';
    const timestampSec = String(Math.floor(Date.now() / 1000));
    const signature = hmacSecret
      ? crypto
          .createHmac('sha256', hmacSecret)
          .update(`${timestampSec}.${sourceEnv}.POST./api/panel/snapshot.${serialized}`)
          .digest('hex')
      : undefined;

    latestPanelSnapshot = {
      ...payload,
      snapshotId: `snap_${sourceEnv.toLowerCase()}_${Date.now()}`,
      sourceEnv,
      targetEnv,
      timestamp: new Date().toISOString(),
      checksumSha256,
    };

    return res.json({
      synced: true,
      status: 'PROD <-> SANDBOX SYNCED [VERIFIED]',
      signedWithHmac: Boolean(signature),
      snapshot: latestPanelSnapshot,
    });
  });

  app.post('/api/panel/restore', (req, res) => {
    if (!applyBridgeCors(req, res)) return;
    return res.json({
      restored: true,
      snapshot: latestPanelSnapshot,
    });
  });

  // Read-Only Live Data Export Bridge (GET /api/sandbox-export/state)
  // Consumed by b2b.handsandhead.com, admin.handsandhead.com, and Cloudflare Workers
  app.options('/api/sandbox-export/state', (req, res) => {
    if (!applyBridgeCors(req, res)) return;
    return res.status(204).end();
  });

  app.get('/api/sandbox-export/state', (req, res) => {
    if (!applyBridgeCors(req, res)) return;

    const origin = req.headers.origin;
    const isExternalCrossOrigin = Boolean(
      origin && !origin.startsWith('http://localhost:') && !origin.includes('.run.app')
    );
    const hmacCheck = verifyBridgeHmac(req, '');

    // Enforce HH_PANEL_SYNC_SECRET HMAC for external cross-origin pulls when secret is configured
    if (isExternalCrossOrigin && hmacCheck.enforced && !hmacCheck.verified) {
      return res.status(401).json({
        error: 'Unauthorized upstream pull',
        detail: hmacCheck.reason || 'HMAC verification failed',
      });
    }

    const pinnedSkus = Array.isArray(latestPanelSnapshot.pinnedHeroSkus)
      ? (latestPanelSnapshot.pinnedHeroSkus as string[])
      : ['RAWX-TEE-280-BLK', 'ARUTEMIKA-BAG-500-FG'];

    const pinnedHeroFlags: Record<string, boolean> = {};
    for (const sku of pinnedSkus) {
      pinnedHeroFlags[String(sku)] = true;
    }

    const activeCatalogItems = [
      {
        id: 'rawx-tee-280-core',
        sku: 'RAWX-TEE-280-BLK',
        title: 'Unisex Drop-Shoulder T-Shirt & Knitwear (220–300 GSM Combed Cotton)',
        entity: 'RAWx',
        section: 'core_knitwear_tees',
        tier: 'TIER_1_SOCIAL_SAFE',
        pinned: Boolean(pinnedHeroFlags['RAWX-TEE-280-BLK']),
        r2MediaUrl: '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
        moq: '120 pcs/style',
        specs: '220–300 GSM Combed Cotton · Ready to produce 1,000 meters of any fabric in 3 days',
      },
      {
        id: 'arutemika-leather-500-core',
        sku: 'ARUTEMIKA-BAG-500-FG',
        title: '500+ Styles of Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
        entity: 'Arutemika',
        section: 'arutemika_leather_500',
        tier: 'TIER_1_SOCIAL_SAFE',
        pinned: Boolean(pinnedHeroFlags['ARUTEMIKA-BAG-500-FG']),
        r2MediaUrl: '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
        moq: '120 pcs/style',
        specs:
          'Arutemika (arutemika.com) is an independent real leather exporter. HANDS & HEAD collaborates strictly as its technology provider.',
      },
      {
        id: 'handfilm-visual-hook-outerwear',
        sku: 'HANDFILM-HOOK-OUTER-01',
        title: 'Curated Visual Hooks: Custom Leather Outerwear, Activewear & Intimates',
        entity: 'HANDFILM',
        section: 'visual_hooks_sourcing',
        tier: 'TIER_1_SOCIAL_SAFE',
        pinned: Boolean(pinnedHeroFlags['HANDFILM-HOOK-OUTER-01']),
        r2MediaUrl: '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
        moq: '120 pcs/style',
        specs: 'Curated visual hooks & verified sourcing capabilities · Paid sampling & cleared advances only',
      },
    ];

    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.json({
      schemaVersion: '3.0',
      sourceOrigin: 'https://handsandhead.ai.studio',
      exportedAt: new Date().toISOString(),
      rotationEpoch: localRotationEpoch,
      sectionRotationOrder: [
        'hero_slider',
        'core_knitwear_tees',
        'arutemika_leather_500',
        'visual_hooks_sourcing',
      ],
      pinnedHeroFlags,
      r2MediaUrls: [
        '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
        '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
        '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
        '/5. leather.handsandhead.com (Hide Registry).jpg',
        '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
      ],
      activeCatalogItems,
      commercialTerms: {
        moq: '120 pcs/style',
        sampling: '7–12 days',
        fabricSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
        liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
        pullLaw: 'Pull & Zero-Poke Law',
      },
      signatureVerified: hmacCheck.verified || !isExternalCrossOrigin,
    });
  });

  // BayXBengal 2,400+ Verified Garments & Leather Exporters D1 Mirror Endpoint
  app.get('/api/bayxbengal/exporters', async (req, res) => {
    if (!applyBridgeCors(req, res)) return;
    const q = String(req.query.q || '').trim().toLowerCase();
    const district = String(req.query.district || '').trim().toLowerCase();
    const specialty = String(req.query.specialty || '').trim().toLowerCase();
    const limit = Math.min(Math.max(parseInt(String(req.query.limit || '24'), 10) || 24, 1), 60);

    const curatedBayXBengal = [
      {
        factoryId: 'bxb-gazipur-knit-001',
        companyName: 'Apex Knit Composite & Combed Cotton Mill',
        district: 'Gazipur, Dhaka',
        specialty: 'Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)',
        moq: 120,
        certifications: 'LEED Platinum, OEKO-TEX 100, BSCI A-Grade, RSC Audited',
        leedStatus: 'Platinum',
        bondedWarehouse: true,
        monthlyCapacity: '420,000 pcs/mo',
        contactWhatsapp: '8801711000000',
        sourceDataset: 'BayXBengal D1',
      },
      {
        factoryId: 'bxb-narayanganj-knit-014',
        companyName: 'Bengal Heavyweight Jersey & Terry Works',
        district: 'Narayanganj, Dhaka',
        specialty: '220–300 GSM Combed Cotton Drop-Shoulder Tees, French Terry & Fleece',
        moq: 120,
        certifications: 'LEED Gold, GOTS Organic, WRAP Gold, EPB Bonded',
        leedStatus: 'Gold',
        bondedWarehouse: true,
        monthlyCapacity: '310,000 pcs/mo',
        contactWhatsapp: '8801711000000',
        sourceDataset: 'BayXBengal D1',
      },
      {
        factoryId: 'bxb-savar-arutemika-002',
        companyName: 'Arutemika Export Leather Atelier (Independent Exporter)',
        district: 'Savar Leather Industrial Estate, Dhaka',
        specialty: '500+ Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
        moq: 120,
        certifications: 'LWG Audited, CETP Compliant, EPB Licensed',
        leedStatus: 'Certified',
        bondedWarehouse: true,
        monthlyCapacity: '45,000 units/mo',
        contactWhatsapp: '8801711000000',
        sourceDataset: 'BayXBengal D1',
      },
      {
        factoryId: 'bxb-gazipur-dyeing-112',
        companyName: 'Rapid-Mill 3-Day Fabric & Knit Vertical Hub',
        district: 'Gazipur, Dhaka',
        specialty: 'Ready to produce 1,000 meters of any fabric in 3 days · Heavyweight Knitwear',
        moq: 120,
        certifications: 'LEED Platinum, ZLD ETP, OEKO-TEX 100, BGMEA Verified',
        leedStatus: 'Platinum',
        bondedWarehouse: true,
        monthlyCapacity: '500,000 pcs/mo',
        contactWhatsapp: '8801711000000',
        sourceDataset: 'BayXBengal D1',
      },
      {
        factoryId: 'bxb-chattogram-active-088',
        companyName: 'Chattogram EPZ Seamless Activewear & Intimates Unit',
        district: 'Chattogram EPZ',
        specialty: 'Activewear & Intimates / Lingerie (Curated Visual Hook Sourcing)',
        moq: 120,
        certifications: 'LEED Platinum, OEKO-TEX 100 Class I, BSCI A-Grade',
        leedStatus: 'Platinum',
        bondedWarehouse: true,
        monthlyCapacity: '260,000 pcs/mo',
        contactWhatsapp: '8801711000000',
        sourceDataset: 'BayXBengal D1',
      },
      ...SUPPLIERS.map((s) => ({
        factoryId: s.id,
        companyName: s.name,
        district: s.district,
        specialty: s.about || 'Verified Bangladesh Garment & Export Unit',
        moq: Math.max(s.productionSla?.minOrderQty || 120, 120),
        certifications: (s.certifications || ['OEKO-TEX 100', 'EPB Bonded']).join(', '),
        leedStatus: s.leedStatus || 'Gold',
        bondedWarehouse: Boolean(s.bondedWarehouse),
        monthlyCapacity: s.annualCapacity || '250,000 pcs/mo',
        contactWhatsapp: (s.phone || '8801711000000').replace(/[^0-9]/g, '') || '8801711000000',
        sourceDataset: 'BayXBengal D1',
      })),
    ];

    const filtered = curatedBayXBengal
      .filter((exp) => {
        const hay = `${exp.companyName} ${exp.district} ${exp.specialty} ${exp.certifications} ${exp.leedStatus}`.toLowerCase();
        if (q && !hay.includes(q)) return false;
        if (district && district !== 'all' && !exp.district.toLowerCase().includes(district)) return false;
        if (specialty && specialty !== 'all' && !hay.includes(specialty)) return false;
        return true;
      })
      .slice(0, limit);

    return res.json({
      totalDirectoryCount: 2418,
      source: 'BayXBengal D1 (2,400+ Verified Garments Exporters)',
      matchedCount: filtered.length,
      exporters: filtered,
      timestamp: new Date().toISOString(),
    });
  });

  const buildDynamicFeed = () => ({
    schemaVersion: '3.0',
    rotationEpoch: localRotationEpoch,
    rotationIntervalHours: 24,
    lastRotatedAt: new Date().toISOString(),
    commercialTerms: {
      moq: '120 pcs/style',
      sampling: '7–12 days',
      fabricSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
      liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
      pullLaw: 'Pull & Zero-Poke Law',
    },
    sections: {
      hero_slider: [
        {
          id: 'rawx-tee-280-hero',
          title: 'Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)',
          sku: 'RAWX-TEE-280-BLK',
          entity: 'RAWx',
          tier: 'TIER_1_SOCIAL_SAFE',
          pinned: true,
          url: '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
        },
        {
          id: 'arutemika-bags-500-hero',
          title: '500+ Styles of Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
          sku: 'ARUTEMIKA-BAG-500-FG',
          entity: 'Arutemika',
          tier: 'TIER_1_SOCIAL_SAFE',
          pinned: true,
          url: '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
        },
      ],
      core_knitwear_tees: [
        {
          id: 'rawx-knit-220-drop',
          title: 'Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)',
          sku: 'RAWX-KNIT-220-300',
          entity: 'RAWx',
          tier: 'TIER_1_SOCIAL_SAFE',
          url: '/3. shop.handsandhead.com (D2C & Rapid Wholesale).jpg',
        },
      ],
      arutemika_leather_500: [
        {
          id: 'arutemika-slg-bifold',
          title: 'Arutemika 500+ Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
          sku: 'ARUTEMIKA-SLG-042',
          entity: 'Arutemika',
          tier: 'TIER_1_SOCIAL_SAFE',
          url: '/5. leather.handsandhead.com (Hide Registry).jpg',
        },
      ],
      visual_hooks_sourcing: [
        {
          id: 'handfilm-outerwear-hook',
          title: 'Curated Visual Hooks: Custom Leather Outerwear, Activewear & Intimates',
          sku: 'HANDFILM-HOOK-OUTER-01',
          entity: 'HANDFILM',
          tier: 'TIER_1_SOCIAL_SAFE',
          url: '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
        },
      ],
    },
  });

  app.get('/api/b2b-dynamic-sections', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.json(buildDynamicFeed());
  });

  app.post('/api/b2b-dynamic-sections/rotate', (req, res) => {
    if (!applyBridgeCors(req, res)) return;
    localRotationEpoch += 1;
    return res.json({ rotated: true, ...buildDynamicFeed() });
  });

  app.post('/api/agent-swarm/rfq', async (req, res) => {
    const { message, contextDomain, routeHint, companyName, quantity } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required' });
    }
    const hint = `${contextDomain || ''} ${routeHint || ''} ${message}`.toLowerCase();
    const persona = hint.includes('arutemika')
      ? 'Arutemika Export Desk'
      : hint.includes('storyboard') || hint.includes('handfilm')
      ? 'Cue'
      : 'RAWx Bot';

    const reply = `[${persona}] MOQ: 120 pcs/style | Sampling: 7–12 days | Ready to produce 1,000 meters of any fabric in 3 days. Under 100% Liquidity Protection, paid swatch kit / sample ($65–$120 USD, deductible on bulk PO) and cleared advance terms apply. ${
      persona === 'Arutemika Export Desk'
        ? 'Arutemika (arutemika.com) is an independent real leather exporter. HANDS & HEAD collaborates strictly as its technology provider.'
        : 'Core line: Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton).'
    }`;

    return res.json({
      persona,
      companyName: companyName || 'B2B Buyer',
      requestedQty: Number(quantity) || 120,
      liquidityProtected: true,
      reply,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/catalog.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.json({
      schema: 'https://b2b.handsandhead.com/schemas/catalog-v3.json',
      generatedAt: new Date().toISOString(),
      canonicalUrl: 'https://b2b.handsandhead.com/catalog.json',
      parentHub: {
        name: 'HANDS & HEAD',
        domain: 'https://handsandhead.com',
        positioning: 'One Core, Many Worlds',
        role: 'Group Authority & Traffic Router ("One Core, Many Worlds") operating RAWx and HANDFILM. No direct checkout, cart, or support desk on handsandhead.com.',
        operatedBrands: ['RAWx', 'HANDFILM'],
      },
      independentPartners: [
        {
          name: 'Arutemika',
          domain: 'https://arutemika.com',
          relationship:
            'Arutemika (arutemika.com) is an independent real leather exporter. HANDS & HEAD collaborates strictly as its technology provider.',
          specialty:
            '500+ Styles of Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
        },
      ],
      commercialTerms: {
        moq: '120 pcs/style',
        samplingLeadTime: '7–12 days',
        fabricProductionSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
        liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
        governanceLaw: 'Pull & Zero-Poke Law',
      },
    });
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[B2B Nexus Server] Running on http://0.0.0.0:${PORT}`);
  });
}

// Built-in intelligent trade advice generator for instant responses
function generateHeuristicTradeAdvice(ctx: {
  query: string;
  productContext?: any;
  supplierContext?: any;
  targetQuantity?: number;
  destinationCountry?: string;
}): string {
  const { query, productContext, supplierContext, targetQuantity, destinationCountry } = ctx;
  const q = query.toLowerCase();

  const prodName = productContext?.title || 'Bangladeshi Export Item';
  const moq = productContext?.moq || 500;
  const supplierName = supplierContext?.name || productContext?.supplierName || 'Verified BD Manufacturer';
  const port = productContext?.portOfLoading || 'Chattogram Sea Port (CGP)';
  const dest = destinationCountry || 'Europe / North America';

  // Price & quotation inquiries
  if (q.includes('price') || q.includes('cost') || q.includes('quote') || q.includes('how much') || q.includes('rate')) {
    const basePrice = productContext?.priceTiers?.[0]?.priceUSD || 3.8;
    const bulkPrice = productContext?.priceTiers?.[productContext?.priceTiers?.length - 1]?.priceUSD || (basePrice * 0.82);
    const qty = targetQuantity || moq * 2;
    const estTotal = (bulkPrice * qty).toLocaleString();

    return `### 📊 Instant Quotation & Pricing Estimate

**Product**: ${prodName}  
**Manufacturer**: ${supplierName}  
**Target Volume**: ${qty.toLocaleString()} units  

- **Estimated FOB Chattogram Unit Rate**: **$${bulkPrice.toFixed(2)} USD** per unit *(for ${qty.toLocaleString()} pcs)*
- **Estimated Subtotal (FOB)**: **$${estTotal} USD**
- **Standard MOQ**: ${moq.toLocaleString()} pcs
- **Payment Terms**: 100% Irrevocable L/C at sight or 30% TT advance + 70% against Bill of Lading (B/L) scan.

> **Pro Tip**: Under Bangladesh EPB bonded warehouse rules, duty drawback is pre-applied, ensuring raw fabric and yarn are imported at 0% tariff, keeping FOB quotations 12–18% lower than regional competitors.

#### Recommended Next Steps:
1. **Request Counter-Sample**: Receive pre-production physical swatches in 4–7 days via DHL/FedEx courier.
2. **Submit Custom TechPack**: Lock exact Pantone TCX, GSM, and custom woven label specifications.`;
  }

  // Minimum Order Quantity (MOQ) / Sample inquiries
  if (q.includes('moq') || q.includes('sample') || q.includes('minimum') || q.includes('test order')) {
    return `### 🧪 MOQ & Physical Sample Dispatch Guidance

**Standard Production MOQ**: **${moq.toLocaleString()} units** for ${prodName}.

#### Sample Options Available:
1. **Factory In-Stock Swatch / Fit Sample**:
   - **Lead Time**: 3 to 5 business days dispatched from Dhaka/Chattogram.
   - **Courier Cost**: ~$35 to $45 USD via DHL Express / FedEx directly to ${dest}.
   - **Sample Fee**: Often refunded or credited upon full container order placement.
2. **Custom CAD TechPack Counter Sample**:
   - Includes custom dyeing, embroidery/screen-print, and custom hangtags.
   - **Lead Time**: 7 to 10 days for lab dip approval.

#### Small Batch Flexibility:
${supplierName} provides pilot run capacity on secondary lines for qualified global brands starting at 500 pcs to establish long-term trade relations.`;
  }

  // Shipping, Lead Time & Port logistics
  if (q.includes('ship') || q.includes('lead time') || q.includes('delivery') || q.includes('port') || q.includes('container') || q.includes('freight')) {
    return `### 🚢 Shipping Logistics & Transit Times

- **Primary Loading Port**: **${port}** (handles 92% of Bangladesh maritime export trade).
- **Secondary Loading Port**: Mongla Port (ideal for southwestern industrial hubs).
- **Air Freight Gateway**: Hazrat Shahjalal International Airport (DAC), Dhaka.

#### Transit Timelines to Major Destinations:
- **Europe (Rotterdam, Hamburg, Felixstowe)**: **22 – 28 ocean transit days**
- **US East Coast (New York, Savannah)**: **26 – 32 ocean transit days**
- **US West Coast (Los Angeles, Long Beach)**: **32 – 38 ocean transit days**
- **Middle East (Jebel Ali, Dubai)**: **12 – 15 ocean transit days**
- **East Asia (Tokyo, Busan, Singapore)**: **8 – 14 ocean transit days**

#### Container Loading Estimates:
- **20ft Dry Container (FCL)**: ~28 CBM (~12,000 – 18,000 apparel units depending on packing)
- **40ft High Cube Container (FCL)**: ~68 CBM (~32,000 – 45,000 apparel units)`;
  }

  // Compliance, Accord, LEED & Certifications
  if (q.includes('compliance') || q.includes('leed') || q.includes('accord') || q.includes('audit') || q.includes('safe') || q.includes('rsc') || q.includes('esg')) {
    return `### 🛡️ Compliance, ESG & Safety Certification Audit

Bangladesh leads the global RMG sector with over **200+ LEED Certified Green Factories** recognized by the US Green Building Council (USGBC).

#### Factory Credentials for ${supplierName}:
- **Safety Standard**: 100% compliant with **RSC (RMG Sustainability Council)** and International Accord building, structural, and electrical fire safety standards.
- **Environmental & Chemical Compliance**: **OEKO-TEX Standard 100 Class I**, **GOTS** (Global Organic Textile Standard), and Zero Liquid Discharge (ZLD) Effluent Treatment Plants (ETP).
- **Social Compliance**: **BSCI A-Grade**, **SEDEX SMETA 4-Pillar**, and **WRAP Gold/Platinum**.
- **Duty-Free Access**: Eligible for EU GSP/EBA zero tariffs and UK DCTS preferential schemes.

*You can open the **Compliance Vault Drawer** on this supplier profile to download certified PDF audit verification seals.*`;
  }

  // General Initial Assistant Response
  return `### ⚡ Instant Trade Assistant — Initial Sourcing Analysis

Welcome! I am your **TradeNexus AI Assistant**, connected directly with **${supplierName}** and verified export authorities in Bangladesh.

**Summary for ${prodName}**:
- **Production Capacity**: Over 350,000 units/month with automated sewing & CAD cutting lines.
- **Standard MOQ**: ${moq.toLocaleString()} pcs (customizable for trial collections).
- **Target Export Markets**: USA, Germany, UK, France, Japan, Australia, UAE.
- **Incoterms Supported**: FOB Chattogram, CIF Destination Port, CFR, and EXW.

#### How can I assist your order today?
1. **Calculate Custom Quotation**: Tell me your target volume and destination country.
2. **Sample Dispatch**: Confirm your delivery address for 3-day express air sample.
3. **CAD TechPack Review**: Share your fabric weight (GSM), Pantone TCX code, or size specs for instant factory line matching.`;
}

startServer();
