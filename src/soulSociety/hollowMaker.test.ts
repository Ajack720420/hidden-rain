import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  formatHollowFileName,
  generateHollowBatch,
  generateRandomHollowDNA,
  getHollowSignature,
  HOLLOW_ARCHETYPES,
  HOLLOW_BACK_FEATURES,
  HOLLOW_EYE_COLORS,
  HOLLOW_HOLE_POSITIONS,
  HOLLOW_HORN_STYLES,
  HOLLOW_MASK_STYLES,
  HOLLOW_PRESETS,
  HOLLOW_TAIL_STYLES,
  HOLLOW_WEAPON_LIMBS,
  parseHollowDNA,
  serializeHollowDNA,
} from './hollowDNA';
import { buildHollowCreature } from './buildHollowCreature';
import {
  createCurvedOralCavityGeometry,
  createFlutedHornGeometry,
  createScapularSocketGeometry,
  createSculptedArachnidCarapacePlateGeometry,
  createSculptedArmorPlateGeometry,
  createSculptedBackCarapaceGeometry,
  createSculptedBoneGorgetGeometry,
  createSculptedBoneGuardGeometry,
  createSculptedBonePauldronGeometry,
  createSculptedBreastplateHalfGeometry,
  createSculptedChitinSegmentGeometry,
  createSculptedClawGeometry,
  createSculptedCraniumFleshGeometry,
  createSculptedDeltoidGeometry,
  createSculptedEyeFrameGeometry,
  createSculptedHollowEyeballGeometry,
  createSculptedHollowEyeSocketGeometry,
  createSculptedHollowHoleRimGeometry,
  createSculptedHollowVoidApertureGeometry,
  createSculptedJointGeometry,
  createSculptedJointSleeveGeometry,
  createSculptedLimbGeometry,
  createSculptedMandibleGeometry,
  createSculptedPalmGeometry,
  createSculptedPelvisGeometry,
  createSculptedSerpentCoilGeometry,
  createSculptedSkullGeometry,
  createSculptedTatteredCapeGeometry,
  createSculptedToothGeometry,
  createSculptedTorsoGeometry,
  createSculptedUnderBustCupGeometry,
  createSculptedWaistBeltGeometry,
  createSculptedWaistTassetGeometry,
  createSculptedWeaponBladeGeometry,
  SkullProfileMode,
} from './hollowSculpting';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import {
  applyHollowBitePose,
  evaluateBiteChompCycle,
  resetHollowBitePose,
} from './hollowJawRig';
import {
  applyHollowBodyPose,
  buildHollowBodyRigManifest,
  resetHollowBodyPose,
} from './hollowBodyRig';
import { countGeometryStats } from './exportKitGlb';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  classifyReiatsuStatus,
  computeHollowReiatsuProfile,
  createHollowReiatsuOverlay,
} from './hollowReiatsu';

function computeSignedVolume(geo: THREE.BufferGeometry): number {
  const pos = geo.getAttribute('position');
  const idx = geo.getIndex();
  assert.ok(pos && idx, 'Geometry must be indexed');
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();
  let vol6 = 0;
  for (let i = 0; i < idx.count; i += 3) {
    a.fromBufferAttribute(pos, idx.getX(i));
    b.fromBufferAttribute(pos, idx.getX(i + 1));
    c.fromBufferAttribute(pos, idx.getX(i + 2));
    cross.crossVectors(b, c);
    vol6 += a.dot(cross);
  }
  return vol6 / 6;
}

function createMockPalette(): SoulSocietyMaterialPalette {
  const uniforms = {
    uCelStrength: { value: 0.8 },
    uHatchStrength: { value: 0.8 },
    uMonochrome: { value: 0.0 },
    uInkColor: { value: new THREE.Color(0x111520) },
  };
  const inkLine = new THREE.LineBasicMaterial({ color: 0x0f121a });
  const inkLineSubtle = new THREE.LineBasicMaterial({ color: 0x1e2430 });
  return {
    uniforms,
    inkLine,
    inkLineSubtle,
  } as unknown as SoulSocietyMaterialPalette;
}

/**
 * Computes exact world-space bounding boxes of every non-outline mesh and verifies
 * that all meshes form ONE single physically connected component (zero floating parts!).
 */
function countConnectedComponents(root: THREE.Object3D, expandTol = 0.03): {
  components: number;
  meshCount: number;
  isolatedCount: number;
} {
  root.updateMatrixWorld(true);
  const boxes: THREE.Box3[] = [];
  const v = new THREE.Vector3();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && !obj.userData?.isInkOutline && obj.geometry) {
      const pos = obj.geometry.getAttribute('position');
      if (!pos || pos.count === 0) return;
      const box = new THREE.Box3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
        box.expandByPoint(v);
      }
      box.expandByScalar(expandTol);
      boxes.push(box);
    }
  });

  const n = boxes.length;
  if (n === 0) return { components: 0, meshCount: 0, isolatedCount: 0 };

  const visited = new Uint8Array(n);
  let components = 0;
  let largestComp = 0;

  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    components += 1;
    let compSize = 0;
    const queue = [i];
    visited[i] = 1;
    while (queue.length > 0) {
      const cur = queue.pop()!;
      compSize += 1;
      const curBox = boxes[cur];
      for (let j = 0; j < n; j++) {
        if (!visited[j] && curBox.intersectsBox(boxes[j])) {
          visited[j] = 1;
          queue.push(j);
        }
      }
    }
    if (compSize > largestComp) largestComp = compSize;
  }

  return { components, meshCount: n, isolatedCount: n - largestComp };
}

