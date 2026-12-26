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

/* ============================================================================
 * SHARED SCULPTED VILLAGE INTERIOR SHELL & FURNITURE HELPERS
 * Every room across Hidden Sand, Hidden Mist, Hidden Cloud & Hidden Stone
 * uses stepped chamfered plinths, village-authentic pillar corbels/brackets,
 * overhanging crown cornices, open-frame 4-legged desks/benches/chairs, and
 * LatheGeometry Kage hats, bowls, vessels & braziers.
 * ========================================================================== */

const PAPER_CREAM_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf7f1e3,
    roughness: 0.76,
    metalness: 0.02,
  },
  'clothWeave',
  0.012,
);

const CHALK_SLATE_MAT = createArsenalTexturedMaterial(
  {
    color: 0x22382c,
    roughness: 0.7,
    metalness: 0.05,
  },
  'plasterStucco',
  0.012,
);

const DARK_SLATE_BOARD_MAT = createArsenalTexturedMaterial(
  {
    color: 0x1d2832,
    roughness: 0.62,
    metalness: 0.14,
  },
  'stoneDungeon',
  0.014,
);

const CYAN_CHAKRA_GLOW = new THREE.MeshStandardMaterial({
  color: 0x45e3ff,
  emissive: new THREE.Color(0x16b8f3),
  emissiveIntensity: 1.25,
  roughness: 0.18,
  metalness: 0.1,
});

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({
    obj,
    baseY: obj.position.y,
    lift,
  });
}

export interface VillageShellOptions {
  w: number;
  d: number;
  wallH: number;
  plinthMat: THREE.Material;
  floorMat: THREE.Material;
  wallMat: THREE.Material;
  wainscotMat: THREE.Material;
  pillarMat: THREE.Material;
  crownMat: THREE.Material;
  accentMat: THREE.Material;
  bracketMat: THREE.Material;
  domeRibs?: boolean;
}

/**
 * Shared AAA Sculpted Cutaway Room Shell parameterized for any Shinobi Village palette:
 * - Stepped chamfered-corner foundation plinth grounded cleanly at y = 0
 * - Rear (-Z) and Left (-X) full-height walls with stepped wainscot & overhanging chair-rail
 * - Chamfered corner & bay pillars with base/capital shoes & cantilevered corbels
 * - Overhanging mitered double-tier crown cornice + optional curved vault ribs
 * - Tapered cutaway front/right threshold curbs & doorway entry bollards
 */
