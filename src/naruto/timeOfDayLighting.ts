import { InkStyleId, VillageId } from './narutoKitSpecs';

export type TimeOfDayPresetId = 'day' | 'sunset' | 'night';

export interface TimeOfDayPreset {
  id: TimeOfDayPresetId;
  label: string;
  shortLabel: string;
  value: number;
  clockLabel: string;
  swatch: string;
}

export const TIME_OF_DAY_PRESETS: readonly TimeOfDayPreset[] = [
  {
    id: 'day',
    label: 'Day',
    shortLabel: 'Day',
    value: 0,
    clockLabel: '12:00',
    swatch: '#7cb8e6',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    shortLabel: 'Sunset',
    value: 0.5,
    clockLabel: '18:15',
    swatch: '#e8793e',
  },
  {
    id: 'night',
    label: 'Moonlight Shinobi Night',
    shortLabel: 'Shinobi Night',
    value: 1,
    clockLabel: '23:30',
    swatch: '#223663',
  },
] as const;

export interface RgbTuple {
  r: number;
  g: number;
  b: number;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface EvaluatedTimeOfDayLighting {
  /** Normalized [0..1]: 0 = Day, 0.5 = Sunset, 1 = Moonlight Shinobi Night */
  t: number;
  phaseId: TimeOfDayPresetId;
  phaseLabel: string;
  clockLabel: string;
  bg: RgbTuple;
  fog: RgbTuple;
  fogDensity: number;
  keyColor: RgbTuple;
  keyIntensity: number;
  keyPosition: Vec3Tuple;
  shadowRadius: number;
  hemiSky: RgbTuple;
  hemiGround: RgbTuple;
  hemiIntensity: number;
  rimColor: RgbTuple;
  rimIntensity: number;
  rimPosition: Vec3Tuple;
  waterColor: RgbTuple;
  exposure: number;
  environmentIntensity: number;
  /** 0 in bright Day, ramps up smoothly through Sunset into Moonlight Night */
  emissiveNightBoost: number;
  /** Celestial disc (Sun during Day/Sunset, Full Moon during Shinobi Night) */
  celestialColor: RgbTuple;
  celestialHaloColor: RgbTuple;
  celestialOpacity: number;
  celestialScale: number;
  celestialPosition: Vec3Tuple;
  /** Storm sky dome & rain tints (used by Hidden Rain / Amegakure) */
  ameSkyTint: RgbTuple;
  ameDuskBlend: number;
  ameMistColor: RgbTuple;
  ameMistOpacity: number;
  rainColor: RgbTuple;
  /** Whether the HUD should adopt high-contrast dark surface styling */
  preferDarkHud: boolean;
}

interface LightingAnchor {
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  keyHex: number;
  keyIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimHex: number;
  rimIntensity: number;
  waterHex: number;
  exposure: number;
}

interface VillageTimeAnchors {
  day: LightingAnchor;
  sunset: LightingAnchor;
  night: LightingAnchor;
}

const KUMO_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0x7cb8e6,
    fogHex: 0xaad2ef,
    fogDensity: 0.0085,
    keyHex: 0xfff3d9,
    keyIntensity: 2.35,
    hemiSkyHex: 0x8bc9f5,
    hemiGroundHex: 0x8f7758,
    hemiIntensity: 1.05,
    rimHex: 0xc2e2ff,
    rimIntensity: 0.72,
    waterHex: 0x4b94b4,
    exposure: 1.08,
  },
  sunset: {
    bgHex: 0xd97448,
    fogHex: 0xe88b58,
    fogDensity: 0.0102,
    keyHex: 0xff9b52,
    keyIntensity: 2.15,
    hemiSkyHex: 0xf49d72,
    hemiGroundHex: 0x5c3638,
    hemiIntensity: 0.88,
    rimHex: 0xc47ab8,
    rimIntensity: 0.92,
    waterHex: 0x7d4c5c,
    exposure: 1.04,
  },
  night: {
    bgHex: 0x0f1a33,
    fogHex: 0x172747,
    fogDensity: 0.0114,
    keyHex: 0x9ec4ff,
    keyIntensity: 1.38,
    hemiSkyHex: 0x385587,
    hemiGroundHex: 0x181c2b,
    hemiIntensity: 0.74,
    rimHex: 0xffcc6e,
    rimIntensity: 0.86,
    waterHex: 0x1a3450,
    exposure: 1.0,
  },
};

