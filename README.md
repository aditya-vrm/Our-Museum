# Our Museum

An interactive 3D virtual art gallery built with **React**, **Vite**, and **Three.js** — where a stylized 3D couple holds hands, walks through a minimalist modern museum filled with framed romantic memories, listens to *Be My Baby* with soft corner synced lyrics, and arrives at an interactive **"Will you be my girlfriend? 🥺"** finale complete with a bouquet of roses, 3D firecrackers, floating hearts, and confetti.

---

## What We Built (Start to End)

1. **Curated Artwork Pipeline (`prompt/` & `public/artworks/`)**
   - Extracted and cleaned 7 individual romantic couple illustrations from a reference screenshot grid (removing UI icon overlays and bottom watermark strips) and paired them with a matching generated couple illustration (`08-coffee.jpg`).
   - Built a custom Vite virtual module plugin (`vite.config.js`) that auto-discovers `.jpg`, `.jpeg`, `.png`, and `.webp` files in `prompt/` first (falling back to `public/artworks/`). If a single tall vertical screenshot grid is dropped into `prompt/`, the app programmatically slices it into individual gallery canvases.

2. **Minimalist Loading Screen**
   - Dark `#121212` entry screen featuring the serif title **“Our Museum”**, subtitle **“Made for you by Anees”**, a horizontal progress bar (`"Preparing the collection..."`), and a live percentage counter that fades smoothly into the 3D hall.

3. **Modern 3D Museum Architecture (`src/scene/museum.js`, `src/scene/textures.js`)**
   - Procedural terrazzo/polished stone floor texture, warm off-white plaster walls, dark matte charcoal ceiling, recessed track rails with angled spotlight canisters, and oak double entrance doors with an **“Our Museum”** sign.
   - Dark accent centerpiece wall near the entrance paired with a minimalist white pedestal and angled **“For You”** dedication plaque.
   - 11 sleek black-framed artworks with generous warm-white matting, drop shadow plates, wall caption plaques, and soft radial spotlight glow pools. Clicking any frame opens its romantic exhibit caption card.
   - Minimalist slatted oak gallery benches with matte-black steel legs, including one placed in front of the interactive finale screen.

4. **Rebuilt Sculpted 3D Couple Avatars & Hand-Holding (`src/scene/avatars.js`)**
   - Rebuilt both characters from basic cylinders into smooth `LatheGeometry` sculpted proportions:
     - **Female Avatar (player):** Cream knit sweater, gold pendant necklace, leather belt with brass buckle, tailored olive-sage trousers, white platform sneakers, sculpted oval head with ears/nose/brows/blush/glossy eyes & animated blinking eyelids, and a glossy dark-espresso **layered wavy hairstyle** with side-swept bangs, cheek tendrils, 7-strand swaying back locks, and a pearl hair clip accent.
     - **Anees (companion):** White button-down shirt with structured collar, forest-olive V-neck knit vest, rolled sleeves, wristwatch, warm khaki chinos with belt & buckle, polished brown leather derbies, sculpted face with blinking eyes, and a **styled swept-back wavy quiff**. Displays a floating `● Anees` name pill overhead.
   - **Hold Hands Mechanic (`E` or UI button):** Enabled by default; the couple walks side by side with joined inner arms, synchronized stride bob, gentle hair sway, occasional warm glances at each other, and a mini heart burst + soft chime when toggling.

5. **Soundtrack & Soft-Corner Synced Lyrics (`src/audio.js`, `src/App.jsx`)**
   - Integrated **The Ronettes — *Be My Baby*** (`public/audio/be-my-baby.m4a`) with smooth looping playback and auto-start on the first user interaction.
   - Added a minimal translucent bottom-left corner music pill with play/pause control, progress bar, animated equalizer bars, and fading italic lyric/moment lines right above it (kept tucked softly in the corner).
   - Layered procedural Web Audio API SFX for **hold-hands chimes**, **celebration chords**, and **firecracker bursts**.

