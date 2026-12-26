import * as THREE from 'three';
import { AmeMaterialPalette } from './ameMaterials';
import {
  createAmeCatwalkBalcony,
  createAmeCondenserDome,
  createAmeCorrugatedAwning,
  createAmeExhaustFanUnit,
  createAmeIndustrialColumn,
  createAmeIndustrialPipeRun,
  createAmeKanjiPlaque,
  createAmeLightningSpire,
  createAmePitchedRoofCap,
  createAmePipeBundle,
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
 * AAA Corner Craft: Sculpted chamfered corner armor pilasters with stepped footing shoes,
 * bolted mid-height flange collars, and top capital blocks along all 4 corners of a shaft.
 */
function addChamferedCornerButtresses(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  width: number,
  depth: number,
  bottomY: number,
  height: number,
  opts: {
    size?: number;
    collarCount?: number;
    mat?: THREE.Material;
    centerX?: number;
    centerZ?: number;
  } = {},
): void {
  const s = opts.size ?? 0.44;
  const mat = opts.mat ?? palette.slateDark;
  const cx = opts.centerX ?? 0;
  const cz = opts.centerZ ?? 0;
  const collarCount = opts.collarCount ?? 3;
  const cy = bottomY + height * 0.5;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * (width * 0.5 - s * 0.14);
      const pz = cz + sz * (depth * 0.5 - s * 0.14);

      const pilaster = createBeveledAmeBlockMesh(s, height, s, mat, palette, {
        cornerRadius: s * 0.18,
        bevelSize: Math.min(0.04, s * 0.1),
      });
      pilaster.position.set(px, cy, pz);
      parent.add(pilaster);

      // Stepped footing shoe anchoring pilaster cleanly into base
      const shoeH = Math.min(0.75, height * 0.1);
      const shoe = createBeveledAmeBlockMesh(s + 0.16, shoeH, s + 0.16, palette.rivetedSteel, palette, {
        cornerRadius: 0.04,
        bevelSize: 0.02,
        noEdges: true,
      });
      shoe.position.set(px, bottomY + shoeH * 0.5, pz);
      parent.add(shoe);

      // Bolted flange collars breaking vertical edge monotony
      for (let c = 1; c <= collarCount; c++) {
        const fy = bottomY + (height * c) / (collarCount + 1);
        const collar = createBeveledAmeBlockMesh(s + 0.12, 0.18, s + 0.12, palette.steelTrim, palette, {
          cornerRadius: 0.03,
          bevelSize: 0.015,
          noEdges: true,
        });
        collar.position.set(px, fy, pz);
        parent.add(collar);
      }
    }
  }
}

/**
 * AAA Overhanging Brutalist Cornice: Stepped drip-edge shadow channel, beveled overhang slab,
 * parapet coping frame, and angled underside steel knee-brace corbels on all 4 faces.
 */
function addCorbelledEaveCornice(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  shaftW: number,
  shaftD: number,
  yBottom: number,
  overhang = 0.95,
  opts: { slabH?: number; bracesPerFace?: number; centerX?: number; centerZ?: number } = {},
): void {
  const slabH = opts.slabH ?? 1.05;
  const bracesPerFace = opts.bracesPerFace ?? 2;
  const cx = opts.centerX ?? 0;
  const cz = opts.centerZ ?? 0;

  // Recessed shadow drip-groove under-collar
  const drip = createBeveledAmeBlockMesh(
    shaftW + overhang * 0.75,
    0.42,
    shaftD + overhang * 0.75,
    palette.slateDark,
    palette,
    { cornerRadius: 0.08, bevelSize: 0.04 },
  );
  drip.position.set(cx, yBottom + 0.2, cz);
  parent.add(drip);

  // Main cantilevered brutalist slab with crisp beveled edges (matches reference overhanging cornice)
  const slabW = shaftW + overhang * 2.15;
  const slabD = shaftD + overhang * 2.15;
  const slab = createBeveledAmeBlockMesh(slabW, slabH, slabD, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.055,
  });
  slab.position.set(cx, yBottom + 0.36 + slabH * 0.5, cz);
  parent.add(slab);

  // Crisp narrow dark coping lip & low stepped concrete parapet (keeps razor-clean slab profile)
  const coping = createBeveledAmeBlockMesh(
    slabW + 0.12,
    0.16,
    slabD + 0.12,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.05, bevelSize: 0.02 },
  );
  coping.position.set(cx, yBottom + 0.36 + slabH + 0.03, cz);
  parent.add(coping);

  const parapet = createBeveledAmeBlockMesh(
    slabW - 0.32,
    0.22,
    slabD - 0.32,
    palette.slateDark,
    palette,
    { cornerRadius: 0.06, bevelSize: 0.025 },
  );
  parapet.position.set(cx, yBottom + 0.36 + slabH + 0.18, cz);
  parent.add(parapet);

  // Angled underside steel corbel knee-braces supporting the heavy concrete overhang
  for (let face = 0; face < 4; face++) {
    const fg = new THREE.Group();
    fg.position.set(cx, yBottom, cz);
    fg.rotation.y = (face * Math.PI) / 2;
    const faceSpan = face % 2 === 0 ? shaftW : shaftD;
    const faceOut = (face % 2 === 0 ? shaftD : shaftW) * 0.5;
    for (let b = 0; b < bracesPerFace; b++) {
      const frac = bracesPerFace === 1 ? 0 : -0.32 + (0.64 * b) / (bracesPerFace - 1);
      const bx = frac * faceSpan;
      const brace = createBeveledAmeBlockMesh(0.28, 1.35, 0.34, palette.rivetedSteel, palette, {
        cornerRadius: 0.03,
        bevelSize: 0.015,
      });
      brace.position.set(bx, -0.18, faceOut + overhang * 0.36);
      brace.rotation.x = 0.58;
      fg.add(brace);

      const bracketPad = createBeveledAmeBlockMesh(0.42, 0.45, 0.24, palette.slateDark, palette, {
        noEdges: true,
      });
      bracketPad.position.set(bx, -0.7, faceOut + 0.04);
      fg.add(bracketPad);
    }
    parent.add(fg);
  }
}

/**
 * AAA Sculpted Pipe Clamp Strap with bolted steel end-bosses anchoring vertical pipe runs into concrete.
 */
function addBoltedPipeClampStrap(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  width: number,
  y: number,
  z: number,
): void {
  const strap = createBeveledAmeBlockMesh(width, 0.24, 0.44, palette.slateDark, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.015,
  });
  strap.position.set(0, y, z);
  parent.add(strap);

  for (const sx of [-1, 1]) {
    const boss = createBeveledAmeBlockMesh(0.26, 0.34, 0.52, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.01,
      noEdges: true,
    });
    boss.position.set(sx * (width * 0.47), y, z);
    parent.add(boss);
  }
}

/**
 * AAA Recessed Industrial Service Door / Wall Hatch with chamfered concrete frame & zinc rain hood.
 */
function addIndustrialServiceDoor(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  x: number,
  yBase: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);
  g.rotation.y = rotY;

  const frame = createBeveledAmeBlockMesh(1.95, 2.55, 0.38, palette.slateDark, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.025,
  });
  frame.position.y = 1.28;
  g.add(frame);

  const door = createBeveledAmeBlockMesh(1.42, 2.22, 0.24, palette.rivetedSteel, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.015,
  });
  door.position.set(0, 1.15, 0.14);
  g.add(door);

  const hood = createAmeCorrugatedAwning(palette, 2.25, 0.95, 0.22, palette.corrugatedZinc);
  hood.position.set(0, 2.58, 0.48);
  g.add(hood);

  parent.add(g);
}

