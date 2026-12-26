import {
  AmePieceId,
  ArsenalPieceId,
  InkStyleId,
  IwaPieceId,
  KiriPieceId,
  KonohaPieceId,
  KumoPieceId,
  NarutoPieceId,
  SunaPieceId,
  WildsPieceId,
} from './narutoKitSpecs';
import { createKumoMaterialPalette, KumoMaterialPalette } from './kumoMaterials';
import { createKiriMaterialPalette, KiriMaterialPalette } from './kiriMaterials';
import { createIwaMaterialPalette, IwaMaterialPalette } from './iwaMaterials';
import { createSunaMaterialPalette, SunaMaterialPalette } from './sunaMaterials';
import { createKonohaMaterialPalette, KonohaMaterialPalette } from './konohaMaterials';
import { AmeMaterialPalette, createAmeMaterialPalette } from './ameMaterials';
import { buildNarutoKitPiece, BuiltNarutoPiece } from './buildHiddenCloudPieces';
import { buildHiddenMistPiece } from './buildHiddenMistPieces';
import {
  buildHiddenMistWorldFillerPiece,
  isKiriWorldFillerPieceId,
} from './buildHiddenMistWorldFillers';
import { buildHiddenStonePiece } from './buildHiddenStonePieces';
import { buildHiddenSandPiece } from './buildHiddenSandPieces';
import { buildHiddenLeafPiece } from './buildHiddenLeafPieces';
import { buildHiddenRainPiece } from './buildHiddenRainPieces';
import { buildVillageEnvPropPackPiece } from './buildVillageEnvPropPacks';
import { buildShinobiWildsPiece } from './buildShinobiWildsPieces';
import { buildShinobiWeaponOrPickupPiece } from './buildShinobiWeaponsAndPickups';
import { buildShinobiHubInteriorPiece } from './buildShinobiHubInteriors';
import { buildShinobiDungeonInteriorPiece } from './buildShinobiDungeonInteriors';
import { buildShinobiVillageInteriorPiece } from './buildShinobiVillageInteriors';
import { buildShinobiResidentialInteriorPiece } from './buildShinobiResidentialInteriors';
import { buildShinobiResidentialExpansionPiece } from './buildShinobiResidentialExpansion';
import { buildHiddenRainInteriorPiece } from './buildHiddenRainInteriors';
import {
  buildClanHeadquartersPiece,
  isClanHqPieceId,
} from './buildClanHeadquartersPack';
import {
  hardenObjectMaterialsAntiJitter,
  hardenPaletteAntiJitter,
  resolveCoplanarZFighting,
} from './resolveCoplanarZFighting';

