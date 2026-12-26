import {
  GRID_UNIT,
  MAJOR_VILLAGES,
  NARUTO_PIECE_MAP,
  NarutoPieceId,
  STARTER_LAYOUTS,
  StarterLayoutId,
  VillageId,
} from '../naruto/narutoKitSpecs';
import {
  applyTerrainBrush,
  classifyPieceShadowTier,
  createDefaultShadowConfig,
  createTerrainFromTemplate,
  expandLayoutStamp,
  exportVillagePiecesToBlueprint,
  generateScatterPlacements,
  OPEN_WORLD_SCHEMA_VERSION,
  OpenWorldBlueprintSchematic,
  OpenWorldProject,
  OpenWorldShadowConfig,
  OpenWorldTerrain,
  regroundWorldAssetsToTerrain,
  ShadowTier,
  TerrainTemplateId,
  WorldDistrictMarker,
  WorldPlacedAsset,
  DEFAULT_CHUNK_SIZE_M,
  DEFAULT_TERRAIN_RES,
} from './openWorldModel';

export type TemplateCategory = 'all' | 'openWorld' | 'schematic';

export interface TemplateFootprintItem {
  nx: number; // normalized -0.45..+0.45
  nz: number;
  nw: number;
  nd: number;
  tier: ShadowTier;
  rotDeg: number;
}

export interface BuiltInWorldTemplate {
  id: string;
  kind: 'openWorld';
  name: string;
  village: VillageId;
  villageLabel: string;
  subtitle: string;
  description: string;
  terrainTemplate: TerrainTemplateId;
  sizeM: number;
  waterLevel: number;
  accentHex: string;
  highlights: string[];
  districts: WorldDistrictMarker[];
  shadowConfig: OpenWorldShadowConfig;
  stamps: Array<{
    layoutId: StarterLayoutId;
    originX: number;
    originZ: number;
    rotDeg: number;
    districtId: string;
  }>;
  scatterRings: Array<{
    pieceId: NarutoPieceId;
    centerX: number;
    centerZ: number;
    radiusM: number;
    count: number;
    minSpacingM: number;
    seed: number;
    districtId: string;
  }>;
  terrainEdits: Array<{
    tool: 'flatten' | 'road' | 'river' | 'raise';
    x: number;
    z: number;
    radiusM: number;
    strength: number;
    targetHeight?: number;
  }>;
}

export interface BuiltInSchematicTemplate {
  id: string;
  kind: 'schematic';
  name: string;
  village: VillageId;
  villageLabel: string;
  subtitle: string;
  description: string;
  layoutId: StarterLayoutId;
  accentHex: string;
  highlights: string[];
}

export type BuiltInTemplateEntry = BuiltInWorldTemplate | BuiltInSchematicTemplate;

const VILLAGE_LABEL_BY_ID: Record<VillageId, string> = Object.fromEntries(
  MAJOR_VILLAGES.map((v) => [v.id, v.name]),
) as Record<VillageId, string>;

function makeShadowCfg(overrides: Partial<OpenWorldShadowConfig>): OpenWorldShadowConfig {
  return {
    ...createDefaultShadowConfig(),
    ...overrides,
  };
}