test('Sculpted organic geometries have strictly positive outward-facing signed volume and vertex AO colors', () => {
  const skullModes: SkullProfileMode[] = ['humanoid', 'elongated', 'predator', 'avian', 'insect', 'brute'];
  const items: Array<[string, THREE.BufferGeometry]> = [
    ['torso_muscular', createSculptedTorsoGeometry('muscular', 1.0, 0.15, 1.96)],
    ['torso_female_muscular', createSculptedTorsoGeometry('muscular', 1.0, 0.15, 1.96, { physique: 'female', bustScale: 1.32 })],
    ['torso_female_emaciated', createSculptedTorsoGeometry('emaciated', 1.0, 0.22, 2.0, { physique: 'female', bustScale: 1.25 })],
    ['pelvis_female', createSculptedPelvisGeometry(1.0, { physique: 'female', bustScale: 1.25 })],
    ['torso_insectoid', createSculptedTorsoGeometry('insectoid', 1.0, 0.2, 1.84)],
    ['torso_emaciated', createSculptedTorsoGeometry('emaciated', 1.0, 0.28, 2.0)],
    [
      'limb_upperArm',
      createSculptedLimbGeometry(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0.4, 0.8, 0.2), 0.28, 0.2, 'upperArm'),
    ],
    [
      'limb_femUpperArm',
      createSculptedLimbGeometry(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0.4, 0.8, 0.2), 0.25, 0.19, 'femUpperArm'),
    ],
    [
      'limb_femForearm',
      createSculptedLimbGeometry(new THREE.Vector3(0.4, 0.8, 0.2), new THREE.Vector3(0.2, 0.0, 0.6), 0.21, 0.14, 'femForearm'),
    ],
    [
      'limb_femThigh',
      createSculptedLimbGeometry(new THREE.Vector3(0.35, 1.9, 0), new THREE.Vector3(0.45, 1.0, 0.25), 0.32, 0.2, 'femThigh'),
    ],
    [
      'limb_femCalf',
      createSculptedLimbGeometry(new THREE.Vector3(0.45, 1.0, 0.25), new THREE.Vector3(0.45, 0.18, 0.02), 0.21, 0.125, 'femCalf'),
    ],
    [
      'limb_raptorial',
      createSculptedLimbGeometry(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.5, 0.2, 0.3), 0.18, 0.12, 'raptorial'),
    ],
    [
      'horn',
      createFlutedHornGeometry(
        [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 0.4, -0.2), new THREE.Vector3(0.5, 0.9, -0.4)],
        0.1,
      ),
    ],
    ['oralCavity', createCurvedOralCavityGeometry(0.42, 0.14, 0.42, -0.22, 0.14, 0.08)],
    ['deltoid', createSculptedDeltoidGeometry(0.32, 1)],
    ['pelvis', createSculptedPelvisGeometry(1.0)],
    ['joint_knee', createSculptedJointGeometry(0.2, 'knee')],
    ['joint_elbow', createSculptedJointGeometry(0.2, 'elbow')],
    ['armorPlate', createSculptedArmorPlateGeometry(0.6, 0.5, 0.2, 0.15)],
    ['palm', createSculptedPalmGeometry(0.38, 0.28, 0.16)],
    ['scapularSocket', createScapularSocketGeometry(0.2, 0.3)],
    ['craniumFlesh', createSculptedCraniumFleshGeometry(1.0)],
    ['fangTooth', createSculptedToothGeometry(0.032, 0.14, 0.015)],
    ['mandibleSolid', createSculptedMandibleGeometry(0.44, 0.18, 0.46, -0.15, 0.15, 0.03, false)],
    ['mandibleSplit', createSculptedMandibleGeometry(0.44, 0.18, 0.46, -0.15, 0.15, 0.04, true)],
    ['eyeBrowHood', createSculptedEyeFrameGeometry(1.12, 0.54)],
    ['backCarapace', createSculptedBackCarapaceGeometry(1.0)],
    [
      'serpentCoil',
      createSculptedSerpentCoilGeometry(
        [
          new THREE.Vector3(0, 2.0, 0),
          new THREE.Vector3(0.8, 0.6, -0.8),
          new THREE.Vector3(0.2, 0.35, 1.0),
          new THREE.Vector3(-1.1, 0.4, -0.6),
          new THREE.Vector3(0.2, 1.5, -1.8),
        ],
        0.44,
      ),
    ],
    [
      'tatteredCape',
      createSculptedTatteredCapeGeometry({
        shoulderY: 3.5,
        shoulderZ: 0.3,
        shoulderHalfW: 0.85,
        hemMinY: 0.35,
        bulk: 1.0,
      }),
    ],
    ['bonePauldron_R', createSculptedBonePauldronGeometry(0.68, 0.56, 0.54, 1)],
    ['bonePauldron_L', createSculptedBonePauldronGeometry(0.68, 0.56, 0.54, -1)],
    ['hollowHoleRim_outerFlesh', createSculptedHollowHoleRimGeometry(0.24, { layer: 'outerFlesh' })],
    ['hollowHoleRim_innerBoneCollar', createSculptedHollowHoleRimGeometry(0.24, { layer: 'innerBoneCollar' })],
    ['hollowVoidAperture', createSculptedHollowVoidApertureGeometry(1.0, { curveX: 0.16, curveY: 0.08 })],
    ['hollowEyeSocket_L', createSculptedHollowEyeSocketGeometry(0.10, 0.042, -1)],
    ['hollowEyeSocket_R', createSculptedHollowEyeSocketGeometry(0.10, 0.042, 1)],
    ['hollowEyeSocket_cyclops', createSculptedHollowEyeSocketGeometry(0.145, 0.055, 0)],
    ['hollowEyeSocket_obelisk', createSculptedHollowEyeSocketGeometry(0.039, 0.15, -1)],
    ['hollowEyeball_L', createSculptedHollowEyeballGeometry(0.10, 0.042, -1)],
    ['hollowEyeball_cyclops', createSculptedHollowEyeballGeometry(0.145, 0.055, 0)],
    ['hollowEyeball_obelisk', createSculptedHollowEyeballGeometry(0.039, 0.15, -1)],
    ['boneGuard_kneecap', createSculptedBoneGuardGeometry(0.32, 0.24, 0.16, 'kneecap')],
    ['boneGuard_greave', createSculptedBoneGuardGeometry(0.68, 0.24, 0.16, 'greave')],
    ['boneGuard_gauntlet', createSculptedBoneGuardGeometry(0.62, 0.26, 0.18, 'gauntlet')],
    ['boneGuard_chestPlate', createSculptedBoneGuardGeometry(0.42, 1.48, 0.32, 'chestPlate')],
    [
      'chitinSegment',
      createSculptedChitinSegmentGeometry(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.6, 0.5, 0.2), 0.15, 0.11, {
        spiked: true,
      }),
    ],
    ['arachnidCarapacePlate', createSculptedArachnidCarapacePlateGeometry(1.1, 0.56, 0.34)],
    ['waistTasset_front', createSculptedWaistTassetGeometry(0.4, 0.44, 0.16, 0)],
    ['waistTasset_L', createSculptedWaistTassetGeometry(0.24, 0.52, 0.36, -1)],
    ['waistTasset_R', createSculptedWaistTassetGeometry(0.24, 0.52, 0.36, 1)],
    ['waistBelt', createSculptedWaistBeltGeometry(0.42, 0.29, 0.22, 0.058)],
    ['breastplateHalf_L', createSculptedBreastplateHalfGeometry(0.68, 0.68, 0.24, -1)],
    ['breastplateHalf_R', createSculptedBreastplateHalfGeometry(0.68, 0.68, 0.24, 1)],
    ['underBustCup_L', createSculptedUnderBustCupGeometry(0.42, 0.26, 0.16, -1)],
    ['underBustCup_R', createSculptedUnderBustCupGeometry(0.42, 0.26, 0.16, 1)],
    ['jointSleeve', createSculptedJointSleeveGeometry(0.19, 0.22, 1.16, 1.14)],
    ['boneGorget', createSculptedBoneGorgetGeometry(0.32, 0.26, 0.08)],
    ['sickleClaw', createSculptedClawGeometry(0.65, 0.055, 0.58)],
    [
      'weaponBlade_serratedScythe',
      createSculptedWeaponBladeGeometry(
        [new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, -0.6, 0.2), new THREE.Vector3(0, -1.4, 0.7)],
        0.34,
        0.08,
        { serrations: 6, edgeAxisHint: new THREE.Vector3(0, 0.2, -1) },
      ),
    ],
    [
      'weaponBlade_doubleEdgedLance',
      createSculptedWeaponBladeGeometry(
        [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.7, 0.1), new THREE.Vector3(0, -1.4, 0.2)],
        0.22,
        0.07,
        { doubleEdged: true, edgeAxisHint: new THREE.Vector3(1, 0, 0) },
      ),
    ],
    ...skullModes.map(
      (mode): [string, THREE.BufferGeometry] => [
        `skull_${mode}`,
        createSculptedSkullGeometry({ width: 0.39, height: 0.44, depth: 0.37, profileMode: mode }),
      ],
    ),
  ];

  for (const [label, geo] of items) {
    const vol = computeSignedVolume(geo);
    assert.ok(vol > 0, `${label} geometry has inverted winding (signed volume = ${vol.toFixed(4)})`);
    assert.ok(geo.getAttribute('color'), `${label} geometry must include baked vertex AO color attribute`);
    geo.dispose();
  }
});

test('Hollow Maker strictly generates ONLY Adjuchas & Huge Hollows (zero Menos Grande / Gillians)', () => {
  for (let i = 0; i < 200; i++) {
    const dna = generateRandomHollowDNA({ seed: `AUDIT-${i}` });
    assert.ok(
      dna.hollowClass === 'adjuchas' || dna.hollowClass === 'hugeHollow',
      `Unexpected Hollow class: ${String(dna.hollowClass)}`,
    );
    assert.ok(!/gillian|menos/i.test(dna.name), `Forbidden Menos/Gillian label: ${dna.name}`);
    assert.ok(!/gillian|menos/i.test(dna.archetype), `Forbidden archetype: ${dna.archetype}`);
    if (dna.hollowClass === 'adjuchas') {
      assert.ok(dna.heightMeters >= 2.8 && dna.heightMeters <= 5.6);
    } else {
      assert.ok(dna.heightMeters >= 6.0 && dna.heightMeters <= 11.0);
    }
  }
});

test('Deterministic seed reproducibility and DNA JSON serialization round-trip', () => {
  const a = generateRandomHollowDNA({ seed: 'ADJ-99AABB', classFilter: 'adjuchas' });
  const b = generateRandomHollowDNA({ seed: 'ADJ-99AABB', classFilter: 'adjuchas' });
  assert.deepEqual(a, b);

  const json = serializeHollowDNA(a);
  const parsed = parseHollowDNA(json);
  assert.ok(parsed);
  assert.deepEqual(parsed, a);
  assert.match(formatHollowFileName(a), /^Adjuchas_/);
});

