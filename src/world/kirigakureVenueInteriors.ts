import { KiriPieceId, NARUTO_PIECE_MAP, NarutoPieceId } from '../naruto/narutoKitSpecs';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';

export interface KirigakureVenueModulePlacement {
  pieceId: NarutoPieceId;
  role: 'room' | 'connector' | 'prop';
  x: number;
  y: number;
  z: number;
  rotDeg: number;
  scale: number;
  label: string;
}

export interface KirigakureVenueInteriorSpec {
  id: string;
  title: string;
  shortTitle: string;
  japaneseTag: string;
  districtId: string;
  districtLabel: string;
  summary: string;
  exteriorPieceId: KiriPieceId;
  /** Approximate world anchor of the target placed building in hiddenMistWorld.ts */
  anchorHint: { x: number; z: number };
  /** Offset in building-local space (+Z = exterior front doorway) for portal marker placement */
  doorLocalOffset: { x: number; z: number };
  /** Minimum height above water surface when building sits over/beside canal water */
  minWaterClearanceM?: number;
  /** Optional shared cutaway wall shell wrapping modular prop/multi-wing kits */
  encloseShell?: {
    w: number;
    d: number;
    wallH: number;
    style: 'slate' | 'teal';
  };
  /** Interior kit modules + asset-bank props assembled inside the room stage */
  modules: KirigakureVenueModulePlacement[];
  /** Related venue IDs for seamless wing/district traversal while indoors */
  adjacentVenueIds: string[];
}

export interface KirigakureResolvedVenue {
  spec: KirigakureVenueInteriorSpec;
  /** Matched placed instance UID in OpenWorldProject.assets */
  assetUid: string;
  buildingPos: { x: number; y: number; z: number; rotDeg: number; scale: number };
  doorwayPos: { x: number; y: number; z: number; yawRad: number };
  exteriorView: {
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
  };
}

/**
 * Curated 10 key civic, military, residential, commercial, and harbor venues across
 * Kirigakure (Hidden Mist Village), backed 100% by verified `interiorKiri*` rooms,
 * residential modular kits, and `arsenal*` hero props from the asset bank.
 */
