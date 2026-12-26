import * as THREE from 'three';

// ============================================================================
// SEEDED PRNG & VECTOR HELPERS
// ============================================================================

function mulberry32(seed: number): () => number {
  let a = (Math.floor(seed * 9973) ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// PROCEDURAL ANIME BARK, ROCK & ALPHA-CUTOUT LEAF CARD MATERIALS (CACHED)
// ============================================================================

export type FoliageSpeciesId =
  | 'sakura'
  | 'konohaGreen'
  | 'maple'
  | 'kumoPine'
  | 'kiriPine'
  | 'sunaPalm'
  | 'iwaJuniper';

export type RockBiomeStyle = 'granite' | 'sandstone' | 'river' | 'karst' | 'canyon';

export interface FoliageToneTriplet {
  shadow: THREE.MeshStandardMaterial;
  mid: THREE.MeshStandardMaterial;
  highlight: THREE.MeshStandardMaterial;
  /** Alpha-cutout painterly leaf/needle/blossom silhouette card material (mid + sunlit). */
  leafCardMid: THREE.MeshStandardMaterial;
  leafCardLight: THREE.MeshStandardMaterial;
}

interface FoliageMaterialCache {
  barkHardwood: THREE.MeshStandardMaterial;
  barkSakura: THREE.MeshStandardMaterial;
  barkPine: THREE.MeshStandardMaterial;
  barkKumoCedar: THREE.MeshStandardMaterial;
  barkPalm: THREE.MeshStandardMaterial;
  barkDeadwood: THREE.MeshStandardMaterial;
  barkMossy: THREE.MeshStandardMaterial;
  hangingMoss: THREE.MeshStandardMaterial;
  lianaVine: THREE.MeshStandardMaterial;
  bambooCulm: THREE.MeshStandardMaterial;
  bambooNode: THREE.MeshStandardMaterial;
  bambooLeafBright: THREE.MeshStandardMaterial;
  bambooLeafDeep: THREE.MeshStandardMaterial;
  palmCrownFibers: THREE.MeshStandardMaterial;
  palmDatesGold: THREE.MeshStandardMaterial;
  palmRachis: THREE.MeshStandardMaterial;
  cattailVelvet: THREE.MeshStandardMaterial;
  lotusPetalPink: THREE.MeshStandardMaterial;
  lotusPetalCream: THREE.MeshStandardMaterial;
  lotusCenterGold: THREE.MeshStandardMaterial;
  lilyPadGreen: THREE.MeshStandardMaterial;
  reedGreen: THREE.MeshStandardMaterial;
  reedDark: THREE.MeshStandardMaterial;
  agaveBlade: THREE.MeshStandardMaterial;
  agaveTip: THREE.MeshStandardMaterial;
  palmFrondOuter: THREE.MeshStandardMaterial;
  palmFrondInner: THREE.MeshStandardMaterial;
  fernFrondOuter: THREE.MeshStandardMaterial;
  fernFrondInner: THREE.MeshStandardMaterial;
  blossomPink: THREE.MeshStandardMaterial;
  blossomCream: THREE.MeshStandardMaterial;
  berryCrimson: THREE.MeshStandardMaterial;
  mushroomCap: THREE.MeshStandardMaterial;
  mushroomStem: THREE.MeshStandardMaterial;
  rocks: Record<RockBiomeStyle, THREE.MeshStandardMaterial>;
  species: Record<FoliageSpeciesId, FoliageToneTriplet>;
}

let cachedMats: FoliageMaterialCache | null = null;

function createCanvasTex(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
  repeatX = 1,
  repeatY = 1,
  clamp = false,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBarkTextures(
  baseHex: string,
  furrowHex: string,
  highlightHex: string,
  mode: 'hardwood' | 'sakura' | 'pine' | 'cedar' | 'palm' | 'mossy',
): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  const rng = mulberry32(
    mode === 'hardwood'
      ? 11
      : mode === 'sakura'
        ? 23
        : mode === 'pine'
          ? 37
          : mode === 'cedar'
            ? 43
            : mode === 'mossy'
              ? 61
              : 53,
  );

  const map = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);

      if (mode === 'palm') {
        // Rich fibrous diagonal diamond leaf-scar lattice with warm shadows
        ctx.strokeStyle = furrowHex;
        ctx.lineWidth = 6;
        for (let y = -h; y < h * 2; y += 20) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y + 60);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(w, y);
          ctx.lineTo(0, y + 60);
          ctx.stroke();
        }
        for (let i = 0; i < 190; i++) {
          ctx.fillStyle = i % 3 === 0 ? highlightHex : furrowHex;
          ctx.globalAlpha = 0.28 + rng() * 0.28;
          ctx.fillRect(rng() * w, rng() * h, 14 + rng() * 24, 2.5);
        }
        ctx.globalAlpha = 1;
      } else {
        // Layered scaly plates & vertical organic bark ridges
        const plates = mode === 'pine' || mode === 'cedar' ? 140 : 120;
        for (let i = 0; i < plates; i++) {
          const x = rng() * w;
          const y = rng() * h;
          const bw = mode === 'pine' ? 9 + rng() * 14 : mode === 'cedar' ? 5 + rng() * 8 : 4 + rng() * 8;
          const bh = 28 + rng() * 96;
          ctx.fillStyle = i % 3 === 0 ? highlightHex : furrowHex;
          ctx.globalAlpha = 0.24 + rng() * 0.34;
          ctx.fillRect(x, y, bw, bh);
          if (y + bh > h) ctx.fillRect(x, y - h, bw, bh);
        }
        // Deep winding vertical bark fissures
        ctx.strokeStyle = furrowHex;
        for (let i = 0; i < 44; i++) {
          const x = rng() * w;
          ctx.globalAlpha = 0.48 + rng() * 0.35;
          ctx.lineWidth = 1.6 + rng() * 2.8;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x + (rng() - 0.5) * 16, h * 0.33, x + (rng() - 0.5) * 16, h * 0.66, x, h);
          ctx.stroke();
        }
        // Horizontal cherry-bark lenticels on Sakura trunks
        if (mode === 'sakura') {
          ctx.fillStyle = highlightHex;
          for (let i = 0; i < 75; i++) {
            ctx.globalAlpha = 0.38 + rng() * 0.3;
            ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 30, 2.6);
          }
        }
        // Damp emerald-olive moss streaks nestled vertically in ancient bark crevices
        if (mode === 'mossy') {
          for (let i = 0; i < 42; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#3e5e36' : '#527344';
            ctx.globalAlpha = 0.24 + rng() * 0.24;
            ctx.beginPath();
            ctx.ellipse(rng() * w, rng() * h, 3 + rng() * 7, 16 + rng() * 34, (rng() - 0.5) * 0.16, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
    },
    true,
    1,
    2,
  );

  const bumpMap = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#303030' : '#d0d0d0';
        ctx.globalAlpha = 0.48;
        if (mode === 'palm') {
          ctx.fillRect(rng() * w, rng() * h, 24 + rng() * 34, 4);
        } else {
          ctx.fillRect(rng() * w, rng() * h, 3 + rng() * 7, 28 + rng() * 88);
        }
      }
      ctx.globalAlpha = 1;
    },
    false,
    1,
    2,
  );

  return { map, bumpMap };
}

