import test from 'node:test';
import assert from 'node:assert/strict';
import {
  angularDiffDeg,
  buildHiddenMistOpenWorld,
  createHiddenMistTerrain,
  distanceToCanonRoadM,
  HIDDEN_MIST_VIEWPOINTS,
  HIDDEN_MIST_WATER_LEVEL,
  HIDDEN_MIST_WORLD_SIZE_M,
  KIRI_CONCENTRIC_RINGS,
  KIRI_ORTHOGONAL_CANALS,
  KIRI_RADIAL_SPOKE_ANGLES_DEG,
  toKiriRadialCoords,
} from './hiddenMistWorld';
import { sampleTerrainHeight } from './openWorldModel';
import { KiriPieceId, NARUTO_PIECE_MAP } from '../naruto/narutoKitSpecs';

const RESIDENTIAL_PIECE_IDS = new Set<KiriPieceId>([
  'kiriLowMossHouse',
  'kiriPlumDomeHouse',
  'kiriCanalRowhouse',
  'kiriStiltCanalHouse',
  'kiriTerraceDuplex',
  'kiriCourtyardVilla',
  'kiriTallMossTower',
  'kiriPlumDomeTower',
  'kiriBlueDomeTower',
]);

test('createHiddenMistTerrain sculpts doubled 1,100m Kirigakure caldera, Mizukage summit, intersecting canals, and harbor bay', () => {
  const terrain = createHiddenMistTerrain();
  assert.equal(terrain.sizeM, HIDDEN_MIST_WORLD_SIZE_M);
  assert.ok(terrain.sizeM >= 1000, `expected doubled world size >= 1000m, got ${terrain.sizeM}`);
  assert.equal(terrain.waterLevel, HIDDEN_MIST_WATER_LEVEL);

  // Mizukage Citadel Summit Plateau must be high and dry
  const citadelY = sampleTerrainHeight(terrain, 0, -200);
  assert.ok(citadelY >= 8.4 && citadelY <= 11.2, `expected citadel plateau ~9.4m, got ${citadelY}`);

  // Grand Central Canal & Twin Cross Canals must be carved cleanly below waterLevel
  const grandCanalY = sampleTerrainHeight(terrain, 0, 48);
  assert.ok(grandCanalY < -1.5, `expected grand canal riverbed below -1.5m, got ${grandCanalY}`);

  const northCrossY = sampleTerrainHeight(terrain, -120, KIRI_ORTHOGONAL_CANALS.northCrossZ);
  assert.ok(northCrossY < -1.5, `expected north cross canal below -1.5m, got ${northCrossY}`);

  const southCrossY = sampleTerrainHeight(terrain, 120, KIRI_ORTHOGONAL_CANALS.southCrossZ);
  assert.ok(southCrossY < -1.5, `expected south cross canal below -1.5m, got ${southCrossY}`);

  // Southern Harbor Bay must open into deep ocean water
  const harborBayY = sampleTerrainHeight(terrain, 0, 290);
  assert.ok(harborBayY < -2.0, `expected deep sea-gate channel below -2m, got ${harborBayY}`);

  // Residential Wards (West & East) must sit on elevated dry urban terraces
  const westResY = sampleTerrainHeight(terrain, -140, 48);
  const eastResY = sampleTerrainHeight(terrain, 140, 48);
  assert.ok(westResY >= 2.2 && westResY <= 4.5, `expected west residential terrace ~3.2m, got ${westResY}`);
  assert.ok(eastResY >= 2.2 && eastResY <= 4.5, `expected east residential terrace ~3.2m, got ${eastResY}`);

  // Encircling Guilin mountain rim behind the Citadel must rise dramatically
  const northRimY = sampleTerrainHeight(terrain, 0, -340);
  assert.ok(northRimY >= 24, `expected northern karst mountain wall >= 24m, got ${northRimY}`);
});

test('buildHiddenMistOpenWorld populates a doubled, strictly Hidden Mist village dominated by dense lived-in residential wards', () => {
  const world = buildHiddenMistOpenWorld();
  assert.ok(world.assets.length >= 420, `expected >= 420 doubled village assets, got ${world.assets.length}`);
  assert.equal(world.districts.length, HIDDEN_MIST_VIEWPOINTS.length);

  const half = world.terrain.sizeM * 0.5;
  const pieceCounts = new Map<string, number>();
  let residentialCount = 0;

  for (const a of world.assets) {
    const spec = NARUTO_PIECE_MAP[a.pieceId];
    assert.ok(spec, `missing catalog spec for ${a.pieceId}`);
    assert.equal(
      spec.village,
      'hiddenMist',
      `expected strictly hiddenMist assets in Kirigakure map, found ${a.pieceId} (${spec.village})`,
    );
    assert.ok(Math.abs(a.x) <= half && Math.abs(a.z) <= half, `asset ${a.uid} out of world bounds`);
    assert.ok(Number.isFinite(a.y), `asset ${a.uid} has non-finite Y`);
    pieceCounts.set(a.pieceId, (pieceCounts.get(a.pieceId) ?? 0) + 1);
    if (RESIDENTIAL_PIECE_IDS.has(a.pieceId as KiriPieceId)) {
      residentialCount += 1;
    }
  }

  // Residential structures must be the primary driver of the doubled village!
  assert.ok(
    residentialCount >= 260,
    `expected >= 260 residential homes & living towers so village looks lived-in, got ${residentialCount}`,
  );
  const residentialRatio = residentialCount / world.assets.length;
  assert.ok(
    residentialRatio >= 0.5,
    `expected residential buildings to make up >= 50% of village, got ${(residentialRatio * 100).toFixed(1)}% (${residentialCount}/${world.assets.length})`,
  );

  // Verify every iconic landmark and custom 3D gap-filler structure is present
  const requiredPieces = [
    'kiriMizukagePalace',
    'kiriGrandStairway',
    'kiriMainGate',
    'kiriSeaGateLighthouse',
    'kiriAcademyCompound',
    'kiriWaterfallAqueduct',
    'kiriCanalBoat',
    'kiriCanalQuayWall',
    'kiriMistSkybridge',
    'kiriValleyKarstWall',
    'kiriHozukiYukiClanHQ',
    'kiriSwordsmenArmory',
    'kiriMistBathhouse',
  ];
  for (const id of requiredPieces) {
    assert.ok((pieceCounts.get(id) ?? 0) >= 1, `expected required Hidden Mist piece ${id} to be placed`);
  }

  // Verify canal boats float cleanly at waterLevel
  const boats = world.assets.filter((a) => a.pieceId === 'kiriCanalBoat');
  assert.ok(boats.length >= 10, `expected >= 10 canal/harbor sampans, got ${boats.length}`);
  for (const b of boats) {
    assert.ok(Math.abs(b.y - world.terrain.waterLevel) <= 0.25, `boat ${b.uid} should sit near waterLevel, got ${b.y}`);
  }

  // Verify diverse non-repetitive housing stock (varied low/mid-rise residences outnumber towers >= 2.5x)
  const towerCount =
    (pieceCounts.get('kiriTallMossTower') ?? 0) +
    (pieceCounts.get('kiriPlumDomeTower') ?? 0) +
    (pieceCounts.get('kiriBlueDomeTower') ?? 0);
  const lowMidRiseCount = residentialCount - towerCount;
  assert.ok(
    lowMidRiseCount >= towerCount * 2.5,
    `expected low/mid-rise Kirigakure homes (${lowMidRiseCount}) to clearly outnumber towers (${towerCount})`,
  );

  // Verify surrounding mountain ranges are asymmetrical rather than a mirror-symmetric ring
  const westPeak = sampleTerrainHeight(world.terrain, -360, -140);
  const eastPeak = sampleTerrainHeight(world.terrain, 360, -140);
  assert.ok(
    Math.abs(westPeak - eastPeak) > 2.0,
    `expected asymmetrical West (${westPeak.toFixed(1)}m) vs East (${eastPeak.toFixed(1)}m) mountain elevations`,
  );
});

