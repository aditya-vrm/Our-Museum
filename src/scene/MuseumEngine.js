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

    // Keyboard state
    this.keys = new Set();

    // Camera spherical controls (yaw around player, gentle vertical pitch)
    this.camYaw = 0;       // 0 looks straight down -Z toward the proposal wall
    this.camPitch = 0.2;
    this.camDist = 4.65;
    this.isDragging = false;
    this.dragMoved = false;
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

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x161618);
    this.scene.fog = new THREE.Fog(0x1b1a1c, 22, 46);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 80);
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
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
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
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    };

    this.onPointerMove = (e) => {
      if (!this.isDragging || this.mode !== 'explore') return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      this.camYaw -= dx * 0.0055;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0042, 0.04, 0.62);
    };

    this.onPointerUp = (e) => {
      if (this.isDragging && !this.dragMoved) {
        if (this.mode === 'explore') {
          this.tryPickArtwork(e.clientX, e.clientY);
        } else if (this.mode === 'hug') {
          this.launchFirecrackerAtPointer(e.clientX, e.clientY);
        }
      }
      this.isDragging = false;
    };

    this.onWheel = (e) => {
      if (this.mode !== 'explore') return;
      this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.0025, 3.1, 6.8);
    };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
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

    if (fwd === 0 && right === 0) return 0;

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

    const speed = 3.65;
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

    return 1;
  }

  updateCamera(dt) {
    if (!this.avatars) return;
    const k = 1 - Math.exp(-5.8 * dt);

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
      // Framing inspired directly by the reference video: both avatars + bench + giant proposal screen
      this.desiredPos.set(0.05, 1.85, -11.95);
      this.desiredLook.set(0, 1.78, -17.6);
    } else if (this.mode === 'hug') {
      // Gentle warm cinematic pullback framing the embrace beneath "forever starts now ❤️"
      const drift = Math.sin(this.elapsed * 0.5) * 0.35;
      this.desiredPos.set(drift, 1.72, -12.35);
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
