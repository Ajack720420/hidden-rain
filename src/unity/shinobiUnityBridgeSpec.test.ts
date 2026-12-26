import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  GRID_UNIT,
  HUMAN_REFERENCE_HEIGHT_M,
  MAJOR_VILLAGES,
  NARUTO_KIT_PIECES,
  STARTER_LAYOUTS,
} from '../naruto/narutoKitSpecs';
import {
  buildMasterUnityManifest,
  getUnityPuertsTemplateFiles,
  threeGridToUnityTransform,
  UNITY_BRIDGE_SCHEMA_VERSION,
} from './shinobiUnityBridgeSpec';

test('Three.js (glTF 2.0) to Unity (glTFast) placement transform is mathematically 1:1 across all rotations', () => {
  const testCells = [
    { gx: 0, gz: 0 },
    { gx: 2, gz: -3 },
    { gx: -4, gz: 1 },
    { gx: 3, gz: 5 },
  ];
  const sampleLocalPoint = new THREE.Vector3(1.75, 4.2, 2.35);

  for (const { gx, gz } of testCells) {
    for (const rot of [0, 1, 2, 3] as const) {
      // 1. World position in Three.js Right-Handed space
      const theta = (rot * Math.PI) / 2;
      const threeWorld = sampleLocalPoint
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), theta)
        .add(new THREE.Vector3(gx * GRID_UNIT, 0, gz * GRID_UNIT));

      // Standard glTFast X-axis handedness mirror of the assembled glTF scene: (-x, y, z)
      const expectedUnityWorld = new THREE.Vector3(-threeWorld.x, threeWorld.y, threeWorld.z);

      // 2. Local point imported by glTFast into Unity Left-Handed space: (-lx, ly, lz)
      const unityLocal = new THREE.Vector3(-sampleLocalPoint.x, sampleLocalPoint.y, sampleLocalPoint.z);
      const xf = threeGridToUnityTransform(gx, gz, rot, 'gltfast');

      // Unity Left-Handed clockwise rotation around +Y by alpha degrees:
      // ux' =  x*cos(a) + z*sin(a)
      // uz' = -x*sin(a) + z*cos(a)
      const alpha = (xf.rotationEulerDeg.y * Math.PI) / 180;
      const ux = unityLocal.x * Math.cos(alpha) + unityLocal.z * Math.sin(alpha) + xf.position.x;
      const uy = unityLocal.y + xf.position.y;
      const uz = -unityLocal.x * Math.sin(alpha) + unityLocal.z * Math.cos(alpha) + xf.position.z;

      assert.ok(
        Math.abs(ux - expectedUnityWorld.x) < 1e-6,
        `X mismatch for (${gx},${gz}) rot=${rot}: got ${ux}, expected ${expectedUnityWorld.x}`,
      );
      assert.ok(
        Math.abs(uy - expectedUnityWorld.y) < 1e-6,
        `Y mismatch for (${gx},${gz}) rot=${rot}: got ${uy}, expected ${expectedUnityWorld.y}`,
      );
      assert.ok(
        Math.abs(uz - expectedUnityWorld.z) < 1e-6,
        `Z mismatch for (${gx},${gz}) rot=${rot}: got ${uz}, expected ${expectedUnityWorld.z}`,
      );
      assert.deepEqual(xf.scale, { x: 1, y: 1, z: 1 });
    }
  }
});

test('Master Unity + Puerts manifest dynamically captures 100% of registered villages, pieces, and starter layouts', () => {
  const manifest = buildMasterUnityManifest();

  assert.equal(manifest.schemaVersion, UNITY_BRIDGE_SCHEMA_VERSION);
  assert.equal(manifest.coordinateSystem.gridUnitMeters, GRID_UNIT);
  assert.equal(manifest.coordinateSystem.humanReferenceHeightMeters, HUMAN_REFERENCE_HEIGHT_M);
  assert.deepEqual(manifest.coordinateSystem.bakedLocalScale, { x: 1, y: 1, z: 1 });

  assert.equal(manifest.totals.villages, MAJOR_VILLAGES.length);
  assert.equal(manifest.totals.pieces, NARUTO_KIT_PIECES.length);
  assert.equal(manifest.totals.layouts, Object.keys(STARTER_LAYOUTS).length);

  // Every piece must have a unique GLB relative path and exact (1,1,1) unity scale
  const glbPaths = new Set<string>();
  const pieceIds = new Set<string>();
  for (const p of manifest.pieces) {
    assert.ok(p.glbPath.endsWith('.glb'), `Expected .glb path for ${p.id}`);
    assert.ok(!glbPaths.has(p.glbPath), `Duplicate glbPath detected: ${p.glbPath}`);
    glbPaths.add(p.glbPath);
    pieceIds.add(p.id);
    assert.deepEqual(p.unityScale, { x: 1, y: 1, z: 1 });
    assert.ok(p.worldSizeMeters.width > 0 && p.worldSizeMeters.height > 0 && p.worldSizeMeters.depth > 0);
  }

  // Every starter layout piece must reference a valid catalog piece with precomputed Unity transform
  for (const layout of manifest.layouts) {
    assert.equal(layout.pieceCount, layout.pieces.length);
    for (const placed of layout.pieces) {
      assert.ok(pieceIds.has(placed.pieceId), `Layout ${layout.id} references unknown piece ${placed.pieceId}`);
      assert.deepEqual(placed.unityTransform.scale, { x: 1, y: 1, z: 1 });
      assert.equal(placed.unityTransform.position.y, 0);
      assert.ok([0, 90, 180, 270].includes(placed.unityTransform.rotationEulerDeg.y));
    }
  }
});

