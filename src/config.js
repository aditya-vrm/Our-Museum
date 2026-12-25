/**
 * ───────────────────────────────────────────────────────────────
 *  OUR MUSEUM — Single Editable Configuration File
 * ───────────────────────────────────────────────────────────────
 *  All names, plaque text, captions, girlfriend question, playful
 *  "No" messages, celebration text, and synced corner lyrics live here.
 *  Drop your own .jpg / .png / .webp photos into `prompt/` to swap
 *  the framed artworks automatically!
 */

export const MUSEUM_CONFIG = {
  // Title & Loading Screen
  museumTitle: 'Our Museum',
  partnerFrom: 'Anish',
  partnerTo: 'Hlutie',
  loadingSubtitle: 'From {from} To {to}',
  loadingText: 'Preparing the collection...',

  // Entrance Centerpiece Pedestal Plaque
  plaqueTitle: 'For {to}',
  plaqueBody:
    'Every frame in this hall holds a quiet feeling I never want to fade. Walk slowly — there is something I have been wanting to ask you at the end.',

  // Companion Avatar Floating Name Pill
  companionLabel: 'Anish',

  // Framed Artwork Captions (matched in order to images in prompt/ or public/artworks/)
  artworks: [
    {
      title: 'The Warmest Embrace',
      date: 'Exhibit I',
      caption: 'Somehow you always turn an ordinary day into my favorite memory.',
    },
    {
      title: 'Quiet Glances',
      date: 'Exhibit II',
      caption: 'You still give me that same butterfly feeling every time you look at me.',
    },
    {
      title: 'Safe in Your Arms',
      date: 'Exhibit III',
      caption: 'Every room feels a little warmer the moment you walk into it.',
    },
    {
      title: 'Stolen Moments',
      date: 'Exhibit IV',
      caption: 'Little moments like these mean more to me than anything else.',
    },
    {
      title: 'Golden Autumn',
      date: 'Exhibit V',
      caption: 'Every season feels softer and brighter when I spend it with you.',
    },
    {
      title: 'Spelled Out',
      date: 'Exhibit VI',
      caption: 'Even when I run out of words, it is always, endlessly you.',
    },
    {
      title: 'Always Bringing Flowers',
      date: 'Exhibit VII',
      caption: 'Because you deserve to be reminded how deeply you are appreciated.',
    },
    {
      title: 'Morning Coffee',
      date: 'Exhibit VIII',
      caption: 'Here is to a thousand slow mornings sitting right beside you.',
    },
    {
      title: 'Side by Side',
      date: 'Exhibit IX',
      caption: 'Same hands, same laugh, every single step of the way.',
    },
    {
      title: 'Our Next Chapter',
      date: 'Exhibit X',
      caption: 'And my favorite part of our story starts right at the end of this hall.',
    },
  ],

  // Soundtrack & Beat-Synced Soft-Corner Lyrical Display
  music: {
    src: '/audio/be-my-baby.m4a',
    title: 'Be My Baby',
    artist: 'The Ronettes',
    /**
     * Frame-accurate timestamps (seconds) measured directly against
     * `public/audio/be-my-baby.m4a` (165.16s total).
     */
    lyrics: [
      { time: 0.0, text: '♪  (Drum Intro)' },
      { time: 8.0, text: 'The night we met, I knew I' },
      { time: 11.4, text: 'Needed you so' },
      { time: 15.2, text: 'And if I had the chance, I’d' },
      { time: 18.6, text: 'Never let you go' },
      { time: 22.6, text: 'So won’t you say you love me?' },
      { time: 26.2, text: 'I’ll make you so proud of me' },
      { time: 30.2, text: 'We’ll make ’em turn their heads every place we go' },
      { time: 35.2, text: 'So won’t you, please (Be my, be my baby)' },
      { time: 36.8, text: 'Be my little baby? (My one and only baby)' },
      { time: 38.6, text: 'Say you’ll be my darling (Be my, be my baby)' },
      { time: 45.0, text: 'Be my baby, now (My one and only baby)' },
      { time: 48.0, text: 'Whoa-oh-oh-oh-oh' },
      { time: 50.8, text: 'I’ll make you happy, baby' },
      { time: 54.4, text: 'Just wait and see' },
      { time: 64.0, text: 'For every kiss you give me' },
      { time: 67.8, text: 'I’ll give you three' },
      { time: 71.5, text: 'Oh, since the day I saw you' },
      { time: 75.2, text: 'I have been waiting for you' },
      { time: 78.8, text: 'You know I will adore you' },
      { time: 82.0, text: '’Til eternity' },
      { time: 84.4, text: 'So won’t you, please (Be my, be my baby)' },
      { time: 88.0, text: 'Be my little baby? (My one and only baby)' },
      { time: 91.6, text: 'Say you’ll be my darling (Be my, be my baby)' },
      { time: 95.0, text: 'Be my baby, now (My one and only baby)' },
      { time: 98.2, text: 'Whoa-oh-oh-oh-oh  •  ♪ (Cello Bridge)' },
      { time: 106.0, text: 'So, come on and be (Be my, be my baby)' },
      { time: 109.8, text: 'Be my little baby (My one and only baby)' },
      { time: 113.5, text: 'Say you’ll be my darling (Be my, be my baby)' },
      { time: 117.2, text: 'Be my baby, now (My one and only baby)' },
      { time: 120.4, text: 'Oh-oh-oh-oh' },
      { time: 122.6, text: '♪  (Drum Break)' },
      { time: 132.2, text: '(Be my, be my baby)' },
      { time: 135.2, text: 'Be my little baby (My one and only baby)' },
      { time: 138.8, text: 'Oh-oh-oh-oh-oh (Be my, be my baby)' },
      { time: 142.4, text: 'Oh-oh-oh (My one and only baby)' },
      { time: 145.8, text: 'Woah-oh-oh-oh-oh (Be my, be my baby)' },
      { time: 149.4, text: 'Oh-oh-oh-oh (My one and only baby)' },
      { time: 153.2, text: 'Oh-oh-oh, oh (Be my, be my baby)' },
      { time: 157.0, text: 'Be my baby, now (My one and only baby)' },
      { time: 161.0, text: 'Woah-oh-oh-oh-oh ♪' },
    ],
  },

  // Interactive "Will you be my girlfriend?" Finale Wall
  proposal: {
    question: 'Will you be my girlfriend? 🥺',
    yesLabel: 'Yes',
    noLabel: 'No',
    // Escalating playful messages shown above the buttons after each "No" click
    noMessages: [
      'Are you sure?',
      'Think again 🥺',
      'Wait... really?',
      'I literally built a whole museum for you',
      'okay now you’re doing it on purpose 🍔',
      'Come on, we already hold hands so well',
      'Last chance before Yes takes over the whole room ❤️',
    ],
    // Shown on the wall after clicking "Yes"
    acceptedTitle: 'officially yours now ❤️',
    acceptedSubtitle: '{from} & {to}  •  best yes ever',
  },

  // Controls Hint & Labels
  controlsHint: 'WASD to Move  •  Drag to Look  •  E to Hold Hands',
  holdHandsLabel: 'Hold Hands',
  holdingHandsLabel: 'Holding Hands',
  fireAgainLabel: 'Fireworks',
  walkAgainLabel: 'Explore Again',
};

/** Helper to replace {from} and {to} placeholders cleanly. */
export function formatText(template) {
  return String(template || '')
    .replaceAll('{from}', MUSEUM_CONFIG.partnerFrom)
    .replaceAll('{to}', MUSEUM_CONFIG.partnerTo);
}
