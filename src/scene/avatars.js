import * as THREE from 'three';

/** Smooth organic tapered limb built with LatheGeometry so joints blend softly */
function makeSculptedLimb(rTop, rMid, rBot, length, mat, segs = 16) {
  const pivot = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.002, 0),
    new THREE.Vector2(rTop, -length * 0.04),
    new THREE.Vector2(rTop * 0.96, -length * 0.18),
    new THREE.Vector2(rMid, -length * 0.52),
    new THREE.Vector2(rBot * 1.02, -length * 0.86),
    new THREE.Vector2(rBot, -length * 0.97),
    new THREE.Vector2(0.002, -length),
  ];
  const geo = new THREE.LatheGeometry(pts, segs);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pivot.add(mesh);

  // Soft shoulder/knee cap sphere so bends never show seams
  const cap = new THREE.Mesh(new THREE.SphereGeometry(rTop * 0.95, 14, 12), mat);
  cap.castShadow = true;
  pivot.add(cap);
  return pivot;
}

/** Smooth curved hair strand built along a CatmullRomCurve3 */
function makeHairLock(points, radius, mat, taper = 0.45) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const tubularSegs = 20;
  const radialSegs = 9;
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);

  // Gently taper tip thickness for realistic flowing locks
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const center = new THREE.Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const scale = t < 0.25 ? 0.85 + t * 0.6 : 1 - Math.pow((t - 0.25) / 0.75, 1.4) * (1 - taper);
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

/** Sculpted oval head with soft cheeks, chin, ears, expressive blinking eyes, brows, nose & smile */
function buildSculptedHead(skinMat, hairMat, { female = false } = {}) {
  const head = new THREE.Group();

  // Organic egg-oval jawline profile (tapered chin, rounded cheeks & forehead)
  const headPts = [
    new THREE.Vector2(0.002, -0.155), // soft chin tip
    new THREE.Vector2(0.052, -0.145),
    new THREE.Vector2(0.095, -0.118), // jawline
    new THREE.Vector2(0.134, -0.068), // lower cheeks
    new THREE.Vector2(0.152, -0.012), // full cheeks
    new THREE.Vector2(0.156, 0.048),  // temples
    new THREE.Vector2(0.146, 0.112),  // forehead
    new THREE.Vector2(0.114, 0.158),  // upper crown
    new THREE.Vector2(0.06, 0.184),
    new THREE.Vector2(0.002, 0.19),
  ];
  const skullGeo = new THREE.LatheGeometry(headPts, 28);
  skullGeo.scale(female ? 0.94 : 0.97, 1.0, 0.95);
  const skull = new THREE.Mesh(skullGeo, skinMat);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  // Cute sculpted ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), skinMat);
    ear.position.set(sx * (female ? 0.142 : 0.148), -0.006, -0.012);
    ear.scale.set(0.45, 1.15, 0.8);
    head.add(ear);
  }

  // Soft sculpted little nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), skinMat);
  nose.position.set(0, -0.022, 0.149);
  nose.scale.set(0.88, 1.05, 0.95);
  head.add(nose);

  // Expressive multi-layered eyes with animated eyelids for natural blinking!
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: female ? 0x3b241c : 0x2d1d17,
    roughness: 0.15,
    metalness: 0.08,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x110c0a });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x211613, roughness: 0.55 });
  const blushMat = new THREE.MeshBasicMaterial({
    color: female ? 0xf295a8 : 0xeaa0a0,
    transparent: true,
    opacity: female ? 0.44 : 0.24,
  });

  const eyelids = [];
  for (const sx of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(sx * 0.056, 0.016, 0.132);
    eyeGroup.rotation.y = sx * 0.22;
    head.add(eyeGroup);

    // Subtle white sclera curve
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 14), scleraMat);
    sclera.scale.set(1.06, female ? 1.02 : 0.88, 0.55);
    eyeGroup.add(sclera);

    // Warm dark iris
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 14, 12), irisMat);
    iris.position.set(0, -0.001, 0.011);
    iris.scale.set(0.98, 1.06, 0.45);
    eyeGroup.add(iris);

    // Deep pupil
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 12, 10), pupilMat);
    pupil.position.set(0, -0.001, 0.017);
    pupil.scale.set(1, 1, 0.35);
    eyeGroup.add(pupil);

    // Crisp dual glossy catchlights
    const glint1 = new THREE.Mesh(new THREE.CircleGeometry(0.0046, 10), glintMat);
    glint1.position.set(-0.0055, 0.006, 0.022);
    eyeGroup.add(glint1);
    const glint2 = new THREE.Mesh(new THREE.CircleGeometry(0.0024, 8), glintMat);
    glint2.position.set(0.006, -0.005, 0.0215);
    eyeGroup.add(glint2);

    // Upper curved lash / eyeliner accent
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, female ? 0.0048 : 0.0036, 8, 18, Math.PI * 0.92),
      lashMat
    );
    lash.position.set(0, 0.003, 0.01);
    lash.rotation.z = Math.PI * 0.04;
    eyeGroup.add(lash);

    // Animated eyelid shell for blinking
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.0295, 14, 10), skinMat);
    lid.scale.set(1.1, 0.01, 0.65);
    lid.position.set(0, 0.02, 0.003);
    eyeGroup.add(lid);
    eyelids.push(lid);

    // Soft sculpted eyebrow
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(female ? 0.0046 : 0.0065, 0.036, 4, 8),
      hairMat
    );
    brow.position.set(sx * 0.056, female ? 0.064 : 0.06, 0.136);
    brow.rotation.z = Math.PI / 2 - sx * (female ? 0.16 : 0.08);
    brow.rotation.y = sx * 0.24;
    head.add(brow);

    // Rosy cheek blush
    const blush = new THREE.Mesh(new THREE.CircleGeometry(female ? 0.028 : 0.023, 14), blushMat);
    blush.position.set(sx * 0.086, -0.028, 0.123);
    blush.rotation.y = sx * 0.42;
    blush.scale.set(1.25, 0.72, 1);
    head.add(blush);
  }

  // Sweet warm smile (soft coral/rose lips)
  const lipMat = new THREE.MeshStandardMaterial({
    color: female ? 0xd9737e : 0xc07268,
    roughness: 0.48,
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(female ? 0.027 : 0.03, female ? 0.0052 : 0.0046, 8, 18, Math.PI * 0.76),
    lipMat
  );
  smile.position.set(0, -0.066, 0.128);
  smile.rotation.z = Math.PI * 1.12;
  head.add(smile);

  return { head, eyelids };
}