export const BUILT_IN_OPEN_WORLD_TEMPLATES: BuiltInWorldTemplate[] = [
  {
    id: 'ow-konoha-citadel',
    kind: 'openWorld',
    name: 'Konohagakure Leaf Citadel & Forest',
    village: 'hiddenLeaf',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenLeaf,
    subtitle: 'Hokage basin, commercial boulevard, clan quarters & forest frontier',
    description:
      'Complete 600×600m Hidden Leaf valley featuring a flattened central Hokage Plaza, main stone avenue toward the South Gate, flanking Uchiha/Hyūga & Academy wards, and dense outer forest groves.',
    terrainTemplate: 'rimmedBasin',
    sizeM: 600,
    waterLevel: -1.4,
    accentHex: '#4f8f53',
    highlights: [
      'Hokage Citadel + Northern Cliff Backdrop',
      'Commercial Boulevard & Great Clans Quarter',
      'Outer Forest of Death Canopy Ring',
    ],
    districts: [
      { id: 'hokagePlaza', name: 'Hokage Plaza', x: 0, z: -24, color: '#f59e0b' },
      { id: 'marketAve', name: 'Main Avenue', x: 0, z: 68, color: '#38bdf8' },
      { id: 'clanQuarter', name: 'Great Clans Ward', x: -116, z: 12, color: '#ef4444' },
      { id: 'academyWard', name: 'Academy Quarter', x: 116, z: 14, color: '#22c55e' },
      { id: 'southGate', name: 'Leaf Main Gate', x: 0, z: 162, color: '#a855f7' },
    ],
    shadowConfig: makeShadowCfg({
      cascades: 3,
      shadowDistanceM: 260,
      landmarkCullDistanceM: 260,
      buildingCullDistanceM: 165,
      propCullDistanceM: 80,
    }),
    terrainEdits: [
      { tool: 'flatten', x: 0, z: 0, radiusM: 140, strength: 1, targetHeight: 0 },
      { tool: 'road', x: 0, z: 18, radiusM: 16, strength: 1 },
      { tool: 'road', x: 0, z: 70, radiusM: 15, strength: 1 },
      { tool: 'road', x: 0, z: 122, radiusM: 15, strength: 1 },
      { tool: 'road', x: -64, z: 10, radiusM: 14, strength: 1 },
      { tool: 'road', x: 64, z: 10, radiusM: 14, strength: 1 },
    ],
    stamps: [
      {
        layoutId: 'konohaHokageCitadel',
        originX: 0,
        originZ: -26,
        rotDeg: 0,
        districtId: 'hokagePlaza',
      },
      {
        layoutId: 'konohaCommercialStreet',
        originX: 0,
        originZ: 68,
        rotDeg: 0,
        districtId: 'marketAve',
      },
      {
        layoutId: 'konohaGreatClansQuarter',
        originX: -116,
        originZ: 10,
        rotDeg: 90,
        districtId: 'clanQuarter',
      },
      {
        layoutId: 'konohaClanAndAcademy',
        originX: 116,
        originZ: 12,
        rotDeg: 270,
        districtId: 'academyWard',
      },
      {
        layoutId: 'konohaForestGateDefense',
        originX: 0,
        originZ: 164,
        rotDeg: 0,
        districtId: 'southGate',
      },
    ],
    scatterRings: [
      {
        pieceId: 'konohaForestOfDeathTree',
        centerX: -195,
        centerZ: -120,
        radiusM: 65,
        count: 14,
        minSpacingM: 16,
        seed: 101,
        districtId: 'clanQuarter',
      },
      {
        pieceId: 'konohaForestOfDeathTree',
        centerX: 195,
        centerZ: -110,
        radiusM: 65,
        count: 14,
        minSpacingM: 16,
        seed: 202,
        districtId: 'academyWard',
      },
      {
        pieceId: 'konohaBambooGardenSet',
        centerX: -185,
        centerZ: 145,
        radiusM: 58,
        count: 10,
        minSpacingM: 14,
        seed: 303,
        districtId: 'southGate',
      },
    ],
  },
  {
    id: 'ow-ame-rain-spires',
    kind: 'openWorld',
    name: 'Amegakure Rain-Spires & Canal Basin',
    village: 'hiddenRain',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenRain,
    subtitle: "Pain's central citadel spires, flooded canal lock & neon alley wards",
    description:
      'Industrial metropolis split by a sunken rain canal: Pain’s Citadel & Pipe-Organ Crown Spires dominate the north bank while the Neon Ramen Alley and Floodgate Waterworks anchor the southern canal.',
    terrainTemplate: 'riverValley',
    sizeM: 600,
    waterLevel: -0.9,
    accentHex: '#637892',
    highlights: [
      "Pain's Citadel + Sacred Pipe-Organ Spires",
      'Neon Alleyway Market & Industrial Floodgates',
      'Canal-Bisected Storm Valley Geography',
    ],
    districts: [
      { id: 'painCitadel', name: "Pain's Citadel", x: 0, z: -58, color: '#ef4444' },
      { id: 'sacredSpires', name: 'Sacred Spires', x: -118, z: -48, color: '#a855f7' },
      { id: 'neonAlley', name: 'Neon Market Ward', x: 112, z: -42, color: '#f59e0b' },
      { id: 'floodgate', name: 'Waterworks Lock', x: 0, z: 112, color: '#38bdf8' },
    ],
    shadowConfig: makeShadowCfg({
      cascades: 3,
      shadowDistanceM: 250,
      landmarkCullDistanceM: 250,
      buildingCullDistanceM: 160,
      propCullDistanceM: 70,
    }),
    terrainEdits: [
      { tool: 'flatten', x: 0, z: -54, radiusM: 120, strength: 1, targetHeight: 1.5 },
      { tool: 'flatten', x: 0, z: 112, radiusM: 88, strength: 1, targetHeight: 0.4 },
      { tool: 'road', x: 0, z: -50, radiusM: 20, strength: 1 },
      { tool: 'road', x: -58, z: -50, radiusM: 15, strength: 1 },
      { tool: 'road', x: 58, z: -50, radiusM: 15, strength: 1 },
    ],
    stamps: [
      {
        layoutId: 'ameCitadelSkyline',
        originX: 0,
        originZ: -58,
        rotDeg: 0,
        districtId: 'painCitadel',
      },
      {
        layoutId: 'ameSacredSpiresAndCanalWard',
        originX: -120,
        originZ: -48,
        rotDeg: 0,
        districtId: 'sacredSpires',
      },
      {
        layoutId: 'ameNeonPipeMarket',
        originX: 115,
        originZ: -44,
        rotDeg: 0,
        districtId: 'neonAlley',
      },
      {
        layoutId: 'ameFloodgateDistrict',
        originX: 0,
        originZ: 114,
        rotDeg: 0,
        districtId: 'floodgate',
      },
    ],
    scatterRings: [
      {
        pieceId: 'ameUtilityPoleAndStreetlampProps',
        centerX: 0,
        centerZ: -55,
        radiusM: 85,
        count: 10,
        minSpacingM: 18,
        seed: 404,
        districtId: 'painCitadel',
      },
    ],
  },
  {
    id: 'ow-suna-desert-fortress',
    kind: 'openWorld',
    name: 'Sunagakure Desert Crater & Oasis',
    village: 'hiddenSand',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenSand,
    subtitle: 'Walled desert crater rim, Kazekage citadel & caravan souk',
    description:
      'Sun-baked canyon basin encircled by high sandstone cliffs, linking the Kazekage Residence, desert medical/market ward, caravan bazaar, and dramatic Cleft Gate defense corridor.',
    terrainTemplate: 'rimmedBasin',
    sizeM: 600,
    waterLevel: -2.6,
    accentHex: '#c89b54',
    highlights: [
      'Kazekage Dome Citadel & Crater Basin',
      'Caravan Bazaar + Hospital Quarter',
      'Cleft Gate Canyon Fortress Approach',
    ],
    districts: [
      { id: 'kazekage', name: 'Kazekage Citadel', x: 0, z: -28, color: '#f59e0b' },
      { id: 'souk', name: 'Caravan Souk', x: -108, z: 32, color: '#ef4444' },
      { id: 'hospital', name: 'Medical Quarter', x: 108, z: 30, color: '#22c55e' },
      { id: 'cleftGate', name: 'Cleft Gate Pass', x: 0, z: 148, color: '#38bdf8' },
    ],
    shadowConfig: makeShadowCfg({
      cascades: 3,
      shadowDistanceM: 300,
      landmarkCullDistanceM: 300,
      buildingCullDistanceM: 180,
      propCullDistanceM: 90,
    }),
    terrainEdits: [
      { tool: 'flatten', x: 0, z: 10, radiusM: 135, strength: 1, targetHeight: 0 },
      { tool: 'road', x: 0, z: 40, radiusM: 18, strength: 1 },
      { tool: 'road', x: 0, z: 105, radiusM: 18, strength: 1 },
      { tool: 'road', x: -65, z: 24, radiusM: 14, strength: 1 },
      { tool: 'road', x: 65, z: 24, radiusM: 14, strength: 1 },
    ],
    stamps: [
      {
        layoutId: 'sunaKazekageCitadel',
        originX: 0,
        originZ: -28,
        rotDeg: 0,
        districtId: 'kazekage',
      },
      {
        layoutId: 'sunaCaravanBazaar',
        originX: -108,
        originZ: 32,
        rotDeg: 90,
        districtId: 'souk',
      },
      {
        layoutId: 'sunaMedicalMarketQuarter',
        originX: 108,
        originZ: 30,
        rotDeg: 270,
        districtId: 'hospital',
      },
      {
        layoutId: 'sunaCleftGateFortress',
        originX: 0,
        originZ: 148,
        rotDeg: 0,
        districtId: 'cleftGate',
      },
    ],
    scatterRings: [
      {
        pieceId: 'sunaSandstoneCairnShrine',
        centerX: -165,
        centerZ: -140,
        radiusM: 60,
        count: 8,
        minSpacingM: 18,
        seed: 505,
        districtId: 'kazekage',
      },
      {
        pieceId: 'sunaSandstoneCairnShrine',
        centerX: 170,
        centerZ: -135,
        radiusM: 60,
        count: 8,
        minSpacingM: 18,
        seed: 506,
        districtId: 'hospital',
      },
    ],
  },
  {
    id: 'ow-kumo-cloud-peaks',
    kind: 'openWorld',
    name: 'Kumogakure Cloud Ridge & Peaks',
    village: 'hiddenCloud',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenCloud,
    subtitle: 'Elevated Raikage mountain plateau, cloud market & valley staging camp',
    description:
      'High-altitude alpine stronghold crowned by Raikage Central Tower on a raised plateau, flanked by terraced market decks and a valley camp below.',
    terrainTemplate: 'rimmedBasin',
    sizeM: 600,
    waterLevel: -1.8,
    accentHex: '#6380a8',
    highlights: [
      'Elevated Raikage Mountain Citadel',
      'Command Deck & Alpine Market Terraces',
      'Alpine Pine Groves across Outer Peaks',
    ],
    districts: [
      { id: 'raikage', name: 'Raikage Summit', x: 0, z: -38, color: '#f59e0b' },
      { id: 'commandDeck', name: 'Command Deck', x: -114, z: 12, color: '#38bdf8' },
      { id: 'marketDeck', name: 'Cloud Market', x: 114, z: 12, color: '#22c55e' },
      { id: 'valleyCamp', name: 'Valley Camp', x: 0, z: 134, color: '#ef4444' },
    ],
    shadowConfig: makeShadowCfg({
      cascades: 3,
      shadowDistanceM: 280,
      landmarkCullDistanceM: 280,
      buildingCullDistanceM: 170,
      propCullDistanceM: 80,
    }),
    terrainEdits: [
      { tool: 'flatten', x: 0, z: -38, radiusM: 76, strength: 1, targetHeight: 4.2 },
      { tool: 'flatten', x: 0, z: 130, radiusM: 92, strength: 1, targetHeight: 0 },
      { tool: 'road', x: 0, z: 45, radiusM: 16, strength: 1 },
      { tool: 'road', x: 0, z: 95, radiusM: 16, strength: 1 },
    ],
    stamps: [
      {
        layoutId: 'kumoMountainCitadel',
        originX: 0,
        originZ: -38,
        rotDeg: 0,
        districtId: 'raikage',
      },
      {
        layoutId: 'kumoRaikageDeck',
        originX: -114,
        originZ: 12,
        rotDeg: 90,
        districtId: 'commandDeck',
      },
      {
        layoutId: 'kumoMarketDistrict',
        originX: 114,
        originZ: 12,
        rotDeg: 270,
        districtId: 'marketDeck',
      },
      {
        layoutId: 'kumoValleyCamp',
        originX: 0,
        originZ: 134,
        rotDeg: 0,
        districtId: 'valleyCamp',
      },
    ],
    scatterRings: [
      {
        pieceId: 'kumoAlpinePineGrove',
        centerX: -185,
        centerZ: -130,
        radiusM: 64,
        count: 14,
        minSpacingM: 16,
        seed: 707,
        districtId: 'raikage',
      },
      {
        pieceId: 'kumoAlpinePineGrove',
        centerX: 185,
        centerZ: -130,
        radiusM: 64,
        count: 14,
        minSpacingM: 16,
        seed: 708,
        districtId: 'raikage',
      },
    ],
  },
  {
    id: 'ow-five-nations-world',
    kind: 'openWorld',
    name: 'Five-Nation Crossroads Grand World',
    village: 'shinobiWilds',
    villageLabel: VILLAGE_LABEL_BY_ID.shinobiWilds,
    subtitle: '960×960m continent frontier with crossroads hub, shrines & waterfall gorge',
    description:
      'Massive 960×960m exploration world combining the Five-Nation Crossroads Valley, Glider Waterfall Gorge, Summon Highway, Sealed War Ruins, and distant Leaf & Rain border outposts, tuned for 4-cascade CSM.',
    terrainTemplate: 'riverValley',
    sizeM: 960,
    waterLevel: -1.2,
    accentHex: '#3c9178',
    highlights: [
      '960×960m Grand Exploration Scale (64+ Chunks)',
      'Crossroads Hub · Waterfall Gorge · War Ruins',
      'Pre-Tuned 4-Cascade 360m CSM Shadow Profile',
    ],
    districts: [
      { id: 'crossroads', name: 'Five-Nation Hub', x: 0, z: -72, color: '#f59e0b' },
      { id: 'gorge', name: 'Waterfall Gorge', x: -195, z: 160, color: '#38bdf8' },
      { id: 'highway', name: 'Summon Highway', x: 195, z: -64, color: '#22c55e' },
      { id: 'ruins', name: 'Sealed War Ruins', x: -190, z: -175, color: '#ef4444' },
      { id: 'ameOutpost', name: 'Rain Frontier Watch', x: 195, z: 175, color: '#a855f7' },
    ],
    shadowConfig: makeShadowCfg({
      cascades: 4,
      shadowDistanceM: 360,
      cascadeSplitMode: 'practical',
      landmarkCullDistanceM: 360,
      buildingCullDistanceM: 210,
      propCullDistanceM: 90,
    }),
    terrainEdits: [
      { tool: 'flatten', x: 0, z: -72, radiusM: 120, strength: 1, targetHeight: 0.6 },
      { tool: 'flatten', x: 195, z: -64, radiusM: 95, strength: 1, targetHeight: 0.5 },
      { tool: 'road', x: 0, z: -72, radiusM: 18, strength: 1 },
      { tool: 'road', x: 96, z: -68, radiusM: 16, strength: 1 },
      { tool: 'road', x: 195, z: -64, radiusM: 16, strength: 1 },
    ],
    stamps: [
      {
        layoutId: 'wildsFiveNationsHub',
        originX: 0,
        originZ: -72,
        rotDeg: 0,
        districtId: 'crossroads',
      },
      {
        layoutId: 'wildsVerticalityCanyon',
        originX: -195,
        originZ: 160,
        rotDeg: 0,
        districtId: 'gorge',
      },
      {
        layoutId: 'wildsHighwayAndSummonTrail',
        originX: 195,
        originZ: -64,
        rotDeg: 90,
        districtId: 'highway',
      },
      {
        layoutId: 'wildsSecretShrinesAndRuins',
        originX: -190,
        originZ: -175,
        rotDeg: 0,
        districtId: 'ruins',
      },
      {
        layoutId: 'ameFloodgateDistrict',
        originX: 195,
        originZ: 175,
        rotDeg: 0,
        districtId: 'ameOutpost',
      },
    ],
    scatterRings: [
      {
        pieceId: 'wildsAncientTwistedBanyanTree',
        centerX: -310,
        centerZ: 0,
        radiusM: 85,
        count: 14,
        minSpacingM: 20,
        seed: 801,
        districtId: 'crossroads',
      },
      {
        pieceId: 'wildsDenseBambooStalkGrove',
        centerX: 310,
        centerZ: 30,
        radiusM: 80,
        count: 14,
        minSpacingM: 18,
        seed: 802,
        districtId: 'highway',
      },
      {
        pieceId: 'konohaForestOfDeathTree',
        centerX: 0,
        centerZ: -290,
        radiusM: 90,
        count: 16,
        minSpacingM: 20,
        seed: 803,
        districtId: 'ruins',
      },
    ],
  },
];

