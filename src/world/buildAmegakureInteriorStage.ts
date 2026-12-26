import * as THREE from 'three';
import { buildAmegakureInteriorDetails } from './buildAmegakureInteriorDetails';
import { buildAmegakureInteriorCharacters } from './buildAmegakureInteriorCharacters';
import type { InteriorDetailHotspot } from './amegakureVenueInteriors';

export type AmeInteriorThemeId =
  | 'pain-citadel-sanctum'
  | 'konan-origami-sanctum'
  | 'rain-academy'
  | 'rain-combat-dojo'
  | 'rain-garrison-barracks'
  | 'pipe-tower-quarters'
  | 'canal-tenement-flat'
  | 'steam-boiler-bathhouse';

export interface AmeInteriorLightingProfile {
  warmColor: number;
  warmIntensityDay: number;
  warmIntensityNight: number;
  coolColor: number;
  coolIntensityDay: number;
  coolIntensityNight: number;
  accentColor: number;
  accentIntensity: number;
  accentPos: [number, number, number];
}

export const AME_INTERIOR_LIGHTING_PROFILES: Record<AmeInteriorThemeId, AmeInteriorLightingProfile> = {
  'pain-citadel-sanctum': {
    warmColor: 0xff9b6a,
    warmIntensityDay: 1.55,
    warmIntensityNight: 3.1,
    coolColor: 0x7cb8ff,
    coolIntensityDay: 0.72,
    coolIntensityNight: 0.55,
    accentColor: 0x38e8ff,
    accentIntensity: 2.35,
    accentPos: [0.2, 2.45, 1.95],
  },
  'konan-origami-sanctum': {
    warmColor: 0xfff0d4,
    warmIntensityDay: 1.45,
    warmIntensityNight: 2.65,
    coolColor: 0xaad8ff,
    coolIntensityDay: 0.95,
    coolIntensityNight: 0.85,
    accentColor: 0xdbeeff,
    accentIntensity: 2.1,
    accentPos: [0, 3.3, -4.15],
  },
  'rain-academy': {
    warmColor: 0xffe0a8,
    warmIntensityDay: 1.6,
    warmIntensityNight: 2.95,
    coolColor: 0x8bc9ee,
    coolIntensityDay: 0.8,
    coolIntensityNight: 0.55,
    accentColor: 0x6ce8ff,
    accentIntensity: 1.65,
    accentPos: [-2.35, 2.55, -3.55],
  },
  'rain-combat-dojo': {
    warmColor: 0xffba78,
    warmIntensityDay: 1.65,
    warmIntensityNight: 3.0,
    coolColor: 0x82bfe8,
    coolIntensityDay: 0.75,
    coolIntensityNight: 0.52,
    accentColor: 0xff8a47,
    accentIntensity: 1.85,
    accentPos: [0, 2.25, -4.1],
  },
  'rain-garrison-barracks': {
    warmColor: 0xffd496,
    warmIntensityDay: 1.5,
    warmIntensityNight: 2.85,
    coolColor: 0x86c5e8,
    coolIntensityDay: 0.76,
    coolIntensityNight: 0.55,
    accentColor: 0x45e4ff,
    accentIntensity: 1.8,
    accentPos: [1.55, 2.35, 0.35],
  },
  'pipe-tower-quarters': {
    warmColor: 0xffc682,
    warmIntensityDay: 1.6,
    warmIntensityNight: 3.15,
    coolColor: 0x7cb8e8,
    coolIntensityDay: 0.72,
    coolIntensityNight: 0.5,
    accentColor: 0xff8c42,
    accentIntensity: 2.0,
    accentPos: [-4.15, 1.25, -3.2],
  },
  'canal-tenement-flat': {
    warmColor: 0xffcb88,
    warmIntensityDay: 1.55,
    warmIntensityNight: 3.05,
    coolColor: 0x82c0ea,
    coolIntensityDay: 0.78,
    coolIntensityNight: 0.52,
    accentColor: 0xff6b52,
    accentIntensity: 1.9,
    accentPos: [-8.45, 2.8, -1.6],
  },
  'steam-boiler-bathhouse': {
    warmColor: 0xffb86c,
    warmIntensityDay: 1.65,
    warmIntensityNight: 3.2,
    coolColor: 0x70d4e0,
    coolIntensityDay: 0.85,
    coolIntensityNight: 0.72,
    accentColor: 0x48e0e8,
    accentIntensity: 2.25,
    accentPos: [-1.35, 1.95, -0.35],
  },
};

export interface AmegakureInteriorStageHandle {
  group: THREE.Group;
  accentLight: THREE.PointLight;
  hotspotHitTargets: THREE.Object3D[];
  setActiveHotspot: (hotspotId: string | null) => void;
  update: (elapsedSec: number) => void;
  setAtmosphere: (nightFactor: number, duskBlend: number) => void;
  dispose: () => void;
}

function makeSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeSoftMistTexture(r: number, g: number, b: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, `rgba(${r},${g},${b},0.62)`);
  grad.addColorStop(0.45, `rgba(${r},${g},${b},0.24)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Silky vertical-faded volumetric light-beam texture (zero sharp cone edges!) */
function makeSoftLightBeamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(255, 245, 224, 0.56)');
  grad.addColorStop(0.28, 'rgba(255, 238, 206, 0.24)');
  grad.addColorStop(0.68, 'rgba(255, 232, 194, 0.06)');
  grad.addColorStop(1.0, 'rgba(255, 232, 194, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft warm radial floor-pool light decal texture beneath hanging lamps */
function makeFloorLightPoolTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, 'rgba(255, 232, 185, 0.42)');
  grad.addColorStop(0.45, 'rgba(255, 218, 158, 0.16)');
  grad.addColorStop(1.0, 'rgba(255, 218, 158, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural scrolling rain-streaked glass texture for interior windows */
function makeRainWindowTexture(tintHex: string, glowHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, tintHex);
  grad.addColorStop(0.55, glowHex);
  grad.addColorStop(1, tintHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Subtle horizontal blind / mullion bars
  ctx.fillStyle = 'rgba(20, 28, 42, 0.28)';
  for (let y = 32; y < 256; y += 64) {
    ctx.fillRect(0, y, 128, 4);
  }
  ctx.fillRect(62, 0, 4, 256);

  // Diagonal shimmering rain streaks sliding down the pane
  const rand = makeSeededRandom(4409);
  for (let i = 0; i < 65; i++) {
    const x = rand() * 128;
    const y = rand() * 256;
    const len = 14 + rand() * 34;
    ctx.strokeStyle = `rgba(225, 245, 255, ${(0.22 + rand() * 0.42).toFixed(2)})`;
    ctx.lineWidth = 1 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp procedural Water-Style & Rain-Tactics chalkboard texture for the Academy */
function makeAcademyChalkboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#141e29';
  ctx.fillRect(0, 0, 512, 160);

  // Faint slate grid
  ctx.strokeStyle = 'rgba(130, 185, 215, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.lineTo(x, 152);
    ctx.stroke();
  }
  for (let y = 24; y < 160; y += 24) {
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.lineTo(504, y);
    ctx.stroke();
  }

  // Left: Amegakure 4-slash crest & Suiton title
  ctx.strokeStyle = '#d8f1ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 22, 76, 56);
  for (let s = 0; s < 4; s++) {
    ctx.beginPath();
    ctx.moveTo(34 + s * 16, 34);
    ctx.lineTo(34 + s * 16, 66);
    ctx.stroke();
  }
  ctx.fillStyle = '#7ce8ff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('雨隠れ · RAIN TACTICS', 112, 36);
  ctx.fillStyle = '#dcebf5';
  ctx.font = '12px monospace';
  ctx.fillText('SUITON · UKOJIZAI SENSING', 112, 56);
  ctx.fillText('SENBON TRAJECTORY & DEFLECTION', 112, 74);

  // Bottom left: Chakra pressure wave diagram
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 22; x <= 268; x += 6) {
    const y = 118 + Math.sin((x - 22) * 0.065) * 18;
    if (x === 22) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Right: Amegakure spire infiltration elevation diagram
  ctx.strokeStyle = '#ffd584';
  ctx.lineWidth = 2;
  ctx.strokeRect(318, 84, 34, 56);
  ctx.strokeRect(366, 46, 44, 94);
  ctx.strokeRect(424, 68, 36, 72);
  // Spire needles
  ctx.beginPath();
  ctx.moveTo(388, 46);
  ctx.lineTo(388, 18);
  ctx.moveTo(335, 84);
  ctx.lineTo(335, 58);
  ctx.moveTo(442, 68);
  ctx.lineTo(442, 42);
  ctx.stroke();

  // Dashed chakra radar arc over center spire
  ctx.strokeStyle = '#60e6ff';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(388, 30, 32, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp procedural glowing Ukojizai Rain-Sensing Sector Map for Barracks table & wall */
function makeTacticalSectorMapTexture(isWallBoard: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = isWallBoard ? '#111a26' : '#0b2230';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle radar coordinate grid
  ctx.strokeStyle = 'rgba(65, 210, 245, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Stylized Amegakure central canal & concentric sensing rings
  ctx.fillStyle = 'rgba(40, 175, 220, 0.26)';
  ctx.fillRect(236, 0, 40, 256);
  ctx.fillRect(0, 148, 512, 26);

  ctx.strokeStyle = 'rgba(85, 232, 255, 0.65)';
  ctx.lineWidth = 2;
  for (const r of [42, 82, 118]) {
    ctx.beginPath();
    ctx.arc(256, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sector patrol markers (amber & crimson alert pings)
  const pings: Array<[number, number, string]> = [
    [256, 76, '#ff4d6d'],
    [152, 114, '#ffb74d'],
    [364, 108, '#ffb74d'],
    [392, 188, '#ff4d6d'],
    [138, 184, '#4ef2ff'],
  ];
  for (const [px, py, col] of pings) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 13, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#9ef4ff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(isWallBoard ? 'SECTOR PATROL DISPATCH · 雨忍監視網' : 'UKOJIZAI RAIN GRID', 16, 26);
  ctx.fillStyle = '#ffd080';
  ctx.font = '12px monospace';
  ctx.fillText('CITADEL · LOCK 04 · SOUTH LAKE', 16, 240);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp neon ramen kanji sign texture for the Canal Tenement bar */
function makeNeonSignTexture(text: string, bg: string, border: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 72;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 72);
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, 246, 62);
  ctx.fillStyle = fg;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural shimmering water caustic ripple texture for the Bathhouse soaking pool */
function makeBathCausticTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1f8a99';
  ctx.fillRect(0, 0, 256, 256);

  const rand = makeSeededRandom(8842);
  for (let i = 0; i < 42; i++) {
    const cx = rand() * 256;
    const cy = rand() * 256;
    const rx = 18 + rand() * 34;
    const ry = 10 + rand() * 22;
    ctx.strokeStyle = `rgba(170, 250, 255, ${(0.14 + rand() * 0.24).toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the immersive Rain-Village atmospheric stage & venue-specific hero FX
 * surrounding an enterable Amegakure interior diorama:
 * - Authentic tiered Amegakure pipe-organ needle towers, external conduits, vertical kanji neon signs & mist abyss
 * - Riveted architectural steel I-beam undercarriage & copper sub-floor conduits around the room dais
 * - Hollow-ring falling diagonal exterior rain (strictly outside the dry room!)
 * - Industrial steel hanging pendant lamps with glowing warm bulbs & soft light cones
 * - Bespoke animated hero storytelling FX inside EVERY ONE of the 8 Amegakure interiors!
 */
export function buildAmegakureInteriorStage(
  venueId: string,
  floorCenter: THREE.Vector3,
  floorSize: THREE.Vector3,
  hotspots: InteriorDetailHotspot[] = [],
): AmegakureInteriorStageHandle {
  const themeId = (
    venueId in AME_INTERIOR_LIGHTING_PROFILES ? venueId : 'pain-citadel-sanctum'
  ) as AmeInteriorThemeId;
  const profile = AME_INTERIOR_LIGHTING_PROFILES[themeId];
  const rand = makeSeededRandom(
    venueId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17),
  );

  const group = new THREE.Group();
  group.name = `Amegakure_Interior_Stage_${themeId}`;
  group.userData.isStageProp = true;

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposableTexs.push(t);
    return t;
  };

  const animHooks: Array<(t: number) => void> = [];

  // -------------------------------------------------------------------------
  // 1. Authentic Tiered Amegakure Pipe-Organ Skyscraper Panorama + Misty Abyss
  // -------------------------------------------------------------------------
  const skylineGroup = new THREE.Group();
  skylineGroup.position.set(floorCenter.x, -7.5, floorCenter.z);
  skylineGroup.userData.isStageProp = true;
  group.add(skylineGroup);

  const towerDarkMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x1a2333, transparent: true, opacity: 0.8 }),
  );
  const towerTierMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x243042, transparent: true, opacity: 0.74 }),
  );
  const towerPipeMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x354d58, transparent: true, opacity: 0.7 }),
  );
  const winGlowWarmMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffdf96, transparent: true, opacity: 0.85 }),
  );
  const winGlowCyanMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x76e8ff, transparent: true, opacity: 0.76 }),
  );
  const signCrimsonMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xff465a, transparent: true, opacity: 0.85 }),
  );
  const signAmberMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.85 }),
  );
  const beaconMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xff2a48, transparent: true, opacity: 0.92 }),
  );

  const towerGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const spireGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.34, 1, 6));
  const pipeGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 1, 6));
  const crossArmGeo = trackGeo(new THREE.BoxGeometry(1.9, 0.1, 0.1));
  const winGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.56, 0.14));
  const neonSignGeo = trackGeo(new THREE.BoxGeometry(0.55, 2.35, 0.18));
  const beaconGeo = trackGeo(new THREE.SphereGeometry(0.26, 8, 6));

  const towerCount = 38;
  for (let i = 0; i < towerCount; i++) {
    const ang = (i / towerCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const radius = 33 + rand() * 16;
    const tx = Math.cos(ang) * radius;
    const tz = Math.sin(ang) * radius;
    const w = 2.8 + rand() * 3.6;
    const d = 2.8 + rand() * 3.6;
    const h = 16 + rand() * 26;

    const inX = -Math.cos(ang);
    const inZ = -Math.sin(ang);
    const tanX = -inZ;
    const tanZ = inX;

    // Lower concrete tower shaft
    const body = new THREE.Mesh(towerGeo, towerDarkMat);
    body.scale.set(w, h, d);
    body.position.set(tx, h * 0.5 - 4.5, tz);
    body.rotation.y = -ang;
    body.userData.isStageProp = true;
    skylineGroup.add(body);

    // Stepped upper crown tier
    const upperH = 4 + rand() * 6;
    const upper = new THREE.Mesh(towerGeo, towerTierMat);
    upper.scale.set(w * 0.68, upperH, d * 0.68);
    upper.position.set(tx, h - 4.5 + upperH * 0.5, tz);
    upper.rotation.y = -ang;
    upper.userData.isStageProp = true;
    skylineGroup.add(upper);

    // External Amegakure pipe-organ risers along the inward-facing facade
    for (const side of [-0.34, 0.34]) {
      const pipeH = h * (0.72 + rand() * 0.26);
      const pipe = new THREE.Mesh(pipeGeo, towerPipeMat);
      pipe.scale.set(1, pipeH, 1);
      pipe.position.set(
        tx + inX * (w * 0.54) + tanX * (w * side),
        pipeH * 0.5 - 4.5,
        tz + inZ * (d * 0.54) + tanZ * (d * side),
      );
      pipe.userData.isStageProp = true;
      skylineGroup.add(pipe);
    }

    // Tapered industrial pipe needle crown + cross-arm radio mast
    const spireH = 6 + rand() * 10;
    const spireTopY = h - 4.5 + upperH + spireH;
    const spire = new THREE.Mesh(spireGeo, towerPipeMat);
    spire.scale.set(1, spireH, 1);
    spire.position.set(tx, h - 4.5 + upperH + spireH * 0.5, tz);
    spire.userData.isStageProp = true;
    skylineGroup.add(spire);

    if (i % 2 === 0) {
      const arm = new THREE.Mesh(crossArmGeo, towerPipeMat);
      arm.position.set(tx, spireTopY - 2.1, tz);
      arm.rotation.y = -ang;
      arm.userData.isStageProp = true;
      skylineGroup.add(arm);
    }

    // Pinpoint crimson aircraft beacon on taller spires
    if (h > 25 && i % 2 === 0) {
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(tx, spireTopY + 0.25, tz);
      b.userData.isStageProp = true;
      skylineGroup.add(b);
    }

    // Glowing vertical Japanese neon billboard strips on select towers
    if (i % 3 === 1) {
      const signY = 6 + rand() * Math.max(4, h - 14);
      const sign = new THREE.Mesh(
        neonSignGeo,
        i % 6 === 1 ? signCrimsonMat : signAmberMat,
      );
      sign.position.set(
        tx + inX * (w * 0.56) + tanX * (w * 0.36),
        signY,
        tz + inZ * (d * 0.56) + tanZ * (d * 0.36),
      );
      sign.rotation.y = -ang + Math.PI * 0.5;
      sign.userData.isStageProp = true;
      skylineGroup.add(sign);
    }

    // Multi-tone warm & cyan lit tower windows facing inward toward the interior diorama
    const winRows = 3 + Math.floor(rand() * 4);
    for (let r = 0; r < winRows; r++) {
      const wy = 4.2 + r * 3.1 + rand() * 1.1;
      if (wy >= h - 5.5) continue;
      const lateral = (rand() - 0.5) * w * 0.42;
      const win = new THREE.Mesh(winGeo, (i + r) % 4 === 0 ? winGlowCyanMat : winGlowWarmMat);
      win.position.set(
        tx + inX * (w * 0.53) + tanX * lateral,
        wy,
        tz + inZ * (d * 0.53) + tanZ * lateral,
      );
      win.rotation.y = -ang + Math.PI * 0.5;
      win.userData.isStageProp = true;
      skylineGroup.add(win);
    }
  }

  // Low-lying rain-cloud mist layer beneath the cutaway diorama (hides flat abyss!)
  const cloudMistTex = trackTex(makeSoftMistTexture(110, 148, 178));
  const cloudPlaneGeo = trackGeo(new THREE.PlaneGeometry(92, 92));
  cloudPlaneGeo.rotateX(-Math.PI * 0.5);
  const cloudPlaneMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: cloudMistTex,
      color: 0x5d82a3,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  const cloudPlane = new THREE.Mesh(cloudPlaneGeo, cloudPlaneMat);
  cloudPlane.position.set(floorCenter.x, -2.4, floorCenter.z);
  cloudPlane.userData.isStageProp = true;
  group.add(cloudPlane);

  // -------------------------------------------------------------------------
  // 1B. Architectural Steel Undercarriage & Sub-Slab Copper Conduits under Dais
  // -------------------------------------------------------------------------
  const underGroup = new THREE.Group();
  underGroup.position.set(floorCenter.x, -0.52, floorCenter.z);
  underGroup.userData.isStageProp = true;
  group.add(underGroup);

  const girderMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.52, metalness: 0.74 }),
  );
  const subPipeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c4f38, roughness: 0.46, metalness: 0.62 }),
  );
  const cornerGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: profile.accentColor, transparent: true, opacity: 0.65 }),
  );

  const spanX = floorSize.x + 1.0;
  const spanZ = floorSize.z + 1.0;
  const beamXGeo = trackGeo(new THREE.BoxGeometry(spanX, 0.24, 0.28));
  const beamZGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.24, spanZ));
  const subPipeXGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.09, spanX - 0.6, 8));
  subPipeXGeo.rotateZ(Math.PI * 0.5);
  const cornerAccentGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.07, 0.07));

  for (const zSign of [-1, 1]) {
    const bx = new THREE.Mesh(beamXGeo, girderMat);
    bx.position.set(0, 0, zSign * (spanZ * 0.5 - 0.24));
    bx.userData.isStageProp = true;
    underGroup.add(bx);

    const sp = new THREE.Mesh(subPipeXGeo, subPipeMat);
    sp.position.set(0, -0.18, zSign * (spanZ * 0.5 - 0.52));
    sp.userData.isStageProp = true;
    underGroup.add(sp);
  }
  for (const xSign of [-1, 1]) {
    const bz = new THREE.Mesh(beamZGeo, girderMat);
    bz.position.set(xSign * (spanX * 0.5 - 0.24), 0, 0);
    bz.userData.isStageProp = true;
    underGroup.add(bz);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const strip = new THREE.Mesh(cornerAccentGeo, cornerGlowMat);
      strip.position.set(sx * (spanX * 0.5 - 0.72), 0.14, sz * (spanZ * 0.5 - 0.06));
      strip.userData.isStageProp = true;
      underGroup.add(strip);
    }
  }

  // -------------------------------------------------------------------------
  // 2. Hollow-Ring Exterior Falling Diagonal Rain Curtain (strictly outside room!)
  // -------------------------------------------------------------------------
  const rainCount = 360;
  const rainHeight = 28;
  const minClearR = Math.max(floorSize.x, floorSize.z) * 0.62 + 3.2;
  const rainSeeds = new Float32Array(rainCount * 4);
  const rainPos = new Float32Array(rainCount * 2 * 3);

  for (let i = 0; i < rainCount; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = minClearR + rand() * 16;
    const rx = floorCenter.x + Math.cos(ang) * rad;
    const rz = floorCenter.z + Math.sin(ang) * rad;
    const ry = rand() * rainHeight - 5;
    const len = 1.45 + rand() * 1.65;
    rainSeeds[i * 4 + 0] = rx;
    rainSeeds[i * 4 + 1] = ry;
    rainSeeds[i * 4 + 2] = rz;
    rainSeeds[i * 4 + 3] = len;

    rainPos[i * 6 + 0] = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.24;
    rainPos[i * 6 + 4] = ry + len;
    rainPos[i * 6 + 5] = rz - 0.1;
  }

  const rainGeo = trackGeo(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0xcbe0f7,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.userData.isStageProp = true;
  group.add(rainLines);

  // -------------------------------------------------------------------------
  // 3. Industrial Steel Pendant Lamps on Cantilevered Wall Trusses + Soft Gradient Beams & Floor Pools
  // -------------------------------------------------------------------------
  interface PendantSpec {
    pos: [number, number, number];
    anchorWall: 'rear' | 'left' | 'annexArch';
    wallCoord: number;
    floorY: number;
  }

  const pendantSpecs: PendantSpec[] =
    themeId === 'canal-tenement-flat'
      ? [
          { pos: [-7.6, 3.72, 0.55], anchorWall: 'rear', wallCoord: -2.42, floorY: 0.46 },
          { pos: [4.18, 3.42, 0.35], anchorWall: 'rear', wallCoord: -1.98, floorY: 0.39 },
        ]
      : themeId === 'pipe-tower-quarters'
        ? [
            { pos: [-1.35, 4.25, -0.65], anchorWall: 'rear', wallCoord: -5.25, floorY: 0.6 },
            { pos: [2.35, 4.25, -1.65], anchorWall: 'rear', wallCoord: -5.25, floorY: 0.46 },
          ]
        : themeId === 'rain-academy'
          ? [
              { pos: [-2.4, 4.35, 0.85], anchorWall: 'left', wallCoord: -5.25, floorY: 0.46 },
              { pos: [4.35, 4.35, -1.65], anchorWall: 'rear', wallCoord: -5.25, floorY: 0.46 },
            ]
          : themeId === 'steam-boiler-bathhouse'
            ? [
                { pos: [-2.2, 3.45, -0.45], anchorWall: 'rear', wallCoord: -2.41, floorY: 0.46 },
                { pos: [2.6, 3.45, -0.45], anchorWall: 'rear', wallCoord: -2.41, floorY: 0.53 },
              ]
            : themeId === 'rain-garrison-barracks' || themeId === 'rain-combat-dojo'
              ? [
                  { pos: [-2.2, 4.35, -0.6], anchorWall: 'left', wallCoord: -5.25, floorY: 0.46 },
                  { pos: [2.6, 4.35, -0.6], anchorWall: 'rear', wallCoord: -5.25, floorY: 0.46 },
                  { pos: [8.85, 3.68, 0.15], anchorWall: 'annexArch', wallCoord: 6.0, floorY: 0.39 },
                ]
              : [
                  { pos: [-2.6, 4.35, -1.0], anchorWall: 'left', wallCoord: -5.25, floorY: 0.46 },
                  { pos: [2.6, 4.35, -1.0], anchorWall: 'rear', wallCoord: -5.25, floorY: 0.46 },
                ];

  const steelCordMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x26303d, roughness: 0.44, metalness: 0.76 }),
  );
  const lampShadeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x394756, roughness: 0.4, metalness: 0.68 }),
  );
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: profile.warmColor,
      emissive: profile.warmColor,
      emissiveIntensity: 2.1,
      roughness: 0.2,
    }),
  );
  const softBeamTex = trackTex(makeSoftLightBeamTexture());
  const coneMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: softBeamTex,
      color: profile.warmColor,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const floorPoolTex = trackTex(makeFloorLightPoolTexture());
  const floorPoolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: floorPoolTex,
      color: profile.warmColor,
      transparent: true,
      opacity: 0.44,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const cordGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 6));
  const shadeGeo = trackGeo(new THREE.ConeGeometry(0.42, 0.26, 14, 1, true));
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.13, 10, 8));
  const coneGeo = trackGeo(new THREE.ConeGeometry(1.85, 3.05, 20, 1, true));
  const floorPoolGeo = trackGeo(new THREE.PlaneGeometry(3.8, 3.8));
  floorPoolGeo.rotateX(-Math.PI * 0.5);
  const wallBracketPlateGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.28, 0.08));

  for (const spec of pendantSpecs) {
    const [lx, ly, lz] = spec.pos;
    const fixture = new THREE.Group();
    fixture.position.set(lx, ly, lz);
    fixture.userData.isStageProp = true;

    const cord = new THREE.Mesh(cordGeo, steelCordMat);
    cord.position.y = 0.25;
    const shade = new THREE.Mesh(shadeGeo, lampShadeMat);
    shade.position.y = 0.03;
    const bulb = new THREE.Mesh(bulbGeo, lampBulbMat);
    bulb.position.y = -0.05;
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = -1.58;

    fixture.add(cord, shade, bulb, cone);

    // Cantilevered dark-steel structural bracket connecting lamp cleanly to real wall header
    const armY = ly + 0.47;
    if (spec.anchorWall === 'rear') {
      const span = Math.max(0.4, lz - spec.wallCoord);
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.09, span)), steelCordMat);
      arm.position.set(lx, armY, spec.wallCoord + span * 0.5);
      const plate = new THREE.Mesh(wallBracketPlateGeo, steelCordMat);
      plate.position.set(lx, armY, spec.wallCoord + 0.04);
      arm.userData.isStageProp = true;
      plate.userData.isStageProp = true;
      group.add(arm, plate);
    } else if (spec.anchorWall === 'annexArch') {
      const span = Math.max(0.4, lx - spec.wallCoord);
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span, 0.09, 0.08)), steelCordMat);
      arm.position.set(spec.wallCoord + span * 0.5, armY, lz);
      // Solid vertical steel riser connecting cantilever arm directly onto top of archway beam (y = 3.65)
      const riserH = Math.max(0.2, armY - 3.65);
      const riser = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, riserH, 0.12)), steelCordMat);
      riser.position.set(spec.wallCoord, 3.65 + riserH * 0.5, lz);
      const flange = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.08, 0.26)), steelCordMat);
      flange.position.set(spec.wallCoord, 3.74, lz);
      arm.userData.isStageProp = true;
      riser.userData.isStageProp = true;
      flange.userData.isStageProp = true;
      group.add(arm, riser, flange);
    } else {
      const span = Math.max(0.4, lx - spec.wallCoord);
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span, 0.09, 0.08)), steelCordMat);
      arm.position.set(spec.wallCoord + span * 0.5, armY, lz);
      const plate = new THREE.Mesh(wallBracketPlateGeo, steelCordMat);
      plate.rotation.y = Math.PI * 0.5;
      plate.position.set(spec.wallCoord + 0.04, armY, lz);
      arm.userData.isStageProp = true;
      plate.userData.isStageProp = true;
      group.add(arm, plate);
    }

    // Soft warm light pool resting gently on the floor directly beneath the lamp
    const pool = new THREE.Mesh(floorPoolGeo, floorPoolMat);
    pool.position.set(lx, spec.floorY, lz);
    pool.userData.isStageProp = true;
    group.add(pool);

    fixture.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(fixture);
  }

  // Venue-specific dedicated accent point light
  const accentLight = new THREE.PointLight(
    profile.accentColor,
    profile.accentIntensity,
    18,
    1.5,
  );
  accentLight.position.set(...profile.accentPos);
  accentLight.userData.isStageProp = true;
  group.add(accentLight);

  // Helper: add animated expanding raindrop ripple rings over a wet outdoor deck/canal
  const addRainRipples = (
    cx: number,
    y: number,
    cz: number,
    spreadX: number,
    spreadZ: number,
    count: number,
    colorHex: number,
  ) => {
    const rippleGeo = trackGeo(new THREE.RingGeometry(0.24, 0.31, 22));
    rippleGeo.rotateX(-Math.PI * 0.5);
    const ripples: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; speed: number }> = [];
    for (let i = 0; i < count; i++) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      const m = new THREE.Mesh(rippleGeo, mat);
      m.position.set(
        cx + (rand() - 0.5) * spreadX,
        y,
        cz + (rand() - 0.5) * spreadZ,
      );
      m.userData.isStageProp = true;
      group.add(m);
      ripples.push({ mesh: m, mat, phase: rand(), speed: 0.52 + rand() * 0.35 });
    }
    animHooks.push((t) => {
      for (const r of ripples) {
        const u = (r.phase + t * r.speed) % 1;
        const sc = 0.35 + u * 2.15;
        r.mesh.scale.set(sc, 1, sc);
        r.mat.opacity = (1 - u) * 0.48;
      }
    });
  };

  // Helper: add soft rising steam / aroma wisps
  const addSteamWisps = (
    origins: Array<{ x: number; y: number; z: number; spreadX: number; spreadZ: number; rise: number }>,
    puffCount: number,
    size: number,
    opacity: number,
    rgb: [number, number, number] = [232, 240, 250],
  ) => {
    const tex = trackTex(makeSoftMistTexture(rgb[0], rgb[1], rgb[2]));
    const pos = new Float32Array(puffCount * 3);
    const seeds = Array.from({ length: puffCount }, (_, idx) => {
      const o = origins[idx % origins.length];
      return {
        x: o.x + (rand() - 0.5) * o.spreadX,
        y: o.y,
        z: o.z + (rand() - 0.5) * o.spreadZ,
        rise: o.rise,
        phase: rand(),
        speed: 0.16 + rand() * 0.11,
      };
    });
    const geo = trackGeo(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = trackMat(
      new THREE.PointsMaterial({
        map: tex,
        color: 0xeaf4ff,
        size,
        sizeAttenuation: true,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    );
    const pts = new THREE.Points(geo, mat);
    pts.userData.isStageProp = true;
    group.add(pts);

    const step = (t: number) => {
      const attr = geo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < puffCount; i++) {
        const s = seeds[i];
        const u = (s.phase + t * s.speed) % 1;
        attr.setXYZ(
          i,
          s.x + Math.sin(t * 1.15 + i) * 0.22 * u,
          s.y + u * s.rise,
          s.z + Math.cos(t * 0.95 + i) * 0.18 * u,
        );
      }
      attr.needsUpdate = true;
    };
    step(0);
    animHooks.push(step);
  };

  // -------------------------------------------------------------------------
  // 4. Venue-Specific Bespoke Animated Storytelling FX (ALL 8 ROOMS!)
  // -------------------------------------------------------------------------
  if (themeId === 'pain-citadel-sanctum') {
    // (a) Rotating cyan holographic Rain-Village tactical projection rings + miniature wireframe spires
    // dead-center over Pain's holotable (0.2, 1.25, 1.95)
    const holoGroup = new THREE.Group();
    holoGroup.position.set(0.2, 1.28, 1.95);
    holoGroup.userData.isStageProp = true;
    group.add(holoGroup);

    const holoMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x4ae8ff,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const ring1Geo = trackGeo(new THREE.RingGeometry(1.16, 1.28, 36));
    ring1Geo.rotateX(-Math.PI * 0.5);
    const ring1 = new THREE.Mesh(ring1Geo, holoMat);
    ring1.position.y = 0.36;

    const ring2Geo = trackGeo(new THREE.RingGeometry(0.68, 0.77, 28));
    ring2Geo.rotateX(-Math.PI * 0.5);
    const ring2 = new THREE.Mesh(ring2Geo, holoMat);
    ring2.position.y = 0.86;

    const scanRingGeo = trackGeo(new THREE.RingGeometry(0.25, 0.31, 24));
    scanRingGeo.rotateX(-Math.PI * 0.5);
    const scanRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x9df7ff,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.position.y = 0.14;

    const beamGeo = trackGeo(new THREE.CylinderGeometry(1.18, 0.78, 1.25, 24, 1, true));
    const beamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x38d8f8,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 0.62;

    // Orbiting miniature hologram spire telemetry markers
    const miniSpireGeo = trackGeo(new THREE.ConeGeometry(0.06, 0.32, 4));
    const miniSpireOrbit = new THREE.Group();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const ms = new THREE.Mesh(miniSpireGeo, holoMat);
      ms.position.set(Math.cos(a) * 0.92, 0.48 + (k % 2) * 0.16, Math.sin(a) * 0.92);
      miniSpireOrbit.add(ms);
    }

    holoGroup.add(ring1, ring2, scanRing, beam, miniSpireOrbit);
    holoGroup.traverse((c) => {
      c.userData.isStageProp = true;
    });

    // (b) Subtle Rinnegan-violet concentric sigil halo pulsing softly on the wall behind Pain's throne
    const rinneGroup = new THREE.Group();
    rinneGroup.position.set(0, 2.35, -5.08);
    const rinneMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xa87cff,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    for (const [ri, ro] of [
      [0.42, 0.46],
      [0.74, 0.78],
      [1.06, 1.1],
    ] as const) {
      const rg = trackGeo(new THREE.RingGeometry(ri, ro, 32));
      const rm = new THREE.Mesh(rg, rinneMat);
      rm.userData.isStageProp = true;
      rinneGroup.add(rm);
    }
    group.add(rinneGroup);

    // (c) Animated rain-streaked glass overlay on both tall amber cathedral windows (x = ±3.65, y = 2.85, z = -5.15)
    const rainWinTex = trackTex(makeRainWindowTexture('#c9944d', '#ffe29c'));
    const rainWinMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: rainWinTex,
        transparent: true,
        opacity: 0.88,
      }),
    );
    const rainWinGeo = trackGeo(new THREE.PlaneGeometry(0.86, 2.18));
    for (const wx of [-3.65, 3.65]) {
      const pane = new THREE.Mesh(rainWinGeo, rainWinMat);
      pane.position.set(wx, 2.85, -5.15);
      pane.userData.isStageProp = true;
      group.add(pane);
    }

    // (d) Crimson Akatsuki wall sconce accent bars + warm brazier halos flanking desk
    const crimsonMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xff2b44, transparent: true, opacity: 0.85 }),
    );
    const sconceGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.45, 0.14));
    const sconceL = new THREE.Mesh(sconceGeo, crimsonMat);
    sconceL.position.set(-4.35, 2.8, -5.15);
    const sconceR = new THREE.Mesh(sconceGeo, crimsonMat);
    sconceR.position.set(4.35, 2.8, -5.15);
    group.add(sconceL, sconceR);

    const brazierHaloTex = trackTex(makeSoftMistTexture(255, 190, 95));
    const brazierHaloMat = trackMat(
      new THREE.SpriteMaterial({
        map: brazierHaloTex,
        color: 0xffc66e,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    for (const bx of [-2.95, 2.95]) {
      const sp = new THREE.Sprite(brazierHaloMat);
      sp.position.set(bx, 1.68, -2.45);
      sp.scale.set(1.1, 1.1, 1);
      sp.userData.isStageProp = true;
      group.add(sp);
    }

    animHooks.push((t) => {
      ring1.rotation.y = t * 0.65;
      ring2.rotation.y = -t * 1.1;
      ring2.position.y = 0.86 + Math.sin(t * 2.1) * 0.08;
      miniSpireOrbit.rotation.y = t * 0.42;
      const scanU = (t * 0.48) % 1;
      const sc = 0.45 + scanU * 3.6;
      scanRing.scale.set(sc, 1, sc);
      scanRingMat.opacity = (1 - scanU) * 0.6;
      holoMat.opacity = 0.44 + Math.sin(t * 3.0) * 0.1;
      rinneMat.opacity = 0.2 + Math.sin(t * 1.9) * 0.09;
      rainWinTex.offset.y = (t * 0.34) % 1;
      accentLight.intensity = profile.accentIntensity + Math.sin(t * 2.8) * 0.35;
    });
  } else if (themeId === 'konan-origami-sanctum') {
    // (a) 44 gently fluttering white folded origami paper petals orbiting Konan's angel sculpture (0, 2.35, -4.35)
    const petalCount = 44;
    const petalGeo = trackGeo(new THREE.PlaneGeometry(0.28, 0.2));
    const petalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8fbff,
        emissive: 0xcfe8ff,
        emissiveIntensity: 0.5,
        roughness: 0.5,
        side: THREE.DoubleSide,
      }),
    );
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    petalMesh.userData.isStageProp = true;
    group.add(petalMesh);

    const petalSeeds = Array.from({ length: petalCount }, () => ({
      angle: rand() * Math.PI * 2,
      radius: 0.75 + rand() * 3.4,
      baseY: 1.2 + rand() * 2.6,
      speed: 0.22 + rand() * 0.36,
      bobAmp: 0.18 + rand() * 0.24,
      phase: rand() * Math.PI * 2,
      tilt: (rand() - 0.5) * 0.9,
    }));
    const dummy = new THREE.Object3D();

    // (b) Cool celestial skylight beam shining down onto Konan's origami angel altar (0, 2.4, -4.35)
    const skyBeamGeo = trackGeo(new THREE.ConeGeometry(2.25, 4.4, 20, 1, true));
    const skyBeamMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd8f0ff,
        transparent: true,
        opacity: 0.095,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const skyBeam = new THREE.Mesh(skyBeamGeo, skyBeamMat);
    skyBeam.position.set(0, 2.8, -4.25);
    skyBeam.userData.isStageProp = true;
    group.add(skyBeam);

    // (c) Twin warm glowing paper shrine lanterns flanking Konan's angel dais
    const lanternBodyGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 10));
    const lanternCapGeo = trackGeo(new THREE.ConeGeometry(0.25, 0.14, 10));
    const lanternGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff0cc,
        emissive: 0xffc878,
        emissiveIntensity: 1.85,
        roughness: 0.35,
      }),
    );
    const lanternCapMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2c3645, roughness: 0.48, metalness: 0.6 }),
    );
    for (const lx of [-1.52, 1.52]) {
      const body = new THREE.Mesh(lanternBodyGeo, lanternGlowMat);
      body.position.set(lx, 0.99, -4.25);
      const cap = new THREE.Mesh(lanternCapGeo, lanternCapMat);
      cap.position.set(lx, 1.27, -4.25);
      body.userData.isStageProp = true;
      cap.userData.isStageProp = true;
      group.add(body, cap);
    }

    // (d) Animated raindrop ripple rings shimmering across the wet-stone front veranda (z = 9.0)
    addRainRipples(0, 0.44, 9.0, 9.6, 3.8, 12, 0xbce6ff);

    const updatePetals = (t: number) => {
      for (let i = 0; i < petalCount; i++) {
        const s = petalSeeds[i];
        const a = s.angle + t * s.speed;
        dummy.position.set(
          Math.cos(a) * s.radius,
          s.baseY + Math.sin(t * 1.6 + s.phase) * s.bobAmp,
          -3.2 + Math.sin(a) * (s.radius * 0.68),
        );
        dummy.rotation.set(
          s.tilt + Math.sin(t * 2.8 + s.phase) * 0.45,
          a + Math.PI * 0.5,
          Math.cos(t * 2.2 + s.phase) * 0.35,
        );
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;
      skyBeamMat.opacity = 0.08 + Math.sin(t * 1.4) * 0.025;
      lanternGlowMat.emissiveIntensity = 1.7 + Math.sin(t * 3.8) * 0.2;
    };
    updatePetals(0);
    animHooks.push(updatePetals);
  } else if (themeId === 'rain-academy') {
    // (a) Crisp procedural Amegakure Rain-Tactics & Suiton chalkboard diagram on slate (0.35, 2.75, -5.12)
    const chalkTex = trackTex(makeAcademyChalkboardTexture());
    const chalkMat = trackMat(
      new THREE.MeshBasicMaterial({ map: chalkTex, transparent: true, opacity: 0.96 }),
    );
    const chalkGeo = trackGeo(new THREE.PlaneGeometry(5.16, 1.38));
    const chalkMesh = new THREE.Mesh(chalkGeo, chalkMat);
    chalkMesh.position.set(0.35, 2.75, -5.12);
    chalkMesh.userData.isStageProp = true;
    group.add(chalkMesh);

    // (b) Rotating cyan Suiton hydro-pressure training hologram ring floating over stage boiler (-2.35, 2.25, -3.75)
    const hydroGroup = new THREE.Group();
    hydroGroup.position.set(-2.35, 2.38, -3.75);
    const hydroMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x5eeeff,
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const hRing1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.028, 8, 28)), hydroMat);
    const hRing2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.022, 8, 24)), hydroMat);
    const hCore = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.15, 14, 12)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x7ef2ff,
          emissive: 0x26c6da,
          emissiveIntensity: 1.5,
          transparent: true,
          opacity: 0.82,
        }),
      ),
    );
    hydroGroup.add(hRing1, hRing2, hCore);
    hydroGroup.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(hydroGroup);

    // (c) Drifting sunlit/lamp-lit chalk dust motes floating through the classroom
    addSteamWisps(
      [
        { x: -1.8, y: 1.5, z: -2.2, spreadX: 4.5, spreadZ: 3.5, rise: 2.2 },
        { x: 1.8, y: 1.5, z: 0.6, spreadX: 4.5, spreadZ: 3.5, rise: 2.2 },
      ],
      28,
      0.34,
      0.32,
      [255, 242, 210],
    );

    animHooks.push((t) => {
      hRing1.rotation.x = t * 0.9;
      hRing1.rotation.y = t * 0.65;
      hRing2.rotation.y = -t * 1.25;
      hRing2.rotation.z = t * 0.7;
      hydroGroup.position.y = 2.38 + Math.sin(t * 2.2) * 0.08;
      accentLight.intensity = profile.accentIntensity + Math.sin(t * 2.5) * 0.25;
    });
  } else if (themeId === 'rain-combat-dojo') {
    // (a) Flickering warm amber flame halos & rising sparks over twin shrine braziers (±1.25, 1.54, -4.42)
    const flameTex = trackTex(makeSoftMistTexture(255, 165, 65));
    const flameMat = trackMat(
      new THREE.SpriteMaterial({
        map: flameTex,
        color: 0xffa64d,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    const flameSprites: THREE.Sprite[] = [];
    for (const bx of [-1.25, 1.25]) {
      const sp = new THREE.Sprite(flameMat);
      sp.position.set(bx, 1.58, -4.42);
      sp.scale.set(0.95, 1.15, 1);
      sp.userData.isStageProp = true;
      group.add(sp);
      flameSprites.push(sp);
    }

    // (b) Pulsing cyan chakra resonance aura hovering gently over the central sparring ring (0.35, 0.50, 0.65)
    const sparAuraMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x45e6ff,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const sparAuraGeo = trackGeo(new THREE.RingGeometry(1.62, 1.88, 42));
    sparAuraGeo.rotateX(-Math.PI * 0.5);
    const sparAura = new THREE.Mesh(sparAuraGeo, sparAuraMat);
    sparAura.position.set(0.35, 0.49, 0.65);
    sparAura.userData.isStageProp = true;
    group.add(sparAura);

    // (c) Pressurized steam vents rising near rear copper conduits & shrine braziers
    addSteamWisps(
      [
        { x: -1.25, y: 1.55, z: -4.42, spreadX: 0.5, spreadZ: 0.5, rise: 2.0 },
        { x: 1.25, y: 1.55, z: -4.42, spreadX: 0.5, spreadZ: 0.5, rise: 2.0 },
        { x: -4.6, y: 2.1, z: -2.2, spreadX: 0.7, spreadZ: 1.4, rise: 1.8 },
      ],
      28,
      1.35,
      0.26,
      [235, 244, 255],
    );

    animHooks.push((t) => {
      for (let i = 0; i < flameSprites.length; i++) {
        const flick = 0.92 + Math.sin(t * 7.5 + i * 2.1) * 0.14;
        flameSprites[i].scale.set(0.95 * flick, 1.15 * flick, 1);
      }
      const pulse = 1 + Math.sin(t * 2.4) * 0.04;
      sparAura.scale.set(pulse, 1, pulse);
      sparAuraMat.opacity = 0.24 + Math.sin(t * 2.4) * 0.12;
      accentLight.intensity = profile.accentIntensity + Math.sin(t * 6.2) * 0.25;
    });
  } else if (themeId === 'rain-garrison-barracks') {
    // (a) Glowing Ukojizai Rain-Sensing Tactical Sector Map on the central briefing table (1.55, 1.36, 0.35)
    const tableMapTex = trackTex(makeTacticalSectorMapTexture(false));
    const tableMapMat = trackMat(
      new THREE.MeshBasicMaterial({ map: tableMapTex, transparent: true, opacity: 0.95 }),
    );
    const tableMapGeo = trackGeo(new THREE.PlaneGeometry(2.26, 1.18));
    tableMapGeo.rotateX(-Math.PI * 0.5);
    const tableMap = new THREE.Mesh(tableMapGeo, tableMapMat);
    tableMap.position.set(1.55, 1.36, 0.35);
    tableMap.userData.isStageProp = true;
    group.add(tableMap);

    // Animated rotating cyan radar sweep arm over the briefing table map
    const sweepGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.05));
    sweepGeo.rotateX(-Math.PI * 0.5);
    sweepGeo.translate(0.28, 0, 0);
    const sweepMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x76f4ff,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    const sweep = new THREE.Mesh(sweepGeo, sweepMat);
    sweep.position.set(1.55, 1.39, 0.35);
    sweep.userData.isStageProp = true;
    group.add(sweep);

    // (b) Rear wall Sector Patrol & Bounty Dispatch Board (1.25, 2.85, -5.10)
    const wallBoardTex = trackTex(makeTacticalSectorMapTexture(true));
    const wallBoardMat = trackMat(
      new THREE.MeshBasicMaterial({ map: wallBoardTex, transparent: true, opacity: 0.94 }),
    );
    const wallBoard = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.98, 1.28)), wallBoardMat);
    wallBoard.position.set(1.25, 2.85, -5.1);
    wallBoard.userData.isStageProp = true;
    group.add(wallBoard);

    // (c) Pulsing cyan telemetry halo on right-wing locker console pillar (world x = 9.0 + (-1.25) = 7.75, z = 4.15)
    const haloTex = trackTex(makeSoftMistTexture(90, 235, 255));
    const beaconHaloMat = trackMat(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: 0x62eeff,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    const beaconHalo = new THREE.Sprite(beaconHaloMat);
    beaconHalo.position.set(7.75, 3.82, 4.15);
    beaconHalo.scale.set(1.25, 1.25, 1);
    beaconHalo.userData.isStageProp = true;
    group.add(beaconHalo);

    // Subtle radiator & ration steam wisps
    addSteamWisps(
      [
        { x: -4.2, y: 1.5, z: -2.2, spreadX: 0.8, spreadZ: 1.8, rise: 1.8 },
        { x: 10.3, y: 1.3, z: 0.65, spreadX: 0.6, spreadZ: 1.2, rise: 1.6 },
      ],
      20,
      1.35,
      0.22,
    );

    animHooks.push((t) => {
      sweep.rotation.y = -t * 1.4;
      const pulse = 1.15 + Math.sin(t * 3.1) * 0.25;
      beaconHalo.scale.set(pulse, pulse, 1);
      beaconHaloMat.opacity = 0.56 + Math.sin(t * 3.1) * 0.22;
      accentLight.intensity = profile.accentIntensity + Math.sin(t * 2.4) * 0.22;
    });
  } else if (themeId === 'pipe-tower-quarters') {
    // (a) Cozy flickering amber hearth glow & rising ember halo at corner copper boiler (-4.15, 1.05, -3.42)
    const hearthTex = trackTex(makeSoftMistTexture(255, 155, 68));
    const hearthMat = trackMat(
      new THREE.SpriteMaterial({
        map: hearthTex,
        color: 0xff9b42,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
      }),
    );
    const hearthGlow = new THREE.Sprite(hearthMat);
    hearthGlow.position.set(-4.15, 1.08, -3.4);
    hearthGlow.scale.set(1.45, 1.25, 1);
    hearthGlow.userData.isStageProp = true;
    group.add(hearthGlow);

    // (b) Rain-streaked backlit neon tower window on rear wall (1.1, 2.75, -5.14)
    const winTex = trackTex(makeRainWindowTexture('#24415e', '#74c6e8'));
    const winFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.55, 1.65, 0.14)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x354354, roughness: 0.48, metalness: 0.68 })),
    );
    winFrame.position.set(0.85, 2.75, -5.2);
    winFrame.userData.isStageProp = true;
    const winPane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.3, 1.42)),
      trackMat(new THREE.MeshBasicMaterial({ map: winTex, transparent: true, opacity: 0.9 })),
    );
    winPane.position.set(0.85, 2.75, -5.11);
    winPane.userData.isStageProp = true;
    group.add(winFrame, winPane);

    // (c) Delicate rising steam wisps directly from the kotatsu copper kettle (-1.35, 1.32, -0.65) and ramen bowl (-2.2, 0.85, 2.1)
    addSteamWisps(
      [
        { x: -1.35, y: 1.32, z: -0.65, spreadX: 0.3, spreadZ: 0.3, rise: 1.65 },
        { x: -2.74, y: 0.98, z: 1.9, spreadX: 0.35, spreadZ: 0.35, rise: 1.35 },
        { x: -4.15, y: 2.15, z: -4.15, spreadX: 0.5, spreadZ: 0.5, rise: 1.9 },
      ],
      26,
      0.92,
      0.34,
      [245, 248, 255],
    );

    animHooks.push((t) => {
      winTex.offset.y = (t * 0.36) % 1;
      const f = 1.0 + Math.sin(t * 6.8) * 0.12 + Math.sin(t * 11.3) * 0.06;
      hearthGlow.scale.set(1.45 * f, 1.25 * f, 1);
      accentLight.intensity = profile.accentIntensity * f;
    });
  } else if (themeId === 'canal-tenement-flat') {
    // (a) Glowing crimson-amber kanji neon ramen sign mounted cleanly onto the rear noodle sign (-8.45, 3.25, -2.26)
    const ramenSignTex = trackTex(makeNeonSignTexture('雨ラーメン', '#2c0d16', '#ff644e', '#ffe49e'));
    const ramenSignMat = trackMat(
      new THREE.MeshBasicMaterial({ map: ramenSignTex, transparent: true, opacity: 0.96 }),
    );
    const ramenSign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.04, 0.64)), ramenSignMat);
    ramenSign.position.set(-8.45, 3.25, -2.27);
    ramenSign.userData.isStageProp = true;
    group.add(ramenSign);

    // (b) Connecting riveted brass threshold bridge plate & woven rain-runner seamlessly bridging the duplex seam at x = 0!
    const bridgePlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.65, 0.1, 2.35)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x6b533b, roughness: 0.46, metalness: 0.55 })),
    );
    bridgePlate.position.set(0, 0.42, 0.35);
    bridgePlate.userData.isStageProp = true;
    const bridgeRunner = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.45, 0.04, 1.9)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d36, roughness: 0.85, metalness: 0.05 })),
    );
    bridgeRunner.position.set(0, 0.48, 0.35);
    bridgeRunner.userData.isStageProp = true;
    group.add(bridgePlate, bridgeRunner);

    // (c) Rain-streaked backlit window on the right-wing modular concrete wall (world x = 6.0 - 3.15 = 2.85, y = 2.55, z = -1.96)
    const annexWinTex = trackTex(makeRainWindowTexture('#1e3954', '#72c8ea'));
    const annexWinFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.15, 1.35, 0.12)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x354354, roughness: 0.48, metalness: 0.68 })),
    );
    annexWinFrame.position.set(2.85, 2.65, -1.96);
    annexWinFrame.userData.isStageProp = true;
    const annexWinPane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.92, 1.14)),
      trackMat(new THREE.MeshBasicMaterial({ map: annexWinTex, transparent: true, opacity: 0.9 })),
    );
    annexWinPane.position.set(2.85, 2.65, -1.89);
    annexWinPane.userData.isStageProp = true;
    group.add(annexWinFrame, annexWinPane);

    // (d) Flickering warm glow on the right-wing copper boiler stove (world x = 6.55, y = 0.96, z = 1.42)
    const stoveHaloTex = trackTex(makeSoftMistTexture(255, 165, 72));
    const stoveHaloMat = trackMat(
      new THREE.SpriteMaterial({
        map: stoveHaloTex,
        color: 0xffa048,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    const stoveHalo = new THREE.Sprite(stoveHaloMat);
    stoveHalo.position.set(6.55, 0.98, 1.45);
    stoveHalo.scale.set(1.2, 1.0, 1);
    stoveHalo.userData.isStageProp = true;
    group.add(stoveHalo);

    // (e) Rising savory noodle broth steam (left bar vat at -9.85, 2.1, 0.12) & boiler stove steam (right wing at 6.55, 2.18, 0.75)
    addSteamWisps(
      [
        { x: -9.85, y: 2.1, z: 0.12, spreadX: 0.45, spreadZ: 0.45, rise: 1.65 },
        { x: -3.95, y: 0.92, z: 1.38, spreadX: 0.35, spreadZ: 0.35, rise: 1.25 },
        { x: 6.55, y: 2.18, z: 0.75, spreadX: 0.5, spreadZ: 0.5, rise: 1.75 },
      ],
      30,
      1.08,
      0.34,
      [245, 246, 255],
    );

    animHooks.push((t) => {
      annexWinTex.offset.y = (t * 0.35) % 1;
      const flick = 0.94 + Math.sin(t * 7.2) * 0.1;
      stoveHalo.scale.set(1.2 * flick, 1.0 * flick, 1);
      ramenSignMat.opacity = 0.9 + Math.sin(t * 4.5) * 0.06;
      accentLight.intensity = profile.accentIntensity * (0.95 + Math.sin(t * 4.5) * 0.08);
    });
  } else if (themeId === 'steam-boiler-bathhouse') {
    // (a) Animated shimmering turquoise caustic bathwater fitted dead-center inside tubOuter (-1.35, 0.89, -0.35)
    const causticTex = trackTex(makeBathCausticTexture());
    const tubWaterGeo = trackGeo(new THREE.PlaneGeometry(2.58, 1.88));
    tubWaterGeo.rotateX(-Math.PI * 0.5);
    const tubWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: causticTex,
        color: 0x4ad6e0,
        emissive: 0x1d8a98,
        emissiveIntensity: 0.78,
        roughness: 0.12,
        metalness: 0.22,
        transparent: true,
        opacity: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    const tubWater = new THREE.Mesh(tubWaterGeo, tubWaterMat);
    tubWater.position.set(-1.35, 1.458, -0.35);
    tubWater.userData.isStageProp = true;
    group.add(tubWater);

    // (b) Rain-rippled canal water strip shimmering directly beneath the flush front timber bridge (z = 6.0)
    const canalGeo = trackGeo(new THREE.PlaneGeometry(11.6, 5.4));
    canalGeo.rotateX(-Math.PI * 0.5);
    const canalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1a3a4a,
        emissive: 0x0d2633,
        emissiveIntensity: 0.45,
        roughness: 0.14,
        metalness: 0.38,
        transparent: true,
        opacity: 0.86,
      }),
    );
    const canalWater = new THREE.Mesh(canalGeo, canalMat);
    canalWater.position.set(0, 0.08, 6.0);
    canalWater.userData.isStageProp = true;
    group.add(canalWater);

    // Animated raindrop splash rings rippling across the canal water beneath the bridge!
    addRainRipples(0, 0.14, 6.0, 9.8, 4.4, 14, 0x7ee6f2);

    // (c) Warm glowing lantern halos on all 4 bridge lamp posts
    const postHaloTex = trackTex(makeSoftMistTexture(255, 200, 115));
    const postHaloMat = trackMat(
      new THREE.SpriteMaterial({
        map: postHaloTex,
        color: 0xffcb78,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );
    for (const [px, pz] of [
      [-4.1, 4.2],
      [4.1, 4.2],
      [-4.1, 7.8],
      [4.1, 7.8],
    ] as const) {
      const sp = new THREE.Sprite(postHaloMat);
      sp.position.set(px, 2.55, pz);
      sp.scale.set(1.2, 1.2, 1);
      sp.userData.isStageProp = true;
      group.add(sp);
    }

    // (d) Billowing warm bathhouse steam clouds rising directly out of the soaking tub & copper boiler
    addSteamWisps(
      [
        { x: -1.35, y: 1.47, z: -0.35, spreadX: 2.1, spreadZ: 1.45, rise: 2.8 },
        { x: -1.35, y: 1.47, z: -0.35, spreadX: 2.1, spreadZ: 1.45, rise: 2.8 },
        { x: -1.35, y: 1.47, z: -0.35, spreadX: 2.1, spreadZ: 1.45, rise: 2.8 },
        { x: -3.55, y: 1.65, z: -1.45, spreadX: 0.75, spreadZ: 0.75, rise: 2.6 },
      ],
      44,
      2.35,
      0.42,
      [240, 246, 255],
    );

    animHooks.push((t) => {
      causticTex.offset.x = (t * 0.06) % 1;
      causticTex.offset.y = (t * 0.045) % 1;
      tubWaterMat.emissiveIntensity = 0.72 + Math.sin(t * 2.2) * 0.1;
    });
  }

  // -------------------------------------------------------------------------
  // 5. Rich Left-Wall Art, Calligraphy Scrolls, Lanterns & Lived-In Details
  // -------------------------------------------------------------------------
  const interiorDetails = buildAmegakureInteriorDetails(themeId);
  group.add(interiorDetails.group);

  // -------------------------------------------------------------------------
  // 6. Living Animated Amegakure Characters & Iconic Figures (All 8 Rooms!)
  // -------------------------------------------------------------------------
  const interiorCharacters = buildAmegakureInteriorCharacters(themeId);
  group.add(interiorCharacters.group);

  // -------------------------------------------------------------------------
  // 7. Interactive Clickable 3D Hotspot Crystal Reticles
  // -------------------------------------------------------------------------
  const hotspotHitTargets: THREE.Object3D[] = [];
  const hotspotMarkers: Array<{
    id: string;
    group: THREE.Group;
    diamond: THREE.Mesh;
    ring: THREE.Mesh;
    baseY: number;
    phase: number;
  }> = [];

  if (hotspots.length > 0) {
    const diamondGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));
    const ringGeo = trackGeo(new THREE.RingGeometry(0.18, 0.23, 20));
    ringGeo.rotateX(-Math.PI * 0.5);
    const hitGeo = trackGeo(new THREE.SphereGeometry(0.54, 10, 8));

    const diamondMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7ef2ff,
        transparent: true,
        opacity: 0.88,
      }),
    );
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: profile.accentColor,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const hitMat = trackMat(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );

    hotspots.forEach((hs, idx) => {
      const mGroup = new THREE.Group();
      const pinOffsets: Record<string, [number, number, number]> = {
        'origami-angel': [0, 1.38, 0.7],
        'six-paths-monitor': [0.55, 1.15, 0],
        'command-throne': [0, 1.25, 0.4],
        'soaking-pool': [0.55, 1.02, 0.25],
      };
      const off = pinOffsets[hs.id];
      const px = hs.target[0] + (off ? off[0] : 0);
      const baseY = Math.min(3.82, hs.target[1] + (off ? off[1] : 0.96));
      const pz = hs.target[2] + (off ? off[2] : 0);
      mGroup.position.set(px, baseY, pz);
      mGroup.userData.isStageProp = true;
      mGroup.userData.interiorHotspotId = hs.id;

      const diamond = new THREE.Mesh(diamondGeo, diamondMat);
      diamond.scale.set(0.85, 1.35, 0.85);
      diamond.userData.isStageProp = true;
      diamond.userData.interiorHotspotId = hs.id;

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = -0.18;
      ring.userData.isStageProp = true;
      ring.userData.interiorHotspotId = hs.id;

      const hitSphere = new THREE.Mesh(hitGeo, hitMat);
      hitSphere.userData.isStageProp = true;
      hitSphere.userData.interiorHotspotId = hs.id;

      mGroup.add(diamond, ring, hitSphere);
      group.add(mGroup);
      hotspotHitTargets.push(hitSphere);
      hotspotMarkers.push({
        id: hs.id,
        group: mGroup,
        diamond,
        ring,
        baseY,
        phase: idx * 1.4,
      });
    });
  }

  let activeHotspotId: string | null = null;
  const setActiveHotspot = (hotspotId: string | null) => {
    activeHotspotId = hotspotId;
    for (const m of hotspotMarkers) {
      // Hide the currently focused hotspot pin so close-up inspection views stay crystal clear
      m.group.visible = m.id !== activeHotspotId;
    }
  };

  // Master animation tick
  const update = (elapsedSec: number) => {
    // Animate exterior diagonal falling rain streaks
    const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const fallSpeed = 24.5;
    for (let i = 0; i < rainCount; i++) {
      const bx = rainSeeds[i * 4 + 0];
      const by0 = rainSeeds[i * 4 + 1];
      const bz = rainSeeds[i * 4 + 2];
      const len = rainSeeds[i * 4 + 3];
      const y = (((by0 - elapsedSec * fallSpeed) % rainHeight) + rainHeight) % rainHeight - 5;
      arr[i * 6 + 0] = bx;
      arr[i * 6 + 1] = y;
      arr[i * 6 + 2] = bz;
      arr[i * 6 + 3] = bx - 0.24;
      arr[i * 6 + 4] = y + len;
      arr[i * 6 + 5] = bz - 0.1;
    }
    posAttr.needsUpdate = true;

    // Pulse red aviation beacons gently on the distant skyline
    beaconMat.opacity = 0.65 + 0.35 * Math.sin(elapsedSec * 2.6);

    // Gentle hover & rotation on 3D hotspot markers
    for (const m of hotspotMarkers) {
      if (!m.group.visible) continue;
      m.group.position.y = m.baseY + Math.sin(elapsedSec * 2.2 + m.phase) * 0.08;
      m.diamond.rotation.y = elapsedSec * 1.4 + m.phase;
      const sc = 0.92 + Math.sin(elapsedSec * 2.6 + m.phase) * 0.16;
      m.ring.scale.set(sc, 1, sc);
    }

    for (const hook of animHooks) {
      hook(elapsedSec);
    }
    interiorDetails.update(elapsedSec);
    interiorCharacters.update(elapsedSec);
  };

  // Sync stage sky/tower/lamp mood with Day / Dusk / Night slider
  const setAtmosphere = (nightFactor: number, duskBlend: number) => {
    towerDarkMat.color.setHex(nightFactor > 0.5 ? 0x0c111c : duskBlend > 0.35 ? 0x1a1e30 : 0x222e40);
    towerDarkMat.opacity = 0.68 + nightFactor * 0.22;
    towerTierMat.color.setHex(nightFactor > 0.5 ? 0x121928 : duskBlend > 0.35 ? 0x24293d : 0x2a384b);
    winGlowWarmMat.opacity = 0.52 + nightFactor * 0.45 + duskBlend * 0.2;
    winGlowCyanMat.opacity = 0.46 + nightFactor * 0.46 + duskBlend * 0.22;
    signCrimsonMat.opacity = 0.65 + nightFactor * 0.32;
    signAmberMat.opacity = 0.65 + nightFactor * 0.32;
    cloudPlaneMat.opacity = 0.26 + nightFactor * 0.18 + duskBlend * 0.08;
    rainMat.opacity = 0.3 + nightFactor * 0.18;
    lampBulbMat.emissiveIntensity = 1.6 + nightFactor * 1.4 + duskBlend * 0.5;
    coneMat.opacity = 0.22 + nightFactor * 0.26 + duskBlend * 0.12;
    floorPoolMat.opacity = 0.3 + nightFactor * 0.32 + duskBlend * 0.14;
  };

  const dispose = () => {
    interiorDetails.dispose();
    interiorCharacters.dispose();
    for (const g of disposableGeos) g.dispose();
    for (const m of disposableMats) m.dispose();
    for (const t of disposableTexs) t.dispose();
  };

  return {
    group,
    accentLight,
    hotspotHitTargets,
    setActiveHotspot,
    update,
    setAtmosphere,
    dispose,
  };
}
