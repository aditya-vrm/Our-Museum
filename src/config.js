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
  // Title & Loading Screen (no girl's name shown anywhere)
  museumTitle: 'Our Museum',
  partnerFrom: 'Anish',
  loadingSubtitle: 'Made for you by {from}',
  loadingText: 'Preparing the collection...',

  // Entrance Centerpiece Pedestal Plaque
  plaqueTitle: 'For You',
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
     * Exact timestamps (seconds) aligned to the vocal section entries of
     * `public/audio/be-my-baby.m4a` (165.16s total):
     *   Verse 1: 0:01  •  Pre-Chorus: 0:16  •  Chorus 1: 0:31
     *   Verse 2: 0:51  •  Bridge:     1:10  •  Chorus 2: 1:21
     *   Break:   1:41  •  Chorus 3:   1:51  •  Outro:    2:00
     * Edit any line below freely to customize your exact personal captions/lyrics.
     */
    lyrics: [
      { time: 0.0, text: '♪  (Drumbeat intro)' },
      { time: 1.0, text: 'The night we met... ♪' },
      { time: 16.0, text: '♪  Verse 1 — never letting go' },
      { time: 20.0, text: 'Say you’ll stay right here with me ♪' },
      { time: 31.0, text: 'Be my, be my baby ♪' },
      { time: 41.0, text: 'My one and only baby ♪' },
      { time: 51.0, text: '♪  Verse 2 — making you happy' },
      { time: 60.0, text: 'Every moment with you feels like three ♪' },
      { time: 70.0, text: '♪  Waiting for you all along' },
      { time: 81.0, text: 'So won’t you be my baby? ♪' },
      { time: 91.0, text: 'Be my little baby ♪' },
      { time: 101.0, text: '♪  (Strings & drumbeat swell)' },
      { time: 111.0, text: 'Come on and be my baby ♪' },
      { time: 120.0, text: 'Be my, be my baby now ♪' },
      { time: 131.0, text: 'Be my baby — wanting more ♪' },
      { time: 140.0, text: 'Be my baby ♪' },
      { time: 150.0, text: 'Be my baby... (forever) ♪' },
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
    acceptedSubtitle: '{from}  •  best yes ever',
  },

  // Controls Hint & Labels
  controlsHint: 'WASD to Move  •  Drag to Look  •  E to Hold Hands',
  holdHandsLabel: 'Hold Hands',
  holdingHandsLabel: 'Holding Hands',
  fireAgainLabel: 'Fireworks',
  walkAgainLabel: 'Explore Again',
};

/** Helper to replace {from} placeholder cleanly. */
export function formatText(template) {
  return String(template || '').replaceAll('{from}', MUSEUM_CONFIG.partnerFrom);
}
