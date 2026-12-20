import * as THREE from 'three';

/**
 * Curated Makoto-Shinkai / Kyoto-Animation inspired rainy night palette.
 * Soft desaturated architectural surfaces so warm konbini interiors & neon
 * signage pop cleanly against cool indigo shadows.
 */
export const PALETTE = {
  // Deep anime ink & atmosphere
  ink: 0x111526,
  inkSoft: 0x1b223a,
  skyZenith: 0x090e20,
  skyHorizon: 0x1a264b,
  shadowTint: new THREE.Color(0x1b234a),

  // Diorama base & ground
  baseTrim: 0x141826,
  baseStrataDark: 0x1f2538,
  baseStrataMid: 0x2b334b,
  asphalt: 0x23293d,
  sidewalk: 0x6c758c,
  sidewalkTileAlt: 0x768099,
  curb: 0x8992a8,
  drainMetal: 0x3b4459,
  alleyFloor: 0x333b52,

  // Convenience store architecture
  storeWall: 0xe6e9f2,
  storeWallLower: 0xc2cadb,
  storeRoof: 0x4b5369,
  storeParapet: 0xd0d6e6,
  storeMetal: 0x626c84,
  canopySoffit: 0xf0f4fc,
  canopyDarkTrim: 0x262f47,

  // Signature konbini brand colors (HOSHIYA MART)
  brandMint: 0x3ae2b7,
  brandWhite: 0xf7fbff,
  brandCoral: 0xff7b57,
  brandBlue: 0x4db5ff,

  // Interior warm tones
  interiorFloor: 0xede7dc,
  interiorWall: 0xf4f0e8,
  interiorWarm: 0xfff0d4,
  coolerGlow: 0xdaf6ff,

  // Neighboring apartment (back-left anchor)
  aptWallUpper: 0x5c6d87,
  aptWallLower: 0xb9becc,
  aptTrim: 0x364059,
  aptRoof: 0x2f3a52,
  aptWindowGlow: 0xffcf82,

  // Street props & accents
  poleConcrete: 0x7d869c,
  poleMetal: 0x3a435a,
  guardrailWhite: 0xe5eaf5,
  signRed: 0xe84855,
  signBlue: 0x2f7ae5,
  mirrorOrange: 0xf27d38,
  bikeMint: 0x78c7b8,
  bikeCream: 0xf0ece1,
  vendingBlue: 0x4ca6e8,
  vendingCoral: 0xe6685c,
  vendingCream: 0xf0eee8,
  acWhite: 0xcfd6e6,
  crateYellow: 0xe8b948,
  crateBlue: 0x4a7ec4,
  woodWarm: 0x7a5442,
  woodDark: 0x4a332a,
  foliageDark: 0x23474a,
  foliageMid: 0x2f635e,
  lampWarm: 0xffe0a3,
};

/**
 * Generates an anti-aliased 1D stepped cel-shading ramp texture (128x1).
 * Uses tiny ~2px smooth transitions between flat cel bands so curved surfaces
 * have crisp anime cel shading with zero jagged pixel stair-stepping.
 */
