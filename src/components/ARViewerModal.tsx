import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@google/model-viewer';
import QRCode from 'qrcode';
import {
  X,
  Box,
  Smartphone,
  Camera,
  CameraOff,
  User,
  Maximize2,
  CheckCircle2,
  Zap,
  Scale,
  Ruler,
  Plus,
  LayoutGrid,
  QrCode,
} from 'lucide-react';
import { PRODUCTS, type Product } from '../data/catalog';
import { generateStructureGlbUrl } from '../utils/generateStructureGlb';
import { useQuote } from '../context/QuoteContext';
import { soundFX } from '../utils/sound';

interface ARViewerModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (p: Product) => void;
  onSendTo2DPlan?: (p: Product) => void;
}

export const ARViewerModal: React.FC<ARViewerModalProps> = ({
  product,
  onClose,
  onSelectProduct,
  onSendTo2DPlan,
}) => {
  const { addProduct } = useQuote();
  const [glbUrl, setGlbUrl] = useState<string | null>(null);
  const [loading3D, setLoading3D] = useState(false);
  const [showHuman, setShowHuman] = useState(true);
  const [showClearance, setShowClearance] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [showQrPanel, setShowQrPanel] = useState(false);

  // Live Camera overlay fallback (for laptops / browsers without native WebXR)
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const arReadyProducts = useMemo(
    () => PRODUCTS.filter((p) => p.dimensionsM !== null && p.dimensionsM.plannableInRoom),
    []
  );

  // Generate 1:1 GLB whenever product or scale helper toggles change
  useEffect(() => {
    if (!product || !product.dimensionsM) return;
    let cancelled = false;
    let createdUrl: string | null = null;
    setLoading3D(true);

    generateStructureGlbUrl(product, {
      includeHumanRef: showHuman,
      includeClearanceZone: showClearance,
    })
      .then((url) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setGlbUrl(url);
        setLoading3D(false);
      })
      .catch(() => {
        if (!cancelled) setLoading3D(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [product, showHuman, showClearance]);

  // Generate deep-link QR code for mobile AR (?ar=prod-XX)
  useEffect(() => {
    if (!product) return;
    const baseUrl =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'https://bitmainjulien-eng.github.io/aerolithe-refonte/'
        : `${window.location.origin}${window.location.pathname}`;
    const arLink = `${baseUrl}?ar=${encodeURIComponent(product.id)}`;

    QRCode.toDataURL(arLink, {
      width: 220,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [product]);

  // Stop live camera stream on unmount or modal close
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const toggleLiveCamera = async () => {
    soundFX.playClick();
    if (cameraActive) {
      stopCamera();
      return;
    }
    setCameraError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Votre navigateur n'autorise pas l'accès caméra ici. Scannez le QR code sur mobile !");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setCameraError(
        "Accès caméra refusé ou indisponible. Utilisez la vue 3D 360° ou scannez le QR code avec votre téléphone."
      );
    }
  };

  if (!product || !product.dimensionsM) return null;
  const dims = product.dimensionsM;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visualisation 3D et Réalité Augmentée — ${product.name}`}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={() => {
        stopCamera();
        onClose();
      }}
    >
      <div
        className="bg-slate-900 text-white border border-slate-700/80 rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl my-auto flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header + Structure Switcher */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-slate-950 flex items-center justify-center shrink-0">
              <Box className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                  Module 3D &amp; Réalité Augmentée · Échelle Réelle 1:1
                </span>
              </div>
              <select
                value={product.id}
                onChange={(e) => {
                  const next = arReadyProducts.find((p) => p.id === e.target.value);
                  if (next) {
                    soundFX.playPop();
                    onSelectProduct(next);
                  }
                }}
                aria-label="Choisir une structure à visualiser en 3D et AR"
                className="mt-0.5 bg-transparent font-display font-extrabold text-base sm:text-lg text-white focus:outline-none cursor-pointer max-w-[260px] sm:max-w-md truncate"
              >
                {arReadyProducts.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.name} ({p.dimensionsM?.label})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            aria-label="Fermer la vue 3D / AR"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Body: 3D/AR Viewport + Right Specs & AR Launch Controls */}
        <div className="overflow-y-auto grid lg:grid-cols-12 flex-1">
          {/* Left 3D / Camera AR Viewport */}
          <div className="lg:col-span-8 relative min-h-[340px] sm:min-h-[400px] bg-gradient-to-b from-slate-950 via-[#0b192c] to-slate-900 flex flex-col justify-between overflow-hidden">
            {/* Live Camera Feed Background when Camera Mode is active */}
            {cameraActive && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
            )}

            {/* Subtle Blueprint Floor Grid when NOT in camera mode */}
            {!cameraActive && (
              <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:22px_22px]" />
            )}

            {/* Top Floating Overlay Badges */}
            <div className="relative z-10 p-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-500/40 text-xs font-bold text-cyan-300">
                1 unité = 1,00 mètre réel · {dims.label}
              </span>
              {cameraActive && (
                <span className="px-3 py-1 rounded-full bg-rose-600/90 text-white text-xs font-extrabold animate-pulse">
                  ● Caméra AR en direct — Faites glisser le modèle 3D au sol
                </span>
              )}
            </div>

            {/* Google <model-viewer> WebXR / Quick Look / Scene Viewer Element */}
            <div className="relative flex-1 w-full min-h-[250px]">
              {glbUrl &&
                React.createElement(
                  'model-viewer',
                  {
                    src: glbUrl,
                    alt: `Modèle 3D échelle 1:1 de ${product.name}`,
                    ar: true,
                    'ar-modes': 'webxr scene-viewer quick-look',
                    'ar-scale': 'fixed',
                    'ar-placement': 'floor',
                    'camera-controls': true,
                    'touch-action': 'pan-y',
                    'shadow-intensity': '1',
                    exposure: '1.05',
                    'camera-orbit': '35deg 68deg 105%',
                    style: {
                      width: '100%',
                      height: '100%',
                      minHeight: '260px',
                      backgroundColor: 'transparent',
                    },
                  },
                  React.createElement(
                    'button',
                    {
                      slot: 'ar-button',
                      className:
                        'absolute bottom-4 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-sm shadow-xl cursor-pointer',
                    },
                    '📱 Voir chez moi en AR (Taille réelle 1:1)'
                  )
                )}

              {loading3D && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs">
                  <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-cyan-300">
                    Génération du modèle 3D à l’échelle {dims.length}×{dims.width}×{dims.height}m…
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Interactive Controls Bar */}
            <div className="relative z-10 p-3.5 bg-slate-950/75 backdrop-blur-md border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShowHuman((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    showHuman
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Gabarit humain (1,75 m)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShowClearance((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    showClearance
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Zone de sécurité au sol
                </button>
              </div>

              <button
                type="button"
                onClick={toggleLiveCamera}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                  cameraActive
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-3.5 h-3.5" /> Arrêter la caméra
                  </>
                ) : (
                  <>
                    <Camera className="w-3.5 h-3.5 text-amber-300" /> Simuler via Caméra en direct
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Panel: Verified Specs, Mobile AR QR Code & Quick Actions */}
          <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {/* Verified Source Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Dimensions vérifiées · {dims.source}
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.src = product.fallbackImage;
                  }}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-700 shrink-0 bg-slate-800"
                />
                <div>
                  <h3 className="font-display font-extrabold text-lg text-white leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-400">{product.categoryLabel}</p>
                </div>
              </div>

              {/* Exact Metric Grid */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Longueur</div>
                  <div className="font-display font-extrabold text-base text-white mt-0.5">
                    {dims.length} m
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Largeur</div>
                  <div className="font-display font-extrabold text-base text-white mt-0.5">
                    {dims.width} m
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">Hauteur</div>
                  <div className="font-display font-extrabold text-base text-amber-300 mt-0.5">
                    {dims.height} m
                  </div>
                </div>
              </div>

              {/* Extra Technical Notes */}
              <div className="space-y-2 text-xs text-slate-300 bg-slate-950/70 rounded-2xl p-3.5 border border-slate-800">
                {dims.spaceNote && (
                  <div className="flex items-start gap-2">
                    <Ruler className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{dims.spaceNote}</span>
                  </div>
                )}
                {dims.powerLabel && (
                  <div className="flex items-start gap-2">
                    <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{dims.powerLabel}</span>
                  </div>
                )}
                {dims.weightLabel && (
                  <div className="flex items-start gap-2">
                    <Scale className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Poids : {dims.weightLabel}</span>
                  </div>
                )}
              </div>

              {cameraError && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200">
                  {cameraError}
                </div>
              )}

              {/* Mobile AR QR Code Card */}
              <div className="rounded-2xl bg-gradient-to-br from-cyan-950/80 to-slate-950 border border-cyan-500/30 p-3.5">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShowQrPanel((v) => !v);
                  }}
                  className="w-full flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-cyan-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">
                        Projeter en AR sur iPhone / Android
                      </div>
                      <div className="text-[11px] text-cyan-200/80">
                        Compatible AR Quick Look (iOS) &amp; ARCore
                      </div>
                    </div>
                  </div>
                  <QrCode className="w-5 h-5 text-amber-300 shrink-0" />
                </button>

                {(showQrPanel || qrDataUrl) && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-3">
                    {qrDataUrl && (
                      <img
                        src={qrDataUrl}
                        alt="QR Code AR mobile"
                        className="w-20 h-20 rounded-xl bg-white p-1 shrink-0"
                      />
                    )}
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Scannez ce QR code avec votre smartphone pour ouvrir directement{' '}
                      <strong className="text-white">{product.name}</strong> et le poser au sol dans
                      votre jardin ou votre salle à l’échelle réelle 1:1.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              {onSendTo2DPlan && (
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onSendTo2DPlan(product);
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-cyan-600 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4" />
                  Placer aussi sur mon Plan de Bâtiment 2D
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  addProduct(product, 'livraison');
                  stopCamera();
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Ajouter au panier de devis
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
