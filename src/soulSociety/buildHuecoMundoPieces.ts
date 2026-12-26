import * as THREE from 'three';
import { GRID_UNIT, HuecoMundoPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { makeInkedMesh } from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';
import { buildHuecoMundoLocationPiece } from './buildHuecoMundoLocations';
import { buildHuecoMundoOpenWorldPiece } from './buildHuecoMundoOpenWorld';
import {
  addAAAHuecoQuartzTree,
  addAAAMenosMegaTrunk,
  addPrismaticQuartzDruse,
} from './huecoFoliageHelpers';

function createEmptyHuecoPiece(pieceId: HuecoMundoPieceId): BuiltKitPiece {
  const spec = KIT_PIECE_MAP[pieceId];
  const root = new THREE.Group();
  root.name = spec.fileName;

  const foundation = new THREE.Group();
  foundation.name = `${spec.fileName}_Foundation`;
  const structure = new THREE.Group();
  structure.name = `${spec.fileName}_Structure`;
  const details = new THREE.Group();
  details.name = `${spec.fileName}_Details`;
  const roof = new THREE.Group();
  roof.name = `${spec.fileName}_Roof`;

  root.add(foundation, structure, details, roof);

  return {
    pieceId,
    root,
    layers: { foundation, structure, details, roof },
    animatedGates: [],
    animatedShoji: [],
  };
}

/**
 * Helper: Tapered Las Noches needle spire pinnacle with dark obsidian collar and cyan tip crystal.
 */
function createNeedleSpire(
  palette: SoulSocietyMaterialPalette,
  height: number,
  baseR: number,
  name = 'LasNoches_Spire',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(baseR * 0.22, baseR, height * 0.72, 6),
    palette.huecoAlabaster,
    palette,
  );
  shaft.position.y = height * 0.36;
  g.add(shaft);

  const collar = makeInkedMesh(
    new THREE.CylinderGeometry(baseR * 0.62, baseR * 0.68, height * 0.08, 6),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  collar.position.y = height * 0.56;
  g.add(collar);

  const needle = makeInkedMesh(
    new THREE.ConeGeometry(baseR * 0.28, height * 0.34, 6),
    palette.huecoObsidian,
    palette,
  );
  needle.position.y = height * 0.86;
  g.add(needle);

  const crystal = makeInkedMesh(
    new THREE.OctahedronGeometry(baseR * 0.34, 0),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  crystal.position.y = height * 0.68;
  g.add(crystal);

  return g;
}

/**
 * Helper: Recessed dark-obsidian lancet frame + glowing cyan Reishi core + stepped brow cap,
 * giving every Hueco Mundo monolith crisp architectural depth from all angles.
 */
function addObsidianFramedLancet(
  target: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    rotY?: number;
  },
) {
  const g = new THREE.Group();
  g.position.set(opts.x, opts.y, opts.z);
  g.rotation.y = opts.rotY ?? 0;

  const frame = makeInkedMesh(
    new THREE.BoxGeometry(opts.w + 0.24, opts.h + 0.28, 0.14),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  g.add(frame);

  const core = makeInkedMesh(
    new THREE.BoxGeometry(opts.w, opts.h, 0.18),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  core.position.z = 0.025;
  g.add(core);

  const brow = makeInkedMesh(
    new THREE.BoxGeometry(opts.w + 0.36, 0.16, 0.24),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  brow.position.set(0, opts.h * 0.5 + 0.16, 0.03);
  g.add(brow);

  target.add(g);
}

/**
 * Helper: Adds brutalist corner buttress piers and an obsidian base collar around a monolith block.
 */
function addBrutalistCornerRibs(
  structure: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    cx: number;
    cz: number;
    baseY: number;
    w: number;
    h: number;
    d: number;
    ribSize?: number;
    withBaseCollar?: boolean;
  },
) {
  const rs = opts.ribSize ?? 0.32;
  const hw = opts.w * 0.5;
  const hd = opts.d * 0.5;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pier = makeInkedMesh(
        new THREE.BoxGeometry(rs, opts.h + 0.06, rs),
        palette.huecoAlabasterShade,
        palette,
        { subtleEdges: true },
      );
      pier.position.set(opts.cx + sx * hw, opts.baseY + opts.h * 0.5, opts.cz + sz * hd);
      structure.add(pier);
    }
  }
  if (opts.withBaseCollar) {
    const collar = makeInkedMesh(
      new THREE.BoxGeometry(opts.w + rs * 0.85, 0.28, opts.d + rs * 0.85),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    collar.position.set(opts.cx, opts.baseY + 0.14, opts.cz);
    structure.add(collar);
  }
}

/**
 * 1. LAS NOCHES CENTRAL DOME (3x2 cells = 12m x 8m, H ~13.4m)
 * Iconic monumental white dome of Las Noches rising from a stepped geometric podium,
 * ringed by fluted monolith colonnades, violet-indigo dome ribbing, glowing cyan core ring,
 * and 4 soaring corner Espada needle spires.
 */
function buildLasNochesDome(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('lasNochesDome');
  const { foundation, structure, details, roof } = piece.layers;

  // Stepped white alabaster + dark obsidian fortress plinth
  const baseLower = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.7, 7.6),
    palette.huecoObsidian,
    palette,
    { name: 'Dome_Plinth_Lower' },
  );
  baseLower.position.y = 0.35;
  foundation.add(baseLower);

  const baseUpper = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.65, 6.8),
    palette.huecoReishiTile,
    palette,
    { name: 'Dome_Plinth_Upper' },
  );
  baseUpper.position.y = 1.02;
  foundation.add(baseUpper);

  // Monumental white brutalist drum hall base
  const hallCore = makeInkedMesh(
    new THREE.BoxGeometry(9.6, 4.2, 5.8),
    palette.huecoAlabaster,
    palette,
    { name: 'Dome_Citadel_Base' },
  );
  hallCore.position.y = 1.35 + 2.1;
  structure.add(hallCore);

  // Stepped obsidian cornice collar atop hallCore
  const hallCornice = makeInkedMesh(
    new THREE.BoxGeometry(9.95, 0.26, 6.15),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  hallCornice.position.set(0, 5.52, 0);
  structure.add(hallCornice);

  // Fluted front & back colonnade pilasters + obsidian-framed cyan lancets (all 4 elevations)
  for (const fx of [-3.6, -1.8, 0, 1.8, 3.6]) {
    for (const fz of [-2.96, 2.96]) {
      const pilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.46, 4.3, 0.36),
        palette.huecoAlabasterShade,
        palette,
      );
      pilaster.position.set(fx, 3.48, fz);
      details.add(pilaster);
    }
  }
  for (const wx of [-2.7, -0.9, 0.9, 2.7]) {
    for (const wz of [-2.92, 2.92]) {
      addObsidianFramedLancet(details, palette, {
        x: wx,
        y: 3.55,
        z: wz,
        w: 0.3,
        h: 2.7,
        rotY: wz < 0 ? Math.PI : 0,
      });
    }
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1.25, 1.25]) {
      addObsidianFramedLancet(details, palette, {
        x: sx * 4.82,
        y: 3.55,
        z: sz,
        w: 0.3,
        h: 2.65,
        rotY: sx * (Math.PI / 2),
      });
    }
  }

  // Upper octagonal transition collar + glowing cyan Reishi energy band
  const drum = makeInkedMesh(
    new THREE.CylinderGeometry(3.52, 3.88, 1.25, 16),
    palette.huecoAlabaster,
    palette,
    { name: 'Dome_Drum', edgeAngle: 24 },
  );
  drum.position.y = 6.15;
  structure.add(drum);

  const glowRing = makeInkedMesh(
    new THREE.TorusGeometry(3.58, 0.14, 8, 28),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 6.65;
  details.add(glowRing);

  // Iconic massive Las Noches Hemisphere Dome (stark alabaster white with flush violet-indigo ribs!)
  const domeGroup = new THREE.Group();
  domeGroup.position.y = 6.65;
  domeGroup.scale.set(1.0, 1.22, 1.0);
  roof.add(domeGroup);

  const domeGeo = new THREE.SphereGeometry(3.48, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const dome = makeInkedMesh(domeGeo, palette.huecoAlabaster, palette, {
    name: 'Las_Noches_Main_Dome',
    edgeAngle: 32,
    subtleEdges: true,
  });
  domeGroup.add(dome);

  // 6 Sculpted royal indigo-violet meridian ribs hugging the dome surface into the cyan collar
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI;
    const rib = makeInkedMesh(
      new THREE.TorusGeometry(3.52, 0.1, 6, 20, Math.PI),
      palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    rib.rotation.y = ang;
    domeGroup.add(rib);
  }

  // Crown finial spire atop central dome
  const crown = createNeedleSpire(palette, 2.9, 0.42, 'Dome_Crown_Spire');
  crown.position.y = 10.85;
  roof.add(crown);

  // 4 Iconic towering corner Las Noches spires framing the dome
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const basePillar = makeInkedMesh(
        new THREE.BoxGeometry(1.15, 6.2, 1.15),
        palette.huecoAlabaster,
        palette,
      );
      basePillar.position.set(sx * 4.95, 1.35 + 3.1, sz * 2.85);
      structure.add(basePillar);

      addBrutalistCornerRibs(structure, palette, {
        cx: sx * 4.95,
        cz: sz * 2.85,
        baseY: 1.35,
        w: 1.15,
        h: 6.2,
        d: 1.15,
        ribSize: 0.24,
        withBaseCollar: true,
      });

      const towerCap = makeInkedMesh(
        new THREE.BoxGeometry(1.32, 0.24, 1.32),
        palette.huecoObsidian,
        palette,
      );
      towerCap.position.set(sx * 4.95, 7.55, sz * 2.85);
      roof.add(towerCap);

      const topSpire = createNeedleSpire(palette, 4.4, 0.52, 'Dome_Corner_Spire');
      topSpire.position.set(sx * 4.95, 7.62, sz * 2.85);
      roof.add(topSpire);
    }
  }

  return piece;
}

/**
 * 2. ESPADA MEETING HALL (3x2 cells = 12m x 8m, H ~11.8m)
 * Twin-towered Arrancar fortress keep with soaring pointed portal archway,
 * animated sliding monolith blast doors, glowing crimson/violet Espada crest banner,
 * and cantilevered fortress balconies.
 */
function buildEspadaThrone(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('espadaThrone');
  const { foundation, structure, details, roof } = piece.layers;

  // Stepped obsidian & alabaster ceremonial stairs
  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.9, 7.2),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Espada_Plinth' },
  );
  plinth.position.y = 0.45;
  foundation.add(plinth);

  for (let s = 0; s < 3; s++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(4.6, 0.28, 0.56),
      palette.huecoObsidian,
      palette,
    );
    step.position.set(0, 0.14 + s * 0.28, 3.85 - s * 0.4);
    foundation.add(step);
  }

  // Twin flanking monolithic Arrancar towers with 360-degree buttress ribs & framed lancets
  for (const sx of [-1, 1]) {
    const tower = makeInkedMesh(
      new THREE.BoxGeometry(3.2, 8.2, 5.4),
      palette.huecoAlabaster,
      palette,
      { name: 'Espada_Flank_Tower' },
    );
    tower.position.set(sx * 3.8, 0.9 + 4.1, -0.2);
    structure.add(tower);

    addBrutalistCornerRibs(structure, palette, {
      cx: sx * 3.8,
      cz: -0.2,
      baseY: 0.9,
      w: 3.2,
      h: 8.2,
      d: 5.4,
      ribSize: 0.34,
      withBaseCollar: true,
    });

    // Obsidian-framed cyan Reishi lancet slits on front, outer flank & rear elevations
    addObsidianFramedLancet(details, palette, {
      x: sx * 3.8,
      y: 5.1,
      z: 2.54,
      w: 0.28,
      h: 5.7,
    });
    addObsidianFramedLancet(details, palette, {
      x: sx * 3.8,
      y: 5.1,
      z: -2.94,
      w: 0.28,
      h: 5.5,
      rotY: Math.PI,
    });
    for (const sz of [-1.4, 1.0]) {
      addObsidianFramedLancet(details, palette, {
        x: sx * 5.42,
        y: 5.1,
        z: sz,
        w: 0.28,
        h: 4.8,
        rotY: sx * (Math.PI / 2),
      });
    }

    // Crown stepped crenellation cap + spire
    const capBase = makeInkedMesh(
      new THREE.BoxGeometry(3.45, 0.24, 5.65),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    capBase.position.set(sx * 3.8, 9.05, -0.2);
    roof.add(capBase);

    const cap = makeInkedMesh(
      new THREE.BoxGeometry(3.55, 0.45, 5.75),
      palette.huecoDomeViolet,
      palette,
    );
    cap.position.set(sx * 3.8, 9.38, -0.2);
    roof.add(cap);

    const finial = createNeedleSpire(palette, 2.4, 0.36);
    finial.position.set(sx * 3.8, 9.6, -0.2);
    roof.add(finial);
  }

  // Central fortress hall & deep dark portal chamber
  const centerBody = makeInkedMesh(
    new THREE.BoxGeometry(4.6, 6.8, 4.6),
    palette.huecoAlabaster,
    palette,
    { name: 'Espada_Center_Keep' },
  );
  centerBody.position.set(0, 0.9 + 3.4, -0.5);
  structure.add(centerBody);

  // Dark recess behind animated sliding blast doors
  const portalRecess = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 4.1, 0.4),
    palette.huecoObsidian,
    palette,
    { noEdges: true },
  );
  portalRecess.position.set(0, 0.9 + 2.05, 1.72);
  structure.add(portalRecess);

  // Animated twin heavy sliding Las Noches monolith doors
  for (const [idx, cx, openDx] of [
    [0, -0.82, -1.18],
    [1, 0.82, 1.18],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.62, 4.0, 0.22),
      palette.huecoAlabasterShade,
      palette,
      { name: `Espada_Blast_Door_${idx + 1}` },
    );
    door.position.set(cx, 0.9 + 2.0, 1.92);
    details.add(door);

    piece.animatedShoji.push({
      mesh: door,
      closedX: cx,
      openOffsetX: openDx,
    });
  }

  // Roof cornice cap + pointed triangular Moorish-brutalist portal pediment above entrance
  const centerCornice = makeInkedMesh(
    new THREE.BoxGeometry(4.85, 0.34, 4.85),
    palette.huecoObsidian,
    palette,
  );
  centerCornice.position.set(0, 7.72, -0.42);
  roof.add(centerCornice);

  const pediment = makeInkedMesh(
    new THREE.ConeGeometry(2.45, 2.35, 4),
    palette.huecoDomeViolet,
    palette,
  );
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.08, 1.0, 0.45);
  pediment.position.set(0, 8.88, 1.18);
  roof.add(pediment);

  // Hanging royal Espada crest banner anchored cleanly to central facade with obsidian crossbar
  const bannerRod = makeInkedMesh(
    new THREE.BoxGeometry(1.92, 0.14, 0.32),
    palette.huecoObsidian,
    palette,
  );
  bannerRod.position.set(0, 7.76, 1.92);
  details.add(bannerRod);

  const banner = makeInkedMesh(
    new THREE.BoxGeometry(1.65, 2.65, 0.08),
    palette.huecoBanner,
    palette,
    { name: 'Espada_Crest_Banner' },
  );
  banner.position.set(0, 6.42, 2.02);
  details.add(banner);

  return piece;
}

/**
 * 3. LAS NOCHES SPIRE TOWER (2x2 cells = 8m x 8m, H ~14.6m)
 * Iconic tall white Las Noches cylindrical/octagonal sentinel tower with
 * cantilevered disc rings, glowing cyan lookout slits, and razor needle crown.
 */
function buildTresCifrasTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('tresCifrasTower');
  const { foundation, structure, details, roof } = piece.layers;

  // Battered octagonal fortress base
  const base = makeInkedMesh(
    new THREE.CylinderGeometry(2.85, 3.45, 2.2, 8),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Spire_Octagon_Base' },
  );
  base.position.y = 1.1;
  foundation.add(base);

  const baseTrim = makeInkedMesh(
    new THREE.CylinderGeometry(3.05, 3.05, 0.35, 8),
    palette.huecoObsidian,
    palette,
  );
  baseTrim.position.y = 2.25;
  foundation.add(baseTrim);

  // 8 Vertical obsidian buttress ribs anchoring the octagonal spire pedestal
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 2.08, 0.44),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    rib.position.set(Math.sin(ang) * 3.02, 1.12, Math.cos(ang) * 3.02);
    rib.rotation.y = ang;
    foundation.add(rib);
  }

  // Three soaring tiered cylindrical shafts
  const tiers = [
    { y: 2.4, rTop: 2.15, rBot: 2.45, h: 3.6, ringR: 2.85 },
    { y: 6.0, rTop: 1.72, rBot: 2.02, h: 3.3, ringR: 2.45 },
    { y: 9.3, rTop: 1.25, rBot: 1.55, h: 2.5, ringR: 2.05 },
  ];

  tiers.forEach((t, idx) => {
    const shaft = makeInkedMesh(
      new THREE.CylinderGeometry(t.rTop, t.rBot, t.h, 8),
      palette.huecoAlabaster,
      palette,
      { name: `Spire_Tier_${idx + 1}` },
    );
    shaft.position.y = t.y + t.h * 0.5;
    structure.add(shaft);

    // Stepped obsidian collar supporting each cantilevered gallery disc
    const ringCollar = makeInkedMesh(
      new THREE.CylinderGeometry(t.ringR * 0.88, t.rTop + 0.14, 0.24, 8),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    ringCollar.position.y = t.y + t.h - 0.24;
    structure.add(ringCollar);

    // Cantilevered white & violet gallery deck ring
    const ring = makeInkedMesh(
      new THREE.CylinderGeometry(t.ringR, t.ringR * 0.9, 0.42, 8),
      idx === 2 ? palette.huecoDomeViolet : palette.huecoAlabasterShade,
      palette,
    );
    ring.position.y = t.y + t.h;
    roof.add(ring);

    // 4 Recessed obsidian-framed cyan Reishi lancet windows
    const rFace = (t.rTop + t.rBot) * 0.5 * 0.92;
    for (let s = 0; s < 4; s++) {
      const ang = (s / 4) * Math.PI * 2 + Math.PI / 8;
      addObsidianFramedLancet(details, palette, {
        x: Math.sin(ang) * rFace,
        y: t.y + t.h * 0.5,
        z: Math.cos(ang) * rFace,
        w: 0.24,
        h: t.h * 0.58,
        rotY: ang,
      });
    }
  });

  // Crowning needle spire
  const crown = createNeedleSpire(palette, 3.1, 0.72, 'Spire_Apex');
  crown.position.y = 11.95;
  roof.add(crown);

  return piece;
}

