import * as THREE from 'three';
import { DIORAMA_SIZE, HALF_SIZE, SIDEWALK_Y } from './baseAndRoads.js';

/**
 * Painterly Japanese rainy-night anime sky backdrop dome.
 * Soft indigo zenith -> misty periwinkle horizon so dark cel ink lines pop clearly.
 */
export function createNightBackdrop() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: new THREE.Color(0x070b1a) },
      uMid: { value: new THREE.Color(0x111a36) },
      uHorizon: { value: new THREE.Color(0x1c2c54) },
      uBottom: { value: new THREE.Color(0x0a0f22) },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      varying vec3 vDir;

      void main() {
        float y = vDir.y;
        vec3 col;
        if (y >= 0.0) {
          vec3 lowMix = mix(uHorizon, uMid, smoothstep(0.0, 0.35, y));
          col = mix(lowMix, uZenith, smoothstep(0.28, 0.85, y));
        } else {
          col = mix(uHorizon, uBottom, smoothstep(0.0, -0.45, y));
        }
        // Subtle misty horizon glow band behind the miniature diorama
        float band = exp(-abs(y + 0.04) * 7.5);
        col += vec3(0.04, 0.07, 0.14) * band;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(85, 32, 20), mat);
  dome.name = 'NightSkyDome';
  return dome;
}

/**
 * Animated Anime Rain System neatly bounded to the 16x16 square diorama column:
 * - Slender angled falling rain streaks (GPU animated via ShaderMaterial)
 * - Canopy eaves dripping water droplets
 * - Crisp expanding anime splash rings on puddles & rooftop
 */
