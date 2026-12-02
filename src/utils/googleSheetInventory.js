import { useState, useEffect } from 'react';
import fallbackInventoryData from '../data/inventoryData.json';
import { pagesData } from '../data/pagesData';

// Read-only CSV export URLs for the live Google Sheet:
// https://docs.google.com/spreadsheets/d/1FgaQXeto9oc67T5oFMWbyvHpX5Kppx9_nsznl86cP-U/edit?usp=sharing
export const GOOGLE_SHEET_ID = '1FgaQXeto9oc67T5oFMWbyvHpX5Kppx9_nsznl86cP-U';
export const GOOGLE_SHEET_CSV_URLS = [
  `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/export?format=csv`,
  `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?tqx=out:csv`,
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vTmQHQSxSmXlSZ-BHyTBiFWR3sLiqmsNa2lVEa9a7EJt5naKTcU533wkugikC9gyhuZ9IvvlDTbKoB1/pub?output=csv'
];

// Default placeholder thumbnail when a row in the sheet has no Image_URLs yet
export const PLACEHOLDER_SLAB_IMAGE =
  'https://lh3.googleusercontent.com/d/16s6p_c1tB2N24_q9n3nJ-p_V7p_k1N6O=w1000';

// Known fallback images for Shower Panels if the sheet row leaves Image_URLs blank
const SHOWER_PANEL_FALLBACK_IMAGES = {
  '#SW5507': {
    image: 'https://lh3.googleusercontent.com/d/1XH2AtUu4O0L5O6Rltu8xh2nceqyEzVIV=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1XH2AtUu4O0L5O6Rltu8xh2nceqyEzVIV&sz=w1600'
  },
  '#SW5506': {
    image: 'https://lh3.googleusercontent.com/d/1BXVFCP8oLcOVbP8yTdie1QarmPKrjflA=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1BXVFCP8oLcOVbP8yTdie1QarmPKrjflA&sz=w1600'
  },
  '#SW5505': {
    image: 'https://lh3.googleusercontent.com/d/1vldy12FDzL49IcygB8OcIf-edWBZK7G1=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1vldy12FDzL49IcygB8OcIf-edWBZK7G1&sz=w1600'
  },
  '#SW5504': {
    image: 'https://lh3.googleusercontent.com/d/1cQlxQ0ovSB1aRIgDx9194yIjC4JLhF-c=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1cQlxQ0ovSB1aRIgDx9194yIjC4JLhF-c&sz=w1600'
  },
  '#SW5503': {
    image: 'https://lh3.googleusercontent.com/d/1ueiOE2NKPcBn9x2h1pW8roKkPuld5Qyp=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1ueiOE2NKPcBn9x2h1pW8roKkPuld5Qyp&sz=w1600'
  },
  '#SW5502': {
    image: 'https://lh3.googleusercontent.com/d/1wT6rdr6ZRT79lYzMM0C6X0D4EEU0bHk9=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1wT6rdr6ZRT79lYzMM0C6X0D4EEU0bHk9&sz=w1600'
  },
  '#SW5501': {
    image: 'https://lh3.googleusercontent.com/d/1MhLBBR4vEGxR994VKKuSOpzqdW1XXumO=w1200',
    fallbackImage: 'https://drive.google.com/thumbnail?id=1MhLBBR4vEGxR994VKKuSOpzqdW1XXumO&sz=w1600'
  }
};

export function parseCSV(text) {
  const rows = [];
  let inQuotes = false;
  let rowIdx = 0;
  let colIdx = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    rows[rowIdx] = rows[rowIdx] || [];
    rows[rowIdx][colIdx] = rows[rowIdx][colIdx] || '';

    if (ch === '"' && inQuotes && next === '"') {
      rows[rowIdx][colIdx] += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) {
      colIdx++;
      continue;
    }
    if (ch === '\n' && !inQuotes) {
      if (rows[rowIdx][colIdx].endsWith('\r')) {
        rows[rowIdx][colIdx] = rows[rowIdx][colIdx].slice(0, -1);
      }
      rowIdx++;
      colIdx = 0;
      continue;
    }
    rows[rowIdx][colIdx] += ch;
  }

  if (rows[rowIdx] && rows[rowIdx][colIdx] && rows[rowIdx][colIdx].endsWith('\r')) {
    rows[rowIdx][colIdx] = rows[rowIdx][colIdx].slice(0, -1);
  }

  return rows.filter((row) => row.some((cell) => cell && cell.trim() !== ''));
}

