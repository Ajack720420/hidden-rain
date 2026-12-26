import * as THREE from 'three';
import { HuecoMundoPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { createMansardRoof, makeInkedMesh } from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';
import {
  addHuecoPetrifiedShrub,
  createHexQuartzPrismGeometry,
} from './huecoFoliageHelpers';

export type HuecoMundoOpenWorldPieceId =
  | 'lasNochesDomeRooftop'
  | 'tresCifrasNest'
  | 'huecoSandDuneRidge'
  | 'huecoQuartzCliffWall'
  | 'huecoDesertCauseway'
  | 'huecoRubbleCluster';

function createEmptyHmOpenWorldPiece(pieceId: HuecoMundoPieceId): BuiltKitPiece {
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
 * Builds a sculpted wind-carved Barchan crescent sand dune BufferGeometry with sharp crest ridge,
 * sweeping windward slope, steeper leeward slip-face, and subtle wind-ripple undulations.
 * Bottom perimeter rests cleanly at y = 0.
 */
function createSculptedSandDuneGeometry(width: number, depth: number, maxHeight: number): THREE.BufferGeometry {
  const segX = 32;
  const segZ = 28;
  const hw = width * 0.5;
  const hd = depth * 0.5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const z = (vz - 0.5) * depth;
    for (let ix = 0; ix <= segX; ix++) {
      const ux = ix / segX;
      const x = (ux - 0.5) * width;

      // Normalized coordinates in [-1, 1]
      const nx = x / hw;
      const nz = z / hd;

      // Soft elliptical perimeter falloff so edges melt flush onto the sand apron
      const edgeDist = Math.hypot(nx * 0.98, nz * 0.98);
      const perimeterMask = THREE.MathUtils.clamp(1.0 - Math.pow(edgeDist, 2.4), 0, 1);

      // Crescent ridge curve sweeping from (-x, +z) through (0, -0.35) to (+x, +z)
      const crestZ = -0.32 + 0.46 * nx * nx + 0.06 * Math.sin(nx * 2.2);
      const dz = nz - crestZ;

      // Asymmetric dune cross-section: gentle windward (-Z) slope, sharper leeward (+Z) slip-face
      const crossFalloff = dz < 0 ? Math.exp(-Math.pow(dz * 1.42, 2)) : Math.exp(-Math.pow(dz * 2.15, 2));
      const alongFalloff = Math.exp(-Math.pow((nx + 0.05) * 0.84, 2));

      // Secondary windblown tongue on the SE flank
      const subRidge =
        0.36 *
        Math.exp(-Math.pow((nx - 0.44) * 2.0, 2) - Math.pow((nz - 0.28) * 2.2, 2));

      // Gentle smooth wind-ripple undulations across the windward slope
      const ripples =
        0.025 *
        Math.sin(nx * 10.0 + nz * 7.0) *
        perimeterMask *
        crossFalloff;

      const y = Math.max(0, (crossFalloff * alongFalloff + subRidge) * maxHeight * perimeterMask + ripples);
      positions.push(x, y, z);
      uvs.push(ux * 1.6, vz * 1.6);
    }
  }

  const stride = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const d = a + stride;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  // Watertight bottom cap at y = 0 sharing the exact perimeter vertices so the dune is a closed solid
  const botCenterIdx = positions.length / 3;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);
  const perim: number[] = [];
  for (let ix = 0; ix < segX; ix++) perim.push(ix); // z = -hd (-X -> +X)
  for (let iz = 0; iz < segZ; iz++) perim.push(iz * stride + segX); // x = +hw (-Z -> +Z)
  for (let ix = segX; ix > 0; ix--) perim.push(segZ * stride + ix); // z = +hd (+X -> -X)
  for (let iz = segZ; iz > 0; iz--) perim.push(iz * stride); // x = -hw (+Z -> -Z)
  for (let i = 0; i < perim.length; i++) {
    const p0 = perim[i];
    const p1 = perim[(i + 1) % perim.length];
    // Viewed from -Y, CCW triangle (botCenterIdx, p0, p1) has strictly downward -Y normal
    indices.push(botCenterIdx, p0, p1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Adds a dynamic multi-shard Hueco Mundo quartz crystal burst grounded at (x, y, z).
 */
function addQuartzCrystalCluster(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  y: number,
  z: number,
  scale: number,
  accentCyan: boolean,
  namePrefix: string,
): void {
  const cluster = new THREE.Group();
  cluster.name = namePrefix;
  cluster.position.set(x, y, z);

  // Grounding obsidian rock collar
  const collar = makeInkedMesh(
    new THREE.CylinderGeometry(0.42 * scale, 0.56 * scale, 0.24 * scale, 6),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  collar.position.y = 0.1 * scale;
  cluster.add(collar);

  const shards: Array<[number, number, number, number, number, number, boolean]> = [
    [0, 0, 0.28, 1.45, 0.06, -0.05, accentCyan],
    [0.24, 0.12, 0.2, 1.05, 0.22, -0.34, false],
    [-0.22, 0.18, 0.18, 0.92, -0.26, 0.3, !accentCyan],
    [0.05, -0.24, 0.16, 0.78, -0.32, -0.14, false],
  ];

  shards.forEach(([sx, sz, rad, h, rx, rz, isCyan], idx) => {
    const crystal = makeInkedMesh(
      createHexQuartzPrismGeometry(rad * scale * 0.88, h * scale, 6),
      isCyan ? palette.huecoReishiCyan : palette.huecoQuartz,
      palette,
      { name: `${namePrefix}_Prism_${idx + 1}`, edgeAngle: 24, subtleEdges: idx > 0 },
    );
    crystal.position.set(sx * scale, 0.04 * scale, sz * scale);
    crystal.rotation.set(rx, sx * 2.1, rz);
    cluster.add(crystal);
  });

  parent.add(cluster);
}

/**
 * 1. LAS NOCHES DOME ROOFTOP ARENA (4x3 cells = 16m x 12m, H ~9.2m)
 * Iconic Ichigo vs. Ulquiorra rooftop battleground atop the Las Noches canopy dome:
 * bevel-tiered dome-crown deck with radiating alabaster ribs, 4 fluted Las Noches monolith towers
 * with glowing Reishi window slits & crystal crown finials (with SE tower diagonally sheared in
 * battle + fractured fallen drum), multi-ring scorched Cero Oscuras crater with branching energy
 * fissures, and crenellated parapet battlements.
 */
function buildLasNochesDomeRooftop(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmOpenWorldPiece('lasNochesDomeRooftop');
  const { foundation, structure, details, roof } = piece.layers;

  // Massive stepped alabaster dome-crown plinth with dark obsidian shadow trim
  const baseSlab = makeInkedMesh(
    new THREE.BoxGeometry(15.4, 0.48, 11.4),
    palette.huecoAlabasterShade,
    palette,
    { name: 'RooftopArena_Base' },
  );
  baseSlab.position.y = 0.24;
  foundation.add(baseSlab);

  const baseTrim = makeInkedMesh(
    new THREE.BoxGeometry(15.56, 0.12, 11.56),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  baseTrim.position.y = 0.46;
  foundation.add(baseTrim);

  // Subtle stepped elliptical arena crown suggesting the immense dome curvature below
  const crownTier1 = makeInkedMesh(
    new THREE.CylinderGeometry(6.85, 7.35, 0.44, 20),
    palette.huecoAlabaster,
    palette,
    { name: 'RooftopArena_Dome_Deck_Lower', edgeAngle: 30 },
  );
  crownTier1.scale.set(1.03, 1, 0.74);
  crownTier1.position.y = 0.7;
  foundation.add(crownTier1);

  const crownTier2 = makeInkedMesh(
    new THREE.CylinderGeometry(5.65, 6.28, 0.34, 20),
    palette.huecoAlabaster,
    palette,
    { name: 'RooftopArena_Dome_Deck_Upper', subtleEdges: true },
  );
  crownTier2.scale.set(1.03, 1, 0.74);
  crownTier2.position.y = 1.08;
  foundation.add(crownTier2);
  const arenaY = 1.25;

  // Radiating architectural dome-crown alabaster ribs inlaid along the arena deck
  for (let r = 0; r < 8; r++) {
    const ang = (r / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 0.14, 3.2),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    rib.position.set(Math.sin(ang) * 4.5, arenaY - 0.16, Math.cos(ang) * 3.3);
    rib.rotation.y = ang;
    details.add(rib);
  }

  // Multi-ring Cero Oscuras scorched obsidian impact crater + radiating crimson/cyan fissures
  const craterOuterLip = makeInkedMesh(
    new THREE.CylinderGeometry(2.55, 3.05, 0.24, 12),
    palette.huecoAlabasterShade,
    palette,
    { name: 'RooftopArena_Crater_Lip', subtleEdges: true },
  );
  craterOuterLip.position.set(0.32, arenaY + 0.08, 0.12);
  details.add(craterOuterLip);

  const craterBowl = makeInkedMesh(
    new THREE.CylinderGeometry(2.1, 2.38, 0.28, 12),
    palette.huecoObsidian,
    palette,
    { name: 'RooftopArena_Cero_Crater', subtleEdges: true },
  );
  craterBowl.position.set(0.32, arenaY + 0.12, 0.12);
  details.add(craterBowl);

  const craterCore = makeInkedMesh(
    new THREE.CylinderGeometry(0.75, 1.05, 0.32, 8),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  craterCore.position.set(0.32, arenaY + 0.13, 0.12);
  details.add(craterCore);

  // Branching Cero energy cracks + blasted masonry chunks around the crater rim
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 + 0.22;
    const len = i % 2 === 0 ? 2.45 : 1.75;
    const fissure = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.12, len),
      i % 2 === 0 ? palette.huecoCeroCrimson : palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    fissure.position.set(
      0.32 + Math.sin(ang) * (1.25 + len * 0.28),
      arenaY + 0.14,
      0.12 + Math.cos(ang) * (1.25 + len * 0.28),
    );
    fissure.rotation.y = ang;
    details.add(fissure);

    if (i % 2 === 0) {
      const chunk = makeInkedMesh(
        new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.05, 0),
        palette.huecoAlabaster,
        palette,
        { subtleEdges: true },
      );
      chunk.scale.set(1.25, 0.65, 0.9);
      chunk.position.set(
        0.32 + Math.sin(ang + 0.32) * 2.68,
        arenaY + 0.18,
        0.12 + Math.cos(ang + 0.32) * 2.52,
      );
      details.add(chunk);
    }
  }

  // 4 Iconic Las Noches Rooftop Perimeter Monolith Towers (NW, NE, SW intact; SE battle-sheared!)
  const pillarSpecs: Array<[number, number, number, boolean]> = [
    [-5.85, -3.75, 7.15, false],
    [5.85, -3.75, 7.55, false],
    [-5.85, 3.75, 6.75, false],
    [5.85, 3.75, 3.35, true],
  ];
  pillarSpecs.forEach(([px, pz, ph, shattered], idx) => {
    // Stepped double plinth with obsidian collar
    const plinth = makeInkedMesh(
      new THREE.BoxGeometry(2.35, 0.72, 2.35),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    plinth.position.set(px, 0.48 + 0.36, pz);
    structure.add(plinth);

    const plinthCollar = makeInkedMesh(
      new THREE.BoxGeometry(2.02, 0.34, 2.02),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    plinthCollar.position.set(px, 1.32, pz);
    structure.add(plinthCollar);

    const shaft = makeInkedMesh(
      new THREE.BoxGeometry(1.56, ph, 1.56),
      palette.huecoAlabaster,
      palette,
      { name: `RooftopArena_Pillar_${idx + 1}` },
    );
    shaft.position.set(px, 1.44 + ph * 0.5, pz);
    structure.add(shaft);

    // 4 vertical architectural corner pilasters framing each Las Noches tower
    for (const cx of [-0.72, 0.72]) {
      for (const cz of [-0.72, 0.72]) {
        const pilaster = makeInkedMesh(
          new THREE.BoxGeometry(0.28, ph - 0.1, 0.28),
          palette.huecoAlabasterShade,
          palette,
          { subtleEdges: true },
        );
        pilaster.position.set(px + cx, 1.44 + ph * 0.5, pz + cz);
        structure.add(pilaster);
      }
    }

    // Recessed obsidian slit + glowing violet Reishi energy core on all 4 faces
    const slitH = Math.min(ph * 0.58, 3.2);
    const slitX = makeInkedMesh(
      new THREE.BoxGeometry(1.64, slitH, 0.34),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    slitX.position.set(px, 1.44 + ph * 0.52, pz);
    details.add(slitX);

    const slitZ = makeInkedMesh(
      new THREE.BoxGeometry(0.34, slitH, 1.64),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    slitZ.position.set(px, 1.44 + ph * 0.52, pz);
    details.add(slitZ);

    const slitGlowX = makeInkedMesh(
      new THREE.BoxGeometry(1.68, slitH - 0.5, 0.12),
      shattered ? palette.huecoCeroCrimson : palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    slitGlowX.position.set(px, 1.44 + ph * 0.52, pz);
    details.add(slitGlowX);

    const slitGlowZ = makeInkedMesh(
      new THREE.BoxGeometry(0.12, slitH - 0.5, 1.68),
      shattered ? palette.huecoCeroCrimson : palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    slitGlowZ.position.set(px, 1.44 + ph * 0.52, pz);
    details.add(slitGlowZ);

    // Mid-height dark obsidian band wrapping the monolith
    if (!shattered) {
      const midBand = makeInkedMesh(
        new THREE.BoxGeometry(1.78, 0.22, 1.78),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      midBand.position.set(px, 1.44 + ph * 0.26, pz);
      details.add(midBand);

      // Stepped crown cornice + twin cantilevered capital + crystal spire finial
      const capLower = makeInkedMesh(
        new THREE.BoxGeometry(1.94, 0.28, 1.94),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      capLower.position.set(px, 1.44 + ph + 0.1, pz);
      roof.add(capLower);

      const capUpper = makeInkedMesh(
        new THREE.BoxGeometry(2.14, 0.34, 2.14),
        palette.huecoAlabasterShade,
        palette,
        { name: `RooftopArena_Cap_${idx + 1}` },
      );
      capUpper.position.set(px, 1.44 + ph + 0.38, pz);
      roof.add(capUpper);

      const finialBase = makeInkedMesh(
        new THREE.CylinderGeometry(0.46, 0.62, 0.28, 4),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      finialBase.rotation.y = Math.PI / 4;
      finialBase.position.set(px, 1.44 + ph + 0.68, pz);
      roof.add(finialBase);

      const spire = makeInkedMesh(
        new THREE.ConeGeometry(0.38, 0.96, 4),
        palette.huecoDomeViolet,
        palette,
        { subtleEdges: true },
      );
      spire.rotation.y = Math.PI / 4;
      spire.position.set(px, 1.44 + ph + 1.24, pz);
      roof.add(spire);
    } else {
      // Diagonally sheared Cero-severed crown with scorched obsidian interior + fractured shards!
      const scorchedCore = makeInkedMesh(
        new THREE.CylinderGeometry(0.62, 0.85, 0.62, 6),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      scorchedCore.position.set(px, 1.44 + ph + 0.22, pz);
      scorchedCore.rotation.set(0.18, 0.4, -0.28);
      roof.add(scorchedCore);

      for (const [jx, jz, jh] of [
        [-0.45, -0.35, 1.05],
        [0.42, -0.28, 0.68],
        [-0.25, 0.46, 0.82],
      ]) {
        const jag = makeInkedMesh(
          new THREE.ConeGeometry(0.36, jh, 4),
          palette.huecoAlabasterShade,
          palette,
          { subtleEdges: true },
        );
        jag.position.set(px + jx, 1.44 + ph + jh * 0.38, pz + jz);
        roof.add(jag);
      }

      // Fallen sheared tower drum resting dramatically on the arena floor with obsidian trim band
      const fallenGroup = new THREE.Group();
      fallenGroup.name = 'RooftopArena_Fallen_Pillar';
      fallenGroup.position.set(3.38, arenaY + 0.66, 2.58);
      fallenGroup.rotation.y = 0.52;

      const fallenDrum = makeInkedMesh(
        new THREE.BoxGeometry(1.42, 1.42, 2.75),
        palette.huecoAlabaster,
        palette,
      );
      fallenGroup.add(fallenDrum);

      const fallenBand = makeInkedMesh(
        new THREE.BoxGeometry(1.54, 1.54, 0.26),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      fallenBand.position.z = 0.52;
      fallenGroup.add(fallenBand);

      const fallenCap = makeInkedMesh(
        new THREE.BoxGeometry(1.76, 1.76, 0.36),
        palette.huecoAlabasterShade,
        palette,
        { subtleEdges: true },
      );
      fallenCap.position.z = -1.28;
      fallenGroup.add(fallenCap);

      details.add(fallenGroup);
    }
  });

  // Crenellated perimeter parapet battlements & corner bollards along north & south edges
  for (const sz of [-4.72, 4.72]) {
    const parapet = makeInkedMesh(
      new THREE.BoxGeometry(9.1, 0.62, 0.52),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    parapet.position.set(0, 0.48 + 0.31, sz);
    structure.add(parapet);

    const coping = makeInkedMesh(
      new THREE.BoxGeometry(9.26, 0.14, 0.62),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    coping.position.set(0, 1.15, sz);
    structure.add(coping);

    for (const mx of [-3.4, -1.15, 1.15, 3.4]) {
      const merlon = makeInkedMesh(
        new THREE.BoxGeometry(1.15, 0.34, 0.54),
        palette.huecoAlabaster,
        palette,
        { subtleEdges: true },
      );
      merlon.position.set(mx, 1.38, sz);
      details.add(merlon);
    }
  }

  return piece;
}

/**
 * 2. TRES CIFRAS PRIVARON ESPADA NEST (3x2 cells = 12m x 8m, H ~8.4m)
 * Underground Privaron Espada sector bunker gate (Tres Cifras / 103–107):
 * battered Kubo brutalist alabaster bastions with recessed pilasters & sloped desert buttresses,
 * vaulted obsidian tunnel with interior framing ribs, crowned Tres Cifras 3-bar crimson emblem
 * plaque, mechanical animated sliding blast doors on an overhead track, command cupola roof,
 * and clawed obsidian sentinel braziers.
 */
function buildTresCifrasNest(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmOpenWorldPiece('tresCifrasNest');
  const { foundation, structure, details, roof } = piece.layers;

  const basePad = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.32, 7.4),
    palette.huecoSand,
    palette,
    { name: 'TresCifras_Desert_Base' },
  );
  basePad.position.y = 0.16;
  foundation.add(basePad);

  // Stepped entry court floor + approach threshold stairs
  const court = makeInkedMesh(
    new THREE.BoxGeometry(10.0, 0.24, 5.9),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  court.position.set(0, 0.4, 0.12);
  foundation.add(court);
  const floorY = 0.52;

  for (let s = 0; s < 2; s++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(4.8 - s * 0.24, 0.12 * (s + 1), 0.42),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, 0.32 + 0.06 * (s + 1), 3.18 - s * 0.32);
    foundation.add(step);
  }

  // Heavy battered flanking subterranean bunker bastions with shadow channels & sloped buttresses
  for (const sign of [-1, 1] as const) {
    // Tapered bunker plinth skirt
    const skirt = createMansardRoof(palette, {
      botW: 3.65,
      botD: 4.15,
      topW: 3.25,
      topD: 3.7,
      height: 0.72,
      material: palette.huecoAlabasterShade,
      name: sign < 0 ? 'TresCifras_Skirt_W' : 'TresCifras_Skirt_E',
    });
    skirt.position.set(sign * 3.75, floorY, -1.02);
    structure.add(skirt);

    const bastion = makeInkedMesh(
      new THREE.BoxGeometry(3.22, 5.0, 3.62),
      palette.huecoAlabaster,
      palette,
      { name: sign < 0 ? 'TresCifras_Bastion_West' : 'TresCifras_Bastion_East' },
    );
    bastion.position.set(sign * 3.75, floorY + 0.72 + 2.5, -1.02);
    structure.add(bastion);

    // Architectural vertical shadow-channel ribs & horizontal obsidian frieze on each bastion
    for (const rx of [-0.95, 0.95]) {
      const rib = makeInkedMesh(
        new THREE.BoxGeometry(0.32, 4.92, 3.76),
        palette.huecoAlabasterShade,
        palette,
        { subtleEdges: true },
      );
      rib.position.set(sign * 3.75 + rx, floorY + 3.2, -1.02);
      structure.add(rib);
    }

    const frieze = makeInkedMesh(
      new THREE.BoxGeometry(3.38, 0.28, 3.82),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    frieze.position.set(sign * 3.75, floorY + 4.45, -1.02);
    details.add(frieze);

    // Recessed glowing vertical Arrancar energy slit on front bastion face
    const slitBg = makeInkedMesh(
      new THREE.BoxGeometry(0.42, 2.35, 0.14),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    slitBg.position.set(sign * 3.75, floorY + 2.65, 0.8);
    details.add(slitBg);

    const slitCore = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.95, 0.18),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    slitCore.position.set(sign * 3.75, floorY + 2.65, 0.81);
    details.add(slitCore);

    // Sloped trapezoidal desert buttress fin bracing the front approach
    const buttress = createMansardRoof(palette, {
      botW: 1.28,
      botD: 2.25,
      topW: 0.86,
      topD: 1.15,
      height: 3.95,
      material: palette.huecoAlabasterShade,
      name: sign < 0 ? 'TresCifras_Buttress_W' : 'TresCifras_Buttress_E',
    });
    buttress.position.set(sign * 4.58, floorY, 1.15);
    structure.add(buttress);

    const buttressCap = makeInkedMesh(
      new THREE.BoxGeometry(0.96, 0.22, 1.28),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    buttressCap.position.set(sign * 4.58, floorY + 4.02, 1.15);
    details.add(buttressCap);

    // Glowing sunken turquoise exhaust vent shafts on each bastion roof
    const ventFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.62, 0.56, 1.62),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    ventFrame.position.set(sign * 3.75, floorY + 6.26, -1.02);
    roof.add(ventFrame);

    const ventGlow = makeInkedMesh(
      new THREE.BoxGeometry(1.12, 0.62, 1.12),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    ventGlow.position.set(sign * 3.75, floorY + 6.28, -1.02);
    roof.add(ventGlow);
  }

  // Deep central vault lintel, stepped obsidian portal frame, and ribbed interior corridor
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 1.65, 3.48),
    palette.huecoAlabaster,
    palette,
    { name: 'TresCifras_Vault_Lintel' },
  );
  lintel.position.set(0, floorY + 4.95, -1.02);
  structure.add(lintel);

  // Heavy stepped obsidian portal architrave jambs + overhead blast-door slide rail
  for (const sign of [-1, 1] as const) {
    const jamb = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 4.25, 0.72),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    jamb.position.set(sign * 2.18, floorY + 2.125, 0.52);
    structure.add(jamb);
  }
  const slideRail = makeInkedMesh(
    new THREE.BoxGeometry(4.85, 0.28, 0.58),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  slideRail.position.set(0, floorY + 4.18, 0.52);
  structure.add(slideRail);

  // Interior dark tunnel vault ribs (clearly visible when blast doors slide open!)
  for (const tz of [-0.55, -1.55]) {
    const innerRibL = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 4.1, 0.34),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    innerRibL.position.set(-1.98, floorY + 2.05, tz);
    structure.add(innerRibL);

    const innerRibR = innerRibL.clone();
    innerRibR.position.x = 1.98;
    structure.add(innerRibR);
  }

  const tunnelBack = makeInkedMesh(
    new THREE.BoxGeometry(4.48, 4.25, 0.55),
    palette.huecoObsidian,
    palette,
    { name: 'TresCifras_Tunnel_Void' },
  );
  tunnelBack.position.set(0, floorY + 2.125, -2.42);
  structure.add(tunnelBack);

  // Inner tunnel crimson guide stripe along rear doorway silhouette
  const rearPortalGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.95, 2.85, 0.14),
    palette.huecoGarganta,
    palette,
    { noEdges: true },
  );
  rearPortalGlow.position.set(0, floorY + 1.55, -2.1);
  details.add(rearPortalGlow);

  // Monumental beveled obsidian Tres Cifras 3-bar emblem plaque crowning the gate lintel
  const plaqueBevel = makeInkedMesh(
    new THREE.BoxGeometry(3.88, 1.38, 0.24),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  plaqueBevel.position.set(0, floorY + 5.06, 0.68);
  details.add(plaqueBevel);

  const plaque = makeInkedMesh(
    new THREE.BoxGeometry(3.52, 1.12, 0.34),
    palette.huecoObsidian,
    palette,
    { name: 'TresCifras_Crest_Plaque' },
  );
  plaque.position.set(0, floorY + 5.06, 0.76);
  details.add(plaque);

  for (const bx of [-0.96, 0, 0.96]) {
    const digitBar = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 0.76, 0.42),
      palette.huecoCeroCrimson,
      palette,
      { noEdges: true },
    );
    digitBar.position.set(bx, floorY + 5.06, 0.79);
    details.add(digitBar);
  }

  // Stepped bunker parapet roof + tapered Arrancar command cupola with louver fins
  const crownCap = makeInkedMesh(
    new THREE.BoxGeometry(11.05, 0.46, 3.92),
    palette.huecoAlabasterShade,
    palette,
    { name: 'TresCifras_Parapet_Crown' },
  );
  crownCap.position.set(0, floorY + 5.88, -1.02);
  roof.add(crownCap);

  const crownTrim = makeInkedMesh(
    new THREE.BoxGeometry(11.2, 0.16, 4.04),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  crownTrim.position.set(0, floorY + 5.66, -1.02);
  roof.add(crownTrim);

  const cupola = createMansardRoof(palette, {
    botW: 5.1,
    botD: 2.35,
    topW: 4.1,
    topD: 1.65,
    height: 1.25,
    material: palette.huecoAlabaster,
    name: 'TresCifras_Command_Cupola',
  });
  cupola.position.set(0, floorY + 6.1, -1.02);
  roof.add(cupola);

  const cupolaCrest = makeInkedMesh(
    new THREE.BoxGeometry(4.25, 0.24, 1.78),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  cupolaCrest.position.set(0, floorY + 7.42, -1.02);
  roof.add(cupolaCrest);

  for (const lx of [-1.4, -0.46, 0.46, 1.4]) {
    const louver = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.78, 0.24),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    louver.position.set(lx, floorY + 6.72, 0.02);
    roof.add(louver);
  }

  // Animated twin sliding heavy Tres Cifras obsidian-and-alabaster armored blast doors!
  for (const sign of [-1, 1] as const) {
    const leafW = 2.02;
    const leafH = 4.05;
    const closedX = sign * 1.02;
    const doorGroup = new THREE.Group();
    doorGroup.name = sign < 0 ? 'TresCifras_Door_Left' : 'TresCifras_Door_Right';
    doorGroup.position.set(closedX, floorY + leafH * 0.5, 0.28);

    const doorPanel = makeInkedMesh(
      new THREE.BoxGeometry(leafW, leafH, 0.24),
      palette.huecoObsidian,
      palette,
      { name: 'TresCifras_Blast_Leaf' },
    );
    doorGroup.add(doorPanel);

    // Armored alabaster inset panels & locking seam bar
    for (const ry of [1.18, -0.05, -1.28]) {
      const armorBar = makeInkedMesh(
        new THREE.BoxGeometry(leafW - 0.34, 0.24, 0.3),
        palette.huecoAlabaster,
        palette,
        { subtleEdges: true },
      );
      armorBar.position.y = ry;
      doorGroup.add(armorBar);
    }

    const seamLock = makeInkedMesh(
      new THREE.BoxGeometry(0.16, leafH - 0.36, 0.32),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    seamLock.position.x = -sign * (leafW * 0.5 - 0.14);
    doorGroup.add(seamLock);

    const statusGlow = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.58, 0.34),
      palette.huecoCeroCrimson,
      palette,
      { noEdges: true },
    );
    statusGlow.position.set(-sign * 0.52, 0.55, 0);
    doorGroup.add(statusGlow);

    details.add(doorGroup);
    piece.animatedShoji.push({
      mesh: doorGroup,
      closedX,
      openOffsetX: sign * 1.48,
    });
  }

  // Twin clawed sentinel obsidian braziers flanking the descent stairs
  for (const bx of [-3.05, 3.05]) {
    const plinth = makeInkedMesh(
      new THREE.CylinderGeometry(0.46, 0.56, 0.32, 6),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    plinth.position.set(bx, floorY + 0.16, 2.38);
    details.add(plinth);

    const stand = makeInkedMesh(
      new THREE.CylinderGeometry(0.3, 0.42, 1.05, 6),
      palette.huecoObsidian,
      palette,
    );
    stand.position.set(bx, floorY + 0.82, 2.38);
    details.add(stand);

    // 3 alabaster claw prongs cradling the glowing crimson crystal
    for (let c = 0; c < 3; c++) {
      const ang = (c / 3) * Math.PI * 2 + 0.4;
      const prong = makeInkedMesh(
        new THREE.BoxGeometry(0.1, 0.46, 0.1),
        palette.huecoAlabaster,
        palette,
        { subtleEdges: true },
      );
      prong.position.set(bx + Math.cos(ang) * 0.24, floorY + 1.48, 2.38 + Math.sin(ang) * 0.24);
      prong.rotation.z = -Math.cos(ang) * 0.22;
      prong.rotation.x = Math.sin(ang) * 0.22;
      details.add(prong);
    }

    const gem = makeInkedMesh(
      new THREE.OctahedronGeometry(0.28, 0),
      palette.huecoCeroCrimson,
      palette,
      { subtleEdges: true },
    );
    gem.position.set(bx, floorY + 1.6, 2.38);
    details.add(gem);
  }

  return piece;
}

/**
 * 3. HUECO MUNDO WHITE SAND DUNE (2x2 cells = 8m x 8m, H ~3.8m)
 * Sculpted wind-carved crescent Barchan desert dune mesh (zero stacked drum cylinders!) with
 * 4 gracefully curved Hollow Leviathan rib-bones arching out of the ridge, a weathered Hollow
 * mask fragment half-buried in the drift, and multi-shard desert quartz clusters.
 */
function buildHuecoSandDuneRidge(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmOpenWorldPiece('huecoSandDuneRidge');
  const { foundation, structure, details } = piece.layers;

  const baseApron = makeInkedMesh(
    new THREE.BoxGeometry(7.7, 0.22, 7.7),
    palette.huecoSand,
    palette,
    { name: 'HuecoDune_Sand_Apron', subtleEdges: true },
  );
  baseApron.position.y = 0.11;
  foundation.add(baseApron);

  // Sculpted multi-tiered wind-carved Barchan crescent sand dune with clear cel-shaded depth
  // against the white Hueco Mundo floor (shaded alabaster leeward slip-face + pale quartz windward crest)
  const duneMesh = makeInkedMesh(
    createSculptedSandDuneGeometry(7.48, 7.38, 2.75),
    palette.huecoAlabasterShade,
    palette,
    { name: 'HuecoDune_Crescent_Ridge', edgeAngle: 34, subtleEdges: true },
  );
  duneMesh.position.y = 0.2;
  structure.add(duneMesh);

  // Sunlit windward crescent crest cap grounded cleanly at y = 0.20 inside the main dune volume
  const crestCap = makeInkedMesh(
    createSculptedSandDuneGeometry(5.2, 4.2, 2.78),
    palette.huecoSand,
    palette,
    { name: 'HuecoDune_Sunlit_Crest', noEdges: true },
  );
  crestCap.position.set(-0.22, 0.2, -0.45);
  structure.add(crestCap);

  // Crisp manga-ink crest ridge silhouette line sweeping along the dune apex
  const crestPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const nx = (t - 0.5) * 1.65;
    const x = nx * 3.74;
    const nz = -0.32 + 0.46 * nx * nx + 0.06 * Math.sin(nx * 2.2);
    const z = nz * 3.69;
    const edgeDist = Math.hypot(nx * 0.98, nz * 0.98);
    const mask = THREE.MathUtils.clamp(1.0 - Math.pow(edgeDist, 2.4), 0, 1);
    const along = Math.exp(-Math.pow((nx + 0.05) * 0.84, 2));
    const y = 0.26 + along * 2.75 * mask;
    crestPoints.push(new THREE.Vector3(x, y, z));
  }
  const crestLineGeo = new THREE.BufferGeometry().setFromPoints(crestPoints);
  const crestLine = new THREE.Line(crestLineGeo, palette.inkLine);
  crestLine.name = 'HuecoDune_Crest_InkLine';
  details.add(crestLine);

  // 4 Solid, gracefully arching bleached Hollow Leviathan rib-bones using Three.js TubeGeometry!
  for (let i = 0; i < 4; i++) {
    const ox = 0.48 + i * 0.56;
    const oz = -1.02 + i * 0.44;
    const archH = 2.75 - i * 0.24;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ox - 0.15, 0.28, oz),
      new THREE.Vector3(ox + 0.42, 0.9 + archH * 0.42, oz + 0.08),
      new THREE.Vector3(ox + 0.88, 0.88 + archH * 0.82, oz + 0.2),
      new THREE.Vector3(ox + 0.58, 0.68 + archH, oz + 0.34),
    ]);
    const ribTube = makeInkedMesh(
      new THREE.TubeGeometry(ribCurve, 14, 0.14 - i * 0.01, 7, false),
      palette.plaster,
      palette,
      { name: `HuecoDune_BoneRib_${i + 1}`, edgeAngle: 44, subtleEdges: true },
    );
    details.add(ribTube);

    // Tapered ivory bone tip cone capping each rib cleanly
    const tipPos = ribCurve.getPointAt(1);
    const tipTan = ribCurve.getTangentAt(1);
    const tipCap = makeInkedMesh(
      new THREE.ConeGeometry(0.14 - i * 0.01, 0.36, 7),
      palette.plaster,
      palette,
      { noEdges: true },
    );
    tipCap.position.copy(tipPos).addScaledVector(tipTan, 0.14);
    tipCap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tipTan);
    details.add(tipCap);
  }

  // Half-buried weathered Hollow skull-mask shard resting near the leeward base
  const maskGroup = new THREE.Group();
  maskGroup.name = 'HuecoDune_Buried_Mask';
  maskGroup.position.set(-0.55, 0.42, 1.95);
  maskGroup.rotation.set(-0.34, 0.42, 0.22);

  const maskDome = makeInkedMesh(
    new THREE.SphereGeometry(0.54, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
    palette.huecoMask,
    palette,
    { subtleEdges: true },
  );
  maskDome.scale.set(0.88, 1.0, 1.18);
  maskGroup.add(maskDome);

  for (const ex of [-0.18, 0.18]) {
    const eye = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.22),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    eye.position.set(ex, 0.26, 0.34);
    maskGroup.add(eye);
  }
  details.add(maskGroup);

  // Clustered faceted desert quartz outcrops & petrified quartz-thorn shrubs anchoring the dune base
  addQuartzCrystalCluster(details, palette, -2.35, 0.2, -1.65, 1.05, false, 'HuecoDune_Quartz_W');
  addQuartzCrystalCluster(details, palette, 2.45, 0.2, -1.95, 0.85, true, 'HuecoDune_Quartz_E');
  addHuecoPetrifiedShrub(details, palette, {
    x: -1.75,
    y: 0.22,
    z: 1.95,
    scale: 0.92,
    seed: 1021,
    name: 'HuecoDune_Shrub_SW',
  });
  addHuecoPetrifiedShrub(details, palette, {
    x: 2.15,
    y: 0.22,
    z: 1.55,
    scale: 0.78,
    seed: 1039,
    name: 'HuecoDune_Shrub_SE',
  });

  return piece;
}

/**
 * 4. QUARTZ CANYON CLIFF WALL (2x1 cells = 8m x 4m, H ~6.8m)
 * Modular 8m snap-flush Hueco Mundo desert canyon cliff & natural world border:
 * battered stepped alabaster & obsidian rock strata ledges spanning flush x=[-4.0..+4.0],
 * tapered faceted crag buttresses, recessed desert shadow undercut, multi-shard asymmetric
 * quartz spire clusters along the rim, drifted sand ramps, and talus scree boulders.
 */
function buildHuecoQuartzCliffWall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmOpenWorldPiece('huecoQuartzCliffWall');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.32, 3.85),
    palette.huecoSand,
    palette,
    { name: 'HuecoCliff_Base' },
  );
  base.position.y = 0.16;
  foundation.add(base);

  // Full 8m flush canyon cliff core spanning x = [-4.0..+4.0] so adjacent cliffs join seamlessly!
  const lowerStratum = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 2.55, 2.9),
    palette.huecoAlabasterShade,
    palette,
    { name: 'HuecoCliff_Lower_Stratum' },
  );
  lowerStratum.position.set(0, 0.32 + 1.275, -0.34);
  structure.add(lowerStratum);

  // Dark obsidian geological fracture band + projecting sedimentary cornice ledge
  const darkBand = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.62, 2.58),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  darkBand.position.set(0, 3.16, -0.45);
  structure.add(darkBand);

  const overhangLedge = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.34, 2.82),
    palette.huecoAlabaster,
    palette,
    { subtleEdges: true },
  );
  overhangLedge.position.set(0, 3.62, -0.36);
  structure.add(overhangLedge);

  // Upper pale alabaster stepped cliff crest
  const upperStratum = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 1.72, 2.24),
    palette.huecoAlabaster,
    palette,
    { name: 'HuecoCliff_Upper_Stratum' },
  );
  upperStratum.position.set(0, 4.62, -0.58);
  structure.add(upperStratum);

  // Tapered faceted rock crag buttresses breaking up the straight cliff silhouette
  const crags: Array<[number, number, number, number, number]> = [
    [-2.55, 2.05, 1.35, 4.15, 0.64],
    [0.18, 2.35, 1.48, 4.78, 0.56],
    [2.72, 1.92, 1.25, 3.68, 0.68],
  ];
  crags.forEach(([bx, botW, topW, bh, bz], idx) => {
    const crag = createMansardRoof(palette, {
      botW,
      botD: 1.42,
      topW,
      topD: 0.85,
      height: bh,
      material: idx === 1 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      name: `HuecoCliff_Crag_${idx + 1}`,
    });
    crag.position.set(bx, 0.3, bz);
    structure.add(crag);
  });

  // Dynamic asymmetric multi-shard quartz crystal bursts crowning the cliff rim
  addQuartzCrystalCluster(roof, palette, -2.85, 5.42, -0.52, 1.05, false, 'HuecoCliff_Quartz_1');
  addQuartzCrystalCluster(roof, palette, -0.75, 5.42, -0.62, 1.28, true, 'HuecoCliff_Quartz_2');
  addQuartzCrystalCluster(roof, palette, 1.85, 5.42, -0.5, 1.15, true, 'HuecoCliff_Quartz_3');

  // Windblown sand drift ramps & angular talus scree boulders along the cliff toe
  for (const [tx, tz, tr] of [
    [-3.15, 1.38, 0.54],
    [-1.15, 1.48, 0.44],
    [1.45, 1.42, 0.58],
    [3.12, 1.36, 0.42],
  ]) {
    const boulder = makeInkedMesh(
      new THREE.DodecahedronGeometry(tr, 0),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    boulder.scale.set(1.28, 0.66, 0.92);
    boulder.position.set(tx, 0.3 + tr * 0.32, tz);
    details.add(boulder);
  }

  // Petrified desert quartz-thorn shrubs anchored cleanly along the cliff toe
  addHuecoPetrifiedShrub(details, palette, {
    x: -2.18,
    y: 0.32,
    z: 1.35,
    scale: 0.82,
    seed: 1061,
    name: 'HuecoCliff_Shrub_W',
  });
  addHuecoPetrifiedShrub(details, palette, {
    x: 2.38,
    y: 0.32,
    z: 1.28,
    scale: 0.76,
    seed: 1087,
    name: 'HuecoCliff_Shrub_E',
  });

  return piece;
}

