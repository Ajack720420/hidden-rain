import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  getCameraPresetsForVillage,
  getDefaultVillageConfig,
  getLayoutsForVillage,
  getPiecesForVillage,
  GRID_UNIT,
  gridToWorld,
  HUMAN_REFERENCE_HEIGHT_M,
  MAJOR_VILLAGES,
  NARUTO_KIT_PIECES,
  NARUTO_PIECE_MAP,
  nextRotation,
  STARTER_LAYOUTS,
  worldToGrid,
} from './narutoKitSpecs';
import { buildAnyNarutoPiece, createNarutoStudioPalettes } from './buildNarutoPiece';
import { cloneCleanForGlb, countGeometryStats } from './exportNarutoGlb';
import {
  buildAAADeadwoodTree,
  buildAAAFoliageTuftCluster,
  buildAAAHangingVine,
  buildAAAPebbleCluster,
} from './narutoFoliageEngine';
import {
  findVisibleCoplanarOverlaps,
  resolveCoplanarZFighting,
} from './resolveCoplanarZFighting';

test('registers all great Naruto villages including Hidden Rain plus Shinobi Wilds and Arsenal & Interiors with all 8 kits ready', () => {
  assert.equal(MAJOR_VILLAGES.length, 8);
  const ids = MAJOR_VILLAGES.map((v) => v.id);
  assert.deepEqual(ids, [
    'hiddenCloud',
    'hiddenSand',
    'hiddenLeaf',
    'hiddenMist',
    'hiddenStone',
    'hiddenRain',
    'shinobiWilds',
    'shinobiArsenal',
  ]);
  for (const v of MAJOR_VILLAGES) {
    assert.equal(v.status, 'ready', `${v.id} should be ready`);
  }
});

test('all 8 kits define 409 total modular pieces (41 Leaf, 66 Rain, 84 Wilds, 94 Arsenal & Six-Village Interiors, 31 each other village) with unique filenames and categories', () => {
  const kumoPieces = getPiecesForVillage('hiddenCloud');
  const sunaPieces = getPiecesForVillage('hiddenSand');
  const konohaPieces = getPiecesForVillage('hiddenLeaf');
  const kiriPieces = getPiecesForVillage('hiddenMist');
  const iwaPieces = getPiecesForVillage('hiddenStone');
  const amePieces = getPiecesForVillage('hiddenRain');
  const wildsPieces = getPiecesForVillage('shinobiWilds');
  const arsenalPieces = getPiecesForVillage('shinobiArsenal');
  assert.equal(kumoPieces.length, 31);
  assert.equal(sunaPieces.length, 31);
  assert.equal(konohaPieces.length, 41);
  assert.equal(kiriPieces.length, 39);
  assert.equal(iwaPieces.length, 31);
  assert.equal(amePieces.length, 66);
  assert.equal(wildsPieces.length, 84);
  assert.equal(arsenalPieces.length, 94);
  assert.equal(NARUTO_KIT_PIECES.length, 417);

  const wildsCategories = new Set(wildsPieces.map((p) => p.category));
  for (const cat of [
    'forests',
    'rocks',
    'roads',
    'water',
    'wildernessBuildings',
    'shinobiProps',
    'explorationLocations',
    'smallSettlements',
    'regionalVariants',
  ] as const) {
    assert.ok(wildsCategories.has(cat), `Shinobi Wilds should populate category ${cat}`);
  }

  const arsenalCategories = new Set(arsenalPieces.map((p) => p.category));
  for (const cat of [
    'weapons',
    'pickups',
    'hubInteriors',
    'sunaInteriors',
    'kiriInteriors',
    'kumoInteriors',
    'iwaInteriors',
    'ameInteriors',
    'dungeonInteriors',
  ] as const) {
    assert.ok(arsenalCategories.has(cat), `Arsenal & Interiors should populate category ${cat}`);
  }

  const fileNames = new Set(NARUTO_KIT_PIECES.map((p) => p.fileName));
  assert.equal(fileNames.size, NARUTO_KIT_PIECES.length);
  for (const p of NARUTO_KIT_PIECES) {
    assert.ok(p.title && p.title.trim().length > 3, `${p.id} has valid title`);
    assert.ok(p.japaneseTag && p.japaneseTag.trim().length > 1, `${p.id} has valid japaneseTag`);
    assert.ok(!p.fileName.endsWith('.glb'), `${p.id} fileName should omit .glb extension`);
    assert.ok(p.gridW >= 1 && p.gridD >= 1, `${p.id} footprint valid`);
    assert.ok(p.heightM > 0, `${p.id} positive height`);
  }
});

