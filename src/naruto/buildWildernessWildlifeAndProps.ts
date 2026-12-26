import * as THREE from 'three';
import { WildsPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import { KonohaMaterialPalette } from './konohaMaterials';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createChiseledRockMesh,
  createFittedGrassCapMesh,
  createKonohaLantern,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import {
  buildAAABambooStalk,
  buildAAABroadleafTree,
  buildAAABush,
  buildAAACanalReedTussock,
  buildAAAFoliageTuftCluster,
  buildAAAGrassCluster,
  buildAAALilyPadWithLotus,
  buildAAAMushroomCluster,
  buildAAANiwakiPine,
  buildAAAPebbleCluster,
  buildAAARainforestFern,
} from './narutoFoliageEngine';

// ============================================================================
// ANIME-INSPIRED PASTEL MATERIALS (SHARED & DISPOSABLE-SAFE STATIC PALETTE)
// ============================================================================

const PASTEL_LAGOON_WATER_MAT = new THREE.MeshStandardMaterial({
  color: 0x45bad6,
  emissive: 0x167896,
  emissiveIntensity: 0.14,
  roughness: 0.14,
  metalness: 0.08,
  transparent: true,
  opacity: 0.56,
});

const PASTEL_DEEP_BED_MAT = new THREE.MeshStandardMaterial({
  color: 0x226a86,
  roughness: 0.72,
  metalness: 0.04,
});

const PASTEL_RIPPLE_MAT = new THREE.MeshStandardMaterial({
  color: 0xeafcff,
  emissive: 0x7dd3fc,
  emissiveIntensity: 0.35,
  roughness: 0.2,
  metalness: 0.04,
  transparent: true,
  opacity: 0.78,
});

const PASTEL_WATER_STREAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xdff8ff,
  emissive: 0x56cfe1,
  emissiveIntensity: 0.32,
  roughness: 0.16,
  metalness: 0.06,
  transparent: true,
  opacity: 0.85,
});

const PASTEL_MEADOW_GRASS_MAT = new THREE.MeshStandardMaterial({
  color: 0x6db062,
  roughness: 0.84,
  metalness: 0.02,
});

const PASTEL_MOSS_MAT = new THREE.MeshStandardMaterial({
  color: 0x5a9a52,
  roughness: 0.86,
  metalness: 0.02,
});

const PASTEL_SANDSTONE_MAT = new THREE.MeshStandardMaterial({
  color: 0xc2a27a,
  roughness: 0.82,
  metalness: 0.03,
});

const PASTEL_WARM_STRATA_MAT = new THREE.MeshStandardMaterial({
  color: 0xa6805a,
  roughness: 0.84,
  metalness: 0.03,
});

const PASTEL_SLATE_ROCK_MAT = new THREE.MeshStandardMaterial({
  color: 0x758896,
  roughness: 0.8,
  metalness: 0.05,
});

const PASTEL_PEBBLE_MAT = new THREE.MeshStandardMaterial({
  color: 0x9ea79f,
  roughness: 0.76,
  metalness: 0.04,
});

const PASTEL_BAMBOO_GREEN_MAT = new THREE.MeshStandardMaterial({
  color: 0x74b558,
  roughness: 0.56,
  metalness: 0.04,
});

const PASTEL_BAMBOO_NODE_MAT = new THREE.MeshStandardMaterial({
  color: 0xb0cc84,
  roughness: 0.62,
  metalness: 0.03,
});

const PASTEL_PARCHMENT_MAT = new THREE.MeshStandardMaterial({
  color: 0xf0deb8,
  roughness: 0.74,
  metalness: 0.02,
});

const PASTEL_SCROLL_CREAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xfaefd6,
  roughness: 0.7,
  metalness: 0.02,
});

const PASTEL_LACQUER_VERMILION_MAT = new THREE.MeshStandardMaterial({
  color: 0xd95344,
  roughness: 0.36,
  metalness: 0.08,
});

const PASTEL_GOLD_TRIM_MAT = new THREE.MeshStandardMaterial({
  color: 0xe8b94d,
  roughness: 0.3,
  metalness: 0.42,
});

const PASTEL_INK_CHARCOAL_MAT = new THREE.MeshStandardMaterial({
  color: 0x2c2f3b,
  roughness: 0.68,
  metalness: 0.05,
});

const PASTEL_CHAKRA_CYAN_MAT = new THREE.MeshStandardMaterial({
  color: 0x5eeeff,
  emissive: 0x1fc8eb,
  emissiveIntensity: 0.88,
  roughness: 0.16,
  metalness: 0.08,
  transparent: true,
  opacity: 0.86,
});

const PASTEL_CHAKRA_PILLAR_MAT = new THREE.MeshStandardMaterial({
  color: 0x80f2ff,
  emissive: 0x22b8e6,
  emissiveIntensity: 0.5,
  roughness: 0.2,
  metalness: 0.05,
  transparent: true,
  opacity: 0.36,
});

const PASTEL_QUARTZ_CYAN_MAT = new THREE.MeshStandardMaterial({
  color: 0x55dcd2,
  emissive: 0x1fb2a8,
  emissiveIntensity: 0.38,
  roughness: 0.18,
  metalness: 0.14,
});

const PASTEL_QUARTZ_ROSE_MAT = new THREE.MeshStandardMaterial({
  color: 0xef8cb0,
  emissive: 0xd45b88,
  emissiveIntensity: 0.34,
  roughness: 0.2,
  metalness: 0.12,
});

const PASTEL_CRYSTAL_LAVENDER_MAT = new THREE.MeshStandardMaterial({
  color: 0xa98ee8,
  emissive: 0x7654cc,
  emissiveIntensity: 0.36,
  roughness: 0.2,
  metalness: 0.14,
});

const SCROLL_ELEMENT_MATS = [
  new THREE.MeshStandardMaterial({ color: 0xde6456, roughness: 0.58, metalness: 0.05 }), // Fire coral
  new THREE.MeshStandardMaterial({ color: 0x59b2d9, roughness: 0.58, metalness: 0.05 }), // Water sky
  new THREE.MeshStandardMaterial({ color: 0x6ec288, roughness: 0.58, metalness: 0.05 }), // Wind mint
  new THREE.MeshStandardMaterial({ color: 0xe8bc54, roughness: 0.58, metalness: 0.05 }), // Lightning gold
  new THREE.MeshStandardMaterial({ color: 0xb0825e, roughness: 0.62, metalness: 0.04 }), // Earth terracotta
];

// Wildlife materials (rich anime pastel tones)
const KOI_WHITE_MAT = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.28, metalness: 0.06 });
const KOI_VERMILION_MAT = new THREE.MeshStandardMaterial({ color: 0xe84f35, roughness: 0.26, metalness: 0.06 });
const KOI_GOLD_MAT = new THREE.MeshStandardMaterial({ color: 0xf5b632, roughness: 0.24, metalness: 0.14 });
const KOI_CORAL_MAT = new THREE.MeshStandardMaterial({ color: 0xf07a68, roughness: 0.26, metalness: 0.06 });
const KOI_ASAGI_MAT = new THREE.MeshStandardMaterial({ color: 0x5488c8, roughness: 0.26, metalness: 0.08 });

const FOX_FUR_APRICOT_MAT = new THREE.MeshStandardMaterial({ color: 0xe8955c, roughness: 0.74, metalness: 0.02 });
const FOX_FUR_CREAM_MAT = new THREE.MeshStandardMaterial({ color: 0xf9eedb, roughness: 0.76, metalness: 0.02 });
const FOX_SOCK_PLUM_MAT = new THREE.MeshStandardMaterial({ color: 0x4c424c, roughness: 0.72, metalness: 0.04 });
const FOX_EYE_AMBER_MAT = new THREE.MeshStandardMaterial({
  color: 0xf6c358,
  emissive: 0xc88a1e,
  emissiveIntensity: 0.25,
  roughness: 0.22,
  metalness: 0.08,
});

const CRANE_WHITE_MAT = new THREE.MeshStandardMaterial({ color: 0xfbf9f5, roughness: 0.62, metalness: 0.02 });
const CRANE_SLATE_MAT = new THREE.MeshStandardMaterial({ color: 0x434a59, roughness: 0.64, metalness: 0.05 });
const CRANE_CROWN_RED_MAT = new THREE.MeshStandardMaterial({ color: 0xe85d64, roughness: 0.45, metalness: 0.04 });
const CRANE_BEAK_MAT = new THREE.MeshStandardMaterial({ color: 0xd9c273, roughness: 0.48, metalness: 0.06 });

const TURTLE_SHELL_MAT = new THREE.MeshStandardMaterial({ color: 0x6f9b6f, roughness: 0.56, metalness: 0.05 });
const TURTLE_SKIN_MAT = new THREE.MeshStandardMaterial({ color: 0x99b885, roughness: 0.66, metalness: 0.02 });

const STAG_COAT_FAWN_MAT = new THREE.MeshStandardMaterial({ color: 0xcf9b6e, roughness: 0.74, metalness: 0.02 });
const STAG_COAT_CREAM_MAT = new THREE.MeshStandardMaterial({ color: 0xf6ebd6, roughness: 0.76, metalness: 0.02 });
const STAG_ANTLER_IVORY_MAT = new THREE.MeshStandardMaterial({ color: 0xeee2ca, roughness: 0.58, metalness: 0.04 });
const STAG_HOOF_MAT = new THREE.MeshStandardMaterial({ color: 0x453b37, roughness: 0.52, metalness: 0.08 });

const SONGBIRD_SKY_MAT = new THREE.MeshStandardMaterial({ color: 0x7cc4f2, roughness: 0.55, metalness: 0.04 });
const BUTTERFLY_PINK_MAT = new THREE.MeshStandardMaterial({
  color: 0xfbb6d2,
  emissive: 0xe67da8,
  emissiveIntensity: 0.24,
  roughness: 0.4,
  side: THREE.DoubleSide,
});
const BUTTERFLY_MINT_MAT = new THREE.MeshStandardMaterial({
  color: 0x9beedb,
  emissive: 0x49c9b0,
  emissiveIntensity: 0.24,
  roughness: 0.4,
  side: THREE.DoubleSide,
});
const BUTTERFLY_SUN_MAT = new THREE.MeshStandardMaterial({
  color: 0xfde28a,
  emissive: 0xe5b83b,
  emissiveIntensity: 0.28,
  roughness: 0.4,
  side: THREE.DoubleSide,
});

const SHIMENAWA_STRAW_MAT = new THREE.MeshStandardMaterial({ color: 0xe8d08e, roughness: 0.82, metalness: 0.02 });
const FIREFLY_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: 0xfff3b0,
  emissive: 0xffcf56,
  emissiveIntensity: 1.15,
  roughness: 0.16,
  metalness: 0.06,
});
const BIRCH_BARK_MAT = new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.84, metalness: 0.02 });
const HOLLOW_INTERIOR_MAT = new THREE.MeshStandardMaterial({ color: 0x3b2f2a, roughness: 0.92, metalness: 0.02 });

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

function makeSplineTubeMesh(
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  mat: THREE.Material,
  p: KonohaMaterialPalette,
  opts: { tubularSegments?: number; radialSegments?: number; name?: string; noEdges?: boolean } = {},
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const tSegs = opts.tubularSegments ?? 14;
  const rSegs = opts.radialSegments ?? 10;
  const geo = new THREE.TubeGeometry(curve, tSegs, 1.0, rSegs, false);
  const pos = geo.getAttribute('position');
  const ringVerts = rSegs + 1;
  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const center = curve.getPointAt(t);
    const r = THREE.MathUtils.lerp(rStart, rEnd, t);
    for (let j = 0; j < ringVerts; j++) {
      const idx = i * ringVerts + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * r, center.y + vy * r, center.z + vz * r);
    }
  }
  geo.computeVertexNormals();
  return makeKonohaMesh(geo, mat, p, {
    name: opts.name ?? 'Spline_Tube',
    noEdges: opts.noEdges ?? true,
  });
}

// ============================================================================
// SCULPTED WILDLIFE & PROP SUB-ASSEMBLIES
// ============================================================================

/**
 * High-fidelity articulated Nishikigoi koi fish (length ~0.78m before scale).
 * Returns root group + tailPivot for lively sinusoidal swimming wag.
 */
function buildSculptedKoiFish(
  p: KonohaMaterialPalette,
  variant: 'kohaku' | 'yamabuki' | 'sanke' | 'asagi' | 'sakura',
  scale = 1.0,
): { group: THREE.Group; tailPivot: THREE.Group; finL: THREE.Object3D; finR: THREE.Object3D } {
  const group = new THREE.Group();
  group.name = `Koi_Fish_${variant}`;

  const bodyMat =
    variant === 'yamabuki'
      ? KOI_GOLD_MAT
      : variant === 'asagi'
        ? KOI_ASAGI_MAT
        : variant === 'sakura'
          ? KOI_CORAL_MAT
          : KOI_WHITE_MAT;
  const patternMat =
    variant === 'yamabuki'
      ? KOI_WHITE_MAT
      : variant === 'asagi'
        ? KOI_VERMILION_MAT
        : variant === 'sakura'
          ? KOI_WHITE_MAT
          : KOI_VERMILION_MAT;

  // Fusiform koi body oriented along +Z (head at +Z, tail at -Z)
  const profile = [
    new THREE.Vector2(0.001, -0.34),
    new THREE.Vector2(0.036, -0.26),
    new THREE.Vector2(0.072, -0.14),
    new THREE.Vector2(0.112, 0.02),
    new THREE.Vector2(0.118, 0.14),
    new THREE.Vector2(0.094, 0.25),
    new THREE.Vector2(0.056, 0.32),
    new THREE.Vector2(0.001, 0.36),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 18);
  bodyGeo.rotateX(Math.PI * 0.5);
  bodyGeo.scale(0.86, 1.08, 1.0);
  bodyGeo.computeVertexNormals();
  const body = makeKonohaMesh(bodyGeo, bodyMat, p, { name: 'Koi_Body', noEdges: true });
  group.add(body);

  // Dorsal saddle patches (Nishikigoi markings)
  const patch1 = makeKonohaMesh(new THREE.SphereGeometry(0.092, 12, 10), patternMat, p, {
    name: 'Koi_Saddle_Front',
    noEdges: true,
  });
  patch1.scale.set(0.92, 0.65, 1.48);
  patch1.position.set(0, 0.054, 0.12);
  group.add(patch1);

  const patch2 = makeKonohaMesh(new THREE.SphereGeometry(0.074, 12, 10), patternMat, p, {
    name: 'Koi_Saddle_Rear',
    noEdges: true,
  });
  patch2.scale.set(0.86, 0.62, 1.25);
  patch2.position.set(0, 0.044, -0.12);
  group.add(patch2);

  if (variant === 'sanke') {
    const inkSpot = makeKonohaMesh(new THREE.SphereGeometry(0.048, 10, 8), PASTEL_INK_CHARCOAL_MAT, p, {
      name: 'Koi_Sumi_Spot',
      noEdges: true,
    });
    inkSpot.scale.set(0.95, 0.55, 1.25);
    inkSpot.position.set(0.028, 0.068, -0.02);
    group.add(inkSpot);
  }

  // Sweeping dorsal fin crest
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(0.11, 0.09, 0.24, 0.065);
  dorsalShape.quadraticCurveTo(0.28, 0.02, 0.24, -0.01);
  dorsalShape.lineTo(0, -0.02);
  dorsalShape.closePath();
  const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.014, bevelEnabled: false });
  dorsalGeo.rotateY(Math.PI * 0.5);
  const dorsal = makeKonohaMesh(dorsalGeo, bodyMat, p, { name: 'Koi_Dorsal_Fin', noEdges: true });
  dorsal.position.set(-0.007, 0.095, 0.1);
  group.add(dorsal);

  // Flowing pectoral fins (left & right)
  const pecShape = new THREE.Shape();
  pecShape.moveTo(0, 0);
  pecShape.quadraticCurveTo(0.11, 0.04, 0.17, -0.04);
  pecShape.quadraticCurveTo(0.11, -0.11, 0.01, -0.07);
  pecShape.closePath();
  const pecGeo = new THREE.ExtrudeGeometry(pecShape, { depth: 0.01, bevelEnabled: false });
  pecGeo.rotateX(Math.PI * 0.5);

  const finL = new THREE.Group();
  finL.position.set(0.075, -0.02, 0.14);
  const finLMesh = makeKonohaMesh(pecGeo, bodyMat, p, { name: 'Koi_Pectoral_L', noEdges: true });
  finLMesh.rotation.z = -0.18;
  finL.add(finLMesh);
  group.add(finL);

  const finR = new THREE.Group();
  finR.position.set(-0.075, -0.02, 0.14);
  const finRMesh = makeKonohaMesh(pecGeo.clone(), bodyMat, p, { name: 'Koi_Pectoral_R', noEdges: true });
  finRMesh.scale.x = -1;
  finRMesh.rotation.z = 0.18;
  finR.add(finRMesh);
  group.add(finR);

  // Glossy eyes & tiny koi barbels
  for (const side of [-1, 1]) {
    const eye = makeKonohaMesh(new THREE.SphereGeometry(0.018, 10, 8), PASTEL_INK_CHARCOAL_MAT, p, {
      name: 'Koi_Eye',
      noEdges: true,
    });
    eye.position.set(side * 0.068, 0.036, 0.255);
    group.add(eye);

    const barbel = makeSplineTubeMesh(
      [
        new THREE.Vector3(side * 0.042, -0.005, 0.31),
        new THREE.Vector3(side * 0.075, -0.022, 0.325),
        new THREE.Vector3(side * 0.095, -0.036, 0.305),
      ],
      0.007,
      0.002,
      patternMat,
      p,
      { tubularSegments: 6, radialSegments: 5, name: 'Koi_Barbel' },
    );
    group.add(barbel);
  }

  // Articulated forked caudal tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.name = 'Koi_Tail_Pivot';
  tailPivot.position.set(0, 0, -0.31);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0.028);
  tailShape.quadraticCurveTo(0.11, 0.11, 0.21, 0.145);
  tailShape.quadraticCurveTo(0.15, 0.04, 0.11, 0);
  tailShape.quadraticCurveTo(0.15, -0.04, 0.21, -0.145);
  tailShape.quadraticCurveTo(0.11, -0.11, 0, -0.028);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.012, bevelEnabled: false });
  tailGeo.rotateY(Math.PI * 0.5);
  const tailMesh = makeKonohaMesh(tailGeo, bodyMat, p, { name: 'Koi_Caudal_Fin', noEdges: true });
  tailMesh.position.set(-0.006, 0, 0.02);
  tailPivot.add(tailMesh);
  group.add(tailPivot);

  group.scale.setScalar(scale);
  return { group, tailPivot, finL, finR };
}

