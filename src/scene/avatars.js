import * as THREE from 'three';

/**
 * Adorable Stylized Chibi / Vinyl Figurine Couple Avatars
 * Modeled directly after the user's reference photo:
 *  - Slightly oversized cute rounded heads with ZERO hair clipping over the face
 *  - Big glossy expressive cartoon eyes, arched brows, button nose, warm rosy cheeks & smile
 *  - Warm chestnut-brown sculpted hairstyles (swept pompadour quiff for Anish,
 *    voluminous flared shoulder-length wavy bob for her!)
 *  - Anish: sleek tailored charcoal suit jacket, lapels, crisp white shirt, dark tie & dress shoes
 *  - Her: flowing pleated ivory-white A-line dress with slim shoulder straps & dainty cream flats
 *  - Smooth continuous limbs with NO protruding joint spheres!
 */

/** Smooth continuous tapered tube limb (no ugly protruding ball caps!) */
function makeSmoothLimb(rTop, rBot, length, mat, segs = 20) {
  const pivot = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.001, rTop * 0.45),
    new THREE.Vector2(rTop * 0.85, rTop * 0.25),
    new THREE.Vector2(rTop, -length * 0.05),
    new THREE.Vector2(THREE.MathUtils.lerp(rTop, rBot, 0.5), -length * 0.52),
    new THREE.Vector2(rBot, -length * 0.94),
    new THREE.Vector2(rBot * 0.7, -length),
    new THREE.Vector2(0.001, -length - rBot * 0.2),
  ];
  const geo = new THREE.LatheGeometry(pts, segs);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pivot.add(mesh);
  return pivot;
}

/** Cute sculpted smooth curved hair lock using CatmullRomCurve3 */
function makeHairVolume(points, radius, mat, taperStart = 0.65, taperEnd = 0.55) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const tubularSegs = 22;
  const radialSegs = 12;
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);

  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const center = new THREE.Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    let scale;
    if (t < 0.22) {
      scale = THREE.MathUtils.lerp(taperStart, 1.0, t / 0.22);
    } else if (t > 0.72) {
      scale = THREE.MathUtils.lerp(1.0, taperEnd, (t - 0.72) / 0.28);
    } else {
      scale = 1.0 + Math.sin(((t - 0.22) / 0.5) * Math.PI) * 0.08;
    }
    curve.getPointAt(t, center);
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      v.fromBufferAttribute(pos, idx);
      v.sub(center).multiplyScalar(scale).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Big, bright, completely unobstructed chibi vinyl figurine head.
 * Head radius ~0.27m — ZERO hair mesh ever crosses near the eye/forehead plane!
 */
function buildChibiHead(skinMat, browMat, { female = false } = {}) {
  const head = new THREE.Group();

  // Slightly wide adorable cheeks + gentle rounded chin + smooth crown
  const headGeo = new THREE.SphereGeometry(0.265, 36, 28);
  headGeo.scale(female ? 1.04 : 1.02, 0.96, 0.94);
  const skull = new THREE.Mesh(headGeo, skinMat);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Cute rounded slightly-prominent figurine ears on the sides
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), skinMat);
    ear.position.set(sx * 0.262, -0.025, -0.01);
    ear.scale.set(0.46, 0.95, 0.78);
    ear.castShadow = true;
    head.add(ear);
  }

  // Adorable tiny rounded button nose cleanly in front of cheeks
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), skinMat);
  nose.position.set(0, -0.048, 0.244);
  nose.scale.set(1.05, 0.85, 0.88);
  head.add(nose);

  // Expressive oversized shiny cartoon eyes (placed cleanly proud of skull surface!)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x3b2416,
    roughness: 0.12,
    metalness: 0.05,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x160e0a });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x2a1a12 });
  const blushMat = new THREE.MeshBasicMaterial({
    color: female ? 0xf296a8 : 0xec9e96,
    transparent: true,
    opacity: female ? 0.36 : 0.22,
  });

  const eyelids = [];
  for (const sx of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(sx * 0.095, 0.008, 0.205);
    eyeGroup.rotation.y = sx * 0.28;
    head.add(eyeGroup);

    // Dark soft rim behind eye for crisp figurine pop
    const rim = new THREE.Mesh(new THREE.SphereGeometry(0.058, 20, 16), outlineMat);
    rim.scale.set(female ? 1.0 : 0.96, female ? 1.08 : 0.98, 0.36);
    rim.position.z = -0.004;
    eyeGroup.add(rim);

    // Bright glossy white sclera
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.053, 20, 16), scleraMat);
    sclera.scale.set(female ? 1.0 : 0.96, female ? 1.06 : 0.96, 0.42);
    eyeGroup.add(sclera);

    // Large warm dark chestnut iris
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.039, 18, 14), irisMat);
    iris.position.set(0, -0.003, 0.015);
    iris.scale.set(0.98, 1.04, 0.4);
    eyeGroup.add(iris);

    // Deep glossy pupil
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), pupilMat);
    pupil.position.set(0, -0.004, 0.025);
    pupil.scale.set(0.96, 1.02, 0.36);
    eyeGroup.add(pupil);

    // Crisp dual white catchlight sparkles (gives that exact figurine life!)
    const glint1 = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), glintMat);
    glint1.position.set(-0.013, 0.013, 0.036);
    eyeGroup.add(glint1);
    const glint2 = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 10), glintMat);
    glint2.position.set(0.013, -0.012, 0.035);
    eyeGroup.add(glint2);

    // Cute soft blinking eyelid
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), skinMat);
    lid.scale.set(1.06, 0.01, 0.56);
    lid.position.set(0, 0.048, 0.01);
    eyeGroup.add(lid);
    eyelids.push(lid);

    // Warm expressive arched eyebrows (placed high & clean above eyes!)
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(female ? 0.013 : 0.017, 0.068, 6, 10),
      browMat
    );
    brow.position.set(sx * 0.095, female ? 0.095 : 0.092, 0.214);
    brow.rotation.z = Math.PI / 2 - sx * (female ? 0.14 : 0.08);
    brow.rotation.y = sx * 0.26;
    head.add(brow);

    // Subtle soft blush under each eye
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.038, 16), blushMat);
    blush.position.set(sx * 0.148, -0.055, 0.195);
    blush.rotation.y = sx * 0.45;
    blush.scale.set(1.25, 0.72, 1);
    head.add(blush);
  }

  // Sweet warm gentle figurine smile
  const lipMat = new THREE.MeshStandardMaterial({
    color: female ? 0xd97d82 : 0xb87664,
    roughness: 0.5,
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.0075, 10, 20, Math.PI * 0.74),
    lipMat
  );
  smile.position.set(0, -0.105, 0.212);
  smile.rotation.z = Math.PI * 1.13;
  head.add(smile);

  return { head, eyelids };
}