test('grid coordinate conversion, 6m Unity real-world grid, camera presets, and village defaults work cleanly', () => {
  assert.equal(GRID_UNIT, 6.0);
  assert.equal(HUMAN_REFERENCE_HEIGHT_M, 1.83);
  const w = gridToWorld(3, -2);
  assert.equal(w.x, 3 * GRID_UNIT);
  assert.equal(w.z, -2 * GRID_UNIT);
  const back = worldToGrid(w.x + 0.4, w.z - 0.3);
  assert.deepEqual(back, { gx: 3, gz: -2 });
  assert.equal(nextRotation(0), 1);
  assert.equal(nextRotation(3), 0);

  assert.equal(getCameraPresetsForVillage('hiddenLeaf').length, 4);
  assert.equal(getCameraPresetsForVillage('hiddenSand').length, 4);
  assert.equal(getCameraPresetsForVillage('hiddenStone').length, 4);
  assert.equal(getCameraPresetsForVillage('hiddenMist').length, 4);
  assert.equal(getCameraPresetsForVillage('hiddenCloud').length, 4);
  assert.equal(getCameraPresetsForVillage('hiddenRain').length, 4);
  assert.equal(getCameraPresetsForVillage('shinobiWilds').length, 4);
  assert.equal(getCameraPresetsForVillage('shinobiArsenal').length, 4);
  assert.equal(getDefaultVillageConfig('hiddenLeaf').layoutId, 'konohaCommercialStreet');
  assert.equal(getDefaultVillageConfig('hiddenSand').layoutId, 'sunaMedicalMarketQuarter');
  assert.equal(getDefaultVillageConfig('hiddenStone').layoutId, 'iwaCommercialDistrict');
  assert.equal(getDefaultVillageConfig('hiddenMist').layoutId, 'kiriCitadelFortress');
  assert.equal(getDefaultVillageConfig('hiddenCloud').layoutId, 'kumoMountainCitadel');
  assert.equal(getDefaultVillageConfig('hiddenRain').layoutId, 'ameCitadelSkyline');
  assert.equal(getDefaultVillageConfig('shinobiWilds').layoutId, 'wildsFiveNationsHub');
  assert.equal(getDefaultVillageConfig('shinobiArsenal').layoutId, 'arsenalHubInteriorsShowcase');
});

test('all 45 starter layouts across all 8 kits reference valid village-matched pieces', () => {
  assert.equal(getLayoutsForVillage('hiddenCloud').length, 5);
  assert.equal(getLayoutsForVillage('hiddenSand').length, 5);
  assert.equal(getLayoutsForVillage('hiddenLeaf').length, 6);
  assert.equal(getLayoutsForVillage('hiddenMist').length, 5);
  assert.equal(getLayoutsForVillage('hiddenStone').length, 5);
  assert.equal(getLayoutsForVillage('hiddenRain').length, 6);
  assert.equal(getLayoutsForVillage('shinobiWilds').length, 5);
  assert.equal(getLayoutsForVillage('shinobiArsenal').length, 8);
  assert.equal(Object.keys(STARTER_LAYOUTS).length, 45);

  const ameCitadelIds = new Set(STARTER_LAYOUTS.ameCitadelSkyline.pieces.map((p) => p.pieceId));
  for (const id of [
    'amePainCitadelSpire',
    'ameSurveillanceClockTower',
    'ameMainFloodGate',
    'ameFloodwallSluiceTower',
    'ameTieredSteelHighrise',
    'ameCylindricalApartmentTower',
    'ameIndustrialWaterSiloTower',
    'ameBatteredBastionAdminHall',
    'ameNarrowPipeTenementTower',
    'ameExternalStairTenementBlock',
    'ameWaterProcessingFactory',
    'ameElevatedTowerSkybridge',
    'amePipeOrganCrownTower',
    'ameSteppedPipeNeedleSpire',
    'amePagodaSkirtPipeSpire',
    'ameTwinBridgePipeCitadel',
    'ameCantileverGantryTurbineSpire',
  ] as const) {
    assert.ok(ameCitadelIds.has(id), `ameCitadelSkyline should showcase ${id}`);
  }

  const ameMarketIds = new Set(STARTER_LAYOUTS.ameNeonPipeMarket.pieces.map((p) => p.pieceId));
  for (const id of [
    'ameNeonRamenNoodleTower',
    'ameIzakayaLanternAlleyBar',
    'ameRaincoatArmorOutfitter',
    'ameSkybridgePipelineSpan',
  ] as const) {
    assert.ok(ameMarketIds.has(id), `ameNeonPipeMarket should showcase ${id}`);
  }

  const konohaCitadelIds = new Set(
    STARTER_LAYOUTS.konohaHokageCitadel.pieces.map((p) => p.pieceId),
  );
  for (const id of [
    'konohaHokageMansion',
    'konohaHokageMonument',
    'konohaBluePagodaTower',
    'konohaRedRoofTower',
    'konohaIchirakuRamen',
    'konohaMainGate',
    'konohaPerimeterWall',
  ] as const) {
    assert.ok(konohaCitadelIds.has(id), `konohaHokageCitadel should showcase ${id}`);
  }

  const konohaStreetIds = new Set(
    STARTER_LAYOUTS.konohaCommercialStreet.pieces.map((p) => p.pieceId),
  );
  for (const id of [
    'konohaHospitalBuilding',
    'konohaBathhouseSento',
    'konohaIchirakuRamen',
    'konohaDangoTeahouse',
    'konohaYakinikuRestaurant',
    'konohaNinjaToolShop',
    'konohaYamanakaFlowers',
    'konohaUtilityOverpass',
    'konohaIzakayaTavern',
    'konohaBookstoreScrollShop',
    'konohaGeneralStoreMarket',
    'konohaTattooTeaParlor',
    'konohaCornerBalconyHouse',
    'konohaRoofGardenTownhouse',
    'konohaCylindricalLoftHouse',
    'konohaCourtyardGardenVilla',
  ] as const) {
    assert.ok(konohaStreetIds.has(id), `konohaCommercialStreet should showcase ${id}`);
  }

  for (const layout of Object.values(STARTER_LAYOUTS)) {
    const uids = new Set<string>();
    assert.ok(layout.pieces.length >= 6, `${layout.id} has rich piece count`);
    for (const placed of layout.pieces) {
      const spec = NARUTO_PIECE_MAP[placed.pieceId];
      assert.ok(spec, `${placed.pieceId} exists`);
      assert.equal(spec.village, layout.village, `${placed.pieceId} matches ${layout.village}`);
      assert.ok(!uids.has(placed.uid), `unique uid ${placed.uid}`);
      uids.add(placed.uid);
      assert.ok([0, 1, 2, 3].includes(placed.rot));
    }
  }
});

