import * as THREE from 'three';
import { getEyeColorSpec, HollowClass, HollowDNA } from './hollowDNA';
import { InkStyleId } from './kitSpecs';

export type ReiatsuStatusId = 'dormant' | 'awakened' | 'surging' | 'crushing' | 'overdrive';

export interface ReiatsuProfile {
  statusId: ReiatsuStatusId;
  statusLabel: string;
  /** Normalized spiritual pressure intensity in [0, 1.5] driving shader turbulence, height & glow. */
  intensity: number;
  /** Spiritual pressure rating (0..100) for clean HUD readout. */
  pressurePercent: number;
  /** Shader pulse frequency in radians/sec (higher for frantic Adjuchas / Overdrive, deeper for Huge Hollows). */
  pulseSpeed: number;
  /** Upward flame & particle rise speed multiplier. */
  riseSpeed: number;
  /** Spiral vortex twist factor. */
  swirlStrength: number;
  /** Primary inner hot core color (hex). */
  colorCore: number;
  /** Secondary body aura color (hex). */
  colorMid: number;
  /** Outer shadow / pressure rim color (hex). */
  colorOuter: number;
  /** Accent hex CSS string for quiet HUD status badge. */
  accentCss: string;
  hollowClass: HollowClass;
}

export interface ReiatsuComputeOptions {
  /** User intensity multiplier from slider [0..1.5], default 1.0. */
  intensityScale?: number;
  /** True when the Hollow is actively performing Bite or Slash combat animations. */
  combatSurge?: boolean;
}

const EYE_REIATSU_PALETTES: Record<
  HollowDNA['eyeColor'],
  { core: number; mid: number; outer: number; accentCss: string }
> = {
  hollowGold: {
    core: 0xfff3b0,
    mid: 0xf59e0b,
    outer: 0x9a3412,
    accentCss: '#fbbf24',
  },
  ceroCrimson: {
    core: 0xffc2cc,
    mid: 0xf43f5e,
    outer: 0x881337,
    accentCss: '#fb7185',
  },
  reishiCyan: {
    core: 0xdff9ff,
    mid: 0x22d3ee,
    outer: 0x1d4ed8,
    accentCss: '#38bdf8',
  },
  venomGreen: {
    core: 0xd9f99d,
    mid: 0x4ade80,
    outer: 0x14532d,
    accentCss: '#4ade80',
  },
  paleWhite: {
    core: 0xffffff,
    mid: 0xbae6fd,
    outer: 0x475569,
    accentCss: '#e2e8f0',
  },
  abyssViolet: {
    core: 0xf3d4ff,
    mid: 0xa855f7,
    outer: 0x4c1d95,
    accentCss: '#c084fc',
  },
  emberOrange: {
    core: 0xffedd5,
    mid: 0xf97316,
    outer: 0x991b1b,
    accentCss: '#fb923c',
  },
};

const _tmpC1 = new THREE.Color();
const _tmpC2 = new THREE.Color();

function blendHex(hexA: number, hexB: number, t: number): number {
  _tmpC1.setHex(hexA);
  _tmpC2.setHex(hexB);
  _tmpC1.lerp(_tmpC2, Math.max(0, Math.min(1, t)));
  return _tmpC1.getHex();
}

export function classifyReiatsuStatus(effectiveIntensity: number): {
  statusId: ReiatsuStatusId;
  statusLabel: string;
} {
  if (effectiveIntensity < 0.28) {
    return { statusId: 'dormant', statusLabel: 'Dormant' };
  }
  if (effectiveIntensity < 0.52) {
    return { statusId: 'awakened', statusLabel: 'Awakened' };
  }
  if (effectiveIntensity < 0.76) {
    return { statusId: 'surging', statusLabel: 'Surging' };
  }
  if (effectiveIntensity < 0.98) {
    return { statusId: 'crushing', statusLabel: 'Crushing' };
  }
  return { statusId: 'overdrive', statusLabel: 'Overdrive' };
}

