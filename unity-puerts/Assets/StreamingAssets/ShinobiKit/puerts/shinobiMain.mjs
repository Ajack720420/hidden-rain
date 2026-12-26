// Auto-compiled from unity-puerts/ts/src/shinobiMain.ts via npm run export:manifest (1:1 Unity + Puerts runtime)

// unity-puerts/ts/src/shinobiCoords.ts
function gridToUnityTransform(gx, gz, rot, gridUnitMeters = 6, coordinateMode = "gltfast") {
  const normRot = (rot % 4 + 4) % 4;
  if (coordinateMode === "unityDirect") {
    return {
      position: { x: gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
      rotationEulerDeg: { x: 0, y: normRot * 90, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    };
  }
  return {
    position: { x: -gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
    rotationEulerDeg: { x: 0, y: (4 - normRot) % 4 * 90, z: 0 },
    scale: { x: 1, y: 1, z: 1 }
  };
}

// unity-puerts/ts/src/shinobiKitLoader.ts
var ShinobiKitPuertsRuntime = class {
  manifest;
  pieceMap = /* @__PURE__ */ new Map();
  layoutMap = /* @__PURE__ */ new Map();
  host;
  coordinateMode;
  constructor(host, coordinateMode) {
    this.host = host;
    const raw = host.ReadMasterManifestJson();
    this.manifest = JSON.parse(raw);
    this.coordinateMode = coordinateMode ?? this.manifest.coordinateSystem.defaultCoordinateMode;
    for (const piece of this.manifest.pieces) {
      this.pieceMap.set(piece.id, piece);
    }
    for (const layout of this.manifest.layouts) {
      this.layoutMap.set(layout.id, layout);
    }
  }
  getPieceSpec(pieceId) {
    return this.pieceMap.get(pieceId);
  }
  listPieces(villageId) {
    if (!villageId) return this.manifest.pieces;
    return this.manifest.pieces.filter((p) => p.village === villageId);
  }
  listLayouts(villageId) {
    if (!villageId) return this.manifest.layouts;
    return this.manifest.layouts.filter((l) => l.village === villageId);
  }
  spawnPiece(pieceId, gx, gz, rot = 0, parentContainer) {
    const spec = this.pieceMap.get(pieceId);
    if (!spec) {
      return Promise.reject(new Error(`[ShinobiKit] Unknown pieceId: ${pieceId}`));
    }
    const xf = gridToUnityTransform(
      gx,
      gz,
      rot,
      this.manifest.coordinateSystem.gridUnitMeters,
      this.coordinateMode
    );
    return new Promise((resolve, reject) => {
      this.host.SpawnPieceAsync(
        spec.id,
        spec.glbPath,
        spec.resourcePath,
        xf.position.x,
        xf.position.y,
        xf.position.z,
        xf.rotationEulerDeg.y,
        parentContainer ?? null,
        (go, err) => {
          if (err) reject(new Error(err));
          else resolve(go);
        }
      );
    });
  }
  async spawnPlacedList(containerName, placed) {
    const container = this.host.CreateContainer(containerName, null);
    const parentTransform = container?.transform ?? container;
    for (const item of placed) {
      await this.spawnPiece(item.pieceId, item.gx, item.gz, item.rot, parentTransform);
    }
    return container;
  }
  async spawnLayout(layoutId) {
    const layout = this.layoutMap.get(layoutId);
    if (!layout) {
      throw new Error(
        `[ShinobiKit] Unknown layoutId '${layoutId}'. Available: ${Array.from(this.layoutMap.keys()).join(", ")}`
      );
    }
    return this.spawnPlacedList(`ShinobiLayout_${layout.id}`, layout.pieces);
  }
};

// unity-puerts/ts/src/shinobiMain.ts
var activeRuntime = null;
async function bootstrapShinobiKit(host, defaultLayoutId = "konohaGreatClansQuarter") {
  activeRuntime = new ShinobiKitPuertsRuntime(host);
  const { villages, pieces, layouts } = activeRuntime.manifest.totals;
  console.log(
    `[ShinobiKit Puerts] Loaded ${pieces} modular 1:1 assets across ${villages} kits and ${layouts} starter layouts.`
  );
  if (defaultLayoutId) {
    await activeRuntime.spawnLayout(defaultLayoutId);
    console.log(`[ShinobiKit Puerts] Spawned 1:1 layout: ${defaultLayoutId}`);
  }
  return activeRuntime;
}
function getShinobiRuntime() {
  return activeRuntime;
}
export {
  bootstrapShinobiKit,
  getShinobiRuntime
};
