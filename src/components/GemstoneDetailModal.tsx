import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Bookmark, X, ZoomIn, ZoomOut } from 'lucide-react';
import { GemstoneItem } from '../data/gemstones';
import { GemImage } from './GemImage';

interface GemstoneDetailModalProps {
  stone: GemstoneItem | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onRequestInquiry: (stone: GemstoneItem) => void;
}

type LightingMode = 'gallery' | 'daylight' | 'shadow';

const LIGHTING_OPTIONS: { id: LightingMode; label: string; filter: string; overlay: string }[] = [
  {
    id: 'gallery',
    label: 'Gallery Spot',
    filter: 'brightness(1.02) contrast(1.04)',
    overlay: 'radial-gradient(60% 60% at 50% 45%, rgba(255,248,232,0.08), transparent 72%)',
  },
  {
    id: 'daylight',
    label: 'Daylight Study',
    filter: 'brightness(1.14) saturate(1.06) contrast(0.98)',
    overlay: 'radial-gradient(65% 65% at 50% 35%, rgba(210,228,255,0.14), transparent 72%)',
  },
  {
    id: 'shadow',
    label: 'Velvet Shadow',
    filter: 'brightness(0.86) contrast(1.12) saturate(1.1)',
    overlay: 'radial-gradient(50% 50% at 50% 50%, transparent 25%, rgba(2,4,8,0.62) 100%)',
  },
];