const KIRI_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0x7d98a6,
    fogHex: 0x99b3c0,
    fogDensity: 0.0086,
    keyHex: 0xf7f5ec,
    keyIntensity: 2.25,
    hemiSkyHex: 0x9abbd0,
    hemiGroundHex: 0x2c3c3a,
    hemiIntensity: 0.88,
    rimHex: 0xb8dce8,
    rimIntensity: 0.86,
    waterHex: 0x1d4b5e,
    exposure: 1.04,
  },
  sunset: {
    bgHex: 0x9e6462,
    fogHex: 0xb87d72,
    fogDensity: 0.0098,
    keyHex: 0xffa66b,
    keyIntensity: 2.08,
    hemiSkyHex: 0xc98a82,
    hemiGroundHex: 0x2f2732,
    hemiIntensity: 0.8,
    rimHex: 0x7eaec0,
    rimIntensity: 0.94,
    waterHex: 0x353b4e,
    exposure: 1.02,
  },
  night: {
    bgHex: 0x0a1520,
    fogHex: 0x112333,
    fogDensity: 0.0112,
    keyHex: 0x9ad0eb,
    keyIntensity: 1.48,
    hemiSkyHex: 0x2f5570,
    hemiGroundHex: 0x121f22,
    hemiIntensity: 0.72,
    rimHex: 0x72d6cb,
    rimIntensity: 0.98,
    waterHex: 0x0e2836,
    exposure: 1.0,
  },
};

const IWA_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0x7aaed1,
    fogHex: 0xb0c4d4,
    fogDensity: 0.0072,
    keyHex: 0xfff2dc,
    keyIntensity: 2.34,
    hemiSkyHex: 0x9ac6e4,
    hemiGroundHex: 0x5c534a,
    hemiIntensity: 0.96,
    rimHex: 0xcbe2f2,
    rimIntensity: 0.74,
    waterHex: 0x456370,
    exposure: 1.08,
  },
  sunset: {
    bgHex: 0xcc6a42,
    fogHex: 0xde8252,
    fogDensity: 0.0094,
    keyHex: 0xff944d,
    keyIntensity: 2.12,
    hemiSkyHex: 0xea946b,
    hemiGroundHex: 0x4c2f29,
    hemiIntensity: 0.84,
    rimHex: 0xd47d64,
    rimIntensity: 0.88,
    waterHex: 0x6b4546,
    exposure: 1.04,
  },
  night: {
    bgHex: 0x13192b,
    fogHex: 0x1d243b,
    fogDensity: 0.0115,
    keyHex: 0x9cb8eb,
    keyIntensity: 1.36,
    hemiSkyHex: 0x415278,
    hemiGroundHex: 0x241d1c,
    hemiIntensity: 0.74,
    rimHex: 0xf09c5a,
    rimIntensity: 0.88,
    waterHex: 0x1c2b3a,
    exposure: 1.0,
  },
};

const SUNA_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0xd6b07c,
    fogHex: 0xe2c191,
    fogDensity: 0.0072,
    keyHex: 0xffecc4,
    keyIntensity: 2.12,
    hemiSkyHex: 0xebd0a4,
    hemiGroundHex: 0x7a502d,
    hemiIntensity: 0.94,
    rimHex: 0xffdea8,
    rimIntensity: 0.65,
    waterHex: 0xc99c63,
    exposure: 1.08,
  },
  sunset: {
    bgHex: 0xcf5d38,
    fogHex: 0xe37b4b,
    fogDensity: 0.0096,
    keyHex: 0xff8942,
    keyIntensity: 2.08,
    hemiSkyHex: 0xf2935e,
    hemiGroundHex: 0x5c2e22,
    hemiIntensity: 0.86,
    rimHex: 0xb86694,
    rimIntensity: 0.86,
    waterHex: 0x8f523a,
    exposure: 1.03,
  },
  night: {
    bgHex: 0x11162a,
    fogHex: 0x1b213b,
    fogDensity: 0.0114,
    keyHex: 0xaac2f5,
    keyIntensity: 1.38,
    hemiSkyHex: 0x465485,
    hemiGroundHex: 0x291e16,
    hemiIntensity: 0.74,
    rimHex: 0xf4a854,
    rimIntensity: 0.9,
    waterHex: 0x2f251d,
    exposure: 1.0,
  },
};

