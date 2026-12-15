import React from 'react';
import {
  Search,
  Sparkles,
  ShieldCheck,
  Truck,
  Users,
  Wand2,
  ArrowRight,
  Star,
  Ruler,
  Box,
} from 'lucide-react';
import type { CategoryId } from '../data/catalog';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onQuickCategory: (cat: CategoryId) => void;
  onLaunchAR: () => void;
}

const FEATURED_UNIVERSES: {
  title: string;
  subtitle: string;
  cat: CategoryId;
  image: string;
  badge: string;
}[] = [
  {
    title: 'Structures Gonflables & Rodéos',
    subtitle: '32 attractions · Toboggans, châteaux, mécanique',
    cat: 'gonflables',
    image: 'images/cat-inflatables.jpg',
    badge: 'Jusqu’à -25%',
  },
  {
    title: 'Jeux en Bois & Convivialité',
    subtitle: '14 packs · Mariages, baby-foot, arcade, cornhole',
    cat: 'jeux-en-bois',
    image: 'images/cat-woodgames.jpg',
    badge: 'Intergénérationnel',
  },
  {
    title: 'Bornes Photos, Laser & AéroSpeed',
    subtitle: 'High-tech · Photobooth, IPS lumineux, Escape Games',
    cat: 'aerospeed',
    image: 'images/cat-evening.jpg',
    badge: 'Nouveautés 2026',
  },
];

export const Hero: React.FC<HeroProps> = ({
  searchQuery,
  onSearchChange,
  onQuickCategory,
  onLaunchAR,
}) => {
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="relative overflow-hidden bg-slate-950 text-white">
      {/* Background Hero Image with Atmospheric Gradient */}
      <div className="absolute inset-0">
        <img
          src="images/hero-event.jpg"
          alt="Événement en plein air Aérolithe & Oser en Provence"
          className="w-full h-full object-cover object-center opacity-45 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] via-transparent to-transparent h-24 top-auto bottom-0" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 lg:pt-20 lg:pb-28">
        <div className="max-w-3xl">
          {/* Trust Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-medium text-amber-300 mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Plus de 20 ans d’expérience · Gard, Vaucluse, Bouches-du-Rhône &amp; France</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
            Des animations ludiques qui{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-cyan-300">
              transforment vos événements
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl">
            Location simple ou prestation 100% animée par nos Maîtres du Jeu : structures
            gonflables, jeux en bois géants, karts, bornes photos, escape games et formules clé en
            main pour <strong className="text-white">particuliers, mariages, mairies, écoles et CSE</strong>.
          </p>

          {/* Instant Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 flex flex-col sm:flex-row gap-2.5 max-w-2xl bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/15"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher un château gonflable, rodéo, photobooth, minigolf..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-orange-500/25 cursor-pointer shrink-0"
            >
              Rechercher
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Primary Action Buttons — Highlighting 2D Building Planner & 1:1 3D AR */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#espace"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-sm transition-all shadow-lg shadow-cyan-500/25"
            >
              <Ruler className="w-4 h-4" />
              Tester la taille dans mon bâtiment (Plan 2D)
            </a>
            <button
              type="button"
              onClick={onLaunchAR}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-all shadow-lg shadow-amber-500/25 cursor-pointer"
            >
              <Box className="w-4 h-4" />
              Projeter en 3D &amp; Réalité Augmentée (1:1)
            </button>
            <a
              href="#configurateur"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 backdrop-blur-sm transition-all"
            >
              <Wand2 className="w-4 h-4" />
              Configurateur 30s
            </a>
          </div>

          {/* Trust Metrics */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-amber-400 shrink-0">
                <Star className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-none">175+</div>
                <div className="text-xs text-slate-300 mt-0.5">Références</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-cyan-400 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-none">EN 14960</div>
                <div className="text-xs text-slate-300 mt-0.5">Sécurité certifiée</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-emerald-400 shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-none">4 Dépôts</div>
                <div className="text-xs text-slate-300 mt-0.5">30 &amp; 13 (Retrait)</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-rose-400 shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-none">3 Modes</div>
                <div className="text-xs text-slate-300 mt-0.5">Loc · Livré · Animé</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Visual Universe Quick-Jump Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURED_UNIVERSES.map((u) => (
            <button
              key={u.title}
              type="button"
              onClick={() => {
                onQuickCategory(u.cat);
                document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative h-48 rounded-2xl overflow-hidden text-left border border-white/15 shadow-xl cursor-pointer"
            >
              <img
                src={u.image}
                alt={u.title}
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-slate-900 text-[11px] font-bold shadow-sm">
                {u.badge}
              </span>
              <div className="absolute bottom-4 left-4 right-4">
                <h2 className="font-display font-bold text-lg text-white group-hover:text-amber-300 transition-colors">
                  {u.title}
                </h2>
                <p className="text-xs text-slate-200 mt-0.5">{u.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