function makePainterlyFoliageTextures(
  baseHex: string,
  darkHex: string,
  lightHex: string,
  seed: number,
  needleStyle = false,
): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  const rng = mulberry32(seed);
  const map = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);

      // Painterly anime dappled leaf-cluster brushstrokes (wraps seamlessly)
      const count = needleStyle ? 460 : 360;
      for (let i = 0; i < count; i++) {
        const cx = rng() * w;
        const cy = rng() * h;
        const rx = needleStyle ? 3.2 + rng() * 4.5 : 6 + rng() * 11;
        const ry = needleStyle ? 10 + rng() * 15 : 4.5 + rng() * 8.5;
        const ang = rng() * Math.PI * 2;
        const roll = rng();
        ctx.fillStyle = roll < 0.36 ? darkHex : roll < 0.72 ? baseHex : lightHex;
        ctx.globalAlpha = 0.55 + rng() * 0.36;

        for (const ox of [-w, 0, w]) {
          for (const oy of [-h, 0, h]) {
            const px = cx + ox;
            const py = cy + oy;
            if (px < -24 || px > w + 24 || py < -24 || py > h + 24) continue;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      ctx.globalAlpha = 1;
    },
    true,
    2,
    2,
  );

  const bumpMap = createCanvasTex(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#7c7c7c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3c3c3c' : '#d6d6d6';
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(rng() * w, rng() * h, 4 + rng() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    false,
    2,
    2,
  );

  return { map, bumpMap };
}

/**
 * Generates an RGBA alpha-cutout stylized anime leaf-cluster sprite texture (256x256).
 * Drawn radially with distinct leaf/petal/needle tips so canopy & bush silhouettes have
 * crisp fluttering botanical edges instead of smooth clay blobs!
 */
function makeAlphaLeafClusterTexture(
  baseHex: string,
  darkHex: string,
  lightHex: string,
  style: 'broadleaf' | 'sakura' | 'maple' | 'pineNeedle',
  seed: number,
): THREE.CanvasTexture | null {
  const rng = mulberry32(seed);
  return createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;

      if (style === 'pineNeedle') {
        // Lush dense Japanese conifer needle spray fan (sunlit outer tips, rich evergreen core)
        const bursts = 14;
        for (let b = 0; b < bursts; b++) {
          const angB = (b / bursts) * Math.PI * 2 + rng() * 0.36;
          const distB = b < 3 ? rng() * 20 : 24 + rng() * 48;
          const bx = cx + Math.cos(angB) * distB;
          const by = cy + Math.sin(angB) * distB;
          const needles = 18;
          for (let n = 0; n < needles; n++) {
            const na = (n / needles) * Math.PI * 2 + rng() * 0.22;
            const nl = 28 + rng() * 28;
            const nw = 4.6 + rng() * 3.0;
            const roll = rng();
            ctx.fillStyle = b < 3 && roll < 0.42 ? darkHex : roll < 0.62 ? baseHex : lightHex;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(na);
            ctx.beginPath();
            ctx.moveTo(0, -nw * 0.55);
            ctx.quadraticCurveTo(nl * 0.55, -nw, nl, 0);
            ctx.quadraticCurveTo(nl * 0.55, nw, 0, nw * 0.55);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      } else if (style === 'sakura') {
        // Lush clustered 5-petal cherry blossoms with crisp petal notches
        const flowers = 17;
        for (let f = 0; f < flowers; f++) {
          const a = (f / flowers) * Math.PI * 2 + rng() * 0.4;
          const dist = f < 4 ? rng() * 24 : 28 + rng() * 58;
          const fx = cx + Math.cos(a) * dist;
          const fy = cy + Math.sin(a) * dist;
          const rad = 20 + rng() * 14;
          const baseRoll = rng();
          const col = f < 4 && baseRoll < 0.35 ? darkHex : baseRoll < 0.56 ? baseHex : lightHex;
          ctx.fillStyle = col;
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2 + a;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(pa);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(rad * 0.45, -rad * 0.46, rad * 0.95, -rad * 0.34, rad, -rad * 0.08);
            ctx.lineTo(rad * 0.84, 0);
            ctx.lineTo(rad, rad * 0.08);
            ctx.bezierCurveTo(rad * 0.95, rad * 0.34, rad * 0.45, rad * 0.46, 0, 0);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = darkHex;
          ctx.beginPath();
          ctx.arc(fx, fy, rad * 0.14, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (style === 'maple') {
        // Bright sunlit 5-lobe Japanese momiji autumn maple leaf spray
        const leaves = 18;
        for (let l = 0; l < leaves; l++) {
          const a = (l / leaves) * Math.PI * 2 + rng() * 0.35;
          const dist = l < 4 ? rng() * 24 : 26 + rng() * 56;
          const lx = cx + Math.cos(a) * dist;
          const ly = cy + Math.sin(a) * dist;
          const s = 24 + rng() * 14;
          const roll = rng();
          ctx.fillStyle = l < 4 && roll < 0.3 ? darkHex : roll < 0.55 ? baseHex : lightHex;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(a + (rng() - 0.5) * 0.6);
          for (const lobeAng of [-1.05, -0.52, 0, 0.52, 1.05]) {
            const ll = lobeAng === 0 ? s * 1.15 : Math.abs(lobeAng) < 0.7 ? s * 0.94 : s * 0.68;
            ctx.save();
            ctx.rotate(lobeAng);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(ll * 0.45, -s * 0.25, ll, 0);
            ctx.quadraticCurveTo(ll * 0.45, s * 0.25, 0, 0);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
      } else {
        // Lush Ghibli/Naruto broadleaf cluster: overlapping pointed ovate oak/forest leaves with subtle vein sheen
        const leaves = 36;
        for (let l = 0; l < leaves; l++) {
          const a = (l / leaves) * Math.PI * 2 + rng() * 0.34;
          const dist = l < 8 ? rng() * 30 : 24 + rng() * 62;
          const lx = cx + Math.cos(a) * dist;
          const ly = cy + Math.sin(a) * dist;
          const len = 30 + rng() * 22;
          const wid = 15 + rng() * 9.5;
          const roll = rng();
          ctx.fillStyle = l < 8 && roll < 0.36 ? darkHex : roll < 0.6 ? baseHex : lightHex;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(a + (rng() - 0.5) * 0.65);
          ctx.beginPath();
          ctx.moveTo(-len * 0.3, 0);
          ctx.quadraticCurveTo(len * 0.2, -wid, len * 0.78, 0);
          ctx.quadraticCurveTo(len * 0.2, wid, -len * 0.3, 0);
          ctx.fill();
          ctx.strokeStyle = roll >= 0.6 ? baseHex : darkHex;
          ctx.globalAlpha = 0.26;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-len * 0.22, 0);
          ctx.lineTo(len * 0.62, 0);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.restore();
        }
      }
    },
    true,
    1,
    1,
    true,
  );
}

/** Procedural geological rock albedo & bump maps per village biome. */
function makeRockBiomeMaterial(style: RockBiomeStyle): THREE.MeshStandardMaterial {
  const cfg: Record<
    RockBiomeStyle,
    { base: string; vein: string; hi: string; accent: string; strata: boolean; rough: number; seed: number }
  > = {
    granite: {
      base: '#7a8086',
      vein: '#474d54',
      hi: '#adb5bc',
      accent: '#586e56',
      strata: false,
      rough: 0.9,
      seed: 101,
    },
    sandstone: {
      base: '#c98e5b',
      vein: '#945b33',
      hi: '#e3b888',
      accent: '#b47444',
      strata: true,
      rough: 0.92,
      seed: 202,
    },
    river: {
      base: '#7a7b75',
      vein: '#4c4e49',
      hi: '#a3a59c',
      accent: '#4e6f45',
      strata: false,
      rough: 0.88,
      seed: 303,
    },
    karst: {
      base: '#68767d',
      vein: '#38464d',
      hi: '#93a3aa',
      accent: '#3e6650',
      strata: false,
      rough: 0.84,
      seed: 404,
    },
    canyon: {
      base: '#9c8674',
      vein: '#675346',
      hi: '#c4b19d',
      accent: '#a95c44',
      strata: true,
      rough: 0.92,
      seed: 505,
    },
  };
  const c = cfg[style];
  const rng = mulberry32(c.seed);

  const map = createCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = c.base;
      ctx.fillRect(0, 0, w, h);

      if (c.strata) {
        // Horizontal sedimentary bedding strata bands with subtle organic wave
        let y = 0;
        let idx = 0;
        while (y < h) {
          const bh = 8 + rng() * 20;
          ctx.fillStyle = idx % 4 === 0 ? c.vein : idx % 4 === 2 ? c.hi : idx % 5 === 0 ? c.accent : c.base;
          ctx.globalAlpha = 0.45 + rng() * 0.35;
          ctx.fillRect(0, y, w, bh);
          y += bh;
          idx++;
        }
        // Fine horizontal erosion crevices
        ctx.strokeStyle = c.vein;
        for (let i = 0; i < 24; i++) {
          const ly = rng() * h;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1.2 + rng() * 1.8;
          ctx.beginPath();
          ctx.moveTo(0, ly);
          ctx.bezierCurveTo(w * 0.33, ly + (rng() - 0.5) * 6, w * 0.66, ly + (rng() - 0.5) * 6, w, ly);
          ctx.stroke();
        }
      } else {
        // Mineral grain speckles, angular facet mottling & subtle lichen/moss pockets
        for (let i = 0; i < 180; i++) {
          ctx.fillStyle = i % 3 === 0 ? c.hi : i % 3 === 1 ? c.vein : c.accent;
          ctx.globalAlpha = i % 3 === 2 ? 0.14 + rng() * 0.16 : 0.2 + rng() * 0.28;
          ctx.beginPath();
          ctx.ellipse(rng() * w, rng() * h, 6 + rng() * 22, 4 + rng() * 16, rng() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
        // Fractured granite / karst crack veins
        ctx.strokeStyle = c.vein;
        for (let i = 0; i < 20; i++) {
          const sx = rng() * w;
          const sy = rng() * h;
          ctx.globalAlpha = 0.42 + rng() * 0.28;
          ctx.lineWidth = 1.4 + rng() * 2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (rng() - 0.5) * 70, sy + (rng() - 0.5) * 70);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
    true,
    1.5,
    1.5,
  );

  const bumpMap = createCanvasTex(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#383838' : '#cbcbcb';
        ctx.globalAlpha = 0.42;
        if (c.strata) {
          ctx.fillRect(0, rng() * h, w, 3 + rng() * 8);
        } else {
          ctx.beginPath();
          ctx.arc(rng() * w, rng() * h, 3 + rng() * 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
    false,
    1.5,
    1.5,
  );

  return new THREE.MeshStandardMaterial({
    color: map ? 0xffffff : new THREE.Color(c.base).getHex(),
    ...(map ? { map } : {}),
    ...(bumpMap ? { bumpMap, bumpScale: 0.14 } : {}),
    roughness: c.rough,
    metalness: 0.03,
  });
}

function makeSpeciesTriplet(
  shadowHex: string,
  midHex: string,
  hiHex: string,
  seed: number,
  cardStyle: 'broadleaf' | 'sakura' | 'maple' | 'pineNeedle',
): FoliageToneTriplet {
  const needleStyle = cardStyle === 'pineNeedle';
  const deepCol = new THREE.Color(shadowHex).multiplyScalar(0.74);
  const sunlitCol = new THREE.Color(hiHex).lerp(new THREE.Color('#f7e8b8'), 0.18);
  const deepHex = `#${deepCol.getHexString()}`;
  const sunlitHex = `#${sunlitCol.getHexString()}`;

  const sTex = makePainterlyFoliageTextures(shadowHex, deepHex, midHex, seed, needleStyle);
  const mTex = makePainterlyFoliageTextures(midHex, shadowHex, hiHex, seed + 7, needleStyle);
  const hTex = makePainterlyFoliageTextures(hiHex, midHex, sunlitHex, seed + 13, needleStyle);

  const cardMidTex = makeAlphaLeafClusterTexture(midHex, shadowHex, hiHex, cardStyle, seed + 29);
  const cardLightTex = makeAlphaLeafClusterTexture(hiHex, midHex, sunlitHex, cardStyle, seed + 43);

  const makeMat = (
    tex: { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null },
    fallbackHex: string,
    roughness: number,
    bumpScale: number,
  ) =>
    new THREE.MeshStandardMaterial({
      color: tex.map ? 0xffffff : new THREE.Color(fallbackHex).getHex(),
      ...(tex.map ? { map: tex.map } : {}),
      ...(tex.bumpMap ? { bumpMap: tex.bumpMap, bumpScale } : {}),
      roughness,
      metalness: 0.01,
    });

  const makeCardMat = (tex: THREE.CanvasTexture | null, fallbackHex: string) =>
    new THREE.MeshStandardMaterial({
      color: tex ? 0xffffff : new THREE.Color(fallbackHex).getHex(),
      ...(tex ? { map: tex, alphaTest: 0.45 } : {}),
      roughness: 0.86,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });

  return {
    shadow: makeMat(sTex, shadowHex, 0.94, 0.11),
    mid: makeMat(mTex, midHex, 0.91, 0.11),
    highlight: makeMat(hTex, hiHex, 0.89, 0.09),
    leafCardMid: makeCardMat(cardMidTex, midHex),
    leafCardLight: makeCardMat(cardLightTex, hiHex),
  };
}

export function getFoliageMaterials(): FoliageMaterialCache {
  if (cachedMats) return cachedMats;

  const hw = makeBarkTextures('#634938', '#3c2a1f', '#80624d', 'hardwood');
  const sk = makeBarkTextures('#5c413a', '#382421', '#85625a', 'sakura');
  const pn = makeBarkTextures('#4d392e', '#281c16', '#6e5242', 'pine');
  const cd = makeBarkTextures('#6b4432', '#3d2318', '#8d6049', 'cedar');
  const pm = makeBarkTextures('#8b6b49', '#4f3822', '#b08e68', 'palm');
  const ms = makeBarkTextures('#524032', '#2e221a', '#705a46', 'mossy');

  const makeBarkMat = (
    tex: { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null },
    fallbackHex: number,
  ) =>
    new THREE.MeshStandardMaterial({
      color: tex.map ? 0xffffff : fallbackHex,
      ...(tex.map ? { map: tex.map } : {}),
      ...(tex.bumpMap ? { bumpMap: tex.bumpMap, bumpScale: 0.18 } : {}),
      roughness: 0.92,
      metalness: 0.02,
    });

  const species: Record<FoliageSpeciesId, FoliageToneTriplet> = {
    sakura: makeSpeciesTriplet('#b66a84', '#e89bb5', '#f9cddc', 101, 'sakura'),
    konohaGreen: makeSpeciesTriplet('#275432', '#468247', '#71a854', 202, 'broadleaf'),
    maple: makeSpeciesTriplet('#7d2621', '#bf4928', '#e38a35', 303, 'maple'),
    kumoPine: makeSpeciesTriplet('#1b3e32', '#2e6248', '#4e8a5f', 404, 'pineNeedle'),
    kiriPine: makeSpeciesTriplet('#183a30', '#295944', '#467c5c', 505, 'pineNeedle'),
    sunaPalm: makeSpeciesTriplet('#2c4f24', '#426e2e', '#638c3c', 606, 'pineNeedle'),
    iwaJuniper: makeSpeciesTriplet('#2a452a', '#436839', '#658a49', 707, 'pineNeedle'),
  };

  const makeDoubleSide = (base: THREE.MeshStandardMaterial) => {
    const m = base.clone();
    m.side = THREE.DoubleSide;
    return m;
  };

  cachedMats = {
    barkHardwood: makeBarkMat(hw, 0x634938),
    barkSakura: makeBarkMat(sk, 0x5c413a),
    barkPine: makeBarkMat(pn, 0x4d392e),
    barkKumoCedar: makeBarkMat(cd, 0x6b4432),
    barkPalm: makeBarkMat(pm, 0x8b6b49),
    barkDeadwood: makeBarkMat(hw, 0x8a7d6d),
    barkMossy: makeBarkMat(ms, 0x524032),
    hangingMoss: new THREE.MeshStandardMaterial({
      color: 0x7c9978,
      roughness: 0.92,
      metalness: 0.01,
      side: THREE.DoubleSide,
    }),
    lianaVine: new THREE.MeshStandardMaterial({ color: 0x3f5e34, roughness: 0.88, metalness: 0.01 }),
    bambooCulm: new THREE.MeshStandardMaterial({ color: 0x5a8e46, roughness: 0.52, metalness: 0.04 }),
    bambooNode: new THREE.MeshStandardMaterial({ color: 0xb1be86, roughness: 0.7, metalness: 0.03 }),
    bambooLeafBright: new THREE.MeshStandardMaterial({
      color: 0x6ea650,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    bambooLeafDeep: new THREE.MeshStandardMaterial({
      color: 0x3b6a35,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    palmCrownFibers: new THREE.MeshStandardMaterial({ color: 0x573c25, roughness: 0.96, metalness: 0.01 }),
    palmDatesGold: new THREE.MeshStandardMaterial({ color: 0xd99b32, roughness: 0.56, metalness: 0.08 }),
    palmRachis: new THREE.MeshStandardMaterial({ color: 0x72803a, roughness: 0.76, metalness: 0.02 }),
    cattailVelvet: new THREE.MeshStandardMaterial({ color: 0x5a3420, roughness: 0.95, metalness: 0.01 }),
    lotusPetalPink: new THREE.MeshStandardMaterial({
      color: 0xf4a5bc,
      roughness: 0.62,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    lotusPetalCream: new THREE.MeshStandardMaterial({
      color: 0xfdf4e6,
      roughness: 0.62,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    lotusCenterGold: new THREE.MeshStandardMaterial({ color: 0xe6ba3c, roughness: 0.68, metalness: 0.05 }),
    lilyPadGreen: new THREE.MeshStandardMaterial({
      color: 0x457947,
      roughness: 0.64,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    reedGreen: new THREE.MeshStandardMaterial({
      color: 0x487645,
      roughness: 0.8,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    reedDark: new THREE.MeshStandardMaterial({
      color: 0x2c4f32,
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    agaveBlade: new THREE.MeshStandardMaterial({
      color: 0x4c784c,
      roughness: 0.74,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    agaveTip: new THREE.MeshStandardMaterial({ color: 0x483121, roughness: 0.84, metalness: 0.03 }),
    palmFrondOuter: makeDoubleSide(species.sunaPalm.mid),
    palmFrondInner: makeDoubleSide(species.sunaPalm.highlight),
    fernFrondOuter: makeDoubleSide(species.kiriPine.mid),
    fernFrondInner: makeDoubleSide(species.kiriPine.highlight),
    blossomPink: new THREE.MeshStandardMaterial({ color: 0xf59bb8, roughness: 0.72, metalness: 0.01 }),
    blossomCream: new THREE.MeshStandardMaterial({ color: 0xfbf3e4, roughness: 0.72, metalness: 0.01 }),
    berryCrimson: new THREE.MeshStandardMaterial({ color: 0xc93a32, roughness: 0.55, metalness: 0.05 }),
    mushroomCap: new THREE.MeshStandardMaterial({ color: 0xb67b56, roughness: 0.72, metalness: 0.02 }),
    mushroomStem: new THREE.MeshStandardMaterial({ color: 0xede5d4, roughness: 0.86, metalness: 0.01 }),
    rocks: {
      granite: makeRockBiomeMaterial('granite'),
      sandstone: makeRockBiomeMaterial('sandstone'),
      river: makeRockBiomeMaterial('river'),
      karst: makeRockBiomeMaterial('karst'),
      canyon: makeRockBiomeMaterial('canyon'),
    },
    species,
  };

  return cachedMats;
}

// ============================================================================
// CORE ORGANIC GEOMETRY BUILDERS (SPLINE TRUNKS, LEAF CARDS, CHISELED ROCKS)
// ============================================================================

/**
 * Watertight tapered curved tube along a CatmullRomCurve3 using parallel transport frames
 * so curved trunks, roots, and forked branches never twist, kink, or produce NaN normals.
 */
export function createTaperedSplineGeo(
  curve: THREE.CatmullRomCurve3,
  rStart: number,
  rEnd: number,
  tubularSegs = 12,
  radialSegs = 8,
  opts: { rootFlare?: boolean; barkRings?: number; fluting?: number } = {},
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const points = curve.getPoints(tubularSegs);
  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i <= tubularSegs; i++) {
    tangents.push(curve.getTangent(i / tubularSegs).normalize());
  }

  // Parallel transport frame initialization
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  const ref = Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const n0 = new THREE.Vector3().crossVectors(tangents[0], ref).normalize();
  const b0 = new THREE.Vector3().crossVectors(tangents[0], n0).normalize();
  normals.push(n0);
  binormals.push(b0);

  const axis = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  for (let i = 1; i <= tubularSegs; i++) {
    const prevT = tangents[i - 1];
    const currT = tangents[i];
    axis.crossVectors(prevT, currT);
    const prevN = normals[i - 1].clone();
    if (axis.lengthSq() > 1e-8) {
      axis.normalize();
      const dot = THREE.MathUtils.clamp(prevT.dot(currT), -1, 1);
      quat.setFromAxisAngle(axis, Math.acos(dot));
      prevN.applyQuaternion(quat).normalize();
    }
    const currB = new THREE.Vector3().crossVectors(currT, prevN).normalize();
    normals.push(prevN);
    binormals.push(currB);
  }

  const totalLen = Math.max(0.2, curve.getLength());
  const vPerMeter = 0.55;
  // Scale horizontal UV repeat by trunk circumference so massive trunks never stretch bark sideways!
  const uRepeat = Math.max(1, Math.round(rStart * 4.2));

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = points[i];
    const n = normals[i];
    const b = binormals[i];
    const baseR = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
    const flareFactor = opts.rootFlare ? 1.0 + Math.pow(Math.max(0, 1 - t * 3.2), 2.2) * 0.48 : 1.0;
    const ringWave = opts.barkRings ? 1.0 + Math.sin(t * opts.barkRings * Math.PI * 2) * 0.085 : 1.0;

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const rootFlute = opts.rootFlare
        ? 1.0 + Math.cos(theta * 5) * Math.pow(Math.max(0, 1 - t * 3.0), 2.0) * 0.18
        : 1.0;
      const trunkFlute = opts.fluting
        ? 1.0 + Math.sin(theta * opts.fluting + t * 3.5) * 0.085 * (1 - t * 0.45)
        : 1.0;
      const r = Math.max(0.008, baseR * flareFactor * rootFlute * trunkFlute * ringWave);
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      const vx = p.x + (n.x * cos + b.x * sin) * r;
      const vy = p.y + (n.y * cos + b.y * sin) * r;
      const vz = p.z + (n.z * cos + b.z * sin) * r;
      positions.push(vx, vy, vz);
      uvs.push(u * uRepeat, t * totalLen * vPerMeter);
    }
  }

  const ringStride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Cap top end so branches are watertight
  const topCenterIdx = positions.length / 3;
  const topP = points[tubularSegs];
  positions.push(topP.x, topP.y, topP.z);
  uvs.push(0.5, totalLen * vPerMeter);
  const lastRingStart = tubularSegs * ringStride;
  for (let j = 0; j < radialSegs; j++) {
    indices.push(lastRingStart + j, topCenterIdx, lastRingStart + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Organic multi-lobed sculpted botanical foliage cloud (inner shaded volume core).
 */
export function createFoliageCloudGeo(
  rx: number,
  ry: number,
  rz: number,
  seed: number,
  detail = 2,
  flatBottom = 0.35,
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.getAttribute('position');
  const p1 = seed * 1.37;
  const p2 = seed * 2.91;
  const p3 = seed * 4.13;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);

    const lobe1 = Math.sin(vx * 3.2 + p1) * Math.cos(vz * 2.9 - p2) * 0.17;
    const lobe2 = Math.sin((vx + vz) * 4.8 + p3) * Math.sin(vy * 3.8 + p1) * 0.1;
    const ruffle = Math.cos(Math.atan2(vz, vx) * 5.0 + p2) * 0.075 * (1 - Math.abs(vy));
    const radial = 1.0 + lobe1 + lobe2 + ruffle;

    const sculptedY = vy < 0 ? vy * (1.0 - flatBottom) : vy * (1.0 + Math.max(0, lobe1) * 0.38);
    pos.setXYZ(i, vx * rx * radial, sculptedY * ry * radial, vz * rz * radial);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds ONE single merged BufferGeometry of crossed alpha-cutout stylized leaf-cluster cards
 * sprouting organically across a canopy/bush silhouette, with Ghibli/Genshin outward-biased
 * spherical vertex normals so the foliage lights softly and seamlessly without flat card seams!
 */
export interface LeafCardPlacement {
  pos: THREE.Vector3;
  size: number;
  yaw: number;
  pitch: number;
  roll: number;
  /** Optional canopy center for soft spherical radial normals */
  canopyCenter: THREE.Vector3;
}

export function buildMergedLeafCardsGeo(cards: LeafCardPlacement[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  // Slightly cupped 2-plane bent card (2 quads = 4 tris per card) for rich 3D depth from every angle
  const localVerts: Array<[number, number, number, number, number]> = [
    [-0.5, -0.5, 0.06, 0, 0],
    [0.0, -0.5, -0.05, 0.5, 0],
    [0.5, -0.5, 0.06, 1, 0],
    [-0.5, 0.5, 0.06, 0, 1],
    [0.0, 0.5, -0.05, 0.5, 1],
    [0.5, 0.5, 0.06, 1, 1],
  ];

  for (const c of cards) {
    euler.set(c.pitch, c.yaw, c.roll, 'YXZ');
    quat.setFromEuler(euler);

    const base = positions.length / 3;
    for (const [lx, ly, lz, u, vv] of localVerts) {
      v.set(lx * c.size, ly * c.size, lz * c.size).applyQuaternion(quat).add(c.pos);
      positions.push(v.x, v.y, v.z);
      uvs.push(u, vv);

      // Soft outward-and-upward Ghibli/anime canopy normal (eliminates harsh planar card shading!)
      n.subVectors(v, c.canopyCenter);
      n.y = n.y * 0.85 + c.size * 0.48;
      if (n.lengthSq() < 1e-6) n.set(0, 1, 0);
      n.normalize();
      normals.push(n.x, n.y, n.z);
    }

    indices.push(
      base + 0, base + 1, base + 3,
      base + 1, base + 4, base + 3,
      base + 1, base + 2, base + 4,
      base + 2, base + 5, base + 4,
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Helper to drape tangential alpha-cutout leaf-cluster cards evenly across the ENTIRE
 * outer silhouette shell (upper dome + full equatorial sides + lower rim) of a foliage puff!
 * Automatically splits sunlit top cards vs shaded lower/side cards for seamless anime volume.
 */
export function scatterCardsOnPuff(
  midTarget: LeafCardPlacement[],
  center: THREE.Vector3,
  rx: number,
  ry: number,
  rz: number,
  canopyCenter: THREE.Vector3,
  count: number,
  cardSize: number,
  rng: () => number,
  lightTarget?: LeafCardPlacement[],
): void {
  const goldenAngle = 2.39996323;
  const phase = rng() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    // Full shell distribution from upper crown (phi=0.45) around equator (1.57) to drooping lower rim (1.88)
    const frac = (i + 0.5) / count;
    const phi = 0.45 + frac * 1.42 + (rng() - 0.5) * 0.18;
    const theta = phase + i * goldenAngle + (rng() - 0.5) * 0.35;
    const sx = Math.sin(phi) * Math.cos(theta);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(theta);

    // Seat cards flush onto the outer foliage silhouette so leaves break up every polygonal edge
    const shell = 0.88 + rng() * 0.14;
    const pos = new THREE.Vector3(
      center.x + sx * rx * shell,
      center.y + sy * ry * (sy < 0 ? 0.56 : 0.86),
      center.z + sz * rz * shell,
    );

    // Orient card tangentially outward along the surface normal (zero edge-on mohawk spikes!)
    const yaw = Math.atan2(sx, sz) + (rng() - 0.5) * 0.5;
    const pitch = -(Math.PI * 0.5 - phi) * 0.78 + (rng() - 0.5) * 0.32;
    const roll = rng() * Math.PI * 2;

    const dest = lightTarget && phi < 1.08 ? lightTarget : midTarget;
    dest.push({
      pos,
      size: cardSize * (0.94 + rng() * 0.34),
      yaw,
      pitch,
      roll,
      canopyCenter,
    });
  }
}

/** Graceful swaying crossed coastal hanging-moss garland (replaces rigid icicle cones!). */
export function createHangingMossDrapeGeo(length: number, width: number, seed: number): THREE.BufferGeometry {
  const rng = mulberry32(seed);
  const segs = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const swayX = (rng() - 0.5) * length * 0.24;
  const swayZ = (rng() - 0.5) * length * 0.24;

  // Two gently twisted crossed organic ragged ribbons
  for (let plane = 0; plane < 2; plane++) {
    const base = positions.length / 3;
    const ang = plane * Math.PI * 0.5 + rng() * 0.4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const y = -t * length;
      const bend = Math.sin(t * Math.PI * 0.9) * 0.5 + t * t * 0.65;
      const cx = swayX * bend + Math.sin(t * 7.5 + seed) * width * 0.28;
      const cz = swayZ * bend + Math.cos(t * 6.2 + seed) * width * 0.28;
      // Ragged organic moss garland width tapering to wispy strands at bottom
      const w = width * (1.0 - t * 0.86) * (0.78 + Math.sin(t * 13 + seed + plane) * 0.24);
      positions.push(cx - ca * w, y, cz - sa * w);
      positions.push(cx + ca * w, y, cz + sa * w);
      uvs.push(0, t, 1, t);
    }

    for (let i = 0; i < segs; i++) {
      const a = base + i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Tri-planar UV projection for rocks so strata textures never pinch into bullseye rings on top! */
export function applyTriplanarRockUVs(geo: THREE.BufferGeometry, uvScale = 0.5): void {
  geo.computeVertexNormals();
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  let uv = geo.getAttribute('uv');
  if (!uv) {
    uv = new THREE.Float32BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute('uv', uv);
  }
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (ny >= nx && ny >= nz) {
      uv.setXY(i, x * uvScale + 0.5, z * uvScale + 0.5);
    } else if (nx >= nz) {
      uv.setXY(i, z * uvScale + 0.5, y * uvScale + 0.5);
    } else {
      uv.setXY(i, x * uvScale + 0.5, y * uvScale + 0.5);
    }
  }
  uv.needsUpdate = true;
}

/**
 * True AAA Chiseled Geological Rock / Boulder Builder (replaces round clay potatoes!).
 * Applies seeded Voronoi-style planar fracture cuts + village-specific geological strata
 * or vertical karst fluting + crisp faceted flat-shaded normals & tri-planar UVs.
 */
export function buildAAARock(opts: {
  rx: number;
  ry: number;
  rz: number;
  style: RockBiomeStyle;
  mat?: THREE.Material;
  inkLine?: THREE.LineBasicMaterial | null;
  seed?: number;
  name?: string;
  withMossCap?: boolean;
  mossSpecies?: FoliageSpeciesId;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 7);
  const g = new THREE.Group();
  g.name = opts.name ?? `AAA_Rock_${opts.style}`;

  // Use detail=2 icosahedron then planar-slice it for crisp chiseled anime boulder facets
  const baseGeo = new THREE.IcosahedronGeometry(1, 2);
  const pos = baseGeo.getAttribute('position');

  // Generate 10 seeded cleavage cutting planes for authentic angular chiseled facets
  const planes: Array<{ nx: number; ny: number; nz: number; d: number }> = [];
  const planeCount = opts.style === 'river' ? 8 : 11;
  for (let p = 0; p < planeCount; p++) {
    const theta = (p / planeCount) * Math.PI * 2 + rng() * 0.7;
    const elev =
      opts.style === 'karst'
        ? (rng() - 0.3) * 0.55 // steep vertical crag faces
        : opts.style === 'sandstone' || opts.style === 'canyon'
          ? (rng() - 0.5) * 1.1
          : (rng() - 0.35) * 1.25;
    const cn = new THREE.Vector3(
      Math.cos(theta) * Math.cos(elev),
      Math.sin(elev),
      Math.sin(theta) * Math.cos(elev),
    ).normalize();
    const d = 0.74 + rng() * 0.24;
    planes.push({ nx: cn.x, ny: cn.y, nz: cn.z, d });
  }

  let minY = Infinity;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    // Chisel vertex smoothly against cleavage planes (creates flat fractured rock faces & crisp ridges)
    for (const pl of planes) {
      const dot = vx * pl.nx + vy * pl.ny + vz * pl.nz;
      if (dot > pl.d) {
        const push = (dot - pl.d) * (opts.style === 'river' ? 0.62 : 0.88);
        vx -= pl.nx * push;
        vy -= pl.ny * push;
        vz -= pl.nz * push;
      }
    }

    // Village-specific geological profile
    if (opts.style === 'sandstone' || opts.style === 'canyon') {
      // Stepped horizontal sedimentary strata ledges
      const shelf = Math.sin(vy * 8.5 + (opts.seed ?? 1)) * 0.085;
      const flare = vy < -0.25 ? 1.12 : 1.0;
      vx = vx * (1 + shelf) * flare;
      vz = vz * (1 + shelf) * flare;
      // Flatten top slightly into a stepped mesa cap
      if (vy > 0.52) vy = 0.52 + (vy - 0.52) * 0.42;
    } else if (opts.style === 'karst') {
      // Dramatic vertical coastal karst pinnacle taper & fluted ridges
      const taper = 1.14 - Math.max(0, vy + 0.5) * 0.3;
      const flute = 1.0 + Math.sin(Math.atan2(vz, vx) * 5.0 + (opts.seed ?? 1)) * 0.09;
      vx *= taper * flute;
      vz *= taper * flute;
    } else if (opts.style === 'granite') {
      // Sharp alpine fractured ridge crest
      const flare = vy < -0.2 ? 1.15 : 1.0 - Math.max(0, vy) * 0.16;
      vx *= flare;
      vz *= flare;
    } else {
      // River stone: wider grounded base, soft worn corners
      const flare = vy < 0 ? 1.12 : 1.0;
      vx *= flare;
      vz *= flare;
    }

    // Flatten underside so boulder embeds cleanly into terrain with zero floating gap
    const groundedY = vy < -0.52 ? -0.52 + (vy + 0.52) * 0.18 : vy;
    const fx = vx * opts.rx;
    const fy = groundedY * opts.ry;
    const fz = vz * opts.rz;
    pos.setXYZ(i, fx, fy, fz);
    if (fy < minY) minY = fy;
  }

  // Shift geometry so bottom rests cleanly at y = 0
  baseGeo.translate(0, -minY, 0);

  // Ensure non-indexed for crisp chiseled flat-facet anime normals (without warning if already non-indexed)
  const finalGeo = opts.style !== 'river' && baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
  applyTriplanarRockUVs(finalGeo, 0.55);

  const rockMat = opts.mat ?? mats.rocks[opts.style];
  const rockMesh = new THREE.Mesh(finalGeo, rockMat);
  rockMesh.name = `${g.name}_Body`;
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;
  if (opts.inkLine) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(finalGeo, 34), opts.inkLine);
    edges.name = 'Ink_Edges';
    edges.renderOrder = 2;
    rockMesh.add(edges);
  }
  g.add(rockMesh);

  // Optional nestled painterly moss cap draped naturally over upper rock ledges + crisp foliage cards
  if (opts.withMossCap) {
    const sp = opts.mossSpecies ?? (opts.style === 'karst' ? 'kiriPine' : 'konohaGreen');
    const tone = mats.species[sp];
    finalGeo.computeBoundingBox();
    const topY = finalGeo.boundingBox ? finalGeo.boundingBox.max.y : opts.ry * 1.4;
    const mx = (rng() - 0.5) * opts.rx * 0.12;
    const mz = (rng() - 0.5) * opts.rz * 0.12;
    const mRx = opts.rx * 0.78;
    const mRy = Math.max(0.08, opts.ry * 0.2);
    const mRz = opts.rz * 0.74;
    const mGeo = createFoliageCloudGeo(mRx, mRy, mRz, (opts.seed ?? 1) + 4.3, 2, 0.55);
    const moss = new THREE.Mesh(mGeo, tone.mid);
    moss.name = 'Boulder_Moss_Cap';
    moss.position.set(mx, topY * 0.84, mz);
    moss.castShadow = true;
    moss.receiveShadow = true;
    g.add(moss);

    const hiMoss = new THREE.Mesh(
      createFoliageCloudGeo(opts.rx * 0.46, Math.max(0.06, opts.ry * 0.14), opts.rz * 0.44, (opts.seed ?? 1) + 9.1, 1, 0.5),
      tone.highlight,
    );
    hiMoss.position.set(mx + opts.rx * 0.14, topY * 0.92, mz - opts.rz * 0.1);
    hiMoss.castShadow = true;
    hiMoss.receiveShadow = true;
    g.add(hiMoss);

    // Subtle painterly leaf-tuft cards hugging the moss cap rim so rocks look truly overgrown
    const mossMidCards: LeafCardPlacement[] = [];
    const mossLightCards: LeafCardPlacement[] = [];
    const mossCenter = new THREE.Vector3(mx, topY * 0.78, mz);
    scatterCardsOnPuff(
      mossMidCards,
      moss.position,
      mRx * 0.92,
      mRy * 1.1,
      mRz * 0.92,
      mossCenter,
      5,
      Math.max(0.18, Math.min(opts.rx, opts.rz) * 0.62),
      rng,
      mossLightCards,
    );
    if (mossMidCards.length > 0) {
      g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(mossMidCards), tone.leafCardMid, 'Boulder_Moss_Cards_Mid'));
    }
    if (mossLightCards.length > 0) {
      g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(mossLightCards), tone.leafCardLight, 'Boulder_Moss_Cards_Light'));
    }
  }

  return g;
}

function makeBotanicalMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  name: string,
  inkLine?: THREE.LineBasicMaterial | null,
  edgeAngle = 52,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  if (inkLine) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeAngle), inkLine);
    edges.name = 'Ink_Edges';
    edges.renderOrder = 2;
    m.add(edges);
  }
  return m;
}

// ============================================================================
// 1. AAA BROADLEAF TREE (KONOHA SAKURA, LUSH EMERALD OAK, AUTUMN MAPLE)
// ============================================================================

export function buildAAABroadleafTree(opts: {
  species: 'sakura' | 'konohaGreen' | 'maple';
  radius?: number;
  height?: number;
  seed?: number;
  inkLine?: THREE.LineBasicMaterial | null;
  highDetail?: boolean;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 11);
  const radius = opts.radius ?? 1.2;
  const height = opts.height ?? 4.2;
  const detail = opts.highDetail ? 2 : 1;
  const tone = mats.species[opts.species];
  const barkMat = opts.species === 'sakura' ? mats.barkSakura : mats.barkHardwood;

  const g = new THREE.Group();
  g.name = `AAA_Broadleaf_${opts.species}`;

  // Sinuous organic curved main trunk with bark fluting
  const splitH = height * 0.41;
  const swayX = (rng() - 0.5) * radius * 0.48;
  const swayZ = (rng() - 0.5) * radius * 0.48;
  const baseR = Math.max(0.13, radius * 0.22);
  const splitR = baseR * 0.62;

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(swayX * 0.45, splitH * 0.34, swayZ * 0.45),
    new THREE.Vector3(swayX * 0.94, splitH * 0.72, swayZ * 0.86),
    new THREE.Vector3(swayX, splitH, swayZ),
  ]);
  const trunkGeo = createTaperedSplineGeo(trunkCurve, baseR, splitR, 10, 9, { rootFlare: true, fluting: 4 });
  g.add(makeBotanicalMesh(trunkGeo, barkMat, 'Tree_Curved_Trunk'));

  // Exposed surface root buttress claws gripping the ground
  const rootCount = opts.highDetail ? 5 : 4;
  for (let r = 0; r < rootCount; r++) {
    const a = (r / rootCount) * Math.PI * 2 + rng() * 0.45;
    const rootLen = baseR * (1.95 + rng() * 0.8);
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * baseR * 0.55, splitH * 0.15, Math.sin(a) * baseR * 0.55),
      new THREE.Vector3(Math.cos(a) * rootLen * 0.62, splitH * 0.055, Math.sin(a) * rootLen * 0.62),
      new THREE.Vector3(Math.cos(a) * rootLen, 0.015, Math.sin(a) * rootLen),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(rCurve, baseR * 0.44, baseR * 0.1, 5, 6), barkMat, `Tree_Root_${r}`));
  }

  // Primary gnarled limbs forking out from trunk crown + secondary twigs
  const branchCount = opts.highDetail ? 5 : 4;
  const crownTopY = height * 0.87;
  const crownCenter = new THREE.Vector3(swayX, splitH + (crownTopY - splitH) * 0.55, swayZ);
  const splitCenter = new THREE.Vector3(swayX, splitH, swayZ);

  // Rising leader limb
  const leaderTip = new THREE.Vector3(
    swayX + (rng() - 0.5) * radius * 0.26,
    height * 0.79,
    swayZ + (rng() - 0.5) * radius * 0.26,
  );
  const leaderCurve = new THREE.CatmullRomCurve3([
    splitCenter.clone().add(new THREE.Vector3(0, -0.08, 0)),
    splitCenter.clone().lerp(leaderTip, 0.5).add(new THREE.Vector3((rng() - 0.5) * 0.14, 0.06, (rng() - 0.5) * 0.14)),
    leaderTip,
  ]);
  g.add(makeBotanicalMesh(createTaperedSplineGeo(leaderCurve, splitR * 0.72, splitR * 0.22, 6, 6), barkMat, 'Tree_Leader_Limb'));

  const leafAnchors: Array<{ pos: THREE.Vector3; rad: number; tier: 'shadow' | 'mid' | 'highlight' }> = [
    { pos: leaderTip.clone().add(new THREE.Vector3(0, radius * 0.16, 0)), rad: radius * 0.52, tier: 'highlight' },
    { pos: leaderTip.clone().add(new THREE.Vector3(radius * 0.16, -radius * 0.06, -radius * 0.12)), rad: radius * 0.46, tier: 'mid' },
    { pos: leaderTip.clone().add(new THREE.Vector3(-radius * 0.16, -radius * 0.05, radius * 0.14)), rad: radius * 0.44, tier: 'mid' },
  ];

  for (let b = 0; b < branchCount; b++) {
    const yaw = (b / branchCount) * Math.PI * 2 + rng() * 0.45;
    const reach = radius * (0.64 + rng() * 0.3);
    const tipY = splitH + (crownTopY - splitH) * (0.42 + rng() * 0.38);
    const startY = splitH - radius * 0.08 - (b % 2) * radius * 0.12;
    const p0 = new THREE.Vector3(swayX * 0.92, startY, swayZ * 0.92);
    const p1 = new THREE.Vector3(
      swayX + Math.cos(yaw) * reach * 0.52,
      THREE.MathUtils.lerp(startY, tipY, 0.56) + radius * 0.07,
      swayZ + Math.sin(yaw) * reach * 0.52,
    );
    const p2 = new THREE.Vector3(swayX + Math.cos(yaw) * reach, tipY, swayZ + Math.sin(yaw) * reach);

    g.add(makeBotanicalMesh(createTaperedSplineGeo(new THREE.CatmullRomCurve3([p0, p1, p2]), splitR * 0.66, splitR * 0.18, 7, 6), barkMat, `Tree_Limb_${b}`));

    for (const side of [-1, 1]) {
      const subYaw = yaw + side * (0.44 + rng() * 0.28);
      const subReach = reach * (0.58 + rng() * 0.26);
      const subTip = new THREE.Vector3(
        p1.x + Math.cos(subYaw) * subReach * 0.62,
        p1.y + radius * (0.14 + rng() * 0.22),
        p1.z + Math.sin(subYaw) * subReach * 0.62,
      );
      const subCurve = new THREE.CatmullRomCurve3([
        p1.clone(),
        p1.clone().lerp(subTip, 0.52).add(new THREE.Vector3(0, 0.04, 0)),
        subTip,
      ]);
      g.add(makeBotanicalMesh(createTaperedSplineGeo(subCurve, splitR * 0.34, splitR * 0.09, 4, 5), barkMat, `Tree_Twig_${b}_${side}`));

      leafAnchors.push({
        pos: subTip.clone().add(new THREE.Vector3(0, -radius * 0.06, 0)),
        rad: radius * (0.34 + rng() * 0.12),
        tier: side < 0 ? 'shadow' : 'mid',
      });
    }

    leafAnchors.push({
      pos: p2.clone().add(new THREE.Vector3(0, -radius * 0.08, 0)),
      rad: radius * (0.4 + rng() * 0.12),
      tier: 'shadow',
    });
    leafAnchors.push({
      pos: p2.clone().add(new THREE.Vector3(Math.cos(yaw) * radius * 0.12, radius * 0.12, Math.sin(yaw) * radius * 0.12)),
      rad: radius * (0.42 + rng() * 0.12),
      tier: 'mid',
    });
    leafAnchors.push({
      pos: p2.clone().add(new THREE.Vector3(-Math.cos(yaw) * radius * 0.08, radius * 0.25, -Math.sin(yaw) * radius * 0.08)),
      rad: radius * (0.34 + rng() * 0.1),
      tier: 'highlight',
    });
  }

  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];
  const cardsPerPuff = opts.highDetail ? 8 : 6;

  leafAnchors.forEach((anchor, idx) => {
    const flatY = opts.species === 'maple' ? 0.56 : opts.species === 'sakura' ? 0.64 : 0.7;
    const rx = anchor.rad * (0.92 + rng() * 0.24);
    const ry = anchor.rad * flatY * (0.85 + rng() * 0.24);
    const rz = anchor.rad * (0.92 + rng() * 0.24);
    const mat = anchor.tier === 'shadow' ? tone.shadow : anchor.tier === 'mid' ? tone.mid : tone.highlight;
    const cloudGeo = createFoliageCloudGeo(rx, ry, rz, (opts.seed ?? 11) + idx * 3.7, detail, 0.34);
    const mesh = makeBotanicalMesh(cloudGeo, mat, `Foliage_Cloud_${idx}`);
    mesh.position.copy(anchor.pos);
    mesh.rotation.set((rng() - 0.5) * 0.22, rng() * Math.PI * 2, (rng() - 0.5) * 0.22);
    g.add(mesh);

    // Envelope FULL puff perimeter with sunlit upper & mid equatorial alpha-cutout leaf clusters!
    scatterCardsOnPuff(
      anchor.tier === 'highlight' ? lightCards : midCards,
      anchor.pos,
      rx,
      ry,
      rz,
      crownCenter,
      cardsPerPuff,
      anchor.rad * 1.44,
      rng,
      lightCards,
    );
  });

  // Soft low-hanging weeping Sakura blossom clusters around rim
  if (opts.species === 'sakura') {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + rng() * 0.45;
      const dist = radius * (0.64 + rng() * 0.26);
      const pos = new THREE.Vector3(
        swayX + Math.cos(a) * dist,
        splitH + radius * (0.55 + rng() * 0.22),
        swayZ + Math.sin(a) * dist,
      );
      const shelf = createFoliageCloudGeo(radius * 0.32, radius * 0.16, radius * 0.26, 40 + k * 7, detail, 0.36);
      const m = makeBotanicalMesh(shelf, k % 2 === 0 ? tone.mid : tone.shadow, `Sakura_Blossom_Shelf_${k}`);
      m.position.copy(pos);
      m.rotation.y = a;
      g.add(m);
      scatterCardsOnPuff(midCards, pos, radius * 0.34, radius * 0.2, radius * 0.3, crownCenter, 4, radius * 0.66, rng, lightCards);
    }
  }

  if (midCards.length > 0) {
    const midCardMesh = makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'Canopy_Leaf_Cards_Mid');
    g.add(midCardMesh);
  }
  if (lightCards.length > 0) {
    const hiCardMesh = makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'Canopy_Leaf_Cards_Light');
    g.add(hiCardMesh);
  }

  return g;
}

// ============================================================================
// 2. AAA VILLAGE-DISTINCT PINES (KUMO ALPINE CEDAR vs. KIRI WEEPING MIST PINE!)
// ============================================================================

export function buildAAANiwakiPine(opts: {
  species: 'kumoPine' | 'kiriPine';
  scale?: number;
  seed?: number;
  darkVariant?: boolean;
  windswept?: boolean;
  highDetail?: boolean;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 19);
  const scale = opts.scale ?? 1.0;
  const tone = mats.species[opts.species];
  const detail = opts.highDetail ? 2 : 1;
  const isKumo = opts.species === 'kumoPine';

  const g = new THREE.Group();
  g.name = isKumo ? 'AAA_Kumo_Alpine_Cedar' : 'AAA_Kiri_Windswept_Mist_Pine';

  const barkMat = isKumo ? mats.barkKumoCedar : mats.barkPine;
  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];

  if (isKumo) {
    // -----------------------------------------------------------------------
    // HIDDEN CLOUD: Majestic Japanese Alpine Cedar / Mountain Conifer (Sugi)
    // Open reddish-brown fluted lower trunk + 6 shingled downward-sweeping
    // evergreen bough skirts + crisp tapered alpine spire peak + needle cards!
    // -----------------------------------------------------------------------
    const totalH = 3.25 * scale;
    const lean = 0.14 * scale;
    const leanAng = rng() * Math.PI * 2;
    const lx = Math.cos(leanAng) * lean;
    const lz = Math.sin(leanAng) * lean;

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lx * 0.35, totalH * 0.34, lz * 0.35),
      new THREE.Vector3(lx * 0.7, totalH * 0.68, lz * 0.7),
      new THREE.Vector3(lx * 0.5, totalH * 0.98, lz * 0.5),
    ]);
    const rBase = 0.175 * scale;
    g.add(makeBotanicalMesh(createTaperedSplineGeo(trunkCurve, rBase, 0.024 * scale, 10, 8, { rootFlare: true, fluting: 6 }), barkMat, 'Cedar_Trunk'));

    // Flared mountain crag roots gripping alpine stone
    for (let r = 0; r < 5; r++) {
      const a = (r / 5) * Math.PI * 2 + rng() * 0.4;
      const rLen = 0.42 * scale;
      const rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * rBase * 0.5, 0.18 * scale, Math.sin(a) * rBase * 0.5),
        new THREE.Vector3(Math.cos(a) * rLen * 0.6, 0.065 * scale, Math.sin(a) * rLen * 0.6),
        new THREE.Vector3(Math.cos(a) * rLen, 0.01 * scale, Math.sin(a) * rLen),
      ]);
      g.add(makeBotanicalMesh(createTaperedSplineGeo(rc, rBase * 0.48, 0.022 * scale, 4, 5), barkMat, `Cedar_Root_${r}`));
    }

    const canopyCenter = trunkCurve.getPoint(0.64);

    // 6 crisp conical shingled evergreen bough tiers (broad drooping skirts tapering cleanly to spire!)
    const whorls = [
      { t: 0.31, count: 6, reach: 1.04 * scale, fanW: 0.46 * scale, fanH: 0.19 * scale, droop: 0.28 * scale },
      { t: 0.43, count: 6, reach: 0.9 * scale, fanW: 0.42 * scale, fanH: 0.18 * scale, droop: 0.24 * scale },
      { t: 0.55, count: 5, reach: 0.74 * scale, fanW: 0.38 * scale, fanH: 0.16 * scale, droop: 0.19 * scale },
      { t: 0.67, count: 5, reach: 0.58 * scale, fanW: 0.33 * scale, fanH: 0.15 * scale, droop: 0.15 * scale },
      { t: 0.78, count: 4, reach: 0.41 * scale, fanW: 0.27 * scale, fanH: 0.13 * scale, droop: 0.1 * scale },
      { t: 0.88, count: 4, reach: 0.25 * scale, fanW: 0.2 * scale, fanH: 0.11 * scale, droop: 0.06 * scale },
    ];

    let bIdx = 0;
    whorls.forEach((w, wIdx) => {
      const origin = trunkCurve.getPoint(w.t);
      for (let i = 0; i < w.count; i++) {
        const yaw = (i / w.count) * Math.PI * 2 + wIdx * 0.62 + (rng() - 0.5) * 0.24;
        const bReach = w.reach * (0.86 + rng() * 0.26);
        const mid = new THREE.Vector3(
          origin.x + Math.cos(yaw) * bReach * 0.54,
          origin.y - w.droop * 0.65,
          origin.z + Math.sin(yaw) * bReach * 0.54,
        );
        const tip = new THREE.Vector3(
          origin.x + Math.cos(yaw) * bReach,
          origin.y - w.droop + 0.05 * scale,
          origin.z + Math.sin(yaw) * bReach,
        );
        const rB = (0.058 - wIdx * 0.007) * scale;
        g.add(makeBotanicalMesh(createTaperedSplineGeo(new THREE.CatmullRomCurve3([origin.clone(), mid, tip]), rB, rB * 0.22, 4, 5), barkMat, `Cedar_Bough_${bIdx}`));

        // Shingled sweeping evergreen bough frond (elongated outward, flat-bottomed, angled downward — NOT a sphere!)
        const boughGeo = createFoliageCloudGeo(w.fanW * 1.18, w.fanH, w.fanW * 0.82, 17 + bIdx * 5, detail, 0.56);
        const boughMat = opts.darkVariant
          ? wIdx >= 4 ? tone.mid : tone.shadow
          : wIdx <= 1 ? tone.shadow : wIdx <= 3 ? tone.mid : tone.highlight;
        const boughM = makeBotanicalMesh(boughGeo, boughMat, `Cedar_Bough_Skirt_${bIdx}`);
        const bPos = mid.clone().lerp(tip, 0.55).add(new THREE.Vector3(0, w.fanH * 0.35, 0));
        boughM.position.copy(bPos);
        boughM.rotation.order = 'YXZ';
        boughM.rotation.y = -yaw;
        boughM.rotation.z = -0.22; // sweeping downward conifer shingle slope
        g.add(boughM);

        // Full-perimeter bristling conifer needle spray cards framing every bough skirt & tip
        const cardCount = opts.highDetail ? 7 : 5;
        scatterCardsOnPuff(
          wIdx >= 3 ? lightCards : midCards,
          bPos,
          w.fanW * 1.15,
          w.fanH * 1.1,
          w.fanW * 0.85,
          canopyCenter,
          cardCount,
          w.fanW * 1.56,
          rng,
          lightCards,
        );
        bIdx++;
      }
    });

    // Organic sculpted 3-tier conifer spire tuft + bristling needle cards (ZERO primitive cones!)
    const apex = trunkCurve.getPoint(0.96);
    const spireTipCurve = new THREE.CatmullRomCurve3([
      apex.clone().add(new THREE.Vector3(0, -0.06 * scale, 0)),
      apex.clone().add(new THREE.Vector3(0, 0.24 * scale, 0)),
      apex.clone().add(new THREE.Vector3(0, 0.5 * scale, 0)),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(spireTipCurve, 0.032 * scale, 0.008 * scale, 4, 5), barkMat, 'Cedar_Spire_Leader'));

    const spireTiers = [
      { dy: 0.07, rx: 0.25, ry: 0.14, rz: 0.23, mat: tone.mid, seed: 311 },
      { dy: 0.24, rx: 0.18, ry: 0.13, rz: 0.17, mat: tone.highlight, seed: 317 },
      { dy: 0.4, rx: 0.11, ry: 0.14, rz: 0.1, mat: tone.highlight, seed: 323 },
    ];
    spireTiers.forEach((st, si) => {
      const tuftGeo = createFoliageCloudGeo(st.rx * scale, st.ry * scale, st.rz * scale, st.seed, 1, 0.48);
      const sp = makeBotanicalMesh(tuftGeo, st.mat, `Cedar_Spire_Tuft_${si}`);
      sp.position.set(apex.x, apex.y + st.dy * scale, apex.z);
      sp.rotation.y = si * 1.1;
      g.add(sp);
      scatterCardsOnPuff(
        lightCards,
        sp.position,
        st.rx * 1.2 * scale,
        st.ry * 1.1 * scale,
        st.rz * 1.2 * scale,
        canopyCenter,
        5,
        (0.38 - si * 0.06) * scale,
        rng,
        lightCards,
      );
    });
  } else {
    // -----------------------------------------------------------------------
    // HIDDEN MIST: Dramatic Windswept Coastal Black-Pine with Hanging Sea-Moss
    // Sculpted crooked bonsai trunk, deep multi-puff cloud crowns, full-shell
    // needle-card silhouettes & swaying curved coastal moss garlands!
    // -----------------------------------------------------------------------
    const totalH = 2.65 * scale;
    const wind = opts.windswept ? 0.52 * scale : 0.28 * scale;
    const leanDir = rng() * Math.PI * 2;
    const lx = Math.cos(leanDir) * wind;
    const lz = Math.sin(leanDir) * wind;

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lx * 0.62, totalH * 0.28, lz * 0.62),
      new THREE.Vector3(lx * 0.32 - lz * 0.34, totalH * 0.62, lz * 0.32 + lx * 0.34),
      new THREE.Vector3(lx * 0.95, totalH * 0.92, lz * 0.95),
    ]);
    const rBase = 0.16 * scale;
    g.add(makeBotanicalMesh(createTaperedSplineGeo(trunkCurve, rBase, 0.04 * scale, 11, 8, { rootFlare: true, fluting: 4 }), barkMat, 'MistPine_Trunk'));

    // Exposed gnarled roots hugging coastal karst stones
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2 + rng() * 0.5;
      const rLen = 0.4 * scale;
      const rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * rBase * 0.5, 0.16 * scale, Math.sin(a) * rBase * 0.5),
        new THREE.Vector3(Math.cos(a) * rLen * 0.58, 0.06 * scale, Math.sin(a) * rLen * 0.58),
        new THREE.Vector3(Math.cos(a) * rLen, 0.01 * scale, Math.sin(a) * rLen),
      ]);
      g.add(makeBotanicalMesh(createTaperedSplineGeo(rc, rBase * 0.45, 0.02 * scale, 4, 5), barkMat, `MistPine_Root_${r}`));
    }

    const canopyCenter = trunkCurve.getPoint(0.68);

    // 4 sweeping asymmetric coastal boughs biased downwind + billowing multi-lobe crowns
    const boughs = [
      { t: 0.38, yawOff: -0.45, reach: 1.04 * scale, padR: 0.48 * scale },
      { t: 0.52, yawOff: 1.65, reach: 0.92 * scale, padR: 0.44 * scale },
      { t: 0.68, yawOff: -1.85, reach: 0.82 * scale, padR: 0.42 * scale },
      { t: 0.82, yawOff: 0.35, reach: 0.66 * scale, padR: 0.38 * scale },
    ];

    boughs.forEach((b, bIdx) => {
      const origin = trunkCurve.getPoint(b.t);
      const yaw = leanDir + b.yawOff + (rng() - 0.5) * 0.25;
      const mid = new THREE.Vector3(
        origin.x + Math.cos(yaw) * b.reach * 0.52,
        origin.y - 0.1 * scale,
        origin.z + Math.sin(yaw) * b.reach * 0.52,
      );
      const tip = new THREE.Vector3(
        origin.x + Math.cos(yaw) * b.reach,
        origin.y + 0.08 * scale,
        origin.z + Math.sin(yaw) * b.reach,
      );
      const bCurve = new THREE.CatmullRomCurve3([origin.clone(), mid, tip]);
      const rB = (0.072 - bIdx * 0.01) * scale;
      g.add(makeBotanicalMesh(createTaperedSplineGeo(bCurve, rB, rB * 0.28, 6, 5), barkMat, `MistPine_Bough_${bIdx}`));

      // Graceful swaying organic coastal Spanish-moss garlands draping beneath gnarled boughs!
      if (bIdx < 3) {
        for (const [mi, mt] of [0.45, 0.72, 0.9].entries()) {
          const mp = bCurve.getPoint(mt);
          const mLen = (0.34 + rng() * 0.26) * scale;
          const drape = makeBotanicalMesh(
            createHangingMossDrapeGeo(mLen, 0.052 * scale, 100 + bIdx * 17 + mi * 7),
            mats.hangingMoss,
            `Mist_Hanging_Moss_${bIdx}_${mi}`,
          );
          drape.position.set(mp.x, mp.y - 0.01 * scale, mp.z);
          g.add(drape);
        }
      }

      // Rich billowing 3-puff cluster wrapped seamlessly with needle silhouette cards
      const pr = b.padR;
      const puffs = [
        { ox: 0, oy: 0.04 * scale, oz: 0, rx: pr * 1.0, ry: pr * 0.52, rz: pr * 0.9, mat: tone.shadow },
        { ox: Math.cos(yaw + 0.8) * pr * 0.36, oy: pr * 0.24, oz: Math.sin(yaw + 0.8) * pr * 0.36, rx: pr * 0.76, ry: pr * 0.46, rz: pr * 0.72, mat: tone.mid },
        { ox: -Math.cos(yaw) * pr * 0.2, oy: pr * 0.38, oz: -Math.sin(yaw) * pr * 0.2, rx: pr * 0.64, ry: pr * 0.4, rz: pr * 0.6, mat: opts.darkVariant ? tone.mid : tone.highlight },
      ];
      puffs.forEach((pf, pi) => {
        const pPos = new THREE.Vector3(tip.x + pf.ox, tip.y + pf.oy, tip.z + pf.oz);
        const cloud = createFoliageCloudGeo(pf.rx, pf.ry, pf.rz, 23 + bIdx * 11 + pi * 5, detail, 0.32);
        const m = makeBotanicalMesh(cloud, pf.mat, `MistPine_Cloud_${bIdx}_${pi}`);
        m.position.copy(pPos);
        m.rotation.y = yaw + pi * 0.6;
        g.add(m);
        scatterCardsOnPuff(
          pi === 2 ? lightCards : midCards,
          pPos,
          pf.rx,
          pf.ry,
          pf.rz,
          canopyCenter,
          opts.highDetail ? 5 : 3,
          pr * 1.38,
          rng,
          lightCards,
        );
      });
    });

    // Billowing windswept summit crest
    const apex = trunkCurve.getPoint(0.96);
    const summitSpecs = [
      { dx: 0, dy: 0.08 * scale, dz: 0, rx: 0.52 * scale, ry: 0.32 * scale, rz: 0.48 * scale, mat: tone.shadow },
      { dx: 0.1 * scale, dy: 0.28 * scale, dz: -0.06 * scale, rx: 0.44 * scale, ry: 0.3 * scale, rz: 0.4 * scale, mat: tone.mid },
      { dx: -0.05 * scale, dy: 0.44 * scale, dz: 0.05 * scale, rx: 0.32 * scale, ry: 0.24 * scale, rz: 0.3 * scale, mat: tone.highlight },
    ];
    summitSpecs.forEach((c, ci) => {
      const pPos = new THREE.Vector3(apex.x + c.dx, apex.y + c.dy, apex.z + c.dz);
      const m = makeBotanicalMesh(createFoliageCloudGeo(c.rx, c.ry, c.rz, 88 + ci * 9, detail, 0.28), c.mat, `MistPine_Apex_${ci}`);
      m.position.copy(pPos);
      g.add(m);
      scatterCardsOnPuff(ci === 2 ? lightCards : midCards, pPos, c.rx, c.ry, c.rz, canopyCenter, 5, 0.62 * scale, rng, lightCards);
    });
  }

  if (midCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'Pine_Needle_Cards_Mid'));
  }
  if (lightCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'Pine_Needle_Cards_Light'));
  }

  return g;
}

