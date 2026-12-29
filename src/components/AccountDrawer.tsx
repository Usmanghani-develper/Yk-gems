import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Trash2, X } from 'lucide-react';
import { ALL_GEMSTONES, GemstoneItem } from '../data/gemstones';
import { GemImage } from './GemImage';

export interface InquiryRecord {
  id: string;
  reference: string;
  stoneName: string;
  topic: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

interface AccountDrawerProps {
  open: boolean;
  onClose: () => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectStone: (stone: GemstoneItem) => void;
  onOpenInquiry: (stone?: GemstoneItem) => void;
  inquiries: InquiryRecord[];
  collectorName: string;
  onChangeCollectorName: (name: string) => void;
}

export function AccountDrawer({
  open,
  onClose,
  savedIds,
  onToggleSave,
  onSelectStone,
  onOpenInquiry,
  inquiries,
  collectorName,
  onChangeCollectorName,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<'saved' | 'inquiries'>('saved');

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  const savedStones = ALL_GEMSTONES.filter((s) => savedIds.includes(s.id));

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Client Vault"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020408]/75 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-[100dvh] w-full max-w-md flex-col border-l border-[#F5F3EE]/12 bg-[#050914]"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#F5F3EE]/10 px-6 md:h-20">
              <div>
                <p className="text-[11px] tracking-[0.22em] text-[#C9A96E]">
                  Client Vault
                </p>
                <p className="font-serif text-[20px] font-light text-[#F5F3EE]">
                  {collectorName.trim() ? collectorName : 'Private Collector'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close client vault"
                className="flex h-10 w-10 items-center justify-center text-[#D8DFEC] transition-colors hover:text-[#C9A96E]"
              >
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>

            {/* Editable Collector Profile Name */}
            <div className="border-b border-[#F5F3EE]/10 px-6 py-4">
              <label
                htmlFor="collector-name"
                className="block text-[11px] tracking-[0.18em] text-[#8894AB]"
              >
                Profile Name
              </label>
              <input
                id="collector-name"
                type="text"
                value={collectorName}
                onChange={(e) => onChangeCollectorName(e.target.value)}
                placeholder="Enter your preferred name"
                className="mt-1.5 w-full border-b border-[#F5F3EE]/15 bg-transparent pb-1.5 text-[14px] font-light text-[#F5F3EE] placeholder:text-[#5F6B82] focus:border-[#C9A96E] focus:outline-none"
              />
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[#F5F3EE]/10 px-6">
              <button
                type="button"
                onClick={() => setTab('saved')}
                className={`relative mr-8 py-4 text-[12px] tracking-[0.16em] transition-colors ${
                  tab === 'saved' ? 'text-[#F5F3EE]' : 'text-[#828EA5] hover:text-[#C8D0DF]'
                }`}
              >
                Saved Stones ({savedStones.length})
                {tab === 'saved' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1px] bg-[#C9A96E]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('inquiries')}
                className={`relative py-4 text-[12px] tracking-[0.16em] transition-colors ${
                  tab === 'inquiries'
                    ? 'text-[#F5F3EE]'
                    : 'text-[#828EA5] hover:text-[#C8D0DF]'
                }`}
              >
                Inquiries ({inquiries.length})
                {tab === 'inquiries' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1px] bg-[#C9A96E]" />
                )}
              </button>
            </div>

            {/* Content */}
            <div className="lux-scrollbar flex-1 overflow-y-auto px-6 py-6">
              {tab === 'saved' ? (
                savedStones.length === 0 ? (
                  <div className="py-16 text-center">
                    <p className="font-serif text-2xl font-light text-[#F5F3EE]">
                      Your vault is empty
                    </p>
                    <p className="mt-2 text-[13px] font-light leading-[1.7] text-[#8E9AB1]">
                      Bookmark gemstones from the collection to keep a private shortlist
                      for inquiry or viewing.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#F5F3EE]/10">
                    {savedStones.map((stone) => (
                      <div key={stone.id} className="flex gap-4 py-5 first:pt-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectStone(stone);
                          }}
                          className="h-20 w-24 shrink-0 overflow-hidden border border-[#F5F3EE]/10 bg-[#020408]"
                        >
                          <GemImage
                            src={stone.image}
                            alt={stone.name}
                            objectPosition={stone.imagePosition}
                            scale={stone.imageScale}
                            filter={stone.imageFilter}
                            accentColor={stone.accentColor}
                          />
                        </button>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectStone(stone);
                              }}
                              className="text-left"
                            >
                              <p className="text-[10.5px] tracking-[0.16em] text-[#C9A96E]">
                                {stone.category}
                              </p>
                              <h3 className="font-serif text-[19px] leading-snug text-[#F5F3EE] hover:text-[#DFC79A]">
                                {stone.name}
                              </h3>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSave(stone.id)}
                              aria-label={`Remove ${stone.name}`}
                              className="p-1 text-[#7D89A0] hover:text-[#E56B7A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenInquiry(stone);
                            }}
                            className="mt-2 inline-flex w-fit items-center gap-1.5 text-[11px] tracking-[0.16em] text-[#C9A96E] hover:text-[#DFC79A]"
                          >
                            Request Inquiry
                            <ArrowRight className="h-3 w-3" strokeWidth={1.6} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : inquiries.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-serif text-2xl font-light text-[#F5F3EE]">
                    No inquiries yet
                  </p>
                  <p className="mt-2 text-[13px] font-light leading-[1.7] text-[#8E9AB1]">
                    Private inquiries submitted through YKGEMS are recorded here for
                    your convenience.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[#F5F3EE]/10 bg-[#091020] p-5"
                    >
                      <div className="flex items-center justify-between text-[11px] tracking-[0.16em]">
                        <span className="tabular-nums text-[#C9A96E]">
                          {item.reference}
                        </span>
                        <span className="text-[#8894AB]">{item.createdAt}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-[20px] text-[#F5F3EE]">
                        {item.stoneName}
                      </h3>
                      <p className="mt-1 text-[12px] text-[#A8B2C5]">
                        {item.topic} · {item.name}
                      </p>
                      {item.message && (
                        <p className="mt-3 border-t border-[#F5F3EE]/8 pt-3 text-[12.5px] font-light leading-[1.6] text-[#94A0B6]">
                          {item.message}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-[#F5F3EE]/10 p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenInquiry(undefined);
                }}
                className="w-full border border-[#C9A96E] bg-[#C9A96E] py-3.5 text-[12px] font-medium tracking-[0.2em] text-[#020408] transition-colors hover:bg-[#DFC79A]"
              >
                New Private Inquiry
              </button>
              <p className="mt-3 text-center text-[11px] font-light text-[#727E96]">
                Saved preferences are stored locally in your browser.
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
