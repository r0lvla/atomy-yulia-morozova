/**
 * Festive New Year 2027 3D showcase for Hero3D (`heroPromo.modelId === 'newyear2027'`).
 *
 * Scene composition:
 *  - Deep sapphire-night studio environment with procedural PMREM softbox reflections
 *  - Tiered velvet-blue & snow-topped circular podium with holographic gold foil rim
 *  - Detailed multi-tier frosted pine tree with glossy + XUXU-style holographic faceted
 *    ornaments, spiral gold garland, twinkling warm fairy lights, and 8-point holo star
 *  - Detailed painted wooden Nutcracker soldier (black-gold base, boots, scarlet tunic
 *    with gold braiding & buttons, holo belt buckle, epaulets, sculpted beard/mustache,
 *    open teeth jaw, shako hat with plume, golden scepter)
 *  - 3 official Atomy hero products matched to 1360x1360 reference photos:
 *      1. R00001 — Atomy HemoHIM box (official front graphic crop) + mini sachet
 *      2. R00227 — Atomy Absolute CellActive Ampoule (exact tapered cobalt glass + 22-rib cap)
 *      3. R00111 — Atomy Alaska E-Omega 3 jar (ribbed cap + custom label) + 2 amber 3D capsules
 *  - Wrapped gift boxes with crossed satin ribbons & bows, scattered snow confetti
 *  - Atmospheric floating golden dust motes (bokeh), soft falling snow, tumbling holo confetti
 */

// --- Custom XUXU-style holographic faceted gold foil ShaderMaterial ---
function createHoloFoilMaterial(THREE, tint = 0xf0c965, facetScale = 9.0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseGold: { value: new THREE.Color(tint) },
      uScale: { value: facetScale },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      varying vec3 vPosW;
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPosW = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBaseGold;
      uniform float uScale;
      varying vec3 vNormalW;
      varying vec3 vPosW;
      varying vec2 vUv;
      varying vec3 vLocalPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      // Sharp triangular shard mosaic like XUXU holographic gold foil lettering
      vec3 shardId(vec2 uv) {
        vec2 g = uv * uScale;
        vec2 cell = floor(g);
        vec2 f = fract(g);
        float diag = step(f.x + f.y, 1.0);
        float r1 = hash21(cell + diag * 17.3);
        float r2 = hash21(cell * 1.7 + diag * 31.7 + 9.1);
        float r3 = hash21(cell * 2.3 + diag * 7.5 + 3.7);
        return vec3(r1, r2, r3);
      }

      vec3 spectral(float t) {
        // Warm champagne gold blended with sharp prismatic flashes (green/cyan/pink/gold)
        return 0.55 + 0.45 * cos(6.28318 * (t + vec3(0.0, 0.30, 0.62)));
      }

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vPosW);

        // Two overlapping angled triangle layers for crisp foil shards
        vec2 triUv = vUv + vec2(vLocalPos.x * 0.25, vLocalPos.y * 0.25);
        vec3 id = shardId(triUv);
        vec2 rotUv = mat2(0.8, -0.6, 0.6, 0.8) * triUv * 0.85;
        vec3 id2 = shardId(rotUv);
        vec3 mixId = mix(id, id2, step(0.55, id2.z));

        // Each shard tilts slightly so light flashes abruptly across neighbors
        float tiltX = (mixId.x - 0.5) * 1.45;
        float tiltY = (mixId.y - 0.5) * 1.45;
        vec3 fN = normalize(N + vec3(tiltX, tiltY, 0.25));

        vec3 L1 = normalize(vec3(-0.6, 0.85, 0.9));
        vec3 L2 = normalize(vec3(0.75, 0.35, 0.6));
        float ndv = clamp(dot(fN, V), 0.0, 1.0);
        float spec1 = pow(max(dot(reflect(-L1, fN), V), 0.0), 14.0);
        float spec2 = pow(max(dot(reflect(-L2, fN), V), 0.0), 18.0);
        float diff = 0.42 + 0.58 * max(dot(N, L1), 0.0);

        float phase = mixId.x * 2.4 + mixId.y * 1.7 + ndv * 2.2 + vPosW.x * 0.38 + sin(uTime * 1.05 + mixId.z * 6.283) * 0.28;
        vec3 rainbow = spectral(phase);

        // Base brushed champagne gold + bright prismatic shard flashes
        vec3 goldTone = uBaseGold * (0.62 + 0.58 * mixId.y) * diff;
        float prismMask = smoothstep(0.32, 0.88, abs(sin(phase * 3.14159)));
        vec3 col = mix(goldTone, rainbow * 1.15, 0.44 * prismMask + 0.28 * spec1);

        // Crisp specular foil sparkle highlights
        col += vec3(1.0, 0.95, 0.78) * (spec1 * 0.95 + spec2 * 0.55);
        col += rainbow * (spec2 * 0.42);

        // Subtle rim glow
        float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5);
        col += uBaseGold * rim * 0.32;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

// --- Helper: Canvas texture generator with disposal tracking ---
function makeTexFactory(THREE, disposeList) {
  return (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    disposeList.push(tex);
    return tex;
  };
}

// --- Helper: Soft circular radial glow sprite texture ---
function makeGlowSpriteTex(THREE, disposeList, innerColor, midColor) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.35, midColor);
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  disposeList.push(tex);
  return tex;
}

// --- Procedural studio environment map for realistic glass/gold/ornament reflections ---
function buildStudioEnv(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c1b33);

  const addPanel = (color, pos, scale, rotY = 0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(scale[0], scale[1]),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(0, 0, 0);
    if (rotY) m.rotation.z = rotY;
    envScene.add(m);
  };
  // Bright softboxes for sharp metallic/glass highlights
  addPanel(0xfff4d6, [-6, 5, 5], [7, 4]);
  addPanel(0xdcf3ff, [6, 3.5, 4.5], [5.5, 6]);
  addPanel(0xffd27a, [0, 7, -4], [8, 3]);
  addPanel(0x52c4ff, [4, 0.5, -5], [6, 5]);
  addPanel(0xffffff, [-2, 1.8, 7], [2.4, 7]);
  addPanel(0xff8e53, [-5, -1, -3], [4, 4]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt;
}

// --- Exact 8-point faceted holographic star topper ---
function buildStarTopper(THREE, holoMat) {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i += 1) {
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const isOuter = i % 2 === 0;
    const r = isOuter ? (i % 4 === 0 ? 0.34 : 0.25) : 0.105;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  const star = new THREE.Mesh(geo, holoMat);
  group.add(star);

  // Inner warm core halo
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.9 })
  );
  group.add(core);
  return group;
}

