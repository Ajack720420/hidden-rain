import * as THREE from 'three';
import { NarutoPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createKonohaConicalRoof,
  createKonohaHipRoof,
  createKonohaLantern,
  createKonohaPortal,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import {
  buildAAABroadleafTree,
  buildAAACanyonJuniper,
  buildAAADatePalm,
  buildAAANiwakiPine,
  buildAAARock,
} from './narutoFoliageEngine';
import { createArsenalTexturedMaterial } from './buildShinobiWeaponsAndPickups';

export const CLAN_HQ_PIECE_IDS = [
  'konohaUchihaClanHQ',
  'konohaHyugaClanHQ',
  'konohaUzumakiClanHQ',
  'kumoYotsukiKillerBeeClanHQ',
  'sunaKazekagePuppetClanHQ',
  'kiriHozukiYukiClanHQ',
  'iwaKamizuruExplosionClanHQ',
  'ameFumaRainClanHQ',
] as const;

export type ClanHqPieceId = (typeof CLAN_HQ_PIECE_IDS)[number];

export function isClanHqPieceId(pieceId: NarutoPieceId): pieceId is ClanHqPieceId {
  return (CLAN_HQ_PIECE_IDS as readonly string[]).includes(pieceId);
}

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

// ============================================================================
// Shared Bespoke Clan PBR Materials & High-Resolution Procedural Clan Crests
// ============================================================================

const CLAN_GOLD_MAT = createArsenalTexturedMaterial(
  { color: 0xe3b84b, roughness: 0.25, metalness: 0.85 },
  'brushedBrass',
  0.012,
);

const CLAN_OBSIDIAN_MAT = createArsenalTexturedMaterial(
  { color: 0x1c2028, roughness: 0.26, metalness: 0.28 },
  'woodGrain',
  0.01,
);

const CLAN_CRIMSON_LACQUER_MAT = createArsenalTexturedMaterial(
  { color: 0xb52d27, roughness: 0.3, metalness: 0.16 },
  'woodGrain',
  0.01,
);

const CLAN_IVORY_PLASTER_MAT = createArsenalTexturedMaterial(
  { color: 0xf4eee0, roughness: 0.78, metalness: 0.03 },
  'plasterStucco',
  0.012,
);

const CLAN_WHITE_CLAY_MAT = createArsenalTexturedMaterial(
  { color: 0xf6f3ea, roughness: 0.56, metalness: 0.04 },
  'plasterStucco',
  0.01,
);

const CLAN_STEEL_BLADE_MAT = createArsenalTexturedMaterial(
  { color: 0xdbe3ea, roughness: 0.22, metalness: 0.88 },
  'steelHamon',
  0.012,
);

const CLAN_ROPE_MAT = createArsenalTexturedMaterial(
  { color: 0xd2b47c, roughness: 0.86, metalness: 0.02 },
  'tatamiWeave',
  0.016,
);

const CLAN_LIGHTNING_CYAN_GLOW = new THREE.MeshStandardMaterial({
  color: 0x4ae0ff,
  emissive: 0x0ea5e9,
  emissiveIntensity: 1.45,
  roughness: 0.16,
  metalness: 0.1,
});

const CLAN_GOLD_CHAKRA_GLOW = new THREE.MeshStandardMaterial({
  color: 0xffe478,
  emissive: 0xf59e0b,
  emissiveIntensity: 1.2,
  roughness: 0.18,
  metalness: 0.12,
});

const CLAN_CRIMSON_NEON_GLOW = new THREE.MeshStandardMaterial({
  color: 0xff5a52,
  emissive: 0xdc2626,
  emissiveIntensity: 1.35,
  roughness: 0.2,
  metalness: 0.1,
});

const CLAN_WATER_GLOW = new THREE.MeshStandardMaterial({
  color: 0x56c5e8,
  emissive: 0x0284c7,
  emissiveIntensity: 0.55,
  roughness: 0.18,
  metalness: 0.14,
});

type ClanCrestKey =
  | 'uchiha'
  | 'hyuga'
  | 'hyugaHakke'
  | 'uzumaki'
  | 'yotsukiKillerB'
  | 'sunaSabaku'
  | 'kiriHozuki'
  | 'iwaKamizuru'
  | 'ameFuma';

const cachedCrestMats = new Map<ClanCrestKey, THREE.MeshStandardMaterial>();

function drawClanCrestCanvas(key: ClanCrestKey): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  const size = 512;
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (key !== 'hyugaHakke') {
      ctx.scale(2, 2);
    }
    const drawSize = key === 'hyugaHakke' ? 512 : 256;
    const mid = drawSize * 0.5;
    if (key === 'uchiha') {
      // Iconic Uchiha Red-and-White Fan (Uchiwa) on glossy jet-black lacquer
      const grad = ctx.createRadialGradient(mid, mid - 24, 18, mid, mid, 128);
      grad.addColorStop(0, '#272c38');
      grad.addColorStop(1, '#12151c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#e3b84b';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(mid, mid, 114, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 190, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mid, mid, 102, 0, Math.PI * 2);
      ctx.stroke();

      // Top red semicircle of fan
      ctx.fillStyle = '#cf2e26';
      ctx.beginPath();
      ctx.arc(mid, 108, 70, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();

      // Bottom white semicircle + handle
      ctx.fillStyle = '#f6f3eb';
      ctx.beginPath();
      ctx.arc(mid, 108, 70, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(mid - 14, 172, 28, 48);

      // Subtle crisp dividing outline
      ctx.strokeStyle = '#181c24';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(mid, 108, 70, 0, Math.PI * 2);
      ctx.stroke();
    } else if (key === 'hyuga') {
      // Noble Hyūga Clan Flame-Sun Crest (styled curling flame & solar crescent)
      const grad = ctx.createRadialGradient(mid, mid - 20, 16, mid, mid, 128);
      grad.addColorStop(0, '#fcf7ea');
      grad.addColorStop(1, '#dfd2b5');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#3c4d66';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#d4a648';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(mid, mid, 96, 0, Math.PI * 2);
      ctx.stroke();

      // Iconic stylized Hyūga curling flame silhouette
      ctx.fillStyle = '#25324a';
      ctx.beginPath();
      ctx.arc(mid, 142, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5eedc';
      ctx.beginPath();
      ctx.arc(mid, 134, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#25324a';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mid - 50, 142);
      ctx.quadraticCurveTo(mid - 64, 72, mid - 12, 52);
      ctx.quadraticCurveTo(mid + 18, 42, mid + 6, 86);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mid + 50, 142);
      ctx.quadraticCurveTo(mid + 62, 82, mid + 26, 62);
      ctx.stroke();

      ctx.fillStyle = '#25324a';
      ctx.font = 'bold 34px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('日向', mid, 212);
    } else if (key === 'hyugaHakke') {
      // High-res Eight Trigrams (Hakke) 64-Palms Courtyard Stone Mandala
      const grad = ctx.createRadialGradient(mid, mid, 30, mid, mid, 256);
      grad.addColorStop(0, '#f3ecdc');
      grad.addColorStop(1, '#d4cab4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);

      // Outer slate circle & octagonal Bagua ring
      ctx.strokeStyle = '#323c48';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(mid, mid, 240, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(mid, mid, 218, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mid, mid, 132, 0, Math.PI * 2);
      ctx.stroke();

      // 8 radial sector dividers + 8 Trigram bar triads
      const trigrams = [
        [1, 1, 1],
        [0, 1, 1],
        [1, 0, 1],
        [0, 0, 1],
        [1, 1, 0],
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 0],
      ];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const spokeAng = ang + Math.PI / 8;
        ctx.strokeStyle = 'rgba(50,60,72,0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mid + Math.cos(spokeAng) * 132, mid + Math.sin(spokeAng) * 132);
        ctx.lineTo(mid + Math.cos(spokeAng) * 218, mid + Math.sin(spokeAng) * 218);
        ctx.stroke();

        // Draw trigram bars radially
        ctx.save();
        ctx.translate(mid, mid);
        ctx.rotate(ang);
        ctx.fillStyle = '#252f3d';
        trigrams[i].forEach((solid, row) => {
          const r = 152 + row * 19;
          if (solid) {
            ctx.fillRect(-30, -r, 60, 10);
          } else {
            ctx.fillRect(-30, -r, 24, 10);
            ctx.fillRect(6, -r, 24, 10);
          }
        });
        ctx.restore();
      }

      // Central Taiji Yin-Yang symbol
      ctx.fillStyle = '#27313f';
      ctx.beginPath();
      ctx.arc(mid, mid, 92, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.arc(mid, mid + 46, 46, Math.PI * 0.5, -Math.PI * 0.5, true);
      ctx.arc(mid, mid - 46, 46, Math.PI * 0.5, -Math.PI * 0.5, false);
      ctx.fill();

      ctx.fillStyle = '#f4eee0';
      ctx.beginPath();
      ctx.arc(mid, mid - 46, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#27313f';
      ctx.beginPath();
      ctx.arc(mid, mid + 46, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#27313f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(mid, mid, 92, 0, Math.PI * 2);
      ctx.stroke();
    } else if (key === 'uzumaki') {
      // Iconic Crimson Uzumaki Whirlpool Spiral Crest
      const grad = ctx.createRadialGradient(mid, mid - 18, 16, mid, mid, 128);
      grad.addColorStop(0, '#fffaf0');
      grad.addColorStop(1, '#e6d8bd');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#c2312a';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();

      // Classic Naruto Uzumaki crimson Archimedean spiral with hooked arrow tail
      ctx.strokeStyle = '#c2312a';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const t = i / 140;
        const angle = t * Math.PI * 5.2;
        const rad = t * 76;
        const x = mid + Math.cos(angle) * rad;
        const y = mid + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Outer seal accent ring
      ctx.strokeStyle = '#d9b14e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(mid, mid, 95, 0, Math.PI * 2);
      ctx.stroke();
    } else if (key === 'yotsukiKillerB') {
      // Yotsuki & Killer B Lightning-Bull Clan Crest (Iron 鉄 + golden lightning & cloud)
      const grad = ctx.createRadialGradient(mid, mid - 22, 16, mid, mid, 128);
      grad.addColorStop(0, '#2c4b75');
      grad.addColorStop(1, '#132338');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#e5be48';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mid, mid, 98, 0, Math.PI * 2);
      ctx.stroke();

      // Golden lightning bolt stripes left & right
      ctx.fillStyle = '#e5be48';
      ctx.beginPath();
      ctx.moveTo(56, 72);
      ctx.lineTo(84, 72);
      ctx.lineTo(68, 128);
      ctx.lineTo(90, 128);
      ctx.lineTo(56, 194);
      ctx.lineTo(66, 142);
      ctx.lineTo(48, 142);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(200, 72);
      ctx.lineTo(172, 72);
      ctx.lineTo(188, 128);
      ctx.lineTo(166, 128);
      ctx.lineTo(200, 194);
      ctx.lineTo(190, 142);
      ctx.lineTo(208, 142);
      ctx.closePath();
      ctx.fill();

      // Center bold Kanji 鉄 (Iron — Killer B's iconic emblem)
      ctx.fillStyle = '#f8f5ec';
      ctx.font = 'bold 104px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('鉄', mid, mid + 6);
    } else if (key === 'sunaSabaku') {
      // Kazekage & Puppet Clan Crest (Crimson 愛 Love kanji + golden sand gourd ring)
      const grad = ctx.createRadialGradient(mid, mid - 20, 16, mid, mid, 128);
      grad.addColorStop(0, '#ebd0a4');
      grad.addColorStop(1, '#bfa070');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#6c3b28';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#3f7d58';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(mid, mid, 92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#a82924';
      ctx.font = 'bold 118px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('愛', mid, mid + 8);
    } else if (key === 'kiriHozuki') {
      // Hōzuki & Seven Swordsmen Crest (Aqua water drop + crossed silver blades)
      const grad = ctx.createRadialGradient(mid, mid - 20, 16, mid, mid, 128);
      grad.addColorStop(0, '#334f6b');
      grad.addColorStop(1, '#182738');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#8ccbe8';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 245, 255, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mid, mid, 98, 0, Math.PI * 2);
      ctx.stroke();

      // Crossed silver blades behind droplet
      ctx.strokeStyle = '#d9e3ec';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.lineTo(192, 192);
      ctx.moveTo(192, 64);
      ctx.lineTo(64, 192);
      ctx.stroke();

      // Glowing water droplet core
      ctx.fillStyle = '#5ac8f0';
      ctx.beginPath();
      ctx.moveTo(mid, 54);
      ctx.bezierCurveTo(mid + 58, 128, mid + 46, 194, mid, 194);
      ctx.bezierCurveTo(mid - 46, 194, mid - 58, 128, mid, 54);
      ctx.fill();
    } else if (key === 'iwaKamizuru') {
      // Kamizuru & Explosion Corps Clan Crest (Stacked Iwa boulders + 爆 kanji)
      const grad = ctx.createRadialGradient(mid, mid - 20, 16, mid, mid, 128);
      grad.addColorStop(0, '#663c32');
      grad.addColorStop(1, '#361e18');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#d99842';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e5b048';
      ctx.beginPath();
      ctx.arc(mid, mid, 84, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#381e18';
      ctx.font = 'bold 104px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('爆', mid, mid + 8);
    } else if (key === 'ameFuma') {
      // Fūma & Rain-Guard Clan Crest (4 vertical rain bars + glowing cyan/crimson rim)
      const grad = ctx.createRadialGradient(mid, mid - 20, 16, mid, mid, 128);
      grad.addColorStop(0, '#273545');
      grad.addColorStop(1, '#111820');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, drawSize, drawSize);
      ctx.strokeStyle = '#4ad2f5';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(mid, mid, 112, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#d93d38';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(mid, mid, 94, 0, Math.PI * 2);
      ctx.stroke();

      // Four iconic Amegakure vertical rain bars
      ctx.fillStyle = '#e6f4fa';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(72 + i * 32, 62, 16, 132);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function getClanCrestMat(key: ClanCrestKey): THREE.MeshStandardMaterial {
  const existing = cachedCrestMats.get(key);
  if (existing) return existing;
  const fallbackHex: Record<ClanCrestKey, number> = {
    uchiha: 0xc83028,
    hyuga: 0xf5eedc,
    hyugaHakke: 0xe7dfcc,
    uzumaki: 0xc2312a,
    yotsukiKillerB: 0x1f3654,
    sunaSabaku: 0xd8b786,
    kiriHozuki: 0x25394d,
    iwaKamizuru: 0x4c2d26,
    ameFuma: 0x1b242e,
  };
  const mat = createArsenalTexturedMaterial(
    {
      color: typeof document !== 'undefined' ? 0xffffff : fallbackHex[key],
      roughness: key === 'hyugaHakke' ? 0.8 : 0.34,
      metalness: key === 'hyugaHakke' ? 0.04 : 0.18,
    },
    key === 'hyugaHakke' ? 'stoneDungeon' : 'woodGrain',
    0.008,
  );
  if (typeof document !== 'undefined') {
    mat.map = drawClanCrestCanvas(key);
    mat.needsUpdate = true;
  }
  cachedCrestMats.set(key, mat);
  return mat;
}

/**
 * Helper: Upright double-sided circular Clan Crest Medallion with brass bezel so crest art
 * renders crystal-clear and right-side-up on both front & rear faces.
 */
function createClanCrestMedallion(
  radius: number,
  depth: number,
  key: ClanCrestKey,
  palettes: NarutoStudioPalettes,
  bezelMat: THREE.Material = CLAN_GOLD_MAT,
  name = 'Clan_Crest_Medallion',
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = name;

  const housing = createBeveledKonohaDrumMesh(radius * 1.08, radius * 1.08, depth, bezelMat, p, {
    radialSegments: 24,
    noEdges: true,
  });
  housing.rotation.x = Math.PI * 0.5;
  g.add(housing);

  const crestMat = getClanCrestMat(key);
  for (const sz of [-1, 1]) {
    const disc = makeKonohaMesh(new THREE.CircleGeometry(radius, 24), crestMat, p, {
      noEdges: true,
    });
    disc.position.z = sz * (depth * 0.5 + 0.012);
    if (sz < 0) disc.rotation.y = Math.PI;
    g.add(disc);
  }
  return g;
}

/**
 * Helper: Open-spindle traditional or industrial balustrade railing with top/bottom rails,
 * spaced vertical balusters, and optional brass giboshi corner finials.
 */
function addOpenBalustrade(
  parent: THREE.Object3D,
  opts: {
    length: number;
    height: number;
    x: number;
    y: number;
    z: number;
    alongZ?: boolean;
    postCount?: number;
    railMat: THREE.Material;
    postMat: THREE.Material;
    capMat?: THREE.Material;
    palettes: NarutoStudioPalettes;
  },
): void {
  const p = opts.palettes.konoha;
  const g = new THREE.Group();
  g.position.set(opts.x, opts.y, opts.z);
  if (opts.alongZ) g.rotation.y = Math.PI * 0.5;

  const topRail = createBeveledKonohaBlockMesh(opts.length, 0.11, 0.12, opts.railMat, p, {
    bevel: 0.015,
    noEdges: true,
  });
  topRail.position.y = opts.height - 0.055;
  g.add(topRail);

  const midRail = createBeveledKonohaBlockMesh(opts.length - 0.08, 0.075, 0.08, opts.railMat, p, {
    bevel: 0.01,
    noEdges: true,
  });
  midRail.position.y = opts.height * 0.44;
  g.add(midRail);

  const botRail = createBeveledKonohaBlockMesh(opts.length - 0.06, 0.08, 0.1, opts.postMat, p, {
    bevel: 0.01,
    noEdges: true,
  });
  botRail.position.y = 0.04;
  g.add(botRail);

  const posts = Math.max(3, opts.postCount ?? Math.round(opts.length / 0.72) + 1);
  for (let i = 0; i < posts; i++) {
    const t = posts === 1 ? 0 : i / (posts - 1) - 0.5;
    const px = t * (opts.length - 0.14);
    const isEnd = i === 0 || i === posts - 1;
    const postW = isEnd ? 0.12 : 0.075;
    const post = createBeveledKonohaBlockMesh(postW, opts.height, postW, opts.postMat, p, {
      bevel: 0.01,
      noEdges: true,
    });
    post.position.set(px, opts.height * 0.5, 0);
    g.add(post);

    if (isEnd && opts.capMat) {
      const cap = makeKonohaMesh(new THREE.SphereGeometry(0.095, 10, 8), opts.capMat, p, {
        noEdges: true,
      });
      cap.position.set(px, opts.height + 0.06, 0);
      g.add(cap);
    }
  }
  parent.add(g);
}

/**
 * Helper: Sculpted traditional eave bracket corbels (tokyō) beneath sweeping eaves.
 */
function addEaveBrackets(
  parent: THREE.Object3D,
  spanX: number,
  count: number,
  y: number,
  z: number,
  mat: THREE.Material,
  palettes: NarutoStudioPalettes,
): void {
  const p = palettes.konoha;
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1) - 0.5;
    const bx = t * spanX;
    const corbel = createBeveledKonohaBlockMesh(0.16, 0.24, 0.42, mat, p, {
      bevel: 0.015,
      noEdges: true,
    });
    corbel.position.set(bx, y, z);
    parent.add(corbel);
  }
}

/**
 * Helper: Recessed framed architectural window with sill, top lintel & lattice mullion crossbars.
 */
function addFramedWindow(
  parent: THREE.Object3D,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  paneMat: THREE.Material,
  frameMat: THREE.Material,
  palettes: NarutoStudioPalettes,
  rotY = 0,
): void {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (rotY !== 0) g.rotation.y = rotY;

  const pane = createBeveledKonohaBlockMesh(w, h, 0.12, paneMat, p, {
    bevel: 0.012,
    noEdges: true,
  });
  g.add(pane);

  const sill = createBeveledKonohaBlockMesh(w + 0.22, 0.11, 0.26, frameMat, p, {
    bevel: 0.015,
    noEdges: true,
  });
  sill.position.set(0, -h * 0.5 - 0.03, 0.04);
  g.add(sill);

  const lintel = createBeveledKonohaBlockMesh(w + 0.26, 0.12, 0.28, frameMat, p, {
    bevel: 0.015,
    noEdges: true,
  });
  lintel.position.set(0, h * 0.5 + 0.03, 0.05);
  g.add(lintel);

  for (const sx of [-w * 0.5 - 0.04, 0, w * 0.5 + 0.04]) {
    const jamb = createBeveledKonohaBlockMesh(sx === 0 ? 0.06 : 0.09, h + 0.08, 0.18, frameMat, p, {
      bevel: 0.008,
      noEdges: true,
    });
    jamb.position.set(sx, 0, 0.03);
    g.add(jamb);
  }

  const crossbar = createBeveledKonohaBlockMesh(w, 0.06, 0.16, frameMat, p, {
    bevel: 0.008,
    noEdges: true,
  });
  crossbar.position.set(0, 0.04, 0.03);
  g.add(crossbar);

  parent.add(g);
}

// ============================================================================
// 1. HIDDEN LEAF — UCHIHA CLAN HEADQUARTERS & MILITARY POLICE COMPOUND
// ============================================================================
function buildKonohaUchihaClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_39_Uchiha_Clan_HQ_Compound';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Grounded stone terrace plinth (11.6m x 11.6m inside 2x2 12m cell)
  const foundation = new THREE.Group();
  foundation.name = 'Uchiha_Compound_Foundation';

  const plinth = createBeveledKonohaBlockMesh(11.6, 0.52, 11.6, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  plinth.position.y = 0.26;
  foundation.add(plinth);

  const courtyardSlab = createBeveledKonohaBlockMesh(10.8, 0.14, 10.8, p.cobbleStreet, p, {
    bevel: 0.03,
    noEdges: true,
  });
  courtyardSlab.position.y = 0.56;
  foundation.add(courtyardSlab);

  // Entry stone stair leading up to the Uchiha Main Gate + flanking guardian stone plinths
  for (let s = 0; s < 3; s++) {
    const step = createBeveledKonohaBlockMesh(3.4 - s * 0.18, 0.18, 0.55, p.stoneLight, p, {
      bevel: 0.02,
      noEdges: true,
    });
    step.position.set(0, 0.09 + s * 0.17, 5.42 - s * 0.34);
    foundation.add(step);
  }

  // Flagstone walkway slabs leading straight from the Uchiha gate into the main manor
  for (let i = 0; i < 4; i++) {
    const paver = createBeveledKonohaBlockMesh(2.05, 0.06, 0.72, p.stoneLight, p, {
      bevel: 0.015,
      noEdges: true,
    });
    paver.position.set(0, 0.65, 4.15 - i * 0.92);
    foundation.add(paver);
  }

  // Iconic Uchiha Kunai & Shuriken Training Target Post on left courtyard
  const targetPost = createBeveledKonohaDrumMesh(0.11, 0.13, 1.85, p.woodTimber, p, {
    radialSegments: 10,
    noEdges: true,
  });
  targetPost.position.set(-3.75, 1.52, 1.05);
  foundation.add(targetPost);

  const targetBoard = createBeveledKonohaDrumMesh(0.46, 0.46, 0.12, CLAN_IVORY_PLASTER_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  targetBoard.rotation.x = Math.PI * 0.5;
  targetBoard.position.set(-3.75, 2.05, 1.15);
  foundation.add(targetBoard);

  const targetBullseye = createBeveledKonohaDrumMesh(0.24, 0.24, 0.14, CLAN_CRIMSON_LACQUER_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  targetBullseye.rotation.x = Math.PI * 0.5;
  targetBullseye.position.set(-3.75, 2.05, 1.16);
  foundation.add(targetBullseye);

  // Embedded steel kunai stuck into the bullseye
  const stuckKunai = createBeveledKonohaDrumMesh(0.025, 0.045, 0.34, CLAN_STEEL_BLADE_MAT, p, {
    radialSegments: 6,
    noEdges: true,
  });
  stuckKunai.rotation.x = Math.PI * 0.46;
  stuckKunai.position.set(-3.72, 2.06, 1.32);
  foundation.add(stuckKunai);

  // Ancient Uchiha Naka Shrine Stone Tablet (Stele) on stepped obsidian plinth inside courtyard
  const stelePlinth = createBeveledKonohaBlockMesh(1.18, 0.36, 0.82, p.stoneDark, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  stelePlinth.position.set(-2.35, 0.8, 1.25);
  foundation.add(stelePlinth);

  const steleStone = createBeveledKonohaBlockMesh(0.84, 1.48, 0.28, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  steleStone.position.set(-2.35, 1.68, 1.25);
  foundation.add(steleStone);

  const steleGlyph = createBeveledKonohaBlockMesh(0.56, 0.92, 0.06, CLAN_CRIMSON_NEON_GLOW, p, {
    bevel: 0.008,
    noEdges: true,
  });
  steleGlyph.position.set(-2.35, 1.72, 1.39);
  foundation.add(steleGlyph);

  root.add(foundation);

  // Perimeter namako-style white-and-obsidian compound walls with pilasters & tiled coping
  const wallGroup = new THREE.Group();
  wallGroup.name = 'Uchiha_Compound_Walls_And_Gate';

  const addCompoundWall = (w: number, d: number, x: number, z: number) => {
    const baseWall = createBeveledKonohaBlockMesh(w, 0.9, d, p.stoneDark, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    baseWall.position.set(x, 0.98, z);
    wallGroup.add(baseWall);

    const plasterWall = createBeveledKonohaBlockMesh(w * 0.98, 1.55, d * 0.96, CLAN_IVORY_PLASTER_MAT, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    plasterWall.position.set(x, 2.18, z);
    wallGroup.add(plasterWall);

    // Horizontal dark timber wall-trim stringer + corner/mid pilasters
    const isZWall = d > w;
    const trim = createBeveledKonohaBlockMesh(w + 0.04, 0.1, d + 0.04, CLAN_OBSIDIAN_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    trim.position.set(x, 1.44, z);
    wallGroup.add(trim);

    const span = isZWall ? d : w;
    const pilCount = Math.max(2, Math.round(span / 3.4) + 1);
    for (let i = 0; i < pilCount; i++) {
      const offset = (i / (pilCount - 1) - 0.5) * (span - 0.5);
      const pil = createBeveledKonohaBlockMesh(
        isZWall ? w + 0.12 : 0.24,
        2.45,
        isZWall ? 0.24 : d + 0.12,
        CLAN_OBSIDIAN_MAT,
        p,
        { bevel: 0.015, noEdges: true },
      );
      pil.position.set(isZWall ? x : x + offset, 1.76, isZWall ? z + offset : z);
      wallGroup.add(pil);
    }

    const tileCap = createBeveledKonohaBlockMesh(w + 0.28, 0.28, d + 0.34, p.slateRoof, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    tileCap.position.set(x, 3.06, z);
    wallGroup.add(tileCap);
  };

  // Left, right, rear, and split front walls flanking the grand gate
  addCompoundWall(0.55, 10.6, -5.32, 0);
  addCompoundWall(0.55, 10.6, 5.32, 0);
  addCompoundWall(11.1, 0.55, 0, -5.32);
  addCompoundWall(3.55, 0.55, -3.55, 5.05);
  addCompoundWall(3.55, 0.55, 3.55, 5.05);

  // Grand Uchiha Clan Torii-Style Entrance Gate with twin stone piers & giant Uchiha Fan Crest
  for (const sx of [-1.75, 1.75]) {
    const pillarBase = createBeveledKonohaBlockMesh(0.96, 0.65, 1.0, p.stoneDark, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    pillarBase.position.set(sx, 0.85, 5.02);
    wallGroup.add(pillarBase);

    const gatePillar = createBeveledKonohaBlockMesh(0.76, 4.1, 0.82, CLAN_OBSIDIAN_MAT, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    gatePillar.position.set(sx, 2.55, 5.02);
    wallGroup.add(gatePillar);

    const brassCollar = createBeveledKonohaBlockMesh(0.84, 0.16, 0.9, CLAN_GOLD_MAT, p, {
      bevel: 0.02,
      noEdges: true,
    });
    brassCollar.position.set(sx, 4.18, 5.02);
    wallGroup.add(brassCollar);

    const pillarLantern = createKonohaLantern(p, 0.85);
    pillarLantern.position.set(sx, 4.55, 5.02);
    wallGroup.add(pillarLantern);

    // Tall crimson Uchiha Military Police banners with gold crossbars flanking the approach
    const pole = createBeveledKonohaDrumMesh(0.06, 0.07, 4.4, CLAN_OBSIDIAN_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    pole.position.set(sx * 1.48, 2.75, 4.45);
    wallGroup.add(pole);

    const bannerBar = createBeveledKonohaBlockMesh(0.78, 0.08, 0.08, CLAN_GOLD_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    bannerBar.position.set(sx * 1.48, 4.62, 4.55);
    wallGroup.add(bannerBar);

    const banner = createBeveledKonohaBlockMesh(0.68, 2.3, 0.05, CLAN_CRIMSON_LACQUER_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    banner.position.set(sx * 1.48, 3.45, 4.55);
    wallGroup.add(banner);
  }

  const gateLint = createBeveledKonohaBlockMesh(4.5, 0.42, 0.96, CLAN_CRIMSON_LACQUER_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  gateLint.position.set(0, 4.45, 5.02);
  wallGroup.add(gateLint);

  // Split crimson Military Police gate noren hanging cleanly beneath the gate lintel
  for (const nx of [-0.72, 0, 0.72]) {
    const norenCloth = createBeveledKonohaBlockMesh(0.62, 0.72, 0.06, CLAN_CRIMSON_LACQUER_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    norenCloth.position.set(nx, 3.88, 5.02);
    wallGroup.add(norenCloth);
  }

  const gateRoof = createKonohaHipRoof(p, 4.9, 1.85, 1.25, p.slateRoof, 'Uchiha_Gate_Roof');
  gateRoof.position.set(0, 4.65, 5.02);
  wallGroup.add(gateRoof);

  // Mounted clear of the gate roof slope on an obsidian crest plinth so full golden rim shows!
  const gateCrestMount = createBeveledKonohaBlockMesh(0.42, 0.65, 0.56, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  gateCrestMount.position.set(0, 5.35, 5.38);
  wallGroup.add(gateCrestMount);

  const gateCrest = createClanCrestMedallion(0.76, 0.22, 'uchiha', palettes, CLAN_GOLD_MAT, 'Uchiha_Gate_Crest');
  gateCrest.position.set(0, 5.62, 5.68);
  wallGroup.add(gateCrest);

  addExplode(explodeLayers, wallGroup, 0.8);
  root.add(wallGroup);

  // Main Aristocratic Two-Story Uchiha Clan Manor Hall (rear half of compound)
  const mainHall = new THREE.Group();
  mainHall.name = 'Uchiha_Main_Manor_Hall';

  // Ground Floor Council Wing + dark-timber half-frame pillars & warm framed shōji
  const gFloor = createBeveledKonohaBlockMesh(8.4, 3.55, 5.2, CLAN_IVORY_PLASTER_MAT, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  gFloor.position.set(0, 2.38, -1.75);
  mainHall.add(gFloor);

  // Dark obsidian structural corner pilasters & wainscot dado band
  const dadoBand = createBeveledKonohaBlockMesh(8.56, 1.1, 5.36, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  dadoBand.position.set(0, 1.12, -1.75);
  mainHall.add(dadoBand);

  for (const px of [-4.12, -1.9, 1.9, 4.12]) {
    const col = createBeveledKonohaBlockMesh(0.32, 3.62, 0.34, CLAN_OBSIDIAN_MAT, p, {
      bevel: 0.02,
      noEdges: true,
    });
    col.position.set(px, 2.38, 0.86);
    mainHall.add(col);
  }

  // Grand double recessed portal door + framed flanking shōji windows
  const mainDoor = createKonohaPortal(p, 2.1, 2.55, 0.32, 'Uchiha_Main_Door');
  mainDoor.position.set(0, 0.63, 0.92);
  mainHall.add(mainDoor);

  for (const wx of [-3.0, 3.0]) {
    addFramedWindow(mainHall, 1.42, 1.62, wx, 2.58, 0.88, p.shojiWindow, CLAN_OBSIDIAN_MAT, palettes);
  }

  // First-floor sweeping slate skirt roof overhang + dark eave bracket corbels
  addEaveBrackets(mainHall, 7.6, 6, 4.02, 0.95, CLAN_OBSIDIAN_MAT, palettes);
  const lowerRoof = createKonohaHipRoof(p, 9.6, 6.4, 1.55, p.slateRoof, 'Uchiha_Lower_Skirt_Roof');
  lowerRoof.position.set(0, 4.1, -1.75);
  mainHall.add(lowerRoof);

  // Second-Story Clan Leader Council Pavilion & Open-Spindle Crimson Balcony
  const upperHall = createBeveledKonohaBlockMesh(6.2, 3.05, 4.2, CLAN_IVORY_PLASTER_MAT, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  upperHall.position.set(0, 6.75, -1.85);
  mainHall.add(upperHall);

  // Structural obsidian half-timber corner columns & horizontal nageshi tie beams on upper tier
  for (const cx of [-3.05, 3.05]) {
    for (const cz of [-3.9, 0.22]) {
      const uCol = createBeveledKonohaBlockMesh(0.28, 3.1, 0.28, CLAN_OBSIDIAN_MAT, p, {
        bevel: 0.02,
        noEdges: true,
      });
      uCol.position.set(cx, 6.75, cz);
      mainHall.add(uCol);
    }
  }
  for (const ty of [5.52, 8.05]) {
    const tieBeam = createBeveledKonohaBlockMesh(6.42, 0.18, 4.42, CLAN_OBSIDIAN_MAT, p, {
      bevel: 0.02,
      noEdges: true,
    });
    tieBeam.position.set(0, ty, -1.85);
    mainHall.add(tieBeam);
  }

  const balconyDeck = createBeveledKonohaBlockMesh(6.9, 0.24, 1.32, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  balconyDeck.position.set(0, 5.4, 0.68);
  mainHall.add(balconyDeck);

  // Authentic open-spindle crimson lacquer balcony balustrade with gold giboshi finials
  addOpenBalustrade(mainHall, {
    length: 6.76,
    height: 0.86,
    x: 0,
    y: 5.52,
    z: 1.24,
    postCount: 11,
    railMat: CLAN_CRIMSON_LACQUER_MAT,
    postMat: CLAN_OBSIDIAN_MAT,
    capMat: CLAN_GOLD_MAT,
    palettes,
  });
  for (const sx of [-3.34, 3.34]) {
    addOpenBalustrade(mainHall, {
      length: 1.05,
      height: 0.86,
      x: sx,
      y: 5.52,
      z: 0.72,
      alongZ: true,
      postCount: 3,
      railMat: CLAN_CRIMSON_LACQUER_MAT,
      postMat: CLAN_OBSIDIAN_MAT,
      palettes,
    });
  }

  for (const ux of [-1.82, 0, 1.82]) {
    addFramedWindow(mainHall, 1.26, 1.44, ux, 6.9, 0.28, p.shojiWindow, CLAN_OBSIDIAN_MAT, palettes);
  }
  // 360° Side & Rear shōji lattice windows + structural mullions on upper council pavilion
  for (const side of [-1, 1]) {
    addFramedWindow(
      mainHall,
      1.65,
      1.42,
      side * 3.12,
      6.9,
      -1.85,
      p.shojiWindow,
      CLAN_OBSIDIAN_MAT,
      palettes,
      side * Math.PI * 0.5,
    );
    addFramedWindow(
      mainHall,
      1.75,
      1.55,
      side * 4.22,
      2.58,
      -1.75,
      p.shojiWindow,
      CLAN_OBSIDIAN_MAT,
      palettes,
      side * Math.PI * 0.5,
    );
  }
  for (const rx of [-1.6, 1.6]) {
    addFramedWindow(mainHall, 1.4, 1.42, rx, 6.9, -3.96, p.shojiWindow, CLAN_OBSIDIAN_MAT, palettes, Math.PI);
  }

  // Ornate crimson & gold karahafu entrance brow beam crowning the main manor door
  const doorCanopy = createBeveledKonohaBlockMesh(2.85, 0.24, 0.85, CLAN_CRIMSON_LACQUER_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  doorCanopy.position.set(0, 3.36, 1.18);
  doorCanopy.rotation.x = 0.14;
  mainHall.add(doorCanopy);

  const doorGoldTrim = createBeveledKonohaBlockMesh(2.96, 0.1, 0.9, CLAN_GOLD_MAT, p, {
    bevel: 0.015,
    noEdges: true,
  });
  doorGoldTrim.position.set(0, 3.48, 1.2);
  doorGoldTrim.rotation.x = 0.14;
  mainHall.add(doorGoldTrim);

  // Side Naka Shrine Ancestral Wing attached on right flank
  const shrineWing = createBeveledKonohaBlockMesh(2.2, 2.8, 3.2, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  shrineWing.position.set(3.85, 2.0, 2.15);
  mainHall.add(shrineWing);

  // Crimson gold-trimmed ancestral frieze on Naka Shrine wing + side shōji
  const shrineTrim = createBeveledKonohaBlockMesh(2.34, 0.18, 3.34, CLAN_CRIMSON_LACQUER_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  shrineTrim.position.set(3.85, 3.22, 2.15);
  mainHall.add(shrineTrim);

  addFramedWindow(
    mainHall,
    1.25,
    1.18,
    2.74,
    2.1,
    2.15,
    p.shojiWindow,
    CLAN_CRIMSON_LACQUER_MAT,
    palettes,
    -Math.PI * 0.5,
  );

  const shrineRoof = createKonohaHipRoof(p, 2.8, 3.8, 1.15, p.slateRoof, 'Uchiha_Naka_Wing_Roof');
  shrineRoof.position.set(3.85, 3.38, 2.15);
  mainHall.add(shrineRoof);

  addExplode(explodeLayers, mainHall, 1.8);
  root.add(mainHall);

  // Monumental Crown Roof + Eave Corbels + Hero Uchiha Clan Crest Plaque on upper gable
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Uchiha_Main_Crown_Roof';

  addEaveBrackets(roofGroup, 5.6, 5, 8.18, 0.35, CLAN_OBSIDIAN_MAT, palettes);
  const crownRoof = createKonohaHipRoof(p, 7.8, 5.6, 2.75, p.slateRoof, 'Uchiha_Grand_Roof');
  crownRoof.position.set(0, 8.22, -1.85);
  roofGroup.add(crownRoof);

  // Golden roof ridge ornaments (shachihoko-style end-finials)
  for (const fx of [-1.1, 1.1]) {
    const finial = createBeveledKonohaDrumMesh(0.11, 0.16, 0.42, CLAN_GOLD_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    finial.position.set(fx, 11.12, -1.85);
    roofGroup.add(finial);
  }

  const heroCrest = createClanCrestMedallion(1.05, 0.26, 'uchiha', palettes, CLAN_GOLD_MAT, 'Uchiha_Hero_Roof_Crest');
  heroCrest.position.set(0, 9.6, 0.72);
  roofGroup.add(heroCrest);

  addExplode(explodeLayers, roofGroup, 3.2);
  root.add(roofGroup);

  // Courtyard Bonsai Pine & Stone Lanterns
  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 1.05, seed: 31 });
  pine.position.set(-3.45, 0.62, 2.65);
  root.add(pine);

  for (const lx of [-2.2, 2.2]) {
    const lantern = createKonohaLantern(p, 0.95);
    lantern.position.set(lx, 0.62, 2.35);
    root.add(lantern);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// 2. HIDDEN LEAF — HYŪGA CLAN MAIN HOUSE ESTATE & GENTLE FIST DOJO
// ============================================================================
function buildKonohaHyugaClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_40_Hyuga_Clan_HQ_Estate';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Grounded stone & warm wood estate plinth
  const baseGroup = new THREE.Group();
  baseGroup.name = 'Hyuga_Estate_Foundation';

  const plinth = createBeveledKonohaBlockMesh(11.6, 0.48, 11.6, p.stoneLight, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  plinth.position.y = 0.24;
  baseGroup.add(plinth);

  const gravelYard = createBeveledKonohaBlockMesh(10.8, 0.12, 10.8, p.cobbleStreet, p, {
    bevel: 0.02,
    noEdges: true,
  });
  gravelYard.position.y = 0.52;
  baseGroup.add(gravelYard);

  // Centerpiece Eight Trigrams (Hakke) Sixty-Four Palms Courtyard Training Circle inlaid in stone!
  const hakkeBorder = createBeveledKonohaDrumMesh(2.55, 2.55, 0.12, p.stoneDark, p, {
    radialSegments: 32,
    noEdges: true,
    name: 'Hyuga_Hakke_Dojo_Border',
  });
  hakkeBorder.position.set(-0.4, 0.58, 1.95);
  baseGroup.add(hakkeBorder);

  const hakkeDisc = makeKonohaMesh(
    new THREE.CircleGeometry(2.38, 32),
    getClanCrestMat('hyugaHakke'),
    p,
    { noEdges: true, name: 'Hyuga_Hakke_64Palms_Mandala' },
  );
  hakkeDisc.rotation.x = -Math.PI * 0.5;
  hakkeDisc.position.set(-0.4, 0.655, 1.95);
  baseGroup.add(hakkeDisc);

  // Wooden Gentle-Fist training posts (makiwara) on stone plinths flanking the Eight Trigrams ring
  const mx = -3.35;
  for (const mz of [1.2, 2.7]) {
    const mBase = createBeveledKonohaBlockMesh(0.46, 0.24, 0.46, p.stoneDark, p, {
      bevel: 0.02,
      noEdges: true,
    });
    mBase.position.set(mx, 0.68, mz);
    baseGroup.add(mBase);

    const post = createBeveledKonohaDrumMesh(0.14, 0.16, 1.95, p.woodTimber, p, {
      radialSegments: 12,
      noEdges: true,
    });
    post.position.set(mx, 1.55, mz);
    baseGroup.add(post);

    const ropeWrap = createBeveledKonohaDrumMesh(0.175, 0.175, 0.62, CLAN_ROPE_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    ropeWrap.position.set(mx, 1.92, mz);
    baseGroup.add(ropeWrap);
  }

  // Tranquil Tsukubai Stone Water Basin & Bamboo Shishi-Odoshi fountain beside the sakura tree
  const basinOuter = createBeveledKonohaDrumMesh(0.62, 0.68, 0.56, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  basinOuter.position.set(-2.35, 0.84, 3.85);
  baseGroup.add(basinOuter);

  const basinWater = createBeveledKonohaDrumMesh(0.46, 0.46, 0.08, CLAN_WATER_GLOW, p, {
    radialSegments: 14,
    noEdges: true,
  });
  basinWater.position.set(-2.35, 1.12, 3.85);
  baseGroup.add(basinWater);

  const bambooPipe = createBeveledKonohaDrumMesh(0.055, 0.055, 0.92, p.greenRoof, p, {
    radialSegments: 8,
    noEdges: true,
  });
  bambooPipe.rotation.z = -0.58;
  bambooPipe.position.set(-2.72, 1.24, 3.85);
  baseGroup.add(bambooPipe);

  const bambooStand = createBeveledKonohaDrumMesh(0.07, 0.08, 0.78, p.woodTimber, p, {
    radialSegments: 8,
    noEdges: true,
  });
  bambooStand.position.set(-2.95, 0.92, 3.85);
  baseGroup.add(bambooStand);

  // Curved tobi-ishi garden stepping stones & entry steps from gate to Eight Trigrams ring
  for (let i = 0; i < 3; i++) {
    const entryStep = createBeveledKonohaBlockMesh(3.0 - i * 0.14, 0.16, 0.48, p.stoneLight, p, {
      bevel: 0.02,
      noEdges: true,
    });
    entryStep.position.set(0, 0.08 + i * 0.15, 5.45 - i * 0.32);
    baseGroup.add(entryStep);
  }
  for (const [sx, sz] of [
    [-0.1, 4.55],
    [-0.35, 3.92],
  ] as const) {
    const paver = createBeveledKonohaDrumMesh(0.46, 0.5, 0.08, p.stoneLight, p, {
      radialSegments: 12,
      noEdges: true,
    });
    paver.position.set(sx, 0.6, sz);
    baseGroup.add(paver);
  }
  root.add(baseGroup);

  // Cream-plaster & pale-cedar perimeter walls with pilasters, jade-tile coping & Main Gate
  const wallGroup = new THREE.Group();
  wallGroup.name = 'Hyuga_Compound_Walls_And_Gate';

  const addEstateWall = (w: number, d: number, x: number, z: number) => {
    const stonePlinth = createBeveledKonohaBlockMesh(w + 0.06, 0.52, d + 0.06, p.stoneLight, p, {
      bevel: 0.02,
      noEdges: true,
    });
    stonePlinth.position.set(x, 0.74, z);
    wallGroup.add(stonePlinth);

    const wallBody = createBeveledKonohaBlockMesh(w, 2.25, d, CLAN_IVORY_PLASTER_MAT, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    wallBody.position.set(x, 1.62, z);
    wallGroup.add(wallBody);

    const isZWall = d > w;
    const span = isZWall ? d : w;
    const pCount = Math.max(2, Math.round(span / 3.4) + 1);
    for (let i = 0; i < pCount; i++) {
      const off = (i / (pCount - 1) - 0.5) * (span - 0.5);
      const pil = createBeveledKonohaBlockMesh(
        isZWall ? w + 0.12 : 0.22,
        2.32,
        isZWall ? 0.22 : d + 0.12,
        p.woodTimber,
        p,
        { bevel: 0.015, noEdges: true },
      );
      pil.position.set(isZWall ? x : x + off, 1.66, isZWall ? z + off : z);
      wallGroup.add(pil);
    }

    const coping = createBeveledKonohaBlockMesh(w + 0.28, 0.26, d + 0.28, p.greenRoof, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    coping.position.set(x, 2.86, z);
    wallGroup.add(coping);
  };

  addEstateWall(0.5, 10.6, -5.35, 0);
  addEstateWall(0.5, 10.6, 5.35, 0);
  addEstateWall(11.1, 0.5, 0, -5.35);
  addEstateWall(3.6, 0.5, -3.55, 5.1);
  addEstateWall(3.6, 0.5, 3.55, 5.1);

  // Hyūga Main Timber Gatehouse with carved ranma lattice & Sun-Flame Clan Crest
  for (const gx of [-1.65, 1.65]) {
    const colFoot = createBeveledKonohaBlockMesh(0.72, 0.52, 0.76, p.stoneDark, p, {
      bevel: 0.03,
      noEdges: true,
    });
    colFoot.position.set(gx, 0.76, 5.1);
    wallGroup.add(colFoot);

    const col = createBeveledKonohaBlockMesh(0.52, 3.85, 0.58, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    col.position.set(gx, 2.42, 5.1);
    wallGroup.add(col);
  }
  const gateBeam = createBeveledKonohaBlockMesh(4.1, 0.36, 0.72, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  gateBeam.position.set(0, 4.2, 5.1);
  wallGroup.add(gateBeam);

  // Transom ranma carved beam beneath gate lintel
  const transom = createBeveledKonohaBlockMesh(2.9, 0.28, 0.16, CLAN_GOLD_MAT, p, {
    bevel: 0.015,
    noEdges: true,
  });
  transom.position.set(0, 3.84, 5.1);
  wallGroup.add(transom);

  const gateRoof = createKonohaHipRoof(p, 4.6, 1.8, 1.15, p.greenRoof, 'Hyuga_Gate_Roof');
  gateRoof.position.set(0, 4.38, 5.1);
  wallGroup.add(gateRoof);

  const gateCrestMount = createBeveledKonohaBlockMesh(0.36, 0.55, 0.48, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  gateCrestMount.position.set(0, 5.05, 5.45);
  wallGroup.add(gateCrestMount);

  const gateCrest = createClanCrestMedallion(0.68, 0.2, 'hyuga', palettes, CLAN_GOLD_MAT, 'Hyuga_Gate_Crest');
  gateCrest.position.set(0, 5.26, 5.72);
  wallGroup.add(gateCrest);

  addExplode(explodeLayers, wallGroup, 0.75);
  root.add(wallGroup);

  // Sweeping L-Shaped Aristocratic Shoin-Zukuri Main Hall + Elevated Engawa Veranda
  const hallGroup = new THREE.Group();
  hallGroup.name = 'Hyuga_Main_House_Shoin_Hall';

  // Elevated wrap-around cedar engawa veranda deck + wide hinoki entry stairs
  const engawaMain = createBeveledKonohaBlockMesh(9.2, 0.42, 5.6, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  engawaMain.position.set(0, 0.76, -2.05);
  hallGroup.add(engawaMain);

  const engawaStair = createBeveledKonohaBlockMesh(2.6, 0.22, 0.62, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  engawaStair.position.set(-0.4, 0.64, 0.96);
  hallGroup.add(engawaStair);

  const engawaEastWing = createBeveledKonohaBlockMesh(3.2, 0.42, 4.8, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  engawaEastWing.position.set(3.25, 0.76, 1.75);
  hallGroup.add(engawaEastWing);

  // Ground-floor wide shōji-screened Noble Main Hall
  const mainBody = createBeveledKonohaBlockMesh(8.2, 3.25, 4.5, CLAN_IVORY_PLASTER_MAT, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  mainBody.position.set(0, 2.58, -2.2);
  hallGroup.add(mainBody);

  // Wide sliding shōji panels opening onto the engawa & Eight Trigrams training ring
  for (const sx of [-2.6, -0.85, 0.85, 2.6]) {
    addFramedWindow(hallGroup, 1.42, 2.2, sx, 2.25, 0.06, p.shojiWindow, p.woodTimber, palettes);
  }

  // Timber engawa veranda support columns & top tie-beam
  for (const cx of [-4.2, -2.1, 0, 2.1, 4.2]) {
    const post = createBeveledKonohaBlockMesh(0.24, 3.3, 0.24, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    post.position.set(cx, 2.55, 0.62);
    hallGroup.add(post);
  }
  const verandaBeam = createBeveledKonohaBlockMesh(8.8, 0.2, 0.28, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  verandaBeam.position.set(0, 4.06, 0.62);
  hallGroup.add(verandaBeam);

  // East Dojo Pavilion Wing overlooking the Eight Trigrams courtyard with dual framed shōji & corner columns
  const eastWingBody = createBeveledKonohaBlockMesh(2.45, 3.05, 3.85, CLAN_IVORY_PLASTER_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  eastWingBody.position.set(3.45, 2.48, 1.75);
  hallGroup.add(eastWingBody);

  for (const ez of [0.88, 2.62]) {
    addFramedWindow(
      hallGroup,
      1.35,
      1.95,
      2.22,
      2.25,
      ez,
      p.shojiWindow,
      p.woodTimber,
      palettes,
      -Math.PI * 0.5,
    );
  }
  for (const pz of [-0.15, 3.65]) {
    const ePost = createBeveledKonohaBlockMesh(0.22, 3.12, 0.22, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    ePost.position.set(2.26, 2.48, pz);
    hallGroup.add(ePost);
  }

  const eastRoof = createKonohaHipRoof(p, 3.4, 4.7, 1.35, p.greenRoof, 'Hyuga_East_Dojo_Roof');
  eastRoof.position.set(3.35, 3.98, 1.75);
  hallGroup.add(eastRoof);

  // First-floor sweeping green-slate veranda skirt roof + eave brackets
  addEaveBrackets(hallGroup, 7.6, 6, 4.05, 0.65, p.woodTimber, palettes);
  const skirtRoof = createKonohaHipRoof(p, 9.8, 6.2, 1.48, p.greenRoof, 'Hyuga_Lower_Roof');
  skirtRoof.position.set(0, 4.18, -2.05);
  hallGroup.add(skirtRoof);

  // Upper Noble Second-Story Main House Pavilion with cedar half-timber framing & wrap-around balcony
  const upperTier = createBeveledKonohaBlockMesh(6.0, 2.65, 3.8, CLAN_IVORY_PLASTER_MAT, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  upperTier.position.set(0, 6.65, -2.25);
  hallGroup.add(upperTier);

  for (const cx of [-2.96, 2.96]) {
    for (const cz of [-4.1, -0.38]) {
      const uCol = createBeveledKonohaBlockMesh(0.24, 2.7, 0.24, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      uCol.position.set(cx, 6.65, cz);
      hallGroup.add(uCol);
    }
  }
  const upperTie = createBeveledKonohaBlockMesh(6.2, 0.16, 4.0, p.woodTimber, p, {
    bevel: 0.015,
    noEdges: true,
  });
  upperTie.position.set(0, 7.82, -2.25);
  hallGroup.add(upperTie);

  // Second-floor wooden engawa balcony deck + open hinoki front & side return balustrades
  const upperDeck = createBeveledKonohaBlockMesh(6.55, 0.2, 0.95, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  upperDeck.position.set(0, 5.42, 0.05);
  hallGroup.add(upperDeck);

  addOpenBalustrade(hallGroup, {
    length: 6.4,
    height: 0.72,
    x: 0,
    y: 5.52,
    z: 0.44,
    postCount: 10,
    railMat: p.woodTimber,
    postMat: p.woodTimber,
    capMat: CLAN_GOLD_MAT,
    palettes,
  });
  for (const sx of [-3.18, 3.18]) {
    addOpenBalustrade(hallGroup, {
      length: 0.85,
      height: 0.72,
      x: sx,
      y: 5.52,
      z: 0.05,
      alongZ: true,
      postCount: 3,
      railMat: p.woodTimber,
      postMat: p.woodTimber,
      palettes,
    });
  }

  for (const ux of [-1.75, 0, 1.75]) {
    addFramedWindow(hallGroup, 1.24, 1.38, ux, 6.72, -0.32, p.shojiWindow, p.woodTimber, palettes);
  }
  // 360° Side & Rear framed shōji windows on Hyūga upper pavilion and lower left flank
  for (const side of [-1, 1]) {
    addFramedWindow(
      hallGroup,
      1.55,
      1.35,
      side * 3.02,
      6.72,
      -2.25,
      p.shojiWindow,
      p.woodTimber,
      palettes,
      side * Math.PI * 0.5,
    );
  }
  addFramedWindow(hallGroup, 1.65, 1.75, -4.12, 2.45, -2.2, p.shojiWindow, p.woodTimber, palettes, -Math.PI * 0.5);
  for (const rx of [-1.5, 1.5]) {
    addFramedWindow(hallGroup, 1.35, 1.35, rx, 6.72, -4.16, p.shojiWindow, p.woodTimber, palettes, Math.PI);
  }

  addExplode(explodeLayers, hallGroup, 1.6);
  root.add(hallGroup);

  // Sweeping Crown Roof + Eave Corbels + Prominent Hyūga Flame-Sun Clan Medallion
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Hyuga_Grand_Crown_Roof';

  addEaveBrackets(crownGroup, 5.4, 5, 7.92, -0.25, p.woodTimber, palettes);
  const topRoof = createKonohaHipRoof(p, 7.6, 5.2, 2.45, p.greenRoof, 'Hyuga_Top_Roof');
  topRoof.position.set(0, 7.95, -2.25);
  crownGroup.add(topRoof);

  for (const fx of [-1.05, 1.05]) {
    const finial = createBeveledKonohaDrumMesh(0.1, 0.14, 0.36, CLAN_GOLD_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    finial.position.set(fx, 10.52, -2.25);
    crownGroup.add(finial);
  }

  const heroCrest = createClanCrestMedallion(0.95, 0.24, 'hyuga', palettes, CLAN_GOLD_MAT, 'Hyuga_Hero_Crest');
  heroCrest.position.set(0, 9.2, 0.12);
  crownGroup.add(heroCrest);

  addExplode(explodeLayers, crownGroup, 3.0);
  root.add(crownGroup);

  // Courtyard Flowering Sakura Tree & Stone Lantern
  const sakura = buildAAABroadleafTree({ species: 'sakura', radius: 1.25, height: 3.85, seed: 47 });
  sakura.position.set(-3.75, 0.56, 3.55);
  root.add(sakura);

  const yardLantern = createKonohaLantern(p, 0.95);
  yardLantern.position.set(1.95, 0.58, 3.9);
  root.add(yardLantern);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// 3. HIDDEN LEAF — UZUMAKI CLAN FŪINJUTSU SANCTUM & WHIRLPOOL SHRINE HQ
// ============================================================================
function buildKonohaUzumakiClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_41_Uzumaki_Clan_HQ_Sanctum';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped circular stone island dais surrounded by a tranquil reflecting water moat
  const daisGroup = new THREE.Group();
  daisGroup.name = 'Uzumaki_Moat_And_Dais';

  const outerRing = createBeveledKonohaBlockMesh(11.6, 0.45, 11.6, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  outerRing.position.y = 0.225;
  daisGroup.add(outerRing);

  const moatWater = createBeveledKonohaBlockMesh(10.6, 0.16, 10.6, p.riverWater, p, {
    bevel: 0.02,
    noEdges: true,
  });
  moatWater.position.y = 0.48;
  daisGroup.add(moatWater);

  // Stepped octagonal sanctuary island rising out of the whirlpool moat
  const islandBase = createBeveledKonohaDrumMesh(4.4, 4.65, 0.72, p.stoneLight, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  islandBase.position.set(0, 0.82, -0.55);
  daisGroup.add(islandBase);

  const islandStep = createBeveledKonohaDrumMesh(3.85, 4.0, 0.36, p.stoneDark, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  islandStep.position.set(0, 1.32, -0.55);
  daisGroup.add(islandStep);

  // Lotus pads & blossoms floating in the turquoise whirlpool moat
  for (const [lx, lz] of [
    [-3.15, 2.45],
    [3.25, 2.15],
    [3.65, -2.65],
    [-3.35, -2.25],
  ] as const) {
    const pad = createBeveledKonohaDrumMesh(0.42, 0.42, 0.04, p.greenRoof, p, {
      radialSegments: 12,
      noEdges: true,
    });
    pad.position.set(lx, 0.57, lz);
    daisGroup.add(pad);

    const lotus = makeKonohaMesh(new THREE.OctahedronGeometry(0.14, 1), CLAN_IVORY_PLASTER_MAT, p, {
      noEdges: true,
    });
    lotus.position.set(lx + 0.06, 0.65, lz - 0.04);
    daisGroup.add(lotus);
  }

  // Crimson arched shrine footbridge with open-spindle balustrade & golden giboshi caps
  const bridgeDeck = createBeveledKonohaBlockMesh(2.6, 0.28, 3.6, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  bridgeDeck.position.set(0, 0.88, 3.9);
  daisGroup.add(bridgeDeck);

  // Bridge entry steps from outer curb onto the crimson bridge deck
  const bridgeStep = createBeveledKonohaBlockMesh(2.5, 0.24, 0.58, p.stoneLight, p, {
    bevel: 0.02,
    noEdges: true,
  });
  bridgeStep.position.set(0, 0.56, 5.5);
  daisGroup.add(bridgeStep);

  for (const bx of [-1.2, 1.2]) {
    addOpenBalustrade(daisGroup, {
      length: 3.45,
      height: 0.88,
      x: bx,
      y: 1.02,
      z: 3.9,
      alongZ: true,
      postCount: 5,
      railMat: CLAN_CRIMSON_LACQUER_MAT,
      postMat: CLAN_CRIMSON_LACQUER_MAT,
      capMat: CLAN_GOLD_MAT,
      palettes,
    });
  }

  // Grand Crimson Myōjin Uzumaki Torii Entrance Archway with upturned eaves, shimenawa & Whirlpool Crest!
  for (const tx of [-1.65, 1.65]) {
    const toriiCol = createBeveledKonohaDrumMesh(0.24, 0.28, 4.3, CLAN_CRIMSON_LACQUER_MAT, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    toriiCol.position.set(tx, 2.7, 4.95);
    daisGroup.add(toriiCol);

    const toriiFoot = createBeveledKonohaDrumMesh(0.38, 0.42, 0.68, CLAN_OBSIDIAN_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    toriiFoot.position.set(tx, 0.72, 4.95);
    daisGroup.add(toriiFoot);

    // Upturned curved wing tips on the Torii kasagi lintel
    const sign = Math.sign(tx);
    const wingTip = createBeveledKonohaBlockMesh(0.85, 0.34, 0.6, CLAN_OBSIDIAN_MAT, p, {
      bevel: 0.03,
      noEdges: true,
    });
    wingTip.position.set(sign * 2.55, 5.2, 4.95);
    wingTip.rotation.z = sign * 0.24;
    daisGroup.add(wingTip);
  }
  const toriiKasagi = createBeveledKonohaBlockMesh(4.9, 0.36, 0.56, CLAN_CRIMSON_LACQUER_MAT, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  toriiKasagi.position.set(0, 4.86, 4.95);
  daisGroup.add(toriiKasagi);

  const toriiCap = createBeveledKonohaBlockMesh(5.15, 0.2, 0.64, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.03,
    noEdges: true,
  });
  toriiCap.position.set(0, 5.12, 4.95);
  daisGroup.add(toriiCap);

  const toriiNuki = createBeveledKonohaBlockMesh(4.2, 0.24, 0.32, CLAN_CRIMSON_LACQUER_MAT, p, {
    bevel: 0.03,
    noEdges: true,
  });
  toriiNuki.position.set(0, 4.08, 4.95);
  daisGroup.add(toriiNuki);

  // Sacred Shimenawa rope draped beneath Torii beam with 4 white paper shide zigzags
  const shimeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, 3.98, 5.08),
    new THREE.Vector3(-0.75, 3.68, 5.12),
    new THREE.Vector3(0, 3.6, 5.14),
    new THREE.Vector3(0.75, 3.68, 5.12),
    new THREE.Vector3(1.55, 3.98, 5.08),
  ]);
  const shimeMesh = makeKonohaMesh(new THREE.TubeGeometry(shimeCurve, 16, 0.09, 8, false), CLAN_ROPE_MAT, p, {
    noEdges: true,
  });
  daisGroup.add(shimeMesh);

  for (const sx of [-1.05, -0.45, 0.45, 1.05]) {
    const shide = createBeveledKonohaBlockMesh(0.11, 0.38, 0.03, CLAN_IVORY_PLASTER_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    shide.position.set(sx, 3.44, 5.14);
    shide.rotation.z = sx > 0 ? -0.14 : 0.14;
    daisGroup.add(shide);
  }

  const toriiCrest = createClanCrestMedallion(0.62, 0.2, 'uzumaki', palettes, CLAN_GOLD_MAT, 'Uzumaki_Torii_Crest');
  toriiCrest.position.set(0, 4.5, 5.18);
  daisGroup.add(toriiCrest);

  // Flanking Fūinjutsu Stone Seal Pillars with layered plinths, crimson collars & shimenawa rope
  for (const sx of [-4.25, 4.25]) {
    const ped = createBeveledKonohaBlockMesh(1.24, 0.56, 1.24, p.stoneDark, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    ped.position.set(sx, 0.72, 3.65);
    daisGroup.add(ped);

    const pillar = createBeveledKonohaBlockMesh(0.92, 3.45, 0.92, p.stoneLight, p, {
      bevel: 0.05,
      subtleEdges: true,
    });
    pillar.position.set(sx, 2.25, 3.65);
    daisGroup.add(pillar);

    const sealRing = createBeveledKonohaBlockMesh(1.04, 0.18, 1.04, CLAN_CRIMSON_LACQUER_MAT, p, {
      bevel: 0.02,
      noEdges: true,
    });
    sealRing.position.set(sx, 2.45, 3.65);
    daisGroup.add(sealRing);

    const shimenawa = makeKonohaMesh(new THREE.TorusGeometry(0.58, 0.11, 10, 20), CLAN_ROPE_MAT, p, {
      noEdges: true,
    });
    shimenawa.rotation.x = Math.PI * 0.5;
    shimenawa.position.set(sx, 3.35, 3.65);
    daisGroup.add(shimenawa);

    const lantern = createKonohaLantern(p, 0.85);
    lantern.position.set(sx, 4.12, 3.65);
    daisGroup.add(lantern);
  }
  root.add(daisGroup);

  // Two-Tier Octagonal Crimson-and-Ivory Uzumaki Fūinjutsu Pagoda Sanctum
  const sanctumGroup = new THREE.Group();
  sanctumGroup.name = 'Uzumaki_Octagonal_Sealing_Sanctum';

  const tier1Body = createBeveledKonohaDrumMesh(3.25, 3.35, 3.4, CLAN_IVORY_PLASTER_MAT, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  tier1Body.position.set(0, 3.15, -0.55);
  sanctumGroup.add(tier1Body);

  // 8 crimson perimeter colonnade pillars with gold collar bands & top architrave ring
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(ang) * 3.45;
    const pz = -0.55 + Math.sin(ang) * 3.45;
    const col = createBeveledKonohaDrumMesh(0.18, 0.2, 3.48, CLAN_CRIMSON_LACQUER_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    col.position.set(px, 3.15, pz);
    sanctumGroup.add(col);

    const colCap = createBeveledKonohaDrumMesh(0.24, 0.24, 0.16, CLAN_GOLD_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    colCap.position.set(px, 4.62, pz);
    sanctumGroup.add(colCap);
  }

  // Golden waist trim ring around the lower sanctum base
  const sanctumBaseBand = createBeveledKonohaDrumMesh(3.52, 3.52, 0.22, CLAN_CRIMSON_LACQUER_MAT, p, {
    radialSegments: 8,
    noEdges: true,
  });
  sanctumBaseBand.position.set(0, 1.56, -0.55);
  sanctumGroup.add(sanctumBaseBand);

  const sanctumDoor = createKonohaPortal(p, 1.95, 2.45, 0.34, 'Uzumaki_Sanctum_Door');
  sanctumDoor.position.set(0, 1.48, 2.75);
  sanctumGroup.add(sanctumDoor);

  // Flanking glowing shōji lattice shrine windows seated proud on the diagonal octagonal faces
  for (const ang of [-Math.PI * 0.25, Math.PI * 0.25, -Math.PI * 0.75, Math.PI * 0.75]) {
    const winGroup = new THREE.Group();
    winGroup.position.set(Math.sin(ang) * 3.19, 3.15, -0.55 + Math.cos(ang) * 3.19);
    winGroup.rotation.y = ang;
    addFramedWindow(winGroup, 1.12, 1.45, 0, 0, 0, p.shojiWindow, CLAN_CRIMSON_LACQUER_MAT, palettes);
    sanctumGroup.add(winGroup);
  }

  // Lower sweeping crimson conical-octagonal roof skirt
  const tier1Roof = createKonohaConicalRoof(p, 4.65, 2.05, p.vermilionRoof, {
    withFinial: false,
    radialSegments: 36,
    name: 'Uzumaki_Tier1_Pagoda_Roof',
  });
  tier1Roof.position.set(0, 4.78, -0.55);
  sanctumGroup.add(tier1Roof);

  // Upper Relic Vault Tier (Shinigami Mask & Sealing Scroll Chamber) with golden lattice ribs
  const tier2Body = createBeveledKonohaDrumMesh(2.3, 2.4, 2.65, CLAN_CRIMSON_LACQUER_MAT, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  tier2Body.position.set(0, 7.25, -0.55);
  sanctumGroup.add(tier2Body);

  const upperRing = createBeveledKonohaDrumMesh(2.75, 2.75, 0.26, CLAN_GOLD_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  upperRing.position.set(0, 6.2, -0.55);
  sanctumGroup.add(upperRing);

  // Circular crimson-and-gold gallery balustrade wrapping the upper drum waist
  const galleryRail = makeKonohaMesh(new THREE.TorusGeometry(2.68, 0.075, 8, 28), CLAN_GOLD_MAT, p, {
    noEdges: true,
  });
  galleryRail.rotation.x = Math.PI * 0.5;
  galleryRail.position.set(0, 6.86, -0.55);
  sanctumGroup.add(galleryRail);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const post = createBeveledKonohaDrumMesh(0.08, 0.08, 0.72, CLAN_OBSIDIAN_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    post.position.set(Math.cos(ang) * 2.68, 6.56, -0.55 + Math.sin(ang) * 2.68);
    sanctumGroup.add(post);

    // Vertical gold sealing ribs on the upper crimson vault
    const rib = createBeveledKonohaBlockMesh(0.12, 2.55, 0.14, CLAN_GOLD_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    rib.position.set(Math.cos(ang + Math.PI / 8) * 2.34, 7.25, -0.55 + Math.sin(ang + Math.PI / 8) * 2.34);
    rib.rotation.y = -(ang + Math.PI / 8);
    sanctumGroup.add(rib);
  }

  // Giant Hero Uzumaki Crimson Whirlpool Crest mounted on the upper sanctuary facade!
  const heroWhirlpool = createClanCrestMedallion(
    0.98,
    0.26,
    'uzumaki',
    palettes,
    CLAN_GOLD_MAT,
    'Uzumaki_Hero_Whirlpool_Crest',
  );
  heroWhirlpool.position.set(0, 7.38, 1.85);
  sanctumGroup.add(heroWhirlpool);

  // Upper octagonal framed shōji shrine windows on left, right, and rear vault faces
  for (const ang of [Math.PI * 0.5, -Math.PI * 0.5, Math.PI]) {
    const uWin = new THREE.Group();
    uWin.position.set(Math.sin(ang) * 2.26, 7.38, -0.55 + Math.cos(ang) * 2.26);
    uWin.rotation.y = ang;
    addFramedWindow(uWin, 0.92, 1.15, 0, 0, 0, p.shojiWindow, CLAN_GOLD_MAT, palettes);
    sanctumGroup.add(uWin);
  }

  // Slowly-Rotating Illuminated Golden Fūinjutsu Sealing Halo orbiting cleanly beneath the upper pagoda eaves!
  const sealHaloGroup = new THREE.Group();
  sealHaloGroup.position.set(0, 8.22, -0.55);
  const sealOuterRing = makeKonohaMesh(new THREE.TorusGeometry(2.72, 0.065, 8, 32), CLAN_GOLD_CHAKRA_GLOW, p, {
    noEdges: true,
    name: 'Uzumaki_Fuinjutsu_Seal_Halo',
  });
  sealOuterRing.rotation.x = Math.PI * 0.5;
  sealHaloGroup.add(sealOuterRing);
  for (let s = 0; s < 4; s++) {
    const spoke = createBeveledKonohaBlockMesh(0.08, 0.08, 5.38, CLAN_GOLD_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    spoke.rotation.y = (s / 4) * Math.PI;
    sealHaloGroup.add(spoke);
  }
  sanctumGroup.add(sealHaloGroup);

  addExplode(explodeLayers, sanctumGroup, 1.6);
  root.add(sanctumGroup);

  // Sweeping Crown Pagoda Roof with Golden Sorin Spiral Finial Spire
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Uzumaki_Pagoda_Crown';

  const crownRoof = createKonohaConicalRoof(p, 3.65, 3.15, p.vermilionRoof, {
    withFinial: true,
    radialSegments: 36,
    name: 'Uzumaki_Top_Pagoda_Roof',
  });
  crownRoof.position.set(0, 8.48, -0.55);
  crownGroup.add(crownRoof);

  // Golden Sorin spire rings crowning the Uzumaki pagoda tip
  for (let r = 0; r < 3; r++) {
    const sorinRing = makeKonohaMesh(new THREE.TorusGeometry(0.24 - r * 0.04, 0.035, 8, 16), CLAN_GOLD_MAT, p, {
      noEdges: true,
    });
    sorinRing.rotation.x = Math.PI * 0.5;
    sorinRing.position.set(0, 11.72 + r * 0.18, -0.55);
    crownGroup.add(sorinRing);
  }

  addExplode(explodeLayers, crownGroup, 3.1);
  root.add(crownGroup);

  // Autumn Crimson Maple tree in rear-left corner + Stone Floating Moat Lantern on rear-right!
  const maple = buildAAABroadleafTree({ species: 'maple', radius: 1.05, height: 3.4, seed: 88 });
  maple.position.set(-4.2, 0.56, -3.9);
  root.add(maple);

  const moatPedestal = createBeveledKonohaDrumMesh(0.45, 0.55, 0.72, p.stoneDark, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  moatPedestal.position.set(4.15, 0.76, -3.85);
  root.add(moatPedestal);

  const moatLantern = createKonohaLantern(p, 0.95);
  moatLantern.position.set(4.15, 1.28, -3.85);
  root.add(moatLantern);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      sealHaloGroup.rotation.y = t * 0.45;
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [sealOuterRing],
    animatedHooks,
  };
}

// ============================================================================
// 4. HIDDEN CLOUD — YOTSUKI & KILLER B LIGHTNING-BULLS CLAN HEADQUARTERS
// ============================================================================
function buildKumoYotsukiKillerBeeClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const k = palettes.kumo;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_31_Yotsuki_Killer_B_Clan_HQ';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Alpine rock & steel-blue terraced citadel foundation
  const baseGroup = new THREE.Group();
  baseGroup.name = 'Yotsuki_Alpine_Terrace';

  const rockFoundation = createBeveledKonohaBlockMesh(11.6, 0.95, 11.6, k.alpineRock, p, {
    bevel: 0.1,
    subtleEdges: true,
  });
  rockFoundation.position.y = 0.475;
  baseGroup.add(rockFoundation);

  const plazaDeck = createBeveledKonohaBlockMesh(10.8, 0.24, 10.8, k.plazaStone, p, {
    bevel: 0.04,
    noEdges: true,
  });
  plazaDeck.position.y = 1.05;
  baseGroup.add(plazaDeck);

  // Broad Kumogakure front stone stairs ascending to Killer B's Kenjutsu & Rap Stage
  for (let s = 0; s < 4; s++) {
    const step = createBeveledKonohaBlockMesh(4.6, 0.24, 0.52, k.plazaStone, p, {
      bevel: 0.02,
      noEdges: true,
    });
    step.position.set(0, 0.12 + s * 0.24, 5.55 - s * 0.36);
    baseGroup.add(step);
  }

  // Open-air Kenjutsu & Enka Courtyard Stage with Killer B's iconic Seven-Swords Rack + Iron Dumbbells!
  const stageDeck = createBeveledKonohaBlockMesh(5.6, 0.28, 3.2, k.steelDark, p, {
    bevel: 0.04,
    subtleEdges: true,
    name: 'KillerB_Kenjutsu_Stage',
  });
  stageDeck.position.set(0, 1.3, 3.15);
  baseGroup.add(stageDeck);

  const stageCarpet = createBeveledKonohaBlockMesh(4.8, 0.06, 2.5, k.ceruleanCarpet, p, {
    bevel: 0.01,
    noEdges: true,
  });
  stageCarpet.position.set(0, 1.46, 3.15);
  baseGroup.add(stageCarpet);

  // Killer B's Seven-Swords Acrobat Display Stand (7 fanned chakra blades with gold tsubas & cyan glow!)
  const swordStandBase = createBeveledKonohaBlockMesh(2.3, 0.28, 0.72, k.steelDark, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  swordStandBase.position.set(-1.35, 1.58, 2.95);
  baseGroup.add(swordStandBase);

  const standTrim = createBeveledKonohaBlockMesh(2.38, 0.08, 0.78, k.raikageGold, p, {
    bevel: 0.01,
    noEdges: true,
  });
  standTrim.position.set(-1.35, 1.48, 2.95);
  baseGroup.add(standTrim);

  for (let b = 0; b < 7; b++) {
    const angle = -0.45 + b * 0.15;
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(-1.35 + (b - 3) * 0.24, 1.72, 2.95);
    bladeGroup.rotation.z = angle;

    const hilt = createBeveledKonohaDrumMesh(0.045, 0.045, 0.42, k.crimsonLeather, p, {
      radialSegments: 8,
      noEdges: true,
    });
    hilt.position.y = 0.18;
    bladeGroup.add(hilt);

    const tsuba = createBeveledKonohaDrumMesh(0.09, 0.09, 0.045, k.raikageGold, p, {
      radialSegments: 10,
      noEdges: true,
    });
    tsuba.position.y = 0.4;
    bladeGroup.add(tsuba);

    const blade = createBeveledKonohaBlockMesh(0.08, 1.38, 0.025, CLAN_STEEL_BLADE_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    blade.position.y = 1.09;
    bladeGroup.add(blade);

    const chakraEdge = createBeveledKonohaBlockMesh(0.025, 1.24, 0.032, CLAN_LIGHTNING_CYAN_GLOW, p, {
      bevel: 0.003,
      noEdges: true,
    });
    chakraEdge.position.set(0.032, 1.09, 0);
    bladeGroup.add(chakraEdge);

    baseGroup.add(bladeGroup);
  }

  // Killer B's Enka Rap Studio Acoustic Speaker Stack on stage back-left corner
  const speakerCab = createBeveledKonohaBlockMesh(0.75, 1.25, 0.62, CLAN_OBSIDIAN_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  speakerCab.position.set(-2.35, 2.08, 2.02);
  baseGroup.add(speakerCab);

  for (const sy of [1.82, 2.34]) {
    const cone = createBeveledKonohaDrumMesh(0.22, 0.16, 0.08, k.raikageGold, p, {
      radialSegments: 14,
      noEdges: true,
    });
    cone.rotation.x = Math.PI * 0.5;
    cone.position.set(-2.35, sy, 2.33);
    baseGroup.add(cone);
  }

  // Killer B's Enka Studio Microphone Stand & Golden Lyric Scroll Podium on front-center stage
  const micBase = createBeveledKonohaDrumMesh(0.22, 0.24, 0.08, k.raikageGold, p, {
    radialSegments: 12,
    noEdges: true,
  });
  micBase.position.set(0.15, 1.5, 3.88);
  baseGroup.add(micBase);

  const micPole = createBeveledKonohaDrumMesh(0.03, 0.035, 1.25, k.brushedDeskSteel, p, {
    radialSegments: 8,
    noEdges: true,
  });
  micPole.position.set(0.15, 2.12, 3.88);
  baseGroup.add(micPole);

  const micHead = makeKonohaMesh(new THREE.SphereGeometry(0.085, 10, 8), k.raikageGold, p, {
    noEdges: true,
  });
  micHead.position.set(0.15, 2.76, 3.92);
  baseGroup.add(micHead);

  // Stage corner glowing lightning bollards & flanking low safety rails
  for (const bx of [-2.62, 2.62]) {
    const bollard = createBeveledKonohaDrumMesh(0.12, 0.14, 0.82, k.steelDark, p, {
      radialSegments: 10,
      noEdges: true,
    });
    bollard.position.set(bx, 1.72, 4.55);
    baseGroup.add(bollard);

    const bulb = makeKonohaMesh(new THREE.OctahedronGeometry(0.14, 1), CLAN_GOLD_CHAKRA_GLOW, p, {
      noEdges: true,
    });
    bulb.position.set(bx, 2.2, 4.55);
    baseGroup.add(bulb);
  }

  // Raikage / Yotsuki Heavy Iron Training Dumbbells on right side of stage
  for (const dz of [2.55, 3.45]) {
    const bar = createBeveledKonohaDrumMesh(0.05, 0.05, 1.25, k.brushedDeskSteel, p, {
      radialSegments: 10,
      noEdges: true,
    });
    bar.rotation.z = Math.PI * 0.5;
    bar.position.set(1.65, 1.72, dz);
    baseGroup.add(bar);

    for (const wx of [-0.46, 0.46]) {
      const plate = createBeveledKonohaDrumMesh(0.24, 0.24, 0.18, k.ironWeight, p, {
        radialSegments: 14,
        noEdges: true,
      });
      plate.rotation.z = Math.PI * 0.5;
      plate.position.set(1.65 + wx, 1.72, dz);
      baseGroup.add(plate);
    }
  }
  root.add(baseGroup);

  // Main Yotsuki Steel-Blue & Gold Cantilevered Lightning Hall
  const hallGroup = new THREE.Group();
  hallGroup.name = 'Yotsuki_Lightning_Hall';

  const lowerCore = createBeveledKonohaBlockMesh(8.8, 3.85, 5.4, k.steelHull, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  lowerCore.position.set(0, 3.05, -1.65);
  hallGroup.add(lowerCore);

  // Heavy structural steel I-beam pilasters framing the corrugated armor hull
  for (const px of [-4.25, -1.62, 1.62, 4.25]) {
    const pil = createBeveledKonohaBlockMesh(0.28, 3.92, 0.34, k.steelDark, p, {
      bevel: 0.02,
      noEdges: true,
    });
    pil.position.set(px, 3.05, 1.05);
    hallGroup.add(pil);
  }

  // Brushed gold Kumogakure armor rib bands wrapping the hall
  for (const ry of [1.65, 4.75]) {
    const goldBand = createBeveledKonohaBlockMesh(9.1, 0.34, 5.68, k.raikageGold, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    goldBand.position.set(0, ry, -1.65);
    hallGroup.add(goldBand);
  }

  // Recessed armored gate doorway + framed curtain-glass side windows
  const portal = createKonohaPortal(p, 2.35, 2.85, 0.38, 'Kumo_Yotsuki_Portal');
  portal.position.set(0, 1.15, 1.12);
  hallGroup.add(portal);

  // Armored Kumogakure entrance awning hood above main portal
  const portalHood = createBeveledKonohaBlockMesh(2.95, 0.22, 0.85, k.steelDark, p, {
    bevel: 0.02,
    noEdges: true,
  });
  portalHood.position.set(0, 4.18, 1.38);
  portalHood.rotation.x = 0.14;
  hallGroup.add(portalHood);

  for (const wx of [-2.95, 2.95]) {
    addFramedWindow(hallGroup, 1.82, 1.98, wx, 3.15, 1.1, k.curtainGlass, k.steelDark, palettes);
  }

  // Upper Cantilevered Command & Cloud-Sea Observation Tier
  const upperTower = createBeveledKonohaBlockMesh(6.6, 3.55, 4.5, k.terraceHull, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  upperTower.position.set(0, 6.72, -1.75);
  hallGroup.add(upperTower);

  // Upper observation corner ribs & recessed side louver vents
  for (const cx of [-3.22, 3.22]) {
    const rib = createBeveledKonohaBlockMesh(0.28, 3.62, 0.32, k.steelDark, p, {
      bevel: 0.02,
      noEdges: true,
    });
    rib.position.set(cx, 6.72, 0.52);
    hallGroup.add(rib);

    for (let v = 0; v < 3; v++) {
      const vent = createBeveledKonohaBlockMesh(0.85, 0.18, 0.12, k.steelDark, p, {
        bevel: 0.01,
        noEdges: true,
      });
      vent.position.set(cx * 0.68, 6.05 + v * 0.55, 0.55);
      hallGroup.add(vent);
    }
  }

  // Flanking cylindrical steel-blue turbine/scroll silos with gold armor bands & arrester spires
  for (const sx of [-4.2, 4.2]) {
    const silo = createBeveledKonohaDrumMesh(1.15, 1.25, 6.9, k.steelDark, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    silo.position.set(sx, 4.6, -2.05);
    hallGroup.add(silo);

    for (const by of [3.2, 5.8]) {
      const band = createBeveledKonohaDrumMesh(1.24, 1.24, 0.22, k.raikageGold, p, {
        radialSegments: 16,
        noEdges: true,
      });
      band.position.set(sx, by, -2.05);
      hallGroup.add(band);
    }

    const siloCap = createBeveledKonohaDrumMesh(1.28, 1.28, 0.38, k.raikageGold, p, {
      radialSegments: 16,
      noEdges: true,
    });
    siloCap.position.set(sx, 8.18, -2.05);
    hallGroup.add(siloCap);

    const siloDome = createBeveledKonohaDrumMesh(0.55, 1.05, 0.62, k.steelHull, p, {
      radialSegments: 14,
      noEdges: true,
    });
    siloDome.position.set(sx, 8.65, -2.05);
    hallGroup.add(siloDome);
  }

  // Upper observation gallery balustrade along front of second-story deck overlooking the stage
  addOpenBalustrade(hallGroup, {
    length: 6.2,
    height: 0.78,
    x: 0,
    y: 4.92,
    z: 0.85,
    postCount: 9,
    railMat: k.raikageGold,
    postMat: k.steelDark,
    capMat: k.raikageGold,
    palettes,
  });

  // 360° Side & Rear framed curtain-glass windows on upper command hull + twin crimson-gold banners on silos
  for (const side of [-1, 1]) {
    addFramedWindow(
      hallGroup,
      1.75,
      1.65,
      side * 3.32,
      6.75,
      -1.75,
      k.curtainGlass,
      k.steelDark,
      palettes,
      side * Math.PI * 0.5,
    );
    const kumoBanner = createBeveledKonohaBlockMesh(0.74, 2.75, 0.06, k.crimsonLeather, p, {
      bevel: 0.01,
      noEdges: true,
    });
    kumoBanner.position.set(side * 4.48, 5.25, -0.74);
    hallGroup.add(kumoBanner);

    const bannerBar = createBeveledKonohaBlockMesh(0.86, 0.1, 0.12, k.raikageGold, p, {
      bevel: 0.01,
      noEdges: true,
    });
    bannerBar.position.set(side * 4.48, 6.64, -0.78);
    hallGroup.add(bannerBar);
  }
  for (const rx of [-1.5, 1.5]) {
    addFramedWindow(hallGroup, 1.5, 1.65, rx, 6.75, -4.02, k.curtainGlass, k.steelDark, palettes, Math.PI);
  }

  // Iconic Yotsuki & Killer B "鉄" (Iron) & Lightning Crest Medallion centered on upper hall!
  const yotsukiCrest = createClanCrestMedallion(
    1.18,
    0.28,
    'yotsukiKillerB',
    palettes,
    k.raikageGold,
    'Yotsuki_KillerB_Crest',
  );
  yotsukiCrest.position.set(0, 6.75, 0.62);
  hallGroup.add(yotsukiCrest);

  addExplode(explodeLayers, hallGroup, 1.7);
  root.add(hallGroup);

  // Iconic Crown: Sweeping Golden Gyūki Eight-Tails Bull Horns + High-Voltage Insulator Coils!
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Yotsuki_Gyuki_Horns_And_Lightning_Crown';

  const crownRoof = createBeveledKonohaBlockMesh(7.6, 0.95, 5.2, k.steelDark, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  crownRoof.position.set(0, 8.92, -1.75);
  crownGroup.add(crownRoof);

  // Gold edge trim framing the upper command roof
  const roofTrim = createBeveledKonohaBlockMesh(7.78, 0.16, 5.38, k.raikageGold, p, {
    bevel: 0.02,
    noEdges: true,
  });
  roofTrim.position.set(0, 9.35, -1.75);
  crownGroup.add(roofTrim);

  const upperDeck = createBeveledKonohaBlockMesh(4.4, 1.35, 3.4, k.steelHull, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  upperDeck.position.set(0, 10.02, -1.75);
  crownGroup.add(upperDeck);

  // Twin sweeping sculpted Golden Gyūki Bull Horns with armored steel socket collars & glowing chakra conduits!
  for (const sx of [-1, 1]) {
    const conduit = createBeveledKonohaDrumMesh(0.08, 0.08, 1.15, CLAN_LIGHTNING_CYAN_GLOW, p, {
      radialSegments: 8,
      noEdges: true,
    });
    conduit.position.set(sx * 1.98, 9.75, -0.02);
    crownGroup.add(conduit);

    const socket = createBeveledKonohaDrumMesh(0.48, 0.56, 0.52, k.steelDark, p, {
      radialSegments: 14,
      noEdges: true,
    });
    socket.rotation.z = sx * -1.15;
    socket.position.set(sx * 2.15, 9.9, -1.58);
    crownGroup.add(socket);

    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.85, 9.8, -1.65),
      new THREE.Vector3(sx * 3.45, 10.35, -1.35),
      new THREE.Vector3(sx * 4.35, 11.75, -0.95),
      new THREE.Vector3(sx * 3.85, 13.05, -0.75),
    ]);
    const hornGeo = new THREE.TubeGeometry(hornCurve, 22, 0.36, 14, false);
    const hPos = hornGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      const y = hPos.getY(i);
      const t = THREE.MathUtils.clamp((y - 9.8) / 3.3, 0, 1);
      const center = hornCurve.getPoint(t);
      const shrink = 1 - t * 0.74;
      hPos.setXYZ(
        i,
        center.x + (hPos.getX(i) - center.x) * shrink,
        center.y + (hPos.getY(i) - center.y) * shrink,
        center.z + (hPos.getZ(i) - center.z) * shrink,
      );
    }
    hPos.needsUpdate = true;
    hornGeo.computeVertexNormals();
    crownGroup.add(makeKonohaMesh(hornGeo, k.raikageGold, p, { subtleEdges: true, name: `Gyuki_Horn_${sx > 0 ? 'R' : 'L'}` }));
  }

  // Central Lightning Conductor Spire with ceramic high-voltage insulator discs + Crackling Arcs!
  const spireRod = createBeveledKonohaDrumMesh(0.14, 0.24, 2.35, k.raikageGold, p, {
    radialSegments: 12,
    noEdges: true,
  });
  spireRod.position.set(0, 11.82, -1.75);
  crownGroup.add(spireRod);

  for (const iy of [11.1, 11.55, 12.0]) {
    const insulator = createBeveledKonohaDrumMesh(0.38, 0.38, 0.12, k.steelDark, p, {
      radialSegments: 14,
      noEdges: true,
    });
    insulator.position.set(0, iy, -1.75);
    crownGroup.add(insulator);
  }

  const lightningOrb = makeKonohaMesh(new THREE.OctahedronGeometry(0.42, 1), CLAN_LIGHTNING_CYAN_GLOW, p, {
    noEdges: true,
    name: 'Yotsuki_Lightning_Beacon',
  });
  lightningOrb.position.set(0, 12.88, -1.75);
  crownGroup.add(lightningOrb);

  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.65, 12.6, -0.82),
    new THREE.Vector3(-2.35, 12.42, -1.05),
    new THREE.Vector3(-1.35, 12.05, -1.35),
    new THREE.Vector3(0, 12.88, -1.75),
    new THREE.Vector3(1.35, 12.05, -1.35),
    new THREE.Vector3(2.35, 12.42, -1.05),
    new THREE.Vector3(3.65, 12.6, -0.82),
  ]);
  const lightningArc = makeKonohaMesh(
    new THREE.TubeGeometry(arcCurve, 26, 0.085, 8, false),
    CLAN_LIGHTNING_CYAN_GLOW,
    p,
    { noEdges: true, name: 'Yotsuki_Horn_Lightning_Arc' },
  );
  crownGroup.add(lightningArc);

  addExplode(explodeLayers, crownGroup, 3.2);
  root.add(crownGroup);

  // Alpine cedar pine perched on left rocky shoulder
  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.92, seed: 73 });
  pine.position.set(-4.35, 1.12, 3.85);
  root.add(pine);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      lightningOrb.rotation.y = t * 2.4;
      const pulse = 0.92 + Math.sin(t * 9.5) * 0.18;
      lightningOrb.scale.setScalar(pulse);
      lightningArc.scale.y = 0.94 + Math.sin(t * 14.0) * 0.08;
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [lightningOrb, lightningArc],
    animatedHooks,
  };
}

// ============================================================================
// 5. HIDDEN SAND — KAZEKAGE & PUPPET BRIGADE CLAN COMPOUND (SABAKU / CHIYO HQ)
// ============================================================================
function buildSunaKazekagePuppetClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const s = palettes.suna;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_31_Kazekage_Puppet_Clan_HQ';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Sandstone & desert-plaza terraced clan courtyard
  const baseGroup = new THREE.Group();
  baseGroup.name = 'Suna_Clan_Plaza_Base';

  const plinth = createBeveledKonohaBlockMesh(11.6, 0.65, 11.6, s.sandstoneMesa, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  plinth.position.y = 0.325;
  baseGroup.add(plinth);

  const yardFloor = createBeveledKonohaBlockMesh(10.8, 0.14, 10.8, s.sandPlaza, p, {
    bevel: 0.03,
    noEdges: true,
  });
  yardFloor.position.y = 0.7;
  baseGroup.add(yardFloor);

  // Courtyard Golden Sand Basin & Iconic Sculpted Chakra Gourd Monument (Gaara's Gourd!)
  const sandBasin = createBeveledKonohaDrumMesh(2.05, 2.2, 0.42, s.adobeDark, p, {
    radialSegments: 20,
    subtleEdges: true,
  });
  sandBasin.position.set(0, 0.95, 2.85);
  baseGroup.add(sandBasin);

  const sandFill = createBeveledKonohaDrumMesh(1.82, 1.82, 0.16, s.duneSand, p, {
    radialSegments: 18,
    noEdges: true,
  });
  sandFill.position.set(0, 1.15, 2.85);
  baseGroup.add(sandFill);

  // LatheGeometry sculpted Gaara Sand Gourd statue standing proudly in the sand basin!
  const gourdPts = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.58, 0.1),
    new THREE.Vector2(0.84, 0.55),
    new THREE.Vector2(0.78, 1.05),
    new THREE.Vector2(0.42, 1.48),
    new THREE.Vector2(0.62, 1.92),
    new THREE.Vector2(0.56, 2.35),
    new THREE.Vector2(0.26, 2.65),
    new THREE.Vector2(0.32, 2.85),
    new THREE.Vector2(0.02, 2.92),
  ];
  const gourdMesh = makeKonohaMesh(new THREE.LatheGeometry(gourdPts, 20), s.adobeDome, p, {
    subtleEdges: true,
    name: 'Sabaku_Sand_Gourd_Monument',
  });
  gourdMesh.position.set(0, 1.15, 2.85);
  baseGroup.add(gourdMesh);

  const gourdSash = makeKonohaMesh(new THREE.TorusGeometry(0.48, 0.09, 10, 18), s.crimsonCloth, p, {
    noEdges: true,
  });
  gourdSash.rotation.x = Math.PI * 0.5;
  gourdSash.position.set(0, 2.62, 2.85);
  baseGroup.add(gourdSash);

  // Swirling Animated Chakra Sand Ribbon spiraling gracefully up around Gaara's Sand Gourd!
  const sandSwirlPivot = new THREE.Group();
  sandSwirlPivot.position.set(0, 1.15, 2.85);
  const sandSwirlPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const ang = t * Math.PI * 3.1;
    const r = 1.18 - t * 0.35;
    sandSwirlPts.push(new THREE.Vector3(Math.cos(ang) * r, 0.05 + t * 2.55, Math.sin(ang) * r));
  }
  const sandSwirl = makeKonohaMesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sandSwirlPts), 28, 0.11, 8, false),
    s.duneSand,
    p,
    { noEdges: true },
  );
  sandSwirlPivot.add(sandSwirl);
  baseGroup.add(sandSwirlPivot);

  // Sculpted terracotta Zeer desert water amphoras & twin brass courtyard lanterns flanking the sand basin
  for (const ax of [-2.45, 2.45]) {
    const lanternPost = createBeveledKonohaDrumMesh(0.08, 0.12, 1.65, s.sandstoneMesa, p, {
      radialSegments: 8,
      noEdges: true,
    });
    lanternPost.position.set(ax, 1.56, 3.65);
    baseGroup.add(lanternPost);

    const lanternGlow = makeKonohaMesh(new THREE.OctahedronGeometry(0.18, 1), CLAN_GOLD_CHAKRA_GLOW, p, {
      noEdges: true,
    });
    lanternGlow.position.set(ax, 2.46, 3.65);
    baseGroup.add(lanternGlow);

    const zeerJar = createBeveledKonohaDrumMesh(0.18, 0.32, 0.72, s.adobeDark, p, {
      radialSegments: 12,
      noEdges: true,
    });
    zeerJar.position.set(ax * 0.88, 1.12, 4.35);
    baseGroup.add(zeerJar);
  }

  // Outdoor Chiyo Puppet Brigade Workbench & Articulated Combat Puppet Display on right courtyard
  const puppetBench = createBeveledKonohaBlockMesh(1.65, 0.85, 0.85, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  puppetBench.position.set(3.45, 1.18, 1.55);
  baseGroup.add(puppetBench);

  const puppetStand = createBeveledKonohaDrumMesh(0.08, 0.12, 1.25, p.woodTimber, p, {
    radialSegments: 8,
    noEdges: true,
  });
  puppetStand.position.set(3.45, 2.1, 1.55);
  baseGroup.add(puppetStand);

  const puppetTorso = createBeveledKonohaDrumMesh(0.24, 0.32, 0.65, s.crimsonCloth, p, {
    radialSegments: 10,
    noEdges: true,
  });
  puppetTorso.position.set(3.45, 2.28, 1.55);
  baseGroup.add(puppetTorso);

  const puppetHead = makeKonohaMesh(new THREE.SphereGeometry(0.2, 12, 10), s.adobeLight, p, {
    noEdges: true,
  });
  puppetHead.position.set(3.45, 2.75, 1.55);
  baseGroup.add(puppetHead);

  // Low curving desert adobe courtyard parapet walls with pilasters, turquoise tile bands & merlons
  for (const sx of [-5.25, 5.25]) {
    const sideWall = createBeveledKonohaBlockMesh(0.65, 2.15, 10.6, s.adobeLight, p, {
      bevel: 0.06,
      subtleEdges: true,
    });
    sideWall.position.set(sx, 1.82, 0);
    baseGroup.add(sideWall);

    const tileBand = createBeveledKonohaBlockMesh(0.72, 0.18, 10.65, s.emeraldAccent, p, {
      bevel: 0.015,
      noEdges: true,
    });
    tileBand.position.set(sx, 2.52, 0);
    baseGroup.add(tileBand);

    for (let m = 0; m < 5; m++) {
      const mz = -4.0 + m * 2.0;
      const pilaster = createBeveledKonohaBlockMesh(0.8, 2.2, 0.42, s.sandstoneMesa, p, {
        bevel: 0.03,
        noEdges: true,
      });
      pilaster.position.set(sx, 1.84, mz);
      baseGroup.add(pilaster);

      const merlon = createBeveledKonohaBlockMesh(0.72, 0.38, 0.85, s.adobeDome, p, {
        bevel: 0.03,
        noEdges: true,
      });
      merlon.position.set(sx, 3.02, mz);
      baseGroup.add(merlon);
    }
  }
  for (const fx of [-3.4, 3.4]) {
    const frontWall = createBeveledKonohaBlockMesh(3.8, 2.15, 0.65, s.adobeLight, p, {
      bevel: 0.06,
      subtleEdges: true,
    });
    frontWall.position.set(fx, 1.82, 5.05);
    baseGroup.add(frontWall);

    const frontBand = createBeveledKonohaBlockMesh(3.85, 0.18, 0.72, s.emeraldAccent, p, {
      bevel: 0.015,
      noEdges: true,
    });
    frontBand.position.set(fx, 2.52, 5.05);
    baseGroup.add(frontBand);

    const frontMerlon = createBeveledKonohaBlockMesh(0.95, 0.36, 0.72, s.adobeDome, p, {
      bevel: 0.03,
      noEdges: true,
    });
    frontMerlon.position.set(fx, 3.02, 5.05);
    baseGroup.add(frontMerlon);
  }

  // Ornate Sunagakure Arched Courtyard Entry Gateway with twin desert banners
  for (const gx of [-1.62, 1.62]) {
    const gPier = createBeveledKonohaBlockMesh(0.68, 3.55, 0.78, s.sandstoneMesa, p, {
      bevel: 0.05,
      subtleEdges: true,
    });
    gPier.position.set(gx, 2.48, 5.05);
    baseGroup.add(gPier);

    const gBanner = createBeveledKonohaBlockMesh(0.45, 1.85, 0.05, s.emeraldAccent, p, {
      bevel: 0.01,
      noEdges: true,
    });
    gBanner.position.set(gx, 2.8, 5.46);
    baseGroup.add(gBanner);
  }
  const gateArchLint = createBeveledKonohaBlockMesh(4.1, 0.56, 0.84, s.adobeDome, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  gateArchLint.position.set(0, 4.35, 5.05);
  baseGroup.add(gateArchLint);

  const gateBrassCrown = createBeveledKonohaBlockMesh(4.25, 0.14, 0.92, s.brassGold, p, {
    bevel: 0.02,
    noEdges: true,
  });
  gateBrassCrown.position.set(0, 4.68, 5.05);
  baseGroup.add(gateBrassCrown);
  root.add(baseGroup);

  // Monumental Triple-Dome Sunagakure Adobe Clan Citadel + Twin Windcatcher Towers
  const domeGroup = new THREE.Group();
  domeGroup.name = 'Suna_Triple_Dome_Citadel';

  // Central massive cylindrical adobe citadel hall
  const mainCylinder = createBeveledKonohaDrumMesh(3.45, 3.75, 5.2, s.adobeDome, p, {
    radialSegments: 24,
    subtleEdges: true,
  });
  mainCylinder.position.set(0, 3.35, -1.65);
  domeGroup.add(mainCylinder);

  // Protruding desert-timber viga beam ends ringing the adobe drum (classic Sunagakure craft!)
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const viga = createBeveledKonohaDrumMesh(0.08, 0.08, 0.72, p.woodTimber, p, {
      radialSegments: 8,
      noEdges: true,
    });
    viga.rotation.z = Math.PI * 0.5;
    viga.rotation.y = -ang;
    viga.position.set(Math.cos(ang) * 3.55, 5.38, -1.65 + Math.sin(ang) * 3.55);
    domeGroup.add(viga);
  }

  // Emerald desert collar & arched entrance portico facing the courtyard
  const emeraldCollar = createBeveledKonohaDrumMesh(3.62, 3.62, 0.42, s.emeraldAccent, p, {
    radialSegments: 24,
    noEdges: true,
  });
  emeraldCollar.position.set(0, 5.88, -1.65);
  domeGroup.add(emeraldCollar);

  const portico = createBeveledKonohaBlockMesh(3.6, 3.45, 2.0, s.adobeLight, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  portico.position.set(0, 2.48, 1.15);
  domeGroup.add(portico);

  const porticoDoor = createKonohaPortal(p, 2.05, 2.65, 0.36, 'Suna_Portico_Door');
  porticoDoor.position.set(0, 0.78, 2.12);
  domeGroup.add(porticoDoor);

  // Striped desert cloth sun-awning shading the puppet-master veranda
  const awning = createBeveledKonohaBlockMesh(4.1, 0.16, 1.55, s.awningStripe, p, {
    bevel: 0.02,
    noEdges: true,
  });
  awning.position.set(0, 4.18, 2.5);
  awning.rotation.x = 0.24;
  domeGroup.add(awning);

  // Kazekage & Puppet Clan Crest ("愛" Love + Wind) mounted above the entrance portico!
  const sunaCrest = createClanCrestMedallion(1.02, 0.26, 'sunaSabaku', palettes, s.brassGold, 'Suna_Clan_Crest');
  sunaCrest.position.set(0, 5.38, 2.15);
  domeGroup.add(sunaCrest);

  // Flanking twin adobe wing domes + emerald waist collars, 360° brass windows & louvered badgir spires
  for (const sx of [-3.65, 3.65]) {
    const sign = Math.sign(sx);
    const wingDrum = createBeveledKonohaDrumMesh(1.95, 2.15, 4.35, s.adobeLight, p, {
      radialSegments: 20,
      subtleEdges: true,
    });
    wingDrum.position.set(sx, 2.92, -1.85);
    domeGroup.add(wingDrum);

    const wingCollar = createBeveledKonohaDrumMesh(2.06, 2.06, 0.24, s.emeraldAccent, p, {
      radialSegments: 20,
      noEdges: true,
    });
    wingCollar.position.set(sx, 4.86, -1.85);
    domeGroup.add(wingCollar);

    addFramedWindow(domeGroup, 0.95, 1.25, sx, 3.15, 0.18, s.adobeDark, s.brassGold, palettes);
    addFramedWindow(
      domeGroup,
      0.95,
      1.25,
      sx + sign * 2.02,
      3.15,
      -1.85,
      s.adobeDark,
      s.brassGold,
      palettes,
      sign * Math.PI * 0.5,
    );

    const wingDome = makeKonohaMesh(
      new THREE.SphereGeometry(1.95, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      s.adobeDome,
      p,
      { noEdges: true },
    );
    wingDome.position.set(sx, 5.05, -1.85);
    domeGroup.add(wingDome);

    const wingFinial = createBeveledKonohaDrumMesh(0.06, 0.14, 0.72, s.brassGold, p, {
      radialSegments: 10,
      noEdges: true,
    });
    wingFinial.position.set(sx, 7.22, -1.85);
    domeGroup.add(wingFinial);

    // Tall windcatcher spire rising behind each side dome with slotted cooling louvers
    const windTower = createBeveledKonohaBlockMesh(1.25, 4.2, 1.25, s.sandstoneMesa, p, {
      bevel: 0.06,
      subtleEdges: true,
    });
    windTower.position.set(sx * 0.92, 6.4, -3.55);
    domeGroup.add(windTower);

    for (let l = 0; l < 3; l++) {
      const louver = createBeveledKonohaBlockMesh(0.86, 0.24, 1.34, s.adobeDark, p, {
        bevel: 0.01,
        noEdges: true,
      });
      louver.position.set(sx * 0.92, 7.05 + l * 0.45, -3.55);
      domeGroup.add(louver);
    }

    const windCap = createBeveledKonohaBlockMesh(1.52, 0.35, 1.52, s.brassGold, p, {
      bevel: 0.04,
      noEdges: true,
    });
    windCap.position.set(sx * 0.92, 8.62, -3.55);
    domeGroup.add(windCap);
  }

  addExplode(explodeLayers, domeGroup, 1.6);
  root.add(domeGroup);

  // Grand Central Sunagakure Spherical Dome & Brass Wind-Vane Finial (~12.0m tall)
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Suna_Grand_Dome_Crown';

  const mainDome = makeKonohaMesh(
    new THREE.SphereGeometry(3.45, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    s.adobeDome,
    p,
    { noEdges: true },
  );
  mainDome.position.set(0, 5.95, -1.65);
  crownGroup.add(mainDome);

  const cupola = createBeveledKonohaDrumMesh(1.15, 1.35, 1.45, s.emeraldAccent, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  cupola.position.set(0, 9.6, -1.65);
  crownGroup.add(cupola);

  const brassSpire = createBeveledKonohaDrumMesh(0.08, 0.24, 1.85, s.brassGold, p, {
    radialSegments: 12,
    noEdges: true,
  });
  brassSpire.position.set(0, 11.05, -1.65);
  crownGroup.add(brassSpire);

  const spireOrb = makeKonohaMesh(new THREE.SphereGeometry(0.24, 12, 10), s.brassGold, p, {
    noEdges: true,
  });
  spireOrb.position.set(0, 11.05, -1.65);
  crownGroup.add(spireOrb);

  addExplode(explodeLayers, crownGroup, 3.0);
  root.add(crownGroup);

  // Swaying Desert Date Palms flanking the courtyard
  for (const [px, pz, seed] of [
    [-3.75, 3.45, 14],
    [3.85, 3.25, 29],
  ] as const) {
    const palm = buildAAADatePalm({ height: 3.65, seed });
    palm.position.set(px, 0.72, pz);
    root.add(palm);
  }

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      sandSwirlPivot.rotation.y = t * 0.65;
    },
  ];

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

// ============================================================================
// 6. HIDDEN MIST — HŌZUKI & SEVEN SWORDSMEN CLAN FORTRESS (KIRIGAKURE HQ)
// ============================================================================
function buildKiriHozukiYukiClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const m = palettes.kiri;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_31_Hozuki_Swordsmen_Clan_HQ';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Dark canal basin, wet stone seawall & arched canal approach bridge
  const baseGroup = new THREE.Group();
  baseGroup.name = 'Kiri_Canal_Bastion_Base';

  const seawall = createBeveledKonohaBlockMesh(11.6, 0.62, 11.6, m.karstRock, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  seawall.position.y = 0.31;
  baseGroup.add(seawall);

  const canalWater = createBeveledKonohaBlockMesh(10.8, 0.16, 4.4, m.canalWater, p, {
    bevel: 0.02,
    noEdges: true,
  });
  canalWater.position.set(0, 0.62, 3.15);
  baseGroup.add(canalWater);

  const rearTerrace = createBeveledKonohaBlockMesh(10.8, 0.56, 6.8, m.stonePath, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  rearTerrace.position.set(0, 0.85, -1.95);
  baseGroup.add(rearTerrace);

  // Arched stone-and-timber canal bridge crossing into the Hōzuki watergate
  const bridge = createBeveledKonohaBlockMesh(3.2, 0.38, 4.8, m.stonePath, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  bridge.position.set(0, 1.0, 3.25);
  baseGroup.add(bridge);

  for (const bx of [-1.45, 1.45]) {
    addOpenBalustrade(baseGroup, {
      length: 4.55,
      height: 0.92,
      x: bx,
      y: 1.18,
      z: 3.25,
      alongZ: true,
      postCount: 6,
      railMat: m.steelTrim,
      postMat: m.steelDark,
      palettes,
    });

    // Glowing mist-blue water brazier lanterns mounted on the bridge entrance piers
    const brazierCup = createBeveledKonohaDrumMesh(0.28, 0.18, 0.26, m.steelDark, p, {
      radialSegments: 10,
      noEdges: true,
    });
    brazierCup.position.set(bx, 2.15, 5.45);
    baseGroup.add(brazierCup);

    const brazier = makeKonohaMesh(new THREE.OctahedronGeometry(0.24, 1), CLAN_WATER_GLOW, p, {
      noEdges: true,
    });
    brazier.position.set(bx, 2.42, 5.45);
    baseGroup.add(brazier);
  }

  // Moored wooden Kirigakure mist skiff floating along the right canal bank + mooring bollard
  const skiffHull = createBeveledKonohaBlockMesh(1.05, 0.34, 2.45, p.woodTimber, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  skiffHull.position.set(3.25, 0.78, 3.85);
  skiffHull.rotation.y = 0.22;
  baseGroup.add(skiffHull);

  const skiffSeat = createBeveledKonohaBlockMesh(0.92, 0.08, 0.42, m.steelDark, p, {
    bevel: 0.01,
    noEdges: true,
  });
  skiffSeat.position.set(3.25, 0.98, 3.85);
  skiffSeat.rotation.y = 0.22;
  baseGroup.add(skiffSeat);

  // Wooden mist oar resting along the skiff + timber canal mooring post
  const skiffOar = createBeveledKonohaDrumMesh(0.035, 0.045, 2.15, p.woodTimber, p, {
    radialSegments: 8,
    noEdges: true,
  });
  skiffOar.rotation.x = Math.PI * 0.5;
  skiffOar.rotation.z = 0.28;
  skiffOar.position.set(3.52, 1.05, 3.88);
  baseGroup.add(skiffOar);

  const moorPost = createBeveledKonohaDrumMesh(0.11, 0.13, 1.05, p.woodTimber, p, {
    radialSegments: 10,
    noEdges: true,
  });
  moorPost.position.set(2.38, 1.02, 4.45);
  baseGroup.add(moorPost);

  // Outdoor Seven Swordsmen Memorial Blade Plinth on left canal terrace (5 distinct sculpted swords in karst rock!)
  const bladeRock = buildAAARock({
    rx: 1.05,
    ry: 0.72,
    rz: 0.92,
    style: 'karst',
    seed: 61,
    withMossCap: true,
  });
  bladeRock.position.set(-3.6, 0.72, 2.85);
  baseGroup.add(bladeRock);

  const bladeSpecs = [
    { dx: -0.62, dz: 0.05, w: 0.36, h: 2.75, rot: -0.22, mat: CLAN_STEEL_BLADE_MAT, cutout: true }, // Kubikiribōchō
    { dx: -0.18, dz: 0.28, w: 0.32, h: 2.45, rot: -0.08, mat: m.norenTeal, cutout: false }, // Bandage-wrapped Samehada
    { dx: 0.24, dz: -0.06, w: 0.14, h: 2.68, rot: 0.08, mat: CLAN_STEEL_BLADE_MAT, cutout: false }, // Nuibari needle
    { dx: 0.58, dz: 0.24, w: 0.24, h: 2.38, rot: 0.2, mat: CLAN_STEEL_BLADE_MAT, cutout: false }, // Hiramekarei twin-edge
    { dx: -0.35, dz: -0.28, w: 0.26, h: 2.25, rot: -0.14, mat: CLAN_ROPE_MAT, cutout: false }, // Shibuki blast scroll blade
  ];
  for (const bs of bladeSpecs) {
    const bGrp = new THREE.Group();
    bGrp.position.set(-3.6 + bs.dx, 1.35, 2.85 + bs.dz);
    bGrp.rotation.z = bs.rot;

    const bladeMesh = createBeveledKonohaBlockMesh(bs.w, bs.h * 0.72, 0.06, bs.mat, p, {
      bevel: 0.012,
      subtleEdges: true,
    });
    bladeMesh.position.y = bs.h * 0.36;
    bGrp.add(bladeMesh);

    if (bs.cutout) {
      const cutoutRing = makeKonohaMesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14), m.steelDark, p, {
        noEdges: true,
      });
      cutoutRing.position.set(0, bs.h * 0.45, 0.035);
      bGrp.add(cutoutRing);
    }

    const guard = createBeveledKonohaBlockMesh(bs.w + 0.14, 0.09, 0.14, m.steelDark, p, {
      bevel: 0.01,
      noEdges: true,
    });
    guard.position.y = bs.h * 0.72;
    bGrp.add(guard);

    const hilt = createBeveledKonohaDrumMesh(0.05, 0.05, 0.48, CLAN_OBSIDIAN_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    hilt.position.y = bs.h * 0.72 + 0.26;
    bGrp.add(hilt);
    baseGroup.add(bGrp);
  }
  root.add(baseGroup);

  // Battered Kirigakure Concrete Keep with Ribbed Plum-Indigo Domes & Hanging Moss Canopies
  const keepGroup = new THREE.Group();
  keepGroup.name = 'Kiri_Hozuki_Fortress_Keep';

  // Massive battered concrete fortress lower block with horizontal riveted steel armor bands
  const lowerKeep = createBeveledKonohaBlockMesh(8.8, 4.2, 5.4, m.concreteTower, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  lowerKeep.position.set(0, 3.15, -1.95);
  keepGroup.add(lowerKeep);

  for (const sy of [2.15, 4.35]) {
    const strap = createBeveledKonohaBlockMesh(8.98, 0.2, 5.56, m.steelDark, p, {
      bevel: 0.02,
      noEdges: true,
    });
    strap.position.set(0, sy, -1.95);
    keepGroup.add(strap);
  }

  // Heavy steel-trim corner buttresses + 360° side-wall armor ribs, framed mist windows & teal banners!
  for (const bx of [-4.25, 4.25]) {
    const side = Math.sign(bx);
    const buttress = createBeveledKonohaBlockMesh(0.85, 4.5, 5.65, m.concreteDark, p, {
      bevel: 0.06,
      subtleEdges: true,
    });
    buttress.position.set(bx, 3.25, -1.95);
    keepGroup.add(buttress);

    // Side-wall horizontal steel bands, vertical armor ribs & framed slit windows (eliminating blank side faces!)
    for (const sy of [2.15, 4.35]) {
      const sideBand = createBeveledKonohaBlockMesh(0.14, 0.22, 5.72, m.steelDark, p, {
        bevel: 0.015,
        noEdges: true,
      });
      sideBand.position.set(side * 4.68, sy, -1.95);
      keepGroup.add(sideBand);
    }
    for (const sz of [-3.65, -0.25]) {
      const sideRib = createBeveledKonohaBlockMesh(0.24, 4.5, 0.32, m.steelDark, p, {
        bevel: 0.02,
        noEdges: true,
      });
      sideRib.position.set(side * 4.72, 3.25, sz);
      keepGroup.add(sideRib);
    }
    addFramedWindow(
      keepGroup,
      1.65,
      1.85,
      side * 4.72,
      3.25,
      -1.95,
      m.windowGrid,
      m.steelDark,
      palettes,
      side * Math.PI * 0.5,
    );

    const sideBanner = createBeveledKonohaBlockMesh(0.06, 2.35, 0.75, m.norenTeal, p, {
      bevel: 0.01,
      noEdges: true,
    });
    sideBanner.position.set(side * 4.78, 3.45, -3.65);
    keepGroup.add(sideBanner);
  }

  // Iron-framed Watergate Portal + glowing mist-blue sconce lanterns + teal noren entrance curtains
  const gatePortal = createKonohaPortal(p, 2.4, 2.85, 0.4, 'Kiri_Watergate_Portal');
  gatePortal.position.set(0, 1.12, 0.82);
  keepGroup.add(gatePortal);

  for (const sx of [-1.52, 1.52]) {
    const sconce = createBeveledKonohaBlockMesh(0.24, 0.42, 0.24, m.steelDark, p, {
      bevel: 0.02,
      noEdges: true,
    });
    sconce.position.set(sx, 2.95, 0.88);
    keepGroup.add(sconce);

    const sGlow = makeKonohaMesh(new THREE.OctahedronGeometry(0.14, 1), CLAN_WATER_GLOW, p, {
      noEdges: true,
    });
    sGlow.position.set(sx, 3.22, 0.92);
    keepGroup.add(sGlow);
  }

  const noren = createBeveledKonohaBlockMesh(2.55, 0.78, 0.12, m.norenTeal, p, {
    bevel: 0.015,
    noEdges: true,
  });
  noren.position.set(0, 3.55, 0.96);
  keepGroup.add(noren);

  // Framed narrow vertical Kirigakure slit windows + silver clan banners + rear fortress windows
  for (const wx of [-2.85, 2.85]) {
    addFramedWindow(keepGroup, 1.32, 1.82, wx, 3.2, 0.8, m.windowGrid, m.steelDark, palettes);
    addFramedWindow(keepGroup, 1.32, 1.82, wx, 3.2, -4.68, m.windowGrid, m.steelDark, palettes, Math.PI);

    const banner = createBeveledKonohaBlockMesh(0.75, 2.75, 0.06, m.bannerSilver, p, {
      bevel: 0.01,
      noEdges: true,
    });
    banner.position.set(wx * 1.48, 3.65, 0.94);
    keepGroup.add(banner);
  }

  // Upper cylindrical mist-watch citadel core + mossy stone balcony ring
  const upperKeep = createBeveledKonohaDrumMesh(2.95, 3.25, 3.65, m.concreteLight, p, {
    radialSegments: 18,
    subtleEdges: true,
  });
  upperKeep.position.set(0, 7.02, -1.95);
  keepGroup.add(upperKeep);

  const mossBelt = createBeveledKonohaBlockMesh(9.2, 0.45, 5.8, m.mossCanopy, p, {
    bevel: 0.08,
    noEdges: true,
  });
  mossBelt.position.set(0, 5.42, -1.95);
  keepGroup.add(mossBelt);

  // Flanking twin Kirigakure plum-domed watch turrets with front & outer-side porthole windows & spire tips
  for (const tx of [-3.65, 3.65]) {
    const sign = Math.sign(tx);
    const turret = createBeveledKonohaDrumMesh(1.32, 1.48, 3.1, m.concreteTower, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    turret.position.set(tx, 6.95, -2.05);
    keepGroup.add(turret);

    // Front + outer-side glowing circular ship-style portholes
    for (const [px, pz, rotY] of [
      [tx, -0.62, 0],
      [tx + sign * 1.42, -2.05, sign * Math.PI * 0.5],
    ] as const) {
      const portholeRing = createBeveledKonohaDrumMesh(0.36, 0.36, 0.16, m.steelDark, p, {
        radialSegments: 14,
        noEdges: true,
      });
      portholeRing.rotation.x = Math.PI * 0.5;
      portholeRing.rotation.z = -rotY;
      portholeRing.position.set(px, 7.1, pz);
      keepGroup.add(portholeRing);

      const portholeGlow = createBeveledKonohaDrumMesh(0.24, 0.24, 0.18, CLAN_WATER_GLOW, p, {
        radialSegments: 12,
        noEdges: true,
      });
      portholeGlow.rotation.x = Math.PI * 0.5;
      portholeGlow.rotation.z = -rotY;
      portholeGlow.position.set(px + Math.sin(rotY) * 0.02, 7.1, pz + Math.cos(rotY) * 0.02);
      keepGroup.add(portholeGlow);
    }

    const turretDome = makeKonohaMesh(
      new THREE.SphereGeometry(1.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      m.plumRoof,
      p,
      { noEdges: true },
    );
    turretDome.position.set(tx, 8.42, -2.05);
    keepGroup.add(turretDome);

    const turretTip = createBeveledKonohaDrumMesh(0.06, 0.14, 0.72, m.steelTrim, p, {
      radialSegments: 10,
      noEdges: true,
    });
    turretTip.position.set(tx, 10.05, -2.05);
    keepGroup.add(turretTip);
  }

  // Bold Hōzuki Water-Droplet & Seven Swordsmen Crest Medallion!
  const kiriCrest = createClanCrestMedallion(
    1.08,
    0.26,
    'kiriHozuki',
    palettes,
    m.steelTrim,
    'Kiri_Hozuki_Clan_Crest',
  );
  kiriCrest.position.set(0, 6.95, 1.25);
  keepGroup.add(kiriCrest);

  addExplode(explodeLayers, keepGroup, 1.7);
  root.add(keepGroup);

  // Ribbed Indigo-Plum Main Citadel Dome with radial steel ribs & Mist Finial (~12.4m)
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Kiri_Indigo_Dome_Crown';

  const mainDome = makeKonohaMesh(
    new THREE.SphereGeometry(3.05, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    m.indigoRoof,
    p,
    { noEdges: true },
  );
  mainDome.position.set(0, 8.78, -1.95);
  crownGroup.add(mainDome);

  // 4 intersecting radial steel dome ribs giving unmistakable Kirigakure armored dome craft
  for (let r = 0; r < 4; r++) {
    const ribArc = makeKonohaMesh(
      new THREE.TorusGeometry(3.08, 0.065, 8, 24, Math.PI),
      m.steelDark,
      p,
      { noEdges: true },
    );
    ribArc.position.set(0, 8.78, -1.95);
    ribArc.rotation.y = (r / 4) * Math.PI;
    crownGroup.add(ribArc);
  }

  const spire = createBeveledKonohaDrumMesh(0.12, 0.28, 1.5, m.steelTrim, p, {
    radialSegments: 12,
    noEdges: true,
  });
  spire.position.set(0, 11.65, -1.95);
  crownGroup.add(spire);

  addExplode(explodeLayers, crownGroup, 3.1);
  root.add(crownGroup);

  // Windswept Kirigakure mist pine on right rocky bank
  const mistPine = buildAAANiwakiPine({ species: 'kiriPine', scale: 0.95, seed: 52, windswept: true });
  mistPine.position.set(3.85, 0.72, 2.95);
  root.add(mistPine);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// 7. HIDDEN STONE — KAMIZURU & EXPLOSION CORPS CLAN BASTION (IWAGAKURE HQ)
// ============================================================================
function buildIwaKamizuruExplosionClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const iwa = palettes.iwa;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_31_Kamizuru_Explosion_Clan_HQ';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stratified hexagonal basalt & canyon-rock bastion foundation
  const baseGroup = new THREE.Group();
  baseGroup.name = 'Iwa_Bastion_Plinth';

  const plinth = createBeveledKonohaBlockMesh(11.6, 0.85, 11.6, iwa.canyonCrag, p, {
    bevel: 0.1,
    subtleEdges: true,
  });
  plinth.position.y = 0.425;
  baseGroup.add(plinth);

  const yard = createBeveledKonohaBlockMesh(10.6, 0.16, 10.6, iwa.cobblePlaza, p, {
    bevel: 0.04,
    noEdges: true,
  });
  yard.position.y = 0.92;
  baseGroup.add(yard);

  // Outdoor Explosion Corps Clay-Detonation Kiln with chimney & Sculpted White Clay Bird Monument!
  const kilnBase = createBeveledKonohaDrumMesh(1.35, 1.55, 1.35, iwa.beehiveStone, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  kilnBase.position.set(-3.25, 1.65, 3.05);
  baseGroup.add(kilnBase);

  const kilnChimney = createBeveledKonohaDrumMesh(0.46, 0.72, 1.15, iwa.terracottaRoof, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  kilnChimney.position.set(-3.25, 2.75, 2.75);
  baseGroup.add(kilnChimney);

  const kilnFire = makeKonohaMesh(new THREE.OctahedronGeometry(0.42, 1), CLAN_GOLD_CHAKRA_GLOW, p, {
    noEdges: true,
  });
  kilnFire.position.set(-3.25, 2.48, 3.45);
  baseGroup.add(kilnFire);

  // Sculpted White Detonating Clay Bird (curled neck, crested head, tail & swept wings — Deidara tribute!)
  const birdPedestal = createBeveledKonohaBlockMesh(1.52, 1.18, 1.52, iwa.strataStone, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  birdPedestal.position.set(3.25, 1.55, 2.95);
  baseGroup.add(birdPedestal);

  const pedTrim = createBeveledKonohaBlockMesh(1.66, 0.16, 1.66, iwa.crimsonTrim, p, {
    bevel: 0.02,
    noEdges: true,
  });
  pedTrim.position.set(3.25, 2.15, 2.95);
  baseGroup.add(pedTrim);

  const clayBirdBody = makeKonohaMesh(new THREE.SphereGeometry(0.55, 14, 12), CLAN_WHITE_CLAY_MAT, p, {
    noEdges: true,
    name: 'Explosion_Corps_Clay_Bird',
  });
  clayBirdBody.scale.set(0.85, 0.72, 1.55);
  clayBirdBody.position.set(3.25, 2.52, 2.95);
  baseGroup.add(clayBirdBody);

  const birdNeck = createBeveledKonohaDrumMesh(0.14, 0.24, 0.65, CLAN_WHITE_CLAY_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  birdNeck.rotation.x = 0.35;
  birdNeck.position.set(3.25, 2.96, 3.55);
  baseGroup.add(birdNeck);

  const birdHead = makeKonohaMesh(new THREE.SphereGeometry(0.22, 12, 10), CLAN_WHITE_CLAY_MAT, p, {
    noEdges: true,
  });
  birdHead.scale.set(0.9, 0.85, 1.35);
  birdHead.position.set(3.25, 3.3, 3.74);
  baseGroup.add(birdHead);

  const birdTail = createBeveledKonohaBlockMesh(0.65, 0.12, 0.78, CLAN_WHITE_CLAY_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  birdTail.position.set(3.25, 2.68, 2.08);
  birdTail.rotation.x = -0.22;
  baseGroup.add(birdTail);

  for (const sx of [-1, 1]) {
    const wing = createBeveledKonohaBlockMesh(1.25, 0.14, 0.68, CLAN_WHITE_CLAY_MAT, p, {
      bevel: 0.03,
      noEdges: true,
    });
    wing.position.set(3.25 + sx * 0.82, 2.74, 2.95);
    wing.rotation.z = sx * 0.34;
    baseGroup.add(wing);
  }

  // Deidara's Outdoor Clay Sculptor's Bench with Mini White Detonating Clay Spider & Clay Owl beside the kiln
  const clayBench = createBeveledKonohaBlockMesh(1.45, 0.78, 0.78, iwa.stoneDark, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  clayBench.position.set(-1.35, 1.38, 2.95);
  baseGroup.add(clayBench);

  const claySpider = makeKonohaMesh(new THREE.SphereGeometry(0.18, 10, 8), CLAN_WHITE_CLAY_MAT, p, {
    noEdges: true,
  });
  claySpider.scale.set(1.2, 0.7, 1.2);
  claySpider.position.set(-1.62, 1.88, 2.98);
  baseGroup.add(claySpider);

  const clayOwl = createBeveledKonohaDrumMesh(0.14, 0.2, 0.44, CLAN_WHITE_CLAY_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  clayOwl.position.set(-1.02, 1.98, 2.92);
  baseGroup.add(clayOwl);

  // Twin carved front bastion gate piers with glowing amber fire braziers & central stone approach steps
  const iwaGateFlames: THREE.Mesh[] = [kilnFire];
  for (const gx of [-1.85, 1.85]) {
    const gPier = createBeveledKonohaBlockMesh(0.95, 2.25, 0.95, iwa.strataStone, p, {
      bevel: 0.06,
      subtleEdges: true,
    });
    gPier.position.set(gx, 2.05, 5.02);
    baseGroup.add(gPier);

    const gCap = createBeveledKonohaBlockMesh(1.08, 0.16, 1.08, iwa.crimsonTrim, p, {
      bevel: 0.02,
      noEdges: true,
    });
    gCap.position.set(gx, 3.16, 5.02);
    baseGroup.add(gCap);

    const gFlame = makeKonohaMesh(new THREE.OctahedronGeometry(0.26, 1), CLAN_GOLD_CHAKRA_GLOW, p, {
      noEdges: true,
    });
    gFlame.position.set(gx, 3.4, 5.02);
    baseGroup.add(gFlame);
    iwaGateFlames.push(gFlame);
  }
  for (let s = 0; s < 3; s++) {
    const step = createBeveledKonohaBlockMesh(2.75, 0.24, 0.48, iwa.strataStone, p, {
      bevel: 0.02,
      noEdges: true,
    });
    step.position.set(0, 0.12 + s * 0.24, 5.5 - s * 0.34);
    baseGroup.add(step);
  }
  root.add(baseGroup);

  // Carved Stratified Monolith & Stepped Beehive-Spire Clan Bastion
  const fortGroup = new THREE.Group();
  fortGroup.name = 'Iwa_Stepped_Monolith_Bastion';

  const tier1 = createBeveledKonohaBlockMesh(9.2, 4.15, 5.8, iwa.strataStone, p, {
    bevel: 0.12,
    subtleEdges: true,
  });
  tier1.position.set(0, 3.05, -1.75);
  fortGroup.add(tier1);

  // Heavy battered crimson-trimmed stone corner buttresses + hanging crimson Iwa banners
  for (const bx of [-4.45, 4.45]) {
    const buttress = createBeveledKonohaBlockMesh(1.05, 4.55, 6.1, iwa.stoneDark, p, {
      bevel: 0.1,
      subtleEdges: true,
    });
    buttress.position.set(bx, 3.2, -1.75);
    fortGroup.add(buttress);

    const iwaBanner = createBeveledKonohaBlockMesh(0.68, 2.45, 0.06, iwa.crimsonTrim, p, {
      bevel: 0.01,
      noEdges: true,
    });
    iwaBanner.position.set(bx, 3.35, 1.38);
    fortGroup.add(iwaBanner);
  }

  // Terracotta crimson trim belt & recessed heavy stone fortress portal
  const crimsonBelt = createBeveledKonohaBlockMesh(9.5, 0.42, 6.1, iwa.crimsonTrim, p, {
    bevel: 0.05,
    noEdges: true,
  });
  crimsonBelt.position.set(0, 5.18, -1.75);
  fortGroup.add(crimsonBelt);

  const portal = createKonohaPortal(p, 2.45, 2.85, 0.42, 'Iwa_Bastion_Portal');
  portal.position.set(0, 1.0, 1.2);
  fortGroup.add(portal);

  for (const wx of [-2.95, 2.95]) {
    addFramedWindow(fortGroup, 1.22, 1.72, wx, 3.15, 1.18, iwa.slitWindow, iwa.stoneDark, palettes);
    addFramedWindow(fortGroup, 1.22, 1.72, wx, 3.15, -4.68, iwa.slitWindow, iwa.stoneDark, palettes, Math.PI);
  }
  // 360° Side-wall fortress slit windows & carved bastion merlon crenellations crowning the lower parapet
  for (const side of [-1, 1]) {
    addFramedWindow(
      fortGroup,
      1.65,
      1.72,
      side * 5.0,
      3.15,
      -1.75,
      iwa.slitWindow,
      iwa.crimsonTrim,
      palettes,
      side * Math.PI * 0.5,
    );
    addFramedWindow(
      fortGroup,
      1.35,
      1.45,
      side * 3.22,
      7.05,
      -1.85,
      iwa.slitWindow,
      iwa.stoneDark,
      palettes,
      side * Math.PI * 0.5,
    );
  }
  for (const mx of [-3.8, -2.0, 2.0, 3.8]) {
    const merlon = createBeveledKonohaBlockMesh(0.85, 0.42, 0.48, iwa.strataStone, p, {
      bevel: 0.04,
      noEdges: true,
    });
    merlon.position.set(mx, 5.56, 0.96);
    fortGroup.add(merlon);
  }

  // Second-Story Carved Stepped Monolith Citadel + Concentric Terraced Beehive Bastion Towers
  const tier2 = createBeveledKonohaBlockMesh(6.4, 3.45, 4.5, iwa.beehiveStone, p, {
    bevel: 0.12,
    subtleEdges: true,
  });
  tier2.position.set(0, 7.05, -1.85);
  fortGroup.add(tier2);

  for (const tx of [-3.65, 3.65]) {
    const beehiveTower = createBeveledKonohaDrumMesh(1.15, 1.58, 4.85, iwa.beehiveStone, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    beehiveTower.position.set(tx, 7.55, -2.05);
    fortGroup.add(beehiveTower);

    for (const ry of [6.4, 8.2]) {
      const collar = createBeveledKonohaDrumMesh(1.48, 1.52, 0.24, iwa.crimsonTrim, p, {
        radialSegments: 12,
        noEdges: true,
      });
      collar.position.set(tx, ry, -2.05);
      fortGroup.add(collar);
    }

    const towerRoof = createBeveledKonohaDrumMesh(0.55, 1.25, 1.05, iwa.terracottaRoof, p, {
      radialSegments: 12,
      noEdges: true,
    });
    towerRoof.position.set(tx, 10.42, -2.05);
    fortGroup.add(towerRoof);
  }

  // Monumental Kamizuru & Explosion Corps ("爆") Clan Crest Plaque!
  const iwaCrest = createClanCrestMedallion(
    1.1,
    0.26,
    'iwaKamizuru',
    palettes,
    CLAN_GOLD_MAT,
    'Iwa_Explosion_Clan_Crest',
  );
  iwaCrest.position.set(0, 6.95, 0.56);
  fortGroup.add(iwaCrest);

  addExplode(explodeLayers, fortGroup, 1.7);
  root.add(fortGroup);

  // Towering Terracotta-Crowned Iwagakure Beehive Pinnacle (~12.95m)
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Iwa_Beehive_Pinnacle_Crown';

  const capRoof = createBeveledKonohaBlockMesh(7.1, 0.72, 5.1, iwa.terracottaRoof, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  capRoof.position.set(0, 9.1, -1.85);
  crownGroup.add(capRoof);

  const pinnacle = createBeveledKonohaDrumMesh(1.25, 2.35, 3.25, iwa.strataStone, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  pinnacle.position.set(0, 11.02, -1.85);
  crownGroup.add(pinnacle);

  const midPinnacleRing = createBeveledKonohaDrumMesh(1.92, 1.98, 0.24, iwa.crimsonTrim, p, {
    radialSegments: 8,
    noEdges: true,
  });
  midPinnacleRing.position.set(0, 10.95, -1.85);
  crownGroup.add(midPinnacleRing);

  const pinnacleCap = createBeveledKonohaDrumMesh(0.45, 1.38, 0.65, iwa.terracottaRoof, p, {
    radialSegments: 8,
    noEdges: true,
  });
  pinnacleCap.position.set(0, 12.65, -1.85);
  crownGroup.add(pinnacleCap);

  addExplode(explodeLayers, crownGroup, 3.1);
  root.add(crownGroup);

  // Hardy Canyon Juniper on courtyard front-left edge
  const juniper = buildAAACanyonJuniper({ scale: 0.92, seed: 39 });
  juniper.position.set(-4.35, 0.95, 4.2);
  root.add(juniper);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      iwaGateFlames.forEach((f, idx) => {
        f.rotation.y = t * (1.8 + idx * 0.4);
        const s = 0.92 + Math.sin(t * 7.2 + idx * 1.9) * 0.12;
        f.scale.setScalar(s);
      });
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: iwaGateFlames,
    animatedHooks,
  };
}

// ============================================================================
// 8. HIDDEN RAIN — FŪMA & AMEGAKURE RAIN-GUARD CLAN SPIRE HQ
// ============================================================================
function buildAmeFumaRainClanHQ(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const a = palettes.ame;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Ame_58_Fuma_Rain_Clan_HQ';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Wet-cobble & steel-grate industrial Amegakure plinth
  const baseGroup = new THREE.Group();
  baseGroup.name = 'Ame_Clan_Floodwall_Plinth';

  const plinth = createBeveledKonohaBlockMesh(11.6, 0.72, 11.6, a.slateDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  plinth.position.y = 0.36;
  baseGroup.add(plinth);

  const wetDeck = createBeveledKonohaBlockMesh(10.8, 0.14, 10.8, a.wetCobble, p, {
    bevel: 0.03,
    noEdges: true,
  });
  wetDeck.position.y = 0.76;
  baseGroup.add(wetDeck);

  // Front wet-steel grating trench & twin industrial rain-catchment cisterns
  const grateStrip = createBeveledKonohaBlockMesh(6.2, 0.12, 1.65, a.steelGrate, p, {
    bevel: 0.02,
    noEdges: true,
  });
  grateStrip.position.set(0, 0.84, 3.65);
  baseGroup.add(grateStrip);

  for (const cx of [-4.1, 4.1]) {
    const cistern = createBeveledKonohaDrumMesh(1.15, 1.15, 2.35, a.rivetedSteel, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    cistern.position.set(cx, 1.98, 3.35);
    baseGroup.add(cistern);

    // Flanged steel pressure bands & front red valve wheel on each rainwater cistern
    for (const cy of [1.4, 2.55]) {
      const band = createBeveledKonohaDrumMesh(1.22, 1.22, 0.14, a.steelTrim, p, {
        radialSegments: 16,
        noEdges: true,
      });
      band.position.set(cx, cy, 3.35);
      baseGroup.add(band);
    }

    const valveWheel = makeKonohaMesh(new THREE.TorusGeometry(0.24, 0.045, 8, 14), CLAN_CRIMSON_LACQUER_MAT, p, {
      noEdges: true,
    });
    valveWheel.position.set(cx, 1.95, 4.56);
    baseGroup.add(valveWheel);

    const pipeOut = createBeveledKonohaDrumMesh(0.24, 0.24, 2.4, a.pipeVerdigris, p, {
      radialSegments: 12,
      noEdges: true,
    });
    pipeOut.rotation.x = Math.PI * 0.5;
    pipeOut.position.set(cx, 2.45, 1.85);
    baseGroup.add(pipeOut);
  }
  root.add(baseGroup);

  // Brutalist Pipe-Wrapped Amegakure Clan Bastion Tower + Catwalk Gallery (show-accurate pipe organs!)
  const towerGroup = new THREE.Group();
  towerGroup.name = 'Ame_Fuma_Pipe_Bastion_Tower';

  const lowerBlock = createBeveledKonohaBlockMesh(8.6, 4.85, 6.2, a.slateConcrete, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  lowerBlock.position.set(0, 3.22, -1.25);
  towerGroup.add(lowerBlock);

  // Armored recessed steel gate + cantilevered corrugated rain canopy with diagonal support struts
  const gatePortal = createKonohaPortal(p, 2.45, 2.95, 0.4, 'Ame_Fuma_Portal');
  gatePortal.position.set(0, 0.84, 1.92);
  towerGroup.add(gatePortal);

  const canopy = createBeveledKonohaBlockMesh(4.6, 0.32, 1.85, a.corrugatedDark, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  canopy.position.set(0, 4.05, 2.55);
  canopy.rotation.x = 0.16;
  towerGroup.add(canopy);

  for (const sx of [-1.95, 1.95]) {
    const strut = createBeveledKonohaDrumMesh(0.08, 0.08, 1.65, a.steelTrim, p, {
      radialSegments: 8,
      noEdges: true,
    });
    strut.rotation.x = 0.72;
    strut.position.set(sx, 3.45, 2.42);
    towerGroup.add(strut);
  }

  // Glowing industrial hydro-pressure gauge consoles flanking the armored portal
  for (const gx of [-1.72, 1.72]) {
    const panel = createBeveledKonohaBlockMesh(0.52, 0.85, 0.18, a.slateDark, p, {
      bevel: 0.02,
      noEdges: true,
    });
    panel.position.set(gx, 2.35, 1.92);
    towerGroup.add(panel);

    const screen = createBeveledKonohaBlockMesh(0.32, 0.36, 0.06, CLAN_LIGHTNING_CYAN_GLOW, p, {
      bevel: 0.008,
      noEdges: true,
    });
    screen.position.set(gx, 2.48, 2.02);
    towerGroup.add(screen);
  }

  // Dense Anime-Accurate Amegakure Vertical Pipe Organs, 90° Flanged Elbows & Side Facade Blast Windows!
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const pipeMat = i % 2 === 0 ? a.pipeVerdigris : a.pipeCopperRust;
      const pipeH = 8.8 + (i % 2) * 2.1;
      const px = side * (4.42 + (i % 2) * 0.22);
      const pz = -3.1 + i * 1.45;
      const pipe = createBeveledKonohaDrumMesh(0.26, 0.26, pipeH, pipeMat, p, {
        radialSegments: 12,
        noEdges: true,
      });
      pipe.position.set(px, 0.82 + pipeH * 0.5, pz);
      towerGroup.add(pipe);

      // Horizontal flanged pipe clamps every 2.8m
      for (const cy of [3.2, 6.2, 8.8]) {
        if (cy < 0.8 + pipeH) {
          const flange = createBeveledKonohaDrumMesh(0.35, 0.35, 0.14, a.steelTrim, p, {
            radialSegments: 12,
            noEdges: true,
          });
          flange.position.set(px, cy, pz);
          towerGroup.add(flange);
        }
      }
    }

    // Horizontal anime-reference verdigris manifold pipe wrapping across each flank with flanged elbow bends!
    const sideManifold = createBeveledKonohaDrumMesh(0.22, 0.22, 5.2, a.pipeVerdigris, p, {
      radialSegments: 10,
      noEdges: true,
    });
    sideManifold.rotation.x = Math.PI * 0.5;
    sideManifold.position.set(side * 4.55, 4.45, -1.25);
    towerGroup.add(sideManifold);

    const elbowJoint = makeKonohaMesh(new THREE.SphereGeometry(0.27, 10, 8), a.pipeVerdigris, p, {
      noEdges: true,
    });
    elbowJoint.position.set(side * 4.55, 4.45, 1.35);
    towerGroup.add(elbowJoint);

    // 360° Side-wall framed rain-slit windows on the upper riveted steel command tower
    addFramedWindow(
      towerGroup,
      2.15,
      1.95,
      side * 3.12,
      8.25,
      -1.25,
      a.warmWindowGlow,
      a.slateDark,
      palettes,
      side * Math.PI * 0.5,
    );

    // Front corner twin verdigris conduit pipes climbing right beside the facade
    for (let f = 0; f < 2; f++) {
      const fpX = side * (3.15 + f * 0.52);
      const fpH = 10.2 - f * 1.2;
      const fPipe = createBeveledKonohaDrumMesh(0.2, 0.2, fpH, a.pipeVerdigris, p, {
        radialSegments: 10,
        noEdges: true,
      });
      fPipe.position.set(fpX, 0.82 + fpH * 0.5, 1.98);
      towerGroup.add(fPipe);
    }

    // Diagonal steel catwalk under-bracing struts
    const cwBrace = createBeveledKonohaDrumMesh(0.08, 0.08, 1.55, a.steelTrim, p, {
      radialSegments: 8,
      noEdges: true,
    });
    cwBrace.rotation.x = 0.78;
    cwBrace.position.set(side * 3.45, 5.15, 2.32);
    towerGroup.add(cwBrace);
  }

  // Elevated grated steel balcony catwalk with open industrial steel-truss safety railing!
  const catwalk = createBeveledKonohaBlockMesh(9.2, 0.26, 1.45, a.steelGrate, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  catwalk.position.set(0, 5.75, 2.25);
  towerGroup.add(catwalk);

  addOpenBalustrade(towerGroup, {
    length: 9.05,
    height: 0.92,
    x: 0,
    y: 5.88,
    z: 2.9,
    postCount: 12,
    railMat: a.steelTrim,
    postMat: a.rivetedSteel,
    palettes,
  });

  // Upper stepped brutalist surveillance & clan-command spire with cantilevered concrete drip-ledges
  const upperTower = createBeveledKonohaBlockMesh(6.2, 5.15, 4.8, a.rivetedSteel, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  upperTower.position.set(0, 8.22, -1.25);
  towerGroup.add(upperTower);

  // Cantilevered brutalist concrete rain-deflector drip ledge + protruding corner rain-gutter spouts
  const dripLedge = createBeveledKonohaBlockMesh(6.85, 0.34, 5.45, a.slateConcrete, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  dripLedge.position.set(0, 9.72, -1.25);
  towerGroup.add(dripLedge);

  for (const sx of [-3.45, 3.45]) {
    for (const sz of [1.45, -3.95]) {
      const spout = createBeveledKonohaBlockMesh(0.24, 0.16, 0.72, a.steelTrim, p, {
        bevel: 0.015,
        noEdges: true,
      });
      spout.position.set(sx, 9.68, sz);
      towerGroup.add(spout);
    }
  }

  for (const wx of [-1.95, 1.95]) {
    addFramedWindow(towerGroup, 1.26, 2.05, wx, 8.25, 1.2, a.warmWindowGlow, a.slateDark, palettes);
    addFramedWindow(towerGroup, 1.26, 2.05, wx, 8.25, -3.68, a.warmWindowGlow, a.slateDark, palettes, Math.PI);
  }

  // Giant Illuminated Amegakure Rain-Guard & Fūma Clan Crest Medallion!
  const ameCrest = createClanCrestMedallion(
    1.15,
    0.28,
    'ameFuma',
    palettes,
    a.steelTrim,
    'Ame_Fuma_Clan_Crest',
  );
  ameCrest.position.set(0, 8.25, 1.32);
  towerGroup.add(ameCrest);

  addExplode(explodeLayers, towerGroup, 1.8);
  root.add(towerGroup);

  // Industrial Cantilevered Rain-Crown, Rotating 4-Blade Fūma Shuriken Emblem, Cross-Masts & Beacons (~15.0m)
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Ame_Fuma_Surveillance_Crown';

  const crownCap = createBeveledKonohaBlockMesh(7.2, 0.85, 5.6, a.slateDark, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  crownCap.position.set(0, 11.18, -1.25);
  crownGroup.add(crownCap);

  const spireBase = createBeveledKonohaBlockMesh(3.4, 1.85, 3.2, a.rivetedSteel, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  spireBase.position.set(0, 12.48, -1.25);
  crownGroup.add(spireBase);

  // Twin stepped industrial side utility pods & glowing crimson corner aviation warning lights!
  for (const mx of [-1, 1]) {
    const sidePod = createBeveledKonohaBlockMesh(1.05, 1.25, 1.45, a.slateConcrete, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    sidePod.position.set(mx * 2.35, 12.15, -1.25);
    crownGroup.add(sidePod);

    const warnLight = makeKonohaMesh(new THREE.SphereGeometry(0.14, 10, 8), CLAN_CRIMSON_NEON_GLOW, p, {
      noEdges: true,
    });
    warnLight.position.set(mx * 3.35, 10.72, 1.38);
    crownGroup.add(warnLight);

    // Twin anime-accurate angled Amegakure communications cross-masts jutting from the crown spire
    const mast = createBeveledKonohaDrumMesh(0.055, 0.075, 2.65, a.steelTrim, p, {
      radialSegments: 8,
      noEdges: true,
    });
    mast.rotation.z = mx * -1.18;
    mast.position.set(mx * 2.25, 12.85, -1.25);
    crownGroup.add(mast);
  }

  const antenna = createBeveledKonohaDrumMesh(0.12, 0.24, 1.55, a.steelTrim, p, {
    radialSegments: 10,
    noEdges: true,
  });
  antenna.position.set(0, 14.08, -1.25);
  crownGroup.add(antenna);

  // Rotating 4-Blade Steel Fūma Shuriken Emblem spinning around the summit mast!
  const fumaRotor = new THREE.Group();
  fumaRotor.position.set(0, 13.72, -1.25);
  for (let b = 0; b < 4; b++) {
    const ang = (b / 4) * Math.PI * 2;
    const blade = createBeveledKonohaBlockMesh(0.85, 0.08, 0.22, CLAN_STEEL_BLADE_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    blade.position.set(Math.cos(ang) * 0.56, 0, Math.sin(ang) * 0.56);
    blade.rotation.y = -ang + 0.25;
    fumaRotor.add(blade);
  }
  crownGroup.add(fumaRotor);

  const beacon = makeKonohaMesh(new THREE.OctahedronGeometry(0.32, 1), CLAN_CRIMSON_NEON_GLOW, p, {
    noEdges: true,
    name: 'Ame_Clan_Surveillance_Beacon',
  });
  beacon.position.set(0, 14.72, -1.25);
  crownGroup.add(beacon);

  const cyanRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.55, 0.07, 8, 22),
    CLAN_LIGHTNING_CYAN_GLOW,
    p,
    { noEdges: true, name: 'Ame_Clan_Radar_Ring' },
  );
  cyanRing.rotation.x = Math.PI * 0.5;
  cyanRing.position.set(0, 14.15, -1.25);
  crownGroup.add(cyanRing);

  addExplode(explodeLayers, crownGroup, 3.2);
  root.add(crownGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      beacon.rotation.y = t * 2.1;
      const pulse = 0.88 + Math.sin(t * 4.5) * 0.2;
      beacon.scale.setScalar(pulse);
      cyanRing.rotation.z = t * 1.6;
      fumaRotor.rotation.y = -t * 1.15;
    },
  ];

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [beacon, cyanRing],
    animatedHooks,
  };
}

export function buildClanHeadquartersPiece(
  pieceId: NarutoPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'konohaUchihaClanHQ':
      return buildKonohaUchihaClanHQ(palettes);
    case 'konohaHyugaClanHQ':
      return buildKonohaHyugaClanHQ(palettes);
    case 'konohaUzumakiClanHQ':
      return buildKonohaUzumakiClanHQ(palettes);
    case 'kumoYotsukiKillerBeeClanHQ':
      return buildKumoYotsukiKillerBeeClanHQ(palettes);
    case 'sunaKazekagePuppetClanHQ':
      return buildSunaKazekagePuppetClanHQ(palettes);
    case 'kiriHozukiYukiClanHQ':
      return buildKiriHozukiYukiClanHQ(palettes);
    case 'iwaKamizuruExplosionClanHQ':
      return buildIwaKamizuruExplosionClanHQ(palettes);
    case 'ameFumaRainClanHQ':
      return buildAmeFumaRainClanHQ(palettes);
    default:
      return null;
  }
}