export const KIRIGAKURE_VENUE_INTERIORS: KirigakureVenueInteriorSpec[] = [
  {
    id: 'mizukage-citadel',
    title: 'Mizukage Council & Naval Chamber',
    shortTitle: 'Mizukage Office',
    japaneseTag: '水影執務室',
    districtId: 'mist-citadel',
    districtLabel: 'Mizukage Citadel',
    summary:
      'Seated command desk beneath the 水 crest and silver wave banners, Water-Country archipelago naval table, Five Village diplomatic emblems, and secret summoning scroll rack.',
    exteriorPieceId: 'kiriMizukagePalace',
    anchorHint: { x: 0, z: -198 },
    doorLocalOffset: { x: -1.6, z: 18.8 },
    modules: [
      {
        pieceId: 'interiorKiriMizukageOffice',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Mizukage Office Hall',
      },
      {
        pieceId: 'arsenalVillageEmblems',
        role: 'prop',
        x: 3.1,
        y: 0.435,
        z: -1.15,
        rotDeg: -22,
        scale: 0.86,
        label: 'Five Great Village Emblems',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: -3.05,
        y: 0.435,
        z: 1.55,
        rotDeg: 20,
        scale: 0.88,
        label: 'Kage Summoning & Jutsu Scrolls',
      },
    ],
    adjacentVenueIds: ['anbu-garrison', 'hozuki-clan-hq', 'swordsmen-armory'],
  },
  {
    id: 'anbu-garrison',
    title: 'Hunter-Nin ANBU Garrison Barracks',
    shortTitle: 'ANBU Barracks',
    japaneseTag: '追い忍暗部屯所',
    districtId: 'mist-citadel',
    districtLabel: 'Grand Esplanade',
    summary:
      'Forward garrison quarters with double-tier cedar bunks, hunter-nin mask & blade locker, rain-cloak drying rack, charcoal dehumidifying brazier, Chūnin tactical armor, and patrol scrolls.',
    exteriorPieceId: 'kiriAnbuBarracks',
    anchorHint: { x: -42, z: -124 },
    doorLocalOffset: { x: 0, z: 4.1 },
    encloseShell: { w: 11.4, d: 5.6, wallH: 4.15, style: 'slate' },
    modules: [
      {
        pieceId: 'interiorKiriCoastalBeddingAndGalleyPropKit',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Hunter-Nin Bunks, Cloak Rack & Galley',
      },
      {
        pieceId: 'arsenalHeadbandArmorGear',
        role: 'prop',
        x: 2.38,
        y: 0.435,
        z: 0.95,
        rotDeg: -14,
        scale: 0.78,
        label: 'ANBU Field Vest & Headband Stand',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: -0.15,
        y: 0.435,
        z: 0.95,
        rotDeg: 10,
        scale: 0.72,
        label: 'Hunter-Nin Patrol Dispatch Scrolls',
      },
    ],
    adjacentVenueIds: ['mizukage-citadel', 'swordsmen-armory', 'bazaar-izakaya'],
  },
  {
    id: 'ninja-academy',
    title: 'Mist Ninja Academy & Blade Classroom',
    shortTitle: 'Ninja Academy',
    japaneseTag: '霧隠れ忍者学校教室',
    districtId: 'mist-academy',
    districtLabel: 'Ninja Academy',
    summary:
      'Three-tier shinobi classroom facing a full-width slate blackboard with live replica Kubikiribōchō & Samehada study rack and field scroll practice kits on the instructor dais.',
    exteriorPieceId: 'kiriAcademyCompound',
    anchorHint: { x: 138, z: -101 },
    doorLocalOffset: { x: 0, z: 13.2 },
    modules: [
      {
        pieceId: 'interiorKiriAcademyClassroom',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Academy Tactical Classroom',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: 2.65,
        y: 0.68,
        z: -3.75,
        rotDeg: -16,
        scale: 0.85,
        label: 'Academy Sensei Curriculum Scrolls',
      },
    ],
    adjacentVenueIds: ['swordsmen-armory', 'mist-bathhouse', 'mizukage-citadel'],
  },
  {
    id: 'swordsmen-armory',
    title: 'Seven Swordsmen Armory & Mission Hall',
    shortTitle: 'Swordsmen Armory',
    japaneseTag: '忍刀七人衆・武具堂',
    districtId: 'mist-academy',
    districtLabel: 'East Civic Ward',
    summary:
      'Armored mission counter, Hunter-Nin Bingo Book wall, sunken water-chakra training basin, plus forged Kubikiribōchō cleaver and White Fang & Kiba twin lightning blades.',
    exteriorPieceId: 'kiriSwordsmenArmory',
    anchorHint: { x: 206, z: -76 },
    doorLocalOffset: { x: 0, z: 4.4 },
    modules: [
      {
        pieceId: 'interiorKiriSwordsmenArmoryHall',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Swordsmen Armory & Water Basin',
      },
      {
        pieceId: 'arsenalKubikiribochoExecutionerBlade',
        role: 'prop',
        x: 2.75,
        y: 0.435,
        z: 1.55,
        rotDeg: -26,
        scale: 0.94,
        label: "Kubikiribōchō Executioner's Broadsword",
      },
      {
        pieceId: 'arsenalWhiteFangAndKibaTwinBlades',
        role: 'prop',
        x: -3.85,
        y: 0.435,
        z: 1.55,
        rotDeg: 72,
        scale: 0.94,
        label: 'White Fang & Kiba Twin Blades Rack',
      },
    ],
    adjacentVenueIds: ['mist-bathhouse', 'ninja-academy', 'hozuki-clan-hq'],
  },
  {
    id: 'mist-bathhouse',
    title: 'Mist-Steam Bathhouse & Curing Galley',
    shortTitle: 'Steam Bathhouse',
    japaneseTag: '霧湯蒸し風呂・塩蔵厨',
    districtId: 'mist-academy',
    districtLabel: 'East Civic Ward',
    summary:
      'Volcanic-stone Mushi-buro steam bath heated by glowing magma hearth stones paired with a salt-curing coastal kitchen and smoked fish rafters.',
    exteriorPieceId: 'kiriMistBathhouse',
    anchorHint: { x: 206, z: -104 },
    doorLocalOffset: { x: 0, z: 6.6 },
    modules: [
      {
        pieceId: 'interiorKiriSteamBathAndSaltCuringKitchen',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Steam Bath & Curing Galley',
      },
    ],
    adjacentVenueIds: ['swordsmen-armory', 'ninja-academy', 'canal-stilt-house'],
  },
  {
    id: 'hozuki-clan-hq',
    title: 'Hōzuki Clan Sanctum & Noble Quarters',
    shortTitle: 'Hōzuki Sanctum',
    japaneseTag: '鬼灯一族貴賓寝所',
    districtId: 'mist-academy',
    districtLabel: 'NW Noble Estate',
    summary:
      'Cedar canopy bedchamber with Seven Swordsmen heirloom shrine dais, charcoal dehumidifying brazier, maritime navigation chart desk, and clan treasury chest.',
    exteriorPieceId: 'kiriHozukiYukiClanHQ',
    anchorHint: { x: -180, z: -188 },
    doorLocalOffset: { x: 0, z: 10.2 },
    modules: [
      {
        pieceId: 'interiorKiriSevenSwordsmenNobleQuarters',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Clan Head Sanctum & Chart Room',
      },
      {
        pieceId: 'arsenalTreasureChests',
        role: 'prop',
        x: -3.25,
        y: 0.435,
        z: 2.35,
        rotDeg: 18,
        scale: 0.88,
        label: 'Clan Reserve Koban Chest',
      },
    ],
    adjacentVenueIds: ['mizukage-citadel', 'swordsmen-armory', 'bazaar-apothecary'],
  },
  {
    id: 'bazaar-izakaya',
    title: 'Misty Tea & Ramen Izakaya',
    shortTitle: 'Misty Tea Izakaya',
    japaneseTag: '霧茶屋居酒屋・裏座敷',
    districtId: 'mist-market',
    districtLabel: 'Bazaar Quarter',
    summary:
      'Steaming coastal seafood broth bar shaded by teal noren curtains, four-legged counter stools, and a tucked shinobi safehouse tatami loft behind.',
    exteriorPieceId: 'kiriTeaIzakaya',
    anchorHint: { x: -142, z: -54 },
    doorLocalOffset: { x: 0, z: 4.2 },
    modules: [
      {
        pieceId: 'interiorKiriMistIzakayaQuarters',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Izakaya Bar & Shinobi Backroom',
      },
      {
        pieceId: 'arsenalRyoCoinPouches',
        role: 'prop',
        x: 1.85,
        y: 0.56,
        z: 1.05,
        rotDeg: -18,
        scale: 0.8,
        label: 'Merchant Ryo Coin Pouches',
      },
    ],
    adjacentVenueIds: ['bazaar-apothecary', 'harbor-guildhall', 'anbu-garrison'],
  },
  {
    id: 'bazaar-apothecary',
    title: 'Mist-Herb Apothecary & Drying Loft',
    shortTitle: 'Mist Apothecary',
    japaneseTag: '霧薬舗・薬草乾燥間',
    districtId: 'mist-market',
    districtLabel: 'Bazaar Quarter',
    summary:
      'Coastal stone-and-iron stove drying suspended kelp and medicinal herbs above a cedar chabudai tea table, paired with fresh chakra-ore crystal & herb baskets.',
    exteriorPieceId: 'kiriApothecaryShop',
    anchorHint: { x: -106, z: -94 },
    doorLocalOffset: { x: 0, z: 4.2 },
    modules: [
      {
        pieceId: 'interiorKiriMistClanTownhouse',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Apothecary & Herbal Drying Loft',
      },
      {
        pieceId: 'arsenalCraftingHerbsOre',
        role: 'prop',
        x: -2.65,
        y: 0.435,
        z: 1.35,
        rotDeg: 24,
        scale: 0.84,
        label: 'Medicinal Herb Basket & Chakra Crystal Ore',
      },
    ],
    adjacentVenueIds: ['bazaar-izakaya', 'canal-stilt-house', 'hozuki-clan-hq'],
  },
  {
    id: 'canal-stilt-house',
    title: 'Grand Canal Stilted Residence',
    shortTitle: 'Canal Stilt House',
    japaneseTag: '運河高床漁師屋・船溜り',
    districtId: 'mist-residential',
    districtLabel: 'Cross-Canal Ward',
    summary:
      'Cedar-planked stilt interior centered on a sunken stone irori charcoal hearth with hung iron stew kettle and a covert indoor canal boat-mooring dock well.',
    exteriorPieceId: 'kiriStiltCanalHouse',
    anchorHint: { x: -90, z: -20.2 },
    doorLocalOffset: { x: 0, z: 4.4 },
    minWaterClearanceM: 0.45,
    modules: [
      {
        pieceId: 'interiorKiriStiltCanalHouse',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Stilt Irori Hearth & Indoor Boat Dock',
      },
    ],
    adjacentVenueIds: ['bazaar-izakaya', 'mist-bathhouse', 'harbor-guildhall'],
  },
  {
    id: 'harbor-guildhall',
    title: "Harbor Mariners' Guildhall & Tavern",
    shortTitle: 'Harbor Guildhall',
    japaneseTag: '霧港大商会・船員宿',
    districtId: 'mist-harbor',
    districtLabel: 'Harbor & Sea-Gate',
    summary:
      'Expansive two-wing waterfront guild hall uniting a hot broth counter & noren lounge with a stone irori meeting hall, breakable cargo crates, and gilded trade chests.',
    exteriorPieceId: 'kiriHarborGuildhall',
    anchorHint: { x: -48, z: 226 },
    doorLocalOffset: { x: 0, z: 6.8 },
    encloseShell: { w: 22.8, d: 5.6, wallH: 4.15, style: 'teal' },
    modules: [
      {
        pieceId: 'interiorKiriMistIzakayaQuarters',
        role: 'room',
        x: -5.6,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Mariners Mess & Noren Lounge Wing',
      },
      {
        pieceId: 'interiorKiriResidentialModularKit',
        role: 'room',
        x: 5.6,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Captains Hearth & Storage Wing',
      },
      {
        pieceId: 'arsenalTreasureChests',
        role: 'prop',
        x: 0.45,
        y: 0.435,
        z: 0.35,
        rotDeg: 82,
        scale: 0.78,
        label: 'Harbor Customs Koban Chest',
      },
      {
        pieceId: 'arsenalSupplyDropCrate',
        role: 'prop',
        x: 9.75,
        y: 0.435,
        z: 0.75,
        rotDeg: -22,
        scale: 0.84,
        label: 'Maritime Supply Crate & Loot Jars',
      },
    ],
    adjacentVenueIds: ['bazaar-izakaya', 'anbu-garrison', 'canal-stilt-house'],
  },
];

