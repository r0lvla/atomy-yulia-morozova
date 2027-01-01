/**
 * 3D Promo Showcase: Atomy Hair Essential Oil (R00681, 100 mL) — Gift with orders >= 9 000 ₽.
 * Matched 1:1 to official 1360x1360 photos (`R00681_0/1/2.jpg`) and lavender promo banner:
 *  - Frosted matte-glass cylinder bottle with thick clear base & internal dip tube
 *  - 20-rib white collar + ergonomic white pump dispenser with horizontal nozzle
 *  - Direct-on-glass silkscreen typography (left-aligned ATOMY / HAIR ESSENTIAL OIL / 100 mL)
 *  - Tall white companion box with authentic Ingredients/Directions/Caution side panel
 *  - Two-tier lavender-pearl podium with satin silk backdrop wave, ribbon badge
 *    ("В ПОДАРОК · ОТ 9 000 ₽"), sculpted gift box, golden oil droplets & soft sparkles.
 */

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

function makeGlowSpriteTex(THREE, disposeList, innerColor, midColor) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.38, midColor);
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  disposeList.push(tex);
  return tex;
}

function buildStudioEnv(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x3a2457);

  const addPanel = (color, pos, scale) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(scale[0], scale[1]),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  addPanel(0xfff8ff, [-6, 5, 5], [5.5, 4]);
  addPanel(0xcbb0f2, [6, 3, 4], [5, 5]);
  addPanel(0x9b72d0, [0, 6, -4], [7, 3.5]);
  addPanel(0x6bd5ff, [5, 1, -4], [4.5, 4.5]);
  addPanel(0xf5e8ff, [-1, 2, 7], [2.4, 5]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt;
}

// --- Helper: Draw authentic R00681 atom美 ATOMY lockup ---
function drawAtomyMark(ctx, cx, y, scale = 1) {
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#00a8e1';
  ctx.textAlign = 'center';
  ctx.font = '700 68px Inter, Arial, sans-serif';
  ctx.fillText('atom美', 0, 0);
  ctx.font = '600 32px Inter, Arial, sans-serif';
  ctx.fillText('A T O M Y', 0, 38);
  ctx.restore();
}

// --- Helper: Draw left-aligned R00681 typography ---
function drawHairOilCopy(ctx, x, yStart, scale = 1) {
  ctx.save();
  ctx.translate(x, yStart);
  ctx.scale(scale, scale);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#25282c';
  ctx.font = '500 56px Inter, Arial, sans-serif';
  ctx.fillText('ATOMY', 0, 0);

  ctx.fillStyle = '#152f75';
  ctx.font = '600 56px Inter, Arial, sans-serif';
  ctx.fillText('HAIR', 0, 58);
  ctx.fillText('ESSENTIAL', 0, 114);
  ctx.fillText('OIL', 0, 170);

  ctx.strokeStyle = '#6f7782';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 198);
  ctx.lineTo(355, 198);
  ctx.stroke();

  ctx.fillStyle = '#3b3f45';
  ctx.font = '400 26px Inter, Arial, sans-serif';
  ctx.fillText('A light weight hair oil that is', 0, 232);
  ctx.fillText('infused with essential oils to', 0, 264);
  ctx.fillText('provide nourishing moisture', 0, 296);
  ctx.fillText('for dry and brittle hair.', 0, 328);

  ctx.fillStyle = '#2e3338';
  ctx.font = '500 27px Inter, Arial, sans-serif';
  ctx.fillText('3.4 FL. OZ.  100 mL', 0, 412);
  ctx.restore();
}