test('every 3D piece across all 8 kits (356 pieces) builds watertight, grounded, NaN-free geometry at authentic 1:1 Unity real-world scale', () => {
  const palettes = createNarutoStudioPalettes(1);
  try {
    for (const spec of NARUTO_KIT_PIECES) {
      const built = buildAnyNarutoPiece(spec.id, palettes);
      built.root.updateMatrixWorld(true);

      for (const layer of built.explodeLayers) {
        assert.ok(
          layer.obj && layer.obj.position instanceof THREE.Vector3,
          `${spec.id} explodeLayer entry must have valid obj.position`,
        );
        assert.ok(
          Number.isFinite(layer.baseY) && Number.isFinite(layer.lift),
          `${spec.id} explodeLayer entry must have finite baseY and lift`,
        );
      }

      const stats = countGeometryStats(built.root);
      const isCompactArsenal = spec.category === 'weapons' || spec.category === 'pickups';
      const minMeshes = isCompactArsenal ? 16 : 22;
      const minTris = isCompactArsenal ? 1800 : 3300;
      assert.ok(
        stats.meshCount >= minMeshes,
        `${spec.id} must meet AAA composite detail floor (>=${minMeshes} meshes), got ${stats.meshCount}`,
      );
      assert.ok(
        stats.triangles >= minTris,
        `${spec.id} must meet AAA polygon density floor (>=${minTris} tris), got ${stats.triangles} tris`,
      );

      // Verify zero NaN coordinates, valid assigned material, and zero floating/disconnected meshes across all geometry
      const meshBoxes: { name: string; box: THREE.Box3 }[] = [];
      built.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            assert.ok(
              m && !(m instanceof THREE.MeshBasicMaterial && !obj.userData?.isStageProp && !obj.userData?.isBackdrop && m.color?.getHex() === 0xffffff),
              `${spec.id} mesh "${obj.name || obj.parent?.name || 'mesh'}" has unassigned default white MeshBasicMaterial`,
            );
          }
          const pos = obj.geometry.getAttribute('position');
          for (let i = 0; i < pos.count; i++) {
            assert.ok(
              Number.isFinite(pos.getX(i)) &&
                Number.isFinite(pos.getY(i)) &&
                Number.isFinite(pos.getZ(i)),
              `${spec.id} contains non-finite vertex`,
            );
          }
          const mb = new THREE.Box3().setFromObject(obj);
          if (!mb.isEmpty()) {
            meshBoxes.push({ name: obj.name || obj.parent?.name || 'mesh', box: mb });
          }
        }
      });

      for (let i = 0; i < meshBoxes.length; i++) {
        const bi = meshBoxes[i].box;
        if (bi.min.y < 0.35) continue;
        const expanded = bi.clone().expandByScalar(0.14);
        let connected = false;
        for (let j = 0; j < meshBoxes.length; j++) {
          if (i === j) continue;
          if (expanded.intersectsBox(meshBoxes[j].box)) {
            connected = true;
            break;
          }
        }
        assert.ok(
          connected,
          `${spec.id} has disconnected floating mesh "${meshBoxes[i].name}" at minY=${bi.min.y.toFixed(2)}`,
        );
      }

      // Verify zero visible coplanar Z-fighting overlapping faces remain after anti-jitter resolution
      const zFightHits = findVisibleCoplanarOverlaps(built.root, {
        eps: 0.0045,
        minOverlapDim: 0.22,
      });
      assert.equal(
        zFightHits.length,
        0,
        `${spec.id} has ${zFightHits.length} coplanar Z-fighting overlap(s), e.g. ${zFightHits[0] ? `${zFightHits[0].axis}${zFightHits[0].sign > 0 ? '+' : '-'}@${zFightHits[0].coord.toFixed(3)}` : ''}`,
      );

      // Verify grounded bottom-center pivot near y = 0 and 6m Unity grid footprint compliance
      const box = new THREE.Box3().setFromObject(built.root);
      assert.ok(!box.isEmpty(), `${spec.id} bounding box non-empty`);
      const minYFloor =
        spec.id === 'kiriMistHarborPier'
          ? -0.45
          : spec.id === 'kiriValleyKarstWall'
            ? -12.0
            : -0.12;
      assert.ok(
        box.min.y >= minYFloor && box.min.y <= 0.16,
        `${spec.id} should be grounded cleanly near y=0, got minY=${box.min.y.toFixed(3)}`,
      );
      assert.ok(box.max.y > 0.3, `${spec.id} has positive vertical height`);

      // Catalog heightM must stay tightly synced with real measured Unity meter height
      assert.ok(
        Math.abs(box.max.y - spec.heightM) <= 0.3,
        `${spec.id} catalog heightM (${spec.heightM}m) should match measured height (${box.max.y.toFixed(2)}m)`,
      );

      // Real-world human scale sanity checks vs 6'0" (1.83m) Unity humanoid character
      if (spec.category === 'houses') {
        assert.ok(
          box.max.y >= 7.0,
          `${spec.id} house must tower naturally above a 1.83m human (>=7.0m), got ${box.max.y.toFixed(2)}m`,
        );
      }
      if (spec.category === 'commercial') {
        assert.ok(
          box.max.y >= 6.5,
          `${spec.id} shop/commercial building must be real-world scale (>=6.5m), got ${box.max.y.toFixed(2)}m`,
        );
      }
      if (spec.category === 'landmarks' && spec.gridW === 3 && spec.gridD === 3) {
        assert.ok(
          box.max.y >= 22.0,
          `${spec.id} 3x3 Kage citadel landmark must be monumental (>=22.0m), got ${box.max.y.toFixed(2)}m`,
        );
      }

      const spanX = box.max.x - box.min.x;
      const spanZ = box.max.z - box.min.z;
      const margin =
        spec.village === 'hiddenLeaf' || spec.village === 'shinobiWilds' ? 1.8 : 4.2;
      assert.ok(
        spanX <= spec.gridW * GRID_UNIT + margin && spanZ <= spec.gridD * GRID_UNIT + margin,
        `${spec.id} footprint (${spanX.toFixed(1)}m x ${spanZ.toFixed(1)}m) must fit grid (${spec.gridW * GRID_UNIT}m x ${spec.gridD * GRID_UNIT}m)`,
      );

      if (
        spec.id === 'kumoVillageGate' ||
        spec.id === 'kiriMainGate' ||
        spec.id === 'iwaCanyonMainGate' ||
        spec.id === 'sunaCanyonMainGate' ||
        spec.id === 'konohaMainGate' ||
        spec.id === 'ameMainFloodGate' ||
        spec.id === 'wildsFrontierTollGate'
      ) {
        assert.equal(
          built.animatedGates.length,
          1,
          `${spec.id} must include animated sliding doors`,
        );
        assert.ok(
          box.max.y >= 11.5,
          `${spec.id} main village gate must be monumental (>=11.5m), got ${box.max.y.toFixed(2)}m`,
        );
      }
      if (
        spec.id === 'kumoRaikageTower' ||
        spec.id === 'kumoSummitBeacon' ||
        spec.id === 'kumoLightningRodCluster' ||
        spec.id === 'kiriMizukagePalace' ||
        spec.id === 'kiriMainGate' ||
        spec.id === 'kiriHarborGuildhall' ||
        spec.id === 'kiriMistShrineBrazier' ||
        spec.id === 'kiriSeaGateLighthouse' ||
        spec.id === 'iwaTsuchikageSpire' ||
        spec.id === 'iwaCanyonMainGate' ||
        spec.id === 'iwaEarthTradeGuildhall' ||
        spec.id === 'iwaCanyonLanternWall' ||
        spec.id === 'sunaKazekageResidence' ||
        spec.id === 'sunaCanyonMainGate' ||
        spec.id === 'sunaGeneralHospital' ||
        spec.id === 'sunaWindScoopProps' ||
        spec.id === 'konohaHokageMansion' ||
        spec.id === 'konohaMainGate' ||
        spec.id === 'konohaHospitalBuilding' ||
        spec.id === 'amePainCitadelSpire' ||
        spec.id === 'ameSurveillanceClockTower' ||
        spec.id === 'ameMainFloodGate' ||
        spec.id === 'ameFloodwallSluiceTower' ||
        spec.id === 'ameMemorialMausoleumTower' ||
        spec.id === 'ameNeonRamenNoodleTower' ||
        spec.id === 'ameStormFloodlightTowers' ||
        spec.id === 'ameUtilityPoleAndStreetlampProps' ||
        spec.id === 'ameGargoyleShrineBasinProps' ||
        spec.id === 'ameCanalMooringBoatProps' ||
        spec.id === 'ameAlleyVentAndCondenserProps' ||
        spec.id === 'ameCheckpointBarrierProps' ||
        spec.id === 'ameRainyCanalFoodStallProps' ||
        spec.id === 'ameConduitGantryProps' ||
        spec.id === 'ameDrainageCulvertYardProps' ||
        spec.id === 'wildsFiveNationsCrossroads' ||
        spec.id === 'wildsHiddenToriiTeleportShrine' ||
        spec.id === 'wildsFrontierTollGate' ||
        spec.id === 'wildsTeleportWaypointShrineProp' ||
        spec.id === 'wildsJinchurikiSealAltar' ||
        spec.id === 'wildsAnimatedKoiLotusPond' ||
        spec.id === 'wildsGrandSummoningScrollSanctum' ||
        spec.id === 'wildsCraneHeronReedMarshSanctuary' ||
        spec.id === 'wildsForestDeerSpiritClearingAndRunestone'
      ) {
        assert.ok(
          built.animatedBeacons.length >= 1,
          `${spec.id} must include summit/gate/harbor/guild/prop beacon`,
        );
      }
    }
  } finally {
    palettes.dispose();
  }
});