/**
 * 4. ARRANCAR COLONNADE HALL (2x2 cells = 8m x 8m, H ~8.2m)
 * Iconic Las Noches open pillared gallery with 8 stark white square columns,
 * glowing Reishi floor inlays, stepped indigo cornice, and rooftop twin obelisks.
 */
function buildCanopyColonnade(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('canopyColonnade');
  const { foundation, structure, details, roof } = piece.layers;

  const floorBase = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.48, 7.6),
    palette.huecoObsidian,
    palette,
    { name: 'Colonnade_Base' },
  );
  floorBase.position.y = 0.24;
  foundation.add(floorBase);

  const floorTiles = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 0.18, 7.1),
    palette.huecoReishiTile,
    palette,
    { name: 'Colonnade_Reishi_Floor' },
  );
  floorTiles.position.y = 0.56;
  foundation.add(floorTiles);

  // 8 Tall fluted Las Noches perimeter columns
  const colPositions: Array<[number, number]> = [
    [-2.85, -2.85],
    [0, -2.85],
    [2.85, -2.85],
    [-2.85, 0],
    [2.85, 0],
    [-2.85, 2.85],
    [0, 2.85],
    [2.85, 2.85],
  ];
  for (const [cx, cz] of colPositions) {
    const baseCollar = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 0.26, 0.92),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    baseCollar.position.set(cx, 0.78, cz);
    foundation.add(baseCollar);

    const col = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 5.4, 0.68),
      palette.huecoAlabaster,
      palette,
    );
    col.position.set(cx, 0.65 + 2.7, cz);
    structure.add(col);

    const cap = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 0.28, 0.88),
      palette.huecoObsidian,
      palette,
    );
    cap.position.set(cx, 6.08, cz);
    details.add(cap);
  }

  // Heavy cantilevered alabaster & violet frieze entablature roof + obsidian corner pilasters
  const entablature = makeInkedMesh(
    new THREE.BoxGeometry(7.55, 0.95, 7.55),
    palette.huecoAlabaster,
    palette,
    { name: 'Colonnade_Cornice' },
  );
  entablature.position.y = 6.65;
  roof.add(entablature);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cornicePilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.44, 1.02, 0.44),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      cornicePilaster.position.set(sx * 3.68, 6.65, sz * 3.68);
      roof.add(cornicePilaster);
    }
  }

  const violetBand = makeInkedMesh(
    new THREE.BoxGeometry(7.72, 0.28, 7.72),
    palette.huecoDomeViolet,
    palette,
  );
  violetBand.position.y = 7.25;
  roof.add(violetBand);

  // Glowing cyan Reishi conduit strips embedded flush around all 4 frieze faces
  for (const fz of [-3.78, 3.78]) {
    const strip = makeInkedMesh(
      new THREE.BoxGeometry(6.8, 0.14, 0.08),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    strip.position.set(0, 6.65, fz);
    details.add(strip);
  }
  for (const fx of [-3.78, 3.78]) {
    const strip = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.14, 6.8),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    strip.position.set(fx, 6.65, 0);
    details.add(strip);
  }

  // Central hollow skylight pyramid frame on roof
  const skylight = makeInkedMesh(
    new THREE.ConeGeometry(2.4, 1.15, 4),
    palette.huecoAlabasterShade,
    palette,
  );
  skylight.rotation.y = Math.PI / 4;
  skylight.position.y = 7.92;
  roof.add(skylight);

  return piece;
}

/**
 * 5. GARGANTA RIFT PORTAL (2x1 cells = 8m x 4m, H ~7.8m)
 * Iconic Bleach Garganta dimensional tear suspended between twin fractured bone-white
 * monolith obelisks with floating obsidian shards, glowing cyan/violet energy rings,
 * and solidified Reishi stepping runway!
 */
function buildGargantaGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('gargantaGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Solidified glowing Reishi bridge steps grounded flush onto y=0
  for (let i = -2; i <= 2; i++) {
    const padH = 0.18 + (2 - Math.abs(i)) * 0.09;
    const pad = makeInkedMesh(
      new THREE.BoxGeometry(2.6, padH, 0.58),
      i === 0 ? palette.huecoReishiCyan : palette.huecoReishiTile,
      palette,
    );
    pad.position.set(0, padH * 0.5, i * 0.68);
    foundation.add(pad);
  }

  // Twin fractured bone-white obelisk pylons flanking the tear
  for (const sx of [-1, 1]) {
    const plinth = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 0.85, 2.2),
      palette.huecoObsidian,
      palette,
    );
    plinth.position.set(sx * 2.85, 0.425, 0);
    foundation.add(plinth);

    const obelisk = makeInkedMesh(
      new THREE.CylinderGeometry(0.45, 0.78, 6.2, 4),
      palette.huecoAlabaster,
      palette,
      { name: 'Garganta_Pylon' },
    );
    obelisk.rotation.y = Math.PI / 4;
    obelisk.rotation.z = -sx * 0.08;
    obelisk.position.set(sx * 2.7, 3.85, 0);
    structure.add(obelisk);

    const spireCap = createNeedleSpire(palette, 1.5, 0.36);
    spireCap.position.set(sx * 2.48, 6.75, 0);
    roof.add(spireCap);
  }

  // Giant jagged abyssal Garganta dimensional tear disc suspended in center
  const riftCore = makeInkedMesh(
    new THREE.CircleGeometry(2.15, 16),
    palette.huecoGarganta,
    palette,
    { name: 'Garganta_Void_Tear', subtleEdges: true },
  );
  riftCore.position.set(0, 3.85, 0);
  riftCore.scale.set(0.95, 1.32, 1);
  details.add(riftCore);

  // Backface so it reads vividly from both front and rear camera angles
  const riftBack = makeInkedMesh(
    new THREE.CircleGeometry(2.15, 16),
    palette.huecoGarganta,
    palette,
    { noEdges: true },
  );
  riftBack.position.set(0, 3.85, -0.06);
  riftBack.rotation.y = Math.PI;
  riftBack.scale.set(0.95, 1.32, 1);
  details.add(riftBack);

  // Outer energy ring + floating fractured obsidian & cyan shards orbiting the tear
  const energyRing = makeInkedMesh(
    new THREE.TorusGeometry(2.32, 0.1, 6, 20),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  energyRing.position.set(0, 3.85, 0);
  energyRing.scale.set(0.96, 1.34, 1);
  roof.add(energyRing);

  const shardPositions: Array<[number, number, number, number]> = [
    [-1.68, 5.9, 0.14, 0.42],
    [1.72, 5.75, -0.14, 0.38],
    [-1.85, 2.08, 0.14, 0.34],
    [1.85, 2.22, -0.14, 0.36],
    [0, 6.85, 0.06, 0.44],
  ];
  for (const [sx, sy, sz, sr] of shardPositions) {
    const shard = makeInkedMesh(
      new THREE.OctahedronGeometry(sr, 0),
      palette.huecoObsidian,
      palette,
    );
    shard.position.set(sx, sy, sz);
    shard.rotation.set(sx, sy, sz);
    roof.add(shard);
  }

  return piece;
}

/**
 * 6. LAS NOCHES WALL (4m) (1x1 cell = 4m x 4m, spans X from -2.0 to +2.0 flush!)
 */
function buildFortressWall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('fortressWall');
  const { foundation, structure, details, roof } = piece.layers;

  const span = GRID_UNIT;

  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.85, 1.24),
    palette.huecoObsidian,
    palette,
    { name: 'LN_Wall_Plinth' },
  );
  plinth.position.y = 0.425;
  foundation.add(plinth);

  const wallBody = makeInkedMesh(
    new THREE.BoxGeometry(span, 4.15, 0.96),
    palette.huecoAlabaster,
    palette,
    { name: 'LN_Wall_Body' },
  );
  wallBody.position.y = 0.85 + 2.075;
  structure.add(wallBody);

  // Brutalist vertical monolith ribs + recessed cyan Reishi conduit line
  for (const rx of [-1.75, 0, 1.75]) {
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 4.3, 1.16),
      palette.huecoAlabasterShade,
      palette,
    );
    rib.position.set(rx, 2.95, 0);
    details.add(rib);
  }

  for (const fz of [-0.52, 0.52]) {
    const conduit = makeInkedMesh(
      new THREE.BoxGeometry(span, 0.16, 0.08),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    conduit.position.set(0, 4.25, fz);
    details.add(conduit);
  }

  // Stepped obsidian cornice band + brutalist crown parapet (flush 4.86..5.55)
  const coping = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.16, 1.18),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  coping.position.y = 4.94;
  roof.add(coping);

  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.55, 1.28),
    palette.huecoDomeViolet,
    palette,
    { name: 'LN_Wall_Parapet' },
  );
  parapet.position.y = 5.275;
  roof.add(parapet);

  return piece;
}

/**
 * 7. LAS NOCHES CORNER (1x1 cell = 4m x 4m, arms connect flush to +X and +Z at rot=0!)
 */
function buildFortressCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('fortressCorner');
  const { foundation, structure, details, roof } = piece.layers;

  const armLen = GRID_UNIT * 0.5;

  // Anchor corner plinth + two flush arms
  const hubPlinth = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 0.92, 1.55),
    palette.huecoObsidian,
    palette,
  );
  hubPlinth.position.y = 0.46;
  foundation.add(hubPlinth);

  const armPX = makeInkedMesh(new THREE.BoxGeometry(armLen, 0.85, 1.24), palette.huecoObsidian, palette);
  armPX.position.set(armLen * 0.5, 0.425, 0);
  foundation.add(armPX);

  const armPZ = makeInkedMesh(new THREE.BoxGeometry(1.24, 0.85, armLen), palette.huecoObsidian, palette);
  armPZ.position.set(0, 0.425, armLen * 0.5);
  foundation.add(armPZ);

  // Corner bastion pillar + flush wall arms
  const cornerTower = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 4.75, 1.38),
    palette.huecoAlabaster,
    palette,
    { name: 'LN_Corner_Bastion' },
  );
  cornerTower.position.y = 0.85 + 2.375;
  structure.add(cornerTower);

  const armWX = makeInkedMesh(new THREE.BoxGeometry(armLen, 4.15, 0.96), palette.huecoAlabaster, palette);
  armWX.position.set(armLen * 0.5, 0.85 + 2.075, 0);
  structure.add(armWX);

  const armWZ = makeInkedMesh(new THREE.BoxGeometry(0.96, 4.15, armLen), palette.huecoAlabaster, palette);
  armWZ.position.set(0, 0.85 + 2.075, armLen * 0.5);
  structure.add(armWZ);

  // Matching vertical ribs + continuous cyan Reishi conduits along both arms
  const ribX = makeInkedMesh(new THREE.BoxGeometry(0.32, 4.3, 1.16), palette.huecoAlabasterShade, palette);
  ribX.position.set(1.75, 2.95, 0);
  details.add(ribX);

  const ribZ = makeInkedMesh(new THREE.BoxGeometry(1.16, 4.3, 0.32), palette.huecoAlabasterShade, palette);
  ribZ.position.set(0, 2.95, 1.75);
  details.add(ribZ);

  for (const side of [-0.52, 0.52]) {
    const conduitX = makeInkedMesh(new THREE.BoxGeometry(armLen, 0.16, 0.08), palette.huecoReishiCyan, palette, { noEdges: true });
    conduitX.position.set(armLen * 0.5, 4.25, side);
    details.add(conduitX);

    const conduitZ = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.16, armLen), palette.huecoReishiCyan, palette, { noEdges: true });
    conduitZ.position.set(side, 4.25, armLen * 0.5);
    details.add(conduitZ);
  }

  // Parapets + center bastion cap + corner needle spire (aligned to wallStraight 5.00..5.55)
  const capHub = makeInkedMesh(new THREE.BoxGeometry(1.54, 0.55, 1.54), palette.huecoDomeViolet, palette);
  capHub.position.set(0, 5.275, 0);
  roof.add(capHub);

  const capX = makeInkedMesh(new THREE.BoxGeometry(armLen, 0.55, 1.28), palette.huecoDomeViolet, palette);
  capX.position.set(armLen * 0.5, 5.275, 0);
  roof.add(capX);

  const capZ = makeInkedMesh(new THREE.BoxGeometry(1.28, 0.55, armLen), palette.huecoDomeViolet, palette);
  capZ.position.set(0, 5.275, armLen * 0.5);
  roof.add(capZ);

  const spire = createNeedleSpire(palette, 1.85, 0.48, 'LN_Corner_Spire');
  spire.position.set(0, 5.55, 0);
  roof.add(spire);

  // Glowing corner accent collar aligned cleanly at conduit height (y=4.25)
  const cornerGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.48, 0.18, 1.48),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  cornerGlow.position.y = 4.25;
  details.add(cornerGlow);

  return piece;
}

/**
 * 8. CORRIDOR ARCH GATE (1x1 cell = 4m x 4m, spans X from -2.0 to +2.0 flush with walls!)
 * Features animated sliding white monolith blast doors.
 */
function buildArchedCorridor(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('archedCorridor');
  const { foundation, structure, details, roof } = piece.layers;

  const sill = makeInkedMesh(
    new THREE.BoxGeometry(2.3, 0.18, 1.6),
    palette.huecoReishiTile,
    palette,
  );
  sill.position.y = 0.09;
  foundation.add(sill);

  // Flanking jamb wings matching fortressWall cross-section 1:1 at x = ±2.0
  for (const sx of [-1, 1]) {
    const base = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 0.85, 1.24),
      palette.huecoObsidian,
      palette,
    );
    base.position.set(sx * 1.525, 0.425, 0);
    foundation.add(base);

    const pier = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 4.15, 0.96),
      palette.huecoAlabaster,
      palette,
    );
    pier.position.set(sx * 1.525, 0.85 + 2.075, 0);
    structure.add(pier);

    const sideParapet = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 0.55, 1.28),
      palette.huecoDomeViolet,
      palette,
    );
    sideParapet.position.set(sx * 1.525, 5.275, 0);
    roof.add(sideParapet);

    for (const fz of [-0.52, 0.52]) {
      const wingConduit = makeInkedMesh(
        new THREE.BoxGeometry(0.95, 0.16, 0.08),
        palette.huecoReishiCyan,
        palette,
        { noEdges: true },
      );
      wingConduit.position.set(sx * 1.525, 4.25, fz);
      details.add(wingConduit);
    }
  }

  // Tall lintel arch bridge spanning doorway cleanly inside flanking shoulders
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(2.3, 1.15, 1.16),
    palette.huecoAlabaster,
    palette,
  );
  lintel.position.y = 4.62;
  structure.add(lintel);

  // Twin animated sliding white blast doors
  for (const [idx, cx, openDx] of [
    [0, -0.52, -0.82],
    [1, 0.52, 0.82],
  ] as const) {
    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(1.02, 3.88, 0.2),
      palette.huecoAlabasterShade,
      palette,
      { name: `Corridor_Blast_Door_${idx + 1}` },
    );
    leaf.position.set(cx, 0.18 + 1.94, 0);
    details.add(leaf);

    piece.animatedShoji.push({
      mesh: leaf,
      closedX: cx,
      openOffsetX: openDx,
    });
  }

  // Elevated indigo crown hood strictly over central archway (within ±1.35, never spilling past ±2.00)
  const crown = makeInkedMesh(
    new THREE.BoxGeometry(2.55, 0.72, 1.44),
    palette.huecoDomeViolet,
    palette,
  );
  crown.position.y = 5.56;
  roof.add(crown);

  const keyGem = makeInkedMesh(
    new THREE.OctahedronGeometry(0.34, 0),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  keyGem.position.set(0, 4.68, 0.64);
  details.add(keyGem);

  return piece;
}

/**
 * 9. REISHI DESERT BRIDGE (2x1 cells = 8m x 4m)
 * Raised alabaster causeway spanning over a glowing abyssal indigo fissure with
 * twin cyan Reishi side rails and sentinel monolith pylons.
 */
