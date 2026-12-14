import React, { useState } from 'react';
import {
  Sparkles,
  Briefcase,
  HeartHandshake,
  ExternalLink,
  CheckCircle2,
  Send,
  Music,
  Award,
} from 'lucide-react';
import { ARTISTS_ROSTER, COMPANY_INFO, JOB_POSTINGS } from '../data/company';
import { useQuote } from '../context/QuoteContext';

export const TeamArtistsCareers: React.FC = () => {
  const { showToast } = useQuote();
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidateMessage, setCandidateMessage] = useState('');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Candidature préparée pour « ${selectedJob} » (${COMPANY_INFO.recruitmentEmail})`);
    setSelectedJob(null);
    setCandidateName('');
    setCandidateEmail('');
    setCandidateMessage('');
  };

  return (
    <section id="equipe" className="py-20 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* 1. LES ARTISTES */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold uppercase tracking-wider">
                <Music className="w-3.5 h-3.5" />
                Les Artistes &amp; Spectacles
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                Un plateau d’artistes professionnels sur-mesure
              </h2>
              <p className="mt-2 text-slate-600 text-sm sm:text-base">
                Au-delà de nos 175 équipements, nous programmons des artistes visuels, musiciens et
                performers pour sublimer vos mariages, marchés, arbres de Noël et soirées corporate.
              </p>
            </div>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-cyan-700 text-white text-sm font-bold transition-colors shrink-0 self-start md:self-auto"
            >
              Demander un casting artiste
            </a>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ARTISTS_ROSTER.map((cat) => (
              <div
                key={cat.title}
                className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all"
              >
                <h3 className="font-display font-bold text-lg text-slate-900">{cat.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cat.examples.map((ex) => (
                    <span
                      key={ex}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. QUI SOMMES-NOUS : AÉROLITHE & ASSOCIATION OSER + HELLOASSO */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                Qui sommes-nous ? · Plus de 20 ans de terrain
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-slate-900">
                La synergie d’Aérolithe &amp; de l’Association OSER
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                Fondée en 2005 pour l’<strong>Association OSER</strong> (Théziers) et en 2012 pour{' '}
                <strong>Aérolithe</strong> (dirigée par Fabrice Ranchon à Aramon), notre équipe
                réunit la souplesse associative (notamment pour les écoles, APE et Parcs Éphémères)
                et la rigueur d’une agence événementielle professionnelle équipée de matériel certifié.
              </p>

              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="font-display font-bold text-slate-900">
                    {COMPANY_INFO.legal.aerolithe.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                    <div>{COMPANY_INFO.legal.aerolithe.address}</div>
                    <div>SIRET : {COMPANY_INFO.legal.aerolithe.siret} · APE {COMPANY_INFO.legal.aerolithe.ape}</div>
                    <div>TVA : {COMPANY_INFO.legal.aerolithe.tva}</div>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="font-display font-bold text-slate-900">
                    {COMPANY_INFO.legal.oser.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                    <div>{COMPANY_INFO.legal.oser.address}</div>
                    <div>SIRET : {COMPANY_INFO.legal.oser.siret} · RNA {COMPANY_INFO.legal.oser.rna}</div>
                    <div>TVA : {COMPANY_INFO.legal.oser.tva}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900 text-white p-6 shadow-lg">
                <div className="inline-flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  <HeartHandshake className="w-4 h-4" />
                  Paiement sécurisé Association OSER
                </div>
                <h3 className="mt-2 font-display text-xl font-bold">
                  Régler un acompte ou une participation via HelloAsso
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  L’Association OSER utilise la plateforme sécurisée française{' '}
                  <strong>HelloAsso</strong> pour faciliter vos règlements en ligne d’acomptes,
                  cotisations ou participations événements.
                </p>
                <a
                  href={COMPANY_INFO.helloAssoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm transition-colors"
                >
                  Accéder au paiement HelloAsso
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3. PORTAIL RECRUTEMENT DÉDIÉ (séparé proprement du catalogue produits !) */}
        <div id="recrutement">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                <Briefcase className="w-3.5 h-3.5" />
                Nous recrutons · Saison 2026 / 2027
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                Rejoignez l’équipe des Maîtres du Jeu !
              </h2>
              <p className="mt-2 text-slate-600 text-sm sm:text-base max-w-2xl">
                Candidatures directes sur{' '}
                <a
                  href={`mailto:${COMPANY_INFO.recruitmentEmail}`}
                  className="font-semibold text-cyan-700 underline"
                >
                  {COMPANY_INFO.recruitmentEmail}
                </a>{' '}
                — Extras week-end, CDD 6 à 12 mois, saisonniers Noël 2026, auto-entrepreneurs et
                stages.
              </p>
            </div>
          </div>

          <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {JOB_POSTINGS.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      {job.period}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">{job.location}</span>
                  </div>
                  <h3 className="mt-3 font-display font-bold text-lg text-slate-900">
                    {job.title}
                  </h3>
                  <div className="text-xs font-semibold text-cyan-700 mt-0.5">{job.contract}</div>
                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{job.summary}</p>
                  <ul className="mt-3 space-y-1">
                    {job.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-1.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedJob(job.title)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Postuler en 1 minute
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-display font-bold text-xl text-slate-900">
              Candidature — {selectedJob}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Transmis à l’équipe recrutement ({COMPANY_INFO.recruitmentEmail})
            </p>
            <form onSubmit={handleApply} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Nom et prénom"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="Votre adresse e-mail"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <textarea
                rows={4}
                required
                value={candidateMessage}
                onChange={(e) => setCandidateMessage(e.target.value)}
                placeholder="Parlez-nous de votre expérience, disponibilités, permis B..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Envoyer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
