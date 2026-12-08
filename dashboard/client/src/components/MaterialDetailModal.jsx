import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pencil,
  Trash2,
  Tag,
  ExternalLink
} from 'lucide-react';
import {
  DEFAULT_LOCAL_FALLBACK,
  formatCurrency,
  getBadgeStyle,
  parseApplications,
  parseDimensions
} from '../utils/materialHelpers';

export default function MaterialDetailModal({ material, onClose, onEdit, onDelete }) {
  const dialogRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (material) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [material]);

  if (!material) {
    return <dialog ref={dialogRef} className="apx-dialog" />;
  }

  const images =
    material.images && material.images.length > 0
      ? material.images
      : [material.image].filter(Boolean);
  const fallbacks =
    material.fallbackImages && material.fallbackImages.length > 0
      ? material.fallbackImages
      : [material.fallbackImage].filter(Boolean);

  const dimensionLines = parseDimensions(material.dimensions);
  const appTags = parseApplications(material.applications);
  const customTags = Array.isArray(material.tags) ? material.tags.filter(Boolean) : [];

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="detail-modal-title"
      className="apx-dialog w-[min(94vw,1040px)]"
    >
      <div className="max-h-[90dvh] overflow-y-auto">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-apx-stone-50/95 backdrop-blur border-b border-apx-stone-300">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-apx-bronze bg-apx-bronze-bg border border-apx-stone-300 px-3 py-1 rounded-full shrink-0">
              <Layers className="w-3.5 h-3.5" />
              <span>{material.material || 'Stone Slab'}</span>
            </span>
            {material.badge && (
              <span
                className={`text-[11px] font-bold uppercase tracking-[0.1em] px-2.5 py-1 rounded shrink-0 ${getBadgeStyle(
                  material.badge
                )}`}
              >
                {material.badge.text}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(material)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-bronze hover:bg-apx-bronze-dark text-apx-white rounded transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(material)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-white hover:bg-apx-promo hover:text-white text-apx-promo border border-apx-promo/50 rounded transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Delete</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close material details"
              className="p-2 rounded border border-apx-stone-300 bg-apx-white hover:bg-apx-stone-100 text-apx-charcoal-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Gallery Column */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative aspect-[4/3] rounded-md overflow-hidden border border-apx-stone-300 bg-apx-stone-100">
              <img
                src={images[activeIdx] || material.image || DEFAULT_LOCAL_FALLBACK}
                alt={material.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const fb = fallbacks[activeIdx] || material.fallbackImage;
                  if (fb && e.target.src !== fb) {
                    e.target.src = fb;
                  } else if (!e.target.dataset.localFallback) {
                    e.target.dataset.localFallback = 'true';
                    e.target.src = DEFAULT_LOCAL_FALLBACK;
                  }
                }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((prev) => (prev - 1 + images.length) % images.length)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-apx-white/90 hover:bg-apx-bronze hover:text-apx-white text-apx-charcoal-900 border border-apx-stone-300 flex items-center justify-center shadow transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((prev) => (prev + 1) % images.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-apx-white/90 hover:bg-apx-bronze hover:text-apx-white text-apx-charcoal-900 border border-apx-stone-300 flex items-center justify-center shadow transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-apx-charcoal-900/80 text-apx-white text-xs font-medium">
                    {activeIdx + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`aspect-[4/3] rounded overflow-hidden border-2 transition-all ${
                      idx === activeIdx
                        ? 'border-apx-bronze ring-1 ring-apx-bronze'
                        : 'border-apx-stone-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${material.title} photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const fb = fallbacks[idx];
                        if (fb && e.target.src !== fb) e.target.src = fb;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="text-xs text-apx-muted bg-apx-stone-50 border border-apx-stone-200 rounded p-3 flex flex-wrap items-center justify-between gap-2">
              <span>
                Record ID: <code className="text-apx-charcoal-900 font-semibold">{material.id}</code>
              </span>
              {material.backlinkUrl && (
                <a
                  href={material.backlinkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-apx-bronze hover:underline font-medium"
                >
                  <span>Website Category</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* Right Specifications & Attributes Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2
                id="detail-modal-title"
                className="font-serif text-3xl text-apx-charcoal-900 leading-tight"
              >
                {material.title}
              </h2>
              {material.brand && (
                <p className="text-sm text-apx-muted mt-1">
                  Brand / Line: <strong className="text-apx-charcoal-900">{material.brand}</strong>
                </p>
              )}
            </div>

            {/* Specifications Grid */}
            <div>
              <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze mb-3">
                Specifications &amp; Warehouse Data
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <SpecBox label="Material" value={material.material || '—'} />
                <SpecBox label="Batch / Block" value={material.batch || '—'} />
                <SpecBox label="Finish" value={material.finish || '—'} />
                <SpecBox label="Thickness" value={material.thickness || '—'} />
                <SpecBox
                  label="Area"
                  value={material.area ? `${material.area} sq. ft.` : '—'}
                />
                <SpecBox label="Backsplash" value={material.backsplash || '—'} />
              </div>

              {dimensionLines.length > 0 && (
                <div className="mt-2.5 bg-apx-stone-50 border border-apx-stone-200 rounded p-3">
                  <div className="text-[10px] uppercase tracking-[0.12em] font-semibold text-apx-muted mb-1.5">
                    Dimensions
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dimensionLines.map((dim, i) => (
                      <span
                        key={i}
                        className="text-xs font-medium bg-apx-white border border-apx-stone-300 text-apx-charcoal-900 px-2.5 py-0.5 rounded"
                      >
                        {dim}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pricing, Tags & Availability */}
            <div>
              <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze mb-3">
                Pricing, Promotions &amp; Tags
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <SpecBox
                  label="Discount"
                  value={material.discount || 'None'}
                  highlight={Boolean(material.discount && material.discount !== '0%')}
                />
                <SpecBox label="MSRP" value={formatCurrency(material.msrp) || '—'} />
                <SpecBox label="Promo Price" value={formatCurrency(material.promoPrice) || '—'} />
                <SpecBox label="Inventory" value={material.inventory || 'In Stock'} />
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {material.newArrival && material.newArrival.toLowerCase() !== 'no' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-apx-new-tag text-white px-2.5 py-1 rounded">
                    <Tag className="w-3 h-3" />
                    New Arrival
                  </span>
                )}
                {material.comingSoon && material.comingSoon.toLowerCase() !== 'no' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-apx-charcoal-800 text-apx-stone-100 px-2.5 py-1 rounded">
                    <Tag className="w-3 h-3" />
                    Coming Soon
                  </span>
                )}
                {customTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-apx-bronze-bg text-apx-bronze border border-apx-stone-300 px-2.5 py-1 rounded"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            {material.description && (
              <div>
                <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze mb-2">
                  Description
                </h3>
                <p className="text-sm text-apx-body leading-relaxed bg-apx-stone-50/70 border border-apx-stone-200 rounded p-3.5">
                  {material.description}
                </p>
              </div>
            )}

            {/* Applications */}
            {appTags.length > 0 && (
              <div>
                <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze mb-2">
                  Recommended Applications
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {appTags.map((app, i) => (
                    <span
                      key={i}
                      className="text-xs bg-apx-stone-50 border border-apx-stone-300 text-apx-charcoal-900 px-2.5 py-1 rounded-full"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

function SpecBox({ label, value, highlight = false }) {
  return (
    <div
      className={`rounded border p-2.5 ${
        highlight
          ? 'bg-apx-promo/10 border-apx-promo/40'
          : 'bg-apx-stone-50 border-apx-stone-200'
      }`}
    >
      <div className="text-[10px] uppercase tracking-[0.1em] font-semibold text-apx-muted">
        {label}
      </div>
      <div
        className={`text-sm font-semibold mt-0.5 break-words ${
          highlight ? 'text-apx-promo' : 'text-apx-charcoal-900'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
