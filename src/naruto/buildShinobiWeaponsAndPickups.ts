import * as THREE from 'three';
import { ArsenalPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import { buildAAARock } from './narutoFoliageEngine';

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

/**
 * Procedural high-resolution canvas texture generator for Naruto-authentic shinobi paper seals,
 * summoning contract parchment, silk scroll brocade, and Uchiha clan crest medallions.
 */
function makeSealPaperTexture(
  bgHex: string,
  borderHex: string,
  kanji: string,
  accentHex = '#1f1918',
  ringHex = '#b63932',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Aged washi paper base with subtle fiber grain & vignette
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 160; i++) {
      const fx = ((i * 73) % 256);
      const fy = ((i * 137) % 512);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130,96,58,0.06)' : 'rgba(255,250,235,0.09)';
      ctx.fillRect(fx, fy, 18 + (i % 24), 2);
    }
    const grad = ctx.createRadialGradient(128, 256, 40, 128, 256, 260);
    grad.addColorStop(0, 'rgba(255,248,230,0)');
    grad.addColorStop(1, 'rgba(120,86,44,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Bold outer crimson/indigo border frame + thin double inner rule
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, 224, 480);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, 192, 448);

    // Corner seal L-brackets
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 5;
    for (const [cx, cy, dx, dy] of [
      [44, 44, 24, 24],
      [212, 44, -24, 24],
      [44, 468, 24, -24],
      [212, 468, -24, -24],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx, cy);
      ctx.stroke();
    }

    // Fūinjutsu circular seal aura behind the central kanji
    ctx.strokeStyle = ringHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 256, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 256, 66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Top & bottom fūinjutsu seal bars + rune spikes
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    for (const yBar of [96, 118, 394, 416]) {
      ctx.beginPath();
      ctx.moveTo(56, yBar);
      ctx.lineTo(200, yBar);
      ctx.stroke();
    }
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 26px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('忍・起', 128, 70);
    ctx.fillText('術・封', 128, 442);

    // Side calligraphic seal dashes
    ctx.lineWidth = 3;
    for (let s = 0; s < 5; s++) {
      const sy = 152 + s * 52;
      ctx.beginPath();
      ctx.moveTo(46, sy);
      ctx.lineTo(60, sy + 10);
      ctx.moveTo(210, sy);
      ctx.lineTo(196, sy + 10);
      ctx.stroke();
    }

    // Centerpiece bold Kanji calligraphy (爆 or 封)
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 116px serif';
    ctx.fillText(kanji, 128, 262);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeUnfurledSummoningScrollTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Rich aged parchment ground
    ctx.fillStyle = '#f3e7c8';
    ctx.fillRect(0, 0, 512, 256);

    // Top & bottom crimson silk brocade trim bands
    ctx.fillStyle = '#9c2c28';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 234, 512, 22);
    ctx.fillStyle = '#d9b14e';
    ctx.fillRect(0, 22, 512, 5);
    ctx.fillRect(0, 229, 512, 5);

    // Fine parchment vertical framing lines
    ctx.strokeStyle = 'rgba(42,30,24,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 34, 476, 188);

    // Central Naruto Summoning Contract Seal Matrix (Kuchiyose circle)
    const cx = 256;
    const cy = 128;
    ctx.strokeStyle = '#201a18';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.stroke();

    // Radial seal formula spokes & rune glyphs
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56);
      ctx.lineTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74);
      ctx.stroke();
    }

    // Center kanji inside summoning seal
    ctx.fillStyle = '#1c1716';
    ctx.font = 'bold 42px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('口寄', cx, cy);

    // Left & right vertical contract signature columns + crimson blood-pact thumbprints
    ctx.strokeStyle = 'rgba(42,30,24,0.45)';
    ctx.lineWidth = 1.5;
    for (const colX of [62, 108, 154, 358, 404, 450]) {
      ctx.beginPath();
      ctx.moveTo(colX, 42);
      ctx.lineTo(colX, 214);
      ctx.stroke();
    }

    const signatures = [
      { x: 85, chars: ['契', '約', '忍'] },
      { x: 131, chars: ['自', '来', '也'] },
      { x: 381, chars: ['波', '風', '湊'] },
      { x: 427, chars: ['鳴', '人', '印'] },
    ];
    for (const sig of signatures) {
      ctx.fillStyle = '#231d1b';
      ctx.font = 'bold 22px serif';
      sig.chars.forEach((ch, idx) => {
        ctx.fillText(ch, sig.x, 70 + idx * 36);
      });
      // Crimson blood-pact thumbprint stamp below each signature
      ctx.fillStyle = 'rgba(168,38,34,0.78)';
      ctx.beginPath();
      ctx.ellipse(sig.x, 190, 9, 13, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeScrollBrocadeTexture(
  baseHex: string,
  trimHex: string,
  kanji: string,
  cartoucheBg = '#f5ecd4',
  inkHex = '#1e1918',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Woven silk diamond brocade pattern
    ctx.strokeStyle = 'rgba(255,244,210,0.16)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 24) {
      for (let x = 0; x < 256; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x + 12, y);
        ctx.lineTo(x + 24, y + 12);
        ctx.lineTo(x + 12, y + 24);
        ctx.lineTo(x, y + 12);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Gold/trim brocade end-bands
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 12, 256, 16);
    ctx.fillRect(0, 228, 256, 16);

    // Central title cartouche with Kanji (drawn cleanly for horizontal cylinder wrap)
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(-Math.PI * 0.5);
    ctx.fillStyle = cartoucheBg;
    ctx.fillRect(-44, -48, 88, 96);
    ctx.strokeStyle = trimHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(-44, -48, 88, 96);

    ctx.fillStyle = inkHex;
    ctx.font = 'bold 54px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kanji, 0, 2);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeUchihaCrestTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1b1e24';
    ctx.fillRect(0, 0, 128, 128);
    // Gold medallion rim
    ctx.strokeStyle = '#d9b14e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.stroke();

    // Uchiha fan top red half
    ctx.fillStyle = '#c8342e';
    ctx.beginPath();
    ctx.arc(64, 52, 34, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();

    // Uchiha fan bottom white half + white fan handle
    ctx.fillStyle = '#f5f2ea';
    ctx.beginPath();
    ctx.arc(64, 52, 34, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(57, 82, 14, 24);

    // Subtle dark separator curve
    ctx.strokeStyle = '#1b1e24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 52, 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type ArsenalSurfaceStyle =
  | 'steelHamon'
  | 'darkIron'
  | 'brushedBrass'
  | 'clothWeave'
  | 'tatamiWeave'
  | 'woodGrain'
  | 'plasterStucco'
  | 'stoneDungeon';

const cachedSurfaceMaps = new Map<
  ArsenalSurfaceStyle,
  { map: THREE.DataTexture; bumpMap: THREE.DataTexture }
>();

function getArsenalSurfaceMaps(style: ArsenalSurfaceStyle): {
  map: THREE.DataTexture;
  bumpMap: THREE.DataTexture;
} {
  const existing = cachedSurfaceMaps.get(style);
  if (existing) return existing;

  const size = 64;
  const colorData = new Uint8Array(size * size * 4);
  const bumpData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const noise = hash - Math.floor(hash);

      let lum = 242;
      let bump = 128;

      switch (style) {
        case 'steelHamon': {
          const hamonWave = Math.sin(u * Math.PI * 4) * 0.08 + Math.cos(u * Math.PI * 10) * 0.03;
          const temperEdge = Math.exp(-Math.pow((v - (0.38 + hamonWave)) * 9.5, 2));
          const fineBrush = Math.sin(x * 1.9) * 5;
          lum = Math.round(234 + temperEdge * 18 + fineBrush + (noise - 0.5) * 6);
          bump = Math.round(128 + fineBrush * 2.2 + temperEdge * 26 + (noise - 0.5) * 14);
          break;
        }
        case 'darkIron': {
          const pit = Math.sin(x * 0.85) * Math.cos(y * 0.85) * 9;
          lum = Math.round(236 + pit + (noise - 0.5) * 14);
          bump = Math.round(128 + pit * 3.2 + (noise - 0.5) * 34);
          break;
        }
        case 'brushedBrass': {
          const brush = Math.sin(y * 2.4 + Math.sin(x * 0.4) * 0.8) * 7;
          lum = Math.round(241 + brush + (noise - 0.5) * 8);
          bump = Math.round(128 + brush * 2.6 + (noise - 0.5) * 18);
          break;
        }
        case 'clothWeave': {
          const warp = Math.sin(x * 1.5708) * 8;
          const weft = Math.cos(y * 1.5708) * 8;
          const cross = ((x + y) & 2) === 0 ? warp : weft;
          lum = Math.round(238 + cross + (noise - 0.5) * 8);
          bump = Math.round(128 + cross * 3.4 + (noise - 0.5) * 16);
          break;
        }
        case 'tatamiWeave': {
          const reed = Math.sin(y * Math.PI) * 11;
          const stitch = x % 16 === 0 ? -14 : 0;
          lum = Math.round(238 + reed + stitch + (noise - 0.5) * 7);
          bump = Math.round(128 + reed * 3.5 + stitch * 2.2);
          break;
        }
        case 'woodGrain': {
          const ring = Math.sin(x * 0.55 + Math.sin(y * 0.18) * 2.2) * 11;
          const plankSeam = x % 16 === 0 ? -14 : 0;
          lum = Math.round(238 + ring + plankSeam + (noise - 0.5) * 7);
          bump = Math.round(128 + ring * 2.8 + plankSeam * 2.5 + (noise - 0.5) * 14);
          break;
        }
        case 'plasterStucco': {
          const trowel = Math.sin(x * 0.35 + y * 0.25) * 5;
          lum = Math.round(243 + trowel + (noise - 0.5) * 10);
          bump = Math.round(128 + trowel * 2.4 + (noise - 0.5) * 24);
          break;
        }
        case 'stoneDungeon': {
          const blockJoint = x % 32 === 0 || y % 16 === 0 ? -18 : 0;
          const chisel = Math.sin(x * 0.7) * Math.cos(y * 0.7) * 9;
          lum = Math.round(236 + chisel + blockJoint + (noise - 0.5) * 14);
          bump = Math.round(128 + chisel * 3.0 + blockJoint * 2.8 + (noise - 0.5) * 30);
          break;
        }
      }

      const c = Math.max(195, Math.min(255, lum));
      const b = Math.max(16, Math.min(240, bump));
      colorData[idx] = c;
      colorData[idx + 1] = c;
      colorData[idx + 2] = c;
      colorData[idx + 3] = 255;

      bumpData[idx] = b;
      bumpData[idx + 1] = b;
      bumpData[idx + 2] = b;
      bumpData[idx + 3] = 255;
    }
  }

  const map = new THREE.DataTexture(colorData, size, size, THREE.RGBAFormat);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.DataTexture(bumpData, size, size, THREE.RGBAFormat);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  const pair = { map, bumpMap };
  cachedSurfaceMaps.set(style, pair);
  return pair;
}

export function createArsenalTexturedMaterial(
  params: THREE.MeshStandardMaterialParameters,
  style: ArsenalSurfaceStyle,
  bumpScale = 0.014,
): THREE.MeshStandardMaterial {
  const { map, bumpMap } = getArsenalSurfaceMaps(style);
  return new THREE.MeshStandardMaterial({
    ...params,
    map,
    bumpMap,
    bumpScale,
  });
}

const STEEL_BLADE_MAT = createArsenalTexturedMaterial(
  {
    color: 0xd9e1e8,
    roughness: 0.22,
    metalness: 0.86,
  },
  'steelHamon',
  0.012,
);

const DARK_IRON_MAT = createArsenalTexturedMaterial(
  {
    color: 0x3b414a,
    roughness: 0.4,
    metalness: 0.74,
  },
  'darkIron',
  0.016,
);

const BRASS_GOLD_MAT = createArsenalTexturedMaterial(
  {
    color: 0xe3b84b,
    roughness: 0.26,
    metalness: 0.84,
  },
  'brushedBrass',
  0.012,
);

const CRIMSON_LACQUER_MAT = createArsenalTexturedMaterial(
  {
    color: 0xb63932,
    roughness: 0.3,
    metalness: 0.16,
  },
  'woodGrain',
  0.01,
);

const HANDLE_WRAP_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf0eadc,
    roughness: 0.84,
    metalness: 0.02,
  },
  'clothWeave',
  0.018,
);

const NAVY_CLOTH_MAT = createArsenalTexturedMaterial(
  {
    color: 0x2c3c54,
    roughness: 0.8,
    metalness: 0.05,
  },
  'clothWeave',
  0.018,
);

const LEATHER_BROWN_MAT = createArsenalTexturedMaterial(
  {
    color: 0x734a31,
    roughness: 0.72,
    metalness: 0.06,
  },
  'clothWeave',
  0.015,
);

const CHUNIN_GREEN_MAT = createArsenalTexturedMaterial(
  {
    color: 0x4b7757,
    roughness: 0.76,
    metalness: 0.04,
  },
  'clothWeave',
  0.016,
);

const CHAKRA_CYAN_GLOW = new THREE.MeshStandardMaterial({
  color: 0x7ae8ff,
  emissive: 0x3ec8f0,
  emissiveIntensity: 0.9,
  roughness: 0.2,
  metalness: 0.1,
});

const STAMINA_GOLD_GLOW = new THREE.MeshStandardMaterial({
  color: 0xffe074,
  emissive: 0xf4a828,
  emissiveIntensity: 0.85,
  roughness: 0.22,
  metalness: 0.12,
});

const EMERALD_GEM_MAT = new THREE.MeshStandardMaterial({
  color: 0x52d48c,
  emissive: 0x229958,
  emissiveIntensity: 0.55,
  roughness: 0.22,
  metalness: 0.18,
});

const AMETHYST_ORE_MAT = new THREE.MeshStandardMaterial({
  color: 0xb57ef0,
  emissive: 0x7a42c4,
  emissiveIntensity: 0.5,
  roughness: 0.2,
  metalness: 0.2,
});

const PARCHMENT_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf5ebd2,
    roughness: 0.8,
    metalness: 0.02,
  },
  'clothWeave',
  0.012,
);

const CERAMIC_BOWL_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf7f2e8,
    roughness: 0.28,
    metalness: 0.06,
  },
  'plasterStucco',
  0.008,
);

const BROTH_AMBER_MAT = createArsenalTexturedMaterial(
  {
    color: 0xd98a3b,
    roughness: 0.18,
    metalness: 0.05,
  },
  'plasterStucco',
  0.006,
);

const NOODLE_GOLD_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf4d378,
    roughness: 0.55,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.012,
);

const NARUTOMAKI_PINK_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf28fa8,
    roughness: 0.45,
    metalness: 0.02,
  },
  'plasterStucco',
  0.008,
);

const CHASHU_PORK_MAT = createArsenalTexturedMaterial(
  {
    color: 0xa66341,
    roughness: 0.52,
    metalness: 0.04,
  },
  'woodGrain',
  0.012,
);

const NORI_DARK_MAT = createArsenalTexturedMaterial(
  {
    color: 0x24332a,
    roughness: 0.72,
    metalness: 0.04,
  },
  'clothWeave',
  0.012,
);

const FROG_GREEN_MAT = createArsenalTexturedMaterial(
  {
    color: 0x5fa658,
    roughness: 0.62,
    metalness: 0.04,
  },
  'clothWeave',
  0.014,
);

const OBSIDIAN_LACQUER_MAT = createArsenalTexturedMaterial(
  {
    color: 0x1b1e24,
    roughness: 0.2,
    metalness: 0.26,
  },
  'woodGrain',
  0.008,
);

const IVORY_LACQUER_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf1eee5,
    roughness: 0.22,
    metalness: 0.14,
  },
  'plasterStucco',
  0.006,
);

const CHIDORI_LIGHTNING_MAT = new THREE.MeshStandardMaterial({
  color: 0x32d5ff,
  emissive: 0x0ea5e9,
  emissiveIntensity: 1.55,
  roughness: 0.14,
  metalness: 0.1,
});

const WHITE_CHAKRA_GLOW = new THREE.MeshStandardMaterial({
  color: 0xf4f9ff,
  emissive: 0xcbe8ff,
  emissiveIntensity: 1.15,
  roughness: 0.16,
  metalness: 0.12,
});

const KIBA_GOLD_LIGHTNING_MAT = new THREE.MeshStandardMaterial({
  color: 0xfff0a8,
  emissive: 0xffb830,
  emissiveIntensity: 1.25,
  roughness: 0.16,
  metalness: 0.12,
});

const EMBER_ORANGE_GLOW = new THREE.MeshStandardMaterial({
  color: 0xffc05c,
  emissive: 0xff4b1a,
  emissiveIntensity: 1.4,
  roughness: 0.18,
  metalness: 0.08,
});

const HEMP_TWINE_MAT = createArsenalTexturedMaterial(
  {
    color: 0xc9ab78,
    roughness: 0.88,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.018,
);

const PURPLE_INK_MAT = createArsenalTexturedMaterial(
  {
    color: 0x4b3575,
    roughness: 0.72,
    metalness: 0.06,
  },
  'clothWeave',
  0.016,
);

const VELVET_CRIMSON_MAT = createArsenalTexturedMaterial(
  {
    color: 0x6c1a22,
    roughness: 0.9,
    metalness: 0.02,
  },
  'clothWeave',
  0.014,
);

const SEAL_TAG_MAT = createArsenalTexturedMaterial(
  {
    color: 0xfff8e6,
    roughness: 0.78,
    metalness: 0.02,
  },
  'clothWeave',
  0.01,
);

const SEALING_PURPLE_TAG_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf6f0e4,
    roughness: 0.78,
    metalness: 0.02,
  },
  'clothWeave',
  0.01,
);

const UNFURLED_SUMMON_SCROLL_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf5ebd2,
    roughness: 0.78,
    metalness: 0.02,
  },
  'clothWeave',
  0.01,
);

const UCHIHA_CREST_MAT = createArsenalTexturedMaterial(
  {
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.22,
  },
  'woodGrain',
  0.006,
);

const SCROLL_BROCADE_CRIMSON_MAT = createArsenalTexturedMaterial(
  {
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.12,
  },
  'clothWeave',
  0.012,
);

const SCROLL_BROCADE_EMERALD_MAT = createArsenalTexturedMaterial(
  {
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.08,
  },
  'clothWeave',
  0.012,
);

const SCROLL_BROCADE_HEAVEN_MAT = createArsenalTexturedMaterial(
  {
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.06,
  },
  'clothWeave',
  0.012,
);

const SCROLL_BROCADE_EARTH_MAT = createArsenalTexturedMaterial(
  {
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.08,
  },
  'clothWeave',
  0.012,
);

let cachedSealTex: THREE.CanvasTexture | null = null;
function getSealTagMat(): THREE.MeshStandardMaterial {
  if (!cachedSealTex && typeof document !== 'undefined') {
    cachedSealTex = makeSealPaperTexture('#f7efd8', '#c83e36', '爆', '#201918', '#b8322c');
    SEAL_TAG_MAT.map = cachedSealTex;
    SEAL_TAG_MAT.needsUpdate = true;
  }
  return SEAL_TAG_MAT;
}

let cachedSealingPurpleTex: THREE.CanvasTexture | null = null;
function getSealingPurpleTagMat(): THREE.MeshStandardMaterial {
  if (!cachedSealingPurpleTex && typeof document !== 'undefined') {
    cachedSealingPurpleTex = makeSealPaperTexture('#f4efe2', '#4c347a', '封', '#1f1830', '#6344a0');
    SEALING_PURPLE_TAG_MAT.map = cachedSealingPurpleTex;
    SEALING_PURPLE_TAG_MAT.needsUpdate = true;
  }
  return SEALING_PURPLE_TAG_MAT;
}

let cachedUnfurledSummonTex: THREE.CanvasTexture | null = null;
function getUnfurledSummonScrollMat(): THREE.MeshStandardMaterial {
  if (!cachedUnfurledSummonTex && typeof document !== 'undefined') {
    cachedUnfurledSummonTex = makeUnfurledSummoningScrollTexture();
    UNFURLED_SUMMON_SCROLL_MAT.map = cachedUnfurledSummonTex;
    UNFURLED_SUMMON_SCROLL_MAT.needsUpdate = true;
  }
  return UNFURLED_SUMMON_SCROLL_MAT;
}

let cachedUchihaCrestTex: THREE.CanvasTexture | null = null;
function getUchihaCrestMat(): THREE.MeshStandardMaterial {
  if (!cachedUchihaCrestTex && typeof document !== 'undefined') {
    cachedUchihaCrestTex = makeUchihaCrestTexture();
    UCHIHA_CREST_MAT.map = cachedUchihaCrestTex;
    UCHIHA_CREST_MAT.needsUpdate = true;
  }
  return UCHIHA_CREST_MAT;
}

let cachedScrollBrocadesReady = false;
function ensureScrollBrocadeMats(): void {
  if (cachedScrollBrocadesReady || typeof document === 'undefined') return;
  cachedScrollBrocadesReady = true;
  SCROLL_BROCADE_CRIMSON_MAT.map = makeScrollBrocadeTexture('#a92f29', '#d9b14e', '禁');
  SCROLL_BROCADE_CRIMSON_MAT.needsUpdate = true;
  SCROLL_BROCADE_EMERALD_MAT.map = makeScrollBrocadeTexture('#3e6d4d', '#d9b14e', '任');
  SCROLL_BROCADE_EMERALD_MAT.needsUpdate = true;
  SCROLL_BROCADE_HEAVEN_MAT.map = makeScrollBrocadeTexture('#eae4d3', '#3b5680', '天', '#ffffff', '#223454');
  SCROLL_BROCADE_HEAVEN_MAT.needsUpdate = true;
  SCROLL_BROCADE_EARTH_MAT.map = makeScrollBrocadeTexture('#263854', '#d9b14e', '地', '#f5ecd4', '#1d273b');
  SCROLL_BROCADE_EARTH_MAT.needsUpdate = true;
}

/**
 * Helper: Watertight organically curved 3D paper-tag mesh with clean planar UVs on both sides
 * so explosive tags & sealing talismans wave and curl naturally like real washi paper.
 */