/** Sculpted sneaker / derby shoe resting flat at y=0 in local space */
function makeSculptedShoe(upperMat, soleMat, accentMat = null) {
  const shoe = new THREE.Group();
  // Sole platform
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.028, 0.215), soleMat);
  sole.position.set(0, 0.014, 0.042);
  sole.castShadow = true;
  sole.receiveShadow = true;
  shoe.add(sole);

  // Rounded toe cap sole
  const toeSole = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.028, 14), soleMat);
  toeSole.position.set(0, 0.014, 0.145);
  toeSole.castShadow = true;
  shoe.add(toeSole);

  // Sculpted shoe upper
  const upper = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), upperMat);
  upper.position.set(0, 0.045, 0.04);
  upper.scale.set(0.92, 0.74, 1.92);
  upper.castShadow = true;
  shoe.add(upper);

  // Heel collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.055, 14), upperMat);
  collar.position.set(0, 0.062, -0.018);
  collar.castShadow = true;
  shoe.add(collar);

  if (accentMat) {
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.065), accentMat);
    lace.position.set(0, 0.075, 0.062);
    lace.rotation.x = 0.28;
    shoe.add(lace);
  }
  return shoe;
}

/** Realistic stylized hand with palm + subtle thumb */
function makeSculptedHand(skinMat, side = 1) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
  palm.scale.set(0.84, 1.18, 0.62);
  palm.castShadow = true;
  hand.add(palm);

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.024, 4, 8), skinMat);
  thumb.position.set(side * 0.025, 0.008, 0.016);
  thumb.rotation.z = side * -0.52;
  hand.add(thumb);
  return hand;
}

/**
 * Handcrafted romantic bouquet of red roses wrapped in warm kraft paper
 * with blush satin ribbon — held by Anees when asking "Will you be my girlfriend?"
 */
function buildRoseBouquet() {
  const bouquet = new THREE.Group();
  bouquet.visible = false;

  const paperMat = new THREE.MeshStandardMaterial({ color: 0xd9be9b, roughness: 0.88, side: THREE.DoubleSide });
  const tissueMat = new THREE.MeshStandardMaterial({ color: 0xfbf5ef, roughness: 0.9, side: THREE.DoubleSide });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xe3627a, roughness: 0.42, metalness: 0.08 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3a6b43, roughness: 0.68 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f5a36, roughness: 0.72 });
  const roseMat = new THREE.MeshStandardMaterial({ color: 0xc9263e, roughness: 0.5 });
  const roseInnerMat = new THREE.MeshStandardMaterial({ color: 0xe84862, roughness: 0.46 });

  // Wrapped kraft paper cone
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.28, 16, 1, true), paperMat);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.02;
  cone.castShadow = true;
  bouquet.add(cone);

  // Inner soft cream tissue cuff
  const tissue = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.078, 0.085, 16, 1, true), tissueMat);
  tissue.position.y = 0.14;
  bouquet.add(tissue);

  // Satin ribbon tie & bow loops
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 8, 18), ribbonMat);
  tie.rotation.x = Math.PI / 2;
  tie.position.y = -0.02;
  bouquet.add(tie);
  for (const sx of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 14), ribbonMat);
    loop.position.set(sx * 0.028, -0.022, 0.052);
    loop.rotation.y = sx * 0.35;
    bouquet.add(loop);
  }

  // Green stems extending below cone
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.1, 10), stemMat);
  stem.position.y = -0.11;
  bouquet.add(stem);

  // Nestled rose leaves
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), leafMat);
    leaf.position.set(Math.cos(a) * 0.085, 0.16, Math.sin(a) * 0.085);
    leaf.scale.set(1.2, 0.28, 0.65);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.35;
    bouquet.add(leaf);
  }

  // 5 Lush sculpted red roses on top!
  const roseOffsets = [
    [0, 0.215, 0, 1.15],
    [-0.058, 0.195, 0.036, 0.94],
    [0.058, 0.195, 0.036, 0.94],
    [-0.048, 0.192, -0.048, 0.9],
    [0.048, 0.192, -0.048, 0.9],
  ];
  roseOffsets.forEach(([x, y, z, s]) => {
    const rose = new THREE.Group();
    rose.position.set(x, y, z);
    rose.scale.setScalar(s);
    const outer = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 1), roseMat);
    outer.scale.set(1, 0.78, 1);
    outer.castShadow = true;
    rose.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), roseInnerMat);
    inner.position.y = 0.012;
    rose.add(inner);
    bouquet.add(rose);
  });

  return bouquet;
}

