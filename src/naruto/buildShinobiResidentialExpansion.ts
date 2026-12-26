import * as THREE from 'three';
import { ArsenalPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import {
  buildVillageCutawayShell,
  buildVillageScrollShelf,
} from './buildShinobiVillageInteriors';
import { buildLivedInHomeDressings } from './buildShinobiResidentialInteriors';
import { createArsenalTexturedMaterial } from './buildShinobiWeaponsAndPickups';

/* ============================================================================
 * FIVE-VILLAGE RESIDENTIAL EXPANSION KIT (15 ADDITIONAL HOME PIECES)
 * Expands each village's residential interior catalog from 3 to 6 pieces
 * (30 total Five-Village residential home pieces):
 *  - Hidden Leaf (Konohagakure):
 *      1. Uchiha / Founding Clan Bedchamber & Ancestral Butsudan Shrine (2x2 · H 5.05m)
 *      2. Konoha Domestic Hinoki Cypress Bath (Ofuro) & Washroom (2x1 · H 4.4m)
 *      3. Konoha Household Appliances, Futon Bedding & Domestic Prop Pack (2x1 · H 3.85m)
 *  - Hidden Sand (Sunagakure):
 *      4. Sunagakure Noble Canopy Bedchamber & Desert Loom Studio (2x2 · H 5.05m)
 *      5. Sunagakure Subterranean Oasis Bath & Zeer Water-Filter Cistern (2x1 · H 4.4m)
 *      6. Sunagakure Canopy Daybed, Tapestry Loom & Brass Lantern Prop Pack (2x1 · H 3.85m)
 *  - Hidden Mist (Kirigakure):
 *      7. Kirigakure Noble Clan Bedchamber & Heirloom Blade Sanctum (2x2 · H 5.05m)
 *      8. Kirigakure Hot-Stone Steam Bath (Mushi-buro) & Salt-Curing Galley (2x1 · H 4.4m)
 *      9. Kirigakure Ship-Timber Bunk, Blade Stand & Galley Kitchen Prop Pack (2x1 · H 3.85m)
 *  - Hidden Cloud (Kumogakure):
 *      10. Kumogakure Shinobi Master Bedroom, Enka Music & Kenjutsu Den (2x2 · H 5.1m)
 *      11. Kumogakure Alpine Cedar Sauna & Mountain Hot-Spring Bath (2x1 · H 4.4m)
 *      12. Kumogakure Alpine Bed, Kenjutsu Locker, Sauna Stove & Gym Prop Pack (2x1 · H 3.85m)
 *  - Hidden Stone (Iwagakure):
 *      13. Iwagakure Carved-Stone Master Bedchamber & Clay Sculpture Studio (2x2 · H 5.1m)
 *      14. Iwagakure Geothermal Rock Bath & Terracotta Root-Cellar Pantry (2x1 · H 4.4m)
 *      15. Iwagakure Carved-Stone Bed, Potter's Wheel & Geode Lamp Prop Pack (2x1 · H 3.85m)
 * ========================================================================== */

const PAPER_CREAM_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf7f1e3,
    roughness: 0.76,
    metalness: 0.02,
  },
  'clothWeave',
  0.012,
);

const TATAMI_GREEN_MAT = createArsenalTexturedMaterial(
  {
    color: 0xc8c78a,
    roughness: 0.84,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.018,
);

const TATAMI_TRIM_MAT = createArsenalTexturedMaterial(
  {
    color: 0x34523b,
    roughness: 0.8,
    metalness: 0.02,
  },
  'clothWeave',
  0.016,
);

const EMBER_HEARTH_GLOW = new THREE.MeshStandardMaterial({
  color: 0xff6e24,
  emissive: new THREE.Color(0xe64500),
  emissiveIntensity: 1.35,
  roughness: 0.25,
  metalness: 0.05,
});

const CYAN_CRYSTAL_GLOW = new THREE.MeshStandardMaterial({
  color: 0x45e3ff,
  emissive: new THREE.Color(0x16b8f3),
  emissiveIntensity: 1.25,
  roughness: 0.18,
  metalness: 0.1,
});

const MIRROR_SILVER_MAT = createArsenalTexturedMaterial(
  {
    color: 0xd9eef7,
    roughness: 0.12,
    metalness: 0.84,
  },
  'steelHamon',
  0.006,
);

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({
    obj,
    baseY: obj.position.y,
    lift,
  });
}