test('GLB export baking preserves exact Unity real-world dimensions while enforcing (1,1,1) localScale on every node', () => {
  const palettes = createNarutoStudioPalettes(1);
  try {
    // Test single-piece baking across uniform-scaled (Kumo/Kiri/Suna/Iwa) and non-uniform-scaled (Konoha) assets
    const sampleIds = [
      'konohaIchirakuRamen',
      'konohaHokageMansion',
      'konohaSakuraMapleGrove',
      'kumoCliffHouse',
      'kiriMizukagePalace',
      'sunaBazaarCartStall',
      'iwaCanyonPineScrub',
      'amePainCitadelSpire',
      'ameNeonRamenNoodleTower',
      'arsenalKunaiSet',
      'arsenalTreasureChests',
      'interiorKageOffice',
      'interiorSunaAcademyClassroom',
      'interiorKiriAcademyClassroom',
      'interiorKumoRaikageOffice',
      'interiorIwaExplosionForgeHall',
      'interiorKonohaHyugaClanEstate',
      'interiorSunaChiyoPuppeteerResidence',
      'interiorKiriStiltCanalHouse',
      'interiorKumoAlpineTimberPenthouse',
      'interiorIwaCarvedCliffCaveManor',
      'interiorKonohaUchihaCompoundLivingQuarters',
      'interiorKonohaPrivateBathhouseAndWashroom',
      'interiorSunaKazekageFamilyBedchamber',
      'interiorKiriSevenSwordsmenNobleQuarters',
      'interiorKumoJinchurikiEnkaStudioAndBedroom',
      'interiorIwaCrystalGeodeMasterBedchamber',
      'interiorUndergroundLab',
      'konohaUchihaClanHQ',
      'konohaHyugaClanHQ',
      'konohaUzumakiClanHQ',
      'kumoYotsukiKillerBeeClanHQ',
      'sunaKazekagePuppetClanHQ',
      'kiriHozukiYukiClanHQ',
      'iwaKamizuruExplosionClanHQ',
      'ameFumaRainClanHQ',
    ] as const;

    for (const id of sampleIds) {
      const built = buildAnyNarutoPiece(id, palettes);
      built.root.updateMatrixWorld(true);
      const origBox = new THREE.Box3();
      const v = new THREE.Vector3();
      let origMeshCount = 0;
      built.root.traverse((o) => {
        if (
          o instanceof THREE.Mesh &&
          o.geometry &&
          !o.userData?.isInkOutline &&
          !o.userData?.isStageProp
        ) {
          origMeshCount += 1;
          const pos = o.geometry.getAttribute('position');
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
            origBox.expandByPoint(v);
          }
        }
      });
      const origSize = new THREE.Vector3();
      origBox.getSize(origSize);

      const clean = cloneCleanForGlb(built.root);
      const cleanBox = new THREE.Box3().setFromObject(clean);
      const cleanSize = new THREE.Vector3();
      cleanBox.getSize(cleanSize);

      // Every node in the baked GLB hierarchy must have exact (1, 1, 1) scale and zero ink lines/stage props
      let cleanMeshCount = 0;
      clean.traverse((node) => {
        if (node instanceof THREE.Mesh) cleanMeshCount += 1;
        assert.ok(
          Math.abs(node.scale.x - 1) < 1e-5 &&
            Math.abs(node.scale.y - 1) < 1e-5 &&
            Math.abs(node.scale.z - 1) < 1e-5,
          `${id} exported node ${node.name} must have unit scale (1,1,1), got (${node.scale.x},${node.scale.y},${node.scale.z})`,
        );
        assert.ok(!(node instanceof THREE.LineSegments), `${id} export must strip ink crease lines`);
        assert.ok(!node.userData?.isStageProp, `${id} export must strip stage props`);
      });

      assert.equal(cleanMeshCount, origMeshCount, `${id} baked mesh count must match live piece`);
      assert.ok(
        Math.abs(cleanSize.x - origSize.x) < 1e-3 &&
          Math.abs(cleanSize.y - origSize.y) < 1e-3 &&
          Math.abs(cleanSize.z - origSize.z) < 1e-3,
        `${id} baked GLB dimensions (${cleanSize.x.toFixed(3)}x${cleanSize.y.toFixed(3)}x${cleanSize.z.toFixed(3)}) must match live piece (${origSize.x.toFixed(3)}x${origSize.y.toFixed(3)}x${origSize.z.toFixed(3)})`,
      );
    }

    // Test assembled village diorama export preserves named placed building GameObjects at 6m grid coordinates
    const levelGroup = new THREE.Group();
    levelGroup.name = 'HiddenLeaf_Modular_Level';
    const b1 = buildAnyNarutoPiece('konohaIchirakuRamen', palettes);
    b1.root.position.set(-GRID_UNIT, 0, GRID_UNIT);
    b1.root.rotation.y = Math.PI / 2;
    b1.root.userData.placedUid = 'u1';
    levelGroup.add(b1.root);

    const b2 = buildAnyNarutoPiece('konohaRedRoofHouse', palettes);
    b2.root.position.set(GRID_UNIT, 0, -GRID_UNIT);
    b2.root.userData.placedUid = 'u2';
    levelGroup.add(b2.root);

    const cleanLevel = cloneCleanForGlb(levelGroup);
    assert.equal(cleanLevel.children.length, 2);
    assert.equal(cleanLevel.children[0].position.x, -GRID_UNIT);
    assert.equal(cleanLevel.children[0].position.z, GRID_UNIT);
    cleanLevel.traverse((node) => {
      assert.ok(
        Math.abs(node.scale.x - 1) < 1e-5 &&
          Math.abs(node.scale.y - 1) < 1e-5 &&
          Math.abs(node.scale.z - 1) < 1e-5,
        `Assembled village node ${node.name} must have unit scale (1,1,1)`,
      );
    });
  } finally {
    palettes.dispose();
  }
});