// --- Lush multi-tier frosted Christmas tree with garlands, lights & XUXU holo ornaments ---
function buildChristmasTree(THREE, holoMat, holoMatPink, fairyMatList) {
  const tree = new THREE.Group();

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.23, 0.72, 16),
    new THREE.MeshStandardMaterial({ color: 0x4b2c1a, roughness: 0.9 })
  );
  trunk.position.y = 0.36;
  tree.add(trunk);

  const pineDark = new THREE.MeshStandardMaterial({ color: 0x0b432e, roughness: 0.78, metalness: 0.04 });
  const pineMid = new THREE.MeshStandardMaterial({ color: 0x155f41, roughness: 0.72, metalness: 0.05 });
  const snowTip = new THREE.MeshStandardMaterial({ color: 0xf1f7ff, roughness: 0.55, metalness: 0.03 });

  // 7 lush scalloped tiers made from flared radial pine clusters
  const tiers = 7;
  for (let t = 0; t < tiers; t += 1) {
    const f = t / (tiers - 1);
    const yBase = 0.62 + t * 0.44;
    const outerR = 1.48 * (1 - f * 0.70);
    const height = 0.92 * (1 - f * 0.42);
    const branchCount = Math.max(7, 15 - t);

    // Core shaded foliage cone
    const coreCone = new THREE.Mesh(
      new THREE.ConeGeometry(outerR * 0.88, height, 24),
      t % 2 === 0 ? pineDark : pineMid
    );
    coreCone.position.y = yBase + height * 0.42;
    coreCone.castShadow = true;
    coreCone.receiveShadow = true;
    tree.add(coreCone);

    // Individual drooping scalloped boughs around each tier for rich silhouette
    for (let b = 0; b < branchCount; b += 1) {
      const a = (b / branchCount) * Math.PI * 2 + t * 0.47;
      const boughR = outerR * (0.30 + 0.08 * Math.sin(b * 3.1));
      const bough = new THREE.Mesh(
        new THREE.ConeGeometry(boughR, height * 0.86, 8),
        (b + t) % 2 === 0 ? pineDark : pineMid
      );
      const dist = outerR * 0.58;
      bough.position.set(Math.cos(a) * dist, yBase + height * 0.24, Math.sin(a) * dist);
      bough.rotation.order = 'YXZ';
      bough.rotation.y = -a + Math.PI / 2;
      bough.rotation.x = 0.62 + f * 0.08;
      bough.castShadow = true;
      tree.add(bough);

      // Frosted snow cap dab on every other branch tip
      if ((b + t) % 2 === 0) {
        const frost = new THREE.Mesh(new THREE.SphereGeometry(boughR * 0.42, 8, 6), snowTip);
        frost.scale.set(1.25, 0.36, 1.0);
        frost.position.set(
          Math.cos(a) * (outerR * 0.84),
          yBase + 0.06,
          Math.sin(a) * (outerR * 0.84)
        );
        tree.add(frost);
      }
    }
  }

  // Spiral holographic gold garland ribbon wrapping the tree
  const garlandPts = [];
  const turns = 4.2;
  for (let i = 0; i <= 140; i += 1) {
    const u = i / 140;
    const angle = u * turns * Math.PI * 2;
    const r = (1.42 * (1 - u * 0.80)) + 0.06;
    const y = 0.72 + u * 2.95 + Math.sin(angle * 4) * 0.03;
    garlandPts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
  const garland = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, 130, 0.026, 8, false),
    holoMat
  );
  tree.add(garland);

  // Ornaments: glossy ruby, Atomy sapphire, pearl champagne, and XUXU holographic faceted balls!
  const rubyMat = new THREE.MeshPhysicalMaterial({ color: 0xb91224, roughness: 0.14, metalness: 0.72, clearcoat: 1.0 });
  const sapphireMat = new THREE.MeshPhysicalMaterial({ color: 0x0088d6, roughness: 0.12, metalness: 0.65, clearcoat: 1.0 });
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xf4e3be, roughness: 0.22, metalness: 0.58, clearcoat: 0.9 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xe6be63, roughness: 0.25, metalness: 0.9 });

  const ornamentMaterials = [holoMat, rubyMat, holoMat, sapphireMat, pearlMat, holoMatPink];
  const ornaments = 36;
  for (let i = 0; i < ornaments; i += 1) {
    const u = (i + 0.5) / ornaments;
    const y = 0.76 + u * 2.68;
    const tierR = 1.40 * (1 - u * 0.78);
    const angle = i * 2.39996; // Golden-angle spiral distribution
    const isHolo = i % 3 === 0 || i % 5 === 0;
    const size = (isHolo ? 0.115 : 0.092) * (1 - u * 0.24);
    const ballGeo = isHolo
      ? new THREE.IcosahedronGeometry(size, 1) // Faceted gem-like catchlights for XUXU holo balls!
      : new THREE.SphereGeometry(size, 18, 18);
    const ball = new THREE.Mesh(ballGeo, ornamentMaterials[i % ornamentMaterials.length]);
    ball.position.set(Math.cos(angle) * tierR, y, Math.sin(angle) * tierR);
    ball.castShadow = true;
    tree.add(ball);

    // Small gold hanger cap on top of ornament
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.28, size * 0.34, size * 0.32, 10), capMat);
    cap.position.set(ball.position.x, ball.position.y + size * 0.95, ball.position.z);
    tree.add(cap);
  }

  // Twinkling warm fairy bulbs embedded along the boughs
  const bulbCount = 34;
  for (let i = 0; i < bulbCount; i += 1) {
    const u = i / bulbCount;
    const y = 0.72 + u * 2.90;
    const r = 1.38 * (1 - u * 0.80) + 0.05;
    const angle = u * 5.6 * Math.PI * 2 + 0.8;
    const bMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xffe49a : 0xfff5d6 });
    fairyMatList.push({ mat: bMat, phase: i * 0.93 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.033, 8, 8), bMat);
    bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    tree.add(bulb);
  }

  // 8-point holographic faceted star topper
  const star = buildStarTopper(THREE, holoMat);
  star.position.y = 3.92;
  tree.add(star);

  return { tree, star };
}