function buildDesertCauseway(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('desertCauseway');
  const { foundation, structure, details, roof } = piece.layers;

  // Deep indigo spiritual abyss trench running along X
  const abyss = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.08, 2.75),
    palette.huecoDomeViolet,
    palette,
    { name: 'Chasm_Abyss', noEdges: true, castShadow: false },
  );
  abyss.position.y = 0.04;
  foundation.add(abyss);

  // Glowing cyan fissure vein along center of trench
  const vein = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.1, 0.42),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true, castShadow: false },
  );
  vein.position.y = 0.05;
  foundation.add(vein);

  // Stepped alabaster chasm banks
  for (const sz of [-1, 1]) {
    const bank = makeInkedMesh(
      new THREE.BoxGeometry(7.96, 0.42, 0.68),
      palette.huecoAlabasterShade,
      palette,
    );
    bank.position.set(0, 0.21, sz * 1.66);
    foundation.add(bank);
  }

  // Raised smooth alabaster & Reishi inlaid bridge deck crossing Z
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 0.28, 3.92),
    palette.huecoReishiTile,
    palette,
    { name: 'Causeway_Deck' },
  );
  deck.position.y = 0.56;
  structure.add(deck);

  // Twin side parapets, glowing cyan Reishi handrails, and 4 sculpted sentinel pylons
  for (const sx of [-1, 1]) {
    const curb = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.52, 3.88),
      palette.huecoAlabaster,
      palette,
    );
    curb.position.set(sx * 2.1, 0.88, 0);
    structure.add(curb);

    const energyRail = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.12, 3.76),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    energyRail.position.set(sx * 2.1, 1.35, 0);
    details.add(energyRail);

    // Rail stanchion posts connecting energyRail cleanly down into curb
    for (const rz of [-0.8, 0, 0.8]) {
      const stanchion = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.28, 0.14),
        palette.huecoObsidian,
        palette,
      );
      stanchion.position.set(sx * 2.1, 1.21, rz);
      details.add(stanchion);
    }

    for (const sz of [-1, 1]) {
      const pylon = makeInkedMesh(
        new THREE.BoxGeometry(0.56, 2.25, 0.56),
        palette.huecoAlabaster,
        palette,
      );
      pylon.position.set(sx * 2.12, 1.5, sz * 1.62);
      details.add(pylon);

      const orbCollar = makeInkedMesh(
        new THREE.BoxGeometry(0.42, 0.14, 0.42),
        palette.huecoObsidian,
        palette,
      );
      orbCollar.position.set(sx * 2.12, 2.64, sz * 1.62);
      details.add(orbCollar);

      const orb = makeInkedMesh(
        new THREE.OctahedronGeometry(0.26, 0),
        palette.huecoReishiCyan,
        palette,
        { subtleEdges: true },
      );
      orb.position.set(sx * 2.12, 2.88, sz * 1.62);
      roof.add(orb);
    }
  }

  return piece;
}

/**
 * 10. MENOS QUARTZ TREE (1x1 cell = 4m x 4m, H ~7.2m)
 * Signature Hueco Mundo crystalline desert tree: gnarled bone-white trunk twisting
 * out of a sculpted white sand dune with jagged quartz branches and glowing turquoise crystals!
 */
function buildQuartzTree(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('quartzTree');
  const { foundation, structure, details, roof } = piece.layers;

  // AAA Hueco Mundo Desert Quartz Tree: sculpted crescent sand drift, fluted S-curve trunk,
  // 3-level fractal bone-crystal crown, hexagonal quartz druses & shimmering moonlit frost-fronds!
  addAAAHuecoQuartzTree(foundation, structure, details, roof, palette);

  return piece;
}

/**
 * 11. SHATTERED ESPADA PILLAR (1x1 cell = 4m x 4m, H ~5.4m)
 * Battle-scarred Las Noches mega-column cleaved mid-shaft with fallen fractured drums
 * and glowing crimson Cero energy fractures!
 */
function buildBrokenPillar(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('brokenPillar');
  const { foundation, structure, details, roof } = piece.layers;

  // Pedestal base
  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 0.65, 2.35),
    palette.huecoObsidian,
    palette,
    { name: 'Broken_Pillar_Plinth' },
  );
  plinth.position.set(-0.45, 0.325, -0.35);
  foundation.add(plinth);

  // Standing lower fractured fluted column
  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.76, 0.84, 3.6, 8),
    palette.huecoAlabaster,
    palette,
    { name: 'Broken_Pillar_Standing' },
  );
  shaft.position.set(-0.45, 0.65 + 1.8, -0.35);
  structure.add(shaft);

  // Jagged cleaved oblique top fracture cap + glowing crimson Cero sear ring
  const jaggedTip = makeInkedMesh(
    new THREE.ConeGeometry(0.74, 1.25, 6),
    palette.huecoAlabasterShade,
    palette,
  );
  jaggedTip.position.set(-0.32, 4.7, -0.28);
  jaggedTip.rotation.z = -0.32;
  roof.add(jaggedTip);

  const ceroGlow = makeInkedMesh(
    new THREE.TorusGeometry(0.68, 0.08, 6, 12),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  ceroGlow.rotation.x = Math.PI / 2 - 0.25;
  ceroGlow.position.set(-0.42, 4.2, -0.32);
  details.add(ceroGlow);

  // Fallen fractured pillar drum resting cleanly on white sand (zero ground penetration)
  const fallenDrum = makeInkedMesh(
    new THREE.CylinderGeometry(0.66, 0.7, 1.9, 8),
    palette.huecoAlabaster,
    palette,
    { name: 'Fallen_Pillar_Drum' },
  );
  fallenDrum.position.set(0.88, 0.72, 0.78);
  fallenDrum.rotation.set(0.08, 0.42, Math.PI / 2 - 0.06);
  details.add(fallenDrum);

  // Scattered alabaster rubble chunks grounded cleanly at y >= 0
  const rubbles: Array<[number, number, number, number]> = [
    [1.15, 0.34, -0.82, 0.36],
    [-1.12, 0.26, 1.05, 0.28],
    [0.15, 0.24, 1.32, 0.25],
  ];
  for (const [rx, ry, rz, rs] of rubbles) {
    const chunk = makeInkedMesh(
      new THREE.DodecahedronGeometry(rs, 0),
      palette.huecoAlabasterShade,
      palette,
    );
    chunk.position.set(rx, ry, rz);
    foundation.add(chunk);
  }

  return piece;
}

/**
 * 12. HOLLOW MASK OBELISK (1x1 cell = 4m x 4m, H ~5.6m)
 * Stepped alabaster waystone bearing a bold inked Hollow-mask emblem crowned by
 * a levitating glowing cyan-violet Reishi spirit orb!
 */
function buildReishiBrazier(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('reishiBrazier');
  const { foundation, structure, details, roof } = piece.layers;

  const base1 = makeInkedMesh(
    new THREE.BoxGeometry(2.5, 0.36, 2.5),
    palette.huecoObsidian,
    palette,
    { name: 'Obelisk_Plinth_Lower' },
  );
  base1.position.y = 0.18;
  foundation.add(base1);

  const base2 = makeInkedMesh(
    new THREE.BoxGeometry(1.9, 0.36, 1.9),
    palette.huecoReishiTile,
    palette,
  );
  base2.position.y = 0.54;
  foundation.add(base2);

  // Tapered white monolith obelisk shaft
  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.55, 0.78, 3.15, 4),
    palette.huecoAlabaster,
    palette,
    { name: 'Obelisk_Shaft' },
  );
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 0.72 + 1.575;
  structure.add(shaft);

  // Stylized inked Hollow-Mask crest plaque mounted on front & back
  for (const fz of [-0.56, 0.56]) {
    const maskPlaque = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 0.92, 0.12),
      palette.huecoMask,
      palette,
      { name: 'Hollow_Mask_Crest' },
    );
    maskPlaque.position.set(0, 2.45, fz);
    details.add(maskPlaque);
  }

  // Flared obsidian capital plate seating twin cradle horns cleanly atop Obelisk_Shaft
  const obeliskCap = makeInkedMesh(
    new THREE.BoxGeometry(1.42, 0.24, 0.86),
    palette.huecoObsidian,
    palette,
  );
  obeliskCap.position.y = 3.88;
  structure.add(obeliskCap);

  // Twin curved obsidian cradle horns holding levitating glowing Reishi crystal orb
  for (const sx of [-1, 1]) {
    const horn = makeInkedMesh(
      new THREE.BoxGeometry(0.2, 1.15, 0.24),
      palette.huecoObsidian,
      palette,
    );
    horn.position.set(sx * 0.56, 4.35, 0);
    horn.rotation.z = -sx * 0.22;
    roof.add(horn);
  }

  const emitterPin = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.14, 0.82, 6),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  emitterPin.position.y = 4.32;
  details.add(emitterPin);

  const orb = makeInkedMesh(
    new THREE.OctahedronGeometry(0.52, 1),
    palette.huecoReishiCyan,
    palette,
    { name: 'Levitating_Reishi_Orb', subtleEdges: true },
  );
  orb.position.y = 4.82;
  roof.add(orb);

  const halo = makeInkedMesh(
    new THREE.TorusGeometry(0.84, 0.06, 6, 20),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  halo.rotation.x = Math.PI / 2 - 0.35;
  halo.position.y = 4.82;
  roof.add(halo);

  return piece;
}

/**
 * 13. AIZEN'S LAS NOCHES CASTLE PALACE (4x3 cells = 16m x 12m, H ~17.6m)
 * Sosuke Aizen's towering central white-alabaster fortress castle ruling Las Noches:
 * monumental stepped plinth, sweeping grand staircase to the throne terrace, 3-tier royal
 * brutalist keep crowned with a violet-trimmed open canopy + 4 towering corner castle spires,
 * twin massive animated blast doors parting to reveal Aizen's high-backed crimson throne!
 */
function buildAizenPalace(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('aizenPalace');
  const { foundation, structure, details, roof } = piece.layers;

  // Monumental 2-tier obsidian & Reishi-inlaid alabaster palace terrace (15.4m x 11.4m)
  const baseLower = makeInkedMesh(
    new THREE.BoxGeometry(15.4, 0.85, 11.4),
    palette.huecoObsidian,
    palette,
    { name: 'AizenPalace_Plinth_Lower' },
  );
  baseLower.position.y = 0.425;
  foundation.add(baseLower);

  const baseUpper = makeInkedMesh(
    new THREE.BoxGeometry(14.4, 0.95, 10.2),
    palette.huecoReishiTile,
    palette,
    { name: 'AizenPalace_Plinth_Upper' },
  );
  baseUpper.position.y = 0.85 + 0.475;
  foundation.add(baseUpper);

  // Sweeping Grand Ceremonial Staircase rising up to Aizen's Throne Terrace (+Z front)
  for (let i = 0; i < 6; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(5.8 - i * 0.22, 0.34, 0.62),
      palette.huecoAlabaster,
      palette,
    );
    step.position.set(0, 0.17 + i * 0.3, 5.55 - i * 0.45);
    foundation.add(step);
  }
  for (const sx of [-1, 1]) {
    const stairRail = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 1.9, 3.2),
      palette.huecoAlabasterShade,
      palette,
    );
    stairRail.position.set(sx * 3.05, 1.05, 4.45);
    foundation.add(stairRail);

    const stairCap = makeInkedMesh(
      new THREE.BoxGeometry(0.54, 0.18, 3.3),
      palette.huecoDomeViolet,
      palette,
    );
    stairCap.position.set(sx * 3.05, 2.05, 4.45);
    details.add(stairCap);
  }

  // Lower Palace Castle Curtain Hall with Open Recessed Throne Gallery Alcove & 360-degree buttress ribs
  const mainKeep = makeInkedMesh(
    new THREE.BoxGeometry(12.2, 5.2, 5.6),
    palette.huecoAlabaster,
    palette,
    { name: 'AizenPalace_Lower_Keep' },
  );
  mainKeep.position.set(0, 1.8 + 2.6, -1.5);
  structure.add(mainKeep);

  addBrutalistCornerRibs(structure, palette, {
    cx: 0,
    cz: -1.5,
    baseY: 1.8,
    w: 12.2,
    h: 5.2,
    d: 5.6,
    ribSize: 0.38,
    withBaseCollar: true,
  });

  for (const bx of [-3.6, -1.2, 1.2, 3.6]) {
    addObsidianFramedLancet(details, palette, {
      x: bx,
      y: 4.45,
      z: -4.34,
      w: 0.3,
      h: 3.3,
      rotY: Math.PI,
    });
  }

  for (const sx of [-1, 1]) {
    const frontWing = makeInkedMesh(
      new THREE.BoxGeometry(3.7, 5.2, 1.85),
      palette.huecoAlabaster,
      palette,
    );
    frontWing.position.set(sx * 4.25, 1.8 + 2.6, 2.22);
    structure.add(frontWing);

    addObsidianFramedLancet(details, palette, {
      x: sx * 4.55,
      y: 4.45,
      z: 3.16,
      w: 0.28,
      h: 3.1,
    });
  }

  const alcoveHeader = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 1.0, 1.85),
    palette.huecoAlabaster,
    palette,
  );
  alcoveHeader.position.set(0, 6.5, 2.22);
  structure.add(alcoveHeader);

  const keepTrim = makeInkedMesh(
    new THREE.BoxGeometry(12.6, 0.42, 7.8),
    palette.huecoDomeViolet,
    palette,
  );
  keepTrim.position.set(0, 7.1, -0.6);
  structure.add(keepTrim);

  // Recessed Throne Chamber Sanctuary + Aizen's Iconic High-Backed Throne visible inside!
  const throneBackWall = makeInkedMesh(
    new THREE.BoxGeometry(4.78, 4.2, 0.14),
    palette.huecoObsidian,
    palette,
    { noEdges: true },
  );
  throneBackWall.position.set(0, 3.9, 1.38);
  structure.add(throneBackWall);

  const throneGlowBack = makeInkedMesh(
    new THREE.BoxGeometry(3.1, 3.5, 0.1),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  throneGlowBack.position.set(0, 3.95, 1.5);
  details.add(throneGlowBack);

  // Sculpted Aizen's Royal Throne Silhouette (dais + crimson cushion + winged alabaster high-back)
  const throneDais = makeInkedMesh(
    new THREE.BoxGeometry(2.8, 0.46, 1.35),
    palette.huecoAlabasterShade,
    palette,
  );
  throneDais.position.set(0, 2.04, 2.15);
  details.add(throneDais);

  const throneSeat = makeInkedMesh(
    new THREE.BoxGeometry(1.22, 0.56, 0.92),
    palette.huecoCeroCrimson,
    palette,
  );
  throneSeat.position.set(0, 2.54, 2.18);
  details.add(throneSeat);

  for (const sx of [-1, 1]) {
    const armrest = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.92, 0.92),
      palette.huecoAlabaster,
      palette,
    );
    armrest.position.set(sx * 0.72, 2.74, 2.18);
    details.add(armrest);

    const wingFin = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 2.1, 0.18),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    wingFin.position.set(sx * 0.84, 3.85, 1.82);
    wingFin.rotation.z = -sx * 0.14;
    details.add(wingFin);
  }

  const throneBack = makeInkedMesh(
    new THREE.BoxGeometry(1.42, 2.55, 0.24),
    palette.huecoAlabaster,
    palette,
    { name: 'Aizen_Royal_Throne' },
  );
  throneBack.position.set(0, 3.65, 1.82);
  details.add(throneBack);

  const throneCrest = makeInkedMesh(
    new THREE.BoxGeometry(1.68, 0.36, 0.28),
    palette.huecoCeroCrimson,
    palette,
  );
  throneCrest.position.set(0, 4.95, 1.84);
  details.add(throneCrest);

  // Twin Massive Animated Monolith Throne Blast Doors parting to reveal Aizen's Throne!
  for (const [cx, off] of [
    [-1.14, -1.85],
    [1.14, 1.85],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(2.22, 4.15, 0.24),
      palette.huecoAlabasterShade,
      palette,
      { name: 'AizenPalace_Blast_Door' },
    );
    door.position.set(cx, 3.88, 3.06);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Grand Portal Framing Pylons & Obsidian-Framed Cyan Reiatsu Slits flanking the throne entrance
  for (const sx of [-1, 1]) {
    const pylon = makeInkedMesh(
      new THREE.BoxGeometry(1.05, 5.8, 1.15),
      palette.huecoAlabaster,
      palette,
    );
    pylon.position.set(sx * 2.85, 4.7, 2.85);
    structure.add(pylon);

    addObsidianFramedLancet(details, palette, {
      x: sx * 2.85,
      y: 4.65,
      z: 3.44,
      w: 0.28,
      h: 4.05,
    });
  }

  const portalLintel = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.85, 1.25),
    palette.huecoAlabaster,
    palette,
  );
  portalLintel.position.set(0, 6.45, 2.85);
  structure.add(portalLintel);

  // Upper 2nd & 3rd Tier Towering Royal Citadel Keep (Aizen's Elevated Sky Palace)
  const midKeep = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 4.4, 5.2),
    palette.huecoAlabaster,
    palette,
    { name: 'AizenPalace_Mid_Keep' },
  );
  midKeep.position.set(0, 7.3 + 2.2, -0.85);
  structure.add(midKeep);

  addBrutalistCornerRibs(structure, palette, {
    cx: 0,
    cz: -0.85,
    baseY: 7.3,
    w: 7.8,
    h: 4.4,
    d: 5.2,
    ribSize: 0.34,
    withBaseCollar: true,
  });

  // Royal elevated throne balcony + glowing indigo-cyan window gallery on 2nd tier (front, sides & back)
  const skyBalcony = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 0.36, 1.85),
    palette.huecoAlabasterShade,
    palette,
  );
  skyBalcony.position.set(0, 7.65, 2.15);
  details.add(skyBalcony);

  const skyBalconyTrim = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 0.22, 1.95),
    palette.huecoDomeViolet,
    palette,
  );
  skyBalconyTrim.position.set(0, 8.2, 2.15);
  details.add(skyBalconyTrim);

  // Obsidian balustrade posts uniting skyBalcony deck cleanly with skyBalconyTrim
  for (const bx of [-3.02, -1.5, 0, 1.5, 3.02]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.38, 0.18),
      palette.huecoObsidian,
      palette,
    );
    post.position.set(bx, 7.98, 2.98);
    details.add(post);
  }

  for (const wx of [-2.4, -0.8, 0.8, 2.4]) {
    addObsidianFramedLancet(details, palette, {
      x: wx,
      y: 9.65,
      z: 1.78,
      w: 0.34,
      h: 3.0,
    });
    addObsidianFramedLancet(details, palette, {
      x: wx,
      y: 9.65,
      z: -3.48,
      w: 0.34,
      h: 3.0,
      rotY: Math.PI,
    });
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1.85, 0.15]) {
      addObsidianFramedLancet(details, palette, {
        x: sx * 3.92,
        y: 9.65,
        z: sz,
        w: 0.32,
        h: 2.9,
        rotY: sx * (Math.PI / 2),
      });
    }
  }

  // Crowned Royal Citadel Spire Keep (3rd tier + violet canopy crown + central mega-spire)
  const crownBase = makeInkedMesh(
    new THREE.BoxGeometry(5.0, 2.8, 3.8),
    palette.huecoAlabaster,
    palette,
    { name: 'AizenPalace_Royal_Crown' },
  );
  crownBase.position.set(0, 11.7 + 1.4, -0.85);
  roof.add(crownBase);

  addBrutalistCornerRibs(roof, palette, {
    cx: 0,
    cz: -0.85,
    baseY: 11.7,
    w: 5.0,
    h: 2.8,
    d: 3.8,
    ribSize: 0.28,
    withBaseCollar: true,
  });

  for (const cx of [-1.2, 1.2]) {
    addObsidianFramedLancet(details, palette, {
      x: cx,
      y: 13.1,
      z: 1.07,
      w: 0.26,
      h: 1.85,
    });
    addObsidianFramedLancet(details, palette, {
      x: cx,
      y: 13.1,
      z: -2.77,
      w: 0.26,
      h: 1.85,
      rotY: Math.PI,
    });
  }

  const crownParapet = makeInkedMesh(
    new THREE.BoxGeometry(5.4, 0.45, 4.2),
    palette.huecoDomeViolet,
    palette,
  );
  crownParapet.position.set(0, 14.55, -0.85);
  roof.add(crownParapet);

  const centralSpire = createNeedleSpire(palette, 3.8, 0.65, 'AizenPalace_Central_Spire');
  centralSpire.position.set(0, 14.7, -0.85);
  roof.add(centralSpire);

  // 4 Towering Flanking Fortress Castle Corner Towers with Violet Battlements & Needle Spires
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tx = sx * 6.0;
      const tz = sz < 0 ? -3.85 : 2.35;
      const towerH = sz < 0 ? 10.6 : 8.8;

      const tower = makeInkedMesh(
        new THREE.BoxGeometry(2.35, towerH, 2.35),
        palette.huecoAlabaster,
        palette,
        { name: 'AizenPalace_Corner_Tower' },
      );
      tower.position.set(tx, 1.8 + towerH * 0.5, tz);
      structure.add(tower);

      addBrutalistCornerRibs(structure, palette, {
        cx: tx,
        cz: tz,
        baseY: 1.8,
        w: 2.35,
        h: towerH,
        d: 2.35,
        ribSize: 0.26,
        withBaseCollar: true,
      });

      const towerTrim = makeInkedMesh(
        new THREE.BoxGeometry(2.58, 0.36, 2.58),
        palette.huecoDomeViolet,
        palette,
      );
      towerTrim.position.set(tx, 1.8 + towerH + 0.14, tz);
      roof.add(towerTrim);

      addObsidianFramedLancet(details, palette, {
        x: tx,
        y: 1.8 + towerH * 0.55,
        z: tz + (sz > 0 ? 1.19 : -1.19),
        w: 0.24,
        h: towerH * 0.54,
        rotY: sz < 0 ? Math.PI : 0,
      });
      addObsidianFramedLancet(details, palette, {
        x: tx + sx * 1.19,
        y: 1.8 + towerH * 0.55,
        z: tz,
        w: 0.24,
        h: towerH * 0.54,
        rotY: sx * (Math.PI / 2),
      });

      const cornerSpire = createNeedleSpire(palette, 3.2, 0.42, 'AizenPalace_Corner_Spire');
      cornerSpire.position.set(tx, 1.8 + towerH + 0.25, tz);
      roof.add(cornerSpire);
    }
  }

  return piece;
}

