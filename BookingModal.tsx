import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle2 } from 'lucide-react';

// Telegram username (without the @). Links open a chat with you; `text` pre-fills the message.
export const TELEGRAM_USERNAME = 'shunodle';
export const TELEGRAM_DISPLAY = '@shunodle';
export const telegramLink = (text?: string) =>
  `https://t.me/${TELEGRAM_USERNAME}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const BOOKING_SHOOT_TYPES = [
  'Sports',
  'Videography',
  'Portraits',
  'Events',
  'Automotive',
  'Commercial/Brand',
  'Other',
];

const DURATION_OPTIONS = ['1 hr', '1.5 hrs', '2 hrs', '3 hrs', '4 hrs', '5+ hrs', 'Not sure yet'];

interface BookingModalProps {
  open: boolean;
  presetShootType?: string;
  onClose: () => void;
}

const todayIso = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const formatDate = (iso: string) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-SG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (hhmm: string) => {
  if (!hhmm) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`;
};

const inputClass =
  'w-full border border-white/20 bg-[#1C1C1C] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white [color-scheme:dark]';
const labelClass =
  'block text-[10px] uppercase tracking-[0.16em] text-white/55 mb-1.5';

export function BookingModal({ open, presetShootType, onClose }: BookingModalProps) {
  const [name, setName] = useState('');
  const [shootType, setShootType] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [sentLink, setSentLink] = useState<string | null>(null);

  // Each time the form opens, start fresh and pre-select the shoot type if one was chosen.
  useEffect(() => {
    if (!open) return;
    setSentLink(null);
    if (presetShootType) setShootType(presetShootType);
  }, [open, presetShootType]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      "Hi kf.exposure! I'd like to book a shoot.",
      '',
      `• Name: ${name.trim()}`,
      `• Shoot type: ${shootType}`,
      `• Date: ${formatDate(date)}`,
      time ? `• Start time: ${formatTime(time)}` : null,
      duration ? `• Duration: ${duration}` : null,
      `• Location: ${location.trim()}`,
      details.trim() ? `• Details: ${details.trim()}` : null,
    ].filter((l): l is string => l !== null);
    const link = telegramLink(lines.join('\n'));
    window.open(link, '_blank', 'noopener,noreferrer');
    setSentLink(link);
  };

  const resetAndClose = () => {
    if (sentLink) {
      setName('');
      setShootType('');
      setDate('');
      setTime('');
      setDuration('');
      setLocation('');
      setDetails('');
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="booking-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={resetAndClose}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/85 backdrop-blur-sm"
        >
          <div className="min-h-full flex items-start sm:items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-title"
              className="relative w-full max-w-2xl my-2 bg-[#141414] text-white border border-white/15 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 sm:px-8 py-5">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/50">
                    Bookings Open · Singapore
                  </p>
                  <h2
                    id="booking-title"
                    className="font-heading text-xl sm:text-2xl font-bold uppercase tracking-[0.06em] text-white mt-0.5"
                  >
                    Book a Shoot
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={resetAndClose}
                  aria-label="Close booking form"
                  autoFocus
                  className="p-2.5 border border-white/20 text-white hover:bg-white hover:text-[#111111] transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {sentLink ? (
                <div className="px-5 sm:px-8 py-10 sm:py-14 text-center flex flex-col items-center">
                  <CheckCircle2 className="w-10 h-10 text-white mb-4" />
                  <p className="font-heading text-lg sm:text-xl font-bold uppercase tracking-[0.05em]">
                    Almost done
                  </p>
                  <p className="mt-2 max-w-md text-sm text-white/70 leading-relaxed">
                    Telegram should have opened with your booking details filled in.
                    Just press <span className="text-white font-medium">send</span> and
                    I&apos;ll get back to you to confirm availability.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <a
                      href={sentLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-white text-[#111111] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] hover:bg-white/90 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>Didn&apos;t open? Tap here</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="inline-flex items-center gap-2 border border-white/25 text-white px-5 py-3 text-xs uppercase tracking-[0.14em] hover:bg-white hover:text-[#111111] transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="px-5 sm:px-8 py-6 space-y-4">
                  <p className="text-sm text-white/65 leading-relaxed">
                    Fill in your shoot details and they&apos;ll be sent to me on Telegram.
                    A 50% deposit confirms your date.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="book-name" className={labelClass}>
                        Name *
                      </label>
                      <input
                        id="book-name"
                        type="text"
                        required
                        maxLength={60}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Marcus Tan"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="book-type" className={labelClass}>
                        Shoot type *
                      </label>
                      <select
                        id="book-type"
                        required
                        value={shootType}
                        onChange={(e) => setShootType(e.target.value)}
                        className={inputClass}
                      >
                        <option value="" disabled>
                          Choose one
                        </option>
                        {BOOKING_SHOOT_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor="book-date" className={labelClass}>
                        Date *
                      </label>
                      <input
                        id="book-date"
                        type="date"
                        required
                        min={todayIso()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="book-time" className={labelClass}>
                        Start time
                      </label>
                      <input
                        id="book-time"
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="book-duration" className={labelClass}>
                        Duration
                      </label>
                      <select
                        id="book-duration"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select</option>
                        {DURATION_OPTIONS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="book-location" className={labelClass}>
                      Location *
                    </label>
                    <input
                      id="book-location"
                      type="text"
                      required
                      maxLength={120}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Kallang Football Hub, or 'not decided'"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="book-details" className={labelClass}>
                      Anything else?
                    </label>
                    <textarea
                      id="book-details"
                      rows={3}
                      maxLength={600}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Event name, number of people, style references, photos or video..."
                      className={inputClass}
                    />
                  </div>

                  <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-[11px] text-white/40">
                      * Required · Sends to Telegram {TELEGRAM_DISPLAY}
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 bg-white text-[#111111] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] hover:bg-white/90 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Booking Request</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default BookingModal;
