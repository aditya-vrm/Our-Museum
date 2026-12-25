import * as THREE from 'three';
import { discoveredArtworks } from 'virtual:museum-artworks';
import { MUSEUM_CONFIG } from '../config.js';
import {
  createFloorTexture,
  createWallTexture,
  createWoodTexture,
  createSpotGlowTexture,
  createPlaqueTexture,
  createProposalScreenTexture,
  createEntranceSignTexture,
} from './textures.js';

export const HALL = {
  width: 13.6,
  halfW: 6.8,
  zNorth: -19.5, // Proposal finale wall
  zSouth: 16.5,  // Entrance doors wall
  height: 5.5,
  proposalTriggerZ: -12.6,
  proposalWallZ: -19.35,
  benchProposalZ: -14.7,
};

/**
 * Loads an image URL and returns an HTMLImageElement.
 */
function loadHtmlImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

/**
 * Converts an HTMLImageElement into a clean cover-fitted CanvasTexture.
 * If a user drops a single vertical grid screenshot (height / width > 1.85),
 * we automatically crop cells out of it so every frame gets a distinct artwork!
 */
function sliceOrWrapImage(img, targetCount = 10) {
  const ratio = img.height / img.width;
  const canvases = [];

  if (ratio > 1.85) {
    // Programmatically slice a 2-column vertical screenshot grid into separate artworks
    const cols = 2;
    const rows = Math.max(2, Math.min(5, Math.floor(ratio / 0.95)));
    const cellW = img.width / cols;
    const cellH = img.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (canvases.length >= targetCount) break;
        const padX = cellW * 0.06;
        const padY = cellH * 0.08;
        const out = document.createElement('canvas');
        out.width = 768;
        out.height = 768;
        const ctx = out.getContext('2d');
        ctx.fillStyle = '#f7f7f7';
        ctx.fillRect(0, 0, 768, 768);
        ctx.drawImage(
          img,
          c * cellW + padX,
          r * cellH + padY,
          cellW - padX * 2,
          cellH - padY * 2,
          0,
          0,
          768,
          768
        );
        canvases.push(out);
      }
    }
    return canvases;
  }

  // Standard single artwork — fit cleanly onto a gallery canvas (contain with matching background edge)
  const out = document.createElement('canvas');
  out.width = 768;
  out.height = 768;
  const ctx = out.getContext('2d');
  // Sample top-left pixel for harmonious padding if non-square
  try {
    const tmp = document.createElement('canvas');
    tmp.width = 1;
    tmp.height = 1;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, 4, 4, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = tctx.getImageData(0, 0, 1, 1).data;
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  } catch {
    ctx.fillStyle = '#f6f4f0';
  }
  ctx.fillRect(0, 0, 768, 768);

  const scale = Math.min(768 / img.width, 768 / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (768 - dw) / 2, (768 - dh) / 2, dw, dh);
  canvases.push(out);
  return canvases;
}

/**
 * Loads all discovered artworks and reports progress cleanly for the loading screen.
 */
async function loadArtworkTextures(onProgress) {
  const list = discoveredArtworks && discoveredArtworks.length > 0 ? discoveredArtworks : [];
  if (list.length === 0) {
    onProgress?.(1);
    return [];
  }

  const canvases = [];
  let loaded = 0;
  for (const item of list) {
    try {
      const img = await loadHtmlImage(item.url);
      const sliced = sliceOrWrapImage(img, 10);
      canvases.push(...sliced);
    } catch (e) {
      console.warn('Could not load artwork:', item.url, e);
    }
    loaded += 1;
    onProgress?.(loaded / list.length);
  }

  return canvases.map((canvas) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  });
}

/** Helper to build a sleek minimalist wooden gallery bench with black steel legs */
function createBench(length, woodMat, metalMat) {
  const group = new THREE.Group();
  const seatW = 0.62;
  const seatH = 0.46;

  // Slatted warm oak top (4 slats)
  const slats = 4;
  const slatW = 0.135;
  const gap = (seatW - slats * slatW) / (slats - 1);
  const slatGeo = new THREE.BoxGeometry(length, 0.055, slatW);
  for (let i = 0; i < slats; i++) {
    const slat = new THREE.Mesh(slatGeo, woodMat);
    const z = -seatW / 2 + slatW / 2 + i * (slatW + gap);
    slat.position.set(0, seatH, z);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  }

  // Two matte-black steel leg frames
  const legFrameGeo = new THREE.BoxGeometry(0.055, seatH - 0.02, seatW - 0.08);
  const stretcherGeo = new THREE.BoxGeometry(length - 0.5, 0.035, 0.045);
  for (const x of [-length / 2 + 0.32, length / 2 - 0.32]) {
    const frame = new THREE.Mesh(legFrameGeo, metalMat);
    frame.position.set(x, (seatH - 0.02) / 2, 0);
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);
  }
  const stretcher = new THREE.Mesh(stretcherGeo, metalMat);
  stretcher.position.set(0, 0.14, 0);
  stretcher.castShadow = true;
  group.add(stretcher);

  return group;
}