/**
 * 14. MENOS FOREST ABYSSAL PIT (3x2 cells = 12m x 8m, H ~10.8m)
 * Iconic subterranean Hueco Mundo landmark beneath the white quartz dunes:
 * jagged sand-and-alabaster canyon rim opening into a glowing indigo-cyan abyssal pit,
 * bridged by a narrow bone-white stone ledge, with soaring Menos Forest crystal trunks rising out!
 */
function buildMenosForestPit(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('menosForestPit');
  const { foundation, structure, details, roof } = piece.layers;

  // Deep obsidian chasm floor + glowing subterranean Garganta/Reishi abyss core
  const chasmBase = makeInkedMesh(
    new THREE.BoxGeometry(11.88, 0.22, 7.88),
    palette.huecoObsidian,
    palette,
    { name: 'MenosPit_Abyss_Floor' },
  );
  chasmBase.position.y = 0.11;
  foundation.add(chasmBase);

  const abyssGlow = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.12, 4.4),
    palette.huecoGarganta,
    palette,
    { noEdges: true },
  );
  abyssGlow.position.set(0, 0.26, 0);
  details.add(abyssGlow);

  const reishiRift = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 0.14, 2.2),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  reishiRift.position.set(0, 0.3, 0);
  details.add(reishiRift);

  // Raised stepped white-sand & cracked alabaster canyon rims surrounding the pit
  const rims: Array<[number, number, number, number, number]> = [
    [0, 0.65, -2.95, 11.7, 1.9],
    [0, 0.65, 2.95, 11.7, 1.9],
    [-4.65, 0.65, 0, 2.4, 4.0],
    [4.65, 0.65, 0, 2.4, 4.0],
  ];
  for (const [rx, ry, rz, rw, rd] of rims) {
    const rim = makeInkedMesh(
      new THREE.BoxGeometry(rw, 0.88, rd),
      palette.huecoSand,
      palette,
      { name: 'MenosPit_Canyon_Rim' },
    );
    rim.position.set(rx, ry, rz);
    foundation.add(rim);
  }

  // Stepped obsidian cliff-lip copings + glowing Reishi rim crystal clusters
  for (const cz of [-2.12, 2.12]) {
    const lip = makeInkedMesh(
      new THREE.BoxGeometry(7.4, 0.18, 0.34),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    lip.position.set(0, 1.12, cz);
    foundation.add(lip);
  }
  for (const cx of [-3.58, 3.58]) {
    const lip = makeInkedMesh(
      new THREE.BoxGeometry(0.34, 0.18, 4.1),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    lip.position.set(cx, 1.12, 0);
    foundation.add(lip);
  }
  let rimIdx = 0;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      rimIdx++;
      addPrismaticQuartzDruse(details, palette, {
        x: sx * 3.88,
        y: 1.05,
        z: sz * 2.55,
        scale: 0.78,
        spires: 4,
        cyanRatio: 0.65,
        seed: 511 + rimIdx * 29,
        name: `MenosPit_RimDruse_${rimIdx}`,
      });
    }
  }

  // Narrow alabaster combat ledge arching straight across the abyssal chasm
  const bridgeLedge = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 0.36, 4.8),
    palette.huecoAlabaster,
    palette,
    { name: 'MenosPit_Stone_Bridge' },
  );
  bridgeLedge.position.set(0, 1.12, 0);
  structure.add(bridgeLedge);

  // 5 Towering AAA Fluted Menos Forest Quartz Mega-Trunks with Fractal Crowns & Frost-Fronds!
  const treeSpecs: Array<[number, number, number, number, number, number]> = [
    [-3.65, -1.75, 9.2, 0.62, 0.34, 0.05],
    [3.55, -1.6, 9.8, 0.66, 0.36, -0.05],
    [-2.45, 1.65, 7.2, 0.52, 0.28, -0.06],
    [2.65, 1.75, 8.0, 0.56, 0.3, 0.06],
    [0.15, -2.15, 8.6, 0.58, 0.32, 0.03],
  ];
  treeSpecs.forEach(([tx, tz, th, baseR, topR, leanX], idx) => {
    addAAAMenosMegaTrunk(structure, details, palette, {
      x: tx,
      z: tz,
      baseY: 0.2,
      height: th,
      baseR,
      topR,
      leanX,
      leanZ: (idx % 2 === 0 ? 1 : -1) * 0.03,
      withCrystals: true,
      withCrown: true,
      roofTarget: roof,
      seed: 641 + idx * 53,
      namePrefix: `MenosPit_Trunk_${idx + 1}`,
    });
  });

  return piece;
}

/**
 * 15. SZAYELAPORRO'S RESEARCH DOME (3x2 cells = 12m x 8m, H ~9.4m)
 * Essential Las Noches science & medical chamber:
 * octagonal white-alabaster lab pavilion with violet-ribbed dome, glowing cyan Reishi specimen
 * containment tanks visible in curved side bays, and animated monolith blast doors!
 */
function buildArrancarLabChamber(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('arrancarLabChamber');
  const { foundation, structure, details, roof } = piece.layers;

  // Stepped alabaster-and-violet laboratory dais
  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.55, 7.6),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Lab_Foundation_Plinth' },
  );
  plinth.position.y = 0.275;
  foundation.add(plinth);

  const plinthTrim = makeInkedMesh(
    new THREE.BoxGeometry(11.8, 0.2, 7.8),
    palette.huecoDomeViolet,
    palette,
  );
  plinthTrim.position.y = 0.62;
  foundation.add(plinthTrim);

  // Central octagonal Las Noches science rotunda + flanking recessed specimen bays
  const centralRotunda = makeInkedMesh(
    new THREE.CylinderGeometry(3.25, 3.55, 4.4, 8),
    palette.huecoAlabaster,
    palette,
    { name: 'Arrancar_Lab_Rotunda', edgeAngle: 24 },
  );
  centralRotunda.position.set(0, 0.72 + 2.2, -0.55);
  structure.add(centralRotunda);

  // Flanking left & right open specimen-tank observation wings
  for (const sx of [-1, 1]) {
    const wingBack = makeInkedMesh(
      new THREE.BoxGeometry(2.85, 3.85, 1.35),
      palette.huecoAlabaster,
      palette,
    );
    wingBack.position.set(sx * 3.85, 0.72 + 1.925, -1.65);
    structure.add(wingBack);

    const wingRoof = makeInkedMesh(
      new THREE.BoxGeometry(3.15, 0.42, 4.4),
      palette.huecoDomeViolet,
      palette,
    );
    wingRoof.position.set(sx * 3.85, 4.72, -0.15);
    roof.add(wingRoof);

    // Front corner lab column framing the open specimen gallery
    const col = makeInkedMesh(
      new THREE.BoxGeometry(0.48, 3.95, 0.48),
      palette.huecoAlabaster,
      palette,
    );
    col.position.set(sx * 5.05, 0.72 + 1.975, 1.75);
    structure.add(col);

    // Glowing Cyan Reishi Specimen Containment Tank Cylinder!
    const tankBase = makeInkedMesh(
      new THREE.CylinderGeometry(0.78, 0.85, 0.48, 10),
      palette.huecoObsidian,
      palette,
    );
    tankBase.position.set(sx * 3.75, 0.96, 0.35);
    details.add(tankBase);

    const tankTube = makeInkedMesh(
      new THREE.CylinderGeometry(0.64, 0.64, 2.75, 10),
      palette.huecoReishiCyan,
      palette,
      { name: 'Lab_Specimen_Tank', subtleEdges: true },
    );
    tankTube.position.set(sx * 3.75, 2.55, 0.35);
    details.add(tankTube);

    const tankCap = makeInkedMesh(
      new THREE.CylinderGeometry(0.82, 0.76, 0.44, 10),
      palette.huecoDomeViolet,
      palette,
    );
    tankCap.position.set(sx * 3.75, 4.12, 0.35);
    details.add(tankCap);

    // Upper specimen manifold pipe sealing tankCap solidly into wingRoof
    const tankConduit = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.42, 8),
      palette.huecoObsidian,
      palette,
    );
    tankConduit.position.set(sx * 3.75, 4.48, 0.35);
    details.add(tankConduit);
  }

  // Front recessed lab portal with glowing crimson-cyan inner core + animated blast doors
  const portalFrame = makeInkedMesh(
    new THREE.BoxGeometry(3.85, 3.95, 1.45),
    palette.huecoAlabaster,
    palette,
  );
  portalFrame.position.set(0, 0.72 + 1.975, 2.05);
  structure.add(portalFrame);

  const labCore = makeInkedMesh(
    new THREE.BoxGeometry(2.55, 3.1, 0.14),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  labCore.position.set(0, 2.35, 2.74);
  details.add(labCore);

  const labCenterTube = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 2.75, 8),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  labCenterTube.position.set(0, 2.35, 2.68);
  details.add(labCenterTube);

  for (const [cx, off] of [
    [-0.68, -1.15],
    [0.68, 1.15],
  ] as const) {
    const blastDoor = makeInkedMesh(
      new THREE.BoxGeometry(1.32, 3.15, 0.18),
      palette.huecoAlabasterShade,
      palette,
      { name: 'Lab_Blast_Door' },
    );
    blastDoor.position.set(cx, 2.35, 3.04);
    details.add(blastDoor);
    piece.animatedShoji.push({ mesh: blastDoor, closedX: cx, openOffsetX: off });
  }

  // Ribbed Alabaster & Violet Research Dome + Meridian Dome Ribs + Telemetry Needle Spire
  const domeRing = makeInkedMesh(
    new THREE.CylinderGeometry(3.48, 3.48, 0.42, 8),
    palette.huecoDomeViolet,
    palette,
  );
  domeRing.position.set(0, 5.25, -0.55);
  roof.add(domeRing);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const fin = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 4.35, 0.36),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    fin.position.set(Math.cos(ang) * 3.28, 2.92, -0.55 + Math.sin(ang) * 3.28);
    fin.rotation.y = -ang + Math.PI / 2;
    structure.add(fin);
  }

  for (const bx of [-1.2, 1.2]) {
    addObsidianFramedLancet(details, palette, {
      x: bx,
      y: 2.95,
      z: -3.65,
      w: 0.26,
      h: 2.55,
      rotY: Math.PI,
    });
  }

  const labDome = makeInkedMesh(
    new THREE.SphereGeometry(3.15, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    palette.huecoAlabaster,
    palette,
    { name: 'Arrancar_Lab_Dome', edgeAngle: 26 },
  );
  labDome.position.set(0, 5.42, -0.55);
  roof.add(labDome);

  for (let r = 0; r < 4; r++) {
    const rib = makeInkedMesh(
      new THREE.TorusGeometry(3.18, 0.08, 6, 18, Math.PI),
      palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    rib.position.set(0, 5.42, -0.55);
    rib.rotation.y = (r / 4) * Math.PI;
    roof.add(rib);
  }

  const labSpire = createNeedleSpire(palette, 2.2, 0.36, 'Arrancar_Lab_Spire');
  labSpire.position.set(0, 8.35, -0.55);
  roof.add(labSpire);

  return piece;
}

/**
 * 16. HOLLOW LEVIATHAN BONE ARCH (2x2 cells = 8m x 8m, H ~5.8m)
 * Iconic Hueco Mundo white-desert combat & exploration landmark:
 * massive curved fossilized Hollow leviathan ribs arching overhead across white sand dunes,
 * with a half-buried giant cracked Hollow mask skull relic and glowing cyan Reishi vents.
 */
function buildDesertBoneRibs(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('desertBoneRibs');
  const { foundation, structure, details, roof } = piece.layers;

  // Sculpted white quartz sand dune base
  const sandBase = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.24, 7.92),
    palette.huecoSand,
    palette,
    { name: 'BoneArch_Sand_Base' },
  );
  sandBase.position.y = 0.12;
  foundation.add(sandBase);

  for (const [dx, dz, dw, dh, dd] of [
    [-2.55, -0.4, 2.6, 0.72, 5.8],
    [2.55, 0.2, 2.6, 0.64, 5.6],
  ] as const) {
    const dune = makeInkedMesh(
      new THREE.BoxGeometry(dw, dh, dd),
      palette.huecoSand,
      palette,
      { subtleEdges: true },
    );
    dune.position.set(dx, 0.24 + dh * 0.5, dz);
    foundation.add(dune);
  }

  // 3 Pairs of Smooth Tapered Curving Bleached-Bone Hollow Leviathan Ribs arching overhead!
  for (const [rz, scaleH] of [
    [-2.15, 0.92],
    [0.0, 1.06],
    [2.15, 0.88],
  ] as const) {
    for (const sx of [-1, 1]) {
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 2.85, 0.48, rz),
        new THREE.Vector3(sx * 2.66, 2.05 * scaleH, rz),
        new THREE.Vector3(sx * 1.98, 3.55 * scaleH, rz),
        new THREE.Vector3(sx * 1.08, 4.52 * scaleH, rz),
        new THREE.Vector3(sx * 0.24, 4.92 * scaleH, rz),
      ]);
      const segs = 16;
      const radSegs = 7;
      const ribGeo = new THREE.TubeGeometry(ribCurve, segs, 1.0, radSegs, false);
      const posAttr = ribGeo.attributes.position;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const center = ribCurve.getPointAt(t);
        const r = 0.38 * (1 - 0.86 * Math.pow(t, 1.35));
        for (let j = 0; j <= radSegs; j++) {
          const idx = i * (radSegs + 1) + j;
          posAttr.setXYZ(
            idx,
            center.x + (posAttr.getX(idx) - center.x) * r,
            center.y + (posAttr.getY(idx) - center.y) * r,
            center.z + (posAttr.getZ(idx) - center.z) * r,
          );
        }
      }
      posAttr.needsUpdate = true;
      ribGeo.computeVertexNormals();

      const rib = makeInkedMesh(
        ribGeo,
        palette.huecoAlabaster,
        palette,
        { name: 'Leviathan_Bone_Rib', edgeAngle: 28 },
      );
      structure.add(rib);
    }
  }

  // Half-buried Giant Cracked Hollow Mask Skull Relic resting solidly on the side dune
  const skullGroup = new THREE.Group();
  skullGroup.position.set(-2.25, 1.18, 1.65);
  skullGroup.rotation.y = 0.42;
  skullGroup.rotation.z = -0.14;
  details.add(skullGroup);

  const skullDome = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 1.35, 1.95),
    palette.huecoMask,
    palette,
    { name: 'Giant_Hollow_Skull' },
  );
  skullGroup.add(skullDome);

  for (const ex of [-0.42, 0.42]) {
    const eye = makeInkedMesh(
      new THREE.BoxGeometry(0.36, 0.28, 0.14),
      palette.huecoObsidian,
      palette,
    );
    eye.position.set(ex, 0.14, 0.94);
    skullGroup.add(eye);
  }

  const crimsonCrack = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 1.05, 0.14),
    palette.huecoCeroCrimson,
    palette,
  );
  crimsonCrack.position.set(-0.08, 0.1, 0.96);
  crimsonCrack.rotation.z = 0.25;
  skullGroup.add(crimsonCrack);

  // Glowing cyan Reishi crystal vents jutting from the desert floor
  for (const [vx, vz] of [
    [2.35, -2.35],
    [2.15, 2.45],
  ] as const) {
    const shard = makeInkedMesh(
      new THREE.ConeGeometry(0.28, 1.35, 5),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    shard.position.set(vx, 1.25, vz);
    shard.rotation.z = -0.15;
    details.add(shard);
  }

  return piece;
}

