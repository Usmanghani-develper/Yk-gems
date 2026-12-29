import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { ALL_GEMSTONES, GemstoneItem } from '../data/gemstones';
import { GemImage } from './GemImage';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectStone: (stone: GemstoneItem) => void;
}

const SUGGESTIONS = [
  'Sapphire',
  'Emerald',
  'Ruby',
  'Paraiba',
  'Alexandrite',
  'Spinel',
  'Aquamarine',
  'Tanzanite',
  'Garnet',
  'Opal',
  'Topaz',
];

export function SearchOverlay({ open, onClose, onSelectStone }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return ALL_GEMSTONES;
    return ALL_GEMSTONES.filter((stone) => {
      const haystack = [
        stone.name,
        stone.gemstoneType,
        stone.variety,
        stone.category,
        stone.description,
        stone.specs.naturalColour,
        stone.referenceCode,
        ...stone.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Search YKGEMS archive"
          className="fixed inset-0 z-50 flex flex-col bg-[#020610]/97 backdrop-blur-2xl"
        >
          <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between border-b border-white/10 px-6 md:h-20">
            <span className="font-serif text-[18px] tracking-[0.22em] text-[#F5F3EE]">
              Search Archive
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="flex h-10 w-10 items-center justify-center text-[#D8DFEC] transition-colors hover:text-[#dfc79a]"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </div>

          <div className="lux-scrollbar flex-1 overflow-y-auto px-4 py-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-12">
            <div className="mx-auto max-w-[1160px]">
              <div className="relative flex items-center border-b border-[#b89b5e]/45 pb-4">
                <Search className="mr-3 h-5 w-5 shrink-0 text-[#b89b5e] sm:mr-4" strokeWidth={1.4} />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sapphire, emerald, ruby, opal..."
                  className="w-full bg-transparent font-serif text-[clamp(1.15rem,3.6vw,2.25rem)] font-light text-[#F5F3EE] placeholder:text-[#6F7C94] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="ml-3 shrink-0 text-[11px] tracking-[0.18em] text-[#98A4BA] hover:text-[#F5F3EE]"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px]">
                <span className="text-[#7D89A0]">Explore:</span>
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="border-b border-transparent pb-0.5 text-[#C1CADB] transition-colors hover:border-[#b89b5e] hover:text-[#dfc79a]"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mt-10">
                <p className="mb-6 font-sans text-[11px] tracking-[0.18em] text-[#8D99B0]">
                  Showing <span className="tabular-nums text-white">{results.length}</span>{' '}
                  {results.length === 1 ? 'specimen' : 'specimens'} across 12 families
                </p>

                {results.length === 0 ? (
                  <div className="rounded-[20px] border border-white/10 py-16 text-center">
                    <p className="font-serif text-2xl font-light text-[#F5F3EE]">
                      No matching gemstones found
                    </p>
                    <p className="mt-2 text-[13.5px] font-light text-[#8D99B0]">
                      Try searching for Sapphire, Emerald, Ruby, Tourmaline, Alexandrite,
                      Spinel, Aquamarine, Tanzanite, Garnet, Opal, or Topaz.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((stone) => (
                      <button
                        key={stone.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectStone(stone);
                        }}
                        className="group flex flex-col overflow-hidden rounded-[18px] border border-white/10 bg-[#050914] text-left transition-colors hover:border-[#b89b5e]/55"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#020610]">
                          <GemImage
                            src={stone.image}
                            alt={stone.name}
                            objectPosition={stone.imagePosition}
                            scale={stone.imageScale}
                            filter={stone.imageFilter}
                            accentColor={stone.accentColor}
                            title={stone.name}
                            className="group-hover:scale-[1.05]"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <p className="text-[11px] tracking-[0.15em] text-[#dfc79a]">
                              {stone.category} · {stone.referenceCode}
                            </p>
                            <h3 className="mt-2 font-serif text-[21px] font-normal text-[#F5F3EE] group-hover:text-[#dfc79a]">
                              {stone.name}
                            </h3>
                            <p className="mt-1 text-[12.5px] font-light text-[#96A2B8]">
                              {stone.specs.naturalColour}
                            </p>
                          </div>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-[#D8DFEC]">
                            View Dossier
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
