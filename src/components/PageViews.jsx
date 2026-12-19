import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowUpRight,
  Layers,
  Sparkles,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  HelpCircle,
  X,
  Play,
  Pause,
  Award,
  ExternalLink,
  Check
} from 'lucide-react';
import { pagesData } from '../data/pagesData';
import { websiteData } from '../data/websiteData';
import {
  resolveMediaUrl,
  useBackendMaterialDetail,
  useBackendPage,
  useSiteConfig
} from '../services/backendApi';

const COLOR_ALIASES = {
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

function buildWoodSwatchDataUri(colorsCsv) {
  const [c1, c2, c3] = colorsCsv.split(',');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="900" fill="url(#bg)"/>
    <line x1="0" y1="225" x2="1200" y2="225" stroke="rgba(30,19,12,0.22)" stroke-width="3"/>
    <line x1="0" y1="450" x2="1200" y2="450" stroke="rgba(30,19,12,0.22)" stroke-width="3"/>
    <line x1="0" y1="675" x2="1200" y2="675" stroke="rgba(30,19,12,0.22)" stroke-width="3"/>
    <line x1="420" y1="0" x2="420" y2="225" stroke="rgba(30,19,12,0.2)" stroke-width="2.5"/>
    <line x1="820" y1="225" x2="820" y2="450" stroke="rgba(30,19,12,0.2)" stroke-width="2.5"/>
    <line x1="290" y1="450" x2="290" y2="675" stroke="rgba(30,19,12,0.2)" stroke-width="2.5"/>
    <line x1="710" y1="675" x2="710" y2="900" stroke="rgba(30,19,12,0.2)" stroke-width="2.5"/>
    <g fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2">
      <path d="M0 70 Q 300 48, 600 72 T 1200 66"/>
      <path d="M0 145 Q 350 165, 700 140 T 1200 152"/>
      <path d="M0 300 Q 280 282, 620 305 T 1200 296"/>
      <path d="M0 385 Q 410 405, 810 380 T 1200 392"/>
      <path d="M0 525 Q 320 505, 680 530 T 1200 520"/>
      <path d="M0 610 Q 390 628, 790 605 T 1200 615"/>
      <path d="M0 755 Q 310 735, 650 760 T 1200 748"/>
      <path d="M0 835 Q 420 852, 840 830 T 1200 842"/>
    </g>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

// Pair each slab dimension with its corresponding square footage (1-to-1 line by line)
function buildDimensionRows(dimensions, area) {
  const dims = (dimensions || '')
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const areas = (area || '')
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const count = Math.max(dims.length, areas.length);
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const dim = dims[i] || '';
    let sqft = areas[i] || '';
    if (sqft && !/sq\.?\s*ft/i.test(sqft)) {
      sqft = `${sqft} sq.ft.`;
    }
    rows.push({ dim, sqft });
  }
  return rows;
}

// Unified Page Hero Media (supports 'slider' | 'video' | 'mixed' display modes)
function PageHeroMedia({
  slides = [],
  heroVideo = '',
  heroDisplayMode = '',
  poster = '',
  altPrefix = 'Apex Marble Showroom',
  videoLabel = 'Apex Marble Showcase Video'
}) {
  const normalizedImages = useMemo(
    () =>
      (slides || [])
        .map((s, idx) =>
          typeof s === 'string'
            ? { url: s, alt: `${altPrefix} Slide ${idx + 1}` }
            : { url: s?.url || '', alt: s?.alt || s?.title || `${altPrefix} Slide ${idx + 1}` }
        )
        .filter((s) => Boolean(s.url))
        .map((s, idx) => ({
          id: `${s.url}-${idx}`,
          type: 'image',
          url: resolveMediaUrl(s.url),
          alt: s.alt
        })),
    [slides, altPrefix]
  );

  const hasVideo = Boolean(heroVideo);
  const hasSlides = normalizedImages.length > 0;
  const resolvedMode =
    heroDisplayMode === 'slider' && hasSlides
      ? 'slider'
      : heroDisplayMode === 'video' && hasVideo
        ? 'video'
        : heroDisplayMode === 'mixed' && hasVideo && hasSlides
          ? 'mixed'
          : hasVideo && hasSlides
            ? 'mixed'
            : hasVideo
              ? 'video'
              : 'slider';

  const mediaItems = useMemo(() => {
    const resolvedPoster = poster
      ? resolveMediaUrl(poster)
      : normalizedImages[0]?.url || undefined;
    const videoSlide = hasVideo
      ? {
          id: 'page-hero-video',
          type: 'video',
          url: resolveMediaUrl(heroVideo),
          poster: resolvedPoster,
          alt: videoLabel
        }
      : null;

    if (resolvedMode === 'video' && videoSlide) return [videoSlide];
    if (resolvedMode === 'mixed' && videoSlide) return [videoSlide, ...normalizedImages];
    return normalizedImages;
  }, [resolvedMode, hasVideo, heroVideo, poster, videoLabel, normalizedImages]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const videoRef = useRef(null);

  const total = mediaItems.length;
  const activeItem = mediaItems[currentIndex] || mediaItems[0];

  useEffect(() => {
    setCurrentIndex(0);
  }, [total, resolvedMode]);

  useEffect(() => {
    if (total <= 1 || activeItem?.type === 'video') return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, 3800);
    return () => clearInterval(timer);
  }, [currentIndex, total, activeItem?.type]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (activeItem?.type === 'video') {
      vid.muted = true;
      if (!isPaused) {
        vid.currentTime = 0;
        const p = vid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } else {
      vid.pause();
    }
  }, [activeItem?.type, activeItem?.url, isPaused]);

  if (total === 0) return null;

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPaused(false);
    } else {
      vid.pause();
      setIsPaused(true);
    }
  };

  return (
    <section className="apx-hero-section apx-subpage-hero">
      <div className="apx-hero-stage apx-subpage-stage">
        {mediaItems.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={item.id}
              className={`apx-hero-slide ${isActive ? 'is-active' : ''}`}
              aria-hidden={!isActive}
            >
              {item.type === 'video' ? (
                <video
                  ref={videoRef}
                  className="apx-hero-img apx-hero-video"
                  src={item.url}
                  poster={item.poster}
                  autoPlay
                  muted
                  loop={total === 1}
                  playsInline
                  preload="auto"
                  aria-label={item.alt}
                  onEnded={() => {
                    if (total > 1) setCurrentIndex((prev) => (prev + 1) % total);
                  }}
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.alt}
                  className="apx-hero-img"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  onError={(e) => {
                    if (!e.target.dataset.fallbackUsed) {
                      e.target.dataset.fallbackUsed = 'true';
                      e.target.src = `/images/slide-${(idx % 11) + 1}.${idx % 2 === 0 ? 'png' : 'jpg'}`;
                    }
                  }}
                />
              )}
              <div className="apx-hero-scrim" />
            </div>
          );
        })}

        {activeItem?.type === 'video' && (
          <button
            type="button"
            className="apx-hero-video-toggle"
            onClick={togglePlayback}
            aria-label={isPaused ? 'Play Video' : 'Pause Video'}
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
            <span>{isPaused ? 'Play' : 'Pause'}</span>
          </button>
        )}

        {total > 1 && (
          <div className="apx-container apx-hero-content-wrap">
            <button
              type="button"
              className="apx-hero-arrow apx-arrow-prev"
              onClick={() => setCurrentIndex((prev) => (prev - 1 + total) % total)}
              aria-label="Previous Slide"
            >
              <ChevronLeft size={24} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className="apx-hero-arrow apx-arrow-next"
              onClick={() => setCurrentIndex((prev) => (prev + 1) % total)}
              aria-label="Next Slide"
            >
              <ChevronRight size={24} strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// Product Detail Lightbox / Modal
function ProductDetailModal({ product, onClose, onNavigate }) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const { company } = useSiteConfig();

  if (!product) return null;

  const imgs =
    product.images && product.images.length > 0
      ? product.images
      : [product.image].filter(Boolean);
  const fallbacks =
    product.fallbackImages && product.fallbackImages.length > 0
      ? product.fallbackImages
      : [product.fallbackImage].filter(Boolean);

  return (
    <div className="apx-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="apx-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="apx-modal-close"
          onClick={onClose}
          aria-label="Close Product Specifications"
        >
          <X size={20} />
        </button>

        <div className="apx-modal-grid">
          <div className="apx-modal-media">
            <div className="apx-modal-main-img-wrap">
              <img
                src={resolveMediaUrl(imgs[activeImgIdx] || product.image)}
                alt={product.title}
                className="apx-modal-main-img"
                onError={(e) => {
                  const fb = fallbacks[activeImgIdx] || product.fallbackImage;
                  if (fb && e.target.src !== fb) {
                    e.target.src = fb;
                  } else if (e.target.src !== '/images/material-quartzite.jpg') {
                    e.target.src = '/images/material-quartzite.jpg';
                  }
                }}
              />
            </div>

            {imgs.length > 1 && (
              <div className="apx-modal-thumbs">
                {imgs.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`apx-modal-thumb-btn ${idx === activeImgIdx ? 'is-active' : ''}`}
                    onClick={() => setActiveImgIdx(idx)}
                  >
                    <img
                      src={resolveMediaUrl(imgUrl)}
                      alt={`${product.title} view ${idx + 1}`}
                      onError={(e) => {
                        const fb = fallbacks[idx];
                        if (fb && e.target.src !== fb) e.target.src = fb;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="apx-modal-details">
            <span className="apx-eyebrow">
              <Layers size={13} />
              <span>{product.material || 'Natural Stone'} Specification</span>
            </span>

            <h2 className="apx-modal-title">{product.title}</h2>

            <div className="apx-modal-specs-grid">
              {(() => {
                const rawBatch = (product.batch || '').trim();
                const isQuartzOrCambriaOrSilestone =
                  (product.material || '').toLowerCase() === 'quartz' ||
                  (product.brand || '').toLowerCase().includes('cambria') ||
                  (product.brand || '').toLowerCase().includes('silestone') ||
                  (product.title || '').toLowerCase().includes('cambria') ||
                  (product.title || '').toLowerCase().includes('silestone');
                const showBatch =
                  rawBatch &&
                  (!isQuartzOrCambriaOrSilestone || /^#?AQ[A-Z]*\d{3,6}$/i.test(rawBatch));

                return showBatch ? (
                  <div className="apx-spec-pill">
                    <span className="apx-spec-lbl">Batch / Block</span>
                    <strong className="apx-spec-val">{rawBatch}</strong>
                  </div>
                ) : null;
              })()}
              {(() => {
                const modalDimRows = buildDimensionRows(product.dimensions, product.area);
                if (modalDimRows.length === 0) return null;
                const hasModalArea = modalDimRows.some((row) => row.sqft);
                return (
                  <div className="apx-spec-pill apx-spec-pill-dimensions">
                    {hasModalArea ? (
                      <div className="apx-dimension-table" role="table" aria-label="Dimensions and Area">
                        <div className="apx-dimension-head" role="row">
                          <span className="apx-spec-lbl apx-dimension-col-head" role="columnheader">
                            Dimensions
                          </span>
                          <span className="apx-spec-lbl apx-dimension-col-head is-area" role="columnheader">
                            Area (Sq. Ft.)
                          </span>
                        </div>
                        <div className="apx-spec-val apx-spec-val-dimensions" role="rowgroup">
                          {modalDimRows.map((row, idx) => (
                            <div key={idx} className="apx-dimension-line" role="row">
                              <span className="apx-dimension-size" role="cell">
                                {row.dim || '—'}
                              </span>
                              <span className="apx-dimension-sqft" role="cell">
                                {row.sqft ? `(${row.sqft})` : '—'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <>
                        <span className="apx-spec-lbl">Dimensions</span>
                        <div className="apx-spec-val apx-spec-val-dimensions is-single-col">
                          {modalDimRows.map((row, idx) => (
                            <div key={idx} className="apx-dimension-line">
                              <span className="apx-dimension-size">{row.dim}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}
              {product.thickness && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">Thickness</span>
                  <strong className="apx-spec-val">{product.thickness}</strong>
                </div>
              )}
              {product.finish && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">Finish</span>
                  <strong className="apx-spec-val">{product.finish}</strong>
                </div>
              )}
              {product.brand && product.brand !== 'Other' && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">Brand</span>
                  <strong className="apx-spec-val">{product.brand}</strong>
                </div>
              )}
              {product.discount && product.discount !== '0%' && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">Discount</span>
                  <strong className="apx-spec-val">{product.discount} OFF</strong>
                </div>
              )}
              {product.msrp && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">MSRP</span>
                  <strong className="apx-spec-val">
                    {product.msrp.startsWith('$') ? product.msrp : `$${product.msrp}`}
                  </strong>
                </div>
              )}
              {product.promoPrice && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">Promo Price</span>
                  <strong className="apx-spec-val">
                    {product.promoPrice.startsWith('$')
                      ? product.promoPrice
                      : `$${product.promoPrice}`}
                  </strong>
                </div>
              )}
              {product.inventory && (
                <div className="apx-spec-pill">
                  <span className="apx-spec-lbl">Inventory</span>
                  <strong className="apx-spec-val">{product.inventory}</strong>
                </div>
              )}
            </div>

            {product.description && (
              <p className="apx-modal-desc">{product.description}</p>
            )}

            {product.applications && (
              <div className="apx-modal-apps">
                <strong>Recommended Applications:</strong>
                <p>{product.applications}</p>
              </div>
            )}

            <div className="apx-modal-actions">
              <a
                href="/contact"
                className="apx-btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  onNavigate('/contact');
                }}
              >
                <span>Request Quote for {product.title}</span>
                <ArrowUpRight size={15} />
              </a>
              <a href={`tel:+1${company.phonePlain}`} className="apx-btn-secondary">
                <Phone size={15} />
                <span>{company.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const PRODUCT_CATEGORY_META = {
  'quartzite-slabs': { href: '/quartzite-slabs', label: 'Quartzite', materialKey: 'quartzite' },
  'granite-slabs': { href: '/granite-slabs', label: 'Granite', materialKey: 'granite' },
  'marble-slabs': { href: '/marble-slabs', label: 'Marble', materialKey: 'marble' },
  'quartz-slabs': { href: '/quartz-slabs', label: 'Quartz', materialKey: 'quartz' },
  'porcelain-slabs': { href: '/porcelain-slabs', label: 'Porcelain', materialKey: 'porcelain' },
  'dekton-slabs': { href: '/dekton-slabs', label: 'Dekton', materialKey: 'dekton' },
  'specialty-slabs': { href: '/specialty-slabs', label: 'Specialty Slabs', materialKey: 'specialty' },
  'promotional-slabs': { href: '/promotional-slabs', label: 'Promotional Slabs', materialKey: 'promotional material' },
  'countertops': { href: '/countertops', label: 'Countertops', materialKey: 'prefab countertop' },
  'pre-fab': { href: '/pre-fab', label: 'Pre-Fab', materialKey: 'prefab countertop' }
};

function resolveProductCategory(product, fromParam) {
  const normalizedFrom = (fromParam || '').toLowerCase().trim();
  if (normalizedFrom && PRODUCT_CATEGORY_META[normalizedFrom]) {
    return { key: normalizedFrom, ...PRODUCT_CATEGORY_META[normalizedFrom] };
  }
  const mat = (product?.material || '').toLowerCase().trim();
  if (mat === 'quartzite') return { key: 'quartzite-slabs', ...PRODUCT_CATEGORY_META['quartzite-slabs'] };
  if (mat === 'granite') return { key: 'granite-slabs', ...PRODUCT_CATEGORY_META['granite-slabs'] };
  if (mat === 'marble') return { key: 'marble-slabs', ...PRODUCT_CATEGORY_META['marble-slabs'] };
  if (mat === 'quartz') return { key: 'quartz-slabs', ...PRODUCT_CATEGORY_META['quartz-slabs'] };
  if (mat === 'porcelain') return { key: 'porcelain-slabs', ...PRODUCT_CATEGORY_META['porcelain-slabs'] };
  if (mat === 'dekton') return { key: 'dekton-slabs', ...PRODUCT_CATEGORY_META['dekton-slabs'] };
  if (mat === 'promotional material') return { key: 'promotional-slabs', ...PRODUCT_CATEGORY_META['promotional-slabs'] };
  if (mat === 'prefab countertop') return { key: 'countertops', ...PRODUCT_CATEGORY_META['countertops'] };
  if (mat === 'specialty' || mat === 'onyz' || mat === 'onyx' || mat === 'traventine' || mat === 'travertine') {
    return { key: 'specialty-slabs', ...PRODUCT_CATEGORY_META['specialty-slabs'] };
  }
  return { key: 'slabs', href: '/slabs', label: 'Slabs', materialKey: '' };
}

function getCollectionProducts(inventory, categoryKey, materialKey) {
  if (!inventory || inventory.length === 0) return [];
  if (categoryKey === 'specialty-slabs') {
    return inventory.filter((p) => {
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
        cat.includes('speciality') ||
        cat.includes('specialty')
      );
    });
  }
  if (categoryKey === 'promotional-slabs') {
    return inventory.filter(
      (p) =>
        (p.material || '').toLowerCase().trim() === 'promotional material' ||
        (p.discount && p.discount !== '' && p.discount !== '0%')
    );
  }
  if (materialKey) {
    return inventory.filter(
      (p) => (p.material || '').toLowerCase().trim() === materialKey
    );
  }
  return inventory;
}

// Dedicated Product Detail Page (/product-view?id=Antares) — Powered by Backend MongoDB API
export function ProductViewPage({ search = '', onNavigate }) {
  const [imageState, setImageState] = useState({ productId: '', idx: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { company } = useSiteConfig();

  const params = useMemo(() => new URLSearchParams(search), [search]);
  const productIdParam = (params.get('id') || '').trim();
  const fromParam = (params.get('from') || '').trim();

  // API: GET /api/public/materials/:id?from=<slug> — Fetches slab specs, category, and prev/next siblings from MongoDB
  const {
    product,
    category: apiCategory,
    prevProduct,
    nextProduct,
    loading
  } = useBackendMaterialDetail(productIdParam, fromParam);

  const category = useMemo(
    () => apiCategory || resolveProductCategory(product, fromParam),
    [apiCategory, product, fromParam]
  );

  const imgs = useMemo(() => {
    if (!product) return [];
    const list =
      product.images && product.images.length > 0
        ? product.images
        : [product.image].filter(Boolean);
    return list.map(resolveMediaUrl);
  }, [product]);

  const fallbacks = useMemo(() => {
    if (!product) return [];
    const list =
      product.fallbackImages && product.fallbackImages.length > 0
        ? product.fallbackImages
        : [product.fallbackImage].filter(Boolean);
    return list.map(resolveMediaUrl);
  }, [product]);

  const activeImgIdx =
    product && imageState.productId === product.id && imageState.idx < imgs.length
      ? imageState.idx
      : 0;

  const setActiveImgIdx = (nextIdx) => {
    if (!product || imgs.length === 0) return;
    const wrapped = (nextIdx + imgs.length) % imgs.length;
    setImageState({ productId: product.id, idx: wrapped });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft' && imgs.length > 1) {
        setActiveImgIdx(activeImgIdx - 1);
      } else if (e.key === 'ArrowRight' && imgs.length > 1) {
        setActiveImgIdx(activeImgIdx + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (loading && !product) {
    return (
      <div className="apx-page-wrap">
        <section className="apx-pd-section">
          <div className="apx-pd-container">
            <div className="apx-empty-state">
              <p>Loading stone specifications...</p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="apx-page-wrap">
        <section className="apx-pd-section">
          <div className="apx-pd-container">
            <div className="apx-empty-state">
              <h1 className="apx-section-title">Slab Not Found</h1>
              <p>We could not locate the requested slab in our current inventory.</p>
              <a
                href="/slabs"
                className="apx-btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/slabs');
                }}
              >
                <span>Explore All Slabs</span>
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const openSlab = (targetSlab) => {
    if (!targetSlab) return;
    setLightboxOpen(false);
    const fromSuffix = category.key && category.key !== 'slabs'
      ? `&from=${encodeURIComponent(category.key)}`
      : '';
    onNavigate(`/product-view?id=${encodeURIComponent(targetSlab.id)}${fromSuffix}`);
  };

  // Batch / Block visibility rule (never show warehouse rack locations on Cambria / Silestone / non-AQ Quartz)
  const rawBatch = (product.batch || '').trim();
  const isQuartzOrCambriaOrSilestone =
    (product.material || '').toLowerCase() === 'quartz' ||
    (product.brand || '').toLowerCase().includes('cambria') ||
    (product.brand || '').toLowerCase().includes('silestone') ||
    (product.title || '').toLowerCase().includes('cambria') ||
    (product.title || '').toLowerCase().includes('silestone');
  const showBatch =
    rawBatch &&
    (!isQuartzOrCambriaOrSilestone || /^#?AQ[A-Z]*\d{3,6}$/i.test(rawBatch));

  const showDiscount = Boolean(product.discount && product.discount !== '0%' && product.discount !== '0');
  const hasPricing = Boolean(showDiscount || product.msrp || product.promoPrice || product.inventory);

  const dimensionRows = buildDimensionRows(product.dimensions, product.area);
  const quickSizes = dimensionRows.map((row) => row.dim).filter(Boolean);

  const applicationTags = product.applications
    ? product.applications
        .split(/[,;•]+/)
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="apx-page-wrap">
      <section className="apx-pd-section">
        <div className="apx-pd-container">
          {/* 1. Top Navigation Bar: Prev Slab | Next Slab & Back to Category */}
          <div className="apx-pd-nav-bar">
            <div className="apx-pd-nav-group">
              {prevProduct && (
                <button
                  type="button"
                  className="apx-pd-nav-btn"
                  onClick={() => openSlab(prevProduct)}
                  title={`Previous: ${prevProduct.title}`}
                >
                  <ChevronLeft size={15} />
                  <span>Previous</span>
                </button>
              )}
            </div>

            <div className="apx-pd-nav-group is-right">
              {nextProduct && (
                <button
                  type="button"
                  className="apx-pd-nav-btn"
                  onClick={() => openSlab(nextProduct)}
                  title={`Next: ${nextProduct.title}`}
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              )}
              <a
                href={category.href}
                className="apx-pd-nav-btn is-back-btn"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(category.href);
                }}
              >
                <span>Back to {category.label}</span>
              </a>
            </div>
          </div>

          {/* 2. Centered Slab Title & Material Subtitle */}
          <header className="apx-pd-header">
            <h1 className="apx-pd-title">
              {product.title}
              <span>{product.material || category.label}</span>
            </h1>
          </header>

          {/* 3. Gallery Row: Prev/Next Image Bar + Main Image Stage + Vertical Thumbnails */}
          <div className="apx-pd-gallery-row">
            <div className="apx-pd-main-stage-container">
              {imgs.length > 1 && (
                <div className="apx-pd-image-nav-row">
                  <button
                    type="button"
                    className="apx-pd-img-nav-btn"
                    onClick={() => setActiveImgIdx(activeImgIdx - 1)}
                    aria-label="Previous Image"
                  >
                    <ChevronLeft size={15} />
                    <span>Prev</span>
                  </button>
                  <span className="apx-pd-img-counter">
                    {activeImgIdx + 1} / {imgs.length}
                  </span>
                  <button
                    type="button"
                    className="apx-pd-img-nav-btn"
                    onClick={() => setActiveImgIdx(activeImgIdx + 1)}
                    aria-label="Next Image"
                  >
                    <span>Next</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}

              <div className="apx-pd-main-stage">
                <img
                  key={`${product.id}-${activeImgIdx}`}
                  src={imgs[activeImgIdx] || product.image}
                  alt={product.title}
                  className="apx-pd-main-img"
                  onClick={() => setLightboxOpen(true)}
                  onError={(e) => {
                    const fb = fallbacks[activeImgIdx] || product.fallbackImage;
                    if (fb && e.target.src !== fb) {
                      e.target.src = fb;
                    } else if (!e.target.dataset.localFallback) {
                      e.target.dataset.localFallback = 'true';
                      e.target.src = '/images/material-quartzite.jpg';
                    }
                  }}
                />
                {imgs.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="apx-pd-stage-arrow is-prev"
                      onClick={() => setActiveImgIdx(activeImgIdx - 1)}
                      aria-label="Previous Slab Photo"
                    >
                      <ChevronLeft size={22} />
                    </button>
                    <button
                      type="button"
                      className="apx-pd-stage-arrow is-next"
                      onClick={() => setActiveImgIdx(activeImgIdx + 1)}
                      aria-label="Next Slab Photo"
                    >
                      <ChevronRight size={22} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {imgs.length > 1 && (
              <div className="apx-pd-thumbs-col" role="list" aria-label="Slab Views">
                {imgs.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`apx-pd-thumb-btn ${idx === activeImgIdx ? 'is-active' : ''}`}
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`View ${product.title} photo ${idx + 1}`}
                  >
                    <img
                      src={resolveMediaUrl(imgUrl)}
                      alt={`${product.title} view ${idx + 1}`}
                      onError={(e) => {
                        const fb = fallbacks[idx];
                        if (fb && e.target.src !== fb) e.target.src = fb;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Quick Info Bar: Size / Finish */}
          <div className="apx-pd-quick-info-bar">
            <div className="apx-pd-quick-group">
              <span className="apx-pd-quick-label">
                {quickSizes.length > 1 ? 'Sizes' : 'Size'}
              </span>
              <span className="apx-pd-size-val">
                {quickSizes.length > 0 ? quickSizes.join(', ') : 'N/A'}
              </span>
            </div>
            <span className="apx-pd-quick-divider" aria-hidden="true" />
            <div className="apx-pd-quick-group">
              <span className="apx-pd-quick-label">Finish</span>
              <span className="apx-pd-finish-val">{product.finish || 'N/A'}</span>
            </div>
          </div>

          {/* 5. Stacked Product Details Container (Matches apexmarbleinc.com/product-view order) */}
          <div className="apx-pd-details-container">
            {/* Description */}
            {product.description && (
              <div className="apx-pd-block">
                <h2 className="apx-pd-sub-head">Description</h2>
                <p className="apx-pd-desc-text">{product.description}</p>
              </div>
            )}

            {/* Specifications */}
            <div className="apx-pd-block">
              <h2 className="apx-pd-sub-head">Specifications</h2>
              <div className="apx-pd-specs-grid">
                {showBatch && (
                  <div className="apx-pd-spec-box">
                    <span className="apx-pd-spec-label">Batch / Block</span>
                    <strong className="apx-pd-spec-val">{rawBatch}</strong>
                  </div>
                )}
                {dimensionRows.length > 0 && (() => {
                  const hasArea = dimensionRows.some((row) => row.sqft);
                  return (
                    <div className="apx-pd-spec-box apx-pd-spec-box-dimensions">
                      {hasArea ? (
                        <div className="apx-dimension-table" role="table" aria-label="Dimensions and Area">
                          <div className="apx-dimension-head" role="row">
                            <span className="apx-pd-spec-label apx-dimension-col-head" role="columnheader">
                              Dimensions
                            </span>
                            <span className="apx-pd-spec-label apx-dimension-col-head is-area" role="columnheader">
                              Area (Sq. Ft.)
                            </span>
                          </div>
                          <div className="apx-pd-spec-val apx-spec-val-dimensions" role="rowgroup">
                            {dimensionRows.map((row, idx) => (
                              <div key={idx} className="apx-dimension-line" role="row">
                                <span className="apx-dimension-size" role="cell">
                                  {row.dim || '—'}
                                </span>
                                <span className="apx-dimension-sqft" role="cell">
                                  {row.sqft ? `(${row.sqft})` : '—'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <>
                          <span className="apx-pd-spec-label">Dimensions</span>
                          <div className="apx-pd-spec-val apx-spec-val-dimensions is-single-col">
                            {dimensionRows.map((row, idx) => (
                              <div key={idx} className="apx-dimension-line">
                                <span className="apx-dimension-size">{row.dim}</span>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()}
                {product.thickness && (
                  <div className="apx-pd-spec-box">
                    <span className="apx-pd-spec-label">Thickness</span>
                    <strong className="apx-pd-spec-val">{product.thickness}</strong>
                  </div>
                )}
                {product.finish && (
                  <div className="apx-pd-spec-box">
                    <span className="apx-pd-spec-label">Finish</span>
                    <strong className="apx-pd-spec-val">{product.finish}</strong>
                  </div>
                )}
                {product.backsplash && (
                  <div className="apx-pd-spec-box">
                    <span className="apx-pd-spec-label">Backsplash</span>
                    <strong className="apx-pd-spec-val">{product.backsplash}</strong>
                  </div>
                )}
                {product.brand && product.brand !== 'Other' && (
                  <div className="apx-pd-spec-box">
                    <span className="apx-pd-spec-label">Brand</span>
                    <strong className="apx-pd-spec-val">{product.brand}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing & Availability */}
            {hasPricing && (
              <div className="apx-pd-block">
                <h2 className="apx-pd-sub-head">Pricing &amp; Availability</h2>
                <div className="apx-pd-specs-grid">
                  {showDiscount && (
                    <div className="apx-pd-spec-box apx-pd-discount-highlight">
                      <span className="apx-pd-spec-label">Discount</span>
                      <strong className="apx-pd-spec-val">
                        {product.discount.toUpperCase().includes('OFF')
                          ? product.discount
                          : `${product.discount} OFF`}
                      </strong>
                    </div>
                  )}
                  {product.msrp && (
                    <div className="apx-pd-spec-box">
                      <span className="apx-pd-spec-label">MSRP</span>
                      <strong className="apx-pd-spec-val">
                        {product.msrp.startsWith('$') ? product.msrp : `$${product.msrp}`}
                      </strong>
                    </div>
                  )}
                  {product.promoPrice && (
                    <div className="apx-pd-spec-box">
                      <span className="apx-pd-spec-label">Promo Price</span>
                      <strong className="apx-pd-spec-val">
                        {product.promoPrice.startsWith('$')
                          ? product.promoPrice
                          : `$${product.promoPrice}`}
                      </strong>
                    </div>
                  )}
                  {product.inventory && (
                    <div className="apx-pd-spec-box">
                      <span className="apx-pd-spec-label">Inventory</span>
                      <strong className="apx-pd-spec-val">{product.inventory}</strong>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Applications */}
            {applicationTags.length > 0 && (
              <div className="apx-pd-block">
                <h2 className="apx-pd-sub-head">Applications</h2>
                <div className="apx-pd-apps-row">
                  {applicationTags.map((tag, idx) => (
                    <span key={idx} className="apx-pd-app-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Primary CTA Buttons */}
            <div className="apx-pd-cta-wrap">
              <a
                href="/contact"
                className="apx-btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
              >
                <span>Request A Quote for {product.title}</span>
                <ArrowUpRight size={15} />
              </a>
              <a href={`tel:+1${company.phonePlain}`} className="apx-btn-secondary">
                <Phone size={15} />
                <span>{company.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Zoom Modal when clicking main slab photo */}
      {lightboxOpen && (
        <div
          className="apx-modal-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} Full Image Preview`}
        >
          <div className="apx-lightbox-only" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="apx-modal-close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close Image Preview"
            >
              <X size={20} />
            </button>
            {imgs.length > 1 && (
              <>
                <button
                  type="button"
                  className="apx-pd-stage-arrow is-prev"
                  onClick={() => setActiveImgIdx(activeImgIdx - 1)}
                  aria-label="Previous Image"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="apx-pd-stage-arrow is-next"
                  onClick={() => setActiveImgIdx(activeImgIdx + 1)}
                  aria-label="Next Image"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
            <img
              src={imgs[activeImgIdx] || product.image}
              alt={product.title}
              className="apx-lightbox-full-img"
              onError={(e) => {
                const fb = fallbacks[activeImgIdx] || product.fallbackImage;
                if (fb && e.target.src !== fb) e.target.src = fb;
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// 1. /slabs Overview Page
export function SlabsOverviewPage({ onNavigate }) {
  // API: GET /api/public/pages/slabs — Loads Slabs Overview cards, copy, and optional slider/video
  const { data: apiData } = useBackendPage('slabs');
  const slabsOverview = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.slabsOverview;
    return {
      ...pagesData.slabsOverview,
      eyebrow: p.eyebrow || pagesData.slabsOverview.eyebrow,
      title: p.title || pagesData.slabsOverview.title,
      subtitle: p.subtitle || pagesData.slabsOverview.subtitle,
      slides: p.slides || [],
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      categories: p.data?.categories?.length ? p.data.categories : pagesData.slabsOverview.categories
    };
  }, [apiData]);

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={slabsOverview.slides}
        heroVideo={slabsOverview.heroVideo}
        heroDisplayMode={slabsOverview.heroDisplayMode}
        altPrefix="Apex Marble Slabs"
        videoLabel="Apex Marble Slabs Showcase"
      />
      <section className="apx-page-banner">
        <div className="apx-container">
          <span className="apx-eyebrow">
            <Layers size={13} />
            <span>{slabsOverview.eyebrow}</span>
          </span>
          <h1 className="apx-page-main-title">{slabsOverview.title}</h1>
          <p className="apx-section-sub">{slabsOverview.subtitle}</p>
        </div>
      </section>

      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-materials-grid">
            {slabsOverview.categories.map((cat, idx) => (
              <article
                key={cat.id}
                className="apx-material-card apx-clickable-card"
                onClick={() => onNavigate(cat.href)}
              >
                <div className="apx-card-media">
                  <img
                    src={cat.image}
                    alt={`${cat.title} ${cat.highlight}`}
                    className="apx-card-img"
                    loading="lazy"
                    onError={(e) => {
                      if (cat.fallbackImage && e.target.src !== cat.fallbackImage) {
                        e.target.src = cat.fallbackImage;
                      } else if (cat.localFallback && e.target.src !== cat.localFallback) {
                        e.target.src = cat.localFallback;
                      }
                    }}
                  />
                  <div className="apx-card-hover-overlay">
                    <span>View {cat.title} Slabs</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>

                <div className="apx-card-info">
                  <div className="apx-card-heading-row">
                    <h3 className="apx-card-title">
                      {cat.title} <span className="apx-accent-word">{cat.highlight}</span>
                    </h3>
                    <span className="apx-card-status">Explore</span>
                  </div>

                  <p className="apx-card-desc">{cat.description}</p>

                  <div className="apx-card-action">
                    <a
                      href={cat.href}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate(cat.href);
                      }}
                      className="apx-card-link"
                    >
                      <span>Browse {cat.title} Collection</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// 2. Material Collection Page (/quartzite-slabs, /granite-slabs, /marble-slabs, /quartz-slabs, /porcelain-slabs, /dekton-slabs, /specialty-slabs, /promotional-slabs, /countertops)
export function MaterialCollectionPage({ pageKey, onNavigate }) {
  const fallbackConfig = pagesData.materialCollections[pageKey];
  // API: GET /api/public/pages/:pageKey — Loads this collection's slider images, optional video, copy, and MongoDB materials
  const { data: apiData, loading } = useBackendPage(pageKey);
  const config = useMemo(() => {
    const p = apiData?.page;
    if (!p) return fallbackConfig;
    return {
      ...fallbackConfig,
      materialKey: p.materialKey || fallbackConfig?.materialKey || '',
      eyebrow: p.eyebrow || fallbackConfig?.eyebrow || '',
      title: p.title || fallbackConfig?.title || '',
      exploreHeading: p.exploreHeading || fallbackConfig?.exploreHeading || '',
      slides: Array.isArray(p.slides) && p.slides.length > 0 ? p.slides : fallbackConfig?.slides || [],
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      paragraphs: Array.isArray(p.paragraphs) && p.paragraphs.length > 0 ? p.paragraphs : fallbackConfig?.paragraphs || [],
      metaLines: Array.isArray(p.metaLines) && p.metaLines.length > 0 ? p.metaLines : fallbackConfig?.metaLines || [],
      showBrandFilter: p.showBrandFilter ?? fallbackConfig?.showBrandFilter,
      showDiscountFilter: p.showDiscountFilter ?? fallbackConfig?.showDiscountFilter,
      showSubMaterialFilter: p.showSubMaterialFilter ?? fallbackConfig?.showSubMaterialFilter
    };
  }, [apiData, fallbackConfig]);

  const baseProducts = useMemo(() => apiData?.materials || [], [apiData]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('az');
  const [colorFilter, setColorFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [discountFilter, setDiscountFilter] = useState('all');
  const [subMaterialFilter, setSubMaterialFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    setSearchQuery('');
    setSortOrder('az');
    setColorFilter('all');
    setBrandFilter('all');
    setDiscountFilter('all');
    setSubMaterialFilter('all');
    setSelectedProduct(null);
  }, [pageKey]);

  // Helper for badge: strictly uses ONLY the Google Sheet columns (Discount, Inventory, Coming Soon, New Arrivals).
  // No manual or default discount badge is added if the Discount column in the sheet is blank.
  // Quartzite slabs never receive erroneous promo stickers.
  const getProductBadge = (p) => {
    const invLower = (p.inventory || '').toLowerCase().trim();
    const comingSoonVal = (p.comingSoon || '').toLowerCase().trim();
    const newArrivalVal = (p.newArrival || '').toLowerCase().trim();
    const discVal = (p.discount || '').trim();

    // 1. Sold Out / Out of Stock from sheet Inventory column (and Sakura/Sold on Prefab Countertops)
    const titleLower = (p.title || '').toLowerCase();
    if (
      invLower === 'out of stock' ||
      invLower === 'sold out' ||
      invLower === 'sold' ||
      invLower === '0' ||
      (pageKey === 'countertops' &&
        (titleLower.includes('sold') || titleLower.includes('sakura')))
    ) {
      return { text: 'Sold Out', type: 'sold' };
    }

    // 2. Discount badge if a discount value is configured
    if (discVal && discVal !== '0%' && discVal !== '0') {
      const formattedDisc = discVal.toUpperCase().includes('OFF')
        ? discVal
        : `${discVal} OFF`;
      return { text: formattedDisc, type: 'promo' };
    }

    // 3. Coming Soon column from the Google Sheet
    if (comingSoonVal && comingSoonVal !== 'no' && comingSoonVal !== 'false') {
      return { text: 'Coming Soon', type: 'coming-soon' };
    }

    // 4. New Arrivals column from the Google Sheet
    if (newArrivalVal && newArrivalVal !== 'no' && newArrivalVal !== 'false') {
      return { text: 'New Arrival', type: 'new' };
    }

    return null;
  };

  // Available colors for this material
  const availableColors = useMemo(() => {
    const found = [];
    for (const [colorKey, words] of Object.entries(COLOR_ALIASES)) {
      const hasMatch = baseProducts.some((p) =>
        words.some((w) => (p.title || '').toLowerCase().includes(w))
      );
      if (hasMatch) found.push(colorKey);
    }
    return found;
  }, [baseProducts]);

  // Available brands
  const availableBrands = useMemo(() => {
    if (!config?.showBrandFilter) return [];
    const set = new Set();
    baseProducts.forEach((p) => {
      if (p.brand && p.brand !== 'Other') set.add(p.brand);
    });
    if (pageKey === 'promotional-slabs') {
      ['Quartz', 'Granite', 'Marble', 'Silestone', 'Dekton'].forEach((cand) => {
        const has = baseProducts.some(
          (p) =>
            (p.brand || '').toLowerCase().includes(cand.toLowerCase()) ||
            (p.material || '').toLowerCase().includes(cand.toLowerCase()) ||
            (p.title || '').toLowerCase().includes(cand.toLowerCase())
        );
        if (has) set.add(cand);
      });
    }
    return [...set].sort();
  }, [baseProducts, config, pageKey]);

  // Available discounts
  const availableDiscounts = useMemo(() => {
    if (!config?.showDiscountFilter) return [];
    const set = new Set();
    baseProducts.forEach((p) => {
      const badge = getProductBadge(p);
      if (badge && badge.type === 'promo') set.add(badge.text);
    });
    return [...set].sort();
  }, [baseProducts, config, pageKey]);

  const isNewArrivalItem = (p) => {
    const val = (p?.newArrival || '').toLowerCase().trim();
    return Boolean(val && val !== 'no' && val !== 'false');
  };

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    let list = [...baseProducts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q)
      );
    }

    if (colorFilter !== 'all') {
      const aliases = COLOR_ALIASES[colorFilter] || [colorFilter];
      list = list.filter((p) =>
        aliases.some((w) => (p.title || '').toLowerCase().includes(w))
      );
    }

    if (brandFilter !== 'all') {
      const b = brandFilter.toLowerCase();
      list = list.filter(
        (p) =>
          (p.brand || '').toLowerCase() === b ||
          (p.material || '').toLowerCase().includes(b) ||
          (p.title || '').toLowerCase().includes(b)
      );
    }

    if (discountFilter !== 'all') {
      list = list.filter((p) => {
        const badge = getProductBadge(p);
        return badge && badge.text === discountFilter;
      });
    }

    if (config?.showSubMaterialFilter && subMaterialFilter !== 'all') {
      if (subMaterialFilter === 'quartz') {
        list = list.filter((p) => {
          const t = (p.title || '').toLowerCase();
          return !t.includes('granite') && !t.includes('quartzite') && !t.includes('marble');
        });
      } else {
        list = list.filter((p) =>
          (p.title || '').toLowerCase().includes(subMaterialFilter)
        );
      }
    }

    list.sort((a, b) => {
      if (sortOrder === 'new-arrival') {
        const aNew = isNewArrivalItem(a) ? 1 : 0;
        const bNew = isNewArrivalItem(b) ? 1 : 0;
        if (aNew !== bNew) return bNew - aNew;
        return (a.title || '').localeCompare(b.title || '');
      }
      return sortOrder === 'az'
        ? (a.title || '').localeCompare(b.title || '')
        : (b.title || '').localeCompare(a.title || '');
    });

    return list;
  }, [
    baseProducts,
    searchQuery,
    colorFilter,
    brandFilter,
    discountFilter,
    subMaterialFilter,
    sortOrder,
    config
  ]);

  if (!config) return null;

  return (
    <div className="apx-page-wrap">
      {/* Page Hero Media (supports Image Slider, Video Banner, or Mixed Video + Slider) */}
      <PageHeroMedia
        slides={config.slides}
        heroVideo={config.heroVideo}
        heroDisplayMode={config.heroDisplayMode}
        altPrefix={config.title}
        videoLabel={`${config.title} Showcase Video`}
      />

      {/* Editorial Stone Specification Intro Card */}
      <section className="apx-subpage-intro-section">
        <div className="apx-container">
          <div className="apx-subpage-intro-card">
            <span className="apx-eyebrow">
              <Layers size={13} />
              <span>{config.eyebrow}</span>
            </span>
            <h1 className="apx-section-title">{config.title}</h1>
            {config.paragraphs.map((p, idx) => (
              <p key={idx} className="apx-subpage-lead">
                {p}
              </p>
            ))}

            {config.metaLines && config.metaLines.length > 0 && (
              <div className="apx-subpage-meta-box">
                {config.metaLines.map((m, idx) => (
                  <div key={idx} className="apx-subpage-meta-row">
                    <strong>{m.label}:</strong> <span>{m.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Inventory Explorer */}
      <section className="apx-catalog-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">
                <Sparkles size={13} />
                <span>{config.eyebrow}</span>
              </span>
              <h2 className="apx-section-title">{config.exploreHeading}</h2>
            </div>
            <div className="apx-catalog-count">
              Showing <strong>{filteredProducts.length}</strong> of {baseProducts.length} Slabs
            </div>
          </div>

          {/* Search, Sort & Filter Toolbar */}
          <div className="apx-catalog-toolbar">
            <div className="apx-search-input-wrap">
              <Search size={16} className="apx-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search slabs by name or color..."
                className="apx-search-input"
                aria-label="Search slabs"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="apx-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="apx-toolbar-filters">
              {config.showSubMaterialFilter && (
                <div className="apx-select-pill">
                  <label>Material</label>
                  <select
                    value={subMaterialFilter}
                    onChange={(e) => setSubMaterialFilter(e.target.value)}
                  >
                    <option value="all">All Materials</option>
                    <option value="granite">Granite</option>
                    <option value="quartzite">Quartzite</option>
                    <option value="marble">Marble</option>
                    <option value="quartz">Quartz</option>
                  </select>
                </div>
              )}

              <div className="apx-select-pill">
                <label>Sort</label>
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                  <option value="az">A → Z</option>
                  <option value="za">Z → A</option>
                  <option value="new-arrival">New Arrivals First</option>
                </select>
              </div>

              <div className="apx-select-pill">
                <label>Color</label>
                <select value={colorFilter} onChange={(e) => setColorFilter(e.target.value)}>
                  <option value="all">All Colors</option>
                  {availableColors.map((c) => (
                    <option key={c} value={c}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {config.showBrandFilter && availableBrands.length > 0 && (
                <div className="apx-select-pill">
                  <label>Brand</label>
                  <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)}>
                    <option value="all">All Brands</option>
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {config.showDiscountFilter && availableDiscounts.length > 0 && (
                <div className="apx-select-pill">
                  <label>Discount</label>
                  <select
                    value={discountFilter}
                    onChange={(e) => setDiscountFilter(e.target.value)}
                  >
                    <option value="all">All On Sale</option>
                    {availableDiscounts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Product Slab Cards Grid */}
          {loading && baseProducts.length === 0 ? (
            <div className="apx-empty-state">
              <p>Loading {config.title} inventory...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="apx-empty-state">
              <p>No matching slabs found. Try adjusting your search or filter criteria.</p>
              <button
                type="button"
                className="apx-btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setColorFilter('all');
                  setBrandFilter('all');
                  setDiscountFilter('all');
                  setSubMaterialFilter('all');
                  setSortOrder('az');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="apx-slab-catalog-grid">
              {filteredProducts.map((product) => {
                const badge = getProductBadge(product);
                return (
                  <article
                    key={product.id}
                    className="apx-slab-item-card"
                    onClick={() =>
                      onNavigate(
                        `/product-view?id=${encodeURIComponent(product.id)}&from=${encodeURIComponent(pageKey)}`
                      )
                    }
                  >
                    <div className="apx-slab-img-wrap">
                      {badge && (
                        <span className={`apx-slab-badge is-${badge.type}`}>
                          {badge.text}
                        </span>
                      )}
                      <img
                        src={resolveMediaUrl(product.image)}
                        alt={product.title}
                        className="apx-slab-img"
                        loading="lazy"
                        onError={(e) => {
                          if (
                            product.fallbackImage &&
                            e.target.src !== product.fallbackImage
                          ) {
                            e.target.src = product.fallbackImage;
                          } else if (
                            !e.target.dataset.localFallback
                          ) {
                            e.target.dataset.localFallback = 'true';
                            e.target.src = '/images/material-quartzite.jpg';
                          }
                        }}
                      />
                      <div className="apx-card-hover-overlay">
                        <span>View Slab Details</span>
                        <ArrowUpRight size={14} />
                      </div>
                    </div>

                    <div className="apx-slab-item-body">
                      <h3 className="apx-slab-item-title">{product.title}</h3>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}

// 3. /pre-fab Overview Page
export function PreFabPage({ onNavigate }) {
  // API: GET /api/public/pages/pre-fab — Loads Pre-Fab overview slider images, video, copy, and category cards
  const { data: apiData } = useBackendPage('pre-fab');
  const preFabPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.preFabPage;
    return {
      ...pagesData.preFabPage,
      eyebrow: p.eyebrow || pagesData.preFabPage.eyebrow,
      title: p.title || pagesData.preFabPage.title,
      slides: p.slides?.length ? p.slides : pagesData.preFabPage.slides,
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      paragraphs: p.paragraphs?.length ? p.paragraphs : pagesData.preFabPage.paragraphs,
      categories: p.data?.categories?.length ? p.data.categories : pagesData.preFabPage.categories
    };
  }, [apiData]);

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={preFabPage.slides}
        heroVideo={preFabPage.heroVideo}
        heroDisplayMode={preFabPage.heroDisplayMode}
        altPrefix="Apex Marble Pre-Fab Slabs"
        videoLabel="Apex Marble Pre-Fab Slabs Video"
      />

      <section className="apx-subpage-intro-section">
        <div className="apx-container">
          <div className="apx-subpage-intro-card">
            <span className="apx-eyebrow">
              <Layers size={13} />
              <span>{preFabPage.eyebrow}</span>
            </span>
            <h1 className="apx-section-title">{preFabPage.title}</h1>
            {preFabPage.paragraphs.map((p, idx) => (
              <p key={idx} className="apx-subpage-lead">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-prefab-2col-grid">
            {preFabPage.categories.map((cat) => (
              <article
                key={cat.id}
                className="apx-material-card apx-clickable-card"
                onClick={() => onNavigate(cat.href)}
              >
                <div className="apx-card-media">
                  <img
                    src={cat.image}
                    alt={`${cat.title} ${cat.highlight}`}
                    className="apx-card-img"
                    loading="lazy"
                    onError={(e) => {
                      if (cat.fallbackImage && e.target.src !== cat.fallbackImage) {
                        e.target.src = cat.fallbackImage;
                      } else if (cat.localFallback && e.target.src !== cat.localFallback) {
                        e.target.src = cat.localFallback;
                      }
                    }}
                  />
                  <div className="apx-card-hover-overlay">
                    <span>Explore {cat.title} {cat.highlight}</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>

                <div className="apx-card-info">
                  <div className="apx-card-heading-row">
                    <h2 className="apx-card-title">
                      {cat.title} <span className="apx-accent-word">{cat.highlight}</span>
                    </h2>
                    <span className="apx-card-status">In Stock</span>
                  </div>

                  {cat.paragraphs.map((para, pIdx) => (
                    <p key={pIdx} className="apx-card-desc">
                      {para}
                    </p>
                  ))}

                  <div className="apx-card-action">
                    <a
                      href={cat.href}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate(cat.href);
                      }}
                      className="apx-card-link"
                    >
                      <span>View {cat.title} {cat.highlight}</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// 4. /showerpanels Page
export function ShowerPanelsPage({ onNavigate }) {
  // API: GET /api/public/pages/showerpanels — Loads ShowerPanels slides/video, specs, and MongoDB shower panel SKUs
  const { data: apiData } = useBackendPage('showerpanels');
  const showerPanelsPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.showerPanelsPage;
    return {
      ...pagesData.showerPanelsPage,
      eyebrow: p.eyebrow || pagesData.showerPanelsPage.eyebrow,
      title: p.title || pagesData.showerPanelsPage.title,
      collectionHeading: p.exploreHeading || p.data?.collectionHeading || pagesData.showerPanelsPage.collectionHeading,
      specsSummary: p.data?.specsSummary || pagesData.showerPanelsPage.specsSummary,
      slides: p.slides?.length ? p.slides : pagesData.showerPanelsPage.slides,
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      paragraphs: p.paragraphs?.length ? p.paragraphs : pagesData.showerPanelsPage.paragraphs
    };
  }, [apiData]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('az');
  const [colorFilter, setColorFilter] = useState('all');
  const [activePanel, setActivePanel] = useState(null);

  const sheetShowerPanels = useMemo(() => {
    const rows = apiData?.items || [];
    if (rows.length > 0) {
      return rows.map((item) => ({
        ...item,
        image: resolveMediaUrl(item.image),
        fallbackImage: resolveMediaUrl(item.fallbackImage)
      }));
    }
    return pagesData.showerPanelsPage.items;
  }, [apiData]);

  const filteredItems = useMemo(() => {
    let list = [...sheetShowerPanels];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (it) =>
          (it.name || '').toLowerCase().includes(q) ||
          (it.sku || '').toLowerCase().includes(q)
      );
    }
    if (colorFilter !== 'all') {
      list = list.filter((it) => it.color === colorFilter);
    }
    list.sort((a, b) =>
      sortOrder === 'az'
        ? (a.name || '').localeCompare(b.name || '')
        : (b.name || '').localeCompare(a.name || '')
    );
    return list;
  }, [sheetShowerPanels, searchQuery, colorFilter, sortOrder]);

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={showerPanelsPage.slides}
        heroVideo={showerPanelsPage.heroVideo}
        heroDisplayMode={showerPanelsPage.heroDisplayMode}
        altPrefix="ShowerPanels Prefab"
        videoLabel="ShowerPanels Showcase Video"
      />

      <section className="apx-subpage-intro-section">
        <div className="apx-container">
          <div className="apx-subpage-intro-card">
            <span className="apx-eyebrow">
              <Layers size={13} />
              <span>{showerPanelsPage.eyebrow}</span>
            </span>
            <h1 className="apx-section-title">{showerPanelsPage.title}</h1>
            {showerPanelsPage.paragraphs.map((p, idx) => (
              <p key={idx} className="apx-subpage-lead">
                {p}
              </p>
            ))}
            <div className="apx-subpage-meta-box">
              <div className="apx-subpage-meta-row">
                <strong>Specifications:</strong> <span>{showerPanelsPage.specsSummary}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="apx-catalog-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">
                <Sparkles size={13} />
                <span>{showerPanelsPage.eyebrow}</span>
              </span>
              <h2 className="apx-section-title">{showerPanelsPage.collectionHeading}</h2>
            </div>
            <div className="apx-catalog-count">
              Showing <strong>{filteredItems.length}</strong> Shower Panels
            </div>
          </div>

          <div className="apx-catalog-toolbar">
            <div className="apx-search-input-wrap">
              <Search size={16} className="apx-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU or Name…"
                className="apx-search-input"
              />
            </div>

            <div className="apx-toolbar-filters">
              <div className="apx-select-pill">
                <label>Sort</label>
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                  <option value="az">A → Z</option>
                  <option value="za">Z → A</option>
                </select>
              </div>

              <div className="apx-select-pill">
                <label>Color</label>
                <select value={colorFilter} onChange={(e) => setColorFilter(e.target.value)}>
                  <option value="all">All Colors</option>
                  <option value="blue">Blue</option>
                  <option value="grey">Grey</option>
                  <option value="white">White</option>
                  <option value="gold">Gold</option>
                </select>
              </div>
            </div>
          </div>

          <div className="apx-materials-grid">
            {filteredItems.map((panel) => (
              <article
                key={panel.sku}
                className="apx-material-card apx-clickable-card"
                onClick={() => setActivePanel(panel)}
              >
                <div className="apx-card-media">
                  <span
                    className={`apx-slab-badge ${
                      panel.inStock ? 'is-promo' : 'is-sold'
                    }`}
                  >
                    {panel.badge}
                  </span>
                  <img
                    src={panel.image}
                    alt={panel.name}
                    className="apx-card-img"
                    loading="lazy"
                    onError={(e) => {
                      if (panel.fallbackImage && e.target.src !== panel.fallbackImage) {
                        e.target.src = panel.fallbackImage;
                      }
                    }}
                  />
                  <div className="apx-card-hover-overlay">
                    <span>View Specifications</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>

                <div className="apx-card-info">
                  <span className="apx-sku-tag">{panel.sku}</span>
                  <div className="apx-card-heading-row">
                    <h3 className="apx-card-title">{panel.name}</h3>
                    <span className="apx-card-status">{panel.status}</span>
                  </div>

                  {panel.inStock ? (
                    <div className="apx-sp-pricing-row">
                      <div className="apx-sp-price-box">
                        <span className="apx-sp-price-lbl">MSRP (1 Box)</span>
                        <span className="apx-sp-price-msrp">{panel.msrp}</span>
                      </div>
                      <div className="apx-sp-price-box">
                        <span className="apx-sp-price-lbl">Sale (2 Boxes)</span>
                        <strong className="apx-sp-price-sale">{panel.salePrice}</strong>
                      </div>
                    </div>
                  ) : (
                    <div className="apx-sp-pricing-row">
                      <div className="apx-sp-price-box">
                        <span className="apx-sp-price-lbl">Availability</span>
                        <strong className="apx-sp-price-out">Out of Stock</strong>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activePanel && (
        <div
          className="apx-modal-backdrop"
          onClick={() => setActivePanel(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="apx-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="apx-modal-close"
              onClick={() => setActivePanel(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="apx-modal-grid">
              <div className="apx-modal-media">
                <div className="apx-modal-main-img-wrap">
                  <img
                    src={activePanel.image}
                    alt={activePanel.name}
                    className="apx-modal-main-img"
                    onError={(e) => {
                      if (
                        activePanel.fallbackImage &&
                        e.target.src !== activePanel.fallbackImage
                      ) {
                        e.target.src = activePanel.fallbackImage;
                      }
                    }}
                  />
                </div>
              </div>

              <div className="apx-modal-details">
                <span className="apx-eyebrow">{activePanel.sku} • PREFAB SHOWER PANEL</span>
                <h2 className="apx-modal-title">{activePanel.name}</h2>

                <div className="apx-modal-apps">
                  <strong>Premium 9mm Porcelain</strong>
                  <p>35.5" x 94.5" | Polished Finish • 46.6 Sq/Ft Per Box (2 pieces)</p>
                </div>

                {activePanel.inStock && (
                  <div className="apx-sp-pricing-row apx-modal-pricing">
                    <div className="apx-sp-price-box">
                      <span className="apx-sp-price-lbl">MSRP (1 Box)</span>
                      <span className="apx-sp-price-msrp">{activePanel.msrp}</span>
                    </div>
                    <div className="apx-sp-price-box">
                      <span className="apx-sp-price-lbl">Sale Price (2 Boxes)</span>
                      <strong className="apx-sp-price-sale">{activePanel.salePrice}</strong>
                    </div>
                  </div>
                )}

                <div className="apx-modal-actions">
                  <a
                    href="/contact"
                    className="apx-btn-primary"
                    onClick={(e) => {
                      e.preventDefault();
                      setActivePanel(null);
                      onNavigate('/contact');
                    }}
                  >
                    <span>Inquire About {activePanel.name}</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 5. /tiles Page
export function TilesPage({ onNavigate }) {
  // API: GET /api/public/pages/tiles — Loads Tiles hero video/slides, brand partners, and uploaded gallery photos
  const { data: apiData } = useBackendPage('tiles');
  const tilesPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.tilesPage;
    return {
      ...pagesData.tilesPage,
      eyebrow: p.eyebrow || pagesData.tilesPage.eyebrow,
      title: p.title || pagesData.tilesPage.title,
      subtitle: p.subtitle || pagesData.tilesPage.subtitle,
      heroVideo: p.heroVideo !== undefined ? p.heroVideo : pagesData.tilesPage.heroVideo,
      heroDisplayMode: p.heroDisplayMode || '',
      slides: p.slides || [],
      heroImages: p.heroImages?.length ? p.heroImages : pagesData.tilesPage.heroImages,
      brands: p.data?.brands?.length ? p.data.brands : pagesData.tilesPage.brands,
      galleryImages: p.galleryImages?.length
        ? p.galleryImages.map((g) => ({
            url: resolveMediaUrl(g.url),
            title: g.title || g.alt || 'Tile Showcase'
          }))
        : pagesData.tilesPage.galleryImages
    };
  }, [apiData]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('az');
  const [lightboxImg, setLightboxImg] = useState(null);

  const filteredBrands = useMemo(() => {
    let list = [...tilesPage.brands];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((b) => b.name.toLowerCase().includes(q));
    }
    list.sort((a, b) =>
      sortOrder === 'az'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
    return list;
  }, [tilesPage.brands, searchQuery, sortOrder]);

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={tilesPage.slides}
        heroVideo={tilesPage.heroVideo}
        heroDisplayMode={tilesPage.heroDisplayMode}
        altPrefix="Apex Marble Tiles"
        videoLabel="Apex Marble Tiles Showcase Video"
      />

      <section className="apx-catalog-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">
                <Layers size={13} />
                <span>{tilesPage.eyebrow}</span>
              </span>
              <h1 className="apx-section-title">{tilesPage.title}</h1>
              <p className="apx-section-sub">{tilesPage.subtitle}</p>
            </div>
          </div>

          <div className="apx-catalog-toolbar">
            <div className="apx-search-input-wrap">
              <Search size={16} className="apx-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brands (e.g., Emser, MSI, Bedrosians)..."
                className="apx-search-input"
              />
            </div>

            <div className="apx-toolbar-filters">
              <div className="apx-select-pill">
                <label>Sort</label>
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                  <option value="az">A → Z</option>
                  <option value="za">Z → A</option>
                </select>
              </div>
            </div>
          </div>

          <div className="apx-tile-brands-grid">
            {filteredBrands.map((brand, idx) => (
              <a
                key={idx}
                href={brand.href}
                target="_blank"
                rel="noopener noreferrer"
                className="apx-tile-brand-card"
              >
                <div className="apx-tile-brand-thumb">
                  <img
                    src={brand.image}
                    alt={brand.name}
                    loading="lazy"
                    onError={(e) => {
                      if (brand.localFallback && e.target.src !== brand.localFallback) {
                        e.target.src = brand.localFallback;
                      }
                    }}
                  />
                </div>
                <div className="apx-tile-brand-body">
                  <div>
                    <h3 className="apx-tile-brand-name">{brand.name}</h3>
                    <span className="apx-tile-brand-meta">{brand.meta}</span>
                  </div>
                  <ExternalLink size={15} className="apx-tile-brand-icon" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Tile Showroom & Installation Gallery from apexmarbleinc.com/tiles */}
      <section className="apx-about-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">
                <Sparkles size={13} />
                <span>PORCELAIN, CERAMIC & NATURAL STONE TILES</span>
              </span>
              <h2 className="apx-section-title">Tile Applications & Showroom Displays</h2>
            </div>
            <a
              href="/contact"
              className="apx-btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
            >
              <span>Get a Quote</span>
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="apx-materials-grid">
            {tilesPage.galleryImages.map((img, idx) => (
              <article
                key={idx}
                className="apx-material-card apx-clickable-card"
                onClick={() => setLightboxImg(img.url)}
              >
                <div className="apx-card-media">
                  <img src={img.url} alt={img.title} className="apx-card-img" loading="lazy" />
                  <div className="apx-card-hover-overlay">
                    <span>Preview Tile</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>
                <div className="apx-card-info">
                  <h3 className="apx-slab-item-title">{img.title}</h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {lightboxImg && (
        <div className="apx-modal-backdrop" onClick={() => setLightboxImg(null)}>
          <div className="apx-lightbox-only" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="apx-modal-close"
              onClick={() => setLightboxImg(null)}
            >
              <X size={20} />
            </button>
            <img src={lightboxImg} alt="Tile Preview" className="apx-lightbox-full-img" />
          </div>
        </div>
      )}
    </div>
  );
}

// 6. /promotional-tiles Page
export function PromotionalTilesPage({ onNavigate }) {
  // API: GET /api/public/pages/promotional-tiles — Loads promotional tile collections and optional banner media
  const { data: apiData } = useBackendPage('promotional-tiles');
  const { tilesPage } = pagesData;
  const promotionalTilesPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.promotionalTilesPage;
    return {
      ...pagesData.promotionalTilesPage,
      eyebrow: p.eyebrow || pagesData.promotionalTilesPage.eyebrow,
      title: p.title || pagesData.promotionalTilesPage.title,
      subtitle: p.subtitle || pagesData.promotionalTilesPage.subtitle,
      slides: p.slides || [],
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      collections: p.data?.collections?.length
        ? p.data.collections
        : pagesData.promotionalTilesPage.collections
    };
  }, [apiData]);

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={promotionalTilesPage.slides}
        heroVideo={promotionalTilesPage.heroVideo}
        heroDisplayMode={promotionalTilesPage.heroDisplayMode}
        altPrefix="Promotional Tiles"
        videoLabel="Promotional Tiles Video"
      />
      <section className="apx-page-banner">
        <div className="apx-container">
          <span className="apx-eyebrow">
            <Sparkles size={13} />
            <span>{promotionalTilesPage.eyebrow}</span>
          </span>
          <h1 className="apx-page-main-title">{promotionalTilesPage.title}</h1>
          <p className="apx-section-sub">{promotionalTilesPage.subtitle}</p>
        </div>
      </section>

      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-prefab-2col-grid">
            {promotionalTilesPage.collections.map((col, idx) => (
              <article
                key={idx}
                className="apx-material-card apx-clickable-card"
                onClick={() => onNavigate('/contact')}
              >
                <div className="apx-card-media">
                  <span className="apx-card-series">PROMOTIONAL TILE SERIES</span>
                  <img src={col.image} alt={col.alt} className="apx-card-img" loading="lazy" />
                  <div className="apx-card-hover-overlay">
                    <span>Inquire About {col.title} Tiles</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>
                <div className="apx-card-info">
                  <div className="apx-card-heading-row">
                    <h2 className="apx-card-title">{col.title}</h2>
                    <span className="apx-card-status">On Sale</span>
                  </div>
                  <p className="apx-card-desc">{col.description}</p>
                  <div className="apx-card-action">
                    <a
                      href="/contact"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate('/contact');
                      }}
                      className="apx-card-link"
                    >
                      <span>Request Promotional Pricing</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="apx-about-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">AUTHORIZED TILE DISTRIBUTOR</span>
              <h2 className="apx-section-title">Featured Tile Brand Partners</h2>
            </div>
            <a
              href="/tiles"
              className="apx-btn-secondary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tiles');
              }}
            >
              <span>View All Tile Brands</span>
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="apx-tile-brands-grid">
            {tilesPage.brands.slice(0, 6).map((brand, idx) => (
              <a
                key={idx}
                href={brand.href}
                target="_blank"
                rel="noopener noreferrer"
                className="apx-tile-brand-card"
              >
                <div className="apx-tile-brand-thumb">
                  <img
                    src={brand.image}
                    alt={brand.name}
                    loading="lazy"
                    onError={(e) => {
                      if (brand.localFallback && e.target.src !== brand.localFallback) {
                        e.target.src = brand.localFallback;
                      }
                    }}
                  />
                </div>
                <div className="apx-tile-brand-body">
                  <div>
                    <h3 className="apx-tile-brand-name">{brand.name}</h3>
                    <span className="apx-tile-brand-meta">{brand.meta}</span>
                  </div>
                  <ExternalLink size={15} className="apx-tile-brand-icon" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// 7. /flooring Page
export function FlooringPage({ onNavigate }) {
  // API: GET /api/public/pages/flooring — Loads Flooring hero slides/video, plank collections, and partners
  const { data: apiData } = useBackendPage('flooring');
  const flooringPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.flooringPage;
    return {
      ...pagesData.flooringPage,
      eyebrow: p.eyebrow || pagesData.flooringPage.eyebrow,
      title: p.title || pagesData.flooringPage.title,
      slides: p.slides?.length ? p.slides : pagesData.flooringPage.slides,
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      paragraphs: p.paragraphs?.length ? p.paragraphs : pagesData.flooringPage.paragraphs,
      galleryHeading: p.data?.galleryHeading || pagesData.flooringPage.galleryHeading,
      gallerySubheading: p.data?.gallerySubheading || pagesData.flooringPage.gallerySubheading,
      tabs: p.data?.tabs?.length ? p.data.tabs : pagesData.flooringPage.tabs,
      items: p.data?.items?.length ? p.data.items : pagesData.flooringPage.items,
      partners: p.data?.partners?.length ? p.data.partners : pagesData.flooringPage.partners
    };
  }, [apiData]);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const featuredStageRef = useRef(null);
  const touchStartXRef = useRef(0);

  const visibleItems = useMemo(() => {
    if (activeTab === 'all') return flooringPage.items;
    return flooringPage.items.filter((item) => item.category === activeTab);
  }, [flooringPage.items, activeTab]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [activeTab]);

  useEffect(() => {
    if (!isPlaying || visibleItems.length <= 1) return undefined;
    const timer = setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % visibleItems.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isPlaying, selectedIndex, visibleItems.length]);

  const safeIndex =
    visibleItems.length > 0 ? Math.min(selectedIndex, visibleItems.length - 1) : 0;
  const currentItem = visibleItems[safeIndex] || visibleItems[0];

  const getItemImg = (item) => {
    if (!item) return '';
    if (item.swatch) return buildWoodSwatchDataUri(item.swatch);
    return item.image;
  };

  const handleFlooringImgError = (e, item, idx = 0) => {
    const imgEl = e.currentTarget;
    if (
      item?.fallbackImage &&
      !imgEl.dataset.fallbackUsed &&
      imgEl.src !== item.fallbackImage
    ) {
      imgEl.dataset.fallbackUsed = 'true';
      imgEl.src = item.fallbackImage;
      return;
    }
    if (!imgEl.dataset.slideFallbackUsed && flooringPage.slides?.length > 0) {
      imgEl.dataset.slideFallbackUsed = 'true';
      const firstSlide = flooringPage.slides[idx % flooringPage.slides.length];
      imgEl.src = resolveMediaUrl(typeof firstSlide === 'string' ? firstSlide : firstSlide?.url || '');
    }
  };

  const handleSelectPlank = (idx) => {
    setSelectedIndex(idx);
    if (featuredStageRef.current) {
      featuredStageRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  };

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={flooringPage.slides}
        heroVideo={flooringPage.heroVideo}
        heroDisplayMode={flooringPage.heroDisplayMode}
        altPrefix="Hardwood & LVP Flooring"
        videoLabel="Hardwood & LVP Flooring Video"
      />

      <section className="apx-subpage-intro-section">
        <div className="apx-container">
          <div className="apx-subpage-intro-card">
            <span className="apx-eyebrow">
              <Layers size={13} />
              <span>{flooringPage.eyebrow}</span>
            </span>
            <h1 className="apx-section-title">{flooringPage.title}</h1>
            {flooringPage.paragraphs.map((p, idx) => (
              <p key={idx} className="apx-subpage-lead">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Flooring Inspiration Gallery & Showcase Viewer */}
      <section className="apx-catalog-section">
        <div className="apx-container">
          <div className="apx-materials-header">
            <div className="apx-materials-titles">
              <span className="apx-eyebrow">
                <Sparkles size={13} />
                <span>{flooringPage.eyebrow}</span>
              </span>
              <h2 className="apx-section-title">{flooringPage.galleryHeading}</h2>
              <p className="apx-section-sub">{flooringPage.gallerySubheading}</p>
            </div>

            <div className="apx-filter-group" role="tablist">
              {flooringPage.tabs.map((tab) => {
                const count =
                  tab.id === 'all'
                    ? flooringPage.items.length
                    : flooringPage.items.filter((i) => i.category === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={`apx-filter-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Featured Showcase Viewer */}
          {currentItem && (
            <div
              id="featuredStage"
              ref={featuredStageRef}
              className="apx-flooring-stage"
            >
              <div
                className="apx-flooring-stage-media"
                onTouchStart={(e) => {
                  touchStartXRef.current = e.changedTouches[0].screenX;
                }}
                onTouchEnd={(e) => {
                  const diff = e.changedTouches[0].screenX - touchStartXRef.current;
                  if (Math.abs(diff) > 40) {
                    setSelectedIndex((prev) =>
                      diff < 0
                        ? (prev + 1) % visibleItems.length
                        : (prev - 1 + visibleItems.length) % visibleItems.length
                    );
                  }
                }}
              >
                <div
                  key={`prog-${activeTab}-${safeIndex}-${isPlaying}`}
                  className={`apx-flooring-progress ${isPlaying ? 'is-running' : ''}`}
                />
                <img
                  key={`${activeTab}-${safeIndex}-${currentItem.title}`}
                  src={getItemImg(currentItem)}
                  alt={currentItem.fullTitle}
                  className="apx-flooring-stage-img"
                  onError={(e) => handleFlooringImgError(e, currentItem, safeIndex)}
                />
                <button
                  type="button"
                  className="apx-hero-arrow apx-arrow-prev"
                  onClick={() =>
                    setSelectedIndex(
                      (prev) => (prev - 1 + visibleItems.length) % visibleItems.length
                    )
                  }
                  aria-label="Previous Finish"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  className="apx-hero-arrow apx-arrow-next"
                  onClick={() =>
                    setSelectedIndex((prev) => (prev + 1) % visibleItems.length)
                  }
                  aria-label="Next Finish"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="apx-flooring-stage-details">
                <div className="apx-flooring-stage-top">
                  <span className="apx-card-status">{currentItem.badge}</span>
                  <div className="apx-flooring-stage-ctrls">
                    <span className="apx-flooring-counter">
                      {safeIndex + 1} / {visibleItems.length}
                    </span>
                    <button
                      type="button"
                      className="apx-partner-ctrl"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause Slideshow' : 'Play Slideshow'}
                    >
                      {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                  </div>
                </div>

                <div className="apx-flooring-stage-copy">
                  <span className="apx-sku-tag">{currentItem.subtitle}</span>
                  <h3 className="apx-section-title">{currentItem.fullTitle}</h3>
                  <p className="apx-subpage-lead">{currentItem.spec}</p>
                </div>

                <div className="apx-about-actions">
                  <a
                    href="/contact"
                    className="apx-btn-primary"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                  >
                    <span>Request Sample / Quote</span>
                    <ArrowUpRight size={15} />
                  </a>
                  {currentItem.link && currentItem.link.startsWith('http') && (
                    <a
                      href={currentItem.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="apx-btn-secondary"
                    >
                      <span>Manufacturer Specs</span>
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 32-Item Thumbnail Grid */}
          <div className="apx-slab-catalog-grid">
            {visibleItems.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <article
                  key={`${item.title}-${idx}`}
                  className={`apx-slab-item-card apx-flooring-card ${
                    isSelected ? 'is-selected-plank' : ''
                  }`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => handleSelectPlank(idx)}
                >
                  <div className="apx-slab-img-wrap">
                    <span className="apx-slab-badge is-new">{item.badge}</span>
                    {isSelected && (
                      <span className="apx-flooring-viewing-pill">Viewing</span>
                    )}
                    <img
                      src={getItemImg(item)}
                      alt={item.fullTitle}
                      className="apx-slab-img"
                      loading="lazy"
                      onError={(e) => handleFlooringImgError(e, item, idx)}
                    />
                  </div>
                  <div className="apx-slab-item-body">
                    <span className="apx-sku-tag">{item.collection}</span>
                    <h3 className="apx-slab-item-title">{item.title}</h3>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Flooring Partners */}
      <section className="apx-about-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">FEATURED FLOORING PARTNERS</span>
              <h2 className="apx-section-title">
                Hardwood, Luxury Vinyl & Wood-Look Flooring
              </h2>
              <p className="apx-section-sub">
                Select a manufacturer below to browse full plank specifications, color palettes, and room visualizers on their official website.
              </p>
            </div>
          </div>

          <div className="apx-materials-grid">
            {flooringPage.partners.map((partner, idx) => (
              <a
                key={idx}
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="apx-material-card apx-flooring-partner-card"
              >
                <div className="apx-card-info">
                  <div className="apx-card-heading-row">
                    <span className="apx-card-status">{partner.tag}</span>
                    <ExternalLink size={15} className="apx-tile-brand-icon" />
                  </div>
                  <div className="apx-flooring-brand-kicker">{partner.brand}</div>
                  <h3 className="apx-card-title">{partner.title}</h3>
                  <p className="apx-card-desc">{partner.description}</p>
                  <div className="apx-card-action">
                    <span className="apx-card-link">
                      <span>{partner.cta}</span>
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// 8. /gallery Page
export function GalleryPage({ onNavigate }) {
  // API: GET /api/public/pages/gallery — Loads Gallery hero video/slides and all uploaded showroom/project photos
  const { data: apiData } = useBackendPage('gallery');
  const galleryPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.galleryPage;
    return {
      ...pagesData.galleryPage,
      eyebrow: p.eyebrow || pagesData.galleryPage.eyebrow,
      title: p.title || pagesData.galleryPage.title,
      subtitle: p.subtitle || pagesData.galleryPage.subtitle,
      heroVideo: p.heroVideo !== undefined ? p.heroVideo : pagesData.galleryPage.heroVideo,
      heroDisplayMode: p.heroDisplayMode || '',
      slides: p.slides || [],
      images: p.galleryImages?.length
        ? p.galleryImages.map((g) => resolveMediaUrl(typeof g === 'string' ? g : g.url))
        : pagesData.galleryPage.images
    };
  }, [apiData]);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={galleryPage.slides}
        heroVideo={galleryPage.heroVideo}
        heroDisplayMode={galleryPage.heroDisplayMode}
        poster={galleryPage.images?.[0]}
        altPrefix="Apex Marble Gallery"
        videoLabel="Apex Marble Gallery Showcase Video"
      />

      <section className="apx-page-banner">
        <div className="apx-container apx-banner-split">
          <div>
            <span className="apx-eyebrow">
              <Sparkles size={13} />
              <span>{galleryPage.eyebrow}</span>
            </span>
            <h1 className="apx-page-main-title">{galleryPage.title}</h1>
            <p className="apx-section-sub">{galleryPage.subtitle}</p>
          </div>
          <a
            href="/contact"
            className="apx-btn-primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
          >
            <span>Get a Quote</span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-gallery-masonry">
            {galleryPage.images.map((imgUrl, idx) => (
              <div
                key={idx}
                className="apx-gallery-masonry-item"
                onClick={() => setLightboxIdx(idx)}
              >
                <img
                  src={imgUrl}
                  alt={`Apex Marble Installation & Showroom ${idx + 1}`}
                  loading="lazy"
                />
                <div className="apx-card-hover-overlay">
                  <span>View Full Image</span>
                  <ArrowUpRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {lightboxIdx !== null && (
        <div className="apx-modal-backdrop" onClick={() => setLightboxIdx(null)}>
          <div className="apx-lightbox-only" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="apx-modal-close"
              onClick={() => setLightboxIdx(null)}
            >
              <X size={20} />
            </button>
            <img
              src={galleryPage.images[lightboxIdx]}
              alt={`Gallery Preview ${lightboxIdx + 1}`}
              className="apx-lightbox-full-img"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// 9. /about Page
export function AboutPage({ onNavigate }) {
  // API: GET /api/public/pages/about — Loads About copy, showroom photo, and uploaded video or YouTube embed
  const { data: apiData } = useBackendPage('about');
  // API: GET /api/public/site-config — Loads shared showroom stats bar
  const { aboutSection } = useSiteConfig();
  const aboutPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.aboutPage;
    return {
      ...pagesData.aboutPage,
      eyebrow: p.eyebrow || pagesData.aboutPage.eyebrow,
      title: p.title || pagesData.aboutPage.title,
      paragraphs: p.paragraphs?.length ? p.paragraphs : pagesData.aboutPage.paragraphs,
      slides: p.slides || [],
      heroVideo: p.heroVideo || '',
      videoEmbedUrl: p.videoEmbedUrl !== undefined ? p.videoEmbedUrl : pagesData.aboutPage.videoEmbedUrl,
      showroomImage: resolveMediaUrl(p.featureImage || pagesData.aboutPage.showroomImage),
      remoteShowroomImage: p.data?.remoteShowroomImage || pagesData.aboutPage.remoteShowroomImage,
      showroomBox: p.data?.showroomBox || pagesData.aboutPage.showroomBox,
      highlightsTitle: p.data?.highlightsTitle || pagesData.aboutPage.highlightsTitle,
      highlightsIntro: p.data?.highlightsIntro || pagesData.aboutPage.highlightsIntro,
      projectTypesHeading: p.data?.projectTypesHeading || pagesData.aboutPage.projectTypesHeading,
      projectTypes: p.data?.projectTypes?.length ? p.data.projectTypes : pagesData.aboutPage.projectTypes,
      whyChooseHeading: p.data?.whyChooseHeading || pagesData.aboutPage.whyChooseHeading,
      whyChooseList: p.data?.whyChooseList?.length ? p.data.whyChooseList : pagesData.aboutPage.whyChooseList,
      closingText: p.data?.closingText || pagesData.aboutPage.closingText
    };
  }, [apiData]);

  return (
    <div className="apx-page-wrap">
      {aboutPage.slides?.length > 0 && (
        <PageHeroMedia
          slides={aboutPage.slides}
          heroDisplayMode="slider"
          altPrefix="About Apex Marble"
        />
      )}
      <section className="apx-page-banner">
        <div className="apx-container">
          <span className="apx-eyebrow">
            <Award size={13} />
            <span>{aboutPage.eyebrow}</span>
          </span>
          <h1 className="apx-page-main-title">{aboutPage.title}</h1>
        </div>
      </section>

      <section className="apx-about-section">
        <div className="apx-container">
          <div className="apx-about-grid">
            <div className="apx-about-copy-col">
              {aboutPage.paragraphs.map((p, idx) => (
                <p key={idx} className="apx-about-body">
                  {p}
                </p>
              ))}

              <div className="apx-subpage-meta-box">
                <h3 className="apx-card-title">{aboutPage.showroomBox.heading}</h3>
                <p className="apx-card-desc" style={{ marginBottom: 0 }}>
                  {aboutPage.showroomBox.text}
                </p>
              </div>

              <div className="apx-about-actions" style={{ marginTop: '1.75rem' }}>
                <a
                  href="/contact"
                  className="apx-btn-primary"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                >
                  <span>Schedule Showroom Visit</span>
                  <ArrowUpRight size={15} />
                </a>
                <a
                  href="/slabs"
                  className="apx-btn-secondary"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/slabs');
                  }}
                >
                  <span>Browse Slab Inventory</span>
                </a>
              </div>
            </div>

            <div className="apx-about-media-col">
              <div className="apx-about-frame" style={{ marginBottom: '1.5rem' }}>
                <img
                  src={aboutPage.showroomImage}
                  alt="Apex Marble San Jose Showroom"
                  className="apx-about-img"
                  onError={(e) => {
                    if (e.target.src !== aboutPage.remoteShowroomImage) {
                      e.target.src = aboutPage.remoteShowroomImage;
                    }
                  }}
                />
              </div>

              {(aboutPage.heroVideo || aboutPage.videoEmbedUrl) && (
                <div className="apx-video-frame">
                  {aboutPage.heroVideo ? (
                    <video
                      key={aboutPage.heroVideo}
                      src={resolveMediaUrl(aboutPage.heroVideo)}
                      controls
                      playsInline
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <iframe
                      src={aboutPage.videoEmbedUrl}
                      title="Apex Marble Showroom Tour"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="apx-stats-grid">
            {aboutSection.stats.map((stat, idx) => (
              <div key={idx} className="apx-stat-box">
                <span className="apx-stat-val">{stat.value}</span>
                <span className="apx-stat-lbl">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Apex Marble Highlights Section from apexmarbleinc.com/about */}
      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-subpage-intro-card">
            <h2 className="apx-section-title">{aboutPage.highlightsTitle}</h2>
            <p className="apx-subpage-lead">{aboutPage.highlightsIntro}</p>

            <div className="apx-about-highlights-grid">
              <div className="apx-highlight-box">
                <h3 className="apx-card-title">{aboutPage.projectTypesHeading}</h3>
                <ul className="apx-highlight-list">
                  {aboutPage.projectTypes.map((pt, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} className="apx-check-icon" />
                      <div>
                        <strong>{pt.title}</strong> — {pt.desc}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="apx-highlight-box">
                <h3 className="apx-card-title">{aboutPage.whyChooseHeading}</h3>
                <ul className="apx-highlight-list">
                  {aboutPage.whyChooseList.map((wc, idx) => (
                    <li key={idx}>
                      <Check size={16} className="apx-check-icon" />
                      <div>
                        <strong>{wc.title}</strong> — {wc.desc}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="apx-about-closing-banner">{aboutPage.closingText}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// 10. /faq Page
export function FaqPage({ onNavigate }) {
  // API: GET /api/public/pages/faq — Loads FAQ categories and Q&A content from MongoDB
  const { data: apiData } = useBackendPage('faq');
  const faqPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.faqPage;
    return {
      ...pagesData.faqPage,
      eyebrow: p.eyebrow || pagesData.faqPage.eyebrow,
      title: p.title || pagesData.faqPage.title,
      subtitle: p.subtitle || pagesData.faqPage.subtitle,
      categories: p.data?.categories?.length ? p.data.categories : pagesData.faqPage.categories
    };
  }, [apiData]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = useMemo(() => {
    return faqPage.categories
      .filter((c) => activeCategory === 'All' || c.category === activeCategory)
      .map((c) => ({
        ...c,
        items: c.items.filter((item) => {
          if (!searchQuery.trim()) return true;
          const q = searchQuery.toLowerCase();
          return (
            item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
          );
        })
      }))
      .filter((c) => c.items.length > 0);
  }, [faqPage.categories, activeCategory, searchQuery]);

  return (
    <div className="apx-page-wrap">
      <section className="apx-page-banner">
        <div className="apx-container">
          <span className="apx-eyebrow">
            <HelpCircle size={13} />
            <span>{faqPage.eyebrow}</span>
          </span>
          <h1 className="apx-page-main-title">{faqPage.title}</h1>
          <p className="apx-section-sub">{faqPage.subtitle}</p>
        </div>
      </section>

      <section className="apx-catalog-section">
        <div className="apx-container">
          <div className="apx-catalog-toolbar">
            <div className="apx-search-input-wrap">
              <Search size={16} className="apx-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stone care, heat resistance, sealing, outdoor use..."
                className="apx-search-input"
              />
            </div>

            <div className="apx-filter-group" role="tablist">
              <button
                type="button"
                className={`apx-filter-btn ${activeCategory === 'All' ? 'is-active' : ''}`}
                onClick={() => setActiveCategory('All')}
              >
                All Topics
              </button>
              {faqPage.categories.map((cat) => (
                <button
                  key={cat.category}
                  type="button"
                  className={`apx-filter-btn ${
                    activeCategory === cat.category ? 'is-active' : ''
                  }`}
                  onClick={() => setActiveCategory(cat.category)}
                >
                  {cat.category}
                </button>
              ))}
            </div>
          </div>

          {filteredCategories.map((cat) => (
            <div key={cat.category} className="apx-faq-category-block">
              <h2 className="apx-faq-category-title">{cat.category}</h2>
              <div className="apx-faq-grid">
                {cat.items.map((item, idx) => (
                  <article key={idx} className="apx-faq-card">
                    <h3 className="apx-faq-q">{item.q}</h3>
                    <p className="apx-faq-a">{item.a}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}

          <div className="apx-faq-cta-box">
            <div>
              <h3>Have a specific question about your project or slab selection?</h3>
              <p>Our San Jose stone specialists are happy to guide you through material specs and fabrication.</p>
            </div>
            <a
              href="/contact"
              className="apx-btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
            >
              <span>Contact Our Showroom</span>
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

// 11. /contact Page
export function ContactPage() {
  // API: GET /api/public/pages/contact — Loads Contact showroom slides, feature photo, info cards, and Google reviews
  const { data: apiData } = useBackendPage('contact');
  const { company } = useSiteConfig();
  const contactPage = useMemo(() => {
    const p = apiData?.page;
    if (!p) return pagesData.contactPage;
    return {
      ...pagesData.contactPage,
      eyebrow: p.eyebrow || pagesData.contactPage.eyebrow,
      title: p.title || pagesData.contactPage.title,
      subtitle: p.subtitle || pagesData.contactPage.subtitle,
      slides: p.slides?.length ? p.slides : pagesData.contactPage.slides,
      heroVideo: p.heroVideo || '',
      heroDisplayMode: p.heroDisplayMode || '',
      featureImage: resolveMediaUrl(p.featureImage || pagesData.contactPage.featureImage),
      quoteHeading: p.data?.quoteHeading || pagesData.contactPage.quoteHeading,
      quoteSubheading: p.data?.quoteSubheading || pagesData.contactPage.quoteSubheading,
      quoteDescription: p.data?.quoteDescription || pagesData.contactPage.quoteDescription,
      infoCards: p.data?.infoCards?.length ? p.data.infoCards : pagesData.contactPage.infoCards,
      testimonials: p.data?.testimonials?.items?.length ? p.data.testimonials : pagesData.contactPage.testimonials,
      newsletter: p.data?.newsletter?.heading ? p.data.newsletter : pagesData.contactPage.newsletter
    };
  }, [apiData]);
  const [formState, setFormState] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="apx-page-wrap">
      <PageHeroMedia
        slides={contactPage.slides}
        heroVideo={contactPage.heroVideo}
        heroDisplayMode={contactPage.heroDisplayMode}
        altPrefix="Apex Marble San Jose Showroom"
        videoLabel="Apex Marble Showroom Video"
      />

      {/* 4 Contact Info Cards ("Let's Build Something Exceptional") */}
      <section className="apx-subpage-intro-section">
        <div className="apx-container">
          <div className="apx-contact-header-center">
            <span className="apx-eyebrow">
              <MapPin size={13} />
              <span>{contactPage.eyebrow}</span>
            </span>
            <h1 className="apx-section-title">{contactPage.title}</h1>
            <p className="apx-section-sub">{contactPage.subtitle}</p>
          </div>

          <div className="apx-contact-cards-grid">
            {contactPage.infoCards.map((card, idx) => (
              <div key={idx} className="apx-contact-info-card">
                <div className="apx-contact-icon-badge">
                  {card.type === 'location' && <MapPin size={20} />}
                  {card.type === 'phone' && <Phone size={20} />}
                  {card.type === 'email' && <Mail size={20} />}
                  {card.type === 'hours' && <Clock size={20} />}
                </div>
                <h3 className="apx-contact-card-title">{card.title}</h3>
                <div className="apx-contact-card-lines">
                  {card.lines.map((line, lIdx) =>
                    card.href ? (
                      <a
                        key={lIdx}
                        href={card.href}
                        target={card.type === 'location' ? '_blank' : undefined}
                        rel={card.type === 'location' ? 'noopener noreferrer' : undefined}
                      >
                        {line}
                      </a>
                    ) : (
                      <p key={lIdx}>{line}</p>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GET A QUOTE Form & Showroom Visual */}
      <section id="quote" className="apx-about-section">
        <div className="apx-container">
          <div className="apx-about-grid">
            <div className="apx-about-copy-col">
              <span className="apx-eyebrow">{contactPage.quoteSubheading}</span>
              <h2 className="apx-section-title">{contactPage.quoteHeading}</h2>
              <p className="apx-about-body">{contactPage.quoteDescription}</p>

              {submitted ? (
                <div className="apx-form-success">
                  <CheckCircle2 size={24} />
                  <div>
                    <strong>Thank you for contacting Apex Marble Inc.!</strong>
                    <p>
                      Our San Jose showroom team has received your inquiry and will respond promptly. For immediate assistance, call us at {company.phone}.
                    </p>
                  </div>
                </div>
              ) : (
                <form className="apx-quote-form" onSubmit={handleFormSubmit}>
                  <div className="apx-form-row-2col">
                    <div className="apx-form-field">
                      <label>Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Your name"
                        value={formState.firstName}
                        onChange={(e) =>
                          setFormState({ ...formState, firstName: e.target.value })
                        }
                      />
                    </div>
                    <div className="apx-form-field">
                      <label>Last name</label>
                      <input
                        type="text"
                        placeholder="Your last name"
                        value={formState.lastName}
                        onChange={(e) =>
                          setFormState({ ...formState, lastName: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="apx-form-row-2col">
                    <div className="apx-form-field">
                      <label>Telephone number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="Your Telephone number"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState({ ...formState, phone: e.target.value })
                        }
                      />
                    </div>
                    <div className="apx-form-field">
                      <label>Your email *</label>
                      <input
                        type="email"
                        required
                        placeholder="Your email address"
                        value={formState.email}
                        onChange={(e) =>
                          setFormState({ ...formState, email: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="apx-form-field">
                    <label>Message *</label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Enter your message (e.g., slab variety, project dimensions, or showroom visit request)"
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                    />
                  </div>

                  <button type="submit" className="apx-btn-primary">
                    <span>Submit Quote Request</span>
                    <ArrowUpRight size={15} />
                  </button>
                </form>
              )}
            </div>

            <div className="apx-about-media-col">
              <div className="apx-about-frame">
                <img
                  src={contactPage.featureImage}
                  alt="Apex Marble San Jose Slab Warehouse"
                  className="apx-about-img"
                  onError={(e) => {
                    e.target.src = '/images/about-showroom.jpg';
                  }}
                />
              </div>

              {/* Newsletter Box from apexmarbleinc.com/contact */}
              <div className="apx-newsletter-card">
                <h3>{contactPage.newsletter.heading}</h3>
                <p>{contactPage.newsletter.subheading}</p>
                {newsletterSent ? (
                  <p className="apx-newsletter-confirm">
                    Thank you for subscribing to Apex Marble updates!
                  </p>
                ) : (
                  <form
                    className="apx-newsletter-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setNewsletterSent(true);
                    }}
                  >
                    <input
                      type="email"
                      required
                      placeholder="Your email address"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                    />
                    <button type="submit" className="apx-btn-primary">
                      Subscribe
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Reviews Section from apexmarbleinc.com/contact */}
      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-contact-header-center">
            <span className="apx-eyebrow">
              <Star size={13} />
              <span>{contactPage.testimonials.eyebrow}</span>
            </span>
            <h2 className="apx-section-title">{contactPage.testimonials.heading}</h2>
            <p className="apx-section-sub">{contactPage.testimonials.subheading}</p>
          </div>

          <div className="apx-prefab-2col-grid">
            {contactPage.testimonials.items.map((rev, idx) => (
              <article key={idx} className="apx-testimonial-card">
                <div className="apx-testimonial-top">
                  <span className="apx-testimonial-stars">★★★★★</span>
                  <span className="apx-card-status">{rev.tag}</span>
                </div>
                <p className="apx-testimonial-quote">{rev.quote}</p>
                <div className="apx-testimonial-author">
                  <strong>{rev.author}</strong>
                  <span>{rev.meta}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// 12. /store Page
export function StorePage({ onNavigate }) {
  // API: GET /api/public/pages/store — Loads Store highlights and featured MongoDB materials
  const { data: storeApiData } = useBackendPage('store');
  // API: GET /api/public/pages/showerpanels — Loads featured ShowerPanel items from MongoDB
  const { data: showerApiData } = useBackendPage('showerpanels');
  const storePage = useMemo(() => {
    const p = storeApiData?.page;
    if (!p) return pagesData.storePage;
    return {
      ...pagesData.storePage,
      eyebrow: p.eyebrow || pagesData.storePage.eyebrow,
      title: p.title || pagesData.storePage.title,
      subtitle: p.subtitle || pagesData.storePage.subtitle,
      highlights: p.data?.highlights?.length ? p.data.highlights : pagesData.storePage.highlights
    };
  }, [storeApiData]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const featuredStoreItems = useMemo(() => {
    return (storeApiData?.materials || []).slice(0, 12);
  }, [storeApiData]);

  const storeShowerPanels = useMemo(() => {
    const rows = showerApiData?.items || [];
    if (rows.length === 0) return pagesData.showerPanelsPage.items.slice(0, 4);
    return rows.slice(0, 4).map((p) => ({
      ...p,
      image: resolveMediaUrl(p.image),
      fallbackImage: resolveMediaUrl(p.fallbackImage)
    }));
  }, [showerApiData]);

  return (
    <div className="apx-page-wrap">
      <section className="apx-page-banner">
        <div className="apx-container">
          <span className="apx-eyebrow">
            <Sparkles size={13} />
            <span>{storePage.eyebrow}</span>
          </span>
          <h1 className="apx-page-main-title">{storePage.title}</h1>
          <p className="apx-section-sub">{storePage.subtitle}</p>
        </div>
      </section>

      {/* 4 Product Highlight Cards */}
      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-prefab-2col-grid">
            {storePage.highlights.map((item, idx) => (
              <article
                key={idx}
                className="apx-material-card apx-clickable-card"
                onClick={() => onNavigate(item.href)}
              >
                <div className="apx-card-media">
                  <span className="apx-card-series">{item.subtitle}</span>
                  <img src={item.image} alt={item.title} className="apx-card-img" loading="lazy" />
                  <div className="apx-card-hover-overlay">
                    <span>Explore {item.title}</span>
                    <ArrowUpRight size={14} />
                  </div>
                </div>
                <div className="apx-card-info">
                  <h2 className="apx-card-title">{item.title}</h2>
                  <p className="apx-card-desc">{item.description}</p>
                  <div className="apx-card-action">
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate(item.href);
                      }}
                      className="apx-card-link"
                    >
                      <span>View Collection</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Promotional & Pre-Fab Store Inventory */}
      <section className="apx-about-section">
        <div className="apx-container">
          <div className="apx-catalog-header">
            <div>
              <span className="apx-eyebrow">IN-STOCK SPECIALS & PREFAB KITS</span>
              <h2 className="apx-section-title">Featured Store Inventory</h2>
            </div>
            <a
              href="/promotional-slabs"
              className="apx-btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/promotional-slabs');
              }}
            >
              <span>View All Promotional Slabs</span>
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="apx-slab-catalog-grid">
            {featuredStoreItems.map((item) => (
              <article
                key={item.id}
                className="apx-slab-item-card"
                onClick={() =>
                  onNavigate(`/product-view?id=${encodeURIComponent(item.id)}`)
                }
              >
                <div className="apx-slab-img-wrap">
                  {item.discount && (
                    <span className="apx-slab-badge is-promo">{item.discount} OFF</span>
                  )}
                  <img
                    src={item.image}
                    alt={item.title}
                    className="apx-slab-img"
                    loading="lazy"
                    onError={(e) => {
                      if (item.fallbackImage && e.target.src !== item.fallbackImage) {
                        e.target.src = item.fallbackImage;
                      }
                    }}
                  />
                </div>
                <div className="apx-slab-item-body">
                  <h3 className="apx-slab-item-title">{item.title}</h3>
                </div>
              </article>
            ))}
          </div>

          {/* Featured Shower Panels Pricing Preview */}
          <div className="apx-catalog-header" style={{ marginTop: '3.5rem' }}>
            <div>
              <span className="apx-eyebrow">DIRECT PACKAGE PRICING</span>
              <h3 className="apx-section-title">Prefab Porcelain Shower Panels ($495 / 2 Boxes)</h3>
            </div>
            <a
              href="/showerpanels"
              className="apx-btn-secondary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/showerpanels');
              }}
            >
              <span>View All Shower Panels</span>
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="apx-slab-catalog-grid">
            {storeShowerPanels.map((sp) => (
              <article
                key={sp.sku}
                className="apx-slab-item-card"
                onClick={() => onNavigate('/showerpanels')}
              >
                <div className="apx-slab-img-wrap">
                  <span className="apx-slab-badge is-promo">{sp.badge}</span>
                  <img
                    src={sp.image}
                    alt={sp.name}
                    className="apx-slab-img"
                    loading="lazy"
                    onError={(e) => {
                      if (sp.fallbackImage && e.target.src !== sp.fallbackImage) {
                        e.target.src = sp.fallbackImage;
                      }
                    }}
                  />
                </div>
                <div className="apx-slab-item-body">
                  <span className="apx-sku-tag">{sp.sku}</span>
                  <h3 className="apx-slab-item-title">{sp.name}</h3>
                  <div className="apx-slab-item-meta">
                    {sp.salePrice ? (
                      <span>Sale: {sp.salePrice} (2 Boxes)</span>
                    ) : (
                      <span>{sp.status}</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Store Testimonial & FAQs */}
      <section className="apx-materials-section">
        <div className="apx-container">
          <div className="apx-faq-grid">
            {storePage.faqs.map((f, idx) => (
              <article key={idx} className="apx-faq-card">
                <h3 className="apx-faq-q">{f.q}</h3>
                <p className="apx-faq-a">{f.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}

