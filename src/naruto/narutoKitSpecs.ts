export type VillageId =
  | 'hiddenCloud'
  | 'hiddenSand'
  | 'hiddenLeaf'
  | 'hiddenMist'
  | 'hiddenStone'
  | 'hiddenRain'
  | 'shinobiWilds'
  | 'shinobiArsenal';

export type StudioMode = 'diorama' | 'inspector' | 'builder' | 'world';

export type InkStyleId = 'colorSpread' | 'moonlit' | 'mangaBW';

export type CameraPresetId = 'hero' | 'closeup' | 'aerial' | 'street';

export type PieceCategory =
  | 'landmarks'
  | 'terraces'
  | 'houses'
  | 'commercial'
  | 'buildings'
  | 'bridges'
  | 'props'
  | 'forests'
  | 'rocks'
  | 'roads'
  | 'water'
  | 'wildernessBuildings'
  | 'shinobiProps'
  | 'explorationLocations'
  | 'smallSettlements'
  | 'regionalVariants'
  | 'weapons'
  | 'pickups'
  | 'hubInteriors'
  | 'sunaInteriors'
  | 'kiriInteriors'
  | 'kumoInteriors'
  | 'iwaInteriors'
  | 'ameInteriors'
  | 'dungeonInteriors';

export type KumoPieceId =
  | 'kumoRaikageTower'
  | 'kumoRaikageFacade'
  | 'kumoRaikageInterior'
  | 'kumoSummitBeacon'
  | 'kumoTerraceHub'
  | 'kumoTerraceDeck'
  | 'kumoPeakSpire'
  | 'kumoCliffWatchtower'
  | 'kumoBarrelTower'
  | 'kumoBarracksHall'
  | 'kumoCorridorModule'
  | 'kumoCommandTent'
  | 'kumoCliffHouse'
  | 'kumoDuplexApartment'
  | 'kumoCylindricalLoft'
  | 'kumoRamenShop'
  | 'kumoShinobiOutfitter'
  | 'kumoMarketArcade'
  | 'kumoCloudInn'
  | 'kumoForgeWorkshop'
  | 'kumoVillageGate'
  | 'kumoSkyBridge'
  | 'kumoCliffStairs'
  | 'kumoValleyPlaza'
  | 'kumoCloudBank'
  | 'kumoSupplyPost'
  | 'kumoAlpinePineGrove'
  | 'kumoLightningRodCluster'
  | 'kumoMountainBrazierWalk'
  | 'kumoCargoDepotProps'
  | 'kumoYotsukiKillerBeeClanHQ';

export type KiriPieceId =
  | 'kiriMizukagePalace'
  | 'kiriTallMossTower'
  | 'kiriPlumDomeTower'
  | 'kiriKarstSpire'
  | 'kiriCliffTerrace'
  | 'kiriBlueDomeTower'
  | 'kiriLowMossHouse'
  | 'kiriPlumDomeHouse'
  | 'kiriCanalRowhouse'
  | 'kiriStiltCanalHouse'
  | 'kiriCourtyardVilla'
  | 'kiriTerraceDuplex'
  | 'kiriTeaIzakaya'
  | 'kiriSwordsmenArmory'
  | 'kiriMistBathhouse'
  | 'kiriHarborMarket'
  | 'kiriApothecaryShop'
  | 'kiriScrollBookshop'
  | 'kiriMerchantArcade'
  | 'kiriHarborGuildhall'
  | 'kiriPerimeterWall'
  | 'kiriAnbuBarracks'
  | 'kiriMainGate'
  | 'kiriCanalBridge'
  | 'kiriMistHarborPier'
  | 'kiriDenseMistBank'
  | 'kiriMistyPineGrove'
  | 'kiriCanalReedDockProps'
  | 'kiriMossStoneLanterns'
  | 'kiriMistShrineBrazier'
  | 'kiriHozukiYukiClanHQ'
  | 'kiriGrandStairway'
  | 'kiriSeaGateLighthouse'
  | 'kiriAcademyCompound'
  | 'kiriWaterfallAqueduct'
  | 'kiriCanalBoat'
  | 'kiriCanalQuayWall'
  | 'kiriMistSkybridge'
  | 'kiriValleyKarstWall';

export type IwaPieceId =
  | 'iwaTsuchikageSpire'
  | 'iwaSteppedBeehiveTower'
  | 'iwaTwinSpireCitadel'
  | 'iwaCanyonWaterfallCrag'
  | 'iwaCliffPlateauTerrace'
  | 'iwaCurvedArcadeParapet'
  | 'iwaBeehiveStoneHouse'
  | 'iwaClusteredCragDwellings'
  | 'iwaTerracedClanManor'
  | 'iwaCliffsideStepHouse'
  | 'iwaCantileverCliffVilla'
  | 'iwaCourtyardArchHouse'
  | 'iwaTwinBeehiveDuplex'
  | 'iwaClayKilnWorkshop'
  | 'iwaStoneBazaarStall'
  | 'iwaEarthTeaInn'
  | 'iwaEarthTradeGuildhall'
  | 'iwaStoneNoodleHouse'
  | 'iwaBlacksmithForge'
  | 'iwaHerbApothecary'
  | 'iwaScrollMerchant'
  | 'iwaBastionWall'
  | 'iwaExplosionCorpsBarracks'
  | 'iwaCanyonMainGate'
  | 'iwaSuspensionSkyBridge'
  | 'iwaCanyonBoulderMist'
  | 'iwaCanyonPineScrub'
  | 'iwaQuarryCraneCart'
  | 'iwaClayPotteryStall'
  | 'iwaCanyonLanternWall'
  | 'iwaKamizuruExplosionClanHQ';

export type SunaPieceId =
  | 'sunaKazekageResidence'
  | 'sunaWindTurbineSpire'
  | 'sunaTwinDomeObservatory'
  | 'sunaSandstoneMesaCrag'
  | 'sunaCraterTerrace'
  | 'sunaWindbreakWall'
  | 'sunaAdobeDomeHouse'
  | 'sunaClusteredDomeHomes'
  | 'sunaOasisCourtyardVilla'
  | 'sunaWindcatcherTowerHouse'
  | 'sunaPuppetWorkshop'
  | 'sunaDesertSoukBazaar'
  | 'sunaCaravanTeaInn'
  | 'sunaCraterBastionWall'
  | 'sunaWindCorpsBarracks'
  | 'sunaCanyonMainGate'
  | 'sunaCanyonSuspensionBridge'
  | 'sunaDesertOasisDune'
  | 'sunaGeneralHospital'
  | 'sunaKazekageRingSkywalk'
  | 'sunaClaySiloHighrise'
  | 'sunaStackedDrumApartments'
  | 'sunaFlatRoofAdobeHouse'
  | 'sunaCornerMerchantHall'
  | 'sunaShinobiRamenTeahouse'
  | 'sunaWaterTowerCistern'
  | 'sunaOasisPalmGrove'
  | 'sunaWindScoopProps'
  | 'sunaBazaarCartStall'
  | 'sunaSandstoneCairnShrine'
  | 'sunaKazekagePuppetClanHQ';

export type KonohaPieceId =
  | 'konohaHokageMansion'
  | 'konohaHokageMonument'
  | 'konohaNinjaAcademy'
  | 'konohaChuninArena'
  | 'konohaBluePagodaTower'
  | 'konohaRedRoofTower'
  | 'konohaAviaryTower'
  | 'konohaAnbuWatchpost'
  | 'konohaTrainingGround'
  | 'konohaRedRoofHouse'
  | 'konohaGreenRoofDuplex'
  | 'konohaApartmentBlock'
  | 'konohaClanCompound'
  | 'konohaIchirakuRamen'
  | 'konohaBathhouseSento'
  | 'konohaPerimeterWall'
  | 'konohaMainGate'
  | 'konohaWoodenBridge'
  | 'konohaHospitalBuilding'
  | 'konohaDangoTeahouse'
  | 'konohaYakinikuRestaurant'
  | 'konohaNinjaToolShop'
  | 'konohaYamanakaFlowers'
  | 'konohaNakaShrine'
  | 'konohaUtilityOverpass'
  | 'konohaForestOfDeathTree'
  | 'konohaIzakayaTavern'
  | 'konohaBookstoreScrollShop'
  | 'konohaGeneralStoreMarket'
  | 'konohaTattooTeaParlor'
  | 'konohaCornerBalconyHouse'
  | 'konohaRoofGardenTownhouse'
  | 'konohaCylindricalLoftHouse'
  | 'konohaCourtyardGardenVilla'
  | 'konohaSakuraMapleGrove'
  | 'konohaBambooGardenSet'
  | 'konohaStreetUtilityProps'
  | 'konohaFestivalStallProps'
  | 'konohaUchihaClanHQ'
  | 'konohaHyugaClanHQ'
  | 'konohaUzumakiClanHQ';

export type WildsPieceId =
  | 'wildsFiveNationsCrossroads'
  | 'wildsValleyOfTheEndWaterfall'
  | 'wildsHiddenToriiTeleportShrine'
  | 'wildsSummonMountWaystation'
  | 'wildsGlideLaunchCliff'
  | 'wildsChakraDashGrappleCrag'
  | 'wildsSwitchbackMountainPass'
  | 'wildsRiverRapidsBasin'
  | 'wildsWayfarerCampRest'
  | 'wildsForestLookoutHermitage'
  | 'wildsBorderNomadHomestead'
  | 'wildsHighwayTeaHouse'
  | 'wildsCaravanSupplyOutpost'
  | 'wildsSummonMountStables'
  | 'wildsRidgeWatchtowerRuins'
  | 'wildsBorderCheckpointFort'
  | 'wildsBountyExchangePost'
  | 'wildsCanyonViaductBridge'
  | 'wildsGreatTreeTrunkBridge'
  | 'wildsFrontierTollGate'
  | 'wildsMeadowGrasslandTrail'
  | 'wildsTeleportWaypointShrineProp'
  | 'wildsBiomeBorderTransitionPack'
  | 'wildsShinobiCampAndSignpostKit'
  | 'wildsJinchurikiSealAltar'
  | 'wildsHotSpringGrottoOnset'
  | 'wildsCanyonZiplineTower'
  | 'wildsBambooThicketRavine'
  | 'wildsSunkenRuinsBattlefield'
  | 'wildsHerbalistApothecaryHut'
  | 'wildsFerrymanPierBoathouse'
  | 'wildsBlacksmithForgeOutpost'
  | 'wildsScrollCourierRelayStation'
  | 'wildsAnbuFieldHideout'
  | 'wildsBanditAmbushStockade'
  | 'wildsRopeSuspensionBridge'
  | 'wildsKunaiTargetTrainingClearing'
  | 'wildsWaysideJizoShrinePack'
  | 'wildsAncientTwistedBanyanTree'
  | 'wildsSakuraBlossomWoods'
  | 'wildsHollowDeadwoodLogPack'
  | 'wildsDenseBambooStalkGrove'
  | 'wildsForestUndergrowthFloraPack'
  | 'wildsNaturalStoneArchCrag'
  | 'wildsCavernMouthCliffside'
  | 'wildsMossyBoulderOutcropPack'
  | 'wildsRavineCliffOverhangWall'
  | 'wildsModularDirtRoadJunctions'
  | 'wildsStoneStairsMountainTrail'
  | 'wildsArchedStoneFootbridge'
  | 'wildsTimberFootbridgeAndBrokenSpan'
  | 'wildsRoadsideCheckpointAndTorii'
  | 'wildsMeanderingRiverStreamBend'
  | 'wildsCascadeWaterfallPool'
  | 'wildsRusticWaterwheelMillPond'
  | 'wildsLakeshoreFishingPierDock'
  | 'wildsTimberWatchtowerLookout'
  | 'wildsHunterAndFishingStiltCabins'
  | 'wildsAbandonedRuinedTempleShrine'
  | 'wildsMineHeadframeAndStorageShed'
  | 'wildsShinobiTrainingDummiesAndLogs'
  | 'wildsSealingScrollsAndMemorialStones'
  | 'wildsExplosiveTagTrapAndKunaiTree'
  | 'wildsShinobiTentAndSupplyCrates'
  | 'wildsBrokenSummonAltarAndSecretHatch'
  | 'wildsForestToriiShrineGrove'
  | 'wildsUndergroundLabSecretEntrance'
  | 'wildsMountainMonasteryAndCemetery'
  | 'wildsRogueNinjaStockadeCamp'
  | 'wildsTerracedFarmhouseAndCrops'
  | 'wildsMinorVillageTwoStoryInnAndShop'
  | 'wildsMinorVillageAdminAndGuardhouse'
  | 'wildsModularWallsRoofsAndBalconiesKit'
  | 'wildsFireCountryForestRiverOutpost'
  | 'wildsWindCountryDesertDuneOasis'
  | 'wildsEarthCountryRedRockCanyonPass'
  | 'wildsLightningCountryAlpineBridgeCrag'
  | 'wildsWaterCountryMistyIslandPier'
  | 'wildsAnimatedKoiLotusPond'
  | 'wildsGrandSummoningScrollSanctum'
  | 'wildsLayeredMossyKarstRockFormations'
  | 'wildsWoodlandSpiritFoxShrineClearing'
  | 'wildsCraneHeronReedMarshSanctuary'
  | 'wildsForestDeerSpiritClearingAndRunestone';

export type ArsenalPieceId =
  // Standalone Weapons & Shinobi Gear (14)
  | 'arsenalKunaiSet'
  | 'arsenalShurikenSet'
  | 'arsenalFumaShuriken'
  | 'arsenalExplosiveTagBundle'
  | 'arsenalSmokeFlashBombs'
  | 'arsenalChakraBlades'
  | 'arsenalTantoKatanaSet'
  | 'arsenalPuppetGear'
  | 'arsenalWireSpoolKit'
  | 'arsenalHeadbandArmorGear'
  | 'arsenalSasukeKusanagiChokuto'
  | 'arsenalKubikiribochoExecutionerBlade'
  | 'arsenalWhiteFangAndKibaTwinBlades'
  | 'arsenalSamuraiOdachiAndWakizashiSet'
  // Standalone Collectibles & Loot Pickups (8)
  | 'arsenalChakraStaminaOrbs'
  | 'arsenalScrollPickups'
  | 'arsenalRamenRations'
  | 'arsenalCraftingHerbsOre'
  | 'arsenalRyoCoinPouches'
  | 'arsenalTreasureChests'
  | 'arsenalVillageEmblems'
  | 'arsenalSupplyDropCrate'
  // Core Story & Hub Enterable Interiors — Hidden Leaf (12: 6 Hub + 6 Residential)
  | 'interiorKageOffice'
  | 'interiorMissionHall'
  | 'interiorAcademyClassroom'
  | 'interiorRamenTeahouse'
  | 'interiorShinobiSafehouse'
  | 'interiorMedicalClinic'
  | 'interiorKonohaHyugaClanEstate'
  | 'interiorKonohaFamilyDiningKitchen'
  | 'interiorKonohaResidentialModularKit'
  | 'interiorKonohaUchihaCompoundLivingQuarters'
  | 'interiorKonohaPrivateBathhouseAndWashroom'
  | 'interiorKonohaHouseholdAppliancesAndBeddingKit'
  // Hidden Sand Village-Themed Enterable Interiors (10: 4 Hub + 6 Residential)
  | 'interiorSunaKazekageOffice'
  | 'interiorSunaAcademyClassroom'
  | 'interiorSunaPuppetWorkshopHall'
  | 'interiorSunaOasisTeahouseQuarters'
  | 'interiorSunaChiyoPuppeteerResidence'
  | 'interiorSunaAdobeDomeFamilyHome'
  | 'interiorSunaResidentialModularKit'
  | 'interiorSunaKazekageFamilyBedchamber'
  | 'interiorSunaSubterraneanCoolCisternAndBath'
  | 'interiorSunaDesertHouseholdLoomAndBeddingKit'
  // Hidden Mist Village-Themed Enterable Interiors (10: 4 Hub + 6 Residential)
  | 'interiorKiriMizukageOffice'
  | 'interiorKiriAcademyClassroom'
  | 'interiorKiriSwordsmenArmoryHall'
  | 'interiorKiriMistIzakayaQuarters'
  | 'interiorKiriStiltCanalHouse'
  | 'interiorKiriMistClanTownhouse'
  | 'interiorKiriResidentialModularKit'
  | 'interiorKiriSevenSwordsmenNobleQuarters'
  | 'interiorKiriSteamBathAndSaltCuringKitchen'
  | 'interiorKiriCoastalBeddingAndGalleyPropKit'
  // Hidden Cloud Village-Themed Enterable Interiors (10: 4 Hub + 6 Residential)
  | 'interiorKumoRaikageOffice'
  | 'interiorKumoAcademyClassroom'
  | 'interiorKumoLightningArmoryHall'
  | 'interiorKumoCloudNoodleQuarters'
  | 'interiorKumoAlpineTimberPenthouse'
  | 'interiorKumoCloudShinobiLoftHome'
  | 'interiorKumoResidentialModularKit'
  | 'interiorKumoJinchurikiEnkaStudioAndBedroom'
  | 'interiorKumoMountainHotSpringAndSaunaRoom'
  | 'interiorKumoAlpineBunkAndGymFurnishingsKit'
  // Hidden Stone Village-Themed Enterable Interiors (10: 4 Hub + 6 Residential)
  | 'interiorIwaTsuchikageOffice'
  | 'interiorIwaAcademyClassroom'
  | 'interiorIwaExplosionForgeHall'
  | 'interiorIwaStoneNoodleQuarters'
  | 'interiorIwaCarvedCliffCaveManor'
  | 'interiorIwaBeehiveStoneHome'
  | 'interiorIwaResidentialModularKit'
  | 'interiorIwaCrystalGeodeMasterBedchamber'
  | 'interiorIwaGeothermalStoneBathAndKilnPantry'
  | 'interiorIwaMonolithBeddingAndPotteryPropKit'
  // Hidden Rain (Amegakure) Enterable Interiors — Kage, Academy, Training, Barracks, Housing & Connectors (12)
  | 'interiorAmeLeaderSanctumOffice'
  | 'interiorAmeAcademyClassroom'
  | 'interiorAmeTrainingDojoQuarters'
  | 'interiorAmeBarracksGarrisonQuarters'
  | 'interiorAmePipeTowerHousingQuarters'
  | 'interiorAmeCanalTenementApartment'
  | 'interiorAmeKonanOrigamiSanctumQuarters'
  | 'interiorAmeSteamBoilerBathAndDryRoom'
  | 'interiorAmeModularPipeWallAndBunkKit'
  | 'interiorAmeBarracksLockerAndUmbrellaPropKit'
  | 'interiorAmeStonePipeAlleyPathway'
  | 'interiorAmeTimberSteelCanalBridge'
  // Dungeon Interiors, Modular Room Kits & District Connectors (8)
  | 'interiorUndergroundLab'
  | 'interiorRogueCaveTunnel'
  | 'interiorAncientCryptVault'
  | 'interiorTrainingDojo'
  | 'interiorModularRoomKit'
  | 'interiorModularFurniturePack'
  | 'interiorModularStonePathwayConnector'
  | 'interiorModularWoodenEngawaBridge';

export type AmePieceId =
  | 'amePainCitadelSpire'
  | 'ameSurveillanceClockTower'
  | 'ameFloodwallSluiceTower'
  | 'ameMemorialMausoleumTower'
  | 'ameCanalPylonTerrace'
  | 'amePipeViaductTerrace'
  | 'ameFloodedCourtyardBasin'
  | 'ameAnbuTowerComplex'
  | 'amePipelineDepotHall'
  | 'ameRainBarracksBlock'
  | 'ameSwitchyardControlPost'
  | 'ameTieredSteelHighrise'
  | 'ameTwinPipeTowerApartment'
  | 'ameNarrowAlleyTenement'
  | 'ameCorrugatedCanalRowhouse'
  | 'ameSteppedBunkerTownhouse'
  | 'ameCantileverLoftTower'
  | 'ameNeonRamenNoodleTower'
  | 'ameIzakayaLanternAlleyBar'
  | 'ameRaincoatArmorOutfitter'
  | 'amePumpworksSmithyShop'
  | 'ameScrollCyberArchive'
  | 'ameTeaSteamParlor'
  | 'ameMainFloodGate'
  | 'ameSkybridgePipelineSpan'
  | 'ameSteelArchCanalBridge'
  | 'amePipeManifoldCluster'
  | 'ameNeonBillboardsAndKiosks'
  | 'ameRainBarrelAndSluiceProps'
  | 'ameStormFloodlightTowers'
  | 'ameUtilityPoleAndStreetlampProps'
  | 'ameGargoyleShrineBasinProps'
  | 'ameCanalMooringBoatProps'
  | 'ameAlleyVentAndCondenserProps'
  | 'ameCheckpointBarrierProps'
  | 'ameRainyCanalFoodStallProps'
  | 'ameConduitGantryProps'
  | 'ameDrainageCulvertYardProps'
  | 'ameCylindricalApartmentTower'
  | 'ameIndustrialWaterSiloTower'
  | 'ameBatteredBastionAdminHall'
  | 'ameNarrowPipeTenementTower'
  | 'ameExternalStairTenementBlock'
  | 'ameWaterProcessingFactory'
  | 'ameModularPipeJunctionPack'
  | 'ameExternalStairCatwalkPack'
  | 'ameRooftopWaterTankMachineryPack'
  | 'ameElevatedTowerSkybridge'
  | 'amePipeOrganCrownTower'
  | 'ameSteppedPipeNeedleSpire'
  | 'amePagodaSkirtPipeSpire'
  | 'ameTwinBridgePipeCitadel'
  | 'ameCantileverGantryTurbineSpire'
  | 'ameWetStonePathwayStraight'
  | 'ameStonePathwayCrossroadHub'
  | 'ameWeatheredTimberCanalFootbridge'
  | 'ameCoveredTimberPipeWalkwayBridge'
  | 'ameFumaRainClanHQ'
  | 'ameKonanPaperShrineTower'
  | 'ameSixPathsStasisTower'
  | 'ameHanzoSalamanderBastion'
  | 'ameInfiltrationCanalLock'
  | 'ameOverheadCableStation'
  | 'ameCanalUmbrellaMarket'
  | 'ameAkatsukiPerchArch'
  | 'ameSewerTunnelPortal';

export type NarutoPieceId =
  | KumoPieceId
  | KiriPieceId
  | IwaPieceId
  | SunaPieceId
  | KonohaPieceId
  | AmePieceId
  | WildsPieceId
  | ArsenalPieceId;

export const GRID_UNIT = 6.0; // 1 grid cell = 6.0m x 6.0m (1:1 Unity real-world meters)
export const HUMAN_REFERENCE_HEIGHT_M = 1.83; // 6'0" (1.83m) standard Unity humanoid reference
export const WORLD_DIORAMA_SCALE = 1.5; // Backdrop & camera scale factor relative to legacy 4m stage

export interface VillageMeta {
  id: VillageId;
  name: string;
  japaneseName: string;
  kanji: string;
  country: string;
  accentHex: string;
  status: 'ready' | 'upcoming';
  summary: string;
}

export const MAJOR_VILLAGES: VillageMeta[] = [
  {
    id: 'hiddenCloud',
    name: 'Hidden Cloud',
    japaneseName: 'Kumogakure',
    kanji: '雲',
    country: 'Land of Lightning',
    accentHex: '#d4b422',
    status: 'ready',
    summary: 'High-altitude alpine peaks, terraced steel-blue towers, Raikage citadel, and cloud-sea skybridges.',
  },
  {
    id: 'hiddenSand',
    name: 'Hidden Sand',
    japaneseName: 'Sunagakure',
    kanji: '砂',
    country: 'Land of Wind',
    accentHex: '#c98b4b',
    status: 'ready',
    summary:
      'Spherical clay-adobe dome clusters, wind-carved sandstone crater mesas, Kazekage citadel, desert wind turbines, and cleft gate fortress.',
  },
  {
    id: 'hiddenLeaf',
    name: 'Hidden Leaf',
    japaneseName: 'Konohagakure',
    kanji: '木',
    country: 'Land of Fire',
    accentHex: '#3d8c5a',
    status: 'ready',
    summary:
      'Hokage Residence Mansion (火), carved Hokage Monument Rock faces, あ/ん Main Gate with utility pipes, Ichiraku Ramen, and Konoha commercial streets.',
  },
  {
    id: 'hiddenMist',
    name: 'Hidden Mist',
    japaneseName: 'Kirigakure',
    kanji: '霧',
    country: 'Land of Water',
    accentHex: '#4f86a8',
    status: 'ready',
    summary:
      'Misty karst sea-stacks, Mizukage citadel dome, moss-crowned stone towers, battered fortress walls, and canal harbor.',
  },
  {
    id: 'hiddenStone',
    name: 'Hidden Stone',
    japaneseName: 'Iwagakure',
    kanji: '岩',
    country: 'Land of Earth',
    accentHex: '#a34a36',
    status: 'ready',
    summary:
      'Carved stratified canyon cliffs, cascading waterfalls, stepped beehive stone towers, Tsuchikage Grand Spire, and arched rock colonnades.',
  },
  {
    id: 'hiddenRain',
    name: 'Hidden Rain',
    japaneseName: 'Amegakure',
    kanji: '雨',
    country: 'Land of Rain',
    accentHex: '#506b85',
    status: 'ready',
    summary:
      'Industrial steel-and-concrete skyscrapers wrapped in external conduits, Pain’s towering gargoyle-mask citadel, glowing crimson neon kanji alleyways, skybridges, and canal floodgates.',
  },
  {
    id: 'shinobiWilds',
    name: 'Shinobi Wilds',
    japaneseName: 'Ninkai Kaidō',
    kanji: '道',
    country: 'Inter-Village Frontier',
    accentHex: '#2f9e6f',
    status: 'ready',
    summary:
      'Open-world traversal kit between the Five Great Villages: Five-Nation Crossroads, waterfall gorges, canyon viaducts, glider & grapple cliffs, summon waystations, and hidden Torii teleport shrines.',
  },
  {
    id: 'shinobiArsenal',
    name: 'Arsenal & Interiors',
    japaneseName: 'Shinobi Sōbi & Naibu',
    kanji: '武',
    country: 'Weapons, Loot & Rooms',
    accentHex: '#b84a39',
    status: 'ready',
    summary:
      'Standalone equippable shinobi weapons & gear, drop-in-world loot pickups, enterable cutaway interiors for all Five Great Villages (Leaf, Sand, Mist, Cloud & Stone classrooms, Kage offices, workshops & quarters), dungeon chambers, and modular room kits.',
  },
];

export interface NarutoPieceSpec {
  id: NarutoPieceId;
  village: VillageId;
  title: string;
  japaneseTag: string;
  category: PieceCategory;
  gridW: number;
  gridD: number;
  heightM: number;
  fileName: string;
  description: string;
  hasAnimatedParts?: boolean;
}

export const NARUTO_KIT_PIECES: NarutoPieceSpec[] = [
  // LANDMARKS & TOWERS
  {
    id: 'kumoRaikageTower',
    village: 'hiddenCloud',
    title: 'Raikage Central Tower',
    japaneseTag: '雷影執務棟',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 33.5,
    fileName: 'Kumo_01_Raikage_Central_Tower',
    description:
      'Iconic inverted-teardrop fluted blue-steel citadel wrapped around a mountain peak with golden window belts, Raikage 雷 crest balcony, pine crown, and summit lightning observatory.',
    hasAnimatedParts: true,
  },
  {
    id: 'kumoRaikageFacade',
    village: 'hiddenCloud',
    title: 'Raikage Office Facade Bay',
    japaneseTag: '雷影室・外観',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 14.4,
    fileName: 'Kumo_02_Raikage_Office_Facade',
    description:
      'Hero curved panoramic facade with flared steel-blue underbelly, tension cables, bold yellow crest arch with 雷 medallion, flanking white banners, and recessed glass gallery.',
  },
  {
    id: 'kumoRaikageInterior',
    village: 'hiddenCloud',
    title: "Raikage's Office Interior",
    japaneseTag: '雷影室・内装',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 7.2,
    fileName: 'Kumo_03_Raikage_Office_Interior',
    description:
      'Playable cutaway interior featuring curved floor-to-ceiling mullioned windows, cerulean carpet, crimson leather sofa, steel desk, gym mat with barbell weights, and punching bag.',
  },
  {
    id: 'kumoSummitBeacon',
    village: 'hiddenCloud',
    title: 'Lightning Relay Spire',
    japaneseTag: '避雷観測塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 18.0,
    fileName: 'Kumo_04_Lightning_Relay_Spire',
    description:
      'Jagged peak summit crowned with Kumogakure’s brass-gold observation dome on four diagonal steel lattice legs and lightning-conductor pinnacle.',
    hasAnimatedParts: true,
  },

  // MOUNTAIN TERRACES & CLIFFS
  {
    id: 'kumoTerraceHub',
    village: 'hiddenCloud',
    title: 'Mountain Terrace Hub',
    japaneseTag: '雲隠・円形段丘',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 12.1,
    fileName: 'Kumo_05_Mountain_Terrace_Hub',
    description:
      'Concentric inverted-bowl olive-slate structural rings encircling an alpine crag, topped with a warm sandstone courtyard plaza and steel perimeter railings.',
  },
  {
    id: 'kumoTerraceDeck',
    village: 'hiddenCloud',
    title: 'Cantilevered Cliff Deck',
    japaneseTag: '崖面張出展望台',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 12.6,
    fileName: 'Kumo_06_Cantilevered_Cliff_Deck',
    description:
      'Semicircular steel-ribbed observation balcony jutting directly from a sheer striated rock face with curved blue-glass gallery and underside steel struts.',
  },
  {
    id: 'kumoPeakSpire',
    village: 'hiddenCloud',
    title: 'Cloud-Wrapped Alpine Spire',
    japaneseTag: '雲海岩峰',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 25.6,
    fileName: 'Kumo_07_Alpine_Peak_Spire',
    description:
      'Steep ochre-tan limestone mountain spire with sculpted cliff strata, clinging dark alpine pines, and drifting cumulus cloud collars.',
  },
  {
    id: 'kumoCliffWatchtower',
    village: 'hiddenCloud',
    title: 'Cliffside Watchtower',
    japaneseTag: '岩峰監視塔',
    category: 'terraces',
    gridW: 1,
    gridD: 1,
    heightM: 20.9,
    fileName: 'Kumo_08_Cliffside_Watchtower',
    description:
      'Slender rocky pinnacle capped by a flared steel-blue cylindrical lookout post, recessed yellow-mullion windows, and wide steel umbrella roof.',
  },

  // MODULAR BUILDINGS & VALLEY COMPOUND
  {
    id: 'kumoBarrelTower',
    village: 'hiddenCloud',
    title: 'Fluted Steel Barrel Tower',
    japaneseTag: '雲隠・円筒高層棟',
    category: 'buildings',
    gridW: 2,
    gridD: 2,
    heightM: 15.4,
    fileName: 'Kumo_09_Fluted_Barrel_Tower',
    description:
      'Signature stepped outward-flaring cylindrical Kumogakure tower clad in ribbed blue steel with twin continuous golden-framed glass window bands.',
  },
  {
    id: 'kumoBarracksHall',
    village: 'hiddenCloud',
    title: 'Blue-Roof Shinobi Barracks',
    japaneseTag: '忍屯所・兵舎',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 6.4,
    fileName: 'Kumo_10_Shinobi_Barracks_Hall',
    description:
      'Long valley staging barracks with arched blue corrugated metal roof, Kumogakure ochre plaster panels, bolted steel-blue H-beams, and reinforced entry doors.',
  },
  {
    id: 'kumoCorridorModule',
    village: 'hiddenCloud',
    title: 'Steel-Framed Corridor Bay',
    japaneseTag: '鋼枠回廊モジュール',
    category: 'buildings',
    gridW: 1,
    gridD: 1,
    heightM: 6.5,
    fileName: 'Kumo_11_Steel_Corridor_Module',
    description:
      'Snap-grid interior/exterior hallway bay with warm ochre-gold plastered panels, bold steel-blue structural H-beams, vaulted timber ceiling, and stone deck.',
  },
  {
    id: 'kumoCommandTent',
    village: 'hiddenCloud',
    title: 'Shinobi Staging Tents',
    japaneseTag: '連合軍幕舎',
    category: 'buildings',
    gridW: 1,
    gridD: 1,
    heightM: 4.1,
    fileName: 'Kumo_12_Shinobi_Staging_Tents',
    description:
      'Paired olive-drab command tent and sky-blue medical tent with pitched roofs, folded entry flaps, guy-ropes, and braced timber supply crates.',
  },

  // HOUSES & RESIDENTIAL
  {
    id: 'kumoCliffHouse',
    village: 'hiddenCloud',
    title: 'Cliffside Shinobi House',
    japaneseTag: '雲隠れ・崖上住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 10.1,
    fileName: 'Kumo_19_Cliffside_Shinobi_House',
    description:
      'Two-story Hidden Cloud residence with ochre H-beam ground entry, outward-flaring fluted blue-steel upper story, golden corner windows, balcony rail, and barrel roof.',
  },
  {
    id: 'kumoDuplexApartment',
    village: 'hiddenCloud',
    title: 'Stepped Terrace Apartments',
    japaneseTag: '段丘集合住宅',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 14.1,
    fileName: 'Kumo_20_Stepped_Terrace_Apartments',
    description:
      'Multi-story Kumogakure residential block with dual ground doors, stacked flared blue-steel tiers, continuous golden window belts, cantilevered balconies, and rooftop collector domes.',
  },
  {
    id: 'kumoCylindricalLoft',
    village: 'hiddenCloud',
    title: 'Round Cloud-Tower Loft',
    japaneseTag: '円筒雲楼住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 14.5,
    fileName: 'Kumo_21_Round_Cloud_Tower_Loft',
    description:
      'Compact inverted-teardrop fluted blue-steel tower home perched on alpine rock with wrap-around golden grid windows, yellow balcony bay, umbrella roof, and rooftop pine planter.',
  },

  // COMMERCIAL, SHOPS & INNS
  {
    id: 'kumoRamenShop',
    village: 'hiddenCloud',
    title: 'Lightning Noodle & Tea Shop',
    japaneseTag: '雷麺・茶屋',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 8.4,
    fileName: 'Kumo_22_Lightning_Noodle_Shop',
    description:
      'Street-level Kumogakure noodle bar with ochre H-beam walls, blue corrugated awning, cobalt noren curtains, serving counter with stools, glowing signboard, and steam vent.',
  },
  {
    id: 'kumoShinobiOutfitter',
    village: 'hiddenCloud',
    title: 'Ninja Gear & Weapon Shop',
    japaneseTag: '忍具商会',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 9.3,
    fileName: 'Kumo_23_Ninja_Gear_Outfitter',
    description:
      'Commercial shinobi outfitter pairing a curved fluted blue-steel showcase bay and panoramic shopfront windows with an arched yellow crest sign, vertical white banners, and upper workshop loft.',
  },
  {
    id: 'kumoMarketArcade',
    village: 'hiddenCloud',
    title: 'Covered Cloud Market Hall',
    japaneseTag: '雲海市場アーケード',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 8.2,
    fileName: 'Kumo_24_Covered_Market_Hall',
    description:
      'Open-sided mountain bazaar under vaulted blue corrugated steel trusses housing four canvas-awning merchant stalls, wooden supply crates, hanging warm lanterns, and village crest fascia.',
  },
  {
    id: 'kumoCloudInn',
    village: 'hiddenCloud',
    title: 'Cloud-Peak Ryokan & Tavern',
    japaneseTag: '雲峰旅館・酒処',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 14.8,
    fileName: 'Kumo_25_Cloud_Peak_Ryokan_Inn',
    description:
      'Two-story mountain inn combining twin curved fluted blue-steel guest wings, ochre H-beam atrium, yellow-arched noren portico, wrap-around steel viewing galleries, and rooftop bath cupola.',
  },
  {
    id: 'kumoForgeWorkshop',
    village: 'hiddenCloud',
    title: 'Lightning-Steel Forge',
    japaneseTag: '雷鋼鍛冶工房',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 11.4,
    fileName: 'Kumo_26_Lightning_Steel_Forge',
    description:
      'Industrial artisan smithy with heavy ochre H-beam bays, wide steel shutter door, glowing furnace alcove and anvil deck, clerestory corrugated roof, and twin braced exhaust stacks.',
  },

  // BRIDGES, GATES & PATHS
  {
    id: 'kumoVillageGate',
    village: 'hiddenCloud',
    title: 'Hidden Cloud Canyon Gate',
    japaneseTag: '雲隠れの里・大門',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 12.3,
    fileName: 'Kumo_13_Canyon_Main_Gate',
    description:
      'Monumental cliff-anchored blue-steel gatehouse with bold yellow arch crest, 雷 kanji emblem, elevated guard catwalk, and animated twin blast doors.',
    hasAnimatedParts: true,
  },
  {
    id: 'kumoSkyBridge',
    village: 'hiddenCloud',
    title: 'Peak-to-Peak Skybridge',
    japaneseTag: '雲海吊橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 9.7,
    fileName: 'Kumo_14_Peak_Skybridge',
    description:
      'High-altitude arched steel-truss pedestrian bridge linking mountain terrace platforms with suspension cables, steel handrails, and stone abutment piers.',
  },
  {
    id: 'kumoCliffStairs',
    village: 'hiddenCloud',
    title: 'Mountain Terrace Stairs',
    japaneseTag: '岩峰段丘階段',
    category: 'bridges',
    gridW: 1,
    gridD: 1,
    heightM: 10.2,
    fileName: 'Kumo_15_Mountain_Terrace_Stairs',
    description:
      'Stepped alpine stone staircase built along a rocky crag buttress with steel-blue pipe guardrails and upper landing deck.',
  },
  {
    id: 'kumoValleyPlaza',
    village: 'hiddenCloud',
    title: 'Canyon Courtyard Tile',
    japaneseTag: '渓谷広場タイル',
    category: 'bridges',
    gridW: 1,
    gridD: 1,
    heightM: 1.5,
    fileName: 'Kumo_16_Canyon_Courtyard_Tile',
    description:
      'Modular packed-earth and stone-curb canyon staging floor with recessed steel drainage grate and corner mooring bollards.',
  },

  // PROPS & ATMOSPHERE
  {
    id: 'kumoCloudBank',
    village: 'hiddenCloud',
    title: 'Cumulus Cloud Sea Bank',
    japaneseTag: '雲海クラスター',
    category: 'props',
    gridW: 2,
    gridD: 2,
    heightM: 7.7,
    fileName: 'Kumo_17_Cumulus_Cloud_Bank',
    description:
      'Layered sculpted anime cumulus cloud bank designed to nest around mountain spires, bridges, and lower tower hulls.',
  },
  {
    id: 'kumoSupplyPost',
    village: 'hiddenCloud',
    title: 'Relay Pylon & Crate Depot',
    japaneseTag: '雷電鉄塔・物資集積',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.8,
    fileName: 'Kumo_18_Relay_Pylon_Depot',
    description:
      'Steel lattice lightning-relay mast with insulators, tall ceremonial Kumogakure white banner, and stacked cross-braced supply crates.',
  },
  {
    id: 'kumoAlpinePineGrove',
    village: 'hiddenCloud',
    title: 'Alpine Pine & Crag Foliage Pack',
    japaneseTag: '高山松林・岩塊パック',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.8,
    fileName: 'Kumo_27_Alpine_Pine_Grove',
    description:
      'Trio of wind-sculpted Kumogakure mountain pines rooted among striated ochre-granite boulders, alpine scree shrubs, and a stacked trail cairn.',
  },
  {
    id: 'kumoLightningRodCluster',
    village: 'hiddenCloud',
    title: 'Lightning Arrester & Conduit Array',
    japaneseTag: '避雷針・変圧装置群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 8.5,
    fileName: 'Kumo_28_Lightning_Arrester_Array',
    description:
      'High-altitude Kumogakure tripod lightning arrester mast with ceramic insulator rings, armored transformer cabinet, cable conduit trenches, and pulsing storm beacon.',
    hasAnimatedParts: true,
  },
  {
    id: 'kumoMountainBrazierWalk',
    village: 'hiddenCloud',
    title: 'Alpine Streetlamps & Barricade Kit',
    japaneseTag: '山岳街灯・警備柵',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 4.6,
    fileName: 'Kumo_29_Alpine_Lamps_Barricade',
    description:
      'Twin steel H-beam mountain streetlamps framing a Kumogakure stone bench, bolted hazard-striped checkpoint barricade, and fluttering white banner.',
  },
  {
    id: 'kumoCargoDepotProps',
    village: 'hiddenCloud',
    title: 'Shinobi Cargo & Blade Rack Pack',
    japaneseTag: '雲隠物資・武具架',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 3.0,
    fileName: 'Kumo_30_Cargo_Weapon_Rack',
    description:
      'Stacked cross-braced timber supply crates, steel-hooped rainwater barrels, rolled canvas tarps, and a roofed Kumogakure sword & scroll rack.',
  },
  {
    id: 'kumoYotsukiKillerBeeClanHQ',
    village: 'hiddenCloud',
    title: 'Yotsuki & Killer B Lightning-Bulls Clan HQ',
    japaneseTag: '夜月一族・キラービー雷牛本部',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 13.2,
    fileName: 'Kumo_31_Yotsuki_Killer_B_Clan_HQ',
    description:
      'Kumogakure bastion of the Yotsuki Clan & Killer B featuring tapered golden Gyūki bull horns crowning the facade, 鉄 (Iron) lightning crest medallion, seven-blade acrobatics weapon rack, heavy iron training dumbbells, and an animated crackling lightning spire.',
    hasAnimatedParts: true,
  },

  // =========================================================================
  // HIDDEN MIST VILLAGE (KIRIGAKURE / 霧隠れの里) — 19 MODULAR 3D PIECES
  // =========================================================================

  // LANDMARKS & CITADEL TOWERS
  {
    id: 'kiriMizukagePalace',
    village: 'hiddenMist',
    title: 'Mizukage Citadel Palace',
    japaneseTag: '水影執務殿',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 51.3,
    fileName: 'Kiri_01_Mizukage_Citadel_Palace',
    description:
      'Monumental Kirigakure citadel bastion with colossal dark arched central gateway, wide banded cream-stone drum, 水 water crest medallion, and tiered plum-maroon dome ringed by a steel observatory gallery.',
    hasAnimatedParts: true,
  },
  {
    id: 'kiriTallMossTower',
    village: 'hiddenMist',
    title: 'Tall Moss-Crown Stone Tower',
    japaneseTag: '苔冠・円筒高層塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 27.2,
    fileName: 'Kiri_02_Tall_Moss_Tower',
    description:
      'Iconic tall Kirigakure banded cream-concrete cylindrical tower featuring recessed square window bands, horizontal stone stringcourses, arched entry tunnel, and a lush emerald rainforest moss canopy crown.',
  },
  {
    id: 'kiriPlumDomeTower',
    village: 'hiddenMist',
    title: 'Plum-Dome Cylindrical Tower',
    japaneseTag: '紫蓋・円筒監視塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 23.0,
    fileName: 'Kiri_03_Plum_Dome_Tower',
    description:
      'Tall banded grey-stone tower capped with Kirigakure’s signature overhanging plum-maroon ribbed dome, continuous upper lookout windows, and stepped battered masonry base.',
  },

  // KARST SPIRES & MOSSY TERRACES
  {
    id: 'kiriKarstSpire',
    village: 'hiddenMist',
    title: 'Misty Karst Sea-Stack',
    japaneseTag: '霧渓・奇岩峰',
    category: 'terraces',
    gridW: 7,
    gridD: 6,
    heightM: 20.9,
    fileName: 'Kiri_04_Misty_Karst_Spire',
    description:
      'Towering vertical grey-green karst limestone spire draped in emerald moss crowns, twisted misty pines, and billowing valley fog collars around the base.',
  },
  {
    id: 'kiriCliffTerrace',
    village: 'hiddenMist',
    title: 'Mossy Karst Cliff Terrace',
    japaneseTag: '苔岩段丘テラス',
    category: 'terraces',
    gridW: 3,
    gridD: 2,
    heightM: 12.8,
    fileName: 'Kiri_05_Mossy_Cliff_Terrace',
    description:
      'Elevated terraced stone platform embedded into mossy coastal limestone cliffs with stepped stone stairs, steel guardrails, and glowing misty-teal street lanterns.',
  },

  // HOUSES & RESIDENTIAL TOWERS
  {
    id: 'kiriBlueDomeTower',
    village: 'hiddenMist',
    title: 'Indigo-Cap Cylindrical Tower',
    japaneseTag: '群青蓋・円筒住居',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 18.8,
    fileName: 'Kiri_06_Indigo_Dome_Tower',
    description:
      'Mid-rise Kirigakure banded cylindrical residence crowned by a ribbed slate-indigo dome roof, wrap-around upper windows, and sheltered doorway porch.',
  },
  {
    id: 'kiriLowMossHouse',
    village: 'hiddenMist',
    title: 'Moss-Roof Roundhouse',
    japaneseTag: '苔屋根・円形民家',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 8.3,
    fileName: 'Kiri_07_Moss_Roof_Roundhouse',
    description:
      'Classic foreground Kirigakure squat cylindrical stone house with banded concrete walls, recessed arched door, warm square windows, and a thick overhanging moss garden roof.',
  },
  {
    id: 'kiriPlumDomeHouse',
    village: 'hiddenMist',
    title: 'Plum-Dome Roundhouse',
    japaneseTag: '紫屋根・円形住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 12.7,
    fileName: 'Kiri_08_Plum_Dome_Roundhouse',
    description:
      'Compact cylindrical mist-village home featuring a banded cream-stone drum, stone stoop steps, recessed lantern-lit windows, and a bold plum-maroon dome roof.',
  },
  {
    id: 'kiriCanalRowhouse',
    village: 'hiddenMist',
    title: 'Canal-Side Terrace Rowhouse',
    japaneseTag: '運河長屋住宅',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 13.1,
    fileName: 'Kiri_09_Canal_Terrace_Rowhouse',
    description:
      'Paired twin-drum Kirigakure waterfront residences linked by a covered wooden gallery bridge, timber pier deck, and alternating indigo dome and moss roofs.',
  },
  {
    id: 'kiriStiltCanalHouse',
    village: 'hiddenMist',
    title: "Canal-Stilt Fisherman's House",
    japaneseTag: '高床・運河漁師屋',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 10.4,
    fileName: 'Kiri_20_Canal_Stilt_House',
    description:
      'Waterside Land of Water stilt dwelling perched on cross-braced cedar pilings over rippled canal water, complete with veranda stairs, steel railings, and storm-indigo dome roof.',
  },
  {
    id: 'kiriCourtyardVilla',
    village: 'hiddenMist',
    title: 'Misty Courtyard Clan Villa',
    japaneseTag: '霧中庭・一族屋敷',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 10.7,
    fileName: 'Kiri_21_Courtyard_Clan_Villa',
    description:
      'Walled noble Kirigakure clan residence pairing a curved plum-pagoda main pavilion and moss-crowned tea turret around a tranquil mossy pine courtyard and hooded garden gate.',
  },
  {
    id: 'kiriTerraceDuplex',
    village: 'hiddenMist',
    title: 'Stepped Moss-Balcony Duplex',
    japaneseTag: '段差苔庭・複層住宅',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 13.8,
    fileName: 'Kiri_22_Stepped_Moss_Duplex',
    description:
      'Multi-story Kirigakure urban residence combining a twin-entry banded stone ground floor, lush mid-level mossy garden terrace, and offset plum-domed cylindrical upper loft.',
  },

  // COMMERCIAL, INNS & ARMORY
  {
    id: 'kiriTeaIzakaya',
    village: 'hiddenMist',
    title: 'Misty Tea & Ramen Izakaya',
    japaneseTag: '霧茶屋・居酒屋',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 9.5,
    fileName: 'Kiri_10_Misty_Tea_Izakaya',
    description:
      'Atmospheric street-corner Kirigakure tea house and tavern with curved banded stone drum, slate-indigo eaves, hanging noren curtains, warm glowing lanterns, and timber signboard.',
  },
  {
    id: 'kiriSwordsmenArmory',
    village: 'hiddenMist',
    title: 'Seven Swordsmen Armory',
    japaneseTag: '忍刀鍛冶・武具堂',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 12.3,
    fileName: 'Kiri_11_Seven_Swordsmen_Armory',
    description:
      'Fortified Kirigakure blade smithy pairing a heavy plum-domed stone drum and forge hall with a mounted ceremonial great-blade emblem, steel weapon racks, and glowing hearth chimney.',
  },
  {
    id: 'kiriMistBathhouse',
    village: 'hiddenMist',
    title: 'Mist-Steam Bathhouse Inn',
    japaneseTag: '霧湯・大浴場旅館',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 14.6,
    fileName: 'Kiri_12_Mist_Steam_Bathhouse',
    description:
      'Grand multi-drum Kirigakure hot-spring ryokan with sweeping double plum domes, central moss-gardened bath courtyard, billowing rooftop steam plumes, and lantern-lit entrance portico.',
  },
  {
    id: 'kiriHarborMarket',
    village: 'hiddenMist',
    title: 'Harbor Fish & Scroll Market',
    japaneseTag: '霧港市場・商館',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 7.9,
    fileName: 'Kiri_13_Harbor_Fish_Market',
    description:
      'Covered waterfront market hall with arched ribbed indigo canopy, weathered cedar pier decking, twin merchant stalls, stacked cargo barrels, and hanging harbor lanterns.',
  },
  {
    id: 'kiriApothecaryShop',
    village: 'hiddenMist',
    title: 'Mist-Herb Apothecary & Clinic',
    japaneseTag: '霧薬舗・薬草堂',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 10.5,
    fileName: 'Kiri_23_Mist_Apothecary_Shop',
    description:
      'Kirigakure medicinal herb shop and clinic featuring an illuminated elixir-jar display bay, teal noren drapes, cascading rooftop medicinal moss garden, glass herb cloche, and mortar signboard.',
  },
  {
    id: 'kiriScrollBookshop',
    village: 'hiddenMist',
    title: 'Water-Style Scroll & Archive Shop',
    japaneseTag: '水遁巻物・書肆',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 12.8,
    fileName: 'Kiri_24_Scroll_Archive_Shop',
    description:
      'Two-story shinobi scroll emporium pairing an indigo-domed reading tower and catwalk balcony with a curved pagoda shopfront, rolled-scroll display shelves, and ceremonial banners.',
  },
  {
    id: 'kiriMerchantArcade',
    village: 'hiddenMist',
    title: 'Covered Mist Bazaar Arcade',
    japaneseTag: '霧商店街・屋根付アーケード',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 10.3,
    fileName: 'Kiri_25_Covered_Mist_Arcade',
    description:
      'Rain-sheltered Kirigakure shopping arcade with twin stone merchant bays flanking a central covered pedestrian walkway beneath a sweeping plum pagoda roof and glowing clerestory skylight.',
  },
  {
    id: 'kiriHarborGuildhall',
    village: 'hiddenMist',
    title: 'Trade & Shipping Guildhall',
    japaneseTag: '霧港交易・大商会',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 16.5,
    fileName: 'Kiri_26_Trade_Guildhall',
    description:
      'Grand Kirigakure mercantile exchange with a three-bay arched stone colonnade, curved indigo pagoda hall roof, upper counting-house rotunda with 水 guild crest, plum dome, and harbor beacon.',
  },

  // PERIMETER WALLS & BARRACKS
  {
    id: 'kiriPerimeterWall',
    village: 'hiddenMist',
    title: 'Battered Stone Fortress Wall',
    japaneseTag: '霧隠・斜壁城壁',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 11.6,
    fileName: 'Kiri_14_Battered_Perimeter_Wall',
    description:
      'Sweeping Kirigakure inward-sloping concrete fortification wall with arched drainage tunnels, stepped parapet walkway, mossy stone ledges, and steel sentinel railing.',
  },
  {
    id: 'kiriAnbuBarracks',
    village: 'hiddenMist',
    title: 'Hunter-Nin ANBU Barracks',
    japaneseTag: '追い忍・暗部屯所',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 9.8,
    fileName: 'Kiri_15_Hunter_Nin_Barracks',
    description:
      'Reinforced stone garrison block flanked by cylindrical watch drums, recessed slit windows, moss-camouflaged roof, and guarded arched sally port.',
  },

  // GATES & CANAL BRIDGES
  {
    id: 'kiriMainGate',
    village: 'hiddenMist',
    title: 'Kirigakure Arched Main Gate',
    japaneseTag: '霧隠れの里・大門',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 13.7,
    fileName: 'Kiri_16_Kirigakure_Main_Gate',
    description:
      'Monumental battered stone gatehouse featuring a soaring dark arched tunnel, animated twin iron-riveted blast doors, 水 water crest emblem, plum-roofed watch parapet, and mist beacons.',
    hasAnimatedParts: true,
  },
  {
    id: 'kiriCanalBridge',
    village: 'hiddenMist',
    title: 'Stone Arch Canal Bridge',
    japaneseTag: '霧運河・石造太鼓橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 5.8,
    fileName: 'Kiri_17_Stone_Arch_Canal_Bridge',
    description:
      'Graceful vaulted Kirigakure stone canal bridge with mossy piers, stepped parapet walkways, dark iron railings, and paired teal mist lanterns at both approaches.',
  },

  // HARBOR PROPS & ATMOSPHERE
  {
    id: 'kiriMistHarborPier',
    village: 'hiddenMist',
    title: 'Mist Harbor Timber Pier',
    japaneseTag: '霧港・木造桟橋',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 6.0,
    fileName: 'Kiri_18_Mist_Harbor_Pier',
    description:
      'Weathered dark-cedar canal pier on braced pilings with moored wooden shinobi skiff, coiled mooring bollards, cargo crates, and tall harbor lantern beacon.',
  },
  {
    id: 'kiriDenseMistBank',
    village: 'hiddenMist',
    title: 'Dense Valley Mist Bank',
    japaneseTag: '濃霧クラスター',
    category: 'props',
    gridW: 2,
    gridD: 2,
    heightM: 6.5,
    fileName: 'Kiri_19_Dense_Valley_Mist_Bank',
    description:
      'Billowing layered Kirigakure sea-fog cloud bank nestled around mossy coastal karst rocks to cloak tower bases, harbor piers, and fortress walls.',
  },
  {
    id: 'kiriMistyPineGrove',
    village: 'hiddenMist',
    title: 'Misty Pine & Fern Karst Pack',
    japaneseTag: '霧松・羊歯岩群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.2,
    fileName: 'Kiri_27_Misty_Pine_Fern_Grove',
    description:
      'Three twisted coastal mist-pines rising from moss-draped karst limestone boulders ringed by fanning rainforest ferns and clinging low sea-fog wisps.',
  },
  {
    id: 'kiriCanalReedDockProps',
    village: 'hiddenMist',
    title: 'Canal Reeds & Mooring Props Pack',
    japaneseTag: '運河葦原・桟橋小物',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 3.8,
    fileName: 'Kiri_28_Canal_Reeds_Mooring_Props',
    description:
      'Rippled teal canal bank dressed with cattail reed clumps, floating lily pads, rope-bound timber mooring pilings, fish barrels, crates, and a harbor lantern.',
  },
  {
    id: 'kiriMossStoneLanterns',
    village: 'hiddenMist',
    title: 'Mossy Stone Torii & Lanterns Pack',
    japaneseTag: '苔石鳥居・石灯籠群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 4.7,
    fileName: 'Kiri_29_Mossy_Torii_Lanterns',
    description:
      'Weathered Kirigakure moss-blanketed stone shrine arch with twin carved teal-glowing ishidoro stone lanterns, stepping flagstones, and moss tufts.',
  },
  {
    id: 'kiriMistShrineBrazier',
    village: 'hiddenMist',
    title: 'Coastal Fog Beacon & Blade Rack',
    japaneseTag: '霧灯台篝火・忍刀架',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 5.5,
    fileName: 'Kiri_30_Weapon_Rack_Mist_Beacon',
    description:
      'Forged iron Kirigakure coastal fog-beacon brazier beside a roofed cedar weapon rack holding twin great-blades, banded rain barrels, and a silver mist banner.',
    hasAnimatedParts: true,
  },
  {
    id: 'kiriHozukiYukiClanHQ',
    village: 'hiddenMist',
    title: 'Hōzuki & Seven Swordsmen Clan Fortress HQ',
    japaneseTag: '鬼灯一族・忍刀七人衆本部',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 12.4,
    fileName: 'Kiri_31_Hozuki_Swordsmen_Clan_HQ',
    description:
      'Kirigakure canal-moated fortress of the Hōzuki Clan & Seven Ninja Swordsmen with plum-indigo domed main hall, crossed-blade water-drop crest, arched mist bridge, seven-sword memorial stone shrine, and windswept coastal mist pine.',
  },
  {
    id: 'kiriGrandStairway',
    village: 'hiddenMist',
    title: 'Grand Mizukage Approach Stairway',
    japaneseTag: '水影殿・大石階段',
    category: 'terraces',
    gridW: 3,
    gridD: 3,
    heightM: 11.5,
    fileName: 'Kiri_32_Grand_Mizukage_Stairway',
    description:
      'Monumental terraced Kirigakure basalt-and-concrete citadel staircase with battered cheek retaining walls, lantern piers, mist banners, and a water-crest landing linking the Grand Canal Plaza up to the Mizukage Summit.',
  },
  {
    id: 'kiriSeaGateLighthouse',
    village: 'hiddenMist',
    title: 'Harbor Sea-Gate & Fog Lighthouse',
    japaneseTag: '霧港海門・霧灯台',
    category: 'landmarks',
    gridW: 3,
    gridD: 2,
    heightM: 23.1,
    fileName: 'Kiri_33_Harbor_SeaGate_Lighthouse',
    description:
      'Twin battered stone seawall bastions bridged by a soaring coastal ship-channel arch with 水 water crests, mooring bollards, moss-crowned watch turret, and a banded cylindrical plum-dome fog lighthouse.',
    hasAnimatedParts: true,
  },
  {
    id: 'kiriAcademyCompound',
    village: 'hiddenMist',
    title: 'Kirigakure Shinobi Academy',
    japaneseTag: '霧隠れ忍者学校・水上修練場',
    category: 'buildings',
    gridW: 3,
    gridD: 3,
    heightM: 13.6,
    fileName: 'Kiri_34_Shinobi_Academy_Compound',
    description:
      'Walled Hidden Mist shinobi academy pairing a domed circular main hall and twin curved-roof dojo wings with a teal chakra water-walking training pool, sparring posts, and coastal pines.',
  },
  {
    id: 'kiriWaterfallAqueduct',
    village: 'hiddenMist',
    title: 'Karst Cliff Waterfall Aqueduct',
    japaneseTag: '奇岩水道橋・霧滝',
    category: 'terraces',
    gridW: 4,
    gridD: 2,
    heightM: 18.8,
    fileName: 'Kiri_35_Karst_Waterfall_Aqueduct',
    description:
      'Elevated concrete mountain aqueduct anchored between mossy Guilin karst cliff crags, spilling emerald river water down a cascading waterfall curtain into a misty catch basin below.',
  },
  {
    id: 'kiriCanalBoat',
    village: 'hiddenMist',
    title: 'Kirigakure Canal Sampan Boat',
    japaneseTag: '霧運河・屋形小舟',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 3.9,
    fileName: 'Kiri_36_Canal_Sampan_Boat',
    description:
      'Curved cedar Land of Water canal sampan with sweeping prow, woven-indigo arched cabin canopy, teal side drapes, stowed oars, cargo barrels, and a glowing bow fog lantern.',
  },
  {
    id: 'kiriCanalQuayWall',
    village: 'hiddenMist',
    title: 'Stone Canal Quay Promenade',
    japaneseTag: '運河護岸・石造桟道',
    category: 'buildings',
    gridW: 3,
    gridD: 1,
    heightM: 4.9,
    fileName: 'Kiri_37_Stone_Canal_Quay_Wall',
    description:
      'Engineered Kirigakure stone canal embankment with grated drainage culverts, wet-stone boat landing stairs, flagstone walkway, steel guardrails, mooring bollards, and hooded canal lamps.',
  },
  {
    id: 'kiriMistSkybridge',
    village: 'hiddenMist',
    title: 'Elevated Mist Tower Skybridge',
    japaneseTag: '高架霧回廊橋',
    category: 'bridges',
    gridW: 3,
    gridD: 1,
    heightM: 14.9,
    fileName: 'Kiri_38_Elevated_Mist_Skybridge',
    description:
      'High-level covered Kirigakure gallery bridge carried on twin battered concrete piers and steel arch ribs with clerestory windows, curved indigo roof, and hanging mist lanterns.',
  },
  {
    id: 'kiriValleyKarstWall',
    village: 'hiddenMist',
    title: 'Colossal Guilin Karst Ridge Wall',
    japaneseTag: '霧渓谷・巨大奇岩連峰',
    category: 'terraces',
    gridW: 11,
    gridD: 7,
    heightM: 20.8,
    fileName: 'Kiri_39_Valley_Karst_Ridge_Wall',
    description:
      'Interlocking massif of five towering coastal Guilin limestone karst spires crowned with emerald rainforest moss, clinging cliff pines, and low-lying sea-fog valley mist collars.',
  },

  // =========================================================================
  // HIDDEN STONE VILLAGE (IWAGAKURE / LAND OF EARTH) — 18 MODULAR PIECES
  // =========================================================================
  {
    id: 'iwaTsuchikageSpire',
    village: 'hiddenStone',
    title: 'Tsuchikage Grand Spire',
    japaneseTag: '土影執務塔',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 31.4,
    fileName: 'Iwa_01_Tsuchikage_Grand_Spire',
    description:
      'Monumental Iwagakure central keep carved from a stratified rock monolith with cantilevered side turret pods, stepped beehive conical dome, crimson 土 Earth crest, and summit beacon.',
    hasAnimatedParts: true,
  },
  {
    id: 'iwaSteppedBeehiveTower',
    village: 'hiddenStone',
    title: 'Stepped Beehive Spire Tower',
    japaneseTag: '段層岩塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 24.4,
    fileName: 'Iwa_02_Stepped_Beehive_Tower',
    description:
      'Slender terraced Iwagakure rock tower rising from a craggy cliff base with recessed canyon slit windows, side lookout pod, and terracotta-tipped beehive spire.',
  },
  {
    id: 'iwaTwinSpireCitadel',
    village: 'hiddenStone',
    title: 'Twin-Spire Skywalk Cluster',
    japaneseTag: '双岩連絡塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 1,
    heightM: 21.8,
    fileName: 'Iwa_03_Twin_Spire_Cluster',
    description:
      'Staggered pair of stepped beehive stone towers linked high above the canyon floor by an elevated arched stone skywalk with lantern parapet.',
  },
  {
    id: 'iwaCanyonWaterfallCrag',
    village: 'hiddenStone',
    title: 'Canyon Waterfall Crag',
    japaneseTag: '渓谷瀑布岩',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 29.2,
    fileName: 'Iwa_04_Canyon_Waterfall_Crag',
    description:
      'Sheer stratified Land of Earth canyon cliff pillar with a shimmering vertical waterfall plunging into a misty plunge pool at its base.',
  },
  {
    id: 'iwaCliffPlateauTerrace',
    village: 'hiddenStone',
    title: 'Carved Cliff Plateau Terrace',
    japaneseTag: '岩盤段丘',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 10.1,
    fileName: 'Iwa_05_Cliff_Plateau_Terrace',
    description:
      'Heavy carved bedrock mesa foundation with recessed triple foundation arches, flagstone overlook deck, stone balustrade, and alpine shrubs.',
  },
  {
    id: 'iwaCurvedArcadeParapet',
    village: 'hiddenStone',
    title: 'Arched Cliff Colonnade Wall',
    japaneseTag: '連拱崖壁',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 8.6,
    fileName: 'Iwa_06_Arched_Colonnade_Wall',
    description:
      'Signature Iwagakure foreground stone parapet lined with repeating open colonnade arches, terracotta coping trim, and cliffside greenery.',
  },
  {
    id: 'iwaBeehiveStoneHouse',
    village: 'hiddenStone',
    title: 'Beehive Stone House',
    japaneseTag: '岩窟住居',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 10.9,
    fileName: 'Iwa_07_Beehive_Stone_House',
    description:
      'Classic Hidden Stone stepped concentric beehive cottage with carved rock doorway, terracotta hood, glowing slit windows, and crimson-capped dome.',
  },
  {
    id: 'iwaClusteredCragDwellings',
    village: 'hiddenStone',
    title: 'Clustered Crag Dwellings',
    japaneseTag: '連棟岩家',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 11.9,
    fileName: 'Iwa_08_Clustered_Crag_Houses',
    description:
      'Organic hillside trio of staggered beehive stone huts fused into a carved bedrock ridge with shared stone stairs and terracotta finials.',
  },
  {
    id: 'iwaTerracedClanManor',
    village: 'hiddenStone',
    title: 'Terraced Earth-Clan Manor',
    japaneseTag: '岩隠れ屋敷',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 14.6,
    fileName: 'Iwa_09_Terraced_Clan_Manor',
    description:
      'Noble walled Land of Earth clan compound combining a two-tier ziggurat stone residence, flanking beehive watch turret, arched courtyard gate, and rock garden.',
  },
  {
    id: 'iwaCliffsideStepHouse',
    village: 'hiddenStone',
    title: 'Cliffside Step-House',
    japaneseTag: '段造り岩居',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 12.0,
    fileName: 'Iwa_10_Cliffside_Step_House',
    description:
      'Compact vertical stone dwelling stacked atop an arched bedrock undercroft with an upper shrub terrace and terracotta-tipped beehive dome.',
  },
  {
    id: 'iwaClayKilnWorkshop',
    village: 'hiddenStone',
    title: 'Explosive-Clay & Kiln Workshop',
    japaneseTag: '起爆粘土窯工房',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 10.7,
    fileName: 'Iwa_11_Clay_Kiln_Workshop',
    description:
      'Iwagakure sculpted clay and ceramics studio pairing a glowing domed firing kiln, tall stone flue, outdoor amphora pottery rack, and clay-vase signboard.',
  },
  {
    id: 'iwaStoneBazaarStall',
    village: 'hiddenStone',
    title: 'Canyon Bazaar & Mineral Hall',
    japaneseTag: '峡谷鉱石市場',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 9.5,
    fileName: 'Iwa_12_Canyon_Bazaar_Hall',
    description:
      'Three-bay arched stone market hall shaded by crimson cloth awnings, wooden merchant counters, mineral crates, twin beehive roof caps, and trade signboard.',
  },
  {
    id: 'iwaEarthTeaInn',
    village: 'hiddenStone',
    title: 'Earth Hearth & Canyon Inn',
    japaneseTag: '土の国旅籠',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 14.3,
    fileName: 'Iwa_13_Earth_Hearth_Inn',
    description:
      'Grand multi-story canyon traveler lodge with arched portico, timber-framed warm dining windows, red-ochre banners, beehive crown dome, and hearth signboard.',
  },
  {
    id: 'iwaBastionWall',
    village: 'hiddenStone',
    title: 'Stratified Stone Bastion Wall',
    japaneseTag: '岩隠れ城壁',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 11.1,
    fileName: 'Iwa_14_Stone_Bastion_Wall',
    description:
      'Heavy battered sedimentary fortress rampart with recessed arch casemates, crenelated stone merlons, terracotta trim, and Hidden Stone garrison banner.',
  },
  {
    id: 'iwaExplosionCorpsBarracks',
    village: 'hiddenStone',
    title: 'Earth & Explosion Corps Barracks',
    japaneseTag: '爆遁部隊兵舎',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 11.9,
    fileName: 'Iwa_15_Earth_Corps_Barracks',
    description:
      'Fortified twin-beehive shinobi garrison bunker with recessed slit windows, arched barracks portal, crimson 土 crest, and Earth-country banners.',
  },
  {
    id: 'iwaCanyonMainGate',
    village: 'hiddenStone',
    title: 'Iwagakure Canyon Main Gate',
    japaneseTag: '岩隠れ大門',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 15.9,
    fileName: 'Iwa_16_Iwagakure_Main_Gate',
    description:
      'Monumental twin-beehive-turret canyon gatehouse featuring animated sliding iron-banded rock blast doors, bold crimson 土 crest medallion, and summit beacon.',
    hasAnimatedParts: true,
  },
  {
    id: 'iwaSuspensionSkyBridge',
    village: 'hiddenStone',
    title: 'Canyon Suspension Sky-Bridge',
    japaneseTag: '渓谷吊り橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 12.1,
    fileName: 'Iwa_17_Canyon_Suspension_Bridge',
    description:
      'High-altitude Iwagakure suspension footbridge slung between twin terracotta-capped stone anchor pylons with sweeping catenary iron cables and timber deck.',
  },
  {
    id: 'iwaCanyonBoulderMist',
    village: 'hiddenStone',
    title: 'Canyon Mist & Rock Outcrop',
    japaneseTag: '峡谷岩霧',
    category: 'props',
    gridW: 2,
    gridD: 2,
    heightM: 6.5,
    fileName: 'Iwa_18_Canyon_Mist_Outcrop',
    description:
      'Stratified sedimentary boulders, rugged cliff scrub greenery, stacked stone trail lantern, and pale drifting valley mist to dress canyon edges.',
  },
  {
    id: 'iwaCanyonPineScrub',
    village: 'hiddenStone',
    title: 'Canyon Juniper & Scrub Rock Pack',
    japaneseTag: '渓谷杜松・岩場植生',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 6.4,
    fileName: 'Iwa_27_Canyon_Scrub_Pines_Boulders',
    description:
      'Terraced stratified canyon boulders sprouting gnarled mountain junipers, hardy cliffside scrub bushes, dry canyon grass tufts, and a trail cairn.',
  },
  {
    id: 'iwaQuarryCraneCart',
    village: 'hiddenStone',
    title: 'Stone Quarry Hoist & Ore Cart',
    japaneseTag: '採石滑車・鉱石荷車',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 4.8,
    fileName: 'Iwa_28_Quarry_Hoist_Ore_Cart',
    description:
      'Heavy timber-and-iron A-frame Iwagakure quarry pulley hoist lifting a dressed sandstone block beside an ore-laden wooden cart, tool rack, and lantern post.',
  },
  {
    id: 'iwaClayPotteryStall',
    village: 'hiddenStone',
    title: 'Clay Amphora & Kiln Props Pack',
    japaneseTag: '粘土壺・窯場小物群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 3.2,
    fileName: 'Iwa_29_Clay_Amphora_Kiln_Props',
    description:
      'Sculpted terracotta firing amphorae, stacked roof tiles, cedar pottery drying rack, glowing charcoal drying brazier, and a crimson desert-earth shade tarp.',
  },
  {
    id: 'iwaCanyonLanternWall',
    village: 'hiddenStone',
    title: 'Earth Waystone & Iron Braziers',
    japaneseTag: '土の国石碑・鉄篝火',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 5.2,
    fileName: 'Iwa_30_Canyon_Waystone_Braziers',
    description:
      'Carved stratified Iwagakure boundary stele inset with a crimson 土 Earth crest, flanked by twin wrought-iron flame braziers, stone bollards, and a village banner.',
    hasAnimatedParts: true,
  },
  {
    id: 'iwaKamizuruExplosionClanHQ',
    village: 'hiddenStone',
    title: 'Kamizuru & Explosion Corps Clan Bastion HQ',
    japaneseTag: '上水流一族・爆破部隊本部',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 13.0,
    fileName: 'Iwa_31_Kamizuru_Explosion_Clan_HQ',
    description:
      'Stratified red-rock Iwagakure stronghold of the Kamizuru Clan & Explosion Corps with twin stepped beehive towers, crimson 爆 (Explosion) crest, outdoor detonation clay kiln, and sculpted white explosive-clay bird monument.',
  },
  {
    id: 'iwaEarthTradeGuildhall',
    village: 'hiddenStone',
    title: 'Earth-Country Trade Guildhall',
    japaneseTag: '土の国商会館',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 17.5,
    fileName: 'Iwa_19_Earth_Trade_Guildhall',
    description:
      'Grand commercial centerpiece with a three-bay arched stone colonnade portico, twin cantilevered turret pods, beehive rotunda dome, Trade Guild sign, and summit beacon.',
    hasAnimatedParts: true,
  },
  {
    id: 'iwaStoneNoodleHouse',
    village: 'hiddenStone',
    title: 'Canyon Soba & Hearth Tavern',
    japaneseTag: '渓谷蕎麦処',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 10.9,
    fileName: 'Iwa_20_Stone_Noodle_House',
    description:
      'Cozy cliffside stone noodle bar featuring crimson split noren curtains, outdoor wooden counter with stools and bowls, hearth chimney, beehive dome, and Soba signboard.',
  },
  {
    id: 'iwaBlacksmithForge',
    village: 'hiddenStone',
    title: 'Canyon Ore & Shinobi Forge',
    japaneseTag: '岩隠れ鍛冶屋',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 11.4,
    fileName: 'Iwa_21_Blacksmith_Forge',
    description:
      'Rugged Land of Earth smithy combining a glowing arched blast furnace, tall stone smoke stack, anvil and quench barrel, ore ingots, armory shopfront, and Forge sign.',
  },
  {
    id: 'iwaHerbApothecary',
    village: 'hiddenStone',
    title: 'Mountain Herb & Earth Apothecary',
    japaneseTag: '山岳薬舗',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 11.4,
    fileName: 'Iwa_22_Herb_Apothecary',
    description:
      'Two-story cliffside herbalist shop with ceramic mortar jars on the sill, cantilevered upper study with alpine herb planter box, beehive roof cap, and Apothecary sign.',
  },
  {
    id: 'iwaScrollMerchant',
    village: 'hiddenStone',
    title: 'Earth-Style Scroll & Map Shop',
    japaneseTag: '土遁巻物商',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 11.6,
    fileName: 'Iwa_23_Scroll_Merchant',
    description:
      'Two-story canyon scroll arcade with glowing display windows, outdoor rolled-scroll display racks, twin stepped beehive cupolas, and Scroll Merchant signboard.',
  },
  {
    id: 'iwaCantileverCliffVilla',
    village: 'hiddenStone',
    title: 'Cantilevered Cliffside Villa',
    japaneseTag: '懸崖岩邸',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 13.8,
    fileName: 'Iwa_24_Cantilever_Cliff_Villa',
    description:
      'Elevated stone cliff residence resting on twin vaulted bedrock piers with stone corbels, exterior steps, wooden balcony terrace, and staggered beehive domes.',
  },
  {
    id: 'iwaCourtyardArchHouse',
    village: 'hiddenStone',
    title: 'Walled Courtyard Arch House',
    japaneseTag: '中庭拱門邸',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 12.7,
    fileName: 'Iwa_25_Courtyard_Arch_House',
    description:
      'Multi-family L-shaped stone compound enclosed by terracotta-capped walls, arched courtyard gate, alpine rock garden, and stepped beehive roof cupola.',
  },
  {
    id: 'iwaTwinBeehiveDuplex',
    village: 'hiddenStone',
    title: 'Twin-Dome Canyon Duplex',
    japaneseTag: '双屋根岩長屋',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 11.6,
    fileName: 'Iwa_26_Twin_Beehive_Duplex',
    description:
      'Paired circular stone townhouses linked by a shared party wall and terracotta porch hood, topped with staggered stepped beehive domes and warm entry lanterns.',
  },

  // =========================================================================
  // HIDDEN SAND VILLAGE (SUNAGAKURE / LAND OF WIND) — 18 MODULAR PIECES
  // =========================================================================
  {
    id: 'sunaKazekageResidence',
    village: 'hiddenSand',
    title: 'Kazekage Grand Dome Citadel',
    japaneseTag: '風影の屋敷',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 26.2,
    fileName: 'Suna_01_Kazekage_Grand_Citadel',
    description:
      'Iconic Sunagakure colossal spherical clay-adobe citadel crowned with radial buttresses, cantilevered Kazekage balcony, emerald 風 Wind crest, flanking satellite domes, and desert wind turbines.',
    hasAnimatedParts: true,
  },
  {
    id: 'sunaWindTurbineSpire',
    village: 'hiddenSand',
    title: 'Desert Wind-Power Spire',
    japaneseTag: '砂隠・風力塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 21.1,
    fileName: 'Suna_02_Wind_Turbine_Spire',
    description:
      'Tapered sun-baked adobe minaret tower with recessed wind-slot apertures, wrought-iron observation ring, domed crown, and dual multi-sail desert wind turbines.',
    hasAnimatedParts: true,
  },
  {
    id: 'sunaTwinDomeObservatory',
    village: 'hiddenSand',
    title: 'Twin-Dome Sand Observatory',
    japaneseTag: '双円蓋観測塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 1,
    heightM: 20.3,
    fileName: 'Suna_03_Twin_Dome_Observatory',
    description:
      'Staggered pair of bulbous clay-dome lookout towers linked by an elevated arched adobe skywalk shaded beneath a saffron desert sun-sail canopy.',
  },
  {
    id: 'sunaSandstoneMesaCrag',
    village: 'hiddenSand',
    title: 'Wind-Carved Canyon Mesa',
    japaneseTag: '砂岩渓谷岩峰',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 29.5,
    fileName: 'Suna_04_Sandstone_Mesa_Crag',
    description:
      'Towering striated red-ochre desert sandstone canyon pillar with wind-scoured overhangs, golden sand talus apron, and a summit lookout lantern post.',
  },
  {
    id: 'sunaCraterTerrace',
    village: 'hiddenSand',
    title: 'Sandstone Crater Terrace',
    japaneseTag: '砂岩段丘',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 12.1,
    fileName: 'Suna_05_Sandstone_Crater_Terrace',
    description:
      'Massive stratified desert sandstone terrace foundation with triple arched basement niches, low adobe parapets, tiled plaza deck, and a desert date palm.',
  },
  {
    id: 'sunaWindbreakWall',
    village: 'hiddenSand',
    title: 'Arcaded Sand-Wall & Shade Walk',
    japaneseTag: '日除け連拱壁',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 8.9,
    fileName: 'Suna_06_Arcaded_Sand_Wall',
    description:
      'Elevated Sunagakure retaining wall topped with a shaded four-bay adobe colonnade, striped desert cloth sun-awnings, and hanging brass lanterns.',
  },
  {
    id: 'sunaAdobeDomeHouse',
    village: 'hiddenSand',
    title: 'Classic Suna Adobe Dome House',
    japaneseTag: '砂隠・円蓋住居',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 8.9,
    fileName: 'Suna_07_Adobe_Dome_House',
    description:
      'Signature Sunagakure spherical clay-plaster dwelling featuring a recessed arched cedar doorway, striped shade awning, side wind-vent chimney, and bulbous mudbrick dome.',
  },
  {
    id: 'sunaClusteredDomeHomes',
    village: 'hiddenSand',
    title: 'Clustered Desert Dome Dwellings',
    japaneseTag: '連棟円蓋住居',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 11.7,
    fileName: 'Suna_08_Clustered_Dome_Homes',
    description:
      'Organic cluster of three interlocking Sunagakure spherical adobe houses at staggered heights paired with shaded cedar portals and a stretched saffron courtyard canopy.',
  },
  {
    id: 'sunaOasisCourtyardVilla',
    village: 'hiddenSand',
    title: 'Oasis Courtyard Clan Villa',
    japaneseTag: 'オアシス中庭邸',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 13.7,
    fileName: 'Suna_09_Oasis_Courtyard_Villa',
    description:
      'Walled Sunagakure noble residence enclosing a serene turquoise oasis fountain basin and date palm in front of a double-domed clay-plaster manor hall.',
  },
  {
    id: 'sunaWindcatcherTowerHouse',
    village: 'hiddenSand',
    title: 'Wind-Catcher Townhouse',
    japaneseTag: '採風塔長屋',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 11.7,
    fileName: 'Suna_10_Windcatcher_Townhouse',
    description:
      'Two-story desert adobe townhouse featuring a cantilevered cedar balcony, striped entry awning, side dome, and tall slatted badgir wind-catcher cooling shaft.',
  },
  {
    id: 'sunaPuppetWorkshop',
    village: 'hiddenSand',
    title: 'Puppet Brigade Artisan Workshop',
    japaneseTag: '傀儡部隊工房',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 11.2,
    fileName: 'Suna_11_Puppet_Workshop',
    description:
      'Iconic Sunagakure Puppet Master workshop with twin clay domes, outdoor cedar craft bench displaying a wooden puppet figure and scrolls, and Puppet Guild signboard.',
  },
  {
    id: 'sunaDesertSoukBazaar',
    village: 'hiddenSand',
    title: 'Caravan Cloth & Spice Souk',
    japaneseTag: '砂漠市場・スーク',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 9.3,
    fileName: 'Suna_12_Desert_Souk_Bazaar',
    description:
      'Open-air desert market arcade shaded by vibrant striped and saffron canvas tent canopies over wooden merchant stalls, colorful spice baskets, clay amphorae, and Souk sign.',
  },
  {
    id: 'sunaCaravanTeaInn',
    village: 'hiddenSand',
    title: 'Desert Caravan Oasis Inn',
    japaneseTag: '隊商オアシス宿',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 15.3,
    fileName: 'Suna_13_Caravan_Oasis_Inn',
    description:
      'Grand multi-dome Sunagakure caravanserai and tea house with striped canvas veranda awning, emerald village banners, rooftop tea lanterns, and Oasis Inn signboard.',
  },
  {
    id: 'sunaCraterBastionWall',
    village: 'hiddenSand',
    title: 'Crater Fortress Rampart Wall',
    japaneseTag: '砂壁城壁',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 11.0,
    fileName: 'Suna_14_Crater_Bastion_Wall',
    description:
      'Heavy battered desert sandstone defensive wall lined with adobe battlements, twin domed guard drums, and a hanging emerald Land of Wind banner.',
  },
  {
    id: 'sunaWindCorpsBarracks',
    village: 'hiddenSand',
    title: 'Wind-Corps Shinobi Barracks',
    japaneseTag: '風遁部隊屯所',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 11.1,
    fileName: 'Suna_15_Wind_Corps_Barracks',
    description:
      'Fortified domed adobe shinobi garrison hall flanked by cylindrical watch drums, shaded arched sally port, and a rooftop wind-turbine ventilator.',
  },
  {
    id: 'sunaCanyonMainGate',
    village: 'hiddenSand',
    title: 'Sunagakure Cleft Main Gate',
    japaneseTag: '砂隠れの里・峡谷大門',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 16.4,
    fileName: 'Suna_16_Canyon_Cleft_Main_Gate',
    description:
      'Signature Sunagakure narrow canyon cleft entrance squeezed between towering sandstone cliffs with animated sliding desert blast doors, overhead patrol bridge, and bold 風 crest.',
    hasAnimatedParts: true,
  },
  {
    id: 'sunaCanyonSuspensionBridge',
    village: 'hiddenSand',
    title: 'Canyon Wind-Bridge',
    japaneseTag: '砂渓吊り橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 11.5,
    fileName: 'Suna_17_Canyon_Wind_Bridge',
    description:
      'Suspended desert cedar walkway anchored between twin domed adobe pylons, strung with iron suspension cables, fluttering wind pennants, and warm brass lanterns.',
  },
  {
    id: 'sunaDesertOasisDune',
    village: 'hiddenSand',
    title: 'Desert Dune, Palm & Sand Mist',
    japaneseTag: '砂丘オアシス・砂霧',
    category: 'props',
    gridW: 2,
    gridD: 2,
    heightM: 8.4,
    fileName: 'Suna_18_Desert_Oasis_Dune',
    description:
      'Wind-rippled golden sand dune cluster studded with red sandstone boulders, twin desert date palms, and a drifting veil of warm sandstorm mist.',
  },
  {
    id: 'sunaGeneralHospital',
    village: 'hiddenSand',
    title: 'Sunagakure General Hospital',
    japaneseTag: '砂隠れ総合病院・医',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 16.4,
    fileName: 'Suna_19_General_Hospital',
    description:
      'Canonical golden-ochre rounded clay medical tower featuring twin bulbous rooftop vent mini-domes, bold crimson 医 hospital medallion, recessed porthole window bands, and attached side clinic wing.',
  },
  {
    id: 'sunaKazekageRingSkywalk',
    village: 'hiddenSand',
    title: 'Elevated Kazekage Ring Skywalk',
    japaneseTag: '風影環状空中回廊',
    category: 'bridges',
    gridW: 2,
    gridD: 2,
    heightM: 11.4,
    fileName: 'Suna_20_Kazekage_Ring_Skywalk',
    description:
      'Organic sculpted adobe circular elevated walkway supported on eight radiating arched clay piers with four cardinal sky-conduit arms, hanging village notice boards, and draped desert cable lines.',
  },
  {
    id: 'sunaClaySiloHighrise',
    village: 'hiddenSand',
    title: 'Banded Clay Silo High-Rise',
    japaneseTag: '帯窓土壁高層塔',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 20.6,
    fileName: 'Suna_21_Clay_Silo_Highrise',
    description:
      'Tall tapered Sunagakure clay apartment tower banded with recessed circular porthole strips, rounded flat-top parapet, rooftop spherical clay water reserve orb, and wind-sensor mast.',
  },
  {
    id: 'sunaStackedDrumApartments',
    village: 'hiddenSand',
    title: 'Stacked Clay-Drum Tenements',
    japaneseTag: '二層土壁集合住居',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 16.2,
    fileName: 'Suna_22_Stacked_Drum_Tenements',
    description:
      'Twin organically stacked multi-tier bulbous clay drum apartment towers linked by a vaulted adobe sky-corridor, recessed porthole bands, leaned teal cloth shade tarp, and street water jars.',
  },
  {
    id: 'sunaFlatRoofAdobeHouse',
    village: 'hiddenSand',
    title: 'Flat-Roof Desert Clay Townhouse',
    japaneseTag: '平屋根土壁長屋',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 10.1,
    fileName: 'Suna_23_Flat_Roof_Adobe_House',
    description:
      'Two-story Sunagakure street townhouse with thick cantilevered flat clay roof slab, lower shaded porch overhang, attached low bread-oven dome with teal tarp, timber utility pole, and glazed water jar.',
  },
  {
    id: 'sunaCornerMerchantHall',
    village: 'hiddenSand',
    title: 'Sand-Street Corner Merchant Hall',
    japaneseTag: '砂街角薬舗・商店',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 11.1,
    fileName: 'Suna_24_Corner_Merchant_Hall',
    description:
      'Two-story flat-roof desert corner shopfront with striped shade arcade, rolled carpet displays, Desert Apothecary signboard, weathered corner utility pole, rooftop supply dome, and brass lanterns.',
  },
  {
    id: 'sunaShinobiRamenTeahouse',
    village: 'hiddenSand',
    title: 'Desert Clay Noodle & Spice Diner',
    japaneseTag: '砂隠れ香辛麺処',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 9.9,
    fileName: 'Suna_25_Desert_Spice_Diner',
    description:
      'Bustling Sunagakure street eatery combining a flat-roof mudbrick dining hall with a bulbous domed clay tandoor oven annex, tall brick chimney, outdoor counter stools, striped awning, and Spice Diner signboard.',
  },
  {
    id: 'sunaWaterTowerCistern',
    village: 'hiddenSand',
    title: 'Spherical Desert Water Cistern',
    japaneseTag: '球形貯水塔・水場',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 19.4,
    fileName: 'Suna_26_Spherical_Water_Cistern',
    description:
      'Elevated spherical clay water-reserve orb cradled atop a buttressed adobe pedestal with circular timber gantry, wind-pump rotor, iron pressure pipes, and a ground-level turquoise oasis drinking trough.',
  },
  {
    id: 'sunaOasisPalmGrove',
    village: 'hiddenSand',
    title: 'Oasis Date Palm & Agave Pack',
    japaneseTag: 'オアシス椰子・竜舌蘭群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 9.2,
    fileName: 'Suna_27_Oasis_Palm_Grove',
    description:
      'Sculpted dune mound cradling a turquoise spring pool ringed by three curved Sunagakure date palms, desert agave rosettes, and wind-scoured sandstone rocks.',
  },
  {
    id: 'sunaWindScoopProps',
    village: 'hiddenSand',
    title: 'Desert Wind-Turbine & Pole Kit',
    japaneseTag: '砂漠風車・電柱設備',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 6.8,
    fileName: 'Suna_28_Wind_Turbine_Pole_Kit',
    description:
      'Courtyard multi-sail desert wind turbine paired with a Sunagakure cedar utility pole, sand-trap vent louver box, glazed water jars, and a brass beacon lantern.',
    hasAnimatedParts: true,
  },
  {
    id: 'sunaBazaarCartStall',
    village: 'hiddenSand',
    title: 'Caravan Handcart & Spice Props',
    japaneseTag: '隊商荷車・香辛料露店',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 3.2,
    fileName: 'Suna_29_Caravan_Cart_Spice_Stall',
    description:
      'Striped desert cloth sun-canopy shading a two-wheeled cedar merchant handcart, woven spice baskets, rolled crimson & teal carpets, and clay amphora jars.',
  },
  {
    id: 'sunaSandstoneCairnShrine',
    village: 'hiddenSand',
    title: 'Sandstone Hoodoo & Sandbreak Kit',
    japaneseTag: '砂岩奇岩・防砂柵',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 5.4,
    fileName: 'Suna_30_Sandstone_Hoodoo_Barrier',
    description:
      'Stratified red-sandstone desert hoodoo pillars guarding an angled cedar sand-break fence, weathered desert agave, Sunagakure wind banner, and brass trail lantern.',
  },
  {
    id: 'sunaKazekagePuppetClanHQ',
    village: 'hiddenSand',
    title: 'Kazekage & Puppet Brigade Clan Compound HQ',
    japaneseTag: '砂瀑・傀儡師一族本部',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 12.0,
    fileName: 'Suna_31_Kazekage_Puppet_Clan_HQ',
    description:
      'Triple-dome Sunagakure citadel of the Sabaku Kazekage bloodline & Chiyo Puppet Brigade with tall windcatcher spires, crimson 愛 (Love) crest, courtyard sand-gourd sculpture monument, puppeteer workbench, and desert oasis palms.',
  },
  // ==========================================================================
  // HIDDEN LEAF VILLAGE (KONOHAGAKURE / 木ノ葉隠れの里) — 34 MODULAR PIECES
  // ==========================================================================
  {
    id: 'konohaHokageMansion',
    village: 'hiddenLeaf',
    title: 'Hokage Residence Mansion (火)',
    japaneseTag: '火影邸・火',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 24.2,
    fileName: 'Konoha_01_Hokage_Mansion',
    description:
      'Iconic circular vermilion-red multi-tier Hokage Residence crowned by a stepped conical tiled dome, white perimeter rooftop railings, twin cylindrical side watch turrets, grand 火 (Fire) kanji medallion, and summit beacon.',
    hasAnimatedParts: true,
  },
  {
    id: 'konohaHokageMonument',
    village: 'hiddenLeaf',
    title: 'Hokage Monument Rock Faces',
    japaneseTag: '火影岩・歴代火影顔岩',
    category: 'landmarks',
    gridW: 3,
    gridD: 2,
    heightM: 29.9,
    fileName: 'Konoha_02_Hokage_Monument_Rock',
    description:
      'Striated warm ochre sandstone cliff escarpment carved in high 3D relief with the four stone faces of the Hokage (Hashirama, Tobirama, Hiruzen, Minato) and crowned by a lush Land of Fire forest canopy.',
  },
  {
    id: 'konohaNinjaAcademy',
    village: 'hiddenLeaf',
    title: 'Konoha Ninja Academy & Swing Tree',
    japaneseTag: '忍者学校・アカデミー',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 13.8,
    fileName: 'Konoha_03_Ninja_Academy',
    description:
      'Three-story Konoha Ninja Academy hall featuring a vermilion central crest tower with the 火 medallion, tiled hipped roofs, training yard, and the famous courtyard tree with Naruto’s wooden rope swing.',
  },
  {
    id: 'konohaChuninArena',
    village: 'hiddenLeaf',
    title: 'Chunin Exam Arena Colosseum',
    japaneseTag: '中忍試験本選会場',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 14.0,
    fileName: 'Konoha_04_Chunin_Exam_Arena',
    description:
      'Circular fortified stone-and-plaster tournament colosseum with slanted tiled spectator eaves, open combat arena floor, and an elevated vermilion Kage VIP observation pavilion.',
  },
  {
    id: 'konohaBluePagodaTower',
    village: 'hiddenLeaf',
    title: 'Multi-Tier Blue-Roof Pagoda',
    japaneseTag: '青瓦四重塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 17.8,
    fileName: 'Konoha_05_Blue_Pagoda_Tower',
    description:
      'Four-tier Konoha skyline pagoda watchtower with upturned cobalt-blue kawara-tile hipped roofs, timber wrap-around balconies, glowing shoji windows, and a bronze sorin finial spire.',
  },
  {
    id: 'konohaRedRoofTower',
    village: 'hiddenLeaf',
    title: 'Cylindrical Vermilion Watchtower',
    japaneseTag: '朱瓦円筒見張り塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 16.2,
    fileName: 'Konoha_06_Red_Roof_Watchtower',
    description:
      'Tall cylindrical plaster-and-timber Konoha lookout spire ringed by a mid-level tiled eave skirt, cantilevered wooden observation gallery, exterior utility pipe bundle, and steep conical vermilion roof.',
  },
  {
    id: 'konohaAviaryTower',
    village: 'hiddenLeaf',
    title: 'Messenger Hawk Aviary Spire',
    japaneseTag: '通信鷹舎塔',
    category: 'terraces',
    gridW: 1,
    gridD: 1,
    heightM: 14.2,
    fileName: 'Konoha_07_Messenger_Aviary_Spire',
    description:
      'Elevated Konoha communications aviary tower featuring an octagonal vermilion roosting loft, six radiating wooden hawk landing perches, recessed nesting alcoves, and a green conical tile roof.',
  },
  {
    id: 'konohaAnbuWatchpost',
    village: 'hiddenLeaf',
    title: 'ANBU Black Ops Cliff Bunker',
    japaneseTag: '暗部岩壁警戒所',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 9.5,
    fileName: 'Konoha_08_Anbu_Cliff_Bunker',
    description:
      'Armored dark-slate ANBU tactical command post embedded into an ochre sandstone crag with narrow observation slits, dark slate hipped roof, industrial pipe cluster, and blast portal.',
  },
  {
    id: 'konohaTrainingGround',
    village: 'hiddenLeaf',
    title: 'Training Ground 3 & Memorial Stone',
    japaneseTag: '第三演習場・慰霊碑',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 6.4,
    fileName: 'Konoha_09_Training_Ground_Three',
    description:
      'Grassy shinobi training clearing featuring the three iconic wooden bell-test posts with rope bindings, the crystalline KIA Memorial Stone cenotaph, and blossoming Land of Fire trees.',
  },
  {
    id: 'konohaRedRoofHouse',
    village: 'hiddenLeaf',
    title: 'Classic Konoha Red-Roof Townhouse',
    japaneseTag: '木ノ葉朱瓦町家',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 8.4,
    fileName: 'Konoha_10_Red_Roof_Townhouse',
    description:
      'Two-story cream-plaster Konoha residential house with timber belt trim, glowing shoji windows, tiled entrance canopy, side utility pipes, and swooping vermilion kawara-tile hipped roof.',
  },
  {
    id: 'konohaGreenRoofDuplex',
    village: 'hiddenLeaf',
    title: 'Twin-Gable Green-Roof Duplex',
    japaneseTag: '緑瓦二連商家',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 9.0,
    fileName: 'Konoha_11_Green_Roof_Duplex',
    description:
      'Asymmetrical twin-bay Konoha merchant duplex topped with forest-green tiled hipped roofs and linked across the second story by a shared wooden veranda balcony.',
  },
  {
    id: 'konohaApartmentBlock',
    village: 'hiddenLeaf',
    title: "Naruto's Orange Apartment Block",
    japaneseTag: '木ノ葉集合住宅・鳴門部屋',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 12.1,
    fileName: 'Konoha_12_Orange_Apartment_Block',
    description:
      'Three-story warm apricot-orange Konoha tenement apartment complex featuring cantilevered metal-railed exterior walkways, side stairwell tower, bundled iron utility pipes, and tiled hipped roof.',
  },
  {
    id: 'konohaClanCompound',
    village: 'hiddenLeaf',
    title: 'Walled Traditional Clan Compound',
    japaneseTag: '名門一族屋敷・道場',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 8.9,
    fileName: 'Konoha_13_Walled_Clan_Compound',
    description:
      'Aristocratic Hyuga/Uchiha-style walled clan estate enclosed by tile-coped white plaster walls, a roofed kabukimon gatehouse, an inner dojo manor with wrap-around engawa veranda, and a sakura tree.',
  },
  {
    id: 'konohaIchirakuRamen',
    village: 'hiddenLeaf',
    title: 'Ichiraku Ramen Stand (一楽)',
    japaneseTag: 'ラーメン一楽',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 7.2,
    fileName: 'Konoha_14_Ichiraku_Ramen_Shop',
    description:
      'World-famous Ichiraku Ramen street shop featuring a slanted timber awning, split white noren curtain flaps, red counter with three red barstools and ramen bowls, red chochin lantern, and 一楽ラーメン signboard.',
  },
  {
    id: 'konohaBathhouseSento',
    village: 'hiddenLeaf',
    title: 'Konoha Hot Springs Sento (ゆ)',
    japaneseTag: '木ノ葉湯・銭湯',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 11.4,
    fileName: 'Konoha_15_Bathhouse_Sento',
    description:
      'Grand traditional Konoha public bathhouse with a broad green-tiled hipped roof, gabled entrance vestibule with ゆ noren and signboard, tall steaming brick boiler chimney, and outdoor rock-rimmed hot spring bath.',
  },
  {
    id: 'konohaPerimeterWall',
    village: 'hiddenLeaf',
    title: 'Fortified Konoha Wall & Pipe Rampart',
    japaneseTag: '木ノ葉防壁・配管城壁',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 8.6,
    fileName: 'Konoha_16_Perimeter_Pipe_Wall',
    description:
      'Heavy stone-and-plaster Konoha defensive rampart crowned by a timber-shingled sentry gallery and lined along the outer face with bundled dark-iron industrial utility pipes.',
  },
  {
    id: 'konohaMainGate',
    village: 'hiddenLeaf',
    title: 'Konoha あ / ん Main Village Gate',
    japaneseTag: '木ノ葉隠れの里・あうん大門',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 12.4,
    fileName: 'Konoha_17_Konoha_Main_Gate',
    description:
      'Canonical Konohagakure main entrance gatehouse featuring a sweeping golden-timber shingle roof, 忍 · Leaf Spiral · 忍 plaque, bundled dark-iron utility pipes, and animated green wooden doors painted with crimson あ and ん.',
    hasAnimatedParts: true,
  },
  {
    id: 'konohaWoodenBridge',
    village: 'hiddenLeaf',
    title: 'Naka River Covered Wooden Bridge',
    japaneseTag: '南賀川屋根付き木橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 7.5,
    fileName: 'Konoha_18_Naka_River_Bridge',
    description:
      'Traditional timber bridge spanning the flowing Naka River channel with stone abutment piers, vermilion handrails, a central red-tiled pavilion roof, and hanging paper lanterns.',
  },
  {
    id: 'konohaHospitalBuilding',
    village: 'hiddenLeaf',
    title: 'Konoha General Hospital',
    japaneseTag: '木ノ葉総合病院',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 13.2,
    fileName: 'Konoha_19_General_Hospital',
    description:
      'Multi-wing Konoha General Hospital featuring green tiled roofs, emergency entrance canopy, Fire crest medallion, and the iconic fenced rooftop terrace with twin elevated steel water tanks.',
    hasAnimatedParts: true,
  },
  {
    id: 'konohaDangoTeahouse',
    village: 'hiddenLeaf',
    title: 'Traditional Dango & Sweet Tea Shop',
    japaneseTag: '甘味処・三色だんご茶屋',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 6.7,
    fileName: 'Konoha_20_Dango_Teahouse',
    description:
      'Cozy green-roofed Konoha sweet shop featuring a slanted red veranda awning over red-cloth tea benches, noren doorway, giant decorative three-color Hanami dango skewer display, and signboard.',
  },
  {
    id: 'konohaYakinikuRestaurant',
    village: 'hiddenLeaf',
    title: 'Yakiniku Q BBQ Restaurant',
    japaneseTag: '焼肉Q・食事処',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 9.1,
    fileName: 'Konoha_21_Yakiniku_Q_Restaurant',
    description:
      'Two-story vermilion-and-timber Konoha BBQ dining hall with glowing shoji dining booths, twin smoking rooftop exhaust flues, hanging red chochin lanterns, and framed 焼肉 Q signboard.',
  },
  {
    id: 'konohaNinjaToolShop',
    village: 'hiddenLeaf',
    title: "Tenten's Ninja Tool & Scroll Armory",
    japaneseTag: '忍具・武器屋テンテン',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 8.4,
    fileName: 'Konoha_22_Ninja_Tool_Armory',
    description:
      'Fortified dark-slate-roofed shinobi weapon shop crowned by a giant decorative summoning scroll on the ridge, outdoor shuriken target stands, iron corner braces, and armory signboard.',
  },
  {
    id: 'konohaYamanakaFlowers',
    village: 'hiddenLeaf',
    title: 'Yamanaka Flower Shop (山中花店)',
    japaneseTag: '山中花店・温室',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 7.8,
    fileName: 'Konoha_23_Yamanaka_Flower_Shop',
    description:
      'Two-story green-roofed floral boutique with an attached illuminated glass greenhouse conservatory, tiered wooden outdoor flower stands bursting with pink blossoms, and 山中花店 signboard.',
  },
  {
    id: 'konohaNakaShrine',
    village: 'hiddenLeaf',
    title: 'Naka Shrine & Vermilion Torii',
    japaneseTag: '南賀ノ神社・朱鳥居',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 9.0,
    fileName: 'Konoha_24_Naka_Shrine_Torii',
    description:
      'Sacred Konoha shrine hall raised on a two-tier stone podium over the secret clan tablet chamber, approached through a freestanding vermilion Shinto Torii gate and twin stone lanterns.',
  },
  {
    id: 'konohaUtilityOverpass',
    village: 'hiddenLeaf',
    title: 'Elevated Street Overpass & Pipe Arch',
    japaneseTag: '木ノ葉高架歩道・配管橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Konoha_25_Street_Utility_Overpass',
    description:
      'Elevated Konoha street crossing supported by twin red-roofed masonry stair towers, spanning an 8m road opening with a vermilion-railed timber skywalk and overhead iron steam pipes.',
  },
  {
    id: 'konohaForestOfDeathTree',
    village: 'hiddenLeaf',
    title: 'Giant Forest of Death Tree & Gate',
    japaneseTag: '死の森・第四十四演習場',
    category: 'props',
    gridW: 2,
    gridD: 2,
    heightM: 18.3,
    fileName: 'Konoha_26_Forest_Of_Death_Tree',
    description:
      'Colossal ancient Training Ground 44 tree with five radiating buttress roots, a thick horizontal shinobi leaping branch, multi-tier green canopy, and a perimeter security gate with warning plaque.',
  },
  {
    id: 'konohaIzakayaTavern',
    village: 'hiddenLeaf',
    title: 'Konoha Night-Lantern Izakaya Tavern',
    japaneseTag: '居酒屋・木ノ葉亭',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 9.3,
    fileName: 'Konoha_27_Izakaya_Tavern',
    description:
      'Two-story vermilion-and-timber Konoha shinobi tavern hung with five glowing red chochin paper lanterns under the front eaves, stacked straw-bound komodaru sake barrels, an outdoor drinking table, and 居酒屋・木ノ葉 signboard.',
  },
  {
    id: 'konohaBookstoreScrollShop',
    village: 'hiddenLeaf',
    title: 'Konoha Bookstore & Scroll Shop',
    japaneseTag: '木ノ葉書房・巻物処',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 8.4,
    fileName: 'Konoha_28_Bookstore_Scroll_Shop',
    description:
      'Two-story cobalt-blue kawara-roofed Konoha literary shop featuring slanted outdoor wooden book display racks lined with colorful novel spines, a glazed ceramic scroll barrel holding rolled jutsu scrolls, and 木ノ葉書房 signboard.',
  },
  {
    id: 'konohaGeneralStoreMarket',
    village: 'hiddenLeaf',
    title: 'Konoha Grocer & Corner General Store',
    japaneseTag: '木ノ葉青果・雑貨店',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 8.5,
    fileName: 'Konoha_29_General_Store_Market',
    description:
      'Bustling Konoha neighborhood market store with green-and-vermilion tiled eaves, stepped wooden produce crates overflowing with cabbages, red apples, and grain sacks, a wooden checkout counter, and 木ノ葉青果・雑貨 signboard.',
  },
  {
    id: 'konohaTattooTeaParlor',
    village: 'hiddenLeaf',
    title: 'Grand Merchant Arcade & Tea Guildhall',
    japaneseTag: '木ノ葉商業組合・大茶楼',
    category: 'commercial',
    gridW: 2,
    gridD: 2,
    heightM: 11.9,
    fileName: 'Konoha_30_Grand_Merchant_Arcade',
    description:
      'Monumental U-shaped two-story Konoha commercial guildhall crowned by twin green-tiled side wings, a central octagonal cupola spire, wrap-around second-floor timber gallery, hanging red banners, and 木ノ葉商業組合 signboard.',
    hasAnimatedParts: true,
  },
  {
    id: 'konohaCornerBalconyHouse',
    village: 'hiddenLeaf',
    title: 'Corner Wrap-Around Balcony House',
    japaneseTag: '角地木造回廊住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 9.0,
    fileName: 'Konoha_31_Corner_Balcony_House',
    description:
      'Two-story Konoha corner townhouse featuring an L-shaped cantilevered wooden second-floor balcony wrapping the south and east facades, green kawara-tile hipped roof, glowing shoji windows, and potted bonsai.',
  },
  {
    id: 'konohaRoofGardenTownhouse',
    village: 'hiddenLeaf',
    title: 'Rooftop-Terrace & Pergola Townhouse',
    japaneseTag: '屋上庭園付き忍住宅',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 9.2,
    fileName: 'Konoha_32_Roof_Garden_Townhouse',
    description:
      'Asymmetric Konoha shinobi residence pairing a two-story vermilion-roofed living wing with an elevated fenced wooden rooftop garden terrace, timber pergola trellis, and a blossoming rooftop tree.',
  },
  {
    id: 'konohaCylindricalLoftHouse',
    village: 'hiddenLeaf',
    title: 'Cylindrical Turret Loft House',
    japaneseTag: '円筒矢倉付き住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 11.1,
    fileName: 'Konoha_33_Cylindrical_Loft_House',
    description:
      'Signature Konoha hybrid home combining a rectangular two-story blue-roofed plaster house with an attached three-story cylindrical watch-turret bedroom loft crowned by a conical vermilion roof and utility pipe bundle.',
  },
  {
    id: 'konohaCourtyardGardenVilla',
    village: 'hiddenLeaf',
    title: 'Shoin Courtyard Garden & Koi Villa',
    japaneseTag: '書院造・中庭鯉池邸宅',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 9.3,
    fileName: 'Konoha_34_Courtyard_Garden_Villa',
    description:
      'Refined L-shaped two-story Jōnin manor with cobalt-blue tiled roofs embracing a walled courtyard garden with a turquoise koi pond, arched red wooden footbridge, blossoming sakura tree, and stone lantern.',
  },
  {
    id: 'konohaSakuraMapleGrove',
    village: 'hiddenLeaf',
    title: 'Sakura & Leaf Park Foliage Pack',
    japaneseTag: '桜並木・公園植栽パック',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 7.5,
    fileName: 'Konoha_35_Sakura_Maple_Grove',
    description:
      'Stone-curbed Konoha park grove uniting a blossoming pink cherry-blossom sakura tree, two lush Land of Fire foliage trees, fallen blossom petals, cedar park bench, and carved stone toro lantern.',
  },
  {
    id: 'konohaBambooGardenSet',
    village: 'hiddenLeaf',
    title: 'Bamboo Grove & Village Well Pack',
    japaneseTag: '竹林・井戸と鹿威し',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.2,
    fileName: 'Konoha_36_Bamboo_Grove_Well',
    description:
      'Clustered segmented emerald bamboo stalks with leaf tufts backing a timber-roofed stone water well (ido), bamboo fence (takegaki), stepping stones, and water basin.',
  },
  {
    id: 'konohaStreetUtilityProps',
    village: 'hiddenLeaf',
    title: 'Konoha Street Pole & Notice Board',
    japaneseTag: '木ノ葉電柱・掲示板小物',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Konoha_37_Street_Pole_Notice_Board',
    description:
      'Iconic Konoha street furniture pack with a cedar utility pole & transformer drum, bundled iron street pipe stand, roofed wooden mission notice board (keijiban), bench, and red lantern post.',
  },
  {
    id: 'konohaFestivalStallProps',
    village: 'hiddenLeaf',
    title: 'Yatai Market Cart & Sake Barrels',
    japaneseTag: '屋台荷車・菰樽セット',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 4.0,
    fileName: 'Konoha_38_Market_Cart_Lanterns',
    description:
      'Two-wheeled Konoha yatai vendor cart hung with crimson noren & glowing chochin lanterns alongside stacked straw-bound komodaru sake barrels, produce crates, and potted pine.',
  },
  {
    id: 'konohaUchihaClanHQ',
    village: 'hiddenLeaf',
    title: 'Uchiha Clan HQ & Military Police Compound',
    japaneseTag: 'うちは一族本部・警務部隊',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 11.4,
    fileName: 'Konoha_39_Uchiha_Clan_HQ_Compound',
    description:
      'Iconic Konoha Military Police & Uchiha Clan compound walled in white stucco and charcoal slate tiles, featuring the red-and-white uchiwa fan crest over the main gate and tiered headquarters roof, kunai target wall, crimson lanterns, and autumn maple courtyard.',
  },
  {
    id: 'konohaHyugaClanHQ',
    village: 'hiddenLeaf',
    title: 'Hyūga Clan Main House Estate & Gentle Fist Dojo',
    japaneseTag: '日向一族本家・柔拳道場',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 10.8,
    fileName: 'Konoha_40_Hyuga_Clan_HQ_Estate',
    description:
      'Serene aristocratic Hyūga Main House estate & Gentle Fist training dojo with warm hinoki timber engawa verandas, carved Eight Trigrams 64-Palms stone mandala courtyard, twin makiwara strike posts, bamboo water-basin garden, and pale lavender-gold crest.',
  },
  {
    id: 'konohaUzumakiClanHQ',
    village: 'hiddenLeaf',
    title: 'Uzumaki Clan Fūinjutsu Sanctum & Whirlpool Shrine HQ',
    japaneseTag: 'うずまき一族封印堂・渦潮本部',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 12.2,
    fileName: 'Konoha_41_Uzumaki_Clan_HQ_Sanctum',
    description:
      'Vermilion-lacquered Uzumaki Clan Sealing Arts sanctum & whirlpool shrine encircled by a turquoise koi moat, arched crimson torii bridge, giant Uzushiogakure crimson spiral crest medallions, scroll offering altars, and autumn Japanese maple.',
  },
  // ==========================================================================
  // SHINOBI WILDS (INTER-VILLAGE OPEN-WORLD TRAVERSAL KIT / 忍界街道) — 24 PIECES
  // ==========================================================================
  {
    id: 'wildsFiveNationsCrossroads',
    village: 'shinobiWilds',
    title: 'Five-Nation Compass Crossroads',
    japaneseTag: '五大国街道辻・羅針盤塔',
    category: 'explorationLocations',
    gridW: 3,
    gridD: 3,
    heightM: 22.4,
    fileName: 'Wilds_01_Five_Nations_Crossroads',
    description:
      'Monumental circular inter-village crossroads plaza crowned by a soaring octagonal stone Compass Obelisk, five radiating directional steles and road aprons pointing toward Konoha, Suna, Kumo, Kiri, and Iwa, bronze road braziers, and frontier pines.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsValleyOfTheEndWaterfall',
    village: 'shinobiWilds',
    title: 'Waterfall Gorge & Guardian Cliffs',
    japaneseTag: '大滝渓谷・断崖絶壁',
    category: 'explorationLocations',
    gridW: 3,
    gridD: 2,
    heightM: 22.8,
    fileName: 'Wilds_02_Valley_Of_The_End_Gorge',
    description:
      'Twin towering stratified canyon escarpments framing a roaring multi-tier white-water waterfall cascade plunging into an emerald river basin with mist plumes, monumental carved shinobi cliff pillars, and cliff-top pine groves.',
  },
  {
    id: 'wildsHiddenToriiTeleportShrine',
    village: 'shinobiWilds',
    title: 'Waterfall Grotto & Torii Teleport Shrine',
    japaneseTag: '秘境滝壺・鳥居転移祠',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 11.4,
    fileName: 'Wilds_03_Torii_Teleport_Grotto',
    description:
      'Secluded mossy cliff-and-waterfall grotto framing a weathered vermilion Shinto Torii gate behind an illuminated cyan Chakra Teleport Waypoint Pedestal, carved seal rings, stone lanterns, and cascading side falls.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsSummonMountWaystation',
    village: 'shinobiWilds',
    title: 'Toad Summon Overlook & Waystation',
    japaneseTag: '口寄せ蝦蟇・騎乗展望台',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 9.2,
    fileName: 'Wilds_04_Toad_Summon_Waystation',
    description:
      'Highland cliff promontory for inter-village summon travel featuring a sculpted giant Toad Summon guardian statue & saddled mounting platform, unfurled Summoning Contract Scroll stele, timber hitching posts, and meadow pines.',
  },
  {
    id: 'wildsGlideLaunchCliff',
    village: 'shinobiWilds',
    title: 'Glider Launch Cliff & Wind Ledge',
    japaneseTag: '滑空発着崖・上昇気流台',
    category: 'rocks',
    gridW: 2,
    gridD: 2,
    heightM: 14.8,
    fileName: 'Wilds_05_Glider_Launch_Escarpment',
    description:
      'Verticality traversal escarpment with a cantilevered timber-and-stone shinobi glider launch ramp jutting over the valley, twin bamboo-and-canvas shinobi wing gliders on a readiness rack, wind streamers, and climbing ledges.',
  },
  {
    id: 'wildsChakraDashGrappleCrag',
    village: 'shinobiWilds',
    title: 'Chakra-Dash Wall & Grapple Spire',
    japaneseTag: 'チャクラ走壁・鉤縄岩峰',
    category: 'rocks',
    gridW: 2,
    gridD: 1,
    heightM: 15.6,
    fileName: 'Wilds_06_Grapple_Chakra_Cliff',
    description:
      'Sheer striated cliff face scored with glowing cyan chakra-sprint footpath runes up the vertical rock wall, jutting rope-bound cedar grapple-hook crossbeams with iron rings at three heights, and an upper lookout ledge.',
  },
  {
    id: 'wildsSwitchbackMountainPass',
    village: 'shinobiWilds',
    title: 'Switchback Cliff Road & Biome Pass',
    japaneseTag: '九十九折山道・国境坂',
    category: 'roads',
    gridW: 2,
    gridD: 2,
    heightM: 11.8,
    fileName: 'Wilds_07_Switchback_Cliff_Road',
    description:
      'Two-tier switchback mountain highway ramp connecting low river valleys to high village plateaus with battered stone retaining walls, timber guardrails, stone mileposts, and alpine/meadow border flora.',
  },
  {
    id: 'wildsRiverRapidsBasin',
    village: 'shinobiWilds',
    title: 'River Rapids & Chakra Stepping Ford',
    japaneseTag: '大河急流・飛び石浅瀬',
    category: 'water',
    gridW: 2,
    gridD: 2,
    heightM: 4.8,
    fileName: 'Wilds_08_River_Rapids_Basin',
    description:
      'Central valley river channel with rocky canyon banks, turquoise water with white-water rapids foam, mossy chakra-dash stepping boulders across the current, riverside reeds, and driftwood logs.',
  },
  {
    id: 'wildsWayfarerCampRest',
    village: 'shinobiWilds',
    title: 'Wayfarer Lodge & Campfire Shelter',
    japaneseTag: '旅忍宿舎・野営小屋',
    category: 'wildernessBuildings',
    gridW: 1,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Wilds_09_Shinobi_Wayfarer_Lodge',
    description:
      'Timber-and-stone wilderness traveler lodge along the inter-village highway featuring a mossy gabled roof, covered front veranda, warm hearth lantern, outdoor stone campfire ring with log seats, and hitching rail.',
  },
  {
    id: 'wildsForestLookoutHermitage',
    village: 'shinobiWilds',
    title: 'Highland Ranger House & Overlook',
    japaneseTag: '山守番屋・見晴らし庵',
    category: 'wildernessBuildings',
    gridW: 1,
    gridD: 1,
    heightM: 8.8,
    fileName: 'Wilds_10_Cliffside_Ranger_House',
    description:
      'Two-story stone-and-cedar mountain trailkeeper residence perched on a rock plinth with a wrap-around wooden observation gallery, forest-green tiled roof, stacked firewood, and regional trail map board.',
  },
  {
    id: 'wildsBorderNomadHomestead',
    village: 'shinobiWilds',
    title: 'Crossroads Courtyard Rest Inn',
    japaneseTag: '街道旅籠・中庭宿',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 8.2,
    fileName: 'Wilds_11_Frontier_Courtyard_Inn',
    description:
      'Two-bay frontier roadside rest house combining a warm plaster guest wing, timber mount-and-hound stable awning, stone drinking trough, supply crates, and glowing entrance chochin lanterns.',
  },
  {
    id: 'wildsHighwayTeaHouse',
    village: 'shinobiWilds',
    title: "Roadside Dango & Traveler's Tea Stop",
    japaneseTag: '街道茶屋・一服処',
    category: 'wildernessBuildings',
    gridW: 1,
    gridD: 1,
    heightM: 7.2,
    fileName: 'Wilds_12_Highway_Roadside_Teahouse',
    description:
      'Classic inter-village highway teahouse with a tiled-and-thatched eave, crimson sun umbrella, red-cloth traveler benches, steaming iron tea kettle hearth, and five-village distance milestone.',
  },
  {
    id: 'wildsCaravanSupplyOutpost',
    village: 'shinobiWilds',
    title: 'Five-Nation Caravan Trade Post',
    japaneseTag: '五国隊商交易所',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 8.4,
    fileName: 'Wilds_13_Caravan_Trade_Bazaar',
    description:
      'Inter-village merchant trading post with a timber cargo hall, striped bazaar awning, wooden merchant wagon, stacked jutsu scroll & kunai crates, and five-nation trade pennants.',
  },
  {
    id: 'wildsSummonMountStables',
    village: 'shinobiWilds',
    title: 'Summon Mount & Ninja-Hound Stables',
    japaneseTag: '忍犬・騎乗獣厩舎',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 7.8,
    fileName: 'Wilds_14_Summon_Hound_Stables',
    description:
      'Timber-truss mount livery barn for open-world riding summons and ninja hounds, featuring dual padded stalls, saddle & harness racks, feed barrels, stone water trough, and training paddock.',
  },
  {
    id: 'wildsRidgeWatchtowerRuins',
    village: 'shinobiWilds',
    title: 'Highland Ridge Watchtower & Ruins',
    japaneseTag: '峠の古見張り塔・遺跡',
    category: 'explorationLocations',
    gridW: 1,
    gridD: 1,
    heightM: 14.6,
    fileName: 'Wilds_15_Ridge_Watchtower_Spire',
    description:
      'Tall weathered stone-and-timber frontier watchtower spire rising from mossy ancient ruined archway columns with a cantilevered lookout gallery, rope ladder, and summit signal brazier.',
  },
  {
    id: 'wildsBorderCheckpointFort',
    village: 'shinobiWilds',
    title: 'Five-Nation Border Checkpoint Fort',
    japaneseTag: '国境関所・警備砦',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 1,
    heightM: 10.6,
    fileName: 'Wilds_16_Frontier_Border_Bastion',
    description:
      'Fortified stone-and-timber frontier customs garrison flanked by twin cylindrical watch drums, inspection veranda, shinobi weapon racks, and allied nation banners.',
  },
  {
    id: 'wildsBountyExchangePost',
    village: 'shinobiWilds',
    title: 'Wilderness Side-Quest & Bounty Post',
    japaneseTag: '懸賞金・探索依頼所',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 1,
    heightM: 8.8,
    fileName: 'Wilds_17_Wilderness_Bounty_Station',
    description:
      'Secluded stone-built open-world encounter & side-quest guild station with a roofed bingo-book bounty notice board, iron-barred strongroom door, lantern brackets, and supply alcoves.',
  },
  {
    id: 'wildsCanyonViaductBridge',
    village: 'shinobiWilds',
    title: 'Grand Canyon Multi-Arch Viaduct',
    japaneseTag: '大渓谷三連石造高架橋',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 11.2,
    fileName: 'Wilds_18_Canyon_Viaduct_Aqueduct',
    description:
      'Monumental three-arch stone-and-timber canyon viaduct bridge spanning deep valley gorges with stepped masonry piers, timber-truss upper roadway deck, iron railings, and bridgehead braziers.',
  },
  {
    id: 'wildsGreatTreeTrunkBridge',
    village: 'shinobiWilds',
    title: 'Fallen Giant-Tree & Branch Bridge',
    japaneseTag: '巨木丸太橋・枝渡り路',
    category: 'forests',
    gridW: 2,
    gridD: 1,
    heightM: 7.6,
    fileName: 'Wilds_19_Shinobi_Leaping_Tree_Bridge',
    description:
      'Ancient moss-draped giant redwood trunk spanning a rocky ravine paired with an elevated horizontal shinobi branch-leaping bough, rope handrails, and forest ferns.',
  },
  {
    id: 'wildsFrontierTollGate',
    village: 'shinobiWilds',
    title: 'Great Nation Border Arch Gate',
    japaneseTag: '五大国境大関門',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 12.2,
    fileName: 'Wilds_20_Nation_Border_Arch_Gate',
    description:
      'Monumental stone-and-vermilion timber border gatehouse straddling the inter-village highway with animated sliding iron-bound barrier doors, elevated guard catwalk, and 道 frontier crest.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsMeadowGrasslandTrail',
    village: 'shinobiWilds',
    title: 'Wind-Swept Meadow & Forest Trail Pack',
    japaneseTag: '草原街道・風吹く野原',
    category: 'forests',
    gridW: 2,
    gridD: 1,
    heightM: 7.6,
    fileName: 'Wilds_21_Meadow_Grassland_Trail',
    description:
      'Rolling green open-world meadow hillside cut by a winding dirt shinobi path, dense wind-swept tall grass clusters, wildflowers, mossy cliff boulders, and twin tall frontier pines.',
  },
  {
    id: 'wildsTeleportWaypointShrineProp',
    village: 'shinobiWilds',
    title: 'Chakra Teleport Pedestal & Torii Kit',
    japaneseTag: '転移石碑・道標鳥居',
    category: 'shinobiProps',
    gridW: 1,
    gridD: 1,
    heightM: 5.6,
    fileName: 'Wilds_22_Chakra_Teleport_Pedestal',
    description:
      'Fast-travel Chakra Teleport Waypoint Pedestal with glowing cyan rune core framed by a mossy trailside vermilion Torii arch, carved directional milepost, and twin stone lanterns.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsBiomeBorderTransitionPack',
    village: 'shinobiWilds',
    title: 'Five-Biome Transition Rock & Flora Pack',
    japaneseTag: '五国植生境界パック',
    category: 'rocks',
    gridW: 2,
    gridD: 1,
    heightM: 8.2,
    fileName: 'Wilds_23_Biome_Transition_Outcrop',
    description:
      'Seamless biome-blending frontier tile uniting Konoha broadleaf canopy, Suna golden sandstone & agave, Iwa stratified red canyon crags, Kumo alpine pine, and Kiri misty karst reeds.',
  },
  {
    id: 'wildsShinobiCampAndSignpostKit',
    village: 'shinobiWilds',
    title: 'Five-Village Signpost & Campfire Kit',
    japaneseTag: '五里道標・野営焚火セット',
    category: 'shinobiProps',
    gridW: 1,
    gridD: 1,
    heightM: 5.2,
    fileName: 'Wilds_24_Trail_Signpost_Camp_Kit',
    description:
      'Multi-arm wooden directional signpost pointing to Konoha, Suna, Kumo, Kiri, and Iwa beside a glowing stone campfire cooking tripod, shinobi bedrolls, supply packs, and a mount hitching post.',
  },
  {
    id: 'wildsJinchurikiSealAltar',
    village: 'shinobiWilds',
    title: 'Tailed-Beast Sealing Altar & Monoliths',
    japaneseTag: '尾獣封印祭壇・五封結界石柱',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 13.4,
    fileName: 'Wilds_25_Ancient_Tailed_Beast_Altar',
    description:
      'Ancient circular sealing sanctuary ringed by five towering chakra-engraved barrier monoliths, a stepped ritual dais with glowing cyan-and-gold Uzumaki sealing rings, shimenawa sacred ropes, and frontier pines.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsHotSpringGrottoOnset',
    village: 'shinobiWilds',
    title: 'Wilderness Hot Spring & Steam Grotto',
    japaneseTag: '秘湯温泉郷・湯煙岩風呂',
    category: 'water',
    gridW: 2,
    gridD: 2,
    heightM: 10.2,
    fileName: 'Wilds_26_Wilderness_Hot_Spring_Grotto',
    description:
      'Secluded open-world stamina-recovery hot spring grotto with stepped volcanic boulder mineral pools, rising steam plumes, bamboo shishi-odoshi water spout, red-roofed changing pavilion, and autumn foliage.',
  },
  {
    id: 'wildsCanyonZiplineTower',
    village: 'shinobiWilds',
    title: 'Canyon Zipline & Wire-Slide Relay Spire',
    japaneseTag: '渓谷滑降索・鋼線中継高櫓',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 15.2,
    fileName: 'Wilds_27_Canyon_Zipline_Relay_Spire',
    description:
      'Twin cliffside timber-and-stone verticality relay towers linked by high-tension shinobi wire-slide cables, iron pulley wheels, cantilevered launch decks, and red wind-direction banners.',
  },
  {
    id: 'wildsBambooThicketRavine',
    village: 'shinobiWilds',
    title: 'Giant Bamboo Forest & Leaping Ravine',
    japaneseTag: '大竹林渓谷・忍び飛躍路',
    category: 'forests',
    gridW: 2,
    gridD: 2,
    heightM: 11.4,
    fileName: 'Wilds_28_Giant_Bamboo_Forest_Pass',
    description:
      'Dense towering moso-bamboo forest pass flanking a sunken flagstone trail with elevated bamboo leaping cross-beams, mossy river boulders, and a wayside stone lantern.',
  },
  {
    id: 'wildsSunkenRuinsBattlefield',
    village: 'shinobiWilds',
    title: 'Ancient Battlefield Ruins & Cenotaph',
    japaneseTag: '古戦場跡・慰霊碑と崩落門',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 9.6,
    fileName: 'Wilds_29_Ancient_Shinobi_Battlefield_Ruins',
    description:
      'Weathered Great Shinobi War battlefield plaza centered on a carved black-granite Memorial Stone (Irei-hi), shattered stone fortress arches, half-buried giant kunai relics, and wildflower turf.',
  },
  {
    id: 'wildsHerbalistApothecaryHut',
    village: 'shinobiWilds',
    title: 'Forest Herbalist & Antidote Cottage',
    japaneseTag: '薬師の山小屋・薬草乾燥棚',
    category: 'wildernessBuildings',
    gridW: 1,
    gridD: 1,
    heightM: 7.8,
    fileName: 'Wilds_30_Forest_Herbalist_Apothecary',
    description:
      'Woodland medicinal apothecary lodge with a mossy green hipped roof, timber herb-drying racks, mortar-and-pestle stone counter, glazed antidote jars, and raised herb garden beds.',
  },
  {
    id: 'wildsFerrymanPierBoathouse',
    village: 'shinobiWilds',
    title: 'River Ferryman Boathouse & Skiff Pier',
    japaneseTag: '渡し守の舟屋・渓流桟橋',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 8.0,
    fileName: 'Wilds_31_River_Ferryman_Boathouse_Pier',
    description:
      'Stilted riverside ferryman lodge and timber dock jutting over turquoise river shallows with a moored wooden shinobi river skiff, dual oars, hemp mooring bollards, and hanging dock lanterns.',
  },
  {
    id: 'wildsBlacksmithForgeOutpost',
    village: 'shinobiWilds',
    title: 'Roadside Kunai & Blade Blacksmith Forge',
    japaneseTag: '街道鍛冶屋・苦無研磨所',
    category: 'smallSettlements',
    gridW: 1,
    gridD: 1,
    heightM: 7.6,
    fileName: 'Wilds_32_Roadside_Kunai_Blacksmith_Forge',
    description:
      'Open-front frontier weapon smithy with a stone furnace chimney, glowing ember forge hearth, iron anvil on an oak block, quenching barrel, and timber racks of forged kunai and tanto blades.',
  },
  {
    id: 'wildsScrollCourierRelayStation',
    village: 'shinobiWilds',
    title: 'Messenger Hawk Aviary & Courier Post',
    japaneseTag: '伝書鷹舎・機密巻物中継所',
    category: 'smallSettlements',
    gridW: 2,
    gridD: 1,
    heightM: 10.4,
    fileName: 'Wilds_33_Hawk_Messenger_Courier_Post',
    description:
      'Two-story inter-village intelligence & scroll relay post crowned by an octagonal timber hawk-roost dovecote tower with wooden flight perches, scroll pigeonholes, and blue kawara-tile eaves.',
  },
  {
    id: 'wildsAnbuFieldHideout',
    village: 'shinobiWilds',
    title: 'Camouflaged ANBU Cliffside Recon Bunker',
    japaneseTag: '暗部潜伏壕・擬装岩砦',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 1,
    heightM: 8.6,
    fileName: 'Wilds_34_Camouflaged_Anbu_Rock_Bunker',
    description:
      'Hollowed sandstone cliff crag concealing a reinforced dark-iron and timber ANBU Black Ops field bunker with armored observation slits, concealed rock door, and rooftop signal mast.',
  },
  {
    id: 'wildsBanditAmbushStockade',
    village: 'shinobiWilds',
    title: 'Rogue-Ninja Bandit Ambush Stockade',
    japaneseTag: '抜け忍野盗砦・丸太防壁',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 1,
    heightM: 9.4,
    fileName: 'Wilds_35_Rogue_Ninja_Bandit_Stockade',
    description:
      'Open-world enemy camp fortified with sharpened cedar-log palisades, angled chevaux-de-frise timber spikes, elevated archer lookout tower, bronze alarm gong, and looted supply chests.',
  },
  {
    id: 'wildsRopeSuspensionBridge',
    village: 'shinobiWilds',
    title: 'High-Altitude Rope & Plank Bridge',
    japaneseTag: '絶壁吊り橋・麻縄木道',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 7.8,
    fileName: 'Wilds_36_High_Altitude_Rope_Bridge',
    description:
      'Swaying canyon suspension bridge strung between twin stone-and-timber cliffside anchor pylons with catenary hemp main cables, vertical rope hangers, weathered timber deck planks, and wind streamers.',
  },
  {
    id: 'wildsKunaiTargetTrainingClearing',
    village: 'shinobiWilds',
    title: 'Wilderness Kunai Target & Training Posts',
    japaneseTag: '野外修練場・丸太的と木人',
    category: 'shinobiProps',
    gridW: 1,
    gridD: 1,
    heightM: 5.4,
    fileName: 'Wilds_37_Wilderness_Training_Target_Post',
    description:
      'Roadside shinobi training clearing featuring three rope-bound cedar striking posts (makiwara) with painted bullseye targets, a pivoting wooden wing-chun sparring dummy, and weapon rack.',
  },
  {
    id: 'wildsWaysideJizoShrinePack',
    village: 'shinobiWilds',
    title: 'Wayside Jizō Statues & Milepost Shrine',
    japaneseTag: '道祖神・地蔵尊と一里塚',
    category: 'roads',
    gridW: 1,
    gridD: 1,
    heightM: 5.6,
    fileName: 'Wilds_38_Wayside_Jizo_Statues_Milepost',
    description:
      'Traditional country-roadside traveler shrine housing three carved stone Jizō guardian statues wearing red bibs under a mossy timber shelter roof, paired with an engraved distance milepost and stone lantern.',
  },
  // CATEGORY 1 — FORESTS & VEGETATION EXPANSION
  {
    id: 'wildsAncientTwistedBanyanTree',
    village: 'shinobiWilds',
    title: 'Twisted Ancient Banyan & Broadleaf Canopy',
    japaneseTag: '千年古木・捻じれ大樹と蔓',
    category: 'forests',
    gridW: 2,
    gridD: 2,
    heightM: 10.6,
    fileName: 'Wilds_39_Ancient_Twisted_Banyan_Tree',
    description:
      'Colossal twisted ancient broadleaf tree with flaring buttress roots, hollow bark alcove, hanging vine curtains, companion broadleaf & sapling, toadstool clusters, and rainforest ferns.',
  },
  {
    id: 'wildsSakuraBlossomWoods',
    village: 'shinobiWilds',
    title: 'Cherry Blossom & Tall Thin Sapling Grove',
    japaneseTag: '桜並木・若木と花びら林',
    category: 'forests',
    gridW: 2,
    gridD: 1,
    heightM: 8.8,
    fileName: 'Wilds_40_Sakura_Blossom_And_Sapling_Grove',
    description:
      'Pastel pink blooming sakura trees paired with tall slender woodland trees, young saplings, fallen blossom petal drifts, wildflower bushes, and tall meadow grass clusters.',
  },
  {
    id: 'wildsHollowDeadwoodLogPack',
    village: 'shinobiWilds',
    title: 'Hollow Trunk, Deadwood & Fallen Log Clearing',
    japaneseTag: '枯れ木・空洞切株と倒木',
    category: 'forests',
    gridW: 2,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Wilds_41_Hollow_Deadwood_And_Fallen_Log',
    description:
      'Weathered standing dead tree with bare forked branches alongside a walk-in hollow mossy tree stump, moss-capped fallen log, red toadstool mushroom clusters, and forest ferns.',
  },
  {
    id: 'wildsDenseBambooStalkGrove',
    village: 'shinobiWilds',
    title: 'Dense Bamboo Stalks & Underbrush Cluster',
    japaneseTag: '孟宗竹群・密生竹林パック',
    category: 'forests',
    gridW: 1,
    gridD: 1,
    heightM: 8.6,
    fileName: 'Wilds_42_Dense_Bamboo_Stalk_Grove',
    description:
      'Multi-height green bamboo culm cluster with sculpted node rings, feathered leaf sprays, young bamboo shoots, mossy river stones, and woodland ferns.',
  },
  {
    id: 'wildsForestUndergrowthFloraPack',
    village: 'shinobiWilds',
    title: 'Wildflower, Fern, Vine & Mushroom Flora Pack',
    japaneseTag: '下草植物・藤棚と茸群生',
    category: 'forests',
    gridW: 1,
    gridD: 1,
    heightM: 4.6,
    fileName: 'Wilds_43_Undergrowth_Flora_And_Vine_Trellis',
    description:
      'Comprehensive ground-cover botanical kit featuring a timber hanging-vine trellis, spotted toadstool mushroom clusters, rainforest fern rosettes, flowering shrubs, tall reeds, and grass.',
  },
  // CATEGORY 2 — ROCKS & TERRAIN EXPANSION
  {
    id: 'wildsNaturalStoneArchCrag',
    village: 'shinobiWilds',
    title: 'Natural Rock Arch & Mossy Overhang Crag',
    japaneseTag: '天然石門・苔むす岩アーチ',
    category: 'rocks',
    gridW: 2,
    gridD: 1,
    heightM: 9.2,
    fileName: 'Wilds_44_Natural_Stone_Arch_Crag',
    description:
      'Natural weathered rock arch formation spanning a flagstone stepping-stone trail with mossy turf crown ledges, strata rock shelves, and cliff-top pine.',
  },
  {
    id: 'wildsCavernMouthCliffside',
    village: 'shinobiWilds',
    title: 'Large Cave Entrance & Layered Cliff Wall',
    japaneseTag: '大洞窟入口・成層岩壁',
    category: 'rocks',
    gridW: 2,
    gridD: 2,
    heightM: 9.8,
    fileName: 'Wilds_45_Large_Cave_Entrance_Cliff',
    description:
      'Massive stratified cliff massif with a recessed dark cavern mouth, overhanging mossy rock brow, secondary side cave grotto, stone approach slabs, and trailside lantern.',
  },
  {
    id: 'wildsMossyBoulderOutcropPack',
    village: 'shinobiWilds',
    title: 'Mossy Boulders, Stepping Stones & Rock Pillar',
    japaneseTag: '苔岩群・石柱と飛び石',
    category: 'rocks',
    gridW: 2,
    gridD: 1,
    heightM: 6.4,
    fileName: 'Wilds_46_Mossy_Boulders_And_Stone_Pillar_Pack',
    description:
      'Modular rock decoration kit combining a tall stone pillar spire, split broken rock formation, large/medium/small mossy boulders, and flat stepping stones.',
  },
  {
    id: 'wildsRavineCliffOverhangWall',
    village: 'shinobiWilds',
    title: 'Steep Ravine Wall & Mountain Peak Ledge',
    japaneseTag: '渓谷断崖・岩棚オーバーハング',
    category: 'rocks',
    gridW: 2,
    gridD: 1,
    heightM: 10.8,
    fileName: 'Wilds_47_Ravine_Cliff_Overhang_Wall',
    description:
      'Twin mountain peak crags flanking a narrow ravine cleft with cantilevered rocky cliff overhangs, mossy turf ledges, and high-altitude pine.',
  },
  // CATEGORY 3 — ROADS & BRIDGES EXPANSION
  {
    id: 'wildsModularDirtRoadJunctions',
    village: 'shinobiWilds',
    title: 'Dirt Road Crossroads, T-Junction & Curve Kit',
    japaneseTag: '分岐土道・十字路と縄柵',
    category: 'roads',
    gridW: 2,
    gridD: 2,
    heightM: 4.8,
    fileName: 'Wilds_48_Modular_Dirt_Road_Crossroads_Kit',
    description:
      'Modular dirt road intersection combining four-way, T-junction, and straight trail segments with rope-and-post railings, a four-arm directional signpost, and roadside stone lantern.',
  },
  {
    id: 'wildsStoneStairsMountainTrail',
    village: 'shinobiWilds',
    title: 'Steep Stone Stairs & Mountain Trail Fences',
    japaneseTag: '山岳石段・木階段と路傍灯籠',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 6.8,
    fileName: 'Wilds_49_Steep_Stone_Stairs_And_Mountain_Trail',
    description:
      'Carved masonry mountain stairway with stepped stone cheek walls, upper cliff landing with lantern and pine, and rustic wooden trail stairs.',
  },
  {
    id: 'wildsArchedStoneFootbridge',
    village: 'shinobiWilds',
    title: 'Single-Span Stone Arch Bridge & Parapets',
    japaneseTag: '石造太鼓橋・アーチ石橋',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 5.8,
    fileName: 'Wilds_50_Arched_Stone_Footbridge',
    description:
      'Classic bowed cobblestone arch bridge with radial voussoir blocks, stone bank abutments, low masonry parapets, and carved bridgehead newel posts.',
  },
  {
    id: 'wildsTimberFootbridgeAndBrokenSpan',
    village: 'shinobiWilds',
    title: 'Wooden Footbridge & Broken Ravine Span',
    japaneseTag: '木造太鼓橋・崩落吊り橋',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 5.4,
    fileName: 'Wilds_51_Timber_Footbridge_And_Broken_Span',
    description:
      'Arched timber plank footbridge with post-and-rail handrails paired alongside a collapsed broken ravine bridge span for shinobi jump traversal.',
  },
  {
    id: 'wildsRoadsideCheckpointAndTorii',
    village: 'shinobiWilds',
    title: 'Small Border Checkpoint, Banner Gate & Torii',
    japaneseTag: '小関所門・忍旗ゲートと鳥居',
    category: 'roads',
    gridW: 2,
    gridD: 1,
    heightM: 6.6,
    fileName: 'Wilds_52_Roadside_Checkpoint_Banner_Gate_And_Torii',
    description:
      'Roadside timber shinobi checkpoint gate hung with twin red target banners paired with a vermilion Shinto Torii arch and stone road lanterns.',
  },
  // CATEGORY 4 — WATER & RIVERS EXPANSION
  {
    id: 'wildsMeanderingRiverStreamBend',
    village: 'shinobiWilds',
    title: 'Curved River Bend, Stream & Stepping Ford',
    japaneseTag: '蛇行渓流・浅瀬と飛び石',
    category: 'water',
    gridW: 2,
    gridD: 2,
    heightM: 4.6,
    fileName: 'Wilds_53_Curved_River_Bend_And_Stream',
    description:
      'S-curved meandering river channel with shallow and deep turquoise water layers, flat river stepping stones, mossy river boulders, and cattail reed tussocks.',
  },
  {
    id: 'wildsCascadeWaterfallPool',
    village: 'shinobiWilds',
    title: 'Layered Cliff Waterfall, Plunge Pool & Dam',
    japaneseTag: '二段滝と滝壺・木石堰堤',
    category: 'water',
    gridW: 2,
    gridD: 2,
    heightM: 9.4,
    fileName: 'Wilds_54_Layered_Cliff_Waterfall_And_Pool',
    description:
      'Mossy cliff waterfall plunging into a circular turquoise pool with foaming splash rings, a timber-and-stone spillway weir dam, and flank pine trees.',
  },
  {
    id: 'wildsRusticWaterwheelMillPond',
    village: 'shinobiWilds',
    title: 'Wooden Waterwheel, Flume & Lily Pond',
    japaneseTag: '水車小屋水路・睡蓮の池',
    category: 'water',
    gridW: 2,
    gridD: 1,
    heightM: 6.8,
    fileName: 'Wilds_55_Wooden_Waterwheel_And_Lily_Pond',
    description:
      'Eight-spoke wooden paddle waterwheel turning inside a stone millrace channel alongside a tranquil pond dotted with V-notched lily pads, lotus blossoms, and reeds.',
  },
  {
    id: 'wildsLakeshoreFishingPierDock',
    village: 'shinobiWilds',
    title: 'Lakeshore Wooden Dock & Fishing Platform',
    japaneseTag: '湖畔木桟橋・釣り台と提灯竿',
    category: 'water',
    gridW: 2,
    gridD: 1,
    heightM: 5.2,
    fileName: 'Wilds_56_Lakeshore_Wooden_Dock_And_Fishing_Pier',
    description:
      'Timber-pile lakeshore pier and fishing deck jutting from a grassy bank into shallow water with a tall hanging lantern pole, wicker fish baskets, and shoreline reeds.',
  },
  // CATEGORY 5 — WILDERNESS BUILDINGS EXPANSION
  {
    id: 'wildsTimberWatchtowerLookout',
    village: 'shinobiWilds',
    title: 'Tall X-Braced Timber Wilderness Watchtower',
    japaneseTag: '木造高見張り櫓・筋交い監視塔',
    category: 'wildernessBuildings',
    gridW: 1,
    gridD: 1,
    heightM: 11.4,
    fileName: 'Wilds_57_Tall_Timber_Wilderness_Watchtower',
    description:
      'Three-tier open timber lattice watchtower with diagonal X-bracing struts, intermediate decks, upper guard balcony, and hipped shingle roof.',
  },
  {
    id: 'wildsHunterAndFishingStiltCabins',
    village: 'shinobiWilds',
    title: 'Wilderness Hunter Cabin & Stilt Fishing Hut',
    japaneseTag: '猟師丸太小屋・高床式釣り小屋',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Wilds_58_Hunter_Cabin_And_Stilt_Fishing_Hut',
    description:
      'Rustic timber hunter lodge on a stone plinth paired with an elevated stilt fishing cabin featuring a wooden wrap-around deck and access stairs.',
  },
  {
    id: 'wildsAbandonedRuinedTempleShrine',
    village: 'shinobiWilds',
    title: 'Overgrown Ruined Temple & Abandoned Shrine',
    japaneseTag: '廃寺遺跡・朽ちた社と鳥居',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 8.2,
    fileName: 'Wilds_59_Overgrown_Ruined_Temple_And_Shrine',
    description:
      'Weathered stone temple ruin with exposed timber roof rafters and collapsed eaves beside a mossy vermilion Torii gate, stone lantern, and ancient broadleaf tree.',
  },
  {
    id: 'wildsMineHeadframeAndStorageShed',
    village: 'shinobiWilds',
    title: 'Timber Mine Entrance, Ore Cart & Storage Shed',
    japaneseTag: '鉱山坑口・トロッコ軌道と倉庫',
    category: 'wildernessBuildings',
    gridW: 2,
    gridD: 1,
    heightM: 7.6,
    fileName: 'Wilds_60_Timber_Mine_Entrance_And_Storage_Shed',
    description:
      'Rocky hillock pierced by a heavy timber-shored mine tunnel entrance with iron rail tracks and an ore cart alongside a pitched-roof wooden storage shed.',
  },
  // CATEGORY 6 — SHINOBI PROPS EXPANSION
  {
    id: 'wildsShinobiTrainingDummiesAndLogs',
    village: 'shinobiWilds',
    title: 'Wing-Chun Peg Post, Straw Dummies & Hanging Log',
    japaneseTag: '木人椿・藁人形と吊り丸太',
    category: 'shinobiProps',
    gridW: 2,
    gridD: 1,
    heightM: 5.6,
    fileName: 'Wilds_61_Shinobi_Training_Dummies_And_Hanging_Log',
    description:
      'Complete shinobi training prop lineup featuring a pegged Wing-Chun strike post, canvas and straw sparring dummies, a suspended swinging log on a timber gantry, and shuriken targets.',
  },
  {
    id: 'wildsSealingScrollsAndMemorialStones',
    village: 'shinobiWilds',
    title: 'Sealing Scroll Stand, Chakra Stone & Memorial',
    japaneseTag: '封印巻物架・チャクラ石碑と護符岩',
    category: 'shinobiProps',
    gridW: 1,
    gridD: 1,
    heightM: 5.4,
    fileName: 'Wilds_62_Sealing_Scroll_Stand_And_Memorial_Stele',
    description:
      'Timber frame suspending an unrolled spiral sealing scroll alongside a carved granite shinobi memorial stele with glowing chakra core, explosive-tag rock, and scroll container.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsExplosiveTagTrapAndKunaiTree',
    village: 'shinobiWilds',
    title: 'Explosive-Tag Wire Trap & Kunai-Struck Tree',
    japaneseTag: '起爆札ワイヤー罠・苦無標的樹',
    category: 'shinobiProps',
    gridW: 1,
    gridD: 1,
    heightM: 6.8,
    fileName: 'Wilds_63_Explosive_Tag_Trap_And_Kunai_Tree',
    description:
      'Scarred training tree with three forged kunai embedded in the bark paired with a taut shinobi tripwire trap hung with crimson paper explosive tags (kibaku fuda).',
  },
  {
    id: 'wildsShinobiTentAndSupplyCrates',
    village: 'shinobiWilds',
    title: 'Peaked Shinobi Field Tent, Campfire & Crates',
    japaneseTag: '忍野営天幕・焚火と補給木箱',
    category: 'shinobiProps',
    gridW: 2,
    gridD: 1,
    heightM: 5.8,
    fileName: 'Wilds_64_Shinobi_Field_Tent_Campfire_And_Crates',
    description:
      'Peaked canvas shinobi expedition tent, stone-ring campfire with glowing embers, four-post thatched sun shelter, and stacked wooden ninja supply crates.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsBrokenSummonAltarAndSecretHatch',
    village: 'shinobiWilds',
    title: 'Broken Summoning Platform, Secret Hatch & Graves',
    japaneseTag: '崩壊口寄せ陣・地下秘密扉と墓標',
    category: 'shinobiProps',
    gridW: 2,
    gridD: 1,
    heightM: 6.2,
    fileName: 'Wilds_65_Broken_Summon_Altar_And_Secret_Hatch',
    description:
      'Cracked circular stone summoning platform with glowing cyan rune ring and broken pillars beside an iron-bound underground bunker hatch, hidden treasure chest, and ninja gravestones.',
    hasAnimatedParts: true,
  },
  // CATEGORY 7 — EXPLORATION LOCATIONS EXPANSION
  {
    id: 'wildsForestToriiShrineGrove',
    village: 'shinobiWilds',
    title: 'Sacred Forest Torii Shrine & Bamboo Trail',
    japaneseTag: '鎮守の森・朱塗り大鳥居と竹林参道',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 10.2,
    fileName: 'Wilds_66_Sacred_Forest_Torii_Shrine_Grove',
    description:
      'Complete forest shrine exploration destination on an elevated mossy rock island featuring a winding dirt trail, vermilion Torii gate, twin stone lanterns, bamboo stalks, and sakura tree.',
  },
  {
    id: 'wildsUndergroundLabSecretEntrance',
    village: 'shinobiWilds',
    title: 'Hidden Underground Laboratory Entrance & Bunker',
    japaneseTag: '地下研究所秘密入口・装甲鉄扉',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 9.6,
    fileName: 'Wilds_67_Underground_Laboratory_Secret_Entrance',
    description:
      'Camouflaged hollow cliff bunker concealing a heavy iron blast door with glowing cyan observation slit, twin iron ventilation stacks, and an ancient root-wrapped tree on the summit.',
    hasAnimatedParts: true,
  },
  {
    id: 'wildsMountainMonasteryAndCemetery',
    village: 'shinobiWilds',
    title: 'Mountain Summit Monastery & Forgotten Cemetery',
    japaneseTag: '山岳寺院・古墓地と石段参道',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 12.6,
    fileName: 'Wilds_68_Mountain_Monastery_And_Forgotten_Cemetery',
    description:
      'Elevated cliffside temple sanctuary with vermilion hipped roof and monumental stone stairway overlooking a quiet shinobi cemetery terrace with memorial headstones and stone lanterns.',
  },
  {
    id: 'wildsRogueNinjaStockadeCamp',
    village: 'shinobiWilds',
    title: 'Rogue-Ninja Fortified Cliff & Cave Hideout',
    japaneseTag: '抜け忍要塞野営地・洞窟陣幕と監視櫓',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 10.8,
    fileName: 'Wilds_69_Rogue_Ninja_Fortified_Cliff_And_Cave_Hideout',
    description:
      'Complete bandit & rogue-ninja fortress enclosure with sharpened log palisade walls, elevated wooden watchtower, cliffside cave shelter with field tent, central campfire, and red clan banners.',
    hasAnimatedParts: true,
  },
  // CATEGORY 8 — SMALL SETTLEMENTS EXPANSION
  {
    id: 'wildsTerracedFarmhouseAndCrops',
    village: 'shinobiWilds',
    title: 'Small Farming Settlement, Farmhouse & Crop Rows',
    japaneseTag: '開拓農村・農家と段々畑',
    category: 'smallSettlements',
    gridW: 2,
    gridD: 2,
    heightM: 7.8,
    fileName: 'Wilds_70_Small_Farming_Settlement_And_Crop_Rows',
    description:
      'Rural country farmhouse with warm plaster walls and dark timber hipped roof paired with five fenced vegetable crop furrows, flowering produce rows, and an orchard tree.',
  },
  {
    id: 'wildsMinorVillageTwoStoryInnAndShop',
    village: 'shinobiWilds',
    title: 'Two-Story Settlement Inn, Balcony & Skybridge',
    japaneseTag: '小里二階建旅籠・渡り廊下と商店',
    category: 'smallSettlements',
    gridW: 2,
    gridD: 1,
    heightM: 9.4,
    fileName: 'Wilds_71_Minor_Village_Two_Story_Inn_And_Skybridge',
    description:
      'Modular minor-settlement two-story inn with wrap-around wooden balcony linked by an overhead timber skybridge to a neighboring two-story restaurant with crimson noren curtain.',
  },
  {
    id: 'wildsMinorVillageAdminAndGuardhouse',
    village: 'shinobiWilds',
    title: 'Settlement Administrative Hall, Dojo & Guardhouse',
    japaneseTag: '小里行政館・修練道場と警備詰所',
    category: 'smallSettlements',
    gridW: 2,
    gridD: 1,
    heightM: 9.6,
    fileName: 'Wilds_72_Settlement_Admin_Hall_And_Guardhouse',
    description:
      'Minor shinobi settlement administrative hall and training dojo topped by a rooftop lookout cupola alongside a two-story stone guardhouse with shuttered windows.',
  },
  {
    id: 'wildsModularWallsRoofsAndBalconiesKit',
    village: 'shinobiWilds',
    title: 'Modular Settlement Storehouse, Walls & Stairs',
    japaneseTag: '小里倉庫・外階段と城壁モジュール',
    category: 'smallSettlements',
    gridW: 2,
    gridD: 1,
    heightM: 7.2,
    fileName: 'Wilds_73_Modular_Settlement_Storehouse_And_Walls_Kit',
    description:
      'Stone-and-timber settlement warehouse with paneled double doors and exterior wooden stairs beside a tile-coped modular perimeter wall with gate doors and lantern.',
  },
  // CATEGORY 9 — REGIONAL VARIANTS EXPANSION (FIRE, WIND, EARTH, LIGHTNING, WATER COUNTRIES)
  {
    id: 'wildsFireCountryForestRiverOutpost',
    village: 'shinobiWilds',
    title: 'Fire Country Variant — Lush Forest & River Bridge',
    japaneseTag: '火の国仕様・緑森渓流と木橋',
    category: 'regionalVariants',
    gridW: 2,
    gridD: 2,
    heightM: 9.4,
    fileName: 'Wilds_74_Fire_Country_Forest_And_River_Variant',
    description:
      'Fire Country regional diorama combining lush green broadleaf and cherry blossom canopy, a cascading cliff waterfall, turquoise river channel, and arched wooden footbridge.',
  },
  {
    id: 'wildsWindCountryDesertDuneOasis',
    village: 'shinobiWilds',
    title: 'Wind Country Variant — Sandstone Arch & Desert Camp',
    japaneseTag: '風の国仕様・砂岩アーチと砂漠野営',
    category: 'regionalVariants',
    gridW: 2,
    gridD: 2,
    heightM: 9.2,
    fileName: 'Wilds_75_Wind_Country_Desert_Sandstone_Variant',
    description:
      'Wind Country regional variant featuring golden sand dunes, a wind-carved sandstone rock arch, weathered adobe dome ruin, canvas nomad tent, date palm, and desert agaves.',
  },
  {
    id: 'wildsEarthCountryRedRockCanyonPass',
    village: 'shinobiWilds',
    title: 'Earth Country Variant — Red-Rock Cliffs & Stairs',
    japaneseTag: '土の国仕様・赤岩渓谷と山岳石段',
    category: 'regionalVariants',
    gridW: 2,
    gridD: 2,
    heightM: 11.4,
    fileName: 'Wilds_76_Earth_Country_Red_Rock_Canyon_Variant',
    description:
      'Earth Country regional variant with twin stratified ochre canyon cliffs, a carved mountain stone stairway, high-altitude timber-and-rope bridge, and hardy canyon junipers.',
  },
  {
    id: 'wildsLightningCountryAlpineBridgeCrag',
    village: 'shinobiWilds',
    title: 'Lightning Country Variant — Alpine Crags & Rope Span',
    japaneseTag: '雷の国仕様・高山雲海と吊り橋',
    category: 'regionalVariants',
    gridW: 2,
    gridD: 2,
    heightM: 12.8,
    fileName: 'Wilds_77_Lightning_Country_Alpine_Bridge_Variant',
    description:
      'Lightning Country regional variant showcasing twin high-altitude granite spires wrapped in drifting cloud banks, a swaying suspension plank bridge, and alpine pines.',
  },
  {
    id: 'wildsWaterCountryMistyIslandPier',
    village: 'shinobiWilds',
    title: 'Water Country Variant — Coastal Karst Island & Dock',
    japaneseTag: '水の国仕様・霧島滝と木桟橋',
    category: 'regionalVariants',
    gridW: 2,
    gridD: 2,
    heightM: 9.6,
    fileName: 'Wilds_78_Water_Country_Misty_Island_And_Pier_Variant',
    description:
      'Water Country regional variant featuring a misty coastal karst island in a turquoise lagoon with a cliff waterfall, wooden boat dock, shoreline Torii gate, and cattail reeds.',
  },
  {
    id: 'wildsAnimatedKoiLotusPond',
    village: 'shinobiWilds',
    title: 'Animated Koi Pond & Bamboo Shishi-Odoshi',
    japaneseTag: '錦鯉の蓮池と鹿威し庭園',
    category: 'water',
    gridW: 2,
    gridD: 2,
    heightM: 5.4,
    hasAnimatedParts: true,
    fileName: 'Wilds_79_Animated_Koi_Lotus_Pond',
    description:
      'Tranquil pastel garden lagoon populated by five animated swimming Nishikigoi koi fish with wagging forked tails, expanding water ripples, lotus blooms, tilting bamboo shishi-odoshi fountain, stepping stones, vermilion railing, and sakura shade.',
  },
  {
    id: 'wildsGrandSummoningScrollSanctum',
    village: 'shinobiWilds',
    title: 'Stylized Summoning Scrolls & Seal Pedestal',
    japaneseTag: '口寄せ大巻物と封印台座',
    category: 'shinobiProps',
    gridW: 1,
    gridD: 1,
    heightM: 5.6,
    hasAnimatedParts: true,
    fileName: 'Wilds_80_Stylized_Summoning_Scroll_Sanctum',
    description:
      'Octagonal sandstone Kuchiyose summoning dais featuring a glowing pastel-cyan seal ring, giant S-curved unfurled parchment scroll with vermilion rollers, rotating levitating scroll on a chakra pillar, five-element scroll rack, and sakura sapling.',
  },
  {
    id: 'wildsLayeredMossyKarstRockFormations',
    village: 'shinobiWilds',
    title: 'Stratified Mossy Rock Spires & Quartz Outcrop',
    japaneseTag: '地層奇岩・水晶露頭と苔石積',
    category: 'rocks',
    gridW: 2,
    gridD: 1,
    heightM: 8.4,
    fileName: 'Wilds_81_Detailed_Stratified_Rock_Formations',
    description:
      'Three distinct anime-pastel rock formations: a cantilevered stratified sandstone hoodoo crowned with cliffside niwaki pine, a split boulder sprouting seafoam and rose-quartz crystal prisms, and a mossy grotto ledge topped with a five-stone Zen cairn.',
  },
  {
    id: 'wildsWoodlandSpiritFoxShrineClearing',
    village: 'shinobiWilds',
    title: 'Woodland Foxes, Hollow Stump & Butterfly Glade',
    japaneseTag: '森狐の巣株と蝶の野草地',
    category: 'forests',
    gridW: 2,
    gridD: 1,
    heightM: 6.8,
    hasAnimatedParts: true,
    fileName: 'Wilds_82_Woodland_Fox_And_Wildlife_Glade',
    description:
      'Sunlit pastel woodland glade with an ancient buttressed hollow cedar den, sculpted adult and cub kitsune foxes with swaying plume tails, a fallen birch log with a perched songbird, wildflower shrubs, and fluttering pastel butterflies.',
  },
  {
    id: 'wildsCraneHeronReedMarshSanctuary',
    village: 'shinobiWilds',
    title: 'Pastel Lotus Marsh, Cranes & Dragonfly Reeds',
    japaneseTag: '丹頂鶴の蓮湿地と亀の流木',
    category: 'water',
    gridW: 2,
    gridD: 1,
    heightM: 6.2,
    hasAnimatedParts: true,
    fileName: 'Wilds_83_Woodland_Crane_Marsh_And_Pond',
    description:
      'Serene turquoise reed marsh featuring a pair of sculpted animated Japanese Red-Crowned Cranes wading among ripples, two basking pond turtles on mossy driftwood, a timber boardwalk lantern pier, miniature Suijin water shrine, and bamboo grove.',
  },
  {
    id: 'wildsForestDeerSpiritClearingAndRunestone',
    village: 'shinobiWilds',
    title: 'Woodland Stag, Ancient Runestone & Firefly Grove',
    japaneseTag: '森の牡鹿と注連縄霊石の聖域',
    category: 'explorationLocations',
    gridW: 2,
    gridD: 2,
    heightM: 7.8,
    hasAnimatedParts: true,
    fileName: 'Wilds_84_Forest_Stag_And_Runestone_Grove',
    description:
      'Enchanted spring woodland clearing uniting a sculpted antlered forest stag, a moss-draped shinobi chakra runestone bound with golden shimenawa straw rope and glowing cyan seal, a scroll offering table, and pulsing golden firefly lantern posts.',
  },
  // =========================================================================
  // SHINOBI ARSENAL & INTERIORS KIT (30 PIECES: WEAPONS, PICKUPS & ROOMS)
  // =========================================================================
  {
    id: 'arsenalKunaiSet',
    village: 'shinobiArsenal',
    title: 'Standard & Flying Raijin Kunai Set',
    japaneseTag: '苦無・飛雷神クナイ',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.5,
    fileName: 'Arsenal_01_Standard_And_Flying_Raijin_Kunai_Set',
    description:
      'Standalone beveled leaf-blade standard kunai paired with a tri-prong Flying Raijin marked kunai, crimson pommel cord, and leather thigh holster.',
  },
  {
    id: 'arsenalShurikenSet',
    village: 'shinobiArsenal',
    title: 'Four-Point & Pinwheel Shuriken Pack',
    japaneseTag: '手裏剣セット',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.08,
    fileName: 'Arsenal_02_FourPoint_And_Pinwheel_Shuriken_Pack',
    description:
      'Sculpted steel four-point throwing stars, curved pinwheel shuriken with brass rivet hubs, compact spare stars, and a cloth shinobi belt pouch.',
  },
  {
    id: 'arsenalFumaShuriken',
    village: 'shinobiArsenal',
    title: 'Giant Collapsible Fūma Shuriken',
    japaneseTag: '風魔手裏剣',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.72,
    hasAnimatedParts: true,
    fileName: 'Arsenal_03_Giant_Collapsible_Fuma_Shuriken',
    description:
      'Oversized four-curved-blade Fūma windmill shuriken with central brass pivot hub, folding lock pins, and fuller spine grooves.',
  },
  {
    id: 'arsenalExplosiveTagBundle',
    village: 'shinobiArsenal',
    title: 'Explosive Tags (Kibaku Fuda) & Armed Kunai',
    japaneseTag: '起爆札・起爆クナイ',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.38,
    hasAnimatedParts: true,
    fileName: 'Arsenal_04_Explosive_Tags_And_Armed_Kunai',
    description:
      'Organically curved red-bordered Kibaku Fuda explosive tags and indigo sealing tags on a wooden easel, hemp-tied spare stack, paper-bomb tripwire strip, and an armed kunai wrapped in a burning fuse tag.',
  },
  {
    id: 'arsenalSmokeFlashBombs',
    village: 'shinobiArsenal',
    title: 'Smoke Bombs & Flash Pellets Kit',
    japaneseTag: '煙玉・閃光玉',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 0.78,
    fileName: 'Arsenal_05_Smoke_Bombs_And_Flash_Pellets',
    description:
      'Twine-bound ceramic shinobi smoke spheres alongside steel-and-brass flashbang canisters with glowing amber vent rings and pull pins.',
  },
  {
    id: 'arsenalChakraBlades',
    village: 'shinobiArsenal',
    title: 'Twin Trench-Knife Chakra Blades',
    japaneseTag: 'チャクラ刀（双剣）',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.24,
    hasAnimatedParts: true,
    fileName: 'Arsenal_06_Twin_Trench_Chakra_Blades',
    description:
      'Matched knuckle-guard trench knives with four finger rings, sculpted steel crescent blades, and pulsing cyan wind-chakra aura edges.',
  },
  {
    id: 'arsenalTantoKatanaSet',
    village: 'shinobiArsenal',
    title: 'ANBU Tantō & Shinobi Katana Set',
    japaneseTag: '暗部短刀・忍刀',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.0,
    fileName: 'Arsenal_07_ANBU_Tanto_And_Shinobi_Katana_Set',
    description:
      'Long shinobi katana and straight-blade ANBU tantō with diamond-wrapped hilts, brass tsuba guards, and lacquered scabbards on a two-tier rack.',
  },
  {
    id: 'arsenalPuppetGear',
    village: 'shinobiArsenal',
    title: 'Hidden Sand Combat Puppet & Chakra Threads',
    japaneseTag: '傀儡人形・チャクラの糸',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.98,
    hasAnimatedParts: true,
    fileName: 'Arsenal_08_Sunagakure_Combat_Puppet_And_Chakra_Threads',
    description:
      'Articulated Sunagakure battle puppet with kunai-port chest hatch, wrist blades, glowing blue chakra control threads, overhead bar, and summoning scroll.',
  },
  {
    id: 'arsenalWireSpoolKit',
    village: 'shinobiArsenal',
    title: 'Shinobi Wire Spools & Grapple Hook Kit',
    japaneseTag: '操具・鋼線リール',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 0.78,
    fileName: 'Arsenal_09_Shinobi_Wire_Spools_And_Grapple_Hooks',
    description:
      'Brass-flanged metallic ninja wire reels wound with taut steel cord linked to a three-prong forged grappling hook.',
  },
  {
    id: 'arsenalHeadbandArmorGear',
    village: 'shinobiArsenal',
    title: 'Shinobi Headbands & Chūnin Flak Vest Pack',
    japaneseTag: '額当て・中忍ベスト',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.24,
    fileName: 'Arsenal_10_Shinobi_Headbands_And_Chunin_Vest_Gear',
    description:
      'Olive-green tactical Chūnin flak vest with scroll pockets and crimson spiral back crest paired with two riveted steel forehead-protector headbands.',
  },
  {
    id: 'arsenalSasukeKusanagiChokuto',
    village: 'shinobiArsenal',
    title: "Sasuke's Sword of Kusanagi (Chokutō & Chidori Edge)",
    japaneseTag: '草薙の剣・千鳥流し',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.24,
    hasAnimatedParts: true,
    fileName: 'Arsenal_19_Sasuke_Kusanagi_Chokuto_Sword',
    description:
      'Guardless straight-bladed black shirasaya Sword of Kusanagi crackling with animated Chidori Nagashi cyan lightning arcs alongside its matching white-lacquered Hebi variant and Uchiha crest stand.',
  },
  {
    id: 'arsenalKubikiribochoExecutionerBlade',
    village: 'shinobiArsenal',
    title: "Executioner's Broadsword (Kubikiribōchō)",
    japaneseTag: '断刀・首斬り包丁',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 2.08,
    fileName: 'Arsenal_20_Kubikiribocho_Executioner_Broadsword',
    description:
      'Iconic oversized Hidden Mist cleaver-style broadsword featuring its signature circular cutout hole, semicircular edge notch, iron spine rib, and cloth-wrapped two-handed grip on a reinforced rack.',
  },
  {
    id: 'arsenalWhiteFangAndKibaTwinBlades',
    village: 'shinobiArsenal',
    title: 'White Fang Chakra Sabre & Twin Lightning Blades',
    japaneseTag: '白光チャクラ刀・雷刀牙',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.34,
    hasAnimatedParts: true,
    fileName: 'Arsenal_21_White_Fang_And_Twin_Lightning_Blades',
    description:
      'Hatake White Light Chakra Sabre radiating a luminous white blade aura with crimson pommel tassel, paired on a two-tier stand with twin barbed Kiba lightning swords crackling with chakra arcs.',
  },
  {
    id: 'arsenalSamuraiOdachiAndWakizashiSet',
    village: 'shinobiArsenal',
    title: 'Shinobi Ōdachi Greatsword, Wakizashi & Sai Set',
    japaneseTag: '大太刀・脇差・釵セット',
    category: 'weapons',
    gridW: 1,
    gridD: 1,
    heightM: 1.48,
    fileName: 'Arsenal_22_Shinobi_Odachi_Wakizashi_And_Sai_Set',
    description:
      'Three-tier kenjutsu display featuring a sweeping curved Ōdachi greatsword with pierced brass tsuba, companion Wakizashi with lacquered scabbard, and a matched pair of forged steel shinobi Sai.',
  },
  {
    id: 'arsenalChakraStaminaOrbs',
    village: 'shinobiArsenal',
    title: 'Chakra & Stamina Recovery Orbs',
    japaneseTag: 'チャクラ・体力回復オーブ',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.9,
    hasAnimatedParts: true,
    fileName: 'Arsenal_11_Chakra_And_Stamina_Recovery_Orbs',
    description:
      'Animated cyan Chakra Spirit Orb and golden Stamina Vitality Orb hovering inside bronze lotus cradles with spinning orbital rings.',
  },
  {
    id: 'arsenalScrollPickups',
    village: 'shinobiArsenal',
    title: 'Jutsu, Quest & Summoning Scroll Pickups',
    japaneseTag: '秘術・任務・口寄せ巻物',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.94,
    hasAnimatedParts: true,
    fileName: 'Arsenal_12_Jutsu_Quest_And_Summoning_Scroll_Pickups',
    description:
      'Unfurled Summoning Contract Scroll with calligraphy rune matrix and brass paperweights alongside a giant crimson Forbidden Jutsu back-scroll, emerald Mission scroll, and twin Heaven/Earth Chūnin exam scrolls.',
  },
  {
    id: 'arsenalRamenRations',
    village: 'shinobiArsenal',
    title: 'Ichiraku Ramen Bowl & Shinobi Rations',
    japaneseTag: '一楽ラーメン・兵糧セット',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.56,
    fileName: 'Arsenal_13_Ichiraku_Ramen_Bowl_And_Shinobi_Rations',
    description:
      'Ceramic Ichiraku miso ramen bowl loaded with noodles, chāshū pork, pink narutomaki swirl, egg, nori, and chopsticks beside onigiri and bamboo canteen.',
  },
  {
    id: 'arsenalCraftingHerbsOre',
    village: 'shinobiArsenal',
    title: 'Medicinal Herbs & Chakra Crystal Ore',
    japaneseTag: '薬草籠・チャクラ鉱石',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.78,
    fileName: 'Arsenal_14_Medicinal_Herbs_And_Chakra_Crystal_Ore',
    description:
      'Faceted amethyst and cyan chakra crystal ore vein emerging from mossy granite paired with a woven basket of glowing healing herbs and berries.',
  },
  {
    id: 'arsenalRyoCoinPouches',
    village: 'shinobiArsenal',
    title: 'Ryō Gold Coins & Gama-Chan Toad Purse',
    japaneseTag: '両小判・ガマちゃん財布',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.64,
    fileName: 'Arsenal_15_Ryo_Gold_Coins_And_Toad_Purse',
    description:
      'Plump green Gama-chan toad coin purse with brass clasp alongside a tied Ryō money sack and stacked oval gold koban coins.',
  },
  {
    id: 'arsenalTreasureChests',
    village: 'shinobiArsenal',
    title: 'Shinobi Treasure Chests (Closed & Open)',
    japaneseTag: '忍宝箱（開閉セット）',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 1.18,
    hasAnimatedParts: true,
    fileName: 'Arsenal_16_Shinobi_Treasure_Chests_Closed_And_Open',
    description:
      'Paired iron-strapped cedar and crimson-lacquer loot chests showing both the latched closed state and open state brimming with gold, scrolls, and a glowing gem.',
  },
  {
    id: 'arsenalVillageEmblems',
    village: 'shinobiArsenal',
    title: 'Five Great Village Collectible Emblems',
    japaneseTag: '五大国コレクタブル紋章',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.72,
    hasAnimatedParts: true,
    fileName: 'Arsenal_17_Five_Great_Village_Collectible_Emblems',
    description:
      'Five enameled bronze-and-steel collectible village crest medallions representing Leaf, Sand, Cloud, Mist, and Stone with gentle bobbing hover.',
  },
  {
    id: 'arsenalSupplyDropCrate',
    village: 'shinobiArsenal',
    title: 'Breakable Supply Crate & Loot Jars',
    japaneseTag: '破壊可能木箱・戦利品壺',
    category: 'pickups',
    gridW: 1,
    gridD: 1,
    heightM: 0.94,
    fileName: 'Arsenal_18_Breakable_Supply_Crate_And_Loot_Jars',
    description:
      'Reinforced breakable shinobi supply crate with red stencil seal, terracotta loot jars, and spilled scroll and Ryō coin drops.',
  },
  {
    id: 'interiorKageOffice',
    village: 'shinobiArsenal',
    title: 'Kage Office Chamber (Desk & Map Room)',
    japaneseTag: '影の執務室（内部）',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    fileName: 'Interior_01_Kage_Office_Chamber',
    description:
      'Enterable cutaway Kage executive chamber with red-panel desk, stacked mission paperwork, ceremonial Kage hat, panoramic shōji windows, Five-Nation wall map, and scroll archives.',
  },
  {
    id: 'interiorMissionHall',
    village: 'shinobiArsenal',
    title: 'Mission Assignment Hall & Bounty Desk',
    japaneseTag: '任務受付所・手配書室',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 4.95,
    fileName: 'Interior_02_Mission_Assignment_Hall',
    description:
      'Cutaway shinobi mission hall featuring a long examiner desk with rank ledgers, wall-mounted S/A/B/C/D bounty noticeboard, scroll archives, squad benches, and briefing map stand.',
  },
  {
    id: 'interiorAcademyClassroom',
    village: 'shinobiArsenal',
    title: 'Shinobi Academy Tiered Classroom',
    japaneseTag: '忍者学校・階段教室',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 4.95,
    fileName: 'Interior_03_Shinobi_Academy_Classroom',
    description:
      'Three-tier wooden lecture classroom with student desks and benches, instructor podium, wide green chalkboard with chakra diagrams, and sunlit shōji windows.',
  },
  {
    id: 'interiorRamenTeahouse',
    village: 'shinobiArsenal',
    title: 'Ichiraku Ramen Counter & Teahouse Interior',
    japaneseTag: '一楽ラーメン・茶屋内部',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.35,
    fileName: 'Interior_04_Ichiraku_Ramen_And_Teahouse',
    description:
      'Warm cutaway Ichiraku cypress counter with 5 stools, crimson noren curtains, steaming broth cauldrons, menu plaques, and an adjacent tatami tea alcove.',
  },
  {
    id: 'interiorShinobiSafehouse',
    village: 'shinobiArsenal',
    title: 'Player Shinobi Apartment & Safehouse',
    japaneseTag: '忍アパート・隠れ家室',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    fileName: 'Interior_05_Player_Shinobi_Safehouse',
    description:
      'Cozy tatami player safehouse with blue-quilt futon bed, weapon and scroll maintenance desk, instant ramen cups, wooden wardrobe, kitchenette, and sunlit balcony doors.',
  },
  {
    id: 'interiorMedicalClinic',
    village: 'shinobiArsenal',
    title: 'Shinobi Hospital & Medical Clinic Room',
    japaneseTag: '木ノ葉病院・診療室',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.35,
    fileName: 'Interior_06_Shinobi_Hospital_Medical_Clinic',
    description:
      'Tiled clinic interior with two curtained recovery beds, chakra IV stands, glowing emerald healing diagnostic console, glass apothecary cabinet, and surgical cart.',
  },
  {
    id: 'interiorUndergroundLab',
    village: 'shinobiArsenal',
    title: 'Underground Laboratory Specimen Chamber',
    japaneseTag: '地下実験室・培養槽区画',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.2,
    hasAnimatedParts: true,
    fileName: 'Interior_07_Underground_Laboratory_Chamber',
    description:
      'Riveted concrete underground dungeon lab with four glowing cyan specimen containment tanks, animated crystal cores, armored conduit hoses, blast bulkhead door, and experiment table.',
  },
  {
    id: 'interiorRogueCaveTunnel',
    village: 'shinobiArsenal',
    title: 'Rogue-Ninja Cave Tunnel & Bandit Vault',
    japaneseTag: '抜け忍の洞窟坑道・アジト',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.3,
    hasAnimatedParts: true,
    fileName: 'Interior_08_Rogue_Ninja_Cave_Tunnel',
    description:
      'Carved subterranean bandit cavern framed by timber mine-prop beams, flickering iron wall torches, raid map table, stolen treasure chest, and contraband supply crates.',
  },
  {
    id: 'interiorAncientCryptVault',
    village: 'shinobiArsenal',
    title: 'Ancient Ruins & Shinobi Crypt Vault',
    japaneseTag: '古代封印遺跡・地下宝物庫',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.45,
    hasAnimatedParts: true,
    fileName: 'Interior_09_Ancient_Ruins_Crypt_Vault',
    description:
      'Mossy underground temple vault with four rune-etched guardian pillars, flickering braziers, hanging vines, concentric cyan sealing rings, and a levitating vault relic.',
  },
  {
    id: 'interiorTrainingDojo',
    village: 'shinobiArsenal',
    title: 'Shinobi Training Dojo & Sparring Hall',
    japaneseTag: '忍術道場・組手広間',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.18,
    fileName: 'Interior_10_Shinobi_Training_Dojo',
    description:
      'Polished cypress sparring hall with central crimson duel circle, kamidana calligraphy scroll alcove, twin wall weapon racks, wing-chun wooden post, and straw target dummy.',
  },
  {
    id: 'interiorModularRoomKit',
    village: 'shinobiArsenal',
    title: 'Modular Interior Wall, Tatami & Shōji Kit',
    japaneseTag: '内装モジュール壁・畳・障子',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    fileName: 'Interior_11_Modular_Wall_Tatami_And_Shoji_Kit',
    description:
      'Snap-ready modular interior construction pack with interchangeable tatami floor mats, hardwood floor tile, timber-framed plaster wall, sliding shōji screen, and noren doorway arch.',
  },
  {
    id: 'interiorModularFurniturePack',
    village: 'shinobiArsenal',
    title: 'Modular Desks, Scroll Shelves & Furnishings',
    japaneseTag: '内装家具・巻物棚パック',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.45,
    fileName: 'Interior_12_Modular_Desks_Scroll_Shelves_And_Furnishings',
    description:
      'Modular interior furnishing kit featuring a tall scroll archive shelf, scholar writing desk & chair, low chabudai tea table with zabuton cushions, gold byōbu screen, and andon lantern.',
  },
  // ==========================================================================
  // HIDDEN SAND (SUNAGAKURE) ENTERABLE INTERIORS — 4 ROOMS
  // ==========================================================================
  {
    id: 'interiorSunaKazekageOffice',
    village: 'shinobiArsenal',
    title: 'Kazekage Dome Office & Council Chamber',
    japaneseTag: '風影の執務室（砂隠れ内部）',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    fileName: 'Suna_Interior_01_Kazekage_Office_Chamber',
    description:
      'Enterable Sunagakure Kazekage chamber with adobe-plaster shell, arched desert porthole windows, 風 Wind crest, emerald-and-white Kazekage hat, sculpted Gaara sand gourd with crimson sash, and desert relief map table.',
  },
  {
    id: 'interiorSunaAcademyClassroom',
    village: 'shinobiArsenal',
    title: 'Sunagakure Academy & Puppetry Classroom',
    japaneseTag: '砂隠れ忍者学校・傀儡講義室',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.0,
    fileName: 'Suna_Interior_02_Sunagakure_Academy_Classroom',
    description:
      'Three-tier Hidden Sand lecture classroom with sandstone & cedar open-frame student desks, desert slate chalkboard, arched sun portholes, and an articulated Combat Puppet Teaching Mannequin on stage.',
  },
  {
    id: 'interiorSunaPuppetWorkshopHall',
    village: 'shinobiArsenal',
    title: 'Sand Mission Hall & Puppet Brigade Armory',
    japaneseTag: '砂隠れ任務所・傀儡工房広間',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    fileName: 'Suna_Interior_03_Puppet_Brigade_Workshop_Hall',
    description:
      'Sunagakure mission and Puppet Brigade workshop featuring a Wind-Corps bounty board, adobe mission desk, octagonal Puppet-Assembly Rigging Workbench with glowing cyan chakra-thread ring, and folding Tessen fan rack.',
  },
  {
    id: 'interiorSunaOasisTeahouseQuarters',
    village: 'shinobiArsenal',
    title: 'Sand Oasis Teahouse & Shinobi Quarters',
    japaneseTag: '砂漠オアシス茶屋・砂忍宿舎',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    fileName: 'Suna_Interior_04_Oasis_Teahouse_And_Quarters',
    description:
      'Cutaway Sunagakure oasis tea parlor and shinobi quarters with striped bazaar awning, emerald-topped adobe bar, brass samovar urn, 4-legged desert stools, and a saffron-carpeted sleeping alcove.',
  },
  // ==========================================================================
  // HIDDEN MIST (KIRIGAKURE) ENTERABLE INTERIORS — 4 ROOMS
  // ==========================================================================
  {
    id: 'interiorKiriMizukageOffice',
    village: 'shinobiArsenal',
    title: 'Mizukage Citadel Council & Mist Chamber',
    japaneseTag: '水影の執務室（霧隠れ内部）',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    fileName: 'Kiri_Interior_01_Mizukage_Office_Chamber',
    description:
      'Enterable Kirigakure Mizukage chamber with banded fortress concrete walls, indigo-and-plum cornices, 水 Water crest, indigo-and-white Mizukage hat, Water-Country archipelago naval map table, and fog beacon pillars.',
  },
  {
    id: 'interiorKiriAcademyClassroom',
    village: 'shinobiArsenal',
    title: 'Kirigakure Mist Academy & Swordsmanship Classroom',
    japaneseTag: '霧隠れ忍者学校・刀術階段教室',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.0,
    fileName: 'Kiri_Interior_02_Kirigakure_Academy_Classroom',
    description:
      'Three-tier Hidden Mist academy classroom with dark-iron and timber student desks, riveted steel chalkboard, misty porthole windows, and a Seven Ninja Swordsmen Greatsword Display Rack (Kubikiribōchō & Samehada replicas).',
  },
  {
    id: 'interiorKiriSwordsmenArmoryHall',
    village: 'shinobiArsenal',
    title: 'Mist ANBU Mission Hall & Seven Blades Armory',
    japaneseTag: '霧隠れ暗部任務所・忍刀七人衆武庫',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    fileName: 'Kiri_Interior_03_Swordsmen_Armory_And_Mission_Hall',
    description:
      'Kirigakure Hunter-Nin mission hall and armory featuring a bingo-book bounty wall, armored steel counter, and a sunken Indoor Water-Chakra Reflection Training Basin with stepping stones.',
  },
  {
    id: 'interiorKiriMistIzakayaQuarters',
    village: 'shinobiArsenal',
    title: 'Mist Canal Izakaya & Shinobi Quarters',
    japaneseTag: '霧の運河居酒屋・霧忍宿舎',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    fileName: 'Kiri_Interior_04_Mist_Izakaya_And_Quarters',
    description:
      'Cutaway Kirigakure canal tavern and shinobi quarters with teal noren curtains, coastal broth counter with steaming cauldrons and 4-legged stools, plus a raised tatami sleeping and weapon-care alcove.',
  },
  // ==========================================================================
  // HIDDEN CLOUD (KUMOGAKURE) ENTERABLE INTERIORS — 4 ROOMS
  // ==========================================================================
  {
    id: 'interiorKumoRaikageOffice',
    village: 'shinobiArsenal',
    title: 'Raikage Summit Office & Power Gym Chamber',
    japaneseTag: '雷影の執務室・鍛錬ジム（雲隠れ内部）',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    fileName: 'Kumo_Interior_01_Raikage_Office_And_Power_Gym',
    description:
      'Enterable Kumogakure Raikage chamber uniting a brushed-steel executive desk, 雷 Lightning crest, and gold-and-white Raikage hat with Ay’s canon office Power-Gym Zone featuring an Olympic iron barbell, triple weight plates, and heavy dumbbells.',
  },
  {
    id: 'interiorKumoAcademyClassroom',
    village: 'shinobiArsenal',
    title: 'Kumogakure Lightning Academy & Tactical Classroom',
    japaneseTag: '雲隠れ忍者学校・雷遁戦術教室',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.0,
    fileName: 'Kumo_Interior_02_Kumogakure_Academy_Classroom',
    description:
      'Three-tier Hidden Cloud academy classroom with brushed-steel and alpine timber desks, gold-trimmed tactical chalkboard, and twin glowing copper-and-gold Lightning-Chakra Induction Pylons flanking the lecture podium.',
  },
  {
    id: 'interiorKumoLightningArmoryHall',
    village: 'shinobiArsenal',
    title: 'Cloud Mission Command & Lightning Forge Hall',
    japaneseTag: '雲隠れ作戦司令室・雷刀武庫',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    fileName: 'Kumo_Interior_03_Mission_Command_And_Lightning_Armory',
    description:
      'Kumogakure military command hall with Allied Shinobi wall map, steel dispatch desk, and a circular Alpine Canyon Tactical War-Table topped with glowing golden peak markers.',
  },
  {
    id: 'interiorKumoCloudNoodleQuarters',
    village: 'shinobiArsenal',
    title: 'Cloud Alpine Noodle Bar & Shinobi Loft Quarters',
    japaneseTag: '雲嶺焼肉麺処・雲忍ロフト宿舎',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    fileName: 'Kumo_Interior_04_Alpine_Noodle_Bar_And_Quarters',
    description:
      'Cutaway Kumogakure mountain noodle & BBQ bar with riveted steel counter, glowing ember grill, crimson-cushioned 4-legged stools, and an adjacent cerulean-carpeted Cloud shinobi bedroom.',
  },
  // ==========================================================================
  // HIDDEN STONE (IWAGAKURE) ENTERABLE INTERIORS — 4 ROOMS
  // ==========================================================================
  {
    id: 'interiorIwaTsuchikageOffice',
    village: 'shinobiArsenal',
    title: 'Tsuchikage Monolith Council & Stone Chamber',
    japaneseTag: '土影の執務室（岩隠れ内部）',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    fileName: 'Iwa_Interior_01_Tsuchikage_Office_Chamber',
    description:
      'Enterable Iwagakure Tsuchikage chamber carved from stratified red canyon stone with terracotta cornices, 土 Earth crest, crimson-and-white Tsuchikage hat, Monolith Spire Relief Map Table, and cast-iron fire braziers.',
  },
  {
    id: 'interiorIwaAcademyClassroom',
    village: 'shinobiArsenal',
    title: 'Iwagakure Earth-Style Academy Classroom',
    japaneseTag: '岩隠れ忍者学校・土遁階段教室',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.0,
    fileName: 'Iwa_Interior_02_Iwagakure_Academy_Classroom',
    description:
      'Three-tier Hidden Stone academy classroom with carved stone-and-timber student desks, granite chalkboard, arched rock windows, and a sculpted Earth-Style Practice Monolith & Glowing Quartz Geode Specimen on stage.',
  },
  {
    id: 'interiorIwaExplosionForgeHall',
    village: 'shinobiArsenal',
    title: 'Stone Mission Guildhall & Explosion-Corps Kiln',
    japaneseTag: '岩隠れ任務組合・爆破部隊窯工房',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    fileName: 'Iwa_Interior_03_Explosion_Corps_Kiln_And_Guildhall',
    description:
      'Iwagakure mission guildhall and Explosion-Corps workshop featuring a canyon bounty board, stone guild counter, and a Beehive-Domed Terracotta Blast-Clay Kiln Furnace with glowing firebox and clay amphora jars.',
  },
  {
    id: 'interiorIwaStoneNoodleQuarters',
    village: 'shinobiArsenal',
    title: 'Stone Canyon Noodle Hearth & Shinobi Quarters',
    japaneseTag: '岩渓谷麺処・岩忍宿舎',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    fileName: 'Iwa_Interior_04_Canyon_Noodle_Hearth_And_Quarters',
    description:
      'Cutaway Iwagakure canyon noodle hearth and shinobi quarters with crimson noren flaps, strata-stone counter, 4-legged terracotta stools, and a crimson-quilted Stone shinobi sleeping and study room.',
  },
  // ==========================================================================
  // FIVE-VILLAGE RESIDENTIAL HOUSE INTERIORS & MODULAR HOME KITS — 15 PIECES
  // ==========================================================================
  {
    id: 'interiorKonohaHyugaClanEstate',
    village: 'shinobiArsenal',
    title: 'Hyūga / Founding Clan Shoin Estate & Engawa Hall',
    japaneseTag: '日向・名門一族書院造座敷・縁側',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    fileName: 'Konoha_Interior_07_Hyuga_Clan_Shoin_Estate_Hall',
    description:
      'Canon-inspired Konoha noble clan reception hall with 8-mat tatami grid, recessed tokonoma scroll and ikebana bonsai alcove, sliding shōji screens, polished cedar engawa veranda with stone lantern, and council chabudai.',
  },
  {
    id: 'interiorKonohaFamilyDiningKitchen',
    village: 'shinobiArsenal',
    title: 'Konoha Jōnin Family Home (Kotatsu & Kitchen)',
    japaneseTag: '木ノ葉上忍家庭・炬燵居間と台所',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    fileName: 'Konoha_Interior_08_Jonin_Family_Kotatsu_And_Kitchen',
    description:
      'Everyday Konoha family residence uniting a tatami living area with a quilted heated kotatsu table and mandarin bowl, stepped kaidan-dansu stair chest, domestic kitchen counter with rice cooker, and genkan shoe rack.',
  },
  {
    id: 'interiorKonohaResidentialModularKit',
    village: 'shinobiArsenal',
    title: 'Konoha Residential Modular House & Kotatsu Kit',
    japaneseTag: '木ノ葉住宅モジュール壁・襖・炬燵キット',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    hasAnimatedParts: true,
    fileName: 'Konoha_Interior_09_Residential_Modular_House_Kit',
    description:
      'Snap-ready Konoha residential construction pack featuring a tokonoma plaster wall module, cloud-painted fusuma sliding partition, kotatsu table with cushions, tansu drawer chest, and glowing andon lamp.',
  },
  {
    id: 'interiorSunaChiyoPuppeteerResidence',
    village: 'shinobiArsenal',
    title: 'Elder Chiyo & Ebizō Adobe Courtyard Residence',
    japaneseTag: 'チヨバア・エビゾウ邸（中庭水盤・傀儡居間）',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    fileName: 'Suna_Interior_05_Chiyo_Puppeteer_Courtyard_Residence',
    description:
      'Canon-inspired Sunagakure home of Grandmother Chiyo & Ebizō featuring curved-ribbed adobe walls, a sunken indoor evaporative cooling water basin with clay amphoras, Chiyo’s personal puppet-carving & antidote workbench, and desert kilim tea lounge.',
  },
  {
    id: 'interiorSunaAdobeDomeFamilyHome',
    village: 'shinobiArsenal',
    title: 'Sunagakure Adobe Dome Home & Windcatcher Hearth',
    japaneseTag: '砂隠れドーム住宅・風採り塔と粘土炉',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    fileName: 'Suna_Interior_06_Adobe_Dome_Family_Home',
    description:
      'Vernacular Hidden Sand family dwelling with a corner badgir windcatcher cooling shaft and porous zeer water jars, built-in adobe mastaba banquette with saffron bolsters, brass tea table, and beehive clay baking oven.',
  },
  {
    id: 'interiorSunaResidentialModularKit',
    village: 'shinobiArsenal',
    title: 'Sunagakure Adobe Residential Wall, Screen & Pottery Kit',
    japaneseTag: '砂隠れ住宅モジュール壁・格子衝立・水壺キット',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    hasAnimatedParts: true,
    fileName: 'Suna_Interior_07_Residential_Modular_House_Kit',
    description:
      'Modular Hidden Sand residential pack with an insulating porthole adobe wall section, carved mashrabiya lattice privacy screen, desert kilim rug and low table, and three glazed evaporative water amphoras.',
  },
  {
    id: 'interiorKiriStiltCanalHouse',
    village: 'shinobiArsenal',
    title: 'Kirigakure Stilted Canal Residence & Irori Hearth Hall',
    japaneseTag: '霧隠れ水上高床邸宅・囲炉裏と舟溜り',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    fileName: 'Kiri_Interior_05_Stilted_Canal_And_Irori_Residence',
    description:
      'Atmospheric Hidden Mist canal home featuring a central sunken stone irori charcoal hearth pit with ceiling-hung jizaikagi pot hook and iron stew kettle, plus an indoor covert boat-mooring canal dock well and mist wardrobe.',
  },
  {
    id: 'interiorKiriMistClanTownhouse',
    village: 'shinobiArsenal',
    title: 'Kirigakure Coastal Townhouse & Herbal Drying Loft',
    japaneseTag: '霧隠れ沿岸町家・薬草乾燥梁と暖炉',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    fileName: 'Kiri_Interior_06_Coastal_Townhouse_And_Hearth',
    description:
      'Damp-resistant Hidden Mist family residence heated by a corner cast-iron coastal stove with tall flue pipe, overhead rafters hung with drying kelp and medicinal mist herbs, dark cedar chabudai, and raised futon dais.',
  },
  {
    id: 'interiorKiriResidentialModularKit',
    village: 'shinobiArsenal',
    title: 'Kirigakure Stilt-Deck, Irori Hearth & Shutter Kit',
    japaneseTag: '霧隠れ住宅モジュール壁・囲炉裏・鎧戸キット',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    hasAnimatedParts: true,
    fileName: 'Kiri_Interior_07_Residential_Modular_House_Kit',
    description:
      'Modular Hidden Mist residential kit combining a banded concrete wall with louvered mist shutter, sunken irori charcoal hearth and stew kettle module, dark-timber room divider, and iron-bound sea chest.',
  },
  {
    id: 'interiorKumoAlpineTimberPenthouse',
    village: 'shinobiArsenal',
    title: 'Kumogakure High-Peak Timber & Steel Penthouse',
    japaneseTag: '雲隠れ高嶺ペントハウス・ロフト階段と暖炉',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    hasAnimatedParts: true,
    fileName: 'Kumo_Interior_05_Alpine_Timber_Penthouse_Residence',
    description:
      'Spacious high-altitude Hidden Cloud residence featuring an elevated mezzanine sleeping loft with timber-and-steel staircase, central cast-iron alpine stove with tall vertical exhaust flue, and brass cloud-sea telescope.',
  },
  {
    id: 'interiorKumoCloudShinobiLoftHome',
    village: 'shinobiArsenal',
    title: 'Kumogakure Cliffside Family Home & Training Den',
    japaneseTag: '雲隠れ断崖忍住宅・鍛錬ダンベルと韻律棚',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    fileName: 'Kumo_Interior_06_Cliffside_Shinobi_Loft_Home',
    description:
      'Sturdy Kumogakure shinobi home combining a steel-framed alpine sleeping platform, heated brazier dining table, kenjutsu & enka-rhyme scroll archive shelf, and personal iron dumbbell training mat.',
  },
  {
    id: 'interiorKumoResidentialModularKit',
    village: 'shinobiArsenal',
    title: 'Kumogakure Steel-Timber Residential Wall, Stair & Stove Kit',
    japaneseTag: '雲隠れ住宅モジュール壁・階段・高山暖炉キット',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    hasAnimatedParts: true,
    fileName: 'Kumo_Interior_07_Residential_Modular_House_Kit',
    description:
      'Modular Hidden Cloud residential construction pack with a fluted steel-and-gold window wall, 4-step mezzanine timber stairflight, cast-iron alpine heating stove, and riveted steel wardrobe chest.',
  },
  {
    id: 'interiorIwaCarvedCliffCaveManor',
    village: 'shinobiArsenal',
    title: 'Iwagakure Carved-Rock Cliff Manor & Monolith Hearth',
    japaneseTag: '岩隠れ岩窟邸宅・石彫大暖炉と晶洞',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    hasAnimatedParts: true,
    fileName: 'Iwa_Interior_05_Carved_Cliff_Cave_Manor',
    description:
      'Brutalist Hidden Stone residence sculpted directly from stratified mountain rock featuring a monolithic stone fireplace with terracotta chimney hood, angular granite dining table, carved stone bed dais, and glowing crystal geode.',
  },
  {
    id: 'interiorIwaBeehiveStoneHome',
    village: 'shinobiArsenal',
    title: 'Iwagakure Beehive Stone Dwelling & Terracotta Kitchen',
    japaneseTag: '岩隠れ蜂巣石造住宅・テラコッタ竃と石寝台',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    fileName: 'Iwa_Interior_06_Beehive_Stone_Family_Home',
    description:
      'Rugged Iwa-nin family home inside a beehive stone tower with a carved-stone sleeping bunk, angular timber-and-granite dining table, and terracotta brick beehive cooking hearth with clay amphoras.',
  },
  {
    id: 'interiorIwaResidentialModularKit',
    village: 'shinobiArsenal',
    title: 'Iwagakure Carved-Stone Residential Wall, Arch & Hearth Kit',
    japaneseTag: '岩隠れ住宅モジュール岩壁・石炉・石卓キット',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    hasAnimatedParts: true,
    fileName: 'Iwa_Interior_07_Residential_Modular_House_Kit',
    description:
      'Modular Hidden Stone residential kit featuring a stratified rock-face wall with arched stone window, monolithic stone-and-terracotta fireplace hearth module, carved granite table set, and clay amphora jars.',
  },
  // Hidden Leaf (Konohagakure) Residential Expansion (3)
  {
    id: 'interiorKonohaUchihaCompoundLivingQuarters',
    village: 'shinobiArsenal',
    title: 'Uchiha / Founding Clan Bedchamber & Ancestral Shrine',
    japaneseTag: '一族寝室・仏壇の間（木ノ葉名家寝室）',
    fileName: 'Konoha_Interior_10_Uchiha_Clan_Bedchamber_Shrine',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    description:
      'Canon-inspired Konoha clan sleeping quarters featuring a 6-mat tatami grid, twin laid-out futon beds with folded quilts and pillows, sliding-door Oshiire bedding closet, ancestral Butsudan family shrine with incense urn, Shishi-odoshi bamboo water corner, and clan weapon rack.',
  },
  {
    id: 'interiorKonohaPrivateBathhouseAndWashroom',
    village: 'shinobiArsenal',
    title: 'Konoha Domestic Hinoki Cypress Bath (Ofuro) & Washroom',
    japaneseTag: '木ノ葉檜風呂・洗面脱衣所',
    fileName: 'Konoha_Interior_11_Hinoki_Bath_And_Washroom',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Traditional Hidden Leaf household bath and washroom featuring a deep Hinoki cypress wood Ofuro soaking tub with steaming water and floating yuzu citrus, copper hot-water boiler stove with flue, cedar wash stools and stave buckets on duckboards, and changing vanity mirror with towel stacks.',
  },
  {
    id: 'interiorKonohaHouseholdAppliancesAndBeddingKit',
    village: 'shinobiArsenal',
    title: 'Konoha Household Appliances, Futon Bedding & Prop Pack',
    japaneseTag: '木ノ葉家電・布団・押入家具セット',
    fileName: 'Konoha_Interior_12_Household_Appliances_And_Bedding_Kit',
    category: 'hubInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.85,
    hasAnimatedParts: true,
    description:
      'Eight-module Hidden Leaf domestic prop pack featuring a Naruto-apartment retro refrigerator and microwave rack, Oshiire sliding-door bedding closet, full futon mattress and quilt set, Butsudan shrine cabinet, shinobi study desk with instant-ramen cup, Sugatami floor mirror, flak-vest stand, and bonsai urn.',
  },
  // Hidden Sand (Sunagakure) Residential Expansion (3)
  {
    id: 'interiorSunaKazekageFamilyBedchamber',
    village: 'shinobiArsenal',
    title: 'Sunagakure Noble Canopy Bedchamber & Desert Loom Studio',
    japaneseTag: '砂隠れ天蓋寝室・キリム織機の間',
    fileName: 'Suna_Interior_08_Noble_Canopy_Bedchamber_Loom',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    description:
      'Noble Sunagakure bedchamber inspired by the Kazekage family quarters, featuring a raised adobe canopy bed with saffron sun-drapes and bolster pillows, a vertical desert kilim tapestry weaving loom, giant folded Iron Battle-Fan and sand-gourd display dais, brass-mirror vanity table, and pierced star lantern.',
  },
  {
    id: 'interiorSunaSubterraneanCoolCisternAndBath',
    village: 'shinobiArsenal',
    title: 'Sunagakure Subterranean Oasis Bath & Water-Filter Cistern',
    japaneseTag: '砂隠れ地下浴場・素焼き浄水貯水槽',
    fileName: 'Suna_Interior_09_Subterranean_Oasis_Bath_Cistern',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Subterranean Hidden Sand domestic bathing and water-storage room featuring a terraced turquoise sandstone cooling pool fed by a brass aqueduct spout, a three-tier porous clay Zeer water-purification stand, aromatic desert-herb steam brazier, and adobe towel bench.',
  },
  {
    id: 'interiorSunaDesertHouseholdLoomAndBeddingKit',
    village: 'shinobiArsenal',
    title: 'Sunagakure Canopy Daybed, Tapestry Loom & Brass Lantern Kit',
    japaneseTag: '砂隠れ寝具・織機・真鍮星灯セット',
    fileName: 'Suna_Interior_10_Desert_Household_Loom_And_Bedding_Kit',
    category: 'sunaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.85,
    hasAnimatedParts: true,
    description:
      'Modular Hidden Sand household prop pack featuring a full-height vertical kilim tapestry loom, carved cedar spice and apothecary cupboard, battle-fan and sand-gourd weapon stand, cushioned adobe daybed, engraved brass tray table with woven floor poufs, and pierced star lantern.',
  },
  // Hidden Mist (Kirigakure) Residential Expansion (3)
  {
    id: 'interiorKiriSevenSwordsmenNobleQuarters',
    village: 'shinobiArsenal',
    title: 'Kirigakure Noble Clan Bedchamber & Heirloom Blade Sanctum',
    japaneseTag: '霧隠れ貴族寝室・忍刀七人衆祭壇',
    fileName: 'Kiri_Interior_08_Noble_Bedchamber_And_Blade_Sanctum',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    description:
      'Kirigakure noble shinobi bedchamber featuring an elevated moisture-proof dark-cedar canopy bed with indigo silk bedding, an heirloom Seven-Swordsmen broadsword shrine dais with steel cradles, charcoal dehumidifying hearth brazier, and maritime navigation chart desk with glass-float lamp.',
  },
  {
    id: 'interiorKiriSteamBathAndSaltCuringKitchen',
    village: 'shinobiArsenal',
    title: 'Kirigakure Hot-Stone Steam Bath & Salt-Curing Galley',
    japaneseTag: '霧隠れ蒸し風呂・塩蔵燻製厨房',
    fileName: 'Kiri_Interior_09_Steam_Bath_And_Salt_Curing_Galley',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Dual-purpose Hidden Mist household steam bath and coastal galley featuring a sunken volcanic-rock Mushi-buro steam bath with glowing hot-stone hearth, paired with a salt-curing kitchen counter, ceramic fermentation crocks, and overhead smoked-fish rafters.',
  },
  {
    id: 'interiorKiriCoastalBeddingAndGalleyPropKit',
    village: 'shinobiArsenal',
    title: 'Kirigakure Ship-Timber Bunk, Blade Locker & Galley Prop Pack',
    japaneseTag: '霧隠れ二段船室寝台・忍刀棚・厨房具セット',
    fileName: 'Kiri_Interior_10_Coastal_Bedding_And_Galley_Prop_Kit',
    category: 'kiriInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.85,
    hasAnimatedParts: true,
    description:
      'Modular Hidden Mist household prop pack featuring a double-tier ship-carpentry cedar bunk bed, heirloom blade and hunter-nin mask locker, rain-cloak drying rack with stone drainage tray, salt-curing galley table with ceramic crocks, charcoal dehumidifier brazier, and glass fishing-float lamp.',
  },
  // Hidden Cloud (Kumogakure) Residential Expansion (3)
  {
    id: 'interiorKumoJinchurikiEnkaStudioAndBedroom',
    village: 'shinobiArsenal',
    title: 'Kumogakure Shinobi Master Bedroom, Enka Music & Kenjutsu Den',
    japaneseTag: '雲隠れ主寝室・演歌太鼓と七刀流の間',
    fileName: 'Kumo_Interior_08_Master_Bedroom_And_Enka_Studio',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    hasAnimatedParts: true,
    description:
      'High-altitude Kumogakure shinobi master bedroom inspired by Killer B and Cloud Jōnin quarters, featuring a steel-and-timber platform bed with gold headboard, seven-blade kenjutsu weapon locker, acoustic Taiko drum and Enka rhyme-writing lectern, and copper herbal-tea samovar bar.',
  },
  {
    id: 'interiorKumoMountainHotSpringAndSaunaRoom',
    village: 'shinobiArsenal',
    title: 'Kumogakure Alpine Cedar Sauna & Mountain Hot-Spring Bath',
    japaneseTag: '雲隠れ高山杉サウナ・花崗岩温泉風呂',
    fileName: 'Kumo_Interior_09_Alpine_Sauna_And_Hot_Spring_Bath',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Alpine Hidden Cloud household wellness room combining a two-tier cedar-plank dry sauna bench and red-hot volcanic rock stove with an adjoining chiseled granite mountain hot-spring soaking pool fed by a brass thunder-motif spout.',
  },
  {
    id: 'interiorKumoAlpineBunkAndGymFurnishingsKit',
    village: 'shinobiArsenal',
    title: 'Kumogakure Alpine Bed, Kenjutsu Locker, Sauna Stove & Gym Kit',
    japaneseTag: '雲隠れ高山寝台・剣術庫・サウナ炉・鍛錬具セット',
    fileName: 'Kumo_Interior_10_Alpine_Bunk_And_Gym_Prop_Kit',
    category: 'kumoInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.85,
    hasAnimatedParts: true,
    description:
      'Modular Hidden Cloud household prop pack featuring a tall multi-sword kenjutsu locker, alpine steel-and-timber platform bed with gold headboard, volcanic sauna stove, acoustic Taiko drum on stand, heavy iron barbell training mat, and brass beacon floor lamp.',
  },
  // Hidden Stone (Iwagakure) Residential Expansion (3)
  {
    id: 'interiorIwaCrystalGeodeMasterBedchamber',
    village: 'shinobiArsenal',
    title: 'Iwagakure Carved-Stone Master Bedchamber & Clay Sculpture Studio',
    japaneseTag: '岩隠れ岩窟主寝室・陶芸工房と結晶灯',
    fileName: 'Iwa_Interior_08_Master_Bedchamber_And_Clay_Studio',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    hasAnimatedParts: true,
    description:
      'Monolithic Hidden Stone master bedchamber and artisan studio featuring a carved-stone canopy bed alcove with terracotta crown and crimson quilt, potter kick-wheel and clay sculpting bench, sunken heated-stone Ashiyu footbath, and glowing cyan quartz crystal spire.',
  },
  {
    id: 'interiorIwaGeothermalStoneBathAndKilnPantry',
    village: 'shinobiArsenal',
    title: 'Iwagakure Geothermal Rock Bath & Terracotta Root-Cellar Pantry',
    japaneseTag: '岩隠れ地熱岩風呂・地下テラコッタ貯蔵庫',
    fileName: 'Iwa_Interior_09_Geothermal_Bath_And_Root_Cellar',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Carved-cliff Hidden Stone household geothermal bath and root cellar featuring a chiseled granite soaking pool warmed by a glowing subterranean magma grate, paired with a tiered terracotta amphora pantry shelf and rotary stone grain-grinding quern mill.',
  },
  {
    id: 'interiorIwaMonolithBeddingAndPotteryPropKit',
    village: 'shinobiArsenal',
    title: "Iwagakure Carved-Stone Bed, Potter's Wheel & Geode Lamp Kit",
    japaneseTag: '岩隠れ石造寝台・陶芸ろくろ・結晶灯セット',
    fileName: 'Iwa_Interior_10_Monolith_Bedding_And_Pottery_Prop_Kit',
    category: 'iwaInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.85,
    hasAnimatedParts: true,
    description:
      "Modular Hidden Stone household prop pack featuring a tall terracotta amphora pantry rack, chiseled granite platform bed with crimson bedding, potter's kick-wheel with sculpted clay vessel, rotary stone quern grain mill, basalt table, and glowing cyan quartz geode lamp.",
  },
  // ==========================================================================
  // HIDDEN RAIN (AMEGAKURE) ENTERABLE INTERIORS — KAGE, ACADEMY, TRAINING, BARRACKS & HOUSING (10)
  // ==========================================================================
  {
    id: 'interiorAmeLeaderSanctumOffice',
    village: 'shinobiArsenal',
    title: 'Pain & Konan Citadel Sanctum & Leader Office',
    japaneseTag: 'ペイン・小南中枢聖堂・雨隠れ首領執務室',
    fileName: 'Ame_Interior_01_Pain_Citadel_Leader_Office',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    hasAnimatedParts: true,
    description:
      'Enterable Pain-era Amegakure Citadel command sanctum with ribbed industrial concrete cutaway walls, flanged copper steam pipes, Amegakure 4-slash rain crest, executive leader desk with ceremonial Rain Kage hat & treaty scrolls, circular Rain-Sensing Chakra Surveillance Table, Six Paths black chakra-receiver rod rack, and Akatsuki red-cloud banners.',
  },
  {
    id: 'interiorAmeAcademyClassroom',
    village: 'shinobiArsenal',
    title: 'Amegakure Shinobi Academy & Rain-Tactics Classroom',
    japaneseTag: '雨隠れ忍者学校・雨感知戦術階段教室',
    fileName: 'Ame_Interior_02_Amegakure_Academy_Classroom',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.0,
    hasAnimatedParts: true,
    description:
      'Three-tier industrial concrete-and-steel Hidden Rain academy classroom with riveted steel-framed student desks and backrest benches, pipe-framed slate chalkboard, narrow rain-slit casement windows, instructor lectern podium, and a stage-mounted Hydro-Pressure Chakra Valve & Combat-Umbrella Training Rig.',
  },
  {
    id: 'interiorAmeTrainingDojoQuarters',
    village: 'shinobiArsenal',
    title: 'Amegakure Rain-Combat Training Quarters & Dojo',
    japaneseTag: '雨隠れ屋内雨戦訓練場・傘手裏剣鍛錬道場',
    fileName: 'Ame_Interior_03_Rain_Combat_Training_Quarters',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.1,
    hasAnimatedParts: true,
    description:
      'Heavy industrial Amegakure indoor combat training quarters featuring overhead perforated rain-simulation sprinkler conduits, a steel-grate drainage sparring ring with concentric copper and cyan rings, armored steel-and-timber senbon target dummies, a Combat Umbrella (Jōro Senbon) & Rebreather weapon rack, and a stepped industrial Kamidana shrine.',
  },
  {
    id: 'interiorAmeBarracksGarrisonQuarters',
    village: 'shinobiArsenal',
    title: 'Amegakure Rain-Corps Barracks & Rebreather Armory',
    japaneseTag: '雨隠れ忍部隊兵舎・呼吸器武装庫と作戦室',
    fileName: 'Ame_Interior_04_Rain_Corps_Barracks_And_Armory',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    description:
      'Amegakure military garrison barracks and mission briefing quarters featuring two-tier riveted steel troop bunk beds with navy bedrolls, steel gear lockers stocked with Amegakure rebreather gas masks and rain-cloaks, an industrial pipe-framed patrol sector board, and a central steel tactical briefing table.',
  },
  {
    id: 'interiorAmePipeTowerHousingQuarters',
    village: 'shinobiArsenal',
    title: 'Amegakure Pipe-Tower Housing Quarters & Steam Hearth',
    japaneseTag: '雨隠れ配管塔集合住宅・蒸気暖炉と家族居間',
    fileName: 'Ame_Interior_05_Pipe_Tower_Family_Housing_Quarters',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    description:
      'Lived-in Amegakure cylindrical pipe-tower apartment residence featuring weathered concrete walls with exposed warm copper heating pipes, a raised waterproof tatami living platform with a steam-heated steel-and-timber kotatsu table and tea set, indoor dehumidifying copper boiler stove, rain-cloak drying rack over a grated drain, and compact industrial galley kitchen.',
  },
  {
    id: 'interiorAmeCanalTenementApartment',
    village: 'shinobiArsenal',
    title: 'Amegakure Canal-Alley Noodle Bar & Shinobi Quarters',
    japaneseTag: '雨隠れ運河路地麺処・蒸気厨房と雨忍宿舎',
    fileName: 'Ame_Interior_06_Canal_Tenement_Noodle_And_Quarters',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Cutaway Amegakure canal-level shinobi apartment and late-night steam-noodle bar featuring glowing crimson neon signage, riveted steel noodle counter with copper broth boiler and 4-legged industrial stools, paired with compact shinobi sleeping quarters with steel bunk, rain-window desk, and scroll shelf.',
  },
  {
    id: 'interiorAmeKonanOrigamiSanctumQuarters',
    village: 'shinobiArsenal',
    title: "Konan's Paper-Angel Bedchamber & Origami Sanctum",
    japaneseTag: '小南の紙天使寝室・折り紙聖壇と雨隠れ幹部私室',
    fileName: 'Ame_Interior_07_Konan_Origami_Bedchamber_Sanctum',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 2,
    heightM: 5.05,
    hasAnimatedParts: true,
    description:
      'Canon-inspired Amegakure high-officer bedchamber featuring an elevated dark-steel and hinoki platform bed with slate-indigo quilt and origami paper-lotus canopy, an Origami Paper-Wing Sanctum Alcove with sculpted paper-angel wings and brass candle stands, a rain-listening chabudai tea table, and personal scroll archive cabinet.',
  },
  {
    id: 'interiorAmeSteamBoilerBathAndDryRoom',
    village: 'shinobiArsenal',
    title: 'Amegakure Steam-Boiler Bathhouse & Rain-Gear Dry Room',
    japaneseTag: '雨隠れ蒸気ボイラー浴場・雨具乾燥脱衣所',
    fileName: 'Ame_Interior_08_Steam_Boiler_Bath_And_Dry_Room',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.4,
    hasAnimatedParts: true,
    description:
      'Essential Hidden Rain domestic bathhouse and drying room combining a riveted copper-and-slate hot-water soaking tub fed by an industrial flanged steam boiler with pressure gauge and copper manifolds, slotted cedar duckboards, wooden bath bucket (oke), and an adjacent heated pipe-rack drying booth for wet raincoats and combat umbrellas.',
  },
  {
    id: 'interiorAmeModularPipeWallAndBunkKit',
    village: 'shinobiArsenal',
    title: 'Amegakure Modular Pipe-Wall, Steel Bunk & Boiler Kit',
    japaneseTag: '雨隠れ室内モジュール配管壁・鉄製二段ベッド・蒸気炉キット',
    fileName: 'Ame_Interior_09_Modular_Pipe_Wall_And_Bunk_Kit',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    hasAnimatedParts: true,
    description:
      'Snap-ready Hidden Rain interior construction pack featuring a weathered concrete wall module with copper pipe risers and rain-slit window, a riveted steel sliding blast-door partition, a two-tier steel barracks bunk bed, a copper steam-radiator boiler stove module, and a grated drainage floor tile.',
  },
  {
    id: 'interiorAmeBarracksLockerAndUmbrellaPropKit',
    village: 'shinobiArsenal',
    title: 'Amegakure Rebreather Locker, Combat Umbrella & Prop Pack',
    japaneseTag: '雨隠れ呼吸器ロッカー・仕込み傘・蒸気家具セット',
    fileName: 'Ame_Interior_10_Rebreather_Locker_And_Umbrella_Prop_Kit',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.85,
    hasAnimatedParts: true,
    description:
      'Modular Hidden Rain interior prop pack featuring a combat-umbrella (Jōro Senbon) and rebreather-mask armory locker, an industrial pipe-framed shinobi briefing desk with pressure-gauge lamp, a copper steam-radiator heater, a grated rain-cloak & umbrella drying stand, a steel-framed futon cot, and a chakra-rain telemetry console.',
  },
  {
    id: 'interiorAmeStonePipeAlleyPathway',
    village: 'shinobiArsenal',
    title: 'Amegakure Wet-Stone & Grated Pipe-Trench Pathway',
    japaneseTag: '雨隠れ濡れ石畳・排水グレーチング連絡路',
    fileName: 'Ame_Interior_11_Stone_Pipe_Alley_Pathway',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.4,
    hasAnimatedParts: true,
    description:
      'Modular 12m × 6m Hidden Rain district & interior stone pathway connector featuring wet slate flagstone paving, a central recessed steel-grate rainwater trench, twin flanged copper pipe guardrails, and glowing amber storm-lantern bollards.',
  },
  {
    id: 'interiorAmeTimberSteelCanalBridge',
    village: 'shinobiArsenal',
    title: 'Amegakure Timber-Deck & Copper-Pipe Canal Bridge',
    japaneseTag: '雨隠れ木甲板・銅管手摺り運河連絡橋',
    fileName: 'Ame_Interior_12_Timber_Steel_Canal_Bridge',
    category: 'ameInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.7,
    hasAnimatedParts: true,
    description:
      'Modular 12m × 6m Hidden Rain wooden-and-steel bridge connector linking cutaway Amegakure quarters across a recessed canal trough, built with stone abutment plinths, iron-strapped dark timber deck planks, copper-pipe handrails, and corner pressure-gauge beacon posts.',
  },
  {
    id: 'interiorModularStonePathwayConnector',
    village: 'shinobiArsenal',
    title: 'Modular Flagstone Pathway & Lantern Corridor',
    japaneseTag: '石畳連絡歩道・石灯籠ルートモジュール',
    fileName: 'Interior_07_Modular_Stone_Pathway_Connector',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.3,
    hasAnimatedParts: true,
    description:
      'Snap-ready 12m × 6m stone flagstone pathway connector for routing between cutaway interior chambers and courtyard compounds, featuring beveled granite ashlar stepping stones, stone curb borders, gravel drainage gutters, and four carved stone tōrō lanterns.',
  },
  {
    id: 'interiorModularWoodenEngawaBridge',
    village: 'shinobiArsenal',
    title: 'Modular Cedar Engawa & Arched Wooden Bridge',
    japaneseTag: '檜造り太鼓橋・縁側渡り廊下コネクター',
    fileName: 'Interior_08_Modular_Wooden_Engawa_Bridge',
    category: 'dungeonInteriors',
    gridW: 2,
    gridD: 1,
    heightM: 3.5,
    hasAnimatedParts: true,
    description:
      'Snap-ready 12m × 6m traditional hinoki-cypress arched wooden footbridge and engawa corridor connector spanning a stone-lined stream channel, featuring stepped stone end-thresholds, cambered cedar deck planks, giboshi brass-finial balustrade posts, and corner lantern posts.',
  },
  // ===================================================================
  // VILLAGE HIDDEN IN THE RAIN (AMEGAKURE) 30-PIECE MODULAR KIT
  // ===================================================================
  {
    id: 'amePainCitadelSpire',
    village: 'hiddenRain',
    title: "Pain's Citadel Spire",
    japaneseTag: 'ペイン中枢塔',
    category: 'landmarks',
    gridW: 3,
    gridD: 3,
    heightM: 43.2,
    fileName: 'Ame_01_Pain_Citadel_Spire',
    description:
      'Iconic towering industrial steel-and-concrete citadel bristling with giant elbowed copper conduits, four monumental gargoyle-mask tongue observation balconies, Akatsuki banners, and rotating rain-sensing radar mast.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameSurveillanceClockTower',
    village: 'hiddenRain',
    title: 'Surveillance Chakra Spire',
    japaneseTag: '雨感知監視塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 28.7,
    fileName: 'Ame_02_Surveillance_Clock_Tower',
    description:
      'Tapered concrete-and-steel monitoring tower with four glowing circular chakra-radar dial faces, exterior pressure risers, condenser crown, and sweeping anemometer sensor.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameFloodwallSluiceTower',
    village: 'hiddenRain',
    title: 'Hydro-Turbine Sluice Dam',
    japaneseTag: '水門タービン塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 20.2,
    fileName: 'Ame_03_Floodwall_Sluice_Tower',
    description:
      'Twin riveted steel containment silos straddling a recessed canal spillway with rotating six-blade hydro-turbine wheel, elevated control bridge, steam exhaust stack, and beacon mast.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameMemorialMausoleumTower',
    village: 'hiddenRain',
    title: 'Rain Memorial Obelisk',
    japaneseTag: '雨隠慰霊塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 15.3,
    fileName: 'Ame_04_Memorial_Mausoleum',
    description:
      'Stepped dark slate shrine obelisk ringed by twin vertical steam pipes, glowing amber altar sconces, corrugated rain hood, Amegakure rain-slash medallion crest, and lightning pinnacle.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCanalPylonTerrace',
    village: 'hiddenRain',
    title: 'Canal Pylon Wharf Terrace',
    japaneseTag: '運河橋脚テラス',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 7.8,
    fileName: 'Ame_05_Canal_Pylon_Terrace',
    description:
      'Elevated concrete-and-steel dock terrace bridging a dark water channel, featuring perforated catwalk edge, copper/steel wall risers, wet cobble upper plaza, and four corner storm floodlights.',
    hasAnimatedParts: true,
  },
  {
    id: 'amePipeViaductTerrace',
    village: 'hiddenRain',
    title: 'Pipe Viaduct Retaining Deck',
    japaneseTag: '配管高架デッキ',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Ame_06_Pipe_Viaduct_Terrace',
    description:
      'Heavy industrial retaining wall terrace carrying dual oversized flanged trunk pipelines, valve manifold stand, riveted H-beam buttresses, and cantilevered steel catwalk.',
  },
  {
    id: 'ameFloodedCourtyardBasin',
    village: 'hiddenRain',
    title: 'Flooded Canal Basin Plaza',
    japaneseTag: '水没運河広場',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 7.0,
    fileName: 'Ame_07_Flooded_Courtyard_Basin',
    description:
      'Wet cobble courtyard surrounding a sunken rainwater reflection pool crossed by steel grate footbridges, anchored by a corrugated shelter pergola, exhaust chimney, and glowing tea kiosk.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameAnbuTowerComplex',
    village: 'hiddenRain',
    title: 'Amegakure ANBU Citadel',
    japaneseTag: '雨隠暗部指令塔',
    category: 'buildings',
    gridW: 2,
    gridD: 2,
    heightM: 17.4,
    fileName: 'Ame_08_Anbu_Tower_Complex',
    description:
      'Fortified two-tier dark concrete bunker and riveted steel command tower with observation catwalk, Amegakure crest medallion, dual vertical conduit risers, and rotating anemometer.',
    hasAnimatedParts: true,
  },
  {
    id: 'amePipelineDepotHall',
    village: 'hiddenRain',
    title: 'Pipeline Pump & Depot Hall',
    japaneseTag: '送水ポンプ格納庫',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 9.4,
    fileName: 'Ame_09_Pipeline_Depot_Hall',
    description:
      'Corrugated barrel-vault industrial depot with twin steel cargo shutter doors, rain awning, heavy copper rooftop surge tanks on steel cradles, and central exhaust flue.',
  },
  {
    id: 'ameRainBarracksBlock',
    village: 'hiddenRain',
    title: 'Rain-Corps Barracks Block',
    japaneseTag: '雨忍兵舎棟',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 10.1,
    fileName: 'Ame_10_Rain_Barracks_Block',
    description:
      'Brutalist two-story shinobi garrison block featuring continuous corrugated rain canopy over the entry portal, recessed lit slit windows, rooftop water cistern, and village crest.',
  },
  {
    id: 'ameSwitchyardControlPost',
    village: 'hiddenRain',
    title: 'Sluice Switchyard Relay Tower',
    japaneseTag: '水門制御塔',
    category: 'buildings',
    gridW: 1,
    gridD: 1,
    heightM: 9.6,
    fileName: 'Ame_11_Switchyard_Control_Post',
    description:
      'Compact elevated steel observation cabin perched on a concrete stalk with wrap-around illuminated instrumentation slits, corrugated roof cap, exterior conduit, and red signal beacon.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameTieredSteelHighrise',
    village: 'hiddenRain',
    title: 'Tiered Skyline Highrise',
    japaneseTag: '雨隠階層高層棟',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 23.9,
    fileName: 'Ame_12_Tiered_Steel_Highrise',
    description:
      'Signature stepped three-tier Amegakure residential skyscraper wrapped in exterior copper and steel drain risers, grated catwalk balcony, warm lit window strips, and rooftop cistern tower.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameTwinPipeTowerApartment',
    village: 'hiddenRain',
    title: 'Twin Pipe-Bridged Flats',
    japaneseTag: '連絡橋双子マンション',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 17.6,
    fileName: 'Ame_13_Twin_Pipe_Apartment',
    description:
      'Pair of slender vertical apartment shafts joined overhead by an enclosed windowed sky-corridor, complete with external plumbing stacks, rooftop condenser dome, and ground rain awnings.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameNarrowAlleyTenement',
    village: 'hiddenRain',
    title: 'Narrow Canal Tenement',
    japaneseTag: '路地裏細長集合住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 12.8,
    fileName: 'Ame_14_Narrow_Alley_Tenement',
    description:
      'Vertical micro-footprint multi-story residential tower squeezing living quarters, exterior grated balcony, wall pipework, rooftop tank, and tall exhaust flue onto a single 6m cell.',
  },
  {
    id: 'ameCorrugatedCanalRowhouse',
    village: 'hiddenRain',
    title: 'Corrugated Canal Rowhouses',
    japaneseTag: 'トタン屋根長屋',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 9.6,
    fileName: 'Ame_15_Corrugated_Rowhouse',
    description:
      'Paired canal-front worker townhouses topped by sloped corrugated zinc roofs, armored rooftop dormers, rainwater tank, front shed awnings, and warm amber-lit upper windows.',
  },
  {
    id: 'ameSteppedBunkerTownhouse',
    village: 'hiddenRain',
    title: 'Stepped Concrete Townhouse',
    japaneseTag: '重厚防雨住宅',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 8.6,
    fileName: 'Ame_16_Stepped_Bunker_House',
    description:
      'Two-story rain-fortified bunker dwelling with heavy riveted corner columns, entry rain canopy flanked by warm porch sconces, upper concrete suite, and domed condenser roof.',
  },
  {
    id: 'ameCantileverLoftTower',
    village: 'hiddenRain',
    title: 'Cantilevered Loft Tower',
    japaneseTag: '張出ロフト住居塔',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 14.8,
    fileName: 'Ame_17_Cantilever_Loft_Tower',
    description:
      'Elevated steel-ribbed residential loft cantilevered above a narrow pedestal on diagonal iron struts, featuring a grated wrap balcony, lit loft slits, and rooftop lightning spire.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameNeonRamenNoodleTower',
    village: 'hiddenRain',
    title: 'Neon Ramen Noodle Tower',
    japaneseTag: 'ネオンラーメン麺棟',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 15.2,
    fileName: 'Ame_18_Neon_Ramen_Tower',
    description:
      'Steaming canal-side noodle shop beneath a corrugated shelter, glowing crimson 麺 neon marquee and vertical blade sign, warm street lamps, upper concrete flats, and billowing kitchen steam.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameIzakayaLanternAlleyBar',
    village: 'hiddenRain',
    title: 'Crimson Neon Izakaya (赤)',
    japaneseTag: '赤ネオン居酒屋ビル',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 14.0,
    fileName: 'Ame_19_Izakaya_Alley_Bar',
    description:
      'Iconic rainy alley izakaya tavern sporting glowing crimson 赤 kanji marquee and vertical neon box sign, riveted steel upper lodging tower, pipe riser, and warm street lanterns.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameRaincoatArmorOutfitter',
    village: 'hiddenRain',
    title: 'Shinobi Raincoat Outfitter',
    japaneseTag: '忍雨具・武器店',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 13.2,
    fileName: 'Ame_20_Raincoat_Armor_Outfitter',
    description:
      'Armored gear & slicker shopfront flanked by tall Akatsuki-cloud Amegakure banners, crimson crossed-kunai neon sign, steel shelter canopy, and upper storage apartments.',
    hasAnimatedParts: true,
  },
  {
    id: 'amePumpworksSmithyShop',
    village: 'hiddenRain',
    title: 'Steam Pumpworks & Smithy',
    japaneseTag: '蒸気鍛冶・配管工房',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 10.8,
    fileName: 'Ame_21_Pumpworks_Smithy_Shop',
    description:
      'Hydraulic forge & hardware shop glowing with warm orange neon gear signage, riveted steel upper bay, copper exterior piping, and rooftop exhaust stack venting steam plumes.',
  },
  {
    id: 'ameScrollCyberArchive',
    village: 'hiddenRain',
    title: 'Cipher & Scroll Archive Tower',
    japaneseTag: '暗号巻物保管塔',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 13.7,
    fileName: 'Ame_22_Scroll_Cipher_Archive',
    description:
      'Slender slate-steel intelligence shop & scroll archive illuminated by electric cyan concentric-ring neon signage, rooftop water tank, and communications spire.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameTeaSteamParlor',
    village: 'hiddenRain',
    title: 'Misty Tea & Steam Parlor',
    japaneseTag: '雨宿り茶屋',
    category: 'commercial',
    gridW: 1,
    gridD: 1,
    heightM: 9.7,
    fileName: 'Ame_23_Tea_Steam_Parlor',
    description:
      'Cozy canal-alley teahouse glowing with teal neon kettle signage under a corrugated zinc rain shelter, topped by a steaming rooftop boiler stack and condenser dome.',
  },
  {
    id: 'ameMainFloodGate',
    village: 'hiddenRain',
    title: 'Amegakure Canal Floodgate',
    japaneseTag: '雨隠水門正門',
    category: 'bridges',
    gridW: 3,
    gridD: 1,
    heightM: 16.3,
    fileName: 'Ame_24_Main_Flood_Gate',
    description:
      'Monumental steel fortress floodgate spanning three grid cells with twin bannered gatehouse pylons, overhead truss bridge with 4-slash rain crest, animated sliding blast doors, and storm beacons.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameSkybridgePipelineSpan',
    village: 'hiddenRain',
    title: 'Skybridge & Conduit Span',
    japaneseTag: '高架配管スカイブリッジ',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 10.7,
    fileName: 'Ame_25_Skybridge_Pipeline_Span',
    description:
      'Elevated perforated-steel skywalk linking upper highrise levels above flooded streets, equipped with twin armored wall-docking bulkhead portals, diagonal knee-brace struts, and three heavy flanged trunk pipelines with wall-coupling collars.',
  },
  {
    id: 'ameSteelArchCanalBridge',
    village: 'hiddenRain',
    title: 'Riveted Arch Canal Bridge',
    japaneseTag: '鋼製アーチ運河橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 7.2,
    fileName: 'Ame_26_Steel_Arch_Canal_Bridge',
    description:
      'Arched steel pipe-truss bridge crossing dark canal waters on corner-armored concrete abutments, carrying twin underslung verdigris/copper utility pipelines, grated decking, and four towering warm amber storm lamps.',
    hasAnimatedParts: true,
  },
  {
    id: 'amePipeManifoldCluster',
    village: 'hiddenRain',
    title: 'Industrial Pipe & Silo Cluster',
    japaneseTag: '高圧配管タンク群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 5.9,
    fileName: 'Ame_27_Pipe_Manifold_Cluster',
    description:
      'Modular street-level pressure tank station with hoop-banded main silo, verdigris auxiliary cylinder, lateral building-wall pipe docking flange, crimson handwheel valves, dial gauge, inspection catwalk, and steam exhaust.',
  },
  {
    id: 'ameNeonBillboardsAndKiosks',
    village: 'hiddenRain',
    title: 'Neon Billboards & Street Kiosk',
    japaneseTag: 'ネオン看板・屋台群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 6.3,
    fileName: 'Ame_28_Neon_Billboards_Kiosks',
    description:
      'Corner-armored noodle street kiosk sheltered under a corrugated zinc awning alongside a tall steel billboard mast with lateral building-wall anchor arms, stacked glowing neon kanji sign boxes, and bench.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameRainBarrelAndSluiceProps',
    village: 'hiddenRain',
    title: 'Rain Drums & Sluice Valve Pack',
    japaneseTag: '雨水ドラム・排水栓',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 3.4,
    fileName: 'Ame_29_Rain_Barrel_Sluice_Props',
    description:
      'Dense urban utility pack containing a corner-armored corrugated rain-shed rack, lateral building-wall verdigris gutter collector pipe with flange plate, rusted & steel water drums, crimson handwheel sluice valve stand, drain grate, and bollard lamp.',
  },
  {
    id: 'ameStormFloodlightTowers',
    village: 'hiddenRain',
    title: 'Storm Searchlight & Sensor Pylons',
    japaneseTag: '暴風サーチライト塔',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 8.3,
    fileName: 'Ame_30_Storm_Floodlight_Towers',
    description:
      'Pair of armored searchlight and weather-sensor pylons linked by an inter-building verdigris power conduit bridge with wall-docking flange couplers, sweeping warm amber dual projectors beneath crimson warning beacons.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameUtilityPoleAndStreetlampProps',
    village: 'hiddenRain',
    title: 'Utility Pole, Transformers & Streetlamps',
    japaneseTag: '電柱変圧器・街灯セット',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.4,
    fileName: 'Ame_31_Utility_Pole_Streetlamp_Props',
    description:
      'Riveted steel utility pole carrying twin cylindrical transformers, ceramic cross-arms, sagging catenary cables connecting to a lateral building-wall electrical hookup plate, gooseneck amber storm lanterns, Akatsuki rain banner, and spinning anemometer.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameGargoyleShrineBasinProps',
    village: 'hiddenRain',
    title: 'Gargoyle Fountain & Rain Basin Shrine',
    japaneseTag: 'ガーゴイル噴水・雨乞い祠',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 4.8,
    fileName: 'Ame_32_Gargoyle_Shrine_Basin_Props',
    description:
      'Octagonal dark rainwater plaza basin fed by a corner-armored hooded gargoyle fountain stele with twin lateral building-wall pipe couplers, shimmering spillway jet, offering brazier, and twin chained stone storm lanterns.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCanalMooringBoatProps',
    village: 'hiddenRain',
    title: 'Canal Gondola Skiff & Mooring Pier',
    japaneseTag: '運河小舟・係留桟橋セット',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 4.2,
    fileName: 'Ame_33_Canal_Mooring_Boat_Props',
    description:
      'Flooded canal wharf section featuring a grated steel floating landing pier, moored riveted steel gondola boat with canopy frame and gentle water bob, hand bilge pump, crates, and bollards.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameAlleyVentAndCondenserProps',
    village: 'hiddenRain',
    title: 'Alleyway AC Rack, Fans & Steam Vents',
    japaneseTag: '路地裏室外機・排気ダクト群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 5.1,
    fileName: 'Ame_34_Alley_Vent_Condenser_Props',
    description:
      'Two-tier corner-armored steel cage rack loaded with four spinning AC exhaust fan units, lateral building-wall ventilation duct coupler, copper refrigerant manifolds, corrugated zinc rain hood, rising exhaust steam stack, and electrical panel.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCheckpointBarrierProps',
    village: 'hiddenRain',
    title: 'Shinobi Security Checkpoint & Gate',
    japaneseTag: '雨隠検問所・遮断ゲート',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 5.1,
    fileName: 'Ame_35_Checkpoint_Barrier_Props',
    description:
      'Two-cell street security checkpoint combining a corner-armored slit-window guardhouse kiosk, crest medallion, animated counterweighted drop-arm barrier, concrete Jersey barricades, and a street-spanning overhead scanner beam with building-wall anchor plates.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameRainyCanalFoodStallProps',
    village: 'hiddenRain',
    title: 'Rainy Canal Noodle Yatai Food Stall',
    japaneseTag: '雨の日屋台ラーメン・提灯',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 4.3,
    fileName: 'Ame_36_Rainy_Canal_Food_Stall_Props',
    description:
      'Wheeled rainy-alley ramen yatai cart on grated duckboards with simmering noodle kettle, steam wisps, glowing crimson 麺 sign, hanging warm lanterns, corrugated rain canopy, and three barstools.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameConduitGantryProps',
    village: 'hiddenRain',
    title: 'Overhead Pipe & Neon Street Gantry',
    japaneseTag: '路上配管ガントリー・ネオン看板',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 6.7,
    fileName: 'Ame_37_Conduit_Gantry_Props',
    description:
      'Inter-building steel A-frame overhead gantry spanning across alleyways with three heavy flanged trunk pipelines, bolted building-wall pipe docking manifolds at both ends, diagonal knee-braces, grated catwalk, access ladder, and suspended neon kanji signs.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameDrainageCulvertYardProps',
    village: 'hiddenRain',
    title: 'Storm Culvert, Dumpsters & Cable Yard',
    japaneseTag: '排水暗渠・大型ゴミ箱・電線ドラム',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 3.6,
    fileName: 'Ame_38_Drainage_Culvert_Yard_Props',
    description:
      'Industrial alleyway utility yard featuring a corner-armored storm-drain culvert headwall with lateral building-wall verdigris feeder pipe, sunken spillway and steel grate bridge, twin riveted skip dumpsters, heavy cable spool reel, and safety lantern.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCylindricalApartmentTower',
    village: 'hiddenRain',
    title: 'Cylindrical Balcony Tower',
    japaneseTag: '円筒バルコニー集合塔',
    category: 'houses',
    gridW: 2,
    gridD: 2,
    heightM: 22.3,
    fileName: 'Ame_39_Cylindrical_Apartment_Tower',
    description:
      'Rounded industrial concrete residential tower ringed by three circular grated steel balconies, warm recessed windows, dual 4-pipe vertical exterior riser bundles, ribbed dome, and elevated rooftop water reservoir.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameIndustrialWaterSiloTower',
    village: 'hiddenRain',
    title: 'Industrial Water-Silo Tower',
    japaneseTag: '巨大浄水サイロ塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 25.6,
    fileName: 'Ame_40_Industrial_Water_Silo_Tower',
    description:
      'Monumental cylindrical riveted-steel water-processing silo flanked by huge flanged ground elbow intake pipes, full-height vertical pipe clusters, circular top catwalk ring, rooftop reservoir tank, and steaming exhaust chimney.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameBatteredBastionAdminHall',
    village: 'hiddenRain',
    title: 'Battered-Bastion Admin Hall',
    japaneseTag: '重装甲行政要塞棟',
    category: 'buildings',
    gridW: 2,
    gridD: 2,
    heightM: 21.2,
    fileName: 'Ame_41_Battered_Bastion_Admin_Hall',
    description:
      'Fortified Amegakure administrative headquarters rising from sloped battered concrete fortress buttresses, hung with twin crimson village banners, facade pipe bundles, warm recessed windows, rooftop watchtower, and water tank.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameNarrowPipeTenementTower',
    village: 'hiddenRain',
    title: 'Narrow Pipe-Wrapped Tower',
    japaneseTag: '配管密集細長住居塔',
    category: 'houses',
    gridW: 1,
    gridD: 1,
    heightM: 19.9,
    fileName: 'Ame_42_Narrow_Pipe_Tenement_Tower',
    description:
      'Slender Pain-era vertical concrete apartment spire clad in a full-height 4-pipe verdigris organ stack, cantilevered steel balconies, recessed warm windows, weathered kanji wall plaque, curved rooftop exhaust elbow, and dual antennas.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameExternalStairTenementBlock',
    village: 'hiddenRain',
    title: 'External-Stair Tenement Block',
    japaneseTag: '外階段・赤トタン住宅棟',
    category: 'houses',
    gridW: 2,
    gridD: 1,
    heightM: 15.7,
    fileName: 'Ame_43_External_Stair_Tenement_Block',
    description:
      'Multi-story weathered concrete residential & shop block featuring rust-red corrugated awnings and pitched roof, prominent exterior steel staircase climbing to an upper catwalk balcony, warm windows, kanji plaque, and rooftop water tank.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameWaterProcessingFactory',
    village: 'hiddenRain',
    title: 'Water-Processing Factory',
    japaneseTag: '浄水プラント工場棟',
    category: 'buildings',
    gridW: 2,
    gridD: 1,
    heightM: 16.1,
    fileName: 'Ame_44_Water_Processing_Factory',
    description:
      'Stepped concrete industrial waterworks facility with sloped corrugated zinc roof, massive exterior side pressure tank joined by giant 90-degree flanged pipe elbows, loading dock shutter, steaming chimney, and elevated rooftop reservoir.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameModularPipeJunctionPack',
    village: 'hiddenRain',
    title: 'Pipe Junctions, Elbows & Drain Pack',
    japaneseTag: '配管エルボ・排水溝セット',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 6.7,
    fileName: 'Ame_45_Modular_Pipe_Junction_Pack',
    description:
      'Modular inter-building plumbing connector kit combining a corner-armored 4-pipe vertical riser manifold, a horizontal building-to-building pipe-bridge header with bolted wall-docking flange collars and crimson isolation handwheel, oversized 90-degree and U-bend elbows, riveted pressure vessel, and recessed drainage channel.',
  },
  {
    id: 'ameExternalStairCatwalkPack',
    village: 'hiddenRain',
    title: 'External Stairs, Catwalk & Pole Pack',
    japaneseTag: '外階段・高架歩道・電柱セット',
    category: 'props',
    gridW: 2,
    gridD: 1,
    heightM: 6.5,
    fileName: 'Ame_46_External_Stair_Catwalk_Pack',
    description:
      'Building-connector platform and vertical access pack featuring an external steel staircase flight, diagonal knee-braced elevated grated catwalk deck docking into a riveted building-wall threshold portal with zinc rain hood, underslung wall-flanged pipe run, and utility pole with sagging cables.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameRooftopWaterTankMachineryPack',
    village: 'hiddenRain',
    title: 'Rooftop Tank, Chimney & Fans Pack',
    japaneseTag: '屋上貯水タンク・排気設備群',
    category: 'props',
    gridW: 1,
    gridD: 1,
    heightM: 7.0,
    fileName: 'Ame_47_Rooftop_Water_Tank_Machinery_Pack',
    description:
      'Explorable rooftop infrastructure & connector kit featuring an elevated cylindrical verdigris water reservoir with an inter-rooftop flanged crossover pipe and cantilevered rooftop-to-rooftop steel gangway bridge, stairwell access penthouse, spinning exhaust fan unit, steaming chimney, and satellite dish.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameElevatedTowerSkybridge',
    village: 'hiddenRain',
    title: 'Elevated Tower Skybridge & Pipes',
    japaneseTag: '高層連絡橋・巨大配管スパン',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 14.0,
    fileName: 'Ame_48_Elevated_Tower_Skybridge',
    description:
      'High-altitude Amegakure tower-to-tower connector bridge supported on corner-armored concrete piers, equipped with twin armored wall-docking bulkhead portals, diagonal steel knee-brace struts, dual giant flanged trunk pipelines with wall-docking collars, vertical pier pipe bundles, crimson banners, and sagging cables.',
    hasAnimatedParts: true,
  },
  {
    id: 'amePipeOrganCrownTower',
    village: 'hiddenRain',
    title: 'Pipe-Organ Crown Spire Tower',
    japaneseTag: '巨大配管尖塔・庇付高層塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 35.6,
    fileName: 'Ame_49_Pipe_Organ_Crown_Tower',
    description:
      'Iconic Pain-era anime Amegakure monolith wrapped in shoulder-to-shoulder pale verdigris vertical pipes bending into weathered concrete, recessed dark window galleries, heavy overhanging concrete eaves, and a soaring tapered pipe-organ pinnacle with dorsal exhaust fins and cross-arm antennas.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameSteppedPipeNeedleSpire',
    village: 'hiddenRain',
    title: 'Stepped Pipe-Needle Spire',
    japaneseTag: '段差配管針塔・機械室付',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 31.0,
    fileName: 'Ame_50_Stepped_Pipe_Needle_Spire',
    description:
      'Ultra-slender asymmetric stepped Amegakure needle tower packed with bolted wall cabinets, side boiler drum, cantilevered steel inspection platforms, bending vertical pipe runs, sloped summit mechanical hood, and twin chimney stacks.',
    hasAnimatedParts: true,
  },
  {
    id: 'amePagodaSkirtPipeSpire',
    village: 'hiddenRain',
    title: 'Pagoda-Skirt Pipe Spire',
    japaneseTag: '傘庇付配管尖塔・雨避け塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 29.8,
    fileName: 'Ame_51_Pagoda_Skirt_Pipe_Spire',
    description:
      'Narrow Pain-era industrial spire ringed by a dramatic wide flared dark-metal pagoda rain-deflector skirt with raised 8-ridge hip ribs, chamfered corner pilasters, dense vertical verdigris pipe clusters, clamped steel kanji wall plaques, jutting side elbows, and cross-bar needle mast.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameTwinBridgePipeCitadel',
    village: 'hiddenRain',
    title: 'Twin-Bridge Pipe-Arch Citadel',
    japaneseTag: '双塔連絡橋・巨大配管門塔',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 34.4,
    fileName: 'Ame_52_Twin_Bridge_Pipe_Citadel',
    description:
      'Asymmetric Pain-era twin concrete monoliths with chamfered corner armor buttresses linked by an elevated grated sky-walkway and a giant flanged triple-pipe overhead conduit arch, crowned by corbel-braced overhanging eaves and a soaring pipe-organ spire.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCantileverGantryTurbineSpire',
    village: 'hiddenRain',
    title: 'Cantilever Gantry Turbine Spire',
    japaneseTag: '張出機械室・送風尖塔',
    category: 'landmarks',
    gridW: 1,
    gridD: 1,
    heightM: 32.4,
    fileName: 'Ame_53_Cantilever_Gantry_Turbine_Spire',
    description:
      'Slender corner-armored Amegakure mast wrapped in bolted vertical pipe bundles and topped by a bold cantilevered hammerhead mechanical pod braced by twin diagonal gusset trusses, live spinning intake turbine fan, flanged manifold loops, flared rain-hood collar, and twin cross-arm radio booms.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameWetStonePathwayStraight',
    village: 'hiddenRain',
    title: 'Wet Stone & Pipe-Trench Pathway Connector',
    japaneseTag: '雨濡れ石畳・配管側溝直進路',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 3.4,
    fileName: 'Ame_54_Wet_Stone_Pathway_Straight',
    description:
      'Modular 12m × 6m wet stone-flagstone street and alley pathway connector with raised beveled slate curb steps, recessed steel-grate rainwater drainage trenches along both flanks, bolted copper steam-pipe headers, corner docking bollards, and twin Amegakure storm streetlamp posts.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameStonePathwayCrossroadHub',
    village: 'hiddenRain',
    title: 'Four-Way Stone Plaza & Drainage Crossroad',
    japaneseTag: '四方石畳交差点・集水グレーチング広場',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 3.6,
    fileName: 'Ame_55_Stone_Pathway_Crossroad_Hub',
    description:
      'Modular 12m × 12m four-way district routing stone intersection hub with orthogonal wet stone flagstone roadways, four corner beveled curb islands with copper pipe junction risers, a central octagonal grated storm-drain manhole hub with brass valve wheel, and corner storm beacon bollards.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameWeatheredTimberCanalFootbridge',
    village: 'hiddenRain',
    title: 'Weathered Timber & Iron Canal Footbridge',
    japaneseTag: '古木・鉄骨リベット運河太鼓橋',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 3.8,
    fileName: 'Ame_56_Weathered_Timber_Canal_Footbridge',
    description:
      'Arched dark-timber and iron-riveted Amegakure canal footbridge spanning a recessed canal waterway channel with stone-ashlar bridge abutments, heavy iron-strapped cedar deck planks, timber-and-copper-pipe handrails, and four corner storm lanterns.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCoveredTimberPipeWalkwayBridge',
    village: 'hiddenRain',
    title: 'Covered Timber & Corrugated-Roof Walkway Bridge',
    japaneseTag: 'トタン屋根付木造連絡橋・配管回廊',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 4.5,
    fileName: 'Ame_57_Covered_Timber_Pipe_Walkway_Bridge',
    description:
      'Covered building-to-building wooden walkway connector bridge featuring stone abutment piers, heavy timber deck planks, timber-and-steel balustrade railings, an overhead corrugated zinc rain-shelter gable roof on timber posts, and underslung flanged copper crossover pipelines.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameFumaRainClanHQ',
    village: 'hiddenRain',
    title: 'Fūma & Amegakure Rain-Guard Clan Spire HQ',
    japaneseTag: '風魔一族・雨隠れ防衛本部',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 15.0,
    fileName: 'Ame_58_Fuma_Rain_Clan_HQ',
    description:
      'Brutalist steel-and-pipe Amegakure stronghold of the Fūma Clan & Rain-Guard defense corps featuring tiered concrete-iron armor plates, elevated steel catwalk, rainwater cistern tanks, four-bar Rain crest medallion, and animated crimson sensor beacon with cyan radar ring.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameKonanPaperShrineTower',
    village: 'hiddenRain',
    title: 'Konan Angel Paper-Shrine Spire Tower',
    japaneseTag: '小南の紙祈念塔・折り紙の聖域',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 27.5,
    fileName: 'Ame_59_Konan_Paper_Shrine_Tower',
    description:
      'Gothic Amegakure tower consecrated to the Angel of Rain featuring folded origami-paper blossom reliefs, overhanging storm cornice with bundled verdigris pipe-organ pinnacle, serrated dorsal fin crest, glowing shrine alcove, and swirling animated origami butterflies.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameSixPathsStasisTower',
    village: 'hiddenRain',
    title: 'Six Paths of Pain Stasis-Chamber Spire',
    japaneseTag: 'ペイン六道安置塔・輪廻保管室',
    category: 'landmarks',
    gridW: 2,
    gridD: 2,
    heightM: 25.8,
    fileName: 'Ame_60_Six_Paths_Stasis_Tower',
    description:
      'High-security Akatsuki preservation tower housing six glass-domed stasis pods arrayed around an elevated walkway with Rinnegan chakra-receiver conduits, thick verdigris drainage risers, overhanging cornice, and pulsing chakra transmission antennae.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameHanzoSalamanderBastion',
    village: 'hiddenRain',
    title: 'Hanzō Salamander-Crest Garrison Bastion',
    japaneseTag: '半蔵・山椒魚要塞駐屯塔',
    category: 'buildings',
    gridW: 2,
    gridD: 2,
    heightM: 17.2,
    fileName: 'Ame_61_Hanzo_Salamander_Bastion',
    description:
      'Fortified brutalist concrete-and-steel command bastion from the Hanzō era crowned with a bronze salamander-mask crest, armored gun slits, rotating rooftop turbine cowl, rainwater storage drums, and corner vent pipes.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameInfiltrationCanalLock',
    village: 'hiddenRain',
    title: 'Jiraiya-Infiltration Canal Sluice Lock',
    japaneseTag: '潜入用水門ロック・運河検問所',
    category: 'bridges',
    gridW: 2,
    gridD: 2,
    heightM: 13.0,
    fileName: 'Ame_62_Infiltration_Canal_Lock',
    description:
      'Heavy twin-tower Amegakure canal lock and border checkpoint featuring animated rising steel sluice gates, overhead inspection catwalk, pressure gauges, canal mooring rings, and rotating amber floodlights.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameOverheadCableStation',
    village: 'hiddenRain',
    title: 'Overhead Steel Cable-Car & Gondola Station',
    japaneseTag: '高架鋼索ゴンドラ駅・空中連絡塔',
    category: 'terraces',
    gridW: 2,
    gridD: 2,
    heightM: 16.8,
    fileName: 'Ame_63_Overhead_Cable_Station',
    description:
      'Elevated steel-truss Amegakure cableway terminal with suspended armored rain-gondola cabin, twin traction bullwheels, weathered corrugated rain canopy, verdigris exhaust chimneys, and tensioned haulage cables.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameCanalUmbrellaMarket',
    village: 'hiddenRain',
    title: 'Rainy Canal Umbrella & Ramen Dock Market',
    japaneseTag: '運河傘市・雨隠れ屋台桟橋',
    category: 'commercial',
    gridW: 2,
    gridD: 1,
    heightM: 8.2,
    fileName: 'Ame_64_Canal_Umbrella_Market',
    description:
      'Atmospheric two-bay canal-side market dock packed with oiled-paper umbrellas, glowing cyan-and-amber neon kanban signs, steaming noodle cauldron vents, tarpaulin rain awnings, and stacked supply crates.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameAkatsukiPerchArch',
    village: 'hiddenRain',
    title: 'Akatsuki Gargoyle-Perch Skyway Arch',
    japaneseTag: '暁の石像望楼アーチ・高架門',
    category: 'bridges',
    gridW: 2,
    gridD: 1,
    heightM: 14.2,
    fileName: 'Ame_65_Akatsuki_Perch_Arch',
    description:
      'Dramatic gothic steel-and-concrete skyway arch spanning rain-slicked avenues, flanked by twin bronze gargoyle lookout perches, hanging kanji banners, overhanging riveted cornice, and bundled verdigris conduits.',
    hasAnimatedParts: true,
  },
  {
    id: 'ameSewerTunnelPortal',
    village: 'hiddenRain',
    title: 'Stormwater Sewer Outfall & Escape Tunnel Portal',
    japaneseTag: '地下水路排水口・脱出トンネル門',
    category: 'terraces',
    gridW: 2,
    gridD: 1,
    heightM: 8.1,
    fileName: 'Ame_66_Sewer_Tunnel_Portal',
    description:
      'Recessed concrete stormwater discharge tunnel with barred iron grate, cascading runoff chute, flanged overflow manifolds, catwalk ladder, and spinning extraction fan for covert shinobi infiltration routes.',
    hasAnimatedParts: true,
  },
];

export const NARUTO_PIECE_MAP: Record<NarutoPieceId, NarutoPieceSpec> = NARUTO_KIT_PIECES.reduce(
  (acc, piece) => {
    acc[piece.id] = piece;
    return acc;
  },
  {} as Record<NarutoPieceId, NarutoPieceSpec>,
);

export function getPiecesForVillage(village: VillageId): NarutoPieceSpec[] {
  return NARUTO_KIT_PIECES.filter((p) => p.village === village);
}

export interface PlacedPiece {
  uid: string;
  pieceId: NarutoPieceId;
  gx: number;
  gz: number;
  rot: 0 | 1 | 2 | 3; // 0 = 0°, 1 = 90°, 2 = 180°, 3 = 270°
}

export type StarterLayoutId =
  | 'kumoMountainCitadel'
  | 'kumoMarketDistrict'
  | 'kumoValleyCamp'
  | 'kumoRaikageDeck'
  | 'kumoPropsFoliagePack'
  | 'kiriCitadelFortress'
  | 'kiriCommercialDistrict'
  | 'kiriCanalHarbor'
  | 'kiriFortressTown'
  | 'kiriPropsFoliagePack'
  | 'iwaFortressValley'
  | 'iwaCommercialDistrict'
  | 'iwaCanyonMarketRidge'
  | 'iwaGateBastion'
  | 'iwaPropsFoliagePack'
  | 'sunaKazekageCitadel'
  | 'sunaMedicalMarketQuarter'
  | 'sunaCaravanBazaar'
  | 'sunaCleftGateFortress'
  | 'sunaPropsFoliagePack'
  | 'konohaHokageCitadel'
  | 'konohaCommercialStreet'
  | 'konohaClanAndAcademy'
  | 'konohaForestGateDefense'
  | 'konohaPropsFoliagePack'
  | 'konohaGreatClansQuarter'
  | 'wildsFiveNationsHub'
  | 'wildsVerticalityCanyon'
  | 'wildsHighwayAndSummonTrail'
  | 'wildsSecretShrinesAndRuins'
  | 'wildsPropsFoliagePack'
  | 'ameCitadelSkyline'
  | 'ameNeonPipeMarket'
  | 'ameFloodgateDistrict'
  | 'ameResidentialSpires'
  | 'ameIndustrialPropsShowcase'
  | 'ameSacredSpiresAndCanalWard'
  | 'arsenalHubInteriorsShowcase'
  | 'arsenalHiddenRainInteriorsShowcase'
  | 'arsenalFourVillagesInteriorsShowcase'
  | 'arsenalFiveVillagesResidentialShowcase'
  | 'arsenalFiveVillagesBedroomsBathsShowcase'
  | 'arsenalDungeonInteriorsShowcase'
  | 'arsenalWeaponsGallery'
  | 'arsenalPickupsVault';

export interface StarterLayoutSpec {
  id: StarterLayoutId;
  village: VillageId;
  name: string;
  subtitle: string;
  pieces: PlacedPiece[];
}

export const STARTER_LAYOUTS: Record<StarterLayoutId, StarterLayoutSpec> = {
  kumoMountainCitadel: {
    id: 'kumoMountainCitadel',
    village: 'hiddenCloud',
    name: 'Kumogakure Citadel',
    subtitle: 'Raikage Tower, mountain terraces, skybridges & cloud sea',
    pieces: [
      // Center monumental Raikage Central Tower (3x3 at gx=0, gz=-1)
      { uid: 'kc-01', pieceId: 'kumoRaikageTower', gx: 0, gz: -1, rot: 0 },
      // Flanking high alpine mountain spires
      { uid: 'kc-02', pieceId: 'kumoPeakSpire', gx: -3, gz: -2, rot: 0 },
      { uid: 'kc-03', pieceId: 'kumoPeakSpire', gx: 3, gz: -2, rot: 1 },
      { uid: 'kc-04', pieceId: 'kumoPeakSpire', gx: 0, gz: -4, rot: 2 },
      // Foreground circular stepped mountain terraces (like Image 6)
      { uid: 'kc-05', pieceId: 'kumoTerraceHub', gx: -4, gz: 2, rot: 0 },
      { uid: 'kc-06', pieceId: 'kumoTerraceHub', gx: 4, gz: 2, rot: 1 },
      // Fluted steel barrel buildings flanking the citadel
      { uid: 'kc-07', pieceId: 'kumoBarrelTower', gx: -3, gz: 0, rot: 0 },
      { uid: 'kc-08', pieceId: 'kumoBarrelTower', gx: 3, gz: 0, rot: 3 },
      // Cliffside watchtowers & summit relay spire
      { uid: 'kc-09', pieceId: 'kumoCliffWatchtower', gx: -2, gz: -4, rot: 0 },
      { uid: 'kc-10', pieceId: 'kumoSummitBeacon', gx: 2, gz: -4, rot: 0 },
      // Skybridge & Canyon Main Gate leading to the central peak
      { uid: 'kc-11', pieceId: 'kumoSkyBridge', gx: 0, gz: 1, rot: 0 },
      { uid: 'kc-12', pieceId: 'kumoVillageGate', gx: 0, gz: 3, rot: 0 },
      // Lower valley courtyard & stairs
      { uid: 'kc-13', pieceId: 'kumoValleyPlaza', gx: -1, gz: 2, rot: 0 },
      { uid: 'kc-14', pieceId: 'kumoValleyPlaza', gx: 1, gz: 2, rot: 0 },
      { uid: 'kc-15', pieceId: 'kumoCliffStairs', gx: -2, gz: 3, rot: 0 },
      { uid: 'kc-16', pieceId: 'kumoSupplyPost', gx: 2, gz: 3, rot: 0 },
      // Sculpted cumulus cloud banks drifting through the valley
      { uid: 'kc-17', pieceId: 'kumoCloudBank', gx: -2, gz: -1, rot: 0 },
      { uid: 'kc-18', pieceId: 'kumoCloudBank', gx: 2, gz: -1, rot: 1 },
      { uid: 'kc-19', pieceId: 'kumoCloudBank', gx: 0, gz: 2, rot: 2 },
    ],
  },

  kumoMarketDistrict: {
    id: 'kumoMarketDistrict',
    village: 'hiddenCloud',
    name: 'Cloud Market District',
    subtitle: 'Ryokan inn, market arcade, noodle shop, outfitter & cliff homes',
    pieces: [
      // Landmark Cloud-Peak Ryokan & Tavern anchoring the upper street square
      { uid: 'md-01', pieceId: 'kumoCloudInn', gx: 0, gz: -2, rot: 0 },
      // Framing alpine spires & floating clouds behind the commercial street
      { uid: 'md-02', pieceId: 'kumoPeakSpire', gx: -4, gz: -3, rot: 0 },
      { uid: 'md-03', pieceId: 'kumoPeakSpire', gx: 4, gz: -3, rot: 2 },
      // Left residential hillside: Stepped Terrace Apartments + Cliffside Houses
      { uid: 'md-04', pieceId: 'kumoDuplexApartment', gx: -3, gz: -1, rot: 1 },
      { uid: 'md-05', pieceId: 'kumoCliffHouse', gx: -3, gz: 1, rot: 1 },
      { uid: 'md-06', pieceId: 'kumoCylindricalLoft', gx: -2, gz: 2, rot: 0 },
      // Right commercial strip: Ninja Gear Shop, Covered Market Hall & Forge (clean street separation)
      { uid: 'md-07', pieceId: 'kumoShinobiOutfitter', gx: 3, gz: -1, rot: 3 },
      { uid: 'md-08', pieceId: 'kumoMarketArcade', gx: 3, gz: 1, rot: 3 },
      { uid: 'md-09', pieceId: 'kumoForgeWorkshop', gx: 1, gz: 3, rot: 2 },
      // Street-front Lightning Noodle & Tea House + second Cliffside House
      { uid: 'md-10', pieceId: 'kumoRamenShop', gx: -1, gz: 1, rot: 0 },
      { uid: 'md-11', pieceId: 'kumoCliffHouse', gx: -1, gz: 3, rot: 2 },
      { uid: 'md-12', pieceId: 'kumoCylindricalLoft', gx: -2, gz: -2, rot: 1 },
      // Central paved market street plaza + terraced stairs + relay crate depot
      { uid: 'md-13', pieceId: 'kumoValleyPlaza', gx: 0, gz: 0, rot: 0 },
      { uid: 'md-14', pieceId: 'kumoValleyPlaza', gx: 1, gz: 0, rot: 0 },
      { uid: 'md-15', pieceId: 'kumoValleyPlaza', gx: 0, gz: 1, rot: 0 },
      { uid: 'md-16', pieceId: 'kumoValleyPlaza', gx: 1, gz: 1, rot: 0 },
      { uid: 'md-17', pieceId: 'kumoCliffStairs', gx: -1, gz: 0, rot: 1 },
      { uid: 'md-18', pieceId: 'kumoSupplyPost', gx: 2, gz: 1, rot: 0 },
      // High-altitude drifting cumulus clouds
      { uid: 'md-19', pieceId: 'kumoCloudBank', gx: -2, gz: -3, rot: 0 },
      { uid: 'md-20', pieceId: 'kumoCloudBank', gx: 2, gz: -3, rot: 1 },
    ],
  },

  kumoValleyCamp: {
    id: 'kumoValleyCamp',
    village: 'hiddenCloud',
    name: 'Valley Staging Camp',
    subtitle: 'Canyon courtyard, barracks, tents & cliff overlooks',
    pieces: [
      // Backdrop cliffs & cantilevered decks (Image 4 framing!)
      { uid: 'vc-01', pieceId: 'kumoPeakSpire', gx: -4, gz: -4, rot: 0 },
      { uid: 'vc-02', pieceId: 'kumoPeakSpire', gx: 4, gz: -3, rot: 2 },
      { uid: 'vc-03', pieceId: 'kumoTerraceDeck', gx: -3, gz: -2, rot: 0 },
      { uid: 'vc-04', pieceId: 'kumoCliffWatchtower', gx: 2, gz: -2, rot: 0 },
      { uid: 'vc-05', pieceId: 'kumoRaikageFacade', gx: 0, gz: -3, rot: 0 },
      // Valley floor barracks & command tents framing the open ochre courtyard (Image 4!)
      { uid: 'vc-06', pieceId: 'kumoBarracksHall', gx: -2, gz: 0, rot: 1 },
      { uid: 'vc-07', pieceId: 'kumoBarracksHall', gx: -2, gz: 2, rot: 1 },
      { uid: 'vc-08', pieceId: 'kumoCommandTent', gx: 2, gz: 0, rot: 3 },
      { uid: 'vc-09', pieceId: 'kumoCommandTent', gx: 2, gz: 1, rot: 3 },
      { uid: 'vc-10', pieceId: 'kumoSupplyPost', gx: 2, gz: 2, rot: 0 },
      { uid: 'vc-11', pieceId: 'kumoCorridorModule', gx: -1, gz: -1, rot: 0 },
      // Open packed-earth canyon staging courtyard tiles
      { uid: 'vc-12', pieceId: 'kumoValleyPlaza', gx: 0, gz: 0, rot: 0 },
      { uid: 'vc-13', pieceId: 'kumoValleyPlaza', gx: 1, gz: 0, rot: 0 },
      { uid: 'vc-14', pieceId: 'kumoValleyPlaza', gx: 0, gz: 1, rot: 0 },
      { uid: 'vc-15', pieceId: 'kumoValleyPlaza', gx: 1, gz: 1, rot: 0 },
      // Canyon main gate flanking the left canyon approach (keeps courtyard open to camera!)
      { uid: 'vc-16', pieceId: 'kumoVillageGate', gx: -3, gz: 1, rot: 1 },
      // Drifting mist clouds near upper cliffs
      { uid: 'vc-17', pieceId: 'kumoCloudBank', gx: -1, gz: -3, rot: 1 },
      { uid: 'vc-18', pieceId: 'kumoCloudBank', gx: 2, gz: -3, rot: 0 },
    ],
  },

  kumoRaikageDeck: {
    id: 'kumoRaikageDeck',
    village: 'hiddenCloud',
    name: 'Raikage Command Deck',
    subtitle: 'Raikage exterior crest, cutaway office interior & corridors',
    pieces: [
      { uid: 'rd-01', pieceId: 'kumoRaikageFacade', gx: -1, gz: -1, rot: 0 },
      { uid: 'rd-02', pieceId: 'kumoRaikageInterior', gx: 2, gz: 0, rot: 0 },
      { uid: 'rd-03', pieceId: 'kumoCorridorModule', gx: -1, gz: 1, rot: 0 },
      { uid: 'rd-04', pieceId: 'kumoCorridorModule', gx: 0, gz: 1, rot: 0 },
      { uid: 'rd-05', pieceId: 'kumoTerraceDeck', gx: 2, gz: -3, rot: 0 },
      { uid: 'rd-06', pieceId: 'kumoSummitBeacon', gx: -3, gz: -2, rot: 0 },
      { uid: 'rd-07', pieceId: 'kumoCloudBank', gx: -3, gz: 1, rot: 0 },
      { uid: 'rd-08', pieceId: 'kumoSupplyPost', gx: 2, gz: 2, rot: 0 },
    ],
  },

  kiriCitadelFortress: {
    id: 'kiriCitadelFortress',
    village: 'hiddenMist',
    name: 'Kirigakure Citadel',
    subtitle: 'Mizukage Palace, moss & plum towers, perimeter walls & karst mist',
    pieces: [
      // Hero Mizukage Citadel Palace centerpiece (3x3 at gx=0, gz=-1)
      { uid: 'kr-01', pieceId: 'kiriMizukagePalace', gx: 0, gz: -1, rot: 0 },
      // Sweeping battered perimeter walls flanking the citadel left & right (cleanly outside inner bastion towers)
      { uid: 'kr-02', pieceId: 'kiriPerimeterWall', gx: -5, gz: 0, rot: 0 },
      { uid: 'kr-03', pieceId: 'kiriPerimeterWall', gx: 5, gz: 0, rot: 0 },
      // Iconic Kirigakure tall cylindrical moss-crowned & plum-domed towers anchoring the wall-palace junctions
      { uid: 'kr-04', pieceId: 'kiriTallMossTower', gx: -3, gz: 1, rot: 0 },
      { uid: 'kr-05', pieceId: 'kiriPlumDomeTower', gx: -3, gz: -3, rot: 0 },
      { uid: 'kr-06', pieceId: 'kiriTallMossTower', gx: -5, gz: -2, rot: 1 },
      { uid: 'kr-07', pieceId: 'kiriBlueDomeTower', gx: -3, gz: -1, rot: 0 },
      { uid: 'kr-08', pieceId: 'kiriPlumDomeTower', gx: 3, gz: 1, rot: 1 },
      { uid: 'kr-09', pieceId: 'kiriTallMossTower', gx: 3, gz: -3, rot: 2 },
      { uid: 'kr-10', pieceId: 'kiriBlueDomeTower', gx: 5, gz: -2, rot: 3 },
      // Monumental Kirigakure Arched Main Gate leading to the central tunnel
      { uid: 'kr-11', pieceId: 'kiriMainGate', gx: 0, gz: 3, rot: 0 },
      // Foreground squat moss-roofed & plum-domed Kirigakure roundhouses
      { uid: 'kr-12', pieceId: 'kiriLowMossHouse', gx: -4, gz: 3, rot: 0 },
      { uid: 'kr-13', pieceId: 'kiriPlumDomeHouse', gx: 4, gz: 3, rot: 0 },
      { uid: 'kr-14', pieceId: 'kiriPlumDomeHouse', gx: 2, gz: 4, rot: 1 },
      { uid: 'kr-15', pieceId: 'kiriTeaIzakaya', gx: -2, gz: 4, rot: 0 },
      // Towering misty Guilin karst sea-stacks behind the fortress skyline
      { uid: 'kr-16', pieceId: 'kiriKarstSpire', gx: -7, gz: -7, rot: 0 },
      { uid: 'kr-17', pieceId: 'kiriKarstSpire', gx: 0, gz: -7, rot: 1 },
      { uid: 'kr-18', pieceId: 'kiriKarstSpire', gx: 7, gz: -7, rot: 2 },
      // Rolling dense valley mist banks weaving around the fortress base
      { uid: 'kr-19', pieceId: 'kiriDenseMistBank', gx: -4, gz: 2, rot: 0 },
      { uid: 'kr-20', pieceId: 'kiriDenseMistBank', gx: 4, gz: 2, rot: 1 },
      { uid: 'kr-21', pieceId: 'kiriDenseMistBank', gx: 0, gz: -3, rot: 2 },
    ],
  },

  kiriCommercialDistrict: {
    id: 'kiriCommercialDistrict',
    village: 'hiddenMist',
    name: 'Mist Commercial District',
    subtitle: 'Trade guildhall, covered bazaar, apothecary, scroll shop & canal villas',
    pieces: [
      // Grand Trade & Shipping Guildhall centerpiece anchoring the upper market square
      { uid: 'km-01', pieceId: 'kiriHarborGuildhall', gx: 0, gz: -2, rot: 0 },
      // Framing karst sea-stacks & cylindrical skyline towers behind the commercial ward
      { uid: 'km-02', pieceId: 'kiriKarstSpire', gx: -7, gz: -7, rot: 0 },
      { uid: 'km-03', pieceId: 'kiriKarstSpire', gx: 7, gz: -7, rot: 1 },
      { uid: 'km-04', pieceId: 'kiriTallMossTower', gx: -2, gz: -3, rot: 0 },
      { uid: 'km-05', pieceId: 'kiriPlumDomeTower', gx: 2, gz: -3, rot: 1 },
      // Left commercial avenue: Covered Bazaar Arcade, Apothecary Shop & Stepped Moss Duplex
      { uid: 'km-06', pieceId: 'kiriMerchantArcade', gx: -3, gz: -1, rot: 1 },
      { uid: 'km-07', pieceId: 'kiriApothecaryShop', gx: -3, gz: 1, rot: 1 },
      { uid: 'km-08', pieceId: 'kiriTerraceDuplex', gx: -2, gz: 3, rot: 2 },
      // Right commercial & residential quarter: Scroll Bookshop, Clan Courtyard Villa & Tea Izakaya
      { uid: 'km-09', pieceId: 'kiriScrollBookshop', gx: 3, gz: -1, rot: 3 },
      { uid: 'km-10', pieceId: 'kiriCourtyardVilla', gx: 3, gz: 2, rot: 3 },
      { uid: 'km-11', pieceId: 'kiriTeaIzakaya', gx: 1, gz: 1, rot: 0 },
      // Foreground canal crossing: Stone Arch Bridge, Stilt Fisherman's House & Harbor Market
      { uid: 'km-12', pieceId: 'kiriCanalBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'km-13', pieceId: 'kiriStiltCanalHouse', gx: 0, gz: 3, rot: 0 },
      { uid: 'km-14', pieceId: 'kiriLowMossHouse', gx: -1, gz: 1, rot: 0 },
      { uid: 'km-15', pieceId: 'kiriHarborMarket', gx: -3, gz: 2, rot: 0 },
      // Rolling Kirigakure sea-fog banks framing the market perimeter
      { uid: 'km-16', pieceId: 'kiriDenseMistBank', gx: -4, gz: 0, rot: 0 },
      { uid: 'km-17', pieceId: 'kiriDenseMistBank', gx: 4, gz: 0, rot: 2 },
    ],
  },

  kiriCanalHarbor: {
    id: 'kiriCanalHarbor',
    village: 'hiddenMist',
    name: 'Mist Canal Harbor',
    subtitle: 'Steam bathhouse, Swordsmen armory, canal bridge, market & pier',
    pieces: [
      // Grand Mist-Steam Bathhouse Inn anchoring the upper harbor square
      { uid: 'kh-01', pieceId: 'kiriMistBathhouse', gx: 0, gz: -2, rot: 0 },
      // Framing karst sea-stacks & cylindrical skyline towers
      { uid: 'kh-02', pieceId: 'kiriKarstSpire', gx: -7, gz: -7, rot: 0 },
      { uid: 'kh-03', pieceId: 'kiriKarstSpire', gx: 7, gz: -7, rot: 1 },
      { uid: 'kh-04', pieceId: 'kiriTallMossTower', gx: -2, gz: -3, rot: 0 },
      { uid: 'kh-05', pieceId: 'kiriPlumDomeTower', gx: 2, gz: -3, rot: 0 },
      // Left canal promenade: Swordsmen Armory, Tea Izakaya, Roundhouse & Watchtower
      { uid: 'kh-06', pieceId: 'kiriSwordsmenArmory', gx: -3, gz: -1, rot: 1 },
      { uid: 'kh-07', pieceId: 'kiriTeaIzakaya', gx: -2, gz: 1, rot: 1 },
      { uid: 'kh-08', pieceId: 'kiriLowMossHouse', gx: -3, gz: 2, rot: 0 },
      { uid: 'kh-09', pieceId: 'kiriBlueDomeTower', gx: -2, gz: 3, rot: 0 },
      // Right canal promenade: Harbor Fish Market, Canal Rowhouse & Roundhouse
      { uid: 'kh-10', pieceId: 'kiriHarborMarket', gx: 3, gz: -1, rot: 3 },
      { uid: 'kh-11', pieceId: 'kiriCanalRowhouse', gx: 3, gz: 1, rot: 3 },
      { uid: 'kh-12', pieceId: 'kiriPlumDomeHouse', gx: 2, gz: 3, rot: 2 },
      // Central stone arch canal bridge & foreground wooden harbor pier
      { uid: 'kh-13', pieceId: 'kiriCanalBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'kh-14', pieceId: 'kiriMistHarborPier', gx: 0, gz: 3, rot: 0 },
      // Sea-fog banks rolling across the canal waters
      { uid: 'kh-15', pieceId: 'kiriDenseMistBank', gx: -4, gz: 1, rot: 0 },
      { uid: 'kh-16', pieceId: 'kiriDenseMistBank', gx: 4, gz: 3, rot: 2 },
    ],
  },

  kiriFortressTown: {
    id: 'kiriFortressTown',
    village: 'hiddenMist',
    name: 'Misty Fortress Ward',
    subtitle: 'ANBU barracks, Swordsmen armory, cliff terraces & walled gate',
    pieces: [
      // Upper karst cliff terraces & backdrop spires
      { uid: 'kf-01', pieceId: 'kiriCliffTerrace', gx: -2, gz: -2, rot: 0 },
      { uid: 'kf-02', pieceId: 'kiriCliffTerrace', gx: 2, gz: -2, rot: 1 },
      { uid: 'kf-03', pieceId: 'kiriKarstSpire', gx: -7, gz: -7, rot: 0 },
      { uid: 'kf-04', pieceId: 'kiriKarstSpire', gx: 7, gz: -7, rot: 2 },
      // Tall cylindrical watch & residential towers
      { uid: 'kf-05', pieceId: 'kiriTallMossTower', gx: 0, gz: -4, rot: 0 },
      { uid: 'kf-06', pieceId: 'kiriPlumDomeTower', gx: -4, gz: -2, rot: 0 },
      { uid: 'kf-07', pieceId: 'kiriBlueDomeTower', gx: 4, gz: -2, rot: 3 },
      // Central garrison courtyard: Hunter-Nin Barracks, Tea Shop & Armory
      { uid: 'kf-08', pieceId: 'kiriAnbuBarracks', gx: -2, gz: 0, rot: 0 },
      { uid: 'kf-09', pieceId: 'kiriTeaIzakaya', gx: 0, gz: 0, rot: 0 },
      { uid: 'kf-10', pieceId: 'kiriSwordsmenArmory', gx: 2, gz: 0, rot: 0 },
      // Continuous fortified front wall & arched Main Gate
      { uid: 'kf-11', pieceId: 'kiriPerimeterWall', gx: -3, gz: 2, rot: 0 },
      { uid: 'kf-12', pieceId: 'kiriMainGate', gx: 0, gz: 2, rot: 0 },
      { uid: 'kf-13', pieceId: 'kiriPerimeterWall', gx: 3, gz: 2, rot: 0 },
      // Outer gate roundhouses & mist bank
      { uid: 'kf-14', pieceId: 'kiriLowMossHouse', gx: -2, gz: 3, rot: 0 },
      { uid: 'kf-15', pieceId: 'kiriPlumDomeHouse', gx: 2, gz: 3, rot: 0 },
      { uid: 'kf-16', pieceId: 'kiriDenseMistBank', gx: 0, gz: 4, rot: 0 },
    ],
  },

  iwaFortressValley: {
    id: 'iwaFortressValley',
    village: 'hiddenStone',
    name: 'Iwagakure Citadel',
    subtitle: 'Tsuchikage Spire, beehive towers, cliff colonnade & waterfalls',
    pieces: [
      { uid: 'iw-01', pieceId: 'iwaTsuchikageSpire', gx: 0, gz: -2, rot: 0 },
      { uid: 'iw-02', pieceId: 'iwaSteppedBeehiveTower', gx: -2, gz: -2, rot: 0 },
      { uid: 'iw-03', pieceId: 'iwaSteppedBeehiveTower', gx: 2, gz: -2, rot: 1 },
      { uid: 'iw-04', pieceId: 'iwaTwinSpireCitadel', gx: -3, gz: -1, rot: 0 },
      { uid: 'iw-05', pieceId: 'iwaTwinSpireCitadel', gx: 3, gz: -1, rot: 0 },
      { uid: 'iw-06', pieceId: 'iwaCanyonWaterfallCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'iw-07', pieceId: 'iwaCanyonWaterfallCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'iw-08', pieceId: 'iwaSuspensionSkyBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'iw-09', pieceId: 'iwaBeehiveStoneHouse', gx: -2, gz: 0, rot: 0 },
      { uid: 'iw-10', pieceId: 'iwaBeehiveStoneHouse', gx: 2, gz: 0, rot: 3 },
      { uid: 'iw-11', pieceId: 'iwaClusteredCragDwellings', gx: -3, gz: 1, rot: 1 },
      { uid: 'iw-12', pieceId: 'iwaClusteredCragDwellings', gx: 3, gz: 1, rot: 3 },
      { uid: 'iw-13', pieceId: 'iwaCanyonMainGate', gx: 0, gz: 3, rot: 0 },
      { uid: 'iw-14', pieceId: 'iwaCurvedArcadeParapet', gx: -3, gz: 3, rot: 0 },
      { uid: 'iw-15', pieceId: 'iwaCurvedArcadeParapet', gx: 3, gz: 3, rot: 0 },
      { uid: 'iw-16', pieceId: 'iwaCliffsideStepHouse', gx: -1, gz: 1, rot: 0 },
      { uid: 'iw-17', pieceId: 'iwaBeehiveStoneHouse', gx: 1, gz: 1, rot: 1 },
      { uid: 'iw-18', pieceId: 'iwaCanyonBoulderMist', gx: -3, gz: 4, rot: 0 },
    ],
  },

  iwaCommercialDistrict: {
    id: 'iwaCommercialDistrict',
    village: 'hiddenStone',
    name: 'Stone Commercial District',
    subtitle: 'Trade guildhall, shinobi forge, soba bar, apothecary, scroll shop & villas',
    pieces: [
      // Grand Earth-Country Trade Guildhall centerpiece anchoring the upper plaza
      { uid: 'id-01', pieceId: 'iwaEarthTradeGuildhall', gx: 0, gz: -2, rot: 0 },
      // Framing canyon waterfall crags & stepped beehive skyline towers
      { uid: 'id-02', pieceId: 'iwaCanyonWaterfallCrag', gx: -4, gz: -4, rot: 0 },
      { uid: 'id-03', pieceId: 'iwaCanyonWaterfallCrag', gx: 4, gz: -4, rot: 3 },
      { uid: 'id-04', pieceId: 'iwaSteppedBeehiveTower', gx: -2, gz: -3, rot: 0 },
      { uid: 'id-05', pieceId: 'iwaSteppedBeehiveTower', gx: 2, gz: -3, rot: 1 },
      // Left commercial row: Shinobi Forge, Mountain Herb Apothecary & Cantilevered Cliffside Villa
      { uid: 'id-06', pieceId: 'iwaBlacksmithForge', gx: -3, gz: -1, rot: 1 },
      { uid: 'id-07', pieceId: 'iwaHerbApothecary', gx: -3, gz: 1, rot: 1 },
      { uid: 'id-08', pieceId: 'iwaCantileverCliffVilla', gx: -2, gz: 2, rot: 0 },
      // Right commercial & residential row: Scroll & Map Shop, Walled Courtyard Arch House & Soba Bar
      { uid: 'id-09', pieceId: 'iwaScrollMerchant', gx: 3, gz: -1, rot: 3 },
      { uid: 'id-10', pieceId: 'iwaCourtyardArchHouse', gx: 3, gz: 2, rot: 3 },
      { uid: 'id-11', pieceId: 'iwaStoneNoodleHouse', gx: -1, gz: 1, rot: 0 },
      // Central sky-bridge crossing, Beehive Stone House, Twin-Dome Duplex & foreground arched colonnade
      { uid: 'id-12', pieceId: 'iwaSuspensionSkyBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'id-13', pieceId: 'iwaBeehiveStoneHouse', gx: 1, gz: 1, rot: 0 },
      { uid: 'id-14', pieceId: 'iwaTwinBeehiveDuplex', gx: 0, gz: 3, rot: 0 },
      { uid: 'id-15', pieceId: 'iwaCurvedArcadeParapet', gx: -3, gz: 4, rot: 0 },
      // Atmospheric canyon rock outcrops flanking the district
      { uid: 'id-16', pieceId: 'iwaCanyonBoulderMist', gx: -4, gz: 0, rot: 0 },
      { uid: 'id-17', pieceId: 'iwaCanyonBoulderMist', gx: 4, gz: 0, rot: 2 },
    ],
  },

  iwaCanyonMarketRidge: {
    id: 'iwaCanyonMarketRidge',
    village: 'hiddenStone',
    name: 'Canyon Market Ridge',
    subtitle: 'Earth hearth inn, clay kiln workshop, mineral bazaar & clan manor',
    pieces: [
      { uid: 'im-01', pieceId: 'iwaEarthTeaInn', gx: 0, gz: -2, rot: 0 },
      { uid: 'im-02', pieceId: 'iwaSteppedBeehiveTower', gx: -2, gz: -2, rot: 0 },
      { uid: 'im-03', pieceId: 'iwaSteppedBeehiveTower', gx: 2, gz: -2, rot: 2 },
      { uid: 'im-04', pieceId: 'iwaCanyonWaterfallCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'im-05', pieceId: 'iwaCanyonWaterfallCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'im-06', pieceId: 'iwaClayKilnWorkshop', gx: -3, gz: 0, rot: 1 },
      { uid: 'im-07', pieceId: 'iwaStoneBazaarStall', gx: 3, gz: 0, rot: 3 },
      { uid: 'im-08', pieceId: 'iwaSuspensionSkyBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'im-09', pieceId: 'iwaBeehiveStoneHouse', gx: -1, gz: 1, rot: 0 },
      { uid: 'im-10', pieceId: 'iwaCliffsideStepHouse', gx: 1, gz: 1, rot: 0 },
      { uid: 'im-11', pieceId: 'iwaTerracedClanManor', gx: 3, gz: 2, rot: 3 },
      { uid: 'im-12', pieceId: 'iwaClusteredCragDwellings', gx: -2, gz: 2, rot: 0 },
      { uid: 'im-13', pieceId: 'iwaCurvedArcadeParapet', gx: 0, gz: 3, rot: 0 },
      { uid: 'im-14', pieceId: 'iwaBeehiveStoneHouse', gx: -3, gz: 3, rot: 1 },
      { uid: 'im-15', pieceId: 'iwaCanyonBoulderMist', gx: -4, gz: -2, rot: 0 },
    ],
  },

  iwaGateBastion: {
    id: 'iwaGateBastion',
    village: 'hiddenStone',
    name: 'Stone Gate Bastion',
    subtitle: 'Main canyon gate, bastion ramparts, Explosion Corps barracks & cliffs',
    pieces: [
      { uid: 'ib-01', pieceId: 'iwaCliffPlateauTerrace', gx: -2, gz: -2, rot: 0 },
      { uid: 'ib-02', pieceId: 'iwaCliffPlateauTerrace', gx: 2, gz: -2, rot: 1 },
      { uid: 'ib-03', pieceId: 'iwaCanyonWaterfallCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'ib-04', pieceId: 'iwaCanyonWaterfallCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'ib-05', pieceId: 'iwaSteppedBeehiveTower', gx: 0, gz: -3, rot: 0 },
      { uid: 'ib-06', pieceId: 'iwaExplosionCorpsBarracks', gx: -2, gz: 0, rot: 0 },
      { uid: 'ib-07', pieceId: 'iwaExplosionCorpsBarracks', gx: 2, gz: 0, rot: 0 },
      { uid: 'ib-08', pieceId: 'iwaBeehiveStoneHouse', gx: 0, gz: 0, rot: 0 },
      { uid: 'ib-09', pieceId: 'iwaBastionWall', gx: -3, gz: 2, rot: 0 },
      { uid: 'ib-10', pieceId: 'iwaCanyonMainGate', gx: 0, gz: 2, rot: 0 },
      { uid: 'ib-11', pieceId: 'iwaBastionWall', gx: 3, gz: 2, rot: 0 },
      { uid: 'ib-12', pieceId: 'iwaTwinSpireCitadel', gx: -4, gz: -1, rot: 1 },
      { uid: 'ib-13', pieceId: 'iwaTwinSpireCitadel', gx: 4, gz: -1, rot: 3 },
      { uid: 'ib-14', pieceId: 'iwaCurvedArcadeParapet', gx: -2, gz: 3, rot: 0 },
      { uid: 'ib-15', pieceId: 'iwaCurvedArcadeParapet', gx: 2, gz: 3, rot: 0 },
    ],
  },

  sunaKazekageCitadel: {
    id: 'sunaKazekageCitadel',
    village: 'hiddenSand',
    name: 'Sunagakure Citadel',
    subtitle: 'Kazekage Grand Dome, wind-power spires, adobe domes & cleft gate',
    pieces: [
      { uid: 'sc-01', pieceId: 'sunaKazekageResidence', gx: 0, gz: -2, rot: 0 },
      { uid: 'sc-02', pieceId: 'sunaWindTurbineSpire', gx: -2, gz: -2, rot: 0 },
      { uid: 'sc-03', pieceId: 'sunaWindTurbineSpire', gx: 2, gz: -2, rot: 1 },
      { uid: 'sc-04', pieceId: 'sunaTwinDomeObservatory', gx: -3, gz: -1, rot: 1 },
      { uid: 'sc-05', pieceId: 'sunaTwinDomeObservatory', gx: 3, gz: -1, rot: 3 },
      { uid: 'sc-06', pieceId: 'sunaSandstoneMesaCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'sc-07', pieceId: 'sunaSandstoneMesaCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'sc-08', pieceId: 'sunaCanyonSuspensionBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'sc-09', pieceId: 'sunaAdobeDomeHouse', gx: -2, gz: 0, rot: 0 },
      { uid: 'sc-10', pieceId: 'sunaAdobeDomeHouse', gx: 2, gz: 0, rot: 3 },
      { uid: 'sc-11', pieceId: 'sunaClusteredDomeHomes', gx: -3, gz: 1, rot: 1 },
      { uid: 'sc-12', pieceId: 'sunaClusteredDomeHomes', gx: 3, gz: 1, rot: 3 },
      { uid: 'sc-13', pieceId: 'sunaWindcatcherTowerHouse', gx: -1, gz: 1, rot: 0 },
      { uid: 'sc-14', pieceId: 'sunaAdobeDomeHouse', gx: 1, gz: 1, rot: 1 },
      { uid: 'sc-15', pieceId: 'sunaCanyonMainGate', gx: 0, gz: 3, rot: 0 },
      { uid: 'sc-16', pieceId: 'sunaWindbreakWall', gx: -3, gz: 3, rot: 0 },
      { uid: 'sc-17', pieceId: 'sunaWindbreakWall', gx: 3, gz: 3, rot: 0 },
      { uid: 'sc-18', pieceId: 'sunaDesertOasisDune', gx: 0, gz: 5, rot: 0 },
    ],
  },

  sunaMedicalMarketQuarter: {
    id: 'sunaMedicalMarketQuarter',
    village: 'hiddenSand',
    name: 'Hospital & Market Quarter',
    subtitle: 'General Hospital (医), Kazekage Ring Skywalk, clay silos, flat-roof shops & cistern',
    pieces: [
      { uid: 'sm-01', pieceId: 'sunaGeneralHospital', gx: 0, gz: -2, rot: 0 },
      { uid: 'sm-02', pieceId: 'sunaClaySiloHighrise', gx: -2, gz: -2, rot: 0 },
      { uid: 'sm-03', pieceId: 'sunaClaySiloHighrise', gx: 2, gz: -2, rot: 3 },
      { uid: 'sm-04', pieceId: 'sunaStackedDrumApartments', gx: -3, gz: -2, rot: 1 },
      { uid: 'sm-05', pieceId: 'sunaWaterTowerCistern', gx: 3, gz: -2, rot: 3 },
      { uid: 'sm-06', pieceId: 'sunaSandstoneMesaCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'sm-07', pieceId: 'sunaSandstoneMesaCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'sm-08', pieceId: 'sunaWindTurbineSpire', gx: 0, gz: -4, rot: 0 },
      { uid: 'sm-09', pieceId: 'sunaKazekageRingSkywalk', gx: 0, gz: 0, rot: 0 },
      { uid: 'sm-10', pieceId: 'sunaCornerMerchantHall', gx: -2, gz: 0, rot: 1 },
      { uid: 'sm-11', pieceId: 'sunaShinobiRamenTeahouse', gx: 2, gz: 0, rot: 3 },
      { uid: 'sm-12', pieceId: 'sunaStackedDrumApartments', gx: -4, gz: 0, rot: 1 },
      { uid: 'sm-13', pieceId: 'sunaPuppetWorkshop', gx: 4, gz: 0, rot: 3 },
      { uid: 'sm-14', pieceId: 'sunaFlatRoofAdobeHouse', gx: -2, gz: 2, rot: 0 },
      { uid: 'sm-15', pieceId: 'sunaCornerMerchantHall', gx: 2, gz: 2, rot: 0 },
      { uid: 'sm-16', pieceId: 'sunaClaySiloHighrise', gx: -4, gz: 2, rot: 0 },
      { uid: 'sm-17', pieceId: 'sunaWaterTowerCistern', gx: 4, gz: 2, rot: 3 },
      { uid: 'sm-18', pieceId: 'sunaDesertOasisDune', gx: 0, gz: 3, rot: 0 },
    ],
  },

  sunaCaravanBazaar: {
    id: 'sunaCaravanBazaar',
    village: 'hiddenSand',
    name: 'Desert Caravan Souk',
    subtitle: 'Oasis inn, Puppet Brigade workshop, spice souk & courtyard villa',
    pieces: [
      { uid: 'sb-01', pieceId: 'sunaCaravanTeaInn', gx: 0, gz: -2, rot: 0 },
      { uid: 'sb-02', pieceId: 'sunaWindTurbineSpire', gx: -2, gz: -2, rot: 0 },
      { uid: 'sb-03', pieceId: 'sunaWindTurbineSpire', gx: 2, gz: -2, rot: 2 },
      { uid: 'sb-04', pieceId: 'sunaSandstoneMesaCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'sb-05', pieceId: 'sunaSandstoneMesaCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'sb-06', pieceId: 'sunaPuppetWorkshop', gx: -3, gz: 0, rot: 1 },
      { uid: 'sb-07', pieceId: 'sunaDesertSoukBazaar', gx: 3, gz: 0, rot: 3 },
      { uid: 'sb-08', pieceId: 'sunaCanyonSuspensionBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'sb-09', pieceId: 'sunaAdobeDomeHouse', gx: -1, gz: 1, rot: 0 },
      { uid: 'sb-10', pieceId: 'sunaWindcatcherTowerHouse', gx: 1, gz: 1, rot: 0 },
      { uid: 'sb-11', pieceId: 'sunaOasisCourtyardVilla', gx: 3, gz: 2, rot: 3 },
      { uid: 'sb-12', pieceId: 'sunaClusteredDomeHomes', gx: -2, gz: 2, rot: 0 },
      { uid: 'sb-13', pieceId: 'sunaWindbreakWall', gx: 0, gz: 3, rot: 0 },
      { uid: 'sb-14', pieceId: 'sunaAdobeDomeHouse', gx: -3, gz: 3, rot: 1 },
      { uid: 'sb-15', pieceId: 'sunaDesertOasisDune', gx: -4, gz: -2, rot: 0 },
    ],
  },

  sunaCleftGateFortress: {
    id: 'sunaCleftGateFortress',
    village: 'hiddenSand',
    name: 'Cleft Gate Fortress',
    subtitle: 'Narrow canyon cleft gate, crater ramparts, Wind-Corps barracks & mesas',
    pieces: [
      { uid: 'sg-01', pieceId: 'sunaCraterTerrace', gx: -2, gz: -2, rot: 0 },
      { uid: 'sg-02', pieceId: 'sunaCraterTerrace', gx: 2, gz: -2, rot: 1 },
      { uid: 'sg-03', pieceId: 'sunaSandstoneMesaCrag', gx: -3, gz: -4, rot: 0 },
      { uid: 'sg-04', pieceId: 'sunaSandstoneMesaCrag', gx: 3, gz: -4, rot: 3 },
      { uid: 'sg-05', pieceId: 'sunaWindTurbineSpire', gx: 0, gz: -3, rot: 0 },
      { uid: 'sg-06', pieceId: 'sunaWindCorpsBarracks', gx: -2, gz: 0, rot: 0 },
      { uid: 'sg-07', pieceId: 'sunaWindCorpsBarracks', gx: 2, gz: 0, rot: 0 },
      { uid: 'sg-08', pieceId: 'sunaAdobeDomeHouse', gx: 0, gz: 0, rot: 0 },
      { uid: 'sg-09', pieceId: 'sunaCraterBastionWall', gx: -3, gz: 2, rot: 0 },
      { uid: 'sg-10', pieceId: 'sunaCanyonMainGate', gx: 0, gz: 2, rot: 0 },
      { uid: 'sg-11', pieceId: 'sunaCraterBastionWall', gx: 3, gz: 2, rot: 0 },
      { uid: 'sg-12', pieceId: 'sunaTwinDomeObservatory', gx: -4, gz: -1, rot: 1 },
      { uid: 'sg-13', pieceId: 'sunaTwinDomeObservatory', gx: 4, gz: -1, rot: 3 },
      { uid: 'sg-14', pieceId: 'sunaWindbreakWall', gx: -2, gz: 3, rot: 0 },
      { uid: 'sg-15', pieceId: 'sunaWindbreakWall', gx: 2, gz: 3, rot: 0 },
    ],
  },

  konohaHokageCitadel: {
    id: 'konohaHokageCitadel',
    village: 'hiddenLeaf',
    name: 'Konohagakure Citadel',
    subtitle: 'Hokage Mansion (火), Hokage Monument Rock Faces, Blue Pagoda, Ichiraku Ramen & あ/ん Main Gate',
    pieces: [
      // Carved Hokage Monument Rock Faces towering along the north cliff backdrop (3x2 at gx=0, gz=-4)
      { uid: 'kh-01', pieceId: 'konohaHokageMonument', gx: 0, gz: -4, rot: 0 },
      // Iconic circular vermilion Hokage Residence Mansion below the monument (3x3 at gx=0, gz=-2)
      { uid: 'kh-02', pieceId: 'konohaHokageMansion', gx: 0, gz: -2, rot: 0 },
      // Multi-tier Blue Pagoda & cylindrical Vermilion Watchtowers framing the skyline
      { uid: 'kh-03', pieceId: 'konohaBluePagodaTower', gx: -3, gz: -2, rot: 0 },
      { uid: 'kh-04', pieceId: 'konohaRedRoofTower', gx: 3, gz: -2, rot: 0 },
      { uid: 'kh-05', pieceId: 'konohaAviaryTower', gx: -4, gz: -4, rot: 0 },
      { uid: 'kh-06', pieceId: 'konohaAviaryTower', gx: 4, gz: -4, rot: 0 },
      // Left & right village avenues flanking the open Hokage ceremonial plaza
      { uid: 'kh-07', pieceId: 'konohaGreenRoofDuplex', gx: -3, gz: 0, rot: 1 },
      { uid: 'kh-08', pieceId: 'konohaApartmentBlock', gx: 3, gz: 0, rot: 3 },
      { uid: 'kh-09', pieceId: 'konohaIchirakuRamen', gx: -2, gz: 1, rot: 0 },
      { uid: 'kh-10', pieceId: 'konohaRedRoofHouse', gx: 2, gz: 1, rot: 0 },
      // Foreground Konoha あ/ん Main Village Gate & fortified pipe-lined perimeter walls
      { uid: 'kh-11', pieceId: 'konohaMainGate', gx: 0, gz: 3, rot: 0 },
      { uid: 'kh-12', pieceId: 'konohaPerimeterWall', gx: -3, gz: 3, rot: 0 },
      { uid: 'kh-13', pieceId: 'konohaPerimeterWall', gx: 3, gz: 3, rot: 0 },
    ],
  },

  konohaCommercialStreet: {
    id: 'konohaCommercialStreet',
    village: 'hiddenLeaf',
    name: 'Konoha Commercial District',
    subtitle:
      'Grand Merchant Arcade, Izakaya Tavern, Ichiraku Ramen, Bookstore, General Store, Yakiniku Q & Konoha Houses',
    pieces: [
      // Upper commercial square: Grand Merchant Arcade centerpiece flanked by General Hospital & Sento Bathhouse
      { uid: 'ks-01', pieceId: 'konohaTattooTeaParlor', gx: 0, gz: -3, rot: 0 },
      { uid: 'ks-02', pieceId: 'konohaHospitalBuilding', gx: -3, gz: -3, rot: 0 },
      { uid: 'ks-03', pieceId: 'konohaBathhouseSento', gx: 3, gz: -3, rot: 0 },
      // West commercial avenue facing the open central street (rot: 1)
      { uid: 'ks-04', pieceId: 'konohaIzakayaTavern', gx: -3, gz: -1, rot: 1 },
      { uid: 'ks-05', pieceId: 'konohaGeneralStoreMarket', gx: -3, gz: 1, rot: 1 },
      { uid: 'ks-06', pieceId: 'konohaBookstoreScrollShop', gx: -4, gz: 3, rot: 1 },
      // East commercial avenue facing the open central street (rot: 3)
      { uid: 'ks-07', pieceId: 'konohaYakinikuRestaurant', gx: 3, gz: -1, rot: 3 },
      { uid: 'ks-08', pieceId: 'konohaNinjaToolShop', gx: 3, gz: 1, rot: 3 },
      { uid: 'ks-09', pieceId: 'konohaCourtyardGardenVilla', gx: 3, gz: 3, rot: 3 },
      // Central boulevard crossing & market square
      { uid: 'ks-10', pieceId: 'konohaUtilityOverpass', gx: 0, gz: -1, rot: 0 },
      { uid: 'ks-11', pieceId: 'konohaIchirakuRamen', gx: -1, gz: 1, rot: 0 },
      { uid: 'ks-12', pieceId: 'konohaDangoTeahouse', gx: 1, gz: 1, rot: 0 },
      { uid: 'ks-13', pieceId: 'konohaYamanakaFlowers', gx: 0, gz: 2, rot: 0 },
      // South residential promenade
      { uid: 'ks-14', pieceId: 'konohaRoofGardenTownhouse', gx: -2, gz: 3, rot: 0 },
      { uid: 'ks-15', pieceId: 'konohaCornerBalconyHouse', gx: -1, gz: 4, rot: 0 },
      { uid: 'ks-16', pieceId: 'konohaCylindricalLoftHouse', gx: 1, gz: 4, rot: 0 },
    ],
  },

  konohaClanAndAcademy: {
    id: 'konohaClanAndAcademy',
    village: 'hiddenLeaf',
    name: 'Academy & Clan Quarter',
    subtitle:
      'Ninja Academy & Swing Tree, Chunin Exam Arena, Clan Compound, Courtyard Koi Villa & Konoha Residential Homes',
    pieces: [
      { uid: 'ka-01', pieceId: 'konohaNinjaAcademy', gx: -2, gz: -2, rot: 0 },
      { uid: 'ka-02', pieceId: 'konohaChuninArena', gx: 2, gz: -2, rot: 0 },
      { uid: 'ka-03', pieceId: 'konohaBluePagodaTower', gx: 0, gz: -3, rot: 0 },
      { uid: 'ka-04', pieceId: 'konohaClanCompound', gx: -2, gz: 1, rot: 0 },
      { uid: 'ka-05', pieceId: 'konohaCourtyardGardenVilla', gx: 2, gz: 1, rot: 0 },
      { uid: 'ka-06', pieceId: 'konohaWoodenBridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'ka-07', pieceId: 'konohaNakaShrine', gx: 0, gz: 3, rot: 0 },
      { uid: 'ka-08', pieceId: 'konohaCornerBalconyHouse', gx: -4, gz: 0, rot: 1 },
      { uid: 'ka-09', pieceId: 'konohaCylindricalLoftHouse', gx: 4, gz: 0, rot: 3 },
      { uid: 'ka-10', pieceId: 'konohaRoofGardenTownhouse', gx: -3, gz: 3, rot: 0 },
      { uid: 'ka-11', pieceId: 'konohaTrainingGround', gx: 3, gz: 3, rot: 0 },
    ],
  },

  konohaForestGateDefense: {
    id: 'konohaForestGateDefense',
    village: 'hiddenLeaf',
    name: 'Forest of Death & Gate Defense',
    subtitle: 'Konoha あ/ん Main Gate, pipe ramparts, ANBU cliff bunker, Aviary Spire & Forest of Death giant tree',
    pieces: [
      { uid: 'kf-01', pieceId: 'konohaForestOfDeathTree', gx: -2, gz: -2, rot: 0 },
      { uid: 'kf-02', pieceId: 'konohaForestOfDeathTree', gx: 2, gz: -2, rot: 1 },
      { uid: 'kf-03', pieceId: 'konohaAnbuWatchpost', gx: 0, gz: -3, rot: 0 },
      { uid: 'kf-04', pieceId: 'konohaAviaryTower', gx: -4, gz: -1, rot: 0 },
      { uid: 'kf-05', pieceId: 'konohaAviaryTower', gx: 4, gz: -1, rot: 0 },
      { uid: 'kf-06', pieceId: 'konohaTrainingGround', gx: 0, gz: 0, rot: 0 },
      { uid: 'kf-07', pieceId: 'konohaRedRoofTower', gx: -3, gz: 0, rot: 0 },
      { uid: 'kf-08', pieceId: 'konohaRedRoofTower', gx: 3, gz: 0, rot: 0 },
      { uid: 'kf-09', pieceId: 'konohaPerimeterWall', gx: -3, gz: 2, rot: 0 },
      { uid: 'kf-10', pieceId: 'konohaMainGate', gx: 0, gz: 2, rot: 0 },
      { uid: 'kf-11', pieceId: 'konohaPerimeterWall', gx: 3, gz: 2, rot: 0 },
    ],
  },

  kumoPropsFoliagePack: {
    id: 'kumoPropsFoliagePack',
    village: 'hiddenCloud',
    name: 'Cloud Props & Foliage Pack',
    subtitle: 'Alpine pine groves, lightning arrester arrays, mountain streetlamps, cargo racks & clouds',
    pieces: [
      { uid: 'kp-01', pieceId: 'kumoPeakSpire', gx: -3, gz: -3, rot: 0 },
      { uid: 'kp-02', pieceId: 'kumoPeakSpire', gx: 3, gz: -3, rot: 2 },
      { uid: 'kp-03', pieceId: 'kumoCloudBank', gx: 0, gz: -3, rot: 0 },
      { uid: 'kp-04', pieceId: 'kumoAlpinePineGrove', gx: -2, gz: -1, rot: 0 },
      { uid: 'kp-05', pieceId: 'kumoLightningRodCluster', gx: 0, gz: -1, rot: 0 },
      { uid: 'kp-06', pieceId: 'kumoAlpinePineGrove', gx: 2, gz: -1, rot: 2 },
      { uid: 'kp-07', pieceId: 'kumoValleyPlaza', gx: -1, gz: 0, rot: 0 },
      { uid: 'kp-08', pieceId: 'kumoValleyPlaza', gx: 1, gz: 0, rot: 0 },
      { uid: 'kp-09', pieceId: 'kumoMountainBrazierWalk', gx: -2, gz: 1, rot: 0 },
      { uid: 'kp-10', pieceId: 'kumoCargoDepotProps', gx: 0, gz: 1, rot: 0 },
      { uid: 'kp-11', pieceId: 'kumoMountainBrazierWalk', gx: 2, gz: 1, rot: 2 },
      { uid: 'kp-12', pieceId: 'kumoSupplyPost', gx: -3, gz: 2, rot: 0 },
      { uid: 'kp-13', pieceId: 'kumoAlpinePineGrove', gx: 3, gz: 2, rot: 1 },
      { uid: 'kp-14', pieceId: 'kumoValleyPlaza', gx: 0, gz: 2, rot: 0 },
    ],
  },

  sunaPropsFoliagePack: {
    id: 'sunaPropsFoliagePack',
    village: 'hiddenSand',
    name: 'Sand Props & Foliage Pack',
    subtitle: 'Oasis date palms, agave groves, desert wind turbines, caravan carts & sandstone hoodoos',
    pieces: [
      { uid: 'sp-01', pieceId: 'sunaSandstoneMesaCrag', gx: -3, gz: -3, rot: 0 },
      { uid: 'sp-02', pieceId: 'sunaSandstoneMesaCrag', gx: 3, gz: -3, rot: 3 },
      { uid: 'sp-03', pieceId: 'sunaDesertOasisDune', gx: 0, gz: -3, rot: 0 },
      { uid: 'sp-04', pieceId: 'sunaOasisPalmGrove', gx: -2, gz: -1, rot: 0 },
      { uid: 'sp-05', pieceId: 'sunaWindScoopProps', gx: 0, gz: -1, rot: 0 },
      { uid: 'sp-06', pieceId: 'sunaOasisPalmGrove', gx: 2, gz: -1, rot: 2 },
      { uid: 'sp-07', pieceId: 'sunaSandstoneCairnShrine', gx: -3, gz: 1, rot: 0 },
      { uid: 'sp-08', pieceId: 'sunaBazaarCartStall', gx: -1, gz: 1, rot: 0 },
      { uid: 'sp-09', pieceId: 'sunaBazaarCartStall', gx: 1, gz: 1, rot: 1 },
      { uid: 'sp-10', pieceId: 'sunaSandstoneCairnShrine', gx: 3, gz: 1, rot: 3 },
      { uid: 'sp-11', pieceId: 'sunaOasisPalmGrove', gx: 0, gz: 2, rot: 1 },
      { uid: 'sp-12', pieceId: 'sunaWindbreakWall', gx: -2, gz: 3, rot: 0 },
      { uid: 'sp-13', pieceId: 'sunaWindbreakWall', gx: 2, gz: 3, rot: 0 },
    ],
  },

  konohaPropsFoliagePack: {
    id: 'konohaPropsFoliagePack',
    village: 'hiddenLeaf',
    name: 'Leaf Props & Foliage Pack',
    subtitle: 'Sakura & maple park groves, bamboo well gardens, street poles, notice boards & yatai carts',
    pieces: [
      { uid: 'lp-01', pieceId: 'konohaForestOfDeathTree', gx: -3, gz: -3, rot: 0 },
      { uid: 'lp-02', pieceId: 'konohaTrainingGround', gx: 0, gz: -3, rot: 0 },
      { uid: 'lp-03', pieceId: 'konohaForestOfDeathTree', gx: 3, gz: -3, rot: 2 },
      { uid: 'lp-04', pieceId: 'konohaBambooGardenSet', gx: -2, gz: -1, rot: 0 },
      { uid: 'lp-05', pieceId: 'konohaSakuraMapleGrove', gx: 0, gz: -1, rot: 0 },
      { uid: 'lp-06', pieceId: 'konohaBambooGardenSet', gx: 2, gz: -1, rot: 1 },
      { uid: 'lp-07', pieceId: 'konohaStreetUtilityProps', gx: -2, gz: 1, rot: 0 },
      { uid: 'lp-08', pieceId: 'konohaFestivalStallProps', gx: 0, gz: 1, rot: 0 },
      { uid: 'lp-09', pieceId: 'konohaStreetUtilityProps', gx: 2, gz: 1, rot: 2 },
      { uid: 'lp-10', pieceId: 'konohaSakuraMapleGrove', gx: -2, gz: 3, rot: 0 },
      { uid: 'lp-11', pieceId: 'konohaBambooGardenSet', gx: 0, gz: 3, rot: 3 },
      { uid: 'lp-12', pieceId: 'konohaSakuraMapleGrove', gx: 2, gz: 3, rot: 2 },
    ],
  },

  konohaGreatClansQuarter: {
    id: 'konohaGreatClansQuarter',
    village: 'hiddenLeaf',
    name: 'Great Clans Quarter (Uchiha, Hyūga & Uzumaki)',
    subtitle: 'Uchiha Military Police compound, Hyūga Gentle Fist estate & Uzumaki Fūinjutsu sanctum along a grand leaf avenue',
    pieces: [
      { uid: 'gc-01', pieceId: 'konohaUchihaClanHQ', gx: -3, gz: -2, rot: 0 },
      { uid: 'gc-02', pieceId: 'konohaHyugaClanHQ', gx: 0, gz: -2, rot: 0 },
      { uid: 'gc-03', pieceId: 'konohaUzumakiClanHQ', gx: 3, gz: -2, rot: 0 },
      { uid: 'gc-04', pieceId: 'konohaSakuraMapleGrove', gx: -3, gz: 1, rot: 0 },
      { uid: 'gc-05', pieceId: 'konohaWoodenBridge', gx: 0, gz: 1, rot: 0 },
      { uid: 'gc-06', pieceId: 'konohaBambooGardenSet', gx: 3, gz: 1, rot: 1 },
      { uid: 'gc-07', pieceId: 'konohaStreetUtilityProps', gx: -2, gz: 3, rot: 0 },
      { uid: 'gc-08', pieceId: 'konohaMainGate', gx: 0, gz: 3, rot: 0 },
      { uid: 'gc-09', pieceId: 'konohaStreetUtilityProps', gx: 2, gz: 3, rot: 2 },
    ],
  },

  kiriPropsFoliagePack: {
    id: 'kiriPropsFoliagePack',
    village: 'hiddenMist',
    name: 'Mist Props & Foliage Pack',
    subtitle: 'Windswept mist-pines, rainforest ferns, canal reeds, mossy stone torii & coastal fog beacons',
    pieces: [
      { uid: 'mp-01', pieceId: 'kiriKarstSpire', gx: -5, gz: -5, rot: 0 },
      { uid: 'mp-02', pieceId: 'kiriDenseMistBank', gx: 0, gz: -3, rot: 0 },
      { uid: 'mp-03', pieceId: 'kiriKarstSpire', gx: 5, gz: -5, rot: 2 },
      { uid: 'mp-04', pieceId: 'kiriMistyPineGrove', gx: -2, gz: -1, rot: 0 },
      { uid: 'mp-05', pieceId: 'kiriMossStoneLanterns', gx: 0, gz: -1, rot: 0 },
      { uid: 'mp-06', pieceId: 'kiriMistyPineGrove', gx: 2, gz: -1, rot: 2 },
      { uid: 'mp-07', pieceId: 'kiriMistShrineBrazier', gx: -2, gz: 1, rot: 0 },
      { uid: 'mp-08', pieceId: 'kiriCanalReedDockProps', gx: 0, gz: 1, rot: 0 },
      { uid: 'mp-09', pieceId: 'kiriMistShrineBrazier', gx: 2, gz: 1, rot: 1 },
      { uid: 'mp-10', pieceId: 'kiriMistyPineGrove', gx: -3, gz: 3, rot: 3 },
      { uid: 'mp-11', pieceId: 'kiriCanalReedDockProps', gx: -1, gz: 2, rot: 1 },
      { uid: 'mp-12', pieceId: 'kiriMistHarborPier', gx: 1, gz: 3, rot: 0 },
    ],
  },

  iwaPropsFoliagePack: {
    id: 'iwaPropsFoliagePack',
    village: 'hiddenStone',
    name: 'Stone Props & Foliage Pack',
    subtitle: 'Canyon scrub junipers, stone quarry hoists, ore carts, clay amphora kilns & Earth waystones',
    pieces: [
      { uid: 'ip-01', pieceId: 'iwaCanyonWaterfallCrag', gx: -3, gz: -3, rot: 0 },
      { uid: 'ip-02', pieceId: 'iwaCanyonBoulderMist', gx: 0, gz: -3, rot: 0 },
      { uid: 'ip-03', pieceId: 'iwaCanyonWaterfallCrag', gx: 3, gz: -3, rot: 3 },
      { uid: 'ip-04', pieceId: 'iwaCanyonPineScrub', gx: -2, gz: -1, rot: 0 },
      { uid: 'ip-05', pieceId: 'iwaCanyonLanternWall', gx: 0, gz: -1, rot: 0 },
      { uid: 'ip-06', pieceId: 'iwaCanyonPineScrub', gx: 2, gz: -1, rot: 2 },
      { uid: 'ip-07', pieceId: 'iwaQuarryCraneCart', gx: -2, gz: 1, rot: 0 },
      { uid: 'ip-08', pieceId: 'iwaClayPotteryStall', gx: 0, gz: 1, rot: 0 },
      { uid: 'ip-09', pieceId: 'iwaQuarryCraneCart', gx: 2, gz: 1, rot: 3 },
      { uid: 'ip-10', pieceId: 'iwaCanyonPineScrub', gx: -3, gz: 2, rot: 1 },
      { uid: 'ip-11', pieceId: 'iwaCanyonPineScrub', gx: 3, gz: 2, rot: 3 },
      { uid: 'ip-12', pieceId: 'iwaCurvedArcadeParapet', gx: -1, gz: 3, rot: 0 },
      { uid: 'ip-13', pieceId: 'iwaCurvedArcadeParapet', gx: 2, gz: 3, rot: 0 },
    ],
  },

  wildsFiveNationsHub: {
    id: 'wildsFiveNationsHub',
    village: 'shinobiWilds',
    name: 'Five-Nation Crossroads Valley',
    subtitle: 'Central 5-village compass hub, waterfall gorge, canyon viaduct, glider cliff & Torii teleport grotto',
    pieces: [
      { uid: 'wf-01', pieceId: 'wildsFiveNationsCrossroads', gx: 0, gz: 0, rot: 0 },
      { uid: 'wf-02', pieceId: 'wildsValleyOfTheEndWaterfall', gx: 0, gz: -3, rot: 0 },
      { uid: 'wf-03', pieceId: 'wildsGlideLaunchCliff', gx: -3, gz: -3, rot: 0 },
      { uid: 'wf-04', pieceId: 'wildsHiddenToriiTeleportShrine', gx: 3, gz: -3, rot: 0 },
      { uid: 'wf-05', pieceId: 'wildsSwitchbackMountainPass', gx: -3, gz: 0, rot: 1 },
      { uid: 'wf-06', pieceId: 'wildsSummonMountWaystation', gx: 3, gz: 0, rot: 3 },
      { uid: 'wf-07', pieceId: 'wildsCanyonViaductBridge', gx: 0, gz: 3, rot: 0 },
      { uid: 'wf-08', pieceId: 'wildsMeadowGrasslandTrail', gx: -3, gz: 3, rot: 0 },
      { uid: 'wf-09', pieceId: 'wildsMeadowGrasslandTrail', gx: 3, gz: 3, rot: 0 },
      { uid: 'wf-10', pieceId: 'wildsRidgeWatchtowerRuins', gx: -4, gz: 2, rot: 0 },
      { uid: 'wf-11', pieceId: 'wildsHighwayTeaHouse', gx: -2, gz: 2, rot: 0 },
      { uid: 'wf-12', pieceId: 'wildsWayfarerCampRest', gx: 2, gz: 2, rot: 0 },
      { uid: 'wf-13', pieceId: 'wildsTeleportWaypointShrineProp', gx: 4, gz: 2, rot: 0 },
      { uid: 'wf-14', pieceId: 'wildsShinobiCampAndSignpostKit', gx: 0, gz: 4, rot: 0 },
      { uid: 'wf-15', pieceId: 'wildsBlacksmithForgeOutpost', gx: -2, gz: 4, rot: 0 },
      { uid: 'wf-16', pieceId: 'wildsWaysideJizoShrinePack', gx: 2, gz: 4, rot: 0 },
    ],
  },

  wildsVerticalityCanyon: {
    id: 'wildsVerticalityCanyon',
    village: 'shinobiWilds',
    name: 'Glider, Zipline & Waterfall Gorge',
    subtitle: 'Soaring glider launch cliffs, canyon zipline spire, chakra-dash wall, suspension bridge & bamboo ravine',
    pieces: [
      { uid: 'wv-01', pieceId: 'wildsValleyOfTheEndWaterfall', gx: 0, gz: -3, rot: 0 },
      { uid: 'wv-02', pieceId: 'wildsRiverRapidsBasin', gx: 0, gz: 0, rot: 0 },
      { uid: 'wv-03', pieceId: 'wildsCanyonViaductBridge', gx: 0, gz: 2, rot: 0 },
      { uid: 'wv-04', pieceId: 'wildsRopeSuspensionBridge', gx: 0, gz: 4, rot: 0 },
      { uid: 'wv-05', pieceId: 'wildsGlideLaunchCliff', gx: -3, gz: -2, rot: 1 },
      { uid: 'wv-06', pieceId: 'wildsBambooThicketRavine', gx: 3, gz: -2, rot: 3 },
      { uid: 'wv-07', pieceId: 'wildsChakraDashGrappleCrag', gx: -3, gz: 1, rot: 1 },
      { uid: 'wv-08', pieceId: 'wildsCanyonZiplineTower', gx: 3, gz: 1, rot: 3 },
      { uid: 'wv-09', pieceId: 'wildsSwitchbackMountainPass', gx: -3, gz: 4, rot: 0 },
      { uid: 'wv-10', pieceId: 'wildsHiddenToriiTeleportShrine', gx: 3, gz: 4, rot: 0 },
      { uid: 'wv-11', pieceId: 'wildsRidgeWatchtowerRuins', gx: -2, gz: 2, rot: 0 },
      { uid: 'wv-12', pieceId: 'wildsForestLookoutHermitage', gx: 2, gz: 2, rot: 0 },
    ],
  },

  wildsHighwayAndSummonTrail: {
    id: 'wildsHighwayAndSummonTrail',
    village: 'shinobiWilds',
    name: 'Summon Highway & Caravan Route',
    subtitle: 'Toad summon overlook, 5-nation crossroads, hawk courier post, blacksmith forge, ferry pier & border gate',
    pieces: [
      { uid: 'wh-01', pieceId: 'wildsSummonMountWaystation', gx: 0, gz: -3, rot: 0 },
      { uid: 'wh-02', pieceId: 'wildsFiveNationsCrossroads', gx: 0, gz: 0, rot: 0 },
      { uid: 'wh-03', pieceId: 'wildsFrontierTollGate', gx: 0, gz: 3, rot: 0 },
      { uid: 'wh-04', pieceId: 'wildsCaravanSupplyOutpost', gx: -3, gz: -1, rot: 1 },
      { uid: 'wh-05', pieceId: 'wildsSummonMountStables', gx: 3, gz: -1, rot: 3 },
      { uid: 'wh-06', pieceId: 'wildsScrollCourierRelayStation', gx: -3, gz: 2, rot: 1 },
      { uid: 'wh-07', pieceId: 'wildsFerrymanPierBoathouse', gx: 3, gz: 2, rot: 3 },
      { uid: 'wh-08', pieceId: 'wildsBanditAmbushStockade', gx: -3, gz: -3, rot: 0 },
      { uid: 'wh-09', pieceId: 'wildsBorderCheckpointFort', gx: 3, gz: -3, rot: 0 },
      { uid: 'wh-10', pieceId: 'wildsHighwayTeaHouse', gx: -2, gz: 3, rot: 0 },
      { uid: 'wh-11', pieceId: 'wildsHerbalistApothecaryHut', gx: 2, gz: 3, rot: 0 },
      { uid: 'wh-12', pieceId: 'wildsBlacksmithForgeOutpost', gx: -2, gz: 4, rot: 0 },
      { uid: 'wh-13', pieceId: 'wildsKunaiTargetTrainingClearing', gx: 2, gz: 4, rot: 0 },
    ],
  },

  wildsSecretShrinesAndRuins: {
    id: 'wildsSecretShrinesAndRuins',
    village: 'shinobiWilds',
    name: 'Sealed Altars, Hot Springs & War Ruins',
    subtitle: 'Tailed-beast sealing altar, hot spring grotto, ancient battlefield cenotaph, ANBU bunker & bounty post',
    pieces: [
      { uid: 'ws-01', pieceId: 'wildsJinchurikiSealAltar', gx: 0, gz: -2, rot: 0 },
      { uid: 'ws-02', pieceId: 'wildsSunkenRuinsBattlefield', gx: 0, gz: 1, rot: 0 },
      { uid: 'ws-03', pieceId: 'wildsGreatTreeTrunkBridge', gx: 0, gz: 3, rot: 0 },
      { uid: 'ws-04', pieceId: 'wildsHotSpringGrottoOnset', gx: -3, gz: -2, rot: 0 },
      { uid: 'ws-05', pieceId: 'wildsHiddenToriiTeleportShrine', gx: 3, gz: -2, rot: 0 },
      { uid: 'ws-06', pieceId: 'wildsBountyExchangePost', gx: -3, gz: 1, rot: 0 },
      { uid: 'ws-07', pieceId: 'wildsAnbuFieldHideout', gx: 3, gz: 1, rot: 0 },
      { uid: 'ws-08', pieceId: 'wildsForestLookoutHermitage', gx: -3, gz: 3, rot: 0 },
      { uid: 'ws-09', pieceId: 'wildsWayfarerCampRest', gx: 3, gz: 3, rot: 0 },
      { uid: 'ws-10', pieceId: 'wildsWaysideJizoShrinePack', gx: -2, gz: 3, rot: 0 },
      { uid: 'ws-11', pieceId: 'wildsTeleportWaypointShrineProp', gx: 2, gz: 3, rot: 0 },
      { uid: 'ws-12', pieceId: 'wildsShinobiCampAndSignpostKit', gx: 0, gz: 4, rot: 0 },
    ],
  },

  wildsPropsFoliagePack: {
    id: 'wildsPropsFoliagePack',
    village: 'shinobiWilds',
    name: 'Overworld Traversal & Biome Pack',
    subtitle: 'Meadow trails, bamboo ravine, hot spring grotto, kunai training posts, Jizō shrines & teleport pedestals',
    pieces: [
      { uid: 'wp-01', pieceId: 'wildsHotSpringGrottoOnset', gx: -3, gz: -3, rot: 0 },
      { uid: 'wp-02', pieceId: 'wildsBambooThicketRavine', gx: 3, gz: -3, rot: 0 },
      { uid: 'wp-03', pieceId: 'wildsMeadowGrasslandTrail', gx: 0, gz: -3, rot: 0 },
      { uid: 'wp-04', pieceId: 'wildsBiomeBorderTransitionPack', gx: -3, gz: 0, rot: 0 },
      { uid: 'wp-05', pieceId: 'wildsRiverRapidsBasin', gx: 0, gz: 0, rot: 0 },
      { uid: 'wp-06', pieceId: 'wildsBiomeBorderTransitionPack', gx: 3, gz: 0, rot: 2 },
      { uid: 'wp-07', pieceId: 'wildsKunaiTargetTrainingClearing', gx: -2, gz: 2, rot: 0 },
      { uid: 'wp-08', pieceId: 'wildsShinobiCampAndSignpostKit', gx: 0, gz: 2, rot: 0 },
      { uid: 'wp-09', pieceId: 'wildsWaysideJizoShrinePack', gx: 2, gz: 2, rot: 0 },
      { uid: 'wp-10', pieceId: 'wildsMeadowGrasslandTrail', gx: -3, gz: 3, rot: 0 },
      { uid: 'wp-11', pieceId: 'wildsRopeSuspensionBridge', gx: 0, gz: 3, rot: 0 },
      { uid: 'wp-12', pieceId: 'wildsTeleportWaypointShrineProp', gx: 3, gz: 3, rot: 0 },
    ],
  },
  arsenalHubInteriorsShowcase: {
    id: 'arsenalHubInteriorsShowcase',
    village: 'shinobiArsenal',
    name: 'Village Hub Interiors',
    subtitle: 'Kage office, Mission Hall, Academy, Ichiraku Ramen, Safehouse & Clinic',
    pieces: [
      { uid: 'ah-01', pieceId: 'interiorKageOffice', gx: -2, gz: -2, rot: 0 },
      { uid: 'ah-02', pieceId: 'interiorMissionHall', gx: 1, gz: -2, rot: 0 },
      { uid: 'ah-03', pieceId: 'interiorAcademyClassroom', gx: -2, gz: 1, rot: 0 },
      { uid: 'ah-04', pieceId: 'interiorRamenTeahouse', gx: 1, gz: 0, rot: 0 },
      { uid: 'ah-05', pieceId: 'interiorShinobiSafehouse', gx: 1, gz: 2, rot: 0 },
      { uid: 'ah-06', pieceId: 'interiorMedicalClinic', gx: -2, gz: 3, rot: 0 },
      { uid: 'ah-07', pieceId: 'arsenalTreasureChests', gx: 0, gz: 3, rot: 0 },
      { uid: 'ah-08', pieceId: 'arsenalRamenRations', gx: 1, gz: 3, rot: 0 },
    ],
  },
  arsenalDungeonInteriorsShowcase: {
    id: 'arsenalDungeonInteriorsShowcase',
    village: 'shinobiArsenal',
    name: 'Dungeon & Modular Rooms',
    subtitle: 'Underground Lab, Cave Tunnel, Crypt Vault, Dojo, modular room kits & stone/wooden bridge connectors',
    pieces: [
      { uid: 'ad-01', pieceId: 'interiorUndergroundLab', gx: -2, gz: -2, rot: 0 },
      { uid: 'ad-02', pieceId: 'interiorRogueCaveTunnel', gx: 1, gz: -2, rot: 0 },
      { uid: 'ad-03', pieceId: 'interiorAncientCryptVault', gx: -2, gz: 1, rot: 0 },
      { uid: 'ad-04', pieceId: 'interiorTrainingDojo', gx: 1, gz: 1, rot: 0 },
      { uid: 'ad-05', pieceId: 'interiorModularRoomKit', gx: -2, gz: 3, rot: 0 },
      { uid: 'ad-06', pieceId: 'interiorModularFurniturePack', gx: 1, gz: 3, rot: 0 },
      { uid: 'ad-07', pieceId: 'interiorModularStonePathwayConnector', gx: -2, gz: 5, rot: 0 },
      { uid: 'ad-08', pieceId: 'interiorModularWoodenEngawaBridge', gx: 1, gz: 5, rot: 0 },
    ],
  },
  arsenalFourVillagesInteriorsShowcase: {
    id: 'arsenalFourVillagesInteriorsShowcase',
    village: 'shinobiArsenal',
    name: 'Sand, Mist, Cloud & Stone Interiors',
    subtitle: 'Village-themed Academy Classrooms, Kage Offices & Specialist Halls for Suna, Kiri, Kumo & Iwa',
    pieces: [
      { uid: 'av-01', pieceId: 'interiorSunaAcademyClassroom', gx: -3, gz: -3, rot: 0 },
      { uid: 'av-02', pieceId: 'interiorKiriAcademyClassroom', gx: 0, gz: -3, rot: 0 },
      { uid: 'av-03', pieceId: 'interiorKumoAcademyClassroom', gx: 3, gz: -3, rot: 0 },
      { uid: 'av-04', pieceId: 'interiorIwaAcademyClassroom', gx: -3, gz: 0, rot: 0 },
      { uid: 'av-05', pieceId: 'interiorSunaKazekageOffice', gx: 0, gz: 0, rot: 0 },
      { uid: 'av-06', pieceId: 'interiorKumoRaikageOffice', gx: 3, gz: 0, rot: 0 },
      { uid: 'av-07', pieceId: 'interiorKiriMizukageOffice', gx: -3, gz: 3, rot: 0 },
      { uid: 'av-08', pieceId: 'interiorIwaTsuchikageOffice', gx: 0, gz: 3, rot: 0 },
      { uid: 'av-09', pieceId: 'interiorSunaPuppetWorkshopHall', gx: 3, gz: 3, rot: 0 },
    ],
  },
  arsenalFiveVillagesResidentialShowcase: {
    id: 'arsenalFiveVillagesResidentialShowcase',
    village: 'shinobiArsenal',
    name: 'Five-Village Residential Homes',
    subtitle: 'Canon-inspired Clan Estates, Family Homes & Modular Residential Kits for Leaf, Sand, Mist, Cloud & Stone',
    pieces: [
      { uid: 'ar-01', pieceId: 'interiorKonohaHyugaClanEstate', gx: -3, gz: -3, rot: 0 },
      { uid: 'ar-02', pieceId: 'interiorSunaChiyoPuppeteerResidence', gx: 0, gz: -3, rot: 0 },
      { uid: 'ar-03', pieceId: 'interiorKiriStiltCanalHouse', gx: 3, gz: -3, rot: 0 },
      { uid: 'ar-04', pieceId: 'interiorKumoAlpineTimberPenthouse', gx: -3, gz: 0, rot: 0 },
      { uid: 'ar-05', pieceId: 'interiorIwaCarvedCliffCaveManor', gx: 0, gz: 0, rot: 0 },
      { uid: 'ar-06', pieceId: 'interiorKonohaFamilyDiningKitchen', gx: 3, gz: -1, rot: 0 },
      { uid: 'ar-07', pieceId: 'interiorSunaAdobeDomeFamilyHome', gx: 3, gz: 1, rot: 0 },
      { uid: 'ar-08', pieceId: 'interiorKiriMistClanTownhouse', gx: -3, gz: 3, rot: 0 },
      { uid: 'ar-09', pieceId: 'interiorKumoCloudShinobiLoftHome', gx: 0, gz: 3, rot: 0 },
      { uid: 'ar-10', pieceId: 'interiorIwaBeehiveStoneHome', gx: 3, gz: 3, rot: 0 },
    ],
  },
  arsenalFiveVillagesBedroomsBathsShowcase: {
    id: 'arsenalFiveVillagesBedroomsBathsShowcase',
    village: 'shinobiArsenal',
    name: 'Five-Village Bedrooms, Baths & Home Props',
    subtitle: 'Master Bedchambers, Private Ofuro/Sauna/Geothermal Baths & Household Appliance/Bedding Kits across all 5 villages',
    pieces: [
      { uid: 'ab-01', pieceId: 'interiorKonohaUchihaCompoundLivingQuarters', gx: -3, gz: -3, rot: 0 },
      { uid: 'ab-02', pieceId: 'interiorSunaKazekageFamilyBedchamber', gx: 0, gz: -3, rot: 0 },
      { uid: 'ab-03', pieceId: 'interiorKiriSevenSwordsmenNobleQuarters', gx: 3, gz: -3, rot: 0 },
      { uid: 'ab-04', pieceId: 'interiorKumoJinchurikiEnkaStudioAndBedroom', gx: -3, gz: 0, rot: 0 },
      { uid: 'ab-05', pieceId: 'interiorIwaCrystalGeodeMasterBedchamber', gx: 0, gz: 0, rot: 0 },
      { uid: 'ab-06', pieceId: 'interiorKonohaPrivateBathhouseAndWashroom', gx: 3, gz: -1, rot: 0 },
      { uid: 'ab-07', pieceId: 'interiorSunaSubterraneanCoolCisternAndBath', gx: 3, gz: 1, rot: 0 },
      { uid: 'ab-08', pieceId: 'interiorKiriSteamBathAndSaltCuringKitchen', gx: -3, gz: 3, rot: 0 },
      { uid: 'ab-09', pieceId: 'interiorKumoMountainHotSpringAndSaunaRoom', gx: 0, gz: 3, rot: 0 },
      { uid: 'ab-10', pieceId: 'interiorIwaGeothermalStoneBathAndKilnPantry', gx: 3, gz: 3, rot: 0 },
    ],
  },
  arsenalHiddenRainInteriorsShowcase: {
    id: 'arsenalHiddenRainInteriorsShowcase',
    village: 'shinobiArsenal',
    name: 'Hidden Rain Village Interiors (Amegakure)',
    subtitle: 'Pain & Konan Citadel Sanctum, Rain Academy, Rain-Combat Training Dojo, Rain-Corps Barracks, Pipe-Tower Housing, Steam Bath & Stone/Timber Connectors',
    pieces: [
      { uid: 'ari-01', pieceId: 'interiorAmeLeaderSanctumOffice', gx: -3, gz: -3, rot: 0 },
      { uid: 'ari-02', pieceId: 'interiorAmeAcademyClassroom', gx: 0, gz: -3, rot: 0 },
      { uid: 'ari-03', pieceId: 'interiorAmeTrainingDojoQuarters', gx: 3, gz: -3, rot: 0 },
      { uid: 'ari-04', pieceId: 'interiorAmeBarracksGarrisonQuarters', gx: -3, gz: 0, rot: 0 },
      { uid: 'ari-05', pieceId: 'interiorAmePipeTowerHousingQuarters', gx: 0, gz: 0, rot: 0 },
      { uid: 'ari-06', pieceId: 'interiorAmeKonanOrigamiSanctumQuarters', gx: 3, gz: 0, rot: 0 },
      { uid: 'ari-07', pieceId: 'interiorAmeCanalTenementApartment', gx: -3, gz: 3, rot: 0 },
      { uid: 'ari-08', pieceId: 'interiorAmeSteamBoilerBathAndDryRoom', gx: 0, gz: 3, rot: 0 },
      { uid: 'ari-09', pieceId: 'interiorAmeModularPipeWallAndBunkKit', gx: 3, gz: 3, rot: 0 },
      { uid: 'ari-10', pieceId: 'interiorAmeBarracksLockerAndUmbrellaPropKit', gx: 0, gz: 5, rot: 0 },
      { uid: 'ari-11', pieceId: 'interiorAmeStonePipeAlleyPathway', gx: -3, gz: 5, rot: 0 },
      { uid: 'ari-12', pieceId: 'interiorAmeTimberSteelCanalBridge', gx: 3, gz: 5, rot: 0 },
    ],
  },
  arsenalWeaponsGallery: {
    id: 'arsenalWeaponsGallery',
    village: 'shinobiArsenal',
    name: 'Shinobi Weapons Armory',
    subtitle: 'All 14 standalone weapons: Kusanagi, Kubikiribōchō, White Fang, Ōdachi, kunai, puppets & gear',
    pieces: [
      { uid: 'aw-01', pieceId: 'arsenalKunaiSet', gx: -2, gz: -2, rot: 0 },
      { uid: 'aw-02', pieceId: 'arsenalShurikenSet', gx: -1, gz: -2, rot: 0 },
      { uid: 'aw-03', pieceId: 'arsenalFumaShuriken', gx: 0, gz: -2, rot: 0 },
      { uid: 'aw-04', pieceId: 'arsenalExplosiveTagBundle', gx: 1, gz: -2, rot: 0 },
      { uid: 'aw-05', pieceId: 'arsenalSmokeFlashBombs', gx: 2, gz: -2, rot: 0 },
      { uid: 'aw-06', pieceId: 'arsenalChakraBlades', gx: -2, gz: 0, rot: 0 },
      { uid: 'aw-07', pieceId: 'arsenalTantoKatanaSet', gx: -1, gz: 0, rot: 0 },
      { uid: 'aw-08', pieceId: 'arsenalPuppetGear', gx: 0, gz: 0, rot: 0 },
      { uid: 'aw-09', pieceId: 'arsenalWireSpoolKit', gx: 1, gz: 0, rot: 0 },
      { uid: 'aw-10', pieceId: 'arsenalHeadbandArmorGear', gx: 2, gz: 0, rot: 0 },
      { uid: 'aw-11', pieceId: 'arsenalSasukeKusanagiChokuto', gx: -2, gz: 2, rot: 0 },
      { uid: 'aw-12', pieceId: 'arsenalKubikiribochoExecutionerBlade', gx: -1, gz: 2, rot: 0 },
      { uid: 'aw-13', pieceId: 'arsenalWhiteFangAndKibaTwinBlades', gx: 1, gz: 2, rot: 0 },
      { uid: 'aw-14', pieceId: 'arsenalSamuraiOdachiAndWakizashiSet', gx: 2, gz: 2, rot: 0 },
    ],
  },
  arsenalPickupsVault: {
    id: 'arsenalPickupsVault',
    village: 'shinobiArsenal',
    name: 'Collectibles & Loot Vault',
    subtitle: 'Chakra orbs, scrolls, Ichiraku ramen, ore/herbs, Ryō coins, chests & emblems',
    pieces: [
      { uid: 'ap-01', pieceId: 'arsenalChakraStaminaOrbs', gx: -2, gz: -1, rot: 0 },
      { uid: 'ap-02', pieceId: 'arsenalScrollPickups', gx: -1, gz: -1, rot: 0 },
      { uid: 'ap-03', pieceId: 'arsenalRamenRations', gx: 0, gz: -1, rot: 0 },
      { uid: 'ap-04', pieceId: 'arsenalCraftingHerbsOre', gx: 1, gz: -1, rot: 0 },
      { uid: 'ap-05', pieceId: 'arsenalRyoCoinPouches', gx: -2, gz: 1, rot: 0 },
      { uid: 'ap-06', pieceId: 'arsenalTreasureChests', gx: -1, gz: 1, rot: 0 },
      { uid: 'ap-07', pieceId: 'arsenalVillageEmblems', gx: 0, gz: 1, rot: 0 },
      { uid: 'ap-08', pieceId: 'arsenalSupplyDropCrate', gx: 1, gz: 1, rot: 0 },
    ],
  },

  ameCitadelSkyline: {
    id: 'ameCitadelSkyline',
    village: 'hiddenRain',
    name: 'Amegakure Skyline',
    subtitle:
      "Dense Pain-era Amegakure: Citadel Spire, Cylindrical Silos, Pipe-Wrapped Towers, Skybridges & Floodgate",
    pieces: [
      // Rear multi-height Pain-era anime needle-spire & pipe-organ skyline wall
      { uid: 'am-r1', pieceId: 'ameSurveillanceClockTower', gx: -3, gz: -4, rot: 0 },
      { uid: 'am-r2', pieceId: 'ameSteppedPipeNeedleSpire', gx: -1, gz: -4, rot: 0 },
      { uid: 'am-r3', pieceId: 'amePagodaSkirtPipeSpire', gx: 0, gz: -4, rot: 2 },
      { uid: 'am-r4', pieceId: 'ameNarrowPipeTenementTower', gx: 1, gz: -4, rot: 1 },
      { uid: 'am-r5', pieceId: 'ameTwinBridgePipeCitadel', gx: 3, gz: -4, rot: 3 },
      // Central Citadel core flanked tightly by iconic anime spires, industrial silos & factories
      { uid: 'am-c1', pieceId: 'amePipeOrganCrownTower', gx: -4, gz: -2, rot: 1 },
      { uid: 'am-c2', pieceId: 'ameWaterProcessingFactory', gx: -2, gz: -2, rot: 1 },
      { uid: 'am-01', pieceId: 'amePainCitadelSpire', gx: 0, gz: -2, rot: 0 },
      { uid: 'am-c4', pieceId: 'ameExternalStairTenementBlock', gx: 2, gz: -2, rot: 3 },
      { uid: 'am-c5', pieceId: 'amePagodaSkirtPipeSpire', gx: 4, gz: -2, rot: 3 },
      // Interconnected mid-district: Elevated Skybridge spanning directly between Cylindrical Silo & Tower
      { uid: 'am-m1', pieceId: 'ameTieredSteelHighrise', gx: -4, gz: 0, rot: 1 },
      { uid: 'am-m2', pieceId: 'ameIndustrialWaterSiloTower', gx: -2, gz: 0, rot: 0 },
      { uid: 'am-m3', pieceId: 'ameElevatedTowerSkybridge', gx: 0, gz: 0, rot: 0 },
      { uid: 'am-m4', pieceId: 'ameCylindricalApartmentTower', gx: 2, gz: 0, rot: 3 },
      { uid: 'am-m5', pieceId: 'ameBatteredBastionAdminHall', gx: 4, gz: 0, rot: 3 },
      // Tight urban street & canal layer
      { uid: 'am-s1', pieceId: 'ameFloodwallSluiceTower', gx: -4, gz: 2, rot: 0 },
      { uid: 'am-s2', pieceId: 'ameExternalStairTenementBlock', gx: -2, gz: 2, rot: 0 },
      { uid: 'am-s3', pieceId: 'ameSteelArchCanalBridge', gx: 0, gz: 2, rot: 0 },
      { uid: 'am-s4', pieceId: 'ameWaterProcessingFactory', gx: 2, gz: 2, rot: 0 },
      { uid: 'am-s5', pieceId: 'ameCantileverGantryTurbineSpire', gx: 4, gz: 2, rot: 2 },
      // Foreground alley shops, floodgate & industrial plumbing infrastructure
      { uid: 'am-f1', pieceId: 'ameNeonRamenNoodleTower', gx: -2, gz: 3, rot: 0 },
      { uid: 'am-f2', pieceId: 'ameIzakayaLanternAlleyBar', gx: 2, gz: 3, rot: 0 },
      { uid: 'am-f3', pieceId: 'ameModularPipeJunctionPack', gx: 4, gz: 3, rot: 0 },
      { uid: 'am-f4', pieceId: 'ameStormFloodlightTowers', gx: -3, gz: 4, rot: 0 },
      { uid: 'am-f5', pieceId: 'amePipeManifoldCluster', gx: -2, gz: 4, rot: 0 },
      { uid: 'am-f6', pieceId: 'ameMainFloodGate', gx: 0, gz: 4, rot: 0 },
      { uid: 'am-f7', pieceId: 'ameRooftopWaterTankMachineryPack', gx: 2, gz: 4, rot: 0 },
      { uid: 'am-f8', pieceId: 'ameExternalStairCatwalkPack', gx: -4, gz: 4, rot: 1 },
    ],
  },

  ameNeonPipeMarket: {
    id: 'ameNeonPipeMarket',
    village: 'hiddenRain',
    name: 'Dense Alleyway & Market',
    subtitle:
      'Tight rainy canyon streets, external stair tenements, elevated skybridges, canal shops & pipeworks',
    pieces: [
      { uid: 'an-01', pieceId: 'ameCylindricalApartmentTower', gx: -2, gz: -3, rot: 0 },
      { uid: 'an-02', pieceId: 'amePipeOrganCrownTower', gx: 0, gz: -3, rot: 0 },
      { uid: 'an-03', pieceId: 'ameIndustrialWaterSiloTower', gx: 2, gz: -3, rot: 0 },
      { uid: 'an-04', pieceId: 'ameExternalStairTenementBlock', gx: -2, gz: -1, rot: 1 },
      { uid: 'an-05', pieceId: 'ameElevatedTowerSkybridge', gx: 0, gz: -1, rot: 0 },
      { uid: 'an-06', pieceId: 'ameWaterProcessingFactory', gx: 2, gz: -1, rot: 3 },
      { uid: 'an-07', pieceId: 'ameNeonRamenNoodleTower', gx: -2, gz: 1, rot: 1 },
      { uid: 'an-08', pieceId: 'ameSkybridgePipelineSpan', gx: 0, gz: 1, rot: 0 },
      { uid: 'an-09', pieceId: 'ameIzakayaLanternAlleyBar', gx: 2, gz: 1, rot: 3 },
      { uid: 'an-10', pieceId: 'ameSteppedPipeNeedleSpire', gx: -3, gz: 1, rot: 0 },
      { uid: 'an-11', pieceId: 'amePagodaSkirtPipeSpire', gx: 3, gz: 1, rot: 2 },
      { uid: 'an-12', pieceId: 'ameRaincoatArmorOutfitter', gx: -2, gz: 3, rot: 0 },
      { uid: 'an-13', pieceId: 'ameSteelArchCanalBridge', gx: 0, gz: 3, rot: 0 },
      { uid: 'an-14', pieceId: 'amePumpworksSmithyShop', gx: 2, gz: 3, rot: 0 },
      { uid: 'an-15', pieceId: 'ameModularPipeJunctionPack', gx: -3, gz: 2, rot: 0 },
      { uid: 'an-16', pieceId: 'ameRainyCanalFoodStallProps', gx: 3, gz: 2, rot: 0 },
      { uid: 'an-17', pieceId: 'ameTeaSteamParlor', gx: -3, gz: 4, rot: 0 },
      { uid: 'an-18', pieceId: 'ameNeonBillboardsAndKiosks', gx: 3, gz: 4, rot: 0 },
    ],
  },

  ameFloodgateDistrict: {
    id: 'ameFloodgateDistrict',
    village: 'hiddenRain',
    name: 'Industrial Waterworks Ward',
    subtitle:
      'Cylindrical water silos, battered bastion admin hall, hydro-turbine dam, stone pathways, wooden canal bridges & lock gate',
    pieces: [
      { uid: 'af-01', pieceId: 'ameIndustrialWaterSiloTower', gx: -2, gz: -3, rot: 0 },
      { uid: 'af-02', pieceId: 'ameFloodwallSluiceTower', gx: 0, gz: -3, rot: 0 },
      { uid: 'af-03', pieceId: 'ameBatteredBastionAdminHall', gx: 2, gz: -3, rot: 0 },
      { uid: 'af-04', pieceId: 'ameWaterProcessingFactory', gx: -3, gz: -1, rot: 0 },
      { uid: 'af-05', pieceId: 'ameElevatedTowerSkybridge', gx: 0, gz: -1, rot: 0 },
      { uid: 'af-06', pieceId: 'amePipelineDepotHall', gx: 3, gz: -1, rot: 0 },
      { uid: 'af-07', pieceId: 'ameCanalPylonTerrace', gx: -3, gz: 1, rot: 0 },
      { uid: 'af-08', pieceId: 'ameFloodedCourtyardBasin', gx: 0, gz: 1, rot: 0 },
      { uid: 'af-09', pieceId: 'ameCanalPylonTerrace', gx: 3, gz: 1, rot: 0 },
      { uid: 'af-10', pieceId: 'ameExternalStairCatwalkPack', gx: -3, gz: 3, rot: 0 },
      { uid: 'af-11', pieceId: 'ameMainFloodGate', gx: 0, gz: 3, rot: 0 },
      { uid: 'af-12', pieceId: 'amePipeViaductTerrace', gx: 3, gz: 3, rot: 0 },
      { uid: 'af-13', pieceId: 'ameModularPipeJunctionPack', gx: -4, gz: 4, rot: 0 },
      { uid: 'af-14', pieceId: 'ameRooftopWaterTankMachineryPack', gx: 4, gz: 4, rot: 0 },
      { uid: 'af-15', pieceId: 'ameWetStonePathwayStraight', gx: -3, gz: 5, rot: 0 },
      { uid: 'af-16', pieceId: 'ameWeatheredTimberCanalFootbridge', gx: 0, gz: 5, rot: 0 },
      { uid: 'af-17', pieceId: 'ameCoveredTimberPipeWalkwayBridge', gx: 3, gz: 5, rot: 0 },
      { uid: 'af-18', pieceId: 'ameStonePathwayCrossroadHub', gx: 0, gz: -5, rot: 0 },
    ],
  },

  ameResidentialSpires: {
    id: 'ameResidentialSpires',
    village: 'hiddenRain',
    name: 'Pipe-Organ & Needle Spires',
    subtitle:
      'All 5 AAA Pain-era pipe-organ crown towers, twin-bridge pipe citadels, gantry turbine spires, pagoda-skirt & stepped needle towers',
    pieces: [
      { uid: 'ar-01', pieceId: 'ameSteppedPipeNeedleSpire', gx: -2, gz: -3, rot: 0 },
      { uid: 'ar-02', pieceId: 'amePipeOrganCrownTower', gx: 0, gz: -3, rot: 0 },
      { uid: 'ar-03', pieceId: 'amePagodaSkirtPipeSpire', gx: 2, gz: -3, rot: 2 },
      { uid: 'ar-04', pieceId: 'ameTwinBridgePipeCitadel', gx: -4, gz: -2, rot: 0 },
      { uid: 'ar-05', pieceId: 'ameCylindricalApartmentTower', gx: 4, gz: -2, rot: 2 },
      { uid: 'ar-06', pieceId: 'ameExternalStairTenementBlock', gx: -3, gz: 0, rot: 1 },
      { uid: 'ar-07', pieceId: 'ameElevatedTowerSkybridge', gx: 0, gz: -1, rot: 0 },
      { uid: 'ar-08', pieceId: 'ameFloodedCourtyardBasin', gx: 0, gz: 1, rot: 0 },
      { uid: 'ar-09', pieceId: 'ameExternalStairTenementBlock', gx: 3, gz: 0, rot: 3 },
      { uid: 'ar-10', pieceId: 'amePagodaSkirtPipeSpire', gx: -2, gz: 2, rot: 1 },
      { uid: 'ar-11', pieceId: 'ameNarrowAlleyTenement', gx: -2, gz: 3, rot: 0 },
      { uid: 'ar-12', pieceId: 'ameCantileverLoftTower', gx: 2, gz: 3, rot: 0 },
      { uid: 'ar-13', pieceId: 'ameCantileverGantryTurbineSpire', gx: 2, gz: 2, rot: 3 },
      { uid: 'ar-14', pieceId: 'ameSteppedBunkerTownhouse', gx: -3, gz: 2, rot: 0 },
      { uid: 'ar-15', pieceId: 'ameMemorialMausoleumTower', gx: 3, gz: 2, rot: 0 },
      { uid: 'ar-16', pieceId: 'ameSteelArchCanalBridge', gx: 0, gz: 3, rot: 0 },
    ],
  },

  ameIndustrialPropsShowcase: {
    id: 'ameIndustrialPropsShowcase',
    village: 'hiddenRain',
    name: 'Industrial Infrastructure & Props Pack',
    subtitle:
      'All 15 reusable Rain Village pipe junctions, external stairs, rooftop tanks, gantries, boats & alley props',
    pieces: [
      { uid: 'ap-ame-01', pieceId: 'ameConduitGantryProps', gx: -2, gz: -2, rot: 0 },
      { uid: 'ap-ame-02', pieceId: 'ameModularPipeJunctionPack', gx: 0, gz: -2, rot: 0 },
      { uid: 'ap-ame-03', pieceId: 'amePipeManifoldCluster', gx: 1, gz: -2, rot: 0 },
      { uid: 'ap-ame-04', pieceId: 'ameRooftopWaterTankMachineryPack', gx: 2, gz: -2, rot: 0 },
      { uid: 'ap-ame-05', pieceId: 'ameStormFloodlightTowers', gx: 3, gz: -2, rot: 0 },
      { uid: 'ap-ame-06', pieceId: 'ameExternalStairCatwalkPack', gx: -2, gz: 0, rot: 0 },
      { uid: 'ap-ame-07', pieceId: 'ameUtilityPoleAndStreetlampProps', gx: 0, gz: 0, rot: 0 },
      { uid: 'ap-ame-08', pieceId: 'ameAlleyVentAndCondenserProps', gx: 1, gz: 0, rot: 0 },
      { uid: 'ap-ame-09', pieceId: 'ameGargoyleShrineBasinProps', gx: 2, gz: 0, rot: 0 },
      { uid: 'ap-ame-10', pieceId: 'ameRainBarrelAndSluiceProps', gx: 3, gz: 0, rot: 0 },
      { uid: 'ap-ame-11', pieceId: 'ameCheckpointBarrierProps', gx: -2, gz: 2, rot: 0 },
      { uid: 'ap-ame-12', pieceId: 'ameRainyCanalFoodStallProps', gx: 0, gz: 2, rot: 0 },
      { uid: 'ap-ame-13', pieceId: 'ameNeonBillboardsAndKiosks', gx: 1, gz: 2, rot: 0 },
      { uid: 'ap-ame-14', pieceId: 'ameCanalMooringBoatProps', gx: 3, gz: 2, rot: 0 },
      { uid: 'ap-ame-15', pieceId: 'ameDrainageCulvertYardProps', gx: -3, gz: 1, rot: 0 },
    ],
  },

  ameSacredSpiresAndCanalWard: {
    id: 'ameSacredSpiresAndCanalWard',
    village: 'hiddenRain',
    name: "Pain's Citadel, Konan Shrine & Canal Ward",
    subtitle:
      "Pain's Citadel flanked by Pipe-Organ & Needle Spires, Konan Paper Shrine, Six Paths Stasis Tower, Hanzō Bastion, Cable Station & Canal Lock",
    pieces: [
      { uid: 'as-01', pieceId: 'amePainCitadelSpire', gx: 0, gz: -3, rot: 0 },
      { uid: 'as-02', pieceId: 'amePipeOrganCrownTower', gx: -4, gz: -5, rot: 0 },
      { uid: 'as-03', pieceId: 'ameSteppedPipeNeedleSpire', gx: -2, gz: -6, rot: 0 },
      { uid: 'as-04', pieceId: 'amePagodaSkirtPipeSpire', gx: 2, gz: -6, rot: 2 },
      { uid: 'as-05', pieceId: 'ameTwinBridgePipeCitadel', gx: 4, gz: -5, rot: 0 },
      { uid: 'as-06', pieceId: 'ameKonanPaperShrineTower', gx: -4, gz: -2, rot: 0 },
      { uid: 'as-07', pieceId: 'ameSixPathsStasisTower', gx: 4, gz: -2, rot: 0 },
      { uid: 'as-08', pieceId: 'ameHanzoSalamanderBastion', gx: -4, gz: 1, rot: 0 },
      { uid: 'as-09', pieceId: 'ameInfiltrationCanalLock', gx: 0, gz: 1, rot: 0 },
      { uid: 'as-10', pieceId: 'ameOverheadCableStation', gx: 4, gz: 1, rot: 0 },
      { uid: 'as-11', pieceId: 'ameCanalUmbrellaMarket', gx: -3, gz: 4, rot: 0 },
      { uid: 'as-12', pieceId: 'ameAkatsukiPerchArch', gx: 0, gz: 4, rot: 0 },
      { uid: 'as-13', pieceId: 'ameSewerTunnelPortal', gx: 3, gz: 4, rot: 0 },
    ],
  },
};

export function getLayoutsForVillage(village: VillageId): StarterLayoutSpec[] {
  return Object.values(STARTER_LAYOUTS).filter((l) => l.village === village);
}

export function nextRotation(rot: 0 | 1 | 2 | 3): 0 | 1 | 2 | 3 {
  return ((rot + 1) % 4) as 0 | 1 | 2 | 3;
}

export function gridToWorld(gx: number, gz: number): { x: number; z: number } {
  return { x: gx * GRID_UNIT, z: gz * GRID_UNIT };
}

export function worldToGrid(x: number, z: number): { gx: number; gz: number } {
  return {
    gx: Math.round(x / GRID_UNIT),
    gz: Math.round(z / GRID_UNIT),
  };
}

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const KUMO_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Hero Vista',
    position: [44, 36, 62],
    target: [0, 8.2, 1.5],
  },
  {
    id: 'closeup',
    label: 'Raikage Crest',
    position: [12, 14.25, 24],
    target: [0, 10.2, -3],
  },
  {
    id: 'aerial',
    label: 'Aerial Plan',
    position: [0.75, 63, 36],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'Canyon Level',
    position: [18, 6.75, 33],
    target: [0, 7.8, 0],
  },
];

export const MIST_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Mist Citadel',
    position: [33.75, 26.25, 50.25],
    target: [0, 7.8, 0.3],
  },
  {
    id: 'closeup',
    label: 'Mizukage Dome',
    position: [11.25, 13.8, 24.75],
    target: [0, 9.3, -4.5],
  },
  {
    id: 'aerial',
    label: 'Aerial Plan',
    position: [0.75, 63, 36],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'Canal Level',
    position: [15, 6.3, 33],
    target: [0, 6.9, 0],
  },
];

export const STONE_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Stone Citadel',
    position: [39.75, 30.75, 57.75],
    target: [0, 7.8, -0.75],
  },
  {
    id: 'closeup',
    label: 'Tsuchikage Spire',
    position: [12.75, 17.25, 26.25],
    target: [0, 13.8, -5.25],
  },
  {
    id: 'aerial',
    label: 'Aerial Plan',
    position: [0.75, 63, 36],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'Canyon Gate',
    position: [15.75, 6.9, 33.75],
    target: [0, 7.5, 0],
  },
];

export const SAND_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Sand Citadel',
    position: [39, 30.3, 57],
    target: [0, 7.5, -0.6],
  },
  {
    id: 'closeup',
    label: 'Kazekage Dome',
    position: [12.75, 16.8, 26.25],
    target: [0, 13.2, -5.25],
  },
  {
    id: 'aerial',
    label: 'Aerial Plan',
    position: [0.75, 63, 36],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'Cleft Gate',
    position: [15.75, 6.9, 33.75],
    target: [0, 7.2, 0],
  },
];

export const LEAF_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Konoha Vista',
    position: [38.25, 29.25, 56.25],
    target: [0, 8.1, -1.5],
  },
  {
    id: 'closeup',
    label: 'Hokage Mansion',
    position: [11.7, 15.9, 23.25],
    target: [0, 12.3, -5.7],
  },
  {
    id: 'aerial',
    label: 'Aerial Plan',
    position: [0.75, 63, 36],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'あ/ん Main Gate',
    position: [12.3, 6.9, 35.25],
    target: [0, 6.9, 9.0],
  },
];

export const WILDS_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Overworld Vista',
    position: [40.5, 31.5, 58.0],
    target: [0, 7.5, -1.0],
  },
  {
    id: 'closeup',
    label: 'Compass Hub',
    position: [14.0, 14.5, 25.5],
    target: [0, 8.5, -1.5],
  },
  {
    id: 'aerial',
    label: 'World Map Plan',
    position: [0.75, 66, 36],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'Trail Level',
    position: [14.5, 6.8, 34.0],
    target: [0, 6.8, 4.0],
  },
];

export const ARSENAL_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Cutaway Overview',
    position: [28.0, 26.0, 34.0],
    target: [-2.0, 2.2, 1.5],
  },
  {
    id: 'closeup',
    label: 'Room Detail',
    position: [12.0, 12.5, 16.5],
    target: [-2.0, 2.0, -2.0],
  },
  {
    id: 'aerial',
    label: 'Floorplan View',
    position: [-2.0, 48.0, 18.0],
    target: [-2.0, 1.5, 1.0],
  },
  {
    id: 'street',
    label: 'Tabletop Level',
    position: [12.5, 6.2, 22.0],
    target: [-1.0, 1.6, 2.0],
  },
];

export const RAIN_CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'hero',
    label: 'Rain Skyline',
    position: [35.5, 22.8, 51.0],
    target: [0, 12.8, -1.5],
  },
  {
    id: 'closeup',
    label: "Pain's Citadel",
    position: [14.5, 21.5, 29.0],
    target: [0, 17.5, -10.0],
  },
  {
    id: 'aerial',
    label: 'Aerial Plan',
    position: [0.75, 64, 38],
    target: [0, 6, 0],
  },
  {
    id: 'street',
    label: 'Canal & Skybridge',
    position: [0.0, 9.2, 19.5],
    target: [0.0, 12.2, -6.0],
  },
];

export function getCameraPresetsForVillage(village: VillageId): CameraPresetConfig[] {
  if (village === 'shinobiArsenal') return ARSENAL_CAMERA_PRESETS;
  if (village === 'shinobiWilds') return WILDS_CAMERA_PRESETS;
  if (village === 'hiddenRain') return RAIN_CAMERA_PRESETS;
  if (village === 'hiddenLeaf') return LEAF_CAMERA_PRESETS;
  if (village === 'hiddenSand') return SAND_CAMERA_PRESETS;
  if (village === 'hiddenStone') return STONE_CAMERA_PRESETS;
  if (village === 'hiddenMist') return MIST_CAMERA_PRESETS;
  return KUMO_CAMERA_PRESETS;
}

export function getDefaultVillageConfig(village: VillageId): {
  layoutId: StarterLayoutId;
  inspectorPieceId: NarutoPieceId;
  builderPieceId: NarutoPieceId;
} {
  if (village === 'shinobiArsenal') {
    return {
      layoutId: 'arsenalHubInteriorsShowcase',
      inspectorPieceId: 'interiorKageOffice',
      builderPieceId: 'interiorModularRoomKit',
    };
  }
  if (village === 'shinobiWilds') {
    return {
      layoutId: 'wildsFiveNationsHub',
      inspectorPieceId: 'wildsHiddenToriiTeleportShrine',
      builderPieceId: 'wildsCanyonViaductBridge',
    };
  }
  if (village === 'hiddenRain') {
    return {
      layoutId: 'ameCitadelSkyline',
      inspectorPieceId: 'amePainCitadelSpire',
      builderPieceId: 'ameNeonRamenNoodleTower',
    };
  }
  if (village === 'hiddenLeaf') {
    return {
      layoutId: 'konohaCommercialStreet',
      inspectorPieceId: 'konohaTattooTeaParlor',
      builderPieceId: 'konohaIzakayaTavern',
    };
  }
  if (village === 'hiddenSand') {
    return {
      layoutId: 'sunaMedicalMarketQuarter',
      inspectorPieceId: 'sunaGeneralHospital',
      builderPieceId: 'sunaFlatRoofAdobeHouse',
    };
  }
  if (village === 'hiddenStone') {
    return {
      layoutId: 'iwaCommercialDistrict',
      inspectorPieceId: 'iwaEarthTradeGuildhall',
      builderPieceId: 'iwaBlacksmithForge',
    };
  }
  if (village === 'hiddenMist') {
    return {
      layoutId: 'kiriCitadelFortress',
      inspectorPieceId: 'kiriMizukagePalace',
      builderPieceId: 'kiriTallMossTower',
    };
  }
  return {
    layoutId: 'kumoMountainCitadel',
    inspectorPieceId: 'kumoRaikageTower',
    builderPieceId: 'kumoBarrelTower',
  };
}

export const INK_STYLES: Array<{
  id: InkStyleId;
  label: string;
  swatch: string;
}> = [
  { id: 'colorSpread', label: 'Anime Color', swatch: '#4a7ea8' },
  { id: 'moonlit', label: 'Storm Dusk', swatch: '#23324d' },
  { id: 'mangaBW', label: 'Manga Ink', swatch: '#222428' },
];

export const CATEGORY_LABELS: Record<PieceCategory, string> = {
  landmarks: 'Landmarks',
  terraces: 'Terraces',
  houses: 'Houses',
  commercial: 'Commercial',
  buildings: 'Barracks',
  bridges: 'Gates & Bridges',
  props: 'Props & Foliage',
  forests: 'Forests & Vegetation',
  rocks: 'Rocks & Terrain',
  roads: 'Roads & Bridges',
  water: 'Water & Rivers',
  wildernessBuildings: 'Wilderness Buildings',
  shinobiProps: 'Shinobi Props',
  explorationLocations: 'Exploration Locations',
  smallSettlements: 'Small Settlements',
  regionalVariants: 'Regional Variants',
  weapons: 'Weapons & Gear',
  pickups: 'Pickups & Loot',
  hubInteriors: 'Leaf Interiors',
  sunaInteriors: 'Sand Interiors',
  kiriInteriors: 'Mist Interiors',
  kumoInteriors: 'Cloud Interiors',
  iwaInteriors: 'Stone Interiors',
  ameInteriors: 'Rain Interiors',
  dungeonInteriors: 'Dungeons & Modular',
};
