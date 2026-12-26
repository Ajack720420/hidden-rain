import * as THREE from 'three';
import { IwaPieceId } from './narutoKitSpecs';
import { IwaMaterialPalette } from './iwaMaterials';
import {
  addIwaStoneBands,
  createBeveledIwaBlockMesh,
  createBeveledIwaDrumMesh,
  createCantileverTurretPod,
  createEarthCrestMedallion,
  createIwaArchedPortal,
  createIwaBanner,
  createIwaBeehiveDome,
  createIwaCanyonCrag,
  createIwaLantern,
  createIwaMistCluster,
  createIwaShrubCluster,
  createIwaSignboard,
  createIwaTerracottaHipRoof,
  makeIwaMesh,
} from './iwaGeometryHelpers';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import {
  buildBlacksmithForge,
  buildCantileverCliffVilla,
  buildCourtyardArchHouse,
  buildEarthTradeGuildhall,
  buildHerbApothecary,
  buildScrollMerchant,
  buildStoneNoodleHouse,
  buildTwinBeehiveDuplex,
} from './buildHiddenStoneDistrictPieces';
import {
  buildAAABush,
  buildAAACanalReedTussock,
  buildAAACanyonJuniper,
  buildAAAGrassCluster,
  buildAAARainforestFern,
  buildAAARock,
} from './narutoFoliageEngine';

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

/**
 * 1. Tsuchikage Grand Spire (3x3 cells = 12m x 12m, H ~20.5m)
 * Iconic centerpiece of Iwagakure: fortress carved out of a massive rock monolith rising into
 * stacked circular stone drums, twin cantilevered overhanging side turret pods, grand stepped
 * beehive conical dome crowned with the crimson '土' Earth crest, and glowing summit beacon!
 */