/**
 * 17. PESQUISA BEACON SPIRE (2x2 cells = 8m x 8m, H ~13.6m)
 * Open-world Hueco Mundo fast-travel & spiritual-radar watchtower:
 * hexagonal alabaster shaft with flying buttress sky-ring and a levitating crimson-and-cyan
 * Pesquisa spiritual radar crystal suspended between four curved alabaster prongs!
 */
function buildLasNochesDomeTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('lasNochesDomeTower');
  const { foundation, structure, details, roof } = piece.layers;

  // Stepped octagonal white-alabaster base plinth
  const base = makeInkedMesh(
    new THREE.CylinderGeometry(3.55, 3.85, 0.72, 8),
    palette.huecoAlabasterShade,
    palette,
    { name: 'PesquisaSpire_Base', edgeAngle: 24 },
  );
  base.position.y = 0.36;
  foundation.add(base);

  const baseRing = makeInkedMesh(
    new THREE.CylinderGeometry(3.2, 3.2, 0.24, 8),
    palette.huecoDomeViolet,
    palette,
  );
  baseRing.position.y = 0.84;
  foundation.add(baseRing);

  // Towering tapered hexagonal white alabaster spire shaft
  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(1.15, 1.85, 8.8, 6),
    palette.huecoAlabaster,
    palette,
    { name: 'PesquisaSpire_Shaft', edgeAngle: 24 },
  );
  shaft.position.y = 0.96 + 4.4;
  structure.add(shaft);

  // Flying buttress sky-ring gallery platform halfway up
  const midRing = makeInkedMesh(
    new THREE.CylinderGeometry(2.75, 2.45, 0.56, 8),
    palette.huecoDomeViolet,
    palette,
    { name: 'PesquisaSpire_Sky_Ring' },
  );
  midRing.position.y = 5.45;
  structure.add(midRing);

  // Flared octagonal upper crown collar anchoring all 4 radar prongs solidly atop shaft
  const crownCollar = makeInkedMesh(
    new THREE.CylinderGeometry(1.92, 1.22, 0.76, 8),
    palette.huecoObsidian,
    palette,
  );
  crownCollar.position.y = 9.76;
  structure.add(crownCollar);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const bx = Math.cos(ang) * 2.1;
    const bz = Math.sin(ang) * 2.1;

    const footCollar = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 0.46, 0.68),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    footCollar.position.set(Math.cos(ang) * 2.42, 1.05, Math.sin(ang) * 2.42);
    footCollar.rotation.y = -ang;
    foundation.add(footCollar);

    const buttress = makeInkedMesh(
      new THREE.BoxGeometry(0.42, 4.8, 0.42),
      palette.huecoAlabaster,
      palette,
    );
    buttress.position.set(bx, 3.15, bz);
    buttress.rotation.z = Math.cos(ang) * 0.14;
    buttress.rotation.x = -Math.sin(ang) * 0.14;
    structure.add(buttress);

    // Upper crown curved radar prongs seated into crownCollar cradling the Pesquisa crystal
    const prong = makeInkedMesh(
      new THREE.ConeGeometry(0.34, 3.15, 4),
      palette.huecoAlabaster,
      palette,
    );
    prong.position.set(Math.cos(ang) * 1.32, 11.2, Math.sin(ang) * 1.32);
    prong.rotation.z = -Math.cos(ang) * 0.18;
    prong.rotation.x = Math.sin(ang) * 0.18;
    roof.add(prong);
  }

  // Obsidian-framed cyan vertical reiatsu conduit lancets on spire faces
  for (const ang of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    addObsidianFramedLancet(details, palette, {
      x: Math.sin(ang) * 1.36,
      y: 5.3,
      z: Math.cos(ang) * 1.36,
      w: 0.24,
      h: 4.9,
      rotY: ang,
    });
  }

  const emitterBeam = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.24, 1.45, 6),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  emitterBeam.position.y = 10.45;
  details.add(emitterBeam);

  // Levitating Crimson & Cyan Pesquisa Spiritual Radar Crystal!
  const crystalCore = makeInkedMesh(
    new THREE.OctahedronGeometry(0.95, 0),
    palette.huecoCeroCrimson,
    palette,
    { name: 'Pesquisa_Beacon_Crystal' },
  );
  crystalCore.scale.set(0.85, 1.45, 0.85);
  crystalCore.position.y = 11.45;
  roof.add(crystalCore);

  const haloRing = makeInkedMesh(
    new THREE.TorusGeometry(1.45, 0.1, 6, 12),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.y = 11.45;
  roof.add(haloRing);

  return piece;
}

/**
 * 18. NNOITRA'S DESERT DUEL ARENA (3x2 cells = 12m x 8m, H ~6.2m)
 * Dramatic Hueco Mundo open-world Espada combat arena:
 * circular alabaster battle ring bordered by 8 battle-scarred jagged monoliths,
 * glowing cyan Reishi duel sigil inlaid at the center, violet energy pylons, and white sand drifts!
 */
function buildEspadaExecutionPillar(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('espadaExecutionPillar');
  const { foundation, structure, details, roof } = piece.layers;

  // White quartz desert floor pad
  const sandPad = makeInkedMesh(
    new THREE.BoxGeometry(11.96, 0.22, 7.96),
    palette.huecoSand,
    palette,
    { name: 'DuelArena_Sand_Base' },
  );
  sandPad.position.y = 0.11;
  foundation.add(sandPad);

  // Raised circular alabaster battle floor with glowing cyan Reishi center sigil
  const arenaFloor = makeInkedMesh(
    new THREE.CylinderGeometry(4.4, 4.75, 0.36, 12),
    palette.huecoAlabaster,
    palette,
    { name: 'DuelArena_Battle_Ring', edgeAngle: 24 },
  );
  arenaFloor.position.y = 0.22 + 0.18;
  foundation.add(arenaFloor);

  const sigilRing = makeInkedMesh(
    new THREE.CylinderGeometry(2.55, 2.55, 0.06, 12),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  sigilRing.position.y = 0.6;
  details.add(sigilRing);

  const sigilInner = makeInkedMesh(
    new THREE.CylinderGeometry(1.95, 1.95, 0.08, 12),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  sigilInner.position.y = 0.61;
  details.add(sigilInner);

  const sigilCenter = makeInkedMesh(
    new THREE.OctahedronGeometry(0.55, 0),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  sigilCenter.scale.set(1.2, 0.14, 1.2);
  sigilCenter.position.y = 0.66;
  details.add(sigilCenter);

  // 6 Battle-Scarred Jagged Arena Perimeter Monoliths with Violet & Cyan Energy Pylons
  const pillarPositions: Array<[number, number, number, number]> = [
    [-4.85, -2.55, 5.4, 0.08],
    [0.0, -3.35, 6.0, -0.04],
    [4.85, -2.55, 4.9, -0.1],
    [-4.95, 2.35, 3.8, -0.12],
    [4.95, 2.35, 4.3, 0.1],
    [-2.55, -3.15, 3.2, 0.15],
    [2.55, -3.15, 3.5, -0.14],
  ];
  for (const [px, pz, ph, tilt] of pillarPositions) {
    const monoGroup = new THREE.Group();
    monoGroup.position.set(px, 0.22, pz);
    monoGroup.rotation.z = tilt;
    structure.add(monoGroup);

    const monoBase = makeInkedMesh(
      new THREE.BoxGeometry(1.24, 0.44, 1.24),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    monoBase.position.set(0, 0.22, 0);
    monoGroup.add(monoBase);

    const mono = makeInkedMesh(
      new THREE.BoxGeometry(0.95, ph, 0.95),
      palette.huecoAlabaster,
      palette,
      { name: 'DuelArena_Monolith' },
    );
    mono.position.set(0, ph * 0.5, 0);
    monoGroup.add(mono);

    const cap = makeInkedMesh(
      new THREE.ConeGeometry(0.65, 0.85, 4),
      palette.huecoDomeViolet,
      palette,
    );
    cap.rotation.y = Math.PI / 4;
    cap.position.set(0, ph + 0.36, 0);
    monoGroup.add(cap);

    addObsidianFramedLancet(monoGroup, palette, {
      x: 0,
      y: ph * 0.52,
      z: 0.46,
      w: 0.22,
      h: ph * 0.5,
      rotY: 0,
    });
  }

  // Fallen broken fluted column drum & beveled rubble chunks along foreground edge
  const brokenColumn = makeInkedMesh(
    new THREE.CylinderGeometry(0.44, 0.48, 1.45, 8),
    palette.huecoAlabasterShade,
    palette,
    { name: 'DuelArena_Fallen_Column' },
  );
  brokenColumn.position.set(-2.35, 0.62, 2.95);
  brokenColumn.rotation.z = Math.PI * 0.48;
  brokenColumn.rotation.y = 0.45;
  details.add(brokenColumn);

  for (const [rx, ry, rz, rad] of [
    [-1.45, 0.46, 3.12, 0.4],
    [-3.15, 0.42, 2.75, 0.34],
  ]) {
    const chunk = makeInkedMesh(
      new THREE.DodecahedronGeometry(rad, 0),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    chunk.scale.set(1.2, 0.72, 1.05);
    chunk.position.set(rx, ry, rz);
    details.add(chunk);
  }

  return piece;
}

/**
 * 19. ARRANCAR DUNE OUTPOST TENT (2x2 cells = 8m x 8m, H ~5.4m)
 * Hueco Mundo desert camp / enemy patrol bivouac / Nel & Pesche desert hideout:
 * sweeping alabaster-and-violet desert canopy tent pitched between jagged quartz spikes,
 * glowing cyan Reishi campfire brazier, supply crates, and an Arrancar war banner!
 */
function buildHuecoHollowNest(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('huecoHollowNest');
  const { foundation, structure, details, roof } = piece.layers;

  // Sculpted white quartz sand camp base
  const sandPad = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.24, 7.92),
    palette.huecoSand,
    palette,
    { name: 'Outpost_Sand_Base' },
  );
  sandPad.position.y = 0.12;
  foundation.add(sandPad);

  // Jagged white alabaster rock outcrop sheltering the rear of the camp (grounded cleanly >= 0)
  const rockBack = makeInkedMesh(
    new THREE.ConeGeometry(2.05, 3.6, 5),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Outpost_Quartz_Outcrop' },
  );
  rockBack.position.set(-2.25, 2.18, -2.15);
  rockBack.rotation.z = 0.16;
  structure.add(rockBack);

  // 4 Angled Alabaster Tent Spikes supporting a dramatic Violet & White Desert Canopy
  for (const [sx, sz, sh] of [
    [-2.5, -1.8, 3.6],
    [2.5, -1.8, 3.55],
    [-2.5, 1.5, 2.78],
    [2.5, 1.5, 2.78],
  ] as const) {
    const spike = makeInkedMesh(
      new THREE.CylinderGeometry(0.08, 0.16, sh, 6),
      palette.huecoAlabaster,
      palette,
    );
    spike.position.set(sx, 0.24 + sh * 0.5, sz);
    structure.add(spike);
  }

  // Sweeping sloped Arrancar desert pavilion canopy
  const canopyMain = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 0.18, 3.9),
    palette.huecoAlabaster,
    palette,
    { name: 'Outpost_Desert_Canopy' },
  );
  canopyMain.position.set(0, 3.18, -0.15);
  canopyMain.rotation.x = 0.24;
  roof.add(canopyMain);

  const canopyStripe = makeInkedMesh(
    new THREE.BoxGeometry(5.72, 0.22, 0.85),
    palette.huecoDomeViolet,
    palette,
  );
  canopyStripe.position.set(0, 3.24, -0.15);
  canopyStripe.rotation.x = 0.24;
  roof.add(canopyStripe);

  // Glowing Cyan Spiritual Campfire Brazier in front of the tent
  const fireRing = makeInkedMesh(
    new THREE.CylinderGeometry(0.75, 0.88, 0.34, 8),
    palette.huecoObsidian,
    palette,
  );
  fireRing.position.set(0.15, 0.4, 2.25);
  details.add(fireRing);

  const fireCore = makeInkedMesh(
    new THREE.OctahedronGeometry(0.46, 0),
    palette.huecoReishiCyan,
    palette,
    { name: 'Outpost_Reishi_Campfire', subtleEdges: true },
  );
  fireCore.position.set(0.15, 0.92, 2.25);
  details.add(fireCore);

  // Stacked white alabaster Reishi supply crates & glowing canister under tent
  for (const [cx, cy, cz, s] of [
    [-1.25, 0.66, -0.55, 0.85],
    [-1.15, 1.44, -0.55, 0.65],
    [1.15, 0.62, -0.75, 0.78],
  ] as const) {
    const crate = makeInkedMesh(new THREE.BoxGeometry(s, s, s), palette.huecoAlabasterShade, palette);
    crate.position.set(cx, cy, cz);
    crate.rotation.y = cx * 0.35;
    details.add(crate);
  }

  const canister = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.24, 1.05, 8),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  canister.position.set(1.85, 0.76, -0.15);
  details.add(canister);

  // Tall Arrancar War Banner Flagpole with horizontal crossbar supporting banner cleanly
  const flagPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.06, 0.09, 4.9, 6),
    palette.huecoObsidian,
    palette,
  );
  flagPole.position.set(2.85, 0.24 + 2.45, 2.25);
  structure.add(flagPole);

  const flagCrossbar = makeInkedMesh(
    new THREE.BoxGeometry(1.12, 0.1, 0.1),
    palette.huecoObsidian,
    palette,
  );
  flagCrossbar.position.set(2.38, 4.96, 2.25);
  details.add(flagCrossbar);

  const flagBanner = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 2.15, 0.08),
    palette.huecoBanner,
    palette,
    { name: 'Outpost_Arrancar_Banner' },
  );
  flagBanner.position.set(2.35, 3.85, 2.25);
  details.add(flagBanner);

  return piece;
}

/**
 * 20. LAS NOCHES T-WALL HUB (1x1 cell = 4m x 4m, H ~5.8m)
 * 3-way interlocking brutalist white-alabaster citadel wall junction snapping flush
 * along X (-2..+2) and branching toward +Z (0..+2) with obsidian plinth & cyan Reishi conduit.
 */
function buildFortressTjunction(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('fortressTjunction');
  const { foundation, structure, details, roof } = piece.layers;

  // Main X-axis wall span (4m flush, matching fortressWall/fortressCorner 1:1)
  const plinthX = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.85, 1.24),
    palette.huecoObsidian,
    palette,
  );
  plinthX.position.set(0, 0.425, 0);
  foundation.add(plinthX);

  const wallX = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 4.15, 0.96),
    palette.huecoAlabaster,
    palette,
    { name: 'LasNoches_TWall_Main' },
  );
  wallX.position.set(0, 0.85 + 2.075, 0);
  structure.add(wallX);

  // Branch +Z stem (flush from center to +2.0m)
  const plinthZ = makeInkedMesh(
    new THREE.BoxGeometry(1.24, 0.85, 2.0),
    palette.huecoObsidian,
    palette,
  );
  plinthZ.position.set(0, 0.425, 1.0);
  foundation.add(plinthZ);

  const wallZ = makeInkedMesh(
    new THREE.BoxGeometry(0.96, 4.15, 2.0),
    palette.huecoAlabaster,
    palette,
    { name: 'LasNoches_TWall_Branch' },
  );
  wallZ.position.set(0, 0.85 + 2.075, 1.0);
  structure.add(wallZ);

  // Matching vertical monolith ribs
  for (const rx of [-1.75, 1.75]) {
    const rib = makeInkedMesh(new THREE.BoxGeometry(0.32, 4.3, 1.16), palette.huecoAlabasterShade, palette);
    rib.position.set(rx, 2.95, 0);
    details.add(rib);
  }
  const ribZ = makeInkedMesh(new THREE.BoxGeometry(1.16, 4.3, 0.32), palette.huecoAlabasterShade, palette);
  ribZ.position.set(0, 2.95, 1.75);
  details.add(ribZ);

  // Glowing cyan Reishi conduit strips aligned at y=4.25
  const stripX = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.16, 1.04),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  stripX.position.set(0, 4.25, 0);
  details.add(stripX);

  const stripZ = makeInkedMesh(
    new THREE.BoxGeometry(1.04, 0.16, 2.0),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  stripZ.position.set(0, 4.25, 1.0);
  details.add(stripZ);

  // Matching royal-violet parapets (5.00..5.55) & central junction spire
  const capX = makeInkedMesh(new THREE.BoxGeometry(GRID_UNIT, 0.55, 1.28), palette.huecoDomeViolet, palette);
  capX.position.set(0, 5.275, 0);
  roof.add(capX);

  const capZ = makeInkedMesh(new THREE.BoxGeometry(1.28, 0.55, 2.0), palette.huecoDomeViolet, palette);
  capZ.position.set(0, 5.275, 1.0);
  roof.add(capZ);

  const hubFinial = createNeedleSpire(palette, 1.65, 0.44, 'LasNoches_TWall_Spire');
  hubFinial.position.set(0, 5.54, 0);
  roof.add(hubFinial);

  return piece;
}

