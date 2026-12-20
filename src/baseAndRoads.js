import * as THREE from 'three';
import { PALETTE, createToonMat, makeCelMesh, addInkEdges } from './palette.js';
import { createSidewalkTexture, createParkingStencilTexture, createParkingSignTexture } from './textures.js';

export const DIORAMA_SIZE = 16.0;
export const HALF_SIZE = DIORAMA_SIZE / 2;
export const SIDEWALK_Y = 0.16;

/**
 * Custom Anime Wet Asphalt + Real-Time Planar Puddle Reflection + Reflective Crosswalk Shader.
 * Renders the L-shaped road, parking asphalt, white road lines, zebra crosswalks,
 * organic puddles, animated concentric raindrop ripples, and glowing wet neon reflections
 * in a single crisp z-fighting-free shader pass.
 */
function createWetRoadMaterial(reflectTexture, resolutionVec2) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReflectMap: { value: reflectTexture },
      uResolution: { value: resolutionVec2 },
      uAsphaltColor: { value: new THREE.Color(0x182036) },
      uWetColor: { value: new THREE.Color(0x101729) },
      uLineColor: { value: new THREE.Color(0xeef4ff) },
      // Analytical soft night light pools on wet asphalt for rich anime color harmony
      uStoreLightPos: { value: new THREE.Vector3(-0.8, 2.6, 1.4) },
      uStreetLightPos: { value: new THREE.Vector3(4.3, 5.8, 3.7) },
      uVendingLightPos: { value: new THREE.Vector3(2.5, 1.6, -2.3) },
      uAlleyLightPos: { value: new THREE.Vector3(-4.9, 2.7, 0.9) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uReflectMap;
      uniform vec2 uResolution;
      uniform vec3 uAsphaltColor;
      uniform vec3 uWetColor;
      uniform vec3 uLineColor;
      uniform vec3 uStoreLightPos;
      uniform vec3 uStreetLightPos;
      uniform vec3 uVendingLightPos;
      uniform vec3 uAlleyLightPos;

      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 3; i++) {
          v += amp * noise2D(p);
          p *= 2.05;
          amp *= 0.5;
        }
        return v;
      }

      // Concentric anime raindrop ripples across a tiled grid
      vec2 computeRipples(vec2 xz, float time, out float ringGlow) {
        vec2 totalOffset = vec2(0.0);
        ringGlow = 0.0;
        for (int layer = 0; layer < 2; layer++) {
          float scale = layer == 0 ? 0.85 : 1.35;
          vec2 p = xz * scale + float(layer) * 17.3;
          vec2 cell = floor(p);
          vec2 local = fract(p) - 0.5;

          float rnd = hash21(cell + float(layer) * 31.7);
          float rnd2 = hash21(cell + 91.2 + float(layer) * 13.1);
          vec2 center = (vec2(rnd, rnd2) - 0.5) * 0.55;

          float t = fract(time * (0.68 + rnd * 0.35) + rnd * 6.2831);
          float dist = length(local - center);
          float radius = t * 0.48;
          float wave = exp(-abs(dist - radius) * 34.0) * (1.0 - t) * smoothstep(0.0, 0.06, t);
          float waveInner = exp(-abs(dist - radius * 0.62) * 38.0) * (1.0 - t) * 0.55;
          float combined = wave + waveInner;

          vec2 dir = normalize(local - center + vec2(1e-4));
          totalOffset += dir * combined * 0.011;
          ringGlow += combined;
        }
        return totalOffset;
      }

      float boxMask(vec2 p, vec2 c, vec2 halfSize) {
        vec2 d = abs(p - c) - halfSize;
        float dist = max(d.x, d.y);
        return 1.0 - smoothstep(-0.018, 0.018, dist);
      }

      void main() {
        vec2 p = vWorldPos.xz;

        // Subtle asphalt grain + wet blotches
        float nLarge = fbm(p * 0.42 + vec2(3.1, -1.7));
        float nFine = noise2D(p * 6.5);

        // Curated organic puddle pools positioned for maximum dramatic reflection of the konbini & streetlight
        float p1 = 1.0 - smoothstep(1.3, 2.35, length((p - vec2(4.9, 5.2)) * vec2(0.85, 1.05)) + (nLarge - 0.5) * 0.9);
        float p2 = 1.0 - smoothstep(1.1, 2.1, length((p - vec2(-0.6, 5.4)) * vec2(0.62, 1.25)) + (nLarge - 0.5) * 0.75);
        float p3 = 1.0 - smoothstep(0.95, 1.85, length((p - vec2(5.4, -1.4)) * vec2(1.15, 0.65)) + (nLarge - 0.5) * 0.7);
        float p4 = 1.0 - smoothstep(0.85, 1.65, length((p - vec2(2.3, -5.8)) * vec2(0.9, 0.95)) + (nLarge - 0.5) * 0.65);
        float p5 = 1.0 - smoothstep(0.75, 1.55, length((p - vec2(-4.8, 5.2)) * vec2(0.75, 1.1)) + (nLarge - 0.5) * 0.6);

        // Continuous wet sheen strip along the gutter line
        float gutterFront = 1.0 - smoothstep(0.18, 0.85, abs(p.y - 4.35));
        float gutterRight = 1.0 - smoothstep(0.18, 0.85, abs(p.x - 4.35));
        float gutterWet = max(gutterFront * step(p.x, 4.7), gutterRight * step(p.y, 4.7)) * 0.72;

        float puddleRaw = clamp(max(max(max(p1, p2), max(p3, p4)), max(p5, gutterWet)), 0.0, 1.0);
        // Smooth painterly anime puddle contour (no harsh chalky ring)
        float puddleMask = smoothstep(0.28, 0.50, puddleRaw);
        float puddleRim = smoothstep(0.25, 0.36, puddleRaw) * (1.0 - smoothstep(0.36, 0.54, puddleRaw));

        // --- Japanese Road Markings & Reflective Zebra Crosswalks ---
        float paintMask = 0.0;

        // Crosswalk 1 (Front street: x around 0.55..2.35, 5 horizontal stripes across z = 4.55..7.45)
        for (int i = 0; i < 5; i++) {
          float cz = 4.62 + float(i) * 0.68;
          paintMask = max(paintMask, boxMask(p, vec2(1.35, cz), vec2(0.92, 0.21)));
        }

        // Crosswalk 2 (Side street: z around 0.55..2.35, 5 vertical stripes across x = 4.55..7.45)
        for (int i = 0; i < 5; i++) {
          float cx = 4.62 + float(i) * 0.68;
          paintMask = max(paintMask, boxMask(p, vec2(cx, 1.35), vec2(0.21, 0.92)));
        }

        // White Stop Lines (停止線) just before each crosswalk
        paintMask = max(paintMask, boxMask(p, vec2(-0.42, 6.02), vec2(0.11, 1.55)));
        paintMask = max(paintMask, boxMask(p, vec2(6.02, -0.42), vec2(1.55, 0.11)));

        // Subtle outer lane edge lines (車道外側線)
        paintMask = max(paintMask, boxMask(p, vec2(-3.8, 4.32), vec2(3.8, 0.045)) * step(p.x, 0.0));
        paintMask = max(paintMask, boxMask(p, vec2(4.32, -4.0), vec2(0.045, 3.8)) * step(p.y, 0.0));

        // Dashed center divider hints along far outer road edge
        float dashFront = step(0.35, fract(p.x * 0.38)) * boxMask(p, vec2(-4.0, 6.95), vec2(3.4, 0.045));
        float dashRight = step(0.35, fract(p.y * 0.38)) * boxMask(p, vec2(6.95, -4.0), vec2(0.045, 3.4));
        paintMask = max(paintMask, max(dashFront, dashRight) * 0.85);

        // Parking Bay White Stall Lines (x in [0.45, 3.65], z in [-7.55, -4.25])
        paintMask = max(paintMask, boxMask(p, vec2(2.05, -4.32), vec2(1.58, 0.045)));
        paintMask = max(paintMask, boxMask(p, vec2(2.05, -5.92), vec2(1.58, 0.045)));
        paintMask = max(paintMask, boxMask(p, vec2(2.05, -7.52), vec2(1.58, 0.045)));
        paintMask = max(paintMask, boxMask(p, vec2(0.48, -5.92), vec2(0.045, 1.62)));

        // Slight asphalt wear on paint so it feels painterly
        paintMask *= (0.86 + 0.14 * nFine);

        // Base damp indigo-slate asphalt color
        vec3 baseCol = mix(uAsphaltColor, uWetColor, 0.42 + 0.58 * puddleMask);
        baseCol *= (0.94 + 0.10 * nFine);

        // Clean anime neon & lamp light pools on wet indigo asphalt (no muddy olive shift!)
        float dStore = length(p - uStoreLightPos.xz);
        float storeGlow = exp(-dStore * 0.31) * 0.34;
        vec3 storeCol = mix(vec3(0.34, 0.96, 0.84), vec3(0.96, 0.78, 0.64), smoothstep(1.8, 5.0, dStore));

        float dStreet = length(p - uStreetLightPos.xz);
        float streetGlow = exp(-dStreet * 0.36) * 0.38;
        vec3 streetCol = vec3(1.0, 0.76, 0.42);

        float dVend = length(p - uVendingLightPos.xz);
        float vendGlow = exp(-dVend * 0.42) * 0.34;
        vec3 vendCol = mix(vec3(0.36, 0.80, 1.0), vec3(1.0, 0.52, 0.44), smoothstep(-1.5, -3.2, p.y));

        float dAlley = length(p - uAlleyLightPos.xz);
        float alleyGlow = exp(-dAlley * 0.40) * 0.28;
        vec3 alleyCol = vec3(1.0, 0.68, 0.38);

        vec3 litAsphalt = baseCol;
        litAsphalt += storeCol * storeGlow * (0.45 + 0.55 * puddleMask);
        litAsphalt += streetCol * streetGlow * (0.50 + 0.50 * puddleMask);
        litAsphalt += vendCol * vendGlow * (0.45 + 0.55 * puddleMask);
        litAsphalt += alleyCol * alleyGlow * 0.55;

        // Paint layer (crisp luminous wet zebra crosswalks!)
        vec3 paintLit = uLineColor * (0.62 + streetGlow * 0.85 + storeGlow * 0.68 + vendGlow * 0.42);
        paintLit += streetCol * streetGlow * 0.25 + storeCol * storeGlow * 0.18;
        vec3 surfaceCol = mix(litAsphalt, paintLit, paintMask * (0.94 - 0.16 * puddleMask));

        // --- Real-Time Planar Mirror Reflection + Animated Ripples ---
        float ringGlow = 0.0;
        vec2 rippleOffset = computeRipples(p, uTime, ringGlow);

        vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
        vec2 reflectUV = vec2(screenUV.x, 1.0 - screenUV.y);

        vec2 distUV = clamp(reflectUV + rippleOffset * (0.40 + 0.90 * puddleMask), vec2(0.002), vec2(0.998));

        vec3 reflCenter = texture2D(uReflectMap, distUV).rgb;
        // Soft vertical neon stretch for realistic wet asphalt sheen
        vec3 reflBlur = (
          texture2D(uReflectMap, clamp(distUV + vec2(0.0, 0.008), vec2(0.002), vec2(0.998))).rgb +
          texture2D(uReflectMap, clamp(distUV - vec2(0.0, 0.008), vec2(0.002), vec2(0.998))).rgb +
          texture2D(uReflectMap, clamp(distUV + vec2(0.0, 0.018), vec2(0.002), vec2(0.998))).rgb +
          texture2D(uReflectMap, clamp(distUV - vec2(0.0, 0.018), vec2(0.002), vec2(0.998))).rgb
        ) * 0.25;

        vec3 reflColor = mix(reflBlur, reflCenter, puddleMask);

        // View-angle Fresnel for realistic grazing-angle wet mirror reflections
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(viewDir.y, 0.0, 1.0);
        float fresnel = mix(0.24, 0.88, pow(1.0 - ndotv, 2.1));

        // Crosswalk stripes reflect bright neon cleanly when wet!
        float reflStrength = mix(0.24 * fresnel, 0.78 * fresnel, puddleMask);
        reflStrength *= mix(1.0, 0.66, paintMask);

        vec3 finalCol = mix(surfaceCol, reflColor * 1.08 + surfaceCol * 0.20, reflStrength);

        // Delicate neon-tinted anime raindrop ripple rings & subtle glossy puddle catchlight
        vec3 rippleTint = mix(vec3(0.58, 0.82, 1.0), vec3(1.0, 0.86, 0.62), clamp(streetGlow * 2.2, 0.0, 0.8));
        finalCol += rippleTint * ringGlow * (0.12 * puddleMask + 0.025);
        finalCol += vec3(0.42, 0.68, 0.96) * puddleRim * 0.065;

        // Subtle dark ink framing right along the diorama outer square edge
        float edgeDist = min(8.0 - abs(p.x), 8.0 - abs(p.y));
        float edgeInk = 1.0 - smoothstep(0.0, 0.08, edgeDist);
        finalCol = mix(finalCol, vec3(0.07, 0.09, 0.16), edgeInk * 0.85);

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

/**
 * Builds the complete square collectible diorama base, L-shaped wet road,
 * raised sidewalk with rounded street corner, curbs, storm drain gutters & grates,
 * parking bay with wheel stops, and rear Japanese concrete block wall + hedge.
 */
export function buildBaseAndRoads(reflectTexture, resolutionVec2) {
  const root = new THREE.Group();
  root.name = 'BaseAndRoads';

  // Groups separated so planar reflection pass can hide base underside & road cleanly
  const basePlinthGroup = new THREE.Group();
  basePlinthGroup.name = 'BasePlinth';
  root.add(basePlinthGroup);

  const roadGroup = new THREE.Group();
  roadGroup.name = 'WetRoad';
  root.add(roadGroup);

  const groundFeaturesGroup = new THREE.Group();
  groundFeaturesGroup.name = 'SidewalkAndDetails';
  root.add(groundFeaturesGroup);

  // --- 1. Collectible Square Cutaway Base Plinth ---
  // Upper concrete/asphalt cutaway stratum
  const upperSlabMat = createToonMat({
    color: PALETTE.baseStrataMid,
    steps: 2,
    rimColor: 0x5c73a8,
    rimStrength: 0.12,
  });
  const upperSlab = makeCelMesh(
    new THREE.BoxGeometry(DIORAMA_SIZE, 0.36, DIORAMA_SIZE),
    upperSlabMat,
    {
      position: [0, -0.19, 0],
      edges: true,
      castShadow: false,
      receiveShadow: true,
    }
  );
  basePlinthGroup.add(upperSlab);

  // Lower dark geological/foundation cutaway stratum
  const lowerSlabMat = createToonMat({
    color: PALETTE.baseStrataDark,
    steps: 2,
    rimColor: 0x485c8c,
    rimStrength: 0.08,
  });
  const lowerSlab = makeCelMesh(
    new THREE.BoxGeometry(DIORAMA_SIZE, 0.78, DIORAMA_SIZE),
    lowerSlabMat,
    {
      position: [0, -0.76, 0],
      edges: true,
      castShadow: false,
      receiveShadow: false,
    }
  );
  basePlinthGroup.add(lowerSlab);

  // Sleek dark resin/wood museum display tray pedestal rim at bottom
  const trimMat = createToonMat({
    color: PALETTE.baseTrim,
    steps: 2,
    rimColor: 0x6f8ec9,
    rimStrength: 0.22,
  });
  const displayRim = makeCelMesh(
    new THREE.BoxGeometry(DIORAMA_SIZE + 0.34, 0.22, DIORAMA_SIZE + 0.34),
    trimMat,
    {
      position: [0, -1.26, 0],
      edges: true,
      castShadow: false,
      receiveShadow: false,
    }
  );
  basePlinthGroup.add(displayRim);

  // Subtle brass/pale-gold hairline accent strip along display plinth rim (collectible touch)
  const accentTrim = makeCelMesh(
    new THREE.BoxGeometry(DIORAMA_SIZE + 0.37, 0.032, DIORAMA_SIZE + 0.37),
    createToonMat({
      color: 0x5d729c,
      emissive: 0x22304f,
      emissiveIntensity: 0.6,
      steps: 2,
      rimStrength: 0.25,
    }),
    { position: [0, -1.16, 0], castShadow: false, receiveShadow: false }
  );
  basePlinthGroup.add(accentTrim);

  // --- 2. Wet Reflective Road Plane (y = 0.0) ---
  const roadMat = createWetRoadMaterial(reflectTexture, resolutionVec2);
  const roadGeom = new THREE.PlaneGeometry(DIORAMA_SIZE, DIORAMA_SIZE, 1, 1);
  roadGeom.rotateX(-Math.PI / 2);
  const roadMesh = new THREE.Mesh(roadGeom, roadMat);
  roadMesh.position.y = 0.0;
  roadMesh.receiveShadow = false;
  roadGroup.add(roadMesh);

  // --- 3. Raised Sidewalk Plateau (y = +0.16) with Rounded Corner & Parking Bay Cutout ---
  const swShape = new THREE.Shape();
  // Coordinates map directly: shape(x, y) -> world(x, z) after rotateX(+PI/2)
  swShape.moveTo(-HALF_SIZE, -HALF_SIZE);
  swShape.lineTo(0.18, -HALF_SIZE);
  swShape.lineTo(0.18, -4.08);
  swShape.lineTo(3.85, -4.08);
  swShape.lineTo(3.85, 2.65);
  // Smooth quarter-circle street corner from (3.85, 2.65) to (2.65, 3.85)
  swShape.absarc(2.65, 2.65, 1.2, 0, Math.PI / 2, false);
  swShape.lineTo(-HALF_SIZE, 3.85);
  swShape.closePath();

  const swGeom = new THREE.ExtrudeGeometry(swShape, {
    depth: SIDEWALK_Y,
    bevelEnabled: false,
    curveSegments: 16,
  });
  swGeom.rotateX(Math.PI / 2);
  swGeom.translate(0, SIDEWALK_Y, 0);

  // Clean UV scaling for sidewalk concrete tiles
  const posAttr = swGeom.attributes.position;
  const uvAttr = swGeom.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(i, posAttr.getX(i) / 14.0, posAttr.getZ(i) / 14.0);
  }
  uvAttr.needsUpdate = true;

  const sidewalkTex = createSidewalkTexture();
  const sidewalkMat = createToonMat({
    color: 0xd9e1f2,
    map: sidewalkTex,
    steps: 3,
    rimColor: 0x7cb6ff,
    rimStrength: 0.08,
  });
  const sidewalkMesh = makeCelMesh(swGeom, sidewalkMat, {
    castShadow: false,
    receiveShadow: true,
    edges: true,
    edgeAngle: 32,
  });
  groundFeaturesGroup.add(sidewalkMesh);

  // --- 4. Concrete Curb Stones (縁石) & Storm Drain Gutter (排水沟 + グレーチング) ---
  const curbMat = createToonMat({
    color: PALETTE.curb,
    steps: 3,
    rimColor: 0x9ac6ff,
    rimStrength: 0.14,
  });
  const gutterConcreteMat = createToonMat({
    color: 0x4f5870,
    steps: 2,
    rimStrength: 0.05,
  });
  const grateFrameMat = createToonMat({
    color: PALETTE.drainMetal,
    steps: 2,
    rimColor: 0x8bb6e8,
    rimStrength: 0.22,
  });
  const drainPitMat = new THREE.MeshBasicMaterial({ color: 0x0c1120 });

  // Helper to place a detailed slotted storm drain grate (グレーチング)
  function addStormDrainGrate(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0.008, z);
    g.rotation.y = rotY;

    // Dark recessed storm water channel underneath
    const pit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.012, 0.30), drainPitMat);
    pit.position.y = 0.004;
    g.add(pit);

    // Outer metallic grate frame
    const frameL = makeCelMesh(new THREE.BoxGeometry(0.92, 0.022, 0.035), grateFrameMat, {
      position: [0, 0.012, -0.145],
      castShadow: false,
      edges: true,
    });
    const frameR = makeCelMesh(new THREE.BoxGeometry(0.92, 0.022, 0.035), grateFrameMat, {
      position: [0, 0.012, 0.145],
      castShadow: false,
      edges: true,
    });
    g.add(frameL, frameR);

    // Slotted steel grate bars
    const barGeo = new THREE.BoxGeometry(0.035, 0.02, 0.26);
    for (let i = -5; i <= 5; i++) {
      const bar = new THREE.Mesh(barGeo, grateFrameMat);
      bar.position.set(i * 0.078, 0.013, 0);
      g.add(bar);
    }
    // Center tie bar
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.018, 0.025), grateFrameMat);
    midBar.position.set(0, 0.013, 0);
    g.add(midBar);

    groundFeaturesGroup.add(g);
  }

  // Front straight curb & concrete gutter channel (x from -7.95 to +2.65 along z = 3.85)
  for (let x = -7.5; x <= 2.2; x += 0.96) {
    // Drop height slightly at crosswalk ramp around x = 0.8..2.0
    const isRamp = x > 0.5 && x < 2.2;
    const h = isRamp ? 0.08 : 0.185;
    const curb = makeCelMesh(new THREE.BoxGeometry(0.93, h, 0.20), curbMat, {
      position: [x, h / 2, 3.84],
      edges: true,
      softEdges: true,
      castShadow: true,
    });
    groundFeaturesGroup.add(curb);
  }
  // Front concrete gutter slab flush along curb
  const frontGutter = makeCelMesh(
    new THREE.BoxGeometry(10.75, 0.012, 0.36),
    gutterConcreteMat,
    {
      position: [-2.62, 0.006, 4.10],
      castShadow: false,
      receiveShadow: true,
      edges: true,
      softEdges: true,
    }
  );
  groundFeaturesGroup.add(frontGutter);

  // Right straight curb & concrete gutter channel (z from -4.08 to +2.65 along x = 3.85)
  for (let z = -3.65; z <= 2.2; z += 0.96) {
    const isRamp = z > 0.5 && z < 2.2;
    const h = isRamp ? 0.08 : 0.185;
    const curb = makeCelMesh(new THREE.BoxGeometry(0.20, h, 0.93), curbMat, {
      position: [3.84, h / 2, z],
      edges: true,
      softEdges: true,
      castShadow: true,
    });
    groundFeaturesGroup.add(curb);
  }
  const rightGutter = makeCelMesh(
    new THREE.BoxGeometry(0.36, 0.012, 6.8),
    gutterConcreteMat,
    {
      position: [4.10, 0.006, -0.72],
      castShadow: false,
      receiveShadow: true,
      edges: true,
      softEdges: true,
    }
  );
  groundFeaturesGroup.add(rightGutter);

  // Curved corner curb segments
  const cornerSteps = 6;
  for (let i = 0; i < cornerSteps; i++) {
    const a = ((i + 0.5) / cornerSteps) * (Math.PI / 2);
    const cx = 2.65 + Math.cos(a) * 1.18;
    const cz = 2.65 + Math.sin(a) * 1.18;
    const seg = makeCelMesh(new THREE.BoxGeometry(0.36, 0.185, 0.20), curbMat, {
      position: [cx, 0.0925, cz],
      rotation: [0, -a + Math.PI / 2, 0],
      edges: true,
      softEdges: true,
    });
    groundFeaturesGroup.add(seg);
  }

  // Place 6 detailed storm drain grates along the L-shaped gutters & parking edge
  addStormDrainGrate(-5.6, 4.10, 0);
  addStormDrainGrate(-2.4, 4.10, 0);
  addStormDrainGrate(0.3, 4.10, 0);
  addStormDrainGrate(4.10, 0.25, Math.PI / 2);
  addStormDrainGrate(4.10, -2.55, Math.PI / 2);
  addStormDrainGrate(4.10, -5.9, Math.PI / 2);

  // --- 5. Japanese Yellow Tactile Paving Blocks (点字ブロック) at Crosswalk Ramps ---
  const tactileMat = createToonMat({
    color: 0xf2c641,
    steps: 2,
    rimColor: 0xffe994,
    rimStrength: 0.15,
  });
  // Front crosswalk tactile strip
  for (let i = 0; i < 4; i++) {
    const tile = makeCelMesh(new THREE.BoxGeometry(0.36, 0.018, 0.36), tactileMat, {
      position: [0.80 + i * 0.39, SIDEWALK_Y + 0.009, 3.44],
      edges: true,
      softEdges: true,
      castShadow: false,
    });
    groundFeaturesGroup.add(tile);
  }
  // Right crosswalk tactile strip
  for (let i = 0; i < 4; i++) {
    const tile = makeCelMesh(new THREE.BoxGeometry(0.36, 0.018, 0.36), tactileMat, {
      position: [3.44, SIDEWALK_Y + 0.009, 0.80 + i * 0.39],
      edges: true,
      softEdges: true,
      castShadow: false,
    });
    groundFeaturesGroup.add(tile);
  }

  // --- 6. Back-Alley Damp Concrete Paving & Narrow Puddle Strip ---
  const alleyMat = createToonMat({
    color: PALETTE.alleyFloor,
    steps: 3,
    rimColor: 0x7cb6ff,
    rimStrength: 0.08,
  });
  const alleyFloor = makeCelMesh(new THREE.BoxGeometry(2.05, 0.016, 9.4), alleyMat, {
    position: [-4.62, SIDEWALK_Y + 0.008, -3.25],
    castShadow: false,
    receiveShadow: true,
    edges: true,
    softEdges: true,
  });
  groundFeaturesGroup.add(alleyFloor);

  // Narrow alley center drainage strip + glossy amber-lit alley puddle
  const alleyDrain = makeCelMesh(new THREE.BoxGeometry(0.16, 0.018, 8.8), grateFrameMat, {
    position: [-4.62, SIDEWALK_Y + 0.011, -3.2],
    castShadow: false,
  });
  groundFeaturesGroup.add(alleyDrain);

  const alleyPuddle = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 24),
    new THREE.MeshBasicMaterial({
      color: 0x3b4d70,
      transparent: true,
      opacity: 0.65,
    })
  );
  alleyPuddle.rotation.x = -Math.PI / 2;
  alleyPuddle.scale.set(0.65, 1.9, 1);
  alleyPuddle.position.set(-4.62, SIDEWALK_Y + 0.022, 0.3);
  groundFeaturesGroup.add(alleyPuddle);

  // --- 7. Convenience Store Parking Spaces (停车位: 2 Kei/Customer Stalls) ---
  // Stencils ("軽" and "P") painted flat onto parking asphalt
  const stencilKei = createParkingStencilTexture('軽');
  const stencilP = createParkingStencilTexture('P');
  const stencilMat1 = new THREE.MeshBasicMaterial({
    map: stencilKei,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  const stencilMat2 = new THREE.MeshBasicMaterial({
    map: stencilP,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });

  const mark1 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), stencilMat1);
  mark1.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  mark1.position.set(2.35, 0.012, -5.12);
  groundFeaturesGroup.add(mark1);

  const mark2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), stencilMat2);
  mark2.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  mark2.position.set(2.35, 0.012, -6.72);
  groundFeaturesGroup.add(mark2);

  // Paired Concrete Wheel Stops (車止めブロック) with yellow reflector stripes
  const wheelStopMat = createToonMat({ color: 0xa4aec4, steps: 3, rimStrength: 0.14 });
  const reflectorYellow = createToonMat({
    color: 0xffd154,
    emissive: 0x997320,
    emissiveIntensity: 0.55,
    steps: 2,
  });

  const wheelStopZs = [-4.82, -5.42, -6.42, -7.02];
  wheelStopZs.forEach((wz) => {
    const ws = makeCelMesh(new THREE.BoxGeometry(0.18, 0.12, 0.42), wheelStopMat, {
      position: [0.88, 0.06, wz],
      edges: true,
    });
    const ref = makeCelMesh(new THREE.BoxGeometry(0.02, 0.055, 0.14), reflectorYellow, {
      position: [0.975, 0.07, wz],
      castShadow: false,
    });
    groundFeaturesGroup.add(ws, ref);
  });

  // Standing Konbini Parking Sign ("P お客様専用")
  const pSignGroup = new THREE.Group();
  pSignGroup.position.set(0.38, SIDEWALK_Y, -4.32);
  const pPost = makeCelMesh(
    new THREE.CylinderGeometry(0.032, 0.035, 1.85, 10),
    createToonMat({ color: PALETTE.guardrailWhite, steps: 2 }),
    { position: [0, 0.925, 0], hull: 0.012 }
  );
  const pSignTex = createParkingSignTexture();
  const pSignBoard = makeCelMesh(
    new THREE.BoxGeometry(0.04, 0.68, 0.52),
    [
      createToonMat({ map: pSignTex, emissive: 0x304868, emissiveMap: pSignTex, emissiveIntensity: 0.25, steps: 2 }),
      createToonMat({ color: 0x8e98ad, steps: 2 }),
      createToonMat({ color: 0x8e98ad, steps: 2 }),
      createToonMat({ color: 0x8e98ad, steps: 2 }),
      createToonMat({ color: 0x8e98ad, steps: 2 }),
      createToonMat({ color: 0x8e98ad, steps: 2 }),
    ],
    { position: [0.02, 1.56, 0], edges: true }
  );
  pSignGroup.add(pPost, pSignBoard);
  groundFeaturesGroup.add(pSignGroup);

  // --- 8. Rear Japanese Concrete Block Wall (ブロック塀) & Trimmed Hedge ---
  // Frames the back edge cleanly so rotating 360° behind the store looks completely finished!
  const blockWallMat = createToonMat({ color: 0x7b8399, steps: 3, rimStrength: 0.1 });
  const rearWall = makeCelMesh(new THREE.BoxGeometry(3.75, 0.95, 0.18), blockWallMat, {
    position: [-1.72, SIDEWALK_Y + 0.475, -7.82],
    edges: true,
  });
  const rearWallCap = makeCelMesh(new THREE.BoxGeometry(3.82, 0.07, 0.24), curbMat, {
    position: [-1.72, SIDEWALK_Y + 0.985, -7.82],
    edges: true,
  });
  groundFeaturesGroup.add(rearWall, rearWallCap);

  // Cute stylized cel-shaded roadside shrubs nestled along the rear block wall
  const shrubMat1 = createToonMat({ color: PALETTE.foliageDark, steps: 4, rimColor: 0x56b8a0, rimStrength: 0.2 });
  const shrubMat2 = createToonMat({ color: PALETTE.foliageMid, steps: 4, rimColor: 0x6cd4b8, rimStrength: 0.22 });
  const shrubSpecs = [
    [-3.15, -7.38, 0.42, shrubMat1],
    [-2.55, -7.42, 0.50, shrubMat2],
    [-1.85, -7.36, 0.46, shrubMat1],
    [-1.12, -7.42, 0.52, shrubMat2],
    [-0.42, -7.35, 0.40, shrubMat1],
  ];
  shrubSpecs.forEach(([sx, sz, r, mat]) => {
    const bush = makeCelMesh(new THREE.IcosahedronGeometry(r, 1), mat, {
      position: [sx, SIDEWALK_Y + r * 0.72, sz],
      scale: [1.12, 0.88, 0.95],
      hull: 0.022,
    });
    groundFeaturesGroup.add(bush);
  });

  // Low rear parking curb edge along z = -7.86 (keeps the parking lot crisply bounded on the square base)
  const parkingBackCurb = makeCelMesh(new THREE.BoxGeometry(3.7, 0.14, 0.16), curbMat, {
    position: [2.05, 0.07, -7.86],
    edges: true,
  });
  groundFeaturesGroup.add(parkingBackCurb);

  return {
    root,
    basePlinthGroup,
    roadGroup,
    groundFeaturesGroup,
    roadMat,
  };
}
