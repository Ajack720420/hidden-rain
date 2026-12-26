import * as THREE from 'three';
import { SunaPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece } from './buildHiddenCloudPieces';

type ExplodeLayer = BuiltNarutoPiece['explodeLayers'][number];
type GateAnimPair = BuiltNarutoPiece['animatedGates'][number];
import { SunaMaterialPalette } from './sunaMaterials';
import {
  addAdobeVigaBeams,
  createBeveledAdobeMesh,
  createBeveledDrumMesh,
  createHospitalCrestMedallion,
  createRecessedWindowStrip,
  createSunaAdobeDome,
  createSunaArchedPortal,
  createSunaBanner,
  createSunaDatePalm,
  createSunaDustCluster,
  createSunaLantern,
  createSunaSandstoneMesa,
  createSunaShadeCanopy,
  createSunaSignboard,
  createSunaUtilityPole,
  createSunaWaterJar,
  createSunaWindTurbine,
  createWindCrestMedallion,
  makeSunaMesh,
} from './sunaGeometryHelpers';
import { buildAAADesertAgave, buildAAAPebbleCluster, buildAAARock } from './narutoFoliageEngine';

function addBracketedSign(
  parent: THREE.Group,
  mats: SunaMaterialPalette,
  signMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  wallZ: number,
  name: string,
): void {
  const sign = createSunaSignboard(mats, signMat, w, h, name);
  sign.position.set(x, y, z);
  parent.add(sign);

  const span = Math.max(0.18, Math.abs(z - wallZ));
  for (const sx of [-w * 0.34, w * 0.34]) {
    const strut = makeSunaMesh(
      new THREE.BoxGeometry(0.08, 0.08, span),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    strut.position.set(x + sx, y, (z + wallZ) * 0.5);
    parent.add(strut);
  }
}

/** 1. Kazekage Grand Dome Citadel (3x3, H 20.0m) — Iconic colossal spherical adobe dome & Kazekage balcony */
function buildKazekageResidence(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_01_Kazekage_Grand_Citadel';
  const explodeLayers: ExplodeLayer[] = [];

  // Tier 1: Wide battered sandstone terrace base + grand ceremonial stairway
  const baseGrp = new THREE.Group();
  const plinth = createBeveledDrumMesh(5.1, 5.7, 1.5, mats.sandstoneMesa, mats, {
    radialSegs: 28,
    bevel: 0.14,
    subtleEdges: true,
  });
  plinth.position.y = 0.75;
  baseGrp.add(plinth);

  const terraceCap = createBeveledDrumMesh(5.2, 5.28, 0.26, mats.adobeLight, mats, {
    radialSegs: 28,
    bevel: 0.06,
    subtleEdges: true,
  });
  terraceCap.position.y = 1.62;
  baseGrp.add(terraceCap);

  // Grand desert entry staircase on +Z with beveled treads
  for (let s = 0; s < 5; s++) {
    const step = createBeveledAdobeMesh(
      3.2 + s * 0.36,
      0.3,
      0.58,
      mats.adobeLight,
      mats,
      { subtleEdges: true, cornerRadius: 0.1, bevelSize: 0.04 },
    );
    step.position.set(0, 0.15 + (4 - s) * 0.3, 4.45 + s * 0.34);
    baseGrp.add(step);
  }
  root.add(baseGrp);

  // Tier 2: Circular fortified main council drum + 4 sweeping radial buttress wings
  const drumGrp = new THREE.Group();
  const mainDrum = createBeveledDrumMesh(4.1, 4.55, 6.2, mats.adobeDome, mats, {
    radialSegs: 32,
    bevel: 0.16,
    entasis: 0.025,
    subtleEdges: true,
  });
  mainDrum.position.y = 4.7;
  drumGrp.add(mainDrum);

  // Panoramic recessed desert window belt wrapping the upper drum
  const winBelt = makeSunaMesh(
    new THREE.CylinderGeometry(4.16, 4.24, 1.45, 28, 1, true),
    mats.desertWindow,
    mats,
    { noEdges: true },
  );
  winBelt.position.y = 6.25;
  drumGrp.add(winBelt);

  // Upper emerald-trimmed desert cornice ring
  const cornice = makeSunaMesh(
    new THREE.TorusGeometry(4.2, 0.18, 8, 28),
    mats.emeraldAccent,
    mats,
    { noEdges: true },
  );
  cornice.rotation.x = Math.PI / 2;
  cornice.position.y = 7.7;
  drumGrp.add(cornice);

  // 4 radial desert flying buttresses anchoring the drum
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const butt = new THREE.Group();
    butt.rotation.y = ang;

    const fin = makeSunaMesh(
      new THREE.BoxGeometry(0.95, 5.4, 2.2),
      mats.adobeDark,
      mats,
      { subtleEdges: true },
    );
    fin.position.set(0, 4.3, 4.35);
    fin.rotation.x = 0.18;
    butt.add(fin);

    // Satellite miniature clay annex dome on the flanking rear & front-corner piers
    const satDrum = makeSunaMesh(
      new THREE.CylinderGeometry(1.05, 1.22, 3.2, 16),
      mats.adobeDome,
      mats,
      { subtleEdges: true },
    );
    satDrum.position.set(0, 3.2, 4.85);
    butt.add(satDrum);

    const satDome = createSunaAdobeDome(mats, 1.12, 1.55, {
      bulbous: 1.12,
      withFinial: true,
    });
    satDome.position.set(0, 4.75, 4.85);
    butt.add(satDome);

    drumGrp.add(butt);
  }

  // Grand arched ground entrance + cantilevered Kazekage overlook balcony with '風' crest!
  const portal = createSunaArchedPortal(mats, 2.2, 3.0, 0.85, 'Kazekage_Main_Portal', {
    withAwning: true,
  });
  portal.position.set(0, 1.72, 4.32);
  drumGrp.add(portal);

  // Cantilevered Kazekage command balcony (beveled adobe deck + protruding cedar corbel beams)
  const balcDeck = createBeveledAdobeMesh(3.48, 0.36, 1.75, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevelSize: 0.06,
  });
  balcDeck.position.set(0, 6.2, 4.55);
  drumGrp.add(balcDeck);

  addAdobeVigaBeams(drumGrp, mats, {
    x: 0,
    y: 5.98,
    z: 5.05,
    spanX: 2.7,
    count: 5,
    lengthZ: 0.9,
    radius: 0.08,
  });

  const balcParapet = createBeveledAdobeMesh(3.42, 0.72, 0.26, mats.adobeDark, mats, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  balcParapet.position.set(0, 6.72, 5.28);
  drumGrp.add(balcParapet);

  const windCrest = createWindCrestMedallion(mats, 0.96, 'Kazekage_Wind_Crest');
  windCrest.position.set(0, 8.2, 4.38);
  drumGrp.add(windCrest);

  for (const sx of [-1.45, 1.45]) {
    const banner = createSunaBanner(mats, 0.56, 2.35);
    banner.position.set(sx, 4.55, 5.2);
    drumGrp.add(banner);
  }
  root.add(drumGrp);
  explodeLayers.push({ obj: drumGrp, baseY: 0, lift: 1.6 });

  // Tier 3: Iconic Colossal Spherical Sunagakure Kazekage Dome + Wind Observatory Crown
  const domeGrp = new THREE.Group();
  const grandDome = createSunaAdobeDome(mats, 4.05, 6.2, {
    bulbous: 1.16,
    withRibs: true,
    withVentCap: true,
    withFinial: true,
    name: 'Kazekage_Spherical_Dome',
  });
  grandDome.position.y = 7.75;
  domeGrp.add(grandDome);

  // Rooftop high-altitude desert wind-vane beacon ring seated directly on the finial tip
  const beaconCup = makeSunaMesh(
    new THREE.CylinderGeometry(0.28, 0.14, 0.26, 12),
    mats.brassGold,
    mats,
    { noEdges: true },
  );
  beaconCup.position.y = 16.76;
  domeGrp.add(beaconCup);

  const beaconOrb = makeSunaMesh(
    new THREE.SphereGeometry(0.36, 14, 14),
    mats.lanternGlow,
    mats,
    { noEdges: true, castShadow: false },
  );
  beaconOrb.position.y = 17.08;
  domeGrp.add(beaconOrb);

  // Twin side wind turbines mounted on cantilevered iron outrigger brackets clear of the bulbous dome
  for (const sx of [-1, 1]) {
    const outrigger = makeSunaMesh(
      new THREE.BoxGeometry(1.55, 0.16, 0.18),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    outrigger.position.set(sx * 4.32, 8.2, 0);
    domeGrp.add(outrigger);

    const strut = makeSunaMesh(
      new THREE.BoxGeometry(1.3, 0.12, 0.14),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    strut.position.set(sx * 4.42, 7.82, 0);
    strut.rotation.z = sx * 0.56;
    domeGrp.add(strut);

    const mast = makeSunaMesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.45, 8),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    mast.position.set(sx * 5.02, 8.92, 0);
    domeGrp.add(mast);

    const turbine = createSunaWindTurbine(mats, 1.12);
    turbine.position.set(sx * 5.02, 9.52, 0.28);
    domeGrp.add(turbine);
  }

  root.add(domeGrp);
  explodeLayers.push({ obj: domeGrp, baseY: 0, lift: 3.4 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [beaconOrb] };
}

/** 2. Desert Wind-Power Spire (1x1, H 15.4m) — Tapered adobe minaret with dual desert wind turbines */
function buildWindTurbineSpire(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_02_Wind_Turbine_Spire';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledDrumMesh(1.62, 1.9, 1.8, mats.sandstoneMesa, mats, {
    radialSegs: 20,
    bevel: 0.14,
    entasis: 0.02,
  });
  plinth.position.y = 0.9;
  root.add(plinth);

  const shaftGrp = new THREE.Group();
  const shaft = createBeveledDrumMesh(1.12, 1.54, 9.6, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.16,
    entasis: 0.025,
  });
  shaft.position.y = 6.5;
  shaftGrp.add(shaft);

  // Recessed wind-slot windows & mudbrick collar bands
  for (const wy of [4.2, 7.2, 9.8]) {
    const t = (wy - 1.7) / 9.6;
    const r = 1.54 + (1.12 - 1.54) * t;
    const band = makeSunaMesh(
      new THREE.TorusGeometry(r + 0.06, 0.085, 8, 24),
      mats.adobeDark,
      mats,
      { noEdges: true },
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = wy;
    shaftGrp.add(band);
  }

  const slits = makeSunaMesh(
    new THREE.CylinderGeometry(1.27, 1.35, 1.25, 24, 1, true),
    mats.desertWindow,
    mats,
    { noEdges: true },
  );
  slits.position.y = 8.4;
  shaftGrp.add(slits);

  // Iron lookout gallery ring
  const gallery = createBeveledDrumMesh(1.48, 1.38, 0.26, mats.adobeLight, mats, {
    radialSegs: 24,
    bevel: 0.05,
    entasis: 0,
  });
  gallery.position.y = 11.2;
  shaftGrp.add(gallery);

  const rail = makeSunaMesh(
    new THREE.TorusGeometry(1.46, 0.045, 6, 18),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 11.75;
  shaftGrp.add(rail);

  // Small arched base doorway
  const door = createSunaArchedPortal(mats, 0.9, 1.55, 0.45);
  door.position.set(0, 1.75, 1.48);
  shaftGrp.add(door);

  root.add(shaftGrp);
  explodeLayers.push({ obj: shaftGrp, baseY: 0, lift: 1.4 });

  // Crown dome + primary desert wind-power turbine rotor!
  const crownGrp = new THREE.Group();
  const dome = createSunaAdobeDome(mats, 1.18, 2.25, {
    bulbous: 1.1,
    withFinial: true,
  });
  dome.position.y = 11.3;
  crownGrp.add(dome);

  const frontTurbine = createSunaWindTurbine(mats, 1.68);
  frontTurbine.position.set(0, 10.6, 1.46);
  crownGrp.add(frontTurbine);

  const rearTurbine = createSunaWindTurbine(mats, 1.12);
  rearTurbine.position.set(0, 7.6, -1.42);
  rearTurbine.rotation.y = Math.PI;
  crownGrp.add(rearTurbine);

  root.add(crownGrp);
  explodeLayers.push({ obj: crownGrp, baseY: 0, lift: 2.8 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 3. Twin-Dome Sand Observatory (2x1, H 13.6m) — Paired adobe towers bridged by shaded skywalk */
function buildTwinDomeObservatory(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_03_Twin_Dome_Observatory';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.4, 0.85, 3.6, mats.sandstoneMesa, mats, {
    cornerRadius: 0.34,
    bevelSize: 0.08,
  });
  plinth.position.y = 0.425;
  root.add(plinth);

  const towersGrp = new THREE.Group();
  const towerSpecs = [
    { x: -2.05, r: 1.48, h: 8.6, domeH: 2.8 },
    { x: 2.05, r: 1.32, h: 6.8, domeH: 2.4 },
  ];

  for (const t of towerSpecs) {
    const body = createBeveledDrumMesh(t.r * 0.88, t.r, t.h, mats.adobeDome, mats, {
      radialSegs: 24,
      bevel: 0.16,
      entasis: 0.03,
    });
    body.position.set(t.x, 0.85 + t.h * 0.5, 0);
    towersGrp.add(body);

    const wins = makeSunaMesh(
      new THREE.CylinderGeometry(t.r * 0.95, t.r * 0.98, 1.1, 24, 1, true),
      mats.desertWindow,
      mats,
      { noEdges: true },
    );
    wins.position.set(t.x, 0.85 + t.h * 0.72, 0);
    towersGrp.add(wins);

    const dome = createSunaAdobeDome(mats, t.r * 0.94, t.domeH, {
      bulbous: 1.12,
      withVentCap: true,
      withFinial: true,
    });
    dome.position.set(t.x, 0.85 + t.h, 0);
    towersGrp.add(dome);
  }

  // Shaded arched adobe skywalk connecting the twin domes
  const bridge = createBeveledAdobeMesh(3.4, 0.44, 1.38, mats.adobeLight, mats, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  bridge.position.set(0, 5.4, 0);
  towersGrp.add(bridge);

  const archUnder = makeSunaMesh(
    new THREE.TorusGeometry(1.1, 0.22, 6, 16, Math.PI),
    mats.adobeDark,
    mats,
    { noEdges: true },
  );
  archUnder.position.set(0, 4.2, 0);
  towersGrp.add(archUnder);

  const skyAwning = createSunaShadeCanopy(mats, 2.5, 1.3, 1.55, mats.saffronCloth);
  skyAwning.position.set(0, 5.6, 0);
  towersGrp.add(skyAwning);

  const door = createSunaArchedPortal(mats, 1.0, 1.7, 0.45);
  door.position.set(-2.05, 0.85, 1.44);
  towersGrp.add(door);

  root.add(towersGrp);
  explodeLayers.push({ obj: towersGrp, baseY: 0, lift: 1.8 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 4. Wind-Carved Canyon Mesa (2x2, H 26.8m) — Striated red-ochre sandstone cliff monolith with strata shelves & rim lookout */
function buildSandstoneMesaCrag(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_04_Sandstone_Mesa_Crag';
  const explodeLayers: ExplodeLayer[] = [];

  // Primary towering striated desert mesa + staggered east & west canyon rock buttress shoulders
  const mainMesa = createSunaSandstoneMesa(mats, {
    baseRadius: 3.15,
    topRadius: 1.88,
    height: 15.8,
    radialSegs: 16,
    heightSegs: 12,
    seed: 47,
    name: 'Primary_Sandstone_Mesa',
  });
  mainMesa.position.set(-0.22, 0, -0.18);
  root.add(mainMesa);

  const eastShoulder = createSunaSandstoneMesa(mats, {
    baseRadius: 1.85,
    topRadius: 1.04,
    height: 9.6,
    radialSegs: 14,
    heightSegs: 8,
    seed: 91,
    name: 'East_Canyon_Buttress',
  });
  eastShoulder.position.set(1.75, 0, 1.08);
  root.add(eastShoulder);

  const westSpur = createSunaSandstoneMesa(mats, {
    baseRadius: 1.48,
    topRadius: 0.78,
    height: 6.4,
    radialSegs: 12,
    heightSegs: 6,
    seed: 133,
    name: 'West_Sandstone_Spur',
  });
  westSpur.position.set(-1.92, 0, 1.22);
  root.add(westSpur);

  // Overhanging horizontal wind-carved geological sandstone strata caprock ledges
  for (const [lx, ly, lz, rt, rb, lh] of [
    [-0.22, 15.72, -0.18, 2.08, 1.82, 0.44],
    [-0.22, 11.4, -0.18, 2.48, 2.28, 0.36],
    [1.75, 9.52, 1.08, 1.24, 1.06, 0.34],
  ]) {
    const caprock = createBeveledDrumMesh(rt, rb, lh, mats.sandstoneMesa, mats, {
      radialSegs: 14,
      bevel: 0.06,
      subtleEdges: true,
    });
    caprock.position.set(lx, ly, lz);
    root.add(caprock);
  }

  // Sculpted angular sandstone talus boulders & hardy desert agave tufts hugging the canyon base
  const talusSpecs = [
    { x: -2.25, z: -1.65, rx: 0.92, ry: 0.62, rz: 0.78, s: 12 },
    { x: 2.15, z: -1.45, rx: 0.84, ry: 0.56, rz: 0.72, s: 29 },
    { x: 0.25, z: 2.48, rx: 0.76, ry: 0.48, rz: 0.66, s: 44 },
    { x: -1.25, z: 2.38, rx: 0.64, ry: 0.42, rz: 0.58, s: 61 },
  ];
  for (const t of talusSpecs) {
    const boulder = buildAAARock({
      rx: t.rx,
      ry: t.ry,
      rz: t.rz,
      style: 'sandstone',
      mat: mats.sandstoneMesa,
      seed: t.s,
      name: 'Mesa_Talus_Boulder',
    });
    boulder.position.set(t.x, t.ry * 0.45, t.z);
    root.add(boulder);
  }

  for (const [ax, ay, az, sc, sd] of [
    [1.22, 0.14, 2.48, 0.95, 7],
    [-2.45, 0.14, 0.18, 0.82, 19],
    [1.68, 9.72, 1.24, 0.72, 31],
  ]) {
    const agave = buildAAADesertAgave(sc, sd);
    agave.position.set(ax, ay, az);
    root.add(agave);
  }

  // Carved Sunagakure summit shinobi lookout station perched atop the flat mesa rim
  const lookoutGroup = new THREE.Group();
  lookoutGroup.name = 'Mesa_Rim_Lookout_Station';
  lookoutGroup.position.set(-0.22, 15.94, 0.18);

  const deck = createBeveledAdobeMesh(2.35, 0.18, 1.95, mats.cedarWood, mats, {
    name: 'Lookout_Timber_Deck',
    cornerRadius: 0.04,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  deck.position.set(0, 0.09, 0.52);
  lookoutGroup.add(deck);

  // Diagonal timber knee-braces anchoring the cantilevered lookout deck into the cliff rim
  for (const sx of [-0.88, 0.88]) {
    const strut = makeSunaMesh(
      new THREE.CylinderGeometry(0.065, 0.075, 1.55, 8),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    strut.position.set(sx, -0.58, 1.05);
    strut.rotation.x = 0.56;
    lookoutGroup.add(strut);
  }

  // Timber corner shelter posts, front railing & woven Sunagakure shade canopy
  for (const sx of [-1.02, 1.02]) {
    for (const sz of [-0.28, 1.32]) {
      const postH = sz > 0 ? 1.85 : 2.15;
      const post = makeSunaMesh(
        new THREE.CylinderGeometry(0.055, 0.068, postH, 8),
        mats.cedarWood,
        mats,
        { noEdges: true },
      );
      post.position.set(sx, postH * 0.5 + 0.12, sz);
      lookoutGroup.add(post);
    }
  }

  const frontRail = createBeveledAdobeMesh(2.12, 0.09, 0.09, mats.cedarWood, mats, {
    cornerRadius: 0.015,
    bevelSize: 0.01,
    noEdges: true,
  });
  frontRail.position.set(0, 0.92, 1.32);
  lookoutGroup.add(frontRail);

  for (const bx of [-0.54, 0, 0.54]) {
    const baluster = makeSunaMesh(
      new THREE.CylinderGeometry(0.032, 0.036, 0.78, 6),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    baluster.position.set(bx, 0.54, 1.32);
    lookoutGroup.add(baluster);
  }

  const canopy = createSunaShadeCanopy(mats, 2.38, 1.88, 0.22);
  canopy.position.set(0, 2.18, 0.54);
  lookoutGroup.add(canopy);

  // Hanging emerald-and-gold Sunagakure sentinel banner, desert signal lantern & clay water jars
  const banner = createSunaBanner(mats, 0.52, 1.85, 'Mesa_Lookout_Banner');
  banner.position.set(-0.98, -0.58, 1.54);
  lookoutGroup.add(banner);

  const lantern = createSunaLantern(mats, 1.08);
  lantern.position.set(1.02, 1.56, 1.46);
  lookoutGroup.add(lantern);

  const waterJar = createSunaWaterJar(mats, 0.85);
  waterJar.position.set(-0.64, 0.18, 0.42);
  lookoutGroup.add(waterJar);

  // Brass wind-vane anemometer spire crowning the desert lookout
  const windMast = makeSunaMesh(
    new THREE.CylinderGeometry(0.035, 0.05, 1.65, 8),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  windMast.position.set(0.86, 2.92, -0.18);
  lookoutGroup.add(windMast);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const arm = makeSunaMesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.48, 6),
      mats.brassGold,
      mats,
      { noEdges: true },
    );
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = ang;
    arm.position.set(0.86 + Math.cos(ang) * 0.24, 3.62, -0.18 + Math.sin(ang) * 0.24);
    lookoutGroup.add(arm);

    const cup = makeSunaMesh(
      new THREE.SphereGeometry(0.075, 8, 6),
      mats.brassGold,
      mats,
      { noEdges: true },
    );
    cup.position.set(0.86 + Math.cos(ang) * 0.48, 3.62, -0.18 + Math.sin(ang) * 0.48);
    lookoutGroup.add(cup);
  }

  root.add(lookoutGroup);
  explodeLayers.push({ obj: lookoutGroup, baseY: lookoutGroup.position.y, lift: 2.2 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 5. Sandstone Crater Terrace (2x2, H 5.8m) — Tiered desert mesa foundation with arches & palms */
function buildCraterTerrace(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_05_Sandstone_Crater_Terrace';

  const body = createBeveledAdobeMesh(7.5, 4.4, 7.5, mats.sandstoneMesa, mats, {
    subtleEdges: true,
    cornerRadius: 0.32,
    bevelSize: 0.12,
  });
  body.position.y = 2.2;
  root.add(body);

  const deck = createBeveledAdobeMesh(7.72, 0.36, 7.72, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.3,
    bevelSize: 0.07,
  });
  deck.position.y = 4.55;
  root.add(deck);

  // Recessed arched desert vaults on front face
  for (const ax of [-2.1, 0, 2.1]) {
    const niche = createSunaArchedPortal(mats, 1.35, 2.6, 0.45);
    niche.position.set(ax, 0, 3.74);
    root.add(niche);
  }

  // Low stepped beveled mudbrick parapet walls + corner desert date palm
  for (const sz of [-3.65, 3.65]) {
    const wall = createBeveledAdobeMesh(7.4, 0.72, 0.3, mats.adobeLight, mats, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    wall.position.set(0, 5.05, sz);
    root.add(wall);
  }

  const palm = createSunaDatePalm(mats, 2.3, 19);
  palm.position.set(-2.6, 4.72, -2.5);
  root.add(palm);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

/** 6. Arcaded Sand-Wall & Shade Walk (2x1, H 5.5m) — Shaded colonnade parapet with wind turbines & awnings */
function buildWindbreakWall(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_06_Arcaded_Sand_Wall';
  const explodeLayers: ExplodeLayer[] = [];

  // Stepped battered sandstone foundation wall + buttress pilasters
  const footing = createBeveledAdobeMesh(7.92, 0.42, 3.06, mats.sandstoneMesa, mats, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  footing.position.y = 0.21;
  root.add(footing);

  const base = createBeveledAdobeMesh(7.8, 2.02, 2.74, mats.sandstoneMesa, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.09,
  });
  base.position.y = 1.24;
  root.add(base);

  // Recessed desert sand-drainage arches along the lower bastion wall with dark shadow voids & forged iron grates
  for (const ax of [-2.25, 0, 2.25]) {
    const recess = createBeveledAdobeMesh(1.12, 1.38, 0.24, mats.portalVoid, mats, {
      cornerRadius: 0.36,
      bevelSize: 0.025,
      noEdges: true,
    });
    recess.position.set(ax, 1.02, 1.32);
    root.add(recess);

    const archFrame = createBeveledAdobeMesh(1.36, 1.54, 0.18, mats.adobeDome, mats, {
      cornerRadius: 0.42,
      bevelSize: 0.04,
      subtleEdges: true,
    });
    archFrame.position.set(ax, 1.06, 1.26);
    root.add(archFrame);

    for (const gx of [-0.32, 0, 0.32]) {
      const bar = makeSunaMesh(
        new THREE.CylinderGeometry(0.024, 0.024, 1.24, 6),
        mats.ironDark,
        mats,
        { noEdges: true },
      );
      bar.position.set(ax + gx, 1.02, 1.41);
      root.add(bar);
    }
  }

  // Tapered lower sandstone buttresses framing the bays
  for (const bx of [-3.58, -1.12, 1.12, 3.58]) {
    const buttress = createBeveledAdobeMesh(0.46, 2.18, 0.34, mats.adobeDome, mats, {
      cornerRadius: 0.1,
      bevelSize: 0.04,
      subtleEdges: true,
    });
    buttress.position.set(bx, 1.22, 1.42);
    root.add(buttress);
  }

  // Elevated flagged colonnade walkway deck + rear protective desert parapet rail
  const deck = createBeveledAdobeMesh(7.96, 0.28, 3.1, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevelSize: 0.055,
  });
  deck.position.y = 2.34;
  root.add(deck);

  const rearParapet = createBeveledAdobeMesh(7.72, 0.88, 0.34, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  rearParapet.position.set(0, 2.86, -1.28);
  root.add(rearParapet);

  // Rear timber patrol ladder + cedar rail posts along rear walkway
  for (const lx of [-2.4, 2.4]) {
    const post = makeSunaMesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.65, 8),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    post.position.set(lx, 3.52, -1.28);
    root.add(post);
  }
  const rearBeam = makeSunaMesh(
    new THREE.CylinderGeometry(0.042, 0.042, 4.9, 8),
    mats.cedarWood,
    mats,
    { noEdges: true },
  );
  rearBeam.rotation.z = Math.PI / 2;
  rearBeam.position.set(0, 3.74, -1.28);
  root.add(rearBeam);

  // Upper Arcaded Shade Colonnade (4 arched bays with stepped capitals, arched spandrels & wind-deflector roof!)
  const upperGrp = new THREE.Group();
  upperGrp.name = 'Windbreak_Colonnade_Upper';

  for (let i = 0; i < 5; i++) {
    const px = -3.4 + i * 1.7;
    const pierPlinth = createBeveledAdobeMesh(0.62, 0.26, 0.78, mats.adobeLight, mats, {
      cornerRadius: 0.08,
      bevelSize: 0.03,
      subtleEdges: true,
    });
    pierPlinth.position.set(px, 2.58, 0.88);
    upperGrp.add(pierPlinth);

    const pier = createBeveledAdobeMesh(0.48, 2.02, 0.64, mats.adobeDome, mats, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevelSize: 0.05,
    });
    pier.position.set(px, 3.58, 0.88);
    upperGrp.add(pier);

    const capital = createBeveledAdobeMesh(0.66, 0.2, 0.78, mats.adobeLight, mats, {
      cornerRadius: 0.08,
      bevelSize: 0.03,
      subtleEdges: true,
    });
    capital.position.set(px, 4.54, 0.88);
    upperGrp.add(capital);

    // Sculpted arched spandrel rib spanning each colonnade bay
    if (i < 4) {
      const bayCenter = px + 0.85;
      const archCrown = makeSunaMesh(
        new THREE.TorusGeometry(0.62, 0.11, 8, 16, Math.PI),
        mats.adobeLight,
        mats,
        { subtleEdges: true },
      );
      archCrown.position.set(bayCenter, 3.96, 0.88);
      upperGrp.add(archCrown);

      // Slatted cedar breeze-screen transom tucked under the arch
      const brace = makeSunaMesh(
        new THREE.CylinderGeometry(0.036, 0.036, 1.26, 8),
        mats.cedarWood,
        mats,
        { noEdges: true },
      );
      brace.rotation.z = Math.PI / 2;
      brace.position.set(bayCenter, 3.98, 0.88);
      upperGrp.add(brace);
    }
  }

  const lintel = createBeveledAdobeMesh(7.86, 0.48, 0.84, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  lintel.position.set(0, 4.78, 0.88);
  upperGrp.add(lintel);

  // Sculpted crenellated sand-deflector parapet merlons along the top wall ridge
  for (let i = 0; i < 7; i++) {
    const merlon = createBeveledAdobeMesh(0.76, 0.36, 0.36, mats.adobeDome, mats, {
      cornerRadius: 0.08,
      bevelSize: 0.035,
      subtleEdges: true,
    });
    merlon.position.set(-3.24 + i * 1.08, 5.18, 0.88);
    upperGrp.add(merlon);
  }

  // Twin spinning Sunagakure rooftop brass mini wind-scoop turbines seated cleanly atop the outer merlon pedestals
  for (const wx of [-3.24, 3.24]) {
    const turbine = createSunaWindTurbine(mats, 0.56);
    turbine.position.set(wx, 5.36, 0.88);
    upperGrp.add(turbine);
  }

  addAdobeVigaBeams(upperGrp, mats, {
    x: 0,
    y: 4.66,
    z: 1.34,
    spanX: 6.8,
    count: 9,
    lengthZ: 0.44,
    radius: 0.055,
  });

  // Striped desert cloth shade awning with cedar front tension pole & angled support struts
  const shade = createBeveledAdobeMesh(7.64, 0.09, 1.58, mats.awningStripe, mats, {
    noEdges: true,
    cornerRadius: 0.05,
    bevelSize: 0.02,
  });
  shade.position.set(0, 4.56, 1.72);
  shade.rotation.x = 0.24;
  upperGrp.add(shade);

  const awningBar = makeSunaMesh(
    new THREE.CylinderGeometry(0.036, 0.036, 7.68, 8),
    mats.cedarWood,
    mats,
    { noEdges: true },
  );
  awningBar.rotation.z = Math.PI / 2;
  awningBar.position.set(0, 4.38, 2.46);
  upperGrp.add(awningBar);

  for (const sx of [-3.4, -1.7, 0, 1.7, 3.4]) {
    const strut = makeSunaMesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.38, 6),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    strut.position.set(sx, 3.88, 1.82);
    strut.rotation.x = 0.72;
    upperGrp.add(strut);
  }

  // Glowing Suna desert lanterns & emerald-gold village wind banners
  for (const lx of [-2.55, 0, 2.55]) {
    const lant = createSunaLantern(mats, 0.88);
    lant.position.set(lx, 3.74, 1.44);
    upperGrp.add(lant);
  }

  for (const bx of [-3.4, 3.4]) {
    const banner = createSunaBanner(mats, 0.56, 1.72, 'Windbreak_Emerald_Banner');
    banner.position.set(bx, 3.45, 1.26);
    upperGrp.add(banner);
  }

  root.add(upperGrp);
  explodeLayers.push({ obj: upperGrp, baseY: 0, lift: 1.5 });

  // Ground-level desert storytelling props: clay water jars, sandstone windward talus boulders & desert agave
  for (const [jx, jz, sc] of [
    [-2.95, 1.72, 0.88],
    [-2.42, 1.78, 0.68],
    [2.82, 1.74, 0.82],
  ] as const) {
    const jar = createSunaWaterJar(mats, sc);
    jar.position.set(jx, 0.02, jz);
    root.add(jar);
  }

  for (const [rx, rz, sx, sy, sz, seed] of [
    [-3.68, -1.55, 0.68, 0.44, 0.56, 19],
    [3.62, -1.48, 0.62, 0.4, 0.52, 31],
    [0.88, -1.62, 0.54, 0.34, 0.46, 47],
  ] as const) {
    const rock = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      style: 'sandstone',
      seed,
    });
    rock.position.set(rx, sy * 0.44, rz);
    root.add(rock);
  }

  for (const [ax, az, sc, seed] of [
    [-3.45, 1.74, 0.82, 17],
    [3.42, -1.52, 0.78, 29],
  ] as const) {
    const agave = buildAAADesertAgave(sc, seed);
    agave.position.set(ax, 0.02, az);
    root.add(agave);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 7. Classic Suna Adobe Dome House (1x1, H 6.0m) — Iconic bulbous desert clay dwelling */
function buildAdobeDomeHouse(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_07_Adobe_Dome_House';
  const explodeLayers: ExplodeLayer[] = [];

  const pad = createBeveledDrumMesh(1.88, 1.98, 0.36, mats.sandPlaza, mats, {
    radialSegs: 24,
    bevel: 0.06,
    subtleEdges: true,
  });
  pad.position.y = 0.18;
  root.add(pad);

  const wallGrp = new THREE.Group();
  const drum = createBeveledDrumMesh(1.56, 1.72, 2.65, mats.adobeDome, mats, {
    radialSegs: 26,
    bevel: 0.11,
    entasis: 0.03,
    subtleEdges: true,
  });
  drum.position.y = 1.68;
  wallGrp.add(drum);

  const winStrip = makeSunaMesh(
    new THREE.CylinderGeometry(1.61, 1.65, 0.85, 22, 1, true),
    mats.desertWindow,
    mats,
    { noEdges: true },
  );
  winStrip.position.y = 2.25;
  wallGrp.add(winStrip);

  const portal = createSunaArchedPortal(mats, 0.92, 1.65, 0.45, 'House_Portal', {
    withAwning: true,
    withSteps: true,
  });
  portal.position.set(0, 0.36, 1.62);
  wallGrp.add(portal);

  // Side clay wind-vent pipe chimney
  const vent = makeSunaMesh(
    new THREE.CylinderGeometry(0.22, 0.28, 2.4, 10),
    mats.adobeLight,
    mats,
    { subtleEdges: true },
  );
  vent.position.set(1.38, 3.2, -0.55);
  wallGrp.add(vent);

  root.add(wallGrp);
  explodeLayers.push({ obj: wallGrp, baseY: 0, lift: 0.9 });

  const domeGrp = new THREE.Group();
  const dome = createSunaAdobeDome(mats, 1.64, 2.45, {
    bulbous: 1.14,
    withFinial: true,
  });
  dome.position.y = 2.98;
  domeGrp.add(dome);
  root.add(domeGrp);
  explodeLayers.push({ obj: domeGrp, baseY: 0, lift: 2.1 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 8. Clustered Desert Dome Dwellings (2x1, H 7.4m) — Organic trio of interlocking clay domes */
function buildClusteredDomeHomes(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_08_Clustered_Dome_Homes';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.5, 0.46, 3.65, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.23;
  root.add(plinth);

  const mainGrp = new THREE.Group();
  const units = [
    { x: -2.25, z: -0.15, r: 1.42, h: 3.1, domeH: 2.45 },
    { x: 0.15, z: -0.25, r: 1.64, h: 3.9, domeH: 2.85 },
    { x: 2.45, z: 0.05, r: 1.28, h: 2.6, domeH: 2.15 },
  ];

  for (const u of units) {
    const body = createBeveledDrumMesh(u.r * 0.92, u.r, u.h, mats.adobeDome, mats, {
      radialSegs: 24,
      bevel: 0.1,
      entasis: 0.03,
      subtleEdges: true,
    });
    body.position.set(u.x, 0.46 + u.h * 0.5, u.z);
    mainGrp.add(body);

    const wins = makeSunaMesh(
      new THREE.CylinderGeometry(u.r * 0.95, u.r * 0.98, 0.8, 20, 1, true),
      mats.desertWindow,
      mats,
      { noEdges: true },
    );
    wins.position.set(u.x, 0.46 + u.h * 0.68, u.z);
    mainGrp.add(wins);

    const dome = createSunaAdobeDome(mats, u.r * 0.98, u.domeH, {
      bulbous: 1.12,
      withFinial: u.x === 0.15,
    });
    dome.position.set(u.x, 0.46 + u.h, u.z);
    mainGrp.add(dome);
  }

  // Connecting shaded front veranda & dual arched portals
  const p1 = createSunaArchedPortal(mats, 0.92, 1.65, 0.45, 'Cluster_Door_L', {
    withAwning: true,
  });
  p1.position.set(-2.25, 0.46, 1.22);
  mainGrp.add(p1);

  const p2 = createSunaArchedPortal(mats, 0.98, 1.78, 0.45, 'Cluster_Door_C', {
    withSteps: true,
  });
  p2.position.set(0.15, 0.46, 1.32);
  mainGrp.add(p2);

  // Stretched desert sun-sail between center and right domes
  const sail = createSunaShadeCanopy(mats, 2.2, 1.5, 2.2, mats.saffronCloth);
  sail.position.set(2.35, 0.46, 1.05);
  mainGrp.add(sail);

  root.add(mainGrp);
  explodeLayers.push({ obj: mainGrp, baseY: 0, lift: 1.5 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 9. Oasis Courtyard Clan Villa (2x2, H 8.4m) — Walled desert manor with turquoise oasis basin & date palm */
function buildOasisCourtyardVilla(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_09_Oasis_Courtyard_Villa';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.6, 0.44, 7.6, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.28,
    bevelSize: 0.07,
  });
  plinth.position.y = 0.22;
  root.add(plinth);

  // Courtyard perimeter beveled adobe walls + arched front gateway
  const wallH = 2.0;
  const wallLeft = createBeveledAdobeMesh(0.38, wallH, 7.2, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  wallLeft.position.set(-3.55, 0.44 + wallH * 0.5, 0);
  root.add(wallLeft);

  const wallRight = createBeveledAdobeMesh(0.38, wallH, 7.2, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  wallRight.position.set(3.55, 0.44 + wallH * 0.5, 0);
  root.add(wallRight);

  for (const fx of [-2.2, 2.2]) {
    const frontSeg = createBeveledAdobeMesh(2.6, wallH, 0.38, mats.adobeDome, mats, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevelSize: 0.06,
    });
    frontSeg.position.set(fx, 0.44 + wallH * 0.5, 3.45);
    root.add(frontSeg);
  }

  const gate = createSunaArchedPortal(mats, 1.6, 2.2, 0.55, 'Villa_Gate', {
    withAwning: true,
  });
  gate.position.set(0, 0.44, 3.45);
  root.add(gate);

  // Central turquoise oasis fountain pool + desert date palm
  const rim = createBeveledAdobeMesh(2.5, 0.36, 2.1, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevelSize: 0.05,
  });
  rim.position.set(-0.85, 0.62, 1.35);
  root.add(rim);

  const water = makeSunaMesh(
    new THREE.BoxGeometry(2.1, 0.08, 1.7),
    mats.oasisWater,
    mats,
    { noEdges: true },
  );
  water.position.set(-0.85, 0.8, 1.35);
  root.add(water);

  const palm = createSunaDatePalm(mats, 3.4, 29);
  palm.position.set(1.85, 0.44, 1.75);
  root.add(palm);

  // Main rear double-dome beveled adobe residence wing with vigas & recessed 3D window bay
  const hallGrp = new THREE.Group();
  const rearBlock = createBeveledAdobeMesh(6.8, 3.9, 3.2, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.28,
    bevelSize: 0.1,
  });
  rearBlock.position.set(0, 0.44 + 1.95, -1.85);
  hallGrp.add(rearBlock);

  addAdobeVigaBeams(hallGrp, mats, {
    x: 0,
    y: 4.12,
    z: -0.2,
    spanX: 5.8,
    count: 8,
    lengthZ: 0.44,
    radius: 0.06,
  });

  const wins = createRecessedWindowStrip(mats, 5.4, 1.02, 0.22);
  wins.position.set(0, 3.15, -0.24);
  hallGrp.add(wins);

  const innerDoor = createSunaArchedPortal(mats, 1.25, 2.0, 0.45);
  innerDoor.position.set(0, 0.44, -0.24);
  hallGrp.add(innerDoor);

  const mainDome = createSunaAdobeDome(mats, 2.05, 3.25, {
    bulbous: 1.14,
    withVentCap: true,
    withFinial: true,
  });
  mainDome.position.set(-1.1, 4.34, -1.85);
  hallGrp.add(mainDome);

  const minorDome = createSunaAdobeDome(mats, 1.35, 2.15, {
    bulbous: 1.1,
  });
  minorDome.position.set(1.85, 4.34, -1.85);
  hallGrp.add(minorDome);

  root.add(hallGrp);
  explodeLayers.push({ obj: hallGrp, baseY: 0, lift: 1.8 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 10. Wind-Catcher Townhouse (1x1, H 7.8m) — Two-story vertical clay home with slatted badgir tower */
function buildWindcatcherTowerHouse(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_10_Windcatcher_Townhouse';
  const explodeLayers: ExplodeLayer[] = [];

  const pad = createBeveledAdobeMesh(3.65, 0.36, 3.65, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevelSize: 0.055,
  });
  pad.position.y = 0.18;
  root.add(pad);

  const bodyGrp = new THREE.Group();
  const baseBlock = createBeveledAdobeMesh(3.25, 4.3, 3.15, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.24,
    bevelSize: 0.1,
  });
  baseBlock.position.y = 0.36 + 2.15;
  bodyGrp.add(baseBlock);

  addAdobeVigaBeams(bodyGrp, mats, {
    x: 0,
    y: 4.44,
    z: 1.62,
    spanX: 2.5,
    count: 5,
    lengthZ: 0.42,
    radius: 0.058,
  });

  // Cantilevered cedar sun-balcony on upper floor
  const balc = createBeveledAdobeMesh(2.4, 0.18, 0.85, mats.cedarWood, mats, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  balc.position.set(0, 2.85, 1.88);
  bodyGrp.add(balc);

  const rail = createBeveledAdobeMesh(2.4, 0.55, 0.12, mats.cedarWood, mats, {
    subtleEdges: true,
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  rail.position.set(0, 3.2, 2.24);
  bodyGrp.add(rail);

  const winFace = createRecessedWindowStrip(mats, 2.45, 0.9, 0.2);
  winFace.position.set(0, 3.65, 1.56);
  bodyGrp.add(winFace);

  const door = createSunaArchedPortal(mats, 0.96, 1.72, 0.45, 'Townhouse_Door', {
    withAwning: true,
    withSteps: true,
  });
  door.position.set(0, 0.36, 1.56);
  bodyGrp.add(door);

  root.add(bodyGrp);
  explodeLayers.push({ obj: bodyGrp, baseY: 0, lift: 1.1 });

  // Signature tall slatted desert wind-catcher (badgir) shaft + side mini dome
  const roofGrp = new THREE.Group();
  const badgir = createBeveledAdobeMesh(1.32, 2.95, 1.32, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevelSize: 0.07,
  });
  badgir.position.set(-0.68, 4.66 + 1.48, -0.45);
  roofGrp.add(badgir);

  // Vertical wind-intake louvers on front of wind-catcher
  for (const vx of [-0.36, 0, 0.36]) {
    const slot = makeSunaMesh(
      new THREE.BoxGeometry(0.16, 1.15, 0.12),
      mats.portalVoid,
      mats,
      { noEdges: true },
    );
    slot.position.set(-0.68 + vx, 6.72, 0.18);
    roofGrp.add(slot);
  }

  const badgirCap = createBeveledAdobeMesh(1.54, 0.24, 1.54, mats.emeraldAccent, mats, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevelSize: 0.05,
  });
  badgirCap.position.set(-0.68, 7.66, -0.45);
  roofGrp.add(badgirCap);

  const sideDome = createSunaAdobeDome(mats, 0.95, 1.55, { bulbous: 1.1 });
  sideDome.position.set(0.76, 4.66, 0.35);
  roofGrp.add(sideDome);

  root.add(roofGrp);
  explodeLayers.push({ obj: roofGrp, baseY: 0, lift: 2.2 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 11. Puppet Brigade Artisan Workshop (2x1, H 7.2m) — Sunagakure Puppet Master guild shop */
function buildPuppetWorkshop(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_11_Puppet_Workshop';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.6, 0.42, 3.65, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.21;
  root.add(plinth);

  const mainGrp = new THREE.Group();
  const body = createBeveledAdobeMesh(7.1, 3.85, 3.1, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.26,
    bevelSize: 0.1,
  });
  body.position.set(0, 0.42 + 1.925, -0.15);
  mainGrp.add(body);

  const parapet = createBeveledAdobeMesh(7.32, 0.38, 3.34, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.065,
  });
  parapet.position.set(0, 4.44, -0.15);
  mainGrp.add(parapet);

  addAdobeVigaBeams(mainGrp, mats, {
    x: 0,
    y: 4.18,
    z: 1.44,
    spanX: 6.1,
    count: 8,
    lengthZ: 0.42,
    radius: 0.06,
  });

  const winBand = createRecessedWindowStrip(mats, 5.5, 0.9, 0.2);
  winBand.position.set(0, 3.25, 1.41);
  mainGrp.add(winBand);

  const portal = createSunaArchedPortal(mats, 1.32, 2.05, 0.48, 'Puppet_Door', {
    withAwning: true,
    withSteps: true,
  });
  portal.position.set(-1.35, 0.42, 1.42);
  mainGrp.add(portal);

  // Outdoor artisan workbench with wooden puppet mannequin & scroll cylinders
  const bench = makeSunaMesh(
    new THREE.BoxGeometry(2.3, 0.86, 0.78),
    mats.cedarWood,
    mats,
    { subtleEdges: true },
  );
  bench.position.set(1.65, 0.85, 1.72);
  mainGrp.add(bench);

  const puppetTorso = makeSunaMesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.62, 8),
    mats.adobeLight,
    mats,
    { noEdges: true },
  );
  puppetTorso.position.set(1.3, 1.56, 1.72);
  mainGrp.add(puppetTorso);

  const puppetHead = makeSunaMesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    mats.adobeLight,
    mats,
    { noEdges: true },
  );
  puppetHead.position.set(1.3, 2.02, 1.72);
  mainGrp.add(puppetHead);

  // Rolled technique scrolls on workbench
  for (let s = 0; s < 3; s++) {
    const scroll = makeSunaMesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.56, 8),
      s % 2 === 0 ? mats.crimsonCloth : mats.emeraldAccent,
      mats,
      { noEdges: true },
    );
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(2.15, 1.36 + s * 0.14, 1.66 + (s % 2) * 0.14);
    mainGrp.add(scroll);
  }

  // Proudly mounted Puppet Brigade signboard above parapet with iron brackets
  addBracketedSign(root, mats, mats.signPuppet, 0, 4.78, 1.76, 2.45, 0.94, 1.42, 'Puppet_Sign');

  root.add(mainGrp);
  explodeLayers.push({ obj: mainGrp, baseY: 0, lift: 1.2 });

  const domesGrp = new THREE.Group();
  const leftDome = createSunaAdobeDome(mats, 1.45, 2.35, { bulbous: 1.12, withFinial: true });
  leftDome.position.set(-1.85, 4.6, -0.2);
  domesGrp.add(leftDome);

  const rightDome = createSunaAdobeDome(mats, 1.28, 2.0, { bulbous: 1.1 });
  rightDome.position.set(1.85, 4.6, -0.2);
  domesGrp.add(rightDome);

  root.add(domesGrp);
  explodeLayers.push({ obj: domesGrp, baseY: 0, lift: 2.3 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 12. Caravan Cloth & Spice Souk (2x1, H 6.2m) — Vibrant striped tent canopies & spice stalls */
function buildDesertSoukBazaar(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_12_Desert_Souk_Bazaar';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.6, 0.36, 3.65, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.055,
  });
  plinth.position.y = 0.18;
  root.add(plinth);

  // Rear beveled adobe bazaar wall & central domed storehouse
  const rearGrp = new THREE.Group();
  const rearWall = createBeveledAdobeMesh(7.2, 3.2, 1.4, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.09,
  });
  rearWall.position.set(0, 0.36 + 1.6, -0.95);
  rearGrp.add(rearWall);

  const centerDome = createSunaAdobeDome(mats, 1.38, 2.15, { bulbous: 1.1, withFinial: true });
  centerDome.position.set(0, 3.56, -0.95);
  rearGrp.add(centerDome);

  // Twin striped desert fabric tent canopies covering the open-air stalls
  const leftCanopy = createSunaShadeCanopy(mats, 3.25, 2.2, 2.75, mats.awningStripe);
  leftCanopy.position.set(-1.85, 0.36, 0.55);
  rearGrp.add(leftCanopy);

  const rightCanopy = createSunaShadeCanopy(mats, 3.25, 2.2, 2.75, mats.saffronCloth);
  rightCanopy.position.set(1.85, 0.36, 0.55);
  rearGrp.add(rightCanopy);

  // Merchant counters, spice baskets & terracotta desert amphorae
  for (const sx of [-1.85, 1.85]) {
    const stall = makeSunaMesh(
      new THREE.BoxGeometry(2.55, 0.88, 0.85),
      mats.cedarWood,
      mats,
      { subtleEdges: true },
    );
    stall.position.set(sx, 0.8, 0.65);
    rearGrp.add(stall);

    for (let b = -1; b <= 1; b++) {
      const basket = makeSunaMesh(
        new THREE.CylinderGeometry(0.28, 0.2, 0.34, 10),
        b === 0 ? mats.crimsonCloth : b < 0 ? mats.saffronCloth : mats.emeraldAccent,
        mats,
        { noEdges: true },
      );
      basket.position.set(sx + b * 0.72, 1.4, 0.65);
      rearGrp.add(basket);
    }
  }

  // Terracotta water amphorae flanking center aisle
  for (const ax of [-0.28, 0.28]) {
    const jar = makeSunaMesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      mats.adobeDark,
      mats,
      { noEdges: true },
    );
    jar.scale.set(0.9, 1.35, 0.9);
    jar.position.set(ax, 0.68, 0.95);
    rearGrp.add(jar);
  }

  // Caravan Souk signboard mounted cleanly forward of the center dome on twin cedar signposts
  const signZ = 1.08;
  const signY = 3.72;
  for (const px of [-0.78, 0.78]) {
    const signPost = makeSunaMesh(
      new THREE.CylinderGeometry(0.06, 0.075, signY - 0.36, 6),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    signPost.position.set(px, 0.36 + (signY - 0.36) * 0.5, signZ - 0.12);
    rearGrp.add(signPost);
  }
  addBracketedSign(rearGrp, mats, mats.signSouk, 0, signY, signZ, 2.35, 0.9, signZ - 0.14, 'Souk_Sign');

  root.add(rearGrp);
  explodeLayers.push({ obj: rearGrp, baseY: 0, lift: 1.3 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 13. Desert Caravan Oasis Inn (2x2, H 8.8m) — Multi-dome desert caravanserai & rooftop tea deck */
function buildCaravanTeaInn(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_13_Caravan_Oasis_Inn';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.6, 0.48, 7.6, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.28,
    bevelSize: 0.07,
  });
  plinth.position.y = 0.24;
  root.add(plinth);

  const mainGrp = new THREE.Group();
  const block = createBeveledAdobeMesh(6.8, 4.45, 5.4, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.28,
    bevelSize: 0.11,
  });
  block.position.set(0, 0.48 + 2.225, -0.55);
  mainGrp.add(block);

  const cornice = createBeveledAdobeMesh(7.14, 0.36, 5.74, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.24,
    bevelSize: 0.065,
  });
  cornice.position.set(0, 5.08, -0.55);
  mainGrp.add(cornice);

  addAdobeVigaBeams(mainGrp, mats, {
    x: 0,
    y: 4.82,
    z: 2.22,
    spanX: 5.9,
    count: 8,
    lengthZ: 0.46,
    radius: 0.064,
  });

  const winBand = createRecessedWindowStrip(mats, 5.55, 1.02, 0.22);
  winBand.position.set(0, 3.65, 2.16);
  mainGrp.add(winBand);

  // Shaded front veranda awning & twin arched entrance portals
  const veranda = createSunaShadeCanopy(mats, 6.2, 1.55, 2.65, mats.awningStripe);
  veranda.position.set(0, 0.48, 2.85);
  mainGrp.add(veranda);

  const portal = createSunaArchedPortal(mats, 1.65, 2.25, 0.55, 'Inn_Main_Portal', {
    withSteps: true,
  });
  portal.position.set(0, 0.48, 2.18);
  mainGrp.add(portal);

  for (const sx of [-2.45, 2.45]) {
    const banner = createSunaBanner(mats, 0.5, 1.75);
    banner.position.set(sx, 2.2, 2.24);
    mainGrp.add(banner);
  }

  // Oasis Inn signboard mounted cleanly above parapet
  addBracketedSign(mainGrp, mats, mats.signInn, 0, 5.52, 2.58, 2.6, 1.0, 2.18, 'Inn_Sign');

  root.add(mainGrp);
  explodeLayers.push({ obj: mainGrp, baseY: 0, lift: 1.4 });

  // Grand central inn dome + flanking corner tea domes & glowing rooftop lanterns
  const roofGrp = new THREE.Group();
  const grandDome = createSunaAdobeDome(mats, 2.25, 3.4, {
    bulbous: 1.15,
    withVentCap: true,
    withFinial: true,
  });
  grandDome.position.set(0, 5.22, -0.85);
  roofGrp.add(grandDome);

  for (const dx of [-2.4, 2.4]) {
    const mini = createSunaAdobeDome(mats, 1.12, 1.85, { bulbous: 1.1 });
    mini.position.set(dx, 5.22, -0.45);
    roofGrp.add(mini);

    const lant = createSunaLantern(mats, 1.0);
    lant.position.set(dx, 5.45, 1.95);
    roofGrp.add(lant);
  }

  root.add(roofGrp);
  explodeLayers.push({ obj: roofGrp, baseY: 0, lift: 2.6 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 14. Crater Fortress Rampart Wall (2x1, H 7.4m) — Massive battered sandstone perimeter defense */
function buildCraterBastionWall(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_14_Crater_Bastion_Wall';

  // Battered beveled sandstone wall body
  const wall = createBeveledAdobeMesh(7.9, 5.6, 2.6, mats.sandstoneMesa, mats, {
    subtleEdges: true,
    cornerRadius: 0.24,
    bevelSize: 0.12,
  });
  wall.position.y = 2.8;
  root.add(wall);

  const walk = createBeveledAdobeMesh(7.98, 0.3, 2.88, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevelSize: 0.06,
  });
  walk.position.y = 5.72;
  root.add(walk);

  // Rounded beveled desert battlements along front parapet
  for (let i = -3; i <= 3; i++) {
    const merlon = createBeveledAdobeMesh(0.76, 0.95, 0.44, mats.adobeDome, mats, {
      subtleEdges: true,
      cornerRadius: 0.16,
      bevelSize: 0.06,
    });
    merlon.position.set(i * 1.12, 6.28, 1.18);
    root.add(merlon);
  }

  // Twin beveled cylindrical corner watch drums
  for (const sx of [-3.35, 3.35]) {
    const drum = createBeveledDrumMesh(0.95, 1.15, 6.2, mats.adobeDome, mats, {
      radialSegs: 18,
      bevel: 0.12,
      subtleEdges: true,
    });
    drum.position.set(sx, 3.1, 0.45);
    root.add(drum);

    const cap = createSunaAdobeDome(mats, 0.98, 1.15, { bulbous: 1.06 });
    cap.position.set(sx, 6.2, 0.45);
    root.add(cap);
  }

  const banner = createSunaBanner(mats, 0.68, 2.4);
  banner.position.set(0, 3.7, 1.38);
  root.add(banner);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

/** 15. Wind-Corps Shinobi Barracks (2x1, H 7.2m) — Domed desert garrison with twin guard drums */
function buildWindCorpsBarracks(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_15_Wind_Corps_Barracks';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.6, 0.4, 3.65, mats.sandPlaza, mats, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.2;
  root.add(plinth);

  const mainGrp = new THREE.Group();
  const hall = createBeveledAdobeMesh(5.6, 4.1, 3.2, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.26,
    bevelSize: 0.1,
  });
  hall.position.y = 0.4 + 2.05;
  mainGrp.add(hall);

  addAdobeVigaBeams(mainGrp, mats, {
    x: 0,
    y: 4.25,
    z: 1.65,
    spanX: 4.4,
    count: 7,
    lengthZ: 0.42,
    radius: 0.06,
  });

  const winStrip = createRecessedWindowStrip(mats, 4.3, 0.82, 0.2);
  winStrip.position.set(0, 3.45, 1.6);
  mainGrp.add(winStrip);

  const sallyPort = createSunaArchedPortal(mats, 1.45, 2.15, 0.55, 'Barracks_Portal', {
    withAwning: true,
  });
  sallyPort.position.set(0, 0.4, 1.58);
  mainGrp.add(sallyPort);

  for (const sx of [-2.9, 2.9]) {
    const turret = createBeveledDrumMesh(1.02, 1.16, 4.8, mats.adobeDark, mats, {
      radialSegs: 20,
      bevel: 0.11,
      subtleEdges: true,
    });
    turret.position.set(sx, 0.4 + 2.4, 0.1);
    mainGrp.add(turret);

    const tDome = createSunaAdobeDome(mats, 1.04, 1.55, { bulbous: 1.08 });
    tDome.position.set(sx, 5.2, 0.1);
    mainGrp.add(tDome);
  }

  // Central vaulted command dome + roof wind ventilator
  const centralDome = createSunaAdobeDome(mats, 1.72, 2.35, {
    bulbous: 1.12,
    withFinial: true,
  });
  centralDome.position.set(0, 4.5, 0);
  mainGrp.add(centralDome);

  const turbine = createSunaWindTurbine(mats, 0.95);
  turbine.position.set(0, 5.2, 1.82);
  mainGrp.add(turbine);

  root.add(mainGrp);
  explodeLayers.push({ obj: mainGrp, baseY: 0, lift: 1.5 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 16. Sunagakure Cleft Main Gate (2x1, H 10.8m) — Iconic narrow twin canyon cleft with sliding blast doors! */
function buildCanyonMainGate(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_16_Canyon_Cleft_Main_Gate';
  const explodeLayers: ExplodeLayer[] = [];
  const animatedGates: GateAnimPair[] = [];

  const road = makeSunaMesh(
    new THREE.BoxGeometry(7.9, 0.28, 3.8),
    mats.sandPlaza,
    mats,
    { subtleEdges: true },
  );
  road.position.y = 0.14;
  root.add(road);

  // Towering twin wind-carved sandstone cleft cliffs flanking the narrow gate pass
  for (const sx of [-1, 1]) {
    const cliff = createSunaSandstoneMesa(mats, {
      baseRadius: 2.05,
      topRadius: 1.5,
      height: 9.8,
      radialSegs: 9,
      heightSegs: 6,
      seed: sx < 0 ? 105 : 213,
      name: sx < 0 ? 'Cleft_Left_Cliff' : 'Cleft_Right_Cliff',
    });
    cliff.position.set(sx * 2.55, 0, 0);
    root.add(cliff);

    const watchDome = createSunaAdobeDome(mats, 0.95, 1.25, { bulbous: 1.08 });
    watchDome.position.set(sx * 2.55, 9.7, 0);
    root.add(watchDome);

    const banner = createSunaBanner(mats, 0.56, 2.35);
    banner.position.set(sx * 2.15, 4.4, 1.82);
    root.add(banner);
  }

  // Animated twin heavy iron-banded desert blast doors inside the canyon cleft!
  const doorH = 4.6;
  const doorW = 1.48;
  const leftLeaf = new THREE.Group();
  leftLeaf.name = 'Gate_Blast_Door_Left';
  const leftPanel = makeSunaMesh(
    new THREE.BoxGeometry(doorW, doorH, 0.34),
    mats.cedarWood,
    mats,
    { subtleEdges: true },
  );
  leftPanel.position.set(-doorW * 0.5, 0.28 + doorH * 0.5, 0);
  leftLeaf.add(leftPanel);

  for (const by of [1.2, 2.6, 4.0]) {
    const strap = makeSunaMesh(
      new THREE.BoxGeometry(doorW - 0.08, 0.16, 0.4),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    strap.position.set(-doorW * 0.5, by, 0);
    leftLeaf.add(strap);
  }
  root.add(leftLeaf);

  const rightLeaf = new THREE.Group();
  rightLeaf.name = 'Gate_Blast_Door_Right';
  const rightPanel = makeSunaMesh(
    new THREE.BoxGeometry(doorW, doorH, 0.34),
    mats.cedarWood,
    mats,
    { subtleEdges: true },
  );
  rightPanel.position.set(doorW * 0.5, 0.28 + doorH * 0.5, 0);
  rightLeaf.add(rightPanel);

  for (const by of [1.2, 2.6, 4.0]) {
    const strap = makeSunaMesh(
      new THREE.BoxGeometry(doorW - 0.08, 0.16, 0.4),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    strap.position.set(doorW * 0.5, by, 0);
    rightLeaf.add(strap);
  }
  root.add(rightLeaf);

  animatedGates.push({ left: leftLeaf, right: rightLeaf, slideDistance: 1.35 });

  // Overhead fortified beveled adobe gatehouse bridge & bold emerald '風' crest
  const bridgeGrp = new THREE.Group();
  const lintel = createBeveledAdobeMesh(4.45, 1.45, 2.55, mats.adobeDome, mats, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevelSize: 0.08,
  });
  lintel.position.set(0, 5.55, 0);
  bridgeGrp.add(lintel);

  addAdobeVigaBeams(bridgeGrp, mats, {
    x: 0,
    y: 5.02,
    z: 1.32,
    spanX: 3.1,
    count: 6,
    lengthZ: 0.45,
    radius: 0.065,
  });

  const roofWalk = createBeveledAdobeMesh(4.65, 0.3, 2.8, mats.adobeLight, mats, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevelSize: 0.06,
  });
  roofWalk.position.set(0, 6.4, 0);
  bridgeGrp.add(roofWalk);

  const windCrestBoss = createBeveledAdobeMesh(1.18, 1.18, 0.32, mats.adobeDome, mats, {
    cornerRadius: 0.14,
    bevelSize: 0.04,
    noEdges: true,
  });
  windCrestBoss.position.set(0, 5.82, 1.38);
  bridgeGrp.add(windCrestBoss);

  const windCrest = createWindCrestMedallion(mats, 0.76, 'Gate_Wind_Crest');
  windCrest.position.set(0, 5.82, 1.56);
  bridgeGrp.add(windCrest);

  // Guard braziers on bridge parapet
  const beacons: THREE.Object3D[] = [];
  for (const bx of [-1.45, 1.45]) {
    const lant = createSunaLantern(mats, 1.15);
    lant.position.set(bx, 6.85, 1.15);
    bridgeGrp.add(lant);
    beacons.push(lant);
  }

  root.add(bridgeGrp);
  explodeLayers.push({ obj: bridgeGrp, baseY: 0, lift: 2.2 });

  return { root, explodeLayers, animatedGates, animatedBeacons: beacons };
}

/** 17. Canyon Wind-Bridge (2x1, H 7.6m) — Suspended desert timber bridge between domed sandstone pylons */
function buildCanyonSuspensionBridge(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_17_Canyon_Wind_Bridge';
  const explodeLayers: ExplodeLayer[] = [];

  for (const sx of [-3.25, 3.25]) {
    const innerDir = sx < 0 ? 1 : -1;

    // Stepped sandstone foundation plinth & tapered beveled adobe pylon shaft
    const plinth = createBeveledDrumMesh(1.16, 1.28, 0.62, mats.sandstoneMesa, mats, {
      radialSegs: 20,
      bevel: 0.06,
      subtleEdges: true,
    });
    plinth.position.set(sx, 0.31, 0);
    root.add(plinth);

    const pylon = createBeveledDrumMesh(0.88, 1.08, 5.05, mats.adobeDome, mats, {
      radialSegs: 22,
      bevel: 0.08,
      entasis: 0.02,
      subtleEdges: true,
    });
    pylon.position.set(sx, 0.6 + 2.525, 0);
    root.add(pylon);

    // Raised adobe relief bands & forged iron cable anchor ring
    for (const [ry, rr] of [
      [1.85, 1.05],
      [3.22, 0.99],
      [4.95, 0.93],
    ] as const) {
      const band = makeSunaMesh(
        new THREE.TorusGeometry(rr, 0.065, 8, 22),
        ry > 4.5 ? mats.ironDark : mats.adobeLight,
        mats,
        { noEdges: true },
      );
      band.rotation.x = Math.PI / 2;
      band.position.set(sx, ry, 0);
      root.add(band);
    }

    // Timber abutment corbel anchoring bridge deck into pylon
    const abutment = createBeveledAdobeMesh(0.66, 0.34, 1.88, mats.adobeDark, mats, {
      cornerRadius: 0.05,
      bevelSize: 0.025,
      subtleEdges: true,
    });
    abutment.position.set(sx + innerDir * 0.64, 2.94, 0);
    root.add(abutment);

    const cap = createSunaAdobeDome(mats, 0.94, 1.58, { bulbous: 1.08, withFinial: true });
    cap.position.set(sx, 5.62, 0);
    root.add(cap);
    explodeLayers.push({ obj: cap, baseY: 5.62, lift: 1.5 });

    // Bracketed desert brass lantern anchored cleanly to front pylon wall
    const lantArm = createBeveledAdobeMesh(0.09, 0.09, 0.36, mats.ironDark, mats, {
      noEdges: true,
      cornerRadius: 0.015,
      bevelSize: 0.01,
    });
    lantArm.position.set(sx, 4.38, 1.02);
    root.add(lantArm);

    const lant = createSunaLantern(mats, 0.92);
    lant.position.set(sx, 4.08, 1.12);
    root.add(lant);

    // Fluttering Sunagakure wind banner hanging cleanly on pylon front
    const banner = createSunaBanner(mats, 0.62, 1.72, sx < 0 ? 'emerald' : 'saffron');
    banner.position.set(sx, 2.25, 1.08);
    root.add(banner);

    // Grounded canyon sandstone rock & desert agave tucked cleanly inside footprint
    const rock = buildAAARock({
      rx: 0.44,
      ry: 0.32,
      rz: 0.38,
      seed: sx < 0 ? 113 : 219,
      style: 'sandstone',
      mat: mats.sandstoneMesa,
    });
    rock.position.set(sx - innerDir * 0.22, 0.28, 1.24);
    root.add(rock);

    const agave = buildAAADesertAgave(0.48, sx < 0 ? 41 : 73);
    agave.position.set(sx + innerDir * 0.42, 0.06, -1.16);
    root.add(agave);
  }

  // Suspended bridge span group with twin continuous curved under-deck bearer cables (ZERO floating planks!)
  const spanGrp = new THREE.Group();
  spanGrp.name = 'Suna_Bridge_Deck_Span';

  for (const bz of [-0.7, 0.7]) {
    const bearerPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = THREE.MathUtils.lerp(-3.16, 3.16, t);
      const y = 2.98 - Math.sin(t * Math.PI) * 0.36;
      bearerPts.push(new THREE.Vector3(x, y, bz));
    }
    const bearer = makeSunaMesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bearerPts), 28, 0.075, 8, false),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    spanGrp.add(bearer);
  }

  // Beveled cedar planks resting solidly on the twin bearer cables
  const planks = 13;
  for (let i = 0; i < planks; i++) {
    const t = i / (planks - 1);
    const x = THREE.MathUtils.lerp(-2.56, 2.56, t);
    const sag = Math.sin(t * Math.PI) * 0.36;
    const plank = createBeveledAdobeMesh(0.38, 0.14, 1.78, mats.cedarWood, mats, {
      cornerRadius: 0.025,
      bevelSize: 0.015,
      subtleEdges: true,
    });
    plank.position.set(x, 3.1 - sag, 0);
    spanGrp.add(plank);
  }

  // Twin curved suspension cables, side safety rope-rails, dense vertical hangers & curve-attached wind pennants
  for (const sz of [-0.88, 0.88]) {
    const topPts: THREE.Vector3[] = [];
    const midPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = THREE.MathUtils.lerp(-3.12, 3.12, t);
      topPts.push(new THREE.Vector3(x, 5.05 - Math.sin(t * Math.PI) * 1.55, sz));
      midPts.push(new THREE.Vector3(x, 3.76 - Math.sin(t * Math.PI) * 0.44, sz));
    }
    const topCurve = new THREE.CatmullRomCurve3(topPts);
    const midCurve = new THREE.CatmullRomCurve3(midPts);

    const cable = makeSunaMesh(
      new THREE.TubeGeometry(topCurve, 26, 0.052, 8, false),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    spanGrp.add(cable);

    const safetyRope = makeSunaMesh(
      new THREE.TubeGeometry(midCurve, 22, 0.03, 6, false),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    spanGrp.add(safetyRope);

    for (let i = 1; i <= 9; i++) {
      const t = i / 10;
      const x = THREE.MathUtils.lerp(-3.12, 3.12, t);
      const topY = 5.05 - Math.sin(t * Math.PI) * 1.55;
      const botY = 2.98 - Math.sin(t * Math.PI) * 0.36;
      const hanger = makeSunaMesh(
        new THREE.CylinderGeometry(0.024, 0.024, Math.max(0.25, topY - botY), 6),
        mats.ironDark,
        mats,
        { noEdges: true },
      );
      hanger.position.set(x, (topY + botY) * 0.5, sz);
      spanGrp.add(hanger);

      const clamp = createBeveledAdobeMesh(0.08, 0.13, 0.22, mats.ironDark, mats, {
        noEdges: true,
        cornerRadius: 0.015,
        bevelSize: 0.01,
      });
      clamp.position.set(x, botY + 0.05, sz * 0.88);
      spanGrp.add(clamp);
    }

    // Sculpted Sunagakure wind pennants clipped directly onto the front catenary cable points!
    if (sz > 0) {
      for (let i = 1; i <= 7; i++) {
        const t = i / 8;
        const pt = topCurve.getPoint(t);
        const ring = makeSunaMesh(
          new THREE.TorusGeometry(0.055, 0.015, 6, 10),
          mats.ironDark,
          mats,
          { noEdges: true },
        );
        ring.position.set(pt.x, pt.y - 0.03, pt.z);
        spanGrp.add(ring);

        const pennant = makeSunaMesh(
          new THREE.ConeGeometry(0.15, 0.42, 4),
          i % 2 === 0 ? mats.emeraldAccent : mats.saffronCloth,
          mats,
          { noEdges: true },
        );
        pennant.rotation.x = Math.PI;
        pennant.scale.set(1.0, 1.0, 0.25);
        pennant.position.set(pt.x, pt.y - 0.24, pt.z);
        spanGrp.add(pennant);
      }
    }
  }

  root.add(spanGrp);
  explodeLayers.push({ obj: spanGrp, baseY: 0, lift: 0.9 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/** 18. Desert Dune, Palm & Sand Mist (2x2, H 4.6m) — Golden sand dunes, sandstone outcrops, date palms & haze */
function buildDesertOasisDune(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_18_Desert_Oasis_Dune';

  // Sculpted golden desert sand dune mounds
  const dune1 = makeSunaMesh(
    new THREE.SphereGeometry(2.8, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.duneSand,
    mats,
    { noEdges: true },
  );
  dune1.scale.set(1.25, 0.42, 0.95);
  dune1.position.set(-0.6, 0, 0.2);
  root.add(dune1);

  const dune2 = makeSunaMesh(
    new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.duneSand,
    mats,
    { noEdges: true },
  );
  dune2.scale.set(1.15, 0.36, 1.0);
  dune2.position.set(1.3, 0, -0.8);
  root.add(dune2);

  // Chiseled wind-scoured red sandstone boulders + desert scree pebbles
  for (let i = 0; i < 3; i++) {
    const r = 0.55 + i * 0.16;
    const rock = buildAAARock({
      rx: r * 1.22,
      ry: r * 0.78,
      rz: r * 1.05,
      style: 'sandstone',
      mat: mats.sandstoneMesa,
      inkLine: mats.subtleInkLine,
      seed: 31 + i * 17,
      name: `Oasis_Sandstone_Boulder_${i}`,
    });
    rock.position.set(-1.45 + i * 1.55, 0.18, 0.95 - i * 0.85);
    root.add(rock);
  }

  const desertPebbles = buildAAAPebbleCluster({
    style: 'sandstone',
    count: 8,
    spread: 1.15,
    scale: 1.15,
    seed: 53,
    mat: mats.sandstoneMesa,
    name: 'Oasis_Sandstone_Pebbles',
  });
  desertPebbles.position.set(0.25, 0.2, 1.15);
  root.add(desertPebbles);

  // Twin desert date palms
  const palm1 = createSunaDatePalm(mats, 3.6, 41);
  palm1.position.set(-0.8, 0.75, 0.15);
  root.add(palm1);

  const palm2 = createSunaDatePalm(mats, 2.7, 73);
  palm2.position.set(0.95, 0.5, -0.55);
  root.add(palm2);

  // Drifting golden desert sandstorm veil
  const mist = createSunaDustCluster(mats, 5.4, 4.2, 1.7, 23);
  mist.position.set(0, 1.15, 0.3);
  root.add(mist);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

/**
 * 19. Sunagakure General Hospital (2x2, H 11.4m)
 * Canonical bulbous golden-ochre medical ward tower with twin rooftop mini-domes,
 * bold crimson '医' medallion plaque, recessed circular porthole bands, and side clinic wing.
 */
function buildGeneralHospital(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_19_General_Hospital';
  const explodeLayers: ExplodeLayer[] = [];

  // Tier 1: Rounded adobe hospital plinth & entrance steps
  const baseGrp = new THREE.Group();
  const plinth = createBeveledDrumMesh(3.55, 3.85, 0.9, mats.sandPlaza, mats, {
    radialSegs: 28,
    bevel: 0.12,
    entasis: 0.01,
  });
  plinth.position.y = 0.45;
  baseGrp.add(plinth);

  const steps = createBeveledAdobeMesh(2.6, 0.45, 1.1, mats.adobeLight, mats, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  steps.position.set(0.3, 0.225, 3.55);
  baseGrp.add(steps);

  root.add(baseGrp);
  explodeLayers.push({ obj: baseGrp, baseY: 0, lift: 0 });

  // Tier 2: Main rounded ward tower with recessed porthole bands + side clinic annex wing
  const wardGrp = new THREE.Group();

  // Lower main bulbous ward drum with smooth plastered shoulders
  const lowerWard = createBeveledDrumMesh(2.58, 2.86, 3.6, mats.adobeDome, mats, {
    radialSegs: 28,
    bevel: 0.2,
    entasis: 0.045,
  });
  lowerWard.position.set(0.45, 2.7, -0.1);
  wardGrp.add(lowerWard);

  // Mid recessed porthole window band (iconic Sunagakure hospital dotted slits)
  const midBand = makeSunaMesh(
    new THREE.CylinderGeometry(2.48, 2.56, 1.45, 28),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  midBand.position.set(0.45, 5.2, -0.1);
  wardGrp.add(midBand);

  // Thick sculpted adobe collar molding above & below the porthole band
  for (const cy of [4.48, 5.95]) {
    const collar = makeSunaMesh(
      new THREE.TorusGeometry(2.6, 0.16, 10, 28),
      mats.adobeLight,
      mats,
      { noEdges: true },
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0.45, cy, -0.1);
    wardGrp.add(collar);
  }

  // Upper ward drum with second porthole frieze
  const upperWard = createBeveledDrumMesh(2.38, 2.52, 2.25, mats.adobeDome, mats, {
    radialSegs: 28,
    bevel: 0.18,
    entasis: 0.035,
  });
  upperWard.position.set(0.45, 7.1, -0.1);
  wardGrp.add(upperWard);

  const upperBand = makeSunaMesh(
    new THREE.CylinderGeometry(2.51, 2.53, 0.72, 28),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  upperBand.position.set(0.45, 7.22, -0.1);
  wardGrp.add(upperBand);

  // Attached rounded side clinic wing on left (with crisp framed skylight/medical bay window)
  const wingDrum = createBeveledDrumMesh(1.42, 1.56, 4.4, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.18,
    entasis: 0.04,
  });
  wingDrum.position.set(-2.22, 3.1, 0.35);
  wardGrp.add(wingDrum);

  const wingBand = makeSunaMesh(
    new THREE.CylinderGeometry(1.53, 1.55, 0.65, 24),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  wingBand.position.set(-2.22, 3.25, 0.35);
  wardGrp.add(wingBand);

  const wingCap = createSunaAdobeDome(mats, 1.42, 1.25, {
    bulbous: 1.08,
    withCollar: true,
    withFinial: false,
  });
  wingCap.position.set(-2.22, 5.25, 0.35);
  wardGrp.add(wingCap);

  // Sculpted beveled light bay window on upper side clinic wing (matching reference)
  const bayFrame = createBeveledAdobeMesh(1.14, 1.02, 0.28, mats.adobeDark, mats, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  bayFrame.position.set(-2.22, 4.65, 1.72);
  wardGrp.add(bayFrame);

  const bayHood = createBeveledAdobeMesh(1.24, 0.12, 0.36, mats.adobeLight, mats, {
    noEdges: true,
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  bayHood.position.set(-2.22, 5.18, 1.76);
  wardGrp.add(bayHood);

  const bayPane = makeSunaMesh(
    new THREE.PlaneGeometry(0.84, 0.74),
    mats.lanternGlow,
    mats,
    { noEdges: true, castShadow: false },
  );
  bayPane.position.set(-2.22, 4.65, 1.87);
  wardGrp.add(bayPane);

  // Crafted cedar cross-mullions framing the glowing clinic skylight bay
  const bayVBar = makeSunaMesh(
    new THREE.BoxGeometry(0.06, 0.78, 0.05),
    mats.cedarWood,
    mats,
    { noEdges: true },
  );
  bayVBar.position.set(-2.22, 4.65, 1.88);
  wardGrp.add(bayVBar);

  const bayHBar = makeSunaMesh(
    new THREE.BoxGeometry(0.88, 0.06, 0.05),
    mats.cedarWood,
    mats,
    { noEdges: true },
  );
  bayHBar.position.set(-2.22, 4.65, 1.88);
  wardGrp.add(bayHBar);

  // Prominent circular crimson '医' (Hospital) medallion mounted on upper front facade
  const hospCrest = createHospitalCrestMedallion(mats, 1.02, 'Suna_Hospital_Medallion');
  hospCrest.position.set(0.45, 7.25, 2.48);
  wardGrp.add(hospCrest);

  // Twin anchored desert utility cables swooping from medallion rim to iron wall cleats
  for (const sx of [-1, 1]) {
    const cleat = makeSunaMesh(
      new THREE.BoxGeometry(0.14, 0.16, 0.22),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    cleat.position.set(0.45 + sx * 2.45, 6.82, 0.92);
    wardGrp.add(cleat);

    const cableCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.45 + sx * 1.04, 7.25, 2.46),
      new THREE.Vector3(0.45 + sx * 1.98, 6.72, 1.92),
      new THREE.Vector3(0.45 + sx * 2.45, 6.82, 0.92),
    );
    const cable = makeSunaMesh(
      new THREE.TubeGeometry(cableCurve, 10, 0.025, 5, false),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    wardGrp.add(cable);
  }

  // Ground-floor arched medical entrance portal with shade canopy & warm brass lanterns
  const portal = createSunaArchedPortal(mats, 1.65, 2.35, 0.72, 'Hospital_Main_Portal', {
    withAwning: true,
  });
  portal.position.set(0.45, 0.9, 2.68);
  wardGrp.add(portal);

  for (const sx of [-1.2, 1.2]) {
    const lantern = createSunaLantern(mats, 0.85);
    lantern.position.set(0.45 + sx, 2.7, 2.95);
    wardGrp.add(lantern);
  }

  root.add(wardGrp);
  explodeLayers.push({ obj: wardGrp, baseY: 0, lift: 1.5 });

  // Tier 3: Smooth hospital roof crown with twin signature bulbous mini-domes!
  const crownGrp = new THREE.Group();
  const mainCrown = createSunaAdobeDome(mats, 2.42, 1.95, {
    bulbous: 1.06,
    withCollar: true,
    withFinial: false,
    name: 'Hospital_Main_Crown',
  });
  mainCrown.position.set(0.45, 8.15, -0.1);
  crownGrp.add(mainCrown);

  // Twin iconic rounded "frog-eye" vent mini-domes atop the hospital roof!
  for (const sx of [-0.95, 0.95]) {
    const miniDome = createSunaAdobeDome(mats, 0.74, 1.22, {
      bulbous: 1.14,
      withCollar: true,
      withFinial: false,
    });
    miniDome.position.set(0.45 + sx, 9.72, -0.1);
    crownGrp.add(miniDome);
  }

  // Subtle central emergency ward signal beacon nestled neatly between twin roof domes
  const beaconPost = makeSunaMesh(
    new THREE.CylinderGeometry(0.06, 0.09, 0.42, 6),
    mats.brassGold,
    mats,
    { noEdges: true },
  );
  beaconPost.position.set(0.45, 10.12, -0.1);
  crownGrp.add(beaconPost);

  const beaconOrb = makeSunaMesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    mats.lanternGlow,
    mats,
    { noEdges: true, castShadow: false },
  );
  beaconOrb.position.set(0.45, 10.42, -0.1);
  crownGrp.add(beaconOrb);

  root.add(crownGrp);
  explodeLayers.push({ obj: crownGrp, baseY: 0, lift: 3.0 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [beaconOrb] };
}

/**
 * 20. Elevated Kazekage Ring Skywalk (2x2, H 7.6m)
 * Sculpted organic adobe circular ring-walkway on radiating vaulted leg arches,
 * with hanging village signboards and brass cable masts matching the Sunagakure citadel ring.
 */
function buildKazekageRingSkywalk(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_20_Kazekage_Ring_Skywalk';
  const explodeLayers: ExplodeLayer[] = [];

  // Tier 1: Eight radiating curved adobe piers forming open desert street vaults beneath
  const pierGrp = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const leg = new THREE.Group();
    leg.rotation.y = a;

    // Grounded flared footpad
    const foot = createBeveledDrumMesh(0.42, 0.58, 0.85, mats.sandstoneMesa, mats, {
      radialSegs: 14,
      bevel: 0.08,
      entasis: 0.02,
    });
    foot.position.set(0, 0.425, 3.22);
    leg.add(foot);

    // Organic inward-sweeping curved clay pier
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.65, 3.22),
      new THREE.Vector3(0, 2.55, 3.02),
      new THREE.Vector3(0, 4.35, 2.75),
    ]);
    const strut = makeSunaMesh(
      new THREE.TubeGeometry(curve, 14, 0.36, 12, false),
      mats.adobeDome,
      mats,
      { subtleEdges: true, edgeAngle: 48 },
    );
    leg.add(strut);

    pierGrp.add(leg);
  }
  root.add(pierGrp);
  explodeLayers.push({ obj: pierGrp, baseY: 0, lift: 0 });

  // Tier 2: Thick sculpted elevated circular clay ring-bridge + 4 cardinal sky-conduit arms
  const deckGrp = new THREE.Group();

  // Main elevated ring deck with hand-chamfered parapets
  const ringPts = [
    new THREE.Vector2(2.08, 4.18),
    new THREE.Vector2(3.42, 4.18),
    new THREE.Vector2(3.58, 4.52),
    new THREE.Vector2(3.54, 5.38),
    new THREE.Vector2(3.44, 5.48),
    new THREE.Vector2(3.32, 5.48),
    new THREE.Vector2(3.26, 5.38),
    new THREE.Vector2(3.26, 4.86),
    new THREE.Vector2(2.32, 4.86),
    new THREE.Vector2(2.32, 5.3),
    new THREE.Vector2(2.24, 5.4),
    new THREE.Vector2(2.1, 5.4),
    new THREE.Vector2(2.04, 5.3),
    new THREE.Vector2(2.08, 4.18),
  ];
  const ringMesh = makeSunaMesh(
    new THREE.LatheGeometry(ringPts, 36),
    mats.adobeDome,
    mats,
    { subtleEdges: true, edgeAngle: 44 },
  );
  deckGrp.add(ringMesh);

  // Smooth sand-tile walkway surface inlaid inside the elevated ring
  const ringFloor = makeSunaMesh(
    new THREE.RingGeometry(2.32, 3.26, 36),
    mats.sandPlaza,
    mats,
    { noEdges: true },
  );
  ringFloor.rotation.x = -Math.PI / 2;
  ringFloor.position.y = 4.88;
  deckGrp.add(ringFloor);

  // Four cardinal cantilevered adobe sky-conduit ramps extending to grid edges
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = a;

    const span = createBeveledAdobeMesh(1.52, 0.72, 0.96, mats.adobeDome, mats, {
      cornerRadius: 0.18,
      bevelSize: 0.08,
    });
    span.position.set(0, 4.54, 3.45);
    arm.add(span);

    // Sculpted underside adobe corbel arch transitioning smoothly from ring to ramp
    const corbel = makeSunaMesh(
      new THREE.TorusGeometry(0.46, 0.16, 8, 12, Math.PI * 0.5),
      mats.adobeDark,
      mats,
      { noEdges: true },
    );
    corbel.rotation.y = Math.PI / 2;
    corbel.position.set(0, 3.92, 3.35);
    arm.add(corbel);

    for (const sx of [-0.66, 0.66]) {
      const wall = createBeveledAdobeMesh(0.22, 0.54, 0.96, mats.adobeDome, mats, {
        cornerRadius: 0.08,
        bevelSize: 0.04,
      });
      wall.position.set(sx, 5.14, 3.45);
      arm.add(wall);

      const wallCap = createBeveledAdobeMesh(0.26, 0.1, 1.0, mats.adobeLight, mats, {
        noEdges: true,
        cornerRadius: 0.05,
        bevelSize: 0.025,
      });
      wallCap.position.set(sx, 5.44, 3.45);
      arm.add(wallCap);
    }

    // Framed cedar-and-parchment Sunagakure village notice plaque on the outer rim
    const plaqueGrp = new THREE.Group();
    plaqueGrp.position.set(1.55, 4.58, 3.24);
    plaqueGrp.rotation.y = 0.42;

    const boardFrame = createBeveledAdobeMesh(0.98, 0.54, 0.1, mats.cedarWood, mats, {
      cornerRadius: 0.05,
      bevelSize: 0.02,
      noEdges: true,
    });
    plaqueGrp.add(boardFrame);

    const boardFace = createBeveledAdobeMesh(0.84, 0.4, 0.08, mats.adobeLight, mats, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      noEdges: true,
    });
    boardFace.position.z = 0.03;
    plaqueGrp.add(boardFace);

    const boardRibbon = makeSunaMesh(
      new THREE.BoxGeometry(0.68, 0.07, 0.03),
      mats.crimsonCloth,
      mats,
      { noEdges: true },
    );
    boardRibbon.position.set(0, 0.06, 0.065);
    plaqueGrp.add(boardRibbon);

    const boardSub = makeSunaMesh(
      new THREE.BoxGeometry(0.52, 0.045, 0.03),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    boardSub.position.set(0, -0.07, 0.065);
    plaqueGrp.add(boardSub);

    arm.add(plaqueGrp);

    // Tall iron cable pylon + warm desert lantern at ring shoulders
    const mast = makeSunaMesh(
      new THREE.CylinderGeometry(0.045, 0.065, 2.25, 6),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    mast.position.set(0, 6.45, 3.36);
    arm.add(mast);

    const bracket = makeSunaMesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.28),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    bracket.position.set(0, 6.24, 3.47);
    arm.add(bracket);

    const lantern = createSunaLantern(mats, 0.72);
    lantern.position.set(0, 6.0, 3.56);
    arm.add(lantern);

    deckGrp.add(arm);
  }

  // Overhead draped utility cable ring linking all 4 cable pylons
  for (let i = 0; i < 4; i++) {
    const a0 = (i / 4) * Math.PI * 2;
    const a1 = ((i + 1) / 4) * Math.PI * 2;
    const midA = (a0 + a1) * 0.5;
    const wireCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.sin(a0) * 3.36, 7.35, Math.cos(a0) * 3.36),
      new THREE.Vector3(Math.sin(midA) * 3.25, 6.65, Math.cos(midA) * 3.25),
      new THREE.Vector3(Math.sin(a1) * 3.36, 7.35, Math.cos(a1) * 3.36),
    );
    const wire = makeSunaMesh(
      new THREE.TubeGeometry(wireCurve, 12, 0.025, 5, false),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    deckGrp.add(wire);
  }

  root.add(deckGrp);
  explodeLayers.push({ obj: deckGrp, baseY: 0, lift: 2.0 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 21. Banded Clay Silo High-Rise (1x1, H 13.8m)
 * Canonical tall tapered Sunagakure cylindrical clay apartment tower with recessed
 * porthole bands, rounded flat-top shoulder, rooftop spherical clay water orb, and mast.
 */
function buildClaySiloHighrise(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_21_Clay_Silo_Highrise';
  const explodeLayers: ExplodeLayer[] = [];

  // Tier 1: Grounded sandstone plaza apron, stepped plinth & lower tapered tower shaft
  const lowerGrp = new THREE.Group();

  const apron = createBeveledDrumMesh(1.94, 1.98, 0.24, mats.sandPlaza, mats, {
    radialSegs: 24,
    bevel: 0.04,
    subtleEdges: true,
  });
  apron.position.y = 0.12;
  lowerGrp.add(apron);

  const base = createBeveledDrumMesh(1.74, 1.88, 1.0, mats.sandstoneMesa, mats, {
    radialSegs: 24,
    bevel: 0.12,
    entasis: 0.015,
  });
  base.position.y = 0.52;
  lowerGrp.add(base);

  const lowerShaft = createBeveledDrumMesh(1.56, 1.72, 4.2, mats.adobeDome, mats, {
    radialSegs: 26,
    bevel: 0.18,
    entasis: 0.035,
  });
  lowerShaft.position.y = 3.05;
  lowerGrp.add(lowerShaft);

  // 4 radial tapered sandstone buttress ribs reinforcing the lower silo tower
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rib = createBeveledAdobeMesh(0.28, 4.35, 0.34, mats.adobeDark, mats, {
      cornerRadius: 0.05,
      bevelSize: 0.03,
      subtleEdges: true,
    });
    rib.position.set(Math.sin(ang) * 1.62, 2.72, Math.cos(ang) * 1.62);
    rib.rotation.y = ang;
    lowerGrp.add(rib);
  }

  // Protruding Sunagakure timber viga beam poles ringing the lower cornice
  for (let v = 0; v < 12; v++) {
    const va = (v / 12) * Math.PI * 2;
    const pole = makeSunaMesh(new THREE.CylinderGeometry(0.052, 0.052, 0.42, 6), mats.cedarWood, mats, {
      noEdges: true,
    });
    pole.rotation.z = Math.PI / 2;
    pole.rotation.order = 'YXZ';
    pole.rotation.y = -va;
    pole.position.set(Math.cos(va) * 1.66, 4.86, Math.sin(va) * 1.66);
    lowerGrp.add(pole);
  }

  const band1 = makeSunaMesh(
    new THREE.CylinderGeometry(1.68, 1.7, 0.85, 26),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  band1.position.y = 3.65;
  lowerGrp.add(band1);

  // Sculpted horseshoe-arch window frames & recessed glowing panes spaced around lower story
  for (const ang of [-Math.PI * 0.65, Math.PI * 0.65, Math.PI]) {
    const winFrame = createBeveledAdobeMesh(0.56, 0.78, 0.18, mats.adobeLight, mats, {
      cornerRadius: 0.06,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    winFrame.position.set(Math.sin(ang) * 1.68, 3.65, Math.cos(ang) * 1.68);
    winFrame.rotation.y = ang;
    lowerGrp.add(winFrame);

    const winPane = createBeveledAdobeMesh(0.36, 0.56, 0.12, mats.desertWindow, mats, {
      cornerRadius: 0.03,
      bevelSize: 0.01,
      noEdges: true,
    });
    winPane.position.set(Math.sin(ang) * 1.73, 3.65, Math.cos(ang) * 1.73);
    winPane.rotation.y = ang;
    lowerGrp.add(winPane);
  }

  // Recessed arched ground doorway with timber-supported dusty teal shade canopy & flanking brass lanterns
  const portal = createSunaArchedPortal(mats, 1.05, 1.85, 0.55, 'Silo_Portal', {
    withAwning: false,
  });
  portal.position.set(0, 0.95, 1.62);
  lowerGrp.add(portal);

  const tealCanopy = createBeveledAdobeMesh(1.52, 0.1, 0.92, mats.tealCloth, mats, {
    noEdges: true,
    cornerRadius: 0.06,
    bevelSize: 0.025,
  });
  tealCanopy.position.set(0, 2.74, 2.02);
  tealCanopy.rotation.x = 0.28;
  lowerGrp.add(tealCanopy);

  for (const sx of [-0.66, 0.66]) {
    const strut = makeSunaMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 6), mats.cedarWood, mats, {
      noEdges: true,
    });
    strut.position.set(sx, 2.48, 1.88);
    strut.rotation.x = -0.68;
    lowerGrp.add(strut);

    const entryLamp = createSunaLantern(mats, 0.72);
    entryLamp.position.set(sx * 1.24, 2.15, 1.78);
    lowerGrp.add(entryLamp);
  }

  // Ground courtyard storytelling props: clay water jars, sandstone rocks & desert agave tucked cleanly inside 4m cell
  for (const [jx, jz, sc] of [
    [-1.42, 1.24, 0.85],
    [-1.12, 1.48, 0.68],
    [1.38, 1.26, 0.78],
  ] as const) {
    const jar = createSunaWaterJar(mats, sc);
    jar.position.set(jx, 0.24, jz);
    lowerGrp.add(jar);
  }

  const rock = buildAAARock({
    rx: 0.36,
    ry: 0.24,
    rz: 0.32,
    seed: 137,
    style: 'sandstone',
    mat: mats.sandstoneMesa,
  });
  rock.position.set(1.54, 0.24 + 0.2, -1.28);
  lowerGrp.add(rock);

  const agave = buildAAADesertAgave(0.44, 61);
  agave.position.set(-1.52, 0.22, -1.24);
  lowerGrp.add(agave);

  root.add(lowerGrp);
  explodeLayers.push({ obj: lowerGrp, baseY: 0, lift: 0 });

  // Tier 2: Upper tapered banded clay cylinder stories, cantilevered terrace balcony & rooftop reserve orb
  const upperGrp = new THREE.Group();
  const upperShaft = createBeveledDrumMesh(1.26, 1.54, 5.4, mats.adobeDome, mats, {
    radialSegs: 26,
    bevel: 0.2,
    entasis: 0.035,
  });
  upperShaft.position.y = 7.75;
  upperGrp.add(upperShaft);

  // Two signature recessed porthole window bands + raised mudbrick collar rings + cedar viga beams
  for (const [by, r] of [
    [6.55, 1.52],
    [9.15, 1.38],
  ] as const) {
    const band = makeSunaMesh(
      new THREE.CylinderGeometry(r, r + 0.02, 0.9, 26),
      mats.portholeBand,
      mats,
      { noEdges: true },
    );
    band.position.y = by;
    upperGrp.add(band);

    const lip = makeSunaMesh(
      new THREE.TorusGeometry(r + 0.04, 0.085, 8, 26),
      mats.adobeLight,
      mats,
      { noEdges: true },
    );
    lip.rotation.x = Math.PI / 2;
    lip.position.y = by - 0.46;
    upperGrp.add(lip);

    // Sculpted louver hoods & glowing amber window accents around each upper band
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const hood = createBeveledAdobeMesh(0.42, 0.09, 0.24, mats.cedarWood, mats, {
        cornerRadius: 0.02,
        bevelSize: 0.01,
        noEdges: true,
      });
      hood.position.set(Math.sin(a) * (r + 0.05), by + 0.34, Math.cos(a) * (r + 0.05));
      hood.rotation.y = a;
      upperGrp.add(hood);

      const pane = createBeveledAdobeMesh(0.28, 0.36, 0.08, mats.desertWindow, mats, {
        cornerRadius: 0.02,
        bevelSize: 0.008,
        noEdges: true,
      });
      pane.position.set(Math.sin(a) * (r + 0.02), by - 0.02, Math.cos(a) * (r + 0.02));
      pane.rotation.y = a;
      upperGrp.add(pane);
    }
  }

  for (const [vy, vr, cnt] of [
    [7.82, 1.5, 12],
    [10.22, 1.36, 10],
  ] as const) {
    for (let v = 0; v < cnt; v++) {
      const va = (v / cnt) * Math.PI * 2;
      const pole = makeSunaMesh(new THREE.CylinderGeometry(0.048, 0.048, 0.38, 6), mats.cedarWood, mats, {
        noEdges: true,
      });
      pole.rotation.z = Math.PI / 2;
      pole.rotation.order = 'YXZ';
      pole.rotation.y = -va;
      pole.position.set(Math.cos(va) * vr, vy, Math.sin(va) * vr);
      upperGrp.add(pole);
    }
  }

  // Cantilevered mid-height Sunagakure observation balcony with iron guard rails, cedar beams & fluttering banner
  const balcDeck = createBeveledAdobeMesh(1.48, 0.16, 0.72, mats.adobeLight, mats, {
    cornerRadius: 0.06,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  balcDeck.position.set(0, 5.42, 1.72);
  upperGrp.add(balcDeck);

  for (const bx of [-0.52, 0, 0.52]) {
    const corbel = createBeveledAdobeMesh(0.14, 0.36, 0.52, mats.cedarWood, mats, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    corbel.position.set(bx, 5.18, 1.62);
    upperGrp.add(corbel);
  }

  const balcRail = createBeveledAdobeMesh(1.42, 0.07, 0.07, mats.ironDark, mats, {
    noEdges: true,
    cornerRadius: 0.015,
    bevelSize: 0.01,
  });
  balcRail.position.set(0, 6.06, 2.02);
  upperGrp.add(balcRail);

  for (const px of [-0.66, -0.22, 0.22, 0.66]) {
    const post = makeSunaMesh(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 6), mats.ironDark, mats, {
      noEdges: true,
    });
    post.position.set(px, 5.76, 2.02);
    upperGrp.add(post);
  }

  const siloBanner = createSunaBanner(mats, 0.58, 1.95, 'emerald');
  siloBanner.position.set(0, 7.65, 1.56);
  upperGrp.add(siloBanner);

  // Exterior vertical iron pressurized water riser pipe climbing the side into the rooftop spherical reserve orb
  const pipeX = -1.46;
  const pipeZ = 0.0;
  const riserPipe = makeSunaMesh(new THREE.CylinderGeometry(0.065, 0.075, 10.2, 8), mats.ironDark, mats, {
    noEdges: true,
  });
  riserPipe.position.set(pipeX, 5.95, pipeZ);
  upperGrp.add(riserPipe);

  for (const cy of [2.2, 4.8, 7.4, 9.8]) {
    const clamp = createBeveledAdobeMesh(0.32, 0.1, 0.16, mats.ironDark, mats, {
      noEdges: true,
      cornerRadius: 0.02,
      bevelSize: 0.01,
    });
    clamp.position.set(pipeX + 0.12, cy, pipeZ);
    upperGrp.add(clamp);
  }

  // Smooth rounded flat-top Sunagakure clay crown cap & recessed parapet battlements
  const shoulder = createBeveledDrumMesh(1.06, 1.28, 0.76, mats.adobeLight, mats, {
    radialSegs: 26,
    bevel: 0.16,
    entasis: 0.02,
  });
  shoulder.position.y = 10.75;
  upperGrp.add(shoulder);

  const roofRim = makeSunaMesh(
    new THREE.TorusGeometry(1.06, 0.1, 8, 26),
    mats.adobeDark,
    mats,
    { noEdges: true },
  );
  roofRim.rotation.x = Math.PI / 2;
  roofRim.position.y = 11.12;
  upperGrp.add(roofRim);

  // Iconic rooftop spherical clay water/wind reserve orb with equatorial iron strap & feed elbow
  const orbPedestal = createBeveledDrumMesh(0.46, 0.62, 0.48, mats.adobeDark, mats, {
    radialSegs: 16,
    bevel: 0.07,
    noEdges: true,
  });
  orbPedestal.position.set(-0.28, 11.32, -0.1);
  upperGrp.add(orbPedestal);

  const roofOrb = makeSunaMesh(
    new THREE.SphereGeometry(0.84, 22, 18),
    mats.adobeDome,
    mats,
    { subtleEdges: true, edgeAngle: 48 },
  );
  roofOrb.position.set(-0.28, 12.22, -0.1);
  upperGrp.add(roofOrb);

  const orbBand = makeSunaMesh(new THREE.TorusGeometry(0.85, 0.045, 8, 24), mats.ironDark, mats, {
    noEdges: true,
  });
  orbBand.rotation.x = Math.PI / 2;
  orbBand.position.set(-0.28, 12.22, -0.1);
  upperGrp.add(orbBand);

  const orbCap = createBeveledDrumMesh(0.16, 0.24, 0.16, mats.ironDark, mats, {
    radialSegs: 12,
    bevel: 0.02,
  });
  orbCap.position.set(-0.28, 13.08, -0.1);
  upperGrp.add(orbCap);

  // Rooftop spinning desert brass wind-generator turbine & telegraph relay mast
  const turbine = createSunaWindTurbine(mats, 1.55);
  turbine.position.set(0.62, 11.16, -0.35);
  upperGrp.add(turbine);

  const mast = makeSunaMesh(
    new THREE.CylinderGeometry(0.035, 0.05, 2.65, 6),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  mast.position.set(0.58, 12.42, 0.25);
  upperGrp.add(mast);

  const sensorBox = createBeveledAdobeMesh(0.28, 0.44, 0.24, mats.ironDark, mats, {
    cornerRadius: 0.03,
    bevelSize: 0.015,
    noEdges: true,
  });
  sensorBox.position.set(0.58, 12.6, 0.36);
  upperGrp.add(sensorBox);

  root.add(upperGrp);
  explodeLayers.push({ obj: upperGrp, baseY: 0, lift: 2.2 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 22. Stacked Clay-Drum Tenements (2x1, H 11.2m)
 * Twin organically stacked bulbous Sunagakure clay apartment blocks linked by a vaulted
 * sky-gallery, horizontal porthole bands, teal cloth shade tarp, and street water jars.
 */
function buildStackedDrumApartments(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_22_Stacked_Drum_Tenements';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.3, 0.65, 3.65, mats.sandPlaza, mats, {
    cornerRadius: 0.34,
    bevelSize: 0.08,
  });
  plinth.position.y = 0.325;
  root.add(plinth);

  // Tier 1: Lower fused bulbous clay drums
  const lowerGrp = new THREE.Group();

  // Left lower squat dome-drum
  const leftBase = createBeveledDrumMesh(1.56, 1.72, 3.8, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.18,
    entasis: 0.04,
  });
  leftBase.position.set(-1.68, 2.52, -0.05);
  lowerGrp.add(leftBase);

  const leftBand1 = makeSunaMesh(
    new THREE.CylinderGeometry(1.68, 1.7, 0.78, 24),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  leftBand1.position.set(-1.68, 3.15, -0.05);
  lowerGrp.add(leftBand1);

  // Right lower rounded drum
  const rightBase = createBeveledDrumMesh(1.36, 1.48, 3.6, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.18,
    entasis: 0.04,
  });
  rightBase.position.set(1.65, 2.42, 0.12);
  lowerGrp.add(rightBase);

  // Center vaulted adobe connector gallery bridging the twin blocks
  const bridge = createBeveledAdobeMesh(2.14, 2.42, 2.18, mats.adobeLight, mats, {
    cornerRadius: 0.24,
    bevelSize: 0.08,
  });
  bridge.position.set(0.0, 2.6, -0.05);
  lowerGrp.add(bridge);

  const portal = createSunaArchedPortal(mats, 1.15, 1.9, 0.55, 'Tenement_Portal', {
    withAwning: false,
  });
  portal.position.set(0.0, 0.65, 1.04);
  lowerGrp.add(portal);

  // Low front domed storage kiosk with leaned dusty teal shade tarp (straight out of Ref 4!)
  const kiosk = createSunaAdobeDome(mats, 1.05, 1.55, {
    bulbous: 1.08,
    withCollar: false,
    withFinial: false,
  });
  kiosk.position.set(-2.55, 0.62, 0.85);
  lowerGrp.add(kiosk);

  const tealTarp = createBeveledAdobeMesh(1.26, 0.08, 1.36, mats.tealCloth, mats, {
    noEdges: true,
    cornerRadius: 0.06,
    bevelSize: 0.02,
  });
  tealTarp.position.set(-1.65, 1.38, 1.25);
  tealTarp.rotation.set(0.58, 0.2, 0.05);
  lowerGrp.add(tealTarp);

  // Street earthen water jars
  const jar1 = createSunaWaterJar(mats, 0.85);
  jar1.position.set(2.85, 0.65, 1.28);
  lowerGrp.add(jar1);
  const jar2 = createSunaWaterJar(mats, 0.66);
  jar2.position.set(2.35, 0.65, 1.42);
  lowerGrp.add(jar2);

  root.add(lowerGrp);
  explodeLayers.push({ obj: lowerGrp, baseY: 0, lift: 0 });

  // Tier 2: Stacked upper clay drums with recessed horizontal porthole strips
  const upperGrp = new THREE.Group();

  // Left upper stacked clay drum (slightly inset waist, rounded flat-top dome)
  const leftUpper = createBeveledDrumMesh(1.34, 1.48, 4.9, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.2,
    entasis: 0.04,
  });
  leftUpper.position.set(-1.62, 6.82, -0.05);
  upperGrp.add(leftUpper);

  const leftCollar = makeSunaMesh(
    new THREE.TorusGeometry(1.56, 0.14, 8, 24),
    mats.adobeLight,
    mats,
    { noEdges: true },
  );
  leftCollar.rotation.x = Math.PI / 2;
  leftCollar.position.set(-1.65, 4.44, -0.05);
  upperGrp.add(leftCollar);

  const leftBand2 = makeSunaMesh(
    new THREE.CylinderGeometry(1.47, 1.49, 0.9, 24),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  leftBand2.position.set(-1.62, 7.65, -0.05);
  upperGrp.add(leftBand2);

  const leftCrown = createSunaAdobeDome(mats, 1.34, 1.55, {
    bulbous: 1.04,
    withCollar: true,
    withFinial: false,
  });
  leftCrown.position.set(-1.62, 9.25, -0.05);
  upperGrp.add(leftCrown);

  // Right upper stacked drum + flat parapet roof terrace
  const rightUpper = createBeveledDrumMesh(1.22, 1.32, 3.25, mats.adobeDome, mats, {
    radialSegs: 22,
    bevel: 0.16,
    entasis: 0.035,
  });
  rightUpper.position.set(1.65, 5.82, 0.12);
  upperGrp.add(rightUpper);

  const rightBand = makeSunaMesh(
    new THREE.CylinderGeometry(1.32, 1.34, 0.72, 22),
    mats.portholeBand,
    mats,
    { noEdges: true },
  );
  rightBand.position.set(1.65, 6.22, 0.12);
  upperGrp.add(rightBand);

  const rightCrown = createSunaAdobeDome(mats, 1.22, 1.25, {
    bulbous: 1.05,
    withCollar: true,
    withFinial: true,
  });
  rightCrown.position.set(1.65, 7.42, 0.12);
  upperGrp.add(rightCrown);

  // Elevated skyway bridge connecting upper decks with protruding cedar vigas
  const skyWalk = createBeveledAdobeMesh(2.14, 0.86, 1.38, mats.adobeLight, mats, {
    cornerRadius: 0.16,
    bevelSize: 0.07,
  });
  skyWalk.position.set(0.0, 5.15, -0.02);
  upperGrp.add(skyWalk);

  addAdobeVigaBeams(upperGrp, mats, {
    x: 0.0,
    y: 4.84,
    z: 0.66,
    spanX: 1.4,
    count: 4,
    lengthZ: 0.42,
    radius: 0.06,
  });

  root.add(upperGrp);
  explodeLayers.push({ obj: upperGrp, baseY: 0, lift: 2.0 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 23. Flat-Roof Desert Clay Townhouse (2x1, H 6.8m)
 * Two-story rectangular Sunagakure mudbrick street house with thick cantilevered flat clay
 * roof slab, shaded porch roof, timber utility pole, teal tarp side dome, and earthen water jars.
 */
function buildFlatRoofAdobeHouse(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_23_Flat_Roof_Adobe_House';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.25, 0.55, 3.65, mats.sandPlaza, mats, {
    cornerRadius: 0.34,
    bevelSize: 0.08,
  });
  plinth.position.y = 0.275;
  root.add(plinth);

  // Tier 1: Ground floor adobe residence + shaded front veranda + low left dome annex
  const lowerGrp = new THREE.Group();

  const groundBody = createBeveledAdobeMesh(4.7, 2.55, 2.72, mats.adobeDome, mats, {
    cornerRadius: 0.26,
    bevelSize: 0.09,
  });
  groundBody.position.set(0.65, 1.82, -0.18);
  lowerGrp.add(groundBody);

  // Lower ground-floor cantilevered clay porch roof overhang (signature Ref 4 profile!)
  const porchRoof = createBeveledAdobeMesh(4.98, 0.26, 1.18, mats.adobeLight, mats, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  porchRoof.position.set(0.65, 2.86, 1.48);
  porchRoof.rotation.x = 0.08;
  lowerGrp.add(porchRoof);

  addAdobeVigaBeams(lowerGrp, mats, {
    x: 0.65,
    y: 2.72,
    z: 1.98,
    spanX: 4.1,
    count: 6,
    lengthZ: 0.42,
    radius: 0.058,
  });

  for (const px of [-1.45, 0.65, 2.75]) {
    const post = makeSunaMesh(
      new THREE.CylinderGeometry(0.08, 0.095, 2.25, 10),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    post.position.set(px, 1.68, 1.65);
    lowerGrp.add(post);

    const collar = createBeveledDrumMesh(0.14, 0.18, 0.16, mats.sandstoneMesa, mats, {
      radialSegs: 10,
      bevel: 0.03,
      noEdges: true,
    });
    collar.position.set(px, 0.62, 1.65);
    lowerGrp.add(collar);
  }

  const portal = createSunaArchedPortal(mats, 1.2, 1.95, 0.5, 'Townhouse_Portal', {
    withAwning: false,
  });
  portal.position.set(-0.25, 0.55, 1.18);
  lowerGrp.add(portal);

  // Sculpted 3D recessed ground floor window bay
  const groundWin = createRecessedWindowStrip(mats, 1.86, 0.9, 0.22);
  groundWin.position.set(1.75, 1.75, 1.14);
  lowerGrp.add(groundWin);

  // Low bulbous clay bread-oven/storage dome tucked on left with dusty teal shade cloth
  const sideDome = createSunaAdobeDome(mats, 1.28, 1.95, {
    bulbous: 1.08,
    withCollar: true,
    withFinial: false,
  });
  sideDome.position.set(-2.22, 0.55, 0.05);
  lowerGrp.add(sideDome);

  const tealShade = createBeveledAdobeMesh(1.2, 0.08, 1.26, mats.tealCloth, mats, {
    noEdges: true,
    cornerRadius: 0.06,
    bevelSize: 0.02,
  });
  tealShade.position.set(-2.35, 1.32, 1.18);
  tealShade.rotation.x = 0.62;
  lowerGrp.add(tealShade);

  // Street utility pole & earthen water jars standing clear of roof eaves on sidewalk (Ref 4!)
  const pole = createSunaUtilityPole(mats, 5.95);
  pole.position.set(3.48, 0.55, 1.66);
  lowerGrp.add(pole);

  const jar = createSunaWaterJar(mats, 0.95);
  jar.position.set(-1.18, 0.55, 1.48);
  lowerGrp.add(jar);

  const lantern = createSunaLantern(mats, 0.72);
  lantern.position.set(0.65, 2.52, 1.72);
  lowerGrp.add(lantern);

  root.add(lowerGrp);
  explodeLayers.push({ obj: lowerGrp, baseY: 0, lift: 0 });

  // Tier 2: Second-story recessed clay chamber + thick overhanging flat mudbrick roof slab
  const upperGrp = new THREE.Group();

  const upperBody = createBeveledAdobeMesh(4.55, 2.05, 2.6, mats.adobeDome, mats, {
    cornerRadius: 0.26,
    bevelSize: 0.09,
  });
  upperBody.position.set(0.65, 4.12, -0.18);
  upperGrp.add(upperBody);

  const upperWin = createRecessedWindowStrip(mats, 3.76, 0.78, 0.22);
  upperWin.position.set(0.65, 4.25, 1.1);
  upperGrp.add(upperWin);

  // Thick cantilevered Sunagakure flat clay roof slab with hand-rounded corners & cedar vigas
  const flatRoof = createBeveledAdobeMesh(5.42, 0.38, 3.48, mats.adobeLight, mats, {
    cornerRadius: 0.24,
    bevelSize: 0.09,
  });
  flatRoof.position.set(0.65, 5.26, -0.12);
  upperGrp.add(flatRoof);

  addAdobeVigaBeams(upperGrp, mats, {
    x: 0.65,
    y: 5.04,
    z: 1.56,
    spanX: 4.2,
    count: 6,
    lengthZ: 0.44,
    radius: 0.065,
  });

  const roofCap = createBeveledAdobeMesh(4.85, 0.18, 2.95, mats.adobeDark, mats, {
    noEdges: true,
    cornerRadius: 0.2,
    bevelSize: 0.05,
  });
  roofCap.position.set(0.65, 5.5, -0.12);
  upperGrp.add(roofCap);

  // Rooftop clay chimney vent + desert wind-vane antenna
  const vent = createBeveledDrumMesh(0.28, 0.34, 0.85, mats.adobeDome, mats, {
    radialSegs: 12,
    bevel: 0.06,
  });
  vent.position.set(-0.95, 5.9, -0.65);
  upperGrp.add(vent);

  const antenna = makeSunaMesh(
    new THREE.CylinderGeometry(0.03, 0.045, 1.25, 6),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  antenna.position.set(2.15, 6.1, 0.45);
  upperGrp.add(antenna);

  const signalBox = makeSunaMesh(
    new THREE.BoxGeometry(0.28, 0.34, 0.22),
    mats.adobeLight,
    mats,
    { subtleEdges: true },
  );
  signalBox.position.set(2.15, 6.08, 0.56);
  upperGrp.add(signalBox);

  const vaneFin = makeSunaMesh(
    new THREE.BoxGeometry(0.56, 0.14, 0.04),
    mats.brassGold,
    mats,
    { noEdges: true },
  );
  vaneFin.position.set(2.26, 6.62, 0.45);
  upperGrp.add(vaneFin);

  root.add(upperGrp);
  explodeLayers.push({ obj: upperGrp, baseY: 0, lift: 1.8 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 24. Sand-Street Corner Merchant Hall (2x1, H 7.4m)
 * Two-story flat-roof adobe corner shop with wrap-around colonnade shade awning, rolled desert
 * rugs, apothecary provisions signboard, glowing street lanterns, and timber utility pole.
 */
function buildCornerMerchantHall(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_24_Corner_Merchant_Hall';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.35, 0.55, 3.7, mats.sandPlaza, mats, {
    cornerRadius: 0.34,
    bevelSize: 0.08,
  });
  plinth.position.y = 0.275;
  root.add(plinth);

  // Tier 1: Ground-floor corner shopfront + wrap-around colonnade & rolled carpet displays
  const lowerGrp = new THREE.Group();

  const shopCore = createBeveledAdobeMesh(5.6, 2.75, 2.55, mats.adobeDome, mats, {
    cornerRadius: 0.26,
    bevelSize: 0.09,
  });
  shopCore.position.set(-0.25, 1.92, -0.25);
  lowerGrp.add(shopCore);

  // Shaded storefront arcade eaves + striped desert shade cloth
  const awning = createSunaShadeCanopy(mats, 5.4, 1.25, 2.75, mats.awningStripe);
  awning.position.set(-0.25, 0.55, 1.15);
  lowerGrp.add(awning);

  const portal = createSunaArchedPortal(mats, 1.35, 2.05, 0.48, 'Merchant_Portal', {
    withAwning: false,
  });
  portal.position.set(-0.25, 0.55, 1.02);
  lowerGrp.add(portal);

  // Timber merchant stall counters flanking entrance with rolled spice carpets & amphorae
  for (const sx of [-2.05, 1.55]) {
    const stall = createBeveledAdobeMesh(1.46, 0.82, 0.7, mats.cedarWood, mats, {
      cornerRadius: 0.08,
      bevelSize: 0.04,
    });
    stall.position.set(sx, 0.96, 1.28);
    lowerGrp.add(stall);

    const rugMat = sx < 0 ? mats.crimsonCloth : mats.tealCloth;
    for (let r = 0; r < 3; r++) {
      const rug = makeSunaMesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.62, 10),
        r === 1 ? mats.saffronCloth : rugMat,
        mats,
        { noEdges: true },
      );
      rug.rotation.z = Math.PI / 2;
      rug.position.set(sx - 0.32 + r * 0.32, 1.48, 1.28);
      lowerGrp.add(rug);
    }

    const lantern = createSunaLantern(mats, 0.72);
    lantern.position.set(sx, 2.72, 1.62);
    lowerGrp.add(lantern);
  }

  // Weathered timber corner utility pole + street water jar
  const pole = createSunaUtilityPole(mats, 6.2);
  pole.position.set(3.15, 0.55, 1.35);
  lowerGrp.add(pole);

  const jar = createSunaWaterJar(mats, 0.88);
  jar.position.set(2.95, 0.55, 0.55);
  lowerGrp.add(jar);

  root.add(lowerGrp);
  explodeLayers.push({ obj: lowerGrp, baseY: 0, lift: 0 });

  // Tier 2: Upper flat-roof merchant guild floor + prominent Apothecary signboard + rooftop dome kiosk
  const upperGrp = new THREE.Group();

  const upperBody = createBeveledAdobeMesh(5.4, 2.25, 2.48, mats.adobeDome, mats, {
    cornerRadius: 0.26,
    bevelSize: 0.09,
  });
  upperBody.position.set(-0.25, 4.42, -0.25);
  upperGrp.add(upperBody);

  const upperWin = createRecessedWindowStrip(mats, 4.56, 0.84, 0.22);
  upperWin.position.set(-0.25, 4.58, 0.96);
  upperGrp.add(upperWin);

  // Thick cantilevered flat roof slab with hand-rounded corners & cedar vigas
  const flatRoof = createBeveledAdobeMesh(6.18, 0.38, 3.28, mats.adobeLight, mats, {
    cornerRadius: 0.24,
    bevelSize: 0.09,
  });
  flatRoof.position.set(-0.25, 5.65, -0.2);
  upperGrp.add(flatRoof);

  addAdobeVigaBeams(upperGrp, mats, {
    x: -0.25,
    y: 5.44,
    z: 1.38,
    spanX: 5.0,
    count: 7,
    lengthZ: 0.44,
    radius: 0.065,
  });

  // Crisp Desert Apothecary / Provisions Signboard bracket-mounted cleanly forward on roof fascia
  const sign = createSunaSignboard(mats, mats.signApothecary, 2.35, 0.88, 'Merchant_Apothecary_Sign');
  sign.position.set(-0.25, 5.62, 1.66);
  upperGrp.add(sign);

  for (const sx of [-1.05, 0.55]) {
    const bracket = makeSunaMesh(
      new THREE.BoxGeometry(0.11, 0.12, 0.38),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    bracket.position.set(sx, 5.58, 1.46);
    upperGrp.add(bracket);
  }

  // Rooftop domed supply penthouse on left
  const roofDome = createSunaAdobeDome(mats, 1.05, 1.55, {
    bulbous: 1.08,
    withCollar: true,
    withFinial: false,
  });
  roofDome.position.set(-1.75, 5.82, -0.25);
  upperGrp.add(roofDome);

  // Small shaded rooftop goods rack on right
  const canopy = makeSunaMesh(
    new THREE.BoxGeometry(1.75, 0.08, 1.35),
    mats.saffronCloth,
    mats,
    { noEdges: true },
  );
  canopy.position.set(1.15, 6.72, -0.2);
  canopy.rotation.x = 0.14;
  upperGrp.add(canopy);

  for (const cx of [0.35, 1.95]) {
    for (const cz of [-0.75, 0.35]) {
      const p = makeSunaMesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6),
        mats.cedarWood,
        mats,
        { noEdges: true },
      );
      p.position.set(cx, 6.26, cz);
      upperGrp.add(p);
    }
  }

  root.add(upperGrp);
  explodeLayers.push({ obj: upperGrp, baseY: 0, lift: 1.8 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 25. Desert Clay Noodle & Spice Diner (2x1, H 6.6m)
 * Sunagakure street diner fusing a flat-roof mudbrick eatery with a bulbous domed clay tandoor
 * kitchen annex, tall steam chimney, outdoor dining benches, striped awning, and Diner signboard.
 */
function buildShinobiRamenTeahouse(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_25_Desert_Spice_Diner';
  const explodeLayers: ExplodeLayer[] = [];

  const plinth = createBeveledAdobeMesh(7.25, 0.55, 3.65, mats.sandPlaza, mats, {
    cornerRadius: 0.34,
    bevelSize: 0.08,
  });
  plinth.position.y = 0.275;
  root.add(plinth);

  // Tier 1: Dining hall + bulbous domed tandoor kitchen + outdoor street seating
  const bodyGrp = new THREE.Group();

  const hall = createBeveledAdobeMesh(4.15, 3.45, 2.55, mats.adobeDome, mats, {
    cornerRadius: 0.26,
    bevelSize: 0.09,
  });
  hall.position.set(-1.18, 2.27, -0.25);
  bodyGrp.add(hall);

  // Warm illuminated diner serving window & arched entry
  const portal = createSunaArchedPortal(mats, 1.25, 1.95, 0.45, 'Diner_Portal', {
    withAwning: false,
  });
  portal.position.set(-2.15, 0.55, 1.02);
  bodyGrp.add(portal);

  const serveWin = createRecessedWindowStrip(mats, 1.62, 1.0, 0.22);
  serveWin.position.set(-0.25, 1.85, 1.0);
  bodyGrp.add(serveWin);

  // Striped noren / shade awning across the dining patio
  const awning = createSunaShadeCanopy(mats, 4.15, 1.25, 2.65, mats.awningStripe);
  awning.position.set(-1.18, 0.55, 1.12);
  bodyGrp.add(awning);

  // Outdoor desert cedar dining counter & stools under awning
  const counter = createBeveledAdobeMesh(1.76, 0.72, 0.56, mats.cedarWood, mats, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  counter.position.set(-0.25, 0.91, 1.35);
  bodyGrp.add(counter);

  for (const bx of [-0.72, -0.25, 0.22]) {
    const stool = createBeveledDrumMesh(0.18, 0.2, 0.44, mats.adobeLight, mats, {
      radialSegs: 12,
      bevel: 0.04,
      noEdges: true,
    });
    stool.position.set(bx, 0.77, 1.66);
    bodyGrp.add(stool);
  }

  // Warm glowing hanging lanterns
  for (const lx of [-2.85, -1.18, 0.48]) {
    const lantern = createSunaLantern(mats, 0.74);
    lantern.position.set(lx, 2.62, 1.66);
    bodyGrp.add(lantern);
  }

  // Right bulbous domed clay tandoor/hearth oven annex
  const ovenBase = createBeveledDrumMesh(1.38, 1.52, 2.55, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.16,
    entasis: 0.04,
  });
  ovenBase.position.set(1.98, 1.82, -0.15);
  bodyGrp.add(ovenBase);

  const ovenDome = createSunaAdobeDome(mats, 1.4, 2.05, {
    bulbous: 1.12,
    withCollar: true,
    withFinial: false,
  });
  ovenDome.position.set(1.98, 3.05, -0.15);
  bodyGrp.add(ovenDome);

  // Tall clay brick chimney rising from the tandoor annex
  const chimney = createBeveledDrumMesh(0.32, 0.44, 2.15, mats.sandstoneMesa, mats, {
    radialSegs: 14,
    bevel: 0.08,
    entasis: 0.02,
  });
  chimney.position.set(2.38, 5.45, -0.55);
  bodyGrp.add(chimney);

  const chimneyRim = makeSunaMesh(
    new THREE.TorusGeometry(0.34, 0.07, 8, 14),
    mats.adobeDark,
    mats,
    { noEdges: true },
  );
  chimneyRim.rotation.x = Math.PI / 2;
  chimneyRim.position.set(2.38, 6.52, -0.55);
  bodyGrp.add(chimneyRim);

  const jar = createSunaWaterJar(mats, 0.85);
  jar.position.set(2.85, 0.55, 1.25);
  bodyGrp.add(jar);

  root.add(bodyGrp);
  explodeLayers.push({ obj: bodyGrp, baseY: 0, lift: 0 });

  // Tier 2: Thick flat adobe diner roof + cedar vigas + prominent Spice Diner signboard
  const roofGrp = new THREE.Group();
  const flatRoof = createBeveledAdobeMesh(4.78, 0.38, 3.18, mats.adobeLight, mats, {
    cornerRadius: 0.24,
    bevelSize: 0.09,
  });
  flatRoof.position.set(-1.18, 4.12, -0.2);
  roofGrp.add(flatRoof);

  addAdobeVigaBeams(roofGrp, mats, {
    x: -1.18,
    y: 3.9,
    z: 1.34,
    spanX: 3.8,
    count: 6,
    lengthZ: 0.42,
    radius: 0.062,
  });

  // Crisp Spice Diner Signboard mounted cleanly above the awning
  const sign = createSunaSignboard(mats, mats.signDiner, 2.25, 0.9, 'Desert_Spice_Diner_Sign');
  sign.position.set(-1.18, 4.72, 1.28);
  roofGrp.add(sign);

  // Twin cedar signboard support posts anchored onto roof edge
  for (const sx of [-2.05, -0.31]) {
    const post = makeSunaMesh(
      new THREE.CylinderGeometry(0.06, 0.07, 1.15, 6),
      mats.cedarWood,
      mats,
      { noEdges: true },
    );
    post.position.set(sx, 4.68, 1.22);
    roofGrp.add(post);
  }

  // Rooftop clay spice-drying dome vent
  const roofVent = createSunaAdobeDome(mats, 0.72, 0.95, {
    bulbous: 1.08,
    withCollar: true,
    withFinial: false,
  });
  roofVent.position.set(-1.65, 4.28, -0.35);
  roofGrp.add(roofVent);

  root.add(roofGrp);
  explodeLayers.push({ obj: roofGrp, baseY: 0, lift: 1.8 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 26. Spherical Desert Water Cistern (2x1, H 12.2m)
 * Iconic elevated Sunagakure clay water-reserve sphere atop a buttressed adobe pedestal,
 * encircled by a timber inspection gantry, ground oasis fountain trough, and wind-pump rotor.
 */
function buildWaterTowerCistern(mats: SunaMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Suna_26_Spherical_Water_Cistern';
  const explodeLayers: ExplodeLayer[] = [];

  // Tier 1: Grounded sandstone fountain basin with turquoise oasis water trough
  const baseGrp = new THREE.Group();
  const base = createBeveledAdobeMesh(6.9, 0.78, 3.6, mats.sandstoneMesa, mats, {
    cornerRadius: 0.34,
    bevelSize: 0.09,
  });
  base.position.y = 0.39;
  baseGrp.add(base);

  // Front public drinking fountain trough with shimmering oasis water
  const troughWall = createBeveledAdobeMesh(3.12, 0.56, 1.12, mats.adobeLight, mats, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  troughWall.position.set(1.65, 0.96, 1.05);
  baseGrp.add(troughWall);

  const waterPool = makeSunaMesh(
    new THREE.BoxGeometry(2.75, 0.14, 0.78),
    mats.oasisWater,
    mats,
    { noEdges: true },
  );
  waterPool.position.set(1.65, 1.22, 1.05);
  baseGrp.add(waterPool);

  // Brass water spigot pipe feeding the fountain basin
  const spigot = makeSunaMesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.9, 10),
    mats.brassGold,
    mats,
    { noEdges: true },
  );
  spigot.rotation.x = Math.PI / 2;
  spigot.position.set(1.65, 1.48, 0.45);
  baseGrp.add(spigot);

  // Buttressed fluted adobe pedestal tower supporting the giant clay water sphere
  const tower = createBeveledDrumMesh(1.48, 1.88, 5.4, mats.adobeDome, mats, {
    radialSegs: 24,
    bevel: 0.18,
    entasis: 0.03,
  });
  tower.position.set(-0.95, 3.45, -0.05);
  baseGrp.add(tower);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const butt = createBeveledAdobeMesh(0.44, 4.4, 0.86, mats.adobeLight, mats, {
      cornerRadius: 0.12,
      bevelSize: 0.06,
    });
    butt.position.set(-0.95 + Math.sin(a) * 1.65, 2.95, -0.05 + Math.cos(a) * 1.65);
    butt.rotation.y = a;
    baseGrp.add(butt);
  }

  // Secondary smaller adobe pump house beside the fountain
  const pumpHouse = createBeveledDrumMesh(1.05, 1.18, 2.6, mats.adobeDome, mats, {
    radialSegs: 20,
    bevel: 0.14,
    entasis: 0.035,
  });
  pumpHouse.position.set(1.65, 2.05, -0.45);
  baseGrp.add(pumpHouse);

  const pumpCap = createSunaAdobeDome(mats, 1.08, 1.25, {
    bulbous: 1.08,
    withCollar: true,
    withFinial: false,
  });
  pumpCap.position.set(1.65, 3.32, -0.45);
  baseGrp.add(pumpCap);

  // Horizontal iron pressure pipe connecting pump house to main cistern pedestal
  const pipe = makeSunaMesh(
    new THREE.CylinderGeometry(0.16, 0.16, 2.35, 10),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(0.4, 2.55, -0.25);
  baseGrp.add(pipe);

  root.add(baseGrp);
  explodeLayers.push({ obj: baseGrp, baseY: 0, lift: 0 });

  // Tier 2: Colossal smooth spherical clay water-reserve orb + timber gantry + wind-pump rotor
  const orbGrp = new THREE.Group();

  // Elevated circular timber inspection walkway ring
  const gantry = createBeveledDrumMesh(2.06, 1.96, 0.26, mats.cedarWood, mats, {
    radialSegs: 26,
    bevel: 0.06,
    entasis: 0,
  });
  gantry.position.set(-0.95, 6.22, -0.05);
  orbGrp.add(gantry);

  const rail = makeSunaMesh(
    new THREE.TorusGeometry(2.02, 0.06, 8, 26),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  rail.rotation.x = Math.PI / 2;
  rail.position.set(-0.95, 6.86, -0.05);
  orbGrp.add(rail);

  // Iconic giant smooth clay water-reserve sphere (Ref 3 silhouette!)
  const sphere = makeSunaMesh(
    new THREE.SphereGeometry(2.08, 28, 22),
    mats.adobeDome,
    mats,
    { subtleEdges: true, edgeAngle: 52 },
  );
  sphere.position.set(-0.95, 8.28, -0.05);
  orbGrp.add(sphere);

  // Iron pressure tension bands wrapping the sphere
  for (const oy of [7.55, 8.28, 9.02]) {
    const r = Math.sqrt(Math.max(0.1, 2.08 * 2.08 - (oy - 8.28) * (oy - 8.28))) + 0.04;
    const hoop = makeSunaMesh(
      new THREE.TorusGeometry(r, 0.055, 8, 28),
      mats.ironDark,
      mats,
      { noEdges: true },
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(-0.95, oy, -0.05);
    orbGrp.add(hoop);
  }

  // Brass pressure cap & desert wind-pump turbine mounted atop the water sphere
  const crownCap = createBeveledDrumMesh(0.56, 0.72, 0.46, mats.emeraldAccent, mats, {
    radialSegs: 18,
    bevel: 0.08,
    entasis: 0.02,
  });
  crownCap.position.set(-0.95, 10.42, -0.05);
  orbGrp.add(crownCap);

  const mast = makeSunaMesh(
    new THREE.CylinderGeometry(0.06, 0.08, 1.55, 8),
    mats.ironDark,
    mats,
    { noEdges: true },
  );
  mast.position.set(-0.95, 11.35, -0.05);
  orbGrp.add(mast);

  const turbine = createSunaWindTurbine(mats, 1.18);
  turbine.position.set(-0.95, 11.75, 0.25);
  orbGrp.add(turbine);

  root.add(orbGrp);
  explodeLayers.push({ obj: orbGrp, baseY: 0, lift: 2.4 });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

export function buildHiddenSandPiece(
  pieceId: SunaPieceId,
  mats: SunaMaterialPalette,
): BuiltNarutoPiece {
  switch (pieceId) {
    case 'sunaKazekageResidence':
      return buildKazekageResidence(mats);
    case 'sunaWindTurbineSpire':
      return buildWindTurbineSpire(mats);
    case 'sunaTwinDomeObservatory':
      return buildTwinDomeObservatory(mats);
    case 'sunaSandstoneMesaCrag':
      return buildSandstoneMesaCrag(mats);
    case 'sunaCraterTerrace':
      return buildCraterTerrace(mats);
    case 'sunaWindbreakWall':
      return buildWindbreakWall(mats);
    case 'sunaAdobeDomeHouse':
      return buildAdobeDomeHouse(mats);
    case 'sunaClusteredDomeHomes':
      return buildClusteredDomeHomes(mats);
    case 'sunaOasisCourtyardVilla':
      return buildOasisCourtyardVilla(mats);
    case 'sunaWindcatcherTowerHouse':
      return buildWindcatcherTowerHouse(mats);
    case 'sunaPuppetWorkshop':
      return buildPuppetWorkshop(mats);
    case 'sunaDesertSoukBazaar':
      return buildDesertSoukBazaar(mats);
    case 'sunaCaravanTeaInn':
      return buildCaravanTeaInn(mats);
    case 'sunaCraterBastionWall':
      return buildCraterBastionWall(mats);
    case 'sunaWindCorpsBarracks':
      return buildWindCorpsBarracks(mats);
    case 'sunaCanyonMainGate':
      return buildCanyonMainGate(mats);
    case 'sunaCanyonSuspensionBridge':
      return buildCanyonSuspensionBridge(mats);
    case 'sunaDesertOasisDune':
      return buildDesertOasisDune(mats);
    case 'sunaGeneralHospital':
      return buildGeneralHospital(mats);
    case 'sunaKazekageRingSkywalk':
      return buildKazekageRingSkywalk(mats);
    case 'sunaClaySiloHighrise':
      return buildClaySiloHighrise(mats);
    case 'sunaStackedDrumApartments':
      return buildStackedDrumApartments(mats);
    case 'sunaFlatRoofAdobeHouse':
      return buildFlatRoofAdobeHouse(mats);
    case 'sunaCornerMerchantHall':
      return buildCornerMerchantHall(mats);
    case 'sunaShinobiRamenTeahouse':
      return buildShinobiRamenTeahouse(mats);
    case 'sunaWaterTowerCistern':
      return buildWaterTowerCistern(mats);
    default:
      throw new Error(`Unhandled SunaPieceId: ${pieceId}`);
  }
}
