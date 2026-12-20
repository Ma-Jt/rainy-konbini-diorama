import * as THREE from 'three';
import {
  PALETTE,
  createToonMat,
  createGlowMat,
  makeCelMesh,
  addHullOutline,
} from './palette.js';
import {
  createFasciaSignTexture,
  createVerticalSignTexture,
  createTileWallTexture,
  createEntranceMatTexture,
  createPosterTexture,
  createDoorDecalTexture,
  createMagazineRowTexture,
} from './textures.js';
import { SIDEWALK_Y } from './baseAndRoads.js';

/**
 * Builds the hero Japanese Convenience Store ("星夜マート / HOSHIYA MART")
 * with transparent windows, detailed 3D illuminated interior, automatic doors,
 * entrance mat, wraparound glowing fascia canopy, protruding 24H corner sign,
 * rooftop mechanicals, rear service wall, and alley-side outdoor AC units.
 */
export function buildKonbini() {
  const group = new THREE.Group();
  group.name = 'KonbiniStore';

  const animatedFans = [];

  // Building base sits on raised sidewalk y = SIDEWALK_Y (0.16)
  // Footprint: x in [-3.6, +1.8] (w=5.4), z in [-3.8, +0.8] (d=4.6), h=3.5
  const y0 = SIDEWALK_Y;
  const xMin = -3.6;
  const xMax = 1.8;
  const zMin = -3.8;
  const zMax = 0.8;
  const wallH = 3.5;

  // --- Materials ---
  const tileTex = createTileWallTexture('#e6eaf5', '#bdc7db', 8, 6);
  const extWallMat = createToonMat({
    color: 0xffffff,
    map: tileTex,
    steps: 3,
    rimColor: 0x8cc2ff,
    rimStrength: 0.14,
  });
  const lowerPlinthMat = createToonMat({
    color: PALETTE.storeWallLower,
    steps: 3,
    rimColor: 0x7cb0f2,
    rimStrength: 0.12,
  });
  const darkMetalMat = createToonMat({
    color: PALETTE.canopyDarkTrim,
    steps: 2,
    rimColor: 0x7eaef2,
    rimStrength: 0.2,
  });
  const aluminumMat = createToonMat({
    color: 0x9aa6bf,
    steps: 3,
    rimColor: 0xc2dfff,
    rimStrength: 0.25,
  });
  const soffitMat = createToonMat({
    color: PALETTE.canopySoffit,
    emissive: 0x353c4d,
    emissiveIntensity: 0.25,
    steps: 2,
    rimStrength: 0.04,
  });
  const interiorWallMat = createToonMat({
    color: PALETTE.interiorWall,
    emissive: 0xffe4b5,
    emissiveIntensity: 0.22,
    steps: 2,
    rimStrength: 0.0,
  });
  const interiorFloorMat = createToonMat({
    color: PALETTE.interiorFloor,
    emissive: 0xffdca8,
    emissiveIntensity: 0.18,
    steps: 2,
    rimStrength: 0.0,
  });
  const glassMat = new THREE.MeshBasicMaterial({
    color: 0xbce6ff,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // --- 1. Interior Floor & Structural Shell (with genuine open window/door bays) ---
  const floorMesh = makeCelMesh(
    new THREE.BoxGeometry(5.28, 0.08, 4.48),
    interiorFloorMat,
    { position: [-0.9, y0 + 0.04, -1.5], castShadow: false, receiveShadow: true }
  );
  group.add(floorMesh);

  // Interior ceiling slab (under roof)
  const ceilingMesh = makeCelMesh(
    new THREE.BoxGeometry(5.26, 0.08, 4.46),
    createToonMat({ color: 0xf7f4ed, emissive: 0xfff0d4, emissiveIntensity: 0.45, steps: 2 }),
    { position: [-0.9, y0 + wallH - 0.12, -1.5], castShadow: false, receiveShadow: false }
  );
  group.add(ceilingMesh);

  // Back wall (z = -3.8)
  const backWall = makeCelMesh(new THREE.BoxGeometry(5.4, wallH, 0.22), extWallMat, {
    position: [-0.9, y0 + wallH / 2, zMin + 0.11],
    edges: true,
  });
  group.add(backWall);

  // Interior warm back lining
  const backInner = new THREE.Mesh(new THREE.PlaneGeometry(5.16, wallH - 0.2), interiorWallMat);
  backInner.position.set(-0.9, y0 + wallH / 2, zMin + 0.23);
  group.add(backInner);

  // Left Alley wall (x = -3.6)
  const leftWall = makeCelMesh(new THREE.BoxGeometry(0.22, wallH, 4.6), extWallMat, {
    position: [xMin + 0.11, y0 + wallH / 2, -1.5],
    edges: true,
  });
  group.add(leftWall);

  const leftInner = new THREE.Mesh(new THREE.PlaneGeometry(4.36, wallH - 0.2), interiorWallMat);
  leftInner.rotation.y = Math.PI / 2;
  leftInner.position.set(xMin + 0.23, y0 + wallH / 2, -1.5);
  group.add(leftInner);

  // Right Side Wall (x = +1.8): solid rear half behind vending machines (z in [-3.8, -0.95]), open window bay in front (z in [-0.95, +0.62])
  const rightWallRear = makeCelMesh(new THREE.BoxGeometry(0.22, wallH, 2.85), extWallMat, {
    position: [xMax - 0.11, y0 + wallH / 2, -2.375],
    edges: true,
  });
  group.add(rightWallRear);

  // Right window low kickplate & top header & front-right corner pillar
  const rightKick = makeCelMesh(new THREE.BoxGeometry(0.22, 0.62, 1.57), lowerPlinthMat, {
    position: [xMax - 0.11, y0 + 0.31, -0.165],
    edges: true,
  });
  const rightHeader = makeCelMesh(new THREE.BoxGeometry(0.22, 0.88, 1.75), extWallMat, {
    position: [xMax - 0.11, y0 + wallH - 0.44, -0.075],
    edges: true,
  });
  const frontRightPillar = makeCelMesh(new THREE.BoxGeometry(0.24, wallH, 0.24), extWallMat, {
    position: [xMax - 0.12, y0 + wallH / 2, zMax - 0.12],
    edges: true,
  });
  const frontLeftPillar = makeCelMesh(new THREE.BoxGeometry(0.24, wallH, 0.24), extWallMat, {
    position: [xMin + 0.12, y0 + wallH / 2, zMax - 0.12],
    edges: true,
  });
  group.add(rightKick, rightHeader, frontRightPillar, frontLeftPillar);

  // Front Facade (z = +0.8): transom wall above windows/doors + left/right window kickplates + structural mullions
  const frontTransom = makeCelMesh(new THREE.BoxGeometry(5.12, 0.88, 0.22), extWallMat, {
    position: [-0.9, y0 + wallH - 0.44, zMax - 0.11],
    edges: true,
  });
  // Left window kickplate (x in [-3.36, -1.52])
  const leftWinKick = makeCelMesh(new THREE.BoxGeometry(1.86, 0.42, 0.22), lowerPlinthMat, {
    position: [-2.44, y0 + 0.21, zMax - 0.11],
    edges: true,
  });
  // Right window kickplate (x in [+0.12, +1.58])
  const rightWinKick = makeCelMesh(new THREE.BoxGeometry(1.48, 0.42, 0.22), lowerPlinthMat, {
    position: [0.85, y0 + 0.21, zMax - 0.11],
    edges: true,
  });
  // Door jamb pillars separating door bay (x in [-1.52, +0.12])
  const jambL = makeCelMesh(new THREE.BoxGeometry(0.11, 2.66, 0.20), aluminumMat, {
    position: [-1.52, y0 + 1.33, zMax - 0.10],
    edges: true,
  });
  const jambR = makeCelMesh(new THREE.BoxGeometry(0.11, 2.66, 0.20), aluminumMat, {
    position: [0.12, y0 + 1.33, zMax - 0.10],
    edges: true,
  });
  const doorLint = makeCelMesh(new THREE.BoxGeometry(1.74, 0.12, 0.20), aluminumMat, {
    position: [-0.70, y0 + 2.62, zMax - 0.10],
    edges: true,
  });
  group.add(frontTransom, leftWinKick, rightWinKick, jambL, jambR, doorLint);

  // --- 2. Storefront Glass Panes, Automatic Sliding Doors, Sensor & Entrance Mat ---
  // Window mullions & glass panes
  function addWindowFrameAndGlass(w, h, pos, rotY = 0) {
    const wg = new THREE.Group();
    wg.position.set(pos[0], pos[1], pos[2]);
    wg.rotation.y = rotY;

    // Aluminum sill & header trim
    const sill = makeCelMesh(new THREE.BoxGeometry(w + 0.04, 0.06, 0.14), aluminumMat, {
      position: [0, -h / 2, 0],
      edges: true,
    });
    const topBar = makeCelMesh(new THREE.BoxGeometry(w + 0.04, 0.06, 0.14), aluminumMat, {
      position: [0, h / 2, 0],
      edges: true,
    });
    const midMul = makeCelMesh(new THREE.BoxGeometry(0.05, h, 0.09), aluminumMat, {
      position: [0, 0, 0],
      edges: true,
    });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    wg.add(sill, topBar, midMul, pane);
    group.add(wg);
  }

  // Left front storefront window
  addWindowFrameAndGlass(1.82, 2.18, [-2.44, y0 + 1.52, zMax - 0.09], 0);
  // Right front storefront window
  addWindowFrameAndGlass(1.44, 2.18, [0.85, y0 + 1.52, zMax - 0.09], 0);
  // Side right window
  addWindowFrameAndGlass(1.52, 1.98, [xMax - 0.09, y0 + 1.62, -0.17], Math.PI / 2);

  // Promotional posters taped inside the glass windows!
  const posterOden = createPosterTexture('oden');
  const posterCoffee = createPosterTexture('coffee');
  const posterSweets = createPosterTexture('sweets');

  function addWindowPoster(tex, x, y, z, w = 0.48, h = 0.68, rotY = 0) {
    const mat = createGlowMat({ map: tex, color: 0xffffff, intensity: 0.92, side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    group.add(p);
  }
  addWindowPoster(posterSweets, -2.92, y0 + 1.88, zMax - 0.15, 0.48, 0.68, 0);
  addWindowPoster(posterOden, 0.56, y0 + 1.85, zMax - 0.15, 0.48, 0.68, 0);
  addWindowPoster(posterCoffee, 1.18, y0 + 1.85, zMax - 0.15, 0.46, 0.65, 0);
  addWindowPoster(posterOden, xMax - 0.15, y0 + 1.88, -0.52, 0.46, 0.64, Math.PI / 2);

  // Automatic Sliding Glass Doors (center bay x in [-1.46, +0.06], y in [y0, y0+2.56])
  const doorDecalTex = createDoorDecalTexture();
  const doorDecalMat = new THREE.MeshBasicMaterial({
    map: doorDecalTex,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  [-1.08, -0.32].forEach((dx) => {
    const doorLeaf = new THREE.Group();
    doorLeaf.position.set(dx, y0 + 1.28, zMax - 0.10);

    // Slim aluminum perimeter rails
    const topR = makeCelMesh(new THREE.BoxGeometry(0.75, 0.08, 0.06), aluminumMat, {
      position: [0, 1.24, 0],
      edges: true,
    });
    const botR = makeCelMesh(new THREE.BoxGeometry(0.75, 0.14, 0.06), aluminumMat, {
      position: [0, -1.21, 0],
      edges: true,
    });
    const leftR = makeCelMesh(new THREE.BoxGeometry(0.055, 2.52, 0.06), aluminumMat, {
      position: [-0.35, 0, 0],
      edges: true,
    });
    const rightR = makeCelMesh(new THREE.BoxGeometry(0.055, 2.52, 0.06), aluminumMat, {
      position: [0.35, 0, 0],
      edges: true,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.34), glassMat);
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.2), doorDecalMat);
    decal.position.z = 0.015;
    doorLeaf.add(topR, botR, leftR, rightR, glass, decal);
    group.add(doorLeaf);
  });

  // Overhead automatic-door motion sensor + glowing green LED
  const sensorBox = makeCelMesh(new THREE.BoxGeometry(0.56, 0.09, 0.12), darkMetalMat, {
    position: [-0.70, y0 + 2.68, zMax + 0.03],
    edges: true,
  });
  const sensorLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.025, 0.02),
    createGlowMat({ color: 0x52ff9a, intensity: 1.8 })
  );
  sensorLed.position.set(-0.70, y0 + 2.67, zMax + 0.095);
  group.add(sensorBox, sensorLed);

  // Convenience Store Entrance Mat ("WELCOME / いらっしゃいませ")
  const matTex = createEntranceMatTexture();
  const entranceMat = makeCelMesh(
    new THREE.BoxGeometry(1.58, 0.026, 0.78),
    [
      createToonMat({ color: 0x1b2236, steps: 2 }),
      createToonMat({ color: 0x1b2236, steps: 2 }),
      createToonMat({ map: matTex, color: 0xffffff, steps: 2, rimStrength: 0.05 }),
      createToonMat({ color: 0x1b2236, steps: 2 }),
      createToonMat({ color: 0x1b2236, steps: 2 }),
      createToonMat({ color: 0x1b2236, steps: 2 }),
    ],
    {
      position: [-0.70, y0 + 0.013, zMax + 0.44],
      castShadow: false,
      receiveShadow: true,
      edges: true,
    }
  );
  group.add(entranceMat);

  // --- 3. Wraparound Storefront Eaves / Canopy (屋檐雨棚) & Illuminated Fascia Sign (便利店招牌) ---
  // Canopy overhangs Front (+Z to +2.02) and Right (+X to +2.44) sheltering doors, umbrella stand & vending machines!
  const canopyY = y0 + 2.74; // Soffit bottom at y = 2.90
  const canopyH = 0.84;
  const cXMin = -3.84;
  const cXMax = 2.46;
  const cZMin = -3.88;
  const cZMax = 2.02;
  const cW = cXMax - cXMin; // 6.30
  const cD = cZMax - cZMin; // 5.90
  const cCX = (cXMin + cXMax) / 2;
  const cCZ = (cZMin + cZMax) / 2;

  const fasciaFrontTex = createFasciaSignTexture(true);
  const fasciaSideTex = createFasciaSignTexture(false);
  const fasciaFrontGlow = createGlowMat({ map: fasciaFrontTex, color: 0xffffff, intensity: 1.16 });
  const fasciaSideGlow = createGlowMat({ map: fasciaSideTex, color: 0xffffff, intensity: 1.12 });
  const canopyRoofMat = createToonMat({ color: PALETTE.storeRoof, steps: 2, rimStrength: 0.12 });

  // Main protruding illuminated fascia box wrapping Front + Right + Left overhang
  const canopyBox = makeCelMesh(
    new THREE.BoxGeometry(cW, canopyH, cD),
    [
      fasciaSideGlow, // +X (right street-facing fascia)
      fasciaSideGlow, // -X (alley-facing fascia return)
      canopyRoofMat,  // +Y (top of canopy)
      soffitMat,      // -Y (canopy underside ceiling)
      fasciaFrontGlow,// +Z (main hero "星夜マート HOSHIYA MART 24H" sign!)
      extWallMat,     // -Z (back flush side)
    ],
    {
      position: [cCX, canopyY + canopyH / 2, cCZ],
      edges: true,
      edgeAngle: 35,
    }
  );
  group.add(canopyBox);

  // Crisp dark steel upper rain-flashing coping around canopy top perimeter
  const copingFront = makeCelMesh(new THREE.BoxGeometry(cW + 0.08, 0.08, 0.12), darkMetalMat, {
    position: [cCX, canopyY + canopyH + 0.04, cZMax + 0.02],
    edges: true,
  });
  const copingRight = makeCelMesh(new THREE.BoxGeometry(0.12, 0.08, cD + 0.08), darkMetalMat, {
    position: [cXMax + 0.02, canopyY + canopyH + 0.04, cCZ],
    edges: true,
  });
  const copingLeft = makeCelMesh(new THREE.BoxGeometry(0.12, 0.08, cD + 0.08), darkMetalMat, {
    position: [cXMin - 0.02, canopyY + canopyH + 0.04, cCZ],
    edges: true,
  });
  group.add(copingFront, copingRight, copingLeft);

  // Recessed warm-white LED soffit downlights under the canopy overhang
  const soffitLightMat = createGlowMat({ color: 0xfff4de, intensity: 1.55 });
  const frontSoffitXs = [-3.1, -1.9, -0.7, 0.5, 1.65];
  frontSoffitXs.forEach((sx) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.03, 0.24), soffitLightMat);
    panel.position.set(sx, canopyY - 0.01, 1.44);
    group.add(panel);
  });
  // Side overhang downlights over the right window & vending machines
  [-0.2, -1.65, -2.95].forEach((sz) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.52), soffitLightMat);
    panel.position.set(2.12, canopyY - 0.01, sz);
    group.add(panel);
  });

  // Metallic Rain Gutter & Vertical Downspout along the front-left corner
  const downspoutMat = createToonMat({ color: 0x7c869e, steps: 2, rimColor: 0xb6d6ff, rimStrength: 0.22 });
  const downspout = makeCelMesh(new THREE.CylinderGeometry(0.042, 0.042, 2.78, 10), downspoutMat, {
    position: [xMin - 0.07, y0 + 1.39, zMax + 0.04],
    hull: 0.014,
  });
  const spoutElbowTop = makeCelMesh(new THREE.BoxGeometry(0.09, 0.14, 0.22), downspoutMat, {
    position: [xMin - 0.07, y0 + 2.72, zMax + 0.14],
    edges: true,
  });
  const spoutFoot = makeCelMesh(new THREE.BoxGeometry(0.11, 0.12, 0.18), downspoutMat, {
    position: [xMin - 0.07, y0 + 0.06, zMax + 0.10],
    edges: true,
  });
  group.add(downspout, spoutElbowTop, spoutFoot);

  // Protruding Illuminated Vertical Corner Street Sign ("24H 星夜マート 酒・ATM")
  const vSignTex = createVerticalSignTexture();
  const vSignGlow = createGlowMat({ map: vSignTex, color: 0xffffff, intensity: 1.32 });
  const vSignBox = makeCelMesh(
    new THREE.BoxGeometry(0.68, 1.42, 0.16),
    [
      darkMetalMat,
      darkMetalMat,
      darkMetalMat,
      darkMetalMat,
      vSignGlow, // +Z face
      vSignGlow, // -Z face
    ],
    {
      position: [cXMax + 0.44, canopyY + 0.85, zMax + 0.45],
      edges: true,
    }
  );
  // Steel mounting struts connecting vertical sign cleanly into canopy fascia
  const vBracketTop = makeCelMesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), darkMetalMat, {
    position: [cXMax + 0.06, canopyY + 1.15, zMax + 0.45],
    edges: true,
  });
  const vBracketBot = makeCelMesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), darkMetalMat, {
    position: [cXMax + 0.06, canopyY + 0.42, zMax + 0.45],
    edges: true,
  });
  group.add(vSignBox, vBracketTop, vBracketBot);

  // --- 4. Richly Detailed 3D Glowing Convenience Store Interior ---
  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'KonbiniInterior';
  group.add(interiorGroup);

  // Ceiling fluorescent light tubes
  const fluoroMat = createGlowMat({ color: 0xfff8eb, intensity: 1.7 });
  [-2.6, -1.2, 0.2].forEach((fz) => {
    const tube = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.05, 0.14), fluoroMat);
    tube.position.set(-0.9, y0 + wallH - 0.18, fz);
    interiorGroup.add(tube);
  });

  // Front-Left Magazine Rack (雑誌コーナー) directly facing out the front window!
  const shelfBodyMat = createToonMat({
    color: 0xf0f2f7,
    emissive: 0xffe8c7,
    emissiveIntensity: 0.25,
    steps: 2,
  });
  const magRack = makeCelMesh(new THREE.BoxGeometry(1.72, 0.82, 0.32), shelfBodyMat, {
    position: [-2.46, y0 + 0.45, zMax - 0.36],
    edges: true,
    castShadow: false,
  });
  const magTex = createMagazineRowTexture();
  const magMat = createGlowMat({ map: magTex, color: 0xffffff, intensity: 1.05 });
  // Lower and upper angled magazine display strips visible through the glass
  const magStripTop = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.36), magMat);
  magStripTop.position.set(-2.46, y0 + 0.96, zMax - 0.25);
  magStripTop.rotation.x = -0.35;
  const magStripLow = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 0.34), magMat);
  magStripLow.position.set(-2.46, y0 + 0.62, zMax - 0.19);
  magStripLow.rotation.x = -0.25;
  interiorGroup.add(magRack, magStripTop, magStripLow);

  // Back-Wall Glowing Beverage Cooler Units (aqua-white anime refrigerated glow!)
  const coolerFrameMat = createToonMat({ color: 0xdce4f0, steps: 2 });
  const coolerBackGlow = createGlowMat({ color: PALETTE.coolerGlow, intensity: 1.38 });
  const coolerCase = makeCelMesh(new THREE.BoxGeometry(3.7, 2.25, 0.56), coolerFrameMat, {
    position: [-1.45, y0 + 1.18, zMin + 0.56],
    edges: true,
    castShadow: false,
  });
  const coolerLightPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 1.92), coolerBackGlow);
  coolerLightPlane.position.set(-1.45, y0 + 1.24, zMin + 0.85);
  interiorGroup.add(coolerCase, coolerLightPlane);

  // Rows of colorful miniature drink bottles inside the glowing back coolers
  const bottlePalette = [0x45b5ff, 0x3ad6a3, 0xff7b57, 0xffd252, 0xf25c7a, 0x7b8ef5, 0xfff5e0];
  const bottleMats = bottlePalette.map((c) => createToonMat({ color: c, emissive: c, emissiveIntensity: 0.35, steps: 2 }));
  const bottleGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.18, 6);
  for (let row = 0; row < 4; row++) {
    const sy = y0 + 0.55 + row * 0.42;
    const shelfBar = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.03, 0.24), coolerFrameMat);
    shelfBar.position.set(-1.45, sy - 0.10, zMin + 0.88);
    interiorGroup.add(shelfBar);
    for (let col = 0; col < 18; col++) {
      const b = new THREE.Mesh(bottleGeo, bottleMats[(row * 5 + col) % bottleMats.length]);
      b.position.set(-3.08 + col * 0.19, sy, zMin + 0.90);
      interiorGroup.add(b);
    }
  }

  // 2 Interior Merchandising Gondola Aisles stocked with colorful snacks/bento/onigiri
  const prodColors = [0xff8c66, 0x5cc9ff, 0x5ae0b2, 0xffe066, 0xff7396, 0xf7f2e8, 0xa885ff];
  const prodMats = prodColors.map((c) => createToonMat({ color: c, emissive: c, emissiveIntensity: 0.28, steps: 2 }));
  const prodGeo = new THREE.BoxGeometry(0.16, 0.16, 0.14);

  [-0.78, -1.96].forEach((az, aisleIdx) => {
    const gondola = makeCelMesh(new THREE.BoxGeometry(2.35, 1.38, 0.52), shelfBodyMat, {
      position: [-1.85, y0 + 0.72, az],
      edges: true,
      castShadow: false,
    });
    interiorGroup.add(gondola);

    // Colorful packaged products lining front & back tiers
    for (let tier = 0; tier < 3; tier++) {
      const py = y0 + 0.42 + tier * 0.38;
      for (let i = 0; i < 10; i++) {
        const px = -2.86 + i * 0.22;
        const m = prodMats[(aisleIdx * 3 + tier * 4 + i) % prodMats.length];
        const pFront = new THREE.Mesh(prodGeo, m);
        pFront.position.set(px, py, az + 0.27);
        const pBack = new THREE.Mesh(prodGeo, m);
        pBack.position.set(px, py, az - 0.27);
        interiorGroup.add(pFront, pBack);
      }
    }
  });

  // Checkout Counter (レジ) on the inner right side, visible through front-right & side windows!
  const counterMat = createToonMat({
    color: 0xe6ddd0,
    emissive: 0xffe0b2,
    emissiveIntensity: 0.22,
    steps: 2,
  });
  const counterTopMat = createToonMat({ color: 0x45536e, steps: 2 });
  const counterBase = makeCelMesh(new THREE.BoxGeometry(0.68, 0.92, 2.25), counterMat, {
    position: [1.10, y0 + 0.48, -1.25],
    edges: true,
    castShadow: false,
  });
  const counterTop = makeCelMesh(new THREE.BoxGeometry(0.74, 0.06, 2.30), counterTopMat, {
    position: [1.10, y0 + 0.97, -1.25],
    edges: true,
    castShadow: false,
  });
  // POS Register + glowing blue-white screen
  const posBody = makeCelMesh(new THREE.BoxGeometry(0.32, 0.24, 0.36), darkMetalMat, {
    position: [1.05, y0 + 1.12, -0.72],
    edges: true,
    castShadow: false,
  });
  const posScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.16),
    createGlowMat({ color: 0x99e6ff, intensity: 1.4 })
  );
  posScreen.rotation.y = Math.PI / 2;
  posScreen.position.set(1.22, y0 + 1.16, -0.72);

  // Warm Glowing Steamed Bun / Hot Snack Case (肉まん・からあげケース) right near the front window!
  const warmerGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.46, 0.42),
    createGlowMat({ color: 0xffd282, intensity: 1.15, transparent: true, opacity: 0.78 })
  );
  warmerGlass.position.set(1.06, y0 + 1.24, -0.25);
  const warmerCap = makeCelMesh(new THREE.BoxGeometry(0.41, 0.07, 0.45), createToonMat({ color: 0xe85a47, steps: 2 }), {
    position: [1.06, y0 + 1.49, -0.25],
    edges: true,
    castShadow: false,
  });
  // Coffee dispenser machine beside POS
  const coffeeMachine = makeCelMesh(new THREE.BoxGeometry(0.34, 0.52, 0.34), darkMetalMat, {
    position: [1.08, y0 + 1.26, -1.55],
    edges: true,
    castShadow: false,
  });
  const coffeeGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.14, 0.14),
    createGlowMat({ color: 0xffb366, intensity: 1.4 })
  );
  coffeeGlow.position.set(0.90, y0 + 1.18, -1.55);

  interiorGroup.add(counterBase, counterTop, posBody, posScreen, warmerGlass, warmerCap, coffeeMachine, coffeeGlow);

  // --- 5. Rooftop Details (Parapet, Mechanicals, Puddle & Power Mast for Overhead Wire!) ---
  const roofY = y0 + wallH;
  const roofMembrane = makeCelMesh(
    new THREE.BoxGeometry(5.36, 0.12, 4.56),
    canopyRoofMat,
    { position: [-0.9, roofY + 0.04, -1.5], edges: true, receiveShadow: true }
  );
  group.add(roofMembrane);

  // Parapet walls around rear & left roof edge (cool concrete tone so neon sign pops below!)
  const parapetMat = createToonMat({ color: 0x8f9ab3, steps: 3, rimColor: 0x6ea0e6, rimStrength: 0.10 });
  const paraBack = makeCelMesh(new THREE.BoxGeometry(5.42, 0.34, 0.18), parapetMat, {
    position: [-0.9, roofY + 0.22, zMin + 0.09],
    edges: true,
  });
  const paraLeft = makeCelMesh(new THREE.BoxGeometry(0.18, 0.34, 4.62), parapetMat, {
    position: [xMin + 0.09, roofY + 0.22, -1.5],
    edges: true,
  });
  const paraFront = makeCelMesh(new THREE.BoxGeometry(5.42, 0.28, 0.16), parapetMat, {
    position: [-0.9, roofY + 0.18, zMax - 0.08],
    edges: true,
  });
  const paraRight = makeCelMesh(new THREE.BoxGeometry(0.16, 0.28, 4.62), parapetMat, {
    position: [xMax - 0.08, roofY + 0.18, -1.5],
    edges: true,
  });
  group.add(paraBack, paraLeft, paraFront, paraRight);

  // Rooftop HVAC chiller box & galvanized ventilation duct
  const hvacMat = createToonMat({ color: 0xb7c1d6, steps: 3, rimColor: 0x8cc2ff, rimStrength: 0.18 });
  const rooftopHvac = makeCelMesh(new THREE.BoxGeometry(1.18, 0.62, 0.88), hvacMat, {
    position: [-2.15, roofY + 0.41, -2.55],
    edges: true,
  });
  const hvacGrille = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16),
    darkMetalMat
  );
  hvacGrille.position.set(-2.15, roofY + 0.73, -2.55);

  const ventDuct = makeCelMesh(new THREE.BoxGeometry(0.42, 0.36, 1.25), aluminumMat, {
    position: [-0.85, roofY + 0.28, -2.75],
    edges: true,
  });
  const ventHood = makeCelMesh(new THREE.BoxGeometry(0.52, 0.44, 0.46), aluminumMat, {
    position: [-0.85, roofY + 0.56, -2.25],
    edges: true,
  });

  // Shallow dark glossy rooftop rain puddle
  const roofPuddle = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 20),
    new THREE.MeshBasicMaterial({ color: 0x263554, transparent: true, opacity: 0.72 })
  );
  roofPuddle.rotation.x = -Math.PI / 2;
  roofPuddle.scale.set(1.25, 0.75, 1);
  roofPuddle.position.set(0.35, roofY + 0.11, -1.15);

  // Rooftop electrical drop-wire mast (weatherhead) at (+1.48, roofY..+0.92, -3.45)
  const mastPos = new THREE.Vector3(1.48, roofY + 0.88, -3.45);
  const mastPole = makeCelMesh(new THREE.CylinderGeometry(0.036, 0.04, 0.92, 8), darkMetalMat, {
    position: [mastPos.x, roofY + 0.46, mastPos.z],
    hull: 0.012,
  });
  const mastCap = makeCelMesh(new THREE.SphereGeometry(0.075, 10, 8), darkMetalMat, {
    position: [mastPos.x, mastPos.y, mastPos.z],
  });
  group.add(rooftopHvac, hvacGrille, ventDuct, ventHood, roofPuddle, mastPole, mastCap);

  // --- 6. Rear Service Door & Utility Details (z = -3.8) ---
  const serviceDoor = makeCelMesh(new THREE.BoxGeometry(0.94, 2.02, 0.08), createToonMat({ color: 0x707b94, steps: 2 }), {
    position: [-1.85, y0 + 1.01, zMin - 0.02],
    edges: true,
  });
  const doorHandle = makeCelMesh(new THREE.BoxGeometry(0.14, 0.04, 0.08), aluminumMat, {
    position: [-1.52, y0 + 0.98, zMin - 0.08],
  });
  // Small glowing bare warm utility sconce above the rear staff door
  const rearLampHood = makeCelMesh(new THREE.ConeGeometry(0.14, 0.1, 10), darkMetalMat, {
    position: [-1.85, y0 + 2.34, zMin - 0.16],
  });
  const rearLampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    createGlowMat({ color: 0xffd58a, intensity: 1.5 })
  );
  rearLampBulb.position.set(-1.85, y0 + 2.27, zMin - 0.16);
  const rearExhaust = makeCelMesh(new THREE.BoxGeometry(0.54, 0.48, 0.28), aluminumMat, {
    position: [-0.35, y0 + 2.38, zMin - 0.12],
    edges: true,
  });
  group.add(serviceDoor, doorHandle, rearLampHood, rearLampBulb, rearExhaust);

  // --- 7. Outdoor AC Compressor Units (空调外机) Mounted on the Store's Left Alley Wall (x = -3.6) ---
  const acBodyMat = createToonMat({
    color: PALETTE.acWhite,
    steps: 3,
    rimColor: 0x8cc2ff,
    rimStrength: 0.16,
  });
  const pipeWrapMat = createToonMat({ color: 0xd8d4c8, steps: 2 });

  function createOutdoorACUnit(x, y, z, facing = -1) {
    const ac = new THREE.Group();
    ac.position.set(x, y, z);

    // Main compressor housing
    const body = makeCelMesh(new THREE.BoxGeometry(0.36, 0.62, 0.84), acBodyMat, {
      edges: true,
    });
    ac.add(body);

    // Recessed circular dark fan vent on outer face
    const ventFaceX = facing * 0.185;
    const fanBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18),
      new THREE.MeshBasicMaterial({ color: 0x13192b })
    );
    fanBack.rotation.z = Math.PI / 2;
    fanBack.position.set(ventFaceX, 0.0, 0.12);
    ac.add(fanBack);

    // Rotating 3-blade fan inside grille
    const fanHub = new THREE.Group();
    fanHub.position.set(ventFaceX + facing * 0.015, 0.0, 0.12);
    const bladeMat = createToonMat({ color: 0x4b5670, steps: 2 });
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.19, 0.065), bladeMat);
      const ang = (b * Math.PI * 2) / 3;
      blade.position.set(0, Math.cos(ang) * 0.09, Math.sin(ang) * 0.09);
      blade.rotation.x = ang;
      fanHub.add(blade);
    }
    ac.add(fanHub);
    animatedFans.push(fanHub);

    // Protective wire ring & horizontal grille bars
    const grilleRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 18), darkMetalMat);
    grilleRing.rotation.y = Math.PI / 2;
    grilleRing.position.set(ventFaceX + facing * 0.02, 0.0, 0.12);
    ac.add(grilleRing);

    for (let g = -2; g <= 2; g++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.42), darkMetalMat);
      bar.position.set(ventFaceX + facing * 0.025, g * 0.072, 0.12);
      ac.add(bar);
    }

    // Side control panel / label plate
    const ctrlPanel = makeCelMesh(new THREE.BoxGeometry(0.02, 0.44, 0.22), aluminumMat, {
      position: [ventFaceX, 0.02, -0.25],
      castShadow: false,
    });
    ac.add(ctrlPanel);

    // Cream-taped copper refrigerant conduit running from unit into wall
    const pipe = makeCelMesh(new THREE.CylinderGeometry(0.028, 0.028, 0.85, 8), pipeWrapMat, {
      position: [-facing * 0.12, 0.42, -0.46],
      hull: 0.008,
    });
    ac.add(pipe);

    return ac;
  }

  // Double-deck stacked AC steel rack on left alley wall (z = -2.25)
  const acRackFrame = makeCelMesh(new THREE.BoxGeometry(0.42, 1.54, 0.96), darkMetalMat, {
    position: [xMin - 0.24, y0 + 0.77, -2.25],
    edges: true,
  });
  // Make the rack clean legs + horizontal shelf instead of solid box
  group.remove(acRackFrame);
  const rackLegs = [
    [-0.18, -0.44], [0.18, -0.44], [-0.18, 0.44], [0.18, 0.44],
  ];
  rackLegs.forEach(([lx, lz]) => {
    const leg = makeCelMesh(new THREE.BoxGeometry(0.04, 1.15, 0.04), darkMetalMat, {
      position: [xMin - 0.24 + lx, y0 + 0.575, -2.25 + lz],
    });
    group.add(leg);
  });
  const rackMidBar = makeCelMesh(new THREE.BoxGeometry(0.40, 0.04, 0.92), darkMetalMat, {
    position: [xMin - 0.24, y0 + 0.86, -2.25],
    edges: true,
  });
  group.add(rackMidBar);

  // Stacked pair of outdoor AC units + a third wall-mounted AC unit near z = -0.65
  group.add(createOutdoorACUnit(xMin - 0.22, y0 + 0.36, -2.25, -1));
  group.add(createOutdoorACUnit(xMin - 0.22, y0 + 1.20, -2.25, -1));
  group.add(createOutdoorACUnit(xMin - 0.22, y0 + 1.95, -0.65, -1));

  // Wall brackets under the upper wall-mounted AC unit
  [-0.96, -0.34].forEach((bz) => {
    const brk = makeCelMesh(new THREE.BoxGeometry(0.40, 0.05, 0.05), darkMetalMat, {
      position: [xMin - 0.20, y0 + 1.62, bz],
    });
    group.add(brk);
  });

  return {
    group,
    animatedFans,
    roofMastTop: mastPos,
    canopyBounds: { xMin: cXMin, xMax: cXMax, zMin: cZMin, zMax: cZMax, yBottom: canopyY },
  };
}