6. **Interactive “Will you be my girlfriend? 🥺” Finale (`src/scene/celebration.js`, `src/components/CatHeartSvg.jsx`)**
   - Walking into the finale zone in front of the far wall prompts **Anees** to release hands, step aside, and **kneel on one knee** presenting a handcrafted **bouquet of 5 red roses** wrapped in kraft paper with a blush satin ribbon.
   - The large framed wall screen opens with a cute illustrated cat holding a heart, **“Will you be my girlfriend? 🥺”**, and **Yes / No** buttons (plus an eye toggle to peek back at the kneeling avatars).
   - Every **No** click displays an escalating playful message and enlarges the **Yes** button until it nearly fills the screen.
   - Clicking **Yes** switches the screen to **“officially yours now ❤️”**, launches an opening **3-rocket 3D firecracker salvo** with pulsing rose-gold flash lighting, showers the room in **3D & 2D floating hearts + pastel confetti**, and animates Anees standing up for a swaying **embrace/hug**. During the celebration, users can **click anywhere on the canvas** or press the **Fireworks** button to launch more firecrackers.

7. **Centralized Configuration (`src/config.js`)**
   - Every piece of text — title, subtitle, plaque dedication, companion name, exhibit captions, girlfriend question, playful “No” messages, accepted message, and synced corner lyrics — is editable in one file.

---

## Tech Stack

- **Frontend:** React 18, Vite 6
- **3D Engine:** Three.js (`LatheGeometry`, `TubeGeometry`, `CatmullRomCurve3`, `CanvasTexture`, `PCFSoftShadowMap`, `ACESFilmicToneMapping`)
- **UI & Icons:** Vanilla CSS (Cormorant Garamond, Playfair Display, Inter), `lucide-react`
- **Audio:** HTML5 `<audio>` (AAC `.m4a`) + Web Audio API procedural SFX

---

## Project Structure

```text
.
├── index.html                  # Fonts & root mount
├── vite.config.js              # Custom Vite plugin for prompt/ artwork auto-discovery
├── package.json
├── prompt/                     # Drop custom couple photos here to override defaults
│   └── README.md
├── public/
│   ├── artworks/               # 8 curated default couple illustrations
│   └── audio/
│       └── be-my-baby.m4a      # Uploaded soundtrack (The Ronettes - Be My Baby)
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Loading screen, HUD, soft-corner lyrics, proposal overlay
    ├── index.css               # Responsive gallery & glassmorphic UI styles
    ├── config.js               # Single editable file for all text, names & lyrics
    ├── audio.js                # Music playback, synced lyric ticker & Web Audio SFX
    ├── components/
    │   └── CatHeartSvg.jsx     # Vector cat-holding-heart doodle (+ canvas renderer)
    └── scene/
        ├── textures.js         # Procedural floor, wall, wood, plaque, screen & heart textures
        ├── museum.js           # 3D gallery architecture, frames, benches, lighting & colliders
        ├── avatars.js          # Sculpted couple avatars, hairstyles, roses & animations
        ├── celebration.js      # 3D firecracker bursts, floating hearts, confetti & mini pops
        └── MuseumEngine.js     # Camera, WASD/Arrow movement, raycasting & render loop
```

---

## Controls

| Action | Control |
| --- | --- |
| Walk | `W` `A` `S` `D` or Arrow keys |
| Look Around | Click & drag mouse |
| Zoom | Scroll wheel |
| Toggle Hold Hands | `E` or top-right **Holding Hands** button |
| Inspect Artwork Caption | Click any framed piece on the walls |
| Play / Pause Music | Bottom-left music pill or top-right speaker icon |
| Launch Extra Firecrackers | Click anywhere during the finale hug (or **Fireworks** button) |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

### Customizing Photos & Text
- **Swap Artworks:** Drop your own `.jpg`, `.jpeg`, `.png`, or `.webp` photos into `prompt/`. Vite automatically prioritizes `prompt/` over `public/artworks/`.
- **Edit Text & Lyrics:** Open `src/config.js` to change names, plaque copy, exhibit captions, proposal wording, playful “No” prompts, or synced corner lyric timestamps.
- **Swap Song:** Replace `public/audio/be-my-baby.m4a` and update `MUSEUM_CONFIG.music` in `src/config.js`.
