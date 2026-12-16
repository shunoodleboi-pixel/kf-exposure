import React, { useState, useEffect, useCallback, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import * as Accordion from '@radix-ui/react-accordion';
import { motion, AnimatePresence } from 'framer-motion';
import { AboutCollage, Lightbox, buildWorkItems, type WorkItem } from './work';
import {
  BookingModal,
  BOOKING_SHOOT_TYPES,
  TELEGRAM_DISPLAY,
  telegramLink,
} from './BookingModal';
import {
  Instagram,
  ChevronDown,
  X,
  ArrowUpRight,
  CalendarCheck,
  Star,
  Send,
  CheckCircle2,
  Menu,
} from 'lucide-react';

// ============================================================================
// SUPABASE REST API CONFIGURATION (Zero-Dependency Public Reviews Storage)
// ============================================================================

const SUPABASE_URL = 'https://rryevtgshhiihtfahicp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sjkeLFBVt3ZQvhfzfhIfLA_ezZSUHIa';
const SUPABASE_REVIEWS_ENDPOINT = `${SUPABASE_URL}/rest/v1/reviews`;
const LOCAL_REVIEWS_STORAGE_KEY = 'kf_exposure_reviews_fallback_v1';

// ============================================================================
// TYPES & DATA
// ============================================================================

interface ReviewItem {
  id: string;
  name: string;
  service: string;
  rating: number;
  comment: string;
  createdAtMs: number;
}

export interface GalleryMediaItem {
  url: string;
  caption: string;
  aspect: string;
  orientation: 'landscape' | 'vertical';
  type?: 'image' | 'video';
  poster?: string; // still shown before a video loads
}

export interface ServiceItem {
  id: string;
  category: string;
  title: string;
  tagline: string;
  image: string;
  imageAlt: string;
  overview: string;
  whatToExpect: string[];
  rates: string[];
  timings: string;
  deliverables: string;
  hidden?: boolean;
  sampleImages: GalleryMediaItem[];
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  secondaryAnswer?: string;
  hasInstagramLink?: boolean;
}

const INSTAGRAM_URL = 'https://instagram.com/kf.exposure';
// Homepage hero slideshow — swap these for any 3 of your best landscape shots.
// Set noZoom on a photo to skip the slow zoom (keeps already-soft shots crisp).
const HERO_IMAGES: { url: string; alt: string; noZoom?: boolean }[] = [
  {
    url: 'https://i.postimg.cc/cHr4GHct/softball-NJC-vs-RI-2026-brian-65.jpg',
    alt: 'Softball field action',
  },
  {
    url: '/hero-guitar.png',
    alt: 'Close-up of a guitarist playing under coloured stage lights',
    noZoom: true,
  },
  {
    url: 'https://i.postimg.cc/qvx54xbH/Whats-App-Image-2026-12-01-at-11-24-43-PM.jpg',
    alt: 'Automotive shoot at dusk',
  },
];
const HERO_SLIDE_INTERVAL_MS = 5000;

// About section blocks, shown one under another. Edit the text here;
// add more <p> paragraphs (or a whole new block) and spacing is automatic.
const ABOUT_BLOCKS: { id: string; heading: string; content: React.ReactNode }[] = [
  {
    id: 'about',
    heading: 'About Me',
    content: (
      <p>
        Hey, I&apos;m Brian Tay, former President of National Junior College Production Society, with over 100 hours of school photo and video coverage. From fast-paced sports to slow musical events, I aim to take my learnt skills from school to the real world — capturing moments as they happen, for others, as I have for my school.
      </p>
    ),
  },
  {
    id: 'why',
    heading: 'Why Work With Me',
    content: (
      <p>
        I have strong experience in photo and video editing, including DaVinci Resolve and Adobe Premiere Pro. With professional equipment to get the best result, I can ensure fast and reliable turnarounds, whilst being flexible around your schedule.
      </p>
    ),
  },
];

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#services', label: 'What I Do' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#faq', label: 'FAQ' },
];

