import * as THREE from 'three';
import { InkStyleId } from './narutoKitSpecs';
import { createKumoTextureSet, KumoTextureSet } from './kumoTextures';

export interface KumoMaterialPalette {
  textures: KumoTextureSet;
  steelHull: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  steelTrim: THREE.MeshStandardMaterial;
  terraceHull: THREE.MeshStandardMaterial;
  raikageGold: THREE.MeshStandardMaterial;
  cobaltBadge: THREE.MeshStandardMaterial;
  raikageCrest: THREE.MeshStandardMaterial;
  windowGrid: THREE.MeshStandardMaterial;
  curtainGlass: THREE.MeshStandardMaterial;
  alpineRock: THREE.MeshStandardMaterial;
  alpineRockDark: THREE.MeshStandardMaterial;
  ochrePanel: THREE.MeshStandardMaterial;
  plazaStone: THREE.MeshStandardMaterial;
  canyonDirt: THREE.MeshStandardMaterial;
  ceruleanCarpet: THREE.MeshStandardMaterial;
  corrugatedRoof: THREE.MeshStandardMaterial;
  pineFoliage: THREE.MeshStandardMaterial;
  pineFoliageDark: THREE.MeshStandardMaterial;
  cloudWhite: THREE.MeshStandardMaterial;
  bannerWhite: THREE.MeshStandardMaterial;
  crimsonLeather: THREE.MeshStandardMaterial;
  brushedDeskSteel: THREE.MeshStandardMaterial;
  gymMatGreen: THREE.MeshStandardMaterial;
  ironWeight: THREE.MeshStandardMaterial;
  woodTimber: THREE.MeshStandardMaterial;
  woodCrate: THREE.MeshStandardMaterial;
  tentOlive: THREE.MeshStandardMaterial;
  tentSkyBlue: THREE.MeshStandardMaterial;
  beaconGlow: THREE.MeshStandardMaterial;
  emberGlow: THREE.MeshStandardMaterial;
  cloudShadow: THREE.MeshStandardMaterial;
  signMarket: THREE.MeshStandardMaterial;
  signNoodle: THREE.MeshStandardMaterial;
  signWeapon: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  inkLineSubtle: THREE.LineBasicMaterial;
  setStyle: (style: InkStyleId) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

interface MaterialPresetSpec {
  color: number;
  emissive?: number;
  emissiveIntensity?: number;
}

const STYLE_OVERRIDES: Record<
  InkStyleId,
  {
    steelHull: MaterialPresetSpec;
    steelDark: MaterialPresetSpec;
    steelTrim: MaterialPresetSpec;
    terraceHull: MaterialPresetSpec;
    raikageGold: MaterialPresetSpec;
    cobaltBadge: MaterialPresetSpec;
    windowGrid: MaterialPresetSpec;
    curtainGlass: MaterialPresetSpec;
    alpineRock: MaterialPresetSpec;
    alpineRockDark: MaterialPresetSpec;
    ochrePanel: MaterialPresetSpec;
    plazaStone: MaterialPresetSpec;
    canyonDirt: MaterialPresetSpec;
    ceruleanCarpet: MaterialPresetSpec;
    corrugatedRoof: MaterialPresetSpec;
    pineFoliage: MaterialPresetSpec;
    pineFoliageDark: MaterialPresetSpec;
    cloudWhite: MaterialPresetSpec;
    bannerWhite: MaterialPresetSpec;
    crimsonLeather: MaterialPresetSpec;
    brushedDeskSteel: MaterialPresetSpec;
    gymMatGreen: MaterialPresetSpec;
    tentOlive: MaterialPresetSpec;
    tentSkyBlue: MaterialPresetSpec;
    beaconGlow: MaterialPresetSpec;
    emberGlow: MaterialPresetSpec;
    cloudShadow: MaterialPresetSpec;
    inkHex: number;
  }
> = {
  colorSpread: {
    steelHull: { color: 0xffffff },
    steelDark: { color: 0x293e52 },
    steelTrim: { color: 0x38556c },
    terraceHull: { color: 0xffffff },
    raikageGold: { color: 0xe0bc28 },
    cobaltBadge: { color: 0x2f659c },
    windowGrid: { color: 0xffffff, emissive: 0xffd564, emissiveIntensity: 0.28 },
    curtainGlass: { color: 0x2d5368, emissive: 0x162d3c, emissiveIntensity: 0.16 },
    alpineRock: { color: 0xffffff },
    alpineRockDark: { color: 0x624a2e },
    ochrePanel: { color: 0xffffff },
    plazaStone: { color: 0xffffff },
    canyonDirt: { color: 0xffffff },
    ceruleanCarpet: { color: 0xffffff },
    corrugatedRoof: { color: 0xffffff },
    pineFoliage: { color: 0x2a4d34 },
    pineFoliageDark: { color: 0x1b3423 },
    cloudWhite: { color: 0xf7fbff, emissive: 0xe3effa, emissiveIntensity: 0.16 },
    cloudShadow: { color: 0xc2d8eb, emissive: 0x9bb8d4, emissiveIntensity: 0.08 },
    bannerWhite: { color: 0xf8fafc },
    crimsonLeather: { color: 0x92413d },
    brushedDeskSteel: { color: 0x86969e },
    gymMatGreen: { color: 0x869e62 },
    tentOlive: { color: 0xffffff },
    tentSkyBlue: { color: 0x689ab6 },
    beaconGlow: { color: 0xf8d85c, emissive: 0xffd242, emissiveIntensity: 0.55 },
    emberGlow: { color: 0xff8a30, emissive: 0xff5a18, emissiveIntensity: 1.05 },
    inkHex: 0x151c24,
  },
  moonlit: {
    steelHull: { color: 0x94b4d2 },
    steelDark: { color: 0x1b2a39 },
    steelTrim: { color: 0x273d52 },
    terraceHull: { color: 0x90a08c },
    raikageGold: { color: 0xc8a322 },
    cobaltBadge: { color: 0x275482 },
    windowGrid: { color: 0xffe494, emissive: 0xffbe38, emissiveIntensity: 1.15 },
    curtainGlass: { color: 0x35627c, emissive: 0x64a0c2, emissiveIntensity: 0.52 },
    alpineRock: { color: 0x9ca0b6 },
    alpineRockDark: { color: 0x444656 },
    ochrePanel: { color: 0xa4997d },
    plazaStone: { color: 0xa2a8b6 },
    canyonDirt: { color: 0x8c8786 },
    ceruleanCarpet: { color: 0x92c2d9 },
    corrugatedRoof: { color: 0x8baec6 },
    pineFoliage: { color: 0x1d372f },
    pineFoliageDark: { color: 0x132520 },
    cloudWhite: { color: 0xb8cae0, emissive: 0x647fa4, emissiveIntensity: 0.22 },
    cloudShadow: { color: 0x6e85a4, emissive: 0x3b4f6e, emissiveIntensity: 0.12 },
    bannerWhite: { color: 0xc9d6e4 },
    crimsonLeather: { color: 0x6c3436 },
    brushedDeskSteel: { color: 0x657885 },
    gymMatGreen: { color: 0x617656 },
    tentOlive: { color: 0x899283 },
    tentSkyBlue: { color: 0x4c7792 },
    beaconGlow: { color: 0xffe56b, emissive: 0xffc830, emissiveIntensity: 1.6 },
    emberGlow: { color: 0xff9840, emissive: 0xff5410, emissiveIntensity: 1.85 },
    inkHex: 0x0a0f18,
  },
  mangaBW: {
    steelHull: { color: 0xb8bcc2 },
    steelDark: { color: 0x35383d },
    steelTrim: { color: 0x52565c },
    terraceHull: { color: 0x9ea2a6 },
    raikageGold: { color: 0xe6e8eb },
    cobaltBadge: { color: 0x464a50 },
    windowGrid: { color: 0xcfd2d6, emissive: 0x000000, emissiveIntensity: 0 },
    curtainGlass: { color: 0x45494f, emissive: 0x000000, emissiveIntensity: 0 },
    alpineRock: { color: 0xd0d2d6 },
    alpineRockDark: { color: 0x6b6e73 },
    ochrePanel: { color: 0xd8dadf },
    plazaStone: { color: 0xe2e4e8 },
    canyonDirt: { color: 0xd2d4d8 },
    ceruleanCarpet: { color: 0xc2c6cc },
    corrugatedRoof: { color: 0x989ca3 },
    pineFoliage: { color: 0x404347 },
    pineFoliageDark: { color: 0x26282b },
    cloudWhite: { color: 0xf7f8fa, emissive: 0xffffff, emissiveIntensity: 0.08 },
    cloudShadow: { color: 0xd8dce2, emissive: 0x000000, emissiveIntensity: 0 },
    bannerWhite: { color: 0xfbfcfd },
    crimsonLeather: { color: 0x62656b },
    brushedDeskSteel: { color: 0xa4a8ad },
    gymMatGreen: { color: 0xb8bcc2 },
    tentOlive: { color: 0xc6c8cc },
    tentSkyBlue: { color: 0xb0b4ba },
    beaconGlow: { color: 0xf0f2f5, emissive: 0x000000, emissiveIntensity: 0 },
    emberGlow: { color: 0xe2e4e8, emissive: 0x000000, emissiveIntensity: 0 },
    inkHex: 0x111214,
  },
};

export function createKumoMaterialPalette(maxAniso = 4): KumoMaterialPalette {
  const textures = createKumoTextureSet(maxAniso);

  // Calibrated PBR roughness & metalness variance >= 0.25 between metal, rock, glass, and plaster
  const steelHull = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.steelHullColor,
    bumpMap: textures.steelHullBump,
    bumpScale: 0.11,
    roughness: 0.38,
    metalness: 0.42,
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x2a3f53,
    roughness: 0.42,
    metalness: 0.52,
  });

  const steelTrim = new THREE.MeshStandardMaterial({
    color: 0x3b586e,
    roughness: 0.34,
    metalness: 0.48,
  });

  const terraceHull = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.terraceHullColor,
    bumpMap: textures.steelHullBump,
    bumpScale: 0.09,
    roughness: 0.52,
    metalness: 0.26,
  });

  const raikageGold = new THREE.MeshStandardMaterial({
    color: 0xe0bc28,
    roughness: 0.28,
    metalness: 0.42,
  });

  const cobaltBadge = new THREE.MeshStandardMaterial({
    color: 0x356ca3,
    roughness: 0.38,
    metalness: 0.22,
  });

  const raikageCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.raikageCrestColor,
    roughness: 0.32,
    metalness: 0.08,
  });

  const windowGrid = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.windowGridColor,
    emissive: new THREE.Color(0xffd564),
    emissiveMap: textures.windowGridEmissive,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    metalness: 0.35,
  });

  const curtainGlass = new THREE.MeshStandardMaterial({
    color: 0x345b70,
    emissive: new THREE.Color(0x193140),
    emissiveIntensity: 0.15,
    roughness: 0.14,
    metalness: 0.42,
  });

  const alpineRock = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.alpineRockColor,
    bumpMap: textures.alpineRockBump,
    bumpScale: 0.18,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });

  const alpineRockDark = new THREE.MeshStandardMaterial({
    color: 0x6b5438,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });

  const ochrePanel = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.ochrePanelColor,
    bumpMap: textures.steelHullBump,
    bumpScale: 0.035,
    roughness: 0.76,
    metalness: 0.08,
  });

  const plazaStone = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.plazaStoneColor,
    bumpMap: textures.alpineRockBump,
    bumpScale: 0.04,
    roughness: 0.84,
    metalness: 0.04,
  });

  const canyonDirt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.canyonDirtColor,
    roughness: 0.94,
    metalness: 0.01,
  });

  const ceruleanCarpet = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.ceruleanCarpetColor,
    roughness: 0.92,
    metalness: 0.0,
  });

  const corrugatedRoof = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.corrugatedRoofColor,
    bumpMap: textures.steelHullBump,
    bumpScale: 0.09,
    roughness: 0.38,
    metalness: 0.42,
  });

  const pineFoliage = new THREE.MeshStandardMaterial({
    color: 0x2b4a33,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });

  const pineFoliageDark = new THREE.MeshStandardMaterial({
    color: 0x1d3524,
    roughness: 0.9,
    metalness: 0.02,
    flatShading: true,
  });

  const cloudWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    emissive: new THREE.Color(0xdde9f5),
    emissiveIntensity: 0.12,
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.94,
  });

  const bannerWhite = new THREE.MeshStandardMaterial({
    color: 0xf7f9fb,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const crimsonLeather = new THREE.MeshStandardMaterial({
    color: 0x8f4541,
    roughness: 0.62,
    metalness: 0.05,
  });

  const brushedDeskSteel = new THREE.MeshStandardMaterial({
    color: 0x86969e,
    roughness: 0.34,
    metalness: 0.56,
  });

  const gymMatGreen = new THREE.MeshStandardMaterial({
    color: 0x8ba168,
    roughness: 0.86,
    metalness: 0.02,
  });

  const ironWeight = new THREE.MeshStandardMaterial({
    color: 0x3a4046,
    roughness: 0.42,
    metalness: 0.72,
  });

  const woodTimber = new THREE.MeshStandardMaterial({
    color: 0x6b5236,
    roughness: 0.84,
    metalness: 0.04,
  });

  const woodCrate = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.woodCrateColor,
    roughness: 0.86,
    metalness: 0.03,
  });

  const tentOlive = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.canvasOliveColor,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const tentSkyBlue = new THREE.MeshStandardMaterial({
    color: 0x6d9db8,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const beaconGlow = new THREE.MeshStandardMaterial({
    color: 0xf8d85c,
    emissive: new THREE.Color(0xffd242),
    emissiveIntensity: 0.55,
    roughness: 0.26,
    metalness: 0.48,
  });

  const emberGlow = new THREE.MeshStandardMaterial({
    color: 0xff8a30,
    emissive: new THREE.Color(0xff5a18),
    emissiveIntensity: 1.05,
    roughness: 0.38,
    metalness: 0.15,
  });

  const cloudShadow = new THREE.MeshStandardMaterial({
    color: 0xc2d8eb,
    emissive: new THREE.Color(0x9bb8d4),
    emissiveIntensity: 0.08,
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.95,
  });

  const signMarket = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signMarketColor,
    roughness: 0.36,
    metalness: 0.16,
  });

  const signNoodle = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signNoodleColor,
    roughness: 0.36,
    metalness: 0.16,
  });

  const signWeapon = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signWeaponColor,
    roughness: 0.36,
    metalness: 0.18,
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x151c24,
    transparent: true,
    opacity: 0.58,
  });

  const inkLineSubtle = new THREE.LineBasicMaterial({
    color: 0x151c24,
    transparent: true,
    opacity: 0.24,
  });

  const allStandard: THREE.MeshStandardMaterial[] = [
    steelHull,
    steelDark,
    steelTrim,
    terraceHull,
    raikageGold,
    cobaltBadge,
    raikageCrest,
    windowGrid,
    curtainGlass,
    alpineRock,
    alpineRockDark,
    ochrePanel,
    plazaStone,
    canyonDirt,
    ceruleanCarpet,
    corrugatedRoof,
    pineFoliage,
    pineFoliageDark,
    cloudWhite,
    cloudShadow,
    bannerWhite,
    crimsonLeather,
    brushedDeskSteel,
    gymMatGreen,
    ironWeight,
    woodTimber,
    woodCrate,
    tentOlive,
    tentSkyBlue,
    beaconGlow,
    emberGlow,
    signMarket,
    signNoodle,
    signWeapon,
  ];

  const applyPreset = (mat: THREE.MeshStandardMaterial, spec: MaterialPresetSpec) => {
    mat.color.setHex(spec.color);
    if (spec.emissive !== undefined) {
      mat.emissive.setHex(spec.emissive);
    }
    if (spec.emissiveIntensity !== undefined) {
      mat.emissiveIntensity = spec.emissiveIntensity;
    }
  };

  const setStyle = (style: InkStyleId) => {
    const p = STYLE_OVERRIDES[style];
    const isBW = style === 'mangaBW';

    applyPreset(steelHull, p.steelHull);
    applyPreset(steelDark, p.steelDark);
    applyPreset(steelTrim, p.steelTrim);
    applyPreset(terraceHull, p.terraceHull);
    applyPreset(raikageGold, p.raikageGold);
    applyPreset(cobaltBadge, p.cobaltBadge);
    applyPreset(windowGrid, p.windowGrid);
    applyPreset(curtainGlass, p.curtainGlass);
    applyPreset(alpineRock, p.alpineRock);
    applyPreset(alpineRockDark, p.alpineRockDark);
    applyPreset(ochrePanel, p.ochrePanel);
    applyPreset(plazaStone, p.plazaStone);
    applyPreset(canyonDirt, p.canyonDirt);
    applyPreset(ceruleanCarpet, p.ceruleanCarpet);
    applyPreset(corrugatedRoof, p.corrugatedRoof);
    applyPreset(pineFoliage, p.pineFoliage);
    applyPreset(pineFoliageDark, p.pineFoliageDark);
    applyPreset(cloudWhite, p.cloudWhite);
    applyPreset(cloudShadow, p.cloudShadow);
    applyPreset(bannerWhite, p.bannerWhite);
    applyPreset(crimsonLeather, p.crimsonLeather);
    applyPreset(brushedDeskSteel, p.brushedDeskSteel);
    applyPreset(gymMatGreen, p.gymMatGreen);
    applyPreset(tentOlive, p.tentOlive);
    applyPreset(tentSkyBlue, p.tentSkyBlue);
    applyPreset(beaconGlow, p.beaconGlow);
    applyPreset(emberGlow, p.emberGlow);

    // Strip color textures in Manga B&W mode for crisp pure ink tones
    steelHull.map = isBW ? null : textures.steelHullColor;
    terraceHull.map = isBW ? null : textures.terraceHullColor;
    alpineRock.map = isBW ? null : textures.alpineRockColor;
    ochrePanel.map = isBW ? null : textures.ochrePanelColor;
    plazaStone.map = isBW ? null : textures.plazaStoneColor;
    canyonDirt.map = isBW ? null : textures.canyonDirtColor;
    ceruleanCarpet.map = isBW ? null : textures.ceruleanCarpetColor;
    corrugatedRoof.map = isBW ? null : textures.corrugatedRoofColor;
    tentOlive.map = isBW ? null : textures.canvasOliveColor;
    windowGrid.map = isBW ? null : textures.windowGridColor;

    inkLine.color.setHex(p.inkHex);
    inkLineSubtle.color.setHex(p.inkHex);

    for (const m of allStandard) m.needsUpdate = true;
  };

  const setOutlinesVisible = (visible: boolean) => {
    inkLine.visible = visible;
    inkLineSubtle.visible = visible;
  };

  return {
    textures,
    steelHull,
    steelDark,
    steelTrim,
    terraceHull,
    raikageGold,
    cobaltBadge,
    raikageCrest,
    windowGrid,
    curtainGlass,
    alpineRock,
    alpineRockDark,
    ochrePanel,
    plazaStone,
    canyonDirt,
    ceruleanCarpet,
    corrugatedRoof,
    pineFoliage,
    pineFoliageDark,
    cloudWhite,
    cloudShadow,
    bannerWhite,
    crimsonLeather,
    brushedDeskSteel,
    gymMatGreen,
    ironWeight,
    woodTimber,
    woodCrate,
    tentOlive,
    tentSkyBlue,
    beaconGlow,
    emberGlow,
    signMarket,
    signNoodle,
    signWeapon,
    inkLine,
    inkLineSubtle,
    setStyle,
    setOutlinesVisible,
    dispose: () => {
      for (const m of allStandard) m.dispose();
      inkLine.dispose();
      inkLineSubtle.dispose();
      textures.dispose();
    },
  };
}
