import desktopMarks from '../public/rec/marks.json';
import mobileMarks from '../public/rec/mobile-marks.json';

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Mark {
  name: string;
  t: number;
  box?: Box;
}

const marks = desktopMarks as Mark[];
const byName = new Map(marks.map((m) => [m.name, m]));

function mark(name: string) {
  const m = byName.get(name);
  if (!m) throw new Error(`Missing mark "${name}". Record again with npm run record.`);
  return m;
}
const at = (name: string, offset = 0) => mark(name).t + offset;

export interface Segment {
  /** Seconds into the recording */
  from: number;
  to: number;
  caption: string;
  zoom?: { box: Box; scale: number };
}

// Each step of the story, cut from the recording. Waits for pages and AI replies fall between steps.
export const SEGMENTS: Segment[] = [
  {
    from: at('landing'),
    to: at('scroll-how'),
    caption: 'A calm clinic website with real free times',
  },
  {
    from: at('scroll-how'),
    to: at('scroll-top'),
    caption: 'Booking works like messaging the front desk',
  },
  {
    from: at('type:request:start', -0.8),
    to: at('click:find-time', 0.9),
    caption: 'Patients write what they need, in their own words',
    zoom: { box: mark('request-box').box!, scale: 1.45 },
  },
  {
    from: at('signup-page'),
    to: at('click:create-account', 0.7),
    caption: 'A quick sign-up. Their request waits for them.',
    zoom: { box: mark('signup-page').box!, scale: 1.3 },
  },
  {
    from: at('reply', -1.2),
    to: at('click:time', 0.5),
    caption: 'The AI reads the request and offers real free times',
    zoom: { box: mark('reply').box!, scale: 1.3 },
  },
  {
    from: at('confirm-card', -0.4),
    to: at('booked', 2.4),
    caption: 'Nothing is booked until the patient confirms',
    zoom: { box: mark('confirm-card').box!, scale: 1.3 },
  },
  {
    from: at('visit', -0.3),
    to: at('visit', 2.6),
    caption: 'The visit shows on the dashboard straight away',
    zoom: { box: mark('visit').box!, scale: 1.35 },
  },
  {
    from: at('click:book-nav', -0.6),
    to: at('form-booked', 2.2),
    caption: 'Prefer a form? Booking without chat works too',
  },
];

export interface Cue {
  sound: 'click' | 'key' | 'chime';
  /** Seconds into the recording */
  t: number;
}

// Sounds that follow what happens on screen
export const CUES: Cue[] = marks.flatMap((m): Cue[] => {
  if (m.name.startsWith('click:')) return [{ sound: 'click', t: m.t }];
  if (m.name === 'booked') return [{ sound: 'chime', t: m.t }];
  if (m.name.startsWith('type:') && m.name.endsWith(':start')) {
    const end = byName.get(m.name.replace(':start', ':end'))?.t ?? m.t;
    const keys: Cue[] = [];
    for (let t = m.t; t < end; t += 0.11) keys.push({ sound: 'key', t });
    return keys;
  }
  return [];
});

const mobile = mobileMarks as Mark[];
export const MOBILE = {
  from: mobile.find((m) => m.name === 'start')!.t,
  to: mobile.find((m) => m.name === 'end')!.t,
};

export const INTRO_SECONDS = 3.6;
export const PHONE_SECONDS = Math.min(7, MOBILE.to - MOBILE.from);
export const OUTRO_SECONDS = 5.5;