test('Kirigakure urban placement aligns skybridges to towers, piers to shoreline, plazas inward, and keeps esplanade clear', () => {
  const world = buildHiddenMistOpenWorld();
  const towerIds = new Set<string>(['kiriTallMossTower', 'kiriPlumDomeTower', 'kiriBlueDomeTower']);

  // 1. Every skybridge must connect to real anchor towers on BOTH its West and East ends
  const skybridges = world.assets.filter((a) => a.pieceId === 'kiriMistSkybridge');
  assert.ok(skybridges.length >= 3, `expected >= 3 Grand Canal skybridges, got ${skybridges.length}`);
  for (const sb of skybridges) {
    const westAnchor = world.assets.find(
      (a) => towerIds.has(a.pieceId) && a.x < sb.x - 16 && a.x > sb.x - 28 && Math.abs(a.z - sb.z) < 5,
    );
    const eastAnchor = world.assets.find(
      (a) => towerIds.has(a.pieceId) && a.x > sb.x + 16 && a.x < sb.x + 28 && Math.abs(a.z - sb.z) < 5,
    );
    assert.ok(westAnchor, `skybridge at (${sb.x}, ${sb.z}) is missing a West anchor tower`);
    assert.ok(eastAnchor, `skybridge at (${sb.x}, ${sb.z}) is missing an East anchor tower`);
  }

  // 2. Every Harbor Pier must face seaward (roughly South: |rotDeg| <= 20°), never sideways
  const piers = world.assets.filter((a) => a.pieceId === 'kiriMistHarborPier');
  assert.ok(piers.length >= 6, `expected >= 6 timber harbor piers, got ${piers.length}`);
  for (const pier of piers) {
    assert.ok(
      Math.abs(pier.rotDeg) <= 20,
      `harbor pier at (${pier.x}, ${pier.z}) should face South toward bay, got rotDeg=${pier.rotDeg}`,
    );
  }

  // 3. No residential buildings may block the monumental Mizukage Approach Esplanade
  const blockingEsplanade = world.assets.filter(
    (a) =>
      RESIDENTIAL_PIECE_IDS.has(a.pieceId as KiriPieceId) &&
      Math.abs(a.x) < 18 &&
      a.z > -142 &&
      a.z < -104,
  );
  assert.equal(
    blockingEsplanade.length,
    0,
    `expected 0 residential buildings blocking Mizukage Esplanade, found ${blockingEsplanade.length}`,
  );
});

test('Kirigakure follows canon hybrid radial + orthogonal road & canal alignment with zero crooked residential blocks', () => {
  const world = buildHiddenMistOpenWorld();

  // 1. All bridges, skybridges, canal quay walls, stilt houses, and harbor piers must be strictly orthogonal (0°/90°/180°/-90°)
  const orthoPieces = new Set<string>([
    'kiriCanalBridge',
    'kiriMistSkybridge',
    'kiriCanalQuayWall',
    'kiriStiltCanalHouse',
    'kiriMistHarborPier',
  ]);
  for (const a of world.assets) {
    if (!orthoPieces.has(a.pieceId)) continue;
    const minOrthoErr = Math.min(
      angularDiffDeg(a.rotDeg, 0),
      angularDiffDeg(a.rotDeg, 90),
      angularDiffDeg(a.rotDeg, 180),
      angularDiffDeg(a.rotDeg, -90),
    );
    assert.ok(
      minOrthoErr <= 1.0,
      `expected orthogonal orientation for ${a.pieceId} at (${a.x}, ${a.z}), got rotDeg=${a.rotDeg}`,
    );
  }

  // 2. Every residential building must strictly match a canon radial ring normal, radial spoke normal, or orthogonal axis
  let radialAlignedCount = 0;
  let spokeAlignedCount = 0;
  let orthoAlignedCount = 0;
  const misaligned: string[] = [];

  for (const a of world.assets) {
    if (!RESIDENTIAL_PIECE_IDS.has(a.pieceId as KiriPieceId)) continue;

    const { angleDeg } = toKiriRadialCoords(a.x, a.z);
    const radialErr = Math.min(angularDiffDeg(a.rotDeg, angleDeg), angularDiffDeg(a.rotDeg, angleDeg + 180));
    const orthoErr = Math.min(
      angularDiffDeg(a.rotDeg, 0),
      angularDiffDeg(a.rotDeg, 90),
      angularDiffDeg(a.rotDeg, 180),
      angularDiffDeg(a.rotDeg, -90),
    );
    let spokeErr = Infinity;
    for (const sDeg of KIRI_RADIAL_SPOKE_ANGLES_DEG) {
      spokeErr = Math.min(
        spokeErr,
        angularDiffDeg(a.rotDeg, sDeg + 90),
        angularDiffDeg(a.rotDeg, sDeg - 90),
      );
    }

    if (radialErr <= 3.5) {
      radialAlignedCount += 1;
    } else if (spokeErr <= 3.5) {
      spokeAlignedCount += 1;
    } else if (orthoErr <= 3.5) {
      orthoAlignedCount += 1;
    } else {
      misaligned.push(`${a.pieceId}@(${a.x},${a.z}) rot=${a.rotDeg} (radErr=${radialErr.toFixed(1)}, spokeErr=${spokeErr.toFixed(1)}, orthoErr=${orthoErr.toFixed(1)})`);
    }

    // 3. No residential building may obstruct the paved centerline of a canon concentric ring or radial spoke road
    const roadDist = distanceToCanonRoadM(a.x, a.z);
    assert.ok(
      roadDist >= 4.0,
      `residential building ${a.pieceId} at (${a.x}, ${a.z}) encroaches on canon roadway (dist=${roadDist.toFixed(2)}m)`,
    );
  }

  assert.equal(
    misaligned.length,
    0,
    `found ${misaligned.length} non-canon crooked residential buildings: ${misaligned.slice(0, 6).join('; ')}`,
  );

  // Confirm substantial representation of radial-arc, spoke-aligned, AND orthogonal-canal residential blocks
  assert.ok(radialAlignedCount >= 80, `expected >= 80 concentric-ring radial homes, got ${radialAlignedCount}`);
  assert.ok(spokeAlignedCount >= 20, `expected >= 20 radial-spoke avenue homes, got ${spokeAlignedCount}`);
  assert.ok(orthoAlignedCount >= 50, `expected >= 50 orthogonal canal/harbor homes, got ${orthoAlignedCount}`);

  // 4. Verify all 4 concentric rings have Grand Canal bridges at their exact Z intersections
  const grandBridges = world.assets.filter((a) => a.pieceId === 'kiriCanalBridge' && Math.abs(a.x) < 1);
  for (const ringR of KIRI_CONCENTRIC_RINGS) {
    const expectedZ = -196 + ringR;
    const match = grandBridges.find((b) => Math.abs(b.z - expectedZ) <= 2.5);
    assert.ok(match, `expected Grand Canal arch bridge at concentric ring R=${ringR} (z=${expectedZ})`);
  }
});

