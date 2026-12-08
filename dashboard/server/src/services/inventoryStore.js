import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Material from '../models/Material.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const SEED_PATH = path.join(DATA_DIR, 'seedInventory.json');
const LOCAL_DB_PATH = path.join(DATA_DIR, 'local-db.json');

export const COLOR_ALIASES = {
  grey: ['grey', 'gray', 'silver', 'steel', 'gris', 'grigio'],
  white: ['white', 'blanc', 'bianco', 'blanco', 'statuario', 'carrara', 'calacatta', 'lerox'],
  black: ['black', 'nero', 'noir', 'marquina', 'negresco', 'titanium'],
  blue: ['blue', 'azul', 'aarezo', 'aqua'],
  green: ['green', 'verde', 'emerald', 'ocean'],
  beige: ['beige', 'cream', 'crema', 'taj mahal', 'travertino', 'perla', 'almond'],
  brown: ['brown', 'taupe', 'cafe', 'bronze', 'choko', 'walnut'],
  gold: ['gold', 'golden', 'dorado', 'patagonia'],
  red: ['red', 'pink', 'rosa', 'sakura', 'viola', 'bordeaux']
};

export const PLACEHOLDER_SLAB_IMAGE =
  'https://lh3.googleusercontent.com/d/16s6p_c1tB2N24_q9n3nJ-p_V7p_k1N6O=w1000';

let storageMode = 'local-fallback';
let localCache = null;

export function getStorageMode() {
  return storageMode;
}