/**
 * Rebuilt high-detail Female Avatar (no name displayed anywhere).
 * Soft cream knit sweater, gold pendant necklace, tailored high-waisted olive trousers,
 * belt with brass buckle, white platform sneakers, glossy layered wavy espresso hair + pearl clip.
 */
function buildFemaleAvatar() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c8af, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x241612,
    roughness: 0.36,
    metalness: 0.12,
  });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.82 });
  const innerTopMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x586649, roughness: 0.76 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x4b3123, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b36c, metalness: 0.85, roughness: 0.22 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8f8f8, roughness: 0.46 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.7 });
  const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfdf9f2, roughness: 0.18, metalness: 0.18 });

  // Hips / Waist
  const hips = new THREE.Group();
  hips.position.y = 0.89;
  body.add(hips);

  const pelvisPts = [
    new THREE.Vector2(0.002, -0.09),
    new THREE.Vector2(0.145, -0.075),
    new THREE.Vector2(0.156, -0.01),
    new THREE.Vector2(0.132, 0.068),
    new THREE.Vector2(0.118, 0.115),
    new THREE.Vector2(0.002, 0.12),
  ];
  const pelvisGeo = new THREE.LatheGeometry(pelvisPts, 24);
  pelvisGeo.scale(1.06, 1, 0.84);
  const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Subtle leather belt + tiny brass buckle
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.013, 8, 28), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.85, 1);
  belt.position.y = 0.095;
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.014), goldMat);
  buckle.position.set(0, 0.095, 0.104);
  hips.add(buckle);

  // Legs (smooth sculpted thighs & calves + white platform sneakers)
  const leftLeg = makeSculptedLimb(0.072, 0.062, 0.052, 0.42, pantsMat);
  leftLeg.position.set(-0.078, -0.04, 0);
  hips.add(leftLeg);
  const leftShin = makeSculptedLimb(0.053, 0.049, 0.042, 0.37, pantsMat);
  leftShin.position.set(0, -0.41, 0);
  leftLeg.add(leftShin);
  const leftShoe = makeSculptedShoe(shoeMat, soleMat, soleMat);
  leftShoe.position.set(0, -0.44, 0);
  leftShin.add(leftShoe);

  const rightLeg = makeSculptedLimb(0.072, 0.062, 0.052, 0.42, pantsMat);
  rightLeg.position.set(0.078, -0.04, 0);
  hips.add(rightLeg);
  const rightShin = makeSculptedLimb(0.053, 0.049, 0.042, 0.37, pantsMat);
  rightShin.position.set(0, -0.41, 0);
  rightLeg.add(rightShin);
  const rightShoe = makeSculptedShoe(shoeMat, soleMat, soleMat);
  rightShoe.position.set(0, -0.44, 0);
  rightShin.add(rightShoe);

  // Torso (cozy sculpted cream knit sweater)
  const torso = new THREE.Group();
  torso.position.y = 0.09;
  hips.add(torso);

  const torsoPts = [
    new THREE.Vector2(0.002, 0),
    new THREE.Vector2(0.128, 0.015),
    new THREE.Vector2(0.122, 0.12),
    new THREE.Vector2(0.146, 0.25),
    new THREE.Vector2(0.168, 0.35),
    new THREE.Vector2(0.14, 0.415),
    new THREE.Vector2(0.068, 0.432),
    new THREE.Vector2(0.002, 0.435),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 24);
  torsoGeo.scale(1.04, 1, 0.78);
  const torsoMesh = new THREE.Mesh(torsoGeo, topMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Ribbed neckline collar + subtle gold pendant necklace
  const neckline = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.013, 10, 24), innerTopMat);
  neckline.rotation.x = Math.PI / 2 - 0.12;
  neckline.position.set(0, 0.425, 0.012);
  torso.add(neckline);

  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0032, 6, 20, Math.PI * 1.15), goldMat);
  chain.position.set(0, 0.42, 0.088);
  chain.rotation.x = 0.55;
  chain.rotation.z = Math.PI * 0.92;
  torso.add(chain);
  const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), goldMat);
  pendant.position.set(0, 0.365, 0.118);
  torso.add(pendant);

  // Graceful neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.115, 16), skinMat);
  neck.position.y = 0.47;
  neck.castShadow = true;
  torso.add(neck);

  // Sculpted Head + Blinking Eyes
  const { head, eyelids } = buildSculptedHead(skinMat, hairMat, { female: true });
  head.position.y = 0.64;
  torso.add(head);

  // Gorgeous Layered Wavy Espresso Hairstyle!
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.168, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.66),
    hairMat
  );
  hairCrown.scale.set(0.98, 1.03, 1.0);
  hairCrown.position.set(0, 0.032, -0.012);
  hairCrown.rotation.x = -0.24;
  hairCrown.castShadow = true;
  head.add(hairCrown);

  // Soft curved side-swept bangs framing forehead
  head.add(
    makeHairLock(
      [
        [-0.03, 0.175, 0.09],
        [-0.09, 0.135, 0.14],
        [-0.135, 0.055, 0.118],
        [-0.148, -0.045, 0.078],
      ],
      0.036,
      hairMat,
      0.42
    )
  );
  head.add(
    makeHairLock(
      [
        [-0.01, 0.178, 0.088],
        [0.068, 0.142, 0.145],
        [0.125, 0.07, 0.126],
        [0.145, -0.03, 0.082],
      ],
      0.038,
      hairMat,
      0.4
    )
  );
  // Wispy front cheek tendrils
  for (const sx of [-1, 1]) {
    head.add(
      makeHairLock(
        [
          [sx * 0.12, 0.05, 0.09],
          [sx * 0.148, -0.05, 0.08],
          [sx * 0.132, -0.155, 0.068],
          [sx * 0.112, -0.24, 0.05],
        ],
        0.022,
        hairMat,
        0.35
      )
    );
  }

  // Pearl hair clip accent on left temple
  for (let i = 0; i < 3; i++) {
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 10), pearlMat);
    pearl.position.set(0.118 + i * 0.009, 0.092 - i * 0.014, 0.118 - i * 0.016);
    head.add(pearl);
  }

  // Cascading wavy back hair group (animated with gentle sway!)
  const hairBack = new THREE.Group();
  hairBack.position.set(0, 0.04, -0.05);
  head.add(hairBack);

  // Full soft inner back volume
  const backCurtain = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.185, 0.44, 18), hairMat);
  backCurtain.position.set(0, -0.22, -0.058);
  backCurtain.scale.set(1.06, 1, 0.56);
  backCurtain.castShadow = true;
  hairBack.add(backCurtain);

  // 7 sculpted wavy layered locks flowing down over back & shoulders
  const backLockXs = [-0.135, -0.092, -0.046, 0, 0.046, 0.092, 0.135];
  backLockXs.forEach((bx, idx) => {
    const wave = idx % 2 === 0 ? 0.022 : -0.022;
    const lenDrop = -0.49 - (idx === 3 ? 0.05 : idx % 2 === 0 ? 0.015 : 0);
    hairBack.add(
      makeHairLock(
        [
          [bx * 0.85, 0.05, -0.055],
          [bx * 1.05, -0.14, -0.105 + wave * 0.5],
          [bx * 1.12, -0.32, -0.088 - wave],
          [bx * 0.98, lenDrop, -0.05 + wave * 0.6],
        ],
        0.04,
        hairMat,
        0.48
      )
    );
  });

  // Sculpted Arms + Hands
  const leftArm = makeSculptedLimb(0.046, 0.041, 0.036, 0.27, topMat);
  leftArm.position.set(-0.188, 0.372, 0);
  torso.add(leftArm);
  const leftForearm = makeSculptedLimb(0.037, 0.033, 0.028, 0.24, topMat);
  leftForearm.position.set(0, -0.265, 0);
  leftArm.add(leftForearm);
  const leftHand = makeSculptedHand(skinMat, 1);
  leftHand.position.set(0, -0.248, 0.004);
  leftForearm.add(leftHand);

  const rightArm = makeSculptedLimb(0.046, 0.041, 0.036, 0.27, topMat);
  rightArm.position.set(0.188, 0.372, 0);
  torso.add(rightArm);
  const rightForearm = makeSculptedLimb(0.037, 0.033, 0.028, 0.24, topMat);
  rightForearm.position.set(0, -0.265, 0);
  rightArm.add(rightForearm);
  const rightHand = makeSculptedHand(skinMat, -1);
  rightHand.position.set(0, -0.248, 0.004);
  rightForearm.add(rightHand);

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
  };
}

