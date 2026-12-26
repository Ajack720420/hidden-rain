import * as THREE from 'three';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { KiriMaterialPalette } from './kiriMaterials';
import {
  addKiriHorizontalBands,
  createBeveledKiriBlockMesh,
  createBeveledKiriDrumMesh,
  createCurvedKiriGableRoof,
  createKarstPeakMesh,
  createKiriBanner,
  createKiriDomeRoof,
  createKiriLantern,
  createKiriPillarColumn,
  createKiriStraightRailing,
  createMistyPine,
  createMossRooftopCrown,
  createWaterCrestMedallion,
  makeKiriMesh,
} from './kiriGeometryHelpers';
import { buildAAABush, buildAAARainforestFern, buildAAARock } from './narutoFoliageEngine';

export type KiriWorldFillerPieceId =
  | 'kiriGrandStairway'
  | 'kiriSeaGateLighthouse'
  | 'kiriAcademyCompound'
  | 'kiriWaterfallAqueduct'
  | 'kiriCanalBoat'
  | 'kiriCanalQuayWall'
  | 'kiriMistSkybridge'
  | 'kiriValleyKarstWall';

export const KIRI_WORLD_FILLER_IDS: ReadonlySet<string> = new Set<KiriWorldFillerPieceId>([
  'kiriGrandStairway',
  'kiriSeaGateLighthouse',
  'kiriAcademyCompound',
  'kiriWaterfallAqueduct',
  'kiriCanalBoat',
  'kiriCanalQuayWall',
  'kiriMistSkybridge',
  'kiriValleyKarstWall',
]);

export function isKiriWorldFillerPieceId(id: string): id is KiriWorldFillerPieceId {
  return KIRI_WORLD_FILLER_IDS.has(id);
}

function addExplode(list: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  list.push({ obj, baseY: obj.position.y, lift });
}

/**
 * 1. Grand Mizukage Approach Stairway (3x3 = 18m x 18m, H ~11.2m)
 * Monumental terraced Kirigakure basalt-and-concrete citadel staircase linking the lower
 * Grand Canal Plaza up to the elevated Mizukage Citadel plateau.
 * Ascends from +Z (base, y=0) to -Z (summit terrace, y=7.6m), with lantern piers & cheek walls.
 */
