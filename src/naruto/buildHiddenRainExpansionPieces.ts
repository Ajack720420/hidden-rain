import * as THREE from 'three';
import { AmeMaterialPalette } from './ameMaterials';
import {
  addAmeChamferedCornerArmor,
  addAmeCorbelledEaveBand,
  addVerticalFacadeRibs,
  createAmeBollard,
  createAmeCargoCrate,
  createAmeCatwalkBalcony,
  createAmeCircularCatwalkRing,
  createAmeCondenserDome,
  createAmeCorrugatedAwning,
  createAmeCrestMedallion,
  createAmeExhaustFanUnit,
  createAmeExternalStaircase,
  createAmeIndustrialChimney,
  createAmeIndustrialColumn,
  createAmeIndustrialPipeRun,
  createAmeKanjiPlaque,
  createAmeLightningSpire,
  createAmePitchedRoofCap,
  createAmePipeBundle,
  createAmeRooftopAccessHut,
  createAmeRooftopWaterTank,
  createAmeSteamCluster,
  createAmeStormLantern,
  createAmeUtilityCables,
  createAmeWarmWindowRow,
  createBeveledAmeBlockMesh,
  createBeveledAmeDrumMesh,
  makeAmeMesh,
} from './ameGeometryHelpers';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';

function trackLayer(
  explodeLayers: ExplodeLayerEntry[],
  obj: THREE.Object3D,
  lift: number,
): THREE.Object3D {
  explodeLayers.push({ obj, baseY: obj.position.y, lift });
  return obj;
}

/**
 * Helper to place warm recessed industrial windows evenly around a cylindrical tower drum.
 */
function addCylindricalWindowRing(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  radius: number,
  yCenter: number,
  count: number,
  seed: number,
): void {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + (seed % 2) * 0.25;
    const holder = new THREE.Group();
    holder.rotation.y = ang;
    const isLit = (i + seed) % 3 !== 0;

    const frame = createBeveledAmeBlockMesh(1.12, 0.98, 0.36, palette.slateDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    frame.position.set(0, yCenter, radius - 0.05);
    holder.add(frame);

    const glass = createBeveledAmeBlockMesh(
      0.92,
      0.78,
      0.16,
      isLit ? palette.warmWindowGlow : palette.portalVoid,
      palette,
      { noEdges: true },
    );
    glass.position.set(0, yCenter, radius + 0.09);
    holder.add(glass);

    const mullionV = createBeveledAmeBlockMesh(0.06, 0.82, 0.2, palette.steelTrim, palette, {
      noEdges: true,
    });
    mullionV.position.set(0, yCenter, radius + 0.1);
    holder.add(mullionV);

    const sill = createBeveledAmeBlockMesh(1.26, 0.11, 0.42, palette.slateLight, palette, {
      noEdges: true,
    });
    sill.position.set(0, yCenter - 0.54, radius + 0.02);
    holder.add(sill);

    parent.add(holder);
  }
}

