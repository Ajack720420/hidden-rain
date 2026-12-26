# Shinobi Villages 3D — Unity + Puerts 1:1 Integration Guide

Everything built in **Shinobi Villages 3D Studio** exports at **exact 1:1 Unity real-world scale** (1.0 Unity unit = 1.0 meter, calibrated for a 6'0" / 1.83m humanoid, pre-baked `localScale = (1, 1, 1)`, Y-up bottom-center `(0, 0, 0)` pivots, 6.0m modular snap grid, and embedded procedural PBR Canvas textures).

Whenever new villages, clan headquarters, interiors, weapons, or props are added to this studio app, they are **automatically discovered** by the master manifest and Puerts loader with zero manual registration!

---

## 1. Quick Start After Cloning from GitHub

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install

# Refresh shinobi_master_manifest.json with exact measured 1:1 bounds of EVERY asset:
npm run export:manifest

# Export ALL 1:1 textured .glb assets + manifest directly into your Unity project:
npm run sync:unity -- --out /path/to/YourUnityProject/Assets/StreamingAssets/ShinobiKit
```

*(Alternatively, open the app via `npm run dev`, open the **Export** tab, and click **Download Master Unity + Puerts Pack (.zip)** to download every kit's 1:1 textured GLBs, manifest JSON, and Puerts scripts in one archive!)*

---

## 2. Unity Package Setup (2 Minutes)

1. In Unity **Package Manager -> Add package by name**:
   - `com.unity.cloud.gltfast` (official Unity glTF 2.0 binary importer)
   - Install **Tencent Puerts** (`com.tencent.puerts.core`) via OpenUPM or Git URL.
2. Copy `unity-puerts/Assets/` into your Unity project's `Assets/` folder.
3. In Unity top menu, click **Shinobi Kit -> 2. Configure Scripting Defines (GLTFAST + PUERTS)**.
4. Compile the Puerts TypeScript scripts (optional — prebuilt scripts are also ready in the ZIP):
   ```bash
   cd unity-puerts/ts
   npm install
   npm run build
   ```
5. Create an empty GameObject in your Unity scene, attach **`ShinobiPuertsBootstrap`**, set `Default Layout Id` (e.g. `konohaGreatClansQuarter`, `hiddenRainCore`, `hiddenSandCitadel`, `hiddenMistCanals`, `hiddenCloudSummit`, `hiddenStoneCanyon`, or `arsenalVillageInteriors`), and press **Play**!

---

## 3. Exact 1:1 Coordinate & Scale Parity Guarantee

| Property | Web Studio (Three.js / glTF 2.0) | Unity + glTFast + Puerts |
|---|---|---|
| Scale | 1.0 unit = 1.0 meter | 1.0 unit = 1.0 meter (`localScale = (1,1,1)`) |
| Character Height | 1.83m (6'0") | 1.83m (6'0") |
| Modular Grid | 6.0m × 6.0m cells | 6.0m × 6.0m cells |
| Handedness | Right-Handed (`+X, +Y, +Z`) | Left-Handed (`-X, +Y, +Z` auto-matched by `shinobiCoords.ts`) |
| Rotation | `rot * 90°` CCW | `((4 - rot) % 4) * 90°` CW (exact 1:1 visual match) |
| Materials & Crests | Procedural 512×512 PBR CanvasTextures | Embedded binary PNG textures inside every `.glb` |