export const KIRIGAKURE_VENUE_BY_ID: Record<string, KirigakureVenueInteriorSpec> = Object.fromEntries(
  KIRIGAKURE_VENUE_INTERIORS.map((v) => [v.id, v]),
);

/**
 * Resolves each curated Kirigakure venue spec to its closest matching placed exterior
 * structure inside `assets`, computing doorway portal world coordinates grounded cleanly
 * above terrain/water plus an exterior showcase camera view pointing straight at the door.
 */
export function resolveKirigakureVenuePortals(
  assets: WorldPlacedAsset[],
  terrain: OpenWorldTerrain,
): KirigakureResolvedVenue[] {
  const resolved: KirigakureResolvedVenue[] = [];
  const usedUids = new Set<string>();

  for (const spec of KIRIGAKURE_VENUE_INTERIORS) {
    let best: WorldPlacedAsset | null = null;
    let bestDistSq = Infinity;

    for (const asset of assets) {
      if (asset.pieceId !== spec.exteriorPieceId) continue;
      if (usedUids.has(asset.uid)) continue;
      const dx = asset.x - spec.anchorHint.x;
      const dz = asset.z - spec.anchorHint.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        best = asset;
      }
    }

    if (!best) continue;
    usedUids.add(best.uid);

    const yawRad = (best.rotDeg * Math.PI) / 180;
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);

    // Three.js Y-rotation convention: worldX = lx * cos + lz * sin, worldZ = -lx * sin + lz * cos
    const worldDx = spec.doorLocalOffset.x * cosY + spec.doorLocalOffset.z * sinY;
    const worldDz = -spec.doorLocalOffset.x * sinY + spec.doorLocalOffset.z * cosY;

    const doorX = Number((best.x + worldDx).toFixed(3));
    const doorZ = Number((best.z + worldDz).toFixed(3));
    const groundY = sampleTerrainHeight(terrain, doorX, doorZ);
    const minY = terrain.waterLevel + (spec.minWaterClearanceM ?? 0.15);
    const doorY = Number(Math.max(groundY, minY).toFixed(3));

    const forwardX = sinY;
    const forwardZ = cosY;
    const rightX = cosY;
    const rightZ = -sinY;

    const pieceSpec = NARUTO_PIECE_MAP[spec.exteriorPieceId];
    const camPullBack = Math.max(24, (pieceSpec?.gridW ?? 2) * 8 + 12);

    resolved.push({
      spec,
      assetUid: best.uid,
      buildingPos: {
        x: best.x,
        y: best.y,
        z: best.z,
        rotDeg: best.rotDeg,
        scale: best.scale,
      },
      doorwayPos: {
        x: doorX,
        y: doorY,
        z: doorZ,
        yawRad,
      },
      exteriorView: {
        cameraPos: [
          Number((doorX + forwardX * camPullBack + rightX * (camPullBack * 0.42)).toFixed(2)),
          Number((doorY + Math.max(15, camPullBack * 0.56)).toFixed(2)),
          Number((doorZ + forwardZ * camPullBack + rightZ * (camPullBack * 0.42)).toFixed(2)),
        ],
        cameraTarget: [best.x, Number((best.y + 4.5).toFixed(2)), best.z],
      },
    });
  }

  return resolved;
}

export function findResolvedVenueByAssetUid(
  venues: KirigakureResolvedVenue[],
  assetUid: string,
): KirigakureResolvedVenue | null {
  for (const v of venues) {
    if (v.assetUid === assetUid) return v;
  }
  return null;
}

export function findNearestResolvedVenue(
  venues: KirigakureResolvedVenue[],
  x: number,
  z: number,
  maxDistM = 18,
): KirigakureResolvedVenue | null {
  let best: KirigakureResolvedVenue | null = null;
  let bestD2 = maxDistM * maxDistM;
  for (const v of venues) {
    const dx = v.doorwayPos.x - x;
    const dz = v.doorwayPos.z - z;
    const d2 = dx * dx + dz * dz;
    if (d2 <= bestD2) {
      bestD2 = d2;
      best = v;
    }
  }
  return best;
}