// =====================================================================
// AME_39: CYLINDRICAL RESIDENTIAL APARTMENT TOWER (2x2, ~22.6m)
// Rounded concrete residential tower with circular wrap-around balconies,
// massive exterior pipe bundles, ribbed dome & elevated rooftop water tank.
// =====================================================================
export function buildCylindricalApartmentTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_39_Cylindrical_Apartment_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeDrumMesh(5.05, 5.2, 0.8, palette.wetCobble, palette, {
    radialSegs: 28,
    bevel: 0.06,
  });
  plinth.position.y = 0.4;
  base.add(plinth);

  // Heavy lower cylindrical concrete podium + recessed entrance & zinc rain hood
  const lowerDrum = createBeveledAmeDrumMesh(4.15, 4.35, 5.2, palette.slateDark, palette, {
    radialSegs: 28,
    bevel: 0.08,
  });
  lowerDrum.position.y = 3.35;
  base.add(lowerDrum);

  const entryFrame = createBeveledAmeBlockMesh(2.4, 2.9, 1.1, palette.rivetedSteel, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  entryFrame.position.set(0, 2.2, 4.1);
  base.add(entryFrame);

  const entryDoor = createBeveledAmeBlockMesh(1.55, 2.35, 0.55, palette.portalVoid, palette, {
    noEdges: true,
  });
  entryDoor.position.set(0, 1.95, 4.45);
  base.add(entryDoor);

  const entryAwning = createAmeCorrugatedAwning(palette, 3.3, 1.35, 0.24, palette.corrugatedZinc);
  entryAwning.position.set(0, 3.6, 4.9);
  base.add(entryAwning);

  addCylindricalWindowRing(base, palette, 4.22, 4.2, 6, 39);
  root.add(base);

  // Mid tall cylindrical concrete tower shaft with 3 circular wrap-around balconies
  const mid = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const mainDrum = createBeveledAmeDrumMesh(3.85, 4.02, 11.4, palette.slateConcrete, palette, {
    radialSegs: 28,
    bevel: 0.08,
  });
  mainDrum.position.y = 11.55;
  mid.add(mainDrum);

  // 8 vertical riveted steel pilaster ribs framing the cylindrical tower drum
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = createBeveledAmeBlockMesh(0.22, 16.2, 0.28, palette.steelTrim, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      noEdges: true,
    });
    rib.position.set(Math.sin(a) * 3.96, 8.9, Math.cos(a) * 3.96);
    rib.rotation.y = a;
    mid.add(rib);
  }

  // Circular balconies at three residential tiers
  for (const [by, rw] of [
    [6.1, 0.85],
    [10.2, 0.88],
    [14.4, 0.92],
  ] as const) {
    const ring = createAmeCircularCatwalkRing(palette, 3.82, rw, { railH: 0.88, postCount: 14 });
    ring.position.y = by;
    mid.add(ring);
  }

  // Discrete recessed warm windows on each tier
  addCylindricalWindowRing(mid, palette, 3.94, 8.2, 7, 41);
  addCylindricalWindowRing(mid, palette, 3.9, 12.3, 7, 43);
  addCylindricalWindowRing(mid, palette, 3.86, 15.9, 7, 47);

  // Two massive vertical multi-pipe bundles climbing opposing sides of the cylindrical shaft
  for (const ang of [Math.PI * 0.36, -Math.PI * 0.42]) {
    const pHolder = new THREE.Group();
    pHolder.rotation.y = ang;
    const bundle = createAmePipeBundle(palette, {
      count: 4,
      bottomY: 0.75,
      topY: 16.9,
      radius: 0.2,
      spacing: 0.5,
      staggerTop: true,
      useVerdigris: ang > 0,
    });
    bundle.position.z = 4.18;
    pHolder.add(bundle);
    mid.add(pHolder);
  }
  root.add(mid);

  // Crown: Top circular parapet walkway, ribbed industrial dome, elevated water tank & spire
  const crown = trackLayer(explodeLayers, new THREE.Group(), 4.0);
  const corniceRing = createBeveledAmeDrumMesh(4.12, 3.95, 0.38, palette.steelTrim, palette, {
    radialSegs: 28,
    bevel: 0.04,
  });
  corniceRing.position.y = 17.05;
  crown.add(corniceRing);

  const topCatwalk = createAmeCircularCatwalkRing(palette, 3.72, 0.96, { railH: 0.94, postCount: 16 });
  topCatwalk.position.y = 17.25;
  crown.add(topCatwalk);

  const dome = createAmeCondenserDome(palette, 3.55, 2.05, palette.corrugatedZinc);
  dome.position.y = 17.3;
  crown.add(dome);

  // Ribbed steel arches hugging the dome
  for (let i = 0; i < 6; i++) {
    const rib = createBeveledAmeBlockMesh(0.18, 1.85, 0.32, palette.steelTrim, palette, {
      noEdges: true,
    });
    const a = (i / 6) * Math.PI * 2;
    rib.position.set(Math.cos(a) * 2.55, 18.25, Math.sin(a) * 2.55);
    rib.rotation.y = -a;
    rib.rotation.z = 0.55;
    crown.add(rib);
  }

  // Elevated rooftop water reservoir tank perched on steel truss pad
  const tankDeck = createBeveledAmeBlockMesh(2.5, 1.45, 2.5, palette.slateDark, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  tankDeck.position.set(1.65, 18.0, 0.7);
  crown.add(tankDeck);

  const waterTank = createAmeRooftopWaterTank(palette, {
    radius: 0.96,
    tankH: 1.9,
    legH: 0.95,
    mat: palette.rivetedSteel,
  });
  waterTank.position.set(1.65, 18.7, 0.7);
  crown.add(waterTank);

  const spire = createAmeLightningSpire(palette, 3.4, 0.24);
  spire.group.position.set(-1.1, 18.9, -0.5);
  crown.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  root.add(crown);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_40: MASSIVE INDUSTRIAL WATER-SILO TOWER (2x2, ~24.8m)
// Iconic cylindrical water-processing silo wrapped in giant flanged
// elbowed pipes, circular upper catwalk ring, rooftop tank & smokestack.
// =====================================================================
export function buildIndustrialWaterSiloTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_40_Industrial_Water_Silo_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(10.3, 0.85, 10.3, palette.wetCobble, palette, {
    cornerRadius: 0.2,
    bevelSize: 0.06,
  });
  pad.position.y = 0.42;
  base.add(pad);

  // Heavy lower octagonal concrete foundation collar + 4 giant flanged ground elbow manifolds
  const lowerFoot = createBeveledAmeDrumMesh(4.1, 4.55, 4.4, palette.slateDark, palette, {
    radialSegs: 16,
    bevel: 0.08,
  });
  lowerFoot.position.y = 3.0;
  base.add(lowerFoot);

  // Huge flanged intake/outflow elbow pipes curving from ground pad into the silo base
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const h = new THREE.Group();
    h.rotation.y = ang;
    const giantElbow = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(0, 0.72, 4.85),
        new THREE.Vector3(0, 3.65, 4.85),
        new THREE.Vector3(0, 4.55, 4.4),
        new THREE.Vector3(0, 4.6, 3.4),
      ],
      0.44,
      {
        mat: i % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal,
        flangeMat: palette.steelTrim,
        flangeCount: 5,
      },
    );
    h.add(giantElbow);

    // Concrete pipe footing block anchoring each elbow to the pad
    const shoe = createBeveledAmeBlockMesh(1.2, 0.72, 1.2, palette.slateConcrete, palette);
    shoe.position.set(0, 0.95, 4.78);
    h.add(shoe);
    base.add(h);
  }
  root.add(base);

  // Tall riveted cylindrical industrial pressure-silo shaft with horizontal stiffening ribs
  const shaft = trackLayer(explodeLayers, new THREE.Group(), 2.4);
  const siloDrum = createBeveledAmeDrumMesh(3.85, 4.05, 14.2, palette.rivetedSteel, palette, {
    radialSegs: 28,
    bevel: 0.08,
  });
  siloDrum.position.y = 12.1;
  shaft.add(siloDrum);

  // 8 vertical welded steel rib seams along the pressure-silo drum
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const seamRib = createBeveledAmeBlockMesh(0.2, 13.8, 0.24, palette.steelTrim, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      noEdges: true,
    });
    seamRib.position.set(Math.sin(a) * 3.96, 12.1, Math.cos(a) * 3.96);
    seamRib.rotation.y = a;
    shaft.add(seamRib);
  }

  for (const bandY of [7.6, 11.4, 15.2, 18.4]) {
    const collar = createBeveledAmeDrumMesh(4.14, 4.14, 0.32, palette.steelTrim, palette, {
      radialSegs: 28,
      bevel: 0.03,
    });
    collar.position.y = bandY;
    shaft.add(collar);
  }

  // Small observation windows & weathered kanji sector plaque
  addCylindricalWindowRing(shaft, palette, 3.96, 13.4, 4, 40);
  const plaque = createAmeKanjiPlaque(palette, 1.7);
  plaque.position.set(0, 9.6, 4.05);
  shaft.add(plaque);

  // Massive full-height twin & triple vertical pipe bundles running up opposite sides
  for (const ang of [Math.PI * 0.52, -Math.PI * 0.52]) {
    const pHolder = new THREE.Group();
    pHolder.rotation.y = ang;
    const bundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.85,
      topY: 18.8,
      radius: 0.28,
      spacing: 0.72,
      staggerTop: false,
      useVerdigris: ang > 0,
    });
    bundle.position.z = 4.28;
    pHolder.add(bundle);
    shaft.add(pHolder);
  }
  root.add(shaft);

  // Upper circular catwalk ring, rooftop water reservoir, industrial chimney & radio mast
  const crown = trackLayer(explodeLayers, new THREE.Group(), 4.2);
  const topCornice = createBeveledAmeDrumMesh(4.18, 3.95, 0.36, palette.steelTrim, palette, {
    radialSegs: 28,
    bevel: 0.04,
  });
  topCornice.position.y = 18.92;
  crown.add(topCornice);

  const topRing = createAmeCircularCatwalkRing(palette, 3.82, 1.05, { railH: 0.98, postCount: 16 });
  topRing.position.y = 19.1;
  crown.add(topRing);

  const roofTank = createAmeRooftopWaterTank(palette, {
    radius: 1.25,
    tankH: 2.35,
    legH: 1.15,
    mat: palette.pipeVerdigris,
  });
  roofTank.position.set(1.25, 19.15, 0.35);
  crown.add(roofTank);

  const chimney = createAmeIndustrialChimney(palette, {
    height: 4.85,
    baseR: 0.58,
    topR: 0.4,
    mat: palette.pipeCopperRust,
    withSteam: true,
    seed: 40,
  });
  chimney.position.set(-1.55, 19.15, -0.45);
  crown.add(chimney);

  // Interconnecting rooftop pipe bridge between water reservoir and chimney manifold
  const roofPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(0.4, 21.4, 0.35),
      new THREE.Vector3(-0.35, 22.1, 0),
      new THREE.Vector3(-1.35, 21.4, -0.4),
    ],
    0.2,
    { mat: palette.pipeMetal, flangeCount: 3 },
  );
  crown.add(roofPipe);

  const beaconMast = createAmeLightningSpire(palette, 4.2, 0.26);
  beaconMast.group.position.set(-0.2, 19.15, -2.0);
  crown.add(beaconMast.group);
  animatedBeacons.push(beaconMast.beaconMesh);

  root.add(crown);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_41: BATTERED-BASTION ADMINISTRATIVE HALL (2x2, ~19.8m)