/**
 * Recessed dark multi-mullion industrial window gallery wrapping all 4 faces of a concrete tower shaft,
 * matching the shadowed brutalist concrete upper stories of Pain-era Amegakure towers.
 */
function addAnimeGalleryBand(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  width: number,
  depth: number,
  yCenter: number,
  bandH: number,
  mullions = 5,
  opts: { centerX?: number; centerZ?: number } = {},
): void {
  const cx = opts.centerX ?? 0;
  const cz = opts.centerZ ?? 0;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);

  // Deep dark recessed glazing core
  const glassBand = createBeveledAmeBlockMesh(
    width + 0.08,
    bandH,
    depth + 0.08,
    palette.windowSlit,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.02, noEdges: true },
  );
  glassBand.position.y = yCenter;
  g.add(glassBand);

  // Heavy upper & lower beveled concrete spandrel drip-ledges casting shadow over the window band
  for (const sy of [-1, 1]) {
    const ledge = createBeveledAmeBlockMesh(
      width + 0.42,
      0.28,
      depth + 0.42,
      palette.slateDark,
      palette,
      { cornerRadius: 0.06, bevelSize: 0.03 },
    );
    ledge.position.y = yCenter + sy * (bandH * 0.5 + 0.11);
    g.add(ledge);
  }

  // Thick concrete corner piers & crisp vertical steel mullions along all 4 faces
  for (let i = 0; i <= mullions; i++) {
    const frac = -0.5 + i / mullions;
    const isCorner = i === 0 || i === mullions;
    const mw = isCorner ? 0.44 : 0.14;
    for (const sz of [-1, 1]) {
      const m = createBeveledAmeBlockMesh(mw, bandH + 0.08, 0.24, palette.slateConcrete, palette, {
        cornerRadius: 0.02,
        bevelSize: 0.01,
        noEdges: !isCorner,
      });
      m.position.set(frac * (width - 0.34), yCenter, sz * (depth * 0.5 + 0.04));
      g.add(m);
    }
    if (!isCorner) {
      for (const sx of [-1, 1]) {
        const m = createBeveledAmeBlockMesh(0.24, bandH + 0.08, mw, palette.slateConcrete, palette, {
          cornerRadius: 0.02,
          bevelSize: 0.01,
          noEdges: true,
        });
        m.position.set(sx * (width * 0.5 + 0.04), yCenter, frac * (depth - 0.34));
        g.add(m);
      }
    }
  }
  parent.add(g);
}

/**
 * Horizontal radio/lightning cross-arm antenna boom anchored into a narrow upper spire,
 * with bolted clamp collar & twin tip insulator spheres (iconic Pain-era anime Amegakure tower silhouette).
 */
