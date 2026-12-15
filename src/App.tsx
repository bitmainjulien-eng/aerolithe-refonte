import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { QuoteProvider, useQuote } from './context/QuoteContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SpacePlanner } from './components/SpacePlanner';
import { CatalogSection } from './components/CatalogSection';
import { EventConfigurator } from './components/EventConfigurator';
import { FormulasAndParcSection } from './components/FormulasAndParcSection';
import { ZonesAndDepots } from './components/ZonesAndDepots';
import { TeamArtistsCareers } from './components/TeamArtistsCareers';
import { Footer } from './components/Footer';
import { QuoteDrawer } from './components/QuoteDrawer';
import { ARViewerModal } from './components/ARViewerModal';
import { PRODUCTS, type CategoryId, type Product } from './data/catalog';
import { soundFX } from './utils/sound';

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
  const { showToast } = useQuote();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [arProduct, setArProduct] = useState<Product | null>(null);
  const [externalPlanAdd, setExternalPlanAdd] = useState<{
    product: Product;
    nonce: number;
  } | null>(null);

  // Auto-open 3D/AR modal when arriving via mobile QR code deep-link (?ar=prod-XX)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const arId = params.get('ar');
    if (arId) {
      const target = PRODUCTS.find((p) => p.id === arId && p.dimensionsM !== null);
      if (target) {
        setArProduct(target);
      }
    }
  }, []);

  const handleLaunchDefaultAR = () => {
    soundFX.playPop();
    const flagship =
      PRODUCTS.find((p) => p.id === 'prod-96' && p.dimensionsM) ??
      PRODUCTS.find((p) => p.dimensionsM !== null && p.dimensionsM.plannableInRoom) ??
      null;
    setArProduct(flagship);
  };

  const handleSendTo2DPlan = (product: Product) => {
    if (!product.dimensionsM) return;
    setExternalPlanAdd({ product, nonce: Date.now() });
    showToast(`« ${product.name} » déposé sur votre Plan de Bâtiment 2D !`);
    document.getElementById('espace')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onSelectCategory={setSelectedCategory} />
      <main className="flex-1">
        <Hero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickCategory={setSelectedCategory}
          onLaunchAR={handleLaunchDefaultAR}
        />
        {/* 2D Building Space Planner & 3D/AR Launcher highlighted right at the top! */}
        <SpacePlanner
          onOpenAR={setArProduct}
          externalAddProduct={externalPlanAdd}
        />
        <CatalogSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAR={setArProduct}
          onSendTo2DPlan={handleSendTo2DPlan}
        />
        <EventConfigurator />
        <FormulasAndParcSection />
        <ZonesAndDepots />
        <TeamArtistsCareers />
      </main>
      <Footer />
      <QuoteDrawer />
      <ARViewerModal
        product={arProduct}
        onClose={() => setArProduct(null)}
        onSelectProduct={setArProduct}
        onSendTo2DPlan={handleSendTo2DPlan}
      />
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
