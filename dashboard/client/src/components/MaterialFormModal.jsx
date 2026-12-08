import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Star,
  Save,
  Image as ImageIcon,
  Tag,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  COMMON_BRANDS,
  COMMON_FINISHES,
  DEFAULT_LOCAL_FALLBACK,
  DISCOUNT_PRESETS,
  INVENTORY_STATUS_PRESETS,
  MATERIAL_TYPES,
  toHighResGoogleImage
} from '../utils/materialHelpers';

const EMPTY_FORM = {
  title: '',
  material: 'Quartzite',
  brand: '',
  categoryName: '',
  backlinkUrl: '',
  batch: '',
  dimensions: '',
  area: '',
  thickness: '2 cm',
  backsplash: '',
  finish: 'Polished',
  description: '',
  applications: 'Kitchen Islands, Countertops, Feature Walls, Bathroom Vanities',
  newArrival: '',
  comingSoon: '',
  discount: '',
  msrp: '',
  promoPrice: '',
  inventory: 'In Stock',
  tagsText: '',
  image: '',
  images: []
};

export default function MaterialFormModal({ isOpen, initialItem, onClose, onSave }) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(initialItem);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setError('');
      setNewImageUrl('');
      if (initialItem) {
        const imgs =
          Array.isArray(initialItem.images) && initialItem.images.length > 0
            ? initialItem.images
            : initialItem.image
              ? [initialItem.image]
              : [];
        setForm({
          title: initialItem.title || '',
          material: initialItem.material || 'Quartzite',
          brand: initialItem.brand || '',
          categoryName: initialItem.categoryName || '',
          backlinkUrl: initialItem.backlinkUrl || '',
          batch: initialItem.batch || '',
          dimensions: initialItem.dimensions || '',
          area: initialItem.area || '',
          thickness: initialItem.thickness || '',
          backsplash: initialItem.backsplash || '',
          finish: initialItem.finish || '',
          description: initialItem.description || '',
          applications: initialItem.applications || '',
          newArrival:
            initialItem.newArrival && initialItem.newArrival.toLowerCase() !== 'no' ? 'Yes' : '',
          comingSoon:
            initialItem.comingSoon && initialItem.comingSoon.toLowerCase() !== 'no' ? 'Yes' : '',
          discount: initialItem.discount || '',
          msrp: initialItem.msrp || '',
          promoPrice: initialItem.promoPrice || '',
          inventory: initialItem.inventory || '',
          tagsText: Array.isArray(initialItem.tags) ? initialItem.tags.join(', ') : '',
          image: initialItem.image || imgs[0] || '',
          images: imgs
        });
      } else {
        setForm(EMPTY_FORM);
      }

      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialItem]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddGalleryImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    const normalized = toHighResGoogleImage(trimmed);
    setForm((prev) => {
      const nextImages = prev.images.includes(normalized)
        ? prev.images
        : [...prev.images, normalized];
      return {
        ...prev,
        image: prev.image || normalized,
        images: nextImages
      };
    });
    setNewImageUrl('');
  };

  const handleRemoveImage = (url) => {
    setForm((prev) => {
      const nextImages = prev.images.filter((img) => img !== url);
      const nextPrimary = prev.image === url ? nextImages[0] || '' : prev.image;
      return {
        ...prev,
        image: nextPrimary,
        images: nextImages
      };
    });
  };

  const handleSetPrimaryImage = (url) => {
    setForm((prev) => ({
      ...prev,
      image: url,
      images: [url, ...prev.images.filter((img) => img !== url)]
    }));
  };

  // Compute live website badge preview matching Apex Marble storefront rules
  const liveBadge = (() => {
    const inv = (form.inventory || '').toLowerCase().trim();
    if (inv === 'sold out' || inv === 'out of stock' || inv === 'sold' || inv === '0') {
      return { text: 'Sold Out', cls: 'bg-apx-charcoal-800 text-apx-stone-100' };
    }
    if (
      form.material.toLowerCase() !== 'quartzite' &&
      form.discount &&
      form.discount !== '0%'
    ) {
      const txt = form.discount.toUpperCase().includes('OFF')
        ? form.discount
        : `${form.discount} OFF`;
      return { text: txt, cls: 'bg-apx-promo text-white' };
    }
    if (form.comingSoon === 'Yes') {
      return { text: 'Coming Soon', cls: 'bg-apx-charcoal-800 text-apx-stone-100' };
    }
    if (form.newArrival === 'Yes') {
      return { text: 'New Arrival', cls: 'bg-apx-new-tag text-white' };
    }
    return null;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Material title is required.');
      return;
    }
    if (!form.material.trim()) {
      setError('Material category is required.');
      return;
    }

    const primary = form.image ? toHighResGoogleImage(form.image) : form.images[0] || '';
    const mergedImages = primary
      ? [primary, ...form.images.filter((u) => u !== primary)]
      : form.images;

    const payload = {
      title: form.title.trim(),
      material: form.material.trim(),
      brand: form.brand.trim(),
      categoryName: form.categoryName.trim() || `Back to ${form.material.trim()}`,
      backlinkUrl: form.backlinkUrl.trim(),
      batch: form.batch.trim(),
      rawBatch: form.batch.trim(),
      dimensions: form.dimensions.trim(),
      area: form.area.trim(),
      thickness: form.thickness.trim(),
      backsplash: form.backsplash.trim(),
      finish: form.finish.trim(),
      description: form.description.trim(),
      applications: form.applications.trim(),
      newArrival: form.newArrival,
      comingSoon: form.comingSoon,
      discount: form.discount.trim(),
      msrp: form.msrp.trim(),
      promoPrice: form.promoPrice.trim(),
      inventory: form.inventory.trim(),
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      image: primary,
      images: mergedImages
    };

    setSaving(true);
    try {
      await onSave(payload, initialItem?.id);
    } catch (err) {
      setError(err.message || 'Failed to save material.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !saving) onClose();
      }}
      aria-labelledby="material-form-title"
      className="apx-dialog w-[min(95vw,920px)]"
    >
      <form onSubmit={handleSubmit} className="flex flex-col max-h-[90dvh]">
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-apx-stone-50 border-b border-apx-stone-300 shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded bg-apx-bronze text-apx-white flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h2 id="material-form-title" className="font-serif text-xl text-apx-charcoal-900">
                {isEditing ? `Edit "${initialItem?.title}"` : 'Add New Stone Material'}
              </h2>
              <p className="text-xs text-apx-muted">
                All fields map directly to the Apex Marble website catalog schema.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close form"
            className="p-2 rounded border border-apx-stone-300 bg-apx-white hover:bg-apx-stone-100 text-apx-charcoal-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Fields */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded border border-apx-promo/40 bg-apx-promo/10 text-sm text-apx-charcoal-900"
            >
              {error}
            </div>
          )}

          {/* Section 1: Identity & Classification */}
          <section className="space-y-4">
            <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze border-b border-apx-stone-200 pb-2">
              1. Material Identity &amp; Category
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Product / Slab Title *">
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g., Taj Mahal Quartzite"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Material Type *">
                <input
                  type="text"
                  list="material-type-options"
                  required
                  value={form.material}
                  onChange={(e) => updateField('material', e.target.value)}
                  placeholder="Select or type material"
                  className={INPUT_CLS}
                />
                <datalist id="material-type-options">
                  {MATERIAL_TYPES.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </Field>

              <Field label="Brand / Collection">
                <input
                  type="text"
                  list="brand-options"
                  value={form.brand}
                  onChange={(e) => updateField('brand', e.target.value)}
                  placeholder="e.g., Cambria, Silestone, Dekton"
                  className={INPUT_CLS}
                />
                <datalist id="brand-options">
                  {COMMON_BRANDS.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </Field>

              <Field label="Batch / Block Number">
                <input
                  type="text"
                  value={form.batch}
                  onChange={(e) => updateField('batch', e.target.value)}
                  placeholder="e.g., #12022 or #AQ3042"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Category Label">
                <input
                  type="text"
                  value={form.categoryName}
                  onChange={(e) => updateField('categoryName', e.target.value)}
                  placeholder="e.g., Back to Quartzite"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Website Backlink URL">
                <input
                  type="url"
                  value={form.backlinkUrl}
                  onChange={(e) => updateField('backlinkUrl', e.target.value)}
                  placeholder="https://www.apexmarbleinc.com/quartzite-slabs"
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </section>

          {/* Section 2: Tags, Discounts & Pricing */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apx-stone-200 pb-2">
              <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                <span>2. Tags, Promotions, Discount &amp; Inventory</span>
              </h3>
              <div className="flex items-center gap-2 text-xs text-apx-muted">
                <span>Live Badge Preview:</span>
                {liveBadge ? (
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-[0.08em] ${liveBadge.cls}`}
                  >
                    {liveBadge.text}
                  </span>
                ) : (
                  <span className="text-xs italic text-apx-muted">Standard (No Badge)</span>
                )}
              </div>
            </div>

            {/* Quick Tag Toggles */}
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded border border-apx-stone-300 bg-apx-stone-50 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.newArrival === 'Yes'}
                  onChange={(e) => updateField('newArrival', e.target.checked ? 'Yes' : '')}
                  className="w-4 h-4 accent-[#3D2614]"
                />
                <span className="text-xs font-semibold text-apx-charcoal-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-apx-new-tag" />
                  New Arrival Tag
                </span>
              </label>

              <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded border border-apx-stone-300 bg-apx-stone-50 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.comingSoon === 'Yes'}
                  onChange={(e) => updateField('comingSoon', e.target.checked ? 'Yes' : '')}
                  className="w-4 h-4 accent-[#3D2614]"
                />
                <span className="text-xs font-semibold text-apx-charcoal-900">
                  Coming Soon Tag
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Field label="Discount (e.g. 35%)">
                <input
                  type="text"
                  list="discount-options"
                  value={form.discount}
                  onChange={(e) => updateField('discount', e.target.value)}
                  placeholder="e.g., 35% or leave blank"
                  className={INPUT_CLS}
                />
                <datalist id="discount-options">
                  {DISCOUNT_PRESETS.filter(Boolean).map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </Field>

              <Field label="MSRP">
                <input
                  type="text"
                  value={form.msrp}
                  onChange={(e) => updateField('msrp', e.target.value)}
                  placeholder="e.g., $1,250"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Promo Price">
                <input
                  type="text"
                  value={form.promoPrice}
                  onChange={(e) => updateField('promoPrice', e.target.value)}
                  placeholder="e.g., $812"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Inventory Status / Qty">
                <input
                  type="text"
                  list="inventory-options"
                  value={form.inventory}
                  onChange={(e) => updateField('inventory', e.target.value)}
                  placeholder="e.g., In Stock, Sold Out, 12 Slabs"
                  className={INPUT_CLS}
                />
                <datalist id="inventory-options">
                  {INVENTORY_STATUS_PRESETS.filter(Boolean).map((status) => (
                    <option key={status} value={status} />
                  ))}
                </datalist>
              </Field>
            </div>

            <Field label="Additional Custom Tags (comma separated)">
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => updateField('tagsText', e.target.value)}
                placeholder="e.g., Bookmatched, Backlit Ready, Designer Pick"
                className={INPUT_CLS}
              />
            </Field>
          </section>

          {/* Section 3: Images & Gallery */}
          <section className="space-y-4">
            <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze border-b border-apx-stone-200 pb-2 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>3. Slab Images &amp; Gallery URLs</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-9">
                <Field label="Add Image URL (Direct URL or Google Drive Link)">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGalleryImage();
                      }
                    }}
                    placeholder="https://lh3.googleusercontent.com/d/... or https://drive.google.com/..."
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
              <div className="md:col-span-3">
                <button
                  type="button"
                  onClick={handleAddGalleryImage}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-apx-stone-100 hover:bg-apx-bronze hover:text-apx-white text-apx-charcoal-900 border border-apx-stone-300 rounded text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Image</span>
                </button>
              </div>
            </div>

            {form.images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {form.images.map((url, idx) => {
                  const isPrimary = form.image === url || (!form.image && idx === 0);
                  return (
                    <div
                      key={`${url}-${idx}`}
                      className={`group relative rounded overflow-hidden border bg-apx-stone-100 ${
                        isPrimary ? 'border-apx-bronze ring-2 ring-apx-bronze/40' : 'border-apx-stone-300'
                      }`}
                    >
                      <div className="aspect-[4/3]">
                        <img
                          src={url}
                          alt={`Slab preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            if (!e.target.dataset.fb) {
                              e.target.dataset.fb = 'true';
                              e.target.src = DEFAULT_LOCAL_FALLBACK;
                            }
                          }}
                        />
                      </div>
                      <div className="p-1.5 bg-apx-white border-t border-apx-stone-200 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryImage(url)}
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            isPrimary
                              ? 'bg-apx-bronze text-apx-white'
                              : 'text-apx-muted hover:text-apx-charcoal-900'
                          }`}
                        >
                          <Star className="w-3 h-3" />
                          <span>{isPrimary ? 'Primary' : 'Set Main'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(url)}
                          aria-label="Remove image"
                          className="p-1 text-apx-muted hover:text-apx-promo rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-apx-muted italic bg-apx-stone-50 border border-dashed border-apx-stone-300 rounded p-4 text-center">
                No images added yet. Paste a direct image URL or Google Drive link above.
              </p>
            )}
          </section>

          {/* Section 4: Physical Specifications */}
          <section className="space-y-4">
            <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze border-b border-apx-stone-200 pb-2">
              4. Physical Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Field label='Dimensions (e.g. 129" x 78")'>
                <input
                  type="text"
                  value={form.dimensions}
                  onChange={(e) => updateField('dimensions', e.target.value)}
                  placeholder='129" x 78"'
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Area (Sq. Ft.)">
                <input
                  type="text"
                  value={form.area}
                  onChange={(e) => updateField('area', e.target.value)}
                  placeholder="69.88"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Thickness">
                <input
                  type="text"
                  value={form.thickness}
                  onChange={(e) => updateField('thickness', e.target.value)}
                  placeholder="2 cm / 3 cm"
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="Finish">
                <input
                  type="text"
                  list="finish-options"
                  value={form.finish}
                  onChange={(e) => updateField('finish', e.target.value)}
                  placeholder="Polished, Leathered..."
                  className={INPUT_CLS}
                />
                <datalist id="finish-options">
                  {COMMON_FINISHES.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </Field>

              <Field label="Backsplash">
                <input
                  type="text"
                  value={form.backsplash}
                  onChange={(e) => updateField('backsplash', e.target.value)}
                  placeholder='e.g., 6" included'
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </section>

          {/* Section 5: Editorial Copy & Applications */}
          <section className="space-y-4">
            <h3 className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-apx-bronze border-b border-apx-stone-200 pb-2">
              5. Description &amp; Recommended Applications
            </h3>

            <Field label="Editorial Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe veining, tone, origin, and ideal architectural settings..."
                className={`${INPUT_CLS} resize-y`}
              />
            </Field>

            <Field label="Applications (comma separated)">
              <input
                type="text"
                value={form.applications}
                onChange={(e) => updateField('applications', e.target.value)}
                placeholder="Kitchen Islands, Countertops, Feature Walls, Fireplace Surrounds, Bathroom Vanities"
                className={INPUT_CLS}
              />
            </Field>
          </section>
        </div>

        {/* Sticky Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-apx-stone-50 border-t border-apx-stone-300 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-white hover:bg-apx-stone-100 text-apx-charcoal-900 border border-apx-stone-400 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.11em] bg-apx-bronze hover:bg-apx-bronze-dark disabled:opacity-60 text-apx-white rounded border border-apx-bronze shadow-apx-btn transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Material'}</span>
          </button>
        </div>
      </form>
    </dialog>
  );
}

const INPUT_CLS =
  'w-full px-3 py-2 text-sm bg-apx-stone-50 border border-apx-stone-300 rounded text-apx-charcoal-900 placeholder:text-apx-muted/60 focus:outline-none focus:border-apx-bronze focus:bg-apx-white transition-colors';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.09em] text-apx-muted mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}