/**
 * Stylized S-curved unfurled shinobi summoning scroll with lacquered rollers,
 * gold end caps, calligraphy rings, and silk tie cords.
 */
function buildStylizedUnfurledScroll(
  p: KonohaMaterialPalette,
  opts: { length: number; width: number; accentMat: THREE.Material; name?: string },
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Stylized_Summoning_Scroll';
  const len = opts.length;
  const wid = opts.width;

  // Thick wavy parchment sheet along X
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-len * 0.5, 0.05, 0),
    new THREE.Vector3(-len * 0.25, 0.11, 0),
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(len * 0.25, 0.09, 0),
    new THREE.Vector3(len * 0.5, 0.05, 0),
  ]);
  const shape = new THREE.Shape();
  const segs = 22;
  const pts = curve.getPoints(segs);
  shape.moveTo(pts[0].x, pts[0].y + 0.022);
  for (let i = 1; i <= segs; i++) shape.lineTo(pts[i].x, pts[i].y + 0.022);
  for (let i = segs; i >= 0; i--) shape.lineTo(pts[i].x, pts[i].y - 0.022);
  shape.closePath();

  const sheetGeo = new THREE.ExtrudeGeometry(shape, {
    depth: wid,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  sheetGeo.translate(0, 0, -wid * 0.5);
  const sheet = makeKonohaMesh(sheetGeo, PASTEL_PARCHMENT_MAT, p, {
    name: 'Scroll_Parchment_Sheet',
    subtleEdges: true,
    edgeAngle: 48,
  });
  g.add(sheet);

  // Decorative silk border strips along both edges
  for (const side of [-1, 1]) {
    const borderGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.055, bevelEnabled: false });
    borderGeo.translate(0, 0.004, side * (wid * 0.5 - 0.03) - 0.0275);
    const border = makeKonohaMesh(borderGeo, opts.accentMat, p, {
      name: 'Scroll_Silk_Border',
      noEdges: true,
    });
    g.add(border);
  }

  // Painted Kuchiyose concentric seal circle & ink calligraphy bars on scroll face
  const sealRingOuter = makeKonohaMesh(
    new THREE.TorusGeometry(Math.min(len, wid) * 0.28, 0.016, 8, 24),
    PASTEL_INK_CHARCOAL_MAT,
    p,
    { name: 'Scroll_Seal_Ring_Outer', noEdges: true },
  );
  sealRingOuter.rotation.x = Math.PI * 0.5;
  sealRingOuter.position.set(0, 0.068, 0);
  g.add(sealRingOuter);

  const sealRingInner = makeKonohaMesh(
    new THREE.TorusGeometry(Math.min(len, wid) * 0.16, 0.012, 8, 20),
    opts.accentMat,
    p,
    { name: 'Scroll_Seal_Ring_Inner', noEdges: true },
  );
  sealRingInner.rotation.x = Math.PI * 0.5;
  sealRingInner.position.set(0, 0.07, 0);
  g.add(sealRingInner);

  // Radial rune strokes & calligraphy glyphs flanking the central seal
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const glyph = createBeveledKonohaBlockMesh(0.03, 0.012, Math.min(len, wid) * 0.11, PASTEL_INK_CHARCOAL_MAT, p, {
      name: `Scroll_Rune_${i}`,
      noEdges: true,
    });
    const r = Math.min(len, wid) * 0.22;
    glyph.position.set(Math.cos(ang) * r, 0.068, Math.sin(ang) * r);
    glyph.rotation.y = -ang;
    g.add(glyph);
  }

  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const stroke = createBeveledKonohaBlockMesh(
        0.04,
        0.012,
        wid * (0.48 - k * 0.08),
        PASTEL_INK_CHARCOAL_MAT,
        p,
        { name: 'Scroll_Calligraphy', noEdges: true },
      );
      stroke.position.set(side * (len * 0.28 + k * 0.08), 0.112 - k * 0.012, (k - 1) * 0.04);
      g.add(stroke);
    }
  }

  // Thick rolled parchment drums + vermilion lacquer rollers + golden end finials
  for (const side of [-1, 1]) {
    const rx = side * (len * 0.5 + 0.04);
    const roll = createBeveledKonohaDrumMesh(0.11, 0.11, wid * 0.99, PASTEL_SCROLL_CREAM_MAT, p, {
      name: 'Scroll_Rolled_Parchment',
      radialSegments: 18,
      noEdges: true,
    });
    roll.rotation.x = Math.PI * 0.5;
    roll.position.set(rx, 0.11, 0);
    g.add(roll);

    const coreSpindle = createBeveledKonohaDrumMesh(0.056, 0.056, wid + 0.28, opts.accentMat, p, {
      name: 'Scroll_Roller_Rod',
      radialSegments: 14,
      noEdges: true,
    });
    coreSpindle.rotation.x = Math.PI * 0.5;
    coreSpindle.position.set(rx, 0.11, 0);
    g.add(coreSpindle);

    for (const end of [-1, 1]) {
      const cap = createBeveledKonohaDrumMesh(0.068, 0.068, 0.09, PASTEL_GOLD_TRIM_MAT, p, {
        name: 'Scroll_Gold_Cap',
        radialSegments: 14,
        noEdges: true,
      });
      cap.rotation.x = Math.PI * 0.5;
      cap.position.set(rx, 0.11, end * (wid * 0.5 + 0.13));
      g.add(cap);
    }
  }

  return g;
}

/**
 * Rolled cylindrical shinobi elemental scroll (for racks & hovering sanctum).
 */
function buildRolledShinobiScroll(
  p: KonohaMaterialPalette,
  opts: { length: number; radius: number; colorMat: THREE.Material; name?: string },
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Rolled_Shinobi_Scroll';
  const body = createBeveledKonohaDrumMesh(opts.radius, opts.radius, opts.length, opts.colorMat, p, {
    name: 'Scroll_Wrap',
    radialSegments: 16,
    noEdges: true,
  });
  body.rotation.z = Math.PI * 0.5;
  g.add(body);

  // Cream parchment inner band & gold center tie
  const tie = createBeveledKonohaDrumMesh(opts.radius * 1.07, opts.radius * 1.07, opts.length * 0.18, PASTEL_GOLD_TRIM_MAT, p, {
    name: 'Scroll_Center_Ribbon',
    radialSegments: 16,
    noEdges: true,
  });
  tie.rotation.z = Math.PI * 0.5;
  g.add(tie);

  for (const side of [-1, 1]) {
    const core = createBeveledKonohaDrumMesh(
      opts.radius * 0.56,
      opts.radius * 0.56,
      0.16,
      PASTEL_SCROLL_CREAM_MAT,
      p,
      { name: 'Scroll_End_Core', radialSegments: 12, noEdges: true },
    );
    core.rotation.z = Math.PI * 0.5;
    core.position.x = side * (opts.length * 0.5 + 0.04);
    g.add(core);

    const knob = createBeveledKonohaDrumMesh(
      opts.radius * 0.68,
      opts.radius * 0.68,
      0.08,
      PASTEL_GOLD_TRIM_MAT,
      p,
      { name: 'Scroll_Knob', radialSegments: 12, noEdges: true },
    );
    knob.rotation.z = Math.PI * 0.5;
    knob.position.x = side * (opts.length * 0.5 + 0.12);
    g.add(knob);
  }
  return g;
}

/**
 * Sculpted anime pastel woodland fox (seated adult or playful cub).
 * Grounded cleanly at y = 0 with swaying plume tail pivot & articulated head pivot.
 */
function buildSculptedWoodlandFox(
  p: KonohaMaterialPalette,
  opts: { scale?: number; playful?: boolean; name?: string } = {},
): { group: THREE.Group; tailPivot: THREE.Group; headPivot: THREE.Group } {
  const group = new THREE.Group();
  group.name = opts.name ?? 'Woodland_Kitsune_Fox';
  const s = opts.scale ?? 1.0;

  // Seated haunches & arched spine torso
  const pelvis = makeKonohaMesh(new THREE.SphereGeometry(0.24, 14, 12), FOX_FUR_APRICOT_MAT, p, {
    name: 'Fox_Haunches',
    noEdges: true,
  });
  pelvis.scale.set(0.96, 0.88, 1.15);
  pelvis.position.set(0, 0.22, -0.14);
  group.add(pelvis);

  const chest = makeKonohaMesh(new THREE.SphereGeometry(0.22, 14, 12), FOX_FUR_APRICOT_MAT, p, {
    name: 'Fox_Chest',
    noEdges: true,
  });
  chest.scale.set(0.88, 1.12, 1.05);
  chest.position.set(0, opts.playful ? 0.34 : 0.44, 0.12);
  chest.rotation.x = opts.playful ? 0.42 : 0.22;
  group.add(chest);

  // Fluffy cream chest bib
  const bib = makeKonohaMesh(new THREE.SphereGeometry(0.17, 12, 10), FOX_FUR_CREAM_MAT, p, {
    name: 'Fox_Cream_Bib',
    noEdges: true,
  });
  bib.scale.set(0.85, 1.15, 0.72);
  bib.position.set(0, opts.playful ? 0.33 : 0.43, 0.26);
  group.add(bib);

  // Forelegs with dark charcoal socks & cream paws
  for (const side of [-1, 1]) {
    const legUpper = makeSplineTubeMesh(
      [
        new THREE.Vector3(side * 0.11, opts.playful ? 0.32 : 0.42, 0.18),
        new THREE.Vector3(side * 0.11, 0.2, 0.26),
        new THREE.Vector3(side * 0.11, 0.04, 0.28),
      ],
      0.068,
      0.045,
      FOX_FUR_APRICOT_MAT,
      p,
      { tubularSegments: 8, radialSegments: 8, name: 'Fox_Foreleg' },
    );
    group.add(legUpper);

    const sock = createBeveledKonohaDrumMesh(0.046, 0.044, 0.14, FOX_SOCK_PLUM_MAT, p, {
      name: 'Fox_Foreleg_Sock',
      radialSegments: 10,
      noEdges: true,
    });
    sock.position.set(side * 0.11, 0.09, 0.28);
    group.add(sock);

    const paw = makeKonohaMesh(new THREE.SphereGeometry(0.056, 10, 8), FOX_FUR_CREAM_MAT, p, {
      name: 'Fox_Forepaw',
      noEdges: true,
    });
    paw.scale.set(0.95, 0.56, 1.32);
    paw.position.set(side * 0.11, 0.032, 0.31);
    group.add(paw);

    // Tucked hind thighs & paws
    const thigh = makeKonohaMesh(new THREE.SphereGeometry(0.15, 12, 10), FOX_FUR_APRICOT_MAT, p, {
      name: 'Fox_Hind_Thigh',
      noEdges: true,
    });
    thigh.scale.set(0.68, 0.96, 1.24);
    thigh.position.set(side * 0.17, 0.19, -0.1);
    group.add(thigh);

    const hindPaw = makeKonohaMesh(new THREE.SphereGeometry(0.062, 10, 8), FOX_SOCK_PLUM_MAT, p, {
      name: 'Fox_Hind_Paw',
      noEdges: true,
    });
    hindPaw.scale.set(0.88, 0.52, 1.45);
    hindPaw.position.set(side * 0.17, 0.032, 0.05);
    group.add(hindPaw);
  }

  // Head pivot with neck, diamond anime fox face, cream cheek ruffs, pointed muzzle, big ears
  const headPivot = new THREE.Group();
  headPivot.name = 'Fox_Head_Pivot';
  headPivot.position.set(0, opts.playful ? 0.52 : 0.64, 0.2);

  const neck = createBeveledKonohaDrumMesh(0.11, 0.14, 0.18, FOX_FUR_APRICOT_MAT, p, {
    name: 'Fox_Neck',
    radialSegments: 12,
    noEdges: true,
  });
  neck.position.set(0, 0.02, -0.02);
  headPivot.add(neck);

  const skull = makeKonohaMesh(new THREE.SphereGeometry(0.185, 14, 12), FOX_FUR_APRICOT_MAT, p, {
    name: 'Fox_Skull',
    noEdges: true,
  });
  skull.scale.set(1.08, 0.92, 1.05);
  skull.position.set(0, 0.14, 0.02);
  headPivot.add(skull);

  // Cream cheek tufts (classic stylized anime fox silhouette!)
  for (const side of [-1, 1]) {
    const cheek = makeKonohaMesh(new THREE.ConeGeometry(0.095, 0.16, 8), FOX_FUR_CREAM_MAT, p, {
      name: 'Fox_Cheek_Tuft',
      noEdges: true,
    });
    cheek.rotation.z = -side * 1.28;
    cheek.rotation.y = side * 0.24;
    cheek.position.set(side * 0.17, 0.09, 0.05);
    headPivot.add(cheek);
  }

  // Tapered fox muzzle & cream lower jaw
  const muzzle = makeKonohaMesh(new THREE.ConeGeometry(0.088, 0.24, 12), FOX_FUR_APRICOT_MAT, p, {
    name: 'Fox_Muzzle',
    noEdges: true,
  });
  muzzle.rotation.x = Math.PI * 0.52;
  muzzle.position.set(0, 0.11, 0.22);
  headPivot.add(muzzle);

  const jaw = makeKonohaMesh(new THREE.SphereGeometry(0.068, 10, 8), FOX_FUR_CREAM_MAT, p, {
    name: 'Fox_Jaw',
    noEdges: true,
  });
  jaw.scale.set(0.95, 0.62, 1.65);
  jaw.position.set(0, 0.078, 0.18);
  headPivot.add(jaw);

  const nose = makeKonohaMesh(new THREE.SphereGeometry(0.032, 10, 8), PASTEL_INK_CHARCOAL_MAT, p, {
    name: 'Fox_Nose',
    noEdges: true,
  });
  nose.position.set(0, 0.115, 0.335);
  headPivot.add(nose);

  // Expressive amber eyes + dark pupils
  for (const side of [-1, 1]) {
    const eye = makeKonohaMesh(new THREE.SphereGeometry(0.034, 10, 8), FOX_EYE_AMBER_MAT, p, {
      name: 'Fox_Eye',
      noEdges: true,
    });
    eye.position.set(side * 0.095, 0.165, 0.16);
    headPivot.add(eye);

    const pupil = makeKonohaMesh(new THREE.SphereGeometry(0.019, 8, 8), PASTEL_INK_CHARCOAL_MAT, p, {
      name: 'Fox_Pupil',
      noEdges: true,
    });
    pupil.position.set(side * 0.102, 0.167, 0.184);
    headPivot.add(pupil);

    // Tall pointed fox ears with cream inner ear & charcoal tip
    const earOuter = makeKonohaMesh(new THREE.ConeGeometry(0.075, 0.24, 10), FOX_FUR_APRICOT_MAT, p, {
      name: 'Fox_Ear_Outer',
      noEdges: true,
    });
    earOuter.scale.set(0.95, 1.0, 0.58);
    earOuter.position.set(side * 0.125, 0.34, -0.02);
    earOuter.rotation.z = -side * 0.22;
    earOuter.rotation.x = 0.08;
    headPivot.add(earOuter);

    const earInner = makeKonohaMesh(new THREE.ConeGeometry(0.048, 0.16, 8), FOX_FUR_CREAM_MAT, p, {
      name: 'Fox_Ear_Inner',
      noEdges: true,
    });
    earInner.scale.set(0.9, 1.0, 0.42);
    earInner.position.set(side * 0.126, 0.325, 0.006);
    earInner.rotation.z = -side * 0.22;
    earInner.rotation.x = 0.08;
    headPivot.add(earInner);

    const earTip = makeKonohaMesh(new THREE.ConeGeometry(0.036, 0.09, 8), FOX_SOCK_PLUM_MAT, p, {
      name: 'Fox_Ear_Tip',
      noEdges: true,
    });
    earTip.scale.set(0.95, 1.0, 0.58);
    earTip.position.set(side * 0.145, 0.435, -0.012);
    earTip.rotation.z = -side * 0.22;
    headPivot.add(earTip);
  }
  group.add(headPivot);

  // Lush sweeping Kitsune plume tail with snowy cream tip
  const tailPivot = new THREE.Group();
  tailPivot.name = 'Fox_Tail_Pivot';
  tailPivot.position.set(0, 0.16, -0.34);

  const tailBase = makeSplineTubeMesh(
    [
      new THREE.Vector3(0, 0.02, 0.04),
      new THREE.Vector3(0.08, 0.12, -0.22),
      new THREE.Vector3(0.18, 0.32, -0.38),
      new THREE.Vector3(0.14, 0.54, -0.44),
    ],
    0.075,
    0.155,
    FOX_FUR_APRICOT_MAT,
    p,
    { tubularSegments: 14, radialSegments: 10, name: 'Fox_Tail_Plume' },
  );
  tailPivot.add(tailBase);

  const tailTip = makeSplineTubeMesh(
    [
      new THREE.Vector3(0.14, 0.5, -0.43),
      new THREE.Vector3(0.08, 0.66, -0.42),
      new THREE.Vector3(0.02, 0.78, -0.36),
    ],
    0.148,
    0.024,
    FOX_FUR_CREAM_MAT,
    p,
    { tubularSegments: 10, radialSegments: 10, name: 'Fox_Tail_Tip' },
  );
  tailPivot.add(tailTip);
  group.add(tailPivot);

  group.scale.setScalar(s);
  return { group, tailPivot, headPivot };
}

