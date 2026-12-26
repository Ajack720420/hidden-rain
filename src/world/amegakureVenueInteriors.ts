import { NarutoPieceId } from '../naruto/narutoKitSpecs';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';

export type InteriorCameraPresetId = 'cutaway' | 'inside' | 'closeup';

export interface InteriorCameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

export interface InteriorDetailHotspot {
  id: string;
  label: string;
  note: string;
  pos: [number, number, number];
  target: [number, number, number];
}

export interface AmegakureVenueInteriorModule {
  pieceId: NarutoPieceId;
  role: 'room' | 'prop';
  x: number;
  y: number;
  z: number;
  rotDeg: number;
  scale: number;
  label: string;
}

export interface AmegakureVenueInteriorSpec {
  id: string;
  title: string;
  shortTitle: string;
  japaneseTag: string;
  districtId: string;
  districtLabel: string;
  summary: string;
  exteriorPieceId: NarutoPieceId;
  anchorHint: { x: number; z: number };
  doorLocalOffset: { x: number; z: number };
  encloseShell?: {
    w: number;
    d: number;
    wallH: number;
    style: 'indigo' | 'teal';
  };
  cameraPresets: Record<InteriorCameraPresetId, InteriorCameraPreset>;
  hotspots: InteriorDetailHotspot[];
  modules: AmegakureVenueInteriorModule[];
  adjacentVenueIds: string[];
}

export interface AmegakureResolvedVenue {
  spec: AmegakureVenueInteriorSpec;
  assetUid: string;
  buildingPos: { x: number; y: number; z: number; rotDeg: number };
  doorwayPos: { x: number; y: number; z: number; yawRad: number };
  exteriorView: {
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
  };
}

/**
 * 8 curated enterable Hidden Rain Village (Amegakure) interiors backed 100% by all 12
 * `interiorAme*` room/annex kits and lore-accurate `arsenal*` hero props from the asset bank.
 * Every attached `interiorAme*` module aligns flush to exact 12m×12m / 12m×6m modular grid
 * boundaries so there is zero clipping and zero wasted plinth space.
 */
