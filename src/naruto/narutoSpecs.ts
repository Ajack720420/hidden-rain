export type VillageId = 'hiddenCloud' | 'hiddenLeaf' | 'hiddenSand' | 'hiddenMist';

export type StudioMode = 'diorama' | 'inspector' | 'builder';

export type InkStyleId = 'colorSpread' | 'mangaInk' | 'moonlitInk';

export type PieceCategory = 'landmarks' | 'structures' | 'terrain';

export type CameraPresetId = 'hero' | 'panorama' | 'raikage' | 'canyon' | 'topDown';

export const GRID_UNIT = 4; // 4m x 4m modular architectural snap grid
export const GRID_COLS = 16; // 64m total width
export const GRID_ROWS = 16; // 64m total depth

export type NarutoPieceId =
  // === HIDDEN CLOUD (KUMOGAKURE) — 24 FULL MODULAR PIECES ===
  // Landmarks & Towers (8)
  | 'kumoRaikageTower'
  | 'kumoRaikageOfficeExterior'
  | 'kumoRaikageOfficeInterior'
  | 'kumoCliffRingPlatform'
  | 'kumoCantileverRingHall'
  | 'kumoBlueDrumTower'
  | 'kumoAlliedBarracks'
  | 'kumoLightningGate'
  // Modular Structures, Bridges & Walls (8)
  | 'kumoOchrePanelWall'
  | 'kumoOchreWallCorner'
  | 'kumoBoardwalkDeck'
  | 'kumoSuspensionBridge'
  | 'kumoCanyonStairway'
  | 'kumoCableRelayMast'
  | 'kumoCanyonRoad'
  | 'kumoCliffLookoutTower'
  // Camp, Mountain Terrain & Cloud Props (8)
  | 'kumoSupplyTent'
  | 'kumoCrateStack'
  | 'kumoKarstPeakTall'
  | 'kumoKarstTwinCrags'
  | 'kumoCloudBankCluster'
  | 'kumoLightningRodPylon'
  | 'kumoTrainingArenaRing'
  | 'kumoAlpinePineGrove'
  // === HIDDEN LEAF (KONOHAGAKURE) — 6 STARTER FOUNDATION PIECES ===
  | 'leafHokageMansion'
  | 'leafHokageMonument'
  | 'leafMainGate'
  | 'leafRamenShop'
  | 'leafTownHouse'
  | 'leafForestGrove'
  // === HIDDEN SAND (SUNAGAKURE) — 6 STARTER FOUNDATION PIECES ===
  | 'sunaKazekageDome'
  | 'sunaAdobeCluster'
  | 'sunaCanyonGate'
  | 'sunaSandstoneSpire'
  | 'sunaWindmillTower'
  | 'sunaOasisPalm'
  // === HIDDEN MIST (KIRIGAKURE) — 6 STARTER FOUNDATION PIECES ===
  | 'mistMizukageTower'
  | 'mistCylinderHouse'
  | 'mistHarborBridge'
  | 'mistSeaStackCrag'
  | 'mistWatchLantern'
  | 'mistPineOutcrop';

export interface NarutoPieceSpec {
  id: NarutoPieceId;
  village: VillageId;
  title: string;
  jpLabel: string;
  fileName: string;
  category: PieceCategory;
  gridW: number;
  gridD: number;
  heightM: number;
  description: string;
  hasArticulation?: boolean;
}

export interface PlacedPiece {
  uid: string;
  pieceId: NarutoPieceId;
  gx: number;
  gz: number;
  rot: 0 | 1 | 2 | 3;
}

export type StarterLayoutId =
  | 'kumoVillagePanorama'
  | 'kumoRaikageSummit'
  | 'kumoCanyonStagingCamp'
  | 'kumoOfficeShowcase'
  | 'leafVillageStarter'
  | 'sunaVillageStarter'
  | 'mistVillageStarter';

export interface StarterLayoutSpec {
  id: StarterLayoutId;
  village: VillageId;
  label: string;
  description: string;
  pieces: PlacedPiece[];
}

export interface VillageMeta {
  id: VillageId;
  name: string;
  shortName: string;
  jpName: string;
  kanji: string;
  accentHex: string;
  accentHoverHex: string;
  statusTag: 'Full Kit' | 'Starter Kit';
  defaultLayoutId: StarterLayoutId;
  defaultInspectorPiece: NarutoPieceId;
  defaultBuilderPiece: NarutoPieceId;
  subtitle: string;
}

export const VILLAGE_LIST: VillageMeta[] = [
  {
    id: 'hiddenCloud',
    name: 'Hidden Cloud',
    shortName: 'Cloud',
    jpName: 'Kumogakure',
    kanji: '雷',
    accentHex: '#2563a6',
    accentHoverHex: '#1d4f87',
    statusTag: 'Full Kit',
    defaultLayoutId: 'kumoVillagePanorama',
    defaultInspectorPiece: 'kumoRaikageTower',
    defaultBuilderPiece: 'kumoCliffRingPlatform',
    subtitle: 'Kumogakure mountain spires, Raikage Tower, cliff ring terraces & canyon camp',
  },
  {
    id: 'hiddenLeaf',
    name: 'Hidden Leaf',
    shortName: 'Leaf',
    jpName: 'Konohagakure',
    kanji: '火',
    accentHex: '#2f7a44',
    accentHoverHex: '#246235',
    statusTag: 'Starter Kit',
    defaultLayoutId: 'leafVillageStarter',
    defaultInspectorPiece: 'leafHokageMansion',
    defaultBuilderPiece: 'leafTownHouse',
    subtitle: 'Konohagakure starter foundation — Hokage Mansion, Monument cliff & main gate',
  },
  {
    id: 'hiddenSand',
    name: 'Hidden Sand',
    shortName: 'Sand',
    jpName: 'Sunagakure',
    kanji: '風',
    accentHex: '#b8742a',
    accentHoverHex: '#975e1f',
    statusTag: 'Starter Kit',
    defaultLayoutId: 'sunaVillageStarter',
    defaultInspectorPiece: 'sunaKazekageDome',
    defaultBuilderPiece: 'sunaAdobeCluster',
    subtitle: 'Sunagakure starter foundation — Kazekage Dome, desert clay dwellings & canyon gate',
  },
  {
    id: 'hiddenMist',
    name: 'Hidden Mist',
    shortName: 'Mist',
    jpName: 'Kirigakure',
    kanji: '水',
    accentHex: '#2b6e78',
    accentHoverHex: '#215760',
    statusTag: 'Starter Kit',
    defaultLayoutId: 'mistVillageStarter',
    defaultInspectorPiece: 'mistMizukageTower',
    defaultBuilderPiece: 'mistCylinderHouse',
    subtitle: 'Kirigakure starter foundation — Mizukage spire, cylindrical homes & sea stacks',
  },
];