test('Kirigakure generates complete 3D paved boulevards, walking paths, canal promenades, civic plazas, and stone building aprons', async () => {
  const { buildKirigakureRoadNetworkData } = await import('./buildKirigakureRoads');
  const world = buildHiddenMistOpenWorld();
  const roadData = buildKirigakureRoadNetworkData(world.terrain, world.assets);

  // Verify all 5 street/walkway ribbon classes are generated
  const kinds = new Map<string, number>();
  for (const r of roadData.ribbons) {
    kinds.set(r.kind, (kinds.get(r.kind) ?? 0) + 1);
    assert.ok(r.points.length >= 2, `ribbon ${r.id} must have >= 2 points`);
    // Ensure NO road ribbon floats across open canal or deep ocean water!
    for (const pt of r.points) {
      const h = sampleTerrainHeight(world.terrain, pt.x, pt.z);
      assert.ok(
        h >= 0.75,
        `paved ribbon ${r.id} point (${pt.x.toFixed(1)}, ${pt.z.toFixed(1)}) sits over water (h=${h.toFixed(2)})`,
      );
    }
  }
  assert.ok((kinds.get('boulevard') ?? 0) >= 8, `expected concentric ring boulevard segments, got ${kinds.get('boulevard')}`);
  assert.ok((kinds.get('spoke') ?? 0) >= 12, `expected radial spoke avenue segments, got ${kinds.get('spoke')}`);
  assert.ok((kinds.get('alley') ?? 0) >= 10, `expected residential pedestrian alley segments, got ${kinds.get('alley')}`);
  assert.ok((kinds.get('promenade') ?? 0) >= 8, `expected canal & harbor walking promenades, got ${kinds.get('promenade')}`);
  assert.ok((kinds.get('harbor') ?? 0) >= 4, `expected orthogonal harbor street segments, got ${kinds.get('harbor')}`);

  // Verify civic plazas & building stone aprons + front-door walkways eliminate raw grass under buildings
  assert.ok(roadData.plazas.length >= 8, `expected >= 8 raised stone civic plazas, got ${roadData.plazas.length}`);
  assert.ok(
    roadData.buildingWalkways.length >= 260,
    `expected >= 260 urban buildings with stone courtyard aprons & front walkways, got ${roadData.buildingWalkways.length}`,
  );
  for (const bw of roadData.buildingWalkways) {
    assert.ok(bw.apronWidthM >= 10 && bw.apronDepthM >= 10, `building apron too small for ${bw.uid}`);
    assert.ok(bw.walkwayLengthM >= 2.5, `front-door walkway too short for ${bw.uid}`);
  }

  // Verify AAA circular crossroads hubs, bridge approach thresholds, canal balustrades, bollards & moss planters
  assert.ok(
    roadData.intersections.length >= 10,
    `expected >= 10 circular Ring x Spoke intersection hubs, got ${roadData.intersections.length}`,
  );
  assert.ok(
    roadData.bridgeApproaches.length >= 24,
    `expected >= 24 bridge approach landing pads, got ${roadData.bridgeApproaches.length}`,
  );
  assert.ok(
    roadData.canalRailings.length >= 80,
    `expected >= 80 waterfront stone & timber canal balustrade segments, got ${roadData.canalRailings.length}`,
  );
  assert.ok(
    roadData.bollards.length >= 40,
    `expected >= 40 corner bollards & Giboshi bridge pillars, got ${roadData.bollards.length}`,
  );
  assert.ok(
    roadData.planters.length >= 12,
    `expected >= 12 framed stone street moss planters, got ${roadData.planters.length}`,
  );

  // Verify stone pagoda path lanterns are placed along walkways without overlapping buildings
  assert.ok(roadData.lanterns.length >= 60, `expected >= 60 sidewalk path lanterns, got ${roadData.lanterns.length}`);
});

test('1:1 Canon Shonen Jump Mizukage Citadel blueprint defines all rampart arches, 16 towers, 3 round cottages, karst monoliths, and mist curtains', async () => {
  const { buildKirigakureCitadelCanonData, KIRI_CITADEL_CANON_ORIGIN } = await import(
    './buildKirigakureCitadelCanon'
  );
  const citadel = buildKirigakureCitadelCanonData();

  // Default opening viewpoint must frame the 1:1 Mizukage Citadel first
  assert.equal(HIDDEN_MIST_VIEWPOINTS[0].id, 'mist-citadel');

  // Verify sweeping curtain rampart walls including the secondary left arch opening
  assert.equal(citadel.rampartWalls.length, 9);
  const leftArchWall = citadel.rampartWalls.find((w) => w.id === 'rampart-left-arch-wing');
  assert.ok(leftArchWall?.archOpening, 'expected left curtain wall to have secondary semicircular arch opening');

  // Verify all 16 canon cylindrical towers across every foreground, flank, and background role
  assert.equal(citadel.towers.length, 16);
  const roles = new Set(citadel.towers.map((t) => t.role));
  for (const r of [
    'foregroundLeft',
    'archFlank',
    'archFoot',
    'midRight',
    'backgroundSkyscraper',
    'farMistySpire',
  ] as const) {
    assert.ok(roles.has(r), `missing canon tower role ${r}`);
  }
  assert.ok(
    citadel.towers.some((t) => t.capStyle === 'cobaltDome'),
    'expected cobalt-blue domed background skyscraper cylinders',
  );
  assert.ok(
    citadel.towers.some((t) => t.capStyle === 'blueCollarMoss'),
    'expected back-left L3 tower with blue collar + moss crown',
  );

  // Verify all 3 foreground round ring-roofed cottages (moss, plum, blue)
  assert.equal(citadel.cottages.length, 3);
  const roofStyles = new Set(citadel.cottages.map((c) => c.roofStyle));
  assert.deepEqual(roofStyles, new Set(['mossRing', 'plumRing', 'blueRing']));

  // Verify irregular natural mountain massifs (broad multi-lobe ridges, NOT skinny artificial cones!) & mist curtains
  assert.ok(citadel.karstMonoliths.length >= 5, `expected >= 5 mountain massifs, got ${citadel.karstMonoliths.length}`);
  for (const m of citadel.karstMonoliths) {
    assert.ok(m.widthX >= 60, `expected broad irregular mountain massif widthX >= 60m for ${m.id}, got ${m.widthX}`);
    assert.ok(
      m.widthX / m.height >= 0.72,
      `mountain massif ${m.id} too narrow/spiky (widthX/height=${(m.widthX / m.height).toFixed(2)})`,
    );
  }
  assert.ok(citadel.mistLayers.length >= 6, `expected >= 6 valley mist curtains, got ${citadel.mistLayers.length}`);

  // Verify Mizukage Palace is locked to KIRI_CITADEL_CANON_ORIGIN and zero procedural residential buildings clip inside the Citadel Sanctuary
  const world = buildHiddenMistOpenWorld();
  const palace = world.assets.find((a) => a.pieceId === 'kiriMizukagePalace');
  assert.ok(palace, 'expected kiriMizukagePalace in world');
  assert.equal(palace.x, KIRI_CITADEL_CANON_ORIGIN.x);
  assert.equal(palace.z, KIRI_CITADEL_CANON_ORIGIN.z);

  const sanctuaryIntruders = world.assets.filter(
    (a) =>
      RESIDENTIAL_PIECE_IDS.has(a.pieceId as KiriPieceId) &&
      Math.hypot(a.x - KIRI_CITADEL_CANON_ORIGIN.x, a.z - KIRI_CITADEL_CANON_ORIGIN.z) < 52,
  );
  assert.equal(
    sanctuaryIntruders.length,
    0,
    `expected 0 procedural residential buildings intruding into 1:1 Citadel Sanctuary, found ${sanctuaryIntruders.length}`,
  );
});

