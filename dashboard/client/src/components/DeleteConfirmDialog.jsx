import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { DEFAULT_LOCAL_FALLBACK } from '../utils/materialHelpers';

export default function DeleteConfirmDialog({ material, deleting, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (material) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [material]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        if (!deleting) onCancel();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !deleting) onCancel();
      }}
      aria-labelledby="delete-dialog-title"
      className="apx-dialog w-[min(92vw,460px)]"
    >
      {material && (
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-apx-promo/15 text-apx-promo flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 id="delete-dialog-title" className="font-serif text-xl text-apx-charcoal-900">
                  Remove Material?
                </h2>
                <p className="text-xs text-apx-muted mt-0.5">
                  This action permanently deletes the item from inventory.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={deleting}
              onClick={onCancel}
              aria-label="Close confirmation"
              className="p-1.5 rounded text-apx-muted hover:text-apx-charcoal-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded border border-apx-stone-300 bg-apx-stone-50">
            <img
              src={material.image || DEFAULT_LOCAL_FALLBACK}
              alt={material.title}
              className="w-16 h-12 rounded object-cover border border-apx-stone-200 shrink-0"
              onError={(e) => {
                if (material.fallbackImage && e.target.src !== material.fallbackImage) {
                  e.target.src = material.fallbackImage;
                } else {
                  e.target.src = DEFAULT_LOCAL_FALLBACK;
                }
              }}
            />
            <div className="min-w-0">
              <div className="font-serif text-base text-apx-charcoal-900 truncate">
                {material.title}
              </div>
              <div className="text-xs text-apx-muted">
                {material.material}
                {material.batch ? ` • ${material.batch}` : ''}
                {material.brand ? ` • ${material.brand}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-apx-stone-200">
            <button
              type="button"
              disabled={deleting}
              onClick={onCancel}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-white hover:bg-apx-stone-100 text-apx-charcoal-900 border border-apx-stone-400 rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => onConfirm(material)}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-promo hover:bg-[#b83d14] disabled:opacity-60 text-white rounded transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{deleting ? 'Deleting...' : 'Delete Material'}</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
