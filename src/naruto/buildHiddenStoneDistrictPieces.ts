import * as THREE from 'three';
import { IwaMaterialPalette } from './iwaMaterials';
import {
  addIwaStoneBands,
  createBeveledIwaBlockMesh,
  createBeveledIwaDrumMesh,
  createCantileverTurretPod,
  createIwaArchedPortal,
  createIwaBanner,
  createIwaBeehiveDome,
  createIwaCanyonCrag,
  createIwaLantern,
  createIwaShrubCluster,
  createIwaSignboard,
  createIwaTerracottaHipRoof,
  makeIwaMesh,
} from './iwaGeometryHelpers';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

function addSignBrackets(
  parent: THREE.Group,
  palette: IwaMaterialPalette,
  xs: number[],
  y: number,
  z: number,
  depth = 0.34,
): void {
  for (const bx of xs) {
    const bracket = createBeveledIwaBlockMesh(
      0.11,
      0.13,
      depth,
      palette.ironDark,
      palette,
      { noEdges: true, cornerRadius: 0.02, bevel: 0.015 },
    );
    bracket.position.set(bx, y, z);
    parent.add(bracket);
  }
}

/**
 * 19. Earth-Country Trade Guildhall (2x2 cells = 8m x 8m, H ~10.8m)
 * Grand centerpiece commercial hall of Iwagakure's market district with a 3-bay arched stone
 * colonnade portico, twin cantilevered watch pods, beehive rotunda dome, beacon & Trade Guild sign!
 */