// Fortified sloped-buttress concrete bastion with crimson Akatsuki/Rain
// banners, massive facade pipe bundles, rooftop watchtower & antennas.
// =====================================================================
export function buildBatteredBastionAdminHall(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_41_Battered_Bastion_Admin_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(10.8, 0.8, 10.8, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.4;
  base.add(plinth);

  // Sloped battered concrete fortress foundation wall (tiered battered plinth strictly within 10.4m)
  const batteredLow = createBeveledAmeBlockMesh(10.1, 2.3, 10.1, palette.slateConcrete, palette, {
    cornerRadius: 0.18,
    bevelSize: 0.08,
  });
  batteredLow.position.y = 1.9;
  base.add(batteredLow);

  const batteredHigh = createBeveledAmeBlockMesh(9.1, 2.5, 9.1, palette.slateConcrete, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.08,
  });
  batteredHigh.position.y = 4.15;
  base.add(batteredHigh);

  // Heavy corner concrete fortress buttress piers
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const buttress = createBeveledAmeBlockMesh(1.55, 4.8, 1.55, palette.slateDark, palette, {
        cornerRadius: 0.08,
        bevelSize: 0.05,
      });
      buttress.position.set(sx * 4.25, 3.1, sz * 4.25);
      base.add(buttress);
    }
  }

  // Armored ground entry bunker + utility crates
  const entryBunker = createBeveledAmeBlockMesh(3.2, 2.9, 1.5, palette.rivetedSteel, palette);
  entryBunker.position.set(0, 2.2, 4.65);
  base.add(entryBunker);
  const doorVoid = createBeveledAmeBlockMesh(1.7, 2.25, 0.55, palette.portalVoid, palette, {
    noEdges: true,
  });
  doorVoid.position.set(0, 1.9, 5.25);
  base.add(doorVoid);
  root.add(base);

  // Main administrative concrete block with crimson banners, warm windows & pipe bundles
  const mid = trackLayer(explodeLayers, new THREE.Group(), 2.0);
  const mainBlock = createBeveledAmeBlockMesh(8.4, 7.6, 8.2, palette.slateConcrete, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.07,
  });
  mainBlock.position.y = 9.05;
  mid.add(mainBlock);
  addVerticalFacadeRibs(mid, palette, 8.4, 7.65, 8.2, 9.05, 4, 0.28);
  addAmeChamferedCornerArmor(mid, palette, 8.4, 8.2, 5.25, 7.5, {
    pilasterW: 0.44,
    collarCount: 2,
  });
  addAmeCorbelledEaveBand(mid, palette, 8.4, 8.2, 12.95, 0.46, {
    slabH: 0.42,
    bracesPerFace: 3,
    withParapet: true,
  });

  // Warm recessed administrative windows on sides & front
  for (const sideRot of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const wHolder = new THREE.Group();
    wHolder.rotation.y = sideRot;
    const row = createAmeWarmWindowRow(palette, 6.2, 3, { winW: 1.2, winH: 0.95, seed: 41 });
    row.position.set(0, 9.6, 4.12);
    wHolder.add(row);
    mid.add(wHolder);
  }

  // Twin iconic hanging crimson Rain-Village banners flanking front facade
  for (const sx of [-2.4, 2.4]) {
    const bar = createBeveledAmeBlockMesh(1.38, 0.2, 0.48, palette.steelTrim, palette);
    bar.position.set(sx, 11.45, 4.24);
    mid.add(bar);
    const banner = makeAmeMesh(new THREE.PlaneGeometry(1.18, 3.65), palette.rainBanner, palette, {
      noEdges: true,
    });
    banner.position.set(sx, 9.55, 4.35);
    mid.add(banner);
  }

  // Massive twin facade vertical pipe bundles climbing right through the battered base
  for (const sx of [-1, 1]) {
    const bundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.85,
      topY: 12.6,
      radius: 0.24,
      spacing: 0.56,
      useVerdigris: sx > 0,
    });
    bundle.position.set(sx * 0.9, 0, 4.46);
    mid.add(bundle);
  }

  const crest = createAmeCrestMedallion(palette, 0.88);
  crest.position.set(0, 12.15, 4.36);
  mid.add(crest);
  root.add(mid);

  // Rooftop fortified watchtower penthouse, catwalk railings, exhaust stack & radio mast
  const crown = trackLayer(explodeLayers, new THREE.Group(), 3.6);
  const watchtower = createBeveledAmeBlockMesh(4.0, 4.2, 3.8, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  watchtower.position.set(1.4, 15.1, -1.1);
  crown.add(watchtower);
  addAmeChamferedCornerArmor(crown, palette, 4.0, 3.8, 13.0, 4.1, {
    pilasterW: 0.3,
    collarCount: 1,
    centerX: 1.4,
    centerZ: -1.1,
  });

  const watchWin = createAmeWarmWindowRow(palette, 3.2, 2, { winW: 1.05, winH: 0.82, seed: 44 });
  watchWin.position.set(1.4, 15.7, 0.82);
  crown.add(watchWin);

  const watchRoof = createBeveledAmeBlockMesh(4.4, 0.28, 4.2, palette.corrugatedZinc, palette);
  watchRoof.position.set(1.4, 17.3, -1.1);
  crown.add(watchRoof);

  const roofTank = createAmeRooftopWaterTank(palette, {
    radius: 0.85,
    tankH: 1.55,
    legH: 0.8,
  });
  roofTank.position.set(-2.1, 13.15, -1.5);
  crown.add(roofTank);

  const roofHut = createAmeRooftopAccessHut(palette, 1.9, 1.9, 1.7);
  roofHut.position.set(-1.9, 13.15, 1.7);
  crown.add(roofHut);

  const spire = createAmeLightningSpire(palette, 3.8, 0.26);
  spire.group.position.set(1.4, 17.4, -1.1);
  crown.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  root.add(crown);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_42: TALL NARROW PIPE-WRAPPED TENEMENT TOWER (1x1, ~18.5m)
// Ultra-vertical concrete apartment shaft wrapped in a massive 4-pipe
// exterior organ stack, cantilevered balconies, warm recessed windows & antennas.
// =====================================================================
export function buildNarrowPipeTenementTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_42_Narrow_Pipe_Tenement_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.5, 0.72, 5.5, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.36;
  lower.add(plinth);

  const mainShaft = createBeveledAmeBlockMesh(3.85, 13.8, 3.85, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  mainShaft.position.y = 7.6;
  lower.add(mainShaft);
  addVerticalFacadeRibs(lower, palette, 3.85, 13.85, 3.85, 7.6, 2, 0.18);
  addAmeChamferedCornerArmor(lower, palette, 3.85, 3.85, 0.72, 13.6, {
    pilasterW: 0.3,
    collarCount: 4,
  });
  addAmeCorbelledEaveBand(lower, palette, 3.85, 3.85, 14.35, 0.38, {
    slabH: 0.36,
    bracesPerFace: 2,
  });

  // Recessed warm windows across 4 stories on front & back
  for (const [wy, sd] of [
    [3.3, 1],
    [6.3, 2],
    [9.4, 3],
    [12.4, 4],
  ] as const) {
    const fRow = createAmeWarmWindowRow(palette, 3.1, 2, { winW: 0.92, winH: 0.84, seed: sd });
    fRow.position.set(0, wy, 1.94);
    lower.add(fRow);

    const bRow = createAmeWarmWindowRow(palette, 3.1, 2, { winW: 0.92, winH: 0.84, seed: sd + 5 });
    bRow.rotation.y = Math.PI;
    bRow.position.set(0, wy, -1.94);
    lower.add(bRow);
  }

  // Stacked cantilevered steel balconies on front & left flanks
  for (const by of [5.1, 8.2, 11.3]) {
    const bal = createAmeCatwalkBalcony(palette, 3.3, 0.95);
    bal.position.set(0, by, 2.25);
    lower.add(bal);
  }
  const sideBal = createAmeCatwalkBalcony(palette, 2.8, 0.9);
  sideBal.rotation.y = -Math.PI / 2;
  sideBal.position.set(-2.22, 7.2, 0);
  lower.add(sideBal);

  // Massive full-height 4-pipe verdigris/steel organ bundle climbing the right flank
  const rightPipes = createAmePipeBundle(palette, {
    count: 4,
    bottomY: 0.72,
    topY: 14.3,
    radius: 0.18,
    spacing: 0.44,
    staggerTop: true,
    useVerdigris: true,
  });
  rightPipes.rotation.y = Math.PI / 2;
  rightPipes.position.set(2.14, 0, 0);
  lower.add(rightPipes);

  const plaque = createAmeKanjiPlaque(palette, 1.15);
  plaque.rotation.y = -Math.PI / 2;
  plaque.position.set(-1.98, 11.2, 0);
  lower.add(plaque);
  root.add(lower);

  // Crown: Sloped zinc eaves, curved giant rooftop exhaust elbow, access hut & dense antennas
  const crown = trackLayer(explodeLayers, new THREE.Group(), 2.4);
  const eaves = createAmePitchedRoofCap(palette, 4.25, 1.25, 4.25, {
    ridgeSkew: 0.42,
    mat: palette.corrugatedZinc,
  });
  eaves.position.y = 14.45;
  crown.add(eaves);

  const roofBox = createBeveledAmeBlockMesh(2.2, 1.4, 2.2, palette.rivetedSteel, palette);
  roofBox.position.set(-0.3, 15.65, -0.2);
  crown.add(roofBox);

  // Curved oversized exhaust elbow looping out of the rooftop penthouse
  const roofElbow = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(0.4, 16.05, 0),
      new THREE.Vector3(1.55, 16.05, 0),
      new THREE.Vector3(1.55, 14.55, 0),
    ],
    0.26,
    { mat: palette.pipeCopperRust, flangeCount: 4 },
  );
  crown.add(roofElbow);

  const mainSpire = createAmeLightningSpire(palette, 3.55, 0.22);
  mainSpire.group.position.set(-0.4, 16.3, -0.3);
  crown.add(mainSpire.group);
  animatedBeacons.push(mainSpire.beaconMesh);

  // Secondary communications antenna mast
  const auxMast = createAmeLightningSpire(palette, 2.6, 0.14);
  auxMast.group.position.set(0.45, 16.3, 0.45);
  crown.add(auxMast.group);
  root.add(crown);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_43: EXTERNAL STAIRCASE TENEMENT & SHOP BLOCK (2x1, ~14.8m)