export const VILLAGE_MAP: Record<VillageId, VillageMeta> = Object.fromEntries(
  VILLAGE_LIST.map((v) => [v.id, v]),
) as Record<VillageId, VillageMeta>;

export const NARUTO_KIT_PIECES: NarutoPieceSpec[] = [
  // ================= HIDDEN CLOUD (24 MODULAR PIECES) =================
  {
    id: 'kumoRaikageTower',
    village: 'hiddenCloud',
    title: "Raikage's Grand Spire",
    jpLabel: '雷影塔',
    fileName: 'Kumo_01_Raikage_Grand_Spire',
    category: 'landmarks',
    gridW: 4,
    gridD: 4,
    heightM: 28,
    description:
      'Iconic steel-blue ribbed inverted-teardrop tower wrapped around a forested mountain peak with gold window rings, 「雷」 balcony crest, and summit golden cupola.',
    hasArticulation: true,
  },
  {
    id: 'kumoRaikageOfficeExterior',
    village: 'hiddenCloud',
    title: "Raikage's 「雷」 Gallery",
    jpLabel: '雷影執務室・外観',
    fileName: 'Kumo_02_Raikage_Gallery_Exterior',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 12,
    description:
      'Curved panoramic glass observation deck with golden parapet mullions, cobalt-blue 「雷」 kanji crest plaque, steel-blue under-hull, tie-rods, and flanking white banners.',
    hasArticulation: true,
  },
  {
    id: 'kumoRaikageOfficeInterior',
    village: 'hiddenCloud',
    title: "Raikage's Office Interior",
    jpLabel: '雷影執務室・内装',
    fileName: 'Kumo_03_Raikage_Office_Interior',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 6,
    description:
      '1:1 cutaway curved office interior with cerulean circular carpet, warm cream perimeter walkway, panoramic grid windows, red executive sofa, concrete table, barbell rack & punching bag.',
    hasArticulation: true,
  },
  {
    id: 'kumoCliffRingPlatform',
    village: 'hiddenCloud',
    title: 'Cliffside Ring Terrace',
    jpLabel: '断崖円形足場',
    fileName: 'Kumo_04_Cliff_Ring_Platform',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 13,
    description:
      'Olive-sage flared circular mountain platform pierced by a rocky crag spire, topped with a tan boardwalk plaza, safety rail, and gridded window rings.',
  },
  {
    id: 'kumoCantileverRingHall',
    village: 'hiddenCloud',
    title: 'Cantilevered Glass Hall',
    jpLabel: '懸崖展望棟',
    fileName: 'Kumo_05_Cantilever_Ring_Hall',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 11,
    description:
      'Circular cliff-mounted civic pavilion jutting from ochre mountain rock with a wide saucer roof and 360-degree gridded teal glass wrap.',
  },
  {
    id: 'kumoBlueDrumTower',
    village: 'hiddenCloud',
    title: 'Blue Ribbed Drum Tower',
    jpLabel: '青銅円筒楼',
    fileName: 'Kumo_06_Blue_Ribbed_Drum_Tower',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 15,
    description:
      'Multi-tier vertically fluted cerulean metallic tower alternating with glowing golden-framed grid window bands and upper lookout terrace.',
  },
  {
    id: 'kumoAlliedBarracks',
    village: 'hiddenCloud',
    title: 'Canyon Shinobi Barracks',
    jpLabel: '雲隠れ兵舎',
    fileName: 'Kumo_07_Canyon_Shinobi_Barracks',
    category: 'landmarks',
    gridW: 3,
    gridD: 2,
    heightM: 6.5,
    description:
      'Long staging-yard hall with corrugated steel-blue pitched roof, ochre-yellow plaster panels, dark slate-blue steel I-beam framing, and sliding timber doors.',
    hasArticulation: true,
  },
  {
    id: 'kumoLightningGate',
    village: 'hiddenCloud',
    title: 'Kumogakure Village Gate',
    jpLabel: '雲隠れ大門',
    fileName: 'Kumo_08_Village_Gate',
    category: 'landmarks',
    gridW: 3,
    gridD: 1,
    heightM: 9.5,
    description:
      'Fortified mountain-pass gateway with battered stone bastions, golden 「雷」 emblem architrave, lookout bridge, and animated sliding steel-blue blast doors.',
    hasArticulation: true,
  },
  // Structures, Bridges & Walls (8)
  {
    id: 'kumoOchrePanelWall',
    village: 'hiddenCloud',
    title: 'Ochre & Steel Wall (4m)',
    jpLabel: '黄土鉄骨壁',
    fileName: 'Kumo_09_Ochre_Steel_Wall',
    category: 'structures',
    gridW: 1,
    gridD: 1,
    heightM: 4.4,
    description:
      'Flush 4m snap-grid modular Kumogakure corridor wall with golden-ochre plaster bays framed in dark slate-blue vertical and horizontal steel mullions.',
  },
  {
    id: 'kumoOchreWallCorner',
    village: 'hiddenCloud',
    title: 'Ochre & Steel Corner',
    jpLabel: '黄土鉄骨角壁',
    fileName: 'Kumo_10_Ochre_Wall_Corner',
    category: 'structures',
    gridW: 1,
    gridD: 1,
    heightM: 4.4,
    description:
      'Seamless 90-degree mitered L-corner matching the 4m Ochre & Steel Wall with heavy corner I-column and overhanging steel rain cap.',
  },
  {
    id: 'kumoBoardwalkDeck',
    village: 'hiddenCloud',
    title: 'Rim Boardwalk Terrace',
    jpLabel: '高所展望床',
    fileName: 'Kumo_11_Boardwalk_Deck',
    category: 'structures',
    gridW: 2,
    gridD: 2,
    heightM: 4.8,
    description:
      'Elevated circular-edge timber boardwalk plaza perched on olive-sage ribbed struts with dark tubular metal perimeter railings.',
  },
  {
    id: 'kumoSuspensionBridge',
    village: 'hiddenCloud',
    title: 'Peak Suspension Bridge',
    jpLabel: '吊り橋',
    fileName: 'Kumo_12_Suspension_Bridge',
    category: 'structures',
    gridW: 3,
    gridD: 1,
    heightM: 7.5,
    description:
      'High-altitude alpine suspension span with steel H-pylons, sweeping catenary cables, vertical suspender rods, and planked mountain walkway.',
  },
  {
    id: 'kumoCanyonStairway',
    village: 'hiddenCloud',
    title: 'Cliff Stone Stairway',
    jpLabel: '断崖石段',
    fileName: 'Kumo_13_Canyon_Stairway',
    category: 'structures',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    description:
      'Carved mountain switchback stone stairs bordered by ochre crag walls and dark steel alpine guide rails.',
  },
  {
    id: 'kumoCableRelayMast',
    village: 'hiddenCloud',
    title: 'Peak Cable Relay Mast',
    jpLabel: '架空索道鉄塔',
    fileName: 'Kumo_14_Cable_Relay_Mast',
    category: 'structures',
    gridW: 1,
    gridD: 1,
    heightM: 12.5,
    description:
      'Steel lattice communications and aerial-cable relay mast bolted onto a rocky crag with cross-arms, ceramic insulators, and tension stays.',
  },
  {
    id: 'kumoCanyonRoad',
    village: 'hiddenCloud',
    title: 'Canyon Plaza Path (4m)',
    jpLabel: '渓谷広場道',
    fileName: 'Kumo_15_Canyon_Road_Tile',
    category: 'structures',
    gridW: 1,
    gridD: 1,
    heightM: 0.4,
    description:
      'Modular 4m compacted ochre-sand canyon staging ground tile with stone border curbs and recessed drainage grates.',
  },
  {
    id: 'kumoCliffLookoutTower',
    village: 'hiddenCloud',
    title: 'Cliffside Lookout Hut',
    jpLabel: '絶壁見張り台',
    fileName: 'Kumo_16_Cliff_Lookout_Tower',
    category: 'structures',
    gridW: 1,
    gridD: 1,
    heightM: 11.5,
    description:
      'Timber-stilt alpine watchtower with blue hipped roof clinging dramatically to the flank of a steep tan-ochre karst peak.',
  },
  // Camp, Terrain & Cloud Props (8)
  {
    id: 'kumoSupplyTent',
    village: 'hiddenCloud',
    title: 'Allied Supply Tent',
    jpLabel: '連合軍天幕',
    fileName: 'Kumo_17_Allied_Supply_Tent',
    category: 'terrain',
    gridW: 2,
    gridD: 1,
    heightM: 3.8,
    description:
      'Olive-drab pitched canvas expedition tent with timber ridge poles, staked guy ropes, rolled entry flap, and staging crates.',
  },
  {
    id: 'kumoCrateStack',
    village: 'hiddenCloud',
    title: 'Logistics Crate Depot',
    jpLabel: '補給木箱',
    fileName: 'Kumo_18_Crate_Depot',
    category: 'terrain',
    gridW: 1,
    gridD: 1,
    heightM: 2.2,
    description:
      'Stacked cross-braced wooden shinobi supply crates, banded weapon chests, canvas tarp bundles, and kunai storage racks.',
  },
  {
    id: 'kumoKarstPeakTall',
    village: 'hiddenCloud',
    title: 'Tall Karst Spire Peak',
    jpLabel: '雲隠れ岩峰',
    fileName: 'Kumo_19_Karst_Peak_Tall',
    category: 'terrain',
    gridW: 3,
    gridD: 3,
    heightM: 24,
    description:
      'Towering tan-ochre and warm-slate jagged alpine spire peak with stratified rock faces, clinging moss patches, and drifting mid-slope cloud wisp collar.',
  },
  {
    id: 'kumoKarstTwinCrags',
    village: 'hiddenCloud',
    title: 'Twin Canyon Crags',
    jpLabel: '双子岩柱',
    fileName: 'Kumo_20_Karst_Twin_Crags',
    category: 'terrain',
    gridW: 2,
    gridD: 2,
    heightM: 15,
    description:
      'Asymmetric pair of weathered mountain rock crags with cliff bushes and rocky talus base for framing canyon passes and ring platforms.',
  },
  {
    id: 'kumoCloudBankCluster',
    village: 'hiddenCloud',
    title: 'Cumulus Cloud Bank',
    jpLabel: '雲海クラウド',
    fileName: 'Kumo_21_Cloud_Bank_Cluster',
    category: 'terrain',
    gridW: 3,
    gridD: 2,
    heightM: 5.5,
    description:
      'Sculpted multi-puff stylized anime cloud bank hovering between mountain peaks to layer atmospheric depth across the valley.',
  },
  {
    id: 'kumoLightningRodPylon',
    village: 'hiddenCloud',
    title: 'Lightning Arrester Spire',
    jpLabel: '避雷針塔',
    fileName: 'Kumo_22_Lightning_Rod_Pylon',
    category: 'terrain',
    gridW: 1,
    gridD: 1,
    heightM: 10.5,
    description:
      'Golden copper-ringed chakra lightning conductor tower mounted on a stone octagon plinth with glowing blue insulator discs.',
  },
  {
    id: 'kumoTrainingArenaRing',
    village: 'hiddenCloud',
    title: 'Raikage Iron Gym Deck',
    jpLabel: '修練道場台',
    fileName: 'Kumo_23_Iron_Gym_Deck',
    category: 'terrain',
    gridW: 2,
    gridD: 2,
    heightM: 3.6,
    description:
      'Open-air mountain sparring terrace equipped with sage exercise mat, heavy iron barbell bench, plate racks, and lightning-scarred training stone.',
  },
  {
    id: 'kumoAlpinePineGrove',
    village: 'hiddenCloud',
    title: 'Alpine Pine & Crag Grove',
    jpLabel: '高山松林',
    fileName: 'Kumo_24_Alpine_Pine_Grove',
    category: 'terrain',
    gridW: 1,
    gridD: 1,
    heightM: 6.5,
    description:
      'Cluster of deep emerald highland pines rooted in mossy tan cliff boulders for dressing mountain rims and Raikage Tower terraces.',
  },

  // ================= HIDDEN LEAF (6 STARTER PIECES) =================
  {
    id: 'leafHokageMansion',
    village: 'hiddenLeaf',
    title: 'Hokage Residence Dome',
    jpLabel: '火影邸',
    fileName: 'Konoha_01_Hokage_Mansion',
    category: 'landmarks',
    gridW: 4,
    gridD: 4,
    heightM: 16,
    description:
      'Crimson-domed circular Hokage administrative complex with wraparound balconies, white 「火」 emblem banner, and tiered annex wings.',
  },
  {
    id: 'leafHokageMonument',
    village: 'hiddenLeaf',
    title: 'Hokage Cliff Overlook',
    jpLabel: '火影岩',
    fileName: 'Konoha_02_Hokage_Monument_Cliff',
    category: 'landmarks',
    gridW: 4,
    gridD: 2,
    heightM: 20,
    description:
      'Towering ochre-granite cliff escarpment sculpted with stylized Hokage stone relief alcoves and crowned by dense Konoha forest.',
  },
  {
    id: 'leafMainGate',
    village: 'hiddenLeaf',
    title: 'Konoha Main Gate',
    jpLabel: '木ノ葉正門',
    fileName: 'Konoha_03_Main_Gate',
    category: 'landmarks',
    gridW: 3,
    gridD: 1,
    heightM: 10,
    description:
      'Iconic twin emerald-green timber gates framed by guard posts, crimson 「あ・うん」 lanterns, and heavy sloped tile roofs.',
    hasArticulation: true,
  },
  {
    id: 'leafRamenShop',
    village: 'hiddenLeaf',
    title: 'Ichiraku Ramen Stand',
    jpLabel: '一楽ラーメン',
    fileName: 'Konoha_04_Ichiraku_Ramen',
    category: 'structures',
    gridW: 2,
    gridD: 1,
    heightM: 4.5,
    description:
      'Cozy timber noodle stall with white noren doorway curtains, warm paper lanterns, wooden counter stools, and tiled awning.',
  },
  {
    id: 'leafTownHouse',
    village: 'hiddenLeaf',
    title: 'Konoha Rooftop Residence',
    jpLabel: '木ノ葉民家',
    fileName: 'Konoha_05_Town_House',
    category: 'structures',
    gridW: 2,
    gridD: 2,
    heightM: 8.5,
    description:
      'Two-story stucco-and-timber Konoha shinobi townhouse with rooftop water tank, balcony laundry rail, and pitched tile gable.',
  },
  {
    id: 'leafForestGrove',
    village: 'hiddenLeaf',
    title: 'Forest of Death Cedars',
    jpLabel: '木ノ葉巨木',
    fileName: 'Konoha_06_Forest_Grove',
    category: 'terrain',
    gridW: 2,
    gridD: 2,
    heightM: 11,
    description:
      'Giant Konoha cedar trees with tiered emerald canopies and mossy forest-floor boulders.',
  },

  // ================= HIDDEN SAND (6 STARTER PIECES) =================
  {
    id: 'sunaKazekageDome',
    village: 'hiddenSand',
    title: 'Kazekage Residence Sphere',
    jpLabel: '風影邸',
    fileName: 'Suna_01_Kazekage_Dome',
    category: 'landmarks',
    gridW: 4,
    gridD: 4,
    heightM: 17,
    description:
      'Monumental spherical desert-clay Kazekage fortress with arched wind-slit windows, sandstone buttresses, and 「風」 rooftop pennant.',
  },
  {
    id: 'sunaAdobeCluster',
    village: 'hiddenSand',
    title: 'Suna Clay Dwellings',
    jpLabel: '砂隠れ土壁家',
    fileName: 'Suna_02_Adobe_Cluster',
    category: 'structures',
    gridW: 2,
    gridD: 2,
    heightM: 8,
    description:
      'Clustered spherical and vaulted desert mud-brick residences linked by shaded archways and wind-catcher vents.',
  },
  {
    id: 'sunaCanyonGate',
    village: 'hiddenSand',
    title: 'Suna Ravine Gate',
    jpLabel: '砂隠れ渓谷門',
    fileName: 'Suna_03_Canyon_Gate',
    category: 'landmarks',
    gridW: 3,
    gridD: 1,
    heightM: 12,
    description:
      'Narrow defensive gateway wedged between towering sculpted red-ochre sandstone cliff walls with sliding timber-iron doors.',
    hasArticulation: true,
  },
  {
    id: 'sunaSandstoneSpire',
    village: 'hiddenSand',
    title: 'Wind-Carved Mesa Spire',
    jpLabel: '砂岩奇岩',
    fileName: 'Suna_04_Sandstone_Spire',
    category: 'terrain',
    gridW: 2,
    gridD: 2,
    heightM: 18,
    description:
      'Layered terracotta and warm sandstone mesa pinnacle shaped by relentless desert gales.',
  },
  {
    id: 'sunaWindmillTower',
    village: 'hiddenSand',
    title: 'Desert Wind Turbine Tower',
    jpLabel: '風力発電塔',
    fileName: 'Suna_05_Windmill_Tower',
    category: 'structures',
    gridW: 2,
    gridD: 2,
    heightM: 14,
    description:
      'Tall clay-and-steel desert wind-catcher tower with rotating canvas-ribbed turbine sails.',
    hasArticulation: true,
  },
  {
    id: 'sunaOasisPalm',
    village: 'hiddenSand',
    title: 'Oasis Palm & Supply Stall',
    jpLabel: 'オアシス椰子',
    fileName: 'Suna_06_Oasis_Palm',
    category: 'terrain',
    gridW: 1,
    gridD: 1,
    heightM: 7,
    description:
      'Curved desert date palms shading a sandstone well basin and woven desert merchant canopy.',
  },

  // ================= HIDDEN MIST (6 STARTER PIECES) =================
  {
    id: 'mistMizukageTower',
    village: 'hiddenMist',
    title: 'Mizukage Spire Complex',
    jpLabel: '水影塔',
    fileName: 'Kiri_01_Mizukage_Tower',
    category: 'landmarks',
    gridW: 4,
    gridD: 4,
    heightM: 20,
    description:
      'Steep-pitched dark slate cylindrical tower cluster bearing the 「水」 kanji crest and arched sea-mist bridges.',
  },
  {
    id: 'mistCylinderHouse',
    village: 'hiddenMist',
    title: 'Kiri Cylindrical House',
    jpLabel: '霧隠れ円筒家',
    fileName: 'Kiri_02_Cylinder_House',
    category: 'structures',
    gridW: 2,
    gridD: 2,
    heightM: 10,
    description:
      'Signature Kirigakure tall rounded plaster-and-timber dwelling topped with a steep conical moss-slate roof.',
  },
  {
    id: 'mistHarborBridge',
    village: 'hiddenMist',
    title: 'Great Mist Harbor Bridge',
    jpLabel: '霧の大橋',
    fileName: 'Kiri_03_Harbor_Bridge',
    category: 'structures',
    gridW: 3,
    gridD: 1,
    heightM: 6,
    description:
      'Arched stone-and-steel canal bridge with coastal rope bollards and hanging misty sea-lanterns.',
  },
  {
    id: 'mistSeaStackCrag',
    village: 'hiddenMist',
    title: 'Limestone Sea Stack',
    jpLabel: '海食岩柱',
    fileName: 'Kiri_04_Sea_Stack',
    category: 'terrain',
    gridW: 2,
    gridD: 2,
    heightM: 16,
    description:
      'Jagged coastal slate rock spire emerging from turquoise mist-shrouded waters.',
  },
  {
    id: 'mistWatchLantern',
    village: 'hiddenMist',
    title: 'Harbor Beacon Shrine',
    jpLabel: '霧灯籠',
    fileName: 'Kiri_05_Beacon_Shrine',
    category: 'structures',
    gridW: 1,
    gridD: 1,
    heightM: 6.5,
    description:
      'Weathered stone sea-lantern tower glowing softly through coastal fog with timber docking pier.',
  },
  {
    id: 'mistPineOutcrop',
    village: 'hiddenMist',
    title: 'Coastal Wind-Swept Pines',
    jpLabel: '海辺の松',
    fileName: 'Kiri_06_Coastal_Pines',
    category: 'terrain',
    gridW: 2,
    gridD: 2,
    heightM: 8.5,
    description:
      'Gnarled dark-needle coastal pines clinging to wet mossy slate rocks.',
  },
];