const KONOHA_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0x7aaed1,
    fogHex: 0xb0c4d4,
    fogDensity: 0.0072,
    keyHex: 0xfff2dc,
    keyIntensity: 2.32,
    hemiSkyHex: 0x9ac6e4,
    hemiGroundHex: 0x5c534a,
    hemiIntensity: 0.96,
    rimHex: 0xcbe2f2,
    rimIntensity: 0.74,
    waterHex: 0x3b5d6b,
    exposure: 1.08,
  },
  sunset: {
    bgHex: 0xd97145,
    fogHex: 0xe88a58,
    fogDensity: 0.0095,
    keyHex: 0xff984f,
    keyIntensity: 2.14,
    hemiSkyHex: 0xf29968,
    hemiGroundHex: 0x51342c,
    hemiIntensity: 0.86,
    rimHex: 0xb876a8,
    rimIntensity: 0.9,
    waterHex: 0x6b4752,
    exposure: 1.04,
  },
  night: {
    bgHex: 0x0e192e,
    fogHex: 0x162542,
    fogDensity: 0.0112,
    keyHex: 0xa2c4f8,
    keyIntensity: 1.38,
    hemiSkyHex: 0x3c5b87,
    hemiGroundHex: 0x1b281f,
    hemiIntensity: 0.74,
    rimHex: 0xffc468,
    rimIntensity: 0.88,
    waterHex: 0x1a384e,
    exposure: 1.0,
  },
};

const AME_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0x3b4859,
    fogHex: 0x475568,
    fogDensity: 0.0088,
    keyHex: 0xd8e2f2,
    keyIntensity: 1.92,
    hemiSkyHex: 0x8498b0,
    hemiGroundHex: 0x1b222e,
    hemiIntensity: 0.96,
    rimHex: 0x98b9de,
    rimIntensity: 0.88,
    waterHex: 0x131e2c,
    exposure: 1.04,
  },
  sunset: {
    bgHex: 0x4d2a5c,
    fogHex: 0x824964,
    fogDensity: 0.0094,
    keyHex: 0xff9ca6,
    keyIntensity: 1.82,
    hemiSkyHex: 0x8b64be,
    hemiGroundHex: 0x1a152c,
    hemiIntensity: 0.92,
    rimHex: 0xb28af0,
    rimIntensity: 1.14,
    waterHex: 0x1b1534,
    exposure: 1.04,
  },
  night: {
    bgHex: 0x121029,
    fogHex: 0x1b1840,
    fogDensity: 0.0104,
    keyHex: 0x9ab8f0,
    keyIntensity: 1.48,
    hemiSkyHex: 0x4d4585,
    hemiGroundHex: 0x121624,
    hemiIntensity: 0.86,
    rimHex: 0xa47ee8,
    rimIntensity: 1.16,
    waterHex: 0x0e1326,
    exposure: 1.02,
  },
};

