import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Ruler,
  RotateCw,
  Trash2,
  Plus,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Zap,
  LayoutGrid,
  ShoppingBag,
  Building,
  Sun,
  Download,
  Box,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { PRODUCTS, type Product } from '../data/catalog';
import { useQuote } from '../context/QuoteContext';
import { soundFX } from '../utils/sound';

interface PlacedItem {
  uid: string;
  product: Product;
  x: number; // meters from left
  y: number; // meters from top
  rotated: boolean;
  color: string;
}

interface SpacePlannerProps {
  onOpenAR: (product: Product) => void;
  externalAddProduct?: { product: Product; nonce: number } | null;
}

const BLOCK_COLORS = [
  'bg-cyan-600/90 border-cyan-200',
  'bg-amber-500/90 border-amber-200',
  'bg-rose-600/90 border-rose-200',
  'bg-indigo-600/90 border-indigo-200',
  'bg-emerald-600/90 border-emerald-200',
  'bg-orange-500/90 border-orange-200',
];

const VENUE_PRESETS = [
  { label: 'Salle des Fêtes', length: 18, width: 12, height: 4.5, outdoor: false },
  { label: 'Gymnase / Parc Éphémère', length: 30, width: 18, height: 7.0, outdoor: false },
  { label: 'Jardin Privé', length: 12, width: 8, height: 8.0, outdoor: true },
  { label: "Hall d'Entreprise", length: 14, width: 10, height: 3.5, outdoor: false },
];

