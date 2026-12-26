import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canPlacePiece,
  findPieceAtCell,
  getLayoutsForRealm,
  getPiecesForRealm,
  getRotatedFootprint,
  GRID_COLS,
  GRID_ROWS,
  GRID_UNIT,
  gridCellToWorldCenter,
  HUECO_MUNDO_INTERIOR_PIECES,
  HUECO_MUNDO_PIECES,
  isWithinGridBounds,
  KARAKURA_INTERIOR_PIECES,
  KARAKURA_PIECES,
  KIT_PIECES,
  nextRotation,
  SOUL_SOCIETY_INTERIOR_PIECES,
  SOUL_SOCIETY_PIECES,
  STARTER_LAYOUTS,
  worldPointToGridOrigin,
} from './kitSpecs';

test('kit catalog has 237 unique modular pieces (71 Soul Society + 24 SS Interiors + 44 Karakura Town + 30 KT Interiors + 44 Hueco Mundo + 24 HM Interiors) with valid dimensions and GLB filenames', () => {
  assert.equal(HUECO_MUNDO_PIECES.length, 44);
  assert.equal(HUECO_MUNDO_INTERIOR_PIECES.length, 24);
  assert.equal(KARAKURA_PIECES.length, 44);
  assert.equal(KARAKURA_INTERIOR_PIECES.length, 30);
  assert.equal(SOUL_SOCIETY_PIECES.length, 71);
  assert.equal(SOUL_SOCIETY_INTERIOR_PIECES.length, 24);
  assert.equal(KIT_PIECES.length, 237);
  assert.equal(getPiecesForRealm('huecoMundo').length, 44);
  assert.equal(getPiecesForRealm('huecoMundoInterior').length, 24);
  assert.equal(getPiecesForRealm('karakura').length, 44);
  assert.equal(getPiecesForRealm('karakuraInterior').length, 30);
  assert.equal(getPiecesForRealm('soulSociety').length, 71);
  assert.equal(getPiecesForRealm('soulSocietyInterior').length, 24);

  const ids = new Set<string>();
  const names = new Set<string>();
  for (const piece of KIT_PIECES) {
    assert.ok(!ids.has(piece.id), `duplicate id: ${piece.id}`);
    assert.ok(!names.has(piece.fileName), `duplicate filename: ${piece.fileName}`);
    ids.add(piece.id);
    names.add(piece.fileName);
    assert.ok(piece.gridW >= 1 && piece.gridD >= 1);
    assert.ok(piece.heightM > 0.1);
    assert.ok(piece.inspectorDistance > 5.0);
  }
});