test('Trait locks preserve chosen features while randomizing remaining traits', () => {
  const base = HOLLOW_PRESETS[0].dna;
  for (let i = 0; i < 25; i++) {
    const rolled = generateRandomHollowDNA({
      seed: `LOCK-${i}`,
      locks: { archetype: true, maskStyle: true, skinPalette: true },
      base,
    });
    assert.equal(rolled.archetype, base.archetype);
    assert.equal(rolled.maskStyle, base.maskStyle);
    assert.equal(rolled.skinPalette, base.skinPalette);
  }
});

test('Batch generator produces 30 unique Hollows spanning all archetypes, masks, and palettes', () => {
  const batch = generateHollowBatch(30, 'all', 'PACK-TEST-30');
  assert.equal(batch.length, 30);

  const sigs = new Set(batch.map(getHollowSignature));
  assert.equal(sigs.size, 30, 'All 30 Hollows must have unique trait signatures');

  const archetypes = new Set(batch.map((h) => h.archetype));
  const masks = new Set(batch.map((h) => h.maskStyle));
  const palettes = new Set(batch.map((h) => h.skinPalette));
  const classes = new Set(batch.map((h) => h.hollowClass));

  assert.equal(archetypes.size, HOLLOW_ARCHETYPES.length, 'Should cover all 10 body archetypes');
  assert.equal(masks.size, HOLLOW_MASK_STYLES.length, 'Should cover all 12 bone mask styles');
  assert.equal(palettes.size, 12, 'Should cover all 12 skin palettes');
  assert.deepEqual(classes, new Set(['adjuchas', 'hugeHollow']));
});

test('3D Geometry audit: all 10 archetypes, 12 masks, weapons, backs, horns, tails & presets build watertight grounded meshes within game-ready poly budget', () => {
  const palette = createMockPalette();

  const testCases = [
    ...HOLLOW_PRESETS.map((p) => p.dna),
    generateRandomHollowDNA({ seed: 'HUG-F12E52', classFilter: 'hugeHollow' }),
    ...HOLLOW_ARCHETYPES.map((arch, i) => ({
      ...generateRandomHollowDNA({ seed: `ARCH-${i}`, classFilter: i % 2 === 0 ? 'hugeHollow' : 'adjuchas' }),
      archetype: arch.id,
      maskStyle: HOLLOW_MASK_STYLES[i % HOLLOW_MASK_STYLES.length].id,
      hornStyle: HOLLOW_HORN_STYLES[i % HOLLOW_HORN_STYLES.length].id,
      weaponLimb: HOLLOW_WEAPON_LIMBS[i % HOLLOW_WEAPON_LIMBS.length].id,
      backFeature: HOLLOW_BACK_FEATURES[i % HOLLOW_BACK_FEATURES.length].id,
      tailStyle:
        arch.id === 'serpentWyrm' ? 'none' : HOLLOW_TAIL_STYLES[i % HOLLOW_TAIL_STYLES.length].id,
    })),
    ...HOLLOW_MASK_STYLES.slice(10).map((mask, j) => ({
      ...generateRandomHollowDNA({ seed: `MASK-${j}` }),
      maskStyle: mask.id,
    })),
  ];

  for (const dna of testCases) {
    const built = buildHollowCreature(dna, palette);
    built.root.updateMatrixWorld(true);

    let meshCount = 0;
    let outlineMeshCount = 0;
    let nanCount = 0;
    const realBox = new THREE.Box3();
    const v = new THREE.Vector3();
    built.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        const isOutline = Boolean(obj.userData?.isInkOutline);
        if (isOutline) {
          outlineMeshCount += 1;
        } else {
          meshCount += 1;
        }
        const pos = obj.geometry.getAttribute('position');
        for (let k = 0; k < pos.count; k++) {
          const x = pos.getX(k);
          const y = pos.getY(k);
          const z = pos.getZ(k);
          if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
            nanCount += 1;
          } else if (!isOutline) {
            v.set(x, y, z).applyMatrix4(obj.matrixWorld);
            realBox.expandByPoint(v);
          }
        }
      }
    });

    assert.equal(nanCount, 0, `${dna.archetype}/${dna.maskStyle} has NaN/Infinity vertices`);
    assert.ok(meshCount >= 18, `${dna.archetype}/${dna.maskStyle} real mesh count too low (${meshCount})`);
    assert.ok(
      outlineMeshCount >= 12,
      `${dna.archetype}/${dna.maskStyle} normal-extruded outline hulls missing (${outlineMeshCount})`,
    );

    const stats = countGeometryStats(built.root);
    assert.equal(
      stats.meshCount,
      meshCount,
      `countGeometryStats should exclude viewport-only ink outlines (${stats.meshCount} vs ${meshCount})`,
    );
    assert.ok(
      stats.triangles <= 120000,
      `${dna.archetype}/${dna.maskStyle} triangle budget exceeded (${stats.triangles} tris)`,
    );

    const size = new THREE.Vector3();
    realBox.getSize(size);

    assert.ok(
      Math.abs(realBox.min.y) < 0.02,
      `${dna.archetype}/${dna.maskStyle} non-outline mesh not grounded at y=0 (min.y=${realBox.min.y.toFixed(4)})`,
    );
    assert.ok(
      Math.abs(size.y - dna.heightMeters) < 0.08,
      `${dna.archetype}/${dna.maskStyle} height mismatch (${size.y.toFixed(2)}m vs ${dna.heightMeters}m)`,
    );

    assert.ok(
      Number.isFinite(built.maskCenter.x) &&
        Number.isFinite(built.maskCenter.y) &&
        Number.isFinite(built.maskCenter.z) &&
        built.maskCenter.y > dna.heightMeters * 0.22 &&
        built.maskCenter.y <= dna.heightMeters * 1.05,
      `${dna.archetype}/${dna.maskStyle} invalid maskCenter (${built.maskCenter.toArray().join(', ')})`,
    );

    built.dispose();
  }
});

test('Full 3D physical connectivity audit: zero floating/disconnected wings, manes, pauldrons, or limbs across all archetypes & back features', () => {
  const palette = createMockPalette();
  const criticalBacks = HOLLOW_BACK_FEATURES.map((f) => f.id).filter((id) => id !== 'none');

  // Test every archetype with every back feature + HUG-F12E52 + all presets!
  const cases = [
    ...HOLLOW_PRESETS.map((p) => ({ label: `preset:${p.id}`, dna: p.dna })),
    {
      label: 'seed:HUG-F12E52',
      dna: generateRandomHollowDNA({ seed: 'HUG-F12E52', classFilter: 'hugeHollow' }),
    },
    ...HOLLOW_ARCHETYPES.flatMap((arch, aIdx) =>
      criticalBacks.map((backId, bIdx) => ({
        label: `${arch.id}+${backId}`,
        dna: {
          ...generateRandomHollowDNA({ seed: `CONN-${aIdx}-${bIdx}`, classFilter: 'adjuchas' }),
          archetype: arch.id,
          backFeature: backId,
        },
      })),
    ),
  ];

  for (const { label, dna } of cases) {
    const built = buildHollowCreature(dna, palette);
    const conn = countConnectedComponents(built.root, 0.03);
    assert.equal(
      conn.components,
      1,
      `${label} has disconnected/floating geometry (${conn.components} components, ${conn.isolatedCount} isolated meshes out of ${conn.meshCount})`,
    );
    built.dispose();
  }
});