/**
 * Pure, deterministic calculation of a Hollow's Reiatsu spiritual pressure profile from its DNA,
 * class (`adjuchas` vs `hugeHollow`), physical bulk/stature, user intensity multiplier, and combat state.
 */
export function computeHollowReiatsuProfile(
  dna: HollowDNA,
  options: ReiatsuComputeOptions = {},
): ReiatsuProfile {
  const intensityScale = Math.max(0, Math.min(1.5, options.intensityScale ?? 1.0));
  const combatSurge = Boolean(options.combatSurge);
  const isHuge = dna.hollowClass === 'hugeHollow';

  // Class baseline: Huge Hollows emit heavy, towering spiritual pressure; Adjuchas emit sharp concentrated pressure
  const heightNorm = isHuge
    ? Math.max(0, Math.min(1, (dna.heightMeters - 5.8) / 5.0))
    : Math.max(0, Math.min(1, (dna.heightMeters - 2.7) / 3.0));
  const bulkNorm = Math.max(0, Math.min(1, (dna.bulk - 0.78) / 0.56));
  const archetypeBonus =
    dna.archetype === 'colossalJuggernaut' ||
    dna.archetype === 'fourArmedTitan' ||
    dna.archetype === 'serpentWyrm'
      ? 0.08
      : dna.archetype === 'wingedFiend' || dna.archetype === 'arachnidStalker'
        ? 0.05
        : 0.02;

  const basePressure = isHuge
    ? 0.68 + heightNorm * 0.16 + bulkNorm * 0.08 + archetypeBonus
    : 0.44 + heightNorm * 0.16 + bulkNorm * 0.08 + archetypeBonus;

  const effectiveIntensity = Math.max(
    0,
    Math.min(1.5, basePressure * intensityScale + (combatSurge ? 0.24 : 0)),
  );
  const { statusId, statusLabel } = classifyReiatsuStatus(effectiveIntensity);
  const pressurePercent = Math.round(Math.min(100, (effectiveIntensity / 1.25) * 100));

  const basePalette = EYE_REIATSU_PALETTES[dna.eyeColor] ?? {
    core: 0xffffff,
    mid: getEyeColorSpec(dna.eyeColor).hex,
    outer: getEyeColorSpec(dna.eyeColor).emissive,
    accentCss: '#f43f5e',
  };

  // Shift palette dynamically by class & spiritual pressure status so Overdrive/Crushing visibly scorch brighter
  let colorCore = basePalette.core;
  let colorMid = basePalette.mid;
  let colorOuter = basePalette.outer;

  if (isHuge) {
    // Huge Hollows infuse deeper abyssal crimson-violet shadow into the outer rim
    colorOuter = blendHex(colorOuter, 0x6b0f2a, 0.38);
  } else {
    // Adjuchas carry crisp razor-edged spectral luminescence
    colorCore = blendHex(colorCore, 0xffffff, 0.2);
  }

  if (statusId === 'dormant') {
    colorMid = blendHex(colorMid, 0x64748b, 0.45);
    colorOuter = blendHex(colorOuter, 0x1e293b, 0.5);
  } else if (statusId === 'crushing') {
    colorCore = blendHex(colorCore, 0xffffff, 0.35);
    colorOuter = blendHex(colorOuter, 0xb91c1c, 0.28);
  } else if (statusId === 'overdrive') {
    colorCore = 0xffffff;
    colorMid = blendHex(colorMid, 0xff2e55, 0.32);
    colorOuter = blendHex(colorOuter, 0x7c1034, 0.45);
  }

  // Pulse frequency & motion dynamics: Adjuchas pulse faster & sharper; Huge Hollows boom heavier & wider
  const statusSpeedMult =
    statusId === 'dormant'
      ? 0.55
      : statusId === 'awakened'
        ? 0.85
        : statusId === 'surging'
          ? 1.05
          : statusId === 'crushing'
            ? 1.32
            : 1.65;

  const pulseSpeed = (isHuge ? 2.1 : 3.0) * statusSpeedMult;
  const riseSpeed = (isHuge ? 0.58 : 0.78) * (0.65 + effectiveIntensity * 0.55);
  const swirlStrength = (isHuge ? 0.85 : 1.35) * (0.55 + effectiveIntensity * 0.55);

  return {
    statusId,
    statusLabel,
    intensity: Number(effectiveIntensity.toFixed(3)),
    pressurePercent,
    pulseSpeed: Number(pulseSpeed.toFixed(3)),
    riseSpeed: Number(riseSpeed.toFixed(3)),
    swirlStrength: Number(swirlStrength.toFixed(3)),
    colorCore,
    colorMid,
    colorOuter,
    accentCss: statusId === 'overdrive' ? '#ff4d6d' : basePalette.accentCss,
    hollowClass: dna.hollowClass,
  };
}