// Multi-level residential block with rust-red corrugated awnings & roofs,
// prominent exterior steel staircase climbing the facade & warm windows.
// =====================================================================
export function buildExternalStairTenementBlock(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_43_External_Stair_Tenement_Block';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.72, 5.5, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.36;
  lower.add(plinth);

  const groundBlock = createBeveledAmeBlockMesh(9.4, 3.9, 4.1, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  groundBlock.position.set(-0.4, 2.65, -0.2);
  lower.add(groundBlock);
  addAmeChamferedCornerArmor(lower, palette, 9.4, 4.1, 0.72, 3.85, {
    pilasterW: 0.32,
    collarCount: 1,
    centerX: -0.4,
    centerZ: -0.2,
  });

  // Warm lit ground-floor shopfront windows + door under rust-red corrugated awning
  const shopRow = createAmeWarmWindowRow(palette, 6.4, 3, {
    winW: 1.45,
    winH: 1.55,
    litPattern: [true, true, true],
  });
  shopRow.position.set(-1.3, 2.25, 1.88);
  lower.add(shopRow);

  const rustAwning = createAmeCorrugatedAwning(palette, 6.2, 1.35, 0.28, palette.rustCorrugated);
  rustAwning.position.set(-1.7, 3.65, 2.45);
  lower.add(rustAwning);

  // Prominent external steel staircase climbing up the right-front exterior to level 2!
  const extStair = createAmeExternalStaircase(palette, {
    riseH: 3.9,
    runLen: 3.4,
    width: 1.15,
    withTopLanding: true,
  });
  extStair.position.set(0.65, 0.72, 2.15);
  lower.add(extStair);
  root.add(lower);

  // Upper residential stories with balcony, rust-red pitched roof & vertical pipe bundle
  const upper = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  const upperBlock = createBeveledAmeBlockMesh(9.2, 5.4, 4.0, palette.slateLight, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  upperBlock.position.set(-0.4, 7.25, -0.2);
  upper.add(upperBlock);
  addVerticalFacadeRibs(upper, palette, 9.2, 5.45, 4.0, 7.25, 4, 0.18);
  addAmeChamferedCornerArmor(upper, palette, 9.2, 4.0, 4.55, 5.3, {
    pilasterW: 0.3,
    collarCount: 2,
    centerX: -0.4,
    centerZ: -0.2,
  });
  addAmeCorbelledEaveBand(upper, palette, 9.2, 4.0, 9.82, 0.34, {
    slabH: 0.34,
    bracesPerFace: 3,
    centerX: -0.4,
    centerZ: -0.2,
  });

  const upperCat = createAmeCatwalkBalcony(palette, 7.4, 1.05);
  upperCat.position.set(-1.1, 4.72, 2.25);
  upper.add(upperCat);

  for (const [wy, sd] of [
    [6.1, 11],
    [8.6, 17],
  ] as const) {
    const fRow = createAmeWarmWindowRow(palette, 7.4, 4, { winW: 1.05, winH: 0.9, seed: sd });
    fRow.position.set(-0.4, wy, 1.82);
    upper.add(fRow);
    const bRow = createAmeWarmWindowRow(palette, 7.4, 4, { winW: 1.05, winH: 0.9, seed: sd + 3 });
    bRow.rotation.y = Math.PI;
    bRow.position.set(-0.4, wy, -2.22);
    upper.add(bRow);
  }

  // Heavy left-flank elbowed vertical pipe stack
  const leftPipes = createAmePipeBundle(palette, {
    count: 3,
    bottomY: 0.72,
    topY: 9.8,
    radius: 0.19,
    spacing: 0.48,
    useVerdigris: true,
  });
  leftPipes.rotation.y = -Math.PI / 2;
  leftPipes.position.set(-5.2, 0, -0.2);
  upper.add(leftPipes);

  // Weathered vertical kanji plaque mounted on upper wall
  const plaque = createAmeKanjiPlaque(palette, 1.35);
  plaque.position.set(2.3, 7.3, 1.9);
  upper.add(plaque);

  // Rust-red pitched roof eaves + rooftop access penthouse, elevated water tank & antenna
  const pitchedRoof = createAmePitchedRoofCap(palette, 9.5, 1.55, 4.5, {
    ridgeSkew: 0.5,
    mat: palette.rustCorrugated,
  });
  pitchedRoof.position.set(-0.4, 9.9, -0.2);
  upper.add(pitchedRoof);

  const roofTank = createAmeRooftopWaterTank(palette, {
    radius: 0.82,
    tankH: 1.55,
    legH: 0.85,
  });
  roofTank.position.set(-2.5, 10.65, -0.2);
  upper.add(roofTank);

  const roofHut = createAmeRooftopAccessHut(palette, 2.0, 1.85, 1.65);
  roofHut.position.set(1.6, 10.65, -0.2);
  upper.add(roofHut);

  const spire = createAmeLightningSpire(palette, 3.2, 0.2);
  spire.group.position.set(1.6, 12.5, -0.2);
  upper.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_44: INDUSTRIAL WATER-PROCESSING FACTORY (2x1, ~15.4m)
// Stepped concrete factory with sloped blue-grey zinc roof, massive
// exterior vertical pressure vessel, giant elbowed pipes & rooftop tank.
// =====================================================================
export function buildWaterProcessingFactory(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_44_Water_Processing_Factory';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.72, 5.5, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.36;
  lower.add(plinth);

  // Heavy lower concrete factory hall + shutter cargo bay & blue-grey corrugated awning
  const hall = createBeveledAmeBlockMesh(8.2, 6.8, 4.3, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  hall.position.set(-0.9, 4.1, -0.15);
  lower.add(hall);
  addVerticalFacadeRibs(lower, palette, 8.2, 6.85, 4.3, 4.1, 4, 0.22);
  addAmeChamferedCornerArmor(lower, palette, 8.2, 4.3, 0.72, 6.7, {
    pilasterW: 0.34,
    collarCount: 2,
    centerX: -0.9,
    centerZ: -0.15,
  });
  addAmeCorbelledEaveBand(lower, palette, 8.2, 4.3, 7.38, 0.36, {
    slabH: 0.36,
    bracesPerFace: 3,
    centerX: -0.9,
    centerZ: -0.15,
  });

  // Industrial concrete floor-band cornice
  const band = createBeveledAmeBlockMesh(8.6, 0.32, 4.6, palette.slateDark, palette);
  band.position.set(-0.9, 4.15, -0.15);
  lower.add(band);

  // Warm industrial factory windows
  const row1 = createAmeWarmWindowRow(palette, 6.6, 3, { winW: 1.25, winH: 0.95, seed: 44 });
  row1.position.set(-0.9, 5.75, 2.02);
  lower.add(row1);
  const row2 = createAmeWarmWindowRow(palette, 4.2, 2, { winW: 1.1, winH: 0.9, seed: 45 });
  row2.position.set(0.6, 2.55, 2.02);
  lower.add(row2);

  // Left loading dock shutter door + zinc awning
  const shutter = createBeveledAmeBlockMesh(2.2, 2.6, 0.35, palette.corrugatedDark, palette);
  shutter.position.set(-3.1, 2.05, 1.98);
  lower.add(shutter);
  const dockAwning = createAmeCorrugatedAwning(palette, 3.2, 1.35, 0.25, palette.corrugatedZinc);
  dockAwning.position.set(-3.1, 3.55, 2.55);
  lower.add(dockAwning);

  // Massive exterior cylindrical side pressure vessel + giant 90-degree flanged elbow pipes!
  const sideTankBase = createBeveledAmeBlockMesh(2.2, 1.2, 2.4, palette.slateDark, palette);
  sideTankBase.position.set(4.15, 1.3, -0.15);
  lower.add(sideTankBase);

  const sideVessel = createBeveledAmeDrumMesh(0.92, 0.92, 4.4, palette.rivetedSteel, palette, {
    radialSegs: 20,
    bevel: 0.06,
  });
  sideVessel.position.set(4.15, 4.0, -0.15);
  lower.add(sideVessel);

  const vesselCap = createAmeCondenserDome(palette, 0.9, 0.55, palette.steelTrim);
  vesselCap.position.set(4.15, 6.18, -0.15);
  lower.add(vesselCap);

  // Giant flanged elbow pipes feeding the pressure vessel from top and bottom
  const topPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(2.8, 7.6, -0.15),
      new THREE.Vector3(4.15, 7.6, -0.15),
      new THREE.Vector3(4.15, 6.45, -0.15),
    ],
    0.34,
    { mat: palette.pipeVerdigris, flangeCount: 4 },
  );
  lower.add(topPipe);

  const botPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(2.8, 2.3, 1.15),
      new THREE.Vector3(4.35, 2.3, 1.15),
      new THREE.Vector3(4.35, 3.55, 0.45),
    ],
    0.32,
    { mat: palette.pipeMetal, flangeCount: 4 },
  );
  lower.add(botPipe);
  root.add(lower);

  // Upper stepped factory deck, sloped zinc roof skirt, elevated water tank & chimney
  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.0);
  const zincRoof = createAmePitchedRoofCap(palette, 8.6, 1.4, 4.7, {
    ridgeSkew: 0.5,
    mat: palette.corrugatedZinc,
  });
  zincRoof.position.set(-0.9, 7.45, -0.15);
  upper.add(zincRoof);

  const upperDeck = createBeveledAmeBlockMesh(5.6, 2.4, 3.3, palette.slateConcrete, palette);
  upperDeck.position.set(-0.7, 9.3, -0.15);
  upper.add(upperDeck);
  addAmeChamferedCornerArmor(upper, palette, 5.6, 3.3, 8.1, 2.35, {
    pilasterW: 0.28,
    collarCount: 1,
    centerX: -0.7,
    centerZ: -0.15,
  });

  const tank = createAmeRooftopWaterTank(palette, {
    radius: 0.92,
    tankH: 1.75,
    legH: 0.88,
    mat: palette.pipeVerdigris,
  });
  tank.position.set(0.65, 10.48, -0.15);
  upper.add(tank);

  const chimney = createAmeIndustrialChimney(palette, {
    height: 4.1,
    baseR: 0.46,
    topR: 0.32,
    mat: palette.pipeCopperRust,
    withSteam: true,
    seed: 44,
  });
  chimney.position.set(-2.3, 10.48, -0.3);
  upper.add(chimney);

  const spire = createAmeLightningSpire(palette, 3.0, 0.18);
  spire.group.position.set(0.65, 13.1, -0.15);
  upper.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_45: MODULAR PIPE JUNCTIONS, ELBOWS, TANK & DRAIN PACK (1x1, ~6.6m)