// ============================================================================
// 3. AAA DESERT DATE PALM (LUSH 20-PAIR ARCHING PINNATE FRONDS!)
// ============================================================================

function createCurvedPalmFrondGeo(length: number, archHeight: number, droop: number, pairs = 19): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    u0 = 0,
    v0 = 0,
    u1 = 1,
    v1 = 0.5,
    u2 = 0,
    v2 = 1,
  ) => {
    const base = positions.length / 3;
    positions.push(...a, ...b, ...c);
    uvs.push(u0, v0, u1, v1, u2, v2);
    indices.push(base, base + 1, base + 2);
  };

  const spineSegs = 14;
  const spinePt = (t: number): [number, number, number] => {
    const z = t * length;
    const y = Math.sin(t * Math.PI * 0.86) * archHeight - Math.pow(t, 2.15) * droop;
    return [0, y, z];
  };

  // Sculpted V-trough central rachis rib
  for (let i = 0; i < spineSegs; i++) {
    const t0 = i / spineSegs;
    const t1 = (i + 1) / spineSegs;
    const p0 = spinePt(t0);
    const p1 = spinePt(t1);
    const w0 = (1 - t0 * 0.78) * 0.044;
    const w1 = (1 - t1 * 0.78) * 0.044;
    const h0 = (1 - t0 * 0.75) * 0.026;
    const h1 = (1 - t1 * 0.75) * 0.026;

    const l0: [number, number, number] = [-w0, p0[1] + h0, p0[2]];
    const r0: [number, number, number] = [w0, p0[1] + h0, p0[2]];
    const c0: [number, number, number] = [0, p0[1] - h0, p0[2]];
    const l1: [number, number, number] = [-w1, p1[1] + h1, p1[2]];
    const r1: [number, number, number] = [w1, p1[1] + h1, p1[2]];
    const c1: [number, number, number] = [0, p1[1] - h1, p1[2]];

    pushTri(l0, c0, l1, 0, t0, 0.5, t0, 0, t1);
    pushTri(c0, c1, l1, 0.5, t0, 0.5, t1, 0, t1);
    pushTri(c0, r0, r1, 0.5, t0, 1, t0, 1, t1);
    pushTri(c0, r1, c1, 0.5, t0, 1, t1, 0.5, t1);
  }

  // Dense overlapping feathered pinnate leaflets fanning gracefully along both sides
  for (let i = 1; i <= pairs; i++) {
    const t = 0.09 + (i / (pairs + 0.4)) * 0.89;
    const p = spinePt(t);
    const pNext = spinePt(Math.min(1, t + 0.048));
    const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
    const bladeLen = length * (0.31 * env + 0.055);
    const bladeW = length * 0.044 * (0.72 + 0.3 * env);

    for (const side of [-1, 1]) {
      const rootA: [number, number, number] = [side * 0.015, p[1], p[2]];
      const rootB: [number, number, number] = [side * 0.012, pNext[1], pNext[2] - bladeW * 0.3];
      const midPt: [number, number, number] = [
        side * bladeLen * 0.58,
        p[1] + bladeLen * 0.16 - t * 0.07,
        p[2] + bladeLen * 0.26,
      ];
      const tipPt: [number, number, number] = [
        side * bladeLen,
        p[1] - bladeLen * (0.3 + t * 0.26),
        p[2] + bladeLen * 0.48,
      ];
      const midEdgeB: [number, number, number] = [
        midPt[0],
        midPt[1] - 0.016,
        midPt[2] + bladeW * 0.76,
      ];

      pushTri(rootA, midPt, rootB, 0, 0, 0.6, 0.4, 0, 0.3);
      pushTri(rootB, midPt, midEdgeB, 0, 0.3, 0.6, 0.4, 0.6, 0.7);
      pushTri(midPt, tipPt, midEdgeB, 0.6, 0.4, 1, 0.5, 0.6, 0.7);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildAAADatePalm(opts: {
  height?: number;
  seed?: number;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 7);
  const height = opts.height ?? 3.8;

  const g = new THREE.Group();
  g.name = 'AAA_Suna_Date_Palm';

  // Sweeping natural desert-wind S-curve trunk
  const leanAng = rng() * Math.PI * 2;
  const leanDist = height * (0.14 + rng() * 0.1);
  const lx = Math.cos(leanAng) * leanDist;
  const lz = Math.sin(leanAng) * leanDist;

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lx * 0.52, height * 0.34, lz * 0.52),
    new THREE.Vector3(lx * 0.94, height * 0.7, lz * 0.94),
    new THREE.Vector3(lx * 0.85, height, lz * 0.85),
  ]);

  const rBase = Math.max(0.14, height * 0.056);
  const rTop = Math.max(0.088, height * 0.033);
  const trunkGeo = createTaperedSplineGeo(trunkCurve, rBase, rTop, 14, 9, {
    rootFlare: true,
    barkRings: Math.round(height * 3.4),
  });
  g.add(makeBotanicalMesh(trunkGeo, mats.barkPalm, 'Palm_Ringed_Trunk'));

  const topPt = trunkCurve.getPoint(1.0);

  // Shaggy layered fibrous crownshaft & dried petiole boot skirt
  const crownShaft = makeBotanicalMesh(
    new THREE.CylinderGeometry(rTop * 1.56, rTop * 1.05, 0.38, 9),
    mats.palmCrownFibers,
    'Palm_Fibrous_Crownshaft',
  );
  crownShaft.position.set(topPt.x, topPt.y - 0.1, topPt.z);
  g.add(crownShaft);

  for (let b = 0; b < 7; b++) {
    const ba = (b / 7) * Math.PI * 2 + rng() * 0.3;
    const boot = makeBotanicalMesh(new THREE.ConeGeometry(0.06, 0.28, 4), mats.palmCrownFibers, 'Palm_Petiole_Boot');
    boot.rotation.order = 'YXZ';
    boot.rotation.y = ba;
    boot.rotation.x = 2.45;
    boot.position.set(topPt.x + Math.cos(ba) * rTop * 1.25, topPt.y - 0.18, topPt.z + Math.sin(ba) * rTop * 1.25);
    g.add(boot);
  }

  // Drooping golden desert date clusters tucked below the crown
  for (let d = 0; d < 4; d++) {
    const da = (d / 4) * Math.PI * 2 + rng() * 0.5;
    const stalk = makeBotanicalMesh(
      new THREE.CylinderGeometry(0.015, 0.012, 0.38, 5),
      mats.palmDatesGold,
      `Date_Stalk_${d}`,
    );
    stalk.position.set(topPt.x + Math.cos(da) * (rTop * 1.28), topPt.y - 0.22, topPt.z + Math.sin(da) * (rTop * 1.28));
    stalk.rotation.set(Math.sin(da) * 0.42, 0, -Math.cos(da) * 0.42);
    g.add(stalk);

    for (let k = 0; k < 3; k++) {
      const berry = makeBotanicalMesh(
        new THREE.DodecahedronGeometry(0.058, 0),
        mats.palmDatesGold,
        `Date_Cluster_${d}_${k}`,
      );
      berry.scale.set(0.85, 1.35, 0.85);
      berry.position.set(
        topPt.x + Math.cos(da + k * 0.25) * (rTop * 1.58),
        topPt.y - 0.32 - k * 0.05,
        topPt.z + Math.sin(da + k * 0.25) * (rTop * 1.58),
      );
      g.add(berry);
    }
  }

  // Three-tier lush crown of deep-emerald arching pinnate fronds (20 leaflet pairs!)
  const frondLen = Math.min(2.22, Math.max(1.25, height * 0.45));
  const outerGeo = createCurvedPalmFrondGeo(frondLen, frondLen * 0.32, frondLen * 0.52, 20);
  const midGeo = createCurvedPalmFrondGeo(frondLen * 0.9, frondLen * 0.4, frondLen * 0.36, 18);
  const innerGeo = createCurvedPalmFrondGeo(frondLen * 0.68, frondLen * 0.48, frondLen * 0.18, 15);

  for (let f = 0; f < 8; f++) {
    const yaw = (f / 8) * Math.PI * 2 + (rng() - 0.5) * 0.2;
    const frond = makeBotanicalMesh(outerGeo, mats.palmFrondOuter, `Palm_Outer_Frond_${f}`);
    frond.position.set(topPt.x, topPt.y + 0.02, topPt.z);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = yaw;
    frond.rotation.x = 0.16 + (rng() - 0.5) * 0.12;
    frond.rotation.z = (rng() - 0.5) * 0.1;
    g.add(frond);
  }

  for (let f = 0; f < 6; f++) {
    const yaw = (f / 6) * Math.PI * 2 + 0.28 + (rng() - 0.5) * 0.22;
    const frond = makeBotanicalMesh(midGeo, mats.palmFrondOuter, `Palm_Mid_Frond_${f}`);
    frond.position.set(topPt.x, topPt.y + 0.09, topPt.z);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = yaw;
    frond.rotation.x = -0.14 + (rng() - 0.5) * 0.1;
    g.add(frond);
  }

  for (let f = 0; f < 4; f++) {
    const yaw = (f / 4) * Math.PI * 2 + 0.55 + (rng() - 0.5) * 0.25;
    const frond = makeBotanicalMesh(innerGeo, mats.palmFrondInner, `Palm_Inner_Frond_${f}`);
    frond.position.set(topPt.x, topPt.y + 0.14, topPt.z);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = yaw;
    frond.rotation.x = -0.46 + (rng() - 0.5) * 0.1;
    g.add(frond);
  }

  return g;
}

