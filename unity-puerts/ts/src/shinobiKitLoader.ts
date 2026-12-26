import { gridToUnityTransform } from './shinobiCoords.js';
import {
  CSharpShinobiBridgeHost,
  ShinobiMasterManifest,
  UnityCatalogPieceEntry,
  UnityCoordinateMode,
  UnityPlacedPieceEntry,
  UnityStarterLayoutEntry,
} from './shinobiTypes.js';

/**
 * Puerts TypeScript controller for loading and spawning any Shinobi Villages 3D asset
 * or starter layout 1:1 inside Unity. Automatically picks up every new asset added
 * to the web studio as soon as shinobi_master_manifest.json + GLBs are synced.
 */
export class ShinobiKitPuertsRuntime {
  public readonly manifest: ShinobiMasterManifest;
  private readonly pieceMap = new Map<string, UnityCatalogPieceEntry>();
  private readonly layoutMap = new Map<string, UnityStarterLayoutEntry>();
  private readonly host: CSharpShinobiBridgeHost;
  private readonly coordinateMode: UnityCoordinateMode;

  constructor(host: CSharpShinobiBridgeHost, coordinateMode?: UnityCoordinateMode) {
    this.host = host;
    const raw = host.ReadMasterManifestJson();
    this.manifest = JSON.parse(raw) as ShinobiMasterManifest;
    this.coordinateMode = coordinateMode ?? this.manifest.coordinateSystem.defaultCoordinateMode;

    for (const piece of this.manifest.pieces) {
      this.pieceMap.set(piece.id, piece);
    }
    for (const layout of this.manifest.layouts) {
      this.layoutMap.set(layout.id, layout);
    }
  }

  public getPieceSpec(pieceId: string): UnityCatalogPieceEntry | undefined {
    return this.pieceMap.get(pieceId);
  }

  public listPieces(villageId?: string): UnityCatalogPieceEntry[] {
    if (!villageId) return this.manifest.pieces;
    return this.manifest.pieces.filter((p) => p.village === villageId);
  }

  public listLayouts(villageId?: string): UnityStarterLayoutEntry[] {
    if (!villageId) return this.manifest.layouts;
    return this.manifest.layouts.filter((l) => l.village === villageId);
  }

  public spawnPiece(
    pieceId: string,
    gx: number,
    gz: number,
    rot: 0 | 1 | 2 | 3 = 0,
    parentContainer?: unknown,
  ): Promise<unknown> {
    const spec = this.pieceMap.get(pieceId);
    if (!spec) {
      return Promise.reject(new Error(`[ShinobiKit] Unknown pieceId: ${pieceId}`));
    }
    const xf = gridToUnityTransform(
      gx,
      gz,
      rot,
      this.manifest.coordinateSystem.gridUnitMeters,
      this.coordinateMode,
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
        },
      );
    });
  }

  public async spawnPlacedList(
    containerName: string,
    placed: Array<Pick<UnityPlacedPieceEntry, 'pieceId' | 'gx' | 'gz' | 'rot'>>,
  ): Promise<unknown> {
    const container = this.host.CreateContainer(containerName, null);
    const parentTransform = (container as { transform?: unknown })?.transform ?? container;
    for (const item of placed) {
      await this.spawnPiece(item.pieceId, item.gx, item.gz, item.rot, parentTransform);
    }
    return container;
  }

  public async spawnLayout(layoutId: string): Promise<unknown> {
    const layout = this.layoutMap.get(layoutId);
    if (!layout) {
      throw new Error(
        `[ShinobiKit] Unknown layoutId '${layoutId}'. Available: ${Array.from(this.layoutMap.keys()).join(', ')}`,
      );
    }
    return this.spawnPlacedList(`ShinobiLayout_${layout.id}`, layout.pieces);
  }
}
