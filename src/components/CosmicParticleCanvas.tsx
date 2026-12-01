import React, { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderer,
} from 'three';

const DESKTOP_PARTICLE_COUNT = 7500;
const MOBILE_PARTICLE_COUNT = 3800;
const DESKTOP_DUST_COUNT = 1000;
const MOBILE_DUST_COUNT = 500;

type SceneWeights = [number, number, number, number, number]; // wave, helix, ocean, stars, galaxy

const SCENE_PRESETS: Record<string, SceneWeights> = {
  hero: [1, 0, 0, 0, 0],
  helix: [0, 1, 0, 0, 0],
  ocean: [0, 0, 1, 0, 0],
  deck: [0, 0, 0, 1, 0],
  galaxy: [0, 0, 0, 0, 1],
  agency: [0, 0, 0, 1, 0],
};

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildParticleAttributes(count: number) {
  const rand = seededRandom(20261129);

  const posWave = new Float32Array(count * 3);
  const posHelix = new Float32Array(count * 3);
  const posOcean = new Float32Array(count * 3);
  const posStars = new Float32Array(count * 3);
  const posGalaxy = new Float32Array(count * 3);
  const aSeed = new Float32Array(count);
  const aSize = new Float32Array(count);
  const aColorMix = new Float32Array(count);

  const waveCols = 140;
  const waveHalf = Math.floor(count * 0.44);
  const waveRows = Math.max(1, Math.ceil(waveHalf / waveCols));

  const oceanCols = 150;
  const oceanRows = Math.max(1, Math.ceil((count * 0.86) / oceanCols));

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r1 = rand();
    const r2 = rand();
    const r3 = rand();

    aSeed[i] = r1 * 6.2831853;
    aSize[i] = 0.65 + Math.pow(r2, 2.2) * 1.95;
    aColorMix[i] = r3;

    // 1. HERO: Top & bottom undulating cosmic wave ribbons + subtle ambient stars
    if (i < waveHalf * 2) {
      const isTop = i < waveHalf;
      const localIdx = isTop ? i : i - waveHalf;
      const col = localIdx % waveCols;
      const row = Math.floor(localIdx / waveCols);
      const u = col / (waveCols - 1); // 0..1
      const v = row / Math.max(1, waveRows - 1); // 0..1

      const x = (u - 0.5) * 30.0 + (r1 - 0.5) * 0.14;
      const z = -9.5 + v * 12.0 + (r2 - 0.5) * 0.14;
      const ridge =
        Math.sin(x * 0.42 + v * 3.1) * 0.55 +
        Math.cos(x * 0.24 - z * 0.35) * 0.45;
      const edgeLift = Math.pow(Math.abs(u - 0.5) * 2.0, 1.8) * 0.75;
      const baseY = isTop ? 3.85 + v * 1.95 + edgeLift : -3.95 - v * 1.85 - edgeLift;

      posWave[i3] = x;
      posWave[i3 + 1] = baseY + ridge * (isTop ? 0.68 : 0.78);
      posWave[i3 + 2] = z;
    } else {
      // Soft ambient stars framing hero
      posWave[i3] = (r1 - 0.5) * 32.0;
      posWave[i3 + 1] = (r2 - 0.5) * 15.0;
      posWave[i3 + 2] = -14.0 + r3 * 10.0;
    }

    // 2. HELIX: 3D Rotating DNA Double Helix + base-pair rungs + subtle orbital halo
    const helixRole = i / count;
    if (helixRole < 0.68) {
      // Two primary glowing helical strands
      const strand = i % 2;
      const t = (i / (count * 0.68)) * 2.0 - 1.0; // -1..1
      const y = t * 5.4;
      const angle = t * Math.PI * 3.15 + strand * Math.PI;
      const radius = 2.05 + (r1 - 0.5) * 0.34;
      const tubeOffset = (r2 - 0.5) * 0.32;

      posHelix[i3] = Math.cos(angle) * radius + (r3 - 0.5) * 0.14;
      posHelix[i3 + 1] = y + tubeOffset;
      posHelix[i3 + 2] = Math.sin(angle) * radius + (r1 - 0.5) * 0.14;
    } else if (helixRole < 0.86) {
      // Connecting base-pair rungs across the helix
      const rungCount = 26;
      const rungIndex = Math.floor(r1 * rungCount);
      const t = (rungIndex / (rungCount - 1)) * 2.0 - 1.0;
      const y = t * 5.1;
      const angle = t * Math.PI * 3.15;
      const bridge = (r2 - 0.5) * 2.0; // -1..1 between strands
      const radius = 2.02;

      posHelix[i3] = Math.cos(angle) * radius * bridge;
      posHelix[i3 + 1] = y + (r3 - 0.5) * 0.08;
      posHelix[i3 + 2] = Math.sin(angle) * radius * bridge;
    } else {
      // Ambient orbital particles around the DNA helix
      const theta = r1 * Math.PI * 2.0;
      const phi = Math.acos(2.0 * r2 - 1.0);
      const rad = 4.5 + r3 * 7.5;
      posHelix[i3] = Math.sin(phi) * Math.cos(theta) * rad * 1.4;
      posHelix[i3 + 1] = Math.cos(phi) * rad * 0.9;
      posHelix[i3 + 2] = Math.sin(phi) * Math.sin(theta) * rad - 2.0;
    }

    // 3. OCEAN: Rolling 3D glowing particle ocean horizon across lower viewport
    if (i < count * 0.86) {
      const col = i % oceanCols;
      const row = Math.floor(i / oceanCols);
      const u = col / (oceanCols - 1);
      const v = row / Math.max(1, oceanRows - 1);

      const x = (u - 0.5) * 34.0 + (r1 - 0.5) * 0.12;
      const z = -12.0 + v * 16.0 + (r2 - 0.5) * 0.12;
      const swell =
        Math.sin(x * 0.34 + z * 0.25) * 0.72 +
        Math.cos(x * 0.19 - z * 0.42) * 0.52;
      const y = -3.35 + swell + (1.0 - v) * 1.15;

      posOcean[i3] = x;
      posOcean[i3 + 1] = y;
      posOcean[i3 + 2] = z;
    } else {
      // Starry night sky above ocean horizon
      posOcean[i3] = (r1 - 0.5) * 34.0;
      posOcean[i3 + 1] = 0.6 + r2 * 8.5;
      posOcean[i3 + 2] = -14.0 + r3 * 9.0;
    }

    // 4. STARS: Deep cosmic starfield for the 3D Stacked Capability Deck & lower sections
    posStars[i3] = (r1 - 0.5) * 36.0;
    posStars[i3 + 1] = (r2 - 0.5) * 22.0;
    posStars[i3 + 2] = -15.0 + r3 * 16.0;

    // 5. GALAXY: Tilted multi-arm logarithmic spiral galaxy vortex with luminous core
    const galaxyRole = i / count;
    if (galaxyRole < 0.9) {
      const arms = 4;
      const armIdx = i % arms;
      const radius = Math.pow(r1, 1.55) * 8.2;
      const spinAngle = radius * 1.12;
      const branchAngle = (armIdx / arms) * Math.PI * 2.0;
      const scatter = (0.14 + radius * 0.14) * (r2 - 0.5) * 2.0;
      const angle = branchAngle + spinAngle + scatter;

      const gx = Math.cos(angle) * radius;
      const gz = Math.sin(angle) * radius;
      const gy = (r3 - 0.5) * (0.65 / (1.0 + radius * 0.22));

      // Tilt galaxy toward viewer for dramatic 3D perspective
      const tiltX = 0.96; // ~55 deg
      const cosT = Math.cos(tiltX);
      const sinT = Math.sin(tiltX);

      posGalaxy[i3] = gx;
      posGalaxy[i3 + 1] = gy * cosT - gz * sinT;
      posGalaxy[i3 + 2] = gy * sinT + gz * cosT - 1.2;
    } else {
      // Outer cosmic stardust halo around galaxy
      posGalaxy[i3] = (r1 - 0.5) * 34.0;
      posGalaxy[i3 + 1] = (r2 - 0.5) * 20.0;
      posGalaxy[i3 + 2] = -14.0 + r3 * 12.0;
    }
  }

  return {
    posWave,
    posHelix,
    posOcean,
    posStars,
    posGalaxy,
    aSeed,
    aSize,
    aColorMix,
  };
}