export const SpacePlanner: React.FC<SpacePlannerProps> = ({
  onOpenAR,
  externalAddProduct,
}) => {
  const { items: quoteItems, addProduct, setIsCartOpen, showToast } = useQuote();
  const [roomLength, setRoomLength] = useState(18);
  const [roomWidth, setRoomWidth] = useState(12);
  const [ceilingHeight, setCeilingHeight] = useState(4.5);
  const [isOutdoor, setIsOutdoor] = useState(false);
  const [useSafetyMargin, setUseSafetyMargin] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState('');

  // Strictly verified room-plannable items ONLY (zero guessed sizes!)
  const verifiedLibrary = useMemo(
    () => PRODUCTS.filter((p) => p.dimensionsM !== null && p.dimensionsM.plannableInRoom),
    []
  );

  const filteredLibrary = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    if (!q) return verifiedLibrary;
    return verifiedLibrary.filter((p) =>
      `${p.name} ${p.categoryLabel} ${p.dimensionsM?.label ?? ''}`.toLowerCase().includes(q)
    );
  }, [verifiedLibrary, libraryQuery]);

  // Pre-populate 3 authentic dimension-verified flagship structures that fit cleanly under 4.5m
  const [placed, setPlaced] = useState<PlacedItem[]>(() => {
    const starterIds = ['prod-30', 'prod-61', 'prod-46']; // Monde Marin Nemo (4.7x4x3.5m), Petit Manège (3x2.15x2.42m), CabinePhoto (1.7x0.84x2.1m)
    const coords = [
      { x: 1.0, y: 1.5 },
      { x: 9.5, y: 2.0 },
      { x: 14.5, y: 2.0 },
    ];
    const init: PlacedItem[] = [];
    starterIds.forEach((id, idx) => {
      const prod = verifiedLibrary.find((p) => p.id === id) ?? verifiedLibrary[idx];
      if (prod && prod.dimensionsM) {
        init.push({
          uid: `init-${idx}-${prod.id}`,
          product: prod,
          x: coords[idx].x,
          y: coords[idx].y,
          rotated: false,
          color: BLOCK_COLORS[idx % BLOCK_COLORS.length],
        });
      }
    });
    return init;
  });

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{
    uid: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const getEffectiveDims = (prod: Product) => {
    const d = prod.dimensionsM!;
    const len = useSafetyMargin && d.clearanceLength ? d.clearanceLength : d.length;
    const wid = useSafetyMargin && d.clearanceWidth ? d.clearanceWidth : d.width;
    const hgt = useSafetyMargin && d.clearanceHeight ? d.clearanceHeight : d.height;
    return { len, wid, hgt };
  };

  const getItemSize = (item: PlacedItem) => {
    const { len, wid, hgt } = getEffectiveDims(item.product);
    return {
      w: item.rotated ? wid : len,
      h: item.rotated ? len : wid,
      heightM: hgt,
    };
  };

  const addItemToRoom = (product: Product) => {
    if (!product.dimensionsM) return;
    const { len, wid, hgt } = getEffectiveDims(product);
    const tooTall = !isOutdoor && hgt > ceilingHeight;
    if (tooTall) {
      soundFX.playWarning();
    } else {
      soundFX.playPop();
    }
    setPlaced((prev) => [
      ...prev,
      {
        uid: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        product,
        x: Math.max(0.4, Math.min(Math.max(0.4, roomLength - len - 0.4), ((prev.length * 2.5) % Math.max(2, roomLength - 3)))),
        y: Math.max(0.4, Math.min(Math.max(0.4, roomWidth - wid - 0.4), ((prev.length * 1.6) % Math.max(2, roomWidth - 3)))),
        rotated: false,
        color: BLOCK_COLORS[prev.length % BLOCK_COLORS.length],
      },
    ]);
  };

  // Support adding a product directly from Catalog / AR Modal
  useEffect(() => {
    if (externalAddProduct?.product?.dimensionsM) {
      addItemToRoom(externalAddProduct.product);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalAddProduct]);

  const applyPreset = (preset: (typeof VENUE_PRESETS)[number]) => {
    soundFX.playClick();
    setRoomLength(preset.length);
    setRoomWidth(preset.width);
    setCeilingHeight(preset.height);
    setIsOutdoor(preset.outdoor);
  };

  const importFromCart = () => {
    if (quoteItems.length === 0) {
      soundFX.playWarning();
      showToast('Votre panier de devis est vide pour le moment.');
      return;
    }
    const imported: PlacedItem[] = [];
    let skipped = 0;
    let cursorX = 0.8;
    let cursorY = 0.8;
    let rowMaxH = 0;

    quoteItems.forEach((qi, idx) => {
      const prod = PRODUCTS.find((p) => p.id === qi.id);
      if (!prod || !prod.dimensionsM) {
        skipped++;
        return;
      }
      const w = prod.dimensionsM.length;
      const h = prod.dimensionsM.width;
      if (cursorX + w > roomLength - 0.5) {
        cursorX = 0.8;
        cursorY += rowMaxH + 1;
        rowMaxH = 0;
      }
      imported.push({
        uid: `cart-${idx}-${prod.id}`,
        product: prod,
        x: Math.max(0.3, Math.min(Math.max(0.3, roomLength - w), cursorX)),
        y: Math.max(0.3, Math.min(Math.max(0.3, roomWidth - h), cursorY)),
        rotated: false,
        color: BLOCK_COLORS[idx % BLOCK_COLORS.length],
      });
      cursorX += w + 1;
      rowMaxH = Math.max(rowMaxH, h);
    });

    if (imported.length > 0) {
      soundFX.playShuffle();
      setPlaced(imported);
      showToast(
        skipped > 0
          ? `${imported.length} structure(s) à dimensions vérifiées importée(s) (${skipped} formule/service ignoré).`
          : `${imported.length} structure(s) importée(s) sur le plan !`
      );
    } else {
      soundFX.playWarning();
      showToast(" Les articles du panier n'ont pas d'emprise au sol fixe à placer.");
    }
  };

  const autoArrange = () => {
    soundFX.playShuffle();
    let cursorX = 0.8;
    let cursorY = 0.8;
    let rowMaxH = 0;
    const margin = 0.9;

    setPlaced((prev) =>
      prev.map((item) => {
        const { w, h } = getItemSize(item);
        if (cursorX + w > roomLength - 0.4) {
          cursorX = 0.8;
          cursorY += rowMaxH + margin;
          rowMaxH = 0;
        }
        const nextX = Math.max(0.2, Math.min(Math.max(0.2, roomLength - w - 0.2), cursorX));
        const nextY = Math.max(0.2, Math.min(Math.max(0.2, roomWidth - h - 0.2), cursorY));
        cursorX += w + margin;
        rowMaxH = Math.max(rowMaxH, h);
        return { ...item, x: Number(nextX.toFixed(1)), y: Number(nextY.toFixed(1)) };
      })
    );
  };

  const rotateItem = (uid: string) => {
    soundFX.playPop();
    setPlaced((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, rotated: !item.rotated } : item))
    );
  };

  const removeItem = (uid: string) => {
    soundFX.playRemove();
    setPlaced((prev) => prev.filter((i) => i.uid !== uid));
  };

  const handlePointerDown = (e: React.PointerEvent, item: PlacedItem) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickMeterX = ((e.clientX - rect.left) / rect.width) * roomLength;
    const clickMeterY = ((e.clientY - rect.top) / rect.height) * roomWidth;
    draggingRef.current = {
      uid: item.uid,
      offsetX: clickMeterX - item.x,
      offsetY: clickMeterY - item.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    if (!drag || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const pointerX = ((e.clientX - rect.left) / rect.width) * roomLength;
    const pointerY = ((e.clientY - rect.top) / rect.height) * roomWidth;

    setPlaced((prev) =>
      prev.map((item) => {
        if (item.uid !== drag.uid) return item;
        const { w, h } = getItemSize(item);
        const rawX = Math.round((pointerX - drag.offsetX) * 4) / 4;
        const rawY = Math.round((pointerY - drag.offsetY) * 4) / 4;
        const clampedX = Math.max(0, Math.min(Math.max(0, roomLength - w), rawX));
        const clampedY = Math.max(0, Math.min(Math.max(0, roomWidth - h), rawY));
        return { ...item, x: clampedX, y: clampedY };
      })
    );
  };

  const handlePointerUp = () => {
    if (draggingRef.current) {
      draggingRef.current = null;
      soundFX.playClick();
    }
  };

  const diagnostics = useMemo(() => {
    const roomArea = roomLength * roomWidth;
    let usedArea = 0;
    let outletsNeeded = 0;
    const ceilingIssues: string[] = [];
    const outOfBounds: string[] = [];
    let overlapCount = 0;

    placed.forEach((item, idx) => {
      const { w, h, heightM } = getItemSize(item);
      usedArea += w * h;
      outletsNeeded += item.product.dimensionsM?.outlets220V ?? 0;
      if (!isOutdoor && heightM > ceilingHeight) {
        ceilingIssues.push(`${item.product.name} (${heightM}m)`);
      }
      if (item.x + w > roomLength + 0.1 || item.y + h > roomWidth + 0.1) {
        outOfBounds.push(item.product.name);
      }
      for (let j = idx + 1; j < placed.length; j++) {
        const other = placed[j];
        const oSize = getItemSize(other);
        const overlaps =
          item.x < other.x + oSize.w - 0.1 &&
          item.x + w > other.x + 0.1 &&
          item.y < other.y + oSize.h - 0.1 &&
          item.y + h > other.y + 0.1;
        if (overlaps) overlapCount++;
      }
    });

    const occupancyPct = Math.min(100, Math.round((usedArea / roomArea) * 100));
    const status: 'ok' | 'tight' | 'alert' =
      ceilingIssues.length > 0 || outOfBounds.length > 0 || occupancyPct > 80
        ? 'alert'
        : occupancyPct > 60 || overlapCount > 0
          ? 'tight'
          : 'ok';

    return {
      roomArea,
      usedArea: Math.round(usedArea * 10) / 10,
      occupancyPct,
      outletsNeeded,
      ceilingIssues,
      outOfBounds,
      overlapCount,
      status,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed, roomLength, roomWidth, ceilingHeight, isOutdoor, useSafetyMargin]);

  const sendPlanToQuote = () => {
    if (placed.length === 0) {
      soundFX.playWarning();
      return;
    }
    placed.forEach((p) => addProduct(p.product, 'livraison'));
    soundFX.playSuccess();
    setIsCartOpen(true);
  };

  const activeArDefault = placed[0]?.product ?? verifiedLibrary[0];

  return (
    <section id="espace" className="py-16 sm:py-20 bg-slate-950 text-white relative overflow-hidden border-b border-cyan-500/20">
      {/* Architectural blueprint dots */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#22d3ee_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Highlighted Spotlight Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-md">
                <Sparkles className="w-3.5 h-3.5" />
                Outil Exclusif · Plan 2D &amp; Réalité Augmentée 3D
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {verifiedLibrary.length} structures aux dimensions officielles vérifiées
              </span>
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-white">
              Testez la place exacte dans votre bâtiment &amp; projetez en 3D / AR
            </h2>
            <p className="mt-2 text-slate-300 text-sm sm:text-base leading-relaxed">
              Réglez les dimensions de votre salle, gymnase ou jardin, déplacez nos structures aux{' '}
              <strong className="text-white">côtes réelles vérifiées</strong> et cliquez sur{' '}
              <strong className="text-cyan-300">« 3D / AR »</strong> sur n’importe quelle structure
              pour la visualiser à taille réelle 1:1 dans votre environnement.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {activeArDefault && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playPop();
                  onOpenAR(activeArDefault);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg shadow-orange-500/20 cursor-pointer transition-all"
              >
                <Box className="w-4 h-4" />
                Ouvrir le Module 3D &amp; AR (1:1)
              </button>
            )}
            <button
              type="button"
              onClick={importFromCart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 text-cyan-300" />
              Importer devis ({quoteItems.length})
            </button>
            <button
              type="button"
              onClick={autoArrange}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
            >
              <LayoutGrid className="w-4 h-4" />
              Rangement auto
            </button>
          </div>
        </div>

        {/* Venue Presets + Dimensions Bar */}
        <div className="mt-7 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400 mr-1">Lieux types :</span>
              {VENUE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-600 text-slate-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {preset.label} ({preset.length}×{preset.width}m)
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setUseSafetyMargin((v) => !v);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  useSafetyMargin
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {useSafetyMargin ? '✓ Espace souhaité inclus' : '+ Inclure marges de sécurité'}
              </button>

              <div className="inline-flex bg-slate-950 rounded-xl p-1 border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setIsOutdoor(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    !isOutdoor ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" /> Intérieur
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setIsOutdoor(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    isOutdoor ? 'bg-amber-400 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Plein air
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 grid sm:grid-cols-3 gap-6">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Longueur du bâtiment / terrain</span>
                <span className="text-cyan-300 font-bold">{roomLength} m</span>
              </div>
              <input
                type="range"
                min={6}
                max={40}
                step={1}
                value={roomLength}
                onChange={(e) => setRoomLength(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Largeur du bâtiment / terrain</span>
                <span className="text-cyan-300 font-bold">{roomWidth} m</span>
              </div>
              <input
                type="range"
                min={5}
                max={25}
                step={1}
                value={roomWidth}
                onChange={(e) => setRoomWidth(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div className={isOutdoor ? 'opacity-40 pointer-events-none' : ''}>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-300">Hauteur sous plafond</span>
                <span className="text-amber-300 font-bold">
                  {isOutdoor ? 'Illimitée (Plein air)' : `${ceilingHeight.toFixed(1)} m`}
                </span>
              </div>
              <input
                type="range"
                min={2.5}
                max={8.0}
                step={0.5}
                value={ceilingHeight}
                onChange={(e) => setCeilingHeight(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Main Workspace: 2D Blueprint Canvas + Right Verified Library */}
        <div className="mt-7 grid lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Scaled 2D Floor Plan */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-3">
                <span className="inline-flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-cyan-400" />
                  Plan à l’échelle 1m×1m :{' '}
                  <strong className="text-white">
                    {roomLength}m × {roomWidth}m
                  </strong>{' '}
                  ({diagnostics.roomArea} m²)
                </span>
                <span className="hidden sm:inline">
                  Glissez pour déplacer · ↻ Pivoter 90° · <strong>3D/AR</strong> pour projeter en taille réelle
                </span>
              </div>

              {/* Blueprint Container */}
              <div
                ref={canvasRef}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{ aspectRatio: `${roomLength} / ${roomWidth}` }}
                className="relative w-full max-h-[470px] mx-auto rounded-2xl bg-[#091526] border-2 border-cyan-400/50 overflow-hidden select-none touch-none shadow-inner"
              >
                {/* 1m x 1m CSS Grid */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-25"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(34,211,238,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.45) 1px, transparent 1px)',
                    backgroundSize: `${100 / roomLength}% ${100 / roomWidth}%`,
                  }}
                />

                {/* Placed Animations */}
                {placed.map((item) => {
                  const { w, h, heightM } = getItemSize(item);
                  const tooTall = !isOutdoor && heightM > ceilingHeight;
                  const out = item.x + w > roomLength + 0.1 || item.y + h > roomWidth + 0.1;

                  return (
                    <div
                      key={item.uid}
                      title={`${item.product.name} — ${w} × ${h} m · Hauteur ${heightM} m`}
                      onPointerDown={(e) => handlePointerDown(e, item)}
                      style={{
                        left: `${(item.x / roomLength) * 100}%`,
                        top: `${(item.y / roomWidth) * 100}%`,
                        width: `${Math.min(100, (w / roomLength) * 100)}%`,
                        height: `${Math.min(100, (h / roomWidth) * 100)}%`,
                      }}
                      className={`absolute rounded-xl border-2 p-1.5 sm:p-2 flex flex-col justify-between cursor-grab active:cursor-grabbing shadow-lg transition-shadow hover:z-20 overflow-hidden ${
                        tooTall || out
                          ? 'bg-rose-600/90 border-rose-200 ring-2 ring-rose-400'
                          : item.color
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-[10px] sm:text-xs font-extrabold text-white leading-tight line-clamp-2 drop-shadow-xs">
                          {item.product.name}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playPop();
                              onOpenAR(item.product);
                            }}
                            title="Visualiser en 3D / AR échelle 1:1"
                            className="px-1.5 py-0.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-[9px] font-extrabold cursor-pointer"
                          >
                            3D/AR
                          </button>
                          <button
                            type="button"
                            onClick={() => rotateItem(item.uid)}
                            title="Pivoter à 90°"
                            className="p-1 rounded-md bg-slate-950/45 hover:bg-slate-950/80 text-white cursor-pointer"
                          >
                            <RotateCw className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.uid)}
                            title="Retirer du plan"
                            className="p-1 rounded-md bg-slate-950/45 hover:bg-rose-700 text-white cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-bold text-white/95">
                        <span>
                          {w}×{h}m
                        </span>
                        <span>
                          H {heightM}m {tooTall ? '⚠️' : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {placed.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm text-center p-6">
                    Cliquez sur une structure à droite pour la déposer à l’échelle dans votre
                    bâtiment.
                  </div>
                )}
              </div>

              {/* Live Metrics Strip */}
              <div className="mt-5 grid sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Occupation au sol</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-display font-extrabold text-xl text-white">
                      {diagnostics.occupancyPct}%
                    </span>
                    <span className="text-xs text-slate-400">
                      {diagnostics.usedArea} / {diagnostics.roomArea} m²
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${diagnostics.occupancyPct}%` }}
                      className={`h-full rounded-full transition-all ${
                        diagnostics.occupancyPct > 80
                          ? 'bg-rose-500'
                          : diagnostics.occupancyPct > 60
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-400" /> Alimentation électrique
                  </div>
                  <div className="mt-1 font-display font-extrabold text-xl text-white">
                    {diagnostics.outletsNeeded} prise{diagnostics.outletsNeeded > 1 ? 's' : ''} 220V
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Circuits 16A vérifiés
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border ${
                    diagnostics.status === 'alert'
                      ? 'bg-rose-950/60 border-rose-500/50'
                      : diagnostics.status === 'tight'
                        ? 'bg-amber-950/50 border-amber-500/40'
                        : 'bg-emerald-950/50 border-emerald-500/40'
                  }`}
                >
                  <div className="text-[11px] font-bold flex items-center gap-1.5">
                    {diagnostics.status === 'ok' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">Agencement validé</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        <span className="text-amber-300">Point de vigilance</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-200 mt-1 leading-snug">
                    {diagnostics.ceilingIssues.length > 0
                      ? `Plafond trop bas pour : ${diagnostics.ceilingIssues.join(', ')}`
                      : diagnostics.outOfBounds.length > 0
                        ? `Dépasse de la salle : ${diagnostics.outOfBounds.join(', ')}`
                        : diagnostics.overlapCount > 0
                          ? `${diagnostics.overlapCount} chevauchement(s) — cliquez sur « Rangement auto »`
                          : diagnostics.occupancyPct > 60
                            ? 'Espace dense : gardez ~1,5m de circulation autour des structures.'
                            : 'Circulation fluide et hauteurs sous plafond respectées !'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Searchable Library of ALL Verified Structures */}
          <div className="lg:col-span-4 rounded-3xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Structures vérifiées ({filteredLibrary.length})
                </h3>
                <span className="text-[11px] text-cyan-300 font-semibold">{placed.length} sur le plan</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Uniquement les équipements dont les côtes exactes sont certifiées.
              </p>

              {/* Quick Search inside Verified Structures */}
              <div className="mt-3 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={libraryQuery}
                  onChange={(e) => setLibraryQuery(e.target.value)}
                  placeholder="Chercher : Toboggan, Rodéo, Safari, Manège..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="mt-3 space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {filteredLibrary.map((prod) => {
                  const d = prod.dimensionsM!;
                  const tooTall = !isOutdoor && d.height > ceilingHeight;
                  return (
                    <div
                      key={prod.id}
                      className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-2 transition-all"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{prod.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-cyan-300 font-semibold">{d.label}</span>
                          {tooTall && (
                            <span className="text-rose-400 font-bold">· Plafond bas</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playPop();
                            onOpenAR(prod);
                          }}
                          title="Voir en 3D & Réalité Augmentée 1:1"
                          className="px-2 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-slate-950 text-[10px] font-extrabold transition-colors cursor-pointer"
                        >
                          3D/AR
                        </button>
                        <button
                          type="button"
                          onClick={() => addItemToRoom(prod)}
                          title="Poser sur le plan 2D"
                          className="w-7 h-7 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={sendPlanToQuote}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Ajouter ces {placed.length} structures au devis
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