function createCurvedPaperTagMesh(
  width: number,
  height: number,
  thickness: number,
  curlZ: number,
  twistZ: number,
  mat: THREE.Material,
  p: NarutoStudioPalettes['konoha'],
  name?: string,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(width, height, thickness, 4, 14, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const u = x / Math.max(width, 0.0001); // -0.5 .. 0.5
    const v = y / Math.max(height, 0.0001) + 0.5; // 0 .. 1
    const wave =
      Math.sin(v * Math.PI * 1.15) * curlZ +
      Math.pow(v - 0.35, 2) * curlZ * 0.65 +
      Math.sin(v * Math.PI) * u * twistZ;
    pos.setZ(i, z + wave);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return makeKonohaMesh(geo, mat, p, { noEdges: true, name });
}

/**
 * Helper: Curved unfurled parchment sheet connecting two scroll rollers with crisp 0..1 top/bottom UVs.
 */
function createUnfurledParchmentMesh(
  width: number,
  depth: number,
  thickness: number,
  archY: number,
  mat: THREE.Material,
  p: NarutoStudioPalettes['konoha'],
  name?: string,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(width, thickness, depth, 18, 1, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = x / Math.max(width, 0.0001) + 0.5; // 0 .. 1
    const edgeCurl = Math.pow(Math.abs(t - 0.5) * 2, 2.2) * archY * 0.7;
    const centerRipple = Math.sin(t * Math.PI) * archY * 0.42;
    const edgeWave = Math.sin((z / Math.max(depth, 0.0001) + 0.5) * Math.PI) * 0.006;
    pos.setY(i, y + edgeCurl + centerRipple + edgeWave);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return makeKonohaMesh(geo, mat, p, { noEdges: true, name });
}

/**
 * Helper: Jagged glowing lightning arc tube wrapping around a horizontal or tilted blade.
 */
function createChakraLightningArc(
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  p: NarutoStudioPalettes['konoha'],
  name?: string,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.2);
  const geo = new THREE.TubeGeometry(curve, Math.max(12, points.length * 3), radius, 6, false);
  return makeKonohaMesh(geo, mat, p, { noEdges: true, name });
}

/**
 * Helper: Sculpted leaf-blade kunai (optionally tri-prong Flying Raijin variant)
 * Origin at pommel ring bottom (y=0), extending vertically along +Y (~0.92m hero scale for crisp readability).
 */
function buildSculptedKunaiMesh(
  palettes: NarutoStudioPalettes,
  opts: { flyingRaijin?: boolean; scale?: number; name?: string } = {},
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = opts.name ?? (opts.flyingRaijin ? 'Weapon_Kunai_FlyingRaijin' : 'Weapon_Kunai_Standard');
  const s = opts.scale ?? 1.0;

  // Pommel finger ring
  const ring = makeKonohaMesh(
    new THREE.TorusGeometry(0.085 * s, 0.022 * s, 12, 24),
    opts.flyingRaijin ? BRASS_GOLD_MAT : DARK_IRON_MAT,
    p,
    { noEdges: true },
  );
  ring.position.y = 0.095 * s;
  g.add(ring);

  // Pommel collar
  const collar = createBeveledKonohaDrumMesh(0.036 * s, 0.044 * s, 0.07 * s, DARK_IRON_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  collar.position.y = 0.2 * s;
  g.add(collar);

  // Grip shaft + wrapped cloth bands (or yellow Flying Raijin seal strip)
  const grip = createBeveledKonohaDrumMesh(0.038 * s, 0.036 * s, 0.34 * s, DARK_IRON_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  grip.position.y = 0.39 * s;
  g.add(grip);

  for (let b = 0; b < 6; b++) {
    const band = createBeveledKonohaDrumMesh(
      0.044 * s,
      0.044 * s,
      0.044 * s,
      opts.flyingRaijin ? (b % 2 === 0 ? STAMINA_GOLD_GLOW : HANDLE_WRAP_MAT) : HANDLE_WRAP_MAT,
      p,
      { radialSegments: 12, noEdges: true },
    );
    band.position.y = (0.25 + b * 0.052) * s;
    band.rotation.z = (b % 2 === 0 ? 1 : -1) * 0.14;
    g.add(band);
  }

  // Guard bolster
  const guard = createBeveledKonohaBlockMesh(
    (opts.flyingRaijin ? 0.22 : 0.13) * s,
    0.055 * s,
    0.07 * s,
    opts.flyingRaijin ? BRASS_GOLD_MAT : DARK_IRON_MAT,
    p,
    { bevel: 0.01 * s, noEdges: true },
  );
  guard.position.y = 0.575 * s;
  g.add(guard);

  // Sculpted diamond leaf blade via ExtrudeGeometry
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(0.115 * s, 0.13 * s);
  bladeShape.lineTo(0, 0.58 * s);
  bladeShape.lineTo(-0.115 * s, 0.13 * s);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.022 * s,
    bevelEnabled: true,
    bevelThickness: 0.014 * s,
    bevelSize: 0.014 * s,
    bevelSegments: 2,
  });
  bladeGeo.center();
  const blade = makeKonohaMesh(bladeGeo, STEEL_BLADE_MAT, p, { subtleEdges: true });
  blade.position.y = 0.87 * s;
  g.add(blade);

  // Center spine ridge + recessed forged fuller blood-channel for sharp specular catch
  const spine = makeKonohaMesh(
    new THREE.ConeGeometry(0.032 * s, 0.56 * s, 4),
    DARK_IRON_MAT,
    p,
    { noEdges: true },
  );
  spine.scale.set(0.6, 1, 0.65);
  spine.position.y = 0.88 * s;
  g.add(spine);

  const fuller = createBeveledKonohaBlockMesh(
    0.048 * s,
    0.26 * s,
    0.042 * s,
    opts.flyingRaijin ? BRASS_GOLD_MAT : DARK_IRON_MAT,
    p,
    { bevel: 0.005 * s, noEdges: true },
  );
  fuller.position.y = 0.76 * s;
  g.add(fuller);

  if (opts.flyingRaijin) {
    // Iconic twin curved side-prongs for Flying Raijin kunai
    for (const sx of [-1, 1]) {
      const prongShape = new THREE.Shape();
      prongShape.moveTo(0, 0);
      prongShape.quadraticCurveTo(sx * 0.16 * s, 0.08 * s, sx * 0.21 * s, 0.34 * s);
      prongShape.quadraticCurveTo(sx * 0.11 * s, 0.22 * s, sx * 0.06 * s, 0.15 * s);
      prongShape.closePath();
      const pGeo = new THREE.ExtrudeGeometry(prongShape, {
        depth: 0.018 * s,
        bevelEnabled: true,
        bevelThickness: 0.008 * s,
        bevelSize: 0.008 * s,
        bevelSegments: 2,
      });
      pGeo.translate(0, 0, -0.009 * s);
      const prong = makeKonohaMesh(pGeo, STEEL_BLADE_MAT, p, { subtleEdges: true });
      prong.position.set(sx * 0.04 * s, 0.58 * s, 0);
      g.add(prong);
    }
    // Red silk tassel tied to pommel ring
    const tassel = createBeveledKonohaDrumMesh(0.022 * s, 0.036 * s, 0.11 * s, CRIMSON_LACQUER_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    tassel.position.set(0.08 * s, 0.09 * s, 0);
    tassel.rotation.z = 0.45;
    g.add(tassel);
  }

  return g;
}

/**
 * Helper: Sculpted 4-point shuriken star (with recessed bevel & center ring hole)
 */
function buildShurikenStar(
  palettes: NarutoStudioPalettes,
  radius: number,
  thickness: number,
  curvedFuma = false,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();

  // Central ring hub
  const hub = makeKonohaMesh(
    new THREE.TorusGeometry(radius * (curvedFuma ? 0.22 : 0.18), thickness * 1.1, 14, 28),
    curvedFuma ? BRASS_GOLD_MAT : DARK_IRON_MAT,
    p,
    { noEdges: true },
  );
  g.add(hub);

  const innerRing = makeKonohaMesh(
    new THREE.TorusGeometry(radius * (curvedFuma ? 0.14 : 0.12), thickness * 0.55, 10, 24),
    DARK_IRON_MAT,
    p,
    { noEdges: true },
  );
  g.add(innerRing);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const armGroup = new THREE.Group();
    armGroup.rotation.z = ang;

    const bladeShape = new THREE.Shape();
    if (curvedFuma) {
      // Swept collapsible Fuma blade with spine notch
      bladeShape.moveTo(radius * 0.18, -radius * 0.09);
      bladeShape.quadraticCurveTo(radius * 0.56, -radius * 0.17, radius * 0.98, radius * 0.14);
      bladeShape.quadraticCurveTo(radius * 0.64, radius * 0.24, radius * 0.2, radius * 0.13);
      bladeShape.closePath();
    } else {
      bladeShape.moveTo(radius * 0.14, -radius * 0.16);
      bladeShape.lineTo(radius * 0.98, 0);
      bladeShape.lineTo(radius * 0.14, radius * 0.16);
      bladeShape.closePath();
    }

    const geo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: thickness * 0.45,
      bevelSize: thickness * 0.45,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -thickness * 0.5);
    const blade = makeKonohaMesh(geo, STEEL_BLADE_MAT, p, { subtleEdges: true });
    armGroup.add(blade);

    // Fuller groove / rivet pin
    const rivet = createBeveledKonohaDrumMesh(
      radius * 0.045,
      radius * 0.045,
      thickness * 2.1,
      curvedFuma ? BRASS_GOLD_MAT : DARK_IRON_MAT,
      p,
      { radialSegments: 10, noEdges: true },
    );
    rivet.rotation.x = Math.PI * 0.5;
    rivet.position.set(radius * 0.26, 0, 0);
    armGroup.add(rivet);

    if (curvedFuma) {
      const darkInlay = createBeveledKonohaBlockMesh(
        radius * 0.46,
        radius * 0.055,
        thickness * 1.4,
        DARK_IRON_MAT,
        p,
        { bevel: thickness * 0.18, noEdges: true },
      );
      darkInlay.position.set(radius * 0.52, radius * 0.02, 0);
      darkInlay.rotation.z = 0.14;
      armGroup.add(darkInlay);
    }

    g.add(armGroup);
  }

  return g;
}

/**
 * Helper: AAA sculpted collectible scroll featuring spiral-layered parchment ends,
 * LatheGeometry turned jikusaki finials, gold silk border trim, braided tie bow,
 * dangling silk tassels, wax seal stamp, and optional shoulder carry straps.
 */
