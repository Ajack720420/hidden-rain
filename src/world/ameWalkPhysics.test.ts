import test from 'node:test';
import assert from 'node:assert/strict';
import { createHiddenRainTerrain, isAmeWaterAt } from './hiddenRainWorld';
import {
  AME_WALK_EYE_HEIGHT_M,
  AME_WALK_SPAWN_PRESETS,
  isAmegakureWalkable,
  resolveBestWalkDropPosition,
  resolveWalkableBridgeDeckY,
  sampleAmegakureWalkSurfaceY,
  stepAmegakureWalkMovement,
} from './ameWalkPhysics';

test('all curated AME_WALK_SPAWN_PRESETS land on walkable dry streets', () => {
  const terrain = createHiddenRainTerrain();
  assert.ok(AME_WALK_SPAWN_PRESETS.length >= 4);

  for (const preset of AME_WALK_SPAWN_PRESETS) {
    assert.equal(
      isAmegakureWalkable(terrain, preset.x, preset.z),
      true,
      `spawn preset ${preset.id} at (${preset.x}, ${preset.z}) should be walkable`,
    );
    const surfaceY = sampleAmegakureWalkSurfaceY(terrain, preset.x, preset.z);
    assert.ok(surfaceY >= 2.4 && surfaceY <= 6.5, `unexpected surfaceY=${surfaceY} for ${preset.id}`);
  }
});

test('sampleAmegakureWalkSurfaceY distinguishes raised sidewalks (+0.28m) from road carriageways (+0.13m)', () => {
  const terrain = createHiddenRainTerrain();
  // Neon Market x = -64: road half-width = 4.6m, grate = 0.72m -> sidewalk at x = -64 + 6.5 = -57.5
  const roadY = sampleAmegakureWalkSurfaceY(terrain, -64, 132);
  const sidewalkY = sampleAmegakureWalkSurfaceY(terrain, -57.5, 132);

  assert.ok(
    sidewalkY - roadY > 0.1 && sidewalkY - roadY < 0.25,
    `expected sidewalk (${sidewalkY.toFixed(3)}) to sit ~0.15m above asphalt (${roadY.toFixed(3)})`,
  );
});

test('canal bridges make canal water crossings walkable with arched deck height', () => {
  const terrain = createHiddenRainTerrain();
  // Center of Grand Central Canal at z = 102 is water underneath, but bridged by Steel Arch Canal Bridge
  assert.equal(isAmeWaterAt(0, 102), true);
  assert.equal(isAmegakureWalkable(terrain, 0, 102), true);
  const crownY = resolveWalkableBridgeDeckY(0, 102);
  const edgeY = resolveWalkableBridgeDeckY(14, 102);
  assert.ok(crownY !== null && edgeY !== null);
  assert.ok(crownY > edgeY, `expected bridge crown (${crownY}) higher than approach (${edgeY})`);

  // Unbridged open canal water at (0, 118) is NOT walkable
  assert.equal(isAmeWaterAt(0, 118), true);
  assert.equal(isAmegakureWalkable(terrain, 0, 118), false);

  // Cross-city canal crossing along Neon Market (x = -64, z = 17) IS walkable
  assert.equal(isAmeWaterAt(-64, 17), true);
  assert.equal(isAmegakureWalkable(terrain, -64, 17), true);
});

test('resolveBestWalkDropPosition drops straight onto walkable streets or snaps from open lake', () => {
  const terrain = createHiddenRainTerrain();

  // Over walkable Neon Market street -> drops directly onto same (x, z) at eye height
  const direct = resolveBestWalkDropPosition(terrain, -64, 136);
  assert.equal(direct.x, -64);
  assert.equal(direct.z, 136);
  assert.equal(direct.lookDir, null);
  const expectedY = sampleAmegakureWalkSurfaceY(terrain, -64, 136) + AME_WALK_EYE_HEIGHT_M;
  assert.ok(Math.abs(direct.y - expectedY) < 1e-4);

  // Over deep southern Rain Lake -> snaps to a walkable street preset
  const fromLake = resolveBestWalkDropPosition(terrain, 10, 350);
  assert.equal(isAmegakureWalkable(terrain, fromLake.x, fromLake.z), true);
  assert.ok(fromLake.lookDir !== null);
});

test('stepAmegakureWalkMovement moves smoothly, damps eye height, and slides along canal walls', () => {
  const terrain = createHiddenRainTerrain();
  const startSurface = sampleAmegakureWalkSurfaceY(terrain, -64, 146);
  let state = {
    x: -64,
    y: startSurface + AME_WALK_EYE_HEIGHT_M,
    z: 146,
    walkPhase: 0,
  };

  // Walk straight north down Neon Market for 1 second (20 frames @ 50ms)
  for (let i = 0; i < 20; i++) {
    const res = stepAmegakureWalkMovement(terrain, {
      x: state.x,
      y: state.y,
      z: state.z,
      fwdInput: 1,
      strafeInput: 0,
      sprint: false,
      forwardX: 0,
      forwardZ: -1,
      dt: 0.05,
      walkPhase: state.walkPhase,
    });
    assert.equal(res.isMoving, true);
    state = { x: res.x, y: res.y, z: res.z, walkPhase: res.walkPhase };
  }

  // Should advance ~8.5m north while remaining near human eye height
  assert.ok(146 - state.z > 8.0 && 146 - state.z < 9.0, `expected ~8.5m walk, got ${146 - state.z}`);
  const endSurface = sampleAmegakureWalkSurfaceY(terrain, state.x, state.z);
  assert.ok(
    Math.abs(state.y - (endSurface + AME_WALK_EYE_HEIGHT_M)) < 0.15,
    `expected eye height near ${(endSurface + AME_WALK_EYE_HEIGHT_M).toFixed(2)}, got ${state.y.toFixed(2)}`,
  );

  // Diagonal push into Grand Central Canal west quay (x = -16, z = 118 is unbridged water)
  // Player at x = -17.5 trying to walk NE (+X, -Z) must slide along Z without falling into water
  const slideRes = stepAmegakureWalkMovement(terrain, {
    x: -17.5,
    y: 4.3,
    z: 118,
    fwdInput: 1,
    strafeInput: 0,
    sprint: false,
    forwardX: 0.707,
    forwardZ: -0.707,
    dt: 0.05,
    walkPhase: 0,
  });
  assert.equal(isAmegakureWalkable(terrain, slideRes.x, slideRes.z), true);
  assert.ok(slideRes.z < 118, 'expected player to slide north along canal embankment');
});