/**
 * Sculpted Japanese Red-Crowned Crane (Tanchōzuru, height ~1.55m at scale=1.0).
 * Grounded cleanly at y = 0 with animated S-curved neck pivot.
 */
function buildSculptedRedCrownedCrane(
  p: KonohaMaterialPalette,
  opts: { scale?: number; bowPose?: boolean; name?: string } = {},
): { group: THREE.Group; neckPivot: THREE.Group } {
  const group = new THREE.Group();
  group.name = opts.name ?? 'Red_Crowned_Crane';
  const s = opts.scale ?? 1.0;

  // Tall graceful wading legs
  for (const side of [-1, 1]) {
    const legOffZ = side === -1 ? 0.04 : -0.05;
    const leg = makeSplineTubeMesh(
      [
        new THREE.Vector3(side * 0.085, 0.01, legOffZ + 0.02),
        new THREE.Vector3(side * 0.085, 0.36, legOffZ - 0.04),
        new THREE.Vector3(side * 0.085, 0.74, legOffZ + 0.02),
      ],
      0.019,
      0.026,
      CRANE_SLATE_MAT,
      p,
      { tubularSegments: 8, radialSegments: 7, name: 'Crane_Leg' },
    );
    group.add(leg);

    // Three splayed wading toes anchored at y = 0.015
    for (let t = -1; t <= 1; t++) {
      const toe = createBeveledKonohaBlockMesh(0.022, 0.018, 0.13, CRANE_SLATE_MAT, p, {
        name: 'Crane_Toe',
        noEdges: true,
      });
      toe.position.set(side * 0.085 + t * 0.03, 0.012, legOffZ + 0.06);
      toe.rotation.y = t * 0.42;
      group.add(toe);
    }
  }

  // Sculpted teardrop porcelain-white body
  const body = makeKonohaMesh(new THREE.SphereGeometry(0.24, 16, 14), CRANE_WHITE_MAT, p, {
    name: 'Crane_Body',
    noEdges: true,
  });
  body.scale.set(0.84, 0.86, 1.56);
  body.position.set(0, 0.82, -0.04);
  body.rotation.x = -0.18;
  group.add(body);

  // Folded wing shells + iconic charcoal-slate bustle tail feathers
  for (const side of [-1, 1]) {
    const wing = makeKonohaMesh(new THREE.SphereGeometry(0.2, 14, 12), CRANE_WHITE_MAT, p, {
      name: 'Crane_Wing_Covert',
      noEdges: true,
    });
    wing.scale.set(0.45, 0.82, 1.55);
    wing.position.set(side * 0.17, 0.84, -0.08);
    wing.rotation.x = -0.22;
    group.add(wing);

    const primaries = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.03, -0.22),
          new THREE.Vector2(0.11, -0.06),
          new THREE.Vector2(0.075, 0.1),
          new THREE.Vector2(0, 0.22),
        ],
        10,
      ),
      CRANE_SLATE_MAT,
      p,
      {
        name: 'Crane_Tail_Bustle',
        noEdges: true,
      },
    );
    primaries.scale.set(0.72, 1.0, 0.88);
    primaries.rotation.x = -1.24;
    primaries.position.set(side * 0.08, 0.72, -0.44);
    group.add(primaries);
  }

  const centralTail = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.035, -0.21),
        new THREE.Vector2(0.12, -0.05),
        new THREE.Vector2(0.082, 0.1),
        new THREE.Vector2(0, 0.21),
      ],
      10,
    ),
    CRANE_SLATE_MAT,
    p,
    {
      name: 'Crane_Bustle_Center',
      noEdges: true,
    },
  );
  centralTail.rotation.x = -1.35;
  centralTail.position.set(0, 0.74, -0.48);
  group.add(centralTail);

  // Graceful S-curved animated neck + head + crimson crown + tapered golden beak
  const neckPivot = new THREE.Group();
  neckPivot.name = 'Crane_Neck_Pivot';
  neckPivot.position.set(0, 0.9, 0.24);

  const neckPoints = opts.bowPose
    ? [
        new THREE.Vector3(0, -0.04, -0.04),
        new THREE.Vector3(0, 0.18, 0.16),
        new THREE.Vector3(0, 0.34, 0.32),
        new THREE.Vector3(0, 0.28, 0.44),
      ]
    : [
        new THREE.Vector3(0, -0.04, -0.04),
        new THREE.Vector3(0, 0.2, 0.12),
        new THREE.Vector3(0, 0.44, 0.05),
        new THREE.Vector3(0, 0.62, 0.12),
      ];
  const neckWhite = makeSplineTubeMesh(neckPoints, 0.072, 0.044, CRANE_WHITE_MAT, p, {
    tubularSegments: 14,
    radialSegments: 10,
    name: 'Crane_Neck',
  });
  neckPivot.add(neckWhite);

  // Signature black throat stripe along front of crane neck
  const throatPoints = neckPoints.map((pt, idx) =>
    new THREE.Vector3(pt.x, pt.y + (idx === 0 ? 0.04 : 0), pt.z + 0.022),
  );
  const throatStripe = makeSplineTubeMesh(throatPoints.slice(1), 0.036, 0.028, CRANE_SLATE_MAT, p, {
    tubularSegments: 10,
    radialSegments: 8,
    name: 'Crane_Throat_Stripe',
  });
  neckPivot.add(throatStripe);

  const headPt = neckPoints[neckPoints.length - 1];
  const head = makeKonohaMesh(new THREE.SphereGeometry(0.074, 12, 10), CRANE_WHITE_MAT, p, {
    name: 'Crane_Head',
    noEdges: true,
  });
  head.scale.set(0.88, 0.92, 1.22);
  head.position.copy(headPt).add(new THREE.Vector3(0, 0.02, 0.03));
  neckPivot.add(head);

  const crown = makeKonohaMesh(new THREE.SphereGeometry(0.048, 10, 8), CRANE_CROWN_RED_MAT, p, {
    name: 'Crane_Crimson_Crown',
    noEdges: true,
  });
  crown.scale.set(0.9, 0.55, 1.15);
  crown.position.copy(head.position).add(new THREE.Vector3(0, 0.056, -0.008));
  neckPivot.add(crown);

  const beak = makeKonohaMesh(new THREE.ConeGeometry(0.028, 0.24, 10), CRANE_BEAK_MAT, p, {
    name: 'Crane_Beak',
    noEdges: true,
  });
  beak.rotation.x = opts.bowPose ? Math.PI * 0.68 : Math.PI * 0.52;
  beak.position.copy(head.position).add(new THREE.Vector3(0, opts.bowPose ? -0.05 : -0.006, 0.16));
  neckPivot.add(beak);

  for (const side of [-1, 1]) {
    const eye = makeKonohaMesh(new THREE.SphereGeometry(0.015, 8, 8), PASTEL_INK_CHARCOAL_MAT, p, {
      name: 'Crane_Eye',
      noEdges: true,
    });
    eye.position.copy(head.position).add(new THREE.Vector3(side * 0.052, 0.016, 0.045));
    neckPivot.add(eye);
  }

  group.add(neckPivot);
  group.scale.setScalar(s);
  return { group, neckPivot };
}

/**
 * Basking stylized pastel pond turtle (resting on driftwood or stepping stone).
 */
function buildPondTurtle(p: KonohaMaterialPalette, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Pastel_Pond_Turtle';

  const shell = makeKonohaMesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), TURTLE_SHELL_MAT, p, {
    name: 'Turtle_Carapace',
    noEdges: true,
  });
  shell.scale.set(0.92, 0.65, 1.18);
  shell.position.set(0, 0.04, 0);
  g.add(shell);

  const rim = makeKonohaMesh(new THREE.TorusGeometry(0.18, 0.025, 8, 18), STAG_COAT_CREAM_MAT, p, {
    name: 'Turtle_Rim',
    noEdges: true,
  });
  rim.rotation.x = Math.PI * 0.5;
  rim.scale.set(0.92, 1.18, 1.0);
  rim.position.set(0, 0.045, 0);
  g.add(rim);

  const head = makeKonohaMesh(new THREE.SphereGeometry(0.062, 10, 8), TURTLE_SKIN_MAT, p, {
    name: 'Turtle_Head',
    noEdges: true,
  });
  head.scale.set(0.85, 0.82, 1.28);
  head.position.set(0, 0.095, 0.24);
  g.add(head);

  const neck = createBeveledKonohaDrumMesh(0.036, 0.044, 0.1, TURTLE_SKIN_MAT, p, {
    name: 'Turtle_Neck',
    radialSegments: 8,
    noEdges: true,
  });
  neck.rotation.x = Math.PI * 0.42;
  neck.position.set(0, 0.075, 0.18);
  g.add(neck);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const foot = makeKonohaMesh(new THREE.SphereGeometry(0.048, 8, 8), TURTLE_SKIN_MAT, p, {
        name: 'Turtle_Flipper',
        noEdges: true,
      });
      foot.scale.set(1.25, 0.45, 0.92);
      foot.position.set(sx * 0.16, 0.035, sz * 0.13);
      g.add(foot);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Proud sculpted woodland forest stag (height ~2.45m to antler tips at scale=1.0).
 * Grounded cleanly at y = 0 with gentle head-turn pivot & sweeping branched antlers.
 */
function buildSculptedWoodlandStag(
  p: KonohaMaterialPalette,
  scale = 1.0,
): { group: THREE.Group; headPivot: THREE.Group } {
  const group = new THREE.Group();
  group.name = 'Woodland_Forest_Stag';

  // Sculpted quadruped torso (chest + barrel + rump)
  const chest = makeKonohaMesh(new THREE.SphereGeometry(0.32, 16, 12), STAG_COAT_FAWN_MAT, p, {
    name: 'Stag_Chest',
    noEdges: true,
  });
  chest.scale.set(0.86, 1.04, 1.12);
  chest.position.set(0, 1.14, 0.34);
  group.add(chest);

  const barrel = createBeveledKonohaDrumMesh(0.28, 0.29, 0.74, STAG_COAT_FAWN_MAT, p, {
    name: 'Stag_Torso',
    radialSegments: 16,
    noEdges: true,
  });
  barrel.rotation.x = Math.PI * 0.5;
  barrel.scale.set(0.88, 1.0, 0.98);
  barrel.position.set(0, 1.12, 0.0);
  group.add(barrel);

  const rump = makeKonohaMesh(new THREE.SphereGeometry(0.31, 16, 12), STAG_COAT_FAWN_MAT, p, {
    name: 'Stag_Rump',
    noEdges: true,
  });
  rump.scale.set(0.86, 1.0, 1.12);
  rump.position.set(0, 1.12, -0.36);
  group.add(rump);

  // Soft cream underbelly, chest ruff & white tail patch
  const belly = makeKonohaMesh(new THREE.SphereGeometry(0.24, 12, 10), STAG_COAT_CREAM_MAT, p, {
    name: 'Stag_Belly',
    noEdges: true,
  });
  belly.scale.set(0.82, 0.62, 2.15);
  belly.position.set(0, 0.96, 0.02);
  group.add(belly);

  const tail = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.03, -0.12),
        new THREE.Vector2(0.085, -0.02),
        new THREE.Vector2(0.055, 0.06),
        new THREE.Vector2(0, 0.12),
      ],
      10,
    ),
    STAG_COAT_CREAM_MAT,
    p,
    {
      name: 'Stag_Tail',
      noEdges: true,
    },
  );
  tail.rotation.x = -0.65;
  tail.position.set(0, 1.12, -0.72);
  group.add(tail);

  // Subtle pastel fawn spots along flanks
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const spot = makeKonohaMesh(new THREE.SphereGeometry(0.042, 8, 8), STAG_COAT_CREAM_MAT, p, {
        name: 'Stag_Spot',
        noEdges: true,
      });
      spot.scale.set(0.35, 0.85, 1.15);
      spot.position.set(side * 0.255, 1.24 + (k % 2) * 0.05, -0.32 + k * 0.21);
      group.add(spot);
    }
  }

  // Four slender articulated deer legs + cloven dark hooves
  const legSpecs = [
    { sx: -1, zTop: 0.42, zKnee: 0.44, zFoot: 0.45 },
    { sx: 1, zTop: 0.42, zKnee: 0.4, zFoot: 0.37 },
    { sx: -1, zTop: -0.4, zKnee: -0.5, zFoot: -0.44 },
    { sx: 1, zTop: -0.4, zKnee: -0.46, zFoot: -0.36 },
  ];
  for (let i = 0; i < legSpecs.length; i++) {
    const ls = legSpecs[i];
    const leg = makeSplineTubeMesh(
      [
        new THREE.Vector3(ls.sx * 0.16, 1.08, ls.zTop),
        new THREE.Vector3(ls.sx * 0.16, 0.56, ls.zKnee),
        new THREE.Vector3(ls.sx * 0.16, 0.06, ls.zFoot),
      ],
      0.095,
      0.04,
      STAG_COAT_FAWN_MAT,
      p,
      { tubularSegments: 10, radialSegments: 8, name: `Stag_Leg_${i}` },
    );
    group.add(leg);

    const hoof = createBeveledKonohaDrumMesh(0.046, 0.054, 0.08, STAG_HOOF_MAT, p, {
      name: `Stag_Hoof_${i}`,
      radialSegments: 10,
      noEdges: true,
    });
    hoof.position.set(ls.sx * 0.16, 0.04, ls.zFoot);
    group.add(hoof);
  }

  // Proud arched neck
  const neck = makeSplineTubeMesh(
    [
      new THREE.Vector3(0, 1.18, 0.46),
      new THREE.Vector3(0, 1.46, 0.58),
      new THREE.Vector3(0, 1.72, 0.66),
    ],
    0.19,
    0.125,
    STAG_COAT_FAWN_MAT,
    p,
    { tubularSegments: 10, radialSegments: 12, name: 'Stag_Neck' },
  );
  group.add(neck);

  const neckRuff = makeKonohaMesh(new THREE.SphereGeometry(0.18, 12, 10), STAG_COAT_CREAM_MAT, p, {
    name: 'Stag_Neck_Ruff',
    noEdges: true,
  });
  neckRuff.scale.set(0.85, 1.35, 0.72);
  neckRuff.position.set(0, 1.34, 0.61);
  group.add(neckRuff);

  // Head pivot with tapered snout, ears, eyes, and sweeping branched ivory antlers
  const headPivot = new THREE.Group();
  headPivot.name = 'Stag_Head_Pivot';
  headPivot.position.set(0, 1.72, 0.66);

  const skull = makeKonohaMesh(new THREE.SphereGeometry(0.145, 14, 12), STAG_COAT_FAWN_MAT, p, {
    name: 'Stag_Skull',
    noEdges: true,
  });
  skull.scale.set(0.88, 0.94, 1.24);
  skull.position.set(0, 0.06, 0.06);
  headPivot.add(skull);

  const snout = createBeveledKonohaDrumMesh(0.055, 0.095, 0.24, STAG_COAT_FAWN_MAT, p, {
    name: 'Stag_Snout',
    radialSegments: 12,
    noEdges: true,
  });
  snout.rotation.x = Math.PI * 0.56;
  snout.position.set(0, 0.02, 0.24);
  headPivot.add(snout);

  const nose = makeKonohaMesh(new THREE.SphereGeometry(0.044, 10, 8), STAG_HOOF_MAT, p, {
    name: 'Stag_Nose',
    noEdges: true,
  });
  nose.position.set(0, 0.005, 0.36);
  headPivot.add(nose);

  for (const side of [-1, 1]) {
    const eye = makeKonohaMesh(new THREE.SphereGeometry(0.028, 10, 8), PASTEL_INK_CHARCOAL_MAT, p, {
      name: 'Stag_Eye',
      noEdges: true,
    });
    eye.position.set(side * 0.102, 0.09, 0.14);
    headPivot.add(eye);

    // Large cupped deer ears
    const ear = makeKonohaMesh(new THREE.SphereGeometry(0.095, 10, 8), STAG_COAT_FAWN_MAT, p, {
      name: 'Stag_Ear',
      noEdges: true,
    });
    ear.scale.set(0.42, 1.25, 0.68);
    ear.position.set(side * 0.155, 0.16, -0.02);
    ear.rotation.z = -side * 0.72;
    ear.rotation.y = side * 0.25;
    headPivot.add(ear);

    // Sweeping branched ivory antlers (main beam + brow tine + crown forks)
    const mainBeam = makeSplineTubeMesh(
      [
        new THREE.Vector3(side * 0.06, 0.15, 0.03),
        new THREE.Vector3(side * 0.22, 0.34, -0.05),
        new THREE.Vector3(side * 0.38, 0.56, 0.02),
        new THREE.Vector3(side * 0.42, 0.78, 0.14),
      ],
      0.032,
      0.012,
      STAG_ANTLER_IVORY_MAT,
      p,
      { tubularSegments: 12, radialSegments: 7, name: 'Stag_Antler_Beam' },
    );
    headPivot.add(mainBeam);

    const browTine = makeSplineTubeMesh(
      [
        new THREE.Vector3(side * 0.15, 0.26, -0.02),
        new THREE.Vector3(side * 0.19, 0.38, 0.12),
        new THREE.Vector3(side * 0.17, 0.49, 0.2),
      ],
      0.022,
      0.008,
      STAG_ANTLER_IVORY_MAT,
      p,
      { tubularSegments: 8, radialSegments: 6, name: 'Stag_Antler_Brow' },
    );
    headPivot.add(browTine);

    const midTine = makeSplineTubeMesh(
      [
        new THREE.Vector3(side * 0.31, 0.46, -0.01),
        new THREE.Vector3(side * 0.44, 0.64, -0.04),
        new THREE.Vector3(side * 0.5, 0.76, -0.02),
      ],
      0.02,
      0.008,
      STAG_ANTLER_IVORY_MAT,
      p,
      { tubularSegments: 8, radialSegments: 6, name: 'Stag_Antler_Fork' },
    );
    headPivot.add(midTine);
  }

  group.add(headPivot);
  group.scale.setScalar(scale);
  return { group, headPivot };
}