function buildCollectibleScroll(
  palettes: NarutoStudioPalettes,
  opts: {
    length: number;
    radius: number;
    wrapMat: THREE.Material;
    capMat?: THREE.Material;
    tieMat?: THREE.Material;
    shoulderStraps?: boolean;
    name?: string;
  },
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = opts.name ?? 'Pickup_Scroll';
  const r = opts.radius;
  const L = opts.length;
  const capMat = opts.capMat ?? BRASS_GOLD_MAT;
  const tieMat = opts.tieMat ?? HANDLE_WRAP_MAT;

  // Main brocade-wrapped scroll cylinder
  const core = createBeveledKonohaDrumMesh(r, r, L, opts.wrapMat, p, {
    radialSegments: 22,
    subtleEdges: true,
  });
  core.rotation.z = Math.PI * 0.5;
  g.add(core);

  // Decorative gold-trimmed brocade collar bands near both ends
  for (const sx of [-1, 1]) {
    const trimBand = createBeveledKonohaDrumMesh(r * 1.028, r * 1.028, L * 0.065, BRASS_GOLD_MAT, p, {
      radialSegments: 20,
      noEdges: true,
    });
    trimBand.rotation.z = Math.PI * 0.5;
    trimBand.position.x = sx * (L * 0.42);
    g.add(trimBand);
  }

  // Turned LatheGeometry jikusaki roller finial profile (reused for left/right ends)
  const finialPts = [
    new THREE.Vector2(r * 0.44, 0),
    new THREE.Vector2(r * 0.54, 0.015),
    new THREE.Vector2(r * 0.46, 0.042),
    new THREE.Vector2(r * 0.58, 0.072),
    new THREE.Vector2(r * 0.54, 0.105),
    new THREE.Vector2(r * 0.36, 0.125),
    new THREE.Vector2(r * 0.22, 0.142),
    new THREE.Vector2(0.004, 0.148),
  ];
  const finialGeo = new THREE.LatheGeometry(finialPts, 16);

  // Concentric multi-layered rolled parchment rings + turned jikusaki finials at both ends
  for (const sx of [-1, 1]) {
    // Outer rolled parchment coil
    const outerCoil = createBeveledKonohaDrumMesh(r * 0.94, r * 0.94, 0.032, PARCHMENT_MAT, p, {
      radialSegments: 20,
      noEdges: true,
    });
    outerCoil.rotation.z = Math.PI * 0.5;
    outerCoil.position.x = sx * (L * 0.5 + 0.012);
    g.add(outerCoil);

    // Inner darker parchment spiral shadow recess ring
    const spiralShadow = createBeveledKonohaDrumMesh(r * 0.78, r * 0.78, 0.036, HEMP_TWINE_MAT, p, {
      radialSegments: 18,
      noEdges: true,
    });
    spiralShadow.rotation.z = Math.PI * 0.5;
    spiralShadow.position.x = sx * (L * 0.5 + 0.016);
    g.add(spiralShadow);

    // Inner bright parchment coil layer
    const innerCoil = createBeveledKonohaDrumMesh(r * 0.64, r * 0.64, 0.04, PARCHMENT_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    innerCoil.rotation.z = Math.PI * 0.5;
    innerCoil.position.x = sx * (L * 0.5 + 0.02);
    g.add(innerCoil);

    // Turned LatheGeometry jikusaki wooden/brass finial rod
    const finial = makeKonohaMesh(finialGeo, capMat, p, { noEdges: true });
    finial.rotation.z = sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    finial.position.x = sx * (L * 0.5 + 0.025);
    g.add(finial);

    // Brass end-pin ring accent
    const collarRing = makeKonohaMesh(
      new THREE.TorusGeometry(r * 0.53, Math.max(0.009, r * 0.085), 8, 16),
      BRASS_GOLD_MAT,
      p,
      { noEdges: true },
    );
    collarRing.rotation.y = Math.PI * 0.5;
    collarRing.position.x = sx * (L * 0.5 + 0.095);
    g.add(collarRing);
  }

  // Center braided silk tie sash (makio) with twin loops, dangling tassels & embossed wax seal
  const sash = createBeveledKonohaDrumMesh(r * 1.075, r * 1.075, L * 0.12, tieMat, p, {
    radialSegments: 20,
    noEdges: true,
  });
  sash.rotation.z = Math.PI * 0.5;
  g.add(sash);

  // Sculpted bow knot ears
  for (const bx of [-1, 1]) {
    const bowLoop = makeKonohaMesh(
      new THREE.TorusGeometry(r * 0.28, Math.max(0.012, r * 0.1), 8, 14),
      tieMat,
      p,
      { noEdges: true },
    );
    bowLoop.position.set(bx * r * 0.34, r * 0.18, r * 1.05);
    bowLoop.rotation.z = bx * 0.45;
    bowLoop.rotation.y = bx * 0.25;
    g.add(bowLoop);

    // Dangling curved silk tassel cord + flared silk skirt
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bx * r * 0.14, 0, r * 1.06),
      new THREE.Vector3(bx * r * 0.36, -r * 0.38, r * 1.08),
      new THREE.Vector3(bx * r * 0.48, -r * 0.78, r * 0.94),
    ]);
    const cordMesh = makeKonohaMesh(
      new THREE.TubeGeometry(cordCurve, 10, Math.max(0.008, r * 0.075), 6, false),
      tieMat,
      p,
      { noEdges: true },
    );
    g.add(cordMesh);

    const tasselBell = makeKonohaMesh(
      new THREE.ConeGeometry(Math.max(0.018, r * 0.18), Math.max(0.04, r * 0.38), 10),
      tieMat,
      p,
      { noEdges: true },
    );
    tasselBell.position.set(bx * r * 0.5, -r * 0.92, r * 0.91);
    tasselBell.rotation.z = bx * 0.2;
    g.add(tasselBell);
  }

  // Embossed crimson wax seal stamp with brass border ring
  const waxRim = createBeveledKonohaDrumMesh(r * 0.46, r * 0.46, 0.026, BRASS_GOLD_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  waxRim.rotation.x = Math.PI * 0.5;
  waxRim.position.set(0, 0, r * 1.065);
  g.add(waxRim);

  const waxSeal = createBeveledKonohaDrumMesh(r * 0.38, r * 0.38, 0.032, CRIMSON_LACQUER_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  waxSeal.rotation.x = Math.PI * 0.5;
  waxSeal.position.set(0, 0, r * 1.075);
  g.add(waxSeal);

  // Optional dual leather shoulder-carry straps & brass buckles for giant Forbidden Jutsu back-scrolls
  if (opts.shoulderStraps) {
    for (const sx of [-1, 1]) {
      const strap = createBeveledKonohaDrumMesh(r * 1.09, r * 1.09, 0.068, LEATHER_BROWN_MAT, p, {
        radialSegments: 20,
        noEdges: true,
      });
      strap.rotation.z = Math.PI * 0.5;
      strap.position.x = sx * (L * 0.26);
      g.add(strap);

      const buckle = createBeveledKonohaBlockMesh(0.056, 0.045, 0.026, BRASS_GOLD_MAT, p, {
        bevel: 0.005,
        noEdges: true,
      });
      buckle.position.set(sx * (L * 0.26), 0, r * 1.09);
      g.add(buckle);
    }
  }

  return g;
}

/**
 * Helper: Subtle timber/lacquer exhibition tray or resting cushion so weapons sit cleanly at y=0
 */
function createCompactWeaponRest(
  palettes: NarutoStudioPalettes,
  w: number,
  d: number,
  h = 0.08,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Weapon_Display_Cradle';

  // Stepped footed wooden base plinth tucked cleanly beneath the exhibition tray
  const footH = Math.max(0.028, h * 0.36);
  const trayH = Math.max(0.045, h - footH);

  for (const sx of [-1, 1]) {
    const footRail = createBeveledKonohaBlockMesh(0.11, footH, d * 0.78, DARK_IRON_MAT, p, {
      bevel: 0.01,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    footRail.position.set(sx * (w * 0.36), footH * 0.5, 0);
    g.add(footRail);
  }

  // Smoothly rounded chamfered cedar exhibition deck
  const base = createBeveledKonohaBlockMesh(w, trayH, d, p.woodTimber, p, {
    bevel: 0.018,
    cornerRadius: 0.11,
    subtleEdges: true,
  });
  base.position.y = footH + trayH * 0.5;
  g.add(base);

  // Inset crimson lacquer velvet cushion pad with soft pillowed edge
  const runner = createBeveledKonohaBlockMesh(w * 0.88, 0.026, d * 0.82, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.075,
    noEdges: true,
  });
  runner.position.y = h + 0.008;
  g.add(runner);

  // Flush curved brass edge-trim inlays hugging the left & right tray rims
  for (const sx of [-1, 1]) {
    const rimBar = createBeveledKonohaBlockMesh(0.028, trayH * 0.62, d * 0.58, BRASS_GOLD_MAT, p, {
      bevel: 0.006,
      cornerRadius: 0.01,
      noEdges: true,
    });
    rimBar.position.set(sx * (w * 0.5 - 0.006), footH + trayH * 0.5, 0);
    g.add(rimBar);
  }

  // Central carved brass reliquary plaque on front apron + rear balance clasp
  for (const sz of [-1, 1]) {
    const plaque = createBeveledKonohaBlockMesh(
      Math.min(0.28, w * 0.24),
      trayH * 0.58,
      0.026,
      BRASS_GOLD_MAT,
      p,
      {
        bevel: 0.006,
        cornerRadius: 0.008,
        noEdges: true,
      },
    );
    plaque.position.set(0, footH + trayH * 0.5, sz * (d * 0.5 - 0.006));
    g.add(plaque);
  }
  return g;
}

/* ============================================================================
 * 10 STANDALONE WEAPONS & SHINOBI GEAR ASSETS
 * ========================================================================== */

function buildArsenalKunaiSet(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_01_Standard_And_Flying_Raijin_Kunai_Set';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.55, 0.72, 0.09);
  root.add(rest);

  // Two twin vertical saddle notches holding the pair proudly for inspection & clean separation
  for (const sx of [-0.42, 0.42]) {
    const notch = createBeveledKonohaBlockMesh(0.16, 0.24, 0.14, p.woodTimber, p, {
      bevel: 0.016,
      subtleEdges: true,
    });
    notch.position.set(sx, 0.21, 0);
    root.add(notch);
  }

  const weaponsGroup = new THREE.Group();
  weaponsGroup.name = 'Equippable_Kunai_Pair';

  const stdKunai = buildSculptedKunaiMesh(palettes, {
    flyingRaijin: false,
    scale: 1.05,
    name: 'Weapon_Kunai_Standard',
  });
  stdKunai.position.set(-0.42, 0.18, 0);
  stdKunai.rotation.z = -0.16;
  weaponsGroup.add(stdKunai);

  const raijinKunai = buildSculptedKunaiMesh(palettes, {
    flyingRaijin: true,
    scale: 1.12,
    name: 'Weapon_Kunai_FlyingRaijin',
  });
  raijinKunai.position.set(0.42, 0.18, 0);
  raijinKunai.rotation.z = 0.12;
  weaponsGroup.add(raijinKunai);

  // Leather thigh kunai holster lying center-front
  const holster = createBeveledKonohaBlockMesh(0.24, 0.16, 0.38, LEATHER_BROWN_MAT, p, {
    bevel: 0.025,
    subtleEdges: true,
    name: 'Gear_Kunai_Holster',
  });
  holster.position.set(0, 0.17, 0.14);
  weaponsGroup.add(holster);

  const flap = createBeveledKonohaBlockMesh(0.25, 0.05, 0.2, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.01,
    noEdges: true,
  });
  flap.position.set(0, 0.26, 0.2);
  flap.rotation.x = 0.24;
  weaponsGroup.add(flap);

  addExplode(explodeLayers, weaponsGroup, 0.45);
  root.add(weaponsGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalShurikenSet(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_02_FourPoint_And_Pinwheel_Shuriken_Pack';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.5, 0.85, 0.09);
  root.add(rest);

  // Rear timber upright stand supporting 3 shuriken stars cleanly
  const backRack = createBeveledKonohaBlockMesh(1.18, 0.56, 0.1, p.woodTimber, p, {
    bevel: 0.015,
    subtleEdges: true,
  });
  backRack.position.set(0, 0.36, -0.18);
  root.add(backRack);

  const starsGroup = new THREE.Group();
  starsGroup.name = 'Equippable_Shuriken_Collection';

  // Hero large 4-point shuriken
  const star1 = buildShurikenStar(palettes, 0.38, 0.024, false);
  star1.name = 'Weapon_Shuriken_Standard';
  star1.position.set(-0.36, 0.62, -0.08);
  star1.rotation.z = 0.28;
  starsGroup.add(star1);

  // Pinwheel curved shuriken
  const star2 = buildShurikenStar(palettes, 0.42, 0.026, true);
  star2.name = 'Weapon_Shuriken_Pinwheel';
  star2.position.set(0.32, 0.66, -0.06);
  star2.rotation.z = 0.52;
  starsGroup.add(star2);

  // Pair of compact throwing stars resting on cloth tray
  for (let i = 0; i < 2; i++) {
    const mini = buildShurikenStar(palettes, 0.22, 0.018, false);
    mini.name = `Weapon_Shuriken_Compact_${i + 1}`;
    mini.rotation.x = Math.PI * 0.5;
    mini.rotation.z = 0.35 + i * 0.7;
    mini.position.set(-0.32 + i * 0.42, 0.13 + i * 0.03, 0.18);
    starsGroup.add(mini);
  }

  // Belt shuriken pouch on right front
  const pouch = createBeveledKonohaBlockMesh(0.32, 0.24, 0.26, NAVY_CLOTH_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
    name: 'Gear_Shuriken_Pouch',
  });
  pouch.position.set(0.46, 0.22, 0.18);
  starsGroup.add(pouch);

  const strap = createBeveledKonohaBlockMesh(0.34, 0.05, 0.28, LEATHER_BROWN_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  strap.position.set(0.46, 0.24, 0.18);
  starsGroup.add(strap);

  addExplode(explodeLayers, starsGroup, 0.45);
  root.add(starsGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalFumaShuriken(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_03_Giant_Collapsible_Fuma_Shuriken';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Heavy timber vertical easel stand holding the giant 1.5m Fuma Shuriken at eye height
  const base = createCompactWeaponRest(palettes, 1.35, 0.72, 0.1);
  root.add(base);

  const pillar = createBeveledKonohaBlockMesh(0.22, 0.88, 0.16, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  pillar.position.set(0, 0.52, -0.08);
  root.add(pillar);

  const axle = createBeveledKonohaDrumMesh(0.085, 0.085, 0.28, BRASS_GOLD_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  axle.rotation.x = Math.PI * 0.5;
  axle.position.set(0, 0.92, 0.02);
  root.add(axle);

  const fumaGroup = new THREE.Group();
  fumaGroup.name = 'Weapon_Giant_Fuma_Shuriken';
  fumaGroup.position.set(0, 0.92, 0.1);

  const giantStar = buildShurikenStar(palettes, 0.78, 0.042, true);
  fumaGroup.add(giantStar);

  // Brass folding lock pins & back-carry leather strap clasp
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const lockLug = createBeveledKonohaBlockMesh(0.09, 0.09, 0.09, DARK_IRON_MAT, p, {
      bevel: 0.012,
      noEdges: true,
    });
    lockLug.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0);
    fumaGroup.add(lockLug);
  }

  addExplode(explodeLayers, fumaGroup, 0.55);
  root.add(fumaGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      fumaGroup.rotation.z = Math.sin(t * 0.9) * 0.18;
    },
  ];

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

function buildArsenalExplosiveTagBundle(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_04_Explosive_Tags_And_Armed_Kunai';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.66, 0.92, 0.09);
  root.add(rest);

  const tagsGroup = new THREE.Group();
  tagsGroup.name = 'Weapon_Explosive_Tag_Kit';

  const explosiveMat = getSealTagMat();
  const sealingMat = getSealingPurpleTagMat();

  // 1. Slotted dark-wood seal easel at rear-left displaying 5 organically curved fanned paper tags
  const easelBase = createBeveledKonohaBlockMesh(0.88, 0.08, 0.24, p.woodTimber, p, {
    bevel: 0.012,
    subtleEdges: true,
    name: 'Seal_Tag_Easel_Base',
  });
  easelBase.position.set(-0.32, 0.13, -0.19);
  root.add(easelBase);

  const easelBackRail = createBeveledKonohaBlockMesh(0.82, 0.34, 0.045, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.008,
    subtleEdges: true,
  });
  easelBackRail.position.set(-0.32, 0.32, -0.27);
  easelBackRail.rotation.x = -0.22;
  root.add(easelBackRail);

  for (let i = 0; i < 5; i++) {
    const isSealing = i === 1 || i === 3;
    const tag = createCurvedPaperTagMesh(
      0.22,
      0.5,
      0.01,
      0.042 + (i % 2) * 0.015,
      (i - 2) * 0.018,
      isSealing ? sealingMat : explosiveMat,
      p,
      `Weapon_Explosive_Tag_${i + 1}`,
    );
    tag.position.set(-0.58 + i * 0.132, 0.42 + Math.abs(i - 2) * -0.012, -0.22 + i * 0.026);
    tag.rotation.z = 0.22 - i * 0.11;
    tag.rotation.x = -0.18;
    tagsGroup.add(tag);
  }

  // 2. Hemp-bound stacked spare explosive-tag brick with naturally fanning paper corners at front-left
  const stackBaseX = -0.46;
  const stackBaseZ = 0.2;
  for (let s = 0; s < 7; s++) {
    const flatTag = createCurvedPaperTagMesh(
      0.25,
      0.44,
      0.009,
      0.016 + (s === 6 ? 0.022 : 0),
      0.012 * (s % 2 === 0 ? 1 : -1),
      s % 3 === 0 ? sealingMat : explosiveMat,
      p,
    );
    flatTag.rotation.x = -Math.PI * 0.5;
    flatTag.rotation.z = 0.16 + (s - 3) * 0.032;
    flatTag.position.set(stackBaseX, 0.115 + s * 0.016, stackBaseZ);
    tagsGroup.add(flatTag);
  }
  // Crossed braided hemp twine wraps + wax seal knot around stack
  const twineWrapX = createBeveledKonohaBlockMesh(0.275, 0.135, 0.038, HEMP_TWINE_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  twineWrapX.position.set(stackBaseX, 0.165, stackBaseZ);
  twineWrapX.rotation.y = -0.16;
  tagsGroup.add(twineWrapX);

  const twineWrapZ = createBeveledKonohaBlockMesh(0.038, 0.135, 0.46, HEMP_TWINE_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  twineWrapZ.position.set(stackBaseX, 0.165, stackBaseZ);
  twineWrapZ.rotation.y = -0.16;
  tagsGroup.add(twineWrapZ);

  const stackWax = createBeveledKonohaDrumMesh(0.044, 0.044, 0.018, CRIMSON_LACQUER_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  stackWax.position.set(stackBaseX, 0.24, stackBaseZ);
  tagsGroup.add(stackWax);

  // 3. Draped explosive paper-bomb tripwire strip across front-center tray
  for (const stakeX of [-0.08, 0.28]) {
    const stake = createBeveledKonohaDrumMesh(0.018, 0.024, 0.18, BRASS_GOLD_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    stake.position.set(stakeX, 0.17, 0.26);
    root.add(stake);
  }
  const tripwireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.24, 0.26),
    new THREE.Vector3(0.04, 0.18, 0.29),
    new THREE.Vector3(0.16, 0.18, 0.28),
    new THREE.Vector3(0.28, 0.24, 0.26),
  ]);
  tagsGroup.add(
    makeKonohaMesh(new THREE.TubeGeometry(tripwireCurve, 14, 0.006, 6, false), DARK_IRON_MAT, p, {
      noEdges: true,
      name: 'Paper_Bomb_Tripwire',
    }),
  );
  for (let k = 0; k < 3; k++) {
    const t = 0.22 + k * 0.28;
    const pt = tripwireCurve.getPoint(t);
    const miniTag = createCurvedPaperTagMesh(0.11, 0.22, 0.007, 0.026, 0.014, explosiveMat, p);
    miniTag.position.set(pt.x, pt.y - 0.04, pt.z + 0.01);
    miniTag.rotation.x = -0.25;
    miniTag.rotation.z = (k - 1) * 0.14;
    tagsGroup.add(miniTag);
  }

  // 4. Armed kunai with coiled explosive paper-bomb collar, fluttering curved tail & burning braided fuse!
  const standPost = createBeveledKonohaBlockMesh(0.2, 0.24, 0.18, p.woodTimber, p, {
    bevel: 0.018,
    subtleEdges: true,
  });
  standPost.position.set(0.46, 0.21, -0.02);
  root.add(standPost);

  const standNotch = createBeveledKonohaBlockMesh(0.22, 0.04, 0.2, BRASS_GOLD_MAT, p, {
    bevel: 0.006,
    noEdges: true,
  });
  standNotch.position.set(0.46, 0.33, -0.02);
  root.add(standNotch);

  const armedKunai = buildSculptedKunaiMesh(palettes, {
    scale: 1.04,
    name: 'Weapon_Armed_Explosive_Kunai',
  });
  armedKunai.position.set(0.46, 0.2, -0.02);
  armedKunai.rotation.z = 0.12;
  tagsGroup.add(armedKunai);

  // Coiled explosive tag collar hugging the kunai grip
  const coiledTagCollar = createBeveledKonohaDrumMesh(0.068, 0.062, 0.18, explosiveMat, p, {
    radialSegments: 16,
    noEdges: true,
  });
  coiledTagCollar.position.set(0.42, 0.56, -0.01);
  coiledTagCollar.rotation.z = 0.12;
  tagsGroup.add(coiledTagCollar);

  // Organically waving fluttering explosive tag streaming off the armed kunai
  const flutterTag = createCurvedPaperTagMesh(
    0.22,
    0.44,
    0.009,
    0.068,
    0.036,
    explosiveMat,
    p,
    'Armed_Kunai_Flutter_Tag',
  );
  flutterTag.position.set(0.55, 0.58, 0.05);
  flutterTag.rotation.z = -0.44;
  flutterTag.rotation.y = 0.32;
  tagsGroup.add(flutterTag);

  // Curled burning hemp fuse cord leading to glowing ember spark & detonation halo
  const fuseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.46, 0.64, 0.03),
    new THREE.Vector3(0.58, 0.72, 0.07),
    new THREE.Vector3(0.66, 0.78, 0.05),
  ]);
  tagsGroup.add(
    makeKonohaMesh(new THREE.TubeGeometry(fuseCurve, 12, 0.011, 6, false), HEMP_TWINE_MAT, p, {
      noEdges: true,
    }),
  );

  const fuseGlow = makeKonohaMesh(
    new THREE.OctahedronGeometry(0.056, 1),
    EMBER_ORANGE_GLOW,
    p,
    { noEdges: true, name: 'Explosive_Tag_Fuse_Spark' },
  );
  fuseGlow.position.set(0.66, 0.79, 0.05);
  tagsGroup.add(fuseGlow);

  const burnRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.088, 0.011, 8, 20),
    STAMINA_GOLD_GLOW,
    p,
    { noEdges: true, name: 'Explosive_Tag_Detonation_Ring' },
  );
  burnRing.position.set(0.66, 0.79, 0.05);
  tagsGroup.add(burnRing);

  addExplode(explodeLayers, tagsGroup, 0.45);
  root.add(tagsGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      const pulse = 0.88 + Math.sin(t * 9.5) * 0.24;
      fuseGlow.scale.setScalar(pulse);
      fuseGlow.rotation.y = t * 4.5;
      burnRing.rotation.z = t * 2.6;
      burnRing.rotation.x = Math.sin(t * 3.2) * 0.35;
      burnRing.scale.setScalar(0.92 + Math.cos(t * 9.5) * 0.14);
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fuseGlow, burnRing],
    animatedHooks,
  };
}

