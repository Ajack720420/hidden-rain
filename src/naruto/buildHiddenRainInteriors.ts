import * as THREE from 'three';
import { ArsenalPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import { createArsenalTexturedMaterial } from './buildShinobiWeaponsAndPickups';
import {
  buildVillageAcademyTiers,
  buildVillageCutawayShell,
  buildVillageKageDeskEnsemble,
  buildVillageScrollShelf,
} from './buildShinobiVillageInteriors';

/* ============================================================================
 * HIDDEN RAIN VILLAGE (AMEGAKURE) ENTERABLE INTERIOR KIT — 10 MODULAR PIECES
 * Pain & Konan Citadel Sanctum, Rain Academy, Rain-Combat Training Quarters,
 * Rain-Corps Barracks & Rebreather Armory, Pipe-Tower Family Housing Quarters,
 * Canal-Alley Noodle Bar & Shinobi Apartment, Konan's Origami Sanctum Quarters,
 * Industrial Steam-Boiler Bathhouse & Dry Room, and 2 Modular Construction Kits.
 * ========================================================================== */

const PAPER_ORIGAMI_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf4f1ea,
    roughness: 0.72,
    metalness: 0.03,
  },
  'clothWeave',
  0.012,
);

const RAIN_TATAMI_MAT = createArsenalTexturedMaterial(
  {
    color: 0x768878,
    roughness: 0.76,
    metalness: 0.04,
  },
  'tatamiWeave',
  0.024,
);

const DARK_IRON_ROD_MAT = createArsenalTexturedMaterial(
  {
    color: 0x1a2028,
    roughness: 0.36,
    metalness: 0.78,
  },
  'darkIron',
  0.02,
);

const COPPER_BRASS_MAT = createArsenalTexturedMaterial(
  {
    color: 0xb67848,
    roughness: 0.34,
    metalness: 0.76,
  },
  'brushedBrass',
  0.018,
);

const NAVY_BEDDING_MAT = createArsenalTexturedMaterial(
  {
    color: 0x2d425c,
    roughness: 0.78,
    metalness: 0.04,
  },
  'clothWeave',
  0.018,
);

const CRIMSON_AKATSUKI_CLOTH = createArsenalTexturedMaterial(
  {
    color: 0xa62626,
    roughness: 0.74,
    metalness: 0.05,
  },
  'clothWeave',
  0.016,
);

const DARK_TIMBER_MAT = createArsenalTexturedMaterial(
  {
    color: 0x3b2e26,
    roughness: 0.66,
    metalness: 0.06,
  },
  'woodGrain',
  0.018,
);

const CYAN_RAIN_GLOW = new THREE.MeshStandardMaterial({
  color: 0x52e5ff,
  emissive: new THREE.Color(0x18b6f6),
  emissiveIntensity: 1.25,
  roughness: 0.18,
  metalness: 0.12,
});

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({
    obj,
    baseY: obj.position.y,
    lift,
  });
}

/**
 * Shared Helper: Amegakure Industrial Flanged Pipe Riser & Wall Conduit Manifold
 * Adds vertical copper/verdigris pipes with flanged joints & pressure gauge dials against interior walls.
 */