/**
 * Pastel anime woodland butterfly with two articulated flapping wings.
 */
function buildWoodlandButterfly(
  p: KonohaMaterialPalette,
  wingMat: THREE.Material,
  scale = 1.0,
): { group: THREE.Group; wingL: THREE.Object3D; wingR: THREE.Object3D } {
  const group = new THREE.Group();
  group.name = 'Woodland_Butterfly';

  const body = createBeveledKonohaDrumMesh(0.018, 0.014, 0.14, PASTEL_INK_CHARCOAL_MAT, p, {
    name: 'Butterfly_Body',
    radialSegments: 8,
    noEdges: true,
  });
  body.rotation.x = Math.PI * 0.5;
  group.add(body);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.08, 0.13, 0.22, 0.14, 0.2, 0.02);
  wingShape.bezierCurveTo(0.18, -0.03, 0.1, -0.02, 0.08, -0.04);
  wingShape.bezierCurveTo(0.16, -0.09, 0.12, -0.17, 0.02, -0.11);
  wingShape.lineTo(0, -0.02);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.006, bevelEnabled: false });
  wingGeo.rotateX(Math.PI * 0.5);

  const wingL = new THREE.Group();
  const wingLMesh = makeKonohaMesh(wingGeo, wingMat, p, { name: 'Butterfly_Wing_L', noEdges: true });
  wingL.add(wingLMesh);
  group.add(wingL);

  const wingR = new THREE.Group();
  const wingRMesh = makeKonohaMesh(wingGeo.clone(), wingMat, p, { name: 'Butterfly_Wing_R', noEdges: true });
  wingRMesh.scale.x = -1;
  wingR.add(wingRMesh);
  group.add(wingR);

  group.scale.setScalar(scale);
  return { group, wingL, wingR };
}

// ============================================================================
// PIECE 1 (Wilds_79): ANIMATED KOI LOTUS POND & BAMBOO SHISHI-ODOSHI (2x2, H 5.4m)
// ============================================================================

