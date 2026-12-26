# Shinobi Villages 3D — Modular Building Kit Studio (1:1 Unity + Puerts)

Procedural 3D architectural, weapon, clan headquarters, and interior kit studio for shinobi villages, engineered for **1:1 real-world scale parity** between this web studio and **Unity + glTFast + Tencent Puerts**.

Every asset you build or add to `src/naruto/narutoKitSpecs.ts` is **automatically discovered** by the export pipeline and Puerts manifest — no manual asset lists to maintain.

## Quick Start (After Cloning from GitHub)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to inspect, assemble, and export kits directly in your browser.

## Getting 1:1 Assets into Unity + Puerts

You have **two identical 1:1 ways** to pull every textured `.glb`, manifest JSON, and Puerts TypeScript/C# bridge into Unity:

### Option A — In-App One-Click Export (Zero Extra Tools)
1. Run `npm run dev` and click the **Export** tab in the bottom control dock.
2. Click **All Kits Unity + Puerts (.zip)** to download **every kit and every piece** with embedded procedural 512×512 PBR Canvas textures, `shinobi_master_manifest.json`, and the complete `unity-puerts/` C# + TypeScript package.
3. Or click **Puerts Bridge & Manifest (.zip)** for an instant download of the C#/TypeScript bridge and master manifest, or **Download Full Kit (.zip)** for just the active village.

### Option B — Terminal Sync Straight into Your Unity Project
```bash
# Refresh unity-puerts/ C#, Puerts bundle, and shinobi_master_manifest.json (instant):
npm run export:manifest

# Sync ALL 1:1 textured .glb files + manifest + Puerts runtime directly to Unity:
npm run sync:unity -- --out /path/to/YourUnityProject/Assets/StreamingAssets/ShinobiKit

# Optional: sync a single kit (e.g., hiddenLeaf, hiddenRain, shinobiArsenal):
npm run sync:unity -- --village hiddenLeaf
```
*(Note: terminal GLB rendering uses headless Chromium so all procedural Canvas PBR textures and clan crests are baked 1:1 into each `.glb`. If Chromium isn't installed locally yet, run `npm i -D playwright && npx playwright install chromium` once, or use Option A in the browser.)*

## Unity + Puerts Folder Structure (`unity-puerts/`)

Committed directly in this repo so it's ready immediately after `git clone`:

- `unity-puerts/Assets/Scripts/ShinobiGlbRuntimeBridge.cs` — C# glTFast & Resources prefab spawner (`localScale = (1,1,1)`, optional `MeshCollider` attachment).
- `unity-puerts/Assets/Scripts/ShinobiPuertsBootstrap.cs` — Boots Tencent Puerts `JsEnv` and executes `shinobiMain.mjs`.
- `unity-puerts/Assets/Editor/ShinobiKitUnityImporter.cs` — Unity Editor verification and scripting define setup (`GLTFAST;PUERTS`).
- `unity-puerts/Assets/StreamingAssets/ShinobiKit/shinobi_master_manifest.json` — Measured 1:1 bounds, GLB paths, and precomputed Unity transforms for every piece & layout.
- `unity-puerts/Assets/StreamingAssets/ShinobiKit/puerts/shinobiMain.mjs` — Ready-to-run compiled Puerts ES module.
- `unity-puerts/ts/` — Full TypeScript source (`shinobiCoords.ts`, `shinobiKitLoader.ts`, `shinobiMain.ts`, `shinobiTypes.ts`).

See `unity-puerts/README_UNITY_PUERTS.md` for full Unity Package Manager setup steps and the 1:1 coordinate parity specification.

## Verification Scripts

```bash
npm test              # Runs kit geometry & 1:1 Unity/Puerts transform parity tests
npm run lint          # TypeScript type-check
npm run build         # Production Vite bundle
```