// ============================================================================
// CUSTOM GLSL SHADERS — 3-LAYER BLEACH REIATSU SPIRITUAL PRESSURE OVERLAY
//   1. Rising Spirit-Flame & Reishi Spark Particle Field (GPU Points)
//   2. Ground Spiritual Pressure Shockwave & Speed-Ray Vortex Ring
//   3. Fresnel Silhouette Undulating Vertical Aura Veil
// ============================================================================

const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPulseSpeed;
  uniform float uRiseSpeed;
  uniform float uSwirl;
  uniform float uRadius;
  uniform float uHeight;
  uniform float uPixelRatio;

  attribute float aSeed;
  attribute float aRadius;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aAngle;
  attribute float aKind;

  varying float vLife;
  varying float vKind;
  varying float vSeed;
  varying float vPulse;
  varying float vGlobalPulse;

  void main() {
    float speed = aSpeed * uRiseSpeed;
    float life = fract(aSeed + uTime * speed * 0.44);
    vLife = life;
    vKind = aKind;
    vSeed = aSeed;

    // Global synchronized spiritual-pressure heartbeat + per-particle flicker
    float globalPulse = 0.5 + 0.5 * sin(uTime * uPulseSpeed);
    vGlobalPulse = globalPulse;
    float waveA = sin(uTime * uPulseSpeed + aSeed * 6.28318);
    float waveB = sin(uTime * uPulseSpeed * 2.15 - life * 5.0);
    vPulse = 0.5 + 0.5 * (0.62 * waveA + 0.38 * waveB);

    // Cone hugs feet, flares around shoulders, tapers into rising crown above head
    float coneProfile = mix(0.74, 1.18, sin(life * 3.14159));
    float radialBreath = 1.0 + 0.14 * sin(uTime * uPulseSpeed - life * 3.5) * clamp(uIntensity, 0.25, 1.4);
    float r = uRadius * aRadius * coneProfile * radialBreath;

    // Speed-streaks sit slightly tighter around the Hollow silhouette; sparks drift wider
    r *= mix(1.0, 1.24, step(0.5, aKind) * (1.0 - step(1.5, aKind)));
    r *= mix(1.0, 0.92, step(1.5, aKind));

    float theta = aAngle + life * uSwirl * (1.85 + aSeed * 1.1) + uTime * (0.28 + 0.3 * uIntensity);
    float wobble = sin(uTime * (2.6 + aSpeed * 1.5) + aSeed * 17.0) * 0.1 * uRadius * clamp(uIntensity, 0.2, 1.3);

    vec3 pos;
    pos.x = cos(theta) * r + wobble * cos(theta * 2.0);
    pos.z = sin(theta) * r + wobble * sin(theta * 2.0);
    pos.y = 0.08 + life * uHeight * (0.95 + 0.24 * clamp(uIntensity, 0.0, 1.45));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float fadeEnvelope = smoothstep(0.0, 0.14, life) * smoothstep(1.0, 0.35, life);
    float baseSize = aSize * (0.76 + 0.48 * clamp(uIntensity, 0.15, 1.45)) * (0.82 + 0.34 * vPulse);
    float distScale = 235.0 / max(1.5, -mvPosition.z);
    gl_PointSize = clamp(baseSize * fadeEnvelope * distScale * uPixelRatio, 2.5, 68.0);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform vec3 uColorCore;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;
  uniform float uIntensity;
  uniform float uMonochrome;
  uniform float uIsHuge;

  varying float vLife;
  varying float vKind;
  varying float vSeed;
  varying float vPulse;
  varying float vGlobalPulse;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;

    // Shape 0: Sharp upward-licking anime flame tongue (tapered top, full base)
    float taperX = mix(1.15, 2.55, clamp(-p.y * 0.5 + 0.5, 0.0, 1.0));
    vec2 fp = vec2(p.x * taperX, p.y * 0.92 + 0.08);
    float flameDist = length(fp);
    float flameMask = smoothstep(0.92, 0.16, flameDist);
    float flameCore = smoothstep(0.46, 0.0, length(vec2(p.x * 1.9, p.y + 0.18)));

    // Shape 1: Razor-sharp 4-point Bleach Reishi star spark
    float star = pow(abs(p.x), 0.62) + pow(abs(p.y), 0.62);
    float sparkMask = smoothstep(0.95, 0.18, star);
    float sparkCore = smoothstep(0.48, 0.0, length(p));

    // Shape 2: Vertical rising anime Reiatsu energy streak
    vec2 sp = vec2(p.x * 3.1, p.y * 0.78);
    float streakMask = smoothstep(0.96, 0.14, length(sp));
    float streakCore = smoothstep(0.42, 0.0, length(vec2(p.x * 4.2, p.y * 0.9)));

    float isSpark = step(0.5, vKind) * (1.0 - step(1.5, vKind));
    float isStreak = step(1.5, vKind);
    float isFlame = 1.0 - step(0.5, vKind);

    float shape = flameMask * isFlame + sparkMask * isSpark + streakMask * isStreak;
    float core = flameCore * isFlame + sparkCore * isSpark + streakCore * isStreak;

    if (shape < 0.04) discard;

    // Rich cel-shaded anime fire palette: deep saturated outer rim -> vivid mid -> pulsing hot core
    float pulseBoost = mix(vPulse, vGlobalPulse, 0.45);
    float midMix = smoothstep(0.12, 0.58, shape + pulseBoost * 0.24);
    float coreMix = smoothstep(0.38, 0.92, core * 0.85 + pulseBoost * 0.34 + max(0.0, uIntensity - 0.72) * 0.38);
    vec3 col = mix(uColorOuter * 0.88, uColorMid, midMix);
    col = mix(col, uColorCore, coreMix);

    // Manga B&W Ink adaptation: crisp sumi-e black ink wisps with bright paper-white star cores
    vec3 inkCol = mix(vec3(0.06, 0.07, 0.10), vec3(0.96, 0.97, 0.99), smoothstep(0.52, 0.92, core * (0.35 + 0.65 * isSpark)));
    col = mix(col, inkCol, uMonochrome);

    float lifeAlpha = smoothstep(0.0, 0.14, vLife) * smoothstep(1.0, 0.42, vLife);
    float intensityAlpha = clamp(0.46 + uIntensity * 0.42 + uIsHuge * 0.06, 0.0, 0.94);
    float alpha = shape * lifeAlpha * intensityAlpha * mix(0.82, 1.0, pulseBoost);

    gl_FragColor = vec4(col, alpha);
  }
