import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Plus,
  Eye,
  X,
  Sparkles,
  Tag,
  Check,
  Users,
  Sun,
  PlayCircle,
  ExternalLink,
  ChevronDown,
  Ruler,
  Box,
  LayoutGrid,
  Zap,
} from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  TIER_LABELS,
  SUPERVISION_LABELS,
  type CategoryId,
  type Product,
  type ServiceTier,
} from '../data/catalog';
import { useQuote } from '../context/QuoteContext';
import { soundFX } from '../utils/sound';

interface CatalogSectionProps {
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (cat: CategoryId | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAR: (product: Product) => void;
  onSendTo2DPlan: (product: Product) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenAR,
  onSendTo2DPlan,
}) => {
  const { addProduct, formatPrice, priceMode } = useQuote();
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [onlyNew2026, setOnlyNew2026] = useState(false);
  const [onlyVerifiedAR, setOnlyVerifiedAR] = useState(false);
  const [audienceFilter, setAudienceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [visibleCount, setVisibleCount] = useState(16);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalTier, setModalTier] = useState<ServiceTier>('location');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && !p.categories.includes(selectedCategory) && p.category !== selectedCategory) {
        return false;
      }
      if (onlyPromo && !p.isPromo) return false;
      if (onlyNew2026 && !p.isNew2026) return false;
      if (onlyVerifiedAR && !(p.dimensionsM && p.dimensionsM.plannableInRoom)) return false;
      if (audienceFilter !== 'all' && p.audience !== audienceFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.categoryLabel} ${p.shortDesc} ${p.fullDesc} ${p.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.priceTTC || 99999) - (b.priceTTC || 99999));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => (b.priceTTC || 0) - (a.priceTTC || 0));
    }
    return list;
  }, [selectedCategory, onlyPromo, onlyNew2026, onlyVerifiedAR, audienceFilter, searchQuery, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const openModal = (p: Product) => {
    soundFX.playClick();
    setActiveProduct(p);
    setModalTier('location');
  };

  const resetFilters = () => {
    onSelectCategory('all');
    onSearchChange('');
    setOnlyPromo(false);
    setOnlyNew2026(false);
    setOnlyVerifiedAR(false);
    setAudienceFilter('all');
    setSortBy('popular');
    setVisibleCount(16);
  };

  return (
    <section id="catalogue" className="py-18 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Catalogue intégral · {PRODUCTS.length} animations disponibles
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              Toutes nos animations &amp; locations événementielles
            </h2>
            <p className="mt-2 text-slate-600 text-sm sm:text-base max-w-2xl">
              Cliquez sur une animation pour choisir entre{' '}
              <strong>Retrait Dépôt</strong>, <strong>Livraison &amp; Installation</strong> ou{' '}
              <strong>Prestation Animée (3h / 5h)</strong> et l’ajouter en 1 clic à votre panier de
              devis ({priceMode}).
            </p>
          </div>

          {/* Quick Promo, 2026 & AR 3D Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setOnlyVerifiedAR((v) => !v);
                setVisibleCount(16);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                onlyVerifiedAR
                  ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                  : 'bg-white text-cyan-800 border-cyan-200 hover:bg-cyan-50'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              Compatible Plan 2D &amp; AR 3D
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setOnlyPromo((v) => !v);
                setVisibleCount(16);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                onlyPromo
                  ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                  : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              Promos en cours (8)
            </button>
            <button
              type="button"
              onClick={() => {
                setOnlyNew2026((v) => !v);
                setVisibleCount(16);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                onlyNew2026
                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                  : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Nouveautés 2026 (17)
            </button>
          </div>
        </div>

        {/* Category Pills Bar (Clean horizontal wrap replacing 3-row menu clutter) */}
        <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              setVisibleCount(16);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-cyan-400'
            }`}
          >
            Tout voir ({PRODUCTS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelectCategory(cat.id);
                setVisibleCount(16);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-cyan-400'
              }`}
            >
              {cat.label}{' '}
              <span className={selectedCategory === cat.id ? 'text-cyan-100' : 'text-slate-400'}>
                ({cat.count})
              </span>
            </button>
          ))}
        </div>

        {/* Search + Filter Controls Row */}
        <div className="mt-4 bg-white rounded-2xl border border-slate-200/90 p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-2xs">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setVisibleCount(16);
              }}
              placeholder="Filtrer par nom, thème (Noël, Safari, Rodéo, Laser, Bois, Photobooth...)"
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <select
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
              >
                <option value="all">Tous les publics</option>
                <option value="Petite enfance (1-6 ans)">Petite enfance (1-6 ans)</option>
                <option value="Enfants (6-12 ans)">Enfants (6-12 ans)</option>
                <option value="Ados & Adultes">Ados &amp; Adultes</option>
                <option value="Tout public">Tout public</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
            >
              <option value="popular">Tri : Mis en avant</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>

            <span className="text-xs font-semibold text-slate-500 px-2">
              {filteredProducts.length} résultat{filteredProducts.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="mt-10 text-center py-16 bg-white rounded-3xl border border-slate-200">
            <p className="font-display font-bold text-lg text-slate-800">
              Aucune animation ne correspond à ces critères
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Essayez un autre mot-clé ou réinitialisez les filtres.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="mt-7 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleProducts.map((product) => (
              <article
                key={product.id}
                className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between hover:shadow-xl hover:shadow-slate-900/5 hover:border-cyan-300 transition-all duration-300"
              >
                <div>
                  {/* Image Header */}
                  <div
                    onClick={() => openModal(product)}
                    className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = product.fallbackImage;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      {product.isPromo && (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold shadow-sm">
                          {product.promoLabel || 'PROMO'}
                        </span>
                      )}
                      {product.isNew2026 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold shadow-sm">
                          Nouveau 2026
                        </span>
                      )}
                      {product.youtubeId && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/80 text-white text-[10px] font-bold">
                          <PlayCircle className="w-3 h-3 text-rose-400" />
                          Vidéo
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(product);
                      }}
                      className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-cyan-600 text-slate-800 hover:text-white flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      aria-label={`Voir ${product.name}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-cyan-700">
                      <span className="truncate">{product.categoryLabel}</span>
                      <span className="text-slate-400 shrink-0">{product.environment === 'Extérieur' ? 'Extérieur' : 'Int/Ext'}</span>
                    </div>
                    <h3
                      onClick={() => openModal(product)}
                      className="mt-1.5 font-display font-bold text-base text-slate-900 group-hover:text-cyan-700 transition-colors line-clamp-2 cursor-pointer"
                    >
                      {product.name}
                    </h3>

                    {/* Strictly Verified Dimensions Badge (shown ONLY if verified!) */}
                    {product.dimensionsM ? (
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        <Ruler className="w-3 h-3 text-cyan-600 shrink-0" />
                        <span className="truncate">{product.dimensionsM.label}</span>
                      </div>
                    ) : product.craftSizeLabel ? (
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-medium">
                        <Ruler className="w-3 h-3 shrink-0" />
                        <span>{product.craftSizeLabel}</span>
                      </div>
                    ) : null}

                    <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {product.shortDesc}
                    </p>
                  </div>
                </div>

                {/* Footer Price & CTA */}
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    {product.priceTTC > 0 ? (
                      <>
                        {product.originalPriceTTC && product.originalPriceTTC > product.priceTTC && (
                          <div className="text-[11px] text-slate-400 line-through">
                            {formatPrice(product.originalPriceTTC)}
                          </div>
                        )}
                        <div className="font-display font-extrabold text-base text-slate-900">
                          {formatPrice(product.priceTTC)}
                        </div>
                        <div className="text-[10px] text-slate-500">À partir de (Location)</div>
                      </>
                    ) : (
                      <>
                        <div className="font-display font-bold text-sm text-cyan-800">Sur devis</div>
                        <div className="text-[10px] text-slate-500">Tarif personnalisé</div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {product.dimensionsM?.plannableInRoom && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playPop();
                          onOpenAR(product);
                        }}
                        title="Voir à taille réelle en 3D & Réalité Augmentée"
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-400 text-amber-950 text-[11px] font-extrabold transition-colors cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5" />
                        AR
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => addProduct(product, 'location')}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 hover:bg-cyan-600 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Devis
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {visibleCount < filteredProducts.length && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 24)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-300 font-bold text-sm transition-all shadow-xs cursor-pointer"
            >
              Afficher plus d’animations ({filteredProducts.length - visibleCount} restantes)
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Product Detail / Tier Selector Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setActiveProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeProduct.name}
            className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-800 text-xs font-bold">
                  {activeProduct.categoryLabel}
                </span>
                {activeProduct.isNew2026 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                    Nouveauté 2026
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 grid md:grid-cols-12 gap-6">
              {/* Left Image + Video */}
              <div className="md:col-span-5 space-y-4">
                <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 aspect-[4/3]">
                  <img
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = activeProduct.fallbackImage;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                {activeProduct.youtubeId && (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-950">
                    <iframe
                      title={`Vidéo ${activeProduct.name}`}
                      src={`https://www.youtube.com/embed/${activeProduct.youtubeId}`}
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="text-slate-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> Public
                    </div>
                    <div className="font-bold text-slate-800 mt-0.5">{activeProduct.audience}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="text-slate-400 flex items-center gap-1">
                      <Sun className="w-3.5 h-3.5" /> Usage
                    </div>
                    <div className="font-bold text-slate-800 mt-0.5">{activeProduct.environment}</div>
                  </div>
                </div>

                {/* Supervision Info Pill */}
                <div
                  className={`p-3 rounded-xl border text-xs ${SUPERVISION_LABELS[activeProduct.supervisionType].colorClass}`}
                >
                  <div className="font-bold">
                    Encadrement clé en main : {SUPERVISION_LABELS[activeProduct.supervisionType].badge}
                  </div>
                  <div className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
                    {SUPERVISION_LABELS[activeProduct.supervisionType].shortDesc}
                  </div>
                </div>

                {/* Verified Dimensions & 3D / 2D Triggers (ONLY rendered when verified!) */}
                {activeProduct.dimensionsM && (
                  <div className="p-3.5 rounded-2xl bg-slate-950 text-white space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5" />
                        Dimensions vérifiées
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                        {activeProduct.dimensionsM.source}
                      </span>
                    </div>
                    <div className="font-display font-extrabold text-base text-amber-300">
                      {activeProduct.dimensionsM.label}
                    </div>
                    {activeProduct.dimensionsM.spaceNote && (
                      <div className="text-[11px] text-slate-300">
                        {activeProduct.dimensionsM.spaceNote}
                      </div>
                    )}
                    {activeProduct.dimensionsM.powerLabel && (
                      <div className="text-[11px] text-slate-300 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{activeProduct.dimensionsM.powerLabel}</span>
                      </div>
                    )}

                    {activeProduct.dimensionsM.plannableInRoom && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const prod = activeProduct;
                            setActiveProduct(null);
                            onOpenAR(prod);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                        >
                          <Box className="w-3.5 h-3.5" />
                          Voir en 3D / AR
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const prod = activeProduct;
                            setActiveProduct(null);
                            onSendTo2DPlan(prod);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 border border-cyan-400/40 text-xs font-bold cursor-pointer transition-colors"
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          Poser sur Plan 2D
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Details & Service Tier Picker */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-extrabold text-2xl text-slate-900">
                    {activeProduct.name}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {activeProduct.fullDesc}
                  </p>

                  {/* Service Mode Selector */}
                  <div className="mt-5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Choisissez votre formule de prestation :
                    </label>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {(Object.keys(TIER_LABELS) as ServiceTier[]).map((tierKey) => {
                        const meta = TIER_LABELS[tierKey];
                        const tierPrice = activeProduct.tiers[tierKey];
                        const selected = modalTier === tierKey;
                        return (
                          <button
                            key={tierKey}
                            type="button"
                            onClick={() => setModalTier(tierKey)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              selected
                                ? 'border-cyan-600 bg-cyan-50/70 ring-2 ring-cyan-500/20'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">{meta.short}</span>
                              {selected && <Check className="w-4 h-4 text-cyan-600" />}
                            </div>
                            <div className="mt-1 font-display font-extrabold text-sm text-cyan-800">
                              {tierPrice > 0 ? formatPrice(tierPrice) : 'Sur devis'}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                              {meta.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {activeProduct.sourceUrl && (
                    <a
                      href={activeProduct.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-cyan-700"
                    >
                      Fiche d’origine aerolithe.net
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      addProduct(activeProduct, modalTier);
                      setActiveProduct(null);
                    }}
                    className="ml-auto inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold text-sm shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter au panier de devis
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