export function createAnimeRainSystem(canopyBounds) {
  const group = new THREE.Group();
  group.name = 'AnimeRainSystem';

  // --- 1. Slender Angled Falling Rain Streaks (clipped to square diorama footprint!) ---
  const dropCount = 950;
  const positions = new Float32Array(dropCount * 2 * 3);
  const seeds = new Float32Array(dropCount * 2 * 3); // x: phase, y: speed, z: vertexEnd (0=top, 1=bottom)

  const windX = 0.18;
  const windZ = -0.10;
  const streakLen = 0.62;
  const heightSpan = 11.2;

  for (let i = 0; i < dropCount; i++) {
    const rx = (Math.random() - 0.5) * (DIORAMA_SIZE - 0.4);
    const rz = (Math.random() - 0.5) * (DIORAMA_SIZE - 0.4);
    const phase = Math.random();
    const speed = 0.82 + Math.random() * 0.46;

    const baseIdx = i * 6;
    // Top vertex of streak
    positions[baseIdx + 0] = rx;
    positions[baseIdx + 1] = 0;
    positions[baseIdx + 2] = rz;
    // Bottom vertex of streak
    positions[baseIdx + 3] = rx + windX * streakLen;
    positions[baseIdx + 4] = -streakLen;
    positions[baseIdx + 5] = rz + windZ * streakLen;

    seeds[baseIdx + 0] = phase;
    seeds[baseIdx + 1] = speed;
    seeds[baseIdx + 2] = 0.0; // top
    seeds[baseIdx + 3] = phase;
    seeds[baseIdx + 4] = speed;
    seeds[baseIdx + 5] = 1.0; // bottom
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  rainGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

  const rainMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHeightSpan: { value: heightSpan },
      uWind: { value: new THREE.Vector2(windX, windZ) },
    },
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime;
      uniform float uHeightSpan;
      uniform vec2 uWind;
      varying float vEnd;
      varying float vHeightFade;
      varying vec3 vWorldPos;

      void main() {
        float phase = aSeed.x;
        float speed = aSeed.y;
        vEnd = aSeed.z;

        float t = fract(phase + uTime * speed * 0.72);
        float yOffset = (1.0 - t) * uHeightSpan + 0.15;

        // Slight diagonal wind drift wrapped cleanly within drop fall
        vec3 p = position;
        p.y += yOffset;
        p.x += uWind.x * (t * 2.2 - 1.1);
        p.z += uWind.y * (t * 2.2 - 1.1);

        // Keep strictly inside square base bounds [-7.95, 7.95]
        p.x = clamp(p.x, -7.92, 7.92);
        p.z = clamp(p.z, -7.92, 7.92);

        vHeightFade = smoothstep(0.0, 0.10, t) * smoothstep(1.0, 0.88, t);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying float vEnd;
      varying float vHeightFade;
      varying vec3 vWorldPos;

      void main() {
        // Subtle warm-mint glow when rain streaks pass near konbini sign or streetlight!
        float dStore = length(vWorldPos.xz - vec2(-0.7, 1.6));
        float dLamp = length(vWorldPos.xz - vec2(3.9, 4.0));
        float warmBoost = exp(-dLamp * 0.42) * 0.85;
        float mintBoost = exp(-dStore * 0.35) * 0.65;

        vec3 col = vec3(0.66, 0.82, 1.0);
        col = mix(col, vec3(1.0, 0.90, 0.68), clamp(warmBoost, 0.0, 0.85));
        col = mix(col, vec3(0.75, 1.0, 0.94), clamp(mintBoost * 0.6, 0.0, 0.6));

        float tipAlpha = mix(0.05, 0.34, vEnd);
        float alpha = tipAlpha * vHeightFade * (1.0 + warmBoost * 0.9 + mintBoost * 0.65);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.56));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  group.add(rainLines);

  // --- 2. Canopy Eaves Water Drips (屋檐雨滴) ---
  const drips = [];
  const dripGeo = new THREE.SphereGeometry(0.022, 6, 6);
  dripGeo.scale(0.75, 2.2, 0.75);
  const dripMat = new THREE.MeshBasicMaterial({
    color: 0xd9f2ff,
    transparent: true,
    opacity: 0.72,
  });

  if (canopyBounds) {
    // Drips along front eaves (z = canopyBounds.zMax) and right eaves (x = canopyBounds.xMax)
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(dripGeo, dripMat);
      const x = canopyBounds.xMin + 0.25 + (i / 17) * (canopyBounds.xMax - canopyBounds.xMin - 0.5);
      const z = canopyBounds.zMax - 0.02;
      group.add(mesh);
      drips.push({
        mesh,
        x,
        z,
        yTop: canopyBounds.yBottom - 0.02,
        yBot: SIDEWALK_Y + 0.02,
        phase: Math.random(),
        speed: 0.55 + Math.random() * 0.45,
      });
    }
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(dripGeo, dripMat);
      const x = canopyBounds.xMax - 0.02;
      const z = canopyBounds.zMin + 0.35 + (i / 11) * (canopyBounds.zMax - canopyBounds.zMin - 0.7);
      group.add(mesh);
      drips.push({
        mesh,
        x,
        z,
        yTop: canopyBounds.yBottom - 0.02,
        yBot: SIDEWALK_Y + 0.02,
        phase: Math.random(),
        speed: 0.55 + Math.random() * 0.45,
      });
    }
  }

  // --- 3. Crisp 3D Expanding Anime Splash Rings on Puddles & Sidewalk ---
  const splashes = [];
  const ringGeo = new THREE.RingGeometry(0.06, 0.085, 18);
  ringGeo.rotateX(-Math.PI / 2);

  const splashZones = [
    // Intersection puddles
    [4.6, 0.014, 5.1], [5.4, 0.014, 5.5], [4.3, 0.014, 4.6], [5.8, 0.014, 4.8],
    // Front street puddles
    [-0.9, 0.014, 5.3], [0.2, 0.014, 5.1], [-2.1, 0.014, 5.6], [-4.8, 0.014, 5.2],
    [1.4, 0.014, 5.8], [2.2, 0.014, 6.4],
    // Side street & parking puddles
    [5.3, 0.014, -1.3], [5.5, 0.014, -2.4], [5.1, 0.014, 1.5], [2.4, 0.016, -5.6],
    [1.8, 0.016, -6.5],
    // Alley puddle & canopy drip line
    [-4.6, SIDEWALK_Y + 0.026, 0.4], [-4.5, SIDEWALK_Y + 0.026, -0.5],
    [-1.4, SIDEWALK_Y + 0.016, 2.02], [0.6, SIDEWALK_Y + 0.016, 2.02],
    // Konbini roof puddle
    [0.35, SIDEWALK_Y + 3.62, -1.15],
  ];

  splashZones.forEach(([sx, sy, sz]) => {
    const m = new THREE.MeshBasicMaterial({
      color: 0xc9e9ff,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, m);
    ring.position.set(sx, sy, sz);
    group.add(ring);
    splashes.push({
      mesh: ring,
      mat: m,
      phase: Math.random(),
      speed: 0.72 + Math.random() * 0.48,
      maxScale: 1.9 + Math.random() * 1.4,
    });
  });

  function update(elapsed) {
    rainMat.uniforms.uTime.value = elapsed;

    // Update eaves water drips with slight gravity acceleration
    for (let i = 0; i < drips.length; i++) {
      const d = drips[i];
      const t = (elapsed * d.speed + d.phase) % 1.0;
      const fall = t * t; // accelerating drop
      d.mesh.position.set(d.x, d.yTop - fall * (d.yTop - d.yBot), d.z);
      const s = 0.6 + 0.5 * Math.sin(t * Math.PI);
      d.mesh.scale.setScalar(s);
    }

    // Update 3D splash ripples
    for (let i = 0; i < splashes.length; i++) {
      const sp = splashes[i];
      const t = (elapsed * sp.speed + sp.phase) % 1.0;
      const sc = 0.35 + t * sp.maxScale;
      sp.mesh.scale.set(sc, 1, sc);
      sp.mat.opacity = (1.0 - t) * (1.0 - t) * 0.52;
    }
  }

  return { group, update };
}