const MANGA_ANCHORS: VillageTimeAnchors = {
  day: {
    bgHex: 0xe6e8ec,
    fogHex: 0xedeff2,
    fogDensity: 0.0074,
    keyHex: 0xffffff,
    keyIntensity: 2.2,
    hemiSkyHex: 0xffffff,
    hemiGroundHex: 0x77797e,
    hemiIntensity: 0.95,
    rimHex: 0xffffff,
    rimIntensity: 0.55,
    waterHex: 0xc4c8ce,
    exposure: 1.08,
  },
  sunset: {
    bgHex: 0xc8cbd2,
    fogHex: 0xd2d5dc,
    fogDensity: 0.0086,
    keyHex: 0xf6f6f8,
    keyIntensity: 2.0,
    hemiSkyHex: 0xe0e2e8,
    hemiGroundHex: 0x5c5e64,
    hemiIntensity: 0.84,
    rimHex: 0xf0f2f6,
    rimIntensity: 0.7,
    waterHex: 0xa5a9b2,
    exposure: 1.03,
  },
  night: {
    bgHex: 0x9aa0ac,
    fogHex: 0xa6acb8,
    fogDensity: 0.0098,
    keyHex: 0xe8edf6,
    keyIntensity: 1.65,
    hemiSkyHex: 0xc6ccd8,
    hemiGroundHex: 0x454850,
    hemiIntensity: 0.74,
    rimHex: 0xffffff,
    rimIntensity: 0.82,
    waterHex: 0x7e838e,
    exposure: 0.98,
  },
};

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export function hexToRgb(hex: number): RgbTuple {
  return {
    r: ((hex >> 16) & 255) / 255,
    g: ((hex >> 8) & 255) / 255,
    b: (hex & 255) / 255,
  };
}

export function lerpRgb(a: RgbTuple, b: RgbTuple, t: number): RgbTuple {
  const k = clamp01(t);
  return {
    r: lerp(a.r, b.r, k),
    g: lerp(a.g, b.g, k),
    b: lerp(a.b, b.b, k),
  };
}