export const NARUTO_PIECE_MAP: Record<NarutoPieceId, NarutoPieceSpec> = Object.fromEntries(
  NARUTO_KIT_PIECES.map((p) => [p.id, p]),
) as Record<NarutoPieceId, NarutoPieceSpec>;

export function getPiecesForVillage(village: VillageId): NarutoPieceSpec[] {
  return NARUTO_KIT_PIECES.filter((p) => p.village === village);
}

export const STARTER_LAYOUTS: Record<StarterLayoutId, StarterLayoutSpec> = {
  // === HIDDEN CLOUD: FULL VILLAGE PANORAMA (Matches Village Overview + Staging Canyon) ===
  kumoVillagePanorama: {
    id: 'kumoVillagePanorama',
    village: 'hiddenCloud',
    label: 'Cloud Village Panorama',
    description:
      'Complete Kumogakure mountain silhouette: Raikage Grand Spire, tiered olive-sage cliff ring platforms, karst crags, suspension bridge, canyon staging camp & drifting clouds.',
    pieces: [
      // Central Hero: Raikage's Grand Spire (4x4 at gx=6, gz=4)
      { uid: 'k-raikage', pieceId: 'kumoRaikageTower', gx: 6, gz: 4, rot: 0 },
      // Flanking Karst Mountain Peaks & Ring Platforms
      { uid: 'k-peak-nw', pieceId: 'kumoKarstPeakTall', gx: 1, gz: 1, rot: 0 },
      { uid: 'k-peak-ne', pieceId: 'kumoKarstPeakTall', gx: 12, gz: 1, rot: 1 },
      { uid: 'k-ring-w', pieceId: 'kumoCliffRingPlatform', gx: 2, gz: 5, rot: 0 },
      { uid: 'k-ring-e', pieceId: 'kumoCliffRingPlatform', gx: 11, gz: 5, rot: 2 },
      { uid: 'k-ring-sw', pieceId: 'kumoCliffRingPlatform', gx: 1, gz: 10, rot: 1 },
      { uid: 'k-ring-se', pieceId: 'kumoCliffRingPlatform', gx: 12, gz: 10, rot: 3 },
      // Mid-ground Cantilever Hall & Blue Drum Tower
      { uid: 'k-drum-e', pieceId: 'kumoBlueDrumTower', gx: 10, gz: 2, rot: 0 },
      { uid: 'k-cant-w', pieceId: 'kumoCantileverRingHall', gx: 4, gz: 2, rot: 1 },
      // Suspension Bridge & Relay Masts linking peaks
      { uid: 'k-bridge', pieceId: 'kumoSuspensionBridge', gx: 6, gz: 9, rot: 0 },
      { uid: 'k-mast-w', pieceId: 'kumoCableRelayMast', gx: 5, gz: 5, rot: 0 },
      { uid: 'k-mast-e', pieceId: 'kumoCableRelayMast', gx: 10, gz: 5, rot: 2 },
      { uid: 'k-lookout', pieceId: 'kumoCliffLookoutTower', gx: 14, gz: 5, rot: 3 },
      // Foreground Canyon Staging Plaza (Barracks, Supply Tents, Village Gate, Iron Gym)
      { uid: 'k-gate', pieceId: 'kumoLightningGate', gx: 6, gz: 14, rot: 0 },
      { uid: 'k-barracks', pieceId: 'kumoAlliedBarracks', gx: 4, gz: 11, rot: 0 },
      { uid: 'k-gym', pieceId: 'kumoTrainingArenaRing', gx: 9, gz: 11, rot: 0 },
      { uid: 'k-tent-1', pieceId: 'kumoSupplyTent', gx: 7, gz: 12, rot: 0 },
      { uid: 'k-crates-1', pieceId: 'kumoCrateStack', gx: 5, gz: 13, rot: 0 },
      { uid: 'k-road-1', pieceId: 'kumoCanyonRoad', gx: 7, gz: 13, rot: 0 },
      { uid: 'k-road-2', pieceId: 'kumoCanyonRoad', gx: 8, gz: 13, rot: 0 },
      { uid: 'k-pylon', pieceId: 'kumoLightningRodPylon', gx: 11, gz: 9, rot: 0 },
      // Cloud Banks weaving through the peaks
      { uid: 'k-cloud-w', pieceId: 'kumoCloudBankCluster', gx: 2, gz: 8, rot: 0 },
      { uid: 'k-cloud-e', pieceId: 'kumoCloudBankCluster', gx: 11, gz: 8, rot: 2 },
      { uid: 'k-crag-back', pieceId: 'kumoKarstTwinCrags', gx: 7, gz: 1, rot: 0 },
    ],
  },

  // === HIDDEN CLOUD: RAIKAGE SUMMIT & GALLERY CLOSEUP ===
  kumoRaikageSummit: {
    id: 'kumoRaikageSummit',
    village: 'hiddenCloud',
    label: 'Raikage Summit Complex',
    description:
      'Focused summit layout pairing the Grand Spire, panoramic 「雷」 Gallery, Blue Drum Towers, cable relays, and alpine cloud banks.',
    pieces: [
      { uid: 'rs-tower', pieceId: 'kumoRaikageTower', gx: 6, gz: 5, rot: 0 },
      { uid: 'rs-gallery', pieceId: 'kumoRaikageOfficeExterior', gx: 6, gz: 10, rot: 0 },
      { uid: 'rs-drum-w', pieceId: 'kumoBlueDrumTower', gx: 3, gz: 6, rot: 0 },
      { uid: 'rs-drum-e', pieceId: 'kumoBlueDrumTower', gx: 11, gz: 6, rot: 2 },
      { uid: 'rs-deck-w', pieceId: 'kumoBoardwalkDeck', gx: 3, gz: 10, rot: 0 },
      { uid: 'rs-deck-e', pieceId: 'kumoBoardwalkDeck', gx: 11, gz: 10, rot: 0 },
      { uid: 'rs-mast-1', pieceId: 'kumoCableRelayMast', gx: 4, gz: 4, rot: 0 },
      { uid: 'rs-mast-2', pieceId: 'kumoCableRelayMast', gx: 11, gz: 4, rot: 1 },
      { uid: 'rs-pylon-1', pieceId: 'kumoLightningRodPylon', gx: 5, gz: 10, rot: 0 },
      { uid: 'rs-pylon-2', pieceId: 'kumoLightningRodPylon', gx: 10, gz: 10, rot: 0 },
      { uid: 'rs-cloud-1', pieceId: 'kumoCloudBankCluster', gx: 1, gz: 8, rot: 0 },
      { uid: 'rs-cloud-2', pieceId: 'kumoCloudBankCluster', gx: 12, gz: 8, rot: 1 },
      { uid: 'rs-pine-1', pieceId: 'kumoAlpinePineGrove', gx: 5, gz: 4, rot: 0 },
      { uid: 'rs-pine-2', pieceId: 'kumoAlpinePineGrove', gx: 10, gz: 4, rot: 2 },
    ],
  },

  // === HIDDEN CLOUD: CANYON STAGING CAMP (Matches Allied Shinobi Courtyard Reference) ===
  kumoCanyonStagingCamp: {
    id: 'kumoCanyonStagingCamp',
    village: 'hiddenCloud',
    label: 'Canyon Staging Camp',
    description:
      'Allied Shinobi staging courtyard nestled between steep karst cliffs with cantilevered ring halls, blue-roofed barracks, canvas tents, and ochre-steel walls.',
    pieces: [
      { uid: 'cs-crag-l', pieceId: 'kumoKarstPeakTall', gx: 1, gz: 3, rot: 0 },
      { uid: 'cs-crag-r', pieceId: 'kumoKarstPeakTall', gx: 12, gz: 3, rot: 2 },
      { uid: 'cs-cant-l', pieceId: 'kumoCantileverRingHall', gx: 3, gz: 5, rot: 1 },
      { uid: 'cs-cant-r', pieceId: 'kumoCantileverRingHall', gx: 11, gz: 5, rot: 3 },
      { uid: 'cs-ring-c', pieceId: 'kumoCliffRingPlatform', gx: 6, gz: 2, rot: 0 },
      { uid: 'cs-barracks-l', pieceId: 'kumoAlliedBarracks', gx: 3, gz: 8, rot: 0 },
      { uid: 'cs-barracks-r', pieceId: 'kumoAlliedBarracks', gx: 10, gz: 8, rot: 2 },
      { uid: 'cs-tent-1', pieceId: 'kumoSupplyTent', gx: 10, gz: 11, rot: 0 },
      { uid: 'cs-tent-2', pieceId: 'kumoSupplyTent', gx: 4, gz: 11, rot: 0 },
      { uid: 'cs-crates-1', pieceId: 'kumoCrateStack', gx: 9, gz: 11, rot: 0 },
      { uid: 'cs-crates-2', pieceId: 'kumoCrateStack', gx: 6, gz: 11, rot: 1 },
      { uid: 'cs-wall-1', pieceId: 'kumoOchrePanelWall', gx: 6, gz: 7, rot: 0 },
      { uid: 'cs-wall-2', pieceId: 'kumoOchrePanelWall', gx: 7, gz: 7, rot: 0 },
      { uid: 'cs-wall-3', pieceId: 'kumoOchrePanelWall', gx: 8, gz: 7, rot: 0 },
      { uid: 'cs-wall-c', pieceId: 'kumoOchreWallCorner', gx: 9, gz: 7, rot: 1 },
      { uid: 'cs-stairs', pieceId: 'kumoCanyonStairway', gx: 7, gz: 5, rot: 0 },
      { uid: 'cs-gate', pieceId: 'kumoLightningGate', gx: 6, gz: 13, rot: 0 },
      { uid: 'cs-road-1', pieceId: 'kumoCanyonRoad', gx: 7, gz: 10, rot: 0 },
      { uid: 'cs-road-2', pieceId: 'kumoCanyonRoad', gx: 7, gz: 11, rot: 0 },
      { uid: 'cs-road-3', pieceId: 'kumoCanyonRoad', gx: 7, gz: 12, rot: 0 },
      { uid: 'cs-road-4', pieceId: 'kumoCanyonRoad', gx: 8, gz: 10, rot: 0 },
      { uid: 'cs-road-5', pieceId: 'kumoCanyonRoad', gx: 8, gz: 11, rot: 0 },
      { uid: 'cs-road-6', pieceId: 'kumoCanyonRoad', gx: 8, gz: 12, rot: 0 },
    ],
  },

  // === HIDDEN CLOUD: RAIKAGE OFFICE INTERIOR & EXTERIOR SHOWCASE ===
  kumoOfficeShowcase: {
    id: 'kumoOfficeShowcase',
    village: 'hiddenCloud',
    label: "Raikage's Office & Gym",
    description:
      'Side-by-side cutaway of the Raikage Office Interior (cerulean carpet, red sofa, barbell rack, punching bag) paired with the 「雷」 Exterior Gallery and Iron Gym Deck.',
    pieces: [
      { uid: 'os-interior', pieceId: 'kumoRaikageOfficeInterior', gx: 4, gz: 6, rot: 0 },
      { uid: 'os-exterior', pieceId: 'kumoRaikageOfficeExterior', gx: 9, gz: 6, rot: 0 },
      { uid: 'os-gym', pieceId: 'kumoTrainingArenaRing', gx: 7, gz: 10, rot: 0 },
      { uid: 'os-wall-1', pieceId: 'kumoOchrePanelWall', gx: 4, gz: 10, rot: 0 },
      { uid: 'os-wall-2', pieceId: 'kumoOchrePanelWall', gx: 5, gz: 10, rot: 0 },
      { uid: 'os-corner', pieceId: 'kumoOchreWallCorner', gx: 6, gz: 10, rot: 1 },
      { uid: 'os-cloud', pieceId: 'kumoCloudBankCluster', gx: 11, gz: 10, rot: 0 },
    ],
  },

  // === HIDDEN LEAF STARTER ===
  leafVillageStarter: {
    id: 'leafVillageStarter',
    village: 'hiddenLeaf',
    label: 'Konoha Starter Plaza',
    description: 'Starter foundation showcasing the Hokage Residence, Monument cliff, Main Gate, Ichiraku Ramen, and Konoha forest.',
    pieces: [
      { uid: 'lf-cliff', pieceId: 'leafHokageMonument', gx: 6, gz: 2, rot: 0 },
      { uid: 'lf-mansion', pieceId: 'leafHokageMansion', gx: 6, gz: 5, rot: 0 },
      { uid: 'lf-house-w', pieceId: 'leafTownHouse', gx: 3, gz: 8, rot: 0 },
      { uid: 'lf-house-e', pieceId: 'leafTownHouse', gx: 11, gz: 8, rot: 2 },
      { uid: 'lf-ramen', pieceId: 'leafRamenShop', gx: 4, gz: 11, rot: 0 },
      { uid: 'lf-gate', pieceId: 'leafMainGate', gx: 6, gz: 13, rot: 0 },
      { uid: 'lf-forest-1', pieceId: 'leafForestGrove', gx: 2, gz: 4, rot: 0 },
      { uid: 'lf-forest-2', pieceId: 'leafForestGrove', gx: 12, gz: 4, rot: 1 },
    ],
  },

  // === HIDDEN SAND STARTER ===
  sunaVillageStarter: {
    id: 'sunaVillageStarter',
    village: 'hiddenSand',
    label: 'Suna Desert Basin',
    description: 'Starter foundation featuring the spherical Kazekage Dome, adobe dwellings, wind turbine tower, sandstone spires, and Ravine Gate.',
    pieces: [
      { uid: 'sn-dome', pieceId: 'sunaKazekageDome', gx: 6, gz: 5, rot: 0 },
      { uid: 'sn-spire-w', pieceId: 'sunaSandstoneSpire', gx: 2, gz: 3, rot: 0 },
      { uid: 'sn-spire-e', pieceId: 'sunaSandstoneSpire', gx: 12, gz: 3, rot: 1 },
      { uid: 'sn-adobe-w', pieceId: 'sunaAdobeCluster', gx: 3, gz: 9, rot: 0 },
      { uid: 'sn-adobe-e', pieceId: 'sunaAdobeCluster', gx: 11, gz: 9, rot: 2 },
      { uid: 'sn-wind', pieceId: 'sunaWindmillTower', gx: 11, gz: 6, rot: 0 },
      { uid: 'sn-palm', pieceId: 'sunaOasisPalm', gx: 5, gz: 10, rot: 0 },
      { uid: 'sn-gate', pieceId: 'sunaCanyonGate', gx: 6, gz: 13, rot: 0 },
    ],
  },

  // === HIDDEN MIST STARTER ===
  mistVillageStarter: {
    id: 'mistVillageStarter',
    village: 'hiddenMist',
    label: 'Kirigakure Harbor',
    description: 'Starter foundation showcasing the Mizukage Spire Complex, cylindrical mist residences, harbor bridge, sea stacks, and coastal pines.',
    pieces: [
      { uid: 'ms-tower', pieceId: 'mistMizukageTower', gx: 6, gz: 5, rot: 0 },
      { uid: 'ms-stack-w', pieceId: 'mistSeaStackCrag', gx: 2, gz: 3, rot: 0 },
      { uid: 'ms-stack-e', pieceId: 'mistSeaStackCrag', gx: 12, gz: 3, rot: 2 },
      { uid: 'ms-house-w', pieceId: 'mistCylinderHouse', gx: 3, gz: 8, rot: 0 },
      { uid: 'ms-house-e', pieceId: 'mistCylinderHouse', gx: 11, gz: 8, rot: 1 },
      { uid: 'ms-bridge', pieceId: 'mistHarborBridge', gx: 6, gz: 11, rot: 0 },
      { uid: 'ms-lantern', pieceId: 'mistWatchLantern', gx: 5, gz: 10, rot: 0 },
      { uid: 'ms-pine', pieceId: 'mistPineOutcrop', gx: 11, gz: 11, rot: 0 },
    ],
  },
};