/**
 * Real-Time Planar Reflection Manager for y = 0.0 Wet Asphalt & Puddles.
 * Mirrors the main camera cleanly across y = 0 (preserving right-handed winding!).
 */
export class PlanarReflection {
  constructor(width, height) {
    this.rt = new THREE.WebGLRenderTarget(Math.max(256, Math.floor(width * 0.5)), Math.max(256, Math.floor(height * 0.5)), {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
      depthBuffer: true,
    });
    this.reflectCam = new THREE.PerspectiveCamera();
    this._lookTarget = new THREE.Vector3();
  }

  get texture() {
    return this.rt.texture;
  }

  setSize(width, height) {
    this.rt.setSize(
      Math.max(256, Math.floor(width * 0.5)),
      Math.max(256, Math.floor(height * 0.5))
    );
  }

  render(renderer, scene, mainCamera, orbitTarget, hiddenObjects = []) {
    // Only render reflection when camera is above road plane y = 0
    if (mainCamera.position.y <= 0.05) return;

    this.reflectCam.fov = mainCamera.fov;
    this.reflectCam.aspect = mainCamera.aspect;
    this.reflectCam.near = mainCamera.near;
    this.reflectCam.far = mainCamera.far;
    this.reflectCam.updateProjectionMatrix();

    // Mirror camera position & look target across y = 0 plane
    this.reflectCam.position.set(mainCamera.position.x, -mainCamera.position.y, mainCamera.position.z);
    this._lookTarget.set(orbitTarget.x, -orbitTarget.y, orbitTarget.z);
    this.reflectCam.up.set(0, 1, 0);
    this.reflectCam.lookAt(this._lookTarget);

    // Temporarily hide road, underside base plinth, and rain streaks during mirror pass
    const prevVis = hiddenObjects.map((o) => o.visible);
    hiddenObjects.forEach((o) => (o.visible = false));

    const prevRT = renderer.getRenderTarget();
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(scene, this.reflectCam);
    renderer.setRenderTarget(prevRT);

    hiddenObjects.forEach((o, i) => (o.visible = prevVis[i]));
  }
}

