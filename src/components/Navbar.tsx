import React, { useEffect, useState } from 'react';
import {
  Phone,
  MapPin,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORIES, type CategoryId } from '../data/catalog';
import { COMPANY_INFO } from '../data/company';
import { useQuote } from '../context/QuoteContext';
import { soundFX } from '../utils/sound';

interface NavbarProps {
  onSelectCategory: (cat: CategoryId | 'all') => void;
}

const PILLARS = [
  'Sensations & Gonflables',
  'Jeux & Compétition',
  'Photo, Gourmand & Ateliers',
  'Saisons & Logistique',
] as const;

export const Navbar: React.FC<NavbarProps> = ({ onSelectCategory }) => {
  const { totalCount, setIsCartOpen, priceMode, setPriceMode } = useQuote();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => soundFX.isEnabled());

  useEffect(() => soundFX.subscribe(setSoundOn), []);

  const handleCategoryClick = (cat: CategoryId | 'all') => {
    soundFX.playClick();
    onSelectCategory(cat);
    setMegaOpen(false);
    setMobileOpen(false);
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Top Utility Bar */}
      <div className="bg-slate-950 text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href={COMPANY_INFO.phoneHref}
              className="flex items-center gap-1.5 font-semibold text-amber-400 hover:text-amber-300 transition-colors shrink-0"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{COMPANY_INFO.phone}</span>
            </a>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-400 truncate">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              Gard · Vaucluse · Bouches-du-Rhône · Occitanie, PACA &amp; France
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Sound Design Toggle */}
            <button
              type="button"
              onClick={() => soundFX.toggle()}
              title={soundOn ? 'Couper les sons interactifs' : 'Activer le sound design'}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                soundOn
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/25'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{soundOn ? 'Son ON' : 'Son OFF'}</span>
            </button>

            {/* Global HT / TTC Switcher */}
            <div
              className="inline-flex items-center bg-slate-800/90 rounded-full p-0.5 border border-slate-700"
              role="group"
              aria-label="Affichage des tarifs HT ou TTC"
            >
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setPriceMode('TTC');
                }}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  priceMode === 'TTC'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                TTC (Particuliers)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setPriceMode('HT');
                }}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  priceMode === 'HT'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                HT (Pros / Mairies)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Nav */}
      <div
        className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Brand Logo (Official Aérolithe logo crisply framed) */}
          <a href="#top" className="flex items-center gap-3 group shrink-0">
            <div className="h-11 px-1.5 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center shadow-xs group-hover:border-cyan-400 transition-colors overflow-hidden">
              <img
                src="media/aerolithe-logo.jpg"
                alt="Aérolithe & Oser"
                className="h-9 w-auto object-contain"
              />
            </div>
            <div className="leading-tight hidden sm:block">
              <div className="font-display font-extrabold text-base tracking-tight text-slate-900">
                Aérolithe <span className="text-cyan-600">&amp; Oser</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                Animations Événementielles · 20+ ans
              </div>
            </div>
          </a>

          {/* Desktop Navigation — Clean 5-item bar instead of 16-link 3-row clutter */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-cyan-700 hover:bg-cyan-50/70 transition-colors cursor-pointer"
            >
              Catalogue (170)
              <ChevronDown
                className={`w-4 h-4 transition-transform ${megaOpen ? 'rotate-180 text-cyan-600' : ''}`}
              />
            </button>
            <a
              href="#espace"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-extrabold text-cyan-900 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors"
            >
              <span>Plan 2D &amp; AR 3D</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase">
                1:1
              </span>
            </a>
            <a
              href="#configurateur"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-cyan-700 hover:bg-cyan-50/70 transition-colors"
            >
              Configurateur
            </a>
            <a
              href="#formules"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-cyan-700 hover:bg-cyan-50/70 transition-colors"
            >
              Formules &amp; Parc Éphémère
            </a>
            <a
              href="#zones"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-cyan-700 hover:bg-cyan-50/70 transition-colors"
            >
              Zones &amp; 4 Dépôts
            </a>
            <a
              href="#equipe"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-cyan-700 hover:bg-cyan-50/70 transition-colors"
            >
              Artistes &amp; Recrutement
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-cyan-700 text-white text-sm font-semibold transition-all shadow-sm cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Mon Devis</span>
              {totalCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        {megaOpen && (
          <div className="hidden lg:block border-t border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
            <div className="max-w-7xl mx-auto px-6 py-7">
              <div className="grid grid-cols-4 gap-6">
                {PILLARS.map((pillar) => {
                  const cats = CATEGORIES.filter((c) => c.pillar === pillar);
                  return (
                    <div key={pillar}>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-700 mb-3">
                        {pillar}
                      </h3>
                      <ul className="space-y-1.5">
                        {cats.map((cat) => (
                          <li key={cat.id}>
                            <button
                              type="button"
                              onClick={() => handleCategoryClick(cat.id)}
                              className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
                            >
                              <div className="flex items-center justify-between text-sm font-semibold text-slate-800 group-hover:text-cyan-700">
                                <span>{cat.label}</span>
                                <span className="text-xs font-medium text-slate-400">
                                  {cat.count}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                {cat.description}
                              </p>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-semibold">
                    Promos jusqu’à -25%
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-semibold">
                    17 Nouveautés 2026
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('all')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-700 hover:text-cyan-900 cursor-pointer"
                >
                  Voir tout le catalogue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-xl">
            <a
              href="#espace"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-extrabold text-cyan-900 bg-amber-100/80"
            >
              ★ Plan de Bâtiment 2D &amp; Réalité Augmentée 3D
            </a>
            <a
              href="#catalogue"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-semibold text-slate-800 hover:bg-slate-50"
            >
              Catalogue complet (175 animations)
            </a>
            <a
              href="#configurateur"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-semibold text-slate-800 hover:bg-slate-50"
            >
              Configurateur d’événement
            </a>
            <a
              href="#formules"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-semibold text-slate-800 hover:bg-slate-50"
            >
              Nos Formules &amp; Parc Éphémère
            </a>
            <a
              href="#zones"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-semibold text-slate-800 hover:bg-slate-50"
            >
              Zones d’intervention &amp; 4 Dépôts
            </a>
            <a
              href="#equipe"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-semibold text-slate-800 hover:bg-slate-50"
            >
              Les Artistes, OSER &amp; Recrutement
            </a>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg font-semibold text-cyan-700 bg-cyan-50"
            >
              Contact &amp; Devis Express
            </a>
          </div>
        )}
      </div>
    </header>
  );
};
