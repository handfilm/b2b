import { Product } from '../types';
import { PRODUCTS as BASE_PRODUCTS } from './mockData';
import { FEDERATED_PRODUCTS, buildTargetRoutingUrl } from './divisions';

// Domain-tagged base products
export const SEED_SHOP_HANDSANDHEAD: Product[] = [
  {
    id: 'sh-01',
    title: 'RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans',
    categoryId: 'rmg-apparel',
    hsCode: '6203.42.00',
    description: 'Custom shuttle-loom redline selvedge denim jeans featuring authentic tan bovine leather patch embossed with RAWx on back pocket, classic 5-pocket tailoring, copper hardware, and double gold contrast stitching.',
    moq: 150,
    unit: 'Pairs',
    priceTiers: [
      { minQty: 150, maxQty: 499, priceUSD: 12.50 },
      { minQty: 500, maxQty: 1999, priceUSD: 10.20 },
      { minQty: 2000, priceUSD: 8.90 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LEED Platinum', 'Cradle to Cradle Gold', 'OEKO-TEX 100'],
    supplierId: 'sup-envoy',
    supplierName: 'Envoy Textiles & RAWx Atelier Ltd.',
    supplierVerified: true,
    supplierRating: 4.96,
    image: '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans 1.jpg',
    hoverImage: '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans  2.jpg',
    images: [
      '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans 1.jpg',
      '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans  2.jpg',
    ],
    specifications: [
      { label: 'Denim', value: '13.5 oz Redline Shuttle-Loom Selvedge' },
      { label: 'Back Patch', value: '100% Genuine Leather Debossed RAWx' },
      { label: 'Weave', value: '3x1 Right Hand Indigo Twill' },
      { label: 'Rivets', value: 'Antique Brass & Solid Copper' },
    ],
    materials: ['Organic Cotton Denim', 'Genuine Leather', 'Copper Hardware'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 45,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 58,
    deliveryDate: 'Delivery by Nov 18',
    yearsInBusiness: 18,
    totalSold: 38200,
  },
  {
    id: 'sh-02',
    title: 'RAWx Crimson Red Performance Activewear 2-Piece Athletic Set',
    categoryId: 'rmg-apparel',
    hsCode: '6114.30.00',
    description: 'Two-piece women athletic set featuring high-impact sports bra and matching high-waisted briefs with black contrast athletic strapping and signature RAWx RAWx front and back high-density graphic print.',
    moq: 100,
    unit: 'Sets',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 7.80 },
      { minQty: 500, maxQty: 1999, priceUSD: 6.40 },
      { minQty: 2000, priceUSD: 5.20 },
    ],
    leadTimeDays: 20,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX 100', 'Bluesign Certified', 'WRAP Gold'],
    supplierId: 'sup-plummy',
    supplierName: 'Plummy Fashions & Activewear Ltd.',
    supplierVerified: true,
    supplierRating: 4.95,
    image: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
    hoverImage: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set  2.jpg',
    images: [
      '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
      '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set  2.jpg',
    ],
    specifications: [
      { label: 'Fabric', value: '280 GSM Poly-Spandex 4-Way Stretch' },
      { label: 'Graphic', value: 'Bold RAWx RAWx High-Density Screenprint' },
      { label: 'Strapping', value: 'Anti-Slip Reinforced Jacquard Elastic' },
      { label: 'Seams', value: 'Chafe-Free 4-Needle Flatlock Stitching' },
    ],
    materials: ['Poly-Spandex Stretch', 'Microfiber Elastic'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 30,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 54,
    deliveryDate: 'Delivery by Nov 22',
    yearsInBusiness: 14,
    totalSold: 46000,
  },
  {
    id: 'sh-03',
    title: 'RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers',
    categoryId: 'leather-footwear',
    hsCode: '6403.51.00',
    description: 'Artisanal clean low-top sneakers crafted from full-grain white calfskin leather with contrasting black leather heel counter, silver stamped RAWx ergonomic insole, and stitched rubber cupsole.',
    moq: 100,
    unit: 'Pairs',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 28.50 },
      { minQty: 500, maxQty: 1999, priceUSD: 24.00 },
      { minQty: 2000, priceUSD: 19.80 },
    ],
    leadTimeDays: 28,
    portOfLoading: 'Chattogram Port (CGP) / Dhaka Air',
    incoterms: ['FOB', 'CIF'],
    certifications: ['LWG Gold Rated', 'SATRA Accredited', 'BSCI'],
    supplierId: 'sup-apex',
    supplierName: 'Apex Footwear & RAWx Leathercraft',
    supplierVerified: true,
    supplierRating: 4.94,
    image: '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 1.jpg',
    hoverImage: '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 2.jpg',
    images: [
      '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 1.jpg',
      '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 2.jpg',
    ],
    specifications: [
      { label: 'Upper', value: '1.6mm Full-Grain Nappa Calfskin' },
      { label: 'Insole', value: 'Cushioned Leather Footbed with RAWx Foil' },
      { label: 'Outsole', value: 'Side-Stitched Margom-Style Rubber Cupsole' },
      { label: 'Lining', value: 'Natural Breathable Calfskin Leather' },
    ],
    materials: ['Full Grain Calfskin', 'Natural Rubber'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 65,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 49,
    deliveryDate: 'Delivery by Nov 25',
    yearsInBusiness: 34,
    totalSold: 21500,
  },
  {
    id: 'sh-04',
    title: 'RAWx Artisanal Braided Calfskin Leather Cuff with Stainless Steel Shackle',
    categoryId: 'leather-footwear',
    hsCode: '7117.90.00',
    description: 'Eight-strand hand-braided black vegetable-tanned calfskin leather wrist bracelet featuring marine-grade 316L mirror-polished stainless steel buckle and shackle screw-lock hardware.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 9.50 },
      { minQty: 500, maxQty: 1999, priceUSD: 7.80 },
      { minQty: 2000, priceUSD: 6.20 },
    ],
    leadTimeDays: 18,
    portOfLoading: 'Dhaka Air / Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Silver Rated', 'ISO 9001:2015', 'RoHS Compliant'],
    supplierId: 'sup-artisan-cuff',
    supplierName: 'Savar Artisan Leather Goods & Hardware',
    supplierVerified: true,
    supplierRating: 4.92,
    image: '/rawx-leather-bracelet-01.jpg',
    hoverImage: '/rawx-leather-bracelet-02.jpg',
    images: [
      '/rawx-leather-bracelet-01.jpg',
      '/rawx-leather-bracelet-02.jpg',
    ],
    specifications: [
      { label: 'Leather', value: '8-Strand Hand-Braided Vegetable-Tanned' },
      { label: 'Hardware', value: '316L Marine Stainless Steel Shackle & Pin' },
      { label: 'Width', value: '12mm Dense Architectural Braid' },
      { label: 'Finish', value: 'Mirror Polish Anti-Tarnish' },
    ],
    materials: ['Vegetable-Tanned Calfskin', '316L Stainless Steel'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 25,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 62,
    deliveryDate: 'Delivery by Nov 15',
    yearsInBusiness: 16,
    totalSold: 18900,
  },
  {
    id: 'sh-05',
    title: '420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware',
    categoryId: 'rmg-apparel',
    hsCode: '6110.20.00',
    description: 'Heavy fleeceback loopback french terry with flatlock reinforced seams and heavyweight rib cuffs. Pre-shrunk garment dye finish.',
    moq: 150,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 150, maxQty: 499, priceUSD: 8.90 },
      { minQty: 500, maxQty: 1999, priceUSD: 7.75 },
      { minQty: 2000, priceUSD: 6.80 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['OEKO-TEX 100', 'BSCI Certified', 'GOTS'],
    supplierId: 'sup-dbl',
    supplierName: 'DBL Group (Dulal Brothers Ltd.)',
    supplierVerified: true,
    supplierRating: 4.88,
    image: '/420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware 1.jpg',
    hoverImage: null,
    images: [
      '/420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware 1.jpg',
    ],
    specifications: [
      { label: 'Fabric', value: '420 GSM 100% Combed Cotton Terry' },
      { label: 'Hardware', value: 'YKK Genuine Two-Way Antique Zipper' },
      { label: 'Rib', value: '2x2 Lycra Reinforced Rib' },
    ],
    materials: ['Combed Cotton', 'Lycra Rib'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 45,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 38,
    deliveryDate: 'Delivery by Nov 20',
    yearsInBusiness: 35,
    totalSold: 67000,
  },
  {
    id: 'sh-06',
    title: 'LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots',
    categoryId: 'leather-footwear',
    hsCode: '6403.51.00',
    description: 'Savar tannery drum-dyed oily pull-up leather. Hand-stitched Goodyear welted construction with Vibram rubber outsole.',
    moq: 100,
    unit: 'Pairs',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 34.50 },
      { minQty: 500, maxQty: 1999, priceUSD: 29.80 },
      { minQty: 2000, priceUSD: 26.00 },
    ],
    leadTimeDays: 35,
    portOfLoading: 'Chattogram Port (CGP) / Dhaka Air',
    incoterms: ['FOB', 'CIF'],
    certifications: ['LWG Gold Rated', 'SATRA Accredited', 'BSCI'],
    supplierId: 'sup-apex',
    supplierName: 'Apex Footwear & Tanning Enterprise',
    supplierVerified: true,
    supplierRating: 4.91,
    image: '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 1.jpg',
    hoverImage: '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 2.jpg',
    images: [
      '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 1.jpg',
      '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 2.jpg',
    ],
    specifications: [
      { label: 'Upper', value: '1.8-2.0mm Full Grain Pull-Up Cowhide' },
      { label: 'Sole', value: 'Goodyear Welt with Vibram Rubber' },
      { label: 'Insole', value: 'Orthopedic Leather Cushioned Bed' },
    ],
    materials: ['Full Grain Cowhide', 'Natural Rubber'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 85,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 48,
    deliveryDate: 'Delivery by Dec 02',
    yearsInBusiness: 34,
    totalSold: 18200,
  },
  {
    id: 'sh-07',
    title: 'High-Visibility EN ISO 20471 Waterproof Stormproof Workwear Shell Jacket',
    categoryId: 'rmg-apparel',
    hsCode: '6201.93.00',
    description: '3-layer ripstop polyester with breathable TPU membrane. 15,000mm hydrostatic head with 3M Scotchlite reflective bands.',
    moq: 200,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 200, maxQty: 999, priceUSD: 16.50 },
      { minQty: 1000, maxQty: 4999, priceUSD: 14.20 },
      { minQty: 5000, priceUSD: 12.50 },
    ],
    leadTimeDays: 30,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['EN ISO 20471', 'EN 343 4:4', 'LEED Platinum'],
    supplierId: 'sup-ananta',
    supplierName: 'Ananta Workwear & Technical Textiles Ltd.',
    supplierVerified: true,
    supplierRating: 4.89,
    image: null,
    images: [],
    specifications: [
      { label: 'Waterproofness', value: '15,000 mm / Breathability 10,000 g/m²' },
      { label: 'Taping', value: 'Full Seam Sealing Hot Air Melded' },
      { label: 'Reflectors', value: '3M Scotchlite 8910 Silver Segments' },
    ],
    materials: ['Recycled Polyester Ripstop', 'TPU Membrane'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 60,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 59,
    deliveryDate: 'Delivery by Nov 28',
    yearsInBusiness: 25,
    totalSold: 32000,
  },
  {
    id: 'sh-07',
    title: 'Moisture-Wicking Seamless Anti-Bacterial Performance Athletic Gym Tee',
    categoryId: 'rmg-apparel',
    hsCode: '6109.90.00',
    description: 'Santoni circular knitted 4-way stretch polyamide-elastane blend with laser-cut ventilation zones. Quick-dry silver-ion finish.',
    moq: 250,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 250, maxQty: 999, priceUSD: 4.20 },
      { minQty: 1000, maxQty: 4999, priceUSD: 3.65 },
      { minQty: 5000, priceUSD: 3.10 },
    ],
    leadTimeDays: 20,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX 100', 'Bluesign Certified'],
    supplierId: 'sup-square-fashions',
    supplierName: 'Square Fashions Limited',
    supplierVerified: true,
    supplierRating: 4.93,
    image: null,
    images: [],
    specifications: [
      { label: 'Yarn', value: '88% Micro-Nylon, 12% Spandex' },
      { label: 'Tech', value: 'Dry-Fit Hydrophilic Moisture Management' },
    ],
    materials: ['Recycled Nylon', 'Spandex'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 35,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 42,
    deliveryDate: 'Delivery by Nov 16',
    yearsInBusiness: 28,
    totalSold: 58000,
  },
  {
    id: 'sh-08',
    title: 'LWG Gold Finished Vegetable-Tanned Cowhide Minimalist Bifold Wallet',
    categoryId: 'leather-footwear',
    hsCode: '4202.31.00',
    description: 'Artisanal edge-painted vegetable tanned leather with RFID blocking brass mesh lining. Hand-creased border detail.',
    moq: 150,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 150, maxQty: 499, priceUSD: 6.80 },
      { minQty: 500, maxQty: 1999, priceUSD: 5.40 },
      { minQty: 2000, priceUSD: 4.50 },
    ],
    leadTimeDays: 18,
    portOfLoading: 'Dhaka Air (DAC) / CGP',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold', 'REACH Tested'],
    supplierId: 'sup-bay',
    supplierName: 'Bay Footwear & Leather Epz Ltd.',
    supplierVerified: true,
    supplierRating: 4.87,
    image: null,
    images: [],
    specifications: [
      { label: 'Leather', value: '1.2mm Semi-Vegetable Crust Cowhide' },
      { label: 'Security', value: 'Full RFID Shielding 13.56 MHz' },
    ],
    materials: ['Cowhide', 'RFID Shield Fabric'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 25,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 35,
    deliveryDate: 'Delivery by Nov 12',
    yearsInBusiness: 32,
    totalSold: 24000,
  },
  {
    id: 'sh-09',
    brand: 'RAWx',
    title: 'RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket',
    categoryId: 'rmg-apparel',
    hsCode: '6201.93.00',
    description: 'High-fashion minimalist stealth bomber jacket engineered with bonded matte waterproof calfskin technical shell. Seamless mandarin stand collar, reverse-coil tonal black front zipper with elongated pull tab, and ergonomic raglan flatlock articulated sleeve panels.',
    moq: 80,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 80, maxQty: 199, priceUSD: 44.00 },
      { minQty: 200, maxQty: 599, priceUSD: 38.00 },
      { minQty: 600, priceUSD: 31.50 },
    ],
    leadTimeDays: 30,
    portOfLoading: 'Chattogram Port (CGP) / Dhaka Air',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold Rated', 'Bluesign Certified', 'WRAP Platinum'],
    supplierId: 'sup-rawx-atelier',
    supplierName: 'RAWx Atelier & Performance Ltd.',
    supplierVerified: true,
    supplierRating: 4.98,
    image: '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  1.jpg',
    hoverImage: '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  2.jpg',
    images: [
      '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  1.jpg',
      '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  2.jpg',
    ],
    specifications: [
      { label: 'Shell', value: 'Matte Bonded Full-Grain Lambskin & Technical Shell' },
      { label: 'Sleeve Cut', value: 'Ergonomic Raglan Articulation with 4-Needle Seams' },
      { label: 'Collar', value: 'Seamless Anatomical Mandarin Stand Collar' },
      { label: 'Zipper', value: 'Reverse-Coil Matte Waterproof with Tech Cord Pull' },
    ],
    materials: ['Technical Matte Full-Grain Leather', 'Bonded Backing'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 70,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 59,
    deliveryDate: 'Delivery by Nov 28',
    yearsInBusiness: 14,
    totalSold: 28900,
  },
  {
    id: 'sh-10',
    brand: 'RAWx',
    title: 'RAWx Junior Runway Lookbook — Signature Red Logo Tee, Stealth Bomber, White Denim & Scarlet Sneakers',
    categoryId: 'rmg-apparel',
    hsCode: '6109.10.00',
    description: 'Complete 4-piece junior high-fashion runway lookbook collection: 220 GSM combed cotton scarlet red crewneck tee with bold black RAWx chest graphic, stealth technical raglan zip bomber, crisp white 5-pocket selvedge denim jeans, and matching scarlet red ankle-strap high-top sneakers.',
    moq: 100,
    unit: 'Sets',
    priceTiers: [
      { minQty: 100, maxQty: 299, priceUSD: 24.50 },
      { minQty: 300, maxQty: 999, priceUSD: 19.80 },
      { minQty: 1000, priceUSD: 16.20 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX 100 Class 1 (Kids)', 'GOTS Organic Cotton', 'BSCI Audited'],
    supplierId: 'sup-rawx-junior',
    supplierName: 'RAWx Junior Atelier & Export Guild',
    supplierVerified: true,
    supplierRating: 4.96,
    image: '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 1.jpg',
    hoverImage: '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 2.jpg',
    images: [
      '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 1.jpg',
      '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 2.jpg',
    ],
    specifications: [
      { label: 'Tee Fabric', value: '220 GSM Combed Compact Cotton with RAWx Graphic' },
      { label: 'Jacket', value: 'Stealth Matte Technical Raglan Lightweight Bomber' },
      { label: 'Denim Pants', value: '11 oz Pure White Bleached Stretch Selvedge Denim' },
      { label: 'Sneakers', value: 'Scarlet Red Calfskin High-Top Velcro Sneakers' },
    ],
    materials: ['Combed Organic Cotton', 'Technical Shell', 'White Denim', 'Calfskin Footwear'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 45,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 64,
    deliveryDate: 'Delivery by Nov 22',
    yearsInBusiness: 12,
    totalSold: 35100,
  },
  {
    id: 'sh-11',
    brand: 'RAWx',
    title: 'Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt',
    categoryId: 'rmg-apparel',
    hsCode: '6205.20.00',
    description: 'Charkha handspun desi cotton woven on pit looms in Comilla. Hand-dipped in organic true indigo vat fermentation 8 times.',
    moq: 60,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 60, maxQty: 199, priceUSD: 14.50 },
      { minQty: 200, maxQty: 799, priceUSD: 12.00 },
      { minQty: 800, priceUSD: 10.20 },
    ],
    leadTimeDays: 28,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['Fair Trade Handloom', 'GOTS Organic Indigo'],
    supplierId: 'sup-khadi-guild',
    supplierName: 'Comilla Khadi Handloom Export Guild',
    supplierVerified: true,
    supplierRating: 4.96,
    image: '/Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt .jpg',
    hoverImage: null,
    images: [
      '/Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt .jpg',
    ],
    specifications: [
      { label: 'Yarn', value: 'Handspun Desi Khadi Cotton 32s' },
      { label: 'Dye', value: 'Living Fermented Organic Indigo Vat' },
      { label: 'Buttons', value: 'Natural Mother-of-Pearl Shell' },
    ],
    materials: ['Handspun Khadi Cotton', 'Organic Indigo', 'MOP Shell'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 40,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 53,
    deliveryDate: 'Delivery by Dec 01',
    yearsInBusiness: 16,
    totalSold: 12400,
  },
  {
    id: 'sh-12',
    brand: 'RAWx',
    title: 'Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket Trio',
    categoryId: 'jute-eco',
    hsCode: '4602.19.00',
    description: 'Coil-sewn natural unbleached golden jute rope interlocked with wild river palm leaf fiber. Sturdy carrying loop handles.',
    moq: 80,
    unit: 'Sets of 3',
    priceTiers: [
      { minQty: 80, maxQty: 299, priceUSD: 11.20 },
      { minQty: 300, maxQty: 999, priceUSD: 9.40 },
      { minQty: 1000, priceUSD: 7.80 },
    ],
    leadTimeDays: 22,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['100% Bio-compostable', 'SEDEX SMETA'],
    supplierId: 'sup-akij-jute',
    supplierName: 'Akij Jute Mills Limited',
    supplierVerified: true,
    supplierRating: 4.91,
    image: '/Bulk Custom Batch • Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket TrioCoil-sewn.jpg',
    images: [
      '/Bulk Custom Batch • Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket TrioCoil-sewn.jpg',
    ],
    specifications: [
      { label: 'Sizes', value: 'Large 35cm, Medium 28cm, Small 22cm' },
      { label: 'Material', value: '70% Jute Twine, 30% Date Palm Leaf' },
    ],
    materials: ['Golden Jute', 'Palm Leaf Fiber'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 30,
    customizationOffered: true,
    sourceDomain: 'jute.handsandhead.com',
    reorderRate: 47,
    deliveryDate: 'Delivery by Nov 20',
    yearsInBusiness: 29,
    totalSold: 38000,
  },
  {
    id: 'sh-13',
    brand: 'RAWx',
    title: 'Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole / Shawl',
    categoryId: 'handicrafts-brass',
    hsCode: '6214.10.00',
    description: 'UNESCO Intangible Cultural Heritage geometric floral weave woven on wooden throw-shuttle pit loom by Demra master weavers. Featherlight drape.',
    moq: 25,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 25, maxQty: 99, priceUSD: 32.00 },
      { minQty: 100, maxQty: 299, priceUSD: 27.50 },
      { minQty: 300, priceUSD: 23.00 },
    ],
    leadTimeDays: 35,
    portOfLoading: 'Dhaka Air (DAC) / CGP Port',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['UNESCO Heritage Craft Registry', 'Silk Mark Bangladesh'],
    supplierId: 'sup-demra-jamdani',
    supplierName: 'Demra Jamdani Weaving Guild',
    supplierVerified: true,
    supplierRating: 4.99,
    image: '/Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole  ShawlUNESCO Intangible Cultural Heritage.jpg',
    images: [
      '/Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole  ShawlUNESCO Intangible Cultural Heritage.jpg',
    ],
    specifications: [
      { label: 'Weave', value: 'Discontinuous Weft Jamdani Supplementary' },
      { label: 'Count', value: '100s Pure Mulberry Organza Silk' },
      { label: 'Dimension', value: '75 cm x 200 cm' },
    ],
    materials: ['Mulberry Silk', 'Fine Zari Thread'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 65,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 72,
    deliveryDate: 'Delivery by Dec 08',
    yearsInBusiness: 16,
    totalSold: 6500,
  },
  {
    id: 'sh-14',
    brand: 'RAWx',
    title: 'Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases',
    categoryId: 'ceramics-tableware',
    hsCode: '6912.00.00',
    description: 'Kagojipara pottery guild wheel-thrown terracotta with organic matte ash glaze finish. Breathable root aeration for high-end boutique plant decor.',
    moq: 60,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 60, maxQty: 199, priceUSD: 6.50 },
      { minQty: 200, maxQty: 799, priceUSD: 5.20 },
      { minQty: 800, priceUSD: 4.10 },
    ],
    leadTimeDays: 20,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['100% Lead-Free Clay', 'Fair Trade Certified'],
    supplierId: 'sup-shinepukur',
    supplierName: 'Shinepukur Ceramics Ltd.',
    supplierVerified: true,
    supplierRating: 4.90,
    image: '/Bulk Custom Batch • Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases .jpg',
    images: [
      '/Bulk Custom Batch • Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases .jpg',
    ],
    specifications: [
      { label: 'Clay', value: 'High Density Alluvial Clay Soil' },
      { label: 'Finish', value: 'Unglazed Porous Body with Ash Ring Lip' },
    ],
    materials: ['Natural Alluvial Clay', 'Wood Ash Glaze'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 25,
    customizationOffered: true,
    sourceDomain: 'shop.handsandhead.com',
    reorderRate: 44,
    deliveryDate: 'Delivery by Nov 19',
    yearsInBusiness: 29,
    totalSold: 21000,
  },
];

