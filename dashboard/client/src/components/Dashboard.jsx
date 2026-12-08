import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  LogOut,
  Eye,
  Pencil,
  Trash2,
  LayoutGrid,
  Table as TableIcon,
  RotateCcw,
  Layers,
  Sparkles,
  Tag,
  PackageX,
  Database,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react';
import { materialsApi } from '../services/api';
import {
  DEFAULT_LOCAL_FALLBACK,
  formatCurrency,
  getBadgeStyle
} from '../utils/materialHelpers';
import MaterialDetailModal from './MaterialDetailModal';
import MaterialFormModal from './MaterialFormModal';
import DeleteConfirmDialog from './DeleteConfirmDialog';

const DEFAULT_FILTERS = {
  search: '',
  material: 'all',
  sort: 'az',
  tag: 'all',
  color: 'all',
  brand: 'all',
  discount: 'all',
  finish: 'all',
  page: 1,
  limit: 24
};

export default function Dashboard({ admin, onLogout }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
    storageMode: 'local-fallback'
  });
  const [stats, setStats] = useState({
    totalItems: 0,
    materialCategories: 0,
    newArrivals: 0,
    onSale: 0,
    comingSoon: 0,
    soldOut: 0,
    inStock: 0
  });
  const [facets, setFacets] = useState({
    materials: [],
    brands: [],
    discounts: [],
    finishes: [],
    colors: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Modals state
  const [viewingItem, setViewingItem] = useState(null);
  const [formModalState, setFormModalState] = useState({ open: false, item: null });
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input into filters.search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput ? prev : { ...prev, search: searchInput, page: 1 }
      );
    }, 240);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await materialsApi.list(filters);
      setItems(data.items || []);
      setMeta({
        total: data.total || 0,
        page: data.page || 1,
        totalPages: data.totalPages || 1,
        storageMode: data.storageMode || 'local-fallback'
      });
      if (data.stats) setStats(data.stats);
      if (data.facets) setFacets(data.facets);
    } catch (err) {
      if (err.status === 401) {
        onLogout();
        return;
      }
      setError(err.message || 'Failed to load Apex Marble inventory.');
    } finally {
      setLoading(false);
    }
  }, [filters, onLogout]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1
    }));
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.material !== 'all' ||
    filters.tag !== 'all' ||
    filters.color !== 'all' ||
    filters.brand !== 'all' ||
    filters.discount !== 'all' ||
    filters.finish !== 'all' ||
    filters.sort !== 'az';

  const handleSaveMaterial = async (payload, existingId) => {
    if (existingId) {
      const res = await materialsApi.update(existingId, payload);
      showToast(res.message || 'Material updated successfully.');
      if (viewingItem && viewingItem.id === existingId) {
        setViewingItem(res.item);
      }
    } else {
      const res = await materialsApi.create(payload);
      showToast(res.message || 'New material added to inventory.');
    }
    setFormModalState({ open: false, item: null });
    await fetchInventory();
  };

  const handleConfirmDelete = async (item) => {
    setIsDeleting(true);
    try {
      const res = await materialsApi.remove(item.id);
      showToast(res.message || `"${item.title}" deleted.`);
      setDeletingItem(null);
      if (viewingItem && viewingItem.id === item.id) {
        setViewingItem(null);
      }
      await fetchInventory();
    } catch (err) {
      showToast(err.message || 'Failed to delete material.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReseed = async () => {
    const confirmed = window.confirm(
      'Reset inventory to the original 321 Apex Marble reference website items? Any unsaved edits will be overwritten.'
    );
    if (!confirmed) return;
    try {
      const res = await materialsApi.reseed();
      showToast(res.message || 'Inventory restored from Apex Marble reference dataset.');
      resetAllFilters();
      await fetchInventory();
    } catch (err) {
      showToast(err.message || 'Failed to re-seed inventory.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-apx-white text-apx-body">
      {/* Architectural Sticky Header (Mirrors Apex Marble Website Header) */}
      <header className="sticky top-0 z-40 bg-apx-stone-50/95 backdrop-blur-md border-t-4 border-apx-bronze border-b border-apx-stone-300 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[78px] py-2 flex flex-wrap items-center justify-between gap-4">
          {/* Untouched Company Logo + Architectural Brand Title */}
          <div className="flex items-center gap-3.5">
            <img
              src="/images/logo.png"
              alt="Apex Marble Inc"
              className="apx-brand-logo h-12 w-auto"
            />
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl tracking-[0.04em] text-apx-charcoal-900 font-medium leading-none">
                APEX MARBLE
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-apx-bronze font-medium mt-1">
                Inventory &amp; Materials Admin Dashboard
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
            {/* Database Mode Status Badge */}
            <div
              title={
                meta.storageMode === 'mongodb'
                  ? 'Connected to live MongoDB database'
                  : 'Using local JSON persistence until you add your cloud MONGODB_URI in dashboard/server/.env'
              }
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border border-apx-stone-300 bg-apx-white text-apx-charcoal-900"
            >
              <Database className="w-3.5 h-3.5 text-apx-bronze" />
              <span>
                {meta.storageMode === 'mongodb' ? 'MongoDB Connected' : 'Local Fallback DB'}
              </span>
            </div>

            {/* Add New Material CTA */}
            <button
              type="button"
              onClick={() => setFormModalState({ open: true, item: null })}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-apx-bronze hover:bg-apx-bronze-dark text-apx-white text-xs font-semibold uppercase tracking-[0.1em] rounded border border-apx-bronze shadow-apx-btn transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Material</span>
            </button>

            {/* Admin User Pill & Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-apx-stone-300">
              <div className="hidden sm:block text-right leading-tight">
                <div className="text-xs font-semibold text-apx-charcoal-900">
                  {admin?.name || 'Admin'}
                </div>
                <div className="text-[11px] text-apx-muted">{admin?.email}</div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] bg-apx-white hover:bg-apx-bronze hover:text-apx-white text-apx-charcoal-900 border border-apx-stone-300 rounded transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* Toast Banner */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-md border shadow-apx-modal text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-apx-promo text-white border-white/30'
                : 'bg-apx-charcoal-900 text-apx-white border-apx-stone-400/50'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-apx-stone-200 shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-2 opacity-75 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Top KPI Summary Cards */}
        <section aria-label="Inventory Summary" className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          <KpiCard
            icon={Layers}
            label="All Materials"
            value={stats.totalItems}
            sublabel={`${stats.materialCategories} categories`}
            active={filters.tag === 'all' && filters.material === 'all'}
            onClick={() => {
              setFilters((prev) => ({ ...prev, tag: 'all', material: 'all', page: 1 }));
            }}
          />
          <KpiCard
            icon={Sparkles}
            label="New Arrivals"
            value={stats.newArrivals}
            sublabel="Tagged New Arrival"
            accent="new"
            active={filters.tag === 'new-arrival'}
            onClick={() =>
              updateFilter('tag', filters.tag === 'new-arrival' ? 'all' : 'new-arrival')
            }
          />
          <KpiCard
            icon={Tag}
            label="On Sale / Discount"
            value={stats.onSale}
            sublabel="Active promo pricing"
            accent="promo"
            active={filters.tag === 'on-sale'}
            onClick={() => updateFilter('tag', filters.tag === 'on-sale' ? 'all' : 'on-sale')}
          />
          <KpiCard
            icon={Clock}
            label="Coming Soon"
            value={stats.comingSoon}
            sublabel="Upcoming arrivals"
            active={filters.tag === 'coming-soon'}
            onClick={() =>
              updateFilter('tag', filters.tag === 'coming-soon' ? 'all' : 'coming-soon')
            }
          />
          <KpiCard
            icon={PackageX}
            label="Sold Out"
            value={stats.soldOut}
            sublabel={`${stats.inStock} available`}
            active={filters.tag === 'sold-out'}
            onClick={() => updateFilter('tag', filters.tag === 'sold-out' ? 'all' : 'sold-out')}
          />
        </section>

        {/* Material Category Quick Filter Strip */}
        <section
          aria-label="Material Categories"
          className="bg-apx-stone-50 border border-apx-stone-300 rounded-md p-3.5"
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-apx-bronze">
              Browse by Material Collection
            </span>
            <span className="text-xs text-apx-muted">
              Showing <strong className="text-apx-charcoal-900">{meta.total}</strong> of{' '}
              {stats.totalItems} items
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <CategoryPill
              label="All Materials"
              count={stats.totalItems}
              active={filters.material === 'all'}
              onClick={() => updateFilter('material', 'all')}
            />
            {facets.materials.map((mat) => (
              <CategoryPill
                key={mat.name}
                label={mat.name}
                count={mat.count}
                active={filters.material.toLowerCase() === mat.name.toLowerCase()}
                onClick={() => updateFilter('material', mat.name)}
              />
            ))}
          </div>
        </section>

        {/* Search, Sort & Multi-Attribute Filter Toolbar (Mirrors Website Toolbar) */}
        <section
          aria-label="Search, Filter and Sort Controls"
          className="bg-apx-white border border-apx-stone-300 rounded-md p-4 shadow-apx-card space-y-3.5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-apx-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search slabs by name, brand, batch #, finish, or applications..."
                aria-label="Search materials"
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-apx-stone-50 border border-apx-stone-300 rounded text-apx-charcoal-900 placeholder:text-apx-muted/70 focus:outline-none focus:border-apx-bronze focus:bg-apx-white transition-colors"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-apx-muted hover:text-apx-charcoal-900"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort Select (Exact Website Sort Options + Admin Sorts) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <SelectPill
                label="Sort"
                value={filters.sort}
                onChange={(v) => updateFilter('sort', v)}
                options={[
                  { value: 'az', label: 'A → Z (Ascending)' },
                  { value: 'za', label: 'Z → A (Descending)' },
                  { value: 'new-arrival', label: 'New Arrivals First' },
                  { value: 'discount-desc', label: 'Highest Discount' },
                  { value: 'newest', label: 'Recently Updated' }
                ]}
              />

              {/* View Mode Switcher */}
              <div
                className="inline-flex rounded border border-apx-stone-300 bg-apx-stone-50 p-0.5"
                role="group"
                aria-label="View layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-apx-bronze text-apx-white'
                      : 'text-apx-muted hover:text-apx-charcoal-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors ${
                    viewMode === 'table'
                      ? 'bg-apx-bronze text-apx-white'
                      : 'text-apx-muted hover:text-apx-charcoal-900'
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Table</span>
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Attribute Filters Row */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-apx-stone-200">
            <SelectPill
              label="Tag"
              value={filters.tag}
              onChange={(v) => updateFilter('tag', v)}
              options={[
                { value: 'all', label: 'All Tags' },
                { value: 'new-arrival', label: 'New Arrivals' },
                { value: 'on-sale', label: 'On Sale / Discounted' },
                { value: 'coming-soon', label: 'Coming Soon' },
                { value: 'in-stock', label: 'In Stock' },
                { value: 'sold-out', label: 'Sold Out' }
              ]}
            />

            <SelectPill
              label="Color"
              value={filters.color}
              onChange={(v) => updateFilter('color', v)}
              options={[
                { value: 'all', label: 'All Colors' },
                ...facets.colors.map((c) => ({
                  value: c.name,
                  label: `${c.name.charAt(0).toUpperCase() + c.name.slice(1)} (${c.count})`
                }))
              ]}
            />

            <SelectPill
              label="Brand"
              value={filters.brand}
              onChange={(v) => updateFilter('brand', v)}
              options={[
                { value: 'all', label: 'All Brands' },
                ...facets.brands.map((b) => ({ value: b, label: b }))
              ]}
            />

            <SelectPill
              label="Discount"
              value={filters.discount}
              onChange={(v) => updateFilter('discount', v)}
              options={[
                { value: 'all', label: 'All Discounts' },
                { value: 'any', label: 'Any Active Discount' },
                ...facets.discounts.map((d) => ({ value: d, label: d }))
              ]}
            />

            <SelectPill
              label="Finish"
              value={filters.finish}
              onChange={(v) => updateFilter('finish', v)}
              options={[
                { value: 'all', label: 'All Finishes' },
                ...facets.finishes.map((f) => ({ value: f, label: f }))
              ]}
            />

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-apx-bronze hover:bg-apx-bronze-bg border border-apx-stone-300 rounded transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </section>

        {/* Error Display */}
        {error && (
          <div
            role="alert"
            className="p-4 rounded-md border border-apx-promo/40 bg-apx-promo/10 text-sm text-apx-charcoal-900 flex items-center justify-between gap-3"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchInventory}
              className="px-3 py-1.5 text-xs font-semibold uppercase bg-apx-bronze text-apx-white rounded"
            >
              Retry
            </button>
          </div>
        )}

        {/* Inventory Content: Loading / Empty / Grid / Table */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-apx-stone-50 border border-apx-stone-200 rounded-md p-3 animate-pulse space-y-3"
              >
                <div className="aspect-[4/3] bg-apx-stone-200 rounded" />
                <div className="h-5 bg-apx-stone-200 rounded w-3/4" />
                <div className="h-3.5 bg-apx-stone-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-apx-stone-50 border border-apx-stone-300 rounded-md py-16 px-6 text-center space-y-4">
            <h3 className="font-serif text-2xl text-apx-charcoal-900">
              No Matching Materials Found
            </h3>
            <p className="text-sm text-apx-muted max-w-md mx-auto">
              Try adjusting your search query, material category, color, tag, or discount filter — or
              add a brand new stone slab to your inventory.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-white hover:bg-apx-stone-100 text-apx-charcoal-900 border border-apx-stone-400 rounded"
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => setFormModalState({ open: true, item: null })}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] bg-apx-bronze hover:bg-apx-bronze-dark text-apx-white rounded"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Material</span>
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* GALLERY CARD VIEW (Mirrors Apex Marble Website Slab Cards + Admin Actions) */
          <section
            aria-label="Materials Card Gallery"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {items.map((item) => (
              <article
                key={item.id}
                className="group bg-apx-white border border-apx-stone-300 hover:border-apx-bronze rounded-md p-2.5 flex flex-col shadow-apx-card hover:shadow-apx-hover hover:-translate-y-0.5 transition-all"
              >
                {/* Slab Photo & Live Website Badge */}
                <div
                  onClick={() => setViewingItem(item)}
                  className="relative aspect-[4/3] rounded overflow-hidden bg-apx-stone-100 cursor-pointer"
                >
                  {item.badge && (
                    <span
                      className={`absolute top-2.5 left-2.5 z-10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.09em] rounded ${getBadgeStyle(
                        item.badge
                      )}`}
                    >
                      {item.badge.text}
                    </span>
                  )}

                  {item.images && item.images.length > 1 && (
                    <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 text-[10px] font-semibold bg-apx-charcoal-900/75 text-apx-white rounded">
                      {item.images.length} photos
                    </span>
                  )}

                  <img
                    src={item.image || DEFAULT_LOCAL_FALLBACK}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      if (item.fallbackImage && e.target.src !== item.fallbackImage) {
                        e.target.src = item.fallbackImage;
                      } else if (!e.target.dataset.localFallback) {
                        e.target.dataset.localFallback = 'true';
                        e.target.src = DEFAULT_LOCAL_FALLBACK;
                      }
                    }}
                  />
                </div>

                {/* Card Details */}
                <div className="pt-3 px-1.5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingItem(item)}
                      className="text-left font-serif text-lg text-apx-charcoal-900 hover:text-apx-bronze leading-snug line-clamp-1"
                    >
                      {item.title}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-apx-bronze-bg text-apx-bronze font-semibold border border-apx-stone-200">
                      {item.material}
                    </span>
                    {item.brand && item.brand !== 'Other' && (
                      <span className="px-2 py-0.5 rounded bg-apx-stone-50 text-apx-muted border border-apx-stone-200">
                        {item.brand}
                      </span>
                    )}
                    {item.finish && (
                      <span className="px-2 py-0.5 rounded bg-apx-stone-50 text-apx-muted border border-apx-stone-200 truncate max-w-[120px]">
                        {item.finish}
                      </span>
                    )}
                  </div>

                  {/* Key Attributes Row */}
                  <div className="mt-2.5 pt-2.5 border-t border-apx-stone-200 text-xs text-apx-muted space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {item.dimensions || item.thickness || 'Standard Slab'}
                      </span>
                      {item.batch && (
                        <span className="font-mono text-[11px] text-apx-charcoal-800 shrink-0">
                          {item.batch}
                        </span>
                      )}
                    </div>
                    {(item.msrp || item.promoPrice || item.inventory) && (
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-apx-charcoal-900">
                          {item.promoPrice ? (
                            <>
                              <span className="text-apx-promo font-semibold">
                                {formatCurrency(item.promoPrice)}
                              </span>
                              {item.msrp && (
                                <span className="line-through text-apx-muted ml-1.5">
                                  {formatCurrency(item.msrp)}
                                </span>
                              )}
                            </>
                          ) : item.msrp ? (
                            formatCurrency(item.msrp)
                          ) : (
                            ''
                          )}
                        </span>
                        {item.inventory && (
                          <span className="text-apx-muted truncate">{item.inventory}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* CRUD Action Footer */}
                  <div className="mt-3 pt-2.5 border-t border-apx-stone-200 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewingItem(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.07em] bg-apx-stone-50 hover:bg-apx-stone-100 text-apx-charcoal-900 border border-apx-stone-300 rounded transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormModalState({ open: true, item })}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.07em] bg-apx-bronze hover:bg-apx-bronze-dark text-apx-white rounded transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex items-center justify-center p-1.5 text-apx-promo hover:bg-apx-promo hover:text-white border border-apx-promo/40 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          /* COMPACT RESPONSIVE TABLE VIEW */
          <section
            aria-label="Materials Inventory Table"
            className="bg-apx-white border border-apx-stone-300 rounded-md shadow-apx-card overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-apx-stone-50 border-b border-apx-stone-300 text-[11px] font-semibold uppercase tracking-[0.11em] text-apx-muted">
                    <th className="py-3.5 px-4">Slab / Material</th>
                    <th className="py-3.5 px-3">Type &amp; Brand</th>
                    <th className="py-3.5 px-3">Specs &amp; Finish</th>
                    <th className="py-3.5 px-3">Tag / Discount</th>
                    <th className="py-3.5 px-3">Pricing &amp; Stock</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-apx-stone-200 text-sm">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-apx-stone-50/70 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <img
                            src={item.image || DEFAULT_LOCAL_FALLBACK}
                            alt={item.title}
                            loading="lazy"
                            onClick={() => setViewingItem(item)}
                            className="w-14 h-11 rounded object-cover border border-apx-stone-300 cursor-pointer shrink-0"
                            onError={(e) => {
                              if (item.fallbackImage && e.target.src !== item.fallbackImage) {
                                e.target.src = item.fallbackImage;
                              } else {
                                e.target.src = DEFAULT_LOCAL_FALLBACK;
                              }
                            }}
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setViewingItem(item)}
                              className="font-serif text-base text-apx-charcoal-900 hover:text-apx-bronze font-medium block truncate max-w-[230px]"
                            >
                              {item.title}
                            </button>
                            <div className="text-xs text-apx-muted flex items-center gap-2">
                              {item.batch && <span className="font-mono">{item.batch}</span>}
                              {item.images && item.images.length > 1 && (
                                <span>{item.images.length} images</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded bg-apx-bronze-bg text-apx-bronze border border-apx-stone-200">
                          {item.material}
                        </span>
                        {item.brand && item.brand !== 'Other' && (
                          <div className="text-xs text-apx-muted mt-1">{item.brand}</div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-xs text-apx-body min-w-[160px]">
                        <div>{item.finish || '—'}</div>
                        <div className="text-apx-muted mt-0.5">
                          {[item.dimensions, item.thickness].filter(Boolean).join(' • ') || '—'}
                        </div>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        {item.badge ? (
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] rounded ${getBadgeStyle(
                              item.badge
                            )}`}
                          >
                            {item.badge.text}
                          </span>
                        ) : (
                          <span className="text-xs text-apx-muted">Standard</span>
                        )}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap text-xs">
                        {item.promoPrice ? (
                          <div>
                            <span className="font-semibold text-apx-promo">
                              {formatCurrency(item.promoPrice)}
                            </span>
                            {item.msrp && (
                              <span className="line-through text-apx-muted ml-1.5">
                                {formatCurrency(item.msrp)}
                              </span>
                            )}
                          </div>
                        ) : item.msrp ? (
                          <div className="font-medium text-apx-charcoal-900">
                            {formatCurrency(item.msrp)}
                          </div>
                        ) : (
                          <div className="text-apx-muted">—</div>
                        )}
                        <div className="text-apx-muted mt-0.5">{item.inventory || 'In Stock'}</div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingItem(item)}
                            title="View Details"
                            className="p-1.5 rounded border border-apx-stone-300 bg-apx-stone-50 hover:bg-apx-stone-100 text-apx-charcoal-900"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormModalState({ open: true, item })}
                            title="Edit Material"
                            className="p-1.5 rounded bg-apx-bronze hover:bg-apx-bronze-dark text-apx-white"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            title="Delete Material"
                            className="p-1.5 rounded border border-apx-promo/40 text-apx-promo hover:bg-apx-promo hover:text-white"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Pagination & Footer Controls */}
        {meta.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2.5 text-xs text-apx-muted">
              <span>Rows per page:</span>
              <select
                value={filters.limit}
                onChange={(e) =>
                  updateFilter('limit', e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                aria-label="Items per page"
                className="bg-apx-stone-50 border border-apx-stone-300 rounded px-2.5 py-1 text-xs font-semibold text-apx-charcoal-900 focus:outline-none focus:border-apx-bronze"
              >
                <option value={12}>12</option>
                <option value={24}>24</option>
                <option value={48}>48</option>
                <option value="all">All ({meta.total})</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => updateFilter('page', meta.page - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-apx-stone-50 hover:bg-apx-stone-100 disabled:opacity-40 text-apx-charcoal-900 border border-apx-stone-300 rounded"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-medium text-apx-muted px-2">
                Page <strong className="text-apx-charcoal-900">{meta.page}</strong> of{' '}
                <strong className="text-apx-charcoal-900">{meta.totalPages}</strong>
              </span>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => updateFilter('page', meta.page + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-apx-stone-50 hover:bg-apx-stone-100 disabled:opacity-40 text-apx-charcoal-900 border border-apx-stone-300 rounded"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Architectural Footer */}
      <footer className="mt-10 bg-apx-stone-50 border-t border-apx-stone-300">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-apx-muted">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Apex Marble Inc"
              className="apx-brand-logo h-7 w-auto"
            />
            <span>
              © 2026 Apex Marble Inc • 1740 Junction Ave Suite C, San Jose, CA 95112 • (408) 278-1300
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReseed}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-apx-bronze hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Reference Seed Data</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Native <dialog> Modals */}
      <MaterialDetailModal
        material={viewingItem}
        onClose={() => setViewingItem(null)}
        onEdit={(item) => {
          setViewingItem(null);
          setFormModalState({ open: true, item });
        }}
        onDelete={(item) => {
          setViewingItem(null);
          setDeletingItem(item);
        }}
      />

      <MaterialFormModal
        isOpen={formModalState.open}
        initialItem={formModalState.item}
        onClose={() => setFormModalState({ open: false, item: null })}
        onSave={handleSaveMaterial}
      />

      <DeleteConfirmDialog
        material={deletingItem}
        deleting={isDeleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sublabel, active, accent, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-md p-4 border transition-all ${
        active
          ? 'bg-apx-bronze text-apx-white border-apx-bronze shadow-apx-btn'
          : 'bg-apx-white hover:bg-apx-stone-50 border-apx-stone-300 shadow-apx-card'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.11em] ${
            active ? 'text-apx-stone-100' : 'text-apx-muted'
          }`}
        >
          {label}
        </span>
        <span
          className={`w-7 h-7 rounded flex items-center justify-center ${
            active
              ? 'bg-white/15 text-apx-white'
              : accent === 'promo'
                ? 'bg-apx-promo/15 text-apx-promo'
                : accent === 'new'
                  ? 'bg-apx-new-tag/15 text-apx-new-tag'
                  : 'bg-apx-bronze-bg text-apx-bronze'
          }`}
        >
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div
        className={`font-serif text-3xl mt-2 leading-none ${
          active ? 'text-apx-white' : 'text-apx-charcoal-900'
        }`}
      >
        {value}
      </div>
      <div className={`text-[11px] mt-1.5 ${active ? 'text-apx-stone-200' : 'text-apx-muted'}`}>
        {sublabel}
      </div>
    </button>
  );
}

function CategoryPill({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
        active
          ? 'bg-apx-bronze text-apx-white border-apx-bronze'
          : 'bg-apx-white hover:bg-apx-bronze-bg text-apx-charcoal-900 border-apx-stone-300'
      }`}
    >
      <span>{label}</span>
      <span
        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
          active ? 'bg-white/20 text-apx-white' : 'bg-apx-stone-100 text-apx-muted'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function SelectPill({ label, value, onChange, options }) {
  return (
    <label className="inline-flex items-center gap-2 bg-apx-stone-50 border border-apx-stone-300 rounded px-3 py-1.5 text-xs">
      <span className="font-semibold uppercase tracking-[0.08em] text-[10px] text-apx-muted">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-xs font-medium text-apx-charcoal-900 focus:outline-none cursor-pointer pr-1"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