/** Helper to build a framed artwork with sleek black frame, white matting & spotlight glow */
function createFramedArtwork(texture, size, frameMat, matBoardMat, spotGlowTex, metadata, index) {
  const group = new THREE.Group();
  const [artW, artH] = size;
  const matMargin = 0.17;
  const innerW = artW + matMargin * 2;
  const innerH = artH + matMargin * 2;
  const border = 0.068;
  const depth = 0.058;

  // Soft warm spotlight pool on the wall behind/above the frame
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(innerW * 1.95, innerH * 2.1),
    new THREE.MeshBasicMaterial({
      map: spotGlowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  glow.position.set(0, 0.42, -0.008);
  group.add(glow);

  // Subtle shadow drop plate
  const backShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(innerW + border * 2.2, innerH + border * 2.2),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  backShadow.position.set(0.03, -0.035, 0.002);
  group.add(backShadow);

  // Outer sleek black frame rails
  const frameBack = new THREE.Mesh(
    new THREE.BoxGeometry(innerW + border * 2, innerH + border * 2, depth),
    frameMat
  );
  frameBack.position.z = depth / 2;
  frameBack.castShadow = true;
  group.add(frameBack);

  // White matting board
  const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), matBoardMat);
  matBoard.position.z = depth + 0.004;
  group.add(matBoard);

  // Artwork canvas plane (click/raycast target)
  const artMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.58,
    metalness: 0.02,
  });
  const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(artW, artH), artMat);
  artMesh.position.z = depth + 0.009;
  artMesh.userData = {
    isArtwork: true,
    artworkIndex: index,
    title: metadata?.title || `Memory ${index + 1}`,
    date: metadata?.date || `Exhibit ${index + 1}`,
    caption: metadata?.caption || '',
  };
  group.add(artMesh);

  // Tiny sleek black wall caption plaque beside frame
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.014),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.7 })
  );
  plaque.position.set(innerW / 2 + 0.24, -innerH / 2 + 0.18, 0.01);
  group.add(plaque);

  return { group, artMesh };
}

