import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { ALL_GEMSTONES, GEMSTONE_CATEGORIES, GemstoneItem } from '../data/gemstones';
import { InquiryRecord } from './AccountDrawer';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  initialStone: GemstoneItem | null;
  initialTopic: string;
  defaultName: string;
  onSubmitInquiry: (record: InquiryRecord) => void;
}

const TOPICS = [
  'Private Acquisition',
  'Bespoke Commission',
  'Private Viewing',
  'Trade Dossier',
];

export function InquiryModal({
  open,
  onClose,
  initialStone,
  initialTopic,
  defaultName,
  onSubmitInquiry,
}: InquiryModalProps) {
  const [stoneId, setStoneId] = useState<string>('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStoneId(initialStone?.id ?? '');
    setTopic(initialTopic || TOPICS[0]);
    setName(defaultName);
    setError('');
    setSubmittedRef(null);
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
  }, [open, initialStone, initialTopic, defaultName, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    const selectedStone = ALL_GEMSTONES.find((s) => s.id === stoneId);
    const refNumber = `YKG-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: InquiryRecord = {
      id: `${Date.now()}`,
      reference: refNumber,
      stoneName: selectedStone ? selectedStone.name : 'General House Inquiry',
      topic,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onSubmitInquiry(record);
    setSubmittedRef(refNumber);
    setMessage('');
    setError('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Private inquiry request"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020408]/82 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lux-scrollbar relative z-10 max-h-[92dvh] w-full max-w-xl overflow-y-auto border border-[#F5F3EE]/15 bg-[#060B17] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiry modal"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center text-[#A7B1C6] transition-colors hover:text-[#F5F3EE]"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>

            {submittedRef ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#C9A96E] text-[#C9A96E]">
                  <Check className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <p className="mt-6 text-[11px] tracking-[0.24em] text-[#C9A96E]">
                  Inquiry Recorded
                </p>
                <h2 className="mt-2 font-serif text-3xl font-light text-[#F5F3EE]">
                  Thank you, {name}
                </h2>
                <p className="mx-auto mt-4 max-w-sm text-[14px] font-light leading-[1.75] text-[#A8B2C5]">
                  Your private dossier request has been logged under reference{' '}
                  <span className="tabular-nums text-[#F5F3EE]">{submittedRef}</span> and
                  saved inside your Client Vault.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-8 border border-[#C9A96E] bg-[#C9A96E] px-10 py-3.5 text-[12px] font-medium tracking-[0.2em] text-[#020408] transition-colors hover:bg-[#DFC79A]"
                >
                  Return to YKGEMS
                </button>
              </div>
            ) : (
              <>
                <p className="text-[11px] tracking-[0.24em] text-[#C9A96E]">
                  Private Concierge
                </p>
                <h2 className="mt-2 font-serif text-3xl font-light text-[#F5F3EE] sm:text-[36px]">
                  Request a Private Dossier
                </h2>
                <p className="mt-2 text-[13.5px] font-light leading-[1.7] text-[#9BA7BD]">
                  Receive verified documentation, availability, and viewing details in
                  complete confidence.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="inq-stone"
                      className="block text-[11px] tracking-[0.18em] text-[#98A4BA]"
                    >
                      Gemstone or Creation
                    </label>
                    <select
                      id="inq-stone"
                      value={stoneId}
                      onChange={(e) => setStoneId(e.target.value)}
                      className="mt-2 w-full border border-[#F5F3EE]/15 bg-[#03060E] px-4 py-3 text-[13.5px] text-[#F5F3EE] focus:border-[#C9A96E] focus:outline-none"
                    >
                      <option value="">General House Inquiry</option>
                      {GEMSTONE_CATEGORIES.map((cat) => (
                        <optgroup key={cat.id} label={cat.title}>
                          {cat.items.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.referenceCode})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-topic"
                      className="block text-[11px] tracking-[0.18em] text-[#98A4BA]"
                    >
                      Nature of Inquiry
                    </label>
                    <select
                      id="inq-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="mt-2 w-full border border-[#F5F3EE]/15 bg-[#03060E] px-4 py-3 text-[13.5px] text-[#F5F3EE] focus:border-[#C9A96E] focus:outline-none"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inq-name"
                        className="block text-[11px] tracking-[0.18em] text-[#98A4BA]"
                      >
                        Full Name
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="mt-2 w-full border border-[#F5F3EE]/15 bg-[#03060E] px-4 py-3 text-[13.5px] text-[#F5F3EE] placeholder:text-[#5F6B82] focus:border-[#C9A96E] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inq-email"
                        className="block text-[11px] tracking-[0.18em] text-[#98A4BA]"
                      >
                        Email Address
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="mt-2 w-full border border-[#F5F3EE]/15 bg-[#03060E] px-4 py-3 text-[13.5px] text-[#F5F3EE] placeholder:text-[#5F6B82] focus:border-[#C9A96E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-message"
                      className="block text-[11px] tracking-[0.18em] text-[#98A4BA]"
                    >
                      Preferred Specifications or Notes
                    </label>
                    <textarea
                      id="inq-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share preferred cut, tone, carat range, or consultation timing..."
                      className="mt-2 w-full resize-none border border-[#F5F3EE]/15 bg-[#03060E] px-4 py-3 text-[13.5px] text-[#F5F3EE] placeholder:text-[#5F6B82] focus:border-[#C9A96E] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-[12.5px] text-[#E56B7A]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full border border-[#C9A96E] bg-[#C9A96E] py-4 text-[12px] font-medium tracking-[0.2em] text-[#020408] transition-colors hover:bg-[#DFC79A]"
                  >
                    Submit Private Inquiry
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