function buildCelGradientTexture(steps = 3) {
  const width = 128;
  const data = new Uint8Array(width * 4);
  for (let i = 0; i < width; i++) {
    const t = i / (width - 1);
    let val;
    if (steps === 2) {
      // Crisp 2-band cel ramp
      const s = smoothstep(0.42, 0.46, t);
      val = 0.42 + s * 0.58;
    } else if (steps === 4) {
      // Soft 4-band anime ramp (good for rounded props & foliage)
      const s1 = smoothstep(0.22, 0.26, t);
      const s2 = smoothstep(0.50, 0.54, t);
      const s3 = smoothstep(0.78, 0.82, t);
      val = 0.34 + s1 * 0.22 + s2 * 0.22 + s3 * 0.22;
    } else {
      // Classic 3-band anime architectural ramp
      const s1 = smoothstep(0.30, 0.34, t);
      const s2 = smoothstep(0.65, 0.69, t);
      val = 0.38 + s1 * 0.30 + s2 * 0.32;
    }
    const byte = Math.round(Math.min(1, Math.max(0, val)) * 255);
    data[i * 4 + 0] = byte;
    data[i * 4 + 1] = byte;
    data[i * 4 + 2] = byte;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, width, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const CEL_GRADIENT_2 = buildCelGradientTexture(2);
const CEL_GRADIENT_3 = buildCelGradientTexture(3);
const CEL_GRADIENT_4 = buildCelGradientTexture(4);

/**
 * Creates a customized anime cel-shaded MeshToonMaterial with:
 * - Clean anti-aliased stepped cel bands
 * - Cool anime indigo shadow shift (prevents dull grey night shadows)
 * - Optional crisp cel rim highlight (cool cyan/moonlight or warm neon)
 */
export function createToonMat({
  color = 0xffffff,
  map = null,
  emissive = 0x000000,
  emissiveMap = null,
  emissiveIntensity = 1.0,
  steps = 3,
  rimColor = 0x7ab4ff,
  rimStrength = 0.16,
  shadowTintStrength = 0.26,
  transparent = false,
  opacity = 1.0,
  side = THREE.FrontSide,
  polygonOffset = false,
  polygonOffsetFactor = 0,
  polygonOffsetUnits = 0,
  depthWrite = true,
} = {}) {
  const gradientMap =
    steps === 2 ? CEL_GRADIENT_2 : steps === 4 ? CEL_GRADIENT_4 : CEL_GRADIENT_3;

  const mat = new THREE.MeshToonMaterial({
    color,
    map,
    emissive,
    emissiveMap,
    emissiveIntensity,
    gradientMap,
    transparent,
    opacity,
    side,
    polygonOffset,
    polygonOffsetFactor,
    polygonOffsetUnits,
    depthWrite,
  });

  const rimCol = new THREE.Color(rimColor);
  const shadowCol = PALETTE.shadowTint.clone();

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimCol };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uShadowTint = { value: shadowCol };
    shader.uniforms.uShadowTintStrength = { value: shadowTintStrength };

    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform float uRimStrength;\nuniform vec3 uShadowTint;\nuniform float uShadowTintStrength;\n` +
      shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
      `
      vec3 directL = reflectedLight.directDiffuse;
      vec3 indirectL = reflectedLight.indirectDiffuse;
      float litLuma = dot(directL, vec3(0.299, 0.587, 0.114));
      float shadowMask = 1.0 - smoothstep(0.05, 0.38, litLuma);
      vec3 shadowShifted = mix(indirectL, indirectL * 0.72 + diffuseColor.rgb * uShadowTint * 0.52, shadowMask * uShadowTintStrength);

      vec3 animeViewDir = normalize(vViewPosition);
      float ndotv = clamp(dot(normalize(normal), animeViewDir), 0.0, 1.0);
      float rimRaw = pow(1.0 - ndotv, 2.8);
      float rimBand = smoothstep(0.42, 0.56, rimRaw);
      vec3 animeRim = uRimColor * rimBand * uRimStrength;

      vec3 outgoingLight = directL + shadowShifted + totalEmissiveRadiance + animeRim;
      `
    );
  };

  mat.customProgramCacheKey = () =>
    `anime_toon_${steps}_${rimStrength > 0 ? 1 : 0}_${shadowTintStrength > 0 ? 1 : 0}`;

  return mat;
}

/**
 * Pure glowing anime emissive material (for neon fascia, lightboxes, lamp cores,
 * glowing windows) that stays crisp and luminous without getting muddied by shading.
 */
export function createGlowMat({
  color = 0xffffff,
  map = null,
  intensity = 1.35,
  transparent = false,
  opacity = 1.0,
  side = THREE.FrontSide,
} = {}) {
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    map,
    transparent,
    opacity,
    side,
  });
  return mat;
}

// Shared ink line materials for architectural crease outlines
const INK_LINE_MAT = new THREE.LineBasicMaterial({
  color: PALETTE.ink,
  transparent: true,
  opacity: 0.82,
});

const INK_LINE_SOFT_MAT = new THREE.LineBasicMaterial({
  color: PALETTE.inkSoft,
  transparent: true,
  opacity: 0.58,
});

const HULL_OUTLINE_CACHE = new Map();

function getHullOutlineMat(thickness = 0.022, color = PALETTE.ink) {
  const key = `${thickness.toFixed(4)}_${color}`;
  if (HULL_OUTLINE_CACHE.has(key)) return HULL_OUTLINE_CACHE.get(key);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normal * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
  });
  HULL_OUTLINE_CACHE.set(key, mat);
  return mat;
}

/**
 * Adds crisp hand-drawn anime architectural crease lines (EdgesGeometry) as a child of a mesh.
 * Best for boxes, buildings, panels, furniture, curbs, and hard-surface props.
 */
export function addInkEdges(mesh, thresholdAngle = 28, soft = false) {
  if (!mesh || !mesh.geometry) return null;
  const edgesGeom = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lines = new THREE.LineSegments(edgesGeom, soft ? INK_LINE_SOFT_MAT : INK_LINE_MAT);
  lines.renderOrder = 1;
  lines.userData.isOutline = true;
  mesh.add(lines);
  return lines;
}

/**
 * Adds an inverted-hull anime silhouette outline around smooth/curved meshes
 * (cylinders, spheres, toruses, extruded poles, bushes, bicycles, umbrellas).
 */
export function addHullOutline(mesh, thickness = 0.022, color = PALETTE.ink) {
  if (!mesh || !mesh.geometry) return null;
  const outlineMesh = new THREE.Mesh(mesh.geometry, getHullOutlineMat(thickness, color));
  outlineMesh.castShadow = false;
  outlineMesh.receiveShadow = false;
  outlineMesh.userData.isOutline = true;
  mesh.add(outlineMesh);
  return outlineMesh;
}

/**
 * Convenience helper to create a cel-shaded mesh with shadows & optional ink edges / hull outline.
 */
export function makeCelMesh(
  geometry,
  material,
  {
    castShadow = true,
    receiveShadow = true,
    edges = false,
    edgeAngle = 28,
    softEdges = false,
    hull = 0,
    position = null,
    rotation = null,
    scale = null,
    name = '',
  } = {}
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (name) mesh.name = name;
  if (position) mesh.position.set(position[0], position[1], position[2]);
  if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  if (scale) {
    if (Array.isArray(scale)) mesh.scale.set(scale[0], scale[1], scale[2]);
    else mesh.scale.setScalar(scale);
  }
  if (edges) addInkEdges(mesh, edgeAngle, softEdges);
  if (hull > 0) addHullOutline(mesh, hull);
  return mesh;
}
