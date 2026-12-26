import * as THREE from 'three';
import { AmePieceId } from './narutoKitSpecs';
import { AmeMaterialPalette } from './ameMaterials';
import {
  addAmeChamferedCornerArmor,
  addAmeCorbelledEaveBand,
  addVerticalFacadeRibs,
  createAmeBollard,
  createAmeCableReel,
  createAmeCargoCrate,
  createAmeCatwalkBalcony,
  createAmeCondenserDome,
  createAmeCorrugatedAwning,
  createAmeCrestMedallion,
  createAmeExhaustFanUnit,
  createAmeGargoyleFaceBalcony,
  createAmeGothicCrown,
  createAmeIndustrialChimney,
  createAmeIndustrialColumn,
  createAmeIndustrialPipeRun,
  createAmeKanjiPlaque,
  createAmeLightningSpire,
  createAmeNeonBillboardBox,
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
import {
  buildBatteredBastionAdminHall,
  buildCylindricalApartmentTower,
  buildElevatedTowerSkybridge,
  buildExternalStairCatwalkPack,
  buildExternalStairTenementBlock,
  buildIndustrialWaterSiloTower,
  buildModularPipeJunctionPack,
  buildNarrowPipeTenementTower,
  buildRooftopWaterTankMachineryPack,
  buildWaterProcessingFactory,
} from './buildHiddenRainExpansionPieces';
import {
  buildCantileverGantryTurbineSpire,
  buildPagodaSkirtPipeSpire,
  buildPipeOrganCrownTower,
  buildSteppedPipeNeedleSpire,
  buildTwinBridgePipeCitadel,
} from './buildHiddenRainAnimeSpires';
import {
  buildAkatsukiPerchArch,
  buildCanalUmbrellaMarket,
  buildHanzoSalamanderBastion,
  buildInfiltrationCanalLock,
  buildKonanPaperShrineTower,
  buildOverheadCableStation,
  buildSewerTunnelPortal,
  buildSixPathsStasisTower,
} from './buildHiddenRainLandmarksPack';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';

function trackLayer(
  explodeLayers: ExplodeLayerEntry[],
  obj: THREE.Object3D,
  lift: number,
): THREE.Object3D {
  explodeLayers.push({ obj, baseY: obj.position.y, lift });
  return obj;
}

function addFacadeWindowBand(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  width: number,
  height: number,
  depth: number,
  yCenter: number,
): void {
  // Recessed industrial concrete window bay band (uses weathered concrete + warm tungsten panes)
  const band = createBeveledAmeBlockMesh(width, height, depth, palette.windowSlit, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.015,
    noEdges: true,
  });
  band.position.y = yCenter;
  parent.add(band);

  // Heavy weathered concrete floor cornice & overhanging Pain-era drip-eave lintel framing the recessed windows
  const sill = createBeveledAmeBlockMesh(
    width + 0.22,
    0.15,
    depth + 0.22,
    palette.slateLight,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.015, noEdges: true },
  );
  sill.position.y = yCenter - (height * 0.5 + 0.04);
  parent.add(sill);

  const lintel = createBeveledAmeBlockMesh(
    width + 0.34,
    0.18,
    depth + 0.34,
    palette.slateDark,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.02 },
  );
  lintel.position.y = yCenter + (height * 0.5 + 0.06);
  parent.add(lintel);

  const lintelRim = createBeveledAmeBlockMesh(
    width + 0.38,
    0.06,
    depth + 0.38,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.02, bevelSize: 0.01, noEdges: true },
  );
  lintelRim.position.y = yCenter + (height * 0.5 + 0.16);
  parent.add(lintelRim);

  // Chamfered corner steel window-bay corner mullions
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cornerMullion = createBeveledAmeBlockMesh(
        0.24,
        height + 0.24,
        0.24,
        palette.steelTrim,
        palette,
        { cornerRadius: 0.04, bevelSize: 0.02, noEdges: true },
      );
      cornerMullion.position.set(sx * (width * 0.5 + 0.02), yCenter, sz * (depth * 0.5 + 0.02));
      parent.add(cornerMullion);
    }
  }

  // Thick concrete piers between windows so walls read as industrial concrete rather than glass curtain walls
  const ribCount = Math.max(3, Math.round(Math.max(width, depth) / 1.85));
  addVerticalFacadeRibs(
    parent,
    palette,
    width,
    height + 0.18,
    depth,
    yCenter,
    ribCount,
    0.28,
    palette.slateConcrete,
  );
}

function addCornerPillars(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  hx: number,
  hz: number,
  height: number,
  yCenter: number,
  colW = 0.34,
): void {
  const collarCount = Math.max(1, Math.min(4, Math.floor(height / 3.4)));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = createAmeIndustrialColumn(palette, height, colW, colW);
      col.position.set(sx * hx, yCenter, sz * hz);
      parent.add(col);

      // Bolted horizontal corner-armor collar brackets along each corner pilaster
      for (let c = 1; c <= collarCount; c++) {
        const cy = yCenter - height * 0.5 + (c / (collarCount + 1)) * height;
        const collar = createBeveledAmeBlockMesh(
          colW + 0.14,
          0.14,
          colW + 0.14,
          palette.steelTrim,
          palette,
          { cornerRadius: 0.03, bevelSize: 0.015, noEdges: true },
        );
        collar.position.set(sx * hx, cy, sz * hz);
        parent.add(collar);
      }
    }
  }
}

function addRooftopMechanicalCrown(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  topY: number,
  w: number,
  d: number,
  opts: {
    withSpire?: boolean;
    beaconOut?: THREE.Mesh[];
    hooksOut?: Array<(t: number) => void>;
    withDome?: boolean;
    withTank?: boolean;
    pitchedRoof?: boolean;
    seed?: number;
  } = {},
): void {
  // Pain-era corbel-braced overhanging concrete eave cornice directly below the rooftop parapet
  addAmeCorbelledEaveBand(parent, palette, w, d, topY - 0.14, 0.42, {
    slabH: 0.4,
    bracesPerFace: Math.max(2, Math.min(3, Math.round(Math.max(w, d) / 3.0))),
  });

  const parapetH = 0.34;
  const parapet = createBeveledAmeBlockMesh(w, parapetH, d, palette.slateDark, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.025,
  });
  parapet.position.y = topY + parapetH * 0.5 - 0.08;
  parent.add(parapet);

  const deckY = topY + parapetH - 0.08;

  if (opts.pitchedRoof) {
    const pitchH = Math.min(2.1, Math.max(1.15, Math.min(w, d) * 0.34));
    const gable = createAmePitchedRoofCap(palette, w * 0.94, pitchH, d * 0.94, {
      ridgeSkew: (opts.seed ?? 1) % 2 === 0 ? 0.3 : 0.7,
      mat: (opts.seed ?? 0) % 3 === 0 ? palette.rustCorrugated : palette.corrugatedZinc,
    });
    gable.position.y = deckY - 0.04;
    parent.add(gable);
  } else if (opts.withDome !== false) {
    const pentW = Math.max(1.4, w * 0.44);
    const pentD = Math.max(1.3, d * 0.42);
    const accessHut = createAmeRooftopAccessHut(palette, pentW, 1.55, pentD);
    accessHut.position.set(-w * 0.16, deckY - 0.04, -d * 0.12);
    parent.add(accessHut);
  }

  if (opts.withTank !== false) {
    const tankR = Math.min(0.68, Math.min(w, d) * 0.18);
    const tank = createAmeRooftopWaterTank(palette, {
      radius: tankR,
      tankH: 1.35,
      legH: 0.62,
      mat: (opts.seed ?? 1) % 2 === 0 ? palette.pipeVerdigris : palette.rivetedSteel,
      withLadder: tankR >= 0.48,
    });
    tank.position.set(w * 0.22, deckY - 0.04, d * 0.16);
    parent.add(tank);
  }

  // Rooftop vent louvers box + staggered triple verdigris/steel exhaust pipe chimneys (1:1 Amegakure rooftop silhouette)
  const hvac = createBeveledAmeBlockMesh(
    Math.min(1.5, w * 0.28),
    0.72,
    Math.min(1.2, d * 0.24),
    palette.corrugatedDark,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.02 },
  );
  hvac.position.set(-w * 0.18, deckY + 0.32, d * 0.22);
  parent.add(hvac);

  for (const [ox, oz, hStack, mat] of [
    [-0.4, 0, 1.72, palette.pipeVerdigris],
    [0.02, -0.1, 1.48, palette.pipeMetal],
    [0.42, 0.06, 1.18, palette.pipeVerdigris],
  ] as const) {
    const stack = createBeveledAmeDrumMesh(0.11, 0.145, hStack, mat, palette, {
      radialSegs: 10,
      bevel: 0.015,
    });
    stack.position.set(-w * 0.18 + ox, deckY + 0.28 + hStack * 0.5, d * 0.22 + oz);
    parent.add(stack);
  }

  // Hooked corner verdigris vent elbow pipe rising cleanly off the overhanging concrete slab
  const hookX = w * 0.38;
  const hookZ = -d * 0.34;
  const ventHook = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(hookX, deckY - 0.06, hookZ),
      new THREE.Vector3(hookX, deckY + 1.28, hookZ),
      new THREE.Vector3(hookX - 0.38, deckY + 1.28, hookZ),
      new THREE.Vector3(hookX - 0.38, deckY + 0.92, hookZ),
    ],
    0.11,
    { mat: palette.pipeVerdigris, flangeCount: 2, radialSegs: 8 },
  );
  parent.add(ventHook);

  if (opts.withSpire) {
    // Compact bundled 4-pipe verdigris organ cluster hugging the base of the lightning mast
    const spireX = 0;
    const spireZ = -d * 0.18;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pH = i % 2 === 0 ? 2.45 : 1.95;
      const organPipe = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(spireX + Math.cos(a) * 0.42, deckY - 0.04, spireZ + Math.sin(a) * 0.42),
          new THREE.Vector3(spireX + Math.cos(a) * 0.24, deckY + pH, spireZ + Math.sin(a) * 0.24),
        ],
        0.1,
        { mat: i % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal, flangeCount: 2, radialSegs: 8 },
      );
      parent.add(organPipe);
    }

    const spire = createAmeLightningSpire(palette, 4.4, 0.24);
    spire.group.position.set(spireX, deckY - 0.05, spireZ);
    // Angled Pain-era thin antenna spars with tip insulator spheres
    for (const [cy, span, tilt] of [
      [1.85, 2.05, 0.14],
      [2.85, 1.45, -0.11],
    ] as const) {
      const spar = new THREE.Group();
      spar.position.set(0, cy, 0);
      spar.rotation.z = tilt;
      const rod = makeAmeMesh(
        new THREE.CylinderGeometry(0.032, 0.032, span, 6),
        palette.steelTrim,
        palette,
        { noEdges: true },
      );
      rod.rotation.z = Math.PI / 2;
      spar.add(rod);
      for (const sx of [-1, 1]) {
        const ball = makeAmeMesh(new THREE.SphereGeometry(0.07, 6, 6), palette.steelTrim, palette, {
          noEdges: true,
        });
        ball.position.x = sx * (span * 0.5);
        spar.add(ball);
      }
      spire.group.add(spar);
    }
    parent.add(spire.group);
    if (opts.beaconOut) opts.beaconOut.push(spire.beaconMesh);

    if (opts.hooksOut) {
      const spinHub = new THREE.Group();
      spinHub.position.set(spireX, deckY + 3.05, spireZ);
      const bar = createBeveledAmeBlockMesh(1.45, 0.07, 0.09, palette.steelTrim, palette, {
        noEdges: true,
      });
      spinHub.add(bar);
      for (const sx of [-1, 1]) {
        const cup = createBeveledAmeDrumMesh(0.11, 0.08, 0.16, palette.cyanBeacon, palette, {
          noEdges: true,
        });
        cup.position.set(sx * 0.68, 0.08, 0);
        spinHub.add(cup);
      }
      parent.add(spinHub);
      const phase = (opts.seed ?? 1) * 0.6;
      opts.hooksOut.push((t: number) => {
        spinHub.rotation.y = t * 1.45 + phase;
      });
    }
  }
}

function addTowerWallPipes(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  wallX: number,
  wallZ: number,
  bottomY: number,
  topY: number,
  side: 'left' | 'right' | 'back' | 'front',
  radius = 0.18,
  mat?: THREE.Material,
): void {
  const dir =
    side === 'left'
      ? new THREE.Vector3(1, 0, 0)
      : side === 'right'
        ? new THREE.Vector3(-1, 0, 0)
        : side === 'front'
          ? new THREE.Vector3(0, 0, -1)
          : new THREE.Vector3(0, 0, 1);

  const outOffset = -radius * 0.85;
  const x0 = wallX + (side === 'left' ? -outOffset : side === 'right' ? outOffset : 0);
  const z0 = wallZ + (side === 'front' ? -outOffset : side === 'back' ? outOffset : 0);

  const p0 = new THREE.Vector3(x0 + dir.x * 0.45, Math.max(0.25, bottomY), z0 + dir.z * 0.45);
  const p1 = new THREE.Vector3(x0, bottomY + 0.55, z0);
  const p2 = new THREE.Vector3(x0, (bottomY + topY) * 0.5, z0);
  const p3 = new THREE.Vector3(x0, topY - 0.4, z0);
  const p4 = new THREE.Vector3(x0 + dir.x * 0.48, topY - 0.1, z0 + dir.z * 0.48);

  const run = createAmeIndustrialPipeRun(palette, [p0, p1, p2, p3, p4], radius, {
    mat: mat ?? palette.pipeMetal,
    flangeCount: Math.max(3, Math.round((topY - bottomY) / 3.2)),
    bracketDir: dir,
    bracketLength: radius * 2.5,
  });
  parent.add(run);
}

// =====================================================================
// LANDMARKS (4)
// =====================================================================

function buildPainCitadelSpire(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_01_Pain_Citadel_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  // 1. Monumental wet-cobble & dark-steel bastion plinth (grounded at y=0, 14.4m x 14.4m)
  const baseLayer = trackLayer(explodeLayers, new THREE.Group(), 0);
  const foundation = createBeveledAmeBlockMesh(14.4, 2.0, 14.4, palette.wetCobble, palette, {
    cornerRadius: 0.24,
    bevelSize: 0.1,
  });
  foundation.position.y = 1.0;
  baseLayer.add(foundation);

  // Heavy fluted lower concrete bastion skirt + angled fortress buttresses & canal portal
  const lowerBastion = createBeveledAmeBlockMesh(9.6, 6.4, 9.6, palette.slateConcrete, palette, {
    cornerRadius: 0.2,
    bevelSize: 0.1,
  });
  lowerBastion.position.y = 5.1;
  baseLayer.add(lowerBastion);

  // Sloped battered corner concrete buttress piers anchoring Pain's citadel
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const buttress = createBeveledAmeDrumMesh(1.15, 1.75, 6.2, palette.slateDark, palette, {
        radialSegs: 4,
        bevel: 0.08,
      });
      buttress.rotation.y = Math.PI / 4;
      buttress.position.set(sx * 4.85, 4.95, sz * 4.85);
      baseLayer.add(buttress);
    }
  }

  addVerticalFacadeRibs(baseLayer, palette, 9.6, 6.5, 9.6, 5.1, 5, 0.34, palette.steelTrim);
  addFacadeWindowBand(baseLayer, palette, 9.75, 1.35, 9.75, 6.3);
  addCornerPillars(baseLayer, palette, 4.8, 4.8, 6.6, 5.15, 0.58);
  addAmeCorbelledEaveBand(baseLayer, palette, 9.6, 9.6, 8.15, 0.52, {
    slabH: 0.48,
    bracesPerFace: 4,
    withParapet: true,
  });

  // Entry portal hood + Amegakure rain medallion crest
  const entryHood = createBeveledAmeBlockMesh(4.2, 3.8, 1.35, palette.rivetedSteel, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  entryHood.position.set(0, 3.5, 4.85);
  baseLayer.add(entryHood);

  const portalVoid = createBeveledAmeBlockMesh(2.6, 3.0, 0.7, palette.portalVoid, palette, {
    noEdges: true,
  });
  portalVoid.position.set(0, 3.0, 5.25);
  baseLayer.add(portalVoid);

  const frontAwning = createAmeCorrugatedAwning(palette, 4.8, 1.75, 0.24);
  frontAwning.position.set(0, 4.95, 5.65);
  baseLayer.add(frontAwning);

  const mainCrest = createAmeCrestMedallion(palette, 1.0);
  mainCrest.position.set(0, 6.95, 5.18);
  baseLayer.add(mainCrest);

  for (const sx of [-1, 1]) {
    const bannerHolder = createBeveledAmeBlockMesh(1.3, 0.24, 0.55, palette.steelTrim, palette);
    bannerHolder.position.set(sx * 3.3, 7.65, 4.95);
    baseLayer.add(bannerHolder);

    const banner = makeAmeMesh(
      new THREE.PlaneGeometry(1.1, 3.3),
      palette.rainBanner,
      palette,
      { noEdges: true },
    );
    banner.position.set(sx * 3.3, 5.9, 5.06);
    baseLayer.add(banner);
  }
  root.add(baseLayer);

  // 2. Slender Fluted Pipe-Organ Mid Shaft (~16m span) + Pale-Stone Hooded Gargoyle Tongue Balconies
  const midLayer = trackLayer(explodeLayers, new THREE.Group(), 2.4);
  const midCore = createBeveledAmeBlockMesh(7.0, 15.6, 7.0, palette.slateConcrete, palette, {
    cornerRadius: 0.18,
    bevelSize: 0.09,
  });
  midCore.position.y = 15.8;
  midLayer.add(midCore);

  addVerticalFacadeRibs(midLayer, palette, 7.0, 15.6, 7.0, 15.8, 4, 0.3, palette.rivetedSteel);
  addFacadeWindowBand(midLayer, palette, 7.15, 1.45, 7.15, 11.4);
  addCornerPillars(midLayer, palette, 3.5, 3.5, 15.8, 15.8, 0.52);
  addAmeChamferedCornerArmor(midLayer, palette, 7.0, 7.0, 8.1, 15.4, {
    pilasterW: 0.54,
    collarCount: 4,
  });
  addAmeCorbelledEaveBand(midLayer, palette, 7.0, 7.0, 23.3, 0.58, {
    slabH: 0.52,
    bracesPerFace: 3,
    withParapet: true,
  });

  // Iconic Pain-era 5-pipe massive parallel verdigris & steel organ pipe bundles climbing all 4 flanks!
  for (let i = 0; i < 4; i++) {
    const pHolder = new THREE.Group();
    pHolder.rotation.y = (i * Math.PI) / 2;
    const bundle = createAmePipeBundle(palette, {
      count: 5,
      bottomY: 1.9,
      topY: 14.5,
      radius: 0.3,
      spacing: 0.72,
      staggerTop: true,
      useVerdigris: true,
    });
    bundle.position.z = 3.84;
    pHolder.add(bundle);

    // Bold Ref 03 corner-hugging vertical conduit elbows rising alongside gargoyle heads over the 23.3m cornice
    for (const sx of [-1, 1]) {
      const cornerElbow = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(sx * 3.15, 13.6, 3.68),
          new THREE.Vector3(sx * 3.15, 22.1, 3.68),
          new THREE.Vector3(sx * 2.72, 23.6, 2.86),
        ],
        0.27,
        { mat: sx > 0 ? palette.pipeVerdigris : palette.pipeMetal, flangeMat: palette.steelTrim, flangeCount: 5 },
      );
      pHolder.add(cornerElbow);
    }

    if (i % 2 === 1) {
      const plaque = createAmeKanjiPlaque(palette, 1.65);
      plaque.position.set(2.1, 22.4, 3.58);
      pHolder.add(plaque);
    }
    midLayer.add(pHolder);
  }

  // Four projecting stepped plum-stone corner turret brackets framing the gargoyle shoulders (Ref 03!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cornerShoulder = createBeveledAmeBlockMesh(
        1.28,
        2.05,
        1.28,
        palette.gargoyleBronze,
        palette,
        { cornerRadius: 0.08, bevelSize: 0.04 },
      );
      cornerShoulder.position.set(sx * 3.3, 22.65, sz * 3.3);
      midLayer.add(cornerShoulder);
    }
  }

  for (const sx of [-1, 1]) {
    addTowerWallPipes(midLayer, palette, sx * 3.6, 1.95, 2.0, 23.4, sx > 0 ? 'right' : 'left', 0.34, palette.pipeVerdigris);
    addTowerWallPipes(midLayer, palette, sx * 3.6, -1.95, 2.0, 23.4, sx > 0 ? 'right' : 'left', 0.32, palette.pipeCopperRust);

    midLayer.add(
      createAmeUtilityCables(
        palette,
        new THREE.Vector3(sx * 3.35, 19.6, 2.5),
        new THREE.Vector3(sx * 4.65, 8.2, 4.65),
        1.5,
        2,
      ),
    );
  }

  // Four monumental Ref 03 Alternating Gargoyle Balconies facing N/S (horned + 4-pipe clamps) & E/W (tongued profile + cheek stripes)
  for (let i = 0; i < 4; i++) {
    const rotY = (i * Math.PI) / 2;
    const holder = new THREE.Group();
    holder.rotation.y = rotY;
    const face = createAmeGargoyleFaceBalcony(palette, 4.35, 4.45, {
      variant: i % 2 === 0 ? 'hornedClamp' : 'tonguedStriped',
    });
    face.position.set(0, 18.2, 3.58);
    holder.add(face);
    midLayer.add(holder);
  }
  root.add(midLayer);

  // 3. Stepped Belfry & Towering Fluted Pipe-Organ Gothic Crown (up to ~43.2m! Ref 03 weathered plum masonry)
  const crownLayer = trackLayer(explodeLayers, new THREE.Group(), 4.6);
  const upperBlock = createBeveledAmeBlockMesh(4.9, 7.2, 4.9, palette.gargoyleBronze, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.08,
  });
  upperBlock.position.y = 26.8;
  crownLayer.add(upperBlock);

  addVerticalFacadeRibs(crownLayer, palette, 4.9, 7.2, 4.9, 26.8, 4, 0.22, palette.steelTrim);
  addFacadeWindowBand(crownLayer, palette, 5.06, 1.3, 5.06, 27.0);
  addCornerPillars(crownLayer, palette, 2.45, 2.45, 7.3, 26.8, 0.38);
  addAmeChamferedCornerArmor(crownLayer, palette, 4.9, 4.9, 23.3, 7.0, {
    pilasterW: 0.44,
    collarCount: 2,
  });
  addAmeCorbelledEaveBand(crownLayer, palette, 4.9, 4.9, 30.2, 0.5, {
    slabH: 0.46,
    bracesPerFace: 3,
  });

  // All 4 upper crown faces: framed crimson/plum kanji plaques + flanking vertical organ-pipe stacks (Ref 03!)
  for (let i = 0; i < 4; i++) {
    const faceGrp = new THREE.Group();
    faceGrp.rotation.y = (i * Math.PI) / 2;

    const crownPlaque = createAmeKanjiPlaque(palette, 1.92);
    crownPlaque.position.set(0, 29.0, 2.66);
    faceGrp.add(crownPlaque);

    // Twin tight 3-pipe vertical organ stacks climbing below & beside the kanji frieze on every face
    for (const sx of [-1, 1]) {
      const upperPipeStack = createAmePipeBundle(palette, {
        count: 3,
        bottomY: 23.4,
        topY: i % 2 === 0 ? 30.15 : 29.4,
        radius: 0.19,
        spacing: 0.44,
        staggerTop: true,
        useVerdigris: i % 2 === 0,
      });
      upperPipeStack.position.set(sx * 1.48, 0, 2.62);
      faceGrp.add(upperPipeStack);
    }
    crownLayer.add(faceGrp);
  }

  const skyCatwalk = createAmeCatwalkBalcony(palette, 5.4, 1.4);
  skyCatwalk.position.set(0, 29.8, 2.6);
  crownLayer.add(skyCatwalk);

  const gothicCrown = createAmeGothicCrown(palette, 2.45, 11.2);
  gothicCrown.group.position.y = 30.3;
  crownLayer.add(gothicCrown.group);
  animatedBeacons.push(gothicCrown.beaconMesh);

  // Rotating rain-radar sensor wing assembly near peak
  const radarRing = new THREE.Group();
  radarRing.position.y = 39.2;
  const bar = createBeveledAmeBlockMesh(4.2, 0.14, 0.18, palette.steelTrim, palette, {
    noEdges: true,
  });
  radarRing.add(bar);
  for (const sx of [-1, 1]) {
    const pod = createBeveledAmeDrumMesh(0.22, 0.18, 0.42, palette.crimsonBeacon, palette, {
      noEdges: true,
    });
    pod.position.set(sx * 2.0, 0.14, 0);
    radarRing.add(pod);
    animatedBeacons.push(pod);
  }
  crownLayer.add(radarRing);
  animatedHooks.push((t: number) => {
    radarRing.rotation.y = t * 0.9;
  });

  root.add(crownLayer);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons,
    animatedHooks,
  };
}

function buildSurveillanceClockTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_02_Surveillance_Clock_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(9.2, 1.5, 9.2, palette.wetCobble, palette, {
    cornerRadius: 0.2,
    bevelSize: 0.08,
  });
  plinth.position.y = 0.75;
  base.add(plinth);

  const lowerShaft = createBeveledAmeBlockMesh(6.2, 9.4, 6.2, palette.slateConcrete, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.08,
  });
  lowerShaft.position.y = 6.0;
  base.add(lowerShaft);
  addVerticalFacadeRibs(base, palette, 6.2, 9.4, 6.2, 6.0, 4, 0.26, palette.steelTrim);
  addCornerPillars(base, palette, 3.1, 3.1, 9.5, 6.05, 0.46);
  addFacadeWindowBand(base, palette, 6.36, 1.4, 6.36, 7.2);
  addAmeCorbelledEaveBand(base, palette, 6.2, 6.2, 10.55, 0.46, {
    slabH: 0.44,
    bracesPerFace: 3,
    withParapet: true,
  });

  // Twin side 3-pipe verdigris organ stacks climbing the lower surveillance bastion
  for (const sx of [-1, 1]) {
    const sideBundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 1.4,
      topY: 10.4,
      radius: 0.2,
      spacing: 0.5,
      staggerTop: true,
      useVerdigris: true,
    });
    sideBundle.rotation.y = (sx * Math.PI) / 2;
    sideBundle.position.set(sx * 3.3, 0, 0);
    base.add(sideBundle);
  }

  const doorPortal = createBeveledAmeBlockMesh(2.4, 2.8, 0.9, palette.portalVoid, palette, {
    noEdges: true,
  });
  doorPortal.position.set(0, 2.8, 2.98);
  base.add(doorPortal);
  const awning = createAmeCorrugatedAwning(palette, 3.6, 1.45, 0.24);
  awning.position.set(0, 4.35, 3.65);
  base.add(awning);
  root.add(base);

  const mid = trackLayer(explodeLayers, new THREE.Group(), 2.0);
  const upperShaft = createBeveledAmeBlockMesh(5.0, 10.2, 5.0, palette.rivetedSteel, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.07,
  });
  upperShaft.position.y = 15.6;
  mid.add(upperShaft);
  addVerticalFacadeRibs(mid, palette, 5.0, 10.2, 5.0, 15.6, 4, 0.22, palette.steelTrim);
  addAmeChamferedCornerArmor(mid, palette, 5.0, 5.0, 10.55, 10.0, {
    pilasterW: 0.42,
    collarCount: 3,
  });
  addAmeCorbelledEaveBand(mid, palette, 5.0, 5.0, 20.55, 0.44, {
    slabH: 0.42,
    bracesPerFace: 2,
  });

  // 4-sided steel Amegakure tower clock & chakra-rain sensor dials
  for (let i = 0; i < 4; i++) {
    const faceGrp = new THREE.Group();
    faceGrp.rotation.y = (i * Math.PI) / 2;
    const bezel = createBeveledAmeDrumMesh(1.38, 1.46, 0.36, palette.gargoyleBronze, palette, {
      radialSegs: 24,
    });
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, 17.6, 2.55);
    faceGrp.add(bezel);

    const ring = makeAmeMesh(
      new THREE.TorusGeometry(1.28, 0.11, 10, 28),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    ring.position.set(0, 17.6, 2.74);
    faceGrp.add(ring);

    const dial = makeAmeMesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.14, 24),
      palette.slateDark,
      palette,
      { noEdges: true },
    );
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, 17.6, 2.68);
    faceGrp.add(dial);

    const glowRing = makeAmeMesh(
      new THREE.TorusGeometry(0.95, 0.04, 8, 24),
      palette.cyanBeacon,
      palette,
      { noEdges: true },
    );
    glowRing.position.set(0, 17.6, 2.76);
    faceGrp.add(glowRing);

    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      const isMajor = h % 3 === 0;
      const tick = createBeveledAmeBlockMesh(
        isMajor ? 0.1 : 0.06,
        isMajor ? 0.22 : 0.14,
        0.06,
        isMajor ? palette.cyanBeacon : palette.steelTrim,
        palette,
        { noEdges: true },
      );
      tick.position.set(Math.sin(a) * 0.94, 17.6 + Math.cos(a) * 0.94, 2.77);
      tick.rotation.z = -a;
      faceGrp.add(tick);
    }

    const hourHand = createBeveledAmeBlockMesh(0.11, 0.6, 0.06, palette.rivetedSteel, palette, {
      noEdges: true,
    });
    hourHand.position.set(-0.18, 17.76, 2.81);
    hourHand.rotation.z = 0.68;
    faceGrp.add(hourHand);

    const minHand = createBeveledAmeBlockMesh(0.08, 0.86, 0.06, palette.rivetedSteel, palette, {
      noEdges: true,
    });
    minHand.position.set(0.24, 17.85, 2.83);
    minHand.rotation.z = -0.52;
    faceGrp.add(minHand);

    const boss = makeAmeMesh(new THREE.SphereGeometry(0.15, 10, 8), palette.crimsonBeacon, palette, {
      noEdges: true,
    });
    boss.position.set(0, 17.6, 2.84);
    faceGrp.add(boss);

    mid.add(faceGrp);
  }

  for (const sx of [-1, 1]) {
    addTowerWallPipes(mid, palette, sx * 2.65, 0.9, 1.6, 20.4, sx > 0 ? 'right' : 'left', 0.22);
  }
  root.add(mid);

  const crown = trackLayer(explodeLayers, new THREE.Group(), 3.8);
  const belfry = createBeveledAmeDrumMesh(2.2, 2.55, 2.1, palette.slateDark, palette, {
    radialSegs: 8,
  });
  belfry.position.y = 21.65;
  crown.add(belfry);

  const gothicCrown = createAmeGothicCrown(palette, 2.15, 5.2);
  gothicCrown.group.position.y = 22.65;
  crown.add(gothicCrown.group);
  animatedBeacons.push(gothicCrown.beaconMesh);

  const sweep = new THREE.Group();
  sweep.position.y = 26.6;
  const arm = createBeveledAmeBlockMesh(3.4, 0.1, 0.14, palette.steelTrim, palette, {
    noEdges: true,
  });
  sweep.add(arm);
  crown.add(sweep);
  animatedHooks.push((t: number) => {
    sweep.rotation.y = -t * 1.15;
  });

  root.add(crown);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildFloodwallSluiceTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_03_Floodwall_Sluice_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const apron = createBeveledAmeBlockMesh(10.8, 1.3, 10.6, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.08,
  });
  apron.position.y = 0.65;
  base.add(apron);

  const canalPool = createBeveledAmeBlockMesh(4.6, 0.25, 10.2, palette.canalWater, palette, {
    noEdges: true,
  });
  canalPool.position.y = 1.24;
  base.add(canalPool);

  // Twin vertical dam pylons straddling central spillway
  for (const sx of [-1, 1]) {
    const pierGroup = new THREE.Group();
    pierGroup.position.x = sx * 3.65;
    const pier = createBeveledAmeBlockMesh(3.2, 11.4, 7.6, palette.slateConcrete, palette, {
      cornerRadius: 0.14,
      bevelSize: 0.07,
    });
    pier.position.set(0, 6.8, 0);
    pierGroup.add(pier);

    addVerticalFacadeRibs(pierGroup, palette, 3.2, 11.45, 7.6, 6.8, 3, 0.2);
    addFacadeWindowBand(pierGroup, palette, 3.35, 1.1, 7.75, 9.8);
    addAmeChamferedCornerArmor(pierGroup, palette, 3.2, 7.6, 1.15, 11.1, {
      pilasterW: 0.36,
      collarCount: 3,
    });
    base.add(pierGroup);

    const silo = createBeveledAmeDrumMesh(1.45, 1.55, 11.8, palette.rivetedSteel, palette, {
      radialSegs: 18,
    });
    silo.position.set(sx * 3.85, 7.1, -1.6);
    base.add(silo);
    for (const bandY of [4.2, 7.2, 10.2]) {
      const siloBand = createBeveledAmeDrumMesh(1.58, 1.58, 0.22, palette.steelTrim, palette, {
        radialSegs: 18,
        noEdges: true,
      });
      siloBand.position.set(sx * 3.85, bandY, -1.6);
      base.add(siloBand);
    }
    const dome = createAmeCondenserDome(palette, 1.45, 1.1, palette.pipeCopperRust);
    dome.position.set(sx * 3.85, 12.9, -1.6);
    base.add(dome);
  }
  root.add(base);

  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  // Central hydro-turbine paddle drum rotating in spillway
  const turbineGroup = new THREE.Group();
  turbineGroup.position.set(0, 4.4, 0.4);
  const axle = createBeveledAmeDrumMesh(0.46, 0.46, 4.6, palette.steelTrim, palette, {
    radialSegs: 14,
  });
  axle.rotation.z = Math.PI / 2;
  turbineGroup.add(axle);
  for (let i = 0; i < 6; i++) {
    const blade = createBeveledAmeBlockMesh(3.7, 0.16, 1.45, palette.pipeMetal, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
    });
    blade.rotation.x = (i / 6) * Math.PI * 2;
    turbineGroup.add(blade);
  }
  upper.add(turbineGroup);
  animatedHooks.push((t: number) => {
    turbineGroup.rotation.x = t * 1.1;
  });

  // Elevated cross-control house bridging piers
  const bridgeHouse = createBeveledAmeBlockMesh(10.2, 3.4, 4.8, palette.rivetedSteel, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  bridgeHouse.position.y = 13.6;
  upper.add(bridgeHouse);
  addFacadeWindowBand(upper, palette, 10.35, 1.15, 4.95, 13.8);
  addAmeChamferedCornerArmor(upper, palette, 10.2, 4.8, 11.9, 3.4, {
    pilasterW: 0.36,
    collarCount: 1,
  });

  // Twin steam pipes + gantry spire reaching ~18.4m
  addRooftopMechanicalCrown(upper, palette, 15.3, 9.6, 4.4, {
    withSpire: true,
    beaconOut: animatedBeacons,
    withTank: true,
    withDome: false,
  });
  // Top height ~18.4m
  const tallStack = createBeveledAmeDrumMesh(0.45, 0.56, 3.1, palette.pipeCopperRust, palette);
  tallStack.position.set(-2.4, 16.85, -0.6);
  upper.add(tallStack);

  const steam = createAmeSteamCluster(palette, 2.2, 1.8, 1.2, 3);
  steam.position.set(-2.4, 18.2, -0.6);
  upper.add(steam);
  root.add(upper);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildMemorialMausoleumTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_04_Memorial_Mausoleum';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.2, 1.2, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.6;
  base.add(plinth);

  const stepBase = createBeveledAmeBlockMesh(4.0, 2.8, 4.0, palette.slateDark, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  stepBase.position.y = 2.5;
  base.add(stepBase);
  addAmeCorbelledEaveBand(base, palette, 4.0, 4.0, 3.85, 0.36, {
    slabH: 0.36,
    bracesPerFace: 2,
  });

  // Shrine portal niche & crest
  const portal = createBeveledAmeBlockMesh(1.8, 2.4, 0.7, palette.portalVoid, palette, {
    noEdges: true,
  });
  portal.position.set(0, 2.3, 1.75);
  base.add(portal);
  const hood = createAmeCorrugatedAwning(palette, 2.8, 1.15, 0.24);
  hood.position.set(0, 3.6, 2.2);
  base.add(hood);

  const crest = createAmeCrestMedallion(palette, 0.64);
  crest.position.set(0, 4.75, 2.02);
  base.add(crest);
  root.add(base);

  const obelisk = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const midShaft = createBeveledAmeBlockMesh(2.9, 6.2, 2.9, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  midShaft.position.y = 6.9;
  obelisk.add(midShaft);
  addCornerPillars(obelisk, palette, 1.45, 1.45, 6.3, 6.9, 0.3);
  addAmeChamferedCornerArmor(obelisk, palette, 2.9, 2.9, 3.85, 6.1, {
    pilasterW: 0.32,
    collarCount: 2,
  });
  addAmeCorbelledEaveBand(obelisk, palette, 2.9, 2.9, 9.9, 0.4, {
    slabH: 0.38,
    bracesPerFace: 2,
  });

  for (const sx of [-1, 1]) {
    addTowerWallPipes(obelisk, palette, sx * 1.55, 0.3, 1.4, 10.6, sx > 0 ? 'right' : 'left', 0.16);
    const sconce = makeAmeMesh(new THREE.SphereGeometry(0.2, 10, 8), palette.amberGlow, palette, {
      noEdges: true,
    });
    sconce.position.set(sx * 1.45, 3.9, 2.15);
    const arm = createBeveledAmeBlockMesh(0.14, 0.14, 0.45, palette.steelTrim, palette, {
      noEdges: true,
    });
    arm.position.set(sx * 1.45, 3.9, 1.98);
    obelisk.add(arm);
    obelisk.add(sconce);
    animatedBeacons.push(sconce);
  }

  const spireCap = createBeveledAmeDrumMesh(0.9, 1.55, 2.4, palette.rivetedSteel, palette, {
    radialSegs: 16,
  });
  spireCap.position.y = 11.1;
  obelisk.add(spireCap);

  const spire = createAmeLightningSpire(palette, 2.9, 0.28);
  spire.group.position.y = 12.25;
  obelisk.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);
  root.add(obelisk);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// TERRACES (3)
// =====================================================================

function buildCanalPylonTerrace(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_05_Canal_Pylon_Terrace';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const foot = createBeveledAmeBlockMesh(11.4, 0.9, 11.4, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  foot.position.y = 0.45;
  lower.add(foot);

  // Twin side piers leaving central spillway arch underneath
  for (const sx of [-1, 1]) {
    const pier = createBeveledAmeBlockMesh(3.4, 4.4, 10.6, palette.slateConcrete, palette, {
      cornerRadius: 0.12,
      bevelSize: 0.06,
    });
    pier.position.set(sx * 3.85, 3.0, 0);
    lower.add(pier);
  }
  const waterStrip = createBeveledAmeBlockMesh(4.4, 0.24, 11.0, palette.canalWater, palette, {
    noEdges: true,
  });
  waterStrip.position.y = 0.92;
  lower.add(waterStrip);
  root.add(lower);

  const deck = trackLayer(explodeLayers, new THREE.Group(), 1.6);
  const upperSlab = createBeveledAmeBlockMesh(11.2, 1.0, 11.0, palette.rivetedSteel, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  upperSlab.position.y = 5.45;
  deck.add(upperSlab);

  const cobbleTop = createBeveledAmeBlockMesh(10.4, 0.16, 10.2, palette.wetCobble, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.03,
    noEdges: true,
  });
  cobbleTop.position.y = 5.98;
  deck.add(cobbleTop);

  const catwalk = createAmeCatwalkBalcony(palette, 10.6, 1.4);
  catwalk.position.set(0, 5.45, 5.8);
  deck.add(catwalk);

  // Four corner floodlight posts bringing height up to ~7.6m
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = createAmeIndustrialColumn(palette, 1.65, 0.24, 0.24);
      post.position.set(sx * 4.7, 6.75, sz * 4.7);
      deck.add(post);
      const lamp = makeAmeMesh(new THREE.SphereGeometry(0.18, 10, 8), palette.amberGlow, palette, {
        noEdges: true,
      });
      lamp.position.set(sx * 4.7, 7.62, sz * 4.7);
      deck.add(lamp);
      animatedBeacons.push(lamp);
    }
  }

  addTowerWallPipes(deck, palette, 5.5, 0, 1.0, 5.4, 'right', 0.26, palette.pipeCopperRust);
  addTowerWallPipes(deck, palette, -5.5, 0, 1.0, 5.4, 'left', 0.26, palette.pipeMetal);
  root.add(deck);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildPipeViaductTerrace(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_06_Pipe_Viaduct_Terrace';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const foot = createBeveledAmeBlockMesh(11.4, 0.85, 5.6, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  foot.position.y = 0.42;
  lower.add(foot);

  const wall = createBeveledAmeBlockMesh(11.0, 4.4, 4.6, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  wall.position.y = 2.95;
  lower.add(wall);
  for (const sx of [-4.2, 0, 4.2]) {
    const col = createAmeIndustrialColumn(palette, 4.8, 0.4, 0.4);
    col.position.set(sx, 3.0, 2.32);
    lower.add(col);
  }
  root.add(lower);

  const top = trackLayer(explodeLayers, new THREE.Group(), 1.5);
  const deck = createBeveledAmeBlockMesh(11.3, 0.65, 5.2, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  deck.position.y = 5.35;
  top.add(deck);

  const catwalk = createAmeCatwalkBalcony(palette, 10.6, 1.2);
  catwalk.position.set(0, 5.35, 2.9);
  top.add(catwalk);

  // Dual giant horizontal trunk conduits running across terrace top
  for (const [pz, mat] of [
    [-1.2, palette.pipeCopperRust],
    [-0.2, palette.pipeMetal],
  ] as const) {
    const run = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(-5.3, 6.25, pz),
        new THREE.Vector3(0, 6.25, pz),
        new THREE.Vector3(5.3, 6.25, pz),
      ],
      0.38,
      { mat, flangeCount: 5, bracketDir: new THREE.Vector3(0, -1, 0), bracketLength: 0.75 },
    );
    top.add(run);
  }

  // Valve junction pedestal reaching ~7.4m
  const valveStand = createBeveledAmeDrumMesh(0.55, 0.65, 1.75, palette.steelTrim, palette);
  valveStand.position.set(-2.4, 6.52, -1.2);
  top.add(valveStand);
  root.add(top);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildFloodedCourtyardBasin(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_07_Flooded_Courtyard_Basin';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plaza = createBeveledAmeBlockMesh(11.4, 0.6, 11.4, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  plaza.position.y = 0.3;
  base.add(plaza);

  const waterPool = createBeveledAmeBlockMesh(7.6, 0.22, 7.6, palette.canalWater, palette, {
    noEdges: true,
  });
  waterPool.position.y = 0.54;
  base.add(waterPool);

  // Steel walkways crisscrossing flooded basin
  const walkX = createBeveledAmeBlockMesh(10.8, 0.28, 1.85, palette.steelGrate, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  walkX.position.y = 0.72;
  base.add(walkX);
  const walkZ = createBeveledAmeBlockMesh(1.85, 0.28, 10.8, palette.steelGrate, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  walkZ.position.y = 0.72;
  base.add(walkZ);
  root.add(base);

  // Corner steel pergola canopy & steam vent tower (peak ~6.8m)
  const canopy = trackLayer(explodeLayers, new THREE.Group(), 1.6);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = createAmeIndustrialColumn(palette, 3.8, 0.28, 0.28);
      col.position.set(sx * 4.5, 2.45, sz * 4.5);
      canopy.add(col);
    }
  }

  const shelterDeck = createBeveledAmeBlockMesh(4.6, 0.32, 4.6, palette.corrugatedZinc, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.03,
  });
  shelterDeck.position.set(3.1, 4.2, -3.1);
  canopy.add(shelterDeck);

  // Anchor corner shed beams down to floor so shelterDeck connects at both ends
  for (const [cx, cz] of [
    [1.1, -4.5],
    [4.5, -1.1],
    [1.1, -1.1],
  ]) {
    const col = createAmeIndustrialColumn(palette, 3.8, 0.26, 0.26);
    col.position.set(cx, 2.45, cz);
    canopy.add(col);
  }

  const chimney = createBeveledAmeDrumMesh(0.45, 0.56, 2.6, palette.pipeCopperRust, palette);
  chimney.position.set(4.1, 5.5, -4.1);
  canopy.add(chimney);

  const spire = createAmeLightningSpire(palette, 2.45, 0.24);
  spire.group.position.set(-4.5, 4.35, -4.5);
  canopy.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  const kiosk = createAmeNeonBillboardBox(palette, palette.signTea, 1.8, 0.9, 0.26);
  kiosk.position.set(3.1, 3.45, -1.05);
  canopy.add(kiosk);
  root.add(canopy);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// BUILDINGS & BARRACKS (4)
// =====================================================================

function buildAnbuTowerComplex(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_08_Anbu_Tower_Complex';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(10.8, 1.1, 10.6, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.55;
  base.add(plinth);

  const bunker = createBeveledAmeBlockMesh(8.8, 4.8, 8.6, palette.slateDark, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  bunker.position.y = 3.4;
  base.add(bunker);
  addVerticalFacadeRibs(base, palette, 8.8, 4.85, 8.6, 3.4, 4, 0.24);
  addFacadeWindowBand(base, palette, 9.0, 1.0, 8.8, 4.1);
  addCornerPillars(base, palette, 4.4, 4.3, 5.0, 3.5, 0.44);
  addAmeCorbelledEaveBand(base, palette, 8.8, 8.6, 5.75, 0.42, {
    slabH: 0.42,
    bracesPerFace: 3,
    withParapet: true,
  });

  const portal = createBeveledAmeBlockMesh(2.2, 2.5, 0.8, palette.portalVoid, palette, {
    noEdges: true,
  });
  portal.position.set(0, 2.3, 4.1);
  base.add(portal);
  const awning = createAmeCorrugatedAwning(palette, 3.8, 1.5, 0.24);
  awning.position.set(0, 3.7, 4.85);
  base.add(awning);
  root.add(base);

  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const shaft = createBeveledAmeBlockMesh(6.2, 6.8, 6.0, palette.rivetedSteel, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  shaft.position.y = 9.1;
  upper.add(shaft);
  addVerticalFacadeRibs(upper, palette, 6.2, 6.85, 6.0, 9.1, 3, 0.22);
  addFacadeWindowBand(upper, palette, 6.4, 1.25, 6.2, 9.2);
  addAmeChamferedCornerArmor(upper, palette, 6.2, 6.0, 5.75, 6.7, {
    pilasterW: 0.4,
    collarCount: 2,
  });

  const catwalk = createAmeCatwalkBalcony(palette, 6.4, 1.35);
  catwalk.position.set(0, 7.2, 3.4);
  upper.add(catwalk);

  const crest = createAmeCrestMedallion(palette, 0.72);
  crest.position.set(0, 11.1, 3.05);
  upper.add(crest);

  addTowerWallPipes(upper, palette, 3.2, 0, 1.2, 12.2, 'right', 0.22);
  addTowerWallPipes(upper, palette, -3.2, 0, 1.2, 12.2, 'left', 0.22, palette.pipeCopperRust);

  addRooftopMechanicalCrown(upper, palette, 12.5, 5.8, 5.6, {
    withSpire: true,
    beaconOut: animatedBeacons,
    hooksOut: animatedHooks,
    pitchedRoof: true,
    seed: 8,
  });
  root.add(upper);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildPipelineDepotHall(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_09_Pipeline_Depot_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.75, 5.6, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.38;
  base.add(plinth);

  const hall = createBeveledAmeBlockMesh(10.6, 5.0, 4.8, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  hall.position.y = 3.2;
  base.add(hall);
  addCornerPillars(base, palette, 5.3, 2.4, 5.2, 3.2, 0.36);
  addAmeChamferedCornerArmor(base, palette, 10.6, 4.8, 0.75, 4.9, {
    pilasterW: 0.38,
    collarCount: 2,
  });

  // Double cargo bay doors + awning
  for (const sx of [-1, 1]) {
    const door = createBeveledAmeBlockMesh(2.4, 2.9, 0.45, palette.corrugatedDark, palette);
    door.position.set(sx * 2.5, 2.2, 2.32);
    base.add(door);
  }
  const canopy = createAmeCorrugatedAwning(palette, 9.2, 1.45, 0.24);
  canopy.position.set(0, 3.9, 2.95);
  base.add(canopy);
  root.add(base);

  const roof = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  // Quonset corrugated barrel roof vault
  const vault = createBeveledAmeDrumMesh(2.45, 2.45, 10.6, palette.corrugatedZinc, palette, {
    radialSegs: 20,
  });
  vault.rotation.z = Math.PI / 2;
  vault.scale.set(0.62, 1, 1);
  vault.position.y = 5.65;
  roof.add(vault);

  // Twin oversized rooftop surge tanks & exhaust stacks reaching ~9.4m
  for (const sx of [-1, 1]) {
    const cradle = createBeveledAmeBlockMesh(2.6, 0.65, 1.5, palette.steelTrim, palette);
    cradle.position.set(sx * 2.6, 6.9, 0);
    roof.add(cradle);
    const tank = createBeveledAmeDrumMesh(0.78, 0.78, 2.8, palette.pipeCopperRust, palette);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(sx * 2.6, 7.65, 0);
    roof.add(tank);
  }
  const stack = createBeveledAmeDrumMesh(0.32, 0.42, 2.5, palette.pipeMetal, palette);
  stack.position.set(0, 8.15, -0.8);
  roof.add(stack);
  root.add(roof);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildRainBarracksBlock(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_10_Rain_Barracks_Block';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.75, 5.6, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.38;
  base.add(plinth);

  const main = createBeveledAmeBlockMesh(10.4, 6.8, 4.6, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  main.position.y = 4.1;
  base.add(main);
  addVerticalFacadeRibs(base, palette, 10.4, 6.85, 4.6, 4.1, 4, 0.22);
  addFacadeWindowBand(base, palette, 10.6, 1.2, 4.8, 5.4);
  addCornerPillars(base, palette, 5.2, 2.3, 6.9, 4.15, 0.36);
  addAmeChamferedCornerArmor(base, palette, 10.4, 4.6, 0.75, 6.7, {
    pilasterW: 0.38,
    collarCount: 2,
  });

  // Twin side 3-pipe verdigris vertical organ risers on the barracks ends
  for (const sx of [-1, 1]) {
    const sideBundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.8,
      topY: 7.4,
      radius: 0.17,
      spacing: 0.42,
      useVerdigris: sx > 0,
    });
    sideBundle.rotation.y = (sx * Math.PI) / 2;
    sideBundle.position.set(sx * 5.36, 0, 0);
    base.add(sideBundle);
  }

  const door = createBeveledAmeBlockMesh(2.0, 2.5, 0.5, palette.portalVoid, palette, {
    noEdges: true,
  });
  door.position.set(0, 1.95, 2.22);
  base.add(door);
  const awning = createAmeCorrugatedAwning(palette, 9.6, 1.4, 0.22);
  awning.position.set(0, 3.35, 2.8);
  base.add(awning);
  root.add(base);

  const crown = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  addRooftopMechanicalCrown(crown, palette, 7.5, 10.0, 4.2, {
    pitchedRoof: true,
    withTank: true,
    seed: 10,
  });
  const crest = createAmeCrestMedallion(palette, 0.65);
  crest.position.set(0, 7.0, 2.35);
  crown.add(crest);
  root.add(crown);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildSwitchyardControlPost(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_11_Switchyard_Control_Post';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.2, 0.75, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.38;
  base.add(plinth);

  const stalk = createBeveledAmeBlockMesh(3.4, 4.2, 3.4, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  stalk.position.y = 2.8;
  base.add(stalk);
  addCornerPillars(base, palette, 1.7, 1.7, 4.3, 2.85, 0.28);
  addAmeCorbelledEaveBand(base, palette, 3.4, 3.4, 4.78, 0.52, {
    slabH: 0.38,
    bracesPerFace: 2,
  });
  root.add(base);

  const cab = trackLayer(explodeLayers, new THREE.Group(), 1.6);
  const controlRoom = createBeveledAmeBlockMesh(4.6, 2.3, 4.6, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  controlRoom.position.y = 5.95;
  cab.add(controlRoom);
  addFacadeWindowBand(cab, palette, 4.75, 1.05, 4.75, 6.0);
  addAmeChamferedCornerArmor(cab, palette, 4.6, 4.6, 4.8, 2.3, {
    pilasterW: 0.3,
    collarCount: 1,
  });

  const roofCap = createBeveledAmeBlockMesh(5.0, 0.42, 5.0, palette.corrugatedZinc, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.025,
  });
  roofCap.position.y = 7.25;
  cab.add(roofCap);

  const spire = createAmeLightningSpire(palette, 2.0, 0.24);
  spire.group.position.set(1.2, 7.4, -1.0);
  cab.add(spire.group);
  animatedBeacons.push(spire.beaconMesh);

  addTowerWallPipes(cab, palette, -1.8, 0, 0.8, 6.2, 'left', 0.16);
  root.add(cab);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// HOUSES & RESIDENTIAL TOWERS (6 — all >= 7.0m)
// =====================================================================

function buildTieredSteelHighrise(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_12_Tiered_Steel_Highrise';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(10.8, 0.9, 10.8, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.45;
  lower.add(plinth);

  const blockA = createBeveledAmeBlockMesh(8.6, 7.0, 8.2, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  blockA.position.y = 4.35;
  lower.add(blockA);
  addVerticalFacadeRibs(lower, palette, 8.6, 7.05, 8.2, 4.35, 4, 0.24);
  addFacadeWindowBand(lower, palette, 8.8, 1.25, 8.4, 4.9);
  addCornerPillars(lower, palette, 4.3, 4.1, 7.1, 4.4, 0.4);
  addAmeCorbelledEaveBand(lower, palette, 8.6, 8.2, 7.75, 0.44, {
    slabH: 0.42,
    bracesPerFace: 3,
    withParapet: true,
  });

  const canopy = createAmeCorrugatedAwning(palette, 5.8, 1.4, 0.24);
  canopy.position.set(0, 3.2, 4.55);
  lower.add(canopy);
  root.add(lower);

  const mid = trackLayer(explodeLayers, new THREE.Group(), 2.0);
  const blockB = createBeveledAmeBlockMesh(6.4, 6.4, 6.0, palette.slateLight, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  blockB.position.set(-0.6, 10.95, -0.4);
  mid.add(blockB);
  addAmeChamferedCornerArmor(mid, palette, 6.4, 6.0, 7.75, 6.3, {
    pilasterW: 0.38,
    collarCount: 2,
    centerX: -0.6,
    centerZ: -0.4,
  });
  addAmeCorbelledEaveBand(mid, palette, 6.4, 6.0, 14.05, 0.42, {
    slabH: 0.4,
    bracesPerFace: 2,
    centerX: -0.6,
    centerZ: -0.4,
  });

  // Cantilevered industrial side pod typical of Amegakure skyscrapers
  const sidePod = createBeveledAmeBlockMesh(2.6, 4.2, 3.4, palette.slateConcrete, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  sidePod.position.set(3.2, 10.2, -0.4);
  mid.add(sidePod);
  const podCap = createAmePitchedRoofCap(palette, 2.8, 0.95, 3.6, { ridgeSkew: 0.72 });
  podCap.position.set(3.2, 12.25, -0.4);
  mid.add(podCap);

  const midAnchored = new THREE.Group();
  midAnchored.position.set(-0.6, 0, -0.4);
  addVerticalFacadeRibs(midAnchored, palette, 6.4, 6.45, 6.0, 10.95, 3, 0.2);
  addFacadeWindowBand(midAnchored, palette, 6.56, 1.35, 6.16, 11.2);
  mid.add(midAnchored);

  const cat = createAmeCatwalkBalcony(palette, 5.0, 1.25);
  cat.position.set(-0.6, 8.9, 3.0);
  mid.add(cat);

  // Iconic 4-pipe vertical Amegakure organ bundle climbing the highrise flanks + weathered kanji plaque
  const leftBundle = createAmePipeBundle(palette, {
    count: 4,
    bottomY: 1.0,
    topY: 14.0,
    radius: 0.21,
    spacing: 0.54,
    staggerTop: true,
    useVerdigris: true,
  });
  leftBundle.rotation.y = -Math.PI / 2;
  leftBundle.position.set(-4.08, 0, -0.4);
  mid.add(leftBundle);

  addTowerWallPipes(mid, palette, 2.7, -0.4, 1.2, 13.8, 'right', 0.22, palette.pipeCopperRust);
  root.add(mid);

  const top = trackLayer(explodeLayers, new THREE.Group(), 3.6);
  const blockC = createBeveledAmeBlockMesh(4.6, 5.0, 4.4, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  blockC.position.set(-0.6, 16.5, -0.4);
  top.add(blockC);
  addAmeChamferedCornerArmor(top, palette, 4.6, 4.4, 14.05, 4.9, {
    pilasterW: 0.32,
    collarCount: 2,
    centerX: -0.6,
    centerZ: -0.4,
  });

  const topAnchored = new THREE.Group();
  topAnchored.position.set(-0.6, 0, -0.4);
  addVerticalFacadeRibs(topAnchored, palette, 4.6, 5.05, 4.4, 16.5, 3, 0.18);
  const topWinRow = createAmeWarmWindowRow(palette, 3.6, 2, { winW: 1.15, winH: 0.9, seed: 12 });
  topWinRow.position.set(0, 16.7, 2.22);
  topAnchored.add(topWinRow);
  top.add(topAnchored);

  // Weathered industrial kanji wall plaque ('関') mounted on mid-upper facade instead of loud cyberpunk neon
  const plaque = createAmeKanjiPlaque(palette, 1.55);
  plaque.position.set(3.2, 11.1, 1.38);
  top.add(plaque);

  const crownAnchor = new THREE.Group();
  crownAnchor.position.set(-0.6, 0, -0.4);
  addRooftopMechanicalCrown(crownAnchor, palette, 19.0, 4.4, 4.2, {
    withSpire: true,
    beaconOut: animatedBeacons,
    pitchedRoof: true,
    seed: 12,
  });
  top.add(crownAnchor);
  root.add(top);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildTwinPipeTowerApartment(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_13_Twin_Pipe_Apartment';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.75, 5.6, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.38;
  base.add(plinth);

  for (const sx of [-1, 1]) {
    const shaft = createBeveledAmeBlockMesh(4.0, 12.0, 4.2, sx < 0 ? palette.slateConcrete : palette.rivetedSteel, palette, {
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    shaft.position.set(sx * 3.1, 6.7, 0);
    base.add(shaft);
    addAmeChamferedCornerArmor(base, palette, 4.0, 4.2, 0.75, 11.9, {
      pilasterW: 0.32,
      collarCount: 3,
      centerX: sx * 3.1,
    });

    const shaftGroup = new THREE.Group();
    shaftGroup.position.x = sx * 3.1;
    addVerticalFacadeRibs(shaftGroup, palette, 4.0, 12.05, 4.2, 6.7, 2, 0.18);
    for (const wy of [4.2, 7.6, 10.6]) {
      addFacadeWindowBand(shaftGroup, palette, 4.16, 1.0, 4.36, wy);
    }
    base.add(shaftGroup);

    const awn = createAmeCorrugatedAwning(palette, 3.8, 1.25, 0.24);
    awn.position.set(sx * 3.1, 3.25, 2.45);
    base.add(awn);
  }

  // Elevated sky-corridor linking the twin towers + overhead flanged verdigris pipe arch
  const link = createBeveledAmeBlockMesh(3.4, 2.4, 3.2, palette.slateDark, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  link.position.y = 8.4;
  base.add(link);
  const bridgeWin = createBeveledAmeBlockMesh(3.2, 1.0, 3.35, palette.windowSlit, palette, {
    noEdges: true,
  });
  bridgeWin.position.y = 8.4;
  base.add(bridgeWin);

  const overheadArchPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.3, 10.6, -0.8),
      new THREE.Vector3(-0.7, 11.5, -0.8),
      new THREE.Vector3(0.7, 11.5, -0.8),
      new THREE.Vector3(1.3, 10.6, -0.8),
    ],
    0.22,
    { mat: palette.pipeVerdigris, flangeCount: 4 },
  );
  base.add(overheadArchPipe);

  base.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-1.35, 11.6, 0.8),
      new THREE.Vector3(1.35, 11.6, 0.8),
      0.7,
      2,
    ),
  );
  root.add(base);

  const crown = trackLayer(explodeLayers, new THREE.Group(), 2.4);
  for (const sx of [-1, 1]) {
    const roofGrp = new THREE.Group();
    roofGrp.position.x = sx * 3.1;
    addRooftopMechanicalCrown(roofGrp, palette, 12.7, 3.8, 4.0, {
      withSpire: sx > 0,
      beaconOut: animatedBeacons,
      pitchedRoof: sx < 0,
      seed: sx < 0 ? 13 : 14,
    });
    crown.add(roofGrp);
  }
  // Upright crimson kanji neon sign projecting off right tower wall
  const twinSign = createAmeNeonBillboardBox(palette, palette.signIzakaya, 2.0, 0.98, 0.24);
  twinSign.rotation.y = Math.PI / 2;
  twinSign.position.set(5.5, 9.2, 0.2);
  crown.add(twinSign);
  const twinArm = createBeveledAmeBlockMesh(0.7, 0.15, 0.15, palette.steelTrim, palette, {
    noEdges: true,
  });
  twinArm.position.set(5.2, 9.2, 0.2);
  crown.add(twinArm);

  addTowerWallPipes(crown, palette, 5.25, 0.5, 1.0, 12.0, 'right', 0.2, palette.pipeCopperRust);
  addTowerWallPipes(crown, palette, -5.25, -0.5, 1.0, 12.0, 'left', 0.2);
  root.add(crown);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildNarrowAlleyTenement(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_14_Narrow_Alley_Tenement';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.4, 0.7, 5.4, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.35;
  lower.add(plinth);

  const core = createBeveledAmeBlockMesh(3.9, 9.2, 3.9, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  core.position.y = 5.25;
  lower.add(core);
  addVerticalFacadeRibs(lower, palette, 3.9, 9.25, 3.9, 5.25, 2, 0.16);
  addFacadeWindowBand(lower, palette, 4.08, 0.95, 4.08, 4.4);
  addFacadeWindowBand(lower, palette, 4.08, 0.95, 4.08, 7.8);
  addCornerPillars(lower, palette, 1.95, 1.95, 9.3, 5.25, 0.28);
  addAmeChamferedCornerArmor(lower, palette, 3.9, 3.9, 0.7, 9.1, {
    pilasterW: 0.3,
    collarCount: 3,
  });

  const entryDoor = createBeveledAmeBlockMesh(1.5, 2.3, 0.4, palette.portalVoid, palette, {
    noEdges: true,
  });
  entryDoor.position.set(0, 1.85, 1.86);
  lower.add(entryDoor);

  const awn = createAmeCorrugatedAwning(palette, 3.8, 1.25, 0.24);
  awn.position.set(0, 3.15, 2.4);
  lower.add(awn);
  root.add(lower);

  const roof = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  const cat = createAmeCatwalkBalcony(palette, 3.6, 1.15);
  cat.position.set(0, 6.2, 2.35);
  roof.add(cat);

  addRooftopMechanicalCrown(roof, palette, 9.85, 3.7, 3.7, {
    pitchedRoof: true,
    withTank: true,
    seed: 14,
  });
  // High industrial chimney stack reaching ~12.4m
  const stack = createAmeIndustrialChimney(palette, {
    height: 2.35,
    baseR: 0.28,
    topR: 0.2,
    mat: palette.pipeCopperRust,
  });
  stack.position.set(-1.1, 9.9, -1.0);
  roof.add(stack);

  const rightPipes = createAmePipeBundle(palette, {
    count: 3,
    bottomY: 0.85,
    topY: 9.8,
    radius: 0.15,
    spacing: 0.4,
    useVerdigris: true,
  });
  rightPipes.rotation.y = Math.PI / 2;
  rightPipes.position.set(2.08, 0, 0);
  roof.add(rightPipes);
  root.add(roof);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildCorrugatedCanalRowhouse(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_15_Corrugated_Rowhouse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.7, 5.4, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.35;
  lower.add(plinth);

  for (const sx of [-1, 1]) {
    const unit = createBeveledAmeBlockMesh(5.0, 5.9, 4.4, sx < 0 ? palette.slateConcrete : palette.slateLight, palette, {
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    unit.position.set(sx * 2.65, 3.6, 0);
    lower.add(unit);
    addAmeChamferedCornerArmor(lower, palette, 5.0, 4.4, 0.7, 5.8, {
      pilasterW: 0.3,
      collarCount: 2,
      centerX: sx * 2.65,
    });
    addAmeCorbelledEaveBand(lower, palette, 5.0, 4.4, 6.45, 0.34, {
      slabH: 0.34,
      bracesPerFace: 2,
      centerX: sx * 2.65,
    });

    const unitGroup = new THREE.Group();
    unitGroup.position.x = sx * 2.65;
    addVerticalFacadeRibs(unitGroup, palette, 5.0, 5.95, 4.4, 3.6, 3, 0.18);
    addFacadeWindowBand(unitGroup, palette, 5.15, 1.05, 4.56, 4.7);
    lower.add(unitGroup);

    const door = createBeveledAmeBlockMesh(1.4, 2.25, 0.4, palette.portalVoid, palette, {
      noEdges: true,
    });
    door.position.set(sx * 2.65, 1.8, 2.1);
    lower.add(door);

    const awn = createAmeCorrugatedAwning(palette, 4.4, 1.25, 0.22);
    awn.position.set(sx * 2.65, 3.1, 2.65);
    lower.add(awn);
  }
  root.add(lower);

  const roof = trackLayer(explodeLayers, new THREE.Group(), 1.6);
  for (const sx of [-1, 1]) {
    const gable = createAmePitchedRoofCap(palette, 5.4, 2.0, 5.0, {
      ridgeSkew: sx < 0 ? 0.25 : 0.75,
    });
    gable.position.set(sx * 2.65, 6.5, 0);
    roof.add(gable);
  }
  const tank = createBeveledAmeDrumMesh(0.56, 0.56, 1.65, palette.pipeCopperRust, palette);
  tank.position.set(-2.65, 8.75, -0.35);
  roof.add(tank);

  addTowerWallPipes(roof, palette, 5.2, 0, 0.8, 6.7, 'right', 0.15);
  root.add(roof);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildSteppedBunkerTownhouse(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_16_Stepped_Bunker_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.4, 0.7, 5.4, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.35;
  lower.add(plinth);

  const firstFloor = createBeveledAmeBlockMesh(4.6, 3.4, 4.6, palette.slateDark, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  firstFloor.position.y = 2.35;
  lower.add(firstFloor);
  addVerticalFacadeRibs(lower, palette, 4.6, 3.45, 4.6, 2.35, 3, 0.16);
  addCornerPillars(lower, palette, 2.3, 2.3, 3.5, 2.35, 0.28);
  addAmeCorbelledEaveBand(lower, palette, 4.6, 4.6, 3.98, 0.36, {
    slabH: 0.34,
    bracesPerFace: 2,
  });

  const door = createBeveledAmeBlockMesh(1.5, 2.2, 0.4, palette.portalVoid, palette, {
    noEdges: true,
  });
  door.position.set(0, 1.8, 2.2);
  lower.add(door);
  const canopy = createAmeCorrugatedAwning(palette, 3.8, 1.3, 0.25);
  canopy.position.set(0, 3.15, 2.65);
  lower.add(canopy);
  for (const sx of [-1.25, 1.25]) {
    const sconce = makeAmeMesh(new THREE.SphereGeometry(0.14, 8, 8), palette.amberGlow, palette, {
      noEdges: true,
    });
    sconce.position.set(sx, 2.75, 2.48);
    lower.add(sconce);
  }
  root.add(lower);

  const upper = trackLayer(explodeLayers, new THREE.Group(), 1.5);
  const secondFloor = createBeveledAmeBlockMesh(3.8, 3.0, 3.8, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  secondFloor.position.y = 5.45;
  upper.add(secondFloor);
  addVerticalFacadeRibs(upper, palette, 3.8, 3.05, 3.8, 5.45, 2, 0.16);
  addFacadeWindowBand(upper, palette, 3.96, 1.0, 3.96, 5.55);
  addAmeChamferedCornerArmor(upper, palette, 3.8, 3.8, 4.0, 2.9, {
    pilasterW: 0.28,
    collarCount: 1,
  });
  addAmeCorbelledEaveBand(upper, palette, 3.8, 3.8, 6.85, 0.34, {
    slabH: 0.32,
    bracesPerFace: 2,
  });

  const roofGable = createAmePitchedRoofCap(palette, 3.85, 1.5, 3.85, { ridgeSkew: 0.35 });
  roofGable.position.y = 6.9;
  upper.add(roofGable);
  addTowerWallPipes(upper, palette, -1.98, 0, 0.8, 6.8, 'left', 0.15, palette.pipeCopperRust);
  addTowerWallPipes(upper, palette, 1.98, 0.4, 0.8, 6.8, 'right', 0.15, palette.pipeMetal);
  root.add(upper);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildCantileverLoftTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_17_Cantilever_Loft_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.4, 0.7, 5.4, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.35;
  base.add(plinth);

  const stem = createBeveledAmeBlockMesh(3.3, 4.4, 3.3, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  stem.position.y = 2.85;
  base.add(stem);
  addAmeChamferedCornerArmor(base, palette, 3.3, 3.3, 0.7, 4.2, {
    pilasterW: 0.3,
    collarCount: 1,
  });
  addAmeCorbelledEaveBand(base, palette, 3.3, 3.3, 4.9, 0.65, {
    slabH: 0.4,
    bracesPerFace: 2,
  });

  for (const sx of [-1, 1]) {
    const strut = createBeveledAmeBlockMesh(0.24, 2.2, 0.24, palette.steelTrim, palette);
    strut.position.set(sx * 1.85, 4.3, 1.1);
    strut.rotation.z = -sx * 0.42;
    base.add(strut);
  }
  root.add(base);

  const loft = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  const upperBox = createBeveledAmeBlockMesh(4.7, 5.0, 4.6, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  upperBox.position.y = 7.4;
  loft.add(upperBox);
  addVerticalFacadeRibs(loft, palette, 4.7, 5.05, 4.6, 7.4, 3, 0.18);
  addFacadeWindowBand(loft, palette, 4.86, 1.15, 4.76, 7.6);
  addAmeChamferedCornerArmor(loft, palette, 4.7, 4.6, 4.95, 4.9, {
    pilasterW: 0.32,
    collarCount: 2,
  });

  const balcony = createAmeCatwalkBalcony(palette, 4.5, 1.25);
  balcony.position.set(0, 5.3, 2.7);
  loft.add(balcony);

  addTowerWallPipes(loft, palette, 2.38, -0.4, 0.8, 9.5, 'right', 0.18, palette.pipeCopperRust);
  const loftSign = createAmeNeonBillboardBox(palette, palette.signTea, 1.95, 0.95, 0.24);
  loftSign.rotation.y = Math.PI / 2;
  loftSign.position.set(2.68, 7.6, 0.35);
  loft.add(loftSign);
  const loftArm = createBeveledAmeBlockMesh(0.65, 0.14, 0.14, palette.steelTrim, palette, {
    noEdges: true,
  });
  loftArm.position.set(2.35, 7.6, 0.35);
  loft.add(loftArm);

  addRooftopMechanicalCrown(loft, palette, 9.9, 4.5, 4.4, {
    withSpire: true,
    beaconOut: animatedBeacons,
    pitchedRoof: true,
    seed: 17,
  });
  root.add(loft);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// COMMERCIAL & NEON ALLEYWAYS (6 — all >= 6.5m)
// =====================================================================

function buildNeonShopTowerBase(
  palette: AmeMaterialPalette,
  signMat: THREE.Material,
  opts: {
    name: string;
    heightTop: number;
    accentColorMat: THREE.Material;
    withVerticalSign?: boolean;
    withSteam?: boolean;
    beaconOut?: THREE.Mesh[];
  },
): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = opts.name;
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(11.4, 0.75, 5.6, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.38;
  lower.add(plinth);

  const shopBody = createBeveledAmeBlockMesh(10.2, 4.0, 4.4, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  shopBody.position.y = 2.7;
  lower.add(shopBody);
  addAmeChamferedCornerArmor(lower, palette, 10.2, 4.4, 0.75, 3.9, {
    pilasterW: 0.34,
    collarCount: 1,
  });
  addAmeCorbelledEaveBand(lower, palette, 10.2, 4.4, 4.65, 0.34, {
    slabH: 0.34,
    bracesPerFace: 3,
  });

  const shopWin = createBeveledAmeBlockMesh(8.2, 2.1, 4.55, palette.windowSlit, palette, {
    noEdges: true,
  });
  shopWin.position.y = 2.2;
  lower.add(shopWin);

  // Recessed central storefront doorway & framing steel pilasters
  const doorFrame = createBeveledAmeBlockMesh(2.35, 2.6, 0.35, palette.steelTrim, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  doorFrame.position.set(0, 2.0, 2.22);
  lower.add(doorFrame);

  const doorVoid = createBeveledAmeBlockMesh(1.75, 2.25, 0.35, palette.portalVoid, palette, {
    noEdges: true,
  });
  doorVoid.position.set(0, 1.88, 2.29);
  lower.add(doorVoid);

  const awning = createAmeCorrugatedAwning(palette, 9.8, 1.55, 0.24);
  awning.position.set(0, 3.6, 2.85);
  lower.add(awning);

  // Glowing horizontal marquee neon sign mounted above awning
  const mainSign = createAmeNeonBillboardBox(palette, signMat, 3.4, 1.35, 0.32);
  mainSign.position.set(0, 4.85, 2.48);
  lower.add(mainSign);

  // Street lanterns under awning
  for (const sx of [-3.4, 3.4]) {
    const post = createBeveledAmeBlockMesh(0.16, 0.55, 0.16, palette.steelTrim, palette, {
      noEdges: true,
    });
    post.position.set(sx, 3.2, 2.65);
    lower.add(post);
    const bulb = makeAmeMesh(new THREE.SphereGeometry(0.18, 10, 8), palette.amberGlow, palette, {
      noEdges: true,
    });
    bulb.position.set(sx, 2.9, 2.65);
    lower.add(bulb);
    if (opts.beaconOut) opts.beaconOut.push(bulb);
  }
  root.add(lower);

  const upper = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  const upperH = Math.max(3.6, opts.heightTop - 7.1);
  const upperShaft = createBeveledAmeBlockMesh(8.0, upperH, 3.9, opts.accentColorMat, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  upperShaft.position.y = 4.65 + upperH * 0.5;
  upper.add(upperShaft);

  addVerticalFacadeRibs(upper, palette, 8.0, upperH + 0.06, 3.9, 4.65 + upperH * 0.5, 4, 0.18);
  addFacadeWindowBand(upper, palette, 8.18, 1.1, 4.08, 4.65 + upperH * 0.45);
  addCornerPillars(upper, palette, 4.0, 1.95, upperH + 0.15, 4.65 + upperH * 0.5, 0.32);
  addAmeChamferedCornerArmor(upper, palette, 8.0, 3.9, 4.65, upperH, {
    pilasterW: 0.32,
    collarCount: 2,
  });

  // Pain-era 3-pipe verdigris vertical organ bundle climbing the back wall of every shop tower
  const backOrganBundle = createAmePipeBundle(palette, {
    count: 3,
    bottomY: 0.8,
    topY: 4.65 + upperH - 0.1,
    radius: 0.17,
    spacing: 0.44,
    useVerdigris: true,
  });
  backOrganBundle.rotation.y = Math.PI;
  backOrganBundle.position.set(-1.6, 0, -2.14);
  upper.add(backOrganBundle);

  if (opts.withVerticalSign) {
    const vertSign = createAmeNeonBillboardBox(palette, signMat, 2.2, 1.05, 0.26);
    vertSign.rotation.y = Math.PI / 2;
    vertSign.position.set(4.35, 4.65 + upperH * 0.62, 0.25);
    // Steel crossbar anchoring upright side sign cleanly into upperShaft wall
    const arm = createBeveledAmeBlockMesh(0.85, 0.16, 0.16, palette.steelTrim, palette, {
      noEdges: true,
    });
    arm.position.set(4.0, 4.65 + upperH * 0.62, 0.25);
    upper.add(arm);
    upper.add(vertSign);
  }

  addTowerWallPipes(upper, palette, -4.1, 0.2, 0.8, 4.65 + upperH, 'left', 0.18, palette.pipeCopperRust);
  addTowerWallPipes(upper, palette, 4.1, -0.55, 0.8, 4.65 + upperH * 0.92, 'right', 0.18, palette.pipeVerdigris);

  // Industrial exhaust vent & side service louver on lower right concrete flank
  const sideVent = createBeveledAmeBlockMesh(0.32, 1.35, 1.45, palette.steelGrate, palette);
  sideVent.position.set(4.92, 2.45, 0.35);
  lower.add(sideVent);
  const sidePipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(4.95, 0.72, -1.05),
      new THREE.Vector3(4.95, 4.15, -1.05),
      new THREE.Vector3(4.15, 4.65, -1.05),
    ],
    0.18,
    { mat: palette.pipeVerdigris, flangeCount: 4 },
  );
  lower.add(sidePipe);

  const roofTopY = 4.65 + upperH;
  addRooftopMechanicalCrown(upper, palette, roofTopY, 7.6, 3.6, {
    withDome: Boolean(opts.withSteam),
    pitchedRoof: !opts.withSteam,
    withTank: true,
    withSpire: Boolean(opts.beaconOut),
    beaconOut: opts.beaconOut,
    seed: Math.round(opts.heightTop),
  });

  if (opts.withSteam) {
    const stack = createBeveledAmeDrumMesh(0.28, 0.36, 1.6, palette.pipeMetal, palette);
    stack.position.set(-2.4, roofTopY + 0.9, -0.5);
    upper.add(stack);
    const steam = createAmeSteamCluster(palette, 1.6, 1.4, 0.9, 14);
    steam.position.set(-2.4, roofTopY + 1.85, -0.5);
    upper.add(steam);
  }
  root.add(upper);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: opts.beaconOut ?? [] };
}

function buildNeonRamenNoodleTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  return buildNeonShopTowerBase(palette, palette.signRamen, {
    name: 'Ame_18_Neon_Ramen_Tower',
    heightTop: 12.8,
    accentColorMat: palette.slateConcrete,
    withVerticalSign: true,
    withSteam: true,
    beaconOut: [],
  });
}

function buildIzakayaLanternAlleyBar(palette: AmeMaterialPalette): BuiltNarutoPiece {
  return buildNeonShopTowerBase(palette, palette.signIzakaya, {
    name: 'Ame_19_Izakaya_Alley_Bar',
    heightTop: 11.6,
    accentColorMat: palette.rivetedSteel,
    withVerticalSign: true,
    beaconOut: [],
  });
}

function buildRaincoatArmorOutfitter(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const built = buildNeonShopTowerBase(palette, palette.signArmory, {
    name: 'Ame_20_Raincoat_Armor_Outfitter',
    heightTop: 10.8,
    accentColorMat: palette.slateConcrete,
    beaconOut: [],
  });
  // Add Akatsuki/Rain vertical flags flanking shopfront
  for (const sx of [-4.6, 4.6]) {
    const pole = createBeveledAmeBlockMesh(0.14, 2.8, 0.14, palette.steelTrim, palette);
    pole.position.set(sx, 2.2, 2.35);
    built.root.add(pole);
    const banner = makeAmeMesh(new THREE.PlaneGeometry(0.95, 2.2), palette.rainBanner, palette, {
      noEdges: true,
    });
    banner.position.set(sx, 2.1, 2.46);
    built.root.add(banner);
  }
  return built;
}

function buildPumpworksSmithyShop(palette: AmeMaterialPalette): BuiltNarutoPiece {
  return buildNeonShopTowerBase(palette, palette.signSmithy, {
    name: 'Ame_21_Pumpworks_Smithy_Shop',
    heightTop: 9.8,
    accentColorMat: palette.rivetedSteel,
    withSteam: true,
  });
}

function buildCompactNeonShop(
  palette: AmeMaterialPalette,
  signMat: THREE.Material,
  name: string,
  topHeight: number,
  withSteam = false,
): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = name;
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.4, 0.7, 5.4, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.35;
  lower.add(plinth);

  const shop = createBeveledAmeBlockMesh(4.4, 3.6, 4.2, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  shop.position.y = 2.45;
  lower.add(shop);
  addFacadeWindowBand(lower, palette, 4.55, 1.3, 4.35, 2.2);
  addAmeChamferedCornerArmor(lower, palette, 4.4, 4.2, 0.7, 3.5, {
    pilasterW: 0.28,
    collarCount: 1,
  });
  addAmeCorbelledEaveBand(lower, palette, 4.4, 4.2, 4.22, 0.32, {
    slabH: 0.32,
    bracesPerFace: 2,
  });

  const awn = createAmeCorrugatedAwning(palette, 4.4, 1.35, 0.24);
  awn.position.set(0, 3.3, 2.55);
  lower.add(awn);

  const sign = createAmeNeonBillboardBox(palette, signMat, 2.5, 1.1, 0.28);
  sign.position.set(0, 4.35, 2.28);
  lower.add(sign);
  root.add(lower);

  const upper = trackLayer(explodeLayers, new THREE.Group(), 1.6);
  const upperH = Math.max(2.6, topHeight - 6.8);
  const loft = createBeveledAmeBlockMesh(3.7, upperH, 3.7, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  loft.position.y = 4.25 + upperH * 0.5;
  upper.add(loft);
  addVerticalFacadeRibs(upper, palette, 3.7, upperH + 0.05, 3.7, 4.25 + upperH * 0.5, 2, 0.15);
  addFacadeWindowBand(upper, palette, 3.86, 1.0, 3.86, 4.25 + upperH * 0.5);
  addAmeChamferedCornerArmor(upper, palette, 3.7, 3.7, 4.25, upperH, {
    pilasterW: 0.28,
    collarCount: 1,
  });

  const topY = 4.25 + upperH;
  const sideOrgan = createAmePipeBundle(palette, {
    count: 3,
    bottomY: 0.75,
    topY: topY - 0.1,
    radius: 0.14,
    spacing: 0.36,
    useVerdigris: true,
  });
  sideOrgan.rotation.y = Math.PI / 2;
  sideOrgan.position.set(1.98, 0, 0);
  upper.add(sideOrgan);
  addRooftopMechanicalCrown(upper, palette, topY, 3.5, 3.5, {
    withSpire: !withSteam,
    beaconOut: !withSteam ? animatedBeacons : undefined,
    withDome: withSteam,
    pitchedRoof: !withSteam,
    seed: Math.round(topHeight * 2),
  });
  if (withSteam) {
    const stack = createBeveledAmeDrumMesh(0.24, 0.32, 1.85, palette.pipeCopperRust, palette);
    stack.position.set(1.0, topY + 1.15, -0.9);
    upper.add(stack);
    const steam = createAmeSteamCluster(palette, 1.4, 1.3, 0.9, 23);
    steam.position.set(1.0, topY + 2.25, -0.9);
    upper.add(steam);
  }
  addTowerWallPipes(upper, palette, -1.9, 0, 0.8, topY, 'left', 0.16);
  root.add(upper);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildScrollCyberArchive(palette: AmeMaterialPalette): BuiltNarutoPiece {
  return buildCompactNeonShop(palette, palette.signArchive, 'Ame_22_Scroll_Cipher_Archive', 11.4, false);
}

function buildTeaSteamParlor(palette: AmeMaterialPalette): BuiltNarutoPiece {
  return buildCompactNeonShop(palette, palette.signTea, 'Ame_23_Tea_Steam_Parlor', 9.4, true);
}

// =====================================================================
// GATES & BRIDGES (3)
// =====================================================================

function buildMainFloodGate(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_24_Main_Flood_Gate';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const deck = createBeveledAmeBlockMesh(17.4, 0.85, 5.8, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  deck.position.y = 0.42;
  base.add(deck);

  // Twin monumental steel sluice gatehouse pylons
  for (const sx of [-1, 1]) {
    const pylon = createBeveledAmeBlockMesh(4.6, 12.2, 4.8, palette.rivetedSteel, palette, {
      cornerRadius: 0.14,
      bevelSize: 0.06,
    });
    pylon.position.set(sx * 5.8, 6.8, 0);
    base.add(pylon);

    addFacadeWindowBand(base, palette, 4.78, 1.15, 4.98, 9.6);
    addCornerPillars(base, palette, 2.3 + sx * 5.8, 2.4, 12.4, 6.8, 0.44);

    // Corner pillars centered properly relative to each pylon
    const innerCol = createAmeIndustrialColumn(palette, 12.4, 0.46, 0.46);
    innerCol.position.set(sx * 3.55, 6.8, 2.35);
    base.add(innerCol);

    const banner = makeAmeMesh(new THREE.PlaneGeometry(1.4, 4.4), palette.rainBanner, palette, {
      noEdges: true,
    });
    banner.position.set(sx * 5.8, 5.2, 2.46);
    base.add(banner);

    addTowerWallPipes(base, palette, sx * 8.15, 0, 0.9, 12.2, sx > 0 ? 'right' : 'left', 0.24, palette.pipeCopperRust);

    const spire = createAmeLightningSpire(palette, 3.2, 0.34);
    spire.group.position.set(sx * 5.8, 12.9, 0);
    base.add(spire.group);
    animatedBeacons.push(spire.beaconMesh);
  }
  root.add(base);

  // Animated twin heavy sliding blast / canal lock doors
  const doorH = 7.4;
  const doorW = 3.65;
  const makeDoor = (sx: number) => {
    const dGroup = new THREE.Group();
    const slab = createBeveledAmeBlockMesh(doorW, doorH, 0.68, palette.slateDark, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.03,
    });
    slab.position.set(sx * (doorW * 0.5), 0.85 + doorH * 0.5, 0);
    dGroup.add(slab);

    const brace = createBeveledAmeBlockMesh(doorW * 0.9, 0.45, 0.82, palette.steelTrim, palette);
    brace.position.set(sx * (doorW * 0.5), 0.85 + doorH * 0.5, 0);
    dGroup.add(brace);
    return dGroup;
  };
  const leftDoor = makeDoor(-1);
  const rightDoor = makeDoor(1);
  root.add(leftDoor);
  root.add(rightDoor);

  // Overhead armored gatehouse girder bridge + giant Amegakure crest
  const lintel = trackLayer(explodeLayers, new THREE.Group(), 2.2);
  const girder = createBeveledAmeBlockMesh(15.6, 3.2, 4.2, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  girder.position.y = 9.95;
  lintel.add(girder);
  addFacadeWindowBand(lintel, palette, 7.6, 1.0, 4.35, 10.0);

  const crest = createAmeCrestMedallion(palette, 0.96);
  crest.position.set(0, 10.52, 2.2);
  lintel.add(crest);

  const cat = createAmeCatwalkBalcony(palette, 6.8, 1.25);
  cat.position.set(0, 8.3, 2.35);
  lintel.add(cat);

  // Overhead Amegakure cable lines linking the twin floodgate pylons
  lintel.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-4.2, 12.6, 0),
      new THREE.Vector3(4.2, 12.6, 0),
      1.05,
      3,
    ),
  );
  root.add(lintel);

  return {
    root,
    explodeLayers,
    animatedGates: [{ left: leftDoor, right: rightDoor, slideDistance: 2.95 }],
    animatedBeacons,
  };
}

function buildSkybridgePipelineSpan(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_25_Skybridge_Pipeline_Span';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  for (const sx of [-1, 1]) {
    const pad = createBeveledAmeBlockMesh(3.4, 0.65, 5.2, palette.wetCobble, palette);
    pad.position.set(sx * 4.4, 0.32, 0);
    base.add(pad);

    for (const sz of [-1.7, 1.7]) {
      const col = createAmeIndustrialColumn(palette, 7.6, 0.44, 0.44);
      col.position.set(sx * 4.4, 4.35, sz);
      base.add(col);
    }
  }
  root.add(base);

  const span = trackLayer(explodeLayers, new THREE.Group(), 1.8);
  const deck = createBeveledAmeBlockMesh(11.6, 0.65, 4.6, palette.rivetedSteel, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  deck.position.y = 8.15;
  span.add(deck);

  const cat = createAmeCatwalkBalcony(palette, 11.4, 3.8);
  cat.position.set(0, 8.48, 0);
  span.add(cat);

  // Diagonal under-bridge steel knee-brace struts + heavy wall-docking portal bulkheads at both ends
  for (const sx of [-1, 1]) {
    for (const sz of [-1.7, 1.7]) {
      const brace = createBeveledAmeBlockMesh(1.85, 0.24, 0.28, palette.steelTrim, palette);
      brace.position.set(sx * 3.55, 7.45, sz);
      brace.rotation.z = sx * 0.56;
      span.add(brace);
    }

    const dockPortal = createBeveledAmeBlockMesh(0.42, 2.05, 3.55, palette.rivetedSteel, palette);
    dockPortal.position.set(sx * 5.58, 9.28, 0);
    span.add(dockPortal);

    const portalOpening = createBeveledAmeBlockMesh(0.48, 1.65, 1.95, palette.portalVoid, palette, {
      noEdges: true,
    });
    portalOpening.position.set(sx * 5.58, 9.15, 0);
    span.add(portalOpening);
  }

  // Twin oversized trunk pipes slung beneath & along skybridge girder + wall-docking flange collars (top ~10.8m)
  for (const [py, pz, mat] of [
    [7.25, -1.65, palette.pipeCopperRust],
    [7.25, 1.65, palette.pipeVerdigris],
    [10.25, 0, palette.pipeMetal],
  ] as const) {
    const pipe = createAmeIndustrialPipeRun(
      palette,
      [new THREE.Vector3(-5.65, py, pz), new THREE.Vector3(0, py, pz), new THREE.Vector3(5.65, py, pz)],
      0.34,
      { mat, flangeCount: 5, bracketDir: new THREE.Vector3(0, py < 8 ? 1 : -1, 0), bracketLength: 0.9 },
    );
    span.add(pipe);

    for (const sx of [-1, 1]) {
      const flangeCollar = createBeveledAmeDrumMesh(0.5, 0.5, 0.28, palette.steelTrim, palette, {
        radialSegs: 16,
      });
      flangeCollar.rotation.z = Math.PI / 2;
      flangeCollar.position.set(sx * 5.58, py, pz);
      span.add(flangeCollar);
    }
  }
  // Arched portal pipe frames holding overhead pipe cleanly to deck
  for (const sx of [-3.6, 3.6]) {
    for (const sz of [-1.7, 1.7]) {
      const post = createAmeIndustrialColumn(palette, 2.0, 0.22, 0.22);
      post.position.set(sx, 9.45, sz);
      span.add(post);
    }
    const cross = createBeveledAmeBlockMesh(0.28, 0.28, 3.6, palette.steelTrim, palette);
    cross.position.set(sx, 10.3, 0);
    span.add(cross);
  }
  // Underslung glowing neon alley sign + sagging overhead utility cables along bridge
  const spanSign = createAmeNeonBillboardBox(palette, palette.signIzakaya, 2.6, 1.05, 0.26);
  spanSign.position.set(0, 7.15, 2.32);
  span.add(spanSign);
  span.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-4.4, 7.7, 2.2),
      new THREE.Vector3(4.4, 7.7, 2.2),
      0.85,
      2,
    ),
  );
  root.add(span);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildSteelArchCanalBridge(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_26_Steel_Arch_Canal_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  for (const sx of [-1, 1]) {
    const abutment = createBeveledAmeBlockMesh(2.8, 2.2, 5.2, palette.slateConcrete, palette, {
      cornerRadius: 0.1,
      bevelSize: 0.05,
    });
    abutment.position.set(sx * 4.5, 1.1, 0);
    base.add(abutment);

    addAmeChamferedCornerArmor(base, palette, 2.8, 5.2, 0.1, 2.05, {
      pilasterW: 0.26,
      collarCount: 1,
      centerX: sx * 4.5,
      centerZ: 0,
    });
  }
  const canalWater = createBeveledAmeBlockMesh(6.6, 0.2, 5.2, palette.canalWater, palette, {
    noEdges: true,
  });
  canalWater.position.y = 0.12;
  base.add(canalWater);
  root.add(base);

  const bridge = trackLayer(explodeLayers, new THREE.Group(), 1.4);
  const deck = createBeveledAmeBlockMesh(11.4, 0.52, 4.6, palette.rivetedSteel, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.03,
  });
  deck.position.y = 2.15;
  bridge.add(deck);

  const grateFloor = createBeveledAmeBlockMesh(11.0, 0.12, 3.8, palette.steelGrate, palette, {
    noEdges: true,
  });
  grateFloor.position.y = 2.45;
  bridge.add(grateFloor);

  // Twin underslung verdigris/copper utility pipelines connecting across the canal bridge with abutment flanges
  for (const [pz, pmat] of [
    [-1.75, palette.pipeVerdigris],
    [1.75, palette.pipeCopperRust],
  ] as const) {
    const canalPipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(-5.65, 1.72, pz),
        new THREE.Vector3(0, 1.72, pz),
        new THREE.Vector3(5.65, 1.72, pz),
      ],
      0.22,
      { mat: pmat, flangeCount: 5 },
    );
    bridge.add(canalPipe);
  }

  // Twin arched steel side trusses + 4 glowing storm lamp posts (peak ~7.2m)
  for (const sz of [-1.95, 1.95]) {
    const arch = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(-4.4, 2.35, sz),
        new THREE.Vector3(-2.1, 4.85, sz),
        new THREE.Vector3(0, 5.6, sz),
        new THREE.Vector3(2.1, 4.85, sz),
        new THREE.Vector3(4.4, 2.35, sz),
      ],
      0.22,
      { mat: palette.steelTrim, flangeCount: 5 },
    );
    bridge.add(arch);

    for (const sx of [-4.4, 4.4]) {
      const lampPost = createAmeIndustrialColumn(palette, 4.5, 0.22, 0.22);
      lampPost.position.set(sx, 4.65, sz);
      bridge.add(lampPost);
      const lamp = makeAmeMesh(new THREE.SphereGeometry(0.2, 10, 8), palette.amberGlow, palette, {
        noEdges: true,
      });
      lamp.position.set(sx, 7.0, sz);
      bridge.add(lamp);
      animatedBeacons.push(lamp);
    }
  }
  root.add(bridge);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// PROPS & ATMOSPHERIC SET PIECES (4)
// =====================================================================

function buildPipeManifoldCluster(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_27_Pipe_Manifold_Cluster';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.55, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.28;
  base.add(pad);

  const tank = createBeveledAmeDrumMesh(1.15, 1.25, 3.8, palette.rivetedSteel, palette, {
    radialSegs: 20,
  });
  tank.position.set(-0.85, 2.4, -0.75);
  base.add(tank);
  for (const ry of [1.45, 2.55, 3.65]) {
    const hoop = createBeveledAmeDrumMesh(1.26, 1.26, 0.14, palette.steelTrim, palette, {
      radialSegs: 20,
      noEdges: true,
    });
    hoop.position.set(-0.85, ry, -0.75);
    base.add(hoop);
  }
  const dome = createAmeCondenserDome(palette, 1.15, 0.9, palette.pipeCopperRust);
  dome.position.set(-0.85, 4.28, -0.75);
  base.add(dome);

  // Secondary auxiliary pressure cylinder + dial gauge
  const auxTank = createBeveledAmeDrumMesh(0.75, 0.8, 2.75, palette.pipeVerdigris, palette, {
    radialSegs: 18,
  });
  auxTank.position.set(-1.1, 1.9, 1.15);
  base.add(auxTank);
  const auxDome = createAmeCondenserDome(palette, 0.75, 0.55, palette.steelTrim);
  auxDome.position.set(-1.1, 3.24, 1.15);
  base.add(auxDome);

  const riser = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-0.85, 3.4, 0.4),
      new THREE.Vector3(1.1, 3.4, 0.4),
      new THREE.Vector3(1.3, 1.6, 1.1),
      new THREE.Vector3(1.3, 0.45, 1.1),
    ],
    0.24,
    { mat: palette.pipeCopperRust, flangeCount: 4 },
  );
  base.add(riser);

  // Building-wall docking pipe branch projecting to right & rear perimeter with heavy bolted wall flange
  const wallConnectorPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(1.1, 3.4, 0.4),
      new THREE.Vector3(2.48, 3.4, 0.4),
    ],
    0.24,
    { mat: palette.pipeVerdigris, flangeCount: 3 },
  );
  base.add(wallConnectorPipe);
  const wallFlangePlate = createBeveledAmeBlockMesh(0.22, 0.92, 0.92, palette.steelTrim, palette);
  wallFlangePlate.position.set(2.48, 3.4, 0.4);
  base.add(wallFlangePlate);

  // Handwheel valve stations + gauge dial
  for (const [vx, vy, vz] of [
    [1.3, 1.6, 1.38],
    [0.2, 3.4, 0.72],
  ]) {
    const wheel = makeAmeMesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), palette.akatsukiCrimson, palette, {
      noEdges: true,
    });
    wheel.position.set(vx, vy, vz);
    base.add(wheel);
  }

  const gauge = createBeveledAmeDrumMesh(0.26, 0.26, 0.16, palette.amberGlow, palette, {
    noEdges: true,
  });
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(-1.1, 2.2, 1.92);
  base.add(gauge);
  const gaugeBezel = makeAmeMesh(
    new THREE.TorusGeometry(0.26, 0.05, 8, 18),
    palette.slateDark,
    palette,
    { noEdges: true },
  );
  gaugeBezel.position.set(-1.1, 2.2, 1.96);
  base.add(gaugeBezel);

  const pedestal = createBeveledAmeBlockMesh(1.4, 3.2, 1.4, palette.slateDark, palette);
  pedestal.position.set(1.1, 2.1, -1.1);
  base.add(pedestal);
  addAmeChamferedCornerArmor(base, palette, 1.4, 1.4, 0.52, 3.15, {
    pilasterW: 0.18,
    collarCount: 1,
    centerX: 1.1,
    centerZ: -1.1,
  });
  const steamStack = createBeveledAmeDrumMesh(0.28, 0.34, 1.5, palette.pipeMetal, palette);
  steamStack.position.set(1.1, 4.4, -1.1);
  base.add(steamStack);

  const cat = createAmeCatwalkBalcony(palette, 2.8, 1.1);
  cat.position.set(0.3, 2.9, -1.7);
  base.add(cat);
  const catBrace = createBeveledAmeBlockMesh(0.22, 0.65, 0.9, palette.steelTrim, palette, {
    noEdges: true,
  });
  catBrace.position.set(0.6, 2.55, -1.45);
  base.add(catBrace);

  const steam = createAmeSteamCluster(palette, 1.4, 1.3, 0.85, 27);
  steam.position.set(1.1, 5.3, -1.1);
  base.add(steam);
  root.add(base);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildNeonBillboardsAndKiosks(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_28_Neon_Billboards_Kiosks';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.5, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.25;
  base.add(pad);

  const kiosk = createBeveledAmeBlockMesh(2.6, 2.4, 2.2, palette.slateDark, palette);
  kiosk.position.set(-0.85, 1.65, -0.5);
  base.add(kiosk);
  addAmeChamferedCornerArmor(base, palette, 2.6, 2.2, 0.45, 2.38, {
    pilasterW: 0.2,
    collarCount: 1,
    centerX: -0.85,
    centerZ: -0.5,
  });
  const windowBand = createBeveledAmeBlockMesh(2.74, 0.95, 2.34, palette.windowSlit, palette, {
    noEdges: true,
  });
  windowBand.position.set(-0.85, 1.85, -0.5);
  base.add(windowBand);

  const awn = createAmeCorrugatedAwning(palette, 3.4, 1.35, 0.22);
  awn.position.set(-0.85, 2.85, 0.9);
  base.add(awn);

  const signKiosk = createAmeNeonBillboardBox(palette, palette.signRamen, 2.2, 0.95, 0.26);
  signKiosk.position.set(-0.85, 3.55, 0.65);
  base.add(signKiosk);

  // Rooftop condenser dome & vent pipe on kiosk
  const kioskDome = createAmeCondenserDome(palette, 0.78, 0.65, palette.rivetedSteel);
  kioskDome.position.set(-0.85, 2.82, -0.65);
  base.add(kioskDome);
  addTowerWallPipes(base, palette, -2.2, -0.5, 0.55, 2.8, 'left', 0.14, palette.pipeCopperRust);

  // Tall steel billboard mast with double stacked neon boxes & lateral building-wall anchor arm (~6.2m tall)
  const mast = createAmeIndustrialColumn(palette, 5.6, 0.34, 0.34);
  mast.position.set(1.55, 3.25, 0.65);
  base.add(mast);

  for (const by of [3.9, 5.45]) {
    const clamp = createBeveledAmeBlockMesh(0.38, 0.24, 0.42, palette.steelTrim, palette, {
      noEdges: true,
    });
    clamp.position.set(1.55, by, 0.78);
    base.add(clamp);

    const wallAnchorArm = createBeveledAmeBlockMesh(1.05, 0.18, 0.18, palette.steelTrim, palette, {
      noEdges: true,
    });
    wallAnchorArm.position.set(2.02, by, 0.65);
    base.add(wallAnchorArm);
    const wallMountPlate = createBeveledAmeBlockMesh(0.16, 0.56, 0.56, palette.rivetedSteel, palette);
    wallMountPlate.position.set(2.52, by, 0.65);
    base.add(wallMountPlate);
  }

  const boxHigh = createAmeNeonBillboardBox(palette, palette.signIzakaya, 1.9, 1.05, 0.28);
  boxHigh.position.set(1.55, 5.45, 0.95);
  base.add(boxHigh);

  const boxLow = createAmeNeonBillboardBox(palette, palette.signArchive, 1.6, 0.85, 0.26);
  boxLow.position.set(1.55, 3.9, 0.95);
  base.add(boxLow);

  const lamp = makeAmeMesh(new THREE.SphereGeometry(0.18, 10, 8), palette.crimsonBeacon, palette, {
    noEdges: true,
  });
  lamp.position.set(1.55, 6.1, 0.65);
  base.add(lamp);
  animatedBeacons.push(lamp);

  // Street seating bench with backrest & steel rain barrel by kiosk
  const bench = createBeveledAmeBlockMesh(2.0, 0.45, 0.65, palette.rivetedSteel, palette);
  bench.position.set(-0.85, 0.68, 1.55);
  base.add(bench);
  const benchBack = createBeveledAmeBlockMesh(1.96, 0.48, 0.12, palette.steelTrim, palette);
  benchBack.position.set(-0.85, 1.05, 1.28);
  base.add(benchBack);
  const drum = createBeveledAmeDrumMesh(0.36, 0.38, 1.0, palette.pipeCopperRust, palette, {
    radialSegs: 16,
  });
  drum.position.set(1.55, 0.95, -1.2);
  base.add(drum);
  root.add(base);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildRainBarrelAndSluiceProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_29_Rain_Barrel_Sluice_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.42, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.21;
  base.add(pad);

  // Heavy covered supply shelter + chamfered corner armor + building-wall gutter header pipe
  const shelterBack = createBeveledAmeBlockMesh(3.6, 2.7, 0.45, palette.slateDark, palette);
  shelterBack.position.set(-0.5, 1.75, -1.4);
  base.add(shelterBack);
  addAmeChamferedCornerArmor(base, palette, 3.6, 0.45, 0.4, 2.65, {
    pilasterW: 0.18,
    collarCount: 1,
    centerX: -0.5,
    centerZ: -1.4,
  });

  // Lateral building-wall rainwater collector pipe with bolted wall-docking flange at left edge
  const gutterPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-2.48, 2.65, -1.12),
      new THREE.Vector3(-1.4, 2.65, -1.12),
      new THREE.Vector3(-1.4, 1.45, -0.2),
    ],
    0.16,
    { mat: palette.pipeVerdigris, flangeCount: 4 },
  );
  base.add(gutterPipe);
  const gutterWallPlate = createBeveledAmeBlockMesh(0.18, 0.65, 0.65, palette.steelTrim, palette);
  gutterWallPlate.position.set(-2.48, 2.65, -1.12);
  base.add(gutterWallPlate);

  for (const sx of [-2.1, 1.1]) {
    const post = createAmeIndustrialColumn(palette, 2.6, 0.22, 0.22);
    post.position.set(sx, 1.7, 0.3);
    base.add(post);
  }
  const roof = createAmeCorrugatedAwning(palette, 4.0, 2.4, 0.18);
  roof.position.set(-0.5, 3.15, -0.55);
  base.add(roof);

  // Stacked ribbed rusted & steel rain drums with bung caps
  for (const [bx, bz, bh, mat] of [
    [-1.4, -0.2, 1.1, palette.pipeCopperRust],
    [-0.5, -0.2, 1.1, palette.pipeMetal],
    [1.6, 1.2, 1.0, palette.pipeCopperRust],
    [1.6, 0.1, 1.0, palette.rivetedSteel],
  ] as const) {
    const drum = createBeveledAmeDrumMesh(0.38, 0.4, bh, mat, palette, { radialSegs: 16 });
    drum.position.set(bx, 0.4 + bh * 0.5, bz);
    base.add(drum);
    const hoop = createBeveledAmeDrumMesh(0.415, 0.415, 0.08, palette.steelTrim, palette, {
      radialSegs: 16,
      noEdges: true,
    });
    hoop.position.set(bx, 0.4 + bh * 0.55, bz);
    base.add(hoop);
  }

  // Steel sluice pump valve stand + drain manifold elbow + bollard lamp
  const valveStand = createBeveledAmeBlockMesh(0.85, 1.45, 0.85, palette.slateConcrete, palette);
  valveStand.position.set(1.65, 1.12, -1.35);
  base.add(valveStand);
  const wheel = makeAmeMesh(new THREE.TorusGeometry(0.3, 0.06, 8, 16), palette.akatsukiCrimson, palette, {
    noEdges: true,
  });
  wheel.position.set(1.65, 1.45, -0.88);
  base.add(wheel);

  const hoseElbow = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(1.65, 1.5, -1.35),
      new THREE.Vector3(0.75, 1.5, -1.35),
      new THREE.Vector3(0.3, 0.48, 0.6),
    ],
    0.14,
    { mat: palette.pipeMetal, flangeCount: 3 },
  );
  base.add(hoseElbow);

  const bollard = createAmeIndustrialColumn(palette, 1.5, 0.22, 0.22);
  bollard.position.set(-2.05, 1.15, 1.55);
  base.add(bollard);
  const bollardLamp = makeAmeMesh(new THREE.SphereGeometry(0.16, 10, 8), palette.amberGlow, palette, {
    noEdges: true,
  });
  bollardLamp.position.set(-2.05, 1.95, 1.55);
  base.add(bollardLamp);

  // Steel cargo crates & drain grate
  const crate = createBeveledAmeBlockMesh(1.15, 0.95, 1.05, palette.rivetedSteel, palette);
  crate.position.set(-1.3, 0.85, 1.25);
  base.add(crate);

  const grate = createBeveledAmeBlockMesh(1.6, 0.12, 1.6, palette.steelGrate, palette);
  grate.position.set(0.3, 0.44, 1.45);
  base.add(grate);
  root.add(base);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

function buildStormFloodlightTowers(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_30_Storm_Floodlight_Towers';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.52, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.26;
  base.add(pad);

  const junctionBox = createBeveledAmeBlockMesh(1.8, 1.8, 1.4, palette.slateDark, palette);
  junctionBox.position.set(0, 1.35, -0.9);
  base.add(junctionBox);
  addAmeChamferedCornerArmor(base, palette, 1.8, 1.4, 0.45, 1.75, {
    pilasterW: 0.18,
    collarCount: 1,
    centerX: 0,
    centerZ: -0.9,
  });
  const boxDoor = createBeveledAmeBlockMesh(1.35, 1.25, 0.12, palette.rivetedSteel, palette);
  boxDoor.position.set(0, 1.35, -0.18);
  base.add(boxDoor);

  // Twin floodlight pylon masts up to ~8.8m
  for (const [sx, h] of [
    [-1.4, 7.6],
    [1.4, 5.8],
  ] as const) {
    const plinth = createBeveledAmeBlockMesh(1.1, 1.0, 1.1, palette.slateConcrete, palette);
    plinth.position.set(sx, 0.95, 0.85);
    base.add(plinth);

    const mast = createAmeIndustrialColumn(palette, h - 1.2, 0.3, 0.3);
    mast.position.set(sx, 1.4 + (h - 1.2) * 0.5, 0.85);
    base.add(mast);

    const head = new THREE.Group();
    head.position.set(sx, h + 0.15, 0.85);
    const bar = createBeveledAmeBlockMesh(1.35, 0.22, 0.36, palette.steelTrim, palette);
    head.add(bar);

    for (const lx of [-0.42, 0.42]) {
      const cowl = createBeveledAmeDrumMesh(0.25, 0.19, 0.34, palette.slateDark, palette, {
        radialSegs: 14,
      });
      cowl.rotation.x = Math.PI / 2;
      cowl.position.set(lx, -0.02, 0.2);
      head.add(cowl);

      const lamp = makeAmeMesh(new THREE.SphereGeometry(0.18, 10, 8), palette.amberGlow, palette, {
        noEdges: true,
      });
      lamp.position.set(lx, -0.02, 0.32);
      head.add(lamp);
      animatedBeacons.push(lamp);
    }

    const beaconTop = makeAmeMesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      palette.crimsonBeacon,
      palette,
      { noEdges: true },
    );
    beaconTop.position.set(0, 0.32, 0);
    head.add(beaconTop);
    animatedBeacons.push(beaconTop);

    base.add(head);
    animatedHooks.push((t: number) => {
      head.rotation.y = Math.sin(t * 0.85 + sx) * 0.65;
    });
  }

  // Connecting overhead power conduit bridge between masts, junction box & adjacent building-wall flange plates
  const conduit = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-2.48, 3.8, 0.85),
      new THREE.Vector3(-1.4, 3.8, 0.85),
      new THREE.Vector3(0, 3.8, -0.4),
      new THREE.Vector3(1.4, 3.8, 0.85),
      new THREE.Vector3(2.48, 3.8, 0.85),
    ],
    0.14,
    { mat: palette.pipeVerdigris, flangeCount: 5 },
  );
  base.add(conduit);

  for (const sx of [-1, 1]) {
    const conduitWallPlate = createBeveledAmeBlockMesh(0.18, 0.62, 0.62, palette.steelTrim, palette);
    conduitWallPlate.position.set(sx * 2.48, 3.8, 0.85);
    base.add(conduitWallPlate);
  }

  const junctionRiser = createAmeIndustrialColumn(palette, 2.2, 0.2, 0.2);
  junctionRiser.position.set(0, 2.9, -0.4);
  base.add(junctionRiser);
  root.add(base);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildUtilityPoleAndStreetlampProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_31_Utility_Pole_Streetlamp_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.44, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.22;
  base.add(pad);

  const grate = createBeveledAmeBlockMesh(1.45, 0.1, 1.15, palette.steelGrate, palette);
  grate.position.set(1.25, 0.44, 1.35);
  base.add(grate);

  // Main power pole plinth + heavy steel pole mast
  const polePlinth = createBeveledAmeDrumMesh(0.46, 0.56, 0.72, palette.slateConcrete, palette, {
    radialSegs: 16,
  });
  polePlinth.position.set(-1.15, 0.76, -0.45);
  base.add(polePlinth);

  const mainPole = createAmeIndustrialColumn(palette, 5.9, 0.34, 0.34);
  mainPole.position.set(-1.15, 4.0, -0.45);
  base.add(mainPole);

  // Detailed meter cabinet with steel bezel, glass gauge dial & toggle breaker switches
  const meterBox = createBeveledAmeBlockMesh(0.76, 1.16, 0.48, palette.slateDark, palette);
  meterBox.position.set(-1.15, 1.9, -0.05);
  base.add(meterBox);
  const meterDoor = createBeveledAmeBlockMesh(0.62, 0.98, 0.08, palette.rivetedSteel, palette);
  meterDoor.position.set(-1.15, 1.9, 0.18);
  base.add(meterDoor);
  const gaugeDial = createBeveledAmeDrumMesh(0.13, 0.13, 0.08, palette.cyanBeacon, palette, {
    noEdges: true,
  });
  gaugeDial.rotation.x = Math.PI / 2;
  gaugeDial.position.set(-1.15, 2.08, 0.23);
  base.add(gaugeDial);
  const gaugeRim = makeAmeMesh(
    new THREE.TorusGeometry(0.14, 0.03, 8, 16),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  gaugeRim.position.set(-1.15, 2.08, 0.25);
  base.add(gaugeRim);
  for (const sx of [-0.14, 0.14]) {
    const toggle = createBeveledAmeBlockMesh(0.1, 0.14, 0.06, palette.akatsukiCrimson, palette, {
      noEdges: true,
    });
    toggle.position.set(-1.15 + sx, 1.66, 0.24);
    base.add(toggle);
  }

  const conduit = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.42, 0.45, -0.45),
      new THREE.Vector3(-1.42, 2.6, -0.45),
      new THREE.Vector3(-1.42, 4.85, -0.45),
    ],
    0.09,
    { mat: palette.pipeCopperRust, flangeCount: 3 },
  );
  base.add(conduit);

  // Secondary pedestrian streetlamp pole on opposite corner
  const subPlinth = createBeveledAmeDrumMesh(0.32, 0.4, 0.52, palette.slateDark, palette, {
    radialSegs: 14,
  });
  subPlinth.position.set(1.45, 0.66, 0.35);
  base.add(subPlinth);

  const subPole = createAmeIndustrialColumn(palette, 4.2, 0.24, 0.24);
  subPole.position.set(1.45, 2.95, 0.35);
  base.add(subPole);

  // Curb bollards & steel bench
  for (const [bx, bz] of [
    [-2.05, 1.55],
    [0.15, 1.85],
  ] as const) {
    const bol = createAmeBollard(palette, 0.96, 0.12, palette.akatsukiCrimson);
    bol.position.set(bx, 0.42, bz);
    base.add(bol);
  }
  const sidewalkBench = createBeveledAmeBlockMesh(1.9, 0.42, 0.58, palette.rivetedSteel, palette);
  sidewalkBench.position.set(0.25, 0.64, -1.55);
  base.add(sidewalkBench);
  for (const lx of [-0.6, 1.1]) {
    const leg = createBeveledAmeBlockMesh(0.2, 0.3, 0.52, palette.slateDark, palette, {
      noEdges: true,
    });
    leg.position.set(lx, 0.52, -1.55);
    base.add(leg);
  }
  root.add(base);

  // Upper transformer cluster, gooseneck lamps, banners & overhead cables (explode layer)
  const upperRig = trackLayer(explodeLayers, new THREE.Group(), 1.25);

  // Twin cylindrical transformer cans with cooling rib bands strapped to main pole
  for (const sx of [-1, 1]) {
    const clamp = createBeveledAmeBlockMesh(0.7, 0.14, 0.34, palette.steelTrim, palette, {
      noEdges: true,
    });
    clamp.position.set(-1.15 + sx * 0.28, 5.05, -0.45);
    upperRig.add(clamp);

    const xformer = createBeveledAmeDrumMesh(0.28, 0.3, 0.92, palette.pipeMetal, palette, {
      radialSegs: 16,
    });
    xformer.position.set(-1.15 + sx * 0.48, 5.0, -0.45);
    upperRig.add(xformer);

    const xband = createBeveledAmeDrumMesh(0.315, 0.315, 0.12, palette.slateDark, palette, {
      radialSegs: 16,
      noEdges: true,
    });
    xband.position.set(-1.15 + sx * 0.48, 5.0, -0.45);
    upperRig.add(xband);
  }

  // Dual high-voltage cross-arms with ceramic insulator cones
  for (const cy of [5.92, 6.56]) {
    const arm = createBeveledAmeBlockMesh(2.45, 0.16, 0.2, palette.steelTrim, palette);
    arm.position.set(-1.15, cy, -0.45);
    upperRig.add(arm);
    for (const ix of [-0.95, -0.35, 0.35, 0.95]) {
      const ins = createBeveledAmeDrumMesh(0.06, 0.09, 0.24, palette.gargoyleBronze, palette, {
        radialSegs: 10,
      });
      ins.position.set(-1.15 + ix, cy + 0.16, -0.45);
      upperRig.add(ins);
    }
  }

  // Side-mounted glowing Amegakure crimson-cloud rain banner on pole
  const bannerArm = createBeveledAmeBlockMesh(0.85, 0.08, 0.08, palette.steelTrim, palette, {
    noEdges: true,
  });
  bannerArm.position.set(-0.62, 4.25, -0.45);
  upperRig.add(bannerArm);
  const bannerMesh = makeAmeMesh(new THREE.BoxGeometry(0.68, 1.75, 0.04), palette.rainBanner, palette, {
    noEdges: true,
  });
  bannerMesh.position.set(-0.56, 3.35, -0.45);
  upperRig.add(bannerMesh);

  // Main pole gooseneck streetlamp + glowing amber storm lantern
  const mainLampArm = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.15, 5.58, -0.35),
      new THREE.Vector3(-0.65, 5.88, 0.35),
      new THREE.Vector3(-0.1, 5.65, 0.95),
    ],
    0.075,
    { mat: palette.steelTrim, flangeCount: 2 },
  );
  upperRig.add(mainLampArm);
  const mainLantern = createAmeStormLantern(palette, {
    radius: 0.22,
    height: 0.42,
    glowMat: palette.amberGlow,
    withHanger: true,
  });
  mainLantern.group.position.set(-0.1, 5.28, 0.95);
  upperRig.add(mainLantern.group);
  animatedBeacons.push(mainLantern.glowMesh);

  // Secondary pedestrian gooseneck lamp
  const subLampArm = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(1.45, 4.85, 0.35),
      new THREE.Vector3(1.15, 5.15, 0.85),
      new THREE.Vector3(0.85, 4.92, 1.25),
    ],
    0.065,
    { mat: palette.steelTrim, flangeCount: 2 },
  );
  upperRig.add(subLampArm);
  const subLantern = createAmeStormLantern(palette, {
    radius: 0.18,
    height: 0.36,
    glowMat: palette.amberGlow,
    withHanger: true,
  });
  subLantern.group.position.set(0.85, 4.6, 1.25);
  upperRig.add(subLantern.group);
  animatedBeacons.push(subLantern.glowMesh);

  // Sagging overhead catenary cables linking main pole cross-arm to sub-pole top & building-wall anchor box
  const cables = createAmeUtilityCables(
    palette,
    new THREE.Vector3(-0.25, 5.96, -0.45),
    new THREE.Vector3(1.45, 4.95, 0.35),
    0.66,
    3,
  );
  upperRig.add(cables);

  // Building-wall electrical hookup anchor plate & lateral feeder cables at left edge (x = -2.48)
  const wallHookupArm = createBeveledAmeBlockMesh(0.45, 0.16, 0.22, palette.steelTrim, palette);
  wallHookupArm.position.set(-2.3, 5.92, -0.45);
  upperRig.add(wallHookupArm);
  const wallHookupPlate = createBeveledAmeBlockMesh(0.18, 0.65, 0.65, palette.rivetedSteel, palette);
  wallHookupPlate.position.set(-2.5, 5.92, -0.45);
  upperRig.add(wallHookupPlate);
  upperRig.add(
    createAmeUtilityCables(
      palette,
      new THREE.Vector3(-1.15, 6.56, -0.45),
      new THREE.Vector3(-2.45, 5.92, -0.45),
      0.38,
      2,
    ),
  );

  // Spinning rain-gauge anemometer & crimson storm beacon framed cleanly atop pole (~7.4m)
  const topCapBeacon = makeAmeMesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    palette.crimsonBeacon,
    palette,
    { noEdges: true },
  );
  topCapBeacon.position.set(-1.15, 7.05, -0.45);
  upperRig.add(topCapBeacon);
  animatedBeacons.push(topCapBeacon);

  const anemometer = new THREE.Group();
  anemometer.position.set(-1.15, 7.3, -0.45);
  const mastPin = createBeveledAmeDrumMesh(0.05, 0.08, 0.42, palette.steelTrim, palette, {
    noEdges: true,
  });
  mastPin.position.y = -0.14;
  anemometer.add(mastPin);
  const rotorBar = createBeveledAmeBlockMesh(1.1, 0.06, 0.06, palette.steelTrim, palette, {
    noEdges: true,
  });
  anemometer.add(rotorBar);
  for (const cx of [-0.52, 0.52]) {
    const cup = createBeveledAmeDrumMesh(0.1, 0.07, 0.14, palette.cyanBeacon, palette, {
      noEdges: true,
    });
    cup.position.set(cx, 0.06, 0);
    anemometer.add(cup);
  }
  upperRig.add(anemometer);
  animatedHooks.push((t: number) => {
    anemometer.rotation.y = t * 1.9;
  });

  root.add(upperRig);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildGargoyleShrineBasinProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_32_Gargoyle_Shrine_Basin_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.2, 0.42, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.04,
  });
  plinth.position.y = 0.21;
  base.add(plinth);

  // Compact octagonal raised stone fountain basin curb & dark reflective rainwater pool
  const basinCurb = createBeveledAmeDrumMesh(1.72, 1.82, 0.62, palette.slateConcrete, palette, {
    radialSegs: 8,
    bevel: 0.05,
  });
  basinCurb.position.set(0, 0.65, 0.22);
  base.add(basinCurb);

  const waterSurface = createBeveledAmeDrumMesh(1.45, 1.45, 0.16, palette.canalWater, palette, {
    radialSegs: 8,
    bevel: 0.02,
    noEdges: true,
  });
  waterSurface.position.set(0, 0.92, 0.22);
  base.add(waterSurface);

  // Symmetric bronze drain grilles on front cobblestone apron + corner iron chain bollards
  for (const gx of [-1.45, 1.45]) {
    const grate = createBeveledAmeBlockMesh(0.95, 0.1, 0.6, palette.steelGrate, palette);
    grate.position.set(gx, 0.42, 2.12);
    base.add(grate);
  }

  for (const sx of [-1, 1]) {
    const lanternPost = createAmeIndustrialColumn(palette, 1.85, 0.22, 0.22);
    lanternPost.position.set(sx * 1.92, 1.3, 1.38);
    base.add(lanternPost);

    const stoneLantern = createAmeStormLantern(palette, {
      radius: 0.2,
      height: 0.38,
      glowMat: palette.amberGlow,
      capMat: palette.gargoyleBronze,
    });
    stoneLantern.group.position.set(sx * 1.92, 2.42, 1.38);
    base.add(stoneLantern.group);
    animatedBeacons.push(stoneLantern.glowMesh);

    const chain = createAmeUtilityCables(
      palette,
      new THREE.Vector3(sx * 1.92, 1.35, 1.38),
      new THREE.Vector3(sx * 1.42, 0.85, 0.28),
      0.16,
      1,
    );
    base.add(chain);
  }

  // Stepped dark-iron offering incense brazier cauldron out on front apron (zero overlap with curb)
  const brazierPedestal = createBeveledAmeDrumMesh(0.24, 0.34, 0.42, palette.slateDark, palette, {
    radialSegs: 12,
  });
  brazierPedestal.position.set(0, 0.62, 2.24);
  base.add(brazierPedestal);
  const brazierBowl = createBeveledAmeDrumMesh(0.36, 0.2, 0.24, palette.rivetedSteel, palette, {
    radialSegs: 14,
  });
  brazierBowl.position.set(0, 0.92, 2.24);
  base.add(brazierBowl);
  const brazierRim = makeAmeMesh(new THREE.TorusGeometry(0.33, 0.045, 8, 16), palette.gargoyleBronze, palette, {
    noEdges: true,
  });
  brazierRim.rotation.x = Math.PI / 2;
  brazierRim.position.set(0, 1.03, 2.24);
  base.add(brazierRim);
  const coals = makeAmeMesh(new THREE.SphereGeometry(0.24, 12, 8), palette.crimsonBeacon, palette, {
    noEdges: true,
  });
  coals.scale.set(0.95, 0.5, 0.95);
  coals.position.set(0, 1.0, 2.24);
  base.add(coals);
  animatedBeacons.push(coals);

  root.add(base);

  // Gargoyle monument & cascading spillway + chamfered corner armor & building-wall feed pipes (explode layer)
  const shrineMonument = trackLayer(explodeLayers, new THREE.Group(), 1.15);
  const stele = createBeveledAmeBlockMesh(2.5, 3.6, 1.4, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  stele.position.set(0, 2.15, -1.38);
  shrineMonument.add(stele);
  addAmeChamferedCornerArmor(shrineMonument, palette, 2.5, 1.4, 0.38, 3.52, {
    pilasterW: 0.2,
    collarCount: 1,
    centerX: 0,
    centerZ: -1.38,
  });

  // Twin side copper & verdigris feed risers climbing the shrine stele + lateral building-wall flange couplers
  for (const sx of [-1, 1]) {
    const riser = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(sx * 2.48, 2.15, -1.38),
        new THREE.Vector3(sx * 1.32, 2.15, -1.38),
        new THREE.Vector3(sx * 1.32, 0.45, -1.38),
        new THREE.Vector3(sx * 1.32, 2.4, -1.38),
        new THREE.Vector3(sx * 0.78, 3.35, -1.08),
      ],
      0.14,
      { mat: sx > 0 ? palette.pipeVerdigris : palette.pipeCopperRust, flangeCount: 4 },
    );
    shrineMonument.add(riser);

    const feedWallPlate = createBeveledAmeBlockMesh(0.18, 0.62, 0.62, palette.steelTrim, palette);
    feedWallPlate.position.set(sx * 2.48, 2.15, -1.38);
    shrineMonument.add(feedWallPlate);
  }

  // Scaled hooded Amegakure gargoyle fountain face (pure spout, no miniature balcony rail)
  const gargoyle = createAmeGargoyleFaceBalcony(palette, 4.0, 5.0, { hideBalconyRail: true });
  gargoyle.scale.setScalar(0.54);
  gargoyle.position.set(0, 2.68, -0.92);
  shrineMonument.add(gargoyle);

  // Shimmering rain-water jet pouring cleanly from underside lip of gargoyle tongue into pool
  const waterJet = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(0, 1.62, 1.24),
      new THREE.Vector3(0, 1.32, 1.32),
      new THREE.Vector3(0, 0.88, 1.34),
    ],
    0.1,
    { mat: palette.cyanBeacon, flangeMat: palette.cyanBeacon, flangeCount: 0 },
  );
  shrineMonument.add(waterJet);

  // Ripple ring in basin around jet impact
  const ripple = makeAmeMesh(new THREE.TorusGeometry(0.42, 0.045, 8, 20), palette.cyanBeacon, palette, {
    noEdges: true,
  });
  ripple.rotation.x = Math.PI / 2;
  ripple.position.set(0, 0.99, 1.34);
  shrineMonument.add(ripple);

  // Corrugated rain hood & Amegakure crest crowning the monument (~4.6m)
  const capHood = createAmeCorrugatedAwning(palette, 3.05, 1.95, 0.2);
  capHood.position.set(0, 4.18, -1.28);
  shrineMonument.add(capHood);

  const crest = createAmeCrestMedallion(palette, 0.42);
  crest.position.set(0, 4.25, -0.32);
  shrineMonument.add(crest);

  root.add(shrineMonument);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildCanalMooringBoatProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_33_Canal_Mooring_Boat_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);

  // Wet canal framing basin across 2x1 footprint (11.2m x 5.2m)
  const canalBed = createBeveledAmeBlockMesh(11.2, 0.24, 5.2, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.03,
  });
  canalBed.position.y = 0.12;
  base.add(canalBed);

  const canalWater = createBeveledAmeBlockMesh(10.6, 0.2, 3.1, palette.canalWater, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.02,
    noEdges: true,
  });
  canalWater.position.set(0, 0.24, 0.85);
  base.add(canalWater);

  // Back concrete quay promenade wall along z = -1.75
  const quayWall = createBeveledAmeBlockMesh(11.2, 1.18, 1.85, palette.wetCobble, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  quayWall.position.set(0, 0.62, -1.65);
  base.add(quayWall);

  // Riveted steel floating landing pier jutting forward from left quay
  const pierDeck = createBeveledAmeBlockMesh(4.4, 0.24, 2.35, palette.rivetedSteel, palette);
  pierDeck.position.set(-2.95, 0.72, 0.15);
  base.add(pierDeck);
  const pierGrate = createBeveledAmeBlockMesh(4.2, 0.08, 2.15, palette.steelGrate, palette, {
    noEdges: true,
  });
  pierGrate.position.set(-2.95, 0.86, 0.15);
  base.add(pierGrate);

  for (const px of [-4.85, -3.0, -1.15]) {
    for (const pz of [-0.75, 1.05]) {
      const piling = createAmeIndustrialColumn(palette, 0.96, 0.22, 0.22);
      piling.position.set(px, 0.52, pz);
      base.add(piling);
    }
  }

  // Mooring bollards along pier & quay + dock bumper fenders + coiled rope
  for (const fx of [-3.85, -2.05]) {
    const fender = createBeveledAmeBlockMesh(0.95, 0.22, 0.16, palette.slateDark, palette);
    fender.position.set(fx, 0.68, 1.32);
    base.add(fender);
    const fenderTrim = createBeveledAmeBlockMesh(0.88, 0.08, 0.18, palette.akatsukiCrimson, palette, {
      noEdges: true,
    });
    fenderTrim.position.set(fx, 0.68, 1.32);
    base.add(fenderTrim);
  }

  const coiledRope = makeAmeMesh(
    new THREE.TorusGeometry(0.24, 0.055, 8, 16),
    palette.pipeCopperRust,
    palette,
    { noEdges: true },
  );
  coiledRope.rotation.x = Math.PI / 2;
  coiledRope.position.set(-1.68, 0.92, 0.92);
  base.add(coiledRope);

  for (const [bx, by, bz] of [
    [-1.1, 0.88, 1.05],
    [-4.75, 0.88, 1.05],
    [1.6, 1.2, -0.9],
    [4.4, 1.2, -0.9],
  ] as const) {
    const bol = createAmeBollard(palette, 0.65, 0.11, palette.pipeCopperRust);
    bol.position.set(bx, by, bz);
    base.add(bol);
  }

  // Hand-lever bilge pump, waterproof drums & cargo crates on quay/pier
  const pumpBase = createBeveledAmeDrumMesh(0.28, 0.34, 0.95, palette.pipeCopperRust, palette, {
    radialSegs: 14,
  });
  pumpBase.position.set(-4.3, 1.65, -1.65);
  base.add(pumpBase);
  const pumpHandle = createBeveledAmeBlockMesh(0.12, 0.12, 0.9, palette.akatsukiCrimson, palette);
  pumpHandle.position.set(-4.3, 2.02, -1.35);
  pumpHandle.rotation.x = -0.35;
  base.add(pumpHandle);

  const crateA = createAmeCargoCrate(palette, 1.1, 0.9, 0.95, palette.rivetedSteel);
  crateA.position.set(-2.8, 1.18, -1.7);
  base.add(crateA);
  const crateB = createAmeCargoCrate(palette, 0.85, 0.72, 0.85, palette.slateConcrete);
  crateB.position.set(-1.5, 1.18, -1.7);
  base.add(crateB);

  for (const dx of [3.3, 4.15]) {
    const drum = createBeveledAmeDrumMesh(0.32, 0.34, 0.95, palette.pipeCopperRust, palette, {
      radialSegs: 14,
    });
    drum.position.set(dx, 1.65, -1.65);
    base.add(drum);
  }

  // Quay storm lantern mast (~4.1m) + corrugated quay gear shelter
  const lampPost = createAmeIndustrialColumn(palette, 2.85, 0.22, 0.22);
  lampPost.position.set(-4.85, 2.25, -1.55);
  base.add(lampPost);
  const lantern = createAmeStormLantern(palette, {
    radius: 0.2,
    height: 0.4,
    glowMat: palette.amberGlow,
  });
  lantern.group.position.set(-4.85, 3.88, -1.55);
  base.add(lantern.group);
  animatedBeacons.push(lantern.glowMesh);

  root.add(base);

  // Detailed riveted flat-bottom Amegakure canal gondola skiff moored beside pier
  const boatGroup = trackLayer(explodeLayers, new THREE.Group(), 0.75);
  boatGroup.position.set(1.85, 0.24, 1.05);

  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.55, 0);
  hullShape.quadraticCurveTo(-1.85, 0.78, -0.5, 0.86);
  hullShape.lineTo(1.15, 0.82);
  hullShape.quadraticCurveTo(2.15, 0.65, 2.75, 0);
  hullShape.quadraticCurveTo(2.15, -0.65, 1.15, -0.82);
  hullShape.lineTo(-0.5, -0.86);
  hullShape.quadraticCurveTo(-1.85, -0.78, -2.55, 0);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 8,
  });
  hullGeo.rotateX(-Math.PI / 2);
  hullGeo.computeVertexNormals();
  const hull = makeAmeMesh(hullGeo, palette.slateDark, palette, {
    subtleEdges: true,
    edgeAngle: 42,
  });
  hull.position.y = 0.02;
  boatGroup.add(hull);

  // Gunwale crimson trim band & recessed grated bilge deck
  const deck = createBeveledAmeBlockMesh(3.4, 0.14, 1.12, palette.steelGrate, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.02,
    noEdges: true,
  });
  deck.position.y = 0.48;
  boatGroup.add(deck);

  for (const sz of [-0.72, 0.72]) {
    const rail = createBeveledAmeBlockMesh(3.6, 0.14, 0.14, palette.akatsukiCrimson, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
      noEdges: true,
    });
    rail.position.set(0, 0.56, sz);
    boatGroup.add(rail);
  }

  // Curved crimson bow & stern stem fins for authentic Amegakure skiff silhouette
  const bowStem = createBeveledAmeBlockMesh(0.32, 0.42, 0.14, palette.akatsukiCrimson, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  bowStem.position.set(2.58, 0.48, 0);
  bowStem.rotation.z = -0.34;
  boatGroup.add(bowStem);

  const sternStem = createBeveledAmeBlockMesh(0.28, 0.34, 0.16, palette.akatsukiCrimson, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  sternStem.position.set(-2.42, 0.45, 0);
  sternStem.rotation.z = 0.28;
  boatGroup.add(sternStem);

  // Three riveted bench thwarts & resting wooden/steel oar
  for (const tx of [-1.05, 0.0, 1.05]) {
    const bench = createBeveledAmeBlockMesh(0.38, 0.12, 1.38, palette.rivetedSteel, palette);
    bench.position.set(tx, 0.58, 0);
    boatGroup.add(bench);
  }

  const oarShaft = createBeveledAmeBlockMesh(2.65, 0.07, 0.07, palette.pipeCopperRust, palette, {
    noEdges: true,
  });
  oarShaft.position.set(0.25, 0.66, 0.36);
  oarShaft.rotation.y = 0.18;
  boatGroup.add(oarShaft);

  // Curved steel rain-canopy frame over aft half of gondola
  const aftCanopy = createAmeCorrugatedAwning(palette, 1.85, 1.56, 0.12);
  aftCanopy.position.set(-0.75, 1.48, 0);
  boatGroup.add(aftCanopy);
  for (const cx of [-1.45, -0.05]) {
    for (const cz of [-0.62, 0.62]) {
      const stanchion = createBeveledAmeBlockMesh(0.08, 0.98, 0.08, palette.steelTrim, palette, {
        noEdges: true,
      });
      stanchion.position.set(cx, 0.98, cz);
      boatGroup.add(stanchion);
    }
  }

  // Bow lantern mast + crimson storm prow light
  const bowPost = createBeveledAmeBlockMesh(0.1, 0.92, 0.1, palette.steelTrim, palette, {
    noEdges: true,
  });
  bowPost.position.set(2.15, 0.88, 0);
  boatGroup.add(bowPost);
  const bowLantern = createAmeStormLantern(palette, {
    radius: 0.14,
    height: 0.28,
    glowMat: palette.amberGlow,
  });
  bowLantern.group.position.set(2.15, 1.44, 0);
  boatGroup.add(bowLantern.group);
  animatedBeacons.push(bowLantern.glowMesh);

  root.add(boatGroup);

  // Subtle canal gentle bobbing animation keeping boat grounded in the water slab
  animatedHooks.push((t: number) => {
    boatGroup.position.y = 0.24 + Math.sin(t * 1.4) * 0.045;
    boatGroup.rotation.z = Math.sin(t * 1.1) * 0.025;
  });

  // Mooring tether chain linking quay bollard to boat bow
  const tether = createAmeUtilityCables(
    palette,
    new THREE.Vector3(-1.1, 1.35, 1.05),
    new THREE.Vector3(0.4, 0.72, 1.05),
    0.18,
    1,
  );
  root.add(tether);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildAlleyVentAndCondenserProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_34_Alley_Vent_Condenser_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.44, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.22;
  base.add(pad);

  // Heavy I-beam steel condenser cage frame supporting 2 tiers of AC chiller boxes + building-wall docking flanges
  const frameBack = createBeveledAmeBlockMesh(3.8, 3.25, 0.26, palette.slateDark, palette);
  frameBack.position.set(-0.35, 1.98, -1.45);
  base.add(frameBack);
  addAmeChamferedCornerArmor(base, palette, 3.8, 0.26, 0.42, 3.15, {
    pilasterW: 0.2,
    collarCount: 1,
    centerX: -0.35,
    centerZ: -1.45,
  });

  // Lateral wall-docking ventilation duct & bolted flange plate at left edge (x = -2.48)
  const lateralDuct = createBeveledAmeBlockMesh(0.85, 0.72, 0.72, palette.pipeMetal, palette);
  lateralDuct.position.set(-2.15, 2.72, -0.88);
  base.add(lateralDuct);
  const lateralWallFlange = createBeveledAmeBlockMesh(0.2, 1.05, 1.05, palette.steelTrim, palette);
  lateralWallFlange.position.set(-2.52, 2.72, -0.88);
  base.add(lateralWallFlange);

  for (const fx of [-2.15, -0.35, 1.45]) {
    const col = createAmeIndustrialColumn(palette, 3.25, 0.22, 0.22);
    col.position.set(fx, 1.98, -0.35);
    base.add(col);
  }
  for (const sy of [0.85, 2.15, 3.48]) {
    const shelf = createBeveledAmeBlockMesh(3.9, 0.16, 1.35, palette.steelTrim, palette);
    shelf.position.set(-0.35, sy, -0.88);
    base.add(shelf);
  }

  // Four animated industrial AC fan condenser units packed onto the two rack shelves
  const fanSlots: Array<[number, number, number]> = [
    [-1.25, 1.42, 0],
    [0.55, 1.42, 1.2],
    [-1.25, 2.72, 2.4],
    [0.55, 2.72, 3.6],
  ];
  for (const [cx, cy, phase] of fanSlots) {
    const unit = createAmeExhaustFanUnit(palette, 1.42, 0.96, 0.82);
    unit.group.position.set(cx, cy, -0.82);
    base.add(unit.group);
    animatedHooks.push((t: number) => {
      unit.fanRotor.rotation.z = t * 5.8 + phase;
    });
  }

  // Rear copper refrigerant pipe manifold cleanly routed behind cage frame (zero floor clipping)
  const freonPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-2.1, 0.5, -1.55),
      new THREE.Vector3(-2.1, 2.85, -1.55),
      new THREE.Vector3(1.52, 2.85, -1.55),
      new THREE.Vector3(1.52, 0.5, -1.55),
    ],
    0.13,
    { mat: palette.pipeCopperRust, flangeCount: 5 },
  );
  base.add(freonPipe);

  // Foreground steel floor grate, detailed industrial breaker cabinet & hazard crate
  const floorGrate = createBeveledAmeBlockMesh(2.4, 0.12, 1.5, palette.steelGrate, palette);
  floorGrate.position.set(-0.55, 0.44, 1.25);
  base.add(floorGrate);

  const electricalPanel = createBeveledAmeBlockMesh(0.9, 1.55, 0.65, palette.slateConcrete, palette);
  electricalPanel.position.set(1.75, 1.15, 1.05);
  base.add(electricalPanel);
  const panelDoor = createBeveledAmeBlockMesh(0.72, 1.18, 0.08, palette.rivetedSteel, palette);
  panelDoor.position.set(1.75, 1.14, 1.36);
  base.add(panelDoor);
  const panelStripe = createBeveledAmeBlockMesh(0.74, 0.14, 0.1, palette.akatsukiCrimson, palette, {
    noEdges: true,
  });
  panelStripe.position.set(1.75, 0.72, 1.37);
  base.add(panelStripe);
  const statusLamp = makeAmeMesh(new THREE.SphereGeometry(0.11, 10, 8), palette.cyanBeacon, palette, {
    noEdges: true,
  });
  statusLamp.position.set(1.75, 1.62, 1.41);
  base.add(statusLamp);
  animatedBeacons.push(statusLamp);

  const alleyCrate = createAmeCargoCrate(palette, 0.95, 0.8, 0.85, palette.rivetedSteel);
  alleyCrate.position.set(-1.85, 0.42, 1.35);
  base.add(alleyCrate);

  root.add(base);

  // Sloped corrugated zinc rain hood & exterior side-mounted vertical exhaust stack (zero clipping!)
  const upperHood = trackLayer(explodeLayers, new THREE.Group(), 1.15);
  const hood = createAmeCorrugatedAwning(palette, 3.82, 1.82, 0.24);
  hood.position.set(-0.52, 3.82, -0.78);
  upperHood.add(hood);

  const sideCollector = createBeveledAmeBlockMesh(0.68, 0.46, 0.54, palette.pipeMetal, palette);
  sideCollector.position.set(1.56, 2.38, -0.82);
  upperHood.add(sideCollector);

  const ductRiser = createBeveledAmeDrumMesh(0.32, 0.36, 2.45, palette.pipeMetal, palette, {
    radialSegs: 16,
  });
  ductRiser.position.set(1.94, 3.05, -0.82);
  upperHood.add(ductRiser);

  const ductCollar = createBeveledAmeDrumMesh(0.4, 0.36, 0.14, palette.steelTrim, palette, {
    radialSegs: 16,
    noEdges: true,
  });
  ductCollar.position.set(1.94, 4.24, -0.82);
  upperHood.add(ductCollar);

  const steam = createAmeSteamCluster(palette, 1.45, 1.35, 0.92, 34);
  steam.position.set(1.94, 4.5, -0.82);
  upperHood.add(steam);

  root.add(upperHood);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildCheckpointBarrierProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_35_Checkpoint_Barrier_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: Array<(t: number) => void> = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(11.2, 0.44, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.04,
  });
  pad.position.y = 0.22;
  base.add(pad);

  // Armored shinobi guardhouse kiosk on left flank + chamfered corner armor
  const guardPlinth = createBeveledAmeBlockMesh(3.2, 0.38, 3.1, palette.slateDark, palette);
  guardPlinth.position.set(-3.45, 0.56, -0.45);
  base.add(guardPlinth);
  const guardCabin = createBeveledAmeBlockMesh(2.85, 2.55, 2.75, palette.rivetedSteel, palette);
  guardCabin.position.set(-3.45, 1.98, -0.45);
  base.add(guardCabin);
  addAmeChamferedCornerArmor(base, palette, 2.85, 2.75, 0.72, 2.5, {
    pilasterW: 0.2,
    collarCount: 1,
    centerX: -3.45,
    centerZ: -0.45,
  });
  const cabinSlits = createBeveledAmeBlockMesh(2.96, 0.85, 2.86, palette.windowSlit, palette, {
    noEdges: true,
  });
  cabinSlits.position.set(-3.45, 2.38, -0.45);
  base.add(cabinSlits);

  const crest = createAmeCrestMedallion(palette, 0.46);
  crest.position.set(-3.45, 1.42, 0.98);
  base.add(crest);

  const cabinDoor = createBeveledAmeBlockMesh(0.14, 1.9, 1.05, palette.slateDark, palette);
  cabinDoor.position.set(-2.0, 1.65, -0.45);
  base.add(cabinDoor);

  // Barrier motor pedestal with crimson/amber signal housing + oscillating drop arm
  const motorBox = createBeveledAmeBlockMesh(0.95, 1.45, 0.95, palette.slateDark, palette);
  motorBox.position.set(-1.35, 1.1, 0.15);
  base.add(motorBox);
  const signalLamp = makeAmeMesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    palette.crimsonBeacon,
    palette,
    { noEdges: true },
  );
  signalLamp.position.set(-1.35, 1.56, 0.66);
  base.add(signalLamp);
  animatedBeacons.push(signalLamp);

  const barrierArmPivot = new THREE.Group();
  barrierArmPivot.position.set(-1.1, 1.38, 0.15);
  const armBeam = createBeveledAmeBlockMesh(5.45, 0.18, 0.16, palette.akatsukiCrimson, palette);
  armBeam.position.set(2.7, 0, 0);
  barrierArmPivot.add(armBeam);
  for (const bx of [0.85, 2.05, 3.25, 4.45]) {
    const stripe = createBeveledAmeBlockMesh(0.45, 0.21, 0.19, palette.corrugatedZinc, palette, {
      noEdges: true,
    });
    stripe.position.set(bx, 0, 0);
    barrierArmPivot.add(stripe);
  }
  const counterWeight = createBeveledAmeBlockMesh(0.92, 0.36, 0.36, palette.steelTrim, palette);
  counterWeight.position.set(-0.48, 0, 0);
  barrierArmPivot.add(counterWeight);
  base.add(barrierArmPivot);

  animatedHooks.push((t: number) => {
    // Subtle rhythmic patrol barrier raise/lower wave
    barrierArmPivot.rotation.z = Math.max(0, Math.sin(t * 0.65)) * 0.42;
  });

  const catchPost = createAmeBollard(palette, 1.25, 0.16, palette.amberGlow);
  catchPost.position.set(4.15, 0.4, 0.15);
  base.add(catchPost);
  const catchFork = createBeveledAmeBlockMesh(0.28, 0.22, 0.34, palette.steelTrim, palette, {
    noEdges: true,
  });
  catchFork.position.set(4.15, 1.55, 0.15);
  base.add(catchFork);

  // Heavy anti-intrusion Jersey concrete barricades & traffic bollards
  for (const [jx, jz] of [
    [2.6, 1.75],
    [4.2, 1.75],
    [2.6, -1.65],
    [-3.45, 1.78],
  ] as const) {
    const jersey = createBeveledAmeBlockMesh(1.45, 0.85, 0.56, palette.slateConcrete, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.04,
    });
    jersey.position.set(jx, 0.82, jz);
    base.add(jersey);

    const stripeTop = createBeveledAmeBlockMesh(1.48, 0.16, 0.58, palette.akatsukiCrimson, palette, {
      noEdges: true,
    });
    stripeTop.position.set(jx, 1.15, jz);
    base.add(stripeTop);
  }

  for (const bx of [-0.55, 0.75, 1.95]) {
    const bol = createAmeBollard(palette, 0.92, 0.11, palette.akatsukiCrimson);
    bol.position.set(bx, 0.42, -1.65);
    base.add(bol);
  }

  // Far-right security pillar supporting overhead sensor arch
  const rightPillar = createAmeIndustrialColumn(palette, 4.15, 0.42, 0.42);
  rightPillar.position.set(4.65, 2.45, -0.45);
  base.add(rightPillar);

  root.add(base);

  // Overhead canopy roof & road-spanning chakra scanner beam with lateral building-wall anchor flanges (~5.1m)
  const canopyLayer = trackLayer(explodeLayers, new THREE.Group(), 1.2);
  const kioskRoof = createAmeCorrugatedAwning(palette, 3.65, 3.45, 0.18);
  kioskRoof.position.set(-3.45, 3.48, -0.25);
  canopyLayer.add(kioskRoof);

  const roofSaddlePost = createAmeIndustrialColumn(palette, 1.1, 0.34, 0.34);
  roofSaddlePost.position.set(-3.45, 3.86, -0.45);
  canopyLayer.add(roofSaddlePost);

  const overheadSpan = createBeveledAmeBlockMesh(10.8, 0.36, 0.52, palette.steelTrim, palette);
  overheadSpan.position.set(0.05, 4.35, -0.45);
  canopyLayer.add(overheadSpan);

  for (const sx of [-5.38, 5.48]) {
    const wallAnchorPlate = createBeveledAmeBlockMesh(0.24, 0.92, 1.15, palette.rivetedSteel, palette);
    wallAnchorPlate.position.set(sx, 4.35, -0.45);
    canopyLayer.add(wallAnchorPlate);
  }

  const gateSign = createAmeNeonBillboardBox(palette, palette.signArmory, 1.9, 0.82, 0.24, {
    withMountBack: false,
  });
  gateSign.position.set(0.85, 4.45, 0.02);
  canopyLayer.add(gateSign);

  for (const [bx, bz, mat] of [
    [-3.45, -0.45, palette.cyanBeacon],
    [4.65, -0.45, palette.crimsonBeacon],
  ] as const) {
    const pole = createBeveledAmeDrumMesh(0.08, 0.11, 0.85, palette.steelTrim, palette);
    pole.position.set(bx, 4.45, bz);
    canopyLayer.add(pole);
    const orb = makeAmeMesh(new THREE.SphereGeometry(0.18, 12, 10), mat, palette, { noEdges: true });
    orb.position.set(bx, 4.98, bz);
    canopyLayer.add(orb);
    animatedBeacons.push(orb);
  }
  root.add(canopyLayer);

  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}

function buildRainyCanalFoodStallProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_36_Rainy_Canal_Food_Stall_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.42, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.21;
  base.add(pad);

  // Grated duckboard platform keeping diner boots out of puddles
  const duckboard = createBeveledAmeBlockMesh(4.4, 0.12, 2.1, palette.steelGrate, palette);
  duckboard.position.set(0, 0.44, 1.15);
  base.add(duckboard);

  // Riveted street-food Yatai cart body & prep counter
  const cartChassis = createBeveledAmeBlockMesh(3.45, 1.05, 1.48, palette.slateDark, palette);
  cartChassis.position.set(-0.2, 1.06, -0.58);
  base.add(cartChassis);
  const counterTop = createBeveledAmeBlockMesh(3.75, 0.16, 1.72, palette.pipeCopperRust, palette);
  counterTop.position.set(-0.2, 1.62, -0.42);
  base.add(counterTop);

  // Cart wheels grounded onto wet cobble pad
  for (const wx of [-1.45, 1.05]) {
    const wheel = createBeveledAmeDrumMesh(0.32, 0.32, 0.14, palette.steelTrim, palette, {
      radialSegs: 16,
      bevel: 0.02,
    });
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.68, 0.22);
    base.add(wheel);
  }

  // Steaming iron noodle cauldron kettle + broth ladle + ramen bowls on counter
  const kettle = createBeveledAmeDrumMesh(0.38, 0.32, 0.42, palette.rivetedSteel, palette, {
    radialSegs: 16,
  });
  kettle.position.set(-0.95, 1.88, -0.42);
  base.add(kettle);
  const broth = makeAmeMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14),
    palette.amberGlow,
    palette,
    { noEdges: true },
  );
  broth.position.set(-0.95, 2.06, -0.42);
  base.add(broth);

  const steam = createAmeSteamCluster(palette, 1.1, 1.0, 0.72, 36);
  steam.position.set(-0.95, 2.38, -0.42);
  base.add(steam);

  for (const bx of [0.15, 0.72]) {
    const bowl = createBeveledAmeDrumMesh(0.16, 0.08, 0.14, palette.akatsukiCrimson, palette, {
      radialSegs: 14,
      bevel: 0.015,
    });
    bowl.position.set(bx, 1.76, 0.05);
    base.add(bowl);

    const brothTop = makeAmeMesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.03, 12),
      palette.amberGlow,
      palette,
      { noEdges: true },
    );
    brothTop.position.set(bx, 1.83, 0.05);
    base.add(brothTop);
  }

  // Counter chopstick stand cup
  const chopstickCup = createBeveledAmeDrumMesh(0.08, 0.07, 0.2, palette.steelTrim, palette, {
    radialSegs: 10,
  });
  chopstickCup.position.set(1.12, 1.8, 0.14);
  base.add(chopstickCup);

  // Three riveted diner barstools + supply crate & umbrella bucket
  for (const sx of [-1.25, -0.2, 0.85]) {
    const stem = createBeveledAmeDrumMesh(0.08, 0.16, 0.56, palette.steelTrim, palette, {
      radialSegs: 12,
    });
    stem.position.set(sx, 0.74, 1.15);
    base.add(stem);
    const seat = createBeveledAmeDrumMesh(0.24, 0.24, 0.1, palette.pipeCopperRust, palette, {
      radialSegs: 14,
    });
    seat.position.set(sx, 1.05, 1.15);
    base.add(seat);
  }

  const crate = createAmeCargoCrate(palette, 0.82, 0.72, 0.82, palette.rivetedSteel);
  crate.position.set(1.92, 0.4, -0.85);
  base.add(crate);

  const umbrellaBin = createBeveledAmeDrumMesh(0.24, 0.22, 0.65, palette.pipeMetal, palette, {
    radialSegs: 14,
  });
  umbrellaBin.position.set(-2.05, 0.72, 0.88);
  base.add(umbrellaBin);

  // Corner canopy stanchion posts anchored down to base pad
  for (const [px, pz] of [
    [-1.85, -1.3],
    [1.45, -1.3],
    [-1.85, 0.65],
    [1.45, 0.65],
  ] as const) {
    const post = createAmeIndustrialColumn(palette, 2.7, 0.16, 0.16);
    post.position.set(px, 1.72, pz);
    base.add(post);
  }
  root.add(base);

  // Corrugated rain roof, crimson noren valance flaps, hanging lanterns & '麺' sign (explode layer)
  const canopy = trackLayer(explodeLayers, new THREE.Group(), 1.15);
  const roof = createAmeCorrugatedAwning(palette, 4.15, 2.65, 0.22);
  roof.position.set(-0.2, 3.22, -0.25);
  canopy.add(roof);

  const norenRod = createBeveledAmeBlockMesh(3.26, 0.06, 0.06, palette.steelTrim, palette, {
    noEdges: true,
  });
  norenRod.position.set(-0.2, 2.68, 0.56);
  canopy.add(norenRod);
  for (const nx of [-1.34, -0.58, 0.18, 0.94]) {
    const flap = makeAmeMesh(new THREE.BoxGeometry(0.68, 0.48, 0.04), palette.akatsukiCrimson, palette, {
      noEdges: true,
    });
    flap.position.set(nx, 2.42, 0.56);
    canopy.add(flap);
  }

  const noodleSign = createAmeNeonBillboardBox(palette, palette.signRamen, 1.85, 0.82, 0.24, {
    withMountBack: false,
  });
  noodleSign.position.set(-0.2, 3.85, 0.35);
  canopy.add(noodleSign);

  for (const [lx, mat] of [
    [-1.4, palette.crimsonBeacon],
    [-0.2, palette.amberGlow],
    [1.0, palette.crimsonBeacon],
  ] as const) {
    const lantern = createAmeStormLantern(palette, {
      radius: 0.16,
      height: 0.34,
      glowMat: mat,
      withHanger: true,
    });
    lantern.group.position.set(lx, 2.68, 0.84);
    canopy.add(lantern.group);
    animatedBeacons.push(lantern.glowMesh);
  }
  root.add(canopy);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildConduitGantryProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_37_Conduit_Gantry_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(11.2, 0.44, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.04,
  });
  pad.position.y = 0.22;
  base.add(pad);

  // Left & right A-frame gantry support pylons framing open pass-through street lane
  for (const sx of [-1, 1]) {
    const gx = sx * 4.25;
    const footing = createBeveledAmeBlockMesh(2.05, 0.56, 3.15, palette.slateConcrete, palette);
    footing.position.set(gx, 0.66, 0);
    base.add(footing);

    for (const gz of [-0.95, 0.95]) {
      const col = createAmeIndustrialColumn(palette, 4.35, 0.36, 0.36);
      col.position.set(gx, 3.05, gz);
      base.add(col);
    }

    const crossBrace = createBeveledAmeBlockMesh(0.32, 0.32, 2.15, palette.steelTrim, palette);
    crossBrace.position.set(gx, 4.95, 0);
    base.add(crossBrace);

    // Street-facing steel protective bollards
    for (const bz of [-1.25, 1.25]) {
      const bol = createAmeBollard(palette, 0.96, 0.12, palette.akatsukiCrimson);
      bol.position.set(gx - sx * 1.18, 0.42, bz);
      base.add(bol);
    }
  }

  // Vertical caged access ladder climbing left gantry leg
  for (const lx of [-4.62, -4.18]) {
    const rail = createBeveledAmeBlockMesh(0.08, 4.35, 0.08, palette.steelTrim, palette, {
      noEdges: true,
    });
    rail.position.set(lx, 2.95, 1.26);
    base.add(rail);
  }
  for (let i = 0; i < 8; i++) {
    const rung = createBeveledAmeBlockMesh(0.46, 0.06, 0.06, palette.pipeMetal, palette, {
      noEdges: true,
    });
    rung.position.set(-4.4, 1.15 + i * 0.5, 1.26);
    base.add(rung);
  }

  // Ground-connected copper standpipe riser clearing catwalk at z=-1.24 then elbowing into trunk
  const riser = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(4.25, 0.45, -1.24),
      new THREE.Vector3(4.25, 5.55, -1.24),
      new THREE.Vector3(4.25, 5.55, -0.45),
    ],
    0.2,
    { mat: palette.pipeCopperRust, flangeCount: 4 },
  );
  base.add(riser);

  root.add(base);

  // Elevated truss bridge, triple trunk pipes, catwalk, building-docking pipe manifolds & hanging neon blade signs (explode layer)
  const gantryDeck = trackLayer(explodeLayers, new THREE.Group(), 1.35);

  const catwalk = createAmeCatwalkBalcony(palette, 9.2, 1.95);
  catwalk.position.set(0, 4.95, 0);
  gantryDeck.add(catwalk);

  // Diagonal under-deck knee braces & end building-wall pipe docking manifold boxes
  for (const sx of [-1, 1]) {
    for (const sz of [-0.95, 0.95]) {
      const kneeBrace = createBeveledAmeBlockMesh(1.45, 0.22, 0.22, palette.steelTrim, palette);
      kneeBrace.position.set(sx * 3.45, 4.35, sz);
      kneeBrace.rotation.z = sx * 0.55;
      gantryDeck.add(kneeBrace);
    }

    const wallDockBox = createBeveledAmeBlockMesh(0.42, 1.05, 1.85, palette.rivetedSteel, palette);
    wallDockBox.position.set(sx * 5.38, 5.55, 0.12);
    gantryDeck.add(wallDockBox);

    const wallFlangePlate = createBeveledAmeBlockMesh(0.22, 1.25, 2.05, palette.steelTrim, palette);
    wallFlangePlate.position.set(sx * 5.52, 5.55, 0.12);
    gantryDeck.add(wallFlangePlate);
  }

  for (const tx of [-2.2, 0, 2.2]) {
    const gusset = createBeveledAmeBlockMesh(0.28, 0.34, 2.05, palette.slateDark, palette);
    gusset.position.set(tx, 4.68, 0);
    gantryDeck.add(gusset);
  }

  // Three heavy overhead horizontal trunk pipes spanning the gantry into the wall-docking manifolds
  const pipeSpecs: Array<[number, number, number, THREE.Material]> = [
    [5.55, -0.45, 0.22, palette.pipeCopperRust],
    [5.62, 0.15, 0.25, palette.pipeVerdigris],
    [5.5, 0.68, 0.17, palette.rivetedSteel],
  ];
  for (const [py, pz, pr, pmat] of pipeSpecs) {
    const trunk = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(-5.45, py, pz),
        new THREE.Vector3(0, py + 0.08, pz),
        new THREE.Vector3(5.45, py, pz),
      ],
      pr,
      { mat: pmat, flangeCount: 6 },
    );
    gantryDeck.add(trunk);
  }

  // Crimson pressure handwheels along the elevated pipe manifold
  for (const wx of [-2.4, 2.4]) {
    const wheel = makeAmeMesh(
      new THREE.TorusGeometry(0.28, 0.06, 8, 16),
      palette.akatsukiCrimson,
      palette,
      { noEdges: true },
    );
    wheel.position.set(wx, 5.62, 0.44);
    gantryDeck.add(wheel);
  }

  // Dual suspended neon kanji blade signs hung neatly beneath the gantry girder
  const signDefs: Array<[number, THREE.Material]> = [
    [-1.75, palette.signIzakaya],
    [1.75, palette.signTea],
  ];
  for (const [sx, smat] of signDefs) {
    const hanger = createBeveledAmeBlockMesh(0.14, 0.65, 0.14, palette.steelTrim, palette, {
      noEdges: true,
    });
    hanger.position.set(sx, 4.72, 0.72);
    gantryDeck.add(hanger);

    const sign = createAmeNeonBillboardBox(palette, smat, 1.85, 0.85, 0.24, {
      withMountBack: false,
    });
    sign.position.set(sx, 4.18, 0.72);
    gantryDeck.add(sign);
  }

  // Dual storm beacon pylons crowning the gantry ends (~6.6m)
  for (const sx of [-4.25, 4.25]) {
    const mast = createBeveledAmeDrumMesh(0.08, 0.12, 1.2, palette.steelTrim, palette);
    mast.position.set(sx, 5.85, 0);
    gantryDeck.add(mast);

    const beacon = makeAmeMesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      sx < 0 ? palette.crimsonBeacon : palette.amberGlow,
      palette,
      { noEdges: true },
    );
    beacon.position.set(sx, 6.52, 0);
    gantryDeck.add(beacon);
    animatedBeacons.push(beacon);
  }
  root.add(gantryDeck);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildDrainageCulvertYardProps(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_38_Drainage_Culvert_Yard_Props';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  const base = trackLayer(explodeLayers, new THREE.Group(), 0);
  const pad = createBeveledAmeBlockMesh(5.2, 0.44, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
  });
  pad.position.y = 0.22;
  base.add(pad);

  // Concrete storm-drain culvert headwall + chamfered corner armor & building-wall feeder pipe
  const headwall = createBeveledAmeBlockMesh(2.45, 1.48, 0.65, palette.slateConcrete, palette);
  headwall.position.set(-1.1, 1.12, 0.82);
  base.add(headwall);
  addAmeChamferedCornerArmor(base, palette, 2.45, 0.65, 0.4, 1.42, {
    pilasterW: 0.18,
    collarCount: 1,
    centerX: -1.1,
    centerZ: 0.82,
  });

  // Building-to-culvert verdigris storm-drain feeder pipe with rear wall-docking flange plate
  const wallFeederPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-2.48, 1.35, 0.82),
      new THREE.Vector3(-1.1, 1.35, 0.82),
    ],
    0.2,
    { mat: palette.pipeVerdigris, flangeCount: 3 },
  );
  base.add(wallFeederPipe);
  const culvertWallPlate = createBeveledAmeBlockMesh(0.18, 0.72, 0.72, palette.steelTrim, palette);
  culvertWallPlate.position.set(-2.5, 1.35, 0.82);
  base.add(culvertWallPlate);

  const spillwayWater = createBeveledAmeBlockMesh(4.6, 0.16, 1.25, palette.canalWater, palette, {
    noEdges: true,
  });
  spillwayWater.position.set(0, 0.42, 1.78);
  base.add(spillwayWater);

  const grateBridge = createBeveledAmeBlockMesh(2.05, 0.12, 1.32, palette.steelGrate, palette);
  grateBridge.position.set(1.15, 0.48, 1.78);
  base.add(grateBridge);

  const outletPipe = createBeveledAmeDrumMesh(0.42, 0.42, 0.88, palette.pipeMetal, palette, {
    radialSegs: 16,
  });
  outletPipe.rotation.x = Math.PI / 2;
  outletPipe.position.set(-1.1, 0.92, 1.18);
  base.add(outletPipe);
  const outletVoid = makeAmeMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14),
    palette.portalVoid,
    palette,
    { noEdges: true },
  );
  outletVoid.rotation.x = Math.PI / 2;
  outletVoid.position.set(-1.1, 0.92, 1.56);
  base.add(outletVoid);

  // Flared concrete culvert wing-walls & cascading storm runoff stream into spillway
  for (const sx of [-1, 1]) {
    const wing = createBeveledAmeBlockMesh(0.36, 1.08, 0.95, palette.slateConcrete, palette);
    wing.position.set(-1.1 + sx * 1.06, 0.92, 1.24);
    wing.rotation.y = sx * 0.22;
    base.add(wing);
  }
  const runoffStream = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.1, 0.74, 1.48),
      new THREE.Vector3(-1.1, 0.58, 1.68),
      new THREE.Vector3(-1.1, 0.43, 1.84),
    ],
    0.09,
    { mat: palette.cyanBeacon, flangeMat: palette.cyanBeacon, flangeCount: 0 },
  );
  base.add(runoffStream);

  const runoffRipple = makeAmeMesh(
    new THREE.TorusGeometry(0.32, 0.035, 8, 18),
    palette.cyanBeacon,
    palette,
    { noEdges: true },
  );
  runoffRipple.rotation.x = Math.PI / 2;
  runoffRipple.position.set(-1.1, 0.5, 1.84);
  base.add(runoffRipple);

  // Two heavy riveted steel industrial skip dumpsters in rear yard
  for (const [dx, dz, rotY] of [
    [-1.25, -1.18, 0],
    [1.35, -1.18, 0.08],
  ] as const) {
    const skipGroup = new THREE.Group();
    skipGroup.position.set(dx, 0.4, dz);
    skipGroup.rotation.y = rotY;

    const tub = createBeveledAmeBlockMesh(2.05, 1.28, 1.45, palette.rivetedSteel, palette);
    tub.position.y = 0.68;
    skipGroup.add(tub);
    const rim = createBeveledAmeBlockMesh(2.18, 0.16, 1.58, palette.steelTrim, palette);
    rim.position.y = 1.32;
    skipGroup.add(rim);

    if (dx < 0) {
      const lid = createBeveledAmeBlockMesh(1.98, 0.12, 1.42, palette.corrugatedDark, palette);
      lid.position.set(0, 1.46, -0.04);
      lid.rotation.x = 0.12;
      skipGroup.add(lid);
    } else {
      // Recessed dark waste interior pit + angled scrap offcuts & rear lid hinges
      const innerVoid = createBeveledAmeBlockMesh(1.88, 0.12, 1.28, palette.portalVoid, palette, {
        noEdges: true,
      });
      innerVoid.position.set(0, 1.38, 0);
      skipGroup.add(innerVoid);

      const scrapSheet = createBeveledAmeBlockMesh(0.86, 0.08, 0.68, palette.corrugatedZinc, palette);
      scrapSheet.position.set(-0.32, 1.48, 0.12);
      scrapSheet.rotation.set(0.24, 0.32, 0.28);
      skipGroup.add(scrapSheet);

      const scrapPipe = createBeveledAmeDrumMesh(0.11, 0.11, 0.92, palette.pipeCopperRust, palette);
      scrapPipe.position.set(0.38, 1.52, -0.05);
      scrapPipe.rotation.set(0.55, 0.15, -0.48);
      skipGroup.add(scrapPipe);

      for (const hx of [-0.62, 0.62]) {
        const hinge = createBeveledAmeBlockMesh(0.16, 0.2, 0.16, palette.slateDark, palette, {
          noEdges: true,
        });
        hinge.position.set(hx, 1.44, -0.68);
        skipGroup.add(hinge);
      }

      const openLid = createBeveledAmeBlockMesh(1.98, 0.12, 1.36, palette.corrugatedDark, palette);
      openLid.position.set(0, 1.78, -0.58);
      openLid.rotation.x = -0.62;
      skipGroup.add(openLid);
    }

    base.add(skipGroup);
  }

  // Heavy industrial steel cable reel + stacked corrugated zinc bundle + bollards + safety lamp (~3.6m)
  const reel = createAmeCableReel(palette, 0.68, 0.88);
  reel.position.set(1.55, 0.4, 0.42);
  reel.rotation.y = -0.35;
  base.add(reel);

  const zincStack = createAmeCargoCrate(palette, 1.35, 0.56, 0.95, palette.corrugatedZinc);
  zincStack.position.set(0.05, 0.4, 0.18);
  base.add(zincStack);

  for (const [bx, bz] of [
    [-2.2, 1.95],
    [2.2, 1.95],
  ] as const) {
    const bol = createAmeBollard(palette, 0.92, 0.11, palette.akatsukiCrimson);
    bol.position.set(bx, 0.42, bz);
    base.add(bol);
  }

  const safetyPost = createAmeIndustrialColumn(palette, 2.75, 0.2, 0.2);
  safetyPost.position.set(-2.15, 1.75, 0.52);
  base.add(safetyPost);
  const safetyLantern = createAmeStormLantern(palette, {
    radius: 0.18,
    height: 0.34,
    glowMat: palette.amberGlow,
  });
  safetyLantern.group.position.set(-2.15, 3.35, 0.52);
  base.add(safetyLantern.group);
  animatedBeacons.push(safetyLantern.glowMesh);

  root.add(base);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildWetStonePathwayStraight(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_54_Wet_Stone_Pathway_Straight';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Stepped waterproof slate roadbed foundation grounded at y = 0 (top at y = 0.34)
  const basePlinth = createBeveledAmeBlockMesh(11.4, 0.2, 5.6, palette.slateDark, palette, {
    cornerRadius: 0.22,
    bevelSize: 0.04,
  });
  basePlinth.position.y = 0.1;
  root.add(basePlinth);

  const cobbleDeck = createBeveledAmeBlockMesh(11.15, 0.16, 5.35, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.03,
  });
  cobbleDeck.position.y = 0.26;
  root.add(cobbleDeck);

  // Twin recessed slotted steel-grate drainage trenches at z = ±1.48 with 14 cross-grate ribs
  for (const tz of [-1.48, 1.48]) {
    const trenchWater = createBeveledAmeBlockMesh(11.0, 0.06, 0.44, palette.canalWater, palette, {
      noEdges: true,
    });
    trenchWater.position.set(0, 0.33, tz);
    root.add(trenchWater);

    const grate = createBeveledAmeBlockMesh(11.05, 0.08, 0.5, palette.steelGrate, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.015,
    });
    grate.position.set(0, 0.37, tz);
    root.add(grate);

    for (let r = 0; r < 7; r++) {
      const rx = -4.5 + r * 1.5;
      const crossBar = createBeveledAmeBlockMesh(0.14, 0.1, 0.52, palette.rivetedSteel, palette, {
        noEdges: true,
      });
      crossBar.position.set(rx, 0.39, tz);
      root.add(crossBar);
    }
  }

  const pathwayLayer = new THREE.Group();
  pathwayLayer.name = 'Ame_54_Flagstones_Pipe_Curbs_And_Lamps';

  // Center riveted-steel utility conduit spine + 3 circular bronze manhole hatches
  const centerSpine = createBeveledAmeBlockMesh(10.8, 0.1, 0.32, palette.rivetedSteel, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.015,
  });
  centerSpine.position.set(0, 0.37, 0);
  pathwayLayer.add(centerSpine);

  for (const hx of [-3.2, 0, 3.2]) {
    const hatch = createBeveledAmeDrumMesh(0.28, 0.32, 0.12, palette.gargoyleBronze, palette, {
      radialSegs: 12,
    });
    hatch.position.set(hx, 0.39, 0);
    pathwayLayer.add(hatch);
  }

  // 14 Beveled Wet Slate Flagstone Road Slabs in 2 staggered traffic lanes
  for (const rowZ of [-0.74, 0.74]) {
    for (let i = 0; i < 7; i++) {
      const px = -4.5 + i * 1.5;
      const slab = createBeveledAmeBlockMesh(
        1.38,
        0.12,
        1.02,
        i % 2 === 0 ? palette.slateLight : palette.slateConcrete,
        palette,
        {
          cornerRadius: 0.08,
          bevelSize: 0.025,
        },
      );
      slab.position.set(px, 0.38, rowZ);
      pathwayLayer.add(slab);
    }
  }

  // Twin Raised Concrete Curbs, Steel Coping, Dual-Tier Flanged Copper/Verdigris Pipes, Valves & Bollards along z = ±2.26
  for (const side of [-1, 1]) {
    const cz = side * 2.26;
    const curb = createBeveledAmeBlockMesh(11.05, 0.32, 0.62, palette.slateConcrete, palette, {
      cornerRadius: 0.08,
      bevelSize: 0.03,
    });
    curb.position.set(0, 0.48, cz);
    pathwayLayer.add(curb);

    const curbCoping = createBeveledAmeBlockMesh(11.08, 0.08, 0.66, palette.rivetedSteel, palette, {
      cornerRadius: 0.05,
      bevelSize: 0.015,
    });
    curbCoping.position.set(0, 0.66, cz);
    pathwayLayer.add(curbCoping);

    const upperPipe = createBeveledAmeDrumMesh(0.11, 0.11, 10.6, palette.pipeCopperRust, palette, {
      radialSegs: 14,
    });
    upperPipe.rotation.z = Math.PI * 0.5;
    upperPipe.position.set(0, 1.08, cz);
    pathwayLayer.add(upperPipe);

    const lowerPipe = createBeveledAmeDrumMesh(0.075, 0.075, 10.6, palette.pipeVerdigris, palette, {
      radialSegs: 12,
      noEdges: true,
    });
    lowerPipe.rotation.z = Math.PI * 0.5;
    lowerPipe.position.set(0, 0.82, cz);
    pathwayLayer.add(lowerPipe);

    for (let s = 0; s < 5; s++) {
      const sx = -4.6 + s * 2.3;
      const stanchion = createBeveledAmeBlockMesh(0.24, 0.58, 0.26, palette.steelTrim, palette, {
        cornerRadius: 0.04,
        bevelSize: 0.02,
      });
      stanchion.position.set(sx, 0.88, cz);
      pathwayLayer.add(stanchion);

      const flange = createBeveledAmeDrumMesh(0.16, 0.16, 0.14, palette.gargoyleBronze, palette, {
        radialSegs: 12,
        noEdges: true,
      });
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(sx, 1.08, cz);
      pathwayLayer.add(flange);
    }

    // Center curb steam valve wheel & glowing cyan pressure gauge
    const valveWheel = createBeveledAmeDrumMesh(0.22, 0.22, 0.08, palette.akatsukiCrimson, palette, {
      radialSegs: 12,
    });
    valveWheel.rotation.x = Math.PI * 0.5;
    valveWheel.position.set(0, 1.08, cz - side * 0.16);
    pathwayLayer.add(valveWheel);

    const gaugeBeacon = createBeveledAmeDrumMesh(0.12, 0.12, 0.08, palette.cyanBeacon, palette, {
      radialSegs: 12,
      noEdges: true,
    });
    gaugeBeacon.rotation.x = Math.PI * 0.5;
    gaugeBeacon.position.set(side * 1.15, 1.2, cz);
    pathwayLayer.add(gaugeBeacon);
    animatedBeacons.push(gaugeBeacon);

    for (const bx of [-5.1, 5.1]) {
      const bol = createAmeBollard(palette, 0.86, 0.11, palette.akatsukiCrimson);
      bol.position.set(bx, 0.62, cz);
      pathwayLayer.add(bol);
    }
  }

  // 2 Cantilevered Amegakure Storm Streetlamp Columns on opposite curbs reaching y = 3.40m
  for (const [lx, lz, dirZ] of [
    [-3.45, -2.26, 1],
    [3.45, 2.26, -1],
  ] as const) {
    const col = createAmeIndustrialColumn(palette, 2.42, 0.22, 0.22);
    col.position.set(lx, 1.81, lz);
    pathwayLayer.add(col);

    const arm = createBeveledAmeBlockMesh(0.14, 0.12, 0.54, palette.steelTrim, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
    });
    arm.position.set(lx, 2.98, lz + dirZ * 0.18);
    pathwayLayer.add(arm);

    const lantern = createAmeStormLantern(palette, {
      radius: 0.18,
      height: 0.34,
      glowMat: palette.amberGlow,
    });
    lantern.group.position.set(lx, 3.16, lz + dirZ * 0.32);
    pathwayLayer.add(lantern.group);
    animatedBeacons.push(lantern.glowMesh);
  }

  trackLayer(explodeLayers, pathwayLayer, 0.85);
  root.add(pathwayLayer);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildStonePathwayCrossroadHub(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_55_Stone_Pathway_Crossroad_Hub';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // 2x2 Orthogonal Crossroad Foundation grounded at y = 0 (top at y = 0.34)
  const basePlinth = createBeveledAmeBlockMesh(11.4, 0.2, 11.4, palette.slateDark, palette, {
    cornerRadius: 0.26,
    bevelSize: 0.04,
  });
  basePlinth.position.y = 0.1;
  root.add(basePlinth);

  const cobbleDeck = createBeveledAmeBlockMesh(11.15, 0.16, 11.15, palette.wetCobble, palette, {
    cornerRadius: 0.2,
    bevelSize: 0.03,
  });
  cobbleDeck.position.y = 0.26;
  root.add(cobbleDeck);

  // Orthogonal Crossroad Drainage Grate Channels & Water Troughs along X and Z axes
  const waterX = createBeveledAmeBlockMesh(10.9, 0.06, 0.86, palette.canalWater, palette, {
    noEdges: true,
  });
  waterX.position.set(0, 0.33, 0);
  root.add(waterX);

  const waterZ = createBeveledAmeBlockMesh(0.86, 0.06, 10.9, palette.canalWater, palette, {
    noEdges: true,
  });
  waterZ.position.set(0, 0.33, 0);
  root.add(waterZ);

  const grateX = createBeveledAmeBlockMesh(11.0, 0.08, 0.94, palette.steelGrate, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.015,
  });
  grateX.position.set(0, 0.37, 0);
  root.add(grateX);

  const grateZ = createBeveledAmeBlockMesh(0.94, 0.08, 11.0, palette.steelGrate, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.015,
  });
  grateZ.position.set(0, 0.37, 0);
  root.add(grateZ);

  for (const offset of [-4.4, -3.1, -1.8, 1.8, 3.1, 4.4]) {
    const ribX = createBeveledAmeBlockMesh(0.14, 0.1, 0.96, palette.rivetedSteel, palette, {
      noEdges: true,
    });
    ribX.position.set(offset, 0.39, 0);
    root.add(ribX);

    const ribZ = createBeveledAmeBlockMesh(0.96, 0.1, 0.14, palette.rivetedSteel, palette, {
      noEdges: true,
    });
    ribZ.position.set(0, 0.39, offset);
    root.add(ribZ);
  }

  const hubLayer = new THREE.Group();
  hubLayer.name = 'Ame_55_Crossroad_Hub_Curbs_Pipes_And_Beacons';

  // Central Multi-Tier Octagonal Steel Drainage Manhole Hub with 4 Radial Copper Feeder Pipes & Valve Stand
  const outerRing = createBeveledAmeDrumMesh(1.58, 1.68, 0.14, palette.slateDark, palette, {
    radialSegs: 8,
  });
  outerRing.position.set(0, 0.39, 0);
  hubLayer.add(outerRing);

  const centerHub = createBeveledAmeDrumMesh(1.28, 1.38, 0.2, palette.rivetedSteel, palette, {
    radialSegs: 8,
  });
  centerHub.position.set(0, 0.45, 0);
  hubLayer.add(centerHub);

  for (const rotY of [0, Math.PI * 0.5]) {
    const radialPipe = createBeveledAmeDrumMesh(0.1, 0.1, 3.1, palette.pipeCopperRust, palette, {
      radialSegs: 12,
    });
    radialPipe.rotation.z = Math.PI * 0.5;
    radialPipe.rotation.y = rotY;
    radialPipe.position.set(0, 0.44, 0);
    hubLayer.add(radialPipe);
  }

  const valvePost = createBeveledAmeDrumMesh(0.15, 0.2, 0.78, palette.pipeCopperRust, palette, {
    radialSegs: 12,
  });
  valvePost.position.set(0, 0.86, 0);
  hubLayer.add(valvePost);

  const valveWheel = createBeveledAmeDrumMesh(0.42, 0.42, 0.1, palette.akatsukiCrimson, palette, {
    radialSegs: 14,
  });
  valveWheel.position.set(0, 1.26, 0);
  hubLayer.add(valveWheel);

  const centerBeacon = createBeveledAmeDrumMesh(0.14, 0.14, 0.12, palette.cyanBeacon, palette, {
    radialSegs: 12,
    noEdges: true,
  });
  centerBeacon.position.set(0, 1.35, 0);
  hubLayer.add(centerBeacon);
  animatedBeacons.push(centerBeacon);

  // 16 Wet Slate Flagstone Road Slabs across the 4 cardinal approach arms
  for (const [ax, az, idx] of [
    [-3.1, -1.25, 0],
    [-4.6, -1.25, 1],
    [-3.1, 1.25, 1],
    [-4.6, 1.25, 0],
    [3.1, -1.25, 0],
    [4.6, -1.25, 1],
    [3.1, 1.25, 1],
    [4.6, 1.25, 0],
    [-1.25, -3.1, 0],
    [-1.25, -4.6, 1],
    [1.25, -3.1, 1],
    [1.25, -4.6, 0],
    [-1.25, 3.1, 0],
    [-1.25, 4.6, 1],
    [1.25, 3.1, 1],
    [1.25, 4.6, 0],
  ] as const) {
    const paver = createBeveledAmeBlockMesh(
      1.34,
      0.12,
      1.34,
      idx === 0 ? palette.slateLight : palette.slateConcrete,
      palette,
      {
        cornerRadius: 0.08,
        bevelSize: 0.025,
      },
    );
    paver.position.set(ax, 0.38, az);
    hubLayer.add(paver);
  }

  // 4 Corner Raised Sidewalk Curb Islands with L-Shaped Pipe Guardrails, Pressure Tanks, Bollards & Storm Lamp Columns reaching y = 3.60m
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 3.85;
      const cz = sz * 3.85;

      const island = createBeveledAmeBlockMesh(3.25, 0.34, 3.25, palette.slateConcrete, palette, {
        cornerRadius: 0.14,
        bevelSize: 0.03,
      });
      island.position.set(cx, 0.49, cz);
      hubLayer.add(island);

      const islandCoping = createBeveledAmeBlockMesh(3.3, 0.08, 3.3, palette.rivetedSteel, palette, {
        cornerRadius: 0.12,
        bevelSize: 0.015,
      });
      islandCoping.position.set(cx, 0.68, cz);
      hubLayer.add(islandCoping);

      // Twin crosswalk bollards on each corner island
      for (const [bx, bz] of [
        [sx * 2.52, sz * 3.35],
        [sx * 3.35, sz * 2.52],
      ] as const) {
        const bol = createAmeBollard(palette, 0.92, 0.11, palette.akatsukiCrimson);
        bol.position.set(bx, 0.64, bz);
        hubLayer.add(bol);
      }

      // L-Shaped Perimeter Copper Pipe Rails on each corner island
      const pipeX = createBeveledAmeDrumMesh(0.09, 0.09, 2.35, palette.pipeCopperRust, palette, {
        radialSegs: 12,
      });
      pipeX.rotation.z = Math.PI * 0.5;
      pipeX.position.set(sx * 3.9, 1.06, sz * 2.48);
      hubLayer.add(pipeX);

      const pipeZ = createBeveledAmeDrumMesh(0.09, 0.09, 2.35, palette.pipeCopperRust, palette, {
        radialSegs: 12,
      });
      pipeZ.rotation.x = Math.PI * 0.5;
      pipeZ.position.set(sx * 2.48, 1.06, sz * 3.9);
      hubLayer.add(pipeZ);

      for (const [stX, stZ] of [
        [sx * 2.75, sz * 2.48],
        [sx * 4.95, sz * 2.48],
        [sx * 2.48, sz * 2.75],
        [sx * 2.48, sz * 4.95],
      ] as const) {
        const stanchion = createBeveledAmeBlockMesh(0.2, 0.52, 0.2, palette.steelTrim, palette, {
          cornerRadius: 0.04,
          bevelSize: 0.015,
        });
        stanchion.position.set(stX, 0.88, stZ);
        hubLayer.add(stanchion);
      }

      // Corner Copper Pipe Junction Riser & Verdigris Pressure Accumulator Tank Drum
      const pipeRiser = createBeveledAmeDrumMesh(0.22, 0.26, 1.68, palette.pipeCopperRust, palette, {
        radialSegs: 14,
      });
      pipeRiser.position.set(sx * 4.55, 1.48, sz * 4.55);
      hubLayer.add(pipeRiser);

      const pipeCap = createBeveledAmeDrumMesh(0.28, 0.28, 0.22, palette.pipeVerdigris, palette, {
        radialSegs: 14,
      });
      pipeCap.position.set(sx * 4.55, 2.38, sz * 4.55);
      hubLayer.add(pipeCap);

      // Tall Storm Streetlamp Column reaching y = 3.60m
      const lampCol = createAmeIndustrialColumn(palette, 2.52, 0.24, 0.24);
      lampCol.position.set(sx * 3.45, 1.9, sz * 3.45);
      hubLayer.add(lampCol);

      const lantern = createAmeStormLantern(palette, {
        radius: 0.19,
        height: 0.36,
        glowMat: palette.amberGlow,
      });
      lantern.group.position.set(sx * 3.45, 3.35, sz * 3.45);
      hubLayer.add(lantern.group);
      animatedBeacons.push(lantern.glowMesh);
    }
  }

  trackLayer(explodeLayers, hubLayer, 0.95);
  root.add(hubLayer);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildWeatheredTimberCanalFootbridge(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_56_Weathered_Timber_Canal_Footbridge';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Canal stone basin & dark rainwater trough grounded at y = 0
  const canalBed = createBeveledAmeBlockMesh(11.4, 0.2, 5.6, palette.slateDark, palette, {
    cornerRadius: 0.22,
    bevelSize: 0.04,
  });
  canalBed.position.y = 0.1;
  root.add(canalBed);

  const waterSurface = createBeveledAmeBlockMesh(11.0, 0.14, 5.2, palette.canalWater, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.02,
    noEdges: true,
  });
  waterSurface.position.y = 0.24;
  root.add(waterSurface);

  // Left & Right Stone-Ashlar Bridge Abutment Piers (x = ±4.35) with approach steps & steel armor bumpers
  for (const side of [-1, 1]) {
    const abutment = createBeveledAmeBlockMesh(2.45, 0.72, 5.25, palette.slateConcrete, palette, {
      cornerRadius: 0.12,
      bevelSize: 0.035,
    });
    abutment.position.set(side * 4.35, 0.52, 0);
    root.add(abutment);

    const stepRamp = createBeveledAmeBlockMesh(1.18, 0.48, 4.38, palette.slateLight, palette, {
      cornerRadius: 0.09,
      bevelSize: 0.025,
    });
    stepRamp.position.set(side * 5.02, 0.4, 0);
    root.add(stepRamp);

    const stepLow = createBeveledAmeBlockMesh(0.72, 0.28, 4.18, palette.slateDark, palette, {
      cornerRadius: 0.07,
      bevelSize: 0.02,
    });
    stepLow.position.set(side * 5.3, 0.3, 0);
    root.add(stepLow);

    for (const sz of [-2.25, 2.25]) {
      const bumper = createBeveledAmeBlockMesh(0.42, 0.84, 0.42, palette.rivetedSteel, palette, {
        cornerRadius: 0.06,
        bevelSize: 0.02,
      });
      bumper.position.set(side * 3.25, 0.6, sz);
      root.add(bumper);
    }
  }

  const bridgeLayer = new THREE.Group();
  bridgeLayer.name = 'Ame_56_Weathered_Timber_Deck_And_Storm_Lamps';

  // Twin Riveted Steel I-Beam Arch Stringers, Lower Arch Chords & 5 Cross-Girder Transoms
  for (const sz of [-1.85, 1.85]) {
    const beam = createBeveledAmeBlockMesh(8.8, 0.34, 0.32, palette.rivetedSteel, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.025,
    });
    beam.position.set(0, 0.8, sz);
    bridgeLayer.add(beam);

    const archRib = createBeveledAmeBlockMesh(6.6, 0.22, 0.24, palette.steelTrim, palette, {
      cornerRadius: 0.05,
      bevelSize: 0.015,
      noEdges: true,
    });
    archRib.position.set(0, 0.56, sz);
    bridgeLayer.add(archRib);
  }

  for (const gx of [-3.2, -1.6, 0, 1.6, 3.2]) {
    const crossGirder = createBeveledAmeBlockMesh(0.24, 0.24, 3.95, palette.steelTrim, palette, {
      noEdges: true,
    });
    crossGirder.position.set(gx, 0.74, 0);
    bridgeLayer.add(crossGirder);
  }

  // Twin Underslung Flanged Copper & Verdigris Crossover Pipes with 6 Bronze Flange Rings
  for (const [pz, pMat] of [
    [-0.55, palette.pipeCopperRust],
    [0.55, palette.pipeVerdigris],
  ] as const) {
    const underPipe = createBeveledAmeDrumMesh(0.15, 0.15, 9.2, pMat, palette, {
      radialSegs: 14,
    });
    underPipe.rotation.z = Math.PI * 0.5;
    underPipe.position.set(0, 0.56, pz);
    bridgeLayer.add(underPipe);

    for (const fx of [-2.4, 0, 2.4]) {
      const flange = createBeveledAmeDrumMesh(0.2, 0.2, 0.12, palette.gargoyleBronze, palette, {
        radialSegs: 12,
        noEdges: true,
      });
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(fx, 0.56, pz);
      bridgeLayer.add(flange);
    }
  }

  // 12 Cambered Weathered Timber Footbridge Planks + Steel Wheel-Guard Edge Curbs
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const px = -3.95 + t * 7.9;
    const arch = Math.sin(t * Math.PI) * 0.24;
    const plank = createBeveledAmeBlockMesh(0.62, 0.16, 4.15, palette.rustCorrugated, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.025,
    });
    plank.position.set(px, 0.98 + arch, 0);
    bridgeLayer.add(plank);

    for (const cz of [-1.68, 1.68]) {
      const tread = createBeveledAmeBlockMesh(0.58, 0.08, 0.16, palette.rivetedSteel, palette, {
        noEdges: true,
      });
      tread.position.set(px, 1.08 + arch, cz);
      bridgeLayer.add(tread);
    }
  }

  // Twin Balustrades with 10 Steel Stanchions, Copper Pipe Handrails, Center Valve Wheels & 4 Storm Lantern Posts reaching y = 3.80m
  for (const side of [-1, 1]) {
    const rz = side * 1.92;
    const topRail = createBeveledAmeDrumMesh(0.085, 0.085, 8.3, palette.pipeCopperRust, palette, {
      radialSegs: 12,
    });
    topRail.rotation.z = Math.PI * 0.5;
    topRail.position.set(0, 1.96, rz);
    bridgeLayer.add(topRail);

    const lowerRail = createBeveledAmeDrumMesh(0.06, 0.06, 8.3, palette.pipeVerdigris, palette, {
      radialSegs: 10,
      noEdges: true,
    });
    lowerRail.rotation.z = Math.PI * 0.5;
    lowerRail.position.set(0, 1.48, rz);
    bridgeLayer.add(lowerRail);

    for (const px of [-3.85, -1.92, 0, 1.92, 3.85]) {
      const post = createBeveledAmeBlockMesh(0.24, 1.26, 0.24, palette.steelTrim, palette, {
        cornerRadius: 0.05,
        bevelSize: 0.02,
      });
      post.position.set(px, 1.42, rz);
      bridgeLayer.add(post);
    }

    const wheel = createBeveledAmeDrumMesh(0.22, 0.22, 0.08, palette.akatsukiCrimson, palette, {
      radialSegs: 12,
    });
    wheel.rotation.x = Math.PI * 0.5;
    wheel.position.set(0, 1.72, rz + side * 0.14);
    bridgeLayer.add(wheel);

    for (const px of [-3.85, 3.85]) {
      const lampCol = createAmeIndustrialColumn(palette, 1.56, 0.2, 0.2);
      lampCol.position.set(px, 2.76, rz);
      bridgeLayer.add(lampCol);

      const lantern = createAmeStormLantern(palette, {
        radius: 0.18,
        height: 0.34,
        glowMat: palette.amberGlow,
      });
      lantern.group.position.set(px, 3.55, rz);
      bridgeLayer.add(lantern.group);
      animatedBeacons.push(lantern.glowMesh);
    }
  }

  trackLayer(explodeLayers, bridgeLayer, 0.95);
  root.add(bridgeLayer);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

