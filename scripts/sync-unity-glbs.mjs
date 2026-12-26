#!/usr/bin/env node
/**
 * 1:1 Unity + Puerts Asset Sync Pipeline (`npm run sync:unity`)
 *
 * 1. Runs `npm run export:manifest` so every new piece, clan HQ, weapon, interior, or layout
 *    added to src/naruto/narutoKitSpecs.ts is measured and written to shinobi_master_manifest.json.
 * 2. Launches the local Vite studio app and drives a headless Chromium browser so EVERY .glb
 *    embeds 100% of the procedural 512x512 Canvas PBR textures and village/clan crests identically
 *    to what you see in the web studio.
 * 3. Writes all .glb files + shinobi_master_manifest.json + puerts/shinobiMain.mjs into
 *    `unity-puerts/Assets/StreamingAssets/ShinobiKit` (or any Unity project via `--out <path>`).
 *
 * Usage:
 *   npm run sync:unity
 *   npm run sync:unity -- --village hiddenLeaf
 *   npm run sync:unity -- --out /path/to/MyUnityProject/Assets/StreamingAssets/ShinobiKit
 */

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {
    out: path.join(process.cwd(), 'unity-puerts', 'Assets', 'StreamingAssets', 'ShinobiKit'),
    village: null,
    url: null,
    port: 4179,
  };
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--out' && argv[i + 1]) {
      args.out = path.resolve(argv[++i]);
    } else if (tok === '--village' && argv[i + 1]) {
      args.village = argv[++i];
    } else if (tok === '--url' && argv[i + 1]) {
      args.url = argv[++i];
    } else if (tok === '--port' && argv[i + 1]) {
      args.port = Number(argv[++i]) || 4179;
    }
  }
  return args;
}

async function waitForHttp(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // still booting
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for local Vite server at ${url}`);
}

async function loadPlaywright() {
  for (const pkg of ['playwright', 'playwright-core']) {
    try {
      return await import(pkg);
    } catch {
      // try next
    }
  }
  return null;
}

async function main() {
  const repoRoot = process.cwd();
  const opts = parseArgs(process.argv.slice(2));

  console.log('[sync:unity] Step 1/3 — Refreshing 1:1 master manifest and Puerts runtime bundle…');
  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['tsx', 'scripts/export-unity-manifest.ts'], {
    cwd: repoRoot,
    stdio: 'inherit',
  });

  const repoStreamingDir = path.join(repoRoot, 'unity-puerts', 'Assets', 'StreamingAssets', 'ShinobiKit');
  const manifestSrcPath = path.join(repoStreamingDir, 'shinobi_master_manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestSrcPath, 'utf8'));

  const targetPieces = opts.village
    ? manifest.pieces.filter((p) => p.village === opts.village)
    : manifest.pieces;

  if (targetPieces.length === 0) {
    throw new Error(`No pieces matched filter --village=${opts.village}`);
  }

  // Copy manifest & prebuilt Puerts bundle to target output directory if different from repo default
  fs.mkdirSync(opts.out, { recursive: true });
  if (path.resolve(opts.out) !== path.resolve(repoStreamingDir)) {
    fs.copyFileSync(manifestSrcPath, path.join(opts.out, 'shinobi_master_manifest.json'));
    const puertsDest = path.join(opts.out, 'puerts');
    fs.mkdirSync(puertsDest, { recursive: true });
    fs.copyFileSync(
      path.join(repoStreamingDir, 'puerts', 'shinobiMain.mjs'),
      path.join(puertsDest, 'shinobiMain.mjs'),
    );
  }

  const pw = await loadPlaywright();
  if (!pw) {
    console.log('');
    console.log('[sync:unity] Headless Chromium (playwright) is not installed in this environment.');
    console.log('[sync:unity] To sync all textured 1:1 .glb files from the terminal, run once:');
    console.log('    npm i -D playwright && npx playwright install chromium');
    console.log('    npm run sync:unity');
    console.log('');
    console.log('[sync:unity] OR open the web app (`npm run dev`), go to the Export tab, and click');
    console.log('    "All Kits Unity + Puerts (.zip)" to download every textured 1:1 .glb + Puerts bundle!');
    return;
  }

  let viteProc = null;
  let browser = null;
  try {
    const appUrl = opts.url || `http://127.0.0.1:${opts.port}`;
    if (!opts.url) {
      console.log(`[sync:unity] Step 2/3 — Starting local Vite studio at ${appUrl}…`);
      viteProc = spawn(
        process.platform === 'win32' ? 'npx.cmd' : 'npx',
        ['vite', '--port', String(opts.port), '--host', '127.0.0.1', '--strictPort'],
        { cwd: repoRoot, stdio: 'ignore' },
      );
      await waitForHttp(appUrl);
    }

    browser = await pw.chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => typeof window.__SHINOBI_UNITY_EXPORTER__?.exportPieceBase64 === 'function',
      null,
      { timeout: 30000 },
    );

    console.log(
      `[sync:unity] Step 3/3 — Exporting ${targetPieces.length} textured 1:1 .glb assets to ${opts.out}…`,
    );

    let totalBytes = 0;
    for (let i = 0; i < targetPieces.length; i++) {
      const spec = targetPieces[i];
      const base64 = await page.evaluate(
        (pieceId) => window.__SHINOBI_UNITY_EXPORTER__.exportPieceBase64(pieceId),
        spec.id,
      );
      const buf = Buffer.from(base64, 'base64');
      if (buf.length < 12 || buf.readUInt32LE(0) !== 0x46546c67) {
        throw new Error(`Invalid GLB header exported for ${spec.id}`);
      }
      const destPath = path.join(opts.out, spec.glbPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, buf);
      totalBytes += buf.length;

      if ((i + 1) % 25 === 0 || i + 1 === targetPieces.length) {
        console.log(
          `[sync:unity]   ${i + 1}/${targetPieces.length} exported (${(totalBytes / (1024 * 1024)).toFixed(2)} MB total)`,
        );
      }
    }

    console.log(
      `[sync:unity] Complete! ${targetPieces.length} textured 1:1 .glb assets + shinobi_master_manifest.json + Puerts module ready at:\n  ${opts.out}`,
    );
  } finally {
    if (browser) await browser.close();
    if (viteProc) viteProc.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error('[sync:unity] Error:', err);
  process.exit(1);
});