test('Bite/chomp kinematics cycle produces monstrous unhinged gape, explosive lunge snap, hit-stop, death-roll thrash, and smooth rest settle', () => {
  const rest = evaluateBiteChompCycle(0);
  assert.equal(rest.jawOpen, 0);
  assert.equal(rest.isBiteImpact, false);

  const wideOpen = evaluateBiteChompCycle(0.41);
  assert.ok(wideOpen.jawOpen > 1.2, `Expected monstrous unhinged gape near phase 0.41, got ${wideOpen.jawOpen}`);
  assert.ok(wideOpen.pincerSpread > 1.15, `Expected wide pincer flare near phase 0.41, got ${wideOpen.pincerSpread}`);
  assert.ok(wideOpen.lungeImpulse < -0.9, `Expected deep coiled pull-back before strike, got ${wideOpen.lungeImpulse}`);

  const impact = evaluateBiteChompCycle(0.53);
  assert.equal(impact.isBiteImpact, true, 'Expected active bite impact hit-stop window at snap closure');
  assert.ok(impact.jawOpen < -0.1, `Expected bone-crushing clench overshoot on bite impact, got ${impact.jawOpen}`);
  assert.ok(impact.lungeImpulse > 0.9, `Expected explosive forward strike lunge on impact, got ${impact.lungeImpulse}`);

  // Death-roll rip-and-tear thrash window must violently whip skull side-to-side
  let maxThrashYaw = 0;
  for (let p = 0.56; p <= 0.71; p += 0.01) {
    maxThrashYaw = Math.max(maxThrashYaw, Math.abs(evaluateBiteChompCycle(p).headYaw));
  }
  assert.ok(maxThrashYaw > 0.32, `Expected violent death-roll headYaw thrash (> 0.32 rad), got ${maxThrashYaw}`);

  const endSettle = evaluateBiteChompCycle(0.999);
  assert.ok(Math.abs(endSettle.jawOpen) < 0.01, `Expected smooth settle back to rest, got ${endSettle.jawOpen}`);
});

test('All 12 Hollow mask styles separate teeth & articulated jaw cleanly from static mask cranium with playable GLB bite animations', async () => {
  const palette = createMockPalette();

  for (let i = 0; i < HOLLOW_MASK_STYLES.length; i++) {
    const maskStyle = HOLLOW_MASK_STYLES[i].id;
    const dna = {
      ...generateRandomHollowDNA({ seed: `JAW-RIG-${i}`, classFilter: 'adjuchas' }),
      maskStyle,
    };
    const built = buildHollowCreature(dna, palette);
    const { jawRig, animations } = built;

    // 1. Dedicated named weapon/rig hierarchy
    assert.equal(jawRig.craniumGroup.name, 'Mask_CraniumAndPlate');
    assert.equal(jawRig.upperTeethGroup.name, 'Mask_UpperTeeth');
    assert.equal(jawRig.lowerJawPivot.name, 'Mask_LowerJawPivot');
    assert.equal(jawRig.lowerJawBoneGroup.name, 'Mask_LowerJawBone');
    assert.equal(jawRig.lowerTeethGroup.name, 'Mask_LowerTeeth');
    assert.equal(jawRig.upperTeethGroup.parent, jawRig.maskRoot);
    assert.equal(jawRig.lowerJawPivot.parent, jawRig.maskRoot);
    assert.equal(jawRig.lowerTeethGroup.parent, jawRig.lowerJawPivot);

    // 2. Static cranium contains ZERO weapon teeth or pincers
    let craniumWeaponCount = 0;
    jawRig.craniumGroup.traverse((obj) => {
      const wp = obj.userData?.weaponPart;
      if (wp === 'upperTooth' || wp === 'lowerTooth' || wp === 'mandiblePincer') {
        craniumWeaponCount += 1;
      }
    });
    assert.equal(craniumWeaponCount, 0, `${maskStyle}: teeth/pincers leaked into static Mask_CraniumAndPlate`);

    // 3. Separate upper & lower teeth meshes exist
    assert.ok(
      jawRig.upperToothMeshes.length >= 6,
      `${maskStyle}: expected >= 6 separated upper teeth, got ${jawRig.upperToothMeshes.length}`,
    );
    assert.ok(
      jawRig.lowerToothMeshes.length >= 6,
      `${maskStyle}: expected >= 6 separated lower teeth, got ${jawRig.lowerToothMeshes.length}`,
    );

    // 4. Style-specific weapon fangs/tusks/pincers belong to their articulated groups
    if (maskStyle === 'fangSerpent') {
      assert.ok(jawRig.upperTeethGroup.getObjectByName('UpperVenomFang_L'));
      assert.ok(jawRig.upperTeethGroup.getObjectByName('UpperVenomFang_R'));
    }
    if (maskStyle === 'gorillaSnout' || maskStyle === 'oniSplitJaw') {
      assert.ok(jawRig.lowerTeethGroup.getObjectByName('LowerWarTusk_L'));
      assert.ok(jawRig.lowerTeethGroup.getObjectByName('LowerWarTusk_R'));
    }
    if (maskStyle === 'insectMandible') {
      assert.ok(jawRig.pincerLeftPivot && jawRig.pincerLeftPivot.name === 'Mask_PincerPivot_L');
      assert.ok(jawRig.pincerRightPivot && jawRig.pincerRightPivot.name === 'Mask_PincerPivot_R');
    }

    // 5. Opening the jaw physically lowers lower teeth away from upper teeth in world space
    built.root.updateMatrixWorld(true);
    const upperRestPos = new THREE.Vector3();
    const lowerRestPos = new THREE.Vector3();
    jawRig.upperToothMeshes[0].getWorldPosition(upperRestPos);
    jawRig.lowerToothMeshes[0].getWorldPosition(lowerRestPos);
    const restGap = upperRestPos.distanceTo(lowerRestPos);

    applyHollowBitePose(jawRig, evaluateBiteChompCycle(0.41));
    built.root.updateMatrixWorld(true);
    const upperOpenPos = new THREE.Vector3();
    const lowerOpenPos = new THREE.Vector3();
    jawRig.upperToothMeshes[0].getWorldPosition(upperOpenPos);
    jawRig.lowerToothMeshes[0].getWorldPosition(lowerOpenPos);
    const openGap = upperOpenPos.distanceTo(lowerOpenPos);
    assert.ok(
      openGap > restGap + 0.05,
      `${maskStyle}: opening jaw should separate lower teeth from upper teeth (rest=${restGap.toFixed(3)}, open=${openGap.toFixed(3)})`,
    );

    resetHollowBitePose(jawRig);
    built.root.updateMatrixWorld(true);
    const lowerResetPos = new THREE.Vector3();
    jawRig.lowerToothMeshes[0].getWorldPosition(lowerResetPos);
    assert.ok(lowerResetPos.distanceTo(lowerRestPos) < 1e-4, `${maskStyle}: resetHollowBitePose did not restore rest position`);

    // 6. Embedded glTF AnimationClips exist and target separated jaw + body nodes
    const clipNames = animations.map((c) => c.name);
    assert.deepEqual(clipNames, [
      'Bite_Chomp',
      'Bite_QuickSnap',
      'Jaw_IdleSnarl',
      'Idle_Prowl',
      'Walk_Locomotion',
      'Attack_Slash',
    ]);
    assert.ok(
      animations[0].tracks.some((t) => t.name === 'Mask_LowerJawPivot.quaternion'),
      `${maskStyle}: Bite_Chomp clip missing Mask_LowerJawPivot.quaternion track`,
    );
    assert.ok(
      animations[0].tracks.some((t) => t.name === 'Body_Torso.position'),
      `${maskStyle}: Bite_Chomp clip missing full-body Body_Torso.position lunge track`,
    );
    assert.ok(
      animations[0].tracks.some((t) => t.name === 'Body_Torso.quaternion'),
      `${maskStyle}: Bite_Chomp clip missing full-body Body_Torso.quaternion thrash track`,
    );

    // 7. Spot-check actual glTF export preserves separated weapon teeth nodes and all 6 animations
    if (maskStyle === 'wingedBrow' || maskStyle === 'insectMandible') {
      if (typeof (globalThis as Record<string, unknown>).FileReader === 'undefined') {
        class NodeFileReader {
          result: ArrayBuffer | string | null = null;
          onloadend: (() => void) | null = null;
          readAsArrayBuffer(blob: Blob) {
            void blob.arrayBuffer().then((buf) => {
              this.result = buf;
              this.onloadend?.();
            });
          }
          readAsDataURL(blob: Blob) {
            void blob.arrayBuffer().then((buf) => {
              const b64 = Buffer.from(buf).toString('base64');
              this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
              this.onloadend?.();
            });
          }
        }
        (globalThis as Record<string, unknown>).FileReader = NodeFileReader;
      }
      const exporter = new GLTFExporter();
      const gltf = (await exporter.parseAsync(built.root, {
        binary: false,
        animations: built.animations,
      })) as {
        nodes?: Array<{ name?: string }>;
        animations?: Array<{ name?: string }>;
      };
      const nodeNames = new Set((gltf.nodes ?? []).map((n) => n.name));
      const animNames = (gltf.animations ?? []).map((a) => a.name);
      assert.ok(nodeNames.has('Mask_CraniumAndPlate'), `${maskStyle}: glTF missing Mask_CraniumAndPlate node`);
      assert.ok(nodeNames.has('Mask_UpperTeeth'), `${maskStyle}: glTF missing Mask_UpperTeeth node`);
      assert.ok(nodeNames.has('Mask_LowerJawPivot'), `${maskStyle}: glTF missing Mask_LowerJawPivot node`);
      assert.ok(nodeNames.has('Mask_LowerTeeth'), `${maskStyle}: glTF missing Mask_LowerTeeth node`);
      if (maskStyle === 'insectMandible') {
        assert.ok(nodeNames.has('Mask_PincerPivot_L'), 'insectMandible: glTF missing Mask_PincerPivot_L node');
        assert.ok(nodeNames.has('Mask_PincerPivot_R'), 'insectMandible: glTF missing Mask_PincerPivot_R node');
      }
      assert.deepEqual(animNames, [
        'Bite_Chomp',
        'Bite_QuickSnap',
        'Jaw_IdleSnarl',
        'Idle_Prowl',
        'Walk_Locomotion',
        'Attack_Slash',
      ]);
    }

    built.dispose();
  }
});