function buildCoveredTimberPipeWalkwayBridge(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_57_Covered_Timber_Pipe_Walkway_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Canal stone basin & rainwater channel grounded at y = 0
  const canalBed = createBeveledAmeBlockMesh(11.4, 0.2, 5.6, palette.slateDark, palette, {
    cornerRadius: 0.22,
    bevelSize: 0.04,
  });
  canalBed.position.y = 0.1;
  root.add(canalBed);

  const waterSurface = createBeveledAmeBlockMesh(11.0, 0.14, 5.2, palette.canalWater, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.02,
    noEdges: true,
  });
  waterSurface.position.y = 0.24;
  root.add(waterSurface);

  // Left & Right Battered Stone Bridge Abutment Piers (x = ±4.35) with approach steps & steel armor
  for (const side of [-1, 1]) {
    const abutment = createBeveledAmeBlockMesh(2.45, 0.72, 5.25, palette.slateConcrete, palette, {
      cornerRadius: 0.12,
      bevelSize: 0.035,
    });
    abutment.position.set(side * 4.35, 0.52, 0);
    root.add(abutment);

    const stepRamp = createBeveledAmeBlockMesh(1.12, 0.46, 4.35, palette.slateLight, palette, {
      cornerRadius: 0.09,
      bevelSize: 0.025,
    });
    stepRamp.position.set(side * 5.02, 0.39, 0);
    root.add(stepRamp);
  }

  const deckLayer = new THREE.Group();
  deckLayer.name = 'Ame_57_Covered_Bridge_Timber_Deck_And_Columns';

  // Twin Riveted Steel I-Beam Stringers, 5 Cross-Girder Transoms & Twin Underslung Copper/Verdigris Pipelines
  for (const sz of [-1.85, 1.85]) {
    const stringer = createBeveledAmeBlockMesh(9.2, 0.34, 0.32, palette.rivetedSteel, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.025,
    });
    stringer.position.set(0, 0.8, sz);
    deckLayer.add(stringer);
  }

  for (const gx of [-3.4, -1.7, 0, 1.7, 3.4]) {
    const crossGirder = createBeveledAmeBlockMesh(0.24, 0.24, 3.95, palette.steelTrim, palette, {
      noEdges: true,
    });
    crossGirder.position.set(gx, 0.74, 0);
    deckLayer.add(crossGirder);
  }

  for (const [pz, pMat] of [
    [-0.65, palette.pipeCopperRust],
    [0.65, palette.pipeVerdigris],
  ] as const) {
    const pipe = createBeveledAmeDrumMesh(0.14, 0.14, 9.4, pMat, palette, {
      radialSegs: 14,
    });
    pipe.rotation.z = Math.PI * 0.5;
    pipe.position.set(0, 0.56, pz);
    deckLayer.add(pipe);

    for (const fx of [-2.5, 0, 2.5]) {
      const flange = createBeveledAmeDrumMesh(0.19, 0.19, 0.12, palette.gargoyleBronze, palette, {
        radialSegs: 12,
        noEdges: true,
      });
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(fx, 0.56, pz);
      deckLayer.add(flange);
    }
  }

  // 12 Heavy Timber Deck Planks across the walkway span + Side Wheel-Guard Curbs
  for (let i = 0; i < 12; i++) {
    const px = -4.12 + i * 0.75;
    const plank = createBeveledAmeBlockMesh(0.68, 0.16, 4.15, palette.rustCorrugated, palette, {
      cornerRadius: 0.06,
      bevelSize: 0.025,
    });
    plank.position.set(px, 0.98, 0);
    deckLayer.add(plank);
  }

  // 6 Heavy Timber-and-Steel Roof Support Columns + Corrugated Rain-Guard Wainscot Panels + Copper Pipe Handrails supporting the canopy at y = 3.35m
  for (const side of [-1, 1]) {
    const rz = side * 1.85;
    const topRail = createBeveledAmeDrumMesh(0.08, 0.08, 8.6, palette.pipeCopperRust, palette, {
      radialSegs: 12,
    });
    topRail.rotation.z = Math.PI * 0.5;
    topRail.position.set(0, 1.84, rz);
    deckLayer.add(topRail);

    const lowerWainscot = createBeveledAmeBlockMesh(8.4, 0.48, 0.12, palette.corrugatedDark, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.015,
    });
    lowerWainscot.position.set(0, 1.32, rz);
    deckLayer.add(lowerWainscot);

    const eaveBeam = createBeveledAmeBlockMesh(9.2, 0.24, 0.26, palette.slateDark, palette, {
      cornerRadius: 0.05,
      bevelSize: 0.02,
    });
    eaveBeam.position.set(0, 3.36, rz);
    deckLayer.add(eaveBeam);

    const sidePipe = createBeveledAmeDrumMesh(0.085, 0.085, 9.3, palette.pipeVerdigris, palette, {
      radialSegs: 12,
      noEdges: true,
    });
    sidePipe.rotation.z = Math.PI * 0.5;
    sidePipe.position.set(0, 3.16, rz + side * 0.16);
    deckLayer.add(sidePipe);

    for (const px of [-3.95, 0, 3.95]) {
      const col = createAmeIndustrialColumn(palette, 2.48, 0.26, 0.26);
      col.position.set(px, 2.14, rz);
      deckLayer.add(col);

      // Diagonal knee-brace gussets at top of each column
      for (const dirX of [-1, 1]) {
        const kneeBrace = createBeveledAmeBlockMesh(0.52, 0.14, 0.14, palette.steelTrim, palette, {
          noEdges: true,
        });
        kneeBrace.position.set(px + dirX * 0.26, 3.14, rz);
        kneeBrace.rotation.z = -dirX * 0.55;
        deckLayer.add(kneeBrace);
      }
    }
  }

  trackLayer(explodeLayers, deckLayer, 0.85);
  root.add(deckLayer);

  // Corrugated Zinc Rain-Shelter Gable Canopy Roof with Copper Ridge Pipe & End Finials reaching y = 4.50m
  const roofLayer = new THREE.Group();
  roofLayer.name = 'Ame_57_Corrugated_Zinc_Rain_Canopy_Roof';

  const pitchedCanopy = createAmePitchedRoofCap(palette, 9.5, 0.95, 4.45, {
    ridgeSkew: 0.5,
    mat: palette.corrugatedZinc,
  });
  pitchedCanopy.position.set(0, 3.38, 0);
  roofLayer.add(pitchedCanopy);

  const ridgePipe = createBeveledAmeDrumMesh(0.12, 0.12, 9.6, palette.pipeCopperRust, palette, {
    radialSegs: 12,
  });
  ridgePipe.rotation.z = Math.PI * 0.5;
  ridgePipe.position.set(0, 4.38, 0);
  roofLayer.add(ridgePipe);

  for (const fx of [-3.6, 0, 3.6]) {
    const ridgeCollar = createBeveledAmeDrumMesh(0.17, 0.17, 0.14, palette.gargoyleBronze, palette, {
      radialSegs: 12,
      noEdges: true,
    });
    ridgeCollar.rotation.z = Math.PI * 0.5;
    ridgeCollar.position.set(fx, 4.38, 0);
    roofLayer.add(ridgeCollar);
  }

  // 3 Exposed Under-Canopy Steel Roof Trusses & 2 Hanging Storm Lanterns
  for (const tx of [-3.95, 0, 3.95]) {
    const tieBeam = createBeveledAmeBlockMesh(0.22, 0.18, 3.95, palette.steelTrim, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.015,
    });
    tieBeam.position.set(tx, 3.32, 0);
    roofLayer.add(tieBeam);
  }

  for (const lx of [-2.15, 2.15]) {
    const crossTie = createBeveledAmeBlockMesh(0.22, 0.18, 3.9, palette.steelTrim, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.015,
    });
    crossTie.position.set(lx, 3.32, 0);
    roofLayer.add(crossTie);

    const lantern = createAmeStormLantern(palette, {
      radius: 0.16,
      height: 0.32,
      glowMat: palette.amberGlow,
    });
    lantern.group.position.set(lx, 3.04, 0);
    roofLayer.add(lantern.group);
    animatedBeacons.push(lantern.glowMesh);
  }

  trackLayer(explodeLayers, roofLayer, 1.65);
  root.add(roofLayer);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