test('AAA Kirigakure Perimeter Fortress Wall spans the full entrance width, fuses seamlessly to Sea-Gate, encircles West/East borders, and bridges all 4 canal mouths', async () => {
  const { buildKirigakurePerimeterWallData } = await import('./buildKirigakurePerimeterWall');
  const world = buildHiddenMistOpenWorld();
  const wall = buildKirigakurePerimeterWallData(world.terrain);

  // 1. Both wings must fuse seamlessly directly into kiriSeaGateLighthouse bastions (±13.73m, z=290)
  assert.ok(
    Math.abs(wall.seaGateJunctionWest.x + 13.0) < 0.5 && wall.seaGateJunctionWest.z === 290,
    'expected West seawall wing fused directly inside Sea-Gate West bastion',
  );
  assert.ok(
    Math.abs(wall.seaGateJunctionEast.x - 13.0) < 0.5 && wall.seaGateJunctionEast.z === 290,
    'expected East seawall wing fused directly inside Sea-Gate East bastion',
  );

  // 2. Must cover the ENTIRE village entrance & perimeter width (>= 540m span, >= 1,450m total wall)
  const allPts = [...wall.westWaypoints, ...wall.eastWaypoints];
  const minX = Math.min(...allPts.map((p) => p.x));
  const maxX = Math.max(...allPts.map((p) => p.x));
  const minZ = Math.min(...allPts.map((p) => p.z));
  assert.ok(minX <= -278, `expected West border wall to reach <= -278m, got ${minX}`);
  assert.ok(maxX >= 278, `expected East border wall to reach >= +278m, got ${maxX}`);
  assert.ok(minZ <= -220, `expected North cliff anchor to reach <= -220m, got ${minZ}`);
  assert.ok(wall.totalLengthM >= 1450, `expected >= 1,450m continuous perimeter wall, got ${wall.totalLengthM.toFixed(0)}m`);

  // 3. Zero disconnected gaps between consecutive segments on each wing
  for (const wing of ['west', 'east'] as const) {
    const segs = wall.segments.filter((s) => s.wing === wing);
    assert.ok(segs.length >= 15, `expected >= 15 connected ${wing} wall segments, got ${segs.length}`);
    for (let i = 1; i < segs.length; i++) {
      const gap = Math.hypot(segs[i].startX - segs[i - 1].endX, segs[i].startZ - segs[i - 1].endZ);
      assert.ok(gap < 1e-6, `found ${gap}m gap between ${segs[i - 1].id} and ${segs[i].id}`);
    }
  }

  // 4. Must include >= 34 fortified cylindrical bastion watchtowers (including >= 6 multi-tier grand bastions),
  //    all 4 carved Cross-Canal water-gates, and 2 northern mountain feeder stream culvert arches
  assert.ok(wall.bastionCount >= 34, `expected >= 34 fortified bastion watchtowers, got ${wall.bastionCount}`);
  const grandBastions = allPts.filter((p) => p.bastion?.tier === 'grand');
  assert.ok(grandBastions.length >= 6, `expected >= 6 multi-tier grand corner/headland bastions, got ${grandBastions.length}`);
  assert.equal(wall.canalWaterGateCount, 4, 'expected 4 carved canal water-gate arches across North & South Cross Canals');
  assert.equal(
    wall.segments.filter((s) => s.hasFeederCulvert).length,
    2,
    'expected 2 northern Mountain Feeder Stream culvert arches',
  );

  // 5. West Breakwater seawall must crown the seaward crest (z >= 302) and northern anchors must reach
  //    the mountain flanks flanking the Citadel without intruding inside the 62m Citadel Sanctuary
  const westMidBreakwater = wall.westWaypoints.find((w) => w.id === 'W2-mid-breakwater');
  assert.ok(westMidBreakwater && westMidBreakwater.z >= 306, 'expected W2 seawall bastion to crown the outer West Breakwater rim');
  const westLast = wall.westWaypoints[wall.westWaypoints.length - 1];
  const eastLast = wall.eastWaypoints[wall.eastWaypoints.length - 1];
  assert.ok(
    Math.abs(westLast.x) >= 62 && Math.abs(westLast.x) <= 72 && Math.abs(eastLast.x) >= 62 && Math.abs(eastLast.x) <= 72,
    `expected northern wall anchors to meet Citadel flanks cleanly outside 62m Sanctuary (W=${westLast.x}, E=${eastLast.x})`,
  );
});

test('Skyline towers feature all 6 distinct Kirigakure architectural silhouettes with blue/purple crowns and zero canal or sanctuary collisions', async () => {
  const { buildKirigakureSkylineTowersData, SKYLINE_TOWER_SILHOUETTES } = await import('./buildKirigakureSkylineTowers');
  const world = buildHiddenMistOpenWorld();
  const skyline = buildKirigakureSkylineTowersData(world.terrain, world.assets);

  assert.ok(skyline.towers.length >= 28, `expected >= 28 Kage-style skyline towers across village, got ${skyline.towers.length}`);
  assert.ok(skyline.cobaltCount >= 12, `expected >= 12 cobalt-blue domed towers, got ${skyline.cobaltCount}`);
  assert.ok(skyline.plumCount >= 12, `expected >= 12 deep-purple/plum domed towers, got ${skyline.plumCount}`);

  // Verify ALL 6 distinct architectural silhouettes are well represented (not just color swaps!)
  for (const sil of SKYLINE_TOWER_SILHOUETTES) {
    assert.ok(
      (skyline.silhouetteCounts[sil] ?? 0) >= 3,
      `expected >= 3 skyline towers of silhouette '${sil}', got ${skyline.silhouetteCounts[sil] ?? 0}`,
    );
  }

  // Verify broad map distribution (both West and East halves, multiple districts, varied heights)
  const westCount = skyline.towers.filter((t) => t.x < -30).length;
  const eastCount = skyline.towers.filter((t) => t.x > 30).length;
  assert.ok(westCount >= 12 && eastCount >= 12, `expected balanced West (${westCount}) & East (${eastCount}) skyline towers`);

  const heights = skyline.towers.map((t) => t.height);
  assert.ok(Math.max(...heights) - Math.min(...heights) >= 8, 'expected meaningful tower height variance across the skyline');

  // Verify every tower stays clear of the Grand Central Canal & 1:1 Citadel Sanctuary
  for (const t of skyline.towers) {
    assert.ok(Math.abs(t.x) > 18, `skyline tower ${t.id} at x=${t.x} intrudes on Grand Central Canal`);
    assert.ok(!(t.z < -148 && Math.abs(t.x) < 62), `skyline tower ${t.id} intrudes into 1:1 Citadel Sanctuary`);
  }
});