export const BUILT_IN_SCHEMATIC_TEMPLATES: BuiltInSchematicTemplate[] = [
  {
    id: 'bp-konoha-citadel',
    kind: 'schematic',
    name: 'Hokage Monument & Citadel Plaza',
    village: 'hiddenLeaf',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenLeaf,
    subtitle: 'Signature Hidden Leaf command dome, pagodas & council courtyard',
    description:
      'Ready-to-stamp Hokage Mansion complex with flanking administrative wings, blue & red-roof watch pagodas, bridges, and plaza walls.',
    layoutId: 'konohaHokageCitadel',
    accentHex: '#4f8f53',
    highlights: ['Hokage Mansion Centerpiece', 'Symmetrical Courtyard & Gate', 'Instant Terrain Grounding'],
  },
  {
    id: 'bp-konoha-great-clans',
    kind: 'schematic',
    name: 'Great Clans Compound (Uchiha & Hyūga)',
    village: 'hiddenLeaf',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenLeaf,
    subtitle: 'Noble clan estates, Naka Shrine, training halls & clan gates',
    description:
      'Modular Hidden Leaf noble residential district pairing the Uchiha crest gate, Naka Shrine, Hyūga courtyard estate, and perimeter walls.',
    layoutId: 'konohaGreatClansQuarter',
    accentHex: '#b94848',
    highlights: ['Uchiha & Hyūga Mansions', 'Naka Shrine Sanctuary', 'Rotatable District Block'],
  },
  {
    id: 'bp-ame-sacred-spires',
    kind: 'schematic',
    name: "Pain's Citadel, Konan Shrine & Canal Ward",
    village: 'hiddenRain',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenRain,
    subtitle: "Pain's towering spire, pipe-organ crowns & Akatsuki sky-arch",
    description:
      'High-density Hidden Rain architectural centerpiece combining Pain’s Citadel Spire, Pipe-Organ Crown Tower, Konan Paper Shrine, Six Paths Stasis Tower, and canal lock.',
    layoutId: 'ameSacredSpiresAndCanalWard',
    accentHex: '#5c6e85',
    highlights: ["Pain's Citadel + 4 Crown Spires", 'Six Paths & Konan Shrines', 'Canal Lock & Cable Station'],
  },
  {
    id: 'bp-ame-pipe-skyline',
    kind: 'schematic',
    name: 'Pipe-Organ & Needle Spires Block',
    village: 'hiddenRain',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenRain,
    subtitle: 'Vertical rain skyscrapers, skybridges & rooftop machinery',
    description:
      'Dense vertical Amegakure urban cluster featuring Twin-Bridge Pipe Citadel, Pagoda-Skirt Pipe Spires, Cantilever Loft Towers, and steel canal bridges.',
    layoutId: 'ameResidentialSpires',
    accentHex: '#4b5e73',
    highlights: ['Multi-Height Pipe Skyline', 'Elevated Tower Skybridges', 'Flooded Courtyard Basin'],
  },
  {
    id: 'bp-kumo-raikage-terrace',
    kind: 'schematic',
    name: 'Raikage Summit Terrace & Sky Bridge',
    village: 'hiddenCloud',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenCloud,
    subtitle: 'Alpine fortress tower, stepped decks & cloud valley gate',
    description:
      'Kumogakure stronghold combining the Raikage Central Tower, cylindrical barrel watchtowers, cliff sky-bridge, and mountain gatehouse.',
    layoutId: 'kumoMountainCitadel',
    accentHex: '#6380a8',
    highlights: ['Raikage Central Tower', 'Flanking Barrel Bastions', 'Cloud Sky-Bridge Axis'],
  },
  {
    id: 'bp-suna-kazekage-cleft',
    kind: 'schematic',
    name: 'Kazekage Dome & Cleft Gate Bastion',
    village: 'hiddenSand',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenSand,
    subtitle: 'Desert fortress corridor, canyon suspension bridge & adobe domes',
    description:
      'Sunagakure defensive canyon entrance schematic featuring the Cleft Gate Fortress, twin canyon cliff bastions, and sandstone suspension span.',
    layoutId: 'sunaCleftGateFortress',
    accentHex: '#c89b54',
    highlights: ['Canyon Main Gate Complex', 'Adobe Garrison Houses', 'Suspension Bridge Approach'],
  },
  {
    id: 'bp-iwa-fortress-valley',
    kind: 'schematic',
    name: 'Iwagakure Carved Canyon Bastion',
    village: 'hiddenStone',
    villageLabel: VILLAGE_LABEL_BY_ID.hiddenStone,
    subtitle: 'Tsuchikage stepped beehive towers, red-stone arches & redoubt',
    description:
      'Earth-country architectural compound combining carved sandstone beehive towers, fortified terraces, and heavy canyon main gates.',
    layoutId: 'iwaFortressValley',
    accentHex: '#9d6247',
    highlights: ['Tsuchikage Citadel Complex', 'Stepped Beehive Towers', 'Canyon Gate Defense'],
  },
  {
    id: 'bp-wilds-crossroads',
    kind: 'schematic',
    name: 'Five-Nation Crossroads & Torii Shrine',
    village: 'shinobiWilds',
    villageLabel: VILLAGE_LABEL_BY_ID.shinobiWilds,
    subtitle: 'Neutral overland camp, teleport torii shrine & viaduct bridge',
    description:
      'Multi-nation frontier outpost with Hidden Torii Teleport Shrine, Frontier Toll Gate, canyon viaduct bridge, and supply waystation.',
    layoutId: 'wildsFiveNationsHub',
    accentHex: '#3c9178',
    highlights: ['Torii Teleport Shrine', 'Frontier Toll Gatehouse', 'Overland Waystation'],
  },
  {
    id: 'bp-arsenal-ame-interiors',
    kind: 'schematic',
    name: 'Hidden Rain Enterable Interiors Pack',
    village: 'shinobiArsenal',
    villageLabel: VILLAGE_LABEL_BY_ID.shinobiArsenal,
    subtitle: 'Pain Citadel office, Rain Academy, dojo, barracks & bathhouse',
    description:
      'Complete cutaway interior architecture pack for Pain’s Leader Office, Rain-Tactics Academy, Rain-Combat Dojo, Pipe-Tower Quarters, and Steam Bathhouse.',
    layoutId: 'arsenalHiddenRainInteriorsShowcase',
    accentHex: '#7d6b91',
    highlights: ['Pain & Konan Leader Sanctum', 'Enterable Academy & Dojo Rooms', 'Connected Pipe-Trench Paths'],
  },
];

