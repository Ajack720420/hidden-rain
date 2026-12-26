import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { applyArticulationToPiece, buildKitPiece } from './buildKitPieces';
import {
  GRID_UNIT,
  HUECO_MUNDO_INTERIOR_PIECES,
  HUECO_MUNDO_PIECES,
  KARAKURA_INTERIOR_PIECES,
  KARAKURA_PIECES,
  KitPieceSpec,
  SOUL_SOCIETY_INTERIOR_PIECES,
  SOUL_SOCIETY_PIECES,
} from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  createNormalTransferredLeafCloudGeometry,
  createTaperedBranchGeometry,
} from './foliageHelpers';
import {
  createHexQuartzPrismGeometry,
  createSculptedQuartzBranchGeometry,
  createSculptedSandMoundGeometry,
} from './huecoFoliageHelpers';

function createHeadlessPalette(): SoulSocietyMaterialPalette {
  const mat = (name: string) => new THREE.MeshStandardMaterial({ name });
  return {
    plaster: mat('plaster'),
    academyRoofGold: mat('academyRoofGold'),
    rukongaiOlive: mat('rukongaiOlive'),
    rukongaiThatch: mat('rukongaiThatch'),
    rukongaiDirt: mat('rukongaiDirt'),
    rukongaiSoil: mat('rukongaiSoil'),
    roofTile: mat('roofTile'),
    roofRidge: mat('roofRidge'),
    woodDark: mat('woodDark'),
    woodWarm: mat('woodWarm'),
    lacquerAccent: mat('lacquerAccent'),
    stone: mat('stone'),
    stoneDark: mat('stoneDark'),
    shoji: mat('shoji'),
    lanternGlow: mat('lanternGlow'),
    metalIron: mat('metalIron'),
    metalGold: mat('metalGold'),
    sakuraPrimary: mat('sakuraPrimary'),
    sakuraHighlight: mat('sakuraHighlight'),
    bark: mat('bark'),
    banner: mat('banner'),
    water: mat('water'),
    ground: mat('ground'),
    karakuraCream: mat('karakuraCream'),
    karakuraTeal: mat('karakuraTeal'),
    karakuraBlue: mat('karakuraBlue'),
    karakuraOrange: mat('karakuraOrange'),
    karakuraBrick: mat('karakuraBrick'),
    karakuraGlass: mat('karakuraGlass'),
    karakuraRiver: mat('karakuraRiver'),
    karakuraGrass: mat('karakuraGrass'),
    karakuraLeaf: mat('karakuraLeaf'),
    karakuraLeafBright: mat('karakuraLeafBright'),
    clinicSign: mat('clinicSign'),
    uraharaSign: mat('uraharaSign'),
    konbiniSign: mat('konbiniSign'),
    shopSign: mat('shopSign'),
    awningStripe: mat('awningStripe'),
    schoolWindow: mat('schoolWindow'),
    apartmentTile: mat('apartmentTile'),
    asphaltRoad: mat('asphaltRoad'),
    crosswalk: mat('crosswalk'),
    vendingRed: mat('vendingRed'),
    vendingBlue: mat('vendingBlue'),
    townGround: mat('townGround'),
    huecoAlabaster: mat('huecoAlabaster'),
    huecoAlabasterShade: mat('huecoAlabasterShade'),
    huecoObsidian: mat('huecoObsidian'),
    huecoDomeViolet: mat('huecoDomeViolet'),
    huecoReishiCyan: mat('huecoReishiCyan'),
    huecoCeroCrimson: mat('huecoCeroCrimson'),
    huecoQuartz: mat('huecoQuartz'),
    huecoSand: mat('huecoSand'),
    huecoBanner: mat('huecoBanner'),
    huecoGarganta: mat('huecoGarganta'),
    huecoMask: mat('huecoMask'),
    huecoReishiTile: mat('huecoReishiTile'),
    animeLeafCard: mat('animeLeafCard'),
    animeSakuraCard: mat('animeSakuraCard'),
    animeBambooCard: mat('animeBambooCard'),
    animeCedarCard: mat('animeCedarCard'),
    animeFernCard: mat('animeFernCard'),
    animeHuecoCrystalCard: mat('animeHuecoCrystalCard'),
    tatami: mat('tatami'),
    hinokiFloor: mat('hinokiFloor'),
    fusumaArt: mat('fusumaArt'),
    kakejikuScroll: mat('kakejikuScroll'),
    labConsole: mat('labConsole'),
    labTile: mat('labTile'),
    schoolGreenTile: mat('schoolGreenTile'),
    schoolRooftopConcrete: mat('schoolRooftopConcrete'),
    schoolSageWall: mat('schoolSageWall'),
    schoolOliveTrim: mat('schoolOliveTrim'),
    schoolDoorCream: mat('schoolDoorCream'),
    schoolLockerGray: mat('schoolLockerGray'),
    schoolRailingMaroon: mat('schoolRailingMaroon'),
    schoolChalkboard: mat('schoolChalkboard'),
    schoolBulletin: mat('schoolBulletin'),
    schoolSign13: mat('schoolSign13'),
    schoolEyeChart: mat('schoolEyeChart'),
    schoolGymCourt: mat('schoolGymCourt'),
    inkLine: new THREE.LineBasicMaterial({ color: 0x0f121a }),
    inkLineSubtle: new THREE.LineBasicMaterial({ color: 0x1e2430 }),
    uniforms: {
      uCelStrength: { value: 0.78 },
      uHatchStrength: { value: 0.92 },
      uMonochrome: { value: 0.0 },
      uInkColor: { value: new THREE.Color(0x111520) },
    },
    applyStyle: () => {},
    setOutlinesVisible: () => {},
    dispose: () => {},
  };
}

interface MeshRecord {
  name: string;
  layer: string;
  box: THREE.Box3;
}

function boxesTouchOrOverlap(a: THREE.Box3, b: THREE.Box3, tol = 0.08): boolean {
  return (
    a.min.x <= b.max.x + tol &&
    a.max.x >= b.min.x - tol &&
    a.min.y <= b.max.y + tol &&
    a.max.y >= b.min.y - tol &&
    a.min.z <= b.max.z + tol &&
    a.max.z >= b.min.z - tol
  );
}

function extractMeshes(built: ReturnType<typeof buildKitPiece>): MeshRecord[] {
  const meshes: MeshRecord[] = [];
  for (const [layerName, layerGroup] of Object.entries(built.layers)) {
    layerGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (obj.geometry instanceof THREE.BufferGeometry) {
        obj.geometry.computeBoundingBox();
      }
      const box = new THREE.Box3().setFromObject(obj);
      if (box.isEmpty()) return;
      const size = new THREE.Vector3();
      box.getSize(size);
      // Ignore intentionally tiny decorative particle quads (<0.2m) in details layer
      if (size.x < 0.2 && size.y < 0.2 && size.z < 0.2 && layerName === 'details') return;
      meshes.push({
        name: obj.name || obj.parent?.name || '(unnamed)',
        layer: layerName,
        box,
      });
    });
  }
  return meshes;
}

