import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Search, User, X } from 'lucide-react';
import {
  GEMSTONE_CATEGORIES,
  GemstoneItem,
  IMAGES,
  REF_ASSETS,
} from '../data/gemstones';

interface YKGemsUniverseStageProps {
  modalOpen: boolean;
  savedCount: number;
  activeCategoryIndex: number;
  onChangeCategoryIndex: (idx: number) => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onOpenInquiry: (stone?: GemstoneItem | null, topic?: string) => void;
  onSelectStone: (stone: GemstoneItem) => void;
}

type HeroMode = 'gem' | 'ring';

const G = {
  ring: { n: 2048, sx: 1013, sy: 800, ow: 1772 },
  oval: { n: 2048, sx: 1016, sy: 997, ow: 1732, stw: 700 },
  box: { n: 2048, ringX: 1020, ringY: 1059, ringOW: 721 },
  hand: { w: 1360, h: 2048, sx: 856, sy: 782, stw: 80, ocx: 602 },
  cellOval: { sx: 490, sy: 618, ow: 676 },
  cellHalo: { sx: 516, sy: 644 },
} as const;

const RINGK = G.ring.ow / G.ring.n;

const LAY = {
  desk: {
    W: 1440,
    H: 900,
    hero: { x: 718, y: 470, w: 809 },
    box: { x: 108, y: 24, w: 888 },
    halo: { x: 58, y: 40, w: 649, h: 820 },
    oval: { x: 734, y: 40, w: 647, h: 820 },
    tY: 62,
    exp: { x: 720, y: 470, pw: 1000 },
    hand: { x: -20, y: -40, h: 1010, pre: 0.8 },
    riseY: 360,
  },
  mob: {
    W: 390,
    H: 844,
    hero: { x: 192, y: 400, w: 347 },
    box: { x: 158, y: 392, w: 248 },
    halo: { x: 16, y: 68, w: 358, h: 334 },
    oval: { x: 16, y: 416, w: 358, h: 344 },
    tY: 26,
    exp: { x: 195, y: 440, pw: 430 },
    hand: { x: 4, y: 382, h: 500, pre: 0.8 },
    riseY: 200,
  },
} as const;

const DUR = [1.9, 0.75, 0.5, 3.45] as const;

const STEP_LABELS = ['Hero', 'Ring Box', 'Dual Cards', 'Expanded', 'Hand'] as const;

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const eIO = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eO = (t: number) => 1 - Math.pow(1 - t, 3);
const eO2 = (t: number) => 1 - Math.pow(1 - t, 2);

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [30, 58, 138];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const mixRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number
) =>
  `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(
    lerp(a[1], b[1], t)
  )},${Math.round(lerp(a[2], b[2], t))})`;

const MUTED_RGB: [number, number, number] = [185, 192, 207];
const INK_RGB: [number, number, number] = [7, 13, 28];

const place = (
  el: HTMLElement | null,
  x: number,
  y: number,
  sc: number,
  op?: number,
  extra = ''
) => {
  if (!el) return;
  el.style.transform = `translate3d(${x}px,${y}px,0) scale(${sc})${extra}`;
  if (op !== undefined) el.style.opacity = String(op);
};

