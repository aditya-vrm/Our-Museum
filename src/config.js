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
  partnerFrom: 'Anees',
  loadingSubtitle: 'Made for you by {from}',
  loadingText: 'Preparing the collection...',

  // Entrance Centerpiece Pedestal Plaque
  plaqueTitle: 'For You',
  plaqueBody:
    'Every frame in this hall holds a quiet feeling I never want to fade. Walk slowly — there is something I have been wanting to ask you at the end.',

  // Companion Avatar Floating Name Pill
  companionLabel: 'Anees',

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

  // Soundtrack & Soft-Corner Synced Lyrical Display
  music: {
    src: '/audio/be-my-baby.m4a',
    title: 'Be My Baby',
    artist: 'The Ronettes',
    /**
     * Timestamped lines (in seconds) shown softly in the bottom-left corner
     * as the track plays. Replace any line freely to customize your lyric cards!
     */
    lyrics: [
      { time: 0, text: '♪  Waiting for you at the door...' },
      { time: 4, text: 'From the very first night, something shifted.' },
      { time: 11, text: 'A quiet smile that stayed in my mind.' },
      { time: 18, text: 'If I get the chance, I’m never letting go.' },
      { time: 25, text: 'Say you’ll stay close — I’ll make you smile every day.' },
      { time: 33, text: 'Everywhere we walk feels like our own movie.' },
      { time: 39, text: 'Be my baby...' },
      { time: 45, text: 'My one and only favorite person.' },
      { time: 51, text: 'Say you’ll be mine tonight.' },
      { time: 57, text: 'Let me make you happy, just wait and see.' },
      { time: 65, text: 'Every little moment with you hits different.' },
      { time: 72, text: 'Since the day I saw you, I’ve been waiting.' },
      { time: 79, text: 'Honestly? I just really adore you.' },
      { time: 86, text: 'Be my baby...' },
      { time: 92, text: 'Walk a little closer, hold my hand.' },
      { time: 98, text: 'Say you’ll be my darling.' },
      { time: 105, text: '♪  (drumbeat & strings drifting through the hall)' },
      { time: 115, text: 'Every frame in this museum reminds me of you.' },
      { time: 122, text: 'Be my baby — now and for a long time.' },
      { time: 130, text: 'My favorite hello in the whole world.' },
      { time: 138, text: 'Be my baby...' },
      { time: 146, text: 'Okay, I’m really glad you walked down this hall.' },
      { time: 155, text: '♪  (fade out with a full heart)' },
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