export function buildEarthTradeGuildhall(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Earth_Trade_Guildhall';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  const plinth = createBeveledIwaBlockMesh(
    7.88,
    0.44,
    7.88,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.16, bevel: 0.045 },
  );
  plinth.position.y = 0.22;
  root.add(plinth);

  // Two-story stratified stone guild hall body
  const hallBody = createBeveledIwaBlockMesh(
    6.6,
    5.2,
    5.2,
    palette.strataStone,
    palette,
    { name: 'Guildhall_Main_Block', cornerRadius: 0.16, bevel: 0.055 },
  );
  hallBody.position.set(0, 0.44 + 2.6, -0.55);
  root.add(hallBody);

  // Upper clerestory arched window belt wrapping the guildhall
  const upperWin = createBeveledIwaBlockMesh(
    6.7,
    1.24,
    4.45,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.06, bevel: 0.025 },
  );
  upperWin.position.set(0, 4.45, -0.55);
  root.add(upperWin);

  // Grand front 3-bay arched stone colonnade portico
  const porticoWall = new THREE.Shape();
  porticoWall.moveTo(-3.3, 0);
  porticoWall.lineTo(3.3, 0);
  porticoWall.lineTo(3.3, 2.85);
  porticoWall.lineTo(-3.3, 2.85);
  porticoWall.closePath();

  for (const cx of [-2.05, 0, 2.05]) {
    const r = cx === 0 ? 0.78 : 0.62;
    const hole = new THREE.Path();
    hole.moveTo(cx - r, 0);
    hole.lineTo(cx - r, 1.55);
    hole.absarc(cx, 1.55, r, Math.PI, 0, true);
    hole.lineTo(cx + r, 0);
    hole.closePath();
    porticoWall.holes.push(hole);
  }

  const porticoGeo = new THREE.ExtrudeGeometry(porticoWall, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 18,
  });
  porticoGeo.translate(0, 0.44, 2.75);
  const porticoMesh = makeIwaMesh(porticoGeo, palette.stoneLight, palette, {
    name: 'Guildhall_Arched_Portico',
    subtleEdges: true,
  });
  root.add(porticoMesh);

  // Portico connecting deck & terracotta eave cornice
  const porticoDeck = createBeveledIwaBlockMesh(
    6.88,
    0.26,
    1.48,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.08, bevel: 0.035 },
  );
  porticoDeck.position.set(0, 3.38, 2.72);
  root.add(porticoDeck);

  // Recessed grand arched guild entrance + flanked warm counting-house windows
  const entry = createIwaArchedPortal(palette, 1.55, 2.35, 0.45, 'Guildhall_Main_Door', {
    withSteps: true,
  });
  entry.position.set(0, 0.42, 2.06);
  root.add(entry);

  for (const sx of [-1, 1]) {
    const winF = createBeveledIwaBlockMesh(
      1.42,
      1.32,
      0.14,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    winF.position.set(sx * 2.08, 1.62, 2.06);
    root.add(winF);

    const winG = makeIwaMesh(
      new THREE.BoxGeometry(1.24, 1.12, 0.09),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    winG.position.set(sx * 2.08, 1.62, 2.11);
    root.add(winG);

    const banner = createIwaBanner(palette, 0.64, 2.25, 'Guild_Banner');
    banner.position.set(sx * 2.98, 2.05, 3.44);
    root.add(banner);

    const lamp = createIwaLantern(palette, 0.85);
    lamp.position.set(sx * 1.18, 3.12, 3.42);
    root.add(lamp);

    // Twin cantilevered corner guild lookout turret pods
    const pod = createCantileverTurretPod(palette, 0.68, 2.25);
    pod.position.set(sx * 3.34, 4.72, 1.75);
    root.add(pod);
  }

  // Crown: stepped stone cornice deck, grand beehive rotunda dome, Trade Guild signboard & beacon!
  const crown = new THREE.Group();
  const cornice = createBeveledIwaBlockMesh(
    6.95,
    0.34,
    5.55,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.14, bevel: 0.04 },
  );
  cornice.position.set(0, 5.8, -0.55);
  crown.add(cornice);

  const dome = createIwaBeehiveDome(palette, 2.65, 4.45, 6, {
    terracottaTip: true,
    withFinial: true,
    name: 'Guildhall_Rotunda_Dome',
  });
  dome.position.set(0, 5.96, -0.55);
  crown.add(dome);

  const beacon = makeIwaMesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    palette.lanternGlow,
    palette,
    { name: 'Guildhall_Beacon', noEdges: true },
  );
  beacon.position.set(0, 11.45, -0.55);
  crown.add(beacon);
  animatedBeacons.push(beacon);

  addSignBrackets(crown, palette, [-0.95, 0.95], 5.84, 2.34, 0.36);
  const sign = createIwaSignboard(palette, palette.signGuild, 2.8, 0.96, 'Guild_Signboard');
  sign.position.set(0, 5.94, 2.54);
  crown.add(sign);

  root.add(crown);
  addExplode(explodeLayers, crown, 2.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 20. Canyon Soba & Hearth Tavern (1x1 cell = 4m x 4m, H ~6.8m)
 * Cozy corner stone eatery with crimson split noren curtains, outdoor wooden counter & stools,
 * steaming noodle bowls, beehive stone dome & Soba signboard!
 */
export function buildStoneNoodleHouse(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Stone_Noodle_House';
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

  const body = createBeveledIwaBlockMesh(
    3.42,
    3.45,
    2.85,
    palette.strataStone,
    palette,
    { name: 'Noodle_Shop_Body', cornerRadius: 0.12, bevel: 0.045 },
  );
  body.position.set(0, 0.32 + 1.725, -0.25);
  root.add(body);

  // Left arched entrance with split crimson noren cloth curtains
  const door = createIwaArchedPortal(palette, 0.98, 1.82, 0.38, 'Noodle_Shop_Door');
  door.position.set(-0.78, 0.3, 1.18);
  root.add(door);

  const norenPole = makeIwaMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.24, 10),
    palette.woodTimber,
    palette,
    { noEdges: true },
  );
  norenPole.rotation.z = Math.PI / 2;
  norenPole.position.set(-0.78, 2.15, 1.48);
  root.add(norenPole);

  for (const dx of [-0.36, 0, 0.36]) {
    const flap = createBeveledIwaBlockMesh(
      0.32,
      0.56,
      0.04,
      palette.crimsonTrim,
      palette,
      { noEdges: true, cornerRadius: 0.015, bevel: 0.008 },
    );
    flap.position.set(-0.78 + dx, 1.85, 1.48);
    root.add(flap);
  }

  // Right warm glowing serving window + outdoor wooden noodle counter & carved stools
  const winF = createBeveledIwaBlockMesh(
    1.42,
    1.12,
    0.14,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  winF.position.set(0.78, 1.66, 1.18);
  root.add(winF);

  const winG = makeIwaMesh(
    new THREE.BoxGeometry(1.24, 0.94, 0.09),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  winG.position.set(0.78, 1.66, 1.22);
  root.add(winG);

  const counter = createBeveledIwaBlockMesh(
    1.56,
    0.14,
    0.46,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
  );
  counter.position.set(0.78, 1.06, 1.44);
  root.add(counter);

  for (const bx of [0.42, 1.12]) {
    const bowl = createBeveledIwaDrumMesh(
      0.14,
      0.09,
      0.12,
      palette.terracottaRoof,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.015 },
    );
    bowl.position.set(bx, 1.19, 1.48);
    root.add(bowl);

    const stool = createBeveledIwaDrumMesh(
      0.18,
      0.16,
      0.48,
      palette.woodTimber,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.02 },
    );
    stool.position.set(bx, 0.56, 1.72);
    root.add(stool);
  }

  // Sloped terracotta rain awning & warm lantern
  const awning = createBeveledIwaBlockMesh(
    3.58,
    0.12,
    0.88,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025 },
  );
  awning.position.set(0, 2.58, 1.48);
  awning.rotation.x = 0.26;
  root.add(awning);

  const lamp = createIwaLantern(palette, 0.72);
  lamp.position.set(-1.46, 2.22, 1.56);
  root.add(lamp);

  // Roof deck, beehive dome, slender chimney flue & Soba signboard
  const roofGroup = new THREE.Group();
  const cornice = createBeveledIwaBlockMesh(
    3.68,
    0.24,
    3.12,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.035 },
  );
  cornice.position.set(0, 3.88, -0.25);
  roofGroup.add(cornice);

  const dome = createIwaBeehiveDome(palette, 1.44, 2.75, 5, {
    terracottaTip: true,
    withFinial: true,
    name: 'Noodle_Shop_Dome',
  });
  dome.position.set(0, 4.0, -0.25);
  roofGroup.add(dome);

  const flue = createBeveledIwaDrumMesh(
    0.16,
    0.22,
    1.75,
    palette.stoneDark,
    palette,
    { radialSegments: 14, subtleEdges: true, bevel: 0.025 },
  );
  flue.position.set(-1.24, 4.82, -1.05);
  roofGroup.add(flue);

  addSignBrackets(roofGroup, palette, [-0.68, 0.68], 3.86, 1.42, 0.3);
  const sign = createIwaSignboard(palette, palette.signNoodle, 2.25, 0.78, 'Noodle_Signboard');
  sign.position.set(0, 3.88, 1.58);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.9);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 21. Canyon Ore & Shinobi Forge (2x1 cells = 8m x 4m, H ~7.8m)
 * Rugged stone blacksmith & kunai workshop with a glowing arched blast furnace, tall iron flue,
 * outdoor anvil & quench barrel, armory shopfront, and Forge signboard!
 */