function buildArsenalSmokeFlashBombs(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_05_Smoke_Bombs_And_Flash_Pellets';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.55, 0.85, 0.09);
  root.add(rest);

  const bombsGroup = new THREE.Group();
  bombsGroup.name = 'Weapon_Smoke_And_Flash_Kit';

  // 3 wrapped ceramic smoke bombs (two base, one stacked pyramid)
  const smokePositions: Array<[number, number, number, THREE.Material]> = [
    [-0.45, 0.27, 0.08, NAVY_CLOTH_MAT],
    [-0.12, 0.27, -0.08, DARK_IRON_MAT],
    [-0.28, 0.52, 0.01, CRIMSON_LACQUER_MAT],
  ];
  for (let i = 0; i < smokePositions.length; i++) {
    const [bx, by, bz, mat] = smokePositions[i];
    const sphere = makeKonohaMesh(new THREE.SphereGeometry(0.18, 18, 14), mat, p, {
      noEdges: true,
      name: `Weapon_Smoke_Bomb_${i + 1}`,
    });
    sphere.position.set(bx, by, bz);
    bombsGroup.add(sphere);

    // Crossed twine bands & brass fuse cap
    for (let k = 0; k < 2; k++) {
      const twine = makeKonohaMesh(
        new THREE.TorusGeometry(0.185, 0.018, 8, 22),
        HANDLE_WRAP_MAT,
        p,
        { noEdges: true },
      );
      twine.position.set(bx, by, bz);
      twine.rotation.y = k * Math.PI * 0.5 + 0.4;
      bombsGroup.add(twine);
    }

    const cap = createBeveledKonohaDrumMesh(0.055, 0.068, 0.075, BRASS_GOLD_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    cap.position.set(bx, by + 0.18, bz);
    bombsGroup.add(cap);
  }

  // Pair of cylindrical flashbang canisters with glowing amber vent rings
  for (let f = 0; f < 2; f++) {
    const fx = 0.34 + f * 0.28;
    const fz = f === 0 ? -0.06 : 0.12;
    const body = createBeveledKonohaDrumMesh(0.105, 0.105, 0.38, STEEL_BLADE_MAT, p, {
      radialSegments: 16,
      subtleEdges: true,
      name: `Weapon_Flash_Canister_${f + 1}`,
    });
    body.position.set(fx, 0.3, fz);
    bombsGroup.add(body);

    const glowBand = createBeveledKonohaDrumMesh(0.112, 0.112, 0.06, STAMINA_GOLD_GLOW, p, {
      radialSegments: 16,
      noEdges: true,
    });
    glowBand.position.set(fx, 0.34, fz);
    bombsGroup.add(glowBand);

    const topCap = createBeveledKonohaDrumMesh(0.09, 0.11, 0.07, DARK_IRON_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    topCap.position.set(fx, 0.51, fz);
    bombsGroup.add(topCap);

    const pinRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.048, 0.012, 8, 16),
      BRASS_GOLD_MAT,
      p,
      { noEdges: true },
    );
    pinRing.position.set(fx + 0.06, 0.56, fz);
    bombsGroup.add(pinRing);
  }

  addExplode(explodeLayers, bombsGroup, 0.45);
  root.add(bombsGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalChakraBlades(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_06_Twin_Trench_Chakra_Blades';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.65, 0.78, 0.09);
  root.add(rest);

  const bladesGroup = new THREE.Group();
  bladesGroup.name = 'Weapon_Twin_Chakra_Blades';
  const auraMeshes: THREE.Mesh[] = [];

  for (const sx of [-1, 1]) {
    const cradle = createBeveledKonohaBlockMesh(0.14, 0.22, 0.14, p.woodTimber, p, {
      bevel: 0.014,
      subtleEdges: true,
    });
    cradle.position.set(sx * 0.42, 0.2, 0);
    root.add(cradle);

    const knife = new THREE.Group();
    knife.name = `Weapon_Chakra_Blade_${sx < 0 ? 'Left' : 'Right'}`;
    knife.position.set(sx * 0.42, 0.32, 0);
    knife.rotation.z = sx * 0.14;

    // Knuckle-duster iron grip frame with 4 finger loops
    const spine = createBeveledKonohaBlockMesh(0.07, 0.48, 0.065, DARK_IRON_MAT, p, {
      bevel: 0.01,
      subtleEdges: true,
    });
    spine.position.set(0, 0.24, 0);
    knife.add(spine);

    for (let f = 0; f < 4; f++) {
      const fRing = makeKonohaMesh(
        new THREE.TorusGeometry(0.052, 0.016, 10, 18),
        DARK_IRON_MAT,
        p,
        { noEdges: true },
      );
      fRing.position.set(sx * 0.085, 0.08 + f * 0.105, 0);
      knife.add(fRing);
    }

    // Crescent trench blade extending outward
    const bShape = new THREE.Shape();
    bShape.moveTo(0, 0.02);
    bShape.quadraticCurveTo(-sx * 0.22, 0.26, -sx * 0.04, 0.78);
    bShape.quadraticCurveTo(-sx * 0.04, 0.42, 0, 0.48);
    bShape.closePath();
    const bGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    bGeo.translate(0, 0, -0.011);
    const steel = makeKonohaMesh(bGeo, STEEL_BLADE_MAT, p, { subtleEdges: true });
    knife.add(steel);

    // Glowing cyan Wind-Chakra edge extension
    const auraGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    auraGeo.translate(0, 0, -0.007);
    const aura = makeKonohaMesh(auraGeo, CHAKRA_CYAN_GLOW, p, { noEdges: true });
    aura.scale.set(1.24, 1.18, 0.85);
    aura.position.set(-sx * 0.03, 0.04, 0);
    knife.add(aura);
    auraMeshes.push(aura);

    // Chamfered hexagonal brass pommel spike
    const pommel = createBeveledKonohaDrumMesh(0.042, 0.014, 0.12, BRASS_GOLD_MAT, p, {
      radialSegments: 6,
      noEdges: true,
    });
    pommel.position.set(0, -0.05, 0);
    knife.add(pommel);

    bladesGroup.add(knife);
  }

  addExplode(explodeLayers, bladesGroup, 0.45);
  root.add(bladesGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      const s = 1.16 + Math.sin(t * 4.5) * 0.08;
      for (const a of auraMeshes) {
        a.scale.y = s;
      }
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: auraMeshes,
    animatedHooks,
  };
}

function buildArsenalTantoKatanaSet(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_07_ANBU_Tanto_And_Shinobi_Katana_Set';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Classic two-tier Japanese katanakake sword rack
  const rackBase = createBeveledKonohaBlockMesh(1.65, 0.1, 0.64, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
    name: 'Katana_Rack_Base',
  });
  rackBase.position.y = 0.05;
  root.add(rackBase);

  for (const sx of [-0.62, 0.62]) {
    const leg = createBeveledKonohaBlockMesh(0.11, 0.86, 0.34, p.woodTimber, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    leg.position.set(sx, 0.48, 0);
    root.add(leg);

    const footBracket = createBeveledKonohaBlockMesh(0.18, 0.12, 0.48, DARK_IRON_MAT, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      noEdges: true,
    });
    footBracket.position.set(sx, 0.12, 0);
    root.add(footBracket);
  }
  const crossTie = createBeveledKonohaBlockMesh(1.26, 0.16, 0.08, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.012,
    subtleEdges: true,
  });
  crossTie.position.set(0, 0.32, 0);
  root.add(crossTie);

  const rackCrest = createBeveledKonohaDrumMesh(0.095, 0.095, 0.095, BRASS_GOLD_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  rackCrest.rotation.x = Math.PI * 0.5;
  rackCrest.position.set(0, 0.32, 0);
  root.add(rackCrest);

  const swordsGroup = new THREE.Group();
  swordsGroup.name = 'Weapon_Katana_And_Tanto_Pair';

  // Helper to build a horizontal katana or tantō + optional lacquer scabbard
  const buildSword = (
    length: number,
    y: number,
    z: number,
    scabbardMat: THREE.Material,
    wrapMat: THREE.Material,
    name: string,
  ) => {
    const sg = new THREE.Group();
    sg.name = name;
    sg.position.set(0, y, z);

    // Hilt (tsuka)
    const hiltLen = length * 0.28;
    const hilt = createBeveledKonohaBlockMesh(hiltLen, 0.058, 0.044, wrapMat, p, {
      bevel: 0.01,
      noEdges: true,
    });
    hilt.position.x = -length * 0.36;
    sg.add(hilt);

    // Diamond ito wrap bands along hilt
    for (let d = 0; d < 6; d++) {
      const diamond = createBeveledKonohaBlockMesh(0.036, 0.064, 0.05, NAVY_CLOTH_MAT, p, {
        bevel: 0.005,
        noEdges: true,
      });
      diamond.position.x = -length * 0.46 + d * (hiltLen / 6.2);
      diamond.rotation.z = 0.4;
      sg.add(diamond);
    }

    // Brass pommel cap (kashira) & sculpted oval guard (tsuba)
    const kashira = createBeveledKonohaBlockMesh(0.042, 0.064, 0.05, BRASS_GOLD_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    kashira.position.x = -length * 0.5;
    sg.add(kashira);

    const tsuba = createBeveledKonohaDrumMesh(0.085, 0.085, 0.022, BRASS_GOLD_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    tsuba.rotation.z = Math.PI * 0.5;
    tsuba.position.x = -length * 0.21;
    sg.add(tsuba);

    // Habaki brass blade collar
    const habaki = createBeveledKonohaBlockMesh(0.05, 0.056, 0.032, BRASS_GOLD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    habaki.position.x = -length * 0.18;
    sg.add(habaki);

    // Forged steel blade extending +X with crisp tip
    const bladeLen = length * 0.68;
    const blade = createBeveledKonohaBlockMesh(bladeLen, 0.048, 0.018, STEEL_BLADE_MAT, p, {
      bevel: 0.005,
      subtleEdges: true,
    });
    blade.position.x = -length * 0.16 + bladeLen * 0.5;
    sg.add(blade);

    const tip = makeKonohaMesh(new THREE.ConeGeometry(0.032, 0.12, 4), STEEL_BLADE_MAT, p, {
      noEdges: true,
    });
    tip.rotation.z = -Math.PI * 0.5;
    tip.scale.set(1, 1, 0.45);
    tip.position.x = -length * 0.16 + bladeLen + 0.055;
    sg.add(tip);

    // Matching lacquered scabbard (saya) resting neatly below
    const saya = createBeveledKonohaBlockMesh(bladeLen + 0.1, 0.064, 0.042, scabbardMat, p, {
      bevel: 0.012,
      subtleEdges: true,
    });
    saya.position.set(-length * 0.14 + bladeLen * 0.5, -0.14, 0);
    sg.add(saya);

    const sageoCord = createBeveledKonohaBlockMesh(0.14, 0.072, 0.054, CRIMSON_LACQUER_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    sageoCord.position.set(-length * 0.02, -0.14, 0);
    sg.add(sageoCord);

    // Brass koiguchi scabbard throat collar & kojiri chape end-cap + hilt menuki charm
    const koiguchi = createBeveledKonohaBlockMesh(0.044, 0.07, 0.048, BRASS_GOLD_MAT, p, {
      bevel: 0.006,
      noEdges: true,
    });
    koiguchi.position.set(-length * 0.14 - 0.03, -0.14, 0);
    sg.add(koiguchi);

    const kojiri = createBeveledKonohaBlockMesh(0.052, 0.068, 0.046, BRASS_GOLD_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    kojiri.position.set(-length * 0.14 + bladeLen + 0.03, -0.14, 0);
    sg.add(kojiri);

    const menuki = createBeveledKonohaBlockMesh(0.055, 0.024, 0.056, BRASS_GOLD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    menuki.position.set(-length * 0.35, 0, 0);
    sg.add(menuki);

    return sg;
  };

  // Upper tier: Long Shinobi Katana (1.82m)
  swordsGroup.add(buildSword(1.82, 0.9, 0, DARK_IRON_MAT, HANDLE_WRAP_MAT, 'Weapon_Shinobi_Katana'));
  // Lower tier: Compact ANBU Straight Tantō (1.28m)
  swordsGroup.add(buildSword(1.28, 0.56, 0.06, CRIMSON_LACQUER_MAT, HANDLE_WRAP_MAT, 'Weapon_ANBU_Tanto'));

  addExplode(explodeLayers, swordsGroup, 0.5);
  root.add(swordsGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalPuppetGear(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const s = palettes.suna;
  const root = new THREE.Group();
  root.name = 'Arsenal_08_Sunagakure_Combat_Puppet_And_Chakra_Threads';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Compact Sunagakure wood/sandstone stand
  const base = createCompactWeaponRest(palettes, 1.35, 0.95, 0.1);
  root.add(base);

  const standPost = createBeveledKonohaDrumMesh(0.065, 0.08, 0.72, p.woodTimber, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  standPost.position.set(0, 0.45, -0.06);
  root.add(standPost);

  const puppetGroup = new THREE.Group();
  puppetGroup.name = 'Weapon_Sunagakure_Combat_Puppet';

  // Articulated wooden puppet torso with hinged kunai chest hatch
  const torso = createBeveledKonohaDrumMesh(0.24, 0.19, 0.62, s.adobeLight, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  torso.position.set(0, 1.05, 0);
  puppetGroup.add(torso);

  const chestHatch = createBeveledKonohaBlockMesh(0.28, 0.3, 0.12, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.015,
    subtleEdges: true,
  });
  chestHatch.position.set(0, 1.08, 0.18);
  puppetGroup.add(chestHatch);

  // Brass kunai ports peeking out of puppet chest
  for (const [kx, ky] of [
    [-0.07, 1.13],
    [0.07, 1.13],
    [0, 1.02],
  ] as const) {
    const port = createBeveledKonohaDrumMesh(0.028, 0.028, 0.09, DARK_IRON_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    port.rotation.x = Math.PI * 0.5;
    port.position.set(kx, ky, 0.24);
    puppetGroup.add(port);
  }

  // Painted wooden puppet mask head with crimson war markings & horned crest
  const head = makeKonohaMesh(new THREE.SphereGeometry(0.21, 16, 14), s.adobeLight, p, {
    noEdges: true,
  });
  head.scale.set(0.95, 1.1, 0.95);
  head.position.set(0, 1.54, 0);
  puppetGroup.add(head);

  // Sculpted horned kabuki war-crest & articulated puppet waist battle-skirt apron
  const browCrest = createBeveledKonohaBlockMesh(0.26, 0.07, 0.08, BRASS_GOLD_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.02,
    noEdges: true,
  });
  browCrest.position.set(0, 1.69, 0.14);
  puppetGroup.add(browCrest);

  const waistJoint = createBeveledKonohaDrumMesh(0.16, 0.18, 0.14, DARK_IRON_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  waistJoint.position.set(0, 0.72, 0);
  puppetGroup.add(waistJoint);

  const battleSkirt = createBeveledKonohaDrumMesh(0.19, 0.25, 0.22, NAVY_CLOTH_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  battleSkirt.position.set(0, 0.62, 0);
  puppetGroup.add(battleSkirt);

  for (const sx of [-1, 1]) {
    const horn = createBeveledKonohaBlockMesh(0.045, 0.16, 0.045, CRIMSON_LACQUER_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    horn.position.set(sx * 0.13, 1.74, 0.12);
    horn.rotation.z = -sx * 0.38;
    puppetGroup.add(horn);

    const eye = makeKonohaMesh(new THREE.SphereGeometry(0.042, 10, 8), STAMINA_GOLD_GLOW, p, {
      noEdges: true,
    });
    eye.position.set(sx * 0.08, 1.56, 0.18);
    puppetGroup.add(eye);

    const cheekMark = createBeveledKonohaBlockMesh(0.032, 0.11, 0.03, CRIMSON_LACQUER_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    cheekMark.position.set(sx * 0.11, 1.47, 0.16);
    puppetGroup.add(cheekMark);

    // Ball-jointed wooden puppet shoulders, forearms, and hidden wrist blades
    const shoulder = makeKonohaMesh(new THREE.SphereGeometry(0.095, 12, 10), DARK_IRON_MAT, p, {
      noEdges: true,
    });
    shoulder.position.set(sx * 0.31, 1.24, 0);
    puppetGroup.add(shoulder);

    const upperArm = createBeveledKonohaDrumMesh(0.065, 0.055, 0.34, s.adobeLight, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    upperArm.position.set(sx * 0.42, 1.06, 0.06);
    upperArm.rotation.z = sx * 0.45;
    upperArm.rotation.x = -0.25;
    puppetGroup.add(upperArm);

    const elbow = makeKonohaMesh(new THREE.SphereGeometry(0.065, 10, 8), DARK_IRON_MAT, p, {
      noEdges: true,
    });
    elbow.position.set(sx * 0.5, 0.9, 0.12);
    puppetGroup.add(elbow);

    const forearm = createBeveledKonohaDrumMesh(0.058, 0.048, 0.34, NAVY_CLOTH_MAT, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    forearm.position.set(sx * 0.54, 0.94, 0.28);
    forearm.rotation.x = Math.PI * 0.42;
    puppetGroup.add(forearm);

    const wristBlade = makeKonohaMesh(new THREE.ConeGeometry(0.04, 0.28, 4), STEEL_BLADE_MAT, p, {
      noEdges: true,
    });
    wristBlade.rotation.x = Math.PI * 0.46;
    wristBlade.position.set(sx * 0.54, 0.95, 0.54);
    puppetGroup.add(wristBlade);

    // Glowing blue chakra control-thread linking puppet hand to overhead control bar
    const threadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.52, 0.94, 0.34),
      new THREE.Vector3(sx * 0.44, 1.48, 0.22),
      new THREE.Vector3(sx * 0.28, 1.92, 0.08),
    ]);
    const threadMesh = makeKonohaMesh(
      new THREE.TubeGeometry(threadCurve, 18, 0.015, 6, false),
      CHAKRA_CYAN_GLOW,
      p,
      { noEdges: true },
    );
    puppetGroup.add(threadMesh);
  }

  // Overhead wooden puppet cross-controller bar tethered to head & shoulders
  const controlBar = createBeveledKonohaBlockMesh(0.68, 0.05, 0.06, p.woodTimber, p, {
    bevel: 0.008,
    subtleEdges: true,
  });
  controlBar.position.set(0, 1.94, 0.08);
  puppetGroup.add(controlBar);

  const headThread = createBeveledKonohaDrumMesh(0.014, 0.014, 0.32, CHAKRA_CYAN_GLOW, p, {
    radialSegments: 6,
    noEdges: true,
  });
  headThread.position.set(0, 1.78, 0.04);
  puppetGroup.add(headThread);

  // Summoning scroll mounted beside puppet base
  const pScroll = buildCollectibleScroll(palettes, {
    length: 0.62,
    radius: 0.085,
    wrapMat: CRIMSON_LACQUER_MAT,
    name: 'Puppet_Summoning_Scroll',
  });
  pScroll.position.set(0, 0.19, 0.28);
  puppetGroup.add(pScroll);

  addExplode(explodeLayers, puppetGroup, 0.55);
  root.add(puppetGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      puppetGroup.rotation.y = Math.sin(t * 1.4) * 0.12;
      controlBar.rotation.z = Math.sin(t * 2.2) * 0.08;
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [headThread],
    animatedHooks,
  };
}

function buildArsenalWireSpoolKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_09_Shinobi_Wire_Spools_And_Grapple_Hooks';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.55, 0.85, 0.09);
  root.add(rest);

  const wireGroup = new THREE.Group();
  wireGroup.name = 'Weapon_Shinobi_Wire_Gear';

  // Two detailed metallic wire spools with wound steel cord rings
  for (let i = 0; i < 2; i++) {
    const sx = -0.4 + i * 0.38;
    const sz = i === 0 ? -0.06 : 0.12;
    const spool = new THREE.Group();
    spool.name = `Gear_Wire_Spool_${i + 1}`;
    spool.position.set(sx, 0.28, sz);

    for (const fy of [-0.14, 0.14]) {
      const flange = createBeveledKonohaDrumMesh(0.16, 0.16, 0.036, BRASS_GOLD_MAT, p, {
        radialSegments: 18,
        subtleEdges: true,
      });
      flange.position.y = fy;
      spool.add(flange);
    }
    for (let w = 0; w < 6; w++) {
      const coil = makeKonohaMesh(
        new THREE.TorusGeometry(0.115, 0.022, 8, 22),
        STEEL_BLADE_MAT,
        p,
        { noEdges: true },
      );
      coil.rotation.x = Math.PI * 0.5;
      coil.position.y = -0.1 + w * 0.04;
      spool.add(coil);
    }
    const coreAxle = createBeveledKonohaDrumMesh(0.06, 0.06, 0.36, DARK_IRON_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    spool.add(coreAxle);

    for (let sp = 0; sp < 2; sp++) {
      const spoke = createBeveledKonohaBlockMesh(0.28, 0.024, 0.032, DARK_IRON_MAT, p, {
        bevel: 0.004,
        noEdges: true,
      });
      spoke.position.y = 0.155;
      spoke.rotation.y = sp * Math.PI * 0.5;
      spool.add(spoke);
    }
    wireGroup.add(spool);
  }

  // Three-prong shinobi grappling hook connected by taut curved steel wire!
  const grapple = new THREE.Group();
  grapple.name = 'Weapon_Shinobi_Grapple_Hook';
  grapple.position.set(0.42, 0.42, 0);
  grapple.rotation.z = -0.25;

  const shaft = createBeveledKonohaDrumMesh(0.038, 0.044, 0.52, DARK_IRON_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  grapple.add(shaft);

  const gripSleeve = createBeveledKonohaDrumMesh(0.048, 0.05, 0.22, CRIMSON_LACQUER_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  gripSleeve.position.y = -0.04;
  grapple.add(gripSleeve);

  for (const gy of [-0.15, 0.07]) {
    const collar = createBeveledKonohaDrumMesh(0.054, 0.054, 0.032, BRASS_GOLD_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    collar.position.y = gy;
    grapple.add(collar);
  }

  const baseRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.065, 0.018, 10, 18),
    BRASS_GOLD_MAT,
    p,
    { noEdges: true },
  );
  baseRing.position.y = -0.28;
  grapple.add(baseRing);

  for (let h = 0; h < 3; h++) {
    const ha = (h / 3) * Math.PI * 2;
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.22, 0),
      new THREE.Vector3(Math.cos(ha) * 0.16, 0.32, Math.sin(ha) * 0.16),
      new THREE.Vector3(Math.cos(ha) * 0.24, 0.16, Math.sin(ha) * 0.24),
    ]);
    const claw = makeKonohaMesh(
      new THREE.TubeGeometry(hookCurve, 14, 0.024, 8, false),
      STEEL_BLADE_MAT,
      p,
      { noEdges: true },
    );
    grapple.add(claw);
  }
  wireGroup.add(grapple);

  // Taut curved wire connecting spool 2 to grapple ring
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.26, 0.12),
    new THREE.Vector3(0.18, 0.16, 0.22),
    new THREE.Vector3(0.36, 0.18, 0.02),
  ]);
  const tautWire = makeKonohaMesh(
    new THREE.TubeGeometry(wireCurve, 20, 0.012, 6, false),
    STEEL_BLADE_MAT,
    p,
    { noEdges: true },
  );
  wireGroup.add(tautWire);

  addExplode(explodeLayers, wireGroup, 0.45);
  root.add(wireGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalHeadbandArmorGear(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_10_Shinobi_Headbands_And_Chunin_Vest_Gear';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.65, 0.92, 0.1);
  root.add(rest);

  // Wooden armor mannequin stand with shoulder crossbar holding Chūnin tactical vest
  const standPole = createBeveledKonohaDrumMesh(0.055, 0.07, 1.02, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  standPole.position.set(-0.24, 0.59, -0.06);
  root.add(standPole);

  const standCrossbar = createBeveledKonohaBlockMesh(0.48, 0.065, 0.09, p.woodTimber, p, {
    bevel: 0.015,
    cornerRadius: 0.025,
    subtleEdges: true,
  });
  standCrossbar.position.set(-0.24, 1.03, -0.06);
  root.add(standCrossbar);

  const gearGroup = new THREE.Group();
  gearGroup.name = 'Gear_Chunin_Vest_And_Headbands';

  // Sculpted contoured Chūnin flak vest torso (ExtrudeGeometry tapered armor profile with V-neck)
  const vestShape = new THREE.Shape();
  vestShape.moveTo(-0.26, -0.32);
  vestShape.quadraticCurveTo(-0.3, -0.02, -0.29, 0.28);
  vestShape.lineTo(-0.14, 0.34);
  vestShape.lineTo(0, 0.2);
  vestShape.lineTo(0.14, 0.34);
  vestShape.lineTo(0.29, 0.28);
  vestShape.quadraticCurveTo(0.3, -0.02, 0.26, -0.32);
  vestShape.closePath();

  const vestGeo = new THREE.ExtrudeGeometry(vestShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 12,
  });
  vestGeo.center();
  const vestCore = makeKonohaMesh(vestGeo, CHUNIN_GREEN_MAT, p, {
    subtleEdges: true,
    edgeAngle: 48,
    name: 'Gear_Chunin_Flak_Vest',
  });
  vestCore.position.set(-0.24, 0.78, -0.06);
  gearGroup.add(vestCore);

  // Center zipper placket strip
  const placket = createBeveledKonohaBlockMesh(0.055, 0.52, 0.04, DARK_IRON_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.015,
    noEdges: true,
  });
  placket.position.set(-0.24, 0.72, 0.115);
  gearGroup.add(placket);

  // Sculpted flared stand-up neck collar
  const collar = makeKonohaMesh(
    new THREE.TorusGeometry(0.185, 0.06, 12, 24),
    CHUNIN_GREEN_MAT,
    p,
    { noEdges: true },
  );
  collar.rotation.x = Math.PI * 0.5;
  collar.scale.set(1.02, 0.86, 1.24);
  collar.position.set(-0.24, 1.12, -0.06);
  gearGroup.add(collar);

  // Sculpted rounded scroll pockets with folded top flaps & curved epaulette shoulder guards
  for (const sx of [-0.155, 0.155]) {
    for (const py of [0.64, 0.86]) {
      const pocket = createBeveledKonohaBlockMesh(0.175, 0.145, 0.075, CHUNIN_GREEN_MAT, p, {
        bevel: 0.018,
        cornerRadius: 0.032,
        subtleEdges: true,
      });
      pocket.position.set(-0.24 + sx, py, 0.135);
      gearGroup.add(pocket);

      const flap = createBeveledKonohaBlockMesh(0.185, 0.042, 0.085, CHUNIN_GREEN_MAT, p, {
        bevel: 0.01,
        cornerRadius: 0.018,
        noEdges: true,
      });
      flap.position.set(-0.24 + sx, py + 0.055, 0.14);
      gearGroup.add(flap);
    }
    const shoulderPad = createBeveledKonohaBlockMesh(0.16, 0.075, 0.34, CHUNIN_GREEN_MAT, p, {
      bevel: 0.022,
      cornerRadius: 0.055,
      subtleEdges: true,
    });
    shoulderPad.position.set(-0.24 + sx * 2.15, 1.06, -0.06);
    shoulderPad.rotation.z = -sx * 0.72;
    gearGroup.add(shoulderPad);
  }

  // Red Uzumaki spiral emblem on vest back
  const backSpiral = makeKonohaMesh(
    new THREE.TorusGeometry(0.12, 0.022, 10, 22),
    CRIMSON_LACQUER_MAT,
    p,
    { noEdges: true },
  );
  backSpiral.position.set(-0.24, 0.82, -0.235);
  gearGroup.add(backSpiral);

  // Turned cedar & brass display riser pedestal beneath the rear crimson headband (zero floating gap!)
  const hbRiser = createBeveledKonohaDrumMesh(0.145, 0.165, 0.16, p.woodTimber, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  hbRiser.position.set(0.45, 0.18, -0.14);
  gearGroup.add(hbRiser);

  const hbRiserCap = createBeveledKonohaDrumMesh(0.155, 0.15, 0.028, BRASS_GOLD_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  hbRiserCap.position.set(0.45, 0.265, -0.14);
  gearGroup.add(hbRiserCap);

  // Shared true annular-arc ExtrudeGeometry curved steel forehead protector plate (no pie-wedge center lines!)
  const plateShape = new THREE.Shape();
  const arcSegs = 14;
  const arcHalf = 0.54;
  const rInner = 0.194;
  const rOuter = 0.221;
  for (let s = 0; s <= arcSegs; s++) {
    const t = -arcHalf + (s / arcSegs) * (arcHalf * 2);
    const px = rInner * Math.sin(t);
    const py = rInner * Math.cos(t);
    if (s === 0) plateShape.moveTo(px, py);
    else plateShape.lineTo(px, py);
  }
  for (let s = arcSegs; s >= 0; s--) {
    const t = -arcHalf + (s / arcSegs) * (arcHalf * 2);
    plateShape.lineTo(rOuter * Math.sin(t), rOuter * Math.cos(t));
  }
  plateShape.closePath();

  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.076,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.007,
    bevelSegments: 3,
    curveSegments: 14,
  });
  plateGeo.translate(0, 0, -0.038);
  plateGeo.rotateX(Math.PI * 0.5);

  // Two forehead-protector shinobi headbands with organically CURVED steel plates & trailing cloth ties!
  for (let i = 0; i < 2; i++) {
    const hb = new THREE.Group();
    hb.name = `Gear_Shinobi_Headband_${i + 1}`;
    if (i === 0) {
      hb.position.set(0.36, 0.15, 0.16);
      hb.rotation.y = -0.32;
    } else {
      hb.position.set(0.45, 0.305, -0.14);
      hb.rotation.y = 0.18;
    }

    const clothMat = i === 0 ? NAVY_CLOTH_MAT : CRIMSON_LACQUER_MAT;
    const band = makeKonohaMesh(
      new THREE.TorusGeometry(0.18, 0.042, 12, 28),
      clothMat,
      p,
      { noEdges: true },
    );
    band.rotation.x = Math.PI * 0.5;
    hb.add(band);

    const metalPlate = makeKonohaMesh(plateGeo, STEEL_BLADE_MAT, p, {
      subtleEdges: true,
      edgeAngle: 44,
    });
    hb.add(metalPlate);

    // 6 brushed steel rivets curved along the plate edges
    for (const ang of [-0.44, 0.44]) {
      for (const ry of [-0.024, 0, 0.024]) {
        const rivet = makeKonohaMesh(new THREE.SphereGeometry(0.01, 8, 8), DARK_IRON_MAT, p, {
          noEdges: true,
        });
        rivet.position.set(Math.sin(ang) * 0.228, ry, Math.cos(ang) * 0.228);
        hb.add(rivet);
      }
    }

    // Flowing cloth knot tails draped behind the headband
    for (const sx of [-1, 1]) {
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, -0.19),
        new THREE.Vector3(sx * 0.09, -0.015, -0.28),
        new THREE.Vector3(sx * 0.14, -0.035, -0.36),
      ]);
      const tail = makeKonohaMesh(
        new THREE.TubeGeometry(tailCurve, 10, 0.022, 8, false),
        clothMat,
        p,
        { noEdges: true },
      );
      tail.scale.set(1.2, 0.45, 1);
      hb.add(tail);
    }
    gearGroup.add(hb);
  }

  addExplode(explodeLayers, gearGroup, 0.45);
  root.add(gearGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/* ============================================================================
 * 8 STANDALONE COLLECTIBLES, CONSUMABLES & LOOT PICKUPS
 * ========================================================================== */

function buildArsenalChakraStaminaOrbs(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_11_Chakra_And_Stamina_Recovery_Orbs';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.65, 0.86, 0.1);
  root.add(rest);

  const orbsGroup = new THREE.Group();
  orbsGroup.name = 'Pickup_Chakra_And_Stamina_Orbs';
  const beacons: THREE.Object3D[] = [];
  const rings: THREE.Object3D[] = [];

  const configs = [
    { x: -0.44, mat: CHAKRA_CYAN_GLOW, ringMat: BRASS_GOLD_MAT, name: 'Pickup_Chakra_Orb' },
    { x: 0.44, mat: STAMINA_GOLD_GLOW, ringMat: EMERALD_GEM_MAT, name: 'Pickup_Stamina_Orb' },
  ];

  for (const cfg of configs) {
    const og = new THREE.Group();
    og.name = cfg.name;
    og.position.set(cfg.x, 0.12, 0);

    // Sculpted bronze lotus petal cradle + engraved brass collar ring
    const plinth = createBeveledKonohaDrumMesh(0.24, 0.3, 0.14, DARK_IRON_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    plinth.position.y = 0.07;
    og.add(plinth);

    const plinthCollar = createBeveledKonohaDrumMesh(0.255, 0.255, 0.036, BRASS_GOLD_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    plinthCollar.position.y = 0.14;
    og.add(plinthCollar);

    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const petal = createBeveledKonohaBlockMesh(0.08, 0.28, 0.036, BRASS_GOLD_MAT, p, {
        bevel: 0.01,
        noEdges: true,
      });
      petal.position.set(Math.cos(a) * 0.2, 0.24, Math.sin(a) * 0.2);
      petal.rotation.y = -a;
      petal.rotation.z = -0.35;
      og.add(petal);
    }

    // Glowing core orb
    const orbCore = makeKonohaMesh(new THREE.OctahedronGeometry(0.22, 2), cfg.mat, p, {
      noEdges: true,
    });
    orbCore.position.y = 0.44;
    og.add(orbCore);
    beacons.push(orbCore);

    // Swirling orbital energy rings
    const ring1 = makeKonohaMesh(
      new THREE.TorusGeometry(0.32, 0.022, 10, 28),
      cfg.ringMat,
      p,
      { noEdges: true },
    );
    ring1.position.y = 0.44;
    ring1.rotation.x = 0.65;
    og.add(ring1);
    rings.push(ring1);

    const ring2 = makeKonohaMesh(
      new THREE.TorusGeometry(0.28, 0.018, 10, 28),
      cfg.mat,
      p,
      { noEdges: true },
    );
    ring2.position.y = 0.44;
    ring2.rotation.x = -0.75;
    ring2.rotation.y = 0.6;
    og.add(ring2);
    rings.push(ring2);

    orbsGroup.add(og);
  }

  addExplode(explodeLayers, orbsGroup, 0.45);
  root.add(orbsGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      for (let i = 0; i < beacons.length; i++) {
        beacons[i].position.y = 0.44 + Math.sin(t * 2.8 + i * Math.PI) * 0.05;
        beacons[i].rotation.y = t * 1.1;
      }
      for (let r = 0; r < rings.length; r++) {
        rings[r].rotation.z = t * (r % 2 === 0 ? 1.4 : -1.8);
      }
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: beacons,
    animatedHooks,
  };
}

function buildArsenalScrollPickups(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  ensureScrollBrocadeMats();
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_12_Jutsu_Quest_And_Summoning_Scroll_Pickups';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.74, 1.08, 0.09);
  root.add(rest);

  // Sculpted notched rear cradle holding the Giant Forbidden Jutsu Back-Scroll
  for (const sx of [-0.36, 0.36]) {
    const cradleLeg = createBeveledKonohaBlockMesh(0.09, 0.34, 0.22, p.woodTimber, p, {
      bevel: 0.014,
      subtleEdges: true,
    });
    cradleLeg.position.set(sx, 0.24, -0.26);
    root.add(cradleLeg);

    const brassBand = createBeveledKonohaBlockMesh(0.105, 0.04, 0.23, BRASS_GOLD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    brassBand.position.set(sx, 0.39, -0.26);
    root.add(brassBand);
  }

  const scrollsGroup = new THREE.Group();
  scrollsGroup.name = 'Pickup_Scroll_Collection';

  // 1. Giant Forbidden Vermilion Jutsu Back-Scroll with twin leather shoulder carry straps
  const jutsuScroll = buildCollectibleScroll(palettes, {
    length: 1.06,
    radius: 0.135,
    wrapMat: SCROLL_BROCADE_CRIMSON_MAT,
    capMat: BRASS_GOLD_MAT,
    tieMat: HANDLE_WRAP_MAT,
    shoulderStraps: true,
    name: 'Pickup_Forbidden_Jutsu_BackScroll',
  });
  jutsuScroll.position.set(0, 0.5, -0.26);
  scrollsGroup.add(jutsuScroll);

  // 2. Hero Foreground: Partially UNFURLED Summoning Contract Scroll (Kuchiyose no Jutsu)
  const unfurledGroup = new THREE.Group();
  unfurledGroup.name = 'Pickup_Unfurled_Summoning_Contract_Scroll';
  unfurledGroup.position.set(-0.08, 0.14, 0.2);

  // Curved unfurled parchment sheet with summoning seal circle & blood-pact signatures
  const parchmentSheet = createUnfurledParchmentMesh(
    0.88,
    0.44,
    0.014,
    0.036,
    getUnfurledSummonScrollMat(),
    p,
    'Summoning_Scroll_Parchment_Sheet',
  );
  unfurledGroup.add(parchmentSheet);

  // Left & right rolled parchment ends + ornate LatheGeometry roller finials
  const rollerFinialPts = [
    new THREE.Vector2(0.032, 0),
    new THREE.Vector2(0.044, 0.016),
    new THREE.Vector2(0.036, 0.04),
    new THREE.Vector2(0.046, 0.068),
    new THREE.Vector2(0.022, 0.095),
    new THREE.Vector2(0.003, 0.102),
  ];
  const rollerFinialGeo = new THREE.LatheGeometry(rollerFinialPts, 14);

  for (const rx of [-0.45, 0.45]) {
    const rollRadius = rx < 0 ? 0.068 : 0.056;
    const roll = createBeveledKonohaDrumMesh(rollRadius, rollRadius, 0.48, PARCHMENT_MAT, p, {
      radialSegments: 18,
      noEdges: true,
    });
    roll.rotation.x = Math.PI * 0.5;
    roll.position.set(rx, rollRadius * 0.72, 0);
    unfurledGroup.add(roll);

    // Crimson silk backing wrap visible on outer side of rolled ends
    const rollBacking = createBeveledKonohaDrumMesh(
      rollRadius * 1.03,
      rollRadius * 1.03,
      0.44,
      CRIMSON_LACQUER_MAT,
      p,
      { radialSegments: 18, noEdges: true },
    );
    rollBacking.rotation.x = Math.PI * 0.5;
    rollBacking.position.set(rx + (rx < 0 ? -0.006 : 0.006), rollRadius * 0.72, 0);
    unfurledGroup.add(rollBacking);

    // Turned brass/lacquer jikusaki finials at top & bottom of each roller
    for (const sz of [-1, 1]) {
      const fin = makeKonohaMesh(rollerFinialGeo, BRASS_GOLD_MAT, p, { noEdges: true });
      fin.rotation.x = sz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      fin.position.set(rx, rollRadius * 0.72, sz * 0.24);
      unfurledGroup.add(fin);
    }

    // Engraved brass paperweight bar (bunchin) holding down the unfurled parchment
    const weightBar = createBeveledKonohaBlockMesh(0.042, 0.026, 0.34, BRASS_GOLD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    weightBar.position.set(rx * 0.68, 0.036, 0);
    unfurledGroup.add(weightBar);

    const weightKnob = makeKonohaMesh(new THREE.SphereGeometry(0.018, 10, 8), BRASS_GOLD_MAT, p, {
      noEdges: true,
    });
    weightKnob.position.set(rx * 0.68, 0.056, 0);
    unfurledGroup.add(weightKnob);
  }
  scrollsGroup.add(unfurledGroup);

  // 3. Emerald Mission Dispatch Scroll resting neatly on rear-left
  const questScroll = buildCollectibleScroll(palettes, {
    length: 0.68,
    radius: 0.088,
    wrapMat: SCROLL_BROCADE_EMERALD_MAT,
    capMat: p.woodTimber,
    tieMat: STAMINA_GOLD_GLOW,
    name: 'Pickup_Emerald_Mission_Scroll',
  });
  questScroll.position.set(-0.46, 0.2, -0.06);
  questScroll.rotation.y = 0.28;
  scrollsGroup.add(questScroll);

  // 4. Twin Chūnin Exam Heaven (天) & Earth (地) Mini-Scrolls nestled cleanly side-by-side on right side
  const heavenScroll = buildCollectibleScroll(palettes, {
    length: 0.46,
    radius: 0.064,
    wrapMat: SCROLL_BROCADE_HEAVEN_MAT,
    capMat: OBSIDIAN_LACQUER_MAT,
    tieMat: NAVY_CLOTH_MAT,
    name: 'Pickup_Heaven_Chunin_Scroll',
  });
  heavenScroll.position.set(0.55, 0.175, 0.24);
  heavenScroll.rotation.y = Math.PI * 0.48;
  scrollsGroup.add(heavenScroll);

  const earthScroll = buildCollectibleScroll(palettes, {
    length: 0.46,
    radius: 0.064,
    wrapMat: SCROLL_BROCADE_EARTH_MAT,
    capMat: BRASS_GOLD_MAT,
    tieMat: CRIMSON_LACQUER_MAT,
    name: 'Pickup_Earth_Chunin_Scroll',
  });
  earthScroll.position.set(0.71, 0.175, 0.12);
  earthScroll.rotation.y = Math.PI * 0.48;
  scrollsGroup.add(earthScroll);

  // 5. Animated golden fūinjutsu seal ring & chakra crystal hovering gently above Forbidden Scroll
  const sealRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.145, 0.013, 10, 28),
    STAMINA_GOLD_GLOW,
    p,
    { noEdges: true, name: 'Scroll_Fuinjutsu_Seal_Ring' },
  );
  sealRing.rotation.x = Math.PI * 0.5;
  sealRing.position.set(0, 0.72, -0.26);
  scrollsGroup.add(sealRing);

  const sealOrb = makeKonohaMesh(new THREE.OctahedronGeometry(0.088, 1), STAMINA_GOLD_GLOW, p, {
    noEdges: true,
    name: 'Scroll_Pickup_Beacon',
  });
  sealOrb.position.set(0, 0.74, -0.26);
  scrollsGroup.add(sealOrb);

  addExplode(explodeLayers, scrollsGroup, 0.45);
  root.add(scrollsGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      sealOrb.rotation.y = t * 1.9;
      sealOrb.position.y = 0.74 + Math.sin(t * 3.0) * 0.035;
      sealRing.rotation.z = -t * 1.4;
      sealRing.position.y = 0.72 + Math.sin(t * 3.0) * 0.025;
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [sealOrb, sealRing],
    animatedHooks,
  };
}

function buildArsenalRamenRations(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_13_Ichiraku_Ramen_Bowl_And_Shinobi_Rations';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Wooden lacquer serving tray
  const tray = createCompactWeaponRest(palettes, 1.55, 0.98, 0.08);
  root.add(tray);

  const foodGroup = new THREE.Group();
  foodGroup.name = 'Pickup_Ramen_And_Rations';

  // Sculpted Lathe ceramic Ichiraku ramen bowl
  const bowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.2, 0.06),
    new THREE.Vector2(0.34, 0.22),
    new THREE.Vector2(0.38, 0.34),
    new THREE.Vector2(0.35, 0.34),
    new THREE.Vector2(0.3, 0.22),
    new THREE.Vector2(0.16, 0.08),
    new THREE.Vector2(0.0, 0.08),
  ];
  const bowlGeo = new THREE.LatheGeometry(bowlPts, 28);
  const bowl = makeKonohaMesh(bowlGeo, CERAMIC_BOWL_MAT, p, {
    noEdges: true,
    name: 'Pickup_Ichiraku_Ramen_Bowl',
  });
  bowl.position.set(-0.24, 0.09, 0.02);
  foodGroup.add(bowl);

  // Crimson decorative bowl stripe
  const rimStripe = makeKonohaMesh(
    new THREE.TorusGeometry(0.365, 0.018, 10, 28),
    CRIMSON_LACQUER_MAT,
    p,
    { noEdges: true },
  );
  rimStripe.rotation.x = Math.PI * 0.5;
  rimStripe.position.set(-0.24, 0.39, 0.02);
  foodGroup.add(rimStripe);

  // Rich amber miso broth disk
  const broth = createBeveledKonohaDrumMesh(0.33, 0.31, 0.04, BROTH_AMBER_MAT, p, {
    radialSegments: 24,
    noEdges: true,
  });
  broth.position.set(-0.24, 0.34, 0.02);
  foodGroup.add(broth);

  // Mound of wavy golden ramen noodles
  for (let n = 0; n < 5; n++) {
    const noodle = makeKonohaMesh(
      new THREE.TorusGeometry(0.14 + (n % 2) * 0.05, 0.026, 8, 20),
      NOODLE_GOLD_MAT,
      p,
      { noEdges: true },
    );
    noodle.rotation.x = Math.PI * 0.45 + (n - 2) * 0.08;
    noodle.position.set(-0.24 + (n - 2) * 0.03, 0.37, 0.02 + ((n % 3) - 1) * 0.03);
    foodGroup.add(noodle);
  }

  // Two braised chashu pork slices
  for (const [cx, cz, rot] of [
    [-0.36, -0.04, 0.25],
    [-0.26, -0.14, -0.15],
  ] as const) {
    const chashu = createBeveledKonohaDrumMesh(0.1, 0.1, 0.028, CHASHU_PORK_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    chashu.position.set(cx, 0.39, cz);
    chashu.rotation.x = 0.24;
    chashu.rotation.z = rot;
    foodGroup.add(chashu);
  }

  // Iconic pink-swirl Narutomaki fishcake slice
  const narutoCake = createBeveledKonohaDrumMesh(0.075, 0.075, 0.026, CERAMIC_BOWL_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  narutoCake.position.set(-0.1, 0.4, 0.08);
  narutoCake.rotation.x = -0.2;
  foodGroup.add(narutoCake);

  const swirl = makeKonohaMesh(
    new THREE.TorusGeometry(0.036, 0.011, 8, 16),
    NARUTOMAKI_PINK_MAT,
    p,
    { noEdges: true },
  );
  swirl.rotation.x = Math.PI * 0.5 - 0.2;
  swirl.position.set(-0.1, 0.415, 0.08);
  foodGroup.add(swirl);

  // Soft-boiled egg half & two crisp nori seaweed sheets tucked into rim
  const eggWhite = makeKonohaMesh(new THREE.SphereGeometry(0.068, 12, 10), CERAMIC_BOWL_MAT, p, {
    noEdges: true,
  });
  eggWhite.scale.set(1.15, 0.5, 0.85);
  eggWhite.position.set(-0.34, 0.39, 0.14);
  foodGroup.add(eggWhite);

  const eggYolk = makeKonohaMesh(new THREE.SphereGeometry(0.038, 10, 8), STAMINA_GOLD_GLOW, p, {
    noEdges: true,
  });
  eggYolk.scale.set(1, 0.5, 1);
  eggYolk.position.set(-0.34, 0.415, 0.14);
  foodGroup.add(eggYolk);

  for (let nr = 0; nr < 2; nr++) {
    const nori = createBeveledKonohaBlockMesh(0.12, 0.18, 0.012, NORI_DARK_MAT, p, {
      bevel: 0.003,
      noEdges: true,
    });
    nori.position.set(-0.04 + nr * 0.08, 0.44, -0.14 + nr * 0.06);
    nori.rotation.y = -0.5 + nr * 0.3;
    nori.rotation.x = 0.28;
    foodGroup.add(nori);
  }

  // Pair of wooden chopsticks resting across the rim + ceramic renge soup spoon & sliced green scallions
  for (let ch = 0; ch < 2; ch++) {
    const stick = createBeveledKonohaDrumMesh(0.011, 0.016, 0.56, p.woodTimber, p, {
      radialSegments: 8,
      noEdges: true,
    });
    stick.rotation.z = Math.PI * 0.5;
    stick.rotation.y = 0.18 + ch * 0.06;
    stick.position.set(-0.22, 0.44, 0.22 + ch * 0.036);
    foodGroup.add(stick);
  }

  for (const [gx, gz] of [
    [-0.18, 0.02],
    [-0.25, 0.09],
    [-0.14, -0.05],
  ] as const) {
    const scallion = makeKonohaMesh(
      new THREE.TorusGeometry(0.024, 0.008, 6, 12),
      FROG_GREEN_MAT,
      p,
      { noEdges: true },
    );
    scallion.rotation.x = Math.PI * 0.5;
    scallion.position.set(gx, 0.395, gz);
    foodGroup.add(scallion);
  }

  const rengeScoop = createBeveledKonohaBlockMesh(0.09, 0.032, 0.13, CERAMIC_BOWL_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.025,
    noEdges: true,
  });
  rengeScoop.position.set(-0.42, 0.41, -0.1);
  rengeScoop.rotation.y = -0.5;
  foodGroup.add(rengeScoop);

  const rengeStem = createBeveledKonohaBlockMesh(0.028, 0.024, 0.18, CERAMIC_BOWL_MAT, p, {
    bevel: 0.005,
    noEdges: true,
  });
  rengeStem.position.set(-0.49, 0.46, -0.18);
  rengeStem.rotation.y = -0.5;
  rengeStem.rotation.x = 0.42;
  foodGroup.add(rengeStem);

  // Side travel rations: pair of plump rounded-triangle Japanese onigiri rice balls wrapped in contoured nori!
  const onigiriShape = new THREE.Shape();
  onigiriShape.moveTo(-0.075, -0.055);
  onigiriShape.quadraticCurveTo(0, -0.068, 0.075, -0.055);
  onigiriShape.quadraticCurveTo(0.092, -0.015, 0.026, 0.075);
  onigiriShape.quadraticCurveTo(0, 0.095, -0.026, 0.075);
  onigiriShape.quadraticCurveTo(-0.092, -0.015, -0.075, -0.055);
  onigiriShape.closePath();

  const onigiriGeo = new THREE.ExtrudeGeometry(onigiriShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.024,
    bevelSegments: 5,
    curveSegments: 14,
  });
  onigiriGeo.center();

  for (let o = 0; o < 2; o++) {
    const ox = 0.34 + o * 0.2;
    const oz = 0.19 - o * 0.06;
    const oyRot = 0.36 - o * 0.45;
    const oniGroup = new THREE.Group();
    oniGroup.name = `Pickup_Onigiri_${o + 1}`;
    oniGroup.position.set(ox, 0.185, oz);
    oniGroup.rotation.y = oyRot;

    const riceBody = makeKonohaMesh(onigiriGeo, CERAMIC_BOWL_MAT, p, { noEdges: true });
    oniGroup.add(riceBody);

    // Contoured crisp dark nori seaweed strip folded cleanly around bottom & faces
    const noriWrap = createBeveledKonohaBlockMesh(0.088, 0.092, 0.104, NORI_DARK_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.02,
      noEdges: true,
    });
    noriWrap.position.y = -0.038;
    oniGroup.add(noriWrap);
    foodGroup.add(oniGroup);
  }

  // Sculpted Lathe bamboo shinobi water gourd/canteen with node rings & crimson carrying cord
  const gourdPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.125, 0.045),
    new THREE.Vector2(0.132, 0.115),
    new THREE.Vector2(0.108, 0.175),
    new THREE.Vector2(0.082, 0.215),
    new THREE.Vector2(0.104, 0.265),
    new THREE.Vector2(0.098, 0.315),
    new THREE.Vector2(0.056, 0.355),
    new THREE.Vector2(0.064, 0.372),
    new THREE.Vector2(0.045, 0.372),
  ];
  const gourdGeo = new THREE.LatheGeometry(gourdPts, 24);
  const canteen = makeKonohaMesh(gourdGeo, CHUNIN_GREEN_MAT, p, {
    noEdges: true,
    name: 'Pickup_Bamboo_Canteen',
  });
  canteen.position.set(0.42, 0.095, -0.18);
  foodGroup.add(canteen);

  // Crimson silk braided waist knot wrapped around the gourd's narrow waist
  const waistCord = makeKonohaMesh(
    new THREE.TorusGeometry(0.088, 0.018, 10, 22),
    CRIMSON_LACQUER_MAT,
    p,
    { noEdges: true },
  );
  waistCord.rotation.x = Math.PI * 0.5;
  waistCord.position.set(0.42, 0.31, -0.18);
  foodGroup.add(waistCord);

  const cork = createBeveledKonohaDrumMesh(0.046, 0.038, 0.068, LEATHER_BROWN_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  cork.position.set(0.42, 0.49, -0.18);
  foodGroup.add(cork);

  addExplode(explodeLayers, foodGroup, 0.45);
  root.add(foodGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalCraftingHerbsOre(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_14_Medicinal_Herbs_And_Chakra_Crystal_Ore';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const group = new THREE.Group();
  group.name = 'Pickup_Crafting_Materials';

  // Left: Raw granite rock matrix bursting with faceted amethyst & cyan chakra crystal ore veins
  const rockMatrix = buildAAARock({
    rx: 0.48,
    ry: 0.34,
    rz: 0.44,
    style: 'granite',
    withMossCap: true,
    seed: 912,
  });
  rockMatrix.name = 'Pickup_Chakra_Ore_Vein';
  rockMatrix.position.set(-0.34, 0.0, 0);
  group.add(rockMatrix);

  const crystals: THREE.Object3D[] = [];
  const crystalSpecs: Array<[number, number, number, number, number, number, THREE.Material]> = [
    [-0.36, 0.42, 0.02, 0.11, 0.44, 0.12, AMETHYST_ORE_MAT],
    [-0.22, 0.38, 0.12, 0.085, 0.34, -0.28, CHAKRA_CYAN_GLOW],
    [-0.48, 0.36, -0.08, 0.09, 0.32, 0.32, AMETHYST_ORE_MAT],
    [-0.3, 0.35, -0.14, 0.075, 0.28, -0.18, CHAKRA_CYAN_GLOW],
  ];
  for (const [cx, cy, cz, cr, ch, tilt, mat] of crystalSpecs) {
    const shaft = createBeveledKonohaDrumMesh(cr * 0.65, cr, ch, mat, p, {
      radialSegments: 6,
      noEdges: true,
    });
    shaft.position.set(cx, cy, cz);
    shaft.rotation.z = tilt;
    group.add(shaft);
    crystals.push(shaft);

    const tip = createBeveledKonohaDrumMesh(0.008, cr * 0.66, ch * 0.42, mat, p, {
      radialSegments: 6,
      noEdges: true,
    });
    tip.position.set(cx - Math.sin(tilt) * (ch * 0.56), cy + Math.cos(tilt) * (ch * 0.56), cz);
    tip.rotation.z = tilt;
    group.add(tip);
  }

  // Right: Woven herbalist gathering basket brimming with glowing emerald medicinal herbs & healing berries
  const basket = createBeveledKonohaDrumMesh(0.32, 0.24, 0.26, LEATHER_BROWN_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
    name: 'Pickup_Medicinal_Herb_Basket',
  });
  basket.position.set(0.42, 0.13, 0.05);
  group.add(basket);

  const basketRim = makeKonohaMesh(
    new THREE.TorusGeometry(0.32, 0.032, 8, 22),
    p.woodTimber,
    p,
    { noEdges: true },
  );
  basketRim.rotation.x = Math.PI * 0.5;
  basketRim.position.set(0.42, 0.26, 0.05);
  group.add(basketRim);

  // Leafy healing herb sprigs + crimson vitality berries
  for (let h = 0; h < 7; h++) {
    const ha = (h / 7) * Math.PI * 2;
    const sprig = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.015, -0.17),
          new THREE.Vector2(0.072, -0.06),
          new THREE.Vector2(0.085, 0.02),
          new THREE.Vector2(0.045, 0.11),
          new THREE.Vector2(0, 0.17),
        ],
        8,
      ),
      h % 2 === 0 ? EMERALD_GEM_MAT : CHUNIN_GREEN_MAT,
      p,
      { noEdges: true },
    );
    sprig.scale.set(1.2, 1, 0.35);
    sprig.position.set(0.42 + Math.cos(ha) * 0.14, 0.34, 0.05 + Math.sin(ha) * 0.14);
    sprig.rotation.y = -ha;
    sprig.rotation.z = -0.35;
    group.add(sprig);
  }

  for (let b = 0; b < 5; b++) {
    const ba = (b / 5) * Math.PI * 2 + 0.3;
    const berry = makeKonohaMesh(new THREE.SphereGeometry(0.048, 10, 8), CRIMSON_LACQUER_MAT, p, {
      noEdges: true,
    });
    berry.position.set(0.42 + Math.cos(ba) * 0.12, 0.32, 0.05 + Math.sin(ba) * 0.12);
    group.add(berry);
  }

  // Sculpted LatheGeometry stone apothecary mortar & pestle beside the herb basket
  const mortarPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.16, 0.11),
    new THREE.Vector2(0.17, 0.17),
    new THREE.Vector2(0.13, 0.17),
    new THREE.Vector2(0.09, 0.05),
    new THREE.Vector2(0.0, 0.05),
  ];
  const mortar = makeKonohaMesh(new THREE.LatheGeometry(mortarPts, 18), DARK_IRON_MAT, p, {
    noEdges: true,
  });
  mortar.position.set(0.06, 0.0, 0.24);
  group.add(mortar);

  const pestle = createBeveledKonohaDrumMesh(0.028, 0.022, 0.24, p.woodTimber, p, {
    radialSegments: 10,
    noEdges: true,
  });
  pestle.position.set(0.1, 0.14, 0.24);
  pestle.rotation.z = -0.42;
  group.add(pestle);

  addExplode(explodeLayers, group, 0.45);
  root.add(group);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: crystals.slice(0, 2) };
}