// ============================================================================
// 4. AAA GNARLED CANYON JUNIPER (HIDDEN STONE ANCIENT SHINPAKU CLIFF TREE)
// ============================================================================

export function buildAAACanyonJuniper(opts: {
  scale?: number;
  seed?: number;
  highDetail?: boolean;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 29);
  const scale = opts.scale ?? 1.0;
  const tone = mats.species.iwaJuniper;
  const detail = opts.highDetail ? 2 : 1;

  const g = new THREE.Group();
  g.name = 'AAA_Canyon_Juniper';

  // Dramatic bonsai-like wind-twisted S-curve trunk with deep bark fluting
  const bend = 0.58 * scale;
  const h = 2.75 * scale;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bend * 0.75, h * 0.28, -bend * 0.36),
    new THREE.Vector3(-bend * 0.38, h * 0.62, bend * 0.46),
    new THREE.Vector3(bend * 0.36, h * 0.92, bend * 0.16),
  ]);
  g.add(
    makeBotanicalMesh(
      createTaperedSplineGeo(trunkCurve, 0.185 * scale, 0.048 * scale, 12, 8, { rootFlare: true, fluting: 5 }),
      mats.barkPine,
      'Juniper_Twisted_Trunk',
    ),
  );

  // Exposed canyon rock-gripping surface roots
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + rng() * 0.45;
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.11 * scale, 0.18 * scale, Math.sin(a) * 0.11 * scale),
      new THREE.Vector3(Math.cos(a) * 0.3 * scale, 0.065 * scale, Math.sin(a) * 0.3 * scale),
      new THREE.Vector3(Math.cos(a) * 0.48 * scale, 0.01 * scale, Math.sin(a) * 0.48 * scale),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(rc, 0.075 * scale, 0.02 * scale, 4, 5), mats.barkPine, `Juniper_Root_${r}`));
  }

  // Twin bleached weathered driftwood deadwood spikes ("Jin" bonsai craft!)
  const jin1Origin = trunkCurve.getPoint(0.42);
  const jin1 = new THREE.CatmullRomCurve3([
    jin1Origin.clone(),
    jin1Origin.clone().add(new THREE.Vector3(-0.34 * scale, 0.15 * scale, -0.24 * scale)),
    jin1Origin.clone().add(new THREE.Vector3(-0.62 * scale, 0.34 * scale, -0.36 * scale)),
  ]);
  g.add(makeBotanicalMesh(createTaperedSplineGeo(jin1, 0.06 * scale, 0.012 * scale, 5, 5), mats.barkDeadwood, 'Juniper_Jin_1'));

  const jin2Origin = trunkCurve.getPoint(0.72);
  const jin2 = new THREE.CatmullRomCurve3([
    jin2Origin.clone(),
    jin2Origin.clone().add(new THREE.Vector3(0.28 * scale, 0.18 * scale, -0.22 * scale)),
    jin2Origin.clone().add(new THREE.Vector3(0.44 * scale, 0.36 * scale, -0.32 * scale)),
  ]);
  g.add(makeBotanicalMesh(createTaperedSplineGeo(jin2, 0.042 * scale, 0.01 * scale, 4, 5), mats.barkDeadwood, 'Juniper_Jin_2'));

  const canopyCenter = trunkCurve.getPoint(0.68);
  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];

  // 5 gnarly reaching limbs with dense billowing multi-lobe juniper foliage cushions (NOT flat plates!)
  const limbs = [
    { t: 0.36, yaw: 2.35, reach: 0.94 * scale, padR: 0.5 * scale },
    { t: 0.5, yaw: -0.45, reach: 0.88 * scale, padR: 0.48 * scale },
    { t: 0.65, yaw: 1.05, reach: 0.78 * scale, padR: 0.46 * scale },
    { t: 0.79, yaw: -2.25, reach: 0.62 * scale, padR: 0.44 * scale },
    { t: 0.94, yaw: 0.25, reach: 0.32 * scale, padR: 0.48 * scale },
  ];

  limbs.forEach((lm, idx) => {
    const p0 = trunkCurve.getPoint(lm.t);
    const p1 = new THREE.Vector3(
      p0.x + Math.cos(lm.yaw) * lm.reach * 0.52,
      p0.y + 0.04 * scale,
      p0.z + Math.sin(lm.yaw) * lm.reach * 0.52,
    );
    const p2 = new THREE.Vector3(
      p0.x + Math.cos(lm.yaw) * lm.reach,
      p0.y + 0.15 * scale,
      p0.z + Math.sin(lm.yaw) * lm.reach,
    );
    g.add(
      makeBotanicalMesh(
        createTaperedSplineGeo(new THREE.CatmullRomCurve3([p0, p1, p2]), 0.072 * scale, 0.022 * scale, 5, 5),
        mats.barkPine,
        `Juniper_Limb_${idx}`,
      ),
    );

    // Rich 4-puff billowing cloud cushion with deep underside + outer needle-card tufts
    const puffs = [
      { ox: 0, oy: 0.02 * scale, oz: 0, rx: lm.padR * 1.04, ry: lm.padR * 0.48, rz: lm.padR * 0.92, mat: tone.shadow },
      { ox: Math.cos(lm.yaw + 0.7) * lm.padR * 0.34, oy: lm.padR * 0.22, oz: Math.sin(lm.yaw + 0.7) * lm.padR * 0.34, rx: lm.padR * 0.82, ry: lm.padR * 0.44, rz: lm.padR * 0.76, mat: tone.mid },
      { ox: -Math.cos(lm.yaw + 0.6) * lm.padR * 0.28, oy: lm.padR * 0.2, oz: -Math.sin(lm.yaw + 0.6) * lm.padR * 0.28, rx: lm.padR * 0.76, ry: lm.padR * 0.42, rz: lm.padR * 0.7, mat: tone.mid },
      { ox: 0.06 * lm.padR, oy: lm.padR * 0.38, oz: -0.05 * lm.padR, rx: lm.padR * 0.66, ry: lm.padR * 0.36, rz: lm.padR * 0.6, mat: tone.highlight },
    ];
    puffs.forEach((pf, pi) => {
      const pPos = new THREE.Vector3(p2.x + pf.ox, p2.y + pf.oy, p2.z + pf.oz);
      const cloud = createFoliageCloudGeo(pf.rx, pf.ry, pf.rz, 60 + idx * 11 + pi * 3, detail, 0.34);
      const m = makeBotanicalMesh(cloud, pf.mat, `Juniper_Cloud_${idx}_${pi}`);
      m.position.copy(pPos);
      m.rotation.y = lm.yaw + pi * 0.55;
      g.add(m);
      scatterCardsOnPuff(
        pi >= 2 ? lightCards : midCards,
        pPos,
        pf.rx,
        pf.ry,
        pf.rz,
        canopyCenter,
        opts.highDetail ? 5 : 3,
        lm.padR * 1.32,
        rng,
        lightCards,
      );
    });
  });

  if (midCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'Juniper_Cards_Mid'));
  }
  if (lightCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'Juniper_Cards_Light'));
  }

  return g;
}