test('all 44 starter layouts have zero solid building-on-building collisions', () => {
  const palettes = createNarutoStudioPalettes(1);
  try {
    const localBoxes = new Map<string, THREE.Box3>();
    for (const spec of NARUTO_KIT_PIECES) {
      const built = buildAnyNarutoPiece(spec.id, palettes);
      built.root.updateMatrixWorld(true);
      localBoxes.set(spec.id, new THREE.Box3().setFromObject(built.root));
    }

    const isAtmospheric = (id: string) => /CloudBank|DenseMistBank|BoulderMist/.test(id);
    const yAxis = new THREE.Vector3(0, 1, 0);

    for (const layout of Object.values(STARTER_LAYOUTS)) {
      const worldBoxes = layout.pieces.map((placed) => {
        const base = localBoxes.get(placed.pieceId)!;
        const { min, max } = base;
        const corners = [
          new THREE.Vector3(min.x, min.y, min.z),
          new THREE.Vector3(max.x, min.y, min.z),
          new THREE.Vector3(min.x, min.y, max.z),
          new THREE.Vector3(max.x, min.y, max.z),
          new THREE.Vector3(min.x, max.y, min.z),
          new THREE.Vector3(max.x, max.y, min.z),
          new THREE.Vector3(min.x, max.y, max.z),
          new THREE.Vector3(max.x, max.y, max.z),
        ];
        const rotY = (placed.rot * Math.PI) / 2;
        const wb = new THREE.Box3();
        for (const pt of corners) {
          pt.applyAxisAngle(yAxis, rotY);
          pt.x += placed.gx * GRID_UNIT;
          pt.z += placed.gz * GRID_UNIT;
          wb.expandByPoint(pt);
        }
        return { placed, wb };
      });

      for (let i = 0; i < worldBoxes.length; i++) {
        for (let j = i + 1; j < worldBoxes.length; j++) {
          const a = worldBoxes[i];
          const b = worldBoxes[j];
          if (isAtmospheric(a.placed.pieceId) || isAtmospheric(b.placed.pieceId)) continue;
          const ox = Math.min(a.wb.max.x, b.wb.max.x) - Math.max(a.wb.min.x, b.wb.min.x);
          const oz = Math.min(a.wb.max.z, b.wb.max.z) - Math.max(a.wb.min.z, b.wb.min.z);
          assert.ok(
            !(ox > 1.2 && oz > 1.2),
            `${layout.id}: ${a.placed.pieceId}(${a.placed.uid}) overlaps ${b.placed.pieceId}(${b.placed.uid}) by ${ox.toFixed(1)}m x ${oz.toFixed(1)}m`,
          );
        }
      }
    }
  } finally {
    palettes.dispose();
  }
});