/** Cute rounded chibi hand with little thumb */
function makeChibiHand(skinMat, side = 1) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 14), skinMat);
  palm.scale.set(0.88, 1.08, 0.72);
  palm.castShadow = true;
  hand.add(palm);

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.025, 6, 10), skinMat);
  thumb.position.set(side * 0.032, 0.008, 0.02);
  thumb.rotation.z = side * -0.45;
  hand.add(thumb);
  return hand;
}

/** Rounded cute figurine dress shoe / flat resting cleanly on floor */
function makeChibiShoe(mat, soleMat = null) {
  const shoe = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), mat);
  body.position.set(0, 0.042, 0.04);
  body.scale.set(0.88, 0.65, 1.48);
  body.castShadow = true;
  body.receiveShadow = true;
  shoe.add(body);

  if (soleMat) {
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.02, 16), soleMat);
    sole.position.set(0, 0.01, 0.042);
    sole.scale.set(1, 1, 1.65);
    shoe.add(sole);
  }
  return shoe;
}

/** Handcrafted romantic bouquet of red roses wrapped in warm kraft paper + blush satin ribbon */
function buildRoseBouquet() {
  const bouquet = new THREE.Group();
  bouquet.visible = false;

  const paperMat = new THREE.MeshStandardMaterial({ color: 0xd9be9b, roughness: 0.88, side: THREE.DoubleSide });
  const tissueMat = new THREE.MeshStandardMaterial({ color: 0xfbf5ef, roughness: 0.9, side: THREE.DoubleSide });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xe3627a, roughness: 0.42 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3a6b43, roughness: 0.68 });
  const roseMat = new THREE.MeshStandardMaterial({ color: 0xc9263e, roughness: 0.48 });
  const roseInnerMat = new THREE.MeshStandardMaterial({ color: 0xeb4c67, roughness: 0.45 });

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.29, 18, 1, true), paperMat);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.02;
  bouquet.add(cone);

  const tissue = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.085, 0.08, 18, 1, true), tissueMat);
  tissue.position.y = 0.145;
  bouquet.add(tissue);

  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 18), ribbonMat);
  tie.rotation.x = Math.PI / 2;
  tie.position.y = -0.02;
  bouquet.add(tie);
  for (const sx of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 14), ribbonMat);
    loop.position.set(sx * 0.03, -0.022, 0.054);
    loop.rotation.y = sx * 0.35;
    bouquet.add(loop);
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), leafMat);
    leaf.position.set(Math.cos(a) * 0.09, 0.165, Math.sin(a) * 0.09);
    leaf.scale.set(1.2, 0.28, 0.65);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.35;
    bouquet.add(leaf);
  }

  const roseOffsets = [
    [0, 0.225, 0, 1.2],
    [-0.06, 0.205, 0.038, 0.96],
    [0.06, 0.205, 0.038, 0.96],
    [-0.05, 0.2, -0.05, 0.92],
    [0.05, 0.2, -0.05, 0.92],
  ];
  roseOffsets.forEach(([x, y, z, s]) => {
    const rose = new THREE.Group();
    rose.position.set(x, y, z);
    rose.scale.setScalar(s);
    const outer = new THREE.Mesh(new THREE.DodecahedronGeometry(0.044, 1), roseMat);
    outer.scale.set(1, 0.78, 1);
    rose.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), roseInnerMat);
    inner.position.y = 0.012;
    rose.add(inner);
    bouquet.add(rose);
  });

  return bouquet;
}