export function buildBlacksmithForge(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Blacksmith_Forge';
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

  // Left heavy stone open-hearth blast furnace
  const furnace = createBeveledIwaBlockMesh(
    3.12,
    3.35,
    2.95,
    palette.canyonCrag,
    palette,
    { name: 'Forge_Blast_Furnace', subtleEdges: true, cornerRadius: 0.14, bevel: 0.05 },
  );
  furnace.position.set(-2.05, 0.34 + 1.675, -0.15);
  root.add(furnace);

  const hearthArch = createIwaArchedPortal(palette, 1.45, 1.92, 0.48, 'Forge_Hearth_Arch');
  hearthArch.position.set(-2.05, 0.32, 1.32);
  root.add(hearthArch);

  const emberCore = makeIwaMesh(
    new THREE.BoxGeometry(1.18, 0.88, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  emberCore.position.set(-2.05, 0.92, 1.46);
  root.add(emberCore);

  // Tall heavy stone-and-iron furnace chimney stack with terracotta smoke cowl
  const chimney = createBeveledIwaDrumMesh(
    0.46,
    0.68,
    6.8,
    palette.stoneDark,
    palette,
    { radialSegments: 18, subtleEdges: true, bevel: 0.035 },
  );
  chimney.position.set(-2.15, 3.74, -0.65);
  root.add(chimney);

  const cowl = makeIwaMesh(
    new THREE.ConeGeometry(0.68, 0.46, 16),
    palette.terracottaRoof,
    palette,
    { subtleEdges: true },
  );
  cowl.position.set(-2.15, 7.36, -0.65);
  root.add(cowl);

  // Outdoor blacksmith anvil on wooden stump + water quench barrel
  const stump = createBeveledIwaDrumMesh(
    0.24,
    0.28,
    0.56,
    palette.woodTimber,
    palette,
    { radialSegments: 14, noEdges: true, bevel: 0.02 },
  );
  stump.position.set(-3.18, 0.62, 1.46);
  root.add(stump);

  const anvil = createBeveledIwaBlockMesh(
    0.56,
    0.24,
    0.28,
    palette.ironDark,
    palette,
    { noEdges: true, cornerRadius: 0.03, bevel: 0.02 },
  );
  anvil.position.set(-3.18, 1.0, 1.46);
  root.add(anvil);

  const barrel = createBeveledIwaDrumMesh(
    0.26,
    0.24,
    0.62,
    palette.woodTimber,
    palette,
    { radialSegments: 16, subtleEdges: true, bevel: 0.025 },
  );
  barrel.position.set(-0.92, 0.65, 1.56);
  root.add(barrel);

  // Right stone armory & shinobi tool shopfront
  const shop = createBeveledIwaBlockMesh(
    3.82,
    3.65,
    2.95,
    palette.strataStone,
    palette,
    { name: 'Forge_Armory_Shop', cornerRadius: 0.14, bevel: 0.05 },
  );
  shop.position.set(1.62, 0.34 + 1.825, -0.15);
  root.add(shop);

  const shopDoor = createIwaArchedPortal(palette, 1.08, 1.92, 0.42, 'Forge_Shop_Door', {
    withTerracottaHood: true,
  });
  shopDoor.position.set(0.66, 0.32, 1.34);
  root.add(shopDoor);

  const winF = createBeveledIwaBlockMesh(
    1.52,
    1.24,
    0.14,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  winF.position.set(2.38, 1.62, 1.34);
  root.add(winF);

  const winG = makeIwaMesh(
    new THREE.BoxGeometry(1.34, 1.04, 0.09),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  winG.position.set(2.38, 1.62, 1.38);
  root.add(winG);

  // Stacked dark iron ore ingots outside the forge shop
  for (let i = 0; i < 3; i++) {
    const ingot = createBeveledIwaBlockMesh(
      0.42,
      0.2,
      0.32,
      palette.ironDark,
      palette,
      { noEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    ingot.position.set(2.02 + i * 0.46, 0.44, 1.58);
    root.add(ingot);
  }

  // Shop fascia, sculpted 3D terracotta hip roof & Forge signboard mounted cleanly proud!
  const roofGroup = new THREE.Group();
  const fascia = createBeveledIwaBlockMesh(
    4.12,
    0.28,
    3.25,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.035 },
  );
  fascia.position.set(1.62, 4.12, -0.15);
  roofGroup.add(fascia);

  const hipRoof = createIwaTerracottaHipRoof(palette, 3.98, 3.12, 1.42, 'Forge_Shop_Hip_Roof');
  hipRoof.position.set(1.62, 4.24, -0.15);
  roofGroup.add(hipRoof);

  addSignBrackets(roofGroup, palette, [0.92, 2.32], 4.08, 1.58, 0.34);
  const sign = createIwaSignboard(palette, palette.signForge, 2.45, 0.88, 'Forge_Signboard');
  sign.position.set(1.62, 4.08, 1.78);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 22. Mountain Herb & Earth Apothecary (1x1 cell = 4m x 4m, H ~7.2m)
 * Two-story cliffside herbalist & chakra-salve shop with cantilevered upper study,
 * alpine herb planter box, ceramic potion jars, stepped beehive dome & Apothecary signboard!
 */
export function buildHerbApothecary(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Herb_Apothecary';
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

  const lower = createBeveledIwaBlockMesh(
    3.36,
    2.55,
    2.86,
    palette.strataStone,
    palette,
    { name: 'Apothecary_Lower_Shop', cornerRadius: 0.12, bevel: 0.045 },
  );
  lower.position.set(0, 0.32 + 1.275, -0.2);
  root.add(lower);

  const door = createIwaArchedPortal(palette, 0.94, 1.78, 0.38, 'Apothecary_Door', {
    withSteps: true,
  });
  door.position.set(-0.78, 0.3, 1.24);
  root.add(door);

  const winF = createBeveledIwaBlockMesh(
    1.36,
    1.12,
    0.14,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  winF.position.set(0.76, 1.48, 1.24);
  root.add(winF);

  const winG = makeIwaMesh(
    new THREE.BoxGeometry(1.18, 0.94, 0.09),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  winG.position.set(0.76, 1.48, 1.28);
  root.add(winG);

  // Herb mortar & salve jars lined along the wooden window ledge
  const ledge = createBeveledIwaBlockMesh(
    1.44,
    0.12,
    0.36,
    palette.woodTimber,
    palette,
    { noEdges: true, cornerRadius: 0.03, bevel: 0.015 },
  );
  ledge.position.set(0.76, 0.88, 1.38);
  root.add(ledge);

  for (let i = 0; i < 3; i++) {
    const jar = createBeveledIwaDrumMesh(
      0.09,
      0.12,
      0.24,
      i === 1 ? palette.shrubGreen : palette.terracottaRoof,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.015 },
    );
    jar.position.set(0.38 + i * 0.38, 1.06, 1.42);
    root.add(jar);
  }

  const awning = createBeveledIwaBlockMesh(
    3.52,
    0.12,
    0.72,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  awning.position.set(0, 2.58, 1.42);
  awning.rotation.x = 0.24;
  root.add(awning);

  // Cantilevered upper stone apothecary loft with alpine herb planter box
  const upperGroup = new THREE.Group();
  const upper = createBeveledIwaBlockMesh(
    3.54,
    1.65,
    3.08,
    palette.beehiveStone,
    palette,
    { name: 'Apothecary_Upper_Loft', subtleEdges: true, cornerRadius: 0.12, bevel: 0.045 },
  );
  upper.position.set(0, 2.87 + 0.825, -0.2);
  upperGroup.add(upper);

  const upperWin = createBeveledIwaBlockMesh(
    3.62,
    0.78,
    2.2,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  upperWin.position.set(0, 3.68, -0.2);
  upperGroup.add(upperWin);

  const herbBox = createBeveledIwaBlockMesh(
    2.15,
    0.26,
    0.38,
    palette.woodTimber,
    palette,
    { noEdges: true, cornerRadius: 0.03, bevel: 0.02 },
  );
  herbBox.position.set(0, 3.12, 1.48);
  upperGroup.add(herbBox);

  const herbs = createIwaShrubCluster(palette, 0.44, 71);
  herbs.position.set(0, 3.24, 1.48);
  upperGroup.add(herbs);

  const dome = createIwaBeehiveDome(palette, 1.52, 2.55, 5, {
    terracottaTip: true,
    withFinial: true,
    name: 'Apothecary_Dome',
  });
  dome.position.set(0, 4.52, -0.2);
  upperGroup.add(dome);

  addSignBrackets(upperGroup, palette, [-0.68, 0.68], 4.44, 1.44, 0.32);
  const sign = createIwaSignboard(palette, palette.signApothecary, 2.25, 0.78, 'Apothecary_Signboard');
  sign.position.set(0, 4.46, 1.62);
  upperGroup.add(sign);

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 23. Earth-Style Scroll & Map Shop (2x1 cells = 8m x 4m, H ~7.4m)
 * Scholarly canyon arcade with twin glowing scroll windows, outdoor rolled-scroll racks,
 * dual beehive roof cupolas & crisp Scroll Merchant signboard!
 */
export function buildScrollMerchant(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Scroll_Merchant';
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

  const body = createBeveledIwaBlockMesh(
    7.15,
    4.05,
    2.88,
    palette.strataStone,
    palette,
    { name: 'Scroll_Shop_Hall', cornerRadius: 0.16, bevel: 0.05 },
  );
  body.position.set(0, 0.34 + 2.025, -0.3);
  root.add(body);

  // Upper recessed arched gallery windows
  const upperWin = createBeveledIwaBlockMesh(
    6.45,
    0.92,
    2.96,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  upperWin.position.set(0, 3.45, -0.3);
  root.add(upperWin);

  // Center carved arched entrance with terracotta hood
  const door = createIwaArchedPortal(palette, 1.38, 2.18, 0.44, 'Scroll_Shop_Door', {
    withTerracottaHood: true,
    withSteps: true,
  });
  door.position.set(0, 0.32, 1.15);
  root.add(door);

  // Flanking glowing scroll display windows + outdoor timber scroll tube racks & lanterns
  for (const sx of [-1, 1]) {
    const winF = createBeveledIwaBlockMesh(
      1.92,
      1.32,
      0.14,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    winF.position.set(sx * 2.22, 1.62, 1.16);
    root.add(winF);

    const winG = makeIwaMesh(
      new THREE.BoxGeometry(1.72, 1.12, 0.09),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    winG.position.set(sx * 2.22, 1.62, 1.2);
    root.add(winG);

    const awning = createBeveledIwaBlockMesh(
      2.15,
      0.12,
      0.85,
      palette.terracottaRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    awning.position.set(sx * 2.22, 2.58, 1.48);
    awning.rotation.x = 0.25;
    root.add(awning);

    // Outdoor timber scroll stand holding 3 rolled ninja earth-release scrolls
    const stand = createBeveledIwaBlockMesh(
      1.22,
      0.56,
      0.42,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    stand.position.set(sx * 2.22, 0.62, 1.46);
    root.add(stand);

    for (let s = -1; s <= 1; s++) {
      const scrollRoll = createBeveledIwaDrumMesh(
        0.08,
        0.08,
        0.58,
        s === 0 ? palette.crimsonTrim : palette.stoneLight,
        palette,
        { radialSegments: 12, noEdges: true, bevel: 0.015 },
      );
      scrollRoll.rotation.z = Math.PI / 2;
      scrollRoll.position.set(sx * 2.22, 0.98 + (s === 0 ? 0.1 : 0), 1.46 + s * 0.1);
      root.add(scrollRoll);
    }

    const lamp = createIwaLantern(palette, 0.76);
    lamp.position.set(sx * 1.05, 2.52, 1.56);
    root.add(lamp);
  }

  // Roof cornice, twin beehive cupolas & Scroll Merchant signboard
  const roofGroup = new THREE.Group();
  const cornice = createBeveledIwaBlockMesh(
    7.46,
    0.28,
    3.18,
    palette.stoneLight,
    palette,
    { subtleEdges: true, cornerRadius: 0.12, bevel: 0.035 },
  );
  cornice.position.set(0, 4.52, -0.3);
  roofGroup.add(cornice);

  for (const dx of [-2.25, 2.25]) {
    const cupola = createIwaBeehiveDome(palette, 1.32, 2.55, 5, {
      terracottaTip: true,
      withFinial: true,
    });
    cupola.position.set(dx, 4.66, -0.3);
    roofGroup.add(cupola);
  }

  addSignBrackets(roofGroup, palette, [-0.88, 0.88], 4.58, 1.38, 0.34);
  const sign = createIwaSignboard(palette, palette.signScroll, 2.6, 0.9, 'Scroll_Signboard');
  sign.position.set(0, 4.66, 1.56);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.9);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 24. Cantilevered Cliffside Villa (2x1 cells = 8m x 4m, H ~8.6m)
 * Dramatic elevated Iwagakure home perched atop battered rock piers & twin vault arches with
 * an overhanging living gallery, wooden balcony deck, side stairs & staggered beehive domes!
 */
export function buildCantileverCliffVilla(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Cantilever_Cliff_Villa';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Heavy bedrock foundation base pierced by twin recessed vault arches
  const cliffBase = createBeveledIwaBlockMesh(
    7.52,
    2.55,
    3.25,
    palette.canyonCrag,
    palette,
    { name: 'Villa_Bedrock_Piers', subtleEdges: true, cornerRadius: 0.18, bevel: 0.06 },
  );
  cliffBase.position.set(0, 1.275, -0.15);
  root.add(cliffBase);

  for (const ax of [-2.05, 1.85]) {
    const arch = createIwaArchedPortal(palette, 1.38, 1.95, 0.44);
    arch.position.set(ax, 0.04, 1.48);
    root.add(arch);
  }

  // Carved solid exterior stone stairs climbing up the front center to the upper gallery
  for (let i = 0; i < 6; i++) {
    const stepH = 0.34 + i * 0.42;
    const step = createBeveledIwaBlockMesh(
      1.18,
      stepH,
      0.38,
      palette.stoneLight,
      palette,
      { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    step.position.set(-0.08, stepH * 0.5, 1.88 - i * 0.1);
    root.add(step);
  }

  // Four sloped stone corbel brackets supporting the cantilevered upper living gallery
  for (const cx of [-3.1, -1.05, 1.05, 3.1]) {
    const corbel = createBeveledIwaBlockMesh(
      0.42,
      0.95,
      0.72,
      palette.stoneDark,
      palette,
      { noEdges: true, cornerRadius: 0.04, bevel: 0.025 },
    );
    corbel.position.set(cx, 2.25, 1.56);
    corbel.rotation.x = 0.45;
    root.add(corbel);
  }

  // Overhanging upper living hall + cantilevered timber balcony deck
  const upperHall = createBeveledIwaBlockMesh(
    7.68,
    2.68,
    3.55,
    palette.strataStone,
    palette,
    { name: 'Villa_Cantilever_Hall', cornerRadius: 0.16, bevel: 0.05 },
  );
  upperHall.position.set(0, 2.55 + 1.34, 0.05);
  root.add(upperHall);

  const upperWin = createBeveledIwaBlockMesh(
    7.76,
    0.95,
    2.65,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  upperWin.position.set(0, 4.05, 0.05);
  root.add(upperWin);

  const entry = createIwaArchedPortal(palette, 1.02, 1.78, 0.38, 'Villa_Upper_Door', {
    withTerracottaHood: true,
  });
  entry.position.set(-0.08, 2.58, 1.82);
  root.add(entry);

  // Right cantilevered timber balcony with railing & warm hearth lantern
  const deck = createBeveledIwaBlockMesh(
    2.65,
    0.18,
    0.85,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  deck.position.set(2.15, 2.64, 2.15);
  root.add(deck);

  const rail = createBeveledIwaBlockMesh(
    2.65,
    0.56,
    0.1,
    palette.woodTimber,
    palette,
    { noEdges: true, cornerRadius: 0.02, bevel: 0.015 },
  );
  rail.position.set(2.15, 3.02, 2.52);
  root.add(rail);

  const lamp = createIwaLantern(palette, 0.76);
  lamp.position.set(0.88, 3.72, 2.08);
  root.add(lamp);

  const scrub = createIwaShrubCluster(palette, 0.78, 83);
  scrub.position.set(-3.18, 0.34, 1.48);
  root.add(scrub);

  // Pair of staggered stepped beehive roof domes & chimney flue
  const roofGroup = new THREE.Group();
  const domeL = createIwaBeehiveDome(palette, 1.62, 3.35, 6, {
    terracottaTip: true,
    withFinial: true,
  });
  domeL.position.set(-1.82, 5.22, 0.05);
  roofGroup.add(domeL);

  const domeR = createIwaBeehiveDome(palette, 1.45, 2.65, 5, { terracottaTip: true });
  domeR.position.set(1.85, 5.22, 0.05);
  roofGroup.add(domeR);

  const chimney = createBeveledIwaDrumMesh(
    0.18,
    0.24,
    1.85,
    palette.stoneDark,
    palette,
    { radialSegments: 14, subtleEdges: true, bevel: 0.025 },
  );
  chimney.position.set(0.05, 6.1, -0.95);
  roofGroup.add(chimney);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 25. Walled Courtyard Arch House (2x2 cells = 8m x 8m, H ~7.9m)
 * Multi-family Earth-country residential compound enclosed by battered stone walls with an
 * arched courtyard gate, L-shaped living wings, terracotta verandas, moss garden & beehive cupola!
 */
export function buildCourtyardArchHouse(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Courtyard_Arch_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledIwaBlockMesh(
    7.84,
    0.36,
    7.84,
    palette.cobblePlaza,
    palette,
    { subtleEdges: true, cornerRadius: 0.16, bevel: 0.045 },
  );
  plinth.position.y = 0.18;
  root.add(plinth);

  // Rear main living wing
  const mainWing = createBeveledIwaBlockMesh(
    5.2,
    3.85,
    3.15,
    palette.strataStone,
    palette,
    { name: 'Courtyard_Main_Wing', cornerRadius: 0.14, bevel: 0.05 },
  );
  mainWing.position.set(0.95, 0.36 + 1.925, -1.9);
  root.add(mainWing);

  const mainWin = createBeveledIwaBlockMesh(
    4.45,
    1.08,
    3.24,
    palette.slitWindow,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  mainWin.position.set(0.95, 2.85, -1.9);
  root.add(mainWin);

  const mainDoor = createIwaArchedPortal(palette, 1.18, 1.95, 0.42, 'Courtyard_Inner_Door', {
    withTerracottaHood: true,
  });
  mainDoor.position.set(1.1, 0.34, -0.32);
  root.add(mainDoor);

  // Left flanking L-wing
  const sideWing = createBeveledIwaBlockMesh(
    2.65,
    3.05,
    3.75,
    palette.strataStone,
    palette,
    { name: 'Courtyard_Side_Wing', cornerRadius: 0.12, bevel: 0.045 },
  );
  sideWing.position.set(-2.2, 0.36 + 1.525, -0.25);
  root.add(sideWing);

  const sideRoof = createIwaTerracottaHipRoof(
    palette,
    2.88,
    3.98,
    1.32,
    'Courtyard_Side_Hip_Roof',
  );
  sideRoof.position.set(-2.2, 3.39, -0.25);
  root.add(sideRoof);

  // Main wing roof deck + central stepped beehive cupola
  const roofGroup = new THREE.Group();
  const mainCap = createBeveledIwaBlockMesh(
    5.55,
    0.28,
    3.45,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.12, bevel: 0.04 },
  );
  mainCap.position.set(0.95, 4.35, -1.9);
  roofGroup.add(mainCap);

  const cupola = createIwaBeehiveDome(palette, 1.72, 3.35, 6, {
    terracottaTip: true,
    withFinial: true,
  });
  cupola.position.set(0.95, 4.48, -1.9);
  roofGroup.add(cupola);
  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.1);

  // Enclosed battered stone courtyard perimeter walls with terracotta coping
  for (const [wx, wz, ww, wd] of [
    [3.56, 1.45, 0.42, 4.4],
    [-3.56, 2.55, 0.42, 2.2],
    [-1.75, 3.55, 3.6, 0.42],
    [2.82, 3.55, 1.55, 0.42],
  ]) {
    const wall = createBeveledIwaBlockMesh(
      ww,
      1.48,
      wd,
      palette.strataStone,
      palette,
      { subtleEdges: true, cornerRadius: 0.05, bevel: 0.03 },
    );
    wall.position.set(wx, 0.36 + 0.74, wz);
    root.add(wall);

    const cap = createBeveledIwaBlockMesh(
      ww + 0.14,
      0.14,
      wd + 0.14,
      palette.terracottaRoof,
      palette,
      { noEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    cap.position.set(wx, 0.36 + 1.55, wz);
    root.add(cap);
  }

  // Proud arched stone courtyard entry gate + hanging lantern
  const gate = createIwaArchedPortal(palette, 1.48, 2.18, 0.58, 'Courtyard_Compound_Gate', {
    withTerracottaHood: true,
    withSteps: true,
  });
  gate.position.set(1.05, 0.34, 3.55);
  root.add(gate);

  const lantern = createIwaLantern(palette, 0.78);
  lantern.position.set(2.08, 1.78, 3.68);
  root.add(lantern);

  // Courtyard alpine rock garden, boulder cairn & clay water jar
  const boulder = createIwaCanyonCrag(palette, {
    baseRadius: 0.68,
    topRadius: 0.28,
    height: 1.08,
    radialSegs: 10,
    heightSegs: 5,
    seed: 91,
  });
  boulder.position.set(-1.35, 0.36, 2.15);
  root.add(boulder);

  const garden = createIwaShrubCluster(palette, 0.88, 97);
  garden.position.set(-2.15, 0.36, 2.45);
  root.add(garden);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 26. Twin-Dome Canyon Duplex (2x1 cells = 8m x 4m, H ~7.2m)
 * Paired circular stone townhouses sharing a carved party wall and terracotta porch hood,
 * crowned by twin staggered stepped beehive domes, hearth chimney & warm entry lanterns!
 */
export function buildTwinBeehiveDuplex(palette: IwaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Iwa_Twin_Beehive_Duplex';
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

  // Shared central stone party-wall connector
  const bridgeWall = createBeveledIwaBlockMesh(
    2.15,
    2.55,
    2.25,
    palette.stoneDark,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.04 },
  );
  bridgeWall.position.set(0, 0.34 + 1.275, -0.15);
  root.add(bridgeWall);

  const bridgeRoof = createBeveledIwaBlockMesh(
    2.35,
    0.22,
    2.55,
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.08, bevel: 0.03 },
  );
  bridgeRoof.position.set(0, 3.0, -0.15);
  root.add(bridgeRoof);

  // Two paired beehive residences (left slightly taller, right compact with hearth chimney)
  const units: Array<[number, number, number, number, boolean]> = [
    [-1.92, 1.66, 2.75, 3.85, true],
    [1.92, 1.6, 2.45, 3.25, false],
  ];

  for (const [ux, rad, bodyH, domeH, withFinial] of units) {
    const unitGrp = new THREE.Group();
    unitGrp.position.set(ux, 0, -0.1);
    root.add(unitGrp);

    const body = createBeveledIwaDrumMesh(
      rad * 0.92,
      rad,
      bodyH,
      palette.strataStone,
      palette,
      { name: 'Duplex_Unit_Body', radialSegments: 28, bevel: 0.045 },
    );
    body.position.set(0, 0.34 + bodyH * 0.5, 0);
    unitGrp.add(body);
    addIwaStoneBands(unitGrp, palette, rad * 0.96, 1.2, 0.34 + bodyH - 0.4, 1.2, 28);

    const win = makeIwaMesh(
      new THREE.CylinderGeometry(rad * 0.98, rad, 0.85, 28, 1, true),
      palette.slitWindow,
      palette,
      { noEdges: true },
    );
    win.position.set(0, 0.34 + bodyH * 0.68, 0);
    unitGrp.add(win);

    const door = createIwaArchedPortal(palette, 0.92, 1.64, 0.42, 'Duplex_Door', {
      withTerracottaHood: true,
      withSteps: true,
    });
    door.position.set(0, 0.32, rad - 0.04);
    unitGrp.add(door);

    const lamp = createIwaLantern(palette, 0.65);
    lamp.position.set(ux < 0 ? -0.82 : 0.82, 1.92, rad + 0.14);
    unitGrp.add(lamp);

    const dome = createIwaBeehiveDome(palette, rad * 1.04, domeH, 6, {
      terracottaTip: true,
      withFinial,
    });
    dome.position.set(ux, 0.34 + bodyH, -0.1);
    root.add(dome);
    addExplode(explodeLayers, dome, 2.0);
  }

  // Side chimney flue & cozy shared front bush & terracotta water amphora
  const flue = createBeveledIwaDrumMesh(
    0.16,
    0.22,
    1.75,
    palette.stoneDark,
    palette,
    { radialSegments: 14, subtleEdges: true, bevel: 0.025 },
  );
  flue.position.set(2.92, 3.55, -0.78);
  root.add(flue);

  const shrub = createIwaShrubCluster(palette, 0.66, 107);
  shrub.position.set(0, 0.34, 1.15);
  root.add(shrub);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}