export const BUILT_IN_TEMPLATES: BuiltInTemplateEntry[] = [
  ...BUILT_IN_OPEN_WORLD_TEMPLATES,
  ...BUILT_IN_SCHEMATIC_TEMPLATES,
];

export function getBuiltInTemplateById(templateId: string): BuiltInTemplateEntry | undefined {
  return BUILT_IN_TEMPLATES.find((t) => t.id === templateId);
}

/**
 * Generates a full playable OpenWorldProject (sculpted terrain + grounded multi-district assets +
 * district markers + calibrated CSM shadow settings) from any BuiltInWorldTemplate.
 */
export function buildOpenWorldFromTemplate(templateId: string): OpenWorldProject {
  const tpl =
    BUILT_IN_OPEN_WORLD_TEMPLATES.find((t) => t.id === templateId) ??
    BUILT_IN_OPEN_WORLD_TEMPLATES[0];

  const terrain: OpenWorldTerrain = createTerrainFromTemplate(
    tpl.terrainTemplate,
    tpl.sizeM,
    DEFAULT_TERRAIN_RES,
  );
  terrain.waterLevel = tpl.waterLevel;

  for (const edit of tpl.terrainEdits) {
    applyTerrainBrush(terrain, {
      tool: edit.tool,
      x: edit.x,
      z: edit.z,
      radiusM: edit.radiusM,
      strength: edit.strength,
      targetHeight: edit.targetHeight,
    });
  }

  const assets: WorldPlacedAsset[] = [];
  tpl.stamps.forEach((stamp, idx) => {
    const expanded = expandLayoutStamp({
      layoutId: stamp.layoutId,
      originX: stamp.originX,
      originZ: stamp.originZ,
      rotDeg: stamp.rotDeg,
      terrain,
      districtId: stamp.districtId,
      uidPrefix: `${tpl.id}-s${idx}`,
    });
    assets.push(...expanded);
  });

  tpl.scatterRings.forEach((ring, idx) => {
    const scattered = generateScatterPlacements({
      pieceId: ring.pieceId,
      centerX: ring.centerX,
      centerZ: ring.centerZ,
      radiusM: ring.radiusM,
      count: ring.count,
      minSpacingM: ring.minSpacingM,
      terrain,
      existingAssets: assets,
      districtId: ring.districtId,
      seed: ring.seed,
      uidPrefix: `${tpl.id}-g${idx}`,
    });
    assets.push(...scattered);
  });

  const grounded = regroundWorldAssetsToTerrain(assets, terrain);

  return {
    schemaVersion: OPEN_WORLD_SCHEMA_VERSION,
    name: tpl.name,
    chunkSizeM: DEFAULT_CHUNK_SIZE_M,
    terrain,
    assets: grounded,
    districts: tpl.districts.map((d) => ({ ...d })),
    shadowConfig: {
      ...tpl.shadowConfig,
      cascadeSplits4: [...tpl.shadowConfig.cascadeSplits4],
    },
  };
}