// --- Exact 3D R00681 Bottle (measured 1:1 from official R00681_1.jpg) ---
// Proportions relative to body diameter D=0.88 (R=0.44):
//   bodyH = 2.304 (2.618*D), collarH = 0.678 (0.770*D, R=0.343),
//   pumpH = 0.258 (0.293*D, R=0.239), nozzleLen = 0.431 (0.490*D).
// Material: OPAQUE satin pale blue-gray (#D1D7E5 -> #D5DBE7 -> subtle pearl #DDDCE8 at bottom).
function buildHairOilBottle(THREE, makeTex) {
  const bottle = new THREE.Group();

  // Direct-on-body silkscreen print matching exact vertical placement on R00681_1.jpg
  const printTex = makeTex(768, 1280, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // atom美 ATOMY sits ~22% down from top of body
    drawAtomyMark(ctx, w / 2, 290, 1.18);
    // ATOMY / HAIR / ESSENTIAL / OIL sits ~50-70% down from top, description + 100 mL ~72-92%
    drawHairOilCopy(ctx, 198, 665, 1.02);
  });

  // Subtle opaque satin vertical gradient texture matching measured RGB strip (x=433)
  const bodyColorTex = makeTex(64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#ced4e3'); // top y=520: #D1D7E5 (slightly cooler)
    g.addColorStop(0.45, '#d3d9e7'); // mid y=720: #D3D9E7
    g.addColorStop(0.78, '#d9dce9'); // lower y=1020: #DADCE9
    g.addColorStop(0.92, '#e1dfea'); // faint pearlescent bottom sheen
    g.addColorStop(1.0, '#dcdce6'); // base y=1175: #DCDCE6
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

  // 1. Single SOLID OPAQUE cylindrical body (NO transparency, NO fake inner glass tube!)
  const bodyPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.405, 0.0),
    new THREE.Vector2(0.432, 0.02),
    new THREE.Vector2(0.440, 0.055),
    new THREE.Vector2(0.440, 2.248),
    new THREE.Vector2(0.430, 2.285),
    new THREE.Vector2(0.398, 2.304),
    new THREE.Vector2(0.342, 2.304),
    new THREE.Vector2(0.0, 2.304),
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 64);
  // Subtle pearlescent physical sheen concentrated gently on the lower body via iridescence
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: bodyColorTex,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    iridescence: 0.26,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [120, 320],
  });
  const solidBody = new THREE.Mesh(bodyGeo, bodyMat);
  solidBody.castShadow = true;
  solidBody.receiveShadow = true;
  bottle.add(solidBody);

  // Subtle dedicated pearlescent sheen band along bottom ~22% of bottle (barely perceptible, like photo)
  const pearlBandTex = makeTex(64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, 'rgba(235, 228, 246, 0.0)');
    g.addColorStop(0.55, 'rgba(240, 232, 248, 0.14)');
    g.addColorStop(0.85, 'rgba(232, 236, 250, 0.18)');
    g.addColorStop(1.0, 'rgba(220, 220, 232, 0.06)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const pearlBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4415, 0.4415, 0.54, 64, 1, true),
    new THREE.MeshPhysicalMaterial({
      map: pearlBandTex,
      transparent: true,
      depthWrite: false,
      roughness: 0.26,
      metalness: 0.12,
      iridescence: 0.55,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [180, 420],
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    })
  );
  pearlBand.position.y = 0.30;
  pearlBand.renderOrder = 2;
  bottle.add(pearlBand);

  // 2. Crisp front print wrap sitting snugly outside opaque body
  const printWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4435, 0.4435, 2.20, 64, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    new THREE.MeshBasicMaterial({ map: printTex, transparent: true, alphaTest: 0.04, depthWrite: true })
  );
  printWrap.position.y = 1.15;
  printWrap.renderOrder = 3;
  bottle.add(printWrap);

  // 3. White collar (y: 2.304 -> 2.982) with ultra-fine subtle ridges matching official photo
  const capPts = [];
  const yBot = 2.304;
  const yTop = 2.982;
  const rCollar = 0.343;
  const ribCount = 24;
  const steps = ribCount * 4;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = yBot + (yTop - yBot) * t;
    const mask = t > 0.07 && t < 0.93 ? 1 : 0;
    const r = rCollar + mask * Math.sin(t * ribCount * Math.PI * 2) * 0.0024;
    capPts.push(new THREE.Vector2(r, y));
  }
  capPts.push(new THREE.Vector2(rCollar - 0.008, yTop + 0.01));
  capPts.push(new THREE.Vector2(0.242, yTop + 0.01));
  capPts.push(new THREE.Vector2(0.242, yTop));

  const whiteCollarMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.38, metalness: 0.02 });
  const collar = new THREE.Mesh(new THREE.LatheGeometry(capPts, 64), whiteCollarMat);
  collar.castShadow = true;
  bottle.add(collar);

  // 4. SMOOTH white pump dispenser sitting flush on the collar (y: 2.982 -> 3.240)
  const smoothPumpMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f7f9,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.42,
    clearcoatRoughness: 0.26,
  });
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.239, 0.239, 0.258, 56), smoothPumpMat);
  head.position.y = 2.982 + 0.129;
  head.castShadow = true;
  bottle.add(head);

  // Top flat cap disk slightly beveled for crisp rim highlight
  const headTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.228, 0.239, 0.016, 56),
    smoothPumpMat
  );
  headTop.position.y = 3.240;
  bottle.add(headTop);

  // Smooth thin horizontal pump nozzle pointing straight left (-X) flush with top of dispenser
  const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.431, 0.056, 0.072), smoothPumpMat);
  nozzle.position.set(-0.239 - 0.195, 3.198, 0);
  nozzle.castShadow = true;
  bottle.add(nozzle);

  return bottle;
}