export function rgbToCssHex(c: RgbTuple): string {
  const toHex = (n: number) =>
    Math.round(clamp01(n) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`;
}

function getVillageAnchors(village: VillageId, inkStyle: InkStyleId): VillageTimeAnchors {
  if (inkStyle === 'mangaBW') return MANGA_ANCHORS;
  if (village === 'hiddenLeaf' || village === 'shinobiWilds' || village === 'shinobiArsenal') {
    return KONOHA_ANCHORS;
  }
  if (village === 'hiddenSand') return SUNA_ANCHORS;
  if (village === 'hiddenStone') return IWA_ANCHORS;
  if (village === 'hiddenMist') return KIRI_ANCHORS;
  if (village === 'hiddenRain') return AME_ANCHORS;
  return KUMO_ANCHORS;
}

/**
 * Formats normalized time [0..1] into a 24h shinobi clock readout:
 * 0.00 -> 12:00 (High Noon), 0.50 -> 18:15 (Sunset), 1.00 -> 23:30 (Moonlight Shinobi Night).
 */
export function formatTimeOfDayClock(t: number): string {
  const c = clamp01(t);
  // 12.00h -> 18.25h -> 23.50h
  const hoursFloat =
    c <= 0.5 ? lerp(12.0, 18.25, c / 0.5) : lerp(18.25, 23.5, (c - 0.5) / 0.5);
  const hours = Math.floor(hoursFloat) % 24;
  const minutes = Math.round((hoursFloat - Math.floor(hoursFloat)) * 60) % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function getTimeOfDayPhaseInfo(t: number): {
  phaseId: TimeOfDayPresetId;
  phaseLabel: string;
} {
  const c = clamp01(t);
  if (c < 0.22) return { phaseId: 'day', phaseLabel: 'Day' };
  if (c < 0.38) return { phaseId: 'day', phaseLabel: 'Golden Hour' };
  if (c < 0.65) return { phaseId: 'sunset', phaseLabel: 'Sunset' };
  if (c < 0.82) return { phaseId: 'night', phaseLabel: 'Dusk Twilight' };
  return { phaseId: 'night', phaseLabel: 'Shinobi Night' };
}

/**
 * Computes the directional sun/moon position on a sky dome of radius `orbitRadius`.
 * - t = 0.0 (Day): high midday sun casting crisp ground shadows
 * - t = 0.5 (Sunset): low grazing western horizon sun casting long dramatic shadows
 * - t = 1.0 (Moonlight Shinobi Night): elevated eastern/moonlit arc casting crisp cool shadows
 */
export function computeDirectionalLightArc(t: number, orbitRadius = 84): Vec3Tuple {
  const c = clamp01(t);
  if (c <= 0.5) {
    // Sun arcs from high afternoon (+40° azimuth, 52° elevation) down toward western sunset (+134° azimuth, 16° elevation)
    const u = smoothstep(c / 0.5);
    const elevation = lerp(0.91, 0.28, u); // 52° -> 16°
    const azimuth = lerp(0.7, 2.34, u); // +40° -> +134°
    const horiz = Math.cos(elevation) * orbitRadius;
    return {
      x: Math.cos(azimuth) * horiz,
      y: Math.sin(elevation) * orbitRadius,
      z: Math.sin(azimuth) * horiz,
    };
  }
  // Sunset transitions smoothly across twilight into the rising full moon on the opposite northern/eastern shinobi arc
  const u = smoothstep((c - 0.5) / 0.5);
  const elevation = lerp(0.28, 0.77, u); // 16° -> 44°
  const azimuth = lerp(2.34, 3.88, u); // sweeps into opposite moonlit quadrant
  const horiz = Math.cos(elevation) * orbitRadius;
  return {
    x: Math.cos(azimuth) * horiz,
    y: Math.sin(elevation) * orbitRadius,
    z: Math.sin(azimuth) * horiz,
  };
}

export function evaluateTimeOfDayLighting(
  village: VillageId,
  inkStyle: InkStyleId,
  rawTimeOfDay: number,
): EvaluatedTimeOfDayLighting {
  const t = clamp01(rawTimeOfDay);
  const anchors = getVillageAnchors(village, inkStyle);

  // Subtle coolness bias if Storm Dusk (moonlit) ink style is paired with earlier times
  const effectiveT = inkStyle === 'moonlit' ? Math.max(t, 0.72) : t;
  const isFirstHalf = effectiveT <= 0.5;
  const segT = smoothstep(isFirstHalf ? effectiveT / 0.5 : (effectiveT - 0.5) / 0.5);
  const from = isFirstHalf ? anchors.day : anchors.sunset;
  const to = isFirstHalf ? anchors.sunset : anchors.night;

  const bg = lerpRgb(hexToRgb(from.bgHex), hexToRgb(to.bgHex), segT);
  const fog = lerpRgb(hexToRgb(from.fogHex), hexToRgb(to.fogHex), segT);
  const fogDensity = lerp(from.fogDensity, to.fogDensity, segT) / 1.45;

  const keyColor = lerpRgb(hexToRgb(from.keyHex), hexToRgb(to.keyHex), segT);
  const keyIntensity = lerp(from.keyIntensity, to.keyIntensity, segT);
  const keyPosition = computeDirectionalLightArc(t, 84);

  const hemiSky = lerpRgb(hexToRgb(from.hemiSkyHex), hexToRgb(to.hemiSkyHex), segT);
  const hemiGround = lerpRgb(hexToRgb(from.hemiGroundHex), hexToRgb(to.hemiGroundHex), segT);
  const hemiIntensity = lerp(from.hemiIntensity, to.hemiIntensity, segT);

  const rimColor = lerpRgb(hexToRgb(from.rimHex), hexToRgb(to.rimHex), segT);
  const rimIntensity = lerp(from.rimIntensity, to.rimIntensity, segT);
  // Keep rim light roughly opposing the active key light on the horizontal plane
  const rimPosition: Vec3Tuple = {
    x: -keyPosition.x * 0.72,
    y: lerp(34, 28, t),
    z: -keyPosition.z * 0.72,
  };

  const waterColor = lerpRgb(hexToRgb(from.waterHex), hexToRgb(to.waterHex), segT);
  const exposure = lerp(from.exposure, to.exposure, segT);
  const environmentIntensity =
    inkStyle === 'mangaBW'
      ? isFirstHalf
        ? lerp(0.85, 0.72, segT)
        : lerp(0.72, 0.56, segT)
      : isFirstHalf
        ? lerp(0.85, 0.42, segT)
        : lerp(0.42, 0.15, segT);

  // Slightly softer shadow blur at sunset & moonlit night
  const shadowRadius = isFirstHalf ? lerp(2.0, 3.2, segT) : lerp(3.2, 3.8, segT);

  // Village lanterns & windows smoothly ignite as sunset deepens into shinobi night
  const emissiveNightBoost =
    inkStyle === 'mangaBW'
      ? 0
      : isFirstHalf
        ? lerp(0, 0.52, smoothstep(effectiveT / 0.5))
        : lerp(0.52, 1.35, smoothstep((effectiveT - 0.5) / 0.5));

  // Celestial orb (Sun -> oversized orange Sunset disc -> glowing silver Shinobi Moon)
  const sunDayRgb = hexToRgb(0xfff7dc);
  const sunSunsetRgb = hexToRgb(0xff7d3b);
  const moonNightRgb = hexToRgb(0xdbeaff);
  const haloDayRgb = hexToRgb(0xffe9b5);
  const haloSunsetRgb = hexToRgb(0xff5a2c);
  const haloMoonRgb = hexToRgb(0x6fa2f5);

  const celestialColor = isFirstHalf
    ? lerpRgb(sunDayRgb, sunSunsetRgb, segT)
    : lerpRgb(sunSunsetRgb, moonNightRgb, segT);
  const celestialHaloColor = isFirstHalf
    ? lerpRgb(haloDayRgb, haloSunsetRgb, segT)
    : lerpRgb(haloSunsetRgb, haloMoonRgb, segT);
  // Subtle fade dip right during the twilight handoff (~0.66) so sun -> moon transition feels seamless
  const twilightDip = Math.exp(-Math.pow((t - 0.68) / 0.09, 2));
  const celestialOpacity = inkStyle === 'mangaBW' ? 0 : Math.max(0.28, 0.96 - twilightDip * 0.55);
  const celestialScale = isFirstHalf ? lerp(1.0, 1.55, segT) : lerp(1.55, 1.35, segT);
  const celestialDirScale = 2.45;
  const celestialPosition: Vec3Tuple = {
    x: keyPosition.x * celestialDirScale,
    y: Math.max(24, keyPosition.y * celestialDirScale),
    z: keyPosition.z * celestialDirScale,
  };

  // Hidden Rain storm sky & mist tinting (steel-blue Day -> royal purple-violet Dusk -> midnight indigo)
  const ameDayTint = hexToRgb(0xffffff);
  const ameSunsetTint = hexToRgb(0xd2bcf2);
  const ameNightTint = hexToRgb(0xb2bce8);
  const ameSkyTint = isFirstHalf
    ? lerpRgb(ameDayTint, ameSunsetTint, segT)
    : lerpRgb(ameSunsetTint, ameNightTint, segT);
  const ameDuskBlend = clamp01((effectiveT - 0.12) / 0.36);
  const ameMistColor = isFirstHalf
    ? lerpRgb(hexToRgb(0x6c7c90), hexToRgb(0x694d9e), segT)
    : lerpRgb(hexToRgb(0x694d9e), hexToRgb(0x3c346e), segT);
  const ameMistOpacity =
    inkStyle === 'mangaBW' ? 0 : isFirstHalf ? lerp(0.38, 0.4, segT) : lerp(0.4, 0.34, segT);
  const rainColor =
    inkStyle === 'mangaBW'
      ? hexToRgb(0x262930)
      : isFirstHalf
        ? lerpRgb(hexToRgb(0xd0e2f6), hexToRgb(0xd9ccf7), segT)
        : lerpRgb(hexToRgb(0xd9ccf7), hexToRgb(0xa9c3f0), segT);

  const { phaseId, phaseLabel } = getTimeOfDayPhaseInfo(t);
  const clockLabel = formatTimeOfDayClock(t);

  return {
    t,
    phaseId,
    phaseLabel,
    clockLabel,
    bg,
    fog,
    fogDensity,
    keyColor,
    keyIntensity,
    keyPosition,
    shadowRadius,
    hemiSky,
    hemiGround,
    hemiIntensity,
    rimColor,
    rimIntensity,
    rimPosition,
    waterColor,
    exposure,
    environmentIntensity,
    emissiveNightBoost,
    celestialColor,
    celestialHaloColor,
    celestialOpacity,
    celestialScale,
    celestialPosition,
    ameSkyTint,
    ameDuskBlend,
    ameMistColor,
    ameMistOpacity,
    rainColor,
    preferDarkHud: inkStyle === 'moonlit' || t >= 0.72,
  };
}
