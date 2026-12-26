import test from 'node:test';
import assert from 'node:assert/strict';
import { NARUTO_PIECE_MAP } from '../naruto/narutoKitSpecs';
import {
  parseBlueprintSchematicJson,
  sampleTerrainHeight,
} from './openWorldModel';
import {
  BUILT_IN_OPEN_WORLD_TEMPLATES,
  BUILT_IN_SCHEMATIC_TEMPLATES,
  BUILT_IN_TEMPLATES,
  buildOpenWorldFromTemplate,
  buildSchematicFromTemplate,
  computeTemplatePreviewItems,
  filterBuiltInTemplates,
  getTemplateSummaryStats,
} from './templateLibrary';

test('all built-in open-world templates build valid finite terrain and grounded assets', () => {
  assert.ok(BUILT_IN_OPEN_WORLD_TEMPLATES.length >= 6);

  for (const tpl of BUILT_IN_OPEN_WORLD_TEMPLATES) {
    const project = buildOpenWorldFromTemplate(tpl.id);
    assert.equal(project.terrain.sizeM, tpl.sizeM);
    assert.ok(project.assets.length >= 25, `${tpl.id} should spawn substantial assets`);
    assert.ok(project.districts.length >= 3, `${tpl.id} should define district markers`);

    // Verify all terrain heights are finite
    for (let i = 0; i < project.terrain.heights.length; i++) {
      assert.ok(Number.isFinite(project.terrain.heights[i]));
    }

    // Verify every placed asset uses a valid kit pieceId and is grounded to terrain
    for (const a of project.assets) {
      assert.ok(NARUTO_PIECE_MAP[a.pieceId], `Unknown pieceId ${a.pieceId} in ${tpl.id}`);
      const expectedY = sampleTerrainHeight(project.terrain, a.x, a.z) + a.yOffset;
      assert.ok(
        Math.abs(a.y - expectedY) < 0.02,
        `Asset ${a.uid} in ${tpl.id} not grounded cleanly (${a.y} vs ${expectedY})`,
      );
    }

    const preview = computeTemplatePreviewItems(tpl);
    assert.ok(preview.length > 0);
    const stats = getTemplateSummaryStats(tpl);
    assert.ok(stats.assetCount > 0);
    assert.ok(stats.uniquePieceCount > 0);
  }
});

test('all built-in architectural schematic templates generate valid parseable blueprint JSON', () => {
  assert.ok(BUILT_IN_SCHEMATIC_TEMPLATES.length >= 8);

  for (const tpl of BUILT_IN_SCHEMATIC_TEMPLATES) {
    const bp = buildSchematicFromTemplate(tpl.id);
    assert.equal(bp.name, tpl.name);
    assert.ok(bp.items.length >= 5, `${tpl.id} should contain modular pieces`);

    const roundtrip = parseBlueprintSchematicJson(JSON.stringify(bp));
    assert.equal(roundtrip.ok, true, `Template ${tpl.id} should pass blueprint validation`);
    if (roundtrip.ok) {
      assert.equal(roundtrip.blueprint.items.length, bp.items.length);
    }

    const preview = computeTemplatePreviewItems(tpl);
    assert.equal(preview.length, bp.items.length);
  }
});

test('template library filters accurately by category, village, and search query', () => {
  const onlyWorlds = filterBuiltInTemplates(BUILT_IN_TEMPLATES, {
    category: 'openWorld',
    village: 'all',
    query: '',
  });
  assert.equal(onlyWorlds.length, BUILT_IN_OPEN_WORLD_TEMPLATES.length);

  const onlyRain = filterBuiltInTemplates(BUILT_IN_TEMPLATES, {
    category: 'all',
    village: 'hiddenRain',
    query: '',
  });
  assert.ok(onlyRain.some((t) => t.kind === 'openWorld'));
  assert.ok(onlyRain.some((t) => t.kind === 'schematic'));

  const searchPain = filterBuiltInTemplates(BUILT_IN_TEMPLATES, {
    category: 'schematic',
    village: 'all',
    query: 'pain',
  });
  assert.ok(searchPain.some((t) => t.id === 'bp-ame-sacred-spires'));
});