test('Kirigakure waterways & streets populate docks, boats, waterfront markets, connecting footbridges, lanterns, shop signs, balconies, and rooftop details', async () => {
  const { buildKirigakureWaterfrontAndStreetsData } = await import('./buildKirigakureWaterfrontAndStreets');
  const world = buildHiddenMistOpenWorld();
  const data = buildKirigakureWaterfrontAndStreetsData(world.terrain, world.assets);

  assert.ok(data.docks.length >= 20, `expected >= 20 canal/harbor timber docks, got ${data.docks.length}`);
  assert.ok(data.boats.length >= 30, `expected >= 30 moored & drifting wooden sampan boats, got ${data.boats.length}`);
  assert.ok(data.marketStalls.length >= 24, `expected >= 24 waterfront & street market stalls, got ${data.marketStalls.length}`);
  assert.ok(data.footbridges.length >= 12, `expected >= 12 arched pedestrian footbridges, got ${data.footbridges.length}`);
  assert.ok(data.streetLanterns.length >= 40, `expected >= 40 hanging street lanterns, got ${data.streetLanterns.length}`);
  assert.ok(data.lanternGarlands.length >= 12, `expected >= 12 overhead lantern garlands, got ${data.lanternGarlands.length}`);
  assert.ok(data.shopSigns.length >= 30, `expected >= 30 Japanese shop signs & noren curtains, got ${data.shopSigns.length}`);
  assert.ok(data.balconies.length >= 50, `expected >= 50 cantilevered facade balconies, got ${data.balconies.length}`);
  assert.ok(data.rooftopDetails.length >= 50, `expected >= 50 rooftop water tanks, chimneys, vents & finials, got ${data.rooftopDetails.length}`);

  // Every boat must float cleanly at waterLevel
  for (const b of data.boats) {
    assert.ok(
      Math.abs(b.y - world.terrain.waterLevel) <= 0.25,
      `waterfront boat ${b.id} not floating at waterLevel (y=${b.y}, water=${world.terrain.waterLevel})`,
    );
  }

  // Every pedestrian footbridge must stay clear of existing main ring-road canal bridges
  const mainBridges = world.assets.filter((a) => a.pieceId === 'kiriCanalBridge');
  for (const fb of data.footbridges) {
    const clash = mainBridges.find((mb) => Math.hypot(mb.x - fb.x, mb.z - fb.z) < 12);
    assert.equal(
      clash,
      undefined,
      `pedestrian footbridge ${fb.id} at (${fb.x}, ${fb.z}) overlaps main bridge at (${clash?.x}, ${clash?.z})`,
    );
  }

  // All 4 rooftop detail types must be represented
  const roofKinds = new Set(data.rooftopDetails.map((r) => r.kind));
  assert.deepEqual(roofKinds, new Set(['waterTank', 'chimney', 'skylightVent', 'trellisFinial']));

  // Grand Canal dedicated waterfront check: wooden docks, small fishing boats, and market stalls along BOTH banks!
  const grandDocksW = data.docks.filter((d) => d.id.startsWith('dock-grand-W-'));
  const grandDocksE = data.docks.filter((d) => d.id.startsWith('dock-grand-E-'));
  assert.ok(
    grandDocksW.length >= 6 && grandDocksE.length >= 6,
    `expected >= 6 wooden docks on BOTH West (${grandDocksW.length}) & East (${grandDocksE.length}) Grand Canal banks`,
  );

  const grandWorldBoats = world.assets.filter(
    (a) => a.pieceId === 'kiriCanalBoat' && Math.abs(a.x) <= 10 && a.z >= -95 && a.z <= 220,
  );
  assert.ok(
    grandWorldBoats.length >= 10,
    `expected >= 10 small fishing boats along Grand Canal in hiddenMistWorld, got ${grandWorldBoats.length}`,
  );

  const grandReedDocks = world.assets.filter(
    (a) => a.pieceId === 'kiriCanalReedDockProps' && Math.abs(a.x) <= 15 && a.z >= -95 && a.z <= 220,
  );
  assert.ok(
    grandReedDocks.length >= 8,
    `expected >= 8 wooden mooring/reed dock clusters along Grand Canal in hiddenMistWorld, got ${grandReedDocks.length}`,
  );

  const grandStallsW = data.marketStalls.filter((s) => s.id.startsWith('stall-grand-W-'));
  const grandStallsE = data.marketStalls.filter((s) => s.id.startsWith('stall-grand-E-'));
  assert.ok(
    grandStallsW.length >= 8 && grandStallsE.length >= 8,
    `expected >= 8 waterfront market stalls on BOTH West (${grandStallsW.length}) & East (${grandStallsE.length}) Grand Canal quays`,
  );

  // Anti-overlap regression checks for Grand Canal (z in [-95, 220]):
  // 1) Reed dock clusters must stay >= 3.5m clear along Z from wooden docks on the same bank
  const grandDocks = [...grandDocksW, ...grandDocksE];
  for (const reed of grandReedDocks) {
    const clash = grandDocks.find(
      (d) => Math.sign(reed.x) === Math.sign(d.x) && Math.abs(reed.z - d.z) < 3.5,
    );
    assert.equal(
      clash,
      undefined,
      `Grand Canal reed dock at (${reed.x}, ${reed.z}) overlaps wooden dock ${clash?.id} at (${clash?.x}, ${clash?.z})`,
    );
  }

  // 2) All Grand Canal boats (placed assets + moored/drifting waterfront boats) must not collide with each other or wooden docks
  const grandWaterfrontBoats = data.boats.filter((b) => Math.abs(b.x) < 12 && b.z >= -95 && b.z <= 220);
  const allGrandBoats = [
    ...grandWorldBoats.map((b, idx) => ({ id: `world-boat-${idx}`, x: b.x, z: b.z })),
    ...grandWaterfrontBoats.map((b) => ({ id: b.id, x: b.x, z: b.z })),
  ];
  for (let i = 0; i < allGrandBoats.length; i++) {
    for (let j = i + 1; j < allGrandBoats.length; j++) {
      const a = allGrandBoats[i];
      const b = allGrandBoats[j];
      const tooClose = Math.abs(a.x - b.x) < 2.2 && Math.abs(a.z - b.z) < 5.2;
      assert.equal(
        tooClose,
        false,
        `Grand Canal boats collide: ${a.id} (${a.x}, ${a.z}) vs ${b.id} (${b.x}, ${b.z})`,
      );
    }
    const dockClash = grandDocks.find(
      (d) => Math.abs(allGrandBoats[i].x - d.x) < 4.5 && Math.abs(allGrandBoats[i].z - d.z) < 2.8,
    );
    assert.equal(
      dockClash,
      undefined,
      `Grand Canal boat ${allGrandBoats[i].id} overlaps wooden dock ${dockClash?.id}`,
    );
  }

  // 3) Grand Canal market stalls must stay clear of wooden dock stair entrances on the same bank
  for (const stall of [...grandStallsW, ...grandStallsE]) {
    const stairClash = grandDocks.find(
      (d) => Math.sign(stall.x) === Math.sign(d.x) && Math.abs(stall.z - d.z) < 3.2,
    );
    assert.equal(
      stairClash,
      undefined,
      `Grand Canal stall ${stall.id} at (${stall.x}, ${stall.z}) blocks dock stairs ${stairClash?.id} at (${stairClash?.x}, ${stairClash?.z})`,
    );
  }
});

