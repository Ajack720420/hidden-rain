import * as THREE from 'three';
import { AmeMaterialPalette } from './ameMaterials';
import {
  addAmeChamferedCornerArmor,
  addAmeCorbelledEaveBand,
  addVerticalFacadeRibs,
  createAmeBollard,
  createAmeCableReel,
  createAmeCargoCrate,
  createAmeCatwalkBalcony,
  createAmeCorrugatedAwning,
  createAmeCrestMedallion,
  createAmeExhaustFanUnit,
  createAmeGargoyleFaceBalcony,
  createAmeIndustrialColumn,
  createAmeIndustrialPipeRun,
  createAmeKanjiPlaque,
  createAmeLightningSpire,
  createAmeNeonBillboardBox,
  createAmePitchedRoofCap,
  createAmePipeBundle,
  createAmeSteamCluster,
  createAmeStormLantern,
  createAmeUtilityCables,
  createBeveledAmeBlockMesh,
  createBeveledAmeDrumMesh,
  makeAmeMesh,
} from './ameGeometryHelpers';
import { AnimatedGateEntry, BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';

function trackLayer(
  explodeLayers: ExplodeLayerEntry[],
  obj: THREE.Object3D,
  lift: number,
): THREE.Object3D {
  explodeLayers.push({ obj, baseY: obj.position.y, lift });
  return obj;
}

/**
 * Faceted folded origami paper-petal / paper-wing mesh for Konan's Paper-Shrine Spire.
 */
function createOrigamiPetalMesh(
  palette: AmeMaterialPalette,
  width: number,
  length: number,
  thickness = 0.08,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(width * 0.5, length * 0.38);
  shape.lineTo(width * 0.24, length * 0.78);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.24, length * 0.78);
  shape.lineTo(-width * 0.5, length * 0.38);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.computeVertexNormals();
  return makeAmeMesh(geo, palette.origamiPaper, palette, {
    subtleEdges: true,
    edgeAngle: 35,
  });
}

// =====================================================================
// 1. KONAN'S ORIGAMI PAPER-SHRINE SPIRE (2x2 = 12m x 12m, H ~27.5m)
// =====================================================================

export function buildKonanPaperShrineTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_59_Konan_Paper_Shrine_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Octagonal rainwater sanctuary basin plinth with recessed reflection moat & 4 stone steps
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeDrumMesh(5.35, 5.55, 1.35, palette.wetCobble, palette, {
    radialSegs: 8,
    bevel: 0.08,
  });
  plinth.position.y = 0.675;
  plinth.rotation.y = Math.PI / 8;
  baseLayer.add(plinth);

  const reflectionPool = makeAmeMesh(
    new THREE.CylinderGeometry(4.65, 4.65, 0.14, 8),
    palette.canalWater,
    palette,
    { noEdges: true },
  );
  reflectionPool.position.y = 1.34;
  reflectionPool.rotation.y = Math.PI / 8;
  baseLayer.add(reflectionPool);

  const innerDais = createBeveledAmeDrumMesh(3.45, 3.72, 1.0, palette.slateConcrete, palette, {
    radialSegs: 8,
    bevel: 0.06,
  });
  innerDais.position.y = 1.82;
  innerDais.rotation.y = Math.PI / 8;
  baseLayer.add(innerDais);

  // Four cardinal stepped stone shrine causeways bridging the rain basin
  for (let i = 0; i < 4; i++) {
    const cg = new THREE.Group();
    cg.rotation.y = (i * Math.PI) / 2;
    const bridge = createBeveledAmeBlockMesh(2.2, 0.56, 2.35, palette.slateLight, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.025,
    });
    bridge.position.set(0, 1.56, 4.05);
    cg.add(bridge);

    for (const sx of [-0.96, 0.96]) {
      const post = createAmeIndustrialColumn(palette, 1.35, 0.2, 0.2, palette.slateDark);
      post.position.set(sx, 2.32, 4.95);
      cg.add(post);

      const lantern = createAmeStormLantern(palette, {
        radius: 0.14,
        height: 0.28,
        glowMat: palette.amberGlow,
      });
      lantern.group.position.set(sx, 3.16, 4.95);
      cg.add(lantern.group);
      animatedBeacons.push(lantern.glowMesh);
    }
    baseLayer.add(cg);
  }
  root.add(baseLayer);

  // 2. Slender Fluted Octagonal Sanctuary Shaft with Gothic Shrine Arches & Climbing Rain Runnels
  const midLayer = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const lowerShaft = createBeveledAmeDrumMesh(2.85, 3.25, 11.4, palette.slateConcrete, palette, {
    radialSegs: 8,
    bevel: 0.07,
  });
  lowerShaft.position.y = 7.9;
  lowerShaft.rotation.y = Math.PI / 8;
  midLayer.add(lowerShaft);

  // 8 vertical steel buttress ribs + alternating verdigris rainwater downspouts
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.y = ang;

    const rib = createBeveledAmeBlockMesh(0.32, 11.5, 0.46, palette.rivetedSteel, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
    });
    rib.position.set(0, 7.9, 3.05);
    holder.add(rib);

    if (i % 2 === 0) {
      // Gothic sanctuary portal / tall warm-lit shrine lancet window
      const frame = createBeveledAmeBlockMesh(1.75, 4.6, 0.48, palette.slateDark, palette, {
        cornerRadius: 0.06,
        bevelSize: 0.03,
      });
      frame.position.set(0, 4.8, 2.86);
      holder.add(frame);

      const archVoid = createBeveledAmeBlockMesh(
        1.25,
        3.6,
        0.34,
        i === 0 ? palette.portalVoid : palette.warmWindowGlow,
        palette,
        { cornerRadius: 0.08, bevelSize: 0.02, noEdges: true },
      );
      archVoid.position.set(0, 4.6, 3.0);
      holder.add(archVoid);

      // Hanging crimson-cloud sanctuary banner above each cardinal arch
      const banner = makeAmeMesh(
        new THREE.PlaneGeometry(0.95, 2.95),
        palette.rainBanner,
        palette,
        { noEdges: true },
      );
      banner.position.set(0, 10.6, 3.12);
      holder.add(banner);
    } else {
      // Paired slender verdigris rainwater runnel pipes hugging diagonal faces
      const pipeRun = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(0, 2.2, 3.16),
          new THREE.Vector3(0, 7.8, 3.12),
          new THREE.Vector3(0, 13.6, 2.92),
          new THREE.Vector3(0, 14.2, 2.55),
        ],
        0.16,
        { mat: palette.pipeVerdigris, flangeCount: 5 },
      );
      holder.add(pipeRun);
    }
    midLayer.add(holder);
  }

  // Cantilevered octagonal observation gallery deck & steel safety balustrade
  const galleryDeck = createBeveledAmeDrumMesh(4.1, 3.55, 0.56, palette.rivetedSteel, palette, {
    radialSegs: 8,
    bevel: 0.05,
  });
  galleryDeck.position.y = 13.85;
  galleryDeck.rotation.y = Math.PI / 8;
  midLayer.add(galleryDeck);

  const railRing = makeAmeMesh(
    new THREE.TorusGeometry(3.85, 0.065, 8, 8),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  railRing.rotation.x = Math.PI / 2;
  railRing.rotation.z = Math.PI / 8;
  railRing.position.y = 14.95;
  midLayer.add(railRing);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const post = createBeveledAmeBlockMesh(0.11, 0.96, 0.11, palette.steelTrim, palette, {
      noEdges: true,
    });
    post.position.set(Math.cos(a) * 3.82, 14.52, Math.sin(a) * 3.82);
    midLayer.add(post);
  }
  root.add(midLayer);

  // 3. Upper Sanctuary Belfry + Monumental Blooming Origami Paper-Lily Crown & Orbiting Paper Wings
  const crownLayer = trackLayer(explodeLayers, new THREE.Group(), 4.4);
  const upperDrum = createBeveledAmeDrumMesh(1.95, 2.55, 5.4, palette.rivetedSteel, palette, {
    radialSegs: 8,
    bevel: 0.06,
  });
  upperDrum.position.y = 16.7;
  upperDrum.rotation.y = Math.PI / 8;
  crownLayer.add(upperDrum);

  // Warm sanctuary window lantern slits on upper drum
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const slit = createBeveledAmeBlockMesh(0.48, 2.6, 0.18, palette.warmWindowGlow, palette, {
      noEdges: true,
    });
    slit.position.set(Math.sin(a) * 2.24, 16.8, Math.cos(a) * 2.24);
    slit.rotation.y = a;
    crownLayer.add(slit);
  }

  // Sculpted 3-tier blooming Origami Paper-Lily Crown (16 folded crisp white petals + crimson core!)
  const lilyCenterY = 19.35;
  const petalTiers = [
    { count: 8, width: 1.45, length: 4.35, tilt: 0.72, radius: 1.85, yOff: 0, phase: 0 },
    { count: 8, width: 1.15, length: 4.85, tilt: 0.42, radius: 1.35, yOff: 0.45, phase: Math.PI / 8 },
    { count: 6, width: 0.85, length: 4.2, tilt: 0.18, radius: 0.75, yOff: 0.9, phase: 0 },
  ];
  for (const tier of petalTiers) {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2 + tier.phase;
      const pivot = new THREE.Group();
      pivot.position.set(Math.sin(a) * tier.radius, lilyCenterY + tier.yOff, Math.cos(a) * tier.radius);
      pivot.rotation.y = a;
      const petal = createOrigamiPetalMesh(palette, tier.width, tier.length, 0.09);
      petal.rotation.x = tier.tilt;
      pivot.add(petal);
      crownLayer.add(pivot);
    }
  }

  // Central crimson Akatsuki halo ring & origami needle finial rising to ~27.4m
  const haloRing = makeAmeMesh(
    new THREE.TorusGeometry(2.35, 0.14, 10, 28),
    palette.akatsukiCrimson,
    palette,
    { noEdges: true },
  );
  haloRing.position.set(0, 23.8, 0);
  crownLayer.add(haloRing);

  const finial = createAmeLightningSpire(palette, 6.2, 0.34);
  finial.group.position.y = 21.1;
  crownLayer.add(finial.group);
  animatedBeacons.push(finial.beaconMesh);

  // Animated orbiting flock of 12 folded origami paper butterflies/sheets circling the shrine crown
  const paperOrbit = new THREE.Group();
  paperOrbit.position.y = 22.0;
  const origamiFlyers: Array<{ grp: THREE.Group; baseY: number; phase: number }> = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 3.15 + (i % 3) * 0.65;
    const baseY = ((i % 4) - 1.5) * 1.15;
    const flyer = new THREE.Group();
    flyer.position.set(Math.cos(a) * rad, baseY, Math.sin(a) * rad);
    flyer.rotation.y = -a;

    for (const sx of [-1, 1]) {
      const wing = createOrigamiPetalMesh(palette, 0.32, 0.56, 0.03);
      wing.rotation.z = sx * 1.15;
      wing.rotation.x = 0.25;
      wing.position.x = sx * 0.04;
      flyer.add(wing);
    }
    paperOrbit.add(flyer);
    origamiFlyers.push({ grp: flyer, baseY, phase: i * 0.72 });
  }
  crownLayer.add(paperOrbit);

  animatedHooks.push((t: number) => {
    paperOrbit.rotation.y = t * 0.55;
    haloRing.rotation.y = -t * 0.35;
    for (const f of origamiFlyers) {
      f.grp.position.y = f.baseY + Math.sin(t * 2.2 + f.phase) * 0.35;
      f.grp.rotation.z = Math.sin(t * 3.1 + f.phase) * 0.18;
    }
  });

  root.add(crownLayer);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// =====================================================================