// --- Detailed painted wooden Nutcracker soldier ---
function buildNutcracker(THREE, holoMat) {
  const nc = new THREE.Group();

  const redLacquer = new THREE.MeshPhysicalMaterial({ color: 0xa61322, roughness: 0.24, metalness: 0.12, clearcoat: 0.85 });
  const royalBlue = new THREE.MeshPhysicalMaterial({ color: 0x102f54, roughness: 0.32, metalness: 0.15, clearcoat: 0.6 });
  const blackGloss = new THREE.MeshPhysicalMaterial({ color: 0x11151d, roughness: 0.18, metalness: 0.25, clearcoat: 1.0 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xe3ba56, roughness: 0.22, metalness: 0.92 });
  const creamCloth = new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.65, metalness: 0.04 });
  const skinWood = new THREE.MeshStandardMaterial({ color: 0xf1c7a4, roughness: 0.42, metalness: 0.04 });
  const beardWhite = new THREE.MeshStandardMaterial({ color: 0xf5f5f8, roughness: 0.72, metalness: 0.02 });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xe37878, transparent: true, opacity: 0.68 });

  // Stepped circular wooden pedestal
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.47, 0.12, 32), blackGloss);
  base1.position.y = 0.06;
  base1.castShadow = true;
  base1.receiveShadow = true;
  nc.add(base1);

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.018, 10, 32), holoMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.12;
  nc.add(baseRing);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.39, 0.09, 32), redLacquer);
  base2.position.y = 0.165;
  nc.add(base2);

  // Boots & legs
  [-0.125, 0.125].forEach((x) => {
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.106, 0.38, 18), blackGloss);
    boot.position.set(x, 0.40, 0);
    boot.castShadow = true;
    nc.add(boot);

    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.102, 16, 12), blackGloss);
    toe.scale.set(0.95, 0.62, 1.35);
    toe.position.set(x, 0.255, 0.07);
    nc.add(toe);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.019, 10, 20), goldTrim);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(x, 0.57, 0);
    nc.add(cuff);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.30, 16), creamCloth);
    leg.position.set(x, 0.72, 0);
    leg.castShadow = true;
    nc.add(leg);
  });

  // Scarlet flared coat skirt & torso
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 0.26, 24), redLacquer);
  skirt.position.y = 0.94;
  skirt.castShadow = true;
  nc.add(skirt);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.22, 0.62, 24), redLacquer);
  torso.position.y = 1.30;
  torso.castShadow = true;
  nc.add(torso);

  // Royal blue chest placket
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.06), royalBlue);
  placket.position.set(0, 1.31, 0.21);
  nc.add(placket);

  // 3 rows of gold horizontal braids + 6 round gold buttons
  [1.15, 1.31, 1.47].forEach((y) => {
    const braid = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.028, 0.075), goldTrim);
    braid.position.set(0, y, 0.215);
    nc.add(braid);

    [-0.10, 0.10].forEach((bx) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 10), goldTrim);
      btn.position.set(bx, y, 0.255);
      nc.add(btn);
    });
  });

  // Black leather belt + holographic gold XUXU buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.236, 0.242, 0.10, 24), blackGloss);
  belt.position.y = 1.05;
  nc.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.115, 0.05), holoMat);
  buckle.position.set(0, 1.05, 0.225);
  nc.add(buckle);

  // White collar & sculpted epaulets with hanging gold fringe
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 10, 22), goldTrim);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.61;
  nc.add(collar);

  [-0.285, 0.285].forEach((sx, idx) => {
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), holoMat);
    ep.scale.set(1.18, 0.52, 0.92);
    ep.position.set(sx, 1.56, 0);
    nc.add(ep);

    // Epaulet fringe beads
    for (let f = -2; f <= 2; f += 1) {
      const fr = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.10, 6), goldTrim);
      fr.position.set(sx + (idx === 0 ? -0.095 : 0.095), 1.48, f * 0.036);
      nc.add(fr);
    }

    // Arms
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.52, 14), redLacquer);
    arm.position.set(sx + (idx === 0 ? -0.035 : 0.035), 1.28, idx === 1 ? 0.06 : 0);
    arm.rotation.z = idx === 0 ? 0.14 : -0.14;
    if (idx === 1) arm.rotation.x = -0.35;
    arm.castShadow = true;
    nc.add(arm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.055, 14), goldTrim);
    cuff.position.set(sx + (idx === 0 ? -0.065 : 0.065), 1.04, idx === 1 ? 0.145 : 0);
    nc.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 12), creamCloth);
    hand.position.set(sx + (idx === 0 ? -0.072 : 0.072), 0.98, idx === 1 ? 0.175 : 0);
    nc.add(hand);
  });

  // Golden ceremonial scepter with tiny holo crown ball in right hand
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.38, 12), goldTrim);
  staff.position.set(0.365, 1.15, 0.175);
  nc.add(staff);
  const scepterTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.078, 0), holoMat);
  scepterTop.position.set(0.365, 1.88, 0.175);
  nc.add(scepterTop);

  // Head
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.195, 0.42, 24), skinWood);
  head.position.y = 1.82;
  head.castShadow = true;
  nc.add(head);

  // Expressive eyes, brows, rosy cheeks, carved wooden nose
  [-0.075, 0.075].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), beardWhite);
    sclera.scale.set(1.0, 1.15, 0.55);
    sclera.position.set(ex, 1.90, 0.185);
    nc.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), blackGloss);
    pupil.position.set(ex, 1.90, 0.202);
    nc.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.020, 0.025), beardWhite);
    brow.position.set(ex, 1.955, 0.195);
    brow.rotation.z = ex < 0 ? 0.16 : -0.16;
    nc.add(brow);

    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), blushMat);
    cheek.position.set(ex * 1.68, 1.835, 0.196);
    cheek.rotation.y = ex < 0 ? -0.35 : 0.35;
    nc.add(cheek);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.115, 10), skinWood);
  nose.rotation.x = Math.PI * 0.46;
  nose.position.set(0, 1.84, 0.22);
  nc.add(nose);

  // Iconic open mouth with white wooden teeth
  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.068, 0.04), blackGloss);
  mouthCavity.position.set(0, 1.725, 0.188);
  nc.add(mouthCavity);
  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.025, 0.025), beardWhite);
  teeth.position.set(0, 1.745, 0.202);
  nc.add(teeth);

  // Curled mustache
  [-0.075, 0.075].forEach((mx) => {
    const mus = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.085, 6, 10), beardWhite);
    mus.rotation.z = mx < 0 ? 1.18 : -1.18;
    mus.position.set(mx, 1.775, 0.212);
    nc.add(mus);
  });

  // Sculpted beard & fluffy side hair curls
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 14), beardWhite);
  beard.rotation.x = Math.PI;
  beard.scale.set(1.0, 1.0, 0.55);
  beard.position.set(0, 1.54, 0.19);
  nc.add(beard);

  [-0.21, 0.21].forEach((hx) => {
    for (let k = 0; k < 3; k += 1) {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.072 - k * 0.008, 12, 10), beardWhite);
      curl.position.set(hx, 1.90 - k * 0.105, -0.01);
      nc.add(curl);
    }
  });

  // Tall guardsman shako hat with visor, holo gold emblem & white plume
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.21, 0.055, 24), holoMat);
  hatBand.position.y = 2.04;
  nc.add(hatBand);

  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.212, 0.48, 24), blackGloss);
  hat.position.y = 2.29;
  hat.castShadow = true;
  nc.add(hat);

  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.025, 18, 1, false, -Math.PI * 0.36, Math.PI * 0.72), blackGloss);
  visor.position.set(0, 2.025, 0.045);
  visor.rotation.x = 0.22;
  nc.add(visor);

  const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), holoMat);
  emblem.scale.set(1.0, 1.15, 0.4);
  emblem.position.set(0, 2.28, 0.232);
  nc.add(emblem);

  // Hat chain swag
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.011, 8, 24, Math.PI), goldTrim);
  chain.position.set(0, 2.18, 0.155);
  chain.rotation.x = 0.42;
  chain.rotation.z = Math.PI;
  nc.add(chain);

  // Tall white plume feather on top
  const plumeBase = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), goldTrim);
  plumeBase.position.set(0, 2.53, 0.09);
  nc.add(plumeBase);
  const plume = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), beardWhite);
  plume.scale.set(0.68, 1.85, 0.68);
  plume.position.set(0, 2.68, 0.09);
  nc.add(plume);

  return nc;
}