`;

const GROUND_WAVE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GROUND_WAVE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPulseSpeed;
  uniform float uIsHuge;
  uniform float uMonochrome;
  uniform vec3 uColorCore;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r > 1.0) discard;

    float angle = atan(centered.y, centered.x);
    float pulse = 0.5 + 0.5 * sin(uTime * uPulseSpeed);

    // Expanding concentric spiritual pressure shockwaves radiating outward from feet
    float wavePhase = fract(r * (2.3 + uIsHuge * 0.7) - uTime * (0.48 + uIntensity * 0.32));
    float shockRing = smoothstep(0.16, 0.0, abs(wavePhase - 0.5)) * smoothstep(0.18, 0.36, r) * smoothstep(1.0, 0.56, r);

    // Inner pulsing stance halo ring hugging the arena boundary
    float innerEdge = 0.42 + 0.035 * sin(uTime * uPulseSpeed * 1.15);
    float innerRing = smoothstep(0.11, 0.0, abs(r - innerEdge));

    // Sharp shonen radial pressure spikes shooting out across the desert sand
    float n = noise(vec2(angle * 5.0 + uTime * 0.65, r * 6.0 - uTime * 2.1));
    float rayWave = 0.5 + 0.5 * sin(angle * (16.0 + uIsHuge * 8.0) + n * 4.2 - uTime * (1.6 + uIntensity));
    float rays = pow(rayWave, 3.5) * smoothstep(0.2, 0.44, r) * smoothstep(1.0, 0.42, r);

    // Subtle colored ground energy haze under the Hollow without washing out the contact shadow
    float pool = smoothstep(0.78, 0.22, r) * smoothstep(0.12, 0.34, r) * (0.34 + 0.24 * n);

    float energy = clamp(pool * 0.55 + shockRing * 0.95 + innerRing * 0.82 + rays * (0.68 + 0.28 * uIntensity), 0.0, 1.25);
    float edgeFade = smoothstep(1.0, 0.62, r);

    // Vivid saturated pulsing color gradient that stays deeply legible over bright white sand
    vec3 col = mix(uColorOuter * 0.85, uColorMid, clamp(energy * 0.72 + pulse * 0.28, 0.0, 1.0));
    col = mix(col, uColorCore, smoothstep(0.78, 1.22, energy + pulse * 0.24));

    // Manga B&W mode: bold sumi-e ink shockwave rings & radial manga action streaks
    vec3 inkCol = mix(vec3(0.08, 0.09, 0.12), vec3(0.30, 0.32, 0.38), smoothstep(0.68, 1.15, energy));
    col = mix(col, inkCol, uMonochrome);

    float alpha = energy * edgeFade * clamp(0.24 + uIntensity * 0.34, 0.0, 0.74) * (0.82 + 0.18 * pulse);
    if (alpha < 0.015) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

const AURA_VEIL_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPulseSpeed;
  uniform float uRiseSpeed;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Multi-wave rising flame billow so the aura never looks like a rigid cylinder
    float ang = atan(pos.z, pos.x);
    float wave1 = sin(pos.y * 3.4 - uTime * (2.8 + uRiseSpeed * 1.5) + ang * 4.0);
    float wave2 = cos(pos.y * 5.8 - uTime * (4.1 + uRiseSpeed * 1.8) - ang * 7.0);
    float expand = 1.0 + (wave1 * 0.085 + wave2 * 0.045) * clamp(uIntensity, 0.25, 1.45) * smoothstep(0.0, 0.3, uv.y);
    pos.xz *= expand;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const AURA_VEIL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPulseSpeed;
  uniform float uRiseSpeed;
  uniform float uIsHuge;
  uniform float uMonochrome;
  uniform vec3 uColorCore;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    // Band-pass Fresnel: fades smoothly to 0 right at the geometric cylinder edge (ndotv->0)
    // AND clears the front-center face (ndotv->1), leaving organic floating flame ribbons around the silhouette!
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float outerEdgeSoft = smoothstep(0.03, 0.28, ndotv);
    float centerClear = pow(1.0 - ndotv, 1.55);
    float silhouetteBand = outerEdgeSoft * centerClear * 2.15;

    // Jagged multi-octave upward-licking shonen flame columns (uneven heights all around)
    float freqX = 11.0 + uIsHuge * 5.0;
    float tRise = uTime * (1.25 + uRiseSpeed * 0.95);
    vec2 uv1 = vec2(vUv.x * freqX, vUv.y * 2.4 - tRise);
    vec2 uv2 = vec2(vUv.x * (freqX * 2.1) + 4.3, vUv.y * 4.8 - tRise * 1.55);
    float n1 = noise(uv1);
    float n2 = noise(uv2);
    float flame = n1 * 0.62 + n2 * 0.38;

    // Jagged vertical spire height per column so flames lick upward to sharp anime tips
    float columnSpire = noise(vec2(vUv.x * (freqX * 1.35), -uTime * 0.55)) * 0.52 + 0.38;
    float tipMask = smoothstep(columnSpire + 0.14 * clamp(uIntensity, 0.0, 1.3), columnSpire - 0.32, vUv.y);
    float baseFade = smoothstep(0.0, 0.18, vUv.y);

    // Carve distinct flickering flame ribbons with transparent gaps between tongues
    float ribbons = smoothstep(0.36 + vUv.y * 0.28, 0.84, flame + 0.14 * clamp(uIntensity, 0.0, 1.4));

    float pulse = 0.5 + 0.5 * sin(uTime * uPulseSpeed - vUv.y * 3.8);
    float strength = silhouetteBand * ribbons * tipMask * baseFade;
    if (strength < 0.02) discard;

    // Deep vivid pulsing anime flame color (never washes out to flat white)
    vec3 col = mix(uColorOuter * 0.86, uColorMid, clamp(flame * 1.1 + pulse * 0.28, 0.0, 1.0));
    col = mix(col, uColorCore, smoothstep(0.68, 0.98, flame * (0.72 + 0.42 * pulse) + max(0.0, uIntensity - 0.82) * 0.36));

    // Manga B&W ink flame tongues (crisp dark sumi-e wisps, subtle alpha so body stays sharp)
    vec3 inkCol = mix(vec3(0.07, 0.08, 0.11), vec3(0.28, 0.30, 0.36), pulse);
    col = mix(col, inkCol, uMonochrome);

    float alpha = strength * clamp(0.26 + uIntensity * 0.42, 0.0, 0.72) * (0.8 + 0.2 * pulse);
    alpha *= mix(1.0, 0.76, uMonochrome);
    gl_FragColor = vec4(col, alpha);
  }
`;

