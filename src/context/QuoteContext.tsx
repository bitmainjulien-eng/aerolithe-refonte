import React, { createContext, useContext, useState } from 'react';
import type { Product, ServiceTier, SupervisionType } from '../data/catalog';
import { soundFX } from '../utils/sound';

export interface QuoteItem {
  id: string;
  name: string;
  categoryLabel: string;
  supervisionType: SupervisionType;
  image: string;
  fallbackImage: string;
  tier: ServiceTier;
  tiers: Product['tiers'];
  quantity: number;
  isFormula?: boolean;
}

interface QuoteContextType {
  items: QuoteItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  priceMode: 'TTC' | 'HT';
  setPriceMode: (mode: 'TTC' | 'HT') => void;
  formatPrice: (priceTTC: number) => string;
  addProduct: (product: Product, tier?: ServiceTier) => void;
  addFormula: (id: string, name: string, priceTTC: number) => void;
  removeItem: (id: string) => void;
  updateTier: (id: string, tier: ServiceTier) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  totalTTC: number;
  totalCount: number;
  toast: string | null;
  showToast: (msg: string) => void;
}

const QuoteContext = createContext<QuoteContextType | null>(null);

export const QuoteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [priceMode, setPriceMode] = useState<'TTC' | 'HT'>('TTC');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const formatPrice = (priceTTC: number) => {
    const val = priceMode === 'TTC' ? priceTTC : Math.round((priceTTC / 1.2) * 100) / 100;
    const formatted = Number.isInteger(val)
      ? val.toLocaleString('fr-FR')
      : val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${formatted} € ${priceMode}`;
  };

  const addProduct = (product: Product, tier: ServiceTier = 'location') => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1, tier } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          categoryLabel: product.categoryLabel,
          supervisionType: product.supervisionType,
          image: product.image,
          fallbackImage: product.fallbackImage,
          tier,
          tiers: product.tiers,
          quantity: 1,
        },
      ];
    });
    soundFX.playAddCart();
    showToast(`« ${product.name} » ajouté au panier de devis`);
  };

  const addFormula = (id: string, name: string, priceTTC: number) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id,
          name,
          categoryLabel: 'Formule Clé en Main',
          supervisionType: 'shared',
          image: 'images/hero-event.jpg',
          fallbackImage: 'images/hero-event.jpg',
          tier: 'livraison',
          tiers: {
            location: priceTTC,
            livraison: priceTTC,
            animation3h: priceTTC,
            animation5h: priceTTC,
          },
          quantity: 1,
          isFormula: true,
        },
      ];
    });
    soundFX.playAddCart();
    showToast(`« ${name} » ajoutée au panier de devis`);
  };

  const removeItem = (id: string) => {
    soundFX.playRemove();
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateTier = (id: string, tier: ServiceTier) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, tier } : i)));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const totalTTC = items.reduce((sum, item) => sum + item.tiers[item.tier] * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <QuoteContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        priceMode,
        setPriceMode,
        formatPrice,
        addProduct,
        addFormula,
        removeItem,
        updateTier,
        updateQuantity,
        clearCart,
        totalTTC,
        totalCount,
        toast,
        showToast,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
};

export const useQuote = () => {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote must be used inside QuoteProvider');
  return ctx;
};