/**
 * Custom Lightweight WebGL2 MSAA + Dual-Scale Anime Neon Bloom + Filmic Composite Post-Processor.
 * Zero external addons needed; keeps cel outlines razor-sharp via 4x MSAA while giving neon signs,
 * warm interior windows, vending displays, and puddle reflections dreamy Shinkai halation!
 */
export class AnimePostProcessor {
  constructor(renderer, width, height) {
    this.renderer = renderer;

    const rtOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
    };

    // Main MSAA HDR render target (samples: 4 in WebGL2!)
    this.sceneRT = new THREE.WebGLRenderTarget(width, height, {
      ...rtOpts,
      samples: 4,
      depthBuffer: true,
    });

    const hw = Math.max(128, Math.floor(width * 0.5));
    const hh = Math.max(128, Math.floor(height * 0.5));
    const qw = Math.max(64, Math.floor(width * 0.25));
    const qh = Math.max(64, Math.floor(height * 0.25));

    this.brightRT = new THREE.WebGLRenderTarget(hw, hh, rtOpts);
    this.blurHalfA = new THREE.WebGLRenderTarget(hw, hh, rtOpts);
    this.blurHalfB = new THREE.WebGLRenderTarget(hw, hh, rtOpts);
    this.blurQuarterA = new THREE.WebGLRenderTarget(qw, qh, rtOpts);
    this.blurQuarterB = new THREE.WebGLRenderTarget(qw, qh, rtOpts);

    this.fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fsScene = new THREE.Scene();
    this.fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    this.fsScene.add(this.fsQuad);

    const commonVert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    // Pass A: Soft-knee neon bright extractor (targets only HDR emissives & neon highlights!)
    this.brightMat = new THREE.ShaderMaterial({
      uniforms: {
        tInput: { value: this.sceneRT.texture },
        uThreshold: { value: 1.05 },
      },
      vertexShader: commonVert,
      fragmentShader: `
        uniform sampler2D tInput;
        uniform float uThreshold;
        varying vec2 vUv;
        void main() {
          vec3 col = texture2D(tInput, vUv).rgb;
          float luma = max(col.r, max(col.g, col.b));
          float soft = smoothstep(uThreshold - 0.14, uThreshold + 0.35, luma);
          gl_FragColor = vec4(col * soft, 1.0);
        }
      `,
    });

    // Pass B: Separable 9-tap Gaussian Blur
    this.blurMat = new THREE.ShaderMaterial({
      uniforms: {
        tInput: { value: null },
        uTexelStep: { value: new THREE.Vector2(1 / hw, 0) },
      },
      vertexShader: commonVert,
      fragmentShader: `
        uniform sampler2D tInput;
        uniform vec2 uTexelStep;
        varying vec2 vUv;
        void main() {
          vec3 sum = texture2D(tInput, vUv).rgb * 0.227027;
          sum += texture2D(tInput, vUv + uTexelStep * 1.3846).rgb * 0.316216;
          sum += texture2D(tInput, vUv - uTexelStep * 1.3846).rgb * 0.316216;
          sum += texture2D(tInput, vUv + uTexelStep * 3.2307).rgb * 0.070270;
          sum += texture2D(tInput, vUv - uTexelStep * 3.2307).rgb * 0.070270;
          gl_FragColor = vec4(sum, 1.0);
        }
      `,
    });