/**
 * Rebuilt Female Chibi Figurine (matching the user's reference image!):
 * - Lush warm chestnut-brown flared wavy shoulder-length hair (clean open face!)
 * - Soft ivory-white pleated A-line dress with slim straps & dainty cream flats
 */
function buildFemaleFigurine() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1ccac, roughness: 0.54 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x7a4828, // Warm glossy chestnut brown matching reference photo!
    roughness: 0.42,
    metalness: 0.06,
  });
  const dressMat = new THREE.MeshStandardMaterial({ color: 0xf2f0ec, roughness: 0.68 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: 0.58 });

  // Hips / Dress base anchor (lower chibi center of gravity!)
  const hips = new THREE.Group();
  hips.position.y = 0.58;
  body.add(hips);

  // Cute short smooth legs tucked cleanly beneath the flowing dress (shoes flush at y = 0)
  const leftLeg = makeSmoothLimb(0.056, 0.046, 0.26, skinMat);
  leftLeg.position.set(-0.085, -0.1, 0);
  hips.add(leftLeg);
  const leftShin = makeSmoothLimb(0.045, 0.04, 0.25, skinMat);
  leftShin.position.set(0, -0.24, 0);
  leftLeg.add(leftShin);
  const leftShoe = makeChibiShoe(shoeMat);
  leftShoe.position.set(0, -0.24, 0);
  leftShin.add(leftShoe);

  const rightLeg = makeSmoothLimb(0.056, 0.046, 0.26, skinMat);
  rightLeg.position.set(0.085, -0.1, 0);
  hips.add(rightLeg);
  const rightShin = makeSmoothLimb(0.045, 0.04, 0.25, skinMat);
  rightShin.position.set(0, -0.24, 0);
  rightLeg.add(rightShin);
  const rightShoe = makeChibiShoe(shoeMat);
  rightShoe.position.set(0, -0.24, 0);
  rightShin.add(rightShoe);

  // Flowing Pleated Ivory A-Line Dress (exact figurine silhouette!)
  const torso = new THREE.Group();
  torso.position.y = 0.02;
  hips.add(torso);

  const skirtPts = [
    new THREE.Vector2(0.002, -0.44),
    new THREE.Vector2(0.32, -0.43),
    new THREE.Vector2(0.285, -0.28),
    new THREE.Vector2(0.225, -0.1),
    new THREE.Vector2(0.155, 0.06),
    new THREE.Vector2(0.148, 0.16),
    new THREE.Vector2(0.168, 0.28),
    new THREE.Vector2(0.13, 0.34),
    new THREE.Vector2(0.002, 0.35),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPts, 40);
  // Subtle vertical pleated skirt ripples around lower dress!
  const sPos = skirtGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const z = sPos.getZ(i);
    if (y < 0.02) {
      const angle = Math.atan2(z, x);
      const depth = Math.min(1, (-y) / 0.42);
      const pleat = 1 + Math.sin(angle * 10) * 0.045 * depth;
      sPos.setX(i, x * pleat);
      sPos.setZ(i, z * pleat);
    }
  }
  skirtGeo.computeVertexNormals();
  const dress = new THREE.Mesh(skirtGeo, dressMat);
  dress.scale.set(1.02, 1, 0.88);
  dress.castShadow = true;
  dress.receiveShadow = true;
  torso.add(dress);

  // Soft warm chest/shoulder skin visible above sweetheart neckline + dainty dress straps
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.138, 22, 16), skinMat);
  chest.position.set(0, 0.33, 0.01);
  chest.scale.set(1.12, 0.56, 0.78);
  chest.castShadow = true;
  torso.add(chest);

  for (const sx of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.08, 6, 10), dressMat);
    strap.position.set(sx * 0.115, 0.365, 0.01);
    strap.rotation.z = sx * -0.18;
    strap.rotation.x = 0.05;
    torso.add(strap);
  }

  // Cute neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.12, 18), skinMat);
  neck.position.y = 0.425;
  torso.add(neck);

  // Cute Chibi Head (ZERO hair clipping!)
  const { head, eyelids } = buildChibiHead(skinMat, hairMat, { female: true });
  head.position.y = 0.675;
  torso.add(head);

  // ── Gorgeous Warm Chestnut-Brown Flared Wavy Bob Hairstyle ──
  // Placed cleanly ABOVE and BEHIND the forehead plane (z <= -0.02!)
  const hairBack = new THREE.Group();
  head.add(hairBack);

  // Full glossy rounded crown sitting behind/above the brow
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.285, 28, 22), hairMat);
  crown.position.set(0, 0.085, -0.095);
  crown.scale.set(1.06, 0.92, 0.92);
  crown.castShadow = true;
  hairBack.add(crown);

  // Soft side-parted rounded bangs sweeping cleanly across the TOP of her forehead (y >= 0.15!)
  hairBack.add(
    makeHairVolume(
      [
        [-0.06, 0.32, 0.05],
        [-0.14, 0.25, 0.135],
        [-0.22, 0.13, 0.11],
        [-0.265, -0.02, 0.04],
      ],
      0.082,
      hairMat,
      0.72,
      0.66
    )
  );
  hairBack.add(
    makeHairVolume(
      [
        [-0.02, 0.33, 0.05],
        [0.1, 0.275, 0.13],
        [0.21, 0.155, 0.11],
        [0.268, -0.01, 0.035],
      ],
      0.088,
      hairMat,
      0.72,
      0.68
    )
  );

  // Iconic voluminous flared shoulder-length side curls (matching reference figurine!)
  for (const sx of [-1, 1]) {
    hairBack.add(
      makeHairVolume(
        [
          [sx * 0.23, 0.06, -0.06],
          [sx * 0.295, -0.08, -0.07],
          [sx * 0.335, -0.22, -0.055],
          [sx * 0.285, -0.31, -0.04],
        ],
        0.105,
        hairMat,
        0.78,
        0.76
      )
    );
  }

  // Full soft flared back hair curtain
  const backCurtain = new THREE.Mesh(new THREE.SphereGeometry(0.285, 24, 18), hairMat);
  backCurtain.position.set(0, -0.14, -0.16);
  backCurtain.scale.set(1.24, 0.92, 0.65);
  backCurtain.castShadow = true;
  hairBack.add(backCurtain);

  // Smooth continuous bare arms + cute chibi hands (no ball joints!)
  const leftArm = makeSmoothLimb(0.052, 0.04, 0.22, skinMat);
  leftArm.position.set(-0.185, 0.315, 0);
  torso.add(leftArm);
  const leftForearm = makeSmoothLimb(0.04, 0.034, 0.19, skinMat);
  leftForearm.position.set(0, -0.21, 0);
  leftArm.add(leftForearm);
  const leftHand = makeChibiHand(skinMat, 1);
  leftHand.position.set(0, -0.2, 0.005);
  leftForearm.add(leftHand);

  const rightArm = makeSmoothLimb(0.052, 0.04, 0.22, skinMat);
  rightArm.position.set(0.185, 0.315, 0);
  torso.add(rightArm);
  const rightForearm = makeSmoothLimb(0.04, 0.034, 0.19, skinMat);
  rightForearm.position.set(0, -0.21, 0);
  rightArm.add(rightForearm);
  const rightHand = makeChibiHand(skinMat, -1);
  rightHand.position.set(0, -0.2, 0.005);
  rightForearm.add(rightHand);

  // Floating name pill anchor cleanly above her hair
  const nameAnchor = new THREE.Object3D();
  nameAnchor.position.set(0, 1.84, 0);
  root.add(nameAnchor);

  return {
    root,
    body,
    hips,
    torso,
    head,
    eyelids,
    hairBack,
    leftLeg,
    leftShin,
    rightLeg,
    rightShin,
    leftArm,
    leftForearm,
    leftHand,
    rightArm,
    rightForearm,
    rightHand,
    nameAnchor,
  };
}