// 2. PAIN'S SIX-PATHS STASIS CHAMBER SPIRE (2x2 = 12m x 12m, H ~24.8m)
// =====================================================================

export function buildSixPathsStasisTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_60_Six_Paths_Stasis_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Fortified hexagonal-bastion base plinth & blast door entrance
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeDrumMesh(5.1, 5.45, 1.5, palette.wetCobble, palette, {
    radialSegs: 6,
    bevel: 0.09,
  });
  plinth.position.y = 0.75;
  baseLayer.add(plinth);

  const lowerBastion = createBeveledAmeDrumMesh(3.85, 4.3, 8.2, palette.slateConcrete, palette, {
    radialSegs: 6,
    bevel: 0.08,
  });
  lowerBastion.position.y = 5.55;
  baseLayer.add(lowerBastion);

  // Heavy blast entry hood + Amegakure Rain Crest medallion
  const entryHood = createBeveledAmeBlockMesh(3.6, 3.6, 1.5, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  entryHood.position.set(0, 3.25, 3.75);
  baseLayer.add(entryHood);

  const doorVoid = createBeveledAmeBlockMesh(2.2, 2.75, 0.6, palette.portalVoid, palette, {
    noEdges: true,
  });
  doorVoid.position.set(0, 2.85, 4.35);
  baseLayer.add(doorVoid);

  const crest = createAmeCrestMedallion(palette, 0.78);
  crest.position.set(0, 5.85, 3.98);
  baseLayer.add(crest);

  // 6 heavy structural buttress fins & pressurized copper chakra-feed risers
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const holder = new THREE.Group();
    holder.rotation.y = a;

    const fin = createBeveledAmeBlockMesh(0.54, 8.4, 1.25, palette.slateDark, palette, {
      cornerRadius: 0.05,
      bevelSize: 0.03,
    });
    fin.position.set(0, 5.55, 4.05);
    holder.add(fin);

    const pipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(0.45, 1.45, 4.18),
        new THREE.Vector3(0.45, 9.8, 3.92),
        new THREE.Vector3(0.32, 11.4, 3.45),
      ],
      0.19,
      { mat: i % 2 === 0 ? palette.pipeVerdigris : palette.pipeCopperRust, flangeCount: 4 },
    );
    holder.add(pipe);
    baseLayer.add(holder);
  }
  root.add(baseLayer);

  // 2. Iconic Six-Paths Stasis Gallery (6 glowing cantilevered vertical cryo-stasis pods!)
  const galleryLayer = trackLayer(explodeLayers, new THREE.Group(), 2.4);
  const galleryFloor = createBeveledAmeDrumMesh(4.75, 4.35, 0.72, palette.rivetedSteel, palette, {
    radialSegs: 6,
    bevel: 0.06,
  });
  galleryFloor.position.y = 9.9;
  galleryLayer.add(galleryFloor);

  const centralCore = createBeveledAmeDrumMesh(2.55, 2.7, 7.6, palette.slateDark, palette, {
    radialSegs: 6,
    bevel: 0.06,
  });
  centralCore.position.y = 14.0;
  galleryLayer.add(centralCore);

  const podCores: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const podGrp = new THREE.Group();
    podGrp.rotation.y = a;

    // Armored stasis-alcove cradle frame
    const cradleBack = createBeveledAmeBlockMesh(2.15, 5.35, 0.92, palette.rivetedSteel, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.03,
    });
    cradleBack.position.set(0, 13.65, 2.85);
    podGrp.add(cradleBack);

    const podBase = createBeveledAmeDrumMesh(0.76, 0.86, 0.56, palette.slateDark, palette, {
      radialSegs: 14,
      bevel: 0.03,
    });
    podBase.position.set(0, 11.15, 3.42);
    podGrp.add(podBase);

    const podCap = createBeveledAmeDrumMesh(0.84, 0.76, 0.64, palette.slateDark, palette, {
      radialSegs: 14,
      bevel: 0.03,
    });
    podCap.position.set(0, 16.05, 3.42);
    podGrp.add(podCap);

    // Glowing translucent cyan stasis-pod glass tube + inner suspended dark figure silhouette rod
    const glassTube = makeAmeMesh(
      new THREE.CylinderGeometry(0.64, 0.64, 4.35, 16),
      palette.stasisGlass,
      palette,
      { noEdges: true },
    );
    glassTube.position.set(0, 13.6, 3.42);
    podGrp.add(glassTube);

    const innerRod = makeAmeMesh(
      new THREE.CylinderGeometry(0.22, 0.18, 2.55, 10),
      palette.slateDark,
      palette,
      { noEdges: true },
    );
    innerRod.position.set(0, 13.55, 3.42);
    podGrp.add(innerRod);
    podCores.push(innerRod);

    // Vertical armored rib bars framing the glass cylinder
    for (const sx of [-0.66, 0.66]) {
      const bar = createBeveledAmeBlockMesh(0.11, 4.5, 0.14, palette.steelTrim, palette, {
        noEdges: true,
      });
      bar.position.set(sx, 13.6, 3.68);
      podGrp.add(bar);
    }

    // Overhead chakra umbilical hose arching from stasis pod cap into central spire core
    const hose = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(0, 16.35, 3.42),
        new THREE.Vector3(0, 17.55, 3.35),
        new THREE.Vector3(0, 17.85, 2.1),
      ],
      0.16,
      { mat: palette.pipeCopperRust, flangeCount: 3 },
    );
    podGrp.add(hose);

    // Status beacon above each of the Six Paths chambers
    const led = makeAmeMesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      i === 0 ? palette.crimsonBeacon : palette.cyanBeacon,
      palette,
      { noEdges: true },
    );
    led.position.set(0, 16.45, 3.92);
    podGrp.add(led);
    animatedBeacons.push(led);

    galleryLayer.add(podGrp);
  }

  // Heavy overhanging hexagonal blast roof cap over the Six-Paths gallery
  const galleryRoof = createBeveledAmeDrumMesh(4.2, 4.95, 1.05, palette.slateDark, palette, {
    radialSegs: 6,
    bevel: 0.08,
  });
  galleryRoof.position.y = 18.15;
  galleryLayer.add(galleryRoof);
  root.add(galleryLayer);

  // 3. Rotating Rinnegan Chakra-Receiver Crown Array (up to ~24.8m)
  const crownLayer = trackLayer(explodeLayers, new THREE.Group(), 4.2);
  const receiverHub = createBeveledAmeDrumMesh(1.65, 2.45, 2.3, palette.rivetedSteel, palette, {
    radialSegs: 6,
    bevel: 0.06,
  });
  receiverHub.position.y = 19.75;
  crownLayer.add(receiverHub);

  const spire = createAmeLightningSpire(palette, 4.8, 0.36);
  spire.group.position.y = 20.8;
  crownLayer.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  const rinneganArray = new THREE.Group();
  rinneganArray.position.y = 22.8;
  for (const r of [1.2, 2.05]) {
    const ring = makeAmeMesh(
      new THREE.TorusGeometry(r, 0.075, 8, 24),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI / 2;
    rinneganArray.add(ring);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rod = createBeveledAmeDrumMesh(0.05, 0.09, 2.2, palette.slateDark, palette, {
      radialSegs: 8,
      noEdges: true,
    });
    rod.position.set(Math.cos(a) * 2.05, 0.35, Math.sin(a) * 2.05);
    rod.rotation.z = -Math.cos(a) * 0.25;
    rod.rotation.x = Math.sin(a) * 0.25;
    rinneganArray.add(rod);
  }
  crownLayer.add(rinneganArray);

  animatedHooks.push((t: number) => {
    rinneganArray.rotation.y = t * 0.65;
    for (let i = 0; i < podCores.length; i++) {
      podCores[i].position.y = 13.55 + Math.sin(t * 1.4 + i * 1.05) * 0.14;
    }
  });

  root.add(crownLayer);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// =====================================================================
// 3. HANZO'S SALAMANDER FORTRESS BASTION (2x2 = 12m x 12m, H ~15.4m)
// =====================================================================

export function buildHanzoSalamanderBastion(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_61_Hanzo_Salamander_Bastion';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Heavy Battered Military Fortress Plinth & Armored Gatehouse
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const foundation = createBeveledAmeBlockMesh(11.4, 1.3, 11.4, palette.wetCobble, palette, {
    cornerRadius: 0.2,
    bevelSize: 0.08,
  });
  foundation.position.y = 0.65;
  baseLayer.add(foundation);

  const bastionCore = createBeveledAmeBlockMesh(9.4, 7.6, 8.8, palette.slateConcrete, palette, {
    cornerRadius: 0.18,
    bevelSize: 0.09,
  });
  bastionCore.position.y = 5.05;
  baseLayer.add(bastionCore);

  addVerticalFacadeRibs(baseLayer, palette, 9.4, 7.5, 8.8, 5.05, 5, 0.28, palette.slateDark);
  addAmeChamferedCornerArmor(baseLayer, palette, 9.4, 8.8, 1.3, 7.5, {
    pilasterW: 0.56,
    collarCount: 3,
  });

  // 4 sloped heavy concrete corner bastions
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pier = createBeveledAmeDrumMesh(1.05, 1.55, 7.8, palette.slateDark, palette, {
        radialSegs: 4,
        bevel: 0.07,
      });
      pier.rotation.y = Math.PI / 4;
      pier.position.set(sx * 4.55, 5.1, sz * 4.25);
      baseLayer.add(pier);
    }
  }

  // Fortified armored sally-port gateway & corrugated blast canopy
  const gateFrame = createBeveledAmeBlockMesh(4.4, 4.1, 1.35, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  gateFrame.position.set(0, 3.3, 4.45);
  baseLayer.add(gateFrame);

  const gateVoid = createBeveledAmeBlockMesh(2.8, 3.1, 0.6, palette.portalVoid, palette, {
    noEdges: true,
  });
  gateVoid.position.set(0, 2.85, 4.95);
  baseLayer.add(gateVoid);

  const awning = createAmeCorrugatedAwning(palette, 4.8, 1.45, 0.22, palette.corrugatedDark);
  awning.position.set(0, 5.15, 5.12);
  baseLayer.add(awning);

  // Sculpted Ibuse Salamander War-Crest Monument Relief above gatehouse (layered bronze-slate crest!)
  const monumentFrame = createBeveledAmeBlockMesh(4.8, 2.45, 0.65, palette.slateDark, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  monumentFrame.position.set(0, 7.15, 4.55);
  baseLayer.add(monumentFrame);

  // Curved salamander silhouette spine + head + dorsal fins + flanking coiled tails
  const salaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.75, 6.75, 4.94),
    new THREE.Vector3(-0.9, 7.55, 4.98),
    new THREE.Vector3(0.0, 7.15, 5.02),
    new THREE.Vector3(0.95, 7.55, 4.98),
    new THREE.Vector3(1.75, 6.85, 4.94),
  ]);
  const salaBody = makeAmeMesh(
    new THREE.TubeGeometry(salaCurve, 20, 0.24, 10, false),
    palette.gargoyleBronze,
    palette,
    { subtleEdges: true, edgeAngle: 40 },
  );
  baseLayer.add(salaBody);

  const salaHead = createBeveledAmeBlockMesh(0.88, 0.56, 0.62, palette.gargoyleBronze, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  salaHead.position.set(0, 7.25, 5.08);
  baseLayer.add(salaHead);

  for (const sx of [-0.24, 0.24]) {
    const eye = makeAmeMesh(new THREE.SphereGeometry(0.08, 8, 8), palette.amberGlow, palette, {
      noEdges: true,
    });
    eye.position.set(sx, 7.34, 5.38);
    baseLayer.add(eye);
    animatedBeacons.push(eye);
  }

  for (const sx of [-1, 1]) {
    const banner = makeAmeMesh(
      new THREE.PlaneGeometry(0.95, 2.85),
      palette.rainBanner,
      palette,
      { noEdges: true },
    );
    banner.position.set(sx * 3.15, 6.1, 4.52);
    baseLayer.add(banner);
  }
  root.add(baseLayer);

  // 2. Upper War-Council Bunker, Rebreather Filter Stacks & Lookout Turrets (up to ~15.4m)
  const upperLayer = trackLayer(explodeLayers, new THREE.Group(), 2.8);
  addAmeCorbelledEaveBand(upperLayer, palette, 9.4, 8.8, 8.85, 0.54, {
    slabH: 0.46,
    bracesPerFace: 4,
    withParapet: true,
  });

  const commandBlock = createBeveledAmeBlockMesh(6.6, 3.8, 5.8, palette.rivetedSteel, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  commandBlock.position.set(0, 10.95, -0.4);
  upperLayer.add(commandBlock);

  // Armored bunker slit windows (warm lit)
  for (const sx of [-1.8, 0, 1.8]) {
    const slit = createBeveledAmeBlockMesh(1.15, 0.54, 0.18, palette.warmWindowGlow, palette, {
      noEdges: true,
    });
    slit.position.set(sx, 11.4, 2.52);
    upperLayer.add(slit);
  }

  const pitchedCap = createAmePitchedRoofCap(palette, 6.8, 1.85, 6.0, {
    ridgeSkew: 0.35,
    mat: palette.rustCorrugated,
  });
  pitchedCap.position.set(0, 12.82, -0.4);
  upperLayer.add(pitchedCap);

  // Twin giant gas-mask / rebreather exhaust smokestacks with steam plumes & spinning cowls
  const rotors: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const stack = createBeveledAmeDrumMesh(0.46, 0.62, 5.8, palette.pipeVerdigris, palette, {
      radialSegs: 12,
      bevel: 0.04,
    });
    stack.position.set(sx * 3.65, 11.9, -2.55);
    upperLayer.add(stack);

    const collar = createBeveledAmeDrumMesh(0.68, 0.68, 0.32, palette.steelTrim, palette, {
      radialSegs: 12,
      noEdges: true,
    });
    collar.position.set(sx * 3.65, 14.35, -2.55);
    upperLayer.add(collar);

    const steam = createAmeSteamCluster(palette, 1.45, 1.45, 1.25, sx > 0 ? 5 : 2);
    steam.position.set(sx * 3.65, 14.9, -2.55);
    upperLayer.add(steam);

    // Front corner lookout turret pillboxes
    const turret = createBeveledAmeDrumMesh(0.95, 1.08, 2.4, palette.slateDark, palette, {
      radialSegs: 8,
    });
    turret.position.set(sx * 3.65, 10.2, 3.15);
    upperLayer.add(turret);

    const fanUnit = createAmeExhaustFanUnit(palette, 1.15, 0.95, 0.65);
    fanUnit.group.position.set(sx * 3.45, 10.8, 0.25);
    fanUnit.group.rotation.y = (sx * Math.PI) / 2;
    upperLayer.add(fanUnit.group);
    rotors.push(fanUnit.fanRotor);
  }

  const mast = createAmeLightningSpire(palette, 2.5, 0.24);
  mast.group.position.set(0, 14.55, -0.6);
  upperLayer.add(mast.group);
  animatedBeacons.push(mast.beaconMesh);

  animatedHooks.push((t: number) => {
    for (let i = 0; i < rotors.length; i++) {
      rotors[i].rotation.z = t * (i % 2 === 0 ? 3.2 : -2.8);
    }
  });

  root.add(upperLayer);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// =====================================================================
// 4. JIRAIYA'S INFILTRATION CANAL LOCK & PIER (2x2 = 12m x 12m, H ~11.2m)
// =====================================================================

export function buildInfiltrationCanalLock(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_62_Infiltration_Canal_Lock';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedGates: AnimatedGateEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Flooded Canal Basin + Left & Right Wet-Cobble Quays
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const canalFloor = createBeveledAmeBlockMesh(11.4, 0.55, 11.4, palette.slateDark, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  canalFloor.position.y = 0.275;
  baseLayer.add(canalFloor);

  const waterSurface = makeAmeMesh(
    new THREE.BoxGeometry(4.95, 0.12, 11.15),
    palette.canalWater,
    palette,
    { noEdges: true },
  );
  waterSurface.position.set(0, 0.66, 0);
  baseLayer.add(waterSurface);

  // Twin side masonry quays flanking the 4.8m canal lock chamber
  for (const sx of [-1, 1]) {
    const quay = createBeveledAmeBlockMesh(3.25, 1.95, 11.4, palette.wetCobble, palette, {
      cornerRadius: 0.12,
      bevelSize: 0.06,
    });
    quay.position.set(sx * 4.05, 0.975, 0);
    baseLayer.add(quay);

    const coping = createBeveledAmeBlockMesh(0.32, 0.24, 11.35, palette.steelTrim, palette, {
      noEdges: true,
    });
    coping.position.set(sx * 2.52, 1.92, 0);
    baseLayer.add(coping);

    // Mooring bollards along each quay edge
    for (const bz of [-4.2, -1.6, 1.8, 4.2]) {
      const bollard = createAmeBollard(palette, 0.54);
      bollard.position.set(sx * 2.75, 1.95, bz);
      baseLayer.add(bollard);
    }
  }

  // Left quay cargo pier: crates, cable reel, and cantilevered iron jib crane!
  const c1 = createAmeCargoCrate(palette, 1.15, 0.95, 1.0, palette.rivetedSteel);
  c1.position.set(-4.35, 1.95, 3.2);
  baseLayer.add(c1);
  const c2 = createAmeCargoCrate(palette, 0.9, 0.8, 0.85, palette.pipeCopperRust);
  c2.position.set(-4.1, 1.95, 4.25);
  c2.rotation.y = 0.28;
  baseLayer.add(c2);

  const reel = createAmeCableReel(palette, 0.56);
  reel.position.set(-4.45, 1.95, 1.55);
  baseLayer.add(reel);

  const craneMast = createAmeIndustrialColumn(palette, 5.2, 0.34, 0.34, palette.steelTrim);
  craneMast.position.set(-3.95, 4.5, -2.85);
  baseLayer.add(craneMast);

  const craneBoom = createBeveledAmeBlockMesh(3.4, 0.24, 0.24, palette.steelTrim, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.015,
  });
  craneBoom.position.set(-2.55, 6.75, -2.85);
  craneBoom.rotation.z = 0.22;
  baseLayer.add(craneBoom);

  // Right quay corrugated watch booth + drain pipes emptying into canal
  const booth = createBeveledAmeBlockMesh(2.2, 2.75, 2.6, palette.slateConcrete, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  booth.position.set(4.15, 3.3, 2.8);
  baseLayer.add(booth);

  const boothWin = createBeveledAmeBlockMesh(0.16, 0.95, 1.35, palette.warmWindowGlow, palette, {
    noEdges: true,
  });
  boothWin.position.set(3.04, 3.65, 2.8);
  baseLayer.add(boothWin);

  const boothRoof = createAmeCorrugatedAwning(palette, 2.8, 2.85, 0.2, palette.rustCorrugated);
  boothRoof.position.set(4.0, 4.82, 2.8);
  boothRoof.rotation.y = -Math.PI / 2;
  baseLayer.add(boothRoof);

  // Moored riveted iron Amegakure canal skiff gently bobbing on the water!
  const skiff = new THREE.Group();
  skiff.position.set(0.55, 0.72, 3.1);
  const hull = createBeveledAmeBlockMesh(1.45, 0.54, 3.35, palette.slateDark, palette, {
    cornerRadius: 0.32,
    bevelSize: 0.06,
  });
  hull.position.y = 0.24;
  skiff.add(hull);
  const gunwale = createBeveledAmeBlockMesh(1.18, 0.14, 2.65, palette.pipeCopperRust, palette, {
    noEdges: true,
  });
  gunwale.position.y = 0.48;
  skiff.add(gunwale);
  const bowLantern = createAmeStormLantern(palette, { radius: 0.11, height: 0.22 });
  bowLantern.group.position.set(0, 0.78, -1.35);
  skiff.add(bowLantern.group);
  animatedBeacons.push(bowLantern.glowMesh);
  baseLayer.add(skiff);
  root.add(baseLayer);

  // 2. Towering Riveted-Steel Double-Leaf Canal Lock Gate & Operator Bridge (animatedGates!)
  const gateLayer = trackLayer(explodeLayers, new THREE.Group(), 2.6);
  let leftLockLeaf: THREE.Group | null = null;
  let rightLockLeaf: THREE.Group | null = null;
  for (const sx of [-1, 1]) {
    const tower = createBeveledAmeBlockMesh(2.35, 8.6, 2.65, palette.rivetedSteel, palette, {
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    tower.position.set(sx * 3.85, 6.2, -0.5);
    gateLayer.add(tower);

    const pipeRiser = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 1.95,
      topY: 10.4,
      radius: 0.15,
      spacing: 0.38,
      useVerdigris: true,
    });
    pipeRiser.position.set(sx * 3.85, 0, -1.95);
    gateLayer.add(pipeRiser);

    // Animated sliding sluice-lock gate leaf
    const hingePivot = new THREE.Group();
    hingePivot.position.set(sx * 2.42, 0.72, -0.5);
    const leaf = createBeveledAmeBlockMesh(2.38, 4.85, 0.34, palette.slateDark, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.025,
    });
    leaf.position.set(-sx * 1.19, 2.42, 0);
    hingePivot.add(leaf);

    for (const ry of [1.1, 2.4, 3.8]) {
      const rib = createBeveledAmeBlockMesh(2.26, 0.16, 0.42, palette.steelTrim, palette, {
        noEdges: true,
      });
      rib.position.set(-sx * 1.19, ry, 0);
      hingePivot.add(rib);
    }
    gateLayer.add(hingePivot);
    if (sx < 0) leftLockLeaf = hingePivot;
    else rightLockLeaf = hingePivot;
  }
  if (leftLockLeaf && rightLockLeaf) {
    animatedGates.push({ left: leftLockLeaf, right: rightLockLeaf, slideDistance: 1.65 });
  }

  // Overhead grated operator walkway bridge uniting both lock towers
  const bridge = createAmeCatwalkBalcony(palette, 6.4, 2.1);
  bridge.position.set(0, 7.65, -0.5);
  gateLayer.add(bridge);

  const lockCrest = createAmeCrestMedallion(palette, 0.68);
  lockCrest.position.set(0, 8.95, 0.62);
  gateLayer.add(lockCrest);

  const signalSpire = createAmeLightningSpire(palette, 2.4, 0.22);
  signalSpire.group.position.set(3.85, 10.45, -0.5);
  gateLayer.add(signalSpire.group);
  animatedBeacons.push(signalSpire.beaconMesh);

  animatedHooks.push((t: number) => {
    skiff.position.y = 0.72 + Math.sin(t * 1.8) * 0.05;
    skiff.rotation.z = Math.sin(t * 1.35) * 0.035;
    skiff.rotation.x = Math.cos(t * 1.15) * 0.02;
  });

  root.add(gateLayer);
  return { root, explodeLayers, animatedGates, animatedBeacons, animatedHooks };
}

// =====================================================================
// 5. ELEVATED CABLE-CAR & CONDUIT STATION (2x2 = 12m x 12m, H ~16.8m)
// =====================================================================

export function buildOverheadCableStation(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_63_Overhead_Cable_Station';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Grounded Wet-Cobble Street Deck + Twin Heavy Concrete Viaduct Piers (open ground passage!)
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const streetDeck = createBeveledAmeBlockMesh(11.4, 0.45, 11.4, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.04,
  });
  streetDeck.position.y = 0.225;
  baseLayer.add(streetDeck);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pier = createAmeIndustrialColumn(palette, 6.1, 0.92, 0.92, palette.slateConcrete);
      pier.position.set(sx * 4.35, 3.45, sz * 3.65);
      baseLayer.add(pier);
    }

    // Steel stair stringer ascending continuously from ground street deck into elevated boarding platform
    const stairBeam = createBeveledAmeBlockMesh(1.35, 0.36, 9.2, palette.rivetedSteel, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
    });
    stairBeam.position.set(sx * 4.35, 3.38, 0);
    stairBeam.rotation.x = 0.74;
    baseLayer.add(stairBeam);

    const lampPost = createAmeIndustrialColumn(palette, 3.4, 0.18, 0.18, palette.slateDark);
    lampPost.position.set(sx * 4.6, 2.1, 4.8);
    baseLayer.add(lampPost);
    const lamp = createAmeStormLantern(palette, { radius: 0.14, height: 0.28 });
    lamp.group.position.set(sx * 4.6, 3.92, 4.8);
    baseLayer.add(lamp.group);
    animatedBeacons.push(lamp.glowMesh);
  }
  root.add(baseLayer);

  // 2. Elevated Boarding Platform, Ticket Kiosk & Pitched Corrugated Station Canopy
  const deckLayer = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const platform = createBeveledAmeBlockMesh(10.8, 0.56, 8.6, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  platform.position.y = 6.5;
  deckLayer.add(platform);

  const deckGrate = createBeveledAmeBlockMesh(10.2, 0.08, 8.0, palette.steelGrate, palette, {
    noEdges: true,
  });
  deckGrate.position.y = 6.82;
  deckLayer.add(deckGrate);

  // Warm-lit enclosed station ticket & dispatch booth on rear half of platform
  const kiosk = createBeveledAmeBlockMesh(5.6, 3.1, 3.2, palette.slateConcrete, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  kiosk.position.set(0, 8.35, -2.1);
  deckLayer.add(kiosk);

  for (const wx of [-1.6, 0, 1.6]) {
    const win = createBeveledAmeBlockMesh(1.1, 1.15, 0.16, palette.warmWindowGlow, palette, {
      noEdges: true,
    });
    win.position.set(wx, 8.55, -0.48);
    deckLayer.add(win);
  }

  const plaque = createAmeKanjiPlaque(palette, 1.25);
  plaque.position.set(0, 9.7, -0.42);
  deckLayer.add(plaque);

  const canopy = createAmePitchedRoofCap(palette, 10.6, 1.85, 5.2, {
    ridgeSkew: 0.42,
    mat: palette.corrugatedZinc,
  });
  canopy.position.set(0, 9.85, -1.65);
  deckLayer.add(canopy);
  root.add(deckLayer);

  // 3. Upper Steel Cable-Car Traction Gantry + Animated Hanging Industrial Gondola Car!
  const gantryLayer = trackLayer(explodeLayers, new THREE.Group(), 4.2);
  for (const sx of [-1, 1]) {
    const pylon = createAmeIndustrialColumn(palette, 9.6, 0.58, 0.58, palette.steelTrim);
    pylon.position.set(sx * 4.85, 11.4, 2.25);
    gantryLayer.add(pylon);

    // Bull-wheel traction pulley drum at top of each pylon
    const pulley = createBeveledAmeDrumMesh(0.72, 0.72, 0.28, palette.pipeCopperRust, palette, {
      radialSegs: 16,
      bevel: 0.03,
    });
    pulley.rotation.x = Math.PI / 2;
    pulley.position.set(sx * 4.85, 15.25, 2.25);
    gantryLayer.add(pulley);
  }

  const topTruss = createBeveledAmeBlockMesh(10.6, 0.52, 0.85, palette.slateDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
  });
  topTruss.position.set(0, 16.05, 2.25);
  gantryLayer.add(topTruss);

  // Twin steel haul cables spanning between traction pylons
  gantryLayer.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-4.85, 15.25, 2.25),
      new THREE.Vector3(4.85, 15.25, 2.25),
      0.22,
      2,
    ),
  );

  // Animated riveted-steel hanging cable-car gondola gliding smoothly along X
  const gondola = new THREE.Group();
  gondola.position.set(0, 15.05, 2.25);
  const trolley = createBeveledAmeBlockMesh(1.25, 0.34, 0.48, palette.steelTrim, palette, {
    noEdges: true,
  });
  gondola.add(trolley);

  const hangerArm = createBeveledAmeBlockMesh(0.18, 2.2, 0.18, palette.slateDark, palette, {
    noEdges: true,
  });
  hangerArm.position.y = -1.1;
  gondola.add(hangerArm);

  const cabin = createBeveledAmeBlockMesh(2.55, 2.15, 1.75, palette.akatsukiCrimson, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  cabin.position.y = -3.15;
  gondola.add(cabin);

  const cabinBand = createBeveledAmeBlockMesh(2.62, 0.86, 1.82, palette.warmWindowGlow, palette, {
    noEdges: true,
  });
  cabinBand.position.y = -2.95;
  gondola.add(cabinBand);

  const cabinRoof = createBeveledAmeBlockMesh(2.7, 0.24, 1.9, palette.rivetedSteel, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  cabinRoof.position.y = -2.02;
  gondola.add(cabinRoof);
  gantryLayer.add(gondola);

  const beacon = makeAmeMesh(new THREE.SphereGeometry(0.18, 10, 8), palette.crimsonBeacon, palette, {
    noEdges: true,
  });
  beacon.position.set(0, 16.55, 2.25);
  gantryLayer.add(beacon);
  animatedBeacons.push(beacon);

  animatedHooks.push((t: number) => {
    gondola.position.x = Math.sin(t * 0.65) * 2.65;
    gondola.rotation.z = Math.cos(t * 0.65) * 0.045;
  });

  root.add(gantryLayer);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// =====================================================================
// 6. RAIN-ALLEY UMBRELLA MARKET & NOODLE ARCADE (2x1 = 12m x 6m, H ~8.8m)
// =====================================================================

export function buildCanalUmbrellaMarket(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_64_Canal_Umbrella_Market';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Rain-Slick Cobblestone Arcade Street + Twin Flanking Shopfronts
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const cobble = createBeveledAmeBlockMesh(11.4, 0.42, 5.5, palette.wetCobble, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  cobble.position.y = 0.21;
  baseLayer.add(cobble);

  // Two compact 2-story industrial shop blocks flanking a lively covered central noodle alley
  for (const sx of [-1, 1]) {
    const shop = createBeveledAmeBlockMesh(3.45, 6.4, 4.65, palette.slateConcrete, palette, {
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    shop.position.set(sx * 3.85, 3.6, -0.15);
    baseLayer.add(shop);

    addVerticalFacadeRibs(baseLayer, palette, 3.45, 6.3, 4.65, 3.6, 3, 0.18, palette.steelTrim);

    // Warm lit upstairs shop windows
    const upperWin = createBeveledAmeBlockMesh(2.35, 1.15, 0.16, palette.warmWindowGlow, palette, {
      noEdges: true,
    });
    upperWin.position.set(sx * 3.85, 5.15, 2.2);
    baseLayer.add(upperWin);

    // Ground storefront recessed stall counter & awning
    const shopVoid = createBeveledAmeBlockMesh(2.55, 2.4, 0.4, palette.portalVoid, palette, {
      noEdges: true,
    });
    shopVoid.position.set(sx * 3.85, 1.65, 2.08);
    baseLayer.add(shopVoid);

    const counter = createBeveledAmeBlockMesh(2.65, 0.92, 0.85, palette.pipeCopperRust, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
    });
    counter.position.set(sx * 3.85, 0.88, 2.15);
    baseLayer.add(counter);

    const awning = createAmeCorrugatedAwning(
      palette,
      3.55,
      1.35,
      0.24,
      sx < 0 ? palette.rustCorrugated : palette.corrugatedZinc,
    );
    awning.position.set(sx * 3.85, 3.05, 2.65);
    baseLayer.add(awning);

    // Glowing vertical neon kanji signs (`麺` ramen & `赤` izakaya)
    const sign = createAmeNeonBillboardBox(
      palette,
      sx < 0 ? palette.signRamen : palette.signIzakaya,
      1.95,
      0.98,
      0.24,
    );
    sign.position.set(sx * 3.85, 4.15, 2.52);
    baseLayer.add(sign);

    const roofCap = createAmePitchedRoofCap(palette, 3.55, 1.25, 4.75, {
      ridgeSkew: sx < 0 ? 0.32 : 0.68,
      mat: palette.corrugatedDark,
    });
    roofCap.position.set(sx * 3.85, 6.8, -0.15);
    baseLayer.add(roofCap);
  }

  // Central Covered Noodle Stall & Traditional Amegakure Oilskin Umbrella Rack!
  const stallCounter = createBeveledAmeBlockMesh(3.2, 0.96, 1.35, palette.slateDark, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.025,
  });
  stallCounter.position.set(0, 0.9, -0.65);
  baseLayer.add(stallCounter);

  const brothPot = createBeveledAmeDrumMesh(0.36, 0.32, 0.44, palette.pipeCopperRust, palette, {
    radialSegs: 14,
  });
  brothPot.position.set(-0.55, 1.56, -0.65);
  baseLayer.add(brothPot);

  const steam = createAmeSteamCluster(palette, 1.1, 0.95, 1.05, 3);
  steam.position.set(-0.55, 2.1, -0.65);
  baseLayer.add(steam);

  // Open & drying traditional Japanese oilskin rain umbrellas displayed outside the shop!
  const umbrellaMats = [palette.akatsukiCrimson, palette.pipeVerdigris, palette.origamiPaper];
  for (let i = 0; i < 3; i++) {
    const ux = -1.2 + i * 1.2;
    const uz = 1.35 + (i % 2) * 0.35;
    const pole = createBeveledAmeDrumMesh(0.035, 0.035, 1.75, palette.steelTrim, palette, {
      radialSegs: 8,
      noEdges: true,
    });
    pole.position.set(ux, 1.28, uz);
    baseLayer.add(pole);

    const canopyCone = makeAmeMesh(
      new THREE.ConeGeometry(0.68, 0.34, 12),
      umbrellaMats[i],
      palette,
      { subtleEdges: true, edgeAngle: 35 },
    );
    canopyCone.position.set(ux, 2.15, uz);
    baseLayer.add(canopyCone);
  }
  root.add(baseLayer);

  // 2. Overhead Translucent/Zinc Alley Arcade Roof, Tea Sign & Hanging Lantern Garland
  const overheadLayer = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const arcadeSpan = createBeveledAmeBlockMesh(4.45, 0.16, 4.35, palette.corrugatedZinc, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  arcadeSpan.position.set(0, 5.25, -0.1);
  overheadLayer.add(arcadeSpan);

  const centerSign = createAmeNeonBillboardBox(palette, palette.signTea, 2.1, 1.05, 0.24, {
    withMountBack: false,
  });
  centerSign.position.set(0, 6.25, 1.95);
  overheadLayer.add(centerSign);

  for (const lx of [-1.4, 0, 1.4]) {
    const lan = createAmeStormLantern(palette, {
      radius: 0.15,
      height: 0.32,
      glowMat: palette.amberGlow,
      withHanger: true,
    });
    lan.group.position.set(lx, 4.45, 1.65);
    overheadLayer.add(lan.group);
    animatedBeacons.push(lan.glowMesh);
  }

  const acUnit = createAmeExhaustFanUnit(palette, 1.05, 0.85, 0.58);
  acUnit.group.position.set(5.65, 4.5, 0.2);
  acUnit.group.rotation.y = Math.PI / 2;
  overheadLayer.add(acUnit.group);

  animatedHooks.push((t: number) => {
    acUnit.fanRotor.rotation.z = t * 3.6;
  });

  root.add(overheadLayer);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

// =====================================================================
// 7. AKATSUKI GARGOYLE VIADUCT ARCH (2x1 = 12m x 6m, H ~14.2m)
// =====================================================================

export function buildAkatsukiPerchArch(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_65_Akatsuki_Perch_Arch';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // 1. Twin Battered Concrete Viaduct Gate Towers flanking an open 5.2m passage
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const roadSlab = createBeveledAmeBlockMesh(11.4, 0.42, 5.5, palette.wetCobble, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  roadSlab.position.y = 0.21;
  baseLayer.add(roadSlab);

  for (const sx of [-1, 1]) {
    const tower = createBeveledAmeBlockMesh(3.05, 10.2, 4.55, palette.slateConcrete, palette, {
      cornerRadius: 0.14,
      bevelSize: 0.07,
    });
    tower.position.set(sx * 4.05, 5.5, 0);
    baseLayer.add(tower);

    addAmeChamferedCornerArmor(baseLayer, palette, 3.05, 4.55, 0.45, 10.0, {
      pilasterW: 0.34,
      collarCount: 3,
    });

    const pipeBundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.45,
      topY: 10.6,
      radius: 0.16,
      spacing: 0.42,
      staggerTop: true,
      useVerdigris: true,
    });
    pipeBundle.position.set(sx * 4.05, 0, -2.42);
    baseLayer.add(pipeBundle);

    const banner = makeAmeMesh(
      new THREE.PlaneGeometry(1.05, 3.45),
      palette.rainBanner,
      palette,
      { noEdges: true },
    );
    banner.position.set(sx * 4.05, 5.4, 2.38);
    baseLayer.add(banner);

    const lamp = createAmeStormLantern(palette, { radius: 0.16, height: 0.34 });
    lamp.group.position.set(sx * 2.45, 3.85, 2.25);
    baseLayer.add(lamp.group);
    animatedBeacons.push(lamp.glowMesh);
  }
  root.add(baseLayer);

  // 2. Sculpted Overhead Arch Bridge + Hooded Gargoyle Watch-Perch + Giant Arching Crossover Pipes
  const archLayer = trackLayer(explodeLayers, new THREE.Group(), 2.6);
  const lintelDeck = createBeveledAmeBlockMesh(10.8, 2.15, 4.15, palette.rivetedSteel, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  lintelDeck.position.set(0, 9.6, 0);
  archLayer.add(lintelDeck);

  // Angled gothic steel arch haunches bracing the 5.2m clear span below
  for (const sx of [-1, 1]) {
    const haunch = createBeveledAmeBlockMesh(1.85, 2.35, 3.6, palette.slateDark, palette, {
      cornerRadius: 0.08,
      bevelSize: 0.04,
    });
    haunch.position.set(sx * 2.15, 7.65, 0);
    haunch.rotation.z = sx * 0.56;
    archLayer.add(haunch);
  }

  // Monumental Hooded Gargoyle Watch-Perch mounted at the arch keystone facing +Z!
  const gargoyle = createAmeGargoyleFaceBalcony(palette, 3.05, 3.85);
  gargoyle.position.set(0, 9.95, 2.15);
  archLayer.add(gargoyle);

  // Overhead grated sniper/lookout catwalk & twin arching verdigris pressure pipes
  const catwalk = createAmeCatwalkBalcony(palette, 9.8, 1.55);
  catwalk.position.set(0, 10.85, -1.65);
  archLayer.add(catwalk);

  const archPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-4.05, 10.55, -0.45),
      new THREE.Vector3(-2.1, 13.1, -0.45),
      new THREE.Vector3(0, 13.65, -0.45),
      new THREE.Vector3(2.1, 13.1, -0.45),
      new THREE.Vector3(4.05, 10.55, -0.45),
    ],
    0.34,
    { mat: palette.pipeVerdigris, flangeCount: 7 },
  );
  archLayer.add(archPipe);

  for (const sx of [-1, 1]) {
    const spire = createAmeLightningSpire(palette, 3.4, 0.24);
    spire.group.position.set(sx * 4.05, 10.65, 0);
    archLayer.add(spire.group);
    animatedBeacons.push(spire.beaconMesh);
  }

  root.add(archLayer);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks: [] };
}

// =====================================================================
// 8. SUBTERRANEAN SLUICE TUNNEL & STORM CULVERT (2x1 = 12m x 6m, H ~8.4m)
// =====================================================================

export function buildSewerTunnelPortal(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_66_Sewer_Tunnel_Portal';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedGates: AnimatedGateEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Flooded Spillway Apron + Massive Battered Embankment Concrete Culvert Wall
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const apron = createBeveledAmeBlockMesh(11.4, 0.45, 5.5, palette.wetCobble, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  apron.position.y = 0.225;
  baseLayer.add(apron);

  const spillwayWater = makeAmeMesh(
    new THREE.BoxGeometry(4.6, 0.1, 3.85),
    palette.canalWater,
    palette,
    { noEdges: true },
  );
  spillwayWater.position.set(0, 0.48, 0.75);
  baseLayer.add(spillwayWater);

  // Left & right massive battered retaining walls flanking the 4.2m storm-culvert mouth
  for (const sx of [-1, 1]) {
    const wing = createBeveledAmeBlockMesh(3.45, 6.2, 3.35, palette.slateConcrete, palette, {
      cornerRadius: 0.12,
      bevelSize: 0.06,
    });
    wing.position.set(sx * 3.85, 3.5, -0.95);
    baseLayer.add(wing);

    const buttress = createBeveledAmeDrumMesh(0.65, 1.05, 5.8, palette.slateDark, palette, {
      radialSegs: 4,
      bevel: 0.06,
    });
    buttress.rotation.y = Math.PI / 4;
    buttress.position.set(sx * 2.55, 3.3, 0.65);
    baseLayer.add(buttress);
  }

  // Top embankment parapet lintel spanning the culvert tunnel
  const lintel = createBeveledAmeBlockMesh(11.2, 1.85, 3.55, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  lintel.position.set(0, 6.15, -0.95);
  baseLayer.add(lintel);

  // Recessed arched dark subterranean storm-culvert tunnel cavity
  const tunnelArchRing = makeAmeMesh(
    new THREE.TorusGeometry(2.15, 0.28, 10, 20, Math.PI),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  tunnelArchRing.position.set(0, 2.75, 0.65);
  baseLayer.add(tunnelArchRing);

  const tunnelVoid = createBeveledAmeBlockMesh(4.1, 4.45, 2.55, palette.portalVoid, palette, {
    cornerRadius: 0.2,
    bevelSize: 0.04,
    noEdges: true,
  });
  tunnelVoid.position.set(0, 2.65, -0.85);
  baseLayer.add(tunnelVoid);

  // Animated sliding iron culvert security grille gates (responds to Gates: Open/Closed!)
  let leftGrille: THREE.Group | null = null;
  let rightGrille: THREE.Group | null = null;
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(sx * 2.02, 0.55, 0.58);
    const frameTop = createBeveledAmeBlockMesh(1.98, 0.16, 0.16, palette.steelTrim, palette, {
      noEdges: true,
    });
    frameTop.position.set(-sx * 0.99, 3.65, 0);
    hinge.add(frameTop);

    const frameMid = createBeveledAmeBlockMesh(1.98, 0.14, 0.14, palette.steelTrim, palette, {
      noEdges: true,
    });
    frameMid.position.set(-sx * 0.99, 1.85, 0);
    hinge.add(frameMid);

    for (let b = 0; b < 5; b++) {
      const bx = -sx * (0.22 + b * 0.39);
      const bar = createBeveledAmeDrumMesh(0.05, 0.05, 3.8, palette.slateDark, palette, {
        radialSegs: 8,
        noEdges: true,
      });
      bar.position.set(bx, 1.9, 0);
      hinge.add(bar);
    }
    baseLayer.add(hinge);
    if (sx < 0) leftGrille = hinge;
    else rightGrille = hinge;
  }
  if (leftGrille && rightGrille) {
    animatedGates.push({ left: leftGrille, right: rightGrille, slideDistance: 1.45 });
  }

  // Front grated inspection footbridge crossing the shallow spillway
  const footbridge = createAmeCatwalkBalcony(palette, 5.4, 1.35);
  footbridge.position.set(0, 1.05, 1.85);
  baseLayer.add(footbridge);
  root.add(baseLayer);

  // 2. Overhead Catwalk, Spinning Exhaust Turbine Fan, Heavy Drain Pipes & Hazard Beacons
  const topLayer = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const topWalk = createAmeCatwalkBalcony(palette, 10.6, 1.55);
  topWalk.position.set(0, 7.12, 0.55);
  topLayer.add(topWalk);

  const fanUnit = createAmeExhaustFanUnit(palette, 1.85, 1.65, 0.88);
  fanUnit.group.position.set(-3.85, 3.65, 0.95);
  topLayer.add(fanUnit.group);

  const rightPipes = createAmePipeBundle(palette, {
    count: 3,
    bottomY: 0.45,
    topY: 7.4,
    radius: 0.22,
    spacing: 0.52,
    staggerTop: true,
    useVerdigris: true,
  });
  rightPipes.position.set(4.15, 0, 0.92);
  topLayer.add(rightPipes);

  const plaque = createAmeKanjiPlaque(palette, 1.3);
  plaque.position.set(0, 6.1, 0.88);
  topLayer.add(plaque);

  for (const sx of [-1, 1]) {
    const hazard = makeAmeMesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      sx < 0 ? palette.crimsonBeacon : palette.amberGlow,
      palette,
      { noEdges: true },
    );
    hazard.position.set(sx * 2.65, 6.25, 0.95);
    topLayer.add(hazard);
    animatedBeacons.push(hazard);
  }

  animatedHooks.push((t: number) => {
    fanUnit.fanRotor.rotation.z = -t * 3.8;
  });

  root.add(topLayer);
  return { root, explodeLayers, animatedGates, animatedBeacons, animatedHooks };
}