test('rotation swaps width and depth for non-square footprints across all 3 realms', () => {
  assert.deepEqual(getRotatedFootprint('aizenPalace', 0), { w: 4, d: 3 });
  assert.deepEqual(getRotatedFootprint('aizenPalace', 1), { w: 3, d: 4 });
  assert.deepEqual(getRotatedFootprint('lasNochesFiveTowerDome', 0), { w: 4, d: 3 });
  assert.deepEqual(getRotatedFootprint('lasNochesFiveTowerDome', 1), { w: 3, d: 4 });
  assert.deepEqual(getRotatedFootprint('menosCanopyGrove', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('menosCanopyGrove', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('negalRuinsUraharaBase', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('negalRuinsUraharaBase', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('lasNochesDomeRooftop', 0), { w: 4, d: 3 });
  assert.deepEqual(getRotatedFootprint('lasNochesDomeRooftop', 1), { w: 3, d: 4 });
  assert.deepEqual(getRotatedFootprint('tresCifrasNest', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('tresCifrasNest', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('huecoQuartzCliffWall', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('huecoQuartzCliffWall', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('dangaiPrecipiceGate', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('dangaiPrecipiceGate', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('shihoinNobleEstate', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('shihoinNobleEstate', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('seireiteiCliffTerrace', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('seireiteiCliffTerrace', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('espadaTowerGate', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('espadaTowerGate', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('arrancarFraccionVilla', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('arrancarFraccionVilla', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('espadaPrivateQuarters', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('espadaPrivateQuarters', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('arrancarWatchBridge', 0), { w: 3, d: 1 });
  assert.deepEqual(getRotatedFootprint('arrancarWatchBridge', 1), { w: 1, d: 3 });
  assert.deepEqual(getRotatedFootprint('seireiteiBenchLanterns', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('seireiteiBenchLanterns', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('goteiSupplyWagon', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('goteiSupplyWagon', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('kuchikiManorGate', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('kuchikiManorGate', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('kidoCorpsHQ', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('kidoCorpsHQ', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('kidoSenkaimonChamber', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('kidoSenkaimonChamber', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiBridgeShrine', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('rukongaiBridgeShrine', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('senzaikyuSkyBridge', 0), { w: 3, d: 1 });
  assert.deepEqual(getRotatedFootprint('senzaikyuSkyBridge', 1), { w: 1, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiCoveredBridgeGate', 0), { w: 3, d: 1 });
  assert.deepEqual(getRotatedFootprint('rukongaiCoveredBridgeGate', 1), { w: 1, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiRowhouse', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('rukongaiRowhouse', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiCarpenterYard', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('rukongaiCarpenterYard', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiRyokanInn', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('rukongaiRyokanInn', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiThatchFarmhouse', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('rukongaiThatchFarmhouse', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiWaterwheelMill', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('rukongaiWaterwheelMill', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('rukongaiDistrictGate', 0), { w: 3, d: 1 });
  assert.deepEqual(getRotatedFootprint('rukongaiDistrictGate', 1), { w: 1, d: 3 });
  assert.deepEqual(getRotatedFootprint('karakuraWarehouse', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('karakuraWarehouse', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('karakuraBathhouse', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('karakuraBathhouse', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('karakuraTaxiStand', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('karakuraTaxiStand', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('karakuraOfficeTower', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('karakuraOfficeTower', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('karakuraDeptStore', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('karakuraDeptStore', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('intCaptainOffice', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('intCaptainOffice', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('intBarracksStairs', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('intBarracksStairs', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('hmIntEspadaMeetingRoom', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('hmIntEspadaMeetingRoom', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('hmIntGrandStairs', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('hmIntGrandStairs', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('ktIntKurosakiLiving', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('ktIntKurosakiLiving', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('ktIntHouseStairs', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('ktIntHouseStairs', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('ktIntSchoolRooftop', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('ktIntSchoolRooftop', 1), { w: 2, d: 3 });
  assert.deepEqual(getRotatedFootprint('ktIntSchoolStairwell', 0), { w: 2, d: 1 });
  assert.deepEqual(getRotatedFootprint('ktIntSchoolStairwell', 1), { w: 1, d: 2 });
  assert.deepEqual(getRotatedFootprint('ktIntSchoolGymCourt', 0), { w: 3, d: 2 });
  assert.deepEqual(getRotatedFootprint('ktIntSchoolGymCourt', 1), { w: 2, d: 3 });
  assert.equal(nextRotation(3), 0);
});

test('grid world center and world-to-grid roundtrip align cleanly to 4m modules on 16x16 open-world grid', () => {
  assert.equal(GRID_COLS, 16);
  assert.equal(GRID_ROWS, 16);

  const center = gridCellToWorldCenter(0, 0, 2, 2);
  assert.equal(center.x, -(GRID_COLS / 2 - 1) * GRID_UNIT);
  assert.equal(center.z, -(GRID_ROWS / 2 - 1) * GRID_UNIT);

  const snapped = worldPointToGridOrigin(center.x, center.z, 2, 2);
  assert.deepEqual(snapped, { gx: 0, gz: 0 });
});

test('canPlacePiece prevents overlap and out-of-bounds placement while allowing edge-to-edge snapping', () => {
  const existing = [{ uid: 'p1', pieceId: 'sokyokuHill' as const, gx: 3, gz: 4, rot: 0 as const }];
  // Overlapping cell
  assert.equal(canPlacePiece(existing, 'wallStraight', 4, 4, 0), false);
  // Immediately adjacent edge-to-edge cell (x=6, right of 3..5)
  assert.equal(canPlacePiece(existing, 'wallStraight', 6, 4, 0), true);
  // Out of bounds on 16x16 grid (14 + 3 = 17 > 16)
  assert.equal(canPlacePiece(existing, 'sokyokuHill', 14, 4, 0), false);
  assert.equal(isWithinGridBounds(14, 4, 3, 2), false);
  assert.equal(isWithinGridBounds(13, 4, 3, 2), true);

  const hit = findPieceAtCell(existing, 5, 5);
  assert.equal(hit?.uid, 'p1');
  assert.equal(findPieceAtCell(existing, 6, 5), null);
});

test('all 28 curated starter layouts (7 Soul Society + 4 SS Interiors + 4 Karakura + 4 KT Interiors + 6 Hueco Mundo + 3 HM Interiors) have zero overlapping pieces and stay strictly inside 16x16 grid bounds', () => {
  assert.equal(getLayoutsForRealm('huecoMundo').length, 6);
  assert.equal(getLayoutsForRealm('huecoMundoInterior').length, 3);
  assert.equal(getLayoutsForRealm('karakura').length, 4);
  assert.equal(getLayoutsForRealm('karakuraInterior').length, 4);
  assert.equal(getLayoutsForRealm('soulSociety').length, 7);
  assert.equal(getLayoutsForRealm('soulSocietyInterior').length, 4);

  for (const [layoutId, layout] of Object.entries(STARTER_LAYOUTS)) {
    const placed: typeof layout.pieces = [];
    for (const item of layout.pieces) {
      const ok = canPlacePiece(placed, item.pieceId, item.gx, item.gz, item.rot);
      assert.equal(
        ok,
        true,
        `Layout "${layoutId}" has invalid or overlapping piece ${item.uid} (${item.pieceId} at ${item.gx},${item.gz} rot ${item.rot})`,
      );
      placed.push(item);
    }
    assert.ok(placed.length >= 15, `Layout "${layoutId}" should have rich architectural coverage`);
  }

  assert.ok(STARTER_LAYOUTS.forestOfMenos.pieces.length >= 50, 'Forest of Menos map should have dense subterranean cavern coverage');
  assert.ok(STARTER_LAYOUTS.negalRuinsCamp.pieces.length >= 40, 'Negal Ruins map should have rich desert ruin & Urahara base coverage');
  assert.ok(STARTER_LAYOUTS.huecoDesertFrontier.pieces.length >= 80, 'Hueco Desert Frontier map should have rich 80+ piece open-world desert coverage');
  assert.ok(STARTER_LAYOUTS.seireiteiHillsDangai.pieces.length >= 100, 'Seireitei Hills & Dangai map should have rich 100+ piece elevated terrain & canal coverage');

  assert.ok(STARTER_LAYOUTS.seireiteiDistrict.pieces.length >= 95, 'Seireitei open-world map should have dense multi-district coverage');
  assert.ok(STARTER_LAYOUTS.courtyardArena.pieces.length >= 65, 'Sokyoku & Gotei 13 map should have full 64m district coverage');
  assert.ok(STARTER_LAYOUTS.gateApproach.pieces.length >= 60, 'Rukongai & Shiba Road map should have full 64m village coverage');
  assert.ok(STARTER_LAYOUTS.rukongaiVillage.pieces.length >= 100, 'Wandering Soul City (Rukongai) map should have dense 100+ piece Edo street coverage');
  assert.ok(STARTER_LAYOUTS.rukongaiOuterDistrict.pieces.length >= 120, 'Outer Rukongai (Dist. 78-80) map should have dense 120+ piece frontier coverage');
  assert.ok(STARTER_LAYOUTS.kidoCorpsCompound.pieces.length >= 100, 'Kido Corps Sanctum map should have dense 100+ piece Seireitei arcane compound coverage');
  assert.ok(STARTER_LAYOUTS.karakuraMainStreet.pieces.length >= 135, 'Karakura open-world map should have dense living city coverage');
  assert.ok(STARTER_LAYOUTS.karakuraDowntown.pieces.length >= 100, 'Karakura Downtown Skyline map should have dense metropolitan high-rise coverage');
  assert.ok(STARTER_LAYOUTS.karakuraRiverbank.pieces.length >= 70, 'School & Riverbank map should have full 64m neighborhood coverage');
  assert.ok(STARTER_LAYOUTS.karakuraCommercial.pieces.length >= 80, 'Shotengai & Diner map should have full 64m commercial coverage');
});