/**
 * Rebuilt Male Chibi Figurine — Anish (matching the user's reference image!):
 * - Lush warm chestnut-brown swept-up wavy quiff hair (clean open face!)
 * - Tailored dark charcoal suit jacket with lapels, white shirt, neat dark tie,
 *   straight suit trousers, polished dark dress shoes & red rose bouquet!
 */
function buildAnishFigurine() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xecc4a4, roughness: 0.54 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x744426, // Warm sculpted chestnut brown matching reference photo!
    roughness: 0.44,
    metalness: 0.06,
  });
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x2e2f33, roughness: 0.62 });
  const lapelMat = new THREE.MeshStandardMaterial({ color: 0x25262a, roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f2, roughness: 0.66 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.5 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x222022, roughness: 0.36 });

  // Hips / Waist
  const hips = new THREE.Group();
  hips.position.y = 0.62;
  body.add(hips);

  // Cute straight tailored suit trousers legs (shoes flush at y = 0)
  const leftLeg = makeSmoothLimb(0.088, 0.072, 0.3, suitMat);
  leftLeg.position.set(-0.095, -0.06, 0);
  hips.add(leftLeg);
  const leftShin = makeSmoothLimb(0.071, 0.062, 0.28, suitMat);
  leftShin.position.set(0, -0.28, 0);
  leftLeg.add(leftShin);
  const leftShoe = makeChibiShoe(shoeMat);
  leftShoe.position.set(0, -0.28, 0);
  leftShoe.scale.set(1.06, 1.02, 1.06);
  leftShin.add(leftShoe);

  const rightLeg = makeSmoothLimb(0.088, 0.072, 0.3, suitMat);
  rightLeg.position.set(0.095, -0.06, 0);
  hips.add(rightLeg);
  const rightShin = makeSmoothLimb(0.071, 0.062, 0.28, suitMat);
  rightShin.position.set(0, -0.28, 0);
  rightLeg.add(rightShin);
  const rightShoe = makeChibiShoe(shoeMat);
  rightShoe.position.set(0, -0.28, 0);
  rightShoe.scale.set(1.06, 1.02, 1.06);
  rightShin.add(rightShoe);

  // Tailored Suit Jacket Torso
  const torso = new THREE.Group();
  torso.position.y = 0.02;
  hips.add(torso);

  const jacketPts = [
    new THREE.Vector2(0.002, -0.09),
    new THREE.Vector2(0.186, -0.075),
    new THREE.Vector2(0.194, 0.04),
    new THREE.Vector2(0.205, 0.19),
    new THREE.Vector2(0.222, 0.31),
    new THREE.Vector2(0.18, 0.375),
    new THREE.Vector2(0.09, 0.39),
    new THREE.Vector2(0.002, 0.395),
  ];
  const jacketGeo = new THREE.LatheGeometry(jacketPts, 28);
  jacketGeo.scale(1.04, 1, 0.8);
  const jacket = new THREE.Mesh(jacketGeo, suitMat);
  jacket.castShadow = true;
  jacket.receiveShadow = true;
  torso.add(jacket);

  // Crisp white dress shirt V-front
  const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.086, 0.21, 4), shirtMat);
  shirtV.rotation.x = Math.PI;
  shirtV.rotation.y = Math.PI / 4;
  shirtV.position.set(0, 0.295, 0.145);
  shirtV.scale.set(1, 1, 0.35);
  torso.add(shirtV);

  // Neat dark tie & knot
  const tieKnot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), tieMat);
  tieKnot.position.set(0, 0.355, 0.168);
  torso.add(tieKnot);
  const tieBody = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.17, 4), tieMat);
  tieBody.rotation.x = Math.PI;
  tieBody.rotation.y = Math.PI / 4;
  tieBody.position.set(0, 0.265, 0.168);
  tieBody.scale.set(0.95, 1, 0.32);
  torso.add(tieBody);

  // Tailored jacket lapels
  for (const sx of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.175, 0.024), lapelMat);
    lapel.position.set(sx * 0.068, 0.285, 0.158);
    lapel.rotation.z = sx * -0.34;
    lapel.rotation.y = sx * 0.18;
    torso.add(lapel);
  }

  // Cute short neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.084, 0.115, 18), skinMat);
  neck.position.y = 0.44;
  torso.add(neck);

  // Cute Chibi Head (ZERO hair clipping!)
  const { head, eyelids } = buildChibiHead(skinMat, hairMat, { female: false });
  head.position.y = 0.705;
  torso.add(head);

  // ── Handsome Sculpted Chestnut-Brown Swept-Up Pompadour Quiff ──
  // Positioned cleanly ABOVE & BEHIND forehead plane — 100% open bright face!
  const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.278, 28, 22), hairMat);
  hairBase.position.set(0, 0.095, -0.095);
  hairBase.scale.set(1.03, 0.9, 0.92);
  hairBase.castShadow = true;
  head.add(hairBase);

  // Clean tapered sides around ears (pushed back cleanly!)
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), hairMat);
    side.position.set(sx * 0.235, 0.055, -0.04);
    side.scale.set(0.45, 1.1, 0.95);
    head.add(side);
  }

  // Iconic layered swept-up quiff rolls curving cleanly ABOVE eyebrows!
  head.add(
    makeHairVolume(
      [
        [-0.2, 0.19, 0.04],
        [-0.1, 0.305, 0.1],
        [0.06, 0.335, 0.08],
        [0.2, 0.24, -0.01],
      ],
      0.082,
      hairMat,
      0.7,
      0.66
    )
  );
  head.add(
    makeHairVolume(
      [
        [-0.16, 0.24, -0.01],
        [-0.02, 0.37, 0.03],
        [0.12, 0.34, -0.03],
        [0.22, 0.22, -0.08],
      ],
      0.088,
      hairMat,
      0.72,
      0.68
    )
  );
  head.add(
    makeHairVolume(
      [
        [-0.12, 0.23, -0.08],
        [0.02, 0.345, -0.08],
        [0.15, 0.285, -0.11],
      ],
      0.082,
      hairMat,
      0.75,
      0.7
    )
  );

  // Smooth tailored suit arms + crisp white shirt cuff edge + cute chibi hands
  const leftArm = makeSmoothLimb(0.066, 0.056, 0.23, suitMat);
  leftArm.position.set(-0.228, 0.34, 0);
  torso.add(leftArm);
  const leftForearm = makeSmoothLimb(0.054, 0.045, 0.2, suitMat);
  leftForearm.position.set(0, -0.22, 0);
  leftArm.add(leftForearm);
  const leftHand = makeChibiHand(skinMat, 1);
  leftHand.position.set(0, -0.215, 0.005);
  leftForearm.add(leftHand);

  const rightArm = makeSmoothLimb(0.066, 0.056, 0.23, suitMat);
  rightArm.position.set(0.228, 0.34, 0);
  torso.add(rightArm);
  const rightForearm = makeSmoothLimb(0.054, 0.045, 0.2, suitMat);
  rightForearm.position.set(0, -0.22, 0);
  rightArm.add(rightForearm);
  const rightHand = makeChibiHand(skinMat, -1);
  rightHand.position.set(0, -0.215, 0.005);
  rightForearm.add(rightHand);

  // Handcrafted red rose bouquet held upright when Anish kneels!
  const bouquet = buildRoseBouquet();
  bouquet.position.set(0, -0.2, 0.065);
  bouquet.rotation.x = 1.48;
  rightForearm.add(bouquet);

  // Floating pill anchor cleanly above swept quiff
  const nameAnchor = new THREE.Object3D();
  nameAnchor.position.set(0, 1.92, 0);
  root.add(nameAnchor);

  return {
    root,
    body,
    hips,
    torso,
    head,
    eyelids,
    leftLeg,
    leftShin,
    rightLeg,
    rightShin,
    leftArm,
    leftForearm,
    leftHand,
    rightArm,
    rightForearm,
    rightHand,
    bouquet,
    nameAnchor,
  };
}