export function toHighResGoogleImage(rawUrl) {
  if (!rawUrl) return '';
  const trimmed = String(rawUrl).trim();
  const idMatch =
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${idMatch[1]}=w1200`;
  }
  return trimmed;
}

export function isNewArrivalItem(item) {
  const val = (item?.newArrival || '').toLowerCase().trim();
  return Boolean(val && val !== 'no' && val !== 'false');
}

export function isComingSoonItem(item) {
  const val = (item?.comingSoon || '').toLowerCase().trim();
  return Boolean(val && val !== 'no' && val !== 'false');
}

export function isSoldOutItem(item) {
  const invLower = (item?.inventory || '').toLowerCase().trim();
  return (
    invLower === 'out of stock' ||
    invLower === 'sold out' ||
    invLower === 'sold' ||
    invLower === '0'
  );
}

export function parseDiscountPercent(discountStr) {
  if (!discountStr) return 0;
  const match = String(discountStr).match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

export function hasDiscountItem(item) {
  const matLower = (item?.material || '').toLowerCase().trim();
  if (matLower === 'quartzite') return false;
  const discVal = (item?.discount || '').trim();
  return Boolean(discVal && discVal !== '0%' && discVal !== '0');
}

export function getProductBadge(item) {
  if (isSoldOutItem(item)) {
    return { text: 'Sold Out', type: 'sold' };
  }
  if (hasDiscountItem(item)) {
    const discVal = item.discount.trim();
    const formatted = discVal.toUpperCase().includes('OFF') ? discVal : `${discVal} OFF`;
    return { text: formatted, type: 'promo' };
  }
  if (isComingSoonItem(item)) {
    return { text: 'Coming Soon', type: 'coming-soon' };
  }
  if (isNewArrivalItem(item)) {
    return { text: 'New Arrival', type: 'new' };
  }
  return null;
}

function normalizeMaterialPayload(input, existing = null) {
  const title = String(input.title ?? existing?.title ?? '').trim();
  const material = String(input.material ?? existing?.material ?? '').trim();

  // Normalize image list
  let rawImages = Array.isArray(input.images)
    ? input.images
    : typeof input.images === 'string'
      ? input.images.split(/[\n,]+/)
      : existing?.images || [];

  rawImages = rawImages
    .map((u) => String(u || '').trim())
    .filter(Boolean);

  const normalizedImages = rawImages.map(toHighResGoogleImage);
  const explicitPrimary =
    input.image !== undefined ? toHighResGoogleImage(input.image) : existing?.image || '';

  const primaryImage = explicitPrimary || normalizedImages[0] || PLACEHOLDER_SLAB_IMAGE;
  const finalImages =
    normalizedImages.length > 0
      ? normalizedImages.includes(primaryImage)
        ? normalizedImages
        : [primaryImage, ...normalizedImages]
      : [primaryImage];

  const fallbackImage = String(
    input.fallbackImage ?? existing?.fallbackImage ?? rawImages[0] ?? primaryImage
  ).trim();
  const fallbackImages =
    rawImages.length > 0 ? rawImages : existing?.fallbackImages || [fallbackImage];

  // Format discount consistently (e.g. "35" -> "35%")
  let discount = String(input.discount ?? existing?.discount ?? '').trim();
  if (discount && /^\d+(\.\d+)?$/.test(discount)) {
    discount = `${discount}%`;
  }

  // Normalize tags array
  let tags = existing?.tags || [];
  if (input.tags !== undefined) {
    tags = Array.isArray(input.tags)
      ? input.tags.map((t) => String(t).trim()).filter(Boolean)
      : String(input.tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
  }

  const slugId =
    existing?.id ||
    String(input.id || '')
      .trim() ||
    `${title.replace(/[^a-zA-Z0-9]+/g, '_')}_${Date.now().toString(36)}`;

  const batch = String(input.batch ?? existing?.batch ?? '').trim();

  return {
    id: slugId,
    rowNumber: Number(input.rowNumber ?? existing?.rowNumber ?? 0),
    title,
    material,
    backlinkUrl: String(input.backlinkUrl ?? existing?.backlinkUrl ?? '').trim(),
    categoryName: String(
      input.categoryName ?? existing?.categoryName ?? (material ? `Back to ${material}` : '')
    ).trim(),
    image: primaryImage,
    fallbackImage,
    images: finalImages,
    fallbackImages,
    batch,
    rawBatch: String(input.rawBatch ?? existing?.rawBatch ?? batch).trim(),
    dimensions: String(input.dimensions ?? existing?.dimensions ?? '').trim(),
    area: String(input.area ?? existing?.area ?? '').trim(),
    thickness: String(input.thickness ?? existing?.thickness ?? '').trim(),
    backsplash: String(input.backsplash ?? existing?.backsplash ?? '').trim(),
    finish: String(input.finish ?? existing?.finish ?? '').trim(),
    description: String(input.description ?? existing?.description ?? '').trim(),
    applications: String(input.applications ?? existing?.applications ?? '').trim(),
    brand: String(input.brand ?? existing?.brand ?? '').trim(),
    newArrival: String(input.newArrival ?? existing?.newArrival ?? '').trim(),
    comingSoon: String(input.comingSoon ?? existing?.comingSoon ?? '').trim(),
    discount,
    msrp: String(input.msrp ?? existing?.msrp ?? '').trim(),
    promoPrice: String(input.promoPrice ?? existing?.promoPrice ?? '').trim(),
    inventory: String(input.inventory ?? existing?.inventory ?? '').trim(),
    tags
  };
}

async function readSeedInventory() {
  const raw = await fs.readFile(SEED_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  const nowIso = new Date().toISOString();
  const seen = new Set();
  return parsed.map((item, idx) => {
    let uniqueId = String(item.id || `${item.title || 'item'}_${idx + 1}`).trim();
    if (seen.has(uniqueId)) {
      uniqueId = `${uniqueId}_${idx + 1}`;
    }
    seen.add(uniqueId);
    return {
      ...item,
      id: uniqueId,
      tags: Array.isArray(item.tags) ? item.tags : [],
      createdAt: item.createdAt || nowIso,
      updatedAt: item.updatedAt || nowIso
    };
  });
}

async function ensureLocalDbLoaded() {
  if (localCache) return localCache;
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    localCache = JSON.parse(raw);
  } catch {
    localCache = await readSeedInventory();
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(localCache, null, 2), 'utf8');
  }
  return localCache;
}

async function saveLocalDb(items) {
  localCache = items;
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(items, null, 2), 'utf8');
}

export async function initializeDatabase() {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  const looksLikePlaceholder =
    !mongoUri ||
    mongoUri.includes('ReplaceWithYourPassword') ||
    mongoUri.includes('ApexStone2026Placeholder') ||
    mongoUri.includes('<username>') ||
    mongoUri.includes('example.mongodb.net');

  if (mongoUri && !looksLikePlaceholder) {
    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000
      });
      storageMode = 'mongodb';
      console.log('[DB] Connected to MongoDB successfully.');

      // Auto-seed collection if empty
      const count = await Material.countDocuments();
      if (count === 0) {
        const seedItems = await readSeedInventory();
        await Material.insertMany(seedItems, { ordered: false });
        console.log(`[DB] Auto-seeded ${seedItems.length} Apex Marble items into MongoDB.`);
      }
      return { storageMode };
    } catch (err) {
      console.warn(
        `[DB] Could not connect to MONGODB_URI (${err.message}). Falling back to local JSON persistence.`
      );
    }
  } else {
    console.log(
      '[DB] Placeholder MONGODB_URI detected. Running with local JSON persistence (data/local-db.json) until a live cloud MongoDB URI is provided in .env.'
    );
  }

  storageMode = 'local-fallback';
  await ensureLocalDbLoaded();
  return { storageMode };
}

async function getAllRawItems() {
  if (storageMode === 'mongodb') {
    return Material.find({}).lean();
  }
  return ensureLocalDbLoaded();
}

export function computeStatsAndFacets(allItems) {
  const materialCounts = {};
  const brandSet = new Set();
  const discountSet = new Set();
  const finishSet = new Set();
  const colorCounts = {};

  let newArrivalsCount = 0;
  let onSaleCount = 0;
  let comingSoonCount = 0;
  let soldOutCount = 0;
  let inStockCount = 0;
  let withPricingCount = 0;

  for (const item of allItems) {
    const mat = (item.material || 'Uncategorized').trim();
    materialCounts[mat] = (materialCounts[mat] || 0) + 1;

    if (item.brand && item.brand !== 'Other') {
      brandSet.add(item.brand.trim());
    }
    if (hasDiscountItem(item)) {
      onSaleCount++;
      const disc = item.discount.trim();
      discountSet.add(disc.toUpperCase().includes('OFF') ? disc : `${disc} OFF`);
    }
    if (item.finish) {
      finishSet.add(item.finish.trim());
    }
    if (isNewArrivalItem(item)) newArrivalsCount++;
    if (isComingSoonItem(item)) comingSoonCount++;
    if (isSoldOutItem(item)) {
      soldOutCount++;
    } else {
      inStockCount++;
    }
    if (item.msrp || item.promoPrice) withPricingCount++;

    const titleLower = (item.title || '').toLowerCase();
    for (const [colorKey, aliases] of Object.entries(COLOR_ALIASES)) {
      if (aliases.some((w) => titleLower.includes(w))) {
        colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
      }
    }
  }

  const materialsList = Object.entries(materialCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return {
    stats: {
      totalItems: allItems.length,
      materialCategories: materialsList.length,
      newArrivals: newArrivalsCount,
      onSale: onSaleCount,
      comingSoon: comingSoonCount,
      soldOut: soldOutCount,
      inStock: inStockCount,
      withPricing: withPricingCount
    },
    facets: {
      materials: materialsList,
      brands: [...brandSet].sort((a, b) => a.localeCompare(b)),
      discounts: [...discountSet].sort((a, b) => parseDiscountPercent(b) - parseDiscountPercent(a)),
      finishes: [...finishSet].sort((a, b) => a.localeCompare(b)),
      colors: Object.entries(colorCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name))
    }
  };
}

export async function queryMaterials(params = {}) {
  const {
    search = '',
    material = 'all',
    brand = 'all',
    discount = 'all',
    tag = 'all',
    color = 'all',
    finish = 'all',
    sort = 'az',
    page = 1,
    limit = 24
  } = params;

  const allItems = await getAllRawItems();
  const { stats, facets } = computeStatsAndFacets(allItems);

  let list = [...allItems];

  // 1. Search filter (title, description, brand, material, batch, applications, id)
  if (search && String(search).trim()) {
    const q = String(search).toLowerCase().trim();
    list = list.filter((p) => {
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.material || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.batch || '').toLowerCase().includes(q) ||
        (p.applications || '').toLowerCase().includes(q) ||
        (p.finish || '').toLowerCase().includes(q) ||
        (p.id || '').toLowerCase().includes(q) ||
        (Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }

  // 2. Material filter (supports exact match + website's Specialty & Promotional groups)
  if (material && material !== 'all') {
    const matParam = String(material).toLowerCase().trim();
    if (matParam === 'specialty' || matParam === 'specialty-slabs') {
      list = list.filter((p) => {
        const m = (p.material || '').toLowerCase().trim();
        const backlink = (p.backlinkUrl || '').toLowerCase();
        const cat = (p.categoryName || '').toLowerCase();
        return (
          m === 'specialty' ||
          m === 'onyz' ||
          m === 'onyx' ||
          m === 'traventine' ||
          m === 'travertine' ||
          backlink.includes('specialty-slabs') ||
          cat.includes('specialty') ||
          cat.includes('speciality')
        );
      });
    } else if (matParam === 'promotional-slabs') {
      list = list.filter(
        (p) =>
          (p.material || '').toLowerCase().trim() === 'promotional material' ||
          hasDiscountItem(p)
      );
    } else {
      list = list.filter((p) => (p.material || '').toLowerCase().trim() === matParam);
    }
  }

  // 3. Brand filter
  if (brand && brand !== 'all') {
    const b = String(brand).toLowerCase().trim();
    list = list.filter(
      (p) =>
        (p.brand || '').toLowerCase().trim() === b ||
        (p.title || '').toLowerCase().includes(b)
    );
  }

  // 4. Discount filter
  if (discount && discount !== 'all') {
    const dTarget = String(discount).toLowerCase().trim();
    if (dTarget === 'any') {
      list = list.filter((p) => hasDiscountItem(p));
    } else {
      const targetPct = parseDiscountPercent(dTarget);
      list = list.filter((p) => {
        if (!hasDiscountItem(p)) return false;
        const badge = getProductBadge(p);
        return (
          (badge && badge.text.toLowerCase() === dTarget) ||
          (targetPct > 0 && parseDiscountPercent(p.discount) === targetPct)
        );
      });
    }
  }

  // 5. Tag / status filter
  if (tag && tag !== 'all') {
    const t = String(tag).toLowerCase().trim();
    if (t === 'new-arrival') {
      list = list.filter(isNewArrivalItem);
    } else if (t === 'on-sale') {
      list = list.filter(hasDiscountItem);
    } else if (t === 'coming-soon') {
      list = list.filter(isComingSoonItem);
    } else if (t === 'sold-out') {
      list = list.filter(isSoldOutItem);
    } else if (t === 'in-stock') {
      list = list.filter((p) => !isSoldOutItem(p));
    }
  }

  // 6. Color filter (exact Apex Marble COLOR_ALIASES logic)
  if (color && color !== 'all') {
    const cKey = String(color).toLowerCase().trim();
    const aliases = COLOR_ALIASES[cKey] || [cKey];
    list = list.filter((p) => aliases.some((w) => (p.title || '').toLowerCase().includes(w)));
  }

  // 7. Finish filter
  if (finish && finish !== 'all') {
    const f = String(finish).toLowerCase().trim();
    list = list.filter((p) => (p.finish || '').toLowerCase().includes(f));
  }

  // 8. Sort (exact Apex Marble sorting + admin sorting)
  list.sort((a, b) => {
    if (sort === 'za' || sort === 'desc') {
      return (b.title || '').localeCompare(a.title || '');
    }
    if (sort === 'new-arrival') {
      const aNew = isNewArrivalItem(a) ? 1 : 0;
      const bNew = isNewArrivalItem(b) ? 1 : 0;
      if (aNew !== bNew) return bNew - aNew;
      return (a.title || '').localeCompare(b.title || '');
    }
    if (sort === 'discount-desc') {
      const aDisc = hasDiscountItem(a) ? parseDiscountPercent(a.discount) : 0;
      const bDisc = hasDiscountItem(b) ? parseDiscountPercent(b.discount) : 0;
      if (aDisc !== bDisc) return bDisc - aDisc;
      return (a.title || '').localeCompare(b.title || '');
    }
    if (sort === 'newest') {
      const aTime = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bTime = new Date(b.updatedAt || b.createdAt || 0).getTime();
      if (aTime !== bTime) return bTime - aTime;
      return (b.rowNumber || 0) - (a.rowNumber || 0);
    }
    // Default: 'az' / 'asc'
    return (a.title || '').localeCompare(b.title || '');
  });

  const total = list.length;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = limit === 'all' ? total || 1 : Math.min(500, Math.max(1, Number(limit) || 24));
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const safePage = Math.min(pageNum, totalPages);
  const startIndex = (safePage - 1) * limitNum;
  const pagedItems = list.slice(startIndex, startIndex + limitNum).map((item) => ({
    ...item,
    badge: getProductBadge(item)
  }));

  return {
    items: pagedItems,
    total,
    page: safePage,
    limit: limitNum,
    totalPages,
    stats,
    facets,
    storageMode
  };
}

export async function getMaterialById(id) {
  if (storageMode === 'mongodb') {
    const found =
      (await Material.findOne({ id }).lean()) ||
      (mongoose.isValidObjectId(id) ? await Material.findById(id).lean() : null);
    return found ? { ...found, badge: getProductBadge(found) } : null;
  }

  const items = await ensureLocalDbLoaded();
  const found = items.find((item) => item.id === id);
  return found ? { ...found, badge: getProductBadge(found) } : null;
}

export async function createMaterial(payload) {
  if (!payload?.title || !String(payload.title).trim()) {
    throw Object.assign(new Error('Material title is required.'), { statusCode: 400 });
  }
  if (!payload?.material || !String(payload.material).trim()) {
    throw Object.assign(new Error('Material category/type is required.'), { statusCode: 400 });
  }

  const normalized = normalizeMaterialPayload(payload);

  if (storageMode === 'mongodb') {
    const existing = await Material.findOne({ id: normalized.id }).lean();
    if (existing) {
      normalized.id = `${normalized.id}_${Date.now().toString(36)}`;
    }
    const created = await Material.create(normalized);
    const obj = created.toObject();
    return { ...obj, badge: getProductBadge(obj) };
  }

  const items = await ensureLocalDbLoaded();
  if (items.some((item) => item.id === normalized.id)) {
    normalized.id = `${normalized.id}_${Date.now().toString(36)}`;
  }
  const nowIso = new Date().toISOString();
  const maxRow = items.reduce((max, item) => Math.max(max, Number(item.rowNumber) || 0), 0);
  const newItem = {
    ...normalized,
    rowNumber: normalized.rowNumber || maxRow + 1,
    createdAt: nowIso,
    updatedAt: nowIso
  };
  items.unshift(newItem);
  await saveLocalDb(items);
  return { ...newItem, badge: getProductBadge(newItem) };
}

export async function updateMaterial(id, payload) {
  if (storageMode === 'mongodb') {
    const existing =
      (await Material.findOne({ id }).lean()) ||
      (mongoose.isValidObjectId(id) ? await Material.findById(id).lean() : null);
    if (!existing) {
      throw Object.assign(new Error('Material not found.'), { statusCode: 404 });
    }
    const normalized = normalizeMaterialPayload(payload, existing);
    const updated = await Material.findOneAndUpdate(
      { _id: existing._id },
      { $set: normalized },
      { new: true, runValidators: true }
    ).lean();
    return { ...updated, badge: getProductBadge(updated) };
  }

  const items = await ensureLocalDbLoaded();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) {
    throw Object.assign(new Error('Material not found.'), { statusCode: 404 });
  }
  const existing = items[idx];
  const normalized = normalizeMaterialPayload(payload, existing);
  const updated = {
    ...existing,
    ...normalized,
    id: existing.id,
    updatedAt: new Date().toISOString()
  };
  items[idx] = updated;
  await saveLocalDb(items);
  return { ...updated, badge: getProductBadge(updated) };
}

export async function deleteMaterial(id) {
  if (storageMode === 'mongodb') {
    const deleted =
      (await Material.findOneAndDelete({ id }).lean()) ||
      (mongoose.isValidObjectId(id) ? await Material.findByIdAndDelete(id).lean() : null);
    if (!deleted) {
      throw Object.assign(new Error('Material not found.'), { statusCode: 404 });
    }
    return deleted;
  }

  const items = await ensureLocalDbLoaded();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) {
    throw Object.assign(new Error('Material not found.'), { statusCode: 404 });
  }
  const [deleted] = items.splice(idx, 1);
  await saveLocalDb(items);
  return deleted;
}

export async function resetSeedData() {
  const seedItems = await readSeedInventory();
  if (storageMode === 'mongodb') {
    await Material.deleteMany({});
    await Material.insertMany(seedItems, { ordered: false });
    return { count: seedItems.length, storageMode };
  }
  await saveLocalDb(seedItems);
  return { count: seedItems.length, storageMode };
}

export async function getInventoryStats() {
  const allItems = await getAllRawItems();
  return {
    ...computeStatsAndFacets(allItems),
    storageMode
  };
}