test('Kirigakure Ninja Academy campus maintains generous separation from surrounding buildings and grounds swing tree, play lawn, study pavilion, water pool & training range', async () => {
  const { KIRI_ACADEMY_CAMPUS_BOUNDS, isInsideAcademyCampus } = await import('./hiddenMistWorld');
  const { buildKirigakureAcademyCampusData } = await import('./buildKirigakureAcademyCampus');
  const { buildKirigakureSkylineTowersData } = await import('./buildKirigakureSkylineTowers');
  const { buildKirigakureWaterfrontAndStreetsData } = await import('./buildKirigakureWaterfrontAndStreets');

  const world = buildHiddenMistOpenWorld();
  const campus = buildKirigakureAcademyCampusData(world.terrain);
  const skyline = buildKirigakureSkylineTowersData(world.terrain, world.assets);
  const streets = buildKirigakureWaterfrontAndStreetsData(world.terrain, world.assets);

  // 1. Academy hall must sit inside the dedicated spacious campus
  const academyHall = world.assets.find((a) => a.pieceId === 'kiriAcademyCompound');
  assert.ok(academyHall, 'expected kiriAcademyCompound to be placed in world');
  assert.ok(
    isInsideAcademyCampus(academyHall.x, academyHall.z, 0),
    `expected Academy Hall (${academyHall.x}, ${academyHall.z}) inside campus bounds`,
  );

  // 2. Generous separation: ZERO non-academy buildings or skyline towers inside campus + breathing buffer!
  const intruders = world.assets.filter(
    (a) =>
      a.pieceId !== 'kiriAcademyCompound' &&
      a.pieceId !== 'kiriMistShrineBrazier' &&
      a.pieceId !== 'kiriDenseMistBank' &&
      a.pieceId !== 'kiriCanalBridge' &&
      isInsideAcademyCampus(a.x, a.z, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 2),
  );
  assert.equal(
    intruders.length,
    0,
    `expected 0 crowding buildings inside Academy campus + buffer, found ${intruders.map((a) => `${a.pieceId}@(${a.x},${a.z})`).join(', ')}`,
  );

  const intrudingTowers = skyline.towers.filter((t) =>
    isInsideAcademyCampus(t.x, t.z, t.radius + 10),
  );
  assert.equal(
    intrudingTowers.length,
    0,
    `expected 0 skyline towers crowding the Academy campus, found ${intrudingTowers.map((t) => t.id).join(', ')}`,
  );

  // 3. Zero commercial market stalls inside the Academy student grounds
  const intrudingStalls = streets.marketStalls.filter((s) => isInsideAcademyCampus(s.x, s.z, 0));
  assert.equal(intrudingStalls.length, 0, 'expected 0 commercial market stalls inside Academy student grounds');

  // 4. Verify all student play, learning & training features exist and are grounded on the flat dry campus terrace!
  assert.ok(campus.kunaiTargets.length >= 5, `expected >= 5 kunai training posts, got ${campus.kunaiTargets.length}`);
  assert.ok(campus.studentBenches.length >= 8, `expected >= 8 student benches, got ${campus.studentBenches.length}`);
  assert.ok(campus.agilityStumps.length >= 6, `expected >= 6 play agility stumps, got ${campus.agilityStumps.length}`);
  assert.ok(campus.waterWalkingPool.pilingCount >= 7, 'expected >= 7 chakra water-walking balance pilings');
  assert.ok(campus.sparringRing.radiusM >= 5.5, 'expected generous circular taijutsu sparring ring');
  assert.ok(campus.fenceSegments.length >= 6, 'expected enclosed stone-and-iron campus perimeter wall with gates');

  const keyPoints = [
    campus.mainGate,
    campus.swingTree,
    campus.swingSeat,
    campus.lecturePavilion,
    campus.weaponRack,
    campus.noticeboard,
    campus.schoolBell,
    campus.drinkingFountain,
    ...campus.kunaiTargets,
  ];
  for (const pt of keyPoints) {
    assert.ok(
      isInsideAcademyCampus(pt.x, pt.z, 1),
      `campus feature ${pt.id} at (${pt.x}, ${pt.z}) should sit inside Academy campus bounds`,
    );
    assert.ok(
      pt.y >= 2.6 && pt.y <= 4.0,
      `campus feature ${pt.id} should rest on the level Academy terrace (~3.28m), got y=${pt.y}`,
    );
  }
});

test('Kirigakure rooftop parkour network forms continuous jumpable roof chains with wooden planks, shinobi tightropes, narrow bridges, street climbs, and zero water or sanctuary intrusion', async () => {
  const { isInsideAcademyCampus, KIRI_ACADEMY_CAMPUS_BOUNDS } = await import('./hiddenMistWorld');
  const { buildKirigakureRooftopParkourData } = await import('./buildKirigakureRooftopParkour');
  const world = buildHiddenMistOpenWorld();
  const parkour = buildKirigakureRooftopParkourData(world.terrain, world.assets);

  // 1. Dedicated Rooftop Run viewpoint must be registered
  assert.ok(
    HIDDEN_MIST_VIEWPOINTS.some((v) => v.id === 'mist-parkour'),
    'expected mist-parkour camera viewpoint in HIDDEN_MIST_VIEWPOINTS',
  );

  // 2. Dense seamless rooftop network with planks, tightropes, narrow bridges, and long residential chains
  assert.ok(parkour.links.length >= 160, `expected >= 160 jumpable roof-to-roof links, got ${parkour.links.length}`);
  assert.ok(parkour.jumpRamps.length >= 60, `expected >= 60 wooden planks & launch springboards, got ${parkour.jumpRamps.length}`);
  const directPlanks = parkour.jumpRamps.filter((r) => r.isDirectPlank);
  assert.ok(directPlanks.length >= 25, `expected >= 25 direct twin-beam interconnecting wooden planks, got ${directPlanks.length}`);
  assert.ok(
    parkour.catwalkBridges.length >= 30,
    `expected >= 30 narrow rooftop bridges, got ${parkour.catwalkBridges.length}`,
  );
  assert.ok(
    parkour.shinobiRopes.length >= 30,
    `expected >= 30 taut shinobi rooftop tightropes, got ${parkour.shinobiRopes.length}`,
  );
  assert.ok(
    parkour.streetClimbs.length >= 16,
    `expected >= 16 stepped street-to-roof access climbs, got ${parkour.streetClimbs.length}`,
  );
  assert.ok(
    parkour.junctionDecks.length >= 20,
    `expected >= 20 flush rooftop ridge running decks, got ${parkour.junctionDecks.length}`,
  );
  assert.ok(
    parkour.longestChainBuildings >= 20,
    `expected longest unbroken rooftop parkour chain >= 20 buildings across residential blocks, got ${parkour.longestChainBuildings}`,
  );

  // 3. Every link must stay within realistic shinobi jump/rope heights, avoid open canal water, and stay clear of Citadel/Academy sanctuaries
  for (const link of parkour.links) {
    assert.ok(
      link.heightDeltaM <= 4.7,
      `parkour link ${link.id} height delta too steep (${link.heightDeltaM}m)`,
    );
    const maxGap = link.kind === 'shinobiRope' ? 13.5 : 9.5;
    assert.ok(
      link.edgeGapM >= 0.65 && link.edgeGapM <= maxGap,
      `parkour link ${link.id} (${link.kind}) edge gap out of range (${link.edgeGapM}m)`,
    );
    const midX = (link.ax + link.bx) * 0.5;
    const midZ = (link.az + link.bz) * 0.5;
    assert.ok(
      sampleTerrainHeight(world.terrain, midX, midZ) >= 1.0,
      `parkour link ${link.id} crosses open water at (${midX.toFixed(1)}, ${midZ.toFixed(1)})`,
    );
    assert.ok(
      !(midZ < -144 && Math.abs(midX) < 62),
      `parkour link ${link.id} intrudes into Mizukage Citadel Sanctuary`,
    );
    assert.ok(
      !isInsideAcademyCampus(midX, midZ, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 6),
      `parkour link ${link.id} intrudes into Ninja Academy Campus`,
    );
  }

  // 4. Every street-to-roof climb must be grounded on dry street terrain
  for (const climb of parkour.streetClimbs) {
    const h = sampleTerrainHeight(world.terrain, climb.baseX, climb.baseZ);
    assert.ok(
      Math.abs(h - climb.baseY) <= 0.2 && climb.baseY >= 1.35,
      `street climb ${climb.id} not grounded on dry street (baseY=${climb.baseY}, terrain=${h.toFixed(2)})`,
    );
  }
});