// ============================================================================
// 5. AAA COLOSSAL FOREST OF DEATH GIANT TREE (REPLACES PRIMITIVE CYLINDER!)
// ============================================================================

export function buildAAAForestOfDeathGiant(seed = 44): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(seed);
  const tone = mats.species.konohaGreen;
  const g = new THREE.Group();
  g.name = 'AAA_Forest_Of_Death_Giant';

  // Massive sinuous deeply-fluted ancient mossy trunk (ZERO straight cylinder!)
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.4),
    new THREE.Vector3(-0.35, 3.2, -0.2),
    new THREE.Vector3(0.42, 6.4, -0.55),
    new THREE.Vector3(0.08, 9.6, -0.35),
  ]);
  const mainTrunk = createTaperedSplineGeo(trunkCurve, 1.95, 1.05, 14, 12, { rootFlare: true, fluting: 6 });
  g.add(makeBotanicalMesh(mainTrunk, mats.barkMossy, 'FOD_Ancient_Trunk'));

  // 6 Colossal sinuous arching buttress roots snaking across the forest floor
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + 0.25 + (rng() - 0.5) * 0.25;
    const len = 3.8 + rng() * 1.1;
    const midLift = 0.85 + (r % 2) * 0.42;
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 1.15, 2.15, -0.4 + Math.sin(a) * 1.15),
      new THREE.Vector3(Math.cos(a) * len * 0.42, midLift, -0.4 + Math.sin(a) * len * 0.42),
      new THREE.Vector3(Math.cos(a) * len * 0.78, 0.32, -0.4 + Math.sin(a) * len * 0.78),
      new THREE.Vector3(Math.cos(a) * len, 0.05, -0.4 + Math.sin(a) * len),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(rCurve, 0.68, 0.18, 9, 7), mats.barkMossy, `FOD_Buttress_Root_${r}`));
  }

  // Iconic gnarled leaping shinobi bough sweeping dramatically outward to the right
  const leapOrigin = trunkCurve.getPoint(0.62);
  const leapCurve = new THREE.CatmullRomCurve3([
    leapOrigin.clone(),
    leapOrigin.clone().add(new THREE.Vector3(1.85, 0.45, 0.55)),
    leapOrigin.clone().add(new THREE.Vector3(3.65, 0.15, 0.95)),
    leapOrigin.clone().add(new THREE.Vector3(4.85, 0.72, 1.1)),
  ]);
  g.add(makeBotanicalMesh(createTaperedSplineGeo(leapCurve, 0.62, 0.18, 9, 7), mats.barkMossy, 'FOD_Shinobi_Leaping_Bough'));

  // Dangling Forest of Death liana vines draping beneath the leaping bough
  for (const vt of [0.42, 0.68, 0.85]) {
    const vp = leapCurve.getPoint(vt);
    const vLen = 1.6 + rng() * 1.3;
    const vCurve = new THREE.CatmullRomCurve3([
      vp.clone(),
      vp.clone().add(new THREE.Vector3((rng() - 0.5) * 0.32, -vLen * 0.52, (rng() - 0.5) * 0.28)),
      vp.clone().add(new THREE.Vector3((rng() - 0.5) * 0.45, -vLen, (rng() - 0.5) * 0.35)),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(vCurve, 0.055, 0.022, 6, 5), mats.lianaVine, 'FOD_Liana_Vine'));
  }

  // 7 Sweeping ancient canopy limbs forking into a colossal spreading rainforest umbrella!
  const crownOrigin = trunkCurve.getPoint(0.84);
  const canopyCenter = new THREE.Vector3(0, 11.2, -0.35);
  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];

  const crownLimbs = [
    { yaw: 0.15, reach: 4.1, lift: 1.15, rad: 2.25 },
    { yaw: 1.05, reach: 3.7, lift: 1.65, rad: 2.1 },
    { yaw: 1.95, reach: 4.0, lift: 1.3, rad: 2.2 },
    { yaw: 2.85, reach: 3.85, lift: 1.0, rad: 2.15 },
    { yaw: -2.45, reach: 3.9, lift: 1.55, rad: 2.1 },
    { yaw: -1.55, reach: 3.65, lift: 1.2, rad: 2.05 },
    { yaw: -0.7, reach: 3.95, lift: 1.75, rad: 2.15 },
  ];

  crownLimbs.forEach((lm, idx) => {
    const tip = new THREE.Vector3(
      crownOrigin.x + Math.cos(lm.yaw) * lm.reach,
      crownOrigin.y + lm.lift,
      crownOrigin.z + Math.sin(lm.yaw) * lm.reach,
    );
    const mid = crownOrigin.clone().lerp(tip, 0.52).add(new THREE.Vector3(0, 0.45, 0));
    g.add(
      makeBotanicalMesh(
        createTaperedSplineGeo(new THREE.CatmullRomCurve3([crownOrigin.clone(), mid, tip]), 0.64, 0.2, 7, 6),
        mats.barkMossy,
        `FOD_Crown_Limb_${idx}`,
      ),
    );

    // Extra rainforest liana drapes hanging from alternating outer canopy boughs
    if (idx % 2 === 0) {
      const vp = mid.clone().lerp(tip, 0.65);
      const vLen = 1.8 + rng() * 1.5;
      const vCurve = new THREE.CatmullRomCurve3([
        vp.clone(),
        vp.clone().add(new THREE.Vector3((rng() - 0.5) * 0.35, -vLen * 0.52, (rng() - 0.5) * 0.35)),
        vp.clone().add(new THREE.Vector3((rng() - 0.5) * 0.48, -vLen, (rng() - 0.5) * 0.42)),
      ]);
      g.add(makeBotanicalMesh(createTaperedSplineGeo(vCurve, 0.048, 0.018, 6, 5), mats.lianaVine, `FOD_Canopy_Vine_${idx}`));
    }

    // Wide spreading overlapping banyan/rainforest foliage shelves wrapped completely in leaf cards!
    const pShadow = tip.clone().add(new THREE.Vector3(0, -0.22, 0));
    const pMid = tip.clone().add(new THREE.Vector3(Math.cos(lm.yaw) * 0.35, 0.42, Math.sin(lm.yaw) * 0.35));
    const pHi = tip.clone().add(new THREE.Vector3(-Math.cos(lm.yaw) * 0.38, 0.92, -Math.sin(lm.yaw) * 0.38));

    const addPuff = (pos: THREE.Vector3, r: number, mat: THREE.Material, sd: number, isLight: boolean) => {
      const m = makeBotanicalMesh(createFoliageCloudGeo(r * 1.24, r * 0.52, r * 1.14, sd, 2, 0.44), mat, 'FOD_Canopy_Puff');
      m.position.copy(pos);
      m.rotation.y = lm.yaw + sd;
      g.add(m);
      scatterCardsOnPuff(
        isLight ? lightCards : midCards,
        pos,
        r * 1.26,
        r * 0.56,
        r * 1.16,
        canopyCenter,
        8,
        r * 1.28,
        rng,
        lightCards,
      );
    };
    addPuff(pShadow, lm.rad * 0.98, tone.shadow, 10 + idx * 7, false);
    addPuff(pMid, lm.rad * 0.92, tone.mid, 40 + idx * 7, false);
    addPuff(pHi, lm.rad * 0.76, tone.highlight, 70 + idx * 7, true);
  });

  // Grand integrated spreading upper canopy dome (blends smoothly into limb umbrella — ZERO snowman head!)
  const summitSpecs = [
    { pos: new THREE.Vector3(0.05, 11.4, -0.35), r: 3.1, mat: tone.mid, hi: false },
    { pos: new THREE.Vector3(1.15, 12.15, 0.45), r: 2.35, mat: tone.highlight, hi: true },
    { pos: new THREE.Vector3(-1.25, 12.25, -0.65), r: 2.4, mat: tone.highlight, hi: true },
    { pos: new THREE.Vector3(0.15, 12.65, -0.35), r: 2.15, mat: tone.highlight, hi: true },
    { pos: leapCurve.getPoint(0.95).add(new THREE.Vector3(0.25, 0.42, 0.1)), r: 1.55, mat: tone.mid, hi: false },
  ];
  summitSpecs.forEach((s, si) => {
    const m = makeBotanicalMesh(createFoliageCloudGeo(s.r * 1.24, s.r * 0.5, s.r * 1.14, 110 + si * 13, 2, 0.42), s.mat, `FOD_Summit_${si}`);
    m.position.copy(s.pos);
    g.add(m);
    scatterCardsOnPuff(s.hi ? lightCards : midCards, s.pos, s.r * 1.26, s.r * 0.54, s.r * 1.16, canopyCenter, 9, s.r * 1.25, rng, lightCards);
  });

  g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'FOD_Canopy_Cards_Mid'));
  g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'FOD_Canopy_Cards_Light'));

  return g;
}