// Reusable industrial plumbing infrastructure kit for interconnecting
// city blocks, rooftops, alleys, and drainage channels.
// =====================================================================
export function buildModularPipeJunctionPack(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_45_Modular_Pipe_Junction_Pack';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.3, 0.52, 5.3, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  pad.position.y = 0.26;
  base.add(pad);

  // Recessed rainwater drainage channel with steel outlet grate along front edge
  const drainTrough = createBeveledAmeBlockMesh(4.6, 0.24, 0.92, palette.canalWater, palette, {
    noEdges: true,
  });
  drainTrough.position.set(0, 0.46, 1.85);
  base.add(drainTrough);

  const drainGrate = createBeveledAmeBlockMesh(4.5, 0.08, 0.84, palette.steelGrate, palette, {
    noEdges: true,
  });
  drainGrate.position.set(0, 0.56, 1.85);
  base.add(drainGrate);

  // Giant vertical 4-pipe manifold frame + chamfered corner armor pilasters
  const pipeFrame = createBeveledAmeBlockMesh(4.4, 5.6, 0.52, palette.slateDark, palette);
  pipeFrame.position.set(0, 3.3, -1.65);
  base.add(pipeFrame);
  addAmeChamferedCornerArmor(base, palette, 4.4, 0.52, 0.52, 5.55, {
    pilasterW: 0.24,
    collarCount: 2,
    centerX: 0,
    centerZ: -1.65,
  });

  const bundle = createAmePipeBundle(palette, {
    count: 4,
    bottomY: 0.52,
    topY: 6.45,
    radius: 0.26,
    spacing: 0.72,
    staggerTop: true,
    useVerdigris: true,
  });
  bundle.position.set(0, 0, -1.18);
  base.add(bundle);

  // Inter-building horizontal pipe-bridge header spanning left-to-right with heavy bolted wall-docking flange collars
  const bridgeHeader = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-2.55, 4.65, -1.18),
      new THREE.Vector3(0, 4.65, -1.18),
      new THREE.Vector3(2.55, 4.65, -1.18),
    ],
    0.28,
    { mat: palette.pipeMetal, flangeCount: 5 },
  );
  base.add(bridgeHeader);

  for (const sx of [-1, 1]) {
    const wallDockPlate = createBeveledAmeBlockMesh(0.24, 1.15, 1.15, palette.steelTrim, palette);
    wallDockPlate.position.set(sx * 2.52, 4.65, -1.18);
    base.add(wallDockPlate);

    const dockCollar = createBeveledAmeDrumMesh(0.42, 0.42, 0.28, palette.rivetedSteel, palette, {
      radialSegs: 16,
    });
    dockCollar.rotation.z = Math.PI / 2;
    dockCollar.position.set(sx * 2.42, 4.65, -1.18);
    base.add(dockCollar);
  }

  // Crimson pressure-isolation handwheel valve on the inter-building header
  const headerValve = makeAmeMesh(
    new THREE.TorusGeometry(0.3, 0.06, 8, 16),
    palette.akatsukiCrimson,
    palette,
    { noEdges: true },
  );
  headerValve.position.set(-0.75, 4.65, -0.82);
  base.add(headerValve);

  // Large 90-degree elbow & U-bend pipe junctions connected solidly on the deck
  const elbowPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.85, 0.52, 0.85),
      new THREE.Vector3(-1.85, 2.55, 0.85),
      new THREE.Vector3(-0.35, 2.55, 0.85),
      new THREE.Vector3(-0.35, 0.52, 0.85),
    ],
    0.28,
    { mat: palette.pipeCopperRust, flangeCount: 5 },
  );
  base.add(elbowPipe);

  // Vertical riveted pressure vessel tank with valve wheel & ladder
  const pressureTank = createAmeRooftopWaterTank(palette, {
    radius: 0.88,
    tankH: 2.15,
    legH: 0.82,
    mat: palette.rivetedSteel,
  });
  pressureTank.position.set(1.35, 0.52, 0.25);
  base.add(pressureTank);

  // Horizontal connecting crossover pipe linking pressure tank to vertical bundle
  const crossPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(1.35, 2.4, 0.25),
      new THREE.Vector3(1.35, 2.4, -1.18),
    ],
    0.22,
    { mat: palette.pipeMetal, flangeCount: 3 },
  );
  base.add(crossPipe);

  // Water discharge spout pouring into front drain channel
  const outlet = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.85, 1.5, 0.85),
      new THREE.Vector3(-1.85, 1.5, 1.85),
      new THREE.Vector3(-1.85, 0.62, 1.85),
    ],
    0.16,
    { mat: palette.pipeVerdigris, flangeCount: 3 },
  );
  base.add(outlet);

  root.add(base);
  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// =====================================================================