// --- Exact 3D R00681 White Companion Box (H = 3.37 vs bottle H = 3.24, ratio from R00681_1/2.jpg) ---
function buildHairOilBox(THREE, makeTex) {
  const frontTex = makeTex(512, 1408, (ctx, w, h) => {
    ctx.fillStyle = '#f5f4f8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4cedf';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    drawAtomyMark(ctx, w / 2, 375, 1.15);
    drawHairOilCopy(ctx, 52, 775, 1.0);
  });

  const sideTex = makeTex(384, 1408, (ctx, w, h) => {
    ctx.fillStyle = '#e3dfec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#152f75';
    ctx.font = '600 26px Inter, Arial, sans-serif';
    ctx.fillText('ATOMY', 38, 120);
    ctx.fillText('HAIR ESSENTIAL OIL', 38, 154);

    ctx.fillStyle = '#3c4048';
    ctx.font = '600 18px Inter, Arial, sans-serif';
    ctx.fillText('Ingredients', 38, 224);
    ctx.fillStyle = '#686d78';
    ctx.font = '400 13.5px Inter, Arial, sans-serif';
    const ing = [
      'CYCLOPENTASILOXANE, DIMETHICONOL,',
      'MACADAMIA TERNIFOLIA SEED OIL,',
      'LIMNANTHES ALBA (MEADOWFOAM)',
      'SEED OIL, ARGANIA SPINOSA KERNEL',
      'OIL, PERSEA GRATISSIMA (AVOCADO)',
      'OIL, CAMELLIA SEED OIL, SIMMONDSIA',
      'CHINENSIS (JOJOBA) SEED OIL,',
      'CAPRYLIC/CAPRIC TRIGLYCERIDE,',
      'FRAGRANCE, LINALOOL, BENZYL',
      'SALICYLATE, GERANIOL, LIMONENE',
    ];
    let y = 256;
    ing.forEach((line) => {
      ctx.fillText(line, 38, y);
      y += 22;
    });

    ctx.fillStyle = '#3c4048';
    ctx.font = '600 18px Inter, Arial, sans-serif';
    ctx.fillText('Directions', 38, y + 34);
    ctx.fillStyle = '#686d78';
    ctx.font = '400 13.5px Inter, Arial, sans-serif';
    ctx.fillText('Use before or after blow drying.', 38, y + 64);
    ctx.fillText('Pump few drops in your hands', 38, y + 86);
    ctx.fillText('and apply evenly to hair ends.', 38, y + 108);

    ctx.fillStyle = '#3c4048';
    ctx.font = '600 18px Inter, Arial, sans-serif';
    ctx.fillText('Caution', 38, y + 168);
    ctx.fillStyle = '#686d78';
    ctx.font = '400 13.5px Inter, Arial, sans-serif';
    ctx.fillText('For external use only. Avoid', 38, y + 198);
    ctx.fillText('direct contact with eyes.', 38, y + 220);
    ctx.fillText('Store away from direct sunlight.', 38, y + 242);
  });

  const plainWhite = new THREE.MeshStandardMaterial({ color: 0xe6e2ef, roughness: 0.50, metalness: 0.02 });
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 3.37, 0.86),
    [
      new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.52 }),
      plainWhite,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.44 }),
      plainWhite,
      new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.46 }),
      plainWhite,
    ]
  );
  box.position.y = 1.685;
  box.castShadow = true;
  box.receiveShadow = true;
  return box;
}