function buildDustAttributes(count: number) {
  const rand = seededRandom(8842109);
  const positions = new Float32Array(count * 3);
  const aVelocity = new Float32Array(count * 3);
  const aSeed = new Float32Array(count);
  const aSize = new Float32Array(count);
  const aTone = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (rand() - 0.5) * 36.0;
    positions[i3 + 1] = (rand() - 0.5) * 22.0;
    positions[i3 + 2] = -10.0 + rand() * 16.0;

    // Gentle upward-diagonal drift velocities for global ambient cosmic dust
    aVelocity[i3] = 0.08 + rand() * 0.24;
    aVelocity[i3 + 1] = 0.06 + rand() * 0.18;
    aVelocity[i3 + 2] = (rand() - 0.5) * 0.05;

    aSeed[i] = rand() * 6.2831853;
    aSize[i] = 0.45 + Math.pow(rand(), 1.8) * 1.45;
    aTone[i] = rand();
  }

  return { positions, aVelocity, aSeed, aSize, aTone };
}

const VERTEX_SHADER = `
  attribute vec3 aPosHelix;
  attribute vec3 aPosOcean;
  attribute vec3 aPosStars;
  attribute vec3 aPosGalaxy;
  attribute float aSeed;
  attribute float aSize;
  attribute float aColorMix;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec4 uWeights0; // x: wave, y: helix, z: ocean, w: stars
  uniform float uWeightGalaxy;
  uniform vec2 uMouse;
  uniform float uReducedMotion;

  varying float vColorMix;
  varying float vAlpha;
  varying float vHighlight;

  mat2 rot2D(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float t = uTime * (1.0 - uReducedMotion * 0.92);

    // 1. Animated Hero Wave position
    vec3 pWave = position;
    float wavePulse = sin(pWave.x * 0.36 + t * 0.85 + pWave.z * 0.28) * 0.42
                    + cos(pWave.x * 0.18 - t * 0.55) * 0.28;
    pWave.y += wavePulse * smoothstep(2.4, 4.2, abs(position.y));

    // 2. Animated 3D DNA Helix position (continuous Y rotation)
    vec3 pHelix = aPosHelix;
    float helixSpin = t * 0.32;
    pHelix.xz = rot2D(helixSpin) * pHelix.xz;
    pHelix.y += sin(t * 0.7 + aSeed) * 0.08;

    // 3. Animated Ocean Horizon position (travelling cyan swells)
    vec3 pOcean = aPosOcean;
    float isOceanSurface = step(pOcean.y, 0.25);
    float oceanSwell = sin(pOcean.x * 0.34 + t * 1.15 + pOcean.z * 0.24) * 0.46
                     + cos(pOcean.z * 0.45 - t * 0.85) * 0.32;
    pOcean.y += oceanSwell * isOceanSurface;

    // 4. Animated Deep Starfield position
    vec3 pStars = aPosStars;
    pStars.y += sin(t * 0.22 + aSeed) * 0.22;
    pStars.x += cos(t * 0.18 + aSeed * 1.3) * 0.18;

    // 5. Animated Spiral Galaxy position (rotates around tilted galactic axis)
    vec3 pGalaxy = aPosGalaxy;
    float galRot = t * 0.18;
    // Un-tilt, rotate in galactic XZ plane, re-tilt
    float tilt = 0.96;
    float cT = cos(tilt);
    float sT = sin(tilt);
    vec3 gLocal = vec3(
      pGalaxy.x,
      pGalaxy.y * cT + (pGalaxy.z + 1.2) * sT,
      -pGalaxy.y * sT + (pGalaxy.z + 1.2) * cT
    );
    gLocal.xz = rot2D(galRot) * gLocal.xz;
    pGalaxy = vec3(
      gLocal.x,
      gLocal.y * cT - gLocal.z * sT,
      gLocal.y * sT + gLocal.z * cT - 1.2
    );

    // Blend all 5 formations seamlessly on the GPU
    vec3 morphed =
      pWave * uWeights0.x +
      pHelix * uWeights0.y +
      pOcean * uWeights0.z +
      pStars * uWeights0.w +
      pGalaxy * uWeightGalaxy;

    // Subtle organic swirl energy while transitioning between formations
    float maxWeight = max(
      max(uWeights0.x, uWeights0.y),
      max(max(uWeights0.z, uWeights0.w), uWeightGalaxy)
    );
    float transitionEnergy = (1.0 - maxWeight) * 1.6;
    morphed.x += sin(aSeed * 3.0 + t * 1.4) * transitionEnergy * 0.75;
    morphed.y += cos(aSeed * 2.5 - t * 1.2) * transitionEnergy * 0.75;

    // Subtle cursor parallax
    morphed.x += uMouse.x * 0.48;
    morphed.y += uMouse.y * 0.34;

    vec4 mvPosition = modelViewMatrix * vec4(morphed, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(1.8, -mvPosition.z);
    float coreBoost = uWeightGalaxy * smoothstep(3.8, 0.0, length(pGalaxy.xy));
    float basePointSize = (24.0 * aSize + coreBoost * 16.0) * uPixelRatio / depth;
    gl_PointSize = clamp(basePointSize, 1.2, 11.0);

    float twinkle = 0.72 + 0.28 * sin(t * 1.9 + aSeed * 4.0);
    float starsDim = mix(1.0, 0.56, uWeights0.w);
    vAlpha = clamp(twinkle * starsDim * smoothstep(26.0, 5.0, depth), 0.14, 0.96);
    vColorMix = aColorMix;
    vHighlight = clamp(coreBoost + uWeights0.y * 0.25 + uWeights0.x * 0.15, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  varying float vColorMix;
  varying float vAlpha;
  varying float vHighlight;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;

    // Crisp luminous core + soft electric halo
    float core = smoothstep(0.24, 0.0, dist);
    float halo = pow(1.0 - dist * 2.0, 2.2);

    vec3 deepSapphire = vec3(0.18, 0.48, 0.98);
    vec3 electricCyan = vec3(0.24, 0.78, 0.99);
    vec3 iceWhite = vec3(0.92, 0.98, 1.0);
    vec3 angGold = vec3(0.99, 0.85, 0.48);

    vec3 col = mix(deepSapphire, electricCyan, smoothstep(0.05, 0.72, vColorMix));
    // Give ~12% of particles a subtle ANG warm white-gold glint
    col = mix(col, angGold, smoothstep(0.88, 0.99, vColorMix) * 0.65);
    col = mix(col, iceWhite, clamp(core * 0.78 + vHighlight * 0.35, 0.0, 1.0));

    float alpha = (halo * 0.75 + core * 0.45) * vAlpha;
    gl_FragColor = vec4(col, alpha);
  }
`;