// AME_46: EXTERNAL STAIRCASE, CATWALK PLATFORM & POLE PACK (2x1, ~6.2m)
// Reusable industrial metal walkway platform, external steel stairs,
// building-docking threshold portal, drainage pipe & utility pole.
// =====================================================================
export function buildExternalStairCatwalkPack(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_46_External_Stair_Catwalk_Pack';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(11.2, 0.52, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  pad.position.y = 0.26;
  base.add(pad);

  // Elevated grated steel walkway platform supported on 4 riveted industrial columns + diagonal knee-braces
  const platY = 3.55;
  const platW = 5.4;
  const platD = 3.4;
  for (const sx of [-2.35, 2.35]) {
    for (const sz of [-1.45, 1.45]) {
      const col = createAmeIndustrialColumn(palette, platY - 0.3, 0.26, 0.26);
      col.position.set(2.35 + sx, 0.5 + (platY - 0.3) * 0.5, sz);
      base.add(col);

      const brace = createBeveledAmeBlockMesh(0.75, 0.16, 0.18, palette.steelTrim, palette, {
        noEdges: true,
      });
      brace.position.set(2.35 + sx - Math.sign(sx) * 0.32, platY - 0.32, sz);
      brace.rotation.z = Math.sign(sx) * 0.62;
      base.add(brace);
    }
  }
  const catDeck = createAmeCatwalkBalcony(palette, platW, platD);
  catDeck.position.set(2.35, platY, 0);
  base.add(catDeck);

  // Building-docking threshold bulkhead portal & corrugated rain hood at right end of catwalk (x = 4.95)
  const dockFrame = createBeveledAmeBlockMesh(0.38, 2.25, 2.15, palette.rivetedSteel, palette);
  dockFrame.position.set(4.95, platY + 1.12, 0);
  base.add(dockFrame);
  const dockDoorRecess = createBeveledAmeBlockMesh(0.24, 1.85, 1.35, palette.slateDark, palette);
  dockDoorRecess.position.set(4.86, platY + 1.0, 0);
  base.add(dockDoorRecess);
  const dockHood = createAmeCorrugatedAwning(palette, 0.95, 2.45, 0.18, palette.corrugatedZinc);
  dockHood.rotation.y = -Math.PI / 2;
  dockHood.position.set(4.65, platY + 2.32, 0);
  base.add(dockHood);

  // External steel staircase climbing right up to the metal platform
  const stair = createAmeExternalStaircase(palette, {
    riseH: platY - 0.45,
    runLen: 4.1,
    width: 1.45,
    withTopLanding: true,
  });
  stair.position.set(-4.65, 0.5, 0);
  base.add(stair);

  // Underslung horizontal pipe run with bolted wall-docking flange collar + utility crates beneath platform
  const underPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-4.4, 2.45, -1.55),
      new THREE.Vector3(0.5, 2.45, -1.55),
      new THREE.Vector3(5.15, 2.45, -1.55),
      new THREE.Vector3(4.65, 0.52, -1.55),
    ],
    0.22,
    { mat: palette.pipeVerdigris, flangeCount: 5 },
  );
  base.add(underPipe);

  const pipeDockPlate = createBeveledAmeBlockMesh(0.22, 0.78, 0.78, palette.steelTrim, palette);
  pipeDockPlate.position.set(5.12, 2.45, -1.55);
  base.add(pipeDockPlate);

  const crateA = createAmeCargoCrate(palette, 1.15, 0.95, 1.0);
  crateA.position.set(2.1, 0.52, 0.35);
  base.add(crateA);

  const crateB = createAmeCargoCrate(palette, 0.95, 0.85, 0.9, palette.pipeCopperRust);
  crateB.position.set(3.4, 0.52, -0.35);
  base.add(crateB);

  // Tall steel electrical pole with cross-arms, sagging cables & amber storm lamp
  const pole = createAmeIndustrialColumn(palette, 5.7, 0.24, 0.24, palette.steelTrim);
  pole.position.set(-4.7, 3.3, -1.6);
  base.add(pole);

  for (const cy of [5.1, 5.75]) {
    const cross = createBeveledAmeBlockMesh(1.45, 0.1, 0.1, palette.slateDark, palette, {
      noEdges: true,
    });
    cross.position.set(-4.7, cy, -1.6);
    base.add(cross);
  }

  const lamp = createAmeStormLantern(palette, { radius: 0.16, height: 0.34 });
  lamp.group.position.set(-4.7, 6.2, -1.6);
  base.add(lamp.group);
  animatedBeacons.push(lamp.glowMesh);

  base.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-4.7, 5.65, -1.6),
      new THREE.Vector3(4.65, platY + 0.95, -1.5),
      0.95,
      2,
    ),
  );

  for (const bx of [-4.8, 4.8]) {
    const b = createAmeBollard(palette, 0.95, 0.11);
    b.position.set(bx, 0.52, 2.05);
    base.add(b);
  }

  root.add(base);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_47: ROOFTOP WATER TANK, CHIMNEY, FANS & ACCESS HUT PACK (1x1, ~7.2m)
