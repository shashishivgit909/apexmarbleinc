export const MATERIAL_TYPES = [
  'Quartzite',
  'Quartz',
  'Porcelain',
  'Promotional Material',
  'Granite',
  'Marble',
  'Prefab Countertop',
  'Prefab Showerpanel',
  'Dekton',
  'Onyx',
  'Travertine',
  'Specialty'
];

export const COMMON_FINISHES = [
  'Polished',
  'Leathered',
  'Honed',
  'Matte',
  'Suede',
  'Satin',
  'Polished, Leathered',
  'Polished, Honed',
  'Polished, Matte',
  'Riven',
  'Natural',
  'Bookmatched, Polished'
];

export const COMMON_BRANDS = [
  'Quartz',
  'Cambria',
  'Silestone',
  'Dekton',
  'Quartzite',
  'Granite',
  'Marble',
  'Porcelain',
  'Onyx'
];

export const DISCOUNT_PRESETS = ['', '20%', '25%', '30%', '35%', '40%', '50%'];

export const INVENTORY_STATUS_PRESETS = [
  '',
  'In Stock',
  'Limited Stock',
  'Sold Out',
  'Out of Stock'
];

export const DEFAULT_LOCAL_FALLBACK = '/images/material-quartzite.jpg';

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

export function getBadgeStyle(badge) {
  if (!badge) return '';
  switch (badge.type) {
    case 'promo':
      return 'bg-apx-promo text-white border border-white/40 shadow-sm';
    case 'new':
      return 'bg-apx-new-tag text-white border border-white/30 shadow-sm';
    case 'sold':
    case 'coming-soon':
      return 'bg-apx-charcoal-800 text-apx-stone-100 border border-apx-stone-400/40 shadow-sm';
    default:
      return 'bg-apx-bronze text-apx-white';
  }
}

export function formatCurrency(val) {
  if (!val) return '';
  const trimmed = String(val).trim();
  if (!trimmed) return '';
  return trimmed.startsWith('$') ? trimmed : `$${trimmed}`;
}

export function parseApplications(applicationsStr) {
  if (!applicationsStr) return [];
  return String(applicationsStr)
    .split(/[,;•]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseDimensions(dimStr) {
  if (!dimStr) return [];
  return String(dimStr)
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