/**
 * Generates an OpenWorldBlueprintSchematic JSON object from any BuiltInSchematicTemplate.
 */
export function buildSchematicFromTemplate(templateId: string): OpenWorldBlueprintSchematic {
  const tpl =
    BUILT_IN_SCHEMATIC_TEMPLATES.find((t) => t.id === templateId) ??
    BUILT_IN_SCHEMATIC_TEMPLATES[0];
  const layout = STARTER_LAYOUTS[tpl.layoutId];
  return exportVillagePiecesToBlueprint(layout.pieces, {
    name: tpl.name,
    description: tpl.description,
    centerToBounds: true,
  });
}

export interface TemplateSummaryStats {
  assetCount: number;
  uniquePieceCount: number;
  footprintLabel: string;
  tierCounts: Record<ShadowTier, number>;
}

const _statsCache = new Map<string, TemplateSummaryStats>();
const _footprintCache = new Map<string, TemplateFootprintItem[]>();

function computeRawPreviewBoxes(template: BuiltInTemplateEntry): Array<{
  x: number;
  z: number;
  w: number;
  d: number;
  rotDeg: number;
  tier: ShadowTier;
}> {
  if (template.kind === 'schematic') {
    const layout = STARTER_LAYOUTS[template.layoutId];
    return layout.pieces.map((p) => {
      const spec = NARUTO_PIECE_MAP[p.pieceId];
      return {
        x: p.gx * GRID_UNIT,
        z: p.gz * GRID_UNIT,
        w: Math.max(3, (spec?.gridW ?? 1) * GRID_UNIT),
        d: Math.max(3, (spec?.gridD ?? 1) * GRID_UNIT),
        rotDeg: p.rot * 90,
        tier: classifyPieceShadowTier(p.pieceId),
      };
    });
  }

  const boxes: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    rotDeg: number;
    tier: ShadowTier;
  }> = [];

  for (const stamp of template.stamps) {
    const layout = STARTER_LAYOUTS[stamp.layoutId];
    if (!layout) continue;
    const rad = (stamp.rotDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (const p of layout.pieces) {
      const spec = NARUTO_PIECE_MAP[p.pieceId];
      const lx = p.gx * GRID_UNIT;
      const lz = p.gz * GRID_UNIT;
      const rx = lx * cos + lz * sin;
      const rz = -lx * sin + lz * cos;
      boxes.push({
        x: stamp.originX + rx,
        z: stamp.originZ + rz,
        w: Math.max(4, (spec?.gridW ?? 1) * GRID_UNIT),
        d: Math.max(4, (spec?.gridD ?? 1) * GRID_UNIT),
        rotDeg: (p.rot * 90 + stamp.rotDeg) % 360,
        tier: classifyPieceShadowTier(p.pieceId),
      });
    }
  }

  for (const ring of template.scatterRings) {
    const count = Math.min(ring.count, 10);
    for (let i = 0; i < count; i++) {
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + ring.seed * 0.13;
      const r = ring.radiusM * (0.45 + 0.4 * ((i % 3) / 2));
      boxes.push({
        x: ring.centerX + Math.cos(ang) * r,
        z: ring.centerZ + Math.sin(ang) * r,
        w: 6,
        d: 6,
        rotDeg: 0,
        tier: 'prop',
      });
    }
  }

  return boxes;
}