export interface HollowReiatsuOverlay {
  group: THREE.Group;
  setTarget: (
    dna: HollowDNA,
    bounds: { x: number; z: number; width: number; height: number; depth: number },
    options?: ReiatsuComputeOptions,
  ) => ReiatsuProfile;
  setStyle: (style: InkStyleId) => void;
  setVisible: (visible: boolean) => void;
  update: (dt: number) => void;
  getProfile: () => ReiatsuProfile | null;
  dispose: () => void;
}

/**
 * Creates a self-contained, 3-draw-call GLSL Shader Reiatsu particle & aura overlay
 * for the Hollow Maker studio viewport. Tagged with `userData.isStageProp = true` so
 * GLB exports automatically exclude it.
 */
export function createHollowReiatsuOverlay(pixelRatio = 1): HollowReiatsuOverlay {
  const group = new THREE.Group();
  group.name = 'HollowMaker_Reiatsu_Overlay';
  group.userData.isStageProp = true;
  group.visible = false;

  const sharedColors = {
    core: new THREE.Color(0xfff3b0),
    mid: new THREE.Color(0xf59e0b),
    outer: new THREE.Color(0x9a3412),
  };

  // 1. GPU Rising Flame-Wisp, 4-Point Reishi Spark & Vertical Streak Field (320 particles, 1 draw call)
  const particleCount = 320;
  const positions = new Float32Array(particleCount * 3);
  const seeds = new Float32Array(particleCount);
  const radii = new Float32Array(particleCount);
  const speeds = new Float32Array(particleCount);
  const sizes = new Float32Array(particleCount);
  const angles = new Float32Array(particleCount);
  const kinds = new Float32Array(particleCount);

  // Deterministic PRNG so particle distribution is balanced and reproducible
  let rngState = 0x51a7c3d9;
  const rand = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;
    seeds[i] = rand();
    angles[i] = rand() * Math.PI * 2;
    const roll = rand();
    if (roll < 0.5) {
      // Upward-licking flame tongues hugging silhouette
      kinds[i] = 0;
      radii[i] = 0.6 + rand() * 0.48;
      speeds[i] = 0.72 + rand() * 0.65;
      sizes[i] = 0.92 + rand() * 1.05;
    } else if (roll < 0.8) {
      // Crisp 4-point crackling Reishi star sparks
      kinds[i] = 1;
      radii[i] = 0.48 + rand() * 0.8;
      speeds[i] = 1.05 + rand() * 0.92;
      sizes[i] = 0.56 + rand() * 0.62;
    } else {
      // Vertical anime spiritual pressure rising energy streaks
      kinds[i] = 2;
      radii[i] = 0.72 + rand() * 0.56;
      speeds[i] = 1.15 + rand() * 0.85;
      sizes[i] = 0.88 + rand() * 0.92;
    }
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  particleGeo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
  particleGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  particleGeo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
  particleGeo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

  const particleMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.7 },
      uPulseSpeed: { value: 2.6 },
      uRiseSpeed: { value: 0.8 },
      uSwirl: { value: 1.0 },
      uRadius: { value: 1.8 },
      uHeight: { value: 4.8 },
      uPixelRatio: { value: pixelRatio },
      uColorCore: { value: sharedColors.core },
      uColorMid: { value: sharedColors.mid },
      uColorOuter: { value: sharedColors.outer },
      uMonochrome: { value: 0.0 },
      uIsHuge: { value: 0.0 },
    },
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  particles.name = 'Reiatsu_Particles';
  particles.frustumCulled = false;
  particles.renderOrder = 12;
  particles.userData.isStageProp = true;
  particles.raycast = () => {};
  group.add(particles);

  // 2. Ground Spiritual Pressure Shockwave & Speed-Ray Vortex Ring (1 draw call)
  const groundGeo = new THREE.PlaneGeometry(2, 2);
  const groundMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.7 },
      uPulseSpeed: { value: 2.6 },
      uIsHuge: { value: 0.0 },
      uMonochrome: { value: 0.0 },
      uColorCore: { value: sharedColors.core },
      uColorMid: { value: sharedColors.mid },
      uColorOuter: { value: sharedColors.outer },
    },
    vertexShader: GROUND_WAVE_VERT,
    fragmentShader: GROUND_WAVE_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
  const groundWave = new THREE.Mesh(groundGeo, groundMat);
  groundWave.name = 'Reiatsu_GroundWave';
  groundWave.rotation.x = -Math.PI / 2;
  groundWave.position.y = 0.048;
  groundWave.renderOrder = 10;
  groundWave.userData.isStageProp = true;
  groundWave.raycast = () => {};
  group.add(groundWave);

  // 3. Organic Jagged Flame-Crown Silhouette Veil (open billowed cylinder, 1 draw call)
  const veilGeo = new THREE.CylinderGeometry(1.16, 0.98, 1.0, 44, 16, true);
  veilGeo.translate(0, 0.5, 0);
  const veilMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.7 },
      uPulseSpeed: { value: 2.6 },
      uRiseSpeed: { value: 0.8 },
      uIsHuge: { value: 0.0 },
      uMonochrome: { value: 0.0 },
      uColorCore: { value: sharedColors.core },
      uColorMid: { value: sharedColors.mid },
      uColorOuter: { value: sharedColors.outer },
    },
    vertexShader: AURA_VEIL_VERT,
    fragmentShader: AURA_VEIL_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
  const auraVeil = new THREE.Mesh(veilGeo, veilMat);
  auraVeil.name = 'Reiatsu_AuraVeil';
  auraVeil.position.y = 0.04;
  auraVeil.renderOrder = 11;
  auraVeil.userData.isStageProp = true;
  auraVeil.raycast = () => {};
  group.add(auraVeil);

  let elapsed = 0;
  let activeProfile: ReiatsuProfile | null = null;
  let currentStyle: InkStyleId = 'colorSpread';

  const applyBlendingForStyle = (style: InkStyleId) => {
    const isBw = style === 'mangaInk';
    const isNight = style === 'moonlitInk';
    const mono = isBw ? 1.0 : 0.0;
    // Use NormalBlending over bright white Hueco Mundo sand (colorSpread & mangaInk) so colors stay deeply saturated;
    // switch to luminous AdditiveBlending in dark moonlitInk night mode!
    const blend = isNight ? THREE.AdditiveBlending : THREE.NormalBlending;

    particleMat.uniforms.uMonochrome.value = mono;
    groundMat.uniforms.uMonochrome.value = mono;
    veilMat.uniforms.uMonochrome.value = mono;

    if (particleMat.blending !== blend) {
      particleMat.blending = blend;
      particleMat.needsUpdate = true;
    }
    if (groundMat.blending !== blend) {
      groundMat.blending = blend;
      groundMat.needsUpdate = true;
    }
    if (veilMat.blending !== blend) {
      veilMat.blending = blend;
      veilMat.needsUpdate = true;
    }
  };

  return {
    group,

    setTarget: (dna, bounds, options = {}) => {
      const profile = computeHollowReiatsuProfile(dna, options);
      activeProfile = profile;

      const footprintR = Math.max(1.15, Math.max(bounds.width, bounds.depth) * 0.56);
      const auraHeight = Math.max(2.6, bounds.height * 1.22);
      const isHugeNum = profile.hollowClass === 'hugeHollow' ? 1.0 : 0.0;

      group.position.set(bounds.x, 0, bounds.z);

      sharedColors.core.setHex(profile.colorCore);
      sharedColors.mid.setHex(profile.colorMid);
      sharedColors.outer.setHex(profile.colorOuter);

      particleMat.uniforms.uIntensity.value = profile.intensity;
      particleMat.uniforms.uPulseSpeed.value = profile.pulseSpeed;
      particleMat.uniforms.uRiseSpeed.value = profile.riseSpeed;
      particleMat.uniforms.uSwirl.value = profile.swirlStrength;
      particleMat.uniforms.uRadius.value = footprintR * 1.06;
      particleMat.uniforms.uHeight.value = auraHeight;
      particleMat.uniforms.uIsHuge.value = isHugeNum;

      const groundScale = footprintR * (2.1 + profile.intensity * 0.34 + isHugeNum * 0.2);
      groundWave.scale.set(groundScale, groundScale, 1);
      groundMat.uniforms.uIntensity.value = profile.intensity;
      groundMat.uniforms.uPulseSpeed.value = profile.pulseSpeed;
      groundMat.uniforms.uIsHuge.value = isHugeNum;

      const veilR = footprintR * (1.12 + profile.intensity * 0.12);
      auraVeil.scale.set(veilR, auraHeight * 1.02, veilR);
      veilMat.uniforms.uIntensity.value = profile.intensity;
      veilMat.uniforms.uPulseSpeed.value = profile.pulseSpeed;
      veilMat.uniforms.uRiseSpeed.value = profile.riseSpeed;
      veilMat.uniforms.uIsHuge.value = isHugeNum;

      applyBlendingForStyle(currentStyle);
      return profile;
    },

    setStyle: (style: InkStyleId) => {
      currentStyle = style;
      applyBlendingForStyle(style);
    },

    setVisible: (visible: boolean) => {
      group.visible = visible;
    },

    update: (dt: number) => {
      elapsed += Math.max(0, Math.min(0.12, dt));
      particleMat.uniforms.uTime.value = elapsed;
      groundMat.uniforms.uTime.value = elapsed;
      veilMat.uniforms.uTime.value = elapsed;
    },

    getProfile: () => activeProfile,

    dispose: () => {
      particleGeo.dispose();
      particleMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      veilGeo.dispose();
      veilMat.dispose();
    },
  };
}