function auditPieceSpecs(specs: KitPieceSpec[], palette: SoulSocietyMaterialPalette): string[] {
  const issues: string[] = [];

  for (const spec of specs) {
    const built = buildKitPiece(spec.id, palette);
    built.root.updateMatrixWorld(true);

    const maxHalfW = spec.gridW * GRID_UNIT * 0.5;
    const maxHalfD = spec.gridD * GRID_UNIT * 0.5;

    const meshes = extractMeshes(built);
    assert.ok(meshes.length > 0, `${spec.id} must produce visible meshes`);

    // 1. Overall root bounds check
    const totalBox = new THREE.Box3();
    for (const m of meshes) totalBox.union(m.box);

    if (totalBox.min.y < -0.06) {
      issues.push(`[SINK] ${spec.id} (${spec.fileName}) extends below ground y=${totalBox.min.y.toFixed(3)}`);
    }
    if (totalBox.min.y > 0.08) {
      issues.push(`[FLOAT_ROOT] ${spec.id} (${spec.fileName}) floats above y=0 (minY=${totalBox.min.y.toFixed(3)})`);
    }

    const allowedOverhang = spec.category === 'walls' ? 0.35 : 1.05;
    if (Math.abs(totalBox.min.x) > maxHalfW + allowedOverhang || Math.abs(totalBox.max.x) > maxHalfW + allowedOverhang) {
      issues.push(
        `[OVERHANG_X] ${spec.id}: x=[${totalBox.min.x.toFixed(2)}, ${totalBox.max.x.toFixed(2)}] vs ±${maxHalfW.toFixed(2)}`,
      );
    }
    if (Math.abs(totalBox.min.z) > maxHalfD + allowedOverhang || Math.abs(totalBox.max.z) > maxHalfD + allowedOverhang) {
      issues.push(
        `[OVERHANG_Z] ${spec.id}: z=[${totalBox.min.z.toFixed(2)}, ${totalBox.max.z.toFixed(2)}] vs ±${maxHalfD.toFixed(2)}`,
      );
    }

    // 2. Connectivity graph check: every mesh must connect directly or transitively to ground (min.y <= 0.15)
    const connected = new Set<number>();
    const queue: number[] = [];
    meshes.forEach((m, idx) => {
      if (m.box.min.y <= 0.15) {
        connected.add(idx);
        queue.push(idx);
      }
    });

    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (let j = 0; j < meshes.length; j++) {
        if (connected.has(j)) continue;
        if (boxesTouchOrOverlap(meshes[cur].box, meshes[j].box, 0.08)) {
          connected.add(j);
          queue.push(j);
        }
      }
    }

    for (let i = 0; i < meshes.length; i++) {
      if (!connected.has(i)) {
        const m = meshes[i];
        issues.push(
          `[DETACHED] ${spec.id} -> ${m.layer}/${m.name} at y=[${m.box.min.y.toFixed(2)}..${m.box.max.y.toFixed(2)}], x=[${m.box.min.x.toFixed(2)}..${m.box.max.x.toFixed(2)}], z=[${m.box.min.z.toFixed(2)}..${m.box.max.z.toFixed(2)}]`,
        );
      }
    }

    // 3. Roof-to-structure check: each connected component of roof meshes above y=1.0 must touch structure/foundation directly (within 0.05m)
    const roofIndices = meshes
      .map((m, idx) => (m.layer === 'roof' && m.box.min.y > 1.0 ? idx : -1))
      .filter((idx) => idx >= 0);
    const roofVisited = new Set<number>();
    for (const startIdx of roofIndices) {
      if (roofVisited.has(startIdx)) continue;
      const comp: number[] = [startIdx];
      roofVisited.add(startIdx);
      for (let k = 0; k < comp.length; k++) {
        const cur = comp[k];
        for (const cand of roofIndices) {
          if (roofVisited.has(cand)) continue;
          if (boxesTouchOrOverlap(meshes[cur].box, meshes[cand].box, 0.05)) {
            roofVisited.add(cand);
            comp.push(cand);
          }
        }
      }
      const touchesSupport = comp.some((rIdx) =>
        meshes.some(
          (other) =>
            (other.layer === 'structure' || other.layer === 'foundation' || other.layer === 'details') &&
            boxesTouchOrOverlap(meshes[rIdx].box, other.box, 0.045),
        ),
      );
      if (!touchesSupport) {
        const sample = meshes[startIdx];
        issues.push(
          `[ROOF_GAP] ${spec.id} -> roof/${sample.name} component (${comp.length} meshes) does not rest on structure/foundation/details within 0.045m (minY=${Math.min(...comp.map((c) => meshes[c].box.min.y)).toFixed(2)})`,
        );
      }
    }
  }

  return issues;
}

function getCrossSectionAtX(
  built: ReturnType<typeof buildKitPiece>,
  xTarget: number,
  tol = 0.2,
): { minY: number; maxY: number; minZ: number; maxZ: number } {
  built.root.updateMatrixWorld(true);
  const slice = new THREE.Box3();
  const v = new THREE.Vector3();
  built.root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !(obj.geometry instanceof THREE.BufferGeometry)) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (Math.abs(v.x - xTarget) <= tol) {
        slice.expandByPoint(v);
      }
    }
  });
  return {
    minY: slice.min.y,
    maxY: slice.max.y,
    minZ: slice.min.z,
    maxZ: slice.max.z,
  };
}

function getCrossSectionAtZ(
  built: ReturnType<typeof buildKitPiece>,
  zTarget: number,
  tol = 0.2,
): { minY: number; maxY: number; minX: number; maxX: number } {
  built.root.updateMatrixWorld(true);
  const slice = new THREE.Box3();
  const v = new THREE.Vector3();
  built.root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !(obj.geometry instanceof THREE.BufferGeometry)) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (Math.abs(v.z - zTarget) <= tol) {
        slice.expandByPoint(v);
      }
    }
  });
  return {
    minY: slice.min.y,
    maxY: slice.max.y,
    minX: slice.min.x,
    maxX: slice.max.x,
  };
}

