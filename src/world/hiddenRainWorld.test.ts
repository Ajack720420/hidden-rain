import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildHiddenRainOpenWorld,
  HIDDEN_RAIN_DISTRICTS,
  HIDDEN_RAIN_VIEWPOINTS,
  HIDDEN_RAIN_WATER_LEVEL,
  HIDDEN_RAIN_WORLD_SIZE_M,
  isAmeCitadelTerrace,
  isAmeWaterAt,
} from './hiddenRainWorld';
import {
  AMEGAKURE_VENUE_INTERIORS,
  resolveAmegakureVenuePortals,
} from './amegakureVenueInteriors';
import {
  AMEGAKURE_REFERENCES,
  formatReferencesForPrompt,
} from './amegakureReferences';
import { BUILT_IN_TEMPLATES } from './templateLibrary';
import { buildAmegakureRoadNetworkData } from './buildAmegakureRoadsAndGround';
import { isInsideKonanPaperChasm, KONAN_PAPER_CHASM } from './buildKonanPaperBombChasm';
import { sampleTerrainHeight } from './openWorldModel';
import { AME_INTERIOR_LIGHTING_PROFILES } from './buildAmegakureInteriorStage';
import { AME_INTERIOR_CHARACTER_CAST } from './buildAmegakureInteriorCharacters';
import { GRID_UNIT, NARUTO_PIECE_MAP } from '../naruto/narutoKitSpecs';

test('buildHiddenRainOpenWorld builds a 1040m Amegakure map using only Hidden Rain assets', () => {
  const world = buildHiddenRainOpenWorld();

  assert.equal(world.terrain.sizeM, HIDDEN_RAIN_WORLD_SIZE_M);
  assert.equal(world.terrain.waterLevel, HIDDEN_RAIN_WATER_LEVEL);
  assert.equal(world.districts.length, HIDDEN_RAIN_DISTRICTS.length);
  assert.ok(world.assets.length >= 400, `expected >= 400 cleanly placed assets, got ${world.assets.length}`);

  const tallSkyscrapers = world.assets.filter((a) => (a.scaleY ?? a.scale) >= 1.5);
  assert.ok(
    tallSkyscrapers.length >= 260,
    `expected >= 260 towering anime skyscrapers (scaleY >= 1.5), got ${tallSkyscrapers.length}`,
  );
  const superTallSpires = world.assets.filter((a) => (a.scaleY ?? a.scale) >= 2.2);
  assert.ok(
    superTallSpires.length >= 110,
    `expected >= 110 super-tall needle spires (scaleY >= 2.2), got ${superTallSpires.length}`,
  );

  const pieceIds = new Set(world.assets.map((a) => a.pieceId));
  for (const a of world.assets) {
    assert.ok(
      a.pieceId.startsWith('ame'),
      `expected every placed piece to be an Amegakure asset, found ${a.pieceId}`,
    );
    assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.z));
    assert.ok(Number.isFinite(a.rotDeg) && Number.isFinite(a.scale));
    if (a.scaleY !== undefined) {
      assert.ok(Number.isFinite(a.scaleY) && a.scaleY > 0);
    }
  }

  // Must include iconic Hidden Rain landmarks
  const requiredLandmarks = [
    'amePainCitadelSpire',
    'ameMainFloodGate',
    'ameKonanPaperShrineTower',
    'ameSixPathsStasisTower',
    'ameHanzoSalamanderBastion',
    'ameNeonRamenNoodleTower',
    'ameCanalUmbrellaMarket',
    'ameInfiltrationCanalLock',
  ];
  for (const id of requiredLandmarks) {
    assert.ok(pieceIds.has(id as never), `missing landmark ${id}`);
  }

  // Water & terrace predicates behave cleanly
  assert.equal(isAmeCitadelTerrace(0, -138), true);
  assert.equal(isAmeWaterAt(0, 120), true);
  assert.equal(isAmeWaterAt(0, 320), true);
  assert.equal(isAmeWaterAt(0, -138), false);

  // Konan's 600 Billion Paper Bomb Chasm carves a deep seabed rift in the southeastern lake
  assert.equal(isInsideKonanPaperChasm(KONAN_PAPER_CHASM.cx, KONAN_PAPER_CHASM.cz), true);
  assert.equal(isInsideKonanPaperChasm(0, -138), false);
  const chasmFloorH = sampleTerrainHeight(world.terrain, KONAN_PAPER_CHASM.cx, KONAN_PAPER_CHASM.cz);
  assert.ok(chasmFloorH <= -25, `expected Paper Bomb Chasm floor <= -25m, got ${chasmFloorH}`);
});