/**
 * 21. TRES NUMEROS CITADEL GATE (3x2 cells = 12m x 8m, H ~11.4m)
 * Monumental twin-pylon fortified Las Noches gatehouse with soaring needle spires,
 * overarching angular alabaster bridge lintel, animated sliding monolith blast doors,
 * crimson Arrancar banners, and glowing cyan portal frame.
 */
function buildEspadaTowerGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('espadaTowerGate');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.42, 7.6),
    palette.huecoObsidian,
    palette,
    { name: 'CitadelGate_Base' },
  );
  base.position.y = 0.21;
  foundation.add(base);

  const paving = makeInkedMesh(
    new THREE.BoxGeometry(11.0, 0.16, 7.0),
    palette.huecoReishiTile,
    palette,
  );
  paving.position.y = 0.5;
  foundation.add(paving);

  // Twin monumental battered alabaster gate pylons (x = ±3.75) with 360-degree buttress ribs & framed lancets
  for (const sx of [-1, 1]) {
    const pylon = makeInkedMesh(
      new THREE.BoxGeometry(3.2, 7.4, 4.6),
      palette.huecoAlabaster,
      palette,
      { name: 'CitadelGate_Pylon' },
    );
    pylon.position.set(sx * 3.75, 0.58 + 3.7, 0);
    structure.add(pylon);

    addBrutalistCornerRibs(structure, palette, {
      cx: sx * 3.75,
      cz: 0,
      baseY: 0.58,
      w: 3.2,
      h: 7.4,
      d: 4.6,
      ribSize: 0.32,
      withBaseCollar: true,
    });

    const pylonCornice = makeInkedMesh(
      new THREE.BoxGeometry(3.48, 0.34, 4.88),
      palette.huecoDomeViolet,
      palette,
      { subtleEdges: true },
    );
    pylonCornice.position.set(sx * 3.75, 7.88, 0);
    roof.add(pylonCornice);

    // Tall vertical obsidian-framed cyan slits on front, back & outer flanks + crimson banner
    addObsidianFramedLancet(details, palette, {
      x: sx * 3.75,
      y: 4.5,
      z: 2.34,
      w: 0.32,
      h: 4.7,
    });
    addObsidianFramedLancet(details, palette, {
      x: sx * 3.75,
      y: 4.5,
      z: -2.34,
      w: 0.32,
      h: 4.7,
      rotY: Math.PI,
    });
    addObsidianFramedLancet(details, palette, {
      x: sx * 5.38,
      y: 4.5,
      z: 0,
      w: 0.34,
      h: 4.5,
      rotY: sx * (Math.PI / 2),
    });

    const bannerRod = makeInkedMesh(
      new THREE.BoxGeometry(1.06, 0.14, 0.24),
      palette.huecoObsidian,
      palette,
    );
    bannerRod.position.set(sx * 2.55, 6.22, 2.34);
    details.add(bannerRod);

    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 3.6, 0.1),
      palette.huecoBanner,
      palette,
    );
    banner.position.set(sx * 2.55, 4.4, 2.38);
    details.add(banner);

    // Soaring corner needle spires atop each pylon
    const spire = createNeedleSpire(palette, 3.45, 0.72, 'CitadelGate_Spire');
    spire.position.set(sx * 3.75, 7.98, 0);
    roof.add(spire);
  }

  // Overarching stepped angular sky-bridge lintel uniting the two towers
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(4.5, 2.15, 3.8),
    palette.huecoAlabaster,
    palette,
    { name: 'CitadelGate_Bridge_Lintel' },
  );
  lintel.position.set(0, 6.9, 0);
  structure.add(lintel);

  const crestBase = makeInkedMesh(
    new THREE.CylinderGeometry(0.75, 0.95, 0.32, 6),
    palette.huecoObsidian,
    palette,
  );
  crestBase.position.set(0, 8.08, 0);
  roof.add(crestBase);

  const crest = makeInkedMesh(
    new THREE.OctahedronGeometry(0.92, 0),
    palette.huecoCeroCrimson,
    palette,
    { name: 'CitadelGate_Crimson_Crest' },
  );
  crest.position.set(0, 8.75, 0);
  roof.add(crest);

  // Glowing cyan archway trim & animated sliding twin monolith blast doors
  const portalGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.3, 5.25, 0.16),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  portalGlow.position.set(0, 3.22, -0.35);
  structure.add(portalGlow);

  for (const [idx, cx, off] of [
    [0, -1.08, -1.65],
    [1, 1.08, 1.65],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(2.1, 5.15, 0.34),
      palette.huecoAlabasterShade,
      palette,
      { name: `CitadelGate_BlastDoor_${idx + 1}` },
    );
    door.position.set(cx, 3.16, 0.25);
    details.add(door);

    const doorBar = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 4.4, 0.4),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    doorBar.position.set(idx === 0 ? 0.65 : -0.65, 0, 0);
    door.add(doorBar);

    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  return piece;
}

/**
 * 22. WHITE QUARTZ CANYON ARCH (3x2 cells = 12m x 8m, H ~7.8m)
 * Dramatic wind-carved Hueco Mundo alabaster stone & quartz canyon arch rising over
 * white desert dunes with jagged crystalline dorsal spikes and turquoise Reishi veins.
 */
function buildHollowCanyonArch(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('hollowCanyonArch');
  const { foundation, structure, details, roof } = piece.layers;

  const sandBase = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.26, 7.6),
    palette.huecoSand,
    palette,
    { name: 'CanyonArch_Sand_Base' },
  );
  sandBase.position.y = 0.13;
  foundation.add(sandBase);

  // Grounded stone canyon abutments + obsidian strata bands + sweeping natural alabaster stone arch
  for (const sx of [-1, 1]) {
    const obsidianPlinth = makeInkedMesh(
      new THREE.BoxGeometry(2.65, 0.42, 3.15),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    obsidianPlinth.position.set(sx * 4.25, 0.42, 0);
    foundation.add(obsidianPlinth);

    const abutment = makeInkedMesh(
      new THREE.BoxGeometry(2.3, 1.35, 2.8),
      palette.huecoAlabasterShade,
      palette,
    );
    abutment.position.set(sx * 4.25, 0.68, 0);
    foundation.add(abutment);

    const strataCollar = makeInkedMesh(
      new THREE.BoxGeometry(2.45, 0.28, 2.92),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    strataCollar.position.set(sx * 4.25, 1.24, 0);
    foundation.add(strataCollar);
  }

  const archSegments = 9;
  for (let i = 0; i <= archSegments; i++) {
    const t = i / archSegments;
    const angle = Math.PI * (1 - t);
    const rx = Math.cos(angle) * 4.25;
    const ry = 0.98 + Math.sin(angle) * 5.05;
    const thickness = 1.65 - Math.sin(angle) * 0.42;

    const seg = makeInkedMesh(
      new THREE.BoxGeometry(1.78, thickness, 2.55 - Math.sin(angle) * 0.55),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { name: `CanyonArch_Seg_${i}` },
    );
    seg.position.set(rx, ry, 0);
    seg.rotation.z = angle - Math.PI / 2;
    structure.add(seg);
  }

  // Jagged quartz dorsal ridge crystals erupting along the arch spine
  for (const [cx, cy, ch, rotZ] of [
    [-2.8, 5.2, 1.9, 0.35],
    [-0.95, 6.5, 2.4, 0.12],
    [1.05, 6.4, 2.2, -0.15],
    [2.85, 5.1, 1.85, -0.38],
  ]) {
    const crystal = makeInkedMesh(
      new THREE.ConeGeometry(0.44, ch, 5),
      palette.huecoQuartz,
      palette,
    );
    crystal.position.set(cx, cy, 0);
    crystal.rotation.z = rotZ;
    roof.add(crystal);
  }

  // Glowing cyan crystal outcrops, flanking quartz shards & desert rocks at both canyon abutments
  for (const sx of [-1, 1]) {
    const rock = makeInkedMesh(
      new THREE.DodecahedronGeometry(1.25, 0),
      palette.huecoAlabasterShade,
      palette,
    );
    rock.scale.set(1.2, 0.72, 1.15);
    rock.position.set(sx * 4.55, 0.98, 1.65);
    details.add(rock);

    const vein = makeInkedMesh(
      new THREE.ConeGeometry(0.36, 1.95, 5),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    vein.position.set(sx * 3.55, 1.15, 1.35);
    vein.rotation.z = -sx * 0.25;
    details.add(vein);

    const sideShard = makeInkedMesh(
      new THREE.ConeGeometry(0.24, 1.15, 5),
      palette.huecoQuartz,
      palette,
      { subtleEdges: true },
    );
    sideShard.position.set(sx * 3.12, 0.72, 1.55);
    sideShard.rotation.z = -sx * 0.38;
    details.add(sideShard);
  }

  return piece;
}

/**
 * 23. REISHI CONDUIT PYLON (1x1 cell = 4m x 4m, H ~8.8m)
 * Slender brutalist Las Noches spiritual energy relay obelisk flanked by obsidian fins,
 * glowing cyan plasma conduits, and a levitating royal-violet crystal core in a prong cradle.
 */
function buildReishiConduitPylon(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('reishiConduitPylon');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = makeInkedMesh(
    new THREE.CylinderGeometry(1.55, 1.82, 0.56, 6),
    palette.huecoObsidian,
    palette,
    { name: 'Pylon_Plinth' },
  );
  plinth.position.y = 0.28;
  foundation.add(plinth);

  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.44, 0.86, 5.8, 6),
    palette.huecoAlabaster,
    palette,
    { name: 'Pylon_Obelisk_Shaft' },
  );
  shaft.position.y = 0.56 + 2.9;
  structure.add(shaft);

  // Flared hexagonal obsidian crown collar grounding all 4 prongs atop obelisk shaft
  const crownCollar = makeInkedMesh(
    new THREE.CylinderGeometry(0.98, 0.52, 0.44, 6),
    palette.huecoObsidian,
    palette,
  );
  crownCollar.position.y = 6.36;
  structure.add(crownCollar);

  // 4 Obsidian stabilizer fins + glowing cyan conduit strips + upper prong arms
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const fin = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 4.8, 0.62),
      palette.huecoObsidian,
      palette,
    );
    fin.position.set(Math.sin(ang) * 0.72, 3.25, Math.cos(ang) * 0.72);
    fin.rotation.y = ang;
    details.add(fin);

    const conduit = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 4.4, 0.14),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    conduit.position.set(Math.sin(ang) * 0.98, 3.25, Math.cos(ang) * 0.98);
    details.add(conduit);

    const prong = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 2.05, 0.22),
      palette.huecoAlabaster,
      palette,
    );
    prong.position.set(Math.sin(ang) * 0.68, 7.25, Math.cos(ang) * 0.68);
    prong.rotation.z = -Math.sin(ang) * 0.2;
    prong.rotation.x = Math.cos(ang) * 0.2;
    roof.add(prong);
  }

  const emitterPin = makeInkedMesh(
    new THREE.CylinderGeometry(0.1, 0.16, 0.95, 6),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  emitterPin.position.y = 6.92;
  details.add(emitterPin);

  // Levitating faceted royal-violet crystal core & glowing cyan halo ring
  const coreCrystal = makeInkedMesh(
    new THREE.OctahedronGeometry(0.68, 0),
    palette.huecoDomeViolet,
    palette,
    { name: 'Pylon_Core_Crystal' },
  );
  coreCrystal.position.y = 7.65;
  roof.add(coreCrystal);

  const halo = makeInkedMesh(
    new THREE.TorusGeometry(0.95, 0.08, 6, 20),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 7.65;
  roof.add(halo);

  return piece;
}

/**
 * 24. LAS NOCHES GRAND STAIRWAY (2x1 cells = 8m x 4m, H ~3.4m)
 * Broad brutalist alabaster ceremonial stairs ascending along -Z with inlaid glowing cyan
 * Reishi runner strip, stepped obsidian cheek walls, and twin crystal beacon finials.
 */
function buildLasNochesStairway(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('lasNochesStairway');
  const { foundation, structure, details, roof } = piece.layers;

  const basePad = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 0.18, 3.8),
    palette.huecoObsidian,
    palette,
    { name: 'Stairway_Base' },
  );
  basePad.position.y = 0.09;
  foundation.add(basePad);

  // 7 broad ascending brutalist alabaster steps
  for (let i = 0; i < 7; i++) {
    const h = 0.3 + i * 0.28;
    const zPos = 1.62 - i * 0.52;
    const step = makeInkedMesh(
      new THREE.BoxGeometry(5.6, h, 0.54),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
    );
    step.position.set(0, 0.18 + h / 2, zPos);
    structure.add(step);

    const runner = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 0.06, 0.56),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    runner.position.set(0, 0.18 + h + 0.03, zPos);
    details.add(runner);
  }

  // Stepped obsidian & alabaster cheek walls + glowing cyan beacon pylons
  for (const sx of [-3.2, 3.2]) {
    const cheekLow = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 1.35, 2.0),
      palette.huecoObsidian,
      palette,
    );
    cheekLow.position.set(sx, 0.85, 0.85);
    structure.add(cheekLow);

    const cheekHigh = makeInkedMesh(
      new THREE.BoxGeometry(1.05, 2.45, 1.85),
      palette.huecoAlabaster,
      palette,
    );
    cheekHigh.position.set(sx, 1.4, -0.95);
    structure.add(cheekHigh);

    const beaconSocket = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.44, 0.26, 6),
      palette.huecoObsidian,
      palette,
    );
    beaconSocket.position.set(sx, 2.68, -0.95);
    details.add(beaconSocket);

    const beacon = makeInkedMesh(
      new THREE.OctahedronGeometry(0.38, 0),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    beacon.position.set(sx, 3.04, -0.95);
    roof.add(beacon);
  }

  return piece;
}

/**
 * 25. LAS NOCHES SKYWAY BRIDGE (3x1 cells = 12m x 4m, H ~6.8m)
 * Elevated white-alabaster covered fortress skybridge spanning 12m cleanly above desert streets
 * with tall narrow cyan lancet windows, obsidian underside structural ribs, and battlements.
 */
function buildArrancarWatchBridge(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('arrancarWatchBridge');
  const { foundation, structure, details, roof } = piece.layers;

  // Monumental end support pier pylons at x = ±5.15 (leaving wide 8.6m clear pass-through span)
  for (const sx of [-5.15, 5.15]) {
    const foot = makeInkedMesh(
      new THREE.BoxGeometry(1.7, 0.45, 3.6),
      palette.huecoObsidian,
      palette,
    );
    foot.position.set(sx, 0.225, 0);
    foundation.add(foot);

    const pier = makeInkedMesh(
      new THREE.BoxGeometry(1.48, 3.45, 3.2),
      palette.huecoAlabaster,
      palette,
      { name: 'Skyway_End_Pier' },
    );
    pier.position.set(sx, 0.45 + 1.725, 0);
    structure.add(pier);
  }

  // Elevated skybridge structural deck + obsidian underside ribs & cyan glow strip
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.56, 3.4),
    palette.huecoObsidian,
    palette,
    { name: 'Skyway_Deck_Span' },
  );
  deck.position.set(0, 3.85, 0);
  structure.add(deck);

  const underStrip = makeInkedMesh(
    new THREE.BoxGeometry(8.8, 0.14, 0.48),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  underStrip.position.set(0, 3.54, 0);
  details.add(underStrip);

  // Enclosed alabaster skyway corridor gallery with obsidian-framed cyan lancets & buttress ribs
  const gallery = makeInkedMesh(
    new THREE.BoxGeometry(11.8, 2.15, 2.85),
    palette.huecoAlabaster,
    palette,
    { name: 'Skyway_Gallery' },
  );
  gallery.position.set(0, 5.2, 0);
  structure.add(gallery);

  for (const bx of [-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8]) {
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 2.22, 3.05),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    rib.position.set(bx, 5.2, 0);
    details.add(rib);
  }

  for (const wx of [-4.0, -2.4, -0.8, 0.8, 2.4, 4.0]) {
    for (const wz of [-1.46, 1.46]) {
      addObsidianFramedLancet(details, palette, {
        x: wx,
        y: 5.22,
        z: wz,
        w: 0.36,
        h: 1.32,
        rotY: wz < 0 ? Math.PI : 0,
      });
    }
  }

  // Stepped white parapet roof & royal-violet ridge cap
  const roofCap = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.36, 3.18),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Skyway_Roof' },
  );
  roofCap.position.set(0, 6.45, 0);
  roof.add(roofCap);

  const ridge = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.24, 0.72),
    palette.huecoDomeViolet,
    palette,
  );
  ridge.position.set(0, 6.72, 0);
  roof.add(ridge);

  return piece;
}

/**
 * 26. NEL'S DESERT BONE & ROCK HOUSE (2x2 cells = 8m x 8m, H ~5.4m)
 * Inspired by Nel Tu, Pesche & Dondochakka's humble curved rock-and-Hollow-bone desert home
 * out in Hueco Mundo's white quartz sands: tiered rock dome, arched bone rib doorway,
 * animated desert hide-slab door, wind-carved chimney vent, Hollow mask totem, and Bawabawa trough.
 */
