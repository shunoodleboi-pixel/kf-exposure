import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play } from 'lucide-react';
import type { ServiceItem } from './App';

export interface WorkItem {
  url: string;
  caption: string;
  type: 'image' | 'video';
  poster?: string;
  serviceId: string;
  serviceTitle: string;
}

/** All portfolio photos, interleaved by category (sports, portrait, event, car, sports, ...). */
export function buildWorkItems(services: ServiceItem[]): WorkItem[] {
  const lists = services
    .filter((s) => s.sampleImages.length > 0)
    .map((s) =>
      s.sampleImages.map((m) => ({
        url: m.url,
        caption: m.caption,
        type: m.type === 'video' ? ('video' as const) : ('image' as const),
        poster: m.poster,
        serviceId: s.id,
        serviceTitle: s.title,
      }))
    );
  const mixed: WorkItem[] = [];
  const longest = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < longest; i++) {
    lists.forEach((l) => {
      if (l[i]) mixed.push(l[i]);
    });
  }
  return mixed;
}

// ---------------------------------------------------------------------------
// Animated collage shown beside About Me
// ---------------------------------------------------------------------------

interface CollageProps {
  items: WorkItem[];
  /** Called with the photos currently showing and which one was tapped. */
  onOpen: (items: WorkItem[], index: number) => void;
}