// Independent Real Leather Exporter: Arutemika (arutemika.com)
// HANDS & HEAD collaborates strictly as its technology provider. Zero RAWx tags allowed here.
export const SEED_ARUTEMIKA_HANDSANDHEAD: Product[] = [
  {
    id: 'ar-01',
    brand: 'Arutemika',
    sku: 'ARTM-101',
    title: 'Arutemika Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag',
    categoryId: 'leather-footwear',
    hsCode: '4202.21.00',
    description: 'Architectural origami-fold base crafted from supple full-grain drum-dyed calfskin leather. Four signature colorways (Noir Black, Espresso Brown, Cognac Tan, Oxblood Burgundy) with silver-debossed Arutemika mark.',
    moq: 50,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 50, maxQty: 149, priceUSD: 38.00 },
      { minQty: 150, maxQty: 499, priceUSD: 32.50 },
      { minQty: 500, priceUSD: 27.00 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Dhaka Air (DAC) / CGP Port',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold Rated', 'ISO 9001:2015', 'OEKO-TEX Leather Standard'],
    supplierId: 'sup-arutemika',
    supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
    supplierVerified: true,
    supplierRating: 4.99,
    image: '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
    hoverImage: '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 2.jpg',
    images: [
      '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
      '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 2.jpg',
    ],
    specifications: [
      { label: 'Color Editions', value: 'Noir Black, Espresso Brown, Cognac Tan, Oxblood Burgundy' },
      { label: 'Leather Grade', value: '1.4mm Full-Grain Drum-Dyed Bovine Calfskin' },
      { label: 'Geometry', value: 'Origami Fold Base with Inward Slouch Drape' },
      { label: 'Exporter', value: 'Arutemika (arutemika.com) — Independent Real Leather Exporter' },
    ],
    materials: ['Full-Grain Calfskin', 'Cotton Twill Lining', 'Edge Enamel'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 65,
    customizationOffered: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'Arutemika · Independent Leather Exporter',
    provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
    reorderRate: 72,
    deliveryDate: 'Delivery by Nov 20',
    yearsInBusiness: 18,
    totalSold: 19400,
  },
  {
    id: 'ar-02',
    brand: 'Arutemika',
    sku: 'ARTM-102',
    title: 'Arutemika Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp',
    categoryId: 'leather-footwear',
    hsCode: '7117.90.00',
    description: 'Artisanal men\'s double-row 8-strand round braided vegetable-tanned calfskin wrist cuff. Coupled with custom marine surgical-grade 316L stainless steel dual-finish magnetic slide-lock closure.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 299, priceUSD: 11.50 },
      { minQty: 300, maxQty: 999, priceUSD: 9.20 },
      { minQty: 1000, priceUSD: 7.40 },
    ],
    leadTimeDays: 18,
    portOfLoading: 'Dhaka Air (DAC) / CGP Port',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Silver Rated', 'RoHS Compliant', 'ISO 9001:2015'],
    supplierId: 'sup-arutemika',
    supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
    supplierVerified: true,
    supplierRating: 4.97,
    image: '/arutemika-braided-magnetic-bracelet-01.jpg',
    hoverImage: '/arutemika-braided-magnetic-bracelet-02.jpg',
    images: [
      '/arutemika-braided-magnetic-bracelet-01.jpg',
      '/arutemika-braided-magnetic-bracelet-02.jpg',
    ],
    specifications: [
      { label: 'Braid Structure', value: 'Dual 8-Strand Architectural Round Braid' },
      { label: 'Clasp Hardware', value: '316L Surgical Stainless Steel (Satin/Mirror)' },
      { label: 'Lock Core', value: 'High-Flux Neodymium Magnetic Slide Pin' },
      { label: 'Leather', value: 'Vegetable-Tanned Aniline Dyed Black Bovine' },
    ],
    materials: ['Vegetable-Tanned Leather', '316L Stainless Steel', 'Neodymium Core'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 28,
    customizationOffered: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'Arutemika · Independent Leather Exporter',
    provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
    reorderRate: 66,
    deliveryDate: 'Delivery by Nov 16',
    yearsInBusiness: 16,
    totalSold: 32600,
  },
  {
    id: 'ar-09',
    brand: 'Arutemika',
    sku: 'ARTM-103',
    title: 'Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle',
    categoryId: 'leather-footwear',
    hsCode: '4202.11.00',
    description: 'Export-grade full-grain vegetable-tanned cowhide cabin weekender duffle with solid brass YKK Excella zippers, reinforced harness handles, and detachable shoulder strap.',
    moq: 50,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 50, maxQty: 149, priceUSD: 62.00 },
      { minQty: 150, maxQty: 499, priceUSD: 52.00 },
      { minQty: 500, priceUSD: 44.50 },
    ],
    leadTimeDays: 28,
    portOfLoading: 'Chattogram Port (CGP) / DAC Air',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold Rated', 'ISO 9001:2015', 'Zero Synthetic PU'],
    supplierId: 'sup-arutemika',
    supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
    supplierVerified: true,
    supplierRating: 4.98,
    image: '/Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle.jpg',
    hoverImage: null,
    images: [
      '/Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle.jpg',
    ],
    specifications: [
      { label: 'Hide', value: '1.8mm Full-Grain Vegetable-Tanned Cowhide' },
      { label: 'Hardware', value: 'Solid Cast Brass Buckles & YKK Zippers' },
      { label: 'Exporter', value: 'Arutemika (arutemika.com) — Independent Real Leather Exporter' },
    ],
    materials: ['Full-Grain Veg-Tan Cowhide', 'Solid Brass', 'Heavy Cotton Canvas Lining'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 95,
    customizationOffered: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'Arutemika · Independent Leather Exporter',
    provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
    reorderRate: 68,
    deliveryDate: 'Delivery by Nov 25',
    yearsInBusiness: 18,
    totalSold: 14800,
  },
  {
    id: 'ar-10',
    brand: 'Arutemika',
    sku: 'ARTM-104',
    title: 'Arutemika Executive Slim Full-Grain Leather Briefcase',
    categoryId: 'leather-footwear',
    hsCode: '4202.11.00',
    description: 'Structured executive slim laptop briefcase cut from drum-dyed full-grain cowhide with hand-burnished edges, padded 16-inch sleeve, and brushed stainless hardware.',
    moq: 50,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 50, maxQty: 149, priceUSD: 49.00 },
      { minQty: 150, maxQty: 499, priceUSD: 42.00 },
      { minQty: 500, priceUSD: 36.50 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP) / DAC Air',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold Rated', 'ISO 9001:2015'],
    supplierId: 'sup-arutemika',
    supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
    supplierVerified: true,
    supplierRating: 4.98,
    image: '/Arutemika Executive Slim Full-Grain Leather Briefcase.jpg',
    hoverImage: null,
    images: [
      '/Arutemika Executive Slim Full-Grain Leather Briefcase.jpg',
    ],
    specifications: [
      { label: 'Hide', value: '1.6mm Full-Grain Drum-Dyed Cowhide' },
      { label: 'Capacity', value: '16-inch Laptop Compartment & Document Organizer' },
      { label: 'Exporter', value: 'Arutemika (arutemika.com) — Independent Real Leather Exporter' },
    ],
    materials: ['Full-Grain Cowhide', 'Brushed Stainless Hardware', 'Twill Lining'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 80,
    customizationOffered: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'Arutemika · Independent Leather Exporter',
    provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
    reorderRate: 64,
    deliveryDate: 'Delivery by Nov 24',
    yearsInBusiness: 18,
    totalSold: 11200,
  },
  {
    id: 'ar-11',
    brand: 'Arutemika',
    sku: 'ARTM-105',
    title: 'Arutemika Artisan Full-Grain Cowhide Work Tote',
    categoryId: 'leather-footwear',
    hsCode: '4202.21.00',
    description: 'Minimalist architectural work tote stitched from thick unsplit full-grain cowhide with reinforced saddle-stitched shoulder straps and raw-edge beeswax burnishing.',
    moq: 50,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 50, maxQty: 149, priceUSD: 36.00 },
      { minQty: 150, maxQty: 499, priceUSD: 30.50 },
      { minQty: 500, priceUSD: 25.80 },
    ],
    leadTimeDays: 22,
    portOfLoading: 'Chattogram Port (CGP) / DAC Air',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold Rated', 'REACH Compliant'],
    supplierId: 'sup-arutemika',
    supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
    supplierVerified: true,
    supplierRating: 4.97,
    image: '/Arutemika Artisan Full-Grain Cowhide Work Tote.jpg',
    hoverImage: null,
    images: [
      '/Arutemika Artisan Full-Grain Cowhide Work Tote.jpg',
    ],
    specifications: [
      { label: 'Hide', value: '1.7mm Unsplit Full-Grain Cowhide' },
      { label: 'Stitching', value: 'Heavy Waxed Bonded Nylon Saddle Stitch' },
      { label: 'Exporter', value: 'Arutemika (arutemika.com) — Independent Real Leather Exporter' },
    ],
    materials: ['Full-Grain Cowhide', 'Solid Brass Rivets'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 60,
    customizationOffered: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'Arutemika · Independent Leather Exporter',
    provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
    reorderRate: 61,
    deliveryDate: 'Delivery by Nov 21',
    yearsInBusiness: 18,
    totalSold: 16900,
  },
  {
    id: 'ar-12',
    brand: 'Arutemika',
    sku: 'ARTM-106',
    title: 'Arutemika Full-Grain Braided Cowhide Bracelet (316L Stainless Steel Clasp)',
    categoryId: 'leather-footwear',
    hsCode: '7117.90.00',
    description: 'Hand-braided genuine full-grain cowhide wrist bracelet paired with brushed 316L surgical stainless steel bayonet clasp. Zero synthetic PU.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 299, priceUSD: 9.80 },
      { minQty: 300, maxQty: 999, priceUSD: 7.90 },
      { minQty: 1000, priceUSD: 6.40 },
    ],
    leadTimeDays: 16,
    portOfLoading: 'Dhaka Air (DAC) / CGP Port',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Silver Rated', 'RoHS Compliant'],
    supplierId: 'sup-arutemika',
    supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
    supplierVerified: true,
    supplierRating: 4.97,
    image: '/Arutemika Full-Grain Braided Cowhide Bracelet (316L Stainless Steel Clasp).jpg',
    hoverImage: null,
    images: [
      '/Arutemika Full-Grain Braided Cowhide Bracelet (316L Stainless Steel Clasp).jpg',
    ],
    specifications: [
      { label: 'Leather', value: 'Full-Grain Vegetable-Tanned Cowhide Braid' },
      { label: 'Clasp', value: '316L Surgical Stainless Steel' },
      { label: 'Exporter', value: 'Arutemika (arutemika.com) — Independent Real Leather Exporter' },
    ],
    materials: ['Full-Grain Cowhide', '316L Stainless Steel'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 24,
    customizationOffered: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'Arutemika · Independent Leather Exporter',
    provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
    reorderRate: 65,
    deliveryDate: 'Delivery by Nov 17',
    yearsInBusiness: 18,
    totalSold: 27400,
  },
];

