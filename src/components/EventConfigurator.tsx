import React, { useMemo, useState } from 'react';
import {
  Wand2,
  Users,
  PartyPopper,
  Building2,
  Heart,
  Trees,
  GraduationCap,
  CheckCircle2,
  ShoppingBag,
  RotateCcw,
} from 'lucide-react';
import { PRODUCTS, TIER_LABELS, type Product, type ServiceTier } from '../data/catalog';
import { useQuote } from '../context/QuoteContext';

type EventType = 'anniversaire' | 'mariage' | 'noel' | 'kermesse' | 'entreprise' | 'mairie';

const EVENT_TYPES: { id: EventType; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'anniversaire', label: 'Anniversaire', desc: 'Enfants, ados ou adultes', icon: <PartyPopper className="w-5 h-5" /> },
  { id: 'mariage', label: 'Mariage / Baptême', desc: 'Vin d’honneur & coin enfants', icon: <Heart className="w-5 h-5" /> },
  { id: 'noel', label: 'Arbre de Noël', desc: 'Magie, ateliers & Père Noël', icon: <Trees className="w-5 h-5" /> },
  { id: 'kermesse', label: 'École / Kermesse', desc: 'APE, centres de loisirs', icon: <GraduationCap className="w-5 h-5" /> },
  { id: 'entreprise', label: 'Entreprise / CSE', desc: 'Team building & séminaire', icon: <Building2 className="w-5 h-5" /> },
  { id: 'mairie', label: 'Mairie / Fête locale', desc: 'Grand public & festivités', icon: <Users className="w-5 h-5" /> },
];

export const EventConfigurator: React.FC = () => {
  const { addProduct, formatPrice, setIsCartOpen } = useQuote();
  const [eventType, setEventType] = useState<EventType>('mariage');
  const [guests, setGuests] = useState(80);
  const [mode, setMode] = useState<ServiceTier>('livraison');

  const recommendations = useMemo<Product[]>(() => {
    const pickByKeywords = (keywords: string[], limit: number) => {
      const scored = PRODUCTS.filter((p) => p.priceTTC > 0).map((p) => {
        const hay = `${p.name} ${p.categoryLabel} ${p.categories.join(' ')} ${p.shortDesc}`.toLowerCase();
        const hits = keywords.reduce((acc, kw) => acc + (hay.includes(kw) ? 1 : 0), 0);
        return { p, hits };
      });
      return scored
        .filter((s) => s.hits > 0)
        .sort((a, b) => b.hits - a.hits)
        .slice(0, limit)
        .map((s) => s.p);
    };

    const count = guests > 120 ? 4 : 3;
    switch (eventType) {
      case 'anniversaire':
        return pickByKeywords(['château', 'lapin', 'circus', 'barbe', 'laser', 'safari', 'mini bus'], count);
      case 'mariage':
        return pickByKeywords(['bois', 'cabinephoto', 'livre', 'selfie', 'petite enfance', 'bulles'], count);
      case 'noel':
        return pickByKeywords(['noël', 'noel', 'boule à neige', 'renne', 'traineau', 'manège'], count);
      case 'kermesse':
        return pickByKeywords(['kermesse', 'canards', 'kart', 'bois', 'toboggan', 'safari'], count);
      case 'entreprise':
        return pickByKeywords(['aerospeed', 'escape', 'rodéo', 'faucheuse', 'minigolf', 'subsoccer', 'laser'], count);
      case 'mairie':
        return pickByKeywords(['mousse', 'rodéo', 'toboggan', 'manège', 'char', 'faucheuse', 'kart'], count);
    }
  }, [eventType, guests]);

  const totalEstimateTTC = recommendations.reduce((sum, p) => sum + p.tiers[mode], 0);

  const handleAddAll = () => {
    recommendations.forEach((p) => addProduct(p, mode));
    setIsCartOpen(true);
  };

  return (
    <section id="configurateur" className="py-20 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold uppercase tracking-wider">
            <Wand2 className="w-3.5 h-3.5" />
            Nouveauté · Configurateur d’Événement Intelligent
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Composez votre programme idéal en 30 secondes
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            Sélectionnez votre type d’événement, le nombre de participants et le niveau de service :
            nous générons instantanément une sélection cohérente issue de notre catalogue réel.
          </p>
        </div>

        <div className="mt-10 grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-7 space-y-7 bg-[#FAF9F6] rounded-3xl p-6 sm:p-7 border border-slate-200/90">
            {/* Step 1: Event Type */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                1. Quel type d’événement organisez-vous ?
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {EVENT_TYPES.map((ev) => {
                  const active = eventType === ev.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setEventType(ev.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-cyan-400'
                      }`}
                    >
                      <div className={active ? 'text-amber-400' : 'text-cyan-600'}>{ev.icon}</div>
                      <div className="mt-2 font-display font-bold text-sm">{ev.label}</div>
                      <div className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {ev.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Guest Count */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Nombre estimé de participants
                </span>
                <span className="px-3 py-1 rounded-full bg-cyan-600 text-white text-xs font-extrabold">
                  {guests >= 300 ? '300+ personnes' : `${guests} personnes`}
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={300}
                step={15}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full accent-cyan-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>Intime (15)</span>
                <span>Moyen (100)</span>
                <span>Grand public (300+)</span>
              </div>
            </div>

            {/* Step 3: Service Mode */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                3. Mode de prestation souhaité
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {(Object.keys(TIER_LABELS) as ServiceTier[]).map((tierKey) => {
                  const active = mode === tierKey;
                  return (
                    <button
                      key={tierKey}
                      type="button"
                      onClick={() => setMode(tierKey)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-50 border-cyan-600 ring-2 ring-cyan-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900">
                          {TIER_LABELS[tierKey].label}
                        </span>
                        {active && <CheckCircle2 className="w-4 h-4 text-cyan-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{TIER_LABELS[tierKey].desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Recommendation Summary */}
          <div className="lg:col-span-5 bg-slate-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Pack recommandé sur-mesure
              </span>
              <button
                type="button"
                onClick={() => {
                  setEventType('mariage');
                  setGuests(80);
                  setMode('livraison');
                }}
                className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Réinitialiser
              </button>
            </div>

            <h3 className="mt-2 font-display text-2xl font-extrabold">
              {recommendations.length} animations idéales
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Sélection optimisée en mode <strong className="text-cyan-300">{TIER_LABELS[mode].short}</strong> pour{' '}
              {guests} participants.
            </p>

            <div className="mt-5 space-y-3">
              {recommendations.map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/10"
                >
                  <img
                    src={prod.image}
                    alt={prod.name}
                    onError={(e) => {
                      e.currentTarget.src = prod.fallbackImage;
                    }}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">{prod.name}</div>
                    <div className="text-[11px] text-slate-400">{prod.categoryLabel}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display font-bold text-sm text-amber-300">
                      {formatPrice(prod.tiers[mode])}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex items-end justify-between">
              <div>
                <div className="text-xs text-slate-400">Estimation indicative du pack</div>
                <div className="font-display text-2xl font-extrabold text-white">
                  {formatPrice(totalEstimateTTC)}
                </div>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                Remise pack possible
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddAll}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-sm transition-all shadow-lg cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Ajouter ce pack à mon devis
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