const ALL_SERVICES_DATA: ServiceItem[] = [
  {
    "id": "sports",
    "category": "Photography",
    "title": "Sports",
    "tagline": "High-shutter action coverage for track meets, court games, school tournaments, and endurance events.",
    "image": "https://i.postimg.cc/x13dKBCJ/IMG-7303.avif",
    "imageAlt": "Softball bats resting on turf before the match",
    "overview": "High-shutter action coverage for track meets, court games, school tournaments, and endurance events.",
    "whatToExpect": [
      "Personalised action & candid photos of you",
      "Team photos & group photoshoots"
    ],
    "rates": [
      "Lead photo: $40/hr",
      "Assisting / second shooter: $25/hr"
    ],
    "timings": "Flexible match/event blocks · 3–5 days photo delivery",
    "deliverables": "Curated high-resolution action gallery with colour grading.",
    "sampleImages": [
      {
        "url": "https://i.postimg.cc/x13dKBCJ/IMG-7303.avif",
        "caption": "Softball · Dugout & Bats Detail",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/qRSBJTmb/IMG-7278.avif",
        "caption": "Softball · Batter & Catcher Focus",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/RFNVxFTC/softball-NJC-vs-RI-2026-brian-18.jpg",
        "caption": "Floorball · Goal Celebration",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/vm8ZXXgc/IMG-2589.jpg",
        "caption": "Badminton · Point Won Reaction",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/JnG4CnQz/squash-NJC-vs-RI-brian-32.avif",
        "caption": "Squash · Mid-Match Grit",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/cHr4GHct/softball-NJC-vs-RI-2026-brian-65.jpg",
        "caption": "Softball · Field Action",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      }
    ]
  },
  {
    "id": "videography",
    "category": "Video",
    "title": "Videography",
    "tagline": "Event coverage, highlight videos and short-form content — filmed and edited in-house.",
    "image": "/work/ndp-parade.jpg",
    "imageAlt": "Parade formations on a school field, filmed from the stands",
    "overview": "Event coverage, highlight videos and short-form content — filmed and edited in-house.",
    "whatToExpect": [
      "Event coverage and highlight videos",
      "Vertical 9:16 reels and short-form content for Instagram and TikTok",
      "Edited in DaVinci Resolve or Premiere Pro, with colour grading and audio sync",
      "Up to 3 revision drafts included for video edits"
    ],
    "rates": [
      "Lead shooting: $50/hr",
      "Assisting: $30/hr",
      "Editing: $50–100 per video (based on complexity)",
      "Heavier edits: custom quote"
    ],
    "timings": "Hourly shoot sessions · 5–10 days delivery depending on length",
    "deliverables": "Edited videos in landscape or vertical formats, ready to post.",
    "sampleImages": [
      {
        "url": "/work/ndp-parade.mp4",
        "poster": "/work/ndp-parade-poster.jpg",
        "caption": "Videography · Parade formations",
        "aspect": "Landscape · 16:9",
        "orientation": "landscape",
        "type": "video"
      },
      {
        "url": "/work/box-packing.mp4",
        "poster": "/work/box-packing-poster.jpg",
        "caption": "Videography · Packing a gift box, overhead",
        "aspect": "Landscape · 16:9",
        "orientation": "landscape",
        "type": "video"
      },
      {
        "url": "/work/video/onlysun-shirt-drop.mp4",
        "poster": "/work/video/onlysun-shirt-drop-poster.jpg",
        "caption": "Videography · onlySUN shirt drop",
        "aspect": "Portrait · 9:16",
        "orientation": "vertical",
        "type": "video"
      },
      {
        "url": "/work/video/onlysun-shirt-flip.mp4",
        "poster": "/work/video/onlysun-shirt-flip-poster.jpg",
        "caption": "Videography · onlySUN shirt flip, overhead",
        "aspect": "Portrait · 9:16",
        "orientation": "vertical",
        "type": "video"
      },
      {
        "url": "/work/video/onlysun-circle-pan.mp4",
        "poster": "/work/video/onlysun-circle-pan-poster.jpg",
        "caption": "Videography · onlySUN collection, circling overhead",
        "aspect": "Portrait · 9:16",
        "orientation": "vertical",
        "type": "video"
      }
    ]
  },
  {
    "id": "portraits",
    "category": "Photography",
    "title": "Portraits",
    "tagline": "Clean, natural-light and on-location portrait sessions tailored for individuals, graduations, and creatives.",
    "image": "https://i.postimg.cc/9Mj1vR2N/Whats-App-Image-2026-12-01-at-11-09-27-PM.jpg",
    "imageAlt": "Editorial portrait photography",
    "overview": "Clean, natural-light and on-location portrait sessions tailored for individuals, graduations, and creatives.",
    "whatToExpect": [
      "Guided posing & natural candid direction throughout the shoot",
      "1–2 nearby spots within your chosen location",
      "10–15 colour-graded & retouched high-res photos"
    ],
    "rates": [
      "$80–100/hr"
    ],
    "timings": "1-hour session (best in morning or golden hour) · 3–5 days delivery",
    "deliverables": "Digital gallery with retouched high-res exports.",
    "sampleImages": [
      {
        "url": "https://i.postimg.cc/9Mj1vR2N/Whats-App-Image-2026-12-01-at-11-09-27-PM.jpg",
        "caption": "Portrait · Natural Light Close-Up",
        "aspect": "Portrait · Uncropped",
        "orientation": "vertical"
      },
      {
        "url": "https://i.postimg.cc/wB3Z2sV5/Whats-App-Image-2026-12-01-at-11-09-32-PM.jpg",
        "caption": "Portrait · Wide Environmental Angle",
        "aspect": "Portrait · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/pTtkghv3/Whats-App-Image-2026-12-01-at-11-09-28-PM.jpg",
        "caption": "Portrait · Directional Side Lighting",
        "aspect": "Portrait · Uncropped",
        "orientation": "vertical"
      },
      {
        "url": "https://i.postimg.cc/pdy4CnZ0/Whats-App-Image-2026-12-01-at-11-09-34-PM.jpg",
        "caption": "Portrait · Low-Angle Architectural Framing",
        "aspect": "Portrait · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/zB1p9bN0/Whats-App-Image-2026-12-01-at-11-09-27-PM-(1).jpg",
        "caption": "Portrait · Candid Depth Frame",
        "aspect": "Portrait · Uncropped",
        "orientation": "vertical"
      },
      {
        "url": "https://i.postimg.cc/mrhJjFwm/Whats-App-Image-2026-12-01-at-11-09-34-PM-(1).jpg",
        "caption": "Portrait · Wide Editorial Composition",
        "aspect": "Portrait · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "/work/portraits/dsc00541.jpg",
        "caption": "Portrait · Picnic with a book",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/portraits/dsc00544.jpg",
        "caption": "Portrait · Picnic, looking up",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/portraits/dsc00551.jpg",
        "caption": "Portrait · Garden swing, golden light",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/portraits/dsc00555.jpg",
        "caption": "Portrait · Garden swing, full length",
        "aspect": "Portrait · 2:3",
        "orientation": "vertical"
      },
      {
        "url": "/work/portraits/dsc00562.jpg",
        "caption": "Portrait · Izakaya, warm interior",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/portraits/dsc00564.jpg",
        "caption": "Portrait · Izakaya, framed by the counter",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/portraits/dsc00566.jpg",
        "caption": "Portrait · Izakaya, backlit window",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      }
    ]
  },
  {
    "id": "events",
    "category": "Photography",
    "title": "Events",
    "tagline": "Candid atmosphere, key stage moments, and guest coverage for private celebrations, school events, and showcases.",
    "image": "https://i.postimg.cc/6QzL1HHt/IMG-3144.jpg",
    "imageAlt": "Live event photography coverage",
    "overview": "Candid atmosphere, key stage moments, and guest coverage for private celebrations, school events, and showcases.",
    "whatToExpect": [
      "Stage highlights, speaker/performer coverage, and group shots",
      "Unobtrusive candid coverage of guests and venue details",
      "Curated edited gallery ready to share with attendees"
    ],
    "rates": [
      "Lead photo: $40/hr",
      "Assisting / second shooter: $25/hr"
    ],
    "timings": "Hourly or 3–4 hr event blocks · 3–5 days delivery",
    "deliverables": "Full event storytelling set delivered digitally.",
    "sampleImages": [
      {
        "url": "https://i.postimg.cc/6QzL1HHt/IMG-3144.jpg",
        "caption": "Events · Frame 01",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/BvNcwhmk/IMG-3145.jpg",
        "caption": "Events · Frame 02",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/6QzL1HHw/IMG-3155.jpg",
        "caption": "Events · Frame 03",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/6QzL1HH9/IMG-3161.jpg",
        "caption": "Events · Frame 04",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      }
    ]
  },
  {
    "id": "automotive",
    "category": "Photography",
    "title": "Automotive",
    "tagline": "Static meets and detail-focused framing for bikes and cars around Singapore.",
    "image": "https://i.postimg.cc/qvx54xbH/Whats-App-Image-2026-12-01-at-11-24-43-PM.jpg",
    "imageAlt": "Automotive photography showcase",
    "overview": "Static meets and detail-focused framing for bikes and cars around Singapore.",
    "whatToExpect": [
      "Full exterior angles, interior/engine details, and static meet shots",
      "Location scouting around Singapore (carparks, industrial, dusk)",
      "15–20 colour-graded high-resolution edited photos (3–5 days delivery)"
    ],
    "rates": [
      "Bike: $80",
      "Car: $100"
    ],
    "timings": "1–1.5 hr shoot (dusk or night)",
    "deliverables": "15–20 high-res edited photos delivered within 3–5 days.",
    "sampleImages": [
      {
        "url": "https://i.postimg.cc/qvx54xbH/Whats-App-Image-2026-12-01-at-11-24-43-PM.jpg",
        "caption": "Automotive · Frame 01",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/dVjxwjWp/Whats-App-Image-2026-12-01-at-11-24-43-PM-(1).jpg",
        "caption": "Automotive · Frame 02",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/Hk9hd9ZH/Whats-App-Image-2026-12-01-at-11-24-43-PM-(2).jpg",
        "caption": "Automotive · Frame 03",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/NjkzBkJQ/Whats-App-Image-2026-12-01-at-11-24-44-PM.jpg",
        "caption": "Automotive · Frame 04",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/3xFcYFSH/Whats-App-Image-2026-12-01-at-11-24-44-PM-(1).jpg",
        "caption": "Automotive · Frame 05",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      },
      {
        "url": "https://i.postimg.cc/ht15c1yW/Whats-App-Image-2026-12-01-at-11-24-44-PM-(2).jpg",
        "caption": "Automotive · Frame 06",
        "aspect": "Landscape · Uncropped",
        "orientation": "landscape"
      }
    ]
  },
  {
    "id": "commercial-brand",
    "category": "Photo & Video",
    "title": "Commercial/Brand",
    "tagline": "Crisp product visuals, workspace lookbooks, and campaign assets built for modern brands and local businesses.",
    "image": "/work/commercial-like-sotong.jpg",
    "imageAlt": "Two models facing away to show the printed backs of black and white t-shirts in a studio",
    "overview": "Crisp product visuals, workspace lookbooks, and campaign assets built for modern brands and local businesses.",
    "whatToExpect": [
      "Pre-shoot alignment on moodboard, shot list, and brand look",
      "Clean product, space, or behind-the-scenes team coverage",
      "Social- and web-ready edited stills or short video cuts"
    ],
    "rates": [
      "From $50/hr",
      "Custom quote per project scope"
    ],
    "timings": "Half-day or hourly bookings · 3–5 days turnaround",
    "deliverables": "Commercial-ready stills & usage-tailored crops.",
    "sampleImages": [
      {
        "url": "/work/commercial/dsc00611.jpg",
        "caption": "Commercial/Brand · BLUR?! tees, studio pose",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/commercial/dsc00614.jpg",
        "caption": "Commercial/Brand · Like Sotong tees, back prints",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/commercial/dsc00570.jpg",
        "caption": "Commercial/Brand · Black tee, studio portrait",
        "aspect": "Portrait · 2:3",
        "orientation": "vertical"
      },
      {
        "url": "/work/commercial/dsc00574.jpg",
        "caption": "Commercial/Brand · Black tee with shoulder bag",
        "aspect": "Portrait · 2:3",
        "orientation": "vertical"
      },
      {
        "url": "/work/commercial/dsc00581.jpg",
        "caption": "Commercial/Brand · Cat print tee, back view on chair",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/commercial/dsc00582.jpg",
        "caption": "Commercial/Brand · Duo pose with armchair",
        "aspect": "Portrait · 2:3",
        "orientation": "vertical"
      },
      {
        "url": "/work/commercial/dsc00591.jpg",
        "caption": "Commercial/Brand · Cat print tee back, duo with armchair",
        "aspect": "Portrait · 2:3",
        "orientation": "vertical"
      },
      {
        "url": "/work/commercial/dsc00592.jpg",
        "caption": "Commercial/Brand · Ghost cat tees, duo standing",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/commercial/dsc00610.jpg",
        "caption": "Commercial/Brand · BLUR?! tees, thinking pose",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/commercial/dsc00548.jpg",
        "caption": "Commercial/Brand · Cat tee, picnic reading",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/commercial/dsc00557.jpg",
        "caption": "Commercial/Brand · Cat tee print on the garden swing",
        "aspect": "Portrait · 2:3",
        "orientation": "vertical"
      },
      {
        "url": "/work/commercial/dsc00558.jpg",
        "caption": "Commercial/Brand · Tees laid out on a picnic mat",
        "aspect": "Landscape · 3:2",
        "orientation": "landscape"
      },
      {
        "url": "/work/video/onlysun-shirt-drop.mp4",
        "poster": "/work/video/onlysun-shirt-drop-poster.jpg",
        "caption": "Commercial/Brand · onlySUN shirt drop",
        "aspect": "Portrait · 9:16",
        "orientation": "vertical",
        "type": "video"
      },
      {
        "url": "/work/video/onlysun-shirt-flip.mp4",
        "poster": "/work/video/onlysun-shirt-flip-poster.jpg",
        "caption": "Commercial/Brand · onlySUN shirt flip, overhead",
        "aspect": "Portrait · 9:16",
        "orientation": "vertical",
        "type": "video"
      },
      {
        "url": "/work/video/onlysun-circle-pan.mp4",
        "poster": "/work/video/onlysun-circle-pan-poster.jpg",
        "caption": "Commercial/Brand · onlySUN collection, circling overhead",
        "aspect": "Portrait · 9:16",
        "orientation": "vertical",
        "type": "video"
      }
    ]
  },
  {
    "id": "short-form",
    "category": "Video",
    "title": "Short-form Content",
    "tagline": "Vertical 9:16 reels, dynamic transitions, and crisp audio sync designed for Instagram Reels and TikTok.",
    "image": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    "imageAlt": "Short-form vertical video production and editing",
    "overview": "Vertical 9:16 reels, dynamic transitions, and crisp audio sync designed for Instagram Reels and TikTok.",
    "whatToExpect": [
      "Smooth handheld/gimbal vertical 9:16 filming on location",
      "Paced cuts, colour grading, and clean audio/beat sync",
      "Up to 3 revision drafts included for edited reels"
    ],
    "rates": [
      "Video shoot-only: $70/hr",
      "Editing: $50–100 per reel (based on complexity)"
    ],
    "timings": "Hourly shoot sessions · 3–5 days edit turnaround",
    "deliverables": "Vertical 1080x1920 60fps exports ready to post.",
    "hidden": true,
    "sampleImages": []
  }
];

