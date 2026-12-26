import * as THREE from 'three';
import { ArsenalPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createChiseledRockMesh,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import { buildAAAHangingVine, buildAAAPebbleCluster, buildAAARock } from './narutoFoliageEngine';
import { createArsenalTexturedMaterial } from './buildShinobiWeaponsAndPickups';

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

const LAB_CONCRETE_MAT = createArsenalTexturedMaterial(
  {
    color: 0x6c757e,
    roughness: 0.74,
    metalness: 0.16,
  },
  'stoneDungeon',
  0.018,
);

const LAB_FLOOR_MAT = createArsenalTexturedMaterial(
  {
    color: 0x4f5862,
    roughness: 0.6,
    metalness: 0.28,
  },
  'stoneDungeon',
  0.016,
);

const IRON_DARK_MAT = createArsenalTexturedMaterial(
  {
    color: 0x353c45,
    roughness: 0.4,
    metalness: 0.78,
  },
  'darkIron',
  0.018,
);

const SPECIMEN_CYAN_GLOW = new THREE.MeshStandardMaterial({
  color: 0x8af0ff,
  emissive: 0x2ec8e8,
  emissiveIntensity: 0.92,
  roughness: 0.18,
  metalness: 0.1,
});

const EMERALD_SEAL_GLOW = new THREE.MeshStandardMaterial({
  color: 0x7ef2b2,
  emissive: 0x24b86e,
  emissiveIntensity: 0.85,
  roughness: 0.22,
  metalness: 0.1,
});

const TORCH_AMBER_GLOW = new THREE.MeshStandardMaterial({
  color: 0xffe48e,
  emissive: 0xf59d2a,
  emissiveIntensity: 0.95,
  roughness: 0.28,
  metalness: 0.05,
});

const RUIN_STONE_MAT = createArsenalTexturedMaterial(
  {
    color: 0x9b9d95,
    roughness: 0.86,
    metalness: 0.05,
  },
  'stoneDungeon',
  0.02,
);

const MOSS_FLAGSTONE_MAT = createArsenalTexturedMaterial(
  {
    color: 0x768572,
    roughness: 0.88,
    metalness: 0.04,
  },
  'stoneDungeon',
  0.02,
);

const DOJO_PLANK_MAT = createArsenalTexturedMaterial(
  {
    color: 0xd4a972,
    roughness: 0.54,
    metalness: 0.05,
  },
  'woodGrain',
  0.016,
);

const TIMBER_DARK_MAT = createArsenalTexturedMaterial(
  {
    color: 0x5c3e2a,
    roughness: 0.7,
    metalness: 0.05,
  },
  'woodGrain',
  0.018,
);

const PLASTER_WARM_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf4ecda,
    roughness: 0.84,
    metalness: 0.02,
  },
  'plasterStucco',
  0.014,
);