const DUST_VERTEX_SHADER = `
  attribute vec3 aVelocity;
  attribute float aSeed;
  attribute float aSize;
  attribute float aTone;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uReducedMotion;

  varying float vTone;
  varying float vAlpha;

  void main() {
    float t = uTime * (1.0 - uReducedMotion * 0.94);

    // Continuous seamless wrapping across the 3D cosmic volume
    vec3 bounds = vec3(36.0, 22.0, 16.0);
    vec3 origin = vec3(-18.0, -11.0, -10.0);

    vec3 drifted = position + aVelocity * t;
    drifted.x += sin(t * 0.35 + aSeed) * 0.45;
    drifted.y += cos(t * 0.28 + aSeed * 1.3) * 0.32;

    vec3 wrapped = mod(drifted - origin, bounds) + origin;

    // Subtle depth-scaled cursor parallax
    float parallaxFactor = smoothstep(-10.0, 6.0, wrapped.z) * 0.6 + 0.15;
    wrapped.x += uMouse.x * 0.65 * parallaxFactor;
    wrapped.y += uMouse.y * 0.45 * parallaxFactor;

    vec4 mvPosition = modelViewMatrix * vec4(wrapped, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(2.0, -mvPosition.z);
    float ptSize = (18.0 * aSize) * uPixelRatio / depth;
    gl_PointSize = clamp(ptSize, 1.1, 7.5);

    // Soft edge fade near wrap boundaries so motes enter & exit invisibly
    float edgeX = smoothstep(18.0, 14.5, abs(wrapped.x));
    float edgeY = smoothstep(11.0, 8.5, abs(wrapped.y));
    float twinkle = 0.62 + 0.38 * sin(t * 1.15 + aSeed * 3.0);

    vTone = aTone;
    vAlpha = clamp(edgeX * edgeY * twinkle * smoothstep(24.0, 4.0, depth) * 0.52, 0.0, 0.62);
  }
`;