export const AMEGAKURE_VENUE_INTERIORS: AmegakureVenueInteriorSpec[] = [
  {
    id: 'pain-citadel-sanctum',
    title: "Pain's Citadel Command Sanctum",
    shortTitle: "Pain's Sanctum",
    japaneseTag: 'ペイン中枢執務室',
    districtId: 'ame-citadel',
    districtLabel: "Pain's Citadel Crown",
    summary:
      'Riveted steel-and-concrete high tower sanctum with conduit-lined walls, Akatsuki strategy desk, glowing hologram table, Rain village crest, and sealed summoning scrolls.',
    exteriorPieceId: 'amePainCitadelSpire',
    anchorHint: { x: 0, z: -138 },
    doorLocalOffset: { x: 0, z: 13.5 },
    cameraPresets: {
      cutaway: { pos: [9.2, 9.6, 13.5], target: [0, 1.3, -0.3] },
      inside: { pos: [3.6, 2.75, 4.9], target: [-0.2, 1.75, -2.4] },
      closeup: { pos: [3.1, 2.85, 5.1], target: [0.2, 1.55, 1.95] },
    },
    hotspots: [
      {
        id: 'holotable',
        label: 'Ukojizai Holotable',
        note: 'Rain-Tiger surveillance projector mapping every chakra signature entering Amegakure.',
        pos: [3.1, 2.85, 5.1],
        target: [0.2, 1.55, 1.95],
      },
      {
        id: 'six-paths-monitor',
        label: 'Six Paths Monitor',
        note: 'Live Six Paths chakra-sync console mounted beside the Akatsuki crimson cloak stand.',
        pos: [0.6, 2.55, 4.4],
        target: [-5.1, 2.3, 2.3],
      },
      {
        id: 'command-throne',
        label: 'Citadel Throne',
        note: 'Pain’s riveted command desk framed by rain-streaked cathedral glass and Rinnegan aura.',
        pos: [2.6, 2.55, 1.4],
        target: [0.0, 2.05, -3.5],
      },
    ],
    modules: [
      {
        pieceId: 'interiorAmeLeaderSanctumOffice',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Pain Citadel Command Sanctum',
      },
      {
        pieceId: 'arsenalVillageEmblems',
        role: 'prop',
        x: 3.65,
        y: 0.435,
        z: -1.0,
        rotDeg: -20,
        scale: 0.85,
        label: 'Shinobi Village Crest Rack',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: -2.25,
        y: 0.465,
        z: 1.05,
        rotDeg: 18,
        scale: 0.86,
        label: 'Rain-Tiger Jutsu Scrolls',
      },
      {
        pieceId: 'arsenalTreasureChests',
        role: 'prop',
        x: 3.85,
        y: 0.435,
        z: 2.35,
        rotDeg: -32,
        scale: 0.78,
        label: 'Akatsuki Sealed Intelligence Chest',
      },
    ],
    adjacentVenueIds: ['konan-origami-sanctum', 'rain-academy', 'rain-combat-dojo'],
  },
  {
    id: 'konan-origami-sanctum',
    title: "Konan's Origami Paper Sanctum",
    shortTitle: "Konan's Sanctum",
    japaneseTag: '小南の折り紙聖域',
    districtId: 'ame-konan-ward',
    districtLabel: 'Konan & Memorial Ward',
    summary:
      'Quiet high-tower shrine chamber with winged origami sculpture, orbiting folded paper petals, kibaku-fuda talismans, and a flush wet-stone rain veranda.',
    exteriorPieceId: 'ameKonanPaperShrineTower',
    anchorHint: { x: -108, z: -108 },
    doorLocalOffset: { x: 0, z: 8.6 },
    cameraPresets: {
      cutaway: { pos: [10.8, 10.6, 17.5], target: [0, 1.3, 2.2] },
      inside: { pos: [3.2, 2.6, 4.6], target: [0.0, 2.1, -3.6] },
      closeup: { pos: [-2.1, 2.65, 0.8], target: [0.0, 2.25, -4.35] },
    },
    hotspots: [
      {
        id: 'origami-angel',
        label: 'Origami Angel Altar',
        note: 'Folded white paper-angel shrine bathed in moonlit rainlight and orbiting origami petals.',
        pos: [-2.1, 2.65, 0.8],
        target: [0.0, 2.25, -4.35],
      },
      {
        id: 'tea-table',
        label: 'Tea & Kibaku-Fuda',
        note: 'Quiet chabudai tea table, ceramic teapot, paper lotus, and explosive tag formula scrolls.',
        pos: [4.6, 2.35, 4.8],
        target: [1.6, 0.85, 1.5],
      },
      {
        id: 'rain-veranda',
        label: 'Wet-Stone Veranda',
        note: 'Rain-rippled grated pipe terrace overlooking the mist-shrouded towers of Konan Ward.',
        pos: [6.8, 3.6, 14.5],
        target: [0.0, 0.7, 8.8],
      },
    ],
    modules: [
      {
        pieceId: 'interiorAmeKonanOrigamiSanctumQuarters',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Konan Origami Sanctum Quarters',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: 2.95,
        y: 0.47,
        z: 2.75,
        rotDeg: -16,
        scale: 0.8,
        label: 'Origami Paper-Bomb Formula Scrolls',
      },
      {
        pieceId: 'arsenalExplosiveTagBundle',
        role: 'prop',
        x: -2.2,
        y: 0.435,
        z: 2.1,
        rotDeg: 22,
        scale: 0.84,
        label: 'Kibaku-Fuda Paper Bomb Talismans',
      },
      // Flush 12m×6m wet-stone pipe veranda aligned cleanly across the front (+Z) doorstep (z = 6 + 3 = 9.0)
      {
        pieceId: 'interiorAmeStonePipeAlleyPathway',
        role: 'room',
        x: 0,
        y: 0,
        z: 9.0,
        rotDeg: 0,
        scale: 1,
        label: 'Wet-Stone Grated Pipe Entry Veranda',
      },
    ],
    adjacentVenueIds: ['pain-citadel-sanctum', 'pipe-tower-quarters', 'steam-boiler-bathhouse'],
  },
  {
    id: 'rain-academy',
    title: 'Amegakure Rain-Tactics Academy',
    shortTitle: 'Rain Academy',
    japaneseTag: '雨隠れ忍者学校教室',
    districtId: 'ame-sixpaths-ward',
    districtLabel: 'Six Paths & Garrison',
    summary:
      'Industrial steel-truss shinobi classroom with tiered iron-framed student desks, storm-tactics chalkboard, senbon & kunai training gear, and curriculum scrolls.',
    exteriorPieceId: 'ameBatteredBastionAdminHall',
    anchorHint: { x: 106, z: -42 },
    doorLocalOffset: { x: 0, z: 8.4 },
    cameraPresets: {
      cutaway: { pos: [9.2, 9.4, 13.4], target: [0, 1.35, -0.3] },
      inside: { pos: [3.6, 2.7, 4.8], target: [-0.2, 2.1, -3.8] },
      closeup: { pos: [-1.4, 2.65, 1.2], target: [0.0, 2.45, -4.6] },
    },
    hotspots: [
      {
        id: 'chalkboard',
        label: 'Rain-Tactics Board',
        note: 'Water-Style Suiton waveforms and skyscraper infiltration diagrams drafted for Rain genin.',
        pos: [-1.4, 2.65, 1.2],
        target: [0.2, 2.5, -4.8],
      },
      {
        id: 'hydro-rig',
        label: 'Hydro-Pressure Rig',
        note: 'Copper boiler tank projecting a live rotating chakra-pressure sphere on the lecture stage.',
        pos: [1.1, 2.55, 0.2],
        target: [-2.35, 2.1, -3.75],
      },
      {
        id: 'shinobi-charts',
        label: 'Jutsu Wall Charts',
        note: 'Framed Suiton, Senbon, and Shinobi instructional charts beside the perpetual 4:15 twilight clock.',
        pos: [1.2, 2.65, 3.6],
        target: [-5.1, 2.65, 0.4],
      },
    ],
    modules: [
      {
        pieceId: 'interiorAmeAcademyClassroom',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Rain-Tactics Academy Classroom',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: 1.72,
        y: 0.68,
        z: -4.38,
        rotDeg: -6,
        scale: 0.82,
        label: 'Instructor Senbon & Water-Style Scrolls',
      },
      {
        pieceId: 'arsenalKunaiSet',
        role: 'prop',
        x: -4.45,
        y: 0.435,
        z: -0.25,
        rotDeg: 82,
        scale: 0.82,
        label: 'Academy Kunai & Shuriken Training Rack',
      },
    ],
    adjacentVenueIds: ['rain-combat-dojo', 'rain-garrison-barracks', 'pain-citadel-sanctum'],
  },
  {
    id: 'rain-combat-dojo',
    title: 'Hanzō Bastion Combat Dojo',
    shortTitle: 'Combat Dojo',
    japaneseTag: '雨忍格闘道場',
    districtId: 'ame-sixpaths-ward',
    districtLabel: 'Six Paths & Garrison',
    summary:
      'Reinforced training hall lined with vertical steam conduits, sparring mat floor, tantō blades, and an attached combat-umbrella & respirator armory wing.',
    exteriorPieceId: 'ameHanzoSalamanderBastion',
    anchorHint: { x: 160, z: -106 },
    doorLocalOffset: { x: 0, z: 8.4 },
    cameraPresets: {
      cutaway: { pos: [12.4, 10.6, 15.8], target: [2.6, 1.35, -0.2] },
      inside: { pos: [2.55, 2.4, 4.35], target: [0.15, 1.55, -2.2] },
      closeup: { pos: [3.4, 3.1, 4.6], target: [0.25, 1.4, -1.6] },
    },
    hotspots: [
      {
        id: 'sparring-ring',
        label: 'Chakra Sparring Ring',
        note: 'Grated storm-drain combat ring edged in copper and glowing rain-sensing chakra conduits.',
        pos: [3.4, 3.1, 4.6],
        target: [0.35, 1.1, 0.4],
      },
      {
        id: 'dojo-motto',
        label: 'Motto & Naginata Rack',
        note: '“Undefeated in Rain” calligraphy scroll flanked by wall-mounted naginata spears and gauges.',
        pos: [1.2, 2.55, 2.8],
        target: [-5.1, 2.45, -0.2],
      },
      {
        id: 'umbrella-armory',
        label: 'Umbrella Armory Wing',
        note: 'Front-facing Jōro Senbon combat umbrellas, rebreather masks, and pressure-gauge briefing desk.',
        pos: [12.8, 3.2, 4.2],
        target: [8.4, 1.5, 0.0],
      },
    ],
    modules: [
      {
        pieceId: 'interiorAmeTrainingDojoQuarters',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Rain-Corps Training Dojo',
      },
      {
        pieceId: 'arsenalHeadbandArmorGear',
        role: 'prop',
        x: -2.85,
        y: 0.435,
        z: 0.55,
        rotDeg: 18,
        scale: 0.84,
        label: 'Rain Shinobi Respirator & Armor Stand',
      },
      {
        pieceId: 'arsenalTantoKatanaSet',
        role: 'prop',
        x: 3.1,
        y: 0.435,
        z: -2.2,
        rotDeg: -22,
        scale: 0.82,
        label: 'ANBU Tantō & Kusarigama Weapon Stand',
      },
      // Flush 6m×12m armory wing aligned cleanly to the right (+X) edge (x = 6 + 3 = 9.0, front-facing toward viewer)
      {
        pieceId: 'interiorAmeBarracksLockerAndUmbrellaPropKit',
        role: 'prop',
        x: 9.0,
        y: 0,
        z: 0,
        rotDeg: 90,
        scale: 1,
        label: 'Combat Umbrella & Rebreather Armory Wing',
      },
    ],
    adjacentVenueIds: ['rain-academy', 'rain-garrison-barracks', 'pain-citadel-sanctum'],
  },
  {
    id: 'rain-garrison-barracks',
    title: 'Rain-Corps Garrison Barracks',
    shortTitle: 'Garrison Barracks',
    japaneseTag: '雨忍駐屯兵舎',
    districtId: 'ame-sixpaths-ward',
    districtLabel: 'Six Paths & Garrison',
    summary:
      'Fortified shinobi squad quarters packed with riveted iron bunks, patrol gear crates, radiator pipes, and a flush squad slicker & combat-umbrella locker annex.',
    exteriorPieceId: 'ameRainBarracksBlock',
    anchorHint: { x: 158, z: -22 },
    doorLocalOffset: { x: 0, z: 5.4 },
    cameraPresets: {
      cutaway: { pos: [12.4, 10.6, 15.8], target: [2.6, 1.35, -0.2] },
      inside: { pos: [3.8, 2.7, 4.8], target: [0.2, 1.75, -2.2] },
      closeup: { pos: [3.8, 2.95, 3.6], target: [1.55, 1.4, 0.2] },
    },
    hotspots: [
      {
        id: 'tactical-table',
        label: 'Ukojizai Sector Table',
        note: 'Live sweeping rain-radar map coordinating Rain-Corps squad patrols across canal locks.',
        pos: [3.8, 2.95, 3.6],
        target: [1.55, 1.4, 0.2],
      },
      {
        id: 'bingo-board',
        label: 'Bingo Board & Radio',
        note: 'Pinned infiltration bounties linked with red thread beside the Rain-Corps shortwave console.',
        pos: [0.8, 2.65, 3.6],
        target: [-5.1, 2.5, 0.8],
      },
      {
        id: 'locker-annex',
        label: 'Squad Locker Annex',
        note: 'Combat umbrellas, rebreathers, telemetry beacon pillar, and warm Andon briefing lamp.',
        pos: [12.8, 3.2, 4.2],
        target: [8.4, 1.5, 0.0],
      },
    ],
    modules: [
      {
        pieceId: 'interiorAmeBarracksGarrisonQuarters',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Garrison Barracks Bunks & Lockers',
      },
      {
        pieceId: 'arsenalHeadbandArmorGear',
        role: 'prop',
        x: 3.35,
        y: 0.435,
        z: 2.35,
        rotDeg: -24,
        scale: 0.78,
        label: 'Patrol Headband & Field Pack',
      },
      {
        pieceId: 'arsenalSupplyDropCrate',
        role: 'prop',
        x: -3.25,
        y: 0.435,
        z: 3.65,
        rotDeg: 14,
        scale: 0.78,
        label: 'Rain-Corps Patrol Rations & Supply Crate',
      },
      // Flush 6m×12m locker & umbrella annex aligned cleanly to the right (+X) edge (x = 6 + 3 = 9.0, front-facing toward viewer)
      {
        pieceId: 'interiorAmeBarracksLockerAndUmbrellaPropKit',
        role: 'prop',
        x: 9.0,
        y: 0,
        z: 0,
        rotDeg: 90,
        scale: 1,
        label: 'Squad Rebreather & Combat Umbrella Annex',
      },
    ],
    adjacentVenueIds: ['rain-academy', 'rain-combat-dojo', 'pipe-tower-quarters'],
  },
  {
    id: 'pipe-tower-quarters',
    title: 'Highrise Pipe-Tower Quarters',
    shortTitle: 'Pipe-Tower Flat',
    japaneseTag: '配管高層住居室',
    districtId: 'ame-tenement-ward',
    districtLabel: 'Canal Tenement Towers',
    summary:
      'Elevated Amegakure tower residence framed by exposed copper steam risers, rain-streaked industrial windows, compact sleeping loft, steaming ramen bowl, and mission stipend.',
    exteriorPieceId: 'ameTieredSteelHighrise',
    anchorHint: { x: 44, z: 57 },
    doorLocalOffset: { x: 0, z: 8.6 },
    cameraPresets: {
      cutaway: { pos: [9.2, 9.4, 13.4], target: [0, 1.35, -0.3] },
      inside: { pos: [3.4, 2.55, 4.6], target: [-1.0, 1.65, -2.2] },
      closeup: { pos: [2.1, 2.55, 2.8], target: [-1.6, 1.2, -1.2] },
    },
    hotspots: [
      {
        id: 'kotatsu-hearth',
        label: 'Kotatsu & Boiler Hearth',
        note: 'Steaming kettle, mikan tangerines, and copper dehumidifier hearth warming the tatami.',
        pos: [2.1, 2.55, 2.8],
        target: [-1.8, 1.15, -1.3],
      },
      {
        id: 'galley-kitchen',
        label: 'Galley Kitchen Counter',
        note: 'Copper-topped tower kitchen stocked with an iron broth pot, bamboo steamer, and fresh ramen.',
        pos: [0.4, 2.55, 1.4],
        target: [3.4, 1.55, -2.3],
      },
      {
        id: 'rain-window',
        label: 'Rain-Streaked Window',
        note: 'Backlit high-altitude viewport watching perpetual Amegakure rain slide across the glass.',
        pos: [2.2, 2.7, 0.6],
        target: [0.85, 2.65, -5.0],
      },
    ],
    modules: [
      {
        pieceId: 'interiorAmePipeTowerHousingQuarters',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Pipe-Tower Housing Suite',
      },
      {
        pieceId: 'arsenalRyoCoinPouches',
        role: 'prop',
        x: 0.95,
        y: 0.58,
        z: 1.55,
        rotDeg: -16,
        scale: 0.78,
        label: 'Mission Stipend Ryo Pouches',
      },
      {
        pieceId: 'arsenalRamenRations',
        role: 'prop',
        x: -2.55,
        y: 0.58,
        z: 1.82,
        rotDeg: 18,
        scale: 0.84,
        label: 'Hot Ramen Bowl & Rain-Day Rations',
      },
    ],
    adjacentVenueIds: ['canal-tenement-flat', 'steam-boiler-bathhouse', 'rain-garrison-barracks'],
  },
  {
    id: 'canal-tenement-flat',
    title: 'Canal-Side Tenement Apartment',
    shortTitle: 'Canal Tenement',
    japaneseTag: '運河沿いアパート室',
    districtId: 'ame-tenement-ward',
    districtLabel: 'Canal Tenement Towers',
    summary:
      'Two-room Amegakure concrete canal duplex joining the main living apartment with a flush modular boiler-wall & bunk sleeping annex along one continuous pipe-lined wall.',
    exteriorPieceId: 'ameExternalStairTenementBlock',
    anchorHint: { x: 44, z: 95 },
    doorLocalOffset: { x: 0, z: 5.4 },
    cameraPresets: {
      cutaway: { pos: [11.6, 10.6, 16.4], target: [0, 1.2, -0.3] },
      inside: { pos: [1.8, 2.55, 4.4], target: [-4.8, 1.5, -1.0] },
      closeup: { pos: [-4.6, 2.65, 4.1], target: [-8.45, 1.85, -0.4] },
    },
    hotspots: [
      {
        id: 'ramen-counter',
        label: 'Rain Ramen Counter',
        note: 'Glowing “雨ラーメン” neon sign, red chochin lanterns, steaming broth vat, and cedar menu slats.',
        pos: [-4.4, 2.55, 4.1],
        target: [-8.6, 1.9, -0.4],
      },
      {
        id: 'threshold-living',
        label: 'Tatami & Threshold',
        note: 'Compact shinobi sleeping tatami joined by a woven crimson runner to the boiler annex.',
        pos: [2.2, 2.9, 5.2],
        target: [-2.2, 1.0, 0.2],
      },
      {
        id: 'boiler-annex',
        label: 'Boiler Bunk Annex',
        note: 'Riveted bunk bed, glowing rain-streaked pipe-wall window, copper stove, and patrol scrolls.',
        pos: [10.4, 3.0, 5.2],
        target: [5.4, 1.45, -0.4],
      },
    ],
    modules: [
      // Seamless 24m×6m duplex: Tenement (-12..0) + Boiler Bunk Annex (0..+12) sharing continuous back pipe wall!
      {
        pieceId: 'interiorAmeCanalTenementApartment',
        role: 'room',
        x: -6.0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Canal Tenement Living Suite',
      },
      {
        pieceId: 'interiorAmeModularPipeWallAndBunkKit',
        role: 'room',
        x: 6.0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Boiler Wall & Sleeping Bunk Annex',
      },
      {
        pieceId: 'arsenalRamenRations',
        role: 'prop',
        x: -3.75,
        y: 0.49,
        z: 1.38,
        rotDeg: -14,
        scale: 0.82,
        label: 'Evening Ramen & Tea Set',
      },
      {
        pieceId: 'arsenalRyoCoinPouches',
        role: 'prop',
        x: -7.6,
        y: 1.49,
        z: 0.22,
        rotDeg: 18,
        scale: 0.68,
        label: 'Noodle Counter Ryo Coin Tray',
      },
      {
        pieceId: 'arsenalScrollPickups',
        role: 'prop',
        x: 9.45,
        y: 0.56,
        z: 0.85,
        rotDeg: -22,
        scale: 0.76,
        label: 'Annex Patrol Scrolls & Field Notes',
      },
    ],
    adjacentVenueIds: ['pipe-tower-quarters', 'steam-boiler-bathhouse'],
  },
  {
    id: 'steam-boiler-bathhouse',
    title: 'Steam Boiler Bath & Drying Room',
    shortTitle: 'Steam Bathhouse',
    japaneseTag: '蒸気ボイラー浴場・乾燥室',
    districtId: 'ame-neon-market',
    districtLabel: 'Neon Alley & Umbrella Market',
    summary:
      'Industrial rainwater-heated soaking pool fed by gleaming copper boiler pipes, rising warm steam clouds, cloak-drying racks, and a flush timber footbridge over the rainy canal.',
    exteriorPieceId: 'ameTeaSteamParlor',
    anchorHint: { x: -44, z: 133 },
    doorLocalOffset: { x: 0, z: 5.2 },
    cameraPresets: {
      cutaway: { pos: [6.8, 10.8, 13.8], target: [-0.35, 1.15, 1.85] },
      inside: { pos: [2.25, 2.05, 1.75], target: [-1.45, 1.32, -0.55] },
      closeup: { pos: [1.45, 2.25, 1.75], target: [-1.35, 1.32, -0.35] },
    },
    hotspots: [
      {
        id: 'soaking-pool',
        label: 'Hot-Spring Pool',
        note: 'Copper-heated turquoise soaking pool with shimmering water caustics and a floating hinoki tray.',
        pos: [1.45, 2.25, 1.75],
        target: [-1.35, 1.32, -0.35],
      },
      {
        id: 'bath-mural',
        label: 'Rain-Springs Mural',
        note: 'Painted ceramic tile mural of moonlit Amegakure spires above cedar stools and wash buckets.',
        pos: [0.4, 2.45, 2.4],
        target: [-4.8, 1.85, 0.25],
      },
      {
        id: 'canal-bridge',
        label: 'Canal Entry Bridge',
        note: 'Lantern-lit timber footbridge spanning the rain-rippled dark canal outside the bathhouse.',
        pos: [6.8, 3.3, 11.4],
        target: [0.0, 0.85, 5.8],
      },
    ],
    modules: [
      // Seamless 12m×12m canal-front bathhouse: Bathhouse (-3..+3) + Timber Canal Footbridge (+3..+9)!
      {
        pieceId: 'interiorAmeSteamBoilerBathAndDryRoom',
        role: 'room',
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1,
        label: 'Steam Boiler Bath & Cloak Dry-Room',
      },
      {
        pieceId: 'arsenalCraftingHerbsOre',
        role: 'prop',
        x: 3.1,
        y: 0.52,
        z: 1.1,
        rotDeg: -18,
        scale: 0.8,
        label: 'Herbal Soaking Salts & Bath Minerals',
      },
      {
        pieceId: 'interiorAmeTimberSteelCanalBridge',
        role: 'room',
        x: 0,
        y: 0,
        z: 6.0,
        rotDeg: 0,
        scale: 1,
        label: 'Timber-Deck & Copper-Pipe Canal Entry Bridge',
      },
    ],
    adjacentVenueIds: ['pipe-tower-quarters', 'canal-tenement-flat', 'konan-origami-sanctum'],
  },
];