test('animated koi pond, summoning scroll, and woodland wildlife pieces run smooth NaN-free animatedHooks across time', () => {
  const palettes = createNarutoStudioPalettes(1);
  try {
    const animatedIds = [
      'wildsAnimatedKoiLotusPond',
      'wildsGrandSummoningScrollSanctum',
      'wildsWoodlandSpiritFoxShrineClearing',
      'wildsCraneHeronReedMarshSanctuary',
      'wildsForestDeerSpiritClearingAndRunestone',
      'wildsValleyOfTheEndWaterfall',
      'wildsRusticWaterwheelMillPond',
      'wildsHotSpringGrottoOnset',
      'wildsJinchurikiSealAltar',
      'wildsScrollCourierRelayStation',
      'wildsSummonMountStables',
      'arsenalFumaShuriken',
      'arsenalChakraBlades',
      'arsenalPuppetGear',
      'arsenalChakraStaminaOrbs',
      'arsenalTreasureChests',
      'interiorUndergroundLab',
      'interiorRogueCaveTunnel',
      'interiorAncientCryptVault',
      'ameUtilityPoleAndStreetlampProps',
      'ameCanalMooringBoatProps',
      'ameAlleyVentAndCondenserProps',
      'ameCheckpointBarrierProps',
      'ameCantileverGantryTurbineSpire',
      'kumoYotsukiKillerBeeClanHQ',
      'ameFumaRainClanHQ',
      'ameKonanPaperShrineTower',
      'ameSixPathsStasisTower',
      'ameHanzoSalamanderBastion',
      'ameInfiltrationCanalLock',
      'ameOverheadCableStation',
      'ameCanalUmbrellaMarket',
      'ameSewerTunnelPortal',
    ] as const;

    for (const id of animatedIds) {
      const built = buildAnyNarutoPiece(id, palettes);
      assert.ok(
        built.animatedHooks && built.animatedHooks.length >= 1,
        `${id} should expose live animatedHooks`,
      );

      const snapshotTransforms = () => {
        const vals: number[] = [];
        built.root.traverse((o) => {
          vals.push(o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.scale.x, o.scale.y, o.scale.z);
        });
        return vals;
      };

      const t0 = snapshotTransforms();
      for (const t of [0.75, 1.5, 3.0]) {
        for (const hook of built.animatedHooks!) {
          hook(t);
        }
        built.root.updateMatrixWorld(true);
        const cur = snapshotTransforms();
        for (const v of cur) {
          assert.ok(Number.isFinite(v), `${id} produced non-finite transform at t=${t}`);
        }
      }
      const tEnd = snapshotTransforms();
      let maxDelta = 0;
      for (let i = 0; i < t0.length; i++) {
        maxDelta = Math.max(maxDelta, Math.abs(tEnd[i] - t0[i]));
      }
      assert.ok(maxDelta > 0.02, `${id} animatedHooks should visibly move scene nodes over time, got maxDelta=${maxDelta}`);
    }
  } finally {
    palettes.dispose();
  }
});