function buildDomesticPropPackPlinth(
  palettes: NarutoStudioPalettes,
  plinthMat: THREE.Material,
  floorMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Domestic_Prop_Pack_Plinth';

  const lower = createBeveledKonohaBlockMesh(11.36, 0.2, 5.56, plinthMat, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  lower.position.y = 0.1;
  g.add(lower);

  const upper = createBeveledKonohaBlockMesh(11.18, 0.22, 5.38, plinthMat, p, {
    bevel: 0.035,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  upper.position.y = 0.27;
  g.add(upper);

  const deck = createBeveledKonohaBlockMesh(10.84, 0.09, 5.04, floorMat, p, {
    bevel: 0.02,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  deck.position.y = 0.39;
  g.add(deck);

  return g;
}

function buildSculptedVaseOrUrn(
  palettes: NarutoStudioPalettes,
  bodyMat: THREE.Material,
  rimMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14 * scale, 0.02 * scale),
    new THREE.Vector2(0.24 * scale, 0.22 * scale),
    new THREE.Vector2(0.2 * scale, 0.44 * scale),
    new THREE.Vector2(0.11 * scale, 0.56 * scale),
    new THREE.Vector2(0.16 * scale, 0.64 * scale),
    new THREE.Vector2(0.0, 0.65 * scale),
  ];
  const body = makeKonohaMesh(new THREE.LatheGeometry(pts, 18), bodyMat, p, { subtleEdges: true });
  g.add(body);

  const ring = makeKonohaMesh(
    new THREE.TorusGeometry(0.22 * scale, 0.02 * scale, 8, 18),
    rimMat,
    p,
    { noEdges: true },
  );
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.32 * scale;
  g.add(ring);

  return g;
}

function buildFutonBedSet(
  palettes: NarutoStudioPalettes,
  mattressMat: THREE.Material,
  quiltMat: THREE.Material,
  pillowMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Shinobi_Futon_Bed_Set';

  const shikibuton = createBeveledKonohaBlockMesh(1.45, 0.12, 2.35, mattressMat, p, {
    bevel: 0.032,
    cornerRadius: 0.13,
    subtleEdges: true,
  });
  shikibuton.position.y = 0.06;
  g.add(shikibuton);

  const kakebuton = createBeveledKonohaBlockMesh(1.38, 0.11, 1.68, quiltMat, p, {
    bevel: 0.038,
    cornerRadius: 0.15,
    subtleEdges: true,
  });
  kakebuton.position.set(0, 0.14, 0.28);
  g.add(kakebuton);

  const quiltBorder = createBeveledKonohaBlockMesh(1.12, 0.03, 1.32, pillowMat, p, {
    bevel: 0.01,
    cornerRadius: 0.08,
    noEdges: true,
  });
  quiltBorder.position.set(0, 0.195, 0.32);
  g.add(quiltBorder);

  const foldCollar = createBeveledKonohaBlockMesh(1.36, 0.06, 0.32, mattressMat, p, {
    bevel: 0.018,
    cornerRadius: 0.06,
    noEdges: true,
  });
  foldCollar.position.set(0, 0.19, -0.42);
  g.add(foldCollar);

  const pillow = createBeveledKonohaDrumMesh(0.11, 0.11, 0.62, pillowMat, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  pillow.rotation.z = Math.PI * 0.5;
  pillow.position.set(0, 0.18, -0.82);
  g.add(pillow);

  return g;
}

/**
 * Shared AAA Sculpted Soaking Tub / Hot-Spring Basin with stepped base skirt,
 * hoop bands, overhanging mitered coping rim, cedar bath-lid plank & entry step-stool
 */
function buildSculptedSoakingTubOrPool(
  palettes: NarutoStudioPalettes,
  w: number,
  h: number,
  d: number,
  tubMat: THREE.Material,
  rimMat: THREE.Material,
  bandMat: THREE.Material,
  waterMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Sculpted_Soaking_Tub_Basin';

  const baseSkirt = createBeveledKonohaBlockMesh(w + 0.14, 0.14, d + 0.14, bandMat, p, {
    bevel: 0.028,
    cornerRadius: 0.16,
    subtleEdges: true,
  });
  baseSkirt.position.y = 0.07;
  g.add(baseSkirt);

  const tubWall = createBeveledKonohaBlockMesh(w, h, d, tubMat, p, {
    bevel: 0.035,
    cornerRadius: 0.15,
    subtleEdges: true,
  });
  tubWall.position.y = h * 0.5;
  g.add(tubWall);

  for (const by of [h * 0.35, h * 0.68]) {
    const hoopBand = createBeveledKonohaBlockMesh(w + 0.05, 0.06, d + 0.05, bandMat, p, {
      bevel: 0.014,
      cornerRadius: 0.14,
      noEdges: true,
    });
    hoopBand.position.y = by;
    g.add(hoopBand);
  }

  const waterSurface = createBeveledKonohaBlockMesh(w - 0.28, 0.08, d - 0.28, waterMat, p, {
    bevel: 0.015,
    cornerRadius: 0.08,
    noEdges: true,
  });
  waterSurface.position.y = h + 0.01;
  g.add(waterSurface);

  // 4-sided mitered coping rim rails framing the recessed blue water surface
  const rimThick = 0.22;
  const rimH = 0.09;
  for (const rz of [-(d * 0.5 - rimThick * 0.5 + 0.06), d * 0.5 - rimThick * 0.5 + 0.06]) {
    const railFB = createBeveledKonohaBlockMesh(w + 0.14, rimH, rimThick, rimMat, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railFB.position.set(0, h + 0.025, rz);
    g.add(railFB);
  }
  for (const rx of [-(w * 0.5 - rimThick * 0.5 + 0.06), w * 0.5 - rimThick * 0.5 + 0.06]) {
    const railLR = createBeveledKonohaBlockMesh(rimThick, rimH, d + 0.14, rimMat, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railLR.position.set(rx, h + 0.025, 0);
    g.add(railLR);
  }

  const lidPlank = createBeveledKonohaBlockMesh(0.42, 0.06, d + 0.12, rimMat, p, {
    bevel: 0.016,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  lidPlank.position.set(-w * 0.28, h + 0.09, 0);
  g.add(lidPlank);

  // Traditional wooden bath bucket (oke) with brass hoop band resting atop lid plank
  const okeBucket = createBeveledKonohaDrumMesh(0.135, 0.115, 0.16, rimMat, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  okeBucket.position.set(-w * 0.28, h + 0.2, 0.22);
  g.add(okeBucket);

  const okeBand = createBeveledKonohaDrumMesh(0.138, 0.132, 0.032, bandMat, p, {
    radialSegments: 14,
    noEdges: true,
  });
  okeBand.position.set(-w * 0.28, h + 0.21, 0.22);
  g.add(okeBand);

  const stepStool = createBeveledKonohaBlockMesh(0.95, 0.22, 0.42, rimMat, p, {
    bevel: 0.022,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  stepStool.position.set(0, 0.11, d * 0.5 + 0.22);
  g.add(stepStool);

  return g;
}

/**
 * Shared AAA Open-Frame 4-Legged Desk / Vanity / Workbench with drawer apron,
 * drawer pulls, chamfered legs with foot shoes, and optional 4-legged stool
 */
function buildSculptedOpenFrameTableOrDesk(
  palettes: NarutoStudioPalettes,
  w: number,
  h: number,
  d: number,
  woodMat: THREE.Material,
  trimMat: THREE.Material,
  withStool = true,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Sculpted_Open_Frame_Desk';

  const top = createBeveledKonohaBlockMesh(w, 0.1, d, woodMat, p, {
    bevel: 0.026,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  top.position.y = h - 0.05;
  g.add(top);

  const apron = createBeveledKonohaBlockMesh(w - 0.18, 0.16, d - 0.16, trimMat, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  apron.position.y = h - 0.16;
  g.add(apron);

  for (const dx of [-w * 0.22, w * 0.22]) {
    const pull = createBeveledKonohaBlockMesh(0.24, 0.045, 0.06, woodMat, p, {
      bevel: 0.01,
      noEdges: true,
    });
    pull.position.set(dx, h - 0.16, (d - 0.16) * 0.5 + 0.02);
    g.add(pull);
  }

  for (const sx of [-w * 0.5 + 0.14, w * 0.5 - 0.14]) {
    for (const sz of [-d * 0.5 + 0.13, d * 0.5 - 0.13]) {
      const leg = createBeveledKonohaBlockMesh(0.12, h - 0.08, 0.12, woodMat, p, {
        bevel: 0.018,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(sx, (h - 0.08) * 0.5, sz);
      g.add(leg);

      const shoe = createBeveledKonohaBlockMesh(0.15, 0.06, 0.15, trimMat, p, {
        bevel: 0.012,
        cornerRadius: 0.03,
        noEdges: true,
      });
      shoe.position.set(sx, 0.03, sz);
      g.add(shoe);
    }
  }

  if (withStool) {
    const stoolSeat = createBeveledKonohaBlockMesh(0.56, 0.08, 0.42, trimMat, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    stoolSeat.position.set(0, 0.44, d * 0.5 + 0.24);
    g.add(stoolSeat);

    for (const lx of [-0.2, 0.2]) {
      const stoolLeg = createBeveledKonohaBlockMesh(0.09, 0.42, 0.34, woodMat, p, {
        bevel: 0.015,
        cornerRadius: 0.025,
        subtleEdges: true,
      });
      stoolLeg.position.set(lx, 0.21, d * 0.5 + 0.24);
      g.add(stoolLeg);
    }
  }

  return g;
}

/**
 * Shared AAA Compound 12-Point Desert Filigree Star Lantern on Stepped Brass Pedestal
 */
function buildSculptedDesertStarLantern(
  palettes: NarutoStudioPalettes,
  brassMat: THREE.Material,
  ironMat: THREE.Material,
  glowMat: THREE.Material,
): { group: THREE.Group; starCore: THREE.Mesh } {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Sculpted_Filigree_Star_Lantern';

  const basePlinth = createBeveledKonohaDrumMesh(0.24, 0.34, 0.62, ironMat, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  basePlinth.position.y = 0.31;
  g.add(basePlinth);

  const brassCollar = createBeveledKonohaDrumMesh(0.28, 0.2, 0.14, brassMat, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  brassCollar.position.y = 0.66;
  g.add(brassCollar);

  const starCore = makeKonohaMesh(new THREE.OctahedronGeometry(0.36, 0), glowMat, p, {
    subtleEdges: true,
  });
  starCore.position.y = 1.02;
  g.add(starCore);

  const starCross = makeKonohaMesh(new THREE.OctahedronGeometry(0.35, 0), glowMat, p, {
    subtleEdges: true,
  });
  starCross.rotation.set(Math.PI * 0.25, Math.PI * 0.25, 0);
  starCross.position.y = 1.02;
  g.add(starCross);

  const topCrown = createBeveledKonohaDrumMesh(0.06, 0.22, 0.14, brassMat, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  topCrown.position.y = 1.34;
  g.add(topCrown);

  return { group: g, starCore };
}

/**
 * Shared AAA Multi-Spire Quartz Geode Crystal Cluster on Chiseled Stone Pedestal
 */
function buildSculptedCrystalGeodeCluster(
  palettes: NarutoStudioPalettes,
  rockMat: THREE.Material,
  trimMat: THREE.Material,
  crystalMat: THREE.Material,
): { group: THREE.Group; mainCrystal: THREE.Mesh } {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Sculpted_Crystal_Geode_Cluster';

  const pedestal = createBeveledKonohaDrumMesh(0.4, 0.52, 0.72, rockMat, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  pedestal.position.y = 0.36;
  g.add(pedestal);

  const collar = createBeveledKonohaDrumMesh(0.44, 0.42, 0.12, trimMat, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  collar.position.y = 0.74;
  g.add(collar);

  const mainCrystal = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.44),
        new THREE.Vector2(0.29, -0.14),
        new THREE.Vector2(0.35, 0),
        new THREE.Vector2(0.29, 0.14),
        new THREE.Vector2(0, 0.44),
      ],
      6,
    ),
    crystalMat,
    p,
    {
      subtleEdges: true,
    },
  );
  mainCrystal.scale.set(0.82, 1.42, 0.82);
  mainCrystal.position.y = 1.24;
  g.add(mainCrystal);

  for (const [ox, oz, rx, rz] of [
    [-0.22, 0.08, 0.12, 0.42],
    [0.22, -0.08, -0.12, -0.42],
    [0.08, 0.22, 0.42, -0.12],
    [-0.08, -0.22, -0.42, 0.12],
  ] as const) {
    const sideSpire = createBeveledKonohaDrumMesh(0.03, 0.13, 0.52, crystalMat, p, {
      radialSegments: 6,
      subtleEdges: true,
    });
    sideSpire.rotation.set(rx, 0, rz);
    sideSpire.position.set(ox, 0.98, oz);
    g.add(sideSpire);
  }

  return { group: g, mainCrystal };
}

/* ============================================================================
 * A. HIDDEN LEAF (KONOHAGAKURE) RESIDENTIAL EXPANSION (3 PIECES)
 * ========================================================================== */

/**
 * 1. UCHIHA / FOUNDING CLAN BEDCHAMBER & ANCESTRAL BUTSUDAN SHRINE (2x2 · H 5.05m)
 */
function buildInteriorKonohaUchihaCompoundLivingQuarters(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_Interior_04_Uchiha_Clan_Bedchamber_Shrine';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: kp.stoneLight,
    floorMat: kp.woodTimber,
    wallMat: kp.plasterWall,
    wainscotMat: kp.woodTimber,
    pillarMat: kp.woodTimber,
    crownMat: kp.slateRoof,
    accentMat: kp.vermilionRoof,
    bracketMat: kp.pipeIron,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Konoha_Clan_Bedchamber_Furnishings';

  // 6-Mat Woven Tatami Sleeping Zone
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = 0; iz <= 1; iz++) {
      const mx = -0.8 + ix * 2.25;
      const mz = -1.8 + iz * 2.1;
      const border = createBeveledKonohaBlockMesh(2.16, 0.055, 2.0, TATAMI_TRIM_MAT, kp, {
        bevel: 0.012,
        noEdges: true,
      });
      border.position.set(mx, 0.45, mz);
      furnGroup.add(border);

      const mat = createBeveledKonohaBlockMesh(2.0, 0.065, 1.84, TATAMI_GREEN_MAT, kp, {
        bevel: 0.012,
        subtleEdges: true,
      });
      mat.position.set(mx, 0.46, mz);
      furnGroup.add(mat);
    }
  }

  // Twin Laid-Out Clan Futon Bedding Sets + Framed Wood-Lattice Andon Night Lamp
  for (const fx of [-2.15, 0.55]) {
    const futon = buildFutonBedSet(palettes, PAPER_CREAM_MAT, kp.blueRoof, kp.vermilionRoof);
    futon.position.set(fx, 0.48, -0.75);
    furnGroup.add(futon);
  }

  const bedsideLampBase = createBeveledKonohaBlockMesh(0.46, 0.18, 0.46, kp.woodTimber, kp, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  bedsideLampBase.position.set(-0.8, 0.54, -1.72);
  furnGroup.add(bedsideLampBase);

  const bedsideLampGlow = createBeveledKonohaBlockMesh(0.36, 0.66, 0.36, kp.lanternGlow, kp, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  bedsideLampGlow.position.set(-0.8, 0.94, -1.72);
  furnGroup.add(bedsideLampGlow);

  const bedsideLampCap = createBeveledKonohaBlockMesh(0.48, 0.1, 0.48, kp.vermilionRoof, kp, {
    bevel: 0.018,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  bedsideLampCap.position.set(-0.8, 1.3, -1.72);
  furnGroup.add(bedsideLampCap);

  // Rear-Left Oshiire (Sliding-Door Futon Bedding Closet with Kamoi Crown & Hikite Finger-Pulls)
  const oshiireFrame = createBeveledKonohaBlockMesh(3.2, 2.55, 0.96, kp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  oshiireFrame.position.set(-3.1, 1.68, -4.68);
  furnGroup.add(oshiireFrame);

  const oshiireCrown = createBeveledKonohaBlockMesh(3.38, 0.14, 1.08, kp.slateRoof, kp, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  oshiireCrown.position.set(-3.1, 3.01, -4.66);
  furnGroup.add(oshiireCrown);

  for (const [ox, hx] of [
    [-3.82, -3.32],
    [-2.38, -2.88],
  ] as const) {
    const fusumaDoor = createBeveledKonohaBlockMesh(1.42, 2.28, 1.0, kp.shojiWindow, kp, {
      bevel: 0.015,
      subtleEdges: true,
    });
    fusumaDoor.position.set(ox, 1.68, -4.68);
    furnGroup.add(fusumaDoor);

    const hikitePull = createBeveledKonohaBlockMesh(0.12, 0.24, 1.04, kp.vermilionRoof, kp, {
      bevel: 0.01,
      noEdges: true,
    });
    hikitePull.position.set(hx, 1.65, -4.68);
    furnGroup.add(hikitePull);
  }

  // Rear-Right Ancestral Clan Butsudan Shrine Cabinet with Open Sanctuary Doors, Stepped Eaves & Ihai Tablet
  const butsudanBase = createBeveledKonohaBlockMesh(2.45, 1.15, 0.88, kp.stoneDark, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  butsudanBase.position.set(1.85, 0.98, -4.72);
  furnGroup.add(butsudanBase);

  const butsudanShrine = createBeveledKonohaBlockMesh(2.1, 1.45, 0.76, kp.vermilionRoof, kp, {
    bevel: 0.026,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  butsudanShrine.position.set(1.85, 2.24, -4.74);
  furnGroup.add(butsudanShrine);

  const butsudanRoof = createBeveledKonohaBlockMesh(2.38, 0.16, 0.94, kp.slateRoof, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  butsudanRoof.position.set(1.85, 3.02, -4.72);
  furnGroup.add(butsudanRoof);

  const shrineAltarGlow = createBeveledKonohaBlockMesh(1.32, 0.96, 0.8, kp.lanternGlow, kp, {
    bevel: 0.018,
    noEdges: true,
  });
  shrineAltarGlow.position.set(1.85, 2.24, -4.73);
  furnGroup.add(shrineAltarGlow);

  const ihaiTablet = createBeveledKonohaBlockMesh(0.28, 0.56, 0.84, kp.stoneDark, kp, {
    bevel: 0.015,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  ihaiTablet.position.set(1.85, 2.14, -4.72);
  furnGroup.add(ihaiTablet);

  for (const [dx, rotY] of [
    [1.02, -0.45],
    [2.68, 0.45],
  ] as const) {
    const openWingDoor = createBeveledKonohaBlockMesh(0.48, 1.24, 0.1, kp.woodTimber, kp, {
      bevel: 0.016,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    openWingDoor.rotation.y = rotY;
    openWingDoor.position.set(dx, 2.24, -4.32);
    furnGroup.add(openWingDoor);
  }

  const incenseUrn = buildSculptedVaseOrUrn(palettes, kp.pipeIron, kp.lanternGlow, 0.72);
  incenseUrn.position.set(1.85, 1.54, -4.45);
  furnGroup.add(incenseUrn);

  // Right-Front Corner Shishi-Odoshi Bamboo Water Basin with Pivot Posts & Vertical Feed Pipe
  const gardenBasin = createBeveledKonohaDrumMesh(0.62, 0.72, 0.42, kp.stoneDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  gardenBasin.position.set(3.65, 0.62, 2.55);
  furnGroup.add(gardenBasin);

  const basinRim = makeKonohaMesh(
    new THREE.TorusGeometry(0.56, 0.065, 10, 18),
    kp.stoneLight,
    kp,
    { subtleEdges: true },
  );
  basinRim.rotation.x = Math.PI * 0.5;
  basinRim.position.set(3.65, 0.83, 2.55);
  furnGroup.add(basinRim);

  const basinWater = createBeveledKonohaDrumMesh(0.48, 0.48, 0.45, kp.riverWater, kp, {
    radialSegments: 16,
    noEdges: true,
  });
  basinWater.position.set(3.65, 0.63, 2.55);
  furnGroup.add(basinWater);

  const bambooFeedPost = createBeveledKonohaDrumMesh(0.065, 0.075, 1.15, kp.foliageDeep, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  bambooFeedPost.position.set(4.15, 0.98, 2.55);
  furnGroup.add(bambooFeedPost);

  const bambooSpout = createBeveledKonohaDrumMesh(0.06, 0.07, 0.95, kp.foliageBright, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  bambooSpout.rotation.z = 0.42;
  bambooSpout.position.set(3.92, 0.98, 2.55);
  furnGroup.add(bambooSpout);

  // Two-tier Clan Katana & Kunai Display Rack against Left Wall
  const weaponStand = buildVillageScrollShelf(
    palettes,
    2.1,
    2.6,
    0.64,
    kp.woodTimber,
    kp.vermilionRoof,
    [kp.blueRoof, kp.vermilionRoof, kp.lanternGlow],
  );
  weaponStand.rotation.y = Math.PI * 0.5;
  weaponStand.position.set(-4.82, 0.42, 1.65);
  furnGroup.add(weaponStand);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: kp.woodTimber,
      frameMat: kp.vermilionRoof,
      accentMat: kp.blueRoof,
      glowMat: kp.lanternGlow,
      matColor: kp.greenRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [bedsideLampGlow, shrineAltarGlow],
  };
}

/**
 * 2. KONOHA DOMESTIC HINOKI CYPRESS BATH (OFURO) & WASHROOM (2x1 · H 4.4m)
 */
function buildInteriorKonohaPrivateBathhouseAndWashroom(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_Interior_05_Hinoki_Bath_And_Washroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: kp.stoneLight,
    floorMat: kp.stoneLight,
    wallMat: kp.plasterWall,
    wainscotMat: kp.woodTimber,
    pillarMat: kp.woodTimber,
    crownMat: kp.greenRoof,
    accentMat: kp.blueRoof,
    bracketMat: kp.pipeIron,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Konoha_Hinoki_Ofuro_Furnishings';

  // Left Zone: Sculpted Hinoki Cypress Wood Soaking Tub (Ofuro) with Copper Hoop Bands, Coping Rim & Yuzu
  const ofuroTub = buildSculptedSoakingTubOrPool(
    palettes,
    3.15,
    0.92,
    2.25,
    kp.woodTimber,
    kp.orangeWall,
    kp.pipeIron,
    kp.riverWater,
  );
  ofuroTub.position.set(-2.95, 0.41, -0.78);
  furnGroup.add(ofuroTub);

  // Floating yellow yuzu citrus fruits
  for (const [yx, yz] of [
    [-3.35, -0.58],
    [-2.55, -0.95],
    [-2.75, -0.45],
  ] as const) {
    const yuzu = makeKonohaMesh(new THREE.SphereGeometry(0.085, 10, 8), kp.lanternGlow, kp, {
      noEdges: true,
    });
    yuzu.position.set(yx, 1.34, yz);
    furnGroup.add(yuzu);
  }

  // Copper Hot-Water Boiler Stove & Exhaust Flue beside the Ofuro
  const boilerBody = createBeveledKonohaDrumMesh(0.38, 0.42, 1.25, kp.orangeWall, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerBody.position.set(-0.85, 1.02, -1.65);
  furnGroup.add(boilerBody);

  const boilerCollar = createBeveledKonohaDrumMesh(0.42, 0.42, 0.12, kp.pipeIron, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerCollar.position.set(-0.85, 1.6, -1.65);
  furnGroup.add(boilerCollar);

  const boilerFlue = createBeveledKonohaDrumMesh(0.11, 0.13, 2.25, kp.pipeIron, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  boilerFlue.position.set(-0.85, 2.65, -1.65);
  furnGroup.add(boilerFlue);

  const boilerFire = createBeveledKonohaBlockMesh(0.34, 0.28, 0.32, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  boilerFire.position.set(-0.85, 0.68, -1.28);
  furnGroup.add(boilerFire);

  // Center Zone: Cedar Wash Stools & Stave Buckets with Iron Hoops on Slatted Duckboard Mat
  const duckboard = createBeveledKonohaBlockMesh(2.6, 0.07, 2.4, kp.woodTimber, kp, {
    bevel: 0.015,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  duckboard.position.set(0.55, 0.45, 0.25);
  furnGroup.add(duckboard);

  for (const sx of [0.05, 1.05]) {
    const stoolTop = createBeveledKonohaBlockMesh(0.46, 0.09, 0.36, kp.woodTimber, kp, {
      bevel: 0.018,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    stoolTop.position.set(sx, 0.68, 0.55);
    furnGroup.add(stoolTop);

    for (const lx of [-0.15, 0.15]) {
      const stoolLeg = createBeveledKonohaBlockMesh(0.08, 0.22, 0.32, kp.woodTimber, kp, {
        bevel: 0.012,
        subtleEdges: true,
      });
      stoolLeg.position.set(sx + lx, 0.56, 0.55);
      furnGroup.add(stoolLeg);
    }

    const bucket = createBeveledKonohaDrumMesh(0.19, 0.16, 0.26, kp.orangeWall, kp, {
      radialSegments: 14,
      subtleEdges: true,
    });
    bucket.position.set(sx, 0.6, -0.15);
    furnGroup.add(bucket);

    const bucketHoop = createBeveledKonohaDrumMesh(0.195, 0.195, 0.04, kp.pipeIron, kp, {
      radialSegments: 14,
      noEdges: true,
    });
    bucketHoop.position.set(sx, 0.64, -0.15);
    furnGroup.add(bucketHoop);
  }

  // Right Zone: Open-Frame Changing Vanity Counter, Porcelain Basin, Silver Mirror & Towel Stacks
  const vanityDesk = buildSculptedOpenFrameTableOrDesk(
    palettes,
    2.45,
    0.88,
    0.86,
    kp.woodTimber,
    kp.greenRoof,
    false,
  );
  vanityDesk.position.set(3.45, 0.41, -1.72);
  furnGroup.add(vanityDesk);

  const washBasin = createBeveledKonohaDrumMesh(0.32, 0.22, 0.16, PAPER_CREAM_MAT, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  washBasin.position.set(3.45, 1.34, -1.72);
  furnGroup.add(washBasin);

  const mirrorFrame = createBeveledKonohaBlockMesh(1.45, 1.35, 0.12, kp.vermilionRoof, kp, {
    bevel: 0.022,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  mirrorFrame.position.set(3.45, 2.1, -2.22);
  furnGroup.add(mirrorFrame);

  const mirrorGlass = createBeveledKonohaBlockMesh(1.24, 1.14, 0.14, MIRROR_SILVER_MAT, kp, {
    bevel: 0.01,
    noEdges: true,
  });
  mirrorGlass.position.set(3.45, 2.1, -2.21);
  furnGroup.add(mirrorGlass);

  for (const tx of [2.65, 4.25]) {
    const towelStack = createBeveledKonohaBlockMesh(0.46, 0.22, 0.4, PAPER_CREAM_MAT, kp, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    towelStack.position.set(tx, 1.38, -1.72);
    furnGroup.add(towelStack);
  }

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: kp.woodTimber,
      frameMat: kp.greenRoof,
      accentMat: kp.blueRoof,
      glowMat: kp.lanternGlow,
      matColor: kp.vermilionRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [boilerFire],
  };
}

/**
 * 3. KONOHA HOUSEHOLD APPLIANCES, FUTON BEDDING & DOMESTIC PROP PACK (2x1 · H 3.85m)
 */
function buildInteriorKonohaHouseholdAppliancesAndBeddingKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_Interior_06_Household_Appliances_And_Bedding_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildDomesticPropPackPlinth(palettes, kp.stoneLight, kp.woodTimber));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Konoha_Household_Domestic_Modules';

  // Module 1: Tall Oshiire Bedding Closet & Overhead Storage (H 3.85m top)
  const closet = createBeveledKonohaBlockMesh(2.6, 3.3, 0.88, kp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  closet.position.set(-3.8, 0.42 + 1.65, -1.65);
  kitGroup.add(closet);

  const closetCrown = createBeveledKonohaBlockMesh(2.78, 0.16, 1.02, kp.greenRoof, kp, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  closetCrown.position.set(-3.8, 3.77, -1.65);
  kitGroup.add(closetCrown);

  for (const dx of [-4.38, -3.22]) {
    const door = createBeveledKonohaBlockMesh(1.06, 2.85, 0.92, kp.shojiWindow, kp, {
      bevel: 0.015,
      noEdges: true,
    });
    door.position.set(dx, 2.05, -1.65);
    kitGroup.add(door);
  }

  // Module 2: Naruto-Apartment Retro Refrigerator + Top Microwave & Instant Ramen Cup Stack
  const fridgeBody = createBeveledKonohaBlockMesh(1.12, 1.88, 0.92, PAPER_CREAM_MAT, kp, {
    bevel: 0.032,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  fridgeBody.position.set(-1.35, 0.42 + 0.94, -1.65);
  kitGroup.add(fridgeBody);

  const fridgeHandle = createBeveledKonohaBlockMesh(0.08, 0.72, 0.98, kp.pipeIron, kp, {
    bevel: 0.012,
    noEdges: true,
  });
  fridgeHandle.position.set(-0.94, 1.48, -1.65);
  kitGroup.add(fridgeHandle);

  const microwave = createBeveledKonohaBlockMesh(0.78, 0.44, 0.62, kp.vermilionRoof, kp, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  microwave.position.set(-1.35, 2.52, -1.65);
  kitGroup.add(microwave);

  // Module 3: Ancestral Butsudan Household Shrine Cabinet with Stepped Eaves
  const shrine = createBeveledKonohaBlockMesh(1.75, 2.15, 0.78, kp.vermilionRoof, kp, {
    bevel: 0.026,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  shrine.position.set(1.15, 0.42 + 1.075, -1.65);
  kitGroup.add(shrine);

  const shrineRoof = createBeveledKonohaBlockMesh(1.96, 0.14, 0.92, kp.slateRoof, kp, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  shrineRoof.position.set(1.15, 2.62, -1.65);
  kitGroup.add(shrineRoof);

  const shrineGold = createBeveledKonohaBlockMesh(1.18, 1.12, 0.82, kp.lanternGlow, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  shrineGold.position.set(1.15, 1.65, -1.65);
  kitGroup.add(shrineGold);

  // Module 4: Full-Length Sugatami Standing Mirror & Flak-Vest Coat Stand
  const mirrorFrame = createBeveledKonohaBlockMesh(0.95, 1.95, 0.22, kp.woodTimber, kp, {
    bevel: 0.022,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  mirrorFrame.position.set(3.65, 0.42 + 0.975, -1.65);
  kitGroup.add(mirrorFrame);

  const mirrorPane = createBeveledKonohaBlockMesh(0.76, 1.72, 0.24, MIRROR_SILVER_MAT, kp, {
    bevel: 0.01,
    noEdges: true,
  });
  mirrorPane.position.set(3.65, 0.42 + 0.975, -1.65);
  kitGroup.add(mirrorPane);

  // Module 5: Laid-Out Futon Bedding Set (Foreground Left)
  const futon = buildFutonBedSet(palettes, PAPER_CREAM_MAT, kp.greenRoof, kp.orangeWall);
  futon.position.set(-3.45, 0.43, 0.85);
  kitGroup.add(futon);

  // Module 6: Open-Frame 4-Legged Shinobi Study Desk + Ramen Cup + Desk Lamp + Stool
  const studyDesk = buildSculptedOpenFrameTableOrDesk(
    palettes,
    1.85,
    0.78,
    0.92,
    kp.woodTimber,
    kp.vermilionRoof,
    true,
  );
  studyDesk.position.set(-0.55, 0.41, 0.72);
  kitGroup.add(studyDesk);

  const ramenCup = createBeveledKonohaDrumMesh(0.11, 0.08, 0.22, kp.vermilionRoof, kp, {
    radialSegments: 12,
    noEdges: true,
  });
  ramenCup.position.set(-0.85, 1.28, 0.72);
  kitGroup.add(ramenCup);

  const deskLamp = createBeveledKonohaDrumMesh(0.18, 0.22, 0.36, kp.lanternGlow, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  deskLamp.position.set(-0.15, 1.35, 0.72);
  kitGroup.add(deskLamp);

  // Module 7: Kimono / Chūnin Flak-Vest Display Rack & Sculpted Cloud-Pad Bonsai Planter
  const vestPole = createBeveledKonohaDrumMesh(0.08, 0.28, 1.65, kp.woodTimber, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  vestPole.position.set(2.15, 1.24, 0.85);
  kitGroup.add(vestPole);

  const flakVest = createBeveledKonohaBlockMesh(0.74, 0.78, 0.38, kp.greenRoof, kp, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  flakVest.position.set(2.15, 1.55, 0.85);
  kitGroup.add(flakVest);

  const bonsaiUrn = buildSculptedVaseOrUrn(palettes, kp.blueRoof, kp.lanternGlow, 0.95);
  bonsaiUrn.position.set(3.85, 0.43, 0.85);
  kitGroup.add(bonsaiUrn);

  const bonsaiTrunk = createBeveledKonohaDrumMesh(0.055, 0.09, 0.42, kp.woodTimber, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  bonsaiTrunk.rotation.z = -0.18;
  bonsaiTrunk.position.set(3.85, 1.15, 0.85);
  kitGroup.add(bonsaiTrunk);

  for (const [bx, by, bz, r] of [
    [3.85, 1.42, 0.85, 0.28],
    [3.66, 1.28, 0.92, 0.21],
    [4.04, 1.3, 0.78, 0.21],
  ] as const) {
    const cloudPad = createBeveledKonohaDrumMesh(r * 0.72, r, 0.18, kp.foliageBright, kp, {
      radialSegments: 12,
      subtleEdges: true,
    });
    cloudPad.position.set(bx, by, bz);
    kitGroup.add(cloudPad);
  }

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [shrineGold, deskLamp],
  };
}

/* ============================================================================
 * B. HIDDEN SAND (SUNAGAKURE) RESIDENTIAL EXPANSION (3 PIECES)
 * ========================================================================== */

/**
 * 4. SUNAGAKURE NOBLE CANOPY BEDCHAMBER & DESERT LOOM STUDIO (2x2 · H 5.05m)
 */
function buildInteriorSunaKazekageFamilyBedchamber(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const sp = palettes.suna;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_Interior_08_Noble_Canopy_Bedchamber_Loom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: sp.sandstoneMesa,
    floorMat: sp.sandPlaza,
    wallMat: sp.adobeLight,
    wainscotMat: sp.adobeDark,
    pillarMat: sp.adobeDark,
    crownMat: sp.brassGold,
    accentMat: sp.tealCloth,
    bracketMat: sp.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Canopy_Bedchamber_Furnishings';

  // Left-Rear Draped Adobe Canopy Bed Alcove (with Carved Headboard, Valance Rails & Saffron Canopy)
  const bedDais = createBeveledKonohaBlockMesh(3.8, 0.44, 3.1, sp.adobeDome, kp, {
    bevel: 0.035,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  bedDais.position.set(-2.45, 0.64, -2.85);
  furnGroup.add(bedDais);

  const bedHeadboard = createBeveledKonohaBlockMesh(3.55, 1.45, 0.24, sp.brassGold, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  bedHeadboard.position.set(-2.45, 1.45, -4.18);
  furnGroup.add(bedHeadboard);

  const mattress = createBeveledKonohaBlockMesh(3.35, 0.22, 2.65, sp.tealCloth, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  mattress.position.set(-2.45, 0.96, -2.85);
  furnGroup.add(mattress);

  const crimsonRunner = createBeveledKonohaBlockMesh(3.25, 0.08, 0.92, sp.crimsonCloth, kp, {
    bevel: 0.02,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  crimsonRunner.position.set(-2.45, 1.09, -1.95);
  furnGroup.add(crimsonRunner);

  for (const bx of [-3.35, -2.45, -1.55]) {
    const bolster = createBeveledKonohaDrumMesh(0.18, 0.18, 0.82, sp.saffronCloth, kp, {
      radialSegments: 14,
      noEdges: true,
    });
    bolster.rotation.z = Math.PI * 0.5;
    bolster.position.set(bx, 1.16, -3.72);
    furnGroup.add(bolster);
  }

  for (const [px, pz] of [
    [-4.15, -4.18],
    [-0.75, -4.18],
    [-4.15, -1.52],
    [-0.75, -1.52],
  ] as const) {
    const canopyPost = createBeveledKonohaBlockMesh(0.18, 2.55, 0.18, sp.cedarWood, kp, {
      bevel: 0.022,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    canopyPost.position.set(px, 1.92, pz);
    furnGroup.add(canopyPost);
  }

  const canopyRoof = createBeveledKonohaBlockMesh(3.72, 0.22, 2.98, sp.saffronCloth, kp, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  canopyRoof.position.set(-2.45, 3.22, -2.85);
  furnGroup.add(canopyRoof);

  const canopyCrown = createBeveledKonohaBlockMesh(3.86, 0.1, 3.12, sp.brassGold, kp, {
    bevel: 0.02,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  canopyCrown.position.set(-2.45, 3.36, -2.85);
  furnGroup.add(canopyCrown);

  // Right-Rear Vertical Desert Kilim Tapestry Weaving Loom & Yarn Spool Bench
  const loomBase = createBeveledKonohaBlockMesh(2.65, 0.26, 0.85, sp.cedarWood, kp, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  loomBase.position.set(2.45, 0.55, -4.25);
  furnGroup.add(loomBase);

  for (const lx of [1.35, 3.55]) {
    const loomUpright = createBeveledKonohaBlockMesh(0.22, 2.75, 0.26, sp.cedarWood, kp, {
      bevel: 0.02,
      subtleEdges: true,
    });
    loomUpright.position.set(lx, 1.95, -4.25);
    furnGroup.add(loomUpright);
  }

  const loomTopBar = createBeveledKonohaBlockMesh(2.55, 0.22, 0.3, sp.brassGold, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  loomTopBar.position.set(2.45, 3.24, -4.25);
  furnGroup.add(loomTopBar);

  const wovenTapestry = createBeveledKonohaBlockMesh(1.85, 1.95, 0.12, sp.crimsonCloth, kp, {
    bevel: 0.015,
    subtleEdges: true,
  });
  wovenTapestry.position.set(2.45, 2.05, -4.25);
  furnGroup.add(wovenTapestry);

  // Front-Left Temari-Style Giant Iron Battle-Fan (Kyodai Sensu) & Sand-Gourd Display Rack
  const weaponDais = createBeveledKonohaBlockMesh(2.85, 0.28, 1.25, sp.sandstoneMesa, kp, {
    bevel: 0.028,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  weaponDais.position.set(-2.65, 0.56, 2.25);
  furnGroup.add(weaponDais);

  const sandGourd = buildSculptedVaseOrUrn(palettes, sp.adobeDome, sp.crimsonCloth, 1.55);
  sandGourd.position.set(-3.35, 0.68, 2.25);
  furnGroup.add(sandGourd);

  const giantFan = createBeveledKonohaDrumMesh(0.12, 0.36, 1.75, sp.ironDark, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  giantFan.rotation.z = 0.28;
  giantFan.position.set(-1.95, 1.48, 2.25);
  furnGroup.add(giantFan);

  // Front-Right Open-Frame Sandstone Vanity Table, Brass Mirror & 12-Point Filigree Star Lantern
  const vanityTable = buildSculptedOpenFrameTableOrDesk(
    palettes,
    2.45,
    0.86,
    0.92,
    sp.adobeLight,
    sp.brassGold,
    true,
  );
  vanityTable.position.set(2.55, 0.41, 1.85);
  furnGroup.add(vanityTable);

  const brassMirror = makeKonohaMesh(
    new THREE.TorusGeometry(0.54, 0.08, 10, 22),
    sp.brassGold,
    kp,
    { subtleEdges: true },
  );
  brassMirror.position.set(2.55, 1.82, 1.65);
  furnGroup.add(brassMirror);

  const mirrorPane = createBeveledKonohaDrumMesh(0.48, 0.48, 0.08, MIRROR_SILVER_MAT, kp, {
    radialSegments: 20,
    noEdges: true,
  });
  mirrorPane.rotation.x = Math.PI * 0.5;
  mirrorPane.position.set(2.55, 1.82, 1.65);
  furnGroup.add(mirrorPane);

  const starLantern = buildSculptedDesertStarLantern(
    palettes,
    sp.brassGold,
    sp.ironDark,
    sp.lanternGlow,
  );
  starLantern.group.position.set(0.35, 0.41, 0.45);
  furnGroup.add(starLantern.group);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: sp.cedarWood,
      frameMat: sp.brassGold,
      accentMat: sp.crimsonCloth,
      glowMat: sp.lanternGlow,
      matColor: sp.tealCloth,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [starLantern.starCore],
  };
}

/**
 * 5. SUNAGAKURE SUBTERRANEAN OASIS BATH & ZEER WATER-FILTER CISTERN (2x1 · H 4.4m)
 */
function buildInteriorSunaSubterraneanCoolCisternAndBath(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const sp = palettes.suna;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_Interior_09_Subterranean_Oasis_Bath_Cistern';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: sp.sandstoneMesa,
    floorMat: sp.sandPlaza,
    wallMat: sp.adobeLight,
    wainscotMat: sp.adobeDark,
    pillarMat: sp.adobeDark,
    crownMat: sp.tealCloth,
    accentMat: sp.brassGold,
    bracketMat: sp.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Oasis_Bath_Cistern_Furnishings';

  // Left Zone: Sculpted Terraced Turquoise Sandstone Cooling Pool + Brass Wall Aqueduct Spout
  const oasisPool = buildSculptedSoakingTubOrPool(
    palettes,
    3.65,
    0.58,
    2.35,
    sp.sandstoneMesa,
    sp.brassGold,
    sp.adobeDark,
    sp.oasisWater,
  );
  oasisPool.position.set(-2.65, 0.41, -0.55);
  furnGroup.add(oasisPool);

  const aqueductSpout = createBeveledKonohaBlockMesh(0.48, 0.42, 0.95, sp.brassGold, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  aqueductSpout.position.set(-2.65, 1.48, -1.95);
  furnGroup.add(aqueductSpout);

  const waterStream = createBeveledKonohaDrumMesh(0.11, 0.14, 0.65, sp.oasisWater, kp, {
    radialSegments: 12,
    noEdges: true,
  });
  waterStream.position.set(-2.65, 1.12, -1.55);
  furnGroup.add(waterStream);

  // Center-Right Zone: Open-Frame Cedar 3-Tier Porous Clay Zeer Water-Purification Filter Stand
  const filterRack = buildSculptedOpenFrameTableOrDesk(
    palettes,
    2.45,
    1.12,
    0.96,
    sp.cedarWood,
    sp.brassGold,
    false,
  );
  filterRack.position.set(1.55, 0.41, -1.55);
  furnGroup.add(filterRack);

  for (const [fx, sc] of [
    [0.85, 1.15],
    [1.55, 1.3],
    [2.25, 1.15],
  ] as const) {
    const filterJar = buildSculptedVaseOrUrn(palettes, sp.adobeDark, sp.tealCloth, sc);
    filterJar.position.set(fx, 1.48, -1.55);
    furnGroup.add(filterJar);
  }

  // Far-Right Aromatic Desert-Herb Steam Brazier & Woven Palm-Fiber Towel Bench
  const steamBrazier = createBeveledKonohaDrumMesh(0.46, 0.56, 0.82, sp.brassGold, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  steamBrazier.position.set(3.85, 0.82, 0.55);
  furnGroup.add(steamBrazier);

  const brazierEmbers = createBeveledKonohaDrumMesh(0.34, 0.34, 0.16, EMBER_HEARTH_GLOW, kp, {
    radialSegments: 14,
    noEdges: true,
  });
  brazierEmbers.position.set(3.85, 1.24, 0.55);
  furnGroup.add(brazierEmbers);

  const towelBench = buildSculptedOpenFrameTableOrDesk(
    palettes,
    1.95,
    0.52,
    0.78,
    sp.adobeDome,
    sp.tealCloth,
    false,
  );
  towelBench.position.set(1.55, 0.41, 0.95);
  furnGroup.add(towelBench);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: sp.cedarWood,
      frameMat: sp.brassGold,
      accentMat: sp.tealCloth,
      glowMat: sp.lanternGlow,
      matColor: sp.saffronCloth,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [brazierEmbers],
  };
}

/**
 * 6. SUNAGAKURE CANOPY DAYBED, TAPESTRY LOOM & BRASS LANTERN PROP PACK (2x1 · H 3.85m)
 */
function buildInteriorSunaDesertHouseholdLoomAndBeddingKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const sp = palettes.suna;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_Interior_10_Desert_Household_Loom_And_Bedding_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildDomesticPropPackPlinth(palettes, sp.sandstoneMesa, sp.sandPlaza));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Suna_Household_Domestic_Modules';

  // Module 1: Vertical Desert Kilim Tapestry Loom with Brass Crossbar (H 3.85m top)
  const loomBase = createBeveledKonohaBlockMesh(2.4, 0.28, 0.78, sp.cedarWood, kp, {
    bevel: 0.025,
    subtleEdges: true,
  });
  loomBase.position.set(-3.75, 0.55, -1.65);
  kitGroup.add(loomBase);

  for (const lx of [-4.72, -2.78]) {
    const post = createBeveledKonohaBlockMesh(0.24, 3.25, 0.28, sp.cedarWood, kp, {
      bevel: 0.022,
      subtleEdges: true,
    });
    post.position.set(lx, 2.08, -1.65);
    kitGroup.add(post);
  }

  const loomCrown = createBeveledKonohaBlockMesh(2.52, 0.18, 0.42, sp.brassGold, kp, {
    bevel: 0.024,
    subtleEdges: true,
  });
  loomCrown.position.set(-3.75, 3.76, -1.65);
  kitGroup.add(loomCrown);

  const tapestry = createBeveledKonohaBlockMesh(1.68, 2.45, 0.12, sp.saffronCloth, kp, {
    bevel: 0.015,
    subtleEdges: true,
  });
  tapestry.position.set(-3.75, 2.15, -1.65);
  kitGroup.add(tapestry);

  // Module 2: Carved Cedar Spice & Apothecary Cupboard with Glazed Jars
  const spiceCabinet = buildVillageScrollShelf(
    palettes,
    2.2,
    2.85,
    0.72,
    sp.cedarWood,
    sp.brassGold,
    [sp.tealCloth, sp.saffronCloth, sp.crimsonCloth],
  );
  spiceCabinet.position.set(-0.65, 0.42, -1.65);
  kitGroup.add(spiceCabinet);

  // Module 3: Suna Battle-Fan, Sand Gourd & Flak-Vest Armor Stand
  const gearBase = createBeveledKonohaBlockMesh(2.15, 0.26, 0.88, sp.adobeDark, kp, {
    bevel: 0.024,
    subtleEdges: true,
  });
  gearBase.position.set(2.65, 0.55, -1.65);
  kitGroup.add(gearBase);

  const gourd = buildSculptedVaseOrUrn(palettes, sp.adobeDome, sp.crimsonCloth, 1.65);
  gourd.position.set(2.05, 0.68, -1.65);
  kitGroup.add(gourd);

  const battleFan = createBeveledKonohaDrumMesh(0.12, 0.38, 1.85, sp.ironDark, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  battleFan.rotation.z = 0.25;
  battleFan.position.set(3.25, 1.55, -1.65);
  kitGroup.add(battleFan);

  // Module 4: Draped Desert Daybed Sofa with Backrest & Bolsters (Foreground Left)
  const daybed = createBeveledKonohaBlockMesh(2.85, 0.44, 1.35, sp.adobeLight, kp, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  daybed.position.set(-3.25, 0.64, 0.92);
  kitGroup.add(daybed);

  const daybedBack = createBeveledKonohaBlockMesh(2.85, 0.52, 0.24, sp.adobeDark, kp, {
    bevel: 0.024,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  daybedBack.position.set(-3.25, 1.05, 0.36);
  kitGroup.add(daybedBack);

  const daybedCushion = createBeveledKonohaBlockMesh(2.65, 0.16, 1.12, sp.tealCloth, kp, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  daybedCushion.position.set(-3.25, 0.94, 0.98);
  kitGroup.add(daybedCushion);

  // Module 5: Engraved Brass Tray Table, Poufs & 12-Point Pierced Star Lantern (Foreground Right)
  const brassTable = createBeveledKonohaDrumMesh(0.78, 0.52, 0.46, sp.brassGold, kp, {
    radialSegments: 18,
    subtleEdges: true,
  });
  brassTable.position.set(0.45, 0.65, 0.92);
  kitGroup.add(brassTable);

  for (const px of [-0.65, 1.55]) {
    const pouf = createBeveledKonohaDrumMesh(0.38, 0.42, 0.34, sp.crimsonCloth, kp, {
      radialSegments: 14,
      subtleEdges: true,
    });
    pouf.position.set(px, 0.59, 0.92);
    kitGroup.add(pouf);
  }

  const starLantern = buildSculptedDesertStarLantern(
    palettes,
    sp.brassGold,
    sp.ironDark,
    sp.lanternGlow,
  );
  starLantern.group.position.set(3.45, 0.41, 0.92);
  kitGroup.add(starLantern.group);

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [starLantern.starCore],
  };
}

/* ============================================================================
 * C. HIDDEN MIST (KIRIGAKURE) RESIDENTIAL EXPANSION (3 PIECES)
 * ========================================================================== */

/**
 * 7. KIRIGAKURE NOBLE CLAN BEDCHAMBER & HEIRLOOM BLADE SANCTUM (2x2 · H 5.05m)
 */
function buildInteriorKiriSevenSwordsmenNobleQuarters(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const mp = palettes.kiri;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_Interior_08_Noble_Bedchamber_And_Blade_Sanctum';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: mp.karstRock,
    floorMat: mp.woodTimber,
    wallMat: mp.concreteLight,
    wainscotMat: mp.stonePath,
    pillarMat: mp.steelDark,
    crownMat: mp.indigoRoof,
    accentMat: mp.norenTeal,
    bracketMat: mp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Noble_Bedchamber_Furnishings';

  // Left-Rear Elevated Moisture-Proof Cedar Canopy Bed with Indigo Valances & Bolsters
  const bedPlatform = createBeveledKonohaBlockMesh(3.65, 0.48, 3.0, mp.woodTimber, kp, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  bedPlatform.position.set(-2.55, 0.66, -2.85);
  furnGroup.add(bedPlatform);

  const bedHeadboard = createBeveledKonohaBlockMesh(3.55, 1.35, 0.24, mp.steelDark, kp, {
    bevel: 0.024,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  bedHeadboard.position.set(-2.55, 1.38, -4.22);
  furnGroup.add(bedHeadboard);

  const indigoQuilt = createBeveledKonohaBlockMesh(3.2, 0.2, 2.55, mp.indigoRoof, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  indigoQuilt.position.set(-2.55, 0.98, -2.85);
  furnGroup.add(indigoQuilt);

  const tealValanceSheet = createBeveledKonohaBlockMesh(3.12, 0.1, 1.05, mp.norenTeal, kp, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  tealValanceSheet.position.set(-2.55, 1.09, -2.05);
  furnGroup.add(tealValanceSheet);

  for (const px of [-3.25, -1.85]) {
    const bolster = createBeveledKonohaDrumMesh(0.14, 0.14, 0.92, PAPER_CREAM_MAT, kp, {
      radialSegments: 12,
      subtleEdges: true,
    });
    bolster.rotation.z = Math.PI * 0.5;
    bolster.position.set(px, 1.16, -3.72);
    furnGroup.add(bolster);
  }

  for (const [px, pz] of [
    [-4.18, -4.15],
    [-0.92, -4.15],
    [-4.18, -1.55],
    [-0.92, -1.55],
  ] as const) {
    const post = createBeveledKonohaBlockMesh(0.18, 2.45, 0.18, mp.steelDark, kp, {
      bevel: 0.02,
      subtleEdges: true,
    });
    post.position.set(px, 1.9, pz);
    furnGroup.add(post);
  }

  const canopyCrown = createBeveledKonohaBlockMesh(3.58, 0.24, 2.92, mp.plumRoof, kp, {
    bevel: 0.028,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  canopyCrown.position.set(-2.55, 3.18, -2.85);
  furnGroup.add(canopyCrown);

  // Right-Rear Heirloom Seven-Swordsmen Great-Blade Shrine Pedestal & Twin Katana Rack
  const shrineDais = createBeveledKonohaBlockMesh(3.2, 0.56, 1.35, mp.karstRock, kp, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  shrineDais.position.set(2.35, 0.7, -3.95);
  furnGroup.add(shrineDais);

  // Bandage-wrapped broadsword (Kubikiribōchō/Samehada tribute) resting horizontally on steel cradles
  for (const cx of [1.45, 3.25]) {
    const cradle = createBeveledKonohaBlockMesh(0.22, 0.68, 0.42, mp.steelDark, kp, {
      bevel: 0.02,
      subtleEdges: true,
    });
    cradle.position.set(cx, 1.28, -3.95);
    furnGroup.add(cradle);
  }

  const greatBlade = createBeveledKonohaBlockMesh(2.65, 0.44, 0.14, mp.steelTrim, kp, {
    bevel: 0.025,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  greatBlade.position.set(2.35, 1.65, -3.95);
  furnGroup.add(greatBlade);

  const bladeWrap = createBeveledKonohaBlockMesh(1.45, 0.48, 0.18, PAPER_CREAM_MAT, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  bladeWrap.position.set(2.15, 1.65, -3.95);
  furnGroup.add(bladeWrap);

  // Center Charcoal Dehumidifying Brazier & Glass Fishing-Float Lantern
  const dehumidBrazier = createBeveledKonohaDrumMesh(0.58, 0.68, 0.66, mp.steelDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  dehumidBrazier.position.set(0.15, 0.74, 0.35);
  furnGroup.add(dehumidBrazier);

  const brazierGlow = createBeveledKonohaDrumMesh(0.42, 0.42, 0.16, EMBER_HEARTH_GLOW, kp, {
    radialSegments: 14,
    noEdges: true,
  });
  brazierGlow.position.set(0.15, 1.12, 0.35);
  furnGroup.add(brazierGlow);

  // Front-Right Maritime Navigation Chart Desk, Brass Astrolabe & Stool (Sculpted Open-Frame Desk)
  const chartDesk = buildSculptedOpenFrameTableOrDesk(
    palettes,
    2.65,
    0.84,
    1.15,
    mp.woodTimber,
    mp.steelDark,
    true,
  );
  chartDesk.position.set(2.65, 0.42, 2.15);
  furnGroup.add(chartDesk);

  const seaChart = createBeveledKonohaBlockMesh(1.65, 0.05, 0.82, PAPER_CREAM_MAT, kp, {
    bevel: 0.01,
    noEdges: true,
  });
  seaChart.position.set(2.65, 1.28, 2.15);
  furnGroup.add(seaChart);

  const floatLampBase = createBeveledKonohaDrumMesh(0.16, 0.22, 0.18, mp.steelDark, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  floatLampBase.position.set(3.45, 1.32, 2.15);
  furnGroup.add(floatLampBase);

  const floatLamp = makeKonohaMesh(new THREE.SphereGeometry(0.24, 14, 12), mp.lanternGlow, kp, {
    subtleEdges: true,
  });
  floatLamp.position.set(3.45, 1.56, 2.15);
  furnGroup.add(floatLamp);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: mp.woodTimber,
      frameMat: mp.steelDark,
      accentMat: mp.norenTeal,
      glowMat: mp.lanternGlow,
      matColor: mp.plumRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [brazierGlow, floatLamp],
  };
}

/**
 * 8. KIRIGAKURE HOT-STONE STEAM BATH (MUSHI-BURO) & SALT-CURING GALLEY (2x1 · H 4.4m)
 */
function buildInteriorKiriSteamBathAndSaltCuringKitchen(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const mp = palettes.kiri;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_Interior_09_Steam_Bath_And_Salt_Curing_Galley';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: mp.karstRock,
    floorMat: mp.stonePath,
    wallMat: mp.concreteLight,
    wainscotMat: mp.karstRock,
    pillarMat: mp.steelDark,
    crownMat: mp.norenTeal,
    accentMat: mp.plumRoof,
    bracketMat: mp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Steam_Bath_And_Galley_Furnishings';

  // Left Zone: Sculpted Volcanic-Stone Mushi-Buro Steam Bath Basin + Glowing Hot Stones & Step Stool
  const steamBath = buildSculptedSoakingTubOrPool(
    palettes,
    3.45,
    0.64,
    2.35,
    mp.karstRock,
    mp.woodTimber,
    mp.steelDark,
    mp.canalWater,
  );
  steamBath.position.set(-2.85, 0.41, -0.55);
  furnGroup.add(steamBath);

  const hotStoneHearthGroup = new THREE.Group();
  hotStoneHearthGroup.name = 'MushiBuro_Volcanic_Steam_Hearth';
  hotStoneHearthGroup.position.set(-3.88, 1.04, -1.18);

  const brazierBase = createBeveledKonohaDrumMesh(0.52, 0.22, 0.5, mp.karstRock, kp, {
    radialSegments: 12,
    bevel: 0.03,
    subtleEdges: true,
  });
  brazierBase.position.y = 0.02;
  hotStoneHearthGroup.add(brazierBase);

  const brazierCollar = makeKonohaMesh(
    new THREE.TorusGeometry(0.45, 0.085, 8, 16),
    mp.steelDark,
    kp,
    { subtleEdges: true },
  );
  brazierCollar.rotation.x = Math.PI / 2;
  brazierCollar.position.y = 0.15;
  hotStoneHearthGroup.add(brazierCollar);

  const emberStones: THREE.Mesh[] = [];
  for (const [ex, ey, ez, er, eh] of [
    [0, 0.24, 0, 0.26, 0.22],
    [-0.19, 0.2, 0.12, 0.17, 0.16],
    [0.18, 0.21, -0.11, 0.18, 0.17],
    [0.11, 0.19, 0.18, 0.15, 0.15],
  ] as const) {
    const emberStone = createBeveledKonohaDrumMesh(er, eh, er * 0.92, EMBER_HEARTH_GLOW, kp, {
      radialSegments: 8,
      bevel: 0.025,
      noEdges: true,
    });
    emberStone.position.set(ex, ey, ez);
    hotStoneHearthGroup.add(emberStone);
    emberStones.push(emberStone);
  }

  for (const angle of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
    const grateBar = createBeveledKonohaBlockMesh(0.84, 0.035, 0.05, mp.steelDark, kp, {
      bevel: 0.008,
      noEdges: true,
    });
    grateBar.position.y = 0.17;
    grateBar.rotation.y = angle;
    hotStoneHearthGroup.add(grateBar);
  }
  furnGroup.add(hotStoneHearthGroup);

  // Right Zone: Coastal Salt-Curing & Fish-Smoking Kitchen Counter, Cabinet Doors, Fermentation Crocks & Rafter Rack
  const galleyCounter = createBeveledKonohaBlockMesh(3.85, 0.92, 1.05, mp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  galleyCounter.position.set(2.35, 0.88, -1.55);
  furnGroup.add(galleyCounter);

  for (const dx of [1.25, 2.35, 3.45]) {
    const doorPanel = createBeveledKonohaBlockMesh(0.95, 0.68, 0.08, mp.steelDark, kp, {
      bevel: 0.015,
      subtleEdges: true,
    });
    doorPanel.position.set(dx, 0.88, -1.02);
    furnGroup.add(doorPanel);
  }

  const counterSlab = createBeveledKonohaBlockMesh(4.02, 0.1, 1.15, mp.stonePath, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  counterSlab.position.set(2.35, 1.38, -1.55);
  furnGroup.add(counterSlab);

  for (const [cx, mat] of [
    [1.15, mp.indigoRoof],
    [2.35, mp.plumRoof],
    [3.55, mp.norenTeal],
  ] as const) {
    const saltCrock = buildSculptedVaseOrUrn(palettes, mat, mp.steelTrim, 0.95);
    saltCrock.position.set(cx, 1.43, -1.55);
    furnGroup.add(saltCrock);
  }

  // Overhead Smoked-Fish & Kelp Curing Rack attached to Rear Wall
  const smokeBeam = createBeveledKonohaBlockMesh(3.6, 0.18, 0.28, mp.steelDark, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  smokeBeam.position.set(2.35, 3.35, -2.18);
  furnGroup.add(smokeBeam);

  for (const fx of [1.25, 2.35, 3.45]) {
    const curedFish = createBeveledKonohaDrumMesh(0.07, 0.18, 0.65, mp.plumRoof, kp, {
      radialSegments: 10,
      subtleEdges: true,
    });
    curedFish.position.set(fx, 2.98, -2.18);
    furnGroup.add(curedFish);
  }

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: mp.woodTimber,
      frameMat: mp.steelDark,
      accentMat: mp.norenTeal,
      glowMat: mp.lanternGlow,
      matColor: mp.indigoRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: emberStones,
  };
}

/**
 * 9. KIRIGAKURE SHIP-TIMBER BUNK, BLADE STAND & GALLEY KITCHEN PROP PACK (2x1 · H 3.85m)
 */
function buildInteriorKiriCoastalBeddingAndGalleyPropKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const mp = palettes.kiri;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_Interior_10_Coastal_Bedding_And_Galley_Prop_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildDomesticPropPackPlinth(palettes, mp.karstRock, mp.woodTimber));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Kiri_Household_Domestic_Modules';

  // Module 1: Double-Tier Ship-Carpentry Cedar Bunk Bed with Iron Ladder (H 3.85m top)
  for (const [px, pz] of [
    [-4.75, -2.15],
    [-2.15, -2.15],
    [-4.75, -0.75],
    [-2.15, -0.75],
  ] as const) {
    const bunkPost = createBeveledKonohaBlockMesh(0.22, 3.35, 0.22, mp.steelDark, kp, {
      bevel: 0.02,
      subtleEdges: true,
    });
    bunkPost.position.set(px, 0.42 + 1.675, pz);
    kitGroup.add(bunkPost);
  }

  const bunkCanopy = createBeveledKonohaBlockMesh(2.86, 0.16, 1.64, mp.indigoRoof, kp, {
    bevel: 0.025,
    subtleEdges: true,
  });
  bunkCanopy.position.set(-3.45, 3.77, -1.45);
  kitGroup.add(bunkCanopy);

  for (const by of [0.95, 2.25]) {
    const bunkDeck = createBeveledKonohaBlockMesh(2.65, 0.22, 1.42, mp.woodTimber, kp, {
      bevel: 0.025,
      subtleEdges: true,
    });
    bunkDeck.position.set(-3.45, by, -1.45);
    kitGroup.add(bunkDeck);

    const bunkQuilt = createBeveledKonohaBlockMesh(2.35, 0.14, 1.22, mp.norenTeal, kp, {
      bevel: 0.03,
      subtleEdges: true,
    });
    bunkQuilt.position.set(-3.45, by + 0.16, -1.45);
    kitGroup.add(bunkQuilt);

    const bunkBolster = createBeveledKonohaDrumMesh(0.11, 0.11, 0.96, PAPER_CREAM_MAT, kp, {
      radialSegments: 10,
      subtleEdges: true,
    });
    bunkBolster.position.set(-4.25, by + 0.28, -1.45);
    bunkBolster.rotation.x = Math.PI * 0.5;
    kitGroup.add(bunkBolster);
  }

  // Iron Bunk Access Ladder Rail on Right Side
  const ladderRail = createBeveledKonohaBlockMesh(0.14, 2.45, 0.52, mp.steelTrim, kp, {
    bevel: 0.018,
    subtleEdges: true,
  });
  ladderRail.position.set(-2.05, 1.65, -1.15);
  kitGroup.add(ladderRail);

  // Module 2: Heirloom Mist Blade & Hunter-Nin Mask Locker
  const bladeLocker = buildVillageScrollShelf(
    palettes,
    2.2,
    2.8,
    0.7,
    mp.steelDark,
    mp.norenTeal,
    [mp.indigoRoof, mp.plumRoof, PAPER_CREAM_MAT],
  );
  bladeLocker.position.set(0.15, 0.42, -1.55);
  kitGroup.add(bladeLocker);

  // Module 3: Rain-Cloak & Boot Drying Rack with Stone Drainage Tray
  const dripTray = createBeveledKonohaBlockMesh(1.95, 0.18, 0.88, mp.karstRock, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  dripTray.position.set(3.25, 0.51, -1.55);
  kitGroup.add(dripTray);

  const rackFrame = createBeveledKonohaBlockMesh(1.75, 2.15, 0.24, mp.woodTimber, kp, {
    bevel: 0.022,
    subtleEdges: true,
  });
  rackFrame.position.set(3.25, 1.65, -1.55);
  kitGroup.add(rackFrame);

  // Module 4: Sculpted Open-Frame Galley Salt-Curing Table + Ceramic Crocks (Foreground)
  const galleyTable = buildSculptedOpenFrameTableOrDesk(
    palettes,
    2.85,
    0.84,
    1.05,
    mp.woodTimber,
    mp.steelDark,
    false,
  );
  galleyTable.position.set(-2.35, 0.41, 0.95);
  kitGroup.add(galleyTable);

  for (const cx of [-3.15, -2.35, -1.55]) {
    const crock = buildSculptedVaseOrUrn(palettes, mp.plumRoof, mp.norenTeal, 0.88);
    crock.position.set(cx, 1.26, 0.95);
    kitGroup.add(crock);
  }

  // Module 5: Charcoal Dehumidifier Brazier & Netted Glass-Float Standing Lamp
  const brazier = createBeveledKonohaDrumMesh(0.48, 0.56, 0.65, mp.steelDark, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  brazier.position.set(1.15, 0.74, 0.95);
  kitGroup.add(brazier);

  const brazierFire = createBeveledKonohaDrumMesh(0.34, 0.34, 0.14, EMBER_HEARTH_GLOW, kp, {
    radialSegments: 12,
    noEdges: true,
  });
  brazierFire.position.set(1.15, 1.09, 0.95);
  kitGroup.add(brazierFire);

  const lampPost = createBeveledKonohaDrumMesh(0.18, 0.26, 1.05, mp.woodTimber, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  lampPost.position.set(3.45, 0.94, 0.95);
  kitGroup.add(lampPost);

  const lampCollar = createBeveledKonohaDrumMesh(0.24, 0.2, 0.14, mp.steelDark, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  lampCollar.position.set(3.45, 1.44, 0.95);
  kitGroup.add(lampCollar);

  const floatOrb = makeKonohaMesh(new THREE.SphereGeometry(0.28, 14, 12), mp.lanternGlow, kp, {
    subtleEdges: true,
  });
  floatOrb.position.set(3.45, 1.68, 0.95);
  kitGroup.add(floatOrb);

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [brazierFire, floatOrb],
  };
}

/* ============================================================================
 * D. HIDDEN CLOUD (KUMOGAKURE) RESIDENTIAL EXPANSION (3 PIECES)
 * ========================================================================== */

/**
 * 10. KUMOGAKURE SHINOBI MASTER BEDROOM, ENKA MUSIC & KENJUTSU DEN (2x2 · H 5.1m)
 */
function buildInteriorKumoJinchurikiEnkaStudioAndBedroom(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const cp = palettes.kumo;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_Interior_08_Master_Bedroom_And_Enka_Studio';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: cp.alpineRockDark,
    floorMat: cp.woodTimber,
    wallMat: cp.steelHull,
    wainscotMat: cp.steelDark,
    pillarMat: cp.steelDark,
    crownMat: cp.raikageGold,
    accentMat: cp.crimsonLeather,
    bracketMat: cp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Enka_Studio_And_Bedroom_Furnishings';

  // Left-Rear Alpine Steel-and-Timber Master Platform Bed with Gold Headboard, Cerulean Quilt & Bolsters
  const bedBase = createBeveledKonohaBlockMesh(3.6, 0.46, 2.95, cp.steelDark, kp, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  bedBase.position.set(-2.55, 0.65, -2.85);
  furnGroup.add(bedBase);

  const headboard = createBeveledKonohaBlockMesh(3.6, 1.65, 0.28, cp.raikageGold, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  headboard.position.set(-2.55, 1.48, -4.22);
  furnGroup.add(headboard);

  const headboardInlay = createBeveledKonohaBlockMesh(2.95, 1.15, 0.1, cp.crimsonLeather, kp, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  headboardInlay.position.set(-2.55, 1.52, -4.08);
  furnGroup.add(headboardInlay);

  const bedMattress = createBeveledKonohaBlockMesh(3.2, 0.22, 2.55, cp.ceruleanCarpet, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  bedMattress.position.set(-2.55, 0.96, -2.75);
  furnGroup.add(bedMattress);

  const crimsonThrow = createBeveledKonohaBlockMesh(3.15, 0.12, 1.05, cp.crimsonLeather, kp, {
    bevel: 0.025,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  crimsonThrow.position.set(-2.55, 1.08, -1.95);
  furnGroup.add(crimsonThrow);

  for (const px of [-3.25, -1.85]) {
    const bolster = createBeveledKonohaDrumMesh(0.14, 0.14, 0.92, PAPER_CREAM_MAT, kp, {
      radialSegments: 12,
      subtleEdges: true,
    });
    bolster.rotation.z = Math.PI * 0.5;
    bolster.position.set(px, 1.16, -3.65);
    furnGroup.add(bolster);
  }

  // Right-Rear Killer-B-Inspired 7-Blade Kenjutsu Weapon Rack & Lightning Scroll Locker
  const kenjutsuRack = buildVillageScrollShelf(
    palettes,
    2.8,
    2.9,
    0.72,
    cp.steelDark,
    cp.raikageGold,
    [cp.crimsonLeather, cp.raikageGold, cp.ceruleanCarpet],
  );
  kenjutsuRack.position.set(2.35, 0.42, -4.65);
  furnGroup.add(kenjutsuRack);

  // Front-Left Acoustic Taiko Drum on Timber Stand & Enka Rhyme-Writing Lectern
  const drumDais = createBeveledKonohaDrumMesh(1.45, 1.55, 0.18, cp.crimsonLeather, kp, {
    radialSegments: 20,
    subtleEdges: true,
  });
  drumDais.position.set(-2.35, 0.51, 2.15);
  furnGroup.add(drumDais);

  const taikoStand = createBeveledKonohaBlockMesh(0.95, 0.62, 0.72, cp.woodTimber, kp, {
    bevel: 0.024,
    subtleEdges: true,
  });
  taikoStand.position.set(-2.85, 0.88, 2.15);
  furnGroup.add(taikoStand);

  const taikoDrum = createBeveledKonohaDrumMesh(0.48, 0.48, 0.88, cp.crimsonLeather, kp, {
    radialSegments: 18,
    subtleEdges: true,
  });
  taikoDrum.rotation.z = Math.PI * 0.5;
  taikoDrum.position.set(-2.85, 1.42, 2.15);
  furnGroup.add(taikoDrum);

  const taikoSkin = createBeveledKonohaDrumMesh(0.49, 0.49, 0.94, PAPER_CREAM_MAT, kp, {
    radialSegments: 18,
    subtleEdges: true,
  });
  taikoSkin.rotation.z = Math.PI * 0.5;
  taikoSkin.position.set(-2.85, 1.42, 2.15);
  furnGroup.add(taikoSkin);

  const rhymeLectern = createBeveledKonohaBlockMesh(0.75, 1.15, 0.55, cp.raikageGold, kp, {
    bevel: 0.022,
    subtleEdges: true,
  });
  rhymeLectern.position.set(-1.55, 1.12, 2.15);
  furnGroup.add(rhymeLectern);

  // Front-Right High-Altitude Copper Herbal-Tea Samovar Counter & Bar Stool (Sculpted Open-Frame Bar)
  const teaBar = buildSculptedOpenFrameTableOrDesk(
    palettes,
    2.85,
    0.92,
    0.96,
    cp.steelDark,
    cp.raikageGold,
    true,
  );
  teaBar.position.set(2.45, 0.42, 2.05);
  furnGroup.add(teaBar);

  const samovarUrn = buildSculptedVaseOrUrn(palettes, cp.raikageGold, cp.steelTrim, 1.15);
  samovarUrn.position.set(2.45, 1.34, 2.05);
  furnGroup.add(samovarUrn);

  const beaconLamp = createBeveledKonohaDrumMesh(0.28, 0.34, 0.55, cp.beaconGlow, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  beaconLamp.position.set(3.45, 1.58, 2.05);
  furnGroup.add(beaconLamp);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: cp.steelDark,
      frameMat: cp.raikageGold,
      accentMat: cp.ceruleanCarpet,
      glowMat: cp.beaconGlow,
      matColor: cp.crimsonLeather,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [beaconLamp],
  };
}

/**
 * 11. KUMOGAKURE ALPINE CEDAR SAUNA & MOUNTAIN HOT-SPRING BATH (2x1 · H 4.4m)
 */
function buildInteriorKumoMountainHotSpringAndSaunaRoom(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const cp = palettes.kumo;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_Interior_09_Alpine_Sauna_And_Hot_Spring_Bath';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: cp.alpineRockDark,
    floorMat: cp.woodTimber,
    wallMat: cp.steelHull,
    wainscotMat: cp.woodTimber,
    pillarMat: cp.steelDark,
    crownMat: cp.raikageGold,
    accentMat: cp.ceruleanCarpet,
    bracketMat: cp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Alpine_Sauna_And_Bath_Furnishings';

  // Left Zone: Two-Tier Alpine Cedar Sauna Benches + Slatted Backrest, Volcanic Rock Stove & Cedar Bucket
  const lowerSaunaBench = createBeveledKonohaBlockMesh(3.4, 0.45, 1.65, cp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  lowerSaunaBench.position.set(-2.95, 0.64, -1.15);
  furnGroup.add(lowerSaunaBench);

  const upperSaunaBench = createBeveledKonohaBlockMesh(3.4, 0.45, 0.92, cp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  upperSaunaBench.position.set(-2.95, 1.08, -1.52);
  furnGroup.add(upperSaunaBench);

  const saunaBackrest = createBeveledKonohaBlockMesh(3.3, 0.65, 0.16, cp.raikageGold, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  saunaBackrest.position.set(-2.95, 1.62, -1.92);
  furnGroup.add(saunaBackrest);

  const cedarWaterBucket = createBeveledKonohaDrumMesh(0.24, 0.2, 0.34, cp.woodTimber, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  cedarWaterBucket.position.set(-1.65, 1.02, -0.68);
  furnGroup.add(cedarWaterBucket);

  const saunaStove = createBeveledKonohaDrumMesh(0.48, 0.54, 1.05, cp.steelDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  saunaStove.position.set(-0.65, 0.94, -1.35);
  furnGroup.add(saunaStove);

  const stoveRocks = createBeveledKonohaDrumMesh(0.38, 0.42, 0.24, EMBER_HEARTH_GLOW, kp, {
    radialSegments: 14,
    noEdges: true,
  });
  stoveRocks.position.set(-0.65, 1.54, -1.35);
  furnGroup.add(stoveRocks);

  // Right Zone: Sculpted Chiseled Granite Mountain Hot-Spring Soaking Pool with Brass Thunder Spout
  const granitePool = buildSculptedSoakingTubOrPool(
    palettes,
    3.65,
    0.66,
    2.45,
    cp.alpineRockDark,
    cp.woodTimber,
    cp.raikageGold,
    kp.riverWater,
  );
  granitePool.position.set(2.45, 0.41, -0.35);
  furnGroup.add(granitePool);

  const brassSpout = createBeveledKonohaBlockMesh(0.52, 0.45, 0.85, cp.raikageGold, kp, {
    bevel: 0.022,
    subtleEdges: true,
  });
  brassSpout.position.set(2.45, 1.52, -1.85);
  furnGroup.add(brassSpout);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: cp.steelDark,
      frameMat: cp.raikageGold,
      accentMat: cp.crimsonLeather,
      glowMat: cp.beaconGlow,
      matColor: cp.ceruleanCarpet,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [stoveRocks],
  };
}

/**
 * 12. KUMOGAKURE ALPINE BED, KENJUTSU LOCKER, SAUNA STOVE & GYM PROP PACK (2x1 · H 3.85m)
 */
function buildInteriorKumoAlpineBunkAndGymFurnishingsKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const cp = palettes.kumo;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_Interior_10_Alpine_Bunk_And_Gym_Prop_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildDomesticPropPackPlinth(palettes, cp.alpineRockDark, cp.woodTimber));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Kumo_Household_Domestic_Modules';

  // Module 1: Tall Multi-Sword Kenjutsu & Lightning-Scroll Armory Locker (H 3.85m top)
  const lockerBody = createBeveledKonohaBlockMesh(2.55, 3.3, 0.86, cp.steelDark, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  lockerBody.position.set(-3.75, 0.42 + 1.65, -1.65);
  kitGroup.add(lockerBody);

  const lockerCrown = createBeveledKonohaBlockMesh(2.74, 0.16, 1.02, cp.raikageGold, kp, {
    bevel: 0.024,
    subtleEdges: true,
  });
  lockerCrown.position.set(-3.75, 3.77, -1.65);
  kitGroup.add(lockerCrown);

  for (const sy of [1.2, 2.0, 2.8]) {
    const swordBar = createBeveledKonohaBlockMesh(2.1, 0.14, 0.94, cp.raikageGold, kp, {
      bevel: 0.015,
      noEdges: true,
    });
    swordBar.position.set(-3.75, sy, -1.65);
    kitGroup.add(swordBar);
  }

  // Module 2: Alpine Timber-and-Steel Bed with Gold Headboard, Cerulean Quilt & Bolsters
  const bedFrame = createBeveledKonohaBlockMesh(2.45, 0.42, 1.85, cp.steelDark, kp, {
    bevel: 0.028,
    subtleEdges: true,
  });
  bedFrame.position.set(-0.35, 0.63, -1.15);
  kitGroup.add(bedFrame);

  const headboard = createBeveledKonohaBlockMesh(2.45, 1.55, 0.24, cp.raikageGold, kp, {
    bevel: 0.024,
    subtleEdges: true,
  });
  headboard.position.set(-0.35, 1.35, -2.02);
  kitGroup.add(headboard);

  const quilt = createBeveledKonohaBlockMesh(2.2, 0.18, 1.55, cp.ceruleanCarpet, kp, {
    bevel: 0.035,
    subtleEdges: true,
  });
  quilt.position.set(-0.35, 0.9, -1.05);
  kitGroup.add(quilt);

  for (const px of [-0.85, 0.15]) {
    const bolster = createBeveledKonohaDrumMesh(0.12, 0.12, 0.72, PAPER_CREAM_MAT, kp, {
      radialSegments: 10,
      subtleEdges: true,
    });
    bolster.rotation.z = Math.PI * 0.5;
    bolster.position.set(px, 1.06, -1.62);
    kitGroup.add(bolster);
  }

  // Module 3: Alpine Sauna Stove with Volcanic Ember Rocks & Cedar Bucket
  const stove = createBeveledKonohaDrumMesh(0.52, 0.58, 1.15, cp.steelDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  stove.position.set(2.35, 0.98, -1.55);
  kitGroup.add(stove);

  const embers = createBeveledKonohaDrumMesh(0.4, 0.42, 0.22, EMBER_HEARTH_GLOW, kp, {
    radialSegments: 14,
    noEdges: true,
  });
  embers.position.set(2.35, 1.62, -1.55);
  kitGroup.add(embers);

  // Module 4: Taiko Drum + Heavy Iron Barbell Home-Gym Rack + Beacon Floor Lamp (Foreground)
  const taiko = createBeveledKonohaDrumMesh(0.46, 0.46, 0.85, cp.crimsonLeather, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  taiko.rotation.z = Math.PI * 0.5;
  taiko.position.set(-3.45, 0.92, 0.95);
  kitGroup.add(taiko);

  const taikoHeads = createBeveledKonohaDrumMesh(0.47, 0.47, 0.9, PAPER_CREAM_MAT, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  taikoHeads.rotation.z = Math.PI * 0.5;
  taikoHeads.position.set(-3.45, 0.92, 0.95);
  kitGroup.add(taikoHeads);

  const taikoBase = createBeveledKonohaBlockMesh(0.92, 0.48, 0.68, cp.woodTimber, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  taikoBase.position.set(-3.45, 0.65, 0.95);
  kitGroup.add(taikoBase);

  const gymMat = createBeveledKonohaBlockMesh(2.6, 0.06, 1.25, cp.ceruleanCarpet, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  gymMat.position.set(0.35, 0.45, 0.95);
  kitGroup.add(gymMat);

  const barbellBar = createBeveledKonohaDrumMesh(0.05, 0.05, 2.1, cp.steelTrim, kp, {
    radialSegments: 10,
    noEdges: true,
  });
  barbellBar.rotation.z = Math.PI * 0.5;
  barbellBar.position.set(0.35, 0.78, 0.95);
  kitGroup.add(barbellBar);

  for (const wx of [-0.75, -0.58, 0.58, 0.75]) {
    const plate = createBeveledKonohaDrumMesh(0.34, 0.34, 0.1, cp.steelDark, kp, {
      radialSegments: 14,
      subtleEdges: true,
    });
    plate.rotation.z = Math.PI * 0.5;
    plate.position.set(0.35 + wx, 0.78, 0.95);
    kitGroup.add(plate);
  }

  const lampStand = createBeveledKonohaDrumMesh(0.24, 0.34, 1.05, cp.raikageGold, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  lampStand.position.set(3.65, 0.94, 0.95);
  kitGroup.add(lampStand);

  const lampBeacon = createBeveledKonohaDrumMesh(0.26, 0.26, 0.48, cp.beaconGlow, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  lampBeacon.position.set(3.65, 1.66, 0.95);
  kitGroup.add(lampBeacon);

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [embers, lampBeacon],
  };
}

/* ============================================================================
 * E. HIDDEN STONE (IWAGAKURE) RESIDENTIAL EXPANSION (3 PIECES)
 * ========================================================================== */

/**
 * 13. IWAGAKURE CARVED-STONE MASTER BEDCHAMBER & CLAY SCULPTURE STUDIO (2x2 · H 5.1m)
 */
function buildInteriorIwaCrystalGeodeMasterBedchamber(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const ip = palettes.iwa;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_Interior_08_Master_Bedchamber_And_Clay_Studio';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: ip.canyonCrag,
    floorMat: ip.cobblePlaza,
    wallMat: ip.strataStone,
    wainscotMat: ip.stoneDark,
    pillarMat: ip.canyonCrag,
    crownMat: ip.terracottaRoof,
    accentMat: ip.crimsonTrim,
    bracketMat: ip.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Master_Bedchamber_And_Studio_Furnishings';

  // Left-Rear Monolithic Carved-Stone Canopy Bed Alcove with Terracotta Arch, Headboard & Crimson Quilt
  const stoneBedBase = createBeveledKonohaBlockMesh(3.75, 0.52, 3.05, ip.canyonCrag, kp, {
    bevel: 0.035,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  stoneBedBase.position.set(-2.55, 0.68, -2.85);
  furnGroup.add(stoneBedBase);

  const stoneHeadboard = createBeveledKonohaBlockMesh(3.45, 1.38, 0.26, ip.terracottaRoof, kp, {
    bevel: 0.026,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  stoneHeadboard.position.set(-2.55, 1.44, -4.22);
  furnGroup.add(stoneHeadboard);

  const crimsonQuilt = createBeveledKonohaBlockMesh(3.25, 0.22, 2.55, ip.crimsonTrim, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  crimsonQuilt.position.set(-2.55, 1.02, -2.85);
  furnGroup.add(crimsonQuilt);

  for (const px of [-3.25, -1.85]) {
    const bolster = createBeveledKonohaDrumMesh(0.14, 0.14, 0.92, PAPER_CREAM_MAT, kp, {
      radialSegments: 12,
      subtleEdges: true,
    });
    bolster.rotation.z = Math.PI * 0.5;
    bolster.position.set(px, 1.2, -3.72);
    furnGroup.add(bolster);
  }

  for (const [px, pz] of [
    [-4.15, -4.15],
    [-0.95, -4.15],
    [-4.15, -1.55],
    [-0.95, -1.55],
  ] as const) {
    const stonePillar = createBeveledKonohaBlockMesh(0.28, 2.45, 0.28, ip.stoneDark, kp, {
      bevel: 0.024,
      subtleEdges: true,
    });
    stonePillar.position.set(px, 1.95, pz);
    furnGroup.add(stonePillar);
  }

  const stoneCanopy = createBeveledKonohaBlockMesh(3.68, 0.28, 2.95, ip.terracottaRoof, kp, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  stoneCanopy.position.set(-2.55, 3.22, -2.85);
  furnGroup.add(stoneCanopy);

  // Right-Rear Potter's Kick-Wheel & Clay Sculpture Studio Workbench (Sculpted Open-Frame Workbench)
  const clayBench = buildSculptedOpenFrameTableOrDesk(
    palettes,
    3.6,
    0.88,
    1.15,
    ip.canyonCrag,
    ip.terracottaRoof,
    false,
  );
  clayBench.position.set(2.35, 0.42, -3.95);
  furnGroup.add(clayBench);

  const pottersWheelBase = createBeveledKonohaDrumMesh(0.55, 0.62, 0.72, ip.stoneDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  pottersWheelBase.position.set(1.85, 0.78, -2.15);
  furnGroup.add(pottersWheelBase);

  const wheelPlate = createBeveledKonohaDrumMesh(0.42, 0.42, 0.12, ip.terracottaRoof, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  wheelPlate.position.set(1.85, 1.18, -2.15);
  furnGroup.add(wheelPlate);

  const clayVaseOnWheel = buildSculptedVaseOrUrn(palettes, ip.beehiveStone, ip.terracottaRoof, 0.95);
  clayVaseOnWheel.position.set(1.85, 1.24, -2.15);
  furnGroup.add(clayVaseOnWheel);

  // Front-Left Sunken Heated-Stone Footbath (Ashiyu) with Sculpted Coping & Step
  const footbath = buildSculptedSoakingTubOrPool(
    palettes,
    2.65,
    0.48,
    1.95,
    ip.stoneDark,
    ip.terracottaRoof,
    ip.canyonCrag,
    kp.riverWater,
  );
  footbath.position.set(-2.45, 0.42, 2.25);
  furnGroup.add(footbath);

  // Front-Right Glowing Multi-Spire Cyan Quartz Geode Cluster on Carved Stone Pedestal
  const geodeCluster = buildSculptedCrystalGeodeCluster(
    palettes,
    ip.canyonCrag,
    ip.terracottaRoof,
    CYAN_CRYSTAL_GLOW,
  );
  geodeCluster.group.position.set(2.85, 0.42, 2.15);
  furnGroup.add(geodeCluster.group);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: ip.canyonCrag,
      frameMat: ip.terracottaRoof,
      accentMat: ip.crimsonTrim,
      glowMat: ip.lanternGlow,
      matColor: ip.beehiveStone,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [geodeCluster.mainCrystal],
  };
}

/**
 * 14. IWAGAKURE GEOTHERMAL ROCK BATH & TERRACOTTA ROOT-CELLAR PANTRY (2x1 · H 4.4m)
 */
function buildInteriorIwaGeothermalStoneBathAndKilnPantry(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const ip = palettes.iwa;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_Interior_09_Geothermal_Bath_And_Root_Cellar';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: ip.canyonCrag,
    floorMat: ip.cobblePlaza,
    wallMat: ip.strataStone,
    wainscotMat: ip.stoneDark,
    pillarMat: ip.canyonCrag,
    crownMat: ip.terracottaRoof,
    accentMat: ip.crimsonTrim,
    bracketMat: ip.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Geothermal_Bath_And_Pantry_Furnishings';

  // Left Zone: Sculpted Chiseled Monolithic Granite Geothermal Soaking Pool with Glowing Magma Vein Grate
  const geoPool = buildSculptedSoakingTubOrPool(
    palettes,
    3.65,
    0.66,
    2.45,
    ip.canyonCrag,
    ip.terracottaRoof,
    ip.stoneDark,
    kp.riverWater,
  );
  geoPool.position.set(-2.65, 0.41, -0.45);
  furnGroup.add(geoPool);

  const magmaGrate = createBeveledKonohaDrumMesh(0.46, 0.54, 0.36, EMBER_HEARTH_GLOW, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  magmaGrate.position.set(-2.65, 1.24, -1.85);
  furnGroup.add(magmaGrate);

  // Right Zone: Carved-Stone Root-Cellar Pantry Shelf + Rotary Stone Grain Quern Mill with Turning Handle
  const pantryShelf = buildVillageScrollShelf(
    palettes,
    2.6,
    2.8,
    0.72,
    ip.canyonCrag,
    ip.terracottaRoof,
    [ip.terracottaRoof, ip.beehiveStone, ip.crimsonTrim],
  );
  pantryShelf.position.set(2.85, 0.42, -1.75);
  furnGroup.add(pantryShelf);

  const quernBase = createBeveledKonohaDrumMesh(0.58, 0.66, 0.64, ip.stoneDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  quernBase.position.set(0.85, 0.74, 0.65);
  furnGroup.add(quernBase);

  const quernTop = createBeveledKonohaDrumMesh(0.48, 0.48, 0.24, ip.beehiveStone, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  quernTop.position.set(0.85, 1.16, 0.65);
  furnGroup.add(quernTop);

  const quernHandle = createBeveledKonohaDrumMesh(0.06, 0.06, 0.42, ip.terracottaRoof, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  quernHandle.position.set(1.18, 1.44, 0.65);
  furnGroup.add(quernHandle);

  for (const [ax, sc] of [
    [2.35, 1.25],
    [3.55, 1.05],
  ] as const) {
    const grainJar = buildSculptedVaseOrUrn(palettes, ip.terracottaRoof, ip.beehiveStone, sc);
    grainJar.position.set(ax, 0.43, 0.85);
    furnGroup.add(grainJar);
  }

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: ip.canyonCrag,
      frameMat: ip.terracottaRoof,
      accentMat: ip.beehiveStone,
      glowMat: ip.lanternGlow,
      matColor: ip.crimsonTrim,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [magmaGrate],
  };
}

/**
 * 15. IWAGAKURE CARVED-STONE BED, POTTER'S WHEEL & GEODE LAMP PROP PACK (2x1 · H 3.85m)
 */
function buildInteriorIwaMonolithBeddingAndPotteryPropKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const ip = palettes.iwa;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_Interior_10_Monolith_Bedding_And_Pottery_Prop_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildDomesticPropPackPlinth(palettes, ip.canyonCrag, ip.cobblePlaza));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Iwa_Household_Domestic_Modules';

  // Module 1: Tall Tiered Terracotta Amphora & Earth-Scroll Pantry Rack (H 3.85m top)
  const pantryBody = createBeveledKonohaBlockMesh(2.65, 3.3, 0.88, ip.canyonCrag, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  pantryBody.position.set(-3.75, 0.42 + 1.65, -1.65);
  kitGroup.add(pantryBody);

  const pantryCrown = createBeveledKonohaBlockMesh(2.85, 0.16, 1.04, ip.terracottaRoof, kp, {
    bevel: 0.025,
    subtleEdges: true,
  });
  pantryCrown.position.set(-3.75, 3.77, -1.65);
  kitGroup.add(pantryCrown);

  for (const sy of [1.2, 2.0, 2.8]) {
    const shelf = createBeveledKonohaBlockMesh(2.2, 0.14, 0.94, ip.terracottaRoof, kp, {
      bevel: 0.015,
      noEdges: true,
    });
    shelf.position.set(-3.75, sy, -1.65);
    kitGroup.add(shelf);
  }

  // Module 2: Chiseled Granite Platform Bed with Crimson Quilt & Stone Headboard
  const stoneBed = createBeveledKonohaBlockMesh(2.5, 0.46, 1.85, ip.canyonCrag, kp, {
    bevel: 0.03,
    subtleEdges: true,
  });
  stoneBed.position.set(-0.25, 0.65, -1.15);
  kitGroup.add(stoneBed);

  const stoneHeadboard = createBeveledKonohaBlockMesh(2.5, 1.55, 0.28, ip.terracottaRoof, kp, {
    bevel: 0.026,
    subtleEdges: true,
  });
  stoneHeadboard.position.set(-0.25, 1.38, -2.02);
  kitGroup.add(stoneHeadboard);

  const bedQuilt = createBeveledKonohaBlockMesh(2.2, 0.18, 1.55, ip.crimsonTrim, kp, {
    bevel: 0.035,
    subtleEdges: true,
  });
  bedQuilt.position.set(-0.25, 0.94, -1.05);
  kitGroup.add(bedQuilt);

  for (const px of [-0.75, 0.25]) {
    const stonePillow = createBeveledKonohaBlockMesh(0.72, 0.14, 0.42, PAPER_CREAM_MAT, kp, {
      bevel: 0.03,
      cornerRadius: 0.08,
      noEdges: true,
    });
    stonePillow.position.set(px, 1.08, -1.55);
    kitGroup.add(stonePillow);
  }

  // Module 3: Potter's Kick-Wheel & Clay Vase Workbench + Twin Fired Amphoras
  const wheelPed = createBeveledKonohaDrumMesh(0.54, 0.64, 0.72, ip.stoneDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  wheelPed.position.set(2.55, 0.78, -1.45);
  kitGroup.add(wheelPed);

  const clayPot = buildSculptedVaseOrUrn(palettes, ip.terracottaRoof, ip.beehiveStone, 1.15);
  clayPot.position.set(2.55, 1.14, -1.45);
  kitGroup.add(clayPot);

  for (const [ax, sc] of [
    [3.65, 1.15],
    [4.45, 0.95],
  ] as const) {
    const firedUrn = buildSculptedVaseOrUrn(palettes, ip.beehiveStone, ip.crimsonTrim, sc);
    firedUrn.position.set(ax, 0.42, -1.45);
    kitGroup.add(firedUrn);
  }

  // Module 4: Rotary Stone Quern Mill + Sculpted Open-Frame Basalt Table Tea Set + Multi-Spire Geode Cluster (Foreground)
  const quern = createBeveledKonohaDrumMesh(0.55, 0.62, 0.65, ip.stoneDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  quern.position.set(-3.35, 0.74, 0.95);
  kitGroup.add(quern);

  const quernTopStone = createBeveledKonohaDrumMesh(0.46, 0.46, 0.22, ip.beehiveStone, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  quernTopStone.position.set(-3.35, 1.16, 0.95);
  kitGroup.add(quernTopStone);

  const basaltTable = buildSculptedOpenFrameTableOrDesk(
    palettes,
    1.95,
    0.58,
    1.05,
    ip.canyonCrag,
    ip.terracottaRoof,
    false,
  );
  basaltTable.position.set(0.15, 0.41, 0.95);
  kitGroup.add(basaltTable);

  const tableUrn = buildSculptedVaseOrUrn(palettes, ip.terracottaRoof, ip.crimsonTrim, 0.82);
  tableUrn.position.set(0.15, 0.99, 0.95);
  kitGroup.add(tableUrn);

  const geodeCluster = buildSculptedCrystalGeodeCluster(
    palettes,
    ip.canyonCrag,
    ip.terracottaRoof,
    CYAN_CRYSTAL_GLOW,
  );
  geodeCluster.group.position.set(3.45, 0.41, 0.95);
  kitGroup.add(geodeCluster.group);

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [geodeCluster.mainCrystal],
  };
}

/* ============================================================================
 * PUBLIC DISPATCHER FOR ALL 15 EXPANDED FIVE-VILLAGE RESIDENTIAL HOME PIECES
 * ========================================================================== */

export function buildShinobiResidentialExpansionPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    // Hidden Leaf (Konohagakure) Residential Expansion (3)
    case 'interiorKonohaUchihaCompoundLivingQuarters':
      return buildInteriorKonohaUchihaCompoundLivingQuarters(palettes);
    case 'interiorKonohaPrivateBathhouseAndWashroom':
      return buildInteriorKonohaPrivateBathhouseAndWashroom(palettes);
    case 'interiorKonohaHouseholdAppliancesAndBeddingKit':
      return buildInteriorKonohaHouseholdAppliancesAndBeddingKit(palettes);

    // Hidden Sand (Sunagakure) Residential Expansion (3)
    case 'interiorSunaKazekageFamilyBedchamber':
      return buildInteriorSunaKazekageFamilyBedchamber(palettes);
    case 'interiorSunaSubterraneanCoolCisternAndBath':
      return buildInteriorSunaSubterraneanCoolCisternAndBath(palettes);
    case 'interiorSunaDesertHouseholdLoomAndBeddingKit':
      return buildInteriorSunaDesertHouseholdLoomAndBeddingKit(palettes);

    // Hidden Mist (Kirigakure) Residential Expansion (3)
    case 'interiorKiriSevenSwordsmenNobleQuarters':
      return buildInteriorKiriSevenSwordsmenNobleQuarters(palettes);
    case 'interiorKiriSteamBathAndSaltCuringKitchen':
      return buildInteriorKiriSteamBathAndSaltCuringKitchen(palettes);
    case 'interiorKiriCoastalBeddingAndGalleyPropKit':
      return buildInteriorKiriCoastalBeddingAndGalleyPropKit(palettes);

    // Hidden Cloud (Kumogakure) Residential Expansion (3)
    case 'interiorKumoJinchurikiEnkaStudioAndBedroom':
      return buildInteriorKumoJinchurikiEnkaStudioAndBedroom(palettes);
    case 'interiorKumoMountainHotSpringAndSaunaRoom':
      return buildInteriorKumoMountainHotSpringAndSaunaRoom(palettes);
    case 'interiorKumoAlpineBunkAndGymFurnishingsKit':
      return buildInteriorKumoAlpineBunkAndGymFurnishingsKit(palettes);

    // Hidden Stone (Iwagakure) Residential Expansion (3)
    case 'interiorIwaCrystalGeodeMasterBedchamber':
      return buildInteriorIwaCrystalGeodeMasterBedchamber(palettes);
    case 'interiorIwaGeothermalStoneBathAndKilnPantry':
      return buildInteriorIwaGeothermalStoneBathAndKilnPantry(palettes);
    case 'interiorIwaMonolithBeddingAndPotteryPropKit':
      return buildInteriorIwaMonolithBeddingAndPotteryPropKit(palettes);

    default:
      return null;
  }
}