/** Builds the entire minimalist modern museum gallery */
export async function buildMuseum(scene, onProgress) {
  const disposables = [];
  const colliders = []; // Array of { minX, maxX, minZ, maxZ }
  const artworkMeshes = [];
  const artworkSpots = []; // { mesh, worldPos, normal, meta }

  const track = (x) => {
    disposables.push(x);
    return x;
  };

  // Load textures
  const floorTex = track(createFloorTexture());
  const wallTex = track(createWallTexture('#eae6e0'));
  const darkWallTex = track(createWallTexture('#1f1f22'));
  const woodTex = track(createWoodTexture());
  const spotGlowTex = track(createSpotGlowTexture());
  const plaqueTex = track(createPlaqueTexture());
  const entranceSignTex = track(createEntranceSignTexture());

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.34,
      metalness: 0.06,
    })
  );
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const darkWallMat = track(
    new THREE.MeshStandardMaterial({
      map: darkWallTex,
      roughness: 0.78,
      metalness: 0.04,
    })
  );
  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a1a1d,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c1c1f,
      roughness: 0.65,
      metalness: 0.2,
    })
  );
  const frameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x151517,
      roughness: 0.42,
      metalness: 0.25,
    })
  );
  const matBoardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7f5f0,
      roughness: 0.9,
    })
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.56,
      metalness: 0.04,
    })
  );
  const metalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e1e21,
      roughness: 0.4,
      metalness: 0.65,
    })
  );
  const pedestalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf3f0eb,
      roughness: 0.68,
      metalness: 0.02,
    })
  );

  // Room dimensions
  const roomLength = HALL.zSouth - HALL.zNorth; // 36m
  const centerZ = (HALL.zSouth + HALL.zNorth) / 2; // -1.5m

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.width, roomLength), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  floor.receiveShadow = true;
  scene.add(floor);

  // Dark matte ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HALL.width, roomLength), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, HALL.height, centerZ);
  scene.add(ceiling);

  // Walls: Left, Right, Far (Proposal), Entrance (South)
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(roomLength, HALL.height), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-HALL.halfW, HALL.height / 2, centerZ);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(roomLength, HALL.height), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(HALL.halfW, HALL.height / 2, centerZ);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  const northWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL.width, HALL.height), wallMat);
  northWall.position.set(0, HALL.height / 2, HALL.zNorth);
  northWall.receiveShadow = true;
  scene.add(northWall);

  const southWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL.width, HALL.height), wallMat);
  southWall.rotation.y = Math.PI;
  southWall.position.set(0, HALL.height / 2, HALL.zSouth);
  southWall.receiveShadow = true;
  scene.add(southWall);

  // Baseboards along walls
  const bbH = 0.14;
  const sideBbGeo = new THREE.BoxGeometry(0.06, bbH, roomLength);
  for (const x of [-HALL.halfW + 0.03, HALL.halfW - 0.03]) {
    const bb = new THREE.Mesh(sideBbGeo, trimMat);
    bb.position.set(x, bbH / 2, centerZ);
    scene.add(bb);
  }
  const endBbGeo = new THREE.BoxGeometry(HALL.width, bbH, 0.06);
  for (const z of [HALL.zNorth + 0.03, HALL.zSouth - 0.03]) {
    const bb = new THREE.Mesh(endBbGeo, trimMat);
    bb.position.set(0, bbH / 2, z);
    scene.add(bb);
  }

  // Architectural Entrance Double Oak Doors (behind spawn)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(0, 0, HALL.zSouth - 0.08);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.25, 0.22), trimMat);
  doorFrame.position.set(0, 1.625, 0);
  doorGroup.add(doorFrame);
  for (const dx of [-0.74, 0.74]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 3.05, 0.12), woodMat);
    leaf.position.set(dx, 1.525, -0.08);
    doorGroup.add(leaf);
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.56, 12),
      track(new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.25, metalness: 0.85 }))
    );
    handle.position.set(dx > 0 ? dx - 0.55 : dx + 0.55, 1.32, -0.18);
    doorGroup.add(handle);
  }
  const entranceSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.65),
    track(new THREE.MeshStandardMaterial({ map: entranceSignTex, roughness: 0.6 }))
  );
  entranceSign.rotation.y = Math.PI;
  entranceSign.position.set(0, 3.85, -0.04);
  doorGroup.add(entranceSign);
  scene.add(doorGroup);

  // Ceiling lighting tracks & sleek spotlight canisters
  const railGeo = new THREE.BoxGeometry(0.09, 0.06, roomLength - 2);
  const canGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.2, 12);
  const bulbMat = track(new THREE.MeshBasicMaterial({ color: 0xfff3d8 }));
  const bulbGeo = new THREE.CircleGeometry(0.058, 12);

  for (const railX of [-4.2, 0, 4.2]) {
    const rail = new THREE.Mesh(railGeo, metalMat);
    rail.position.set(railX, HALL.height - 0.14, centerZ);
    scene.add(rail);

    const dropGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6);
    for (let z = HALL.zNorth + 3; z < HALL.zSouth - 1; z += 6) {
      const drop = new THREE.Mesh(dropGeo, metalMat);
      drop.position.set(railX, HALL.height - 0.07, z);
      scene.add(drop);
    }

    const stepZ = railX === 0 ? 5.2 : 4.2;
    for (let z = HALL.zNorth + 2.5; z < HALL.zSouth - 2; z += stepZ) {
      const can = new THREE.Mesh(canGeo, metalMat);
      can.position.set(railX, HALL.height - 0.28, z);
      if (railX < 0) can.rotation.z = -0.38;
      if (railX > 0) can.rotation.z = 0.38;
      if (railX === 0 && z < HALL.zNorth + 6) can.rotation.x = 0.42;
      scene.add(can);

      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.rotation.x = Math.PI / 2;
      bulb.position.y = -0.105;
      can.add(bulb);
    }
  }

  // Dark accent centerpiece partition wall near entrance (matching reference video!)
  const centerWallW = 4.6;
  const centerWallH = 4.35;
  const centerWallD = 0.36;
  const centerWallX = -2.25;
  const centerWallZ = 7.4;
  const centerWall = new THREE.Mesh(
    new THREE.BoxGeometry(centerWallW, centerWallH, centerWallD),
    darkWallMat
  );
  centerWall.position.set(centerWallX, centerWallH / 2, centerWallZ);
  centerWall.castShadow = true;
  centerWall.receiveShadow = true;
  scene.add(centerWall);
  colliders.push({
    minX: centerWallX - centerWallW / 2 - 0.35,
    maxX: centerWallX + centerWallW / 2 + 0.35,
    minZ: centerWallZ - centerWallD / 2 - 0.35,
    maxZ: centerWallZ + centerWallD / 2 + 0.35,
  });

  // White minimalist pedestal + angled dark dedication plaque ("For You") right in front of centerpiece wall
  const pedX = -1.95;
  const pedZ = 8.95;
  const pedGroup = new THREE.Group();
  pedGroup.position.set(pedX, 0, pedZ);
  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.78, 0.56), pedestalMat);
  pedBase.position.y = 0.39;
  pedBase.castShadow = true;
  pedBase.receiveShadow = true;
  pedGroup.add(pedBase);

  const plaqueMount = new THREE.Group();
  plaqueMount.position.set(0, 0.99, 0.04);
  plaqueMount.rotation.x = -0.34;
  const plaqueBacking = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.7, 0.04), trimMat);
  plaqueBacking.castShadow = true;
  plaqueMount.add(plaqueBacking);
  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.66),
    track(new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.42 }))
  );
  plaqueFace.position.z = 0.023;
  plaqueMount.add(plaqueFace);
  pedGroup.add(plaqueMount);
  scene.add(pedGroup);
  colliders.push({
    minX: pedX - 1.12,
    maxX: pedX + 1.12,
    minZ: pedZ - 0.55,
    maxZ: pedZ + 0.55,
  });

  // Subtle decorative minimalist gallery benches
  const midBench = createBench(2.4, woodMat, metalMat);
  midBench.position.set(2.8, 0, -2.5);
  midBench.rotation.y = Math.PI / 2;
  scene.add(midBench);
  colliders.push({ minX: 2.32, maxX: 3.28, minZ: -3.95, maxZ: -1.05 });

  // Bench right in front of the Proposal Finale Wall (exact visual match to video!)
  const proposalBench = createBench(3.1, woodMat, metalMat);
  proposalBench.position.set(0, 0, HALL.benchProposalZ);
  scene.add(proposalBench);
  colliders.push({
    minX: -1.8,
    maxX: 1.8,
    minZ: HALL.benchProposalZ - 0.52,
    maxZ: HALL.benchProposalZ + 0.52,
  });

  // Subtle architectural pillar pair near the transition to the finale sanctuary
  const pillarGeo = new THREE.BoxGeometry(0.45, HALL.height, 0.45);
  for (const px of [-HALL.halfW + 0.22, HALL.halfW - 0.22]) {
    const pillar = new THREE.Mesh(pillarGeo, wallMat);
    pillar.position.set(px, HALL.height / 2, -10.5);
    pillar.receiveShadow = true;
    scene.add(pillar);
  }

  // Load couple artwork textures (auto-discovered from prompt/ or public/artworks/)
  const artTextures = await loadArtworkTextures(onProgress);
  artTextures.forEach(track);

  // Fallback textured tile if somehow empty
  const fallbackTex = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f4eef0';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#df5b71';
    ctx.font = '600 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Our Memory', 256, 260);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return track(t);
  };

  const getTex = (idx) => {
    if (artTextures.length === 0) return fallbackTex();
    return artTextures[idx % artTextures.length];
  };

  // Curated placements for 10 framed artworks along the walls + hero dark accent wall
  const placements = [
    // 0: Hero artwork on the dark entrance centerpiece wall (facing +Z toward entrance)
    { pos: [centerWallX, 2.38, centerWallZ + centerWallD / 2 + 0.005], rotY: 0, size: [1.72, 1.72] },
    // 1..5: Left Gallery Wall (facing +X)
    { pos: [-HALL.halfW + 0.01, 2.25, 11.4], rotY: Math.PI / 2, size: [1.45, 1.45] },
    { pos: [-HALL.halfW + 0.01, 2.25, 4.6], rotY: Math.PI / 2, size: [1.55, 1.72] },
    { pos: [-HALL.halfW + 0.01, 2.25, -0.8], rotY: Math.PI / 2, size: [1.52, 1.52] },
    { pos: [-HALL.halfW + 0.01, 2.25, -6.2], rotY: Math.PI / 2, size: [1.55, 1.55] },
    { pos: [-HALL.halfW + 0.01, 2.25, -13.8], rotY: Math.PI / 2, size: [1.48, 1.48] },
    // 6..9: Right Gallery Wall (facing -X)
    { pos: [HALL.halfW - 0.01, 2.25, 9.8], rotY: -Math.PI / 2, size: [1.52, 1.52] },
    { pos: [HALL.halfW - 0.01, 2.25, 3.2], rotY: -Math.PI / 2, size: [1.58, 1.58] },
    { pos: [HALL.halfW - 0.01, 2.25, -2.5], rotY: -Math.PI / 2, size: [1.52, 1.52] },
    { pos: [HALL.halfW - 0.01, 2.25, -7.8], rotY: -Math.PI / 2, size: [1.52, 1.52] },
    // 10: Right sanctuary piece near proposal wall
    { pos: [HALL.halfW - 0.01, 2.25, -13.8], rotY: -Math.PI / 2, size: [1.48, 1.48] },
  ];

  placements.forEach((p, idx) => {
    const tex = getTex(idx);
    const meta = MUSEUM_CONFIG.artworks[idx % MUSEUM_CONFIG.artworks.length];
    const { group, artMesh } = createFramedArtwork(
      tex,
      p.size,
      frameMat,
      matBoardMat,
      spotGlowTex,
      meta,
      idx
    );
    group.position.set(p.pos[0], p.pos[1], p.pos[2]);
    group.rotation.y = p.rotY;
    scene.add(group);
    artworkMeshes.push(artMesh);

    const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rotY);
    artworkSpots.push({
      mesh: artMesh,
      pos: new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2]),
      normal,
      meta: artMesh.userData,
    });
  });

  // ───────────────── Large Interactive Proposal Finale Wall ─────────────────
  const proposalScreen = createProposalScreenTexture();
  track(proposalScreen.texture);

  const screenW = 6.5;
  const screenH = 3.65;
  const screenBorder = 0.16;
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 2.65, HALL.proposalWallZ);

  // Soft dramatic wall halo behind the finale frame
  const finaleGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW * 1.45, screenH * 1.55),
    track(
      new THREE.MeshBasicMaterial({
        map: spotGlowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    )
  );
  finaleGlow.position.set(0, 0.2, -0.02);
  screenGroup.add(finaleGlow);

  // Sleek thick black gallery bezel
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(screenW + screenBorder * 2, screenH + screenBorder * 2, 0.12),
    frameMat
  );
  bezel.position.z = 0.06;
  bezel.castShadow = true;
  screenGroup.add(bezel);

  // Crisp glowing screen display
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    track(
      new THREE.MeshStandardMaterial({
        map: proposalScreen.texture,
        emissiveMap: proposalScreen.texture,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.36,
        roughness: 0.35,
      })
    )
  );
  screenMesh.position.z = 0.126;
  screenGroup.add(screenMesh);
  scene.add(screenGroup);

  // ───────────────── Balanced Modern Museum Lighting ─────────────────
  const hemi = new THREE.HemisphereLight(0xfffcf7, 0x8e867c, 0.92);
  hemi.position.set(0, HALL.height, 0);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight(0xfff9f0, 0.38);
  scene.add(ambient);

  // Soft warm key directional light casting delicate gallery shadows
  const keyLight = new THREE.DirectionalLight(0xfff5e4, 0.72);
  keyLight.position.set(4.5, 9.5, 8.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 20;
  keyLight.shadow.camera.bottom = -22;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Gallery point pools down the hall for warm floor sheen & natural depth
  const poolPositions = [
    [0, 4.6, 10.5, 1.35],
    [-2.1, 4.6, 8.8, 1.0], // Highlight pedestal & centerpiece dark wall
    [0, 4.6, 2.0, 1.3],
    [0, 4.6, -6.5, 1.3],
    [0, 4.6, -15.4, 1.9], // Hero lighting for the proposal finale!
  ];
  poolPositions.forEach(([x, y, z, intensity]) => {
    const pt = new THREE.PointLight(0xfff1d8, intensity * 9, 17, 1.5);
    pt.position.set(x, y, z);
    scene.add(pt);
  });

  function dispose() {
    disposables.forEach((d) => {
      if (d && typeof d.dispose === 'function') d.dispose();
    });
  }

  return {
    colliders,
    artworkMeshes,
    artworkSpots,
    proposalScreen,
    screenWorldPos: new THREE.Vector3(0, 2.65, HALL.proposalWallZ + 0.13),
    dispose,
  };
}