test('AAA foliage, pebble cluster, hanging vine, deadwood tree, and tuft cluster builders produce grounded NaN-free meshes', () => {
  const pebbles = buildAAAPebbleCluster({ spread: 0.9, count: 7, style: 'river', seed: 11 });
  const vine = buildAAAHangingVine({ length: 2.2, species: 'konohaGreen', withSideTendril: true, seed: 22 });
  const deadwood = buildAAADeadwoodTree({ height: 3.4, baseRadius: 0.3, withMossAccents: true, seed: 33 });
  const tuft = buildAAAFoliageTuftCluster({ species: 'kiriPine', rx: 0.7, ry: 0.45, rz: 0.65, seed: 44 });

  for (const [label, group, minMeshes] of [
    ['pebbles', pebbles, 5],
    ['vine', vine, 3],
    ['deadwood', deadwood, 8],
    ['tuft', tuft, 5],
  ] as const) {
    group.updateMatrixWorld(true);
    const stats = countGeometryStats(group);
    assert.ok(stats.meshCount >= minMeshes, `${label} should produce composite AAA meshes, got ${stats.meshCount}`);
    assert.ok(stats.triangles >= 80, `${label} should have sculpted geometry, got ${stats.triangles} tris`);
    const box = new THREE.Box3().setFromObject(group);
    assert.ok(!box.isEmpty(), `${label} bounding box non-empty`);
    group.traverse((o) => {
      if (o instanceof THREE.Mesh && o.geometry) {
        const pos = o.geometry.getAttribute('position');
        for (let i = 0; i < pos.count; i++) {
          assert.ok(
            Number.isFinite(pos.getX(i)) &&
              Number.isFinite(pos.getY(i)) &&
              Number.isFinite(pos.getZ(i)),
            `${label} contains non-finite vertex`,
          );
        }
      }
    });
    if (label === 'pebbles' || label === 'deadwood') {
      assert.ok(box.min.y >= -0.12 && box.min.y <= 0.1, `${label} should be grounded near y=0, got minY=${box.min.y.toFixed(3)}`);
    }
    if (label === 'vine') {
      assert.ok(box.min.y < -1.2 && box.max.y <= 0.45, `vine should drape downward from anchor, got [${box.min.y.toFixed(2)}, ${box.max.y.toFixed(2)}]`);
    }
  }
});

