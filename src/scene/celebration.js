import * as THREE from 'three';
import { createHeartTexture } from './textures.js';
import { ambientMusic } from '../audio.js';

const HEART_COLORS = [0xe84c6c, 0xf27d92, 0xff9eb0, 0xd83457, 0xffccd5, 0xf56e87];
const CONFETTI_COLORS = [0xf7a1b3, 0xffd166, 0xffe5ec, 0xe84c6c, 0xf4e4c1, 0xc3e6cb, 0xa8dadc];
const FIREWORK_PALETTES = [
  [0xffd166, 0xfff1a8, 0xff9e7d], // Champagne gold
  [0xff6b8b, 0xffb3c6, 0xffffff], // Rose blush
  [0xf7a1b3, 0xffd166, 0xff6b8b], // Romantic rose-gold
  [0xa8dadc, 0xffffff, 0xffd166], // Starlight silver-gold
];

/** Soft glowing spark sprite texture for 3D firecracker bursts */
function createSparkTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,240,200,0.92)');
  g.addColorStop(0.6, 'rgba(255,180,190,0.35)');
  g.addColorStop(1, 'rgba(255,160,180,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Full 3D Celebration System:
 * - Launching sparkling firecracker bursts exploding overhead inside the museum
 * - Floating soft rose/crimson hearts rising around the embracing couple
 * - Tumbling pastel confetti drifting down the hall
 * - One-shot mini heart burst (for toggling Hold Hands or clicking!)
 */
export function createCelebrationSystem(scene, origin = new THREE.Vector3(0, 1.5, -16.2)) {
  const group = new THREE.Group();
  scene.add(group);

  const heartTex = createHeartTexture();
  const sparkTex = createSparkTexture();
  const hearts = [];
  const confetti = [];
  const confettiGeo = new THREE.PlaneGeometry(0.11, 0.065);
  const activeBursts = []; // { particles: [...], age, maxAge }
  const miniPops = [];     // one-shot tiny floating hearts
  let active = false;
  let fireworkTimer = 0;

  // Dynamic celebration warm rose-gold point light flash when firecrackers pop
  const flashLight = new THREE.PointLight(0xffb5c2, 0, 22, 1.4);
  flashLight.position.set(0, 3.8, -16.2);
  scene.add(flashLight);

  // Pre-build 75 soft 3D floating hearts
  for (let i = 0; i < 75; i++) {
    const mat = new THREE.SpriteMaterial({
      map: heartTex,
      color: HEART_COLORS[i % HEART_COLORS.length],
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    const scale = 0.22 + Math.random() * 0.34;
    sprite.scale.set(scale, scale, 1);
    group.add(sprite);

    hearts.push({
      sprite,
      mat,
      vel: new THREE.Vector3(),
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.25 + Math.random() * 0.5,
      baseScale: scale,
      life: 0,
      maxLife: 4.5 + Math.random() * 3.5,
      delay: Math.random() * 2.8,
    });
  }

  // Pre-build 140 tumbling confetti pieces
  for (let i = 0; i < 140; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const mesh = new THREE.Mesh(confettiGeo, mat);
    group.add(mesh);

    confetti.push({
      mesh,
      mat,
      vel: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      delay: Math.random() * 2.2,
      life: 0,
      maxLife: 5.5 + Math.random() * 3,
    });
  }

  function resetHeart(h, initialSpread = false) {
    h.sprite.position.set(
      origin.x + (Math.random() - 0.5) * 9.5,
      origin.y + (initialSpread ? Math.random() * 1.4 - 0.8 : -0.9),
      origin.z + (Math.random() - 0.5) * 7.2
    );
    h.vel.set(
      (Math.random() - 0.5) * 0.45,
      0.55 + Math.random() * 0.72,
      (Math.random() - 0.5) * 0.35
    );
    h.life = 0;
  }

  function resetConfetti(c) {
    c.mesh.position.set(
      origin.x + (Math.random() - 0.5) * 8.5,
      origin.y + 3.2 + Math.random() * 0.9,
      origin.z + (Math.random() - 0.5) * 6.5
    );
    c.vel.set(
      (Math.random() - 0.5) * 1.1,
      -(0.55 + Math.random() * 0.8),
      (Math.random() - 0.5) * 0.9
    );
    c.spin.set(
      (Math.random() - 0.5) * 7,
      (Math.random() - 0.5) * 7,
      (Math.random() - 0.5) * 7
    );
    c.life = 0;
  }

  /** Launches a gorgeous spherical sparkling 3D firecracker burst inside the gallery */
  function launchFirecracker(customPos = null, withSound = true) {
    const center = customPos
      ? customPos.clone()
      : new THREE.Vector3(
          origin.x + (Math.random() - 0.5) * 7.2,
          3.1 + Math.random() * 1.55,
          origin.z - 0.8 + (Math.random() - 0.5) * 3.8
        );
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = 48;
    const particles = [];

    for (let i = 0; i < count; i++) {
      const isHeartSpark = i % 9 === 0;
      const mat = new THREE.SpriteMaterial({
        map: isHeartSpark ? heartTex : sparkTex,
        color: palette[i % palette.length],
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.copy(center);
      const baseScale = isHeartSpark ? 0.24 : 0.2 + Math.random() * 0.16;
      sp.scale.set(baseScale, baseScale, 1);
      group.add(sp);

      // Even spherical burst + slight randomness
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.6 + Math.random() * 2.1;
      particles.push({
        sprite: sp,
        mat,
        baseScale,
        vel: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed * 0.88 + 0.5,
          Math.sin(phi) * Math.sin(theta) * speed * 0.72
        ),
      });
    }

    // Center flash halo
    flashLight.position.copy(center);
    flashLight.color.setHex(palette[0]);
    flashLight.intensity = 18;

    activeBursts.push({ particles, age: 0, maxAge: 1.75 + Math.random() * 0.55 });
    if (withSound) ambientMusic.playFirecrackerBurst(0.85);
  }

  /** Fires a joyous volley of 3 staggered firecrackers */
  function launchFirecrackerSalvo() {
    launchFirecracker(new THREE.Vector3(-2.6, 3.8, origin.z - 1.2), true);
    window.setTimeout(() => launchFirecracker(new THREE.Vector3(2.5, 4.1, origin.z - 1.0), true), 320);
    window.setTimeout(() => launchFirecracker(new THREE.Vector3(0, 4.35, origin.z - 1.5), true), 680);
  }

  /** Sweet tiny heart burst right above the couple when toggling Hold Hands */
  function popMiniHearts(pos) {
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.SpriteMaterial({
        map: heartTex,
        color: HEART_COLORS[i % HEART_COLORS.length],
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(
        pos.x + (Math.random() - 0.5) * 0.45,
        pos.y + 1.15 + Math.random() * 0.25,
        pos.z + (Math.random() - 0.5) * 0.3
      );
      const s = 0.12 + Math.random() * 0.08;
      sp.scale.set(s, s, 1);
      group.add(sp);
      miniPops.push({
        sprite: sp,
        mat,
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.55, 0.75 + Math.random() * 0.55, (Math.random() - 0.5) * 0.4),
        age: 0,
        maxAge: 1.15 + Math.random() * 0.35,
      });
    }
  }

  function trigger(newOrigin) {
    if (newOrigin) origin.copy(newOrigin);
    active = true;
    fireworkTimer = 2.1;
    hearts.forEach((h) => {
      resetHeart(h, true);
      h.delay = Math.random() * 1.8;
      h.mat.opacity = 0;
    });
    confetti.forEach((c) => {
      resetConfetti(c);
      c.delay = Math.random() * 1.2;
      c.mat.opacity = 0;
    });
    // Kick off immediate grand opening firecracker salvo!
    launchFirecrackerSalvo();
  }

  function stop() {
    active = false;
    flashLight.intensity = 0;
    hearts.forEach((h) => {
      h.mat.opacity = 0;
    });
    confetti.forEach((c) => {
      c.mat.opacity = 0;
    });
    while (activeBursts.length > 0) {
      const b = activeBursts.pop();
      b.particles.forEach((p) => {
        group.remove(p.sprite);
        p.mat.dispose();
      });
    }
  }

  function update(dt, elapsed) {
    // Decay warm firework flash light smoothly
    if (flashLight.intensity > 0.01) {
      flashLight.intensity = Math.max(0, flashLight.intensity - dt * 28);
    }

    // Update active 3D firecracker bursts
    for (let i = activeBursts.length - 1; i >= 0; i--) {
      const burst = activeBursts[i];
      burst.age += dt;
      const t = burst.age / burst.maxAge;
      if (t >= 1) {
        burst.particles.forEach((p) => {
          group.remove(p.sprite);
          p.mat.dispose();
        });
        activeBursts.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-2.3 * dt);
      for (const p of burst.particles) {
        p.vel.multiplyScalar(drag);
        p.vel.y -= 1.85 * dt; // graceful gravity trail fall
        p.sprite.position.addScaledVector(p.vel, dt);
        const fade = Math.max(0, 1 - Math.pow(t, 1.45));
        p.mat.opacity = fade;
        const sc = p.baseScale * (1 - t * 0.48);
        p.sprite.scale.set(sc, sc, 1);
      }
    }

    // Update mini heart pops (e.g. Hold Hands toggle)
    for (let i = miniPops.length - 1; i >= 0; i--) {
      const m = miniPops[i];
      m.age += dt;
      const t = m.age / m.maxAge;
      if (t >= 1) {
        group.remove(m.sprite);
        m.mat.dispose();
        miniPops.splice(i, 1);
        continue;
      }
      m.sprite.position.addScaledVector(m.vel, dt);
      m.mat.opacity = Math.max(0, 1 - t);
      const s = 0.16 * (0.7 + t * 0.6);
      m.sprite.scale.set(s, s, 1);
    }

    if (!active) return;

    // Periodic ambient celebration firecrackers
    fireworkTimer -= dt;
    if (fireworkTimer <= 0) {
      launchFirecracker(null, true);
      fireworkTimer = 1.65 + Math.random() * 1.45;
    }

    for (const h of hearts) {
      if (h.delay > 0) {
        h.delay -= dt;
        continue;
      }
      h.life += dt;
      h.sprite.position.x += (h.vel.x + Math.sin(elapsed * 1.4 + h.swayPhase) * h.swayAmp * 0.55) * dt;
      h.sprite.position.y += h.vel.y * dt;
      h.sprite.position.z += h.vel.z * dt;

      const t = h.life / h.maxLife;
      const fadeIn = Math.min(1, t * 6);
      const fadeOut = Math.max(0, 1 - Math.max(0, t - 0.72) / 0.28);
      h.mat.opacity = fadeIn * fadeOut * 0.9;
      const pulse = 1 + Math.sin(elapsed * 3.5 + h.swayPhase) * 0.08;
      h.sprite.scale.set(h.baseScale * pulse, h.baseScale * pulse, 1);

      if (h.life >= h.maxLife || h.sprite.position.y > 5.1) {
        resetHeart(h, false);
      }
    }

    for (const c of confetti) {
      if (c.delay > 0) {
        c.delay -= dt;
        continue;
      }
      c.life += dt;
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.position.x += Math.sin(elapsed * 2.2 + c.spin.x) * 0.22 * dt;
      c.mesh.rotation.x += c.spin.x * dt;
      c.mesh.rotation.y += c.spin.y * dt;
      c.mesh.rotation.z += c.spin.z * dt;

      const t = c.life / c.maxLife;
      c.mat.opacity = t < 0.8 ? 0.95 : Math.max(0, (1 - t) / 0.2);

      if (c.mesh.position.y < 0.05 || c.life >= c.maxLife) {
        resetConfetti(c);
      }
    }
  }

  function dispose() {
    stop();
    heartTex.dispose();
    sparkTex.dispose();
    confettiGeo.dispose();
    hearts.forEach((h) => h.mat.dispose());
    confetti.forEach((c) => c.mat.dispose());
    miniPops.forEach((m) => {
      group.remove(m.sprite);
      m.mat.dispose();
    });
    scene.remove(flashLight);
    scene.remove(group);
  }

  return {
    trigger,
    stop,
    launchFirecracker,
    launchFirecrackerSalvo,
    popMiniHearts,
    update,
    dispose,
  };
}