test('Unity + Puerts template bundle includes all required C#, Editor, TypeScript, and documentation files', () => {
  const files = getUnityPuertsTemplateFiles();
  const requiredPaths = [
    'Assets/Scripts/ShinobiGlbRuntimeBridge.cs',
    'Assets/Scripts/ShinobiPuertsBootstrap.cs',
    'Assets/Editor/ShinobiKitUnityImporter.cs',
    'ts/package.json',
    'ts/tsconfig.json',
    'ts/src/shinobiTypes.ts',
    'ts/src/shinobiCoords.ts',
    'ts/src/shinobiKitLoader.ts',
    'ts/src/shinobiMain.ts',
    'Assets/StreamingAssets/ShinobiKit/puerts/shinobiMain.mjs',
    'README_UNITY_PUERTS.md',
  ];
  for (const relPath of requiredPaths) {
    assert.ok(typeof files[relPath] === 'string' && files[relPath].length > 100, `Missing or empty template: ${relPath}`);
  }
});

test('Generated unity-puerts/ repo manifest and compiled shinobiMain.mjs boot and spawn a 1:1 layout end-to-end', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { pathToFileURL } = await import('node:url');

  const kitDir = path.join(process.cwd(), 'unity-puerts', 'Assets', 'StreamingAssets', 'ShinobiKit');
  const manifestPath = path.join(kitDir, 'shinobi_master_manifest.json');
  const puertsModulePath = path.join(kitDir, 'puerts', 'shinobiMain.mjs');

  assert.ok(fs.existsSync(manifestPath), `Expected generated manifest at ${manifestPath}`);
  assert.ok(fs.existsSync(puertsModulePath), `Expected compiled Puerts module at ${puertsModulePath}`);

  const rawManifest = fs.readFileSync(manifestPath, 'utf8');
  const parsed = JSON.parse(rawManifest);
  assert.equal(parsed.totals.pieces, NARUTO_KIT_PIECES.length);
  assert.equal(parsed.totals.villages, MAJOR_VILLAGES.length);
  assert.equal(parsed.totals.layouts, Object.keys(STARTER_LAYOUTS).length);

  // Execute the actual compiled Puerts ES module against a mock C# ShinobiGlbRuntimeBridge host
  const puertsMod = await import(pathToFileURL(puertsModulePath).href);
  const spawned: Array<{ pieceId: string; glbPath: string; x: number; y: number; z: number; rotY: number }> = [];
  const mockHost = {
    ReadMasterManifestJson: () => rawManifest,
    CreateContainer: (name: string) => ({ name, transform: { name } }),
    ClearContainer: () => {},
    SpawnPieceAsync: (
      pieceId: string,
      glbPath: string,
      _resourcePath: string,
      posX: number,
      posY: number,
      posZ: number,
      rotYDeg: number,
      _parent: unknown,
      onComplete: (go: unknown, err: string | null) => void,
    ) => {
      spawned.push({ pieceId, glbPath, x: posX, y: posY, z: posZ, rotY: rotYDeg });
      onComplete({ name: pieceId }, null);
    },
  };

  await puertsMod.bootstrapShinobiKit(mockHost, 'konohaGreatClansQuarter');
  const expectedCount = STARTER_LAYOUTS.konohaGreatClansQuarter.pieces.length;
  assert.equal(spawned.length, expectedCount);
  assert.ok(
    spawned.some((s) => s.pieceId === 'konohaUchihaClanHQ' && s.glbPath.includes('HiddenLeaf_Konoha/')),
    'Expected Uchiha Clan HQ to be spawned from HiddenLeaf_Konoha GLB path',
  );
  for (const s of spawned) {
    assert.equal(s.y, 0);
    assert.ok([0, 90, 180, 270].includes(s.rotY));
  }
});