// --- Product 1: R00001 Atomy HemoHIM box (official front graphic crop) + mini sachet ---
function buildHemoHim(THREE, makeTex, textureLoader, disposeList) {
  const group = new THREE.Group();

  const frontTex = textureLoader.load('./assets/promo/hemohim-front.jpg');
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = 4;
  disposeList.push(frontTex);

  const sideTex = makeTex(256, 768, (ctx, w, h) => {
    ctx.fillStyle = '#f6f6f7';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, 230);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#e7573b';
    ctx.textAlign = 'center';
    ctx.font = '800 56px Inter, Arial, sans-serif';
    ctx.fillText('HEMO', 0, -6);
    ctx.fillText('HIM', 0, 48);
    ctx.fillStyle = '#e7573b';
    ctx.font = '600 20px Inter, Arial, sans-serif';
    ctx.fillText('АТОМИ ХЕМОХИМ', 0, 78);
    ctx.restore();

    ctx.save();
    ctx.translate(w / 2, 620);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#00a8e1';
    ctx.textAlign = 'center';
    ctx.font = '700 32px Inter, Arial, sans-serif';
    ctx.fillText('atom美', 0, 0);
    ctx.font = '600 18px Inter, Arial, sans-serif';
    ctx.fillText('ATOMY', 0, 22);
    ctx.restore();
  });

  const plainWhite = new THREE.MeshStandardMaterial({ color: 0xf7f7f8, roughness: 0.42, metalness: 0.04 });
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.42, metalness: 0.04 });
  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.36, metalness: 0.04 });

  // Official proportions of R00001 60-sachet box
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.34, 0.42), [
    sideMat,
    sideMat,
    plainWhite,
    plainWhite,
    frontMat,
    plainWhite,
  ]);
  box.position.y = 0.67;
  box.castShadow = true;
  box.receiveShadow = true;
  group.add(box);

  // Small leaning HemoHIM sachet next to the box for rich product storytelling
  const sachetTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f5f6f8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dde2e8';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#8b95a2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 44);
    ctx.lineTo(w - 20, 44);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e7573b';
    ctx.font = '800 50px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HEMO', w / 2, 165);
    ctx.fillText('HIM', w / 2, 215);
    ctx.fillStyle = '#00a8e1';
    ctx.font = '700 22px Inter, Arial, sans-serif';
    ctx.fillText('ATOMY', w / 2, 108);
    ctx.fillStyle = '#5e6570';
    ctx.font = '500 18px Inter, Arial, sans-serif';
    ctx.fillText('20 mL', w / 2, 420);
    ctx.fillStyle = '#e7573b';
    ctx.fillRect(36, 250, w - 72, 6);
  });

  const sachet = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.52, 0.042),
    new THREE.MeshPhysicalMaterial({ map: sachetTex, roughness: 0.25, metalness: 0.14, clearcoat: 0.6 })
  );
  sachet.position.set(0.54, 0.26, 0.36);
  sachet.rotation.y = -0.26;
  sachet.rotation.z = -0.05;
  sachet.castShadow = true;
  group.add(sachet);

  return group;
}

