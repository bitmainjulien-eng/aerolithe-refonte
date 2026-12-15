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
  Shuffle,
  Info,
  UserCheck,
} from 'lucide-react';
import {
  PRODUCTS,
  TIER_LABELS,
  SUPERVISION_LABELS,
  estimateStaffing,
  type Product,
  type ServiceTier,
} from '../data/catalog';
import { useQuote } from '../context/QuoteContext';
import { soundFX } from '../utils/sound';

type EventType = 'anniversaire' | 'mariage' | 'noel' | 'kermesse' | 'entreprise' | 'mairie';

const EVENT_TYPES: { id: EventType; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'anniversaire', label: 'Anniversaire', desc: 'Enfants, ados ou adultes', icon: <PartyPopper className="w-5 h-5" /> },
  { id: 'mariage', label: 'Mariage / Baptême', desc: 'Vin d’honneur & coin enfants', icon: <Heart className="w-5 h-5" /> },
  { id: 'noel', label: 'Arbre de Noël', desc: 'Magie, ateliers & Père Noël', icon: <Trees className="w-5 h-5" /> },
  { id: 'kermesse', label: 'École / Kermesse', desc: 'APE, centres de loisirs', icon: <GraduationCap className="w-5 h-5" /> },
  { id: 'entreprise', label: 'Entreprise / CSE', desc: 'Team building & séminaire', icon: <Building2 className="w-5 h-5" /> },
  { id: 'mairie', label: 'Mairie / Fête locale', desc: 'Grand public & festivités', icon: <Users className="w-5 h-5" /> },
];

// Each theme defines distinct functional slots (1 item max per family -> zero duplicates!)
const THEME_SLOTS: Record<EventType, string[][]> = {
  anniversaire: [
    ['chateau-gonflable', 'toboggan', 'petite-enfance'],
    ['gourmand'],
    ['laser-game', 'aerospeed', 'jeux-bois'],
    ['bulles', 'arcade', 'peche-canards'],
  ],
  mariage: [
    ['jeux-bois'],
    ['photobooth'],
    ['petite-enfance', 'chateau-gonflable'],
    ['livre-or-audio', 'bulles'],
  ],
  noel: [
    ['boule-neige', 'parade-noel'],
    ['manege', 'mecanique'],
    ['atelier-creatif', 'jeux-bois'],
    ['gourmand', 'photobooth'],
  ],
  kermesse: [
    ['chateau-gonflable', 'toboggan'],
    ['peche-canards', 'petite-enfance'],
    ['roues'],
    ['jeux-bois', 'gourmand'],
  ],
  entreprise: [
    ['aerospeed'],
    ['minigolf'],
    ['mecanique', 'escape-game'],
    ['foot-table', 'laser-game', 'arcade'],
  ],
  mairie: [
    ['toboggan', 'mousse', 'chateau-gonflable'],
    ['mecanique'],
    ['manege', 'roues'],
    ['jeux-bois', 'char-musical'],
  ],
};