export function getTemplateSummaryStats(template: BuiltInTemplateEntry): TemplateSummaryStats {
  const cached = _statsCache.get(template.id);
  if (cached) return cached;

  const tierCounts: Record<ShadowTier, number> = { landmark: 0, building: 0, prop: 0 };
  const uniquePieces = new Set<NarutoPieceId>();
  let assetCount = 0;
  let footprintLabel = '';

  if (template.kind === 'schematic') {
    const bp = buildSchematicFromTemplate(template.id);
    assetCount = bp.summary.assetCount;
    for (const it of bp.items) {
      uniquePieces.add(it.pieceId);
      tierCounts[classifyPieceShadowTier(it.pieceId)]++;
    }
    footprintLabel = `${Math.max(12, Math.round(bp.bounds.widthM + GRID_UNIT))}×${Math.max(12, Math.round(bp.bounds.depthM + GRID_UNIT))}m`;
  } else {
    for (const stamp of template.stamps) {
      const layout = STARTER_LAYOUTS[stamp.layoutId];
      if (!layout) continue;
      for (const p of layout.pieces) {
        assetCount++;
        uniquePieces.add(p.pieceId);
        tierCounts[classifyPieceShadowTier(p.pieceId)]++;
      }
    }
    for (const ring of template.scatterRings) {
      // Scatter rings guarantee dense groves; include approximate count cleanly
      assetCount += ring.count;
      uniquePieces.add(ring.pieceId);
      tierCounts.prop += ring.count;
    }
    footprintLabel = `${template.sizeM}×${template.sizeM}m`;
  }

  const res: TemplateSummaryStats = {
    assetCount,
    uniquePieceCount: uniquePieces.size,
    footprintLabel,
    tierCounts,
  };
  _statsCache.set(template.id, res);
  return res;
}