// Helper color swatch generator for Shein-style variant browsing
const APPAREL_SWATCHES = [
  { name: 'Pitch Black', hex: '#18181b', inStock: true },
  { name: 'Raw Indigo', hex: '#1e3a8a', inStock: true },
  { name: 'Heather Grey', hex: '#94a3b8', inStock: true },
  { name: 'Off White', hex: '#f8fafc', inStock: true },
  { name: 'Forest Olive', hex: '#365314', inStock: true },
];

const JUTE_SWATCHES = [
  { name: 'Golden Jute', hex: '#d97706', inStock: true },
  { name: 'Unbleached Desi', hex: '#fef3c7', inStock: true },
  { name: 'Charcoal Black', hex: '#27272a', inStock: true },
  { name: 'Sage Leaf', hex: '#4d7c0f', inStock: true },
];

const LEATHER_SWATCHES = [
  { name: 'Cognac Saddle', hex: '#9a3412', inStock: true },
  { name: 'Espresso Brown', hex: '#451a03', inStock: true },
  { name: 'Midnight Jet', hex: '#09090b', inStock: true },
];

const CRAFT_SWATCHES = [
  { name: 'Living Indigo', hex: '#1d4ed8', inStock: true },
  { name: 'Terracotta Red', hex: '#b45309', inStock: true },
  { name: 'Raw Desi Khadi', hex: '#e2e8f0', inStock: true },
  { name: 'Burnished Brass', hex: '#eab308', inStock: true },
];