export const AMEGAKURE_VENUE_BY_ID: Record<string, AmegakureVenueInteriorSpec> = Object.fromEntries(
  AMEGAKURE_VENUE_INTERIORS.map((v) => [v.id, v]),
);

export function resolveAmegakureVenuePortals(
  assets: WorldPlacedAsset[],
  terrain: OpenWorldTerrain,
): AmegakureResolvedVenue[] {
  const resolved: AmegakureResolvedVenue[] = [];
  const usedUids = new Set<string>();

  for (const spec of AMEGAKURE_VENUE_INTERIORS) {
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

    const rad = (best.rotDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const lx = spec.doorLocalOffset.x * best.scale;
    const lz = spec.doorLocalOffset.z * best.scale;
    const wx = best.x + lx * cos + lz * sin;
    const wz = best.z - lx * sin + lz * cos;
    const wy = Math.max(terrain.waterLevel + 0.08, sampleTerrainHeight(terrain, wx, wz));

    const outX = sin;
    const outZ = cos;
    const camDist = 20;
    const camPos: [number, number, number] = [
      Number((wx + outX * camDist + outZ * 6).toFixed(2)),
      Number((wy + 12.5).toFixed(2)),
      Number((wz + outZ * camDist - outX * 6).toFixed(2)),
    ];
    const camTarget: [number, number, number] = [
      Number(best.x.toFixed(2)),
      Number((wy + 6.5).toFixed(2)),
      Number(best.z.toFixed(2)),
    ];

    resolved.push({
      spec,
      assetUid: best.uid,
      buildingPos: { x: best.x, y: best.y, z: best.z, rotDeg: best.rotDeg },
      doorwayPos: { x: wx, y: wy, z: wz, yawRad: rad },
      exteriorView: { cameraPos: camPos, cameraTarget: camTarget },
    });
  }

  return resolved;
}
