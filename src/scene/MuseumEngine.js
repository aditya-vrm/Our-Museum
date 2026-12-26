import * as THREE from 'three';
import { buildMuseum, HALL } from './museum.js';
import { createCoupleAvatars } from './avatars.js';
import { createCelebrationSystem } from './celebration.js';
import { ambientMusic } from '../audio.js';

/**
 * Core Three.js orchestrator for "Our Museum".
 * Handles smooth third-person orbit camera (drag to look), WASD / Arrow movement,
 * collision detection, artwork click/proximity captions, floating name pill projection,
 * Hold Hands toggle (`E`), cinematic proposal finale transition, and celebrations.
 */
export class MuseumEngine {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.disposed = false;

    this.mode = 'explore'; // 'explore' | 'proposal' | 'hug'
    this.holdHands = true;
    this.proposalTriggered = false;
    this.noCount = 0;

    // Keyboard + mobile virtual joystick state
    this.keys = new Set();
    this.joystickVec = { x: 0, y: 0 };

    // Multi-touch pointer tracking for smooth simultaneous drag-look + pinch-zoom
    this.activePointers = new Map();
    this.lastPinchDist = 0;

    // Camera spherical controls (yaw around player, gentle vertical pitch)
    this.camYaw = 0;       // 0 looks straight down -Z toward the proposal wall
    this.camPitch = 0.2;
    this.camDist = 4.65;
    this.isDragging = false;
    this.dragMoved = false;
    this.dragPointerId = null;
    this.lastPointer = { x: 0, y: 0 };

    // Smooth camera state for lerping
    this.camPos = new THREE.Vector3(0.4, 2.5, 16.0);
    this.camLook = new THREE.Vector3(0, 1.55, 8.0);
    this.desiredPos = new THREE.Vector3();
    this.desiredLook = new THREE.Vector3();
    this.tempVec = new THREE.Vector3();

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.lastClosestArtworkIdx = -1;
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.rafId = 0;