function buildTsuchikageSpire(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Tsuchikage_Grand_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Monumental tiered carved stone fortress plinth & rock cliff foundation
  const basePlinth = createBeveledIwaDrumMesh(
    5.35,
    5.85,
    1.35,
    palette.canyonCrag,
    palette,
    { name: 'Tsuchikage_Cliff_Base', radialSegments: 28, subtleEdges: true, bevel: 0.08 },
  );
  basePlinth.position.y = 0.675;
  root.add(basePlinth);

  const lowerKeep = createBeveledIwaDrumMesh(
    4.15,
    4.82,
    5.4,
    palette.strataStone,
    palette,
    { name: 'Tsuchikage_Lower_Keep', radialSegments: 32, bevel: 0.07 },
  );
  lowerKeep.position.y = 1.35 + 2.7;
  root.add(lowerKeep);
  addIwaStoneBands(root, palette, 4.42, 2.2, 6.4, 1.4, 32);

  // Four corner carved stone buttress piers anchoring the keep into the rock plinth
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const buttress = createBeveledIwaDrumMesh(
      0.95,
      1.35,
      6.2,
      palette.canyonCrag,
      palette,
      { radialSegments: 20, subtleEdges: true, bevel: 0.05 },
    );
    buttress.position.set(Math.cos(a) * 3.95, 1.2 + 3.1, Math.sin(a) * 3.95);
    root.add(buttress);

    const bCap = createIwaBeehiveDome(palette, 1.05, 1.45, 3, { terracottaTip: true });
    bCap.position.set(Math.cos(a) * 3.95, 7.4, Math.sin(a) * 3.95);
    root.add(bCap);
  }

  // Grand arched cliff entrance facing +Z with flanked red-ochre Iwagakure banners
  const entry = createIwaArchedPortal(palette, 2.25, 3.35, 1.05, 'Tsuchikage_Entry', {
    withTerracottaHood: true,
    withSteps: true,
  });
  entry.position.set(0, 1.28, 4.45);
  root.add(entry);

  for (const sx of [-1, 1]) {
    const banner = createIwaBanner(palette, 0.78, 2.65, 'Tsuchikage_Banner');
    banner.position.set(sx * 2.1, 3.85, 4.65);
    root.add(banner);

    const lamp = createIwaLantern(palette, 1.0);
    lamp.position.set(sx * 1.68, 4.4, 4.82);
    root.add(lamp);

    // Alpine moss scrub hugging the massive carved rock cliff foundation
    const cliffScrub = createIwaShrubCluster(palette, 0.88, sx > 0 ? 11 : 29);
    cliffScrub.position.set(sx * 4.55, 1.32, 2.35);
    root.add(cliffScrub);
  }

  // Middle Cylindrical Council Drum + Iconic Cantilevered Overhanging Side Turret Pods!
  const midTier = new THREE.Group();
  midTier.name = 'Tsuchikage_Council_Tier';

  const midDrum = createBeveledIwaDrumMesh(
    3.48,
    3.85,
    4.6,
    palette.strataStone,
    palette,
    { name: 'Tsuchikage_Council_Drum', radialSegments: 32, bevel: 0.06 },
  );
  midDrum.position.y = 6.75 + 2.3;
  midTier.add(midDrum);

  const midWin = makeIwaMesh(
    new THREE.CylinderGeometry(3.64, 3.74, 1.55, 32, 1, true),
    palette.slitWindow,
    palette,
    { noEdges: true },
  );
  midWin.position.y = 9.25;
  midTier.add(midWin);

  const balconyRim = createBeveledIwaDrumMesh(
    4.12,
    3.75,
    0.55,
    palette.stoneLight,
    palette,
    { radialSegments: 32, subtleEdges: true, bevel: 0.05 },
  );
  balconyRim.position.y = 11.45;
  midTier.add(balconyRim);

  // Carved stone parapet battlements ringing the Tsuchikage Council balcony
  for (let i = 0; i < 16; i++) {
    const ma = (i / 16) * Math.PI * 2;
    const merlon = createBeveledIwaBlockMesh(
      0.46,
      0.42,
      0.24,
      palette.stoneLight,
      palette,
      { noEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    merlon.position.set(Math.cos(ma) * 3.92, 11.92, Math.sin(ma) * 3.92);
    merlon.rotation.y = -ma + Math.PI * 0.5;
    midTier.add(merlon);
  }

  // Four asymmetric cantilevered side watch turret pods (signature silhouette from reference!)
  for (const [ang, rOff, yPos, sc] of [
    [0.16, 3.78, 9.65, 1.26],
    [Math.PI - 0.2, 3.72, 8.95, 1.1],
    [-Math.PI * 0.5, 3.68, 9.25, 1.02],
    [Math.PI * 0.72, 3.64, 10.15, 0.86],
  ]) {
    const pod = createCantileverTurretPod(palette, 0.92 * sc, 2.95 * sc);
    pod.position.set(Math.cos(ang) * rOff, yPos, Math.sin(ang) * rOff);
    midTier.add(pod);
  }

  root.add(midTier);
  addExplode(explodeLayers, midTier, 1.6);

  // Upper Tsuchikage Stepped Conical Beehive Crown + Crimson '土' Crest + Summit Beacon!
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Tsuchikage_Summit_Crown';

  const collarDrum = createBeveledIwaDrumMesh(
    3.22,
    3.38,
    2.45,
    palette.beehiveStone,
    palette,
    { name: 'Tsuchikage_Crest_Collar', radialSegments: 32, bevel: 0.05 },
  );
  collarDrum.position.y = 11.72 + 1.225;
  crownGroup.add(collarDrum);

  const collarWin = makeIwaMesh(
    new THREE.CylinderGeometry(3.32, 3.35, 0.92, 32, 1, true),
    palette.slitWindow,
    palette,
    { noEdges: true },
  );
  collarWin.position.y = 12.95;
  crownGroup.add(collarWin);

  // Signature Stepped Beehive Conical Stone Spire Dome
  const mainDome = createIwaBeehiveDome(palette, 3.52, 5.45, 7, {
    terracottaTip: true,
    withFinial: true,
    name: 'Tsuchikage_Beehive_Crown',
  });
  mainDome.position.y = 14.15;
  crownGroup.add(mainDome);

  // Bold Crimson '土' (Earth) Crest Medallion proudly mounted on the front dome collar!
  const crest = createEarthCrestMedallion(palette, 1.18, 'Tsuchikage_Earth_Crest');
  crest.position.set(0, 15.35, 3.22);
  crownGroup.add(crest);

  // Glowing golden-amber summit beacon orb
  const beacon = makeIwaMesh(
    new THREE.SphereGeometry(0.28, 14, 12),
    palette.lanternGlow,
    palette,
    { name: 'Tsuchikage_Summit_Beacon', noEdges: true },
  );
  beacon.position.y = 20.65;
  crownGroup.add(beacon);
  animatedBeacons.push(beacon);

  root.add(crownGroup);
  addExplode(explodeLayers, crownGroup, 3.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 2. Tall Stepped Beehive Rock Tower (1x1 cell = 4m x 4m, H ~15.8m)
 * Iconic slender Iwagakure terraced stone tower rising from a flared rock base to a terracotta peak.
 */
function buildSteppedBeehiveTower(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Stepped_Beehive_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rockBase = createBeveledIwaDrumMesh(
    1.78,
    1.96,
    2.2,
    palette.canyonCrag,
    palette,
    { radialSegments: 24, subtleEdges: true, bevel: 0.06 },
  );
  rockBase.position.y = 1.1;
  root.add(rockBase);

  const shaft = createBeveledIwaDrumMesh(
    1.38,
    1.72,
    8.8,
    palette.strataStone,
    palette,
    { name: 'Beehive_Tower_Shaft', radialSegments: 28, bevel: 0.05 },
  );
  shaft.position.y = 2.2 + 4.4;
  root.add(shaft);
  addIwaStoneBands(root, palette, 1.56, 3.4, 10.2, 1.5, 28);

  for (const wy of [4.6, 7.6, 9.9]) {
    const r = THREE.MathUtils.lerp(1.72, 1.38, (wy - 2.2) / 8.8) + 0.04;
    const win = makeIwaMesh(
      new THREE.CylinderGeometry(r, r + 0.02, 0.92, 28, 1, true),
      palette.slitWindow,
      palette,
      { noEdges: true },
    );
    win.position.y = wy;
    root.add(win);
  }

  const door = createIwaArchedPortal(palette, 0.92, 1.68, 0.45, 'Tower_Door', {
    withTerracottaHood: true,
  });
  door.position.set(0, 0.12, 1.78);
  root.add(door);

  // Cantilevered lookout pod clinging to upper right side
  const sidePod = createCantileverTurretPod(palette, 0.56, 2.05);
  sidePod.position.set(1.42, 8.65, 0.35);
  root.add(sidePod);

  const shrub = createIwaShrubCluster(palette, 0.62, 19);
  shrub.position.set(-1.35, 2.15, 1.05);
  root.add(shrub);

  // Tall stepped beehive conical roof cap
  const crown = new THREE.Group();
  const dome = createIwaBeehiveDome(palette, 1.62, 4.4, 6, {
    terracottaTip: true,
    withFinial: true,
  });
  dome.position.y = 11.0;
  crown.add(dome);
  root.add(crown);
  addExplode(explodeLayers, crown, 2.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 3. Twin-Spire Citadel Cluster (2x1 cells = 8m x 4m, H ~14.2m)
 * Two staggered Iwagakure beehive rock towers linked high above by an arched stone skywalk!
 */
function buildTwinSpireCitadel(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Twin_Spire_Cluster';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledIwaBlockMesh(
    7.8,
    0.36,
    3.82,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  pad.position.y = 0.18;
  root.add(pad);

  for (const [sx, h, baseR, topR] of [
    [-2.05, 9.6, 1.68, 1.32],
    [2.05, 7.6, 1.56, 1.24],
  ]) {
    const g = new THREE.Group();
    g.position.set(sx, 0, 0);
    root.add(g);

    const drum = createBeveledIwaDrumMesh(
      topR,
      baseR,
      h,
      palette.strataStone,
      palette,
      { name: 'Twin_Spire_Drum', radialSegments: 28, bevel: 0.05 },
    );
    drum.position.y = 0.36 + h * 0.5;
    g.add(drum);
    addIwaStoneBands(g, palette, (topR + baseR) * 0.5, 2.0, h - 0.6, 1.6, 28);

    const win = makeIwaMesh(
      new THREE.CylinderGeometry(topR + 0.08, topR + 0.14, 1.1, 28, 1, true),
      palette.slitWindow,
      palette,
      { noEdges: true },
    );
    win.position.y = h * 0.68;
    g.add(win);

    const door = createIwaArchedPortal(palette, 0.9, 1.58, 0.42);
    door.position.set(0, 0.34, baseR - 0.06);
    g.add(door);

    const dome = createIwaBeehiveDome(palette, topR + 0.24, 3.8, 6, {
      terracottaTip: true,
      withFinial: true,
    });
    dome.position.set(sx, 0.36 + h, 0);
    root.add(dome);
    addExplode(explodeLayers, dome, 2.2);
  }

  // Elevated carved stone arch skywalk linking both spires at y = 5.6m
  const bridgeGroup = new THREE.Group();
  const archSpan = new THREE.Shape();
  archSpan.moveTo(-1.7, 4.45);
  archSpan.lineTo(-1.7, 5.88);
  archSpan.lineTo(1.7, 5.88);
  archSpan.lineTo(1.7, 4.45);
  archSpan.lineTo(1.22, 4.45);
  archSpan.absarc(0, 4.45, 1.22, 0, Math.PI, false);
  archSpan.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archSpan, {
    depth: 1.32,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 18,
  });
  archGeo.translate(0, 0, -0.66);
  const archBridge = makeIwaMesh(archGeo, palette.stoneLight, palette, {
    subtleEdges: true,
    name: 'TwinSpire_Arched_Skywalk',
  });
  bridgeGroup.add(archBridge);

  for (const sz of [-0.62, 0.62]) {
    const rail = createBeveledIwaBlockMesh(
      3.25,
      0.54,
      0.16,
      palette.strataStone,
      palette,
      { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    rail.position.set(0, 6.15, sz);
    bridgeGroup.add(rail);
  }

  const lantern = createIwaLantern(palette, 0.78);
  lantern.position.set(0, 6.62, 0.65);
  bridgeGroup.add(lantern);

  root.add(bridgeGroup);
  addExplode(explodeLayers, bridgeGroup, 1.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 4. Canyon Waterfall Crag (2x2 cells = 8m x 8m, H ~17.5m)
 * Dramatic stratified vertical rock pillar with shimmering silver-blue waterfall & mist pool.
 */
function buildCanyonWaterfallCrag(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Canyon_Waterfall_Crag';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const mainCrag = createIwaCanyonCrag(palette, {
    baseRadius: 3.65,
    topRadius: 2.05,
    height: 17.2,
    radialSegs: 14,
    heightSegs: 10,
    seed: 41,
    withWaterfall: true,
    name: 'Primary_Waterfall_Cliff',
  });
  mainCrag.position.set(-0.35, 0, -0.35);
  root.add(mainCrag);

  const shoulderCrag = createIwaCanyonCrag(palette, {
    baseRadius: 2.15,
    topRadius: 1.15,
    height: 10.6,
    radialSegs: 12,
    heightSegs: 8,
    seed: 73,
    name: 'Secondary_Canyon_Shoulder',
  });
  shoulderCrag.position.set(2.05, 0, 1.15);
  root.add(shoulderCrag);

  // Mid-cliff stratified cascade splash ledges nestled organically into the waterfall channel
  for (const [lx, ly, lz, sx, sy, sz, seed] of [
    [-0.35, 11.4, 1.68, 0.86, 0.42, 0.62, 101],
    [-0.28, 6.2, 1.96, 0.98, 0.48, 0.72, 117],
  ] as const) {
    const ledge = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      style: 'canyon',
      seed,
      withMossCap: true,
      mossSpecies: 'iwaJuniper',
    });
    ledge.position.set(lx, ly, lz);
    root.add(ledge);

    for (const [fx, fz, fr] of [
      [-0.22, 0.34, 0.24],
      [0.14, 0.38, 0.28],
    ] as const) {
      const foam = makeIwaMesh(
        new THREE.SphereGeometry(fr, 12, 10),
        palette.mistHaze,
        palette,
        { noEdges: true, castShadow: false },
      );
      foam.scale.set(1.15, 0.72, 0.92);
      foam.position.set(lx + fx, ly + sy * 0.46, lz + fz);
      root.add(foam);
    }
  }

  // Shimmering tiered plunge pool + foam impact ring at waterfall base
  const pool = createBeveledIwaDrumMesh(
    2.28,
    2.42,
    0.18,
    palette.waterfall,
    palette,
    { radialSegments: 28, noEdges: true, castShadow: false, bevel: 0.025 },
  );
  pool.position.set(-0.2, 0.09, 2.32);
  root.add(pool);

  const plungeFoam = makeIwaMesh(
    new THREE.TorusGeometry(0.92, 0.14, 8, 22),
    palette.mistHaze,
    palette,
    { noEdges: true, castShadow: false },
  );
  plungeFoam.rotation.x = Math.PI / 2;
  plungeFoam.position.set(-0.28, 0.2, 2.08);
  root.add(plungeFoam);

  // Chiseled river-washed canyon boulders ringing the plunge pool & crag toes
  for (const [bx, bz, rx, ry, rz, seed] of [
    [-2.42, 2.08, 0.92, 0.68, 0.78, 13],
    [-1.48, 3.22, 0.66, 0.44, 0.58, 29],
    [0.92, 3.26, 0.72, 0.52, 0.62, 43],
    [1.82, 2.55, 0.85, 0.62, 0.72, 59],
    [-3.15, -1.35, 1.05, 0.82, 0.92, 71],
    [2.75, -0.78, 0.95, 0.76, 0.84, 83],
  ] as const) {
    const boulder = buildAAARock({
      rx,
      ry,
      rz,
      style: 'canyon',
      seed,
      withMossCap: true,
      mossSpecies: 'iwaJuniper',
    });
    boulder.position.set(bx, ry * 0.82, bz);
    root.add(boulder);
  }

  // Lush water-edge reeds, ferns & canyon scrub around the plunge pool
  for (const [rx, rz, sc, seed] of [
    [-1.95, 2.86, 0.95, 17],
    [1.45, 2.95, 0.88, 31],
    [-0.85, 3.42, 0.82, 49],
  ] as const) {
    const reed = buildAAACanalReedTussock(sc, seed);
    reed.position.set(rx, 0.06, rz);
    root.add(reed);
  }

  for (const [fx, fz, sc, seed] of [
    [-2.58, 1.32, 0.86, 23],
    [2.32, 2.12, 0.82, 37],
  ] as const) {
    const fern = buildAAARainforestFern(sc, seed);
    fern.position.set(fx, 0.28, fz);
    root.add(fern);
  }

  // Carved Iwagakure cliffside wayfarer shrine & stone lanterns tucked against the secondary shoulder base
  const shrinePad = createBeveledIwaBlockMesh(1.65, 0.24, 1.35, palette.cobblePlaza, palette, {
    cornerRadius: 0.08,
    bevel: 0.03,
    subtleEdges: true,
  });
  shrinePad.position.set(2.38, 0.12, 2.58);
  shrinePad.rotation.y = -0.35;
  root.add(shrinePad);

  const shrineArch = createIwaArchedPortal(palette, 0.72, 1.18, 0.44, 'Waterfall_Shrine_Niche');
  shrineArch.position.set(2.26, 0.24, 2.38);
  shrineArch.rotation.y = -0.35;
  root.add(shrineArch);

  const shrineCap = createIwaTerracottaHipRoof(palette, 1.32, 1.05, 0.48, 'Waterfall_Shrine_Cap');
  shrineCap.position.set(2.26, 1.46, 2.38);
  shrineCap.rotation.y = -0.35;
  root.add(shrineCap);

  // Small arched cedar viewing footbridge crossing the front lip of the plunge pool
  const bridgeDeck = createBeveledIwaBlockMesh(2.55, 0.14, 0.82, palette.woodTimber, palette, {
    cornerRadius: 0.04,
    bevel: 0.02,
    subtleEdges: true,
  });
  bridgeDeck.position.set(-0.22, 0.46, 3.18);
  root.add(bridgeDeck);

  for (const bx of [-1.25, 0.82]) {
    const abutment = createBeveledIwaBlockMesh(0.46, 0.46, 0.94, palette.stoneDark, palette, {
      cornerRadius: 0.04,
      bevel: 0.025,
    });
    abutment.position.set(bx, 0.23, 3.18);
    root.add(abutment);

    const post = createBeveledIwaBlockMesh(0.11, 0.76, 0.11, palette.woodTimber, palette, {
      cornerRadius: 0.02,
      bevel: 0.012,
      noEdges: true,
    });
    post.position.set(bx, 0.84, 3.54);
    root.add(post);
  }

  const bridgeRail = createBeveledIwaBlockMesh(2.32, 0.08, 0.09, palette.woodTimber, palette, {
    cornerRadius: 0.02,
    bevel: 0.01,
    noEdges: true,
  });
  bridgeRail.position.set(-0.22, 1.18, 3.54);
  root.add(bridgeRail);

  const poolLantern = createIwaLantern(palette, 0.86);
  poolLantern.position.set(1.42, 0.96, 3.16);
  root.add(poolLantern);

  // Wind-sculpted AAA bonsai canyon junipers perched dramatically on the shoulder & upper cliff brow!
  const shoulderJuniper = buildAAACanyonJuniper({ scale: 0.86, seed: 27, highDetail: true });
  shoulderJuniper.position.set(1.88, 10.18, 1.05);
  shoulderJuniper.rotation.y = 0.65;
  root.add(shoulderJuniper);

  const cliffJuniper = buildAAACanyonJuniper({ scale: 0.68, seed: 63, highDetail: false });
  cliffJuniper.position.set(-1.35, 16.55, -0.55);
  cliffJuniper.rotation.y = -1.1;
  root.add(cliffJuniper);

  const scrub = createIwaShrubCluster(palette, 0.85, 27);
  scrub.position.set(2.45, 10.22, 1.32);
  root.add(scrub);

  const mist = createIwaMistCluster(palette, 3.7, 2.45, 1.48, 15);
  mist.position.set(-0.25, 0.38, 2.45);
  root.add(mist);
  addExplode(explodeLayers, mist, 1.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 5. Carved Cliff Plateau Terrace (2x2 cells = 8m x 8m, H ~6.4m)
 * Massive stepped canyon bedrock terrace with recessed stone foundation arches, stairs & shrubs.
 */
function buildCliffPlateauTerrace(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Cliff_Plateau_Terrace';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rockMass = createBeveledIwaBlockMesh(
    7.72,
    4.65,
    7.72,
    palette.canyonCrag,
    palette,
    { name: 'Plateau_Rock_Mass', subtleEdges: true, cornerRadius: 0.24, bevel: 0.08 },
  );
  rockMass.position.y = 2.325;
  root.add(rockMass);

  // Three carved stone foundation arches recessed along front face
  for (const ax of [-2.35, 0, 2.35]) {
    const arch = createIwaArchedPortal(palette, 1.38, 2.45, 0.45);
    arch.position.set(ax, 0.05, 3.84);
    root.add(arch);
  }

  // Stepped stone flagstone terrace deck + perimeter parapet
  const topDeck = createBeveledIwaBlockMesh(
    7.92,
    0.36,
    7.92,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.16, bevel: 0.045 },
  );
  topDeck.position.y = 4.83;
  root.add(topDeck);

  // Repeating arched stone balustrade along front & side edges
  const railGroup = new THREE.Group();
  for (let i = -3; i <= 3; i++) {
    const post = createBeveledIwaBlockMesh(
      0.32,
      1.05,
      0.36,
      palette.stoneLight,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    post.position.set(i * 1.18, 5.52, 3.68);
    railGroup.add(post);
  }
  const coping = createBeveledIwaBlockMesh(
    7.82,
    0.22,
    0.48,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.03 },
  );
  coping.position.set(0, 6.12, 3.68);
  railGroup.add(coping);

  const shrub = createIwaShrubCluster(palette, 0.95, 35);
  shrub.position.set(-2.65, 5.02, 2.45);
  railGroup.add(shrub);

  const lamp = createIwaLantern(palette, 0.85);
  lamp.position.set(2.95, 6.42, 3.68);
  railGroup.add(lamp);

  root.add(railGroup);
  addExplode(explodeLayers, railGroup, 1.5);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 6. Arched Cliff Colonnade Wall (2x1 cells = 8m x 4m, H ~5.2m)
 * Signature foreground feature from the Iwagakure reference: stone cliff parapet lined with
 * repeating open arches, weathered terrace walk, and alpine shrubbery tucked behind the rail!
 */
function buildCurvedArcadeParapet(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Arched_Colonnade_Wall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Heavy battered rock foundation cliff ledge
  const rockBase = createBeveledIwaBlockMesh(
    7.86,
    2.65,
    3.62,
    palette.canyonCrag,
    palette,
    { subtleEdges: true, cornerRadius: 0.18, bevel: 0.06 },
  );
  rockBase.position.y = 1.325;
  root.add(rockBase);

  const walkDeck = createBeveledIwaBlockMesh(
    7.92,
    0.28,
    3.74,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  walkDeck.position.y = 2.79;
  root.add(walkDeck);

  // Iconic foreground arched stone colonnade parapet (true semicircular stone arches like the reference!)
  const arcade = new THREE.Group();
  const archWall = new THREE.Shape();
  archWall.moveTo(-3.92, 0);
  archWall.lineTo(3.92, 0);
  archWall.lineTo(3.92, 2.02);
  archWall.lineTo(-3.92, 2.02);
  archWall.closePath();

  const bays = 6;
  const baySpacing = 7.1 / bays;
  for (let i = 0; i < bays; i++) {
    const cx = -3.55 + (i + 0.5) * baySpacing;
    const r = 0.42;
    const hole = new THREE.Path();
    hole.moveTo(cx - r, 0.24);
    hole.lineTo(cx - r, 1.18);
    hole.absarc(cx, 1.18, r, Math.PI, 0, true);
    hole.lineTo(cx + r, 0.24);
    hole.closePath();
    archWall.holes.push(hole);
  }

  const arcadeGeo = new THREE.ExtrudeGeometry(archWall, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 16,
  });
  arcadeGeo.translate(0, 2.92, 1.21);
  const arcadeMesh = makeIwaMesh(arcadeGeo, palette.strataStone, palette, {
    name: 'Colonnade_Arched_Parapet',
    subtleEdges: true,
  });
  arcade.add(arcadeMesh);

  // Carved lower cliff buttress piers reinforcing the colonnade face
  for (const bx of [-3.55, -1.18, 1.18, 3.55]) {
    const pier = createBeveledIwaBlockMesh(
      0.46,
      2.68,
      0.34,
      palette.stoneDark,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    pier.position.set(bx, 1.34, 1.88);
    arcade.add(pier);
  }

  // Stepped carved stone cornice & dark-stone coping cap (authentic weathered stone finish)
  const lintel = createBeveledIwaBlockMesh(
    7.94,
    0.26,
    0.78,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.06, bevel: 0.035 },
  );
  lintel.position.set(0, 5.02, 1.48);
  arcade.add(lintel);

  const coping = createBeveledIwaBlockMesh(
    7.98,
    0.12,
    0.84,
    palette.stoneDark,
    palette,
    { noEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  coping.position.set(0, 5.2, 1.48);
  arcade.add(coping);

  for (const lx of [-2.45, 2.45]) {
    const lamp = createIwaLantern(palette, 0.72);
    lamp.position.set(lx, 5.45, 1.48);
    arcade.add(lamp);
  }

  // Lush cliff greenery spilling along the terrace behind the stone arcade
  for (const [sx, sz, r, sd] of [
    [-2.4, -0.55, 0.96, 5],
    [0.2, -0.75, 1.12, 13],
    [2.55, -0.45, 0.92, 29],
  ]) {
    const bush = createIwaShrubCluster(palette, r, sd);
    bush.position.set(sx, 2.92, sz);
    arcade.add(bush);
  }

  root.add(arcade);
  addExplode(explodeLayers, arcade, 1.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 7. Beehive Stone House (1x1 cell = 4m x 4m, H ~6.6m)
 * Classic Iwagakure stepped conical stone residential home with terracotta peak & hearth glow!
 */
function buildBeehiveStoneHouse(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Beehive_Stone_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledIwaBlockMesh(
    3.84,
    0.32,
    3.84,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  pad.position.y = 0.16;
  root.add(pad);

  const lowerWall = createBeveledIwaDrumMesh(
    1.56,
    1.72,
    2.35,
    palette.strataStone,
    palette,
    { name: 'Beehive_House_Base', radialSegments: 28, bevel: 0.045 },
  );
  lowerWall.position.set(0, 0.32 + 1.175, -0.1);
  root.add(lowerWall);

  const win = makeIwaMesh(
    new THREE.CylinderGeometry(1.66, 1.7, 0.88, 28, 1, true),
    palette.slitWindow,
    palette,
    { noEdges: true },
  );
  win.position.set(0, 1.85, -0.1);
  root.add(win);

  const door = createIwaArchedPortal(palette, 0.94, 1.68, 0.44, 'House_Door', {
    withTerracottaHood: true,
    withSteps: true,
  });
  door.position.set(0, 0.3, 1.54);
  root.add(door);

  const lamp = createIwaLantern(palette, 0.65);
  lamp.position.set(0.82, 1.88, 1.72);
  root.add(lamp);

  const bush = createIwaShrubCluster(palette, 0.55, 43);
  bush.position.set(-1.32, 0.32, 1.25);
  root.add(bush);

  // Terracotta water jar & slender stone hearth flue beside the beehive house
  const jar = createBeveledIwaDrumMesh(
    0.14,
    0.22,
    0.48,
    palette.terracottaRoof,
    palette,
    { radialSegments: 14, noEdges: true, bevel: 0.025 },
  );
  jar.position.set(1.18, 0.56, 1.36);
  root.add(jar);

  const chimney = createBeveledIwaDrumMesh(
    0.16,
    0.22,
    1.55,
    palette.stoneDark,
    palette,
    { radialSegments: 14, subtleEdges: true, bevel: 0.025 },
  );
  chimney.position.set(-1.12, 3.65, -0.82);
  root.add(chimney);

  // Iconic stepped beehive conical stone roof
  const roof = createIwaBeehiveDome(palette, 1.74, 3.85, 6, {
    terracottaTip: true,
    withFinial: true,
    name: 'Beehive_House_Dome',
  });
  roof.position.set(0, 2.66, -0.1);
  root.add(roof);
  addExplode(explodeLayers, roof, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 8. Clustered Crag Dwellings (2x1 cells = 8m x 4m, H ~7.8m)
 * Organic trio of staggered Iwagakure beehive stone huts fused into a carved bedrock ridge.
 */
function buildClusteredCragDwellings(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Clustered_Crag_Houses';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const ridge = createBeveledIwaBlockMesh(
    7.76,
    1.35,
    3.68,
    palette.canyonCrag,
    palette,
    { subtleEdges: true, cornerRadius: 0.2, bevel: 0.06 },
  );
  ridge.position.y = 0.675;
  root.add(ridge);

  // Three staggered beehive stone huts rising at distinct heights
  const huts: Array<[number, number, number, number, number]> = [
    [-2.35, -0.15, 1.42, 2.35, 3.3],
    [0.05, 0.1, 1.56, 2.75, 3.7],
    [2.45, -0.2, 1.32, 1.95, 2.95],
  ];

  for (const [hx, hz, rad, bodyH, domeH] of huts) {
    const body = createBeveledIwaDrumMesh(
      rad * 0.92,
      rad,
      bodyH,
      palette.strataStone,
      palette,
      { radialSegments: 24, subtleEdges: true, bevel: 0.04 },
    );
    body.position.set(hx, 1.35 + bodyH * 0.5, hz);
    root.add(body);

    const win = makeIwaMesh(
      new THREE.CylinderGeometry(rad * 0.98, rad, 0.78, 24, 1, true),
      palette.slitWindow,
      palette,
      { noEdges: true },
    );
    win.position.set(hx, 1.35 + bodyH * 0.62, hz);
    root.add(win);

    const door = createIwaArchedPortal(palette, 0.78, 1.38, 0.36);
    door.position.set(hx, 1.32, hz + rad - 0.05);
    root.add(door);

    const dome = createIwaBeehiveDome(palette, rad * 1.05, domeH, 5, {
      terracottaTip: true,
    });
    dome.position.set(hx, 1.35 + bodyH, hz);
    root.add(dome);
    addExplode(explodeLayers, dome, 1.8);
  }

  // Front carved stone steps ascending the crag ridge
  for (let i = 0; i < 4; i++) {
    const step = createBeveledIwaBlockMesh(
      1.65,
      0.28,
      0.36,
      palette.stoneLight,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    step.position.set(0.05, 0.16 + i * 0.3, 1.95 - i * 0.12);
    root.add(step);
  }

  const shrub = createIwaShrubCluster(palette, 0.68, 51);
  shrub.position.set(-3.2, 1.35, 1.15);
  root.add(shrub);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 9. Terraced Clan Manor (2x2 cells = 8m x 8m, H ~9.4m)
 * Noble Earth-country walled rock compound with stepped ziggurat pavilion, side beehive turret,
 * arched loggia veranda, stone courtyard & alpine garden!
 */
function buildTerracedClanManor(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Terraced_Clan_Manor';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledIwaBlockMesh(
    7.84,
    0.4,
    7.84,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.16, bevel: 0.045 },
  );
  plinth.position.y = 0.2;
  root.add(plinth);

  // Rear two-tiered stepped ziggurat stone residence
  const hallLower = createBeveledIwaBlockMesh(
    5.25,
    3.45,
    3.45,
    palette.strataStone,
    palette,
    { name: 'Manor_Main_Hall', cornerRadius: 0.14, bevel: 0.05 },
  );
  hallLower.position.set(0.7, 0.4 + 1.725, -1.65);
  root.add(hallLower);

  const hallWin = createBeveledIwaBlockMesh(
    4.45,
    1.12,
    3.54,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  hallWin.position.set(0.7, 2.65, -1.65);
  root.add(hallWin);

  // Stepped upper stone clerestory + sculpted 3D terracotta hipped cap
  const upperTier = new THREE.Group();
  const hallUpper = createBeveledIwaBlockMesh(
    4.2,
    1.75,
    2.65,
    palette.beehiveStone,
    palette,
    { subtleEdges: true, cornerRadius: 0.12, bevel: 0.045 },
  );
  hallUpper.position.set(0.7, 3.85 + 0.875, -1.65);
  upperTier.add(hallUpper);

  const hipRoof = createIwaTerracottaHipRoof(palette, 4.55, 2.95, 1.65, 'Manor_Upper_Hip_Roof');
  hipRoof.position.set(0.7, 5.58, -1.65);
  upperTier.add(hipRoof);
  root.add(upperTier);
  addExplode(explodeLayers, upperTier, 2.0);

  // Left flanking Beehive Clan Watch Turret
  const turret = createBeveledIwaDrumMesh(
    1.38,
    1.54,
    5.2,
    palette.strataStone,
    palette,
    { name: 'Manor_Clan_Turret', radialSegments: 28, bevel: 0.05 },
  );
  turret.position.set(-2.35, 0.4 + 2.6, -0.85);
  root.add(turret);

  const turretDome = createIwaBeehiveDome(palette, 1.54, 3.45, 5, {
    terracottaTip: true,
    withFinial: true,
  });
  turretDome.position.set(-2.35, 5.6, -0.85);
  root.add(turretDome);
  addExplode(explodeLayers, turretDome, 2.4);

  // Arched front veranda entry facing the courtyard
  const hallDoor = createIwaArchedPortal(palette, 1.35, 2.05, 0.45, 'Manor_Door', {
    withTerracottaHood: true,
  });
  hallDoor.position.set(0.7, 0.38, 0.12);
  root.add(hallDoor);

  // Low stone courtyard enclosure walls with terracotta coping caps + arched estate gate
  const wallH = 1.42;
  for (const [wx, wz, ww, wd] of [
    [3.56, 1.1, 0.42, 5.1],
    [-3.56, 2.1, 0.42, 3.1],
    [-2.0, 3.52, 3.0, 0.42],
    [2.52, 3.52, 2.1, 0.42],
  ]) {
    const w = createBeveledIwaBlockMesh(
      ww,
      wallH,
      wd,
      palette.strataStone,
      palette,
      { subtleEdges: true, cornerRadius: 0.05, bevel: 0.03 },
    );
    w.position.set(wx, 0.4 + wallH * 0.5, wz);
    root.add(w);

    const cap = createBeveledIwaBlockMesh(
      ww + 0.12,
      0.12,
      wd + 0.12,
      palette.terracottaRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    cap.position.set(wx, 0.4 + wallH + 0.06, wz);
    root.add(cap);
  }

  const gate = createIwaArchedPortal(palette, 1.55, 2.25, 0.62, 'Manor_Courtyard_Gate', {
    withTerracottaHood: true,
    withSteps: true,
  });
  gate.position.set(0.55, 0.36, 3.52);
  root.add(gate);

  // Courtyard rock garden & stone lantern
  const shrub = createIwaShrubCluster(palette, 0.85, 61);
  shrub.position.set(-1.95, 0.4, 2.0);
  root.add(shrub);

  const rock = createIwaCanyonCrag(palette, {
    baseRadius: 0.72,
    topRadius: 0.32,
    height: 1.15,
    radialSegs: 10,
    heightSegs: 5,
    seed: 12,
  });
  rock.position.set(2.05, 0.38, 1.95);
  root.add(rock);

  const lantern = createIwaLantern(palette, 0.8);
  lantern.position.set(2.45, 1.1, 1.25);
  root.add(lantern);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 10. Cliffside Step-House (1x1 cell = 4m x 4m, H ~7.4m)
 * Vertical rock dwelling stacked over an arched stone undercroft with upper terrace balcony.
 */
function buildCliffsideStepHouse(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Cliffside_Step_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped sedimentary rock foundation & terraced stone undercroft bastion
  const plinth = createBeveledIwaBlockMesh(
    3.86,
    0.34,
    3.86,
    palette.stoneDark,
    palette,
    { subtleEdges: true, cornerRadius: 0.18, bevel: 0.045 },
  );
  plinth.position.y = 0.17;
  root.add(plinth);

  const base = createBeveledIwaBlockMesh(
    3.64,
    2.12,
    3.64,
    palette.canyonCrag,
    palette,
    { subtleEdges: true, cornerRadius: 0.16, bevel: 0.05 },
  );
  base.position.y = 0.32 + 1.06;
  root.add(base);

  // Corner tapered stone buttresses + horizontal carved terrace parapet coping
  for (const sx of [-1.72, 1.72]) {
    for (const sz of [-1.72, 1.72]) {
      const pier = createBeveledIwaBlockMesh(0.42, 2.38, 0.42, palette.stoneDark, palette, {
        subtleEdges: true,
        cornerRadius: 0.06,
        bevel: 0.03,
      });
      pier.position.set(sx, 0.32 + 1.19, sz);
      root.add(pier);
    }
  }

  const terraceLip = createBeveledIwaBlockMesh(3.84, 0.18, 3.84, palette.strataStone, palette, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.03,
  });
  terraceLip.position.y = 2.44;
  root.add(terraceLip);

  // Arched recessed ground doorway with carved stone steps, bracketed glowing lantern & glowing side windows
  const arch = createIwaArchedPortal(palette, 1.25, 1.85, 0.48, 'StepHouse_Arch', {
    withSteps: true,
  });
  arch.position.set(-0.24, 0.18, 1.82);
  root.add(arch);

  const entryArm = createBeveledIwaBlockMesh(0.08, 0.08, 0.34, palette.ironDark, palette, {
    noEdges: true,
    cornerRadius: 0.015,
    bevel: 0.01,
  });
  entryArm.position.set(-1.14, 2.02, 1.86);
  root.add(entryArm);

  const entryLamp = createIwaLantern(palette, 0.68);
  entryLamp.position.set(-1.14, 1.74, 1.96);
  root.add(entryLamp);

  // Side recessed glowing canyon windows framed in timber & stone sills
  for (const [wx, wz, rotY] of [
    [-1.84, 0.25, -Math.PI / 2],
    [1.84, -0.35, Math.PI / 2],
    [0.0, -1.84, Math.PI],
  ] as const) {
    const winFrame = createBeveledIwaBlockMesh(0.86, 0.78, 0.14, palette.woodTimber, palette, {
      cornerRadius: 0.02,
      bevel: 0.015,
      subtleEdges: true,
    });
    winFrame.position.set(wx, 1.48, wz);
    winFrame.rotation.y = rotY;
    root.add(winFrame);

    const winGlow = createBeveledIwaBlockMesh(0.68, 0.58, 0.08, palette.lanternGlow, palette, {
      cornerRadius: 0.015,
      bevel: 0.01,
      noEdges: true,
    });
    winGlow.position.set(wx + Math.sin(rotY) * 0.05, 1.48, wz + Math.cos(rotY) * 0.05);
    winGlow.rotation.y = rotY;
    root.add(winGlow);
  }

  // Carved exterior rock stairs climbing up the front-right corner to the 2nd-story terrace deck
  for (let i = 0; i < 6; i++) {
    const stepH = 0.36 + i * 0.34;
    const step = createBeveledIwaBlockMesh(0.64, stepH, 0.32, palette.strataStone, palette, {
      subtleEdges: true,
      cornerRadius: 0.03,
      bevel: 0.018,
    });
    step.position.set(1.24, 0.28 + stepH * 0.5, 1.78 - i * 0.28);
    root.add(step);
  }

  // Upper terrace perimeter stone parapet & cedar shade pergola framing the rooftop garden balcony
  const frontParapet = createBeveledIwaBlockMesh(2.05, 0.54, 0.18, palette.stoneDark, palette, {
    subtleEdges: true,
    cornerRadius: 0.03,
    bevel: 0.018,
  });
  frontParapet.position.set(-0.62, 2.52 + 0.27, 1.72);
  root.add(frontParapet);

  const rightParapet = createBeveledIwaBlockMesh(0.18, 0.54, 1.85, palette.stoneDark, palette, {
    subtleEdges: true,
    cornerRadius: 0.03,
    bevel: 0.018,
  });
  rightParapet.position.set(1.72, 2.52 + 0.27, -0.68);
  root.add(rightParapet);

  // Cedar pergola posts & overhead shade rafters on the right terrace landing
  for (const pz of [0.35, 1.56]) {
    const post = createBeveledIwaBlockMesh(0.11, 1.86, 0.11, palette.woodTimber, palette, {
      cornerRadius: 0.018,
      bevel: 0.012,
      subtleEdges: true,
    });
    post.position.set(1.52, 2.52 + 0.93, pz);
    root.add(post);
  }
  const pergolaBeam = createBeveledIwaBlockMesh(0.12, 0.14, 1.48, palette.woodTimber, palette, {
    cornerRadius: 0.018,
    bevel: 0.012,
  });
  pergolaBeam.position.set(1.52, 4.38, 0.95);
  root.add(pergolaBeam);

  for (let r = 0; r < 4; r++) {
    const rafter = createBeveledIwaBlockMesh(1.06, 0.08, 0.09, palette.woodTimber, palette, {
      cornerRadius: 0.012,
      bevel: 0.01,
      noEdges: true,
    });
    rafter.position.set(1.12, 4.46, 0.42 + r * 0.36);
    root.add(rafter);
  }

  // Offset upper living drum tower perched on the rock terrace with stone relief bands & chimney flue
  const upperDrum = createBeveledIwaDrumMesh(
    1.32,
    1.46,
    2.58,
    palette.strataStone,
    palette,
    { name: 'StepHouse_Upper_Drum', radialSegments: 26, bevel: 0.045 },
  );
  upperDrum.position.set(-0.24, 2.52 + 1.29, -0.26);
  root.add(upperDrum);

  const drumBandGrp = new THREE.Group();
  drumBandGrp.position.set(-0.24, 0, -0.26);
  addIwaStoneBands(drumBandGrp, palette, 1.41, 3.18, 4.46, 1.28, 24);
  root.add(drumBandGrp);

  const win = makeIwaMesh(
    new THREE.CylinderGeometry(1.4, 1.44, 0.85, 26, 1, true),
    palette.slitWindow,
    palette,
    { noEdges: true },
  );
  win.position.set(-0.24, 3.98, -0.26);
  root.add(win);

  // Carved stone timber-hooded window accents & glowing panes around the upper drum
  for (const ang of [0.22, -1.15, 1.45]) {
    const wHood = createBeveledIwaBlockMesh(0.56, 0.09, 0.24, palette.terracottaRoof, palette, {
      cornerRadius: 0.02,
      bevel: 0.01,
      noEdges: true,
    });
    wHood.position.set(-0.24 + Math.sin(ang) * 1.44, 4.38, -0.26 + Math.cos(ang) * 1.44);
    wHood.rotation.y = ang;
    root.add(wHood);
  }

  // Attached stone hearth chimney rising behind the upper drum with terracotta rain cap
  const chimney = createBeveledIwaDrumMesh(0.2, 0.26, 3.25, palette.stoneDark, palette, {
    radialSegments: 12,
    bevel: 0.02,
    subtleEdges: true,
  });
  chimney.position.set(-1.32, 2.52 + 1.625, -1.24);
  root.add(chimney);

  const chimCap = makeIwaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.32, -0.12),
        new THREE.Vector2(0.27, -0.05),
        new THREE.Vector2(0.16, 0.05),
        new THREE.Vector2(0, 0.12),
      ],
      10,
    ),
    palette.terracottaRoof,
    palette,
    {
      subtleEdges: true,
    },
  );
  chimCap.position.set(-1.32, 5.9, -1.24);
  root.add(chimCap);

  // Crimson Iwagakure heraldic pennant banner hanging down the upper drum front-left
  const banner = createIwaBanner(palette, 0.52, 1.48, 'StepHouse_Banner');
  banner.position.set(-1.18, 3.65, 0.88);
  banner.rotation.y = -0.68;
  root.add(banner);

  // Sculpted canyon juniper bonsai, terracotta clay amphorae & sedimentary boulders decorating the terrace
  const juniper = buildAAACanyonJuniper({
    scale: 0.44,
    seed: 77,
  });
  juniper.position.set(1.06, 2.52, 1.12);
  root.add(juniper);

  for (const [ax, az, r] of [
    [1.18, -0.45, 0.16],
    [1.36, -0.18, 0.13],
  ] as const) {
    const pot = createBeveledIwaDrumMesh(r * 0.72, r, r * 2.4, palette.terracottaRoof, palette, {
      radialSegments: 12,
      bevel: 0.018,
      subtleEdges: true,
    });
    pot.position.set(ax, 2.52 + r * 1.2, az);
    root.add(pot);
  }

  const terraceRock = buildAAARock({
    rx: 0.34,
    ry: 0.24,
    rz: 0.28,
    seed: 103,
    mat: palette.canyonCrag,
    style: 'canyon',
  });
  terraceRock.position.set(0.95, 2.52 + 0.21, 1.42);
  root.add(terraceRock);

  const dome = createIwaBeehiveDome(palette, 1.52, 2.42, 5, { terracottaTip: true, withFinial: true });
  dome.position.set(-0.24, 5.08, -0.26);
  root.add(dome);
  addExplode(explodeLayers, dome, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 11. Explosive Clay & Ceramics Kiln Workshop (2x1 cells = 8m x 4m, H ~7.6m)
 * Iconic Iwagakure pottery & sculpted clay shop with domed firing kiln, glowing furnace mouth,
 * smoking chimney, outdoor amphora pottery display rack, and crisp clay-vase signboard!
 */
function buildClayKilnWorkshop(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Clay_Kiln_Workshop';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledIwaBlockMesh(
    7.82,
    0.34,
    3.82,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  pad.position.y = 0.17;
  root.add(pad);

  // Left Domed Terracotta Firing Kiln + Glowing Hearth Mouth + Smoking Stack
  const kilnBase = createBeveledIwaDrumMesh(
    1.56,
    1.72,
    2.65,
    palette.strataStone,
    palette,
    { name: 'Clay_Kiln_Chamber', radialSegments: 28, bevel: 0.045 },
  );
  kilnBase.position.set(-2.15, 0.34 + 1.325, -0.1);
  root.add(kilnBase);

  const kilnMouth = createIwaArchedPortal(palette, 1.05, 1.48, 0.42);
  kilnMouth.position.set(-2.15, 0.32, 1.52);
  root.add(kilnMouth);

  const fireGlow = makeIwaMesh(
    new THREE.BoxGeometry(0.84, 0.72, 0.1),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  fireGlow.position.set(-2.15, 0.82, 1.62);
  root.add(fireGlow);

  const kilnDome = createIwaBeehiveDome(palette, 1.74, 3.2, 6, { terracottaTip: true });
  kilnDome.position.set(-2.15, 2.98, -0.1);
  root.add(kilnDome);
  addExplode(explodeLayers, kilnDome, 2.0);

  // Tall kiln chimney rising behind the dome with sculpted terracotta smoke-hood cap
  const stack = createBeveledIwaDrumMesh(
    0.32,
    0.44,
    6.4,
    palette.stoneDark,
    palette,
    { radialSegments: 16, subtleEdges: true, bevel: 0.03 },
  );
  stack.position.set(-3.25, 3.55, -1.05);
  root.add(stack);

  const stackCap = makeIwaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.46, -0.17),
        new THREE.Vector2(0.39, -0.07),
        new THREE.Vector2(0.24, 0.07),
        new THREE.Vector2(0, 0.17),
      ],
      14,
    ),
    palette.terracottaRoof,
    palette,
    { noEdges: true },
  );
  stackCap.position.set(-3.25, 6.95, -1.05);
  root.add(stackCap);

  // Stacked split kiln firewood logs beside the hearth mouth
  for (let l = 0; l < 4; l++) {
    const log = makeIwaMesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.62, 10),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    log.rotation.z = Math.PI / 2;
    log.position.set(-3.25, 0.44 + Math.floor(l / 2) * 0.14, 1.25 + (l % 2) * 0.16);
    root.add(log);
  }

  // Right Ceramic & Clay Sculpting Shopfront Hall
  const shopHall = createBeveledIwaBlockMesh(
    4.55,
    3.95,
    3.12,
    palette.strataStone,
    palette,
    { name: 'Clay_Workshop_Hall', cornerRadius: 0.14, bevel: 0.05 },
  );
  shopHall.position.set(1.22, 0.34 + 1.975, -0.1);
  root.add(shopHall);

  const shopDoor = createIwaArchedPortal(palette, 1.15, 1.98, 0.42, 'Kiln_Shop_Door', {
    withTerracottaHood: true,
  });
  shopDoor.position.set(0.25, 0.32, 1.48);
  root.add(shopDoor);

  // Timber-framed pottery display window with mullions & terracotta amphora jars outside!
  const winFrame = createBeveledIwaBlockMesh(
    1.88,
    1.32,
    0.16,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  winFrame.position.set(2.22, 1.65, 1.48);
  root.add(winFrame);

  const winGlow = makeIwaMesh(
    new THREE.BoxGeometry(1.68, 1.1, 0.1),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  winGlow.position.set(2.22, 1.65, 1.53);
  root.add(winGlow);

  for (const mx of [1.82, 2.22, 2.62]) {
    const bar = makeIwaMesh(
      new THREE.BoxGeometry(0.055, 1.14, 0.12),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    bar.position.set(mx, 1.65, 1.56);
    root.add(bar);
  }

  // Sculpted clay vases & white clay figurines lined on an outdoor timber display bench
  const bench = createBeveledIwaBlockMesh(
    1.92,
    0.14,
    0.45,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
  );
  bench.position.set(2.22, 0.78, 1.68);
  root.add(bench);

  for (let i = 0; i < 4; i++) {
    const vase = createBeveledIwaDrumMesh(
      0.09,
      0.16,
      0.36,
      i % 2 === 0 ? palette.terracottaRoof : palette.stoneLight,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.02 },
    );
    vase.position.set(1.56 + i * 0.44, 1.02, 1.68);
    root.add(vase);
  }

  // Stepped terracotta shop roof + crisp Clay Kiln Signboard mounted cleanly forward
  const roofGroup = new THREE.Group();
  const hallRoof = createBeveledIwaBlockMesh(
    4.95,
    0.32,
    3.55,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.04 },
  );
  hallRoof.position.set(1.22, 4.44, -0.1);
  roofGroup.add(hallRoof);

  const capRoof = createIwaTerracottaHipRoof(palette, 4.78, 3.38, 1.55, 'Kiln_Shop_Hip_Roof');
  capRoof.position.set(1.22, 4.58, -0.1);
  roofGroup.add(capRoof);

  // Dark-iron fascia brackets holding the Clay Kiln signboard cleanly proud of the eaves
  for (const bx of [0.42, 2.02]) {
    const bracket = makeIwaMesh(
      new THREE.BoxGeometry(0.1, 0.12, 0.36),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    bracket.position.set(bx, 4.38, 1.78);
    roofGroup.add(bracket);
  }

  const sign = createIwaSignboard(palette, palette.signKiln, 2.45, 0.9, 'Kiln_Signboard');
  sign.position.set(1.22, 4.22, 1.98);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.9);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 12. Canyon Bazaar & Mineral Market Hall (2x1 cells = 8m x 4m, H ~6.4m)
 * Arched stone market arcade with crimson cloth awnings, wooden ore crates, lanterns & signboard!
 */
function buildStoneBazaarStall(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Canyon_Bazaar_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledIwaBlockMesh(
    7.84,
    0.34,
    3.84,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  pad.position.y = 0.17;
  root.add(pad);

  const hall = createBeveledIwaBlockMesh(
    7.25,
    3.65,
    2.85,
    palette.strataStone,
    palette,
    { name: 'Bazaar_Main_Hall', cornerRadius: 0.14, bevel: 0.05 },
  );
  hall.position.set(0, 0.34 + 1.825, -0.35);
  root.add(hall);

  // Three open arched market stalls with warm counters, timber mullions & crimson awnings
  for (const sx of [-2.25, 0, 2.25]) {
    const stallArch = createIwaArchedPortal(palette, 1.58, 2.25, 0.42);
    stallArch.position.set(sx, 0.32, 1.08);
    root.add(stallArch);

    const glow = makeIwaMesh(
      new THREE.BoxGeometry(1.38, 1.15, 0.1),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    glow.position.set(sx, 1.38, 1.12);
    root.add(glow);

    const mullion = makeIwaMesh(
      new THREE.BoxGeometry(0.06, 1.18, 0.12),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    mullion.position.set(sx, 1.38, 1.16);
    root.add(mullion);

    const counter = createBeveledIwaBlockMesh(
      1.72,
      0.16,
      0.62,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    counter.position.set(sx, 0.94, 1.38);
    root.add(counter);

    // Woven mineral & spice bowls arranged on each bazaar stall counter
    for (const bx of [-0.46, 0, 0.46]) {
      const bowl = createBeveledIwaDrumMesh(
        0.17,
        0.12,
        0.16,
        bx === 0 ? palette.terracottaRoof : palette.stoneLight,
        palette,
        { radialSegments: 12, noEdges: true, bevel: 0.015 },
      );
      bowl.position.set(sx + bx, 1.1, 1.44);
      root.add(bowl);
    }

    const awning = createBeveledIwaBlockMesh(
      1.92,
      0.12,
      0.98,
      sx === 0 ? palette.crimsonTrim : palette.terracottaRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    awning.position.set(sx, 2.66, 1.48);
    awning.rotation.x = 0.28;
    root.add(awning);
  }

  // Crates & hanging market lanterns
  for (const [cx, cz] of [
    [-3.25, 1.45],
    [3.25, 1.45],
  ]) {
    const crate = createBeveledIwaBlockMesh(
      0.62,
      0.54,
      0.62,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    crate.position.set(cx, 0.6, cz);
    root.add(crate);

    const lamp = createIwaLantern(palette, 0.78);
    lamp.position.set(cx, 2.45, 1.72);
    root.add(lamp);
  }

  // Twin mini beehive roof domes + central Bazaar Signboard
  const roofGroup = new THREE.Group();
  for (const sx of [-2.05, 2.05]) {
    const miniDome = createIwaBeehiveDome(palette, 1.42, 2.25, 4, { terracottaTip: true });
    miniDome.position.set(sx, 3.98, -0.35);
    roofGroup.add(miniDome);
  }

  const sign = createIwaSignboard(palette, palette.signBazaar, 2.55, 0.92, 'Bazaar_Signboard');
  sign.position.set(0, 4.18, 1.28);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 13. Earth Hearth & Canyon Inn (2x2 cells = 8m x 8m, H ~8.8m)
 * Grand multi-story Iwagakure traveler's lodge with arched porch, timber-framed dining bay,
 * cantilevered balcony, stepped beehive rotunda dome & glowing hearth signboard!
 */
function buildEarthTeaInn(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Earth_Hearth_Inn';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledIwaBlockMesh(
    7.84,
    0.42,
    7.84,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.16, bevel: 0.045 },
  );
  plinth.position.y = 0.21;
  root.add(plinth);

  const mainBody = createBeveledIwaBlockMesh(
    6.85,
    4.1,
    5.85,
    palette.strataStone,
    palette,
    { name: 'Inn_Main_Lodge', cornerRadius: 0.16, bevel: 0.055 },
  );
  mainBody.position.set(0, 0.42 + 2.05, -0.28);
  root.add(mainBody);

  const sideWin = createBeveledIwaBlockMesh(
    6.95,
    1.18,
    4.45,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.06, bevel: 0.025 },
  );
  sideWin.position.set(0, 3.35, -0.28);
  root.add(sideWin);

  // Grand central arched inn entrance + flanked framed warm dining bay windows
  const mainDoor = createIwaArchedPortal(palette, 1.65, 2.55, 0.65, 'Inn_Main_Arch', {
    withTerracottaHood: true,
    withSteps: true,
  });
  mainDoor.position.set(0, 0.4, 2.66);
  root.add(mainDoor);

  for (const sx of [-1, 1]) {
    const winF = createBeveledIwaBlockMesh(
      1.72,
      1.38,
      0.16,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    winF.position.set(sx * 2.25, 1.68, 2.66);
    root.add(winF);

    const winG = makeIwaMesh(
      new THREE.BoxGeometry(1.52, 1.16, 0.1),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    winG.position.set(sx * 2.25, 1.68, 2.71);
    root.add(winG);

    for (const dx of [-0.38, 0.38]) {
      const m = makeIwaMesh(
        new THREE.BoxGeometry(0.055, 1.2, 0.12),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      m.position.set(sx * 2.25 + dx, 1.68, 2.74);
      root.add(m);
    }

    const banner = createIwaBanner(palette, 0.62, 2.15, 'Inn_Banner');
    banner.position.set(sx * 3.18, 2.85, 2.86);
    root.add(banner);

    const lamp = createIwaLantern(palette, 0.88);
    lamp.position.set(sx * 1.25, 2.88, 3.04);
    root.add(lamp);

    // Carved stone shrub planters flanking the grand inn arch
    const planter = createBeveledIwaBlockMesh(
      0.76,
      0.42,
      0.62,
      palette.stoneDark,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    planter.position.set(sx * 1.25, 0.62, 3.18);
    root.add(planter);

    const shrub = createIwaShrubCluster(palette, 0.45, sx > 0 ? 17 : 31);
    shrub.position.set(sx * 1.25, 0.84, 3.18);
    root.add(shrub);
  }

  // Upper cantilevered timber balustrade encircling the inn roof deck
  for (const [rx, rz, rw, rd] of [
    [-2.45, 2.75, 2.2, 0.12],
    [2.45, 2.75, 2.2, 0.12],
    [-3.52, -0.28, 0.12, 6.0],
    [3.52, -0.28, 0.12, 6.0],
  ]) {
    const rail = createBeveledIwaBlockMesh(
      rw,
      0.46,
      rd,
      palette.woodTimber,
      palette,
      { noEdges: true, cornerRadius: 0.025, bevel: 0.015 },
    );
    rail.position.set(rx, 5.06, rz);
    root.add(rail);
  }

  // Upper stepped beehive pavilion crown + hearth inn signboard
  const roofGroup = new THREE.Group();
  const roofDeck = createBeveledIwaBlockMesh(
    7.25,
    0.34,
    6.25,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  roofDeck.position.set(0, 4.66, -0.28);
  roofGroup.add(roofDeck);

  const upperDome = createIwaBeehiveDome(palette, 2.72, 3.95, 6, {
    terracottaTip: true,
    withFinial: true,
    name: 'Inn_Beehive_Crown',
  });
  upperDome.position.set(0, 4.82, -0.28);
  roofGroup.add(upperDome);

  for (const bx of [-0.95, 0.95]) {
    const bracket = makeIwaMesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.32),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    bracket.position.set(bx, 4.78, 2.92);
    roofGroup.add(bracket);
  }

  const sign = createIwaSignboard(palette, palette.signInn, 2.65, 0.96, 'Inn_Signboard');
  sign.position.set(0, 5.02, 3.04);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 14. Stratified Stone Bastion Wall (2x1 cells = 8m x 4m, H ~7.0m)
 * Massive sloped rock fortress rampart with recessed arch embrasures, battlements & watch banners.
 */
function buildBastionWall(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Stone_Bastion_Wall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Battered trapezoidal stone rampart extruded along X with machined chamfer
  const shape = new THREE.Shape();
  shape.moveTo(-1.82, 0.04);
  shape.lineTo(1.82, 0.04);
  shape.lineTo(1.2, 5.82);
  shape.lineTo(-1.2, 5.82);
  shape.closePath();

  const wallGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 7.88,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  wallGeo.rotateY(Math.PI / 2);
  wallGeo.translate(-3.94, 0, 0);
  const wallMesh = makeIwaMesh(wallGeo, palette.strataStone, palette, {
    name: 'Bastion_Rampart_Body',
    subtleEdges: true,
  });
  root.add(wallMesh);

  // Recessed stone casemate arches along the base
  for (const ax of [-2.2, 2.2]) {
    const arch = createIwaArchedPortal(palette, 1.32, 2.15, 0.42);
    arch.position.set(ax, 0.04, 1.65);
    root.add(arch);
  }

  // Battlement crenelations & terracotta trim along parapet walk
  const battlement = new THREE.Group();
  const trim = createBeveledIwaBlockMesh(
    7.96,
    0.22,
    2.68,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.08, bevel: 0.03 },
  );
  trim.position.y = 5.95;
  battlement.add(trim);

  for (let i = -3; i <= 3; i++) {
    for (const sz of [-1.05, 1.05]) {
      const merlon = createBeveledIwaBlockMesh(
        0.76,
        0.88,
        0.36,
        palette.stoneLight,
        palette,
        { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
      );
      merlon.position.set(i * 1.12, 6.48, sz);
      battlement.add(merlon);
    }
  }

  const banner = createIwaBanner(palette, 0.66, 2.2, 'Bastion_Banner');
  banner.position.set(0, 4.15, 1.56);
  battlement.add(banner);

  // Sloped rock buttress ribs & twin glowing watch braziers along the bastion rampart
  for (const bx of [-3.52, 0, 3.52]) {
    const rib = createBeveledIwaBlockMesh(
      0.56,
      5.65,
      0.45,
      palette.stoneDark,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.03 },
    );
    rib.position.set(bx, 2.82, 1.56);
    rib.rotation.x = -0.1;
    root.add(rib);
  }
  for (const lx of [-2.24, 2.24]) {
    const brazier = createIwaLantern(palette, 0.82);
    brazier.position.set(lx, 7.12, 1.05);
    battlement.add(brazier);
  }

  root.add(battlement);
  addExplode(explodeLayers, battlement, 1.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 15. Earth & Explosion Corps Barracks (2x1 cells = 8m x 4m, H ~7.4m)
 * Fortified twin-beehive shinobi garrison bunker with armored gate, clay depot crates & banners.
 */
function buildExplosionCorpsBarracks(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Earth_Corps_Barracks';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledIwaBlockMesh(
    7.82,
    0.34,
    3.82,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  pad.position.y = 0.17;
  root.add(pad);

  const bunker = createBeveledIwaBlockMesh(
    7.15,
    3.85,
    3.15,
    palette.strataStone,
    palette,
    { name: 'Barracks_Bunker_Hall', cornerRadius: 0.16, bevel: 0.055 },
  );
  bunker.position.set(0, 0.34 + 1.925, -0.1);
  root.add(bunker);

  const win = createBeveledIwaBlockMesh(
    6.25,
    0.96,
    3.24,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  win.position.set(0, 3.25, -0.1);
  root.add(win);

  const entry = createIwaArchedPortal(palette, 1.55, 2.28, 0.48, 'Barracks_Gate', {
    withTerracottaHood: true,
    withSteps: true,
  });
  entry.position.set(0, 0.32, 1.48);
  root.add(entry);

  for (const sx of [-2.45, 2.45]) {
    const banner = createIwaBanner(palette, 0.62, 2.05, 'Corps_Banner');
    banner.position.set(sx, 2.65, 1.6);
    root.add(banner);
  }

  // Twin stepped defensive beehive turret caps crowning the barracks roof
  const roofGroup = new THREE.Group();
  for (const sx of [-2.15, 2.15]) {
    const dome = createIwaBeehiveDome(palette, 1.58, 3.15, 5, {
      terracottaTip: true,
      withFinial: true,
    });
    dome.position.set(sx, 4.18, -0.1);
    roofGroup.add(dome);
  }

  const crest = createEarthCrestMedallion(palette, 0.68);
  crest.position.set(0, 4.55, 1.62);
  roofGroup.add(crest);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 16. Iwagakure Arched Canyon Main Gate (2x1 cells = 8m x 4m, H ~10.2m)
 * Monumental twin-beehive-turret fortress gatehouse with animated iron-banded stone blast doors,
 * bold crimson '土' Earth crest medallion, banners & summit watch beacon!
 */
function buildCanyonMainGate(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Canyon_Main_Gate';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedGates: BuiltNarutoPiece['animatedGates'] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Stone roadway foundation pad
  const road = createBeveledIwaBlockMesh(
    7.92,
    0.28,
    3.92,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  road.position.y = 0.14;
  root.add(road);

  // Twin flanking fortress beehive gatehouse towers
  for (const sx of [-1, 1]) {
    const tower = createBeveledIwaDrumMesh(
      1.38,
      1.62,
      6.2,
      palette.strataStone,
      palette,
      { name: 'MainGate_Flank_Tower', radialSegments: 28, bevel: 0.05 },
    );
    tower.position.set(sx * 2.58, 0.28 + 3.1, 0);
    root.add(tower);

    const win = makeIwaMesh(
      new THREE.CylinderGeometry(1.48, 1.52, 1.0, 28, 1, true),
      palette.slitWindow,
      palette,
      { noEdges: true },
    );
    win.position.set(sx * 2.58, 4.55, 0);
    root.add(win);

    const dome = createIwaBeehiveDome(palette, 1.56, 3.45, 5, {
      terracottaTip: true,
      withFinial: true,
    });
    dome.position.set(sx * 2.58, 6.48, 0);
    root.add(dome);
    addExplode(explodeLayers, dome, 2.2);

    const banner = createIwaBanner(palette, 0.65, 2.3, 'MainGate_Banner');
    banner.position.set(sx * 2.58, 2.85, 1.66);
    root.add(banner);
  }

  // Heavy spanning stone gate lintel + true arched stone vault surround over the blast doors!
  const gateFacade = new THREE.Shape();
  gateFacade.moveTo(-2.35, 0.28);
  gateFacade.lineTo(-2.35, 6.7);
  gateFacade.lineTo(2.35, 6.7);
  gateFacade.lineTo(2.35, 0.28);
  gateFacade.lineTo(1.42, 0.28);
  gateFacade.lineTo(1.42, 2.75);
  gateFacade.absarc(0, 2.75, 1.42, 0, Math.PI, false);
  gateFacade.lineTo(-1.42, 0.28);
  gateFacade.closePath();

  const facadeGeo = new THREE.ExtrudeGeometry(gateFacade, {
    depth: 2.48,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 20,
  });
  facadeGeo.translate(0, 0, -1.24);
  const lintel = makeIwaMesh(facadeGeo, palette.beehiveStone, palette, {
    subtleEdges: true,
    name: 'MainGate_Vault_Arch',
  });
  root.add(lintel);

  const lintelCap = createBeveledIwaBlockMesh(
    5.12,
    0.34,
    2.92,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.04 },
  );
  lintelCap.position.set(0, 6.86, 0);
  root.add(lintelCap);

  // Twin glowing fortress watch braziers atop the gatehouse parapet
  for (const bx of [-1.45, 1.45]) {
    const brazier = createIwaLantern(palette, 0.92);
    brazier.position.set(bx, 7.22, 1.05);
    root.add(brazier);
  }

  // Bold Crimson '土' Earth Crest Medallion mounted front on the main gate lintel
  const crest = createEarthCrestMedallion(palette, 0.96, 'MainGate_Earth_Crest');
  crest.position.set(0, 5.48, 1.38);
  root.add(crest);

  // Animated sliding iron-banded stone fortress blast doors with twin iron cross-ribs & rings!
  const doorLeft = new THREE.Group();
  const doorRight = new THREE.Group();
  for (const [grp, dir] of [
    [doorLeft, -1],
    [doorRight, 1],
  ] as const) {
    const slab = createBeveledIwaBlockMesh(
      1.42,
      3.95,
      0.34,
      palette.ironDark,
      palette,
      { subtleEdges: true, cornerRadius: 0.05, bevel: 0.03 },
    );
    slab.position.set(dir * 0.72, 0.28 + 1.975, 0);
    grp.add(slab);

    const rib = createBeveledIwaBlockMesh(
      1.24,
      0.16,
      0.44,
      palette.crimsonTrim,
      palette,
      { noEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    rib.position.set(dir * 0.72, 2.2, 0);
    grp.add(rib);

    const ring = makeIwaMesh(
      new THREE.TorusGeometry(0.18, 0.04, 8, 16),
      palette.stoneLight,
      palette,
      { noEdges: true },
    );
    ring.position.set(dir * 0.34, 1.72, 0.21);
    grp.add(ring);

    root.add(grp);
  }
  animatedGates.push({ left: doorLeft, right: doorRight, slideDistance: 1.28 });

  // Central gate watch brazier pedestal & glowing beacon orb
  const beaconStand = createBeveledIwaDrumMesh(0.28, 0.36, 0.42, palette.ironDark, palette, {
    radialSegments: 12,
    bevel: 0.025,
    subtleEdges: true,
  });
  beaconStand.position.set(0, 7.06, 0);
  root.add(beaconStand);

  const beacon = makeIwaMesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    palette.lanternGlow,
    palette,
    { name: 'MainGate_Beacon', noEdges: true },
  );
  beacon.position.set(0, 7.36, 0);
  root.add(beacon);
  animatedBeacons.push(beacon);

  return { root, explodeLayers, animatedGates, animatedBeacons };
}

/**
 * 17. Canyon Suspension Sky-Bridge (2x1 cells = 8m x 4m, H ~7.8m)
 * Iconic Iwagakure high-altitude suspension walkway linking neighboring rock towers with
 * stepped stone anchor pylons, timber planks, and sweeping iron catenary cables!
 */
function buildSuspensionSkyBridge(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Canyon_Suspension_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Twin stepped stone anchor pylons at left & right ends with iron cable saddles, banners & bracketed lanterns
  for (const sx of [-3.35, 3.35]) {
    const innerDir = sx < 0 ? 1 : -1;

    const footing = createBeveledIwaDrumMesh(
      1.06,
      1.18,
      0.56,
      palette.stoneDark,
      palette,
      { radialSegments: 22, subtleEdges: true, bevel: 0.05 },
    );
    footing.position.set(sx, 0.28, 0);
    root.add(footing);

    const base = createBeveledIwaDrumMesh(
      0.78,
      0.98,
      4.92,
      palette.canyonCrag,
      palette,
      { radialSegments: 22, subtleEdges: true, bevel: 0.045 },
    );
    base.position.set(sx, 0.54 + 2.46, 0);
    root.add(base);

    // Carved sedimentary relief bands & forged iron cable-anchor collar
    const pylonBands = new THREE.Group();
    pylonBands.position.set(sx, 0, 0);
    addIwaStoneBands(pylonBands, palette, 0.92, 1.55, 4.75, 1.55, 22);
    root.add(pylonBands);

    const anchorCollar = createBeveledIwaDrumMesh(
      0.88,
      0.9,
      0.28,
      palette.ironDark,
      palette,
      { radialSegments: 16, bevel: 0.025, noEdges: true },
    );
    anchorCollar.position.set(sx, 5.26, 0);
    root.add(anchorCollar);

    // Forged iron deck abutment corbel supporting the timber bridge deck ends
    const abutment = createBeveledIwaBlockMesh(
      0.72,
      0.34,
      1.96,
      palette.stoneDark,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    abutment.position.set(sx + innerDir * 0.56, 3.04, 0);
    root.add(abutment);

    // Bracketed glowing Iwagakure bridge lantern mounted cleanly to the pylon shaft
    const lampBracket = createBeveledIwaBlockMesh(
      0.66,
      0.08,
      0.1,
      palette.ironDark,
      palette,
      { noEdges: true, cornerRadius: 0.015, bevel: 0.01 },
    );
    lampBracket.position.set(sx + innerDir * 0.54, 4.98, 0.68);
    root.add(lampBracket);

    const lamp = createIwaLantern(palette, 0.78);
    lamp.position.set(sx + innerDir * 0.72, 4.66, 0.68);
    root.add(lamp);

    // Front Iwagakure heraldic crimson canyon banner hanging cleanly from an iron crossbar
    const bannerBar = makeIwaMesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.84, 8),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    bannerBar.rotation.z = Math.PI / 2;
    bannerBar.position.set(sx, 2.52, 0.98);
    root.add(bannerBar);

    const banner = createIwaBanner(palette, 0.64, 1.65, 'Bridge_Pylon_Banner');
    banner.position.set(sx, 1.68, 0.98);
    root.add(banner);

    const cap = createIwaBeehiveDome(palette, 0.92, 2.15, 4, { terracottaTip: true, withFinial: true });
    cap.position.set(sx, 5.4, 0);
    root.add(cap);
    addExplode(explodeLayers, cap, 1.5);
  }

  // Timber plank walkway suspended at y = 3.22m on twin continuous under-deck catenary stringers
  const bridgeSpan = new THREE.Group();
  bridgeSpan.name = 'Iwa_Bridge_Suspended_Deck';

  // Twin continuous curved timber/iron under-deck bearer beams anchoring into both pylons (ZERO floating planks!)
  for (const bz of [-0.72, 0.72]) {
    const bearerPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = THREE.MathUtils.lerp(-3.26, 3.26, t);
      const y = 3.12 - Math.sin(t * Math.PI) * 0.24;
      bearerPts.push(new THREE.Vector3(x, y, bz));
    }
    const bearerCurve = new THREE.CatmullRomCurve3(bearerPts);
    const bearer = makeIwaMesh(
      new THREE.TubeGeometry(bearerCurve, 28, 0.085, 8, false),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    bridgeSpan.add(bearer);
  }

  const plankCount = 15;
  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1);
    const px = THREE.MathUtils.lerp(-2.96, 2.96, t);
    const sag = -Math.sin(t * Math.PI) * 0.24;
    const plank = createBeveledIwaBlockMesh(
      0.38,
      0.12,
      1.86,
      i % 3 === 0 ? palette.stoneDark : palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.025, bevel: 0.015 },
    );
    plank.position.set(px, 3.22 + sag, 0);
    bridgeSpan.add(plank);
  }

  // Sweeping catenary iron suspension cables, mid-height safety handrail cables & dense vertical hangers
  for (const sz of [-0.92, 0.92]) {
    const topPts: THREE.Vector3[] = [];
    const midPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = THREE.MathUtils.lerp(-3.35, 3.35, t);
      topPts.push(new THREE.Vector3(x, 5.32 - Math.sin(t * Math.PI) * 1.32, sz));
      midPts.push(new THREE.Vector3(x, 3.92 - Math.sin(t * Math.PI) * 0.34, sz));
    }
    const topCurve = new THREE.CatmullRomCurve3(topPts);
    const midCurve = new THREE.CatmullRomCurve3(midPts);

    const cable = makeIwaMesh(
      new THREE.TubeGeometry(topCurve, 28, 0.058, 8, false),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    bridgeSpan.add(cable);

    const safetyCable = makeIwaMesh(
      new THREE.TubeGeometry(midCurve, 24, 0.032, 6, false),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    bridgeSpan.add(safetyCable);

    for (let i = 1; i <= 11; i++) {
      const t = i / 12;
      const x = THREE.MathUtils.lerp(-3.35, 3.35, t);
      const topY = 5.32 - Math.sin(t * Math.PI) * 1.32;
      const botY = 3.12 - Math.sin(t * Math.PI) * 0.24;
      const h = Math.max(0.3, topY - botY);
      const hanger = makeIwaMesh(
        new THREE.CylinderGeometry(0.026, 0.026, h, 8),
        palette.ironDark,
        palette,
        { noEdges: true },
      );
      hanger.position.set(x, botY + h * 0.5, sz);
      bridgeSpan.add(hanger);

      // Forged iron deck clamp bracket joining hanger to outer deck edge
      const clamp = createBeveledIwaBlockMesh(0.09, 0.14, 0.22, palette.ironDark, palette, {
        noEdges: true,
        cornerRadius: 0.015,
        bevel: 0.01,
      });
      clamp.position.set(x, botY + 0.05, sz * 0.9);
      bridgeSpan.add(clamp);
    }
  }

  root.add(bridgeSpan);
  addExplode(explodeLayers, bridgeSpan, 1.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 18. Canyon Mist & Rock Outcrop (2x2 cells = 8m x 8m, H ~4.2m)
 * Atmospheric sedimentary boulders, canyon scrub greenery, stacked trail lantern & drifting mist.
 */
function buildCanyonBoulderMist(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Canyon_Mist_Outcrop';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Primary stratified red-ochre canyon monoliths
  for (const [rx, rz, br, tr, h, seed] of [
    [-1.78, -0.88, 1.68, 0.72, 3.92, 19],
    [1.68, 1.05, 1.38, 0.58, 2.72, 37],
    [0.24, -1.76, 1.14, 0.54, 2.12, 53],
  ]) {
    const crag = createIwaCanyonCrag(palette, {
      baseRadius: br,
      topRadius: tr,
      height: h,
      radialSegs: 12,
      heightSegs: 7,
      seed,
    });
    crag.position.set(rx, 0, rz);
    root.add(crag);
  }

  // Sculpted chiseled talus boulders & stratified rock shoulders grounding every crag base
  for (const [bx, bz, rx, ry, rz, seed] of [
    [-2.58, 0.85, 0.88, 0.62, 0.74, 11],
    [-0.95, 1.85, 0.72, 0.44, 0.64, 23],
    [2.45, -0.62, 0.92, 0.68, 0.78, 41],
    [1.22, -2.18, 0.76, 0.52, 0.68, 59],
    [-0.25, 0.15, 0.82, 0.48, 0.76, 73],
  ] as const) {
    const boulder = buildAAARock({
      rx,
      ry,
      rz,
      style: 'canyon',
      seed,
      withMossCap: true,
      mossSpecies: 'iwaJuniper',
    });
    boulder.position.set(bx, ry * 0.44, bz);
    root.add(boulder);
  }

  // Wind-twisted bonsai canyon juniper rising from the central rock saddle + hardy scrub & grass tussocks
  const juniper = buildAAACanyonJuniper({ scale: 0.76, seed: 47, highDetail: true });
  juniper.position.set(-1.35, 1.48, -0.42);
  juniper.rotation.y = 0.55;
  root.add(juniper);

  for (const [sx, sy, sz, rad, seed] of [
    [-0.58, 0.34, 1.18, 0.64, 67],
    [1.92, 0.24, -1.25, 0.54, 89],
  ] as const) {
    const bush = buildAAABush({
      species: 'iwaJuniper',
      radius: rad,
      seed,
      blossoms: 'none',
    });
    bush.position.set(sx, sy, sz);
    root.add(bush);
  }

  for (const [gx, gz, sc, seed] of [
    [-1.65, 1.55, 0.95, 13],
    [0.95, 2.25, 0.86, 29],
    [2.32, 0.52, 0.92, 43],
    [-0.68, -2.15, 0.84, 61],
  ] as const) {
    const grass = buildAAAGrassCluster(sc, 'iwaJuniper', seed);
    grass.position.set(gx, 0.02, gz);
    root.add(grass);
  }

  // Stepping-stone mountain trail slabs curving around the roadside way-shrine
  for (const [px, pz, r, rot] of [
    [-1.42, 2.52, 0.48, 0.3],
    [-0.52, 2.72, 0.54, -0.2],
    [0.45, 2.58, 0.5, 0.45],
    [1.36, 2.38, 0.46, -0.35],
  ] as const) {
    const slab = createBeveledIwaDrumMesh(r, r * 1.08, 0.14, palette.cobblePlaza, palette, {
      radialSegments: 7,
      bevel: 0.022,
      subtleEdges: true,
    });
    slab.scale.set(1.15, 1, 0.82);
    slab.rotation.y = rot;
    slab.position.set(px, 0.07, pz);
    root.add(slab);
  }

  // Carved Iwagakure roadside trail way-shrine cairn + glowing stone lantern + wooden route post
  const shrinePlinth = createBeveledIwaBlockMesh(1.18, 0.22, 1.08, palette.stoneDark, palette, {
    cornerRadius: 0.08,
    bevel: 0.03,
    subtleEdges: true,
  });
  shrinePlinth.position.set(0.38, 0.11, 1.48);
  root.add(shrinePlinth);

  const post = createBeveledIwaDrumMesh(
    0.15,
    0.24,
    1.08,
    palette.stoneDark,
    palette,
    { radialSegments: 14, subtleEdges: true, bevel: 0.022 },
  );
  post.position.set(0.38, 0.72, 1.48);
  root.add(post);

  const lantern = createIwaLantern(palette, 0.96);
  lantern.position.set(0.38, 1.48, 1.48);
  root.add(lantern);

  // Stacked balanced cairn stones beside the lantern + crimson-rope trail marker post
  for (let i = 0; i < 3; i++) {
    const cairnStone = createBeveledIwaDrumMesh(
      0.24 - i * 0.05,
      0.28 - i * 0.05,
      0.14 - i * 0.015,
      palette.stoneLight,
      palette,
      { radialSegments: 9, bevel: 0.022, noEdges: true },
    );
    cairnStone.position.set(-0.02, 0.28 + i * 0.12, 1.66);
    root.add(cairnStone);
  }

  const markerPost = createBeveledIwaBlockMesh(0.14, 1.42, 0.14, palette.woodTimber, palette, {
    cornerRadius: 0.02,
    bevel: 0.015,
    subtleEdges: true,
  });
  markerPost.position.set(0.82, 0.78, 1.62);
  markerPost.rotation.z = -0.05;
  root.add(markerPost);

  const ropeWrap = makeIwaMesh(
    new THREE.TorusGeometry(0.1, 0.026, 6, 12),
    palette.terracottaRoof,
    palette,
    { noEdges: true },
  );
  ropeWrap.rotation.x = Math.PI / 2;
  ropeWrap.position.set(0.84, 1.24, 1.62);
  root.add(ropeWrap);

  const mist = createIwaMistCluster(palette, 3.6, 2.8, 1.15, 23);
  mist.position.set(-0.2, 0.22, -0.35);
  root.add(mist);
  addExplode(explodeLayers, mist, 1.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

export function buildHiddenStonePiece(
  pieceId: IwaPieceId,
  palette: IwaMaterialPalette,
): BuiltNarutoPiece {
  switch (pieceId) {
    case 'iwaTsuchikageSpire':
      return buildTsuchikageSpire(palette);
    case 'iwaSteppedBeehiveTower':
      return buildSteppedBeehiveTower(palette);
    case 'iwaTwinSpireCitadel':
      return buildTwinSpireCitadel(palette);
    case 'iwaCanyonWaterfallCrag':
      return buildCanyonWaterfallCrag(palette);
    case 'iwaCliffPlateauTerrace':
      return buildCliffPlateauTerrace(palette);
    case 'iwaCurvedArcadeParapet':
      return buildCurvedArcadeParapet(palette);
    case 'iwaBeehiveStoneHouse':
      return buildBeehiveStoneHouse(palette);
    case 'iwaClusteredCragDwellings':
      return buildClusteredCragDwellings(palette);
    case 'iwaTerracedClanManor':
      return buildTerracedClanManor(palette);
    case 'iwaCliffsideStepHouse':
      return buildCliffsideStepHouse(palette);
    case 'iwaClayKilnWorkshop':
      return buildClayKilnWorkshop(palette);
    case 'iwaStoneBazaarStall':
      return buildStoneBazaarStall(palette);
    case 'iwaEarthTeaInn':
      return buildEarthTeaInn(palette);
    case 'iwaBastionWall':
      return buildBastionWall(palette);
    case 'iwaExplosionCorpsBarracks':
      return buildExplosionCorpsBarracks(palette);
    case 'iwaCanyonMainGate':
      return buildCanyonMainGate(palette);
    case 'iwaSuspensionSkyBridge':
      return buildSuspensionSkyBridge(palette);
    case 'iwaCanyonBoulderMist':
      return buildCanyonBoulderMist(palette);
    case 'iwaEarthTradeGuildhall':
      return buildEarthTradeGuildhall(palette);
    case 'iwaStoneNoodleHouse':
      return buildStoneNoodleHouse(palette);
    case 'iwaBlacksmithForge':
      return buildBlacksmithForge(palette);
    case 'iwaHerbApothecary':
      return buildHerbApothecary(palette);
    case 'iwaScrollMerchant':
      return buildScrollMerchant(palette);
    case 'iwaCantileverCliffVilla':
      return buildCantileverCliffVilla(palette);
    case 'iwaCourtyardArchHouse':
      return buildCourtyardArchHouse(palette);
    case 'iwaTwinBeehiveDuplex':
      return buildTwinBeehiveDuplex(palette);
    default:
      throw new Error(`Unhandled IwaPieceId: ${pieceId}`);
  }
}