export function normalizeSlabTitle(rawTitle) {
  if (!rawTitle) return '';
  let t = rawTitle.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  if (t === 'EverestGold') t = 'Everest Gold';
  if (t === t.toUpperCase() && /[A-Z]/.test(t)) {
    t = t.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  } else {
    // Also normalize standalone ALL-CAPS words (4+ letters) for consistent Title Case formatting
    t = t.replace(/\b[A-Z]{4,}\b/g, (word) =>
      word.charAt(0) + word.slice(1).toLowerCase()
    );
  }
  return t;
}

function toHighResGoogleImage(rawUrl) {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  const idMatch =
    trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${idMatch[1]}=w1200`;
  }
  return trimmed;
}

export function transformSheetRowsToInventory(rows) {
  if (!rows || rows.length < 2) return [];

  const headers = rows[0].map((h) => (h || '').trim());
  const colIndex = (name) =>
    headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());

  const idxPageId = colIndex('Page_ID');
  const idxName = colIndex('Product_Name');
  const idxMaterial = colIndex('Material_Type');
  const idxBacklink = colIndex('Backlink_URL');
  const idxCategory = colIndex('Category_Name');
  const idxImages = colIndex('Image_URLs');
  const idxBatch = colIndex('Batch_Number');
  const idxDimensions = colIndex('Dimensions (inches)');
  const idxArea = colIndex('Area (Sq. Ft.)');
  const idxThickness = colIndex('Thickness');
  const idxBacksplash = colIndex('Backsplash');
  const idxFinish = colIndex('Finish');
  const idxDescription = colIndex('Description');
  const idxApplications = colIndex('Applications');
  const idxBrand = colIndex('Brand');
  const idxNewArrivals = colIndex('New Arrivals');
  const idxComingSoon = colIndex('Coming Soon');
  const idxDiscount = colIndex('Discount');
  const idxMsrp = colIndex('MSRP');
  const idxPromoPrice = colIndex('Promo Price');
  const idxInventory = colIndex('Inventory');

  const items = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const getVal = (idx) => (idx >= 0 && r[idx] ? r[idx].trim() : '');

    const rawName = getVal(idxName);
    const rawPageId = getVal(idxPageId);
    const material = getVal(idxMaterial);

    // Skip completely empty rows in the sheet
    if (!rawName && !rawPageId && !material) continue;

    const title = normalizeSlabTitle(rawName || rawPageId);
    const id = rawPageId || `${title.replace(/\s+/g, '_')}_${i}`;
    const backlinkUrl = getVal(idxBacklink);
    const categoryName = getVal(idxCategory);

    // Parse comma/newline-separated Image_URLs from the sheet
    const rawImageCsv = getVal(idxImages);
    const fallbackImages = rawImageCsv
      ? rawImageCsv
          .split(/[\n,]+/)
          .map((u) => u.trim())
          .filter((u) => /^https?:\/\//i.test(u))
      : [];
    const images = fallbackImages.map(toHighResGoogleImage);

    let primaryImage = images[0] || PLACEHOLDER_SLAB_IMAGE;
    let primaryFallback = fallbackImages[0] || PLACEHOLDER_SLAB_IMAGE;

    const rawBatch = getVal(idxBatch);

    // If this is a Prefab Showerpanel row with empty Image_URLs in the sheet, use its matching photo
    if (
      material.toLowerCase() === 'prefab showerpanel' &&
      fallbackImages.length === 0 &&
      SHOWER_PANEL_FALLBACK_IMAGES[rawBatch]
    ) {
      primaryImage = SHOWER_PANEL_FALLBACK_IMAGES[rawBatch].image;
      primaryFallback = SHOWER_PANEL_FALLBACK_IMAGES[rawBatch].fallbackImage;
    }

    const brand = getVal(idxBrand);
    const matLower = material.toLowerCase();
    const brandLower = brand.toLowerCase();
    const titleLower = title.toLowerCase();

    // Filter out internal warehouse rack locations (e.g. #G19, #F4, #P6) while keeping AQ batch numbers and ShowerPanel SKUs (#SW...)
    let batch = rawBatch;
    if (batch) {
      const isQuartzOrCambriaOrSilestone =
        matLower === 'quartz' ||
        brandLower.includes('cambria') ||
        brandLower.includes('silestone') ||
        titleLower.includes('cambria') ||
        titleLower.includes('silestone');
      const isAQ = /^#?AQ[A-Z]*\d{3,6}$/i.test(batch);
      const isWarehouseRack =
        /^#?[FGP]\d+/i.test(batch) || /\b[FGP]\d+\b/i.test(batch);
      if ((isQuartzOrCambriaOrSilestone && !isAQ) || isWarehouseRack) {
        batch = '';
      }
    }

    // Format discount exactly as provided in the Google Sheet (e.g., "25%", "30%", "35%", "40%", "50%")
    // (Quartzite slabs must never carry erroneous promo stickers)
    let discount = getVal(idxDiscount);
    if (discount && /^\d+(\.\d+)?$/.test(discount)) {
      discount = `${discount}%`;
    }
    if (matLower === 'quartzite') {
      discount = '';
    }

    items.push({
      id,
      rowNumber: i + 1,
      title,
      material,
      backlinkUrl,
      categoryName,
      image: primaryImage,
      fallbackImage: primaryFallback,
      images: images.length > 0 ? images : [primaryImage],
      fallbackImages: fallbackImages.length > 0 ? fallbackImages : [primaryFallback],
      batch,
      rawBatch,
      dimensions: getVal(idxDimensions),
      area: getVal(idxArea),
      thickness: getVal(idxThickness),
      backsplash: getVal(idxBacksplash),
      finish: getVal(idxFinish),
      description: getVal(idxDescription),
      applications: getVal(idxApplications),
      brand,
      newArrival: getVal(idxNewArrivals),
      comingSoon: getVal(idxComingSoon),
      discount,
      msrp: getVal(idxMsrp),
      promoPrice: getVal(idxPromoPrice),
      inventory: getVal(idxInventory)
    });
  }

  return items;
}

// Module-level cache so route transitions don't re-trigger loading spinners,
// while still refreshing from the live Google Sheet in the background.
let cachedSheetItems = null;
let lastFetchTimestamp = 0;
let activeFetchPromise = null;
const CACHE_TTL_MS = 30 * 1000; // Re-validate against live Google Sheet every 30 seconds

export async function fetchLiveGoogleSheetInventory(force = false) {
  const now = Date.now();
  if (!force && cachedSheetItems && now - lastFetchTimestamp < CACHE_TTL_MS) {
    return cachedSheetItems;
  }
  if (activeFetchPromise) {
    return activeFetchPromise;
  }

  activeFetchPromise = (async () => {
    for (const baseUrl of GOOGLE_SHEET_CSV_URLS) {
      try {
        const sep = baseUrl.includes('?') ? '&' : '?';
        const res = await fetch(`${baseUrl}${sep}_t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (!res.ok) continue;
        const csvText = await res.text();
        if (!csvText || !csvText.includes('Product_Name')) continue;
        const rows = parseCSV(csvText);
        const parsedItems = transformSheetRowsToInventory(rows);
        if (parsedItems.length > 0) {
          cachedSheetItems = parsedItems;
          lastFetchTimestamp = Date.now();
          return parsedItems;
        }
      } catch (_err) {
        // Try next export URL
      }
    }
    return cachedSheetItems || fallbackInventoryData;
  })().finally(() => {
    activeFetchPromise = null;
  });

  return activeFetchPromise;
}

export function useGoogleSheetInventory() {
  const [inventory, setInventory] = useState(
    () => cachedSheetItems || fallbackInventoryData
  );
  const [isSyncing, setIsSyncing] = useState(!cachedSheetItems);

  useEffect(() => {
    let isMounted = true;

    const syncSheet = async (force = false) => {
      try {
        const latest = await fetchLiveGoogleSheetInventory(force);
        if (isMounted && latest && latest.length > 0) {
          setInventory(latest);
        }
      } finally {
        if (isMounted) {
          setIsSyncing(false);
        }
      }
    };

    syncSheet(false);

    // Also re-sync whenever the user focuses the browser tab so edits in Google Sheets show up immediately
    const handleWindowFocus = () => {
      syncSheet(true);
    };
    window.addEventListener('focus', handleWindowFocus);
    return () => {
      isMounted = false;
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);

  return { inventory, isSyncing };
}