export const CLUB_STREETWEAR_PRODUCTS: Product[] = [
  {
    id: 'club-rmg-01',
    title: 'Adidas Arsenal FC Golden Cannon Trefoil Streetwear Tee',
    categoryId: 'rmg-apparel',
    divisionSlug: 'rmg-knits',
    divisionTitle: 'RMG Knits',
    sourceDomain: 'rmg.handsandhead.com',
    targetRoutingUrl: buildTargetRoutingUrl('rmg.handsandhead.com', 'RAWX-CLUB-01'),
    sku: 'RAWX-CLUB-01',
    hsCode: '6109.10',
    description: 'Custom heavy 280 GSM single jersey streetwear t-shirt featuring metallic golden cannon silicone print and vintage trefoil branding.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 5.40 },
      { minQty: 500, maxQty: 1999, priceUSD: 4.80 },
      { minQty: 2000, priceUSD: 4.20 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX Standard 100 Class I', 'EPB Verified'],
    supplierId: 'sup-dhaka-knits',
    supplierName: 'Dhaka Knitting & Dyeing Mills Ltd.',
    supplierVerified: true,
    supplierRating: 4.95,
    brand: 'Adidas',
    club: 'Arsenal FC',
    frontPrint: 'Golden Cannon Trefoil',
    image: '/adidas-arsenal-fc-golden-cannon-trefoil-tee.jpg',
    images: [
      '/adidas-arsenal-fc-golden-cannon-trefoil-tee.jpg',
      '/adidas-arsenal-fc-golden-cannon-trefoil-tee-back.jpg',
      '/adidas-arsenal-fc-golden-cannon-trefoil-tee-detail.jpg',
      '/adidas-arsenal-fc-golden-cannon-trefoil-tee-print.jpg',
    ],
    specifications: [
      { label: 'Fabric', value: '100% Combed Ring-Spun Cotton' },
      { label: 'Weight', value: '280 GSM Heavy Single Jersey' },
      { label: 'Print', value: 'High-Density Metallic Silicone' },
      { label: 'Fit', value: 'Drop-Shoulder Relaxed Boxy' },
    ],
    materials: ['Combed Cotton', 'Silicone Print'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 20,
    customizationOffered: true,
    reorderRate: 88,
    deliveryDate: 'Delivery by Oct 28',
    yearsInBusiness: 24,
    totalSold: 14500,
    bestseller: true,
    trendingRank: '#1 in Squad Streetwear',
    colorVariants: [
      { name: 'Pitch Black', hex: '#111827' },
      { name: 'Arsenal Crimson', hex: '#991b1b' },
      { name: 'Cannon Gold', hex: '#d97706' },
    ],
  },
  {
    id: 'club-rmg-02',
    title: 'Adidas Bayern Munich Telekom Trefoil Heritage Tee',
    categoryId: 'rmg-apparel',
    divisionSlug: 'rmg-knits',
    divisionTitle: 'RMG Knits',
    sourceDomain: 'rmg.handsandhead.com',
    targetRoutingUrl: buildTargetRoutingUrl('rmg.handsandhead.com', 'RAWX-CLUB-02'),
    sku: 'RAWX-CLUB-02',
    hsCode: '6109.10',
    description: 'Authentic retro European heritage squad t-shirt with signature T-Mobile chest branding and classic trefoil emblem.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 5.30 },
      { minQty: 500, maxQty: 1999, priceUSD: 4.75 },
      { minQty: 2000, priceUSD: 4.15 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['GOTS Organic', 'OEKO-TEX Class I'],
    supplierId: 'sup-apex-mills',
    supplierName: 'Apex Spinning & Weaving Mills',
    supplierVerified: true,
    supplierRating: 4.92,
    brand: 'Adidas',
    club: 'Bayern Munich',
    frontPrint: 'Telekom Trefoil Heritage',
    image: '/adidas-bayern-munich-telekom-trefoil-tee.jpg',
    images: [
      '/adidas-bayern-munich-telekom-trefoil-tee.jpg',
      '/adidas-bayern-munich-telekom-trefoil-tee-back.jpg',
      '/adidas-bayern-munich-telekom-trefoil-tee-detail.jpg',
      '/adidas-bayern-munich-telekom-trefoil-tee-print.jpg',
    ],
    specifications: [
      { label: 'Fabric', value: '100% Organic Combed Cotton' },
      { label: 'Weight', value: '260 GSM Mid-Heavy' },
      { label: 'Print', value: 'Discharge Screen Print' },
      { label: 'Fit', value: 'European Boxy Athletic' },
    ],
    materials: ['Organic Cotton'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 20,
    customizationOffered: true,
    reorderRate: 82,
    deliveryDate: 'Delivery by Oct 29',
    yearsInBusiness: 31,
    totalSold: 9800,
    bestseller: false,
    colorVariants: [
      { name: 'Bavaria Red', hex: '#b91c1c' },
      { name: 'Optic White', hex: '#f8fafc' },
      { name: 'Deep Navy', hex: '#1e3a8a' },
    ],
  },
  {
    id: 'club-rmg-03',
    title: 'Adidas Real Madrid Acid Purple Trefoil Oversized Tee',
    categoryId: 'rmg-apparel',
    divisionSlug: 'rmg-knits',
    divisionTitle: 'RMG Knits',
    sourceDomain: 'rmg.handsandhead.com',
    targetRoutingUrl: buildTargetRoutingUrl('rmg.handsandhead.com', 'RAWX-CLUB-03'),
    sku: 'RAWX-CLUB-03',
    hsCode: '6109.10',
    description: 'Contemporary acid-washed royal purple heavyweight streetwear blank featuring high-density Real Madrid crest and retro trefoil graphic.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 5.50 },
      { minQty: 500, maxQty: 1999, priceUSD: 4.90 },
      { minQty: 2000, priceUSD: 4.30 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['LEED Platinum Certified', 'ISO 9001:2015'],
    supplierId: 'sup-square-fashions',
    supplierName: 'Square Fashions Ltd.',
    supplierVerified: true,
    supplierRating: 4.98,
    brand: 'Adidas',
    club: 'Real Madrid',
    frontPrint: 'Acid Purple Crown Trefoil',
    image: '/adidas-real-madrid-acid-purple-trefoil-tee.jpg',
    images: [
      '/adidas-real-madrid-acid-purple-trefoil-tee.jpg',
      '/adidas-real-madrid-acid-purple-trefoil-tee-back.jpg',
      '/adidas-real-madrid-acid-purple-trefoil-tee-detail.jpg',
      '/adidas-real-madrid-acid-purple-trefoil-tee-print.jpg',
    ],
    specifications: [
      { label: 'Fabric', value: '100% Combed Cotton' },
      { label: 'Weight', value: '300 GSM Ultra-Heavyweight' },
      { label: 'Print', value: 'Puff Print + High-Density' },
      { label: 'Wash', value: 'Mineral Acid Vintage Wash' },
    ],
    materials: ['Combed Cotton'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 22,
    customizationOffered: true,
    reorderRate: 91,
    deliveryDate: 'Delivery by Oct 30',
    yearsInBusiness: 28,
    totalSold: 18200,
    bestseller: true,
    trendingRank: '#1 in Acid Washed',
    colorVariants: [
      { name: 'Acid Purple', hex: '#6b21a8' },
      { name: 'Royal Gold', hex: '#eab308' },
      { name: 'Charcoal', hex: '#1f2937' },
    ],
  },
  {
    id: 'club-rmg-04',
    title: 'Adidas Real Madrid BenQ Siemens Classic Retro Tee',
    categoryId: 'rmg-apparel',
    divisionSlug: 'rmg-knits',
    divisionTitle: 'RMG Knits',
    sourceDomain: 'rmg.handsandhead.com',
    targetRoutingUrl: buildTargetRoutingUrl('rmg.handsandhead.com', 'RAWX-CLUB-04'),
    sku: 'RAWX-CLUB-04',
    hsCode: '6109.10',
    description: 'Historic Galacticos era retro tribute kit t-shirt in pure optic white with BenQ Siemens chest graphic and contrasting trim.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 5.25 },
      { minQty: 500, maxQty: 1999, priceUSD: 4.70 },
      { minQty: 2000, priceUSD: 4.10 },
    ],
    leadTimeDays: 20,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX Certified', 'EPB Export Benchmark'],
    supplierId: 'sup-beximco-apparels',
    supplierName: 'Beximco Apparels Industrial Cluster',
    supplierVerified: true,
    supplierRating: 4.93,
    brand: 'Adidas',
    club: 'Real Madrid',
    frontPrint: 'BenQ Siemens Galacticos',
    image: '/adidas-real-madrid-benq-siemens-tee.jpg',
    images: [
      '/adidas-real-madrid-benq-siemens-tee.jpg',
      '/adidas-real-madrid-benq-siemens-tee-back.jpg',
    ],
    specifications: [
      { label: 'Fabric', value: '100% Combed Cotton' },
      { label: 'Weight', value: '240 GSM' },
      { label: 'Print', value: 'Flock Screen Print' },
      { label: 'Fit', value: 'Relaxed Retro Cut' },
    ],
    materials: ['Combed Cotton'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 20,
    customizationOffered: true,
    reorderRate: 77,
    deliveryDate: 'Delivery by Nov 02',
    yearsInBusiness: 35,
    totalSold: 11400,
    bestseller: false,
    colorVariants: [
      { name: 'Blanco White', hex: '#ffffff' },
      { name: 'Galactico Navy', hex: '#1e3a8a' },
    ],
  },
  {
    id: 'club-rmg-05',
    title: 'Air Jordan PSG Qatar Airways Gold Shield Streetwear Tee',
    categoryId: 'rmg-apparel',
    divisionSlug: 'rmg-knits',
    divisionTitle: 'RMG Knits',
    sourceDomain: 'rmg.handsandhead.com',
    targetRoutingUrl: buildTargetRoutingUrl('rmg.handsandhead.com', 'RAWX-CLUB-05'),
    sku: 'RAWX-CLUB-05',
    hsCode: '6109.10',
    description: 'Premium Parisian luxury streetwear collaboration featuring gold metallic PSG shield crest and Jumpman flight graphic on 300 GSM dense jersey.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 5.80 },
      { minQty: 500, maxQty: 1999, priceUSD: 5.20 },
      { minQty: 2000, priceUSD: 4.60 },
    ],
    leadTimeDays: 25,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX Certified', 'EPB Export Spec'],
    supplierId: 'sup-hameem-cluster',
    supplierName: 'Ha-Meem Group Industrial City',
    supplierVerified: true,
    supplierRating: 4.96,
    brand: 'Jordan x PSG',
    club: 'Paris Saint-Germain',
    frontPrint: 'Jumpman Gold Shield',
    image: '/air-jordan-psg-qatar-airways-gold-shield-tee.jpg',
    images: ['/air-jordan-psg-qatar-airways-gold-shield-tee.jpg'],
    specifications: [
      { label: 'Fabric', value: '100% Combed Cotton' },
      { label: 'Weight', value: '300 GSM' },
      { label: 'Print', value: 'DTF + Gold Foil Accent' },
      { label: 'Fit', value: 'Oversized Streetwear' },
    ],
    materials: ['Combed Cotton'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 24,
    customizationOffered: true,
    reorderRate: 89,
    deliveryDate: 'Delivery by Nov 04',
    yearsInBusiness: 38,
    totalSold: 21000,
    bestseller: true,
    trendingRank: '#1 in Parisian Streetwear',
    colorVariants: [
      { name: 'Parisian Black', hex: '#0f172a' },
      { name: 'Matte Gold', hex: '#ca8a04' },
    ],
  },
  {
    id: 'club-rmg-06',
    title: 'Cactus Jack x FC Barcelona Travis Scott Limited Edition Tee',
    categoryId: 'rmg-apparel',
    divisionSlug: 'rmg-knits',
    divisionTitle: 'RMG Knits',
    sourceDomain: 'rmg.handsandhead.com',
    targetRoutingUrl: buildTargetRoutingUrl('rmg.handsandhead.com', 'RAWX-CLUB-06'),
    sku: 'RAWX-CLUB-06',
    hsCode: '6109.10',
    description: 'Exclusive music x football capsule streetwear tee with distressed vintage wash, cracked puff print detailing, and heavy gauge knit construction.',
    moq: 100,
    unit: 'Pieces',
    priceTiers: [
      { minQty: 100, maxQty: 499, priceUSD: 6.20 },
      { minQty: 500, maxQty: 1999, priceUSD: 5.50 },
      { minQty: 2000, priceUSD: 4.90 },
    ],
    leadTimeDays: 28,
    portOfLoading: 'Chattogram Port (CGP)',
    incoterms: ['FOB', 'CIF'],
    certifications: ['OEKO-TEX Certified', 'EPB Benchmark'],
    supplierId: 'sup-epyllion-knit',
    supplierName: 'Epyllion Knitwear Division',
    supplierVerified: true,
    supplierRating: 4.94,
    brand: 'Cactus Jack',
    club: 'FC Barcelona',
    frontPrint: 'Cactus Jack Cross & Blaugrana',
    image: '/cactus-jack-fc-barcelona-travis-scott-tee.jpg',
    images: ['/cactus-jack-fc-barcelona-travis-scott-tee.jpg'],
    specifications: [
      { label: 'Fabric', value: '100% Heavy Combed Cotton' },
      { label: 'Weight', value: '320 GSM Double-Faced' },
      { label: 'Print', value: 'Distressed Cracked Puff' },
      { label: 'Fit', value: 'Boxy Skater Silhouette' },
    ],
    materials: ['Heavy Cotton'],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 25,
    customizationOffered: true,
    reorderRate: 94,
    deliveryDate: 'Delivery by Nov 05',
    yearsInBusiness: 22,
    totalSold: 16800,
    bestseller: true,
    trendingRank: '#1 in Limited Editions',
    colorVariants: [
      { name: 'Washed Charcoal', hex: '#374151' },
      { name: 'Blaugrana Crimson', hex: '#831843' },
    ],
  },
];

// Combine federated showcase and base seeds, mapping each product to its dedicated satellite division
export const ALL_INITIAL_PRODUCTS: Product[] = [
  ...FEDERATED_PRODUCTS,
  ...BASE_PRODUCTS.map((p, idx) => {
    const isCraft = p.categoryId === 'handicrafts-brass' || p.categoryId === 'ceramics-tableware' || idx % 2 === 1;
    const isJute = p.categoryId === 'jute-eco';
    const isLeather = p.categoryId === 'leather-footwear';
    const swatches = isJute ? JUTE_SWATCHES : isLeather ? LEATHER_SWATCHES : isCraft ? CRAFT_SWATCHES : APPAREL_SWATCHES;
    
    // Determine federated division
    let divisionSlug = 'rmg-knits';
    let divisionTitle = 'RMG Knits';
    let sourceDomain = 'rmg.handsandhead.com';
    let provenance = 'OEKO-TEX Organic';

    if (p.categoryId === 'jute-eco') {
      divisionSlug = 'golden-jute';
      divisionTitle = 'Golden Jute & Eco';
      sourceDomain = 'jute.handsandhead.com';
      provenance = '100% Biodegradable Eco';
    } else if (p.categoryId === 'home-textiles') {
      divisionSlug = 'home-textiles';
      divisionTitle = 'Home Textiles & Linens';
      sourceDomain = 'textile.handsandhead.com';
      provenance = 'Zero-Twist 650 GSM';
    } else if (p.categoryId === 'leather-footwear') {
      if (idx % 3 === 0) {
        divisionSlug = 'leather-cuffs';
        divisionTitle = 'RAWx Leather & Hardware';
        sourceDomain = 'bracelets.handsandhead.com';
        provenance = 'Surgical Steel & Latigo';
      } else if (idx % 3 === 1) {
        divisionSlug = 'leather-harness';
        divisionTitle = 'RAWx Leather Gear & Harness';
        sourceDomain = 'harness.handsandhead.com';
        provenance = 'Heavy Harness Grade';
      } else {
        divisionSlug = 'tannery-hides';
        divisionTitle = 'RAWx Full-Grain Leather';
        sourceDomain = 'leather.handsandhead.com';
        provenance = 'Full-Grain Veg-Tan';
      }
    } else if (p.title.toLowerCase().includes('denim') || p.title.toLowerCase().includes('jacket')) {
      divisionSlug = 'heavy-outerwear';
      divisionTitle = 'Heavy Outerwear & Denim';
      sourceDomain = 'jacket.handsandhead.com';
      provenance = 'LEED Platinum Selvedge';
    } else if (idx % 3 === 0) {
      divisionSlug = 'commercial-blanks';
      divisionTitle = 'Ready Commercial Blanks';
      sourceDomain = 'shop.handsandhead.com';
      provenance = 'D2C Commercial Lot';
    }

    const sku = p.sku || `RAWX-${(idx + 100).toString().padStart(4, '0')}`;
    const targetRoutingUrl = buildTargetRoutingUrl(sourceDomain, sku);

    return {
      ...p,
      brand: p.brand || 'RAWx',
      sku,
      divisionSlug,
      divisionTitle,
      sourceDomain,
      targetRoutingUrl,
      provenance: p.provenance || provenance,
      fobPort: p.fobPort || 'Chattogram Port (CGP)',
      gsmSpec: p.specifications?.[0]?.value || 'Certified EPB Export Standard',
      reorderRate: p.reorderRate || (25 + ((idx * 7) % 45)),
      deliveryDate: p.deliveryDate || `Delivery by Oct ${18 + (idx % 12)}`,
      yearsInBusiness: p.yearsInBusiness || (5 + (idx % 25)),
      totalSold: p.totalSold || (1500 + idx * 2400),
      colorVariants: swatches.slice(0, 3 + (idx % 3)),
      bestseller: idx % 3 === 0,
      trendingRank: idx === 0 ? '#1 in Organic Cotton' : idx === 1 ? '#1 in Selvedge Denim' : idx % 2 === 0 ? `Top ${10 + (idx * 3)}% Reordered` : undefined,
      artisanDirect: isCraft || divisionSlug === 'leather-cuffs',
    };
  }),
  ...SEED_SHOP_HANDSANDHEAD.map((p, idx) => {
    const sku = `RAWX-SH-${(idx + 10).toString()}`;
    const resolvedDomain = p.sourceDomain || 'shop.handsandhead.com';
    return {
      ...p,
      brand: 'RAWx',
      sku,
      divisionSlug: p.categoryId === 'jute-eco' ? 'golden-jute' : 'commercial-blanks',
      divisionTitle: p.categoryId === 'jute-eco' ? 'Golden Jute & Eco' : 'RAWx Apparel & Knitwear',
      sourceDomain: resolvedDomain,
      targetRoutingUrl: buildTargetRoutingUrl(resolvedDomain, sku),
      provenance: 'RAWx Production Lot',
      fobPort: 'Chattogram Port (CGP)',
      gsmSpec: p.specifications?.[0]?.value || 'Heavyweight Export Blank',
      colorVariants: APPAREL_SWATCHES.slice(0, 4),
      bestseller: idx === 0 || idx === 1,
      trendingRank: idx === 0 ? '#1 High-Density 240 GSM' : idx === 1 ? '#2 Raw Selvedge Shuttle-Loom' : undefined,
      artisanDirect: false,
    };
  }),
  ...SEED_ARUTEMIKA_HANDSANDHEAD.map((p, idx) => {
    const sku = p.sku || `ARTM-${(idx + 101).toString()}`;
    return {
      ...p,
      brand: 'Arutemika',
      sku,
      divisionSlug: 'flagship-leather',
      divisionTitle: 'Arutemika · Independent Leather Exporter',
      sourceDomain: 'arutemika.com',
      targetRoutingUrl: buildTargetRoutingUrl('arutemika.com', sku),
      provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
      fobPort: 'Chattogram Port (CGP)',
      gsmSpec: p.specifications?.[0]?.value || 'Full-Grain Real Leather Spec',
      colorVariants: LEATHER_SWATCHES,
      bestseller: idx === 0,
      trendingRank: idx === 0 ? '#1 Independent Leather Export' : undefined,
      artisanDirect: true,
    };
  }),
  ...CLUB_STREETWEAR_PRODUCTS,
];

// Procedural infinite generator to supply unlimited products on scroll
export function generateMoreProducts(
  page: number,
  pageSize: number = 8,
  sourceDomainFilter?: string,
  categoryFilter?: string,
  searchQuery?: string,
  divisionFilter?: string
): Product[] {
  let pool = [...ALL_INITIAL_PRODUCTS];

  if (divisionFilter && divisionFilter !== 'all') {
    pool = pool.filter((p) => p.divisionSlug === divisionFilter);
  }

  if (sourceDomainFilter && sourceDomainFilter !== 'all') {
    if (sourceDomainFilter === 'arutemika.handsandhead.com' || sourceDomainFilter === 'arutemika.com') {
      pool = pool.filter((p) => p.sourceDomain === 'arutemika.com' || p.sourceDomain === 'arutemika.handsandhead.com');
    } else {
      pool = pool.filter((p) => p.sourceDomain === sourceDomainFilter);
    }
  }

  if (categoryFilter && categoryFilter !== 'all') {
    pool = pool.filter((p) => p.categoryId === categoryFilter);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    pool = pool.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.divisionTitle && p.divisionTitle.toLowerCase().includes(q)) ||
        (p.materials && p.materials.some((m) => m.toLowerCase().includes(q))) ||
        (p.supplierName && p.supplierName.toLowerCase().includes(q))
    );
  }

  if (pool.length === 0) return [];

  // Generate unique procedural items for higher pages so user can scroll indefinitely
  const effectivePageIndex = Math.max(0, page > 0 ? page - 1 : 0);
  const results: Product[] = [];
  const startIndex = effectivePageIndex * pageSize;

  for (let i = 0; i < pageSize; i++) {
    const virtualIndex = startIndex + i;
    const poolIndex = ((virtualIndex % pool.length) + pool.length) % pool.length;
    const baseItem = pool[poolIndex];
    if (!baseItem) continue;

    const cycle = Math.floor(Math.max(0, virtualIndex) / pool.length);

    if (cycle === 0) {
      results.push(baseItem);
    } else {
      const variationAdjectives = [
        'Premium Export Spec',
        'Bulk Custom Batch',
        'Rapid Turnaround Edition',
        'Eco-Wash Sustainable',
        'Organic Certified Lot',
        'High-Tensile Contract',
        'Private Label Ready',
      ];
      const adj = variationAdjectives[cycle % variationAdjectives.length];
      const baseMoq = baseItem.moq || 100;
      const newMoq = Math.max(50, Math.round(baseMoq * (0.8 + ((cycle * 0.15) % 0.6))));
      const priceMultiplier = 0.92 + ((cycle * 0.05) % 0.25);

      const modifiedPriceTiers = (baseItem.priceTiers || []).map((t) => ({
        ...t,
        priceUSD: Number((t.priceUSD * priceMultiplier).toFixed(2)),
      }));

      const newSku = `${baseItem.sku || 'RAWX'}-c${cycle}-v${i}`;
      const newUrl = buildTargetRoutingUrl(baseItem.sourceDomain || 'b2b.handsandhead.com', newSku);
      const generatedTitle = `${adj} • ${baseItem.title}`;
      const matchedRootImage = resolveCatalogRootImage(generatedTitle, baseItem.categoryId);
      const matchedImages = resolveCatalogImages(generatedTitle, matchedRootImage);

      results.push({
        ...baseItem,
        id: `${baseItem.id}-c${cycle}-v${i}`,
        sku: newSku,
        title: generatedTitle,
        image: matchedRootImage,
        images: matchedImages,
        moq: newMoq,
        priceTiers: modifiedPriceTiers,
        targetRoutingUrl: newUrl,
        reorderRate: Math.min(88, Math.max(18, (baseItem.reorderRate || 35) + ((cycle * 3) % 15))),
        totalSold: (baseItem.totalSold || 1000) + cycle * 3500 + i * 400,
        deliveryDate: `Delivery by Nov ${10 + ((virtualIndex * 3) % 20)}`,
      });
    }
  }

  return results;
}

/**
 * Intelligent image resolver that maps product titles directly to verified root filenames.
 * Returns null if no exact matching uploaded photo exists.
 */
export function resolveCatalogRootImage(title: string, categoryId?: string): string | null {
  const cleanTitle = (title || '').trim();

  // 1. Direct title lookup in verified map
  if (PRODUCT_IMAGE_FILE_MAP[cleanTitle]) {
    return PRODUCT_IMAGE_FILE_MAP[cleanTitle];
  }

  // 2. Check with Rapid Turnaround Edition prefix
  const withRapid = `Rapid Turnaround Edition • ${cleanTitle}`;
  if (PRODUCT_IMAGE_FILE_MAP[withRapid]) {
    return PRODUCT_IMAGE_FILE_MAP[withRapid];
  }

  // 3. Check with Bulk Custom Batch prefix
  const withBulk = `Bulk Custom Batch • ${cleanTitle}`;
  if (PRODUCT_IMAGE_FILE_MAP[withBulk]) {
    return PRODUCT_IMAGE_FILE_MAP[withBulk];
  }

  // 4. Strip variation prefixes and check
  const stripped = cleanTitle.replace(/^(Bulk Custom Batch|Rapid Turnaround Edition|Premium Export Spec|Eco-Wash Sustainable|Organic Certified Lot|High-Tensile Contract|Private Label Ready)\s*[•·-]\s*/i, '').trim();
  if (PRODUCT_IMAGE_FILE_MAP[stripped]) {
    return PRODUCT_IMAGE_FILE_MAP[stripped];
  }
  if (PRODUCT_IMAGE_FILE_MAP[`Rapid Turnaround Edition • ${stripped}`]) {
    return PRODUCT_IMAGE_FILE_MAP[`Rapid Turnaround Edition • ${stripped}`];
  }
  if (PRODUCT_IMAGE_FILE_MAP[`Bulk Custom Batch • ${stripped}`]) {
    return PRODUCT_IMAGE_FILE_MAP[`Bulk Custom Batch • ${stripped}`];
  }

  // 5. Check without trailing suffixes like 'Throw'
  const noThrow = cleanTitle.replace(/\s+Throw$/i, '').trim();
  if (PRODUCT_IMAGE_FILE_MAP[noThrow]) {
    return PRODUCT_IMAGE_FILE_MAP[noThrow];
  }
  if (PRODUCT_IMAGE_FILE_MAP[`Rapid Turnaround Edition • ${noThrow}`]) {
    return PRODUCT_IMAGE_FILE_MAP[`Rapid Turnaround Edition • ${noThrow}`];
  }

  // 6. Normalized fuzzy lookup for slight variations (% vs _, extra spaces, etc.)
  const normTarget = cleanTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normTarget.length >= 8) {
    for (const [mapKey, mapVal] of Object.entries(PRODUCT_IMAGE_FILE_MAP)) {
      const normKey = mapKey.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normKey === normTarget || normKey.includes(normTarget) || normTarget.includes(normKey)) {
        return mapVal;
      }
    }
  }

  // Strictly return null if no exact matching uploaded image exists
  return null;
}

/**
 * Resolves full multi-angle image array for carousel and detailed zoom viewer.
 */
export function resolveCatalogImages(title: string, defaultImage?: string | null): string[] {
  const cleanTitle = (title || '').trim();
  const stripped = cleanTitle.replace(/^(Bulk Custom Batch|Rapid Turnaround Edition|Premium Export Spec|Eco-Wash Sustainable|Organic Certified Lot|High-Tensile Contract|Private Label Ready)\s*[•·-]\s*/i, '').trim();

  if (PRODUCT_MULTI_IMAGE_MAP[cleanTitle] && PRODUCT_MULTI_IMAGE_MAP[cleanTitle].length > 0) {
    return PRODUCT_MULTI_IMAGE_MAP[cleanTitle];
  }
  if (PRODUCT_MULTI_IMAGE_MAP[stripped] && PRODUCT_MULTI_IMAGE_MAP[stripped].length > 0) {
    return PRODUCT_MULTI_IMAGE_MAP[stripped];
  }
  if (PRODUCT_MULTI_IMAGE_MAP[`Rapid Turnaround Edition • ${stripped}`] && PRODUCT_MULTI_IMAGE_MAP[`Rapid Turnaround Edition • ${stripped}`].length > 0) {
    return PRODUCT_MULTI_IMAGE_MAP[`Rapid Turnaround Edition • ${stripped}`];
  }
  if (PRODUCT_MULTI_IMAGE_MAP[`Bulk Custom Batch • ${stripped}`] && PRODUCT_MULTI_IMAGE_MAP[`Bulk Custom Batch • ${stripped}`].length > 0) {
    return PRODUCT_MULTI_IMAGE_MAP[`Bulk Custom Batch • ${stripped}`];
  }

  const rootImg = defaultImage || resolveCatalogRootImage(title);
  return rootImg ? [rootImg] : [];
}

export const PRODUCT_MULTI_IMAGE_MAP: Record<string, string[]> = {
  'RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans': [
    '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans 1.jpg',
    '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans  2.jpg',
  ],
  'RAWx Crimson Red Performance Activewear 2-Piece Athletic Set': [
    '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
    '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set  2.jpg',
  ],
  'RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers': [
    '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 1.jpg',
    '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 2.jpg',
    '/rawx-leather-sneakers-01.jpg',
    '/rawx-leather-sneakers-02.jpg',
    '/rawx-leather-sneakers-alt.jpg',
    '/rawx-leather-sneakers-base.jpg',
  ],
  'RAWx Artisanal Braided Calfskin Leather Cuff with Stainless Steel Shackle': [
    '/rawx-leather-bracelet-01.jpg',
    '/rawx-leather-bracelet-02.jpg',
    '/rawx-leather-bracelet-alt.jpg',
    '/rawx-leather-bracelet-base.jpg',
  ],
  '420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware': [
    '/420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware 1.jpg',
    '/420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware 2.jpg',
  ],
  'LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots': [
    '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 1.jpg',
    '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 2.jpg',
    '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots  1.jpg',
  ],
  'ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag': [
    '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
    '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 2.jpg',
    '/arutemika-origami-tote-01.jpg',
    '/arutemika-origami-tote-02.jpg',
  ],
  'ARUTEMIKA Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp': [
    '/arutemika-braided-magnetic-bracelet-01.jpg',
    '/arutemika-braided-magnetic-bracelet-02.jpg',
  ],
  'RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket': [
    '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  1.jpg',
    '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  2.jpg',
    '/rawx-stealth-jacket-01.jpg',
  ],
  'RAWx Junior Runway Lookbook — Signature Red Logo Tee, Stealth Bomber, White Denim & Scarlet Sneakers': [
    '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 1.jpg',
    '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 2.jpg',
  ],
  'Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt': [
    '/Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt .jpg',
    '/Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt_.jpg',
  ],
  'Bulk Custom Batch • Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt': [
    '/Bulk Custom Batch • Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-ShirtCharkha handspun desi cotton woven on pit looms in Comilla 2.jpg',
    '/Bulk Custom Batch • Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-ShirtCharkha handspun desi cotton woven on pit looms in Comilla.jpg',
    '/Bulk Custom Batch • Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-ShirtCharkha handspun desi cotton woven on pit looms in Comilla. .jpg',
  ],
  'Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole / Shawl': [
    '/Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole  ShawlUNESCO Intangible Cultural Heritage.jpg',
    '/Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole  ShawlUNESCO Intangible Cultural Heritage geometric floral weave woven.jpg',
  ],
  'Adidas Arsenal FC Golden Cannon Trefoil Streetwear Tee': [
    '/adidas-arsenal-fc-golden-cannon-trefoil-tee.jpg',
    '/adidas-arsenal-fc-golden-cannon-trefoil-tee-back.jpg',
    '/adidas-arsenal-fc-golden-cannon-trefoil-tee-detail.jpg',
    '/adidas-arsenal-fc-golden-cannon-trefoil-tee-print.jpg',
  ],
  'Adidas Bayern Munich Telekom Trefoil Heritage Tee': [
    '/adidas-bayern-munich-telekom-trefoil-tee.jpg',
    '/adidas-bayern-munich-telekom-trefoil-tee-back.jpg',
    '/adidas-bayern-munich-telekom-trefoil-tee-detail.jpg',
    '/adidas-bayern-munich-telekom-trefoil-tee-print.jpg',
  ],
  'Adidas Real Madrid Acid Purple Trefoil Oversized Tee': [
    '/adidas-real-madrid-acid-purple-trefoil-tee.jpg',
    '/adidas-real-madrid-acid-purple-trefoil-tee-back.jpg',
    '/adidas-real-madrid-acid-purple-trefoil-tee-detail.jpg',
    '/adidas-real-madrid-acid-purple-trefoil-tee-print.jpg',
  ],
  'Adidas Real Madrid BenQ Siemens Classic Retro Tee': [
    '/adidas-real-madrid-benq-siemens-tee.jpg',
    '/adidas-real-madrid-benq-siemens-tee-back.jpg',
  ],
  'Adidas Real Madrid Emerald Stripes Fly Better Tee': [
    '/adidas-real-madrid-emerald-stripes-emirates-tee.jpg',
    '/adidas-real-madrid-fly-better-emerald-tee.jpg',
  ],
  'Air Jordan PSG Qatar Airways Gold Shield Streetwear Tee': [
    '/air-jordan-psg-qatar-airways-gold-shield-tee.jpg',
  ],
  'Cactus Jack x FC Barcelona Travis Scott Limited Edition Tee': [
    '/cactus-jack-fc-barcelona-travis-scott-tee.jpg',
  ],
};

export const PRODUCT_IMAGE_FILE_MAP: Record<string, string> = {
  // Exact Bulk Custom Batch mapped filenames
  'Bulk Custom Batch • ARUTEMIKA Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp': '/Bulk Custom Batch • ARUTEMIKA Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless ClaspArtisanal.jpg',
  'Bulk Custom Batch • Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket Trio': '/Bulk Custom Batch • Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket TrioCoil-sewn.jpg',
  'Bulk Custom Batch • Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt': '/Bulk Custom Batch • Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-ShirtCharkha handspun desi cotton woven on pit looms in Comilla 2.jpg',
  'Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole / Shawl': '/Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole  ShawlUNESCO Intangible Cultural Heritage.jpg',
  'Bulk Custom Batch • Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases': '/Bulk Custom Batch • Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases .jpg',
  'Bulk Custom Batch • RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket': '/Bulk Custom Batch • RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket .jpg',
  'Bulk Custom Batch • RAWx Junior Runway Lookbook — Signature Red Logo Tee, Stealth Bomber, White Denim & Scarlet Sneakers': '/Bulk Custom Batch • RAWx Junior Runway Lookbook — Signature Red Logo Tee, Stealth Bomber, White Denim & Scarlet SneakersComplete 4-piece junior high-fashion .jpg',

  // Exact Rapid Turnaround Edition mapped filenames
  'Rapid Turnaround Edition • 100% Organic Combed Ring-Spun Cotton Heavyweight Crewneck T-Shirt': '/Rapid Turnaround Edition • 100_ Organic Combed Ring-Spun Cotton Heavyweight Crewneck T-Shirt.jpg',
  'Rapid Turnaround Edition • 12.5 oz Sustainable Indigo Selvedge Stretch Denim Jeans (Laser Finished)': '/Rapid Turnaround Edition • 12.5 oz Sustainable Indigo Selvedge Stretch Denim Jeans (Laser Finished).jpg',
  'Rapid Turnaround Edition • 14.5 oz Shuttle-Loom Raw Redline Selvedge Denim Chore Jacket': '/Rapid Turnaround Edition • 14.5 oz Shuttle-Loom Raw Redline Selvedge Denim Chore JacketAuthentic.jpg',
  'Rapid Turnaround Edition • 240 GSM Combed Ring-Spun Cotton Drop-Shoulder Heavy Tee': '/Rapid Turnaround Edition • 240 GSM Combed Ring-Spun Cotton Drop-Shoulder Heavy TeeHeavy single jersey with silicon enzyme wash.jpg',
  'Rapid Turnaround Edition • 300 GSM Heavyweight French Terry Blank Boxy Crewneck Sweatshirt Lot': '/Rapid Turnaround Edition • 300 GSM Heavyweight French Terry Blank Boxy Crewneck Sweatshirt Lot.jpg',
  'Rapid Turnaround Edition • 420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware': '/Rapid Turnaround Edition • 420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware .jpg',
  'Rapid Turnaround Edition • 650 GSM Combed Zero-Twist Ring-Spun Hotel Luxury Bath Towel (100% Cotton)': '/Rapid Turnaround Edition • 650 GSM Combed Zero-Twist Ring-Spun Hotel Luxury Bath Towel (100_ Cotton).jpg',
  'Rapid Turnaround Edition • 650 GSM Zero-Twist Long-Staple Combed Cotton 6-Piece Hotel Bath Towel Set': '/Rapid Turnaround Edition • 650 GSM Zero-Twist Long-Staple Combed Cotton 6-Piece Hotel Bath Towel Set.jpg',
  'Rapid Turnaround Edition • ARUTEMIKA Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp': '/Rapid Turnaround Edition • ARUTEMIKA Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp .jpg',
  'Rapid Turnaround Edition • Arutemika Goodyear Welted Full-Grain Veg-Tan Leather Chelsea Boots': '/Rapid Turnaround Edition • Arutemika Goodyear Welted Full-Grain Veg-Tan Leather Chelsea BootsBenchmade by master cordwainers with cork bed filling.jpg',
  'Rapid Turnaround Edition • ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag': '/Rapid Turnaround Edition • ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag .jpg',
  'Rapid Turnaround Edition • Bridle Leather Double-Wrap Cuff with CNC 316L Surgical Stainless Shackle': '/Rapid Turnaround Edition • Bridle Leather Double-Wrap Cuff with CNC 316L Surgical Stainless Shackle.jpg',
  'Rapid Turnaround Edition • Fine Translucent Bone China 20-Piece Luxury Dinnerware Set (Gold Rimmed)': '/Rapid Turnaround Edition • Fine Translucent Bone China 20-Piece Luxury Dinnerware Set (Gold Rimmed).jpg',
  'Rapid Turnaround Edition • Food-Grade Hydrocarbon-Free Golden Jute Coffee & Grain Burlap Sacks': '/Rapid Turnaround Edition • Food-Grade Hydrocarbon-Free Golden Jute Coffee & Grain Burlap Sacks.jpg',
  'Rapid Turnaround Edition • Frozen Wild-Caught Black Tiger Shrimp (Raw Head-on Shell-on, IQF Grade A)': '/Rapid Turnaround Edition • Frozen Wild-Caught Black Tiger Shrimp (Raw Head-on Shell-on, IQF Grade A) .jpg',
  'Rapid Turnaround Edition • Full-Grain Vegetable-Tanned Cow Leather Oxford Dress Shoes (Goodyear Welted)': '/Rapid Turnaround Edition • Full-Grain Vegetable-Tanned Cow Leather Oxford Dress Shoes (Goodyear Welted).jpg',
  'Rapid Turnaround Edition • Handcrafted Heritage Nakshi Kantha Silk & Cotton Embroidered Quilt': '/Rapid Turnaround Edition • Handcrafted Heritage Nakshi Kantha Silk & Cotton Embroidered Quilt.jpg',
  'Rapid Turnaround Edition • Heavy Structural Latigo Harness Suspender System with Solid Brass Trigger Snaps': '/Rapid Turnaround Edition • Heavy Structural Latigo Harness Suspender System with Solid Brass Trigger Snaps.jpg',
  'Rapid Turnaround Edition • High-Visibility EN ISO 20471 Waterproof Stormproof Workwear Shell Jacket': '/Rapid Turnaround Edition • High-Visibility EN ISO 20471 Waterproof Stormproof Workwear Shell Jacket .jpg',
  'Rapid Turnaround Edition • LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots': '/Rapid Turnaround Edition • LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots .jpg',
  'Rapid Turnaround Edition • LWG Gold Finished Vegetable-Tanned Cowhide Minimalist Bifold Wallet': '/Rapid Turnaround Edition • LWG Gold Finished Vegetable-Tanned Cowhide Minimalist Bifold Wallet .jpg',
  'Rapid Turnaround Edition • Moisture-Wicking Seamless Anti-Bacterial Performance Athletic Gym Tee': '/Rapid Turnaround Edition • Moisture-Wicking Seamless Anti-Bacterial Performance Athletic Gym Tee .jpg',
  'Rapid Turnaround Edition • Natural Grade-A Hydrocarbon-Free Golden Jute Hessian Burlap Bags (A-Twill)': '/Rapid Turnaround Edition • Natural Grade-A Hydrocarbon-Free Golden Jute Hessian Burlap Bags (A-Twill) .jpg',
  'Rapid Turnaround Edition • RAWx Artisanal Braided Calfskin Leather Cuff with Stainless Steel Shackle': '/Rapid Turnaround Edition • RAWx Artisanal Braided Calfskin Leather Cuff with Stainless Steel Shackle.jpg',
  'Rapid Turnaround Edition • RAWx Crimson Red Performance Activewear 2-Piece Athletic Set': '/Rapid Turnaround Edition • RAWx Crimson Red Performance Activewear 2-Piece Athletic Set .jpg',
  'Rapid Turnaround Edition • RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers': '/Rapid Turnaround Edition • RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers .jpg',
  'Rapid Turnaround Edition • Savar Tannery Finished Veg-Tan Full Grain Crust Bovine Leather Sides (22-26 sq ft)': '/Rapid Turnaround Edition • Savar Tannery Finished Veg-Tan Full Grain Crust Bovine Leather Sides (22-26 sq ft) .jpg',

  // Unprefixed Core Items Synced to User Uploads
  '240 GSM Combed Ring-Spun Cotton Drop-Shoulder Heavy Tee': '/Rapid Turnaround Edition • 240 GSM Combed Ring-Spun Cotton Drop-Shoulder Heavy TeeHeavy single jersey with silicon enzyme wash.jpg',
  '14.5 oz Shuttle-Loom Raw Redline Selvedge Denim Chore Jacket': '/Rapid Turnaround Edition • 14.5 oz Shuttle-Loom Raw Redline Selvedge Denim Chore JacketAuthentic.jpg',
  'Food-Grade Hydrocarbon-Free Golden Jute Coffee & Grain Burlap Sacks': '/Rapid Turnaround Edition • Food-Grade Hydrocarbon-Free Golden Jute Coffee & Grain Burlap Sacks.jpg',
  'Arutemika Goodyear Welted Full-Grain Veg-Tan Leather Chelsea Boots': '/Rapid Turnaround Edition • Arutemika Goodyear Welted Full-Grain Veg-Tan Leather Chelsea BootsBenchmade by master cordwainers with cork bed filling.jpg',
  'Bridle Leather Double-Wrap Cuff with CNC 316L Surgical Stainless Shackle': '/Rapid Turnaround Edition • Bridle Leather Double-Wrap Cuff with CNC 316L Surgical Stainless Shackle.jpg',
  'Heavy Structural Latigo Harness Suspender System with Solid Brass Trigger Snaps': '/Rapid Turnaround Edition • Heavy Structural Latigo Harness Suspender System with Solid Brass Trigger Snaps.jpg',
  '650 GSM Zero-Twist Long-Staple Combed Cotton 6-Piece Hotel Bath Towel Set': '/Rapid Turnaround Edition • 650 GSM Zero-Twist Long-Staple Combed Cotton 6-Piece Hotel Bath Towel Set.jpg',
  'Savar Tannery Finished Veg-Tan Full Grain Crust Bovine Leather Sides (22-26 sq ft)': '/Rapid Turnaround Edition • Savar Tannery Finished Veg-Tan Full Grain Crust Bovine Leather Sides (22-26 sq ft) .jpg',
  '300 GSM Heavyweight French Terry Blank Boxy Crewneck Sweatshirt Lot': '/Rapid Turnaround Edition • 300 GSM Heavyweight French Terry Blank Boxy Crewneck Sweatshirt Lot.jpg',
  '100% Organic Combed Ring-Spun Cotton Heavyweight Crewneck T-Shirt': '/Rapid Turnaround Edition • 100_ Organic Combed Ring-Spun Cotton Heavyweight Crewneck T-Shirt.jpg',
  '12.5 oz Sustainable Indigo Selvedge Stretch Denim Jeans (Laser Finished)': '/Rapid Turnaround Edition • 12.5 oz Sustainable Indigo Selvedge Stretch Denim Jeans (Laser Finished).jpg',
  'Natural Grade-A Hydrocarbon-Free Golden Jute Hessian Burlap Bags (A-Twill)': '/Rapid Turnaround Edition • Natural Grade-A Hydrocarbon-Free Golden Jute Hessian Burlap Bags (A-Twill) .jpg',
  'Full-Grain Vegetable-Tanned Cow Leather Oxford Dress Shoes (Goodyear Welted)': '/Rapid Turnaround Edition • Full-Grain Vegetable-Tanned Cow Leather Oxford Dress Shoes (Goodyear Welted).jpg',
  'Fine Translucent Bone China 20-Piece Luxury Dinnerware Set (Gold Rimmed)': '/Rapid Turnaround Edition • Fine Translucent Bone China 20-Piece Luxury Dinnerware Set (Gold Rimmed).jpg',
  '650 GSM Combed Zero-Twist Ring-Spun Hotel Luxury Bath Towel (100% Cotton)': '/Rapid Turnaround Edition • 650 GSM Combed Zero-Twist Ring-Spun Hotel Luxury Bath Towel (100_ Cotton).jpg',
  'Frozen Wild-Caught Black Tiger Shrimp (Raw Head-on Shell-on, IQF Grade A)': '/Rapid Turnaround Edition • Frozen Wild-Caught Black Tiger Shrimp (Raw Head-on Shell-on, IQF Grade A) .jpg',
  'Handcrafted Heritage Nakshi Kantha Silk & Cotton Embroidered Quilt': '/Rapid Turnaround Edition • Handcrafted Heritage Nakshi Kantha Silk & Cotton Embroidered Quilt.jpg',
  'Handcrafted Heritage Nakshi Kantha Silk & Cotton Embroidered Quilt Throw': '/Rapid Turnaround Edition • Handcrafted Heritage Nakshi Kantha Silk & Cotton Embroidered Quilt.jpg',
  'High-Visibility EN ISO 20471 Waterproof Stormproof Workwear Shell Jacket': '/Rapid Turnaround Edition • High-Visibility EN ISO 20471 Waterproof Stormproof Workwear Shell Jacket .jpg',
  'Moisture-Wicking Seamless Anti-Bacterial Performance Athletic Gym Tee': '/Rapid Turnaround Edition • Moisture-Wicking Seamless Anti-Bacterial Performance Athletic Gym Tee .jpg',
  'LWG Gold Finished Vegetable-Tanned Cowhide Minimalist Bifold Wallet': '/Rapid Turnaround Edition • LWG Gold Finished Vegetable-Tanned Cowhide Minimalist Bifold Wallet .jpg',
  'Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket Trio': '/Bulk Custom Batch • Biodegradable Braided Jute & Sustainable Palm Leaf Storage Basket TrioCoil-sewn.jpg',
  'Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole / Shawl': '/Bulk Custom Batch • Jamdani Floral Motif Handwoven Pure Mulberry Silk Stole  ShawlUNESCO Intangible Cultural Heritage.jpg',
  'Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases': '/Bulk Custom Batch • Natural Clay Terracotta Minimalist Plant Pots & Ceramic Glazed Vases .jpg',

  // RAWx & Arutemika Exact Mapped Items
  'RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans': '/RAWx 13.5 oz Raw Indigo Selvedge Denim Heritage 5-Pocket Jeans 1.jpg',
  'RAWx Crimson Red Performance Activewear 2-Piece Athletic Set': '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
  'RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers': '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 1.jpg',
  'RAWx Artisanal Braided Calfskin Leather Cuff with Stainless Steel Shackle': '/rawx-leather-bracelet-01.jpg',
  '420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware': '/420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware 1.jpg',
  'LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots': '/LWG Gold Certified Full Grain Cowhide Leather Goodyear Welted Boots 1.jpg',
  'ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag': '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
  'Arutemika Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag': '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
  'ARUTEMIKA Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp': '/arutemika-braided-magnetic-bracelet-01.jpg',
  'Arutemika Double 8-Strand Braided Leather Cuff Bracelet with 316L Stainless Clasp': '/arutemika-braided-magnetic-bracelet-01.jpg',
  'Arutemika Hand-Lasted Goodyear Welted Full-Grain Leather Service Boot': '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
  'RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket': '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  1.jpg',
  'RAWx Junior Runway Lookbook — Signature Red Logo Tee, Stealth Bomber, White Denim & Scarlet Sneakers': '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 1.jpg',
  'Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt': '/Handspun Khadi Indigo Handloom Men’s Kurta & Casual Over-Shirt .jpg',

  // Exact Apparel & Accessories in Root
  'Architectural 260–300 GSM Heavyweight Box-Tee (Custom Graphic / Screen-Print Ready)': '/Architectural 260–300 GSM Heavyweight Box-Tee (Custom Graphic _ Screen-Print Ready).jpg',
  'Garment-Dyed Dual-Tone Ombre Dip-Dye Boxy Fit Tee': '/Garment-Dyed Dual-Tone Ombre Dip-Dye Boxy Fit Tee.jpg',
  'Acid-Washed Vintage Heavyweight Streetwear Blank': '/Acid-Washed Vintage Heavyweight Streetwear Blank.jpg',
  'Architectural 300 GSM Double-Faced Heavyweight Box-Tee': '/Architectural 300 GSM Double-Faced Heavyweight Box-Tee.jpg',
  'Garment-Dyed Carbon Charcoal Mineral-Wash Streetwear Tee': '/Garment-Dyed Carbon Charcoal Mineral-Wash Streetwear Tee.jpg',
  'Optic White 280 GSM Heavyweight Box-Tee (Screen-Print Ready)': '/Optic White 280 GSM Heavyweight Box-Tee (Screen-Print Ready).jpg',
  'Forest Emerald Garment-Dyed Relaxed Boxy Fit Tee': '/Forest Emerald Garment-Dyed Relaxed Boxy Fit Tee.jpg',
  'Deep Burgundy Pigment-Dyed Heavyweight Streetwear Blank': '/Deep Burgundy Pigment-Dyed Heavyweight Streetwear Blank.jpg',
  'Acid-Washed Vintage Dual-Tone Ombre Oversized Tee': '/Acid-Washed Vintage Dual-Tone Ombre Oversized Tee.jpg',
  'Washed Lavender 260 GSM Vintage Enzyme Streetwear Tee': '/Washed Lavender 260 GSM Vintage Enzyme Streetwear Tee.jpg',
  'Pitch Black & Crimson Contrast-Stitch Heavyweight Box-Tee': '/Pitch Black & Crimson Contrast-Stitch Heavyweight Box-Tee.jpg',
  'Deep Pine Green 280 GSM Architectural Box-Tee': '/Deep Pine Green 280 GSM Architectural Box-Tee.jpg',
  'Natural Raw Ecru Unbleached Heavyweight Cotton Blank': '/Natural Raw Ecru Unbleached Heavyweight Cotton Blank.jpg',
  'Garment-Dyed Dual-Tone Sage & Chalk Ombre Boxy Fit Tee': '/Garment-Dyed Dual-Tone Sage & Chalk Ombre Boxy Fit Tee.jpg',
  'Olive Moss Vintage Mineral Wash Heavyweight Box Blank': '/Olive Moss Vintage Mineral Wash Heavyweight Box Blank.jpg',
  'Pitch Black Architectural 300 GSM Heavyweight Box-Tee': '/Pitch Black Architectural 300 GSM Heavyweight Box-Tee.jpg',
  'Acid-Washed Vintage Charcoal Heavyweight Skater Blank': '/Acid-Washed Vintage Charcoal Heavyweight Skater Blank.jpg',
  'Dual-Tone Mineral Wash Sand & Slate Heavyweight Tee': '/Dual-Tone Mineral Wash Sand & Slate Heavyweight Tee.jpg',
  'Architectural 260 GSM Minimalist Drop-Shoulder Studio Tee': '/Architectural 260 GSM Minimalist Drop-Shoulder Studio Tee.jpg',
  'Raw-Edge Hemmed Vintage Acid-Washed Box-Tee': '/Raw-Edge Hemmed Vintage Acid-Washed Box-Tee.jpg',
  'Garment-Dyed Dual-Tone Sunset Ombre Dip-Dye Boxy Tee': '/Garment-Dyed Dual-Tone Sunset Ombre Dip-Dye Boxy Tee.jpg',
  'Pitch Black & Neon Accent Architectural Box-Tee': '/Pitch Black & Neon Accent Architectural Box-Tee.jpg',
  'Acid-Washed Earth Mineral Heavyweight Streetwear Blank': '/Acid-Washed Earth Mineral Heavyweight Streetwear Blank.jpg',
  'Tokyo Atelier Standard 280 GSM Heavyweight Combed Cotton Blank': '/Tokyo Atelier Standard 280 GSM Heavyweight Combed Cotton Blank.jpg',
  'Garment-Dyed Dual-Tone Ocean Ombre Dip-Dye Boxy Fit Tee': '/Garment-Dyed Dual-Tone Ocean Ombre Dip-Dye Boxy Fit Tee.jpg',
  'Acid-Washed Vintage Royal Purple Heavyweight Box-Tee': '/Acid-Washed Vintage Royal Purple Heavyweight Box-Tee.jpg',
  '300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee': '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
  'Full-Grain Cowhide Artisan Leather Belt (Solid Brass Buckle)': '/Full-Grain Cowhide Artisan Leather Belt (Solid Brass Buckle).jpg',
  'Custom Debossed Solid Brass Key Shackle Carabiner': '/Custom Debossed Solid Brass Key Shackle Carabiner.jpg',
  'Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle': '/Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle.jpg',
  'Arutemika Executive Slim Full-Grain Leather Briefcase': '/Arutemika Executive Slim Full-Grain Leather Briefcase.jpg',
  'Minimalist Commuter Rolltop Full-Grain Leather Backpack': '/Minimalist Commuter Rolltop Full-Grain Leather Backpack.jpg',
  'Arutemika Artisan Full-Grain Cowhide Work Tote': '/Arutemika Artisan Full-Grain Cowhide Work Tote.jpg',
  'Arutemika Full-Grain Braided Cowhide Bracelet (316L Stainless Steel Clasp)': '/Arutemika Full-Grain Braided Cowhide Bracelet (316L Stainless Steel Clasp).jpg',

  // Football Club Streetwear Tees
  'Adidas Arsenal FC Golden Cannon Trefoil Streetwear Tee': '/adidas-arsenal-fc-golden-cannon-trefoil-tee.jpg',
  'Adidas Bayern Munich Telekom Trefoil Heritage Tee': '/adidas-bayern-munich-telekom-trefoil-tee.jpg',
  'Adidas Real Madrid Acid Purple Trefoil Oversized Tee': '/adidas-real-madrid-acid-purple-trefoil-tee.jpg',
  'Adidas Real Madrid BenQ Siemens Classic Retro Tee': '/adidas-real-madrid-benq-siemens-tee.jpg',
  'Adidas Real Madrid Burgundy Trefoil Emirates Tee': '/adidas-real-madrid-burgundy-trefoil-emirates-tee.jpg',
  'Adidas Real Madrid Emerald Stripes Fly Better Tee': '/adidas-real-madrid-emerald-stripes-emirates-tee.jpg',
  'Adidas Real Madrid FIFA World Champions Gold Shield Tee': '/adidas-real-madrid-fifa-champions-shield-tee.jpg',
  'Adidas Real Madrid Fly Better Emerald Tee': '/adidas-real-madrid-fly-better-emerald-tee.jpg',
  'Adidas Real Madrid Mineral Wash Charcoal Tee': '/adidas-real-madrid-mineral-wash-charcoal-tee.jpg',
  'Air Jordan PSG Qatar Airways Gold Shield Streetwear Tee': '/air-jordan-psg-qatar-airways-gold-shield-tee.jpg',
  'Cactus Jack x FC Barcelona Travis Scott Limited Edition Tee': '/cactus-jack-fc-barcelona-travis-scott-tee.jpg',
};