export function buildVillageCutawayShell(
  palettes: NarutoStudioPalettes,
  opts: VillageShellOptions,
): THREE.Group {
  const p = palettes.konoha;
  const shell = new THREE.Group();
  shell.name = 'Village_Room_Architectural_Shell';
  const { w, d, wallH } = opts;

  // Stepped chamfered foundation plinth (grounded at y = 0)
  const lowerPlinth = createBeveledKonohaBlockMesh(w + 0.18, 0.2, d + 0.18, opts.plinthMat, p, {
    bevel: 0.045,
    cornerRadius: 0.28,
    subtleEdges: true,
  });
  lowerPlinth.position.y = 0.1;
  shell.add(lowerPlinth);

  const upperPlinth = createBeveledKonohaBlockMesh(w, 0.22, d, opts.plinthMat, p, {
    bevel: 0.04,
    cornerRadius: 0.22,
    subtleEdges: true,
  });
  upperPlinth.position.y = 0.27;
  shell.add(upperPlinth);

  const floorDeck = createBeveledKonohaBlockMesh(w - 0.34, 0.09, d - 0.34, opts.floorMat, p, {
    bevel: 0.02,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  floorDeck.position.y = 0.39;
  shell.add(floorDeck);

  // Rear wall (-Z) & Left wall (-X)
  const rearWall = createBeveledKonohaBlockMesh(w - 0.28, wallH, 0.3, opts.wallMat, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rearWall.position.set(0, 0.38 + wallH * 0.5, -d * 0.5 + 0.24);
  shell.add(rearWall);

  const leftWall = createBeveledKonohaBlockMesh(0.3, wallH, d - 0.28, opts.wallMat, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  leftWall.position.set(-w * 0.5 + 0.24, 0.38 + wallH * 0.5, 0);
  shell.add(leftWall);

  // Wainscot paneling, projecting chair-rail molding ledge & upper nageshi transom tie-beam
  const rearWainscot = createBeveledKonohaBlockMesh(w - 0.36, 0.9, 0.36, opts.wainscotMat, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  rearWainscot.position.set(0, 0.83, -d * 0.5 + 0.24);
  shell.add(rearWainscot);

  const rearChairRail = createBeveledKonohaBlockMesh(w - 0.24, 0.09, 0.44, opts.crownMat, p, {
    bevel: 0.02,
    cornerRadius: 0.035,
    subtleEdges: true,
  });
  rearChairRail.position.set(0, 1.31, -d * 0.5 + 0.26);
  shell.add(rearChairRail);

  const rearNageshi = createBeveledKonohaBlockMesh(w - 0.24, 0.11, 0.4, opts.pillarMat, p, {
    bevel: 0.02,
    cornerRadius: 0.035,
    subtleEdges: true,
  });
  rearNageshi.position.set(0, 0.38 + wallH - 0.52, -d * 0.5 + 0.26);
  shell.add(rearNageshi);

  const leftWainscot = createBeveledKonohaBlockMesh(0.36, 0.9, d - 0.36, opts.wainscotMat, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  leftWainscot.position.set(-w * 0.5 + 0.24, 0.83, 0);
  shell.add(leftWainscot);

  const leftChairRail = createBeveledKonohaBlockMesh(0.44, 0.09, d - 0.24, opts.crownMat, p, {
    bevel: 0.02,
    cornerRadius: 0.035,
    subtleEdges: true,
  });
  leftChairRail.position.set(-w * 0.5 + 0.26, 1.31, 0);
  shell.add(leftChairRail);

  const leftNageshi = createBeveledKonohaBlockMesh(0.4, 0.11, d - 0.24, opts.pillarMat, p, {
    bevel: 0.02,
    cornerRadius: 0.035,
    subtleEdges: true,
  });
  leftNageshi.position.set(-w * 0.5 + 0.26, 0.38 + wallH - 0.52, 0);
  shell.add(leftNageshi);

  // Molded interior baseboard skirting rails along rear and left floor-wall junctions
  const rearSkirting = createBeveledKonohaBlockMesh(w - 0.32, 0.12, 0.42, opts.crownMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    noEdges: true,
  });
  rearSkirting.position.set(0, 0.46, -d * 0.5 + 0.26);
  shell.add(rearSkirting);

  const leftSkirting = createBeveledKonohaBlockMesh(0.42, 0.12, d - 0.32, opts.crownMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    noEdges: true,
  });
  leftSkirting.position.set(-w * 0.5 + 0.26, 0.46, 0);
  shell.add(leftSkirting);

  // Carved ranma transom lattice ribs spanning between nageshi tie-beam and crown cornice
  const rearRibCount = Math.max(4, Math.round((w - 1.2) / 1.45));
  for (let r = 0; r < rearRibCount; r++) {
    const rx = -((w - 1.6) * 0.5) + (r / Math.max(1, rearRibCount - 1)) * (w - 1.6);
    const rib = createBeveledKonohaBlockMesh(0.085, 0.48, 0.38, opts.pillarMat, p, {
      bevel: 0.012,
      noEdges: true,
    });
    rib.position.set(rx, 0.38 + wallH - 0.26, -d * 0.5 + 0.25);
    shell.add(rib);
  }

  const leftRibCount = Math.max(4, Math.round((d - 1.2) / 1.45));
  for (let r = 0; r < leftRibCount; r++) {
    const rz = -((d - 1.6) * 0.5) + (r / Math.max(1, leftRibCount - 1)) * (d - 1.6);
    const rib = createBeveledKonohaBlockMesh(0.38, 0.48, 0.085, opts.pillarMat, p, {
      bevel: 0.012,
      noEdges: true,
    });
    rib.position.set(-w * 0.5 + 0.25, 0.38 + wallH - 0.26, rz);
    shell.add(rib);
  }

  // Structural corner & bay pillars with base plinths, bracket shoes & 2-tier stepped masugumi corbels
  const addPillar = (px: number, pz: number, dirX: number, dirZ: number) => {
    const post = createBeveledKonohaBlockMesh(0.32, wallH + 0.14, 0.34, opts.pillarMat, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    post.position.set(px, 0.38 + (wallH + 0.14) * 0.5, pz);
    shell.add(post);

    for (const ky of [0.54, 0.38 + wallH - 0.14]) {
      const shoe = createBeveledKonohaBlockMesh(0.38, 0.16, 0.4, opts.bracketMat, p, {
        bevel: 0.018,
        cornerRadius: 0.045,
        noEdges: true,
      });
      shoe.position.set(px, ky, pz);
      shell.add(shoe);
    }

    if (dirX !== 0 || dirZ !== 0) {
      const lowerCorbel = createBeveledKonohaBlockMesh(
        dirX !== 0 ? 0.38 : 0.22,
        0.16,
        dirZ !== 0 ? 0.38 : 0.22,
        opts.pillarMat,
        p,
        { bevel: 0.022, cornerRadius: 0.04, subtleEdges: true },
      );
      lowerCorbel.position.set(px + dirX * 0.18, 0.38 + wallH - 0.28, pz + dirZ * 0.18);
      shell.add(lowerCorbel);

      const upperCorbel = createBeveledKonohaBlockMesh(
        dirX !== 0 ? 0.52 : 0.26,
        0.18,
        dirZ !== 0 ? 0.52 : 0.26,
        opts.crownMat,
        p,
        { bevel: 0.025, cornerRadius: 0.045, subtleEdges: true },
      );
      upperCorbel.position.set(px + dirX * 0.26, 0.38 + wallH - 0.12, pz + dirZ * 0.26);
      shell.add(upperCorbel);
    }
  };

  for (const px of [-w * 0.5 + 0.24, 0, w * 0.5 - 0.24]) {
    addPillar(px, -d * 0.5 + 0.24, 0, 1);
  }
  for (const pz of [0, d * 0.5 - 0.24]) {
    addPillar(-w * 0.5 + 0.24, pz, 1, 0);
  }

  // Optional Curved Adobe/Stone Vault Ribs (Suna & Iwa vaulted interiors)
  if (opts.domeRibs) {
    for (const rx of [-w * 0.26, w * 0.26]) {
      const rib = makeKonohaMesh(
        new THREE.TorusGeometry(0.72, 0.085, 8, 16, Math.PI * 0.5),
        opts.pillarMat,
        p,
        { subtleEdges: true },
      );
      rib.rotation.y = -Math.PI * 0.5;
      rib.position.set(rx, 0.38 + wallH - 0.72, -d * 0.5 + 0.36);
      shell.add(rib);
    }
    const sideRib = makeKonohaMesh(
      new THREE.TorusGeometry(0.72, 0.085, 8, 16, Math.PI * 0.5),
      opts.pillarMat,
      p,
      { subtleEdges: true },
    );
    sideRib.position.set(-w * 0.5 + 0.36, 0.38 + wallH - 0.72, 0);
    shell.add(sideRib);
  }

  // Stepped overhanging double-tier crown cornice with mitered corner & terminal finials
  const rearCrown1 = createBeveledKonohaBlockMesh(w + 0.08, 0.16, 0.48, opts.crownMat, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rearCrown1.position.set(0, 0.38 + wallH + 0.01, -d * 0.5 + 0.25);
  shell.add(rearCrown1);

  const rearCrown2 = createBeveledKonohaBlockMesh(w + 0.24, 0.15, 0.64, opts.accentMat, p, {
    bevel: 0.032,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  rearCrown2.position.set(0, 0.38 + wallH + 0.14, -d * 0.5 + 0.26);
  shell.add(rearCrown2);

  const leftCrown1 = createBeveledKonohaBlockMesh(0.48, 0.16, d + 0.08, opts.crownMat, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  leftCrown1.position.set(-w * 0.5 + 0.25, 0.38 + wallH + 0.01, 0);
  shell.add(leftCrown1);

  const leftCrown2 = createBeveledKonohaBlockMesh(0.64, 0.15, d + 0.24, opts.accentMat, p, {
    bevel: 0.032,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  leftCrown2.position.set(-w * 0.5 + 0.26, 0.38 + wallH + 0.14, 0);
  shell.add(leftCrown2);

  // Back-left corner & terminal open-end crown medallions
  for (const [fx, fz] of [
    [-w * 0.5 + 0.24, -d * 0.5 + 0.24],
    [w * 0.5 - 0.24, -d * 0.5 + 0.24],
    [-w * 0.5 + 0.24, d * 0.5 - 0.24],
  ] as const) {
    const cornerFinial = createBeveledKonohaBlockMesh(0.5, 0.23, 0.5, opts.accentMat, p, {
      bevel: 0.028,
      cornerRadius: 0.07,
      noEdges: true,
    });
    cornerFinial.position.set(fx, 0.38 + wallH + 0.09, fz);
    shell.add(cornerFinial);
  }

  // Unified 2-tier cutaway threshold curbs, front-right corner bollard & doorway entry bollards
  const rightCurb = createBeveledKonohaBlockMesh(0.26, 0.26, d - 0.34, opts.pillarMat, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rightCurb.position.set(w * 0.5 - 0.22, 0.51, 0);
  shell.add(rightCurb);

  const rightCurbCap = createBeveledKonohaBlockMesh(0.31, 0.065, d - 0.32, opts.crownMat, p, {
    bevel: 0.015,
    cornerRadius: 0.045,
    noEdges: true,
  });
  rightCurbCap.position.set(w * 0.5 - 0.22, 0.66, 0);
  shell.add(rightCurbCap);

  // Front-right corner junction bollard post uniting rightCurb and frontCurb cleanly
  const cornerBollard = createBeveledKonohaBlockMesh(0.32, 0.42, 0.32, opts.pillarMat, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  cornerBollard.position.set(w * 0.5 - 0.22, 0.58, d * 0.5 - 0.22);
  shell.add(cornerBollard);

  const cornerBollardCap = createBeveledKonohaBlockMesh(0.36, 0.08, 0.36, opts.accentMat, p, {
    bevel: 0.016,
    cornerRadius: 0.05,
    noEdges: true,
  });
  cornerBollardCap.position.set(w * 0.5 - 0.22, 0.81, d * 0.5 - 0.22);
  shell.add(cornerBollardCap);

  for (const sx of [-1, 1]) {
    const frontCurb = createBeveledKonohaBlockMesh(w * 0.32, 0.26, 0.26, opts.pillarMat, p, {
      bevel: 0.028,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    frontCurb.position.set(sx * w * 0.33, 0.51, d * 0.5 - 0.22);
    shell.add(frontCurb);

    const frontCurbCap = createBeveledKonohaBlockMesh(w * 0.32 + 0.04, 0.065, 0.31, opts.crownMat, p, {
      bevel: 0.015,
      cornerRadius: 0.045,
      noEdges: true,
    });
    frontCurbCap.position.set(sx * w * 0.33, 0.66, d * 0.5 - 0.22);
    shell.add(frontCurbCap);

    const entryPost = createBeveledKonohaBlockMesh(0.3, 0.42, 0.3, opts.pillarMat, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    entryPost.position.set(sx * (w * 0.17), 0.58, d * 0.5 - 0.22);
    shell.add(entryPost);

    const entryCap = createBeveledKonohaBlockMesh(0.34, 0.08, 0.34, opts.accentMat, p, {
      bevel: 0.016,
      cornerRadius: 0.05,
      noEdges: true,
    });
    entryCap.position.set(sx * (w * 0.17), 0.81, d * 0.5 - 0.22);
    shell.add(entryCap);
  }

  return shell;
}

/**
 * Helper: Sculpted LatheGeometry Ceremonial Kage Hat in village-specific color & trim
 */
export function buildVillageKageHat(
  palettes: NarutoStudioPalettes,
  domeMat: THREE.Material,
  veilMat: THREE.Material,
  finialMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Kage_Ceremonial_Hat';

  const veilPts = [
    new THREE.Vector2(0.37, 0.0),
    new THREE.Vector2(0.39, 0.04),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.32, 0.16),
  ];
  const veil = makeKonohaMesh(new THREE.LatheGeometry(veilPts, 24), veilMat, p, { noEdges: true });
  g.add(veil);

  const domePts = [
    new THREE.Vector2(0.45, 0.12),
    new THREE.Vector2(0.42, 0.16),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.06, 0.38),
    new THREE.Vector2(0.0, 0.41),
  ];
  const dome = makeKonohaMesh(new THREE.LatheGeometry(domePts, 24), domeMat, p, { noEdges: true });
  g.add(dome);

  const ring = makeKonohaMesh(new THREE.TorusGeometry(0.43, 0.024, 10, 24), veilMat, p, {
    noEdges: true,
  });
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.13;
  g.add(ring);

  const finial = makeKonohaMesh(new THREE.SphereGeometry(0.048, 10, 8), finialMat, p, {
    noEdges: true,
  });
  finial.position.y = 0.42;
  g.add(finial);

  return g;
}

/**
 * Helper: Sculpted Executive Kage Desk + High-Back Throne + Paperwork & Kage Hat
 */
export function buildVillageKageDeskEnsemble(
  palettes: NarutoStudioPalettes,
  pedestalMat: THREE.Material,
  panelMat: THREE.Material,
  topMat: THREE.Material,
  accentMat: THREE.Material,
  chairMat: THREE.Material,
  hatDomeMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Village_Kage_Desk_Ensemble';

  for (const sx of [-1.35, 1.35]) {
    const ped = createBeveledKonohaBlockMesh(1.12, 0.92, 1.48, pedestalMat, p, {
      bevel: 0.032,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    ped.position.set(sx, 0.88, -1.85);
    g.add(ped);

    for (const dy of [0.68, 1.04]) {
      const pull = createBeveledKonohaBlockMesh(0.32, 0.055, 0.06, accentMat, p, {
        bevel: 0.01,
        noEdges: true,
      });
      pull.position.set(sx, dy, -1.1);
      g.add(pull);
    }
  }

  const centerCore = createBeveledKonohaBlockMesh(2.05, 0.86, 1.24, pedestalMat, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  centerCore.position.set(0, 0.88, -1.85);
  g.add(centerCore);

  const modestyPanel = createBeveledKonohaBlockMesh(2.1, 0.66, 0.09, panelMat, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  modestyPanel.position.set(0, 0.89, -1.21);
  g.add(modestyPanel);

  const deskTop = createBeveledKonohaBlockMesh(4.24, 0.15, 1.88, topMat, p, {
    bevel: 0.035,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  deskTop.position.set(0, 1.41, -1.85);
  g.add(deskTop);

  // Mission paperwork stacks
  for (const [px, pz, ph] of [
    [-1.42, -1.72, 0.56],
    [-1.06, -1.94, 0.42],
    [1.38, -1.78, 0.48],
  ] as const) {
    const stack = createBeveledKonohaBlockMesh(0.38, ph, 0.44, PAPER_CREAM_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    stack.position.set(px, 1.48 + ph * 0.5, pz);
    g.add(stack);
  }

  // Ceremonial Kage Hat resting on desk
  const hat = buildVillageKageHat(palettes, hatDomeMat, PAPER_CREAM_MAT, accentMat);
  hat.position.set(0.38, 1.48, -1.52);
  g.add(hat);

  // Angled Kage Desk Nameplate Plaque on front center-left of desk
  const namePlateBase = createBeveledKonohaBlockMesh(0.46, 0.08, 0.14, pedestalMat, p, {
    bevel: 0.015,
    cornerRadius: 0.03,
    subtleEdges: true,
    name: 'Village_Kage_Desk_Nameplate',
  });
  namePlateBase.position.set(-0.22, 1.51, -1.16);
  g.add(namePlateBase);

  const namePlateInlay = createBeveledKonohaBlockMesh(0.38, 0.1, 0.05, accentMat, p, {
    bevel: 0.012,
    cornerRadius: 0.02,
    noEdges: true,
  });
  namePlateInlay.position.set(-0.22, 1.54, -1.12);
  namePlateInlay.rotation.x = -0.22;
  g.add(namePlateInlay);

  // Unrolled village treaty scroll with roller rods
  const treatyScroll = createBeveledKonohaBlockMesh(0.56, 0.03, 0.42, PAPER_CREAM_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.02,
    noEdges: true,
  });
  treatyScroll.position.set(-0.34, 1.485, -1.82);
  g.add(treatyScroll);

  for (const rx of [-0.62, -0.06]) {
    const roller = createBeveledKonohaDrumMesh(0.032, 0.032, 0.48, accentMat, p, {
      radialSegments: 10,
      noEdges: true,
    });
    roller.rotation.x = Math.PI * 0.5;
    roller.position.set(rx, 1.5, -1.82);
    g.add(roller);
  }

  // Porcelain calligraphy brush pot (fudetate) with 2 angled brushes
  const brushPot = createBeveledKonohaDrumMesh(0.065, 0.055, 0.16, PAPER_CREAM_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  brushPot.position.set(-0.82, 1.55, -1.42);
  g.add(brushPot);

  for (const [bx, bz, tiltX, tiltZ] of [
    [-0.84, -1.41, 0.18, 0.22],
    [-0.8, -1.43, -0.15, -0.2],
  ] as const) {
    const brushStem = createBeveledKonohaDrumMesh(0.012, 0.015, 0.22, pedestalMat, p, {
      radialSegments: 8,
      noEdges: true,
    });
    brushStem.position.set(bx, 1.62, bz);
    brushStem.rotation.set(tiltX, 0, tiltZ);
    g.add(brushStem);
  }

  // Sculpted High-Back Kage Throne Chair behind desk
  const chairFoot = createBeveledKonohaDrumMesh(0.14, 0.44, 0.14, pedestalMat, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  chairFoot.position.set(0, 0.49, -3.15);
  g.add(chairFoot);

  const chairStem = createBeveledKonohaDrumMesh(0.09, 0.11, 0.36, accentMat, p, {
    radialSegments: 12,
    noEdges: true,
  });
  chairStem.position.set(0, 0.7, -3.15);
  g.add(chairStem);

  const chairSeat = createBeveledKonohaBlockMesh(0.98, 0.19, 0.88, chairMat, p, {
    bevel: 0.05,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  chairSeat.position.set(0, 0.94, -3.15);
  g.add(chairSeat);

  const chairBackFrame = createBeveledKonohaBlockMesh(1.06, 1.26, 0.14, pedestalMat, p, {
    bevel: 0.03,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  chairBackFrame.position.set(0, 1.54, -3.59);
  g.add(chairBackFrame);

  const chairBackPad = createBeveledKonohaBlockMesh(0.86, 1.06, 0.16, chairMat, p, {
    bevel: 0.045,
    cornerRadius: 0.12,
    noEdges: true,
  });
  chairBackPad.position.set(0, 1.54, -3.51);
  g.add(chairBackPad);

  for (const sx of [-0.48, 0.48]) {
    const armPost = createBeveledKonohaBlockMesh(0.09, 0.34, 0.1, pedestalMat, p, {
      bevel: 0.015,
      cornerRadius: 0.025,
      noEdges: true,
    });
    armPost.position.set(sx, 1.1, -2.93);
    g.add(armPost);

    const armRest = createBeveledKonohaBlockMesh(0.14, 0.09, 0.78, pedestalMat, p, {
      bevel: 0.024,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    armRest.position.set(sx, 1.26, -3.21);
    g.add(armRest);

    const throneFinial = createBeveledKonohaDrumMesh(0.048, 0.068, 0.1, accentMat, p, {
      radialSegments: 10,
      noEdges: true,
    });
    throneFinial.position.set(sx, 2.21, -3.59);
    g.add(throneFinial);
  }

  return g;
}

/**
 * Helper: Sculpted 3-Tier Open-Frame Academy Lecture Desks & Benches + Raised Stage & Podium
 */
export function buildVillageAcademyTiers(
  palettes: NarutoStudioPalettes,
  riserMat: THREE.Material,
  frameMat: THREE.Material,
  topMat: THREE.Material,
  accentMat: THREE.Material,
  scrollMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Village_Academy_Tiers_And_Podium';

  // Instructor dais stage & sculpted angled lectern podium
  const stage = createBeveledKonohaBlockMesh(7.45, 0.28, 2.3, riserMat, p, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  stage.position.set(0.35, 0.54, -3.95);
  g.add(stage);

  const podiumBase = createBeveledKonohaBlockMesh(1.32, 0.14, 0.92, frameMat, p, {
    bevel: 0.022,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  podiumBase.position.set(0.35, 0.74, -3.55);
  g.add(podiumBase);

  const podiumBody = createBeveledKonohaBlockMesh(1.12, 0.92, 0.72, topMat, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  podiumBody.position.set(0.35, 1.24, -3.55);
  g.add(podiumBody);

  const podiumEmblem = createBeveledKonohaDrumMesh(0.24, 0.24, 0.06, accentMat, p, {
    radialSegments: 16,
    noEdges: true,
  });
  podiumEmblem.rotation.x = Math.PI * 0.5;
  podiumEmblem.position.set(0.35, 1.28, -3.17);
  g.add(podiumEmblem);

  const podiumSlope = createBeveledKonohaBlockMesh(1.52, 0.12, 0.96, frameMat, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  podiumSlope.position.set(0.35, 1.74, -3.52);
  podiumSlope.rotation.x = 0.16;
  g.add(podiumSlope);

  const gradeBook = createBeveledKonohaBlockMesh(0.48, 0.07, 0.36, scrollMat, p, {
    bevel: 0.012,
    cornerRadius: 0.025,
    noEdges: true,
  });
  gradeBook.position.set(0.35, 1.84, -3.52);
  gradeBook.rotation.x = 0.16;
  g.add(gradeBook);

  // 3 stepped lecture tiers with open-frame student desks & benches
  for (let row = 0; row < 3; row++) {
    const tierH = row * 0.34;
    const rz = -0.85 + row * 2.15;
    const baseY = 0.42 + tierH;

    if (tierH > 0.01) {
      const riser = createBeveledKonohaBlockMesh(8.25, tierH, 1.98, riserMat, p, {
        bevel: 0.028,
        cornerRadius: 0.09,
        subtleEdges: true,
      });
      riser.position.set(0.35, 0.42 + tierH * 0.5, rz + 0.2);
      g.add(riser);
    }

    for (const side of [-1, 1]) {
      const dx = 0.35 + side * 2.22;
      for (const lx of [-1.52, 0, 1.52]) {
        const leg = createBeveledKonohaBlockMesh(0.11, 0.74, 0.56, frameMat, p, {
          bevel: 0.018,
          cornerRadius: 0.03,
          subtleEdges: true,
        });
        leg.position.set(dx + lx, baseY + 0.37, rz - 0.18);
        g.add(leg);
      }
      const cubby = createBeveledKonohaBlockMesh(3.26, 0.06, 0.48, frameMat, p, {
        bevel: 0.012,
        noEdges: true,
      });
      cubby.position.set(dx, baseY + 0.56, rz - 0.18);
      g.add(cubby);

      const deskTop = createBeveledKonohaBlockMesh(3.52, 0.1, 0.72, topMat, p, {
        bevel: 0.024,
        cornerRadius: 0.075,
        subtleEdges: true,
      });
      deskTop.position.set(dx, baseY + 0.76, rz - 0.18);
      g.add(deskTop);

      for (const lx of [-1.46, 0, 1.46]) {
        const bLeg = createBeveledKonohaBlockMesh(0.1, 0.44, 0.36, frameMat, p, {
          bevel: 0.015,
          cornerRadius: 0.025,
          subtleEdges: true,
        });
        bLeg.position.set(dx + lx, baseY + 0.22, rz + 0.52);
        g.add(bLeg);

        const backPost = createBeveledKonohaBlockMesh(0.08, 0.36, 0.08, frameMat, p, {
          bevel: 0.012,
          cornerRadius: 0.02,
          noEdges: true,
        });
        backPost.position.set(dx + lx, baseY + 0.62, rz + 0.68);
        g.add(backPost);
      }
      const benchSeat = createBeveledKonohaBlockMesh(3.48, 0.09, 0.44, topMat, p, {
        bevel: 0.02,
        cornerRadius: 0.07,
        subtleEdges: true,
      });
      benchSeat.position.set(dx, baseY + 0.45, rz + 0.52);
      g.add(benchSeat);

      const benchBackRail = createBeveledKonohaBlockMesh(3.48, 0.14, 0.07, topMat, p, {
        bevel: 0.018,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      benchBackRail.position.set(dx, baseY + 0.72, rz + 0.68);
      g.add(benchBackRail);

      for (const nx of [-0.95, 0.85]) {
        const notebook = createBeveledKonohaBlockMesh(0.42, 0.04, 0.32, PAPER_CREAM_MAT, p, {
          bevel: 0.008,
          cornerRadius: 0.02,
          noEdges: true,
        });
        notebook.position.set(dx + nx, baseY + 0.83, rz - 0.18);
        notebook.rotation.y = (row + side) * 0.1;
        g.add(notebook);
      }
    }
  }

  return g;
}

/**
 * Helper: Sculpted Crown-Molded Village Archive Shelf packed with rolled scrolls & brass knobs
 */
export function buildVillageScrollShelf(
  palettes: NarutoStudioPalettes,
  w: number,
  h: number,
  d: number,
  frameMat: THREE.Material,
  accentMat: THREE.Material,
  scrollMats: THREE.Material[],
): THREE.Group {
  const p = palettes.konoha;
  const shelf = new THREE.Group();
  shelf.name = 'Village_Scroll_Archive_Shelf';

  const basePlinth = createBeveledKonohaBlockMesh(w + 0.06, 0.16, d + 0.06, frameMat, p, {
    bevel: 0.02,
    cornerRadius: 0.045,
    subtleEdges: true,
  });
  basePlinth.position.set(0, 0.08, 0);
  shelf.add(basePlinth);

  const back = createBeveledKonohaBlockMesh(w - 0.04, h - 0.16, 0.08, frameMat, p, {
    bevel: 0.012,
    cornerRadius: 0.02,
    subtleEdges: true,
  });
  back.position.set(0, 0.08 + (h - 0.16) * 0.5, -d * 0.44);
  shelf.add(back);

  for (const sx of [-1, 1]) {
    const side = createBeveledKonohaBlockMesh(0.11, h - 0.14, d, frameMat, p, {
      bevel: 0.018,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    side.position.set(sx * (w * 0.5 - 0.055), 0.08 + (h - 0.14) * 0.5, 0);
    shelf.add(side);

    const kanaguCorner = createBeveledKonohaBlockMesh(0.14, 0.1, 0.1, accentMat, p, {
      bevel: 0.012,
      cornerRadius: 0.02,
      noEdges: true,
    });
    kanaguCorner.position.set(sx * (w * 0.5 + 0.02), h - 0.02, d * 0.5 + 0.04);
    shelf.add(kanaguCorner);
  }

  const crown = createBeveledKonohaBlockMesh(w + 0.16, 0.14, d + 0.14, accentMat, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  crown.position.set(0, h, 0.02);
  shelf.add(crown);

  for (let row = 0; row < 4; row++) {
    const ry = 0.2 + row * ((h - 0.36) / 4);
    const board = createBeveledKonohaBlockMesh(w - 0.04, 0.085, d, frameMat, p, {
      bevel: 0.014,
      cornerRadius: 0.02,
      subtleEdges: true,
    });
    board.position.set(0, ry, 0);
    shelf.add(board);

    for (let s = 0; s < 5; s++) {
      const sxPos = -w * 0.34 + s * (w * 0.17);
      const sc = createBeveledKonohaDrumMesh(
        0.075,
        0.075,
        d * 0.78,
        scrollMats[(row * 3 + s) % scrollMats.length],
        p,
        { radialSegments: 12, noEdges: true },
      );
      sc.rotation.x = Math.PI * 0.5;
      sc.position.set(sxPos, ry + 0.125, 0.02);
      shelf.add(sc);

      const knob = createBeveledKonohaDrumMesh(0.036, 0.042, 0.06, accentMat, p, {
        radialSegments: 10,
        noEdges: true,
      });
      knob.rotation.x = Math.PI * 0.5;
      knob.position.set(sxPos, ry + 0.125, d * 0.44);
      shelf.add(knob);
    }
  }
  return shelf;
}

/* ============================================================================
 * A. HIDDEN SAND (SUNAGAKURE) ENTERABLE INTERIORS (4 ROOMS)
 * ========================================================================== */

/**
 * 1. KAZEKAGE DOME OFFICE & COUNCIL CHAMBER (2x2 · H 5.15m)
 */
function buildInteriorSunaKazekageOffice(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const s = palettes.suna;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Suna_01_Kazekage_Office';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: s.sandstoneMesa,
    floorMat: s.sandPlaza,
    wallMat: s.adobeDome,
    wainscotMat: s.adobeDark,
    pillarMat: s.adobeDark,
    crownMat: s.cedarWood,
    accentMat: s.emeraldAccent,
    bracketMat: s.brassGold,
    domeRibs: true,
  });
  root.add(shell);

  // Arched desert porthole window alcoves along rear wall + Wind (風) Crest & saffron/teal drapes
  for (const wx of [-3.2, 3.2]) {
    const archFrame = createBeveledKonohaDrumMesh(1.02, 1.02, 0.22, s.adobeDark, p, {
      radialSegments: 20,
      subtleEdges: true,
    });
    archFrame.rotation.x = Math.PI * 0.5;
    archFrame.position.set(wx, 2.85, -5.24);
    root.add(archFrame);

    const glass = createBeveledKonohaDrumMesh(0.84, 0.84, 0.24, s.desertWindow, p, {
      radialSegments: 20,
      noEdges: true,
    });
    glass.rotation.x = Math.PI * 0.5;
    glass.position.set(wx, 2.85, -5.22);
    root.add(glass);
  }

  // Monumental Sunagakure Wind Crest medallion & saffron silk banners on rear center wall
  const crestBacking = createBeveledKonohaDrumMesh(0.92, 0.92, 0.14, s.brassGold, p, {
    radialSegments: 24,
    subtleEdges: true,
  });
  crestBacking.rotation.x = Math.PI * 0.5;
  crestBacking.position.set(0, 3.15, -5.22);
  root.add(crestBacking);

  const crestFace = createBeveledKonohaDrumMesh(0.76, 0.76, 0.16, s.windCrest, p, {
    radialSegments: 24,
    noEdges: true,
  });
  crestFace.rotation.x = Math.PI * 0.5;
  crestFace.position.set(0, 3.15, -5.2);
  root.add(crestFace);

  for (const bx of [-1.45, 1.45]) {
    const banner = createBeveledKonohaBlockMesh(0.68, 2.45, 0.07, s.saffronCloth, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    banner.position.set(bx, 2.82, -5.19);
    root.add(banner);
  }

  // Woven emerald & saffron desert runner carpet leading to Kazekage desk
  const carpetTrim = createBeveledKonohaBlockMesh(3.48, 0.03, 8.9, s.saffronCloth, p, {
    bevel: 0.01,
    cornerRadius: 0.14,
    noEdges: true,
  });
  carpetTrim.position.set(0, 0.435, 0.6);
  root.add(carpetTrim);

  const carpet = createBeveledKonohaBlockMesh(3.18, 0.045, 8.6, s.emeraldAccent, p, {
    bevel: 0.012,
    cornerRadius: 0.11,
    noEdges: true,
  });
  carpet.position.set(0, 0.445, 0.6);
  root.add(carpet);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Kazekage_Furniture_And_Props';

  // Kazekage Desk Ensemble with emerald-and-cream ceremonial Kazekage hat!
  const deskEnsemble = buildVillageKageDeskEnsemble(
    palettes,
    s.adobeDark,
    s.emeraldAccent,
    s.sandstoneMesa,
    s.brassGold,
    s.emeraldAccent,
    s.emeraldAccent,
  );
  furnGroup.add(deskEnsemble);

  // Iconic Gaara-style gourd sand vessel perched beside the Kazekage desk!
  const gourdPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.02),
    new THREE.Vector2(0.38, 0.22),
    new THREE.Vector2(0.22, 0.44),
    new THREE.Vector2(0.32, 0.66),
    new THREE.Vector2(0.16, 0.88),
    new THREE.Vector2(0.12, 0.96),
  ];
  const sandGourd = makeKonohaMesh(new THREE.LatheGeometry(gourdPts, 22), s.adobeDome, p, {
    subtleEdges: true,
    name: 'Kazekage_Sand_Gourd',
  });
  sandGourd.position.set(-1.68, 0.42, -2.85);
  furnGroup.add(sandGourd);

  const gourdSash = makeKonohaMesh(
    new THREE.TorusGeometry(0.23, 0.045, 10, 22),
    s.crimsonCloth,
    p,
    { noEdges: true },
  );
  gourdSash.rotation.x = Math.PI * 0.5;
  gourdSash.position.set(-1.68, 0.86, -2.85);
  furnGroup.add(gourdSash);

  // Flanking desert scroll archive shelves & ceramic scroll jars
  const shelfL = buildVillageScrollShelf(palettes, 2.2, 2.85, 0.62, s.adobeDark, s.brassGold, [
    s.emeraldAccent,
    s.saffronCloth,
    s.crimsonCloth,
    s.tealCloth,
  ]);
  shelfL.rotation.y = Math.PI * 0.5;
  shelfL.position.set(-4.72, 0.42, 2.55);
  furnGroup.add(shelfL);

  const shelfR = buildVillageScrollShelf(palettes, 2.2, 2.85, 0.62, s.adobeDark, s.brassGold, [
    s.saffronCloth,
    s.emeraldAccent,
    s.tealCloth,
    s.crimsonCloth,
  ]);
  shelfR.position.set(4.15, 0.42, -4.65);
  furnGroup.add(shelfR);

  // Right bay: Wind-Country Desert Oasis Tactical Relief Map Table + 4 brass lanterns
  for (const lx of [-0.78, 0.78]) {
    for (const lz of [-0.52, 0.52]) {
      const leg = createBeveledKonohaBlockMesh(0.14, 0.76, 0.14, s.adobeDark, p, {
        bevel: 0.02,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(2.95 + lx, 0.8, 2.15 + lz);
      furnGroup.add(leg);
    }
  }
  const mapTop = createBeveledKonohaBlockMesh(2.05, 0.14, 1.48, s.sandstoneMesa, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  mapTop.position.set(2.95, 1.24, 2.15);
  furnGroup.add(mapTop);

  const oasisPool = createBeveledKonohaDrumMesh(0.42, 0.46, 0.05, s.oasisWater, p, {
    radialSegments: 18,
    noEdges: true,
  });
  oasisPool.position.set(2.95, 1.33, 2.15);
  furnGroup.add(oasisPool);

  // Twin brass desert floor lanterns flanking the Kazekage desk
  const beacons: THREE.Object3D[] = [];
  for (const lx of [-2.85, 2.85]) {
    const lBase = createBeveledKonohaDrumMesh(0.24, 0.3, 0.34, s.brassGold, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    lBase.position.set(lx, 0.59, -2.35);
    furnGroup.add(lBase);

    const lGlow = createBeveledKonohaDrumMesh(0.18, 0.2, 0.78, s.lanternGlow, p, {
      radialSegments: 16,
      noEdges: true,
    });
    lGlow.position.set(lx, 1.14, -2.35);
    furnGroup.add(lGlow);
    beacons.push(lGlow);

    const lDome = createBeveledKonohaDrumMesh(0.08, 0.28, 0.22, s.brassGold, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    lDome.position.set(lx, 1.62, -2.35);
    furnGroup.add(lDome);

    const lFinial = makeKonohaMesh(new THREE.SphereGeometry(0.055, 10, 8), s.emeraldAccent, p, {
      noEdges: true,
    });
    lFinial.position.set(lx, 1.76, -2.35);
    furnGroup.add(lFinial);
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: beacons,
  };
}

/**
 * 2. SUNAGAKURE ACADEMY & PUPPETRY CLASSROOM (2x2 · H 5.05m)
 */
function buildInteriorSunaAcademyClassroom(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const s = palettes.suna;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Suna_02_Academy_Classroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.4,
    plinthMat: s.sandstoneMesa,
    floorMat: s.sandPlaza,
    wallMat: s.adobeDome,
    wainscotMat: s.adobeDark,
    pillarMat: s.adobeDark,
    crownMat: s.cedarWood,
    accentMat: s.saffronCloth,
    bracketMat: s.brassGold,
    domeRibs: true,
  });
  root.add(shell);

  // Rear desert blackboard with Wind-Style & Puppet-Joint diagrams + chalk tray
  const boardFrame = createBeveledKonohaBlockMesh(6.8, 1.96, 0.16, s.adobeDark, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  boardFrame.position.set(0.35, 2.58, -5.2);
  root.add(boardFrame);

  const boardTray = createBeveledKonohaBlockMesh(6.92, 0.1, 0.28, s.brassGold, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  boardTray.position.set(0.35, 1.62, -5.12);
  root.add(boardTray);

  const boardSlate = createBeveledKonohaBlockMesh(6.46, 1.64, 0.18, CHALK_SLATE_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  boardSlate.position.set(0.35, 2.58, -5.18);
  root.add(boardSlate);

  // Arched desert windows along the left wall
  for (const wz of [-2.4, 0.4, 3.2]) {
    const winFrame = createBeveledKonohaDrumMesh(0.92, 0.92, 0.2, s.adobeDark, p, {
      radialSegments: 18,
      subtleEdges: true,
    });
    winFrame.rotation.z = Math.PI * 0.5;
    winFrame.position.set(-5.22, 2.75, wz);
    root.add(winFrame);

    const winGlass = createBeveledKonohaDrumMesh(0.76, 0.76, 0.22, s.desertWindow, p, {
      radialSegments: 18,
      noEdges: true,
    });
    winGlass.rotation.z = Math.PI * 0.5;
    winGlass.position.set(-5.2, 2.75, wz);
    root.add(winGlass);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Academy_Desks_And_Puppet_Instructor_Rig';

  const tiers = buildVillageAcademyTiers(
    palettes,
    s.sandstoneMesa,
    s.adobeDark,
    s.cedarWood,
    s.brassGold,
    s.emeraldAccent,
  );
  furnGroup.add(tiers);

  // Articulated Combat Puppet Teaching Mannequin mounted on stage left for Sunagakure Puppetry class!
  const puppetBase = createBeveledKonohaDrumMesh(0.42, 0.48, 0.14, s.brassGold, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  puppetBase.position.set(-2.45, 0.74, -3.75);
  furnGroup.add(puppetBase);

  const puppetStand = createBeveledKonohaDrumMesh(0.06, 0.07, 1.25, s.ironDark, p, {
    radialSegments: 10,
    noEdges: true,
  });
  puppetStand.position.set(-2.45, 1.38, -3.75);
  furnGroup.add(puppetStand);

  const puppetTorso = createBeveledKonohaDrumMesh(0.24, 0.2, 0.72, s.adobeDark, p, {
    radialSegments: 14,
    subtleEdges: true,
    name: 'Academy_Teaching_Puppet_Mannequin',
  });
  puppetTorso.position.set(-2.45, 1.62, -3.75);
  furnGroup.add(puppetTorso);

  const puppetCloak = createBeveledKonohaBlockMesh(0.56, 0.52, 0.34, s.crimsonCloth, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    noEdges: true,
  });
  puppetCloak.position.set(-2.45, 1.62, -3.75);
  furnGroup.add(puppetCloak);

  const puppetHead = makeKonohaMesh(new THREE.SphereGeometry(0.18, 14, 12), s.adobeLight, p, {
    noEdges: true,
  });
  puppetHead.position.set(-2.45, 2.14, -3.75);
  furnGroup.add(puppetHead);

  for (const sx of [-1, 1]) {
    const pArm = createBeveledKonohaDrumMesh(0.055, 0.05, 0.64, s.adobeDark, p, {
      radialSegments: 10,
      noEdges: true,
    });
    pArm.position.set(-2.45 + sx * 0.36, 1.64, -3.65);
    pArm.rotation.z = sx * 0.45;
    furnGroup.add(pArm);
  }

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 3. SAND MISSION HALL & PUPPET BRIGADE ARMORY (2x2 · H 5.1m)
 */
function buildInteriorSunaPuppetWorkshopHall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const s = palettes.suna;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Suna_03_Puppet_Workshop_And_Mission_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: s.sandstoneMesa,
    floorMat: s.sandPlaza,
    wallMat: s.adobeDome,
    wainscotMat: s.adobeDark,
    pillarMat: s.adobeDark,
    crownMat: s.cedarWood,
    accentMat: s.tealCloth,
    bracketMat: s.brassGold,
    domeRibs: true,
  });
  root.add(shell);

  // Left-wall Wind-Corps Mission Board & Rear Puppet Brigade Banner
  const boardFrame = createBeveledKonohaBlockMesh(0.18, 2.25, 4.8, s.adobeDark, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  boardFrame.position.set(-5.18, 2.55, 0.3);
  root.add(boardFrame);

  const boardCanvas = createBeveledKonohaBlockMesh(0.2, 1.95, 4.45, s.sandPlaza, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  boardCanvas.position.set(-5.15, 2.55, 0.3);
  root.add(boardCanvas);

  const signPlaque = createBeveledKonohaBlockMesh(3.2, 0.95, 0.16, s.signPuppet, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  signPlaque.position.set(0, 3.45, -5.2);
  root.add(signPlaque);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Workshop_Benches_And_Puppet_Rigs';

  // Rear paneled mission & puppet-parts counter
  const counterBase = createBeveledKonohaBlockMesh(7.4, 1.02, 1.28, s.adobeDark, p, {
    bevel: 0.032,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  counterBase.position.set(0.35, 0.92, -2.15);
  furnGroup.add(counterBase);

  for (const px of [-2.1, 0.35, 2.8]) {
    const bay = createBeveledKonohaBlockMesh(1.95, 0.7, 0.08, s.tealCloth, p, {
      bevel: 0.018,
      cornerRadius: 0.05,
      noEdges: true,
    });
    bay.position.set(px, 0.92, -1.5);
    furnGroup.add(bay);
  }

  const counterTop = createBeveledKonohaBlockMesh(7.76, 0.15, 1.62, s.sandstoneMesa, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  counterTop.position.set(0.35, 1.48, -2.15);
  furnGroup.add(counterTop);

  // Central Octagonal Puppet-Assembly Rigging Workbench with glowing cyan chakra threads!
  const benchPed = createBeveledKonohaDrumMesh(1.22, 1.38, 0.78, s.adobeDark, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  benchPed.position.set(-0.65, 0.81, 1.45);
  furnGroup.add(benchPed);

  const benchTop = createBeveledKonohaDrumMesh(1.56, 1.52, 0.16, s.cedarWood, p, {
    radialSegments: 8,
    subtleEdges: true,
    name: 'Puppet_Brigade_Assembly_Table',
  });
  benchTop.position.set(-0.65, 1.26, 1.45);
  furnGroup.add(benchTop);

  // Puppet torso & glowing cyan chakra thread gantry on workbench
  const rigTorso = createBeveledKonohaBlockMesh(0.88, 0.34, 0.52, s.crimsonCloth, p, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  rigTorso.position.set(-0.65, 1.48, 1.45);
  furnGroup.add(rigTorso);

  const threadHalo = makeKonohaMesh(
    new THREE.TorusGeometry(0.74, 0.032, 10, 26),
    CYAN_CHAKRA_GLOW,
    p,
    { noEdges: true },
  );
  threadHalo.rotation.x = Math.PI * 0.5;
  threadHalo.position.set(-0.65, 1.62, 1.45);
  furnGroup.add(threadHalo);

  // Right bay: Giant Folding Iron Fan (Temari's Tessen) & Puppet Spare-Part Rack
  const fanRack = buildVillageScrollShelf(palettes, 2.3, 2.65, 0.62, s.adobeDark, s.brassGold, [
    s.saffronCloth,
    s.emeraldAccent,
    s.crimsonCloth,
  ]);
  fanRack.rotation.y = -Math.PI * 0.5;
  fanRack.position.set(4.55, 0.42, 1.35);
  furnGroup.add(fanRack);

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [threadHalo],
  };
}

/**
 * 4. SAND OASIS TEAHOUSE & SHINOBI QUARTERS (2x1 · H 4.45m)
 */
function buildInteriorSunaOasisTeahouseQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const s = palettes.suna;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Suna_04_Oasis_Teahouse_And_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: s.sandstoneMesa,
    floorMat: s.sandPlaza,
    wallMat: s.adobeDome,
    wainscotMat: s.adobeDark,
    pillarMat: s.adobeDark,
    crownMat: s.cedarWood,
    accentMat: s.saffronCloth,
    bracketMat: s.brassGold,
    domeRibs: true,
  });
  root.add(shell);

  // Striped desert bazaar valance awning over the left tea counter
  const valance = createBeveledKonohaBlockMesh(4.95, 0.42, 0.44, s.awningStripe, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  valance.position.set(-2.35, 3.28, -2.18);
  root.add(valance);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Teahouse_Counter_And_Safehouse_Alcove';

  // Left bay: Curved Adobe & Teal-Tile Desert Tea Bar Counter + Brass Samovar + 4-Legged Stools
  const teaBar = createBeveledKonohaBlockMesh(4.85, 0.98, 0.78, s.adobeDark, p, {
    bevel: 0.032,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  teaBar.position.set(-2.35, 0.9, 0.25);
  furnGroup.add(teaBar);

  const teaBarTop = createBeveledKonohaBlockMesh(5.12, 0.14, 1.02, s.emeraldAccent, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  teaBarTop.position.set(-2.35, 1.44, 0.25);
  furnGroup.add(teaBarTop);

  // LatheGeometry Brass Desert Tea Samovar Urn on counter
  const samovarPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.02),
    new THREE.Vector2(0.12, 0.12),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.18, 0.46),
    new THREE.Vector2(0.08, 0.56),
  ];
  const samovar = makeKonohaMesh(new THREE.LatheGeometry(samovarPts, 20), s.brassGold, p, {
    noEdges: true,
  });
  samovar.position.set(-3.45, 1.5, 0.25);
  furnGroup.add(samovar);

  for (let st = 0; st < 4; st++) {
    const sx = -4.15 + st * 1.18;
    const seat = createBeveledKonohaDrumMesh(0.28, 0.28, 0.11, s.saffronCloth, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    seat.position.set(sx, 0.96, 1.25);
    furnGroup.add(seat);

    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
      const leg = createBeveledKonohaDrumMesh(0.036, 0.042, 0.54, s.adobeDark, p, {
        radialSegments: 8,
        noEdges: true,
      });
      leg.position.set(sx + Math.cos(la) * 0.16, 0.67, 1.25 + Math.sin(la) * 0.16);
      furnGroup.add(leg);
    }
  }

  // Right bay: Shinobi Desert Quarters with Saffron Rug, Futon Bed, Low Table & Cushions
  const rug = createBeveledKonohaBlockMesh(4.15, 0.05, 3.85, s.saffronCloth, p, {
    bevel: 0.015,
    cornerRadius: 0.14,
    noEdges: true,
  });
  rug.position.set(2.95, 0.44, 0.1);
  furnGroup.add(rug);

  const futon = createBeveledKonohaBlockMesh(1.85, 0.24, 2.45, PAPER_CREAM_MAT, p, {
    bevel: 0.07,
    cornerRadius: 0.2,
    subtleEdges: true,
  });
  futon.position.set(3.85, 0.56, -0.35);
  furnGroup.add(futon);

  const quilt = createBeveledKonohaBlockMesh(1.78, 0.22, 1.72, s.tealCloth, p, {
    bevel: 0.075,
    cornerRadius: 0.2,
    noEdges: true,
  });
  quilt.position.set(3.85, 0.68, 0.02);
  furnGroup.add(quilt);

  const bolster = createBeveledKonohaDrumMesh(0.12, 0.12, 0.88, s.saffronCloth, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(3.85, 0.78, -1.15);
  furnGroup.add(bolster);

  // Low 4-legged desert tea table & tufted cushions
  for (const lx of [-0.52, 0.52]) {
    for (const lz of [-0.36, 0.36]) {
      const leg = createBeveledKonohaBlockMesh(0.1, 0.42, 0.1, s.adobeDark, p, {
        bevel: 0.018,
        cornerRadius: 0.03,
        subtleEdges: true,
      });
      leg.position.set(1.75 + lx, 0.63, 0.35 + lz);
      furnGroup.add(leg);
    }
  }
  const lowTop = createBeveledKonohaBlockMesh(1.38, 0.1, 0.96, s.cedarWood, p, {
    bevel: 0.026,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  lowTop.position.set(1.75, 0.88, 0.35);
  furnGroup.add(lowTop);

  for (const cz of [-0.45, 1.15]) {
    const cush = createBeveledKonohaBlockMesh(0.64, 0.15, 0.64, s.crimsonCloth, p, {
      bevel: 0.05,
      cornerRadius: 0.14,
      noEdges: true,
    });
    cush.position.set(1.75, 0.52, cz);
    furnGroup.add(cush);
  }

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/* ============================================================================
 * B. HIDDEN MIST (KIRIGAKURE) ENTERABLE INTERIORS (4 ROOMS)
 * ========================================================================== */

/**
 * 5. MIZUKAGE CITADEL COUNCIL & MIST CHAMBER (2x2 · H 5.15m)
 */
function buildInteriorKiriMizukageOffice(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const k = palettes.kiri;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kiri_01_Mizukage_Office';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: k.concreteDark,
    floorMat: k.stonePath,
    wallMat: k.concreteTower,
    wainscotMat: k.steelDark,
    pillarMat: k.steelDark,
    crownMat: k.indigoRoof,
    accentMat: k.plumRoof,
    bracketMat: k.steelTrim,
  });
  root.add(shell);

  // Frosted mullioned mist windows & Water (水) Crest flanked by silver wave banners
  for (const wx of [-3.2, 3.2]) {
    const winFrame = createBeveledKonohaBlockMesh(2.2, 2.25, 0.18, k.steelDark, p, {
      bevel: 0.025,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    winFrame.position.set(wx, 2.85, -5.22);
    root.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(1.94, 1.98, 0.2, k.windowGrid, p, {
      bevel: 0.012,
      noEdges: true,
    });
    winPane.position.set(wx, 2.85, -5.2);
    root.add(winPane);
  }

  const waterMedallion = createBeveledKonohaDrumMesh(0.88, 0.88, 0.16, k.waterCrest, p, {
    radialSegments: 24,
    subtleEdges: true,
  });
  waterMedallion.rotation.x = Math.PI * 0.5;
  waterMedallion.position.set(0, 3.18, -5.2);
  root.add(waterMedallion);

  for (const bx of [-1.48, 1.48]) {
    const banner = createBeveledKonohaBlockMesh(0.7, 2.5, 0.07, k.bannerSilver, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    banner.position.set(bx, 2.82, -5.19);
    root.add(banner);
  }

  // Deep teal & indigo runner carpet
  const carpetTrim = createBeveledKonohaBlockMesh(3.45, 0.03, 8.9, k.plumRoof, p, {
    bevel: 0.01,
    cornerRadius: 0.14,
    noEdges: true,
  });
  carpetTrim.position.set(0, 0.435, 0.6);
  root.add(carpetTrim);

  const carpet = createBeveledKonohaBlockMesh(3.18, 0.044, 8.6, k.norenTeal, p, {
    bevel: 0.012,
    cornerRadius: 0.11,
    noEdges: true,
  });
  carpet.position.set(0, 0.445, 0.6);
  root.add(carpet);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Mizukage_Furniture_And_Props';

  const deskEnsemble = buildVillageKageDeskEnsemble(
    palettes,
    k.steelDark,
    k.norenTeal,
    k.concreteLight,
    k.steelTrim,
    k.indigoRoof,
    k.indigoRoof,
  );
  furnGroup.add(deskEnsemble);

  // Flanking Mist Scroll Archive Shelves
  const shelfL = buildVillageScrollShelf(palettes, 2.2, 2.85, 0.62, k.steelDark, k.steelTrim, [
    k.norenTeal,
    k.plumRoof,
    k.indigoRoof,
  ]);
  shelfL.rotation.y = Math.PI * 0.5;
  shelfL.position.set(-4.72, 0.42, 2.55);
  furnGroup.add(shelfL);

  const shelfR = buildVillageScrollShelf(palettes, 2.2, 2.85, 0.62, k.steelDark, k.steelTrim, [
    k.indigoRoof,
    k.norenTeal,
    k.plumRoof,
  ]);
  shelfR.position.set(4.15, 0.42, -4.65);
  furnGroup.add(shelfR);

  // Right bay: Water-Country Archipelago Naval Strategy Table with glowing canal-water surface
  for (const lx of [-0.82, 0.82]) {
    for (const lz of [-0.54, 0.54]) {
      const leg = createBeveledKonohaBlockMesh(0.14, 0.78, 0.14, k.steelDark, p, {
        bevel: 0.02,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(2.95 + lx, 0.81, 2.15 + lz);
      furnGroup.add(leg);
    }
  }
  const navalRim = createBeveledKonohaBlockMesh(2.15, 0.16, 1.54, k.steelDark, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  navalRim.position.set(2.95, 1.25, 2.15);
  furnGroup.add(navalRim);

  const navalSea = createBeveledKonohaBlockMesh(1.88, 0.06, 1.28, k.canalWater, p, {
    bevel: 0.012,
    cornerRadius: 0.08,
    noEdges: true,
  });
  navalSea.position.set(2.95, 1.33, 2.15);
  furnGroup.add(navalSea);

  // Twin coastal fog-beacon floor lanterns flanking the Mizukage desk
  const beacons: THREE.Object3D[] = [];
  for (const lx of [-2.85, 2.85]) {
    const lBase = createBeveledKonohaDrumMesh(0.24, 0.3, 0.36, k.steelDark, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    lBase.position.set(lx, 0.6, -2.35);
    furnGroup.add(lBase);

    const lGlow = createBeveledKonohaDrumMesh(0.18, 0.18, 0.78, k.lanternGlow, p, {
      radialSegments: 16,
      noEdges: true,
    });
    lGlow.position.set(lx, 1.15, -2.35);
    furnGroup.add(lGlow);
    beacons.push(lGlow);

    const lCap = createBeveledKonohaDrumMesh(0.28, 0.24, 0.14, k.plumRoof, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    lCap.position.set(lx, 1.6, -2.35);
    furnGroup.add(lCap);
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: beacons,
  };
}

/**
 * 6. KIRIGAKURE MIST ACADEMY & SWORDSMANSHIP CLASSROOM (2x2 · H 5.05m)
 */
function buildInteriorKiriAcademyClassroom(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const k = palettes.kiri;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kiri_02_Academy_Classroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.4,
    plinthMat: k.concreteDark,
    floorMat: k.stonePath,
    wallMat: k.concreteTower,
    wainscotMat: k.steelDark,
    pillarMat: k.steelDark,
    crownMat: k.indigoRoof,
    accentMat: k.norenTeal,
    bracketMat: k.steelTrim,
  });
  root.add(shell);

  // Rear steel-framed slate blackboard with Seven Ninja Swordsmen blade diagram
  const boardFrame = createBeveledKonohaBlockMesh(6.8, 1.96, 0.16, k.steelDark, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  boardFrame.position.set(0.35, 2.58, -5.2);
  root.add(boardFrame);

  const boardTray = createBeveledKonohaBlockMesh(6.92, 0.1, 0.28, k.steelTrim, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  boardTray.position.set(0.35, 1.62, -5.12);
  root.add(boardTray);

  const boardSlate = createBeveledKonohaBlockMesh(6.46, 1.64, 0.18, DARK_SLATE_BOARD_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  boardSlate.position.set(0.35, 2.58, -5.18);
  root.add(boardSlate);

  for (const wz of [-2.4, 0.4, 3.2]) {
    const winFrame = createBeveledKonohaBlockMesh(0.18, 2.15, 2.1, k.steelDark, p, {
      bevel: 0.024,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    winFrame.position.set(-5.22, 2.75, wz);
    root.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(0.2, 1.9, 1.85, k.windowGrid, p, {
      bevel: 0.012,
      noEdges: true,
    });
    winPane.position.set(-5.2, 2.75, wz);
    root.add(winPane);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Academy_Desks_And_Seven_Swords_Display';

  const tiers = buildVillageAcademyTiers(
    palettes,
    k.concreteDark,
    k.steelDark,
    k.woodTimber,
    k.steelTrim,
    k.norenTeal,
  );
  furnGroup.add(tiers);

  // Seven Ninja Swordsmen Greatsword Teaching Display Rack on stage left (Kubikiribōchō & Samehada replicas!)
  const rackBase = createBeveledKonohaBlockMesh(1.48, 0.14, 0.56, k.steelDark, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rackBase.position.set(-2.35, 0.75, -3.75);
  furnGroup.add(rackBase);

  for (const sx of [-0.52, 0.52]) {
    const post = createBeveledKonohaBlockMesh(0.12, 1.45, 0.28, k.steelDark, p, {
      bevel: 0.018,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    post.position.set(-2.35 + sx, 1.44, -3.75);
    furnGroup.add(post);
  }

  // Kubikiribōchō Executioner's Blade silhouette on upper rack tier
  const execBlade = createBeveledKonohaBlockMesh(1.62, 0.28, 0.05, k.steelTrim, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    subtleEdges: true,
    name: 'Academy_Seven_Swords_Replica',
  });
  execBlade.position.set(-2.35, 1.88, -3.65);
  furnGroup.add(execBlade);

  // Bandaged Samehada Sharkskin Greatsword on lower rack tier
  const samehada = createBeveledKonohaDrumMesh(0.12, 0.16, 1.54, k.indigoRoof, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  samehada.rotation.z = Math.PI * 0.5;
  samehada.position.set(-2.35, 1.32, -3.65);
  furnGroup.add(samehada);

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 7. MIST ANBU MISSION HALL & SEVEN BLADES ARMORY (2x2 · H 5.1m)
 */
function buildInteriorKiriSwordsmenArmoryHall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const k = palettes.kiri;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kiri_03_Swordsmen_Armory_And_Mission_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: k.concreteDark,
    floorMat: k.stonePath,
    wallMat: k.concreteTower,
    wainscotMat: k.steelDark,
    pillarMat: k.steelDark,
    crownMat: k.plumRoof,
    accentMat: k.indigoRoof,
    bracketMat: k.steelTrim,
  });
  root.add(shell);

  // Hunter-Nin Bingo Book Bounty Wall on Left + Armory Plaque on Rear
  const bingoFrame = createBeveledKonohaBlockMesh(0.18, 2.25, 4.85, k.steelDark, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  bingoFrame.position.set(-5.18, 2.55, 0.3);
  root.add(bingoFrame);

  const bingoBoard = createBeveledKonohaBlockMesh(0.2, 1.96, 4.5, k.concreteLight, p, {
    bevel: 0.012,
    noEdges: true,
  });
  bingoBoard.position.set(-5.15, 2.55, 0.3);
  root.add(bingoBoard);

  const armoryPlaque = createBeveledKonohaBlockMesh(3.2, 0.94, 0.16, k.signArmory, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  armoryPlaque.position.set(0, 3.45, -5.2);
  root.add(armoryPlaque);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Armory_Counter_And_Water_Chakra_Pool';

  // Rear armored mission counter
  const counterBase = createBeveledKonohaBlockMesh(7.4, 1.02, 1.28, k.steelDark, p, {
    bevel: 0.032,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  counterBase.position.set(0.35, 0.92, -2.15);
  furnGroup.add(counterBase);

  const counterTop = createBeveledKonohaBlockMesh(7.76, 0.15, 1.62, k.concreteLight, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  counterTop.position.set(0.35, 1.48, -2.15);
  furnGroup.add(counterTop);

  // Foreground Sunken Water-Chakra Reflection Training Basin with 4-Rail Coping Rim & Stepping Stones!
  const poolCurb = createBeveledKonohaBlockMesh(4.2, 0.22, 2.65, k.concreteDark, p, {
    bevel: 0.035,
    cornerRadius: 0.18,
    subtleEdges: true,
    name: 'Mist_Water_Chakra_Basin',
  });
  poolCurb.position.set(-0.65, 0.52, 1.55);
  furnGroup.add(poolCurb);

  const poolWater = createBeveledKonohaBlockMesh(3.88, 0.07, 2.32, k.canalWater, p, {
    bevel: 0.015,
    cornerRadius: 0.12,
    noEdges: true,
  });
  poolWater.position.set(-0.65, 0.62, 1.55);
  furnGroup.add(poolWater);

  for (const rz of [-1.26, 1.26]) {
    const railFB = createBeveledKonohaBlockMesh(4.32, 0.07, 0.2, k.steelTrim, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railFB.position.set(-0.65, 0.64, 1.55 + rz);
    furnGroup.add(railFB);
  }
  for (const rx of [-2.03, 2.03]) {
    const railLR = createBeveledKonohaBlockMesh(0.2, 0.07, 2.76, k.steelTrim, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railLR.position.set(-0.65 + rx, 0.64, 1.55);
    furnGroup.add(railLR);
  }

  for (const sx of [-1.05, 0, 1.05]) {
    const stepStone = createBeveledKonohaDrumMesh(0.34, 0.38, 0.14, k.stonePath, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    stepStone.position.set(-0.65 + sx, 0.66, 1.55);
    furnGroup.add(stepStone);
  }

  // Right bay: Mist Blade Armory Shelf
  const bladeShelf = buildVillageScrollShelf(palettes, 2.35, 2.75, 0.62, k.steelDark, k.steelTrim, [
    k.norenTeal,
    k.indigoRoof,
    k.plumRoof,
  ]);
  bladeShelf.rotation.y = -Math.PI * 0.5;
  bladeShelf.position.set(4.55, 0.42, 1.35);
  furnGroup.add(bladeShelf);

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 8. MIST CANAL IZAKAYA & SHINOBI QUARTERS (2x1 · H 4.45m)
 */
function buildInteriorKiriMistIzakayaQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const k = palettes.kiri;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kiri_04_Mist_Izakaya_And_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: k.concreteDark,
    floorMat: k.stonePath,
    wallMat: k.concreteTower,
    wainscotMat: k.steelDark,
    pillarMat: k.steelDark,
    crownMat: k.indigoRoof,
    accentMat: k.norenTeal,
    bracketMat: k.steelTrim,
  });
  root.add(shell);

  // Hanging Teal Noren Flaps over the left Izakaya bar
  for (let n = 0; n < 4; n++) {
    const flap = createBeveledKonohaBlockMesh(1.08, 0.68, 0.06, k.norenTeal, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    flap.position.set(-4.05 + n * 1.16, 3.25, 0.25);
    root.add(flap);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Izakaya_Counter_And_Safehouse';

  // Left bay: Coastal Izakaya Seafood & Broth Bar + Steaming Cauldrons + 4-Legged Stools
  const barBase = createBeveledKonohaBlockMesh(4.9, 0.98, 0.76, k.steelDark, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  barBase.position.set(-2.35, 0.9, 0.25);
  furnGroup.add(barBase);

  const barTop = createBeveledKonohaBlockMesh(5.16, 0.14, 1.0, k.woodTimber, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  barTop.position.set(-2.35, 1.44, 0.25);
  furnGroup.add(barTop);

  for (const px of [-3.35, -1.65]) {
    const pot = createBeveledKonohaDrumMesh(0.36, 0.32, 0.44, k.steelDark, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    pot.position.set(px, 1.66, 0.22);
    furnGroup.add(pot);
  }

  for (let st = 0; st < 4; st++) {
    const sx = -4.15 + st * 1.18;
    const seat = createBeveledKonohaDrumMesh(0.28, 0.28, 0.11, k.indigoRoof, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    seat.position.set(sx, 0.96, 1.25);
    furnGroup.add(seat);

    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
      const leg = createBeveledKonohaDrumMesh(0.036, 0.042, 0.54, k.steelDark, p, {
        radialSegments: 8,
        noEdges: true,
      });
      leg.position.set(sx + Math.cos(la) * 0.16, 0.67, 1.25 + Math.sin(la) * 0.16);
      furnGroup.add(leg);
    }
  }

  // Right bay: Raised Coastal Shinobi Quarters with Indigo Futon, Kneehole Weapon Desk & Lantern
  const tatamiDeck = createBeveledKonohaBlockMesh(4.15, 0.16, 3.85, k.woodTimber, p, {
    bevel: 0.025,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  tatamiDeck.position.set(2.95, 0.48, 0.1);
  furnGroup.add(tatamiDeck);

  const futon = createBeveledKonohaBlockMesh(1.85, 0.24, 2.45, PAPER_CREAM_MAT, p, {
    bevel: 0.07,
    cornerRadius: 0.2,
    subtleEdges: true,
  });
  futon.position.set(3.85, 0.66, -0.35);
  furnGroup.add(futon);

  const quilt = createBeveledKonohaBlockMesh(1.78, 0.22, 1.72, k.indigoRoof, p, {
    bevel: 0.075,
    cornerRadius: 0.2,
    noEdges: true,
  });
  quilt.position.set(3.85, 0.78, 0.02);
  furnGroup.add(quilt);

  const bolster = createBeveledKonohaDrumMesh(0.12, 0.12, 0.88, k.norenTeal, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(3.85, 0.88, -1.15);
  furnGroup.add(bolster);

  // Kneehole weapon maintenance desk on center-right with right support legs
  const deskPed = createBeveledKonohaBlockMesh(0.62, 0.78, 0.86, k.steelDark, p, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  deskPed.position.set(1.35, 0.92, -1.25);
  furnGroup.add(deskPed);

  for (const lz of [-1.6, -0.9]) {
    const rightLeg = createBeveledKonohaBlockMesh(0.11, 0.78, 0.11, k.steelDark, p, {
      bevel: 0.016,
      subtleEdges: true,
    });
    rightLeg.position.set(2.42, 0.92, lz);
    furnGroup.add(rightLeg);
  }

  const deskTop = createBeveledKonohaBlockMesh(1.62, 0.12, 0.94, k.woodTimber, p, {
    bevel: 0.026,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  deskTop.position.set(1.75, 1.36, -1.25);
  furnGroup.add(deskTop);

  const lamp = createBeveledKonohaDrumMesh(0.16, 0.2, 0.44, k.lanternGlow, p, {
    radialSegments: 14,
    noEdges: true,
  });
  lamp.position.set(1.25, 1.62, -1.28);
  furnGroup.add(lamp);

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [lamp],
  };
}

/* ============================================================================
 * C. HIDDEN CLOUD (KUMOGAKURE) ENTERABLE INTERIORS (4 ROOMS)
 * ========================================================================== */

/**
 * 9. RAIKAGE SUMMIT OFFICE & POWER GYM CHAMBER (2x2 · H 5.2m)
 */
function buildInteriorKumoRaikageOffice(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const c = palettes.kumo;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kumo_01_Raikage_Office';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.55,
    plinthMat: c.steelDark,
    floorMat: c.plazaStone,
    wallMat: c.steelHull,
    wainscotMat: c.steelDark,
    pillarMat: c.steelDark,
    crownMat: c.steelTrim,
    accentMat: c.raikageGold,
    bracketMat: c.raikageGold,
  });
  root.add(shell);

  // Panoramic alpine curtain-wall windows + Raikage (雷) Lightning Crest & Cobalt banners
  for (const wx of [-3.2, 3.2]) {
    const winFrame = createBeveledKonohaBlockMesh(2.35, 2.35, 0.18, c.steelDark, p, {
      bevel: 0.025,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    winFrame.position.set(wx, 2.85, -5.22);
    root.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(2.08, 2.08, 0.2, c.windowGrid, p, {
      bevel: 0.012,
      noEdges: true,
    });
    winPane.position.set(wx, 2.85, -5.2);
    root.add(winPane);
  }

  const raikageCrest = createBeveledKonohaDrumMesh(0.92, 0.92, 0.16, c.raikageCrest, p, {
    radialSegments: 24,
    subtleEdges: true,
  });
  raikageCrest.rotation.x = Math.PI * 0.5;
  raikageCrest.position.set(0, 3.18, -5.2);
  root.add(raikageCrest);

  for (const bx of [-1.48, 1.48]) {
    const banner = createBeveledKonohaBlockMesh(0.7, 2.5, 0.07, c.cobaltBadge, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    banner.position.set(bx, 2.82, -5.19);
    root.add(banner);
  }

  // Cerulean & gold runner carpet leading to the Raikage desk
  const carpetTrim = createBeveledKonohaBlockMesh(3.48, 0.03, 8.9, c.raikageGold, p, {
    bevel: 0.01,
    cornerRadius: 0.14,
    noEdges: true,
  });
  carpetTrim.position.set(0, 0.435, 0.6);
  root.add(carpetTrim);

  const carpet = createBeveledKonohaBlockMesh(3.2, 0.044, 8.6, c.ceruleanCarpet, p, {
    bevel: 0.012,
    cornerRadius: 0.11,
    noEdges: true,
  });
  carpet.position.set(0, 0.445, 0.6);
  root.add(carpet);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Raikage_Desk_And_Power_Gym_Weights';

  const deskEnsemble = buildVillageKageDeskEnsemble(
    palettes,
    c.steelDark,
    c.cobaltBadge,
    c.brushedDeskSteel,
    c.raikageGold,
    c.crimsonLeather,
    c.raikageGold,
  );
  furnGroup.add(deskEnsemble);

  // Canon Ay / Fourth Raikage Power-Gym Zone on Right: Green Gym Mat + Heavy Iron Barbell & Dumbbells!
  const gymMat = createBeveledKonohaBlockMesh(3.45, 0.055, 3.25, c.gymMatGreen, p, {
    bevel: 0.018,
    cornerRadius: 0.14,
    subtleEdges: true,
    name: 'Raikage_Office_Gym_Mat',
  });
  gymMat.position.set(3.15, 0.45, 1.75);
  furnGroup.add(gymMat);

  // Heavy Olympic Iron Barbell with triple weight plates on each end
  const barbellBar = createBeveledKonohaDrumMesh(0.042, 0.042, 2.45, c.brushedDeskSteel, p, {
    radialSegments: 12,
    noEdges: true,
  });
  barbellBar.rotation.z = Math.PI * 0.5;
  barbellBar.position.set(3.15, 0.88, 1.45);
  furnGroup.add(barbellBar);

  for (const sx of [-1, 1]) {
    for (let pl = 0; pl < 3; pl++) {
      const r = 0.42 - pl * 0.06;
      const plate = createBeveledKonohaDrumMesh(r, r, 0.09, c.ironWeight, p, {
        radialSegments: 18,
        subtleEdges: true,
      });
      plate.rotation.z = Math.PI * 0.5;
      plate.position.set(3.15 + sx * (0.82 + pl * 0.11), 0.88, 1.45);
      furnGroup.add(plate);
    }
  }

  // Pair of massive Raikage dumbbells in front of the barbell
  for (const dx of [2.45, 3.85]) {
    const handle = createBeveledKonohaDrumMesh(0.038, 0.038, 0.58, c.brushedDeskSteel, p, {
      radialSegments: 10,
      noEdges: true,
    });
    handle.rotation.x = Math.PI * 0.5;
    handle.position.set(dx, 0.68, 2.65);
    furnGroup.add(handle);

    for (const dz of [-0.22, 0.22]) {
      const bell = createBeveledKonohaDrumMesh(0.22, 0.22, 0.12, c.ironWeight, p, {
        radialSegments: 14,
        subtleEdges: true,
      });
      bell.rotation.x = Math.PI * 0.5;
      bell.position.set(dx, 0.68, 2.65 + dz);
      furnGroup.add(bell);
    }
  }

  // Left archive shelf & twin golden lightning-coil floor beacons
  const shelfL = buildVillageScrollShelf(palettes, 2.2, 2.85, 0.62, c.steelDark, c.raikageGold, [
    c.cobaltBadge,
    c.raikageGold,
    c.crimsonLeather,
  ]);
  shelfL.rotation.y = Math.PI * 0.5;
  shelfL.position.set(-4.72, 0.42, 2.45);
  furnGroup.add(shelfL);

  const beacons: THREE.Object3D[] = [];
  for (const lx of [-2.85, 2.85]) {
    const coilBase = createBeveledKonohaDrumMesh(0.26, 0.32, 0.36, c.steelDark, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    coilBase.position.set(lx, 0.6, -2.35);
    furnGroup.add(coilBase);

    const coilCore = createBeveledKonohaDrumMesh(0.18, 0.18, 0.86, c.beaconGlow, p, {
      radialSegments: 16,
      noEdges: true,
    });
    coilCore.position.set(lx, 1.18, -2.35);
    furnGroup.add(coilCore);
    beacons.push(coilCore);

    for (const ry of [0.95, 1.2, 1.45]) {
      const ring = makeKonohaMesh(
        new THREE.TorusGeometry(0.24, 0.028, 10, 22),
        c.raikageGold,
        p,
        { noEdges: true },
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(lx, ry, -2.35);
      furnGroup.add(ring);
    }
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: beacons,
  };
}

/**
 * 10. KUMOGAKURE LIGHTNING ACADEMY & TACTICAL CLASSROOM (2x2 · H 5.05m)
 */
function buildInteriorKumoAcademyClassroom(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const c = palettes.kumo;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kumo_02_Academy_Classroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.4,
    plinthMat: c.steelDark,
    floorMat: c.plazaStone,
    wallMat: c.ochrePanel,
    wainscotMat: c.steelDark,
    pillarMat: c.steelDark,
    crownMat: c.steelTrim,
    accentMat: c.raikageGold,
    bracketMat: c.raikageGold,
  });
  root.add(shell);

  // Rear riveted steel tactical blackboard with gold & cyan Lightning-Style chakra circuit rings
  const boardFrame = createBeveledKonohaBlockMesh(6.8, 1.96, 0.16, c.steelDark, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  boardFrame.position.set(0.35, 2.58, -5.2);
  root.add(boardFrame);

  const boardTray = createBeveledKonohaBlockMesh(6.92, 0.1, 0.28, c.raikageGold, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  boardTray.position.set(0.35, 1.62, -5.12);
  root.add(boardTray);

  const boardSlate = createBeveledKonohaBlockMesh(6.46, 1.64, 0.18, DARK_SLATE_BOARD_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  boardSlate.position.set(0.35, 2.58, -5.18);
  root.add(boardSlate);

  for (const wz of [-2.4, 0.4, 3.2]) {
    const winFrame = createBeveledKonohaBlockMesh(0.18, 2.15, 2.1, c.steelDark, p, {
      bevel: 0.024,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    winFrame.position.set(-5.22, 2.75, wz);
    root.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(0.2, 1.9, 1.85, c.windowGrid, p, {
      bevel: 0.012,
      noEdges: true,
    });
    winPane.position.set(-5.2, 2.75, wz);
    root.add(winPane);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Academy_Desks_And_Lightning_Induction_Coils';

  const tiers = buildVillageAcademyTiers(
    palettes,
    c.steelDark,
    c.steelTrim,
    c.brushedDeskSteel,
    c.raikageGold,
    c.cobaltBadge,
  );
  furnGroup.add(tiers);

  // Twin Lightning-Chakra Induction Coil Pylons on the instructor stage!
  const beacons: THREE.Object3D[] = [];
  for (const cx of [-2.45, 3.15]) {
    const pylonBase = createBeveledKonohaDrumMesh(0.34, 0.4, 0.28, c.steelDark, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    pylonBase.position.set(cx, 0.82, -3.75);
    furnGroup.add(pylonBase);

    const pylonCore = createBeveledKonohaDrumMesh(0.16, 0.2, 1.15, c.beaconGlow, p, {
      radialSegments: 16,
      noEdges: true,
      name: 'Academy_Lightning_Induction_Pylon',
    });
    pylonCore.position.set(cx, 1.5, -3.75);
    furnGroup.add(pylonCore);
    beacons.push(pylonCore);

    for (const ry of [1.18, 1.48, 1.78]) {
      const coilRing = makeKonohaMesh(
        new THREE.TorusGeometry(0.26, 0.032, 10, 22),
        c.raikageGold,
        p,
        { noEdges: true },
      );
      coilRing.rotation.x = Math.PI * 0.5;
      coilRing.position.set(cx, ry, -3.75);
      furnGroup.add(coilRing);
    }
  }

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: beacons,
  };
}

/**
 * 11. CLOUD MISSION COMMAND & LIGHTNING FORGE HALL (2x2 · H 5.15m)
 */
function buildInteriorKumoLightningArmoryHall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const c = palettes.kumo;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kumo_03_Lightning_Command_And_Armory_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: c.steelDark,
    floorMat: c.plazaStone,
    wallMat: c.steelHull,
    wainscotMat: c.steelDark,
    pillarMat: c.steelDark,
    crownMat: c.steelTrim,
    accentMat: c.raikageGold,
    bracketMat: c.raikageGold,
  });
  root.add(shell);

  // Allied Shinobi & Cloud Tactical War Map on Left Wall + Weapon Sign Plaque on Rear
  const mapFrame = createBeveledKonohaBlockMesh(0.18, 2.25, 4.85, c.steelDark, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  mapFrame.position.set(-5.18, 2.55, 0.3);
  root.add(mapFrame);

  const mapSurface = createBeveledKonohaBlockMesh(0.2, 1.96, 4.5, c.ceruleanCarpet, p, {
    bevel: 0.012,
    noEdges: true,
  });
  mapSurface.position.set(-5.15, 2.55, 0.3);
  root.add(mapSurface);

  const armorySign = createBeveledKonohaBlockMesh(3.2, 0.94, 0.16, c.signWeapon, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  armorySign.position.set(0, 3.45, -5.2);
  root.add(armorySign);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Command_Counter_And_War_Table';

  const counterBase = createBeveledKonohaBlockMesh(7.4, 1.02, 1.28, c.steelDark, p, {
    bevel: 0.032,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  counterBase.position.set(0.35, 0.92, -2.15);
  furnGroup.add(counterBase);

  const counterTop = createBeveledKonohaBlockMesh(7.76, 0.15, 1.62, c.brushedDeskSteel, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  counterTop.position.set(0.35, 1.48, -2.15);
  furnGroup.add(counterTop);

  // Foreground Circular Alpine Canyon Tactical Holotable with glowing golden mountain spires!
  const warTableBase = createBeveledKonohaDrumMesh(1.15, 1.42, 0.78, c.steelDark, p, {
    radialSegments: 16,
    subtleEdges: true,
    name: 'Cloud_Tactical_War_Table',
  });
  warTableBase.position.set(-0.65, 0.81, 1.55);
  furnGroup.add(warTableBase);

  const warTableRim = createBeveledKonohaDrumMesh(1.68, 1.62, 0.16, c.raikageGold, p, {
    radialSegments: 20,
    subtleEdges: true,
  });
  warTableRim.position.set(-0.65, 1.26, 1.55);
  furnGroup.add(warTableRim);

  for (const [mx, mz, mh] of [
    [-0.65, 1.55, 0.62],
    [-1.12, 1.32, 0.44],
    [-0.18, 1.78, 0.48],
  ] as const) {
    const spire = createBeveledKonohaDrumMesh(0.08, 0.24, mh, c.beaconGlow, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    spire.position.set(mx, 1.34 + mh * 0.5, mz);
    furnGroup.add(spire);
  }

  const shelfR = buildVillageScrollShelf(palettes, 2.35, 2.75, 0.62, c.steelDark, c.raikageGold, [
    c.cobaltBadge,
    c.raikageGold,
    c.crimsonLeather,
  ]);
  shelfR.rotation.y = -Math.PI * 0.5;
  shelfR.position.set(4.55, 0.42, 1.35);
  furnGroup.add(shelfR);

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 12. CLOUD ALPINE NOODLE BAR & SHINOBI LOFT QUARTERS (2x1 · H 4.45m)
 */
function buildInteriorKumoCloudNoodleQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const c = palettes.kumo;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Kumo_04_Alpine_Noodle_Bar_And_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: c.steelDark,
    floorMat: c.plazaStone,
    wallMat: c.ochrePanel,
    wainscotMat: c.steelDark,
    pillarMat: c.steelDark,
    crownMat: c.steelTrim,
    accentMat: c.raikageGold,
    bracketMat: c.raikageGold,
  });
  root.add(shell);

  const noodleSign = createBeveledKonohaBlockMesh(3.2, 0.78, 0.14, c.signNoodle, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  noodleSign.position.set(-2.35, 3.35, -2.38);
  root.add(noodleSign);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Noodle_Counter_And_Loft_Quarters';

  // Left bay: Riveted Steel & Timber Alpine Noodle/BBQ Bar + Glowing Ember Grill + 4-Legged Stools
  const barBase = createBeveledKonohaBlockMesh(4.9, 0.98, 0.76, c.steelDark, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  barBase.position.set(-2.35, 0.9, 0.25);
  furnGroup.add(barBase);

  const barTop = createBeveledKonohaBlockMesh(5.16, 0.14, 1.0, c.brushedDeskSteel, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  barTop.position.set(-2.35, 1.44, 0.25);
  furnGroup.add(barTop);

  const emberGrill = createBeveledKonohaBlockMesh(1.45, 0.12, 0.56, c.emberGlow, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    noEdges: true,
  });
  emberGrill.position.set(-2.35, 1.54, 0.22);
  furnGroup.add(emberGrill);

  for (let st = 0; st < 4; st++) {
    const sx = -4.15 + st * 1.18;
    const seat = createBeveledKonohaDrumMesh(0.28, 0.28, 0.11, c.crimsonLeather, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    seat.position.set(sx, 0.96, 1.25);
    furnGroup.add(seat);

    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
      const leg = createBeveledKonohaDrumMesh(0.036, 0.042, 0.54, c.steelDark, p, {
        radialSegments: 8,
        noEdges: true,
      });
      leg.position.set(sx + Math.cos(la) * 0.16, 0.67, 1.25 + Math.sin(la) * 0.16);
      furnGroup.add(leg);
    }
  }

  // Right bay: Cloud Shinobi Quarters with Cerulean Rug, Futon Bed, Crimson Lounge Chair & Dumbbells
  const rug = createBeveledKonohaBlockMesh(4.15, 0.05, 3.85, c.ceruleanCarpet, p, {
    bevel: 0.015,
    cornerRadius: 0.14,
    noEdges: true,
  });
  rug.position.set(2.95, 0.44, 0.1);
  furnGroup.add(rug);

  const futon = createBeveledKonohaBlockMesh(1.85, 0.24, 2.45, PAPER_CREAM_MAT, p, {
    bevel: 0.07,
    cornerRadius: 0.2,
    subtleEdges: true,
  });
  futon.position.set(3.85, 0.56, -0.35);
  furnGroup.add(futon);

  const quilt = createBeveledKonohaBlockMesh(1.78, 0.22, 1.72, c.cobaltBadge, p, {
    bevel: 0.075,
    cornerRadius: 0.2,
    noEdges: true,
  });
  quilt.position.set(3.85, 0.68, 0.02);
  furnGroup.add(quilt);

  const bolster = createBeveledKonohaDrumMesh(0.12, 0.12, 0.88, c.raikageGold, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(3.85, 0.78, -1.15);
  furnGroup.add(bolster);

  const deskPed = createBeveledKonohaBlockMesh(0.62, 0.78, 0.86, c.steelDark, p, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  deskPed.position.set(1.35, 0.84, -1.25);
  furnGroup.add(deskPed);

  for (const lz of [-1.6, -0.9]) {
    const rightLeg = createBeveledKonohaBlockMesh(0.11, 0.78, 0.11, c.steelDark, p, {
      bevel: 0.016,
      subtleEdges: true,
    });
    rightLeg.position.set(2.42, 0.84, lz);
    furnGroup.add(rightLeg);
  }

  const deskTop = createBeveledKonohaBlockMesh(1.62, 0.12, 0.94, c.brushedDeskSteel, p, {
    bevel: 0.026,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  deskTop.position.set(1.75, 1.28, -1.25);
  furnGroup.add(deskTop);

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [emberGrill],
  };
}

/* ============================================================================
 * D. HIDDEN STONE (IWAGAKURE) ENTERABLE INTERIORS (4 ROOMS)
 * ========================================================================== */

/**
 * 13. TSUCHIKAGE MONOLITH COUNCIL & STONE CHAMBER (2x2 · H 5.2m)
 */
function buildInteriorIwaTsuchikageOffice(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const iw = palettes.iwa;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Iwa_01_Tsuchikage_Office';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.55,
    plinthMat: iw.stoneDark,
    floorMat: iw.cobblePlaza,
    wallMat: iw.beehiveStone,
    wainscotMat: iw.stoneDark,
    pillarMat: iw.stoneDark,
    crownMat: iw.terracottaRoof,
    accentMat: iw.crimsonTrim,
    bracketMat: iw.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  // Canyon slit-window alcoves + Earth (土) Crest & crimson Iwa banners
  for (const wx of [-3.2, 3.2]) {
    const winFrame = createBeveledKonohaBlockMesh(2.1, 2.25, 0.22, iw.stoneDark, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    winFrame.position.set(wx, 2.85, -5.22);
    root.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(1.82, 1.96, 0.24, iw.slitWindow, p, {
      bevel: 0.012,
      noEdges: true,
    });
    winPane.position.set(wx, 2.85, -5.2);
    root.add(winPane);
  }

  const earthMedallion = createBeveledKonohaDrumMesh(0.92, 0.92, 0.16, iw.earthCrest, p, {
    radialSegments: 24,
    subtleEdges: true,
  });
  earthMedallion.rotation.x = Math.PI * 0.5;
  earthMedallion.position.set(0, 3.18, -5.2);
  root.add(earthMedallion);

  for (const bx of [-1.48, 1.48]) {
    const banner = createBeveledKonohaBlockMesh(0.7, 2.5, 0.07, iw.crimsonTrim, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    banner.position.set(bx, 2.82, -5.19);
    root.add(banner);
  }

  // Terracotta & crimson runner carpet
  const carpetTrim = createBeveledKonohaBlockMesh(3.48, 0.03, 8.9, iw.terracottaRoof, p, {
    bevel: 0.01,
    cornerRadius: 0.14,
    noEdges: true,
  });
  carpetTrim.position.set(0, 0.435, 0.6);
  root.add(carpetTrim);

  const carpet = createBeveledKonohaBlockMesh(3.2, 0.044, 8.6, iw.crimsonTrim, p, {
    bevel: 0.012,
    cornerRadius: 0.11,
    noEdges: true,
  });
  carpet.position.set(0, 0.445, 0.6);
  root.add(carpet);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Tsuchikage_Furniture_And_Monolith_Map';

  const deskEnsemble = buildVillageKageDeskEnsemble(
    palettes,
    iw.stoneDark,
    iw.crimsonTrim,
    iw.strataStone,
    iw.terracottaRoof,
    iw.crimsonTrim,
    iw.crimsonTrim,
  );
  furnGroup.add(deskEnsemble);

  const shelfL = buildVillageScrollShelf(
    palettes,
    2.2,
    2.85,
    0.62,
    iw.stoneDark,
    iw.terracottaRoof,
    [iw.crimsonTrim, iw.terracottaRoof, iw.shrubGreen],
  );
  shelfL.rotation.y = Math.PI * 0.5;
  shelfL.position.set(-4.72, 0.42, 2.55);
  furnGroup.add(shelfL);

  // Right bay: Carved Monolith Relief Map Table with beehive-spire miniatures!
  const mapPed = createBeveledKonohaDrumMesh(0.95, 1.25, 0.78, iw.stoneDark, p, {
    radialSegments: 12,
    subtleEdges: true,
    name: 'Tsuchikage_Monolith_Map_Table',
  });
  mapPed.position.set(2.95, 0.81, 2.15);
  furnGroup.add(mapPed);

  const mapSlab = createBeveledKonohaDrumMesh(1.48, 1.42, 0.18, iw.strataStone, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  mapSlab.position.set(2.95, 1.28, 2.15);
  furnGroup.add(mapSlab);

  for (const [sx, sz, sh] of [
    [2.95, 2.15, 0.64],
    [2.52, 1.92, 0.46],
    [3.38, 2.38, 0.5],
  ] as const) {
    const spire = createBeveledKonohaDrumMesh(0.14, 0.24, sh, iw.terracottaRoof, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    spire.position.set(sx, 1.36 + sh * 0.5, sz);
    furnGroup.add(spire);
  }

  // Twin LatheGeometry iron canyon fire-braziers flanking the Tsuchikage desk
  const brazierPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.14, 0.42),
    new THREE.Vector2(0.36, 0.76),
    new THREE.Vector2(0.4, 0.86),
    new THREE.Vector2(0.32, 0.86),
  ];
  const brazierGeo = new THREE.LatheGeometry(brazierPts, 18);
  const beacons: THREE.Object3D[] = [];
  for (const lx of [-2.85, 2.85]) {
    const brazier = makeKonohaMesh(brazierGeo, iw.ironDark, p, { subtleEdges: true });
    brazier.position.set(lx, 0.42, -2.35);
    furnGroup.add(brazier);

    const coalBed = createBeveledKonohaDrumMesh(0.28, 0.24, 0.12, iw.terracottaRoof, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    coalBed.position.set(lx, 1.24, -2.35);
    furnGroup.add(coalBed);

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
      iw.lanternGlow,
      p,
      {
        subtleEdges: true,
      },
    );
    flame.scale.set(0.85, 1.35, 0.85);
    flame.position.set(lx, 1.44, -2.35);
    furnGroup.add(flame);
    beacons.push(flame);
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: beacons,
  };
}

/**
 * 14. IWAGAKURE EARTH-STYLE ACADEMY CLASSROOM (2x2 · H 5.05m)
 */
function buildInteriorIwaAcademyClassroom(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const iw = palettes.iwa;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Iwa_02_Academy_Classroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.4,
    plinthMat: iw.stoneDark,
    floorMat: iw.cobblePlaza,
    wallMat: iw.strataStone,
    wainscotMat: iw.stoneDark,
    pillarMat: iw.stoneDark,
    crownMat: iw.terracottaRoof,
    accentMat: iw.crimsonTrim,
    bracketMat: iw.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  // Rear stone-framed blackboard with Earth-Style & Explosion-Clay diagrams
  const boardFrame = createBeveledKonohaBlockMesh(6.8, 1.96, 0.18, iw.stoneDark, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  boardFrame.position.set(0.35, 2.58, -5.2);
  root.add(boardFrame);

  const boardTray = createBeveledKonohaBlockMesh(6.92, 0.1, 0.28, iw.crimsonTrim, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  boardTray.position.set(0.35, 1.62, -5.12);
  root.add(boardTray);

  const boardSlate = createBeveledKonohaBlockMesh(6.46, 1.64, 0.19, CHALK_SLATE_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  boardSlate.position.set(0.35, 2.58, -5.18);
  root.add(boardSlate);

  for (const wz of [-2.4, 0.4, 3.2]) {
    const winFrame = createBeveledKonohaBlockMesh(0.2, 2.15, 2.05, iw.stoneDark, p, {
      bevel: 0.025,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    winFrame.position.set(-5.22, 2.75, wz);
    root.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(0.22, 1.88, 1.8, iw.slitWindow, p, {
      bevel: 0.012,
      noEdges: true,
    });
    winPane.position.set(-5.2, 2.75, wz);
    root.add(winPane);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Academy_Desks_And_Earth_Style_Specimen_Pillar';

  const tiers = buildVillageAcademyTiers(
    palettes,
    iw.stoneDark,
    iw.stoneDark,
    iw.woodTimber,
    iw.crimsonTrim,
    iw.terracottaRoof,
  );
  furnGroup.add(tiers);

  // Carved Earth-Style Practice Monolith & Glowing Quartz Geode Specimen on stage left!
  const geoBase = createBeveledKonohaDrumMesh(0.46, 0.54, 0.34, iw.stoneDark, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  geoBase.position.set(-2.35, 0.85, -3.75);
  furnGroup.add(geoBase);

  const earthPillar = createBeveledKonohaDrumMesh(0.28, 0.36, 1.15, iw.beehiveStone, p, {
    radialSegments: 8,
    subtleEdges: true,
    name: 'Academy_Earth_Style_Monolith',
  });
  earthPillar.position.set(-2.35, 1.56, -3.75);
  furnGroup.add(earthPillar);

  const crystalCluster = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.26),
        new THREE.Vector2(0.17, -0.08),
        new THREE.Vector2(0.21, 0),
        new THREE.Vector2(0.17, 0.08),
        new THREE.Vector2(0, 0.26),
      ],
      6,
    ),
    iw.lanternGlow,
    p,
    { subtleEdges: true },
  );
  crystalCluster.scale.set(0.85, 1.35, 0.85);
  crystalCluster.position.set(-2.35, 2.28, -3.75);
  furnGroup.add(crystalCluster);

  for (const [ox, oz, rx, rz] of [
    [-0.16, 0.06, 0.14, 0.42],
    [0.16, -0.06, -0.14, -0.42],
    [0.06, 0.16, 0.42, -0.14],
    [-0.06, -0.16, -0.42, 0.14],
  ] as const) {
    const sideSpire = createBeveledKonohaDrumMesh(0.025, 0.09, 0.36, iw.lanternGlow, p, {
      radialSegments: 6,
      subtleEdges: true,
    });
    sideSpire.rotation.set(rx, 0, rz);
    sideSpire.position.set(-2.35 + ox, 2.12, -3.75 + oz);
    furnGroup.add(sideSpire);
  }

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [crystalCluster],
  };
}

/**
 * 15. STONE MISSION GUILDHALL & EXPLOSION-CORPS KILN (2x2 · H 5.15m)
 */
function buildInteriorIwaExplosionForgeHall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const iw = palettes.iwa;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Iwa_03_Mission_Guildhall_And_Blast_Kiln';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: iw.stoneDark,
    floorMat: iw.cobblePlaza,
    wallMat: iw.beehiveStone,
    wainscotMat: iw.stoneDark,
    pillarMat: iw.stoneDark,
    crownMat: iw.terracottaRoof,
    accentMat: iw.crimsonTrim,
    bracketMat: iw.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  // Left-wall Canyon Patrol Bounty Board + Rear Kiln/Guild Sign Plaque
  const boardFrame = createBeveledKonohaBlockMesh(0.18, 2.25, 4.85, iw.stoneDark, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  boardFrame.position.set(-5.18, 2.55, 0.3);
  root.add(boardFrame);

  const boardStone = createBeveledKonohaBlockMesh(0.2, 1.96, 4.5, iw.strataStone, p, {
    bevel: 0.012,
    noEdges: true,
  });
  boardStone.position.set(-5.15, 2.55, 0.3);
  root.add(boardStone);

  const guildSign = createBeveledKonohaBlockMesh(3.2, 0.94, 0.16, iw.signGuild, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  guildSign.position.set(0, 3.45, -5.2);
  root.add(guildSign);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Guild_Counter_And_Explosion_Clay_Kiln';

  const counterBase = createBeveledKonohaBlockMesh(7.4, 1.02, 1.28, iw.stoneDark, p, {
    bevel: 0.032,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  counterBase.position.set(0.35, 0.92, -2.15);
  furnGroup.add(counterBase);

  const counterTop = createBeveledKonohaBlockMesh(7.76, 0.15, 1.62, iw.woodTimber, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  counterTop.position.set(0.35, 1.48, -2.15);
  furnGroup.add(counterTop);

  // Foreground Beehive-Domed Terracotta & Stone Blast-Clay Kiln Furnace with glowing firebox!
  const kilnPlinth = createBeveledKonohaDrumMesh(1.48, 1.62, 0.42, iw.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
    name: 'Iwa_Blast_Clay_Kiln_Furnace',
  });
  kilnPlinth.position.set(-0.85, 0.63, 1.65);
  furnGroup.add(kilnPlinth);

  const kilnDomePts = [
    new THREE.Vector2(1.38, 0.0),
    new THREE.Vector2(1.34, 0.45),
    new THREE.Vector2(1.06, 0.98),
    new THREE.Vector2(0.62, 1.42),
    new THREE.Vector2(0.38, 1.78),
    new THREE.Vector2(0.42, 1.92),
  ];
  const kilnDome = makeKonohaMesh(
    new THREE.LatheGeometry(kilnDomePts, 20),
    iw.terracottaRoof,
    p,
    { subtleEdges: true },
  );
  kilnDome.position.set(-0.85, 0.82, 1.65);
  furnGroup.add(kilnDome);

  const fireboxGlow = createBeveledKonohaBlockMesh(0.76, 0.58, 0.42, iw.lanternGlow, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    noEdges: true,
  });
  fireboxGlow.position.set(-0.85, 1.12, 2.86);
  furnGroup.add(fireboxGlow);

  // Sculpted LatheGeometry clay amphora jars beside the kiln
  const amphoraPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.28, 0.24),
    new THREE.Vector2(0.22, 0.46),
    new THREE.Vector2(0.12, 0.58),
    new THREE.Vector2(0.16, 0.64),
  ];
  const amphoraGeo = new THREE.LatheGeometry(amphoraPts, 18);
  for (const [jx, jz] of [
    [1.25, 1.45],
    [1.85, 1.75],
    [1.52, 2.25],
  ] as const) {
    const jar = makeKonohaMesh(amphoraGeo, iw.terracottaRoof, p, { noEdges: true });
    jar.position.set(jx, 0.42, jz);
    furnGroup.add(jar);
  }

  const shelfR = buildVillageScrollShelf(
    palettes,
    2.35,
    2.75,
    0.62,
    iw.stoneDark,
    iw.terracottaRoof,
    [iw.crimsonTrim, iw.terracottaRoof, iw.shrubGreen],
  );
  shelfR.rotation.y = -Math.PI * 0.5;
  shelfR.position.set(4.55, 0.42, 1.35);
  furnGroup.add(shelfR);

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fireboxGlow],
  };
}

/**
 * 16. STONE CANYON NOODLE HEARTH & SHINOBI QUARTERS (2x1 · H 4.45m)
 */
function buildInteriorIwaStoneNoodleQuarters(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const iw = palettes.iwa;
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_Iwa_04_Stone_Noodle_Hearth_And_Quarters';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: iw.stoneDark,
    floorMat: iw.cobblePlaza,
    wallMat: iw.strataStone,
    wainscotMat: iw.stoneDark,
    pillarMat: iw.stoneDark,
    crownMat: iw.terracottaRoof,
    accentMat: iw.crimsonTrim,
    bracketMat: iw.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const noodleSign = createBeveledKonohaBlockMesh(3.2, 0.78, 0.14, iw.signNoodle, p, {
    bevel: 0.02,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  noodleSign.position.set(-2.35, 3.35, -2.38);
  root.add(noodleSign);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Stone_Noodle_Counter_And_Quarters';

  // Left bay: Carved Stone & Timber Canyon Noodle Bar + Stone Hearth Oven + 4-Legged Stools
  const barBase = createBeveledKonohaBlockMesh(4.9, 0.98, 0.76, iw.stoneDark, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  barBase.position.set(-2.35, 0.9, 0.25);
  furnGroup.add(barBase);

  const barTop = createBeveledKonohaBlockMesh(5.16, 0.14, 1.0, iw.woodTimber, p, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  barTop.position.set(-2.35, 1.44, 0.25);
  furnGroup.add(barTop);

  for (let st = 0; st < 4; st++) {
    const sx = -4.15 + st * 1.18;
    const seat = createBeveledKonohaDrumMesh(0.28, 0.28, 0.11, iw.terracottaRoof, p, {
      radialSegments: 16,
      subtleEdges: true,
    });
    seat.position.set(sx, 0.96, 1.25);
    furnGroup.add(seat);

    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
      const leg = createBeveledKonohaDrumMesh(0.036, 0.042, 0.54, iw.stoneDark, p, {
        radialSegments: 8,
        noEdges: true,
      });
      leg.position.set(sx + Math.cos(la) * 0.16, 0.67, 1.25 + Math.sin(la) * 0.16);
      furnGroup.add(leg);
    }
  }

  // Right bay: Terracotta-Tiled Shinobi Quarters with Crimson Quilt Futon, Bolster & Kneehole Study Desk
  const rug = createBeveledKonohaBlockMesh(4.15, 0.05, 3.85, iw.terracottaRoof, p, {
    bevel: 0.015,
    cornerRadius: 0.14,
    noEdges: true,
  });
  rug.position.set(2.95, 0.44, 0.1);
  furnGroup.add(rug);

  const futon = createBeveledKonohaBlockMesh(1.85, 0.24, 2.45, PAPER_CREAM_MAT, p, {
    bevel: 0.07,
    cornerRadius: 0.2,
    subtleEdges: true,
  });
  futon.position.set(3.85, 0.56, -0.35);
  furnGroup.add(futon);

  const quilt = createBeveledKonohaBlockMesh(1.78, 0.22, 1.72, iw.crimsonTrim, p, {
    bevel: 0.075,
    cornerRadius: 0.2,
    noEdges: true,
  });
  quilt.position.set(3.85, 0.68, 0.02);
  furnGroup.add(quilt);

  const bolster = createBeveledKonohaDrumMesh(0.12, 0.12, 0.88, iw.terracottaRoof, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(3.85, 0.78, -1.15);
  furnGroup.add(bolster);

  const deskPed = createBeveledKonohaBlockMesh(0.62, 0.78, 0.86, iw.stoneDark, p, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  deskPed.position.set(1.35, 0.84, -1.25);
  furnGroup.add(deskPed);

  for (const lz of [-1.6, -0.9]) {
    const rightLeg = createBeveledKonohaBlockMesh(0.11, 0.78, 0.11, iw.stoneDark, p, {
      bevel: 0.016,
      subtleEdges: true,
    });
    rightLeg.position.set(2.42, 0.84, lz);
    furnGroup.add(rightLeg);
  }

  const deskTop = createBeveledKonohaBlockMesh(1.62, 0.12, 0.94, iw.woodTimber, p, {
    bevel: 0.026,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  deskTop.position.set(1.75, 1.28, -1.25);
  furnGroup.add(deskTop);

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/* ============================================================================
 * DISPATCHER FOR ALL 16 FOUR-VILLAGE REGIONAL ENTERABLE INTERIORS
 * ========================================================================== */
export function buildShinobiVillageInteriorPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    // Hidden Sand (Sunagakure) Interiors
    case 'interiorSunaKazekageOffice':
      return buildInteriorSunaKazekageOffice(palettes);
    case 'interiorSunaAcademyClassroom':
      return buildInteriorSunaAcademyClassroom(palettes);
    case 'interiorSunaPuppetWorkshopHall':
      return buildInteriorSunaPuppetWorkshopHall(palettes);
    case 'interiorSunaOasisTeahouseQuarters':
      return buildInteriorSunaOasisTeahouseQuarters(palettes);

    // Hidden Mist (Kirigakure) Interiors
    case 'interiorKiriMizukageOffice':
      return buildInteriorKiriMizukageOffice(palettes);
    case 'interiorKiriAcademyClassroom':
      return buildInteriorKiriAcademyClassroom(palettes);
    case 'interiorKiriSwordsmenArmoryHall':
      return buildInteriorKiriSwordsmenArmoryHall(palettes);
    case 'interiorKiriMistIzakayaQuarters':
      return buildInteriorKiriMistIzakayaQuarters(palettes);

    // Hidden Cloud (Kumogakure) Interiors
    case 'interiorKumoRaikageOffice':
      return buildInteriorKumoRaikageOffice(palettes);
    case 'interiorKumoAcademyClassroom':
      return buildInteriorKumoAcademyClassroom(palettes);
    case 'interiorKumoLightningArmoryHall':
      return buildInteriorKumoLightningArmoryHall(palettes);
    case 'interiorKumoCloudNoodleQuarters':
      return buildInteriorKumoCloudNoodleQuarters(palettes);

    // Hidden Stone (Iwagakure) Interiors
    case 'interiorIwaTsuchikageOffice':
      return buildInteriorIwaTsuchikageOffice(palettes);
    case 'interiorIwaAcademyClassroom':
      return buildInteriorIwaAcademyClassroom(palettes);
    case 'interiorIwaExplosionForgeHall':
      return buildInteriorIwaExplosionForgeHall(palettes);
    case 'interiorIwaStoneNoodleQuarters':
      return buildInteriorIwaStoneNoodleQuarters(palettes);

    default:
      return null;
  }
}