// Reusable rooftop infrastructure kit with elevated cylindrical water
// reservoir, rooftop-to-rooftop gangway bridge, steel access door hut,
// exhaust fans, chimney & antennas.
// =====================================================================
export function buildRooftopWaterTankMachineryPack(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_47_Rooftop_Water_Tank_Machinery_Pack';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const deck = createBeveledAmeBlockMesh(5.3, 0.55, 5.3, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  deck.position.y = 0.28;
  base.add(deck);

  // Low rooftop concrete parapet rails on two edges
  for (const sz of [-2.45, 2.45]) {
    const curb = createBeveledAmeBlockMesh(5.1, 0.35, 0.24, palette.slateDark, palette);
    curb.position.set(0, 0.65, sz);
    base.add(curb);
  }

  // Rooftop-to-rooftop cantilevered steel gangway plank bridge on left deck edge
  const gangway = createAmeCatwalkBalcony(palette, 1.55, 1.45);
  gangway.position.set(-2.25, 0.62, 0.05);
  base.add(gangway);

  // Elevated riveted steel water reservoir on 4 angled legs + ladder
  const waterTank = createAmeRooftopWaterTank(palette, {
    radius: 1.05,
    tankH: 2.05,
    legH: 1.05,
    mat: palette.pipeVerdigris,
  });
  waterTank.position.set(-1.15, 0.55, -0.95);
  base.add(waterTank);

  // Inter-rooftop flanged crossover pipe linking reservoir tank to edge docking collar
  const roofCrossPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.15, 1.85, -0.95),
      new THREE.Vector3(-2.55, 1.85, -0.95),
      new THREE.Vector3(-2.55, 0.72, -0.95),
    ],
    0.2,
    { mat: palette.pipeMetal, flangeCount: 4 },
  );
  base.add(roofCrossPipe);
  const edgeFlange = createBeveledAmeBlockMesh(0.22, 0.72, 0.72, palette.steelTrim, palette);
  edgeFlange.position.set(-2.58, 1.85, -0.95);
  base.add(edgeFlange);

  // Rooftop stairwell access penthouse with recessed steel hatch door
  const accessHut = createAmeRooftopAccessHut(palette, 2.0, 2.15, 1.85);
  accessHut.position.set(1.25, 0.55, 0.95);
  base.add(accessHut);

  // Industrial exhaust chimney with steam plume
  const chimney = createAmeIndustrialChimney(palette, {
    height: 4.9,
    baseR: 0.44,
    topR: 0.28,
    mat: palette.pipeCopperRust,
    withSteam: true,
    seed: 47,
  });
  chimney.position.set(1.45, 0.55, -1.35);
  base.add(chimney);

  // Twin spinning industrial ventilation fan units on steel rack
  const fanUnit = createAmeExhaustFanUnit(palette, 1.35, 1.05, 0.85);
  fanUnit.group.position.set(-1.35, 1.08, 1.35);
  base.add(fanUnit.group);
  animatedHooks.push((t: number) => {
    fanUnit.fanRotor.rotation.z = t * 5.2;
  });

  // Satellite dish + lightning radio mast on access hut roof
  const spire = createAmeLightningSpire(palette, 3.6, 0.2);
  spire.group.position.set(1.25, 2.75, 0.95);
  base.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  const dishPost = createAmeIndustrialColumn(palette, 0.95, 0.14, 0.14);
  dishPost.position.set(0.55, 3.15, 0.55);
  base.add(dishPost);
  const dish = createAmeCondenserDome(palette, 0.55, 0.24, palette.corrugatedZinc);
  dish.position.set(0.55, 3.65, 0.55);
  dish.rotation.x = 0.95;
  base.add(dish);

  root.add(base);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// =====================================================================
