import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { resolveMediaUrl, useSiteConfig } from '../services/backendApi';

const AUTO_SLIDE_DELAY_MS = 3800;

export default function HeroSlideshow() {
  // API: GET /api/public/site-config — Loads Home hero slider images and optional uploaded hero video
  const siteConfig = useSiteConfig();
  const heroSlides = siteConfig.heroSlides || [];
  const heroVideo = siteConfig.heroVideo || '';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [videoPaused, setVideoPaused] = useState(false);
  const videoRef = useRef(null);

  const totalSlides = heroSlides.length;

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

  useEffect(() => {
    if (heroVideo || totalSlides <= 1) return undefined;

    const timerId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, AUTO_SLIDE_DELAY_MS);

    return () => clearInterval(timerId);
  }, [currentIndex, totalSlides, heroVideo]);

  if (heroVideo) {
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

    return (
      <section id="hero-slideshow-section" className="apx-hero-section">
        <div className="apx-hero-stage">
          <video
            key={heroVideo}
            ref={videoRef}
            className="apx-hero-img apx-hero-video"
            src={resolveMediaUrl(heroVideo)}
            poster={heroSlides[0]?.url ? resolveMediaUrl(heroSlides[0].url) : undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Apex Marble Hero Showcase Video"
          />
          <div className="apx-hero-scrim" />
          <button
            type="button"
            className="apx-hero-video-toggle"
            onClick={toggleVideo}
            aria-label={videoPaused ? 'Play Video' : 'Pause Video'}
          >
            {videoPaused ? <Play size={16} /> : <Pause size={16} />}
            <span>{videoPaused ? 'Play' : 'Pause'}</span>
          </button>
        </div>
      </section>
    );
  }

  if (totalSlides === 0) return null;

  return (
    <section
      id="hero-slideshow-section"
      className="apx-hero-section"
    >
      <div className="apx-hero-stage">
        {/* Official Apex Marble Showroom, Warehouse & Architectural Slides (Managed via Backend API) */}
        {heroSlides.map((slide, idx) => (
          <div
            key={slide.id || `${slide.url}-${idx}`}
            className={`apx-hero-slide ${idx === 0 ? 'is-banner-slide' : ''} ${idx === currentIndex ? 'is-active' : ''}`}
            aria-hidden={idx !== currentIndex}
          >
            <img
              src={resolveMediaUrl(slide.url)}
              alt={slide.alt || slide.title || `Apex Marble Slide ${idx + 1}`}
              className="apx-hero-img"
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
            {/* Soft Warm Charcoal Scrim (Zero pure black, Zero blue/green) */}
            <div className="apx-hero-scrim" />
          </div>
        ))}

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