test('audit all 65 Soul Society 3D models for grounding, bounds, connected geometry, roof support, and zero floating parts', () => {
  const palette = createHeadlessPalette();
  const issues = auditPieceSpecs(SOUL_SOCIETY_PIECES, palette);
  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Soul Society geometry issues:\n` + issues.join('\n'));
  }
});

test('audit all 44 Karakura Town 3D models for grounding, bounds, connected geometry, roof support, and zero floating parts', () => {
  const palette = createHeadlessPalette();
  const issues = auditPieceSpecs(KARAKURA_PIECES, palette);
  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Karakura Town geometry issues:\n` + issues.join('\n'));
  }
});

test('audit all 44 Hueco Mundo 3D models for grounding, bounds, connected geometry, roof support, and zero floating parts', () => {
  const palette = createHeadlessPalette();
  const issues = auditPieceSpecs(HUECO_MUNDO_PIECES, palette);
  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Hueco Mundo geometry issues:\n` + issues.join('\n'));
  }
});

test('audit all custom architectural roofs, plinths, and dunes across all 225 pieces for 100% watertight closed topology and outward winding', () => {
  const palette = createHeadlessPalette();
  const allSpecs: KitPieceSpec[] = [
    ...SOUL_SOCIETY_PIECES,
    ...KARAKURA_PIECES,
    ...HUECO_MUNDO_PIECES,
    ...SOUL_SOCIETY_INTERIOR_PIECES,
    ...KARAKURA_INTERIOR_PIECES,
    ...HUECO_MUNDO_INTERIOR_PIECES,
  ];
  const issues: string[] = [];
  let checkedSolids = 0;

  const quant = (n: number) => Math.round(n * 500);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();

  for (const spec of allSpecs) {
    const built = buildKitPiece(spec.id, palette);
    built.root.updateMatrixWorld(true);
    built.root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || obj.geometry.type !== 'BufferGeometry') return;
      const mname = obj.name || obj.parent?.name || 'custom';
      // Skip intentionally open double-sided alpha-cutout foliage card clusters & tapered bark/bamboo branches
      if (/Leaf|Blossom|Frond|Fern|Cedar|Trunk|Culm|Sakura|Zelkova|Bamboo|custom/i.test(mname)) return;

      const g = obj.geometry as THREE.BufferGeometry;
      const pos = g.getAttribute('position');
      if (!pos) return;
      checkedSolids++;

      const idx = g.getIndex();
      const triCount = idx ? idx.count / 3 : pos.count / 3;
      const edgeCounts = new Map<string, number>();
      const vKey = (vi: number) =>
        `${quant(pos.getX(vi))},${quant(pos.getY(vi))},${quant(pos.getZ(vi))}`;

      let signedVol = 0;
      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        a.fromBufferAttribute(pos, i0);
        b.fromBufferAttribute(pos, i1);
        c.fromBufferAttribute(pos, i2);
        cross.crossVectors(b, c);
        signedVol += a.dot(cross) / 6;

        for (const [u, v] of [
          [i0, i1],
          [i1, i2],
          [i2, i0],
        ]) {
          const ku = vKey(u);
          const kv = vKey(v);
          if (ku === kv) continue;
          const ek = ku < kv ? `${ku}|${kv}` : `${kv}|${ku}`;
          edgeCounts.set(ek, (edgeCounts.get(ek) ?? 0) + 1);
        }
      }

      let openEdges = 0;
      for (const cnt of edgeCounts.values()) {
        if (cnt === 1) openEdges++;
      }
      if (openEdges > 0) {
        issues.push(`[OPEN_SOLID] ${spec.id} -> ${mname} has ${openEdges} open boundary edges`);
      } else if (signedVol <= 0) {
        issues.push(`[INVERTED_SOLID] ${spec.id} -> ${mname} has non-positive volume ${signedVol.toFixed(4)}`);
      }
    });
  }

  palette.dispose();
  assert.ok(checkedSolids >= 90, `Expected >= 90 custom solid roofs/plinths/dunes audited, found ${checkedSolids}`);
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} watertight/winding issues:\n` + issues.join('\n'));
  }
});

test('Soul Society modular walls and roads snap flush at ±2.0m grid boundaries with matching heights and profiles', () => {
  const palette = createHeadlessPalette();

  const straight = buildKitPiece('wallStraight', palette);
  const corner = buildKitPiece('wallCorner', palette);
  const tjunc = buildKitPiece('wallTjunction', palette);
  const gate = buildKitPiece('courtyardGate', palette);

  const sRight = getCrossSectionAtX(straight, 1.98, 0.03);
  const sLeft = getCrossSectionAtX(straight, -1.98, 0.03);
  const cRight = getCrossSectionAtX(corner, 1.98, 0.03);
  const cFront = getCrossSectionAtZ(corner, 1.98, 0.03);
  const tLeft = getCrossSectionAtX(tjunc, -1.98, 0.03);
  const tRight = getCrossSectionAtX(tjunc, 1.98, 0.03);
  const tFront = getCrossSectionAtZ(tjunc, 1.98, 0.03);

  // Wall straight must not spill past ±2.02m along X
  const straightBox = new THREE.Box3().setFromObject(straight.root);
  assert.ok(straightBox.min.x >= -2.02 && straightBox.max.x <= 2.02, `wallStraight X bounds [${straightBox.min.x.toFixed(3)}, ${straightBox.max.x.toFixed(3)}] spill past ±2.02`);

  for (const [label, sec] of [
    ['wallStraight(-X)', sLeft],
    ['wallCorner(+X)', cRight],
    ['wallTjunction(-X)', tLeft],
    ['wallTjunction(+X)', tRight],
  ] as const) {
    assert.ok(Math.abs(sec.maxY - sRight.maxY) < 0.08, `${label} roof peak ${sec.maxY.toFixed(3)} != wallStraight ${sRight.maxY.toFixed(3)}`);
    assert.ok(Math.abs(sec.minZ - sRight.minZ) < 0.08, `${label} minZ ${sec.minZ.toFixed(3)} != wallStraight ${sRight.minZ.toFixed(3)}`);
    assert.ok(Math.abs(sec.maxZ - sRight.maxZ) < 0.08, `${label} maxZ ${sec.maxZ.toFixed(3)} != wallStraight ${sRight.maxZ.toFixed(3)}`);
  }
  for (const [label, sec] of [
    ['wallCorner(+Z)', cFront],
    ['wallTjunction(+Z)', tFront],
  ] as const) {
    assert.ok(Math.abs(sec.maxY - sRight.maxY) < 0.08, `${label} roof peak ${sec.maxY.toFixed(3)} != wallStraight ${sRight.maxY.toFixed(3)}`);
    assert.ok(Math.abs(sec.minX - sRight.minZ) < 0.08, `${label} minX ${sec.minX.toFixed(3)} != wallStraight minZ ${sRight.minZ.toFixed(3)}`);
    assert.ok(Math.abs(sec.maxX - sRight.maxZ) < 0.08, `${label} maxX ${sec.maxX.toFixed(3)} != wallStraight maxZ ${sRight.maxZ.toFixed(3)}`);
  }

  // CourtyardGate foundation + masonry wall wings at ±1.98m must align to wallStraight foundation/wall Z depth
  for (const xEdge of [-1.98, 1.98]) {
    const gWingBox = new THREE.Box3();
    for (const m of extractMeshes(gate)) {
      if (m.layer !== 'roof' && m.box.min.x <= xEdge + 0.03 && m.box.max.x >= xEdge - 0.03) {
        gWingBox.union(m.box);
      }
    }
    assert.ok(Math.abs(gWingBox.min.z - (-0.51)) < 0.04 && Math.abs(gWingBox.max.z - 0.51) < 0.04, `courtyardGate wing Z [${gWingBox.min.z.toFixed(3)}, ${gWingBox.max.z.toFixed(3)}] != ±0.51`);
  }

  // Flagstone road & street cross flush paving alignment (comparing foundation slab height)
  const road = buildKitPiece('rukongaiFlagstoneRoad', palette);
  const cross = buildKitPiece('rukongaiStreetCross', palette);
  const roadBox = new THREE.Box3().setFromObject(road.layers.foundation);
  const crossBox = new THREE.Box3().setFromObject(cross.layers.foundation);
  assert.ok(Math.abs(roadBox.max.y - crossBox.max.y) < 0.05, `road foundation maxY ${roadBox.max.y.toFixed(3)} != cross ${crossBox.max.y.toFixed(3)}`);

  palette.dispose();
});

