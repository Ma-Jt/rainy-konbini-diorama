import * as THREE from 'three';
import {
  PALETTE,
  createToonMat,
  createGlowMat,
  makeCelMesh,
  addHullOutline,
} from './palette.js';
import {
  createVendingDisplayTexture,
  createTrashLabelTexture,
  createStopSignTexture,
  createBlueSignTexture,
  createNoticeBoardTexture,
  createHazardStripeTexture,
  createPoleSignTexture,
  createPosterTexture,
  createCorrugatedSidingTexture,
  createAptWindowTexture,
  createConvexMirrorTexture,
} from './textures.js';
import { SIDEWALK_Y } from './baseAndRoads.js';

/**
 * Helper to create a smooth sagging overhead wire (catenary curve) between two 3D points.
 */
function createSaggingWire(p1, p2, sag = 0.45, radius = 0.013, mat) {
  const pts = [];
  const segs = 14;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = new THREE.Vector3().lerpVectors(p1, p2, t);
    // Parabolic catenary approximation
    p.y -= 4 * sag * t * (1 - t);
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geom = new THREE.TubeGeometry(curve, segs, radius, 5, false);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = false;
  return mesh;
}

/**
 * Builds all street-corner props, vending machines, bicycle, umbrella stand,
 * recycling trash bins, corner guardrails, curved streetlight with volumetric rain cone,
 * Japanese road signs & convex traffic mirror, utility poles & catenary wires,
 * community notice board, and the neighboring 2-story apartment forming the back-alley.
 */
