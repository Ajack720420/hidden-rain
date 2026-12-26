import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDirectionalLightArc,
  evaluateTimeOfDayLighting,
  formatTimeOfDayClock,
  getTimeOfDayPhaseInfo,
  TIME_OF_DAY_PRESETS,
} from './timeOfDayLighting';
import { VillageId } from './narutoKitSpecs';

const ALL_VILLAGES: VillageId[] = [
  'hiddenCloud',
  'hiddenSand',
  'hiddenLeaf',
  'hiddenMist',
  'hiddenStone',
  'hiddenRain',
  'shinobiWilds',
  'shinobiArsenal',
];

test('TIME_OF_DAY_PRESETS defines Day (0), Sunset (0.5), and Moonlight Shinobi Night (1)', () => {
  assert.equal(TIME_OF_DAY_PRESETS.length, 3);
  assert.equal(TIME_OF_DAY_PRESETS[0].id, 'day');
  assert.equal(TIME_OF_DAY_PRESETS[0].value, 0);
  assert.equal(TIME_OF_DAY_PRESETS[1].id, 'sunset');
  assert.equal(TIME_OF_DAY_PRESETS[1].value, 0.5);
  assert.equal(TIME_OF_DAY_PRESETS[2].id, 'night');
  assert.equal(TIME_OF_DAY_PRESETS[2].value, 1);
});

test('directional sun/moon arc moves continuously from high day sun to low sunset to moonlit night', () => {
  const dayPos = computeDirectionalLightArc(0);
  const sunsetPos = computeDirectionalLightArc(0.5);
  const nightPos = computeDirectionalLightArc(1);

  assert.ok(dayPos.y > 55, `Expected high midday sun, got y=${dayPos.y}`);
  assert.ok(sunsetPos.y < 32 && sunsetPos.y > 15, `Expected low grazing sunset sun, got y=${sunsetPos.y}`);
  assert.ok(nightPos.y > 48, `Expected elevated shinobi moon, got y=${nightPos.y}`);
  // Sun and moon cast shadows from distinct opposite quadrants
  assert.ok(dayPos.x > 0 && nightPos.x < 0, 'Day sun and Night moon should cast shadows from opposite sides');

  // Continuity check across 40 fine steps (no sudden jumps)
  let prev = computeDirectionalLightArc(0);
  for (let i = 1; i <= 40; i++) {
    const cur = computeDirectionalLightArc(i / 40);
    const dist = Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
    assert.ok(dist < 16, `Expected smooth arc step, got jump ${dist} at step ${i}`);
    prev = cur;
  }
});

test('evaluateTimeOfDayLighting produces distinct Day, Sunset, and Moonlight Night palettes across all 8 villages', () => {
  for (const village of ALL_VILLAGES) {
    const day = evaluateTimeOfDayLighting(village, 'colorSpread', 0);
    const sunset = evaluateTimeOfDayLighting(village, 'colorSpread', 0.5);
    const night = evaluateTimeOfDayLighting(village, 'colorSpread', 1);

    // Day is brighter than Moonlight Night
    assert.ok(
      day.keyIntensity > night.keyIntensity,
      `${village}: day keyIntensity (${day.keyIntensity}) should exceed night (${night.keyIntensity})`,
    );

    // Sunset directional key & fog are warm (red channel clearly dominates blue)
    assert.ok(
      sunset.keyColor.r > sunset.keyColor.b + 0.25,
      `${village}: sunset key light should be warm amber/orange`,
    );
    assert.ok(
      sunset.fog.r > sunset.fog.b + 0.1,
      `${village}: sunset fog should be warm`,
    );

    // Moonlight Shinobi Night fog is dark & cool blue-indigo
    const nightFogLuma = 0.299 * night.fog.r + 0.587 * night.fog.g + 0.114 * night.fog.b;
    const dayFogLuma = 0.299 * day.fog.r + 0.587 * day.fog.g + 0.114 * day.fog.b;
    assert.ok(
      nightFogLuma < dayFogLuma * 0.65,
      `${village}: night fog (${nightFogLuma}) should be substantially darker than day fog (${dayFogLuma})`,
    );
    assert.ok(
      night.keyColor.b > night.keyColor.r,
      `${village}: moonlight key color should be cool silver-blue`,
    );

    // Emissive lantern/window boost ramps up smoothly into night while bright studio IBL dims
    assert.equal(day.emissiveNightBoost, 0);
    assert.ok(sunset.emissiveNightBoost > 0.3 && sunset.emissiveNightBoost < 0.8);
    assert.ok(night.emissiveNightBoost >= 1.2);
    assert.ok(day.environmentIntensity >= 0.8);
    assert.ok(sunset.environmentIntensity < day.environmentIntensity && sunset.environmentIntensity > night.environmentIntensity);
    assert.ok(night.environmentIntensity <= 0.2);
  }
});

test('continuous scrubbing from 0 to 1 has no NaNs and transitions fog color smoothly', () => {
  let prev = evaluateTimeOfDayLighting('hiddenLeaf', 'colorSpread', 0);
  for (let i = 1; i <= 50; i++) {
    const cur = evaluateTimeOfDayLighting('hiddenLeaf', 'colorSpread', i / 50);
    for (const val of [
      cur.fog.r,
      cur.fog.g,
      cur.fog.b,
      cur.fogDensity,
      cur.keyIntensity,
      cur.exposure,
      cur.keyPosition.x,
      cur.keyPosition.y,
      cur.keyPosition.z,
    ]) {
      assert.ok(Number.isFinite(val), `Expected finite value at step ${i}`);
    }
    const fogDelta = Math.hypot(
      cur.fog.r - prev.fog.r,
      cur.fog.g - prev.fog.g,
      cur.fog.b - prev.fog.b,
    );
    assert.ok(fogDelta < 0.12, `Fog color jumped abruptly (${fogDelta}) at step ${i}`);
    prev = cur;
  }
});

test('clock readout and phase labels match Day, Sunset, and Shinobi Night milestones', () => {
  assert.equal(formatTimeOfDayClock(0), '12:00');
  assert.equal(formatTimeOfDayClock(0.5), '18:15');
  assert.equal(formatTimeOfDayClock(1), '23:30');
  assert.equal(getTimeOfDayPhaseInfo(0).phaseId, 'day');
  assert.equal(getTimeOfDayPhaseInfo(0.5).phaseId, 'sunset');
  assert.equal(getTimeOfDayPhaseInfo(1).phaseId, 'night');
});