const TATAMI_GOLD_MAT = createArsenalTexturedMaterial(
  {
    color: 0xc9c68b,
    roughness: 0.84,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.018,
);

const TATAMI_BORDER_MAT = createArsenalTexturedMaterial(
  {
    color: 0x3b5842,
    roughness: 0.8,
    metalness: 0.02,
  },
  'clothWeave',
  0.016,
);

const SHOJI_GLOW_MAT = createArsenalTexturedMaterial(
  {
    color: 0xfff8e6,
    emissive: 0xffe2ad,
    emissiveIntensity: 0.28,
    roughness: 0.75,
    metalness: 0.02,
  },
  'clothWeave',
  0.01,
);

const CRIMSON_MAT = createArsenalTexturedMaterial(
  {
    color: 0xb83830,
    roughness: 0.48,
    metalness: 0.1,
  },
  'clothWeave',
  0.014,
);

const BRASS_MAT = createArsenalTexturedMaterial(
  {
    color: 0xe2b64c,
    roughness: 0.26,
    metalness: 0.84,
  },
  'brushedBrass',
  0.012,
);

const STRAW_MAT = createArsenalTexturedMaterial(
  {
    color: 0xd9bc76,
    roughness: 0.9,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.02,
);

/**
 * Helper: Framed braced wooden contraband crate with recessed center panels & corner iron plates
 */
function buildFramedCrate(palettes: NarutoStudioPalettes, size: number): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();

  const core = createBeveledKonohaBlockMesh(size * 0.9, size * 0.9, size * 0.9, DOJO_PLANK_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  g.add(core);

  const fT = size * 0.12;
  const half = size * 0.44;
  for (const sx of [-half, half]) {
    for (const sz of [-half, half]) {
      const post = createBeveledKonohaBlockMesh(fT, size, fT, TIMBER_DARK_MAT, p, {
        bevel: 0.015,
        cornerRadius: 0.025,
        subtleEdges: true,
      });
      post.position.set(sx, 0, sz);
      g.add(post);
    }
  }
  for (const sy of [-half, half]) {
    for (const sz of [-half, half]) {
      const hBar = createBeveledKonohaBlockMesh(size, fT, fT, TIMBER_DARK_MAT, p, {
        bevel: 0.012,
        noEdges: true,
      });
      hBar.position.set(0, sy, sz);
      g.add(hBar);
    }
    for (const sx of [-half, half]) {
      const sBar = createBeveledKonohaBlockMesh(fT, fT, size, TIMBER_DARK_MAT, p, {
        bevel: 0.012,
        noEdges: true,
      });
      sBar.position.set(sx, sy, 0);
      g.add(sBar);
    }
  }
  for (const side of [-1, 1]) {
    const diag = createBeveledKonohaBlockMesh(size * 0.96, fT * 0.85, 0.04, TIMBER_DARK_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    diag.position.set(0, 0, side * (half + 0.02));
    diag.rotation.z = side * 0.78;
    g.add(diag);
  }
  return g;
}

/* ============================================================================
 * 1. UNDERGROUND LABORATORY SPECIMEN CHAMBER (2x2 · H 5.2m)
 * ========================================================================== */
function buildInteriorUndergroundLab(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_07_Underground_Laboratory_Chamber';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped chamfered-corner riveted bunker foundation slab
  const lowerSlab = createBeveledKonohaBlockMesh(11.36, 0.22, 11.36, IRON_DARK_MAT, p, {
    bevel: 0.05,
    cornerRadius: 0.3,
    subtleEdges: true,
  });
  lowerSlab.position.y = 0.11;
  root.add(lowerSlab);

  const slab = createBeveledKonohaBlockMesh(11.16, 0.24, 11.16, IRON_DARK_MAT, p, {
    bevel: 0.045,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  slab.position.y = 0.31;
  root.add(slab);

  const labFloor = createBeveledKonohaBlockMesh(10.68, 0.09, 10.68, LAB_FLOOR_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.16,
    subtleEdges: true,
  });
  labFloor.position.y = 0.44;
  root.add(labFloor);

  // Rear & Left reinforced concrete dungeon walls with armored top coping caps & gusset ribs
  const rearWall = createBeveledKonohaBlockMesh(10.8, 4.55, 0.36, LAB_CONCRETE_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rearWall.position.set(0, 2.7, -5.28);
  root.add(rearWall);

  const leftWall = createBeveledKonohaBlockMesh(0.36, 4.55, 10.8, LAB_CONCRETE_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  leftWall.position.set(-5.28, 2.7, 0);
  root.add(leftWall);

  // Heavy beveled steel armor coping caps sealing the top edges of both bunker walls
  const rearCoping = createBeveledKonohaBlockMesh(11.2, 0.24, 0.62, IRON_DARK_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  rearCoping.position.set(0, 5.06, -5.24);
  root.add(rearCoping);

  const leftCoping = createBeveledKonohaBlockMesh(0.62, 0.24, 11.2, IRON_DARK_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  leftCoping.position.set(-5.24, 5.06, 0);
  root.add(leftCoping);

  // Armored steel wall ribs + bolted floor gusset shoes
  for (const rx of [-5.2, -1.8, 1.8, 5.2]) {
    const rib = createBeveledKonohaBlockMesh(0.34, 4.65, 0.54, IRON_DARK_MAT, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    rib.position.set(rx, 2.76, -5.2);
    root.add(rib);

    const gusset = createBeveledKonohaBlockMesh(0.46, 0.42, 0.72, IRON_DARK_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.05,
      noEdges: true,
    });
    gusset.position.set(rx, 0.64, -5.06);
    root.add(gusset);
  }
  for (const rz of [-1.8, 1.8, 5.2]) {
    const rib = createBeveledKonohaBlockMesh(0.54, 4.65, 0.34, IRON_DARK_MAT, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    rib.position.set(-5.2, 2.76, rz);
    root.add(rib);

    const gusset = createBeveledKonohaBlockMesh(0.72, 0.42, 0.46, IRON_DARK_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.05,
      noEdges: true,
    });
    gusset.position.set(-5.06, 0.64, rz);
    root.add(gusset);
  }

  // Heavy riveted dark-iron wainscot baseboard + chamfered cap rail along rear & left walls
  const rearWainscot = createBeveledKonohaBlockMesh(10.65, 0.72, 0.16, IRON_DARK_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  rearWainscot.position.set(0, 0.82, -5.06);
  root.add(rearWainscot);

  const leftWainscot = createBeveledKonohaBlockMesh(0.16, 0.72, 10.65, IRON_DARK_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  leftWainscot.position.set(-5.06, 0.82, 0);
  root.add(leftWainscot);

  // Steel sealed blast bulkhead door recessed into left wall with chamfered frame, lintel & warning beacon
  const doorFrame = createBeveledKonohaBlockMesh(0.32, 3.32, 2.66, IRON_DARK_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  doorFrame.position.set(-5.04, 2.08, 0);
  root.add(doorFrame);

  const blastDoor = createBeveledKonohaBlockMesh(0.24, 3.04, 2.26, LAB_FLOOR_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
    name: 'Lab_Bulkhead_Blast_Door',
  });
  blastDoor.position.set(-4.97, 1.98, 0);
  root.add(blastDoor);

  const cautionHousing = createBeveledKonohaDrumMesh(0.14, 0.16, 0.18, IRON_DARK_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  cautionHousing.rotation.z = -Math.PI * 0.5;
  cautionHousing.position.set(-4.84, 3.62, 0);
  root.add(cautionHousing);

  const cautionLamp = makeKonohaMesh(
    new THREE.SphereGeometry(0.11, 14, 10),
    TORCH_AMBER_GLOW,
    p,
    { noEdges: true, name: 'Lab_Bulkhead_Caution_Beacon' },
  );
  cautionLamp.position.set(-4.74, 3.62, 0);
  root.add(cautionLamp);

  const wheelLock = makeKonohaMesh(
    new THREE.TorusGeometry(0.45, 0.06, 12, 24),
    BRASS_MAT,
    p,
    { noEdges: true },
  );
  wheelLock.rotation.y = Math.PI * 0.5;
  wheelLock.position.set(-4.82, 1.98, 0);
  root.add(wheelLock);

  for (let sp = 0; sp < 2; sp++) {
    const spoke = createBeveledKonohaDrumMesh(0.035, 0.035, 0.86, BRASS_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    spoke.position.set(-4.82, 1.98, 0);
    spoke.rotation.x = sp * Math.PI * 0.5;
    root.add(spoke);
  }

  // Heavy horizontal overhead iron manifold conduit mounted cleanly along rear concrete wall
  const rearManifold = createBeveledKonohaDrumMesh(0.15, 0.15, 9.6, IRON_DARK_MAT, p, {
    radialSegments: 16,
    subtleEdges: true,
    name: 'Lab_Overhead_Iron_Manifold',
  });
  rearManifold.rotation.z = Math.PI * 0.5;
  rearManifold.position.set(0, 4.56, -4.94);
  root.add(rearManifold);

  for (const bx of [-4.2, -1.8, 1.8, 4.2]) {
    const bracket = createBeveledKonohaBlockMesh(0.24, 0.36, 0.36, IRON_DARK_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      noEdges: true,
    });
    bracket.position.set(bx, 4.56, -5.04);
    root.add(bracket);
  }

  // Secondary left-wall overhead iron manifold + brass corner junction hub uniting the L-shaped loop
  const leftManifold = createBeveledKonohaDrumMesh(0.15, 0.15, 9.6, IRON_DARK_MAT, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  leftManifold.rotation.x = Math.PI * 0.5;
  leftManifold.position.set(-4.94, 4.56, 0);
  root.add(leftManifold);

  const cornerUnion = makeKonohaMesh(new THREE.SphereGeometry(0.22, 14, 12), BRASS_MAT, p, {
    noEdges: true,
  });
  cornerUnion.position.set(-4.84, 4.56, -4.84);
  root.add(cornerUnion);

  for (const bz of [-4.2, -1.8, 1.8, 4.2]) {
    const bracket = createBeveledKonohaBlockMesh(0.36, 0.36, 0.24, IRON_DARK_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.04,
      noEdges: true,
    });
    bracket.position.set(-5.04, 4.56, bz);
    root.add(bracket);
  }

  const labProps = new THREE.Group();
  labProps.name = 'Underground_Lab_Containment_Pods_And_Table';
  const beacons: THREE.Object3D[] = [cautionLamp];
  const cores: THREE.Object3D[] = [];

  // 4 Towering Aligned Specimen Containment Vats linked cleanly into the rear overhead iron manifold
  const vatCoords: Array<[number, number]> = [
    [-3.75, -3.55],
    [-1.25, -3.55],
    [1.25, -3.55],
    [3.75, -3.55],
  ];
  for (let i = 0; i < vatCoords.length; i++) {
    const [vx, vz] = vatCoords[i];
    const baseCap = createBeveledKonohaDrumMesh(0.86, 0.98, 0.62, IRON_DARK_MAT, p, {
      radialSegments: 18,
      subtleEdges: true,
    });
    baseCap.position.set(vx, 0.78, vz);
    labProps.add(baseCap);

    const gaugeDial = createBeveledKonohaDrumMesh(0.14, 0.14, 0.08, BRASS_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    gaugeDial.rotation.x = Math.PI * 0.5;
    gaugeDial.position.set(vx, 0.84, vz + 0.9);
    labProps.add(gaugeDial);

    for (const sx of [-0.24, 0.24]) {
      const statusLamp = makeKonohaMesh(
        new THREE.SphereGeometry(0.045, 10, 8),
        sx < 0 ? EMERALD_SEAL_GLOW : TORCH_AMBER_GLOW,
        p,
        { noEdges: true },
      );
      statusLamp.position.set(vx + sx, 0.84, vz + 0.88);
      labProps.add(statusLamp);
    }

    const glassTank = createBeveledKonohaDrumMesh(0.72, 0.72, 2.55, SPECIMEN_CYAN_GLOW, p, {
      radialSegments: 20,
      noEdges: true,
      name: `Lab_Specimen_Tank_${i + 1}`,
    });
    glassTank.position.set(vx, 2.35, vz);
    labProps.add(glassTank);
    beacons.push(glassTank);

    const core = makeKonohaMesh(new THREE.OctahedronGeometry(0.32, 1), EMERALD_SEAL_GLOW, p, {
      noEdges: true,
    });
    core.position.set(vx, 2.35, vz);
    labProps.add(core);
    cores.push(core);

    const topCap = createBeveledKonohaDrumMesh(0.94, 0.84, 0.54, IRON_DARK_MAT, p, {
      radialSegments: 18,
      subtleEdges: true,
    });
    topCap.position.set(vx, 3.85, vz);
    labProps.add(topCap);

    for (let s = 0; s < 4; s++) {
      const sa = (s / 4) * Math.PI * 2 + Math.PI / 4;
      const strut = createBeveledKonohaDrumMesh(0.055, 0.055, 2.75, IRON_DARK_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      strut.position.set(vx + Math.cos(sa) * 0.76, 2.35, vz + Math.sin(sa) * 0.76);
      labProps.add(strut);
    }
    for (const ry of [1.65, 3.05]) {
      const clampRing = makeKonohaMesh(
        new THREE.TorusGeometry(0.77, 0.044, 12, 24),
        IRON_DARK_MAT,
        p,
        { noEdges: true },
      );
      clampRing.rotation.x = Math.PI * 0.5;
      clampRing.position.set(vx, ry, vz);
      labProps.add(clampRing);
    }

    const capFlange = createBeveledKonohaDrumMesh(0.22, 0.25, 0.12, BRASS_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    capFlange.position.set(vx, 4.16, vz);
    labProps.add(capFlange);

    const riserPipe = createBeveledKonohaDrumMesh(0.11, 0.11, 0.5, IRON_DARK_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    riserPipe.position.set(vx, 4.38, vz);
    labProps.add(riserPipe);

    const elbowHub = makeKonohaMesh(new THREE.SphereGeometry(0.145, 14, 10), IRON_DARK_MAT, p, {
      noEdges: true,
    });
    elbowHub.position.set(vx, 4.56, vz);
    labProps.add(elbowHub);

    const feedPipe = createBeveledKonohaDrumMesh(0.105, 0.105, 1.46, IRON_DARK_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    feedPipe.rotation.x = Math.PI * 0.5;
    feedPipe.position.set(vx, 4.56, vz - 0.73);
    labProps.add(feedPipe);

    const manifoldCollar = createBeveledKonohaDrumMesh(0.19, 0.19, 0.14, BRASS_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    manifoldCollar.rotation.x = Math.PI * 0.5;
    manifoldCollar.position.set(vx, 4.56, -4.86);
    labProps.add(manifoldCollar);
  }

  // Sunken floor coolant channel framed by beveled iron rails & crossbars
  const floorChannel = createBeveledKonohaBlockMesh(0.54, 0.06, 6.2, SPECIMEN_CYAN_GLOW, p, {
    bevel: 0.012,
    cornerRadius: 0.05,
    noEdges: true,
  });
  floorChannel.position.set(0.35, 0.48, -0.45);
  labProps.add(floorChannel);

  for (const sx of [-0.36, 0.36]) {
    const rail = createBeveledKonohaBlockMesh(0.18, 0.09, 6.36, IRON_DARK_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    rail.position.set(0.35 + sx, 0.5, -0.45);
    labProps.add(rail);
  }
  for (let g = 0; g < 9; g++) {
    const bar = createBeveledKonohaBlockMesh(0.76, 0.04, 0.09, IRON_DARK_MAT, p, {
      bevel: 0.01,
      cornerRadius: 0.02,
      noEdges: true,
    });
    bar.position.set(0.35, 0.525, -3.2 + g * 0.68);
    labProps.add(bar);
  }

  // Central ritual operating / chakra-experiment table with twin chamfered steel leg piers & rounded slab!
  for (const lx of [-0.92, 0.92]) {
    const legPier = createBeveledKonohaBlockMesh(0.46, 0.72, 1.16, IRON_DARK_MAT, p, {
      bevel: 0.032,
      cornerRadius: 0.1,
      subtleEdges: true,
      name: lx < 0 ? 'Lab_Experiment_Table' : undefined,
    });
    legPier.position.set(0.35 + lx, 0.84, 1.35);
    labProps.add(legPier);

    const legFoot = createBeveledKonohaBlockMesh(0.62, 0.14, 1.38, IRON_DARK_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    legFoot.position.set(0.35 + lx, 0.55, 1.35);
    labProps.add(legFoot);
  }

  const crossBeam = createBeveledKonohaBlockMesh(1.9, 0.18, 0.54, IRON_DARK_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.05,
    noEdges: true,
  });
  crossBeam.position.set(0.35, 0.84, 1.35);
  labProps.add(crossBeam);

  const opRim = createBeveledKonohaBlockMesh(3.24, 0.09, 1.7, IRON_DARK_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  opRim.position.set(0.35, 1.21, 1.35);
  labProps.add(opRim);

  const opTop = createBeveledKonohaBlockMesh(3.12, 0.16, 1.58, LAB_CONCRETE_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.16,
    subtleEdges: true,
  });
  opTop.position.set(0.35, 1.28, 1.35);
  labProps.add(opTop);

  for (const sx of [-0.95, 0.95]) {
    const strap = createBeveledKonohaBlockMesh(0.24, 0.08, 1.48, IRON_DARK_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.04,
      noEdges: true,
    });
    strap.position.set(0.35 + sx, 1.39, 1.35);
    labProps.add(strap);

    const buckle = createBeveledKonohaBlockMesh(0.26, 0.1, 0.22, BRASS_MAT, p, {
      bevel: 0.014,
      cornerRadius: 0.03,
      noEdges: true,
    });
    buckle.position.set(0.35 + sx, 1.41, 1.35);
    labProps.add(buckle);
  }

  const scrollSheet = createBeveledKonohaBlockMesh(0.86, 0.03, 0.56, PLASTER_WARM_MAT, p, {
    bevel: 0.006,
    cornerRadius: 0.02,
    noEdges: true,
  });
  scrollSheet.position.set(0.05, 1.38, 1.32);
  scrollSheet.rotation.y = 0.08;
  labProps.add(scrollSheet);

  for (const rx of [-0.44, 0.44]) {
    const roller = createBeveledKonohaDrumMesh(0.042, 0.042, 0.64, CRIMSON_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    roller.rotation.x = Math.PI * 0.5;
    roller.position.set(0.05 + rx, 1.4, 1.32);
    labProps.add(roller);
  }

  const tray = createBeveledKonohaBlockMesh(0.64, 0.04, 0.42, IRON_DARK_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.06,
    noEdges: true,
  });
  tray.position.set(1.22, 1.38, 1.35);
  labProps.add(tray);

  for (let v = 0; v < 3; v++) {
    const vial = createBeveledKonohaDrumMesh(
      0.052,
      0.052,
      0.24,
      v === 1 ? EMERALD_SEAL_GLOW : SPECIMEN_CYAN_GLOW,
      p,
      { radialSegments: 14, noEdges: true },
    );
    vial.position.set(1.06 + v * 0.16, 1.51, 1.35 + (v % 2 === 0 ? -0.05 : 0.06));
    labProps.add(vial);

    const stopper = createBeveledKonohaDrumMesh(0.038, 0.046, 0.05, BRASS_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    stopper.position.set(1.06 + v * 0.16, 1.64, 1.35 + (v % 2 === 0 ? -0.05 : 0.06));
    labProps.add(stopper);
  }

  // Sculpted Angled Monitoring Console with recessed base plinth, chamfered cheeks, sloped keypad & rounded bezel!
  const consoleGroup = new THREE.Group();
  consoleGroup.name = 'Lab_Monitoring_Console';
  consoleGroup.position.set(-2.95, 0.48, 2.85);
  consoleGroup.rotation.y = 0.52;

  const consolePlinth = createBeveledKonohaBlockMesh(1.58, 0.18, 0.78, IRON_DARK_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  consolePlinth.position.set(0, 0.09, 0);
  consoleGroup.add(consolePlinth);

  const consoleBody = createBeveledKonohaBlockMesh(1.74, 0.86, 0.94, IRON_DARK_MAT, p, {
    bevel: 0.042,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  consoleBody.position.set(0, 0.6, 0);
  consoleGroup.add(consoleBody);

  // Side armored cheek ribs framing the console deck
  for (const sx of [-0.88, 0.88]) {
    const cheek = createBeveledKonohaBlockMesh(0.1, 0.96, 0.98, LAB_FLOOR_MAT, p, {
      bevel: 0.024,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    cheek.position.set(sx, 0.62, 0);
    consoleGroup.add(cheek);
  }

  const keypadDeck = createBeveledKonohaBlockMesh(1.56, 0.14, 0.48, LAB_FLOOR_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  keypadDeck.position.set(0, 1.06, 0.22);
  keypadDeck.rotation.x = 0.24;
  consoleGroup.add(keypadDeck);

  for (let k = 0; k < 5; k++) {
    const btn = createBeveledKonohaBlockMesh(
      0.16,
      0.05,
      0.14,
      k === 0 ? CRIMSON_MAT : k % 2 === 0 ? SPECIMEN_CYAN_GLOW : TORCH_AMBER_GLOW,
      p,
      { bevel: 0.01, cornerRadius: 0.025, noEdges: true },
    );
    btn.position.set(-0.56 + k * 0.28, 1.14, 0.24);
    btn.rotation.x = 0.24;
    consoleGroup.add(btn);
  }

  const monitorFrame = createBeveledKonohaBlockMesh(1.54, 0.9, 0.22, IRON_DARK_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.11,
    subtleEdges: true,
  });
  monitorFrame.position.set(0, 1.48, -0.18);
  monitorFrame.rotation.x = -0.18;
  consoleGroup.add(monitorFrame);

  const consoleScreen = createBeveledKonohaBlockMesh(1.32, 0.68, 0.08, EMERALD_SEAL_GLOW, p, {
    bevel: 0.018,
    cornerRadius: 0.055,
    noEdges: true,
  });
  consoleScreen.position.set(0, 1.48, -0.08);
  consoleScreen.rotation.x = -0.18;
  consoleGroup.add(consoleScreen);
  beacons.push(consoleScreen);

  labProps.add(consoleGroup);

  addExplode(explodeLayers, labProps, 1.2);
  root.add(labProps);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      for (let i = 0; i < cores.length; i++) {
        cores[i].position.y = 2.35 + Math.sin(t * 2.2 + i * 1.4) * 0.12;
        cores[i].rotation.y = t * 1.1;
      }
    },
  ];

  return { root, explodeLayers, animatedGates: [], animatedBeacons: beacons, animatedHooks };
}

/* ============================================================================
 * 2. ROGUE-NINJA CAVE TUNNEL & BANDIT HIDEOUT (2x2 · H 5.3m)
 * ========================================================================== */
function buildInteriorRogueCaveTunnel(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_08_Rogue_Ninja_Cave_Tunnel';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Carved rocky cavern floor slab with rounded organic rock corners
  const slab = createBeveledKonohaBlockMesh(11.2, 0.44, 11.2, p.hokageRock, p, {
    bevel: 0.09,
    cornerRadius: 0.55,
    subtleEdges: true,
  });
  slab.position.y = 0.22;
  root.add(slab);

  const wallCrags: Array<[number, number, number, number, number, number]> = [
    [-4.35, 0.4, -4.25, 1.85, 4.8, 1.85],
    [-1.45, 0.4, -4.65, 2.05, 4.9, 1.45],
    [1.75, 0.4, -4.55, 2.1, 4.75, 1.55],
    [4.45, 0.4, -4.15, 1.65, 4.5, 1.85],
    [-4.65, 0.4, -1.25, 1.45, 4.65, 1.95],
    [-4.55, 0.4, 2.15, 1.55, 4.35, 2.1],
  ];
  for (let i = 0; i < wallCrags.length; i++) {
    const [cx, cy, cz, rx, ry, rz] = wallCrags[i];
    const crag = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      seed: 801 + i * 7,
      profile: 'buttress',
      mat: p.hokageRock,
      edgeAngle: 36,
      detail: 1,
    });
    crag.position.set(cx, cy, cz);
    root.add(crag);
  }

  const tunnelVoid = createBeveledKonohaBlockMesh(2.55, 3.05, 1.25, p.portalVoid, p, {
    bevel: 0.12,
    cornerRadius: 0.25,
    noEdges: true,
  });
  tunnelVoid.position.set(0.2, 1.95, -4.05);
  root.add(tunnelVoid);

  const timberGroup = new THREE.Group();
  timberGroup.name = 'Cave_Mine_Beams_And_Hideout_Loot';

  // Heavy timber mine-shaft support frames + diagonal timber knee-braces!
  for (const tz of [-3.45, -0.55]) {
    for (const tx of [-1.45, 1.85]) {
      const post = createBeveledKonohaDrumMesh(0.22, 0.26, 4.35, TIMBER_DARK_MAT, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      post.position.set(tx, 2.55, tz);
      timberGroup.add(post);

      // Diagonal timber knee-brace supporting header beam
      const dir = tx < 0 ? 1 : -1;
      const brace = createBeveledKonohaBlockMesh(0.18, 1.08, 0.2, TIMBER_DARK_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.03,
        subtleEdges: true,
      });
      brace.position.set(tx + dir * 0.38, 4.18, tz);
      brace.rotation.z = -dir * 0.72;
      timberGroup.add(brace);
    }
    const header = createBeveledKonohaBlockMesh(3.96, 0.36, 0.42, TIMBER_DARK_MAT, p, {
      bevel: 0.035,
      cornerRadius: 0.07,
      subtleEdges: true,
    });
    header.position.set(0.2, 4.72, tz);
    timberGroup.add(header);
  }

  // Flickering wall torches mounted in sculpted iron wall-ring sconces
  const torches: THREE.Mesh[] = [];
  for (const [tx, tz] of [
    [-1.45, -3.12],
    [1.85, -3.12],
    [-3.45, 0.45],
  ] as const) {
    const bracket = createBeveledKonohaBlockMesh(0.14, 0.14, 0.42, IRON_DARK_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.03,
      noEdges: true,
    });
    bracket.position.set(tx, 2.45, tz);
    timberGroup.add(bracket);

    const sconceRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.11, 0.025, 8, 16),
      IRON_DARK_MAT,
      p,
      { noEdges: true },
    );
    sconceRing.rotation.x = Math.PI * 0.5;
    sconceRing.position.set(tx, 2.46, tz + 0.14);
    timberGroup.add(sconceRing);

    const torchStick = createBeveledKonohaDrumMesh(0.08, 0.055, 0.65, TIMBER_DARK_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    torchStick.position.set(tx, 2.75, tz + 0.14);
    timberGroup.add(torchStick);

    const torchBasket = createBeveledKonohaDrumMesh(0.11, 0.07, 0.14, IRON_DARK_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    torchBasket.position.set(tx, 3.06, tz + 0.14);
    timberGroup.add(torchBasket);

    const flame = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, -0.18),
          new THREE.Vector2(0.11, -0.12),
          new THREE.Vector2(0.16, -0.02),
          new THREE.Vector2(0.09, 0.09),
          new THREE.Vector2(0, 0.18),
        ],
        12,
      ),
      TORCH_AMBER_GLOW,
      p,
      {
        noEdges: true,
        name: 'Cave_Wall_Torch_Flame',
      },
    );
    flame.scale.set(0.95, 1.45, 0.95);
    flame.position.set(tx, 3.28, tz + 0.14);
    timberGroup.add(flame);
    torches.push(flame);
  }

  // Sculpted 4-Legged Timber Trestle Raid Strategy Table (replaces solid table block!)
  for (const lx of [-1.05, 1.05]) {
    for (const lz of [-0.52, 0.52]) {
      const leg = createBeveledKonohaBlockMesh(0.14, 0.86, 0.14, TIMBER_DARK_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(0.2 + lx, 0.86, 1.15 + lz);
      timberGroup.add(leg);
    }
    const endCross = createBeveledKonohaBlockMesh(0.12, 0.11, 1.12, TIMBER_DARK_MAT, p, {
      bevel: 0.015,
      noEdges: true,
    });
    endCross.position.set(0.2 + lx, 0.68, 1.15);
    timberGroup.add(endCross);
  }
  const trestleBar = createBeveledKonohaBlockMesh(2.2, 0.11, 0.14, TIMBER_DARK_MAT, p, {
    bevel: 0.015,
    noEdges: true,
  });
  trestleBar.position.set(0.2, 0.68, 1.15);
  timberGroup.add(trestleBar);

  const raidTableTop = createBeveledKonohaBlockMesh(2.74, 0.14, 1.54, DOJO_PLANK_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
    name: 'Bandit_Raid_Map_Table',
  });
  raidTableTop.position.set(0.2, 1.32, 1.15);
  timberGroup.add(raidTableTop);

  const raidMap = createBeveledKonohaBlockMesh(1.85, 0.045, 1.05, PLASTER_WARM_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.03,
    noEdges: true,
  });
  raidMap.position.set(0.2, 1.41, 1.15);
  timberGroup.add(raidMap);

  // Brass tabletop oil lantern on raid map table
  const tableLamp = createBeveledKonohaDrumMesh(0.14, 0.16, 0.34, TORCH_AMBER_GLOW, p, {
    radialSegments: 12,
    noEdges: true,
  });
  tableLamp.position.set(1.22, 1.56, 0.72);
  timberGroup.add(tableLamp);

  // Sculpted Arched-Lid Banded Loot Chest (replaces boxy red block!)
  const chestGroup = new THREE.Group();
  chestGroup.name = 'Cave_Loot_Chest';
  chestGroup.position.set(3.45, 0.44, -0.35);
  chestGroup.rotation.y = -0.38;

  const chestBody = createBeveledKonohaBlockMesh(1.38, 0.68, 0.92, CRIMSON_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  chestBody.position.y = 0.34;
  chestGroup.add(chestBody);

  const chestLid = createBeveledKonohaDrumMesh(0.46, 0.46, 1.38, CRIMSON_MAT, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  chestLid.rotation.z = Math.PI * 0.5;
  chestLid.scale.set(0.62, 1, 1);
  chestLid.position.y = 0.68;
  chestGroup.add(chestLid);

  for (const sx of [-0.52, 0, 0.52]) {
    const strap = createBeveledKonohaBlockMesh(0.11, 0.72, 0.96, BRASS_MAT, p, {
      bevel: 0.015,
      noEdges: true,
    });
    strap.position.set(sx, 0.36, 0);
    chestGroup.add(strap);

    const lidStrap = createBeveledKonohaDrumMesh(0.48, 0.48, 0.11, BRASS_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    lidStrap.rotation.z = Math.PI * 0.5;
    lidStrap.scale.set(0.64, 1, 1);
    lidStrap.position.set(sx, 0.68, 0);
    chestGroup.add(lidStrap);
  }

  const chestLock = createBeveledKonohaBlockMesh(0.22, 0.24, 0.06, BRASS_MAT, p, {
    bevel: 0.014,
    cornerRadius: 0.03,
    noEdges: true,
  });
  chestLock.position.set(0, 0.54, 0.47);
  chestGroup.add(chestLock);

  timberGroup.add(chestGroup);

  // Framed braced contraband crates
  for (const [cx, cy, cz, cs] of [
    [3.55, 0.96, 2.25, 1.05],
    [3.65, 1.88, 2.18, 0.78],
    [-2.65, 0.95, 2.85, 1.02],
  ] as const) {
    const crate = buildFramedCrate(palettes, cs);
    crate.position.set(cx, cy, cz);
    crate.rotation.y = cx * 0.2;
    timberGroup.add(crate);
  }

  const caveBoulder = buildAAARock({
    rx: 0.85,
    ry: 0.62,
    rz: 0.75,
    style: 'sandstone',
    withMossCap: false,
    seed: 825,
  });
  caveBoulder.position.set(-2.95, 0.42, -1.65);
  timberGroup.add(caveBoulder);

  const pebbles = buildAAAPebbleCluster({ spread: 1.25, count: 7, style: 'sandstone', seed: 829 });
  pebbles.position.set(1.65, 0.44, 3.25);
  timberGroup.add(pebbles);

  addExplode(explodeLayers, timberGroup, 1.2);
  root.add(timberGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      for (let i = 0; i < torches.length; i++) {
        torches[i].scale.y = 1 + Math.sin(t * 7.5 + i * 2.1) * 0.16;
      }
    },
  ];

  return { root, explodeLayers, animatedGates: [], animatedBeacons: torches, animatedHooks };
}

/* ============================================================================
 * 3. ANCIENT RUINS & SHINOBI CRYPT VAULT (2x2 · H 5.45m)
 * ========================================================================== */
function buildInteriorAncientCryptVault(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_09_Ancient_Ruins_Crypt_Vault';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped chamfered temple stone floor slab
  const lowerSlab = createBeveledKonohaBlockMesh(11.34, 0.22, 11.34, p.stoneDark, p, {
    bevel: 0.055,
    cornerRadius: 0.3,
    subtleEdges: true,
  });
  lowerSlab.position.y = 0.11;
  root.add(lowerSlab);

  const slab = createBeveledKonohaBlockMesh(11.12, 0.24, 11.12, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  slab.position.y = 0.31;
  root.add(slab);

  const flagstones = createBeveledKonohaBlockMesh(10.6, 0.1, 10.6, MOSS_FLAGSTONE_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  flagstones.position.y = 0.45;
  root.add(flagstones);

  // Rear & Left weathered ruined temple walls with stepped cornice coping stones & dado plinths
  const rearWall = createBeveledKonohaBlockMesh(10.6, 4.35, 0.46, RUIN_STONE_MAT, p, {
    bevel: 0.045,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  rearWall.position.set(0, 2.62, -5.22);
  root.add(rearWall);

  const rearCoping = createBeveledKonohaBlockMesh(10.94, 0.26, 0.72, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  rearCoping.position.set(0, 4.86, -5.2);
  root.add(rearCoping);

  const leftWall = createBeveledKonohaBlockMesh(0.46, 4.35, 10.6, RUIN_STONE_MAT, p, {
    bevel: 0.045,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  leftWall.position.set(-5.22, 2.62, 0);
  root.add(leftWall);

  const leftCoping = createBeveledKonohaBlockMesh(0.72, 0.26, 10.94, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  leftCoping.position.set(-5.2, 4.86, 0);
  root.add(leftCoping);

  for (const [vx, vz, vSeed] of [
    [-2.8, -4.88, 841],
    [2.6, -4.88, 843],
    [-4.88, 1.85, 845],
  ] as const) {
    const vine = buildAAAHangingVine({
      length: 2.35,
      species: 'konohaGreen',
      withSideTendril: true,
      seed: vSeed,
    });
    vine.position.set(vx, 4.75, vz);
    root.add(vine);
  }

  const vaultGroup = new THREE.Group();
  vaultGroup.name = 'Ancient_Crypt_Pillars_And_Relic_Altar';
  const beacons: THREE.Object3D[] = [];

  // LatheGeometry bronze fire-brazier bowls crowning the 4 ancient guardian pillars!
  const brazierPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.2, 0.08),
    new THREE.Vector2(0.42, 0.22),
    new THREE.Vector2(0.46, 0.28),
    new THREE.Vector2(0.38, 0.28),
    new THREE.Vector2(0.22, 0.12),
  ];
  const brazierGeo = new THREE.LatheGeometry(brazierPts, 16);

  for (const [px, pz] of [
    [-3.45, -3.45],
    [3.45, -3.45],
    [-3.45, 3.45],
    [3.45, 3.45],
  ] as const) {
    const plinth = createBeveledKonohaBlockMesh(1.2, 0.56, 1.2, p.stoneDark, p, {
      bevel: 0.055,
      cornerRadius: 0.16,
      subtleEdges: true,
    });
    plinth.position.set(px, 0.74, pz);
    vaultGroup.add(plinth);

    const collarBot = createBeveledKonohaDrumMesh(0.48, 0.56, 0.22, p.stoneDark, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    collarBot.position.set(px, 1.12, pz);
    vaultGroup.add(collarBot);

    const shaft = createBeveledKonohaDrumMesh(0.38, 0.44, 3.48, RUIN_STONE_MAT, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    shaft.position.set(px, 2.86, pz);
    vaultGroup.add(shaft);

    const runeStrip = createBeveledKonohaBlockMesh(0.16, 2.35, 0.84, EMERALD_SEAL_GLOW, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      noEdges: true,
    });
    runeStrip.position.set(px, 2.86, pz);
    vaultGroup.add(runeStrip);

    const capNeck = createBeveledKonohaDrumMesh(0.56, 0.42, 0.24, p.stoneDark, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    capNeck.position.set(px, 4.58, pz);
    vaultGroup.add(capNeck);

    const cap = createBeveledKonohaBlockMesh(1.22, 0.3, 1.22, p.stoneDark, p, {
      bevel: 0.05,
      cornerRadius: 0.16,
      subtleEdges: true,
    });
    cap.position.set(px, 4.82, pz);
    vaultGroup.add(cap);

    const brazierBowl = makeKonohaMesh(brazierGeo, IRON_DARK_MAT, p, { noEdges: true });
    brazierBowl.position.set(px, 4.96, pz);
    vaultGroup.add(brazierBowl);

    const flame = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, -0.22),
          new THREE.Vector2(0.14, -0.14),
          new THREE.Vector2(0.19, -0.03),
          new THREE.Vector2(0.11, 0.1),
          new THREE.Vector2(0, 0.22),
        ],
        12,
      ),
      TORCH_AMBER_GLOW,
      p,
      {
        noEdges: true,
      },
    );
    flame.position.set(px, 5.26, pz);
    vaultGroup.add(flame);
    beacons.push(flame);
  }

  // Central stepped circular Sealing Dais + glowing concentric rune rings + Sculpted Altar Sarcophagus!
  const dais1 = createBeveledKonohaDrumMesh(2.65, 2.88, 0.38, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
    name: 'Crypt_Sealing_Dais',
  });
  dais1.position.set(0, 0.66, 0);
  vaultGroup.add(dais1);

  const dais2 = createBeveledKonohaDrumMesh(1.85, 2.08, 0.34, RUIN_STONE_MAT, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  dais2.position.set(0, 1.02, 0);
  vaultGroup.add(dais2);

  for (const ringR of [2.42, 1.68]) {
    const sealRing = makeKonohaMesh(
      new THREE.TorusGeometry(ringR, 0.06, 10, 36),
      SPECIMEN_CYAN_GLOW,
      p,
      { noEdges: true },
    );
    sealRing.rotation.x = Math.PI * 0.5;
    sealRing.position.set(0, ringR > 2 ? 0.88 : 1.22, 0);
    vaultGroup.add(sealRing);
  }

  // Stepped carved stone altar sarcophagus with corner pilasters & overhanging capstone lid
  const altarBase = createBeveledKonohaBlockMesh(1.62, 0.22, 2.32, p.stoneDark, p, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  altarBase.position.set(0, 1.28, 0);
  vaultGroup.add(altarBase);

  const altar = createBeveledKonohaBlockMesh(1.42, 0.72, 2.08, RUIN_STONE_MAT, p, {
    bevel: 0.04,
    cornerRadius: 0.12,
    subtleEdges: true,
    name: 'Ancient_Relic_Altar',
  });
  altar.position.set(0, 1.66, 0);
  vaultGroup.add(altar);

  const altarLid = createBeveledKonohaBlockMesh(1.64, 0.18, 2.32, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.16,
    subtleEdges: true,
  });
  altarLid.position.set(0, 2.06, 0);
  vaultGroup.add(altarLid);

  for (const sx of [-0.66, 0.66]) {
    for (const sz of [-0.96, 0.96]) {
      const pilaster = createBeveledKonohaBlockMesh(0.18, 0.72, 0.18, p.stoneDark, p, {
        bevel: 0.02,
        cornerRadius: 0.04,
        noEdges: true,
      });
      pilaster.position.set(sx, 1.66, sz);
      vaultGroup.add(pilaster);
    }
  }

  const relicHalo = makeKonohaMesh(
    new THREE.TorusGeometry(0.68, 0.055, 12, 32),
    BRASS_MAT,
    p,
    { noEdges: true },
  );
  relicHalo.position.set(0, 2.8, 0);
  vaultGroup.add(relicHalo);

  const relicInnerHalo = makeKonohaMesh(
    new THREE.TorusGeometry(0.52, 0.036, 10, 28),
    EMERALD_SEAL_GLOW,
    p,
    { noEdges: true },
  );
  relicInnerHalo.rotation.y = Math.PI * 0.35;
  relicInnerHalo.position.set(0, 2.8, 0);
  vaultGroup.add(relicInnerHalo);

  const relicCrystal = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.42),
        new THREE.Vector2(0.26, -0.12),
        new THREE.Vector2(0.32, 0),
        new THREE.Vector2(0.26, 0.12),
        new THREE.Vector2(0, 0.42),
      ],
      6,
    ),
    SPECIMEN_CYAN_GLOW,
    p,
    {
      noEdges: true,
      name: 'Ancient_Vault_Relic',
    },
  );
  relicCrystal.position.set(0, 2.8, 0);
  vaultGroup.add(relicCrystal);
  beacons.push(relicCrystal);

  const rRock = buildAAARock({
    rx: 0.72,
    ry: 0.52,
    rz: 0.68,
    style: 'granite',
    withMossCap: true,
    seed: 851,
  });
  rRock.position.set(4.15, 0.44, -1.65);
  vaultGroup.add(rRock);

  addExplode(explodeLayers, vaultGroup, 1.2);
  root.add(vaultGroup);

  const animatedHooks: Array<(elapsedSec: number) => void> = [
    (t) => {
      relicCrystal.rotation.y = t * 1.2;
      relicCrystal.position.y = 2.8 + Math.sin(t * 2.4) * 0.08;
      relicHalo.rotation.z = -t * 0.7;
    },
  ];

  return { root, explodeLayers, animatedGates: [], animatedBeacons: beacons, animatedHooks };
}

/* ============================================================================
 * 4. SHINOBI TRAINING DOJO & SPARRING HALL (2x2 · H 5.18m)
 * ========================================================================== */
function buildInteriorTrainingDojo(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_10_Shinobi_Training_Dojo';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped chamfered dojo floor foundation + polished cypress sparring deck
  const lowerSlab = createBeveledKonohaBlockMesh(11.34, 0.2, 11.34, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.28,
    subtleEdges: true,
  });
  lowerSlab.position.y = 0.1;
  root.add(lowerSlab);

  const slab = createBeveledKonohaBlockMesh(11.16, 0.22, 11.16, p.stoneDark, p, {
    bevel: 0.04,
    cornerRadius: 0.22,
    subtleEdges: true,
  });
  slab.position.y = 0.27;
  root.add(slab);

  const dojoFloor = createBeveledKonohaBlockMesh(10.76, 0.1, 10.76, DOJO_PLANK_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.15,
    subtleEdges: true,
  });
  dojoFloor.position.y = 0.4;
  root.add(dojoFloor);

  // Rear & Left timber-framed plaster dojo walls with wainscot baseboard & chair rail
  const rearWall = createBeveledKonohaBlockMesh(10.8, 4.46, 0.28, PLASTER_WARM_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  rearWall.position.set(0, 2.65, -5.3);
  root.add(rearWall);

  const rearWainscot = createBeveledKonohaBlockMesh(10.7, 0.88, 0.34, TIMBER_DARK_MAT, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  rearWainscot.position.set(0, 0.84, -5.28);
  root.add(rearWainscot);

  const leftWall = createBeveledKonohaBlockMesh(0.28, 4.46, 10.8, PLASTER_WARM_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  leftWall.position.set(-5.3, 2.65, 0);
  root.add(leftWall);

  const leftWainscot = createBeveledKonohaBlockMesh(0.34, 0.88, 10.7, TIMBER_DARK_MAT, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  leftWainscot.position.set(-5.28, 0.84, 0);
  root.add(leftWainscot);

  // Timber frame posts with iron kanagu shoes & overhanging mitered crown beams
  for (const px of [-5.24, -1.75, 1.75, 5.24]) {
    const post = createBeveledKonohaBlockMesh(0.3, 4.65, 0.36, TIMBER_DARK_MAT, p, {
      bevel: 0.028,
      cornerRadius: 0.055,
      subtleEdges: true,
    });
    post.position.set(px, 2.74, -5.26);
    root.add(post);

    const shoe = createBeveledKonohaBlockMesh(0.35, 0.16, 0.4, IRON_DARK_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      noEdges: true,
    });
    shoe.position.set(px, 0.54, -5.26);
    root.add(shoe);
  }
  for (const pz of [-0.5, 3.2, 5.24]) {
    const lPost = createBeveledKonohaBlockMesh(0.36, 4.65, 0.3, TIMBER_DARK_MAT, p, {
      bevel: 0.028,
      cornerRadius: 0.055,
      subtleEdges: true,
    });
    lPost.position.set(-5.26, 2.74, pz);
    root.add(lPost);
  }
  const topBeamRear = createBeveledKonohaBlockMesh(11.3, 0.3, 0.54, TIMBER_DARK_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  topBeamRear.position.set(0, 5.02, -5.26);
  root.add(topBeamRear);

  const topBeamLeft = createBeveledKonohaBlockMesh(0.54, 0.3, 11.3, TIMBER_DARK_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  topBeamLeft.position.set(-5.26, 5.02, 0);
  root.add(topBeamLeft);

  // Left-wall sliding sunlit Shōji screens with FULL cedar frame rails & lattice muntins!
  for (const sz of [-2.4, 1.4]) {
    const shoji = createBeveledKonohaBlockMesh(0.1, 2.65, 3.1, SHOJI_GLOW_MAT, p, {
      bevel: 0.014,
      noEdges: true,
    });
    shoji.position.set(-5.15, 2.08, sz);
    root.add(shoji);

    // Top/bottom wooden track rails & muntin lattice grid
    for (const sy of [0.76, 3.42]) {
      const rail = createBeveledKonohaBlockMesh(0.18, 0.12, 3.24, TIMBER_DARK_MAT, p, {
        bevel: 0.016,
        cornerRadius: 0.03,
        subtleEdges: true,
      });
      rail.position.set(-5.12, sy, sz);
      root.add(rail);
    }
    for (let mz = -1; mz <= 1; mz++) {
      const vBar = createBeveledKonohaBlockMesh(0.14, 2.65, 0.055, TIMBER_DARK_MAT, p, {
        bevel: 0.008,
        noEdges: true,
      });
      vBar.position.set(-5.13, 2.08, sz + mz * 0.92);
      root.add(vBar);
    }
    for (let my = -1; my <= 1; my++) {
      const hBar = createBeveledKonohaBlockMesh(0.14, 0.055, 3.1, TIMBER_DARK_MAT, p, {
        bevel: 0.008,
        noEdges: true,
      });
      hBar.position.set(-5.13, 2.08 + my * 0.72, sz);
      root.add(hBar);
    }
  }

  // Painted central crimson sparring duel ring + inner concentric gold ring embedded on dojo floor
  const duelRing = makeKonohaMesh(
    new THREE.TorusGeometry(2.65, 0.075, 10, 42),
    CRIMSON_MAT,
    p,
    { noEdges: true, name: 'Dojo_Sparring_Duel_Ring' },
  );
  duelRing.rotation.x = Math.PI * 0.5;
  duelRing.position.set(0.35, 0.46, 0.65);
  root.add(duelRing);

  const innerDuelRing = makeKonohaMesh(
    new THREE.TorusGeometry(1.65, 0.045, 8, 36),
    BRASS_MAT,
    p,
    { noEdges: true, name: 'Dojo_Sparring_Inner_Gold_Ring' },
  );
  innerDuelRing.rotation.x = Math.PI * 0.5;
  innerDuelRing.position.set(0.35, 0.46, 0.65);
  root.add(innerDuelRing);

  const dojoProps = new THREE.Group();
  dojoProps.name = 'Dojo_Shrine_Racks_And_Training_Dummies';

  // Rear center stepped Kamidana shrine dais + hanging calligraphy scroll with roller rods & twin candle stands
  const shrineDais = createBeveledKonohaBlockMesh(3.35, 0.32, 1.32, TIMBER_DARK_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  shrineDais.position.set(0, 0.6, -4.55);
  dojoProps.add(shrineDais);

  const shrineStep = createBeveledKonohaBlockMesh(2.75, 0.14, 0.92, CRIMSON_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    noEdges: true,
  });
  shrineStep.position.set(0, 0.82, -4.58);
  dojoProps.add(shrineStep);

  for (const cx of [-1.05, 1.05]) {
    const candleBase = createBeveledKonohaDrumMesh(0.1, 0.14, 0.32, BRASS_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    candleBase.position.set(cx, 1.04, -4.52);
    dojoProps.add(candleBase);

    const flame = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, -0.08),
          new THREE.Vector2(0.048, -0.045),
          new THREE.Vector2(0.062, -0.01),
          new THREE.Vector2(0.032, 0.04),
          new THREE.Vector2(0, 0.08),
        ],
        10,
      ),
      TORCH_AMBER_GLOW,
      p,
      {
        noEdges: true,
      },
    );
    flame.position.set(cx, 1.28, -4.52);
    dojoProps.add(flame);
  }

  const scrollBanner = createBeveledKonohaBlockMesh(1.45, 2.55, 0.07, PLASTER_WARM_MAT, p, {
    bevel: 0.015,
    cornerRadius: 0.03,
    subtleEdges: true,
    name: 'Dojo_Calligraphy_Scroll',
  });
  scrollBanner.position.set(0, 2.95, -5.1);
  dojoProps.add(scrollBanner);

  for (const ry of [4.25, 1.66]) {
    const rod = createBeveledKonohaDrumMesh(0.055, 0.055, 1.78, CRIMSON_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    rod.rotation.z = Math.PI * 0.5;
    rod.position.set(0, ry, -5.08);
    dojoProps.add(rod);

    for (const sx of [-0.91, 0.91]) {
      const rodCap = createBeveledKonohaDrumMesh(0.068, 0.068, 0.07, BRASS_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      rodCap.rotation.z = Math.PI * 0.5;
      rodCap.position.set(sx, ry, -5.08);
      dojoProps.add(rodCap);
    }
  }

  const scrollEmblem = makeKonohaMesh(
    new THREE.TorusGeometry(0.36, 0.06, 10, 24),
    CRIMSON_MAT,
    p,
    { noEdges: true },
  );
  scrollEmblem.position.set(0, 3.05, -5.04);
  dojoProps.add(scrollEmblem);

  // Rear-left & rear-right Sculpted Wooden Dojo Weapon Racks with footed bases & tsuba-guarded bokken
  for (const rx of [-3.35, 3.35]) {
    const rackFoot = createBeveledKonohaBlockMesh(2.2, 0.12, 0.52, TIMBER_DARK_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    rackFoot.position.set(rx, 0.5, -4.65);
    dojoProps.add(rackFoot);

    for (const px of [-0.92, 0.92]) {
      const rackPost = createBeveledKonohaBlockMesh(0.14, 1.82, 0.28, TIMBER_DARK_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.04,
        subtleEdges: true,
      });
      rackPost.position.set(rx + px, 1.44, -4.65);
      dojoProps.add(rackPost);
    }
    for (let w = 0; w < 3; w++) {
      const bokken = createBeveledKonohaDrumMesh(0.042, 0.046, 2.38, DOJO_PLANK_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      bokken.rotation.z = Math.PI * 0.5;
      bokken.position.set(rx, 0.98 + w * 0.48, -4.55);
      dojoProps.add(bokken);

      const tsuba = createBeveledKonohaDrumMesh(0.095, 0.095, 0.032, IRON_DARK_MAT, p, {
        radialSegments: 12,
        noEdges: true,
      });
      tsuba.rotation.z = Math.PI * 0.5;
      tsuba.position.set(rx - 0.58, 0.98 + w * 0.48, -4.55);
      dojoProps.add(tsuba);
    }
  }

  // Wing-Chun Wooden Training Dummy with chamfered cross-base
  const wingBase = createBeveledKonohaDrumMesh(0.54, 0.62, 0.14, TIMBER_DARK_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  wingBase.position.set(4.15, 0.52, -1.65);
  dojoProps.add(wingBase);

  const wingPost = createBeveledKonohaDrumMesh(0.18, 0.22, 1.92, TIMBER_DARK_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
    name: 'Dojo_WingChun_Post',
  });
  wingPost.position.set(4.15, 1.48, -1.65);
  dojoProps.add(wingPost);

  for (const [ay, ang] of [
    [1.82, -0.35],
    [1.62, 0.35],
    [1.18, 0.0],
  ] as const) {
    const arm = createBeveledKonohaDrumMesh(0.055, 0.065, 0.78, DOJO_PLANK_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    arm.rotation.z = Math.PI * 0.5;
    arm.rotation.y = ang;
    arm.position.set(3.78, ay, -1.65);
    dojoProps.add(arm);
  }

  // Sculpted Straw Sparring Target Dummy with rope waist bindings & conical straw training hat!
  const dummyFoot = createBeveledKonohaDrumMesh(0.48, 0.54, 0.12, TIMBER_DARK_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  dummyFoot.position.set(4.15, 0.51, 2.15);
  dojoProps.add(dummyFoot);

  const dummyStand = createBeveledKonohaDrumMesh(0.12, 0.16, 1.78, TIMBER_DARK_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
    name: 'Dojo_Straw_Target_Dummy',
  });
  dummyStand.position.set(4.15, 1.38, 2.15);
  dojoProps.add(dummyStand);

  const strawTorso = createBeveledKonohaDrumMesh(0.32, 0.36, 1.08, STRAW_MAT, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  strawTorso.position.set(4.15, 1.48, 2.15);
  dojoProps.add(strawTorso);

  for (const ry of [1.18, 1.52, 1.84]) {
    const ropeBand = makeKonohaMesh(
      new THREE.TorusGeometry(0.34, 0.032, 10, 22),
      CRIMSON_MAT,
      p,
      { noEdges: true },
    );
    ropeBand.rotation.x = Math.PI * 0.5;
    ropeBand.position.set(4.15, ry, 2.15);
    dojoProps.add(ropeBand);
  }

  const strawHead = makeKonohaMesh(new THREE.SphereGeometry(0.23, 16, 12), STRAW_MAT, p, {
    noEdges: true,
  });
  strawHead.position.set(4.15, 2.22, 2.15);
  dojoProps.add(strawHead);

  // Sculpted LatheGeometry curved kasa straw hat + crimson bullseye target ring on torso
  const kasaPts = [
    new THREE.Vector2(0.44, 0.0),
    new THREE.Vector2(0.34, 0.09),
    new THREE.Vector2(0.18, 0.18),
    new THREE.Vector2(0.05, 0.23),
    new THREE.Vector2(0.0, 0.25),
  ];
  const strawHat = makeKonohaMesh(new THREE.LatheGeometry(kasaPts, 18), TIMBER_DARK_MAT, p, {
    noEdges: true,
  });
  strawHat.position.set(4.15, 2.35, 2.15);
  dojoProps.add(strawHat);

  const bullseye = createBeveledKonohaDrumMesh(0.15, 0.15, 0.04, CRIMSON_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  bullseye.rotation.z = Math.PI * 0.5;
  bullseye.position.set(3.81, 1.52, 2.15);
  dojoProps.add(bullseye);

  addExplode(explodeLayers, dojoProps, 1.2);
  root.add(dojoProps);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/* ============================================================================
 * 5. MODULAR INTERIOR WALL, TATAMI & SHOJI ROOM KIT (2x1 · H 4.2m)
 * ========================================================================== */
function buildInteriorModularRoomKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_11_Modular_Wall_Tatami_And_Shoji_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped chamfered showcase plinth
  const lowerSlab = createBeveledKonohaBlockMesh(11.34, 0.18, 5.56, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.26,
    subtleEdges: true,
  });
  lowerSlab.position.y = 0.09;
  root.add(lowerSlab);

  const baseSlab = createBeveledKonohaBlockMesh(11.16, 0.2, 5.38, p.stoneDark, p, {
    bevel: 0.04,
    cornerRadius: 0.22,
    subtleEdges: true,
  });
  baseSlab.position.y = 0.25;
  root.add(baseSlab);

  const modules = new THREE.Group();
  modules.name = 'Modular_Interior_Architectural_Blocks';

  // Module 1 (Left): Snap-ready Tatami Floor Tile Cluster with beveled brocade seams
  const tatamiCluster = new THREE.Group();
  tatamiCluster.name = 'Module_Tatami_Floor_Tile';
  tatamiCluster.position.set(-3.65, 0.36, 0.65);
  for (const tx of [-0.88, 0.88]) {
    for (const tz of [-0.88, 0.88]) {
      const border = createBeveledKonohaBlockMesh(1.68, 0.09, 1.68, TATAMI_BORDER_MAT, p, {
        bevel: 0.015,
        cornerRadius: 0.05,
        subtleEdges: true,
      });
      border.position.set(tx, 0.045, tz);
      tatamiCluster.add(border);

      const woven = createBeveledKonohaBlockMesh(1.52, 0.11, 1.52, TATAMI_GOLD_MAT, p, {
        bevel: 0.014,
        cornerRadius: 0.04,
        noEdges: true,
      });
      woven.position.set(tx, 0.055, tz);
      tatamiCluster.add(woven);
    }
  }
  modules.add(tatamiCluster);

  // Module 2 (Rear-Left): Half-Timbered Plaster Wall Segment with chair-rail, kanagu brackets & crown cap
  const wallMod = new THREE.Group();
  wallMod.name = 'Module_Plaster_Wall_Panel';
  wallMod.position.set(-3.45, 0.34, -1.85);
  const wBody = createBeveledKonohaBlockMesh(3.2, 3.55, 0.28, PLASTER_WARM_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  wBody.position.y = 1.78;
  wallMod.add(wBody);

  const wBase = createBeveledKonohaBlockMesh(3.28, 0.86, 0.34, TIMBER_DARK_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  wBase.position.y = 0.44;
  wallMod.add(wBase);

  const wChairRail = createBeveledKonohaBlockMesh(3.36, 0.09, 0.42, TIMBER_DARK_MAT, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  wChairRail.position.y = 0.9;
  wallMod.add(wChairRail);

  for (const px of [-1.58, 1.58]) {
    const pCol = createBeveledKonohaBlockMesh(0.26, 3.7, 0.38, TIMBER_DARK_MAT, p, {
      bevel: 0.026,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    pCol.position.set(px, 1.86, 0);
    wallMod.add(pCol);

    const shoe = createBeveledKonohaBlockMesh(0.3, 0.16, 0.42, IRON_DARK_MAT, p, {
      bevel: 0.014,
      cornerRadius: 0.035,
      noEdges: true,
    });
    shoe.position.set(px, 0.16, 0);
    wallMod.add(shoe);
  }
  const wCap = createBeveledKonohaBlockMesh(3.54, 0.24, 0.5, TIMBER_DARK_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  wCap.position.y = 3.72;
  wallMod.add(wCap);
  modules.add(wallMod);

  // Module 3 (Rear-Center): Sliding Shōji Lattice Screen Divider Wall
  const shojiMod = new THREE.Group();
  shojiMod.name = 'Module_Sliding_Shoji_Divider';
  shojiMod.position.set(0.35, 0.34, -1.85);

  const trackTop = createBeveledKonohaBlockMesh(3.52, 0.24, 0.44, TIMBER_DARK_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  trackTop.position.y = 3.72;
  shojiMod.add(trackTop);

  const trackBot = createBeveledKonohaBlockMesh(3.48, 0.16, 0.38, TIMBER_DARK_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  trackBot.position.y = 0.08;
  shojiMod.add(trackBot);

  for (const sx of [-0.78, 0.78]) {
    const panel = createBeveledKonohaBlockMesh(1.48, 3.45, 0.08, SHOJI_GLOW_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    panel.position.set(sx, 1.88, sx > 0 ? 0.05 : -0.05);
    shojiMod.add(panel);

    for (let j = -2; j <= 2; j++) {
      const bar = createBeveledKonohaBlockMesh(1.48, 0.05, 0.12, TIMBER_DARK_MAT, p, {
        bevel: 0.006,
        noEdges: true,
      });
      bar.position.set(sx, 1.88 + j * 0.62, sx > 0 ? 0.05 : -0.05);
      shojiMod.add(bar);
    }
    for (const vx of [-0.72, 0, 0.72]) {
      const stile = createBeveledKonohaBlockMesh(0.075, 3.45, 0.12, TIMBER_DARK_MAT, p, {
        bevel: 0.008,
        noEdges: true,
      });
      stile.position.set(sx + vx, 1.88, sx > 0 ? 0.05 : -0.05);
      shojiMod.add(stile);
    }
  }
  modules.add(shojiMod);

  // Module 4 (Right): Enterable Timber Doorway Arch & Noren Header Wall
  const doorMod = new THREE.Group();
  doorMod.name = 'Module_Interior_Doorway_Arch';
  doorMod.position.set(3.85, 0.34, -0.35);
  doorMod.rotation.y = -0.35;

  for (const dx of [-1.22, 1.22]) {
    const jamb = createBeveledKonohaBlockMesh(0.46, 3.62, 0.36, TIMBER_DARK_MAT, p, {
      bevel: 0.028,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    jamb.position.set(dx, 1.82, 0);
    doorMod.add(jamb);

    const foot = createBeveledKonohaBlockMesh(0.52, 0.18, 0.42, IRON_DARK_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.04,
      noEdges: true,
    });
    foot.position.set(dx, 0.12, 0);
    doorMod.add(foot);
  }
  const lintel = createBeveledKonohaBlockMesh(2.96, 0.82, 0.36, PLASTER_WARM_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  lintel.position.y = 3.26;
  doorMod.add(lintel);

  const transomBeam = createBeveledKonohaBlockMesh(3.22, 0.24, 0.5, TIMBER_DARK_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  transomBeam.position.y = 3.74;
  doorMod.add(transomBeam);

  const norenRod = createBeveledKonohaDrumMesh(0.036, 0.036, 2.14, BRASS_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  norenRod.rotation.z = Math.PI * 0.5;
  norenRod.position.set(0, 2.86, 0.12);
  doorMod.add(norenRod);

  for (let n = 0; n < 3; n++) {
    const flap = createBeveledKonohaBlockMesh(0.62, 0.72, 0.05, CRIMSON_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.03,
      noEdges: true,
    });
    flap.position.set(-0.68 + n * 0.68, 2.52, 0.12);
    doorMod.add(flap);
  }
  modules.add(doorMod);

  const woodTile = createBeveledKonohaBlockMesh(3.15, 0.12, 2.25, DOJO_PLANK_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.1,
    subtleEdges: true,
    name: 'Module_Cypress_Floor_Tile',
  });
  woodTile.position.set(0.45, 0.4, 0.85);
  modules.add(woodTile);

  addExplode(explodeLayers, modules, 1.0);
  root.add(modules);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/* ============================================================================
 * 6. MODULAR DESKS, SCROLL SHELVES & INTERIOR FURNISHINGS (2x1 · H 3.45m)
 * ========================================================================== */
function buildInteriorModularFurniturePack(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_12_Modular_Desks_Scroll_Shelves_And_Furnishings';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped chamfered showcase deck
  const lowerDeck = createBeveledKonohaBlockMesh(11.34, 0.18, 5.56, TIMBER_DARK_MAT, p, {
    bevel: 0.045,
    cornerRadius: 0.26,
    subtleEdges: true,
  });
  lowerDeck.position.y = 0.09;
  root.add(lowerDeck);

  const deck = createBeveledKonohaBlockMesh(11.16, 0.2, 5.38, DOJO_PLANK_MAT, p, {
    bevel: 0.04,
    cornerRadius: 0.22,
    subtleEdges: true,
  });
  deck.position.y = 0.25;
  root.add(deck);

  const pack = new THREE.Group();
  pack.name = 'Modular_Interior_Furniture_Collection';

  // 1. Crown-molded Archival Scroll Shelf with turned brass scroll knobs (Left Rear)
  const shelf = new THREE.Group();
  shelf.name = 'Prop_Tall_Scroll_Shelf';
  shelf.position.set(-3.85, 0.35, -1.25);

  const sPlinth = createBeveledKonohaBlockMesh(2.26, 0.16, 0.78, TIMBER_DARK_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  sPlinth.position.set(0, 0.08, 0);
  shelf.add(sPlinth);

  const sBack = createBeveledKonohaBlockMesh(2.16, 2.94, 0.09, TIMBER_DARK_MAT, p, {
    bevel: 0.015,
    subtleEdges: true,
  });
  sBack.position.set(0, 1.56, -0.34);
  shelf.add(sBack);

  for (const sx of [-1.04, 1.04]) {
    const sSide = createBeveledKonohaBlockMesh(0.12, 2.94, 0.72, TIMBER_DARK_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.035,
      subtleEdges: true,
    });
    sSide.position.set(sx, 1.56, 0);
    shelf.add(sSide);
  }
  const sCrown = createBeveledKonohaBlockMesh(2.38, 0.15, 0.86, TIMBER_DARK_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  sCrown.position.set(0, 3.04, 0.02);
  shelf.add(sCrown);

  const sMats = [CRIMSON_MAT, TATAMI_BORDER_MAT, BRASS_MAT, IRON_DARK_MAT];
  for (let tier = 0; tier < 4; tier++) {
    const ty = 0.22 + tier * 0.7;
    const board = createBeveledKonohaBlockMesh(2.14, 0.09, 0.72, TIMBER_DARK_MAT, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    board.position.set(0, ty, 0);
    shelf.add(board);

    for (let k = 0; k < 5; k++) {
      const sc = createBeveledKonohaDrumMesh(
        0.09,
        0.09,
        0.56,
        sMats[(tier + k) % sMats.length],
        p,
        { radialSegments: 12, noEdges: true },
      );
      sc.rotation.x = Math.PI * 0.5;
      sc.position.set(-0.76 + k * 0.38, ty + 0.14, 0.04);
      shelf.add(sc);

      const knob = createBeveledKonohaDrumMesh(0.04, 0.045, 0.06, BRASS_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      knob.rotation.x = Math.PI * 0.5;
      knob.position.set(-0.76 + k * 0.38, ty + 0.14, 0.34);
      shelf.add(knob);
    }
  }
  pack.add(shelf);

  // 2. Sculpted Kneehole Shinobi Scholar Writing Desk + Open 4-Legged Chair (Center Left)
  const deskDrawer = createBeveledKonohaBlockMesh(0.72, 0.86, 1.04, TIMBER_DARK_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
    name: 'Prop_Shinobi_Writing_Desk',
  });
  deskDrawer.position.set(-0.18, 0.78, -0.85);
  pack.add(deskDrawer);

  for (const dy of [0.62, 0.94]) {
    const dPull = createBeveledKonohaBlockMesh(0.24, 0.045, 0.05, BRASS_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    dPull.position.set(-0.18, dy, -0.32);
    pack.add(dPull);
  }

  for (const lz of [-1.28, -0.42]) {
    const leg = createBeveledKonohaBlockMesh(0.12, 0.86, 0.12, TIMBER_DARK_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    leg.position.set(-1.82, 0.78, lz);
    pack.add(leg);
  }
  const deskTop = createBeveledKonohaBlockMesh(2.38, 0.12, 1.28, DOJO_PLANK_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.11,
    subtleEdges: true,
  });
  deskTop.position.set(-0.85, 1.28, -0.85);
  pack.add(deskTop);

  const deskScroll = createBeveledKonohaBlockMesh(0.95, 0.04, 0.54, PLASTER_WARM_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.02,
    noEdges: true,
  });
  deskScroll.position.set(-0.98, 1.36, -0.85);
  pack.add(deskScroll);

  // Sculpted 4-legged slatted wooden desk chair
  const chairGroup = new THREE.Group();
  chairGroup.name = 'Prop_Desk_Chair';
  chairGroup.position.set(-1.05, 0.35, 0.35);
  chairGroup.rotation.y = Math.PI;
  for (const lx of [-0.26, 0.26]) {
    for (const lz of [-0.26, 0.26]) {
      const h = lz < 0 ? 0.94 : 0.45;
      const cLeg = createBeveledKonohaBlockMesh(0.07, h, 0.07, TIMBER_DARK_MAT, p, {
        bevel: 0.014,
        cornerRadius: 0.02,
        subtleEdges: true,
      });
      cLeg.position.set(lx, h * 0.5, lz);
      chairGroup.add(cLeg);
    }
  }
  const cSeat = createBeveledKonohaBlockMesh(0.66, 0.09, 0.62, DOJO_PLANK_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  cSeat.position.set(0, 0.47, 0);
  chairGroup.add(cSeat);

  for (const ry of [0.7, 0.9]) {
    const slat = createBeveledKonohaBlockMesh(0.58, 0.095, 0.06, DOJO_PLANK_MAT, p, {
      bevel: 0.014,
      cornerRadius: 0.02,
      subtleEdges: true,
    });
    slat.position.set(0, ry, -0.26);
    chairGroup.add(slat);
  }
  pack.add(chairGroup);

  // 3. Sculpted 4-Legged Chabudai Tea Table + 4 Pillowed Tufted Zabuton Cushions (Center Right)
  for (const lx of [-0.74, 0.74]) {
    for (const lz of [-0.46, 0.46]) {
      const leg = createBeveledKonohaBlockMesh(0.11, 0.44, 0.11, TIMBER_DARK_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(1.95 + lx, 0.57, 0.45 + lz);
      pack.add(leg);
    }
  }
  const chabudaiTop = createBeveledKonohaBlockMesh(1.92, 0.11, 1.32, TIMBER_DARK_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.14,
    subtleEdges: true,
    name: 'Prop_Chabudai_Tea_Table',
  });
  chabudaiTop.position.set(1.95, 0.84, 0.45);
  pack.add(chabudaiTop);

  const teapot = makeKonohaMesh(new THREE.SphereGeometry(0.18, 16, 12), IRON_DARK_MAT, p, {
    noEdges: true,
  });
  teapot.scale.set(1, 0.78, 1);
  teapot.position.set(1.95, 1.02, 0.45);
  pack.add(teapot);

  for (const [zx, zz] of [
    [1.35, -0.55],
    [2.55, -0.55],
    [1.35, 1.45],
    [2.55, 1.45],
  ] as const) {
    const cushion = createBeveledKonohaBlockMesh(0.7, 0.16, 0.7, CRIMSON_MAT, p, {
      bevel: 0.055,
      cornerRadius: 0.16,
      noEdges: true,
    });
    cushion.position.set(zx, 0.42, zz);
    pack.add(cushion);

    const tuft = makeKonohaMesh(new THREE.SphereGeometry(0.045, 8, 8), BRASS_MAT, p, {
      noEdges: true,
    });
    tuft.scale.set(1, 0.5, 1);
    tuft.position.set(zx, 0.5, zz);
    pack.add(tuft);
  }

  // 4. Timber-Framed Gold Folding Byōbu Room Divider Screen + 4-Post Lattice Andon Lantern (Far Right)
  for (let s = 0; s < 3; s++) {
    const bx = 3.45 + s * 0.72;
    const bz = -1.25 + (s % 2) * 0.24;
    const ry = s % 2 === 0 ? 0.28 : -0.28;

    const frame = createBeveledKonohaBlockMesh(0.84, 2.28, 0.08, TIMBER_DARK_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.035,
      subtleEdges: true,
      name: `Prop_Byobu_Screen_${s + 1}`,
    });
    frame.position.set(bx, 1.49, bz);
    frame.rotation.y = ry;
    pack.add(frame);

    const goldLeaf = createBeveledKonohaBlockMesh(0.68, 2.04, 0.095, BRASS_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.025,
      noEdges: true,
    });
    goldLeaf.position.set(bx, 1.49, bz);
    goldLeaf.rotation.y = ry;
    pack.add(goldLeaf);
  }

  // Sculpted 4-Post Lattice Andon Floor Lantern with hipped pagoda cap
  const lPlinth = createBeveledKonohaBlockMesh(0.56, 0.14, 0.56, TIMBER_DARK_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
    name: 'Prop_Andon_Floor_Lantern',
  });
  lPlinth.position.set(4.15, 0.42, 1.25);
  pack.add(lPlinth);

  const lBase = createBeveledKonohaBlockMesh(0.42, 0.24, 0.42, TIMBER_DARK_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  lBase.position.set(4.15, 0.6, 1.25);
  pack.add(lBase);

  const lanternGlow = createBeveledKonohaBlockMesh(0.32, 0.94, 0.32, TORCH_AMBER_GLOW, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    noEdges: true,
  });
  lanternGlow.position.set(4.15, 1.2, 1.25);
  pack.add(lanternGlow);

  for (const sx of [-0.18, 0.18]) {
    for (const sz of [-0.18, 0.18]) {
      const stile = createBeveledKonohaBlockMesh(0.055, 0.98, 0.055, TIMBER_DARK_MAT, p, {
        bevel: 0.01,
        noEdges: true,
      });
      stile.position.set(4.15 + sx, 1.2, 1.25 + sz);
      pack.add(stile);
    }
  }
  const lanternEave = createBeveledKonohaBlockMesh(0.58, 0.09, 0.58, TIMBER_DARK_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  lanternEave.position.set(4.15, 1.72, 1.25);
  pack.add(lanternEave);

  const lanternCrownLower = createBeveledKonohaBlockMesh(0.42, 0.1, 0.42, TIMBER_DARK_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  lanternCrownLower.position.set(4.15, 1.81, 1.25);
  pack.add(lanternCrownLower);

  const lanternCrownUpper = createBeveledKonohaBlockMesh(0.26, 0.08, 0.26, CRIMSON_MAT, p, {
    bevel: 0.018,
    cornerRadius: 0.04,
    noEdges: true,
  });
  lanternCrownUpper.position.set(4.15, 1.89, 1.25);
  pack.add(lanternCrownUpper);

  const lanternFinial = makeKonohaMesh(new THREE.SphereGeometry(0.05, 10, 8), BRASS_MAT, p, {
    noEdges: true,
  });
  lanternFinial.position.set(4.15, 1.95, 1.25);
  pack.add(lanternFinial);

  addExplode(explodeLayers, pack, 1.0);
  root.add(pack);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [lanternGlow] };
}

export function buildShinobiDungeonInteriorPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'interiorUndergroundLab':
      return buildInteriorUndergroundLab(palettes);
    case 'interiorRogueCaveTunnel':
      return buildInteriorRogueCaveTunnel(palettes);
    case 'interiorAncientCryptVault':
      return buildInteriorAncientCryptVault(palettes);
    case 'interiorTrainingDojo':
      return buildInteriorTrainingDojo(palettes);
    case 'interiorModularRoomKit':
      return buildInteriorModularRoomKit(palettes);
    case 'interiorModularFurniturePack':
      return buildInteriorModularFurniturePack(palettes);
    default:
      return null;
  }
}
