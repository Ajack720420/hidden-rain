import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyTerrainBrush,
  BLUEPRINT_SCHEMA_TYPE,
  buildUnityOpenWorldManifest,
  classifyPieceShadowTier,
  computeAssetShadowProfile,
  computeLinePlacements,
  createDefaultShadowConfig,
  createStarterOpenWorldProject,
  createTerrainFromTemplate,
  deserializeOpenWorldProject,
  encodeTerrainHeightmapRaw16,
  evaluateDistanceShadowCulling,
  expandLayoutStamp,
  exportOpenWorldToBlueprint,
  exportVillagePiecesToBlueprint,
  generateScatterPlacements,
  groupWorldIntoChunks,
  instantiateBlueprintOntoWorld,
  normalizeShadowConfig,
  parseBlueprintSchematicJson,
  sampleTerrainHeight,
  sampleTerrainLayer,
  serializeOpenWorldProject,
  worldAssetToUnityTransform,
} from './openWorldModel';

test('terrain templates create valid finite heightmaps with sculpted features', () => {
  const basin = createTerrainFromTemplate('rimmedBasin', 600, 97);
  const centerH = sampleTerrainHeight(basin, 0, 0);
  const northCliffH = sampleTerrainHeight(basin, 0, -275);
  assert.equal(centerH, 0, 'Center of rimmed basin should start flat for district building');
  assert.ok(northCliffH > 25, `North ridge should be elevated cliff, got ${northCliffH}`);

  const river = createTerrainFromTemplate('riverValley', 600, 97);
  const riverBedH = sampleTerrainHeight(river, 0, 36);
  assert.ok(
    riverBedH < river.waterLevel,
    `River valley should carve below waterLevel (${river.waterLevel}), got ${riverBedH}`,
  );
});

test('terrain brushes raise, lower, flatten, smooth, carve rivers, and paint roads accurately', () => {
  const terrain = createTerrainFromTemplate('flatValley', 600, 97);

  // Raise hill
  const raised = applyTerrainBrush(terrain, {
    tool: 'raise',
    x: 40,
    z: -30,
    radiusM: 32,
    strength: 12,
  });
  assert.ok(raised > 10);
  const peakH = sampleTerrainHeight(terrain, 40, -30);
  assert.ok(peakH > 9, `Expected hill > 9m, got ${peakH}`);

  // Flatten terrace at peak
  applyTerrainBrush(terrain, {
    tool: 'flatten',
    x: 40,
    z: -30,
    radiusM: 28,
    strength: 8,
    targetHeight: 4,
  });
  assert.ok(Math.abs(sampleTerrainHeight(terrain, 40, -30) - 4) < 0.2);

  // Road brush paints Stone Plaza (layer 2)
  applyTerrainBrush(terrain, {
    tool: 'road',
    x: 0,
    z: 0,
    radiusM: 18,
    strength: 4,
    targetHeight: 0,
  });
  assert.equal(sampleTerrainLayer(terrain, 0, 0), 2);

  // River brush carves below waterLevel and paints Riverbed (layer 5)
  for (let i = 0; i < 4; i++) {
    applyTerrainBrush(terrain, {
      tool: 'river',
      x: -80,
      z: 60,
      radiusM: 22,
      strength: 6,
    });
  }
  assert.ok(sampleTerrainHeight(terrain, -80, 60) < terrain.waterLevel);
  assert.equal(sampleTerrainLayer(terrain, -80, 60), 5);
});

test('line wall/road tool, layout stamper, and forest scatter brush ground assets cleanly on terrain', () => {
  const terrain = createTerrainFromTemplate('rimmedBasin', 600, 97);

  // Wall line across 60m
  const wallLine = computeLinePlacements({
    pieceId: 'konohaPerimeterWall',
    startX: -30,
    startZ: 20,
    endX: 30,
    endZ: 20,
    terrain,
    districtId: 'center',
  });
  assert.ok(wallLine.length >= 4);
  for (const w of wallLine) {
    assert.ok(Math.abs(w.y - sampleTerrainHeight(terrain, w.x, w.z)) < 0.01);
  }

  // Stamp full layout rotated 90 degrees onto elevated spot
  const stamped = expandLayoutStamp({
    layoutId: 'konohaHokageCitadel',
    originX: 40,
    originZ: -20,
    rotDeg: 90,
    terrain,
    districtId: 'center',
  });
  assert.ok(stamped.length >= 5);
  for (const item of stamped) {
    assert.ok(Math.abs(item.y - sampleTerrainHeight(terrain, item.x, item.z)) < 0.01);
  }

  // Scatter forest trees with spacing enforcement
  const trees = generateScatterPlacements({
    pieceId: 'konohaSakuraMapleGrove',
    centerX: 90,
    centerZ: 80,
    radiusM: 45,
    count: 14,
    minSpacingM: 8,
    terrain,
    existingAssets: stamped,
    seed: 42,
  });
  assert.ok(trees.length >= 8);
  for (let i = 0; i < trees.length; i++) {
    for (let j = i + 1; j < trees.length; j++) {
      const dist = Math.hypot(trees[i].x - trees[j].x, trees[i].z - trees[j].z);
      assert.ok(dist >= 7.99, `Scattered assets violated min spacing: ${dist}`);
    }
  }
});