function buildAnimatedKoiLotusPond(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_79_Animated_Koi_Lotus_Pond';
  const stage = new THREE.Group();
  stage.name = 'Koi_Pond_Stage';
  root.add(stage);

  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  // 1. Sculpted rounded pastel garden meadow plinth (approx 10.6m x 10.6m)
  const basePlinth = createBeveledKonohaDrumMesh(5.15, 5.38, 0.44, PASTEL_SANDSTONE_MAT, p, {
    name: 'Pond_Stone_Foundation',
    radialSegments: 28,
    bevel: 0.08,
  });
  basePlinth.position.set(0, 0.22, 0);
  stage.add(basePlinth);

  const meadowRim = createBeveledKonohaDrumMesh(5.04, 5.14, 0.24, PASTEL_MEADOW_GRASS_MAT, p, {
    name: 'Pond_Meadow_Terrace',
    radialSegments: 28,
    bevel: 0.06,
  });
  meadowRim.position.set(0, 0.44, 0);
  stage.add(meadowRim);

  // Recessed turquoise lagoon basin + crystal-clear pastel water volume
  const pondBed = createBeveledKonohaDrumMesh(3.48, 3.32, 0.14, PASTEL_DEEP_BED_MAT, p, {
    name: 'Koi_Lagoon_Bed',
    radialSegments: 28,
    noEdges: true,
  });
  pondBed.position.set(0.1, 0.44, 0.15);
  stage.add(pondBed);

  const waterSurface = createBeveledKonohaDrumMesh(3.46, 3.46, 0.26, PASTEL_LAGOON_WATER_MAT, p, {
    name: 'Koi_Lagoon_Water',
    radialSegments: 28,
    noEdges: true,
  });
  waterSurface.position.set(0.1, 0.56, 0.15);
  stage.add(waterSurface);

  // Perimeter mossy garden boulders & flat stone curb framing the lagoon
  const rimRockPositions: Array<[number, number, number, number, number]> = [
    [-3.15, -1.65, 0.85, 0.62, 0.72],
    [-3.42, 0.3, 0.78, 0.54, 0.88],
    [-2.75, 2.25, 0.92, 0.66, 0.74],
    [-0.95, 3.45, 0.84, 0.48, 0.68],
    [1.45, 3.5, 0.95, 0.58, 0.76],
    [3.35, 1.95, 0.88, 0.64, 0.82],
    [3.55, -0.35, 0.82, 0.56, 0.78],
    [2.78, -2.28, 0.96, 0.74, 0.84],
    [0.65, -3.25, 1.05, 0.82, 0.86],
    [-1.55, -3.05, 0.98, 0.76, 0.82],
  ];
  for (let i = 0; i < rimRockPositions.length; i++) {
    const [rx, rz, sx, sy, sz] = rimRockPositions[i];
    const rock = createChiseledRockMesh(p, {
      rx: sx,
      ry: sy,
      rz: sz,
      seed: 790 + i * 13,
      mat: i % 2 === 0 ? PASTEL_SLATE_ROCK_MAT : PASTEL_SANDSTONE_MAT,
      profile: 'boulder',
      name: `Pond_Rim_Rock_${i}`,
    });
    rock.position.set(rx, 0.44, rz);
    stage.add(rock);

    if (i % 2 === 0) {
      const cap = createFittedGrassCapMesh(sx * 0.78, 0.14, sz * 0.78, 90 + i, PASTEL_MOSS_MAT, p, `Pond_Moss_${i}`);
      cap.position.set(rx, 0.44 + sy * 0.84, rz);
      stage.add(cap);
    }
  }

  // Organic chiseled stepping flagstones & river pebbles curving cleanly across the front-left edge of the pond
  const steppingCoords: Array<[number, number, number]> = [
    [-2.05, 2.45, 0.52],
    [-1.12, 2.02, 0.48],
    [-0.18, 2.38, 0.54],
    [0.85, 2.15, 0.46],
    [1.82, 2.42, 0.52],
  ];
  for (let i = 0; i < steppingCoords.length; i++) {
    const [sx, sz, sr] = steppingCoords[i];
    const stone = createChiseledRockMesh(p, {
      rx: sr * 1.04,
      ry: 0.24,
      rz: sr * 0.88,
      seed: 751 + i * 11,
      profile: 'flagstone',
      mat: PASTEL_PEBBLE_MAT,
      detail: 1,
      edgeAngle: 42,
      name: `Stepping_Stone_${i}`,
    });
    stone.position.set(sx, 0.52, sz);
    stone.rotation.y = (i - 2) * 0.28;
    stage.add(stone);
  }

  for (const [px, pz, sd] of [
    [-2.65, 1.95, 761],
    [2.52, 2.05, 769],
  ] as const) {
    const pebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 7,
      spread: 0.72,
      scale: 0.92,
      seed: sd,
      mat: PASTEL_PEBBLE_MAT,
      altMat: PASTEL_SLATE_ROCK_MAT,
      name: `Pond_Edge_Pebbles_${sd}`,
    });
    pebbles.position.set(px, 0.55, pz);
    stage.add(pebbles);
  }

  // 2. Five articulated swimming Nishikigoi koi fish on smooth elliptical orbits
  const koiSpecs: Array<{
    variant: 'kohaku' | 'yamabuki' | 'sanke' | 'asagi' | 'sakura';
    radiusX: number;
    radiusZ: number;
    speed: number;
    phase: number;
    dir: number;
    scale: number;
    y: number;
  }> = [
    { variant: 'kohaku', radiusX: 1.95, radiusZ: 1.45, speed: 0.58, phase: 0.3, dir: 1, scale: 1.38, y: 0.65 },
    { variant: 'yamabuki', radiusX: 1.48, radiusZ: 1.85, speed: 0.64, phase: 1.85, dir: -1, scale: 1.32, y: 0.64 },
    { variant: 'sanke', radiusX: 2.35, radiusZ: 1.65, speed: 0.5, phase: 3.1, dir: 1, scale: 1.42, y: 0.65 },
    { variant: 'asagi', radiusX: 1.12, radiusZ: 1.05, speed: 0.72, phase: 4.4, dir: -1, scale: 1.22, y: 0.66 },
    { variant: 'sakura', radiusX: 1.82, radiusZ: 2.15, speed: 0.54, phase: 5.3, dir: 1, scale: 1.28, y: 0.64 },
  ];

  const koiGroup = new THREE.Group();
  koiGroup.name = 'Animated_Koi_School';
  stage.add(koiGroup);

  const pondCenterX = 0.1;
  const pondCenterZ = 0.15;

  for (const ks of koiSpecs) {
    const koi = buildSculptedKoiFish(p, ks.variant, ks.scale);
    koiGroup.add(koi.group);

    const updateKoi = (t: number) => {
      const ang = ks.phase + t * ks.speed * ks.dir;
      const x = pondCenterX + Math.cos(ang) * ks.radiusX;
      const z = pondCenterZ + Math.sin(ang) * ks.radiusZ;
      const dx = -Math.sin(ang) * ks.radiusX * ks.dir;
      const dz = Math.cos(ang) * ks.radiusZ * ks.dir;
      koi.group.position.set(x, ks.y + Math.sin(t * 2.1 + ks.phase) * 0.015, z);
      koi.group.rotation.y = Math.atan2(dx, dz);
      const wag = Math.sin(t * 6.5 + ks.phase * 2.0);
      koi.tailPivot.rotation.y = wag * 0.42;
      koi.finL.rotation.y = Math.sin(t * 4.5 + ks.phase) * 0.22;
      koi.finR.rotation.y = -Math.sin(t * 4.5 + ks.phase) * 0.22;
    };
    updateKoi(0);
    animatedHooks.push(updateKoi);
  }

  // 3. Animated expanding water ripple rings on the lagoon surface
  const rippleSpecs = [
    { x: 0.45, z: -0.55, phase: 0.0 },
    { x: -1.15, z: 0.65, phase: 0.35 },
    { x: 1.55, z: 0.8, phase: 0.7 },
  ];
  for (let i = 0; i < rippleSpecs.length; i++) {
    const rs = rippleSpecs[i];
    const ring = makeKonohaMesh(
      new THREE.TorusGeometry(0.45, 0.016, 6, 24),
      PASTEL_RIPPLE_MAT,
      p,
      { name: `Water_Ripple_${i}`, noEdges: true },
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(rs.x, 0.695, rs.z);
    stage.add(ring);

    const updateRipple = (t: number) => {
      const cycle = (t * 0.45 + rs.phase) % 1;
      const sc = 0.42 + cycle * 1.15;
      ring.scale.set(sc, sc, 1);
    };
    updateRipple(0);
    animatedHooks.push(updateRipple);
  }

  // 4. Notched lily pads & pastel pink/cream water lilies
  const lilyCoords: Array<[number, number, number, boolean]> = [
    [-1.75, -0.85, 0.36, true],
    [-1.25, -1.25, 0.28, false],
    [1.85, -0.95, 0.38, true],
    [2.32, -0.45, 0.29, false],
    [0.35, 1.35, 0.34, true],
    [-0.55, -1.65, 0.31, false],
    [1.35, 1.48, 0.33, true],
  ];
  for (let i = 0; i < lilyCoords.length; i++) {
    const [lx, lz, lr, bloom] = lilyCoords[i];
    const pad = buildAAALilyPadWithLotus(lr, bloom, 79 + i * 7);
    pad.position.set(lx, 0.695, lz);
    stage.add(pad);
  }

  // 5. Animated bamboo Shishi-Odoshi (tilting deer-scarer water fountain)
  const fountainGroup = new THREE.Group();
  fountainGroup.name = 'Bamboo_Shishi_Odoshi';
  fountainGroup.position.set(0.6, 0.55, -2.55);

  // Twin bamboo support posts & crossbar
  for (const sx of [-0.26, 0.26]) {
    const post = createBeveledKonohaDrumMesh(0.055, 0.062, 0.95, PASTEL_BAMBOO_GREEN_MAT, p, {
      name: 'Shishi_Post',
      radialSegments: 10,
      noEdges: true,
    });
    post.position.set(sx, 0.48, 0);
    fountainGroup.add(post);
  }
  const axle = createBeveledKonohaDrumMesh(0.025, 0.025, 0.64, PASTEL_BAMBOO_NODE_MAT, p, {
    name: 'Shishi_Axle',
    radialSegments: 8,
    noEdges: true,
  });
  axle.rotation.z = Math.PI * 0.5;
  axle.position.set(0, 0.62, 0);
  fountainGroup.add(axle);

  // Rocker bamboo tube pivot
  const rockerPivot = new THREE.Group();
  rockerPivot.name = 'Shishi_Rocker_Pivot';
  rockerPivot.position.set(0, 0.62, 0);
  const rockerTube = createBeveledKonohaDrumMesh(0.072, 0.072, 1.18, PASTEL_BAMBOO_GREEN_MAT, p, {
    name: 'Shishi_Rocker_Tube',
    radialSegments: 12,
    noEdges: true,
  });
  rockerTube.rotation.x = Math.PI * 0.5;
  rockerTube.position.set(0, 0, 0.08);
  rockerPivot.add(rockerTube);
  fountainGroup.add(rockerPivot);

  // Upper bamboo feed spout & clear water pour stream into rocker + pond
  const feedPost = createBeveledKonohaDrumMesh(0.068, 0.075, 1.55, PASTEL_BAMBOO_GREEN_MAT, p, {
    name: 'Shishi_Feed_Post',
    radialSegments: 10,
    noEdges: true,
  });
  feedPost.position.set(0, 0.78, -0.52);
  fountainGroup.add(feedPost);

  const spout = createBeveledKonohaDrumMesh(0.048, 0.052, 0.85, PASTEL_BAMBOO_GREEN_MAT, p, {
    name: 'Shishi_Spout',
    radialSegments: 10,
    noEdges: true,
  });
  spout.rotation.x = Math.PI * 0.56;
  spout.position.set(0, 1.38, -0.14);
  fountainGroup.add(spout);

  const pourStream = makeSplineTubeMesh(
    [
      new THREE.Vector3(0, 1.28, 0.25),
      new THREE.Vector3(0, 0.92, 0.42),
      new THREE.Vector3(0, 0.14, 0.56),
    ],
    0.032,
    0.048,
    PASTEL_WATER_STREAM_MAT,
    p,
    { tubularSegments: 10, radialSegments: 8, name: 'Shishi_Water_Stream' },
  );
  fountainGroup.add(pourStream);
  stage.add(fountainGroup);

  const updateRocker = (t: number) => {
    const phase = (t * 0.55) % (Math.PI * 2);
    const tilt = Math.sin(phase) > 0.65 ? 0.46 : -0.16 + Math.sin(phase) * 0.08;
    rockerPivot.rotation.x = tilt;
  };
  updateRocker(0);
  animatedHooks.push(updateRocker);

  // 6. Vermilion curved garden rail + Yukimi-dōrō stone garden lantern on pedestal
  const railGroup = new THREE.Group();
  railGroup.name = 'Pond_Vermilion_Rail';
  for (let i = 0; i < 4; i++) {
    const ang = -2.45 + i * 0.36;
    const post = createBeveledKonohaDrumMesh(0.065, 0.072, 1.05, PASTEL_LACQUER_VERMILION_MAT, p, {
      name: `Rail_Post_${i}`,
      radialSegments: 10,
    });
    post.position.set(Math.cos(ang) * 4.35, 1.05, Math.sin(ang) * 4.35);
    railGroup.add(post);

    const finial = makeKonohaMesh(new THREE.SphereGeometry(0.082, 10, 8), PASTEL_GOLD_TRIM_MAT, p, {
      name: `Rail_Finial_${i}`,
      noEdges: true,
    });
    finial.position.set(post.position.x, 1.6, post.position.z);
    railGroup.add(finial);
  }
  const railBarPts = [0, 1, 2, 3].map((i) => {
    const ang = -2.45 + i * 0.36;
    return new THREE.Vector3(Math.cos(ang) * 4.35, 1.44, Math.sin(ang) * 4.35);
  });
  railGroup.add(
    makeSplineTubeMesh(railBarPts, 0.052, 0.052, PASTEL_LACQUER_VERMILION_MAT, p, {
      name: 'Rail_Top_Beam',
      tubularSegments: 14,
      radialSegments: 8,
    }),
  );
  const railMidPts = railBarPts.map((pt) => new THREE.Vector3(pt.x, 1.02, pt.z));
  railGroup.add(
    makeSplineTubeMesh(railMidPts, 0.036, 0.036, PASTEL_LACQUER_VERMILION_MAT, p, {
      name: 'Rail_Mid_Beam',
      tubularSegments: 14,
      radialSegments: 8,
    }),
  );
  stage.add(railGroup);
  addExplode(explodeLayers, railGroup, 1.1);

  // Slender Yukimi-dōrō stone lantern pedestal on right shore
  const lanternFoot = createBeveledKonohaDrumMesh(0.32, 0.38, 0.22, PASTEL_SLATE_ROCK_MAT, p, {
    name: 'Pond_Lantern_Foot',
    radialSegments: 8,
  });
  lanternFoot.position.set(3.55, 0.64, 1.05);
  stage.add(lanternFoot);

  const lanternPedestal = createBeveledKonohaDrumMesh(0.18, 0.24, 0.74, PASTEL_SLATE_ROCK_MAT, p, {
    name: 'Pond_Lantern_Base',
    radialSegments: 8,
  });
  lanternPedestal.position.set(3.55, 1.08, 1.05);
  stage.add(lanternPedestal);

  const lantern = createKonohaLantern(p, 1.12);
  lantern.position.set(3.55, 1.44, 1.05);
  stage.add(lantern);
  animatedBeacons.push(lantern);

  // 7. Pastel sakura tree, sculpted niwaki pine, reeds, ferns & blossoms (height ~5.4m)
  const sakura = buildAAABroadleafTree({ species: 'sakura', radius: 1.55, height: 4.85, seed: 791 });
  sakura.position.set(-3.15, 0.52, -2.65);
  stage.add(sakura);
  addExplode(explodeLayers, sakura, 1.8);

  const pine = buildAAANiwakiPine({ species: 'kiriPine', scale: 0.92, seed: 792 });
  pine.position.set(3.05, 0.52, -2.55);
  stage.add(pine);
  addExplode(explodeLayers, pine, 1.6);

  // Bamboo accent cluster behind the shishi-odoshi
  for (let b = 0; b < 5; b++) {
    const stalk = buildAAABambooStalk({
      height: 3.1 + (b % 3) * 0.65,
      radius: 0.055,
      bendX: (b - 2) * 0.14,
      bendZ: -0.18,
      seed: 795 + b,
    });
    stalk.position.set(-0.35 + b * 0.42, 0.52, -3.75 + (b % 2) * 0.25);
    stage.add(stalk);
  }

  // Shoreline reeds, pink/cream bushes & woodland ferns
  const reedPositions: Array<[number, number, number]> = [
    [-3.65, 1.45, 1.05],
    [3.55, 2.65, 0.98],
    [2.45, -3.15, 1.1],
    [-2.45, 3.25, 0.92],
  ];
  for (let i = 0; i < reedPositions.length; i++) {
    const [rx, rz, sc] = reedPositions[i];
    const reed = buildAAACanalReedTussock(sc, 790 + i);
    reed.position.set(rx, 0.52, rz);
    stage.add(reed);
  }

  const bushL = buildAAABush({ species: 'konohaGreen', radius: 0.72, blossoms: 'pink', seed: 798 });
  bushL.position.set(-3.85, 0.52, -0.75);
  stage.add(bushL);

  const bushR = buildAAABush({ species: 'konohaGreen', radius: 0.68, blossoms: 'cream', seed: 799 });
  bushR.position.set(3.75, 0.52, -1.15);
  stage.add(bushR);

  const fern = buildAAARainforestFern(1.15, 794);
  fern.position.set(-2.95, 0.52, 2.75);
  stage.add(fern);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// ============================================================================
// PIECE 2 (Wilds_80): STYLIZED SUMMONING SCROLL SANCTUM (1x1, H 5.6m)
// ============================================================================

function buildGrandSummoningScrollSanctum(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_80_Stylized_Summoning_Scroll_Sanctum';
  const stage = new THREE.Group();
  stage.name = 'Summon_Scroll_Sanctum_Stage';
  root.add(stage);

  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  // 1. Octagonal carved sandstone Kuchiyose summoning dais (footprint ~5.4m x 5.4m)
  const baseSlab = createBeveledKonohaDrumMesh(2.55, 2.72, 0.36, PASTEL_SANDSTONE_MAT, p, {
    name: 'Sanctum_Base_Octagon',
    radialSegments: 8,
    bevel: 0.06,
  });
  baseSlab.position.set(0, 0.18, 0);
  stage.add(baseSlab);

  const upperDais = createBeveledKonohaDrumMesh(2.12, 2.26, 0.28, PASTEL_WARM_STRATA_MAT, p, {
    name: 'Sanctum_Upper_Dais',
    radialSegments: 8,
    bevel: 0.05,
  });
  upperDais.position.set(0, 0.48, 0);
  stage.add(upperDais);

  // Glowing pastel-cyan summoning formula seal rings embedded on top of dais
  const outerFormula = makeKonohaMesh(
    new THREE.TorusGeometry(1.75, 0.042, 8, 32),
    PASTEL_CHAKRA_CYAN_MAT,
    p,
    { name: 'Kuchiyose_Seal_Outer', noEdges: true },
  );
  outerFormula.rotation.x = Math.PI * 0.5;
  outerFormula.position.set(0, 0.635, 0);
  stage.add(outerFormula);
  animatedBeacons.push(outerFormula);

  const innerFormula = makeKonohaMesh(
    new THREE.TorusGeometry(1.12, 0.032, 8, 28),
    PASTEL_CHAKRA_CYAN_MAT,
    p,
    { name: 'Kuchiyose_Seal_Inner', noEdges: true },
  );
  innerFormula.rotation.x = Math.PI * 0.5;
  innerFormula.position.set(0, 0.638, 0);
  stage.add(innerFormula);

  // 8 radial seal script bars & corner carved stone rune bollards
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const runeBar = createBeveledKonohaBlockMesh(0.08, 0.03, 0.56, PASTEL_INK_CHARCOAL_MAT, p, {
      name: `Seal_Formula_Bar_${i}`,
      noEdges: true,
    });
    runeBar.position.set(Math.cos(ang) * 1.44, 0.635, Math.sin(ang) * 1.44);
    runeBar.rotation.y = -ang + Math.PI * 0.5;
    stage.add(runeBar);

    if (i % 2 === 0) {
      const bollard = createBeveledKonohaDrumMesh(0.16, 0.21, 0.62, PASTEL_SLATE_ROCK_MAT, p, {
        name: `Seal_Bollard_${i}`,
        radialSegments: 6,
      });
      bollard.position.set(Math.cos(ang) * 2.18, 0.65, Math.sin(ang) * 2.18);
      stage.add(bollard);

      const orb = makeKonohaMesh(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, -0.11),
            new THREE.Vector2(0.082, -0.03),
            new THREE.Vector2(0.095, 0),
            new THREE.Vector2(0.082, 0.03),
            new THREE.Vector2(0, 0.11),
          ],
          6,
        ),
        PASTEL_CHAKRA_CYAN_MAT,
        p,
        {
          name: `Seal_Bollard_Gem_${i}`,
          noEdges: true,
        },
      );
      orb.position.set(bollard.position.x, 1.02, bollard.position.z);
      stage.add(orb);
    }
  }

  // 2. Central sculpted cedar-and-gold scroll lectern holding giant unfurled summoning scroll
  const lecternGroup = new THREE.Group();
  lecternGroup.name = 'Grand_Scroll_Lectern';
  const lecternBase = createBeveledKonohaBlockMesh(1.85, 0.24, 1.05, p.woodTimber, p, {
    name: 'Lectern_Foot',
  });
  lecternBase.position.set(0, 0.72, 0.28);
  lecternGroup.add(lecternBase);

  for (const sx of [-0.72, 0.72]) {
    const leg = createBeveledKonohaBlockMesh(0.16, 0.72, 0.62, p.woodTimber, p, {
      name: 'Lectern_Upright',
    });
    leg.position.set(sx, 1.14, 0.28);
    lecternGroup.add(leg);

    const cradle = createBeveledKonohaBlockMesh(0.18, 0.14, 0.92, PASTEL_GOLD_TRIM_MAT, p, {
      name: 'Lectern_Gold_Bracket',
    });
    cradle.position.set(sx, 1.5, 0.28);
    cradle.rotation.x = 0.28;
    lecternGroup.add(cradle);
  }

  const grandScroll = buildStylizedUnfurledScroll(p, {
    length: 1.92,
    width: 0.98,
    accentMat: PASTEL_LACQUER_VERMILION_MAT,
    name: 'Grand_Unfurled_Summoning_Scroll',
  });
  grandScroll.position.set(0, 1.56, 0.28);
  grandScroll.rotation.x = 0.28;
  lecternGroup.add(grandScroll);
  stage.add(lecternGroup);
  addExplode(explodeLayers, lecternGroup, 1.0);

  // 3. Translucent chakra energy pillar linking pedestal to hovering animated elemental scroll
  const chakraPillar = createBeveledKonohaDrumMesh(0.32, 0.44, 2.35, PASTEL_CHAKRA_PILLAR_MAT, p, {
    name: 'Chakra_Summon_Pillar',
    radialSegments: 18,
    noEdges: true,
  });
  chakraPillar.position.set(0, 1.82, 0.28);
  stage.add(chakraPillar);

  const hoverPivot = new THREE.Group();
  hoverPivot.name = 'Hovering_Chakra_Scroll_Pivot';
  hoverPivot.position.set(0, 2.86, 0.28);

  const hoveringScroll = buildRolledShinobiScroll(p, {
    length: 1.38,
    radius: 0.16,
    colorMat: PASTEL_LACQUER_VERMILION_MAT,
    name: 'Hovering_Grand_Scroll',
  });
  hoveringScroll.rotation.z = 0.18;
  hoverPivot.add(hoveringScroll);

  const chakraHalo = makeKonohaMesh(
    new THREE.TorusGeometry(0.68, 0.032, 8, 28),
    PASTEL_CHAKRA_CYAN_MAT,
    p,
    { name: 'Chakra_Hover_Halo', noEdges: true },
  );
  chakraHalo.rotation.x = Math.PI * 0.42;
  hoverPivot.add(chakraHalo);
  stage.add(hoverPivot);

  const updateHover = (t: number) => {
    hoverPivot.position.y = 2.86 + Math.sin(t * 2.2) * 0.14;
    hoverPivot.rotation.y = t * 0.85;
    chakraHalo.rotation.z = -t * 1.4;
    outerFormula.rotation.z = t * 0.35;
    innerFormula.rotation.z = -t * 0.55;
  };
  updateHover(0);
  animatedHooks.push(updateHover);

  // 4. Five-element pastel scroll rack behind the lectern
  const rackGroup = new THREE.Group();
  rackGroup.name = 'Elemental_Scroll_Rack';
  rackGroup.position.set(-0.92, 0.62, -1.08);
  rackGroup.rotation.y = 0.32;

  for (const sx of [-0.62, 0.62]) {
    const rackPost = createBeveledKonohaBlockMesh(0.11, 1.72, 0.14, p.woodTimber, p, {
      name: 'Scroll_Rack_Post',
    });
    rackPost.position.set(sx, 0.86, 0);
    rackGroup.add(rackPost);
  }
  const rackRoof = createBeveledKonohaBlockMesh(1.56, 0.14, 0.54, PASTEL_LACQUER_VERMILION_MAT, p, {
    name: 'Scroll_Rack_Header',
  });
  rackRoof.position.set(0, 1.74, 0);
  rackGroup.add(rackRoof);

  for (let s = 0; s < 5; s++) {
    const shelfY = 0.34 + s * 0.28;
    const bar = createBeveledKonohaBlockMesh(1.24, 0.06, 0.18, p.woodTimber, p, {
      name: `Rack_Shelf_${s}`,
    });
    bar.position.set(0, shelfY, 0);
    rackGroup.add(bar);

    const elemScroll = buildRolledShinobiScroll(p, {
      length: 0.94,
      radius: 0.088,
      colorMat: SCROLL_ELEMENT_MATS[s],
      name: `Elemental_Scroll_${s}`,
    });
    elemScroll.position.set(0, shelfY + 0.1, 0.02);
    rackGroup.add(elemScroll);
  }
  stage.add(rackGroup);
  addExplode(explodeLayers, rackGroup, 1.3);

  // 5. Slender stone lantern post + blooming pastel sakura sapling (height ~5.6m)
  const lanternPost = createBeveledKonohaDrumMesh(0.15, 0.21, 0.92, PASTEL_SLATE_ROCK_MAT, p, {
    name: 'Sanctum_Lantern_Pillar',
    radialSegments: 8,
  });
  lanternPost.position.set(1.52, 0.86, 1.22);
  stage.add(lanternPost);

  const lantern = createKonohaLantern(p, 0.96);
  lantern.position.set(1.52, 1.32, 1.22);
  stage.add(lantern);
  animatedBeacons.push(lantern);

  const sakuraSapling = buildAAABroadleafTree({ species: 'sakura', radius: 1.32, height: 5.02, seed: 801 });
  sakuraSapling.position.set(1.05, 0.56, -1.18);
  stage.add(sakuraSapling);
  addExplode(explodeLayers, sakuraSapling, 1.8);

  const mossBush = buildAAABush({ species: 'konohaGreen', radius: 0.54, blossoms: 'pink', seed: 802 });
  mossBush.position.set(-1.68, 0.44, 0.95);
  stage.add(mossBush);

  const grass = buildAAAGrassCluster(1.05, 'konohaGreen', 803);
  grass.position.set(-1.95, 0.38, -0.35);
  stage.add(grass);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// ============================================================================
// PIECE 3 (Wilds_81): DETAILED STRATIFIED MOSSY ROCK FORMATIONS (2x1, H 8.4m)
// ============================================================================

