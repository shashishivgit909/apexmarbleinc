/**
 * ============================================================================
 * Apex Marble Main Website — Public Backend API Client & React Hooks
 * ============================================================================
 * All storefront data requests flow through `fetchJson()` below using the single
 * centralized Base URL from `src/config/apiConfig.js`.
 *
 * To point the entire website at a deployed backend server, change ONLY:
 *   - `VITE_API_BASE_URL` in the root `.env` file (recommended), OR
 *   - `DEFAULT_API_BASE_URL` in `src/config/apiConfig.js`
 *
 * Public Backend Endpoints Consumed:
 *   1. GET /api/public/site-config       -> Home hero slides/video & global sections
 *   2. GET /api/public/pages/:slug       -> Page slides, videos, galleries, copy & MongoDB materials
 *   3. GET /api/public/materials/:id     -> Single slab specs + prev/next navigation
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import { websiteData } from '../data/websiteData';
import { API_BASE_URL, buildApiUrl, resolveMediaUrl } from '../config/apiConfig';

export { API_BASE_URL, buildApiUrl, resolveMediaUrl };

/**
 * Shared public JSON fetch helper.
 * Automatically prefixes `endpoint` with the centralized `API_BASE_URL`.
 */
async function fetchJson(endpoint) {
  const res = await fetch(buildApiUrl(endpoint), {
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const err = new Error(errBody.error || `API request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

let cachedSiteConfig = null;
let siteConfigPromise = null;

/**
 * GET /api/public/site-config
 * Fetches global website settings and Home page media/sections from MongoDB
 * (`heroSlides`, `heroVideo`, `aboutSection`, `materialsSection`, `timelessSection`,
 * `partnersSection`, `footerSection`, `company`, `navigation`).
 * Falls back to static `websiteData` only if the backend server is unreachable.
 */
export async function fetchSiteConfig(force = false) {
  if (!force && cachedSiteConfig) return cachedSiteConfig;
  if (!force && siteConfigPromise) return siteConfigPromise;

  siteConfigPromise = fetchJson('/api/public/site-config')
    .then((data) => {
      cachedSiteConfig = {
        ...websiteData,
        ...data,
        company: { ...websiteData.company, ...(data.company || {}) },
        aboutSection: { ...websiteData.aboutSection, ...(data.aboutSection || {}) },
        materialsSection: { ...websiteData.materialsSection, ...(data.materialsSection || {}) },
        timelessSection: { ...websiteData.timelessSection, ...(data.timelessSection || {}) },
        partnersSection: { ...websiteData.partnersSection, ...(data.partnersSection || {}) },
        footerSection: { ...websiteData.footerSection, ...(data.footerSection || {}) },
        heroSlides:
          Array.isArray(data.heroSlides) && data.heroSlides.length > 0
            ? data.heroSlides
            : websiteData.heroSlides,
        heroVideo: data.heroVideo || '',
        heroDisplayMode: data.heroDisplayMode || ''
      };
      return cachedSiteConfig;
    })
    .catch(() => cachedSiteConfig || websiteData)
    .finally(() => {
      siteConfigPromise = null;
    });

  return siteConfigPromise;
}

/**
 * React Hook — consumes `GET /api/public/site-config`.
 * Automatically revalidates on window focus so updates made in the Admin Dashboard
 * (such as new Home slider photos or uploaded videos) appear immediately.
 * Used in: `HeroSlideshow.jsx`, `AboutSection.jsx`, `MaterialsShowcase.jsx`,
 *          `TimelessElegance.jsx`, `BrandPartners.jsx`, `AboutPage`.
 */
export function useSiteConfig() {
  const [siteConfig, setSiteConfig] = useState(() => cachedSiteConfig || websiteData);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      fetchSiteConfig(force).then((cfg) => {
        if (active && cfg) setSiteConfig(cfg);
      });
    };
    load(false);
    const onFocus = () => load(true);
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return siteConfig;
}

/**
 * GET /api/public/pages/:slug
 * Fetches the complete payload for a specific website page from MongoDB:
 *   - `page`: slides, heroVideo, videoEmbedUrl, galleryImages, featureImage, copy
 *   - `materials` & `facets`: MongoDB stone inventory (on slab, countertop, showerpanel, store pages)
 * Example slugs: 'slabs', 'quartzite-slabs', 'quartz-slabs', 'tiles', 'gallery', 'about', 'contact'
 */
export async function fetchPageData(slug, params = {}) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') {
      query.set(k, String(v));
    }
  });
  const qs = query.toString();
  return fetchJson(`/api/public/pages/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`);
}

/**
 * React Hook — consumes `GET /api/public/pages/:slug`.
 * Loads live page configuration, uploaded slider images/videos/galleries, and
 * MongoDB materials for any routed page; refreshes automatically on tab focus.
 * Used in: All page views inside `src/components/PageViews.jsx`.
 */
export function useBackendPage(slug, paramsKey = '') {
  const [state, setState] = useState({
    data: null,
    loading: Boolean(slug),
    error: ''
  });

  useEffect(() => {
    if (!slug) return undefined;
    let active = true;

    const load = async () => {
      setState((prev) => ({ ...prev, loading: !prev.data, error: '' }));
      try {
        const res = await fetchPageData(slug);
        if (active) {
          setState({ data: res, loading: false, error: '' });
        }
      } catch (err) {
        if (active) {
          setState((prev) => ({
            data: prev.data,
            loading: false,
            error: err.message || 'Failed to load page data.'
          }));
        }
      }
    };

    load();
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
    };
  }, [slug, paramsKey]);

  return state;
}

/**
 * GET /api/public/materials/:id?from=<collectionSlug>
 * Fetches one stone/slab specification record plus its resolved category and
 * previous/next sibling slabs from MongoDB.
 */
export async function fetchMaterialDetail(id, fromParam = '') {
  const qs = fromParam ? `?from=${encodeURIComponent(fromParam)}` : '';
  return fetchJson(`/api/public/materials/${encodeURIComponent(id)}${qs}`);
}

/**
 * React Hook — consumes `GET /api/public/materials/:id?from=<collectionSlug>`.
 * Used in: `/product-view` (`ProductViewPage` in `src/components/PageViews.jsx`).
 */
export function useBackendMaterialDetail(id, fromParam = '') {
  const [state, setState] = useState({
    product: null,
    category: null,
    prevProduct: null,
    nextProduct: null,
    loading: Boolean(id),
    error: ''
  });

  useEffect(() => {
    if (!id) {
      setState({
        product: null,
        category: null,
        prevProduct: null,
        nextProduct: null,
        loading: false,
        error: ''
      });
      return undefined;
    }

    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: '' }));

    fetchMaterialDetail(id, fromParam)
      .then((res) => {
        if (active) {
          setState({
            product: res.item || null,
            category: res.category || null,
            prevProduct: res.prevProduct || null,
            nextProduct: res.nextProduct || null,
            loading: false,
            error: ''
          });
        }
      })
      .catch((err) => {
        if (active) {
          setState({
            product: null,
            category: null,
            prevProduct: null,
            nextProduct: null,
            loading: false,
            error: err.message || 'Material not found.'
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id, fromParam]);

  return state;
}