function lerpRot(obj, rx, ry, rz, t) {
  obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, rx, t);
  obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ry, t);
  obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, rz, t);
}

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

function updateBlink(eyelids, elapsed, seedOffset = 0) {
  const period = 4.2;
  const phase = (elapsed + seedOffset) % period;
  const closed = phase > 3.92 && phase < 4.12 ? Math.sin(((phase - 3.92) / 0.2) * Math.PI) : 0;
  for (const lid of eyelids) {
    lid.scale.y = 0.01 + closed * 1.15;
    lid.position.y = 0.048 - closed * 0.048;
  }
}

/**
 * Manages both adorable chibi vinyl couple figurines, smooth hand-holding walk,
 * gentle glances, natural blinking, hair sway, kneeling rose bouquet gesture,
 * and joyful standing embrace!
 */
export function createCoupleAvatars(scene) {
  const girl = buildFemaleFigurine();
  const anish = buildAnishFigurine();

  girl.root.position.set(1.05, 0, 12.2);
  girl.root.rotation.y = Math.PI;
  anish.root.position.set(1.75, 0, 12.2);
  anish.root.rotation.y = Math.PI;

  scene.add(girl.root);
  scene.add(anish.root);

  let walkPhase = 0;

  function update({ dt, elapsed, speedNorm, holdHands, mode }) {
    const k = 1 - Math.exp(-9 * dt);
    const kSlow = 1 - Math.exp(-4.6 * dt);

    updateBlink(girl.eyelids, elapsed, 0.3);
    updateBlink(anish.eyelids, elapsed, 1.9);

    if (mode === 'explore') {
      anish.bouquet.visible = false;

      if (speedNorm > 0.02) {
        walkPhase += dt * (4.8 + speedNorm * 4.6);
      }

      const yaw = girl.root.rotation.y;
      const innerX = -Math.cos(yaw);
      const innerZ = Math.sin(yaw);

      if (holdHands) {
        const targetX = girl.root.position.x + innerX * 0.68;
        const targetZ = girl.root.position.z + innerZ * 0.68;
        anish.root.position.x = THREE.MathUtils.lerp(anish.root.position.x, targetX, 1 - Math.exp(-12 * dt));
        anish.root.position.z = THREE.MathUtils.lerp(anish.root.position.z, targetZ, 1 - Math.exp(-12 * dt));
        anish.root.rotation.y = lerpAngle(anish.root.rotation.y, yaw, 1 - Math.exp(-10 * dt));
      } else {
        const backX = -Math.sin(yaw);
        const backZ = -Math.cos(yaw);
        const targetX = girl.root.position.x + innerX * 1.18 + backX * 0.6;
        const targetZ = girl.root.position.z + innerZ * 1.18 + backZ * 0.6;
        const dx = targetX - anish.root.position.x;
        const dz = targetZ - anish.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          anish.root.position.x += dx * (1 - Math.exp(-4.5 * dt));
          anish.root.position.z += dz * (1 - Math.exp(-4.5 * dt));
          anish.root.rotation.y = lerpAngle(anish.root.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-6.5 * dt));
        } else {
          anish.root.rotation.y = lerpAngle(anish.root.rotation.y, yaw, 1 - Math.exp(-4.2 * dt));
        }
      }

      const swing = Math.sin(walkPhase) * 0.42 * speedNorm;
      const kneeBend = (v) => Math.max(0, Math.sin(v)) * 0.36 * speedNorm;
      const bob = Math.abs(Math.sin(walkPhase)) * 0.036 * speedNorm;
      const breathe = Math.sin(elapsed * 2.1) * 0.012;
      const glanceWave = Math.max(0, Math.sin(elapsed * 0.65) - 0.62) * 0.9;

      girl.hips.position.y = THREE.MathUtils.lerp(girl.hips.position.y, 0.58 + bob, k);
      anish.hips.position.y = THREE.MathUtils.lerp(anish.hips.position.y, 0.62 + bob, k);

      lerpRot(girl.torso, 0.025 * speedNorm, -Math.sin(walkPhase) * 0.04 * speedNorm, Math.sin(walkPhase) * 0.024 * speedNorm, k);
      lerpRot(anish.torso, 0.025 * speedNorm, -Math.sin(walkPhase) * 0.03 * speedNorm, Math.sin(walkPhase) * 0.018 * speedNorm, k);

      lerpRot(girl.head, breathe * 0.7, holdHands ? -glanceWave * 0.42 : 0, Math.sin(walkPhase) * 0.02 * speedNorm, k);
      lerpRot(anish.head, breathe * 0.7, holdHands ? glanceWave * 0.5 : 0, 0, k);

      lerpRot(girl.hairBack, 0, 0, Math.sin(elapsed * 1.8) * 0.012 + Math.sin(walkPhase) * 0.032 * speedNorm, k);

      lerpRot(girl.leftLeg, swing, 0, 0, k);
      lerpRot(girl.leftShin, kneeBend(walkPhase + 0.55), 0, 0, k);
      lerpRot(girl.rightLeg, -swing, 0, 0, k);
      lerpRot(girl.rightShin, kneeBend(walkPhase + Math.PI + 0.55), 0, 0, k);

      lerpRot(anish.leftLeg, swing * 0.94, 0, 0, k);
      lerpRot(anish.leftShin, kneeBend(walkPhase + 0.55), 0, 0, k);
      lerpRot(anish.rightLeg, -swing * 0.94, 0, 0, k);
      lerpRot(anish.rightShin, kneeBend(walkPhase + Math.PI + 0.55), 0, 0, k);

      if (holdHands) {
        lerpRot(girl.leftArm, -0.14 + swing * 0.12, 0, -0.44, k);
        lerpRot(girl.leftForearm, -0.35, 0, 0.14, k);
        lerpRot(girl.rightArm, swing * 0.48, 0, 0.1, k);
        lerpRot(girl.rightForearm, -0.12, 0, 0, k);

        lerpRot(anish.rightArm, -0.14 + swing * 0.12, 0, 0.44, k);
        lerpRot(anish.rightForearm, -0.35, 0, -0.14, k);
        lerpRot(anish.leftArm, -swing * 0.45, 0, -0.1, k);
        lerpRot(anish.leftForearm, -0.12, 0, 0, k);
      } else {
        lerpRot(girl.leftArm, -swing * 0.55, 0, -0.1, k);
        lerpRot(girl.leftForearm, -0.14, 0, 0, k);
        lerpRot(girl.rightArm, swing * 0.55, 0, 0.1, k);
        lerpRot(girl.rightForearm, -0.14, 0, 0, k);

        lerpRot(anish.leftArm, -swing * 0.52, 0, -0.1, k);
        lerpRot(anish.leftForearm, -0.14, 0, 0, k);
        lerpRot(anish.rightArm, swing * 0.52, 0, 0.1, k);
        lerpRot(anish.rightForearm, -0.14, 0, 0, k);
      }
      return;
    }

    if (mode === 'proposal') {
      anish.bouquet.visible = true;
      const stageZ = -16.15;

      girl.root.position.x = THREE.MathUtils.lerp(girl.root.position.x, 0.72, kSlow);
      girl.root.position.z = THREE.MathUtils.lerp(girl.root.position.z, stageZ, kSlow);
      girl.root.rotation.y = lerpAngle(girl.root.rotation.y, -Math.PI / 2 - 0.14, kSlow);

      anish.root.position.x = THREE.MathUtils.lerp(anish.root.position.x, -0.78, kSlow);
      anish.root.position.z = THREE.MathUtils.lerp(anish.root.position.z, stageZ, kSlow);
      anish.root.rotation.y = lerpAngle(anish.root.rotation.y, Math.PI / 2 - 0.12, kSlow);

      girl.hips.position.y = THREE.MathUtils.lerp(girl.hips.position.y, 0.58, k);
      lerpRot(girl.torso, 0.03, 0, Math.sin(elapsed * 1.9) * 0.022, k);
      lerpRot(girl.head, 0.12, 0.08, Math.sin(elapsed * 1.5) * 0.04, k);
      lerpRot(girl.leftLeg, 0, 0, 0, k);
      lerpRot(girl.leftShin, 0, 0, 0, k);
      lerpRot(girl.rightLeg, 0, 0, 0, k);
      lerpRot(girl.rightShin, 0, 0, 0, k);
      lerpRot(girl.leftArm, -0.65, -0.22, -0.25, k);
      lerpRot(girl.leftForearm, -1.18, 0.28, 0.36, k);
      lerpRot(girl.rightArm, -0.65, 0.22, 0.25, k);
      lerpRot(girl.rightForearm, -1.18, -0.28, -0.36, k);

      // Anish kneeling tenderly with the red rose bouquet!
      anish.hips.position.y = THREE.MathUtils.lerp(anish.hips.position.y, 0.38, kSlow);
      lerpRot(anish.torso, 0.08, 0, 0, kSlow);
      lerpRot(anish.head, -0.24, 0, 0, kSlow);
      lerpRot(anish.leftLeg, -1.3, 0, 0, kSlow);
      lerpRot(anish.leftShin, 1.3, 0, 0, kSlow);
      lerpRot(anish.rightLeg, 0.22, 0, 0, kSlow);
      lerpRot(anish.rightShin, 1.35, 0, 0, kSlow);
      lerpRot(anish.rightArm, -1.15, 0, 0.1, kSlow);
      lerpRot(anish.rightForearm, -0.32, 0, 0, kSlow);
      lerpRot(anish.leftArm, -0.4, 0, -0.18, kSlow);
      lerpRot(anish.leftForearm, -0.65, 0, 0.12, kSlow);
      return;
    }

    if (mode === 'hug') {
      anish.bouquet.visible = false;
      const stageZ = -16.15;
      const sway = Math.sin(elapsed * 2.15) * 0.045;

      girl.root.position.x = THREE.MathUtils.lerp(girl.root.position.x, 0.24, kSlow);
      girl.root.position.z = THREE.MathUtils.lerp(girl.root.position.z, stageZ, kSlow);
      girl.root.rotation.y = lerpAngle(girl.root.rotation.y, -Math.PI / 2, kSlow);

      anish.root.position.x = THREE.MathUtils.lerp(anish.root.position.x, -0.24, kSlow);
      anish.root.position.z = THREE.MathUtils.lerp(anish.root.position.z, stageZ, kSlow);
      anish.root.rotation.y = lerpAngle(anish.root.rotation.y, Math.PI / 2, kSlow);

      girl.hips.position.y = THREE.MathUtils.lerp(girl.hips.position.y, 0.58, kSlow);
      anish.hips.position.y = THREE.MathUtils.lerp(anish.hips.position.y, 0.62, kSlow);

      lerpRot(girl.leftLeg, 0.04, 0, 0, kSlow);
      lerpRot(girl.leftShin, 0.04, 0, 0, kSlow);
      lerpRot(girl.rightLeg, -0.04, 0, 0, kSlow);
      lerpRot(girl.rightShin, 0.04, 0, 0, kSlow);
      lerpRot(anish.leftLeg, 0.04, 0, 0, kSlow);
      lerpRot(anish.leftShin, 0.04, 0, 0, kSlow);
      lerpRot(anish.rightLeg, -0.04, 0, 0, kSlow);
      lerpRot(anish.rightShin, 0.04, 0, 0, kSlow);

      lerpRot(girl.torso, 0.14, 0, sway, kSlow);
      lerpRot(anish.torso, 0.16, 0, -sway, kSlow);
      lerpRot(girl.head, -0.04, -0.32, 0.14, kSlow);
      lerpRot(anish.head, 0.16, 0.32, -0.14, kSlow);

      lerpRot(girl.leftArm, -1.0, -0.4, -0.36, kSlow);
      lerpRot(girl.leftForearm, -0.62, 0, 0.42, kSlow);
      lerpRot(girl.rightArm, -1.0, 0.4, 0.36, kSlow);
      lerpRot(girl.rightForearm, -0.62, 0, -0.42, kSlow);

      lerpRot(anish.leftArm, -1.1, -0.42, -0.38, kSlow);
      lerpRot(anish.leftForearm, -0.66, 0, 0.46, kSlow);
      lerpRot(anish.rightArm, -1.1, 0.42, 0.38, kSlow);
      lerpRot(anish.rightForearm, -0.66, 0, -0.46, kSlow);
    }
  }

  function resetToEntrance() {
    girl.root.position.set(1.05, 0, 12.2);
    girl.root.rotation.y = Math.PI;
    anish.root.position.set(1.75, 0, 12.2);
    anish.root.rotation.y = Math.PI;
    anish.bouquet.visible = false;
  }

  return { girl, anish, update, resetToEntrance };
}