    // Pass C: Final Anime Composite + Gentle Tone Mapping + Subtle Atmospheric Vignette
    this.compositeMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: this.sceneRT.texture },
        tBloomTight: { value: this.blurHalfB.texture },
        tBloomWide: { value: this.blurQuarterB.texture },
      },
      vertexShader: commonVert,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloomTight;
        uniform sampler2D tBloomWide;
        varying vec2 vUv;

        // Soft anime-friendly shoulder curve that preserves pastel neon saturation
        vec3 animeToneMap(vec3 x) {
          x *= 1.04;
          vec3 a = x * (x + 0.0245786) - 0.000090537;
          vec3 b = x * (0.983729 * x + 0.4329510) + 0.238081;
          return clamp(a / b, 0.0, 1.0);
        }

        void main() {
          vec3 base = texture2D(tScene, vUv).rgb;
          vec3 bloom1 = texture2D(tBloomTight, vUv).rgb;
          vec3 bloom2 = texture2D(tBloomWide, vUv).rgb;

          vec3 col = base + bloom1 * 0.32 + bloom2 * 0.24;
          col = animeToneMap(col);

          // Subtle pastel anime vibrancy lift
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(luma), col, 1.12);

          // Gentle radial vignette framing the collectible diorama
          vec2 d = (vUv - 0.5) * vec2(1.15, 1.0);
          float vig = 1.0 - smoothstep(0.42, 0.92, dot(d, d));
          col *= mix(0.82, 1.0, vig);

          // Output sRGB encoding
          col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.sizes = { hw, hh, qw, qh };
  }

  setSize(width, height) {
    this.sceneRT.setSize(width, height);
    const hw = Math.max(128, Math.floor(width * 0.5));
    const hh = Math.max(128, Math.floor(height * 0.5));
    const qw = Math.max(64, Math.floor(width * 0.25));
    const qh = Math.max(64, Math.floor(height * 0.25));
    this.brightRT.setSize(hw, hh);
    this.blurHalfA.setSize(hw, hh);
    this.blurHalfB.setSize(hw, hh);
    this.blurQuarterA.setSize(qw, qh);
    this.blurQuarterB.setSize(qw, qh);
    this.sizes = { hw, hh, qw, qh };
  }

  render(scene, camera) {
    const r = this.renderer;
    const { hw, hh, qw, qh } = this.sizes;

    // 1. Render main scene into 4x MSAA HDR target
    r.setRenderTarget(this.sceneRT);
    r.clear();
    r.render(scene, camera);

    // 2. Extract bright neon/glow regions
    this.fsQuad.material = this.brightMat;
    this.brightMat.uniforms.tInput.value = this.sceneRT.texture;
    r.setRenderTarget(this.brightRT);
    r.render(this.fsScene, this.fsCamera);

    // 3. Tight half-res Gaussian blur (H + V)
    this.fsQuad.material = this.blurMat;
    this.blurMat.uniforms.tInput.value = this.brightRT.texture;
    this.blurMat.uniforms.uTexelStep.value.set(1.6 / hw, 0);
    r.setRenderTarget(this.blurHalfA);
    r.render(this.fsScene, this.fsCamera);

    this.blurMat.uniforms.tInput.value = this.blurHalfA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 1.6 / hh);
    r.setRenderTarget(this.blurHalfB);
    r.render(this.fsScene, this.fsCamera);

    // 4. Wide quarter-res Gaussian blur (H + V, 2 passes for smooth dreamy Shinkai halation)
    this.blurMat.uniforms.tInput.value = this.blurHalfB.texture;
    this.blurMat.uniforms.uTexelStep.value.set(2.2 / qw, 0);
    r.setRenderTarget(this.blurQuarterA);
    r.render(this.fsScene, this.fsCamera);

    this.blurMat.uniforms.tInput.value = this.blurQuarterA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 2.2 / qh);
    r.setRenderTarget(this.blurQuarterB);
    r.render(this.fsScene, this.fsCamera);

    // 5. Final composite to canvas
    this.fsQuad.material = this.compositeMat;
    r.setRenderTarget(null);
    r.render(this.fsScene, this.fsCamera);
  }
}
