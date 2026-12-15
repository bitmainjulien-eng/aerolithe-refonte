import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Send,
  Copy,
  CheckCircle2,
  Calendar,
  MapPin,
  UserCheck,
} from 'lucide-react';
import { useQuote } from '../context/QuoteContext';
import {
  TIER_LABELS,
  SUPERVISION_LABELS,
  estimateStaffing,
  type ServiceTier,
} from '../data/catalog';
import { COMPANY_INFO } from '../data/company';
import { soundFX } from '../utils/sound';

export const QuoteDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    priceMode,
    setPriceMode,
    formatPrice,
    removeItem,
    updateTier,
    updateQuantity,
    clearCart,
    totalTTC,
    showToast,
  } = useQuote();

  const [eventDate, setEventDate] = useState('');
  const [eventCity, setEventCity] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isCartOpen) return null;

  const staffedItems = items.filter(
    (i) => i.tier === 'animation3h' || i.tier === 'animation5h'
  );
  const staffingSummary = staffedItems.length > 0 ? estimateStaffing(staffedItems) : null;

  const buildSummaryText = () => {
    const lines = [
      `DEMANDE DE DEVIS — AÉROLITHE & OSER (${priceMode})`,
      eventDate ? `Date souhaitée : ${eventDate}` : '',
      eventCity ? `Ville / Lieu : ${eventCity}` : '',
      clientEmail ? `Email : ${clientEmail}` : '',
      clientPhone ? `Téléphone : ${clientPhone}` : '',
      '',
      'Sélection :',
      ...items.map((item) => {
        const unit = item.tiers[item.tier];
        const priceStr = unit > 0 ? formatPrice(unit * item.quantity) : 'Sur devis';
        return `- ${item.quantity}x ${item.name} [${TIER_LABELS[item.tier].short}] : ${priceStr}`;
      }),
      '',
      `Estimation totale : ${totalTTC > 0 ? formatPrice(totalTTC) : 'Sur devis'}`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      showToast('Récapitulatif du devis copié dans le presse-papiers !');
    } catch {
      showToast('Copie prête — utilisez le bouton Envoyer');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.playSuccess();
    setSubmitted(true);
    showToast(`Demande de devis prête pour ${COMPANY_INFO.email} !`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-lg text-slate-900">
                Mon Panier de Devis
              </h2>
              <p className="text-xs text-slate-500">Sans engagement · Réponse rapide 7j/7</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            aria-label="Fermer le panier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* HT / TTC Bar */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600">Affichage des tarifs :</span>
          <div className="inline-flex bg-white border border-slate-200 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setPriceMode('TTC')}
              className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                priceMode === 'TTC' ? 'bg-cyan-600 text-white' : 'text-slate-600'
              }`}
            >
              TTC
            </button>
            <button
              type="button"
              onClick={() => setPriceMode('HT')}
              className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                priceMode === 'HT' ? 'bg-amber-400 text-slate-950' : 'text-slate-600'
              }`}
            >
              HT
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <h3 className="font-display font-extrabold text-2xl text-slate-900">
                Votre demande de devis est prête !
              </h3>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Merci ! Notre équipe Aérolithe &amp; Oser vous répond sous 24h avec confirmation de
                disponibilité et tarif définitif.
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs text-slate-700 whitespace-pre-line font-mono">
                {buildSummaryText()}
              </div>
              <div className="flex gap-2 justify-center pt-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-4 h-4" /> Copier le récapitulatif
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    clearCart();
                    setIsCartOpen(false);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="mt-3 font-display font-bold text-lg text-slate-800">
                Votre panier de devis est vide
              </h3>
              <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">
                Ajoutez des animations depuis le catalogue ou utilisez notre Configurateur
                d’événement pour composer votre pack en 30 secondes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold cursor-pointer"
              >
                Explorer le catalogue
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const linePrice = item.tiers[item.tier] * item.quantity;
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = item.fallbackImage;
                        }}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 bg-slate-200"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-sm text-slate-900 line-clamp-2">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.categoryLabel} ·{' '}
                          <span className="text-cyan-700 font-medium">
                            {SUPERVISION_LABELS[item.supervisionType].badge}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label="Retirer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {!item.isFormula ? (
                        <select
                          value={item.tier}
                          onChange={(e) => updateTier(item.id, e.target.value as ServiceTier)}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          {(Object.keys(TIER_LABELS) as ServiceTier[]).map((t) => (
                            <option key={t} value={t}>
                              {TIER_LABELS[t].short}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[11px] font-semibold text-cyan-700">
                          Formule clé en main
                        </span>
                      )}

                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-display font-extrabold text-sm text-slate-900 min-w-[78px] text-right">
                          {linePrice > 0 ? formatPrice(linePrice) : 'Sur devis'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Mutualized Animator Guidance for Staffed Items */}
              {staffingSummary && (
                <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-900">
                      <UserCheck className="w-4 h-4 text-cyan-600" />
                      Encadrement clé en main
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-700 text-white text-[11px] font-bold">
                      {staffingSummary.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-cyan-950/85 leading-relaxed">
                    {staffingSummary.explanation}
                  </p>
                  <p className="text-[10px] text-cyan-800/80">
                    Si plusieurs animations sont regroupées au même endroit, nous mutualisons les
                    animateurs sur le devis officiel pour réduire le coût final.
                  </p>
                </div>
              )}

              {/* Quick Quote Submission Form */}
              <form onSubmit={handleSubmit} className="pt-4 border-t border-slate-200 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Vos coordonnées pour recevoir le devis officiel
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={eventCity}
                      onChange={(e) => setEventCity(e.target.value)}
                      placeholder="Ville / Code postal *"
                      className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="Votre adresse e-mail *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Téléphone (pour réponse express)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />

                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Estimation totale</div>
                    <div className="font-display font-extrabold text-xl text-slate-900">
                      {totalTTC > 0 ? formatPrice(totalTTC) : 'Sur devis'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copier
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-extrabold text-sm shadow-lg cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Valider ma demande de devis gratuit
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