function buildAmeInteriorWallPipes(
  palettes: NarutoStudioPalettes,
  w: number,
  d: number,
  wallH: number,
): THREE.Group {
  const p = palettes.konoha;
  const am = palettes.ame;
  const g = new THREE.Group();
  g.name = 'Ame_Interior_Flanged_Pipe_Network';

  // Rear wall vertical flanged copper & verdigris pipe risers
  for (const [px, radius, mat] of [
    [-w * 0.41, 0.11, am.pipeCopperRust],
    [-w * 0.37, 0.085, am.pipeVerdigris],
    [w * 0.37, 0.085, am.pipeVerdigris],
    [w * 0.41, 0.11, am.pipeCopperRust],
  ] as const) {
    const riser = createBeveledKonohaDrumMesh(radius, radius, wallH - 0.18, mat, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    riser.position.set(px, 0.38 + (wallH - 0.18) * 0.5, -d * 0.5 + 0.44);
    g.add(riser);

    for (const fy of [1.15, 2.35, 3.55]) {
      if (fy < wallH + 0.1) {
        const flange = createBeveledKonohaDrumMesh(
          radius + 0.036,
          radius + 0.036,
          0.08,
          am.steelTrim,
          p,
          { radialSegments: 12, noEdges: true },
        );
        flange.position.set(px, fy, -d * 0.5 + 0.44);
        g.add(flange);
      }
    }
  }

  // Horizontal upper header steam manifold running along rear wall beneath nageshi
  const rearHeader = createBeveledKonohaDrumMesh(
    0.09,
    0.09,
    w - 0.9,
    am.pipeMetal,
    p,
    { radialSegments: 12, subtleEdges: true },
  );
  rearHeader.rotation.z = Math.PI * 0.5;
  rearHeader.position.set(0, 0.38 + wallH - 0.72, -d * 0.5 + 0.46);
  g.add(rearHeader);

  // Left wall vertical pipe risers & horizontal steam conduit
  for (const [pz, radius, mat] of [
    [-d * 0.35, 0.1, am.pipeCopperRust],
    [d * 0.32, 0.1, am.pipeVerdigris],
  ] as const) {
    const sideRiser = createBeveledKonohaDrumMesh(radius, radius, wallH - 0.18, mat, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    sideRiser.position.set(-w * 0.5 + 0.44, 0.38 + (wallH - 0.18) * 0.5, pz);
    g.add(sideRiser);

    for (const fy of [1.25, 2.55]) {
      if (fy < wallH + 0.1) {
        const flange = createBeveledKonohaDrumMesh(
          radius + 0.035,
          radius + 0.035,
          0.08,
          am.steelTrim,
          p,
          { radialSegments: 12, noEdges: true },
        );
        flange.position.set(-w * 0.5 + 0.44, fy, pz);
        g.add(flange);
      }
    }
  }

  const leftHeader = createBeveledKonohaDrumMesh(
    0.085,
    0.085,
    d - 0.9,
    am.pipeCopperRust,
    p,
    { radialSegments: 12, subtleEdges: true },
  );
  leftHeader.rotation.x = Math.PI * 0.5;
  leftHeader.position.set(-w * 0.5 + 0.46, 0.38 + wallH - 0.72, 0);
  g.add(leftHeader);

  return g;
}

/**
 * Shared Helper: Amegakure 4-Slash Rain Village Crest Plaque (||||)
 */
function buildAmeFourSlashCrestPlaque(
  palettes: NarutoStudioPalettes,
  scale = 1.0,
): THREE.Group {
  const p = palettes.konoha;
  const am = palettes.ame;
  const g = new THREE.Group();
  g.name = 'Amegakure_Four_Slash_Crest_Plaque';

  const plate = createBeveledKonohaBlockMesh(
    1.42 * scale,
    0.82 * scale,
    0.1 * scale,
    am.rivetedSteel,
    p,
    { bevel: 0.02 * scale, cornerRadius: 0.08 * scale, subtleEdges: true },
  );
  g.add(plate);

  const rim = createBeveledKonohaBlockMesh(
    1.52 * scale,
    0.92 * scale,
    0.06 * scale,
    COPPER_BRASS_MAT,
    p,
    { bevel: 0.016 * scale, cornerRadius: 0.09 * scale, noEdges: true },
  );
  rim.position.z = -0.025 * scale;
  g.add(rim);

  for (const sx of [-0.42, -0.14, 0.14, 0.42]) {
    const slash = createBeveledKonohaBlockMesh(
      0.09 * scale,
      0.52 * scale,
      0.06 * scale,
      DARK_IRON_ROD_MAT,
      p,
      { bevel: 0.01 * scale, cornerRadius: 0.02 * scale, noEdges: true },
    );
    slash.position.set(sx * scale, 0, 0.045 * scale);
    g.add(slash);
  }

  return g;
}

/**
 * Shared Helper: Sculpted Amegakure Combat Umbrella (Jōro Senbon)
 */
function buildAmeCombatUmbrellaMesh(
  palettes: NarutoStudioPalettes,
  canopyMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Ame_Combat_Umbrella';

  const shaft = createBeveledKonohaDrumMesh(0.028, 0.032, 1.38, DARK_TIMBER_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  shaft.position.y = 0.69;
  g.add(shaft);

  const grip = createBeveledKonohaDrumMesh(0.038, 0.038, 0.28, CRIMSON_AKATSUKI_CLOTH, p, {
    radialSegments: 10,
    noEdges: true,
  });
  grip.position.y = 0.18;
  g.add(grip);

  // Folded ribbed battle-umbrella canopy
  const canopyPts = [
    new THREE.Vector2(0.035, 0.38),
    new THREE.Vector2(0.16, 0.44),
    new THREE.Vector2(0.13, 0.85),
    new THREE.Vector2(0.07, 1.18),
    new THREE.Vector2(0.02, 1.34),
  ];
  const canopy = makeKonohaMesh(new THREE.LatheGeometry(canopyPts, 14), canopyMat, p, {
    subtleEdges: true,
  });
  g.add(canopy);

  const brassBind = createBeveledKonohaDrumMesh(0.145, 0.145, 0.06, COPPER_BRASS_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  brassBind.position.y = 0.68;
  g.add(brassBind);

  const spikeTip = createBeveledKonohaDrumMesh(0.006, 0.032, 0.16, DARK_IRON_ROD_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  spikeTip.position.y = 1.44;
  g.add(spikeTip);

  return g;
}

/**
 * Shared Helper: Sculpted Amegakure Rebreather Gas/Water Respirator Mask
 */
function buildAmeRebreatherMaskMesh(palettes: NarutoStudioPalettes): THREE.Group {
  const p = palettes.konoha;
  const am = palettes.ame;
  const g = new THREE.Group();
  g.name = 'Ame_Rebreather_Respirator_Mask';

  const faceplate = createBeveledKonohaBlockMesh(0.24, 0.22, 0.18, am.slateDark, p, {
    bevel: 0.03,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  faceplate.position.y = 0.12;
  g.add(faceplate);

  // Twin circular filter canisters on cheeks
  for (const sx of [-0.12, 0.12]) {
    const canister = createBeveledKonohaDrumMesh(0.065, 0.065, 0.12, COPPER_BRASS_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    canister.rotation.z = sx < 0 ? 0.55 : -0.55;
    canister.rotation.x = 0.35;
    canister.position.set(sx, 0.09, 0.09);
    g.add(canister);

    const goggle = createBeveledKonohaDrumMesh(0.042, 0.042, 0.05, am.cyanBeacon, p, {
      radialSegments: 10,
      noEdges: true,
    });
    goggle.rotation.x = Math.PI * 0.5;
    goggle.position.set(sx * 0.55, 0.16, 0.09);
    g.add(goggle);
  }

  return g;
}

/**
 * Shared Helper: Two-Tier Riveted Steel Amegakure Barracks Bunk Bed
 */
function buildAmeSteelBunkBed(palettes: NarutoStudioPalettes): THREE.Group {
  const p = palettes.konoha;
  const am = palettes.ame;
  const g = new THREE.Group();
  g.name = 'Ame_Riveted_Steel_Bunk_Bed';

  const w = 1.48;
  const d = 2.48;

  // 4 steel corner posts with riveted baseplates
  for (const sx of [-w * 0.5 + 0.07, w * 0.5 - 0.07]) {
    for (const sz of [-d * 0.5 + 0.07, d * 0.5 - 0.07]) {
      const post = createBeveledKonohaBlockMesh(0.12, 1.96, 0.12, am.steelTrim, p, {
        bevel: 0.016,
        cornerRadius: 0.03,
        subtleEdges: true,
      });
      post.position.set(sx, 0.98, sz);
      g.add(post);

      const footPlate = createBeveledKonohaBlockMesh(0.18, 0.06, 0.18, COPPER_BRASS_MAT, p, {
        bevel: 0.01,
        noEdges: true,
      });
      footPlate.position.set(sx, 0.03, sz);
      g.add(footPlate);
    }
  }

  // Lower & Upper bunk frames, mattresses, navy quilts & pillows
  for (const by of [0.46, 1.38]) {
    const steelDeck = createBeveledKonohaBlockMesh(w, 0.11, d, am.rivetedSteel, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    steelDeck.position.set(0, by, 0);
    g.add(steelDeck);

    const mattress = createBeveledKonohaBlockMesh(w - 0.14, 0.16, d - 0.16, PAPER_ORIGAMI_MAT, p, {
      bevel: 0.04,
      cornerRadius: 0.1,
      subtleEdges: true,
    });
    mattress.position.set(0, by + 0.12, 0);
    g.add(mattress);

    const quilt = createBeveledKonohaBlockMesh(w - 0.18, 0.14, (d - 0.2) * 0.68, NAVY_BEDDING_MAT, p, {
      bevel: 0.04,
      cornerRadius: 0.1,
      noEdges: true,
    });
    quilt.position.set(0, by + 0.18, 0.26);
    g.add(quilt);

    const pillow = createBeveledKonohaDrumMesh(0.1, 0.1, 0.72, am.slateLight, p, {
      radialSegments: 12,
      noEdges: true,
    });
    pillow.rotation.z = Math.PI * 0.5;
    pillow.position.set(0, by + 0.22, -d * 0.34);
    g.add(pillow);
  }

  // Side access ladder stiles & rungs on front-right edge
  for (const lz of [0.44, 0.92]) {
    const ladderStile = createBeveledKonohaBlockMesh(0.08, 1.48, 0.08, am.steelTrim, p, {
      bevel: 0.012,
      noEdges: true,
    });
    ladderStile.position.set(w * 0.5 - 0.06, 0.76, lz);
    g.add(ladderStile);
  }
  for (let r = 0; r < 4; r++) {
    const rung = createBeveledKonohaDrumMesh(0.028, 0.028, 0.52, COPPER_BRASS_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    rung.rotation.x = Math.PI * 0.5;
    rung.position.set(w * 0.5 - 0.06, 0.58 + r * 0.28, 0.68);
    g.add(rung);
  }

  return g;
}

/* ============================================================================
 * 1. PAIN & KONAN CITADEL SANCTUM & AMEGAKURE LEADER OFFICE (2x2 · H 5.1m)
 * ========================================================================== */
function buildInteriorAmeLeaderSanctumOffice(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_01_Pain_Citadel_Leader_Office';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 11.4,
    wallH: 4.5,
    plinthMat: am.slateDark,
    floorMat: am.wetCobble,
    wallMat: am.slateConcrete,
    wainscotMat: am.rivetedSteel,
    pillarMat: am.steelTrim,
    crownMat: am.pipeCopperRust,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.gargoyleBronze,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 11.4, 4.5);
  root.add(wallPipes);

  // Rear wall Amegakure 4-slash crest medallion flanked by twin Akatsuki red-cloud banners & rain-slit windows
  const crest = buildAmeFourSlashCrestPlaque(palettes, 1.15);
  crest.position.set(0, 3.35, -5.22);
  root.add(crest);

  for (const bx of [-2.15, 2.15]) {
    const banner = createBeveledKonohaBlockMesh(0.84, 2.35, 0.08, CRIMSON_AKATSUKI_CLOTH, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    banner.position.set(bx, 2.95, -5.24);
    root.add(banner);

    const rod = createBeveledKonohaDrumMesh(0.042, 0.042, 1.04, COPPER_BRASS_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    rod.rotation.z = Math.PI * 0.5;
    rod.position.set(bx, 4.14, -5.22);
    root.add(rod);
  }

  for (const wx of [-3.65, 3.65]) {
    const winFrame = createBeveledKonohaBlockMesh(1.12, 2.45, 0.16, am.steelTrim, p, {
      bevel: 0.02,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    winFrame.position.set(wx, 2.85, -5.26);
    root.add(winFrame);

    const winGlass = createBeveledKonohaBlockMesh(0.88, 2.22, 0.08, am.warmWindowGlow, p, {
      bevel: 0.01,
      noEdges: true,
    });
    winGlass.position.set(wx, 2.85, -5.21);
    root.add(winGlass);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Ame_Leader_Desk_And_Rain_Surveillance_Table';

  // Ceremonial steel-and-crimson carpet runner
  const carpet = createBeveledKonohaBlockMesh(6.2, 0.05, 7.6, CRIMSON_AKATSUKI_CLOTH, p, {
    bevel: 0.015,
    cornerRadius: 0.16,
    subtleEdges: true,
  });
  carpet.position.set(0, 0.44, -0.35);
  furnGroup.add(carpet);

  // Executive Rain Leader Desk, Throne, Ceremonial Rain Kage Hat & Treaty Scrolls
  const desk = buildVillageKageDeskEnsemble(
    palettes,
    am.slateDark,
    CRIMSON_AKATSUKI_CLOTH,
    am.rivetedSteel,
    COPPER_BRASS_MAT,
    am.akatsukiCrimson,
    am.pipeVerdigris,
  );
  furnGroup.add(desk);

  // Twin copper steam-pressure braziers flanking desk
  for (const bx of [-2.95, 2.95]) {
    const brazierCol = createBeveledKonohaDrumMesh(0.22, 0.28, 1.15, am.pipeCopperRust, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    brazierCol.position.set(bx, 0.98, -2.45);
    furnGroup.add(brazierCol);

    const beaconOrb = makeKonohaMesh(new THREE.SphereGeometry(0.18, 14, 12), am.amberGlow, p, {
      noEdges: true,
    });
    beaconOrb.position.set(bx, 1.65, -2.45);
    furnGroup.add(beaconOrb);
  }

  // Left & Right industrial steel scroll archive shelves
  for (const [sx, sz, ry] of [
    [-4.65, -0.55, Math.PI * 0.5],
    [4.65, -2.85, -Math.PI * 0.5],
  ] as const) {
    const shelf = buildVillageScrollShelf(
      palettes,
      2.65,
      2.85,
      0.72,
      am.slateDark,
      COPPER_BRASS_MAT,
      [am.pipeVerdigris, CRIMSON_AKATSUKI_CLOTH, PAPER_ORIGAMI_MAT],
    );
    shelf.position.set(sx, 0.42, sz);
    shelf.rotation.y = ry;
    furnGroup.add(shelf);
  }

  // Front-center Circular Rain-Sensing Chakra Surveillance Table (Ukojizai Telemetry Holotable)
  const holoBase = createBeveledKonohaDrumMesh(0.95, 1.25, 0.72, am.slateDark, p, {
    radialSegments: 18,
    subtleEdges: true,
  });
  holoBase.position.set(0.2, 0.78, 1.95);
  furnGroup.add(holoBase);

  const holoRim = createBeveledKonohaDrumMesh(1.62, 1.52, 0.16, COPPER_BRASS_MAT, p, {
    radialSegments: 22,
    subtleEdges: true,
  });
  holoRim.position.set(0.2, 1.18, 1.95);
  furnGroup.add(holoRim);

  const holoPool = createBeveledKonohaDrumMesh(1.42, 1.42, 0.08, am.canalWater, p, {
    radialSegments: 22,
    noEdges: true,
  });
  holoPool.position.set(0.2, 1.25, 1.95);
  furnGroup.add(holoPool);

  // Miniature Pain Citadel & Rain-Sensing Chakra Column Beacons on the holotable
  const centerSpireHolo = createBeveledKonohaDrumMesh(0.12, 0.22, 0.72, CYAN_RAIN_GLOW, p, {
    radialSegments: 12,
    noEdges: true,
  });
  centerSpireHolo.position.set(0.2, 1.62, 1.95);
  furnGroup.add(centerSpireHolo);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const hCol = createBeveledKonohaDrumMesh(
      0.048,
      0.055,
      0.34 + (i % 2) * 0.18,
      CYAN_RAIN_GLOW,
      p,
      { radialSegments: 10, noEdges: true },
    );
    hCol.position.set(0.2 + Math.cos(a) * 0.78, 1.44, 1.95 + Math.sin(a) * 0.78);
    furnGroup.add(hCol);
  }

  // Six Paths Black Chakra-Receiver Rod Armory Rack in front-left bay
  const rodRackBase = createBeveledKonohaBlockMesh(1.55, 0.18, 0.56, am.slateDark, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rodRackBase.position.set(-3.45, 0.51, 2.85);
  furnGroup.add(rodRackBase);

  for (let r = 0; r < 6; r++) {
    const rx = -4.0 + r * 0.22;
    const blackRod = createBeveledKonohaDrumMesh(0.026, 0.032, 1.45, DARK_IRON_ROD_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    blackRod.position.set(rx, 1.24, 2.85);
    furnGroup.add(blackRod);
  }

  addExplode(explodeLayers, furnGroup, 1.05);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [centerSpireHolo],
  };
}

/* ============================================================================
 * 2. AMEGAKURE SHINOBI ACADEMY & RAIN-TACTICS CLASSROOM (2x2 · H 5.0m)
 * ========================================================================== */
function buildInteriorAmeAcademyClassroom(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_02_Amegakure_Academy_Classroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 11.4,
    wallH: 4.4,
    plinthMat: am.slateDark,
    floorMat: am.slateLight,
    wallMat: am.slateConcrete,
    wainscotMat: am.rivetedSteel,
    pillarMat: am.steelTrim,
    crownMat: am.pipeVerdigris,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.pipeCopperRust,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 11.4, 4.4);
  root.add(wallPipes);

  // Rear pipe-framed tactical slate chalkboard & Amegakure 4-slash crest
  const boardFrame = createBeveledKonohaBlockMesh(5.6, 1.75, 0.16, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  boardFrame.position.set(0.35, 2.75, -5.24);
  root.add(boardFrame);

  const boardSlate = createBeveledKonohaBlockMesh(5.32, 1.48, 0.1, am.slateDark, p, {
    bevel: 0.015,
    noEdges: true,
  });
  boardSlate.position.set(0.35, 2.75, -5.19);
  root.add(boardSlate);

  const crest = buildAmeFourSlashCrestPlaque(palettes, 0.78);
  crest.position.set(0.35, 3.92, -5.22);
  root.add(crest);

  const tiers = buildVillageAcademyTiers(
    palettes,
    am.slateDark,
    am.steelTrim,
    am.rivetedSteel,
    COPPER_BRASS_MAT,
    am.pipeVerdigris,
  );

  // Stage-mounted Hydro-Pressure Chakra Valve & Combat-Umbrella Training Rig on stage left
  const boilerTank = createBeveledKonohaDrumMesh(0.42, 0.44, 1.38, am.pipeCopperRust, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerTank.position.set(-2.35, 1.36, -3.75);
  tiers.add(boilerTank);

  const gaugeDial = createBeveledKonohaDrumMesh(0.16, 0.16, 0.09, CYAN_RAIN_GLOW, p, {
    radialSegments: 14,
    noEdges: true,
  });
  gaugeDial.rotation.x = Math.PI * 0.5;
  gaugeDial.position.set(-2.35, 1.56, -3.31);
  tiers.add(gaugeDial);

  const stageUmbrella = buildAmeCombatUmbrellaMesh(palettes, CRIMSON_AKATSUKI_CLOTH);
  stageUmbrella.position.set(2.65, 0.68, -3.65);
  tiers.add(stageUmbrella);

  addExplode(explodeLayers, tiers, 1.05);
  root.add(tiers);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [gaugeDial],
  };
}

/* ============================================================================
 * 3. AMEGAKURE RAIN-COMBAT TRAINING QUARTERS & DOJO (2x2 · H 5.1m)
 * ========================================================================== */
function buildInteriorAmeTrainingDojoQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_03_Rain_Combat_Training_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 11.4,
    wallH: 4.5,
    plinthMat: am.slateDark,
    floorMat: am.steelGrate,
    wallMat: am.slateConcrete,
    wainscotMat: am.corrugatedDark,
    pillarMat: am.steelTrim,
    crownMat: am.pipeCopperRust,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.gargoyleBronze,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 11.4, 4.5);
  root.add(wallPipes);

  const dojoGroup = new THREE.Group();
  dojoGroup.name = 'Ame_Rain_Dojo_Sparring_Ring_And_Targets';

  // Concentric Copper & Glowing Cyan Rain-Sparring Rings on grated drainage floor
  const outerRing = makeKonohaMesh(
    new THREE.TorusGeometry(2.65, 0.08, 10, 42),
    COPPER_BRASS_MAT,
    p,
    { noEdges: true },
  );
  outerRing.rotation.x = Math.PI * 0.5;
  outerRing.position.set(0.35, 0.46, 0.65);
  dojoGroup.add(outerRing);

  const innerRing = makeKonohaMesh(
    new THREE.TorusGeometry(1.65, 0.05, 8, 36),
    CYAN_RAIN_GLOW,
    p,
    { noEdges: true },
  );
  innerRing.rotation.x = Math.PI * 0.5;
  innerRing.position.set(0.35, 0.46, 0.65);
  dojoGroup.add(innerRing);

  // Rear Stepped Industrial Kamidana Shrine + 4-Slash Crest Banner + Twin Steam Braziers
  const shrineDais = createBeveledKonohaBlockMesh(3.4, 0.34, 1.32, am.slateDark, p, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  shrineDais.position.set(0, 0.6, -4.45);
  dojoGroup.add(shrineDais);

  const crestPlaque = buildAmeFourSlashCrestPlaque(palettes, 1.1);
  crestPlaque.position.set(0, 2.95, -5.18);
  dojoGroup.add(crestPlaque);

  for (const cx of [-1.25, 1.25]) {
    const steamPost = createBeveledKonohaDrumMesh(0.14, 0.18, 0.68, COPPER_BRASS_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    steamPost.position.set(cx, 1.08, -4.42);
    dojoGroup.add(steamPost);

    const flame = makeKonohaMesh(new THREE.SphereGeometry(0.11, 12, 10), am.amberGlow, p, {
      noEdges: true,
    });
    flame.position.set(cx, 1.48, -4.42);
    dojoGroup.add(flame);
  }

  // Rear-left & rear-right Combat Umbrella (Jōro Senbon) & Rebreather Armory Racks
  for (const rx of [-3.45, 3.45]) {
    const rackBase = createBeveledKonohaBlockMesh(2.2, 0.16, 0.58, am.slateDark, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    rackBase.position.set(rx, 0.5, -4.62);
    dojoGroup.add(rackBase);

    for (let u = 0; u < 4; u++) {
      const umb = buildAmeCombatUmbrellaMesh(
        palettes,
        u % 2 === 0 ? CRIMSON_AKATSUKI_CLOTH : NAVY_BEDDING_MAT,
      );
      umb.position.set(rx - 0.72 + u * 0.48, 0.56, -4.62);
      dojoGroup.add(umb);
    }
  }

  // 3 Armored Steel-and-Timber Senbon & Kunai Combat Dummies around the sparring ring
  for (const [dx, dz, rotY] of [
    [-3.55, -1.25, 0.45],
    [-3.55, 2.15, 0.65],
    [3.65, 2.35, -0.65],
  ] as const) {
    const dummyBase = createBeveledKonohaDrumMesh(0.46, 0.54, 0.18, am.slateDark, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    dummyBase.position.set(dx, 0.51, dz);
    dojoGroup.add(dummyBase);

    const dummyPost = createBeveledKonohaDrumMesh(0.11, 0.12, 1.75, DARK_TIMBER_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    dummyPost.position.set(dx, 1.38, dz);
    dojoGroup.add(dummyPost);

    const armorTorso = createBeveledKonohaDrumMesh(0.26, 0.25, 0.86, am.pipeCopperRust, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    armorTorso.position.set(dx, 1.46, dz);
    dojoGroup.add(armorTorso);

    const dummyArms = createBeveledKonohaDrumMesh(0.06, 0.06, 1.24, am.steelTrim, p, {
      radialSegments: 10,
      noEdges: true,
    });
    dummyArms.rotation.z = Math.PI * 0.5;
    dummyArms.rotation.y = rotY;
    dummyArms.position.set(dx, 1.62, dz);
    dojoGroup.add(dummyArms);

    const maskHead = buildAmeRebreatherMaskMesh(palettes);
    maskHead.position.set(dx, 2.02, dz);
    maskHead.rotation.y = rotY;
    dojoGroup.add(maskHead);
  }

  addExplode(explodeLayers, dojoGroup, 1.05);
  root.add(dojoGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [innerRing],
  };
}

/* ============================================================================
 * 4. AMEGAKURE RAIN-CORPS BARRACKS & REBREATHER ARMORY (2x2 · H 5.05m)
 * ========================================================================== */
function buildInteriorAmeBarracksGarrisonQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_04_Rain_Corps_Barracks_And_Armory';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 11.4,
    wallH: 4.45,
    plinthMat: am.slateDark,
    floorMat: am.slateLight,
    wallMat: am.slateConcrete,
    wainscotMat: am.rivetedSteel,
    pillarMat: am.steelTrim,
    crownMat: am.pipeVerdigris,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.pipeCopperRust,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 11.4, 4.45);
  root.add(wallPipes);

  // Rear wall Pipe-Framed Sector Patrol & Bounty Board
  const boardFrame = createBeveledKonohaBlockMesh(4.4, 1.65, 0.16, COPPER_BRASS_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  boardFrame.position.set(1.25, 2.85, -5.22);
  root.add(boardFrame);

  const boardBack = createBeveledKonohaBlockMesh(4.12, 1.38, 0.09, am.slateDark, p, {
    bevel: 0.014,
    noEdges: true,
  });
  boardBack.position.set(1.25, 2.85, -5.17);
  root.add(boardBack);

  const barracksGroup = new THREE.Group();
  barracksGroup.name = 'Ame_Barracks_Bunks_Lockers_And_Command_Table';

  // Left wing: 2 Two-Tier Riveted Steel Troop Bunk Beds
  for (const bz of [-2.45, 1.45]) {
    const bunk = buildAmeSteelBunkBed(palettes);
    bunk.position.set(-3.85, 0.42, bz);
    barracksGroup.add(bunk);
  }

  // Rear-left & Rear-right Rebreather & Rain-Cloak Armory Lockers
  for (const lx of [-1.85, 4.15]) {
    const locker = createBeveledKonohaBlockMesh(1.65, 2.45, 0.76, am.slateDark, p, {
      bevel: 0.028,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    locker.position.set(lx, 1.64, -4.55);
    barracksGroup.add(locker);

    const lockerCrown = createBeveledKonohaBlockMesh(1.76, 0.14, 0.84, COPPER_BRASS_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.05,
      noEdges: true,
    });
    lockerCrown.position.set(lx, 2.9, -4.55);
    barracksGroup.add(lockerCrown);

    for (const mx of [-0.38, 0.38]) {
      const mask = buildAmeRebreatherMaskMesh(palettes);
      mask.position.set(lx + mx, 1.85, -4.18);
      barracksGroup.add(mask);
    }
  }

  // Center-right Steel Tactical Briefing Table with Sector Beacons & 4 Steel Stools
  const tableBase = createBeveledKonohaBlockMesh(2.45, 0.78, 1.35, am.slateDark, p, {
    bevel: 0.026,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  tableBase.position.set(1.55, 0.81, 0.35);
  barracksGroup.add(tableBase);

  const tableTop = createBeveledKonohaBlockMesh(3.15, 0.14, 1.85, am.rivetedSteel, p, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  tableTop.position.set(1.55, 1.24, 0.35);
  barracksGroup.add(tableTop);

  const sectorMap = createBeveledKonohaBlockMesh(2.35, 0.04, 1.25, am.canalWater, p, {
    bevel: 0.01,
    noEdges: true,
  });
  sectorMap.position.set(1.55, 1.32, 0.35);
  barracksGroup.add(sectorMap);

  const beaconPin = createBeveledKonohaDrumMesh(0.08, 0.11, 0.28, am.amberGlow, p, {
    radialSegments: 10,
    noEdges: true,
  });
  beaconPin.position.set(1.55, 1.46, 0.35);
  barracksGroup.add(beaconPin);

  for (const [sx, sz] of [
    [0.55, -0.95],
    [2.55, -0.95],
    [0.55, 1.65],
    [2.55, 1.65],
  ] as const) {
    const stool = createBeveledKonohaDrumMesh(0.26, 0.3, 0.56, am.pipeCopperRust, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    stool.position.set(sx, 0.7, sz);
    barracksGroup.add(stool);
  }

  addExplode(explodeLayers, barracksGroup, 1.05);
  root.add(barracksGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [beaconPin],
  };
}

/* ============================================================================
 * 5. AMEGAKURE PIPE-TOWER FAMILY HOUSING QUARTERS & STEAM HEARTH (2x2 · H 5.05m)
 * ========================================================================== */
function buildInteriorAmePipeTowerHousingQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_05_Pipe_Tower_Family_Housing_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 11.4,
    wallH: 4.45,
    plinthMat: am.slateDark,
    floorMat: am.wetCobble,
    wallMat: am.slateConcrete,
    wainscotMat: DARK_TIMBER_MAT,
    pillarMat: am.steelTrim,
    crownMat: am.pipeCopperRust,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.pipeVerdigris,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 11.4, 4.45);
  root.add(wallPipes);

  const homeGroup = new THREE.Group();
  homeGroup.name = 'Ame_Pipe_Tower_Kotatsu_Boiler_And_Galley';

  // Raised waterproof tatami family living dais in center-left bay
  const tatamiDais = createBeveledKonohaBlockMesh(6.2, 0.16, 6.2, RAIN_TATAMI_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  tatamiDais.position.set(-1.35, 0.5, -0.65);
  homeGroup.add(tatamiDais);

  // Steam-Heated Amegakure Kotatsu Table with Navy Futon Blanket, Tea Tray & 4 Zabuton Cushions
  const kotatsuQuilt = createBeveledKonohaBlockMesh(2.25, 0.44, 2.25, NAVY_BEDDING_MAT, p, {
    bevel: 0.08,
    cornerRadius: 0.22,
    subtleEdges: true,
  });
  kotatsuQuilt.position.set(-1.35, 0.78, -0.65);
  homeGroup.add(kotatsuQuilt);

  const kotatsuTop = createBeveledKonohaBlockMesh(1.92, 0.1, 1.92, DARK_TIMBER_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  kotatsuTop.position.set(-1.35, 1.03, -0.65);
  homeGroup.add(kotatsuTop);

  const kettle = createBeveledKonohaDrumMesh(0.14, 0.16, 0.22, COPPER_BRASS_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  kettle.position.set(-1.35, 1.18, -0.65);
  homeGroup.add(kettle);

  for (const [cx, cz] of [
    [-1.35, -2.25],
    [-1.35, 0.95],
    [-2.95, -0.65],
    [0.25, -0.65],
  ] as const) {
    const cushion = createBeveledKonohaBlockMesh(0.72, 0.12, 0.72, CRIMSON_AKATSUKI_CLOTH, p, {
      bevel: 0.035,
      cornerRadius: 0.12,
      subtleEdges: true,
    });
    cushion.position.set(cx, 0.64, cz);
    homeGroup.add(cushion);
  }

  // Rear-left Corner Copper Dehumidifying Steam-Boiler Hearth with Tall Flue Pipe
  const boilerBase = createBeveledKonohaDrumMesh(0.68, 0.74, 0.24, am.slateDark, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerBase.position.set(-4.15, 0.54, -4.15);
  homeGroup.add(boilerBase);

  const boilerBody = createBeveledKonohaDrumMesh(0.54, 0.58, 1.45, am.pipeCopperRust, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerBody.position.set(-4.15, 1.35, -4.15);
  homeGroup.add(boilerBody);

  const fireboxGlow = createBeveledKonohaBlockMesh(0.42, 0.32, 0.22, am.amberGlow, p, {
    bevel: 0.015,
    noEdges: true,
  });
  fireboxGlow.position.set(-4.15, 1.05, -3.58);
  homeGroup.add(fireboxGlow);

  const boilerFlue = createBeveledKonohaDrumMesh(0.16, 0.18, 2.65, am.pipeMetal, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  boilerFlue.position.set(-4.15, 3.25, -4.15);
  homeGroup.add(boilerFlue);

  // Right Bay: Compact Industrial Galley Kitchen Counter & Rain-Cloak/Umbrella Genkan Drain Rack
  const kitchenCounter = createBeveledKonohaBlockMesh(1.45, 0.96, 3.65, am.rivetedSteel, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  kitchenCounter.position.set(3.55, 0.9, -2.55);
  homeGroup.add(kitchenCounter);

  const kitchenTop = createBeveledKonohaBlockMesh(1.58, 0.12, 3.8, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  kitchenTop.position.set(3.55, 1.42, -2.55);
  homeGroup.add(kitchenTop);

  // Grated Genkan Rain-Cloak & Umbrella Drying Rack in front-right entry
  const drainTray = createBeveledKonohaBlockMesh(1.95, 0.14, 1.15, am.steelGrate, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  drainTray.position.set(3.25, 0.49, 2.65);
  homeGroup.add(drainTray);

  for (let u = 0; u < 3; u++) {
    const umb = buildAmeCombatUmbrellaMesh(
      palettes,
      u === 1 ? CRIMSON_AKATSUKI_CLOTH : NAVY_BEDDING_MAT,
    );
    umb.position.set(2.65 + u * 0.58, 0.54, 2.65);
    homeGroup.add(umb);
  }

  addExplode(explodeLayers, homeGroup, 1.05);
  root.add(homeGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fireboxGlow],
  };
}

/* ============================================================================
 * 6. AMEGAKURE CANAL-ALLEY NOODLE BAR & SHINOBI QUARTERS (2x1 · H 4.4m)
 * ========================================================================== */
function buildInteriorAmeCanalTenementApartment(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_06_Canal_Tenement_Noodle_And_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 5.6,
    wallH: 3.8,
    plinthMat: am.slateDark,
    floorMat: am.wetCobble,
    wallMat: am.slateConcrete,
    wainscotMat: am.corrugatedDark,
    pillarMat: am.steelTrim,
    crownMat: am.pipeCopperRust,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.gargoyleBronze,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 5.6, 3.8);
  root.add(wallPipes);

  // Rear glowing Amegakure Ramen Neon Sign & Noren Curtain Flaps
  const neonSign = createBeveledKonohaBlockMesh(3.2, 0.74, 0.14, am.signRamen, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  neonSign.position.set(-2.45, 3.25, -2.36);
  root.add(neonSign);

  const aptGroup = new THREE.Group();
  aptGroup.name = 'Ame_Canal_Noodle_Counter_And_Shinobi_Quarters';

  // Left bay: Riveted Steel Noodle Counter, Copper Broth Boiler & 4 Industrial Stools
  const barBase = createBeveledKonohaBlockMesh(4.85, 0.96, 0.78, am.rivetedSteel, p, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  barBase.position.set(-2.45, 0.88, 0.22);
  aptGroup.add(barBase);

  const barTop = createBeveledKonohaBlockMesh(5.1, 0.14, 1.0, DARK_TIMBER_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  barTop.position.set(-2.45, 1.42, 0.22);
  aptGroup.add(barTop);

  const brothVat = createBeveledKonohaDrumMesh(0.32, 0.34, 0.62, COPPER_BRASS_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  brothVat.position.set(-3.85, 1.76, 0.12);
  aptGroup.add(brothVat);

  for (let st = 0; st < 4; st++) {
    const sx = -4.15 + st * 1.15;
    const seat = createBeveledKonohaDrumMesh(0.27, 0.27, 0.11, CRIMSON_AKATSUKI_CLOTH, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    seat.position.set(sx, 0.95, 1.22);
    aptGroup.add(seat);

    const stem = createBeveledKonohaDrumMesh(0.08, 0.14, 0.52, am.steelTrim, p, {
      radialSegments: 10,
      noEdges: true,
    });
    stem.position.set(sx, 0.66, 1.22);
    aptGroup.add(stem);
  }

  // Right bay: Elevated Tatami Shinobi Sleeping Quarters with Steel Cot, Desk & Rebreather
  const tatamiMat = createBeveledKonohaBlockMesh(4.2, 0.08, 3.85, RAIN_TATAMI_MAT, p, {
    bevel: 0.015,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  tatamiMat.position.set(2.95, 0.45, 0.08);
  aptGroup.add(tatamiMat);

  const futonBed = createBeveledKonohaBlockMesh(1.82, 0.26, 2.42, PAPER_ORIGAMI_MAT, p, {
    bevel: 0.06,
    cornerRadius: 0.16,
    subtleEdges: true,
  });
  futonBed.position.set(3.85, 0.58, -0.32);
  aptGroup.add(futonBed);

  const navyQuilt = createBeveledKonohaBlockMesh(1.74, 0.22, 1.68, NAVY_BEDDING_MAT, p, {
    bevel: 0.06,
    cornerRadius: 0.16,
    noEdges: true,
  });
  navyQuilt.position.set(3.85, 0.69, 0.04);
  aptGroup.add(navyQuilt);

  const studyDesk = createBeveledKonohaBlockMesh(1.55, 0.82, 0.88, am.slateDark, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  studyDesk.position.set(1.65, 0.84, -1.22);
  aptGroup.add(studyDesk);

  const deskMask = buildAmeRebreatherMaskMesh(palettes);
  deskMask.position.set(1.65, 1.26, -1.22);
  aptGroup.add(deskMask);

  addExplode(explodeLayers, aptGroup, 1.0);
  root.add(aptGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [neonSign],
  };
}

/* ============================================================================
 * 7. KONAN'S PAPER-ANGEL BEDCHAMBER & ORIGAMI SANCTUM (2x2 · H 5.05m)
 * ========================================================================== */
function buildInteriorAmeKonanOrigamiSanctumQuarters(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_07_Konan_Origami_Bedchamber_Sanctum';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 11.4,
    wallH: 4.45,
    plinthMat: am.slateDark,
    floorMat: am.slateLight,
    wallMat: am.slateConcrete,
    wainscotMat: am.rivetedSteel,
    pillarMat: am.steelTrim,
    crownMat: COPPER_BRASS_MAT,
    accentMat: PAPER_ORIGAMI_MAT,
    bracketMat: am.pipeCopperRust,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 11.4, 4.45);
  root.add(wallPipes);

  const sanctumGroup = new THREE.Group();
  sanctumGroup.name = 'Ame_Konan_Bedchamber_And_Origami_Wing_Sanctum';

  // Rear Center Origami Paper-Angel Wing Sanctum Alcove
  const shrineDais = createBeveledKonohaBlockMesh(3.85, 0.36, 1.48, am.slateDark, p, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  shrineDais.position.set(0, 0.6, -4.35);
  sanctumGroup.add(shrineDais);

  const altarPed = createBeveledKonohaDrumMesh(0.32, 0.42, 1.15, COPPER_BRASS_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  altarPed.position.set(0, 1.32, -4.35);
  sanctumGroup.add(altarPed);

  // Sculpted Paper-Angel Core & Layered Origami Wings
  const angelCore = createBeveledKonohaDrumMesh(0.18, 0.26, 0.95, PAPER_ORIGAMI_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  angelCore.position.set(0, 2.28, -4.35);
  sanctumGroup.add(angelCore);

  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 3; tier++) {
      const wingBlade = createBeveledKonohaBlockMesh(
        1.15 - tier * 0.22,
        0.34,
        0.09,
        PAPER_ORIGAMI_MAT,
        p,
        { bevel: 0.015, cornerRadius: 0.04, subtleEdges: true },
      );
      wingBlade.position.set(
        side * (0.62 + tier * 0.26),
        2.38 + tier * 0.24,
        -4.38 - tier * 0.04,
      );
      wingBlade.rotation.z = side * (0.28 + tier * 0.12);
      sanctumGroup.add(wingBlade);
    }
  }

  // Left Wing: Elevated Steel-and-Hinoki Canopy Platform Bed with Slate-Indigo Quilt & Paper Lotus
  const bedDais = createBeveledKonohaBlockMesh(3.15, 0.28, 3.65, DARK_TIMBER_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  bedDais.position.set(-3.15, 0.56, -0.45);
  sanctumGroup.add(bedDais);

  const mattress = createBeveledKonohaBlockMesh(2.65, 0.26, 3.15, PAPER_ORIGAMI_MAT, p, {
    bevel: 0.06,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  mattress.position.set(-3.15, 0.82, -0.45);
  sanctumGroup.add(mattress);

  const quilt = createBeveledKonohaBlockMesh(2.55, 0.22, 2.18, NAVY_BEDDING_MAT, p, {
    bevel: 0.06,
    cornerRadius: 0.18,
    noEdges: true,
  });
  quilt.position.set(-3.15, 0.94, -0.05);
  sanctumGroup.add(quilt);

  const headboard = createBeveledKonohaBlockMesh(2.85, 1.25, 0.18, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  headboard.position.set(-3.15, 1.32, -2.12);
  sanctumGroup.add(headboard);

  // Right Wing: Rain-Listening Chabudai Tea Table, Zabuton Cushions & Origami Scroll Cabinet
  const teaRug = createBeveledKonohaBlockMesh(3.6, 0.06, 3.6, RAIN_TATAMI_MAT, p, {
    bevel: 0.015,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  teaRug.position.set(2.35, 0.44, 1.25);
  sanctumGroup.add(teaRug);

  const teaTable = createBeveledKonohaBlockMesh(1.65, 0.42, 1.25, DARK_TIMBER_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  teaTable.position.set(2.35, 0.68, 1.25);
  sanctumGroup.add(teaTable);

  const paperLotus = createBeveledKonohaDrumMesh(0.24, 0.12, 0.16, PAPER_ORIGAMI_MAT, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  paperLotus.position.set(2.35, 0.96, 1.25);
  sanctumGroup.add(paperLotus);

  const archiveShelf = buildVillageScrollShelf(
    palettes,
    2.45,
    2.75,
    0.72,
    am.slateDark,
    COPPER_BRASS_MAT,
    [PAPER_ORIGAMI_MAT, NAVY_BEDDING_MAT, CRIMSON_AKATSUKI_CLOTH],
  );
  archiveShelf.position.set(4.55, 0.42, -1.65);
  archiveShelf.rotation.y = -Math.PI * 0.5;
  sanctumGroup.add(archiveShelf);

  addExplode(explodeLayers, sanctumGroup, 1.05);
  root.add(sanctumGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [angelCore],
  };
}

/* ============================================================================
 * 8. AMEGAKURE STEAM-BOILER BATHHOUSE & RAIN-GEAR DRY ROOM (2x1 · H 4.4m)
 * ========================================================================== */
function buildInteriorAmeSteamBoilerBathAndDryRoom(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_08_Steam_Boiler_Bath_And_Dry_Room';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.4,
    d: 5.6,
    wallH: 3.8,
    plinthMat: am.slateDark,
    floorMat: am.steelGrate,
    wallMat: am.slateConcrete,
    wainscotMat: am.rivetedSteel,
    pillarMat: am.steelTrim,
    crownMat: am.pipeCopperRust,
    accentMat: COPPER_BRASS_MAT,
    bracketMat: am.pipeVerdigris,
  });
  root.add(shell);

  const wallPipes = buildAmeInteriorWallPipes(palettes, 11.4, 5.6, 3.8);
  root.add(wallPipes);

  const bathGroup = new THREE.Group();
  bathGroup.name = 'Ame_Steam_Boiler_Soaking_Tub_And_Drying_Booth';

  // Left Wing: Flanged Copper Steam Boiler + Riveted Slate-and-Copper Hot-Water Soaking Tub
  const boilerPlinth = createBeveledKonohaDrumMesh(0.75, 0.82, 0.26, am.slateDark, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerPlinth.position.set(-4.25, 0.55, -1.35);
  bathGroup.add(boilerPlinth);

  const boilerDrum = createBeveledKonohaDrumMesh(0.62, 0.66, 2.25, am.pipeCopperRust, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerDrum.position.set(-4.25, 1.78, -1.35);
  bathGroup.add(boilerDrum);

  const gauge = createBeveledKonohaDrumMesh(0.18, 0.18, 0.08, CYAN_RAIN_GLOW, p, {
    radialSegments: 12,
    noEdges: true,
  });
  gauge.rotation.x = Math.PI * 0.5;
  gauge.position.set(-4.25, 2.15, -0.71);
  bathGroup.add(gauge);

  // Riveted Copper & Slate Soaking Tub with Steaming Water, Cedar Lid & Oke Bucket
  const tubOuter = createBeveledKonohaBlockMesh(2.95, 0.94, 2.25, am.slateDark, p, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  tubOuter.position.set(-1.35, 0.89, -0.35);
  bathGroup.add(tubOuter);

  const tubRim = createBeveledKonohaBlockMesh(3.08, 0.12, 2.38, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  tubRim.position.set(-1.35, 1.38, -0.35);
  bathGroup.add(tubRim);

  const tubWater = createBeveledKonohaBlockMesh(2.68, 0.08, 1.98, am.canalWater, p, {
    bevel: 0.015,
    noEdges: true,
  });
  tubWater.position.set(-1.35, 1.41, -0.35);
  bathGroup.add(tubWater);

  const okeBucket = createBeveledKonohaDrumMesh(0.15, 0.13, 0.18, DARK_TIMBER_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  okeBucket.position.set(-2.35, 1.52, 0.25);
  bathGroup.add(okeBucket);

  // Right Wing: Slotted Cedar Duckboard Changing Area & Heated Copper Pipe Rain-Gear Drying Booth
  const duckboard = createBeveledKonohaBlockMesh(3.85, 0.1, 3.45, DARK_TIMBER_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  duckboard.position.set(2.95, 0.47, 0.15);
  bathGroup.add(duckboard);

  const dryFrame = createBeveledKonohaBlockMesh(2.85, 2.35, 0.82, am.steelTrim, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  dryFrame.position.set(2.95, 1.66, -1.45);
  bathGroup.add(dryFrame);

  for (let u = 0; u < 3; u++) {
    const umb = buildAmeCombatUmbrellaMesh(
      palettes,
      u === 1 ? CRIMSON_AKATSUKI_CLOTH : NAVY_BEDDING_MAT,
    );
    umb.position.set(2.15 + u * 0.8, 0.52, -1.12);
    bathGroup.add(umb);
  }

  addExplode(explodeLayers, bathGroup, 1.0);
  root.add(bathGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [gauge],
  };
}

/* ============================================================================
 * 9. AMEGAKURE MODULAR PIPE-WALL, STEEL BUNK & BOILER KIT (2x1 · H 4.2m)
 * ========================================================================== */
function buildInteriorAmeModularPipeWallAndBunkKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_09_Modular_Pipe_Wall_And_Bunk_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped display foundation plinth grounded at y = 0 (top at y = 0.42)
  const lowerPlinth = createBeveledKonohaBlockMesh(11.4, 0.2, 5.6, am.slateDark, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  lowerPlinth.position.y = 0.1;
  root.add(lowerPlinth);

  const upperPlinth = createBeveledKonohaBlockMesh(11.1, 0.22, 5.3, am.steelGrate, p, {
    bevel: 0.035,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  upperPlinth.position.y = 0.27;
  root.add(upperPlinth);

  const modGroup = new THREE.Group();
  modGroup.name = 'Ame_Modular_Wall_Blast_Door_Bunk_And_Boiler';

  // Module 1 (Rear-Left): Concrete Pipe-Wall Module with Copper Risers & Rain-Slit Window (reaches y = 4.2m)
  const wallMod = createBeveledKonohaBlockMesh(4.2, 3.66, 0.34, am.slateConcrete, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  wallMod.position.set(-3.15, 0.38 + 3.66 * 0.5, -2.15);
  modGroup.add(wallMod);

  const wallCrown = createBeveledKonohaBlockMesh(4.42, 0.16, 0.52, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  wallCrown.position.set(-3.15, 4.12, -2.15);
  modGroup.add(wallCrown);

  for (const px of [-4.85, -1.45]) {
    const riser = createBeveledKonohaDrumMesh(0.11, 0.11, 3.72, am.pipeCopperRust, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    riser.position.set(px, 2.24, -1.92);
    modGroup.add(riser);
  }

  // Module 2 (Rear-Right): Riveted Steel Sliding Blast-Door Partition
  const doorFrame = createBeveledKonohaBlockMesh(3.45, 3.35, 0.28, am.steelTrim, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  doorFrame.position.set(2.45, 2.05, -2.15);
  modGroup.add(doorFrame);

  const blastDoor = createBeveledKonohaBlockMesh(2.85, 2.95, 0.16, am.rivetedSteel, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  blastDoor.position.set(2.45, 1.92, -2.06);
  modGroup.add(blastDoor);

  // Module 3 (Front-Left): Two-Tier Steel Barracks Bunk Bed
  const bunk = buildAmeSteelBunkBed(palettes);
  bunk.position.set(-3.15, 0.38, 0.65);
  modGroup.add(bunk);

  // Module 4 (Front-Center): Copper Steam-Radiator Boiler Stove
  const boilerStove = createBeveledKonohaDrumMesh(0.56, 0.62, 1.75, am.pipeCopperRust, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  boilerStove.position.set(0.55, 1.25, 0.75);
  modGroup.add(boilerStove);

  const stoveGlow = createBeveledKonohaBlockMesh(0.36, 0.28, 0.18, am.amberGlow, p, {
    bevel: 0.012,
    noEdges: true,
  });
  stoveGlow.position.set(0.55, 0.96, 1.32);
  modGroup.add(stoveGlow);

  // Module 5 (Front-Right): Waterproof Tatami & Grated Drainage Floor Tile Stack
  const tatamiTile = createBeveledKonohaBlockMesh(2.45, 0.18, 2.45, RAIN_TATAMI_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  tatamiTile.position.set(3.45, 0.47, 0.85);
  modGroup.add(tatamiTile);

  addExplode(explodeLayers, modGroup, 1.0);
  root.add(modGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [stoveGlow],
  };
}

/* ============================================================================
 * 10. AMEGAKURE REBREATHER LOCKER, COMBAT UMBRELLA & PROP PACK (2x1 · H 3.85m)
 * ========================================================================== */
function buildInteriorAmeBarracksLockerAndUmbrellaPropKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_10_Rebreather_Locker_And_Umbrella_Prop_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lowerPlinth = createBeveledKonohaBlockMesh(11.4, 0.2, 5.6, am.slateDark, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  lowerPlinth.position.y = 0.1;
  root.add(lowerPlinth);

  const upperPlinth = createBeveledKonohaBlockMesh(11.1, 0.22, 5.3, am.slateLight, p, {
    bevel: 0.035,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  upperPlinth.position.y = 0.27;
  root.add(upperPlinth);

  const propGroup = new THREE.Group();
  propGroup.name = 'Ame_Rebreather_Locker_Umbrella_And_Telemetry_Pack';

  // 1. Tall Flanged Copper Pipe & Chakra-Rain Telemetry Console Pillar (reaches y = 3.85m)
  const consoleBase = createBeveledKonohaBlockMesh(1.45, 1.15, 0.92, am.slateDark, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  consoleBase.position.set(-4.15, 0.95, -1.25);
  propGroup.add(consoleBase);

  const telemetryPipe = createBeveledKonohaDrumMesh(0.22, 0.26, 3.25, am.pipeCopperRust, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  telemetryPipe.position.set(-4.15, 2.02, -1.25);
  propGroup.add(telemetryPipe);

  const topBeacon = createBeveledKonohaDrumMesh(0.28, 0.22, 0.22, CYAN_RAIN_GLOW, p, {
    radialSegments: 14,
    noEdges: true,
  });
  topBeacon.position.set(-4.15, 3.74, -1.25);
  propGroup.add(topBeacon);

  // 2. Rebreather & Combat Umbrella Armory Locker
  const armoryLocker = createBeveledKonohaBlockMesh(2.25, 2.55, 0.82, am.rivetedSteel, p, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  armoryLocker.position.set(-1.35, 1.65, -1.35);
  propGroup.add(armoryLocker);

  for (let u = 0; u < 3; u++) {
    const umb = buildAmeCombatUmbrellaMesh(
      palettes,
      u === 1 ? CRIMSON_AKATSUKI_CLOTH : NAVY_BEDDING_MAT,
    );
    umb.position.set(-1.95 + u * 0.6, 0.38, -0.82);
    propGroup.add(umb);
  }

  for (const mx of [-1.75, -0.95]) {
    const mask = buildAmeRebreatherMaskMesh(palettes);
    mask.position.set(mx, 2.15, -0.92);
    propGroup.add(mask);
  }

  // 3. Industrial Pipe-Framed Shinobi Briefing Desk with Pressure-Gauge Lamp
  const desk = createBeveledKonohaBlockMesh(2.15, 0.84, 1.15, am.slateDark, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  desk.position.set(1.65, 0.8, -1.15);
  propGroup.add(desk);

  const deskTop = createBeveledKonohaBlockMesh(2.32, 0.12, 1.28, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  deskTop.position.set(1.65, 1.26, -1.15);
  propGroup.add(deskTop);

  // 4. Steel-Framed Single Shinobi Cot & Navy Bedroll
  const cotFrame = createBeveledKonohaBlockMesh(1.42, 0.44, 2.35, am.steelTrim, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  cotFrame.position.set(4.15, 0.6, 0.35);
  propGroup.add(cotFrame);

  const cotQuilt = createBeveledKonohaBlockMesh(1.32, 0.18, 1.85, NAVY_BEDDING_MAT, p, {
    bevel: 0.04,
    cornerRadius: 0.12,
    noEdges: true,
  });
  cotQuilt.position.set(4.15, 0.88, 0.45);
  propGroup.add(cotQuilt);

  // 5. Copper Steam-Radiator Fin Heater in Front Center
  const radiator = createBeveledKonohaBlockMesh(1.85, 0.92, 0.46, COPPER_BRASS_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  radiator.position.set(-0.65, 0.84, 1.35);
  propGroup.add(radiator);

  addExplode(explodeLayers, propGroup, 1.0);
  root.add(propGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [topBeacon],
  };
}

/* ============================================================================
 * 11. AMEGAKURE WET STONE ALLEY PATHWAY & PIPE CURB CONNECTOR (2x1 · H 3.4m)
 * ========================================================================== */
function buildInteriorAmeStonePipeAlleyPathway(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_11_Stone_Pipe_Alley_Pathway';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Stepped waterproof slate roadbed foundation grounded at y = 0 (top at y = 0.34)
  const lowerPlinth = createBeveledKonohaBlockMesh(11.4, 0.2, 5.6, am.slateDark, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  lowerPlinth.position.y = 0.1;
  root.add(lowerPlinth);

  const upperDeck = createBeveledKonohaBlockMesh(11.15, 0.16, 5.35, am.wetCobble, p, {
    bevel: 0.03,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  upperDeck.position.y = 0.26;
  root.add(upperDeck);

  // Central slotted steel-grate drainage trench, water channel & 9 cross-grate ribs
  const trenchWater = createBeveledKonohaBlockMesh(11.0, 0.06, 0.92, am.canalWater, p, {
    bevel: 0.015,
    noEdges: true,
  });
  trenchWater.position.set(0, 0.33, 0);
  root.add(trenchWater);

  const trenchGrate = createBeveledKonohaBlockMesh(11.05, 0.08, 0.98, am.steelGrate, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  trenchGrate.position.set(0, 0.37, 0);
  root.add(trenchGrate);

  for (const gz of [-0.46, 0.46]) {
    const grateTrim = createBeveledKonohaBlockMesh(11.05, 0.1, 0.1, am.steelTrim, p, {
      bevel: 0.015,
      noEdges: true,
    });
    grateTrim.position.set(0, 0.39, gz);
    root.add(grateTrim);
  }

  for (let r = 0; r < 9; r++) {
    const rx = -4.8 + r * 1.2;
    const crossRib = createBeveledKonohaBlockMesh(0.14, 0.1, 0.96, am.rivetedSteel, p, {
      bevel: 0.015,
      noEdges: true,
    });
    crossRib.position.set(rx, 0.39, 0);
    root.add(crossRib);
  }

  const pathwayGroup = new THREE.Group();
  pathwayGroup.name = 'Ame_Wet_Flagstones_Pipe_Curbs_And_Storm_Lamps';

  // 14 Inner Wide Flagstone Pavers + 12 Outer Staggered Border Flagstones
  for (const side of [-1, 1]) {
    const innerZ = side * 1.02;
    const outerZ = side * 1.72;
    for (let i = 0; i < 7; i++) {
      const px = -4.5 + i * 1.5;
      const paver = createBeveledKonohaBlockMesh(
        1.38,
        0.11,
        0.88,
        i % 2 === 0 ? am.slateLight : am.slateConcrete,
        p,
        {
          bevel: 0.025,
          cornerRadius: 0.08,
          subtleEdges: true,
        },
      );
      paver.position.set(px, 0.38, innerZ);
      pathwayGroup.add(paver);
    }
    for (let i = 0; i < 6; i++) {
      const px = -3.85 + i * 1.54;
      const borderPaver = createBeveledKonohaBlockMesh(1.42, 0.12, 0.44, am.slateDark, p, {
        bevel: 0.02,
        cornerRadius: 0.06,
        subtleEdges: true,
      });
      borderPaver.position.set(px, 0.38, outerZ);
      pathwayGroup.add(borderPaver);
    }
  }

  // Twin raised slate curbs with steel coping, dual-tier copper/verdigris pipes, valve wheels & gauges along z = ±2.25
  for (const side of [-1, 1]) {
    const curbZ = side * 2.25;
    const curb = createBeveledKonohaBlockMesh(11.05, 0.28, 0.58, am.slateConcrete, p, {
      bevel: 0.03,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    curb.position.set(0, 0.46, curbZ);
    pathwayGroup.add(curb);

    const curbCoping = createBeveledKonohaBlockMesh(11.08, 0.08, 0.62, am.rivetedSteel, p, {
      bevel: 0.018,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    curbCoping.position.set(0, 0.62, curbZ);
    pathwayGroup.add(curbCoping);

    // Upper flanged copper steam pipe (y = 1.06) + lower verdigris condensate pipe (y = 0.80)
    const upperPipe = createBeveledKonohaDrumMesh(0.11, 0.11, 10.65, am.pipeCopperRust, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    upperPipe.rotation.z = Math.PI * 0.5;
    upperPipe.position.set(0, 1.06, curbZ);
    pathwayGroup.add(upperPipe);

    const lowerPipe = createBeveledKonohaDrumMesh(0.075, 0.075, 10.65, am.pipeVerdigris, p, {
      radialSegments: 12,
      noEdges: true,
    });
    lowerPipe.rotation.z = Math.PI * 0.5;
    lowerPipe.position.set(0, 0.8, curbZ);
    pathwayGroup.add(lowerPipe);

    for (let s = 0; s < 5; s++) {
      const sx = -4.6 + s * 2.3;
      const stanchion = createBeveledKonohaBlockMesh(0.24, 0.6, 0.28, am.steelTrim, p, {
        bevel: 0.02,
        cornerRadius: 0.05,
        subtleEdges: true,
      });
      stanchion.position.set(sx, 0.88, curbZ);
      pathwayGroup.add(stanchion);

      const flange = createBeveledKonohaDrumMesh(0.16, 0.16, 0.14, COPPER_BRASS_MAT, p, {
        radialSegments: 12,
        noEdges: true,
      });
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(sx, 1.06, curbZ);
      pathwayGroup.add(flange);
    }

    // Center curb steam valve wheel & glowing cyan pressure gauge
    const valveWheel = createBeveledKonohaDrumMesh(0.22, 0.22, 0.08, CRIMSON_AKATSUKI_CLOTH, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    valveWheel.rotation.x = Math.PI * 0.5;
    valveWheel.position.set(0, 1.06, curbZ - side * 0.16);
    pathwayGroup.add(valveWheel);

    const gaugeDial = createBeveledKonohaDrumMesh(0.12, 0.12, 0.08, CYAN_RAIN_GLOW, p, {
      radialSegments: 12,
      noEdges: true,
    });
    gaugeDial.rotation.x = Math.PI * 0.5;
    gaugeDial.position.set(side * 1.15, 1.18, curbZ);
    pathwayGroup.add(gaugeDial);
    animatedBeacons.push(gaugeDial);

    // Corner terminal crimson-collared bollards at x = ±5.15
    for (const bx of [-5.15, 5.15]) {
      const bolBody = createBeveledKonohaDrumMesh(0.13, 0.15, 0.68, am.slateDark, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      bolBody.position.set(bx, 0.94, curbZ);
      pathwayGroup.add(bolBody);

      const bolBand = createBeveledKonohaDrumMesh(0.145, 0.145, 0.14, CRIMSON_AKATSUKI_CLOTH, p, {
        radialSegments: 12,
        noEdges: true,
      });
      bolBand.position.set(bx, 1.16, curbZ);
      pathwayGroup.add(bolBand);
    }
  }

  // 2 Cantilevered Amegakure Storm Streetlamp Columns on opposite curb stations reaching y = 3.40m
  for (const [lx, lz, dirZ] of [
    [-3.45, -2.25, 1],
    [3.45, 2.25, -1],
  ] as const) {
    const lampBase = createBeveledKonohaBlockMesh(0.5, 0.58, 0.5, am.slateDark, p, {
      bevel: 0.025,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    lampBase.position.set(lx, 0.86, lz);
    pathwayGroup.add(lampBase);

    const lampCollar = createBeveledKonohaDrumMesh(0.18, 0.22, 0.22, COPPER_BRASS_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    lampCollar.position.set(lx, 1.22, lz);
    pathwayGroup.add(lampCollar);

    const lampShaft = createBeveledKonohaDrumMesh(0.11, 0.14, 1.88, am.steelTrim, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    lampShaft.position.set(lx, 2.08, lz);
    pathwayGroup.add(lampShaft);

    const cantArm = createBeveledKonohaBlockMesh(0.14, 0.12, 0.58, am.steelTrim, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    cantArm.position.set(lx, 2.94, lz + dirZ * 0.2);
    pathwayGroup.add(cantArm);

    const lampCage = createBeveledKonohaDrumMesh(0.2, 0.16, 0.36, am.amberGlow, p, {
      radialSegments: 12,
      noEdges: true,
    });
    lampCage.position.set(lx, 3.1, lz + dirZ * 0.36);
    pathwayGroup.add(lampCage);
    animatedBeacons.push(lampCage);

    const lampCap = createBeveledKonohaDrumMesh(0.06, 0.28, 0.16, COPPER_BRASS_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    lampCap.position.set(lx, 3.32, lz + dirZ * 0.36);
    pathwayGroup.add(lampCap);
  }

  addExplode(explodeLayers, pathwayGroup, 0.9);
  root.add(pathwayGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons,
  };
}

/* ============================================================================
 * 12. AMEGAKURE WEATHERED TIMBER & STEEL CANAL FOOTBRIDGE (2x1 · H 3.7m)
 * ========================================================================== */
function buildInteriorAmeTimberSteelCanalBridge(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Ame_Interior_12_Timber_Steel_Canal_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Canal stone basin foundation, retaining edges & water channel grounded at y = 0
  const basinBase = createBeveledKonohaBlockMesh(11.4, 0.2, 5.6, am.slateDark, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  basinBase.position.y = 0.1;
  root.add(basinBase);

  const canalWater = createBeveledKonohaBlockMesh(11.0, 0.14, 5.2, am.canalWater, p, {
    bevel: 0.02,
    cornerRadius: 0.16,
    noEdges: true,
  });
  canalWater.position.y = 0.24;
  root.add(canalWater);

  for (const wz of [-2.52, 2.52]) {
    const canalCoping = createBeveledKonohaBlockMesh(11.1, 0.18, 0.28, am.slateConcrete, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      noEdges: true,
    });
    canalCoping.position.set(0, 0.26, wz);
    root.add(canalCoping);
  }

  // Left & Right Stepped Stone-and-Steel Bridge Abutments (x = ±4.35) with approach steps & steel corner bumpers
  for (const side of [-1, 1]) {
    const ax = side * 4.35;
    const abutment = createBeveledKonohaBlockMesh(2.45, 0.68, 5.25, am.slateConcrete, p, {
      bevel: 0.035,
      cornerRadius: 0.12,
      subtleEdges: true,
    });
    abutment.position.set(ax, 0.5, 0);
    root.add(abutment);

    const stepMid = createBeveledKonohaBlockMesh(1.22, 0.48, 4.45, am.slateLight, p, {
      bevel: 0.03,
      cornerRadius: 0.1,
      subtleEdges: true,
    });
    stepMid.position.set(side * 4.98, 0.4, 0);
    root.add(stepMid);

    const stepLow = createBeveledKonohaBlockMesh(0.75, 0.28, 4.25, am.slateDark, p, {
      bevel: 0.025,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    stepLow.position.set(side * 5.28, 0.3, 0);
    root.add(stepLow);

    for (const sz of [-2.25, 2.25]) {
      const bumper = createBeveledKonohaBlockMesh(0.42, 0.82, 0.42, am.rivetedSteel, p, {
        bevel: 0.025,
        cornerRadius: 0.07,
        subtleEdges: true,
      });
      bumper.position.set(side * 3.25, 0.58, sz);
      root.add(bumper);
    }
  }

  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'Ame_Timber_Steel_Deck_And_Pipe_Balustrades';

  // Twin Riveted Steel I-Beam Arch Stringers, Lower Arch Ribs & 5 Cross-Girder Transoms
  for (const sz of [-1.85, 1.85]) {
    const stringer = createBeveledKonohaBlockMesh(8.8, 0.34, 0.32, am.rivetedSteel, p, {
      bevel: 0.025,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    stringer.position.set(0, 0.78, sz);
    bridgeGroup.add(stringer);

    const archRib = createBeveledKonohaBlockMesh(6.6, 0.22, 0.24, am.steelTrim, p, {
      bevel: 0.02,
      cornerRadius: 0.05,
      noEdges: true,
    });
    archRib.position.set(0, 0.56, sz);
    bridgeGroup.add(archRib);
  }

  for (const gx of [-3.2, -1.6, 0, 1.6, 3.2]) {
    const crossGirder = createBeveledKonohaBlockMesh(0.24, 0.24, 3.95, am.steelTrim, p, {
      bevel: 0.02,
      noEdges: true,
    });
    crossGirder.position.set(gx, 0.72, 0);
    bridgeGroup.add(crossGirder);
  }

  // Twin Underslung Flanged Copper & Verdigris Crossover Pipelines + Center Valve Wheel
  for (const [pz, pMat] of [
    [-0.55, am.pipeCopperRust],
    [0.55, am.pipeVerdigris],
  ] as const) {
    const underPipe = createBeveledKonohaDrumMesh(0.14, 0.14, 9.2, pMat, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    underPipe.rotation.z = Math.PI * 0.5;
    underPipe.position.set(0, 0.56, pz);
    bridgeGroup.add(underPipe);

    for (const fx of [-2.4, 0, 2.4]) {
      const flange = createBeveledKonohaDrumMesh(0.19, 0.19, 0.12, COPPER_BRASS_MAT, p, {
        radialSegments: 12,
        noEdges: true,
      });
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(fx, 0.56, pz);
      bridgeGroup.add(flange);
    }
  }

  // 12 Cambered Weathered Dark-Timber Deck Planks + Twin Bolted Iron Edge Curbs
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const px = -3.95 + t * 7.9;
    const archLift = Math.sin(t * Math.PI) * 0.24;
    const plank = createBeveledKonohaBlockMesh(0.62, 0.16, 4.15, DARK_TIMBER_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    plank.position.set(px, 0.96 + archLift, 0);
    bridgeGroup.add(plank);

    for (const cz of [-1.68, 1.68]) {
      const strap = createBeveledKonohaBlockMesh(0.58, 0.08, 0.16, COPPER_BRASS_MAT, p, {
        bevel: 0.015,
        noEdges: true,
      });
      strap.position.set(px, 1.06 + archLift, cz);
      bridgeGroup.add(strap);
    }
  }

  // Twin Balustrades with 6 Main Steel Stanchions, 4 Intermediate Pickets, Copper Handrails & 4 Corner Beacon Posts reaching y = 3.70m
  for (const side of [-1, 1]) {
    const rz = side * 1.92;
    const topRail = createBeveledKonohaDrumMesh(0.085, 0.085, 8.3, COPPER_BRASS_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    topRail.rotation.z = Math.PI * 0.5;
    topRail.position.set(0, 1.94, rz);
    bridgeGroup.add(topRail);

    const midRail = createBeveledKonohaDrumMesh(0.06, 0.06, 8.3, am.pipeVerdigris, p, {
      radialSegments: 10,
      noEdges: true,
    });
    midRail.rotation.z = Math.PI * 0.5;
    midRail.position.set(0, 1.48, rz);
    bridgeGroup.add(midRail);

    for (const px of [-3.85, -1.92, 0, 1.92, 3.85]) {
      const post = createBeveledKonohaBlockMesh(0.24, 1.26, 0.24, am.steelTrim, p, {
        bevel: 0.02,
        cornerRadius: 0.05,
        subtleEdges: true,
      });
      post.position.set(px, 1.4, rz);
      bridgeGroup.add(post);
    }

    // Center balustrade crimson valve wheel accent
    const centerWheel = createBeveledKonohaDrumMesh(0.22, 0.22, 0.08, CRIMSON_AKATSUKI_CLOTH, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    centerWheel.rotation.x = Math.PI * 0.5;
    centerWheel.position.set(0, 1.68, rz + side * 0.14);
    bridgeGroup.add(centerWheel);

    // Corner Abutment Beacon Lamp Posts at x = ±3.85 reaching y = 3.70m
    for (const px of [-3.85, 3.85]) {
      const mast = createBeveledKonohaDrumMesh(0.11, 0.14, 1.46, am.steelTrim, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      mast.position.set(px, 2.68, rz);
      bridgeGroup.add(mast);

      const collar = createBeveledKonohaDrumMesh(0.18, 0.16, 0.12, COPPER_BRASS_MAT, p, {
        radialSegments: 12,
        noEdges: true,
      });
      collar.position.set(px, 3.34, rz);
      bridgeGroup.add(collar);

      const beacon = createBeveledKonohaDrumMesh(0.18, 0.15, 0.24, CYAN_RAIN_GLOW, p, {
        radialSegments: 12,
        noEdges: true,
      });
      beacon.position.set(px, 3.48, rz);
      bridgeGroup.add(beacon);
      animatedBeacons.push(beacon);

      const cap = createBeveledKonohaDrumMesh(0.05, 0.24, 0.12, COPPER_BRASS_MAT, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      cap.position.set(px, 3.64, rz);
      bridgeGroup.add(cap);
    }
  }

  addExplode(explodeLayers, bridgeGroup, 0.95);
  root.add(bridgeGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons,
  };
}

/* ============================================================================
 * 13. MODULAR SHINOBI STONE PATHWAY & TORO LANTERN CONNECTOR (2x1 · H 3.3m)
 * ========================================================================== */
function buildInteriorModularStonePathwayConnector(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Interior_07_Modular_Stone_Pathway_Connector';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Stepped courtyard granite foundation grounded at y = 0 (top at y = 0.34)
  const lowerBase = createBeveledKonohaBlockMesh(11.4, 0.2, 5.6, p.stoneDark, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  lowerBase.position.y = 0.1;
  root.add(lowerBase);

  const gravelBed = createBeveledKonohaBlockMesh(11.1, 0.16, 5.3, am.slateConcrete, p, {
    bevel: 0.03,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  gravelBed.position.y = 0.26;
  root.add(gravelBed);

  // Twin recessed moss-green drainage border channels along z = ±1.82
  for (const gz of [-1.82, 1.82]) {
    const mossGutter = createBeveledKonohaBlockMesh(10.9, 0.07, 0.32, RAIN_TATAMI_MAT, p, {
      bevel: 0.015,
      noEdges: true,
    });
    mossGutter.position.set(0, 0.35, gz);
    root.add(mossGutter);
  }

  const pathGroup = new THREE.Group();
  pathGroup.name = 'Shinobi_Ashlar_Flagstones_And_Toro_Lanterns';

  // 7 Wide Center Ashlar Flagstone Slabs + 6 Transverse Joint Bands + 14 Flanking Stepping Stones
  for (let i = 0; i < 7; i++) {
    const px = -4.5 + i * 1.5;
    const centerSlab = createBeveledKonohaBlockMesh(1.32, 0.13, 2.25, p.stoneLight, p, {
      bevel: 0.03,
      cornerRadius: 0.1,
      subtleEdges: true,
    });
    centerSlab.position.set(px, 0.38, 0);
    pathGroup.add(centerSlab);

    if (i < 6) {
      const jointBand = createBeveledKonohaBlockMesh(0.16, 0.11, 2.38, p.stoneDark, p, {
        bevel: 0.015,
        noEdges: true,
      });
      jointBand.position.set(px + 0.75, 0.37, 0);
      pathGroup.add(jointBand);
    }
  }

  for (const rowZ of [-1.42, 1.42]) {
    for (let i = 0; i < 7; i++) {
      const px = -4.35 + i * 1.45;
      const borderStone = createBeveledKonohaBlockMesh(
        1.18,
        0.11,
        0.48,
        i % 2 === 0 ? COPPER_BRASS_MAT : am.slateLight,
        p,
        {
          bevel: 0.02,
          cornerRadius: 0.07,
          subtleEdges: true,
        },
      );
      borderStone.position.set(px, 0.37, rowZ);
      pathGroup.add(borderStone);
    }
  }

  // Twin Carved Stone Curb Walls with Timber Coping, Brass-Collared Posts & Dual Timber Rails along z = ±2.25
  for (const side of [-1, 1]) {
    const cz = side * 2.25;
    const curbWall = createBeveledKonohaBlockMesh(11.0, 0.32, 0.52, p.stoneDark, p, {
      bevel: 0.03,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    curbWall.position.set(0, 0.48, cz);
    pathGroup.add(curbWall);

    const curbCap = createBeveledKonohaBlockMesh(11.06, 0.08, 0.56, p.stoneLight, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    curbCap.position.set(0, 0.66, cz);
    pathGroup.add(curbCap);

    const upperRail = createBeveledKonohaBlockMesh(10.6, 0.12, 0.14, DARK_TIMBER_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    upperRail.position.set(0, 1.12, cz);
    pathGroup.add(upperRail);

    const lowerRail = createBeveledKonohaBlockMesh(10.6, 0.09, 0.12, COPPER_BRASS_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      noEdges: true,
    });
    lowerRail.position.set(0, 0.86, cz);
    pathGroup.add(lowerRail);

    for (const px of [-4.65, -2.32, 0, 2.32, 4.65]) {
      const bollard = createBeveledKonohaBlockMesh(0.24, 0.62, 0.24, DARK_TIMBER_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.05,
        subtleEdges: true,
      });
      bollard.position.set(px, 0.94, cz);
      pathGroup.add(bollard);

      const brassCap = createBeveledKonohaBlockMesh(0.27, 0.09, 0.27, COPPER_BRASS_MAT, p, {
        bevel: 0.015,
        cornerRadius: 0.04,
        noEdges: true,
      });
      brassCap.position.set(px, 1.26, cz);
      pathGroup.add(brassCap);
    }
  }

  // 4 Authentic Multi-Tier Carved Stone Toro Lanterns at Corner Stations reaching y = 3.30m
  for (const [lx, lz] of [
    [-3.85, -2.25],
    [3.85, -2.25],
    [-3.85, 2.25],
    [3.85, 2.25],
  ] as const) {
    const kisoPed = createBeveledKonohaBlockMesh(0.64, 0.44, 0.64, am.slateConcrete, p, {
      bevel: 0.025,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    kisoPed.position.set(lx, 0.84, lz);
    pathGroup.add(kisoPed);

    const lotusBase = createBeveledKonohaDrumMesh(0.24, 0.3, 0.18, p.stoneDark, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    lotusBase.position.set(lx, 1.12, lz);
    pathGroup.add(lotusBase);

    const saoShaft = createBeveledKonohaDrumMesh(0.16, 0.2, 1.24, p.stoneLight, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    saoShaft.position.set(lx, 1.76, lz);
    pathGroup.add(saoShaft);

    const chudaiShelf = createBeveledKonohaDrumMesh(0.32, 0.22, 0.16, p.stoneDark, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    chudaiShelf.position.set(lx, 2.38, lz);
    pathGroup.add(chudaiShelf);

    const firebox = createBeveledKonohaBlockMesh(0.38, 0.38, 0.38, am.amberGlow, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      noEdges: true,
    });
    firebox.position.set(lx, 2.6, lz);
    pathGroup.add(firebox);
    animatedBeacons.push(firebox);

    const kasaRoof = createBeveledKonohaDrumMesh(0.12, 0.48, 0.28, p.stoneDark, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    kasaRoof.position.set(lx, 2.9, lz);
    pathGroup.add(kasaRoof);

    const hojuFinial = createBeveledKonohaDrumMesh(0.05, 0.14, 0.28, COPPER_BRASS_MAT, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    hojuFinial.position.set(lx, 3.16, lz);
    pathGroup.add(hojuFinial);
  }

  addExplode(explodeLayers, pathGroup, 0.9);
  root.add(pathGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons,
  };
}

/* ============================================================================
 * 14. MODULAR WOODEN ENGAWA & COURTYARD FOOTBRIDGE (2x1 · H 3.5m)
 * ========================================================================== */
function buildInteriorModularWoodenEngawaBridge(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const p = palettes.konoha;
  const am = palettes.ame;
  const root = new THREE.Group();
  root.name = 'Interior_08_Modular_Wooden_Engawa_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // Stone courtyard stream bed & shallow pond channel grounded at y = 0
  const stoneBed = createBeveledKonohaBlockMesh(11.4, 0.2, 5.6, p.stoneDark, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  stoneBed.position.y = 0.1;
  root.add(stoneBed);

  const pondWater = createBeveledKonohaBlockMesh(11.0, 0.14, 5.2, am.canalWater, p, {
    bevel: 0.02,
    cornerRadius: 0.16,
    noEdges: true,
  });
  pondWater.position.y = 0.24;
  root.add(pondWater);

  // Left & Right Stepped Stone Threshold Piers & Timber Entrance Steps (x = ±4.55)
  for (const side of [-1, 1]) {
    const pier = createBeveledKonohaBlockMesh(2.05, 0.56, 4.85, am.slateConcrete, p, {
      bevel: 0.03,
      cornerRadius: 0.12,
      subtleEdges: true,
    });
    pier.position.set(side * 4.55, 0.44, 0);
    root.add(pier);

    const stepThreshold = createBeveledKonohaBlockMesh(0.95, 0.36, 4.15, DARK_TIMBER_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    stepThreshold.position.set(side * 5.15, 0.34, 0);
    root.add(stepThreshold);
  }

  const engawaGroup = new THREE.Group();
  engawaGroup.name = 'Hinoki_Engawa_Bridge_Deck_And_Giboshi_Rails';

  // Twin Arched Dark-Timber Beam Stringers, Cross-Joist Transoms & Water-Pile Columns with Stone Plinths
  for (const sz of [-1.78, 1.78]) {
    const beam = createBeveledKonohaBlockMesh(9.2, 0.3, 0.28, DARK_TIMBER_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    beam.position.set(0, 0.72, sz);
    engawaGroup.add(beam);

    for (const px of [-2.1, 2.1]) {
      const pileFooting = createBeveledKonohaDrumMesh(0.24, 0.28, 0.2, p.stoneDark, p, {
        radialSegments: 10,
        noEdges: true,
      });
      pileFooting.position.set(px, 0.32, sz);
      engawaGroup.add(pileFooting);

      const waterPile = createBeveledKonohaDrumMesh(0.16, 0.18, 0.58, DARK_TIMBER_MAT, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      waterPile.position.set(px, 0.52, sz);
      engawaGroup.add(waterPile);
    }
  }

  for (const jx of [-2.1, 0, 2.1]) {
    const crossJoist = createBeveledKonohaBlockMesh(0.24, 0.22, 3.85, DARK_TIMBER_MAT, p, {
      bevel: 0.02,
      noEdges: true,
    });
    crossJoist.position.set(jx, 0.68, 0);
    engawaGroup.add(crossJoist);
  }

  // 14 Cambered Hinoki-Cypress Engawa Planks + Twin Dark-Timber Side Border Trim Strips
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const px = -4.2 + t * 8.4;
    const arch = Math.sin(t * Math.PI) * 0.22;
    const plank = createBeveledKonohaBlockMesh(0.56, 0.14, 3.98, COPPER_BRASS_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    plank.position.set(px, 0.9 + arch, 0);
    engawaGroup.add(plank);
  }

  for (const tz of [-1.88, 1.88]) {
    const edgeTrim = createBeveledKonohaBlockMesh(8.6, 0.14, 0.16, DARK_TIMBER_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    edgeTrim.position.set(0, 1.04, tz);
    engawaGroup.add(edgeTrim);
  }

  // Twin Balustrades (Koran) with Vermilion Handrails, Middle Hirageta Rail, Giboshi Brass-Finial Posts & 4 Corner Andon Lantern Columns reaching y = 3.50m
  for (const side of [-1, 1]) {
    const rz = side * 1.82;
    const topRail = createBeveledKonohaBlockMesh(8.6, 0.13, 0.17, CRIMSON_AKATSUKI_CLOTH, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    topRail.position.set(0, 1.78, rz);
    engawaGroup.add(topRail);

    const midRail = createBeveledKonohaBlockMesh(8.6, 0.1, 0.14, DARK_TIMBER_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    midRail.position.set(0, 1.42, rz);
    engawaGroup.add(midRail);

    const baseRail = createBeveledKonohaBlockMesh(8.6, 0.1, 0.15, DARK_TIMBER_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      noEdges: true,
    });
    baseRail.position.set(0, 1.12, rz);
    engawaGroup.add(baseRail);

    for (const px of [-4.05, -2.02, 0, 2.02, 4.05]) {
      const post = createBeveledKonohaBlockMesh(0.22, 1.05, 0.22, DARK_TIMBER_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.05,
        subtleEdges: true,
      });
      post.position.set(px, 1.36, rz);
      engawaGroup.add(post);

      const brassSleeve = createBeveledKonohaDrumMesh(0.13, 0.13, 0.12, COPPER_BRASS_MAT, p, {
        radialSegments: 12,
        noEdges: true,
      });
      brassSleeve.position.set(px, 1.84, rz);
      engawaGroup.add(brassSleeve);

      const giboshi = createBeveledKonohaDrumMesh(0.07, 0.13, 0.22, COPPER_BRASS_MAT, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      giboshi.position.set(px, 1.98, rz);
      engawaGroup.add(giboshi);
    }

    // 4 Corner Tall Andon Lantern Posts at x = ±4.05 reaching y = 3.50m
    for (const px of [-4.05, 4.05]) {
      const lanternMast = createBeveledKonohaBlockMesh(0.18, 1.18, 0.18, DARK_TIMBER_MAT, p, {
        bevel: 0.018,
        cornerRadius: 0.04,
        subtleEdges: true,
      });
      lanternMast.position.set(px, 2.58, rz);
      engawaGroup.add(lanternMast);

      const lanternShelf = createBeveledKonohaBlockMesh(0.42, 0.08, 0.42, DARK_TIMBER_MAT, p, {
        bevel: 0.015,
        cornerRadius: 0.04,
        noEdges: true,
      });
      lanternShelf.position.set(px, 3.06, rz);
      engawaGroup.add(lanternShelf);

      const andonGlow = createBeveledKonohaBlockMesh(0.32, 0.34, 0.32, am.amberGlow, p, {
        bevel: 0.015,
        cornerRadius: 0.05,
        noEdges: true,
      });
      andonGlow.position.set(px, 3.24, rz);
      engawaGroup.add(andonGlow);
      animatedBeacons.push(andonGlow);

      const andonRoof = createBeveledKonohaDrumMesh(0.08, 0.3, 0.14, DARK_TIMBER_MAT, p, {
        radialSegments: 8,
        subtleEdges: true,
      });
      andonRoof.position.set(px, 3.43, rz);
      engawaGroup.add(andonRoof);
    }
  }

  addExplode(explodeLayers, engawaGroup, 0.95);
  root.add(engawaGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons,
  };
}

/* ============================================================================
 * DISPATCHER FOR ALL HIDDEN RAIN VILLAGE INTERIORS & PATHWAY/BRIDGE CONNECTORS
 * ========================================================================== */
export function buildHiddenRainInteriorPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'interiorAmeLeaderSanctumOffice':
      return buildInteriorAmeLeaderSanctumOffice(palettes);
    case 'interiorAmeAcademyClassroom':
      return buildInteriorAmeAcademyClassroom(palettes);
    case 'interiorAmeTrainingDojoQuarters':
      return buildInteriorAmeTrainingDojoQuarters(palettes);
    case 'interiorAmeBarracksGarrisonQuarters':
      return buildInteriorAmeBarracksGarrisonQuarters(palettes);
    case 'interiorAmePipeTowerHousingQuarters':
      return buildInteriorAmePipeTowerHousingQuarters(palettes);
    case 'interiorAmeCanalTenementApartment':
      return buildInteriorAmeCanalTenementApartment(palettes);
    case 'interiorAmeKonanOrigamiSanctumQuarters':
      return buildInteriorAmeKonanOrigamiSanctumQuarters(palettes);
    case 'interiorAmeSteamBoilerBathAndDryRoom':
      return buildInteriorAmeSteamBoilerBathAndDryRoom(palettes);
    case 'interiorAmeModularPipeWallAndBunkKit':
      return buildInteriorAmeModularPipeWallAndBunkKit(palettes);
    case 'interiorAmeBarracksLockerAndUmbrellaPropKit':
      return buildInteriorAmeBarracksLockerAndUmbrellaPropKit(palettes);
    case 'interiorAmeStonePipeAlleyPathway':
      return buildInteriorAmeStonePipeAlleyPathway(palettes);
    case 'interiorAmeTimberSteelCanalBridge':
      return buildInteriorAmeTimberSteelCanalBridge(palettes);
    case 'interiorModularStonePathwayConnector':
      return buildInteriorModularStonePathwayConnector(palettes);
    case 'interiorModularWoodenEngawaBridge':
      return buildInteriorModularWoodenEngawaBridge(palettes);
    default:
      return null;
  }
}