function buildArsenalRyoCoinPouches(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_15_Ryo_Gold_Coins_And_Toad_Purse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rest = createCompactWeaponRest(palettes, 1.55, 0.92, 0.08);
  root.add(rest);

  const lootGroup = new THREE.Group();
  lootGroup.name = 'Pickup_Ryo_Currency_And_GamaChan';

  // Iconic plump green Gama-chan toad coin purse!
  const purse = new THREE.Group();
  purse.name = 'Pickup_GamaChan_Toad_Purse';
  purse.position.set(-0.34, 0.28, 0);
  purse.rotation.y = 0.25;

  const belly = makeKonohaMesh(new THREE.SphereGeometry(0.24, 18, 14), FROG_GREEN_MAT, p, {
    noEdges: true,
  });
  belly.scale.set(1.12, 0.9, 0.96);
  purse.add(belly);

  const creamBelly = makeKonohaMesh(new THREE.SphereGeometry(0.18, 14, 12), PARCHMENT_MAT, p, {
    noEdges: true,
  });
  creamBelly.scale.set(1.05, 0.78, 0.5);
  creamBelly.position.set(0, -0.02, 0.15);
  purse.add(creamBelly);

  // Brass clasp frame & twin clasp knobs on top
  const claspArch = makeKonohaMesh(
    new THREE.TorusGeometry(0.16, 0.02, 8, 20, Math.PI),
    BRASS_GOLD_MAT,
    p,
    { noEdges: true },
  );
  claspArch.position.y = 0.16;
  purse.add(claspArch);

  for (const sx of [-1, 1]) {
    const eyeBulge = makeKonohaMesh(new THREE.SphereGeometry(0.068, 12, 10), FROG_GREEN_MAT, p, {
      noEdges: true,
    });
    eyeBulge.position.set(sx * 0.11, 0.19, 0.12);
    purse.add(eyeBulge);

    const eyeWhite = makeKonohaMesh(new THREE.SphereGeometry(0.044, 10, 8), CERAMIC_BOWL_MAT, p, {
      noEdges: true,
    });
    eyeWhite.position.set(sx * 0.11, 0.2, 0.165);
    purse.add(eyeWhite);

    const pupil = makeKonohaMesh(new THREE.SphereGeometry(0.022, 8, 8), DARK_IRON_MAT, p, {
      noEdges: true,
    });
    pupil.position.set(sx * 0.11, 0.2, 0.198);
    purse.add(pupil);

    const claspBall = makeKonohaMesh(new THREE.SphereGeometry(0.032, 10, 8), BRASS_GOLD_MAT, p, {
      noEdges: true,
    });
    claspBall.position.set(sx * 0.038, 0.34, 0);
    purse.add(claspBall);
  }
  lootGroup.add(purse);

  // Tied canvas Ryō money sack
  const sack = makeKonohaMesh(new THREE.SphereGeometry(0.22, 16, 12), PARCHMENT_MAT, p, {
    noEdges: true,
    name: 'Pickup_Ryo_Money_Sack',
  });
  sack.scale.set(0.96, 1.1, 0.92);
  sack.position.set(0.36, 0.28, -0.1);
  lootGroup.add(sack);

  const sackNeck = createBeveledKonohaDrumMesh(0.11, 0.08, 0.12, PARCHMENT_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  sackNeck.position.set(0.36, 0.51, -0.1);
  lootGroup.add(sackNeck);

  const sackCord = makeKonohaMesh(
    new THREE.TorusGeometry(0.088, 0.02, 8, 18),
    CRIMSON_LACQUER_MAT,
    p,
    { noEdges: true },
  );
  sackCord.rotation.x = Math.PI * 0.5;
  sackCord.position.set(0.36, 0.46, -0.1);
  lootGroup.add(sackCord);

  // Stacked oval golden Koban / Ryō coins + scattered gold coins in front
  for (let s = 0; s < 3; s++) {
    const stackH = 5 - s;
    for (let c = 0; c < stackH; c++) {
      const coin = createBeveledKonohaDrumMesh(0.075, 0.075, 0.022, BRASS_GOLD_MAT, p, {
        radialSegments: 14,
        noEdges: true,
      });
      coin.scale.set(1.25, 1, 0.8);
      coin.position.set(0.06 + s * 0.19, 0.11 + c * 0.024, 0.22 - (s % 2) * 0.08);
      coin.rotation.y = s * 0.5 + c * 0.12;
      lootGroup.add(coin);
    }
  }

  addExplode(explodeLayers, lootGroup, 0.45);
  root.add(lootGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildArsenalTreasureChests(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_16_Shinobi_Treasure_Chests_Closed_And_Open';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const buildChest = (isOpen: boolean, xPos: number, name: string) => {
    const cg = new THREE.Group();
    cg.name = name;
    cg.position.set(xPos, 0, 0);

    // Lower heavy cedar chest box + brass corner brackets & iron straps
    const boxW = 1.02;
    const boxH = 0.54;
    const boxD = 0.68;

    const body = createBeveledKonohaBlockMesh(boxW, boxH, boxD, p.woodTimber, p, {
      bevel: 0.028,
      subtleEdges: true,
    });
    body.position.y = boxH * 0.5;
    cg.add(body);

    // 4 machined brass corner foot brackets grounding the chest
    for (const cx of [-boxW * 0.46, boxW * 0.46]) {
      for (const cz of [-boxD * 0.45, boxD * 0.45]) {
        const cornerFoot = createBeveledKonohaBlockMesh(0.12, 0.1, 0.12, BRASS_GOLD_MAT, p, {
          bevel: 0.012,
          cornerRadius: 0.02,
          noEdges: true,
        });
        cornerFoot.position.set(cx, 0.05, cz);
        cg.add(cornerFoot);
      }
    }

    // Lacquer front panel inlay
    const frontPanel = createBeveledKonohaBlockMesh(boxW * 0.78, boxH * 0.68, 0.04, CRIMSON_LACQUER_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    frontPanel.position.set(0, boxH * 0.5, boxD * 0.5 + 0.005);
    cg.add(frontPanel);

    for (const sx of [-0.46, 0, 0.46]) {
      const strap = createBeveledKonohaBlockMesh(0.08, boxH + 0.02, boxD + 0.03, DARK_IRON_MAT, p, {
        bevel: 0.01,
        subtleEdges: true,
      });
      strap.position.set(sx, boxH * 0.5, 0);
      cg.add(strap);
    }

    // Brass lockplate & keyhole on front center
    const lockPlate = createBeveledKonohaBlockMesh(0.18, 0.22, 0.06, BRASS_GOLD_MAT, p, {
      bevel: 0.014,
      subtleEdges: true,
    });
    lockPlate.position.set(0, boxH * 0.76, boxD * 0.5 + 0.02);
    cg.add(lockPlate);

    const keySlot = createBeveledKonohaBlockMesh(0.036, 0.09, 0.02, DARK_IRON_MAT, p, {
      bevel: 0.004,
      noEdges: true,
    });
    keySlot.position.set(0, boxH * 0.75, boxD * 0.5 + 0.048);
    cg.add(keySlot);

    // Side brass lifting handles
    for (const sx of [-1, 1]) {
      const handleRing = makeKonohaMesh(
        new THREE.TorusGeometry(0.075, 0.016, 8, 16),
        BRASS_GOLD_MAT,
        p,
        { noEdges: true },
      );
      handleRing.rotation.y = Math.PI * 0.5;
      handleRing.position.set(sx * (boxW * 0.5 + 0.025), boxH * 0.54, 0);
      cg.add(handleRing);
    }

    // Arched lid pivot at rear top edge
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, boxH, -boxD * 0.5);
    lidPivot.rotation.x = isOpen ? -1.42 : 0;

    const lidBarrel = createBeveledKonohaDrumMesh(boxD * 0.5, boxD * 0.5, boxW, p.woodTimber, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    lidBarrel.rotation.z = Math.PI * 0.5;
    lidBarrel.scale.set(0.65, 1, 1);
    lidBarrel.position.set(0, 0.04, boxD * 0.5);
    lidPivot.add(lidBarrel);

    for (const sx of [-0.46, 0, 0.46]) {
      const lidBand = createBeveledKonohaDrumMesh(
        boxD * 0.52,
        boxD * 0.52,
        0.085,
        DARK_IRON_MAT,
        p,
        { radialSegments: 14, noEdges: true },
      );
      lidBand.rotation.z = Math.PI * 0.5;
      lidBand.scale.set(0.66, 1, 1);
      lidBand.position.set(sx, 0.04, boxD * 0.5);
      lidPivot.add(lidBand);
    }
    cg.add(lidPivot);

    if (isOpen) {
      // Recessed gilded interior liner + 16 sculpted individual oval gold Koban coins!
      const coinBed = createBeveledKonohaBlockMesh(
        boxW - 0.14,
        0.1,
        boxD - 0.14,
        BRASS_GOLD_MAT,
        p,
        { bevel: 0.03, noEdges: true },
      );
      coinBed.position.set(0, boxH - 0.01, 0);
      cg.add(coinBed);

      const coinSpecs: Array<[number, number, number, number, number, number]> = [
        [-0.32, 0.06, -0.14, 0.18, 0.3, -0.22],
        [-0.14, 0.09, -0.12, -0.14, 0.9, 0.15],
        [0.06, 0.11, -0.15, 0.22, 1.4, 0.12],
        [0.24, 0.08, -0.11, -0.18, 0.5, -0.26],
        [0.36, 0.05, -0.02, 0.24, 1.1, 0.2],
        [-0.35, 0.06, 0.05, -0.22, 0.6, 0.18],
        [-0.18, 0.11, 0.04, 0.12, 1.2, -0.14],
        [0.0, 0.13, 0.02, -0.08, 0.4, 0.1],
        [0.16, 0.12, 0.06, 0.16, 1.7, -0.18],
        [0.32, 0.07, 0.12, -0.24, 0.8, 0.22],
        [-0.26, 0.08, 0.18, 0.26, 0.2, 0.15],
        [-0.08, 0.1, 0.19, -0.16, 1.0, -0.12],
        [0.1, 0.1, 0.18, 0.2, 0.7, 0.18],
        [0.25, 0.06, 0.21, -0.2, 1.5, -0.2],
        [-0.04, 0.15, -0.04, 0.14, 2.1, -0.1],
        [0.12, 0.14, -0.02, -0.15, 0.3, 0.16],
      ];
      for (const [cx, cy, cz, rx, ry, rz] of coinSpecs) {
        const coin = createBeveledKonohaDrumMesh(0.072, 0.072, 0.022, BRASS_GOLD_MAT, p, {
          radialSegments: 14,
          noEdges: true,
        });
        coin.scale.set(1.32, 1, 0.78);
        coin.position.set(cx, boxH + cy, cz);
        coin.rotation.set(rx, ry, rz);
        cg.add(coin);
      }

      // Tucked emerald & crimson gemstones nested among the gold coins
      const createFacetedGemGeo = (r: number) =>
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, -r),
            new THREE.Vector2(r * 0.85, -r * 0.15),
            new THREE.Vector2(r * 0.92, r * 0.18),
            new THREE.Vector2(r * 0.56, r * 0.72),
            new THREE.Vector2(0, r * 0.72),
          ],
          6,
        );

      const emeraldBit = makeKonohaMesh(
        createFacetedGemGeo(0.075),
        EMERALD_GEM_MAT,
        p,
        { noEdges: true },
      );
      emeraldBit.position.set(-0.28, boxH + 0.13, 0.12);
      emeraldBit.rotation.set(0.3, 0.5, 0.2);
      cg.add(emeraldBit);

      const rubyBit = makeKonohaMesh(
        createFacetedGemGeo(0.068),
        CRIMSON_LACQUER_MAT,
        p,
        { noEdges: true },
      );
      rubyBit.position.set(0.31, boxH + 0.12, -0.08);
      rubyBit.rotation.set(-0.2, 0.9, 0.3);
      cg.add(rubyBit);

      // Spilled golden Koban coins & emerald shard resting on floor in front of the open chest
      const spillCoords: Array<[number, number, number]> = [
        [-0.22, 0.48, 0.4],
        [-0.04, 0.56, 1.2],
        [0.14, 0.46, 0.85],
        [0.28, 0.54, 1.9],
        [0.06, 0.62, 0.25],
      ];
      for (const [sx, sz, sry] of spillCoords) {
        const spilledCoin = createBeveledKonohaDrumMesh(0.068, 0.068, 0.02, BRASS_GOLD_MAT, p, {
          radialSegments: 14,
          noEdges: true,
        });
        spilledCoin.scale.set(1.3, 1, 0.78);
        spilledCoin.position.set(sx, 0.012, sz);
        spilledCoin.rotation.y = sry;
        cg.add(spilledCoin);
      }

      const spilledGem = makeKonohaMesh(
        createFacetedGemGeo(0.055),
        EMERALD_GEM_MAT,
        p,
        { noEdges: true },
      );
      spilledGem.position.set(-0.15, 0.048, 0.57);
      spilledGem.rotation.set(0.4, 0.8, 0.5);
      cg.add(spilledGem);

      const lootScroll = buildCollectibleScroll(palettes, {
        length: 0.62,
        radius: 0.078,
        wrapMat: CRIMSON_LACQUER_MAT,
      });
      lootScroll.position.set(-0.14, boxH + 0.22, 0.04);
      lootScroll.rotation.z = 0.22;
      lootScroll.rotation.y = 0.28;
      cg.add(lootScroll);

      const gem = makeKonohaMesh(createFacetedGemGeo(0.13), CHAKRA_CYAN_GLOW, p, {
        noEdges: true,
        name: 'Chest_Loot_Chakra_Gem',
      });
      gem.position.set(0.22, boxH + 0.3, 0.04);
      cg.add(gem);
      return { cg, gem };
    }

    return { cg, gem: null };
  };

  const closedRes = buildChest(false, -0.78, 'Pickup_Treasure_Chest_Closed');
  const openRes = buildChest(true, 0.78, 'Pickup_Treasure_Chest_Open');

  addExplode(explodeLayers, closedRes.cg, 0.35);
  addExplode(explodeLayers, openRes.cg, 0.5);
  root.add(closedRes.cg, openRes.cg);

  const beacons: THREE.Object3D[] = openRes.gem ? [openRes.gem] : [];
  const animatedHooks: Array<(elapsedSec: number) => void> = openRes.gem
    ? [
        (t) => {
          openRes.gem!.rotation.y = t * 1.6;
          openRes.gem!.position.y = 0.84 + Math.sin(t * 2.8) * 0.04;
        },
      ]
    : [];

  return { root, explodeLayers, animatedGates: [], animatedBeacons: beacons, animatedHooks };
}