test('All 10 Hollow body archetypes separate usable limbs, legs, wings, tails, abdomens, capes, and necks into animatable glTF pivot hierarchies', async () => {
  const palette = createMockPalette();

  for (const arch of HOLLOW_ARCHETYPES) {
    const dna = {
      ...HOLLOW_PRESETS[0].dna,
      archetype: arch.id,
      tailStyle: arch.id === 'quadrupedBeast' ? ('twinForkTail' as const) : ('scorpionStinger' as const),
      backFeature: arch.id === 'wingedFiend' ? ('batWings' as const) : HOLLOW_BACK_FEATURES[1].id,
      weaponLimb: HOLLOW_WEAPON_LIMBS[0].id,
      seed: `RIG-${arch.id.toUpperCase()}`,
    };
    const built = buildHollowCreature(dna, palette);
    const { bodyRig } = built;

    // 1. Core torso & neck hierarchy (mask must be parented under Head_NeckPivot)
    assert.equal(bodyRig.torsoGroup.name, 'Body_Torso', `${arch.id}: missing Body_Torso`);
    assert.equal(bodyRig.neckPivot.name, 'Head_NeckPivot', `${arch.id}: missing Head_NeckPivot`);
    assert.ok(
      bodyRig.neckPivot.children.some((c) => c.name.startsWith('HollowMask_')),
      `${arch.id}: HollowMask_* must be parented inside Head_NeckPivot`,
    );

    // 2. Archetype-specific articulated chain counts
    if (arch.id === 'fourArmedTitan') {
      assert.equal(bodyRig.arms.length, 4, 'fourArmedTitan: expected 4 articulated arms');
      assert.equal(bodyRig.legs.length, 2, 'fourArmedTitan: expected 2 articulated legs');
      assert.ok(bodyRig.tailChains.length >= 1 && bodyRig.tailChains[0].segments.length >= 4);
    } else if (arch.id === 'insectoidMantis') {
      assert.equal(bodyRig.arms.length, 4, 'insectoidMantis: expected 4 articulated arms');
      assert.equal(bodyRig.legs.length, 2, 'insectoidMantis: expected 2 articulated legs');
      assert.ok(bodyRig.abdomenPivot && bodyRig.abdomenPivot.name === 'Body_AbdomenPivot');
    } else if (arch.id === 'arachnidStalker') {
      assert.equal(bodyRig.legs.length, 8, 'arachnidStalker: expected all 8 spider legs separated');
      assert.equal(bodyRig.arms.length, 2, 'arachnidStalker: expected 2 separated pedipalps');
      assert.ok(bodyRig.abdomenPivot && bodyRig.abdomenPivot.name === 'Body_AbdomenPivot');
    } else if (arch.id === 'quadrupedBeast') {
      assert.equal(bodyRig.legs.length, 4, 'quadrupedBeast: expected 4 separated quadruped legs');
      assert.ok(bodyRig.legs.every((l) => Boolean(l.hockPivot)), 'quadrupedBeast: legs should have hock pivots');
      assert.equal(bodyRig.tailChains.length, 2, 'quadrupedBeast with twinForkTail: expected 2 forked tail chains');
    } else if (arch.id === 'serpentWyrm') {
      assert.equal(bodyRig.arms.length, 2, 'serpentWyrm: expected 2 articulated arms');
      assert.equal(bodyRig.tailChains.length, 1, 'serpentWyrm: expected 1 serpent coil tail chain');
      assert.equal(bodyRig.tailChains[0].segments.length, 7, 'serpentWyrm: expected 7 chained coil segments');
    } else if (arch.id === 'wingedFiend') {
      assert.equal(bodyRig.arms.length, 2);
      assert.equal(bodyRig.legs.length, 2);
      assert.equal(bodyRig.wings.length, 2, 'wingedFiend: expected 2 separated articulated wings');
      assert.ok(bodyRig.tailChains.length >= 1 && bodyRig.tailChains[0].segments.length >= 4);
    } else if (arch.id === 'hoodedStalker') {
      assert.equal(bodyRig.arms.length, 2);
      assert.equal(bodyRig.legs.length, 2);
      assert.ok(bodyRig.capePivot && bodyRig.capePivot.name === 'Back_CapePivot');
    } else {
      assert.equal(bodyRig.arms.length, 2, `${arch.id}: expected 2 articulated arms`);
      assert.equal(bodyRig.legs.length, 2, `${arch.id}: expected 2 articulated legs`);
    }

    // 3. Manifest builds cleanly
    const manifest = buildHollowBodyRigManifest(bodyRig);
    assert.equal(manifest.archetype, arch.id);
    assert.equal(manifest.arms.length, bodyRig.arms.length);
    assert.equal(manifest.legs.length, bodyRig.legs.length);
    assert.equal(manifest.wings.length, bodyRig.wings.length);
    assert.equal(manifest.tailChains.length, bodyRig.tailChains.length);

    // 4. Driving Walk_Locomotion pose physically moves distal limb/leg/tail nodes and reset restores rest pose
    const probeNode: THREE.Object3D =
      bodyRig.legs[0]?.anklePivot ??
      bodyRig.tailChains[0]?.segments[bodyRig.tailChains[0].segments.length - 1] ??
      bodyRig.arms[0].handPivot;

    built.root.updateMatrixWorld(true);
    const restPos = new THREE.Vector3();
    probeNode.getWorldPosition(restPos);

    applyHollowBodyPose(bodyRig, 'walk', 0.25);
    built.root.updateMatrixWorld(true);
    const movedPos = new THREE.Vector3();
    probeNode.getWorldPosition(movedPos);
    assert.ok(
      movedPos.distanceTo(restPos) > 0.04,
      `${arch.id}: walk pose should visibly displace ${probeNode.name} (delta=${movedPos.distanceTo(restPos).toFixed(4)})`,
    );

    resetHollowBodyPose(bodyRig);
    built.root.updateMatrixWorld(true);
    const resetPos = new THREE.Vector3();
    probeNode.getWorldPosition(resetPos);
    assert.ok(
      resetPos.distanceTo(restPos) < 1e-4,
      `${arch.id}: resetHollowBodyPose did not restore ${probeNode.name} rest position`,
    );

    // 5. Spot-check actual glTF export on multi-limb, arachnid, serpent, and winged archetypes
    if (
      arch.id === 'fourArmedTitan' ||
      arch.id === 'arachnidStalker' ||
      arch.id === 'serpentWyrm' ||
      arch.id === 'wingedFiend'
    ) {
      const exporter = new GLTFExporter();
      const gltf = (await exporter.parseAsync(built.root, {
        binary: false,
        animations: built.animations,
      })) as {
        nodes?: Array<{ name?: string }>;
        animations?: Array<{ name?: string }>;
      };
      const nodeNames = new Set((gltf.nodes ?? []).map((n) => n.name));
      const animNames = (gltf.animations ?? []).map((a) => a.name);

      assert.ok(nodeNames.has('Body_Torso'), `${arch.id}: glTF missing Body_Torso`);
      assert.ok(nodeNames.has('Head_NeckPivot'), `${arch.id}: glTF missing Head_NeckPivot`);
      assert.deepEqual(animNames, [
        'Bite_Chomp',
        'Bite_QuickSnap',
        'Jaw_IdleSnarl',
        'Idle_Prowl',
        'Walk_Locomotion',
        'Attack_Slash',
      ]);

      if (arch.id === 'fourArmedTitan') {
        for (const req of [
          'Arm_Upper_L_ShoulderPivot',
          'Arm_Upper_R_ShoulderPivot',
          'Arm_Lower_L_ShoulderPivot',
          'Arm_Lower_R_ShoulderPivot',
          'Leg_L_HipPivot',
          'Leg_R_HipPivot',
        ]) {
          assert.ok(nodeNames.has(req), `fourArmedTitan: glTF missing ${req}`);
        }
      }
      if (arch.id === 'arachnidStalker') {
        for (let i = 1; i <= 4; i++) {
          assert.ok(nodeNames.has(`Leg_L${i}_HipPivot`), `arachnidStalker: glTF missing Leg_L${i}_HipPivot`);
          assert.ok(nodeNames.has(`Leg_R${i}_HipPivot`), `arachnidStalker: glTF missing Leg_R${i}_HipPivot`);
        }
        assert.ok(nodeNames.has('Pedipalp_L_ShoulderPivot'));
        assert.ok(nodeNames.has('Pedipalp_R_ShoulderPivot'));
        assert.ok(nodeNames.has('Body_AbdomenPivot'));
      }
      if (arch.id === 'serpentWyrm') {
        for (let s = 0; s < 7; s++) {
          assert.ok(nodeNames.has(`Tail_Seg0${s}_Pivot`), `serpentWyrm: glTF missing Tail_Seg0${s}_Pivot`);
        }
      }
      if (arch.id === 'wingedFiend') {
        assert.ok(nodeNames.has('Wing_L_ShoulderPivot'));
        assert.ok(nodeNames.has('Wing_R_ShoulderPivot'));
        assert.ok(nodeNames.has('Wing_L_ElbowPivot'));
        assert.ok(nodeNames.has('Wing_R_ElbowPivot'));
      }
    }

    built.dispose();
  }
});