function addSpireCrossAntenna(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  y: number,
  span: number,
  rotY = 0,
  tiltZ = 0.08,
  centerX = 0,
  centerZ = 0,
  twin = false,
): void {
  const g = new THREE.Group();
  g.position.set(centerX, y, centerZ);
  g.rotation.y = rotY;
  g.rotation.z = tiltZ;

  const collar = createBeveledAmeBlockMesh(0.42, twin ? 0.56 : 0.24, 0.42, palette.slateDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  g.add(collar);

  const offsets = twin ? [-0.2, 0.2] : [0];
  for (const oy of offsets) {
    const boom = makeAmeMesh(
      new THREE.CylinderGeometry(0.055, 0.055, span, 8),
      palette.slateDark,
      palette,
      { noEdges: true },
    );
    boom.rotation.z = Math.PI / 2;
    boom.position.y = oy;
    g.add(boom);

    for (const sx of [-1, 1]) {
      const tip = makeAmeMesh(new THREE.SphereGeometry(0.125, 8, 6), palette.steelTrim, palette, {
        noEdges: true,
      });
      tip.position.set(sx * (span * 0.5), oy, 0);
      g.add(tip);
    }
  }
  parent.add(g);
}

// =====================================================================
// AME_49: PIPE-ORGAN CROWN SPIRE TOWER (2x2, ~35.6m) — AAA POLISHED
// Iconic Pain-era anime Amegakure monolith wrapped in shoulder-to-shoulder
// pale verdigris vertical pipes with 90-deg elbows, chamfered corner armor
// buttresses, recessed dark window galleries, corbel-braced cantilevered
// concrete eaves, and a soaring tapered pipe-organ pinnacle with dorsal fins.
// =====================================================================
export function buildPipeOrganCrownTower(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_49_Pipe_Organ_Crown_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // 1. Stepped beveled foundation & armored concrete monolith shaft (y = 0 .. 19.6m)
  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(9.4, 0.86, 9.4, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.43;
  lower.add(plinth);

  const plinthStep = createBeveledAmeBlockMesh(8.4, 0.58, 8.4, palette.slateDark, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  plinthStep.position.y = 1.08;
  lower.add(plinthStep);

  const podium = createBeveledAmeBlockMesh(7.5, 2.5, 7.5, palette.slateDark, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  podium.position.y = 2.45;
  lower.add(podium);

  // Main weathered concrete monolith shaft + AAA chamfered corner armor buttresses
  const shaftW = 6.5;
  const shaftD = 6.5;
  const shaftH = 18.8;
  const shaft = createBeveledAmeBlockMesh(shaftW, shaftH, shaftD, palette.slateConcrete, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  shaft.position.y = 0.8 + shaftH * 0.5;
  lower.add(shaft);

  addChamferedCornerButtresses(lower, palette, shaftW, shaftD, 0.85, 18.2, {
    size: 0.58,
    collarCount: 4,
    mat: palette.slateDark,
  });

  // Recessed industrial service hatch entrance with corrugated zinc rain hood at street level
  addIndustrialServiceDoor(lower, palette, 0, 0.86, 3.68, 0);

  // Shoulder-to-shoulder massive vertical pale verdigris organ pipe walls wrapping ALL 4 faces
  for (let face = 0; face < 4; face++) {
    const faceGroup = new THREE.Group();
    faceGroup.rotation.y = (face * Math.PI) / 2;

    const pipeCount = 7;
    const spacing = 0.78;
    const zOut = shaftD * 0.5 + 0.34;
    for (let i = 0; i < pipeCount; i++) {
      // Leave clean archway gap for street-level entrance door on front center
      if (face === 0 && i >= 2 && i <= 4) {
        const px = (i - (pipeCount - 1) * 0.5) * spacing;
        const topH = 9.8 + (i % 2) * 1.1;
        const pMat = i % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal;
        const run = createAmeIndustrialPipeRun(
          palette,
          [
            new THREE.Vector3(px, 3.85, shaftD * 0.5 - 0.12),
            new THREE.Vector3(px, 4.1, zOut),
            new THREE.Vector3(px, topH, zOut),
            new THREE.Vector3(px, topH + 0.35, shaftD * 0.5 - 0.18),
          ],
          0.24,
          { mat: pMat, flangeCount: 4 },
        );
        faceGroup.add(run);
        continue;
      }

      const px = (i - (pipeCount - 1) * 0.5) * spacing;
      const isOuter = i === 0 || i === pipeCount - 1;
      const topH = isOuter
        ? 11.8 + (face % 2) * 1.4
        : 9.2 + ((i * 1.15 + face * 0.85) % 2.8);
      const rad = isOuter ? 0.29 : 0.25;
      const pMat = i % 3 === 1 ? palette.pipeMetal : palette.pipeVerdigris;

      const run = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(px, 0.78, zOut),
          new THREE.Vector3(px, topH, zOut),
          new THREE.Vector3(px, topH + 0.35, shaftD * 0.5 - 0.18),
        ],
        rad,
        { mat: pMat, flangeCount: 5 },
      );
      faceGroup.add(run);
    }

    // AAA bolted steel pipe clamp straps locking the vertical pipe wall into the concrete
    addBoltedPipeClampStrap(faceGroup, palette, 5.85, 4.45, zOut - 0.04);
    addBoltedPipeClampStrap(faceGroup, palette, 5.85, 7.65, zOut - 0.04);

    // Thick high-climbing main corner conduit rising all the way up past the recessed windows & overhang (1:1 anime hero pipe!)
    const cornerX = face % 2 === 0 ? -2.25 : 2.25;
    const climbsPastSlab = face === 0 || face === 3;
    const tallConduit = createAmeIndustrialPipeRun(
      palette,
      climbsPastSlab
        ? [
            new THREE.Vector3(cornerX, 0.78, zOut + 0.24),
            new THREE.Vector3(cornerX, 18.8, zOut + 0.24),
            new THREE.Vector3(cornerX, 19.3, zOut + 1.02),
            new THREE.Vector3(cornerX, 22.3, zOut + 1.02),
            new THREE.Vector3(cornerX * 0.75, 22.6, shaftD * 0.5 - 0.85),
          ]
        : [
            new THREE.Vector3(cornerX, 0.78, zOut + 0.24),
            new THREE.Vector3(cornerX, 19.0, zOut + 0.24),
            new THREE.Vector3(cornerX, 19.55, shaftD * 0.5 - 0.2),
          ],
      0.34,
      { mat: palette.pipeVerdigris, flangeCount: climbsPastSlab ? 8 : 7 },
    );
    faceGroup.add(tallConduit);

    // Dramatic jutting 90-degree horizontal elbow conduit looping around the front/side corner
    if (face === 0 || face === 2) {
      const jutElbow = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(-shaftW * 0.5 + 0.1, 6.2, zOut + 0.42),
          new THREE.Vector3(-shaftW * 0.5 - 0.78, 6.2, zOut + 0.42),
          new THREE.Vector3(-shaftW * 0.5 - 0.78, 0.78, zOut + 0.42),
        ],
        0.31,
        { mat: palette.pipeVerdigris, flangeCount: 4 },
      );
      faceGroup.add(jutElbow);
    }

    // Horizontal cross-duct pipe wrapping above the lower window bay
    const midCross = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(-2.6, 15.1, zOut + 0.14),
        new THREE.Vector3(0.0, 15.1, zOut + 0.14),
        new THREE.Vector3(2.4, 15.1, zOut + 0.14),
        new THREE.Vector3(2.4, 15.1, shaftD * 0.5 - 0.2),
      ],
      0.21,
      { mat: palette.pipeMetal, flangeCount: 4 },
    );
    faceGroup.add(midCross);

    lower.add(faceGroup);
  }

  // Upper recessed dark industrial multi-mullion window galleries (y = 13.4m and y = 17.1m)
  addAnimeGalleryBand(lower, palette, shaftW, shaftD, 13.4, 1.85, 5);
  addAnimeGalleryBand(lower, palette, shaftW, shaftD, 17.1, 2.05, 5);

  // Weathered kanji service plaque on right flank
  const plaque = createAmeKanjiPlaque(palette, 1.35);
  plaque.rotation.y = Math.PI / 2;
  plaque.position.set(shaftW * 0.5 + 0.24, 11.4, 1.4);
  lower.add(plaque);
  root.add(lower);

  // 2. Corbel-Braced Cantilevered Concrete Slab Cornice + Soaring Tapered Pipe-Organ Pinnacle (y = 19.0..35.6m)
  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.8);

  addCorbelledEaveCornice(upper, palette, shaftW, shaftD, 19.0, 1.0, {
    slabH: 1.08,
    bracesPerFace: 2,
  });

  // Narrow steeply-tapering shadowed core completely sheathed by 20 tightly-packed verdigris organ pipes (1:1 reference!)
  const pinTier1 = createBeveledAmeBlockMesh(2.65, 4.9, 2.65, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  pinTier1.position.y = 22.95;
  upper.add(pinTier1);

  const pinTier2 = createBeveledAmeBlockMesh(1.82, 4.8, 1.82, palette.rivetedSteel, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.035,
  });
  pinTier2.position.y = 27.45;
  upper.add(pinTier2);

  const pinTier3 = createBeveledAmeBlockMesh(1.18, 4.4, 1.18, palette.slateDark, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.025,
  });
  pinTier3.position.y = 31.6;
  upper.add(pinTier3);

  // Heavy bolted horizontal cinch bands locking the converging pipe-organ bundle cleanly
  for (const [cy, cw] of [
    [22.4, 3.35],
    [25.6, 2.65],
    [29.2, 1.98],
    [32.4, 1.48],
  ] as const) {
    const cinch = createBeveledAmeBlockMesh(cw, 0.24, cw, palette.steelTrim, palette, {
      cornerRadius: 0.05,
      bevelSize: 0.02,
    });
    cinch.position.y = cy;
    upper.add(cinch);
  }

  // Dense shoulder-to-shoulder pale sage-verdigris organ pipes (20 total!) sweeping inward up the pinnacle
  for (let face = 0; face < 4; face++) {
    const pGroup = new THREE.Group();
    pGroup.rotation.y = (face * Math.PI) / 2;
    for (let k = -2; k <= 2; k++) {
      const botX = k * 0.52;
      const topX = k * 0.22;
      const absK = Math.abs(k);
      const topY = absK === 0 ? 34.4 : absK === 1 ? 33.4 : 30.8;
      const mat = absK % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal;
      const organPipe = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(botX, 20.35, 2.02),
          new THREE.Vector3(botX * 0.84, 23.4, 1.66),
          new THREE.Vector3(topX * 1.45, 26.8, 1.18),
          new THREE.Vector3(topX, topY, 0.72),
        ],
        0.21,
        { mat, flangeCount: 5 },
      );
      pGroup.add(organPipe);
    }
    upper.add(pGroup);
  }

  // Signature 9-plate serrated upward-angled dorsal fin spine jutting clearly from the left ridge (1:1 reference silhouette!)
  for (let r = 0; r < 9; r++) {
    const ry = 22.6 + r * 0.94;
    const finLen = 2.08 - r * 0.11;
    const fin = createBeveledAmeBlockMesh(finLen, 0.28, 0.42, palette.pipeVerdigris, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
    });
    fin.position.set(-1.68 - finLen * 0.26 + r * 0.105, ry, 0.08);
    fin.rotation.z = 0.56;
    upper.add(fin);
  }

  // Iconic hooked 180-deg / 90-deg verdigris vent elbow pipes rising out of the overhanging concrete slab deck!
  for (const [sx, sz, hPeak] of [
    [-2.95, 2.75, 23.15],
    [-2.35, 3.05, 22.45],
    [2.95, -2.75, 22.95],
  ] as const) {
    const stub = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(sx, 20.35, sz),
        new THREE.Vector3(sx, hPeak, sz),
        new THREE.Vector3(sx * 0.8, hPeak + 0.15, sz * 0.8),
        new THREE.Vector3(sx * 0.72, hPeak - 0.55, sz * 0.72),
      ],
      0.24,
      { mat: palette.pipeVerdigris, flangeCount: 3 },
    );
    upper.add(stub);
  }

  // 1:1 Reference Radio Spars: twin parallel angled left-jutting rods + long slanted upper cross-spar with tip spheres
  addSpireCrossAntenna(upper, palette, 25.5, 6.6, 0.22, 0.21, -0.55, 0, true);
  addSpireCrossAntenna(upper, palette, 29.7, 6.2, -0.32, -0.17, 0.35, 0, false);

  // Bundled staggered summit exhaust tips & crisp lightning needle rising cleanly to ~35.6m
  const summitSpire = createAmeLightningSpire(palette, 2.0, 0.14);
  summitSpire.group.position.y = 33.6;
  upper.add(summitSpire.group);
  animatedBeacons.push(summitSpire.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_50: STEPPED PIPE-NEEDLE SPIRE (1x1, ~31.0m) — AAA POLISHED
// Ultra-slender asymmetric stepped Amegakure needle tower packed with
// beveled wall cabinets, domed boiler pod, gusset-braced railed lookout
// platforms, corner-armored shafts, sloped hood & flanged twin chimneys.
// =====================================================================
export function buildSteppedPipeNeedleSpire(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_50_Stepped_Pipe_Needle_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // 1. Stepped grounded base & slender armored lower shaft (y = 0 .. 14.8m)
  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.3, 0.72, 5.3, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.36;
  lower.add(plinth);

  const baseCollar = createBeveledAmeDrumMesh(2.22, 2.36, 0.72, palette.slateDark, palette, {
    radialSegs: 12,
    bevel: 0.05,
  });
  baseCollar.position.y = 1.02;
  lower.add(baseCollar);

  // 12-sided beveled concrete lower tower core + chamfered offset steel mechanical shaft
  const baseDrum = createBeveledAmeDrumMesh(1.88, 2.08, 10.6, palette.slateConcrete, palette, {
    radialSegs: 12,
    bevel: 0.06,
  });
  baseDrum.position.y = 5.95;
  lower.add(baseDrum);

  const offsetBlock = createBeveledAmeBlockMesh(2.25, 13.8, 2.6, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  offsetBlock.position.set(0.75, 7.5, -0.35);
  lower.add(offsetBlock);

  addChamferedCornerButtresses(lower, palette, 2.25, 2.6, 0.72, 13.6, {
    size: 0.3,
    collarCount: 3,
    mat: palette.rivetedSteel,
    centerX: 0.75,
    centerZ: -0.35,
  });

  // Large protruding beveled steel access cabinet with drip-ledge hood & recessed louver panel
  const frontCabinet = createBeveledAmeBlockMesh(1.58, 3.35, 0.82, palette.rivetedSteel, palette, {
    cornerRadius: 0.07,
    bevelSize: 0.04,
  });
  frontCabinet.position.set(-0.25, 4.9, 1.98);
  lower.add(frontCabinet);

  const cabHood = createBeveledAmeBlockMesh(1.74, 0.24, 0.96, palette.steelTrim, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  cabHood.position.set(-0.25, 6.64, 2.02);
  lower.add(cabHood);

  const cabinetInset = createBeveledAmeBlockMesh(1.15, 2.7, 0.18, palette.slateDark, palette, {
    noEdges: true,
  });
  cabinetInset.position.set(-0.25, 4.9, 2.35);
  lower.add(cabinetInset);

  // Protruding vertical cylindrical boiler pod with riveted pressure dome cap & twin collar clamps
  const sidePod = createBeveledAmeDrumMesh(0.78, 0.82, 4.2, palette.rivetedSteel, palette, {
    radialSegs: 16,
    bevel: 0.05,
  });
  sidePod.position.set(-1.92, 11.4, 0.35);
  lower.add(sidePod);

  const podDome = createAmeCondenserDome(palette, 0.76, 0.42, palette.steelTrim);
  podDome.position.set(-1.92, 13.48, 0.35);
  lower.add(podDome);

  for (const by of [9.6, 12.6]) {
    const podBrace = createBeveledAmeBlockMesh(1.25, 0.38, 1.25, palette.slateDark, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
    });
    podBrace.position.set(-1.3, by, 0.35);
    lower.add(podBrace);
  }

  // Multi-pipe vertical clusters hugging the lower needle shaft
  const frontBundle = createAmePipeBundle(palette, {
    count: 4,
    bottomY: 0.68,
    topY: 13.6,
    radius: 0.18,
    spacing: 0.48,
    staggerTop: true,
    useVerdigris: true,
  });
  frontBundle.position.set(0.85, 0, 1.65);
  lower.add(frontBundle);

  const leftPipes = createAmePipeBundle(palette, {
    count: 3,
    bottomY: 0.68,
    topY: 15.2,
    radius: 0.2,
    spacing: 0.52,
    staggerTop: true,
    useVerdigris: false,
  });
  leftPipes.rotation.y = -Math.PI / 2;
  leftPipes.position.set(-1.95, 0, -0.55);
  lower.add(leftPipes);

  root.add(lower);

  // 2. Narrow stepped upper needle tiers, railed cantilevered platforms, penthouse hood & flanged twin chimneys
  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.4);

  const midDrum = createBeveledAmeDrumMesh(1.36, 1.56, 9.4, palette.slateConcrete, palette, {
    radialSegs: 12,
    bevel: 0.05,
  });
  midDrum.position.set(0.1, 15.6, 0);
  upper.add(midDrum);

  // Double-stepped beveled flange collar rings accenting cylinder transitions
  for (const [cy, cr] of [
    [11.2, 2.0],
    [15.4, 1.65],
    [19.8, 1.52],
  ] as const) {
    const ring = createBeveledAmeDrumMesh(cr, cr, 0.46, palette.slateDark, palette, {
      radialSegs: 12,
      bevel: 0.04,
    });
    ring.position.set(0.1, cy, 0);
    upper.add(ring);
    const lip = createBeveledAmeDrumMesh(cr + 0.08, cr + 0.08, 0.14, palette.steelTrim, palette, {
      radialSegs: 12,
      bevel: 0.02,
      noEdges: true,
    });
    lip.position.set(0.1, cy + 0.22, 0);
    upper.add(lip);
  }

  // Upper slender steel mechanical spire core with corner armor strips
  const topShaft = createBeveledAmeBlockMesh(1.65, 7.6, 1.75, palette.rivetedSteel, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  topShaft.position.set(0.1, 23.6, 0);
  upper.add(topShaft);
  addChamferedCornerButtresses(upper, palette, 1.65, 1.75, 19.9, 7.3, {
    size: 0.22,
    collarCount: 2,
    mat: palette.slateDark,
    centerX: 0.1,
    centerZ: 0,
  });

  // Signature sloped-roof little mechanical penthouse box tucked under the twin summit chimneys
  const topBox = createBeveledAmeBlockMesh(1.45, 1.85, 1.35, palette.slateConcrete, palette, {
    cornerRadius: 0.07,
    bevelSize: 0.035,
  });
  topBox.position.set(0.75, 25.4, 0.55);
  upper.add(topBox);

  const topBoxRoof = createAmePitchedRoofCap(palette, 1.66, 0.68, 1.54, {
    mat: palette.corrugatedZinc,
  });
  topBoxRoof.position.set(0.75, 26.32, 0.55);
  upper.add(topBoxRoof);

  // AAA Cantilevered lookout platforms with diagonal steel gusset struts & wrap safety railings
  for (const [py, pw] of [
    [16.8, 1.68],
    [21.4, 1.38],
  ] as const) {
    const px = 1.25 + pw * 0.28;
    const plat = createBeveledAmeBlockMesh(pw, 0.28, 1.02, palette.steelTrim, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
    });
    plat.position.set(px, py, 0.15);
    upper.add(plat);

    // Safety handrail & corner stanchions on cantilevered balcony
    for (const sz of [-0.42, 0.42]) {
      const post = createBeveledAmeBlockMesh(0.08, 0.72, 0.08, palette.slateDark, palette, {
        noEdges: true,
      });
      post.position.set(px + pw * 0.42, py + 0.44, 0.15 + sz);
      upper.add(post);
    }
    const rail = createBeveledAmeBlockMesh(0.08, 0.08, 0.92, palette.steelTrim, palette, {
      noEdges: true,
    });
    rail.position.set(px + pw * 0.42, py + 0.78, 0.15);
    upper.add(rail);

    for (const sz of [-0.28, 0.28]) {
      const strut = createBeveledAmeBlockMesh(0.2, 1.05, 0.2, palette.slateDark, palette, {
        noEdges: true,
      });
      strut.position.set(1.38, py - 0.5, 0.15 + sz);
      strut.rotation.z = -0.48;
      upper.add(strut);
    }
  }

  // Thick exterior pipe climbing the full upper spire and elbowing 90 degrees across the top shoulder
  const shoulderPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-1.55, 11.4, 0.65),
      new THREE.Vector3(-1.55, 24.4, 0.65),
      new THREE.Vector3(-0.35, 25.2, 0.65),
      new THREE.Vector3(-0.35, 27.6, 0.25),
    ],
    0.26,
    { mat: palette.pipeVerdigris, flangeCount: 7 },
  );
  upper.add(shoulderPipe);

  const rearPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(1.15, 13.0, -1.25),
      new THREE.Vector3(1.15, 22.8, -1.25),
      new THREE.Vector3(0.45, 23.4, -0.7),
    ],
    0.22,
    { mat: palette.pipeMetal, flangeCount: 5 },
  );
  upper.add(rearPipe);

  // Iconic staggered TRIPLE tall parallel summit exhaust chimney pipes with beveled collars (left tower of reference!)
  for (const [cx, cz, ch, rad, mat] of [
    [-0.42, -0.22, 3.85, 0.27, palette.pipeVerdigris],
    [0.24, -0.28, 3.3, 0.24, palette.pipeMetal],
    [-0.12, 0.34, 2.45, 0.21, palette.pipeVerdigris],
  ] as const) {
    const stack = createBeveledAmeDrumMesh(rad * 0.88, rad, ch, mat, palette, {
      radialSegs: 12,
      bevel: 0.025,
    });
    stack.position.set(cx, 27.05 + ch * 0.5, cz);
    upper.add(stack);

    const rim = createBeveledAmeDrumMesh(rad * 1.28, rad * 1.28, 0.18, palette.slateDark, palette, {
      radialSegs: 12,
      bevel: 0.02,
      noEdges: true,
    });
    rim.position.set(cx, 27.05 + ch - 0.1, cz);
    upper.add(rim);
  }

  // Sleek cross-bar antenna & fine needle tip (~31.0m)
  addSpireCrossAntenna(upper, palette, 22.8, 3.5, 0.2, 0.08, 0, 0, false);
  const needle = createAmeLightningSpire(palette, 2.5, 0.1);
  needle.group.position.set(-0.4, 28.45, -0.22);
  upper.add(needle.group);
  animatedBeacons.push(needle.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_51: PAGODA-SKIRT PIPE SPIRE (1x1, ~29.8m) — AAA POLISHED
// Narrow Pain-era industrial spire ringed by a crisp multi-layered flared
// dark-metal pagoda rain-deflector skirt with raised 8-ridge hip ribs,
// chamfered corner pilasters, kanji plaques, elbows & needle mast.
// =====================================================================
export function buildPagodaSkirtPipeSpire(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_51_Pagoda_Skirt_Pipe_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // 1. Grounded stepped base, corner-armored lower shaft & AAA sculpted pagoda rain-skirt (y = 0 .. 10.6m)
  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.2, 0.72, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.36;
  lower.add(plinth);

  const lowerFoot = createBeveledAmeBlockMesh(3.85, 0.78, 3.85, palette.slateDark, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  lowerFoot.position.y = 1.06;
  lower.add(lowerFoot);

  const lowerShaft = createBeveledAmeBlockMesh(3.0, 9.2, 3.0, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  lowerShaft.position.y = 5.25;
  lower.add(lowerShaft);

  addChamferedCornerButtresses(lower, palette, 3.0, 3.0, 0.75, 8.8, {
    size: 0.34,
    collarCount: 2,
    mat: palette.slateDark,
  });

  // Recessed dark industrial observation slit band tucked cleanly beneath the pagoda rain-skirt
  addAnimeGalleryBand(lower, palette, 3.0, 3.0, 6.2, 1.05, 3);

  // Vertical pipe clusters climbing the lower shaft right through the pagoda skirt
  for (let face = 0; face < 4; face++) {
    const fg = new THREE.Group();
    fg.rotation.y = (face * Math.PI) / 2;
    const bundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.68,
      topY: 16.4 - (face % 2) * 1.4,
      radius: 0.17,
      spacing: 0.56,
      staggerTop: true,
      useVerdigris: face % 2 === 0,
    });
    bundle.position.set(0, 0, 1.68);
    fg.add(bundle);
    lower.add(fg);
  }

  // AAA Wide Flared Pagoda Rain-Deflector Skirt (y = 7.4..10.2m — 1:1 right tower silhouette!)
  const skirtOuter = makeAmeMesh(
    new THREE.CylinderGeometry(1.48, 3.05, 2.25, 8, 1),
    palette.corrugatedDark,
    palette,
    { subtleEdges: true, edgeAngle: 26 },
  );
  skirtOuter.rotation.y = Math.PI / 8;
  skirtOuter.position.y = 8.65;
  lower.add(skirtOuter);

  // Crisp beveled outer eave fascia rim around bottom edge of the wide flared pagoda skirt
  const skirtFascia = createBeveledAmeDrumMesh(3.04, 3.14, 0.24, palette.steelTrim, palette, {
    radialSegs: 8,
    bevel: 0.03,
  });
  skirtFascia.rotation.y = Math.PI / 8;
  skirtFascia.position.y = 7.56;
  lower.add(skirtFascia);

  // 8 raised steel hip-ridge ribs running along all 8 corners of the wide flared pagoda skirt
  for (let r = 0; r < 8; r++) {
    const ang = (r / 8) * Math.PI * 2 + Math.PI / 8;
    const ribHolder = new THREE.Group();
    ribHolder.rotation.y = ang;
    const rib = createBeveledAmeBlockMesh(0.14, 2.68, 0.18, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.01,
      noEdges: true,
    });
    rib.position.set(0, 8.64, 2.26);
    rib.rotation.x = -0.58;
    ribHolder.add(rib);
    lower.add(ribHolder);
  }

  const skirtCollar = createBeveledAmeBlockMesh(3.38, 0.56, 3.38, palette.slateDark, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.035,
  });
  skirtCollar.position.y = 9.86;
  lower.add(skirtCollar);

  // Underside angled steel struts bracing the wide flared pagoda rain-skirt
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const strut = createAmeIndustrialColumn(palette, 2.35, 0.2, 0.2);
    strut.position.set(Math.cos(a) * 1.85, 7.1, Math.sin(a) * 1.85);
    strut.rotation.z = -Math.cos(a) * 0.45;
    strut.rotation.x = Math.sin(a) * 0.45;
    lower.add(strut);
  }
  root.add(lower);

  // 2. Slender tapered upper pipe-wrapped spire, clamped kanji plaques & needle mast (y = 10.0 .. 29.8m)
  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.4);

  const midCore = createBeveledAmeBlockMesh(2.45, 7.8, 2.45, palette.slateConcrete, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  midCore.position.y = 13.9;
  upper.add(midCore);
  addChamferedCornerButtresses(upper, palette, 2.45, 2.45, 10.1, 7.6, {
    size: 0.26,
    collarCount: 2,
    mat: palette.slateDark,
  });

  // Stepped collar cap transitioning cleanly into the tapered octagonal/12-sided upper shaft
  const midCap = createBeveledAmeBlockMesh(2.85, 0.44, 2.85, palette.slateDark, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.03,
  });
  midCap.position.y = 17.85;
  upper.add(midCap);

  const upperCore = createBeveledAmeDrumMesh(0.95, 1.24, 6.8, palette.rivetedSteel, palette, {
    radialSegs: 12,
    bevel: 0.05,
  });
  upperCore.position.y = 21.0;
  upper.add(upperCore);

  const topCollar = createBeveledAmeDrumMesh(1.16, 1.18, 0.36, palette.steelTrim, palette, {
    radialSegs: 12,
    bevel: 0.03,
  });
  topCollar.position.y = 24.3;
  upper.add(topCollar);

  const topCore = createBeveledAmeDrumMesh(0.45, 0.76, 4.0, palette.slateDark, palette, {
    radialSegs: 10,
    bevel: 0.04,
  });
  topCore.position.y = 26.2;
  upper.add(topCore);

  // Sweeping vertical pipes hugging the tapered mid & upper spire all the way up to the crown
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const topY = 23.2 + (i % 3) * 1.85;
    const mat = i % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal;
    const pipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(Math.cos(ang) * 1.48, 9.8, Math.sin(ang) * 1.48),
        new THREE.Vector3(Math.cos(ang) * 1.38, 17.5, Math.sin(ang) * 1.38),
        new THREE.Vector3(Math.cos(ang) * 0.96, topY - 1.5, Math.sin(ang) * 0.96),
        new THREE.Vector3(Math.cos(ang) * 0.65, topY, Math.sin(ang) * 0.65),
      ],
      0.17,
      { mat, flangeCount: 5 },
    );
    upper.add(pipe);
  }

  // Iconic framed olive-verdigris square solar/vent utility panel box mounted above the pagoda skirt (right tower of reference!)
  const panelFrame = createBeveledAmeBlockMesh(1.48, 1.48, 0.34, palette.steelTrim, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  panelFrame.position.set(0.3, 17.6, 1.38);
  upper.add(panelFrame);

  const panelInset = createBeveledAmeBlockMesh(1.22, 1.22, 0.16, palette.pipeVerdigris, palette, {
    noEdges: true,
  });
  panelInset.position.set(0.3, 17.6, 1.52);
  upper.add(panelInset);

  // Flanking vertical tall hanging kanji signboard plaques cantilevered on steel brackets right above pagoda skirt (1:1 right tower!)
  for (const [sx, sy, sz, sc] of [
    [-1, 13.4, 0.28, 1.25],
    [1, 15.0, -0.22, 1.15],
  ] as const) {
    const bracket = createBeveledAmeBlockMesh(0.75, 0.14, 0.18, palette.slateDark, palette, {
      noEdges: true,
    });
    bracket.position.set(sx * 1.48, sy, sz);
    upper.add(bracket);

    const sign = createAmeKanjiPlaque(palette, sc);
    sign.scale.set(1.05, 1.38, 1);
    sign.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
    sign.position.set(sx * 1.82, sy, sz);
    upper.add(sign);
  }

  // Protruding angled 90-deg exhaust elbow pipe jutting off right flank above the skirt
  const sideElbow = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(1.15, 14.2, 0.45),
      new THREE.Vector3(2.35, 14.2, 0.45),
      new THREE.Vector3(2.35, 11.2, 0.45),
      new THREE.Vector3(1.15, 10.6, 0.45),
    ],
    0.2,
    { mat: palette.pipeVerdigris, flangeCount: 4 },
  );
  upper.add(sideElbow);

  // Horizontal cross-bar antennas & razor-sharp summit needle mast (~29.8m)
  addSpireCrossAntenna(upper, palette, 22.8, 3.6, 0.4, 0.09, 0, 0, false);
  addSpireCrossAntenna(upper, palette, 25.6, 2.7, -0.5, -0.08, 0, 0, false);

  const needle = createAmeLightningSpire(palette, 2.2, 0.11);
  needle.group.position.y = 27.6;
  upper.add(needle.group);
  animatedBeacons.push(needle.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_52: TWIN-BRIDGE PIPE-ARCH CITADEL (2x2, ~34.4m) — NEW AAA SPIRE #4
// Iconic Pain-era twin-shaft concrete monoliths linked by an elevated
// grated sky-walkway and a giant flanged triple-pipe overhead conduit arch,
// crowned by a corbel-braced overhanging watch-deck & asymmetric pipe spire.
// =====================================================================
export function buildTwinBridgePipeCitadel(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_52_Twin_Bridge_Pipe_Citadel';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];

  // 1. Unified stepped cobble & battered podium anchoring both twin shafts cleanly
  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(9.8, 0.86, 9.2, palette.wetCobble, palette, {
    cornerRadius: 0.16,
    bevelSize: 0.06,
  });
  plinth.position.y = 0.43;
  lower.add(plinth);

  const podium = createBeveledAmeBlockMesh(9.0, 2.4, 7.2, palette.slateDark, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  podium.position.y = 1.98;
  lower.add(podium);

  // Street-level armored gatehouse entrance centered under the twin-tower canyon
  addIndustrialServiceDoor(lower, palette, 0, 0.86, 3.62, 0);

  // LEFT PRIMARY SHAFT (taller, x = -2.35, w = 3.8, d = 5.4, h = 20.6m)
  const leftX = -2.35;
  const leftShaft = createBeveledAmeBlockMesh(3.8, 20.6, 5.4, palette.slateConcrete, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.06,
  });
  leftShaft.position.set(leftX, 11.1, 0);
  lower.add(leftShaft);

  addChamferedCornerButtresses(lower, palette, 3.8, 5.4, 0.86, 20.2, {
    size: 0.44,
    collarCount: 4,
    mat: palette.slateDark,
    centerX: leftX,
  });
  addAnimeGalleryBand(lower, palette, 3.8, 5.4, 14.4, 1.75, 4, { centerX: leftX });
  addAnimeGalleryBand(lower, palette, 3.8, 5.4, 18.2, 1.85, 4, { centerX: leftX });

  // RIGHT SECONDARY STEPPED SHAFT (shorter & offset, x = +2.65, w = 3.2, d = 4.6, h = 15.8m)
  const rightX = 2.65;
  const rightShaft = createBeveledAmeBlockMesh(3.2, 15.8, 4.6, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  rightShaft.position.set(rightX, 8.7, 0.2);
  lower.add(rightShaft);

  addChamferedCornerButtresses(lower, palette, 3.2, 4.6, 0.86, 15.4, {
    size: 0.38,
    collarCount: 3,
    mat: palette.slateDark,
    centerX: rightX,
    centerZ: 0.2,
  });
  addAnimeGalleryBand(lower, palette, 3.2, 4.6, 12.8, 1.65, 3, {
    centerX: rightX,
    centerZ: 0.2,
  });

  // Dense vertical verdigris & metal organ pipes wrapping outer flanks of BOTH shafts
  const leftOuterPipes = createAmePipeBundle(palette, {
    count: 5,
    bottomY: 0.84,
    topY: 16.4,
    radius: 0.23,
    spacing: 0.72,
    staggerTop: true,
    useVerdigris: true,
  });
  leftOuterPipes.rotation.y = -Math.PI / 2;
  leftOuterPipes.position.set(leftX - 2.08, 0, 0);
  lower.add(leftOuterPipes);

  const leftFrontPipes = createAmePipeBundle(palette, {
    count: 4,
    bottomY: 0.84,
    topY: 12.4,
    radius: 0.22,
    spacing: 0.68,
    staggerTop: true,
    useVerdigris: true,
  });
  leftFrontPipes.position.set(leftX, 0, 2.92);
  lower.add(leftFrontPipes);

  const rightOuterPipes = createAmePipeBundle(palette, {
    count: 4,
    bottomY: 0.84,
    topY: 14.2,
    radius: 0.21,
    spacing: 0.68,
    staggerTop: true,
    useVerdigris: false,
  });
  rightOuterPipes.rotation.y = Math.PI / 2;
  rightOuterPipes.position.set(rightX + 1.82, 0, 0.2);
  lower.add(rightOuterPipes);

  // ELEVATED INTER-SHAFT GRATED CATWALK BRIDGE spanning the narrow canyon at y = 9.4m
  const bridgeGirder = createBeveledAmeBlockMesh(3.4, 0.65, 2.4, palette.rivetedSteel, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  bridgeGirder.position.set(0.25, 9.15, 0.1);
  lower.add(bridgeGirder);

  const bridgeDeck = createAmeCatwalkBalcony(palette, 3.2, 2.2);
  bridgeDeck.position.set(0.25, 9.52, 0.1);
  lower.add(bridgeDeck);

  // Diagonal underside steel bridge knee-braces anchored into both shafts
  for (const [bx, rotZ] of [
    [-0.25, 0.65],
    [0.75, -0.65],
  ] as const) {
    const brace = createBeveledAmeBlockMesh(0.24, 1.55, 0.24, palette.slateDark, palette, {
      noEdges: true,
    });
    brace.position.set(bx, 8.35, 0.1);
    brace.rotation.z = rotZ;
    lower.add(brace);
  }

  // GIANT TRIPLE-PIPE FLANGED OVERHEAD CONDUIT ARCH linking right shaft top into left shaft!
  for (const [pz, pMat, py] of [
    [-0.75, palette.pipeVerdigris, 16.9],
    [0.15, palette.pipeCopperRust, 17.55],
    [1.05, palette.pipeVerdigris, 16.9],
  ] as const) {
    const archPipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(rightX, 15.2, pz),
        new THREE.Vector3(rightX, py, pz),
        new THREE.Vector3(leftX + 1.55, py, pz),
      ],
      0.27,
      { mat: pMat, flangeCount: 5 },
    );
    lower.add(archPipe);
  }

  // Kanji service plaques mounted on the right shaft & front face
  const frontPlaque = createAmeKanjiPlaque(palette, 1.3);
  frontPlaque.position.set(rightX, 8.2, 2.62);
  lower.add(frontPlaque);

  root.add(lower);

  // 2. Corbel-Braced Overhanging Cornices + Asymmetric Pipe-Organ Pinnacles (y = 15.6 .. 34.4m)
  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.8);

  // Right shaft crowned by a corbel-braced roof slab, sloped mechanical hood & twin vent stacks
  addCorbelledEaveCornice(upper, palette, 3.2, 4.6, 15.6, 0.68, {
    slabH: 0.78,
    bracesPerFace: 2,
    centerX: rightX,
    centerZ: 0.2,
  });

  const rightHood = createBeveledAmeBlockMesh(2.2, 2.3, 2.4, palette.rivetedSteel, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  rightHood.position.set(rightX, 18.2, 0.2);
  upper.add(rightHood);

  const rightRoof = createAmePitchedRoofCap(palette, 2.45, 0.85, 2.65, {
    mat: palette.corrugatedZinc,
  });
  rightRoof.position.set(rightX, 19.35, 0.2);
  upper.add(rightRoof);

  const rightSpire = createAmeLightningSpire(palette, 4.6, 0.14);
  rightSpire.group.position.set(rightX, 20.1, 0.2);
  upper.add(rightSpire.group);
  animatedBeacons.push(rightSpire.beaconMesh);

  // Left primary shaft crowned by a massive corbel-braced overhanging slab & soaring pipe-organ spire
  addCorbelledEaveCornice(upper, palette, 3.8, 5.4, 20.4, 0.92, {
    slabH: 1.02,
    bracesPerFace: 2,
    centerX: leftX,
  });

  const pinBase = createBeveledAmeBlockMesh(2.8, 4.6, 3.4, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.05,
  });
  pinBase.position.set(leftX, 24.1, 0);
  upper.add(pinBase);
  addChamferedCornerButtresses(upper, palette, 2.8, 3.4, 21.8, 4.5, {
    size: 0.28,
    collarCount: 2,
    mat: palette.rivetedSteel,
    centerX: leftX,
  });

  const pinMid = createBeveledAmeBlockMesh(1.85, 4.4, 2.1, palette.rivetedSteel, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  pinMid.position.set(leftX, 28.4, 0);
  upper.add(pinMid);

  // Sweeping verdigris organ pipes converging upward along all 4 sides of the primary spire
  for (let face = 0; face < 4; face++) {
    const pg = new THREE.Group();
    pg.position.set(leftX, 0, 0);
    pg.rotation.y = (face * Math.PI) / 2;
    const zBot = face % 2 === 0 ? 1.92 : 1.62;
    for (const k of [-1, 0, 1]) {
      const topY = 29.8 + (1 - Math.abs(k)) * 1.75;
      const pipe = createAmeIndustrialPipeRun(
        palette,
        [
          new THREE.Vector3(k * 0.62, 21.75, zBot),
          new THREE.Vector3(k * 0.45, 26.2, zBot * 0.72),
          new THREE.Vector3(k * 0.26, topY, 0.72),
        ],
        0.19,
        { mat: k === 0 ? palette.pipeVerdigris : palette.pipeMetal, flangeCount: 4 },
      );
      pg.add(pipe);
    }
    upper.add(pg);
  }

  // Jagged upward-angled dorsal exhaust fin ribs stepping up the outer left spine (matching reference!)
  for (let r = 0; r < 7; r++) {
    const fin = createBeveledAmeBlockMesh(1.38 - r * 0.1, 0.24, 0.34, palette.pipeVerdigris, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
    });
    fin.position.set(leftX - 1.55 + r * 0.1, 23.4 + r * 0.96, 0);
    fin.rotation.z = 0.48;
    upper.add(fin);
  }

  addSpireCrossAntenna(upper, palette, 27.4, 4.9, 0.3, 0.12, leftX, 0, true);
  addSpireCrossAntenna(upper, palette, 30.2, 3.8, -0.45, -0.1, leftX, 0, false);

  const mainSpire = createAmeLightningSpire(palette, 3.8, 0.14);
  mainSpire.group.position.set(leftX, 30.6, 0);
  upper.add(mainSpire.group);
  animatedBeacons.push(mainSpire.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

// =====================================================================
// AME_53: CANTILEVER GANTRY TURBINE SPIRE (1x1, ~32.4m) — NEW AAA SPIRE #5
// Iconic Pain-era asymmetrical hammerhead / gantry-tower spire: slender
// corner-armored concrete mast topped by a bold cantilevered turbine pod
// braced by heavy diagonal steel gussets, spinning intake turbine fan,
// flanged manifold elbow pipes, flared rain hood & multi-boom radio mast.
// =====================================================================
export function buildCantileverGantryTurbineSpire(palette: AmeMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Ame_53_Cantilever_Gantry_Turbine_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Mesh[] = [];
  const animatedHooks: ((t: number) => void)[] = [];

  // 1. Stepped grounded base & corner-armored slender lower mast (y = 0 .. 15.8m)
  const lower = trackLayer(explodeLayers, new THREE.Group(), 0);
  const plinth = createBeveledAmeBlockMesh(5.2, 0.72, 5.2, palette.wetCobble, palette, {
    cornerRadius: 0.14,
    bevelSize: 0.05,
  });
  plinth.position.y = 0.36;
  lower.add(plinth);

  const basePodium = createBeveledAmeBlockMesh(3.8, 2.2, 3.8, palette.slateDark, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  basePodium.position.y = 1.78;
  lower.add(basePodium);

  const mainShaft = createBeveledAmeBlockMesh(2.9, 14.8, 2.9, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  mainShaft.position.y = 8.4;
  lower.add(mainShaft);

  addChamferedCornerButtresses(lower, palette, 2.9, 2.9, 0.72, 14.8, {
    size: 0.34,
    collarCount: 4,
    mat: palette.slateDark,
  });

  // Shadowed vertical slit gallery band mid-shaft
  addAnimeGalleryBand(lower, palette, 2.9, 2.9, 10.6, 1.55, 3);

  // Heavy multi-pipe vertical conduit clusters wrapping front & back of the slender mast
  for (const [rotY, useVerd, topH] of [
    [0, true, 16.2],
    [Math.PI, false, 15.6],
    [-Math.PI / 2, true, 14.8],
  ] as const) {
    const pg = new THREE.Group();
    pg.rotation.y = rotY;
    const bundle = createAmePipeBundle(palette, {
      count: 3,
      bottomY: 0.7,
      topY: topH,
      radius: 0.18,
      spacing: 0.56,
      staggerTop: true,
      useVerdigris: useVerd,
    });
    bundle.position.set(0, 0, 1.66);
    pg.add(bundle);
    addBoltedPipeClampStrap(pg, palette, 2.1, 6.2, 1.62);
    addBoltedPipeClampStrap(pg, palette, 2.1, 13.0, 1.62);
    lower.add(pg);
  }

  // Street-level armored hatch door on front base
  addIndustrialServiceDoor(lower, palette, 0, 0.72, 1.92, 0);
  root.add(lower);

  // 2. Signature Cantilevered Hammerhead Turbine Pod + Upper Tapered Spire (y = 15.4 .. 32.4m)
  const upper = trackLayer(explodeLayers, new THREE.Group(), 2.5);

  // Heavy beveled transition collar cap crowning the lower mast
  const neckCap = createBeveledAmeBlockMesh(3.45, 0.62, 3.45, palette.slateDark, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  neckCap.position.y = 15.85;
  upper.add(neckCap);

  // DRAMATIC CANTILEVERED HAMMERHEAD MECHANICAL POD jutting boldly off the right (+X) side!
  const pod = createBeveledAmeBlockMesh(4.65, 3.85, 3.25, palette.slateConcrete, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  pod.position.set(0.95, 18.0, 0);
  upper.add(pod);

  addChamferedCornerButtresses(upper, palette, 4.65, 3.25, 16.1, 3.8, {
    size: 0.3,
    collarCount: 2,
    mat: palette.rivetedSteel,
    centerX: 0.95,
  });

  // Heavy twin diagonal steel gusset trusses bracing the cantilevered hammerhead underside cleanly
  for (const sz of [-0.95, 0.95]) {
    const truss = createAmeIndustrialColumn(palette, 3.35, 0.28, 0.28);
    truss.position.set(2.1, 15.1, sz);
    truss.rotation.z = -0.58;
    upper.add(truss);
  }

  // Spinning industrial intake turbine exhaust fan recessed into the cantilevered hammerhead nose (+X)
  const { group: fanUnit, fanRotor } = createAmeExhaustFanUnit(palette, 1.55, 1.4, 0.72);
  fanUnit.rotation.y = Math.PI / 2;
  fanUnit.position.set(3.38, 18.0, 0);
  upper.add(fanUnit);
  animatedHooks.push((t) => {
    fanRotor.rotation.z = t * 2.6;
  });

  // Weathered kanji wall plaque clamped onto the front face of the cantilevered hammerhead pod
  const podPlaque = createAmeKanjiPlaque(palette, 1.4);
  podPlaque.position.set(1.55, 18.0, 1.72);
  upper.add(podPlaque);

  // Twin thick flanged manifold pipes looping out of the hammerhead pod up into the upper spire
  for (const [pz, mat] of [
    [-0.95, palette.pipeVerdigris],
    [0.95, palette.pipeCopperRust],
  ] as const) {
    const loop = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(2.45, 19.75, pz),
        new THREE.Vector3(2.45, 21.15, pz),
        new THREE.Vector3(0.45, 21.65, pz),
        new THREE.Vector3(0.45, 24.8, pz * 0.72),
      ],
      0.23,
      { mat, flangeCount: 5 },
    );
    upper.add(loop);
  }

  // Corbelled concrete cap & flared steel rain-hood collar atop the hammerhead deck
  const podCap = createBeveledAmeBlockMesh(5.05, 0.56, 3.65, palette.slateDark, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.04,
  });
  podCap.position.set(0.95, 20.12, 0);
  upper.add(podCap);

  // Slender upper octagonal/chamfered tower core rising asymmetrically from x = -0.35
  const topX = -0.35;
  const upperTier = createBeveledAmeDrumMesh(1.02, 1.32, 6.2, palette.rivetedSteel, palette, {
    radialSegs: 12,
    bevel: 0.05,
  });
  upperTier.position.set(topX, 23.2, 0);
  upper.add(upperTier);

  // Small flared dark-metal rain-deflector collar ring wrapping the upper spire neck
  const upperHood = makeAmeMesh(
    new THREE.CylinderGeometry(0.96, 1.88, 1.35, 8, 1),
    palette.corrugatedDark,
    palette,
    { subtleEdges: true, edgeAngle: 26 },
  );
  upperHood.rotation.y = Math.PI / 8;
  upperHood.position.set(topX, 24.8, 0);
  upper.add(upperHood);

  const pinnacleCore = createBeveledAmeDrumMesh(0.48, 0.84, 4.2, palette.slateDark, palette, {
    radialSegs: 10,
    bevel: 0.04,
  });
  pinnacleCore.position.set(topX, 27.6, 0);
  upper.add(pinnacleCore);

  // 4 sweeping vertical verdigris pipes climbing the upper tapered spire
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(topX + Math.cos(ang) * 1.28, 20.1, Math.sin(ang) * 1.28),
        new THREE.Vector3(topX + Math.cos(ang) * 1.02, 24.4, Math.sin(ang) * 1.02),
        new THREE.Vector3(topX + Math.cos(ang) * 0.62, 28.4, Math.sin(ang) * 0.62),
      ],
      0.16,
      { mat: i % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal, flangeCount: 4 },
    );
    upper.add(pipe);
  }

  // Twin angled cross-arm radio antenna booms + cantilevered side gantry whip & summit beacon (~32.4m)
  addSpireCrossAntenna(upper, palette, 26.4, 4.2, 0.32, 0.09, topX, 0);
  addSpireCrossAntenna(upper, palette, 28.6, 3.0, -0.42, -0.07, topX, 0);

  const needle = createAmeLightningSpire(palette, 3.0, 0.14);
  needle.group.position.set(topX, 29.4, 0);
  upper.add(needle.group);
  animatedBeacons.push(needle.beaconMesh);

  root.add(upper);
  return { root, explodeLayers, animatedGates: [], animatedBeacons, animatedHooks };
}