/**
 * 5. RUINED DESERT CAUSEWAY (1x1 cell = 4m x 4m, H ~1.2m)
 * Flush-snapping 4m Hueco Mundo weathered alabaster desert road connecting Las Noches,
 * Negal Ruins, and the Forest of Menos: beveled alternating pavers, obsidian expansion joints,
 * recessed cyan Reishi conduit channel with straddling grates, wind-drifted sand patch,
 * and a tiered fluted Arrancar waypoint obelisk.
 */
function buildHuecoDesertCauseway(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmOpenWorldPiece('huecoDesertCauseway');
  const { foundation, structure, details } = piece.layers;

  const sandBase = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.16, 4.0),
    palette.huecoSand,
    palette,
    { name: 'HuecoCauseway_Sand', subtleEdges: true },
  );
  sandBase.position.y = 0.08;
  foundation.add(sandBase);

  // Flush alabaster causeway flagstones running along X (-2.0 to +2.0) with subtle weathered relief
  for (let i = 0; i < 4; i++) {
    const paver = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 0.13, 2.38),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    paver.position.set(-1.5 + i * 1.0, 0.195, 0);
    foundation.add(paver);
  }

  // Sunken obsidian & cyan Reishi desert waypoint channel along centerline + conduit grate bridges
  const channel = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.08, 0.32),
    palette.huecoObsidian,
    palette,
    { noEdges: true },
  );
  channel.position.set(0, 0.25, 0);
  details.add(channel);

  const glowLine = makeInkedMesh(
    new THREE.BoxGeometry(3.92, 0.09, 0.12),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  glowLine.position.set(0, 0.26, 0);
  details.add(glowLine);

  for (const gx of [-1.0, 0, 1.0]) {
    const grate = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.11, 0.38),
      palette.huecoAlabasterShade,
      palette,
      { noEdges: true },
    );
    grate.position.set(gx, 0.27, 0);
    details.add(grate);
  }

  // Stepped weathered curb blocks flanking both edges
  for (const sz of [-1.28, 1.28]) {
    const curb = makeInkedMesh(
      new THREE.BoxGeometry(4.0, 0.24, 0.28),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    curb.position.set(0, 0.22, sz);
    structure.add(curb);

    const curbCap = makeInkedMesh(
      new THREE.BoxGeometry(4.0, 0.08, 0.18),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    curbCap.position.set(0, 0.36, sz);
    structure.add(curbCap);
  }

  // Subtle wind-drifted desert sand tongue lapping onto the southern curb
  const drift = makeInkedMesh(
    new THREE.CylinderGeometry(0.45, 0.72, 0.12, 7),
    palette.huecoSand,
    palette,
    { noEdges: true },
  );
  drift.scale.set(1.4, 1, 0.72);
  drift.position.set(0.85, 0.24, 1.08);
  details.add(drift);

  // Tiered fluted Arrancar waypoint obelisk on the NW roadside shoulder
  const markerPlinth = makeInkedMesh(
    new THREE.BoxGeometry(0.58, 0.22, 0.58),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  markerPlinth.position.set(-1.35, 0.25, -1.42);
  structure.add(markerPlinth);

  const marker = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.25, 0.84, 4),
    palette.huecoAlabaster,
    palette,
    { name: 'HuecoCauseway_Marker' },
  );
  marker.rotation.y = Math.PI / 4;
  marker.position.set(-1.35, 0.76, -1.42);
  structure.add(marker);

  const markerCollar = makeInkedMesh(
    new THREE.BoxGeometry(0.38, 0.1, 0.38),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  markerCollar.position.set(-1.35, 1.18, -1.42);
  details.add(markerCollar);

  const markerCrystal = makeInkedMesh(
    new THREE.OctahedronGeometry(0.18, 0),
    palette.huecoReishiCyan,
    palette,
    { subtleEdges: true },
  );
  markerCrystal.position.set(-1.35, 1.38, -1.42);
  details.add(markerCrystal);

  return piece;
}

/**
 * 6. SHATTERED MONOLITH RUBBLE & CRATER (1x1 cell = 4m x 4m, H ~2.8m)
 * Open-world Hueco Mundo battle debris & ruined desert scatter: multi-ring scorched obsidian
 * blast crater with glowing fissures, fluted octagonal broken Las Noches column stump on a stepped
 * plinth with jagged fractured top, tilted architrave lintel with obsidian band trim, half-buried
 * Hollow mask shard, and clustered Reishi crystal splinters.
 */
function buildHuecoRubbleCluster(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmOpenWorldPiece('huecoRubbleCluster');
  const { foundation, structure, details } = piece.layers;

  const pad = makeInkedMesh(
    new THREE.CylinderGeometry(1.78, 1.94, 0.2, 10),
    palette.huecoSand,
    palette,
    { name: 'HuecoRubble_Sand_Pad', subtleEdges: true },
  );
  pad.position.y = 0.1;
  foundation.add(pad);

  const craterLip = makeInkedMesh(
    new THREE.CylinderGeometry(1.18, 1.46, 0.14, 10),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  craterLip.position.set(0.22, 0.22, 0.16);
  foundation.add(craterLip);

  const crater = makeInkedMesh(
    new THREE.CylinderGeometry(0.95, 1.16, 0.17, 10),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  crater.position.set(0.22, 0.25, 0.16);
  foundation.add(crater);

  // Fluted broken Las Noches pillar stump on a stepped plinth with jagged sheared crown
  const stumpPlinth = makeInkedMesh(
    new THREE.BoxGeometry(1.26, 0.34, 1.26),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  stumpPlinth.position.set(-0.78, 0.34, -0.58);
  structure.add(stumpPlinth);

  const stump = makeInkedMesh(
    new THREE.CylinderGeometry(0.46, 0.54, 1.56, 8),
    palette.huecoAlabaster,
    palette,
    { name: 'HuecoRubble_Broken_Column' },
  );
  stump.position.set(-0.78, 0.5 + 0.78, -0.58);
  structure.add(stump);

  const stumpBand = makeInkedMesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.18, 8),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  stumpBand.position.set(-0.78, 1.12, -0.58);
  details.add(stumpBand);

  const stumpJag = makeInkedMesh(
    new THREE.ConeGeometry(0.42, 0.62, 5),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  stumpJag.position.set(-0.74, 2.26, -0.56);
  stumpJag.rotation.set(0.18, 0.4, -0.25);
  structure.add(stumpJag);

  // Tilted fallen alabaster architrave lintel with dark trim resting across the crater rim
  const slabGroup = new THREE.Group();
  slabGroup.name = 'HuecoRubble_Fallen_Slab';
  slabGroup.position.set(0.56, 0.58, 0.44);
  slabGroup.rotation.set(0.18, 0.48, -0.26);

  const slab = makeInkedMesh(
    new THREE.BoxGeometry(1.68, 0.48, 0.86),
    palette.huecoAlabaster,
    palette,
  );
  slabGroup.add(slab);

  const slabTrim = makeInkedMesh(
    new THREE.BoxGeometry(1.74, 0.14, 0.92),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  slabTrim.position.y = 0.08;
  slabGroup.add(slabTrim);
  structure.add(slabGroup);

  // Secondary scattered masonry rubble chunks
  for (const [rx, rz, rr] of [
    [-0.92, 0.78, 0.34],
    [0.85, -0.82, 0.28],
  ]) {
    const chunk = makeInkedMesh(
      new THREE.DodecahedronGeometry(rr, 0),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    chunk.scale.set(1.2, 0.68, 0.95);
    chunk.position.set(rx, 0.22 + rr * 0.32, rz);
    details.add(chunk);
  }

  // Glowing cyan/crimson crystal blast shards jutting out of the scorched crater
  for (const [sx, sz, sh, isRed] of [
    [0.14, -0.14, 1.52, false],
    [0.64, -0.52, 1.12, true],
    [-0.22, 0.72, 0.96, false],
    [0.48, 0.05, 0.84, true],
  ] as Array<[number, number, number, boolean]>) {
    const shard = makeInkedMesh(
      new THREE.ConeGeometry(0.19, sh, 5),
      isRed ? palette.huecoCeroCrimson : palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    shard.position.set(sx, 0.24 + sh * 0.46, sz);
    shard.rotation.z = sx * 0.26;
    shard.rotation.x = sz * 0.18;
    details.add(shard);
  }

  return piece;
}

export function buildHuecoMundoOpenWorldPiece(
  pieceId: HuecoMundoOpenWorldPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'lasNochesDomeRooftop':
      return buildLasNochesDomeRooftop(palette);
    case 'tresCifrasNest':
      return buildTresCifrasNest(palette);
    case 'huecoSandDuneRidge':
      return buildHuecoSandDuneRidge(palette);
    case 'huecoQuartzCliffWall':
      return buildHuecoQuartzCliffWall(palette);
    case 'huecoDesertCauseway':
      return buildHuecoDesertCauseway(palette);
    case 'huecoRubbleCluster':
      return buildHuecoRubbleCluster(palette);
  }
}