export function getLayoutsForVillage(village: VillageId): StarterLayoutSpec[] {
  return Object.values(STARTER_LAYOUTS).filter((l) => l.village === village);
}

export interface CameraPresetSpec {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPresetSpec[] = [
  { id: 'hero', label: 'Hero', position: [30, 22, 36], target: [0, 8, -2] },
  { id: 'panorama', label: 'Panorama', position: [0, 18, 46], target: [0, 9, -4] },
  { id: 'raikage', label: 'Spire', position: [14, 15, 16], target: [0, 11, -6] },
  { id: 'canyon', label: 'Canyon', position: [-18, 9, 28], target: [0, 4, 10] },
  { id: 'topDown', label: 'Map', position: [0, 56, 16], target: [0, 0, 0] },
];

export function nextRotation(rot: 0 | 1 | 2 | 3): 0 | 1 | 2 | 3 {
  return ((rot + 1) % 4) as 0 | 1 | 2 | 3;
}

export function getRotatedFootprint(
  pieceId: NarutoPieceId,
  rot: 0 | 1 | 2 | 3,
): { w: number; d: number } {
  const spec = NARUTO_PIECE_MAP[pieceId];
  return rot % 2 === 0 ? { w: spec.gridW, d: spec.gridD } : { w: spec.gridD, d: spec.gridW };
}

export function gridCellToWorldCenter(
  gx: number,
  gz: number,
  wCells: number,
  dCells: number,
): { x: number; z: number } {
  const halfCols = GRID_COLS / 2;
  const halfRows = GRID_ROWS / 2;
  return {
    x: (gx - halfCols + wCells * 0.5) * GRID_UNIT,
    z: (gz - halfRows + dCells * 0.5) * GRID_UNIT,
  };
}

export function worldPointToGridOrigin(
  worldX: number,
  worldZ: number,
  wCells: number,
  dCells: number,
): { gx: number; gz: number } {
  const halfCols = GRID_COLS / 2;
  const halfRows = GRID_ROWS / 2;
  const gx = Math.round(worldX / GRID_UNIT + halfCols - wCells * 0.5);
  const gz = Math.round(worldZ / GRID_UNIT + halfRows - dCells * 0.5);
  return { gx, gz };
}

export function isWithinGrid(gx: number, gz: number, wCells: number, dCells: number): boolean {
  return gx >= 0 && gz >= 0 && gx + wCells <= GRID_COLS && gz + dCells <= GRID_ROWS;
}

export function footprintsOverlap(
  a: { gx: number; gz: number; w: number; d: number },
  b: { gx: number; gz: number; w: number; d: number },
): boolean {
  return a.gx < b.gx + b.w && a.gx + a.w > b.gx && a.gz < b.gz + b.d && a.gz + a.d > b.gz;
}

export function canPlacePiece(
  placed: PlacedPiece[],
  pieceId: NarutoPieceId,
  gx: number,
  gz: number,
  rot: 0 | 1 | 2 | 3,
): boolean {
  const { w, d } = getRotatedFootprint(pieceId, rot);
  if (!isWithinGrid(gx, gz, w, d)) return false;
  // Road tiles and cloud banks can overlap non-colliding pieces smoothly
  if (pieceId === 'kumoCloudBankCluster' || pieceId === 'kumoCanyonRoad') return true;
  for (const existing of placed) {
    if (existing.pieceId === 'kumoCloudBankCluster' || existing.pieceId === 'kumoCanyonRoad') {
      continue;
    }
    const ef = getRotatedFootprint(existing.pieceId, existing.rot);
    if (footprintsOverlap({ gx, gz, w, d }, { gx: existing.gx, gz: existing.gz, w: ef.w, d: ef.d })) {
      return false;
    }
  }
  return true;
}

export function findPieceAtCell(
  placed: PlacedPiece[],
  cellX: number,
  cellZ: number,
): PlacedPiece | null {
  for (let i = placed.length - 1; i >= 0; i--) {
    const p = placed[i];
    const { w, d } = getRotatedFootprint(p.pieceId, p.rot);
    if (cellX >= p.gx && cellX < p.gx + w && cellZ >= p.gz && cellZ < p.gz + d) {
      return p;
    }
  }
  return null;
}
