import React, { useRef, useState } from 'react';

/**
 * Sleek translucent virtual thumbstick for mobile/touch movement.
 * Pointer-ID tracked so users can walk with one thumb while dragging
 * the 3D camera with the other finger simultaneously.
 */
export function MobileJoystick({ onMove }) {
  const baseRef = useRef(null);
  const pointerIdRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const MAX_RADIUS = 34;

  const updateFromEvent = (e) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    // Normalized analog vector: x = right (+1), y = forward (+1)
    const nx = dx / MAX_RADIUS;
    const ny = -dy / MAX_RADIUS;
    // Small deadzone to prevent drift
    const mag = Math.hypot(nx, ny);
    if (mag < 0.08) {
      onMove?.({ x: 0, y: 0 });
    } else {
      onMove?.({ x: nx, y: ny });
    }
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setActive(true);
    updateFromEvent(e);
  };

  const handlePointerMove = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromEvent(e);
  };

  const handlePointerEnd = (e) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onMove?.({ x: 0, y: 0 });
  };

  return (
    <div
      ref={baseRef}
      className={`mobile-joystick ${active ? 'active' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      role="application"
      aria-label="Movement joystick"
    >
      <span className="joystick-ring" />
      {!active && <span className="joystick-hint">MOVE</span>}
      <span
        className="joystick-knob"
        style={{
          transform: `translate(-50%, -50%) translate3d(${knob.x.toFixed(1)}px, ${knob.y.toFixed(1)}px, 0)`,
        }}
      />
    </div>
  );
}