test('HIDDEN_RAIN_VIEWPOINTS contains 9 valid viewpoints including Spire Canyon and Paper Bomb Sea', () => {
  assert.equal(HIDDEN_RAIN_VIEWPOINTS.length, 9);
  assert.ok(HIDDEN_RAIN_VIEWPOINTS.some((vp) => vp.id === 'spire-canyon'));
  assert.ok(HIDDEN_RAIN_VIEWPOINTS.some((vp) => vp.id === 'paper-bomb-sea'));
  for (const vp of HIDDEN_RAIN_VIEWPOINTS) {
    assert.ok(vp.label.length > 0);
    assert.ok(vp.cameraPos.every((n) => Number.isFinite(n)));
    assert.ok(vp.cameraTarget.every((n) => Number.isFinite(n)));
  }
});

test('resolveAmegakureVenuePortals resolves all 8 enterable Amegakure venues', () => {
  const world = buildHiddenRainOpenWorld();
  const resolved = resolveAmegakureVenuePortals(world.assets, world.terrain);

  assert.equal(resolved.length, AMEGAKURE_VENUE_INTERIORS.length);
  assert.equal(resolved.length, 8);
  for (const venue of resolved) {
    assert.ok(venue.assetUid.length > 0);
    assert.ok(
      venue.doorwayPos.y >= world.terrain.waterLevel - 0.1,
      `doorway for ${venue.spec.id} submerged at y=${venue.doorwayPos.y}`,
    );
    assert.ok(
      venue.spec.modules.some((m) => m.pieceId.startsWith('interiorAme')),
      `venue ${venue.spec.id} should include an interiorAme* room module`,
    );
  }
});

test('buildAmegakureRoadNetworkData generates dry-land boulevards, intersections, and Citadel plazas', () => {
  const world = buildHiddenRainOpenWorld();
  const net = buildAmegakureRoadNetworkData(world.terrain);

  assert.ok(net.segments.length >= 24, `expected >= 24 road segments, got ${net.segments.length}`);
  assert.ok(net.intersections.length >= 16, `expected >= 16 intersections, got ${net.intersections.length}`);
  assert.ok(net.plazas.length >= 6, `expected >= 6 plazas, got ${net.plazas.length}`);

  for (const seg of net.segments) {
    assert.ok(seg.endCoord > seg.startCoord, `invalid road segment span for ${seg.id}`);
    const mid = (seg.startCoord + seg.endCoord) * 0.5;
    const mx = seg.axis === 'ns' ? seg.centerCoord : mid;
    const mz = seg.axis === 'ns' ? mid : seg.centerCoord;
    assert.equal(isAmeWaterAt(mx, mz), false, `road segment ${seg.id} midpoint floats over water`);
  }

  for (const ix of net.intersections) {
    assert.equal(isAmeWaterAt(ix.x, ix.z), false, `intersection ${ix.id} floats over water`);
  }
});