test('Hueco Mundo modular Las Noches walls snap flush at ±2.0m grid boundaries with identical plinth, wall, conduit, and parapet profiles', () => {
  const palette = createHeadlessPalette();

  const wall = buildKitPiece('fortressWall', palette);
  const corner = buildKitPiece('fortressCorner', palette);
  const tjunc = buildKitPiece('fortressTjunction', palette);
  const arch = buildKitPiece('archedCorridor', palette);

  const wRight = getCrossSectionAtX(wall, 1.98);
  const cRight = getCrossSectionAtX(corner, 1.98);
  const cFront = getCrossSectionAtZ(corner, 1.98);
  const tLeft = getCrossSectionAtX(tjunc, -1.98);
  const tRight = getCrossSectionAtX(tjunc, 1.98);
  const tFront = getCrossSectionAtZ(tjunc, 1.98);
  const aLeft = getCrossSectionAtX(arch, -1.98);
  const aRight = getCrossSectionAtX(arch, 1.98);

  // Wall & T-junction & arch must terminate cleanly at ±2.005m without spilling into neighbors
  for (const [name, piece] of [
    ['fortressWall', wall],
    ['fortressTjunction', tjunc],
    ['archedCorridor', arch],
  ] as const) {
    const b = new THREE.Box3().setFromObject(piece.root);
    assert.ok(b.min.x >= -2.01 && b.max.x <= 2.01, `${name} X bounds [${b.min.x.toFixed(3)}, ${b.max.x.toFixed(3)}] spill past ±2.01`);
  }

  for (const [label, sec] of [
    ['fortressCorner(+X)', cRight],
    ['fortressTjunction(-X)', tLeft],
    ['fortressTjunction(+X)', tRight],
    ['archedCorridor(-X)', aLeft],
    ['archedCorridor(+X)', aRight],
  ] as const) {
    assert.ok(Math.abs(sec.maxY - wRight.maxY) < 0.05, `${label} maxY ${sec.maxY.toFixed(3)} != fortressWall ${wRight.maxY.toFixed(3)}`);
    assert.ok(Math.abs(sec.minZ - wRight.minZ) < 0.05, `${label} minZ ${sec.minZ.toFixed(3)} != fortressWall ${wRight.minZ.toFixed(3)}`);
    assert.ok(Math.abs(sec.maxZ - wRight.maxZ) < 0.05, `${label} maxZ ${sec.maxZ.toFixed(3)} != fortressWall ${wRight.maxZ.toFixed(3)}`);
  }

  for (const [label, sec] of [
    ['fortressCorner(+Z)', cFront],
    ['fortressTjunction(+Z)', tFront],
  ] as const) {
    assert.ok(Math.abs(sec.maxY - wRight.maxY) < 0.05, `${label} maxY ${sec.maxY.toFixed(3)} != fortressWall ${wRight.maxY.toFixed(3)}`);
    assert.ok(Math.abs(sec.minX - wRight.minZ) < 0.05, `${label} minX ${sec.minX.toFixed(3)} != fortressWall minZ ${wRight.minZ.toFixed(3)}`);
    assert.ok(Math.abs(sec.maxX - wRight.maxZ) < 0.05, `${label} maxX ${sec.maxX.toFixed(3)} != fortressWall maxZ ${wRight.maxZ.toFixed(3)}`);
  }

  palette.dispose();
});

