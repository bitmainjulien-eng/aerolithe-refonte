import React, { useState } from 'react';
import {
  CheckCircle2,
  Sparkles,
  Plus,
  Calculator,
  TrendingUp,
  Coffee,
  Ticket,
} from 'lucide-react';
import { FORMULAS } from '../data/catalog';
import { useQuote } from '../context/QuoteContext';

export const FormulasAndParcSection: React.FC = () => {
  const { addFormula, formatPrice } = useQuote();

  // Interactive Parc Éphémère Simulator state
  const [childrenCount, setChildrenCount] = useState(180);
  const [ticketPrice, setTicketPrice] = useState(7);
  const [buvetteAvg, setBuvetteAvg] = useState(4.5);

  const grossTickets = childrenCount * ticketPrice;
  // OSER model: % kickback on ticket revenue above 700 € TTC (illustrative 25% share) + 100% of buvette
  const ticketKickback = grossTickets > 700 ? Math.round((grossTickets - 700) * 0.25) : 0;
  const buvetteProfit = Math.round(childrenCount * buvetteAvg);
  const totalAssociationGain = ticketKickback + buvetteProfit;

  return (
    <section id="formules" className="py-20 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Nos Formules Clé en Main
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Des packs pensés pour chaque budget et chaque public
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            Profitez de nos formules dégressives pour anniversaires, mariages, mairies, CSE, EHPAD
            et de notre célèbre <strong>Parc Éphémère</strong> sans avance de frais pour les
            associations.
          </p>
        </div>

        {/* Formulas Grid */}
        <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FORMULAS.map((f) => (
            <div
              key={f.id}
              className={`rounded-3xl p-6 flex flex-col justify-between transition-all ${
                f.highlight
                  ? 'bg-slate-950 text-white shadow-xl ring-2 ring-amber-400/50'
                  : 'bg-white text-slate-900 border border-slate-200 shadow-xs hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      f.highlight
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-cyan-50 text-cyan-800'
                    }`}
                  >
                    {f.badge}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      f.highlight ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {f.target}
                  </span>
                </div>

                <h3 className="mt-4 font-display font-extrabold text-xl">{f.name}</h3>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    f.highlight ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {f.subtitle}
                </p>

                <div className="mt-4 pb-4 border-b border-current/10">
                  <div
                    className={`font-display font-extrabold text-2xl ${
                      f.highlight ? 'text-amber-300' : 'text-cyan-700'
                    }`}
                  >
                    {f.priceTTC !== null ? formatPrice(f.priceTTC) : f.priceLabel}
                  </div>
                  {f.priceTTC !== null && (
                    <div
                      className={`text-[11px] mt-0.5 ${
                        f.highlight ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {f.priceLabel}
                    </div>
                  )}
                </div>

                <ul className="mt-4 space-y-2.5">
                  {f.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-2 text-xs leading-relaxed">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          f.highlight ? 'text-emerald-400' : 'text-cyan-600'
                        }`}
                      />
                      <span className={f.highlight ? 'text-slate-200' : 'text-slate-700'}>
                        {inc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => addFormula(f.id, f.name, f.priceTTC ?? 0)}
                className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  f.highlight
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950'
                    : 'bg-slate-900 hover:bg-cyan-600 text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                {f.isParcEphemere ? 'Demander un Parc Éphémère' : 'Ajouter cette formule au devis'}
              </button>
            </div>
          ))}
        </div>

        {/* Interactive Parc Éphémère Profit Simulator for APE / Associations */}
        <div className="mt-12 rounded-3xl bg-gradient-to-br from-cyan-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-10 shadow-2xl border border-cyan-500/20">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <Calculator className="w-3.5 h-3.5" />
                Simulateur APE &amp; Associations · Formule Parc Éphémère
              </span>
              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">
                Estimez les bénéfices pour votre école ou association
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Avec l’Association OSER, vous n’avancez <strong>0 €</strong> : nous installons un
                parc indoor complet de structures gonflables et jeux. Au-delà de 700 € TTC
                d’entrées, un pourcentage vous est reversé, et vous gardez{' '}
                <strong>100 % des bénéfices buvette &amp; restauration</strong> !
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-300">Nombre d’enfants attendus</span>
                    <span className="text-amber-300 font-bold">{childrenCount} enfants</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={450}
                    step={10}
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-300">Prix entrée enfant</span>
                      <span className="text-cyan-300 font-bold">{ticketPrice} €</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={12}
                      step={1}
                      value={ticketPrice}
                      onChange={(e) => setTicketPrice(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-300">Dépense buvette / famille</span>
                      <span className="text-emerald-300 font-bold">{buvetteAvg.toFixed(1)} €</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={10}
                      step={0.5}
                      value={buvetteAvg}
                      onChange={(e) => setBuvetteAvg(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-semibold">
                      <Ticket className="w-4 h-4" /> Part entrées (est.)
                    </div>
                    <div className="mt-1 font-display text-2xl font-extrabold text-white">
                      +{ticketKickback.toLocaleString('fr-FR')} €
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Recette brute : {grossTickets.toLocaleString('fr-FR')} €
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-white/10">
                    <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                      <Coffee className="w-4 h-4" /> Buvette (100% APE)
                    </div>
                    <div className="mt-1 font-display text-2xl font-extrabold text-white">
                      +{buvetteProfit.toLocaleString('fr-FR')} €
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Crêpes, boissons, goûters
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-gradient-to-r from-emerald-500/25 to-cyan-500/20 border border-emerald-400/40 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" />
                      Gain estimé pour votre association
                    </div>
                    <div className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
                      ~ {totalAssociationGain.toLocaleString('fr-FR')} €
                    </div>
                    <div className="text-[11px] text-emerald-100/80 mt-0.5">
                      Avec 0 € d’avance de trésorerie · Convention OSER transparente
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addFormula('formule-parc-ephemere', 'Formule Parc Éphémère (Association / APE)', 0)}
                  className="w-full py-3 rounded-xl bg-white hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
                >
                  Réserver une date pour notre Parc Éphémère
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