const DUST_FRAGMENT_SHADER = `
  varying float vTone;
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;

    // Airy, soft-edged cosmic dust mote
    float glow = exp(-dist * dist * 16.0);
    float core = smoothstep(0.22, 0.0, dist);

    vec3 softCyan = vec3(0.45, 0.82, 0.99);
    vec3 starlight = vec3(0.86, 0.94, 1.0);
    vec3 warmGold = vec3(0.99, 0.84, 0.52);

    vec3 col = mix(softCyan, starlight, smoothstep(0.15, 0.78, vTone));
    col = mix(col, warmGold, smoothstep(0.8, 0.98, vTone) * 0.72);

    float alpha = (glow * 0.78 + core * 0.3) * vAlpha;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function CosmicParticleCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    // Detect software WebGL rasterizers via renderer string (never userAgent)
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (probeGl) {
        const debugInfo = probeGl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          const rendererStr = String(
            probeGl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ''
          );
          isSoftwareGl =
            /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
              rendererStr
            );
        }
        const loseExt = probeGl.getExtension('WEBGL_lose_context');
        loseExt?.loseContext();
      }
    } catch {
      isSoftwareGl = false;
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: !isSoftwareGl && window.innerWidth >= 768,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const isCompactViewport = window.innerWidth < 768;
    const particleCount =
      isSoftwareGl || isCompactViewport ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT;
    const dustCount =
      isSoftwareGl || isCompactViewport ? MOBILE_DUST_COUNT : DESKTOP_DUST_COUNT;

    const pixelRatio =
      isSoftwareGl || isCompactViewport
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x02050d, 1);

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.opacity = '0';
    canvasEl.style.transition = 'opacity 500ms ease-out';
    container.appendChild(canvasEl);

    const scene = new Scene();
    const camera = new PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 12.2);

    const attrs = buildParticleAttributes(particleCount);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(attrs.posWave, 3));
    geometry.setAttribute('aPosHelix', new BufferAttribute(attrs.posHelix, 3));
    geometry.setAttribute('aPosOcean', new BufferAttribute(attrs.posOcean, 3));
    geometry.setAttribute('aPosStars', new BufferAttribute(attrs.posStars, 3));
    geometry.setAttribute('aPosGalaxy', new BufferAttribute(attrs.posGalaxy, 3));
    geometry.setAttribute('aSeed', new BufferAttribute(attrs.aSeed, 1));
    geometry.setAttribute('aSize', new BufferAttribute(attrs.aSize, 1));
    geometry.setAttribute('aColorMix', new BufferAttribute(attrs.aColorMix, 1));

    const material = new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uWeights0: { value: new Vector4(1, 0, 0, 0) },
        uWeightGalaxy: { value: 0 },
        uMouse: { value: new Vector2(0, 0) },
        uReducedMotion: { value: prefersReducedMotion ? 1 : 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    const points = new Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // Subtle global drifting cosmic dust layer across the entire site background
    const dustAttrs = buildDustAttributes(dustCount);
    const dustGeometry = new BufferGeometry();
    dustGeometry.setAttribute('position', new BufferAttribute(dustAttrs.positions, 3));
    dustGeometry.setAttribute('aVelocity', new BufferAttribute(dustAttrs.aVelocity, 3));
    dustGeometry.setAttribute('aSeed', new BufferAttribute(dustAttrs.aSeed, 1));
    dustGeometry.setAttribute('aSize', new BufferAttribute(dustAttrs.aSize, 1));
    dustGeometry.setAttribute('aTone', new BufferAttribute(dustAttrs.aTone, 1));

    const dustMaterial = new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uMouse: { value: new Vector2(0, 0) },
        uReducedMotion: { value: prefersReducedMotion ? 1 : 0 },
      },
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    const dustPoints = new Points(dustGeometry, dustMaterial);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    // Target & current smooth weights (all ref-like closure vars, zero React re-renders)
    const targetWeights: SceneWeights = [1, 0, 0, 0, 0];
    const currentWeights: SceneWeights = [1, 0, 0, 0, 0];
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };

    const computeScrollTarget = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-cosmic-scene]')
      );
      if (sections.length === 0) return;

      const vh = window.innerHeight;
      let totalInfluence = 0;
      let w0 = 0;
      let w1 = 0;
      let w2 = 0;
      let w3 = 0;
      let w4 = 0;

      for (const el of sections) {
        const sceneKey = el.dataset.cosmicScene || 'agency';
        const preset = SCENE_PRESETS[sceneKey] || SCENE_PRESETS.agency;
        const rect = el.getBoundingClientRect();

        // Viewport overlap works accurately for both 100vh sections and tall 450vh+ sticky scroll runways
        const visibleTop = Math.max(0, rect.top);
        const visibleBottom = Math.min(vh, rect.bottom);
        const overlapPx = Math.max(0, visibleBottom - visibleTop);
        const ratio = overlapPx / Math.max(1, vh);
        const smoothInf = ratio * ratio * (3 - 2 * ratio);

        if (smoothInf > 0.0001) {
          w0 += preset[0] * smoothInf;
          w1 += preset[1] * smoothInf;
          w2 += preset[2] * smoothInf;
          w3 += preset[3] * smoothInf;
          w4 += preset[4] * smoothInf;
          totalInfluence += smoothInf;
        }
      }

      if (totalInfluence > 0.001) {
        targetWeights[0] = w0 / totalInfluence;
        targetWeights[1] = w1 / totalInfluence;
        targetWeights[2] = w2 / totalInfluence;
        targetWeights[3] = w3 / totalInfluence;
        targetWeights[4] = w4 / totalInfluence;
      } else {
        const firstRect = sections[0].getBoundingClientRect();
        if (firstRect.top > 0) {
          targetWeights[0] = 1;
          targetWeights[1] = 0;
          targetWeights[2] = 0;
          targetWeights[3] = 0;
          targetWeights[4] = 0;
        } else {
          targetWeights[0] = 0;
          targetWeights[1] = 0;
          targetWeights[2] = 0;
          targetWeights[3] = 1;
          targetWeights[4] = 0;
        }
      }
    };

    computeScrollTarget();

    const handleScroll = () => {
      computeScrollTarget();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const nextRatio =
        isSoftwareGl || width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(nextRatio);
      renderer.setSize(width, height);
      material.uniforms.uPixelRatio.value = nextRatio;
      dustMaterial.uniforms.uPixelRatio.value = nextRatio;
      computeScrollTarget();
    };

    let contextLost = false;
    let isInViewport = true;
    let isTabVisible = document.visibilityState !== 'hidden';
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const cancelScheduledFrame = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
    };

    const isPaused = () => disposed || contextLost || !isInViewport || !isTabVisible;

    const afterDraw = (next: () => void) => {
      if (isPaused()) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (isPaused()) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.TIMEOUT_EXPIRED) {
              timerId = window.setTimeout(poll, 12);
            } else {
              gl.deleteSync(sync);
              timerId = window.setTimeout(next, 80);
            }
          };
          timerId = window.setTimeout(poll, 12);
          return;
        }
      }
      timerId = window.setTimeout(next, 120);
    };

    const scheduleNextFrame = () => {
      if (isPaused()) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resumeLoop = () => {
      if (isPaused()) return;
      cancelScheduledFrame();
      lastTime = performance.now();
      scheduleNextFrame();
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelScheduledFrame();
    };
    const handleContextRestored = () => {
      contextLost = false;
      resumeLoop();
    };
    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      if (!isTabVisible) {
        cancelScheduledFrame();
      } else {
        resumeLoop();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInViewport = entry ? entry.isIntersecting : true;
          if (!isInViewport) {
            cancelScheduledFrame();
          } else {
            resumeLoop();
          }
        },
        { threshold: 0 }
      );
      observer.observe(container);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored, false);

    const tick = () => {
      if (isPaused()) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      elapsed += dt;
      const dampLambda = 4.6;

      for (let i = 0; i < 5; i++) {
        currentWeights[i] = MathUtils.damp(
          currentWeights[i],
          targetWeights[i],
          dampLambda,
          dt
        );
      }

      // Normalize damped weights so total stays 1.0
      const sum =
        currentWeights[0] +
        currentWeights[1] +
        currentWeights[2] +
        currentWeights[3] +
        currentWeights[4];
      const invSum = sum > 0.0001 ? 1 / sum : 1;

      material.uniforms.uTime.value = elapsed;
      material.uniforms.uWeights0.value.set(
        currentWeights[0] * invSum,
        currentWeights[1] * invSum,
        currentWeights[2] * invSum,
        currentWeights[3] * invSum
      );
      material.uniforms.uWeightGalaxy.value = currentWeights[4] * invSum;

      currentMouse.x = MathUtils.damp(currentMouse.x, targetMouse.x, 3.2, dt);
      currentMouse.y = MathUtils.damp(currentMouse.y, targetMouse.y, 3.2, dt);
      material.uniforms.uMouse.value.set(currentMouse.x, currentMouse.y);

      dustMaterial.uniforms.uTime.value = elapsed;
      dustMaterial.uniforms.uMouse.value.set(currentMouse.x, currentMouse.y);

      renderer.render(scene, camera);
      if (canvasEl.style.opacity !== '1') {
        canvasEl.style.opacity = '1';
      }

      scheduleNextFrame();
    };

    tick();

    return () => {
      disposed = true;
      cancelScheduledFrame();
      observer?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.remove(points);
      scene.remove(dustPoints);
      geometry.dispose();
      material.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#02050d]"
    />
  );
}