function buildNelDesertBurrow(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('nelDesertBurrow');
  const { foundation, structure, details, roof } = piece.layers;

  // Sculpted white quartz desert sand base & rock apron
  const sandBase = makeInkedMesh(
    new THREE.BoxGeometry(7.84, 0.26, 7.84),
    palette.huecoSand,
    palette,
    { name: 'NelHouse_Sand_Base' },
  );
  sandBase.position.y = 0.13;
  foundation.add(sandBase);

  const rockApron = makeInkedMesh(
    new THREE.CylinderGeometry(3.2, 3.65, 0.42, 9),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NelHouse_Rock_Apron' },
  );
  rockApron.position.set(-0.15, 0.45, -0.35);
  foundation.add(rockApron);

  // Curved multi-tiered desert rock dwelling dome
  const lowerDomeWall = makeInkedMesh(
    new THREE.CylinderGeometry(2.65, 3.18, 2.25, 12),
    palette.huecoAlabaster,
    palette,
    { name: 'NelHouse_Lower_Dome', edgeAngle: 42, subtleEdges: true },
  );
  lowerDomeWall.position.set(-0.15, 0.66 + 1.125, -0.45);
  structure.add(lowerDomeWall);

  // Flanking natural desert boulder buttresses grounded into apron
  for (const [bx, bz, r, h] of [
    [-2.55, -1.65, 0.95, 1.85],
    [2.35, -1.35, 1.05, 2.05],
    [-2.45, 0.85, 0.82, 1.55],
  ] as const) {
    const boulder = makeInkedMesh(
      new THREE.CylinderGeometry(r * 0.65, r, h, 7),
      palette.huecoAlabasterShade,
      palette,
      { edgeAngle: 35, subtleEdges: true },
    );
    boulder.position.set(bx, 0.48 + h * 0.5, bz);
    structure.add(boulder);
  }

  // Sculpted dome crown + rounded roof cap resting cleanly on lower dome
  const upperDome = makeInkedMesh(
    new THREE.CylinderGeometry(1.65, 2.68, 1.28, 12),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NelHouse_Upper_Dome', edgeAngle: 42, subtleEdges: true },
  );
  upperDome.position.set(-0.15, 2.86 + 0.64, -0.45);
  roof.add(upperDome);

  const domeCap = makeInkedMesh(
    new THREE.SphereGeometry(1.76, 12, 8),
    palette.huecoAlabaster,
    palette,
    { name: 'NelHouse_Dome_Cap', edgeAngle: 48, subtleEdges: true },
  );
  domeCap.scale.set(1, 0.56, 1);
  domeCap.position.set(-0.15, 4.1, -0.45);
  roof.add(domeCap);

  // Wind-carved stone chimney flue rising on right slope
  const chimney = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.48, 1.95, 6),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NelHouse_Chimney' },
  );
  chimney.position.set(1.35, 3.65, -0.95);
  roof.add(chimney);

  const chimneyRim = makeInkedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.18, 6),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  chimneyRim.position.set(1.35, 4.65, -0.95);
  roof.add(chimneyRim);

  // Recessed front doorway porch framed by curved Hollow rib bones (z = +2.25)
  const vestibule = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 2.25, 1.25),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NelHouse_Entry_Vestibule' },
  );
  vestibule.position.set(-0.15, 0.66 + 1.125, 2.05);
  structure.add(vestibule);

  const doorVoid = makeInkedMesh(
    new THREE.BoxGeometry(1.42, 1.88, 0.18),
    palette.huecoObsidian,
    palette,
    { noEdges: true },
  );
  doorVoid.position.set(-0.15, 1.56, 2.62);
  details.add(doorVoid);

  // Animated hinged desert bone-and-slab entry door
  const doorPivot = new THREE.Group();
  doorPivot.name = 'NelHouse_Door_Pivot';
  doorPivot.position.set(-0.82, 1.56, 2.7);
  details.add(doorPivot);

  const doorLeaf = makeInkedMesh(
    new THREE.BoxGeometry(1.32, 1.82, 0.14),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NelHouse_Animated_Door' },
  );
  doorLeaf.position.set(0.66, 0, 0);
  doorPivot.add(doorLeaf);

  const doorCrossStrap = makeInkedMesh(
    new THREE.BoxGeometry(1.36, 0.18, 0.19),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  doorCrossStrap.position.set(0.66, 0.34, 0.01);
  doorPivot.add(doorCrossStrap);

  const doorLowerStrap = makeInkedMesh(
    new THREE.BoxGeometry(1.36, 0.18, 0.19),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  doorLowerStrap.position.set(0.66, -0.38, 0.01);
  doorPivot.add(doorLowerStrap);

  const doorGlowHandle = makeInkedMesh(
    new THREE.BoxGeometry(0.14, 0.34, 0.22),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  doorGlowHandle.position.set(1.12, 0.02, 0.02);
  doorPivot.add(doorGlowHandle);

  piece.animatedGates.push({ pivot: doorPivot, maxAngle: 1.38, sign: -1 });

  // Twin curved fossilized Hollow rib arches cleanly framing porch below canopy (no mesh clipping)
  for (const sx of [-1, 1] as const) {
    const ribLower = makeInkedMesh(
      new THREE.CylinderGeometry(0.14, 0.22, 1.65, 6),
      palette.huecoAlabaster,
      palette,
      { name: 'NelHouse_Bone_Rib' },
    );
    ribLower.position.set(-0.15 + sx * 1.12, 1.34, 2.66);
    ribLower.rotation.z = sx * 0.12;
    details.add(ribLower);

    const ribUpper = makeInkedMesh(
      new THREE.CylinderGeometry(0.1, 0.15, 1.32, 6),
      palette.huecoAlabaster,
      palette,
    );
    ribUpper.position.set(-0.15 + sx * 0.56, 2.38, 2.66);
    ribUpper.rotation.z = sx * 0.96;
    details.add(ribUpper);
  }

  // Porch shade roof resting cleanly above bone ribs (y = 2.95)
  const porchAwning = makeInkedMesh(
    new THREE.BoxGeometry(2.68, 0.16, 1.48),
    palette.huecoDomeViolet,
    palette,
    { name: 'NelHouse_Porch_Canopy' },
  );
  porchAwning.position.set(-0.15, 2.96, 2.15);
  porchAwning.rotation.x = 0.18;
  roof.add(porchAwning);

  addObsidianFramedLancet(details, palette, {
    x: -2.42,
    y: 1.78,
    z: -0.25,
    w: 0.36,
    h: 0.72,
    rotY: -Math.PI / 2,
  });
  addObsidianFramedLancet(details, palette, {
    x: 2.15,
    y: 1.78,
    z: -0.25,
    w: 0.36,
    h: 0.72,
    rotY: Math.PI / 2,
  });

  // Cracked Hollow mask porch totem & Bawabawa desert supply packs/trough
  const totemPost = makeInkedMesh(
    new THREE.CylinderGeometry(0.1, 0.14, 1.72, 6),
    palette.huecoAlabasterShade,
    palette,
  );
  totemPost.position.set(-2.35, 0.26 + 0.86, 2.35);
  structure.add(totemPost);

  const maskHead = makeInkedMesh(
    new THREE.SphereGeometry(0.42, 8, 6),
    palette.huecoMask,
    palette,
    { name: 'NelHouse_Mask_Totem' },
  );
  maskHead.scale.set(0.9, 1.15, 0.75);
  maskHead.position.set(-2.35, 2.02, 2.35);
  details.add(maskHead);

  for (const ex of [-0.14, 0.14]) {
    const eye = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 0.14, 0.12),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    eye.position.set(-2.35 + ex, 2.04, 2.66);
    details.add(eye);
  }

  const trough = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 0.44, 0.92),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Bawabawa_Desert_Trough' },
  );
  trough.position.set(2.35, 0.48, 2.25);
  details.add(trough);

  const troughGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.22, 0.1, 0.62),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  troughGlow.position.set(2.35, 0.7, 2.25);
  details.add(troughGlow);

  return piece;
}

/**
 * 27. ARRANCAR COURTYARD RESIDENCE (3x2 cells = 12m x 8m, H ~8.4m)
 * Stark geometric white-alabaster Las Noches quarters for Arrancars & Fracción
 * featuring shaded colonnade veranda, recessed cyan lancets, rooftop terrace awning,
 * courtyard Reishi brazier, and animated sliding alabaster doors.
 */
function buildArrancarFraccionVilla(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('arrancarFraccionVilla');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(11.55, 0.44, 7.55),
    palette.huecoObsidian,
    palette,
    { name: 'Villa_Obsidian_Plinth' },
  );
  plinth.position.y = 0.22;
  foundation.add(plinth);

  const deck = makeInkedMesh(
    new THREE.BoxGeometry(10.85, 0.16, 6.85),
    palette.huecoReishiTile,
    palette,
    { name: 'Villa_Reishi_Deck' },
  );
  deck.position.y = 0.52;
  foundation.add(deck);

  // Front ceremonial entry step
  const step = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 0.34, 0.96),
    palette.huecoAlabaster,
    palette,
  );
  step.position.set(0, 0.17, 3.55);
  foundation.add(step);

  // Two-story white alabaster residence mass (width 8.8, height 5.6, depth 4.4, z = -0.65)
  const mainBody = makeInkedMesh(
    new THREE.BoxGeometry(8.8, 5.6, 4.4),
    palette.huecoAlabaster,
    palette,
    { name: 'Villa_Main_Block' },
  );
  mainBody.position.set(0, 0.6 + 2.8, -0.65);
  structure.add(mainBody);

  addBrutalistCornerRibs(structure, palette, {
    cx: 0,
    cz: -0.65,
    baseY: 0.6,
    w: 8.8,
    h: 5.6,
    d: 4.4,
    ribSize: 0.26,
    withBaseCollar: true,
  });

  // Mid-level obsidian floor-band belt molding + shaded front veranda canopy balcony
  const midBelt = makeInkedMesh(
    new THREE.BoxGeometry(9.05, 0.24, 4.65),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  midBelt.position.set(0, 3.62, -0.65);
  structure.add(midBelt);

  const verandaDeck = makeInkedMesh(
    new THREE.BoxGeometry(8.6, 0.34, 1.85),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Villa_Veranda_Deck' },
  );
  verandaDeck.position.set(0, 3.62, 2.15);
  structure.add(verandaDeck);

  // 4 fluted square colonnade veranda columns anchored cleanly into Reishi deck
  for (const px of [-3.65, -1.55, 1.55, 3.65]) {
    const col = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 2.88, 0.46),
      palette.huecoAlabaster,
      palette,
      { name: 'Villa_Veranda_Pillar' },
    );
    col.position.set(px, 0.6 + 1.44, 2.65);
    structure.add(col);
  }

  // Front obsidian doorway frame & twin animated sliding alabaster corridor doors
  const doorFrame = makeInkedMesh(
    new THREE.BoxGeometry(2.65, 2.75, 0.28),
    palette.huecoObsidian,
    palette,
  );
  doorFrame.position.set(0, 0.6 + 1.375, 1.58);
  structure.add(doorFrame);

  const doorGlowBacking = makeInkedMesh(
    new THREE.BoxGeometry(2.25, 2.45, 0.14),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  doorGlowBacking.position.set(0, 1.84, 1.48);
  details.add(doorGlowBacking);

  for (const [idx, cx, off] of [
    [0, -0.58, -0.98],
    [1, 0.58, 0.98],
  ] as const) {
    const slidingDoor = makeInkedMesh(
      new THREE.BoxGeometry(1.12, 2.42, 0.18),
      palette.huecoAlabasterShade,
      palette,
      { name: `Villa_Sliding_Door_${idx + 1}` },
    );
    slidingDoor.position.set(cx, 1.82, 1.66);
    details.add(slidingDoor);

    const doorTrim = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 2.1, 0.22),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    doorTrim.position.set(idx === 0 ? 0.36 : -0.36, 0, 0);
    slidingDoor.add(doorTrim);

    piece.animatedShoji.push({ mesh: slidingDoor, closedX: cx, openOffsetX: off });
  }

  // Obsidian-framed cyan lancet windows across ground, upper floor, sides & rear
  for (const wx of [-2.85, 2.85]) {
    addObsidianFramedLancet(details, palette, {
      x: wx,
      y: 2.1,
      z: 1.58,
      w: 0.42,
      h: 1.55,
    });
    addObsidianFramedLancet(details, palette, {
      x: wx,
      y: 4.95,
      z: 1.58,
      w: 0.48,
      h: 1.68,
    });
  }
  addObsidianFramedLancet(details, palette, {
    x: 0,
    y: 4.95,
    z: 1.58,
    w: 0.54,
    h: 1.72,
  });
  for (const sx of [-1, 1] as const) {
    for (const wz of [-1.65, 0.35]) {
      addObsidianFramedLancet(details, palette, {
        x: sx * 4.44,
        y: 4.85,
        z: wz,
        w: 0.38,
        h: 1.55,
        rotY: sx * (Math.PI / 2),
      });
    }
  }
  for (const wx of [-2.4, 0, 2.4]) {
    addObsidianFramedLancet(details, palette, {
      x: wx,
      y: 4.85,
      z: -2.88,
      w: 0.44,
      h: 1.65,
      rotY: Math.PI,
    });
  }

  // Rooftop stepped cornice, royal-violet pergola piers & draped terrace shade awning
  const roofCornice = makeInkedMesh(
    new THREE.BoxGeometry(9.2, 0.34, 4.78),
    palette.huecoDomeViolet,
    palette,
    { name: 'Villa_Roof_Cornice' },
  );
  roofCornice.position.set(0, 6.26, -0.65);
  roof.add(roofCornice);

  for (const px of [-3.2, 3.2]) {
    for (const pz of [-2.1, 0.8]) {
      const pergolaPost = makeInkedMesh(
        new THREE.BoxGeometry(0.32, 1.52, 0.32),
        palette.huecoAlabaster,
        palette,
      );
      pergolaPost.position.set(px, 6.42 + 0.76, pz);
      roof.add(pergolaPost);
    }
  }

  const pergolaCanopy = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.22, 3.65),
    palette.huecoDomeViolet,
    palette,
    { name: 'Villa_Terrace_Awning' },
  );
  pergolaCanopy.position.set(0, 7.98, -0.65);
  roof.add(pergolaCanopy);

  const pergolaTrim = makeInkedMesh(
    new THREE.BoxGeometry(7.42, 0.12, 3.85),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  pergolaTrim.position.set(0, 7.86, -0.65);
  roof.add(pergolaTrim);

  const crownSpire = makeInkedMesh(
    new THREE.OctahedronGeometry(0.45, 0),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  crownSpire.position.set(0, 8.28, -0.65);
  roof.add(crownSpire);

  // Front courtyard Reishi brazier (right) & quartz cluster (left)
  const brazierBase = makeInkedMesh(
    new THREE.CylinderGeometry(0.42, 0.56, 0.85, 6),
    palette.huecoObsidian,
    palette,
  );
  brazierBase.position.set(4.35, 0.6 + 0.425, 2.35);
  details.add(brazierBase);

  const brazierOrb = makeInkedMesh(
    new THREE.OctahedronGeometry(0.36, 0),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  brazierOrb.position.set(4.35, 1.72, 2.35);
  details.add(brazierOrb);

  for (const [qx, qz, h] of [
    [-4.45, 2.45, 1.25],
    [-4.1, 2.15, 0.92],
  ] as const) {
    const shard = makeInkedMesh(
      new THREE.ConeGeometry(0.24, h, 5),
      palette.huecoQuartz,
      palette,
    );
    shard.position.set(qx, 0.6 + h * 0.5, qz);
    details.add(shard);
  }

  return piece;
}

/**
 * 28. ESPADA SANCTUARY QUARTERS (3x2 cells = 12m x 8m, H ~10.6m)
 * Elevated private Las Noches palace wing for a seated Espada featuring a raised obsidian dais,
 * fluted colonnade portico, tall crimson-violet Espada banners, twin needle spires,
 * and animated double palace wing doors.
 */
function buildEspadaPrivateQuarters(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('espadaPrivateQuarters');
  const { foundation, structure, details, roof } = piece.layers;

  const dais = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.52, 7.6),
    palette.huecoObsidian,
    palette,
    { name: 'EspadaQuarters_Dais' },
  );
  dais.position.y = 0.26;
  foundation.add(dais);

  const terrace = makeInkedMesh(
    new THREE.BoxGeometry(10.85, 0.24, 6.85),
    palette.huecoAlabasterShade,
    palette,
    { name: 'EspadaQuarters_Terrace' },
  );
  terrace.position.y = 0.64;
  foundation.add(terrace);

  // Front stair & cyan Reishi floor runner
  const stair = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 0.48, 1.15),
    palette.huecoAlabaster,
    palette,
  );
  stair.position.set(0, 0.24, 3.45);
  foundation.add(stair);

  const runner = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 0.14, 3.2),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  runner.position.set(0, 0.74, 2.25);
  details.add(runner);

  // Monumental alabaster palace wing mass (8.8 x 6.4 x 4.4, z = -0.65)
  const wingHall = makeInkedMesh(
    new THREE.BoxGeometry(8.8, 6.4, 4.4),
    palette.huecoAlabaster,
    palette,
    { name: 'EspadaQuarters_MainHall' },
  );
  wingHall.position.set(0, 0.76 + 3.2, -0.65);
  structure.add(wingHall);

  addBrutalistCornerRibs(structure, palette, {
    cx: 0,
    cz: -0.65,
    baseY: 0.76,
    w: 8.8,
    h: 6.4,
    d: 4.4,
    ribSize: 0.3,
    withBaseCollar: true,
  });

  // Projecting front portico piers framing grand sanctuary portal
  for (const sx of [-1, 1] as const) {
    const pier = makeInkedMesh(
      new THREE.BoxGeometry(1.45, 6.5, 1.25),
      palette.huecoAlabasterShade,
      palette,
      { name: 'EspadaQuarters_PorticoPier' },
    );
    pier.position.set(sx * 2.35, 0.76 + 3.25, 1.85);
    structure.add(pier);

    // Hanging Espada crimson-violet banners
    const bannerRod = makeInkedMesh(
      new THREE.BoxGeometry(1.05, 0.12, 0.24),
      palette.huecoObsidian,
      palette,
    );
    bannerRod.position.set(sx * 2.35, 5.75, 2.52);
    details.add(bannerRod);

    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.86, 3.45, 0.08),
      palette.huecoBanner,
      palette,
      { name: 'EspadaQuarters_Banner' },
    );
    banner.position.set(sx * 2.35, 3.98, 2.55);
    details.add(banner);

    const crest = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.46, 0.1),
      palette.huecoCeroCrimson,
      palette,
      { subtleEdges: true },
    );
    crest.rotation.z = Math.PI / 4;
    crest.position.set(sx * 2.35, 4.75, 2.58);
    details.add(crest);
  }

  // Grand arched obsidian portal & twin animated swinging wing doors
  const portalArch = makeInkedMesh(
    new THREE.BoxGeometry(3.25, 4.4, 0.42),
    palette.huecoObsidian,
    palette,
  );
  portalArch.position.set(0, 0.76 + 2.2, 1.62);
  structure.add(portalArch);

  const portalGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.38, 3.92, 0.14),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  portalGlow.position.set(0, 2.75, 1.52);
  details.add(portalGlow);

  for (const [idx, px, sign] of [
    [0, -1.04, -1],
    [1, 1.04, 1],
  ] as const) {
    const pivot = new THREE.Group();
    pivot.name = `EspadaQuarters_DoorPivot_${idx + 1}`;
    pivot.position.set(px, 2.74, 1.78);
    details.add(pivot);

    const wing = makeInkedMesh(
      new THREE.BoxGeometry(1.02, 3.88, 0.2),
      palette.huecoAlabaster,
      palette,
      { name: `EspadaQuarters_WingDoor_${idx + 1}` },
    );
    wing.position.set(idx === 0 ? 0.51 : -0.51, 0, 0);
    pivot.add(wing);

    const sash = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 3.2, 0.24),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    sash.position.set(idx === 0 ? 0.82 : -0.82, 0, 0);
    pivot.add(sash);

    piece.animatedGates.push({ pivot, maxAngle: 1.4, sign });
  }

  // Tall cyan Reishi lancets on outer bays & flanks
  for (const sx of [-1, 1]) {
    addObsidianFramedLancet(details, palette, {
      x: sx * 3.65,
      y: 4.15,
      z: 1.58,
      w: 0.36,
      h: 4.2,
    });
    addObsidianFramedLancet(details, palette, {
      x: sx * 4.44,
      y: 4.15,
      z: -0.65,
      w: 0.42,
      h: 4.2,
      rotY: sx * (Math.PI / 2),
    });
  }
  for (const wx of [-2.4, 0, 2.4]) {
    addObsidianFramedLancet(details, palette, {
      x: wx,
      y: 4.15,
      z: -2.88,
      w: 0.42,
      h: 4.2,
      rotY: Math.PI,
    });
  }

  // Stepped royal-violet crown cornice + central clerestory lantern dome + twin spires
  const crownCornice = makeInkedMesh(
    new THREE.BoxGeometry(9.35, 0.42, 4.9),
    palette.huecoDomeViolet,
    palette,
    { name: 'EspadaQuarters_CrownCornice' },
  );
  crownCornice.position.set(0, 7.22, -0.65);
  roof.add(crownCornice);

  const lanternBase = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 1.15, 2.6),
    palette.huecoAlabaster,
    palette,
    { name: 'EspadaQuarters_Clerestory' },
  );
  lanternBase.position.set(0, 7.98, -0.65);
  roof.add(lanternBase);

  const lanternDome = makeInkedMesh(
    new THREE.CylinderGeometry(1.05, 1.58, 0.88, 8),
    palette.huecoDomeViolet,
    palette,
  );
  lanternDome.position.set(0, 8.95, -0.65);
  roof.add(lanternDome);

  for (const sx of [-1, 1]) {
    const spire = createNeedleSpire(palette, 3.15, 0.56, 'EspadaQuarters_Spire');
    spire.position.set(sx * 3.55, 7.38, -0.65);
    roof.add(spire);
  }

  return piece;
}

