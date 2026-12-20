import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { buildBaseAndRoads } from './baseAndRoads.js';
import { buildKonbini } from './konbini.js';
import { buildStreetProps } from './streetProps.js';
import {
  createNightBackdrop,
  createAnimeRainSystem,
  PlanarReflection,
  AnimePostProcessor,
} from './weatherAndPost.js';

// =========================================================================
// 1. RENDERER, SCENE, CAMERA & SMOOTH ORBIT CONTROLS (ZERO UI!)
// =========================================================================
const renderer = new THREE.WebGLRenderer({
  antialias: false, // Handled cleanly via 4x MSAA HDR target in AnimePostProcessor
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // Final sRGB encoding is done in composite pass!
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();

// Third-person elevated 3/4 collectible miniature perspective
const camera = new THREE.PerspectiveCamera(
  34,
  window.innerWidth / window.innerHeight,
  0.2,
  180
);
const DEFAULT_CAM_POS = new THREE.Vector3(15.2, 11.4, 21.0);
const DEFAULT_TARGET = new THREE.Vector3(-0.45, 1.50, -0.35);

// Optional invisible URL preset for multi-angle inspection (?cam=1..5)
const CAM_PRESETS = {
  '1': { pos: [15.2, 11.4, 21.0], target: [-0.45, 1.50, -0.35] },
  '2': { pos: [-14.2, 9.2, 17.5], target: [-2.0, 1.9, 0.1] },
  '3': { pos: [18.0, 9.0, -12.0], target: [0.5, 1.6, -2.5] },
  '4': { pos: [8.4, 4.7, 11.8], target: [-0.6, 1.45, 1.0] },
  '5': { pos: [-14.5, 9.8, -14.8], target: [-1.5, 1.8, -2.5] },
};
const camParam = new URLSearchParams(window.location.search).get('cam');
const initPreset = camParam && CAM_PRESETS[camParam] ? CAM_PRESETS[camParam] : null;
camera.position.set(...(initPreset ? initPreset.pos : DEFAULT_CAM_POS.toArray()));

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(...(initPreset ? initPreset.target : DEFAULT_TARGET.toArray()));
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.78;
controls.zoomSpeed = 0.92;
controls.panSpeed = 0.7;
controls.minDistance = 8.5;
controls.maxDistance = 42.0;
controls.maxPolarAngle = Math.PI * 0.495; // Prevent diving awkwardly below base tabletop
controls.minPolarAngle = 0.14;
controls.update();

// Double-click gently resets to hero 3/4 miniature view (zero UI needed)
let resetLerp = 0;
renderer.domElement.addEventListener('dblclick', () => {
  resetLerp = 1.0;
});

// =========================================================================
// 2. PLANAR REFLECTION, POST-PROCESSING & BACKDROP
// =========================================================================
const drawSize = new THREE.Vector2();
renderer.getDrawingBufferSize(drawSize);

const planarReflection = new PlanarReflection(drawSize.x, drawSize.y);
const postProcessor = new AnimePostProcessor(renderer, drawSize.x, drawSize.y);

const skyDome = createNightBackdrop();
scene.add(skyDome);

// =========================================================================
// 3. ASSEMBLE THE COLLECTIBLE SQUARE MINIATURE DIORAMA
// =========================================================================
const dioramaRoot = new THREE.Group();
dioramaRoot.name = 'RainyKonbiniDiorama';
scene.add(dioramaRoot);

const baseAndRoads = buildBaseAndRoads(planarReflection.texture, drawSize);
dioramaRoot.add(baseAndRoads.root);

const konbini = buildKonbini();
dioramaRoot.add(konbini.group);

const streetProps = buildStreetProps(konbini.roofMastTop);
dioramaRoot.add(streetProps.group);

const rainSystem = createAnimeRainSystem(konbini.canopyBounds);
dioramaRoot.add(rainSystem.group);

// =========================================================================
// 4. ANIME RAINY-NIGHT LIGHTING RIG (Cool Moonlight vs. Warm Konbini & Neon!)
// =========================================================================
// Soft indigo night sky hemisphere fill so cel-shaded silhouettes stay clean & pastel
const hemiLight = new THREE.HemisphereLight(0x5275bd, 0x18203a, 1.02);
scene.add(hemiLight);

// Cool rainy moonlight directional key casting clean shadows across the diorama
const moonLight = new THREE.DirectionalLight(0x94beff, 1.12);
moonLight.position.set(-12, 20, 11);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.near = 2;
moonLight.shadow.camera.far = 48;
moonLight.shadow.camera.left = -12;
moonLight.shadow.camera.right = 12;
moonLight.shadow.camera.top = 12;
moonLight.shadow.camera.bottom = -12;
moonLight.shadow.bias = -0.0005;
moonLight.shadow.normalBias = 0.03;
scene.add(moonLight);

// Convenience Store Warm Interior Sanctuary Light (spills out glass windows & doors!)
const storeInteriorLight = new THREE.PointLight(0xffedd0, 10.5, 10.5, 1.55);
storeInteriorLight.position.set(-0.85, 2.35, -0.55);
scene.add(storeInteriorLight);

// Storefront Canopy & Illuminated Fascia Spill (mint-tinted clean konbini glow)
const canopySpillLight = new THREE.PointLight(0xd9fcf2, 4.6, 8.5, 1.6);
canopySpillLight.position.set(-0.65, 2.65, 2.05);
scene.add(canopySpillLight);

// Street Corner Curved Lamp Warm Golden Pool (dramatic warm contrast at the wet crosswalk!)
const streetLampLight = new THREE.PointLight(0xffcf78, 18.5, 12.5, 1.5);
streetLampLight.position.set(4.35, 5.4, 3.75);
scene.add(streetLampLight);

// Right-Side Vending Machines Cool Cyan/Warm Glow
const vendingLight = new THREE.PointLight(0x9be2ff, 6.8, 7.0, 1.6);
vendingLight.position.set(3.05, 1.55, -2.25);
scene.add(vendingLight);

// Narrow Back-Alley Retro Enamel Wall Lamp (cozy warm amber pool on alley floor & notice board!)
const alleyLampLight = new THREE.PointLight(0xffba6b, 9.5, 8.5, 1.55);
alleyLampLight.position.set(-4.85, 2.55, 0.92);
scene.add(alleyLampLight);

// Soft rear rim fill so rotating 360° behind the store & parking spaces still looks luminous
const backRimLight = new THREE.DirectionalLight(0x6288d4, 0.55);
backRimLight.position.set(10, 9, -14);
scene.add(backRimLight);

// =========================================================================
// 5. RESIZE HANDLING & ANIMATION LOOP
// =========================================================================
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.getDrawingBufferSize(drawSize);
  planarReflection.setSize(drawSize.x, drawSize.y);
  postProcessor.setSize(drawSize.x, drawSize.y);
});

