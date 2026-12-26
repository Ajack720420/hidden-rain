export type UnityCoordinateMode = 'gltfast' | 'unityDirect';

export interface UnityVec3 {
  x: number;
  y: number;
  z: number;
}

export interface UnityTransformSpec {
  position: UnityVec3;
  rotationEulerDeg: UnityVec3;
  scale: UnityVec3;
}

export interface UnityCatalogPieceEntry {
  id: string;
  village: string;
  title: string;
  category: string;
  fileName: string;
  glbPath: string;
  resourcePath: string;
  gridFootprint: { widthCells: number; depthCells: number };
  gridCellSizeMeters: { width: number; depth: number };
  worldSizeMeters: { width: number; depth: number; height: number };
  pivot: string;
  unityScale: UnityVec3;
}

export interface UnityPlacedPieceEntry {
  uid: string;
  pieceId: string;
  gx: number;
  gz: number;
  rot: 0 | 1 | 2 | 3;
  unityTransform: UnityTransformSpec;
}

export interface UnityStarterLayoutEntry {
  id: string;
  village: string;
  name: string;
  subtitle: string;
  pieceCount: number;
  pieces: UnityPlacedPieceEntry[];
}

export interface ShinobiMasterManifest {
  schemaVersion: string;
  generatedAt: string;
  appName: string;
  coordinateSystem: {
    source: string;
    unityTarget: string;
    defaultCoordinateMode: UnityCoordinateMode;
    gridUnitMeters: number;
    humanReferenceHeightMeters: number;
    bakedLocalScale: UnityVec3;
    pivot: string;
  };
  totals: {
    villages: number;
    pieces: number;
    layouts: number;
  };
  villages: Array<{
    id: string;
    name: string;
    japaneseName: string;
    kanji: string;
    folder: string;
    pieceCount: number;
    layoutCount: number;
  }>;
  pieces: UnityCatalogPieceEntry[];
  layouts: UnityStarterLayoutEntry[];
  customActiveLayout?: {
    village: string;
    pieces: UnityPlacedPieceEntry[];
  };
}

/** Minimal C# host interface exposed to Puerts from ShinobiGlbRuntimeBridge.cs */
export interface CSharpShinobiBridgeHost {
  ReadMasterManifestJson(): string;
  CreateContainer(containerName: string, parent?: unknown): unknown;
  ClearContainer(container: unknown): void;
  SpawnPieceAsync(
    pieceId: string,
    relativeGlbPath: string,
    resourcePath: string,
    posX: number,
    posY: number,
    posZ: number,
    rotYDeg: number,
    parent: unknown,
    onComplete: (gameObject: unknown, error: string | null) => void,
  ): void;
}
