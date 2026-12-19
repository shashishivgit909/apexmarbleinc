import React from 'react';
import { Award, ArrowUpRight, MapPin } from 'lucide-react';
import { resolveMediaUrl, useSiteConfig } from '../services/backendApi';

export default function AboutSection() {
  // API: GET /api/public/site-config — Loads Home about section copy, stats, and showroom photo
  const { aboutSection, company } = useSiteConfig();

  return (
    <section id="about-experience-section" className="apx-about-section">
      <div className="apx-container">
        <div className="apx-about-grid">
          {/* Left Column: Editorial Narrative & Description */}
          <div className="apx-about-copy-col">
            <span className="apx-eyebrow">
              <Award size={13} />
              <span>{aboutSection.welcomeText}</span>
            </span>

            <h2 className="apx-section-title apx-about-title">
              {aboutSection.headline}
            </h2>

            <p className="apx-about-body">{aboutSection.paragraph}</p>

            <div className="apx-about-actions">
              <a
                href="#materials-showcase-section"
                className="apx-btn-primary"
              >
                <span>Explore Slabs</span>
                <ArrowUpRight size={15} />
              </a>

              <div className="apx-location-pill">
                <MapPin size={14} />
                <span>{company.address}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Showroom Photography */}
          <div className="apx-about-media-col">
            <div className="apx-about-frame">
              <img
                src={resolveMediaUrl(aboutSection.imageUrl)}
                alt="Apex Marble San Jose Slab Showroom"
                className="apx-about-img"
                loading="lazy"
                onError={(e) => {
                  if (aboutSection.remoteImageUrl && e.target.src !== aboutSection.remoteImageUrl) {
                    e.target.src = aboutSection.remoteImageUrl;
                  }
                }}
              />
              <div className="apx-about-badge">
                <Award size={20} />
                <div>
                  <span className="apx-badge-title">{aboutSection.ribbon}</span>
                  <span className="apx-badge-sub">{aboutSection.trustedPill}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Executive Metrics Ribbon */}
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
  );
}