function buildLayeredMossyKarstRockFormations(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_81_Detailed_Stratified_Rock_Formations';
  const stage = new THREE.Group();
  stage.name = 'Stratified_Karst_Stage';
  root.add(stage);

  const explodeLayers: ExplodeLayerEntry[] = [];

  // Shared pastel rocky meadow ground strip (approx 10.8m x 5.4m)
  const basePlate = createBeveledKonohaBlockMesh(10.6, 0.48, 5.1, PASTEL_SANDSTONE_MAT, p, {
    name: 'Karst_Bedrock_Base',
    cornerRadius: 0.85,
  });
  basePlate.position.set(0, 0.24, 0);
  stage.add(basePlate);

  const turfTop = createBeveledKonohaBlockMesh(10.2, 0.16, 4.7, PASTEL_MEADOW_GRASS_MAT, p, {
    name: 'Karst_Meadow_Floor',
    cornerRadius: 0.72,
  });
  turfTop.position.set(0, 0.52, 0);
  stage.add(turfTop);

  // FORMATION A (Left): Cohesive cantilevered stratified sedimentary hoodoo spire + cliff bonsai pine
  const hoodooGroup = new THREE.Group();
  hoodooGroup.name = 'Stratified_Hoodoo_Spire';
  const strataSpecs: Array<{ y: number; rx: number; ry: number; rz: number; ox: number; oz: number; mat: THREE.Material }> = [
    { y: 0.48, rx: 1.98, ry: 1.38, rz: 1.65, ox: -3.28, oz: -0.15, mat: PASTEL_WARM_STRATA_MAT },
    { y: 1.48, rx: 1.62, ry: 1.26, rz: 1.42, ox: -3.18, oz: -0.08, mat: PASTEL_SANDSTONE_MAT },
    { y: 2.38, rx: 1.34, ry: 1.18, rz: 1.24, ox: -3.28, oz: -0.18, mat: PASTEL_SLATE_ROCK_MAT },
    { y: 3.22, rx: 1.56, ry: 1.22, rz: 1.34, ox: -3.14, oz: -0.1, mat: PASTEL_WARM_STRATA_MAT },
    { y: 4.12, rx: 1.76, ry: 1.28, rz: 1.44, ox: -3.04, oz: -0.14, mat: PASTEL_SANDSTONE_MAT },
    { y: 5.02, rx: 1.42, ry: 1.04, rz: 1.22, ox: -3.06, oz: -0.12, mat: PASTEL_WARM_STRATA_MAT },
  ];
  for (let i = 0; i < strataSpecs.length; i++) {
    const st = strataSpecs[i];
    const slab = createChiseledRockMesh(p, {
      rx: st.rx,
      ry: st.ry,
      rz: st.rz,
      seed: 810 + i * 19,
      profile: i >= 3 ? 'archStone' : 'crag',
      mat: st.mat,
      name: `Hoodoo_Stratum_${i}`,
    });
    slab.position.set(st.ox, st.y, st.oz);
    hoodooGroup.add(slab);
  }

  // Flanking sandstone shoulder buttress grounding the spire cleanly
  const hoodooButtress = createChiseledRockMesh(p, {
    rx: 1.15,
    ry: 2.15,
    rz: 1.08,
    seed: 813,
    profile: 'buttress',
    mat: PASTEL_SANDSTONE_MAT,
    name: 'Hoodoo_Base_Buttress',
  });
  hoodooButtress.position.set(-2.12, 0.48, -0.35);
  hoodooGroup.add(hoodooButtress);

  // Lush moss crown & clinging niwaki pine atop hoodoo (reaches ~8.4m!)
  const hoodooCap = createFittedGrassCapMesh(1.32, 0.24, 1.14, 811, PASTEL_MOSS_MAT, p, 'Hoodoo_Moss_Cap');
  hoodooCap.position.set(-3.06, 5.96, -0.12);
  hoodooGroup.add(hoodooCap);

  const cliffPine = buildAAANiwakiPine({ species: 'kiriPine', scale: 0.65, windswept: true, seed: 812 });
  cliffPine.position.set(-3.02, 6.02, -0.12);
  hoodooGroup.add(cliffPine);

  stage.add(hoodooGroup);
  addExplode(explodeLayers, hoodooGroup, 1.5);

  // FORMATION B (Center): Split-cleft rock cradle bursting with tall pastel seafoam & rose-quartz crystals
  const crystalGroup = new THREE.Group();
  crystalGroup.name = 'Quartz_Cleft_Formation';
  const leftCleft = createChiseledRockMesh(p, {
    rx: 1.15,
    ry: 1.75,
    rz: 1.24,
    seed: 815,
    profile: 'crag',
    mat: PASTEL_SLATE_ROCK_MAT,
    name: 'Cleft_Boulder_L',
  });
  leftCleft.position.set(-0.78, 0.48, -0.12);
  leftCleft.rotation.z = 0.2;
  crystalGroup.add(leftCleft);

  const rightCleft = createChiseledRockMesh(p, {
    rx: 1.12,
    ry: 1.92,
    rz: 1.18,
    seed: 816,
    profile: 'crag',
    mat: PASTEL_WARM_STRATA_MAT,
    name: 'Cleft_Boulder_R',
  });
  rightCleft.position.set(0.84, 0.48, -0.22);
  rightCleft.rotation.z = -0.18;
  crystalGroup.add(rightCleft);

  const crystalBedRock = createChiseledRockMesh(p, {
    rx: 1.25,
    ry: 0.96,
    rz: 1.12,
    seed: 817,
    profile: 'boulder',
    mat: PASTEL_SLATE_ROCK_MAT,
    name: 'Crystal_Cradle_Rock',
  });
  crystalBedRock.position.set(0.02, 0.48, 0.16);
  crystalGroup.add(crystalBedRock);

  // Prominent faceted hexagonal crystal prisms erupting forward & upward from the cleft
  const crystalSpecs: Array<{
    x: number;
    y: number;
    z: number;
    r: number;
    h: number;
    rx: number;
    rz: number;
    mat: THREE.Material;
  }> = [
    { x: 0.02, y: 1.95, z: 0.14, r: 0.32, h: 2.45, rx: 0.12, rz: -0.05, mat: PASTEL_QUARTZ_CYAN_MAT },
    { x: -0.34, y: 1.68, z: 0.34, r: 0.24, h: 1.82, rx: 0.24, rz: 0.3, mat: PASTEL_QUARTZ_ROSE_MAT },
    { x: 0.38, y: 1.78, z: 0.08, r: 0.26, h: 1.98, rx: 0.08, rz: -0.28, mat: PASTEL_CRYSTAL_LAVENDER_MAT },
    { x: 0.16, y: 1.46, z: 0.56, r: 0.21, h: 1.48, rx: 0.36, rz: -0.14, mat: PASTEL_QUARTZ_CYAN_MAT },
    { x: -0.46, y: 1.35, z: -0.08, r: 0.19, h: 1.38, rx: -0.18, rz: 0.36, mat: PASTEL_QUARTZ_ROSE_MAT },
    { x: 0.52, y: 1.38, z: 0.44, r: 0.18, h: 1.26, rx: 0.32, rz: -0.38, mat: PASTEL_QUARTZ_CYAN_MAT },
  ];
  for (let i = 0; i < crystalSpecs.length; i++) {
    const cs = crystalSpecs[i];
    const prism = new THREE.Group();
    prism.position.set(cs.x, cs.y, cs.z);
    prism.rotation.set(cs.rx, i * 0.7, cs.rz);

    const shaft = createBeveledKonohaDrumMesh(cs.r * 0.88, cs.r, cs.h * 0.76, cs.mat, p, {
      name: `Crystal_Shaft_${i}`,
      radialSegments: 6,
      subtleEdges: true,
    });
    prism.add(shaft);

    const tip = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(cs.r * 0.9, -cs.h * 0.18),
          new THREE.Vector2(cs.r * 0.72, -cs.h * 0.04),
          new THREE.Vector2(cs.r * 0.36, cs.h * 0.09),
          new THREE.Vector2(0, cs.h * 0.18),
        ],
        6,
      ),
      cs.mat,
      p,
      {
        name: `Crystal_Tip_${i}`,
        subtleEdges: true,
      },
    );
    tip.position.y = cs.h * 0.52;
    prism.add(tip);
    crystalGroup.add(prism);
  }
  stage.add(crystalGroup);
  addExplode(explodeLayers, crystalGroup, 1.3);

  // FORMATION C (Right): Grounded mossy grotto cliff + overhang ledge + 5-stone Zen cairn + mushrooms
  const grottoGroup = new THREE.Group();
  grottoGroup.name = 'Mossy_Grotto_And_Cairn';
  const grottoRear = createChiseledRockMesh(p, {
    rx: 1.88,
    ry: 2.38,
    rz: 1.52,
    seed: 818,
    profile: 'crag',
    mat: PASTEL_WARM_STRATA_MAT,
    name: 'Grotto_Base_Mass',
  });
  grottoRear.position.set(3.25, 0.48, -0.35);
  grottoGroup.add(grottoRear);

  const grottoShelf = createChiseledRockMesh(p, {
    rx: 1.82,
    ry: 0.92,
    rz: 1.58,
    seed: 819,
    profile: 'archStone',
    mat: PASTEL_SANDSTONE_MAT,
    name: 'Grotto_Overhang_Ledge',
  });
  grottoShelf.position.set(3.12, 2.45, 0.08);
  grottoGroup.add(grottoShelf);

  const grottoCap = createFittedGrassCapMesh(1.56, 0.24, 1.34, 820, PASTEL_MOSS_MAT, p, 'Grotto_Moss_Crown');
  grottoCap.position.set(3.12, 3.3, 0.08);
  grottoGroup.add(grottoCap);

  // Balanced 5-stone Zen shinobi trail cairn built from chiseled water-worn flagstones (ZERO plain spheres!)
  const cairnRadii = [0.46, 0.38, 0.31, 0.23, 0.16];
  let cairnY = 3.44;
  for (let i = 0; i < cairnRadii.length; i++) {
    const cr = cairnRadii[i];
    const h = cr * 0.56;
    const stone = createChiseledRockMesh(p, {
      rx: cr * 1.04,
      ry: h,
      rz: cr * 0.92,
      seed: 831 + i * 13,
      profile: 'flagstone',
      mat: i % 2 === 0 ? PASTEL_PEBBLE_MAT : PASTEL_SLATE_ROCK_MAT,
      detail: 1,
      noEdges: true,
      name: `Zen_Cairn_Stone_${i}`,
    });
    stone.position.set(3.08 + (i % 2 === 0 ? -0.02 : 0.02), cairnY, 0.14);
    stone.rotation.y = i * 0.9;
    grottoGroup.add(stone);
    cairnY += h * 0.84;
  }

  // Woodland mushrooms, ferns, AAA pebble scree & rocks nestled around the base
  const shroom1 = buildAAAMushroomCluster(1.25, 811);
  shroom1.position.set(2.15, 0.56, 1.25);
  grottoGroup.add(shroom1);

  const shroom2 = buildAAAMushroomCluster(0.95, 814);
  shroom2.position.set(-1.72, 0.56, 1.38);
  stage.add(shroom2);

  for (const [px, pz, sd] of [
    [-2.85, 1.48, 841],
    [1.05, 1.52, 847],
  ] as const) {
    const screePebbles = buildAAAPebbleCluster({
      style: 'karst',
      count: 8,
      spread: 0.86,
      scale: 0.98,
      seed: sd,
      mat: PASTEL_PEBBLE_MAT,
      altMat: PASTEL_SLATE_ROCK_MAT,
      name: `Karst_Scree_Pebbles_${sd}`,
    });
    screePebbles.position.set(px, 0.54, pz);
    stage.add(screePebbles);
  }

  stage.add(grottoGroup);
  addExplode(explodeLayers, grottoGroup, 1.4);

  // Foreground scree stones, lush ferns & blossom shrub
  const screeCoords: Array<[number, number, number]> = [
    [-4.35, 1.42, 0.56],
    [-1.45, -1.48, 0.62],
    [1.65, -1.35, 0.58],
    [4.42, 1.35, 0.52],
  ];
  for (let i = 0; i < screeCoords.length; i++) {
    const [sx, sz, sr] = screeCoords[i];
    const rock = createChiseledRockMesh(p, {
      rx: sr,
      ry: sr * 0.65,
      rz: sr * 0.88,
      seed: 825 + i,
      mat: PASTEL_SLATE_ROCK_MAT,
      name: `Karst_Scree_${i}`,
    });
    rock.position.set(sx, 0.5, sz);
    stage.add(rock);
  }

  const fernL = buildAAARainforestFern(1.25, 817);
  fernL.position.set(-2.35, 0.56, 1.55);
  stage.add(fernL);

  const fernR = buildAAARainforestFern(1.15, 819);
  fernR.position.set(3.95, 0.56, 1.48);
  stage.add(fernR);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.68, blossoms: 'cream', seed: 822 });
  bush.position.set(1.55, 0.56, 1.42);
  stage.add(bush);

  const grass = buildAAAGrassCluster(1.15, 'konohaGreen', 823);
  grass.position.set(-0.35, 0.56, 1.72);
  stage.add(grass);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// PIECE 4 (Wilds_82): WOODLAND FOXES, HOLLOW STUMP & BUTTERFLY GLADE (2x1, H 6.8m)
// ============================================================================