    this.initRenderer();
  }

  /** Adapts camera FOV & default distance cleanly for portrait phones vs. desktop */
  applyResponsiveCamera() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    if (aspect < 0.72) {
      this.camera.fov = 66;
    } else if (aspect < 1.0) {
      this.camera.fov = 58;
    } else {
      this.camera.fov = 50;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  /** Receives analog movement vector { x: -1..1 right, y: -1..1 forward } from touch joystick */
  setJoystickInput(vec) {
    this.joystickVec.x = THREE.MathUtils.clamp(vec?.x || 0, -1, 1);
    this.joystickVec.y = THREE.MathUtils.clamp(vec?.y || 0, -1, 1);
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x161618);
    this.scene.fog = new THREE.Fog(0x1b1a1c, 22, 46);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    const startFov = aspect < 0.72 ? 66 : aspect < 1.0 ? 58 : 50;
    this.camDist = aspect < 0.85 ? 5.6 : 4.65;

    this.camera = new THREE.PerspectiveCamera(startFov, aspect, 0.1, 80);
    this.camera.position.copy(this.camPos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);
  }

  async init() {
    this.callbacks.onProgress?.(0.12);

    this.museum = await buildMuseum(this.scene, (artRatio) => {
      // Map artwork loading to 12% -> 88%
      this.callbacks.onProgress?.(0.12 + artRatio * 0.76);
    });
    if (this.disposed) return;

    this.avatars = createCoupleAvatars(this.scene);
    this.celebration = createCelebrationSystem(this.scene, new THREE.Vector3(0, 1.5, -16.15));

    // Pre-position camera behind the couple looking toward the dark centerpiece wall & hall
    this.camPos.set(0.85, 2.38, 16.05);
    this.camLook.set(-0.35, 1.55, 8.2);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.bindEvents();
    this.callbacks.onProgress?.(1.0);
    this.callbacks.onReady?.();

    this.clock.start();
    this.animate();
  }

  bindEvents() {
    this.onResize = () => {
      if (this.disposed) return;
      this.applyResponsiveCamera();
    };

    this.onKeyDown = (e) => {
      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }
      if (code === 'KeyE' && !e.repeat && this.mode === 'explore') {
        this.toggleHoldHands();
      }
      this.keys.add(code);
    };

    this.onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this.onPointerDown = (e) => {
      if (e.target !== this.renderer.domElement) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.dragMoved = false;
        this.dragPointerId = e.pointerId;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;
      } else if (this.activePointers.size === 2) {
        this.dragMoved = true;
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    };

    this.onPointerMove = (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.mode !== 'explore') return;

      // Two-finger pinch zoom on mobile
      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.lastPinchDist > 0) {
          const delta = this.lastPinchDist - dist;
          this.camDist = THREE.MathUtils.clamp(this.camDist + delta * 0.012, 3.1, 7.6);
        }
        this.lastPinchDist = dist;
        return;
      }

      if (!this.isDragging || this.dragPointerId !== e.pointerId) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) this.dragMoved = true;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      const sens = e.pointerType === 'touch' ? 0.0072 : 0.0055;
      this.camYaw -= dx * sens;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0046, 0.04, 0.62);
    };

    this.onPointerUp = (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      const wasPrimary = this.dragPointerId === e.pointerId && this.activePointers.size === 1;
      this.activePointers.delete(e.pointerId);

      if (this.activePointers.size < 2) {
        this.lastPinchDist = 0;
      }

      if (wasPrimary) {
        if (this.isDragging && !this.dragMoved) {
          if (this.mode === 'explore') {
            this.tryPickArtwork(e.clientX, e.clientY);
          } else if (this.mode === 'hug') {
            this.launchFirecrackerAtPointer(e.clientX, e.clientY);
          }
        }
        this.isDragging = false;
        this.dragPointerId = null;
      } else if (this.activePointers.size === 1) {
        const [remainingId, remainingPt] = this.activePointers.entries().next().value;
        this.dragPointerId = remainingId;
        this.lastPointer.x = remainingPt.x;
        this.lastPointer.y = remainingPt.y;
      }
    };

    this.onWheel = (e) => {
      if (this.mode !== 'explore') return;
      this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.0025, 3.1, 7.6);
    };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: true });
  }

  tryPickArtwork(clientX, clientY) {
    if (!this.museum) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObjects(this.museum.artworkMeshes, false);
    if (hits.length > 0 && hits[0].distance < 11) {
      const data = hits[0].object.userData;
      this.callbacks.onArtworkSelect?.({
        title: data.title,
        date: data.date,
        caption: data.caption,
        index: data.artworkIndex,
      });
    }
  }

  launchFirecrackerAtPointer(clientX, clientY) {
    if (!this.celebration) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    const pos = new THREE.Vector3(nx * 4.2, THREE.MathUtils.clamp(2.6 + ny * 2.1, 1.8, 4.9), -16.8);
    this.celebration.launchFirecracker(pos, true);
  }

  launchFirecrackerSalvo() {
    this.celebration?.launchFirecrackerSalvo();
  }

  setHoldHands(value) {
    const next = Boolean(value);
    if (next !== this.holdHands && this.avatars && this.celebration && this.mode === 'explore') {
      const mid = new THREE.Vector3()
        .addVectors(this.avatars.girl.root.position, this.avatars.anish.root.position)
        .multiplyScalar(0.5);
      if (next) this.celebration.popMiniHearts(mid);
      ambientMusic.playHoldHandsChime(next);
    }
    this.holdHands = next;
    this.callbacks.onHoldHandsChange?.(this.holdHands);
  }

  toggleHoldHands() {
    this.setHoldHands(!this.holdHands);
  }

  /** Called when the user clicks "No" on the proposal wall */
  registerNoClick(count) {
    this.noCount = count;
    this.museum?.proposalScreen.render({ accepted: false, noCount: count });
  }

  /** Called when the user clicks "Yes" on the proposal wall */
  acceptProposal() {
    this.mode = 'hug';
    this.museum?.proposalScreen.render({ accepted: true, noCount: this.noCount });
    this.celebration?.trigger(new THREE.Vector3(0, 1.45, -16.15));
  }

  /** Lets the user step back and continue walking around the gallery */
  walkAgain() {
    this.mode = 'explore';
    this.celebration?.stop();
    this.proposalTriggered = false;
    this.noCount = 0;
    this.museum?.proposalScreen.render({ accepted: false, noCount: 0 });
    this.avatars?.resetToEntrance();
    this.camYaw = 0;
    this.camPitch = 0.2;
    this.camDist = 4.65;
    this.callbacks.onModeChange?.('explore');
  }

  /** Allows peeking back at the 3D scene if user temporarily closes modal */
  dismissProposalOverlay() {
    // Keep Anish kneeling if still at the wall, let user reopen easily
    this.callbacks.onProposalOverlayVisible?.(false);
  }

  reopenProposalOverlay() {
    if (this.mode === 'proposal') {
      this.callbacks.onProposalOverlayVisible?.(true);
    }
  }

  /** Resolves player XZ position against museum outer walls & furniture colliders */
  resolveCollisions(pos) {
    const r = 0.56;
    pos.x = THREE.MathUtils.clamp(pos.x, -HALL.halfW + r + 0.12, HALL.halfW - r - 0.12);
    pos.z = THREE.MathUtils.clamp(pos.z, HALL.zNorth + 2.4, HALL.zSouth - 0.85);

    if (!this.museum) return;
    for (const box of this.museum.colliders) {
      if (pos.x > box.minX && pos.x < box.maxX && pos.z > box.minZ && pos.z < box.maxZ) {
        const dl = Math.abs(pos.x - box.minX);
        const dr = Math.abs(box.maxX - pos.x);
        const dn = Math.abs(pos.z - box.minZ);
        const ds = Math.abs(box.maxZ - pos.z);
        const m = Math.min(dl, dr, dn, ds);
        if (m === dl) pos.x = box.minX;
        else if (m === dr) pos.x = box.maxX;
        else if (m === dn) pos.z = box.minZ;
        else pos.z = box.maxZ;
      }
    }
  }

  updatePlayer(dt) {
    if (!this.avatars) return 0;
    const girl = this.avatars.girl.root;

    if (this.mode !== 'explore') return 0;

    let fwd = 0;
    let right = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    // Combine touch joystick analog input smoothly
    if (Math.abs(this.joystickVec.x) > 0.01 || Math.abs(this.joystickVec.y) > 0.01) {
      right += this.joystickVec.x;
      fwd += this.joystickVec.y;
    }

    const inputMag = Math.min(1, Math.hypot(fwd, right));
    if (inputMag < 0.01) return 0;

    // Camera-relative planar basis
    const lookX = -Math.sin(this.camYaw);
    const lookZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    let mx = lookX * fwd + rightX * right;
    let mz = lookZ * fwd + rightZ * right;
    const len = Math.hypot(mx, mz) || 1;
    mx /= len;
    mz /= len;

    const speed = 3.65 * inputMag;
    girl.position.x += mx * speed * dt;
    girl.position.z += mz * speed * dt;
    this.resolveCollisions(girl.position);

    // Smoothly turn her toward her movement direction
    const targetYaw = Math.atan2(mx, mz);
    let diff = ((targetYaw - girl.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    girl.rotation.y += diff * (1 - Math.exp(-10 * dt));

    // Check if the couple entered the Girlfriend Question trigger zone!
    if (!this.proposalTriggered && girl.position.z < HALL.proposalTriggerZ) {
      this.proposalTriggered = true;
      this.mode = 'proposal';
      this.holdHands = false;
      this.callbacks.onHoldHandsChange?.(false);
      this.callbacks.onArtworkSelect?.(null);
      this.callbacks.onModeChange?.('proposal');
      // Brief pause so the user watches Anish step aside and kneel with the roses!
      window.setTimeout(() => {
        if (!this.disposed && this.mode === 'proposal') {
          this.callbacks.onProposalOverlayVisible?.(true);
        }
      }, 1700);
    }

    return inputMag;
  }

  updateCamera(dt) {
    if (!this.avatars) return;
    const k = 1 - Math.exp(-5.8 * dt);
    const isPortrait = this.camera.aspect < 0.85;

    if (this.mode === 'explore') {
      const target = this.avatars.girl.root.position;
      const horiz = Math.cos(this.camPitch) * this.camDist;
      const vert = Math.sin(this.camPitch) * this.camDist + 1.48;

      this.desiredPos.set(
        target.x + Math.sin(this.camYaw) * horiz,
        THREE.MathUtils.clamp(vert, 1.35, 4.75),
        target.z + Math.cos(this.camYaw) * horiz
      );
      // Keep camera inside museum walls
      this.desiredPos.x = THREE.MathUtils.clamp(this.desiredPos.x, -HALL.halfW + 0.55, HALL.halfW - 0.55);
      this.desiredPos.z = THREE.MathUtils.clamp(this.desiredPos.z, HALL.zNorth + 0.6, HALL.zSouth - 0.55);

      this.desiredLook.set(
        target.x - Math.sin(this.camYaw) * 0.4,
        1.52,
        target.z - Math.cos(this.camYaw) * 0.4
      );
    } else if (this.mode === 'proposal') {
      // Pull back gracefully on portrait phones so the full wall & both figurines fit
      this.desiredPos.set(0.05, isPortrait ? 1.95 : 1.85, isPortrait ? -9.5 : -11.95);
      this.desiredLook.set(0, 1.78, -17.6);
    } else if (this.mode === 'hug') {
      const drift = Math.sin(this.elapsed * 0.5) * (isPortrait ? 0.2 : 0.35);
      this.desiredPos.set(drift, isPortrait ? 1.82 : 1.72, isPortrait ? -10.1 : -12.35);
      this.desiredLook.set(0, 1.86, -17.8);
    }

    this.camPos.lerp(this.desiredPos, k);
    this.camLook.lerp(this.desiredLook, k);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  projectAnchor(anchor) {
    anchor.getWorldPosition(this.tempVec);
    this.tempVec.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    return {
      x: (this.tempVec.x * 0.5 + 0.5) * w,
      y: (-this.tempVec.y * 0.5 + 0.5) * h,
      visible: this.tempVec.z >= -1 && this.tempVec.z <= 1,
    };
  }

  updateNamePill() {
    if (!this.avatars) return;
    if (this.callbacks.onNamePillUpdate && this.avatars.anish.nameAnchor) {
      this.callbacks.onNamePillUpdate(this.projectAnchor(this.avatars.anish.nameAnchor));
    }
    if (this.callbacks.onPlayerPillUpdate && this.avatars.girl.nameAnchor) {
      this.callbacks.onPlayerPillUpdate(this.projectAnchor(this.avatars.girl.nameAnchor));
    }
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    const speedNorm = this.updatePlayer(dt);
    this.avatars?.update({
      dt,
      elapsed: this.elapsed,
      speedNorm,
      holdHands: this.holdHands,
      mode: this.mode,
    });
    this.updateCamera(dt);
    this.celebration?.update(dt, this.elapsed);

    this.renderer.render(this.scene, this.camera);
    this.updateNamePill();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
      this.renderer.domElement.removeEventListener('wheel', this.onWheel);
    }
    this.celebration?.dispose();
    this.museum?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement?.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