// ============================================================================
// 6. AAA MULTI-STEM BUSHES, FLOWERING SHRUBS & ARCHING MEADOW GRASS
// ============================================================================

export function buildAAABush(opts: {
  species: FoliageSpeciesId;
  radius?: number;
  seed?: number;
  blossoms?: 'pink' | 'cream' | 'berries' | 'none';
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 13);
  const r = opts.radius ?? 0.55;
  const tone = mats.species[opts.species];
  const g = new THREE.Group();
  g.name = `AAA_Bush_${opts.species}`;

  // Exposed gnarled woody shrub stems radiating from base
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2 + rng() * 0.65;
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.cos(a) * r * 0.26, r * 0.2, Math.sin(a) * r * 0.26),
      new THREE.Vector3(Math.cos(a) * r * 0.56, r * 0.36, Math.sin(a) * r * 0.56),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(stemCurve, r * 0.075, r * 0.022, 4, 5), mats.barkHardwood, `Bush_Stem_${s}`));
  }

  const center = new THREE.Vector3(0, r * 0.38, 0);
  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];

  // 6 layered ruffled organic leaf-cushion volumes with rich shadow/mid/highlight stratification
  const lobeCount = 6;
  for (let i = 0; i < lobeCount; i++) {
    const isCore = i === 0;
    const a = ((i - 1) / (lobeCount - 1)) * Math.PI * 2 + rng() * 0.45;
    const dist = isCore ? 0 : r * (0.4 + rng() * 0.2);
    const lr = r * (isCore ? 0.58 : 0.38 + rng() * 0.14);
    const pos = new THREE.Vector3(Math.cos(a) * dist, lr * (isCore ? 0.66 : 0.5), Math.sin(a) * dist);
    const mat = isCore ? tone.highlight : i % 2 === 0 ? tone.mid : tone.shadow;
    const cloud = makeBotanicalMesh(
      createFoliageCloudGeo(lr * 1.12, lr * 0.72, lr * 1.04, (opts.seed ?? 13) + i * 5.3, 1, 0.42),
      mat,
      `Bush_Lobe_${i}`,
    );
    cloud.position.copy(pos);
    cloud.rotation.y = a;
    g.add(cloud);

    scatterCardsOnPuff(
      isCore ? lightCards : midCards,
      pos,
      lr * 1.12,
      lr * 0.74,
      lr * 1.06,
      center,
      6,
      lr * 1.56,
      rng,
      lightCards,
    );
  }

  g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'Bush_Leaf_Cards_Mid'));
  g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'Bush_Leaf_Cards_Light'));

  // Sculpted 5-petal star flowers or clustered berry sprigs nestled over top of shrub (ZERO raw dodecahedrons!)
  if (opts.blossoms && opts.blossoms !== 'none') {
    const bMat =
      opts.blossoms === 'pink'
        ? mats.blossomPink
        : opts.blossoms === 'cream'
          ? mats.blossomCream
          : mats.berryCrimson;
    const count = opts.blossoms === 'berries' ? 8 : 7;
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];

    const pushStarFlower = (cx: number, cy: number, cz: number, rad: number, yaw: number, tilt: number) => {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ'));
      const v0 = new THREE.Vector3();
      const v1 = new THREE.Vector3();
      const v2 = new THREE.Vector3();
      const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q).normalize();
      for (let p = 0; p < 5; p++) {
        const a0 = (p / 5) * Math.PI * 2;
        const aL = a0 - 0.36;
        const aR = a0 + 0.36;
        const base = positions.length / 3;
        v0.set(0, rad * 0.08, 0).applyQuaternion(q);
        v1.set(Math.cos(aL) * rad * 0.55, rad * 0.16, Math.sin(aL) * rad * 0.55).applyQuaternion(q);
        v2.set(Math.cos(a0) * rad, rad * 0.04, Math.sin(a0) * rad).applyQuaternion(q);
        const v3 = new THREE.Vector3(Math.cos(aR) * rad * 0.55, rad * 0.16, Math.sin(aR) * rad * 0.55).applyQuaternion(q);
        for (const pt of [v0, v1, v2, v3]) {
          positions.push(cx + pt.x, cy + pt.y, cz + pt.z);
          normals.push(n.x, n.y, n.z);
        }
        indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    };

    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + rng() * 0.55;
      const dist = r * (0.2 + rng() * 0.62);
      const bx = Math.cos(a) * dist;
      const by = r * (0.46 + rng() * 0.28);
      const bz = Math.sin(a) * dist;

      if (opts.blossoms === 'berries') {
        // Tight botanical 3-berry sprig cluster
        for (let b = 0; b < 3; b++) {
          const ba = a + b * 2.1;
          const br = r * (0.055 + (b % 2) * 0.012);
          const berry = makeBotanicalMesh(new THREE.SphereGeometry(br, 6, 5), bMat, `Bush_Berry_${k}_${b}`);
          berry.position.set(bx + Math.cos(ba) * br * 1.15, by + (b === 0 ? br * 0.5 : 0), bz + Math.sin(ba) * br * 1.15);
          g.add(berry);
        }
      } else {
        pushStarFlower(bx, by, bz, r * (0.14 + rng() * 0.04), a, 0.25 + rng() * 0.35);
      }
    }

    if (positions.length > 0) {
      const flowerGeo = new THREE.BufferGeometry();
      flowerGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      flowerGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      flowerGeo.setIndex(indices);
      const fMat = bMat.clone();
      fMat.side = THREE.DoubleSide;
      g.add(makeBotanicalMesh(flowerGeo, fMat, 'Bush_Star_Blossoms'));
    }
  }

  return g;
}

