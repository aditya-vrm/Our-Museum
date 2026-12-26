import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Volume2, VolumeX, X, RotateCcw, Eye, Sparkles, Music, Play, Pause } from 'lucide-react';
import { MUSEUM_CONFIG, formatText } from './config.js';
import { ambientMusic } from './audio.js';
import { CatHeartSvg } from './components/CatHeartSvg.jsx';
import { MobileJoystick } from './components/MobileJoystick.jsx';
import { MuseumEngine } from './scene/MuseumEngine.js';

function HeartsOverlay({ active }) {
  const particles = useMemo(() => {
    const emojis = ['❤️', '💖', '💕', '💗', '🩷', '✨'];
    return Array.from({ length: 38 }, (_, i) => ({
      id: i,
      emoji: emojis[i % emojis.length],
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 4.2}s`,
      duration: `${4.6 + Math.random() * 3.8}s`,
      size: `${18 + Math.random() * 22}px`,
      drift: `${Math.round((Math.random() - 0.5) * 90)}px`,
      rot: `${Math.round((Math.random() - 0.5) * 50)}deg`,
    }));
  }, []);

  if (!active) return null;
  return (
    <div className="hearts-overlay" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="floating-heart"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            fontSize: p.size,
            '--drift': p.drift,
            '--rot': p.rot,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Tasteful soft-corner music & synced lyric card (bottom-left, unobtrusive) */
function SoftCornerLyrics({ musicOn, onToggle, lyricLine, lyricIndex, progressRatio, currentTime, duration }) {
  return (
    <div className="lyric-corner" role="region" aria-label="Now playing">
      {lyricLine && (
        <p key={lyricIndex} className={`lyric-line ${musicOn ? 'live' : ''}`}>
          {lyricLine}
        </p>
      )}
      <button
        type="button"
        className={`music-pill ${musicOn ? 'playing' : ''}`}
        onClick={onToggle}
        title={musicOn ? 'Pause soundtrack' : 'Play soundtrack'}
      >
        <span className="music-pill-icon">
          {musicOn ? <Pause size={12} /> : <Play size={12} style={{ marginLeft: 1 }} />}
        </span>
        <span className="music-pill-meta">
          <span className="music-pill-title">
            <Music size={11} style={{ marginRight: 4, opacity: 0.8 }} />
            {MUSEUM_CONFIG.music.title}
          </span>
          <span className="music-pill-artist">
            {MUSEUM_CONFIG.music.artist} • {fmtTime(currentTime)}/{fmtTime(duration)}
          </span>
          <span className="music-pill-track">
            <span
              className="music-pill-fill"
              style={{ width: `${Math.min(100, Math.round(progressRatio * 100))}%` }}
            />
          </span>
        </span>
        <span className={`music-eq ${musicOn ? 'active' : ''}`} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </div>
  );
}

export default function App() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const pillRef = useRef(null);
  const girlPillRef = useRef(null);
  const autoPlayedRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [readyToEnter, setReadyToEnter] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [holdHands, setHoldHands] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [lyricLine, setLyricLine] = useState(MUSEUM_CONFIG.music.lyrics[0]?.text || '');
  const [lyricIndex, setLyricIndex] = useState(0);
  const [trackProgress, setTrackProgress] = useState(0);
  const [trackTime, setTrackTime] = useState(0);
  const [trackDuration, setTrackDuration] = useState(165.16);

  const [mode, setMode] = useState('explore'); // 'explore' | 'proposal' | 'hug'
  const [showProposalOverlay, setShowProposalOverlay] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [isTouchUI, setIsTouchUI] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth <= 900;
  });

  useEffect(() => {
    const updateTouchUI = () => {
      const touch =
        window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth <= 900;
      setIsTouchUI(Boolean(touch));
    };
    window.addEventListener('resize', updateTouchUI);
    return () => window.removeEventListener('resize', updateTouchUI);
  }, []);

  // Sync song playback time -> soft-corner lyrical captions
  useEffect(() => {
    ambientMusic.init();
    ambientMusic.setOnTimeUpdate(({ time, duration, line, lineIndex, playing }) => {
      setMusicOn(playing);
      setTrackTime(time);
      setTrackDuration(duration);
      setTrackProgress(duration > 0 ? time / duration : 0);
      if (line) {
        setLyricLine(line);
        setLyricIndex(lineIndex);
      }
    });
  }, []);

  // Once loading reaches 100%, allow Enter/Space to unlock audio & step inside
  useEffect(() => {
    if (!readyToEnter || loaded) return;
    const onKey = (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleEnterMuseum();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [readyToEnter, loaded]);

  const handleEnterMuseum = async () => {
    autoPlayedRef.current = true;
    const ok = await ambientMusic.play();
    setMusicOn(ok);
    setLoaded(true);
  };

  const handleEnterMuted = () => {
    autoPlayedRef.current = true;
    setLoaded(true);
  };

  // Fallback: if somehow entered silently without clicking play yet, unlock on first click
  useEffect(() => {
    if (!loaded || musicOn) return;
    const tryStart = async () => {
      if (autoPlayedRef.current) return;
      autoPlayedRef.current = true;
      const ok = await ambientMusic.play();
      setMusicOn(ok);
      window.removeEventListener('pointerdown', tryStart);
      window.removeEventListener('keydown', tryStart);
    };
    window.addEventListener('pointerdown', tryStart, { once: true });
    window.addEventListener('keydown', tryStart, { once: true });
    return () => {
      window.removeEventListener('pointerdown', tryStart);
      window.removeEventListener('keydown', tryStart);
    };
  }, [loaded, musicOn]);

  useEffect(() => {
    if (!mountRef.current) return;
    let alive = true;

    const engine = new MuseumEngine(mountRef.current, {
      onProgress: (p) => {
        if (!alive) return;
        setProgress(Math.min(100, Math.round(p * 100)));
      },
      onReady: () => {
        if (!alive) return;
        setProgress(100);
        window.setTimeout(async () => {
          if (!alive) return;
          // Attempt immediate autoplay right as the loader completes
          const ok = await ambientMusic.play();
          if (!alive) return;
          if (ok) {
            autoPlayedRef.current = true;
            setMusicOn(true);
            setLoaded(true);
          } else {
            // Browser blocked unmuted autoplay — show sleek one-tap "Enter Our Museum"
            setReadyToEnter(true);
          }
        }, 380);
      },
      onHoldHandsChange: (val) => {
        if (alive) setHoldHands(val);
      },
      onModeChange: (m) => {
        if (alive) setMode(m);
      },
      onProposalOverlayVisible: (visible) => {
        if (alive) setShowProposalOverlay(visible);
      },
      onArtworkSelect: (art) => {
        if (alive) setSelectedArtwork(art);
      },
      onNamePillUpdate: ({ x, y, visible }) => {
        const el = pillRef.current;
        if (!el) return;
        if (!visible || !alive) {
          el.style.opacity = '0';
          return;
        }
        el.style.opacity = '1';
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      },
      onPlayerPillUpdate: ({ x, y, visible }) => {
        const el = girlPillRef.current;
        if (!el) return;
        if (!visible || !alive) {
          el.style.opacity = '0';
          return;
        }
        el.style.opacity = '1';
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      },
    });

    engineRef.current = engine;
    engine.init();

    return () => {
      alive = false;
      ambientMusic.stop();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleToggleHoldHands = () => {
    engineRef.current?.toggleHoldHands();
  };

  const handleToggleMusic = async () => {
    autoPlayedRef.current = true;
    const playing = await ambientMusic.toggle();
    setMusicOn(playing);
  };

  const handleNoClick = () => {
    const next = noCount + 1;
    setNoCount(next);
    engineRef.current?.registerNoClick(next);
  };

  const handleYesClick = async () => {
    setShowProposalOverlay(false);
    setMode('hug');
    engineRef.current?.acceptProposal();
    ambientMusic.playCelebrationChord();
    if (!musicOn) {
      autoPlayedRef.current = true;
      const started = await ambientMusic.play();
      if (started) setMusicOn(true);
    }
  };

  const handleFireworks = () => {
    engineRef.current?.launchFirecrackerSalvo();
  };

  const handleWalkAgain = () => {
    setNoCount(0);
    setShowProposalOverlay(false);
    setSelectedArtwork(null);
    setMode('explore');
    engineRef.current?.setJoystickInput({ x: 0, y: 0 });
    engineRef.current?.walkAgain();
    engineRef.current?.setHoldHands(true);
  };

  const handleJoystickMove = (vec) => {
    engineRef.current?.setJoystickInput(vec);
  };

  const teaseText =
    noCount > 0
      ? MUSEUM_CONFIG.proposal.noMessages[
          Math.min(noCount - 1, MUSEUM_CONFIG.proposal.noMessages.length - 1)
        ]
      : '';

  // Escalating Yes button sizing — grows dramatically with every "No" click!
  const isTakeover = noCount >= 6;
  const yesFontSize = `${Math.min(3.1, 1 + noCount * 0.34).toFixed(2)}rem`;
  const yesPadY = `${Math.min(2.2, 0.78 + noCount * 0.24).toFixed(2)}rem`;
  const yesPadX = `${Math.min(5.8, 2.25 + noCount * 0.68).toFixed(2)}rem`;

  return (
    <div className="museum-root">
      {/* Three.js Canvas Mount */}
      <div className="canvas-mount" ref={mountRef} />

      {/* Minimalist Dark Loading Screen */}
      <div className={`loading-screen ${loaded ? 'fade-out' : ''}`}>
        <h1 className="loading-title">{MUSEUM_CONFIG.museumTitle}</h1>
        <p className="loading-subtitle">{formatText(MUSEUM_CONFIG.loadingSubtitle)}</p>
        <div className="loading-bar-wrap">
          <div className="loading-track">
            <div className="loading-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="loading-meta">
            <span>{readyToEnter && !loaded ? 'Ready' : MUSEUM_CONFIG.loadingText}</span>
            <span>{progress}%</span>
          </div>
        </div>
        {readyToEnter && !loaded && (
          <div className="loading-enter-wrap">
            <button type="button" className="loading-enter-btn" onClick={handleEnterMuseum}>
              <Music size={15} />
              <span>Enter Our Museum</span>
            </button>
            <button type="button" className="loading-mute-link" onClick={handleEnterMuted}>
              Enter without music
            </button>
          </div>
        )}
      </div>

      {/* Floating Name Pills (`● Anish` & `● Hlutie`) */}
      <div
        ref={pillRef}
        className="companion-pill"
        style={{ opacity: loaded ? 1 : 0, display: showProposalOverlay ? 'none' : 'inline-flex' }}
      >
        <span className="companion-dot" />
        <span>{MUSEUM_CONFIG.companionLabel}</span>
      </div>
      <div
        ref={girlPillRef}
        className="companion-pill"
        style={{ opacity: loaded ? 1 : 0, display: showProposalOverlay ? 'none' : 'inline-flex' }}
      >
        <span className="companion-dot" />
        <span>{MUSEUM_CONFIG.partnerTo}</span>
      </div>

      {/* Top-Left Title Badge */}
      {loaded && (
        <div className="hud-top-left">
          <div className="museum-badge">{MUSEUM_CONFIG.museumTitle}</div>
        </div>
      )}

      {/* Top-Right Compact Controls */}
      {loaded && (
        <div className="hud-top-right">
          {mode === 'explore' && (
            <button
              type="button"
              className={`hud-btn ${holdHands ? 'active' : ''}`}
              onClick={handleToggleHoldHands}
              title="Toggle Hold Hands (E)"
            >
              <Heart size={14} fill={holdHands ? 'currentColor' : 'none'} />
              <span>
                {holdHands ? MUSEUM_CONFIG.holdingHandsLabel : MUSEUM_CONFIG.holdHandsLabel}
              </span>
            </button>
          )}
          {mode === 'proposal' && !showProposalOverlay && (
            <button
              type="button"
              className="hud-btn active"
              onClick={() => engineRef.current?.reopenProposalOverlay()}
            >
              <Heart size={14} fill="currentColor" />
              <span>Answer Question</span>
            </button>
          )}
          {mode === 'hug' && (
            <button
              type="button"
              className="hud-btn active"
              onClick={handleFireworks}
              title="Launch more firecrackers!"
            >
              <Sparkles size={14} />
              <span>{MUSEUM_CONFIG.fireAgainLabel}</span>
            </button>
          )}
          <button
            type="button"
            className={`hud-btn icon-only ${musicOn ? 'active' : ''}`}
            onClick={handleToggleMusic}
            aria-label={musicOn ? 'Mute music' : 'Play music'}
            title={musicOn ? 'Mute Be My Baby' : 'Play Be My Baby'}
          >
            {musicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      )}

      {/* Soft Corner Music & Synced Lyrics Display */}
      {loaded && !showProposalOverlay && (
        <SoftCornerLyrics
          musicOn={musicOn}
          onToggle={handleToggleMusic}
          lyricLine={lyricLine}
          lyricIndex={lyricIndex}
          progressRatio={trackProgress}
          currentTime={trackTime}
          duration={trackDuration}
        />
      )}

      {/* Unobtrusive Controls Hint (desktop only; touch shows virtual joystick) */}
      {loaded && !isTouchUI && (
        <div className={`controls-hint ${mode !== 'explore' ? 'hidden' : ''}`}>
          {MUSEUM_CONFIG.controlsHint}
        </div>
      )}

      {/* Touch Virtual Joystick (phones & tablets during explore) */}
      {loaded && isTouchUI && mode === 'explore' && (
        <MobileJoystick onMove={handleJoystickMove} />
      )}

      {/* Clicked Artwork Romantic Caption Card */}
      {selectedArtwork && mode === 'explore' && (
        <div className="artwork-caption" role="status">
          <button
            type="button"
            className="artwork-caption-close"
            onClick={() => setSelectedArtwork(null)}
            aria-label="Close caption"
          >
            <X size={15} />
          </button>
          <div className="artwork-caption-date">{selectedArtwork.date}</div>
          <div className="artwork-caption-title">{selectedArtwork.title}</div>
          {selectedArtwork.caption && (
            <p className="artwork-caption-body">{selectedArtwork.caption}</p>
          )}
        </div>
      )}

      {/* Interactive "Will you be my girlfriend?" Finale Overlay */}
      {mode === 'proposal' && showProposalOverlay && (
        <div className="proposal-backdrop">
          <div className="proposal-frame">
            <button
              type="button"
              className="proposal-close-hint"
              onClick={() => engineRef.current?.dismissProposalOverlay()}
              title="Peek at the room"
            >
              <Eye size={15} />
            </button>
            <CatHeartSvg className="proposal-cat" />
            <h2 className="proposal-question">{MUSEUM_CONFIG.proposal.question}</h2>
            <p className="proposal-tease">{teaseText}</p>
            <div className="proposal-actions">
              <button
                type="button"
                className={`proposal-btn-yes ${isTakeover ? 'takeover' : ''}`}
                style={
                  isTakeover
                    ? undefined
                    : {
                        fontSize: yesFontSize,
                        padding: `${yesPadY} ${yesPadX}`,
                      }
                }
                onClick={handleYesClick}
              >
                {MUSEUM_CONFIG.proposal.yesLabel}
              </button>
              {!isTakeover && (
                <button
                  type="button"
                  className="proposal-btn-no"
                  onClick={handleNoClick}
                  style={{
                    opacity: Math.max(0.42, 1 - noCount * 0.08),
                    transform: `scale(${Math.max(0.76, 1 - noCount * 0.04)})`,
                  }}
                >
                  {MUSEUM_CONFIG.proposal.noLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Celebratory 2D Hearts Shower */}
      <HeartsOverlay active={mode === 'hug'} />

      {/* Accepted Celebration Banner */}
      {mode === 'hug' && (
        <div className="accepted-banner">
          <span>{MUSEUM_CONFIG.proposal.acceptedTitle}</span>
          <span className="banner-hint">Click anywhere for firecrackers</span>
          <button type="button" onClick={handleFireworks}>
            <Sparkles size={12} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            {MUSEUM_CONFIG.fireAgainLabel}
          </button>
          <button type="button" onClick={handleWalkAgain}>
            <RotateCcw size={12} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            {MUSEUM_CONFIG.walkAgainLabel}
          </button>
        </div>
      )}
    </div>
  );
}