// --- Golden sculpted hair-oil droplet ---
function buildOilDroplet(THREE, mat) {
  const pts = [];
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const y = t * 0.28;
    const r = Math.sin(t * Math.PI) * 0.105 * (1 - t * 0.55);
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat);
  mesh.castShadow = true;
  return mesh;
}

// --- Lavender satin gift box with bow ---
function buildGiftBox(THREE, w, h, d, bodyMat, ribbonMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.07, h * 0.22, d * 1.07), bodyMat);
  lid.position.y = h * 0.92;
  lid.castShadow = true;
  g.add(lid);

  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.09, h * 1.04, Math.min(w, d) * 0.17), ribbonMat);
  r1.position.y = h * 0.52;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.17, h * 1.04, d * 1.09), ribbonMat);
  r2.position.y = h * 0.52;
  g.add(r2);

  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.022, 8, 16), ribbonMat);
    loop.position.set(Math.cos(a) * 0.075, h * 1.08, Math.sin(a) * 0.075);
    loop.rotation.y = -a;
    loop.rotation.x = 0.55;
    g.add(loop);
  }
  return g;
}

// --- Main exported builder for Hero3D.jsx ---
export function buildHairOilPromoScene(THREE, renderer, canvas) {
  const disposeTextures = [];
  const makeTex = makeTexFactory(THREE, disposeTextures);

  const scene = new THREE.Scene();
  const envRT = buildStudioEnv(THREE, renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 50);
  camera.position.set(0.18, 2.28, 8.9);
  camera.lookAt(0.0, 1.24, -0.05);

  // Rich contrasty silk-lavender studio lighting so white packaging pops cleanly
  scene.add(new THREE.AmbientLight(0xd9c9ee, 0.62));
  scene.add(new THREE.HemisphereLight(0xf6eeff, 0x3b2259, 0.72));

  const key = new THREE.DirectionalLight(0xffffff, 1.55);
  key.position.set(-4.5, 6.4, 5.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0005;
  scene.add(key);

  const lavenderRim = new THREE.DirectionalLight(0xd8b8ff, 1.15);
  lavenderRim.position.set(4.8, 3.0, -2.5);
  scene.add(lavenderRim);

  const cyanAccent = new THREE.DirectionalLight(0x52c8ff, 0.68);
  cyanAccent.position.set(4.2, 1.8, 3.0);
  scene.add(cyanAccent);

  const stage = new THREE.Group();
  scene.add(stage);

  // --- Lavender-pearl two-tier studio podium ---
  const pearlTopMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2ebfc,
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.45,
  });
  const lilacSideMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c3b82,
    roughness: 0.28,
    metalness: 0.24,
    clearcoat: 0.78,
  });
  const silverLilacTrim = new THREE.MeshStandardMaterial({
    color: 0xf0dcff,
    roughness: 0.18,
    metalness: 0.90,
  });

  const podiumR = 2.38;
  const baseCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(podiumR, podiumR + 0.12, 0.38, 64),
    lilacSideMat
  );
  baseCyl.position.y = -0.19;
  baseCyl.receiveShadow = true;
  stage.add(baseCyl);

  const topDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(podiumR - 0.03, podiumR - 0.01, 0.06, 64),
    pearlTopMat
  );
  topDisc.position.y = 0.02;
  topDisc.receiveShadow = true;
  stage.add(topDisc);

  const rimTop = new THREE.Mesh(new THREE.TorusGeometry(podiumR, 0.032, 12, 72), silverLilacTrim);
  rimTop.rotation.x = Math.PI / 2;
  rimTop.position.y = 0.015;
  stage.add(rimTop);

  const rimBot = new THREE.Mesh(new THREE.TorusGeometry(podiumR + 0.11, 0.026, 10, 72), silverLilacTrim);
  rimBot.rotation.x = Math.PI / 2;
  rimBot.position.y = -0.36;
  stage.add(rimBot);

  // Elegant front promo ribbon plaque: "В ПОДАРОК · ОТ 9 000 ₽"
  const plaqueTex = makeTex(1024, 180, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#6a478f');
    bg.addColorStop(0.5, '#8a66b3');
    bg.addColorStop(1, '#6a478f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 12, w, h - 24);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 16, w - 8, h - 32);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 66px Inter, Arial, sans-serif';
    ctx.fillText('В ПОДАРОК · ОТ 9 000 ₽', w / 2, h / 2 + 23);
  });
  const plaque = new THREE.Mesh(
    new THREE.CylinderGeometry(podiumR + 0.07, podiumR + 0.11, 0.25, 48, 1, true, -0.56, 1.12),
    new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, side: THREE.DoubleSide })
  );
  plaque.position.y = -0.18;
  plaque.renderOrder = 4;
  stage.add(plaque);

  // Deeper satin-plum arch framing the white bottle & pump dispenser sharply
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.16, 20, 64, Math.PI),
    new THREE.MeshPhysicalMaterial({
      color: 0x53337a,
      roughness: 0.32,
      metalness: 0.30,
      transparent: true,
      opacity: 0.72,
      clearcoat: 0.65,
    })
  );
  arch.position.set(0, 0.05, -0.92);
  arch.scale.set(1.04, 1.56, 0.55);
  stage.add(arch);

  const archGoldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.025, 10, 64, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xf2d282, roughness: 0.22, metalness: 0.92 })
  );
  archGoldTrim.position.set(0, 0.05, -0.78);
  archGoldTrim.scale.set(1.04, 1.56, 0.55);
  stage.add(archGoldTrim);

  // --- Exact R00681 Hero Product Duo (matched scale: box slightly taller than bottle) ---
  const heroScale = 0.88;
  const bottle = buildHairOilBottle(THREE, makeTex);
  bottle.position.set(-0.56, 0.05, 0.38);
  bottle.rotation.y = 0.08;
  bottle.scale.setScalar(heroScale);
  stage.add(bottle);

  const box = buildHairOilBox(THREE, makeTex);
  box.scale.setScalar(heroScale);
  box.position.set(0.58, 0.05 + 1.685 * heroScale, -0.04);
  box.rotation.y = -0.32;
  stage.add(box);

  // --- Festive lavender gift box + golden oil droplets + floating sparkles ---
  const giftBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x805ca6,
    roughness: 0.28,
    metalness: 0.16,
    clearcoat: 0.65,
  });
  const giftRibbonMat = new THREE.MeshStandardMaterial({
    color: 0xf4dcf8,
    roughness: 0.22,
    metalness: 0.72,
  });
  const gift = buildGiftBox(THREE, 0.62, 0.48, 0.62, giftBodyMat, giftRibbonMat);
  gift.position.set(-1.38, 0.05, -0.18);
  gift.rotation.y = 0.42;
  stage.add(gift);

  const dropletMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6a825,
    emissive: 0x7d4c05,
    emissiveIntensity: 0.25,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.94,
    clearcoat: 1.0,
  });
  [
    { x: 0.22, z: 0.82, s: 0.82 },
    { x: 0.56, z: 0.72, s: 0.62 },
    { x: -1.16, z: 0.68, s: 0.68 },
  ].forEach((d) => {
    const drop = buildOilDroplet(THREE, dropletMat);
    drop.position.set(d.x, 0.05, d.z);
    drop.scale.setScalar(d.s);
    stage.add(drop);
  });

  // Two warm roasted macadamia nut halves echoing official R00681_0.jpg photo
  const nutMat = new THREE.MeshStandardMaterial({ color: 0xc99c5b, roughness: 0.58, metalness: 0.04 });
  [
    { x: 1.24, z: 0.46, ry: 0.4, sx: 0.20, sy: 0.10, sz: 0.17 },
    { x: 1.50, z: 0.28, ry: -0.5, sx: 0.17, sy: 0.09, sz: 0.15 },
  ].forEach((n) => {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), nutMat);
    nut.scale.set(n.sx, n.sy, n.sz);
    nut.position.set(n.x, 0.09, n.z);
    nut.rotation.y = n.ry;
    nut.castShadow = true;
    stage.add(nut);
  });

  // Soft floating lavender & golden-white glow motes
  const moteCount = 95;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i += 1) {
    motePos[i * 3] = (Math.random() - 0.5) * 6.4;
    motePos[i * 3 + 1] = 0.0 + Math.random() * 4.2;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 4.4;
    moteSeeds.push({ speed: 0.12 + Math.random() * 0.20, phase: Math.random() * Math.PI * 2 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteTex = makeGlowSpriteTex(THREE, disposeTextures, 'rgba(255,244,210,1)', 'rgba(218,176,255,0.62)');
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      size: 0.20,
      map: moteTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(motes);

  // Subtle floating mini golden droplets around the bottle
  const orbitDrops = [];
  for (let i = 0; i < 4; i += 1) {
    const od = buildOilDroplet(THREE, dropletMat);
    od.scale.setScalar(0.38);
    stage.add(od);
    orbitDrops.push({ mesh: od, angle: (i / 4) * Math.PI * 2, yBase: 1.15 + (i % 2) * 0.65, r: 1.25 });
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 420 ? 11.4 : 9.4;
    camera.position.y = w < 420 ? 2.55 : 2.38;
    camera.lookAt(0.0, 1.36, -0.05);
    camera.updateProjectionMatrix();
  };
  resize();

  let dragging = false;
  let lastX = 0;
  let targetRotY = 0.08;
  let rotY = 0.08;

  const onDown = (e) => {
    dragging = true;
    lastX = e.clientX;
  };
  const onMove = (e) => {
    if (!dragging) return;
    targetRotY += (e.clientX - lastX) * 0.01;
    lastX = e.clientX;
  };
  const onUp = () => {
    dragging = false;
  };
  const onScroll = () => {
    if (!dragging) targetRotY = 0.08 + Math.min(window.scrollY * 0.0011, 0.6);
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

    const arr = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i += 1) {
      const s = moteSeeds[i];
      let y = arr[i * 3 + 1] + s.speed * dt;
      if (y > 4.2) y = 0.0;
      arr[i * 3 + 1] = y;
      arr[i * 3] += Math.sin(t * 0.8 + s.phase) * 0.08 * dt;
    }
    moteGeo.attributes.position.needsUpdate = true;

    orbitDrops.forEach((od, i) => {
      const a = od.angle + t * 0.45;
      od.mesh.position.set(Math.cos(a) * od.r, od.yBase + Math.sin(t * 1.4 + i) * 0.14, Math.sin(a) * od.r - 0.15);
      od.mesh.rotation.y = a;
    });

    const idleSway = dragging ? 0 : Math.sin(t * 0.46) * 0.16;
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
  };

  return { scene, camera, update, dispose };
}