function buildArsenalVillageEmblems(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_17_Five_Great_Village_Collectible_Emblems';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Curved arc display plinth holding all 5 Great Shinobi Village collectible crests
  const rest = createCompactWeaponRest(palettes, 2.25, 0.78, 0.1);
  root.add(rest);

  const emblemsGroup = new THREE.Group();
  emblemsGroup.name = 'Pickup_Five_Village_Emblems';

  const emblemDefs = [
    { name: 'Emblem_Hidden_Leaf', color: 0x3f8f5c, x: -0.84, z: 0.08, ry: 0.25 },
    { name: 'Emblem_Hidden_Sand', color: 0xd4944e, x: -0.42, z: -0.04, ry: 0.12 },
    { name: 'Emblem_Hidden_Cloud', color: 0xe3be34, x: 0.0, z: -0.08, ry: 0.0 },
    { name: 'Emblem_Hidden_Mist', color: 0x4f90b8, x: 0.42, z: -0.04, ry: -0.12 },
    { name: 'Emblem_Hidden_Stone', color: 0xb8523d, x: 0.84, z: 0.08, ry: -0.25 },
  ];

  const medallions: THREE.Group[] = [];

  for (const ed of emblemDefs) {
    const pedestal = createBeveledKonohaDrumMesh(0.11, 0.14, 0.14, DARK_IRON_MAT, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    pedestal.position.set(ed.x, 0.17, ed.z);
    root.add(pedestal);

    const med = new THREE.Group();
    med.name = ed.name;
    med.position.set(ed.x, 0.46, ed.z);
    med.rotation.y = ed.ry;

    const rim = makeKonohaMesh(
      new THREE.TorusGeometry(0.19, 0.032, 12, 24),
      BRASS_GOLD_MAT,
      p,
      { noEdges: true },
    );
    med.add(rim);

    const enamelMat = createArsenalTexturedMaterial(
      {
        color: ed.color,
        roughness: 0.28,
        metalness: 0.26,
      },
      'brushedBrass',
      0.01,
    );
    const disc = createBeveledKonohaDrumMesh(0.17, 0.17, 0.042, enamelMat, p, {
      radialSegments: 20,
      noEdges: true,
    });
    disc.rotation.x = Math.PI * 0.5;
    med.add(disc);

    // Stepped brass pedestal collar ring beneath medallion
    const collarRing = createBeveledKonohaDrumMesh(0.125, 0.125, 0.036, BRASS_GOLD_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    collarRing.position.set(ed.x, 0.245, ed.z);
    root.add(collarRing);

    // Sculpted gold relief glyph centerpiece + village-specific crest accents
    const relief = makeKonohaMesh(
      new THREE.TorusGeometry(0.075, 0.018, 8, 18),
      BRASS_GOLD_MAT,
      p,
      { noEdges: true },
    );
    relief.position.z = 0.025;
    med.add(relief);

    const crestWing = createBeveledKonohaBlockMesh(0.18, 0.034, 0.024, BRASS_GOLD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    crestWing.position.z = 0.024;
    crestWing.rotation.z = ed.ry * 1.2;
    med.add(crestWing);

    const centerDot = makeKonohaMesh(new THREE.OctahedronGeometry(0.042, 0), STEEL_BLADE_MAT, p, {
      noEdges: true,
    });
    centerDot.position.z = 0.032;
    med.add(centerDot);

    emblemsGroup.add(med);
    medallions.push(med);
  }

  addExplode(explodeLayers, emblemsGroup, 0.45);
  root.add(emblemsGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      for (let i = 0; i < medallions.length; i++) {
        medallions[i].position.y = 0.46 + Math.sin(t * 2.4 + i * 0.7) * 0.035;
      }
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [medallions[2]],
    animatedHooks,
  };
}

function buildArsenalSupplyDropCrate(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_18_Breakable_Supply_Crate_And_Loot_Jars';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const group = new THREE.Group();
  group.name = 'Pickup_Breakable_Supply_Pack';

  // Reinforced breakable shinobi supply crate with recessed wood plank core + raised outer frame + corner iron plates
  const crateCore = createBeveledKonohaBlockMesh(0.84, 0.84, 0.84, p.woodTimber, p, {
    bevel: 0.024,
    cornerRadius: 0.045,
    subtleEdges: true,
    name: 'Breakable_Supply_Crate_Intact',
  });
  crateCore.position.set(-0.46, 0.46, -0.06);
  group.add(crateCore);

  // Raised perimeter hardwood corner frame posts & top/bottom frame rails
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.42, 0.42]) {
      const post = createBeveledKonohaBlockMesh(0.11, 0.92, 0.11, LEATHER_BROWN_MAT, p, {
        bevel: 0.015,
        cornerRadius: 0.025,
        subtleEdges: true,
      });
      post.position.set(-0.46 + sx, 0.46, -0.06 + sz);
      group.add(post);

      // Machined dark-iron corner armor caps top & bottom
      for (const sy of [-0.41, 0.41]) {
        const cap = createBeveledKonohaBlockMesh(0.13, 0.11, 0.13, DARK_IRON_MAT, p, {
          bevel: 0.012,
          cornerRadius: 0.022,
          noEdges: true,
        });
        cap.position.set(-0.46 + sx, 0.46 + sy, -0.06 + sz);
        group.add(cap);
      }
    }
  }
  for (const sy of [-0.41, 0.41]) {
    for (const sz of [-0.42, 0.42]) {
      const hRail = createBeveledKonohaBlockMesh(0.92, 0.1, 0.1, LEATHER_BROWN_MAT, p, {
        bevel: 0.012,
        noEdges: true,
      });
      hRail.position.set(-0.46, 0.46 + sy, -0.06 + sz);
      group.add(hRail);
    }
    for (const sx of [-0.42, 0.42]) {
      const sRail = createBeveledKonohaBlockMesh(0.1, 0.1, 0.92, LEATHER_BROWN_MAT, p, {
        bevel: 0.012,
        noEdges: true,
      });
      sRail.position.set(-0.46 + sx, 0.46 + sy, -0.06);
      group.add(sRail);
    }
  }

  // Diagonal timber brace planks across front & back panels + crimson seal diamond
  for (const side of [-1, 1]) {
    const diag = createBeveledKonohaBlockMesh(0.96, 0.095, 0.04, LEATHER_BROWN_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    diag.position.set(-0.46, 0.46, -0.06 + side * 0.44);
    diag.rotation.z = side * 0.78;
    group.add(diag);
  }

  const sealMark = createBeveledKonohaBlockMesh(0.28, 0.28, 0.04, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.03,
    noEdges: true,
  });
  sealMark.position.set(-0.46, 0.46, 0.4);
  sealMark.rotation.z = Math.PI * 0.25;
  group.add(sealMark);

  // Two breakable terracotta shinobi loot jars on right
  const jarPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.26, 0.24),
    new THREE.Vector2(0.24, 0.46),
    new THREE.Vector2(0.13, 0.6),
    new THREE.Vector2(0.17, 0.68),
    new THREE.Vector2(0.13, 0.68),
    new THREE.Vector2(0.1, 0.58),
  ];
  const jarGeo = new THREE.LatheGeometry(jarPts, 20);

  const jar1 = makeKonohaMesh(jarGeo, LEATHER_BROWN_MAT, p, {
    noEdges: true,
    name: 'Breakable_Loot_Jar_Large',
  });
  jar1.position.set(0.52, 0, -0.14);
  group.add(jar1);

  const jar2 = makeKonohaMesh(jarGeo, CRIMSON_LACQUER_MAT, p, {
    noEdges: true,
    name: 'Breakable_Loot_Jar_Small',
  });
  jar2.scale.setScalar(0.76);
  jar2.position.set(0.32, 0, 0.32);
  group.add(jar2);

  // Rope neck bands on jars
  const rope1 = makeKonohaMesh(
    new THREE.TorusGeometry(0.145, 0.022, 8, 20),
    HANDLE_WRAP_MAT,
    p,
    { noEdges: true },
  );
  rope1.rotation.x = Math.PI * 0.5;
  rope1.position.set(0.52, 0.58, -0.14);
  group.add(rope1);

  // Loot drop peeking out front: rolled emerald scroll + golden coins
  const dropScroll = buildCollectibleScroll(palettes, {
    length: 0.54,
    radius: 0.075,
    wrapMat: CHUNIN_GREEN_MAT,
    name: 'Loot_Drop_Scroll',
  });
  dropScroll.position.set(-0.18, 0.08, 0.62);
  dropScroll.rotation.y = 0.42;
  group.add(dropScroll);

  for (let c = 0; c < 4; c++) {
    const coin = createBeveledKonohaDrumMesh(0.065, 0.065, 0.02, BRASS_GOLD_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    coin.position.set(0.18 + c * 0.08, 0.02 + (c % 2) * 0.02, 0.66 - (c % 2) * 0.06);
    group.add(coin);
  }

  addExplode(explodeLayers, group, 0.45);
  root.add(group);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 19. Sasuke Uchiha's Sword of Kusanagi (Guardless Black Chokutō + Chidori Nagashi & White Hebi Variant)
 */
function buildArsenalSasukeKusanagiChokuto(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_19_Sasuke_Kusanagi_Chokuto_Sword';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Sleek obsidian-black & crimson-accented Uchiha two-tier katanakake stand
  const rackBase = createBeveledKonohaBlockMesh(1.76, 0.1, 0.68, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.02,
    subtleEdges: true,
    name: 'Uchiha_Kusanagi_Rack_Base',
  });
  rackBase.position.y = 0.05;
  root.add(rackBase);

  const velvetInset = createBeveledKonohaBlockMesh(1.56, 0.022, 0.48, VELVET_CRIMSON_MAT, p, {
    bevel: 0.005,
    noEdges: true,
  });
  velvetInset.position.y = 0.105;
  root.add(velvetInset);

  for (const sx of [-0.66, 0.66]) {
    const leg = createBeveledKonohaBlockMesh(0.11, 1.02, 0.34, OBSIDIAN_LACQUER_MAT, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    leg.position.set(sx, 0.56, 0);
    root.add(leg);

    const footCollar = createBeveledKonohaBlockMesh(0.17, 0.12, 0.46, DARK_IRON_MAT, p, {
      bevel: 0.014,
      noEdges: true,
    });
    footCollar.position.set(sx, 0.13, 0);
    root.add(footCollar);

    // Velvet-lined cradle notches for upper & lower Kusanagi tiers
    for (const ny of [0.56, 0.96]) {
      const notchCap = createBeveledKonohaBlockMesh(0.126, 0.04, 0.18, CRIMSON_LACQUER_MAT, p, {
        bevel: 0.006,
        noEdges: true,
      });
      notchCap.position.set(sx, ny, 0);
      root.add(notchCap);
    }
  }

  const crossBar = createBeveledKonohaBlockMesh(1.34, 0.2, 0.075, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.012,
    subtleEdges: true,
  });
  crossBar.position.set(0, 0.32, 0);
  root.add(crossBar);

  // Iconic Uchiha Red-and-White Fan Clan Crest Medallion centered on crossbar (front & back upright discs)
  const crestHousing = createBeveledKonohaDrumMesh(0.135, 0.135, 0.088, BRASS_GOLD_MAT, p, {
    radialSegments: 24,
    noEdges: true,
    name: 'Uchiha_Clan_Crest_Housing',
  });
  crestHousing.rotation.x = Math.PI * 0.5;
  crestHousing.position.set(0, 0.32, 0);
  root.add(crestHousing);

  for (const sz of [-1, 1]) {
    const crestDisc = makeKonohaMesh(
      new THREE.CircleGeometry(0.122, 24),
      getUchihaCrestMat(),
      p,
      { noEdges: true, name: sz > 0 ? 'Uchiha_Clan_Crest_Front' : 'Uchiha_Clan_Crest_Back' },
    );
    crestDisc.position.set(0, 0.32, sz * 0.047);
    if (sz < 0) crestDisc.rotation.y = Math.PI;
    root.add(crestDisc);
  }

  const swordsGroup = new THREE.Group();
  swordsGroup.name = 'Weapon_Sasuke_Kusanagi_Set';

  // === UPPER TIER: Drawn Black Shirasaya Kusanagi Chokutō + Animated Chidori Nagashi ===
  const blackKusanagi = new THREE.Group();
  blackKusanagi.name = 'Weapon_Sasuke_Black_Kusanagi_Drawn';
  blackKusanagi.position.set(0, 1.03, 0);

  // Guardless flush black shirasaya straight hilt (signature Sasuke silhouette — zero protruding tsuba!)
  const hiltLen = 0.52;
  const hilt = createBeveledKonohaBlockMesh(hiltLen, 0.068, 0.044, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.014,
    subtleEdges: true,
  });
  hilt.position.x = -0.68;
  blackKusanagi.add(hilt);

  // Twin silver mekugi bamboo-pin rivets & subtle crimson uchiha inlay band on grip
  for (const px of [-0.82, -0.56]) {
    const pin = createBeveledKonohaDrumMesh(0.01, 0.01, 0.052, STEEL_BLADE_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    pin.rotation.x = Math.PI * 0.5;
    pin.position.set(px, 0, 0);
    blackKusanagi.add(pin);
  }
  const hiltCollar = createBeveledKonohaBlockMesh(0.044, 0.072, 0.048, DARK_IRON_MAT, p, {
    bevel: 0.006,
    noEdges: true,
  });
  hiltCollar.position.x = -0.43;
  blackKusanagi.add(hiltCollar);

  const habaki = createBeveledKonohaBlockMesh(0.052, 0.062, 0.032, STEEL_BLADE_MAT, p, {
    bevel: 0.005,
    noEdges: true,
  });
  habaki.position.x = -0.385;
  blackKusanagi.add(habaki);

  // Sleek straight single-edged Chokutō steel blade (ExtrudeGeometry with razor kissaki tip)
  const chokutoShape = new THREE.Shape();
  chokutoShape.moveTo(0, -0.028);
  chokutoShape.lineTo(1.24, -0.024);
  chokutoShape.quadraticCurveTo(1.34, -0.016, 1.42, 0.026); // upward sweep to razor point
  chokutoShape.lineTo(0, 0.028);
  chokutoShape.closePath();

  const chokutoGeo = new THREE.ExtrudeGeometry(chokutoShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  chokutoGeo.translate(0, 0, -0.007);
  const chokutoBlade = makeKonohaMesh(chokutoGeo, STEEL_BLADE_MAT, p, {
    subtleEdges: true,
    name: 'Kusanagi_Straight_Steel_Blade',
  });
  chokutoBlade.position.x = -0.36;
  blackKusanagi.add(chokutoBlade);

  // Subtle dark spine ridge along top edge of chokutō
  const spineRidge = createBeveledKonohaBlockMesh(1.28, 0.012, 0.018, DARK_IRON_MAT, p, {
    bevel: 0.002,
    noEdges: true,
  });
  spineRidge.position.set(0.28, 0.025, 0);
  blackKusanagi.add(spineRidge);

  // Matching guardless jet-black straight lacquer scabbard (saya) resting right below blade
  const blackSaya = createBeveledKonohaBlockMesh(1.48, 0.074, 0.048, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.014,
    subtleEdges: true,
    name: 'Kusanagi_Black_Lacquer_Saya',
  });
  blackSaya.position.set(0.16, -0.15, 0);
  blackKusanagi.add(blackSaya);

  for (const sz of [-1, 1]) {
    const sayaUchihaDisc = makeKonohaMesh(
      new THREE.CircleGeometry(0.028, 18),
      getUchihaCrestMat(),
      p,
      { noEdges: true },
    );
    sayaUchihaDisc.position.set(-0.36, -0.15, sz * 0.027);
    if (sz < 0) sayaUchihaDisc.rotation.y = Math.PI;
    blackKusanagi.add(sayaUchihaDisc);
  }

  const crimsonCord = createBeveledKonohaBlockMesh(0.14, 0.08, 0.058, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  crimsonCord.position.set(-0.14, -0.15, 0);
  blackKusanagi.add(crimsonCord);

  // Pulsing Chidori Nagashi cyan chakra edge + 3 jagged crackling lightning arcs wrapping the blade!
  const chidoriEdge = createBeveledKonohaBlockMesh(1.36, 0.026, 0.028, CHIDORI_LIGHTNING_MAT, p, {
    bevel: 0.006,
    noEdges: true,
    name: 'Chidori_Nagashi_Blade_Glow',
  });
  chidoriEdge.position.set(0.32, -0.022, 0);
  blackKusanagi.add(chidoriEdge);

  const lightningArcs: THREE.Mesh[] = [];
  const arcConfigs = [
    [
      new THREE.Vector3(-0.32, 0.01, 0.02),
      new THREE.Vector3(-0.08, 0.09, -0.05),
      new THREE.Vector3(0.22, -0.06, 0.06),
      new THREE.Vector3(0.54, 0.08, -0.04),
      new THREE.Vector3(0.84, -0.04, 0.05),
      new THREE.Vector3(1.06, 0.03, 0.0),
    ],
    [
      new THREE.Vector3(-0.24, -0.04, -0.03),
      new THREE.Vector3(0.06, -0.09, 0.06),
      new THREE.Vector3(0.36, 0.07, -0.05),
      new THREE.Vector3(0.68, -0.07, 0.04),
      new THREE.Vector3(0.98, 0.05, -0.03),
    ],
    [
      new THREE.Vector3(-0.1, 0.05, 0.04),
      new THREE.Vector3(0.18, 0.11, 0.02),
      new THREE.Vector3(0.46, -0.02, -0.06),
      new THREE.Vector3(0.76, 0.09, 0.05),
      new THREE.Vector3(1.02, -0.02, 0.02),
    ],
  ];
  arcConfigs.forEach((pts, idx) => {
    const arc = createChakraLightningArc(
      pts,
      0.011 - idx * 0.0015,
      CHIDORI_LIGHTNING_MAT,
      p,
      `Chidori_Lightning_Arc_${idx + 1}`,
    );
    blackKusanagi.add(arc);
    lightningArcs.push(arc);
  });

  swordsGroup.add(blackKusanagi);

  // === LOWER TIER: Sasuke's White-Lacquer Hebi-Era Kusanagi (Sheathed Guardless Shirasaya) ===
  const whiteKusanagi = new THREE.Group();
  whiteKusanagi.name = 'Weapon_Sasuke_White_Hebi_Kusanagi_Sheathed';
  whiteKusanagi.position.set(0, 0.62, 0.04);

  const whiteFullBody = createBeveledKonohaBlockMesh(1.76, 0.072, 0.046, IVORY_LACQUER_MAT, p, {
    bevel: 0.014,
    subtleEdges: true,
  });
  whiteKusanagi.add(whiteFullBody);

  // Crisp black koiguchi draw seam separating flush white hilt & white scabbard
  const seamBand = createBeveledKonohaBlockMesh(0.034, 0.078, 0.052, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.005,
    noEdges: true,
  });
  seamBand.position.x = -0.34;
  whiteKusanagi.add(seamBand);

  const purpleSageo = createBeveledKonohaBlockMesh(0.16, 0.082, 0.058, PURPLE_INK_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  purpleSageo.position.x = -0.06;
  whiteKusanagi.add(purpleSageo);

  for (const sz of [-1, 1]) {
    const whiteUchihaDisc = makeKonohaMesh(
      new THREE.CircleGeometry(0.028, 18),
      getUchihaCrestMat(),
      p,
      { noEdges: true },
    );
    whiteUchihaDisc.position.set(-0.62, 0, sz * 0.026);
    if (sz < 0) whiteUchihaDisc.rotation.y = Math.PI;
    whiteKusanagi.add(whiteUchihaDisc);
  }

  swordsGroup.add(whiteKusanagi);

  addExplode(explodeLayers, swordsGroup, 0.5);
  root.add(swordsGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      const pulse = 0.92 + Math.sin(t * 11.0) * 0.14;
      chidoriEdge.scale.set(1, pulse, pulse);
      lightningArcs.forEach((arc, idx) => {
        arc.scale.y = 0.85 + Math.sin(t * (13 + idx * 3.5) + idx * 1.7) * 0.25;
        arc.scale.z = 0.85 + Math.cos(t * (11 + idx * 2.8) + idx * 1.1) * 0.25;
      });
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [chidoriEdge, ...lightningArcs],
    animatedHooks,
  };
}

/**
 * 20. Executioner's Broadsword (Kubikiribōchō) — Iconic Hidden Mist Seven Swordsmen Cleaver Blade
 */
function buildArsenalKubikiribochoExecutionerBlade(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_20_Kubikiribocho_Executioner_Broadsword';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Heavy reinforced dark-timber & riveted-iron broadsword plinth
  const plinth = createBeveledKonohaBlockMesh(1.36, 0.14, 0.92, p.woodTimber, p, {
    bevel: 0.024,
    subtleEdges: true,
    name: 'Kubikiribocho_Heavy_Plinth',
  });
  plinth.position.y = 0.07;
  root.add(plinth);

  // Iron corner cleats & heavy support cradle fork
  for (const sx of [-0.56, 0.56]) {
    for (const sz of [-0.36, 0.36]) {
      const ironCorner = createBeveledKonohaBlockMesh(0.16, 0.15, 0.16, DARK_IRON_MAT, p, {
        bevel: 0.012,
        noEdges: true,
      });
      ironCorner.position.set(sx, 0.08, sz);
      root.add(ironCorner);
    }
  }

  // Compact heavy angled iron socket + low twin cradle brackets leaving the white-bandage hilt fully visible!
  const socketBlock = createBeveledKonohaBlockMesh(0.46, 0.24, 0.34, DARK_IRON_MAT, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  socketBlock.position.set(-0.06, 0.22, 0);
  root.add(socketBlock);

  for (const sz of [-0.12, 0.12]) {
    const stanchion = createBeveledKonohaBlockMesh(0.11, 0.34, 0.075, p.woodTimber, p, {
      bevel: 0.012,
      subtleEdges: true,
    });
    stanchion.position.set(0.02, 0.32, sz);
    stanchion.rotation.z = -0.14;
    root.add(stanchion);

    const ironStrut = createBeveledKonohaBlockMesh(0.14, 0.055, 0.095, BRASS_GOLD_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    ironStrut.position.set(0.04, 0.47, sz);
    root.add(ironStrut);
  }

  // Hero Kubikiribōchō Broadsword assembly (angled heroically upright at ~10 degrees)
  const swordGroup = new THREE.Group();
  swordGroup.name = 'Weapon_Kubikiribocho_Broadsword';
  swordGroup.position.set(-0.02, 0.24, 0);
  swordGroup.rotation.z = -0.14;

  // 1. Long two-handed cloth-wrapped hilt (handle extending y = 0..0.58)
  const hiltCore = createBeveledKonohaDrumMesh(0.044, 0.048, 0.56, OBSIDIAN_LACQUER_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  hiltCore.position.y = 0.28;
  swordGroup.add(hiltCore);

  // Overlapping white-bandage wraps along grip
  for (let b = 0; b < 9; b++) {
    const wrapBand = createBeveledKonohaDrumMesh(0.052, 0.052, 0.052, HANDLE_WRAP_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    wrapBand.position.y = 0.08 + b * 0.052;
    wrapBand.rotation.x = b % 2 === 0 ? 0.14 : -0.14;
    swordGroup.add(wrapBand);
  }

  // Heavy forged iron pommel cap & steel ring at hilt base
  const pommelCap = createBeveledKonohaDrumMesh(0.058, 0.05, 0.08, DARK_IRON_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  pommelCap.position.y = 0.02;
  swordGroup.add(pommelCap);

  const pommelRing = makeKonohaMesh(new THREE.TorusGeometry(0.044, 0.012, 8, 16), STEEL_BLADE_MAT, p, {
    noEdges: true,
  });
  pommelRing.position.y = -0.045;
  swordGroup.add(pommelRing);

  // Heavy brass collar bolster (habaki) uniting hilt and massive cleaver blade
  const bolster = createBeveledKonohaBlockMesh(0.24, 0.085, 0.095, BRASS_GOLD_MAT, p, {
    bevel: 0.014,
    subtleEdges: true,
  });
  bolster.position.set(0.04, 0.58, 0);
  swordGroup.add(bolster);

  // 2. Signature Kubikiribōchō Broad Cleaver Blade with TRUE Circular Cutout Hole & Semicircular Edge Notch!
  // Blade coordinates: y from 0 to 1.24 (mounted at y = 0.61 -> tip reaches ~1.85m, world y ~2.08m)
  const bladeShape = new THREE.Shape();
  // Start at bolster heel on back spine (x = -0.11, y = 0)
  bladeShape.moveTo(-0.11, 0);
  // Straight reinforced back spine going up to cleaver shoulder
  bladeShape.lineTo(-0.15, 1.18);
  // Steep angled cleaver nose tip
  bladeShape.lineTo(0.04, 1.32);
  bladeShape.lineTo(0.22, 1.14);
  // Broad cutting edge running downward to the iconic semicircular throat notch (center at x = 0.22, y = 0.42, r = 0.105)
  bladeShape.lineTo(0.21, 0.525);
  bladeShape.absarc(0.215, 0.42, 0.105, Math.PI * 0.5, Math.PI * 1.5, false);
  // Lower cutting heel returning to bolster
  bladeShape.lineTo(0.18, 0.04);
  bladeShape.lineTo(0.12, 0);
  bladeShape.closePath();

  // Iconic circular cutout hole punched cleanly through upper blade!
  const holePath = new THREE.Path();
  holePath.absarc(0.03, 0.84, 0.088, 0, Math.PI * 2, true);
  bladeShape.holes.push(holePath);

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.018);

  const mainBlade = makeKonohaMesh(bladeGeo, STEEL_BLADE_MAT, p, {
    subtleEdges: true,
    name: 'Kubikiribocho_Cleaver_Steel_Blade',
  });
  mainBlade.position.set(0, 0.6, 0);
  swordGroup.add(mainBlade);

  // Dark forged iron spine rib reinforcing the back edge of the massive blade
  const ironSpine = createBeveledKonohaBlockMesh(0.068, 1.18, 0.062, DARK_IRON_MAT, p, {
    bevel: 0.01,
    subtleEdges: true,
  });
  ironSpine.position.set(-0.125, 1.19, 0);
  ironSpine.rotation.z = 0.032;
  swordGroup.add(ironSpine);

  // Beveled steel inner rim ring highlighting the circular hole
  const holeRim = makeKonohaMesh(new THREE.TorusGeometry(0.09, 0.012, 8, 22), DARK_IRON_MAT, p, {
    noEdges: true,
  });
  holeRim.position.set(0.03, 1.44, 0);
  swordGroup.add(holeRim);

  // Spare rolled cloth bandage spool resting on plinth right corner
  const bandageRoll = createBeveledKonohaDrumMesh(0.1, 0.1, 0.16, HANDLE_WRAP_MAT, p, {
    radialSegments: 16,
    noEdges: true,
    name: 'Grip_Bandage_Roll',
  });
  bandageRoll.position.set(0.42, 0.22, 0.2);
  root.add(bandageRoll);

  // Rolled Hidden Mist iron-and-cloth headband resting on left corner of plinth
  const mistBand = makeKonohaMesh(
    new THREE.TorusGeometry(0.11, 0.036, 10, 18),
    NAVY_CLOTH_MAT,
    p,
    { noEdges: true },
  );
  mistBand.rotation.x = Math.PI * 0.5;
  mistBand.position.set(-0.42, 0.175, 0.22);
  root.add(mistBand);

  const mistPlate = createBeveledKonohaBlockMesh(0.14, 0.065, 0.024, STEEL_BLADE_MAT, p, {
    bevel: 0.005,
    noEdges: true,
  });
  mistPlate.position.set(-0.42, 0.18, 0.34);
  root.add(mistPlate);

  addExplode(explodeLayers, swordGroup, 0.55);
  root.add(swordGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 21. Hatake White Light Chakra Sabre (White Fang) & Twin Barbed Lightning Swords (Kiba)
 */
function buildArsenalWhiteFangAndKibaTwinBlades(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_21_White_Fang_And_Twin_Lightning_Blades';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Two-tier dark-walnut & brass shinobi weapon rack
  const base = createBeveledKonohaBlockMesh(1.74, 0.1, 0.72, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
    name: 'Specialty_Blades_Rack_Base',
  });
  base.position.y = 0.05;
  root.add(base);

  for (const sx of [-0.62, 0.62]) {
    const post = createBeveledKonohaBlockMesh(0.11, 1.08, 0.32, p.woodTimber, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    post.position.set(sx, 0.58, 0);
    root.add(post);

    const brassFoot = createBeveledKonohaBlockMesh(0.17, 0.11, 0.44, BRASS_GOLD_MAT, p, {
      bevel: 0.012,
      noEdges: true,
    });
    brassFoot.position.set(sx, 0.12, 0);
    root.add(brassFoot);
  }

  const crossRail = createBeveledKonohaBlockMesh(1.26, 0.16, 0.08, NAVY_CLOTH_MAT, p, {
    bevel: 0.01,
    subtleEdges: true,
  });
  crossRail.position.set(0, 0.3, 0);
  root.add(crossRail);

  const bladesGroup = new THREE.Group();
  bladesGroup.name = 'Weapon_WhiteFang_And_Kiba_Blades';

  // === UPPER TIER: Hatake White Light Chakra Sabre (White Fang Tantō) ===
  const whiteFang = new THREE.Group();
  whiteFang.name = 'Weapon_White_Fang_Chakra_Sabre';
  whiteFang.position.set(0, 1.12, 0);

  // Crimson-and-white wrapped short grip + hanging crimson silk pommel tassel
  const wfHilt = createBeveledKonohaBlockMesh(0.38, 0.064, 0.044, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.01,
    noEdges: true,
  });
  wfHilt.position.x = -0.58;
  whiteFang.add(wfHilt);

  for (let d = 0; d < 5; d++) {
    const diamond = createBeveledKonohaBlockMesh(0.032, 0.068, 0.048, HANDLE_WRAP_MAT, p, {
      bevel: 0.004,
      noEdges: true,
    });
    diamond.position.x = -0.7 + d * 0.062;
    diamond.rotation.z = 0.45;
    whiteFang.add(diamond);
  }

  // Sculpted brass pommel + crimson silk tassel draping gracefully down
  const wfPommel = createBeveledKonohaBlockMesh(0.045, 0.068, 0.048, BRASS_GOLD_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  wfPommel.position.x = -0.78;
  whiteFang.add(wfPommel);

  const tasselCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.8, 0, 0),
    new THREE.Vector3(-0.88, -0.1, 0.02),
    new THREE.Vector3(-0.86, -0.24, 0.03),
  ]);
  whiteFang.add(
    makeKonohaMesh(new THREE.TubeGeometry(tasselCurve, 10, 0.012, 6, false), CRIMSON_LACQUER_MAT, p, {
      noEdges: true,
    }),
  );
  const tasselSkirt = makeKonohaMesh(
    new THREE.ConeGeometry(0.036, 0.11, 10),
    CRIMSON_LACQUER_MAT,
    p,
    { noEdges: true },
  );
  tasselSkirt.position.set(-0.86, -0.29, 0.03);
  whiteFang.add(tasselSkirt);

  // Rectangular notched brass tsuba guard
  const wfTsuba = createBeveledKonohaBlockMesh(0.026, 0.15, 0.11, BRASS_GOLD_MAT, p, {
    bevel: 0.006,
    noEdges: true,
  });
  wfTsuba.position.x = -0.38;
  whiteFang.add(wfTsuba);

  // Broad slightly curved White Fang tantō blade (ExtrudeGeometry)
  const wfShape = new THREE.Shape();
  wfShape.moveTo(0, -0.036);
  wfShape.quadraticCurveTo(0.55, -0.05, 0.96, -0.015);
  wfShape.quadraticCurveTo(1.08, 0.005, 1.14, 0.052);
  wfShape.quadraticCurveTo(0.62, 0.03, 0, 0.034);
  wfShape.closePath();
  const wfBladeGeo = new THREE.ExtrudeGeometry(wfShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  wfBladeGeo.translate(0, 0, -0.008);
  const wfBlade = makeKonohaMesh(wfBladeGeo, STEEL_BLADE_MAT, p, {
    subtleEdges: true,
    name: 'White_Fang_Steel_Blade',
  });
  wfBlade.position.x = -0.36;
  whiteFang.add(wfBlade);

  // Radiant White-Silver Hatake Chakra Aura sheathing the blade edge
  const wfAuraGeo = new THREE.ExtrudeGeometry(wfShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  wfAuraGeo.translate(0, 0, -0.013);
  const wfAura = makeKonohaMesh(wfAuraGeo, WHITE_CHAKRA_GLOW, p, {
    noEdges: true,
    name: 'White_Fang_Chakra_Aura',
  });
  wfAura.position.set(-0.35, -0.008, 0);
  wfAura.scale.set(1.02, 1.16, 1.0);
  whiteFang.add(wfAura);

  // Matching crimson-and-black lacquered tantō scabbard underneath
  const wfSaya = createBeveledKonohaBlockMesh(1.18, 0.078, 0.048, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.012,
    subtleEdges: true,
  });
  wfSaya.position.set(0.2, -0.17, 0);
  whiteFang.add(wfSaya);

  bladesGroup.add(whiteFang);

  // === LOWER TIER: Twin Double-Pronged Lightning Fangs (Kiba Dual Blades) ===
  const kibaLightningMeshes: THREE.Mesh[] = [];
  const buildKibaBlade = (y: number, z: number, flipX: number, name: string) => {
    const kg = new THREE.Group();
    kg.name = name;
    kg.position.set(0, y, z);
    kg.scale.x = flipX;

    // Wrapped navy hilt with brass guard ring & pommel spike
    const kHilt = createBeveledKonohaDrumMesh(0.028, 0.03, 0.42, NAVY_CLOTH_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    kHilt.rotation.z = Math.PI * 0.5;
    kHilt.position.x = -0.58;
    kg.add(kHilt);

    const kPommel = makeKonohaMesh(new THREE.TorusGeometry(0.036, 0.01, 8, 14), BRASS_GOLD_MAT, p, {
      noEdges: true,
    });
    kPommel.position.x = -0.82;
    kg.add(kPommel);

    const kGuard = createBeveledKonohaBlockMesh(0.032, 0.14, 0.06, DARK_IRON_MAT, p, {
      bevel: 0.006,
      noEdges: true,
    });
    kGuard.position.x = -0.36;
    kg.add(kGuard);

    // Double-pronged barbed Kiba steel blade (ExtrudeGeometry with forward tip prong + rear barb prong!)
    const kibaShape = new THREE.Shape();
    kibaShape.moveTo(0, -0.022);
    kibaShape.lineTo(0.28, -0.022);
    // Lower rear-facing barb prong
    kibaShape.lineTo(0.22, -0.105);
    kibaShape.lineTo(0.38, -0.022);
    kibaShape.lineTo(0.92, -0.02);
    kibaShape.lineTo(1.16, 0.0);
    // Upper forward-sweeping lightning fang barb prong
    kibaShape.lineTo(0.88, 0.022);
    kibaShape.lineTo(1.0, 0.11);
    kibaShape.lineTo(0.76, 0.024);
    kibaShape.lineTo(0, 0.024);
    kibaShape.closePath();

    const kibaGeo = new THREE.ExtrudeGeometry(kibaShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    kibaGeo.translate(0, 0, -0.007);
    const kBlade = makeKonohaMesh(kibaGeo, STEEL_BLADE_MAT, p, {
      subtleEdges: true,
    });
    kBlade.position.x = -0.34;
    kg.add(kBlade);

    // Crackling lightning arc dancing between the two barbed fangs
    const arcPts = [
      new THREE.Vector3(-0.22, 0.01, 0.02),
      new THREE.Vector3(0.02, -0.08, -0.03),
      new THREE.Vector3(0.3, 0.06, 0.04),
      new THREE.Vector3(0.56, 0.09, -0.03),
      new THREE.Vector3(0.8, 0.0, 0.02),
    ];
    const arc = createChakraLightningArc(
      arcPts,
      0.01,
      flipX > 0 ? CHIDORI_LIGHTNING_MAT : KIBA_GOLD_LIGHTNING_MAT,
      p,
      `${name}_Lightning_Arc`,
    );
    kg.add(arc);
    kibaLightningMeshes.push(arc);

    return kg;
  };

  bladesGroup.add(buildKibaBlade(0.68, 0.05, 1, 'Weapon_Kiba_Lightning_Fang_A'));
  bladesGroup.add(buildKibaBlade(0.46, 0.1, -1, 'Weapon_Kiba_Lightning_Fang_B'));

  addExplode(explodeLayers, bladesGroup, 0.5);
  root.add(bladesGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      const wfPulse = 1.0 + Math.sin(t * 4.5) * 0.08;
      wfAura.scale.set(1.02, 1.14 * wfPulse, wfPulse);
      kibaLightningMeshes.forEach((arc, idx) => {
        arc.scale.y = 0.85 + Math.sin(t * 12.0 + idx * 2.1) * 0.24;
      });
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [wfAura, ...kibaLightningMeshes],
    animatedHooks,
  };
}

/**
 * 22. Shinobi Ōdachi Greatsword, Companion Wakizashi & Forged Steel Sai Set
 */
function buildArsenalSamuraiOdachiAndWakizashiSet(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Arsenal_22_Shinobi_Odachi_Wakizashi_And_Sai_Set';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Three-tier master kenjutsu lacquer & timber display rack with velvet sai tray
  const base = createBeveledKonohaBlockMesh(1.92, 0.1, 0.78, OBSIDIAN_LACQUER_MAT, p, {
    bevel: 0.02,
    subtleEdges: true,
    name: 'Kenjutsu_Master_Rack_Base',
  });
  base.position.y = 0.05;
  root.add(base);

  const velvetTray = createBeveledKonohaBlockMesh(1.66, 0.026, 0.54, VELVET_CRIMSON_MAT, p, {
    bevel: 0.005,
    noEdges: true,
  });
  velvetTray.position.set(0, 0.105, 0.04);
  root.add(velvetTray);

  for (const sx of [-0.74, 0.74]) {
    const leg = createBeveledKonohaBlockMesh(0.11, 1.24, 0.34, p.woodTimber, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    leg.position.set(sx, 0.67, -0.06);
    root.add(leg);

    const brassBracket = createBeveledKonohaBlockMesh(0.16, 0.12, 0.44, BRASS_GOLD_MAT, p, {
      bevel: 0.012,
      noEdges: true,
    });
    brassBracket.position.set(sx, 0.13, -0.06);
    root.add(brassBracket);
  }

  const crossPlank = createBeveledKonohaBlockMesh(1.5, 0.18, 0.075, CRIMSON_LACQUER_MAT, p, {
    bevel: 0.012,
    subtleEdges: true,
  });
  crossPlank.position.set(0, 0.38, -0.06);
  root.add(crossPlank);

  const bladesGroup = new THREE.Group();
  bladesGroup.name = 'Weapon_Odachi_Wakizashi_And_Sai_Trio';

  // Helper: Authentic curved Japanese blade (Ōdachi or Wakizashi) with ExtrudeGeometry sori arc
  const buildCurvedJapaneseSword = (
    bladeLen: number,
    hiltLen: number,
    soriCurve: number,
    y: number,
    z: number,
    scabbardMat: THREE.Material,
    wrapMat: THREE.Material,
    name: string,
  ) => {
    const sg = new THREE.Group();
    sg.name = name;
    sg.position.set(0, y, z);

    const startX = -(hiltLen + bladeLen) * 0.46;

    // Hilt (tsuka) with diamond ito wraps, brass kashira pommel & pierced circular brass tsuba
    const hilt = createBeveledKonohaBlockMesh(hiltLen, 0.06, 0.044, wrapMat, p, {
      bevel: 0.01,
      noEdges: true,
    });
    hilt.position.x = startX + hiltLen * 0.5;
    sg.add(hilt);

    const wrapCount = Math.max(5, Math.round(hiltLen / 0.075));
    for (let w = 0; w < wrapCount; w++) {
      const band = createBeveledKonohaBlockMesh(0.034, 0.066, 0.05, OBSIDIAN_LACQUER_MAT, p, {
        bevel: 0.004,
        noEdges: true,
      });
      band.position.x = startX + 0.05 + w * ((hiltLen - 0.1) / Math.max(1, wrapCount - 1));
      band.rotation.z = 0.44;
      sg.add(band);
    }

    const kashira = createBeveledKonohaBlockMesh(0.044, 0.066, 0.05, BRASS_GOLD_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    kashira.position.x = startX;
    sg.add(kashira);

    const tsubaX = startX + hiltLen + 0.015;
    const tsubaOuter = makeKonohaMesh(
      new THREE.TorusGeometry(0.078, 0.016, 8, 18),
      BRASS_GOLD_MAT,
      p,
      { noEdges: true },
    );
    tsubaOuter.rotation.y = Math.PI * 0.5;
    tsubaOuter.position.x = tsubaX;
    sg.add(tsubaOuter);

    const tsubaCore = createBeveledKonohaDrumMesh(0.052, 0.052, 0.018, DARK_IRON_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    tsubaCore.rotation.z = Math.PI * 0.5;
    tsubaCore.position.x = tsubaX;
    sg.add(tsubaCore);

    const habaki = createBeveledKonohaBlockMesh(0.048, 0.056, 0.032, BRASS_GOLD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    habaki.position.x = tsubaX + 0.032;
    sg.add(habaki);

    // Sweeping curved sori blade via ExtrudeGeometry
    const bShape = new THREE.Shape();
    bShape.moveTo(0, -0.026);
    bShape.quadraticCurveTo(bladeLen * 0.52, -0.026 + soriCurve * 0.65, bladeLen - 0.1, soriCurve - 0.018);
    bShape.quadraticCurveTo(bladeLen - 0.02, soriCurve - 0.002, bladeLen, soriCurve + 0.028);
    bShape.quadraticCurveTo(bladeLen * 0.52, 0.026 + soriCurve * 0.65, 0, 0.028);
    bShape.closePath();

    const bGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    bGeo.translate(0, 0, -0.007);
    const bladeMesh = makeKonohaMesh(bGeo, STEEL_BLADE_MAT, p, { subtleEdges: true });
    bladeMesh.position.x = tsubaX + 0.045;
    sg.add(bladeMesh);

    // Matching gently curved lacquered scabbard (saya) resting right below
    const sayaShape = new THREE.Shape();
    sayaShape.moveTo(0, -0.036);
    sayaShape.quadraticCurveTo(bladeLen * 0.52, -0.036 + soriCurve * 0.65, bladeLen + 0.04, soriCurve - 0.032);
    sayaShape.lineTo(bladeLen + 0.04, soriCurve + 0.036);
    sayaShape.quadraticCurveTo(bladeLen * 0.52, 0.036 + soriCurve * 0.65, 0, 0.036);
    sayaShape.closePath();

    const sayaGeo = new THREE.ExtrudeGeometry(sayaShape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    sayaGeo.translate(0, 0, -0.019);
    const sayaMesh = makeKonohaMesh(sayaGeo, scabbardMat, p, { subtleEdges: true });
    sayaMesh.position.set(tsubaX + 0.02, -0.15, 0);
    sg.add(sayaMesh);

    const sageoTie = createBeveledKonohaBlockMesh(0.14, 0.084, 0.06, BRASS_GOLD_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    sageoTie.position.set(tsubaX + 0.24, -0.14 + soriCurve * 0.14, 0);
    sg.add(sageoTie);

    return sg;
  };

  // Top tier: Sweeping Ōdachi Greatsword (~2.02m total span, sweeping upward curve)
  bladesGroup.add(
    buildCurvedJapaneseSword(
      1.42,
      0.58,
      0.16,
      1.26,
      -0.06,
      CRIMSON_LACQUER_MAT,
      CRIMSON_LACQUER_MAT,
      'Weapon_Shinobi_Odachi_Greatsword',
    ),
  );

  // Middle tier: Companion Curved Wakizashi (~1.36m total span)
  bladesGroup.add(
    buildCurvedJapaneseSword(
      0.96,
      0.38,
      0.09,
      0.78,
      -0.02,
      OBSIDIAN_LACQUER_MAT,
      HANDLE_WRAP_MAT,
      'Weapon_Shinobi_Wakizashi',
    ),
  );

  // Bottom velvet tray: Matched Pair of Forged Steel Shinobi Sai (three-pronged defensive blades)
  const buildShinobiSai = (x: number, z: number, yaw: number, name: string) => {
    const sai = new THREE.Group();
    sai.name = name;
    sai.position.set(x, 0.15, z);
    sai.rotation.y = yaw;

    // Crimson cord-wrapped grip + brass pommel knob
    const grip = createBeveledKonohaDrumMesh(0.022, 0.024, 0.24, CRIMSON_LACQUER_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    grip.rotation.z = Math.PI * 0.5;
    grip.position.x = -0.24;
    sai.add(grip);

    const knob = makeKonohaMesh(new THREE.SphereGeometry(0.03, 10, 8), BRASS_GOLD_MAT, p, {
      noEdges: true,
    });
    knob.position.x = -0.37;
    sai.add(knob);

    // Central octagonal forged steel spike (monouchi)
    const centralSpike = makeKonohaMesh(
      new THREE.CylinderGeometry(0.005, 0.022, 0.56, 8),
      STEEL_BLADE_MAT,
      p,
      { subtleEdges: true },
    );
    centralSpike.rotation.z = -Math.PI * 0.5;
    centralSpike.position.x = 0.16;
    sai.add(centralSpike);

    // Swept twin curved yoku guard prongs on both sides of the central spike
    for (const sz of [-1, 1]) {
      const tineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.11, 0, 0),
        new THREE.Vector3(-0.08, 0, sz * 0.11),
        new THREE.Vector3(0.06, 0, sz * 0.125),
        new THREE.Vector3(0.18, 0, sz * 0.085),
      ]);
      const tine = makeKonohaMesh(
        new THREE.TubeGeometry(tineCurve, 12, 0.013, 8, false),
        STEEL_BLADE_MAT,
        p,
        { noEdges: true },
      );
      sai.add(tine);
    }

    return sai;
  };

  bladesGroup.add(buildShinobiSai(-0.34, 0.16, 0.16, 'Weapon_Shinobi_Sai_Left'));
  bladesGroup.add(buildShinobiSai(0.36, 0.16, Math.PI - 0.16, 'Weapon_Shinobi_Sai_Right'));

  addExplode(explodeLayers, bladesGroup, 0.5);
  root.add(bladesGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

export function buildShinobiWeaponOrPickupPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'arsenalKunaiSet':
      return buildArsenalKunaiSet(palettes);
    case 'arsenalShurikenSet':
      return buildArsenalShurikenSet(palettes);
    case 'arsenalFumaShuriken':
      return buildArsenalFumaShuriken(palettes);
    case 'arsenalExplosiveTagBundle':
      return buildArsenalExplosiveTagBundle(palettes);
    case 'arsenalSmokeFlashBombs':
      return buildArsenalSmokeFlashBombs(palettes);
    case 'arsenalChakraBlades':
      return buildArsenalChakraBlades(palettes);
    case 'arsenalTantoKatanaSet':
      return buildArsenalTantoKatanaSet(palettes);
    case 'arsenalPuppetGear':
      return buildArsenalPuppetGear(palettes);
    case 'arsenalWireSpoolKit':
      return buildArsenalWireSpoolKit(palettes);
    case 'arsenalHeadbandArmorGear':
      return buildArsenalHeadbandArmorGear(palettes);
    case 'arsenalSasukeKusanagiChokuto':
      return buildArsenalSasukeKusanagiChokuto(palettes);
    case 'arsenalKubikiribochoExecutionerBlade':
      return buildArsenalKubikiribochoExecutionerBlade(palettes);
    case 'arsenalWhiteFangAndKibaTwinBlades':
      return buildArsenalWhiteFangAndKibaTwinBlades(palettes);
    case 'arsenalSamuraiOdachiAndWakizashiSet':
      return buildArsenalSamuraiOdachiAndWakizashiSet(palettes);
    case 'arsenalChakraStaminaOrbs':
      return buildArsenalChakraStaminaOrbs(palettes);
    case 'arsenalScrollPickups':
      return buildArsenalScrollPickups(palettes);
    case 'arsenalRamenRations':
      return buildArsenalRamenRations(palettes);
    case 'arsenalCraftingHerbsOre':
      return buildArsenalCraftingHerbsOre(palettes);
    case 'arsenalRyoCoinPouches':
      return buildArsenalRyoCoinPouches(palettes);
    case 'arsenalTreasureChests':
      return buildArsenalTreasureChests(palettes);
    case 'arsenalVillageEmblems':
      return buildArsenalVillageEmblems(palettes);
    case 'arsenalSupplyDropCrate':
      return buildArsenalSupplyDropCrate(palettes);
    default:
      return null;
  }
}