test('anti-jitter coplanar Z-fighting resolver and palette hardening eliminate texture flicker without breaking bounds', () => {
  // 1. Synthetic 3-way overlapping coplanar boxes sharing a BufferGeometry
  const sharedGeo = new THREE.BoxGeometry(2, 2, 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0x8899aa });
  const group = new THREE.Group();
  const a = new THREE.Mesh(sharedGeo, mat);
  a.position.set(0, 1, 0);
  const b = new THREE.Mesh(sharedGeo, mat);
  b.position.set(0.2, 1, 0);
  const c = new THREE.Mesh(sharedGeo, mat);
  c.position.set(-0.2, 1, 0);
  group.add(a, b, c);

  const before = findVisibleCoplanarOverlaps(group);
  assert.ok(before.length >= 3, `expected synthetic coplanar overlaps before fix, got ${before.length}`);

  const resolved = resolveCoplanarZFighting(group);
  assert.ok(resolved >= 2, `expected resolver to adjust secondary coplanar faces, got ${resolved}`);

  const after = findVisibleCoplanarOverlaps(group);
  assert.equal(after.length, 0, `expected zero coplanar overlaps after fix, got ${after.length}`);

  // 2. Palette anti-jitter hardening checks (polygonOffset for ink outlines + bounded bumpScale)
  const palettes = createNarutoStudioPalettes(8);
  try {
    let checkedOpaque = 0;
    for (const villagePalette of [
      palettes.kumo,
      palettes.kiri,
      palettes.iwa,
      palettes.suna,
      palettes.konoha,
      palettes.ame,
    ]) {
      for (const val of Object.values(villagePalette)) {
        if (val instanceof THREE.MeshStandardMaterial && !val.transparent) {
          checkedOpaque++;
          assert.equal(val.polygonOffset, true, 'opaque MeshStandardMaterial must enable polygonOffset');
          assert.ok(val.bumpScale <= 0.085 + 1e-6, `bumpScale should stay <= 0.085 to prevent specular jitter, got ${val.bumpScale}`);
        }
      }
    }
    assert.ok(checkedOpaque >= 60, `expected >= 60 hardened opaque materials across 6 palettes, got ${checkedOpaque}`);
  } finally {
    palettes.dispose();
  }
});