const SERVICES_DATA: ServiceItem[] = ALL_SERVICES_DATA.filter(
  (service) => !service.hidden
);

const WORK_ITEMS: WorkItem[] = buildWorkItems(SERVICES_DATA);

const FAQ_DATA: FaqItem[] = [
  {
    "id": "faq-1",
    "question": "How do I book?",
    "answer": " with your preferred shoot type, date, and location. Once we confirm availability and details, a 50% deposit locks in your slot.",
    "hasInstagramLink": true
  },
  {
    "id": "faq-2",
    "question": "What's included?",
    "answer": "Final edited photos and videos are included in the rates above (with up to 3 revision drafts for video edits).",
    "secondaryAnswer": "All deliverables are sent digitally via an online link through Google Drive or your preferred platform. Please note that RAW files are not provided."
  },
  {
    "id": "faq-3",
    "question": "Do you travel?",
    "answer": "Yes, Singapore-wide for all shoots. Travel outside Singapore is available by prior arrangement."
  },
  {
    "id": "faq-4",
    "question": "Delivery turnaround?",
    "answer": "3–5 days for photos, and 5–10 days for videos depending on length."
  },
  {
    "id": "faq-5",
    "question": "Can I send style references?",
    "answer": "Yes — send examples, IG posts, or a moodboard before the shoot so we align on framing, tones, and pacing."
  },
  {
    "id": "faq-6",
    "question": "Rush delivery?",
    "answer": "Available on request for urgent same-day or 24-hour turnarounds, with an extra fee quoted based on deliverable count."
  },
  {
    "id": "faq-7",
    "question": "Do you have your own equipment?",
    "answer": "Yes — I shoot with my own camera body, lenses, microphone, tripods, and essential accessories, so I come fully equipped for every session."
  },
  {
    "id": "faq-8",
    "question": "How does payment work?",
    "answer": "Payment is split into two parts: a 50% deposit upfront to confirm and lock in your booking date, and the remaining 50% once I deliver the finished edited photos or videos."
  }
];