/**
 * Returns normalized architectural footprint items in [-0.44, +0.44] SVG plan coordinates
 * for crisp schematic preview thumbnails & modal inspector maps.
 */
export function computeTemplatePreviewItems(
  template: BuiltInTemplateEntry,
): TemplateFootprintItem[] {
  const cached = _footprintCache.get(template.id);
  if (cached) return cached;

  const raw = computeRawPreviewBoxes(template);
  if (raw.length === 0) return [];

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const b of raw) {
    minX = Math.min(minX, b.x - b.w * 0.5);
    maxX = Math.max(maxX, b.x + b.w * 0.5);
    minZ = Math.min(minZ, b.z - b.d * 0.5);
    maxZ = Math.max(maxZ, b.z + b.d * 0.5);
  }

  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const span =
    template.kind === 'openWorld'
      ? Math.max(template.sizeM * 0.85, maxX - minX, maxZ - minZ)
      : Math.max(24, maxX - minX, maxZ - minZ);

  const items: TemplateFootprintItem[] = raw.map((b) => ({
    nx: Number((((b.x - cx) / span) * 0.86).toFixed(4)),
    nz: Number((((b.z - cz) / span) * 0.86).toFixed(4)),
    nw: Number(Math.max(0.032, (b.w / span) * 0.86).toFixed(4)),
    nd: Number(Math.max(0.032, (b.d / span) * 0.86).toFixed(4)),
    tier: b.tier,
    rotDeg: b.rotDeg,
  }));

  _footprintCache.set(template.id, items);
  return items;
}

export function filterBuiltInTemplates(
  templates: BuiltInTemplateEntry[],
  filters: {
    category: TemplateCategory;
    village: 'all' | VillageId;
    query: string;
  },
): BuiltInTemplateEntry[] {
  const q = filters.query.trim().toLowerCase();
  return templates.filter((t) => {
    if (filters.category !== 'all' && t.kind !== filters.category) return false;
    if (filters.village !== 'all' && t.village !== filters.village) return false;
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.subtitle.toLowerCase().includes(q) ||
      t.villageLabel.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });
}