/**
 * 29. HOLLOW SAND-DUNE CAVE DWELLING (2x2 cells = 8m x 8m, H ~5.8m)
 * Natural jagged white alabaster & obsidian desert cavern outcrop where wild Hollows
 * and Adjuchas shelter: overlapping rock strata dome, jawbone fang archway,
 * glowing subterranean Reishi crystal core, and dorsal Menos quartz ridges.
 */
function buildHollowCaveHovel(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('hollowCaveHovel');
  const { foundation, structure, details, roof } = piece.layers;

  const sandBase = makeInkedMesh(
    new THREE.BoxGeometry(7.84, 0.24, 7.84),
    palette.huecoSand,
    palette,
    { name: 'HollowCave_SandBase' },
  );
  sandBase.position.y = 0.12;
  foundation.add(sandBase);

  const cavernFloor = makeInkedMesh(
    new THREE.CylinderGeometry(2.55, 2.95, 0.22, 8),
    palette.huecoObsidian,
    palette,
    { name: 'HollowCave_InteriorFloor' },
  );
  cavernFloor.position.set(0, 0.3, 0.15);
  foundation.add(cavernFloor);

  // Back & side sculpted stratified cave cavern walls framing an interior recess
  const rearCliff = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 3.35, 2.15),
    palette.huecoAlabasterShade,
    palette,
    { name: 'HollowCave_RearMass' },
  );
  rearCliff.position.set(0, 0.24 + 1.675, -1.75);
  structure.add(rearCliff);

  for (const sx of [-1, 1] as const) {
    const sideWall = makeInkedMesh(
      new THREE.BoxGeometry(1.65, 2.95, 4.35),
      palette.huecoAlabaster,
      palette,
      { name: 'HollowCave_SideWall' },
    );
    sideWall.position.set(sx * 2.15, 0.24 + 1.475, -0.35);
    structure.add(sideWall);

    const outerCrag = makeInkedMesh(
      new THREE.ConeGeometry(1.25, 3.45, 5),
      palette.huecoAlabasterShade,
      palette,
    );
    outerCrag.position.set(sx * 2.65, 1.95, -1.45);
    outerCrag.rotation.z = -sx * 0.24;
    structure.add(outerCrag);
  }

  // Dark obsidian inner cave backplate & subterranean Reishi crystal hearth inside
  const innerShadow = makeInkedMesh(
    new THREE.BoxGeometry(2.75, 2.55, 0.45),
    palette.huecoObsidian,
    palette,
    { noEdges: true },
  );
  innerShadow.position.set(0, 1.52, -0.58);
  details.add(innerShadow);

  const coreCrystal = makeInkedMesh(
    new THREE.ConeGeometry(0.44, 1.38, 5),
    palette.huecoReishiCyan,
    palette,
    { name: 'HollowCave_InnerCrystal', subtleEdges: true },
  );
  coreCrystal.position.set(0, 0.98, 0.25);
  details.add(coreCrystal);

  // Cave lintel arch & jagged fossilized Hollow jawbone fangs framing mouth (z = +1.78)
  const archLintel = makeInkedMesh(
    new THREE.BoxGeometry(5.85, 1.25, 2.35),
    palette.huecoAlabaster,
    palette,
    { name: 'HollowCave_ArchLintel' },
  );
  archLintel.position.set(0, 3.18, 0.45);
  structure.add(archLintel);

  for (const [fx, fy, rotZ] of [
    [-0.92, 2.52, -0.32],
    [0, 2.48, 0],
    [0.92, 2.52, 0.32],
  ] as const) {
    const upperFang = makeInkedMesh(
      new THREE.ConeGeometry(0.24, 0.95, 5),
      palette.huecoAlabaster,
      palette,
      { name: 'HollowCave_UpperFang' },
    );
    upperFang.rotation.z = Math.PI + rotZ;
    upperFang.position.set(fx, fy, 1.56);
    details.add(upperFang);
  }

  for (const sx of [-1.28, 1.28]) {
    const lowerTusk = makeInkedMesh(
      new THREE.ConeGeometry(0.28, 1.35, 5),
      palette.huecoAlabaster,
      palette,
      { name: 'HollowCave_LowerTusk' },
    );
    lowerTusk.position.set(sx, 0.88, 1.88);
    lowerTusk.rotation.z = sx > 0 ? 0.16 : -0.16;
    details.add(lowerTusk);
  }

  // Stratified jagged desert rock roof & dorsal turquoise quartz crystal spires
  const domeRoof = makeInkedMesh(
    new THREE.CylinderGeometry(1.85, 3.05, 1.55, 7),
    palette.huecoAlabasterShade,
    palette,
    { name: 'HollowCave_RockDome' },
  );
  domeRoof.position.set(0, 3.76 + 0.775, -0.55);
  roof.add(domeRoof);

  for (const [rx, ry, rz, s] of [
    [0, 5.12, -0.65, 1.45],
    [-1.15, 4.72, -0.95, 1.05],
    [1.22, 4.65, -0.35, 0.98],
  ] as const) {
    const ridgeSpike = makeInkedMesh(
      new THREE.ConeGeometry(0.44 * s, 1.45 * s, 5),
      palette.huecoQuartz,
      palette,
      { name: 'HollowCave_QuartzSpike' },
    );
    ridgeSpike.position.set(rx, ry, rz);
    ridgeSpike.rotation.z = -rx * 0.14;
    roof.add(ridgeSpike);
  }

  // Exterior bone shard & quartz rubble at cave threshold
  const shard = makeInkedMesh(
    new THREE.ConeGeometry(0.32, 1.15, 5),
    palette.huecoQuartz,
    palette,
  );
  shard.position.set(-2.35, 0.8, 2.25);
  shard.rotation.z = 0.28;
  details.add(shard);

  return piece;
}

/**
 * 30. MENOS FOREST CRYSTAL DWELLING (2x2 cells = 8m x 8m, H ~7.4m)
 * Subterranean Menos Forest hermitage woven beneath arching bone-white quartz tree trunks
 * sheltering an alabaster sanctuary cabin, animated sliding screen door, mask trophies,
 * and glowing turquoise Reishi campfire hearth.
 */
function buildMenosHermitDen(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHuecoPiece('menosHermitDen');
  const { foundation, structure, details, roof } = piece.layers;

  const clearingPad = makeInkedMesh(
    new THREE.BoxGeometry(7.84, 0.24, 7.84),
    palette.huecoSand,
    palette,
    { name: 'MenosDen_ClearingPad' },
  );
  clearingPad.position.y = 0.12;
  foundation.add(clearingPad);

  const stoneBase = makeInkedMesh(
    new THREE.CylinderGeometry(2.65, 2.95, 0.24, 8),
    palette.huecoObsidian,
    palette,
    { name: 'MenosDen_StoneFloor' },
  );
  stoneBase.position.set(0, 0.34, -0.35);
  foundation.add(stoneBase);

  // Sheltered alabaster & obsidian hermit cabin nestled between trunks
  const cabinBody = makeInkedMesh(
    new THREE.BoxGeometry(3.65, 2.65, 3.15),
    palette.huecoAlabaster,
    palette,
    { name: 'MenosDen_Cabin' },
  );
  cabinBody.position.set(0, 0.46 + 1.325, -0.45);
  structure.add(cabinBody);

  const cabinFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 2.15, 0.24),
    palette.huecoObsidian,
    palette,
  );
  cabinFrame.position.set(0, 1.54, 1.12);
  structure.add(cabinFrame);

  const doorGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 1.88, 0.12),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  doorGlow.position.set(0, 1.48, 1.04);
  details.add(doorGlow);

  // Animated sliding stone-lattice screen door
  const slidingDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.32, 1.86, 0.16),
    palette.huecoAlabasterShade,
    palette,
    { name: 'MenosDen_Animated_Door' },
  );
  slidingDoor.position.set(0, 1.48, 1.18);
  details.add(slidingDoor);

  piece.animatedShoji.push({ mesh: slidingDoor, closedX: 0, openOffsetX: -1.18 });

  // Cabin quartz slab roof resting squarely atop cabin walls (y = 3.11)
  const cabinRoof = makeInkedMesh(
    new THREE.BoxGeometry(4.25, 0.44, 3.75),
    palette.huecoAlabasterShade,
    palette,
    { name: 'MenosDen_CabinRoof' },
  );
  cabinRoof.position.set(0, 3.24, -0.45);
  roof.add(cabinRoof);

  // Three overarching bone-white Menos quartz tree trunks curving over the cabin
  const trunkSpecs: Array<{
    bx: number;
    bz: number;
    tiltX: number;
    tiltZ: number;
    h: number;
  }> = [
    { bx: -2.55, bz: -1.95, tiltX: 0.24, tiltZ: -0.26, h: 6.2 },
    { bx: 2.55, bz: -1.95, tiltX: 0.24, tiltZ: 0.26, h: 6.4 },
    { bx: -2.35, bz: 1.85, tiltX: -0.22, tiltZ: -0.24, h: 5.5 },
  ];
  trunkSpecs.forEach((tr, idx) => {
    const trunk = makeInkedMesh(
      new THREE.CylinderGeometry(0.28, 0.56, tr.h, 7),
      palette.huecoAlabaster,
      palette,
      { name: `MenosDen_QuartzTrunk_${idx + 1}` },
    );
    trunk.position.set(tr.bx * 0.72, 0.24 + tr.h * 0.48, tr.bz * 0.72);
    trunk.rotation.set(tr.tiltX, 0, tr.tiltZ);
    structure.add(trunk);

    const crystalCluster = makeInkedMesh(
      new THREE.OctahedronGeometry(0.76, 0),
      palette.huecoQuartz,
      palette,
      { name: `MenosDen_CrystalCrown_${idx + 1}` },
    );
    crystalCluster.position.set(tr.bx * 0.42, tr.h + 0.15, tr.bz * 0.42);
    roof.add(crystalCluster);
  });

  // Glowing turquoise Reishi campfire hearth outside + carved Hollow mask trophies
  const hearthRing = makeInkedMesh(
    new THREE.CylinderGeometry(0.64, 0.74, 0.28, 8),
    palette.huecoObsidian,
    palette,
  );
  hearthRing.position.set(1.65, 0.38, 2.05);
  details.add(hearthRing);

  const hearthFlame = makeInkedMesh(
    new THREE.OctahedronGeometry(0.4, 0),
    palette.huecoReishiCyan,
    palette,
    { name: 'MenosDen_ReishiFire', subtleEdges: true },
  );
  hearthFlame.position.set(1.65, 0.78, 2.05);
  details.add(hearthFlame);

  for (const mx of [-1.28, 1.28]) {
    const maskTrophy = makeInkedMesh(
      new THREE.SphereGeometry(0.32, 7, 6),
      palette.huecoMask,
      palette,
    );
    maskTrophy.scale.set(0.85, 1.1, 0.55);
    maskTrophy.position.set(mx, 2.35, 1.18);
    details.add(maskTrophy);
  }

  return piece;
}

export function buildHuecoMundoPiece(
  pieceId: HuecoMundoPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'aizenPalace':
      return buildAizenPalace(palette);
    case 'lasNochesDome':
      return buildLasNochesDome(palette);
    case 'espadaThrone':
      return buildEspadaThrone(palette);
    case 'tresCifrasTower':
      return buildTresCifrasTower(palette);
    case 'canopyColonnade':
      return buildCanopyColonnade(palette);
    case 'gargantaGate':
      return buildGargantaGate(palette);
    case 'menosForestPit':
      return buildMenosForestPit(palette);
    case 'arrancarLabChamber':
      return buildArrancarLabChamber(palette);
    case 'desertBoneRibs':
      return buildDesertBoneRibs(palette);
    case 'lasNochesDomeTower':
      return buildLasNochesDomeTower(palette);
    case 'espadaExecutionPillar':
      return buildEspadaExecutionPillar(palette);
    case 'huecoHollowNest':
      return buildHuecoHollowNest(palette);
    case 'fortressTjunction':
      return buildFortressTjunction(palette);
    case 'espadaTowerGate':
      return buildEspadaTowerGate(palette);
    case 'hollowCanyonArch':
      return buildHollowCanyonArch(palette);
    case 'reishiConduitPylon':
      return buildReishiConduitPylon(palette);
    case 'lasNochesStairway':
      return buildLasNochesStairway(palette);
    case 'arrancarWatchBridge':
      return buildArrancarWatchBridge(palette);
    case 'fortressWall':
      return buildFortressWall(palette);
    case 'fortressCorner':
      return buildFortressCorner(palette);
    case 'archedCorridor':
      return buildArchedCorridor(palette);
    case 'desertCauseway':
      return buildDesertCauseway(palette);
    case 'quartzTree':
      return buildQuartzTree(palette);
    case 'brokenPillar':
      return buildBrokenPillar(palette);
    case 'reishiBrazier':
      return buildReishiBrazier(palette);
    case 'nelDesertBurrow':
      return buildNelDesertBurrow(palette);
    case 'arrancarFraccionVilla':
      return buildArrancarFraccionVilla(palette);
    case 'espadaPrivateQuarters':
      return buildEspadaPrivateQuarters(palette);
    case 'hollowCaveHovel':
      return buildHollowCaveHovel(palette);
    case 'menosHermitDen':
      return buildMenosHermitDen(palette);
    case 'lasNochesFiveTowerDome':
    case 'barraganRuinedThrone':
    case 'menosCanopyGrove':
    case 'menosAdjuchasLair':
    case 'menosQuartzSpireCluster':
    case 'negalRuinsUraharaBase':
    case 'negalRuinsArchway':
    case 'negalRuinsAmphitheater':
      return buildHuecoMundoLocationPiece(pieceId, palette);
    case 'lasNochesDomeRooftop':
    case 'tresCifrasNest':
    case 'huecoSandDuneRidge':
    case 'huecoQuartzCliffWall':
    case 'huecoDesertCauseway':
    case 'huecoRubbleCluster':
      return buildHuecoMundoOpenWorldPiece(pieceId, palette);
  }
}