// ============================================================================
// MAIN PORTFOLIO APPLICATION
// ============================================================================

export function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [expandedCardSlot, setExpandedCardSlot] = useState<'left' | 'right'>(
    'left'
  );
  const [carouselViewportWidth, setCarouselViewportWidth] = useState<number>(0);
  // Full-screen photo viewer: which photos it browses, and which one is showing.
  const [lightboxItems, setLightboxItems] = useState<WorkItem[]>(WORK_ITEMS);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  // Booking form popup
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingPreset, setBookingPreset] = useState<string | undefined>();
  const openBooking = (shootType?: string) => {
    setBookingPreset(shootType);
    setIsBookingOpen(true);
  };
  const closeBooking = useCallback(() => setIsBookingOpen(false), []);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Interactive Reviews State
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewService, setReviewService] = useState('Sports');
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const pointerStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const viewportMeasureRef = useRef<HTMLDivElement | null>(null);
  const cardNodeRefs = useRef<Record<string, HTMLElement | null>>({});

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: false,
    slidesToScroll: 'auto',
    loop: false,
    watchDrag: !expandedCardId,
    watchResize: !expandedCardId,
  });

  useEffect(() => {
    let isMounted = true;

    const loadFallbackReviews = () => {
      try {
        const cached = window.localStorage.getItem(LOCAL_REVIEWS_STORAGE_KEY);
        if (cached && isMounted) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) {
            setReviews(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    };

    const fetchReviews = async () => {
      try {
        const response = await fetch(
          `${SUPABASE_REVIEWS_ENDPOINT}?select=id,name,service,rating,comment,created_at&order=created_at.desc`,
          {
            method: 'GET',
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          loadFallbackReviews();
          return;
        }

        const data = await response.json();

        if (isMounted && Array.isArray(data)) {
          const loaded: ReviewItem[] = data.map((row) => ({
            id: String(row.id),
            name: typeof row.name === 'string' ? row.name : 'Client',
            service: typeof row.service === 'string' ? row.service : 'Shoot',
            rating:
              typeof row.rating === 'number'
                ? Math.min(5, Math.max(1, row.rating))
                : 5,
            comment: typeof row.comment === 'string' ? row.comment : '',
            createdAtMs: row.created_at
              ? new Date(row.created_at).getTime()
              : Date.now(),
          }));
          setReviews(loaded);
          try {
            window.localStorage.setItem(
              LOCAL_REVIEWS_STORAGE_KEY,
              JSON.stringify(loaded)
            );
          } catch {
            // Ignore storage errors
          }
        }
      } catch {
        loadFallbackReviews();
      }
    };

    fetchReviews();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = reviewName.trim();
    const trimmedComment = reviewComment.trim();

    if (!trimmedName || !trimmedComment) {
      setReviewFeedback({
        type: 'error',
        message: 'Please enter your name and a short review.',
      });
      return;
    }

    setIsSubmittingReview(true);
    setReviewFeedback(null);

    const payload = {
      name: trimmedName.slice(0, 60),
      service: reviewService,
      rating: reviewRating,
      comment: trimmedComment.slice(0, 500),
    };

    const applySubmittedReview = (newReview: ReviewItem) => {
      setReviews((prev) => {
        const updated = [newReview, ...prev];
        try {
          window.localStorage.setItem(
            LOCAL_REVIEWS_STORAGE_KEY,
            JSON.stringify(updated)
          );
        } catch {
          // Ignore storage errors
        }
        return updated;
      });
      setReviewName('');
      setReviewComment('');
      setReviewRating(5);
      setIsReviewFormOpen(false);
      setReviewFeedback({
        type: 'success',
        message: 'Thank you! Your review has been posted.',
      });
    };

    try {
      const response = await fetch(SUPABASE_REVIEWS_ENDPOINT, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Supabase insert failed (${response.status})`);
      }

      const rows = await response.json();
      const data = Array.isArray(rows) ? rows[0] : rows;

      const newReview: ReviewItem = data
        ? {
            id: String(data.id),
            name: data.name,
            service: data.service,
            rating: data.rating,
            comment: data.comment,
            createdAtMs: data.created_at
              ? new Date(data.created_at).getTime()
              : Date.now(),
          }
        : {
            id: `local-${Date.now()}`,
            ...payload,
            createdAtMs: Date.now(),
          };

      applySubmittedReview(newReview);
    } catch {
      setReviewFeedback({
        type: 'error',
        message: 'Could not post review right now. Please try again later.',
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Hero slideshow: advance every few seconds, unless the visitor prefers reduced motion.
  useEffect(() => {
    if (HERO_IMAGES.length < 2) return;
    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduceMotion) return;
    const timer = window.setTimeout(() => {
      setHeroIndex((i) => (i + 1) % HERO_IMAGES.length);
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [heroIndex]);

  // Preload the remaining hero photos so each fade is smooth.
  useEffect(() => {
    HERO_IMAGES.slice(1).forEach(({ url }) => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  // Close the mobile menu with Escape, or when the screen grows to desktop size.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 640) setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const el = viewportMeasureRef.current;
    if (!el) return;

    const updateWidth = () => {
      setCarouselViewportWidth(el.getBoundingClientRect().width);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    window.addEventListener('resize', updateWidth);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveSlideIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  const handleCardPointerDown = (e: React.PointerEvent) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const isDesktopTwoUp = carouselViewportWidth >= 768;
  const cardGapPx = carouselViewportWidth >= 640 ? 24 : 16;
  const expandedCardWidthPx = carouselViewportWidth || 340;
  const collapsedCardWidthPx = carouselViewportWidth
    ? isDesktopTwoUp
      ? Math.floor((carouselViewportWidth - cardGapPx) / 2)
      : carouselViewportWidth
    : 340;
  const expandedDrawerWidthPx = Math.max(
    0,
    expandedCardWidthPx - collapsedCardWidthPx
  );
  const cardHeightPx = isDesktopTwoUp
    ? Math.min(640, Math.max(520, Math.round(collapsedCardWidthPx * 1.02)))
    : Math.min(640, Math.max(540, Math.round(collapsedCardWidthPx * 1.35)));
  const expandedService =
    SERVICES_DATA.find((s) => s.id === expandedCardId) || null;

  const toggleCardExpansion = useCallback(
    (serviceId: string) => {
      if (expandedCardId === serviceId) {
        setExpandedCardId(null);
        return;
      }

      const viewportEl = viewportMeasureRef.current;
      const cardEl = cardNodeRefs.current[serviceId];
      if (viewportEl) {
        const vpRect = viewportEl.getBoundingClientRect();
        setCarouselViewportWidth(vpRect.width);
        if (cardEl && vpRect.width >= 768) {
          const cardRect = cardEl.getBoundingClientRect();
          const relativeLeft = cardRect.left - vpRect.left;
          setExpandedCardSlot(relativeLeft > vpRect.width * 0.25 ? 'right' : 'left');
        } else {
          setExpandedCardSlot('left');
        }
      }
      setExpandedCardId(serviceId);
    },
    [expandedCardId]
  );

  const handleCardClick = (e: React.MouseEvent, serviceId: string) => {
    const dx = Math.abs(e.clientX - pointerStartRef.current.x);
    const dy = Math.abs(e.clientY - pointerStartRef.current.y);
    if (dx > 8 || dy > 8) return;

    toggleCardExpansion(serviceId);
  };

  return (
    <div className="min-h-screen bg-[#111111] text-[#F8F8F8] font-sans antialiased selection:bg-[#F8F8F8] selection:text-[#111111]">
      <style>{`
        :root {
          --font-heading: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
          --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .font-heading {
          font-family: var(--font-heading);
        }

        .font-sans {
          font-family: var(--font-sans);
        }

        @keyframes accordionDown {
          from {
            height: 0;
            opacity: 0;
          }
          to {
            height: var(--radix-accordion-content-height);
            opacity: 1;
          }
        }

        @keyframes accordionUp {
          from {
            height: var(--radix-accordion-content-height);
            opacity: 1;
          }
          to {
            height: 0;
            opacity: 0;
          }
        }

        .accordion-content[data-state='open'] {
          animation: accordionDown 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .accordion-content[data-state='closed'] {
          animation: accordionUp 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled || isMobileMenuOpen
            ? 'bg-[#111111]/90 backdrop-blur-md border-b border-white/10 py-3.5'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between">
          <a
            href="#top"
            onClick={() => setIsMobileMenuOpen(false)}
            className="font-heading text-base sm:text-lg font-bold tracking-[0.06em] text-[#F8F8F8] hover:opacity-80 transition-opacity"
          >
            kf.exposure
          </a>

          <nav aria-label="Main" className="flex items-center gap-3 sm:gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hidden sm:inline-block text-xs uppercase tracking-[0.16em] text-white/75 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href={telegramLink("Hi kf.exposure! I'd like to ask about a shoot.")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Telegram ${TELEGRAM_DISPLAY}`}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#F8F8F8] border border-white/25 px-3.5 py-2 hover:bg-white hover:text-[#111111] transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @kf.exposure"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#F8F8F8] border border-white/25 px-3.5 py-2 hover:bg-white hover:text-[#111111] transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Instagram</span>
            </a>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              className="sm:hidden inline-flex items-center justify-center w-9 h-9 border border-white/25 text-[#F8F8F8] hover:bg-white hover:text-[#111111] transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </nav>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen ? (
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile"
              key="mobile-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="sm:hidden overflow-hidden"
            >
              <ul className="px-5 pt-3 pb-2 flex flex-col">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        // Close the menu first, then scroll — closing it mid-scroll cancels the scroll.
                        e.preventDefault();
                        setIsMobileMenuOpen(false);
                        window.setTimeout(() => {
                          document
                            .querySelector(link.href)
                            ?.scrollIntoView({ behavior: 'smooth' });
                          window.history.replaceState(null, '', link.href);
                        }, 240);
                      }}
                      className="block py-3 border-b border-white/10 text-sm uppercase tracking-[0.16em] text-white/85 hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>

      <section
        id="top"
        className="relative h-screen min-h-[580px] w-full flex flex-col items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#111111]">
          <AnimatePresence initial={false}>
            <motion.img
              key={HERO_IMAGES[heroIndex].url}
              src={HERO_IMAGES[heroIndex].url}
              alt={HERO_IMAGES[heroIndex].alt}
              initial={{
                opacity: 0,
                scale: HERO_IMAGES[heroIndex].noZoom ? 1 : 1.08,
              }}
              animate={{
                opacity: 1,
                scale: HERO_IMAGES[heroIndex].noZoom ? 1 : 1.03,
              }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.2, ease: 'easeInOut' },
                scale: { duration: HERO_SLIDE_INTERVAL_MS / 1000 + 1.2, ease: 'linear' },
              }}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-[#111111]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center">
          <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold uppercase tracking-[0.08em] text-white leading-[1.02]">
            PHOTO · VIDEO
          </h1>

          <div className="mt-8 sm:mt-10 w-full max-w-xs sm:max-w-sm flex flex-col items-stretch gap-3">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 bg-white text-[#111111] px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.16em] hover:bg-white/90 transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>Contact Me</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center justify-center gap-2.5 border border-white/70 bg-black/30 backdrop-blur-sm text-white px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.16em] hover:bg-white hover:text-[#111111] transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book a Shoot</span>
            </button>
            <a
              href={telegramLink("Hi kf.exposure! I'd like to ask about a shoot.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs uppercase tracking-[0.16em] text-white/70 hover:text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>or Telegram <span className="normal-case tracking-[0.06em]">{TELEGRAM_DISPLAY}</span></span>
            </a>
          </div>
        </div>

        {HERO_IMAGES.length > 1 ? (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
            {HERO_IMAGES.map((img, idx) => (
              <button
                key={img.url}
                type="button"
                aria-label={`Show photo ${idx + 1} of ${HERO_IMAGES.length}`}
                aria-current={heroIndex === idx}
                onClick={() => setHeroIndex(idx)}
                className={`h-1 transition-all duration-500 ${
                  heroIndex === idx
                    ? 'w-7 bg-white'
                    : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        ) : null}

        <a
          href="#about"
          aria-label="Scroll to About section"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 text-white/50 hover:text-white transition-colors"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </a>
      </section>

      <section
        id="about"
        className="bg-[#F8F8F8] text-[#111111] py-14 sm:py-20 border-b border-black/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-10 lg:gap-14 items-center">
            <div className="md:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-black/50 mb-2">
                01 / About
              </p>

              <div className="space-y-10 sm:space-y-12">
                {ABOUT_BLOCKS.map((block, idx) => (
                  <div
                    key={block.id}
                    className={idx > 0 ? 'pt-10 sm:pt-12 border-t border-black/10' : ''}
                  >
                    <h2 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[0.04em]">
                      {block.heading}
                    </h2>
                    <div className="mt-5 sm:mt-6 max-w-[34rem] space-y-5 font-heading font-normal text-base/[1.8] sm:text-[17px]/[1.8] lg:text-lg/[1.8] tracking-[0.005em] text-black/75">
                      {block.content}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* The collage stretches to match the text, never shorter than the minimum height. */}
            <div className="md:col-span-7 relative md:self-stretch md:min-h-[620px] lg:min-h-[680px]">
              <AboutCollage
                items={WORK_ITEMS}
                onOpen={(items, index) => {
                  setLightboxItems(items);
                  setLightboxIndex(index);
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        id="services"
        className="bg-[#111111] text-[#F8F8F8] py-14 sm:py-20 overflow-hidden border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-2">
                02 / Services &amp; Rates
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-[0.04em] text-white">
                What I Do
              </h2>
            </div>

            <p className="text-xs uppercase tracking-[0.16em] text-white/50">
              Select a card for rates &amp; details · Swipe to explore
            </p>
          </div>

          <div ref={viewportMeasureRef} className="relative w-full">
            <div ref={emblaRef} className="overflow-hidden">
              <div
                className="flex"
                style={{ gap: `${cardGapPx}px` }}
              >
                {SERVICES_DATA.map((service, serviceIdx) => (
                  <article
                    key={service.id}
                    ref={(el) => {
                      cardNodeRefs.current[service.id] = el;
                    }}
                    onPointerDown={handleCardPointerDown}
                    onClick={(e) => handleCardClick(e, service.id)}
                    role="button"
                    tabIndex={0}
                    aria-expanded={expandedCardId === service.id}
                    aria-label={`${service.title}: show rates and details`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleCardExpansion(service.id);
                      }
                    }}
                    style={{
                      width: `${collapsedCardWidthPx}px`,
                      minWidth: `${collapsedCardWidthPx}px`,
                      maxWidth: `${collapsedCardWidthPx}px`,
                      height: `${cardHeightPx}px`,
                    }}
                    className="group relative shrink-0 overflow-hidden border border-white/15 bg-[#181818] cursor-pointer select-none"
                  >
                    <img
                      src={service.image}
                      alt={service.imageAlt}
                      loading={serviceIdx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />

                    <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                      <span className="inline-block bg-black/65 backdrop-blur-sm border border-white/20 px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/90">
                        {service.category}
                      </span>
                      <span className="inline-flex items-center justify-center w-8 h-8 border border-white/25 bg-black/50 text-white group-hover:bg-white group-hover:text-[#111111] transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="absolute bottom-6 left-6 right-6">
                      <h3 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-white">
                        {service.title}
                      </h3>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <AnimatePresence>
              {expandedService ? (
                <div
                  key={`expanded-overlay-${expandedService.id}`}
                  style={{
                    width: `${expandedCardWidthPx}px`,
                    height: `${cardHeightPx}px`,
                  }}
                  className="absolute inset-0 z-20 overflow-hidden border border-white/25 bg-[#161616] shadow-2xl"
                >
                  <div
                    className={`flex h-full w-full ${
                      isDesktopTwoUp && expandedCardSlot === 'right'
                        ? 'flex-row-reverse'
                        : 'flex-row'
                    }`}
                  >
                    <div
                      onClick={() => setExpandedCardId(null)}
                      style={{
                        width: isDesktopTwoUp
                          ? `${collapsedCardWidthPx}px`
                          : '0px',
                        minWidth: isDesktopTwoUp
                          ? `${collapsedCardWidthPx}px`
                          : '0px',
                        maxWidth: isDesktopTwoUp
                          ? `${collapsedCardWidthPx}px`
                          : '0px',
                        height: `${cardHeightPx}px`,
                      }}
                      className="relative shrink-0 overflow-hidden cursor-pointer hidden md:block"
                    >
                      <img
                        src={expandedService.image}
                        alt={expandedService.imageAlt}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/20" />

                      <div className="absolute top-5 left-5">
                        <span className="inline-block bg-black/65 backdrop-blur-sm border border-white/20 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/90">
                          {expandedService.category}
                        </span>
                      </div>

                      <div className="absolute bottom-6 left-6 right-6">
                        <h3 className="font-heading text-3xl font-bold uppercase tracking-[0.05em] text-white">
                          {expandedService.title}
                        </h3>
                      </div>
                    </div>

                    <motion.div
                      initial={{
                        width: isDesktopTwoUp ? 0 : expandedCardWidthPx,
                      }}
                      animate={{
                        width: isDesktopTwoUp
                          ? expandedDrawerWidthPx
                          : expandedCardWidthPx,
                      }}
                      exit={{
                        width: isDesktopTwoUp ? 0 : expandedCardWidthPx,
                      }}
                      transition={{
                        duration: 0.35,
                        ease: 'easeOut',
                      }}
                      style={{ height: `${cardHeightPx}px` }}
                      className="shrink-0 overflow-hidden bg-[#161616]"
                    >
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: 0.12,
                          ease: 'easeOut',
                        }}
                        style={{
                          width: isDesktopTwoUp
                            ? `${expandedDrawerWidthPx}px`
                            : `${expandedCardWidthPx}px`,
                          height: `${cardHeightPx}px`,
                        }}
                        className="p-6 sm:p-8 flex flex-col justify-between gap-5 overflow-y-auto overscroll-contain"
                      >
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3.5">
                            <div>
                              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                                {expandedService.category}
                              </p>
                              <h3 className="font-heading text-xl sm:text-2xl font-bold uppercase tracking-[0.05em] text-white mt-0.5">
                                {expandedService.title}
                              </h3>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedCardId(null);
                              }}
                              aria-label="Close card details"
                              className="p-2 border border-white/20 text-white/80 hover:bg-white hover:text-[#111111] transition-colors shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45 mb-1">
                              Summary
                            </p>
                            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                              {expandedService.overview}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45 mb-1.5">
                              What to expect
                            </p>
                            <ul className="space-y-1.5">
                              {expandedService.whatToExpect.map((item, idx) => (
                                <li
                                  key={idx}
                                  className="text-xs sm:text-sm text-white/80 flex items-start gap-2 leading-snug"
                                >
                                  <span className="text-white/40 mt-0.5">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-white/45 mb-1.5">
                              Rates
                            </p>
                            <ul className="space-y-1">
                              {expandedService.rates.map((rate, idx) => (
                                <li
                                  key={idx}
                                  className="text-xs sm:text-sm font-medium text-white flex items-start gap-2"
                                >
                                  <span className="text-white/45">•</span>
                                  <span>{rate}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openBooking(
                                BOOKING_SHOOT_TYPES.includes(expandedService.title)
                                  ? expandedService.title
                                  : undefined
                              );
                            }}
                            className="inline-flex items-center gap-2 bg-white text-[#111111] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] hover:bg-white/90 transition-colors"
                          >
                            <CalendarCheck className="w-3.5 h-3.5" />
                            <span>Book Now</span>
                          </button>

                        </div>
                      </motion.div>
                    </motion.div>
                  </div>
                </div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {SERVICES_DATA.map((service, idx) => (
                <button
                  key={service.id}
                  type="button"
                  aria-label={`Go to ${service.title}`}
                  onClick={() => {
                    setExpandedCardId(null);
                    emblaApi?.scrollTo(idx);
                  }}
                  className={`h-1.5 transition-all ${
                    activeSlideIndex === idx
                      ? 'w-7 bg-white'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            {expandedService ? (
              <button
                type="button"
                onClick={() => setExpandedCardId(null)}
                className="text-xs uppercase tracking-[0.16em] text-white/60 hover:text-white transition-colors"
              >
                Close details
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section
        id="reviews"
        className="bg-[#F8F8F8] text-[#111111] py-14 sm:py-20 border-t border-black/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-black/50 mb-2">
                03 / Feedback
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-[0.04em]">
                Reviews
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsReviewFormOpen((prev) => !prev);
                setReviewFeedback(null);
              }}
              className="self-start sm:self-auto inline-flex items-center gap-2 bg-[#111111] text-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] hover:bg-black/85 transition-colors"
            >
              <span>{isReviewFormOpen ? 'Cancel' : 'Write a Review'}</span>
            </button>
          </div>

          <AnimatePresence>
            {isReviewFormOpen ? (
              <motion.form
                key="review-submission-form"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                onSubmit={handleSubmitReview}
                className="overflow-hidden mb-8"
              >
                <div className="border border-black/15 bg-white p-6 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between border-b border-black/10 pb-3">
                    <p className="font-heading text-base sm:text-lg font-bold uppercase tracking-[0.04em]">
                      Share Your Experience
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsReviewFormOpen(false)}
                      aria-label="Close review form"
                      className="p-1.5 text-black/50 hover:text-black transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="review-name"
                        className="block text-[10px] uppercase tracking-[0.16em] text-black/55 mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="review-name"
                        type="text"
                        required
                        maxLength={60}
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        placeholder="e.g. Marcus Tan"
                        className="w-full border border-black/20 bg-[#F8F8F8] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-black/35 focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="review-service"
                        className="block text-[10px] uppercase tracking-[0.16em] text-black/55 mb-1.5"
                      >
                        Shoot Type
                      </label>
                      <select
                        id="review-service"
                        value={reviewService}
                        onChange={(e) => setReviewService(e.target.value)}
                        className="w-full border border-black/20 bg-[#F8F8F8] px-3.5 py-2.5 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                      >
                        <option value="Sports">Sports</option>
                        <option value="Videography">Videography</option>
                        <option value="Commercial/Brand">Commercial/Brand</option>
                        <option value="Portraits">Portraits</option>
                        <option value="Events">Events</option>
                        <option value="Automotive">Automotive</option>
                      </select>
                    </div>

                    <div>
                      <p
                        id="review-rating-label"
                        className="block text-[10px] uppercase tracking-[0.16em] text-black/55 mb-1.5"
                      >
                        Rating
                      </p>
                      <div
                        role="group"
                        aria-labelledby="review-rating-label"
                        className="flex items-center gap-1.5 h-[42px]"
                      >
                        {[1, 2, 3, 4, 5].map((starValue) => {
                          const active =
                            (hoverRating ?? reviewRating) >= starValue;
                          return (
                            <button
                              key={starValue}
                              type="button"
                              aria-label={`Rate ${starValue} out of 5 stars`}
                              aria-pressed={reviewRating === starValue}
                              onMouseEnter={() => setHoverRating(starValue)}
                              onMouseLeave={() => setHoverRating(null)}
                              onClick={() => setReviewRating(starValue)}
                              className="p-1 transition-transform hover:scale-110"
                            >
                              <Star
                                className={`w-5 h-5 ${
                                  active
                                    ? 'fill-[#111111] text-[#111111]'
                                    : 'text-black/30'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-[10px] uppercase tracking-[0.16em] text-black/55 mb-1.5"
                    >
                      Your Review
                    </label>
                    <textarea
                      id="review-comment"
                      required
                      rows={3}
                      maxLength={500}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How was the shoot experience, direction, and final photos/videos?"
                      className="w-full border border-black/20 bg-[#F8F8F8] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-black/35 focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  {reviewFeedback?.type === 'error' ? (
                    <p className="text-xs text-red-600">
                      {reviewFeedback.message}
                    </p>
                  ) : null}

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="inline-flex items-center gap-2 bg-[#111111] text-white px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] hover:bg-black/85 disabled:opacity-50 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {isSubmittingReview ? 'Posting...' : 'Post Review'}
                      </span>
                    </button>
                  </div>
                </div>
              </motion.form>
            ) : null}
          </AnimatePresence>

          {reviewFeedback?.type === 'success' ? (
            <div className="mb-6 flex items-center gap-2 border border-black/15 bg-white px-4 py-3 text-xs sm:text-sm text-[#111111]">
              <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0" />
              <span>{reviewFeedback.message}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="border border-black/15 bg-white p-7 sm:p-8 flex flex-col justify-between min-h-[190px] gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[#111111]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'fill-[#111111] text-[#111111]'
                              : 'text-black/25'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-black/45">
                      {rev.service}
                    </span>
                  </div>

                  <p className="text-sm text-[#222222] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#111111] pt-2 border-t border-black/10">
                  {rev.name}
                </p>
              </div>
            ))}

            {Array.from({ length: Math.max(0, 3 - reviews.length) }).map(
              (_, slot) => (
                <div
                  key={`placeholder-${slot}`}
                  className="border border-black/15 bg-white p-7 sm:p-8 flex flex-col items-center justify-center text-center min-h-[190px] gap-4"
                >
                  <div className="flex items-center gap-1.5 text-black/30">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 stroke-[1.5]" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-black/45">
                    Review coming soon
                  </p>
                </div>
              )
            )}
          </div>

          <p className="mt-6 text-xs sm:text-sm text-black/65">
            Worked with me? Leave a review above or DM{' '}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
            >
              @kf.exposure
            </a>{' '}
            on Instagram.
          </p>
        </div>
      </section>

      <section
        id="faq"
        className="bg-[#F8F8F8] text-[#111111] py-14 sm:py-20 border-t border-black/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-black/50 mb-2">
                04 / Info
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-[0.04em]">
                FAQ
              </h2>
              <p className="mt-3 text-sm text-black/65 leading-relaxed">
                Everything you need to know about bookings, deliverables, and turnaround times.
              </p>
            </div>

            <div className="lg:col-span-8">
              <Accordion.Root
                type="single"
                collapsible
                className="divide-y divide-black/15 border-y border-black/15"
              >
                {FAQ_DATA.map((faq, index) => (
                  <Accordion.Item key={faq.id} value={faq.id} className="py-1">
                    <Accordion.Header>
                      <Accordion.Trigger className="group flex w-full items-center justify-between py-4 text-left font-heading text-base sm:text-lg font-semibold tracking-[0.02em] text-[#111111] hover:text-black/70 transition-colors">
                        <span className="flex items-baseline gap-3">
                          <span className="text-xs font-mono text-black/40">
                            0{index + 1}.
                          </span>
                          <span>{faq.question}</span>
                        </span>
                        <ChevronDown className="w-4 h-4 text-black/60 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                      </Accordion.Trigger>
                    </Accordion.Header>

                    <Accordion.Content className="accordion-content overflow-hidden text-sm sm:text-base text-black/75 leading-relaxed">
                      <div className="pb-5 pl-7 pr-4 space-y-3">
                        <p>
                          {faq.hasInstagramLink ? (
                            <>
                              Tap{' '}
                              <button
                                type="button"
                                onClick={() => openBooking()}
                                className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                              >
                                Book a Shoot
                              </button>{' '}
                              to send your details, message me on Telegram at{' '}
                              <a
                                href={telegramLink()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                              >
                                {TELEGRAM_DISPLAY}
                              </a>
                              , or DM on Instagram{' '}
                              <a
                                href={INSTAGRAM_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                              >
                                @kf.exposure
                              </a>
                              {faq.answer}
                            </>
                          ) : (
                            faq.answer
                          )}
                        </p>
                        {faq.secondaryAnswer ? (
                          <p>{faq.secondaryAnswer}</p>
                        ) : null}
                      </div>
                    </Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#111111] text-[#F8F8F8] pt-16 sm:pt-24 pb-8 sm:pb-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 text-center">
          <p className="text-[11px] uppercase tracking-[0.24em] text-white/50 mb-3">
            Bookings Open · Singapore
          </p>
          <h2 className="font-heading text-3xl sm:text-5xl md:text-6xl font-bold uppercase tracking-[0.04em] text-white">
            Let&apos;s start creating.
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-white/65 leading-relaxed">
            Have a shoot date, match, or idea in mind? Send your details through the booking form, Telegram, or Instagram and let&apos;s lock it in.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-xs sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center justify-center gap-2.5 bg-white text-[#111111] px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.16em] hover:bg-white/90 transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book a Shoot</span>
            </button>
            <a
              href={telegramLink("Hi kf.exposure! I'd like to ask about a shoot.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 border border-white/30 text-white px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.16em] hover:bg-white hover:text-[#111111] transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Telegram</span>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 border border-white/30 text-white px-7 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.16em] hover:bg-white hover:text-[#111111] transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>@kf.exposure</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#111111] text-[#F8F8F8] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-center">
          <p className="text-xs text-white/50 tracking-[0.06em]">
            © {new Date().getFullYear()} kf.exposure. All rights reserved.
          </p>
        </div>
      </footer>

      <Lightbox
        items={lightboxItems}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
        onClose={closeLightbox}
      />

      <BookingModal
        open={isBookingOpen}
        presetShootType={bookingPreset}
        onClose={closeBooking}
      />

    </div>
  );
}

export default App;