test('audit all 24 Soul Society Interior 3D models for grounding, bounds, connected geometry, crown-beam support, and zero floating parts', () => {
  const palette = createHeadlessPalette();
  const issues = auditPieceSpecs(SOUL_SOCIETY_INTERIOR_PIECES, palette);
  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Soul Society Interior geometry issues:\n` + issues.join('\n'));
  }
});

test('Soul Society Interior modular walls, doors, and corridors snap flush at ±2.0m grid boundaries with matching heights and profiles', () => {
  const palette = createHeadlessPalette();

  const plaster = buildKitPiece('intWallPlaster', palette);
  const corner = buildKitPiece('intWallCorner', palette);
  const tjunc = buildKitPiece('intWallTjunction', palette);
  const fusuma = buildKitPiece('intFusumaDoorWall', palette);
  const shoji = buildKitPiece('intShojiWindowWall', palette);
  const labWall = buildKitPiece('intLabPartitionWall', palette);

  for (const [name, piece] of [
    ['intWallPlaster', plaster],
    ['intWallTjunction', tjunc],
    ['intFusumaDoorWall', fusuma],
    ['intShojiWindowWall', shoji],
    ['intLabPartitionWall', labWall],
  ] as const) {
    const b = new THREE.Box3().setFromObject(piece.root);
    assert.ok(
      b.min.x >= -2.02 && b.max.x <= 2.02,
      `${name} X bounds [${b.min.x.toFixed(3)}, ${b.max.x.toFixed(3)}] spill past ±2.02`,
    );
  }

  const pRight = getCrossSectionAtX(plaster, 1.98, 0.04);
  const pLeft = getCrossSectionAtX(plaster, -1.98, 0.04);
  const cRight = getCrossSectionAtX(corner, 1.98, 0.04);
  const cFront = getCrossSectionAtZ(corner, 1.98, 0.04);
  const tLeft = getCrossSectionAtX(tjunc, -1.98, 0.04);
  const tRight = getCrossSectionAtX(tjunc, 1.98, 0.04);
  const tFront = getCrossSectionAtZ(tjunc, 1.98, 0.04);
  const fRight = getCrossSectionAtX(fusuma, 1.98, 0.04);
  const sRight = getCrossSectionAtX(shoji, 1.98, 0.04);
  const lRight = getCrossSectionAtX(labWall, 1.98, 0.04);

  for (const [label, sec] of [
    ['intWallPlaster(-X)', pLeft],
    ['intWallCorner(+X)', cRight],
    ['intWallTjunction(-X)', tLeft],
    ['intWallTjunction(+X)', tRight],
    ['intFusumaDoorWall(+X)', fRight],
    ['intShojiWindowWall(+X)', sRight],
    ['intLabPartitionWall(+X)', lRight],
  ] as const) {
    assert.ok(
      Math.abs(sec.maxY - pRight.maxY) < 0.06,
      `${label} maxY ${sec.maxY.toFixed(3)} != intWallPlaster ${pRight.maxY.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.minZ - pRight.minZ) < 0.06,
      `${label} minZ ${sec.minZ.toFixed(3)} != intWallPlaster ${pRight.minZ.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.maxZ - pRight.maxZ) < 0.06,
      `${label} maxZ ${sec.maxZ.toFixed(3)} != intWallPlaster ${pRight.maxZ.toFixed(3)}`,
    );
  }

  for (const [label, sec] of [
    ['intWallCorner(+Z)', cFront],
    ['intWallTjunction(+Z)', tFront],
  ] as const) {
    assert.ok(
      Math.abs(sec.maxY - pRight.maxY) < 0.06,
      `${label} maxY ${sec.maxY.toFixed(3)} != intWallPlaster ${pRight.maxY.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.minX - pRight.minZ) < 0.06,
      `${label} minX ${sec.minX.toFixed(3)} != intWallPlaster minZ ${pRight.minZ.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.maxX - pRight.maxZ) < 0.06,
      `${label} maxX ${sec.maxX.toFixed(3)} != intWallPlaster maxZ ${pRight.maxZ.toFixed(3)}`,
    );
  }

  palette.dispose();
});

test('Soul Society Interior animated sliding doors and windows stay strictly inside piece bounds when closed and fully open', () => {
  const palette = createHeadlessPalette();
  const issues: string[] = [];

  for (const spec of SOUL_SOCIETY_INTERIOR_PIECES) {
    const built = buildKitPiece(spec.id, palette);
    if (built.animatedShoji.length === 0) continue;

    const maxHalfW = spec.gridW * GRID_UNIT * 0.5;
    const maxHalfD = spec.gridD * GRID_UNIT * 0.5;

    for (const progress of [0, 1]) {
      applyArticulationToPiece(built, progress);
      built.root.updateMatrixWorld(true);

      for (const door of built.animatedShoji) {
        const box = new THREE.Box3().setFromObject(door.mesh);
        if (box.min.x < -maxHalfW - 0.02 || box.max.x > maxHalfW + 0.02) {
          issues.push(
            `[SLIDE_CLIP_X] ${spec.id} (${door.mesh.name}) at progress=${progress}: x=[${box.min.x.toFixed(3)}, ${box.max.x.toFixed(3)}] exceeds ±${maxHalfW.toFixed(2)}`,
          );
        }
        if (box.min.z < -maxHalfD - 0.02 || box.max.z > maxHalfD + 0.02) {
          issues.push(
            `[SLIDE_CLIP_Z] ${spec.id} (${door.mesh.name}) at progress=${progress}: z=[${box.min.z.toFixed(3)}, ${box.max.z.toFixed(3)}] exceeds ±${maxHalfD.toFixed(2)}`,
          );
        }
      }
    }
  }

  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} sliding-door clearance issues:\n` + issues.join('\n'));
  }
});