function buildWoodlandSpiritFoxShrineClearing(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_82_Woodland_Fox_And_Wildlife_Glade';
  const stage = new THREE.Group();
  stage.name = 'Fox_Glade_Stage';
  root.add(stage);

  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  // 1. Soft pastel woodland clearing plinth (approx 10.6m x 5.4m)
  const earthBase = createBeveledKonohaBlockMesh(10.5, 0.44, 5.15, PASTEL_SANDSTONE_MAT, p, {
    name: 'Glade_Earth_Base',
    cornerRadius: 1.15,
  });
  earthBase.position.set(0, 0.22, 0);
  stage.add(earthBase);

  const meadowTop = createBeveledKonohaBlockMesh(10.2, 0.18, 4.85, PASTEL_MEADOW_GRASS_MAT, p, {
    name: 'Glade_Mossy_Turf',
    cornerRadius: 1.05,
  });
  meadowTop.position.set(0, 0.5, 0);
  stage.add(meadowTop);

  // 2. Ancient gnarled hollow cedar stump with buttress roots & cozy fox den arch
  const stumpGroup = new THREE.Group();
  stumpGroup.name = 'Ancient_Hollow_Fox_Stump';
  stumpGroup.position.set(-2.35, 0.56, -0.35);

  const stumpCore = createBeveledKonohaDrumMesh(1.18, 1.56, 2.25, p.woodTimber, p, {
    name: 'Hollow_Stump_Trunk',
    radialSegments: 16,
    bevel: 0.08,
  });
  stumpCore.position.set(0, 1.1, 0);
  stumpGroup.add(stumpCore);

  // Cozy recessed fox den arch opening on front face
  const denVoid = createBeveledKonohaDrumMesh(0.54, 0.58, 0.46, HOLLOW_INTERIOR_MAT, p, {
    name: 'Fox_Den_Arch',
    radialSegments: 14,
    noEdges: true,
  });
  denVoid.rotation.x = Math.PI * 0.5;
  denVoid.position.set(0.18, 0.48, 1.24);
  stumpGroup.add(denVoid);

  // Five sweeping gnarled buttress roots + fluted bark ridges anchoring into meadow floor
  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + 0.35;
    const rootTube = makeSplineTubeMesh(
      [
        new THREE.Vector3(Math.cos(ang) * 0.92, 0.95, Math.sin(ang) * 0.92),
        new THREE.Vector3(Math.cos(ang) * 1.48, 0.38, Math.sin(ang) * 1.48),
        new THREE.Vector3(Math.cos(ang) * 2.02, 0.04, Math.sin(ang) * 2.02),
      ],
      0.3,
      0.11,
      p.woodTimber,
      p,
      { tubularSegments: 10, radialSegments: 8, name: `Stump_Root_${r}` },
    );
    stumpGroup.add(rootTube);

    // Fluted gnarled bark rib climbing the stump trunk
    const ribAng = ang + 0.28;
    const barkRib = makeSplineTubeMesh(
      [
        new THREE.Vector3(Math.cos(ribAng) * 1.46, 0.14, Math.sin(ribAng) * 1.46),
        new THREE.Vector3(Math.cos(ribAng) * 1.32, 1.12, Math.sin(ribAng) * 1.32),
        new THREE.Vector3(Math.cos(ribAng) * 1.12, 2.08, Math.sin(ribAng) * 1.12),
      ],
      0.19,
      0.12,
      p.woodTimber,
      p,
      { tubularSegments: 8, radialSegments: 7, name: `Stump_Bark_Flute_${r}` },
    );
    stumpGroup.add(barkRib);
  }

  // Recessed natural mossy crown + lush multi-card leafy moss rim tufts around the sprouting sakura tree
  const stumpMossBed = createFittedGrassCapMesh(0.92, 0.16, 0.92, 821, PASTEL_MOSS_MAT, p, 'Stump_Moss_Bed');
  stumpMossBed.position.set(0, 2.16, 0);
  stumpGroup.add(stumpMossBed);

  for (let mt = 0; mt < 4; mt++) {
    const ma = (mt / 4) * Math.PI * 2 + 0.4;
    const rimMoss = buildAAAFoliageTuftCluster({
      species: mt % 2 === 0 ? 'konohaGreen' : 'kumoPine',
      rx: 0.62,
      ry: 0.28,
      rz: 0.58,
      seed: 840 + mt * 5,
      cardsPerPuff: 8,
      name: `Stump_Crown_Moss_Tuft_${mt + 1}`,
    });
    rimMoss.position.set(Math.cos(ma) * 0.72, 2.14, Math.sin(ma) * 0.72);
    stumpGroup.add(rimMoss);
  }

  const stumpSapling = buildAAABroadleafTree({ species: 'sakura', radius: 1.48, height: 4.15, seed: 824 });
  stumpSapling.position.set(-0.22, 2.12, -0.18);
  stumpGroup.add(stumpSapling);

  stage.add(stumpGroup);
  addExplode(explodeLayers, stumpGroup, 1.5);

  // 3. Pair of sculpted anime pastel woodland foxes (seated adult + playful cub)
  const adultFox = buildSculptedWoodlandFox(p, { scale: 1.52, playful: false, name: 'Adult_Kitsune_Fox' });
  adultFox.group.position.set(-0.15, 0.56, 0.65);
  adultFox.group.rotation.y = 0.52;
  stage.add(adultFox.group);

  const cubFox = buildSculptedWoodlandFox(p, { scale: 1.04, playful: true, name: 'Playful_Fox_Cub' });
  cubFox.group.position.set(1.15, 0.56, 0.98);
  cubFox.group.rotation.y = -0.82;
  stage.add(cubFox.group);

  const updateFoxes = (t: number) => {
    adultFox.tailPivot.rotation.y = Math.sin(t * 2.2) * 0.26;
    adultFox.headPivot.rotation.y = Math.sin(t * 1.1) * 0.18;
    adultFox.headPivot.rotation.z = Math.sin(t * 0.85) * 0.06;

    cubFox.tailPivot.rotation.y = Math.sin(t * 3.8 + 1.1) * 0.36;
    cubFox.headPivot.rotation.y = Math.sin(t * 2.1 + 0.6) * 0.24;
    cubFox.headPivot.rotation.x = Math.sin(t * 2.4) * 0.08;
  };
  updateFoxes(0);
  animatedHooks.push(updateFoxes);

  // 4. Gnarled curved mossy woodland fallen log with root flare, leafy moss cushions & flank mushrooms
  const fallenLogGroup = new THREE.Group();
  fallenLogGroup.name = 'Fallen_Mossy_Woodland_Log';

  const fallenLogMesh = makeSplineTubeMesh(
    [
      new THREE.Vector3(4.02, 0.84, -0.02),
      new THREE.Vector3(3.38, 0.88, 0.16),
      new THREE.Vector3(2.74, 0.92, 0.34),
      new THREE.Vector3(2.14, 0.84, 0.56),
      new THREE.Vector3(1.62, 0.72, 0.68),
    ],
    0.39,
    0.26,
    p.woodTimber,
    p,
    { tubularSegments: 16, radialSegments: 12, name: 'Gnarled_Fallen_Cedar_Log' },
  );
  fallenLogGroup.add(fallenLogMesh);

  // Broken hollow dark heartwood end-cap + pale weathered bark knot & forked stub branch
  const logHollowEnd = createBeveledKonohaDrumMesh(0.2, 0.2, 0.16, HOLLOW_INTERIOR_MAT, p, {
    radialSegments: 10,
    noEdges: true,
    name: 'Fallen_Log_Hollow_End',
  });
  logHollowEnd.position.set(1.6, 0.72, 0.68);
  logHollowEnd.rotation.z = Math.PI * 0.46;
  logHollowEnd.rotation.y = 0.24;
  fallenLogGroup.add(logHollowEnd);

  const logStubBranch = makeSplineTubeMesh(
    [
      new THREE.Vector3(3.48, 0.96, 0.12),
      new THREE.Vector3(3.68, 1.24, -0.12),
      new THREE.Vector3(3.86, 1.38, -0.26),
    ],
    0.13,
    0.055,
    p.woodTimber,
    p,
    { tubularSegments: 8, radialSegments: 8, name: 'Fallen_Log_Broken_Branch' },
  );
  fallenLogGroup.add(logStubBranch);

  // Lush multi-card mossy cushions & tiny shelf mushrooms colonizing the fallen log
  for (const [lmx, lmy, lmz, lrx, lry, lrz, lSeed] of [
    [3.28, 1.18, 0.18, 0.56, 0.22, 0.42, 845],
    [2.18, 1.08, 0.52, 0.48, 0.2, 0.38, 847],
  ] as const) {
    const logMoss = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: lrx,
      ry: lry,
      rz: lrz,
      seed: lSeed,
      cardsPerPuff: 8,
      name: `Fallen_Log_Moss_${lSeed}`,
    });
    logMoss.position.set(lmx, lmy, lmz);
    fallenLogGroup.add(logMoss);
  }

  const logMushrooms = buildAAAMushroomCluster(0.76, 849);
  logMushrooms.position.set(3.68, 0.58, 0.34);
  fallenLogGroup.add(logMushrooms);

  // Subtle pale weathered birch-bark fungus shelf accent on the log side (preserves pastel palette)
  const shelfFungus = createBeveledKonohaDrumMesh(0.18, 0.16, 0.05, BIRCH_BARK_MAT, p, {
    radialSegments: 10,
    noEdges: true,
    name: 'Fallen_Log_Shelf_Fungus',
  });
  shelfFungus.position.set(2.42, 0.84, 0.72);
  fallenLogGroup.add(shelfFungus);

  stage.add(fallenLogGroup);

  // Perched songbird anchored cleanly onto top bark of the curved mossy fallen log
  const birdPivot = new THREE.Group();
  birdPivot.name = 'Perched_Woodland_Songbird';
  birdPivot.position.set(2.74, 1.24, 0.34);
  birdPivot.rotation.y = -0.75;

  const birdBody = makeKonohaMesh(new THREE.SphereGeometry(0.14, 12, 10), SONGBIRD_SKY_MAT, p, {
    name: 'Songbird_Body',
    noEdges: true,
  });
  birdBody.scale.set(0.88, 0.92, 1.32);
  birdBody.position.set(0, 0.12, 0);
  birdPivot.add(birdBody);

  const birdBelly = makeKonohaMesh(new THREE.SphereGeometry(0.11, 10, 8), FOX_FUR_CREAM_MAT, p, {
    name: 'Songbird_Breast',
    noEdges: true,
  });
  birdBelly.position.set(0, 0.09, 0.06);
  birdPivot.add(birdBelly);

  const birdHead = makeKonohaMesh(new THREE.SphereGeometry(0.095, 10, 8), SONGBIRD_SKY_MAT, p, {
    name: 'Songbird_Head',
    noEdges: true,
  });
  birdHead.position.set(0, 0.24, 0.1);
  birdPivot.add(birdHead);

  const birdBeak = makeKonohaMesh(new THREE.ConeGeometry(0.028, 0.09, 8), CRANE_BEAK_MAT, p, {
    name: 'Songbird_Beak',
    noEdges: true,
  });
  birdBeak.rotation.x = Math.PI * 0.5;
  birdBeak.position.set(0, 0.23, 0.21);
  birdPivot.add(birdBeak);

  const birdTail = createBeveledKonohaBlockMesh(0.09, 0.025, 0.22, CRANE_SLATE_MAT, p, {
    name: 'Songbird_Tail',
    noEdges: true,
  });
  birdTail.rotation.x = 0.35;
  birdTail.position.set(0, 0.14, -0.2);
  birdPivot.add(birdTail);

  for (const sx of [-0.045, 0.045]) {
    const bLeg = createBeveledKonohaDrumMesh(0.012, 0.012, 0.09, CRANE_SLATE_MAT, p, {
      name: 'Songbird_Leg',
      radialSegments: 6,
      noEdges: true,
    });
    bLeg.position.set(sx, 0.02, 0.01);
    birdPivot.add(bLeg);
  }
  stage.add(birdPivot);

  animatedHooks.push((t) => {
    birdPivot.rotation.z = Math.sin(t * 3.2) * 0.08;
    birdPivot.rotation.y = -0.75 + Math.sin(t * 1.4) * 0.25;
  });

  // 5. Wildflower bushes, mushroom fairy ring & 3 animated pastel butterflies
  //    (Each butterfly rests directly atop a wildflower bush at t = 0 for 100% connectivity!)
  const flowerBushes: Array<{ x: number; z: number; r: number; blossoms: 'pink' | 'cream'; mat: THREE.Material }> = [
    { x: -0.95, z: 1.55, r: 0.62, blossoms: 'pink', mat: BUTTERFLY_PINK_MAT },
    { x: 1.85, z: -0.95, r: 0.68, blossoms: 'cream', mat: BUTTERFLY_MINT_MAT },
    { x: 3.75, z: 1.25, r: 0.6, blossoms: 'pink', mat: BUTTERFLY_SUN_MAT },
  ];
  for (let i = 0; i < flowerBushes.length; i++) {
    const fb = flowerBushes[i];
    const bush = buildAAABush({ species: 'konohaGreen', radius: fb.r, blossoms: fb.blossoms, seed: 826 + i });
    bush.position.set(fb.x, 0.56, fb.z);
    stage.add(bush);

    const bfly = buildWoodlandButterfly(p, fb.mat, 1.25);
    stage.add(bfly.group);

    // At t = 0, sin(0) = 0 so butterfly rests directly on bush crown (y = 0.56 + fb.r * 0.72)
    const restY = 0.56 + fb.r * 0.72;
    const updateButterfly = (t: number) => {
      const lift = Math.min(1, t * 0.7);
      const orbitAng = t * (1.2 + i * 0.25);
      const ox = Math.sin(orbitAng) * 0.65 * lift;
      const oz = Math.sin(orbitAng * 2) * 0.38 * lift;
      const oy = (0.45 + Math.sin(t * 3.1 + i) * 0.16) * lift;
      bfly.group.position.set(fb.x + ox, restY + oy, fb.z + oz);
      bfly.group.rotation.y = Math.atan2(Math.cos(orbitAng), Math.cos(orbitAng * 2) * 2) + i;
      const flap = 0.22 + Math.abs(Math.sin(t * 10.5 + i * 1.4)) * 0.85;
      bfly.wingL.rotation.z = flap;
      bfly.wingR.rotation.z = -flap;
    };
    updateButterfly(0);
    animatedHooks.push(updateButterfly);
  }

  // Lush emerald woodland tree on right backdrop (reaches ~6.8m!)
  const canopyTree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.72, height: 6.22, seed: 829 });
  canopyTree.position.set(3.45, 0.56, -1.05);
  stage.add(canopyTree);
  addExplode(explodeLayers, canopyTree, 1.8);

  // Mushroom clusters, mossy stone & woodland ferns
  for (let m = 0; m < 3; m++) {
    const shroom = buildAAAMushroomCluster(1.1 + m * 0.15, 830 + m);
    shroom.position.set(-3.85 + m * 0.75, 0.56, 1.35 - (m % 2) * 0.5);
    stage.add(shroom);
  }
  const fern = buildAAARainforestFern(1.2, 833);
  fern.position.set(0.45, 0.56, -1.55);
  stage.add(fern);

  const boulder = createChiseledRockMesh(p, {
    rx: 0.78,
    ry: 0.58,
    rz: 0.68,
    seed: 834,
    mat: PASTEL_SLATE_ROCK_MAT,
    name: 'Glade_Moss_Boulder',
  });
  boulder.position.set(-4.15, 0.52, -1.15);
  stage.add(boulder);

  const gladePebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 7,
    spread: 0.78,
    scale: 0.92,
    seed: 851,
    withGrassWisp: true,
    name: 'Glade_Foreground_Pebbles',
  });
  gladePebbles.position.set(0.55, 0.58, 1.72);
  stage.add(gladePebbles);

  for (const [gx, gz, gSeed] of [
    [-2.85, 1.72, 853],
    [2.35, 1.62, 855],
    [-0.95, -1.78, 857],
  ] as const) {
    const gladeGrass = buildAAAGrassCluster(0.95, 'konohaGreen', gSeed);
    gladeGrass.position.set(gx, 0.58, gz);
    stage.add(gladeGrass);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

// ============================================================================
// PIECE 5 (Wilds_83): PASTEL CRANE MARSH, TURTLES & LOTUS PIER (2x1, H 6.2m)
// ============================================================================

function buildCraneHeronReedMarshSanctuary(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_83_Woodland_Crane_Marsh_And_Pond';
  const stage = new THREE.Group();
  stage.name = 'Crane_Marsh_Stage';
  root.add(stage);

  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  // 1. Pastel turquoise wetland marsh plinth (approx 10.6m x 5.4m)
  const marshRim = createBeveledKonohaBlockMesh(10.5, 0.44, 5.15, PASTEL_SANDSTONE_MAT, p, {
    name: 'Marsh_Bank_Foundation',
    cornerRadius: 0.95,
  });
  marshRim.position.set(0, 0.22, 0);
  stage.add(marshRim);

  const marshBed = createBeveledKonohaBlockMesh(9.8, 0.14, 4.45, PASTEL_DEEP_BED_MAT, p, {
    name: 'Marsh_Bed',
    cornerRadius: 0.82,
    noEdges: true,
  });
  marshBed.position.set(0, 0.44, 0);
  stage.add(marshBed);

  const marshWater = createBeveledKonohaBlockMesh(9.75, 0.24, 4.4, PASTEL_LAGOON_WATER_MAT, p, {
    name: 'Marsh_Lagoon_Water',
    cornerRadius: 0.82,
    noEdges: true,
  });
  marshWater.position.set(0, 0.56, 0);
  stage.add(marshWater);

  // Grassy islet bank on the left & mossy shoreline rocks on the right
  const leftBank = createBeveledKonohaDrumMesh(1.95, 2.25, 0.36, PASTEL_MEADOW_GRASS_MAT, p, {
    name: 'Marsh_Left_Islet',
    radialSegments: 18,
  });
  leftBank.position.set(-3.35, 0.62, -0.35);
  stage.add(leftBank);

  const rightBank = createBeveledKonohaDrumMesh(1.68, 1.96, 0.34, PASTEL_MEADOW_GRASS_MAT, p, {
    name: 'Marsh_Right_Bank',
    radialSegments: 16,
  });
  rightBank.position.set(3.55, 0.6, -0.55);
  stage.add(rightBank);

  // 2. Rustic timber boardwalk pier jutting over the marsh with dock lantern
  const pierGroup = new THREE.Group();
  pierGroup.name = 'Marsh_Timber_Boardwalk';
  for (const px of [-3.65, -2.55, -1.45]) {
    for (const pz of [0.68, 1.68]) {
      const piling = createBeveledKonohaDrumMesh(0.082, 0.09, 0.86, p.woodTimber, p, {
        name: 'Pier_Piling',
        radialSegments: 10,
      });
      piling.position.set(px, 0.62, pz);
      pierGroup.add(piling);
    }
  }
  for (let i = 0; i < 8; i++) {
    const plank = createBeveledKonohaBlockMesh(0.28, 0.08, 1.24, p.woodTimber, p, {
      name: `Pier_Plank_${i}`,
    });
    plank.position.set(-3.75 + i * 0.34, 0.94, 1.18);
    pierGroup.add(plank);
  }
  const lanternPost = createBeveledKonohaDrumMesh(0.075, 0.085, 1.38, p.woodTimber, p, {
    name: 'Pier_Lantern_Post',
    radialSegments: 10,
  });
  lanternPost.position.set(-1.45, 1.48, 0.68);
  pierGroup.add(lanternPost);

  const dockLantern = createKonohaLantern(p, 0.82);
  dockLantern.position.set(-1.45, 2.15, 0.68);
  pierGroup.add(dockLantern);
  animatedBeacons.push(dockLantern);

  stage.add(pierGroup);
  addExplode(explodeLayers, pierGroup, 1.1);

  // 3. Pair of sculpted Japanese Red-Crowned Cranes wading gracefully in the shallows
  const craneTall = buildSculptedRedCrownedCrane(p, { scale: 1.24, bowPose: false, name: 'Marsh_Crane_Standing' });
  craneTall.group.position.set(0.35, 0.56, 0.25);
  craneTall.group.rotation.y = -0.68;
  stage.add(craneTall.group);

  const craneBow = buildSculptedRedCrownedCrane(p, { scale: 1.12, bowPose: true, name: 'Marsh_Crane_Wading' });
  craneBow.group.position.set(1.68, 0.56, 0.88);
  craneBow.group.rotation.y = -2.25;
  stage.add(craneBow.group);

  // Concentric water ripple rings around the cranes' wading ankles
  const craneRippleA = makeKonohaMesh(
    new THREE.TorusGeometry(0.42, 0.015, 6, 24),
    PASTEL_RIPPLE_MAT,
    p,
    { name: 'Crane_Ripple_A', noEdges: true },
  );
  craneRippleA.rotation.x = Math.PI * 0.5;
  craneRippleA.position.set(0.35, 0.69, 0.25);
  stage.add(craneRippleA);

  const craneRippleB = makeKonohaMesh(
    new THREE.TorusGeometry(0.38, 0.015, 6, 24),
    PASTEL_RIPPLE_MAT,
    p,
    { name: 'Crane_Ripple_B', noEdges: true },
  );
  craneRippleB.rotation.x = Math.PI * 0.5;
  craneRippleB.position.set(1.68, 0.69, 0.88);
  stage.add(craneRippleB);

  const updateCranes = (t: number) => {
    craneTall.neckPivot.rotation.x = Math.sin(t * 1.45) * 0.14;
    craneTall.neckPivot.rotation.y = Math.sin(t * 0.85) * 0.22;
    craneBow.neckPivot.rotation.x = Math.sin(t * 1.85 + 1.2) * 0.18;

    const rA = 0.65 + ((t * 0.4) % 1) * 0.85;
    craneRippleA.scale.set(rA, rA, 1);
    const rB = 0.65 + ((t * 0.4 + 0.5) % 1) * 0.85;
    craneRippleB.scale.set(rB, rB, 1);
  };
  updateCranes(0);
  animatedHooks.push(updateCranes);

  // 4. Mossy driftwood log with 2 basking pastel pond turtles
  const driftwood = createBeveledKonohaDrumMesh(0.24, 0.3, 2.25, p.woodTimber, p, {
    name: 'Marsh_Driftwood_Log',
    radialSegments: 12,
  });
  driftwood.rotation.z = Math.PI * 0.49;
  driftwood.rotation.y = -0.32;
  driftwood.position.set(-0.35, 0.66, -1.18);
  stage.add(driftwood);

  const turtle1 = buildPondTurtle(p, 1.22);
  turtle1.position.set(-0.55, 0.9, -1.12);
  turtle1.rotation.y = 0.48;
  stage.add(turtle1);

  const turtle2 = buildPondTurtle(p, 0.92);
  turtle2.position.set(0.12, 0.88, -1.28);
  turtle2.rotation.y = -0.35;
  stage.add(turtle2);

  // 5. Miniature carved stone Suijin water shrine on the left islet
  const shrineGroup = new THREE.Group();
  shrineGroup.name = 'Suijin_Water_Shrine';
  shrineGroup.position.set(-3.45, 0.78, -0.55);

  const shrinePlinth = createBeveledKonohaBlockMesh(0.95, 0.48, 0.85, PASTEL_SLATE_ROCK_MAT, p, {
    name: 'Suijin_Plinth',
  });
  shrinePlinth.position.y = 0.24;
  shrineGroup.add(shrinePlinth);

  const shrineBody = createBeveledKonohaBlockMesh(0.68, 0.68, 0.62, PASTEL_SANDSTONE_MAT, p, {
    name: 'Suijin_Chamber',
  });
  shrineBody.position.y = 0.78;
  shrineGroup.add(shrineBody);

  const shrineRoof = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.74, -0.23),
        new THREE.Vector2(0.62, -0.11),
        new THREE.Vector2(0.38, 0.05),
        new THREE.Vector2(0.16, 0.18),
        new THREE.Vector2(0, 0.23),
      ],
      4,
    ),
    PASTEL_SLATE_ROCK_MAT,
    p,
    {
      name: 'Suijin_Roof',
      subtleEdges: true,
    },
  );
  shrineRoof.rotation.y = Math.PI * 0.25;
  shrineRoof.position.y = 1.34;
  shrineGroup.add(shrineRoof);
  stage.add(shrineGroup);
  addExplode(explodeLayers, shrineGroup, 1.3);

  // 6. Swaying bamboo culms (reaching ~6.2m), cattail reed clusters, lotus pads & bonsai pine
  for (let b = 0; b < 6; b++) {
    const stalk = buildAAABambooStalk({
      height: 4.1 + (b % 3) * 0.72,
      radius: 0.06,
      bendX: (b - 2.5) * 0.16,
      bendZ: 0.14,
      seed: 835 + b,
    });
    stalk.position.set(3.25 + (b % 3) * 0.45, 0.72, -1.15 + Math.floor(b / 3) * 0.55);
    stage.add(stalk);
  }

  const mistPine = buildAAANiwakiPine({ species: 'kiriPine', scale: 0.86, windswept: true, seed: 839 });
  mistPine.position.set(-3.65, 0.74, -1.25);
  stage.add(mistPine);
  addExplode(explodeLayers, mistPine, 1.7);

  const reedCoords: Array<[number, number, number]> = [
    [-2.25, -1.45, 1.2],
    [1.85, -1.48, 1.15],
    [3.85, 1.15, 1.25],
    [2.75, 1.52, 1.05],
    [-4.35, 0.45, 1.1],
  ];
  for (let i = 0; i < reedCoords.length; i++) {
    const [rx, rz, sc] = reedCoords[i];
    const reed = buildAAACanalReedTussock(sc, 840 + i);
    reed.position.set(rx, 0.54, rz);
    stage.add(reed);
  }

  const lotusCoords: Array<[number, number, number, boolean]> = [
    [-0.75, 0.85, 0.34, true],
    [0.95, -0.65, 0.36, true],
    [2.45, -0.15, 0.31, false],
    [-1.65, -0.45, 0.29, true],
    [0.25, 1.48, 0.32, false],
  ];
  for (let i = 0; i < lotusCoords.length; i++) {
    const [lx, lz, lr, bloom] = lotusCoords[i];
    const pad = buildAAALilyPadWithLotus(lr, bloom, 845 + i);
    pad.position.set(lx, 0.685, lz);
    stage.add(pad);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// ============================================================================
// PIECE 6 (Wilds_84): WOODLAND STAG, ANCIENT RUNESTONE & FIREFLY GROVE (2x2, H 7.8m)
// ============================================================================

function buildForestDeerSpiritClearingAndRunestone(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_84_Forest_Stag_And_Runestone_Grove';
  const stage = new THREE.Group();
  stage.name = 'Stag_Runestone_Grove_Stage';
  root.add(stage);

  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  // 1. Enchanted circular pastel spring meadow clearing (approx 10.8m x 10.8m)
  const stoneBase = createBeveledKonohaDrumMesh(5.22, 5.44, 0.44, PASTEL_SANDSTONE_MAT, p, {
    name: 'Grove_Stone_Plinth',
    radialSegments: 28,
    bevel: 0.08,
  });
  stoneBase.position.set(0, 0.22, 0);
  stage.add(stoneBase);

  const meadowLawn = createBeveledKonohaDrumMesh(5.06, 5.18, 0.22, PASTEL_MEADOW_GRASS_MAT, p, {
    name: 'Grove_Spring_Meadow',
    radialSegments: 28,
    bevel: 0.06,
  });
  meadowLawn.position.set(0, 0.48, 0);
  stage.add(meadowLawn);

  // Subtle curved mossy stone footpath & central sacred circle
  const circleStone = createBeveledKonohaDrumMesh(2.05, 2.2, 0.14, PASTEL_PEBBLE_MAT, p, {
    name: 'Grove_Sacred_Paving',
    radialSegments: 20,
  });
  circleStone.position.set(-0.25, 0.62, -0.35);
  stage.add(circleStone);

  // 2. Grounded moss-draped shinobi chakra runestone monolith with golden straw shimenawa rope & glowing cyan glyph
  const monolithGroup = new THREE.Group();
  monolithGroup.name = 'Sacred_Chakra_Runestone';
  monolithGroup.position.set(-1.35, 0.66, -1.25);

  const monolithPlinth = createBeveledKonohaDrumMesh(1.22, 1.38, 0.36, PASTEL_WARM_STRATA_MAT, p, {
    name: 'Runestone_Plinth',
    radialSegments: 8,
  });
  monolithPlinth.position.set(0, 0.14, 0);
  monolithGroup.add(monolithPlinth);

  const monolithCore = createChiseledRockMesh(p, {
    rx: 1.12,
    ry: 4.18,
    rz: 0.84,
    seed: 841,
    profile: 'crag',
    mat: PASTEL_SLATE_ROCK_MAT,
    name: 'Runestone_Monolith_Body',
  });
  monolithCore.position.set(0, 0.08, 0);
  monolithGroup.add(monolithCore);

  const monolithMoss = createFittedGrassCapMesh(0.84, 0.24, 0.64, 842, PASTEL_MOSS_MAT, p, 'Runestone_Moss_Crown');
  monolithMoss.position.set(0, 4.16, 0);
  monolithGroup.add(monolithMoss);

  // Braided golden shimenawa rope band + white paper shide zigzags hugging monolith waist
  const shimenawa = makeKonohaMesh(
    new THREE.TorusGeometry(0.94, 0.12, 10, 24),
    SHIMENAWA_STRAW_MAT,
    p,
    { name: 'Runestone_Shimenawa_Rope', noEdges: true },
  );
  shimenawa.rotation.x = Math.PI * 0.5;
  shimenawa.scale.set(1.06, 0.86, 1.0);
  shimenawa.position.set(0, 2.55, 0);
  monolithGroup.add(shimenawa);

  for (let s = -1; s <= 1; s++) {
    const shide = createBeveledKonohaBlockMesh(0.14, 0.36, 0.04, PASTEL_SCROLL_CREAM_MAT, p, {
      name: `Shimenawa_Shide_${s + 1}`,
      noEdges: true,
    });
    shide.position.set(s * 0.42, 2.3, 0.82);
    shide.rotation.z = s * 0.14;
    monolithGroup.add(shide);
  }

  // Glowing pastel-cyan shinobi chakra rune emblem embedded directly on lower front stone face
  const runeRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.42, 0.048, 8, 24),
    PASTEL_CHAKRA_CYAN_MAT,
    p,
    { name: 'Runestone_Chakra_Glyph', noEdges: true },
  );
  runeRing.position.set(0, 1.55, 0.72);
  monolithGroup.add(runeRing);
  animatedBeacons.push(runeRing);

  const runeCore = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.21),
        new THREE.Vector2(0.15, -0.06),
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.15, 0.06),
        new THREE.Vector2(0, 0.21),
      ],
      6,
    ),
    PASTEL_CHAKRA_CYAN_MAT,
    p,
    {
      name: 'Runestone_Glyph_Core',
      noEdges: true,
    },
  );
  runeCore.position.set(0, 1.55, 0.74);
  monolithGroup.add(runeCore);

  stage.add(monolithGroup);
  addExplode(explodeLayers, monolithGroup, 1.5);

  // 3. Proud sculpted woodland forest stag standing beside the runestone
  const stag = buildSculptedWoodlandStag(p, 1.18);
  stag.group.position.set(1.25, 0.64, 0.35);
  stag.group.rotation.y = -0.95;
  stage.add(stag.group);

  // 4. Wooden shinobi scroll offering table in front of runestone
  const altarTable = new THREE.Group();
  altarTable.name = 'Runestone_Scroll_Offering_Table';
  altarTable.position.set(-1.15, 0.66, 0.72);
  altarTable.rotation.y = 0.25;

  const tabletop = createBeveledKonohaBlockMesh(1.38, 0.12, 0.72, p.woodTimber, p, {
    name: 'Offering_Table_Top',
  });
  tabletop.position.y = 0.76;
  altarTable.add(tabletop);
  for (const sx of [-0.52, 0.52]) {
    for (const sz of [-0.24, 0.24]) {
      const leg = createBeveledKonohaBlockMesh(0.11, 0.76, 0.11, p.woodTimber, p, {
        name: 'Offering_Table_Leg',
      });
      leg.position.set(sx, 0.38, sz);
      altarTable.add(leg);
    }
  }
  const offeringScroll = buildRolledShinobiScroll(p, {
    length: 0.78,
    radius: 0.088,
    colorMat: PASTEL_LACQUER_VERMILION_MAT,
    name: 'Offering_Scroll',
  });
  offeringScroll.position.set(0, 0.9, 0);
  altarTable.add(offeringScroll);
  stage.add(altarTable);

  // 5. Three arching bamboo firefly-lantern posts with softly pulsing golden firefly orbs
  const fireflyOrbs: THREE.Mesh[] = [];
  const lanternCoords: Array<[number, number, number]> = [
    [-2.85, 1.65, 0.55],
    [2.85, 1.85, -0.75],
    [0.55, -2.95, 0.15],
  ];
  for (let i = 0; i < lanternCoords.length; i++) {
    const [lx, lz, rot] = lanternCoords[i];
    const postGroup = new THREE.Group();
    postGroup.name = `Firefly_Lantern_Post_${i}`;
    postGroup.position.set(lx, 0.56, lz);
    postGroup.rotation.y = rot;

    const crook = makeSplineTubeMesh(
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 1.45, 0),
        new THREE.Vector3(0.18, 2.02, 0),
        new THREE.Vector3(0.46, 1.94, 0),
      ],
      0.065,
      0.038,
      p.woodTimber,
      p,
      { tubularSegments: 12, radialSegments: 8, name: `Firefly_Hook_${i}` },
    );
    postGroup.add(crook);

    const cord = createBeveledKonohaDrumMesh(0.016, 0.016, 0.22, PASTEL_GOLD_TRIM_MAT, p, {
      name: `Firefly_Cord_${i}`,
      radialSegments: 6,
      noEdges: true,
    });
    cord.position.set(0.46, 1.83, 0);
    postGroup.add(cord);

    const jarCap = createBeveledKonohaDrumMesh(0.11, 0.14, 0.08, p.woodTimber, p, {
      name: `Firefly_Jar_Cap_${i}`,
      radialSegments: 10,
      noEdges: true,
    });
    jarCap.position.set(0.46, 1.72, 0);
    postGroup.add(jarCap);

    const orb = makeKonohaMesh(new THREE.SphereGeometry(0.145, 12, 10), FIREFLY_GLOW_MAT, p, {
      name: `Firefly_Lantern_Orb_${i}`,
      noEdges: true,
    });
    orb.position.set(0.46, 1.56, 0);
    postGroup.add(orb);
    fireflyOrbs.push(orb);
    animatedBeacons.push(orb);

    stage.add(postGroup);
  }

  // Smooth stag head movement + pulsing rune core & firefly lantern scale pulse
  const updateGrove = (t: number) => {
    stag.headPivot.rotation.y = Math.sin(t * 0.95) * 0.28;
    stag.headPivot.rotation.x = Math.sin(t * 1.4) * 0.09;
    runeCore.rotation.y = t * 1.1;
    const runePulse = 1.0 + Math.sin(t * 2.4) * 0.1;
    runeCore.scale.setScalar(runePulse);
    for (let i = 0; i < fireflyOrbs.length; i++) {
      const fPulse = 0.95 + Math.sin(t * 2.8 + i * 2.1) * 0.12;
      fireflyOrbs[i].scale.setScalar(fPulse);
    }
  };
  updateGrove(0);
  animatedHooks.push(updateGrove);

  // 6. Framing sakura & emerald broadleaf trees (reaching ~7.8m!), wildflower bushes, boulders & ferns
  const sakuraTree = buildAAABroadleafTree({ species: 'sakura', radius: 1.95, height: 7.22, seed: 844 });
  sakuraTree.position.set(3.05, 0.56, -2.55);
  stage.add(sakuraTree);
  addExplode(explodeLayers, sakuraTree, 1.9);

  const emeraldTree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.82, height: 6.65, seed: 845 });
  emeraldTree.position.set(-3.45, 0.56, -2.15);
  stage.add(emeraldTree);
  addExplode(explodeLayers, emeraldTree, 1.8);

  const bushCoords: Array<[number, number, 'pink' | 'cream' | 'berries']> = [
    [-3.75, 0.65, 'pink'],
    [3.65, 0.55, 'cream'],
    [0.25, 3.65, 'pink'],
    [-2.45, -3.55, 'berries'],
  ];
  for (let i = 0; i < bushCoords.length; i++) {
    const [bx, bz, bl] = bushCoords[i];
    const bush = buildAAABush({ species: 'konohaGreen', radius: 0.72, blossoms: bl, seed: 846 + i });
    bush.position.set(bx, 0.56, bz);
    stage.add(bush);
  }

  const rockA = createChiseledRockMesh(p, {
    rx: 0.92,
    ry: 0.74,
    rz: 0.82,
    seed: 848,
    mat: PASTEL_SLATE_ROCK_MAT,
    name: 'Grove_Perimeter_Rock_A',
  });
  rockA.position.set(-2.65, 0.52, 2.85);
  stage.add(rockA);

  const rockB = createChiseledRockMesh(p, {
    rx: 0.86,
    ry: 0.68,
    rz: 0.78,
    seed: 849,
    mat: PASTEL_SANDSTONE_MAT,
    name: 'Grove_Perimeter_Rock_B',
  });
  rockB.position.set(2.95, 0.52, 2.65);
  stage.add(rockB);

  const shrooms = buildAAAMushroomCluster(1.22, 850);
  shrooms.position.set(-2.15, 0.58, 2.15);
  stage.add(shrooms);

  const fernA = buildAAARainforestFern(1.22, 851);
  fernA.position.set(1.95, 0.58, -2.45);
  stage.add(fernA);

  const grassA = buildAAAGrassCluster(1.18, 'konohaGreen', 852);
  grassA.position.set(-0.65, 0.58, 3.15);
  stage.add(grassA);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// ============================================================================
// ROUTER FOR THE 6 HIGH-FIDELITY WILDLIFE & WILDERNESS PROP PIECES
// ============================================================================

export function buildWildernessWildlifeOrPropPiece(
  pieceId: WildsPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'wildsAnimatedKoiLotusPond':
      return buildAnimatedKoiLotusPond(palettes);
    case 'wildsGrandSummoningScrollSanctum':
      return buildGrandSummoningScrollSanctum(palettes);
    case 'wildsLayeredMossyKarstRockFormations':
      return buildLayeredMossyKarstRockFormations(palettes);
    case 'wildsWoodlandSpiritFoxShrineClearing':
      return buildWoodlandSpiritFoxShrineClearing(palettes);
    case 'wildsCraneHeronReedMarshSanctuary':
      return buildCraneHeronReedMarshSanctuary(palettes);
    case 'wildsForestDeerSpiritClearingAndRunestone':
      return buildForestDeerSpiritClearingAndRunestone(palettes);
    default:
      return null;
  }
}