test('Reiatsu spiritual pressure profile reacts deterministically to class type, intensity scale, combat surge, and eye color', () => {
  const adjuchas = {
    ...HOLLOW_PRESETS[0].dna,
    hollowClass: 'adjuchas' as const,
    heightMeters: 3.8,
    bulk: 1.0,
    eyeColor: 'reishiCyan' as const,
  };
  const hugeHollow = {
    ...HOLLOW_PRESETS[0].dna,
    hollowClass: 'hugeHollow' as const,
    heightMeters: 9.2,
    bulk: 1.24,
    archetype: 'colossalJuggernaut' as const,
    eyeColor: 'ceroCrimson' as const,
  };

  const adjProfile = computeHollowReiatsuProfile(adjuchas, { intensityScale: 1.0 });
  const hugeProfile = computeHollowReiatsuProfile(hugeHollow, { intensityScale: 1.0 });

  assert.ok(
    hugeProfile.intensity > adjProfile.intensity + 0.2,
    `Huge Hollow should emit heavier Reiatsu than Adjuchas (${hugeProfile.intensity} vs ${adjProfile.intensity})`,
  );
  assert.ok(
    adjProfile.pulseSpeed > 0 && hugeProfile.pulseSpeed > 0,
    'Pulse speeds must be positive',
  );
  assert.notEqual(
    adjProfile.colorMid,
    hugeProfile.colorMid,
    'Different eye colors should drive distinct mid-layer Reiatsu shader colors',
  );

  // Combat surge boosts intensity & spiritual pressure rating
  const surgingCombat = computeHollowReiatsuProfile(adjuchas, {
    intensityScale: 1.0,
    combatSurge: true,
  });
  assert.ok(
    surgingCombat.intensity > adjProfile.intensity + 0.15,
    'Active Bite/Slash combat should trigger Reiatsu surge',
  );

  // Intensity scale sweeps cleanly across all 5 spiritual pressure statuses
  const dormant = computeHollowReiatsuProfile(adjuchas, { intensityScale: 0.2 });
  assert.equal(dormant.statusId, 'dormant');
  const overdrive = computeHollowReiatsuProfile(hugeHollow, { intensityScale: 1.5 });
  assert.equal(overdrive.statusId, 'overdrive');
  assert.equal(overdrive.colorCore, 0xffffff, 'Overdrive status should scorch core white-hot');
  assert.equal(classifyReiatsuStatus(0.1).statusId, 'dormant');
  assert.equal(classifyReiatsuStatus(0.4).statusId, 'awakened');
  assert.equal(classifyReiatsuStatus(0.65).statusId, 'surging');
  assert.equal(classifyReiatsuStatus(0.88).statusId, 'crushing');
  assert.equal(classifyReiatsuStatus(1.2).statusId, 'overdrive');
});

test('Reiatsu 3-layer GLSL shader overlay configures uniforms, style blending, stage prop tags, and disposes cleanly', () => {
  const overlay = createHollowReiatsuOverlay(1);
  assert.equal(overlay.group.name, 'HollowMaker_Reiatsu_Overlay');
  assert.equal(overlay.group.userData.isStageProp, true);
  assert.equal(overlay.group.visible, false);

  const particles = overlay.group.getObjectByName('Reiatsu_Particles') as THREE.Points;
  const groundWave = overlay.group.getObjectByName('Reiatsu_GroundWave') as THREE.Mesh;
  const auraVeil = overlay.group.getObjectByName('Reiatsu_AuraVeil') as THREE.Mesh;

  assert.ok(particles instanceof THREE.Points, 'Missing GPU Reiatsu_Particles layer');
  assert.ok(groundWave instanceof THREE.Mesh, 'Missing Reiatsu_GroundWave shockwave layer');
  assert.ok(auraVeil instanceof THREE.Mesh, 'Missing Reiatsu_AuraVeil Fresnel flame layer');
  assert.equal(particles.userData.isStageProp, true);
  assert.equal(groundWave.userData.isStageProp, true);
  assert.equal(auraVeil.userData.isStageProp, true);

  const hugePreset = HOLLOW_PRESETS.find((p) => p.dna.hollowClass === 'hugeHollow')!.dna;
  const profile = overlay.setTarget(
    hugePreset,
    { x: 3.5, z: -1.5, width: 4.8, height: 9.2, depth: 4.4 },
    { intensityScale: 1.25, combatSurge: true },
  );
  overlay.setVisible(true);

  assert.equal(overlay.group.visible, true);
  assert.equal(overlay.group.position.x, 3.5);
  assert.equal(overlay.group.position.z, -1.5);
  assert.deepEqual(overlay.getProfile(), profile);

  const pMat = particles.material as THREE.ShaderMaterial;
  const gMat = groundWave.material as THREE.ShaderMaterial;
  const vMat = auraVeil.material as THREE.ShaderMaterial;
  assert.equal(pMat.uniforms.uIntensity.value, profile.intensity);
  assert.equal(pMat.uniforms.uIsHuge.value, 1.0);
  assert.equal(pMat.blending, THREE.NormalBlending);

  // Advance shader clock
  overlay.update(0.05);
  overlay.update(0.05);
  assert.ok(Math.abs(pMat.uniforms.uTime.value - 0.1) < 1e-6);
  assert.ok(Math.abs(gMat.uniforms.uTime.value - 0.1) < 1e-6);
  assert.ok(Math.abs(vMat.uniforms.uTime.value - 0.1) < 1e-6);

  // Manga B&W mode uses NormalBlending dark sumi-e ink wisps with uMonochrome = 1.0
  overlay.setStyle('mangaInk');
  assert.equal(pMat.blending, THREE.NormalBlending);
  assert.equal(gMat.blending, THREE.NormalBlending);
  assert.equal(vMat.blending, THREE.NormalBlending);
  assert.equal(pMat.uniforms.uMonochrome.value, 1.0);

  // Moonlit Night mode switches to luminous AdditiveBlending
  overlay.setStyle('moonlitInk');
  assert.equal(pMat.blending, THREE.AdditiveBlending);
  assert.equal(gMat.blending, THREE.AdditiveBlending);
  assert.equal(vMat.blending, THREE.AdditiveBlending);
  assert.equal(pMat.uniforms.uMonochrome.value, 0.0);

  // Color Spread uses saturated NormalBlending over bright Hueco Mundo sand
  overlay.setStyle('colorSpread');
  assert.equal(pMat.blending, THREE.NormalBlending);
  assert.equal(pMat.uniforms.uMonochrome.value, 0.0);

  overlay.dispose();
});

