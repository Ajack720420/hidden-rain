import * as THREE from 'three';
import { InkStyleId } from './narutoKitSpecs';
import { createKiriTextureBundle, KiriTextureBundle } from './kiriTextures';

export interface KiriMaterialPalette {
  textures: KiriTextureBundle;
  concreteTower: THREE.MeshStandardMaterial;
  concreteLight: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  windowGrid: THREE.MeshStandardMaterial;
  portalVoid: THREE.MeshStandardMaterial;
  plumRoof: THREE.MeshStandardMaterial;
  indigoRoof: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  steelTrim: THREE.MeshStandardMaterial;
  mossCanopy: THREE.MeshStandardMaterial;
  mossLight: THREE.MeshStandardMaterial;
  mossDark: THREE.MeshStandardMaterial;
  karstRock: THREE.MeshStandardMaterial;
  stonePath: THREE.MeshStandardMaterial;
  woodTimber: THREE.MeshStandardMaterial;
  norenTeal: THREE.MeshStandardMaterial;
  bannerSilver: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  canalWater: THREE.MeshStandardMaterial;
  mistWhite: THREE.MeshStandardMaterial;
  mistShadow: THREE.MeshStandardMaterial;
  waterCrest: THREE.MeshStandardMaterial;
  signTea: THREE.MeshStandardMaterial;
  signArmory: THREE.MeshStandardMaterial;
  signMarket: THREE.MeshStandardMaterial;
  signApothecary: THREE.MeshStandardMaterial;
  signScroll: THREE.MeshStandardMaterial;
  signArcade: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  inkLineSubtle: THREE.LineBasicMaterial;
  setStyle: (style: InkStyleId) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

const STYLE_OVERRIDES: Record<
  InkStyleId,
  {
    concreteTower: number;
    concreteLight: number;
    concreteDark: number;
    plumRoof: number;
    indigoRoof: number;
    mossCanopy: number;
    mossLight: number;
    mossDark: number;
    karstRock: number;
    stonePath: number;
    woodTimber: number;
    mistWhite: number;
    mistShadow: number;
    ink: number;
    inkOpacity: number;
    useTextures: boolean;
  }
> = {
  colorSpread: {
    concreteTower: 0xe2ddd4,
    concreteLight: 0xdad5cc,
    concreteDark: 0x455157,
    plumRoof: 0xaa8bb0,
    indigoRoof: 0x95b1cf,
    mossCanopy: 0xbdd0b8,
    mossLight: 0x4e7542,
    mossDark: 0x1e3522,
    karstRock: 0xcfd6d9,
    stonePath: 0xcbd4d4,
    woodTimber: 0xcbbba8,
    mistWhite: 0xdce9ee,
    mistShadow: 0x8ea8b4,
    ink: 0x121b22,
    inkOpacity: 0.48,
    useTextures: true,
  },
  moonlit: {
    concreteTower: 0x8ea2b3,
    concreteLight: 0x99aebf,
    concreteDark: 0x414f5c,
    plumRoof: 0x6c4b72,
    indigoRoof: 0x436694,
    mossCanopy: 0x3f5e46,
    mossLight: 0x35543e,
    mossDark: 0x1b2b20,
    karstRock: 0x5d7076,
    stonePath: 0x657882,
    woodTimber: 0x706560,
    mistWhite: 0x678398,
    mistShadow: 0x374e60,
    ink: 0x0a1118,
    inkOpacity: 0.72,
    useTextures: true,
  },
  mangaBW: {
    concreteTower: 0xe6e7e9,
    concreteLight: 0xf3f4f6,
    concreteDark: 0x868a90,
    plumRoof: 0x54575c,
    indigoRoof: 0x6b6e74,
    mossCanopy: 0x464a4d,
    mossLight: 0x63676b,
    mossDark: 0x2c2e31,
    karstRock: 0x9fa3a8,
    stonePath: 0xd0d3d7,
    woodTimber: 0x7a7d82,
    mistWhite: 0xffffff,
    mistShadow: 0xd7dce0,
    ink: 0x0d0e11,
    inkOpacity: 0.94,
    useTextures: false,
  },
};

export function createKiriMaterialPalette(maxAniso = 4): KiriMaterialPalette {
  const textures = createKiriTextureBundle(maxAniso);

  const concreteTower = new THREE.MeshStandardMaterial({
    color: 0xe2ddd4,
    map: textures.bandedConcreteColor,
    bumpMap: textures.bandedConcreteBump,
    bumpScale: 0.072,
    roughness: 0.87,
    metalness: 0.04,
  });

  const concreteLight = new THREE.MeshStandardMaterial({
    color: 0xdad5cc,
    map: textures.plasterStoneColor,
    bumpMap: textures.plasterStoneBump,
    bumpScale: 0.042,
    roughness: 0.85,
    metalness: 0.04,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    color: 0x455157,
    bumpMap: textures.plasterStoneBump,
    bumpScale: 0.052,
    roughness: 0.76,
    metalness: 0.14,
  });

  const windowGrid = new THREE.MeshStandardMaterial({
    color: 0xf6f8fa,
    map: textures.windowGridColor,
    roughness: 0.28,
    metalness: 0.36,
  });

  const portalVoid = new THREE.MeshStandardMaterial({
    color: 0x0b1218,
    roughness: 0.96,
    metalness: 0.04,
  });

  const plumRoof = new THREE.MeshStandardMaterial({
    color: 0xaa8bb0,
    map: textures.plumRoofColor,
    bumpMap: textures.roofRibBump,
    bumpScale: 0.068,
    roughness: 0.42,
    metalness: 0.24,
  });

  const indigoRoof = new THREE.MeshStandardMaterial({
    color: 0x95b1cf,
    map: textures.indigoRoofColor,
    bumpMap: textures.roofRibBump,
    bumpScale: 0.068,
    roughness: 0.4,
    metalness: 0.26,
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x22303a,
    roughness: 0.32,
    metalness: 0.66,
  });

  const steelTrim = new THREE.MeshStandardMaterial({
    color: 0x4a667a,
    roughness: 0.3,
    metalness: 0.58,
  });

  const mossCanopy = new THREE.MeshStandardMaterial({
    color: 0xbdd0b8,
    map: textures.mossCanopyColor,
    roughness: 0.92,
    metalness: 0.0,
  });

  const mossLight = new THREE.MeshStandardMaterial({
    color: 0x4e7542,
    roughness: 0.9,
    metalness: 0.0,
  });

  const mossDark = new THREE.MeshStandardMaterial({
    color: 0x1e3522,
    roughness: 0.94,
    metalness: 0.0,
  });

  const karstRock = new THREE.MeshStandardMaterial({
    color: 0xcfd6d9,
    map: textures.karstRockColor,
    bumpMap: textures.karstRockBump,
    bumpScale: 0.11,
    roughness: 0.93,
    metalness: 0.03,
  });

  const stonePath = new THREE.MeshStandardMaterial({
    color: 0xcbd4d4,
    map: textures.stonePathColor,
    bumpMap: textures.stonePathBump,
    bumpScale: 0.055,
    roughness: 0.78,
    metalness: 0.08,
  });

  const woodTimber = new THREE.MeshStandardMaterial({
    color: 0xcbbba8,
    map: textures.woodPlankColor,
    roughness: 0.82,
    metalness: 0.04,
  });

  const norenTeal = new THREE.MeshStandardMaterial({
    color: 0x25566b,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const bannerSilver = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.bannerWaveColor,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe49c,
    emissive: 0xffb84a,
    emissiveIntensity: 0.78,
    roughness: 0.28,
    metalness: 0.05,
  });

  const canalWater = new THREE.MeshStandardMaterial({
    color: 0xd6eef4,
    map: textures.canalWaterColor,
    roughness: 0.2,
    metalness: 0.22,
  });

  const mistWhite = new THREE.MeshStandardMaterial({
    color: 0xe4eff2,
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const mistShadow = new THREE.MeshStandardMaterial({
    color: 0xa4bcc4,
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  const waterCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.waterCrestColor,
    roughness: 0.42,
    metalness: 0.08,
  });

  const signTea = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signTeaColor,
    roughness: 0.46,
    metalness: 0.1,
  });

  const signArmory = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signArmoryColor,
    roughness: 0.44,
    metalness: 0.12,
  });

  const signMarket = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signMarketColor,
    roughness: 0.46,
    metalness: 0.1,
  });

  const signApothecary = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signApothecaryColor,
    roughness: 0.46,
    metalness: 0.1,
  });

  const signScroll = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signScrollColor,
    roughness: 0.46,
    metalness: 0.1,
  });

  const signArcade = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signArcadeColor,
    roughness: 0.46,
    metalness: 0.1,
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x141e25,
    transparent: true,
    opacity: 0.58,
  });

  const inkLineSubtle = new THREE.LineBasicMaterial({
    color: 0x26353f,
    transparent: true,
    opacity: 0.24,
  });

  const allStandard = [
    concreteTower,
    concreteLight,
    concreteDark,
    windowGrid,
    portalVoid,
    plumRoof,
    indigoRoof,
    steelDark,
    steelTrim,
    mossCanopy,
    mossLight,
    mossDark,
    karstRock,
    stonePath,
    woodTimber,
    norenTeal,
    bannerSilver,
    lanternGlow,
    canalWater,
    mistWhite,
    mistShadow,
    waterCrest,
    signTea,
    signArmory,
    signMarket,
    signApothecary,
    signScroll,
    signArcade,
  ];

  const setStyle = (style: InkStyleId) => {
    const o = STYLE_OVERRIDES[style];
    concreteTower.color.setHex(o.concreteTower);
    concreteLight.color.setHex(o.concreteLight);
    concreteDark.color.setHex(o.concreteDark);
    plumRoof.color.setHex(o.plumRoof);
    indigoRoof.color.setHex(o.indigoRoof);
    mossCanopy.color.setHex(o.mossCanopy);
    mossLight.color.setHex(o.mossLight);
    mossDark.color.setHex(o.mossDark);
    karstRock.color.setHex(o.karstRock);
    stonePath.color.setHex(o.stonePath);
    woodTimber.color.setHex(o.woodTimber);
    mistWhite.color.setHex(o.mistWhite);
    mistShadow.color.setHex(o.mistShadow);

    concreteTower.map = o.useTextures ? textures.bandedConcreteColor : null;
    concreteLight.map = o.useTextures ? textures.plasterStoneColor : null;
    plumRoof.map = o.useTextures ? textures.plumRoofColor : null;
    indigoRoof.map = o.useTextures ? textures.indigoRoofColor : null;
    mossCanopy.map = o.useTextures ? textures.mossCanopyColor : null;
    karstRock.map = o.useTextures ? textures.karstRockColor : null;
    stonePath.map = o.useTextures ? textures.stonePathColor : null;
    woodTimber.map = o.useTextures ? textures.woodPlankColor : null;
    canalWater.map = o.useTextures ? textures.canalWaterColor : null;
    bannerSilver.map = o.useTextures ? textures.bannerWaveColor : null;

    lanternGlow.emissiveIntensity = style === 'moonlit' ? 1.55 : style === 'mangaBW' ? 0.08 : 0.78;
    inkLine.color.setHex(o.ink);
    inkLine.opacity = o.inkOpacity;
    inkLineSubtle.color.setHex(o.ink);
    inkLineSubtle.opacity = o.inkOpacity * 0.45;

    for (const m of allStandard) m.needsUpdate = true;
    inkLine.needsUpdate = true;
    inkLineSubtle.needsUpdate = true;
  };

  const setOutlinesVisible = (visible: boolean) => {
    inkLine.visible = visible;
    inkLineSubtle.visible = visible;
  };

  const dispose = () => {
    textures.dispose();
    for (const m of allStandard) m.dispose();
    inkLine.dispose();
    inkLineSubtle.dispose();
  };

  return {
    textures,
    concreteTower,
    concreteLight,
    concreteDark,
    windowGrid,
    portalVoid,
    plumRoof,
    indigoRoof,
    steelDark,
    steelTrim,
    mossCanopy,
    mossLight,
    mossDark,
    karstRock,
    stonePath,
    woodTimber,
    norenTeal,
    bannerSilver,
    lanternGlow,
    canalWater,
    mistWhite,
    mistShadow,
    waterCrest,
    signTea,
    signArmory,
    signMarket,
    signApothecary,
    signScroll,
    signArcade,
    inkLine,
    inkLineSubtle,
    setStyle,
    setOutlinesVisible,
    dispose,
  };
}