test('Kirigakure village life adds grounded harbor ships, collision-free coastal trees, canal waterwheels, monumental Torii gateways, mossy Suijin shrines, drifting mist wisps, and soaring herons', async () => {
  const { isInsideAcademyCampus, KIRI_ACADEMY_CAMPUS_BOUNDS } = await import('./hiddenMistWorld');
  const { buildKirigakureVillageLifeData } = await import('./buildKirigakureVillageLife');
  const world = buildHiddenMistOpenWorld();
  const life = buildKirigakureVillageLifeData(world.terrain, world.assets);

  // 1. Harbor ships must float over deep harbor bay water
  assert.ok(life.harborShips.length >= 5, `expected >= 5 Kirigakure harbor vessels, got ${life.harborShips.length}`);
  for (const ship of life.harborShips) {
    const seabed = sampleTerrainHeight(world.terrain, ship.x, ship.z);
    assert.ok(
      seabed <= -0.9,
      `harbor ship ${ship.id} at (${ship.x}, ${ship.z}) sits over shallow/dry terrain (h=${seabed.toFixed(2)})`,
    );
  }

  // 2. Urban weeping willows & coastal pines must be plentiful and clear of roads, water, Citadel Sanctuary & Academy Campus
  assert.ok(life.urbanTrees.length >= 50, `expected >= 50 collision-free urban willows & pines, got ${life.urbanTrees.length}`);
  for (const tree of life.urbanTrees) {
    const h = sampleTerrainHeight(world.terrain, tree.x, tree.z);
    assert.ok(h >= 1.5, `urban tree ${tree.id} sits in water (h=${h.toFixed(2)})`);
    const roadDist = distanceToCanonRoadM(tree.x, tree.z);
    assert.ok(
      roadDist >= 4.8,
      `urban tree ${tree.id} at (${tree.x}, ${tree.z}) encroaches on roadway (dist=${roadDist.toFixed(2)}m)`,
    );
    assert.ok(
      !(tree.z < -144 && Math.abs(tree.x) < 62),
      `urban tree ${tree.id} intrudes into Mizukage Citadel Sanctuary`,
    );
    assert.ok(
      !isInsideAcademyCampus(tree.x, tree.z, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 4),
      `urban tree ${tree.id} intrudes into Ninja Academy Campus`,
    );
  }

  // 3. Hydraulic waterwheels, monumental Torii gateways, mossy Suijin shrines, valley mist wisps & soaring coastal herons
  assert.ok(life.waterwheels.length >= 6, `expected >= 6 canal waterwheels, got ${life.waterwheels.length}`);
  for (const wh of life.waterwheels) {
    const inX = Math.cos(wh.rotY);
    const inZ = -Math.sin(wh.rotY);
    const hBank = sampleTerrainHeight(world.terrain, wh.x - inX * 2.8, wh.z - inZ * 2.8);
    const hWater = sampleTerrainHeight(world.terrain, wh.x + inX * 2.8, wh.z + inZ * 2.8);
    assert.ok(
      hBank >= 1.0 && hWater <= 0.3,
      `waterwheel ${wh.id} misaligned with bank/water (hBank=${hBank.toFixed(2)}, hWater=${hWater.toFixed(2)})`,
    );
  }
  assert.ok(life.toriiGateways.length >= 4, `expected >= 4 monumental Torii gateways, got ${life.toriiGateways.length}`);
  for (const torii of life.toriiGateways) {
    assert.ok(torii.widthM >= 8.5 && torii.heightM >= 7.5, `Torii ${torii.id} too narrow or low for boulevard clearance`);
  }
  assert.ok(life.mistShrines.length >= 6, `expected >= 6 mossy Suijin shrines, got ${life.mistShrines.length}`);
  assert.ok(life.mistWisps.length >= 10, `expected >= 10 valley mist wisps, got ${life.mistWisps.length}`);
  assert.ok(life.soaringBirds.length >= 10, `expected >= 10 soaring coastal mist-herons, got ${life.soaringBirds.length}`);

  // 4. Map integrity regression checks: dry MainGate, submerged waterfront boats, dry clear stalls
  const mainGate = world.assets.find((a) => a.pieceId === 'kiriMainGate');
  assert.ok(mainGate, 'expected kiriMainGate on Mizukage Esplanade');
  assert.ok(
    sampleTerrainHeight(world.terrain, mainGate.x, mainGate.z) >= 2.0,
    `kiriMainGate sits underwater at (${mainGate.x}, ${mainGate.z})`,
  );

  const { buildKirigakureWaterfrontAndStreetsData } = await import('./buildKirigakureWaterfrontAndStreets');
  const wf = buildKirigakureWaterfrontAndStreetsData(world.terrain, world.assets);
  for (const boat of wf.boats) {
    const h = sampleTerrainHeight(world.terrain, boat.x, boat.z);
    assert.ok(h <= -0.45, `waterfront boat ${boat.id} grounded on dry terrain (h=${h.toFixed(2)})`);
  }
  for (const stall of wf.marketStalls) {
    const h = sampleTerrainHeight(world.terrain, stall.x, stall.z);
    assert.ok(h >= 1.5, `market stall ${stall.id} sits too close to wet canal rim (h=${h.toFixed(2)})`);
  }
  for (const a of world.assets) {
    if (a.pieceId === 'kiriCanalBoat') {
      const h = sampleTerrainHeight(world.terrain, a.x, a.z);
      assert.ok(h <= -0.45, `kiriCanalBoat at (${a.x}, ${a.z}) grounded on dry terrain (h=${h.toFixed(2)})`);
    }
    if (a.pieceId === 'kiriKarstSpire') {
      const h = sampleTerrainHeight(world.terrain, a.x, a.z);
      assert.ok(h <= -0.8, `kiriKarstSpire sea stack at (${a.x}, ${a.z}) clips dry headland (h=${h.toFixed(2)})`);
    }
    if (a.pieceId === 'kiriWaterfallAqueduct') {
      const h = sampleTerrainHeight(world.terrain, a.x, a.z);
      assert.ok(h <= -1.5, `kiriWaterfallAqueduct at (${a.x}, ${a.z}) not grounded on feeder stream bed (h=${h.toFixed(2)})`);
    }
  }
  const { buildKirigakureSkylineTowersData } = await import('./buildKirigakureSkylineTowers');
  const skyline = buildKirigakureSkylineTowersData(world.terrain, world.assets);
  for (const torii of life.toriiGateways) {
    for (const tower of skyline.towers) {
      const dist = Math.hypot(tower.x - torii.x, tower.z - torii.z) - tower.radius - torii.widthM * 0.5;
      assert.ok(
        dist >= 1.0,
        `Torii ${torii.id} at (${torii.x}, ${torii.z}) clips skyline tower ${tower.id} (clearance=${dist.toFixed(2)}m)`,
      );
    }
  }
});

