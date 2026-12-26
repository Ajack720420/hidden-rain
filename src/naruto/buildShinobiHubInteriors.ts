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

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

const TATAMI_MAT = createArsenalTexturedMaterial(
  {
    color: 0xc8c78a,
    roughness: 0.84,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.018,
);

const TATAMI_TRIM_MAT = createArsenalTexturedMaterial(
  {
    color: 0x3b5842,
    roughness: 0.8,
    metalness: 0.02,
  },
  'clothWeave',
  0.016,
);

const CYPRESS_FLOOR_MAT = createArsenalTexturedMaterial(
  {
    color: 0xc99c68,
    roughness: 0.64,
    metalness: 0.04,
  },
  'woodGrain',
  0.016,
);

const DARK_WOOD_MAT = createArsenalTexturedMaterial(
  {
    color: 0x5c3e2b,
    roughness: 0.68,
    metalness: 0.05,
  },
  'woodGrain',
  0.018,
);

const PLASTER_CREAM_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf4ecd9,
    roughness: 0.86,
    metalness: 0.02,
  },
  'plasterStucco',
  0.014,
);

const SHOJI_PAPER_MAT = createArsenalTexturedMaterial(
  {
    color: 0xfff8e6,
    emissive: 0xffe4b3,
    emissiveIntensity: 0.28,
    roughness: 0.75,
    metalness: 0.02,
  },
  'clothWeave',
  0.01,
);

const CRIMSON_SILK_MAT = createArsenalTexturedMaterial(
  {
    color: 0xb83830,
    roughness: 0.58,
    metalness: 0.06,
  },
  'clothWeave',
  0.016,
);

const CHALKBOARD_GREEN_MAT = createArsenalTexturedMaterial(
  {
    color: 0x2c5742,
    roughness: 0.78,
    metalness: 0.04,
  },
  'plasterStucco',
  0.012,
);

const CLINIC_TILE_MAT = createArsenalTexturedMaterial(
  {
    color: 0xe6f0ef,
    roughness: 0.38,
    metalness: 0.06,
  },
  'plasterStucco',
  0.01,
);

const CLINIC_CURTAIN_MAT = createArsenalTexturedMaterial(
  {
    color: 0xbfe2db,
    roughness: 0.74,
    metalness: 0.02,
  },
  'clothWeave',
  0.014,
);

const HEALING_EMERALD_GLOW = new THREE.MeshStandardMaterial({
  color: 0x76f0b0,
  emissive: 0x2fd184,
  emissiveIntensity: 0.85,
  roughness: 0.22,
  metalness: 0.1,
});

const WARM_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: 0xffe9a6,
  emissive: 0xffb84d,
  emissiveIntensity: 0.85,
  roughness: 0.3,
  metalness: 0.05,
});

const BRASS_ACCENT_MAT = createArsenalTexturedMaterial(
  {
    color: 0xe0b548,
    roughness: 0.26,
    metalness: 0.82,
  },
  'brushedBrass',
  0.012,
);

const IRON_METAL_MAT = createArsenalTexturedMaterial(
  {
    color: 0x454d58,
    roughness: 0.42,
    metalness: 0.72,
  },
  'darkIron',
  0.016,
);

const FUTON_BLUE_MAT = createArsenalTexturedMaterial(
  {
    color: 0x4c79a6,
    roughness: 0.82,
    metalness: 0.02,
  },
  'clothWeave',
  0.016,
);

const PAPER_STACK_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf8f3e4,
    roughness: 0.82,
    metalness: 0.01,
  },
  'clothWeave',
  0.01,
);

/**
 * Shared cutaway room architectural shell builder:
 * Chamfered-corner stepped plinth, half-timbered plaster walls with stepped wainscot chair-rail,
 * iron kanagu post bracket shoes, curved timber corbels under overhanging mitered crown beams,
 * and clean tapered cutaway threshold doorway curbs.
 */