export function buildStreetProps(konbiniRoofMastTop) {
  const group = new THREE.Group();
  group.name = 'StreetProps';
  const y0 = SIDEWALK_Y;

  // Shared materials
  const darkMetalMat = createToonMat({ color: PALETTE.poleMetal, steps: 2, rimColor: 0x89bcff, rimStrength: 0.22 });
  const whitePaintMat = createToonMat({ color: PALETTE.guardrailWhite, steps: 3, rimColor: 0x99ccff, rimStrength: 0.16 });
  const chromeMat = createToonMat({ color: 0xbac6db, steps: 3, rimColor: 0xdff0ff, rimStrength: 0.3 });
  const concretePoleMat = createToonMat({ color: PALETTE.poleConcrete, steps: 3, rimColor: 0x85b6f5, rimStrength: 0.15 });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x12182b });

  // =========================================================================
  // 1. TWO JAPANESE VENDING MACHINES (自动贩卖机) + Slim Bottle Bin
  // =========================================================================
  function buildVendingMachine(x, z, theme = 'blue') {
    const vm = new THREE.Group();
    vm.position.set(x, y0, z);
    // Faces +X toward the side street!
    const bodyCol = theme === 'blue' ? PALETTE.vendingBlue : PALETTE.vendingCoral;
    const bodyMat = createToonMat({ color: bodyCol, steps: 3, rimColor: 0x99d6ff, rimStrength: 0.18 });
    const creamMat = createToonMat({ color: PALETTE.vendingCream, steps: 3, rimStrength: 0.12 });

    // Main cabinet (depth along X = 0.62, height = 1.88, width along Z = 0.94)
    const cabinet = makeCelMesh(new THREE.BoxGeometry(0.62, 1.88, 0.94), bodyMat, {
      position: [0, 0.94, 0],
      edges: true,
    });
    // White/cream side trim frame on front face
    const frontFrame = makeCelMesh(new THREE.BoxGeometry(0.05, 1.80, 0.88), creamMat, {
      position: [0.30, 0.94, 0],
      edges: true,
    });
    // Glowing backlit drink showcase window (+X face)
    const dispTex = createVendingDisplayTexture(theme);
    const dispMat = createGlowMat({ map: dispTex, color: 0xffffff, intensity: 1.06 });
    const displayPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.96), dispMat);
    displayPanel.rotation.y = Math.PI / 2;
    displayPanel.position.set(0.332, 1.30, 0);

    // Coin slot / digital price panel & recessed pickup slot (とりだし口)
    const coinPanel = makeCelMesh(new THREE.BoxGeometry(0.03, 0.30, 0.22), darkMetalMat, {
      position: [0.325, 0.64, 0.26],
      edges: true,
      castShadow: false,
    });
    const coinGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.045),
      createGlowMat({ color: 0x6dffb3, intensity: 1.5 })
    );
    coinGlow.rotation.y = Math.PI / 2;
    coinGlow.position.set(0.344, 0.72, 0.26);

    const pickupFlap = makeCelMesh(new THREE.BoxGeometry(0.06, 0.26, 0.56), darkMetalMat, {
      position: [0.30, 0.28, -0.06],
      edges: true,
      castShadow: false,
    });
    // Small glowing blue/warm accent light strip under the showcase
    const stripGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.03, 0.78),
      createGlowMat({ color: theme === 'blue' ? 0x69d6ff : 0xffaa70, intensity: 1.6 })
    );
    stripGlow.position.set(0.33, 0.80, 0);

    vm.add(cabinet, frontFrame, displayPanel, coinPanel, coinGlow, pickupFlap, stripGlow);
    return vm;
  }

  group.add(buildVendingMachine(2.14, -1.78, 'blue'));
  group.add(buildVendingMachine(2.14, -2.82, 'coral'));

  // Slim Japanese PET/Can recycling bin directly beside the blue vending machine
  const vmBin = new THREE.Group();
  vmBin.position.set(2.08, y0, -1.10);
  const vmBinBody = makeCelMesh(new THREE.BoxGeometry(0.38, 0.78, 0.36), whitePaintMat, {
    position: [0, 0.39, 0],
    edges: true,
  });
  const vmBinTop = makeCelMesh(
    new THREE.BoxGeometry(0.40, 0.14, 0.38),
    createToonMat({ color: 0x3b96e8, steps: 2 }),
    { position: [0, 0.84, 0], edges: true }
  );
  const vmBinHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12),
    new THREE.MeshBasicMaterial({ color: 0x121829 })
  );
  vmBinHole.rotation.z = Math.PI / 2;
  vmBinHole.position.set(0.20, 0.84, 0);
  vmBin.add(vmBinBody, vmBinTop, vmBinHole);
  group.add(vmBin);

  // =========================================================================
  // 2. UMBRELLA STAND (雨伞架) WITH 4 COLORFUL VINYL UMBRELLAS
  // =========================================================================
  const umbGroup = new THREE.Group();
  umbGroup.position.set(0.56, y0, 1.18);

  // Stainless grid stand base & frame
  const umbTray = makeCelMesh(new THREE.BoxGeometry(0.48, 0.05, 0.28), chromeMat, {
    position: [0, 0.025, 0],
    edges: true,
  });
  const umbTopFrame = makeCelMesh(new THREE.BoxGeometry(0.48, 0.035, 0.28), chromeMat, {
    position: [0, 0.50, 0],
    edges: true,
  });
  [
    [-0.22, -0.12],
    [0.22, -0.12],
    [-0.22, 0.12],
    [0.22, 0.12],
  ].forEach(([px, pz]) => {
    const post = makeCelMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.50, 8), chromeMat, {
      position: [px, 0.25, pz],
    });
    umbGroup.add(post);
  });
  umbGroup.add(umbTray, umbTopFrame);

  // 4 cute closed/resting Japanese umbrellas (clear vinyl, pastel blue, coral-pink, sunny yellow)
  const umbrellaSpecs = [
    { x: -0.14, z: -0.02, tiltX: 0.10, tiltZ: 0.06, color: 0xdff5ff, opacity: 0.72, handleCol: 0xf4f6fc },
    { x: -0.03, z: 0.04, tiltX: -0.06, tiltZ: -0.09, color: 0x6bc4ff, opacity: 0.92, handleCol: 0x26334f },
    { x: 0.08, z: -0.03, tiltX: 0.08, tiltZ: -0.05, color: 0xff829c, opacity: 0.94, handleCol: 0xf7e6d4 },
    { x: 0.16, z: 0.03, tiltX: -0.09, tiltZ: 0.12, color: 0xffd559, opacity: 0.95, handleCol: 0x7a4e36 },
  ];
  umbrellaSpecs.forEach((u) => {
    const one = new THREE.Group();
    one.position.set(u.x, 0.05, u.z);
    one.rotation.set(u.tiltX, 0, u.tiltZ);

    // Rolled umbrella canopy cone
    const coneMat = createToonMat({
      color: u.color,
      transparent: u.opacity < 0.9,
      opacity: u.opacity,
      steps: 3,
      rimColor: 0xffffff,
      rimStrength: 0.25,
    });
    const canopy = makeCelMesh(new THREE.ConeGeometry(0.046, 0.58, 10), coneMat, {
      position: [0, 0.34, 0],
      rotation: [Math.PI, 0, 0],
      hull: 0.01,
    });
    // Shaft & cute curved J-handle
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.76, 6), chromeMat);
    shaft.position.y = 0.38;
    const handleMat = createToonMat({ color: u.handleCol, steps: 2 });
    const hook = makeCelMesh(new THREE.TorusGeometry(0.042, 0.013, 6, 12, Math.PI), handleMat, {
      position: [0.042, 0.76, 0],
    });
    one.add(canopy, shaft, hook);
    umbGroup.add(one);
  });
  group.add(umbGroup);

  // =========================================================================
  // 3. 3-BIN KONBINI RECYCLING TRASH STATION (垃圾桶) + Promo A-Frame Sign
  // =========================================================================
  const trashGroup = new THREE.Group();
  trashGroup.position.set(-2.26, y0, 1.15);
  const trashTex = createTrashLabelTexture();
  const trashBodyMat = createToonMat({ color: 0xdce2f0, steps: 3, rimStrength: 0.14 });
  const trashFaceMat = createToonMat({ map: trashTex, color: 0xffffff, steps: 2, rimStrength: 0.06 });

  const trashBox = makeCelMesh(
    new THREE.BoxGeometry(1.16, 0.78, 0.44),
    [trashBodyMat, trashBodyMat, trashBodyMat, trashBodyMat, trashFaceMat, trashBodyMat],
    { position: [0, 0.39, 0], edges: true }
  );
  // Slanted stainless rain hood over the 3 recycling slots
  const trashTop = makeCelMesh(new THREE.BoxGeometry(1.20, 0.10, 0.48), createToonMat({ color: 0x62708a, steps: 2 }), {
    position: [0, 0.82, 0],
    rotation: [0.12, 0, 0],
    edges: true,
  });
  trashGroup.add(trashBox, trashTop);
  group.add(trashGroup);

  // Small Illuminated Sidewalk A-Frame Promotional Sign (near right entrance corner)
  const aframe = new THREE.Group();
  aframe.position.set(1.36, y0, 1.56);
  aframe.rotation.y = -0.28;
  const aPosterMat = createGlowMat({ map: createPosterTexture('coffee'), color: 0xffffff, intensity: 0.92 });
  const aBoardF = makeCelMesh(
    new THREE.BoxGeometry(0.46, 0.68, 0.03),
    [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, aPosterMat, darkMetalMat],
    { position: [0, 0.36, 0.11], rotation: [-0.20, 0, 0], edges: true }
  );
  const aBoardB = makeCelMesh(
    new THREE.BoxGeometry(0.46, 0.68, 0.03),
    [darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, darkMetalMat, aPosterMat],
    { position: [0, 0.36, -0.11], rotation: [0.20, 0, 0], edges: true }
  );
  aframe.add(aBoardF, aBoardB);
  group.add(aframe);

  // =========================================================================
  // 4. JAPANESE COMMUTER BICYCLE (ママチャリ / 自行车)
  // =========================================================================
  function buildMamachariBike() {
    const bike = new THREE.Group();
    const frameMat = createToonMat({ color: PALETTE.bikeMint, steps: 3, rimColor: 0xb6fff0, rimStrength: 0.24 });
    const tireMat = createToonMat({ color: 0x1f2536, steps: 2, rimColor: 0x627ea8, rimStrength: 0.18 });
    const saddleMat = createToonMat({ color: 0x5c3c2e, steps: 2 });

    function makeWheel(wx) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.31, 0);
      const tire = makeCelMesh(new THREE.TorusGeometry(0.28, 0.034, 8, 22), tireMat, { hull: 0.01 });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.012, 6, 20), chromeMat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 8), chromeMat);
      hub.rotation.x = Math.PI / 2;
      wg.add(tire, rim, hub);
      // Thin crisp anime wheel spokes
      const spokeGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.48, 4);
      for (let s = 0; s < 6; s++) {
        const sp = new THREE.Mesh(spokeGeo, chromeMat);
        sp.rotation.z = (s * Math.PI) / 6;
        wg.add(sp);
      }
      // Curved wheel fender
      const fender = makeCelMesh(
        new THREE.TorusGeometry(0.315, 0.022, 6, 14, Math.PI * 0.85),
        frameMat,
        { rotation: [0, 0, Math.PI * 0.15] }
      );
      wg.add(fender);
      return wg;
    }

    bike.add(makeWheel(-0.46), makeWheel(0.46));

    // Helper for frame tube between two 3D points
    function tubeBetween(a, b, r = 0.02, mat = frameMat) {
      const vA = new THREE.Vector3(...a);
      const vB = new THREE.Vector3(...b);
      const dir = new THREE.Vector3().subVectors(vB, vA);
      const len = dir.length();
      const cyl = makeCelMesh(new THREE.CylinderGeometry(r, r, len, 8), mat, { hull: 0.007 });
      cyl.position.copy(vA).add(vB).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return cyl;
    }

    // Step-through mamachari frame geometry
    bike.add(
      tubeBetween([-0.46, 0.31, 0], [-0.04, 0.30, 0], 0.018), // chainstay
      tubeBetween([-0.46, 0.31, 0], [-0.14, 0.72, 0], 0.018), // seatstay
      tubeBetween([-0.04, 0.30, 0], [-0.15, 0.79, 0], 0.022), // seat tube
      tubeBetween([-0.04, 0.30, 0], [0.34, 0.72, 0], 0.022),  // swooping downtube
      tubeBetween([0.46, 0.31, 0], [0.32, 0.88, 0], 0.020),   // front fork & steerer
      tubeBetween([0.32, 0.88, 0], [0.24, 0.94, 0.24], 0.015, chromeMat),  // left handlebar
      tubeBetween([0.32, 0.88, 0], [0.24, 0.94, -0.24], 0.015, chromeMat), // right handlebar
      // Rear luggage rack
      tubeBetween([-0.54, 0.65, 0], [-0.18, 0.65, 0], 0.014, chromeMat),
      tubeBetween([-0.52, 0.65, 0], [-0.46, 0.31, 0], 0.012, chromeMat),
      // Kickstand
      tubeBetween([-0.36, 0.30, 0.04], [-0.40, 0.02, 0.16], 0.012, darkMetalMat)
    );

    // Saddle
    const saddle = makeCelMesh(new THREE.BoxGeometry(0.22, 0.06, 0.14), saddleMat, {
      position: [-0.17, 0.83, 0],
      edges: true,
    });
    // Handlebar grips
    const gripL = makeCelMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.10, 8), saddleMat, {
      position: [0.22, 0.94, 0.26],
      rotation: [Math.PI / 2, 0, 0.3],
    });
    const gripR = makeCelMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.10, 8), saddleMat, {
      position: [0.22, 0.94, -0.26],
      rotation: [Math.PI / 2, 0, -0.3],
    });

    // Iconic Front Wire Basket holding a cute translucent white konbini plastic bag!
    const basketMat = createToonMat({ color: 0x3b455e, steps: 2 });
    const basket = makeCelMesh(new THREE.BoxGeometry(0.24, 0.22, 0.32), basketMat, {
      position: [0.46, 0.78, 0],
      edges: true,
    });
    const bagMat = createToonMat({
      color: 0xf4f9ff,
      emissive: 0x89d6c8,
      emissiveIntensity: 0.25,
      steps: 2,
    });
    const konbiniBag = makeCelMesh(new THREE.DodecahedronGeometry(0.11, 0), bagMat, {
      position: [0.46, 0.86, 0],
      scale: [0.95, 1.15, 1.05],
      hull: 0.01,
    });

    // Small glowing red tail reflector & front chrome headlight
    const headLight = makeCelMesh(new THREE.CylinderGeometry(0.036, 0.028, 0.08, 10), chromeMat, {
      position: [0.44, 0.62, 0],
      rotation: [0, 0, Math.PI / 2],
    });
    const tailReflector = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.05, 0.04),
      createGlowMat({ color: 0xff455a, intensity: 1.5 })
    );
    tailReflector.position.set(-0.56, 0.64, 0);

    bike.add(saddle, gripL, gripR, basket, konbiniBag, headLight, tailReflector);
    return bike;
  }

  const parkedBike = buildMamachariBike();
  parkedBike.position.set(-2.95, y0, 2.52);
  parkedBike.rotation.set(0.09, 0.36, 0); // Resting naturally tilted on its kickstand!
  group.add(parkedBike);

  // =========================================================================
  // 5. JAPANESE CORNER GUARDRAILS (街角护栏 / ガードパイプ)
  // =========================================================================
  function buildGuardrailSegment(p1, p2) {
    const g = new THREE.Group();
    const len = p1.distanceTo(p2);
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);

    // End posts
    [p1, p2].forEach((pt) => {
      const post = makeCelMesh(new THREE.CylinderGeometry(0.036, 0.036, 0.78, 10), whitePaintMat, {
        position: [pt.x, y0 + 0.39, pt.z],
        hull: 0.012,
      });
      const cap = makeCelMesh(new THREE.SphereGeometry(0.038, 10, 8), whitePaintMat, {
        position: [pt.x, y0 + 0.78, pt.z],
      });
      g.add(post, cap);
    });

    // Upper & lower horizontal white steel rails
    [0.72, 0.38].forEach((ry) => {
      const rail = makeCelMesh(new THREE.CylinderGeometry(0.028, 0.028, len, 8), whitePaintMat, {
        position: [mid.x, y0 + ry, mid.z],
        rotation: [Math.PI / 2, 0, -angle],
        hull: 0.01,
      });
      g.add(rail);
    });
    return g;
  }

  // Front straight guardrail segments (left of front crosswalk)
  group.add(
    buildGuardrailSegment(new THREE.Vector3(-3.3, 0, 3.58), new THREE.Vector3(-1.55, 0, 3.58)),
    buildGuardrailSegment(new THREE.Vector3(-1.55, 0, 3.58), new THREE.Vector3(0.20, 0, 3.58))
  );
  // Right straight guardrail segments (behind right crosswalk)
  group.add(
    buildGuardrailSegment(new THREE.Vector3(3.58, 0, -3.35), new THREE.Vector3(3.58, 0, -1.55)),
    buildGuardrailSegment(new THREE.Vector3(3.58, 0, -1.55), new THREE.Vector3(3.58, 0, 0.20))
  );
  // Curved corner guardrail wrapping the rounded sidewalk corner between the two crosswalks!
  const arcPts = [];
  for (let i = 0; i <= 4; i++) {
    const a = 0.05 + (i / 4) * (Math.PI / 2 - 0.10);
    arcPts.push(new THREE.Vector3(2.65 + Math.cos(a) * 0.96, 0, 2.65 + Math.sin(a) * 0.96));
  }
  for (let i = 0; i < arcPts.length - 1; i++) {
    group.add(buildGuardrailSegment(arcPts[i], arcPts[i + 1]));
  }

  // =========================================================================
  // 6. STREETLIGHT (路灯) WITH WARM VOLUMETRIC RAIN-HAZE CONE
  // =========================================================================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(3.16, y0, 2.58);
  lampGroup.rotation.y = Math.PI * 0.28; // Arch gracefully out over the wet intersection!

  const lampBase = makeCelMesh(new THREE.CylinderGeometry(0.11, 0.14, 0.52, 12), darkMetalMat, {
    position: [0, 0.26, 0],
    hull: 0.016,
  });
  const lampPole = makeCelMesh(new THREE.CylinderGeometry(0.058, 0.088, 5.55, 12), darkMetalMat, {
    position: [0, 3.0, 0],
    hull: 0.015,
  });

  // Curved gooseneck arm reaching out over the intersection
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 5.65, 0),
    new THREE.Vector3(0, 6.18, 0.45),
    new THREE.Vector3(0, 6.26, 1.15),
    new THREE.Vector3(0, 6.12, 1.56),
  ]);
  const armMesh = makeCelMesh(new THREE.TubeGeometry(armCurve, 14, 0.044, 8, false), darkMetalMat, {
    hull: 0.012,
  });

  // Sleek Japanese streetlamp cobra housing + bright warm amber-cream LED lens
  const lampHead = makeCelMesh(new THREE.BoxGeometry(0.28, 0.11, 0.56), darkMetalMat, {
    position: [0, 6.10, 1.66],
    rotation: [0.16, 0, 0],
    edges: true,
  });
  const lampLens = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.045, 0.44),
    createGlowMat({ color: PALETTE.lampWarm, intensity: 2.1 })
  );
  lampLens.position.set(0, 6.03, 1.66);
  lampLens.rotation.x = 0.16;

  // Dreamy Makoto-Shinkai Volumetric Rain-Haze Light Cone Shader
  const coneMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(0xffdfa3) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 V = normalize(vViewPos);
        float edgeFade = pow(abs(dot(normalize(vNormal), V)), 1.6);
        float vertFade = smoothstep(0.0, 0.65, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
        float alpha = edgeFade * vertFade * 0.135;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const lightCone = new THREE.Mesh(new THREE.ConeGeometry(2.15, 5.7, 24, 1, true), coneMat);
  lightCone.position.set(0, 3.16, 1.68);
  lampGroup.add(lampBase, lampPole, armMesh, lampHead, lampLens, lightCone);
  group.add(lampGroup);

  // =========================================================================
  // 7. ROAD SIGNS (路牌: 止まれ STOP + Blue Arrow) & CONVEX TRAFFIC MIRROR (カーブミラー)
  // =========================================================================
  const signPostGroup = new THREE.Group();
  signPostGroup.position.set(3.44, y0, 2.18);
  const signPost = makeCelMesh(new THREE.CylinderGeometry(0.032, 0.036, 3.15, 10), whitePaintMat, {
    position: [0, 1.575, 0],
    hull: 0.012,
  });

  // Iconic Red Inverted-Triangle Japanese "止まれ" (STOP) Sign
  const stopTex = createStopSignTexture();
  const stopMat = createToonMat({
    map: stopTex,
    emissive: 0x5c1a24,
    emissiveMap: stopTex,
    emissiveIntensity: 0.42,
    transparent: true,
    side: THREE.DoubleSide,
    steps: 2,
  });
  const stopSign = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), stopMat);
  stopSign.position.set(0, 2.84, 0.05);
  // Blue Circular Directional Road Sign directly below
  const blueTex = createBlueSignTexture();
  const blueSignMat = createToonMat({
    map: blueTex,
    emissive: 0x1a3f75,
    emissiveMap: blueTex,
    emissiveIntensity: 0.35,
    transparent: true,
    side: THREE.DoubleSide,
    steps: 2,
  });
  const blueSign = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.54), blueSignMat);
  blueSign.position.set(0.05, 2.24, 0);
  blueSign.rotation.y = Math.PI / 2;

  signPostGroup.add(signPost, stopSign, blueSign);
  group.add(signPostGroup);

  // Japanese Orange-Hooded Convex Traffic Mirror (カーブミラー) at the Alley Mouth!
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(-3.98, y0, 3.44);
  mirrorGroup.rotation.y = 0.58;

  const mirrorPole = makeCelMesh(
    new THREE.CylinderGeometry(0.036, 0.040, 3.05, 10),
    createToonMat({ color: 0xf0be3c, steps: 2 }),
    { position: [0, 1.525, 0], hull: 0.012 }
  );
  const hazardTex = createHazardStripeTexture();
  const hazardBand = makeCelMesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.68, 12),
    createToonMat({ map: hazardTex, color: 0xffffff, steps: 2 }),
    { position: [0, 0.72, 0] }
  );
  const mirrorBack = makeCelMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.09, 20),
    createToonMat({ color: PALETTE.mirrorOrange, steps: 3, rimColor: 0xffc288, rimStrength: 0.25 }),
    { position: [0, 2.88, 0.08], rotation: [Math.PI / 2, 0, 0], hull: 0.014 }
  );
  const mirrorDome = new THREE.Mesh(
    new THREE.CircleGeometry(0.285, 22),
    createGlowMat({ map: createConvexMirrorTexture(), color: 0xffffff, intensity: 1.05 })
  );
  mirrorDome.position.set(0, 2.88, 0.132);
  // Orange rain visor hood
  const mirrorHood = makeCelMesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.14, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    createToonMat({ color: PALETTE.mirrorOrange, steps: 2, side: THREE.DoubleSide }),
    { position: [0, 2.88, 0.15], rotation: [Math.PI / 2, Math.PI / 2, 0] }
  );
  mirrorGroup.add(mirrorPole, hazardBand, mirrorBack, mirrorDome, mirrorHood);
  group.add(mirrorGroup);

  // =========================================================================
  // 8. UTILITY POLES (电线杆) & OVERHEAD CATENARY WIRES (电线)
  // =========================================================================
  function buildUtilityPole(x, z, height = 7.35, hasTransformer = false, signLabel = 'ほしや薬局', crossarmRotY = 0.65) {
    const pg = new THREE.Group();
    pg.position.set(x, y0, z);

    // Tapered Japanese concrete pole
    const pole = makeCelMesh(new THREE.CylinderGeometry(0.082, 0.135, height, 12), concretePoleMat, {
      position: [0, height / 2, 0],
      hull: 0.018,
    });
    pg.add(pole);

    // Black & yellow safety sleeve near base
    const sleeve = makeCelMesh(
      new THREE.CylinderGeometry(0.132, 0.139, 0.92, 12),
      createToonMat({ map: hazardTex, color: 0xffffff, steps: 2 }),
      { position: [0, 0.72, 0] }
    );
    pg.add(sleeve);

    // Small illuminated commercial Japanese pole-sign
    const pSignTex = createPoleSignTexture(signLabel, 'すぐそこ', '#f5f9ff', hasTransformer ? '#33a8e8' : '#35c496');
    const pSignMesh = makeCelMesh(
      new THREE.BoxGeometry(0.32, 0.84, 0.07),
      [
        darkMetalMat,
        darkMetalMat,
        darkMetalMat,
        darkMetalMat,
        createGlowMat({ map: pSignTex, color: 0xffffff, intensity: 0.95 }),
        createGlowMat({ map: pSignTex, color: 0xffffff, intensity: 0.95 }),
      ],
      { position: [0.24, 2.55, 0], rotation: [0, 0.35, 0], edges: true }
    );
    pg.add(pSignMesh);

    // Cylindrical Pole-Mounted Transformer (変圧器)
    if (hasTransformer) {
      const trans = makeCelMesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.74, 14),
        createToonMat({ color: 0x6c768c, steps: 3, rimColor: 0x99c4ff, rimStrength: 0.2 }),
        { position: [-0.30, height - 2.05, 0.12], hull: 0.016 }
      );
      const transCap = makeCelMesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14), darkMetalMat, {
        position: [-0.30, height - 1.66, 0.12],
      });
      pg.add(trans, transCap);
    }

    // Two Upper Steel Crossarms + White Ceramic Insulators (がいし)
    const insulatorMat = createToonMat({ color: 0xedf2fa, steps: 2, rimStrength: 0.2 });
    const wireAnchorsTop = [];
    const wireAnchorsMid = [];

    const armHeights = [height - 0.35, height - 1.15];
    armHeights.forEach((ay, idx) => {
      const armGrp = new THREE.Group();
      armGrp.position.set(0, ay, 0);
      armGrp.rotation.y = crossarmRotY;

      const armBar = makeCelMesh(new THREE.BoxGeometry(1.55, 0.065, 0.065), darkMetalMat, {
        edges: true,
      });
      // Diagonal steel strut braces
      const braceL = makeCelMesh(new THREE.BoxGeometry(0.56, 0.03, 0.03), darkMetalMat, {
        position: [-0.24, -0.22, 0],
        rotation: [0, 0, 0.78],
      });
      const braceR = makeCelMesh(new THREE.BoxGeometry(0.56, 0.03, 0.03), darkMetalMat, {
        position: [0.24, -0.22, 0],
        rotation: [0, 0, -0.78],
      });
      armGrp.add(armBar, braceL, braceR);

      // Ceramic insulators along crossarm
      const offsets = idx === 0 ? [-0.64, -0.22, 0.64] : [-0.56, 0.56];
      offsets.forEach((ox) => {
        const ins = makeCelMesh(new THREE.CylinderGeometry(0.032, 0.044, 0.13, 8), insulatorMat, {
          position: [ox, 0.08, 0],
        });
        armGrp.add(ins);

        // Compute world anchor position for connecting overhead wires accurately!
        const localPos = new THREE.Vector3(ox, 0.14, 0);
        localPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), crossarmRotY);
        localPos.add(new THREE.Vector3(x, y0 + ay, z));
        if (idx === 0) wireAnchorsTop.push(localPos);
        else wireAnchorsMid.push(localPos);
      });

      pg.add(armGrp);
    });

    // Optional small local alley-side compact streetlamp on Pole #2
    if (!hasTransformer) {
      const miniArm = makeCelMesh(new THREE.BoxGeometry(0.76, 0.045, 0.045), darkMetalMat, {
        position: [0.38, 4.35, 0.18],
        rotation: [0, -0.45, 0.18],
      });
      const miniLamp = makeCelMesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), whitePaintMat, {
        position: [0.72, 4.44, 0.34],
        rotation: [0, -0.45, 0],
        edges: true,
      });
      const miniGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.03, 0.10),
        createGlowMat({ color: 0xe6f4ff, intensity: 1.8 })
      );
      miniGlow.position.set(0.72, 4.39, 0.34);
      miniGlow.rotation.y = -0.45;
      pg.add(miniArm, miniLamp, miniGlow);
    }

    return { group: pg, wireAnchorsTop, wireAnchorsMid };
  }

  // Pole #1 (Right-back sidewalk edge beside parking apron & vending machines)
  const pole1 = buildUtilityPole(3.38, -3.72, 6.75, true, 'ほしや薬局', 0.78);
  // Pole #2 (Front-left sidewalk edge near alley entrance & notice board)
  const pole2 = buildUtilityPole(-5.18, 3.44, 6.52, false, '星見歯科', 0.78);
  group.add(pole1.group, pole2.group);

  // Main Overhead Catenary Power & Telecom Wires sweeping across the rainy sky between Pole #2 and Pole #1!
  for (let i = 0; i < 3; i++) {
    group.add(createSaggingWire(pole1.wireAnchorsTop[i], pole2.wireAnchorsTop[i], 0.58 + i * 0.05, 0.014, wireMat));
  }
  for (let i = 0; i < 2; i++) {
    group.add(createSaggingWire(pole1.wireAnchorsMid[i], pole2.wireAnchorsMid[i], 0.68 + i * 0.08, 0.016, wireMat));
  }

  // Clean Service Drop Wires from Pole #1 -> Convenience Store Rooftop Power Mast!
  if (konbiniRoofMastTop) {
    group.add(createSaggingWire(pole1.wireAnchorsMid[0], konbiniRoofMastTop, 0.32, 0.012, wireMat));
    group.add(
      createSaggingWire(
        pole1.wireAnchorsMid[1],
        konbiniRoofMastTop.clone().add(new THREE.Vector3(0, -0.09, 0)),
        0.36,
        0.011,
        wireMat
      )
    );
  }

  // =========================================================================
  // 9. COMMUNITY NOTICE BOARD (小型公告栏 / 町内会掲示板)
  // =========================================================================
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-6.52, y0, 2.38);

  const woodMat = createToonMat({ color: PALETTE.woodWarm, steps: 3, rimColor: 0xb8967c, rimStrength: 0.14 });
  const darkWoodMat = createToonMat({ color: PALETTE.woodDark, steps: 2 });

  // Twin wooden legs
  const legL = makeCelMesh(new THREE.BoxGeometry(0.08, 1.88, 0.08), darkWoodMat, {
    position: [-0.66, 0.94, 0],
    edges: true,
  });
  const legR = makeCelMesh(new THREE.BoxGeometry(0.08, 1.88, 0.08), darkWoodMat, {
    position: [0.66, 0.94, 0],
    edges: true,
  });
  // Framed notice board box with colorful Japanese community flyers
  const nbTex = createNoticeBoardTexture();
  const nbFrontMat = createToonMat({
    map: nbTex,
    emissive: 0xffe6b8,
    emissiveMap: nbTex,
    emissiveIntensity: 0.28,
    steps: 2,
  });
  const nbBox = makeCelMesh(
    new THREE.BoxGeometry(1.36, 0.92, 0.11),
    [woodMat, woodMat, woodMat, woodMat, nbFrontMat, woodMat],
    { position: [0, 1.38, 0], edges: true }
  );
  // Pitched Japanese metal/shingle rain roof over the notice board!
  const nbRoof = makeCelMesh(
    new THREE.BoxGeometry(1.56, 0.06, 0.56),
    createToonMat({ color: 0x3b4d6b, steps: 2, rimColor: 0x8cc2ff, rimStrength: 0.2 }),
    { position: [0, 1.94, 0.04], rotation: [0.26, 0, 0], edges: true }
  );
  // Tiny warm top clip-lamp illuminating the flyers
  const nbLightBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.035, 0.06),
    createGlowMat({ color: 0xffe3a8, intensity: 1.5 })
  );
  nbLightBar.position.set(0, 1.85, 0.16);
  boardGroup.add(legL, legR, nbBox, nbRoof, nbLightBar);
  group.add(boardGroup);

  // =========================================================================
  // 10. BACK-ALLEY NEIGHBORING 2-STORY JAPANESE APARTMENT SLICE (星見アパート)
  //     Anchors the left-back skyline and frames the atmospheric narrow back-alley (小巷入口)!
  // =========================================================================
  const aptGroup = new THREE.Group();
  aptGroup.name = 'NeighborApartment';
  // Footprint: x in [-7.85, -5.65] (w=2.2), z in [-7.65, +1.25] (d=8.9)
  const aptCX = -6.75;
  const aptCZ = -3.20;
  const aptW = 2.20;
  const aptD = 8.90;

  const corrugatedTex = createCorrugatedSidingTexture('#5c6e8a', '#46556e');
  const aptUpperMat = createToonMat({
    color: 0xffffff,
    map: corrugatedTex,
    steps: 3,
    rimColor: 0x8abfff,
    rimStrength: 0.16,
  });
  const aptLowerMat = createToonMat({
    color: PALETTE.aptWallLower,
    steps: 3,
    rimColor: 0x8cb8eb,
    rimStrength: 0.12,
  });
  const aptRoofMat = createToonMat({ color: PALETTE.aptRoof, steps: 2, rimColor: 0x85b8f5, rimStrength: 0.18 });

  // Ground floor volume (y = y0 .. y0 + 2.75)
  const aptFloor1 = makeCelMesh(new THREE.BoxGeometry(aptW, 2.75, aptD), aptLowerMat, {
    position: [aptCX, y0 + 1.375, aptCZ],
    edges: true,
  });
  // Second floor volume (y = y0 + 2.75 .. y0 + 5.75)
  const aptFloor2 = makeCelMesh(new THREE.BoxGeometry(aptW + 0.06, 3.0, aptD + 0.04), aptUpperMat, {
    position: [aptCX, y0 + 4.25, aptCZ],
    edges: true,
  });
  // Mid-story rain drip ledge / divider band
  const midTrim = makeCelMesh(new THREE.BoxGeometry(aptW + 0.18, 0.12, aptD + 0.18), darkMetalMat, {
    position: [aptCX, y0 + 2.76, aptCZ],
    edges: true,
  });
  // Slanted Japanese shed roof with crisp overhanging eaves!
  const aptRoof = makeCelMesh(new THREE.BoxGeometry(aptW + 0.45, 0.14, aptD + 0.48), aptRoofMat, {
    position: [aptCX + 0.05, y0 + 5.92, aptCZ],
    rotation: [0, 0, -0.14],
    edges: true,
  });
  aptGroup.add(aptFloor1, aptFloor2, midTrim, aptRoof);

  // Glowing 2nd-floor curtained apartment windows (front +Z facing street & alley-side +X!)
  const aptWinTex = createAptWindowTexture();
  const aptWinGlow = createGlowMat({ map: aptWinTex, color: 0xffffff, intensity: 1.25 });

  // Front 2F Window (+Z) — placed cleanly in front of dark frame box so warm glow shines clearly!
  const winFrontFrame = makeCelMesh(new THREE.BoxGeometry(1.30, 1.36, 0.08), darkMetalMat, {
    position: [aptCX + 0.05, y0 + 4.28, 1.25],
    edges: true,
  });
  const winFront = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.24), aptWinGlow);
  winFront.position.set(aptCX + 0.05, y0 + 4.28, 1.302);

  // Mini 2F Balcony jutting cleanly out on +Z (z = 1.25..1.85)
  const balcFloor = makeCelMesh(new THREE.BoxGeometry(1.68, 0.09, 0.58), createToonMat({ color: 0x6f788f, steps: 2 }), {
    position: [aptCX + 0.05, y0 + 3.42, 1.54],
    edges: true,
  });
  const balcRailTop = makeCelMesh(new THREE.BoxGeometry(1.68, 0.045, 0.045), darkMetalMat, {
    position: [aptCX + 0.05, y0 + 4.02, 1.80],
    edges: true,
  });
  const balcRailL = makeCelMesh(new THREE.BoxGeometry(0.045, 0.045, 0.56), darkMetalMat, {
    position: [aptCX - 0.77, y0 + 4.02, 1.54],
  });
  const balcRailR = makeCelMesh(new THREE.BoxGeometry(0.045, 0.045, 0.56), darkMetalMat, {
    position: [aptCX + 0.87, y0 + 4.02, 1.54],
  });
  for (let bx = -0.74; bx <= 0.86; bx += 0.22) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.58, 0.024), darkMetalMat);
    picket.position.set(aptCX + bx, y0 + 3.72, 1.80);
    aptGroup.add(picket);
  }
  aptGroup.add(winFrontFrame, winFront, balcFloor, balcRailTop, balcRailL, balcRailR);

  // Alley-facing 2F Window (+X) casting warm domestic light down into the narrow alley!
  const winAlleyFrame = makeCelMesh(new THREE.BoxGeometry(0.08, 1.18, 1.15), darkMetalMat, {
    position: [-5.63, y0 + 4.35, -1.2],
    edges: true,
  });
  const winAlley = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.06), aptWinGlow);
  winAlley.rotation.y = Math.PI / 2;
  winAlley.position.set(-5.578, y0 + 4.35, -1.2);

  // Second alley 2F window further back with soft late-night cool-warm study glow
  const winAlley2Frame = makeCelMesh(new THREE.BoxGeometry(0.08, 1.06, 1.02), darkMetalMat, {
    position: [-5.63, y0 + 4.35, -4.6],
    edges: true,
  });
  const winAlley2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.90, 0.94),
    createGlowMat({ map: aptWinTex, color: 0xaad4ff, intensity: 0.72 })
  );
  winAlley2.rotation.y = Math.PI / 2;
  winAlley2.position.set(-5.578, y0 + 4.35, -4.6);

  // Architectural trim on apartment ground floor (front wainscot + mailbox cluster + outer side utility boxes)
  const wainscotMat = createToonMat({ color: 0x7c869e, steps: 3, rimStrength: 0.10 });
  const aptWainscot = makeCelMesh(new THREE.BoxGeometry(aptW + 0.05, 0.72, aptD + 0.05), wainscotMat, {
    position: [aptCX, y0 + 0.36, aptCZ],
    edges: true,
  });
  // Mailboxes & small frosted hall window on front +Z ground facade behind notice board
  const mailboxCluster = makeCelMesh(new THREE.BoxGeometry(0.68, 0.36, 0.16), createToonMat({ color: 0xc95a4e, steps: 2 }), {
    position: [aptCX + 0.45, y0 + 1.38, 1.30],
    edges: true,
  });
  const front1FWinFrame = makeCelMesh(new THREE.BoxGeometry(0.76, 0.62, 0.08), darkMetalMat, {
    position: [aptCX - 0.35, y0 + 1.88, 1.25],
    edges: true,
  });
  const front1FWin = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.52),
    createGlowMat({ color: 0xffe0a6, intensity: 0.92 })
  );
  front1FWin.position.set(aptCX - 0.35, y0 + 1.88, 1.302);

  // Outer left-side (-X) residential water heater (給湯器), conduit pipe & frosted louver window so left side feels detailed!
  const waterHeater = makeCelMesh(new THREE.BoxGeometry(0.22, 0.76, 0.48), createToonMat({ color: 0xd0d6e4, steps: 2 }), {
    position: [-7.90, y0 + 1.48, -1.6],
    edges: true,
  });
  const sideSmallWin = makeCelMesh(new THREE.BoxGeometry(0.06, 0.58, 0.68), darkMetalMat, {
    position: [-7.86, y0 + 1.95, -4.4],
    edges: true,
  });
  const sideSmallGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.48),
    createGlowMat({ color: 0xffe2ad, intensity: 0.78 })
  );
  sideSmallGlow.rotation.y = -Math.PI / 2;
  sideSmallGlow.position.set(-7.90, y0 + 1.95, -4.4);
  const sidePipe = makeCelMesh(new THREE.CylinderGeometry(0.035, 0.035, 5.6, 8), darkMetalMat, {
    position: [-7.88, y0 + 2.8, -0.35],
    hull: 0.01,
  });
  aptGroup.add(
    winAlleyFrame,
    winAlley,
    winAlley2Frame,
    winAlley2,
    aptWainscot,
    mailboxCluster,
    front1FWinFrame,
    front1FWin,
    waterHeater,
    sideSmallWin,
    sideSmallGlow,
    sidePipe
  );

  // Apartment Ground-Floor Alley Entrance Door, Overhanging Awning & Mailboxes
  const aptDoor = makeCelMesh(new THREE.BoxGeometry(0.08, 1.98, 0.92), woodMat, {
    position: [-5.64, y0 + 0.99, 0.15],
    edges: true,
  });
  const aptDoorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.82),
    createGlowMat({ color: 0xffd58f, intensity: 0.95 })
  );
  aptDoorGlass.rotation.y = Math.PI / 2;
  aptDoorGlass.position.set(-5.59, y0 + 1.38, 0.15);

  const aptAwning = makeCelMesh(new THREE.BoxGeometry(0.58, 0.06, 1.32), darkMetalMat, {
    position: [-5.38, y0 + 2.18, 0.15],
    rotation: [0, 0, -0.22],
    edges: true,
  });
  // Retro Japanese Enamel-Shade Glowing Alley Sconce Lamp (路地裏の外灯) right at alley entrance!
  const sconceBracket = makeCelMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), darkMetalMat, {
    position: [-5.46, y0 + 2.74, 0.92],
    rotation: [0, 0, Math.PI / 2],
  });
  const sconceShade = makeCelMesh(new THREE.ConeGeometry(0.18, 0.12, 14), createToonMat({ color: 0x2b5752, steps: 2 }), {
    position: [-5.28, y0 + 2.72, 0.92],
    hull: 0.01,
  });
  const sconceBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 8),
    createGlowMat({ color: 0xffd482, intensity: 1.95 })
  );
  sconceBulb.position.set(-5.28, y0 + 2.63, 0.92);

  // Vertical rain drainpipe, gas meter box & wall insulator bracket on apartment front-right corner
  const aptPipe = makeCelMesh(new THREE.CylinderGeometry(0.04, 0.04, 5.75, 8), darkMetalMat, {
    position: [-5.58, y0 + 2.88, 1.15],
    hull: 0.01,
  });
  const gasMeter = makeCelMesh(new THREE.BoxGeometry(0.24, 0.36, 0.28), createToonMat({ color: 0x9aa4b8, steps: 2 }), {
    position: [-5.52, y0 + 1.15, -1.25],
    edges: true,
  });

  // Wall insulator bracket connecting overhead service drop wire from Utility Pole #2 -> Apartment!
  const aptWireAnchor = new THREE.Vector3(-5.60, y0 + 5.25, 1.15);
  const aptBracket = makeCelMesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), darkMetalMat, {
    position: [-5.58, y0 + 5.25, 1.15],
  });
  group.add(createSaggingWire(pole2.wireAnchorsMid[0], aptWireAnchor, 0.26, 0.011, wireMat));

  aptGroup.add(aptDoor, aptDoorGlass, aptAwning, sconceBracket, sconceShade, sconceBulb, aptPipe, gasMeter, aptBracket);
  group.add(aptGroup);

  // =========================================================================
  // 11. ALLEY STORYTELLING PROPS: Stacked Delivery Crates & Potted Plants
  // =========================================================================
  const crateYellowMat = createToonMat({ color: PALETTE.crateYellow, steps: 3, rimColor: 0xffe48c, rimStrength: 0.18 });
  const crateBlueMat = createToonMat({ color: PALETTE.crateBlue, steps: 3, rimColor: 0x8cc6ff, rimStrength: 0.18 });

  // Stacked beer / milk crates tucked beside the konbini alley rear corner
  const crateSpecs = [
    [-3.95, 0.17, -3.55, 0.08, crateYellowMat],
    [-3.95, 0.51, -3.55, -0.05, crateYellowMat],
    [-3.98, 0.17, -3.02, -0.12, crateBlueMat],
  ];
  crateSpecs.forEach(([cx, cy, cz, ry, mat]) => {
    const cr = makeCelMesh(new THREE.BoxGeometry(0.44, 0.34, 0.44), mat, {
      position: [cx, y0 + cy, cz],
      rotation: [0, ry, 0],
      edges: true,
    });
    group.add(cr);
  });

  // Cute terracotta potted plants beside the apartment entrance & 2F balcony!
  const potMat = createToonMat({ color: 0xb5644a, steps: 2 });
  const leafMat = createToonMat({ color: PALETTE.foliageMid, steps: 3, rimColor: 0x73e0c2, rimStrength: 0.24 });

  function addPottedPlant(px, py, pz, s = 1.0) {
    const p = new THREE.Group();
    p.position.set(px, py, pz);
    const pot = makeCelMesh(new THREE.CylinderGeometry(0.14 * s, 0.10 * s, 0.22 * s, 10), potMat, {
      position: [0, 0.11 * s, 0],
      hull: 0.01,
    });
    const bush = makeCelMesh(new THREE.IcosahedronGeometry(0.19 * s, 1), leafMat, {
      position: [0, 0.30 * s, 0],
      scale: [1.0, 1.15, 1.0],
      hull: 0.012,
    });
    p.add(pot, bush);
    group.add(p);
  }
  addPottedPlant(-5.36, y0, 0.96, 1.15);
  addPottedPlant(-5.34, y0, -0.68, 0.85);
  addPottedPlant(aptCX - 0.42, y0 + 3.47, 1.56, 0.8);

  return { group };
}
