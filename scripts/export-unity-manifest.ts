import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { build as esbuildBundle } from 'esbuild';
import { NARUTO_KIT_PIECES, NarutoPieceId } from '../src/naruto/narutoKitSpecs';
import { buildAnyNarutoPiece, createNarutoStudioPalettes } from '../src/naruto/buildNarutoPiece';
import {
  buildMasterUnityManifest,
  getUnityPuertsTemplateFiles,
  MeasuredPieceBounds,
} from '../src/unity/shinobiUnityBridgeSpec';

async function main() {
  const repoRoot = process.cwd();
  const unityRoot = path.join(repoRoot, 'unity-puerts');
  const streamingKitDir = path.join(unityRoot, 'Assets', 'StreamingAssets', 'ShinobiKit');

  // 1. Sync all Unity C#, Editor, Puerts TypeScript source, and guide files from the single source of truth
  const templateFiles = getUnityPuertsTemplateFiles();
  for (const [relPath, content] of Object.entries(templateFiles)) {
    const absPath = path.join(unityRoot, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
  }

  // 2. Compile & bundle unity-puerts/ts/src/shinobiMain.ts into a single zero-dependency ES module for Puerts DefaultLoader
  const puertsEntry = path.join(unityRoot, 'ts', 'src', 'shinobiMain.ts');
  const puertsOut = path.join(streamingKitDir, 'puerts', 'shinobiMain.mjs');
  fs.mkdirSync(path.dirname(puertsOut), { recursive: true });
  await esbuildBundle({
    entryPoints: [puertsEntry],
    outfile: puertsOut,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    platform: 'neutral',
    banner: {
      js: '// Auto-compiled from unity-puerts/ts/src/shinobiMain.ts via npm run export:manifest (1:1 Unity + Puerts runtime)',
    },
  });

  // 3. Dynamically measure exact 1:1 bounding boxes for EVERY registered piece in NARUTO_KIT_PIECES
  const palettes = createNarutoStudioPalettes();
  const measuredSizes: Partial<Record<NarutoPieceId, MeasuredPieceBounds>> = {};
  const box = new THREE.Box3();
  const size = new THREE.Vector3();

  for (const spec of NARUTO_KIT_PIECES) {
    const built = buildAnyNarutoPiece(spec.id, palettes);
    built.root.updateMatrixWorld(true);
    box.setFromObject(built.root);
    box.getSize(size);
    measuredSizes[spec.id] = {
      width: Number(size.x.toFixed(3)),
      depth: Number(size.z.toFixed(3)),
      height: Number(Math.max(0.01, box.max.y).toFixed(3)),
      minY: Number(box.min.y.toFixed(3)),
    };
  }

  const manifest = buildMasterUnityManifest({ measuredSizes });
  const manifestPath = path.join(streamingKitDir, 'shinobi_master_manifest.json');
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    `[export:manifest] Synced unity-puerts/ (${Object.keys(templateFiles).length} template files + bundled shinobiMain.mjs)`,
  );
  console.log(
    `[export:manifest] Wrote ${path.relative(repoRoot, manifestPath)}: ${manifest.totals.pieces} pieces across ${manifest.totals.villages} kits and ${manifest.totals.layouts} starter layouts.`,
  );
}

main().catch((err) => {
  console.error('[export:manifest] Failed:', err);
  process.exit(1);
});
