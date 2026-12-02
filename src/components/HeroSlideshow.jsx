import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useGoogleSheetInventory,
  PLACEHOLDER_SLAB_IMAGE
} from '../utils/googleSheetInventory';

const AUTO_SLIDE_DELAY_MS = 3800;

// Placeholder Drive IDs used for slabs without uploaded photos yet
const PLACEHOLDER_IMAGE_IDS = [
  '1VwlH1JjvrKOioyrJnDPmou2EaxHW_qZZ',
  '16s6p_c1tB2N24_q9n3nJ-p_V7p_k1N6O'
];

// Curated flagship Apex slabs from the live Google Sheet / inventoryData.json backup
const FEATURED_HERO_SLABS = [
  'Taj Mahal',
  'Antares',
  'Calacatta Macchia Vecchia "Classic"',
  'Bianco Lasa',
  'Amazzonite Granite',
  'Bianco Macauba Lux',
  'Agata Bianco',
  'Onice Raffaello',
  'Calacatta Tasmania',
  'Bergen Dekton'
];

function isRealDatasetImage(url) {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return false;
  if (url === PLACEHOLDER_SLAB_IMAGE) return false;
  return !PLACEHOLDER_IMAGE_IDS.some((id) => url.includes(id));
}

function toHeroHighRes(url) {
  if (!url) return '';
  return url.replace(/=w\d+$/, '=w1600');
}

export default function HeroSlideshow() {
  const { inventory } = useGoogleSheetInventory();
  const [currentIndex, setCurrentIndex] = useState(0);

  const heroSlides = useMemo(() => {
    const validItems = (inventory || []).filter((item) =>
      isRealDatasetImage(item.image)
    );
    const chosen = [];
    const seenUrls = new Set();

    const addItem = (item) => {
      if (!item || !isRealDatasetImage(item.image)) return;
      if (seenUrls.has(item.image)) return;
      seenUrls.add(item.image);
      chosen.push({
        id: item.id,
        url: toHeroHighRes(item.image),
        fallbackUrl: item.fallbackImage || item.image,
        alt: `${item.title} — ${item.material || 'Apex Marble'}`,
        title: item.title
      });
    };

    // 1. Prioritize flagship slabs across Quartzite, Marble, Granite, Quartz, Porcelain, Onyx, Pre-Fab & Dekton
    for (const featuredTitle of FEATURED_HERO_SLABS) {
      const match = validItems.find(
        (item) => (item.title || '').toLowerCase() === featuredTitle.toLowerCase()
      );
      if (match) addItem(match);
    }

    // 2. Fill up to 10 slides from other valid Apex dataset entries if needed
    for (const item of validItems) {
      if (chosen.length >= 10) break;
      addItem(item);
    }

    return chosen;
  }, [inventory]);

  const totalSlides = heroSlides.length;
  const safeIndex = totalSlides > 0 ? currentIndex % totalSlides : 0;

  const nextSlide = () => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  useEffect(() => {
    if (totalSlides <= 1) return undefined;

    const timerId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, AUTO_SLIDE_DELAY_MS);

    return () => clearInterval(timerId);
  }, [safeIndex, totalSlides]);

  if (totalSlides === 0) return null;

  return (
    <section
      id="hero-slideshow-section"
      className="apx-hero-section"
    >
      <div className="apx-hero-stage">
        {/* Authentic Apex Dataset Slab Slides */}
        {heroSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`apx-hero-slide ${idx === safeIndex ? 'is-active' : ''}`}
            aria-hidden={idx !== safeIndex}
          >
            <img
              src={slide.url}
              alt={slide.alt || slide.title}
              className="apx-hero-img"
              loading={idx === 0 ? 'eager' : 'lazy'}
              onError={(e) => {
                if (slide.fallbackUrl && e.target.src !== slide.fallbackUrl) {
                  e.target.src = slide.fallbackUrl;
                }
              }}
            />
            {/* Soft Warm Charcoal Scrim (Zero pure black, Zero blue/green) */}
            <div className="apx-hero-scrim" />
          </div>
        ))}

        {/* Minimalist Slide Navigation Arrows */}
        <div className="apx-container apx-hero-content-wrap">
          <button
            type="button"
            className="apx-hero-arrow apx-arrow-prev"
            onClick={prevSlide}
            aria-label="Previous Stone Slide"
          >
            <ChevronLeft size={24} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="apx-hero-arrow apx-arrow-next"
            onClick={nextSlide}
            aria-label="Next Stone Slide"
          >
            <ChevronRight size={24} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
}