function buildCutawayRoomShell(
  palettes: NarutoStudioPalettes,
  opts: {
    w: number;
    d: number;
    wallH: number;
    floorMat: THREE.Material;
    wallMat?: THREE.Material;
    beamMat?: THREE.Material;
    tatamiGrid?: boolean;
  },
): THREE.Group {
  const p = palettes.konoha;
  const shell = new THREE.Group();
  shell.name = 'Room_Cutaway_Shell';
  const { w, d, wallH } = opts;
  const wallMat = opts.wallMat ?? PLASTER_CREAM_MAT;
  const beamMat = opts.beamMat ?? DARK_WOOD_MAT;

  // Stepped chamfered-corner architectural stone plinth (grounded cleanly at y = 0)
  const lowerPlinth = createBeveledKonohaBlockMesh(w + 0.16, 0.2, d + 0.16, p.stoneDark, p, {
    bevel: 0.045,
    cornerRadius: 0.28,
    subtleEdges: true,
  });
  lowerPlinth.position.y = 0.1;
  shell.add(lowerPlinth);

  const upperPlinth = createBeveledKonohaBlockMesh(w, 0.22, d, p.stoneDark, p, {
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

  // Optional individual woven tatami mats with dark green brocade borders & soft beveled corners
  if (opts.tatamiGrid) {
    const cols = Math.max(2, Math.round((w - 1.2) / 2.2));
    const rows = Math.max(2, Math.round((d - 1.2) / 1.8));
    const mw = (w - 1.0) / cols;
    const md = (d - 1.0) / rows;
    for (let cx = 0; cx < cols; cx++) {
      for (let rz = 0; rz < rows; rz++) {
        const mx = -((w - 1.0) * 0.5) + (cx + 0.5) * mw;
        const mz = -((d - 1.0) * 0.5) + (rz + 0.5) * md;
        const border = createBeveledKonohaBlockMesh(mw - 0.06, 0.036, md - 0.06, TATAMI_TRIM_MAT, p, {
          bevel: 0.008,
          cornerRadius: 0.04,
          noEdges: true,
        });
        border.position.set(mx, 0.435, mz);
        shell.add(border);

        const mat = createBeveledKonohaBlockMesh(mw - 0.18, 0.046, md - 0.18, TATAMI_MAT, p, {
          bevel: 0.01,
          cornerRadius: 0.03,
          noEdges: true,
        });
        mat.position.set(mx, 0.44, mz);
        shell.add(mat);
      }
    }
  }

  // Rear wall (-Z) & Left wall (-X) full height with chamfered edges
  const rearWall = createBeveledKonohaBlockMesh(w - 0.28, wallH, 0.28, wallMat, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  rearWall.position.set(0, 0.38 + wallH * 0.5, -d * 0.5 + 0.24);
  shell.add(rearWall);

  const leftWall = createBeveledKonohaBlockMesh(0.28, wallH, d - 0.28, wallMat, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  leftWall.position.set(-w * 0.5 + 0.24, 0.38 + wallH * 0.5, 0);
  shell.add(leftWall);

  // Dark timber wainscot paneling + stepped overhanging chair-rail molding ledge
  const rearWainscot = createBeveledKonohaBlockMesh(w - 0.36, 0.9, 0.34, beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  rearWainscot.position.set(0, 0.83, -d * 0.5 + 0.24);
  shell.add(rearWainscot);

  const rearChairRail = createBeveledKonohaBlockMesh(w - 0.24, 0.085, 0.42, beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  rearChairRail.position.set(0, 1.31, -d * 0.5 + 0.26);
  shell.add(rearChairRail);

  const leftWainscot = createBeveledKonohaBlockMesh(0.34, 0.9, d - 0.36, beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  leftWainscot.position.set(-w * 0.5 + 0.24, 0.83, 0);
  shell.add(leftWainscot);

  const leftChairRail = createBeveledKonohaBlockMesh(0.42, 0.085, d - 0.24, beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  leftChairRail.position.set(-w * 0.5 + 0.26, 1.31, 0);
  shell.add(leftChairRail);

  // Upper nageshi transom tie-beams + carved ranma transom lattice ribs along rear & left walls
  const rearNageshi = createBeveledKonohaBlockMesh(w - 0.24, 0.11, 0.4, beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  rearNageshi.position.set(0, 0.38 + wallH - 0.52, -d * 0.5 + 0.26);
  shell.add(rearNageshi);

  const leftNageshi = createBeveledKonohaBlockMesh(0.4, 0.11, d - 0.24, beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  leftNageshi.position.set(-w * 0.5 + 0.26, 0.38 + wallH - 0.52, 0);
  shell.add(leftNageshi);

  const rearRibCount = Math.max(4, Math.round((w - 1.2) / 1.45));
  for (let r = 0; r < rearRibCount; r++) {
    const rx = -((w - 1.6) * 0.5) + (r / Math.max(1, rearRibCount - 1)) * (w - 1.6);
    const rib = createBeveledKonohaBlockMesh(0.08, 0.48, 0.36, beamMat, p, {
      bevel: 0.012,
      noEdges: true,
    });
    rib.position.set(rx, 0.38 + wallH - 0.26, -d * 0.5 + 0.25);
    shell.add(rib);
  }

  const leftRibCount = Math.max(4, Math.round((d - 1.2) / 1.45));
  for (let r = 0; r < leftRibCount; r++) {
    const rz = -((d - 1.6) * 0.5) + (r / Math.max(1, leftRibCount - 1)) * (d - 1.6);
    const rib = createBeveledKonohaBlockMesh(0.36, 0.48, 0.08, beamMat, p, {
      bevel: 0.012,
      noEdges: true,
    });
    rib.position.set(-w * 0.5 + 0.25, 0.38 + wallH - 0.26, rz);
    shell.add(rib);
  }

  // Chamfered corner & bay timber pillars with machined iron kanagu base/capital shoes & corbels
  const addPillarWithBrackets = (px: number, pz: number, corbelDirX: number, corbelDirZ: number) => {
    const post = createBeveledKonohaBlockMesh(0.3, wallH + 0.14, 0.34, beamMat, p, {
      bevel: 0.028,
      cornerRadius: 0.055,
      subtleEdges: true,
    });
    post.position.set(px, 0.38 + (wallH + 0.14) * 0.5, pz);
    shell.add(post);

    // Iron kanagu base & upper collar brackets
    for (const ky of [0.54, 0.38 + wallH - 0.14]) {
      const shoe = createBeveledKonohaBlockMesh(0.35, 0.16, 0.39, IRON_METAL_MAT, p, {
        bevel: 0.015,
        cornerRadius: 0.04,
        noEdges: true,
      });
      shoe.position.set(px, ky, pz);
      shell.add(shoe);
    }

    // Stepped cantilevered timber corbel knee-bracket supporting the crown cornice
    if (corbelDirX !== 0 || corbelDirZ !== 0) {
      const corbel = createBeveledKonohaBlockMesh(
        corbelDirX !== 0 ? 0.42 : 0.2,
        0.24,
        corbelDirZ !== 0 ? 0.42 : 0.2,
        beamMat,
        p,
        { bevel: 0.025, cornerRadius: 0.04, subtleEdges: true },
      );
      corbel.position.set(
        px + corbelDirX * 0.24,
        0.38 + wallH - 0.14,
        pz + corbelDirZ * 0.24,
      );
      shell.add(corbel);
    }
  };

  for (const px of [-w * 0.5 + 0.24, 0, w * 0.5 - 0.24]) {
    addPillarWithBrackets(px, -d * 0.5 + 0.24, 0, 1);
  }
  for (const pz of [0, d * 0.5 - 0.24]) {
    addPillarWithBrackets(-w * 0.5 + 0.24, pz, 1, 0);
  }

  // Stepped overhanging mitered crown cornice beams + decorative rafter-tail ends
  const rearCrownLower = createBeveledKonohaBlockMesh(w + 0.06, 0.16, 0.48, beamMat, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rearCrownLower.position.set(0, 0.38 + wallH + 0.01, -d * 0.5 + 0.25);
  shell.add(rearCrownLower);

  const rearCrownCap = createBeveledKonohaBlockMesh(w + 0.24, 0.14, 0.62, beamMat, p, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  rearCrownCap.position.set(0, 0.38 + wallH + 0.13, -d * 0.5 + 0.26);
  shell.add(rearCrownCap);

  const leftCrownLower = createBeveledKonohaBlockMesh(0.48, 0.16, d + 0.06, beamMat, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  leftCrownLower.position.set(-w * 0.5 + 0.25, 0.38 + wallH + 0.01, 0);
  shell.add(leftCrownLower);

  const leftCrownCap = createBeveledKonohaBlockMesh(0.62, 0.14, d + 0.24, beamMat, p, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  leftCrownCap.position.set(-w * 0.5 + 0.26, 0.38 + wallH + 0.13, 0);
  shell.add(leftCrownCap);

  // Brass corner finial medallion at the high rear-left mitered corner
  const cornerFinial = createBeveledKonohaBlockMesh(0.44, 0.22, 0.44, BRASS_ACCENT_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    noEdges: true,
  });
  cornerFinial.position.set(-w * 0.5 + 0.24, 0.38 + wallH + 0.08, -d * 0.5 + 0.24);
  shell.add(cornerFinial);

  // Sculpted cutaway front/right threshold curbs with chamfered doorway end-bollard posts
  const rightCurb = createBeveledKonohaBlockMesh(0.26, 0.32, d - 0.34, beamMat, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  rightCurb.position.set(w * 0.5 - 0.22, 0.54, 0);
  shell.add(rightCurb);

  for (const sx of [-1, 1]) {
    const frontCurb = createBeveledKonohaBlockMesh(w * 0.32, 0.24, 0.26, beamMat, p, {
      bevel: 0.028,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    frontCurb.position.set(sx * w * 0.33, 0.5, d * 0.5 - 0.22);
    shell.add(frontCurb);

    // Tapered doorway threshold cap pillar framing the open front entry
    const entryPost = createBeveledKonohaBlockMesh(0.3, 0.42, 0.3, beamMat, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    entryPost.position.set(sx * (w * 0.17), 0.58, d * 0.5 - 0.22);
    shell.add(entryPost);

    const entryCap = createBeveledKonohaBlockMesh(0.34, 0.07, 0.34, BRASS_ACCENT_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.05,
      noEdges: true,
    });
    entryCap.position.set(sx * (w * 0.17), 0.8, d * 0.5 - 0.22);
    shell.add(entryCap);
  }

  return shell;
}

/**
 * Helper: Sunlit Shōji Lattice Window panel with projecting sill & overhanging cedar lintel
 */
function buildShojiWindowPanel(
  palettes: NarutoStudioPalettes,
  w: number,
  h: number,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  const pane = createBeveledKonohaBlockMesh(w, h, 0.08, SHOJI_PAPER_MAT, p, {
    bevel: 0.01,
    noEdges: true,
  });
  g.add(pane);

  // Projecting overhanging top lintel & beveled sill
  const lintel = createBeveledKonohaBlockMesh(w + 0.32, 0.13, 0.2, DARK_WOOD_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  lintel.position.set(0, h * 0.5 + 0.04, 0.03);
  g.add(lintel);

  const sill = createBeveledKonohaBlockMesh(w + 0.26, 0.11, 0.18, DARK_WOOD_MAT, p, {
    bevel: 0.018,
    cornerRadius: 0.025,
    subtleEdges: true,
  });
  sill.position.set(0, -h * 0.5 - 0.03, 0.02);
  g.add(sill);

  for (const sx of [-1, 1]) {
    const stile = createBeveledKonohaBlockMesh(0.11, h + 0.1, 0.15, DARK_WOOD_MAT, p, {
      bevel: 0.016,
      cornerRadius: 0.02,
      subtleEdges: true,
    });
    stile.position.x = sx * (w * 0.5);
    g.add(stile);
  }
  for (let i = -1; i <= 1; i++) {
    const vBar = createBeveledKonohaBlockMesh(0.045, h, 0.1, DARK_WOOD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    vBar.position.x = i * (w * 0.26);
    g.add(vBar);
  }
  for (let j = -1; j <= 1; j++) {
    const hBar = createBeveledKonohaBlockMesh(w, 0.045, 0.1, DARK_WOOD_MAT, p, {
      bevel: 0.005,
      noEdges: true,
    });
    hBar.position.y = j * (h * 0.26);
    g.add(hBar);
  }

  // Traditional lower koshita wooden wainscot kick-panel + brass lintel corner clasps
  const koshita = createBeveledKonohaBlockMesh(w - 0.08, h * 0.22, 0.11, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.02,
    noEdges: true,
  });
  koshita.position.set(0, -h * 0.38, 0);
  g.add(koshita);

  for (const sx of [-1, 1]) {
    const lintelClasp = createBeveledKonohaBlockMesh(0.14, 0.09, 0.22, BRASS_ACCENT_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    lintelClasp.position.set(sx * (w * 0.5 + 0.06), h * 0.5 + 0.04, 0.03);
    g.add(lintelClasp);
  }
  return g;
}

/**
 * Helper: Sculpted Japanese Scroll Archive Shelf with overhanging crown cornice, recessed base plinth,
 * brass corner fittings, and multi-colored rolled scrolls with turned brass roller knobs!
 */
function buildScrollArchiveShelf(
  palettes: NarutoStudioPalettes,
  w = 1.85,
  h = 2.65,
  d = 0.56,
): THREE.Group {
  const p = palettes.konoha;
  const shelf = new THREE.Group();
  shelf.name = 'Furniture_Scroll_Archive_Shelf';

  // Stepped toe-kick base plinth
  const basePlinth = createBeveledKonohaBlockMesh(w + 0.06, 0.16, d + 0.06, DARK_WOOD_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.045,
    subtleEdges: true,
  });
  basePlinth.position.set(0, 0.08, 0);
  shelf.add(basePlinth);

  const back = createBeveledKonohaBlockMesh(w - 0.04, h - 0.16, 0.08, DARK_WOOD_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.02,
    subtleEdges: true,
  });
  back.position.set(0, 0.08 + (h - 0.16) * 0.5, -d * 0.44);
  shelf.add(back);

  // Decorative recessed back paneling trim bars so even side/back views read richly
  for (const by of [h * 0.34, h * 0.66]) {
    const backBrace = createBeveledKonohaBlockMesh(w - 0.1, 0.08, 0.11, DARK_WOOD_MAT, p, {
      bevel: 0.01,
      noEdges: true,
    });
    backBrace.position.set(0, by, -d * 0.45);
    shelf.add(backBrace);
  }

  for (const sx of [-1, 1]) {
    const side = createBeveledKonohaBlockMesh(0.11, h - 0.14, d, DARK_WOOD_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    side.position.set(sx * (w * 0.5 - 0.055), 0.08 + (h - 0.14) * 0.5, 0);
    shelf.add(side);

    // Side molded wainscot panel inset + brass corner clasp
    const sideAccent = createBeveledKonohaBlockMesh(0.13, h * 0.64, d * 0.62, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.025,
      noEdges: true,
    });
    sideAccent.position.set(sx * (w * 0.5 - 0.055), h * 0.48, 0);
    shelf.add(sideAccent);
  }

  // Overhanging stepped crown cornice cap + brass front corner clasps
  const crown = createBeveledKonohaBlockMesh(w + 0.16, 0.14, d + 0.14, DARK_WOOD_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  crown.position.set(0, h, 0.02);
  shelf.add(crown);

  for (const sx of [-1, 1]) {
    const clasp = createBeveledKonohaBlockMesh(0.12, 0.1, 0.12, BRASS_ACCENT_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.02,
      noEdges: true,
    });
    clasp.position.set(sx * (w * 0.5 - 0.02), h - 0.05, d * 0.5);
    shelf.add(clasp);
  }

  const scrollMats = [CRIMSON_SILK_MAT, CHALKBOARD_GREEN_MAT, FUTON_BLUE_MAT, BRASS_ACCENT_MAT];
  for (let row = 0; row < 4; row++) {
    const ry = 0.2 + row * ((h - 0.36) / 4);
    const board = createBeveledKonohaBlockMesh(w - 0.04, 0.085, d, DARK_WOOD_MAT, p, {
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

      // Turned brass end-knob peeking out of the front of each scroll
      const knob = createBeveledKonohaDrumMesh(0.036, 0.042, 0.06, BRASS_ACCENT_MAT, p, {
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

/**
 * Helper: Sculpted Traditional 4-Post Lattice Andon Floor Lantern with hipped wooden pagoda cap
 */
function buildSculptedAndonLantern(
  palettes: NarutoStudioPalettes,
  height = 1.48,
): { group: THREE.Group; glow: THREE.Mesh } {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Furniture_Andon_Lantern';

  const basePlinth = createBeveledKonohaBlockMesh(0.54, 0.14, 0.54, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  basePlinth.position.y = 0.07;
  g.add(basePlinth);

  const lowerBox = createBeveledKonohaBlockMesh(0.42, 0.24, 0.42, DARK_WOOD_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  lowerBox.position.y = 0.24;
  g.add(lowerBox);

  const coreH = height - 0.54;
  const glow = createBeveledKonohaBlockMesh(0.32, coreH, 0.32, WARM_LANTERN_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    noEdges: true,
  });
  glow.position.y = 0.36 + coreH * 0.5;
  g.add(glow);

  // 4 slender cedar corner lattice stiles + mid horizontal cross-ring
  for (const sx of [-0.18, 0.18]) {
    for (const sz of [-0.18, 0.18]) {
      const stile = createBeveledKonohaBlockMesh(0.055, coreH + 0.06, 0.055, DARK_WOOD_MAT, p, {
        bevel: 0.01,
        cornerRadius: 0.015,
        noEdges: true,
      });
      stile.position.set(sx, 0.36 + coreH * 0.5, sz);
      g.add(stile);
    }
  }
  const midRing = createBeveledKonohaBlockMesh(0.4, 0.045, 0.4, DARK_WOOD_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.04,
    noEdges: true,
  });
  midRing.position.y = 0.36 + coreH * 0.5;
  g.add(midRing);

  // Flared overhanging hipped wooden pagoda cap + two-stage beveled crown + brass finial
  const capEave = createBeveledKonohaBlockMesh(0.58, 0.09, 0.58, DARK_WOOD_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  capEave.position.y = 0.38 + coreH;
  g.add(capEave);

  const capCrownLower = createBeveledKonohaBlockMesh(0.42, 0.1, 0.42, DARK_WOOD_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  capCrownLower.position.y = 0.46 + coreH;
  g.add(capCrownLower);

  const capCrownUpper = createBeveledKonohaBlockMesh(0.26, 0.08, 0.26, CRIMSON_SILK_MAT, p, {
    bevel: 0.018,
    cornerRadius: 0.04,
    noEdges: true,
  });
  capCrownUpper.position.y = 0.53 + coreH;
  g.add(capCrownUpper);

  const finial = makeKonohaMesh(new THREE.SphereGeometry(0.05, 10, 8), BRASS_ACCENT_MAT, p, {
    noEdges: true,
  });
  finial.position.y = 0.59 + coreH;
  g.add(finial);

  return { group: g, glow };
}

/**
 * Helper: Sculpted Timber-Framed Lounge Sofa with 4 tapered legs, plush rounded seat & back cushions,
 * sculpted padded armrests, and cylindrical side throw bolsters (replaces boxy sofa block!)
 */
function buildSculptedLoungeSofa(
  palettes: NarutoStudioPalettes,
  width = 2.4,
  cushionMat: THREE.Material = FUTON_BLUE_MAT,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Furniture_Sculpted_Lounge_Sofa';

  // 4 tapered wooden legs + chamfered timber base frame
  for (const lx of [-width * 0.42, width * 0.42]) {
    for (const lz of [-0.34, 0.34]) {
      const leg = createBeveledKonohaDrumMesh(0.055, 0.04, 0.22, DARK_WOOD_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      leg.position.set(lx, 0.11, lz);
      g.add(leg);
    }
  }
  const baseFrame = createBeveledKonohaBlockMesh(width, 0.14, 0.9, DARK_WOOD_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  baseFrame.position.set(0, 0.25, 0);
  g.add(baseFrame);

  // Two individual plush chamfered seat cushions
  const seatW = (width - 0.46) * 0.5;
  for (const sx of [-1, 1]) {
    const seatCush = createBeveledKonohaBlockMesh(seatW - 0.04, 0.22, 0.78, cushionMat, p, {
      bevel: 0.06,
      cornerRadius: 0.14,
      subtleEdges: true,
    });
    seatCush.position.set(sx * (seatW * 0.5), 0.42, 0.04);
    g.add(seatCush);

    // Angled plush backrest cushion
    const backCush = createBeveledKonohaBlockMesh(seatW - 0.05, 0.48, 0.24, cushionMat, p, {
      bevel: 0.06,
      cornerRadius: 0.12,
      subtleEdges: true,
    });
    backCush.position.set(sx * (seatW * 0.5), 0.7, -0.32);
    backCush.rotation.x = -0.18;
    g.add(backCush);
  }

  // Timber rear backrest spine rail
  const backFrame = createBeveledKonohaBlockMesh(width - 0.08, 0.54, 0.12, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  backFrame.position.set(0, 0.62, -0.44);
  g.add(backFrame);

  // Sculpted rounded side armrests + cylindrical throw bolsters
  for (const sx of [-1, 1]) {
    const arm = createBeveledKonohaBlockMesh(0.22, 0.44, 0.88, DARK_WOOD_MAT, p, {
      bevel: 0.035,
      cornerRadius: 0.09,
      subtleEdges: true,
    });
    arm.position.set(sx * (width * 0.5 - 0.11), 0.52, 0);
    g.add(arm);

    const bolster = createBeveledKonohaDrumMesh(0.095, 0.095, 0.54, CRIMSON_SILK_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    bolster.rotation.x = Math.PI * 0.5;
    bolster.position.set(sx * (width * 0.5 - 0.3), 0.58, 0.05);
    g.add(bolster);
  }

  return g;
}

/**
 * Helper: Sculpted 4-Legged Japanese Low Table / Chabudai with beveled overhanging top & recessed apron
 */
function buildSculptedLowTable(
  palettes: NarutoStudioPalettes,
  w = 1.6,
  h = 0.5,
  d = 1.1,
  topMat: THREE.Material = DARK_WOOD_MAT,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Furniture_Sculpted_Low_Table';

  const legH = Math.max(0.22, h - 0.1);
  for (const lx of [-w * 0.4, w * 0.4]) {
    for (const lz of [-d * 0.38, d * 0.38]) {
      const leg = createBeveledKonohaBlockMesh(0.11, legH, 0.11, DARK_WOOD_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(lx, legH * 0.5, lz);
      g.add(leg);
    }
  }

  // Recessed apron skirt connecting all 4 legs
  const apron = createBeveledKonohaBlockMesh(w * 0.82, 0.11, d * 0.78, DARK_WOOD_MAT, p, {
    bevel: 0.018,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  apron.position.set(0, legH - 0.04, 0);
  g.add(apron);

  // Overhanging rounded-corner beveled tabletop
  const top = createBeveledKonohaBlockMesh(w, 0.1, d, topMat, p, {
    bevel: 0.028,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  top.position.set(0, legH + 0.05, 0);
  g.add(top);

  return g;
}

/**
 * Helper: Sculpted 4-Legged Wooden Study Chair with chamfered seat & open slatted backrest
 */
function buildSculptedWoodChair(
  palettes: NarutoStudioPalettes,
  seatMat: THREE.Material = CYPRESS_FLOOR_MAT,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Furniture_Sculpted_Chair';

  for (const lx of [-0.24, 0.24]) {
    for (const lz of [-0.24, 0.24]) {
      const isBack = lz < 0;
      const legH = isBack ? 0.92 : 0.44;
      const leg = createBeveledKonohaBlockMesh(0.065, legH, 0.065, DARK_WOOD_MAT, p, {
        bevel: 0.012,
        cornerRadius: 0.02,
        subtleEdges: true,
      });
      leg.position.set(lx, legH * 0.5, lz);
      g.add(leg);
    }
  }
  const seat = createBeveledKonohaBlockMesh(0.6, 0.08, 0.58, seatMat, p, {
    bevel: 0.02,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  seat.position.set(0, 0.46, 0);
  g.add(seat);

  for (const ry of [0.68, 0.88]) {
    const slat = createBeveledKonohaBlockMesh(0.54, 0.09, 0.055, seatMat, p, {
      bevel: 0.014,
      cornerRadius: 0.02,
      subtleEdges: true,
    });
    slat.position.set(0, ry, -0.24);
    g.add(slat);
  }
  return g;
}

/* ============================================================================
 * 1. KAGE OFFICE CHAMBER (2x2 · H 5.1m)
 * ========================================================================== */
function buildInteriorKageOffice(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_01_Kage_Office_Chamber';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildCutawayRoomShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    floorMat: CYPRESS_FLOOR_MAT,
  });
  root.add(shell);

  // Panoramic sunlit rear lattice windows behind the Kage desk
  for (const wx of [-3.1, 0, 3.1]) {
    const win = buildShojiWindowPanel(palettes, 2.35, 2.35);
    win.position.set(wx, 2.85, -5.26);
    root.add(win);
  }

  // Sculpted Crimson Silk Ceremonial Wall Banners with wooden dowel rods, brass end finials & gold crest
  for (const bx of [-1.55, 1.55]) {
    const banner = createBeveledKonohaBlockMesh(0.74, 2.55, 0.07, CRIMSON_SILK_MAT, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    banner.position.set(bx, 2.8, -5.19);
    root.add(banner);

    for (const ry of [4.08, 1.52]) {
      const rod = createBeveledKonohaDrumMesh(0.045, 0.045, 0.98, DARK_WOOD_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      rod.rotation.z = Math.PI * 0.5;
      rod.position.set(bx, ry, -5.18);
      root.add(rod);

      for (const sx of [-0.51, 0.51]) {
        const finial = createBeveledKonohaDrumMesh(0.052, 0.052, 0.055, BRASS_ACCENT_MAT, p, {
          radialSegments: 10,
          noEdges: true,
        });
        finial.rotation.z = Math.PI * 0.5;
        finial.position.set(bx + sx, ry, -5.18);
        root.add(finial);
      }
    }

    const goldMedallion = createBeveledKonohaDrumMesh(0.24, 0.24, 0.06, BRASS_ACCENT_MAT, p, {
      radialSegments: 18,
      noEdges: true,
    });
    goldMedallion.rotation.x = Math.PI * 0.5;
    goldMedallion.position.set(bx, 3.18, -5.14);
    root.add(goldMedallion);
  }

  // Five-Nation tactical strategy map mounted on left wall with mitered frame & brass pins
  const mapFrame = createBeveledKonohaBlockMesh(0.14, 2.2, 3.68, DARK_WOOD_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.06,
    subtleEdges: true,
    name: 'Kage_Five_Nations_Map',
  });
  mapFrame.position.set(-5.22, 2.85, -0.4);
  root.add(mapFrame);

  const mapCanvas = createBeveledKonohaBlockMesh(0.15, 1.88, 3.3, TATAMI_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  mapCanvas.position.set(-5.19, 2.85, -0.4);
  root.add(mapCanvas);

  // Colored region markers pinned onto the Five-Nation strategy map
  for (const [mz, my, mat] of [
    [-1.15, 3.1, CRIMSON_SILK_MAT],
    [-0.4, 2.65, CHALKBOARD_GREEN_MAT],
    [0.35, 3.05, FUTON_BLUE_MAT],
    [0.95, 2.7, BRASS_ACCENT_MAT],
  ] as const) {
    const pin = makeKonohaMesh(new THREE.SphereGeometry(0.075, 10, 8), mat, p, { noEdges: true });
    pin.position.set(-5.11, my, mz);
    root.add(pin);
  }

  // Rounded-corner crimson velvet floor carpet with gold border trim
  const carpetTrim = createBeveledKonohaBlockMesh(3.48, 0.03, 8.95, BRASS_ACCENT_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.14,
    noEdges: true,
  });
  carpetTrim.position.set(0, 0.435, 0.6);
  root.add(carpetTrim);

  const carpet = createBeveledKonohaBlockMesh(3.22, 0.044, 8.68, CRIMSON_SILK_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.11,
    noEdges: true,
  });
  carpet.position.set(0, 0.445, 0.6);
  root.add(carpet);

  // Hero Furniture Layer
  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kage_Office_Furniture';

  // Sculpted Executive Kage Desk with twin side drawer pedestals, recessed crimson modesty panel & beveled overhanging cypress top!
  for (const sx of [-1.35, 1.35]) {
    const pedestal = createBeveledKonohaBlockMesh(1.12, 0.92, 1.48, DARK_WOOD_MAT, p, {
      bevel: 0.03,
      cornerRadius: 0.07,
      subtleEdges: true,
    });
    pedestal.position.set(sx, 0.88, -1.85);
    furnGroup.add(pedestal);

    // Brass drawer pulls on executive desk pedestals
    for (const dy of [0.68, 1.04]) {
      const pull = createBeveledKonohaBlockMesh(0.32, 0.055, 0.06, BRASS_ACCENT_MAT, p, {
        bevel: 0.01,
        noEdges: true,
      });
      pull.position.set(sx, dy, -1.1);
      furnGroup.add(pull);
    }
  }

  const deskCenterCore = createBeveledKonohaBlockMesh(2.05, 0.86, 1.24, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
    name: 'Kage_Executive_Desk',
  });
  deskCenterCore.position.set(0, 0.88, -1.85);
  furnGroup.add(deskCenterCore);

  const deskFrontPanel = createBeveledKonohaBlockMesh(2.1, 0.66, 0.09, CRIMSON_SILK_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  deskFrontPanel.position.set(0, 0.89, -1.21);
  furnGroup.add(deskFrontPanel);

  const deskTop = createBeveledKonohaBlockMesh(4.24, 0.15, 1.88, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  deskTop.position.set(0, 1.41, -1.85);
  furnGroup.add(deskTop);

  // Towering stacks of mission approval paperwork + Hokage Hanko seal stamp & open scroll on the Kage desk
  for (const [px, pz, ph] of [
    [-1.42, -1.72, 0.62],
    [-1.08, -1.96, 0.46],
    [1.36, -1.88, 0.56],
    [1.04, -1.68, 0.34],
  ] as const) {
    const stack = createBeveledKonohaBlockMesh(0.38, ph, 0.44, PAPER_STACK_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    stack.position.set(px, 1.48 + ph * 0.5, pz);
    stack.rotation.y = px * 0.15;
    furnGroup.add(stack);
  }

  const deskScroll = createBeveledKonohaBlockMesh(0.72, 0.035, 0.46, PAPER_STACK_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.02,
    noEdges: true,
  });
  deskScroll.position.set(-0.34, 1.5, -1.82);
  furnGroup.add(deskScroll);

  for (const rx of [-0.36, 0.36]) {
    const roller = createBeveledKonohaDrumMesh(0.034, 0.034, 0.52, CRIMSON_SILK_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    roller.rotation.x = Math.PI * 0.5;
    roller.position.set(-0.34 + rx, 1.51, -1.82);
    furnGroup.add(roller);
  }

  const inkPadBox = createBeveledKonohaBlockMesh(0.18, 0.06, 0.18, BRASS_ACCENT_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.03,
    noEdges: true,
  });
  inkPadBox.position.set(-0.34, 1.51, -1.42);
  furnGroup.add(inkPadBox);

  const hankoStamp = createBeveledKonohaDrumMesh(0.032, 0.038, 0.14, CRIMSON_SILK_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  hankoStamp.position.set(-0.14, 1.55, -1.42);
  furnGroup.add(hankoStamp);

  // Sculpted Hokage Desk Nameplate Plaque + Porcelain Brush Pot (fudetate) with calligraphy brushes
  const namePlaque = createBeveledKonohaBlockMesh(0.56, 0.16, 0.12, DARK_WOOD_MAT, p, {
    bevel: 0.015,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  namePlaque.position.set(0, 1.54, -1.14);
  namePlaque.rotation.x = -0.22;
  furnGroup.add(namePlaque);

  const plaqueFace = createBeveledKonohaBlockMesh(0.46, 0.1, 0.13, BRASS_ACCENT_MAT, p, {
    bevel: 0.008,
    noEdges: true,
  });
  plaqueFace.position.set(0, 1.54, -1.13);
  plaqueFace.rotation.x = -0.22;
  furnGroup.add(plaqueFace);

  const brushPot = createBeveledKonohaDrumMesh(0.075, 0.068, 0.18, PAPER_STACK_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  brushPot.position.set(-0.62, 1.56, -1.42);
  furnGroup.add(brushPot);

  for (const bx of [-0.025, 0.025]) {
    const brushStem = createBeveledKonohaDrumMesh(0.012, 0.015, 0.26, DARK_WOOD_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    brushStem.position.set(-0.62 + bx, 1.66, -1.42);
    brushStem.rotation.z = bx * 4.5;
    furnGroup.add(brushStem);
  }

  // Sculpted LatheGeometry Red-and-White Ceremonial Kage Hat with flared conical brim & cloth drape!
  const kageHatGroup = new THREE.Group();
  kageHatGroup.name = 'Kage_Ceremonial_Hat';
  kageHatGroup.position.set(0.38, 1.48, -1.52);

  const hatVeilPts = [
    new THREE.Vector2(0.37, 0.0),
    new THREE.Vector2(0.39, 0.04),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.32, 0.16),
  ];
  const hatVeil = makeKonohaMesh(new THREE.LatheGeometry(hatVeilPts, 24), PAPER_STACK_MAT, p, {
    noEdges: true,
  });
  kageHatGroup.add(hatVeil);

  const hatDomePts = [
    new THREE.Vector2(0.45, 0.12),
    new THREE.Vector2(0.42, 0.16),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.06, 0.38),
    new THREE.Vector2(0.0, 0.41),
  ];
  const hatDome = makeKonohaMesh(new THREE.LatheGeometry(hatDomePts, 24), CRIMSON_SILK_MAT, p, {
    noEdges: true,
  });
  kageHatGroup.add(hatDome);

  const hatRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.43, 0.024, 10, 24),
    PAPER_STACK_MAT,
    p,
    { noEdges: true },
  );
  hatRing.rotation.x = Math.PI * 0.5;
  hatRing.position.y = 0.13;
  kageHatGroup.add(hatRing);

  const hatFinial = makeKonohaMesh(new THREE.SphereGeometry(0.045, 10, 8), BRASS_ACCENT_MAT, p, {
    noEdges: true,
  });
  hatFinial.position.y = 0.42;
  kageHatGroup.add(hatFinial);
  furnGroup.add(kageHatGroup);

  // Sculpted High-Back Executive Kage Throne Chair with contoured wood frame & padded armrests
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0.42, -3.15);

  const chairFoot = createBeveledKonohaDrumMesh(0.12, 0.42, 0.14, DARK_WOOD_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  chairFoot.position.y = 0.07;
  chairGroup.add(chairFoot);

  const chairStem = createBeveledKonohaDrumMesh(0.09, 0.11, 0.36, IRON_METAL_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  chairStem.position.y = 0.28;
  chairGroup.add(chairStem);

  const chairSeat = createBeveledKonohaBlockMesh(0.98, 0.19, 0.88, CRIMSON_SILK_MAT, p, {
    bevel: 0.05,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  chairSeat.position.set(0, 0.52, 0);
  chairGroup.add(chairSeat);

  const chairBackFrame = createBeveledKonohaBlockMesh(1.04, 1.24, 0.14, DARK_WOOD_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  chairBackFrame.position.set(0, 1.12, -0.44);
  chairGroup.add(chairBackFrame);

  const chairBackPad = createBeveledKonohaBlockMesh(0.86, 1.06, 0.16, CRIMSON_SILK_MAT, p, {
    bevel: 0.045,
    cornerRadius: 0.12,
    noEdges: true,
  });
  chairBackPad.position.set(0, 1.12, -0.36);
  chairGroup.add(chairBackPad);

  for (const sx of [-0.48, 0.48]) {
    const armPost = createBeveledKonohaBlockMesh(0.09, 0.34, 0.1, DARK_WOOD_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.025,
      noEdges: true,
    });
    armPost.position.set(sx, 0.68, 0.22);
    chairGroup.add(armPost);

    const armRest = createBeveledKonohaBlockMesh(0.14, 0.09, 0.78, DARK_WOOD_MAT, p, {
      bevel: 0.024,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    armRest.position.set(sx, 0.84, -0.06);
    chairGroup.add(armRest);

    const throneFinial = createBeveledKonohaDrumMesh(0.055, 0.07, 0.12, BRASS_ACCENT_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    throneFinial.position.set(sx, 1.78, -0.44);
    chairGroup.add(throneFinial);
  }
  furnGroup.add(chairGroup);

  // Flanking sculpted tall scroll archive bookshelves on left & rear-right
  const shelfL = buildScrollArchiveShelf(palettes, 2.2, 2.85, 0.62);
  shelfL.rotation.y = Math.PI * 0.5;
  shelfL.position.set(-4.72, 0.42, 2.65);
  furnGroup.add(shelfL);

  const shelfR = buildScrollArchiveShelf(palettes, 2.4, 2.85, 0.62);
  shelfR.rotation.y = -Math.PI * 0.5;
  shelfR.position.set(4.55, 0.42, -2.85);
  furnGroup.add(shelfR);

  // Sculpted Visitor Tea Lounge Sofa + 4-Legged Low Tea Table with Cast-Iron Teapot & Cups!
  const sofa = buildSculptedLoungeSofa(palettes, 2.45, FUTON_BLUE_MAT);
  sofa.position.set(3.38, 0.42, 2.15);
  sofa.rotation.y = -Math.PI * 0.5;
  furnGroup.add(sofa);

  const teaTable = buildSculptedLowTable(palettes, 1.48, 0.54, 0.9, CYPRESS_FLOOR_MAT);
  teaTable.position.set(1.85, 0.42, 2.15);
  teaTable.rotation.y = -Math.PI * 0.5;
  furnGroup.add(teaTable);

  const teaTray = createBeveledKonohaBlockMesh(0.56, 0.04, 0.4, DARK_WOOD_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.05,
    noEdges: true,
  });
  teaTray.position.set(1.85, 0.97, 2.15);
  furnGroup.add(teaTray);

  const pot = makeKonohaMesh(new THREE.SphereGeometry(0.13, 14, 12), IRON_METAL_MAT, p, {
    noEdges: true,
  });
  pot.scale.set(1, 0.78, 1);
  pot.position.set(1.85, 1.07, 2.08);
  furnGroup.add(pot);

  for (const cx of [-0.14, 0.14]) {
    const cup = createBeveledKonohaDrumMesh(0.055, 0.042, 0.09, PAPER_STACK_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    cup.position.set(1.85 + cx, 1.03, 2.26);
    furnGroup.add(cup);
  }

  // Two sculpted 4-post Japanese andon floor lanterns flanking the Kage desk
  const lanterns: THREE.Object3D[] = [];
  for (const lx of [-2.85, 2.85]) {
    const { group: lGroup, glow } = buildSculptedAndonLantern(palettes, 1.5);
    lGroup.position.set(lx, 0.42, -2.35);
    furnGroup.add(lGroup);
    lanterns.push(glow);
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: lanterns };
}

/* ============================================================================
 * 2. MISSION ASSIGNMENT HALL & BOUNTY DESK (2x2 · H 4.95m)
 * ========================================================================== */
function buildInteriorMissionHall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_02_Mission_Assignment_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildCutawayRoomShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.35,
    floorMat: CYPRESS_FLOOR_MAT,
  });
  root.add(shell);

  // Framed Shinobi Bounty & Quest Noticeboard with overhanging cornice hood & pinned S/A/B/C/D contracts
  const boardFrame = createBeveledKonohaBlockMesh(0.18, 2.38, 5.25, DARK_WOOD_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.06,
    subtleEdges: true,
    name: 'Mission_Bounty_Board',
  });
  boardFrame.position.set(-5.2, 2.55, 0.4);
  root.add(boardFrame);

  const boardHood = createBeveledKonohaBlockMesh(0.32, 0.14, 5.48, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  boardHood.position.set(-5.14, 3.78, 0.4);
  root.add(boardHood);

  const boardSill = createBeveledKonohaBlockMesh(0.28, 0.12, 5.42, DARK_WOOD_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  boardSill.position.set(-5.15, 1.34, 0.4);
  root.add(boardSill);

  const boardCork = createBeveledKonohaBlockMesh(0.2, 2.05, 4.85, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  boardCork.position.set(-5.17, 2.55, 0.4);
  root.add(boardCork);

  const rankColors = [CRIMSON_SILK_MAT, BRASS_ACCENT_MAT, FUTON_BLUE_MAT, CHALKBOARD_GREEN_MAT, PAPER_STACK_MAT];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const sheet = createBeveledKonohaBlockMesh(
        0.04,
        0.5,
        0.58,
        rankColors[(row * 2 + col) % rankColors.length],
        p,
        { bevel: 0.006, cornerRadius: 0.02, noEdges: true },
      );
      sheet.position.set(-5.06, 1.9 + row * 0.65, -1.55 + col * 0.78);
      root.add(sheet);
    }
  }

  for (const wx of [-3.2, 3.2]) {
    const win = buildShojiWindowPanel(palettes, 2.2, 2.0);
    win.position.set(wx, 2.85, -5.26);
    root.add(win);
  }
  const hallPlaque = createBeveledKonohaBlockMesh(3.25, 0.94, 0.16, CRIMSON_SILK_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  hallPlaque.position.set(0, 3.45, -5.2);
  root.add(hallPlaque);

  const plaqueBorder = createBeveledKonohaBlockMesh(3.4, 1.06, 0.12, BRASS_ACCENT_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.09,
    noEdges: true,
  });
  plaqueBorder.position.set(0, 3.45, -5.22);
  root.add(plaqueBorder);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Mission_Hall_Counters_And_Benches';

  // Paneled Mission Assignment Desk with carved front bays, brass kickplate & overhanging beveled top
  const counterBase = createBeveledKonohaBlockMesh(7.6, 1.04, 1.32, DARK_WOOD_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.09,
    subtleEdges: true,
    name: 'Mission_Assignment_Counter',
  });
  counterBase.position.set(0.35, 0.94, -1.95);
  furnGroup.add(counterBase);

  for (const px of [-2.2, 0.35, 2.9]) {
    const panel = createBeveledKonohaBlockMesh(2.05, 0.72, 0.08, CRIMSON_SILK_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.05,
      noEdges: true,
    });
    panel.position.set(px, 0.94, -1.28);
    furnGroup.add(panel);

    const rearDrawer = createBeveledKonohaBlockMesh(1.42, 0.28, 0.07, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.03,
      noEdges: true,
    });
    rearDrawer.position.set(px, 1.16, -2.61);
    furnGroup.add(rearDrawer);

    const rearPull = createBeveledKonohaBlockMesh(0.28, 0.045, 0.05, BRASS_ACCENT_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    rearPull.position.set(px, 1.16, -2.65);
    furnGroup.add(rearPull);
  }

  const counterTop = createBeveledKonohaBlockMesh(7.96, 0.15, 1.72, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  counterTop.position.set(0.35, 1.5, -1.95);
  furnGroup.add(counterTop);

  // 3 Examiner station ledger cubbies + sculpted mini andon lamps + wooden chairs behind counter
  const deskLanterns: THREE.Object3D[] = [];
  for (const cx of [-2.2, 0.35, 2.9]) {
    const ledger = createBeveledKonohaBlockMesh(0.62, 0.16, 0.44, PAPER_STACK_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    ledger.position.set(cx, 1.65, -1.85);
    furnGroup.add(ledger);

    const lampBase = createBeveledKonohaBlockMesh(0.28, 0.07, 0.28, DARK_WOOD_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.04,
      noEdges: true,
    });
    lampBase.position.set(cx + 0.58, 1.61, -2.15);
    furnGroup.add(lampBase);

    const lamp = createBeveledKonohaBlockMesh(0.22, 0.4, 0.22, WARM_LANTERN_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.04,
      noEdges: true,
    });
    lamp.position.set(cx + 0.58, 1.84, -2.15);
    furnGroup.add(lamp);
    deskLanterns.push(lamp);

    const lampCap = createBeveledKonohaBlockMesh(0.3, 0.06, 0.3, DARK_WOOD_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.05,
      noEdges: true,
    });
    lampCap.position.set(cx + 0.58, 2.06, -2.15);
    furnGroup.add(lampCap);

    const chair = buildSculptedWoodChair(palettes, CYPRESS_FLOOR_MAT);
    chair.position.set(cx, 0.42, -3.22);
    furnGroup.add(chair);
  }

  const rearArchive = buildScrollArchiveShelf(palettes, 4.6, 2.45, 0.58);
  rearArchive.position.set(0.35, 0.42, -4.75);
  furnGroup.add(rearArchive);

  // Open-leg Waiting Squad Benches with chamfered seat planks, angled legs & rounded crimson seat pads
  for (const bx of [-2.45, 2.35]) {
    const benchPlank = createBeveledKonohaBlockMesh(2.65, 0.11, 0.72, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.09,
      subtleEdges: true,
    });
    benchPlank.position.set(bx, 0.88, 2.3);
    furnGroup.add(benchPlank);

    const benchPad = createBeveledKonohaBlockMesh(2.35, 0.09, 0.56, CRIMSON_SILK_MAT, p, {
      bevel: 0.028,
      cornerRadius: 0.09,
      noEdges: true,
    });
    benchPad.position.set(bx, 0.96, 2.3);
    furnGroup.add(benchPad);

    for (const lx of [-1.05, 1.05]) {
      for (const lz of [-0.24, 0.24]) {
        const leg = createBeveledKonohaBlockMesh(0.11, 0.44, 0.11, DARK_WOOD_MAT, p, {
          bevel: 0.018,
          cornerRadius: 0.03,
          subtleEdges: true,
        });
        leg.position.set(bx + lx, 0.64, 2.3 + lz);
        furnGroup.add(leg);
      }
    }
    const stretcher = createBeveledKonohaBlockMesh(2.1, 0.08, 0.1, DARK_WOOD_MAT, p, {
      bevel: 0.014,
      noEdges: true,
    });
    stretcher.position.set(bx, 0.58, 2.3);
    furnGroup.add(stretcher);
  }

  // Open-legged Central Squad Briefing Map Table with lower shelf & brass scroll weights
  const mapTable = buildSculptedLowTable(palettes, 1.65, 0.96, 1.15, DARK_WOOD_MAT);
  mapTable.position.set(0, 0.42, 0.55);
  furnGroup.add(mapTable);

  const openMap = createBeveledKonohaBlockMesh(1.26, 0.045, 0.84, PAPER_STACK_MAT, p, {
    bevel: 0.01,
    cornerRadius: 0.03,
    noEdges: true,
  });
  openMap.position.set(0, 1.4, 0.55);
  furnGroup.add(openMap);

  for (const wx of [-0.56, 0.56]) {
    const weight = createBeveledKonohaDrumMesh(0.038, 0.038, 0.88, BRASS_ACCENT_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    weight.rotation.x = Math.PI * 0.5;
    weight.position.set(wx, 1.44, 0.55);
    furnGroup.add(weight);
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: deskLanterns };
}

/* ============================================================================
 * 3. SHINOBI ACADEMY TIERED CLASSROOM (2x2 · H 4.95m)
 * ========================================================================== */
function buildInteriorAcademyClassroom(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_03_Shinobi_Academy_Classroom';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildCutawayRoomShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.35,
    floorMat: CYPRESS_FLOOR_MAT,
  });
  root.add(shell);

  // Framed Green Chalkboard with projecting chalk tray & chakra-nature diagram
  const chalkFrame = createBeveledKonohaBlockMesh(6.85, 1.98, 0.16, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
    name: 'Academy_Chalkboard',
  });
  chalkFrame.position.set(0.35, 2.58, -5.2);
  root.add(chalkFrame);

  const chalkTray = createBeveledKonohaBlockMesh(6.95, 0.1, 0.28, DARK_WOOD_MAT, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  chalkTray.position.set(0.35, 1.62, -5.12);
  root.add(chalkTray);

  const chalkSurface = createBeveledKonohaBlockMesh(6.48, 1.65, 0.18, CHALKBOARD_GREEN_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.03,
    noEdges: true,
  });
  chalkSurface.position.set(0.35, 2.58, -5.18);
  root.add(chalkSurface);

  const chalkRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.46, 0.024, 10, 26),
    PAPER_STACK_MAT,
    p,
    { noEdges: true },
  );
  chalkRing.position.set(-1.35, 2.6, -5.08);
  root.add(chalkRing);

  const chalkRing2 = makeKonohaMesh(
    new THREE.TorusGeometry(0.36, 0.022, 10, 24),
    BRASS_ACCENT_MAT,
    p,
    { noEdges: true },
  );
  chalkRing2.position.set(1.65, 2.62, -5.08);
  root.add(chalkRing2);

  for (const [ex, mat] of [
    [-0.95, CRIMSON_SILK_MAT],
    [0.45, PAPER_STACK_MAT],
    [2.15, BRASS_ACCENT_MAT],
  ] as const) {
    const eraser = createBeveledKonohaBlockMesh(0.24, 0.06, 0.1, mat, p, {
      bevel: 0.01,
      cornerRadius: 0.02,
      noEdges: true,
    });
    eraser.position.set(ex, 1.69, -5.05);
    root.add(eraser);
  }

  for (const wz of [-2.4, 0.4, 3.2]) {
    const win = buildShojiWindowPanel(palettes, 2.25, 2.15);
    win.rotation.y = Math.PI * 0.5;
    win.position.set(-5.24, 2.75, wz);
    root.add(win);
  }

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Academy_Desks_And_Podium';

  // Beveled instructor dais stage & sculpted tapered lecture podium
  const stage = createBeveledKonohaBlockMesh(7.45, 0.28, 2.3, DARK_WOOD_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  stage.position.set(0.35, 0.54, -3.95);
  furnGroup.add(stage);

  const podiumBase = createBeveledKonohaBlockMesh(1.32, 0.14, 0.92, DARK_WOOD_MAT, p, {
    bevel: 0.022,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  podiumBase.position.set(0.35, 0.74, -3.55);
  furnGroup.add(podiumBase);

  const podiumBody = createBeveledKonohaBlockMesh(1.12, 0.92, 0.72, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.07,
    subtleEdges: true,
    name: 'Instructor_Lecture_Podium',
  });
  podiumBody.position.set(0.35, 1.24, -3.55);
  furnGroup.add(podiumBody);

  const podiumSlope = createBeveledKonohaBlockMesh(1.52, 0.12, 0.96, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  podiumSlope.position.set(0.35, 1.74, -3.52);
  podiumSlope.rotation.x = 0.16;
  furnGroup.add(podiumSlope);

  const gradeBook = createBeveledKonohaBlockMesh(0.48, 0.07, 0.36, CRIMSON_SILK_MAT, p, {
    bevel: 0.012,
    cornerRadius: 0.025,
    noEdges: true,
  });
  gradeBook.position.set(0.35, 1.84, -3.52);
  gradeBook.rotation.x = 0.16;
  furnGroup.add(gradeBook);

  // 3 stepped lecture-hall tiers of OPEN-FRAME wooden student desks & slatted benches!
  for (let row = 0; row < 3; row++) {
    const tierH = row * 0.34;
    const rz = -0.85 + row * 2.15;
    const baseY = 0.42 + tierH;

    if (tierH > 0.01) {
      const riser = createBeveledKonohaBlockMesh(8.25, tierH, 1.98, DARK_WOOD_MAT, p, {
        bevel: 0.028,
        cornerRadius: 0.09,
        subtleEdges: true,
      });
      riser.position.set(0.35, 0.42 + tierH * 0.5, rz + 0.2);
      furnGroup.add(riser);
    }

    for (const side of [-1, 1]) {
      const dx = 0.35 + side * 2.22;

      // Open-frame desk legs + under-desk cubby shelf + beveled writing desktop
      for (const lx of [-1.52, 0, 1.52]) {
        const leg = createBeveledKonohaBlockMesh(0.11, 0.74, 0.56, DARK_WOOD_MAT, p, {
          bevel: 0.018,
          cornerRadius: 0.03,
          subtleEdges: true,
        });
        leg.position.set(dx + lx, baseY + 0.37, rz - 0.18);
        furnGroup.add(leg);
      }
      const cubby = createBeveledKonohaBlockMesh(3.26, 0.06, 0.48, DARK_WOOD_MAT, p, {
        bevel: 0.012,
        noEdges: true,
      });
      cubby.position.set(dx, baseY + 0.56, rz - 0.18);
      furnGroup.add(cubby);

      const deskTop = createBeveledKonohaBlockMesh(3.52, 0.1, 0.72, CYPRESS_FLOOR_MAT, p, {
        bevel: 0.024,
        cornerRadius: 0.075,
        subtleEdges: true,
      });
      deskTop.position.set(dx, baseY + 0.76, rz - 0.18);
      furnGroup.add(deskTop);

      // Open-frame student seating bench with twin end-legs & backrest rail
      for (const lx of [-1.46, 0, 1.46]) {
        const bLeg = createBeveledKonohaBlockMesh(0.1, 0.44, 0.36, DARK_WOOD_MAT, p, {
          bevel: 0.015,
          cornerRadius: 0.025,
          subtleEdges: true,
        });
        bLeg.position.set(dx + lx, baseY + 0.22, rz + 0.52);
        furnGroup.add(bLeg);

        const backPost = createBeveledKonohaBlockMesh(0.08, 0.34, 0.08, DARK_WOOD_MAT, p, {
          bevel: 0.012,
          cornerRadius: 0.02,
          noEdges: true,
        });
        backPost.position.set(dx + lx, baseY + 0.62, rz + 0.68);
        furnGroup.add(backPost);
      }
      const benchSeat = createBeveledKonohaBlockMesh(3.48, 0.09, 0.44, CYPRESS_FLOOR_MAT, p, {
        bevel: 0.02,
        cornerRadius: 0.07,
        subtleEdges: true,
      });
      benchSeat.position.set(dx, baseY + 0.45, rz + 0.52);
      furnGroup.add(benchSeat);

      const benchBackRail = createBeveledKonohaBlockMesh(3.44, 0.1, 0.07, CYPRESS_FLOOR_MAT, p, {
        bevel: 0.016,
        cornerRadius: 0.03,
        subtleEdges: true,
      });
      benchBackRail.position.set(dx, baseY + 0.74, rz + 0.68);
      furnGroup.add(benchBackRail);

      // Student scroll notebooks resting on desks
      for (const nx of [-0.95, 0.85]) {
        const notebook = createBeveledKonohaBlockMesh(0.42, 0.04, 0.3, PAPER_STACK_MAT, p, {
          bevel: 0.008,
          cornerRadius: 0.02,
          noEdges: true,
        });
        notebook.position.set(dx + nx, baseY + 0.83, rz - 0.18);
        notebook.rotation.y = (row + side) * 0.1;
        furnGroup.add(notebook);
      }
    }
  }

  addExplode(explodeLayers, furnGroup, 1.2);
  root.add(furnGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/* ============================================================================
 * 4. ICHIRAKU RAMEN COUNTER & TEAHOUSE INTERIOR (2x1 · H 4.35m)
 * ========================================================================== */
function buildInteriorRamenTeahouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_04_Ichiraku_Ramen_And_Teahouse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildCutawayRoomShell(palettes, {
    w: 11.2,
    d: 5.5,
    wallH: 3.75,
    floorMat: CYPRESS_FLOOR_MAT,
  });
  root.add(shell);

  // Hanging chamfered wooden menu strips along the rear kitchen wall
  for (let m = 0; m < 7; m++) {
    const plaque = createBeveledKonohaBlockMesh(0.36, 1.04, 0.06, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    plaque.position.set(-4.1 + m * 0.58, 2.78, -2.4);
    root.add(plaque);
  }

  const teaWin = buildShojiWindowPanel(palettes, 2.6, 1.85);
  teaWin.position.set(3.25, 2.55, -2.42);
  root.add(teaWin);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Ramen_Bar_And_Tea_Alcove';

  // Slatted cypress Ichiraku ramen bar counter with brass footrest rail & overhanging beveled bar top
  const counterFront = createBeveledKonohaBlockMesh(5.35, 1.02, 0.72, DARK_WOOD_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
    name: 'Ichiraku_Ramen_Counter',
  });
  counterFront.position.set(-2.15, 0.92, 0.28);
  furnGroup.add(counterFront);

  // Vertical wood slat ribs across the counter front apron
  for (let sl = 0; sl < 11; sl++) {
    const slat = createBeveledKonohaBlockMesh(0.14, 0.84, 0.06, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.012,
      cornerRadius: 0.02,
      noEdges: true,
    });
    slat.position.set(-4.45 + sl * 0.46, 0.92, 0.65);
    furnGroup.add(slat);
  }

  // Brass footrest bar running along front base of ramen counter
  const footBar = createBeveledKonohaDrumMesh(0.035, 0.035, 5.1, BRASS_ACCENT_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  footBar.rotation.z = Math.PI * 0.5;
  footBar.position.set(-2.15, 0.58, 0.82);
  furnGroup.add(footBar);

  const counterSlab = createBeveledKonohaBlockMesh(5.66, 0.15, 1.02, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  counterSlab.position.set(-2.15, 1.48, 0.28);
  furnGroup.add(counterSlab);

  // Kitchen stove hearth & twin steaming iron broth cauldrons behind the counter
  const stove = createBeveledKonohaBlockMesh(4.2, 0.95, 0.92, p.stoneDark, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  stove.position.set(-2.55, 0.88, -1.85);
  furnGroup.add(stove);

  for (const px of [-3.45, -1.85]) {
    const pot = createBeveledKonohaDrumMesh(0.42, 0.38, 0.52, IRON_METAL_MAT, p, {
      radialSegments: 18,
      subtleEdges: true,
    });
    pot.position.set(px, 1.56, -1.82);
    furnGroup.add(pot);

    const potRim = makeKonohaMesh(
      new THREE.TorusGeometry(0.42, 0.035, 10, 22),
      IRON_METAL_MAT,
      p,
      { noEdges: true },
    );
    potRim.rotation.x = Math.PI * 0.5;
    potRim.position.set(px, 1.81, -1.82);
    furnGroup.add(potRim);

    const brothGlow = createBeveledKonohaDrumMesh(0.36, 0.36, 0.06, WARM_LANTERN_MAT, p, {
      radialSegments: 16,
      noEdges: true,
    });
    brothGlow.position.set(px, 1.82, -1.82);
    furnGroup.add(brothGlow);

    const fireBox = createBeveledKonohaBlockMesh(0.56, 0.26, 0.08, WARM_LANTERN_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      noEdges: true,
    });
    fireBox.position.set(px, 0.64, -1.38);
    furnGroup.add(fireBox);

    const ladleHandle = createBeveledKonohaDrumMesh(0.02, 0.024, 0.48, DARK_WOOD_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    ladleHandle.rotation.z = 0.55;
    ladleHandle.position.set(px + 0.16, 1.94, -1.82);
    furnGroup.add(ladleHandle);
  }

  // Sculpted LatheGeometry ramen bowl geometry for counter servings
  const miniBowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.22, 0.15),
    new THREE.Vector2(0.24, 0.2),
    new THREE.Vector2(0.2, 0.2),
    new THREE.Vector2(0.1, 0.06),
  ];
  const miniBowlGeo = new THREE.LatheGeometry(miniBowlPts, 20);

  // 5 sculpted 4-legged wooden ramen stools with circular footrest rings & Lathe ramen bowls
  for (let s = 0; s < 5; s++) {
    const sx = -4.25 + s * 1.04;
    const stoolSeat = createBeveledKonohaDrumMesh(0.29, 0.29, 0.11, CYPRESS_FLOOR_MAT, p, {
      radialSegments: 18,
      subtleEdges: true,
    });
    stoolSeat.position.set(sx, 0.99, 1.32);
    furnGroup.add(stoolSeat);

    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
      const sLeg = createBeveledKonohaDrumMesh(0.038, 0.044, 0.56, DARK_WOOD_MAT, p, {
        radialSegments: 8,
        noEdges: true,
      });
      sLeg.position.set(sx + Math.cos(la) * 0.17, 0.69, 1.32 + Math.sin(la) * 0.17);
      furnGroup.add(sLeg);
    }

    const footRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.18, 0.022, 8, 18),
      DARK_WOOD_MAT,
      p,
      { noEdges: true },
    );
    footRing.rotation.x = Math.PI * 0.5;
    footRing.position.set(sx, 0.62, 1.32);
    furnGroup.add(footRing);

    if (s % 2 === 0) {
      const bowl = makeKonohaMesh(miniBowlGeo, CRIMSON_SILK_MAT, p, { noEdges: true });
      bowl.position.set(sx, 1.56, 0.35);
      furnGroup.add(bowl);

      const soup = createBeveledKonohaDrumMesh(0.19, 0.19, 0.03, WARM_LANTERN_MAT, p, {
        radialSegments: 14,
        noEdges: true,
      });
      soup.position.set(sx, 1.72, 0.35);
      furnGroup.add(soup);
    }
  }

  // Overhead crimson noren curtains with chamfered wooden canopy header
  const norenBar = createBeveledKonohaDrumMesh(0.055, 0.055, 5.28, DARK_WOOD_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  norenBar.rotation.z = Math.PI * 0.5;
  norenBar.position.set(-2.15, 3.65, 0.35);
  furnGroup.add(norenBar);

  for (const nx of [-4.72, 0.42]) {
    const post = createBeveledKonohaBlockMesh(0.18, 3.3, 0.18, DARK_WOOD_MAT, p, {
      bevel: 0.022,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    post.position.set(nx, 2.06, 0.35);
    furnGroup.add(post);
  }
  for (let n = 0; n < 4; n++) {
    const flap = createBeveledKonohaBlockMesh(1.12, 0.72, 0.06, CRIMSON_SILK_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    flap.position.set(-3.92 + n * 1.18, 3.25, 0.35);
    furnGroup.add(flap);
  }

  // Right half: Raised chamfered tatami tea alcove + sculpted 4-legged chabudai + pillowed zabuton cushions
  const tatamiDeck = createBeveledKonohaBlockMesh(3.88, 0.22, 3.88, TATAMI_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.14,
    subtleEdges: true,
    name: 'Teahouse_Tatami_Alcove',
  });
  tatamiDeck.position.set(3.15, 0.52, -0.25);
  furnGroup.add(tatamiDeck);

  const chabudai = buildSculptedLowTable(palettes, 1.78, 0.48, 1.26, DARK_WOOD_MAT);
  chabudai.position.set(3.15, 0.62, -0.25);
  furnGroup.add(chabudai);

  const teapot = makeKonohaMesh(new THREE.SphereGeometry(0.18, 16, 12), IRON_METAL_MAT, p, {
    noEdges: true,
  });
  teapot.scale.set(1, 0.78, 1);
  teapot.position.set(3.15, 1.23, -0.25);
  furnGroup.add(teapot);

  for (const cz of [-1.25, 0.75]) {
    for (const cx of [2.58, 3.72]) {
      const cushion = createBeveledKonohaBlockMesh(0.7, 0.16, 0.7, CRIMSON_SILK_MAT, p, {
        bevel: 0.055,
        cornerRadius: 0.16,
        noEdges: true,
      });
      cushion.position.set(cx, 0.7, cz);
      furnGroup.add(cushion);

      const tuft = makeKonohaMesh(new THREE.SphereGeometry(0.045, 8, 8), BRASS_ACCENT_MAT, p, {
        noEdges: true,
      });
      tuft.scale.set(1, 0.5, 1);
      tuft.position.set(cx, 0.78, cz);
      furnGroup.add(tuft);
    }
  }

  // Sculpted LatheGeometry glowing oval paper Chōchin hanging lantern with dark-wood caps!
  const chochinPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.12, 0.02),
    new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.28, 0.28),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.12, 0.52),
    new THREE.Vector2(0.0, 0.54),
  ];
  const shopLantern = makeKonohaMesh(new THREE.LatheGeometry(chochinPts, 20), WARM_LANTERN_MAT, p, {
    noEdges: true,
  });
  shopLantern.position.set(0.42, 2.86, 0.35);
  furnGroup.add(shopLantern);

  for (const cy of [2.87, 3.4]) {
    const cap = createBeveledKonohaDrumMesh(0.13, 0.13, 0.06, DARK_WOOD_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    cap.position.set(0.42, cy, 0.35);
    furnGroup.add(cap);
  }

  const lanternBand = makeKonohaMesh(
    new THREE.TorusGeometry(0.275, 0.022, 8, 20),
    CRIMSON_SILK_MAT,
    p,
    { noEdges: true },
  );
  lanternBand.rotation.x = Math.PI * 0.5;
  lanternBand.position.set(0.42, 3.14, 0.35);
  furnGroup.add(lanternBand);

  // Countertop bamboo chopstick cylinder & chili/soy sauce condiment caddies
  for (const cx of [-3.65, -1.65]) {
    const chopCup = createBeveledKonohaDrumMesh(0.075, 0.075, 0.22, DARK_WOOD_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    chopCup.position.set(cx, 1.65, -0.02);
    furnGroup.add(chopCup);

    const soyCruet = createBeveledKonohaDrumMesh(0.048, 0.062, 0.16, CRIMSON_SILK_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    soyCruet.position.set(cx + 0.18, 1.62, -0.02);
    furnGroup.add(soyCruet);
  }

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [shopLantern] };
}

/* ============================================================================
 * 5. PLAYER SHINOBI APARTMENT & SAFEHOUSE (2x1 · H 4.2m)
 * ========================================================================== */
function buildInteriorShinobiSafehouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_05_Player_Shinobi_Safehouse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildCutawayRoomShell(palettes, {
    w: 11.2,
    d: 5.5,
    wallH: 3.6,
    floorMat: CYPRESS_FLOOR_MAT,
    tatamiGrid: true,
  });
  root.add(shell);

  const balconyWin = buildShojiWindowPanel(palettes, 3.4, 2.35);
  balconyWin.position.set(-1.85, 2.05, -2.42);
  root.add(balconyWin);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Safehouse_Living_And_Gear_Props';

  // Plush rounded Japanese Futon bed with rolled blanket cuff & soft bolster pillow
  const futonBase = createBeveledKonohaBlockMesh(1.98, 0.24, 2.58, PAPER_STACK_MAT, p, {
    bevel: 0.075,
    cornerRadius: 0.22,
    subtleEdges: true,
    name: 'Safehouse_Futon_Bed',
  });
  futonBase.position.set(-3.45, 0.58, 0.35);
  furnGroup.add(futonBase);

  const quilt = createBeveledKonohaBlockMesh(1.9, 0.22, 1.82, FUTON_BLUE_MAT, p, {
    bevel: 0.08,
    cornerRadius: 0.22,
    noEdges: true,
  });
  quilt.position.set(-3.45, 0.72, 0.65);
  furnGroup.add(quilt);

  const quiltFold = createBeveledKonohaDrumMesh(0.11, 0.11, 1.82, PAPER_STACK_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  quiltFold.rotation.z = Math.PI * 0.5;
  quiltFold.position.set(-3.45, 0.78, -0.22);
  furnGroup.add(quiltFold);

  const pillow = createBeveledKonohaBlockMesh(0.96, 0.22, 0.48, CRIMSON_SILK_MAT, p, {
    bevel: 0.075,
    cornerRadius: 0.16,
    noEdges: true,
  });
  pillow.position.set(-3.45, 0.78, -0.58);
  furnGroup.add(pillow);

  const sideBolster = createBeveledKonohaDrumMesh(0.11, 0.11, 1.54, CRIMSON_SILK_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  sideBolster.rotation.x = Math.PI * 0.5;
  sideBolster.position.set(-4.22, 0.82, 0.55);
  furnGroup.add(sideBolster);

  // Kneehole Shinobi Gear Workbench with side drawer pedestal, open leg & beveled tabletop
  const drawerPed = createBeveledKonohaBlockMesh(0.76, 0.84, 0.92, DARK_WOOD_MAT, p, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
    name: 'Shinobi_Gear_Desk',
  });
  drawerPed.position.set(1.12, 0.84, -1.68);
  furnGroup.add(drawerPed);

  for (const dy of [0.68, 1.0]) {
    const pull = createBeveledKonohaBlockMesh(0.24, 0.045, 0.05, BRASS_ACCENT_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    pull.position.set(1.12, dy, -1.2);
    furnGroup.add(pull);
  }

  for (const lz of [-2.05, -1.32]) {
    const deskLeg = createBeveledKonohaBlockMesh(0.12, 0.84, 0.12, DARK_WOOD_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    deskLeg.position.set(-0.76, 0.84, lz);
    furnGroup.add(deskLeg);
  }

  const deskTop = createBeveledKonohaBlockMesh(2.54, 0.12, 1.06, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  deskTop.position.set(0.35, 1.32, -1.68);
  furnGroup.add(deskTop);

  // Real sculpted 4-legged wooden desk chair!
  const deskChair = buildSculptedWoodChair(palettes, CYPRESS_FLOOR_MAT);
  deskChair.rotation.y = Math.PI;
  deskChair.position.set(0.18, 0.42, -0.68);
  furnGroup.add(deskChair);

  const deskLampBase = createBeveledKonohaDrumMesh(0.16, 0.2, 0.08, DARK_WOOD_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  deskLampBase.position.set(-0.55, 1.42, -1.78);
  furnGroup.add(deskLampBase);

  const deskLamp = createBeveledKonohaDrumMesh(0.16, 0.2, 0.36, WARM_LANTERN_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  deskLamp.position.set(-0.55, 1.62, -1.78);
  furnGroup.add(deskLamp);

  const studyScroll = createBeveledKonohaBlockMesh(0.86, 0.04, 0.48, PAPER_STACK_MAT, p, {
    bevel: 0.008,
    cornerRadius: 0.02,
    noEdges: true,
  });
  studyScroll.position.set(0.38, 1.4, -1.65);
  furnGroup.add(studyScroll);

  for (let cup = 0; cup < 2; cup++) {
    const ramenCup = createBeveledKonohaDrumMesh(0.1, 0.08, 0.2, CRIMSON_SILK_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    ramenCup.position.set(1.12 + cup * 0.24, 1.48, -1.55);
    furnGroup.add(ramenCup);
  }

  // Sculpted Japanese Tansu Wardrobe with crown cornice, recessed paneled doors & brass handles!
  const wardrobePlinth = createBeveledKonohaBlockMesh(2.04, 0.16, 0.92, DARK_WOOD_MAT, p, {
    bevel: 0.025,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  wardrobePlinth.position.set(3.65, 0.5, -1.82);
  furnGroup.add(wardrobePlinth);

  const wardrobe = createBeveledKonohaBlockMesh(1.94, 2.38, 0.84, DARK_WOOD_MAT, p, {
    bevel: 0.032,
    cornerRadius: 0.07,
    subtleEdges: true,
    name: 'Safehouse_Wardrobe',
  });
  wardrobe.position.set(3.65, 1.72, -1.82);
  furnGroup.add(wardrobe);

  const wardrobeCrown = createBeveledKonohaBlockMesh(2.14, 0.14, 0.98, DARK_WOOD_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  wardrobeCrown.position.set(3.65, 2.94, -1.8);
  furnGroup.add(wardrobeCrown);

  for (const sx of [-0.44, 0.44]) {
    const door = createBeveledKonohaBlockMesh(0.76, 1.92, 0.06, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.016,
      cornerRadius: 0.04,
      noEdges: true,
    });
    door.position.set(3.65 + sx, 1.76, -1.39);
    furnGroup.add(door);

    const handle = makeKonohaMesh(
      new THREE.TorusGeometry(0.065, 0.016, 8, 16),
      BRASS_ACCENT_MAT,
      p,
      { noEdges: true },
    );
    handle.position.set(3.65 + (sx < 0 ? -0.1 : 0.1), 1.72, -1.34);
    furnGroup.add(handle);
  }

  // Mini kitchenette counter with recessed cabinet bays, overhanging counter, cast-iron kettle & brass faucet
  const kitchenCounter = createBeveledKonohaBlockMesh(2.24, 0.88, 0.86, DARK_WOOD_MAT, p, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
    name: 'Safehouse_Kitchenette',
  });
  kitchenCounter.position.set(3.45, 0.86, 1.15);
  furnGroup.add(kitchenCounter);

  for (const kx of [2.92, 3.98]) {
    const cabDoor = createBeveledKonohaBlockMesh(0.86, 0.64, 0.06, CYPRESS_FLOOR_MAT, p, {
      bevel: 0.014,
      cornerRadius: 0.04,
      noEdges: true,
    });
    cabDoor.position.set(kx, 0.86, 0.71);
    furnGroup.add(cabDoor);

    const cabPull = createBeveledKonohaBlockMesh(0.18, 0.04, 0.04, BRASS_ACCENT_MAT, p, {
      bevel: 0.008,
      noEdges: true,
    });
    cabPull.position.set(kx, 0.94, 0.67);
    furnGroup.add(cabPull);
  }

  const kitchenTop = createBeveledKonohaBlockMesh(2.38, 0.12, 0.98, CYPRESS_FLOOR_MAT, p, {
    bevel: 0.026,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  kitchenTop.position.set(3.45, 1.36, 1.15);
  furnGroup.add(kitchenTop);

  const sinkBasin = createBeveledKonohaBlockMesh(0.72, 0.05, 0.54, IRON_METAL_MAT, p, {
    bevel: 0.014,
    cornerRadius: 0.09,
    noEdges: true,
  });
  sinkBasin.position.set(4.02, 1.43, 1.15);
  furnGroup.add(sinkBasin);

  const faucetNeck = createBeveledKonohaDrumMesh(0.032, 0.036, 0.28, BRASS_ACCENT_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  faucetNeck.position.set(4.02, 1.56, 0.94);
  furnGroup.add(faucetNeck);

  const kettle = makeKonohaMesh(new THREE.SphereGeometry(0.22, 16, 12), IRON_METAL_MAT, p, {
    noEdges: true,
  });
  kettle.scale.set(1, 0.82, 1);
  kettle.position.set(2.96, 1.58, 1.12);
  furnGroup.add(kettle);

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [deskLamp] };
}

/* ============================================================================
 * 6. SHINOBI HOSPITAL & MEDICAL CLINIC ROOM (2x1 · H 4.35m)
 * ========================================================================== */
function buildInteriorMedicalClinic(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Interior_06_Shinobi_Hospital_Medical_Clinic';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildCutawayRoomShell(palettes, {
    w: 11.2,
    d: 5.5,
    wallH: 3.75,
    floorMat: CLINIC_TILE_MAT,
    wallMat: CLINIC_TILE_MAT,
  });
  root.add(shell);

  const clinicWin = buildShojiWindowPanel(palettes, 3.2, 2.0);
  clinicWin.position.set(-2.85, 2.55, -2.42);
  root.add(clinicWin);

  const crossBacking = createBeveledKonohaDrumMesh(0.58, 0.58, 0.07, PAPER_STACK_MAT, p, {
    radialSegments: 22,
    subtleEdges: true,
  });
  crossBacking.rotation.x = Math.PI * 0.5;
  crossBacking.position.set(0.35, 3.05, -2.42);
  root.add(crossBacking);

  const crossH = createBeveledKonohaBlockMesh(0.76, 0.22, 0.08, CRIMSON_SILK_MAT, p, {
    bevel: 0.015,
    cornerRadius: 0.04,
    noEdges: true,
  });
  crossH.position.set(0.35, 3.05, -2.37);
  root.add(crossH);

  const crossV = createBeveledKonohaBlockMesh(0.22, 0.76, 0.08, CRIMSON_SILK_MAT, p, {
    bevel: 0.015,
    cornerRadius: 0.04,
    noEdges: true,
  });
  crossV.position.set(0.35, 3.05, -2.37);
  root.add(crossV);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Medical_Clinic_Beds_And_Apothecary';

  // Two open-frame tubular steel Hospital Recovery Beds with plush rounded mattresses & IV drip stands!
  for (const [bx, idx] of [
    [-3.45, 1],
    [-0.45, 2],
  ] as const) {
    // 4 tubular steel legs + open rail chassis
    for (const lx of [-0.84, 0.84]) {
      for (const lz of [-1.18, 1.18]) {
        const isHead = lz < 0;
        const postH = isHead ? 1.12 : 0.82;
        const post = createBeveledKonohaDrumMesh(0.048, 0.048, postH, IRON_METAL_MAT, p, {
          radialSegments: 10,
          noEdges: true,
        });
        post.position.set(bx + lx, 0.42 + postH * 0.5, -0.45 + lz);
        furnGroup.add(post);
      }
    }
    const bedDeck = createBeveledKonohaBlockMesh(1.82, 0.14, 2.48, IRON_METAL_MAT, p, {
      bevel: 0.025,
      cornerRadius: 0.09,
      subtleEdges: true,
      name: `Clinic_Recovery_Bed_${idx}`,
    });
    bedDeck.position.set(bx, 0.88, -0.45);
    furnGroup.add(bedDeck);

    // Headboard & footboard tubular rails
    const headRail = createBeveledKonohaBlockMesh(1.74, 0.1, 0.08, IRON_METAL_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.03,
      noEdges: true,
    });
    headRail.position.set(bx, 1.5, -1.63);
    furnGroup.add(headRail);

    const footRail = createBeveledKonohaBlockMesh(1.74, 0.09, 0.08, IRON_METAL_MAT, p, {
      bevel: 0.02,
      cornerRadius: 0.03,
      noEdges: true,
    });
    footRail.position.set(bx, 1.2, 0.73);
    furnGroup.add(footRail);

    // Patient medical chart clipboard hung on the footboard rail
    const chartBoard = createBeveledKonohaBlockMesh(0.32, 0.42, 0.04, DARK_WOOD_MAT, p, {
      bevel: 0.01,
      cornerRadius: 0.02,
      noEdges: true,
    });
    chartBoard.position.set(bx, 1.06, 0.78);
    furnGroup.add(chartBoard);

    const chartSheet = createBeveledKonohaBlockMesh(0.26, 0.34, 0.045, PAPER_STACK_MAT, p, {
      bevel: 0.006,
      noEdges: true,
    });
    chartSheet.position.set(bx, 1.05, 0.79);
    furnGroup.add(chartSheet);

    const mattress = createBeveledKonohaBlockMesh(1.74, 0.26, 2.38, PAPER_STACK_MAT, p, {
      bevel: 0.065,
      cornerRadius: 0.16,
      noEdges: true,
    });
    mattress.position.set(bx, 1.08, -0.45);
    furnGroup.add(mattress);

    const blanket = createBeveledKonohaBlockMesh(1.78, 0.18, 1.54, CLINIC_CURTAIN_MAT, p, {
      bevel: 0.06,
      cornerRadius: 0.16,
      noEdges: true,
    });
    blanket.position.set(bx, 1.18, -0.05);
    furnGroup.add(blanket);

    const bedPillow = createBeveledKonohaBlockMesh(0.95, 0.22, 0.46, PAPER_STACK_MAT, p, {
      bevel: 0.065,
      cornerRadius: 0.14,
      noEdges: true,
    });
    bedPillow.position.set(bx, 1.26, -1.32);
    furnGroup.add(bedPillow);

    // Bedside wheeled tripod IV / chakra drip stand
    const ivBase = createBeveledKonohaDrumMesh(0.24, 0.28, 0.07, IRON_METAL_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    ivBase.position.set(bx + 1.12, 0.45, -1.25);
    furnGroup.add(ivBase);

    const ivPole = createBeveledKonohaDrumMesh(0.032, 0.038, 1.85, IRON_METAL_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    ivPole.position.set(bx + 1.12, 1.38, -1.25);
    furnGroup.add(ivPole);

    const chakraBag = createBeveledKonohaBlockMesh(0.22, 0.34, 0.12, HEALING_EMERALD_GLOW, p, {
      bevel: 0.03,
      cornerRadius: 0.05,
      noEdges: true,
    });
    chakraBag.position.set(bx + 1.12, 2.02, -1.25);
    furnGroup.add(chakraBag);
  }

  // Framed folding privacy screen between beds
  for (let seg = 0; seg < 3; seg++) {
    const px = -1.95 + (seg % 2) * 0.08;
    const pz = -1.05 + seg * 0.68;
    const ry = seg % 2 === 0 ? 0.16 : -0.16;

    const frame = createBeveledKonohaBlockMesh(0.09, 1.98, 0.74, DARK_WOOD_MAT, p, {
      bevel: 0.018,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    frame.position.set(px, 1.41, pz);
    frame.rotation.y = ry;
    furnGroup.add(frame);

    const panel = createBeveledKonohaBlockMesh(0.1, 1.72, 0.58, CLINIC_CURTAIN_MAT, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      noEdges: true,
    });
    panel.position.set(px, 1.44, pz);
    panel.rotation.y = ry;
    furnGroup.add(panel);
  }

  // Right bay: Sculpted Chakra-Healing Diagnostic Console with sloped keypad & framed emerald monitor!
  const consoleBase = createBeveledKonohaBlockMesh(1.92, 0.98, 0.9, IRON_METAL_MAT, p, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
    name: 'Chakra_Medical_Console',
  });
  consoleBase.position.set(3.25, 0.91, -1.65);
  furnGroup.add(consoleBase);

  const consoleDesk = createBeveledKonohaBlockMesh(1.78, 0.14, 0.52, CLINIC_TILE_MAT, p, {
    bevel: 0.02,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  consoleDesk.position.set(3.25, 1.43, -1.44);
  consoleDesk.rotation.x = 0.22;
  furnGroup.add(consoleDesk);

  for (let k = 0; k < 4; k++) {
    const keyBtn = createBeveledKonohaBlockMesh(
      0.24,
      0.05,
      0.16,
      k % 2 === 0 ? HEALING_EMERALD_GLOW : WARM_LANTERN_MAT,
      p,
      { bevel: 0.01, cornerRadius: 0.025, noEdges: true },
    );
    keyBtn.position.set(2.74 + k * 0.34, 1.5, -1.42);
    keyBtn.rotation.x = 0.22;
    furnGroup.add(keyBtn);
  }

  const monitorFrame = createBeveledKonohaBlockMesh(1.66, 1.08, 0.22, IRON_METAL_MAT, p, {
    bevel: 0.03,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  monitorFrame.position.set(3.25, 1.95, -1.86);
  furnGroup.add(monitorFrame);

  const monitor = createBeveledKonohaBlockMesh(1.48, 0.88, 0.1, HEALING_EMERALD_GLOW, p, {
    bevel: 0.02,
    cornerRadius: 0.05,
    noEdges: true,
    name: 'Healing_Chakra_Monitor',
  });
  monitor.position.set(3.25, 1.95, -1.76);
  furnGroup.add(monitor);

  const apothCab = buildScrollArchiveShelf(palettes, 1.85, 2.5, 0.56);
  apothCab.rotation.y = -Math.PI * 0.5;
  apothCab.position.set(4.78, 0.42, 0.75);
  furnGroup.add(apothCab);

  // Open 2-tier rolling stainless surgical & herb supply trolley (replaces solid cart block!)
  for (const lx of [-0.52, 0.52]) {
    for (const lz of [-0.28, 0.28]) {
      const post = createBeveledKonohaDrumMesh(0.028, 0.028, 0.94, IRON_METAL_MAT, p, {
        radialSegments: 8,
        noEdges: true,
      });
      post.position.set(2.35 + lx, 0.89, 1.15 + lz);
      furnGroup.add(post);
    }
  }
  for (const ty of [0.64, 1.32]) {
    const shelfTray = createBeveledKonohaBlockMesh(1.18, 0.09, 0.7, CLINIC_TILE_MAT, p, {
      bevel: 0.022,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    shelfTray.position.set(2.35, ty, 1.15);
    furnGroup.add(shelfTray);
  }

  for (let v = 0; v < 4; v++) {
    const vial = createBeveledKonohaDrumMesh(
      0.075,
      0.075,
      0.26,
      v % 2 === 0 ? HEALING_EMERALD_GLOW : WARM_LANTERN_MAT,
      p,
      { radialSegments: 12, noEdges: true },
    );
    vial.position.set(1.98 + v * 0.24, 1.49, 1.15);
    furnGroup.add(vial);
  }

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [monitor] };
}

export function buildShinobiHubInteriorPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'interiorKageOffice':
      return buildInteriorKageOffice(palettes);
    case 'interiorMissionHall':
      return buildInteriorMissionHall(palettes);
    case 'interiorAcademyClassroom':
      return buildInteriorAcademyClassroom(palettes);
    case 'interiorRamenTeahouse':
      return buildInteriorRamenTeahouse(palettes);
    case 'interiorShinobiSafehouse':
      return buildInteriorShinobiSafehouse(palettes);
    case 'interiorMedicalClinic':
      return buildInteriorMedicalClinic(palettes);
    default:
      return null;
  }
}