const hiddenInReflection = [
  baseAndRoads.basePlinthGroup,
  baseAndRoads.roadGroup,
  rainSystem.group,
];

const clock = new THREE.Clock();

// Expose clean debug camera hook on window for automated multi-angle visual QA (invisible to user)
window.__DIORAMA__ = {
  setView(pos, target) {
    resetLerp = 0;
    camera.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(target[0], target[1], target[2]);
    controls.update();
  },
  resetView() {
    camera.position.copy(DEFAULT_CAM_POS);
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
  },
};

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Optional smooth camera reset on double-click
  if (resetLerp > 0.001) {
    camera.position.lerp(DEFAULT_CAM_POS, 0.09);
    controls.target.lerp(DEFAULT_TARGET, 0.09);
    resetLerp *= 0.91;
    if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.05) resetLerp = 0;
  }

  controls.update();

  // Animate rain, canopy eaves water drips, 3D splash rings & shader ripples
  rainSystem.update(elapsed);
  baseAndRoads.roadMat.uniforms.uTime.value = elapsed;

  // Spin outdoor AC unit exhaust fans gently
  for (let i = 0; i < konbini.animatedFans.length; i++) {
    konbini.animatedFans[i].rotation.x += dt * (4.2 + i * 0.7);
  }

  // Very subtle atmospheric breathing on alley lamp & streetlight (calm, non-flickering)
  alleyLampLight.intensity = 9.5 + Math.sin(elapsed * 2.1) * 0.35;
  streetLampLight.intensity = 18.5 + Math.sin(elapsed * 1.4 + 1.0) * 0.4;

  // 1. Render real-time planar mirror reflection for wet asphalt & puddles
  planarReflection.render(renderer, scene, camera, controls.target, hiddenInReflection);

  // 2. Render main scene with 4x MSAA + dual-scale anime neon bloom + composite
  postProcessor.render(scene, camera);
}

animate();