// --- Product 2: R00227 Atomy Absolute CellActive Ampoule ---
function buildAmpoule(THREE, makeTex) {
  const bottle = new THREE.Group();

  const bottlePrintTex = makeTex(768, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    ctx.strokeStyle = 'rgba(220, 244, 255, 0.9)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 205, 200);
    ctx.lineTo(cx + 205, 200);
    ctx.moveTo(cx - 205, 396);
    ctx.lineTo(cx + 205, 396);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 18, 66, 0.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffffff';

    ctx.font = '700 82px Inter, Arial, sans-serif';
    ctx.fillText('A T O M Y', cx, 286);
    ctx.font = '700 72px Inter, Arial, sans-serif';
    ctx.fillText('ABSOLUTE', cx, 368);
    ctx.font = '600 50px Inter, Arial, sans-serif';
    ctx.fillText('CellActive', cx, 610);
    ctx.font = '700 62px Inter, Arial, sans-serif';
    ctx.fillText('AMPOULE', cx, 678);
    ctx.font = '600 34px Inter, Arial, sans-serif';
    ctx.fillText('1.4 FL. OZ.  40 mL', cx, 956);
    ctx.shadowBlur = 0;
  });

  const heelPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.355, 0.03),
    new THREE.Vector2(0.365, 0.095),
    new THREE.Vector2(0.362, 0.145),
    new THREE.Vector2(0.295, 0.145),
    new THREE.Vector2(0.0, 0.12),
  ];
  const heel = new THREE.Mesh(
    new THREE.LatheGeometry(heelPts, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0x003799,
      emissive: 0x001b5c,
      emissiveIntensity: 0.42,
      roughness: 0.12,
      metalness: 0.10,
      clearcoat: 1.0,
    })
  );
  heel.castShadow = true;
  bottle.add(heel);

  const caustic = new THREE.Mesh(
    new THREE.TorusGeometry(0.325, 0.021, 14, 48),
    new THREE.MeshBasicMaterial({ color: 0x22d3ff, transparent: true, opacity: 0.62 })
  );
  caustic.rotation.x = Math.PI / 2;
  caustic.position.y = 0.14;
  bottle.add(caustic);

  const essence = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.318, 1.06, 48),
    new THREE.MeshStandardMaterial({
      color: 0x004ec7,
      emissive: 0x0037a8,
      emissiveIntensity: 0.48,
      roughness: 0.22,
      metalness: 0.1,
    })
  );
  essence.position.y = 0.66;
  bottle.add(essence);

  const pipette = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.021, 0.96, 12),
    new THREE.MeshStandardMaterial({ color: 0xd0eeff, roughness: 0.2, transparent: true, opacity: 0.6 })
  );
  pipette.position.set(0.10, 0.72, 0.16);
  bottle.add(pipette);

  const glassPts = [
    new THREE.Vector2(0.362, 0.12),
    new THREE.Vector2(0.352, 0.38),
    new THREE.Vector2(0.33, 0.70),
    new THREE.Vector2(0.308, 1.02),
    new THREE.Vector2(0.292, 1.22),
    new THREE.Vector2(0.278, 1.27),
  ];
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(glassPts, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0x005ee0,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.56,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
    })
  );
  glass.castShadow = true;
  bottle.add(glass);

  const printCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.306, 0.370, 1.02, 48, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    new THREE.MeshBasicMaterial({ map: bottlePrintTex, transparent: true, alphaTest: 0.04, depthWrite: true })
  );
  printCone.position.y = 0.65;
  printCone.renderOrder = 3;
  bottle.add(printCone);

  // 22-rib white conical cap
  const capPts = [];
  const yBot = 1.26;
  const yTop = 1.94;
  const rBot = 0.296;
  const rTop = 0.228;
  const ribCount = 22;
  const steps = ribCount * 4;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = yBot + (yTop - yBot) * t;
    const baseR = rBot + (rTop - rBot) * t;
    const grooveMask = t > 0.04 && t < 0.94 ? 1 : 0;
    capPts.push(new THREE.Vector2(baseR + grooveMask * Math.sin(t * ribCount * Math.PI * 2) * 0.0055, y));
  }
  capPts.push(new THREE.Vector2(0.225, 1.96));
  capPts.push(new THREE.Vector2(0.186, 1.96));
  capPts.push(new THREE.Vector2(0.182, 1.94));
  const whiteCap = new THREE.Mesh(
    new THREE.LatheGeometry(capPts, 64),
    new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.38, metalness: 0.04 })
  );
  whiteCap.castShadow = true;
  bottle.add(whiteCap);

  const bezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.186, 0.024, 36),
    new THREE.MeshStandardMaterial({ color: 0xbcb9b4, roughness: 0.24, metalness: 0.88 })
  );
  bezel.position.y = 1.965;
  bottle.add(bezel);

  const domePts = [];
  for (let i = 0; i <= 12; i += 1) {
    const u = i / 12;
    domePts.push(new THREE.Vector2(0.176 * Math.sin(u * Math.PI * 0.5), 1.968 + 0.036 * Math.cos(u * Math.PI * 0.5)));
  }
  const pushBtn = new THREE.Mesh(
    new THREE.LatheGeometry(domePts.reverse(), 36),
    new THREE.MeshStandardMaterial({ color: 0xeac9b2, roughness: 0.22, metalness: 0.72 })
  );
  bottle.add(pushBtn);

  return bottle;
}

// --- Product 3: R00111 Atomy Alaska E-Omega 3 jar + 2 translucent golden 3D capsules ---
function buildAlaskaOmega3(THREE, makeTex) {
  const group = new THREE.Group();

  const labelTex = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f5f9fc';
    ctx.fillRect(0, 0, w, h);

    // Center hero panel facing camera (around x = 512)
    const cx = w / 2;

    // Soft icy-blue circular graphic matching R00111 official bottle
    const cg = ctx.createRadialGradient(cx, 250, 20, cx, 250, 170);
    cg.addColorStop(0, '#c8e9f6');
    cg.addColorStop(1, '#e8f5fb');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, 248, 165, 0, Math.PI * 2);
    ctx.fill();

    // Stylized Alaskan mountain silhouette
    ctx.fillStyle = '#0c5d87';
    ctx.beginPath();
    ctx.moveTo(cx - 120, 222);
    ctx.lineTo(cx - 65, 168);
    ctx.lineTo(cx - 32, 198);
    ctx.lineTo(cx + 8, 152);
    ctx.lineTo(cx + 52, 212);
    ctx.lineTo(cx - 120, 222);
    ctx.fill();
    // Snow caps
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx + 8, 152);
    ctx.lineTo(cx - 6, 172);
    ctx.lineTo(cx + 12, 168);
    ctx.lineTo(cx + 22, 178);
    ctx.closePath();
    ctx.fill();

    // Blue wave line across label
    ctx.strokeStyle = '#0078b8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 210, 222);
    ctx.quadraticCurveTo(cx - 140, 205, cx - 80, 224);
    ctx.stroke();

    // Small silver Alaskan salmon silhouette
    ctx.fillStyle = '#4e6f82';
    ctx.beginPath();
    ctx.ellipse(cx + 106, 218, 30, 10, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 132, 218);
    ctx.lineTo(cx + 150, 207);
    ctx.lineTo(cx + 148, 229);
    ctx.closePath();
    ctx.fill();

    // Atomy logo + GMP badge
    ctx.fillStyle = '#00a8e1';
    ctx.textAlign = 'right';
    ctx.font = '700 32px Inter, Arial, sans-serif';
    ctx.fillText('atom美', cx + 178, 92);
    ctx.font = '600 18px Inter, Arial, sans-serif';
    ctx.fillText('ATOMY', cx + 178, 114);

    ctx.strokeStyle = '#8b97a2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 135, 96, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5a6672';
    ctx.textAlign = 'center';
    ctx.font = '700 18px Inter, Arial, sans-serif';
    ctx.fillText('GMP', cx - 135, 102);

    // Bold Russian title matching R00111
    ctx.fillStyle = '#074568';
    ctx.textAlign = 'center';
    ctx.font = '800 50px Inter, Arial, sans-serif';
    ctx.fillText('АЛЯСКА', cx, 274);
    ctx.fillText('Е-ОМЕГА 3', cx, 326);

    // Two painted golden softgel capsules
    const drawCap = (x, y, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      const lg = ctx.createLinearGradient(-28, -14, 28, 14);
      lg.addColorStop(0, '#f7e672');
      lg.addColorStop(0.5, '#e8bc2a');
      lg.addColorStop(1, '#c48f0c');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(-6, -5, 12, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCap(cx + 84, 355, -0.25);
    drawCap(cx + 122, 378, -0.15);

    ctx.fillStyle = '#18374b';
    ctx.font = '600 21px Inter, Arial, sans-serif';
    ctx.fillText('Биологически активная добавка к пище', cx, 426);
    ctx.fillStyle = '#5a7284';
    ctx.font = '500 20px Inter, Arial, sans-serif';
    ctx.fillText('(99 г) 550 мг X 180 капсул', cx, 456);

    // Subtle side accent bands
    ctx.fillStyle = '#0c7fb8';
    ctx.fillRect(0, 0, 96, h);
    ctx.fillRect(w - 96, 0, 96, h);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '600 18px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OMEGA-3', 48, 260);
    ctx.fillText('EPA·DHA', w - 48, 260);
  });

  // White glossy pill bottle body via LatheGeometry
  const jarPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.37, 0.0),
    new THREE.Vector2(0.415, 0.05),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.42, 0.96),
    new THREE.Vector2(0.39, 1.07),
    new THREE.Vector2(0.32, 1.13),
    new THREE.Vector2(0.315, 1.19),
    new THREE.Vector2(0.0, 1.19),
  ];
  const jar = new THREE.Mesh(
    new THREE.LatheGeometry(jarPts, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, roughness: 0.24, metalness: 0.04, clearcoat: 0.72 })
  );
  jar.castShadow = true;
  jar.receiveShadow = true;
  group.add(jar);

  // Wrap-around crisp label rotated so center faces camera (+Z)
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.424, 0.424, 0.76, 48, 1, true),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.32, metalness: 0.04 })
  );
  label.position.y = 0.54;
  label.rotation.y = Math.PI; // Align canvas center (u=0.5) to +Z
  group.add(label);

  // Ribbed white screw cap
  const capGroup = new THREE.Group();
  capGroup.position.y = 1.29;
  const capCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.352, 0.358, 0.22, 48),
    new THREE.MeshStandardMaterial({ color: 0xf2f4f7, roughness: 0.36, metalness: 0.03 })
  );
  capCore.castShadow = true;
  capGroup.add(capCore);

  const ribCount = 40;
  for (let i = 0; i < ribCount; i += 1) {
    const a = (i / ribCount) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.20, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xe3e7ed, roughness: 0.42 })
    );
    rib.position.set(Math.cos(a) * 0.355, 0, Math.sin(a) * 0.355);
    rib.rotation.y = -a;
    capGroup.add(rib);
  }
  group.add(capGroup);

  // Two sparkling translucent golden amber 3D Omega-3 capsules resting in front
  const capsuleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c828,
    emissive: 0x996500,
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  [
    { x: -0.22, z: 0.56, ry: 0.65 },
    { x: -0.02, z: 0.62, ry: -0.45 },
  ].forEach((p) => {
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.13, 10, 16), capsuleMat);
    cap.rotation.z = Math.PI / 2;
    cap.rotation.y = p.ry;
    cap.position.set(p.x, 0.068, p.z);
    cap.castShadow = true;
    group.add(cap);
  });

  return group;
}