export interface NarutoStudioPalettes {
  kumo: KumoMaterialPalette;
  kiri: KiriMaterialPalette;
  iwa: IwaMaterialPalette;
  suna: SunaMaterialPalette;
  konoha: KonohaMaterialPalette;
  ame: AmeMaterialPalette;
  maxAnisotropy: number;
  setStyle: (style: InkStyleId) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

export function createNarutoStudioPalettes(maxAnisotropy = 4): NarutoStudioPalettes {
  const kumo = createKumoMaterialPalette(maxAnisotropy);
  const kiri = createKiriMaterialPalette(maxAnisotropy);
  const iwa = createIwaMaterialPalette(maxAnisotropy);
  const suna = createSunaMaterialPalette(maxAnisotropy);
  const konoha = createKonohaMaterialPalette(maxAnisotropy);
  const ame = createAmeMaterialPalette(maxAnisotropy);

  for (const p of [kumo, kiri, iwa, suna, konoha, ame]) {
    hardenPaletteAntiJitter(p, maxAnisotropy);
  }

  return {
    kumo,
    kiri,
    iwa,
    suna,
    konoha,
    ame,
    maxAnisotropy,
    setStyle(style: InkStyleId) {
      kumo.setStyle(style);
      kiri.setStyle(style);
      iwa.setStyle(style);
      suna.setStyle(style);
      konoha.setStyle(style);
      ame.setStyle(style);
    },
    setOutlinesVisible(visible: boolean) {
      kumo.setOutlinesVisible(visible);
      kiri.setOutlinesVisible(visible);
      iwa.setOutlinesVisible(visible);
      suna.setOutlinesVisible(visible);
      konoha.setOutlinesVisible(visible);
      ame.setOutlinesVisible(visible);
    },
    dispose() {
      kumo.dispose();
      kiri.dispose();
      iwa.dispose();
      suna.dispose();
      konoha.dispose();
      ame.dispose();
    },
  };
}

export function isKiriPieceId(pieceId: NarutoPieceId): pieceId is KiriPieceId {
  return pieceId.startsWith('kiri');
}

export function isIwaPieceId(pieceId: NarutoPieceId): pieceId is IwaPieceId {
  return pieceId.startsWith('iwa');
}

export function isSunaPieceId(pieceId: NarutoPieceId): pieceId is SunaPieceId {
  return pieceId.startsWith('suna');
}

export function isKonohaPieceId(pieceId: NarutoPieceId): pieceId is KonohaPieceId {
  return pieceId.startsWith('konoha');
}

export function isAmePieceId(pieceId: NarutoPieceId): pieceId is AmePieceId {
  return pieceId.startsWith('ame');
}

export function isWildsPieceId(pieceId: NarutoPieceId): pieceId is WildsPieceId {
  return pieceId.startsWith('wilds');
}

export function isArsenalPieceId(pieceId: NarutoPieceId): pieceId is ArsenalPieceId {
  return pieceId.startsWith('arsenal') || pieceId.startsWith('interior');
}

const UNITY_PROP_SCALE_OVERRIDES: Partial<Record<NarutoPieceId, number>> = {
  // Nature & foliage groves (mature natural tree heights 6.5m–9.2m)
  kumoAlpinePineGrove: 1.42,
  sunaOasisPalmGrove: 1.35,
  kiriMistyPineGrove: 1.45,
  iwaCanyonPineScrub: 1.38,
  // Already individually calibrated 1:1 inside buildVillageEnvPropPacks.ts
  konohaSakuraMapleGrove: 1.0,
  konohaBambooGardenSet: 1.0,
  // Human-scale street props, stalls, benches, lanterns, carts & shrines
  kumoLightningRodCluster: 1.2,
  kumoMountainBrazierWalk: 1.05,
  kumoCargoDepotProps: 1.08,
  kumoSupplyPost: 1.28,
  sunaWindScoopProps: 1.15,
  sunaBazaarCartStall: 1.12,
  sunaSandstoneCairnShrine: 1.25,
  konohaStreetUtilityProps: 1.2,
  konohaFestivalStallProps: 1.05,
  kiriCanalReedDockProps: 1.1,
  kiriMossStoneLanterns: 1.1,
  kiriMistShrineBrazier: 1.15,
  iwaQuarryCraneCart: 1.18,
  iwaClayPotteryStall: 1.12,
  iwaCanyonLanternWall: 1.15,
};

const ARCHITECTURAL_UNITY_SCALE = 1.5;

export function getUnityScaleForPiece(pieceId: NarutoPieceId): number {
  const override = UNITY_PROP_SCALE_OVERRIDES[pieceId];
  if (override !== undefined) return override;
  // Hidden Leaf, Hidden Rain, Shinobi Wilds, Arsenal/Interiors & Clan Headquarters pieces apply exact 1:1 Unity meters directly in their builders
  if (
    isClanHqPieceId(pieceId) ||
    isKiriWorldFillerPieceId(pieceId) ||
    isKonohaPieceId(pieceId) ||
    isAmePieceId(pieceId) ||
    isWildsPieceId(pieceId) ||
    isArsenalPieceId(pieceId)
  ) {
    return 1.0;
  }
  return ARCHITECTURAL_UNITY_SCALE;
}

export function buildAnyNarutoPiece(
  pieceId: NarutoPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const envPropPack = buildVillageEnvPropPackPiece(pieceId, palettes);
  const clanHq = buildClanHeadquartersPiece(pieceId, palettes);
  let built: BuiltNarutoPiece;
  if (envPropPack) {
    built = envPropPack;
  } else if (clanHq) {
    built = clanHq;
  } else if (isArsenalPieceId(pieceId)) {
    const res =
      buildShinobiWeaponOrPickupPiece(pieceId, palettes) ??
      buildShinobiHubInteriorPiece(pieceId, palettes) ??
      buildShinobiVillageInteriorPiece(pieceId, palettes) ??
      buildShinobiResidentialInteriorPiece(pieceId, palettes) ??
      buildShinobiResidentialExpansionPiece(pieceId, palettes) ??
      buildHiddenRainInteriorPiece(pieceId, palettes) ??
      buildShinobiDungeonInteriorPiece(pieceId, palettes);
    if (!res) {
      throw new Error(`Missing Arsenal/Interior builder for ${pieceId}`);
    }
    built = res;
  } else if (isWildsPieceId(pieceId)) {
    built = buildShinobiWildsPiece(pieceId, palettes);
  } else if (isAmePieceId(pieceId)) {
    built = buildHiddenRainPiece(pieceId, palettes.ame);
  } else if (isKonohaPieceId(pieceId)) {
    built = buildHiddenLeafPiece(pieceId, palettes.konoha);
  } else if (isSunaPieceId(pieceId)) {
    built = buildHiddenSandPiece(pieceId, palettes.suna);
  } else if (isIwaPieceId(pieceId)) {
    built = buildHiddenStonePiece(pieceId, palettes.iwa);
  } else if (isKiriWorldFillerPieceId(pieceId)) {
    built = buildHiddenMistWorldFillerPiece(pieceId, palettes.kiri);
  } else if (isKiriPieceId(pieceId)) {
    built = buildHiddenMistPiece(pieceId, palettes.kiri);
  } else {
    built = buildNarutoKitPiece(pieceId as KumoPieceId, palettes.kumo);
  }

  const s = getUnityScaleForPiece(pieceId);
  if (Math.abs(s - 1.0) > 1e-4) {
    built.root.scale.multiplyScalar(s);
  }
  resolveCoplanarZFighting(built.root);
  hardenObjectMaterialsAntiJitter(built.root, palettes.maxAnisotropy);
  return built;
}