function Tile({
  item,
  index,
  duplicate,
  onOpen,
  className,
  imgClassName,
}: {
  item: WorkItem;
  index: number;
  duplicate: boolean;
  onOpen: (index: number) => void;
  className: string;
  imgClassName: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={duplicate ? undefined : `Open ${item.serviceTitle} photo full screen`}
      aria-hidden={duplicate || undefined}
      tabIndex={duplicate ? -1 : 0}
      className={`group relative shrink-0 overflow-hidden bg-[#E6E6E6] ${className}`}
    >
      {item.type === 'video' && duplicate && item.poster ? (
        // Loop copies of a video show its still, so only one copy of each clip plays at a time.
        <img
          src={item.poster}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={imgClassName}
        />
      ) : item.type === 'video' ? (
        <>
          {/* Silent, looping clip — plays like a moving photo in the collage. */}
          <video
            src={item.url}
            poster={item.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className={imgClassName}
          />
          <span className="pointer-events-none absolute top-2 right-2 inline-flex items-center gap-1 bg-black/55 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-white">
            <Play className="w-2.5 h-2.5 fill-white" />
            Video
          </span>
        </>
      ) : (
        <img
          src={item.url}
          alt={duplicate ? '' : item.caption}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`${imgClassName} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
        />
      )}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/70 to-transparent text-left text-[10px] uppercase tracking-[0.18em] text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300">
        {item.serviceTitle}
      </span>
    </button>
  );
}

/** Equaliser grid that reports when its columns are too tall to fit (checked as photos load). */
function EqFit({
  onTooTall,
  className,
  style,
  children,
}: {
  onTooTall: () => void;
  className: string;
  style: React.CSSProperties;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const report = useRef(onTooTall);
  report.current = onTooTall;

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const check = () => {
      if (!box.offsetParent) return; // hidden (phone layout)
      const limit = box.clientHeight;
      const tooTall = [...box.querySelectorAll<HTMLElement>('[data-eq-col]')].some((col) => {
        const stack = col.firstElementChild as HTMLElement | null;
        const pad = parseFloat(getComputedStyle(col).paddingTop) || 0;
        // +12px leaves room for the bobbing motion
        return stack ? pad + stack.offsetHeight + 12 > limit : false;
      });
      if (tooTall) report.current();
    };
    const ro = new ResizeObserver(check);
    ro.observe(box);
    box.querySelectorAll('.collage-eq').forEach((el) => ro.observe(el));
    check();
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

export function AboutCollage({ items, onOpen }: CollageProps) {
  const [filter, setFilter] = useState('all');
  // Which filter's equaliser layout turned out too tall to fit (it then scrolls instead).
  const [overflowFor, setOverflowFor] = useState<string | null>(null);
  const eqOverflow = overflowFor === filter;
  // Same idea on phones, measured separately because the phone collage is smaller.
  const [phoneOverflowFor, setPhoneOverflowFor] = useState<string | null>(null);
  const eqPhoneOverflow = phoneOverflowFor === filter;

  // Filter buttons: "All" plus one per type of work, in the order they first appear.
  // Work can belong to more than one category; "All" shows each piece only once.
  const uniqueItems = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((i) => (seen.has(i.url) ? false : (seen.add(i.url), true)));
  }, [items]);

  const categories = useMemo(() => {
    const seen = new Map<string, { id: string; label: string; count: number }>();
    items.forEach((item) => {
      const c = seen.get(item.serviceId);
      if (c) c.count += 1;
      else seen.set(item.serviceId, { id: item.serviceId, label: item.serviceTitle, count: 1 });
    });
    return [{ id: 'all', label: 'All', count: uniqueItems.length }, ...seen.values()];
  }, [items, uniqueItems]);

  const shown = useMemo(
    () => (filter === 'all' ? uniqueItems : items.filter((i) => i.serviceId === filter)),
    [items, uniqueItems, filter]
  );

  if (items.length === 0) return null;

  const open = (index: number) => onOpen(shown, index);

  // Small categories repeat their photos so the scrolling columns are always full.
  const MIN_TILES = 18;
  const filled: { item: WorkItem; i: number; key: string; dup: boolean }[] = [];
  if (shown.length > 0) {
    for (let k = 0; filled.length < Math.max(MIN_TILES, shown.length); k++) {
      const i = k % shown.length;
      filled.push({ item: shown[i], i, key: `${k}-${shown[i].url}`, dup: k >= shown.length });
    }
  }

  // Not enough photos to fill the scrolling columns? Show each one once in an
  // "equaliser" layout instead: staggered columns that end at different heights.
  const smallSet = shown.length > 0 && shown.length < MIN_TILES;
  const useEqDesktop = smallSet && !eqOverflow;
  const useEqMobile = smallSet && !eqPhoneOverflow;
  const eqCols = Math.min(3, shown.length);
  const eqColumns = Array.from({ length: eqCols }, (_, c) =>
    shown.map((item, i) => ({ item, i })).filter(({ i }) => i % eqCols === c)
  );
  const eqOffsets = ['pt-0', 'pt-14', 'pt-7'];
  const eqMobileColumns = [0, 1].map((c) =>
    shown.map((item, i) => ({ item, i })).filter(({ i }) => i % 2 === c)
  );

  // Desktop: 3 vertical columns drifting up / down / up at different speeds.
  const columnCount = 3;
  const columns = Array.from({ length: columnCount }, (_, c) =>
    filled.filter((_, n) => n % columnCount === c)
  );
  const columnStyles = [
    'collage-up [--collage-speed:110s]',
    'collage-down [--collage-speed:140s]',
    'collage-up [--collage-speed:124s]',
  ];

  // Phones: 2 horizontal rows sliding in opposite directions.
  const rows = [filled.filter((_, n) => n % 2 === 0), filled.filter((_, n) => n % 2 === 1)];
  const rowStyles = ['collage-left [--collage-speed:60s]', 'collage-right [--collage-speed:70s]'];

  return (
    <div
      className="collage relative md:absolute md:inset-0 flex flex-col"
      aria-label="Past work collage"
      role="region"
    >
      <div
        role="group"
        aria-label="Show work by type"
        className="-mx-5 px-5 md:mx-0 md:px-0 mb-4 flex gap-2 overflow-x-auto md:overflow-visible md:flex-wrap shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(cat.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] border transition-colors ${
                active
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'border-black/15 text-black/60 hover:text-black hover:border-black/40'
              }`}
            >
              <span>{cat.label}</span>
              <span className={active ? 'text-white/50' : 'text-black/30'}>{cat.count}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={filter}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="collage-area relative md:flex-1 md:min-h-0"
        >
          {/* ---------- Desktop / tablet ---------- */}
          {useEqDesktop ? (
            <EqFit
              onTooTall={() => setOverflowFor(filter)}
              className="hidden md:grid gap-3 h-full overflow-hidden"
              style={{ gridTemplateColumns: `repeat(${eqCols}, minmax(0, 1fr))` }}
            >
              {eqColumns.map((col, c) => (
                <div key={c} data-eq-col className={`${eqOffsets[c]} pb-3`}>
                  <div
                    className="collage-eq"
                    style={{
                      animationDelay: `${c * -1.3}s`,
                      animationDuration: `${5 + c * 0.8}s`,
                    }}
                  >
                    {col.map(({ item, i }, n) => (
                      <motion.div
                        key={item.url}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.06 * (n * eqCols + c), ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Tile
                          item={item}
                          index={i}
                          duplicate={false}
                          onOpen={open}
                          className="w-full mb-3 block"
                          imgClassName="w-full h-auto block"
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </EqFit>
          ) : (
            <div className="hidden md:grid grid-cols-3 gap-3 h-full overflow-hidden collage-mask-y">
              {columns.map((col, c) => (
                <div key={c} className="relative overflow-hidden">
                  <div className={`flex flex-col ${columnStyles[c]}`}>
                    {/* 4 copies (the animation moves by half = 2 copies), so tall collages never show a gap. */}
                    {[0, 1, 2, 3].map((copy) =>
                      col.map(({ item, i, key, dup }) => (
                        <Tile
                          key={`${copy}-${key}`}
                          item={item}
                          index={i}
                          duplicate={copy > 0 || dup}
                          onOpen={open}
                          className="w-full mb-3"
                          imgClassName="w-full h-auto block"
                        />
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ---------- Phones ---------- */}
          {useEqMobile ? (
            // Fixed height = same as the sliding rows, so photos that don't fit switch to sliding.
            <EqFit
              onTooTall={() => setPhoneOverflowFor(filter)}
              className="md:hidden grid gap-2.5 h-[330px] overflow-hidden"
              style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
            >
              {eqMobileColumns.map((col, c) => (
                <div key={c} data-eq-col className={c === 1 ? 'pt-10' : ''}>
                  <div
                    className="collage-eq"
                    style={{ animationDelay: `${c * -1.5}s`, animationDuration: `${5 + c}s` }}
                  >
                    {col.map(({ item, i }, n) => (
                      <motion.div
                        key={item.url}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.06 * (n * 2 + c), ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Tile
                          item={item}
                          index={i}
                          duplicate={false}
                          onOpen={open}
                          className="w-full mb-2.5 block"
                          imgClassName="w-full h-auto block"
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </EqFit>
          ) : (
            <div className="md:hidden -mx-5 space-y-2.5 overflow-hidden collage-mask-x">
              {rows.map((row, r) => (
                <div key={r} className="overflow-hidden">
                  <div className={`flex w-max ${rowStyles[r]}`}>
                    {[0, 1].map((copy) =>
                      row.map(({ item, i, key, dup }) => (
                        <Tile
                          key={`${copy}-${key}`}
                          item={item}
                          index={i}
                          duplicate={copy > 0 || dup}
                          onOpen={open}
                          className="h-40 mr-2.5"
                          imgClassName="h-40 w-auto max-w-none block"
                        />
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Full-screen photo viewer
// ---------------------------------------------------------------------------

interface LightboxProps {
  items: WorkItem[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

export function Lightbox({ items, index, onIndexChange, onClose }: LightboxProps) {
  const item = index !== null ? items[index] : null;
  const count = items.length;

  const goTo = (delta: number) => {
    if (index === null) return;
    onIndexChange((index + delta + count) % count);
  };

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndexChange((index + 1) % count);
      if (e.key === 'ArrowLeft') onIndexChange((index - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onClose, onIndexChange]);

  const isOpen = index !== null;
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          key="work-lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${item.serviceTitle} photo viewer`}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col"
        >
          <div
            className="flex items-center justify-between px-4 sm:px-8 py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.18em] text-white/60">
              {item.serviceTitle}
              <span className="text-white/35">
                {' '}
                · {(index ?? 0) + 1} / {count}
              </span>
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              autoFocus
              className="p-2.5 border border-white/20 text-white hover:bg-white hover:text-[#111111] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-20 pb-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.url}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                drag={count > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) goTo(1);
                  else if (info.offset.x > 60) goTo(-1);
                }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-full max-h-full flex items-center justify-center touch-pan-y"
              >
                {item.type === 'video' ? (
                  <video
                    src={item.url}
                    poster={item.poster}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="max-w-full max-h-[calc(100vh-7rem)] block"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.caption}
                    draggable={false}
                    className="max-w-full max-h-[calc(100vh-7rem)] object-contain block select-none"
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {count > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(-1);
                  }}
                  aria-label="Previous photo"
                  className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 w-11 h-11 items-center justify-center border border-white/20 bg-black/40 text-white hover:bg-white hover:text-[#111111] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(1);
                  }}
                  aria-label="Next photo"
                  className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 w-11 h-11 items-center justify-center border border-white/20 bg-black/40 text-white hover:bg-white hover:text-[#111111] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            ) : null}
          </div>

          {count > 1 ? (
            <p className="sm:hidden pb-5 text-center text-[10px] uppercase tracking-[0.2em] text-white/40">
              Swipe to browse
            </p>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
