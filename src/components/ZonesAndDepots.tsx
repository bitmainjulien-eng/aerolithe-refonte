import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Search,
  Clock,
  CheckCircle2,
  Truck,
  Navigation,
  Phone,
  Sparkles,
} from 'lucide-react';
import { COVERAGE_ZONES, DEPOTS, COMPANY_INFO } from '../data/company';

export const ZonesAndDepots: React.FC = () => {
  const [cityQuery, setCityQuery] = useState('');

  const matchResult = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return null;

    for (const zone of COVERAGE_ZONES) {
      const cityHit = zone.cities.find((c) => c.toLowerCase().includes(q));
      if (
        cityHit ||
        zone.departmentCode === q ||
        zone.departmentName.toLowerCase().includes(q) ||
        zone.region.toLowerCase().includes(q)
      ) {
        return {
          found: true,
          matchedLabel: cityHit ? `${cityHit} (${zone.departmentCode})` : `${zone.departmentName} (${zone.departmentCode})`,
          zone,
        };
      }
    }
    return { found: false };
  }, [cityQuery]);

  return (
    <section id="zones" className="py-20 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            Secteurs d’intervention &amp; Logistique
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            4 dépôts entre Nîmes, Avignon &amp; Arles — Interventions partout en France
          </h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            Retirez votre matériel directement sur rendez-vous dans nos dépôts du Gard et des
            Bouches-du-Rhône, ou laissez notre équipe livrer, installer et animer votre événement
            dans tout le Grand Sud et la France entière.
          </p>
        </div>

        {/* Interactive City / Postal Coverage Checker */}
        <div className="mt-10 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
                <Navigation className="w-4 h-4" />
                Vérificateur instantané de zone
              </div>
              <h3 className="font-display text-2xl font-bold">
                Vérifiez votre commune ou département
              </h3>
              <p className="text-slate-300 text-sm mt-1.5">
                Tapez une ville (ex : Nîmes, Avignon, Arles, Montpellier, Marseille, Orange, Uzès,
                Montélimar…) ou un numéro de département (30, 84, 13, 34, 26, 07, 83…).
              </p>

              <div className="mt-4 relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Entrez votre ville ou département..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {['Nîmes', 'Avignon', 'Arles', 'Montpellier', 'Aix-en-Provence', 'Orange', 'Uzès'].map(
                  (quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => setCityQuery(quick)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                    >
                      {quick}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              {matchResult === null ? (
                <div className="rounded-2xl bg-white/10 border border-white/15 p-5 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
                    <Sparkles className="w-4 h-4" />
                    Couverture multi-régions
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        <strong>Occitanie :</strong> Gard (30), Hérault (34), Lozère (48), Aveyron (12)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        <strong>PACA :</strong> Bouches-du-Rhône (13), Vaucluse (84), Var (83)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        <strong>Auvergne-Rhône-Alpes :</strong> Drôme (26), Ardèche (07), Isère (38), Rhône (69)
                      </span>
                    </li>
                  </ul>
                </div>
              ) : matchResult.found && matchResult.zone ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-5">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    Zone couverte : {matchResult.matchedLabel}
                  </div>
                  <div className="mt-3 space-y-1.5 text-sm text-white">
                    <div>
                      <span className="text-slate-300">Secteur : </span>
                      <strong>{matchResult.zone.tier}</strong> ({matchResult.zone.region})
                    </div>
                    <div>
                      <span className="text-slate-300">Dépôt le plus proche : </span>
                      <strong className="text-amber-300">{matchResult.zone.nearestDepot}</strong>
                    </div>
                    <div className="text-xs text-emerald-200 pt-1">
                      <Truck className="w-3.5 h-3.5 inline mr-1" />
                      {matchResult.zone.estimatedDelivery}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-5">
                  <div className="font-bold text-amber-300 text-sm">
                    Nous intervenons dans toute la France !
                  </div>
                  <p className="text-xs text-slate-200 mt-2 leading-relaxed">
                    Pour « {cityQuery} », notre équipe ou notre réseau de partenaires régionaux
                    étudie votre projet sur-mesure. Appelez-nous au{' '}
                    <a href={COMPANY_INFO.phoneHref} className="underline font-bold text-white">
                      {COMPANY_INFO.phone}
                    </a>
                    .
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4 Depots Grid */}
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DEPOTS.map((depot) => (
            <div
              key={depot.id}
              className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-5 flex flex-col justify-between hover:border-cyan-400 hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-cyan-700">{depot.department}</span>
                  {depot.highlight && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                      {depot.highlight}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display font-bold text-xl text-slate-900">
                  {depot.city}{' '}
                  <span className="text-sm font-medium text-slate-500">({depot.postalCode})</span>
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-700">{depot.address}</p>
                <p className="mt-3 text-xs text-slate-600 leading-relaxed">{depot.specialty}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span>{depot.hours}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Map + Direct Call Strip */}
        <div className="mt-8 grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-200 min-h-[260px] bg-slate-100">
            <iframe
              title="Localisation Aérolithe Aramon / Théziers"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2874.9704980240836!2d4.615133650453594!3d43.89787774449077!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12b5c67f1256b07f%3A0x157e8ce9d4d93a4d!2sA%C3%A9rolithe!5e0!3m2!1sfr!2sfr!4v1557952409326!5m2!1sfr!2sfr"
              className="w-full h-full min-h-[260px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="lg:col-span-4 rounded-2xl bg-cyan-950 text-white p-6 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Besoin d’un conseil logistique ?
              </span>
              <h3 className="mt-2 font-display text-xl font-bold">
                Prestation ou Location ? Un doute, une question…
              </h3>
              <p className="mt-2 text-sm text-cyan-100/85 leading-relaxed">
                Fabrice Ranchon et l’équipe Aérolithe &amp; Oser vous conseillent gratuitement sur
                l’encombrement, l’alimentation électrique et la formule la plus rentable pour votre
                site.
              </p>
            </div>
            <div className="mt-5 space-y-2.5">
              <a
                href={COMPANY_INFO.phoneHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors"
              >
                <Phone className="w-4 h-4" />
                Appeler le {COMPANY_INFO.phone}
              </a>
              <p className="text-[11px] text-center text-cyan-200/80">
                Ligne dédiée Arbres de Noël : {COMPANY_INFO.phoneChristmas}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