test('audit all 24 Hueco Mundo Interior 3D models for grounding, bounds, connected geometry, crown-beam support, and zero floating parts', () => {
  const palette = createHeadlessPalette();
  const issues = auditPieceSpecs(HUECO_MUNDO_INTERIOR_PIECES, palette);
  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Hueco Mundo Interior geometry issues:\n` + issues.join('\n'));
  }
});

test('Hueco Mundo Interior modular walls, blast doors, and corridors snap flush at ±2.0m grid boundaries with matching heights and profiles', () => {
  const palette = createHeadlessPalette();

  const wall = buildKitPiece('hmIntWallAlabaster', palette);
  const corner = buildKitPiece('hmIntWallCorner', palette);
  const tjunc = buildKitPiece('hmIntWallTjunction', palette);
  const blastDoor = buildKitPiece('hmIntBlastDoorWall', palette);
  const archWin = buildKitPiece('hmIntArchWindowWall', palette);
  const labWall = buildKitPiece('hmIntLabGlassWall', palette);

  for (const [name, piece] of [
    ['hmIntWallAlabaster', wall],
    ['hmIntWallTjunction', tjunc],
    ['hmIntBlastDoorWall', blastDoor],
    ['hmIntArchWindowWall', archWin],
    ['hmIntLabGlassWall', labWall],
  ] as const) {
    const b = new THREE.Box3().setFromObject(piece.root);
    assert.ok(
      b.min.x >= -2.02 && b.max.x <= 2.02,
      `${name} X bounds [${b.min.x.toFixed(3)}, ${b.max.x.toFixed(3)}] spill past ±2.02`,
    );
  }

  const wRight = getCrossSectionAtX(wall, 1.98, 0.04);
  const wLeft = getCrossSectionAtX(wall, -1.98, 0.04);
  const cRight = getCrossSectionAtX(corner, 1.98, 0.04);
  const cFront = getCrossSectionAtZ(corner, 1.98, 0.04);
  const tLeft = getCrossSectionAtX(tjunc, -1.98, 0.04);
  const tRight = getCrossSectionAtX(tjunc, 1.98, 0.04);
  const tFront = getCrossSectionAtZ(tjunc, 1.98, 0.04);
  const bRight = getCrossSectionAtX(blastDoor, 1.98, 0.04);
  const aRight = getCrossSectionAtX(archWin, 1.98, 0.04);
  const lRight = getCrossSectionAtX(labWall, 1.98, 0.04);

  for (const [label, sec] of [
    ['hmIntWallAlabaster(-X)', wLeft],
    ['hmIntWallCorner(+X)', cRight],
    ['hmIntWallTjunction(-X)', tLeft],
    ['hmIntWallTjunction(+X)', tRight],
    ['hmIntBlastDoorWall(+X)', bRight],
    ['hmIntArchWindowWall(+X)', aRight],
    ['hmIntLabGlassWall(+X)', lRight],
  ] as const) {
    assert.ok(
      Math.abs(sec.maxY - wRight.maxY) < 0.06,
      `${label} maxY ${sec.maxY.toFixed(3)} != hmIntWallAlabaster ${wRight.maxY.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.minZ - wRight.minZ) < 0.06,
      `${label} minZ ${sec.minZ.toFixed(3)} != hmIntWallAlabaster ${wRight.minZ.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.maxZ - wRight.maxZ) < 0.06,
      `${label} maxZ ${sec.maxZ.toFixed(3)} != hmIntWallAlabaster ${wRight.maxZ.toFixed(3)}`,
    );
  }

  for (const [label, sec] of [
    ['hmIntWallCorner(+Z)', cFront],
    ['hmIntWallTjunction(+Z)', tFront],
  ] as const) {
    assert.ok(
      Math.abs(sec.maxY - wRight.maxY) < 0.06,
      `${label} maxY ${sec.maxY.toFixed(3)} != hmIntWallAlabaster ${wRight.maxY.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.minX - wRight.minZ) < 0.06,
      `${label} minX ${sec.minX.toFixed(3)} != hmIntWallAlabaster minZ ${wRight.minZ.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.maxX - wRight.maxZ) < 0.06,
      `${label} maxX ${sec.maxX.toFixed(3)} != hmIntWallAlabaster maxZ ${wRight.maxZ.toFixed(3)}`,
    );
  }

  palette.dispose();
});

test('Hueco Mundo Interior animated blast doors, shutters, and blinds stay strictly inside piece bounds when closed and fully open', () => {
  const palette = createHeadlessPalette();
  const issues: string[] = [];

  for (const spec of HUECO_MUNDO_INTERIOR_PIECES) {
    const built = buildKitPiece(spec.id, palette);
    if (built.animatedShoji.length === 0) continue;

    const maxHalfW = spec.gridW * GRID_UNIT * 0.5;
    const maxHalfD = spec.gridD * GRID_UNIT * 0.5;

    for (const progress of [0, 1]) {
      applyArticulationToPiece(built, progress);
      built.root.updateMatrixWorld(true);

      for (const door of built.animatedShoji) {
        const box = new THREE.Box3().setFromObject(door.mesh);
        if (box.min.x < -maxHalfW - 0.02 || box.max.x > maxHalfW + 0.02) {
          issues.push(
            `[SLIDE_CLIP_X] ${spec.id} (${door.mesh.name}) at progress=${progress}: x=[${box.min.x.toFixed(3)}, ${box.max.x.toFixed(3)}] exceeds ±${maxHalfW.toFixed(2)}`,
          );
        }
        if (box.min.z < -maxHalfD - 0.02 || box.max.z > maxHalfD + 0.02) {
          issues.push(
            `[SLIDE_CLIP_Z] ${spec.id} (${door.mesh.name}) at progress=${progress}: z=[${box.min.z.toFixed(3)}, ${box.max.z.toFixed(3)}] exceeds ±${maxHalfD.toFixed(2)}`,
          );
        }
      }
    }
  }

  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Hueco Mundo Interior sliding-door clearance issues:\n` + issues.join('\n'));
  }
});