// --- Wrapped festive gift box with ribbon & bow ---
function buildGiftBox(THREE, w, h, d, bodyColor, ribbonMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: 0.32, metalness: 0.18, clearcoat: 0.55 })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.07, h * 0.22, d * 1.07),
    new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: 0.28, metalness: 0.22, clearcoat: 0.65 })
  );
  lid.position.y = h * 0.92;
  lid.castShadow = true;
  g.add(lid);

  // Crossed ribbons
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.09, h * 1.04, Math.min(w, d) * 0.18), ribbonMat);
  r1.position.y = h * 0.52;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.18, h * 1.04, d * 1.09), ribbonMat);
  r2.position.y = h * 0.52;
  g.add(r2);

  // Bow loops on top
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 16), ribbonMat);
    loop.position.set(Math.cos(a) * 0.075, h * 1.08, Math.sin(a) * 0.075);
    loop.rotation.y = -a;
    loop.rotation.x = 0.55;
    g.add(loop);
  }
  return g;
}

// --- Main scene builder exported to Hero3D.jsx ---
export function buildNewYear2027Scene(THREE, renderer, canvas) {
  const disposeTextures = [];
  const makeTex = makeTexFactory(THREE, disposeTextures);
  const textureLoader = new THREE.TextureLoader();

  const scene = new THREE.Scene();

  // Studio PMREM reflections for crystal-clear glass, gold, ornaments & holo foil
  const envRT = buildStudioEnv(THREE, renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
  camera.position.set(0.08, 2.72, 10.6);
  camera.lookAt(0.0, 1.50, -0.22);

  // Warm-cool premium festive lighting
  scene.add(new THREE.AmbientLight(0xdce8ff, 0.62));
  scene.add(new THREE.HemisphereLight(0xf6f9ff, 0x2b1f14, 0.78));

  const key = new THREE.DirectionalLight(0xfff6e3, 1.75);
  key.position.set(-4.5, 6.8, 6.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 22;
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -2;
  key.shadow.bias = -0.0006;
  scene.add(key);

  const rimCyan = new THREE.DirectionalLight(0x52caff, 1.25);
  rimCyan.position.set(5.0, 2.8, 1.5);
  scene.add(rimCyan);

  const warmTreeGlow = new THREE.PointLight(0xffcb66, 2.2, 9.5, 1.6);
  warmTreeGlow.position.set(-1.35, 2.9, -0.8);
  scene.add(warmTreeGlow);

  const holoMat = createHoloFoilMaterial(THREE, 0xf2cb64, 9.5);
  const holoMatPink = createHoloFoilMaterial(THREE, 0xefb49a, 11.0);
  const fairyMatList = [];

  const stage = new THREE.Group();
  scene.add(stage);

  // --- Tiered snowy festive podium ---
  const podiumR = 2.68;
  const podiumMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b2542,
    roughness: 0.28,
    metalness: 0.28,
    clearcoat: 0.75,
  });
  const mainPodium = new THREE.Mesh(new THREE.CylinderGeometry(podiumR, podiumR + 0.16, 0.44, 64), podiumMat);
  mainPodium.position.y = -0.22;
  mainPodium.receiveShadow = true;
  stage.add(mainPodium);

  // Holographic XUXU-style gold trim rings around podium
  const rimTop = new THREE.Mesh(new THREE.TorusGeometry(podiumR + 0.008, 0.044, 12, 80), holoMat);
  rimTop.rotation.x = Math.PI / 2;
  rimTop.position.y = 0.01;
  stage.add(rimTop);

  const rimBot = new THREE.Mesh(new THREE.TorusGeometry(podiumR + 0.152, 0.036, 10, 80), holoMat);
  rimBot.rotation.x = Math.PI / 2;
  rimBot.position.y = -0.41;
  stage.add(rimBot);

  // Sculpted white sparkling snow blanket on top of the podium
  const snowGeo = new THREE.CylinderGeometry(podiumR - 0.06, podiumR - 0.04, 0.09, 64, 1);
  const snowPos = snowGeo.attributes.position;
  for (let i = 0; i < snowPos.count; i += 1) {
    const x = snowPos.getX(i);
    const y = snowPos.getY(i);
    const z = snowPos.getZ(i);
    if (y > 0) {
      const r = Math.hypot(x, z);
      const drift = Math.sin(x * 1.45) * Math.cos(z * 1.35) * 0.034 + Math.max(0, (r - 1.55) * 0.022);
      snowPos.setY(i, y + drift);
    }
  }
  snowGeo.computeVertexNormals();
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.48,
    metalness: 0.04,
  });
  const snowLayer = new THREE.Mesh(snowGeo, snowMat);
  snowLayer.position.y = 0.01;
  snowLayer.receiveShadow = true;
  stage.add(snowLayer);

  // Elevated rear-left display riser neatly centered under HemoHIM
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.24, 48), podiumMat);
  riser.position.set(-1.02, 0.16, 0.28);
  riser.castShadow = true;
  riser.receiveShadow = true;
  stage.add(riser);
  const riserRim = new THREE.Mesh(new THREE.TorusGeometry(0.925, 0.022, 10, 48), holoMat);
  riserRim.rotation.x = Math.PI / 2;
  riserRim.position.set(-1.02, 0.262, 0.28);
  stage.add(riserRim);

  // Curved front ribbon plaque with crisp XUXU-style holographic gold lettering "ATOMY · 2027"
  const plaqueTex = makeTex(1024, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#c7932e');
    bg.addColorStop(0.24, '#f8e59a');
    bg.addColorStop(0.50, '#a8e8cd');
    bg.addColorStop(0.76, '#f6bdd2');
    bg.addColorStop(1, '#cf9932');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 12, w, h - 24);

    // Prismatic triangular shards inside foil ribbon
    for (let i = 0; i < 72; i += 1) {
      const rx = (i * 19) % w;
      const ry = 12 + ((i * 37) % (h - 24));
      const hues = ['rgba(255,255,255,0.52)', 'rgba(110,255,210,0.42)', 'rgba(255,155,210,0.40)', 'rgba(255,236,130,0.52)'];
      ctx.fillStyle = hues[i % hues.length];
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 46, ry - 18);
      ctx.lineTo(rx + 28, ry + 42);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255, 250, 224, 0.88)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 14, w - 8, h - 28);

    ctx.fillStyle = '#071a33';
    ctx.textAlign = 'center';
    ctx.font = '800 84px Inter, Arial, sans-serif';
    ctx.fillText('ATOMY  ·  2 0 2 7', w / 2, h / 2 + 28);
  });
  const plaque = new THREE.Mesh(
    new THREE.CylinderGeometry(podiumR + 0.08, podiumR + 0.14, 0.30, 48, 1, true, -0.52, 1.04),
    new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, side: THREE.DoubleSide })
  );
  plaque.position.y = -0.21;
  plaque.renderOrder = 4;
  stage.add(plaque);

  // --- Background: Detailed Christmas Tree (rear left, full star visible!) ---
  const { tree, star } = buildChristmasTree(THREE, holoMat, holoMatPink, fairyMatList);
  tree.position.set(-1.12, 0.04, -1.04);
  tree.scale.setScalar(0.84);
  stage.add(tree);

  // --- Background: Detailed Wooden Nutcracker (rear right) ---
  const nutcracker = buildNutcracker(THREE, holoMat);
  nutcracker.position.set(1.36, 0.04, -0.76);
  nutcracker.rotation.y = -0.34;
  nutcracker.scale.setScalar(1.0);
  stage.add(nutcracker);

  // --- Foreground Hero Trio (matched to official Atomy references!) ---
  // 1. R00001 HemoHIM box + mini sachet (left, centered squarely on riser)
  const hemohim = buildHemoHim(THREE, makeTex, textureLoader, disposeTextures);
  hemohim.position.set(-1.02, 0.285, 0.26);
  hemohim.rotation.y = 0.22;
  hemohim.scale.setScalar(0.90);
  stage.add(hemohim);

  // 2. R00227 Absolute CellActive Ampoule (front center)
  const ampoule = buildAmpoule(THREE, makeTex);
  ampoule.position.set(0.08, 0.06, 0.94);
  ampoule.rotation.y = 0.06;
  ampoule.scale.setScalar(1.0);
  stage.add(ampoule);

  // 3. R00111 Alaska E-Omega 3 jar + 2 amber 3D capsules (front right)
  const omega = buildAlaskaOmega3(THREE, makeTex);
  omega.position.set(1.10, 0.06, 0.56);
  omega.rotation.y = -0.22;
  omega.scale.setScalar(0.96);
  stage.add(omega);

  // --- Festive Gift Boxes framing the trio ---
  const gifts = [
    { x: -1.82, z: 0.68, w: 0.48, h: 0.38, d: 0.48, c: 0x9b1124, ry: 0.35 },
    { x: 1.88, z: 0.40, w: 0.44, h: 0.34, d: 0.44, c: 0x0e5e41, ry: -0.42 },
    { x: -0.32, z: -0.68, w: 0.42, h: 0.32, d: 0.42, c: 0x0088cc, ry: 0.18 },
    { x: 0.54, z: -0.92, w: 0.48, h: 0.44, d: 0.48, c: 0x8f1428, ry: 0.52 },
  ];
  gifts.forEach((gf) => {
    const gMesh = buildGiftBox(THREE, gf.w, gf.h, gf.d, gf.c, holoMat);
    gMesh.position.set(gf.x, 0.04, gf.z);
    gMesh.rotation.y = gf.ry;
    stage.add(gMesh);
  });

  // --- Scattered confetti on the snow podium (InstancedMesh) ---
  const groundConfettiCount = 130;
  const confGeo = new THREE.PlaneGeometry(0.085, 0.05);
  const confMat = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.85, side: THREE.DoubleSide });
  const groundConf = new THREE.InstancedMesh(confGeo, confMat, groundConfettiCount);
  const dummy = new THREE.Object3D();
  const cColors = [0xf2c94c, 0xffd778, 0xd82038, 0x22c8ff, 0x80f2c4, 0xf7a2c8];
  const colorTmp = new THREE.Color();
  for (let i = 0; i < groundConfettiCount; i += 1) {
    const r = 0.55 + Math.sqrt(((i * 73) % 1000) / 1000) * 2.25;
    const a = i * 2.39996;
    dummy.position.set(Math.cos(a) * r, 0.082 + Math.random() * 0.015, Math.sin(a) * r);
    dummy.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.25, Math.random() * Math.PI, Math.random() * Math.PI);
    const sc = 0.7 + Math.random() * 0.85;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    groundConf.setMatrixAt(i, dummy.matrix);
    colorTmp.setHex(cColors[i % cColors.length]);
    groundConf.setColorAt(i, colorTmp);
  }
  groundConf.instanceMatrix.needsUpdate = true;
  groundConf.instanceColor.needsUpdate = true;
  stage.add(groundConf);

  // --- Floating golden dust motes (bokeh sparkle like reference) ---
  const dustCount = 150;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSeeds = [];
  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 7.8;
    dustPositions[i * 3 + 1] = -0.3 + Math.random() * 5.2;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.5;
    dustSeeds.push({ speed: 0.14 + Math.random() * 0.24, drift: Math.random() * Math.PI * 2, amp: 0.18 + Math.random() * 0.35 });
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const goldDustTex = makeGlowSpriteTex(THREE, disposeTextures, 'rgba(255,248,200,1)', 'rgba(255,200,82,0.55)');
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.25,
      map: goldDustTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(dustPoints);

  // --- Soft falling white snow ---
  const snowCount = 110;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSeeds = [];
  for (let i = 0; i < snowCount; i += 1) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 8.2;
    snowPositions[i * 3 + 1] = Math.random() * 5.5;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 5.6;
    snowSeeds.push({ fall: 0.34 + Math.random() * 0.42, phase: Math.random() * Math.PI * 2 });
  }
  const snowPGeo = new THREE.BufferGeometry();
  snowPGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowSpriteTex = makeGlowSpriteTex(THREE, disposeTextures, 'rgba(255,255,255,1)', 'rgba(215,240,255,0.45)');
  const snowPoints = new THREE.Points(
    snowPGeo,
    new THREE.PointsMaterial({
      size: 0.13,
      map: snowSpriteTex,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    })
  );
  scene.add(snowPoints);

  // --- Tumbling airborne holographic confetti ---
  const airConfCount = 38;
  const airConfData = [];
  const airConf = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.11, 0.065),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    airConfCount
  );
  for (let i = 0; i < airConfCount; i += 1) {
    airConfData.push({
      x: (Math.random() - 0.5) * 5.8,
      y: 0.6 + Math.random() * 4.2,
      z: (Math.random() - 0.5) * 3.6,
      vy: 0.25 + Math.random() * 0.28,
      rx: Math.random() * 4,
      ry: Math.random() * 4,
      rz: Math.random() * 4,
      vrx: (Math.random() - 0.5) * 3.2,
      vry: (Math.random() - 0.5) * 2.6,
      phase: Math.random() * Math.PI * 2,
    });
    colorTmp.setHex(cColors[i % cColors.length]);
    airConf.setColorAt(i, colorTmp);
  }
  airConf.instanceColor.needsUpdate = true;
  scene.add(airConf);

  // --- Resize & drag/scroll camera orbit ---
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull camera back adaptively so full tree star + entire circular podium fit cleanly
    camera.position.z = w < 420 ? 12.2 : w < 520 ? 11.4 : 10.6;
    camera.position.y = w < 420 ? 2.85 : 2.65;
    camera.lookAt(0.0, w < 420 ? 1.56 : 1.48, -0.22);
    camera.updateProjectionMatrix();
  };
  resize();

  let dragging = false;
  let lastX = 0;
  let targetRotY = 0.05;
  let rotY = 0.05;

  const onDown = (e) => {
    dragging = true;
    lastX = e.clientX;
  };
  const onMove = (e) => {
    if (!dragging) return;
    targetRotY += (e.clientX - lastX) * 0.009;
    lastX = e.clientX;
  };
  const onUp = () => {
    dragging = false;
  };
  const onScroll = () => {
    if (!dragging) targetRotY = 0.05 + Math.min(window.scrollY * 0.001, 0.55);
  };

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', onScroll, { passive: true });

  const clock = new THREE.Clock();
  let lastT = 0;

  const update = () => {
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, t - lastT);
    lastT = t;

    // Update holographic foil iridescent shimmer
    holoMat.uniforms.uTime.value = t;
    holoMatPink.uniforms.uTime.value = t * 1.15;

    // Gentle tree star rotation & fairy lights twinkle
    star.rotation.y = t * 0.65;
    warmTreeGlow.intensity = 2.0 + Math.sin(t * 2.1) * 0.35;
    for (let i = 0; i < fairyMatList.length; i += 1) {
      const f = fairyMatList[i];
      const pulse = 0.62 + 0.38 * Math.sin(t * 3.2 + f.phase);
      f.mat.color.setRGB(1.0 * pulse, 0.89 * pulse, 0.58 * pulse);
    }

    // Floating golden dust motes
    const dArr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i += 1) {
      const s = dustSeeds[i];
      let y = dArr[i * 3 + 1] - s.speed * dt;
      if (y < -0.3) y = 4.9;
      dArr[i * 3 + 1] = y;
      dArr[i * 3] += Math.sin(t * 0.7 + s.drift) * s.amp * dt * 0.12;
    }
    dustGeo.attributes.position.needsUpdate = true;

    // Falling snow
    const sArr = snowPGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i += 1) {
      const s = snowSeeds[i];
      let y = sArr[i * 3 + 1] - s.fall * dt;
      if (y < -0.3) y = 5.2;
      sArr[i * 3 + 1] = y;
      sArr[i * 3] += Math.sin(t * 0.9 + s.phase) * 0.16 * dt;
    }
    snowPGeo.attributes.position.needsUpdate = true;

    // Tumbling airborne confetti
    for (let i = 0; i < airConfCount; i += 1) {
      const c = airConfData[i];
      c.y -= c.vy * dt;
      if (c.y < 0.08) c.y = 4.6;
      c.rx += c.vrx * dt;
      c.ry += c.vry * dt;
      dummy.position.set(c.x + Math.sin(t * 1.3 + c.phase) * 0.22, c.y, c.z);
      dummy.rotation.set(c.rx, c.ry, c.rz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      airConf.setMatrixAt(i, dummy.matrix);
    }
    airConf.instanceMatrix.needsUpdate = true;

    // Smooth gentle turntable sway so front plaque & hero trio stay centered
    const idleSway = dragging ? 0 : Math.sin(t * 0.42) * 0.14;
    rotY += (targetRotY + idleSway - rotY) * 0.065;
    stage.rotation.y = rotY;
  };

  const dispose = () => {
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('resize', resize);
    window.removeEventListener('scroll', onScroll);
    disposeTextures.forEach((tx) => tx.dispose());
    envRT.dispose();
    holoMat.dispose();
    holoMatPink.dispose();
  };

  return { scene, camera, update, dispose };
}
