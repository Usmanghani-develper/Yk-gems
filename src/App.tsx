import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { GEMSTONE_CATEGORIES, GemstoneItem } from './data/gemstones';
import { YKGemsUniverseStage } from './components/YKGemsUniverseStage';
import { GemstoneDetailModal } from './components/GemstoneDetailModal';
import { SearchOverlay } from './components/SearchOverlay';
import { AccountDrawer, InquiryRecord } from './components/AccountDrawer';
import { InquiryModal } from './components/InquiryModal';

const STORAGE_SAVED = 'ykgems_saved_stones';
const STORAGE_INQUIRIES = 'ykgems_inquiries';
const STORAGE_NAME = 'ykgems_collector_name';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [activeStone, setActiveStone] = useState<GemstoneItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryStone, setInquiryStone] = useState<GemstoneItem | null>(null);
  const [inquiryTopic, setInquiryTopic] = useState('Private Acquisition');

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_SAVED, [])
  );
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() =>
    readStorage<InquiryRecord[]>(STORAGE_INQUIRIES, [])
  );
  const [collectorName, setCollectorName] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_NAME) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_INQUIRIES, JSON.stringify(inquiries));
    } catch {
      // ignore storage quota errors
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NAME, collectorName);
    } catch {
      // ignore storage quota errors
    }
  }, [collectorName]);

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleOpenInquiry = useCallback(
    (stone?: GemstoneItem | null, topic = 'Private Acquisition') => {
      setActiveStone(null);
      setInquiryStone(stone ?? null);
      setInquiryTopic(topic);
      setInquiryOpen(true);
    },
    []
  );

  const handleSubmitInquiry = useCallback((record: InquiryRecord) => {
    setInquiries((prev) => [record, ...prev]);
  }, []);

  const handleSelectStone = useCallback((stone: GemstoneItem) => {
    const idx = GEMSTONE_CATEGORIES.findIndex(
      (cat) => cat.id === stone.categoryId
    );
    if (idx !== -1) {
      setActiveCategoryIndex(idx);
    }
    setActiveStone(stone);
  }, []);

  const modalOpen = Boolean(
    activeStone || searchOpen || accountOpen || inquiryOpen
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#020610] text-white">
        <YKGemsUniverseStage
          modalOpen={modalOpen}
          savedCount={savedIds.length}
          activeCategoryIndex={activeCategoryIndex}
          onChangeCategoryIndex={setActiveCategoryIndex}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          onOpenInquiry={handleOpenInquiry}
          onSelectStone={handleSelectStone}
        />

        {/* Full-Screen Gemstone Dossier */}
        <GemstoneDetailModal
          stone={activeStone}
          onClose={() => setActiveStone(null)}
          isSaved={activeStone ? savedIds.includes(activeStone.id) : false}
          onToggleSave={handleToggleSave}
          onRequestInquiry={(stone) =>
            handleOpenInquiry(stone, 'Private Acquisition')
          }
        />

        {/* Live Search Across All 12 Families */}
        <SearchOverlay
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectStone={handleSelectStone}
        />

        {/* Client Vault Drawer */}
        <AccountDrawer
          open={accountOpen}
          onClose={() => setAccountOpen(false)}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          onSelectStone={handleSelectStone}
          onOpenInquiry={(stone) =>
            handleOpenInquiry(stone ?? null, 'Private Acquisition')
          }
          inquiries={inquiries}
          collectorName={collectorName}
          onChangeCollectorName={setCollectorName}
        />

        {/* Private Inquiry Concierge Modal */}
        <InquiryModal
          open={inquiryOpen}
          onClose={() => setInquiryOpen(false)}
          initialStone={inquiryStone}
          initialTopic={inquiryTopic}
          defaultName={collectorName}
          onSubmitInquiry={handleSubmitInquiry}
        />
      </div>
    </MotionConfig>
  );
}
