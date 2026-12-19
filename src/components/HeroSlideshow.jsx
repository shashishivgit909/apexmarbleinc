import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { resolveMediaUrl, useSiteConfig } from '../services/backendApi';

const AUTO_SLIDE_DELAY_MS = 3800;

/**
 * Resolves which media mode to display for the Hero section:
 * - 'slider': Image slides only (hides uploaded video while keeping it saved)
 * - 'video':  Looping video banner only (hides slider images while keeping them saved)
 * - 'mixed':  Video plays as Slide 1, followed by all slider images
 * Default when no explicit mode is set: 'mixed' if both video & slides exist.
 */
function resolveHeroMode(explicitMode, hasVideo, hasSlides) {
  if (explicitMode === 'slider' && hasSlides) return 'slider';
  if (explicitMode === 'video' && hasVideo) return 'video';
  if (explicitMode === 'mixed' && hasVideo && hasSlides) return 'mixed';
  if (hasVideo && hasSlides) return 'mixed';
  if (hasVideo) return 'video';
  return 'slider';
}

export default function HeroSlideshow() {
  // API: GET /api/public/site-config — Loads Home hero slider images, optional uploaded video, and heroDisplayMode
  const siteConfig = useSiteConfig();
  const heroSlides = siteConfig.heroSlides || [];
  const heroVideo = siteConfig.heroVideo || '';
  const explicitMode = siteConfig.heroDisplayMode || '';

  const mode = resolveHeroMode(explicitMode, Boolean(heroVideo), heroSlides.length > 0);

  // Build the unified list of hero items based on active display mode
  const mediaItems = useMemo(() => {
    const imgItems = heroSlides.map((slide, idx) => ({
      id: slide.id || `${slide.url}-${idx}`,
      type: 'image',
      url: resolveMediaUrl(slide.url),
      alt: slide.alt || slide.title || `Apex Marble Slide ${idx + 1}`,
      isBanner: idx === 0
    }));

    if (mode === 'video' && heroVideo) {
      return [
        {
          id: 'hero-video',
          type: 'video',
          url: resolveMediaUrl(heroVideo),
          poster: imgItems[0]?.url || undefined,
          alt: 'Apex Marble Hero Showcase Video'
        }
      ];
    }

    if (mode === 'mixed' && heroVideo) {
      return [
        {
          id: 'hero-video',
          type: 'video',
          url: resolveMediaUrl(heroVideo),
          poster: imgItems[0]?.url || undefined,
          alt: 'Apex Marble Hero Showcase Video'
        },
        ...imgItems
      ];
    }

    return imgItems;
  }, [heroSlides, heroVideo, mode]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [videoPaused, setVideoPaused] = useState(false);
  const videoRef = useRef(null);

  const totalSlides = mediaItems.length;
  const activeItem = mediaItems[currentIndex] || mediaItems[0];

  useEffect(() => {
    if (currentIndex >= totalSlides && totalSlides > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, totalSlides]);

  const nextSlide = () => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    if (totalSlides <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  // Auto-advance timer for image slides (video slides advance when playback ends)
  useEffect(() => {
    if (totalSlides <= 1 || activeItem?.type === 'video') return undefined;

    const timerId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, AUTO_SLIDE_DELAY_MS);

    return () => clearInterval(timerId);
  }, [currentIndex, totalSlides, activeItem?.type]);

  // Play video when its slide is active; pause & rewind when switching away
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (activeItem?.type === 'video') {
      vid.muted = true;
      if (!videoPaused) {
        vid.currentTime = 0;
        const p = vid.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } else {
      vid.pause();
    }
  }, [activeItem?.type, activeItem?.url, videoPaused]);

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setVideoPaused(false);
    } else {
      vid.pause();
      setVideoPaused(true);
    }
  };

  if (totalSlides === 0) return null;

  return (
    <section id="hero-slideshow-section" className="apx-hero-section">
      <div className="apx-hero-stage">
        {mediaItems.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={item.id}
              className={`apx-hero-slide ${item.isBanner ? 'is-banner-slide' : ''} ${
                isActive ? 'is-active' : ''
              }`}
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
                  loop={totalSlides === 1}
                  playsInline
                  preload="auto"
                  aria-label={item.alt}
                  onEnded={() => {
                    if (totalSlides > 1) nextSlide();
                  }}
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.alt}
                  className="apx-hero-img"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              )}
              <div className="apx-hero-scrim" />
            </div>
          );
        })}

        {/* Play / Pause button shown whenever the active slide is a video */}
        {activeItem?.type === 'video' && (
          <button
            type="button"
            className="apx-hero-video-toggle"
            onClick={toggleVideo}
            aria-label={videoPaused ? 'Play Video' : 'Pause Video'}
          >
            {videoPaused ? <Play size={16} /> : <Pause size={16} />}
            <span>{videoPaused ? 'Play' : 'Pause'}</span>
          </button>
        )}

        {/* Minimalist Slide Navigation Arrows */}
        {totalSlides > 1 && (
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
        )}
      </div>
    </section>
  );
}