export function YKGemsUniverseStage({
  modalOpen,
  savedCount,
  activeCategoryIndex,
  onChangeCategoryIndex,
  onOpenSearch,
  onOpenAccount,
  onOpenInquiry,
  onSelectStone,
}: YKGemsUniverseStageProps) {
  const [heroMode, setHeroMode] = useState<HeroMode>('gem');
  const [uiStep, setUiStep] = useState(0);
  const [isLightChrome, setIsLightChrome] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const s0Ref = useRef<HTMLElement>(null);
  const s1Ref = useRef<HTMLElement>(null);
  const s2Ref = useRef<HTMLElement>(null);
  const s3Ref = useRef<HTMLElement>(null);
  const topLayerRef = useRef<HTMLDivElement>(null);

  const ghostRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const scrollBtnRef = useRef<HTMLButtonElement>(null);
  const looseHeroRef = useRef<HTMLDivElement>(null);
  const heroControlsRef = useRef<HTMLDivElement>(null);
  const modeToggleRef = useRef<HTMLDivElement>(null);

  const ring1Ref = useRef<HTMLDivElement>(null);
  const ring1InRef = useRef<HTMLDivElement>(null);
  const ring1GlowRef = useRef<HTMLDivElement>(null);
  const ring1ReflRef = useRef<HTMLImageElement>(null);

  const boxBackRef = useRef<HTMLDivElement>(null);
  const boxFrontRef = useRef<HTMLDivElement>(null);
  const headlineWrapRef = useRef<HTMLDivElement>(null);
  const listWrapRef = useRef<HTMLUListElement>(null);

  const cardHaloRef = useRef<HTMLDivElement>(null);
  const cardOvalRef = useRef<HTMLDivElement>(null);
  const photoOvalRef = useRef<HTMLDivElement>(null);
  const expandedActionsRef = useRef<HTMLDivElement>(null);

  const ring2Ref = useRef<HTMLDivElement>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const handWornRef = useRef<HTMLImageElement>(null);
  const handTintRef = useRef<HTMLDivElement>(null);
  const handGlowRef = useRef<HTMLDivElement>(null);

  const copyWrapRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const footerNoteRef = useRef<HTMLDivElement>(null);

  const switcherRef = useRef<HTMLDivElement>(null);
  const modalOpenRef = useRef(modalOpen);
  const activeCatIndexRef = useRef(activeCategoryIndex);
  const heroModeRef = useRef<HeroMode>(heroMode);

  const jumpToRef = useRef<(target: number) => void>(() => {});
  const rerenderRef = useRef<() => void>(() => {});

  const activeCategory =
    GEMSTONE_CATEGORIES[activeCategoryIndex] ?? GEMSTONE_CATEGORIES[0];

  useEffect(() => {
    modalOpenRef.current = modalOpen || mobileMenuOpen;
  }, [modalOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [mobileMenuOpen]);

  useLayoutEffect(() => {
    activeCatIndexRef.current = activeCategoryIndex;
    rerenderRef.current();
    // Auto-scroll active chip into view inside bottom switcher
    const chip = switcherRef.current?.querySelector<HTMLButtonElement>(
      `[data-cat-idx="${activeCategoryIndex}"]`
    );
    chip?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeCategoryIndex]);

  useLayoutEffect(() => {
    heroModeRef.current = heroMode;
    rerenderRef.current();
  }, [heroMode]);

  // Preload shared cutout assets once so transitions never pop in late
  useEffect(() => {
    let cancelled = false;
    const sources: [string, string][] = [
      [REF_ASSETS.ring, REF_ASSETS.ringFallback],
      [REF_ASSETS.box, REF_ASSETS.boxFallback],
      [REF_ASSETS.oval, REF_ASSETS.ovalFallback],
      [REF_ASSETS.cards, REF_ASSETS.cardsFallback],
      [REF_ASSETS.handBare, REF_ASSETS.handBareFallback],
      [REF_ASSETS.hand, REF_ASSETS.handFallback],
    ];
    const imgs: HTMLImageElement[] = [];
    for (const [primary, fallback] of sources) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.onerror = () => {
        if (cancelled) return;
        img.onerror = null;
        img.src = fallback;
      };
      img.src = primary;
      imgs.push(img);
    }
    return () => {
      cancelled = true;
      imgs.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  useEffect(() => {
    const reduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getViewportSize = () => ({
      w: window.visualViewport?.width ?? window.innerWidth,
      h: window.visualViewport?.height ?? window.innerHeight,
    });

    const initialVp = getViewportSize();
    let vw = initialVp.w;
    let vh = initialVp.h;
    let mob = vw < vh * 0.85 || vw < 700;
    let L = mob ? LAY.mob : LAY.desk;
    let S = 1;
    let ox = 0;
    let oy = 0;
    let FW = 1440;
    let FH = 900;

    let pos = 0;
    let animating = false;
    let fromStep = 0;
    let toStep = 0;
    let t0 = 0;
    let rafId = 0;
    let wheelTimer: number | null = null;
    let wheelArmed = true;
    let lastWheelAbs = 0;
    let touchY: number | null = null;
    let lastUiStep = -1;
    let lastLight = false;

    const layout = () => {
      const vp = getViewportSize();
      vw = vp.w;
      vh = vp.h;
      mob = vw < vh * 0.85 || vw < 700;
      const shortLand = !mob && vh <= 540;
      document.body.classList.toggle('mob', mob);
      document.body.classList.toggle('short-land', shortLand);
      if (!mob && !shortLand) {
        setMobileMenuOpen(false);
      }
      L = mob ? LAY.mob : LAY.desk;
      S = Math.min(vw / L.W, vh / L.H);
      document.documentElement.style.setProperty('--s', String(S));
      ox = (vw - L.W * S) / 2;
      oy = (vh - L.H * S) / 2;
      FW = vw / S;
      FH = vh / S;

      const frames = stageRef.current?.querySelectorAll<HTMLElement>('.yk-frame');
      frames?.forEach((f) => {
        f.style.width = `${L.W}px`;
        f.style.height = `${L.H}px`;
        f.style.transform = `translate(${ox}px,${oy}px) scale(${S})`;
      });
      if (topLayerRef.current) {
        const tf = topLayerRef.current.querySelector<HTMLElement>('.yk-frame');
        if (tf) {
          tf.style.width = `${L.W}px`;
          tf.style.height = `${L.H}px`;
          tf.style.transform = `translate(${ox}px,${oy}px) scale(${S})`;
        }
      }

      if (ghostRef.current) {
        ghostRef.current.style.width = `${L.W}px`;
      }
      const box = L.box;
      if (boxBackRef.current) {
        boxBackRef.current.style.left = `${box.x}px`;
        boxBackRef.current.style.top = `${box.y}px`;
        boxBackRef.current.style.width = `${box.w}px`;
        boxBackRef.current.style.height = `${box.w}px`;
      }
      if (boxFrontRef.current) {
        boxFrontRef.current.style.width = `${box.w}px`;
        boxFrontRef.current.style.height = `${box.w}px`;
      }
      if (handRef.current) {
        handRef.current.style.height = `${L.hand.h}px`;
        handRef.current.style.width = `${(L.hand.h * G.hand.w) / G.hand.h}px`;
      }
      if (cardHaloRef.current) {
        cardHaloRef.current.querySelectorAll<HTMLElement>('.yk-t').forEach((t) => {
          t.style.top = `${L.tY}px`;
        });
      }
      if (cardOvalRef.current) {
        cardOvalRef.current.querySelectorAll<HTMLElement>('.yk-t').forEach((t) => {
          t.style.top = `${L.tY}px`;
        });
      }
    };

    const setHandOpacity = (land: number, tintOpacity: number) => {
      if (handWornRef.current) handWornRef.current.style.opacity = String(land);
      if (handTintRef.current)
        handTintRef.current.style.opacity = String(land * tintOpacity);
      if (handGlowRef.current)
        handGlowRef.current.style.opacity = String(land * 0.36);
    };

    const render = () => {
      const cat =
        GEMSTONE_CATEGORIES[activeCatIndexRef.current] ?? GEMSTONE_CATEGORIES[0];
      const accentRgb = hexToRgb(cat.stage.inkAccent);
      const tintOp = cat.stage.handTintOpacity;
      const mode = heroModeRef.current;

      const uA = clamp(pos);
      const uB = clamp(pos - 1);
      const uC = clamp(pos - 2);
      const uD = clamp(pos - 3);

      const s0 = s0Ref.current;
      const s1 = s1Ref.current;
      const s2 = s2Ref.current;
      const s3 = s3Ref.current;
      const box = L.box;
      const hero = L.hero;

      // Update adaptive chrome states cleanly without excessive React renders
      const roundedStep = Math.round(pos);
      if (roundedStep !== lastUiStep) {
        lastUiStep = roundedStep;
        setUiStep(roundedStep);
      }
      const nextLight =
        (uA > 0.52 && uB < 0.45) || uD > 0.42;
      if (nextLight !== lastLight) {
        lastLight = nextLight;
        setIsLightChrome(nextLight);
      }

      // Section vertical planes
      if (s0) {
        s0.style.transform = `translate3d(0,${-eIO(uA) * 100}%,0)`;
        s0.style.visibility = uA >= 1 ? 'hidden' : 'visible';
      }

      const s1y = uB > 0 ? -eIO(uB) * 100 : (1 - eIO(uA)) * 100;
      if (s1) {
        s1.style.transform = `translate3d(0,${s1y}%,0)`;
        s1.style.visibility = uA <= 0 || uB >= 1 ? 'hidden' : 'visible';
      }

      if (s2) {
        s2.style.transform = `translate3d(0,${(1 - eIO(uB)) * 100}%,0)`;
        s2.style.visibility = uB <= 0 || uD >= 0.42 ? 'hidden' : 'visible';
        s2.style.opacity = '1';
        s2.style.pointerEvents = uB > 0.85 && uD < 0.12 ? 'auto' : 'none';
      }

      if (s3) {
        s3.style.transform = 'none';
        s3.style.visibility = uD <= 0.1 ? 'hidden' : 'visible';
        s3.style.opacity = String(uD > 0.1 ? win(uD, 0.14, 0.34) : 0);
        s3.style.pointerEvents = uD > 0.7 ? 'auto' : 'none';
      }

      // Section 0 hero typography & loose gem cross-dissolve
      const hf = eIO(win(uA, 0, 0.34));
      if (ghostRef.current) {
        ghostRef.current.style.opacity = String(1 - hf);
        ghostRef.current.style.transform = `translate3d(0,${-uA * 120}px,0)`;
      }
      if (taglineRef.current) {
        taglineRef.current.style.opacity = String(1 - hf);
      }
      if (scrollBtnRef.current) {
        scrollBtnRef.current.style.opacity = String(1 - hf);
      }
      if (heroControlsRef.current) {
        heroControlsRef.current.style.opacity = String(1 - hf);
        heroControlsRef.current.style.pointerEvents =
          uA < 0.12 ? 'auto' : 'none';
      }
      if (modeToggleRef.current) {
        modeToggleRef.current.style.opacity = String(1 - hf);
        modeToggleRef.current.style.pointerEvents =
          uA < 0.12 ? 'auto' : 'none';
      }

      // Cross-dissolve loose gemstone photo -> couture ring at start of scroll!
      const looseAlpha =
        mode === 'gem' ? 1 - eIO(win(uA, 0.02, 0.24)) : 0;
      const ringAtHeroReveal =
        mode === 'gem' ? eIO(win(uA, 0.04, 0.28)) : 1;

      if (looseHeroRef.current) {
        looseHeroRef.current.style.opacity = String(looseAlpha);
        const looseScale = 1 + win(uA, 0, 0.28) * 0.12;
        looseHeroRef.current.style.transform = `translate(-50%, calc(-50% - ${
          uA * 60
        }px)) scale(${looseScale})`;
      }

      // Ring 1: Hero -> Velvet Box slot
      const rk = eIO(uA);
      const rB = eIO(uB);
      const ring0 = {
        sc: hero.w / 1000,
        sx: hero.x,
        sy: hero.y,
      };
      const ringBoxScale = (box.w * (G.box.ringOW / G.box.n)) / (1000 * RINGK);
      const ring1Target = {
        sc: ringBoxScale,
        sx: box.x + (box.w * G.box.ringX) / G.box.n,
        sy: box.y + (box.w * G.box.ringY) / G.box.n,
      };

      const rSc = lerp(ring0.sc, ring1Target.sc, rk);
      const rSX = lerp(ring0.sx, ring1Target.sx, rk);
      // Use FH (vh / S) so ring stays 100% locked inside velvet box on all aspect ratios
      const rSY = lerp(ring0.sy, ring1Target.sy, rk) - rB * FH;
      const rX = rSX - (G.ring.sx / G.ring.n) * 1000 * rSc;
      const rY = rSY - (G.ring.sy / G.ring.n) * 1000 * rSc;

      const ring1Opacity =
        uB >= 1 ? 0 : mode === 'gem' && uA < 0.28 ? ringAtHeroReveal : 1;
      place(ring1Ref.current, rX, rY, rSc, ring1Opacity);

      if (ring1GlowRef.current) {
        ring1GlowRef.current.style.opacity = String(
          (1 - win(uA, 0, 0.35)) * (mode === 'gem' ? 0.55 + looseAlpha * 0.35 : 0.92)
        );
      }
      if (ring1ReflRef.current) {
        ring1ReflRef.current.style.opacity = String(
          (1 - win(uA, 0, 0.25)) * 0.34 * ringAtHeroReveal
        );
      }

      // Velvet Box Front Lip (pixel-registered via FH so box never tears apart on resize!)
      const bY = box.y + (s1y / 100) * FH;
      place(
        boxFrontRef.current,
        box.x,
        bY,
        1,
        uA <= 0 || uB >= 1 ? 0 : 1
      );

      // Section 1 Headline lines (5 lines, muted -> ink / jewel accent)
      const headLines =
        headlineWrapRef.current?.querySelectorAll<HTMLElement>('.yk-hline');
      headLines?.forEach((ln, i) => {
        const meta = cat.stage.headlineLines[i];
        const a = 0.28 + i * 0.08;
        const p = eO(win(uA, a, a + 0.36));
        ln.style.opacity = String(p);
        ln.style.transform = `translate3d(0,${(1 - p) * 28}px,0)`;

        const cT = eIO(win(uA, 0.52 + i * 0.05, 0.96));
        const targetRgb = meta?.color === 'accent' ? accentRgb : INK_RGB;
        ln.style.color = mixRgb(MUTED_RGB, targetRgb, cT);

        const splitSpan = ln.querySelector<HTMLElement>('.yk-hsplit');
        if (splitSpan) {
          splitSpan.style.color = mixRgb(MUTED_RGB, INK_RGB, cT);
        }
      });

      // Section 1 Left 12-Gemstone List
      const listItems = listWrapRef.current?.querySelectorAll<HTMLElement>('li');
      listItems?.forEach((li, i) => {
        const a = 0.3 + i * 0.025;
        const p = eO(win(uA, a, Math.min(0.98, a + 0.32)));
        li.style.opacity = String(p);
        li.style.transform = `translate3d(${(1 - p) * -14}px,0,0)`;
      });

      // Section 2 Dual Featured Cards + Step 2->3 Full-Screen Expansion
      const cE = eIO(uC);
      const ovX = lerp(L.oval.x, -ox / S, cE);
      const ovY = lerp(L.oval.y, -oy / S, cE);
      const ovW = lerp(L.oval.w, FW, cE);
      const ovH = lerp(L.oval.h, FH, cE);
      const ovRad = lerp(24, 0, cE);

      if (cardHaloRef.current) {
        const hX = L.halo.x - cE * (L.halo.x + L.halo.w + 90 + ox / S);
        cardHaloRef.current.style.left = `${hX}px`;
        cardHaloRef.current.style.top = `${L.halo.y}px`;
        cardHaloRef.current.style.width = `${L.halo.w}px`;
        cardHaloRef.current.style.height = `${L.halo.h}px`;
        cardHaloRef.current.style.opacity = String(1 - win(uC, 0.35, 0.85));
        cardHaloRef.current.style.pointerEvents = uC > 0.2 ? 'none' : 'auto';
      }

      if (cardOvalRef.current) {
        cardOvalRef.current.style.left = `${ovX}px`;
        cardOvalRef.current.style.top = `${ovY}px`;
        cardOvalRef.current.style.width = `${ovW}px`;
        cardOvalRef.current.style.height = `${ovH}px`;
        cardOvalRef.current.style.borderRadius = `${ovRad}px`;
        cardOvalRef.current.style.borderColor = `rgba(255,255,255,${lerp(
          0.2,
          0,
          cE
        )})`;

        cardOvalRef.current.style.pointerEvents = uD > 0.1 ? 'none' : 'auto';
        cardOvalRef.current.querySelectorAll<HTMLElement>('.yk-t').forEach((t) => {
          t.style.opacity = String(1 - win(uC, 0.1, 0.55));
        });
      }

      // Position Oval Ring photo accurately inside the right card before detaching to hand
      const eX = lerp(L.oval.x + L.oval.w / 2, L.exp.x, cE);
      const eY = lerp(L.oval.y + L.oval.h * 0.56, L.exp.y, cE);
      const pw = lerp(L.oval.w * 0.96, L.exp.pw, cE);

      if (photoOvalRef.current) {
        const quadSize = pw * (1024 / G.cellOval.ow);
        photoOvalRef.current.style.width = `${quadSize}px`;
        photoOvalRef.current.style.height = `${quadSize}px`;
        photoOvalRef.current.style.left = `${
          eX - ovX - (G.cellOval.sx / 1024) * quadSize
        }px`;
        photoOvalRef.current.style.top = `${
          eY - ovY - (G.cellOval.sy / 1024) * quadSize
        }px`;
        photoOvalRef.current.style.opacity = String(
          uD > 0 ? 1 - win(uD, 0, 0.08) : 1
        );
      }

      // Expanded actions pill bar when right card is full-screen (around step 3)
      if (expandedActionsRef.current) {
        const showExp = win(uC, 0.65, 1) * (1 - win(uD, 0, 0.14));
        expandedActionsRef.current.style.opacity = String(showExp);
        expandedActionsRef.current.style.pointerEvents =
          showExp > 0.5 ? 'auto' : 'none';
        expandedActionsRef.current.style.transform = `translate(-50%, ${
          (1 - showExp) * 14
        }px)`;
      }

      // Step 3 -> 4: Flying Oval Ring (ring2) -> Bare Hand -> Worn Hand + Color Tint
      const rise = eO(win(uD, 0.12, 0.44));
      const fly = eIO(win(uD, 0.24, 0.72));
      const land = eIO(win(uD, 0.62, 0.78));
      const copyIn = win(uD, 0.72, 1);

      const hSc = lerp(L.hand.pre, 1, fly);
      const hW = (L.hand.h * G.hand.w) / G.hand.h;
      const hX = L.hand.x + (hW * (1 - hSc)) / 2;
      const hY = L.hand.y + (L.hand.h * (1 - hSc)) / 2 + (1 - rise) * L.riseY;

      place(handRef.current, hX, hY, hSc, uD > 0.1 ? 1 : 0);
      setHandOpacity(land, tintOp);

      const startW = (L.exp.pw * G.oval.n) / G.oval.ow;
      const startSc = startW / 1000;
      const startX = L.exp.x - (G.oval.sx / G.oval.n) * startW;
      const startY = L.exp.y - (G.oval.sy / G.oval.n) * startW;

      const targetStoneW = (G.hand.stw / G.hand.w) * hW * hSc;
      const targetOvalW = targetStoneW * (G.oval.n / G.oval.stw);
      const targetSc = targetOvalW / 1000;
      const targetSX = hX + (G.hand.sx / G.hand.w) * hW * hSc;
      const targetSY = hY + (G.hand.sy / G.hand.h) * L.hand.h * hSc;
      const targetX = targetSX - (G.oval.sx / G.oval.n) * targetOvalW;
      const targetY = targetSY - (G.oval.sy / G.oval.n) * targetOvalW;

      const r2Op =
        uD <= 0 ? 0 : (1 - win(uD, 0.72, 0.82)) * win(uD, 0, 0.06);
      place(
        ring2Ref.current,
        lerp(startX, targetX, fly),
        lerp(startY, targetY, fly),
        lerp(startSc, targetSc, fly),
        r2Op
      );

      // Copy reveal on the right side of the hand
      const copyKids =
        copyWrapRef.current?.querySelectorAll<HTMLElement>('.yk-ck');
      copyKids?.forEach((el, idx) => {
        const p = eO(win(copyIn, idx * 0.14, idx * 0.14 + 0.56));
        el.style.opacity = String(p);
        el.style.transform = `translate3d(0,${(1 - p) * 26}px,0)`;
      });
      if (ruleRef.current) {
        const p = eO(win(copyIn, 0.45, 0.96));
        ruleRef.current.style.opacity = String(p * 0.55);
        ruleRef.current.style.transform = `scaleX(${p})`;
        ruleRef.current.style.transformOrigin = 'left';
      }
      if (footerNoteRef.current) {
        const p = eO(win(copyIn, 0.55, 1));
        footerNoteRef.current.style.opacity = String(p);
      }
    };

    const tick = (now: number) => {
      const idx = Math.min(fromStep, toStep);
      const dur =
        Math.abs(toStep - fromStep) > 1
          ? Math.max(0.65, Math.abs(toStep - fromStep) * 0.45)
          : DUR[idx] ?? 0.75;
      const raw = clamp((now - t0) / (dur * 1000));
      const eased = Math.abs(toStep - fromStep) > 1 ? eO2(raw) : raw;
      pos = lerp(fromStep, toStep, eased);
      render();
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        pos = toStep;
        animating = false;
        render();
      }
    };

    const goTo = (target: number) => {
      const clamped = clamp(Math.round(target), 0, 4);
      if (animating && clamped === toStep) return;
      if (!animating && clamped === Math.round(pos)) return;
      if (reduced) {
        cancelAnimationFrame(rafId);
        animating = false;
        pos = clamped;
        render();
        return;
      }
      fromStep = pos;
      toStep = clamped;
      t0 = performance.now();
      animating = true;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    };

    jumpToRef.current = goTo;
    rerenderRef.current = render;

    const stepDir = (dir: number) => {
      if (animating) return;
      goTo(Math.round(pos) + dir);
    };

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current) return;
      // Allow horizontal scrolling inside the bottom gemstone family switcher
      const target = e.target as HTMLElement | null;
      if (target?.closest('.yk-gem-switcher')) return;
      e.preventDefault();
      const absY = Math.abs(e.deltaY);
      const isNewGesture = absY > lastWheelAbs + 14;
      lastWheelAbs = absY;

      if (wheelTimer !== null) window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        wheelArmed = true;
        lastWheelAbs = 0;
      }, 280);

      if (animating || absY < 16 || (!wheelArmed && !isNewGesture)) return;
      wheelArmed = false;
      stepDir(e.deltaY > 0 ? 1 : -1);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.yk-gem-switcher')) return;
      touchY = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (modalOpenRef.current || touchY === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchY;
      const dy = touchY - endY;
      touchY = null;
      if (Math.abs(dy) > 42) {
        stepDir(dy > 0 ? 1 : -1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (
        e.key === ' ' &&
        (tag === 'BUTTON' ||
          tag === 'A' ||
          target?.getAttribute('role') === 'button' ||
          target?.getAttribute('role') === 'tab')
      ) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        stepDir(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        stepDir(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(4);
      }
    };

    layout();
    render();

    // Subtle luxury entrance animation
    if (!reduced && ghostRef.current && stageRef.current) {
      ghostRef.current.animate(
        [
          { opacity: 0, letterSpacing: '0.08em' },
          { opacity: 1, letterSpacing: '-0.02em' },
        ],
        { duration: 950, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
    }

    const onResize = () => {
      layout();
      render();
    };

    const vv = window.visualViewport;
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    vv?.addEventListener('resize', onResize);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      if (wheelTimer !== null) window.clearTimeout(wheelTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      vv?.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('mob', 'short-land');
    };
  }, []);

  const handleImgFallback = (
    e: React.SyntheticEvent<HTMLImageElement>,
    fallback: string
  ) => {
    const img = e.currentTarget;
    const failedSrc = img.currentSrc || img.src;
    if (failedSrc === fallback || img.dataset.fallbackFor === failedSrc) return;
    img.dataset.fallbackFor = failedSrc;
    img.src = fallback;
  };

  const handleNextGemstone = () => {
    const nextIdx = (activeCategoryIndex + 1) % GEMSTONE_CATEGORIES.length;
    onChangeCategoryIndex(nextIdx);
    setHeroMode('gem');
    jumpToRef.current(0);
  };

  const primaryStone = activeCategory.items[0];
  const nextCategory =
    GEMSTONE_CATEGORIES[(activeCategoryIndex + 1) % GEMSTONE_CATEGORIES.length];

  return (
    <div ref={stageRef} className="yk-stage">
      {/* Adaptive Top Navigation */}
      <header
        className={`yk-nav ${isLightChrome ? 'is-light' : ''}`}
        style={{ color: isLightChrome ? '#070d1c' : '#ffffff' }}
      >
        <button
          type="button"
          className="yk-logo"
          onClick={() => jumpToRef.current(0)}
          aria-label="YKGEMS Home"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 1l2.8 7.2L22 11l-7.2 2.8L12 21l-2.8-7.2L2 11l7.2-2.8L12 1z" />
          </svg>
          <span>YKGEMS</span>
        </button>

        <nav className="yk-links" aria-label="Primary navigation">
          <button
            type="button"
            className={uiStep === 0 ? 'is-active' : ''}
            onClick={() => jumpToRef.current(0)}
          >
            Home
          </button>
          <button
            type="button"
            className={uiStep === 1 ? 'is-active' : ''}
            onClick={() => jumpToRef.current(1)}
          >
            Gemstones
          </button>
          <button
            type="button"
            className={uiStep === 2 || uiStep === 3 ? 'is-active' : ''}
            onClick={() => jumpToRef.current(2)}
          >
            Collections
          </button>
          <button
            type="button"
            className={uiStep === 4 ? 'is-active' : ''}
            onClick={() => jumpToRef.current(4)}
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => onOpenInquiry(primaryStone, 'Private Acquisition')}
          >
            Contact
          </button>
        </nav>

        <div className="yk-icons">
          <button
            type="button"
            className="yk-icon-btn"
            onClick={onOpenSearch}
            aria-label="Search gemstones"
          >
            <Search />
          </button>
          <button
            type="button"
            className="yk-icon-btn"
            onClick={onOpenAccount}
            aria-label="Client Vault"
          >
            <User />
            {savedCount > 0 && (
              <span className="yk-vault-count">{savedCount}</span>
            )}
          </button>
          <button
            type="button"
            className="yk-icon-btn yk-menu-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu />
          </button>
        </div>
      </header>

      {/* Mobile & Short-Landscape Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="yk-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="YKGEMS navigation menu"
        >
          <div className="yk-mobile-menu-head">
            <span className="flex items-center gap-2 font-serif text-[19px] font-bold tracking-[0.14em]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M12 1l2.8 7.2L22 11l-7.2 2.8L12 21l-2.8-7.2L2 11l7.2-2.8L12 1z" />
              </svg>
              YKGEMS
            </span>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-[#b89b5e] hover:text-[#dfc79a]"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="yk-mobile-menu-body">
            <div>
              <p className="mb-2 font-sans text-[10.5px] tracking-[0.22em] text-[#b89b5e]">
                Explore Journey
              </p>
              <nav className="yk-mobile-nav-links" aria-label="Mobile navigation">
                {[
                  { label: 'Home', step: 0 },
                  { label: 'Velvet Ring Box', step: 1 },
                  { label: 'Featured Collections', step: 2 },
                  { label: 'Expanded Ring View', step: 3 },
                  { label: 'Signature Hand Reveal', step: 4 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className={uiStep === item.step ? 'is-active' : ''}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      jumpToRef.current(item.step);
                    }}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 opacity-55" strokeWidth={1.4} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInquiry(primaryStone, 'Private Acquisition');
                  }}
                >
                  <span>Private Inquiry</span>
                  <ArrowRight className="h-4 w-4 opacity-55" strokeWidth={1.4} />
                </button>
              </nav>
            </div>

            <div>
              <p className="mb-3 font-sans text-[10.5px] tracking-[0.22em] text-[#b89b5e]">
                12 Gemstone Categories
              </p>
              <div className="yk-mobile-gem-grid">
                {GEMSTONE_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`yk-mobile-gem-card ${
                      idx === activeCategoryIndex ? 'is-active' : ''
                    }`}
                    onClick={() => {
                      onChangeCategoryIndex(idx);
                      setMobileMenuOpen(false);
                    }}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <span className="truncate">{cat.navLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right-Edge Step Progress Dots */}
      <div
        className="yk-progress-rail"
        style={{ color: isLightChrome ? '#070d1c' : '#ffffff' }}
        aria-label="Stage navigation"
      >
        {STEP_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            className={`yk-progress-dot ${uiStep === i ? 'is-active' : ''}`}
            onClick={() => jumpToRef.current(i)}
            aria-label={`Jump to ${label}`}
            title={label}
          />
        ))}
      </div>

      {/* SECTION 0: Hero (Loose Macro Gem -> Couture Ring) */}
      <section ref={s0Ref} className="yk-sec yk-sec-dark" aria-label="Hero">
        <div className="yk-frame">
          <div
            ref={ghostRef}
            className="yk-ghost"
            style={{ backgroundImage: activeCategory.stage.ghostGradient }}
          >
            {activeCategory.stage.ghostWord}
          </div>

          <div ref={taglineRef} className="yk-tagline" aria-hidden="true">
            <i />
            <span>Rare · Natural · Timeless</span>
            <i />
          </div>

          <button
            ref={scrollBtnRef}
            type="button"
            className="yk-scrollbtn"
            onClick={() => jumpToRef.current(1)}
            aria-label="Advance to Velvet Ring Box"
          >
            <ChevronDown />
          </button>

          {/* Loose photorealistic macro gemstone (cross-dissolves smoothly into ring on scroll!) */}
          <div ref={looseHeroRef} className="yk-loose-hero">
            <div
              className="yk-loose-glow"
              style={{ background: activeCategory.stage.glowRadial }}
              aria-hidden="true"
            />
            <div
              className="yk-loose-hero-inner"
              style={{
                animationPlayState:
                  uiStep === 0 && !modalOpen && heroMode === 'gem'
                    ? 'running'
                    : 'paused',
              }}
            >
              <img
                src={activeCategory.heroImage}
                alt={`${activeCategory.title} natural loose gemstone`}
                decoding="async"
                referrerPolicy="no-referrer"
                style={{
                  objectPosition: activeCategory.heroPosition ?? '50% 50%',
                  transform: `scale(${activeCategory.heroScale ?? 1.04})`,
                  filter: activeCategory.heroFilter ?? 'none',
                }}
                onError={(e) => handleImgFallback(e, IMAGES.collectionHero)}
              />
            </div>
          </div>

          {/* Toggle Loose Gem vs Couture Ring on Step 0 */}
          <div
            ref={modeToggleRef}
            className="yk-mode-toggle"
            role="group"
            aria-label="Hero display mode"
          >
            <button
              type="button"
              className={heroMode === 'gem' ? 'is-active' : ''}
              onClick={() => setHeroMode('gem')}
            >
              Loose Gem
            </button>
            <button
              type="button"
              className={heroMode === 'ring' ? 'is-active' : ''}
              onClick={() => setHeroMode('ring')}
            >
              Ring
            </button>
          </div>

          <div ref={heroControlsRef} className="yk-hero-controls">
            <button
              type="button"
              className="yk-hero-pill"
              onClick={() => onSelectStone(primaryStone)}
            >
              View Dossier
            </button>
            <button
              type="button"
              className="yk-hero-pill is-gold"
              onClick={() =>
                onOpenInquiry(primaryStone, 'Private Acquisition')
              }
            >
              Private Inquiry
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 1: Velvet Ring Box + 12-Gemstone Interactive List + Stacked Headline */}
      <section
        ref={s1Ref}
        className="yk-sec yk-sec-light"
        aria-label="Velvet Ring Box Showcase"
      >
        <div className="yk-frame">
          <div ref={boxBackRef} className="yk-boxback">
            <img
              src={REF_ASSETS.box}
              alt="Open navy velvet ring box"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => handleImgFallback(e, REF_ASSETS.boxFallback)}
            />
          </div>

          <ul
            ref={listWrapRef}
            className="yk-list"
            aria-label="Select a gemstone category"
          >
            {GEMSTONE_CATEGORIES.map((cat, idx) => {
              const active = idx === activeCategoryIndex;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    className={active ? 'is-active' : ''}
                    style={{
                      color: active ? cat.stage.inkAccent : undefined,
                    }}
                    onClick={() => onChangeCategoryIndex(idx)}
                  >
                    <span className="yk-list-idx">{cat.index}</span>
                    <span className="yk-list-name">{cat.navLabel}</span>
                    <i />
                  </button>
                </li>
              );
            })}
          </ul>

          <div ref={headlineWrapRef} className="yk-headline" aria-live="polite">
            {activeCategory.stage.headlineLines.map((line, i) => (
              <div key={`${activeCategory.id}-line-${i}`} className="yk-hline">
                {line.text}
                {line.split ? (
                  <span className="yk-hsplit">{line.split}</span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: Dual Featured Cards (Left = Loose Macro Gemstone, Right = Oval Ring Setting) */}
      <section
        ref={s2Ref}
        className="yk-sec yk-sec-dark"
        aria-label="Featured Collections"
      >
        <div className="yk-frame">
          {/* Left Card: Photorealistic Loose Gemstone */}
          <div
            ref={cardHaloRef}
            className="yk-card"
            role="button"
            tabIndex={0}
            aria-label={`Inspect ${activeCategory.title} loose specimen`}
            onClick={() => onSelectStone(primaryStone)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectStone(primaryStone);
              }
            }}
          >
            <div className="yk-photo-loose">
              <img
                src={activeCategory.heroImage}
                alt={`${activeCategory.title} macro loose specimen`}
                decoding="async"
                referrerPolicy="no-referrer"
                style={{
                  objectPosition: activeCategory.heroPosition ?? '50% 50%',
                  transform: `scale(${activeCategory.heroScale ?? 1.05})`,
                  filter: activeCategory.heroFilter ?? 'none',
                }}
                onError={(e) => handleImgFallback(e, IMAGES.collectionHero)}
              />
            </div>
            <div className="yk-t">
              <h3>{activeCategory.stage.looseCardTitle}</h3>
              <p>{activeCategory.stage.looseCardSubtitle}</p>
            </div>
          </div>

          {/* Right Card: Color-Matched Couture Oval Ring Setting */}
          <div
            ref={cardOvalRef}
            className="yk-card"
            role="button"
            tabIndex={0}
            aria-label={`Expand ${activeCategory.stage.ringCardTitle}`}
            onClick={() => {
              if (uiStep === 3) {
                onSelectStone(primaryStone);
              } else {
                jumpToRef.current(3);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (uiStep === 3) {
                  onSelectStone(primaryStone);
                } else {
                  jumpToRef.current(3);
                }
              }
            }}
          >
            <div
              ref={photoOvalRef}
              className="yk-photo-oval"
              style={{
                filter: activeCategory.stage.ringFilter,
              }}
            >
              <img
                src={REF_ASSETS.cards}
                alt={`${activeCategory.stage.ringCardTitle} preview`}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => handleImgFallback(e, REF_ASSETS.cardsFallback)}
              />
            </div>
            <div className="yk-t">
              <h3>{activeCategory.stage.ringCardTitle}</h3>
              <p>{activeCategory.stage.ringCardSubtitle}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Hand & Active Gemstone Story Reveal */}
      <section
        ref={s3Ref}
        className="yk-sec yk-sec-light"
        aria-label="Signature Hand Presentation"
      >
        <div className="yk-frame">
          <div ref={handRef} className="yk-hand">
            <img
              src={REF_ASSETS.handBare}
              alt="Bare hand ready for gemstone ring placement"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => handleImgFallback(e, REF_ASSETS.handBareFallback)}
            />
            <img
              ref={handWornRef}
              src={REF_ASSETS.hand}
              alt={`Hand wearing ${activeCategory.title} signature ring`}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => handleImgFallback(e, REF_ASSETS.handFallback)}
            />
            {/* Gemstone-only color overlay so skin remains 100% untouched */}
            <div
              ref={handTintRef}
              className="yk-hand-gem-tint"
              style={{ backgroundColor: activeCategory.stage.handTintColor }}
            />
            <div
              ref={handGlowRef}
              className="yk-hand-gem-glow"
              style={{ background: activeCategory.stage.glowRadial }}
            />
          </div>

          <div ref={copyWrapRef} className="yk-copy">
            <h2 className="yk-ck">{activeCategory.title}</h2>
            <div
              className="yk-subline yk-ck"
              style={{ color: activeCategory.stage.inkAccent }}
            >
              Rare Gemstones. Exceptional Beauty. Timeless Value.
            </div>
            <p className="yk-ck">{activeCategory.description}</p>
            <div className="yk-copy-varieties yk-ck">
              {activeCategory.varieties.join(' · ')}
            </div>
            <div className="yk-copy-actions yk-ck">
              <button
                type="button"
                className="yk-buy"
                onClick={() =>
                  onOpenInquiry(primaryStone, 'Private Acquisition')
                }
              >
                Private Inquiry
              </button>
              <button
                type="button"
                className="yk-next-gem-btn"
                onClick={handleNextGemstone}
              >
                <span>Next: {nextCategory.navLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div ref={ruleRef} className="yk-rule" />
          <div ref={footerNoteRef} className="yk-footer-note">
            <span>YKGEMS · Private Gemstone House</span>
            <span>
              {activeCategory.index} / {GEMSTONE_CATEGORIES.length} ·{' '}
              {activeCategory.navLabel}
            </span>
          </div>
        </div>
      </section>

      {/* FLOATING PIXEL-REGISTERED TRANSITION LAYER (Ring 1, Velvet Box Front Lip, Ring 2) */}
      <div ref={topLayerRef} className="yk-top" aria-hidden="true">
        <div className="yk-frame">
          <div ref={ring1Ref} className="yk-ring yk-abs">
            <div ref={ring1InRef} className="yk-in">
              <div
                ref={ring1GlowRef}
                className="yk-glow"
                style={{ background: activeCategory.stage.glowRadial }}
              />
              <img
                ref={ring1ReflRef}
                className="yk-refl"
                src={REF_ASSETS.ring}
                alt=""
                decoding="async"
                referrerPolicy="no-referrer"
                style={{ filter: activeCategory.stage.ringFilter }}
                onError={(e) => handleImgFallback(e, REF_ASSETS.ringFallback)}
              />
              <img
                className="yk-ring-photo"
                src={REF_ASSETS.ring}
                alt=""
                decoding="async"
                referrerPolicy="no-referrer"
                style={{ filter: activeCategory.stage.ringFilter }}
                onError={(e) => handleImgFallback(e, REF_ASSETS.ringFallback)}
              />
            </div>
          </div>

          <div ref={boxFrontRef} className="yk-boxfront yk-abs">
            <img
              src={REF_ASSETS.box}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => handleImgFallback(e, REF_ASSETS.boxFallback)}
            />
          </div>

          <div ref={ring2Ref} className="yk-ring yk-abs">
            <img
              className="yk-ring-photo"
              src={REF_ASSETS.oval}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              style={{ filter: activeCategory.stage.ringFilter }}
              onError={(e) => handleImgFallback(e, REF_ASSETS.ovalFallback)}
            />
          </div>
        </div>
      </div>

      {/* Expanded Full-Screen Card Actions (Step 3) */}
      <div ref={expandedActionsRef} className="yk-expanded-actions">
        <button
          type="button"
          className="yk-hero-pill"
          onClick={() => onSelectStone(primaryStone)}
        >
          Inspect Details
        </button>
        <button
          type="button"
          className="yk-hero-pill is-gold"
          onClick={() => onOpenInquiry(primaryStone, 'Private Acquisition')}
        >
          Private Inquiry
        </button>
        <button
          type="button"
          className="yk-hero-pill"
          onClick={() => jumpToRef.current(4)}
        >
          Continue
        </button>
      </div>

      {/* Bottom 12-Gemstone Family Switcher Rail */}
      <div
        ref={switcherRef}
        className={`yk-gem-switcher ${isLightChrome ? 'is-light' : ''}`}
        role="tablist"
        aria-label="Gemstone categories"
      >
        {GEMSTONE_CATEGORIES.map((cat, idx) => {
          const isActive = idx === activeCategoryIndex;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-cat-idx={idx}
              className={`yk-gem-chip ${isActive ? 'is-active' : ''}`}
              onClick={() => onChangeCategoryIndex(idx)}
            >
              <span
                className="yk-gem-swatch"
                style={{ backgroundColor: cat.accentColor }}
              />
              <span>{cat.navLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