export const EventConfigurator: React.FC = () => {
  const { addProduct, formatPrice, setIsCartOpen } = useQuote();
  const [eventType, setEventType] = useState<EventType>('mariage');
  const [guests, setGuests] = useState(80);
  const [mode, setMode] = useState<ServiceTier>('animation3h');
  const [variantIndex, setVariantIndex] = useState(0);

  const recommendations = useMemo<Product[]>(() => {
    const slots = THEME_SLOTS[eventType];
    const targetCount = guests > 120 ? 4 : 3;
    const picked: Product[] = [];
    const usedFamilies = new Set<string>();
    const usedIds = new Set<string>();

    // Prefer priced items with real photos, and never pick 2 items from the same animationFamily
    const pool = PRODUCTS.filter((p) => p.priceTTC > 0 && p.category !== 'formules');

    for (let s = 0; s < Math.min(targetCount, slots.length); s++) {
      const allowedFamilies = slots[s];
      const candidates = pool.filter(
        (p) =>
          allowedFamilies.includes(p.animationFamily) &&
          !usedFamilies.has(p.animationFamily) &&
          !usedIds.has(p.id) &&
          (eventType !== 'noel' || p.categories.includes('noel') || allowedFamilies.includes(p.animationFamily))
      );

      if (candidates.length > 0) {
        const chosen = candidates[variantIndex % candidates.length];
        picked.push(chosen);
        usedFamilies.add(chosen.animationFamily);
        usedIds.add(chosen.id);
      }
    }

    // Safety fallback if any slot had no priced candidate: fill from distinct unused families
    if (picked.length < targetCount) {
      for (const p of pool) {
        if (picked.length >= targetCount) break;
        if (!usedFamilies.has(p.animationFamily) && !usedIds.has(p.id)) {
          picked.push(p);
          usedFamilies.add(p.animationFamily);
          usedIds.add(p.id);
        }
      }
    }

    return picked;
  }, [eventType, guests, variantIndex]);

  const isStaffed = mode === 'animation3h' || mode === 'animation5h';

  const staffing = useMemo(
    () => estimateStaffing(recommendations, guests),
    [recommendations, guests]
  );

  // Realistic mutualized price estimate:
  // In staffed mode, instead of blindly multiplying an animator fee by every single item,
  // we sum equipment + delivery and add a mutualized animator package based on minAnimators..maxAnimators!
  const priceRangeTTC = useMemo(() => {
    if (!isStaffed) {
      const total = recommendations.reduce((sum, p) => sum + p.tiers[mode], 0);
      return { min: total, max: total };
    }
    const baseMaterial = recommendations.reduce((sum, p) => sum + p.tiers.location, 0);
    const sharedDelivery = 95;
    const perAnimatorRate = mode === 'animation3h' ? 165 : 250;
    return {
      min: baseMaterial + sharedDelivery + staffing.minAnimators * perAnimatorRate,
      max: baseMaterial + sharedDelivery + staffing.maxAnimators * perAnimatorRate,
    };
  }, [recommendations, mode, isStaffed, staffing]);

  const handleAddAll = () => {
    recommendations.forEach((p) => addProduct(p, mode));
    soundFX.playSuccess();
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
            Composez un programme cohérent en 30 secondes
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            Chaque suggestion combine des <strong>animations complémentaires sans doublon</strong>{' '}
            et estime de façon réaliste l’encadrement nécessaire (un seul Maître du Jeu peut souvent
            gérer plusieurs animations regroupées).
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
                      onClick={() => {
                        soundFX.playClick();
                        setEventType(ev.id);
                        setVariantIndex(0);
                      }}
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
                Pack recommandé · Sans doublon
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFX.playShuffle();
                  setVariantIndex((v) => v + 1);
                }}
                className="text-xs text-cyan-300 hover:text-white inline-flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" /> Autre variante
              </button>
            </div>

            <h3 className="mt-2 font-display text-2xl font-extrabold">
              {recommendations.length} pôles complémentaires
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Mode <strong className="text-cyan-300">{TIER_LABELS[mode].short}</strong> pour{' '}
              {guests} participants.
            </p>

            <div className="mt-5 space-y-3">
              {recommendations.map((prod) => {
                const supMeta = SUPERVISION_LABELS[prod.supervisionType];
                return (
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
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="text-[10px] text-slate-400">{prod.categoryLabel}</span>
                        {isStaffed && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-cyan-200 font-medium">
                            {supMeta.badge}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display font-bold text-xs text-amber-300">
                        {formatPrice(prod.tiers.location)}
                      </div>
                      <div className="text-[10px] text-slate-400">Matériel</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Smart Mutualized Animator Staffing Box (for turnkey / staffed mode) */}
            {isStaffed && (
              <div className="mt-5 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
                    <UserCheck className="w-4 h-4 shrink-0" />
                    Encadrement clé en main
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
                    {staffing.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  {staffing.explanation}
                </p>
                <div className="flex items-start gap-1.5 text-[10px] text-cyan-200/80 pt-1 border-t border-white/10">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Rien de mathématique : nous validons toujours ensemble le nombre exact
                    d’animateurs selon la disposition de votre lieu (animations regroupées ou
                    espacées) afin d’optimiser votre budget.
                  </span>
                </div>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-white/10 flex items-end justify-between gap-2">
              <div>
                <div className="text-xs text-slate-400">
                  {isStaffed ? 'Fourchette estimée (encadrement mutualisé)' : 'Estimation indicative du pack'}
                </div>
                <div className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                  {priceRangeTTC.min === priceRangeTTC.max
                    ? formatPrice(priceRangeTTC.min)
                    : `${formatPrice(priceRangeTTC.min)} – ${formatPrice(priceRangeTTC.max)}`}
                </div>
              </div>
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