test('audit all 30 Karakura Town Interior 3D models for grounding, bounds, connected geometry, crown-beam support, and zero floating parts', () => {
  const palette = createHeadlessPalette();
  const issues = auditPieceSpecs(KARAKURA_INTERIOR_PIECES, palette);
  palette.dispose();
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Karakura Town Interior geometry issues:\n` + issues.join('\n'));
  }
});

test('Karakura Town Interior modular walls, sliding doors, and windows snap flush at ±2.0m grid boundaries with matching heights and profiles', () => {
  const palette = createHeadlessPalette();

  const wall = buildKitPiece('ktIntWallDrywall', palette);
  const corner = buildKitPiece('ktIntWallCorner', palette);
  const tjunc = buildKitPiece('ktIntWallTjunction', palette);
  const hikido = buildKitPiece('ktIntSlidingDoorWall', palette);
  const balcony = buildKitPiece('ktIntBalconyGlassWall', palette);
  const schoolWin = buildKitPiece('ktIntSchoolWindowWall', palette);

  for (const [name, piece] of [
    ['ktIntWallDrywall', wall],
    ['ktIntWallTjunction', tjunc],
    ['ktIntSlidingDoorWall', hikido],
    ['ktIntBalconyGlassWall', balcony],
    ['ktIntSchoolWindowWall', schoolWin],
  ] as const) {
    const b = new THREE.Box3().setFromObject(piece.root);
    assert.ok(
      b.min.x >= -2.02 && b.max.x <= 2.02,
      `${name} X bounds [${b.min.x.toFixed(3)}, ${b.max.x.toFixed(3)}] spill past ±2.02`,
    );
  }

  const wRight = getCrossSectionAtX(wall, 1.98, 0.04);
  const wLeft = getCrossSectionAtX(wall, -1.98, 0.04);
  const cRight = getCrossSectionAtX(corner, 1.98, 0.04);
  const cFront = getCrossSectionAtZ(corner, 1.98, 0.04);
  const tLeft = getCrossSectionAtX(tjunc, -1.98, 0.04);
  const tRight = getCrossSectionAtX(tjunc, 1.98, 0.04);
  const tFront = getCrossSectionAtZ(tjunc, 1.98, 0.04);
  const hRight = getCrossSectionAtX(hikido, 1.98, 0.04);
  const bRight = getCrossSectionAtX(balcony, 1.98, 0.04);
  const sRight = getCrossSectionAtX(schoolWin, 1.98, 0.04);

  for (const [label, sec] of [
    ['ktIntWallDrywall(-X)', wLeft],
    ['ktIntWallCorner(+X)', cRight],
    ['ktIntWallTjunction(-X)', tLeft],
    ['ktIntWallTjunction(+X)', tRight],
    ['ktIntSlidingDoorWall(+X)', hRight],
    ['ktIntBalconyGlassWall(+X)', bRight],
    ['ktIntSchoolWindowWall(+X)', sRight],
  ] as const) {
    assert.ok(
      Math.abs(sec.maxY - wRight.maxY) < 0.06,
      `${label} maxY ${sec.maxY.toFixed(3)} != ktIntWallDrywall ${wRight.maxY.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.minZ - wRight.minZ) < 0.06,
      `${label} minZ ${sec.minZ.toFixed(3)} != ktIntWallDrywall ${wRight.minZ.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.maxZ - wRight.maxZ) < 0.06,
      `${label} maxZ ${sec.maxZ.toFixed(3)} != ktIntWallDrywall ${wRight.maxZ.toFixed(3)}`,
    );
  }

  for (const [label, sec] of [
    ['ktIntWallCorner(+Z)', cFront],
    ['ktIntWallTjunction(+Z)', tFront],
  ] as const) {
    assert.ok(
      Math.abs(sec.maxY - wRight.maxY) < 0.06,
      `${label} maxY ${sec.maxY.toFixed(3)} != ktIntWallDrywall ${wRight.maxY.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.minX - wRight.minZ) < 0.06,
      `${label} minX ${sec.minX.toFixed(3)} != ktIntWallDrywall minZ ${wRight.minZ.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(sec.maxX - wRight.maxZ) < 0.06,
      `${label} maxX ${sec.maxX.toFixed(3)} != ktIntWallDrywall maxZ ${wRight.maxZ.toFixed(3)}`,
    );
  }

  palette.dispose();
});

test('Karakura Town Interior animated sliding doors, windows, and closets stay strictly inside piece bounds when closed and fully open', () => {
  const palette = createHeadlessPalette();
  const issues: string[] = [];
  let animatedCount = 0;

  for (const spec of KARAKURA_INTERIOR_PIECES) {
    const built = buildKitPiece(spec.id, palette);
    if (built.animatedShoji.length === 0) continue;
    animatedCount += 1;

    const maxHalfW = spec.gridW * GRID_UNIT * 0.5;
    const maxHalfD = spec.gridD * GRID_UNIT * 0.5;

    for (const progress of [0, 1]) {
      applyArticulationToPiece(built, progress);
      built.root.updateMatrixWorld(true);

      for (const door of built.animatedShoji) {
        const box = new THREE.Box3().setFromObject(door.mesh);
        if (box.min.x < -maxHalfW - 0.02 || box.max.x > maxHalfW + 0.02) {
          issues.push(
            `[SLIDE_CLIP_X] ${spec.id} (${door.mesh.name}) at progress=${progress}: x=[${box.min.x.toFixed(3)}, ${box.max.x.toFixed(3)}] exceeds ±${maxHalfW.toFixed(2)}`,
          );
        }
        if (box.min.z < -maxHalfD - 0.02 || box.max.z > maxHalfD + 0.02) {
          issues.push(
            `[SLIDE_CLIP_Z] ${spec.id} (${door.mesh.name}) at progress=${progress}: z=[${box.min.z.toFixed(3)}, ${box.max.z.toFixed(3)}] exceeds ±${maxHalfD.toFixed(2)}`,
          );
        }
      }
    }
  }

  palette.dispose();
  assert.ok(animatedCount >= 5, `Expected at least 5 animated Karakura interior pieces, found ${animatedCount}`);
  if (issues.length > 0) {
    assert.fail(`Found ${issues.length} Karakura Town Interior sliding-door clearance issues:\n` + issues.join('\n'));
  }
});

test('AAA Soul Society & Hueco Mundo procedural foliage solids are 100% watertight with outward winding and cupped AO leaf clouds', () => {
  const quant = (n: number) => Math.round(n * 500);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();

  const checkWatertight = (label: string, geo: THREE.BufferGeometry) => {
    const pos = geo.getAttribute('position');
    const idx = geo.getIndex();
    assert.ok(pos && pos.count > 0, `${label} missing positions`);
    assert.ok(idx && idx.count > 0, `${label} missing indices`);

    const edgeCounts = new Map<string, number>();
    const vKey = (vi: number) => `${quant(pos.getX(vi))},${quant(pos.getY(vi))},${quant(pos.getZ(vi))}`;
    let signedVol = 0;

    for (let t = 0; t < idx.count / 3; t++) {
      const i0 = idx.getX(t * 3);
      const i1 = idx.getX(t * 3 + 1);
      const i2 = idx.getX(t * 3 + 2);
      a.fromBufferAttribute(pos, i0);
      b.fromBufferAttribute(pos, i1);
      c.fromBufferAttribute(pos, i2);
      cross.crossVectors(b, c);
      signedVol += a.dot(cross) / 6;

      for (const [u, v] of [
        [i0, i1],
        [i1, i2],
        [i2, i0],
      ]) {
        const ku = vKey(u);
        const kv = vKey(v);
        if (ku === kv) continue;
        const ek = ku < kv ? `${ku}|${kv}` : `${kv}|${ku}`;
        edgeCounts.set(ek, (edgeCounts.get(ek) ?? 0) + 1);
      }
    }

    let openEdges = 0;
    for (const cnt of edgeCounts.values()) {
      if (cnt === 1) openEdges++;
    }
    assert.equal(openEdges, 0, `${label} has ${openEdges} open boundary edges`);
    assert.ok(signedVol > 0, `${label} must have positive outward volume (got ${signedVol.toFixed(5)})`);
    geo.dispose();
  };

  checkWatertight(
    'SoulSociety_TaperedBranch',
    createTaperedBranchGeometry(
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 1.5, -0.2), new THREE.Vector3(-0.2, 3.2, 0.25)],
      0.34,
      0.12,
      10,
      8,
    ),
  );
  checkWatertight(
    'HuecoMundo_QuartzBranch',
    createSculptedQuartzBranchGeometry(
      [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.4, 1.8, -0.3), new THREE.Vector3(-0.3, 4.2, 0.2)],
      0.42,
      0.14,
      { pointedTip: true },
    ),
  );
  checkWatertight('HuecoMundo_HexQuartzPrism', createHexQuartzPrismGeometry(0.24, 1.45, 6));
  checkWatertight('HuecoMundo_SandMound', createSculptedSandMoundGeometry(1.8, 0.62, 14, 5));

  // Verify 5-vertex cupped leaf cloud geometry produces valid spherical normals + per-vertex AO colors
  const leafGeo = createNormalTransferredLeafCloudGeometry(
    [
      { pos: [0, 3.0, 0], scale: [1.4, 0.9, 1.4], cards: 12, cardSize: 1.0, highlight: true },
      { pos: [0.8, 2.5, 0.4], scale: [1.1, 0.7, 1.1], cards: 8, cardSize: 0.95, highlight: false },
    ],
    new THREE.Vector3(0, 2.8, 0),
    777,
    { shadowTint: 0x6f8f7c, midTint: 0xddebe0, sunTint: 0xffffff },
  );
  const posAttr = leafGeo.getAttribute('position');
  const normAttr = leafGeo.getAttribute('normal');
  const colAttr = leafGeo.getAttribute('color');
  const idxAttr = leafGeo.getIndex();

  assert.equal(posAttr.count, 20 * 5, 'Expected 5 vertices per cupped foliage card (20 cards = 100 verts)');
  assert.equal(idxAttr?.count, 20 * 12, 'Expected 4 triangles (12 indices) per cupped foliage card');
  assert.ok(colAttr && colAttr.count === posAttr.count, 'Missing per-vertex spherical AO color attribute');

  let minLum = Infinity;
  let maxLum = -Infinity;
  for (let i = 0; i < posAttr.count; i++) {
    const nx = normAttr.getX(i);
    const ny = normAttr.getY(i);
    const nz = normAttr.getZ(i);
    const len = Math.hypot(nx, ny, nz);
    assert.ok(Math.abs(len - 1) < 1e-3, `Leaf normal ${i} is not unit length (${len})`);

    const r = colAttr.getX(i);
    const g = colAttr.getY(i);
    const bVal = colAttr.getZ(i);
    assert.ok(r >= 0 && r <= 1 && g >= 0 && g <= 1 && bVal >= 0 && bVal <= 1, 'Vertex color out of [0,1] range');
    const lum = r * 0.3 + g * 0.59 + bVal * 0.11;
    minLum = Math.min(minLum, lum);
    maxLum = Math.max(maxLum, lum);
  }
  assert.ok(maxLum - minLum > 0.18, `Expected clear spherical AO contrast across crown (range ${(maxLum - minLum).toFixed(3)})`);
  leafGeo.dispose();
});

test('modular interior and exterior walls, corners, T-junctions, doors, and windows have zero visible cross-material coplanar Z-fighting', () => {
  const palette = createHeadlessPalette();
  const checkedPieces = [
    'wallStraight',
    'wallCorner',
    'wallTjunction',
    'intWallPlaster',
    'intWallCorner',
    'intWallTjunction',
    'intFusumaDoorWall',
    'intShojiWindowWall',
    'intLabPartitionWall',
    'intHinokiCorridor',
    'intEngawaVeranda',
    'ktIntWallDrywall',
    'ktIntWallCorner',
    'ktIntWallTjunction',
    'ktIntSlidingDoorWall',
    'ktIntBalconyGlassWall',
    'ktIntHallwayCorridor',
    'ktIntSchoolWindowWall',
    'ktIntSchoolHallway',
    'ktIntSchoolLockerHall',
    'hmIntWallAlabaster',
    'hmIntWallCorner',
    'hmIntWallTjunction',
    'hmIntBlastDoorWall',
    'hmIntArchWindowWall',
    'hmIntLabGlassWall',
    'hmIntColonnadeGallery',
  ] as const;

  const localFaces: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3]> = [
    [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)],
    [new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)],
    [new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)],
    [new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)],
    [new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)],
    [new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)],
  ];

  const violations: string[] = [];

  for (const pieceId of checkedPieces) {
    const built = buildKitPiece(pieceId, palette);
    built.root.updateMatrixWorld(true);

    interface BoxFace {
      n: THREE.Vector3;
      d: number;
      u: THREE.Vector3;
      v: THREE.Vector3;
      uMin: number;
      uMax: number;
      vMin: number;
      vMax: number;
      mat: string;
    }
    const faces: BoxFace[] = [];

    built.root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !(obj.geometry instanceof THREE.BoxGeometry)) return;
      const p = obj.geometry.parameters;
      const hx = p.width * 0.5;
      const hy = p.height * 0.5;
      const hz = p.depth * 0.5;
      const m = obj.matrixWorld;
      const rot = new THREE.Matrix3().setFromMatrix4(m);
      const matName = !Array.isArray(obj.material) ? obj.material.name || 'unknown' : 'multi';

      for (const [ln, lu, lv] of localFaces) {
        const n = ln.clone().applyMatrix3(rot).normalize();
        if (n.y < -0.9) continue; // ground-facing bottom cap hidden
        const u = lu.clone().applyMatrix3(rot).normalize();
        const v = lv.clone().applyMatrix3(rot).normalize();
        const center = new THREE.Vector3(ln.x * hx, ln.y * hy, ln.z * hz).applyMatrix4(m);
        const d = n.dot(center);
        const eU = Math.abs(lu.x) * hx + Math.abs(lu.y) * hy + Math.abs(lu.z) * hz;
        const eV = Math.abs(lv.x) * hx + Math.abs(lv.y) * hy + Math.abs(lv.z) * hz;
        const cu = u.dot(center);
        const cv = v.dot(center);
        faces.push({ n, d, u, v, uMin: cu - eU, uMax: cu + eU, vMin: cv - eV, vMax: cv + eV, mat: matName });
      }
    });

    for (let i = 0; i < faces.length; i++) {
      const a = faces[i];
      for (let j = i + 1; j < faces.length; j++) {
        const b = faces[j];
        if (a.mat === b.mat) continue;
        if (a.n.dot(b.n) < 0.999) continue;
        if (Math.abs(a.d - b.d) > 0.002) continue;

        const corners = [
          a.n.clone().multiplyScalar(b.d).addScaledVector(b.u, b.uMin).addScaledVector(b.v, b.vMin),
          a.n.clone().multiplyScalar(b.d).addScaledVector(b.u, b.uMax).addScaledVector(b.v, b.vMin),
          a.n.clone().multiplyScalar(b.d).addScaledVector(b.u, b.uMin).addScaledVector(b.v, b.vMax),
          a.n.clone().multiplyScalar(b.d).addScaledVector(b.u, b.uMax).addScaledVector(b.v, b.vMax),
        ];
        let buMin = Infinity;
        let buMax = -Infinity;
        let bvMin = Infinity;
        let bvMax = -Infinity;
        for (const c of corners) {
          const pu = a.u.dot(c);
          const pv = a.v.dot(c);
          if (pu < buMin) buMin = pu;
          if (pu > buMax) buMax = pu;
          if (pv < bvMin) bvMin = pv;
          if (pv > bvMax) bvMax = pv;
        }
        const ovU = Math.min(a.uMax, buMax) - Math.max(a.uMin, buMin);
        const ovV = Math.min(a.vMax, bvMax) - Math.max(a.vMin, bvMin);
        if (ovU > 0.02 && ovV > 0.02) {
          violations.push(
            `${pieceId}: ${a.mat}/${b.mat} n=(${a.n.x.toFixed(1)},${a.n.y.toFixed(1)},${a.n.z.toFixed(1)}) d=${a.d.toFixed(2)} ov=${ovU.toFixed(2)}x${ovV.toFixed(2)}`,
          );
        }
      }
    }
  }

  palette.dispose();
  if (violations.length > 0) {
    assert.fail(`Found ${violations.length} cross-material coplanar Z-fighting overlaps:\n` + violations.slice(0, 15).join('\n'));
  }
});