/** Graceful arching multi-blade ribbon grass tuft (replaces rigid triangle spikes!). */
export function buildAAAGrassCluster(
  scale = 1.0,
  species: FoliageSpeciesId = 'konohaGreen',
  seed = 1,
): THREE.Group {
  const mats = getFoliageMaterials();
  const tone = mats.species[species];
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = 'AAA_Grass_Cluster';

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const bladeCount = 11;

  for (let b = 0; b < bladeCount; b++) {
    const yaw = (b / bladeCount) * Math.PI * 2 + rng() * 0.5;
    const len = (0.28 + rng() * 0.28) * scale;
    const bend = (0.12 + rng() * 0.18) * scale;
    const w0 = (0.024 + rng() * 0.012) * scale;
    const cx = Math.cos(yaw);
    const sz = Math.sin(yaw);
    const px = -sz;
    const pz = cx;
    const ox = cx * (0.02 + rng() * 0.08) * scale;
    const oz = sz * (0.02 + rng() * 0.08) * scale;

    const base = positions.length / 3;
    // 3 cross-sections + tip (arching curved ribbon blade)
    const pts: Array<[number, number, number, number]> = [
      [ox, 0, oz, w0],
      [ox + cx * bend * 0.28, len * 0.42, oz + sz * bend * 0.28, w0 * 0.72],
      [ox + cx * bend * 0.72, len * 0.78, oz + sz * bend * 0.72, w0 * 0.36],
      [ox + cx * bend, len * 0.94, oz + sz * bend, 0.002],
    ];
    for (let s = 0; s < 3; s++) {
      const [x, y, z, w] = pts[s];
      positions.push(x - px * w, y, z - pz * w);
      positions.push(x + px * w, y, z + pz * w);
      uvs.push(0, s / 3, 1, s / 3);
    }
    const [tx, ty, tz] = pts[3];
    positions.push(tx, ty, tz);
    uvs.push(0.5, 1);

    indices.push(
      base + 0, base + 1, base + 2,
      base + 1, base + 3, base + 2,
      base + 2, base + 3, base + 4,
      base + 3, base + 5, base + 4,
      base + 4, base + 5, base + 6,
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = tone.mid.clone();
  mat.side = THREE.DoubleSide;
  const mesh = makeBotanicalMesh(geo, mat, 'Grass_Blades');
  mesh.castShadow = false;
  g.add(mesh);
  return g;
}

/** Tiny cluster of woodland shelf/cap mushrooms for damp Mist & Leaf rock/root accents. */
export function buildAAAMushroomCluster(scale = 1.0, seed = 1): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = 'AAA_Mushroom_Cluster';
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rng() * 0.7;
    const h = (0.1 + rng() * 0.09) * scale;
    const capR = (0.065 + rng() * 0.045) * scale;
    const dist = i === 0 ? 0 : 0.08 * scale;
    const mx = Math.cos(a) * dist;
    const mz = Math.sin(a) * dist;

    const stem = makeBotanicalMesh(new THREE.CylinderGeometry(capR * 0.24, capR * 0.34, h, 6), mats.mushroomStem, 'Shroom_Stem');
    stem.position.set(mx, h * 0.5, mz);
    g.add(stem);

    const cap = makeBotanicalMesh(new THREE.SphereGeometry(capR, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.mushroomCap, 'Shroom_Cap');
    cap.position.set(mx, h * 0.92, mz);
    g.add(cap);
  }
  return g;
}

// ============================================================================
// 7. AAA BOTANICAL UNDERSTORY (BAMBOO, FERNS, AGAVE, CANAL REEDS & LOTUS)
// ============================================================================

function createBambooLeafSprayGeo(scale = 1.0): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pushTri = (a: number[], b: number[], c: number[]) => {
    const base = positions.length / 3;
    positions.push(...a, ...b, ...c);
    uvs.push(0, 0, 0.5, 0.5, 1, 1);
    indices.push(base, base + 1, base + 2);
  };

  const blades = [
    { yaw: -0.72, len: 0.44 * scale, pitch: 0.28 },
    { yaw: -0.38, len: 0.56 * scale, pitch: 0.18 },
    { yaw: -0.1, len: 0.64 * scale, pitch: 0.1 },
    { yaw: 0.18, len: 0.6 * scale, pitch: 0.14 },
    { yaw: 0.46, len: 0.52 * scale, pitch: 0.22 },
    { yaw: 0.74, len: 0.42 * scale, pitch: 0.3 },
  ];

  for (const bl of blades) {
    const cy = Math.cos(bl.yaw);
    const sy = Math.sin(bl.yaw);
    const w = 0.046 * scale;
    const p0 = [0, 0, 0];
    const mL = [sy * bl.len * 0.45 - cy * w, -bl.len * (0.04 + bl.pitch * 0.3), cy * bl.len * 0.45 + sy * w];
    const mR = [sy * bl.len * 0.45 + cy * w, -bl.len * (0.04 + bl.pitch * 0.3), cy * bl.len * 0.45 - sy * w];
    const tip = [sy * bl.len, -bl.len * (0.28 + bl.pitch * 0.45), cy * bl.len];

    pushTri(p0, mL, mR);
    pushTri(mL, tip, mR);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildAAABambooStalk(opts: {
  height: number;
  radius: number;
  bendX: number;
  bendZ: number;
  seed: number;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed);
  const g = new THREE.Group();
  g.name = 'AAA_Bamboo_Culm';

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(opts.bendX * 0.25, opts.height * 0.36, opts.bendZ * 0.25),
    new THREE.Vector3(opts.bendX * 0.68, opts.height * 0.72, opts.bendZ * 0.68),
    new THREE.Vector3(opts.bendX, opts.height, opts.bendZ),
  ]);
  g.add(makeBotanicalMesh(createTaperedSplineGeo(curve, opts.radius, opts.radius * 0.62, 10, 7), mats.bambooCulm, 'Bamboo_Stem'));

  const sprayGeo = createBambooLeafSprayGeo(0.96 + rng() * 0.26);
  const nodeCount = Math.max(4, Math.floor(opts.height / 0.6));
  for (let n = 1; n <= nodeCount; n++) {
    const t = Math.min(0.96, n / (nodeCount + 0.4));
    const pt = curve.getPoint(t);
    const rAt = THREE.MathUtils.lerp(opts.radius, opts.radius * 0.62, t);
    const ring = makeBotanicalMesh(
      new THREE.TorusGeometry(rAt * 1.07, rAt * 0.21, 5, 10),
      mats.bambooNode,
      'Bamboo_Node',
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(pt);
    g.add(ring);

    if (t >= 0.48) {
      const twigsHere = t > 0.72 ? 3 : 2;
      for (let k = 0; k < twigsHere; k++) {
        const yaw = (k / twigsHere) * Math.PI * 2 + n * 1.7 + rng() * 0.5;
        const twigLen = 0.28 + rng() * 0.22;
        const twigTip = new THREE.Vector3(
          pt.x + Math.sin(yaw) * twigLen,
          pt.y + twigLen * 0.44,
          pt.z + Math.cos(yaw) * twigLen,
        );
        const twigGeo = createTaperedSplineGeo(
          new THREE.CatmullRomCurve3([pt.clone(), twigTip]),
          rAt * 0.22,
          rAt * 0.1,
          3,
          4,
        );
        g.add(makeBotanicalMesh(twigGeo, mats.bambooCulm, 'Bamboo_Twig'));

        const spray = makeBotanicalMesh(
          sprayGeo,
          (n + k) % 2 === 0 ? mats.bambooLeafBright : mats.bambooLeafDeep,
          'Bamboo_Leaf_Spray',
        );
        spray.position.copy(twigTip);
        spray.rotation.order = 'YXZ';
        spray.rotation.y = yaw;
        spray.rotation.x = 0.14 + (rng() - 0.5) * 0.16;
        g.add(spray);
      }
    }
  }
  return g;
}

/** Graceful arching rainforest fern rosette with serrated feathered pinnae blades. */
export function buildAAARainforestFern(scale = 1.0, seed = 1): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = 'AAA_Rainforest_Fern';

  const outerFrondGeo = createCurvedPalmFrondGeo(0.84 * scale, 0.36 * scale, 0.3 * scale, 15);
  const innerFrondGeo = createCurvedPalmFrondGeo(0.58 * scale, 0.38 * scale, 0.14 * scale, 12);

  for (let i = 0; i < 8; i++) {
    const yaw = (i / 8) * Math.PI * 2 + (rng() - 0.5) * 0.24;
    const f = makeBotanicalMesh(outerFrondGeo, mats.fernFrondOuter, `Fern_Outer_${i}`);
    f.position.y = 0.04 * scale;
    f.rotation.order = 'YXZ';
    f.rotation.y = yaw;
    f.rotation.x = 0.16;
    g.add(f);
  }
  for (let i = 0; i < 5; i++) {
    const yaw = (i / 5) * Math.PI * 2 + 0.4 + (rng() - 0.5) * 0.25;
    const f = makeBotanicalMesh(innerFrondGeo, mats.fernFrondInner, `Fern_Inner_${i}`);
    f.position.y = 0.06 * scale;
    f.rotation.order = 'YXZ';
    f.rotation.y = yaw;
    f.rotation.x = -0.26;
    g.add(f);
  }
  return g;
}

/** Curved fleshy desert agave rosette arching outward organically in golden-angle phyllotaxis. */
export function buildAAADesertAgave(scale = 1.0, seed = 1): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = 'AAA_Desert_Agave';

  const makeBladeGeo = (len: number, width: number, curveUp: number) => {
    const segs = 6;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = t * len;
      const y = Math.sin(t * Math.PI * 0.72) * curveUp - Math.pow(t, 2.5) * (curveUp * 0.35);
      const halfW = width * 0.5 * Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.85 + 0.08) * (1 - t * 0.92);
      const thick = (1 - t) * 0.032 * scale;
      positions.push(-halfW, y + thick, z);
      positions.push(0, y - thick * 0.65, z);
      positions.push(halfW, y + thick, z);
      uvs.push(0, t, 0.5, t, 1, t);
    }
    for (let i = 0; i < segs; i++) {
      const r0 = i * 3;
      const r1 = (i + 1) * 3;
      indices.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1);
      indices.push(r0 + 1, r1 + 1, r0 + 2, r0 + 2, r1 + 1, r1 + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const bladeOuter = makeBladeGeo(0.72 * scale, 0.17 * scale, 0.25 * scale);
  const bladeInner = makeBladeGeo(0.52 * scale, 0.14 * scale, 0.36 * scale);
  const goldenAngle = 2.39996;

  for (let i = 0; i < 15; i++) {
    const isInner = i >= 9;
    const blade = makeBotanicalMesh(isInner ? bladeInner : bladeOuter, mats.agaveBlade, `Agave_Blade_${i}`);
    blade.position.y = 0.03 * scale;
    blade.rotation.order = 'YXZ';
    blade.rotation.y = i * goldenAngle + rng() * 0.14;
    blade.rotation.x = isInner ? -0.45 - (i - 9) * 0.08 : 0.08 - (i % 3) * 0.12;
    g.add(blade);
  }
  return g;
}

/** Graceful swaying canal cattail reed tussock (curved ribbon grass blades + bowed cattails). */
export function buildAAACanalReedTussock(scale = 1.0, seed = 1): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = 'AAA_Canal_Reed_Tussock';

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + rng() * 0.4;
    const h = (0.72 + rng() * 0.58) * scale;
    const lean = (0.22 + rng() * 0.3) * scale;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05),
      new THREE.Vector3(Math.cos(a) * lean * 0.45, h * 0.55, Math.sin(a) * lean * 0.45),
      new THREE.Vector3(Math.cos(a) * lean, h, Math.sin(a) * lean),
    ]);
    const geo = createTaperedSplineGeo(curve, 0.025 * scale, 0.005 * scale, 5, 4);
    g.add(makeBotanicalMesh(geo, i % 2 === 0 ? mats.reedGreen : mats.reedDark, `Reed_Blade_${i}`));
  }

  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2 + rng() * 0.6;
    const h = (1.14 + rng() * 0.36) * scale;
    const lean = 0.2 * scale;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04),
      new THREE.Vector3(Math.cos(a) * lean * 0.45, h * 0.55, Math.sin(a) * lean * 0.45),
      new THREE.Vector3(Math.cos(a) * lean, h, Math.sin(a) * lean),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(curve, 0.021 * scale, 0.011 * scale, 6, 5), mats.reedDark, `Cattail_Stem_${c}`));

    const headPt = curve.getPoint(0.84);
    const headTan = curve.getTangent(0.84);
    const head = makeBotanicalMesh(
      new THREE.CapsuleGeometry(0.038 * scale, 0.17 * scale, 4, 8),
      mats.cattailVelvet,
      `Cattail_Head_${c}`,
    );
    head.position.copy(headPt);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), headTan);
    g.add(head);
  }
  return g;
}

/** Authentic V-notched lily pad with optional multi-petal pink/cream lotus blossom! */
export function buildAAALilyPadWithLotus(radius = 0.26, withLotus = false, seed = 1): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = 'AAA_Lily_Pad';

  const shape = new THREE.Shape();
  const notch = 0.42;
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, notch, Math.PI * 2 - notch, false);
  shape.lineTo(0, 0);

  const padGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: false, curveSegments: 14 });
  padGeo.rotateX(-Math.PI / 2);
  const pad = makeBotanicalMesh(padGeo, mats.lilyPadGreen, 'Lily_Pad_Leaf');
  pad.rotation.y = rng() * Math.PI * 2;
  g.add(pad);

  if (withLotus) {
    const lotus = new THREE.Group();
    lotus.position.y = 0.025;
    const petalMat = rng() > 0.4 ? mats.lotusPetalPink : mats.lotusPetalCream;
    for (let ring = 0; ring < 3; ring++) {
      const count = ring === 0 ? 8 : ring === 1 ? 6 : 5;
      const pLen = radius * (ring === 0 ? 0.5 : ring === 1 ? 0.38 : 0.26);
      const tilt = ring === 0 ? 0.92 : ring === 1 ? 0.55 : 0.22;
      for (let i = 0; i < count; i++) {
        const yaw = (i / count) * Math.PI * 2 + ring * 0.45;
        const pGeo = new THREE.ConeGeometry(pLen * 0.38, pLen, 4);
        pGeo.scale(1.0, 1.0, 0.25);
        pGeo.translate(0, pLen * 0.5, 0);
        const petal = makeBotanicalMesh(pGeo, petalMat, 'Lotus_Petal');
        petal.rotation.order = 'YXZ';
        petal.rotation.y = yaw;
        petal.rotation.x = tilt;
        lotus.add(petal);
      }
    }
    const center = makeBotanicalMesh(new THREE.SphereGeometry(radius * 0.14, 8, 6), mats.lotusCenterGold, 'Lotus_Center');
    center.position.y = 0.03;
    lotus.add(center);
    g.add(lotus);
  }
  return g;
}

