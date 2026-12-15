import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { QuoteProvider, useQuote } from './context/QuoteContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { EventConfigurator } from './components/EventConfigurator';
import { SpacePlanner } from './components/SpacePlanner';
import { FormulasAndParcSection } from './components/FormulasAndParcSection';
import { ZonesAndDepots } from './components/ZonesAndDepots';
import { TeamArtistsCareers } from './components/TeamArtistsCareers';
import { Footer } from './components/Footer';
import { QuoteDrawer } from './components/QuoteDrawer';
import type { CategoryId } from './data/catalog';

const ToastBanner: React.FC = () => {
  const { toast } = useQuote();
  if (!toast) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-950 text-white text-xs sm:text-sm font-semibold shadow-2xl border border-cyan-500/40">
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      <span>{toast}</span>
    </div>
  );
};

const MainApp: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onSelectCategory={setSelectedCategory} />
      <main className="flex-1">
        <Hero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickCategory={setSelectedCategory}
        />
        <CatalogSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <EventConfigurator />
        <SpacePlanner />
        <FormulasAndParcSection />
        <ZonesAndDepots />
        <TeamArtistsCareers />
      </main>
      <Footer />
      <QuoteDrawer />
      <ToastBanner />
    </div>
  );
};

export function App() {
  return (
    <QuoteProvider>
      <MainApp />
    </QuoteProvider>
  );
}

export default App;
