import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play } from 'lucide-react';
import type { ServiceItem } from './App';

interface WorkItem {
  url: string;
  caption: string;
  type: 'image' | 'video';
  serviceId: string;
  serviceTitle: string;
}

interface WorkSectionProps {
  services: ServiceItem[];
  filter: string; // 'all' or a service id
  onFilterChange: (filter: string) => void;
}

// How many photos the "All" view shows before "View all".
const ALL_INITIAL_COUNT = 12;

export function WorkSection({ services, filter, onFilterChange }: WorkSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const servicesWithWork = useMemo(
    () => services.filter((s) => s.sampleImages.length > 0),
    [services]
  );

  // "All" interleaves categories (sports, portrait, event, car, sports, ...) so the grid feels varied.
  const allItems = useMemo<WorkItem[]>(() => {
    const lists = servicesWithWork.map((s) =>
      s.sampleImages.map((m) => ({
        url: m.url,
        caption: m.caption,
        type: m.type === 'video' ? ('video' as const) : ('image' as const),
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
  }, [servicesWithWork]);

  const filteredItems = useMemo(
    () =>
      filter === 'all'
        ? allItems
        : allItems.filter((item) => item.serviceId === filter),
    [allItems, filter]
  );

  const isTruncated =
    filter === 'all' && !showAll && filteredItems.length > ALL_INITIAL_COUNT;
  const visibleItems = isTruncated
    ? filteredItems.slice(0, ALL_INITIAL_COUNT)
    : filteredItems;

  // The full-screen viewer browses everything in the current filter, not just what's visible.
  const lightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  const goTo = (delta: number) => {
    setLightboxIndex((i) =>
      i === null
        ? i
        : (i + delta + filteredItems.length) % filteredItems.length
    );
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') goTo(1);
      if (e.key === 'ArrowLeft') goTo(-1);
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIndex === null, filteredItems.length]);

  const tabs = [
    { id: 'all', label: 'All', count: allItems.length },
    ...servicesWithWork.map((s) => ({
      id: s.id,
      label: s.title,
      count: s.sampleImages.length,
    })),
  ];

  return (
    <section
      id="work"
      className="bg-[#111111] text-[#F8F8F8] py-14 sm:py-20 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-2">
              02 / Selected Work
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-[0.04em] text-white">
              Past Work
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter past work by category"
            className="-mx-5 px-5 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onFilterChange(tab.id);
                    setShowAll(false);
                  }}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 text-[11px] sm:text-xs uppercase tracking-[0.16em] border transition-colors ${
                    active
                      ? 'bg-white text-[#111111] border-white'
                      : 'border-white/20 text-white/70 hover:text-white hover:border-white/50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={active ? 'text-black/45' : 'text-white/35'}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="columns-2 lg:columns-3 gap-3 sm:gap-5"
        >
          {visibleItems.map((item, idx) => (
            <button
              key={item.url}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              aria-label={`Open ${item.serviceTitle} photo ${idx + 1} full screen`}
              className="group relative block w-full mb-3 sm:mb-5 break-inside-avoid overflow-hidden border border-white/10 bg-[#181818] text-left"
            >
              {item.type === 'video' ? (
                <>
                  <video
                    src={item.url}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-auto block"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-11 h-11 flex items-center justify-center bg-black/60 border border-white/30">
                      <Play className="w-4 h-4 fill-white text-white" />
                    </span>
                  </span>
                </>
              ) : (
                <img
                  src={item.url}
                  alt={item.caption}
                  loading={idx < 4 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              )}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300" />
              <span className="pointer-events-none absolute bottom-3 left-3 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 transition-all duration-300">
                {item.serviceTitle}
              </span>
            </button>
          ))}
        </motion.div>

        {isTruncated ? (
          <div className="mt-6 sm:mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex items-center gap-2 border border-white/25 text-white px-6 py-3 text-xs uppercase tracking-[0.16em] hover:bg-white hover:text-[#111111] transition-colors"
            >
              View all {filteredItems.length} photos
            </button>
          </div>
        ) : null}
      </div>

      <AnimatePresence>
        {lightboxItem ? (
          <motion.div
            key="work-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${lightboxItem.serviceTitle} photo viewer`}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col"
          >
            <div
              className="flex items-center justify-between px-4 sm:px-8 py-4"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.18em] text-white/60">
                {lightboxItem.serviceTitle}
                <span className="text-white/35">
                  {' '}
                  · {(lightboxIndex ?? 0) + 1} / {filteredItems.length}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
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
                  key={lightboxItem.url}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  drag={filteredItems.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) goTo(1);
                    else if (info.offset.x > 60) goTo(-1);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-full max-h-full flex items-center justify-center touch-pan-y"
                >
                  {lightboxItem.type === 'video' ? (
                    <video
                      src={lightboxItem.url}
                      controls
                      autoPlay
                      playsInline
                      className="max-w-full max-h-[calc(100vh-7rem)] block"
                    />
                  ) : (
                    <img
                      src={lightboxItem.url}
                      alt={lightboxItem.caption}
                      draggable={false}
                      className="max-w-full max-h-[calc(100vh-7rem)] object-contain block select-none"
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {filteredItems.length > 1 ? (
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

            {filteredItems.length > 1 ? (
              <p className="sm:hidden pb-5 text-center text-[10px] uppercase tracking-[0.2em] text-white/40">
                Swipe to browse
              </p>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default WorkSection;