/**
 * Rebuilt high-detail Male Avatar (Anees).
 * Styled modern swept-back wavy quiff hair, crisp white shirt with structured collar,
 * olive-green V-neck knit vest, wristwatch, warm khaki chinos with leather belt & buckle,
 * polished dark-brown leather derbies, and a handcrafted red rose bouquet!
 */
function buildMaleAvatar() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b595, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x221712,
    roughness: 0.44,
    metalness: 0.1,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.72 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x3b593c, roughness: 0.84 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0xb19064, roughness: 0.78 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x3e271b, roughness: 0.46 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcfaa64, metalness: 0.85, roughness: 0.25 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4b2f20, roughness: 0.42 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x231a15, roughness: 0.7 });

  // Hips / Waist
  const hips = new THREE.Group();
  hips.position.y = 0.94;
  body.add(hips);

  const pelvisPts = [
    new THREE.Vector2(0.002, -0.095),
    new THREE.Vector2(0.148, -0.08),
    new THREE.Vector2(0.156, -0.01),
    new THREE.Vector2(0.148, 0.078),
    new THREE.Vector2(0.136, 0.12),
    new THREE.Vector2(0.002, 0.125),
  ];
  const pelvisGeo = new THREE.LatheGeometry(pelvisPts, 24);
  pelvisGeo.scale(1.06, 1, 0.84);
  const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Tailored leather belt + brass buckle
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.014, 8, 28), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.85, 1);
  belt.position.y = 0.102;
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.03, 0.014), brassMat);
  buckle.position.set(0, 0.102, 0.122);
  hips.add(buckle);

  // Sculpted tailored chinos legs + polished leather derbies
  const leftLeg = makeSculptedLimb(0.076, 0.066, 0.056, 0.44, pantsMat);
  leftLeg.position.set(-0.084, -0.04, 0);
  hips.add(leftLeg);
  const leftShin = makeSculptedLimb(0.057, 0.052, 0.045, 0.4, pantsMat);
  leftShin.position.set(0, -0.43, 0);
  leftLeg.add(leftShin);
  const leftShoe = makeSculptedShoe(shoeMat, soleMat, beltMat);
  leftShoe.position.set(0, -0.46, 0);
  leftShoe.scale.set(1.08, 1.02, 1.08);
  leftShin.add(leftShoe);

  const rightLeg = makeSculptedLimb(0.076, 0.066, 0.056, 0.44, pantsMat);
  rightLeg.position.set(0.084, -0.04, 0);
  hips.add(rightLeg);
  const rightShin = makeSculptedLimb(0.057, 0.052, 0.045, 0.4, pantsMat);
  rightShin.position.set(0, -0.43, 0);
  rightLeg.add(rightShin);
  const rightShoe = makeSculptedShoe(shoeMat, soleMat, beltMat);
  rightShoe.position.set(0, -0.46, 0);
  rightShoe.scale.set(1.08, 1.02, 1.08);
  rightShin.add(rightShoe);

  // Torso (broad sculpted shoulders, olive knitted vest over white shirt)
  const torso = new THREE.Group();
  torso.position.y = 0.095;
  hips.add(torso);

  const vestPts = [
    new THREE.Vector2(0.002, 0),
    new THREE.Vector2(0.146, 0.015),
    new THREE.Vector2(0.152, 0.14),
    new THREE.Vector2(0.175, 0.3),
    new THREE.Vector2(0.194, 0.39),
    new THREE.Vector2(0.158, 0.452),
    new THREE.Vector2(0.078, 0.47),
    new THREE.Vector2(0.002, 0.474),
  ];
  const vestGeo = new THREE.LatheGeometry(vestPts, 24);
  vestGeo.scale(1.06, 1, 0.8);
  const vest = new THREE.Mesh(vestGeo, vestMat);
  vest.castShadow = true;
  vest.receiveShadow = true;
  torso.add(vest);

  // Ribbed bottom vest trim
  const ribTrim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.015, 8, 28), vestMat);
  ribTrim.rotation.x = Math.PI / 2;
  ribTrim.scale.set(1.06, 0.8, 1);
  ribTrim.position.y = 0.02;
  torso.add(ribTrim);

  // Crisp white shirt V-neck insert & structured collar flaps
  const vInsert = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.17, 4), shirtMat);
  vInsert.rotation.x = Math.PI;
  vInsert.rotation.y = Math.PI / 4;
  vInsert.position.set(0, 0.405, 0.118);
  vInsert.scale.set(1, 1, 0.35);
  torso.add(vInsert);

  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 10, 22), shirtMat);
  collarRing.rotation.x = Math.PI / 2 - 0.16;
  collarRing.position.set(0, 0.472, 0.006);
  torso.add(collarRing);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.115, 16), skinMat);
  neck.position.y = 0.51;
  neck.castShadow = true;
  torso.add(neck);

  // Sculpted Head + Blinking Eyes
  const { head, eyelids } = buildSculptedHead(skinMat, hairMat, { female: false });
  head.position.y = 0.695;
  torso.add(head);

  // Handsome Modern Styled Swept-Back Wavy Quiff Hairstyle!
  const hairBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.166, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBase.position.set(0, 0.036, -0.016);
  hairBase.rotation.x = -0.32;
  hairBase.scale.set(1.01, 1.0, 1.02);
  hairBase.castShadow = true;
  head.add(hairBase);

  // Clean tapered sides & nape
  const nape = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.112, 0.16, 16), hairMat);
  nape.position.set(0, -0.005, -0.078);
  nape.scale.set(1.08, 1, 0.72);
  nape.castShadow = true;
  head.add(nape);

  for (const sx of [-1, 1]) {
    const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.065, 6, 10), hairMat);
    sideburn.position.set(sx * 0.145, 0.045, 0.018);
    sideburn.rotation.z = sx * -0.14;
    head.add(sideburn);
  }

  // Sculpted wavy swept-back top quiff locks
  const quiffLocks = [
    [
      [-0.085, 0.115, 0.115],
      [-0.09, 0.195, 0.065],
      [-0.07, 0.205, -0.055],
      [-0.055, 0.145, -0.145],
    ],
    [
      [-0.025, 0.13, 0.13],
      [-0.02, 0.22, 0.07],
      [-0.01, 0.215, -0.05],
      [-0.01, 0.15, -0.15],
    ],
    [
      [0.035, 0.128, 0.126],
      [0.045, 0.218, 0.068],
      [0.052, 0.21, -0.052],
      [0.04, 0.145, -0.148],
    ],
    [
      [0.092, 0.11, 0.105],
      [0.105, 0.185, 0.045],
      [0.095, 0.188, -0.065],
      [0.075, 0.135, -0.14],
    ],
    // Soft diagonal fringe strand framing the brow
    [
      [0.08, 0.165, 0.1],
      [0.02, 0.152, 0.148],
      [-0.068, 0.125, 0.142],
    ],
  ];
  quiffLocks.forEach((pts) => head.add(makeHairLock(pts, 0.034, hairMat, 0.52)));

  // Sculpted Arms (rolled crisp white shirt sleeves + warm forearms + hands + wristwatch!)
  const leftArm = makeSculptedLimb(0.054, 0.048, 0.042, 0.28, shirtMat);
  leftArm.position.set(-0.222, 0.405, 0);
  torso.add(leftArm);
  // Rolled cuff ring
  const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.012, 8, 16), shirtMat);
  lCuff.rotation.x = Math.PI / 2;
  lCuff.position.y = -0.255;
  leftArm.add(lCuff);
  const leftForearm = makeSculptedLimb(0.041, 0.036, 0.03, 0.25, skinMat);
  leftForearm.position.set(0, -0.272, 0);
  leftArm.add(leftForearm);
  // Classic wristwatch on left wrist
  const watchBand = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.006, 8, 16), beltMat);
  watchBand.rotation.x = Math.PI / 2;
  watchBand.position.y = -0.2;
  leftForearm.add(watchBand);
  const watchFace = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.009, 14), brassMat);
  watchFace.rotation.x = Math.PI / 2;
  watchFace.position.set(0, -0.2, 0.032);
  leftForearm.add(watchFace);
  const leftHand = makeSculptedHand(skinMat, 1);
  leftHand.position.set(0, -0.258, 0.004);
  leftForearm.add(leftHand);

  const rightArm = makeSculptedLimb(0.054, 0.048, 0.042, 0.28, shirtMat);
  rightArm.position.set(0.222, 0.405, 0);
  torso.add(rightArm);
  const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.012, 8, 16), shirtMat);
  rCuff.rotation.x = Math.PI / 2;
  rCuff.position.y = -0.255;
  rightArm.add(rCuff);
  const rightForearm = makeSculptedLimb(0.041, 0.036, 0.03, 0.25, skinMat);
  rightForearm.position.set(0, -0.272, 0);
  rightArm.add(rightForearm);
  const rightHand = makeSculptedHand(skinMat, -1);
  rightHand.position.set(0, -0.258, 0.004);
  rightForearm.add(rightHand);

  // Handcrafted red rose bouquet held upright when Anees kneels!
  const bouquet = buildRoseBouquet();
  bouquet.position.set(0, -0.24, 0.06);
  bouquet.rotation.x = 1.48; // Upright & presenting blooms warmly forward
  rightForearm.add(bouquet);

  // Floating pill anchor cleanly above styled quiff
  const nameAnchor = new THREE.Object3D();
  nameAnchor.position.set(0, 2.16, 0);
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