export function buildHiddenRainPiece(
  pieceId: AmePieceId,
  palette: AmeMaterialPalette,
): BuiltNarutoPiece {
  switch (pieceId) {
    case 'amePainCitadelSpire':
      return buildPainCitadelSpire(palette);
    case 'ameSurveillanceClockTower':
      return buildSurveillanceClockTower(palette);
    case 'ameFloodwallSluiceTower':
      return buildFloodwallSluiceTower(palette);
    case 'ameMemorialMausoleumTower':
      return buildMemorialMausoleumTower(palette);
    case 'ameCanalPylonTerrace':
      return buildCanalPylonTerrace(palette);
    case 'amePipeViaductTerrace':
      return buildPipeViaductTerrace(palette);
    case 'ameFloodedCourtyardBasin':
      return buildFloodedCourtyardBasin(palette);
    case 'ameAnbuTowerComplex':
      return buildAnbuTowerComplex(palette);
    case 'amePipelineDepotHall':
      return buildPipelineDepotHall(palette);
    case 'ameRainBarracksBlock':
      return buildRainBarracksBlock(palette);
    case 'ameSwitchyardControlPost':
      return buildSwitchyardControlPost(palette);
    case 'ameTieredSteelHighrise':
      return buildTieredSteelHighrise(palette);
    case 'ameTwinPipeTowerApartment':
      return buildTwinPipeTowerApartment(palette);
    case 'ameNarrowAlleyTenement':
      return buildNarrowAlleyTenement(palette);
    case 'ameCorrugatedCanalRowhouse':
      return buildCorrugatedCanalRowhouse(palette);
    case 'ameSteppedBunkerTownhouse':
      return buildSteppedBunkerTownhouse(palette);
    case 'ameCantileverLoftTower':
      return buildCantileverLoftTower(palette);
    case 'ameNeonRamenNoodleTower':
      return buildNeonRamenNoodleTower(palette);
    case 'ameIzakayaLanternAlleyBar':
      return buildIzakayaLanternAlleyBar(palette);
    case 'ameRaincoatArmorOutfitter':
      return buildRaincoatArmorOutfitter(palette);
    case 'amePumpworksSmithyShop':
      return buildPumpworksSmithyShop(palette);
    case 'ameScrollCyberArchive':
      return buildScrollCyberArchive(palette);
    case 'ameTeaSteamParlor':
      return buildTeaSteamParlor(palette);
    case 'ameMainFloodGate':
      return buildMainFloodGate(palette);
    case 'ameSkybridgePipelineSpan':
      return buildSkybridgePipelineSpan(palette);
    case 'ameSteelArchCanalBridge':
      return buildSteelArchCanalBridge(palette);
    case 'amePipeManifoldCluster':
      return buildPipeManifoldCluster(palette);
    case 'ameNeonBillboardsAndKiosks':
      return buildNeonBillboardsAndKiosks(palette);
    case 'ameRainBarrelAndSluiceProps':
      return buildRainBarrelAndSluiceProps(palette);
    case 'ameStormFloodlightTowers':
      return buildStormFloodlightTowers(palette);
    case 'ameUtilityPoleAndStreetlampProps':
      return buildUtilityPoleAndStreetlampProps(palette);
    case 'ameGargoyleShrineBasinProps':
      return buildGargoyleShrineBasinProps(palette);
    case 'ameCanalMooringBoatProps':
      return buildCanalMooringBoatProps(palette);
    case 'ameAlleyVentAndCondenserProps':
      return buildAlleyVentAndCondenserProps(palette);
    case 'ameCheckpointBarrierProps':
      return buildCheckpointBarrierProps(palette);
    case 'ameRainyCanalFoodStallProps':
      return buildRainyCanalFoodStallProps(palette);
    case 'ameConduitGantryProps':
      return buildConduitGantryProps(palette);
    case 'ameDrainageCulvertYardProps':
      return buildDrainageCulvertYardProps(palette);
    case 'ameCylindricalApartmentTower':
      return buildCylindricalApartmentTower(palette);
    case 'ameIndustrialWaterSiloTower':
      return buildIndustrialWaterSiloTower(palette);
    case 'ameBatteredBastionAdminHall':
      return buildBatteredBastionAdminHall(palette);
    case 'ameNarrowPipeTenementTower':
      return buildNarrowPipeTenementTower(palette);
    case 'ameExternalStairTenementBlock':
      return buildExternalStairTenementBlock(palette);
    case 'ameWaterProcessingFactory':
      return buildWaterProcessingFactory(palette);
    case 'ameModularPipeJunctionPack':
      return buildModularPipeJunctionPack(palette);
    case 'ameExternalStairCatwalkPack':
      return buildExternalStairCatwalkPack(palette);
    case 'ameRooftopWaterTankMachineryPack':
      return buildRooftopWaterTankMachineryPack(palette);
    case 'ameElevatedTowerSkybridge':
      return buildElevatedTowerSkybridge(palette);
    case 'amePipeOrganCrownTower':
      return buildPipeOrganCrownTower(palette);
    case 'ameSteppedPipeNeedleSpire':
      return buildSteppedPipeNeedleSpire(palette);
    case 'amePagodaSkirtPipeSpire':
      return buildPagodaSkirtPipeSpire(palette);
    case 'ameTwinBridgePipeCitadel':
      return buildTwinBridgePipeCitadel(palette);
    case 'ameCantileverGantryTurbineSpire':
      return buildCantileverGantryTurbineSpire(palette);
    case 'ameWetStonePathwayStraight':
      return buildWetStonePathwayStraight(palette);
    case 'ameStonePathwayCrossroadHub':
      return buildStonePathwayCrossroadHub(palette);
    case 'ameWeatheredTimberCanalFootbridge':
      return buildWeatheredTimberCanalFootbridge(palette);
    case 'ameCoveredTimberPipeWalkwayBridge':
      return buildCoveredTimberPipeWalkwayBridge(palette);
    case 'ameKonanPaperShrineTower':
      return buildKonanPaperShrineTower(palette);
    case 'ameSixPathsStasisTower':
      return buildSixPathsStasisTower(palette);
    case 'ameHanzoSalamanderBastion':
      return buildHanzoSalamanderBastion(palette);
    case 'ameInfiltrationCanalLock':
      return buildInfiltrationCanalLock(palette);
    case 'ameOverheadCableStation':
      return buildOverheadCableStation(palette);
    case 'ameCanalUmbrellaMarket':
      return buildCanalUmbrellaMarket(palette);
    case 'ameAkatsukiPerchArch':
      return buildAkatsukiPerchArch(palette);
    case 'ameSewerTunnelPortal':
      return buildSewerTunnelPortal(palette);
    default:
      throw new Error(`Unhandled Hidden Rain piece: ${pieceId}`);
  }
}