test('all 9 Amegakure reference images are saved on disk and formatted for future prompts', () => {
  assert.equal(AMEGAKURE_REFERENCES.length, 9);
  for (const ref of AMEGAKURE_REFERENCES) {
    assert.ok(ref.publicPath.startsWith('/references/amegakure/'));
    assert.ok(ref.workspacePath.startsWith('/public/references/amegakure/'));
    const diskPath = path.join(process.cwd(), ref.workspacePath.slice(1));
    assert.ok(fs.existsSync(diskPath), `reference file missing on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 10_000, `reference file unexpectedly small: ${diskPath}`);
  }

  const promptBlock = formatReferencesForPrompt();
  for (const ref of AMEGAKURE_REFERENCES) {
    assert.ok(promptBlock.includes(ref.workspacePath), `prompt block missing ${ref.workspacePath}`);
  }
});

test('Template Library contains zero Hidden Mist templates', () => {
  const mistTemplates = BUILT_IN_TEMPLATES.filter((t) => t.village === 'hiddenMist');
  assert.equal(mistTemplates.length, 0);
});

test('Amegakure level has zero placement bugs (no road hits, AABB overlaps, cliff straddles, floating skybridges, blocked doors, or chasm clips)', () => {
  const world = buildHiddenRainOpenWorld();
  const roads = buildAmegakureRoadNetworkData(world.terrain);
  const portals = resolveAmegakureVenuePortals(world.assets, world.terrain);

  const isBridgeOrPath = (id: string) =>
    /Bridge|Skybridge|Pathway|Dock|Boat|Pier|Gate|PipelineSpan|Checkpoint|Arch|Gantry/i.test(id);
  const isBuilding = (id: string) => {
    const spec = NARUTO_PIECE_MAP[id as keyof typeof NARUTO_PIECE_MAP];
    if (!spec || isBridgeOrPath(id)) return false;
    return spec.gridW * GRID_UNIT >= 5 && spec.gridD * GRID_UNIT >= 5;
  };

  const buildings: Array<{ uid: string; pieceId: string; x: number; z: number; hw: number; hd: number }> = [];

  for (const a of world.assets) {
    const spec = NARUTO_PIECE_MAP[a.pieceId as keyof typeof NARUTO_PIECE_MAP];
    assert.ok(spec, `unknown pieceId ${a.pieceId}`);

    // No high-altitude floating modular skybridges with dangling support pillars
    if (/Skybridge|PipelineSpan/i.test(a.pieceId)) {
      assert.ok(a.y <= 6.2, `floating skybridge ${a.uid} (${a.pieceId}) at y=${a.y}`);
    }

    // No assets clipping into Konan's Paper Bomb Chasm
    assert.equal(
      isInsideKonanPaperChasm(a.x, a.z, 12),
      false,
      `asset ${a.uid} (${a.pieceId}) clips Paper Bomb Chasm at (${a.x}, ${a.z})`,
    );

    if (!isBuilding(a.pieceId)) continue;

    const r90 = Math.abs(Math.sin((a.rotDeg * Math.PI) / 180)) > 0.5;
    const dx0 = spec.gridW * GRID_UNIT;
    const dz0 = spec.gridD * GRID_UNIT;
    const hw = (r90 ? dz0 : dx0) * a.scale * 0.45;
    const hd = (r90 ? dx0 : dz0) * a.scale * 0.45;
    buildings.push({ uid: a.uid, pieceId: a.pieceId, x: a.x, z: a.z, hw, hd });

    // 9-point water & flat-foundation check for dryland buildings
    const samplePts: Array<[number, number]> = [
      [a.x, a.z],
      [a.x - hw, a.z - hd],
      [a.x + hw, a.z - hd],
      [a.x - hw, a.z + hd],
      [a.x + hw, a.z + hd],
      [a.x - hw, a.z],
      [a.x + hw, a.z],
      [a.x, a.z - hd],
      [a.x, a.z + hd],
    ];
    let minH = Infinity;
    let maxH = -Infinity;
    for (const [px, pz] of samplePts) {
      if (a.z < 200 && Math.abs(a.x) > 15) {
        assert.equal(
          isAmeWaterAt(px, pz),
          false,
          `city building ${a.uid} (${a.pieceId}) overhangs water at (${px.toFixed(1)}, ${pz.toFixed(1)})`,
        );
      }
      const h = sampleTerrainHeight(world.terrain, px, pz);
      if (h < minH) minH = h;
      if (h > maxH) maxH = h;
    }
    assert.ok(
      maxH - minH <= 0.65,
      `building ${a.uid} (${a.pieceId}) at (${a.x}, ${a.z}) straddles elevation drop of ${(maxH - minH).toFixed(2)}m`,
    );

    // Zero road or sidewalk collisions
    for (const seg of roads.segments) {
      const halfSpan = (seg.endCoord - seg.startCoord) * 0.5;
      const midSpan = (seg.startCoord + seg.endCoord) * 0.5;
      const totalHalfW = seg.roadWidthM * 0.5 + seg.sidewalkWidthM;
      const segX = seg.axis === 'ns' ? seg.centerCoord : midSpan;
      const segZ = seg.axis === 'ns' ? midSpan : seg.centerCoord;
      const segHW = seg.axis === 'ns' ? totalHalfW : halfSpan;
      const segHD = seg.axis === 'ns' ? halfSpan : totalHalfW;
      const hitsRoad =
        Math.abs(a.x - segX) < hw + segHW - 0.15 &&
        Math.abs(a.z - segZ) < hd + segHD - 0.15;
      assert.equal(
        hitsRoad,
        false,
        `building ${a.uid} (${a.pieceId}) at (${a.x}, ${a.z}) intrudes onto road segment ${seg.id}`,
      );
    }
  }

  // Zero building-on-building AABB interpenetration overlaps
  for (let i = 0; i < buildings.length; i++) {
    for (let j = i + 1; j < buildings.length; j++) {
      const A = buildings[i];
      const B = buildings[j];
      const ox = A.hw + B.hw - Math.abs(A.x - B.x);
      const oz = A.hd + B.hd - Math.abs(A.z - B.z);
      assert.equal(
        ox > 0.6 && oz > 0.6,
        false,
        `building overlap between ${A.uid}(${A.pieceId}) and ${B.uid}(${B.pieceId}): (${ox.toFixed(1)}m, ${oz.toFixed(1)}m)`,
      );
    }
  }

  // Zero blocked or wet enterable venue doorways
  for (const p of portals) {
    const { x: dx, z: dz } = p.doorwayPos;
    assert.equal(
      isAmeWaterAt(dx, dz),
      false,
      `venue ${p.spec.id} doorway sits in water at (${dx.toFixed(1)}, ${dz.toFixed(1)})`,
    );
    for (const b of buildings) {
      if (b.uid === p.assetUid) continue;
      const blocked = Math.abs(dx - b.x) < b.hw + 1.4 && Math.abs(dz - b.z) < b.hd + 1.4;
      assert.equal(
        blocked,
        false,
        `venue ${p.spec.id} doorway at (${dx.toFixed(1)}, ${dz.toFixed(1)}) blocked by ${b.uid}(${b.pieceId})`,
      );
    }
  }
});

test('Amegakure level uses 100% of Hidden Rain Village kit pieces (all exterior and interior assets)', () => {
  const world = buildHiddenRainOpenWorld();
  const usedExterior = new Set<string>(world.assets.map((a) => a.pieceId));
  const usedInterior = new Set<string>();
  for (const venue of AMEGAKURE_VENUE_INTERIORS) {
    for (const mod of venue.modules) {
      usedInterior.add(mod.pieceId);
    }
  }

  const allRainPieces = Object.values(NARUTO_PIECE_MAP).filter(
    (p) => p.village === 'hiddenRain' || p.id.startsWith('ame') || p.id.startsWith('interiorAme'),
  );
  const exteriorKit = allRainPieces.filter((p) => !p.id.startsWith('interior'));
  const interiorKit = allRainPieces.filter((p) => p.id.startsWith('interior'));

  const missingExterior = exteriorKit.filter((p) => !usedExterior.has(p.id)).map((p) => p.id);
  const missingInterior = interiorKit.filter((p) => !usedInterior.has(p.id)).map((p) => p.id);

  assert.deepEqual(missingExterior, [], `unused Hidden Rain exterior kit pieces: ${missingExterior.join(', ')}`);
  assert.deepEqual(missingInterior, [], `unused Hidden Rain interior kit pieces: ${missingInterior.join(', ')}`);
});

test('all 8 Amegakure interiors define camera presets, lighting profiles, and non-overlapping modular layouts', () => {
  const requiredPresets = ['cutaway', 'inside', 'closeup'] as const;

  for (const venue of AMEGAKURE_VENUE_INTERIORS) {
    // Lighting profile exists for every venue
    const profile = AME_INTERIOR_LIGHTING_PROFILES[venue.id as keyof typeof AME_INTERIOR_LIGHTING_PROFILES];
    assert.ok(profile, `missing interior lighting profile for ${venue.id}`);
    assert.ok(profile.warmIntensityDay > 0 && profile.accentIntensity > 0);

    // All 3 camera presets exist with finite vectors
    for (const presetId of requiredPresets) {
      const preset = venue.cameraPresets[presetId];
      assert.ok(preset, `venue ${venue.id} missing cameraPreset "${presetId}"`);
      assert.ok(
        preset.pos.every((n) => Number.isFinite(n)),
        `venue ${venue.id} cameraPreset "${presetId}" has non-finite pos`,
      );
      assert.ok(
        preset.target.every((n) => Number.isFinite(n)),
        `venue ${venue.id} cameraPreset "${presetId}" has non-finite target`,
      );
    }

    // Every venue defines at least 3 interactive detail focus hotspots
    assert.ok(
      venue.hotspots.length >= 3,
      `venue ${venue.id} should define >= 3 interactive detail hotspots, got ${venue.hotspots.length}`,
    );
    const seenHotspotIds = new Set<string>();
    for (const hs of venue.hotspots) {
      assert.ok(hs.id.length > 0 && !seenHotspotIds.has(hs.id), `duplicate/empty hotspot id in ${venue.id}`);
      seenHotspotIds.add(hs.id);
      assert.ok(hs.label.length > 0 && hs.note.length > 10, `hotspot ${hs.id} in ${venue.id} needs label & note`);
      assert.ok(hs.pos.every((n) => Number.isFinite(n)), `hotspot ${hs.id} has non-finite pos`);
      assert.ok(hs.target.every((n) => Number.isFinite(n)), `hotspot ${hs.id} has non-finite target`);
    }

    // Attached interiorAme* structural modules must never overlap each other
    const roomMods = venue.modules
      .filter((m) => m.pieceId.startsWith('interiorAme'))
      .map((m) => {
        const spec = NARUTO_PIECE_MAP[m.pieceId];
        assert.ok(spec, `unknown interior piece ${m.pieceId}`);
        const scale = m.scale ?? 1;
        const r90 = Math.abs(Math.sin(((m.rotDeg ?? 0) * Math.PI) / 180)) > 0.5;
        const dx = spec.gridW * GRID_UNIT * scale;
        const dz = spec.gridD * GRID_UNIT * scale;
        return {
          pieceId: m.pieceId,
          x: m.x,
          z: m.z,
          hw: (r90 ? dz : dx) * 0.5,
          hd: (r90 ? dx : dz) * 0.5,
        };
      });

    for (let i = 0; i < roomMods.length; i++) {
      for (let j = i + 1; j < roomMods.length; j++) {
        const a = roomMods[i];
        const b = roomMods[j];
        const ox = a.hw + b.hw - Math.abs(a.x - b.x);
        const oz = a.hd + b.hd - Math.abs(a.z - b.z);
        assert.equal(
          ox > 0.1 && oz > 0.1,
          false,
          `venue ${venue.id} interior modules ${a.pieceId} and ${b.pieceId} overlap by (${ox.toFixed(2)}m, ${oz.toFixed(2)}m)`,
        );
      }
    }

    // Every venue defines at least 1 grounded character occupant with valid pose & finite coordinates
    const cast = AME_INTERIOR_CHARACTER_CAST[venue.id as keyof typeof AME_INTERIOR_CHARACTER_CAST];
    assert.ok(Array.isArray(cast) && cast.length >= 1, `venue ${venue.id} should define >= 1 character occupant`);
    const seenCharIds = new Set<string>();
    for (const ch of cast) {
      assert.ok(ch.id.length > 0 && !seenCharIds.has(ch.id), `duplicate/empty character id in ${venue.id}`);
      seenCharIds.add(ch.id);
      assert.ok(ch.name.length > 0 && ch.role.length > 5, `character ${ch.id} missing name/role`);
      assert.ok(ch.position.every((n) => Number.isFinite(n)), `character ${ch.id} has non-finite position`);
      assert.ok(Number.isFinite(ch.rotY), `character ${ch.id} has non-finite rotY`);
    }
  }
});