// AME_48: HIGH-LEVEL ELEVATED TOWER SKYBRIDGE & PIPE SPAN (2x1, ~14.4m)
// High-altitude Amegakure walkway bridge connecting tall towers across
// narrow streets & canals, with heavy wall-docking bulkhead portals,
// chamfered pier armor, and twin giant flanged trunk pipelines.
// =====================================================================
export function buildElevatedTowerSkybridge(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_48_Elevated_Tower_Skybridge';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  // Twin heavy concrete & riveted-steel end piers with chamfered corner armor grounding the skybridge
  for (const sx of [-1, 1]) {
    const footing = createBeveledAmeBlockMesh(2.6, 0.8, 5.2, palette.wetCobble, palette);
    footing.position.set(sx * 4.5, 0.4, 0);
    base.add(footing);

    const pier = createBeveledAmeBlockMesh(2.1, 10.6, 4.4, palette.slateConcrete, palette, {
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    pier.position.set(sx * 4.5, 5.9, 0);
    base.add(pier);

    addAmeChamferedCornerArmor(base, palette, 2.1, 4.4, 0.8, 10.35, {
      pilasterW: 0.26,
      collarCount: 3,
      centerX: sx * 4.5,
      centerZ: 0,
    });

    // Massive vertical pipe bundle rising along the outer side of each pier
    const pBundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.75,
      topY: 11.4,
      radius: 0.22,
      spacing: 0.52,
      useVerdigris: sx > 0,
    });
    pBundle.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    pBundle.position.set(sx * 5.65, 0, 0);
    base.add(pBundle);

    // Hanging crimson banner mounted on steel bracket bar on front face of each pier
    const bBar = createBeveledAmeBlockMesh(1.25, 0.16, 0.36, palette.steelTrim, palette, {
      noEdges: true,
    });
    bBar.position.set(sx * 4.5, 7.82, 2.24);
    base.add(bBar);

    const banner = makeAmeMesh(new THREE.PlaneGeometry(1.05, 3.2), palette.rainBanner, palette, {
      noEdges: true,
    });
    banner.position.set(sx * 4.5, 6.2, 2.26);
    base.add(banner);
  }
  root.add(base);

  // High-altitude steel girder bridge deck + wall-docking bulkhead portals + safety railings
  const bridge = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const deckY = 10.6;
  const girder = createBeveledAmeBlockMesh(11.4, 0.85, 3.8, palette.rivetedSteel, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  girder.position.y = deckY;
  bridge.add(girder);

  const walkway = createAmeCatwalkBalcony(palette, 11.0, 3.4);
  walkway.position.y = deckY + 0.44;
  bridge.add(walkway);

  // Diagonal under-deck steel gusset struts & armored wall-docking bulkhead portal frames at both ends
  for (const sx of [-1, 1]) {
    for (const sz of [-1.45, 1.45]) {
      const kneeBrace = createBeveledAmeBlockMesh(1.95, 0.26, 0.28, palette.steelTrim, palette);
      kneeBrace.position.set(sx * 3.05, deckY - 0.85, sz);
      kneeBrace.rotation.z = sx * 0.58;
      bridge.add(kneeBrace);
    }

    const bulkheadFrame = createBeveledAmeBlockMesh(0.45, 2.65, 3.35, palette.rivetedSteel, palette);
    bulkheadFrame.position.set(sx * 5.48, deckY + 1.65, 0);
    bridge.add(bulkheadFrame);

    const portalVoid = createBeveledAmeBlockMesh(0.52, 2.05, 1.85, palette.portalVoid, palette, {
      noEdges: true,
    });
    portalVoid.position.set(sx * 5.48, deckY + 1.45, 0);
    bridge.add(portalVoid);

    const portalHood = createBeveledAmeBlockMesh(0.85, 0.24, 3.55, palette.steelTrim, palette);
    portalHood.position.set(sx * 5.38, deckY + 3.05, 0);
    bridge.add(portalHood);
  }

  // Back side railing & overhead steel portal arches supporting sagging utility cables
  for (const sx of [-3.6, 0, 3.6]) {
    for (const sz of [-1.55, 1.55]) {
      const post = createAmeIndustrialColumn(palette, 2.9, 0.2, 0.2);
      post.position.set(sx, deckY + 1.9, sz);
      bridge.add(post);
    }
    const cross = createBeveledAmeBlockMesh(0.24, 0.24, 3.4, palette.steelTrim, palette);
    cross.position.set(sx, deckY + 3.25, 0);
    bridge.add(cross);
  }

  // Twin giant flanged horizontal trunk pipelines slung underneath the skybridge + wall-docking collars
  for (const [pz, mat] of [
    [-1.15, palette.pipeVerdigris],
    [1.15, palette.pipeCopperRust],
  ] as const) {
    const trunk = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(-5.65, deckY - 0.92, pz),
        new THREE.Vector3(0, deckY - 0.92, pz),
        new THREE.Vector3(5.65, deckY - 0.92, pz),
      ],
      0.36,
      { mat, flangeCount: 5, bracketDir: new THREE.Vector3(0, 1, 0), bracketLength: 0.75 },
    );
    bridge.add(trunk);

    for (const sx of [-1, 1]) {
      const wallCollar = createBeveledAmeDrumMesh(0.52, 0.52, 0.32, palette.steelTrim, palette, {
        radialSegs: 16,
      });
      wallCollar.rotation.z = Math.PI / 2;
      wallCollar.position.set(sx * 5.55, deckY - 0.92, pz);
      bridge.add(wallCollar);
    }
  }

  // Sagging overhead power cables & dual storm beacons atop end piers
  bridge.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-3.6, deckY + 3.25, 1.35),
      new THREE.Vector3(3.6, deckY + 3.25, 1.35),
      0.85,
      3,
    ),
  );
  bridge.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-3.6, deckY + 3.25, -1.35),
      new THREE.Vector3(3.6, deckY + 3.25, -1.35),
      0.95,
      2,
    ),
  );

  for (const sx of [-4.5, 4.5]) {
    const lampPost = createAmeIndustrialColumn(palette, 2.45, 0.18, 0.18);
    lampPost.position.set(sx, deckY + 1.4, 1.65);
    bridge.add(lampPost);

    const lamp = createAmeStormLantern(palette, { radius: 0.18, height: 0.36 });
    lamp.group.position.set(sx, deckY + 2.62, 1.65);
    bridge.add(lamp.group);
    animatedBeacons.push(lamp.glowMesh);
  }

  root.add(bridge);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}
