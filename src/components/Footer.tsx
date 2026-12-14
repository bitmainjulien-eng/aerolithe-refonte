import React, { useState } from 'react';
import { Phone, Mail, MapPin, Sparkles, Send, ExternalLink, CheckCircle2 } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { useQuote } from '../context/QuoteContext';

export const Footer: React.FC = () => {
  const { showToast } = useQuote();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast('Votre demande a bien été enregistrée ! Réponse sous 24h.');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <footer id="contact" className="bg-slate-950 text-slate-300">
      {/* Express Contact Band */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                Contact &amp; Devis Rapide
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-white">
                Parlons de votre prochain événement
              </h2>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                Un doute entre location et prestation animée ? Besoin d’un devis officiel pour une
                mairie, une école, un CSE ou un mariage ? Nous répondons rapidement 7j/7.
              </p>

              <div className="mt-6 space-y-3 text-sm">
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="flex items-center gap-3 text-white font-semibold hover:text-amber-300 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </span>
                  {COMPANY_INFO.phone} (Noël : {COMPANY_INFO.phoneChristmas})
                </a>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="flex items-center gap-3 text-white font-semibold hover:text-cyan-300 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-cyan-400/15 text-cyan-400 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </span>
                  {COMPANY_INFO.email}
                </a>
                <div className="flex items-center gap-3 text-slate-300">
                  <span className="w-9 h-9 rounded-xl bg-white/10 text-slate-300 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <span>29 rue des Charmettes, 30390 Aramon &amp; 67 chemin du Breuil, 13150 Boulbon</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
                {sent ? (
                  <div className="py-8 text-center">
                    <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                    <h3 className="mt-3 font-display text-xl font-bold text-white">
                      Message prêt à être traité !
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Merci ! Vous pouvez aussi nous joindre directement au {COMPANY_INFO.phone}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-4 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
                    >
                      Envoyer un autre message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Votre adresse e-mail *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nom@exemple.fr"
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Téléphone (optionnel)
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="06 00 00 00 00"
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Votre projet (date, lieu, nombre de participants, animations souhaitées) *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Ex : Anniversaire ou fête communale le 14 juin à Nîmes, environ 80 personnes..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-sm transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Envoyer ma demande de devis
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Links & Legal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div>
            <div className="flex items-center gap-2.5 text-white font-display font-bold text-base">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </span>
              Aérolithe &amp; Oser
            </div>
            <p className="mt-3 text-slate-400 leading-relaxed">
              Organisateurs d’animations ludiques et événementielles depuis plus de 20 ans. Gard
              (30), Vaucluse (84), Bouches-du-Rhône (13) et toute la France.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(COMPANY_INFO.socials).map(([key, url]) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-cyan-600 text-slate-200 hover:text-white capitalize font-semibold transition-colors"
                >
                  {key}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold uppercase tracking-wider mb-3">Navigation</h3>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#catalogue" className="hover:text-white">Catalogue complet (175)</a></li>
              <li><a href="#configurateur" className="hover:text-white">Configurateur d’événement</a></li>
              <li><a href="#formules" className="hover:text-white">Nos Formules &amp; Parc Éphémère</a></li>
              <li><a href="#zones" className="hover:text-white">Zones d’intervention &amp; Dépôts</a></li>
              <li><a href="#recrutement" className="hover:text-white">Recrutement Maîtres du Jeu</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold uppercase tracking-wider mb-3">
              Sites &amp; Partenaires
            </h3>
            <ul className="space-y-2 text-slate-400">
              {COMPANY_INFO.partners.map((p) => (
                <li key={p.name}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-cyan-300"
                  >
                    {p.name}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold uppercase tracking-wider mb-3">Mentions légales</h3>
            <div className="space-y-1.5 text-slate-400">
              <p>Aérolithe — Fabrice Ranchon · SIRET {COMPANY_INFO.legal.aerolithe.siret}</p>
              <p>Association OSER · SIRET {COMPANY_INFO.legal.oser.siret} · RNA {COMPANY_INFO.legal.oser.rna}</p>
              <p>Hébergement d’origine : O2switch (Clermont-Ferrand)</p>
              <p className="pt-2 text-slate-500">© {new Date().getFullYear()} Aérolithe &amp; Oser</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