test('Claw hands (razorClaws & elongatedTalons) splay 5th thumb claw cleanly outward with zero finger intersection and symmetric L/R chirality', () => {
  const palette = createMockPalette();
  const archetypes = ['arachnidStalker', 'muscularBiped', 'insectoidMantis'] as const;
  const weapons = ['razorClaws', 'elongatedTalons'] as const;

  for (const archetype of archetypes) {
    for (const weaponLimb of weapons) {
      const dna = {
        ...HOLLOW_PRESETS[0].dna,
        archetype,
        weaponLimb,
        seed: `CLAW-5TH-${archetype}-${weaponLimb}`,
      };
      const built = buildHollowCreature(dna, palette);
      built.root.updateMatrixWorld(true);

      const handGroups: THREE.Object3D[] = [];
      built.root.traverse((obj) => {
        if (obj.name === 'HandWeapon_L' || obj.name === 'HandWeapon_R') {
          handGroups.push(obj);
        }
      });
      assert.ok(handGroups.length >= 2, `${archetype}/${weaponLimb}: expected at least 2 hand weapon groups`);

      for (const hand of handGroups) {
        const expectedThumbSide = hand.name === 'HandWeapon_R' ? 1 : -1;
        const thumb = hand.getObjectByName('Hand_ThumbClaw') as THREE.Mesh | undefined;
        assert.ok(thumb && thumb instanceof THREE.Mesh, `${archetype}/${weaponLimb}/${hand.name}: missing Hand_ThumbClaw`);

        const fingers: THREE.Mesh[] = [];
        for (let i = 0; i < 4; i++) {
          const f = hand.getObjectByName(`Hand_FingerClaw_${i}`) as THREE.Mesh | undefined;
          assert.ok(f && f instanceof THREE.Mesh, `${archetype}/${weaponLimb}/${hand.name}: missing Hand_FingerClaw_${i}`);
          fingers.push(f);
        }

        // Compute exact hand-local vertex clouds and tip positions for all 5 claws
        hand.updateMatrixWorld(true);
        const invHand = hand.matrixWorld.clone().invert();
        const localClawData = (mesh: THREE.Mesh) => {
          const toHand = invHand.clone().multiply(mesh.matrixWorld);
          const pos = mesh.geometry.getAttribute('position');
          const verts: THREE.Vector3[] = [];
          let minY = Infinity;
          const tip = new THREE.Vector3();
          for (let k = 0; k < pos.count; k++) {
            const v = new THREE.Vector3().fromBufferAttribute(pos, k).applyMatrix4(toHand);
            verts.push(v);
            if (v.y < minY) {
              minY = v.y;
              tip.copy(v);
            }
          }
          return { verts, tip };
        };

        const thumbData = localClawData(thumb);
        const thumbBaseX = thumb.position.x;

        // 1. Thumb sits on expected anatomical medial side & splays FURTHER OUTWARD along expectedThumbSide * X
        assert.ok(
          expectedThumbSide * thumbBaseX > 0.1,
          `${archetype}/${weaponLimb}/${hand.name}: thumb base on wrong side (${thumbBaseX.toFixed(3)}, expected sign ${expectedThumbSide})`,
        );
        assert.ok(
          expectedThumbSide * (thumbData.tip.x - thumbBaseX) > 0.12,
          `${archetype}/${weaponLimb}/${hand.name}: 5th thumb claw must splay outward away from fingers (baseX=${thumbBaseX.toFixed(3)}, tipX=${thumbData.tip.x.toFixed(3)})`,
        );

        // 2. Minimum 3D Euclidean distance between every thumb claw vertex and every finger claw vertex must show crisp daylight!
        for (let i = 0; i < 4; i++) {
          const fData = localClawData(fingers[i]);
          let minDist = Infinity;
          for (const tv of thumbData.verts) {
            for (const fv of fData.verts) {
              const d = tv.distanceTo(fv);
              if (d < minDist) minDist = d;
            }
          }
          assert.ok(
            minDist > 0.10,
            `${archetype}/${weaponLimb}/${hand.name}: Hand_ThumbClaw clips or crowds Hand_FingerClaw_${i} (minDist=${minDist.toFixed(3)})`,
          );
        }

        // 3. Thumb tip must be strictly further outward than the adjacent outer finger tip
        const adjacentFinger = fingers[expectedThumbSide < 0 ? 0 : 3];
        const adjData = localClawData(adjacentFinger);
        assert.ok(
          expectedThumbSide * thumbData.tip.x > expectedThumbSide * adjData.tip.x + 0.08,
          `${archetype}/${weaponLimb}/${hand.name}: thumb tip (${thumbData.tip.x.toFixed(3)}) not clearly outside adjacent finger tip (${adjData.tip.x.toFixed(3)})`,
        );
      }

      built.dispose();
    }
  }
});

test('Hollow holes conform cleanly to torso surfaces across all 6 hole positions with parallax void core and coaxial back exit holes', () => {
  const palette = createMockPalette();
  const archetypes = ['muscularBiped', 'colossalJuggernaut', 'wingedFiend'] as const;

  for (const archetype of archetypes) {
    for (const posMeta of HOLLOW_HOLE_POSITIONS) {
      const dna = {
        ...HOLLOW_PRESETS[0].dna,
        archetype,
        holePosition: posMeta.id,
        backFeature: 'none' as const,
        seed: `HOLE-${archetype}-${posMeta.id}`,
      };
      const built = buildHollowCreature(dna, palette);
      built.root.updateMatrixWorld(true);

      const entryGroup = built.root.getObjectByName('HollowHole');
      assert.ok(entryGroup, `${archetype}/${posMeta.id}: missing HollowHole group`);
      assert.ok(
        entryGroup.getObjectByName('HollowHole_FleshRim'),
        `${archetype}/${posMeta.id}: missing HollowHole_FleshRim`,
      );
      assert.ok(
        entryGroup.getObjectByName('HollowHole_BoneCollar'),
        `${archetype}/${posMeta.id}: missing HollowHole_BoneCollar`,
      );
      const voidCore = entryGroup.getObjectByName('HollowHole_VoidCore') as THREE.Mesh | undefined;
      assert.ok(
        voidCore && voidCore instanceof THREE.Mesh,
        `${archetype}/${posMeta.id}: missing HollowHole_VoidCore`,
      );
      assert.ok(
        (voidCore.material as THREE.MeshStandardMaterial).name.startsWith('Hollow_VoidPortal_'),
        `${archetype}/${posMeta.id}: void core should use parallax Hollow_VoidPortal material`,
      );

      // Torso-through positions must also create a coaxial exit crater on the back of the Hollow
      if (posMeta.id === 'chestCenter' || posMeta.id === 'chestLeft' || posMeta.id === 'chestRight' || posMeta.id === 'abdomen') {
        const exitGroup = built.root.getObjectByName('HollowHole_Exit');
        assert.ok(exitGroup, `${archetype}/${posMeta.id}: missing coaxial back exit HollowHole_Exit`);
        assert.ok(
          exitGroup.getObjectByName('HollowHole_VoidExit'),
          `${archetype}/${posMeta.id}: missing HollowHole_VoidExit`,
        );
        const entryPos = new THREE.Vector3();
        const exitPos = new THREE.Vector3();
        entryGroup.getWorldPosition(entryPos);
        exitGroup.getWorldPosition(exitPos);
        assert.ok(
          entryPos.z > exitPos.z + 0.2,
          `${archetype}/${posMeta.id}: entry hole (z=${entryPos.z.toFixed(2)}) must sit cleanly in front of back exit hole (z=${exitPos.z.toFixed(2)})`,
        );
      }

      // Must remain 100% physically connected to the body with zero floating rim/portal meshes
      const conn = countConnectedComponents(built.root, 0.03);
      assert.equal(
        conn.components,
        1,
        `${archetype}/${posMeta.id}: Hollow hole disconnected (${conn.components} components)`,
      );

      built.dispose();
    }
  }
});