export function GemstoneDetailModal({
  stone,
  onClose,
  isSaved,
  onToggleSave,
  onRequestInquiry,
}: GemstoneDetailModalProps) {
  const [lighting, setLighting] = useState<LightingMode>('gallery');
  const [zoomed, setZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!stone) return;
    setLighting('gallery');
    setZoomed(false);
    setPan({ x: 50, y: 50 });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [stone, onClose]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPan({ x, y });
  };

  const activeLight =
    LIGHTING_OPTIONS.find((l) => l.id === lighting) ?? LIGHTING_OPTIONS[0];

  return (
    <AnimatePresence>
      {stone && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${stone.name} detailed showcase`}
          className="fixed inset-0 z-50 flex flex-col bg-[#020408]/97 backdrop-blur-2xl"
        >
          {/* Ambient glow matched to stone */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(55% 60% at 32% 52%, rgba(${stone.glowRgb}, 0.16) 0%, transparent 72%)`,
            }}
            aria-hidden="true"
          />

          {/* Top Bar */}
          <div className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-[#F5F3EE]/10 px-6 md:h-20 md:px-12">
            <div className="flex items-center gap-3 text-[11px] tracking-[0.22em] text-[#A7B1C6]">
              <span className="font-serif text-[16px] tracking-[0.24em] text-[#F5F3EE]">
                YKGEMS
              </span>
              <span className="hidden text-[#F5F3EE]/25 sm:inline">/</span>
              <span className="hidden sm:inline">{stone.referenceCode}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleSave(stone.id)}
                className={`inline-flex h-10 items-center gap-2 border px-4 text-[11px] tracking-[0.16em] transition-colors ${
                  isSaved
                    ? 'border-[#C9A96E] bg-[#C9A96E]/15 text-[#DFC79A]'
                    : 'border-[#F5F3EE]/20 text-[#D8DFEC] hover:border-[#C9A96E] hover:text-[#C9A96E]'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  strokeWidth={1.6}
                  fill={isSaved ? 'currentColor' : 'none'}
                />
                <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save Stone'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close gemstone showcase"
                className="flex h-10 w-10 items-center justify-center border border-[#F5F3EE]/15 text-[#F5F3EE] transition-colors hover:border-[#C9A96E] hover:text-[#C9A96E]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Main Scrollable Content */}
          <div className="lux-scrollbar relative z-10 flex-1 overflow-y-auto">
            <div className="mx-auto grid min-h-full max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-10 md:px-12 lg:grid-cols-12 lg:gap-16 lg:py-12">
              {/* Left: Interactive Full-Screen Stone Stage */}
              <div className="lg:col-span-7">
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden border border-[#F5F3EE]/12 bg-[#020408] ${
                    zoomed ? 'cursor-crosshair' : 'cursor-zoom-in'
                  }`}
                  onPointerMove={handlePointerMove}
                  onPointerLeave={() => setPan({ x: 50, y: 50 })}
                  onClick={() => {
                    setZoomed((z) => {
                      if (z) setPan({ x: 50, y: 50 });
                      return !z;
                    });
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full transition-[transform,filter] duration-500 ease-out"
                    style={{
                      filter: activeLight.filter,
                      transformOrigin: `${pan.x}% ${pan.y}%`,
                      transform: zoomed ? 'scale(1.65)' : 'scale(1)',
                    }}
                  >
                    <GemImage
                      src={stone.image}
                      alt={stone.name}
                      objectPosition={stone.imagePosition}
                      scale={stone.imageScale}
                      filter={stone.imageFilter}
                      title={stone.name}
                      accentColor={stone.accentColor}
                    />
                  </motion.div>

                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                    style={{ background: activeLight.overlay }}
                    aria-hidden="true"
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomed((z) => {
                        if (z) setPan({ x: 50, y: 50 });
                        return !z;
                      });
                    }}
                    aria-label={zoomed ? 'Zoom out' : 'Zoom in on stone'}
                    className="absolute bottom-5 right-5 inline-flex h-10 items-center gap-2 border border-[#F5F3EE]/25 bg-[#020408]/75 px-3.5 text-[11px] tracking-[0.16em] text-[#F5F3EE] backdrop-blur-md transition-colors hover:border-[#C9A96E] hover:text-[#C9A96E]"
                  >
                    {zoomed ? (
                      <>
                        <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Reset View
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Inspect Closer
                      </>
                    )}
                  </button>
                </div>

                {/* Optical Lighting Selector */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-[11px] tracking-[0.2em] text-[#8A96AD]">
                    Lighting Preview
                  </span>
                  <div className="flex flex-wrap gap-3 sm:gap-5">
                    {LIGHTING_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLighting(opt.id)}
                        className={`min-h-[36px] border-b pb-1 text-[12px] tracking-[0.12em] transition-colors ${
                          lighting === opt.id
                            ? 'border-[#C9A96E] text-[#F5F3EE]'
                            : 'border-transparent text-[#808CA3] hover:text-[#C8D0DF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Complete Gemological Dossier */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col lg:col-span-5"
              >
                <p className="text-[11px] tracking-[0.22em] text-[#C9A96E]">
                  {stone.category} · {stone.availability}
                </p>
                <h2 className="mt-3 font-serif text-[clamp(1.75rem,3.6vw,3.3rem)] font-light leading-[1.08] text-[#F5F3EE]">
                  {stone.name}
                </h2>
                <p className="mt-3 font-serif text-lg italic text-[#DFC79A]/90">
                  {stone.shortTagline}
                </p>
                <p className="mt-5 text-[14.5px] font-light leading-[1.78] text-[#B8C2D4]">
                  {stone.story}
                </p>

                <dl className="mt-8 divide-y divide-[#F5F3EE]/10 border-y border-[#F5F3EE]/10">
                  {[
                    ['Gemstone Type', stone.gemstoneType],
                    ['Natural Colour', stone.specs.naturalColour],
                    ['Cut & Clarity', stone.specs.cutAndClarity],
                    ['Carat Weight', stone.specs.caratWeight],
                    ['Origin', stone.specs.origin],
                    ['Certification', stone.specs.certification],
                    ['Disclosure', stone.specs.treatmentStatus],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                    >
                      <dt className="shrink-0 text-[11px] tracking-[0.16em] text-[#8A96AD]">
                        {label}
                      </dt>
                      <dd className="text-[13px] text-[#F5F3EE] sm:text-right">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onRequestInquiry(stone)}
                    className="group inline-flex flex-1 items-center justify-center gap-3 border border-[#C9A96E] bg-[#C9A96E] px-7 py-4 text-[12px] font-medium tracking-[0.2em] text-[#020408] transition-colors hover:bg-[#DFC79A]"
                  >
                    Request Private Inquiry
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      strokeWidth={1.7}
                    />
                  </button>
                </div>

                <p className="mt-4 text-[11.5px] font-light leading-[1.6] text-[#7D89A0]">
                  Complete documentation, independent laboratory reports where issued,
                  and verified pricing are shared individually upon private request.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