/** Updates natural eye-blink cycle for an avatar */
function updateBlink(eyelids, elapsed, seedOffset = 0) {
  const period = 4.2;
  const phase = (elapsed + seedOffset) % period;
  const closed = phase > 3.92 && phase < 4.12 ? Math.sin(((phase - 3.92) / 0.2) * Math.PI) : 0;
  for (const lid of eyelids) {
    lid.scale.y = 0.01 + closed * 1.15;
    lid.position.y = 0.02 - closed * 0.02;
  }
}

/**
 * Manages both sculpted couple avatars, smooth hand-holding walk,
 * gentle glances, natural blinking, hair sway, kneeling rose bouquet gesture,
 * and joyful standing embrace!
 */
export function createCoupleAvatars(scene) {
  const girl = buildFemaleAvatar();
  const anees = buildMaleAvatar();

  // Start in the open gallery aisle framing the "For You" dark centerpiece wall cleanly
  girl.root.position.set(1.05, 0, 12.2);
  girl.root.rotation.y = Math.PI;
  anees.root.position.set(1.75, 0, 12.2);
  anees.root.rotation.y = Math.PI;

  scene.add(girl.root);
  scene.add(anees.root);

  let walkPhase = 0;

  function update({ dt, elapsed, speedNorm, holdHands, mode }) {
    const k = 1 - Math.exp(-9 * dt);
    const kSlow = 1 - Math.exp(-4.6 * dt);

    updateBlink(girl.eyelids, elapsed, 0.3);
    updateBlink(anees.eyelids, elapsed, 1.9);

    if (mode === 'explore') {
      anees.bouquet.visible = false;

      if (speedNorm > 0.02) {
        walkPhase += dt * (4.6 + speedNorm * 4.8);
      }

      const yaw = girl.root.rotation.y;
      const innerX = -Math.cos(yaw);
      const innerZ = Math.sin(yaw);

      if (holdHands) {
        const targetX = girl.root.position.x + innerX * 0.7;
        const targetZ = girl.root.position.z + innerZ * 0.7;
        anees.root.position.x = THREE.MathUtils.lerp(anees.root.position.x, targetX, 1 - Math.exp(-12 * dt));
        anees.root.position.z = THREE.MathUtils.lerp(anees.root.position.z, targetZ, 1 - Math.exp(-12 * dt));
        anees.root.rotation.y = lerpAngle(anees.root.rotation.y, yaw, 1 - Math.exp(-10 * dt));
      } else {
        const backX = -Math.sin(yaw);
        const backZ = -Math.cos(yaw);
        const targetX = girl.root.position.x + innerX * 1.18 + backX * 0.6;
        const targetZ = girl.root.position.z + innerZ * 1.18 + backZ * 0.6;
        const dx = targetX - anees.root.position.x;
        const dz = targetZ - anees.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.14) {
          anees.root.position.x += dx * (1 - Math.exp(-4.5 * dt));
          anees.root.position.z += dz * (1 - Math.exp(-4.5 * dt));
          anees.root.rotation.y = lerpAngle(anees.root.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-6.5 * dt));
        } else {
          anees.root.rotation.y = lerpAngle(anees.root.rotation.y, yaw, 1 - Math.exp(-4.2 * dt));
        }
      }

      const swing = Math.sin(walkPhase) * 0.48 * speedNorm;
      const kneeBend = (v) => Math.max(0, Math.sin(v)) * 0.46 * speedNorm;
      const bob = Math.abs(Math.sin(walkPhase)) * 0.042 * speedNorm;
      const breathe = Math.sin(elapsed * 2.1) * 0.012;

      // Occasional warm glance toward each other while walking hand-in-hand
      const glanceWave = Math.max(0, Math.sin(elapsed * 0.65) - 0.62) * 1.1;

      girl.hips.position.y = THREE.MathUtils.lerp(girl.hips.position.y, 0.89 + bob, k);
      anees.hips.position.y = THREE.MathUtils.lerp(anees.hips.position.y, 0.94 + bob, k);

      lerpRot(girl.torso, 0.03 * speedNorm, -Math.sin(walkPhase) * 0.045 * speedNorm, Math.sin(walkPhase) * 0.028 * speedNorm, k);
      lerpRot(anees.torso, 0.03 * speedNorm, -Math.sin(walkPhase) * 0.03 * speedNorm, Math.sin(walkPhase) * 0.018 * speedNorm, k);

      lerpRot(girl.head, breathe * 0.8, holdHands ? -glanceWave * 0.55 : 0, Math.sin(walkPhase) * 0.015 * speedNorm, k);
      lerpRot(anees.head, breathe * 0.8, holdHands ? glanceWave * 0.68 : 0, 0, k);

      // Gentle flowing hair sway!
      lerpRot(
        girl.hairBack,
        0.06 + speedNorm * 0.14 + Math.abs(Math.sin(walkPhase)) * 0.04 * speedNorm,
        0,
        Math.sin(elapsed * 1.8) * 0.03 + Math.sin(walkPhase) * 0.065 * speedNorm,
        k
      );

      // Smooth leg stride
      lerpRot(girl.leftLeg, swing, 0, 0, k);
      lerpRot(girl.leftShin, kneeBend(walkPhase + 0.55), 0, 0, k);
      lerpRot(girl.rightLeg, -swing, 0, 0, k);
      lerpRot(girl.rightShin, kneeBend(walkPhase + Math.PI + 0.55), 0, 0, k);

      lerpRot(anees.leftLeg, swing * 0.94, 0, 0, k);
      lerpRot(anees.leftShin, kneeBend(walkPhase + 0.55), 0, 0, k);
      lerpRot(anees.rightLeg, -swing * 0.94, 0, 0, k);
      lerpRot(anees.rightShin, kneeBend(walkPhase + Math.PI + 0.55), 0, 0, k);

      if (holdHands) {
        // Joined inner hands with gentle shared walking swing
        lerpRot(girl.leftArm, -0.16 + swing * 0.14, 0, -0.35, k);
        lerpRot(girl.leftForearm, -0.4, 0, 0.16, k);
        lerpRot(girl.rightArm, swing * 0.56, 0, 0.07, k);
        lerpRot(girl.rightForearm, -0.16, 0, 0, k);

        lerpRot(anees.rightArm, -0.16 + swing * 0.14, 0, 0.35, k);
        lerpRot(anees.rightForearm, -0.4, 0, -0.16, k);
        lerpRot(anees.leftArm, -swing * 0.52, 0, -0.07, k);
        lerpRot(anees.leftForearm, -0.16, 0, 0, k);
      } else {
        lerpRot(girl.leftArm, -swing * 0.65, 0, -0.07, k);
        lerpRot(girl.leftForearm, -0.18, 0, 0, k);
        lerpRot(girl.rightArm, swing * 0.65, 0, 0.07, k);
        lerpRot(girl.rightForearm, -0.18, 0, 0, k);

        lerpRot(anees.leftArm, -swing * 0.62, 0, -0.07, k);
        lerpRot(anees.leftForearm, -0.18, 0, 0, k);
        lerpRot(anees.rightArm, swing * 0.62, 0, 0.07, k);
        lerpRot(anees.rightForearm, -0.18, 0, 0, k);
      }
      return;
    }

    if (mode === 'proposal') {
      anees.bouquet.visible = true;
      const stageZ = -16.15;

      girl.root.position.x = THREE.MathUtils.lerp(girl.root.position.x, 0.74, kSlow);
      girl.root.position.z = THREE.MathUtils.lerp(girl.root.position.z, stageZ, kSlow);
      girl.root.rotation.y = lerpAngle(girl.root.rotation.y, -Math.PI / 2 - 0.14, kSlow);

      anees.root.position.x = THREE.MathUtils.lerp(anees.root.position.x, -0.84, kSlow);
      anees.root.position.z = THREE.MathUtils.lerp(anees.root.position.z, stageZ, kSlow);
      anees.root.rotation.y = lerpAngle(anees.root.rotation.y, Math.PI / 2 - 0.12, kSlow);

      // Her delighted pose: hands gently near heart, soft happy sway
      girl.hips.position.y = THREE.MathUtils.lerp(girl.hips.position.y, 0.89, k);
      lerpRot(girl.torso, 0.04, 0, Math.sin(elapsed * 1.9) * 0.022, k);
      lerpRot(girl.head, 0.15, 0.08, Math.sin(elapsed * 1.5) * 0.045, k);
      lerpRot(girl.hairBack, 0.05, 0, Math.sin(elapsed * 1.5) * 0.025, k);
      lerpRot(girl.leftLeg, 0, 0, 0, k);
      lerpRot(girl.leftShin, 0, 0, 0, k);
      lerpRot(girl.rightLeg, 0, 0, 0, k);
      lerpRot(girl.rightShin, 0, 0, 0, k);
      lerpRot(girl.leftArm, -0.68, -0.25, -0.26, k);
      lerpRot(girl.leftForearm, -1.25, 0.3, 0.42, k);
      lerpRot(girl.rightArm, -0.7, 0.25, 0.26, k);
      lerpRot(girl.rightForearm, -1.28, -0.3, -0.42, k);

      // Anees: kneeling on one knee holding up the handcrafted bouquet of red roses!
      anees.hips.position.y = THREE.MathUtils.lerp(anees.hips.position.y, 0.5, kSlow);
      lerpRot(anees.torso, 0.09, 0, 0, kSlow);
      lerpRot(anees.head, -0.27, 0, 0, kSlow);
      lerpRot(anees.leftLeg, -1.38, 0, 0, kSlow);
      lerpRot(anees.leftShin, 1.38, 0, 0, kSlow);
      lerpRot(anees.rightLeg, 0.22, 0, 0, kSlow);
      lerpRot(anees.rightShin, 1.42, 0, 0, kSlow);
      lerpRot(anees.rightArm, -1.16, 0, 0.1, kSlow);
      lerpRot(anees.rightForearm, -0.32, 0, 0, kSlow);
      lerpRot(anees.leftArm, -0.42, 0, -0.18, kSlow);
      lerpRot(anees.leftForearm, -0.72, 0, 0.12, kSlow);
      return;
    }

    if (mode === 'hug') {
      anees.bouquet.visible = false;
      const stageZ = -16.15;
      const sway = Math.sin(elapsed * 2.15) * 0.052;

      girl.root.position.x = THREE.MathUtils.lerp(girl.root.position.x, 0.19, kSlow);
      girl.root.position.z = THREE.MathUtils.lerp(girl.root.position.z, stageZ, kSlow);
      girl.root.rotation.y = lerpAngle(girl.root.rotation.y, -Math.PI / 2, kSlow);

      anees.root.position.x = THREE.MathUtils.lerp(anees.root.position.x, -0.19, kSlow);
      anees.root.position.z = THREE.MathUtils.lerp(anees.root.position.z, stageZ, kSlow);
      anees.root.rotation.y = lerpAngle(anees.root.rotation.y, Math.PI / 2, kSlow);

      girl.hips.position.y = THREE.MathUtils.lerp(girl.hips.position.y, 0.89, kSlow);
      anees.hips.position.y = THREE.MathUtils.lerp(anees.hips.position.y, 0.94, kSlow);

      lerpRot(girl.leftLeg, 0.06, 0, 0, kSlow);
      lerpRot(girl.leftShin, 0.04, 0, 0, kSlow);
      lerpRot(girl.rightLeg, -0.05, 0, 0, kSlow);
      lerpRot(girl.rightShin, 0.06, 0, 0, kSlow);

      lerpRot(anees.leftLeg, 0.05, 0, 0, kSlow);
      lerpRot(anees.leftShin, 0.04, 0, 0, kSlow);
      lerpRot(anees.rightLeg, -0.05, 0, 0, kSlow);
      lerpRot(anees.rightShin, 0.05, 0, 0, kSlow);

      lerpRot(girl.torso, 0.15, 0, sway, kSlow);
      lerpRot(anees.torso, 0.18, 0, -sway, kSlow);
      lerpRot(girl.head, -0.04, -0.34, 0.16, kSlow);
      lerpRot(anees.head, 0.18, 0.34, -0.16, kSlow);
      lerpRot(girl.hairBack, 0.08, 0, -sway * 0.8, kSlow);

      lerpRot(girl.leftArm, -1.04, -0.4, -0.36, kSlow);
      lerpRot(girl.leftForearm, -0.66, 0, 0.46, kSlow);
      lerpRot(girl.rightArm, -1.04, 0.4, 0.36, kSlow);
      lerpRot(girl.rightForearm, -0.66, 0, -0.46, kSlow);

      lerpRot(anees.leftArm, -1.16, -0.42, -0.4, kSlow);
      lerpRot(anees.leftForearm, -0.72, 0, 0.5, kSlow);
      lerpRot(anees.rightArm, -1.16, 0.42, 0.4, kSlow);
      lerpRot(anees.rightForearm, -0.72, 0, -0.5, kSlow);
    }
  }

  function resetToEntrance() {
    girl.root.position.set(1.05, 0, 12.2);
    girl.root.rotation.y = Math.PI;
    anees.root.position.set(1.75, 0, 12.2);
    anees.root.rotation.y = Math.PI;
    anees.bouquet.visible = false;
  }

  return { girl, anees, update, resetToEntrance };
}