// ============================================================================
// 8. AAA PEBBLE CLUSTERS, HANGING FOLIAGE VINES & GNARLED DEADWOOD TREES
// ============================================================================

/**
 * Stylized anime multi-faceted pebble & river-cobble cluster (5-9 grounded stones).
 * Uses Voronoi planar cleavage + flat grounded undersides + tri-planar UVs so pebbles
 * look crisply hand-sculpted instead of generic spheres or raw dodecahedrons.
 */
export function buildAAAPebbleCluster(opts: {
  style?: RockBiomeStyle;
  count?: number;
  spread?: number;
  scale?: number;
  seed?: number;
  mat?: THREE.Material;
  altMat?: THREE.Material;
  withGrassWisp?: boolean;
  grassSpecies?: FoliageSpeciesId;
  name?: string;
} = {}): THREE.Group {
  const mats = getFoliageMaterials();
  const style = opts.style ?? 'river';
  const count = Math.max(3, opts.count ?? 7);
  const spread = opts.spread ?? 0.68;
  const scale = opts.scale ?? 1.0;
  const seed = opts.seed ?? 17;
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name ?? `AAA_Pebble_Cluster_${style}`;

  const primaryMat = opts.mat ?? mats.rocks[style];
  const secondaryMat =
    opts.altMat ??
    mats.rocks[style === 'sandstone' ? 'canyon' : style === 'granite' ? 'river' : 'granite'];

  for (let i = 0; i < count; i++) {
    const isHero = i === 0;
    const ang = (i / count) * Math.PI * 2 + rng() * 0.72;
    const dist = isHero ? rng() * spread * 0.18 : spread * (0.32 + rng() * 0.68);
    const rx = (isHero ? 0.2 : 0.085 + rng() * 0.12) * scale;
    const ry = rx * (0.42 + rng() * 0.34);
    const rz = rx * (0.72 + rng() * 0.42);

    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.getAttribute('position');
    const planes: Array<{ nx: number; ny: number; nz: number; d: number }> = [];
    for (let p = 0; p < 6; p++) {
      const pa = (p / 6) * Math.PI * 2 + rng() * 0.8;
      const pe = (rng() - 0.35) * 1.1;
      const n = new THREE.Vector3(
        Math.cos(pa) * Math.cos(pe),
        Math.sin(pe),
        Math.sin(pa) * Math.cos(pe),
      ).normalize();
      planes.push({ nx: n.x, ny: n.y, nz: n.z, d: 0.72 + rng() * 0.22 });
    }

    let minY = Infinity;
    for (let v = 0; v < pos.count; v++) {
      let vx = pos.getX(v);
      let vy = pos.getY(v);
      let vz = pos.getZ(v);
      for (const pl of planes) {
        const dot = vx * pl.nx + vy * pl.ny + vz * pl.nz;
        if (dot > pl.d) {
          const push = (dot - pl.d) * (style === 'river' ? 0.56 : 0.82);
          vx -= pl.nx * push;
          vy -= pl.ny * push;
          vz -= pl.nz * push;
        }
      }
      const groundedY = vy < -0.45 ? -0.45 + (vy + 0.45) * 0.15 : vy;
      const fx = vx * rx;
      const fy = groundedY * ry;
      const fz = vz * rz;
      pos.setXYZ(v, fx, fy, fz);
      if (fy < minY) minY = fy;
    }
    geo.translate(0, -minY, 0);
    const finalGeo = style !== 'river' && geo.index ? geo.toNonIndexed() : geo;
    applyTriplanarRockUVs(finalGeo, 1.35);

    const mesh = new THREE.Mesh(finalGeo, i % 3 === 1 ? secondaryMat : primaryMat);
    mesh.name = `Pebble_${i}`;
    mesh.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
    mesh.rotation.y = rng() * Math.PI * 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }

  if (opts.withGrassWisp) {
    const wisp = buildAAAGrassCluster(0.45 * scale, opts.grassSpecies ?? 'konohaGreen', seed + 31);
    wisp.position.set((rng() - 0.5) * spread * 0.35, 0, (rng() - 0.5) * spread * 0.35);
    g.add(wisp);
  }

  return g;
}

/**
 * Graceful sinuous hanging liana / ivy garland draping from y = 0 downward to -length
 * with curved vine stem + alpha-cutout painterly broadleaf cards (replaces straight green cylinders
 * and icosahedron vine balls!).
 */
export function buildAAAHangingVine(opts: {
  length: number;
  species?: FoliageSpeciesId;
  seed?: number;
  thickness?: number;
  withSideTendril?: boolean;
  name?: string;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 23);
  const species = opts.species ?? 'konohaGreen';
  const tone = mats.species[species];
  const len = Math.max(0.55, opts.length);
  const thick = opts.thickness ?? 0.032;

  const g = new THREE.Group();
  g.name = opts.name ?? 'AAA_Hanging_Vine';

  const swayX = (rng() - 0.5) * Math.min(0.42, len * 0.14);
  const swayZ = (rng() - 0.5) * Math.min(0.42, len * 0.14);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(swayX * 0.65, -len * 0.32, swayZ * 0.65),
    new THREE.Vector3(-swayX * 0.35, -len * 0.68, swayZ * 0.9),
    new THREE.Vector3(swayX * 0.45, -len, -swayZ * 0.3),
  ]);

  g.add(
    makeBotanicalMesh(
      createTaperedSplineGeo(curve, thick, Math.max(0.009, thick * 0.32), 8, 5),
      mats.lianaVine,
      'Vine_Curved_Stem',
    ),
  );

  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];
  const center = new THREE.Vector3(0, -len * 0.45, 0);
  const leafClusters = Math.max(4, Math.round(len * 3.4));

  for (let i = 0; i < leafClusters; i++) {
    const t = 0.06 + (i / Math.max(1, leafClusters - 1)) * 0.9;
    const pt = curve.getPoint(t);
    const sz = THREE.MathUtils.lerp(0.38, 0.22, t) * (0.88 + rng() * 0.28);
    const ang = i * 2.15 + rng() * 0.5;
    const offR = thick * 1.4 + sz * 0.16;
    const cardPos = new THREE.Vector3(
      pt.x + Math.cos(ang) * offR,
      pt.y,
      pt.z + Math.sin(ang) * offR,
    );
    const target = i % 3 === 0 ? lightCards : midCards;
    target.push({
      pos: cardPos,
      size: sz,
      yaw: ang,
      pitch: 0.28 + (rng() - 0.5) * 0.45,
      roll: rng() * Math.PI * 2,
      canopyCenter: center,
    });
  }

  if (opts.withSideTendril && len >= 1.2) {
    const splitPt = curve.getPoint(0.36);
    const sideAng = rng() * Math.PI * 2;
    const tLen = len * 0.48;
    const tCurve = new THREE.CatmullRomCurve3([
      splitPt.clone(),
      splitPt.clone().add(new THREE.Vector3(Math.cos(sideAng) * 0.16, -tLen * 0.45, Math.sin(sideAng) * 0.16)),
      splitPt.clone().add(new THREE.Vector3(Math.cos(sideAng) * 0.24, -tLen, Math.sin(sideAng) * 0.24)),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(tCurve, thick * 0.65, 0.008, 5, 4), mats.lianaVine, 'Vine_Side_Tendril'));
    for (let k = 0; k < 3; k++) {
      const pt = tCurve.getPoint(0.25 + k * 0.34);
      midCards.push({
        pos: pt,
        size: 0.26 - k * 0.04,
        yaw: sideAng + k * 1.6,
        pitch: 0.25,
        roll: rng() * Math.PI * 2,
        canopyCenter: center,
      });
    }
  }

  if (midCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'Vine_Leaf_Cards_Mid'));
  }
  if (lightCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'Vine_Leaf_Cards_Light'));
  }
  return g;
}

/**
 * Sculpted gnarled weathered deadwood snag tree with fluted spline trunk, exposed surface roots,
 * crooked forked limbs, and mossy bark accents (replaces straight cylinder dead trees!).
 */
export function buildAAADeadwoodTree(opts: {
  height?: number;
  baseRadius?: number;
  seed?: number;
  withMossAccents?: boolean;
  name?: string;
} = {}): THREE.Group {
  const mats = getFoliageMaterials();
  const rng = mulberry32(opts.seed ?? 67);
  const height = opts.height ?? 5.2;
  const baseR = opts.baseRadius ?? 0.46;
  const g = new THREE.Group();
  g.name = opts.name ?? 'AAA_Gnarled_Deadwood_Tree';

  const leanX = (rng() - 0.5) * 0.65;
  const leanZ = (rng() - 0.5) * 0.55;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.45, height * 0.28, leanZ * 0.4),
    new THREE.Vector3(-leanX * 0.2, height * 0.58, leanZ * 0.85),
    new THREE.Vector3(leanX * 0.6, height * 0.84, leanZ * 0.45),
  ]);
  g.add(
    makeBotanicalMesh(
      createTaperedSplineGeo(trunkCurve, baseR, baseR * 0.34, 12, 9, { rootFlare: true, fluting: 5 }),
      mats.barkDeadwood,
      'Deadwood_Gnarled_Trunk',
    ),
  );

  // 5 exposed sinuous root buttresses gripping the forest soil
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + rng() * 0.4;
    const rLen = baseR * (2.2 + rng() * 0.9);
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * baseR * 0.55, height * 0.14, Math.sin(a) * baseR * 0.55),
      new THREE.Vector3(Math.cos(a) * rLen * 0.58, height * 0.055, Math.sin(a) * rLen * 0.58),
      new THREE.Vector3(Math.cos(a) * rLen, 0.015, Math.sin(a) * rLen),
    ]);
    g.add(makeBotanicalMesh(createTaperedSplineGeo(rc, baseR * 0.46, baseR * 0.1, 6, 6), mats.barkDeadwood, `Deadwood_Root_${r}`));
  }

  // 5 crooked forked deadwood limbs & jagged twig spurs
  const limbDefs = [
    { t: 0.52, yaw: 0.35, reach: height * 0.38, lift: height * 0.24, rFrac: 0.44 },
    { t: 0.62, yaw: 2.35, reach: height * 0.36, lift: height * 0.26, rFrac: 0.4 },
    { t: 0.72, yaw: -1.75, reach: height * 0.32, lift: height * 0.25, rFrac: 0.36 },
    { t: 0.86, yaw: 0.95, reach: height * 0.26, lift: height * 0.22, rFrac: 0.3 },
    { t: 0.94, yaw: -0.65, reach: height * 0.22, lift: height * 0.2, rFrac: 0.26 },
  ];

  limbDefs.forEach((lm, idx) => {
    const p0 = trunkCurve.getPoint(lm.t);
    const yaw = lm.yaw + (rng() - 0.5) * 0.3;
    const p1 = new THREE.Vector3(
      p0.x + Math.cos(yaw) * lm.reach * 0.5,
      p0.y + lm.lift * 0.55 + (rng() - 0.5) * 0.22,
      p0.z + Math.sin(yaw) * lm.reach * 0.5,
    );
    const p2 = new THREE.Vector3(
      p0.x + Math.cos(yaw + 0.18) * lm.reach,
      p0.y + lm.lift,
      p0.z + Math.sin(yaw + 0.18) * lm.reach,
    );
    g.add(
      makeBotanicalMesh(
        createTaperedSplineGeo(new THREE.CatmullRomCurve3([p0, p1, p2]), baseR * lm.rFrac, baseR * 0.075, 7, 6),
        mats.barkDeadwood,
        `Deadwood_Limb_${idx}`,
      ),
    );

    // Secondary jagged fork twig
    const subYaw = yaw + (idx % 2 === 0 ? 0.65 : -0.65);
    const subTip = new THREE.Vector3(
      p1.x + Math.cos(subYaw) * lm.reach * 0.52,
      p1.y + lm.lift * 0.48,
      p1.z + Math.sin(subYaw) * lm.reach * 0.52,
    );
    g.add(
      makeBotanicalMesh(
        createTaperedSplineGeo(new THREE.CatmullRomCurve3([p1.clone(), subTip]), baseR * lm.rFrac * 0.48, baseR * 0.045, 4, 5),
        mats.barkDeadwood,
        `Deadwood_Twig_${idx}`,
      ),
    );
  });

  if (opts.withMossAccents) {
    const mossTuft = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: baseR * 0.78,
      ry: baseR * 0.36,
      rz: baseR * 0.72,
      seed: (opts.seed ?? 67) + 9,
      cardsPerPuff: 4,
      name: 'Deadwood_Root_Moss_Tuft',
    });
    mossTuft.position.set(baseR * 0.52, baseR * 0.34, baseR * 0.38);
    g.add(mossTuft);
  }

  return g;
}

/**
 * Sculpted AAA foliage tuft / moss-cushion / branch-crown cluster combining
 * 3-tone multi-lobed createFoliageCloudGeo cores with tangential alpha-cutout leaf cards.
 * Replaces raw dodecahedron/icosahedron foliage blobs on branch bridges, mossy logs, and roofs.
 */
export function buildAAAFoliageTuftCluster(opts: {
  species?: FoliageSpeciesId;
  rx: number;
  ry: number;
  rz: number;
  seed?: number;
  cardsPerPuff?: number;
  name?: string;
}): THREE.Group {
  const mats = getFoliageMaterials();
  const species = opts.species ?? 'konohaGreen';
  const tone = mats.species[species];
  const seed = opts.seed ?? 31;
  const rng = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name ?? `AAA_Foliage_Tuft_${species}`;

  const center = new THREE.Vector3(0, opts.ry * 0.12, 0);
  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];
  const cardCount = opts.cardsPerPuff ?? 6;

  const subPuffs: Array<{ ox: number; oy: number; oz: number; sx: number; sy: number; sz: number; mat: THREE.Material; isLight: boolean }> = [
    { ox: 0, oy: -opts.ry * 0.12, oz: 0, sx: 1.0, sy: 0.78, sz: 0.96, mat: tone.shadow, isLight: false },
    { ox: opts.rx * 0.24, oy: opts.ry * 0.14, oz: opts.rz * 0.16, sx: 0.76, sy: 0.68, sz: 0.74, mat: tone.mid, isLight: false },
    { ox: -opts.rx * 0.24, oy: opts.ry * 0.12, oz: -opts.rz * 0.14, sx: 0.74, sy: 0.66, sz: 0.72, mat: tone.mid, isLight: false },
    { ox: 0.04 * opts.rx, oy: opts.ry * 0.34, oz: -0.04 * opts.rz, sx: 0.64, sy: 0.56, sz: 0.62, mat: tone.highlight, isLight: true },
  ];

  subPuffs.forEach((pf, idx) => {
    const px = opts.rx * pf.sx;
    const py = opts.ry * pf.sy;
    const pz = opts.rz * pf.sz;
    const pos = new THREE.Vector3(pf.ox, pf.oy, pf.oz);
    const mesh = makeBotanicalMesh(
      createFoliageCloudGeo(px, py, pz, seed + idx * 7.3, 1, 0.36),
      pf.mat,
      `Tuft_Lobe_${idx}`,
    );
    mesh.position.copy(pos);
    mesh.rotation.y = rng() * Math.PI * 2;
    g.add(mesh);

    scatterCardsOnPuff(
      pf.isLight ? lightCards : midCards,
      pos,
      px,
      py,
      pz,
      center,
      cardCount,
      Math.max(px, pz) * 1.38,
      rng,
      lightCards,
    );
  });

  if (midCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(midCards), tone.leafCardMid, 'Tuft_Cards_Mid'));
  }
  if (lightCards.length > 0) {
    g.add(makeBotanicalMesh(buildMergedLeafCardsGeo(lightCards), tone.leafCardLight, 'Tuft_Cards_Light'));
  }
  return g;
}