test('spatial chunking, glTFast 1:1 Unity coordinate conversion, RAW16 heightmap, and JSON roundtrip work seamlessly', () => {
  const project = createStarterOpenWorldProject('rimmedBasin', 600, 'Open World Konoha');
  project.shadowConfig = normalizeShadowConfig({
    cascades: 4,
    shadowDistanceM: 320,
    propCullDistanceM: 70,
    buildingCullDistanceM: 160,
    landmarkCullDistanceM: 320,
  });
  project.assets = [
    {
      uid: 'a1',
      pieceId: 'konohaHokageMansion',
      x: 24,
      y: 3.5,
      z: -18,
      rotDeg: 90,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
    {
      uid: 'a2',
      pieceId: 'konohaMainGate',
      x: -160,
      y: 0,
      z: 140,
      rotDeg: 45,
      scale: 1.25,
      yOffset: 0,
      districtId: 'southGate',
    },
    {
      uid: 'a3',
      pieceId: 'konohaHokageMansion',
      x: 150,
      y: 2,
      z: 10,
      rotDeg: 180,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
  ];

  // Handedness flip verification
  const u1 = worldAssetToUnityTransform(project.assets[0], 'gltfast');
  assert.deepEqual(u1.position, { x: -24, y: 3.5, z: -18 });
  assert.deepEqual(u1.rotationEulerDeg, { x: 0, y: 270, z: 0 });
  assert.deepEqual(u1.scale, { x: 1, y: 1, z: 1 });

  // Chunking puts distant assets in separate 120m streaming chunks
  const chunks = groupWorldIntoChunks(project.assets, 120);
  assert.equal(chunks.length, 3);

  // Deduplicated Unity Open World manifest with CSM & Shadow Profiles
  const manifest = buildUnityOpenWorldManifest(project, { timeOfDay: 0.5 });
  assert.equal(manifest.totals.placedAssets, 3);
  assert.equal(manifest.totals.uniquePrefabs, 2); // konohaHokageMansion instanced twice!
  assert.equal(manifest.totals.chunks, 3);
  assert.equal(manifest.lighting.timeOfDay, 0.5);
  assert.equal(manifest.rendering.shadows.cascades, 4);
  assert.equal(manifest.rendering.shadows.shadowDistanceM, 320);
  const allManifestAssets = manifest.chunks.flatMap((c) => c.assets);
  const a1Profile = allManifestAssets.find((a) => a.uid === 'a1')?.shadowProfile;
  const a2Profile = allManifestAssets.find((a) => a.uid === 'a2')?.shadowProfile;
  assert.equal(a1Profile?.tier, 'landmark');
  assert.equal(a2Profile?.tier, 'building');

  // RAW 16-bit heightmap size & bounds
  const raw16 = encodeTerrainHeightmapRaw16(project.terrain, 'gltfast');
  assert.equal(raw16.bytes.byteLength, 97 * 97 * 2);
  assert.ok(raw16.maxY > raw16.minY);

  // Compact JSON serialization round-trip preserves shadowConfig
  const serialized = serializeOpenWorldProject(project);
  const restored = deserializeOpenWorldProject(serialized);
  assert.equal(restored.name, project.name);
  assert.equal(restored.assets.length, 3);
  assert.equal(restored.shadowConfig.cascades, 4);
  assert.equal(restored.shadowConfig.shadowDistanceM, 320);
  assert.equal(restored.terrain.heights.length, project.terrain.heights.length);
  assert.ok(
    Math.abs(sampleTerrainHeight(restored.terrain, 0, -275) - sampleTerrainHeight(project.terrain, 0, -275)) <
      0.001,
  );
});

test('CSM shadow tier classification and distance-based shadow culling evaluate tiers accurately', () => {
  const shadowCfg = createDefaultShadowConfig();
  shadowCfg.shadowDistanceM = 220;
  shadowCfg.landmarkCullDistanceM = 220;
  shadowCfg.buildingCullDistanceM = 130;
  shadowCfg.propCullDistanceM = 60;

  assert.equal(classifyPieceShadowTier('konohaHokageMansion'), 'landmark');
  assert.equal(classifyPieceShadowTier('konohaIchirakuRamen'), 'building');
  assert.equal(classifyPieceShadowTier('konohaSakuraMapleGrove'), 'prop');

  const propProfile = computeAssetShadowProfile('konohaSakuraMapleGrove', 1, shadowCfg);
  const landmarkProfile = computeAssetShadowProfile('konohaHokageMansion', 1, shadowCfg);
  assert.ok(landmarkProfile.maxShadowDistanceM > propProfile.maxShadowDistanceM);

  const assets = [
    {
      uid: 'near-prop',
      pieceId: 'konohaSakuraMapleGrove' as const,
      x: 15,
      y: 0,
      z: 10,
      rotDeg: 0,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
    {
      uid: 'far-prop',
      pieceId: 'konohaSakuraMapleGrove' as const,
      x: 110,
      y: 0,
      z: 0,
      rotDeg: 0,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
    {
      uid: 'mid-building',
      pieceId: 'konohaIchirakuRamen' as const,
      x: 110,
      y: 0,
      z: 0,
      rotDeg: 0,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
    {
      uid: 'distant-landmark',
      pieceId: 'konohaHokageMansion' as const,
      x: 195,
      y: 0,
      z: 0,
      rotDeg: 0,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
  ];

  // At origin: near-prop (18m <= 60m), mid-building (110m <= 130m), distant-landmark (195m <= 220m) cast shadows;
  // far-prop (110m > 60m) is culled!
  const summary = evaluateDistanceShadowCulling(assets, { x: 0, y: 5, z: 0 }, shadowCfg);
  assert.equal(summary.totalAssets, 4);
  assert.equal(summary.activeCasters, 3);
  assert.equal(summary.culledCasters, 1);
  assert.equal(summary.culledByTier.prop, 1);
  assert.equal(summary.activeByTier.landmark, 1);

  // Disabling distance culling keeps all assets casting up to shadowDistanceM (220m)
  const noCull = evaluateDistanceShadowCulling(
    assets,
    { x: 0, y: 5, z: 0 },
    { ...shadowCfg, distanceCullingEnabled: false },
  );
  assert.equal(noCull.activeCasters, 4);
  assert.equal(noCull.culledCasters, 0);
});

test('JSON Blueprint Schematics export, validate errors, and stamp/replace onto sculpted terrain cleanly', () => {
  const project = createStarterOpenWorldProject('rimmedBasin', 600, 'Leaf Frontier');
  project.assets = [
    {
      uid: 'b1',
      pieceId: 'konohaHokageMansion',
      x: 100,
      y: 0,
      z: 60,
      rotDeg: 0,
      scale: 1,
      yOffset: 0,
      districtId: 'center',
    },
    {
      uid: 'b2',
      pieceId: 'konohaIchirakuRamen',
      x: 120,
      y: 0,
      z: 80,
      rotDeg: 90,
      scale: 1.2,
      yOffset: 0.5,
      districtId: 'center',
    },
  ];

  // Export centered blueprint schematic
  const blueprint = exportOpenWorldToBlueprint(project, {
    name: 'Konoha Sector Hub',
    centerToBounds: true,
  });
  assert.equal(blueprint.schemaType, BLUEPRINT_SCHEMA_TYPE);
  assert.equal(blueprint.summary.assetCount, 2);
  assert.equal(blueprint.bounds.widthM, 20);
  assert.equal(blueprint.bounds.depthM, 20);
  assert.ok(blueprint.summary.villagesUsed.includes('hiddenLeaf'));

  // JSON serialize -> parse roundtrip
  const parsed = parseBlueprintSchematicJson(JSON.stringify(blueprint));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.blueprint.name, 'Konoha Sector Hub');
  assert.equal(parsed.blueprint.items.length, 2);

  // Stamp blueprint rotated 90 degrees onto northern cliff (-275m) -> grounded to cliff elevation!
  const stamped = instantiateBlueprintOntoWorld(parsed.blueprint, {
    mode: 'stamp',
    originX: 0,
    originZ: -250,
    rotDeg: 90,
    terrain: project.terrain,
    existingAssets: project.assets,
    existingDistricts: project.districts,
    uidPrefix: 'test-bp',
  });
  assert.equal(stamped.spawnedCount, 2);
  assert.equal(stamped.assets.length, 4);
  const newItem = stamped.assets[2];
  const expectedGroundY =
    sampleTerrainHeight(project.terrain, newItem.x, newItem.z) + newItem.yOffset;
  assert.ok(
    Math.abs(newItem.y - expectedGroundY) < 0.01,
    `Stamped blueprint item should be grounded at ${expectedGroundY}, got ${newItem.y}`,
  );

  // Also test exporting a single-village layout directly to Blueprint JSON
  const villageBp = exportVillagePiecesToBlueprint(
    [{ uid: 'v1', pieceId: 'amePainCitadelSpire', gx: 1, gz: -2, rot: 2 }],
    { name: 'Rain Spire Cluster' },
  );
  assert.equal(villageBp.sourceMode, 'villageBuilder');
  assert.equal(villageBp.items[0].rotDeg, 180);

  // Validation error checks
  const badJson = parseBlueprintSchematicJson('{not valid json');
  assert.equal(badJson.ok, false);
  const badSchema = parseBlueprintSchematicJson('{"schemaType":"wrong","items":[]}');
  assert.equal(badSchema.ok, false);
  const badPiece = parseBlueprintSchematicJson(
    JSON.stringify({
      schemaType: BLUEPRINT_SCHEMA_TYPE,
      items: [{ pieceId: 'nonExistentBuilding999', dx: 0, dz: 0 }],
    }),
  );
  assert.equal(badPiece.ok, false);
});