test('Kirigakure hydraulic water flow field directs Grand Canal, Cross Canals, Feeder Streams, Water-Gates, and Harbor Sea-Gate without clipping docks', async () => {
  const { evaluateKirigakureWaterFlow } = await import('./kirigakureWaterFlow');

  // 1. Grand Central Canal center & quay edge
  const grandCenter = evaluateKirigakureWaterFlow(0, 48);
  assert.equal(grandCenter.zone, 'grandCanal');
  assert.ok(grandCenter.vz > 0.95 && Math.abs(grandCenter.vx) < 0.05, `expected Grand Canal +Z flow, got (${grandCenter.vx}, ${grandCenter.vz})`);
  assert.ok(grandCenter.speed >= 1.15, `expected brisk Grand Canal current >= 1.15, got ${grandCenter.speed}`);
  assert.equal(grandCenter.swellAmp, 0, 'expected zero vertex swell inside Grand Canal');

  const grandEdge = evaluateKirigakureWaterFlow(9.6, 48);
  assert.ok(grandEdge.foamMask > 0.25, `expected quay-wall edge foam along Grand Canal wall, got ${grandEdge.foamMask}`);

  // 2. North & South Cross Canals converge inward from West (+X) & East (-X) Water-Gates toward Grand Canal
  const northWest = evaluateKirigakureWaterFlow(-160, KIRI_ORTHOGONAL_CANALS.northCrossZ);
  const northEast = evaluateKirigakureWaterFlow(160, KIRI_ORTHOGONAL_CANALS.northCrossZ);
  assert.equal(northWest.zone, 'northCrossCanal');
  assert.equal(northEast.zone, 'northCrossCanal');
  assert.ok(northWest.vx > 0.75, `expected West Cross Canal inward +X flow, got vx=${northWest.vx}`);
  assert.ok(northEast.vx < -0.75, `expected East Cross Canal inward -X flow, got vx=${northEast.vx}`);

  // 4 Perimeter Water-Gates boost flow velocity & create swirling whitewater wake foam
  for (const [gx, gz] of [
    [-278, KIRI_ORTHOGONAL_CANALS.northCrossZ],
    [278, KIRI_ORTHOGONAL_CANALS.northCrossZ],
    [-278, KIRI_ORTHOGONAL_CANALS.southCrossZ],
    [278, KIRI_ORTHOGONAL_CANALS.southCrossZ],
  ] as const) {
    const gate = evaluateKirigakureWaterFlow(gx, gz);
    assert.equal(gate.zone, 'waterGate', `expected waterGate zone at (${gx}, ${gz})`);
    assert.ok(gate.speed >= 1.45, `expected boosted water-gate flow speed >= 1.45, got ${gate.speed}`);
    assert.ok(gate.foamMask >= 0.7, `expected turbulent water-gate foam >= 0.7, got ${gate.foamMask}`);
    assert.equal(gate.swellAmp, 0);
  }

  // 3. Mountain Feeder Streams flow South (+Z) from Waterfall Aqueduct plunge pools
  const feeder = evaluateKirigakureWaterFlow(KIRI_ORTHOGONAL_CANALS.westFeederX, -110);
  assert.equal(feeder.zone, 'feederStream');
  assert.ok(feeder.vz > 0.95 && feeder.speed >= 1.25);

  const plungePool = evaluateKirigakureWaterFlow(KIRI_ORTHOGONAL_CANALS.eastFeederX, -184);
  assert.ok(plungePool.foamMask >= 0.85, `expected intense waterfall plunge foam, got ${plungePool.foamMask}`);

  // 4. Harbor Sea-Gate Narrows surges South with concentrated bastion wake foam
  const seaGateCore = evaluateKirigakureWaterFlow(0, 290);
  assert.equal(seaGateCore.zone, 'seaGateChannel');
  assert.ok(seaGateCore.vz > 0.95 && seaGateCore.speed >= 1.85, `expected peak Sea-Gate surge >= 1.85, got ${seaGateCore.speed}`);
  assert.equal(seaGateCore.swellAmp, 0, 'expected zero vertex swell under Sea-Gate sill');

  const seaGateBastion = evaluateKirigakureWaterFlow(8.8, 290);
  assert.ok(seaGateBastion.foamMask >= 0.7, `expected Sea-Gate bastion wake foam >= 0.7, got ${seaGateBastion.foamMask}`);

  // 5. Harbor Bay inner piers keep zero vertical wave clipping, rising smoothly only in outer open sea
  const harborPierWater = evaluateKirigakureWaterFlow(-86, 250);
  assert.equal(harborPierWater.zone, 'harborBay');
  assert.equal(harborPierWater.swellAmp, 0);

  const openSea = evaluateKirigakureWaterFlow(45, 360);
  assert.equal(openSea.zone, 'openSea');
  assert.ok(openSea.swellAmp > 0.85, `expected open ocean swell envelope > 0.85 past Sea-Gate, got ${openSea.swellAmp}`);
});

test('Kirigakure key city venues map strictly to valid asset-bank interiors/props and resolve clean doorway portals', async () => {
  const {
    KIRIGAKURE_VENUE_INTERIORS,
    resolveKirigakureVenuePortals,
    findResolvedVenueByAssetUid,
    findNearestResolvedVenue,
  } = await import('./kirigakureVenueInteriors');

  const world = buildHiddenMistOpenWorld();
  const resolved = resolveKirigakureVenuePortals(world.assets, world.terrain);

  assert.equal(
    resolved.length,
    KIRIGAKURE_VENUE_INTERIORS.length,
    `expected all ${KIRIGAKURE_VENUE_INTERIORS.length} Kirigakure venues to resolve onto placed buildings, got ${resolved.length}`,
  );
  assert.ok(resolved.length >= 10, `expected at least 10 enterable key venues, got ${resolved.length}`);

  const seenUids = new Set<string>();
  const seenIds = new Set<string>();

  for (const venue of resolved) {
    assert.ok(!seenIds.has(venue.spec.id), `duplicate venue id ${venue.spec.id}`);
    seenIds.add(venue.spec.id);
    assert.ok(!seenUids.has(venue.assetUid), `two venues bound to same assetUid ${venue.assetUid}`);
    seenUids.add(venue.assetUid);

    // Every exterior pieceId and every interior/prop module pieceId must exist in the asset bank
    assert.ok(venue.spec.shortTitle.trim().length > 0, `missing shortTitle for ${venue.spec.id}`);
    assert.ok(
      NARUTO_PIECE_MAP[venue.spec.exteriorPieceId],
      `missing exterior spec for ${venue.spec.exteriorPieceId}`,
    );
    const roomModules = venue.spec.modules.filter((m) => m.role === 'room');
    assert.ok(roomModules.length >= 1, `venue ${venue.spec.id} must have at least 1 interior room module`);

    for (const mod of venue.spec.modules) {
      const pieceSpec = NARUTO_PIECE_MAP[mod.pieceId];
      assert.ok(pieceSpec, `missing asset-bank pieceId ${mod.pieceId} in venue ${venue.spec.id}`);
      assert.ok(
        mod.pieceId.startsWith('interiorKiri') || mod.pieceId.startsWith('arsenal'),
        `expected Kirigakure interior or neutral arsenal asset in ${venue.spec.id}, found ${mod.pieceId}`,
      );
      assert.ok(Number.isFinite(mod.x) && Number.isFinite(mod.y) && Number.isFinite(mod.z));
      assert.ok(mod.y >= 0, `module ${mod.pieceId} in ${venue.spec.id} cannot sit below y=0`);
      if (mod.role === 'prop') {
        assert.ok(
          mod.y >= 0.43 && mod.y <= 0.72,
          `prop ${mod.pieceId} in ${venue.spec.id} should rest cleanly on floor/dais (got y=${mod.y})`,
        );
      }
    }

    // Composed multi-wing rooms must not overlap along X (2x1 Kiri rooms/kits are 11.2m -> min 11.2m center delta)
    for (let i = 0; i < roomModules.length; i++) {
      for (let j = i + 1; j < roomModules.length; j++) {
        const distX = Math.abs(roomModules[i].x - roomModules[j].x);
        const distZ = Math.abs(roomModules[i].z - roomModules[j].z);
        assert.ok(
          distX >= 11.2 || distZ >= 5.5,
          `composed wings in ${venue.spec.id} overlap (${distX.toFixed(2)}m apart along X)`,
        );
      }
    }

    // Doorway portal must sit cleanly above water level and resolve back by UID and proximity
    assert.ok(
      venue.doorwayPos.y > world.terrain.waterLevel,
      `doorway portal for ${venue.spec.id} must clear water level (got y=${venue.doorwayPos.y})`,
    );
    if (venue.spec.id === 'mizukage-citadel') {
      assert.ok(
        Math.abs(venue.doorwayPos.x - -1.6) < 0.75,
        `Mizukage Citadel doorway should align cleanly with forecourt axis (got x=${venue.doorwayPos.x})`,
      );
      assert.ok(
        venue.doorwayPos.z >= -184 && venue.doorwayPos.z <= -172,
        `Mizukage Citadel doorway should sit on forecourt walkway (got z=${venue.doorwayPos.z})`,
      );
    }
    assert.equal(findResolvedVenueByAssetUid(resolved, venue.assetUid)?.spec.id, venue.spec.id);
    assert.equal(
      findNearestResolvedVenue(resolved, venue.doorwayPos.x, venue.doorwayPos.z, 2)?.spec.id,
      venue.spec.id,
    );

    // Adjacent venue links must point to valid Kirigakure venues
    for (const adjId of venue.spec.adjacentVenueIds) {
      assert.ok(
        KIRIGAKURE_VENUE_INTERIORS.some((v) => v.id === adjId),
        `invalid adjacentVenueId "${adjId}" referenced by ${venue.spec.id}`,
      );
    }
  }
});