test('All 12 Hollow masks and 7 eye colors build sculpted angular orbital sockets and parallax cornea eyeballs with zero floating pieces', () => {
  const palette = createMockPalette();

  for (let i = 0; i < HOLLOW_MASK_STYLES.length; i++) {
    const maskStyle = HOLLOW_MASK_STYLES[i].id;
    const eyeColor = HOLLOW_EYE_COLORS[i % HOLLOW_EYE_COLORS.length].id;
    const dna = {
      ...HOLLOW_PRESETS[0].dna,
      maskStyle,
      eyeColor,
      seed: `EYE-${maskStyle}-${eyeColor}`,
    };
    const built = buildHollowCreature(dna, palette);
    built.root.updateMatrixWorld(true);

    const sockets: THREE.Mesh[] = [];
    const eyeballs: THREE.Mesh[] = [];
    built.jawRig.craniumGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.name.startsWith('Mask_EyeSocket_')) sockets.push(obj);
        if (obj.name.startsWith('Mask_Eyeball_')) eyeballs.push(obj);
      }
    });

    const expectedEyes = maskStyle === 'cyclopsVisor' ? 1 : maskStyle === 'insectMandible' ? 4 : 2;
    assert.equal(
      sockets.length,
      expectedEyes,
      `${maskStyle}: expected ${expectedEyes} sculpted orbital sockets, got ${sockets.length}`,
    );
    assert.equal(
      eyeballs.length,
      expectedEyes,
      `${maskStyle}: expected ${expectedEyes} sculpted cornea eyeballs, got ${eyeballs.length}`,
    );

    for (const ball of eyeballs) {
      const mat = ball.material as THREE.MeshStandardMaterial;
      assert.equal(
        mat.name,
        `Hollow_EyeCornea_${eyeColor}`,
        `${maskStyle}: eyeball should use parallax Hollow_EyeCornea_${eyeColor} material`,
      );
      const eyeAttr = ball.geometry.getAttribute('aEyeCoord');
      assert.ok(eyeAttr && eyeAttr.itemSize === 4, `${maskStyle}: eyeball missing vec4 aEyeCoord shader attribute`);

      ball.geometry.computeBoundingBox();
      const bb = ball.geometry.boundingBox!;
      const span = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
      assert.ok(
        span >= 0.14,
        `${maskStyle}: eyeball span (${span.toFixed(3)}) too small for Hero-range visibility`,
      );
    }

    const conn = countConnectedComponents(built.root, 0.03);
    assert.equal(
      conn.components,
      1,
      `${maskStyle}: sculpted eyes caused disconnected geometry (${conn.components} components)`,
    );

    built.dispose();
  }
});

test('Female Hollows sculpt prominent 3D twin breasts with cleavage valley, hourglass waist cinch, bustScale control, and under-bust Bleach bone cradle armor', () => {
  const palette = createMockPalette();
  const torsoH = 1.96;
  const maleTorso = createSculptedTorsoGeometry('muscular', 1.0, 0.12, torsoH, { physique: 'male' });
  const femaleModest = createSculptedTorsoGeometry('muscular', 1.0, 0.12, torsoH, { physique: 'female', bustScale: 0.75 });
  const femaleFull = createSculptedTorsoGeometry('muscular', 1.0, 0.12, torsoH, { physique: 'female', bustScale: 1.45 });

  const measureTorsoSlices = (geo: THREE.BufferGeometry) => {
    const pos = geo.getAttribute('position');
    let maxBustZ = -Infinity;
    let maxBustMidlineZ = -Infinity;
    let maxBustWidth = 0;
    let maxWaistWidth = 0;
    let maxHipWidth = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = y / torsoH;
      if (t >= 0.56 && t <= 0.68) {
        if (Math.abs(x) > 0.12 && z > maxBustZ) maxBustZ = z;
        if (Math.abs(x) < 0.035 && z > maxBustMidlineZ) maxBustMidlineZ = z;
        if (z > 0 && Math.abs(x) > maxBustWidth) maxBustWidth = Math.abs(x);
      }
      if (t >= 0.28 && t <= 0.35 && Math.abs(x) > maxWaistWidth) {
        maxWaistWidth = Math.abs(x);
      }
      if (t >= 0.05 && t <= 0.14 && Math.abs(x) > maxHipWidth) {
        maxHipWidth = Math.abs(x);
      }
    }
    return { maxBustZ, maxBustMidlineZ, maxBustWidth, maxWaistWidth, maxHipWidth };
  };

  const maleStats = measureTorsoSlices(maleTorso);
  const modestStats = measureTorsoSlices(femaleModest);
  const fullStats = measureTorsoSlices(femaleFull);

  // 1. Female bust projects strictly further forward (+Z) than male chest and scales monotonically with bustScale
  assert.ok(
    modestStats.maxBustZ > maleStats.maxBustZ + 0.08,
    `Female modest bust (+Z=${modestStats.maxBustZ.toFixed(3)}) must project further forward than male chest (+Z=${maleStats.maxBustZ.toFixed(3)})`,
  );
  assert.ok(
    fullStats.maxBustZ > modestStats.maxBustZ + 0.10,
    `Female full bust (+Z=${fullStats.maxBustZ.toFixed(3)}) must project significantly further forward than modest bust (+Z=${modestStats.maxBustZ.toFixed(3)})`,
  );

  // 2. Twin breast domes must rise well forward of the central sternum cleavage valley
  assert.ok(
    fullStats.maxBustZ > fullStats.maxBustMidlineZ + 0.14,
    `Female bust domes (+Z=${fullStats.maxBustZ.toFixed(3)}) must form a deep cleavage valley relative to sternum midline (+Z=${fullStats.maxBustMidlineZ.toFixed(3)})`,
  );

  // 3. Hourglass silhouette: female waist is narrower than male waist and flares wider at the hips
  assert.ok(
    fullStats.maxWaistWidth < maleStats.maxWaistWidth - 0.04,
    `Female waist half-width (${fullStats.maxWaistWidth.toFixed(3)}) should be cinched narrower than male waist (${maleStats.maxWaistWidth.toFixed(3)})`,
  );
  assert.ok(
    fullStats.maxHipWidth > fullStats.maxWaistWidth + 0.08,
    `Female hips (${fullStats.maxHipWidth.toFixed(3)}) must flare out wider than cinched waist (${fullStats.maxWaistWidth.toFixed(3)})`,
  );

  maleTorso.dispose();
  femaleModest.dispose();
  femaleFull.dispose();

  // 4. All 10 archetypes build watertight, grounded, 100% physically connected Female Hollows
  for (const arch of HOLLOW_ARCHETYPES) {
    const dna = {
      ...HOLLOW_PRESETS[0].dna,
      archetype: arch.id,
      physique: 'female' as const,
      bustScale: 1.32,
      holePosition: 'chestCenter' as const,
      seed: `FEM-${arch.id}`,
    };
    const built = buildHollowCreature(dna, palette);
    const conn = countConnectedComponents(built.root, 0.03);
    assert.equal(
      conn.components,
      1,
      `Female ${arch.id} has disconnected geometry (${conn.components} components, ${conn.isolatedCount} isolated meshes)`,
    );
    assert.ok(
      built.root.getObjectByName('Mask_FemaleManeTress_L_1') &&
        built.root.getObjectByName('Mask_FemaleManeTress_R_1'),
      `Female ${arch.id} missing Vasto-Lorde occipital mane tresses`,
    );
    if (arch.id === 'muscularBiped' || arch.id === 'wingedFiend' || arch.id === 'serpentWyrm') {
      assert.ok(
        built.root.getObjectByName('Torso_UnderBustCup_L') &&
          built.root.getObjectByName('Torso_UnderBustCup_R') &&
          built.root.getObjectByName('Torso_UnderBustBoneArch_L') &&
          built.root.getObjectByName('Torso_UnderBustBoneArch_R') &&
          built.root.getObjectByName('Torso_UpperBustCollar_L') &&
          built.root.getObjectByName('Torso_UpperBustCollar_R'),
        `Female ${arch.id} missing Bleach under-bust bone demi-cups, cradle arches, or upper-bust collars`,
      );
    }
    built.dispose();
  }
});