function buildGrandStairway(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Grand_Mizukage_Stairway';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Broad lower stone approach plinth grounded at y=0
  const basePlinth = createBeveledKiriBlockMesh(15.6, 0.56, 17.6, palette.concreteDark, palette, {
    bevel: 0.05,
    subtleEdges: true,
    name: 'Stairway_Base_Footing',
  });
  basePlinth.position.set(0, 0.28, 0);
  root.add(basePlinth);

  // Solid stepped concrete under-core ascending from z=+7.8 (y=0.4) to z=-7.8 (y=7.6)
  const stepGroup = new THREE.Group();
  stepGroup.name = 'Stairway_Stepped_Flight';

  const totalSteps = 18;
  const stairWidth = 9.4;
  for (let i = 0; i < totalSteps; i++) {
    const t = i / (totalSteps - 1);
    const stepTopY = 0.65 + t * 6.95;
    const stepZ = 7.4 - t * 14.2;
    const isMidLanding = i === 8 || i === 9;
    const stepDepth = isMidLanding ? 1.55 : 1.08;
    const stepH = stepTopY;
    const step = createBeveledKiriBlockMesh(
      isMidLanding ? stairWidth + 1.2 : stairWidth,
      stepH,
      stepDepth,
      i % 2 === 0 ? palette.stonePath : palette.concreteLight,
      palette,
      { bevel: 0.035, subtleEdges: true },
    );
    step.position.set(0, stepH * 0.5, stepZ);
    stepGroup.add(step);
  }

  // Summit citadel landing deck tying into the upper plateau at -Z
  const summitDeck = createBeveledKiriBlockMesh(15.2, 7.65, 3.6, palette.concreteTower, palette, {
    bevel: 0.06,
    subtleEdges: true,
    name: 'Stairway_Summit_Bastion',
  });
  summitDeck.position.set(0, 3.825, -7.1);
  stepGroup.add(summitDeck);

  const summitPaving = createBeveledKiriBlockMesh(15.4, 0.28, 3.8, palette.stonePath, palette, {
    bevel: 0.03,
    subtleEdges: true,
  });
  summitPaving.position.set(0, 7.72, -7.1);
  stepGroup.add(summitPaving);

  root.add(stepGroup);
  addExplode(explodeLayers, stepGroup, 0.8);

  // Flanking battered concrete cheek walls & stepped parapet ramparts with lantern piers
  const parapetGroup = new THREE.Group();
  parapetGroup.name = 'Stairway_Cheek_Walls_Lanterns';

  const tierSpecs: Array<{ z: number; h: number; d: number; withLantern: boolean }> = [
    { z: 6.8, h: 2.3, d: 3.8, withLantern: true },
    { z: 3.1, h: 4.1, d: 4.0, withLantern: false },
    { z: -0.5, h: 5.8, d: 4.0, withLantern: true },
    { z: -4.1, h: 7.4, d: 4.0, withLantern: false },
    { z: -7.1, h: 8.75, d: 3.5, withLantern: true },
  ];

  for (const sx of [-1, 1]) {
    for (const tier of tierSpecs) {
      const wall = createBeveledKiriBlockMesh(2.55, tier.h, tier.d, palette.concreteTower, palette, {
        bevel: 0.05,
        subtleEdges: true,
      });
      wall.position.set(sx * 5.85, tier.h * 0.5, tier.z);
      parapetGroup.add(wall);

      const cap = createBeveledKiriBlockMesh(2.8, 0.26, tier.d + 0.14, palette.concreteLight, palette, {
        bevel: 0.035,
        subtleEdges: true,
      });
      cap.position.set(sx * 5.85, tier.h + 0.12, tier.z);
      parapetGroup.add(cap);

      if (tier.withLantern) {
        const pedestal = createBeveledKiriDrumMesh(0.54, 0.68, 0.72, palette.concreteDark, palette, {
          radialSegs: 16,
          bevel: 0.03,
        });
        pedestal.position.set(sx * 5.85, tier.h + 0.55, tier.z);
        parapetGroup.add(pedestal);

        const post = makeKiriMesh(
          new THREE.CylinderGeometry(0.11, 0.15, 1.35, 10),
          palette.steelDark,
          palette,
          { noEdges: true },
        );
        post.position.set(sx * 5.85, tier.h + 1.48, tier.z);
        parapetGroup.add(post);

        const lantern = createKiriLantern(palette, 1.28);
        lantern.position.set(sx * 5.85, tier.h + 2.18, tier.z);
        parapetGroup.add(lantern);
      }
    }

    // Steel handrails running beside inner cheek edges
    const rail = createKiriStraightRailing(palette, 12.2, 0.96, 6);
    rail.rotation.y = Math.PI / 2;
    rail.rotation.x = 0.43;
    rail.position.set(sx * 4.55, 4.15, 0.6);
    parapetGroup.add(rail);

    // Ceremonial mist banners flanking the summit gate approach
    const banner = createKiriBanner(palette, 0.85, 2.8, 'Stairway_Summit_Banner');
    banner.position.set(sx * 6.0, 5.8, -5.2);
    parapetGroup.add(banner);

    // Coastal moss rock buttresses anchoring outer stairway cheeks
    const rock = buildAAARock({
      rx: 1.55,
      ry: 1.4,
      rz: 1.85,
      style: 'karst',
      seed: sx < 0 ? 11 : 29,
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    rock.position.set(sx * 7.2, 1.1, 3.6);
    parapetGroup.add(rock);

    const fern = buildAAARainforestFern(1.15, sx < 0 ? 13 : 37);
    fern.position.set(sx * 7.0, 0.45, 6.2);
    parapetGroup.add(fern);
  }

  // Carved Kirigakure water crest medallion embedded into the mid-landing retaining breast
  const crest = createWaterCrestMedallion(palette, 1.1);
  crest.position.set(0, 4.15, -8.82);
  crest.rotation.y = Math.PI;
  parapetGroup.add(crest);

  root.add(parapetGroup);
  addExplode(explodeLayers, parapetGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 2. Harbor Sea-Gate & Fog Lighthouse (3x2 = 18m x 12m, H ~22.6m)
 * Iconic maritime coastal sea-gate guarding Kirigakure's southern harbor channel!
 * Twin battered stone seawall bastions bridged by a soaring vaulted ship-arch, iron harbor
 * chain bollards, and a tall banded cylindrical fog lighthouse capped by a plum dome & beacon.
 */
function buildSeaGateLighthouse(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Harbor_SeaGate_Lighthouse';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Continuous underwater/quay stone sill beam grounding both bastions cleanly at y=0
  const sill = createBeveledKiriBlockMesh(17.6, 0.52, 9.6, palette.concreteDark, palette, {
    bevel: 0.05,
    subtleEdges: true,
    name: 'SeaGate_Channel_Sill',
  });
  sill.position.set(0, 0.26, 0);
  root.add(sill);

  // Left & Right battered seawall gate bastions framing an 8.2m wide central ship channel
  for (const sx of [-1, 1]) {
    const bx = sx * 6.35;
    const bastionBase = createBeveledKiriBlockMesh(4.9, 6.8, 8.6, palette.concreteTower, palette, {
      bevel: 0.07,
      subtleEdges: true,
      name: sx < 0 ? 'SeaGate_West_Bastion' : 'SeaGate_East_Bastion',
    });
    bastionBase.position.set(bx, 3.65, 0);
    root.add(bastionBase);

    const collar = createBeveledKiriBlockMesh(5.25, 0.32, 8.95, palette.concreteLight, palette, {
      bevel: 0.04,
      subtleEdges: true,
    });
    collar.position.set(bx, 7.12, 0);
    root.add(collar);

    // Harbor mooring bollards & chain anchor cleats along channel faces
    for (const bz of [-2.8, 2.8]) {
      const bollard = createBeveledKiriDrumMesh(0.28, 0.34, 0.92, palette.steelDark, palette, {
        radialSegs: 12,
        bevel: 0.025,
      });
      bollard.position.set(bx - sx * 1.95, 7.65, bz);
      root.add(bollard);
    }

    // Coastal basalt rocks & windswept pine clinging to outer seawall foot
    const coastalRock = buildAAARock({
      rx: 1.5,
      ry: 1.45,
      rz: 1.75,
      style: 'karst',
      seed: sx < 0 ? 43 : 71,
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    coastalRock.position.set(bx + sx * 2.2, 1.15, 2.2);
    root.add(coastalRock);
  }

  // Upper Arch Bridge Spanning the Ship Channel (connecting both bastions)
  const archGroup = new THREE.Group();
  archGroup.name = 'SeaGate_Arch_Bridge';

  const archBridge = createBeveledKiriBlockMesh(17.4, 2.1, 6.2, palette.concreteTower, palette, {
    bevel: 0.07,
    subtleEdges: true,
  });
  archBridge.position.set(0, 8.15, 0);
  archGroup.add(archBridge);

  // Curved steel arch ribs under the bridge deck framing the ship portal
  for (const sz of [-2.55, 2.55]) {
    const archCurve = new THREE.TorusGeometry(4.05, 0.32, 10, 26, Math.PI);
    const archRib = makeKiriMesh(archCurve, palette.concreteLight, palette, {
      subtleEdges: true,
      edgeAngle: 35,
    });
    archRib.position.set(0, 4.15, sz);
    archGroup.add(archRib);
  }

  // Bridge parapet railings & curved indigo gatehouse roof centered over the channel
  for (const sz of [-2.82, 2.82]) {
    const rail = createKiriStraightRailing(palette, 16.4, 0.92, 8);
    rail.position.set(0, 9.2, sz);
    archGroup.add(rail);
  }

  const gatehouseHall = createBeveledKiriBlockMesh(6.6, 2.8, 4.8, palette.concreteLight, palette, {
    bevel: 0.06,
    subtleEdges: true,
  });
  gatehouseHall.position.set(-1.3, 10.6, 0);
  archGroup.add(gatehouseHall);

  const gatehouseWin = makeKiriMesh(
    new THREE.BoxGeometry(5.6, 1.15, 4.92),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  gatehouseWin.position.set(-1.3, 10.8, 0);
  archGroup.add(gatehouseWin);

  const gatehouseRoof = createCurvedKiriGableRoof(palette, 7.6, 5.6, 1.95, 'indigo', 'SeaGate_Gatehouse_Roof');
  gatehouseRoof.position.set(-1.3, 12.0, 0);
  archGroup.add(gatehouseRoof);

  // Kirigakure water crest on both seaward (+Z) and harborward (-Z) faces
  for (const sz of [-1, 1]) {
    const crest = createWaterCrestMedallion(palette, 1.25);
    crest.position.set(-1.3, 8.2, sz * 3.18);
    if (sz < 0) crest.rotation.y = Math.PI;
    archGroup.add(crest);
  }

  // Hanging mist banners flanking the ship channel
  for (const sx of [-1, 1]) {
    const banner = createKiriBanner(palette, 0.88, 3.2, 'SeaGate_Channel_Banner');
    banner.position.set(sx * 4.4, 5.6, 4.4);
    archGroup.add(banner);
  }

  root.add(archGroup);
  addExplode(explodeLayers, archGroup, 1.6);

  // Towering Cylindrical Fog Lighthouse on the East Bastion (+X = 6.35)
  const towerGroup = new THREE.Group();
  towerGroup.name = 'SeaGate_Fog_Lighthouse_Tower';

  const shaft = createBeveledKiriDrumMesh(1.95, 2.38, 9.2, palette.concreteTower, palette, {
    radialSegs: 28,
    bevel: 0.07,
  });
  shaft.position.set(6.35, 13.7, 0);
  towerGroup.add(shaft);

  const bandsHolder = new THREE.Group();
  bandsHolder.position.set(6.35, 0, 0);
  addKiriHorizontalBands(bandsHolder, palette, 2.22, 10.2, 17.6, 1.85, 28);
  towerGroup.add(bandsHolder);

  // Steel observatory catwalk deck + lantern glass house
  const galleryDeck = createBeveledKiriDrumMesh(2.68, 2.52, 0.38, palette.steelDark, palette, {
    radialSegs: 28,
    bevel: 0.04,
  });
  galleryDeck.position.set(6.35, 18.35, 0);
  towerGroup.add(galleryDeck);

  const lanternRoom = makeKiriMesh(
    new THREE.CylinderGeometry(1.52, 1.52, 1.85, 20),
    palette.lanternGlow,
    palette,
    { noEdges: true, name: 'SeaGate_Beacon_Core' },
  );
  lanternRoom.position.set(6.35, 19.35, 0);
  towerGroup.add(lanternRoom);
  animatedBeacons.push(lanternRoom);

  // Forged iron lighthouse mullions around glowing beacon lantern
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const mullion = makeKiriMesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.92, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    mullion.position.set(6.35 + Math.cos(ang) * 1.56, 19.35, Math.sin(ang) * 1.56);
    towerGroup.add(mullion);
  }

  const lighthouseDome = createKiriDomeRoof(palette, 2.15, 1.82, 'plum', {
    withFinial: true,
    withBrackets: true,
    name: 'SeaGate_Lighthouse_Dome',
  });
  lighthouseDome.position.set(6.35, 20.22, 0);
  towerGroup.add(lighthouseDome);

  // West bastion lush rooftop moss turret crown for asymmetric silhouette
  const westTurret = createBeveledKiriDrumMesh(1.65, 1.82, 3.2, palette.concreteLight, palette, {
    radialSegs: 24,
    bevel: 0.06,
  });
  westTurret.position.set(-6.35, 10.75, 0);
  towerGroup.add(westTurret);

  const westMoss = createMossRooftopCrown(palette, 1.95, 1.6, 17);
  westMoss.position.set(-6.35, 12.25, 0);
  towerGroup.add(westMoss);

  root.add(towerGroup);
  addExplode(explodeLayers, towerGroup, 2.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 3. Kirigakure Shinobi Academy & Water-Walk Arena (3x3 = 18m x 18m, H ~14.4m)
 * Circular banded-stone main academy hall crowned by an indigo dome + 水 crest,
 * flanked by twin curved-roof classroom wings and a walled water-walking training pool!
 */
function buildAcademyCompound(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Shinobi_Academy_Compound';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Walled stone terrace foundation grounded at y=0
  const plinth = createBeveledKiriBlockMesh(17.6, 0.54, 17.6, palette.stonePath, palette, {
    bevel: 0.05,
    subtleEdges: true,
    name: 'Academy_Courtyard_Plinth',
  });
  plinth.position.set(0, 0.27, 0);
  root.add(plinth);

  // Courtyard low stone perimeter walls framing the front water-walking training yard
  for (const sx of [-1, 1]) {
    const sideWall = createBeveledKiriBlockMesh(0.55, 1.65, 9.6, palette.concreteTower, palette, {
      bevel: 0.04,
      subtleEdges: true,
    });
    sideWall.position.set(sx * 8.45, 1.32, 3.6);
    root.add(sideWall);

    const frontWall = createBeveledKiriBlockMesh(5.8, 1.65, 0.55, palette.concreteTower, palette, {
      bevel: 0.04,
      subtleEdges: true,
    });
    frontWall.position.set(sx * 5.65, 1.32, 8.45);
    root.add(frontWall);

    // Entrance gate posts with glowing academy lanterns
    const gatePost = createBeveledKiriBlockMesh(0.85, 2.65, 0.85, palette.concreteLight, palette, {
      bevel: 0.04,
      subtleEdges: true,
    });
    gatePost.position.set(sx * 2.55, 1.82, 8.45);
    root.add(gatePost);

    const gateLantern = createKiriLantern(palette, 1.05);
    gateLantern.position.set(sx * 2.55, 3.35, 8.45);
    root.add(gateLantern);
  }

  // Shallow Teal Chakra Water-Walking Training Pool in front courtyard (+Z)
  const poolRim = createBeveledKiriBlockMesh(8.2, 0.42, 6.2, palette.concreteDark, palette, {
    bevel: 0.04,
    subtleEdges: true,
    name: 'Academy_Training_Pool_Rim',
  });
  poolRim.position.set(0, 0.72, 3.6);
  root.add(poolRim);

  const poolWater = makeKiriMesh(
    new THREE.BoxGeometry(7.35, 0.16, 5.35),
    palette.canalWater,
    palette,
    { noEdges: true, name: 'Academy_Training_Pool_Water' },
  );
  poolWater.position.set(0, 0.88, 3.6);
  root.add(poolWater);

  // Wooden chakra-training balance posts rising from the water pool
  for (const [px, pz, h] of [
    [-2.2, 2.4, 1.1],
    [0, 2.6, 1.35],
    [2.2, 2.4, 1.1],
    [-1.4, 4.7, 0.95],
    [1.4, 4.7, 0.95],
  ] as const) {
    const sparPost = createBeveledKiriDrumMesh(0.18, 0.21, h, palette.woodTimber, palette, {
      radialSegs: 12,
      bevel: 0.02,
    });
    sparPost.position.set(px, 0.85 + h * 0.5, pz);
    root.add(sparPost);
  }

  // Main Central Cylindrical Academy Hall (back-center, z = -3.6)
  const mainHall = createBeveledKiriDrumMesh(4.1, 4.45, 7.6, palette.concreteTower, palette, {
    radialSegs: 32,
    bevel: 0.075,
    name: 'Academy_Main_Rotunda',
  });
  mainHall.position.set(0, 4.3, -3.6);
  root.add(mainHall);

  const bands = new THREE.Group();
  bands.position.set(0, 0, -3.6);
  addKiriHorizontalBands(bands, palette, 4.28, 2.0, 7.2, 1.65, 32);
  root.add(bands);

  const upperWindows = makeKiriMesh(
    new THREE.CylinderGeometry(4.24, 4.28, 1.65, 32, 1, true),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  upperWindows.position.set(0, 5.85, -3.6);
  root.add(upperWindows);

  // Portico entrance facing the training pool
  const porticoRoof = createCurvedKiriGableRoof(palette, 4.4, 2.6, 1.15, 'plum', 'Academy_Portico_Roof');
  porticoRoof.position.set(0, 3.85, 0.85);
  root.add(porticoRoof);

  for (const sx of [-1.7, 1.7]) {
    const col = createKiriPillarColumn(palette, 3.3, 0.28, 0.28, 'Academy_Portico_Col');
    col.position.set(sx, 2.2, 1.55);
    root.add(col);
  }

  const crest = createWaterCrestMedallion(palette, 1.35);
  crest.position.set(0, 6.2, 0.65);
  root.add(crest);

  // Flanking Twin Dojo Classroom Wings (East & West)
  for (const sx of [-1, 1]) {
    const wing = createBeveledKiriBlockMesh(4.6, 4.6, 6.2, palette.concreteLight, palette, {
      bevel: 0.06,
      subtleEdges: true,
    });
    wing.position.set(sx * 5.8, 2.82, -3.6);
    root.add(wing);

    const wingWin = makeKiriMesh(
      new THREE.BoxGeometry(3.8, 1.3, 6.32),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    wingWin.position.set(sx * 5.8, 3.3, -3.6);
    root.add(wingWin);

    const wingRoof = createCurvedKiriGableRoof(
      palette,
      5.4,
      7.0,
      1.75,
      sx < 0 ? 'indigo' : 'plum',
      'Academy_Wing_Roof',
    );
    wingRoof.position.set(sx * 5.8, 5.15, -3.6);
    root.add(wingRoof);

    // Windswept mist pine framing the courtyard corners
    const pine = createMistyPine(palette, 1.05, sx > 0);
    pine.position.set(sx * 6.4, 0.5, 6.2);
    root.add(pine);
  }

  // Grand Indigo Pagoda Dome Crown atop Main Hall
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Academy_Indigo_Dome_Crown';
  const mainDome = createKiriDomeRoof(palette, 4.55, 3.45, 'indigo', {
    withFinial: true,
    withBrackets: true,
    name: 'Academy_Main_Dome',
  });
  mainDome.position.set(0, 8.05, -3.6);
  crownGroup.add(mainDome);

  root.add(crownGroup);
  addExplode(explodeLayers, crownGroup, 2.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 4. Karst Cliff Aqueduct & Waterfall Sluice (3x2 = 18m x 12m, H ~17.6m)
 * Multi-arch Kirigakure concrete aqueduct channeling emerald mountain river water out of a
 * mossy Guilin karst cliff buttress into a cascading waterfall curtain & misty splash basin!
 */
function buildWaterfallAqueduct(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Karst_Waterfall_Aqueduct';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stone catch basin apron at the base of the falls (y = 0)
  const basin = createBeveledKiriBlockMesh(16.8, 0.65, 10.8, palette.concreteDark, palette, {
    bevel: 0.05,
    subtleEdges: true,
    name: 'Aqueduct_Splash_Basin',
  });
  basin.position.set(0, 0.325, 0);
  root.add(basin);

  const basinPool = makeKiriMesh(
    new THREE.BoxGeometry(11.6, 0.24, 6.4),
    palette.canalWater,
    palette,
    { noEdges: true },
  );
  basinPool.position.set(0, 0.64, 1.4);
  root.add(basinPool);

  // Flanking Guilin karst limestone cliff crags anchoring the aqueduct into mountainsides
  for (const [kx, kz, br, tr, h, seed] of [
    [-6.6, -2.4, 3.1, 1.9, 15.6, 19],
    [6.6, -2.4, 3.2, 2.0, 16.4, 37],
    [-4.2, -3.2, 2.4, 1.6, 12.2, 53],
    [4.2, -3.2, 2.5, 1.5, 12.8, 67],
  ] as const) {
    const crag = createKarstPeakMesh(palette, {
      baseRadius: br,
      topRadius: tr,
      height: h,
      seed,
      flatTop: false,
      name: 'Aqueduct_Karst_Crag',
    });
    crag.position.set(kx, 0.25, kz);
    root.add(crag);
  }

  // Mossy cliff caps & clinging pines atop the twin flanking crags
  for (const sx of [-1, 1]) {
    const moss = createMossRooftopCrown(palette, 2.1, 1.35, sx < 0 ? 7 : 23);
    moss.position.set(sx * 6.5, sx < 0 ? 15.1 : 15.8, -2.4);
    root.add(moss);

    const rock = buildAAARock({
      rx: 1.85,
      ry: 1.5,
      rz: 1.7,
      style: 'karst',
      seed: sx < 0 ? 14 : 42,
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    rock.position.set(sx * 5.8, 1.2, 3.2);
    root.add(rock);

    const pine = createMistyPine(palette, 1.15, sx > 0);
    pine.position.set(sx * 6.2, 2.05, 3.0);
    root.add(pine);
  }

  // Arched Concrete Aqueduct Flume & Twin Battered Stone Piers
  const flumeGroup = new THREE.Group();
  flumeGroup.name = 'Aqueduct_Flume_And_Falls';

  for (const sx of [-1, 1]) {
    const pier = createBeveledKiriBlockMesh(2.4, 11.4, 4.4, palette.concreteTower, palette, {
      bevel: 0.06,
      subtleEdges: true,
    });
    pier.position.set(sx * 3.85, 5.95, -1.6);
    flumeGroup.add(pier);
  }

  const bridgeDeck = createBeveledKiriBlockMesh(15.2, 1.9, 4.2, palette.concreteTower, palette, {
    bevel: 0.06,
    subtleEdges: true,
  });
  bridgeDeck.position.set(0, 11.75, -1.6);
  flumeGroup.add(bridgeDeck);

  // Side parapet flume walls containing the elevated mountain river channel
  for (const sz of [-3.35, 0.15]) {
    const flumeWall = createBeveledKiriBlockMesh(15.0, 1.1, 0.55, palette.concreteLight, palette, {
      bevel: 0.04,
      subtleEdges: true,
    });
    flumeWall.position.set(0, 13.05, sz);
    flumeGroup.add(flumeWall);
  }

  // Elevated river water channel along top of aqueduct
  const flumeWater = makeKiriMesh(
    new THREE.BoxGeometry(13.6, 0.36, 2.9),
    palette.canalWater,
    palette,
    { noEdges: true },
  );
  flumeWater.position.set(0, 12.85, -1.6);
  flumeGroup.add(flumeWater);

  // Cascading waterfall spillway chute & layered foaming water sheets dropping into the basin
  const spillwayLip = createBeveledKiriBlockMesh(5.6, 0.45, 1.8, palette.concreteDark, palette, {
    bevel: 0.04,
    subtleEdges: true,
  });
  spillwayLip.position.set(0, 12.25, 0.65);
  flumeGroup.add(spillwayLip);

  const waterfallSheet = makeKiriMesh(
    new THREE.BoxGeometry(4.6, 11.7, 0.44),
    palette.canalWater,
    palette,
    { noEdges: true, castShadow: false, name: 'Aqueduct_Waterfall_Sheet' },
  );
  waterfallSheet.position.set(0, 6.45, 1.25);
  flumeGroup.add(waterfallSheet);

  // Translucent white-cyan cascading water-foam ribbons & crest curl down the falls face
  const crestRoll = makeKiriMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 4.9, 12),
    palette.mistWhite,
    palette,
    { noEdges: true, castShadow: false, receiveShadow: false },
  );
  crestRoll.rotation.z = Math.PI * 0.5;
  crestRoll.position.set(0, 12.15, 1.38);
  flumeGroup.add(crestRoll);

  for (const [rx, rw, ry, rh] of [
    [-1.45, 0.55, 6.8, 10.6],
    [-0.45, 0.72, 6.4, 11.2],
    [0.58, 0.64, 6.6, 10.9],
    [1.52, 0.48, 7.0, 10.2],
  ] as const) {
    const streak = makeKiriMesh(
      new THREE.BoxGeometry(rw, rh, 0.18),
      palette.mistWhite,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    streak.position.set(rx, ry, 1.54);
    flumeGroup.add(streak);
  }

  // Wet mossy cascade boulders + frothy expanding plunge rings + subtle mist spray at waterfall foot
  for (const [bx, bz, br, seed] of [
    [-2.5, 1.85, 0.95, 11],
    [2.45, 1.9, 1.02, 27],
    [-1.1, 2.35, 0.65, 43],
    [1.25, 2.25, 0.7, 59],
  ] as const) {
    const boulder = buildAAARock({
      rx: br * 1.15,
      ry: br * 0.68,
      rz: br,
      style: 'karst',
      seed,
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    boulder.position.set(bx, 0.72, bz);
    flumeGroup.add(boulder);
  }

  for (const [rIn, rOut, py] of [
    [2.1, 3.1, 0.78],
    [3.3, 4.2, 0.76],
  ] as const) {
    const ringGeo = new THREE.RingGeometry(rIn, rOut, 24);
    ringGeo.rotateX(-Math.PI * 0.5);
    const ring = makeKiriMesh(ringGeo, palette.mistWhite, palette, {
      noEdges: true,
      castShadow: false,
      receiveShadow: false,
    });
    ring.scale.set(1.25, 1, 0.68);
    ring.position.set(0, py, 1.85);
    flumeGroup.add(ring);
  }

  for (const [mx, my, mz, r] of [
    [0, 1.05, 1.75, 1.35],
    [-1.55, 0.95, 1.82, 1.05],
    [1.55, 0.95, 1.82, 1.05],
  ] as const) {
    const spray = makeKiriMesh(
      new THREE.CylinderGeometry(r * 1.1, r * 1.35, 0.55, 12),
      palette.mistWhite,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    spray.position.set(mx, my, mz);
    flumeGroup.add(spray);
  }

  // Iron sluice gate wheelhouse perched atop the east aqueduct pier
  const sluiceHouse = createBeveledKiriBlockMesh(2.6, 2.2, 2.6, palette.steelDark, palette, {
    bevel: 0.04,
    subtleEdges: true,
  });
  sluiceHouse.position.set(3.85, 13.7, -1.6);
  flumeGroup.add(sluiceHouse);

  const sluiceRoof = createCurvedKiriGableRoof(palette, 3.2, 3.1, 0.95, 'plum', 'Aqueduct_Sluice_Roof');
  sluiceRoof.position.set(3.85, 14.8, -1.6);
  flumeGroup.add(sluiceRoof);

  root.add(flumeGroup);
  addExplode(explodeLayers, flumeGroup, 1.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 5. Kirigakure Canal Sampan & Cargo Skiff (2x1 = 12m x 6m, H ~4.1m)
 * Authentic Land of Water timber canal boat with curved sweeping prow/stern, planked deck,
 * arched woven-indigo reed cabin, glowing bow fog-lantern on iron davit, oars & cargo barrels!
 */
function buildCanalBoat(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Canal_Sampan_Boat';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Subtle rippled canal wake disc grounding the hull cleanly at y = 0
  const wake = makeKiriMesh(
    new THREE.CylinderGeometry(4.4, 4.6, 0.08, 28),
    palette.canalWater,
    palette,
    { noEdges: true, castShadow: false },
  );
  wake.scale.set(1.18, 1, 0.44);
  wake.position.set(0, 0.04, 0);
  root.add(wake);

  // Curved cedar timber hull constructed from tapered beveled hull ribs + planked keel
  const hullGroup = new THREE.Group();
  hullGroup.name = 'Sampan_Timber_Hull';

  const keel = createBeveledKiriBlockMesh(7.8, 0.55, 2.05, palette.woodTimber, palette, {
    cornerRadius: 0.45,
    bevel: 0.05,
    subtleEdges: true,
  });
  keel.position.set(0, 0.34, 0);
  hullGroup.add(keel);

  const mainDeck = createBeveledKiriBlockMesh(8.8, 0.42, 2.55, palette.woodTimber, palette, {
    cornerRadius: 0.65,
    bevel: 0.05,
    subtleEdges: true,
  });
  mainDeck.position.set(0, 0.78, 0);
  hullGroup.add(mainDeck);

  // Sweeping upturned bow (+X) and stern (-X) prows
  for (const sx of [-1, 1]) {
    const prow = createBeveledKiriBlockMesh(1.9, 0.68, 1.55, palette.woodTimber, palette, {
      cornerRadius: 0.35,
      bevel: 0.04,
      subtleEdges: true,
    });
    prow.position.set(sx * 4.55, 1.08, 0);
    prow.rotation.z = sx * 0.34;
    hullGroup.add(prow);

    const stemTip = createBeveledKiriBlockMesh(0.75, 0.52, 0.85, palette.steelDark, palette, {
      bevel: 0.03,
      subtleEdges: true,
    });
    stemTip.position.set(sx * 5.25, 1.48, 0);
    stemTip.rotation.z = sx * 0.42;
    hullGroup.add(stemTip);
  }

  // Port & Starboard raised timber gunwales with iron rubbing strakes
  for (const sz of [-1.18, 1.18]) {
    const gunwale = createBeveledKiriBlockMesh(8.2, 0.44, 0.2, palette.woodTimber, palette, {
      bevel: 0.025,
      subtleEdges: true,
    });
    gunwale.position.set(0, 1.15, sz);
    hullGroup.add(gunwale);

    const strake = createBeveledKiriBlockMesh(8.25, 0.1, 0.24, palette.steelDark, palette, {
      bevel: 0.015,
      noEdges: true,
    });
    strake.position.set(0, 1.38, sz);
    hullGroup.add(strake);
  }

  // Bench thwarts & stowed wooden sculling oars
  for (const tx of [-2.4, 2.4]) {
    const bench = createBeveledKiriBlockMesh(0.65, 0.14, 2.18, palette.woodTimber, palette, {
      bevel: 0.02,
      subtleEdges: true,
    });
    bench.position.set(tx, 1.12, 0);
    hullGroup.add(bench);
  }

  for (const sz of [-0.95, 0.95]) {
    const oar = makeKiriMesh(
      new THREE.CylinderGeometry(0.045, 0.052, 4.4, 8),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    oar.rotation.z = Math.PI / 2;
    oar.position.set(-1.3, 1.24, sz);
    hullGroup.add(oar);
  }

  // Cargo barrels & wooden fish crates lashed on the forward deck
  const crate = createBeveledKiriBlockMesh(0.92, 0.68, 0.78, palette.woodTimber, palette, {
    bevel: 0.025,
    subtleEdges: true,
  });
  crate.position.set(2.95, 1.32, -0.32);
  hullGroup.add(crate);

  const barrel = createBeveledKiriDrumMesh(0.32, 0.29, 0.78, palette.woodTimber, palette, {
    radialSegs: 14,
    bevel: 0.025,
  });
  barrel.position.set(2.95, 1.36, 0.52);
  hullGroup.add(barrel);

  // Forged iron bow fog-lantern davit arm + glowing warm canal lantern
  const davitMast = makeKiriMesh(
    new THREE.CylinderGeometry(0.055, 0.072, 2.15, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  davitMast.position.set(4.55, 2.42, 0);
  hullGroup.add(davitMast);

  const davitArm = createBeveledKiriBlockMesh(0.95, 0.09, 0.09, palette.steelDark, palette, {
    bevel: 0.015,
    noEdges: true,
  });
  davitArm.position.set(4.92, 3.42, 0);
  hullGroup.add(davitArm);

  const bowLantern = createKiriLantern(palette, 1.05);
  bowLantern.position.set(5.28, 3.05, 0);
  hullGroup.add(bowLantern);

  root.add(hullGroup);
  addExplode(explodeLayers, hullGroup, 0.4);

  // Arched Woven-Indigo Sampan Cabin Canopy + Teal Curtains
  const cabinGroup = new THREE.Group();
  cabinGroup.name = 'Sampan_Canopy_Cabin';

  for (const sx of [-1.75, 0, 1.75]) {
    for (const sz of [-1.05, 1.05]) {
      const rib = createBeveledKiriBlockMesh(0.14, 1.48, 0.14, palette.woodTimber, palette, {
        bevel: 0.018,
        noEdges: true,
      });
      rib.position.set(sx, 1.72, sz);
      cabinGroup.add(rib);
    }
  }

  const canopy = createCurvedKiriGableRoof(palette, 4.15, 2.68, 1.15, 'indigo', 'Sampan_Canopy_Roof');
  canopy.position.set(-0.2, 2.38, 0);
  cabinGroup.add(canopy);

  // Hanging teal mist curtains along cabin sides
  for (const sz of [-1.08, 1.08]) {
    const curtain = createBeveledKiriBlockMesh(3.45, 0.72, 0.07, palette.norenTeal, palette, {
      bevel: 0.012,
      subtleEdges: true,
    });
    curtain.position.set(-0.2, 2.02, sz);
    cabinGroup.add(curtain);
  }

  root.add(cabinGroup);
  addExplode(explodeLayers, cabinGroup, 1.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 6. Stone Canal Quay & Embankment Promenade (3x1 = 18m x 6m, H ~4.7m)
 * Engineered Kirigakure battered canal seawall with recessed drainage culverts,
 * boat-landing stone steps, flagstone promenade, steel guardrails, mooring cleats & lanterns!
 */
function buildCanalQuayWall(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Stone_Canal_Quay_Wall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Heavy battered basalt seawall block grounded at y=0
  const quayBody = createBeveledKiriBlockMesh(17.8, 2.45, 4.8, palette.concreteTower, palette, {
    bevel: 0.06,
    subtleEdges: true,
    name: 'Quay_Seawall_Core',
  });
  quayBody.position.set(0, 1.225, -0.2);
  root.add(quayBody);

  // Flagstone coping deck capping the quay promenade
  const coping = createBeveledKiriBlockMesh(18.0, 0.32, 5.2, palette.stonePath, palette, {
    bevel: 0.04,
    subtleEdges: true,
  });
  coping.position.set(0, 2.58, -0.15);
  root.add(coping);

  // Horizontal weathered concrete collar trim along the canal face (+Z)
  const stringcourse = createBeveledKiriBlockMesh(17.9, 0.22, 0.26, palette.concreteLight, palette, {
    bevel: 0.025,
    subtleEdges: true,
  });
  stringcourse.position.set(0, 1.55, 2.22);
  root.add(stringcourse);

  // Twin recessed drainage culverts with iron grates along the waterline
  for (const gx of [-5.4, 5.4]) {
    const culvertFrame = createBeveledKiriBlockMesh(2.0, 1.4, 0.35, palette.concreteDark, palette, {
      bevel: 0.03,
      subtleEdges: true,
    });
    culvertFrame.position.set(gx, 0.82, 2.2);
    root.add(culvertFrame);

    const culvertVoid = makeKiriMesh(
      new THREE.BoxGeometry(1.42, 1.05, 0.32),
      palette.portalVoid,
      palette,
      { noEdges: true },
    );
    culvertVoid.position.set(gx, 0.78, 2.28);
    root.add(culvertVoid);

    for (const bx of [-0.4, 0, 0.4]) {
      const bar = makeKiriMesh(
        new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      bar.position.set(gx + bx, 0.78, 2.4);
      root.add(bar);
    }
  }

  // Central wet-stone boat landing steps descending from promenade to canal water
  for (let i = 0; i < 4; i++) {
    const stepH = 2.1 - i * 0.48;
    const step = createBeveledKiriBlockMesh(3.4, stepH, 0.65, palette.stonePath, palette, {
      bevel: 0.03,
      subtleEdges: true,
    });
    step.position.set(0, stepH * 0.5, 2.15 + i * 0.35);
    root.add(step);
  }

  // Upper promenade furniture: steel guardrails, mooring bollards, cargo crates & hooded canal lamps
  const deckGroup = new THREE.Group();
  deckGroup.name = 'Quay_Promenade_Fixtures';

  for (const sx of [-1, 1]) {
    const rail = createKiriStraightRailing(palette, 6.4, 0.9, 4);
    rail.position.set(sx * 5.6, 2.72, 2.2);
    deckGroup.add(rail);

    const bollard = createBeveledKiriDrumMesh(0.24, 0.3, 0.78, palette.steelDark, palette, {
      radialSegs: 12,
      bevel: 0.025,
    });
    bollard.position.set(sx * 2.35, 3.08, 2.1);
    deckGroup.add(bollard);

    // Tall hooded canal promenade streetlamp
    const lampBase = createBeveledKiriDrumMesh(0.28, 0.38, 0.45, palette.concreteDark, palette, {
      radialSegs: 12,
      bevel: 0.025,
    });
    lampBase.position.set(sx * 7.8, 2.94, 1.85);
    deckGroup.add(lampBase);

    const lampPost = makeKiriMesh(
      new THREE.CylinderGeometry(0.075, 0.1, 1.55, 10),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    lampPost.position.set(sx * 7.8, 3.82, 1.85);
    deckGroup.add(lampPost);

    const lamp = createKiriLantern(palette, 1.05);
    lamp.position.set(sx * 7.8, 4.42, 1.85);
    deckGroup.add(lamp);
  }

  // Dockside wooden supply crate & coopered barrel
  const crate = createBeveledKiriBlockMesh(1.1, 0.85, 0.9, palette.woodTimber, palette, {
    bevel: 0.028,
    subtleEdges: true,
  });
  crate.position.set(-4.2, 3.14, 0.25);
  deckGroup.add(crate);

  const barrel = createBeveledKiriDrumMesh(0.36, 0.33, 0.88, palette.woodTimber, palette, {
    radialSegs: 14,
    bevel: 0.025,
  });
  barrel.position.set(-3.2, 3.16, 0.35);
  deckGroup.add(barrel);

  root.add(deckGroup);
  addExplode(explodeLayers, deckGroup, 1.1);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 7. Elevated Tower-to-Tower Mist Skybridge (3x1 = 18m x 6m, H ~14.7m)
 * Dramatic Kirigakure elevated covered walkway spanning canals or connecting upper stories of
 * tall cylindrical mist towers! Twin battered concrete piers, steel truss deck, curved indigo
 * roof gallery, clerestory windows & glowing hanging mist lanterns.
 */
function buildMistSkybridge(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Elevated_Mist_Skybridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Twin battered concrete support piers grounded at y=0
  for (const sx of [-1, 1]) {
    const px = sx * 7.4;
    const footing = createBeveledKiriBlockMesh(3.2, 0.65, 4.6, palette.concreteDark, palette, {
      bevel: 0.05,
      subtleEdges: true,
    });
    footing.position.set(px, 0.325, 0);
    root.add(footing);

    const pier = createBeveledKiriBlockMesh(2.5, 8.6, 3.8, palette.concreteTower, palette, {
      bevel: 0.06,
      subtleEdges: true,
      name: sx < 0 ? 'Skybridge_West_Pier' : 'Skybridge_East_Pier',
    });
    pier.position.set(px, 4.85, 0);
    root.add(pier);

    for (const bandY of [3.2, 6.2]) {
      const collar = createBeveledKiriBlockMesh(2.75, 0.28, 4.05, palette.concreteLight, palette, {
        bevel: 0.03,
        subtleEdges: true,
      });
      collar.position.set(px, bandY, 0);
      root.add(collar);
    }
  }

  // Elevated Steel-Truss Walkway Gallery + Curved Indigo Pagoda Roof
  const spanGroup = new THREE.Group();
  spanGroup.name = 'Skybridge_Covered_Gallery';

  const deck = createBeveledKiriBlockMesh(17.8, 0.92, 4.2, palette.steelDark, palette, {
    bevel: 0.05,
    subtleEdges: true,
  });
  deck.position.set(0, 9.55, 0);
  spanGroup.add(deck);

  // Under-deck arched structural steel ribs tying the span smoothly to both piers
  for (const sz of [-1.7, 1.7]) {
    const arch = makeKiriMesh(
      new THREE.TorusGeometry(6.15, 0.24, 8, 28, Math.PI * 0.62),
      palette.steelTrim,
      palette,
      { subtleEdges: true },
    );
    arch.rotation.z = Math.PI * 0.19;
    arch.position.set(0, 4.15, sz);
    spanGroup.add(arch);
  }

  // Covered corridor walls & glowing clerestory windows
  const corridorCore = createBeveledKiriBlockMesh(17.2, 2.75, 3.35, palette.concreteLight, palette, {
    bevel: 0.05,
    subtleEdges: true,
  });
  corridorCore.position.set(0, 11.35, 0);
  spanGroup.add(corridorCore);

  const windowStrip = makeKiriMesh(
    new THREE.BoxGeometry(15.4, 1.25, 3.46),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  windowStrip.position.set(0, 11.55, 0);
  spanGroup.add(windowStrip);

  // Side structural steel pilasters along the gallery facade
  for (const px of [-6.0, -3.0, 0, 3.0, 6.0]) {
    for (const sz of [-1.72, 1.72]) {
      const pilaster = createBeveledKiriBlockMesh(0.24, 2.85, 0.22, palette.steelDark, palette, {
        bevel: 0.02,
        noEdges: true,
      });
      pilaster.position.set(px, 11.38, sz);
      spanGroup.add(pilaster);
    }
  }

  // Sweeping curved indigo pagoda roof crowning the skybridge
  const roof = createCurvedKiriGableRoof(palette, 18.2, 4.7, 1.85, 'indigo', 'Skybridge_Gallery_Roof');
  roof.position.set(0, 12.75, 0);
  spanGroup.add(roof);

  // Hanging under-eave mist lanterns along both sides of the bridge
  for (const lx of [-4.5, 0, 4.5]) {
    for (const sz of [-2.05, 2.05]) {
      const hanger = makeKiriMesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      hanger.position.set(lx, 12.45, sz);
      spanGroup.add(hanger);

      const lantern = createKiriLantern(palette, 0.85);
      lantern.position.set(lx, 12.05, sz);
      spanGroup.add(lantern);
    }
  }

  root.add(spanGroup);
  addExplode(explodeLayers, spanGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 8. Craggy Land of Water Coastal Cliff Massif (4x3 = 24m x 18m, H ~28m)
 * Broad, irregular stepped slate-and-limestone mountain escarpment with asymmetrical rocky ridges,
 * mossy forest terraces, weathered talus ledges, and clinging coastal mist pines — anchors naturally
 * into sculpted valley mountain slopes without repetitive pointed-cone silhouettes!
 */
function buildValleyKarstWall(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Valley_Karst_Cliff_Wall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Broad, low, fused asymmetrical coastal cliff ledges with deep underground rock skirts
  const cragSpecs: Array<{
    x: number;
    z: number;
    br: number;
    tr: number;
    h: number;
    seed: number;
    rotY: number;
    flatTop: boolean;
    mossR: number;
    mossH: number;
  }> = [
    { x: -1.6, z: -1.2, br: 12.6, tr: 6.2, h: 17.5, seed: 19, rotY: 0.28, flatTop: true, mossR: 5.4, mossH: 1.5 },
    { x: -10.4, z: 0.8, br: 10.8, tr: 5.4, h: 12.6, seed: 47, rotY: -0.52, flatTop: true, mossR: 4.8, mossH: 1.3 },
    { x: 9.8, z: -0.4, br: 11.4, tr: 5.2, h: 14.8, seed: 73, rotY: 0.74, flatTop: true, mossR: 4.6, mossH: 1.35 },
    { x: -5.2, z: 4.4, br: 8.8, tr: 4.8, h: 8.6, seed: 89, rotY: 0.14, flatTop: true, mossR: 4.2, mossH: 1.15 },
    { x: 5.4, z: 4.1, br: 9.0, tr: 4.6, h: 9.8, seed: 107, rotY: -0.44, flatTop: true, mossR: 4.0, mossH: 1.2 },
  ];

  // Deep subterranean rock skirt extending -11m below origin so cliff bases always embed cleanly into slopes/water
  const deepSkirt = makeKiriMesh(
    new THREE.CylinderGeometry(13.8, 17.6, 12.0, 14),
    palette.karstRock,
    palette,
    { noEdges: true, castShadow: false, receiveShadow: true, name: 'Coastal_Cliff_Root_Skirt' },
  );
  deepSkirt.scale.set(1.42, 1.0, 0.86);
  deepSkirt.position.set(0, -5.2, 0.6);
  root.add(deepSkirt);

  for (let i = 0; i < cragSpecs.length; i++) {
    const p = cragSpecs[i];
    const crag = createKarstPeakMesh(palette, {
      baseRadius: p.br,
      topRadius: p.tr,
      height: p.h,
      radialSegs: 16,
      heightSegs: 9,
      seed: p.seed,
      flatTop: p.flatTop,
      name: `Coastal_Cliff_Buttress_${i + 1}`,
    });
    crag.position.set(p.x, -1.2, p.z);
    crag.rotation.y = p.rotY;
    root.add(crag);

    // Forested moss cap draped over each rocky cliff bench
    const crown = createMossRooftopCrown(palette, p.mossR, p.mossH, p.seed);
    crown.position.set(p.x, p.h * 0.9 - 1.2, p.z);
    root.add(crown);
  }

  // Windswept coastal mist pines anchored firmly on rocky benches
  for (const [tx, ty, tz, sc, dark] of [
    [-10.2, 11.1, 0.8, 1.75, false],
    [-5.0, 7.2, 4.4, 1.55, true],
    [5.2, 8.3, 4.0, 1.65, false],
    [9.4, 13.1, -0.4, 1.55, true],
    [-1.4, 15.8, -1.0, 1.5, false],
    [0.6, 0.4, 7.2, 1.6, true],
  ] as const) {
    const pine = createMistyPine(palette, sc, dark);
    pine.position.set(tx, ty, tz);
    root.add(pine);
  }

  // Grounded mossy coastal talus boulders along the cliff skirt
  for (const [rx, rz, sx, sy, sz, seed] of [
    [-8.6, 6.4, 3.8, 2.4, 3.1, 11],
    [0.2, 7.2, 4.4, 2.6, 3.4, 29],
    [8.2, 6.1, 3.9, 2.3, 3.0, 53],
  ] as const) {
    const rock = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      style: 'karst',
      seed,
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    rock.position.set(rx, sy * 0.72, rz);
    root.add(rock);

    const bush = buildAAABush({
      species: 'kiriPine',
      radius: 1.35,
      seed: seed + 7,
      blossoms: 'none',
    });
    bush.position.set(rx + 1.5, 0.35, rz + 0.8);
    root.add(bush);
  }

  // Soft low-lying sea-fog mist veil hugging the mountain foot
  const mistGroup = new THREE.Group();
  mistGroup.name = 'Valley_Karst_Mist_Collar';
  for (const [mx, my, mz, rx, ry, rz, isShadow] of [
    [-7.8, 1.65, 6.2, 6.2, 1.5, 4.6, false],
    [0.4, 1.85, 6.8, 7.2, 1.7, 5.0, true],
    [7.6, 1.65, 6.0, 6.0, 1.5, 4.5, false],
  ] as const) {
    const puff = makeKiriMesh(
      new THREE.IcosahedronGeometry(1, 2),
      isShadow ? palette.mistShadow : palette.mistWhite,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    puff.scale.set(rx, ry, rz);
    puff.position.set(mx, my, mz);
    mistGroup.add(puff);
  }
  root.add(mistGroup);
  addExplode(explodeLayers, mistGroup, 1.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

export function buildHiddenMistWorldFillerPiece(
  pieceId: KiriWorldFillerPieceId,
  palette: KiriMaterialPalette,
): BuiltNarutoPiece {
  switch (pieceId) {
    case 'kiriGrandStairway':
      return buildGrandStairway(palette);
    case 'kiriSeaGateLighthouse':
      return buildSeaGateLighthouse(palette);
    case 'kiriAcademyCompound':
      return buildAcademyCompound(palette);
    case 'kiriWaterfallAqueduct':
      return buildWaterfallAqueduct(palette);
    case 'kiriCanalBoat':
      return buildCanalBoat(palette);
    case 'kiriCanalQuayWall':
      return buildCanalQuayWall(palette);
    case 'kiriMistSkybridge':
      return buildMistSkybridge(palette);
    case 'kiriValleyKarstWall':
      return buildValleyKarstWall(palette);
  }
}
